// Step 4: rebuild the failing fields of a draft from the evidence itself, not from the model.
// Steps come from the test file; actual values come from the error text.
const fs = require('fs');
const path = require('path');
const { read, write, need, failures } = require('../lib/common');
need('triage/drafts.json', 'npm run draft');
const doc = read('triage/drafts.json');
const F = Object.fromEntries(failures().map((f) => [f.id, f]));
const nums = (s) => (String(s).match(/\d+(?:\.\d+)?/g) || []).map((n) => +n);
const testsDir = path.join('..', '..', '..', 'store-tests', 'tests');
let fixed = 0;
console.log('\nREDRAFT: fields rebuilt from the evidence\n');
for (const d of doc.drafts) {
  const f = F[d.failure];
  const errNums = new Set(nums(f.error + ' ' + f.test));
  if (!d.steps || d.steps.length === 0) {
    const [file, name] = f.test.split(' > ');
    const src = fs.readFileSync(path.join(testsDir, ...file.split('/')), 'utf8').split('\n');
    const start = src.findIndex((l) => l.includes(`test('${name}'`));
    let end = start + 1; while (end < src.length && !src[end].startsWith('});')) end++;
    d.steps = [`Run the test: npx playwright test tests/${file} -g "${name}"`, `Or follow the test by hand: tests/${file}, lines ${start + 1} to ${end + 1}.`];
    console.log(`  ${d.id}  steps: taken from tests/${file}, lines ${start + 1} to ${end + 1}`);
    fixed++;
  }
  if (nums(d.actual + ' ' + d.expected).some((n) => !errNums.has(n))) {
    const exp = (f.error.match(/Expected: (.*)/) || [])[1], rec = (f.error.match(/Received: (.*)/) || [])[1];
    d.actual = `Received: ${rec} (copied from the error).`;
    d.expected = `Expected: ${exp} (copied from the error).`;
    console.log(`  ${d.id}  actual: "${d.actual}"`);
    fixed++;
  }
}
write('triage/drafts.json', doc);
console.log(`\nREDRAFTED ${fixed} fields. Run npm run evidence again to check.\n`);
