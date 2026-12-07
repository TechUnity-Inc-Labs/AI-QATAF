# Reference tests for the Tinker Supply demo store

24 Playwright tests (16 API, 8 UI in Chromium). They start the store automatically.

First time only (see Lab 5.1 in the book):

```
npm install
npx playwright install chromium
```

Everyday commands:

| Command | What it does |
|---|---|
| `npm test` | Runs all 24 tests. Expected: `24 passed`. |
| `npm run report` | Opens the results as a web page. Press Ctrl+C to close it. |
| `npm run check:shipping` | Switches on the shipping-threshold bug, runs the tests and tells you whether they caught it. |
| `npm run check:discount` | The same for the discount-rounding bug. |
| `npm run check:checkout` | The same for the rename-submit bug (checkout button renamed). |

If a test times out or port 3000 is already in use, close every other terminal in VS Code and try again.
