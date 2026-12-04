You are a senior test automation engineer. Follow the conventions in
conventions.md exactly.

Attached are:
- conventions.md: our framework rules
- cart.feature: approved test scenarios
- product.html, cart.html and app.js: the source of the Tinker Supply
  product and cart pages (app.js builds the page content at run time)

Task:
1. Generate page objects for the product page and the cart page in pages/.
2. Generate tests/cart.spec.ts covering every scenario in cart.feature.
   Use the product catalog through the API (GET /api/products) or the
   product page to choose suitable products and quantities.
3. Return complete files only, with a one-line comment above each test
   naming the scenario it covers.
