import jwt from 'jsonwebtoken';
import { db } from './db.js';

const JWT_SECRET = process.env.LUMA_JWT_SECRET || 'luma-studio-dev-secret-2026';

export const ROLE_PERMISSIONS = {
  'Super Admin': [
    'overview', 'products', 'categories', 'artists', 'inventory', 'orders',
    'requests', 'customers', 'coupons', 'reviews', 'cms', 'media',
    'payments', 'reports', 'staff', 'settings', 'activity',
  ],
  'Store Manager': [
    'overview', 'products', 'categories', 'artists', 'inventory', 'orders',
    'requests', 'customers', 'coupons', 'reviews', 'reports',
  ],
  'Content Editor': [
    'overview', 'products', 'categories', 'artists', 'cms', 'media', 'reviews',
  ],
  'Order Manager': [
    'overview', 'orders', 'inventory', 'requests', 'reports',
  ],
  'Support Agent': [
    'overview', 'orders', 'requests', 'customers', 'reviews',
  ],
};

export function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' });
}

export function verifyToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  try {
    return jwt.verify(header.slice(7), JWT_SECRET);
  } catch {
    return null;
  }
}

export function requireCustomer(req, res, next) {
  const decoded = verifyToken(req);
  if (!decoded || decoded.kind !== 'customer') {
    return res.status(401).json({ error: 'Customer authentication required.' });
  }
  const user = db.prepare('SELECT * FROM customers WHERE id = ?').get(decoded.id);
  if (!user || !user.active) {
    return res.status(401).json({ error: 'Customer account unavailable.' });
  }
  req.customer = user;
  next();
}

export function requireAdmin(moduleKey = null) {
  return (req, res, next) => {
    const decoded = verifyToken(req);
    if (!decoded || decoded.kind !== 'admin') {
      return res.status(401).json({ error: 'Admin authentication required.' });
    }
    const staff = db.prepare('SELECT * FROM staff WHERE id = ?').get(decoded.id);
    if (!staff || !staff.active) {
      return res.status(401).json({ error: 'Staff session revoked or inactive.' });
    }
    if (moduleKey) {
      const allowed = ROLE_PERMISSIONS[staff.role] || [];
      if (!allowed.includes(moduleKey)) {
        recordAudit(staff.name, staff.role, 'Security', `Blocked unauthorized access to ${moduleKey}`);
        return res.status(403).json({ error: `Role "${staff.role}" does not have permission for ${moduleKey}.` });
      }
    }
    req.admin = staff;
    next();
  };
}

export function recordAudit(actor, role, module, detail) {
  db.prepare(
    'INSERT INTO activity_log (id, at, actor, role, module, detail) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(
    `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    new Date().toISOString(),
    actor || 'System',
    role || 'System',
    module,
    detail
  );
}

export function pushNotification(type, title, message) {
  db.prepare(
    'INSERT INTO notifications (id, type, title, message, created_at, read) VALUES (?, ?, ?, ?, ?, 0)'
  ).run(`notif-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`, type, title, message, new Date().toISOString());
}
