## Constraints
- Use only the labels, buttons, links, headings and data fields in the store facts below. If a name you need is not there, say so instead of guessing.
{{ui}}
- Follow the store rules exactly:
{{rules}}
- Reset the store first with POST /api/test/reset. Never use fixed waits such as waitForTimeout.
- Check the exact values a customer sees: subtotal, shipping and total.

## Output format
One TypeScript file for Playwright Test and nothing else. Name the test "G1 ..." and tag it @P-GEN-1 and with the rule it checks, such as @R1. Add a comment that names the prompt and says a person reviewed it.
