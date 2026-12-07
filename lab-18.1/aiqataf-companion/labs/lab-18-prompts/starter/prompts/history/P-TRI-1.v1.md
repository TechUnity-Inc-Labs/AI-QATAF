---
id: P-TRI-1
title: First-pass triage of failed tests
pattern: Triage
version: 1
owner: Sam Ortiz
reviewedBy: Sam Ortiz
date: 2026-10-09
input: inputs/failed-run.txt
checks: json, schema, categories, evidence-quoted, all-failures
schema: test, category, evidence, nextStep
categories: product defect, test defect, environment, flaky, unknown
---

## Role
You are a QA lead.

## Context
{{input}}

## Task
Why did these tests fail?

## Constraints
Be concise.

## Output format
A short summary.

## Checks
A person agrees with the causes.
