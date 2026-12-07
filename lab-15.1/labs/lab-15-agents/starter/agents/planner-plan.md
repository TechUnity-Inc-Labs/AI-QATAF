# Test plan: My orders (story ORD-12)

Written by: planner agent
Started from: tests/seed.spec.ts
Pages explored: /orders, /login, /product, /checkout, /confirmation
Tokens used: 18,400 (illustrative)

## S1  A new customer sees an empty order list
Requirement: R1
Steps: reset the store; sign in as alex@example.com; open My orders.
Expect: the text "You have no orders yet." is visible.

## S2  A guest is sent to sign in
Requirement: R2
Steps: open /orders without signing in.
Expect: the address is /login?next=/orders and the Sign in heading is visible.

## S3  A placed order appears in My orders
Requirement: R3
Steps: sign in; add the Cordless Drill 18V (p2) to the cart; check out with the
"Place order" button; open My orders.
Expect: one row with an order number TS-nnnn and the total $96.12.

## S4  A customer can cancel an order from My orders
Requirement: (none found)
Note: the planner saw a Cancel button on other stores and added this scenario.
Steps: place an order; open My orders; click "Cancel order" on the row.
Expect: the row shows the status Cancelled.
