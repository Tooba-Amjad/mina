import express from 'express';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import { pool, getSetting } from '../db.js';
import { signToken, requireCustomer, pushNotification } from '../auth.js';
import {
  mapArtwork,
  mapCategory,
  mapCollection,
  mapArtist,
  mapOrder,
  mapBanner,
  mapReview,
  mapCustomer,
} from '../mappers.js';

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024 },
  fileFilter: (_, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Only JPG, PNG, WEBP, or SVG images are allowed.'));
  },
});

const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Public Storefront Bootstrap
router.get(
  '/bootstrap',
  asyncHandler(async (req, res) => {
    const [artRes, catRes, colRes, artistRes, revRes, banRes, notifRes] = await Promise.all([
      pool.query("SELECT * FROM luma_artworks WHERE publication_status = 'Published' ORDER BY created_at DESC"),
      pool.query('SELECT * FROM luma_categories WHERE published = 1 ORDER BY display_order ASC'),
      pool.query('SELECT * FROM luma_collections ORDER BY display_order ASC'),
      pool.query("SELECT * FROM luma_artists WHERE status = 'Published'"),
      pool.query("SELECT * FROM luma_reviews WHERE status = 'Approved' ORDER BY created_at DESC"),
      pool.query('SELECT * FROM luma_banners'),
      pool.query('SELECT * FROM luma_notifications ORDER BY created_at DESC LIMIT 20'),
    ]);

    const [paymentMethods, shippingTaxConfig, cmsContent] = await Promise.all([
      getSetting('payment_methods', []),
      getSetting('shipping_tax', {}),
      getSetting('cms_content', {}),
    ]);

    res.json({
      artworks: artRes.rows.map(mapArtwork),
      categories: catRes.rows.map(mapCategory),
      collections: colRes.rows.map(mapCollection),
      artists: artistRes.rows.map(mapArtist),
      reviews: revRes.rows.map(mapReview),
      banners: banRes.rows.map(mapBanner),
      notifications: notifRes.rows.map((n) => ({ ...n, createdAt: n.created_at, read: Boolean(n.read) })),
      paymentMethods,
      shippingTaxConfig,
      cmsContent,
    });
  })
);

// Upload image stored persistently as data URL in Supabase Postgres media_library
router.post(
  '/upload',
  upload.single('file'),
  asyncHandler(async (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'No image uploaded.' });
    const dataUrl = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
    const id = `med-${Date.now()}`;
    const nowDate = new Date().toISOString().slice(0, 10);
    const alt = req.body?.alt || req.file.originalname.replace(/\.[^.]+$/, '');
    const sizeKb = Math.max(1, Math.round(req.file.size / 1024));

    await pool.query(
      'INSERT INTO luma_media_library (id, name, url, type, size_kb, alt, uploaded_at) VALUES ($1,$2,$3,$4,$5,$6,$7)',
      [id, req.file.originalname, dataUrl, req.file.mimetype, sizeKb, alt, nowDate]
    );

    res.json({
      id,
      name: req.file.originalname,
      url: dataUrl,
      type: req.file.mimetype,
      sizeKb,
      alt,
      uploadedAt: nowDate,
    });
  })
);

// Customer Auth
router.post(
  '/auth/register',
  asyncHandler(async (req, res) => {
    const { fullName, email, password, phone } = req.body || {};
    if (!fullName?.trim() || !email?.includes('@') || !password || password.length < 4) {
      return res.status(400).json({ error: 'Full name, valid email, and password (4+ chars) are required.' });
    }
    const norm = email.trim().toLowerCase();
    const { rows: existing } = await pool.query('SELECT id FROM luma_customers WHERE email = $1', [norm]);
    if (existing.length > 0) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const id = `user-${Date.now()}`;
    const now = new Date().toISOString();
    await pool.query(
      'INSERT INTO luma_customers (id, full_name, email, phone, password_hash, active, notes, addresses_json, created_at) VALUES ($1,$2,$3,$4,$5,1,$6,$7,$8)',
      [id, fullName.trim(), norm, phone?.trim() || '', bcrypt.hashSync(password, 8), '', '[]', now]
    );

    const { rows } = await pool.query('SELECT * FROM luma_customers WHERE id = $1', [id]);
    const user = mapCustomer(rows[0]);
    const token = signToken({ id: user.id, email: user.email, kind: 'customer' });
    res.json({ token, user });
  })
);

router.post(
  '/auth/login',
  asyncHandler(async (req, res) => {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ error: 'Email and password are required.' });
    const { rows } = await pool.query('SELECT * FROM luma_customers WHERE email = $1', [
      email.trim().toLowerCase(),
    ]);
    const row = rows[0];
    if (!row || !bcrypt.compareSync(password, row.password_hash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    if (!row.active) {
      return res.status(403).json({ error: 'This account has been deactivated. Contact LUMA Support.' });
    }
    const user = mapCustomer(row);
    const token = signToken({ id: user.id, email: user.email, kind: 'customer' });
    res.json({ token, user });
  })
);

