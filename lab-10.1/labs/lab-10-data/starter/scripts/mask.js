// Masks the production export into data/masked.
// Usage: npm run mask naive        (replaces each value with a random fake, one value at a time)
//        npm run mask consistent   (the same real value always becomes the same fake value)
const fs = require('fs');
const crypto = require('crypto');
const { readCsv, writeCsv, writeJson } = require('../lib/util');
const mode = process.argv[2];
if (!['naive', 'consistent'].includes(mode)) { console.log('\nUsage: npm run mask naive   or   npm run mask consistent\n'); process.exit(1); }

// In consistent mode a secret key turns each real value into a repeatable token (an HMAC).
// The key stays on this computer (data/.mask-key) and is never written into the test data.
fs.mkdirSync('data/masked', { recursive: true });
const keyFile = 'data/.mask-key';
if (!fs.existsSync(keyFile)) fs.writeFileSync(keyFile, crypto.randomBytes(32).toString('hex'));
const key = fs.readFileSync(keyFile, 'utf8');
const token = (kind, value) => mode === 'consistent'
  ? crypto.createHmac('sha256', key).update(kind + ':' + value).digest('hex')
  : crypto.randomBytes(32).toString('hex');
const digits = (hex, n) => BigInt('0x' + hex.slice(0, 15)).toString().slice(-n).padStart(n, '0');

const rules = {
  full_name: (v) => 'Customer ' + token('name', v).slice(0, 6).toUpperCase(),
  ship_name: (v) => 'Customer ' + token('name', v).slice(0, 6).toUpperCase(),
  email: (v) => 'cust-' + token('email', v).slice(0, 8) + '@example.test',
  customer_email: (v) => 'cust-' + token('email', v).slice(0, 8) + '@example.test',
  phone: (v) => '(000) 555-' + digits(token('phone', v), 4),
  date_of_birth: (v) => v.slice(0, 4),            // keep the year only
  street: () => '1 Test Street',
  zip: (v) => v.slice(0, 3) + 'XX',                // keep the first three digits only
  ship_zip: (v) => v.slice(0, 3) + 'XX',
  card_number: (v) => '000000000000' + v.slice(-4), // keep the last four digits only
};
for (const file of ['customers.csv', 'orders.csv']) {
  const rows = readCsv('prod-export/' + file).map((r) => Object.fromEntries(Object.entries(r).map(([c, v]) => [c, rules[c] ? rules[c](v) : v])));
  writeCsv('data/masked/' + file, rows);
}
writeJson('data/mask-info.json', { mode, maskedAt: new Date().toISOString(), rules: Object.keys(rules) });
console.log(`\nMasked prod-export into data\\masked using ${mode.toUpperCase()} masking.`);
console.log('Next: npm run links   (are the orders still connected to their customers?)\n');
