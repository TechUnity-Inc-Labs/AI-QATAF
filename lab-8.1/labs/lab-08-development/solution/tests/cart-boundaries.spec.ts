import { test, expect } from '@playwright/test';
import { ProductPage } from '../pages/product.page';
import { CartPage } from '../pages/cart.page';

// Boundary tests written by a person, not by the AI.
// The rule: shipping is free when the order is $50.00 or more; otherwise it costs $5.99.
// We test both sides of the $50.00 line. The expected results are typed in by hand.
const cases = [
  {
    title: '$49.99 is one cent short of free shipping',
    items: [{ id: 'p5', qty: 1 }],                       // 1 Laser Distance Meter at $49.99
    subtotal: '$49.99',
    shipping: '$5.99',
  },
  {
    title: 'exactly $50.00 ships free',
    items: [{ id: 'p7', qty: 2 }, { id: 'p8', qty: 4 }], // 2 Safety Glasses + 4 Work Gloves = $50.00
    subtotal: '$50.00',
    shipping: 'Free',
  },
];

test.describe('free shipping boundary', () => {
  // Start every test from an empty cart.
  test.beforeEach(async ({ page }) => {
    expect((await page.request.post('/api/test/reset')).ok()).toBeTruthy();
  });

  for (const c of cases) {
    test(c.title, async ({ page }) => {
      const productPage = new ProductPage(page);
      const cartPage = new CartPage(page);
      // Add each item to the cart, the same way a shopper would.
      for (const item of c.items) {
        await productPage.goto(item.id);
        await productPage.addToCart(item.qty);
      }
      // Open the cart and check the two numbers that matter.
      await cartPage.goto();
      await expect(cartPage.subtotal).toHaveText(c.subtotal);
      await expect(cartPage.shipping).toHaveText(c.shipping);
    });
  }
});
