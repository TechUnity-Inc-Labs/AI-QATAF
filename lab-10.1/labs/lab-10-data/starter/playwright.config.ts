import { defineConfig } from '@playwright/test';

// Starts the Tinker Supply demo store before the tests, or reuses it if it is already running.
// During a bug check (npm run break:shipping), it always starts a fresh store with the bug switched on.
// These tests call the store's API directly, so no browser window opens.
export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: 'http://127.0.0.1:3000' },
  webServer: {
    command: 'node ../../../demo-store/server.js --port=3000',
    url: 'http://127.0.0.1:3000/api/health',
    reuseExistingServer: !process.env.BUGS,
  },
});
