import { test, expect } from '@playwright/test';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

// The lab page lives in the "site" folder, next to "tests".
const labPage = pathToFileURL(path.join(__dirname, '..', 'site', 'index.html')).href;

test('lab bench page opens', async ({ page }) => {
  await page.goto(labPage);
  await expect(page).toHaveTitle('AI-QATAF Lab Bench');
  await expect(page.getByRole('heading', { name: 'AI-QATAF Lab Bench' })).toBeVisible();
});

test('greets the tester by name', async ({ page }) => {
  await page.goto(labPage);
  await page.getByLabel('Your name').fill('Alex');
  await page.getByRole('button', { name: 'Say hello' }).click();
  await expect(page.getByRole('status')).toHaveText('Hello, Alex! Your lab bench is ready.');
});
