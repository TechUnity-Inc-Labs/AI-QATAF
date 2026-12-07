---
id: P-XXX-1
title: (what the prompt does, in a few words)
pattern: (Test design, Test data, Code generation, Triage, Reporting or your own)
version: 1
owner: (the person who maintains it)
reviewedBy: (the person who reviewed this version)
date: (YYYY-MM-DD)
input: (the file the prompt works on)
grounding: (ui, products, rules: the facts the prompt must use)
checks: (the checks its output must pass)
---

## Role
Who the AI is and who the output is for.

## Context
The input and the facts, as {{input}} and placeholders such as {{rules}}.

## Task
One job, in one or two sentences.

## Constraints
What it must and must not do, including what to do when a fact is missing.

## Output format
The exact shape of the answer, so a script can check it.

## Checks
How a script and a person will check the output before anyone uses it.
