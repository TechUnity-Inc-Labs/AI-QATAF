// Tinker Supply front end. Plain JavaScript, no framework.
'use strict';
const $ = (sel) => document.querySelector(sel);
const money = (n) => '$' + Number(n).toFixed(2);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
async function call(method, url, body) {
  const res = await fetch(url, { method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined, credentials: 'same-origin' });
  let data = null; try { data = await res.json(); } catch { /* empty */ }
  return { ok: res.ok, status: res.status, data };
}
let config = { ui: {} };
function setBadge(count) { $('#cart-count').textContent = String(count); }
async function refreshBadge() { const r = await call('GET', '/api/cart'); setBadge(r.data.summary.itemCount); }
function say(msg) { const s = $('#status'); if (s) s.textContent = msg; const e = $('#error'); if (e) e.textContent = ''; }
function fail(msg) { const e = $('#error'); if (e) e.textContent = msg; const s = $('#status'); if (s) s.textContent = ''; }
function summaryHtml(s) {
  return `<dt>Subtotal</dt><dd data-field="subtotal">${money(s.subtotal)}</dd>
    <dt>Discount</dt><dd data-field="discount">${s.discount ? '-' + money(s.discount) : money(0)}</dd>
    <dt>Shipping</dt><dd data-field="shipping">${s.shipping ? money(s.shipping) : 'Free'}</dd>
    <dt>Tax</dt><dd data-field="tax">${money(s.tax)}</dd>
    <dt class="total">Total</dt><dd class="total" data-field="total">${money(s.total)}</dd>`;
}
async function header() {
  const me = await call('GET', '/api/me');
  const area = $('#user-area');
  if (me.ok) {
    area.innerHTML = `<span class="hello">Hi, ${esc(me.data.name)}</span> <button type="button" class="link" id="sign-out">Sign out</button>`;
    $('#sign-out').addEventListener('click', async () => { await call('POST', '/api/logout'); location.href = '/'; });
  }
  await refreshBadge();
  return me.ok ? me.data : null;
}
async function addToCart(productId, qty, name) {
  const r = await call('POST', '/api/cart/items', { productId, qty });
  if (r.ok) { setBadge(r.data.summary.itemCount); say(`Added ${name} to your cart.`); } else fail(r.data.error);
}

