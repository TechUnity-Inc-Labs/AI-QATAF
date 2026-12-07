# Engineer report: night of 2026-12-05

144 test results, 114 passed, 30 failed. 30 failures grouped into 6 problems.

## P-1  FLAKY  (1 failure)

- Branch: main (none (nightly baseline)), machine ci-agent-03
- Owner: Automation team (quarantine)
- Why this label: known flaky signature "net::ERR_ABORTED"; flaked 4 times in 14 nights
- Tests: ui/checkout.spec.ts > a signed-in customer can place an order

```
Error: page.goto: net::ERR_ABORTED at http://127.0.0.1:3011/product?id=p2
Call log:
  - navigating to "http://127.0.0.1:3011/product?id=p2", waiting until "load"
  13 |
```

## P-2  APPLICATION  (1 failure)

- Branch: feature/free-shipping-refactor (Tidy the free-shipping rule, Marco), machine ci-agent-04
- Owner: Developer of the branch
- Why this label: the store returned a wrong value
- Tests: api/cart.spec.ts > ships free at exactly $50.00

```
Error: expect(received).toBe(expected) // Object.is equality
Expected: 0
Received: 5.99
  17 |   const { summary } = await (await request.post('/api/cart/items', { data: { productId: 'p8', qty: 4 } })).json(); // 37.00
```

## P-3  APPLICATION  (1 failure)

- Branch: feature/promo-rounding (Round promo discounts to 10 cents, Priya), machine ci-agent-05
- Owner: Developer of the branch
- Why this label: the store returned a wrong value
- Tests: api/cart.spec.ts > applies SAVE10 with correct rounding

```
Error: expect(received).toBe(expected) // Object.is equality
Expected: 2.5
Received: 2.4
  24 |   const { summary, promo } = await (await request.post('/api/cart/promo', { data: { code: 'save10' } })).json();
```

## P-4  TEST SCRIPT  (2 failures)

- Branch: feature/checkout-drafts (Let customers save an order as a draft, Lena), machine ci-agent-06
- Owner: Test author
- Why this label: the test could not find an element ("waiting for getBy...")
- Tests: ui/checkout.spec.ts > a signed-in customer can place an order; ui/checkout.spec.ts > checkout shows field errors

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Place order' })
  21 |   await page.getByLabel('Street address').fill('1 Main St');
```

## P-5  ENVIRONMENT  (24 failures)

- Branch: release/2.4-prep (none (release candidate check)), machine ci-agent-07
- Owner: Platform team
- Why this label: error says "ECONNREFUSED": the store could not be reached
- Tests: 24 tests, for example api/cart.spec.ts > prices a cart below the free-shipping threshold

```
Error: apiRequestContext.post: connect ECONNREFUSED 127.0.0.1:3019
Call log:
  - → POST http://127.0.0.1:3019/api/test/reset
  2 |
```

## P-6  DATA  (1 failure)

- Branch: data/spring-prices (Spring price update, Sam), machine ci-agent-08
- Owner: Data owner
- Why this label: wrong value, and branch data/spring-prices changed data/seed.json
- Tests: api/cart.spec.ts > ships free at exactly $50.00

```
Error: expect(received).toBe(expected) // Object.is equality
Expected: 50
Received: 50.8
  16 |   await request.post('/api/cart/items', { data: { productId: 'p7', qty: 2 } }); // 13.00
```
