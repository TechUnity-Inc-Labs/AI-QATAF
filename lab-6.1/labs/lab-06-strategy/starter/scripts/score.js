// npm run score: rank the manual tests and write backlog.html
const fs = require('fs');
const path = require('path');
const { ROOT, scoreAll } = require('./lib');
const { rows, weights } = scoreAll();

const pad = (s, n) => String(s).padEnd(n).slice(0, n);
console.log(`\nWeights: repetition ${weights.repetition}, risk ${weights.risk}, stability ${weights.stability}\n`);
console.log(pad('Rank', 5) + pad('Test', 7) + pad('Score', 6) + pad('Payback', 9) + 'Decision');
for (const r of rows) {
  const pb = r.payback === Infinity ? 'never' : r.payback + ' rel.';
  console.log(pad(r.rank, 5) + pad(r.id, 7) + pad(r.score, 6) + pad(pb, 9) + r.decision + (r.human ? '  (team decision)' : ''));
}

const colors = { 'Automate now': '#009E73', 'Automate at the API level': '#0072B2', 'Automate later': '#E69F00', 'Keep manual': '#777777' };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const color = (d) => colors[d] || (d.startsWith('Automate at the API') ? colors['Automate at the API level'] : d.startsWith('Keep') ? colors['Keep manual'] : d.startsWith('Automate now') ? colors['Automate now'] : '#CC79A7');
const counts = {};
rows.forEach((r) => { counts[r.decision] = (counts[r.decision] || 0) + 1; });
const html = `<!doctype html><html><head><meta charset="utf-8"><title>Tinker Supply automation backlog</title>
<style>body{font-family:Segoe UI,Inter,Arial,sans-serif;margin:32px;color:#1d2530}h1{font-size:22px;margin:0 0 4px}
p{color:#555;margin:0 0 16px}table{border-collapse:collapse;width:100%;font-size:13px}th{background:#0b5394;color:#fff;text-align:left;padding:6px 8px}
td{padding:6px 8px;border-bottom:1px solid #e3e6ea}td.n{text-align:right}td.pb{white-space:nowrap}.tag{display:inline-block;padding:2px 8px;border-radius:10px;color:#fff;font-size:12px;white-space:nowrap}
.bar{height:10px;background:#56B4E9;border-radius:0 4px 4px 0}.h{font-size:11px;color:#CC79A7;font-weight:600}.sum span{margin-right:16px}</style></head><body>
<h1>Tinker Supply automation backlog</h1>
<p>Weights: repetition ${weights.repetition}, risk ${weights.risk}, stability ${weights.stability}. Created ${new Date().toLocaleString()}.</p>
<p class="sum">${Object.entries(counts).map(([k, v]) => `<span><span class="tag" style="background:${color(k)}">${esc(k)}</span> ${v}</span>`).join('')}</p>
<table><tr><th>#</th><th>Test</th><th>Area</th><th>Score</th><th></th><th>Payback</th><th>Decision</th><th>Why</th></tr>
${rows.map((r) => `<tr><td>${r.rank}</td><td><b>${r.id}</b> ${esc(r.title)}</td><td>${r.area}</td><td class="n">${r.score}</td>
<td style="width:90px"><div class="bar" style="width:${r.score}%"></div></td><td class="pb">${r.payback === Infinity ? 'never' : r.payback + ' releases'}</td>
<td><span class="tag" style="background:${color(r.decision)}">${esc(r.decision)}</span>${r.human ? '<br><span class="h">TEAM DECISION</span>' : ''}</td><td>${esc(r.why)}</td></tr>`).join('\n')}
</table></body></html>`;
fs.writeFileSync(path.join(ROOT, 'backlog.html'), html);
fs.writeFileSync(path.join(ROOT, 'backlog.csv'), 'rank,id,score,payback_releases,decision\n' +
  rows.map((r) => [r.rank, r.id, r.score, r.payback === Infinity ? 'never' : r.payback, '"' + r.decision + '"'].join(',')).join('\n') + '\n');
console.log('\nSaved backlog.html and backlog.csv. Type  npm run backlog  to open the backlog in your browser.');
