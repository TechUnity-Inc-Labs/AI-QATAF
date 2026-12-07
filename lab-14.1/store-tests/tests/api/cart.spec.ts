import { test, expect } from '@playwright/test';

test.beforeEach(async ({ request }) => {
  await request.post('/api/test/reset');
});

test('prices a cart below the free-shipping threshold', async ({ request }) => {
  const res = await request.post('/api/cart/items', { data: { productId: 'p1', qty: 2 } });
  expect(res.status()).toBe(200);
  const { summary } = await res.json();
  // 2 x 24.99 = 49.98; shipping 5.99; tax 8% of 49.98 = 4.00
  expect(summary).toEqual({ itemCount: 2, subtotal: 49.98, discount: 0, shipping: 5.99, tax: 4, total: 59.97 });
});

test('ships free at exactly $50.00', async ({ request }) => {
  await request.post('/api/cart/items', { data: { productId: 'p7', qty: 2 } }); // 13.00
  const { summary } = await (await request.post('/api/cart/items', { data: { productId: 'p8', qty: 4 } })).json(); // 37.00
  expect(summary.subtotal).toBe(50);
  expect(summary.shipping).toBe(0);
});

test('applies SAVE10 with correct rounding', async ({ request }) => {
  await request.post('/api/cart/items', { data: { productId: 'p1', qty: 1 } });
  const { summary, promo } = await (await request.post('/api/cart/promo', { data: { code: 'save10' } })).json();
  expect(promo).toBe('SAVE10');
  expect(summary.discount).toBe(2.5); // 10% of 24.99 = 2.499, rounded to 2.50
});

test('rejects an unknown promo code', async ({ request }) => {
  const res = await request.post('/api/cart/promo', { data: { code: 'FREE100' } });
  expect(res.status()).toBe(400);
});

test('refuses out-of-stock items', async ({ request }) => {
  const res = await request.post('/api/cart/items', { data: { productId: 'p6', qty: 1 } });
  expect(res.status()).toBe(409);
  expect((await res.json()).error).toBe('Out of stock');
});

test('limits each item to 10', async ({ request }) => {
  const res = await request.post('/api/cart/items', { data: { productId: 'p7', qty: 11 } });
  expect(res.status()).toBe(400);
});

test('limits quantity to the stock available', async ({ request }) => {
  const res = await request.post('/api/cart/items', { data: { productId: 'p5', qty: 9 } }); // 8 in stock
  expect(res.status()).toBe(409);
  expect((await res.json()).error).toBe('Only 8 in stock');
});
