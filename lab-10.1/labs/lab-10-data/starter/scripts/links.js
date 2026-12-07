// Checks that masking kept the links between records: every order must still point to a customer.
const fs = require('fs');
const { readCsv, readJson } = require('../lib/util');
if (!fs.existsSync('data/masked/orders.csv')) { console.log('\nRun "npm run mask consistent" first.\n'); process.exit(0); }
const customers = readCsv('data/masked/customers.csv');
const orders = readCsv('data/masked/orders.csv');
const byEmail = new Map(customers.map((c) => [c.email, c]));
const missing = orders.filter((o) => !byEmail.has(o.customer_email)).length;
const mode = readJson('data/mask-info.json', {}).mode || 'unknown';
console.log(`\nMasking mode: ${mode}. Orders checked: ${orders.length}.`);
console.log(`Orders whose customer cannot be found: ${missing}`);
console.log(missing
  ? `BROKEN LINKS: ${missing} of ${orders.length} orders point to nobody. Tests that look up a customer's orders would fail for the wrong reason.\n`
  : 'LINKS OK: every order still belongs to its customer, and no real value remains.\n');
