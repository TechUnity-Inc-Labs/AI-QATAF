# Lab 16.1: Govern AI-Generated Tests with a Review Gate, Mutation Testing and an Audit Trail

Book: AI-QATAF, Chapter 16 (Domain 11: AI Testing Governance and Risk)

- starter/                    Open this folder in VS Code and follow the lab steps in the book.
  - requirements/cart-rules.md  Story CART-7: the cart pricing rules R1 to R6.
  - tests/cart-rules.spec.ts    The AI assistant's first test file (API tests, no browser).
  - ai/                         The assistant's saved first and revised answers and the two prompts,
                                written for this lab.
  - governance/                 The policy, the static review rules and the ten mutants.
  - log/audit.jsonl             The audit trail. Every entry carries a hash of the one before it.
  - results/, report/           Written by the steps.
  - lib/, scripts/              The small scripts behind the npm commands.
- solution/                   The approved tests, results, approval, audit trail and report, for comparison.

Setup, once: run npm install in starter/ (the same Playwright version as store-tests).
The tests run for real against the Tinker Supply demo store. Mutation testing changes
COPIES of the store in a temporary folder; the real store is never changed.

Commands (run in starter/):
  npm test                         run the tests
  npm run review                   the static review gate
  npm run mutate                   mutation testing against ten changed copies of the store (about 30 s)
  npm run explain M03              what one mutant changed and why it survived or was killed
  npm run approve "Your Name"      a person approves; the policy is checked first
  npm run revise                   the AI assistant's revised test file (saved answer to prompt v2)
  npm run equivalent M10 "reason"  a person marks a surviving mutant as equivalent
  npm run audit                    print the audit trail and check its hash chain
  npm run tamper / tamper undo     edit the audit trail to hide a failed review, then put it back
  npm run report / open            build and open the governance evidence report
  npm run reset                    start the lab again from the beginning
