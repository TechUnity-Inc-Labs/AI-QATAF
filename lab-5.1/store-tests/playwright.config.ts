import { defineConfig, devices } from '@playwright/test';

// Runs the demo store automatically before the tests (and reuses it if it is already running).
export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1, // the store keeps its data in memory, so tests run one at a time
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://127.0.0.1:3000',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'node ../demo-store/server.js --port=3000',
    url: 'http://127.0.0.1:3000/api/health',
    reuseExistingServer: !process.env.BUGS, // a bug check (npm run check:...) always starts a fresh store
    timeout: 30_000,
  },
  projects: [
    { name: 'api', testMatch: /api\/.*\.spec\.ts/ },
    { name: 'chromium', testMatch: /ui\/.*\.spec\.ts/, use: { ...devices['Desktop Chrome'] } },
  ],
});
