PRODUCTION SIGNALS FOR LAB 17.1 (ILLUSTRATIVE DATA)

These files imitate what a team receives from production. They were written for this
lab: the sessions, ticket counts and dates are illustrative, not real customer data.

incident-INC-214.json  The escaped defect: what customers reported and when.
sessions.jsonl         1,244 anonymized store sessions, one per line: the pages and actions
                       in order, the time and the release the customer used.
journeys.json          The team's named user journeys. Each has a pattern that matches
                       the events of a session (a regular expression over the event list).

Event names: home, search, search-empty (a search with no results), category, product,
product-oos (an out-of-stock product), add, cart, remove, promo, login, checkout, order.
