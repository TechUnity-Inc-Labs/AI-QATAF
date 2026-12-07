// Generates synthetic checkout data. No real customer is involved: names, emails and carts are made up.
// Usage: npm run generate   typical data: random everyday carts and customers (500 rows)
//        npm run edges      every combination of the factors in data-rules.json that the store allows
const { rng, pick, readJson, writeJson } = require('../lib/util');
const { products, priceCart, amountOf, quantityOf, allCarts } = require('../lib/carts');
const rules = readJson('data-rules.json');
const profile = process.argv[2] || 'typical';
const r = rng(rules.seed);
const V = rules.values;
const customer = (name, email, zip) => ({ fullName: V.name[name], email: V.email[email], address: '1 Test Street', zip: V.zip[zip] });

function row(id, source, items, promo, name, email, zip) {
  const code = V.promo[promo];
  const { afterDiscount } = priceCart(items, code);
  return {
    id, source,
    factors: { amount: amountOf(afterDiscount, rules.freeShippingFrom), promo, quantity: quantityOf(items, rules.maxQtyPerItem), zip, name, email },
    items, promo: code, customer: customer(name, email, zip),
  };
}

if (profile === 'typical') {
  // Everyday shoppers: one to three products, one to three of each, the promo code now and then.
  const first = ['Robin', 'Casey', 'Jordan', 'Taylor', 'Morgan', 'Avery', 'Riley', 'Quinn'];
  const last = ['Hale', 'Ward', 'Frost', 'Lane', 'Price', 'Stone', 'Banks', 'Cole'];
  const rows = [];
  for (let i = 1; i <= rules.typicalRows; i++) {
    const n = 1 + Math.floor(r() * 3), chosen = [...products].sort(() => r() - 0.5).slice(0, n);
    const items = chosen.map((p) => ({ productId: p.id, name: p.name, price: p.price, qty: 1 + Math.floor(r() * 3) }));
    const x = row(`T-${String(i).padStart(4, '0')}`, 'typical', items, r() < 0.2 ? 'SAVE10' : 'none', 'plain', 'plain', 'plain');
    const f = pick(r, first), l = pick(r, last);
    x.customer.fullName = `${f} ${l}`; x.customer.email = `${f}.${l}@example.test`.toLowerCase();
    rows.push(x);
  }
  writeJson('data/generated-typical.json', rows);
  const sample = [...rows].sort(() => r() - 0.5).slice(0, rules.sampleSize).sort((a, b) => a.id.localeCompare(b.id));
  writeJson('data/test-set.json', sample);
  const count = (k) => rows.filter((x) => x.factors.amount === k).length;
  console.log(`\nGenerated ${rows.length} typical rows into data\\generated-typical.json (seed ${rules.seed}).`);
  console.log(`Order amounts: ${count('under-50')} under $50, ${count('exactly-50')} exactly $50.00, ${count('over-50')} over $50.`);
  console.log(`Picked a random sample of ${sample.length} rows as the test set (data\\test-set.json).\n`);
} else {
  // Every combination of the six factors. A combination the store cannot produce is skipped:
  // for example, ten of the cheapest product already costs more than $50.00.
  const F = rules.factors, carts = allCarts(rules.maxQtyPerItem);
  const rows = []; let skipped = 0, n = 0;
  for (const amount of F.amount) for (const promo of F.promo) for (const quantity of F.quantity) {
    const fits = carts.filter((c) => amountOf(priceCart(c, V.promo[promo]).afterDiscount, rules.freeShippingFrom) === amount && quantityOf(c, rules.maxQtyPerItem) === quantity);
    for (const zip of F.zip) for (const name of F.name) for (const email of F.email) {
      if (!fits.length) { skipped++; continue; }
      rows.push(row(`E-${String(++n).padStart(4, '0')}`, 'edge', pick(r, fits), promo, name, email, zip));
    }
  }
  writeJson('data/generated-edges.json', rows);
  console.log(`\nGenerated ${rows.length} edge-case rows into data\\generated-edges.json: every combination of the six factors.`);
  console.log(`Skipped ${skipped} combinations the store cannot produce (for example, ten items for exactly $50.00).`);
  console.log('That is too many to run on every build. Next: npm run minimize\n');
}
