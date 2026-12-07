# Lab 18.1: Test, Improve and Version a Team Prompt Library

Book: AI-QATAF, Chapter 18 (Prompt Engineering for Testers)

- starter/                    Open this folder in VS Code and follow the lab steps in the book.
  - prompts/                    The team's prompt library: five prompt cards (P-DES-1, P-DAT-1,
                                P-GEN-1, P-TRI-1, P-REP-1), older versions in history/ and CHANGELOG.md.
  - inputs/                     What the prompts work on: a user story, a test condition, a failed
                                nightly run and release results (illustrative, written for this lab).
  - outputs/                    What a coding assistant wrote for each version of each card,
                                recorded so that every reader sees the same result with no AI account.
  - context/store-rules.md      The store rules. npm run context adds the store's real labels,
                                buttons and products, captured from the running store.
  - paste/                      The text you add to P-GEN-1 in step 5, and a blank card template.
  - results/, dist/             Written by the steps.
  - lib/, scripts/              The small scripts behind the npm commands.
- solution/                   The library, scorecard and export at the end, for comparison.

Setup, once: run npm install in starter/ (the same Playwright version as store-tests).
Code checks run for real in Chromium against the Tinker Supply demo store.

Commands (run in starter/):
  npm run lint                       check every card has its six parts, a reviewer and its facts
  npm run context                    capture the store's labels, buttons and products
  npm run render P-GEN-1             show the full prompt, with the facts filled in
  npm run verify P-GEN-1             check the AI's output for the current version (P-GEN-1@1 for v1)
  npm run bump P-GEN-1 "Your Name"   start a new version of a card, reviewed by a named person
  npm run eval                       check every version of every card and save the scorecard
  npm run export                     build the shareable library, only if every card passes
  npm run reset                      start the lab again from the beginning
