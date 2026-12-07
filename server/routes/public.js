import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import { db, getSetting } from '../db.js';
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
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadDir = process.env.VERCEL
  ? path.join('/tmp', 'luma-uploads')
  : path.join(__dirname, '..', 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, uploadDir),
  filename: (_, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const base = path.basename(file.originalname, ext).replace(/[^a-z0-9-_]/gi, '-');
    cb(null, `${Date.now()}-${base}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Only JPG, PNG, WEBP, or SVG images are allowed.'));
  },
});

// Public Storefront Bootstrap
router.get('/bootstrap', (req, res) => {
  const artworks = db
    .prepare("SELECT * FROM artworks WHERE publication_status = 'Published' ORDER BY created_at DESC")
    .all()
    .map(mapArtwork);
  const categories = db
    .prepare('SELECT * FROM categories WHERE published = 1 ORDER BY display_order ASC')
    .all()
    .map(mapCategory);
  const collections = db
    .prepare('SELECT * FROM collections ORDER BY display_order ASC')
    .all()
    .map(mapCollection);
  const artists = db
    .prepare("SELECT * FROM artists WHERE status = 'Published'")
    .all()
    .map(mapArtist);
  const reviews = db
    .prepare("SELECT * FROM reviews WHERE status = 'Approved' ORDER BY created_at DESC")
    .all()
    .map(mapReview);
  const banners = db.prepare('SELECT * FROM banners').all().map(mapBanner);
  const notifications = db
    .prepare('SELECT * FROM notifications ORDER BY created_at DESC LIMIT 20')
    .all()
    .map((n) => ({ ...n, createdAt: n.created_at, read: Boolean(n.read) }));

  const paymentMethods = getSetting('payment_methods', []);
  const shippingTaxConfig = getSetting('shipping_tax', {});
  const cmsContent = getSetting('cms_content', {});

  res.json({
    artworks,
    categories,
    collections,
    artists,
    reviews,
    banners,
    notifications,
    paymentMethods,
    shippingTaxConfig,
    cmsContent,
  });
});

// Upload image file to server/uploads + register in media_library
router.post('/upload', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No image uploaded.' });
  const url = `/uploads/${req.file.filename}`;
  const id = `med-${Date.now()}`;
  const nowDate = new Date().toISOString().slice(0, 10);
  const alt = req.body?.alt || req.file.originalname.replace(/\.[^.]+$/, '');
  const sizeKb = Math.max(1, Math.round(req.file.size / 1024));

  db.prepare(
    'INSERT INTO media_library (id, name, url, type, size_kb, alt, uploaded_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(id, req.file.originalname, url, req.file.mimetype, sizeKb, alt, nowDate);

  res.json({
    id,
    name: req.file.originalname,
    url,
    type: req.file.mimetype,
    sizeKb,
    alt,
    uploadedAt: nowDate,
  });
});

// Customer Auth
router.post('/auth/register', (req, res) => {
  const { fullName, email, password, phone } = req.body || {};
  if (!fullName?.trim() || !email?.includes('@') || !password || password.length < 4) {
    return res.status(400).json({ error: 'Full name, valid email, and password (4+ chars) are required.' });
  }
  const norm = email.trim().toLowerCase();
  const exists = db.prepare('SELECT id FROM customers WHERE email = ?').get(norm);
  if (exists) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const id = `user-${Date.now()}`;
  const now = new Date().toISOString();
  db.prepare(
    'INSERT INTO customers (id, full_name, email, phone, password_hash, active, notes, addresses_json, created_at) VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?)'
  ).run(id, fullName.trim(), norm, phone?.trim() || '', bcrypt.hashSync(password, 8), '', '[]', now);

  const user = mapCustomer(db.prepare('SELECT * FROM customers WHERE id = ?').get(id));
  const token = signToken({ id: user.id, email: user.email, kind: 'customer' });
  res.json({ token, user });
});

router.post('/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'Email and password are required.' });
  const row = db.prepare('SELECT * FROM customers WHERE email = ?').get(email.trim().toLowerCase());
  if (!row || !bcrypt.compareSync(password, row.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }
  if (!row.active) {
    return res.status(403).json({ error: 'This account has been deactivated. Contact LUMA Support.' });
  }
  const user = mapCustomer(row);
  const token = signToken({ id: user.id, email: user.email, kind: 'customer' });
  res.json({ token, user });
});

router.post('/auth/reset-password', (req, res) => {
  const { email, newPassword } = req.body || {};
  if (!email?.includes('@') || !newPassword || newPassword.length < 4) {
    return res.status(400).json({ error: 'Valid email and new password (4+ chars) required.' });
  }
  const norm = email.trim().toLowerCase();
  const row = db.prepare('SELECT id FROM customers WHERE email = ?').get(norm);
  if (!row) return res.status(404).json({ error: 'No registered account matches that email.' });

  db.prepare('UPDATE customers SET password_hash = ? WHERE id = ?').run(
    bcrypt.hashSync(newPassword, 8),
    row.id
  );
  res.json({ ok: true });
});

// Customer Account Routes
router.get('/account/me', requireCustomer, (req, res) => {
  const user = mapCustomer(req.customer);
  const orders = db
    .prepare('SELECT * FROM orders ORDER BY created_at DESC')
    .all()
    .map(mapOrder)
    .filter((o) => o.customer?.email?.toLowerCase() === user.email.toLowerCase());
  res.json({ user, orders });
});

router.put('/account/profile', requireCustomer, (req, res) => {
  const { fullName, phone } = req.body || {};
  db.prepare('UPDATE customers SET full_name = ?, phone = ? WHERE id = ?').run(
    fullName?.trim() || req.customer.full_name,
    phone?.trim() ?? req.customer.phone,
    req.customer.id
  );
  const updated = mapCustomer(db.prepare('SELECT * FROM customers WHERE id = ?').get(req.customer.id));
  res.json({ user: updated });
});

router.post('/account/addresses', requireCustomer, (req, res) => {
  const addresses = JSON.parse(req.customer.addresses_json || '[]');
  const next = [...addresses, { ...req.body, id: `addr-${Date.now()}` }];
  db.prepare('UPDATE customers SET addresses_json = ? WHERE id = ?').run(
    JSON.stringify(next),
    req.customer.id
  );
  const updated = mapCustomer(db.prepare('SELECT * FROM customers WHERE id = ?').get(req.customer.id));
  res.json({ user: updated });
});

router.delete('/account/addresses/:id', requireCustomer, (req, res) => {
  const addresses = JSON.parse(req.customer.addresses_json || '[]').filter(
    (a) => a.id !== req.params.id
  );
  db.prepare('UPDATE customers SET addresses_json = ? WHERE id = ?').run(
    JSON.stringify(addresses),
    req.customer.id
  );
  const updated = mapCustomer(db.prepare('SELECT * FROM customers WHERE id = ?').get(req.customer.id));
  res.json({ user: updated });
});

// Validate Coupon
router.post('/coupons/validate', (req, res) => {
  const { code, subtotal, categoriesInCart = [] } = req.body || {};
  const norm = String(code || '').trim().toUpperCase();
  if (!norm) return res.status(400).json({ error: 'Please enter a coupon code.' });

  const row = db.prepare('SELECT * FROM coupons WHERE code = ? AND active = 1').get(norm);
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
});

// Place Order (Atomic SQLite Transaction preventing overselling)
router.post('/orders', (req, res) => {
  const { customer, shippingAddress, deliveryMethod, paymentMethodId, items, couponCode } = req.body || {};
  if (!customer?.fullName || !customer?.email || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Customer info and at least one item are required.' });
  }

  const paymentMethods = getSetting('payment_methods', []);
  const methodObj = paymentMethods.find((p) => p.id === paymentMethodId && p.enabled);
  if (!methodObj) {
    return res.status(400).json({ error: 'Selected payment method is not currently enabled.' });
  }

  const shippingTax = getSetting('shipping_tax', {});
  const nowIso = new Date().toISOString();
  const orderNumber = `LUMA-${Math.floor(100000 + Math.random() * 900000)}`;

  try {
    db.exec('BEGIN IMMEDIATE');

    let subtotal = 0;
    const verifiedItems = [];

    for (const item of items) {
      const art = db.prepare('SELECT * FROM artworks WHERE id = ?').get(item.artworkId);
      if (
        !art ||
        art.publication_status !== 'Published' ||
        ['Sold Out', 'Reserved', 'Unavailable'].includes(art.availability) ||
        art.stock < item.quantity
      ) {
        throw new Error(`"${item.title || item.artworkId}" is no longer available in the requested quantity.`);
      }

      const unitPrice = art.sale_price && art.sale_price > 0 && art.sale_price < art.price ? art.sale_price : art.price;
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

      db.prepare(
        'UPDATE artworks SET stock = ?, sales_count = sales_count + ?, availability = ?, badge = ?, updated_at = ? WHERE id = ?'
      ).run(nextStock, item.quantity, nextAvail, nextBadge, nowIso.slice(0, 10), art.id);

      db.prepare(
        'INSERT INTO inventory_logs (id, at, artwork_id, artwork_title, delta, reason, actor) VALUES (?, ?, ?, ?, ?, ?, ?)'
      ).run(`inv-${Date.now()}-${art.id}`, nowIso, art.id, art.title, -item.quantity, `Order ${orderNumber} placed`, 'Checkout');
    }

    let discount = 0;
    let shippingDiscount = 0;
    const stdFee = subtotal >= (shippingTax.freeShippingThreshold ?? 80000) ? 0 : (shippingTax.standardFee ?? 1500);
    const baseDeliveryFee = deliveryMethod?.id === 'white_glove' ? (shippingTax.expressFee ?? 3000) : stdFee;

    if (couponCode) {
      const coupon = db.prepare('SELECT * FROM coupons WHERE code = ? AND active = 1').get(couponCode.toUpperCase());
      if (coupon && subtotal >= (coupon.min_subtotal || 0)) {
        if (coupon.type === 'percent') {
          const raw = Math.round((subtotal * coupon.value) / 100);
          discount = coupon.max_discount ? Math.min(raw, coupon.max_discount) : raw;
        } else if (coupon.type === 'fixed') {
          discount = Math.min(subtotal, coupon.value);
        } else if (coupon.type === 'shipping') {
          shippingDiscount = baseDeliveryFee;
        }
        db.prepare('UPDATE coupons SET used_count = used_count + 1 WHERE code = ?').run(coupon.code);
      }
    }

    const shippingFee = Math.max(0, baseDeliveryFee - shippingDiscount);
    const taxable = Math.max(0, subtotal - discount);
    const tax = Math.round((taxable * (shippingTax.taxRatePercent || 0)) / 100);
    const total = taxable + shippingFee + tax;
    const initialStatus = methodObj.id === 'cod' ? 'Confirmed' : 'Pending';

    db.prepare(`
      INSERT INTO orders (
        id, order_number, created_at, customer_json, shipping_address_json, delivery_method_json,
        payment_method, payment_label, payment_status, transaction_ref, courier, tracking_number,
        internal_notes, items_json, subtotal, discount, coupon_code, shipping_fee, tax, total, refunded_amount, status, history_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      orderNumber,
      orderNumber,
      nowIso,
      JSON.stringify(customer),
      JSON.stringify(shippingAddress),
      JSON.stringify({ ...deliveryMethod, fee: shippingFee }),
      methodObj.id,
      methodObj.name,
      'Pending',
      '',
      '',
      '',
      '',
      JSON.stringify(verifiedItems),
      subtotal,
      discount,
      couponCode || null,
      shippingFee,
      tax,
      total,
      0,
      initialStatus,
      JSON.stringify([{ status: initialStatus, at: nowIso, by: 'Checkout' }])
    );

    db.exec('COMMIT');

    pushNotification('order', `Order ${orderNumber} Confirmed`, `Thank you, ${customer.fullName}. Your order (${methodObj.name}) has been received.`);
    const created = mapOrder(db.prepare('SELECT * FROM orders WHERE id = ?').get(orderNumber));
    res.json({ order: created });
  } catch (err) {
    db.exec('ROLLBACK');
    res.status(409).json({ error: err.message || 'Could not place order.' });
  }
});

