import express from 'express';
import bcrypt from 'bcryptjs';
import { pool, getSetting, setSetting } from '../db.js';
import { signToken, requireAdmin, recordAudit, pushNotification } from '../auth.js';
import {
  mapArtwork,
  mapCategory,
  mapCollection,
  mapArtist,
  mapOrder,
  mapCustomRequest,
  mapCoupon,
  mapBanner,
  mapReview,
  mapCustomer,
  mapMedia,
  mapStaff,
} from '../mappers.js';

const router = express.Router();
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Admin Auth
router.post(
  '/auth/login',
  asyncHandler(async (req, res) => {
    const { email, password } = req.body || {};
    const { rows } = await pool.query('SELECT * FROM luma_staff WHERE email = $1', [
      String(email || '').trim().toLowerCase(),
    ]);
    const row = rows[0];
    if (!row || !bcrypt.compareSync(String(password || ''), row.password_hash)) {
      return res.status(401).json({ error: 'Invalid admin email or password.' });
    }
    if (!row.active) {
      return res.status(403).json({ error: 'This staff account has been deactivated.' });
    }
    const nowIso = new Date().toISOString();
    await pool.query('UPDATE luma_staff SET last_login = $1 WHERE id = $2', [nowIso, row.id]);
    await recordAudit(row.name, row.role, 'Authentication', `Logged into Admin Panel (${row.role})`);

    const session = { id: row.id, name: row.name, email: row.email, role: row.role, loggedInAt: nowIso };
    const token = signToken({ id: row.id, email: row.email, role: row.role, kind: 'admin' });
    res.json({ token, session });
  })
);

router.post(
  '/auth/demo',
  asyncHandler(async (req, res) => {
    const { role } = req.body || {};
    const { rows } = await pool.query(
      'SELECT * FROM luma_staff WHERE role = $1 AND active = 1',
      [role]
    );
    let row = rows[0];
    if (!row) {
      const fallback = await pool.query('SELECT * FROM luma_staff WHERE active = 1 LIMIT 1');
      row = fallback.rows[0];
    }
    if (!row) return res.status(404).json({ error: 'No active staff account found.' });

    const nowIso = new Date().toISOString();
    await pool.query('UPDATE luma_staff SET last_login = $1 WHERE id = $2', [nowIso, row.id]);
    await recordAudit(row.name, row.role, 'Authentication', `Demo sign-in (${row.role})`);

    const session = { id: row.id, name: row.name, email: row.email, role: row.role, loggedInAt: nowIso };
    const token = signToken({ id: row.id, email: row.email, role: row.role, kind: 'admin' });
    res.json({ token, session });
  })
);

router.post(
  '/auth/reset-password',
  asyncHandler(async (req, res) => {
    const { email, newPassword } = req.body || {};
    const norm = String(email || '').trim().toLowerCase();
    const { rows } = await pool.query('SELECT * FROM luma_staff WHERE email = $1', [norm]);
    const row = rows[0];
    if (!row) return res.status(404).json({ error: 'No staff account matches that email.' });
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }
    await pool.query('UPDATE luma_staff SET password_hash = $1 WHERE id = $2', [
      bcrypt.hashSync(newPassword, 8),
      row.id,
    ]);
    await recordAudit(row.name, row.role, 'Security', `Password reset completed for ${norm}`);
    res.json({ ok: true });
  })
);

// Admin Full Bootstrap
router.get(
  '/bootstrap',
  requireAdmin(),
  asyncHandler(async (req, res) => {
    const [
      artRes, catRes, colRes, artistRes, ordRes, reqRes, inqRes,
      custRes, coupRes, banRes, revRes, medRes, invRes, actRes, staffRes,
    ] = await Promise.all([
      pool.query('SELECT * FROM luma_artworks ORDER BY created_at DESC'),
      pool.query('SELECT * FROM luma_categories ORDER BY display_order ASC'),
      pool.query('SELECT * FROM luma_collections ORDER BY display_order ASC'),
      pool.query('SELECT * FROM luma_artists'),
      pool.query('SELECT * FROM luma_orders ORDER BY created_at DESC'),
      pool.query('SELECT * FROM luma_custom_requests ORDER BY created_at DESC'),
      pool.query('SELECT * FROM luma_inquiries ORDER BY created_at DESC'),
      pool.query('SELECT * FROM luma_customers ORDER BY created_at DESC'),
      pool.query('SELECT * FROM luma_coupons'),
      pool.query('SELECT * FROM luma_banners'),
      pool.query('SELECT * FROM luma_reviews ORDER BY created_at DESC'),
      pool.query('SELECT * FROM luma_media_library ORDER BY uploaded_at DESC'),
      pool.query('SELECT * FROM luma_inventory_logs ORDER BY at DESC LIMIT 100'),
      pool.query('SELECT * FROM luma_activity_log ORDER BY at DESC LIMIT 200'),
      pool.query('SELECT * FROM luma_staff'),
    ]);

    const [paymentMethods, shippingTaxConfig, cmsContent, notificationTemplates] = await Promise.all([
      getSetting('payment_methods', []),
      getSetting('shipping_tax', {}),
      getSetting('cms_content', {}),
      getSetting('notification_templates', []),
    ]);

    res.json({
      artworks: artRes.rows.map(mapArtwork),
      categories: catRes.rows.map(mapCategory),
      collections: colRes.rows.map(mapCollection),
      artists: artistRes.rows.map(mapArtist),
      orders: ordRes.rows.map(mapOrder),
      customRequests: reqRes.rows.map(mapCustomRequest),
      inquiries: inqRes.rows.map((r) => ({ ...r, createdAt: r.created_at, fullName: r.full_name })),
      users: custRes.rows.map(mapCustomer),
      coupons: coupRes.rows.map(mapCoupon),
      banners: banRes.rows.map(mapBanner),
      reviews: revRes.rows.map(mapReview),
      mediaLibrary: medRes.rows.map(mapMedia),
      inventoryLogs: invRes.rows.map((l) => ({ ...l, artworkId: l.artwork_id, artworkTitle: l.artwork_title })),
      activityLog: actRes.rows,
      staff: staffRes.rows.map(mapStaff),
      paymentMethods,
      shippingTaxConfig,
      cmsContent,
      notificationTemplates,
    });
  })
);

