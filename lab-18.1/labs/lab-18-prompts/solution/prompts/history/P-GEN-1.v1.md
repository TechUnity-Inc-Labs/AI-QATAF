---
id: P-GEN-1
title: Playwright test from a test condition
pattern: Code generation
version: 1
owner: Sam Ortiz
reviewedBy: Sam Ortiz
date: 2026-10-07
input: inputs/tc-02.md
grounding: ui, rules
checks: grounded-ui, no-fixed-waits, runs-green, catches-defect
defect: shipping-threshold
---

## Role
You are a test automation engineer for the Tinker Supply store.

## Context
{{input}}

## Task
Write a Playwright test for this test condition, using the test data.

## Checks
The test passes on the store, and fails when the shipping-threshold defect is switched on.
