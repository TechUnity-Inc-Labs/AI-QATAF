# Lab 9.1: Watch a Healer Repair a Test, and Catch the Heal That Hides a Defect

Book: AI-QATAF, Chapter 9 (Domain 4: Automation Maintenance Intelligence)

- starter/                Open this folder in VS Code and follow the lab steps in the book.
  - heal/healer.ts        The self-healing locator (about 90 lines, with comments).
  - heal/fingerprints.json  What the healer remembers about each element.
  - healing-rules.json    The healing mode (off, report or auto) and the critical elements.
  - heal-log.json         Every heal the healer attempts (filled in as you work).
  - heal-decisions.json   Your approvals and rejections (filled in as you work).
  - tests/                Two tests that find elements by id: search and checkout.
  - extras/               strong-check.txt (the lines for step 8) and the original checkout test.
  - scripts/              The small scripts behind the npm commands.
- solution/               The strengthened checkout test, the final rules and example decisions.

Commands (run in starter/):
  npm install                         install Playwright
  npx playwright install chromium     install the browser (skip if done in Lab 5.1)
  npm test                            run the tests against the normal store
  npm run break:search                run them with the search box relabeled
  npm run break:checkout              run them with "Place order" renamed to "Save order"
  npm run mode report                 set the healing mode: off, report or auto
  npm run protect checkout.placeOrder mark an element as critical
  npm run heals                       show the heal log and the reviews
  npm run approve 2 "reason"          approve heal number 2
  npm run reject 5 "reason"           reject heal number 5
  npm run reset                       start the lab again from the beginning

Expected: npm test gives 2 passed. In auto mode, npm run break:checkout also gives 2 passed:
that is the heal that hides a defect. Step 8 shows two ways to catch it.
