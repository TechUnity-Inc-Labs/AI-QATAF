// npm run evidence: show what is in the three evidence files
const { readCsv } = require('./lib');
const tests = readCsv('data/manual-tests.csv');
const defects = readCsv('data/defects.csv');
const changes = readCsv('data/changes.csv');
const minutes = tests.reduce((s, t) => s + t.runs_per_release * t.minutes, 0);
console.log('\nEVIDENCE FOR THE TINKER SUPPLY AUTOMATION STRATEGY\n');
console.log(`data/manual-tests.csv  ${tests.length} manual tests, ${minutes} minutes of manual testing in every release`);
console.log(`data/defects.csv       ${defects.reduce((s, d) => s + d.defects_last_12_months, 0)} defects in the last 12 months, ${defects.reduce((s, d) => s + d.escaped_to_customers, 0)} of them reached customers`);
console.log(`data/changes.csv       ${changes.reduce((s, c) => s + c.code_changes_last_90_days, 0)} code changes in the last 90 days\n`);
const pad = (s, n) => String(s).padEnd(n);
console.log(pad('Area', 10) + pad('Tests', 7) + pad('Defects', 9) + pad('Escaped', 9) + 'Changes');
for (const d of defects) {
  const c = changes.find((x) => x.area === d.area) || { code_changes_last_90_days: 0 };
  console.log(pad(d.area, 10) + pad(tests.filter((t) => t.area === d.area).length, 7) + pad(d.defects_last_12_months, 9) + pad(d.escaped_to_customers, 9) + c.code_changes_last_90_days);
}
console.log('\nNext: type  npm run score');
