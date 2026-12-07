// Step 3: the planner agent explores the store and writes a test plan to specs/.
const { fs, need, log, scenarios, read, pad } = require('../lib/common');
need('agents/planner-plan.md', 'the lab setup (the agents folder is missing)');
const perm = read('team/permissions.json').planner;
fs.copyFileSync('agents/planner-plan.md', 'specs/orders-plan.md');
log('planner', 'explore store from seed test', 'tests/seed.spec.ts', 'done', 18400);
log('planner', 'write', 'specs/orders-plan.md', `allowed (may write ${perm.write.join(', ')})`);
console.log('\nPLANNER: explored the store from tests/seed.spec.ts and wrote specs/orders-plan.md\n');
for (const s of scenarios()) console.log(`  ${s.id}  ${pad(s.title, 46)} Requirement: ${s.requirement}`);
console.log(`\n${scenarios().length} scenarios. Nothing is approved yet. Next: npm run check-plan\n`);
