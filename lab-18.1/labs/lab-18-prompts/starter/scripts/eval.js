// npm run eval: checks the recorded output of every version of every card and
// saves the scorecard in results/eval.json. Code checks run Playwright, so this takes a minute or two.
const { write, exists, cardIds, versions, versionCard, outputFile, current } = require('../lib/common');
const { check } = require('../lib/checks');
if (!exists('context/store-ui.json')) { console.log('\nRun npm run context first.\n'); process.exit(0); }
console.log('\nEVALUATING every version of every card. Code checks run Playwright, so wait a minute or two...\n');
const rows = [];
for (const id of cardIds()) for (const v of versions(id)) {
  const card = versionCard(id, v); const res = check(card, outputFile(id, v));
  const row = { id, version: v, current: v === current(id).meta.version, pattern: card.meta.pattern, passed: res.filter((r) => r.ok).length, checks: res.length, failed: res.filter((r) => !r.ok).map((r) => r.name) };
  rows.push(row);
  console.log(`  ${(id + ' v' + v).padEnd(11)} ${row.current ? 'current' : 'old    '}  ${String(row.passed).padStart(2)} of ${row.checks} checks  ${row.failed.length ? 'failed: ' + row.failed.join(', ') : 'all passed'}`);
}
const sum = (f) => rows.filter(f).reduce((a, r) => [a[0] + r.passed, a[1] + r.checks], [0, 0]);
const [o1, o2] = sum((r) => r.version === 1); const [c1, c2] = sum((r) => r.current);
const ready = rows.filter((r) => r.current && r.passed === r.checks).length;
write('results/eval.json', { date: new Date().toISOString().slice(0, 10), rows, version1: { passed: o1, checks: o2 }, current: { passed: c1, checks: c2 } });
console.log(`\nVersion 1 prompts: ${o1} of ${o2} checks passed (${Math.round((100 * o1) / o2)}%).`);
console.log(`Current prompts:   ${c1} of ${c2} checks passed (${Math.round((100 * c1) / c2)}%). ${ready} of ${cardIds().length} cards ready to share.`);
console.log('Saved in results/eval.json.\n');
