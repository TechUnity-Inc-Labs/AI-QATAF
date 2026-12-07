---
id: P-DAT-1
title: Boundary test data for a rule
pattern: Test data
version: 1
owner: Ken Ito
reviewedBy: Ken Ito
date: 2026-10-05
input: inputs/story-S-31.md
grounding: products, rules
checks: json, products-exist, in-stock, max-qty, totals-match, boundaries
boundary: 50.00
---

## Role
You are a test data engineer.

## Context
{{input}}
{{rules}}

## Task
Create test carts at the free shipping boundary.

## Constraints
Use realistic products.

## Output format
JSON: an array of carts.

## Checks
A person checks the totals.