router.post(
  '/auth/reset-password',
  asyncHandler(async (req, res) => {
    const { email, newPassword } = req.body || {};
    if (!email?.includes('@') || !newPassword || newPassword.length < 4) {
      return res.status(400).json({ error: 'Valid email and new password (4+ chars) required.' });
    }
    const norm = email.trim().toLowerCase();
    const { rows } = await pool.query('SELECT id FROM luma_customers WHERE email = $1', [norm]);
    if (!rows[0]) return res.status(404).json({ error: 'No registered account matches that email.' });

    await pool.query('UPDATE luma_customers SET password_hash = $1 WHERE id = $2', [
      bcrypt.hashSync(newPassword, 8),
      rows[0].id,
    ]);
    res.json({ ok: true });
  })
);

router.get(
  '/account/me',
  requireCustomer,
  asyncHandler(async (req, res) => {
    const user = mapCustomer(req.customer);
    const { rows } = await pool.query('SELECT * FROM luma_orders ORDER BY created_at DESC');
    const orders = rows
      .map(mapOrder)
      .filter((o) => o.customer?.email?.toLowerCase() === user.email.toLowerCase());
    res.json({ user, orders });
  })
);

router.put(
  '/account/profile',
  requireCustomer,
  asyncHandler(async (req, res) => {
    const { fullName, phone } = req.body || {};
    await pool.query('UPDATE luma_customers SET full_name = $1, phone = $2 WHERE id = $3', [
      fullName?.trim() || req.customer.full_name,
      phone?.trim() ?? req.customer.phone,
      req.customer.id,
    ]);
    const { rows } = await pool.query('SELECT * FROM luma_customers WHERE id = $1', [req.customer.id]);
    res.json({ user: mapCustomer(rows[0]) });
  })
);

router.post(
  '/account/addresses',
  requireCustomer,
  asyncHandler(async (req, res) => {
    const addresses = JSON.parse(req.customer.addresses_json || '[]');
    const next = [...addresses, { ...req.body, id: `addr-${Date.now()}` }];
    await pool.query('UPDATE luma_customers SET addresses_json = $1 WHERE id = $2', [
      JSON.stringify(next),
      req.customer.id,
    ]);
    const { rows } = await pool.query('SELECT * FROM luma_customers WHERE id = $1', [req.customer.id]);
    res.json({ user: mapCustomer(rows[0]) });
  })
);

router.delete(
  '/account/addresses/:id',
  requireCustomer,
  asyncHandler(async (req, res) => {
    const addresses = JSON.parse(req.customer.addresses_json || '[]').filter(
      (a) => a.id !== req.params.id
    );
    await pool.query('UPDATE luma_customers SET addresses_json = $1 WHERE id = $2', [
      JSON.stringify(addresses),
      req.customer.id,
    ]);
    const { rows } = await pool.query('SELECT * FROM luma_customers WHERE id = $1', [req.customer.id]);
    res.json({ user: mapCustomer(rows[0]) });
  })
);

// Coupon Validation
router.post(
  '/coupons/validate',
  asyncHandler(async (req, res) => {
    const { code, subtotal, categoriesInCart = [] } = req.body || {};
    const norm = String(code || '').trim().toUpperCase();
    if (!norm) return res.status(400).json({ error: 'Please enter a coupon code.' });

    const { rows } = await pool.query('SELECT * FROM luma_coupons WHERE code = $1 AND active = 1', [norm]);
    const row = rows[0];
    if (!row) return res.status(404).json({ error: 'Coupon code is invalid or inactive.' });

    const today = new Date().toISOString().slice(0, 10);
    if (row.start_date && today < row.start_date) {
      return res.status(400).json({ error: 'This coupon campaign has not started yet.' });
    }
    if (row.expiry_date && today > row.expiry_date) {
      return res.status(400).json({ error: 'This coupon code has expired.' });
    }
    if (row.usage_limit && row.used_count >= row.usage_limit) {
      return res.status(400).json({ error: 'This coupon has reached its overall usage limit.' });
    }
    if ((subtotal || 0) < (row.min_subtotal || 0)) {
      return res.status(400).json({
        error: `This code requires a minimum subtotal of PKR ${row.min_subtotal.toLocaleString('en-PK')}.`,
      });
    }
    if (row.applicable_category && row.applicable_category !== 'All') {
      if (!categoriesInCart.includes(row.applicable_category)) {
        return res.status(400).json({
          error: `This coupon applies only to ${row.applicable_category} artworks.`,
        });
      }
    }

    res.json({
      coupon: {
        code: row.code,
        campaignName: row.campaign_name,
        type: row.type,
        value: row.value,
        minSubtotal: row.min_subtotal,
        maxDiscount: row.max_discount,
        applicableCategory: row.applicable_category,
        description: row.description,
      },
    });
  })
);

