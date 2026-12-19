// Deep Optical local backend. Uses only Node.js built-in modules.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const ROOT = path.resolve(__dirname, '..');
const DATA = path.join(ROOT, 'backend-data');
const PRODUCTS_FILE = path.join(DATA, 'products.json');
const ORDERS_FILE = path.join(DATA, 'orders.json');
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '127.0.0.1';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const sessions = new Map();
const loginAttempts = new Map();
fs.mkdirSync(DATA, { recursive: true });

function readJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { return fallback; }
}
function writeJson(file, value) {
  const temp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(temp, JSON.stringify(value, null, 2));
  fs.renameSync(temp, file);
}
function seedProducts() {
  const sources = [
    { pages: 15, tab: 'GOGGLES', subcategory: 'Branded styles', brand: 'Mixed designer brands', brands: ['Maybach','Bend Side','Brand not stated','Louis Vuitton style','Miu Miu style','Maybach','Brand not stated','Cartier style','Cartier style','Ray-Ban style','BOSS style','Gucci style','Chopard style','Cartier style','Louis Vuitton style'], title: 'Goggle model', file: 1 },
    { pages: 2, tab: 'OPTICAL FRAMES', subcategory: 'First-copy branded frames', brand: 'Mixed brands (first copy)', title: 'Branded frame', file: 2 },
    { pages: 10, tab: 'OPTICAL FRAMES', subcategory: 'Rote Sonne Eyewear', brand: 'Rote Sonne Eyewear', title: 'Rote Sonne frame', file: 3 },
    { pages: 11, tab: 'OPTICAL FRAMES', subcategory: 'Gucci-style frames', brand: 'Gucci-style frame collection', title: 'Optical frame', file: 4 },
    { pages: 6, tab: 'DAY / NIGHT', subcategory: 'Day/Night', brand: 'Bend Side', title: 'Day/Night glasses', file: 5 },
    { pages: 10, tab: 'OPTICAL FRAMES', subcategory: 'Spaarkle Eyewear', brand: 'Spaarkle Eyewear', title: 'Spaarkle frame', file: 6 },
    { pages: 10, tab: 'SUNGLASSES', subcategory: 'Branded styles', brand: 'Mixed designer brands', brands: ['Tommy Hilfiger style','Prada style','Louis Vuitton style','Fendi style','Prada style','Prada style','Versace style','Cartier style','Maybach style','Maybach style'], title: 'Sunglasses model', file: 7 },
    { pages: 31, tab: 'BRANDED GOGGLES', subcategory: 'Branded styles', brand: 'Mixed designer brands', title: 'Goggle model', file: 8 }
  ];
  return sources.flatMap(s => Array.from({ length: s.pages }, (_, i) => {
    const id = s.file * 100 + i + 1;
    const category = i === 1 && s.file === 1 ? 'DAY / NIGHT' : s.tab;
    return { id, category, subcategory: i === 1 && s.file === 1 ? 'Day/Night' : s.subcategory,
      title: `${s.title} · Model ${String(i + 1).padStart(2, '0')}`,
      brand: s.brands?.[i] || s.brand, color: 'Other colour options on request', badge: s.subcategory,
      image: `catalog/items/item-${id}.jpg`, sheet: i + 1, price: null, stock: null, enabled: true };
  }));
}
if (!fs.existsSync(PRODUCTS_FILE)) writeJson(PRODUCTS_FILE, seedProducts());
if (!fs.existsSync(ORDERS_FILE)) writeJson(ORDERS_FILE, []);

