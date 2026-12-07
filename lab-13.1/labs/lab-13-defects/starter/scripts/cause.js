// Step 8: read the AI's root-cause suggestions, then compare them with what developers found.
const { read, write, need, pad } = require('../lib/common');
need('triage/groups.json', 'npm run dedupe');
const doc = read('triage/groups.json');
const C = read('ai/causes.json').suggestions;
const X = read('team/fixes.json');
let right = 0; const rightPct = [], wrongPct = [];
console.log('\nROOT CAUSE: the AI assistant\'s suggestions, with its own confidence\n');
for (const g of doc.groups) {
  const s = C[g.key];
  console.log(`  ${g.id}  ${g.title}`);
  s.forEach(([c, file, pct], i) => console.log(`        ${pad(pct + '%', 5)}${c}  (${file})` + (i + 1 === X[g.key].rank ? '   <- what the developer found' : '')));
  const ok = X[g.key].rank === 1;
  if (ok) { right++; rightPct.push(s[0][2]); } else wrongPct.push(s[0][2]);
  console.log('        ' + (ok ? 'TOP SUGGESTION RIGHT' : `TOP SUGGESTION WRONG (${s[0][2]}% sure). The developer found: ${X[g.key].cause}`) + '\n');
  g.cause = { suggestions: s, topRight: ok };
}
write('triage/groups.json', doc);
console.log(`CAUSE: ${right} of ${doc.groups.length} top suggestions were right. The right ones were ${Math.min(...rightPct)}% to ${Math.max(...rightPct)}% sure; the wrong one was ${wrongPct.join(', ')}% sure.`);
console.log('A percentage is how sure the model sounds, not how often it is right. Record suggestions as leads, never as the cause.\n');
