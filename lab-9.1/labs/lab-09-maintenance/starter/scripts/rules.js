// Changes healing-rules.json safely.  npm run mode report   |   npm run protect checkout.placeOrder
const fs = require('fs');
const [what, value] = process.argv.slice(2);
const rules = JSON.parse(fs.readFileSync('healing-rules.json', 'utf8'));
if (what === 'mode') {
  if (!['off', 'report', 'auto'].includes(value)) { console.log('Use one of: off, report, auto. For example: npm run mode report'); process.exit(1); }
  rules.mode = value;
} else if (what === 'protect') {
  const keys = Object.keys(JSON.parse(fs.readFileSync('heal/fingerprints.json', 'utf8'))).filter((k) => !k.startsWith('_'));
  if (!keys.includes(value)) { console.log(`Unknown element "${value}". Known elements: ${keys.join(', ')}`); process.exit(1); }
  if (!rules.critical.includes(value)) rules.critical.push(value);
}
fs.writeFileSync('healing-rules.json', JSON.stringify(rules, null, 2) + '\n');
console.log('healing-rules.json now says:\n' + JSON.stringify(rules, null, 2));
