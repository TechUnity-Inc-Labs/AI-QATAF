import { test, expect } from '@playwright/test';

// The journey suite: the tests the release pipeline runs (see KB-012).
// Each title names the user journey it covers, such as @J1 (see production/journeys.json).

test.beforeEach(async ({ request }) => {
  await request.post('/api/test/reset');
});

test('T1 a customer searches and adds a product to the cart @J1', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Search products').fill('drill');
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page.locator('#result-count')).toHaveText('1 product');
  await page.getByRole('button', { name: 'Add Cordless Drill 18V to cart' }).click();
  await expect(page.getByRole('status')).toHaveText('Added Cordless Drill 18V to your cart.');
  await expect(page.getByLabel('Items in cart')).toHaveText('1');
});

test('T2 a signed-in customer places an order @J2', async ({ page }) => {
  await page.goto('/login?next=/product?id=p2');
  await page.getByLabel('Email').fill('alex@example.com');
  await page.getByLabel('Password').fill('Password1!');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByLabel('Items in cart')).toHaveText('1');
  await page.goto('/checkout');
  await page.getByLabel('Full name').fill('Alex Rivera');
  await page.getByLabel('Street address').fill('1 Main St');
  await page.getByLabel('ZIP code').fill('30301');
  await page.getByRole('button', { name: 'Place order' }).click();
  await expect(page.getByRole('heading', { name: 'Thank you for your order' })).toBeVisible();
  await expect(page.locator('#order-total')).toHaveText('$96.12');
});

test('T3 a customer applies the SAVE10 promo code @J4', async ({ page }) => {
  await page.goto('/product?id=p5');
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByLabel('Items in cart')).toHaveText('1');
  await page.goto('/cart');
  await page.getByLabel('Promo code').fill('save10');
  await page.getByRole('button', { name: 'Apply' }).click();
  await expect(page.locator('[data-field="discount"]')).toHaveText('-$5.00');
  await expect(page.locator('[data-field="total"]')).toHaveText('$54.58');
});

test('T4 a search that finds nothing says so @J5', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Search products').fill('chainsaw');
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page.locator('#result-count')).toHaveText('0 products');
});
