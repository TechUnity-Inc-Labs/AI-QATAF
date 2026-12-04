# Lab 8.1: Generate and Review a Cart Test Suite

Book: AI-QATAF, Chapter 8 (Domain 3: Automation Development Intelligence)

- starter/              Open this folder in VS Code and follow the lab steps in the book.
- captured-ai-output/   Page objects and tests an AI assistant produced from prompts/prompt.md (Path B).
- solution/             The reviewed suite: the AI tests plus hand-written boundary and API tests.

To run the solution: copy solution/pages and solution/tests into starter/, then run
`npm install`, `npx playwright install chromium` and `npx playwright test` in starter/.
Expected: 9 passed against the normal store.
