// Step 7: compare the AI's suggested severity with the team's severity policy.
const { read, write, need, pad } = require('../lib/common');
need('triage/groups.json', 'npm run dedupe');
const doc = read('triage/groups.json');
const S = read('ai/severity.json');
const P = read('severity-policy.json').rules;
const F = Object.fromEntries(read('inbox/failures.json').failures.map((f) => [f.id, f]));
const L = S.levels;
let under = 0;
console.log('\nSEVERITY: the AI suggestion against the team policy (severity-policy.json)\n');
console.log('  ' + pad('Defect', 8) + pad('AI suggests', 22) + pad('Policy minimum', 18) + 'Final');
for (const g of doc.groups) {
  const p = S.predictions[g.key];
  const tests = g.failures.map((f) => F[f].test).join(' ');
  const rule = P.find((r) => new RegExp(r.match).test(tests));
  const fin = L.indexOf(p.severity) >= L.indexOf(rule.min) ? p.severity : rule.min;
  g.severity = { ai: p.severity, confidence: p.confidence, policy: rule.min, why: rule.why, final: fin };
  const flag = fin !== p.severity ? '   UNDERRATED by the AI: ' + rule.why : '';
  if (flag) under++;
  console.log('  ' + pad(g.id, 8) + pad(`${p.severity} (${Math.round(p.confidence * 100)}% sure)`, 22) + pad(rule.min, 18) + fin.toUpperCase() + flag);
}
write('triage/groups.json', doc);
console.log(`\nSEVERITY: ${under} of ${doc.groups.length} suggestions were below the policy and were raised. The policy, not the model, sets the floor.\n`);
