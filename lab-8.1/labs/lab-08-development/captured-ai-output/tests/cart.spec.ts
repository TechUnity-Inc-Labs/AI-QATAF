import { test, expect, type APIRequestContext } from '@playwright/test';
import { ProductPage } from '../pages/product.page';
import { CartPage } from '../pages/cart.page';

type Product = {
  id: string | number;
  name: string;
  category: string;
  price: number;
  stock: number;
};

const FREE_SHIPPING_THRESHOLD_CENTS = 5000;
const SHIPPING_CENTS = 599;
const MAX_QTY = 10;

const toCents = (amount: number): number => Math.round(amount * 100);
const money = (cents: number): string => '$' + (cents / 100).toFixed(2);
const parseMoney = (text: string): number => Math.round(Number(text.replace(/[^0-9.]/g, '')) * 100);

async function getProducts(request: APIRequestContext): Promise<Product[]> {
  const response = await request.get('/api/products');
  expect(response.ok()).toBeTruthy();
  return (await response.json()) as Product[];
}

// A product priced under $50.00 that is in stock, so one unit gives a small order.
function pickSmallOrder(products: Product[]): { product: Product; qty: number } {
  const product = products.find((p) => p.stock > 0 && toCents(p.price) < FREE_SHIPPING_THRESHOLD_CENTS);
  if (!product) throw new Error('No in-stock product priced under $50.00 in the catalog');
  return { product, qty: 1 };
}

// A product and quantity whose subtotal reaches $50.00 within the quantity limit and stock.
function pickLargeOrder(products: Product[]): { product: Product; qty: number } {
  for (const product of products) {
    if (product.stock <= 0) continue;
    const qty = Math.max(1, Math.ceil(FREE_SHIPPING_THRESHOLD_CENTS / toCents(product.price)));
    if (qty <= Math.min(MAX_QTY, product.stock)) return { product, qty };
  }
  throw new Error('No in-stock product can reach $50.00 within the quantity limit');
}

test.describe('cart pricing', () => {
  test.beforeEach(async ({ page }) => {
    const response = await page.request.post('/api/test/reset');
    expect(response.ok()).toBeTruthy();
  });

  // Scenario: Small orders pay shipping
  test('small orders under $50.00 pay $5.99 shipping', async ({ page }) => {
    const { product, qty } = pickSmallOrder(await getProducts(page.request));
    const productPage = new ProductPage(page);
    const cartPage = new CartPage(page);

    await productPage.goto(product.id);
    await productPage.addToCart(qty);
    await cartPage.goto();

    await expect(cartPage.subtotal).toHaveText(money(toCents(product.price) * qty));
    await expect(cartPage.shipping).toHaveText(money(SHIPPING_CENTS));
  });

  // Scenario: Larger orders ship free
  test('orders of $50.00 or more ship free', async ({ page }) => {
    const { product, qty } = pickLargeOrder(await getProducts(page.request));
    const productPage = new ProductPage(page);
    const cartPage = new CartPage(page);

    await productPage.goto(product.id);
    await productPage.addToCart(qty);
    await cartPage.goto();

    await expect(cartPage.subtotal).toHaveText(money(toCents(product.price) * qty));
    await expect(cartPage.shipping).toHaveText('Free');
  });

  // Scenario: Apply a valid promo code
  test('promo code save10 takes 10% off the subtotal and recalculates the total', async ({ page }) => {
    const { product, qty } = pickSmallOrder(await getProducts(page.request));
    const productPage = new ProductPage(page);
    const cartPage = new CartPage(page);

    await productPage.goto(product.id);
    await productPage.addToCart(qty);
    await cartPage.goto();

    const subtotalCents = toCents(product.price) * qty;
    const discountCents = Math.round(subtotalCents * 0.1);
    const shippingCents = subtotalCents - discountCents >= FREE_SHIPPING_THRESHOLD_CENTS ? 0 : SHIPPING_CENTS;

    await cartPage.applyPromo('SAVE10');

    await expect(cartPage.status).toHaveText('Promo code SAVE10 applied.');
    await expect(cartPage.subtotal).toHaveText(money(subtotalCents));
    await expect(cartPage.discount).toHaveText('-' + money(discountCents));
    await expect(cartPage.shipping).toHaveText(shippingCents === 0 ? 'Free' : money(shippingCents));

    // The tax rule is not part of this feature, so read the tax the page shows and check the total adds up.
    const taxCents = parseMoney(await cartPage.tax.innerText());
    await expect(cartPage.total).toHaveText(money(subtotalCents - discountCents + shippingCents + taxCents));
  });

  // Scenario: Reject an unknown promo code
  test('an unknown promo code is rejected', async ({ page }) => {
    const { product, qty } = pickSmallOrder(await getProducts(page.request));
    const productPage = new ProductPage(page);
    const cartPage = new CartPage(page);

    await productPage.goto(product.id);
    await productPage.addToCart(qty);
    await cartPage.goto();

    await cartPage.applyPromo('FREE100');

    await expect(cartPage.error).toContainText('This promo code is not valid');
    await expect(cartPage.discount).toHaveText('$0.00');
  });

  // Scenario: Remove an item
  test('removing the only item empties the cart and resets the cart count', async ({ page }) => {
    const { product } = pickSmallOrder(await getProducts(page.request));
    const productPage = new ProductPage(page);
    const cartPage = new CartPage(page);

    await productPage.goto(product.id);
    await productPage.addToCart(1);
    await cartPage.goto();
    await expect(cartPage.cartCount).toHaveText('1');

    await cartPage.removeItem(product.name);

    await expect(cartPage.emptyMessage).toBeVisible();
    await expect(cartPage.cartCount).toHaveText('0');
  });
});
