// Puts the lab back to its starting state.
const fs = require('fs');
for (const p of ['triage', 'reports']) fs.rmSync(p, { recursive: true, force: true });
fs.mkdirSync('reports');
fs.writeFileSync('reports/README.txt', 'This folder starts empty. Steps 8 and 9 write the engineer report and the executive summary here.\n');
const r = JSON.parse(fs.readFileSync('classifier-rules.json', 'utf8'));
r.flakyNeedsSignature = false;
fs.writeFileSync('classifier-rules.json', JSON.stringify(r, null, 2) + '\n');
console.log('Lab 12.1 reset: no classifications, no reports and the original classifier rules.');
