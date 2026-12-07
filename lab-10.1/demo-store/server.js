// Tinker Supply: the demo web store for the AI-QATAF Practitioner Labs.
// Plain Node.js (version 20 or later), no dependencies, no database.
// Start:            npm start
// Different port:   npm start -- --port=3001
// Turn on defects:  npm start -- --bugs=rename-submit,shipping-threshold   (see README.md)
'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const VERSION = '1.0.0';
const args = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith('--')).map((a) => { const [k, v] = a.slice(2).split('='); return [k, v ?? 'true']; }));
const PORT = Number(args.port || process.env.PORT || 3000);
const KNOWN_BUGS = ['rename-submit', 'shipping-threshold', 'discount-rounding', 'slow-search', 'relabel-search', 'stale-cart-badge'];
const BUGS = new Set(String(args.bugs || process.env.BUGS || '').split(',').map((s) => s.trim()).filter(Boolean));
for (const b of BUGS) if (!KNOWN_BUGS.includes(b)) { console.error(`Unknown bug "${b}". Known bugs: ${KNOWN_BUGS.join(', ')}`); process.exit(1); }

const SEED = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'seed.json'), 'utf8'));
const RULES = { taxRate: 0.08, freeShippingFrom: 50, shippingFee: 5.99, maxQtyPerItem: 10 };
let state;
function reset() {
  state = { products: structuredClone(SEED.products), carts: new Map(), sessions: new Map(), orders: [], drafts: [], nextOrder: 1001 };
}
reset();

// ---------- money and cart rules ----------
const cents = (n) => Math.round(n * 100) / 100;
function summarize(cart) {
  const items = cart.items.map((i) => { const p = state.products.find((x) => x.id === i.productId); return { productId: p.id, name: p.name, price: p.price, qty: i.qty, lineTotal: cents(p.price * i.qty) }; });
  const subtotal = cents(items.reduce((s, i) => s + i.lineTotal, 0));
  const rate = cart.promo ? SEED.promoCodes[cart.promo] : 0;
  const discount = BUGS.has('discount-rounding') ? Math.floor(subtotal * rate * 10) / 10 : cents(subtotal * rate);
  const afterDiscount = cents(subtotal - discount);
  const free = BUGS.has('shipping-threshold') ? afterDiscount > RULES.freeShippingFrom : afterDiscount >= RULES.freeShippingFrom;
  const shipping = items.length === 0 || free ? 0 : RULES.shippingFee;
  const tax = cents(afterDiscount * RULES.taxRate);
  const total = cents(afterDiscount + shipping + tax);
  return { items, promo: cart.promo || null, summary: { itemCount: items.reduce((s, i) => s + i.qty, 0), subtotal, discount, shipping, tax, total } };
}

