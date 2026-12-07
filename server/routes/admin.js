import express from 'express';
import bcrypt from 'bcryptjs';
import { db, getSetting, setSetting } from '../db.js';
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

// Admin Auth (Login, Demo Role Switch, Password Reset)
router.post('/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  const row = db.prepare('SELECT * FROM staff WHERE email = ?').get(String(email || '').trim().toLowerCase());
  if (!row || !bcrypt.compareSync(String(password || ''), row.password_hash)) {
    return res.status(401).json({ error: 'Invalid admin email or password.' });
  }
  if (!row.active) {
    return res.status(403).json({ error: 'This staff account has been deactivated.' });
  }
  const nowIso = new Date().toISOString();
  db.prepare('UPDATE staff SET last_login = ? WHERE id = ?').run(nowIso, row.id);
  recordAudit(row.name, row.role, 'Authentication', `Logged into Admin Panel (${row.role})`);

  const session = { id: row.id, name: row.name, email: row.email, role: row.role, loggedInAt: nowIso };
  const token = signToken({ id: row.id, email: row.email, role: row.role, kind: 'admin' });
  res.json({ token, session });
});

router.post('/auth/demo', (req, res) => {
  const { role } = req.body || {};
  const row =
    db.prepare('SELECT * FROM staff WHERE role = ? AND active = 1').get(role) ||
    db.prepare('SELECT * FROM staff WHERE active = 1').get();
  if (!row) return res.status(404).json({ error: 'No active staff account found.' });

  const nowIso = new Date().toISOString();
  db.prepare('UPDATE staff SET last_login = ? WHERE id = ?').run(nowIso, row.id);
  recordAudit(row.name, row.role, 'Authentication', `Demo sign-in (${row.role})`);

  const session = { id: row.id, name: row.name, email: row.email, role: row.role, loggedInAt: nowIso };
  const token = signToken({ id: row.id, email: row.email, role: row.role, kind: 'admin' });
  res.json({ token, session });
});

router.post('/auth/reset-password', (req, res) => {
  const { email, newPassword } = req.body || {};
  const norm = String(email || '').trim().toLowerCase();
  const row = db.prepare('SELECT * FROM staff WHERE email = ?').get(norm);
  if (!row) return res.status(404).json({ error: 'No staff account matches that email.' });
  if (!newPassword || newPassword.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }
  db.prepare('UPDATE staff SET password_hash = ? WHERE id = ?').run(bcrypt.hashSync(newPassword, 8), row.id);
  recordAudit(row.name, row.role, 'Security', `Password reset completed for ${norm}`);
  res.json({ ok: true });
});

// Admin Full Bootstrap
router.get('/bootstrap', requireAdmin(), (req, res) => {
  const artworks = db.prepare('SELECT * FROM artworks ORDER BY created_at DESC').all().map(mapArtwork);
  const categories = db.prepare('SELECT * FROM categories ORDER BY display_order ASC').all().map(mapCategory);
  const collections = db.prepare('SELECT * FROM collections ORDER BY display_order ASC').all().map(mapCollection);
  const artists = db.prepare('SELECT * FROM artists').all().map(mapArtist);
  const orders = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all().map(mapOrder);
  const customRequests = db.prepare('SELECT * FROM custom_requests ORDER BY created_at DESC').all().map(mapCustomRequest);
  const inquiries = db.prepare('SELECT * FROM inquiries ORDER BY created_at DESC').all().map((r) => ({
    ...r,
    createdAt: r.created_at,
    fullName: r.full_name,
  }));
  const users = db.prepare('SELECT * FROM customers ORDER BY created_at DESC').all().map(mapCustomer);
  const coupons = db.prepare('SELECT * FROM coupons').all().map(mapCoupon);
  const banners = db.prepare('SELECT * FROM banners').all().map(mapBanner);
  const reviews = db.prepare('SELECT * FROM reviews ORDER BY created_at DESC').all().map(mapReview);
  const mediaLibrary = db.prepare('SELECT * FROM media_library ORDER BY uploaded_at DESC').all().map(mapMedia);
  const inventoryLogs = db.prepare('SELECT * FROM inventory_logs ORDER BY at DESC LIMIT 100').all().map((l) => ({
    ...l,
    artworkId: l.artwork_id,
    artworkTitle: l.artwork_title,
  }));
  const activityLog = db.prepare('SELECT * FROM activity_log ORDER BY at DESC LIMIT 200').all();
  const staff = db.prepare('SELECT * FROM staff').all().map(mapStaff);

  res.json({
    artworks,
    categories,
    collections,
    artists,
    orders,
    customRequests,
    inquiries,
    users,
    coupons,
    banners,
    reviews,
    mediaLibrary,
    inventoryLogs,
    activityLog,
    staff,
    paymentMethods: getSetting('payment_methods', []),
    shippingTaxConfig: getSetting('shipping_tax', {}),
    cmsContent: getSetting('cms_content', {}),
    notificationTemplates: getSetting('notification_templates', []),
  });
});

