// Step 9: file the new defects and link the duplicates, as Markdown files in defects\.
const fs = require('fs');
const path = require('path');
const { read, need, failures } = require('../lib/common');
need('triage/groups.json', 'npm run dedupe');
const D = Object.fromEntries(read('triage/drafts.json').drafts.map((d) => [d.id, d]));
const F = Object.fromEntries(failures().map((f) => [f.id, f]));
const doc = read('triage/groups.json');
const nums = (s) => (String(s).match(/\d+(?:\.\d+)?/g) || []).map((n) => +n);
const stop = (m) => { console.log(`\nNOT FILED: ${m}\n`); process.exit(1); };
for (const d of Object.values(D)) { const e = new Set(nums(F[d.failure].error + ' ' + F[d.failure].test)); if (!d.steps.length || nums(d.actual + ' ' + d.expected).some((n) => !e.has(n))) stop(`${d.id} is not backed by its evidence. Run npm run redraft and npm run evidence (step 3).`); }
if (doc.groups.some((g) => g.status === 'SUGGESTED')) stop('some suggested matches have no decision. Run npm run accept or npm run reject (step 6).');
if (doc.groups.some((g) => g.status === 'MERGED')) stop('groups were merged automatically into open defects. Turn on npm run rule suggest-only on and run npm run dedupe again (step 5).');
if (doc.groups.some((g) => !g.severity)) stop('no severity yet. Run npm run severity (step 7).');
fs.rmSync('defects', { recursive: true, force: true }); fs.mkdirSync('defects');
let n = 301; const filed = [], linked = [];
for (const g of doc.groups) {
  const d = D[g.drafts[0]];
  const ev = g.failures.map((f) => `- ${f}: ${F[f].test} on ${F[f].branch} (${F[f].night}); ` + Object.values(F[f].evidence).join(', ')).join('\n');
  if (g.status === 'LINKED') {
    fs.writeFileSync(path.join('defects', `${g.match}-update.md`), `# ${g.match}: new evidence\n\nLinked by triage on 2026-12-06. ${g.failures.length} automated test failures reproduce this defect.\n\n## Evidence\n${ev}\n`);
    linked.push(`${g.failures.length} failures to ${g.match}`);
    continue;
  }
  const id = `DEF-${n++}`;
  const sug = g.cause ? g.cause.suggestions.map(([c, f, p]) => `- ${p}%: ${c} (${f})`).join('\n') : '- (not run)';
  const md = `# ${id}: ${d.title}\n\nSeverity: ${g.severity.final}` + (g.severity.final !== g.severity.ai ? ` (AI suggested ${g.severity.ai}; raised by policy: ${g.severity.why})` : '') + `\nBranch: ${F[g.failures[0]].branch}    Author: ${F[g.failures[0]].author}\n\n## Summary\n${d.summary}\n\n## Steps to reproduce\n${d.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}\n\n## Expected\n${d.expected}\n\n## Actual\n${d.actual}\n\n## Impact\n${d.impact}\n\n## Evidence (${g.failures.length} failures)\n${ev}\n\n## Possible causes (AI suggestions, not a diagnosis)\n${sug}\n` + (g.rejected ? `\nNot a duplicate of ${g.rejected} (checked by triage).\n` : '');
  fs.writeFileSync(path.join('defects', `${id}.md`), md);
  filed.push(`${id} ${g.severity.final}`);
}
console.log(`\nFILED ${filed.length} new defects: ${filed.join(', ')}. Linked ${linked.join('; ')}.`);
console.log(`${Object.keys(F).length} failures became ${doc.groups.length} defects, each with its evidence. Nothing was filed twice. Open the files in defects\\.\n`);
