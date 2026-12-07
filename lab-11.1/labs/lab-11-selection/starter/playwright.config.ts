import { defineConfig, devices } from '@playwright/test';

// The same 24 reference tests as store-tests (Lab 5.1). The lab scripts start the store
// themselves (on port 3011), so this file does not start one. Run the tests with the npm
// commands in the book, not with npx playwright test.
export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1,
  reporter: [['list'], ['json', { outputFile: process.env.PW_JSON || 'results/last-run.json' }]],
  use: { baseURL: process.env.STORE_URL || 'http://127.0.0.1:3011', trace: 'off' },
  projects: [
    { name: 'api', testMatch: /api\/.*\.spec\.ts/ },
    { name: 'chromium', testMatch: /ui\/.*\.spec\.ts/, use: { ...devices['Desktop Chrome'] } },
  ],
});
