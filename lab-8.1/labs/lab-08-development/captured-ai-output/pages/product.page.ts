import { type Locator, type Page } from '@playwright/test';

export class ProductPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly quantityInput: Locator;
  readonly addToCartButton: Locator;
  readonly status: Locator;
  readonly error: Locator;
  readonly cartCount: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { level: 1 });
    this.quantityInput = page.getByLabel('Quantity', { exact: true });
    this.addToCartButton = page.getByRole('button', { name: 'Add to cart' });
    this.status = page.getByRole('status');
    this.error = page.getByRole('alert');
    this.cartCount = page.getByLabel('Items in cart');
  }

  async goto(productId: string | number): Promise<void> {
    await this.page.goto(`/product?id=${encodeURIComponent(String(productId))}`);
    await this.page.locator('body[data-ready="true"]').waitFor();
  }

  async addToCart(qty = 1): Promise<void> {
    await this.quantityInput.fill(String(qty));
    await this.addToCartButton.click();
    // Wait for the confirmation message so the cart is updated before the caller moves on.
    await this.status.getByText(/^Added .+ to your cart\.$/).waitFor();
  }
}