// ================= PRODUCTS / ARTWORKS =================
router.post(
  '/artworks',
  requireAdmin('products'),
  asyncHandler(async (req, res) => {
    const a = req.body || {};
    if (!a.title?.trim()) return res.status(400).json({ error: 'Artwork title is required.' });
    const nowDate = new Date().toISOString().slice(0, 10);
    const id = `art-${Date.now()}`;
    const baseSlug = (a.slug || a.title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
    const sku = a.sku?.trim() || `LUMA-${Date.now().toString().slice(-4)}`;
    const pubStatus = a.publicationStatus || 'Published';

    await pool.query(
      `INSERT INTO luma_artworks (
        id, sku, slug, title, artist_id, artist_name, category, subcategory,
        price, sale_price, artwork_type, size, dimensions, height, width, depth, unit,
        orientation, colour, availability, stock, low_stock_threshold, publication_status,
        badge, is_bestseller, is_new_arrival, sales_count, created_at, updated_at,
        medium, materials, framing, year_created, edition_info, tags_json,
        seo_title, seo_description, short_description, story, shipping_info, images_json, alt_texts_json
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28,$29,$30,$31,$32,$33,$34,$35,$36,$37,$38,$39,$40,$41,$42)`,
      [
        id, sku, slug, a.title.trim(), a.artistId || 'artist-zara', a.artistName || 'Zara Mansoor',
        a.category || 'Abstract Art', a.subcategory || '', Number(a.price) || 45000,
        a.salePrice ? Number(a.salePrice) : null, a.artworkType || 'Original', a.size || 'Medium',
        a.dimensions || '24 × 36 in', Number(a.height) || 36, Number(a.width) || 24, Number(a.depth) || 1.5,
        a.unit || 'in', a.orientation || 'Portrait', a.colour || 'Burgundy & Gold',
        a.availability || 'In Stock', Number(a.stock ?? 1), Number(a.lowStockThreshold ?? 1), pubStatus,
        a.badge || null, a.badge === 'Best Seller' ? 1 : 0, a.badge === 'New Arrival' ? 1 : 0, 0,
        nowDate, nowDate, a.medium || '', a.materials || '', a.framing || '',
        Number(a.yearCreated) || 2026, a.editionInfo || 'Original 1 of 1',
        JSON.stringify(a.tags || []), a.seoTitle || '', a.seoDescription || '',
        a.shortDescription || '', a.story || '', a.shippingInfo || '',
        JSON.stringify(a.images || ['/images/art-abstract.jpg']), JSON.stringify(a.altTexts || []),
      ]
    );

    await recordAudit(req.admin.name, req.admin.role, 'Products', `Created artwork "${a.title}" (${pubStatus})`);
    const { rows } = await pool.query('SELECT * FROM luma_artworks WHERE id = $1', [id]);
    res.json({ artwork: mapArtwork(rows[0]) });
  })
);

router.put(
  '/artworks/:id',
  requireAdmin('products'),
  asyncHandler(async (req, res) => {
    const { rows: existingRows } = await pool.query('SELECT * FROM luma_artworks WHERE id = $1', [req.params.id]);
    if (!existingRows[0]) return res.status(404).json({ error: 'Artwork not found.' });
    const cur = mapArtwork(existingRows[0]);
    const u = { ...cur, ...req.body, updatedAt: new Date().toISOString().slice(0, 10) };
    if (req.body.badge !== undefined) {
      u.isBestseller = req.body.badge === 'Best Seller';
      u.isNewArrival = req.body.badge === 'New Arrival';
    }

    await pool.query(
      `UPDATE luma_artworks SET
        sku=$1, title=$2, artist_id=$3, artist_name=$4, category=$5, subcategory=$6,
        price=$7, sale_price=$8, artwork_type=$9, size=$10, dimensions=$11, orientation=$12, colour=$13,
        availability=$14, stock=$15, low_stock_threshold=$16, publication_status=$17,
        badge=$18, is_bestseller=$19, is_new_arrival=$20, updated_at=$21,
        medium=$22, materials=$23, framing=$24, year_created=$25, edition_info=$26, tags_json=$27,
        seo_title=$28, seo_description=$29, short_description=$30, story=$31, shipping_info=$32,
        images_json=$33, alt_texts_json=$34
      WHERE id=$35`,
      [
        u.sku, u.title, u.artistId, u.artistName, u.category, u.subcategory,
        Number(u.price), u.salePrice ? Number(u.salePrice) : null, u.artworkType, u.size, u.dimensions,
        u.orientation, u.colour, u.availability, Number(u.stock), Number(u.lowStockThreshold || 1),
        u.publicationStatus || 'Published', u.badge || null, u.isBestseller ? 1 : 0, u.isNewArrival ? 1 : 0,
        u.updatedAt, u.medium, u.materials, u.framing, Number(u.yearCreated || 2026), u.editionInfo,
        JSON.stringify(u.tags || []), u.seoTitle || '', u.seoDescription || '', u.shortDescription || '',
        u.story || '', u.shippingInfo || '', JSON.stringify(u.images || []), JSON.stringify(u.altTexts || []),
        req.params.id,
      ]
    );

    await recordAudit(req.admin.name, req.admin.role, 'Products', `Updated artwork "${u.title}"`);
    const { rows } = await pool.query('SELECT * FROM luma_artworks WHERE id = $1', [req.params.id]);
    res.json({ artwork: mapArtwork(rows[0]) });
  })
);

router.post(
  '/artworks/bulk',
  requireAdmin('products'),
  asyncHandler(async (req, res) => {
    const { ids = [], action } = req.body || {};
    const nowDate = new Date().toISOString().slice(0, 10);
    if (action === 'delete') {
      const { rows: allOrders } = await pool.query('SELECT items_json FROM luma_orders');
      const protectedIds = new Set(
        allOrders.flatMap((o) => JSON.parse(o.items_json || '[]').map((i) => i.artworkId))
      );
      const deletable = ids.filter((id) => !protectedIds.has(id));
      for (const id of deletable) {
        await pool.query('DELETE FROM luma_artworks WHERE id = $1', [id]);
      }
      await recordAudit(req.admin.name, req.admin.role, 'Products', `Bulk deleted ${deletable.length} artwork(s)`);
      return res.json({ deletedCount: deletable.length, blockedCount: ids.length - deletable.length });
    }

    const nextStatus = action === 'publish' ? 'Published' : action === 'unpublish' ? 'Draft' : 'Archived';
    for (const id of ids) {
      await pool.query('UPDATE luma_artworks SET publication_status = $1, updated_at = $2 WHERE id = $3', [
        nextStatus, nowDate, id,
      ]);
    }
    await recordAudit(req.admin.name, req.admin.role, 'Products', `Bulk set ${ids.length} artwork(s) to ${nextStatus}`);
    res.json({ ok: true, status: nextStatus });
  })
);

router.delete(
  '/artworks/:id',
  requireAdmin('products'),
  asyncHandler(async (req, res) => {
    const { rows: allOrders } = await pool.query('SELECT items_json FROM luma_orders');
    const inOrders = allOrders.some((o) =>
      JSON.parse(o.items_json || '[]').some((i) => i.artworkId === req.params.id)
    );
    if (inOrders) {
      return res.status(409).json({
        error: 'Cannot delete an artwork referenced in historical orders. Archive or Unpublish it instead.',
      });
    }
    await pool.query('DELETE FROM luma_artworks WHERE id = $1', [req.params.id]);
    await recordAudit(req.admin.name, req.admin.role, 'Products', `Deleted artwork ${req.params.id}`);
    res.json({ ok: true });
  })
);

// ================= CATEGORIES & COLLECTIONS =================
router.post(
  '/categories',
  requireAdmin('categories'),
  asyncHandler(async (req, res) => {
    const c = req.body || {};
    if (!c.name?.trim()) return res.status(400).json({ error: 'Category name is required.' });
    const id = c.id || `cat-${Date.now()}`;
    const slug = c.slug || c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    await pool.query(
      `INSERT INTO luma_categories (id, name, slug, description, image, parent_category, display_order, published)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
       ON CONFLICT(id) DO UPDATE SET
         name=EXCLUDED.name, description=EXCLUDED.description, image=EXCLUDED.image,
         parent_category=EXCLUDED.parent_category, display_order=EXCLUDED.display_order, published=EXCLUDED.published`,
      [id, c.name.trim(), slug, c.description || '', c.image || '/images/art-abstract.jpg', c.parentCategory || '', Number(c.displayOrder) || 1, c.published !== false ? 1 : 0]
    );
    await recordAudit(req.admin.name, req.admin.role, 'Categories', `Saved category "${c.name}"`);
    const { rows } = await pool.query('SELECT * FROM luma_categories WHERE id = $1', [id]);
    res.json({ category: mapCategory(rows[0]) });
  })
);

router.delete(
  '/categories/:id',
  requireAdmin('categories'),
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query('SELECT * FROM luma_categories WHERE id = $1', [req.params.id]);
    const cat = rows[0];
    if (!cat) return res.status(404).json({ error: 'Category not found.' });
    const { rows: countRows } = await pool.query(
      'SELECT COUNT(*)::int AS c FROM luma_artworks WHERE category = $1',
      [cat.name]
    );
    if (countRows[0].c > 0) {
      return res.status(409).json({
        error: `Warning: "${cat.name}" still contains ${countRows[0].c} artwork(s). Hide it or reassign artworks first.`,
      });
    }
    await pool.query('DELETE FROM luma_categories WHERE id = $1', [req.params.id]);
    await recordAudit(req.admin.name, req.admin.role, 'Categories', `Deleted category "${cat.name}"`);
    res.json({ ok: true });
  })
);

