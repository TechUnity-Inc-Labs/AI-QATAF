# Test automation conventions: Tinker Supply

Give this file to your AI assistant at the start of every session.

## Stack
- TypeScript, Playwright Test (`@playwright/test`). No other test libraries.
- Tests in `tests/`, one spec file per feature, named `<feature>.spec.ts`.
- Page objects in `pages/`, one class per page, named `<Page>Page` in `<page>.page.ts`.

## Page objects
- A page object exposes locators as `readonly` properties and user actions as async methods (`addToCart`, `applyPromo`).
- Page objects never contain assertions. Tests assert.
- The constructor takes a Playwright `Page`. A `goto()` method opens the page and waits until the page is ready (`body[data-ready="true"]`).

## Locators (in this order of preference)
1. `getByRole` with an accessible name.
2. `getByLabel` for form fields.
3. `getByText` for static text.
4. `data-field` attributes for values in the order summary (for example `[data-field="shipping"]`).
- Never use XPath, CSS classes or element positions.

## Tests
- Each test starts from a clean store: call `POST /api/test/reset` in `beforeEach`.
- Use web-first assertions (`await expect(locator).toHaveText(...)`). Never use fixed waits (`waitForTimeout`).
- Test names state the behavior in plain English, lower case.
- Assert exact values for money, for example `'$5.99'`, not just that an element is visible.
