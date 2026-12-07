# Lab 13.1: Turn Failures into Defects, and Check What the AI Says About Them

Book: AI-QATAF, Chapter 13 (Domain 8: AI Defect Prediction and Triage)

- starter/                  Open this folder in VS Code and follow the lab steps in the book.
  - inbox/                  Nine application failures from three nights, confirmed by the Domain 7 triage.
                            The error text is real Playwright output from the 24 reference tests run
                            against Tinker Supply with its switchable defects turned on.
  - tracker/                The three defects already open in the team's tracker.
  - ai/                     What an AI assistant produced: defect drafts, severity and root-cause
                            suggestions, and the prompt it was given. Saved so every computer gives
                            the same results.
  - team/                   What people decided and found: the triage lead's decisions and the
                            developers' fixes. The scripts only compare with these files.
  - severity-policy.json    The team's severity policy.
  - triage-rules.json       The duplicate-matching rules. npm run rule changes them.
  - triage/, defects/       Written by the steps.
  - lib/, scripts/          The small scripts behind the npm commands.
- solution/                 The final rules, groups and filed defects, for comparison.

Nothing to install: the lab needs Node.js only, and no browser or store runs.

Commands (run in starter/):
  npm run inbox                      the failures waiting to become defects, and the open defects
  npm run draft                      load the AI-drafted defect reports
  npm run evidence                   check every draft against its failure's evidence
  npm run redraft                    rebuild failing fields from the evidence
  npm run dedupe                     group duplicate drafts and match them with open defects
  npm run rule suggest-only on       matches with open defects are suggested, never merged
  npm run accept G1 / reject G4      a person decides each suggested match
  npm run severity                   AI severity against the team's policy
  npm run cause                      AI root-cause suggestions against what developers found
  npm run file                       write the defects into defects\
  npm run reset                      start the lab again from the beginning
