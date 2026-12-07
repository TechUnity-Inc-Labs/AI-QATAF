// Shared helpers for Lab 14.1. Plain Node.js, no packages.
const fs = require('fs');
const path = require('path');
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const write = (p, o) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(o, null, 2) + '\n'); };
const exists = (p) => fs.existsSync(p);
const tests = () => read('suite/tests.json').tests;
const byId = () => Object.fromEntries(tests().map((t) => [t.id, t]));
const coverage = () => read('measured/coverage.json');
const defects = () => read('measured/defect-runs.json').defects;
const history = () => read('history/nights.json');
const rules = () => read('review-rules.json');
const pad = (s, n) => String(s).padEnd(n);
const secs = (x) => x.toFixed(2) + ' s';
const pct = (x) => Math.round(x * 100) + '%';
const sum = (ids, T = byId()) => ids.reduce((s, id) => s + T[id].seconds, 0);
function need(file, step) {
  if (!exists(file)) { console.log(`\nNOT YET: ${file} does not exist. Run ${step} first.\n`); process.exit(1); }
}
// Classic greedy test-suite reduction: keep the test that adds the most uncovered statements, repeat.
function greedyKeep() {
  const cov = coverage().tests; const ids = Object.keys(cov);
  const rem = new Set(ids.flatMap((id) => cov[id])); const keep = [];
  while (rem.size) {
    let best = null, gain = 0;
    for (const id of ids) { const g = cov[id].filter((s) => rem.has(s)).length; if (g > gain) { best = id; gain = g; } }
    if (!best) break;
    keep.push(best); cov[best].forEach((s) => rem.delete(s));
  }
  return keep;
}
const covered = (ids) => new Set(ids.flatMap((id) => coverage().tests[id])).size;
// Tests that are the only test to catch one of the switchable defects.
const uniqueCatchers = () => defects().filter((d) => d.caughtBy.length === 1).map((d) => d.caughtBy[0]);
const caught = (ids) => defects().filter((d) => d.caughtBy.some((t) => ids.includes(t)));
const neverFailed = () => { const f = new Set(history().nights.flatMap((n) => n.failed.map((x) => x.test))); return tests().map((t) => t.id).filter((id) => !f.has(id)); };
module.exports = { read, write, exists, tests, byId, coverage, defects, history, rules, pad, secs, pct, sum, need, greedyKeep, covered, uniqueCatchers, caught, neverFailed };
