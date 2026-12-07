import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import bcrypt from 'bcryptjs';
import {
  SEED_CATEGORIES,
  SEED_COLLECTIONS,
  SEED_ARTISTS,
  SEED_ARTWORKS,
  SEED_COUPONS,
  SEED_BANNERS,
  SEED_REVIEWS,
  SEED_PAYMENTS,
  SEED_SHIPPING_TAX,
  SEED_CMS,
  SEED_MEDIA,
  SEED_TEMPLATES,
} from './seedData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = process.env.VERCEL
  ? path.join('/tmp', 'luma-data')
  : path.join(__dirname, 'data');
fs.mkdirSync(dataDir, { recursive: true });

const dbPath = path.join(dataDir, 'luma.db');
export const db = new DatabaseSync(dbPath);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS staff (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    role TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    active INTEGER NOT NULL DEFAULT 1,
    last_login TEXT
  );

  CREATE TABLE IF NOT EXISTS customers (
    id TEXT PRIMARY KEY,
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    password_hash TEXT NOT NULL,
    active INTEGER NOT NULL DEFAULT 1,
    notes TEXT,
    addresses_json TEXT NOT NULL DEFAULT '[]',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    image TEXT,
    parent_category TEXT,
    display_order INTEGER NOT NULL DEFAULT 1,
    published INTEGER NOT NULL DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS collections (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    cover_image TEXT,
    display_order INTEGER NOT NULL DEFAULT 1,
    show_on_home INTEGER NOT NULL DEFAULT 1,
    artwork_ids_json TEXT NOT NULL DEFAULT '[]'
  );

  CREATE TABLE IF NOT EXISTS artists (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    role TEXT,
    city TEXT,
    specialty TEXT,
    bio TEXT,
    full_bio TEXT,
    website TEXT,
    instagram TEXT,
    featured INTEGER NOT NULL DEFAULT 1,
    status TEXT NOT NULL DEFAULT 'Published',
    image TEXT
  );

  CREATE TABLE IF NOT EXISTS artworks (
    id TEXT PRIMARY KEY,
    sku TEXT,
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    artist_id TEXT,
    artist_name TEXT,
    category TEXT,
    subcategory TEXT,
    price INTEGER NOT NULL,
    sale_price INTEGER,
    artwork_type TEXT,
    size TEXT,
    dimensions TEXT,
    height REAL,
    width REAL,
    depth REAL,
    unit TEXT,
    orientation TEXT,
    colour TEXT,
    availability TEXT NOT NULL DEFAULT 'In Stock',
    stock INTEGER NOT NULL DEFAULT 1,
    low_stock_threshold INTEGER NOT NULL DEFAULT 1,
    publication_status TEXT NOT NULL DEFAULT 'Published',
    badge TEXT,
    is_bestseller INTEGER NOT NULL DEFAULT 0,
    is_new_arrival INTEGER NOT NULL DEFAULT 0,
    sales_count INTEGER NOT NULL DEFAULT 0,
    created_at TEXT,
    updated_at TEXT,
    medium TEXT,
    materials TEXT,
    framing TEXT,
    year_created INTEGER,
    edition_info TEXT,
    tags_json TEXT NOT NULL DEFAULT '[]',
    seo_title TEXT,
    seo_description TEXT,
    short_description TEXT,
    story TEXT,
    shipping_info TEXT,
    images_json TEXT NOT NULL DEFAULT '[]',
    alt_texts_json TEXT NOT NULL DEFAULT '[]'
  );

  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    order_number TEXT UNIQUE NOT NULL,
    created_at TEXT NOT NULL,
    customer_json TEXT NOT NULL,
    shipping_address_json TEXT NOT NULL,
    delivery_method_json TEXT NOT NULL,
    payment_method TEXT NOT NULL,
    payment_label TEXT NOT NULL,
    payment_status TEXT NOT NULL DEFAULT 'Pending',
    transaction_ref TEXT,
    courier TEXT,
    tracking_number TEXT,
    internal_notes TEXT,
    items_json TEXT NOT NULL,
    subtotal INTEGER NOT NULL,
    discount INTEGER NOT NULL DEFAULT 0,
    coupon_code TEXT,
    shipping_fee INTEGER NOT NULL DEFAULT 0,
    tax INTEGER NOT NULL DEFAULT 0,
    total INTEGER NOT NULL,
    refunded_amount INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL,
    history_json TEXT NOT NULL DEFAULT '[]'
  );

  CREATE TABLE IF NOT EXISTS custom_requests (
    id TEXT PRIMARY KEY,
    created_at TEXT NOT NULL,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    category TEXT,
    style TEXT,
    size TEXT,
    colours TEXT,
    medium TEXT,
    quantity INTEGER NOT NULL DEFAULT 1,
    budget_range TEXT,
    preferred_date TEXT,
    idea_description TEXT,
    special_instructions TEXT,
    references_json TEXT NOT NULL DEFAULT '[]',
    status TEXT NOT NULL,
    quote_json TEXT,
    internal_notes TEXT,
    converted_order_id TEXT
  );

  CREATE TABLE IF NOT EXISTS inquiries (
    id TEXT PRIMARY KEY,
    created_at TEXT NOT NULL,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'New'
  );

  CREATE TABLE IF NOT EXISTS coupons (
    code TEXT PRIMARY KEY,
    campaign_name TEXT,
    type TEXT NOT NULL,
    value INTEGER NOT NULL,
    min_subtotal INTEGER NOT NULL DEFAULT 0,
    max_discount INTEGER NOT NULL DEFAULT 0,
    usage_limit INTEGER NOT NULL DEFAULT 100,
    per_customer_limit INTEGER NOT NULL DEFAULT 1,
    used_count INTEGER NOT NULL DEFAULT 0,
    start_date TEXT,
    expiry_date TEXT,
    applicable_category TEXT DEFAULT 'All',
    active INTEGER NOT NULL DEFAULT 1,
    description TEXT
  );

  CREATE TABLE IF NOT EXISTS banners (
    id TEXT PRIMARY KEY,
    title TEXT,
    heading TEXT,
    description TEXT,
    image TEXT,
    cta_label TEXT,
    destination_url TEXT,
    start_date TEXT,
    end_date TEXT,
    active INTEGER NOT NULL DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS reviews (
    id TEXT PRIMARY KEY,
    artwork_id TEXT,
    artwork_title TEXT,
    author_name TEXT NOT NULL,
    city TEXT,
    rating INTEGER NOT NULL DEFAULT 5,
    quote TEXT NOT NULL,
    verified_purchase INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'Approved',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS media_library (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    url TEXT NOT NULL,
    type TEXT,
    size_kb INTEGER,
    alt TEXT,
    uploaded_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS inventory_logs (
    id TEXT PRIMARY KEY,
    at TEXT NOT NULL,
    artwork_id TEXT,
    artwork_title TEXT,
    delta INTEGER NOT NULL,
    reason TEXT,
    actor TEXT
  );

  CREATE TABLE IF NOT EXISTS activity_log (
    id TEXT PRIMARY KEY,
    at TEXT NOT NULL,
    actor TEXT,
    role TEXT,
    module TEXT,
    detail TEXT
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    type TEXT,
    title TEXT,
    message TEXT,
    created_at TEXT NOT NULL,
    read INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS newsletter (
    email TEXT PRIMARY KEY,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value_json TEXT NOT NULL
  );
`);

export function getSetting(key, fallback = null) {
  const row = db.prepare('SELECT value_json FROM settings WHERE key = ?').get(key);
  return row ? JSON.parse(row.value_json) : fallback;
}

export function setSetting(key, val) {
  db.prepare(
    'INSERT INTO settings (key, value_json) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json'
  ).run(key, JSON.stringify(val));
}

export function seedIfEmpty() {
  const staffCount = db.prepare('SELECT COUNT(*) AS c FROM staff').get().c;
  if (staffCount > 0) return;

  const insertStaff = db.prepare(
    'INSERT INTO staff (id, name, email, role, password_hash, active, last_login) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );
  const initialStaff = [
    ['staff-owner', 'Zara Mansoor', 'owner@luma-gallery.pk', 'Super Admin', 'lumaadmin2026', 1, '2026-12-07T18:10:00.000Z'],
    ['staff-manager', 'Bilal Raza', 'manager@luma-gallery.pk', 'Store Manager', 'manager2026', 1, '2026-12-06T12:40:00.000Z'],
    ['staff-editor', 'Sana Mir', 'editor@luma-gallery.pk', 'Content Editor', 'editor2026', 1, '2026-12-05T15:00:00.000Z'],
    ['staff-orders', 'Usman Tariq', 'orders@luma-gallery.pk', 'Order Manager', 'orders2026', 1, '2026-12-06T09:15:00.000Z'],
    ['staff-support', 'Hina Malik', 'support@luma-gallery.pk', 'Support Agent', 'support2026', 1, '2026-12-04T16:30:00.000Z'],
  ];
  for (const [id, name, email, role, plain, active, lastLogin] of initialStaff) {
    insertStaff.run(id, name, email, role, bcrypt.hashSync(plain, 8), active, lastLogin);
  }

  const insertCustomer = db.prepare(
    'INSERT INTO customers (id, full_name, email, phone, password_hash, active, notes, addresses_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );
  insertCustomer.run(
    'user-collector-1',
    'Ayesha Kamran',
    'collector@luma.pk',
    '+92 300 4128890',
    bcrypt.hashSync('luma2026', 8),
    1,
    'Prefers brass floater frames and gold-leaf abstracts.',
    JSON.stringify([{ id: 'addr-1', label: 'Home — Lahore', house: 'House 14-B', street: 'Street 7, Gulberg III', city: 'Lahore', province: 'Punjab', postalCode: '54660', country: 'Pakistan' }]),
    '2026-10-12T10:00:00.000Z'
  );
  insertCustomer.run(
    'user-collector-2',
    'Bilal Tariq',
    'bilal.tariq@example.pk',
    '+92 321 9044112',
    bcrypt.hashSync('bilal2026', 8),
    1,
    'Islamic calligraphy collector based in F-7 Islamabad.',
    '[]',
    '2026-11-18T14:30:00.000Z'
  );

  const insertCat = db.prepare(
    'INSERT INTO categories (id, name, slug, description, image, parent_category, display_order, published) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  );
  for (const c of SEED_CATEGORIES) {
    insertCat.run(c.id, c.name, c.slug, c.description, c.image, c.parentCategory, c.displayOrder, c.published ? 1 : 0);
  }

  const insertCol = db.prepare(
    'INSERT INTO collections (id, title, slug, description, cover_image, display_order, show_on_home, artwork_ids_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  );
  for (const col of SEED_COLLECTIONS) {
    insertCol.run(col.id, col.title, col.slug, col.description, col.coverImage, col.displayOrder, col.showOnHome ? 1 : 0, JSON.stringify(col.artworkIds));
  }

  const insertArtist = db.prepare(
    'INSERT INTO artists (id, name, role, city, specialty, bio, full_bio, website, instagram, featured, status, image) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );
  for (const a of SEED_ARTISTS) {
    insertArtist.run(a.id, a.name, a.role, a.city, a.specialty, a.bio, a.fullBio, a.website, a.instagram, a.featured ? 1 : 0, a.status, a.image);
  }

  const insertArt = db.prepare(`
    INSERT INTO artworks (
      id, sku, slug, title, artist_id, artist_name, category, subcategory,
      price, sale_price, artwork_type, size, dimensions, height, width, depth, unit,
      orientation, colour, availability, stock, low_stock_threshold, publication_status,
      badge, is_bestseller, is_new_arrival, sales_count, created_at, updated_at,
      medium, materials, framing, year_created, edition_info, tags_json,
      seo_title, seo_description, short_description, story, shipping_info, images_json, alt_texts_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const a of SEED_ARTWORKS) {
    insertArt.run(
      a.id, a.sku, a.slug, a.title, a.artistId, a.artistName, a.category, a.subcategory,
      a.price, a.salePrice, a.artworkType, a.size, a.dimensions, a.height, a.width, a.depth, a.unit,
      a.orientation, a.colour, a.availability, a.stock, a.lowStockThreshold, a.publicationStatus,
      a.badge, a.isBestseller ? 1 : 0, a.isNewArrival ? 1 : 0, a.salesCount, a.createdAt, a.updatedAt,
      a.medium, a.materials, a.framing, a.yearCreated, a.editionInfo, JSON.stringify(a.tags || []),
      a.seoTitle, a.seoDescription, a.shortDescription, a.story, a.shippingInfo,
      JSON.stringify(a.images || []), JSON.stringify(a.altTexts || [])
    );
  }

  const insertCoupon = db.prepare(
    'INSERT INTO coupons (code, campaign_name, type, value, min_subtotal, max_discount, usage_limit, per_customer_limit, used_count, start_date, expiry_date, applicable_category, active, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );
  for (const c of SEED_COUPONS) {
    insertCoupon.run(c.code, c.campaignName, c.type, c.value, c.minSubtotal, c.maxDiscount, c.usageLimit, c.perCustomerLimit, c.usedCount, c.startDate, c.expiryDate, c.applicableCategory, c.active ? 1 : 0, c.description);
  }

  const insertBanner = db.prepare(
    'INSERT INTO banners (id, title, heading, description, image, cta_label, destination_url, start_date, end_date, active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );
  for (const b of SEED_BANNERS) {
    insertBanner.run(b.id, b.title, b.heading, b.description, b.image, b.ctaLabel, b.destinationUrl, b.startDate, b.endDate, b.active ? 1 : 0);
  }

  const insertReview = db.prepare(
    'INSERT INTO reviews (id, artwork_id, artwork_title, author_name, city, rating, quote, verified_purchase, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );
  for (const r of SEED_REVIEWS) {
    insertReview.run(r.id, r.artworkId, r.artworkTitle, r.authorName, r.city, r.rating, r.quote, r.verifiedPurchase ? 1 : 0, r.status, r.createdAt);
  }

  const insertMedia = db.prepare(
    'INSERT INTO media_library (id, name, url, type, size_kb, alt, uploaded_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );
  for (const m of SEED_MEDIA) {
    insertMedia.run(m.id, m.name, m.url, m.type, m.sizeKb, m.alt, m.uploadedAt);
  }

  const insertOrder = db.prepare(`
    INSERT INTO orders (
      id, order_number, created_at, customer_json, shipping_address_json, delivery_method_json,
      payment_method, payment_label, payment_status, transaction_ref, courier, tracking_number,
      internal_notes, items_json, subtotal, discount, coupon_code, shipping_fee, tax, total, refunded_amount, status, history_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertOrder.run(
    'LUMA-482910', 'LUMA-482910', '2026-12-05T11:30:00.000Z',
    JSON.stringify({ fullName: 'Ayesha Kamran', email: 'collector@luma.pk', phone: '+92 300 4128890' }),
    JSON.stringify({ house: 'House 14-B', street: 'Street 7, Gulberg III', city: 'Lahore', province: 'Punjab', postalCode: '54660', country: 'Pakistan', instructions: 'Call upon arrival.' }),
    JSON.stringify({ id: 'insured_standard', label: 'Insured Gallery Delivery', fee: 1500, eta: '4–6 business days' }),
    'bank_transfer', 'Direct Bank Transfer (IBFT)', 'Paid', 'IBFT-993821', 'TCS Art Express', 'TCS-88492011',
    'Delivered with signed certificate of authenticity.',
    JSON.stringify([{ artworkId: 'art-01', sku: 'LUMA-ABS-001', title: 'Crimson Vespers', artistName: 'Zara Mansoor', category: 'Abstract Art', price: 68000, quantity: 1, image: '/images/art-abstract.jpg', dimensions: '36 × 48 in' }]),
    68000, 6800, 'LUMA10', 1500, 0, 62700, 0, 'Delivered',
    JSON.stringify([{ status: 'Pending', at: '2026-12-05T11:30:00.000Z', by: 'System' }, { status: 'Confirmed', at: '2026-12-05T12:15:00.000Z', by: 'Usman Tariq' }, { status: 'Delivered', at: '2026-12-07T16:10:00.000Z', by: 'Usman Tariq' }])
  );
  insertOrder.run(
    'LUMA-519304', 'LUMA-519304', '2026-12-07T15:40:00.000Z',
    JSON.stringify({ fullName: 'Bilal Tariq', email: 'bilal.tariq@example.pk', phone: '+92 321 9044112' }),
    JSON.stringify({ house: 'Plot 8', street: 'Street 14, F-7/2', city: 'Islamabad', province: 'Islamabad Capital Territory', postalCode: '44000', country: 'Pakistan', instructions: '' }),
    JSON.stringify({ id: 'insured_standard', label: 'Insured Gallery Delivery', fee: 0, eta: '4–6 business days' }),
    'cod', 'Cash on Delivery (COD)', 'Pending', '', '', '',
    'Prepare timber crate and framing inspection.',
    JSON.stringify([{ artworkId: 'art-02', sku: 'LUMA-CAL-002', title: 'Al-Noor (The Light)', artistName: 'Hamza Qureshi', category: 'Islamic Calligraphy', price: 84000, quantity: 1, image: '/images/art-calligraphy.jpg', dimensions: '42 × 42 in' }]),
    84000, 0, null, 0, 0, 84000, 0, 'Confirmed',
    JSON.stringify([{ status: 'Pending', at: '2026-12-07T15:40:00.000Z', by: 'System' }, { status: 'Confirmed', at: '2026-12-07T16:00:00.000Z', by: 'Usman Tariq' }])
  );

  db.prepare(`
    INSERT INTO custom_requests (
      id, created_at, full_name, email, phone, category, style, size, colours, medium,
      quantity, budget_range, preferred_date, idea_description, special_instructions,
      references_json, status, quote_json, internal_notes, converted_order_id
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'REQ-9012', '2026-12-04T09:15:00.000Z', 'Saad Mahmood', 'saad.mahmood@example.pk', '+92 321 5509182',
    'Islamic Calligraphy', 'Contemporary Thuluth with Gold Leaf', '48 × 36 in (Landscape)', 'Deep Burgundy, Warm Ivory, Champagne Gold',
    'Oil & 24k Gold Leaf on Linen', 1, 'PKR 75,000 – PKR 110,000', '2026-12-28',
    'Surah Ash-Sharh in flowing gold leaf over deep burgundy wash for a formal living room wall.',
    'Please include a slim champagne brass floater frame.', '[]', 'Quote Sent',
    JSON.stringify({ price: 92000, timeline: '3 weeks including brass framing', revisionTerms: '2 sketch checkpoints + 1 gold-leaf finish review', scope: '48 × 36 in oil & 24k gold leaf on Belgian linen', depositPaid: 0 }),
    'Hamza Qureshi available to begin upon 50% deposit.', null
  );

  db.prepare(
    'INSERT INTO inquiries (id, created_at, full_name, email, phone, subject, message, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).run('INQ-3104', '2026-12-06T14:20:00.000Z', 'Hira Zafar', 'hira.zafar@example.pk', '+92 333 9821104', 'Private Viewing & Framing Inquiry', 'Could you confirm whether Silence in Limestone can be framed in walnut instead of champagne gold?', 'New');

  db.prepare(
    'INSERT INTO notifications (id, type, title, message, created_at, read) VALUES (?, ?, ?, ?, ?, ?)'
  ).run('notif-welcome', 'order', 'Welcome to LUMA Gallery', 'Explore curated Pakistani fine art or commission a bespoke piece.', '2026-12-01T08:00:00.000Z', 0);

  db.prepare(
    'INSERT INTO activity_log (id, at, actor, role, module, detail) VALUES (?, ?, ?, ?, ?, ?)'
  ).run('act-seed-1', '2026-12-07T18:10:00.000Z', 'Zara Mansoor', 'Super Admin', 'System', 'Initialized SQLite LUMA gallery database.');

  setSetting('payment_methods', SEED_PAYMENTS);
  setSetting('shipping_tax', SEED_SHIPPING_TAX);
  setSetting('cms_content', SEED_CMS);
  setSetting('notification_templates', SEED_TEMPLATES);
}

seedIfEmpty();
