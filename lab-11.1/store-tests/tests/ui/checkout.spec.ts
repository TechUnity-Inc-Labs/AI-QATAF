import { test, expect } from '@playwright/test';

test.beforeEach(async ({ request }) => {
  await request.post('/api/test/reset');
});

test('a signed-in customer can place an order', async ({ page }) => {
  await page.goto('/login?next=/checkout');
  await page.getByLabel('Email').fill('alex@example.com');
  await page.getByLabel('Password').fill('Password1!');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText('Hi, Alex')).toBeVisible();
  await page.waitForURL('**/cart'); // the cart is empty, so checkout sends us to the cart page first

  await page.goto('/product?id=p2');
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByRole('status')).toContainText('Added Cordless Drill 18V');

  await page.goto('/checkout');
  await page.getByLabel('Full name').fill('Alex Rivera');
  await page.getByLabel('Street address').fill('1 Main St');
  await page.getByLabel('ZIP code').fill('30301');
  await page.getByRole('button', { name: 'Place order' }).click();

  await expect(page.getByRole('heading', { name: 'Thank you for your order' })).toBeVisible();
  await expect(page.locator('#order-number')).toHaveText(/^TS-\d{4}$/);
  await expect(page.locator('#order-total')).toHaveText('$96.12'); // 89.00 + free shipping + 7.12 tax
});

test('checkout shows field errors', async ({ page }) => {
  await page.goto('/login?next=/');
  await page.getByLabel('Email').fill('sam@example.com');
  await page.getByLabel('Password').fill('Password1!');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText('Hi, Sam')).toBeVisible();
  await page.goto('/product?id=p7');
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByLabel('Items in cart')).toHaveText('1');
  await page.goto('/checkout');
  await page.getByLabel('ZIP code').fill('ABCDE');
  await page.getByRole('button', { name: 'Place order' }).click();
  await expect(page.getByRole('alert')).toHaveText('Please correct the highlighted fields');
  await expect(page.getByText('Enter a 5-digit ZIP code')).toBeVisible();
  await expect(page.getByLabel('ZIP code')).toHaveAttribute('aria-invalid', 'true');
});

test('checkout asks guests to sign in', async ({ page }) => {
  await page.goto('/checkout');
  await expect(page).toHaveURL(/\/login\?next=\/checkout/);
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
});
