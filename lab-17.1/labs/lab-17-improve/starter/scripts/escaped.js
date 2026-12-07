// npm run escaped: runs the release suite against release 2.3, with the INC-214 defect switched on.
const { runTests, fs } = require('../lib/common');
const files = fs.readdirSync('tests').filter((f) => f.endsWith('.spec.ts')).map((f) => 'tests/' + f);
console.log('\nStarting the store as release 2.3, with the INC-214 defect (stale-cart-badge) switched on, then running the release suite...\n');
const r = runTests(files, 'stale-cart-badge', 'escaped');
console.log(`\nRESULT on release 2.3: ${r.passed} passed, ${r.failed.length} failed.`);
console.log(r.failed.length ? 'The suite now sees the defect.\n' : 'Every test passed on the release that had the defect: the suite cannot see INC-214.\nNext: npm run analyze\n');
