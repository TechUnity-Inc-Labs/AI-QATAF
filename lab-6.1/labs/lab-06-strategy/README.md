# Lab 6.1: Build an Automation Backlog from Evidence

Book: AI-QATAF, Chapter 6 (Domain 1: Automation Strategy Intelligence)

Plain Node.js. Nothing to install: no npm install, no browser download.

- starter/               Open this folder in VS Code and follow the lab steps in the book.
  - data/                The evidence: 20 manual tests, defect history and code changes.
  - weights.json         How much each kind of evidence counts.
  - context.json         Team decisions that are not in the data (empty at the start).
  - extras/              Ready-made weights and business context used by the npm commands.
  - prompts/             Optional prompt for asking your own AI assistant to rank the tests.
  - scripts/             The small programs behind the npm commands.
- captured-ai-output/    A ranking an AI assistant produced from the test titles alone.
- solution/              The approved backlog you should end with (risk-first weights plus the team decisions).

Commands (run in starter/):
  npm run evidence          summarize the three evidence files
  npm run score             rank the tests and save backlog.html and backlog.csv
  npm run backlog           open backlog.html in your browser
  npm run weights:risk      switch to risk-first weights and score again
  npm run weights:balanced  switch back to the starting weights and score again
  npm run context           add the team's business decisions and score again
  npm run compare           compare the AI ranking with the evidence ranking
  npm run approve           type your name to approve; saves backlog-approved.md

To start over: npm run reset
