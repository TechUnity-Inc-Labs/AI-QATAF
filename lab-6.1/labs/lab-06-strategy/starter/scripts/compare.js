// npm run compare: compare an AI assistant's ranking with the evidence-based ranking
const fs = require('fs');
const path = require('path');
const { ROOT, readCsv, scoreAll } = require('./lib');
const mine = path.join(ROOT, 'my-ai-ranking.csv');
const file = fs.existsSync(mine) ? 'my-ai-ranking.csv' : '../captured-ai-output/ai-ranking.csv';
const ai = readCsv(file);
const { rows } = scoreAll();
const top = (list, n) => list.slice(0, n).map((r) => r.id);
const aiTop = top(ai, 8), evTop = top(rows, 8);
const byId = Object.fromEntries(rows.map((r) => [r.id, r]));
console.log(`\nComparing the AI ranking (${path.basename(file)}) with the evidence ranking. Top 8 of each:\n`);
console.log('In both top 8:      ' + aiTop.filter((id) => evTop.includes(id)).join(', '));
console.log('\nThe AI ranked high, the evidence did not:');
for (const id of aiTop.filter((x) => !evTop.includes(x))) { const r = byId[id]; console.log(`  ${id} ${r.title} (evidence rank ${r.rank}): ${r.changes} changes in 90 days, ${r.defects} defect${r.defects === 1 ? "" : "s"}, pays back ${r.payback === Infinity ? 'never' : 'in ' + r.payback + ' releases'}`); }
console.log('\nThe evidence ranked high, the AI did not:');
for (const id of evTop.filter((x) => !aiTop.includes(x))) { const r = byId[id]; const a = ai.find((x) => x.id === id); console.log(`  ${id} ${r.title} (AI rank ${a ? a.rank : '-'}): ${r.defects} defect${r.defects === 1 ? "" : "s"} in this area, ${r.escaped} reached customers`); }
console.log('\nThe AI only saw the test titles and minutes. It could not see the defect history or the code changes.');
