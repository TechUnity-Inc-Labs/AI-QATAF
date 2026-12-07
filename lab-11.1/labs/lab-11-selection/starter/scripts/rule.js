// Step 7: add or remove a "run everything" rule. Usage: npm run rule add data/   |  npm run rule remove data/  |  npm run rule
const fs = require('fs');
const [cmd, p] = process.argv.slice(2);
const r = JSON.parse(fs.readFileSync('selection-rules.json', 'utf8'));
r.runAllWhenChanged = r.runAllWhenChanged || [];
if (cmd === 'add' && p) { const x = p.replace(/\\/g, '/'); if (!r.runAllWhenChanged.includes(x)) r.runAllWhenChanged.push(x); }
else if (cmd === 'remove' && p) r.runAllWhenChanged = r.runAllWhenChanged.filter((x) => x !== p.replace(/\\/g, '/'));
fs.writeFileSync('selection-rules.json', JSON.stringify(r, null, 2) + '\n');
console.log(`\nRULES: a change to any file under ${r.runAllWhenChanged.length ? r.runAllWhenChanged.join(', ') : '(nothing yet)'} runs the full suite.\n`);
