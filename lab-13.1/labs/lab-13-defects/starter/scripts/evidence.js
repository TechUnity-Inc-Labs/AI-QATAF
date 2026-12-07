// Step 3: check every draft against its evidence. A draft passes only if it has steps to
// reproduce, an expected and an actual result, and every number it states appears in the error.
const { read, need, failures, pad } = require('../lib/common');
need('triage/drafts.json', 'npm run draft');
const D = read('triage/drafts.json').drafts;
const F = Object.fromEntries(failures().map((f) => [f.id, f]));
const nums = (s) => (String(s).match(/\d+(?:\.\d+)?/g) || []).map((n) => +n);
let ok = 0;
console.log('\nEVIDENCE CHECK: every claim in a draft must come from the failure\n');
for (const d of D) {
  const f = F[d.failure];
  const errNums = new Set(nums(f.error + ' ' + f.test));
  const problems = [];
  if (!d.steps || d.steps.length === 0) problems.push('MISSING STEPS: no steps to reproduce');
  if (!d.expected) problems.push('MISSING: expected result');
  if (!d.actual) problems.push('MISSING: actual result');
  for (const n of nums(d.actual + ' ' + d.expected)) if (!errNums.has(n)) problems.push(`INVENTED: "${n}" is not in the error of ${f.id} (the error shows: ${(f.error.match(/Received: .*/) || [''])[0] || 'no value'})`);
  if (!f.evidence || !f.evidence.trace) problems.push('MISSING: trace');
  if (problems.length === 0) { ok++; console.log('  ' + pad(d.id, 6) + 'OK'); }
  else problems.forEach((p, i) => console.log('  ' + pad(i ? '' : d.id, 6) + p));
}
const bad = D.length - ok;
console.log(`\nEVIDENCE: ${ok} of ${D.length} drafts are backed by their evidence.` + (bad ? ` ${bad} need fixing before they are filed.` : ' Every draft can be filed.') + '\n');
