// Puts the lab back to its starting state.
const fs = require('fs');
for (const p of ['triage', 'defects']) fs.rmSync(p, { recursive: true, force: true });
fs.mkdirSync('triage'); fs.mkdirSync('defects');
fs.writeFileSync('triage/README.txt', 'This folder starts empty. The steps write their working files here.\n');
fs.writeFileSync('defects/README.txt', 'This folder starts empty. Step 9 writes the filed defects here.\n');
const r = JSON.parse(fs.readFileSync('triage-rules.json', 'utf8'));
r.mergeAt = 0.3; r.oldMatchesSuggestOnly = false;
fs.writeFileSync('triage-rules.json', JSON.stringify(r, null, 2) + '\n');
console.log('Lab 13.1 reset: no drafts, no groups, no defects and the original triage rules.');