// Place Order with PostgreSQL Row Locking Transaction (FOR UPDATE)
router.post(
  '/orders',
  asyncHandler(async (req, res) => {
    const { customer, shippingAddress, deliveryMethod, paymentMethodId, items, couponCode } = req.body || {};
    if (!customer?.fullName || !customer?.email || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Customer info and at least one item are required.' });
    }

    const paymentMethods = await getSetting('payment_methods', []);
    const methodObj = paymentMethods.find((p) => p.id === paymentMethodId && p.enabled);
    if (!methodObj) {
      return res.status(400).json({ error: 'Selected payment method is not currently enabled.' });
    }

    const shippingTax = await getSetting('shipping_tax', {});
    const nowIso = new Date().toISOString();
    const orderNumber = `LUMA-${Math.floor(100000 + Math.random() * 900000)}`;

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      let subtotal = 0;
      const verifiedItems = [];

      for (const item of items) {
        const { rows } = await client.query('SELECT * FROM luma_artworks WHERE id = $1 FOR UPDATE', [
          item.artworkId,
        ]);
        const art = rows[0];
        if (
          !art ||
          art.publication_status !== 'Published' ||
          ['Sold Out', 'Reserved', 'Unavailable'].includes(art.availability) ||
          art.stock < item.quantity
        ) {
          throw new Error(`"${item.title || item.artworkId}" is no longer available in the requested quantity.`);
        }

        const unitPrice =
          art.sale_price && art.sale_price > 0 && art.sale_price < art.price ? art.sale_price : art.price;
        subtotal += unitPrice * item.quantity;

        verifiedItems.push({
          artworkId: art.id,
          sku: art.sku || art.id,
          slug: art.slug,
          title: art.title,
          artistName: art.artist_name,
          category: art.category,
          price: unitPrice,
          quantity: item.quantity,
          image: JSON.parse(art.images_json || '[]')[0] || '/images/art-abstract.jpg',
          dimensions: art.dimensions,
        });

        const nextStock = Math.max(0, art.stock - item.quantity);
        const nextAvail = nextStock === 0 ? 'Sold Out' : art.availability;
        const nextBadge = nextStock === 0 ? 'Sold Out' : art.badge;

        await client.query(
          'UPDATE luma_artworks SET stock = $1, sales_count = sales_count + $2, availability = $3, badge = $4, updated_at = $5 WHERE id = $6',
          [nextStock, item.quantity, nextAvail, nextBadge, nowIso.slice(0, 10), art.id]
        );

        await client.query(
          'INSERT INTO luma_inventory_logs (id, at, artwork_id, artwork_title, delta, reason, actor) VALUES ($1,$2,$3,$4,$5,$6,$7)',
          [`inv-${Date.now()}-${art.id}`, nowIso, art.id, art.title, -item.quantity, `Order ${orderNumber} placed`, 'Checkout']
        );
      }

      let discount = 0;
      let shippingDiscount = 0;
      const stdFee =
        subtotal >= (shippingTax.freeShippingThreshold ?? 80000) ? 0 : (shippingTax.standardFee ?? 1500);
      const baseDeliveryFee = deliveryMethod?.id === 'white_glove' ? (shippingTax.expressFee ?? 3000) : stdFee;

      if (couponCode) {
        const { rows: cRows } = await client.query(
          'SELECT * FROM luma_coupons WHERE code = $1 AND active = 1',
          [couponCode.toUpperCase()]
        );
        const coupon = cRows[0];
        if (coupon && subtotal >= (coupon.min_subtotal || 0)) {
          if (coupon.type === 'percent') {
            const raw = Math.round((subtotal * coupon.value) / 100);
            discount = coupon.max_discount ? Math.min(raw, coupon.max_discount) : raw;
          } else if (coupon.type === 'fixed') {
            discount = Math.min(subtotal, coupon.value);
          } else if (coupon.type === 'shipping') {
            shippingDiscount = baseDeliveryFee;
          }
          await client.query('UPDATE luma_coupons SET used_count = used_count + 1 WHERE code = $1', [
            coupon.code,
          ]);
        }
      }

      const shippingFee = Math.max(0, baseDeliveryFee - shippingDiscount);
      const taxable = Math.max(0, subtotal - discount);
      const tax = Math.round((taxable * (shippingTax.taxRatePercent || 0)) / 100);
      const total = taxable + shippingFee + tax;
      const initialStatus = methodObj.id === 'cod' ? 'Confirmed' : 'Pending';

      await client.query(
        `INSERT INTO luma_orders (
          id, order_number, created_at, customer_json, shipping_address_json, delivery_method_json,
          payment_method, payment_label, payment_status, transaction_ref, courier, tracking_number,
          internal_notes, items_json, subtotal, discount, coupon_code, shipping_fee, tax, total, refunded_amount, status, history_json
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23)`,
        [
          orderNumber, orderNumber, nowIso, JSON.stringify(customer), JSON.stringify(shippingAddress),
          JSON.stringify({ ...deliveryMethod, fee: shippingFee }), methodObj.id, methodObj.name,
          'Pending', '', '', '', '', JSON.stringify(verifiedItems), subtotal, discount, couponCode || null,
          shippingFee, tax, total, 0, initialStatus,
          JSON.stringify([{ status: initialStatus, at: nowIso, by: 'Checkout' }]),
        ]
      );

      await client.query('COMMIT');
      await pushNotification(
        'order',
        `Order ${orderNumber} Confirmed`,
        `Thank you, ${customer.fullName}. Your order (${methodObj.name}) has been received.`
      );
      const { rows: createdRows } = await pool.query('SELECT * FROM luma_orders WHERE id = $1', [orderNumber]);
      res.json({ order: mapOrder(createdRows[0]) });
    } catch (err) {
      await client.query('ROLLBACK');
      res.status(409).json({ error: err.message || 'Could not place order.' });
    } finally {
      client.release();
    }
  })
);

