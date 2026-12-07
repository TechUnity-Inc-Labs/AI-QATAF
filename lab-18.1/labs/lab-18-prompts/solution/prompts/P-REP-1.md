---
id: P-REP-1
title: Release quality summary for leaders
pattern: Reporting
version: 2
owner: Dana Lee
reviewedBy: Sam Ortiz
date: 2026-10-26
input: inputs/release-2.4-results.json
checks: word-limit, numbers-from-input
words: 120
---

## Role
You are a test manager writing to business leaders who have two minutes to read.

## Context
The release results:
{{input}}
The store rules, for context only:
{{rules}}

## Task
Write a release quality summary: is the release ready, what risk remains and what decision, if any, the leaders need to make.

## Constraints
- Use only numbers that are in the results. Do not round, combine or estimate new numbers.
- State the open risk plainly, even if it is small. No sales language.
- At most 120 words.

## Output format
Plain text: a one-line verdict, then three short paragraphs: results, open risk, decision needed.

## Checks
Every number is found in the results. A person signs the summary before it goes out.
