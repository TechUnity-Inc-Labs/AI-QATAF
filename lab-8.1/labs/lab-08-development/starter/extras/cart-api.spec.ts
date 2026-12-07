import { test, expect } from '@playwright/test';

// API-level boundary checks. They run in milliseconds and need no browser page.
test.describe('cart API: free shipping boundary', () => {
  test.beforeEach(async ({ request }) => {
    expect((await request.post('/api/test/reset')).ok()).toBeTruthy();
  });

  test('a $50.00 cart has no shipping charge', async ({ request }) => {
    await request.post('/api/cart/items', { data: { productId: 'p7', qty: 2 } });
    const response = await request.post('/api/cart/items', { data: { productId: 'p8', qty: 4 } });
    expect(response.status()).toBe(200);
    const { summary } = await response.json();
    expect(summary.subtotal).toBe(50);
    expect(summary.shipping).toBe(0);
  });

  test('an 11th unit of one item is refused', async ({ request }) => {
    await request.post('/api/cart/items', { data: { productId: 'p7', qty: 10 } });
    const response = await request.post('/api/cart/items', { data: { productId: 'p7', qty: 1 } });
    expect(response.status()).toBe(400);
    expect((await response.json()).error).toBe('You can buy at most 10 of each item');
  });
});