router.post(
  '/collections',
  requireAdmin('categories'),
  asyncHandler(async (req, res) => {
    const col = req.body || {};
    if (!col.title?.trim()) return res.status(400).json({ error: 'Collection title required.' });
    const id = col.id || `col-${Date.now()}`;
    const slug = col.slug || col.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    await pool.query(
      `INSERT INTO luma_collections (id, title, slug, description, cover_image, display_order, show_on_home, artwork_ids_json)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
       ON CONFLICT(id) DO UPDATE SET
         title=EXCLUDED.title, description=EXCLUDED.description, cover_image=EXCLUDED.cover_image,
         display_order=EXCLUDED.display_order, show_on_home=EXCLUDED.show_on_home, artwork_ids_json=EXCLUDED.artwork_ids_json`,
      [id, col.title.trim(), slug, col.description || '', col.coverImage || '/images/hero-gallery.jpg', Number(col.displayOrder) || 1, col.showOnHome !== false ? 1 : 0, JSON.stringify(col.artworkIds || [])]
    );
    await recordAudit(req.admin.name, req.admin.role, 'Collections', `Saved collection "${col.title}"`);
    const { rows } = await pool.query('SELECT * FROM luma_collections WHERE id = $1', [id]);
    res.json({ collection: mapCollection(rows[0]) });
  })
);