// ---------- helpers ----------
const json = (res, status, body, headers = {}) => { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', ...headers }); res.end(JSON.stringify(body)); };
const parseCookies = (req) => Object.fromEntries((req.headers.cookie || '').split(';').map((c) => c.trim().split('=')).filter((p) => p[0]).map(([k, ...v]) => [k, decodeURIComponent(v.join('='))]));
function readBody(req) {
  return new Promise((resolve) => { let data = ''; req.on('data', (c) => { data += c; if (data.length > 1e6) req.destroy(); }); req.on('end', () => { try { resolve(data ? JSON.parse(data) : {}); } catch { resolve(null); } }); });
}
function context(req, res) {
  const cookies = parseCookies(req);
  const setCookies = [];
  let cid = cookies.cid;
  if (!cid || !state.carts.has(cid)) { cid = crypto.randomUUID(); state.carts.set(cid, { items: [], promo: null }); setCookies.push(`cid=${cid}; Path=/; HttpOnly; SameSite=Lax`); }
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : cookies.sid;
  const user = token && state.sessions.get(token) ? SEED.users.find((u) => u.email === state.sessions.get(token)) : null;
  if (setCookies.length) res.setHeader('Set-Cookie', setCookies);
  return { cid, cart: state.carts.get(cid), user, token };
}
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml' };
const PAGES = { '/': 'index.html', '/product': 'product.html', '/cart': 'cart.html', '/login': 'login.html', '/checkout': 'checkout.html', '/orders': 'orders.html', '/confirmation': 'confirmation.html' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// ---------- API ----------
async function api(req, res, url) {
  const ctx = context(req, res);
  const m = req.method; const p = url.pathname;
  let mm;
  if (m === 'GET' && p === '/api/health') return json(res, 200, { status: 'ok', version: VERSION });
  if (m === 'GET' && p === '/api/categories') return json(res, 200, [...new Set(state.products.map((x) => x.category))].sort());
  if (m === 'GET' && p === '/api/products') {
    if (BUGS.has('slow-search') && url.searchParams.get('q')) await sleep(Math.floor(Math.random() * 3000));
    const q = (url.searchParams.get('q') || '').trim().toLowerCase(); const cat = url.searchParams.get('category') || '';
    return json(res, 200, state.products.filter((x) => (!q || x.name.toLowerCase().includes(q) || x.description.toLowerCase().includes(q)) && (!cat || x.category === cat)));
  }
  if (m === 'GET' && (mm = p.match(/^\/api\/products\/([\w-]+)$/))) { const prod = state.products.find((x) => x.id === mm[1]); return prod ? json(res, 200, prod) : json(res, 404, { error: 'Product not found' }); }
  if (m === 'POST' && p === '/api/login') {
    const b = await readBody(req); if (!b) return json(res, 400, { error: 'Invalid JSON' });
    const u = SEED.users.find((x) => x.email === String(b.email || '').toLowerCase().trim() && x.password === b.password);
    if (!u) return json(res, 401, { error: 'Email or password is incorrect' });
    const token = crypto.randomUUID(); state.sessions.set(token, u.email);
    return json(res, 200, { token, name: u.name }, { 'Set-Cookie': [`sid=${token}; Path=/; HttpOnly; SameSite=Lax`] });
  }
  if (m === 'POST' && p === '/api/logout') { if (ctx.token) state.sessions.delete(ctx.token); return json(res, 200, { ok: true }, { 'Set-Cookie': ['sid=; Path=/; Max-Age=0'] }); }
  if (m === 'GET' && p === '/api/me') return ctx.user ? json(res, 200, { email: ctx.user.email, name: ctx.user.name }) : json(res, 401, { error: 'Not signed in' });
  if (m === 'GET' && p === '/api/cart') return json(res, 200, summarize(ctx.cart));
  if (m === 'POST' && p === '/api/cart/items') {
    const b = await readBody(req); if (!b) return json(res, 400, { error: 'Invalid JSON' });
    const prod = state.products.find((x) => x.id === b.productId); if (!prod) return json(res, 404, { error: 'Product not found' });
    const qty = Number(b.qty ?? 1); if (!Number.isInteger(qty) || qty < 1) return json(res, 400, { error: 'Quantity must be a whole number of at least 1' });
    if (prod.stock === 0) return json(res, 409, { error: 'Out of stock' });
    const line = ctx.cart.items.find((i) => i.productId === prod.id); const newQty = (line ? line.qty : 0) + qty;
    if (newQty > RULES.maxQtyPerItem) return json(res, 400, { error: `You can buy at most ${RULES.maxQtyPerItem} of each item` });
    if (newQty > prod.stock) return json(res, 409, { error: `Only ${prod.stock} in stock` });
    if (line) line.qty = newQty; else ctx.cart.items.push({ productId: prod.id, qty });
    return json(res, 200, summarize(ctx.cart));
  }
  if ((m === 'PATCH' || m === 'DELETE') && (mm = p.match(/^\/api\/cart\/items\/([\w-]+)$/))) {
    const line = ctx.cart.items.find((i) => i.productId === mm[1]); if (!line) return json(res, 404, { error: 'Item is not in the cart' });
    if (m === 'DELETE') { ctx.cart.items = ctx.cart.items.filter((i) => i !== line); return json(res, 200, summarize(ctx.cart)); }
    const b = await readBody(req); const qty = Number(b && b.qty); const prod = state.products.find((x) => x.id === line.productId);
    if (!Number.isInteger(qty) || qty < 1) return json(res, 400, { error: 'Quantity must be a whole number of at least 1' });
    if (qty > RULES.maxQtyPerItem) return json(res, 400, { error: `You can buy at most ${RULES.maxQtyPerItem} of each item` });
    if (qty > prod.stock) return json(res, 409, { error: `Only ${prod.stock} in stock` });
    line.qty = qty; return json(res, 200, summarize(ctx.cart));
  }
  if (m === 'POST' && p === '/api/cart/promo') {
    const b = await readBody(req); const code = String((b && b.code) || '').trim().toUpperCase();
    if (!code) { ctx.cart.promo = null; return json(res, 200, summarize(ctx.cart)); }
    if (!SEED.promoCodes[code]) return json(res, 400, { error: 'This promo code is not valid' });
    ctx.cart.promo = code; return json(res, 200, summarize(ctx.cart));
  }
  if (m === 'POST' && (p === '/api/orders' || p === '/api/orders/draft')) {
    if (!ctx.user) return json(res, 401, { error: 'Please sign in to check out' });
    if (ctx.cart.items.length === 0) return json(res, 400, { error: 'Your cart is empty' });
    const b = await readBody(req); if (!b) return json(res, 400, { error: 'Invalid JSON' });
    const errors = {};
    if (!String(b.fullName || '').trim()) errors.fullName = 'Enter your full name';
    if (!EMAIL.test(String(b.email || ''))) errors.email = 'Enter a valid email address';
    if (!String(b.address || '').trim()) errors.address = 'Enter your street address';
    if (!/^\d{5}$/.test(String(b.zip || ''))) errors.zip = 'Enter a 5-digit ZIP code';
    if (Object.keys(errors).length) return json(res, 422, { error: 'Please correct the highlighted fields', errors });
    const s = summarize(ctx.cart);
    if (p === '/api/orders/draft') { state.drafts.push({ user: ctx.user.email, ...s }); return json(res, 200, { draft: true, message: 'Draft saved' }); }
    for (const i of s.items) { const prod = state.products.find((x) => x.id === i.productId); if (i.qty > prod.stock) return json(res, 409, { error: `Only ${prod.stock} of ${prod.name} in stock` }); }
    for (const i of s.items) state.products.find((x) => x.id === i.productId).stock -= i.qty;
    const order = { orderId: `TS-${state.nextOrder++}`, user: ctx.user.email, createdAt: new Date().toISOString(), shipTo: { fullName: b.fullName.trim(), address: b.address.trim(), zip: b.zip }, items: s.items, summary: s.summary };
    state.orders.push(order); ctx.cart.items = []; ctx.cart.promo = null;
    return json(res, 201, { orderId: order.orderId, total: order.summary.total });
  }
  if (m === 'GET' && p === '/api/orders') { if (!ctx.user) return json(res, 401, { error: 'Not signed in' }); return json(res, 200, state.orders.filter((o) => o.user === ctx.user.email)); }
  if (m === 'GET' && (mm = p.match(/^\/api\/orders\/([\w-]+)$/))) { if (!ctx.user) return json(res, 401, { error: 'Not signed in' }); const o = state.orders.find((x) => x.orderId === mm[1] && x.user === ctx.user.email); return o ? json(res, 200, o) : json(res, 404, { error: 'Order not found' }); }
  if (m === 'POST' && p === '/api/test/reset') { reset(); return json(res, 200, { ok: true }); }
  if (m === 'GET' && p === '/api/config') return json(res, 200, { ui: { renameSubmit: BUGS.has('rename-submit'), relabelSearch: BUGS.has('relabel-search'), staleCartBadge: BUGS.has('stale-cart-badge') } });
  return json(res, 404, { error: 'Not found' });
}

// ---------- static pages ----------
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    if (url.pathname.startsWith('/api/')) return await api(req, res, url);
    const file = PAGES[url.pathname] || url.pathname.replace(/^\/+/, '');
    const full = path.join(__dirname, 'public', path.normalize(file).replace(/^(\.\.[/\\])+/, ''));
    if (!full.startsWith(path.join(__dirname, 'public')) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Page not found'); }
    context(req, res);
    res.writeHead(200, { 'Content-Type': MIME[path.extname(full)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    fs.createReadStream(full).pipe(res);
  } catch (e) { console.error(e); json(res, 500, { error: 'Server error' }); }
});
server.listen(PORT, '127.0.0.1', () => {
  console.log(`Tinker Supply demo store ${VERSION} is running at http://localhost:${PORT}`);
  console.log(BUGS.size ? `Defects switched ON: ${[...BUGS].join(', ')}` : 'Defects: none (normal mode)');
  console.log('Press Ctrl+C to stop.');
});
