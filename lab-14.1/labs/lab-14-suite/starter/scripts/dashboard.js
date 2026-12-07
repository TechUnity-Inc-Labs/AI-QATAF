// Step 9: build the automation value dashboard (plan\dashboard.html).
const fs = require('fs');
const { tests, byId, read, exists, history, defects, caught, sum, pct } = require('../lib/common');
const T = tests(); const B = byId(); const all = T.map((t) => t.id); const H = history();
const p = exists('plan/decisions.json') ? read('plan/decisions.json') : { retired: [], weekly: [] };
const status = (id) => p.retired.includes(id) ? 'retired' : p.weekly.includes(id) ? 'weekly' : 'nightly';
const nightly = all.filter((id) => status(id) === 'nightly');
const E = read('team/estimates.json');
const fails = H.nights.flatMap((n) => n.failed);
const defectNights = new Set(fails.filter((f) => f.kind === 'defect').map((f) => f.test));
const flaky = fails.filter((f) => f.kind === 'flaky');
const edits = Object.values(H.testEdits90Nights).reduce((a, b) => a + b, 0);
const manualH = all.reduce((s, id) => s + E.manualMinutesPerCheck[B[id].type], 0) * E.nights / 60;
const upkeepH = (edits * E.minutesPerTestEdit + flaky.length * E.minutesPerFlakyFailure) / 60;
const ratio = Math.round(manualH / upkeepH);
const total = sum(all); const nightS = sum(nightly);
const caughtN = caught(nightly).length; const gap = defects().filter((d) => !d.caughtBy.length).map((d) => d.id);
const areas = [...new Set(T.map((t) => t.area))].map((a) => {
  const ids = T.filter((t) => t.area === a).map((t) => t.id);
  return { a, n: ids.length, s: sum(ids), found: ids.filter((id) => defectNights.has(id)).length, flaky: flaky.filter((f) => ids.includes(f.test)).length,
    edits: ids.reduce((s, id) => s + (H.testEdits90Nights[id] || 0), 0), plan: ['nightly', 'weekly', 'retired'].map((k) => ids.filter((id) => status(id) === k).length) };
});
const col = { nightly: '#0072B2', weekly: '#E69F00', retired: '#999999' };
const max = Math.max(...T.map((t) => t.seconds));
const bars = T.map((t, i) => `<g transform="translate(0,${i * 20})"><text x="0" y="14" class="l">${t.id} ${t.title.length > 44 ? t.title.slice(0, 43) + '…' : t.title}</text><rect x="330" y="3" width="${Math.max(2, t.seconds / max * 300)}" height="14" fill="${col[status(t.id)]}"/><text x="${336 + t.seconds / max * 300}" y="14" class="v">${t.seconds.toFixed(3)} s</text></g>`).join('');
const kpi = (v, l, n) => `<div class="k"><div class="v">${v}</div><div class="l">${l}</div>${n ? `<div class="n">${n}</div>` : ''}</div>`;
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Tinker Supply: automation value dashboard</title><style>
body{font-family:Segoe UI,Arial,sans-serif;margin:24px;color:#222;max-width:1000px}h1{font-size:22px;margin:0}p.s{color:#555;margin:4px 0 18px}
.ks{display:grid;grid-template-columns:repeat(5,1fr);gap:10px}.k{border:1px solid #ddd;border-top:4px solid #0072B2;padding:10px;border-radius:6px}.k .v{font-size:24px;font-weight:700}.k .l{font-size:13px}.k .n{font-size:11px;color:#666;margin-top:4px}
h2{font-size:16px;margin:22px 0 8px}table{border-collapse:collapse;width:100%;font-size:13px}th{background:#0072B2;color:#fff;text-align:left;padding:6px}td{padding:6px;border-bottom:1px solid #eee}
svg .l{font-size:12px}svg .v{font-size:11px;fill:#555}.lg span{display:inline-block;width:12px;height:12px;margin:0 4px 0 14px;vertical-align:-1px}.w{background:#FBEBC8;border-left:4px solid #E69F00;padding:8px 12px;font-size:13px}</style></head><body>
<h1>Tinker Supply: automation value dashboard</h1><p class="s">Lab 14.1. Built from suite\\tests.json, measured\\ and history\\ (${E.nights} nights) and your decisions in plan\\decisions.json.</p>
<div class="ks">${kpi(secs2(nightS), 'nightly run', `was ${secs2(total)} (-${pct(1 - nightS / total)})`)}${kpi(`${nightly.length} / ${p.weekly.length} / ${p.retired.length}`, 'nightly / weekly / retired', 'tests')}
${kpi(`${caughtN} of 6`, 'switchable defects caught nightly', gap.length ? `gap: ${gap.join(', ')}` : '')}${kpi(`${defectNights.size} tests`, 'found real defects', `${H.defectsFound.length} defects in ${E.nights} nights`)}
${kpi(`${ratio} : 1`, 'hours saved per hour of upkeep', 'estimate from team\\estimates.json')}</div>
<h2>Value by area</h2><table><tr><th>Area</th><th>Tests</th><th>Seconds a run</th><th>Tests that found a defect</th><th>Flaky failures</th><th>Test edits</th><th>Nightly / weekly / retired</th></tr>
${areas.map((r) => `<tr><td>${r.a}</td><td>${r.n}</td><td>${r.s.toFixed(2)}</td><td>${r.found}</td><td>${r.flaky}</td><td>${r.edits}</td><td>${r.plan.join(' / ')}</td></tr>`).join('')}</table>
<h2>Seconds per test</h2><div class="lg">${Object.entries(col).map(([k, c]) => `<span style="background:${c}"></span>${k}`).join('')}</div>
<svg width="1000" height="${T.length * 20 + 6}" role="img" aria-label="Seconds per test">${bars}</svg>
<h2>Watch list</h2><div class="w">${defects().filter((d) => d.caughtBy.length === 1).map((d) => `<b>${d.caughtBy[0]}</b> is the only test that catches ${d.id}.`).join(' ')} ${gap.length ? `No test catches <b>${gap.join(', ')}</b>: add one.` : ''}<br>Upkeep in ${E.nights} nights: ${edits} test edits and ${flaky.length} flaky failures, about ${upkeepH.toFixed(1)} hours. Manual checking the suite replaces: about ${Math.round(manualH)} hours (team estimates, not measurements).</div>
</body></html>`;
function secs2(x) { return x.toFixed(2) + ' s'; }
fs.mkdirSync('plan', { recursive: true }); fs.writeFileSync('plan/dashboard.html', html);
console.log(`\nDASHBOARD: plan\\dashboard.html written. ${nightly.length} nightly tests, ${secs2(nightS)} a run, ${caughtN} of 6 switchable defects caught.`);
console.log(`Value: about ${ratio} hours of manual checking saved for every hour of upkeep (team estimates). Open it with npm run open.\n`);
