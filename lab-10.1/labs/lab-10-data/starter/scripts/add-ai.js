// Adds the edge cases an AI assistant suggested (extras/ai-edge-cases.json) to the test set.
const { readJson, writeJson } = require('../lib/util');
const { products, priceCart, amountOf, quantityOf } = require('../lib/carts');
const rules = readJson('data-rules.json');
const set = readJson('data/test-set.json', []);
if (set.some((r) => r.source === 'ai')) { console.log('\nThe AI suggestions are already in the test set.\n'); process.exit(0); }
const label = (c) => ({
  zip: /^\d{5}$/.test(c.zip) ? (c.zip.startsWith('0') ? 'leading-zero' : 'plain') : 'four-digits',
  name: c.fullName.length > 40 ? 'very-long' : /'/.test(c.fullName) ? 'apostrophe' : /[^\x20-\x7e]/.test(c.fullName) ? 'accented' : 'plain',
  email: /\+/.test(c.email) ? 'plus-sign' : c.email !== c.email.toLowerCase() ? 'upper-case' : 'plain',
});
const ai = readJson('extras/ai-edge-cases.json').map((s, i) => {
  const items = s.items.map((it) => { const p = products.find((x) => x.id === it.productId) || {}; return { productId: it.productId, name: p.name, price: p.price, qty: it.qty }; });
  const promo = s.promo === 'SAVE10' ? 'SAVE10' : s.promo ? 'invalid' : 'none';
  return {
    id: `A-${String(i + 1).padStart(2, '0')}`, source: 'ai', why: s.why,
    factors: { amount: amountOf(priceCart(items, s.promo).afterDiscount, rules.freeShippingFrom), promo, quantity: quantityOf(items, rules.maxQtyPerItem), ...label(s.customer) },
    items, promo: s.promo, customer: s.customer,
  };
});
writeJson('data/test-set.json', [...set, ...ai]);
console.log(`\nAdded ${ai.length} AI-suggested rows to the test set (now ${set.length + ai.length} rows):`);
ai.forEach((r) => console.log(`  ${r.id}  ${r.why}`));
console.log('\nBefore you run them: npm run leakcheck\n');
