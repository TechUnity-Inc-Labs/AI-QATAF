// npm run context: add the team's business context (extras/business-context.json) to context.json
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const extra = JSON.parse(fs.readFileSync(path.join(root, 'extras', 'business-context.json'), 'utf8'));
fs.writeFileSync(path.join(root, 'context.json'), JSON.stringify(extra, null, 2) + '\n');
console.log('Added three team decisions to context.json:\n');
for (const [id, d] of Object.entries(extra.decisions)) console.log(`  ${id}  ${d.decision}\n         Why: ${d.reason}\n`);
console.log('Scoring again with the new setting...');
require('./score');
