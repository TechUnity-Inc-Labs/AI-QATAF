import { test, expect } from '@playwright/test';

test.beforeEach(async ({ request }) => {
  await request.post('/api/test/reset');
});

test('health check reports ok', async ({ request }) => {
  const res = await request.get('/api/health');
  expect(res.status()).toBe(200);
  expect(await res.json()).toEqual({ status: 'ok', version: '1.0.0' });
});

test('lists all ten products', async ({ request }) => {
  const products = await (await request.get('/api/products')).json();
  expect(products).toHaveLength(10);
});

test('searches by name and description, ignoring case', async ({ request }) => {
  const products = await (await request.get('/api/products?q=DRILL')).json();
  expect(products.map((p: { name: string }) => p.name)).toEqual(['Cordless Drill 18V']);
});

test('filters by category', async ({ request }) => {
  const products = await (await request.get('/api/products?category=Safety')).json();
  expect(products.map((p: { id: string }) => p.id)).toEqual(['p7', 'p8']);
});

test('returns 404 for an unknown product', async ({ request }) => {
  const res = await request.get('/api/products/nope');
  expect(res.status()).toBe(404);
  expect(await res.json()).toEqual({ error: 'Product not found' });
});
