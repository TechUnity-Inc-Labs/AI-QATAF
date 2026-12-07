# Prompts used to generate tests/cart-rules.spec.ts

## P-CART-7 v1 (2026-12-04)
You are a test automation engineer. Write Playwright API tests in TypeScript for the
cart pricing rules in requirements/cart-rules.md. The store runs at the base URL in
playwright.config.ts. Reset the store before each test with POST /api/test/reset.

## P-CART-7 v2 (2026-12-05)
Revise tests/cart-rules.spec.ts using the reviewer's findings below.
- Every test must assert the exact values the requirement states, not only that a value exists.
- No fixed waits. No skipped tests. Every test needs at least one assertion.
- Name the requirement each test checks, for example (R2).
- Surviving mutants M02 to M09 show which rules no test checks; add assertions that would fail for each.
