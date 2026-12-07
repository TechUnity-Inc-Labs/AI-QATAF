# Lab 8.1: Check the Tests an AI Wrote

Book: AI-QATAF, Chapter 8 (Domain 3: Automation Development Intelligence)

- starter/              Open this folder in VS Code and follow the lab steps in the book.
  - extras/             Ready-made boundary tests (and optional API tests) to copy into tests/.
  - scripts/            run-with-bug.js, used by "npm run check:shipping" and the other checks.
- captured-ai-output/   Page objects and tests an AI assistant produced from prompts/prompt.md.
- solution/             The reviewed suite: the AI tests plus the boundary and API tests.

Commands (run in starter/):
  npm install                      install Playwright
  npx playwright install chromium  install the browser (skip if done in Lab 0)
  npm test                         run the tests against the normal store
  npm run report                   open the HTML report
  npm run check:shipping           run the tests against a store with the shipping bug on
  npm run check:discount           ... with the discount bug on
  npm run check:badge              ... with the cart-badge bug on

Expected with the solution: 9 passed with npm test.
