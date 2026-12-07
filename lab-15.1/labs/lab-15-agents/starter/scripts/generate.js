// Step 6: the generator agent writes tests for the approved scenarios only.
const { fs, read, need, log, decisions, scenarios, pad } = require('../lib/common');
need('specs/orders-plan.md', 'npm run plan');
const d = decisions(); const all = scenarios();
const open = all.filter((s) => !d[s.id]);
if (open.length) { console.log(`\nNOT YET: a person has not decided on ${open.map((s) => s.id).join(', ')}. Approve or reject every scenario first.\n`); process.exit(1); }
const g = read('agents/generator-output.json');
const approved = all.filter((s) => d[s.id] === 'approved');
fs.writeFileSync(g.file, g.header + approved.map((s) => g.tests[s.id]).join(''));
log('generator', 'write', g.file, 'allowed (may write tests/)', g.tokens);
console.log(`\nGENERATOR: wrote ${g.file} with ${approved.length} tests\n`);
for (const s of all) console.log(`  ${s.id}  ${pad(s.title, 46)} ${d[s.id] === 'approved' ? 'test written' : 'skipped (rejected by a person)'}`);
console.log('\nNext: npm test\n');
