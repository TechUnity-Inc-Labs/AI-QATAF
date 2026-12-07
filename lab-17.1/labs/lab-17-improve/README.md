# Lab 17.1: Turn an Escaped Defect and a User Journey into Tests

Book: AI-QATAF, Chapter 17 (Domain 12: AI Continuous Testing Improvement)

- starter/                    Open this folder in VS Code and follow the lab steps in the book.
  - tests/journeys.spec.ts      The release suite: four UI tests, each tagged with a user journey.
  - production/                 Illustrative production signals: incident INC-214, 1,244 store
                                sessions and the team's seven named user journeys.
  - ai/                         The coding assistant's saved analysis, two draft tests, a draft
                                knowledge base entry and the prompts, written for this lab.
  - kb/entries.json             The team's automation knowledge base (12 lessons to start).
  - results/                    Written by the steps.
  - lib/, scripts/              The small scripts behind the npm commands.
- solution/                   The tests, knowledge base and results at the end, for comparison.

Setup, once: run npm install in starter/ (the same Playwright version as store-tests).
The tests run for real in Chromium against the Tinker Supply demo store. "Release 2.3" is the
store with its stale-cart-badge defect switched on; "release 2.3.1" is the normal store.

Commands (run in starter/):
  npm test                           run every test in tests/ on release 2.3.1 (fixed)
  npm run incident                   show escaped defect INC-214
  npm run escaped                    run the suite on release 2.3, which has the defect
  npm run analyze                    production numbers for INC-214 and the AI's analysis
  npm run kb search <words>          search the knowledge base
  npm run draft INC-214 / draft J3   add the AI's draft test to tests/
  npm run reproduce                  run the INC-214 test on 2.3 (must fail) and 2.3.1 (must pass)
  npm run journeys                   user journeys by share of sessions, and which have a test
  npm run kb add INC-214 "Your Name" add the AI's draft lesson, approved by a named person
  npm run scorecard                  the four improvements, met or not yet
  npm run reset                      start the lab again from the beginning
