// Step 4: plan gate. Every scenario must trace to a requirement in requirements/orders.md.
const { need, log, scenarios, requirementIds, pad } = require('../lib/common');
need('specs/orders-plan.md', 'npm run plan');
const ids = requirementIds(); let flagged = 0;
console.log(`\nPLAN GATE: every scenario must trace to a requirement (${ids.join(', ')})\n`);
for (const s of scenarios()) {
  const ok = ids.includes(s.requirement);
  if (!ok) flagged++;
  console.log(`  ${s.id}  ${pad(s.title, 46)} ${ok ? 'PASS  ' + s.requirement : 'FLAG  no requirement'}`);
  log('gate', 'plan gate', s.id, ok ? 'pass' : 'flag: no requirement');
}
console.log(flagged
  ? `\n${flagged} scenario flagged. A person decides: npm run approve S1 S2 S3 and npm run reject S4\n`
  : '\nAll scenarios pass the gate. A person still decides: npm run approve ...\n');