// ================= ARTISTS =================
router.post(
  '/artists',
  requireAdmin('artists'),
  asyncHandler(async (req, res) => {
    const a = req.body || {};
    if (!a.name?.trim()) return res.status(400).json({ error: 'Artist name required.' });
    const id = a.id || `artist-${Date.now()}`;
    await pool.query(
      `INSERT INTO luma_artists (id, name, role, city, specialty, bio, full_bio, website, instagram, featured, status, image)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
       ON CONFLICT(id) DO UPDATE SET
         name=EXCLUDED.name, role=EXCLUDED.role, city=EXCLUDED.city, specialty=EXCLUDED.specialty,
         bio=EXCLUDED.bio, full_bio=EXCLUDED.full_bio, website=EXCLUDED.website, instagram=EXCLUDED.instagram,
         featured=EXCLUDED.featured, status=EXCLUDED.status, image=EXCLUDED.image`,
      [id, a.name.trim(), a.role || '', a.city || '', a.specialty || '', a.bio || '', a.fullBio || a.bio || '', a.website || '', a.instagram || '', a.featured !== false ? 1 : 0, a.status || 'Published', a.image || '/images/art-abstract.jpg']
    );
    await recordAudit(req.admin.name, req.admin.role, 'Artists', `Saved artist "${a.name}"`);
    const { rows } = await pool.query('SELECT * FROM luma_artists WHERE id = $1', [id]);
    res.json({ artist: mapArtist(rows[0]) });
  })
);

// ================= INVENTORY =================
router.post(
  '/inventory/adjust',
  requireAdmin('inventory'),
  asyncHandler(async (req, res) => {
    const { artworkId, newStock, newAvailability, reason } = req.body || {};
    const { rows } = await pool.query('SELECT * FROM luma_artworks WHERE id = $1', [artworkId]);
    const art = rows[0];
    if (!art) return res.status(404).json({ error: 'Artwork not found.' });

    const nowIso = new Date().toISOString();
    const delta = Number(newStock) - art.stock;
    const nextBadge = newAvailability === 'Sold Out' ? 'Sold Out' : art.badge === 'Sold Out' ? null : art.badge;

    await pool.query(
      'UPDATE luma_artworks SET stock = $1, availability = $2, badge = $3, updated_at = $4 WHERE id = $5',
      [Number(newStock), newAvailability, nextBadge, nowIso.slice(0, 10), artworkId]
    );

    const logId = `inv-${Date.now()}`;
    await pool.query(
      'INSERT INTO luma_inventory_logs (id, at, artwork_id, artwork_title, delta, reason, actor) VALUES ($1,$2,$3,$4,$5,$6,$7)',
      [logId, nowIso, artworkId, art.title, delta, reason || 'Manual adjustment', req.admin.name]
    );

    await recordAudit(req.admin.name, req.admin.role, 'Inventory', `Adjusted "${art.title}" stock (${delta >= 0 ? '+' : ''}${delta}) -> ${newAvailability}`);
    const { rows: updated } = await pool.query('SELECT * FROM luma_artworks WHERE id = $1', [artworkId]);
    res.json({
      artwork: mapArtwork(updated[0]),
      log: { id: logId, at: nowIso, artworkId, artworkTitle: art.title, delta, reason: reason || 'Manual adjustment', actor: req.admin.name },
    });
  })
);

