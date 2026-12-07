import { defineConfig, devices } from '@playwright/test';

// Starts the Tinker Supply demo store before the tests (and reuses it if it is already running).
// BUGS switches on a defect, to play release 2.3; without it the store plays the fixed release 2.3.1.
export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1, // the store keeps its data in memory, so tests run one at a time
  retries: 0, // a failing test fails; nobody hides it with retries
  reporter: [['list'], ['json', { outputFile: 'results/last-run.json' }]],
  use: {
    baseURL: 'http://127.0.0.1:3000',
    trace: 'retain-on-failure',
    actionTimeout: 10_000,
    ...devices['Desktop Chrome'],
  },
  expect: { timeout: 5_000 },
  webServer: {
    command: 'node ../../../demo-store/server.js --port=3000',
    url: 'http://127.0.0.1:3000/api/health',
    reuseExistingServer: false, // always a fresh store, so the right release is tested
    timeout: 30_000,
  },
});
