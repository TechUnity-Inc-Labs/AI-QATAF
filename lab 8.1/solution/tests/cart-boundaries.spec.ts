import { test, expect } from '@playwright/test';
import { ProductPage } from '../pages/product.page';
import { CartPage } from '../pages/cart.page';

// Human-written boundary tests. The expected values are written out by hand from the
// business rule, not calculated with the same formula the store uses.
const cases = [
  { title: '$49.99 is one cent short of free shipping', items: [{ id: 'p5', qty: 1 }], subtotal: '$49.99', shipping: '$5.99' },
  { title: 'exactly $50.00 ships free',                  items: [{ id: 'p7', qty: 2 }, { id: 'p8', qty: 4 }], subtotal: '$50.00', shipping: 'Free' },
];

test.describe('free shipping boundary', () => {
  test.beforeEach(async ({ page }) => {
    expect((await page.request.post('/api/test/reset')).ok()).toBeTruthy();
  });

  for (const c of cases) {
    test(c.title, async ({ page }) => {
      const productPage = new ProductPage(page);
      const cartPage = new CartPage(page);
      for (const item of c.items) {
        await productPage.goto(item.id);
        await productPage.addToCart(item.qty);
      }
      await cartPage.goto();
      await expect(cartPage.subtotal).toHaveText(c.subtotal);
      await expect(cartPage.shipping).toHaveText(c.shipping);
    });
  }
});
