// A person decides. Scenarios:  npm run approve S1 S2 S3   npm run reject S4
//                   Patches:    npm run approve H-01       npm run reject H-02
const { fs, exists, read, need, log, decisions, saveDecisions, scenarios, requirementIds } = require('../lib/common');
const [action, ...ids] = process.argv.slice(2);
if (!ids.length) { console.error(`Usage: npm run ${action} S1 S2   or   npm run ${action} H-01`); process.exit(1); }
const d = decisions();
for (const raw of ids) {
  const id = raw.toUpperCase();
  if (/^S\d+$/.test(id)) {
    need('specs/orders-plan.md', 'npm run plan');
    const s = scenarios().find((x) => x.id === id);
    if (!s) { console.log(`\nUnknown scenario ${id}. The plan has ${scenarios().map((x) => x.id).join(', ')}.`); continue; }
    if (action === 'approve' && !requirementIds().includes(s.requirement)) {
      console.log(`\nNOT APPROVED: ${id} does not trace to a requirement. Reject it, or ask the product owner to add the requirement first.`);
      log('person', 'approve refused by plan gate', id, 'refused'); continue;
    }
    d[id] = action === 'approve' ? 'approved' : 'rejected'; saveDecisions(d);
    log('person', action, id, d[id]);
    console.log(`\n${action === 'approve' ? 'APPROVED' : 'REJECTED'}: ${id} ${s.title}`);
  } else if (/^H-\d+$/.test(id)) {
    const f = `patches/${id}.json`;
    if (!exists(f)) { console.log(`\nNOT YET: ${f} does not exist. Run npm run heal after a failing test run.`); continue; }
    const p = read(f);
    if (d[id]) { console.log(`\n${id} was already ${d[id]}.`); continue; }
    if (action === 'approve') {
      if (p.gate.result !== 'pass') {
        console.log(`\nNOT APPROVED: ${id} was blocked by the patch gate:`); p.gate.reasons.forEach((r) => console.log(`  - ${r}`));
        console.log(`Reject it: npm run reject ${id}`); log('person', 'approve refused by patch gate', id, 'refused'); continue;
      }
      for (const e of p.edits.filter((x) => !x.denied)) {
        const src = fs.readFileSync(e.file, 'utf8');
        if (!src.includes(e.find)) { console.log(`\nCould not apply ${id}: ${e.file} has changed since the healer read it. Run npm run reset.`); process.exit(1); }
        fs.writeFileSync(e.file, src.replace(e.find, e.replace));
      }
      d[id] = 'approved'; saveDecisions(d); log('person', 'approve and apply', id, 'approved');
      console.log(`\nAPPROVED AND APPLIED: ${id} changed ${p.edits[0].file}. Run npm test to check it.`);
    } else {
      d[id] = 'rejected'; saveDecisions(d); log('person', 'reject', id, 'rejected');
      console.log(`\nREJECTED: ${id}. ${p.edits.length} suggested changes were not made.`);
      if (p.whenStore !== 'normal') console.log('The test was right and the store is wrong. Report a defect: "Checkout button renamed to Save order; no order is created."');
    }
  } else console.log(`\nUnknown ID ${raw}. Use scenario IDs such as S1 or patch IDs such as H-01.`);
}
console.log('');
