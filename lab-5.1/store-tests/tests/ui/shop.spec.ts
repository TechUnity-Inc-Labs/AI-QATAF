import { test, expect } from '@playwright/test';

test.beforeEach(async ({ request }) => {
  await request.post('/api/test/reset');
});

test('shows the catalog', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Shop tools' })).toBeVisible();
  await expect(page.getByText('10 products')).toBeVisible();
});

test('searches for a product', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Search products').fill('caliper');
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page.getByText('1 product', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Digital Caliper' })).toBeVisible();
});

test('adds a product to the cart from the catalog', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Add Claw Hammer 16 oz to cart' }).click();
  await expect(page.getByRole('status')).toHaveText('Added Claw Hammer 16 oz to your cart.');
  await expect(page.getByLabel('Items in cart')).toHaveText('1');
});

test('shows out-of-stock items as unavailable', async ({ page }) => {
  await page.goto('/product?id=p6');
  await expect(page.getByRole('heading', { name: 'Random Orbit Sander' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Out of stock' })).toBeDisabled();
});

test('removing an item updates the cart badge', async ({ page }) => {
  await page.goto('/product?id=p9');
  await page.getByLabel('Quantity').fill('3');
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByLabel('Items in cart')).toHaveText('3');
  await page.goto('/cart');
  await page.getByRole('button', { name: 'Remove Tape Measure 8 m' }).click();
  await expect(page.getByText('Your cart is empty.')).toBeVisible();
  await expect(page.getByLabel('Items in cart')).toHaveText('0');
});