const pages = {
  async index() {
    if (config.ui.relabelSearch) { $('#search-label').textContent = 'Find products'; $('#search-label').htmlFor = 'find'; $('#search').id = 'find'; }
    const input = $('#search-form input[type=search]');
    const cats = (await call('GET', '/api/categories')).data;
    $('#category').insertAdjacentHTML('beforeend', cats.map((c) => `<option>${esc(c)}</option>`).join(''));
    async function load() {
      const q = new URLSearchParams({ q: input.value, category: $('#category').value });
      $('#products').setAttribute('aria-busy', 'true');
      const list = (await call('GET', '/api/products?' + q)).data;
      $('#products').innerHTML = list.map((p) => `<li class="card" data-product-id="${p.id}">
        <h2><a href="/product?id=${p.id}">${esc(p.name)}</a></h2>
        <span class="muted">${esc(p.category)}</span>
        <span class="price">${money(p.price)}</span>
        <span>${p.stock > 0 ? 'In stock' : 'Out of stock'}</span>
        <button type="button" ${p.stock > 0 ? '' : 'disabled'} aria-label="Add ${esc(p.name)} to cart">${p.stock > 0 ? 'Add to cart' : 'Out of stock'}</button>
      </li>`).join('');
      $('#products').removeAttribute('aria-busy');
      $('#result-count').textContent = list.length === 1 ? '1 product' : `${list.length} products`;
      $('#products').querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => addToCart(list[i].id, 1, list[i].name)));
    }
    $('#search-form').addEventListener('submit', (e) => { e.preventDefault(); load(); });
    $('#category').addEventListener('change', load);
    await load();
  },
  async product() {
    const id = new URLSearchParams(location.search).get('id');
    const r = await call('GET', '/api/products/' + encodeURIComponent(id));
    if (!r.ok) { $('#product-name').textContent = 'Product not found'; $('#add-form').hidden = true; return; }
    const p = r.data; document.title = `${p.name} | Tinker Supply`;
    $('#product-name').textContent = p.name; $('#product-category').textContent = p.category; $('#product-description').textContent = p.description;
    $('#product-price').textContent = money(p.price); $('#product-stock').textContent = p.stock > 0 ? `In stock (${p.stock} available)` : 'Out of stock';
    if (p.stock === 0) { $('#add-button').disabled = true; $('#add-button').textContent = 'Out of stock'; }
    $('#product').removeAttribute('aria-busy');
    $('#add-form').addEventListener('submit', (e) => { e.preventDefault(); addToCart(p.id, Number($('#qty').value), p.name); });
  },
  async cart() {
    function render(c) {
      const empty = c.items.length === 0; $('#empty').hidden = !empty; $('#cart-content').hidden = empty;
      $('#cart-table tbody').innerHTML = c.items.map((i) => `<tr data-product-id="${i.productId}">
        <th scope="row">${esc(i.name)}</th><td>${money(i.price)}</td>
        <td><input type="number" min="1" max="10" value="${i.qty}" aria-label="Quantity for ${esc(i.name)}"></td>
        <td>${money(i.lineTotal)}</td>
        <td><button type="button" class="secondary" aria-label="Remove ${esc(i.name)}">Remove</button></td></tr>`).join('');
      $('#summary').innerHTML = summaryHtml(c.summary);
      $('#promo').value = c.promo || '';
      $('#cart-table tbody').querySelectorAll('tr').forEach((row) => {
        const id = row.dataset.productId;
        row.querySelector('input').addEventListener('change', async (e) => { const r = await call('PATCH', '/api/cart/items/' + id, { qty: Number(e.target.value) }); if (r.ok) { render(r.data); setBadge(r.data.summary.itemCount); say('Cart updated.'); } else { fail(r.data.error); } });
        row.querySelector('button').addEventListener('click', async () => { const r = await call('DELETE', '/api/cart/items/' + id); render(r.data); if (!config.ui.staleCartBadge) setBadge(r.data.summary.itemCount); say('Item removed.'); });
      });
    }
    render((await call('GET', '/api/cart')).data);
    $('#promo-form').addEventListener('submit', async (e) => { e.preventDefault(); const r = await call('POST', '/api/cart/promo', { code: $('#promo').value }); if (r.ok) { render(r.data); say(r.data.promo ? `Promo code ${r.data.promo} applied.` : 'Promo code removed.'); } else fail(r.data.error); });
  },
  async login() {
    $('#login-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const r = await call('POST', '/api/login', { email: $('#email').value, password: $('#password').value });
      if (!r.ok) return fail(r.data.error);
      const next = new URLSearchParams(location.search).get('next');
      location.href = next && next.startsWith('/') ? next : '/';
    });
  },
  async checkout(me) {
    if (!me) { location.href = '/login?next=/checkout'; return; }
    const c = (await call('GET', '/api/cart')).data;
    if (c.items.length === 0) { location.href = '/cart'; return; }
    $('#summary').innerHTML = summaryHtml(c.summary);
    $('#email').value = me.email;
    const btn = $('#place-order');
    if (config.ui.renameSubmit) { btn.textContent = 'Save order'; btn.id = 'save-order'; }
    $('#checkout-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const body = Object.fromEntries(['fullName', 'email', 'address', 'zip'].map((f) => [f, $('#' + f).value]));
      ['fullName', 'email', 'address', 'zip'].forEach((f) => { $('#' + f).removeAttribute('aria-invalid'); $('#' + f + '-error').textContent = ''; });
      btn.disabled = true;
      const r = await call('POST', config.ui.renameSubmit ? '/api/orders/draft' : '/api/orders', body);
      btn.disabled = false;
      if (r.status === 422) { for (const [f, msg] of Object.entries(r.data.errors)) { $('#' + f).setAttribute('aria-invalid', 'true'); $('#' + f + '-error').textContent = msg; } return fail(r.data.error); }
      if (!r.ok) return fail(r.data.error);
      if (r.data.draft) return say(r.data.message + '.');
      location.href = '/confirmation?id=' + encodeURIComponent(r.data.orderId);
    });
  },
  async confirmation(me) {
    const id = new URLSearchParams(location.search).get('id');
    const r = me ? await call('GET', '/api/orders/' + encodeURIComponent(id)) : { ok: false };
    if (!r.ok) { $('main').innerHTML = '<h1>Order not found</h1>'; return; }
    $('#order-number').textContent = r.data.orderId; $('#order-total').textContent = money(r.data.summary.total);
  },
  async orders(me) {
    if (!me) { location.href = '/login?next=/orders'; return; }
    const list = (await call('GET', '/api/orders')).data;
    $('#none').hidden = list.length > 0; $('#orders-table').hidden = list.length === 0;
    $('#orders-table tbody').innerHTML = list.map((o) => `<tr><th scope="row">${esc(o.orderId)}</th><td>${new Date(o.createdAt).toLocaleDateString('en-US')}</td><td>${o.summary.itemCount}</td><td>${money(o.summary.total)}</td></tr>`).join('');
  },
};
document.addEventListener('DOMContentLoaded', async () => {
  config = (await call('GET', '/api/config')).data;
  const me = await header();
  await pages[document.body.dataset.page](me);
  document.body.dataset.ready = 'true';
});
