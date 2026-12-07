// Steps 5 and 7: shadow mode. For each change, the FULL suite runs (it still decides),
// and the selector's choice is recorded next to it, so you can see what selection alone would have caught.
const fs = require('fs');
const S = require('../lib/store');
const { select } = require('../lib/select');
const ids = process.argv[2] ? [process.argv[2]] : fs.readdirSync('changes').filter((f) => /^c\d+\.json$/.test(f)).map((f) => f.slice(0, -5)).sort();
const LOG = 'results/shadow-log.json';
if (!fs.existsSync('results/timings.json')) { console.error('No test timings yet. Run npm run full first (step 2).'); process.exit(1); }
// Test time comes from the clean run in step 2: a failing test waits for its timeout, which would distort the comparison.
const T = JSON.parse(fs.readFileSync('results/timings.json', 'utf8'));
const FULL_MS = Object.values(T).reduce((a, b) => a + b, 0);
(async () => {
  const log = fs.existsSync(LOG) ? JSON.parse(fs.readFileSync(LOG, 'utf8')) : {};
  console.log(`\nShadow mode: ${ids.length} change${ids.length > 1 ? 's' : ''}. Each one runs the full suite on its own copy of the store (about a minute each).\n`);
  console.log('  ' + 'Change'.padEnd(47) + '  ' + 'Tests' + '  ' + 'Test time'.padEnd(14) + '  ' + 'Full suite' + '  ' + 'Selection');
  for (const id of ids) {
    const c = S.readChange(id);
    const s = select(c);
    S.freshCopy(); S.applyChange(c);
    const store = await S.start();
    let r;
    try { r = await S.runSuite(`http://127.0.0.1:${S.PORT}`, `results/shadow-${id}.json`); } finally { store.kill(); }
    const failed = r.tests.filter((t) => !t.ok).map((t) => t.id);
    const caught = failed.filter((t) => s.tests.includes(t));
    const missed = failed.filter((t) => !s.tests.includes(t));
    const selMs = s.tests.reduce((a, t) => a + (T[t] || 0), 0);
    log[id] = { change: c.title, file: c.file, selected: s.tests.length, selectedMs: selMs, fullMs: FULL_MS, fullFailed: failed, caught, missed, rule: s.rule || null };
    const verdict = !failed.length ? 'nothing to catch' : missed.length ? `MISSED ${missed.length} of ${failed.length}` : `caught ${caught.length} of ${failed.length}`;
    console.log(`  ${id}  ${c.title.padEnd(43)}  ${String(s.tests.length).padStart(2)}/24  ${(S.sec(selMs) + ' of ' + S.sec(FULL_MS)).padEnd(14)}  ${String(failed.length).padStart(2)} failed  -> ${verdict}`);
    for (const m of missed) console.log(`        missed: ${m}`);
  }
  fs.writeFileSync(LOG, JSON.stringify(log, null, 2));
  console.log(`\nSaved in ${LOG.replace('/', '\\')}. The full suite still made every decision: nothing was skipped for real.\n`);
})();
