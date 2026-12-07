// Step 3: check the suggestion against the six switchable defects (measured runs).
const { defects, need, read, pad, caught } = require('../lib/common');
need('plan/suggestion.json', 'npm run review (step 2)');
const s = read('plan/suggestion.json'); const all = s.after.concat(s.retire);
console.log('\nDEFECT CHECK: each switchable defect was turned on and the whole suite was run\n');
for (const d of defects()) {
  const by = d.caughtBy; const kept = by.filter((t) => s.after.includes(t));
  let verdict;
  if (!by.length) verdict = 'NOT CAUGHT by any test';
  else if (kept.length) verdict = `CAUGHT by ${kept.join(', ')}`;
  else verdict = `LOST: only ${by.join(', ')} caught it, and the suggestion retires ${by.length > 1 ? 'them' : 'it'}`;
  console.log(pad(d.id, 20) + verdict + '\n' + pad('', 20) + d.what);
}
const full = caught(all).length; const after = caught(s.after).length;
const lost = defects().filter((d) => d.caughtBy.length && !d.caughtBy.some((t) => s.after.includes(t)));
console.log(`\nDEFECTS: all 24 tests catch ${full} of 6. After the suggestion, the suite catches ${after} of 6.`);
if (lost.length) console.log(`LOST: ${lost.map((d) => `${d.id} (${d.caughtBy.join(', ')})`).join(' and ')}. Coverage did not change, yet the suite now misses them.`);
else console.log('Nothing was lost. The suggestion keeps every test that is the only one to catch a defect.');
const gap = defects().filter((d) => !d.caughtBy.length);
if (gap.length) console.log(`GAP: no test catches ${gap.map((d) => d.id).join(', ')}, before or after. That needs a new test, not a smaller suite.`);
console.log('');
