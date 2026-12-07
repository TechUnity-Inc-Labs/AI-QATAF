---
id: P-DES-1
title: Test conditions from a user story
pattern: Test design
version: 2
owner: Dana Lee
reviewedBy: Dana Lee
date: 2026-10-19
input: inputs/story-S-31.md
grounding: rules
checks: json, schema, covers-criteria
schema: id, condition, technique, priority, covers
---

## Role
You are a senior test analyst for the Tinker Supply online store. You design tests from stories before any code exists.

## Context
The story and its acceptance criteria:
{{input}}
The store rules that apply:
{{rules}}

## Task
List the test conditions for this story. Use boundary value analysis for every amount and equivalence partitioning for every other input. Include at least one condition where two rules meet.

## Constraints
- Cover every acceptance criterion at least once, and name the ones each condition covers.
- Use only amounts and rules from the context. If a rule you need is missing, add a condition with priority "question" instead of guessing.
- One behavior per condition. No test steps or code yet.

## Output format
JSON only: an array of objects with the fields id (TC-01, TC-02 ...), condition, technique, priority (high, medium, low or question) and covers (an array of AC ids).

## Checks
The JSON parses and has the five fields. Every AC is covered. A person reads each condition against the story.
