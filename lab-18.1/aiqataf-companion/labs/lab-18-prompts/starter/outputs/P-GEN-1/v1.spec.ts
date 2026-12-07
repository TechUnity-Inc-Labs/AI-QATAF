import { test, expect } from '@playwright/test';

test('free shipping at $50', async ({ page }) => {
  await page.goto('/product?id=p7');
  await page.getByLabel('Qty').fill('2');
  await page.getByRole('button', { name: 'Add to basket' }).click();
  await page.goto('/product?id=p8');
  await page.getByLabel('Qty').fill('4');
  await page.getByRole('button', { name: 'Add to basket' }).click();
  await page.goto('/cart');
  await page.waitForTimeout(2000);
  await expect(page.getByText('FREE SHIPPING')).toBeVisible();
});
