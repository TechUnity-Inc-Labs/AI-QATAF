// Data-driven checkout tests: one test for every row in data/test-set.json.
// Each test resets the store, signs in, fills the cart from the row, and checks the result
// against the store's published rules (the "oracle" below), not against the store itself.
import { test, expect } from '@playwright/test';
import * as fs from 'fs';

type Row = {
  id: string; source: string; factors: Record<string, string>;
  items: { productId: string; name: string; price: number; qty: number }[];
  promo: string | null;
  customer: { fullName: string; email: string; address: string; zip: string };
};
const file = 'data/test-set.json';
const rows: Row[] = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];

// The store's rules, written down independently: 10% off with SAVE10, free shipping from $50.00
// after the discount (otherwise $5.99), 8% tax, at most 10 of each item, a 5-digit ZIP code.
const round2 = (n: number) => Math.round(n * 100) / 100;
function expectedTotal(row: Row) {
  const subtotal = round2(row.items.reduce((s, i) => s + round2(i.price * i.qty), 0));
  const discount = row.promo === 'SAVE10' ? round2(subtotal * 0.1) : 0;
  const after = round2(subtotal - discount);
  const shipping = after >= 50 ? 0 : 5.99;
  return { total: round2(after + shipping + round2(after * 0.08)), shipping };
}

if (rows.length === 0) test('test set is empty', () => { throw new Error('No test data yet. Run "npm run generate" first.'); });

for (const row of rows) {
  const f = row.factors;
  test(`${row.id}  ${f.amount}, ${f.quantity}, promo ${f.promo}, zip ${f.zip}, name ${f.name}, email ${f.email}`, async ({ request }) => {
    await request.post('/api/test/reset');
    const login = await request.post('/api/login', { data: { email: 'alex@example.com', password: 'Password1!' } });
    expect(login.ok(), 'sign in as the lab user').toBeTruthy();

    for (const item of row.items) {
      const res = await request.post('/api/cart/items', { data: { productId: item.productId, qty: item.qty } });
      if (item.qty > 10) { expect(res.status(), 'more than 10 of one item must be refused').toBe(400); return; }
      expect(res.status(), `adding ${item.qty} x ${item.name}`).toBe(200);
    }
    if (row.promo) {
      const res = await request.post('/api/cart/promo', { data: { code: row.promo } });
      expect(res.status(), `promo code ${row.promo}`).toBe(row.promo === 'SAVE10' ? 200 : 400);
    }
    const order = await request.post('/api/orders', { data: row.customer });
    if (!/^\d{5}$/.test(row.customer.zip)) { expect(order.status(), 'a ZIP code without 5 digits must be refused').toBe(422); return; }
    expect(order.status(), 'the order should be placed').toBe(201);
    const want = expectedTotal(row);
    const body = await order.json();
    expect(body.total, `order total (shipping should be $${want.shipping.toFixed(2)})`).toBe(want.total);
  });
}
