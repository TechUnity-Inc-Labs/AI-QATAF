# Nightly quality summary: 2026-12-05

- **Pass rate:** 79.2% (114 of 144 test results). The 30 failures are 6 problems.
- **Product defects:** 2 product defects, on feature/free-shipping-refactor, feature/promo-rounding. 2 more failures on feature/checkout-drafts need a person to decide: test or product?
- **Do not merge yet:** feature/free-shipping-refactor, feature/promo-rounding, feature/checkout-drafts, data/spring-prices. (data/spring-prices: the change is a data change; the tests must be updated first.)
- **Not product problems:** 24 failures from one test machine that could not reach the store (release/2.4-prep was not really tested; rerun it), and 1 flaky failure.
- **Trend:** checkout is not stable: its main test failed at random 4 times in the last 8 nights. Fix it this sprint.