// ================= ORDERS =================
router.put(
  '/orders/:id',
  requireAdmin('orders'),
  asyncHandler(async (req, res) => {
    const { rows: existingRows } = await pool.query('SELECT * FROM luma_orders WHERE id = $1', [req.params.id]);
    if (!existingRows[0]) return res.status(404).json({ error: 'Order not found.' });
    const ord = mapOrder(existingRows[0]);
    const { updates = {}, restoreStockOnCancel = false } = req.body || {};
    const nowIso = new Date().toISOString();

    const nextStatus = updates.status || ord.status;
    const history =
      updates.status && updates.status !== ord.status
        ? [...ord.history, { status: updates.status, at: nowIso, by: req.admin.name, reason: updates.statusReason || '' }]
        : ord.history;

    await pool.query(
      `UPDATE luma_orders SET
        status=$1, payment_status=$2, transaction_ref=$3, courier=$4, tracking_number=$5,
        internal_notes=$6, refunded_amount=$7, history_json=$8
      WHERE id=$9`,
      [
        nextStatus,
        updates.paymentStatus ?? ord.paymentStatus,
        updates.transactionRef ?? ord.transactionRef,
        updates.courier ?? ord.courier,
        updates.trackingNumber ?? ord.trackingNumber,
        updates.internalNotes ?? ord.internalNotes,
        Number(updates.refundedAmount ?? ord.refundedAmount) || 0,
        JSON.stringify(history),
        req.params.id,
      ]
    );

    if (restoreStockOnCancel && ['Cancelled', 'Refunded'].includes(nextStatus)) {
      for (const item of ord.items) {
        const { rows: aRows } = await pool.query('SELECT * FROM luma_artworks WHERE id = $1', [item.artworkId]);
        const art = aRows[0];
        if (!art) continue;
        const restored = art.stock + item.quantity;
        const avail = restored > 0 && art.availability === 'Sold Out' ? 'In Stock' : art.availability;
        const badge = art.badge === 'Sold Out' ? null : art.badge;
        await pool.query('UPDATE luma_artworks SET stock = $1, availability = $2, badge = $3 WHERE id = $4', [
          restored, avail, badge, art.id,
        ]);
        await pool.query(
          'INSERT INTO luma_inventory_logs (id, at, artwork_id, artwork_title, delta, reason, actor) VALUES ($1,$2,$3,$4,$5,$6,$7)',
          [`inv-${Date.now()}-${art.id}`, nowIso, art.id, art.title, item.quantity, `Stock restored on ${nextStatus} (${ord.orderNumber})`, req.admin.name]
        );
      }
    }

    if (updates.status && updates.status !== ord.status) {
      await pushNotification(
        'shipping',
        `Order ${ord.orderNumber} — ${updates.status}`,
        updates.trackingNumber
          ? `Status: ${updates.status}. Courier: ${updates.courier || 'Partner'} (${updates.trackingNumber}).`
          : `Your order status is now: ${updates.status}.`
      );
    }

    await recordAudit(req.admin.name, req.admin.role, 'Orders', `Updated order ${ord.orderNumber} (${nextStatus})`);
    const { rows } = await pool.query('SELECT * FROM luma_orders WHERE id = $1', [req.params.id]);
    res.json({ order: mapOrder(rows[0]) });
  })
);

// ================= CUSTOM REQUESTS & INQUIRIES =================
router.put(
  '/custom-requests/:id',
  requireAdmin('requests'),
  asyncHandler(async (req, res) => {
    const { rows: existingRows } = await pool.query('SELECT * FROM luma_custom_requests WHERE id = $1', [req.params.id]);
    if (!existingRows[0]) return res.status(404).json({ error: 'Custom request not found.' });
    const existing = existingRows[0];
    const cur = mapCustomRequest(existing);
    const u = req.body || {};

    await pool.query(
      'UPDATE luma_custom_requests SET status = $1, quote_json = $2, internal_notes = $3 WHERE id = $4',
      [
        u.status || cur.status,
        u.quote !== undefined ? JSON.stringify(u.quote) : existing.quote_json,
        u.internalNotes ?? cur.internalNotes,
        req.params.id,
      ]
    );

    if (u.status && u.status !== cur.status) {
      await pushNotification('custom', `Commission ${cur.id} Update`, `Your custom artwork request status changed to: ${u.status}.`);
    }
    await recordAudit(req.admin.name, req.admin.role, 'Custom Requests', `Updated ${cur.id} (${u.status || 'quote'})`);
    const { rows } = await pool.query('SELECT * FROM luma_custom_requests WHERE id = $1', [req.params.id]);
    res.json({ request: mapCustomRequest(rows[0]) });
  })
);

