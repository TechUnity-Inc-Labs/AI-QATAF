// Checks that no test row copies a real customer from the production export.
// A row is a leak if it uses a real customer's email, or a real customer's name together with their ZIP code.
// Usage: npm run leakcheck        report only
//        npm run leakcheck fix    also remove the leaking rows from the test set
const { readCsv, readJson, writeJson } = require('../lib/util');
const fix = process.argv[2] === 'fix';
const real = readCsv('prod-export/customers.csv');
const byEmail = new Map(real.map((c) => [c.email.toLowerCase(), c]));
const byNameZip = new Map(real.map((c) => [`${c.full_name.toLowerCase()}|${c.zip}`, c]));
const set = readJson('data/test-set.json', []);
const flagged = [];
for (const row of set) {
  const c = row.customer, why = [];
  const e = byEmail.get(c.email.trim().toLowerCase());
  const n = byNameZip.get(`${c.fullName.trim().toLowerCase()}|${c.zip}`);
  if (e) why.push(`email of real customer ${e.customer_id}`);
  if (n) why.push(`name and ZIP of real customer ${n.customer_id}`);
  if (why.length) flagged.push({ id: row.id, name: c.fullName, why: why.join('; ') });
}
console.log(`\nChecked ${set.length} test rows against the ${real.length} customers in prod-export.`);
flagged.forEach((f) => console.log(`  ${f.id}  ${f.name.padEnd(14)} COPIES A REAL CUSTOMER: ${f.why}`));
let kept = set;
if (flagged.length && fix) {
  kept = set.filter((r) => !flagged.some((f) => f.id === r.id));
  writeJson('data/test-set.json', kept);
  console.log(`REMOVED ${flagged.length} rows. The test set now has ${kept.length} rows and no real customer.\n`);
} else if (flagged.length) {
  console.log(`BLOCKED: ${flagged.length} rows contain a real customer's details. Remove them with: npm run leakcheck fix\n`);
} else {
  console.log('CLEAN: no test row copies a real customer.\n');
}
writeJson('data/leakcheck.json', { checkedAt: new Date().toISOString(), rowsChecked: set.length, flagged, removed: fix ? flagged.length : 0, clean: flagged.length === 0 || fix });
