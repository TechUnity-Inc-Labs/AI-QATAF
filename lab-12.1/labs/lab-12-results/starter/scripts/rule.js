// Step 6: change a classifier rule. Usage: npm run rule flaky-needs-signature on   (or off)
const fs = require('fs');
const [name, val] = process.argv.slice(2);
const r = JSON.parse(fs.readFileSync('classifier-rules.json', 'utf8'));
if (name === 'flaky-needs-signature' && (val === 'on' || val === 'off')) r.flakyNeedsSignature = val === 'on';
else { console.error('Usage: npm run rule flaky-needs-signature on   (or off)'); process.exit(1); }
fs.writeFileSync('classifier-rules.json', JSON.stringify(r, null, 2) + '\n');
console.log(`\nRULE: flaky-needs-signature is ${val.toUpperCase()}. ` + (r.flakyNeedsSignature ? 'A failure is labeled flaky only if its error matches a known flaky signature; history alone is not enough.' : 'A test with a flaky history is labeled flaky whatever its error says.') + '\n');
