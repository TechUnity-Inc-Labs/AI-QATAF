# Lab 11.1: Run Change-Based Test Selection in Shadow Mode and Compare It with the Full Suite

Book: AI-QATAF, Chapter 11 (Domain 6: AI Test Selection and Execution)

- starter/                  Open this folder in VS Code and follow the lab steps in the book.
  - tests/                  The same 24 reference tests as store-tests (Lab 5.1): 16 API tests, 8 UI tests.
  - changes/                Six changes to the store from one week, c1 to c6. Each is a real edit.
  - selection-rules.json    The selector's rules. Starts with none.
  - impact-map.json         Written in step 3: what each test reaches in the store.
  - results/                Written by the steps: timings, shadow log and shadow report.
  - lib/, scripts/          The small scripts behind the npm commands.
- solution/                 The final rules, map, shadow log and report, for comparison.

The demo-store folder is never edited. Each change is applied to a copy in starter\.work\store,
which runs on port 3011 (and a recorder on port 3012 during step 3).

Commands (run in starter/):
  npm install                   install Playwright
  npx playwright install chromium   install the browser (skip if done in Lab 5.1)
  npm run full                  run all 24 tests once and keep each test's time
  npm run map                   record which pages and API routes each test reaches
  npm run select c1             show which tests the selector picks for change c1 (nothing runs)
  npm run shadow                shadow mode: run the full suite for every change and compare with the selection
  npm run shadow c4             shadow one change again
  npm run verdict               add up the shadow runs: tests, time, failures missed, and the verdict
  npm run rule add data/        make every change under data/ run the full suite
  npm run reset                 start the lab again from the beginning
