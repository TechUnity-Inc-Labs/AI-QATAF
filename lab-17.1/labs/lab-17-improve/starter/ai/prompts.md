# Prompts used in Lab 17.1

The lab plays back what a coding assistant wrote for these prompts, so that every
reader sees the same result with no AI account. Try them with your own assistant
in "Going further".

## P-ESC-1 v1: regression test for an escaped defect

You are a test engineer for the Tinker Supply store. Write one Playwright test that
reproduces incident INC-214 (production/incident-INC-214.json).
- Follow the customers' steps from the incident, using the store's labels and roles.
- Reset the store before the test with POST /api/test/reset.
- Assert the exact value a customer should see, with a comment that names the incident.
- Name the journey and the incident in the title, such as @J6 @INC-214.
- Read lesson KB-007 in kb/entries.json and follow it.
The test must fail on the release with the defect and pass on the fixed release.

## P-JRN-1 v1: test for an uncovered user journey

Write one Playwright test for journey J3 in production/journeys.json, following the
most common event order in production/sessions.jsonl for that journey.
- Check what a customer would notice at each step, with exact values.
- Name the journey in the title, such as @J3.
- Reset the store before the test. Do not use fixed waits.

## P-KB-1 v1: knowledge base entry from an incident

From the incident, the analysis and the new test, draft one entry for kb/entries.json:
what happened, the lesson in one or two sentences a new tester would understand, the
files that carry the lesson and search tags. Leave approvedBy empty: a person fills it in.
