import { type Locator, type Page } from '@playwright/test';

export class CartPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly emptyMessage: Locator;
  readonly promoInput: Locator;
  readonly applyPromoButton: Locator;
  readonly subtotal: Locator;
  readonly discount: Locator;
  readonly shipping: Locator;
  readonly tax: Locator;
  readonly total: Locator;
  readonly status: Locator;
  readonly error: Locator;
  readonly cartCount: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Your cart' });
    this.emptyMessage = page.getByText('Your cart is empty.');
    this.promoInput = page.getByLabel('Promo code');
    this.applyPromoButton = page.getByRole('button', { name: 'Apply' });
    this.subtotal = page.locator('[data-field="subtotal"]');
    this.discount = page.locator('[data-field="discount"]');
    this.shipping = page.locator('[data-field="shipping"]');
    this.tax = page.locator('[data-field="tax"]');
    this.total = page.locator('[data-field="total"]');
    this.status = page.getByRole('status');
    this.error = page.getByRole('alert');
    this.cartCount = page.getByLabel('Items in cart');
  }

  async goto(): Promise<void> {
    await this.page.goto('/cart');
    await this.page.locator('body[data-ready="true"]').waitFor();
  }

  removeButton(productName: string): Locator {
    return this.page.getByRole('button', { name: `Remove ${productName}` });
  }

  quantityInput(productName: string): Locator {
    return this.page.getByLabel(`Quantity for ${productName}`);
  }

  async applyPromo(code: string): Promise<void> {
    await this.promoInput.fill(code);
    await this.applyPromoButton.click();
  }

  async removeItem(productName: string): Promise<void> {
    await this.removeButton(productName).click();
  }

  async changeQuantity(productName: string, qty: number): Promise<void> {
    const input = this.quantityInput(productName);
    await input.fill(String(qty));
    await input.press('Enter');
  }
}
