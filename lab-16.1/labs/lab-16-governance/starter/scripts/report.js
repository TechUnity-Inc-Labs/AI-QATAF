// Step 10: the governance evidence report: one page that shows each control and its evidence.
const { read, exists, write, entries, verify, fileId, TEST_FILE, fs } = require('../lib/common');
const id = fileId(); const policy = read('governance/policy.json');
const rv = exists('results/review.json') ? read('results/review.json') : null;
const mu = exists('results/mutation.json') ? read('results/mutation.json') : null;
const ap = exists('governance/approval.json') ? read('governance/approval.json') : null;
const log = entries(); const broken = verify();
const cur = (x) => x && x.file === id;
const runs = log.filter((e) => e.action === 'run tests' && e.target.includes(id));
const lastRun = runs.length ? runs[runs.length - 1].result : 'not run on this version';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const controls = [
  ['Generated script validation', cur(rv) && rv.result === 'PASS' && cur(mu) && mu.score >= policy.minimumMutationScorePercent,
    [`Tests: ${lastRun}`, `Review gate: ${cur(rv) ? `${rv.result} (${rv.errors} errors, ${rv.warnings} warnings)` : 'not run on this version'}`, `Mutation score: ${cur(mu) ? `${mu.score}% (${mu.killed} of ${mu.total - Object.keys(mu.equivalent || {}).length} killed)` : 'not run on this version'}`]],
  ['Automation compliance', !!(ap && ap.file === id),
    [`Provenance header: ${/AI-GENERATED TEST FILE/.test(fs.readFileSync(TEST_FILE, 'utf8')) ? 'present' : 'missing'}`, `Minimum mutation score: ${policy.minimumMutationScorePercent}%`, `Approval: ${ap && ap.file === id ? `by ${ap.approvedBy}, ${ap.time.slice(0, 10)}` : 'none for this version'}`]],
  ['AI audit trail', !broken,
    [`${log.length} entries; chain ${broken ? `BROKEN at entry ${broken.seq}` : 'verified'}`, `AI actions: ${log.filter((e) => e.type === 'ai').length}; tool checks: ${log.filter((e) => e.type === 'tool').length}; human decisions: ${log.filter((e) => e.type === 'person').length}`]],
  ['Explainability', cur(mu) && mu.results.every((r) => r.status !== 'EQUIVALENT' || (mu.equivalent || {})[r.id]),
    [`Every review finding names its rule (${cur(rv) ? rv.findings.length : 0} findings on this version)`, `Every mutant names its requirement (${mu ? mu.total : 0})`, ...Object.entries((mu && mu.equivalent) || {}).map(([k, v]) => `${k} marked equivalent: "${v}"`)]],
];
const ok = controls.filter((c) => c[1]).length;
const row = (e) => `<tr class="${e.type}"><td>${e.seq}</td><td>${esc(e.time.slice(0, 19).replace('T', ' '))}</td><td>${esc(e.actor)}</td><td>${e.type}</td><td>${esc(e.action)}</td><td>${esc(e.result)}</td><td class="h">${e.hash.slice(0, 10)}</td></tr>`;
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Governance evidence: ${TEST_FILE}</title><style>
body{font-family:Segoe UI,Arial,sans-serif;margin:24px;color:#1a1a1a;max-width:980px}h1{font-size:22px;margin:0 0 4px}p.sub{color:#5a6470;margin:0 0 18px}
.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:22px}.c{border:1px solid #d6e2ee;border-radius:8px;padding:12px;border-top:6px solid #009E73}.c.no{border-top-color:#D55E00}
.c h2{font-size:14px;margin:0 0 6px}.c .s{font-weight:800;font-size:13px;color:#006B4F}.c.no .s{color:#A63A00}.c ul{padding-left:16px;margin:6px 0 0;font-size:12px}
table{border-collapse:collapse;width:100%;font-size:12px}th{background:#0072B2;color:#fff;text-align:left;padding:6px}td{padding:5px 6px;border-bottom:1px solid #e1e8ef}tr.ai td:nth-child(4){color:#0072B2;font-weight:700}tr.person td:nth-child(4){color:#A63A00;font-weight:700}td.h{font-family:Consolas,monospace;color:#5a6470}
.banner{padding:10px 14px;border-radius:8px;font-weight:700;margin-bottom:16px;background:${ok === 4 ? '#E0F3EC' : '#FBE3D6'}}</style></head><body>
<h1>Governance evidence: ${TEST_FILE}</h1><p class="sub">Tinker Supply, story CART-7. File fingerprint ${id}. Generated ${new Date().toISOString().slice(0, 16).replace('T', ' ')} by npm run report.</p>
<div class="banner">${ok} of 4 controls met${ok === 4 ? ': ready to merge' : ': not ready to merge'}</div>
<div class="grid">${controls.map(([n, good, ev]) => `<div class="c${good ? '' : ' no'}"><h2>${n}</h2><div class="s">${good ? 'MET' : 'NOT MET'}</div><ul>${ev.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>
<h2 style="font-size:15px">Audit trail</h2><table><tr><th>#</th><th>Time (UTC)</th><th>Who</th><th>Type</th><th>Action</th><th>Result</th><th>Hash</th></tr>${log.map(row).join('')}</table>
</body></html>`;
fs.mkdirSync('report', { recursive: true }); fs.writeFileSync('report/governance-report.html', html);
console.log(`\nREPORT: report\\governance-report.html written. ${ok} of 4 controls met${ok === 4 ? ': ready to merge.' : ': not ready to merge.'}`);
controls.forEach(([n, good]) => console.log(`  ${good ? 'MET    ' : 'NOT MET'}  ${n}`));
console.log('Open it with npm run open.\n');
