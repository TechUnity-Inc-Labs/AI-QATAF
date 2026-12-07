# Lab 14.1: Review the Suite, Retire Redundant Tests and Build a Value Dashboard

Book: AI-QATAF, Chapter 14 (Domain 9: AI Test Suite Optimization)

- starter/                  Open this folder in VS Code and follow the lab steps in the book.
  - suite/                  The 24 reference tests, with the seconds each took in one measured run.
  - measured/               Measured data: the store statements each test runs (V8 coverage, one test
                            at a time) and which tests failed when each of the store's six switchable
                            defects was turned on.
  - history/                Written for the lab: 90 nights of pipeline results (illustrative).
  - ai/                     The suite-review assistant's saved notes.
  - team/                   The team's own rough estimates, used by the dashboard (illustrative).
  - review-rules.json       The review rules. npm run rule changes them.
  - plan/                   Written by the steps: suggestion, decisions and dashboard.
  - lib/, scripts/          The small scripts behind the npm commands.
- solution/                 The final rules, plan and dashboard, for comparison.

Nothing to install: the lab needs Node.js only. No browser or store runs, except your own
browser if you open the dashboard.

Commands (run in starter/):
  npm run suite                      the 24 tests and what one run costs
  npm run review                     what the suite-review assistant suggests under the current rules
  npm run defects                    check the suggestion against the six switchable defects
  npm run rule keep-catchers on      never suggest retiring the only test that catches a defect
  npm run never-failed               the tests that passed on all 90 nights
  npm run cost                       where the time goes, and what the suggestion saves
  npm run rule min-saving 0.1        only suggest tests that take at least 0.1 s
  npm run retire T20                 a person retires a test
  npm run weekly T18 T19             a person moves tests to a weekly run
  npm run dashboard                  build plan\dashboard.html
  npm run open                       open the dashboard in your browser
  npm run reset                      start the lab again from the beginning
