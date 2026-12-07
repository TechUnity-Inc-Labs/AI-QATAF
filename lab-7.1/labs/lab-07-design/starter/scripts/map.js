// npm run map: build trace-map.html, which links every acceptance criterion to its scenarios
const fs = require('fs');
const path = require('path');
const { ROOT, WORK, CRITERIA, LABEL, read, check } = require('./lib');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const COLOR = { match: '#009E73', wrong: '#D55E00', notInStory: '#B8860B', duplicate: '#8A8F98' };
function build() {
  if (!fs.existsSync(WORK)) return;
  const feat = read(WORK);
  const c = check(feat);
  const attention = c.rows.filter((r) => r.status !== 'match');
  const chip = (r) => `<span class="chip ${r.status}" title="${esc(r.name)}"><b>${r.id}</b> ${r.type}</span>`;
  const rows = Object.entries(CRITERIA).map(([ac, text]) => {
    const list = c.rows.filter((r) => r.ac === ac);
    const ok = c.covered.includes(ac);
    return `<tr><td class="ac"><b>${ac}</b><br><span>${esc(text)}</span></td><td>${list.map(chip).join(' ') || ''}${ok ? '' : '<span class="gap">NOT COVERED</span>'}</td></tr>`;
  }).join('\n');
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>US-14 traceability map</title><style>
body{font:14px/1.45 "Segoe UI",Inter,Arial,sans-serif;margin:24px 28px;color:#1f2933;background:#fff}
h1{font-size:20px;margin:0 0 2px} .sub{color:#52606d;margin:0 0 16px}
.tiles{display:flex;gap:12px;margin-bottom:16px}.tile{border:1px solid #d9dee5;border-radius:8px;padding:8px 14px;min-width:130px}
.tile b{display:block;font-size:22px}.tile.bad b{color:#D55E00}.tile.good b{color:#009E73}
table{border-collapse:collapse;width:100%}td{border-top:1px solid #e4e7eb;padding:8px 6px;vertical-align:top}
td.ac{width:34%}td.ac span{color:#52606d;font-size:12.5px}
.chip{display:inline-block;margin:2px 4px 2px 0;padding:2px 8px;border-radius:12px;font-size:12.5px;border:1.5px solid;background:#fff}
.chip b{margin-right:2px}${Object.entries(COLOR).map(([k, v]) => `.chip.${k}{border-color:${v};color:${v === '#8A8F98' ? '#52606d' : '#1f2933'}}.chip.${k} b{color:${v}}`).join('')}
.chip.duplicate{border-style:dashed}.chip.match{background:#eef8f4}.chip.wrong{background:#fbeee6}.chip.notInStory{background:#fbf5e3}
.gap{display:inline-block;padding:2px 8px;border-radius:4px;background:#D55E00;color:#fff;font-weight:600;font-size:12px}
.legend{margin:12px 0 18px;color:#52606d;font-size:12.5px}.legend .chip{margin-left:8px}
h2{font-size:15px;margin:18px 0 6px}ul{margin:0;padding-left:18px}li{margin:3px 0}
</style></head><body>
<h1>US-14 Cart pricing: traceability map</h1><p class="sub">Each row is an acceptance criterion. Each chip is a scenario that tests it, with its type.</p>
<div class="tiles"><div class="tile"><b>${c.rows.length}</b>scenarios</div><div class="tile ${c.missing.length ? 'bad' : 'good'}"><b>${c.covered.length} of 6</b>criteria covered</div><div class="tile ${attention.length ? 'bad' : 'good'}"><b>${attention.length}</b>need attention</div></div>
<table>${rows}</table>
<div class="legend">Key:${Object.keys(COLOR).map((k) => `<span class="chip ${k}">${LABEL[k]}</span>`).join('')}</div>
${attention.length ? `<h2>Needs attention</h2><ul>${attention.map((r) => `<li><b>${r.id}</b> ${esc(r.name)}: <i>${LABEL[r.status]}.</i> ${esc(r.why)}</li>`).join('')}</ul>` : '<h2>Nothing needs attention.</h2>'}
</body></html>`;
  fs.writeFileSync(path.join(ROOT, 'trace-map.html'), html);
}
module.exports = { build };
if (require.main === module) { build(); console.log('Saved trace-map.html.'); }