router.post(
  '/custom-requests/:id/convert',
  requireAdmin('requests'),
  asyncHandler(async (req, res) => {
    const { rows: existingRows } = await pool.query('SELECT * FROM luma_custom_requests WHERE id = $1', [req.params.id]);
    if (!existingRows[0]) return res.status(404).json({ error: 'Custom request not found.' });
    const r = mapCustomRequest(existingRows[0]);
    const quotedPrice = Number(r.quote?.price) || 65000;
    const orderNumber = `LUMA-${Math.floor(100000 + Math.random() * 900000)}`;
    const nowIso = new Date().toISOString();
    const total = quotedPrice * (r.quantity || 1);

    await pool.query(
      `INSERT INTO luma_orders (
        id, order_number, created_at, customer_json, shipping_address_json, delivery_method_json,
        payment_method, payment_label, payment_status, transaction_ref, courier, tracking_number,
        internal_notes, items_json, subtotal, discount, coupon_code, shipping_fee, tax, total, refunded_amount, status, history_json
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23)`,
      [
        orderNumber, orderNumber, nowIso,
        JSON.stringify({ fullName: r.fullName, email: r.email, phone: r.phone }),
        JSON.stringify({ house: 'Custom Commission Delivery', street: 'To be confirmed prior to dispatch', city: 'Lahore', province: 'Punjab', postalCode: '', country: 'Pakistan', instructions: r.specialInstructions || '' }),
        JSON.stringify({ id: 'custom_crate', label: 'Bespoke Commission Crating', fee: 0, eta: r.quote?.timeline || '3–4 weeks' }),
        'bank_transfer', 'Direct Bank Transfer (IBFT)', r.quote?.depositPaid ? 'Partially Paid' : 'Pending', `COMM-${r.id}`, '', '',
        `Converted from ${r.id}. Specs: ${r.size}, ${r.medium}. ${r.ideaDescription}`,
        JSON.stringify([{ artworkId: `custom-${r.id}`, sku: r.id, title: `Custom Commission: ${r.category}`, artistName: 'LUMA Bespoke Studio', price: quotedPrice, quantity: r.quantity || 1, image: r.references?.[0]?.dataUrl || '/images/art-calligraphy.jpg', dimensions: r.size }]),
        total, 0, null, 0, 0, total, 0, 'Confirmed',
        JSON.stringify([{ status: 'Confirmed', at: nowIso, by: req.admin.name, reason: `Converted from ${r.id}` }]),
      ]
    );

    await pool.query('UPDATE luma_custom_requests SET status = $1, converted_order_id = $2 WHERE id = $3', [
      'Approved / Deposit Pending',
      orderNumber,
      r.id,
    ]);

    await recordAudit(req.admin.name, req.admin.role, 'Custom Requests', `Converted ${r.id} into order ${orderNumber}`);
    const [oRes, rRes] = await Promise.all([
      pool.query('SELECT * FROM luma_orders WHERE id = $1', [orderNumber]),
      pool.query('SELECT * FROM luma_custom_requests WHERE id = $1', [r.id]),
    ]);
    res.json({ order: mapOrder(oRes.rows[0]), request: mapCustomRequest(rRes.rows[0]) });
  })
);

router.put(
  '/inquiries/:id',
  requireAdmin('requests'),
  asyncHandler(async (req, res) => {
    await pool.query('UPDATE luma_inquiries SET status = $1 WHERE id = $2', [
      req.body?.status || 'Responded',
      req.params.id,
    ]);
    await recordAudit(req.admin.name, req.admin.role, 'Inquiries', `Marked inquiry ${req.params.id} as ${req.body?.status}`);
    res.json({ ok: true });
  })
);

// ================= CUSTOMERS & REVIEWS =================
router.put(
  '/customers/:id',
  requireAdmin('customers'),
  asyncHandler(async (req, res) => {
    const { rows: existingRows } = await pool.query('SELECT * FROM luma_customers WHERE id = $1', [req.params.id]);
    if (!existingRows[0]) return res.status(404).json({ error: 'Customer not found.' });
    const existing = existingRows[0];
    const { active, notes } = req.body || {};
    await pool.query('UPDATE luma_customers SET active = $1, notes = $2 WHERE id = $3', [
      active !== undefined ? (active ? 1 : 0) : existing.active,
      notes !== undefined ? notes : existing.notes,
      req.params.id,
    ]);
    await recordAudit(req.admin.name, req.admin.role, 'Customers', `Updated customer ${req.params.id}`);
    const { rows } = await pool.query('SELECT * FROM luma_customers WHERE id = $1', [req.params.id]);
    res.json({ user: mapCustomer(rows[0]) });
  })
);

router.post(
  '/customers/:id/reset-password',
  requireAdmin('customers'),
  asyncHandler(async (req, res) => {
    const { newPassword } = req.body || {};
    await pool.query('UPDATE luma_customers SET password_hash = $1 WHERE id = $2', [
      bcrypt.hashSync(newPassword || 'LumaReset2026', 8),
      req.params.id,
    ]);
    await recordAudit(req.admin.name, req.admin.role, 'Customers', `Triggered password reset for customer ${req.params.id}`);
    res.json({ ok: true });
  })
);

router.put(
  '/reviews/:id',
  requireAdmin('reviews'),
  asyncHandler(async (req, res) => {
    await pool.query('UPDATE luma_reviews SET status = $1 WHERE id = $2', [
      req.body?.status || 'Approved',
      req.params.id,
    ]);
    await recordAudit(req.admin.name, req.admin.role, 'Reviews', `Set review ${req.params.id} to ${req.body?.status}`);
    const { rows } = await pool.query('SELECT * FROM luma_reviews WHERE id = $1', [req.params.id]);
    res.json({ review: mapReview(rows[0]) });
  })
);

router.post(
  '/reviews',
  requireAdmin('reviews'),
  asyncHandler(async (req, res) => {
    const r = req.body || {};
    const id = `rev-${Date.now()}`;
    const createdAt = new Date().toISOString().slice(0, 10);
    await pool.query(
      'INSERT INTO luma_reviews (id, artwork_id, artwork_title, author_name, city, rating, quote, verified_purchase, status, created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)',
      [id, r.artworkId, r.artworkTitle, r.authorName, r.city || '', Number(r.rating) || 5, r.quote, r.verifiedPurchase ? 1 : 0, r.status || 'Approved', createdAt]
    );
    await recordAudit(req.admin.name, req.admin.role, 'Reviews', `Added collector review by ${r.authorName}`);
    const { rows } = await pool.query('SELECT * FROM luma_reviews WHERE id = $1', [id]);
    res.json({ review: mapReview(rows[0]) });
  })
);

