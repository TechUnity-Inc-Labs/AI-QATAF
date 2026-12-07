// npm run draft INC-214   adds the AI's regression test for the incident to tests/
// npm run draft J3        adds the AI's test for journey J3 to tests/
const { fs } = require('../lib/common');
const what = process.argv[2];
const map = { 'INC-214': ['ai/test-INC-214.spec.ts', 'tests/inc-214.spec.ts'], J3: ['ai/test-J3.spec.ts', 'tests/j3-guest-checkout.spec.ts'] };
if (!map[what]) { console.log('\nType npm run draft INC-214 or npm run draft J3\n'); process.exit(0); }
const [from, to] = map[what];
fs.copyFileSync(from, to);
const src = fs.readFileSync(to, 'utf8');
const title = src.match(/test\('([^']*)'/)[1];
const n = (src.match(/expect\(/g) || []).length;
console.log(`\nAI DRAFT: ${to}, from ${from}`);
console.log(`  Test:       ${title}`);
console.log(`  Assertions: ${n} (exact values, no fixed waits)`);
console.log(`  Header:     ${src.split('\n')[1].replace('// ', '')}`);
console.log(`\nOpen ${to.replace('/', '\\')} and read it before you run it. ${what === 'J3' ? 'Next: npm test' : 'Next: npm run reproduce'}\n`);
