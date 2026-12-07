// Step 4: explain one mutant: what changed, which requirement it breaks and which tests could catch it.
const { read, need, tests, TEST_FILE } = require('../lib/common');
need('results/mutation.json', 'npm run mutate');
const id = String(process.argv[2] || '').toUpperCase();
const m = read('governance/mutants.json').mutants.find((x) => x.id === id);
if (!m) { console.log('\nUsage: npm run explain M03   (mutant IDs M01 to M10)\n'); process.exit(1); }
const r = read('results/mutation.json').results.find((x) => x.id === id) || {};
const req = (require('fs').readFileSync('requirements/cart-rules.md', 'utf8').match(new RegExp(`^- ${m.requirement}: (.*)$`, 'm')) || [])[1];
console.log(`\nMUTANT ${m.id}: ${m.what}`);
console.log(`Requirement ${m.requirement}: ${req}`);
console.log(`\nThe change, in a copy of demo-store/server.js:\n  - ${m.find}\n  + ${m.replace}`);
console.log(`\nResult: ${r.status || 'not run'}${r.killedBy && r.killedBy.length ? ' by ' + r.killedBy.join(', ') : ''}`);
const named = tests().filter((t) => t.title.includes(m.requirement));
if (r.status === 'KILLED') console.log('A test failed when this rule changed, so the suite checks it.\n');
else if (r.status === 'EQUIVALENT') console.log('A person marked this mutant equivalent: it changes the code but not the behavior.\n');
else {
  console.log(named.length ? `Tests that name ${m.requirement}: ${named.map((t) => t.title.split(' ')[0]).join(', ')}. They ran, but none failed: their assertions do not pin down this rule.`
    : `No test in ${TEST_FILE} names ${m.requirement}. Tests may run this code, but none asserts what ${m.requirement} requires.`);
  console.log('Either add an assertion that would fail for this change, or, if the change cannot alter any result, a person may mark it equivalent.\n');
}
