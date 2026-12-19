const crypto = require('node:crypto');

const CATEGORIES = ['SUNGLASSES', 'GOGGLES', 'BRANDED GOGGLES', 'DAY / NIGHT', 'OPTICAL FRAMES'];
const STATUSES = ['New', 'Contacted', 'Confirmed', 'Shipped', 'Completed', 'Cancelled'];

function json(res, status, payload, headers = {}) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  Object.entries(headers).forEach(([key, value]) => res.setHeader(key, value));
  res.statusCode = status;
  res.end(JSON.stringify(payload));
}

function input(req) {
  if (req.body && typeof req.body === 'object') return Promise.resolve(req.body);
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', chunk => {
      raw += chunk;
      if (raw.length > 7 * 1024 * 1024) reject(new Error('Request body too large.'));
    });
    req.on('end', () => {
      try { resolve(JSON.parse(raw || '{}')); } catch { reject(new Error('Request body must be valid JSON.')); }
    });
    req.on('error', reject);
  });
}

function cloudConfigured() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

function requireCloud(res) {
  if (cloudConfigured()) return true;
  json(res, 503, { error: 'Cloud database is not connected yet. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel → Settings → Environment Variables.' });
  return false;
}

async function db(path, options = {}) {
  const base = process.env.SUPABASE_URL.replace(/\/$/, '');
  const response = await fetch(`${base}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: process.env.SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
  const text = await response.text();
  let result;
  try { result = text ? JSON.parse(text) : null; } catch { result = text; }
  if (!response.ok) {
    const message = result?.message || result?.details || result?.hint || `Database request failed (${response.status}).`;
    const error = new Error(message); error.status = response.status; throw error;
  }
  return result;
}

function cookieValue(req, name) {
  const part = (req.headers.cookie || '').split(';').map(v => v.trim()).find(v => v.startsWith(`${name}=`));
  return part ? decodeURIComponent(part.slice(name.length + 1)) : '';
}

function cookieHeader(value, maxAge) {
  return `deep_admin=${value}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${maxAge}`;
}

function signSession(timestamp) {
  return crypto.createHmac('sha256', process.env.SESSION_SECRET || '').update(String(timestamp)).digest('hex');
}

function isAdmin(req) {
  const [timestamp, signature] = cookieValue(req, 'deep_admin').split('.');
  if (!timestamp || !signature || !process.env.SESSION_SECRET) return false;
  const issued = Number(timestamp);
  if (!Number.isSafeInteger(issued) || Date.now() - issued > 8 * 60 * 60 * 1000 || issued > Date.now() + 60_000) return false;
  const expected = Buffer.from(signSession(timestamp), 'hex');
  const received = Buffer.from(signature, 'hex');
  return expected.length === received.length && crypto.timingSafeEqual(expected, received);
}

function requireAdmin(req, res) {
  if (!process.env.ADMIN_PASSWORD || !process.env.SESSION_SECRET) {
    json(res, 503, { error: 'Set ADMIN_PASSWORD and SESSION_SECRET in Vercel → Settings → Environment Variables.' });
    return false;
  }
  if (isAdmin(req)) return true;
  json(res, 401, { error: 'Admin login required.' });
  return false;
}

function text(value, max = 300) { return String(value ?? '').trim().slice(0, max); }
function validateProduct(payload, old = {}) {
  const title = text(payload.title, 160) || old.title;
  const brand = text(payload.brand, 120) || old.brand;
  const category = text(payload.category, 60) || old.category;
  const price = payload.price === '' || payload.price === null || payload.price === undefined ? null : Number(payload.price);
  const stock = payload.stock === '' || payload.stock === null || payload.stock === undefined ? null : Number(payload.stock);
  if (!title || !brand || !CATEGORIES.includes(category)) throw new Error('Product name, brand, and a valid category are required.');
  if ((price !== null && (!Number.isFinite(price) || price < 0)) || (stock !== null && (!Number.isInteger(stock) || stock < 0))) throw new Error('Price must be non-negative; stock must be a whole number.');
  return {
    title, brand, category,
    subcategory: text(payload.subcategory, 100) || old.subcategory || 'New arrival',
    color: text(payload.color, 120) || old.color || 'Colour options on request',
    badge: text(payload.badge, 100) || old.badge || category,
    image: text(payload.image, 700) || old.image || 'https://placehold.co/600x450/f8fafc/0f172a?text=Add+product+image',
    price, stock, enabled: payload.enabled === undefined ? (old.enabled ?? true) : payload.enabled === true || payload.enabled === 'true' || payload.enabled === 'on',
    sheet: old.sheet ?? null
  };
}

module.exports = { CATEGORIES, STATUSES, json, input, db, cloudConfigured, requireCloud, requireAdmin, cookieHeader, signSession, text, validateProduct };
