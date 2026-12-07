import { test, expect } from '@playwright/test';

const shipTo = { fullName: 'Alex Rivera', email: 'alex@example.com', address: '1 Main St', zip: '30301' };

test.beforeEach(async ({ request }) => {
  await request.post('/api/test/reset');
});

test('requires sign-in to place an order', async ({ request }) => {
  await request.post('/api/cart/items', { data: { productId: 'p1', qty: 1 } });
  const res = await request.post('/api/orders', { data: shipTo });
  expect(res.status()).toBe(401);
});

test('rejects a wrong password', async ({ request }) => {
  const res = await request.post('/api/login', { data: { email: 'alex@example.com', password: 'wrong' } });
  expect(res.status()).toBe(401);
});

test('places an order, reduces stock and empties the cart', async ({ request }) => {
  const login = await request.post('/api/login', { data: { email: 'alex@example.com', password: 'Password1!' } });
  expect(login.status()).toBe(200);
  await request.post('/api/cart/items', { data: { productId: 'p5', qty: 2 } });
  const res = await request.post('/api/orders', { data: shipTo });
  expect(res.status()).toBe(201);
  const order = await res.json();
  expect(order.orderId).toMatch(/^TS-\d{4}$/);
  expect(order.total).toBe(107.98); // 99.98 + free shipping + 8.00 tax
  expect((await (await request.get('/api/products/p5')).json()).stock).toBe(6);
  expect((await (await request.get('/api/cart')).json()).items).toHaveLength(0);
});

test('validates the shipping details', async ({ request }) => {
  await request.post('/api/login', { data: { email: 'alex@example.com', password: 'Password1!' } });
  await request.post('/api/cart/items', { data: { productId: 'p1', qty: 1 } });
  const res = await request.post('/api/orders', { data: { fullName: '', email: 'not-an-email', address: '1 Main St', zip: '123' } });
  expect(res.status()).toBe(422);
  expect(Object.keys((await res.json()).errors).sort()).toEqual(['email', 'fullName', 'zip']);
});