// ================= COUPONS, BANNERS, CMS, MEDIA =================
router.post(
  '/coupons',
  requireAdmin('coupons'),
  asyncHandler(async (req, res) => {
    const c = req.body || {};
    const code = String(c.code || '').trim().toUpperCase();
    if (!code) return res.status(400).json({ error: 'Coupon code is required.' });
    await pool.query(
      `INSERT INTO luma_coupons (code, campaign_name, type, value, min_subtotal, max_discount, usage_limit, per_customer_limit, used_count, start_date, expiry_date, applicable_category, active, description)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,0,$9,$10,$11,1,$12)
       ON CONFLICT(code) DO UPDATE SET
         campaign_name=EXCLUDED.campaign_name, type=EXCLUDED.type, value=EXCLUDED.value,
         min_subtotal=EXCLUDED.min_subtotal, max_discount=EXCLUDED.max_discount, usage_limit=EXCLUDED.usage_limit,
         start_date=EXCLUDED.start_date, expiry_date=EXCLUDED.expiry_date, applicable_category=EXCLUDED.applicable_category,
         active=1, description=EXCLUDED.description`,
      [code, c.campaignName || '', c.type || 'percent', Number(c.value) || 10, Number(c.minSubtotal) || 0, Number(c.maxDiscount) || 0, Number(c.usageLimit) || 100, Number(c.perCustomerLimit) || 1, c.startDate || '', c.expiryDate || '', c.applicableCategory || 'All', c.description || '']
    );
    await recordAudit(req.admin.name, req.admin.role, 'Promotions', `Saved coupon ${code}`);
    const { rows } = await pool.query('SELECT * FROM luma_coupons WHERE code = $1', [code]);
    res.json({ coupon: mapCoupon(rows[0]) });
  })
);

router.patch(
  '/coupons/:code/toggle',
  requireAdmin('coupons'),
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query('SELECT * FROM luma_coupons WHERE code = $1', [req.params.code]);
    if (!rows[0]) return res.status(404).json({ error: 'Coupon not found.' });
    await pool.query('UPDATE luma_coupons SET active = $1 WHERE code = $2', [
      rows[0].active ? 0 : 1,
      req.params.code,
    ]);
    await recordAudit(req.admin.name, req.admin.role, 'Promotions', `Toggled coupon ${req.params.code}`);
    const { rows: updated } = await pool.query('SELECT * FROM luma_coupons WHERE code = $1', [req.params.code]);
    res.json({ coupon: mapCoupon(updated[0]) });
  })
);

router.post(
  '/banners',
  requireAdmin('coupons'),
  asyncHandler(async (req, res) => {
    const b = req.body || {};
    const id = b.id || `ban-${Date.now()}`;
    await pool.query(
      `INSERT INTO luma_banners (id, title, heading, description, image, cta_label, destination_url, start_date, end_date, active)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       ON CONFLICT(id) DO UPDATE SET
         title=EXCLUDED.title, heading=EXCLUDED.heading, description=EXCLUDED.description,
         image=EXCLUDED.image, cta_label=EXCLUDED.cta_label, destination_url=EXCLUDED.destination_url,
         start_date=EXCLUDED.start_date, end_date=EXCLUDED.end_date, active=EXCLUDED.active`,
      [id, b.title || '', b.heading || '', b.description || '', b.image || '/images/hero-gallery.jpg', b.ctaLabel || 'Explore', b.destinationUrl || '/shop', b.startDate || '', b.endDate || '', b.active ? 1 : 0]
    );
    await recordAudit(req.admin.name, req.admin.role, 'Promotions', `Saved banner "${b.title}"`);
    const { rows } = await pool.query('SELECT * FROM luma_banners WHERE id = $1', [id]);
    res.json({ banner: mapBanner(rows[0]) });
  })
);

router.put(
  '/cms',
  requireAdmin('cms'),
  asyncHandler(async (req, res) => {
    const current = await getSetting('cms_content', {});
    const next = { ...current, ...req.body };
    await setSetting('cms_content', next);
    await recordAudit(req.admin.name, req.admin.role, 'CMS', 'Published website content updates');
    res.json({ cmsContent: next });
  })
);

router.patch(
  '/media/:id',
  requireAdmin('media'),
  asyncHandler(async (req, res) => {
    await pool.query('UPDATE luma_media_library SET alt = $1 WHERE id = $2', [
      req.body?.alt || '',
      req.params.id,
    ]);
    res.json({ ok: true });
  })
);

router.delete(
  '/media/:id',
  requireAdmin('media'),
  asyncHandler(async (req, res) => {
    await pool.query('DELETE FROM luma_media_library WHERE id = $1', [req.params.id]);
    await recordAudit(req.admin.name, req.admin.role, 'Media', `Deleted media ${req.params.id}`);
    res.json({ ok: true });
  })
);

// ================= PAYMENTS, SHIPPING, TEMPLATES, STAFF, BACKUP =================
router.patch(
  '/payments/:id/toggle',
  requireAdmin('payments'),
  asyncHandler(async (req, res) => {
    const current = await getSetting('payment_methods', []);
    const list = current.map((pm) =>
      pm.id === req.params.id ? { ...pm, enabled: !pm.enabled } : pm
    );
    await setSetting('payment_methods', list);
    await recordAudit(req.admin.name, req.admin.role, 'Payments', `Toggled payment method ${req.params.id}`);
    res.json({ paymentMethods: list });
  })
);

