# Tinker Supply demo store

The demo web store used by the AI-QATAF Practitioner Labs. Plain Node.js (version 20 or later): no dependencies, no database, no `npm install` needed.

## Start and stop

```
npm start
```

Open http://localhost:3000. Press Ctrl+C in the terminal to stop. Use another port with `npm start -- --port=3001`.

The store keeps its data in memory. Restarting it, or calling `POST /api/test/reset`, restores the starting data.

## Demo accounts

| Email | Password |
|---|---|
| alex@example.com | Password1! |
| sam@example.com | Password1! |

## Business rules (what the tests check)

- Free shipping when the order total after discount is $50.00 or more; otherwise $5.99.
- Promo code SAVE10 takes 10% off the subtotal, rounded to the cent.
- Sales tax is 8% of the subtotal after discount, rounded to the cent.
- At most 10 of each item, and never more than the stock available. Random Orbit Sander is out of stock.
- Checkout needs a signed-in customer, a full name, a valid email, a street address and a 5-digit ZIP code.

## Switchable defects (for the labs)

Labs turn on deliberate defects so readers can practice finding them:

```
npm start -- --bugs=rename-submit,shipping-threshold
```

| Defect | What changes | Used in |
|---|---|---|
| rename-submit | The checkout button becomes "Save order" and only saves a draft. A self-healing test that clicks it instead of "Place order" passes while no order is placed. | Domain 4 (maintenance) |
| relabel-search | The search box label changes to "Find products". A harmless change a healer should repair. | Domain 4 |
| shipping-threshold | An order of exactly $50.00 is charged shipping. A boundary defect. | Domains 2 and 3 |
| discount-rounding | SAVE10 rounds the discount down to 10 cents. | Domains 2 and 7 |
| slow-search | Search replies take up to 3 seconds. Breaks tests that use fixed waits; well-written tests still pass. | Domains 4 and 6 |
| stale-cart-badge | The cart count in the header does not update after an item is removed. | Domains 7 and 8 |

## API

| Method and path | Purpose |
|---|---|
| GET /api/health | Health check |
| GET /api/products?q=&category= | Search the catalog |
| GET /api/products/{id} | One product |
| GET /api/categories | Category names |
| POST /api/login, POST /api/logout, GET /api/me | Sign in and out (cookie, or `Authorization: Bearer <token>`) |
| GET /api/cart | Cart with prices and totals |
| POST /api/cart/items, PATCH or DELETE /api/cart/items/{id} | Change the cart |
| POST /api/cart/promo | Apply or remove a promo code |
| POST /api/orders, GET /api/orders, GET /api/orders/{id} | Place and list orders |
| POST /api/test/reset | Restore the starting data (test use only) |
