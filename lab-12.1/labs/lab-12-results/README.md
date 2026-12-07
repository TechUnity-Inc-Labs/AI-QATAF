# Lab 12.1: Classify a Night's Failures, Then Write an Engineer Report and an Executive Report

Book: AI-QATAF, Chapter 12 (Domain 7: AI Test Results Analysis)

- starter/                  Open this folder in VS Code and follow the lab steps in the book.
  - night/                  Last night's pipeline: 6 jobs (one per branch), 144 test results, 30 failures.
                            The results are real Playwright runs of the 24 reference tests, saved so the
                            lab gives the same answers on every computer. morning-findings.json is what
                            people found when they investigated every failure by hand.
  - history/                The 14 nights before (invented for the lab).
  - classifier-rules.json   The failure classifier's rules.
  - extras/                 A summary an AI assistant drafted, and the prompt it was given.
  - triage/, reports/       Written by the steps.
  - lib/, scripts/          The small scripts behind the npm commands.
- solution/                 The final rules, classifications and both reports, for comparison.

Nothing to install: the lab needs Node.js only, and no browser or store runs.

Commands (run in starter/):
  npm run night                                 what happened last night
  npm run classify                              label every failure: application, environment, test script, data or flaky
  npm run problems                              group failures that share a cause into problems
  npm run check                                 compare the labels with what people found the next morning
  npm run rule flaky-needs-signature on         history alone no longer makes a failure "flaky"
  npm run trends                                growing instability and repeated errors over 15 nights
  npm run report:engineer                       write reports\engineer-report.md
  npm run verify extras\ai-exec-summary.md      check every claim in a summary against the data
  npm run report:exec                           write reports\executive-summary.md from the data
  npm run reset                                 start the lab again from the beginning
