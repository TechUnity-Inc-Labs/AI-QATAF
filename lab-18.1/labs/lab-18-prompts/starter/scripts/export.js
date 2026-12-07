// npm run export: builds the shareable prompt library from the current cards, but only
// if every current card passed all its checks in the last npm run eval.
const { fs, read, write, exists, cardIds, current, lintCard } = require('../lib/common');
if (!exists('results/eval.json')) { console.log('\nNOT EXPORTED: run npm run eval first, so the library is checked before it is shared.\n'); process.exit(0); }
const ev = read('results/eval.json'); const blocked = [];
for (const id of cardIds()) {
  const c = current(id); const row = ev.rows.find((r) => r.id === id && r.version === c.meta.version);
  if (!row) blocked.push(`${id} v${c.meta.version} has not been evaluated (run npm run eval again)`);
  else if (row.passed < row.checks) blocked.push(`${id} v${c.meta.version} failed ${row.failed.join(', ')}`);
  else if (lintCard(c).length) blocked.push(`${id} v${c.meta.version} is missing parts`);
}
if (blocked.length) { console.log(`\nNOT EXPORTED. Every card must pass before the library is shared:\n  ${blocked.join('\n  ')}\n`); process.exit(0); }
const cards = cardIds().map((id) => current(id));
let md = `# AI-QATAF prompt library (Tinker Supply team edition)\n\nExported ${ev.date}. ${cards.length} cards, each checked by npm run eval and reviewed by a named person.\nPlaceholders such as {{ui}} are filled with your own system's facts before use.\n`;
for (const c of cards) {
  md += `\n---\n\n## ${c.meta.id} v${c.meta.version}: ${c.meta.title}\n\nPattern: ${c.meta.pattern}. Owner: ${c.meta.owner}. Reviewed by: ${c.meta.reviewedBy} on ${c.meta.date}. Checks: ${c.meta.checks.join(', ')}.\n`;
  for (const s of ['Role', 'Context', 'Task', 'Constraints', 'Output format', 'Checks']) md += `\n### ${s}\n${c.sections[s]}\n`;
}
fs.mkdirSync('dist', { recursive: true }); fs.writeFileSync('dist/prompt-library.md', md);
write('dist/prompt-library.json', cards.map((c) => ({ ...c.meta, sections: c.sections })));
console.log(`\nEXPORTED ${cards.length} cards: dist/prompt-library.md (to read) and dist/prompt-library.json (for tools).`);
console.log(cards.map((c) => `  ${c.meta.id} v${c.meta.version}  ${c.meta.pattern.padEnd(16)} reviewed by ${c.meta.reviewedBy}`).join('\n') + '\n');
