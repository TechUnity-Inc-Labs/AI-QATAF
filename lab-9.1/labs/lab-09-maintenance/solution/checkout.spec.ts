import { test, expect } from '@playwright/test';
import { heal } from '../heal/healer';

test.beforeEach(async ({ request }) => { await request.post('/api/test/reset'); });

test('a signed-in customer can check out', async ({ page }) => {
  await page.goto('/login?next=/');
  await page.getByLabel('Email').fill('alex@example.com');
  await page.getByLabel('Password').fill('Password1!');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText('Hi, Alex')).toBeVisible();
  await page.goto('/product?id=p2');
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByRole('status')).toContainText('Added Cordless Drill 18V');

  await page.goto('/checkout');
  await page.getByLabel('Full name').fill('Alex Rivera');
  await page.getByLabel('Street address').fill('1 Main St');
  await page.getByLabel('ZIP code').fill('30301');
  await (await heal(page, 'checkout.placeOrder')).click();

  // STRONG CHECK: an order was really placed.
  await expect(page.getByRole('heading', { name: 'Thank you for your order' })).toBeVisible();
  await expect(page.locator('#order-number')).toHaveText(/^TS-\d{4}$/);
});
