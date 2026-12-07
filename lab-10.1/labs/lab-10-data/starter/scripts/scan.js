// Scans every CSV file in a folder and counts the values that look like personal data.
// Usage: npm run scan            (scans prod-export)
//        npm run scan masked     (scans data/masked)
const fs = require('fs');
const path = require('path');
const { readCsv, luhnOk } = require('../lib/util');
const which = process.argv[2] === 'masked' ? 'data/masked' : 'prod-export';
if (!fs.existsSync(which)) { console.log(`\nThe folder ${which} does not exist yet. Run "npm run mask consistent" first.\n`); process.exit(0); }

// Each detector returns a label when a value looks like personal data. Values in reserved test
// ranges (example.test emails, (000) phones, cards starting 0000, "Customer ..." names) are safe.
const detectors = [
  (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) && !/@example\.test$/i.test(v) && 'email address',
  (v) => /^\(\d{3}\) \d{3}-\d{4}$/.test(v) && !v.startsWith('(000)') && 'phone number',
  (v) => /^\d{13,19}$/.test(v) && luhnOk(v) && !v.startsWith('0000') && 'card number',
  (v) => /^(19|20)\d\d-\d\d-\d\d$/.test(v) && 'full date (birth date)',
];
const columnDetectors = [
  (c, v) => /name/i.test(c) && /^[A-Z][a-z]+ [A-Z][a-z]+/.test(v) && !v.startsWith('Customer ') && 'person name',
  (c, v) => /street|address/i.test(c) && /^\d+ \w/.test(v) && !v.startsWith('1 Test') && 'street address',
  (c, v) => /zip/i.test(c) && /^\d{5}$/.test(v) && 'ZIP code (helps identify a person)',
];

let total = 0, columns = 0;
console.log(`\nScanning ${which.replace('/', '\\')}\\ for personal data\n`);
console.log('File'.padEnd(16) + 'Column'.padEnd(16) + 'Values'.padStart(7) + '   What it looks like');
console.log('-'.repeat(72));
for (const file of fs.readdirSync(which).filter((f) => f.endsWith('.csv')).sort()) {
  const rows = readCsv(path.join(which, file));
  for (const col of Object.keys(rows[0] || {})) {
    const hits = {};
    for (const r of rows) {
      const v = r[col];
      const label = detectors.map((d) => d(v)).find(Boolean) || columnDetectors.map((d) => d(col, v)).find(Boolean);
      if (label) hits[label] = (hits[label] || 0) + 1;
    }
    for (const [label, n] of Object.entries(hits)) {
      console.log(file.padEnd(16) + col.padEnd(16) + String(n).padStart(7) + '   ' + label);
      total += n; columns++;
    }
  }
}
console.log('-'.repeat(72));
console.log(total ? `PERSONAL DATA FOUND: ${total} values in ${columns} columns. Do not use these files as test data.\n`
  : 'No personal data found. Every value is masked or in a reserved test range.\n');
