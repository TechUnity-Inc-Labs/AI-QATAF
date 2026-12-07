import { defineConfig, devices } from '@playwright/test';

// Starts the Tinker Supply demo store before the tests (and reuses it if it is already running).
export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1, // the store keeps its data in memory, so tests run one at a time
  retries: 0, // a failing test fails; nobody hides it with retries
  reporter: [['list'], ['json', { outputFile: 'results/last-run.json' }]],
  use: {
    baseURL: 'http://127.0.0.1:3000',
    trace: 'retain-on-failure',
    actionTimeout: 10_000, // a missing button fails after 10 seconds, not 30
    ...devices['Desktop Chrome'],
  },
  webServer: {
    command: 'node ../../../demo-store/server.js --port=3000',
    url: 'http://127.0.0.1:3000/api/health',
    reuseExistingServer: !process.env.BUGS, // the trap step always starts a fresh store
    timeout: 30_000,
  },
});