router.put(
  '/payments/:id',
  requireAdmin('payments'),
  asyncHandler(async (req, res) => {
    const current = await getSetting('payment_methods', []);
    const list = current.map((pm) =>
      pm.id === req.params.id ? { ...pm, ...req.body } : pm
    );
    await setSetting('payment_methods', list);
    await recordAudit(req.admin.name, req.admin.role, 'Payments', `Updated gateway instructions for ${req.params.id}`);
    res.json({ paymentMethods: list });
  })
);

router.put(
  '/shipping-tax',
  requireAdmin('payments'),
  asyncHandler(async (req, res) => {
    const next = { ...(await getSetting('shipping_tax', {})), ...req.body };
    await setSetting('shipping_tax', next);
    await recordAudit(req.admin.name, req.admin.role, 'Shipping & Tax', 'Updated delivery rates / tax settings');
    res.json({ shippingTaxConfig: next });
  })
);

router.put(
  '/notification-templates/:id',
  requireAdmin('settings'),
  asyncHandler(async (req, res) => {
    const current = await getSetting('notification_templates', []);
    const list = current.map((t) =>
      t.id === req.params.id ? { ...t, ...req.body } : t
    );
    await setSetting('notification_templates', list);
    await recordAudit(req.admin.name, req.admin.role, 'Notifications', `Updated email template ${req.params.id}`);
    res.json({ notificationTemplates: list });
  })
);

router.post(
  '/staff',
  requireAdmin('staff'),
  asyncHandler(async (req, res) => {
    const s = req.body || {};
    if (!s.name?.trim() || !s.email?.includes('@')) {
      return res.status(400).json({ error: 'Name and valid email are required.' });
    }
    const id = s.id || `staff-${Date.now()}`;
    const existing = s.id
      ? (await pool.query('SELECT * FROM luma_staff WHERE id = $1', [s.id])).rows[0]
      : null;
    const hash = s.password
      ? bcrypt.hashSync(s.password, 8)
      : existing?.password_hash || bcrypt.hashSync('luma2026', 8);

    await pool.query(
      `INSERT INTO luma_staff (id, name, email, role, password_hash, active, last_login)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       ON CONFLICT(id) DO UPDATE SET
         name=EXCLUDED.name, email=EXCLUDED.email, role=EXCLUDED.role,
         password_hash=EXCLUDED.password_hash, active=EXCLUDED.active`,
      [id, s.name.trim(), s.email.trim().toLowerCase(), s.role || 'Store Manager', hash, s.active !== false ? 1 : 0, existing?.last_login || null]
    );

    await recordAudit(req.admin.name, req.admin.role, 'Staff & Roles', `Saved staff "${s.name}" (${s.role})`);
    const { rows } = await pool.query('SELECT * FROM luma_staff WHERE id = $1', [id]);
    res.json({ staffMember: mapStaff(rows[0]) });
  })
);

router.get(
  '/backup',
  requireAdmin('settings'),
  asyncHandler(async (req, res) => {
    await recordAudit(req.admin.name, req.admin.role, 'Backup', 'Exported full Postgres JSON backup');
    const [art, cat, col, artist, ord, reqs, coup, ban, rev, pm, st, cms, tpl] = await Promise.all([
      pool.query('SELECT * FROM luma_artworks'),
      pool.query('SELECT * FROM luma_categories'),
      pool.query('SELECT * FROM luma_collections'),
      pool.query('SELECT * FROM luma_artists'),
      pool.query('SELECT * FROM luma_orders'),
      pool.query('SELECT * FROM luma_custom_requests'),
      pool.query('SELECT * FROM luma_coupons'),
      pool.query('SELECT * FROM luma_banners'),
      pool.query('SELECT * FROM luma_reviews'),
      getSetting('payment_methods', []),
      getSetting('shipping_tax', {}),
      getSetting('cms_content', {}),
      getSetting('notification_templates', []),
    ]);

    res.json({
      exportedAt: new Date().toISOString(),
      artworks: art.rows.map(mapArtwork),
      categories: cat.rows.map(mapCategory),
      collections: col.rows.map(mapCollection),
      artists: artist.rows.map(mapArtist),
      orders: ord.rows.map(mapOrder),
      customRequests: reqs.rows.map(mapCustomRequest),
      coupons: coup.rows.map(mapCoupon),
      banners: ban.rows.map(mapBanner),
      reviews: rev.rows.map(mapReview),
      paymentMethods: pm,
      shippingTaxConfig: st,
      cmsContent: cms,
      notificationTemplates: tpl,
    });
  })
);

router.post(
  '/restore',
  requireAdmin('settings'),
  asyncHandler(async (req, res) => {
    const snap = req.body || {};
    if (!Array.isArray(snap.artworks)) {
      return res.status(400).json({ error: 'Invalid backup payload.' });
    }
    if (snap.paymentMethods) await setSetting('payment_methods', snap.paymentMethods);
    if (snap.shippingTaxConfig) await setSetting('shipping_tax', snap.shippingTaxConfig);
    if (snap.cmsContent) await setSetting('cms_content', snap.cmsContent);
    if (snap.notificationTemplates) await setSetting('notification_templates', snap.notificationTemplates);

    await recordAudit(req.admin.name, req.admin.role, 'Backup', 'Restored settings snapshot from backup');
    res.json({ ok: true });
  })
);

export default router;