function send(res, status, data, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
  res.end(JSON.stringify(data));
}
function cookie(req, key) {
  const part = (req.headers.cookie || '').split(';').map(x => x.trim()).find(x => x.startsWith(`${key}=`));
  return part ? decodeURIComponent(part.slice(key.length + 1)) : '';
}
function isAdmin(req) {
  const token = cookie(req, 'deep_admin');
  const expires = sessions.get(token);
  if (!token || !expires || expires < Date.now()) { sessions.delete(token); return false; }
  sessions.set(token, Date.now() + 8 * 60 * 60 * 1000);
  return true;
}
function body(req, max = 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', chunk => { data += chunk; if (data.length > max) { reject(new Error('Request too large')); req.destroy(); } });
    req.on('end', () => { try { resolve(JSON.parse(data || '{}')); } catch { reject(new Error('Invalid JSON')); } });
    req.on('error', reject);
  });
}
function safeText(value, max = 300) { return String(value ?? '').trim().slice(0, max); }
function staticFile(req, res, pathname) {
  const decoded = decodeURIComponent(pathname);
  const requested = decoded === '/' ? '/index.html' : decoded;
  const file = path.resolve(ROOT, `.${requested}`);
  if (!file.startsWith(ROOT + path.sep) && file !== path.join(ROOT, 'index.html')) return send(res, 403, { error: 'Forbidden' });
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return send(res, 404, { error: 'Not found' });
  const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
  res.writeHead(200, { 'Content-Type': types[path.extname(file).toLowerCase()] || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff' });
  fs.createReadStream(file).pipe(res);
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = url.pathname;
    if (req.method === 'GET' && pathname === '/api/health') return send(res, 200, { ok: true });
    if (req.method === 'GET' && pathname === '/api/products') {
      return send(res, 200, readJson(PRODUCTS_FILE, []).filter(p => p.enabled !== false).map(({ enabled, ...p }) => p));
    }
    if (req.method === 'POST' && pathname === '/api/orders') {
      const input = await body(req, 64 * 1024);
      const customer = { name: safeText(input.customer?.name, 100), phone: safeText(input.customer?.phone, 30), address: safeText(input.customer?.address, 500) };
      if (customer.name.length < 2 || customer.phone.replace(/\D/g, '').length < 10 || !Array.isArray(input.items) || !input.items.length || input.items.length > 30) return send(res, 400, { error: 'Customer name, valid phone, and products are required.' });
      const products = readJson(PRODUCTS_FILE, []);
      const orderItems = [];
      for (const item of input.items) {
        const product = products.find(p => p.id === Number(item.productId) && p.enabled !== false);
        const quantity = Math.max(1, Math.min(20, Number.parseInt(item.quantity, 10) || 1));
        if (!product) return send(res, 400, { error: 'One selected product is no longer available.' });
        if (Number.isInteger(product.stock) && product.stock < quantity) return send(res, 409, { error: `${product.title} is out of stock.` });
        orderItems.push({ productId: product.id, title: product.title, brand: product.brand, quantity, unitPrice: Number.isFinite(product.price) ? product.price : null });
      }
      for (const item of orderItems) {
        const p = products.find(x => x.id === item.productId);
        if (Number.isInteger(p.stock)) p.stock -= item.quantity;
      }
      writeJson(PRODUCTS_FILE, products);
      const orders = readJson(ORDERS_FILE, []);
      const order = { id: `DO-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`, createdAt: new Date().toISOString(), customer, items: orderItems, total: orderItems.every(i => i.unitPrice !== null) ? orderItems.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0) : null, status: 'New' };
      orders.unshift(order); writeJson(ORDERS_FILE, orders);
      return send(res, 201, { orderId: order.id, message: 'Order request received.' });
    }
    if (req.method === 'POST' && pathname === '/api/admin/login') {
      if (!ADMIN_PASSWORD || ADMIN_PASSWORD.length < 10) return send(res, 503, { error: 'Set ADMIN_PASSWORD (at least 10 characters) before starting the backend.' });
      const ip = req.socket.remoteAddress || 'unknown';
      const attempt = loginAttempts.get(ip) || { n: 0, until: 0 };
      if (attempt.n >= 8 && attempt.until > Date.now()) return send(res, 429, { error: 'Too many attempts. Try again in 10 minutes.' });
      const input = await body(req, 4096);
      const supplied = Buffer.from(String(input.password || ''));
      const expected = Buffer.from(ADMIN_PASSWORD);
      const valid = supplied.length === expected.length && crypto.timingSafeEqual(supplied, expected);
      if (!valid) { const next = { n: attempt.n + 1, until: Date.now() + 10 * 60 * 1000 }; loginAttempts.set(ip, next); return send(res, 401, { error: 'Incorrect admin password.' }); }
      loginAttempts.delete(ip);
      const token = crypto.randomBytes(32).toString('hex'); sessions.set(token, Date.now() + 8 * 60 * 60 * 1000);
      const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
      return send(res, 200, { ok: true }, { 'Set-Cookie': `deep_admin=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800${secure}` });
    }
    if (req.method === 'POST' && pathname === '/api/admin/logout') {
      sessions.delete(cookie(req, 'deep_admin'));
      return send(res, 200, { ok: true }, { 'Set-Cookie': 'deep_admin=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0' });
    }
    if (pathname.startsWith('/api/admin/')) {
      if (!isAdmin(req)) return send(res, 401, { error: 'Admin login required.' });
      if (!['GET'].includes(req.method) && req.headers.origin && new URL(req.headers.origin).host !== req.headers.host) return send(res, 403, { error: 'Invalid request origin.' });
      if (req.method === 'GET' && pathname === '/api/admin/products') return send(res, 200, readJson(PRODUCTS_FILE, []));
      if (req.method === 'GET' && pathname === '/api/admin/orders') return send(res, 200, readJson(ORDERS_FILE, []));
      if (req.method === 'POST' && pathname === '/api/admin/upload') {
        const input = await body(req, 7 * 1024 * 1024);
        const allowed = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
        const ext = allowed[input.mime];
        if (!ext || typeof input.data !== 'string') return send(res, 400, { error: 'Choose a JPG, PNG, or WebP image.' });
        const bytes = Buffer.from(input.data, 'base64');
        if (!bytes.length || bytes.length > 5 * 1024 * 1024) return send(res, 413, { error: 'Images must be smaller than 5 MB.' });
        const imageDir = path.join(ROOT, 'catalog', 'uploads'); fs.mkdirSync(imageDir, { recursive: true });
        const name = `${Date.now()}-${crypto.randomBytes(5).toString('hex')}.${ext}`;
        fs.writeFileSync(path.join(imageDir, name), bytes, { flag: 'wx' });
        return send(res, 201, { image: `catalog/uploads/${name}` });
      }
      if (req.method === 'POST' && pathname === '/api/admin/products') {
        const input = await body(req); const products = readJson(PRODUCTS_FILE, []);
        const title = safeText(input.title, 160); const brand = safeText(input.brand, 120); const category = safeText(input.category, 60);
        if (!title || !brand || !['SUNGLASSES','GOGGLES','BRANDED GOGGLES','DAY / NIGHT','OPTICAL FRAMES'].includes(category)) return send(res, 400, { error: 'Title, brand, and a valid category are required.' });
        const price = input.price === '' || input.price === null || input.price === undefined ? null : Number(input.price);
        const stock = input.stock === '' || input.stock === null || input.stock === undefined ? null : Number(input.stock);
        if (price !== null && (!Number.isFinite(price) || price < 0) || stock !== null && (!Number.isInteger(stock) || stock < 0)) return send(res, 400, { error: 'Price must be non-negative; stock must be a whole number.' });
        const id = Math.max(0, ...products.map(p => Number(p.id) || 0)) + 1;
        const product = { id, title, brand, category, subcategory: safeText(input.subcategory, 100) || 'New arrival', color: safeText(input.color, 120) || 'Colour options on request', badge: category, image: safeText(input.image, 500) || 'https://placehold.co/600x450/f8fafc/0f172a?text=Add+product+image', sheet: null, price, stock, enabled: true };
        products.unshift(product); writeJson(PRODUCTS_FILE, products); return send(res, 201, product);
      }
      if (req.method === 'PUT' && pathname.startsWith('/api/admin/products/')) {
        const id = Number(pathname.split('/').pop()); const products = readJson(PRODUCTS_FILE, []); const index = products.findIndex(p => p.id === id);
        if (index < 0) return send(res, 404, { error: 'Product not found.' });
        const input = await body(req); const old = products[index];
        const price = input.price === '' || input.price === null || input.price === undefined ? null : Number(input.price);
        const stock = input.stock === '' || input.stock === null || input.stock === undefined ? null : Number(input.stock);
        if (price !== null && (!Number.isFinite(price) || price < 0) || stock !== null && (!Number.isInteger(stock) || stock < 0)) return send(res, 400, { error: 'Price must be non-negative; stock must be a whole number.' });
        products[index] = { ...old, title: safeText(input.title, 160) || old.title, brand: safeText(input.brand, 120) || old.brand, category: safeText(input.category, 60) || old.category, subcategory: safeText(input.subcategory, 100), color: safeText(input.color, 120), image: safeText(input.image, 500) || old.image, price, stock, enabled: input.enabled !== false };
        writeJson(PRODUCTS_FILE, products); return send(res, 200, products[index]);
      }
      if (req.method === 'PATCH' && pathname.startsWith('/api/admin/orders/')) {
        const id = decodeURIComponent(pathname.split('/').pop()); const orders = readJson(ORDERS_FILE, []); const order = orders.find(o => o.id === id);
        if (!order) return send(res, 404, { error: 'Order not found.' });
        const input = await body(req); const allowed = ['New', 'Contacted', 'Confirmed', 'Shipped', 'Completed', 'Cancelled'];
        if (!allowed.includes(input.status)) return send(res, 400, { error: 'Invalid order status.' });
        order.status = input.status; order.updatedAt = new Date().toISOString(); writeJson(ORDERS_FILE, orders); return send(res, 200, order);
      }
      return send(res, 404, { error: 'Admin API route not found.' });
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, { error: 'Method not allowed.' });
    return staticFile(req, res, pathname);
  } catch (error) {
    console.error(error);
    if (!res.headersSent) send(res, error.message === 'Request too large' ? 413 : 500, { error: 'Server error.' });
  }
});
server.listen(PORT, HOST, () => console.log(`Deep Optical backend ready at http://${HOST}:${PORT}  (admin: /admin.html)`));