router.get('/orders/:orderNumber', (req, res) => {
  const row = db.prepare('SELECT * FROM orders WHERE order_number = ?').get(req.params.orderNumber);
  if (!row) return res.status(404).json({ error: 'Order not found.' });
  res.json({ order: mapOrder(row) });
});

// Custom Order Submission
router.post('/custom-requests', (req, res) => {
  const p = req.body || {};
  if (!p.fullName?.trim() || !p.email?.includes('@') || !p.phone?.trim() || !p.ideaDescription?.trim()) {
    return res.status(400).json({ error: 'Please complete all required custom request fields.' });
  }
  const id = `REQ-${Math.floor(1000 + Math.random() * 9000)}`;
  const nowIso = new Date().toISOString();

  db.prepare(`
    INSERT INTO custom_requests (
      id, created_at, full_name, email, phone, category, style, size, colours, medium,
      quantity, budget_range, preferred_date, idea_description, special_instructions,
      references_json, status, quote_json, internal_notes, converted_order_id
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id, nowIso, p.fullName.trim(), p.email.trim(), p.phone.trim(), p.category || 'Abstract Art',
    p.style || '', p.size || '', p.colours || '', p.medium || '', Number(p.quantity) || 1,
    p.budgetRange || '', p.preferredDate || '', p.ideaDescription.trim(), p.specialInstructions || '',
    JSON.stringify(p.references || []), 'New Request', null, '', null
  );

  pushNotification('custom', `Custom Request ${id} Received`, `Our curatorial team will review your ${p.category || 'custom'} brief.`);
  res.json({
    request: {
      id,
      createdAt: nowIso,
      ...p,
      status: 'New Request',
      quote: null,
      internalNotes: '',
    },
  });
});

// Contact Inquiry Submission
router.post('/inquiries', (req, res) => {
  const p = req.body || {};
  if (!p.fullName?.trim() || !p.email?.includes('@') || !p.subject?.trim() || !p.message?.trim()) {
    return res.status(400).json({ error: 'All required inquiry fields must be filled.' });
  }
  const id = `INQ-${Math.floor(1000 + Math.random() * 9000)}`;
  const nowIso = new Date().toISOString();
  db.prepare(
    'INSERT INTO inquiries (id, created_at, full_name, email, phone, subject, message, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(id, nowIso, p.fullName.trim(), p.email.trim(), p.phone || '', p.subject.trim(), p.message.trim(), 'New');

  res.json({ inquiry: { id, createdAt: nowIso, ...p, status: 'New' } });
});

// Newsletter Subscription
router.post('/newsletter', (req, res) => {
  const norm = String(req.body?.email || '').trim().toLowerCase();
  if (!norm || !norm.includes('@')) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  const exists = db.prepare('SELECT email FROM newsletter WHERE email = ?').get(norm);
  if (!exists) {
    db.prepare('INSERT INTO newsletter (email, created_at) VALUES (?, ?)').run(norm, new Date().toISOString());
  }
  res.json({ ok: true, message: 'Thank you for joining LUMA Collector Dispatches.' });
});

router.post('/notifications/read', (req, res) => {
  db.prepare('UPDATE notifications SET read = 1').run();
  res.json({ ok: true });
});

export default router;
