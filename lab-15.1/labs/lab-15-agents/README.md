# Lab 15.1: Run a Planner, Generator and Healer Loop with Approval Gates

Book: AI-QATAF, Chapter 15 (Domain 10: AI Agentic Testing)

- starter/                  Open this folder in VS Code and follow the lab steps in the book.
  - requirements/orders.md  The user story the agents work from (My orders, R1 to R3).
  - tests/seed.spec.ts      The seed test: a real Playwright test the planner starts from.
  - agents/                 Saved planner, generator and healer outputs, written for this lab in the
                            form the Playwright Test Agents produce. Token counts are illustrative.
  - team/                   The approval gates, the agent permissions and an illustrative token budget.
  - specs/, patches/        Written by the steps: the plan and the healer's suggested patches.
  - log/                    The activity log and every human decision.
  - results/                The result of the last test run.
  - lib/, scripts/          The small scripts behind the npm commands.
- solution/                 The plan, tests, patches and log at the end of the lab, for comparison.

Setup, once: run npm install in starter/ (it installs the same Playwright version as store-tests).
The tests run for real against the Tinker Supply demo store, which Playwright starts for you.

Commands (run in starter/):
  npm run seed                 run the seed test
  npm run plan                 the planner writes specs/orders-plan.md
  npm run check-plan           the plan gate: does every scenario trace to a requirement?
  npm run approve S1 S2 S3     a person approves scenarios (or patches: npm run approve H-01)
  npm run reject S4            a person rejects a scenario or a patch
  npm run generate             the generator writes tests/orders.spec.ts for approved scenarios
  npm test                     run the generated tests against the normal store
  npm run heal                 the healer suggests a patch; permissions and the patch gate check it
  npm run trap                 run the tests against a store with the rename-submit defect on
  npm run log                  the activity log, with approvals, denials, tokens and cost
  npm run reset                start the lab again from the beginning
