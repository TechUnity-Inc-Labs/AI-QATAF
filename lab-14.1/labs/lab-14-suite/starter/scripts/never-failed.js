// Step 5: the tests that never failed, and what they guard.
const { byId, neverFailed, uniqueCatchers, defects, history, pad, read } = require('../lib/common');
const T = byId(); const nf = neverFailed(); const uc = uniqueCatchers();
const flakyOnly = Object.entries(history().nights.flatMap((n) => n.failed).reduce((m, f) => { (m[f.test] = m[f.test] || new Set()).add(f.kind); return m; }, {})).filter(([, k]) => k.size === 1 && k.has('flaky')).map(([t]) => t);
console.log(`\nNEVER FAILED in ${history().nights.length} nights (${nf.length} tests):\n`);
for (const id of nf) {
  const d = defects().find((x) => x.caughtBy.length === 1 && x.caughtBy[0] === id);
  console.log('  ' + pad(id, 5) + pad(T[id].title, 54) + (d ? `ONLY CATCHER of ${d.id}` : ''));
}
console.log(`\nAssistant's note: ${read('ai/review-notes.json').notes.neverFailed}`);
const both = nf.filter((id) => uc.includes(id));
console.log(`\nNEVER FAILED: ${nf.length} of 24 tests passed on every night. ${both.length === 1 ? "One" : both.length} of them, ${both.join(', ')}, ${both.length > 1 ? 'are the only tests' : 'is the only test'} to catch a known defect. ${flakyOnly.length ? `${flakyOnly.join(', ')} ${flakyOnly.length > 1 ? 'have' : 'has'} failed only as flaky, and ${flakyOnly.length > 1 ? 'are' : 'is'} also the only catcher of a defect.` : ''}`);
console.log('A test that has not failed may simply be guarding a rule that nobody has broken yet.\n');
