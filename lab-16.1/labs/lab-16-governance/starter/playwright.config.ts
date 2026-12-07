import { defineConfig } from '@playwright/test';

// API tests only: no browser opens in this lab.
// Normally Playwright starts the Tinker Supply store on port 3000.
// During mutation testing, npm run mutate starts each changed copy of the store itself
// and sets BASE_URL, so no web server is started here.
export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1, // the store keeps its data in memory, so tests run one at a time
  retries: 0,
  reporter: process.env.BASE_URL ? [['json', { outputFile: 'results/mutant-run.json' }]] : [['list'], ['json', { outputFile: 'results/last-run.json' }]],
  use: { baseURL: process.env.BASE_URL || 'http://127.0.0.1:3000' },
  webServer: process.env.BASE_URL ? undefined : {
    command: 'node ../../../demo-store/server.js --port=3000',
    url: 'http://127.0.0.1:3000/api/health',
    reuseExistingServer: true,
    timeout: 30_000,
  },
});
