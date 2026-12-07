// Puts the lab back to its starting state.
const fs = require('fs');
for (const p of ['.work', 'impact-map.json', 'test-results', 'playwright-report']) fs.rmSync(p, { recursive: true, force: true });
for (const f of fs.readdirSync('results')) if (f !== 'README.txt') fs.rmSync('results/' + f, { force: true });
fs.writeFileSync('selection-rules.json', JSON.stringify({ about: 'Rules for the change-based selector. runAllWhenChanged: any changed file whose path starts with one of these runs the full suite.', runAllWhenChanged: [] }, null, 2) + '\n');
console.log('Lab 11.1 reset: no map, no results and no rules. The demo store and the changes are unchanged.');
