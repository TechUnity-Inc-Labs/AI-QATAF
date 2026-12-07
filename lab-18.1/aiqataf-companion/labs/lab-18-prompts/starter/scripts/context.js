// npm run context: starts the store, opens its pages in a browser and records the facts
// a prompt may use: every label, button, link, heading and data field, plus the products.
// Writes context/store-ui.json and context/products.json.
const { spawn } = require('child_process');
const { chromium } = require('@playwright/test');
const { write } = require('../lib/common');

const BASE = 'http://127.0.0.1:3000';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const store = spawn('node', ['../../../demo-store/server.js', '--port=3000'], { stdio: 'ignore' });
  let up = false;
  for (let i = 0; i < 60 && !up; i++) { try { up = (await fetch(BASE + '/api/health')).ok; } catch { await sleep(250); } }
  if (!up) { console.log('\nThe store did not start. Is port 3000 already in use? See If it goes wrong.\n'); store.kill(); process.exit(1); }
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.request.post(BASE + '/api/test/reset');
  // Put one item in the cart first, so the cart and checkout pages show everything.
  await page.request.post(BASE + '/api/cart/items', { data: { productId: 'p1', qty: 1 } });
  const pages = ['/', '/product?id=p1', '/cart', '/login', '/checkout', '/orders'];
  const ui = { capturedAt: new Date().toISOString().slice(0, 10), pages: {} };
  for (const p of pages) {
    // Sign in as the demo customer before the pages that need it.
    if (p === '/checkout') await page.request.post(BASE + '/api/login', { data: { email: 'alex@example.com', password: 'Password1!' } });
    await page.goto(BASE + p);
    await page.waitForLoadState('networkidle');
    ui.pages[p] = await page.evaluate(() => {
      const t = (e) => (e.getAttribute('aria-label') || e.textContent || '').replace(/\s+/g, ' ').trim();
      const uniq = (a) => [...new Set(a.filter(Boolean))];
      return {
        buttons: uniq([...document.querySelectorAll('button')].filter((b) => !b.closest('[hidden]')).map(t)),
        labels: uniq([...document.querySelectorAll('label')].map((l) => l.textContent.trim()).concat([...document.querySelectorAll('[aria-label]:not(button):not(nav):not(ul):not(dl):not(table)')].map((e) => e.getAttribute('aria-label')))),
        links: uniq([...document.querySelectorAll('a')].map(t)),
        headings: uniq([...document.querySelectorAll('h1,h2')].map(t)),
        roles: uniq([...document.querySelectorAll('[role]')].map((e) => e.getAttribute('role'))),
        dataFields: uniq([...document.querySelectorAll('[data-field]')].map((e) => e.getAttribute('data-field'))),
      };
    });
  }
  const products = (await (await fetch(BASE + '/api/products')).json());
  await browser.close(); store.kill();
  const list = Array.isArray(products) ? products : products.products;
  write('context/products.json', list.map(({ id, name, price, stock }) => ({ id, name, price, stock })));
  write('context/store-ui.json', ui);
  const count = (k) => new Set(Object.values(ui.pages).flatMap((x) => x[k])).size;
  console.log(`\nSTORE FACTS CAPTURED from ${pages.length} pages: ${count('labels')} labels, ${count('buttons')} buttons, ${count('links')} links, ${count('headings')} headings, ${count('dataFields')} data fields and ${list.length} products.`);
  console.log('Saved in context/store-ui.json and context/products.json. Prompts insert these facts where a card says {{ui}} or {{products}}.\n');
})();
