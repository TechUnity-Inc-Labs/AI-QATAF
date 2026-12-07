// Step 8: a person decides.
//   npm run retire T20          remove a test from the suite
//   npm run weekly T18 T19      move tests to a weekly run
const { tests, byId, write, read, exists, defects, pad, secs, pct, sum, caught, uniqueCatchers } = require('../lib/common');
const [action, ...ids] = process.argv.slice(2);
const T = byId(); const all = tests().map((t) => t.id);
const bad = ids.filter((id) => !T[id]);
if (!ids.length || bad.length) { console.error(`Usage: npm run ${action} T20   (test IDs T01 to T24)${bad.length ? `\nUnknown test ID: ${bad.join(', ')}` : ''}`); process.exit(1); }
const p = exists('plan/decisions.json') ? read('plan/decisions.json') : { retired: [], weekly: [] };
for (const id of ids) {
  const d = defects().find((x) => x.caughtBy.length === 1 && x.caughtBy[0] === id);
  if (d && action === 'retire') { console.log(`\nNOT RETIRED: ${id} is the only test that catches ${d.id}. Keep it, or write a better test first.`); continue; }
  p.retired = p.retired.filter((x) => x !== id); p.weekly = p.weekly.filter((x) => x !== id);
  (action === 'retire' ? p.retired : p.weekly).push(id);
  console.log(`\n${action === 'retire' ? 'RETIRED' : 'WEEKLY'}: ${id} ${T[id].title}`);
}
write('plan/decisions.json', p);
const nightly = all.filter((id) => !p.retired.includes(id) && !p.weekly.includes(id));
const total = sum(all);
console.log(`\nPLAN: ${nightly.length} tests every night (${secs(sum(nightly))}, -${pct(1 - sum(nightly) / total)}), ${p.weekly.length} weekly, ${p.retired.length} retired.`);
console.log(`The nightly run catches ${caught(nightly).length} of 6 switchable defects; all 24 tests caught ${caught(all).length} of 6.\n`);
