// Builds every small cart (one or two products) the store sells, works out what it costs and
// sorts it by the factors in data-rules.json. Prices come from the store's own product list.
const path = require('path');
const fs = require('fs');
const seed = JSON.parse(fs.readFileSync(path.join(__dirname, '../../../../demo-store/data/seed.json'), 'utf8'));
const products = seed.products.filter((p) => p.stock > 0);

// Money in whole cents, so that "exactly $50.00" really is exact.
function priceCart(items, promoCode) {
  const sub = items.reduce((s, i) => s + Math.round(i.price * 100) * i.qty, 0);
  const disc = promoCode === 'SAVE10' ? Math.round(sub * 0.1) : 0;
  return { subtotal: sub / 100, afterDiscount: (sub - disc) / 100 };
}
const amountOf = (after, limit) => (after < limit ? 'under-50' : after === limit ? 'exactly-50' : 'over-50');
function quantityOf(items, max) {
  const top = Math.max(...items.map((i) => i.qty));
  return top > max ? 'over-max-11' : top === max ? 'max-10' : top > 1 ? 'several' : 'one-each';
}
function allCarts(max) {
  const carts = [];
  const line = (p, qty) => ({ productId: p.id, name: p.name, price: p.price, qty });
  for (let a = 0; a < products.length; a++) {
    for (let qa = 1; qa <= max + 1; qa++) {
      if (qa <= products[a].stock || qa === max + 1) carts.push([line(products[a], qa)]);
      for (let b = a + 1; b < products.length; b++)
        for (let qb = 1; qb <= max; qb++)
          if (qa <= Math.min(products[a].stock, max) && qb <= products[b].stock) carts.push([line(products[a], qa), line(products[b], qb)]);
    }
  }
  return carts;
}
module.exports = { products, priceCart, amountOf, quantityOf, allCarts };
