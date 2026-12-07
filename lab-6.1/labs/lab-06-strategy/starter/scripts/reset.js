// npm run reset: put weights.json and context.json back to how the lab started
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
fs.copyFileSync(path.join(root, 'extras', 'weights-balanced.json'), path.join(root, 'weights.json'));
fs.writeFileSync(path.join(root, 'context.json'), JSON.stringify({ about: 'Facts the team knows that are not in any data file.', decisions: {} }, null, 2) + '\n');
for (const f of ['backlog.html', 'backlog.csv', 'backlog-approved.md']) fs.rmSync(path.join(root, f), { force: true });
console.log('The lab is back at its starting point.');