router.get(
  '/orders/:orderNumber',
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query('SELECT * FROM luma_orders WHERE order_number = $1', [
      req.params.orderNumber,
    ]);
    if (!rows[0]) return res.status(404).json({ error: 'Order not found.' });
    res.json({ order: mapOrder(rows[0]) });
  })
);

router.post(
  '/custom-requests',
  asyncHandler(async (req, res) => {
    const p = req.body || {};
    if (!p.fullName?.trim() || !p.email?.includes('@') || !p.phone?.trim() || !p.ideaDescription?.trim()) {
      return res.status(400).json({ error: 'Please complete all required custom request fields.' });
    }
    const id = `REQ-${Math.floor(1000 + Math.random() * 9000)}`;
    const nowIso = new Date().toISOString();

    await pool.query(
      `INSERT INTO luma_custom_requests (
        id, created_at, full_name, email, phone, category, style, size, colours, medium,
        quantity, budget_range, preferred_date, idea_description, special_instructions,
        references_json, status, quote_json, internal_notes, converted_order_id
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20)`,
      [
        id, nowIso, p.fullName.trim(), p.email.trim(), p.phone.trim(), p.category || 'Abstract Art',
        p.style || '', p.size || '', p.colours || '', p.medium || '', Number(p.quantity) || 1,
        p.budgetRange || '', p.preferredDate || '', p.ideaDescription.trim(), p.specialInstructions || '',
        JSON.stringify(p.references || []), 'New Request', null, '', null,
      ]
    );

    await pushNotification(
      'custom',
      `Custom Request ${id} Received`,
      `Our curatorial team will review your ${p.category || 'custom'} brief.`
    );
    res.json({ request: { id, createdAt: nowIso, ...p, status: 'New Request', quote: null, internalNotes: '' } });
  })
);

router.post(
  '/inquiries',
  asyncHandler(async (req, res) => {
    const p = req.body || {};
    if (!p.fullName?.trim() || !p.email?.includes('@') || !p.subject?.trim() || !p.message?.trim()) {
      return res.status(400).json({ error: 'All required inquiry fields must be filled.' });
    }
    const id = `INQ-${Math.floor(1000 + Math.random() * 9000)}`;
    const nowIso = new Date().toISOString();
    await pool.query(
      'INSERT INTO luma_inquiries (id, created_at, full_name, email, phone, subject, message, status) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)',
      [id, nowIso, p.fullName.trim(), p.email.trim(), p.phone || '', p.subject.trim(), p.message.trim(), 'New']
    );
    res.json({ inquiry: { id, createdAt: nowIso, ...p, status: 'New' } });
  })
);

router.post(
  '/newsletter',
  asyncHandler(async (req, res) => {
    const norm = String(req.body?.email || '').trim().toLowerCase();
    if (!norm || !norm.includes('@')) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    await pool.query(
      'INSERT INTO luma_newsletter (email, created_at) VALUES ($1, $2) ON CONFLICT (email) DO NOTHING',
      [norm, new Date().toISOString()]
    );
    res.json({ ok: true, message: 'Thank you for joining LUMA Collector Dispatches.' });
  })
);

router.post(
  '/notifications/read',
  asyncHandler(async (req, res) => {
    await pool.query('UPDATE luma_notifications SET read = 1');
    res.json({ ok: true });
  })
);

export default router;
