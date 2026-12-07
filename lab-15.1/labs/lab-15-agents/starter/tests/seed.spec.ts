import { test, expect } from '@playwright/test';

// Seed test. It puts the store in a known state, signs in and opens My orders.
// The planner agent starts every plan from this test, so it must always pass.
test('seed: a signed-in customer opens My orders', async ({ page, request }) => {
  await request.post('/api/test/reset');
  await page.goto('/login?next=/orders');
  await page.getByLabel('Email').fill('alex@example.com');
  await page.getByLabel('Password').fill('Password1!');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { name: 'My orders' })).toBeVisible();
});
