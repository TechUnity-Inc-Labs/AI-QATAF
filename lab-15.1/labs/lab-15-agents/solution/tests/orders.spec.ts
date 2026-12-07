import { test, expect } from '@playwright/test';

// Written by the generator agent from specs/orders-plan.md (approved scenarios only).

test.beforeEach(async ({ request }) => {
  await request.post('/api/test/reset');
});

async function signIn(page, next: string) {
  await page.goto('/login?next=' + next);
  await page.getByLabel('Email').fill('alex@example.com');
  await page.getByLabel('Password').fill('Password1!');
  await page.getByRole('button', { name: 'Sign in' }).click();
}

test('S1 a new customer sees an empty order list', async ({ page }) => {
  await signIn(page, '/orders');
  await expect(page.getByRole('heading', { name: 'My orders' })).toBeVisible();
  await expect(page.getByText('You have no orders yet.')).toBeVisible();
});

test('S2 a guest is sent to sign in', async ({ page }) => {
  await page.goto('/orders');
  await expect(page).toHaveURL(/\/login\?next=\/orders/);
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
});

test('S3 a placed order appears in My orders', async ({ page }) => {
  await signIn(page, '/');
  await page.goto('/product?id=p2');
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByRole('status')).toContainText('Added Cordless Drill 18V');
  await page.goto('/checkout');
  await page.getByLabel('Full name').fill('Alex Rivera');
  await page.getByLabel('Street address').fill('1 Main St');
  await page.getByLabel('ZIP code').fill('30301');
  await page.getByRole('button', { name: 'Place order' }).click();
  await expect(page.getByRole('heading', { name: 'Thank you for your order' })).toBeVisible();
  await page.goto('/orders');
  const row = page.getByRole('row').filter({ hasText: 'TS-' });
  await expect(row).toHaveCount(1);
  await expect(row.getByRole('rowheader')).toHaveText(/^TS-\d{4}$/);
  await expect(row).toContainText('$96.12');
});
