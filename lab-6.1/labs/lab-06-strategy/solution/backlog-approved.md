# Tinker Supply automation backlog

Approved by Example Reviewer on 12/4/2026.

Weights: repetition 20, risk 60, stability 20.

| Rank | Test | Score | Decision | Why |
|---|---|---|---|---|
| 1 | MT-08 Free shipping at exactly $50.00 | 88 | Automate now | High value, pays back in 4 releases. |
| 2 | MT-09 Shipping of $5.99 below $50.00 | 86 | Automate now | High value, pays back in 5 releases. |
| 3 | MT-12 Check out as a signed-in user | 86 | Automate at the API level now, UI later (team decision) | Checkout is being redesigned next quarter. UI tests written now would break; API tests will survive the redesign. |
| 4 | MT-05 Add one item to the cart | 78 | Automate now | High value, pays back in 6 releases. |
| 5 | MT-10 Apply the SAVE10 promo code | 74 | Automate now (team decision) | Marketing will launch three new promo codes in March. Discount bugs cost money directly. |
| 6 | MT-06 Change the quantity of a cart item | 69 | Automate now | High value, pays back in 6 releases. |
| 7 | MT-18 Cannot add more than the stock available | 61 | Automate later | Lower value now; pays back in 9 releases. |
| 8 | MT-13 Order confirmation page shows the order number | 60 | Keep manual | Takes 120 releases to pay back; the area changes often (22 changes in 90 days). |
| 9 | MT-17 Cannot buy an out-of-stock product | 60 | Automate now | High value, pays back in 7 releases. |
| 10 | MT-07 Remove an item and check the cart badge | 59 | Automate later | Lower value now; pays back in 15 releases. |
| 11 | MT-14 Sign in with a valid account | 54 | Automate later | Lower value now; pays back in 6 releases. |
| 12 | MT-15 Sign in with a wrong password | 51 | Automate later | Lower value now; pays back in 6 releases. |
| 13 | MT-11 Reject an unknown promo code | 50 | Automate later | Lower value now; pays back in 9 releases. |
| 14 | MT-04 Open a product page and check price and stock | 40 | Automate later | Lower value now; pays back in 9 releases. |
| 15 | MT-16 View past orders | 39 | Automate later | Lower value now; pays back in 20 releases. |
| 16 | MT-02 Search for a product by name | 37 | Automate at the API level | Pays back slowly as a screen test; the area changes often (19 changes in 90 days). Test below the screen. |
| 17 | MT-01 Browse the home page and see all 10 products | 28 | Automate later | Lower value now; pays back in 24 releases. |
| 18 | MT-03 Filter products by category | 26 | Keep manual | Upkeep (12 min a release) would cost more than the 12 min it saves. |
| 19 | MT-19 Page layout looks right on a phone | 18 | Keep manual (team decision) | Layout is judged by a person on real phones. A screenshot test would fail on every redesign. |
| 20 | MT-20 New product photo looks sharp | 5 | Keep manual | Upkeep (48 min a release) would cost more than the 16 min it saves. |
