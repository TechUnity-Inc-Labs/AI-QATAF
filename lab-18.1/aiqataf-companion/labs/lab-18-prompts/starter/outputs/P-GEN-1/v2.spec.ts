import { test, expect } from '@playwright/test';

// G1: drafted by a coding assistant from prompt P-GEN-1 v2 and reviewed by a person.
// Rule R1: shipping is free when the order is $50.00 or more after discounts.
// Test data D2 (P-DAT-1 v2): 2 x p7 Safety Glasses and 4 x p8 Work Gloves = $50.00.
test.beforeEach(async ({ request }) => {
  await request.post('/api/test/reset');
});

test('G1 an order of exactly $50.00 ships free @P-GEN-1 @R1', async ({ page }) => {
  await page.goto('/product?id=p7');
  await page.getByLabel('Quantity').fill('2');
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByLabel('Items in cart')).toHaveText('2');
  await page.goto('/product?id=p8');
  await page.getByLabel('Quantity').fill('4');
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByLabel('Items in cart')).toHaveText('6');
  await page.goto('/cart');
  await expect(page.getByRole('heading', { name: 'Your cart' })).toBeVisible();
  await expect(page.locator('[data-field="subtotal"]')).toHaveText('$50.00');
  await expect(page.locator('[data-field="shipping"]')).toHaveText('Free');
  await expect(page.locator('[data-field="total"]')).toHaveText('$54.00');
});