// ================= PRODUCTS / ARTWORKS =================
router.post('/artworks', requireAdmin('products'), (req, res) => {
  const a = req.body || {};
  if (!a.title?.trim()) return res.status(400).json({ error: 'Artwork title is required.' });
  const nowDate = new Date().toISOString().slice(0, 10);
  const id = `art-${Date.now()}`;
  const baseSlug = (a.slug || a.title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
  const sku = a.sku?.trim() || `LUMA-${Date.now().toString().slice(-4)}`;
  const pubStatus = a.publicationStatus || 'Published';

  db.prepare(`
    INSERT INTO artworks (
      id, sku, slug, title, artist_id, artist_name, category, subcategory,
      price, sale_price, artwork_type, size, dimensions, height, width, depth, unit,
      orientation, colour, availability, stock, low_stock_threshold, publication_status,
      badge, is_bestseller, is_new_arrival, sales_count, created_at, updated_at,
      medium, materials, framing, year_created, edition_info, tags_json,
      seo_title, seo_description, short_description, story, shipping_info, images_json, alt_texts_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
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
    JSON.stringify(a.images || ['/images/art-abstract.jpg']), JSON.stringify(a.altTexts || [])
  );

  recordAudit(req.admin.name, req.admin.role, 'Products', `Created artwork "${a.title}" (${pubStatus})`);
  res.json({ artwork: mapArtwork(db.prepare('SELECT * FROM artworks WHERE id = ?').get(id)) });
});

router.put('/artworks/:id', requireAdmin('products'), (req, res) => {
  const existing = db.prepare('SELECT * FROM artworks WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Artwork not found.' });
  const cur = mapArtwork(existing);
  const u = { ...cur, ...req.body, updatedAt: new Date().toISOString().slice(0, 10) };
  if (req.body.badge !== undefined) {
    u.isBestseller = req.body.badge === 'Best Seller';
    u.isNewArrival = req.body.badge === 'New Arrival';
  }

  db.prepare(`
    UPDATE artworks SET
      sku=?, title=?, artist_id=?, artist_name=?, category=?, subcategory=?,
      price=?, sale_price=?, artwork_type=?, size=?, dimensions=?, orientation=?, colour=?,
      availability=?, stock=?, low_stock_threshold=?, publication_status=?,
      badge=?, is_bestseller=?, is_new_arrival=?, updated_at=?,
      medium=?, materials=?, framing=?, year_created=?, edition_info=?, tags_json=?,
      seo_title=?, seo_description=?, short_description=?, story=?, shipping_info=?,
      images_json=?, alt_texts_json=?
    WHERE id=?
  `).run(
    u.sku, u.title, u.artistId, u.artistName, u.category, u.subcategory,
    Number(u.price), u.salePrice ? Number(u.salePrice) : null, u.artworkType, u.size, u.dimensions,
    u.orientation, u.colour, u.availability, Number(u.stock), Number(u.lowStockThreshold || 1),
    u.publicationStatus || 'Published', u.badge || null, u.isBestseller ? 1 : 0, u.isNewArrival ? 1 : 0,
    u.updatedAt, u.medium, u.materials, u.framing, Number(u.yearCreated || 2026), u.editionInfo,
    JSON.stringify(u.tags || []), u.seoTitle || '', u.seoDescription || '', u.shortDescription || '',
    u.story || '', u.shippingInfo || '', JSON.stringify(u.images || []), JSON.stringify(u.altTexts || []),
    req.params.id
  );

  recordAudit(req.admin.name, req.admin.role, 'Products', `Updated artwork "${u.title}"`);
  res.json({ artwork: mapArtwork(db.prepare('SELECT * FROM artworks WHERE id = ?').get(req.params.id)) });
});

router.post('/artworks/bulk', requireAdmin('products'), (req, res) => {
  const { ids = [], action } = req.body || {};
  const nowDate = new Date().toISOString().slice(0, 10);
  if (action === 'delete') {
    const allOrders = db.prepare('SELECT items_json FROM orders').all();
    const protectedIds = new Set(
      allOrders.flatMap((o) => JSON.parse(o.items_json || '[]').map((i) => i.artworkId))
    );
    const deletable = ids.filter((id) => !protectedIds.has(id));
    for (const id of deletable) db.prepare('DELETE FROM artworks WHERE id = ?').run(id);
    recordAudit(req.admin.name, req.admin.role, 'Products', `Bulk deleted ${deletable.length} artwork(s)`);
    return res.json({ deletedCount: deletable.length, blockedCount: ids.length - deletable.length });
  }

  const nextStatus = action === 'publish' ? 'Published' : action === 'unpublish' ? 'Draft' : 'Archived';
  for (const id of ids) {
    db.prepare('UPDATE artworks SET publication_status = ?, updated_at = ? WHERE id = ?').run(nextStatus, nowDate, id);
  }
  recordAudit(req.admin.name, req.admin.role, 'Products', `Bulk set ${ids.length} artwork(s) to ${nextStatus}`);
  res.json({ ok: true, status: nextStatus });
});

router.delete('/artworks/:id', requireAdmin('products'), (req, res) => {
  const allOrders = db.prepare('SELECT items_json FROM orders').all();
  const inOrders = allOrders.some((o) =>
    JSON.parse(o.items_json || '[]').some((i) => i.artworkId === req.params.id)
  );
  if (inOrders) {
    return res.status(409).json({
      error: 'Cannot delete an artwork referenced in historical orders. Archive or Unpublish it instead.',
    });
  }
  db.prepare('DELETE FROM artworks WHERE id = ?').run(req.params.id);
  recordAudit(req.admin.name, req.admin.role, 'Products', `Deleted artwork ${req.params.id}`);
  res.json({ ok: true });
});

// ================= CATEGORIES & COLLECTIONS =================
router.post('/categories', requireAdmin('categories'), (req, res) => {
  const c = req.body || {};
  if (!c.name?.trim()) return res.status(400).json({ error: 'Category name is required.' });
  const id = c.id || `cat-${Date.now()}`;
  const slug = c.slug || c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  db.prepare(`
    INSERT INTO categories (id, name, slug, description, image, parent_category, display_order, published)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name=excluded.name, description=excluded.description, image=excluded.image,
      parent_category=excluded.parent_category, display_order=excluded.display_order, published=excluded.published
  `).run(id, c.name.trim(), slug, c.description || '', c.image || '/images/art-abstract.jpg', c.parentCategory || '', Number(c.displayOrder) || 1, c.published !== false ? 1 : 0);

  recordAudit(req.admin.name, req.admin.role, 'Categories', `Saved category "${c.name}"`);
  res.json({ category: mapCategory(db.prepare('SELECT * FROM categories WHERE id = ?').get(id)) });
});

router.delete('/categories/:id', requireAdmin('categories'), (req, res) => {
  const cat = db.prepare('SELECT * FROM categories WHERE id = ?').get(req.params.id);
  if (!cat) return res.status(404).json({ error: 'Category not found.' });
  const count = db.prepare('SELECT COUNT(*) AS c FROM artworks WHERE category = ?').get(cat.name).c;
  if (count > 0) {
    return res.status(409).json({
      error: `Warning: "${cat.name}" still contains ${count} artwork(s). Hide it or reassign artworks first.`,
    });
  }
  db.prepare('DELETE FROM categories WHERE id = ?').run(req.params.id);
  recordAudit(req.admin.name, req.admin.role, 'Categories', `Deleted category "${cat.name}"`);
  res.json({ ok: true });
});

router.post('/collections', requireAdmin('categories'), (req, res) => {
  const col = req.body || {};
  if (!col.title?.trim()) return res.status(400).json({ error: 'Collection title required.' });
  const id = col.id || `col-${Date.now()}`;
  const slug = col.slug || col.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  db.prepare(`
    INSERT INTO collections (id, title, slug, description, cover_image, display_order, show_on_home, artwork_ids_json)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      title=excluded.title, description=excluded.description, cover_image=excluded.cover_image,
      display_order=excluded.display_order, show_on_home=excluded.show_on_home, artwork_ids_json=excluded.artwork_ids_json
  `).run(id, col.title.trim(), slug, col.description || '', col.coverImage || '/images/hero-gallery.jpg', Number(col.displayOrder) || 1, col.showOnHome !== false ? 1 : 0, JSON.stringify(col.artworkIds || []));

  recordAudit(req.admin.name, req.admin.role, 'Collections', `Saved collection "${col.title}"`);
  res.json({ collection: mapCollection(db.prepare('SELECT * FROM collections WHERE id = ?').get(id)) });
});

// ================= ARTISTS =================
router.post('/artists', requireAdmin('artists'), (req, res) => {
  const a = req.body || {};
  if (!a.name?.trim()) return res.status(400).json({ error: 'Artist name required.' });
  const id = a.id || `artist-${Date.now()}`;
  db.prepare(`
    INSERT INTO artists (id, name, role, city, specialty, bio, full_bio, website, instagram, featured, status, image)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name=excluded.name, role=excluded.role, city=excluded.city, specialty=excluded.specialty,
      bio=excluded.bio, full_bio=excluded.full_bio, website=excluded.website, instagram=excluded.instagram,
      featured=excluded.featured, status=excluded.status, image=excluded.image
  `).run(id, a.name.trim(), a.role || '', a.city || '', a.specialty || '', a.bio || '', a.fullBio || a.bio || '', a.website || '', a.instagram || '', a.featured !== false ? 1 : 0, a.status || 'Published', a.image || '/images/art-abstract.jpg');

  recordAudit(req.admin.name, req.admin.role, 'Artists', `Saved artist "${a.name}"`);
  res.json({ artist: mapArtist(db.prepare('SELECT * FROM artists WHERE id = ?').get(id)) });
});

// ================= INVENTORY =================
router.post('/inventory/adjust', requireAdmin('inventory'), (req, res) => {
  const { artworkId, newStock, newAvailability, reason } = req.body || {};
  const art = db.prepare('SELECT * FROM artworks WHERE id = ?').get(artworkId);
  if (!art) return res.status(404).json({ error: 'Artwork not found.' });

  const nowIso = new Date().toISOString();
  const delta = Number(newStock) - art.stock;
  const nextBadge = newAvailability === 'Sold Out' ? 'Sold Out' : art.badge === 'Sold Out' ? null : art.badge;

  db.prepare('UPDATE artworks SET stock = ?, availability = ?, badge = ?, updated_at = ? WHERE id = ?').run(
    Number(newStock),
    newAvailability,
    nextBadge,
    nowIso.slice(0, 10),
    artworkId
  );

  const logId = `inv-${Date.now()}`;
  db.prepare(
    'INSERT INTO inventory_logs (id, at, artwork_id, artwork_title, delta, reason, actor) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(logId, nowIso, artworkId, art.title, delta, reason || 'Manual adjustment', req.admin.name);

  recordAudit(req.admin.name, req.admin.role, 'Inventory', `Adjusted "${art.title}" stock (${delta >= 0 ? '+' : ''}${delta}) -> ${newAvailability}`);
  res.json({
    artwork: mapArtwork(db.prepare('SELECT * FROM artworks WHERE id = ?').get(artworkId)),
    log: { id: logId, at: nowIso, artworkId, artworkTitle: art.title, delta, reason: reason || 'Manual adjustment', actor: req.admin.name },
  });
});

// ================= ORDERS =================
router.put('/orders/:id', requireAdmin('orders'), (req, res) => {
  const existing = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Order not found.' });
  const ord = mapOrder(existing);
  const { updates = {}, restoreStockOnCancel = false } = req.body || {};
  const nowIso = new Date().toISOString();

  const nextStatus = updates.status || ord.status;
  const history =
    updates.status && updates.status !== ord.status
      ? [...ord.history, { status: updates.status, at: nowIso, by: req.admin.name, reason: updates.statusReason || '' }]
      : ord.history;

  db.prepare(`
    UPDATE orders SET
      status=?, payment_status=?, transaction_ref=?, courier=?, tracking_number=?,
      internal_notes=?, refunded_amount=?, history_json=?
    WHERE id=?
  `).run(
    nextStatus,
    updates.paymentStatus ?? ord.paymentStatus,
    updates.transactionRef ?? ord.transactionRef,
    updates.courier ?? ord.courier,
    updates.trackingNumber ?? ord.trackingNumber,
    updates.internalNotes ?? ord.internalNotes,
    Number(updates.refundedAmount ?? ord.refundedAmount) || 0,
    JSON.stringify(history),
    req.params.id
  );

  if (restoreStockOnCancel && ['Cancelled', 'Refunded'].includes(nextStatus)) {
    for (const item of ord.items) {
      const art = db.prepare('SELECT * FROM artworks WHERE id = ?').get(item.artworkId);
      if (!art) continue;
      const restored = art.stock + item.quantity;
      const avail = restored > 0 && art.availability === 'Sold Out' ? 'In Stock' : art.availability;
      const badge = art.badge === 'Sold Out' ? null : art.badge;
      db.prepare('UPDATE artworks SET stock = ?, availability = ?, badge = ? WHERE id = ?').run(restored, avail, badge, art.id);
      db.prepare('INSERT INTO inventory_logs (id, at, artwork_id, artwork_title, delta, reason, actor) VALUES (?, ?, ?, ?, ?, ?, ?)').run(
        `inv-${Date.now()}-${art.id}`, nowIso, art.id, art.title, item.quantity, `Stock restored on ${nextStatus} (${ord.orderNumber})`, req.admin.name
      );
    }
  }

  if (updates.status && updates.status !== ord.status) {
    pushNotification(
      'shipping',
      `Order ${ord.orderNumber} — ${updates.status}`,
      updates.trackingNumber
        ? `Status: ${updates.status}. Courier: ${updates.courier || 'Partner'} (${updates.trackingNumber}).`
        : `Your order status is now: ${updates.status}.`
    );
  }

  recordAudit(req.admin.name, req.admin.role, 'Orders', `Updated order ${ord.orderNumber} (${nextStatus})`);
  res.json({ order: mapOrder(db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id)) });
});

// ================= CUSTOM REQUESTS & INQUIRIES =================
router.put('/custom-requests/:id', requireAdmin('requests'), (req, res) => {
  const existing = db.prepare('SELECT * FROM custom_requests WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Custom request not found.' });
  const cur = mapCustomRequest(existing);
  const u = req.body || {};

  db.prepare(
    'UPDATE custom_requests SET status = ?, quote_json = ?, internal_notes = ? WHERE id = ?'
  ).run(
    u.status || cur.status,
    u.quote !== undefined ? JSON.stringify(u.quote) : existing.quote_json,
    u.internalNotes ?? cur.internalNotes,
    req.params.id
  );

  if (u.status && u.status !== cur.status) {
    pushNotification('custom', `Commission ${cur.id} Update`, `Your custom artwork request status changed to: ${u.status}.`);
  }
  recordAudit(req.admin.name, req.admin.role, 'Custom Requests', `Updated ${cur.id} (${u.status || 'quote'})`);
  res.json({ request: mapCustomRequest(db.prepare('SELECT * FROM custom_requests WHERE id = ?').get(req.params.id)) });
});

router.post('/custom-requests/:id/convert', requireAdmin('requests'), (req, res) => {
  const existing = db.prepare('SELECT * FROM custom_requests WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Custom request not found.' });
  const r = mapCustomRequest(existing);
  const quotedPrice = Number(r.quote?.price) || 65000;
  const orderNumber = `LUMA-${Math.floor(100000 + Math.random() * 900000)}`;
  const nowIso = new Date().toISOString();
  const total = quotedPrice * (r.quantity || 1);

  db.prepare(`
    INSERT INTO orders (
      id, order_number, created_at, customer_json, shipping_address_json, delivery_method_json,
      payment_method, payment_label, payment_status, transaction_ref, courier, tracking_number,
      internal_notes, items_json, subtotal, discount, coupon_code, shipping_fee, tax, total, refunded_amount, status, history_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    orderNumber, orderNumber, nowIso,
    JSON.stringify({ fullName: r.fullName, email: r.email, phone: r.phone }),
    JSON.stringify({ house: 'Custom Commission Delivery', street: 'To be confirmed prior to dispatch', city: 'Lahore', province: 'Punjab', postalCode: '', country: 'Pakistan', instructions: r.specialInstructions || '' }),
    JSON.stringify({ id: 'custom_crate', label: 'Bespoke Commission Crating', fee: 0, eta: r.quote?.timeline || '3–4 weeks' }),
    'bank_transfer', 'Direct Bank Transfer (IBFT)', r.quote?.depositPaid ? 'Partially Paid' : 'Pending', `COMM-${r.id}`, '', '',
    `Converted from ${r.id}. Specs: ${r.size}, ${r.medium}. ${r.ideaDescription}`,
    JSON.stringify([{ artworkId: `custom-${r.id}`, sku: r.id, title: `Custom Commission: ${r.category}`, artistName: 'LUMA Bespoke Studio', price: quotedPrice, quantity: r.quantity || 1, image: r.references?.[0]?.dataUrl || '/images/art-calligraphy.jpg', dimensions: r.size }]),
    total, 0, null, 0, 0, total, 0, 'Confirmed',
    JSON.stringify([{ status: 'Confirmed', at: nowIso, by: req.admin.name, reason: `Converted from ${r.id}` }])
  );

  db.prepare('UPDATE custom_requests SET status = ?, converted_order_id = ? WHERE id = ?').run(
    'Approved / Deposit Pending',
    orderNumber,
    r.id
  );

  recordAudit(req.admin.name, req.admin.role, 'Custom Requests', `Converted ${r.id} into order ${orderNumber}`);
  res.json({
    order: mapOrder(db.prepare('SELECT * FROM orders WHERE id = ?').get(orderNumber)),
    request: mapCustomRequest(db.prepare('SELECT * FROM custom_requests WHERE id = ?').get(r.id)),
  });
});

router.put('/inquiries/:id', requireAdmin('requests'), (req, res) => {
  db.prepare('UPDATE inquiries SET status = ? WHERE id = ?').run(req.body?.status || 'Responded', req.params.id);
  recordAudit(req.admin.name, req.admin.role, 'Inquiries', `Marked inquiry ${req.params.id} as ${req.body?.status}`);
  res.json({ ok: true });
});

// ================= CUSTOMERS & REVIEWS =================
router.put('/customers/:id', requireAdmin('customers'), (req, res) => {
  const existing = db.prepare('SELECT * FROM customers WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Customer not found.' });
  const { active, notes } = req.body || {};
  db.prepare('UPDATE customers SET active = ?, notes = ? WHERE id = ?').run(
    active !== undefined ? (active ? 1 : 0) : existing.active,
    notes !== undefined ? notes : existing.notes,
    req.params.id
  );
  recordAudit(req.admin.name, req.admin.role, 'Customers', `Updated customer ${req.params.id}`);
  res.json({ user: mapCustomer(db.prepare('SELECT * FROM customers WHERE id = ?').get(req.params.id)) });
});

router.post('/customers/:id/reset-password', requireAdmin('customers'), (req, res) => {
  const { newPassword } = req.body || {};
  db.prepare('UPDATE customers SET password_hash = ? WHERE id = ?').run(
    bcrypt.hashSync(newPassword || 'LumaReset2026', 8),
    req.params.id
  );
  recordAudit(req.admin.name, req.admin.role, 'Customers', `Triggered password reset for customer ${req.params.id}`);
  res.json({ ok: true });
});

router.put('/reviews/:id', requireAdmin('reviews'), (req, res) => {
  db.prepare('UPDATE reviews SET status = ? WHERE id = ?').run(req.body?.status || 'Approved', req.params.id);
  recordAudit(req.admin.name, req.admin.role, 'Reviews', `Set review ${req.params.id} to ${req.body?.status}`);
  res.json({ review: mapReview(db.prepare('SELECT * FROM reviews WHERE id = ?').get(req.params.id)) });
});

router.post('/reviews', requireAdmin('reviews'), (req, res) => {
  const r = req.body || {};
  const id = `rev-${Date.now()}`;
  const createdAt = new Date().toISOString().slice(0, 10);
  db.prepare(
    'INSERT INTO reviews (id, artwork_id, artwork_title, author_name, city, rating, quote, verified_purchase, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(id, r.artworkId, r.artworkTitle, r.authorName, r.city || '', Number(r.rating) || 5, r.quote, r.verifiedPurchase ? 1 : 0, r.status || 'Approved', createdAt);
  recordAudit(req.admin.name, req.admin.role, 'Reviews', `Added collector review by ${r.authorName}`);
  res.json({ review: mapReview(db.prepare('SELECT * FROM reviews WHERE id = ?').get(id)) });
});

// ================= COUPONS, BANNERS, CMS, MEDIA =================
router.post('/coupons', requireAdmin('coupons'), (req, res) => {
  const c = req.body || {};
  const code = String(c.code || '').trim().toUpperCase();
  if (!code) return res.status(400).json({ error: 'Coupon code is required.' });
  db.prepare(`
    INSERT INTO coupons (code, campaign_name, type, value, min_subtotal, max_discount, usage_limit, per_customer_limit, used_count, start_date, expiry_date, applicable_category, active, description)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, 1, ?)
    ON CONFLICT(code) DO UPDATE SET
      campaign_name=excluded.campaign_name, type=excluded.type, value=excluded.value,
      min_subtotal=excluded.min_subtotal, max_discount=excluded.max_discount, usage_limit=excluded.usage_limit,
      start_date=excluded.start_date, expiry_date=excluded.expiry_date, applicable_category=excluded.applicable_category,
      active=1, description=excluded.description
  `).run(code, c.campaignName || '', c.type || 'percent', Number(c.value) || 10, Number(c.minSubtotal) || 0, Number(c.maxDiscount) || 0, Number(c.usageLimit) || 100, Number(c.perCustomerLimit) || 1, c.startDate || '', c.expiryDate || '', c.applicableCategory || 'All', c.description || '');
  recordAudit(req.admin.name, req.admin.role, 'Promotions', `Saved coupon ${code}`);
  res.json({ coupon: mapCoupon(db.prepare('SELECT * FROM coupons WHERE code = ?').get(code)) });
});

router.patch('/coupons/:code/toggle', requireAdmin('coupons'), (req, res) => {
  const row = db.prepare('SELECT * FROM coupons WHERE code = ?').get(req.params.code);
  if (!row) return res.status(404).json({ error: 'Coupon not found.' });
  db.prepare('UPDATE coupons SET active = ? WHERE code = ?').run(row.active ? 0 : 1, req.params.code);
  recordAudit(req.admin.name, req.admin.role, 'Promotions', `Toggled coupon ${req.params.code}`);
  res.json({ coupon: mapCoupon(db.prepare('SELECT * FROM coupons WHERE code = ?').get(req.params.code)) });
});

router.post('/banners', requireAdmin('coupons'), (req, res) => {
  const b = req.body || {};
  const id = b.id || `ban-${Date.now()}`;
  db.prepare(`
    INSERT INTO banners (id, title, heading, description, image, cta_label, destination_url, start_date, end_date, active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      title=excluded.title, heading=excluded.heading, description=excluded.description,
      image=excluded.image, cta_label=excluded.cta_label, destination_url=excluded.destination_url,
      start_date=excluded.start_date, end_date=excluded.end_date, active=excluded.active
  `).run(id, b.title || '', b.heading || '', b.description || '', b.image || '/images/hero-gallery.jpg', b.ctaLabel || 'Explore', b.destinationUrl || '/shop', b.startDate || '', b.endDate || '', b.active ? 1 : 0);
  recordAudit(req.admin.name, req.admin.role, 'Promotions', `Saved banner "${b.title}"`);
  res.json({ banner: mapBanner(db.prepare('SELECT * FROM banners WHERE id = ?').get(id)) });
});

router.put('/cms', requireAdmin('cms'), (req, res) => {
  const current = getSetting('cms_content', {});
  const next = { ...current, ...req.body };
  setSetting('cms_content', next);
  recordAudit(req.admin.name, req.admin.role, 'CMS', 'Published website content updates');
  res.json({ cmsContent: next });
});

router.patch('/media/:id', requireAdmin('media'), (req, res) => {
  db.prepare('UPDATE media_library SET alt = ? WHERE id = ?').run(req.body?.alt || '', req.params.id);
  res.json({ ok: true });
});

router.delete('/media/:id', requireAdmin('media'), (req, res) => {
  db.prepare('DELETE FROM media_library WHERE id = ?').run(req.params.id);
  recordAudit(req.admin.name, req.admin.role, 'Media', `Deleted media ${req.params.id}`);
  res.json({ ok: true });
});

// ================= PAYMENTS, SHIPPING, TEMPLATES, STAFF, BACKUP =================
router.patch('/payments/:id/toggle', requireAdmin('payments'), (req, res) => {
  const list = getSetting('payment_methods', []).map((pm) =>
    pm.id === req.params.id ? { ...pm, enabled: !pm.enabled } : pm
  );
  setSetting('payment_methods', list);
  recordAudit(req.admin.name, req.admin.role, 'Payments', `Toggled payment method ${req.params.id}`);
  res.json({ paymentMethods: list });
});

router.put('/payments/:id', requireAdmin('payments'), (req, res) => {
  const list = getSetting('payment_methods', []).map((pm) =>
    pm.id === req.params.id ? { ...pm, ...req.body } : pm
  );
  setSetting('payment_methods', list);
  recordAudit(req.admin.name, req.admin.role, 'Payments', `Updated gateway instructions for ${req.params.id}`);
  res.json({ paymentMethods: list });
});

router.put('/shipping-tax', requireAdmin('payments'), (req, res) => {
  const next = { ...getSetting('shipping_tax', {}), ...req.body };
  setSetting('shipping_tax', next);
  recordAudit(req.admin.name, req.admin.role, 'Shipping & Tax', 'Updated delivery rates / tax settings');
  res.json({ shippingTaxConfig: next });
});

router.put('/notification-templates/:id', requireAdmin('settings'), (req, res) => {
  const list = getSetting('notification_templates', []).map((t) =>
    t.id === req.params.id ? { ...t, ...req.body } : t
  );
  setSetting('notification_templates', list);
  recordAudit(req.admin.name, req.admin.role, 'Notifications', `Updated email template ${req.params.id}`);
  res.json({ notificationTemplates: list });
});

router.post('/staff', requireAdmin('staff'), (req, res) => {
  const s = req.body || {};
  if (!s.name?.trim() || !s.email?.includes('@')) {
    return res.status(400).json({ error: 'Name and valid email are required.' });
  }
  const id = s.id || `staff-${Date.now()}`;
  const existing = s.id ? db.prepare('SELECT * FROM staff WHERE id = ?').get(s.id) : null;
  const hash = s.password ? bcrypt.hashSync(s.password, 8) : existing?.password_hash || bcrypt.hashSync('luma2026', 8);

  db.prepare(`
    INSERT INTO staff (id, name, email, role, password_hash, active, last_login)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name=excluded.name, email=excluded.email, role=excluded.role,
      password_hash=excluded.password_hash, active=excluded.active
  `).run(id, s.name.trim(), s.email.trim().toLowerCase(), s.role || 'Store Manager', hash, s.active !== false ? 1 : 0, existing?.last_login || null);

  recordAudit(req.admin.name, req.admin.role, 'Staff & Roles', `Saved staff "${s.name}" (${s.role})`);
  res.json({ staffMember: mapStaff(db.prepare('SELECT * FROM staff WHERE id = ?').get(id)) });
});

router.get('/backup', requireAdmin('settings'), (req, res) => {
  recordAudit(req.admin.name, req.admin.role, 'Backup', 'Exported full SQLite JSON backup');
  res.json({
    exportedAt: new Date().toISOString(),
    artworks: db.prepare('SELECT * FROM artworks').all().map(mapArtwork),
    categories: db.prepare('SELECT * FROM categories').all().map(mapCategory),
    collections: db.prepare('SELECT * FROM collections').all().map(mapCollection),
    artists: db.prepare('SELECT * FROM artists').all().map(mapArtist),
    orders: db.prepare('SELECT * FROM orders').all().map(mapOrder),
    customRequests: db.prepare('SELECT * FROM custom_requests').all().map(mapCustomRequest),
    coupons: db.prepare('SELECT * FROM coupons').all().map(mapCoupon),
    banners: db.prepare('SELECT * FROM banners').all().map(mapBanner),
    reviews: db.prepare('SELECT * FROM reviews').all().map(mapReview),
    paymentMethods: getSetting('payment_methods', []),
    shippingTaxConfig: getSetting('shipping_tax', {}),
    cmsContent: getSetting('cms_content', {}),
    notificationTemplates: getSetting('notification_templates', []),
  });
});

router.post('/restore', requireAdmin('settings'), (req, res) => {
  const snap = req.body || {};
  if (!Array.isArray(snap.artworks)) {
    return res.status(400).json({ error: 'Invalid backup payload.' });
  }
  if (snap.paymentMethods) setSetting('payment_methods', snap.paymentMethods);
  if (snap.shippingTaxConfig) setSetting('shipping_tax', snap.shippingTaxConfig);
  if (snap.cmsContent) setSetting('cms_content', snap.cmsContent);
  if (snap.notificationTemplates) setSetting('notification_templates', snap.notificationTemplates);

  recordAudit(req.admin.name, req.admin.role, 'Backup', 'Restored settings snapshot from backup');
  res.json({ ok: true });
});

export default router;
