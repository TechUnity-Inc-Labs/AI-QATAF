import { test, expect } from '@playwright/test';
import { heal } from '../heal/healer';

test.beforeEach(async ({ request }) => { await request.post('/api/test/reset'); });

// An older, recorded-style test: it finds elements by their id, the kind of locator that breaks.
test('a shopper can search for tape', async ({ page }) => {
  await page.goto('/');
  await (await heal(page, 'shop.searchBox')).fill('tape');
  await (await heal(page, 'shop.searchButton')).click();
  await expect(page.locator('#result-count')).toHaveText('1 product');
  await expect(page.locator('#products')).toContainText('Tape Measure');
});
