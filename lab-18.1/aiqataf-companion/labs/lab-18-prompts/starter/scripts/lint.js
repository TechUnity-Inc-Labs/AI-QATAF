// npm run lint: checks that every current prompt card has all six parts, a named
// reviewer, and the store facts it needs ({{ui}}, {{products}} or {{rules}}).
const { cardIds, current, lintCard } = require('../lib/common');
const ids = cardIds(); let ok = 0;
console.log(`\nPROMPT LIBRARY: ${ids.length} cards\n`);
for (const id of ids) {
  const c = current(id); const p = lintCard(c);
  if (!p.length) ok++;
  console.log(`  ${p.length ? 'MISSING ' : 'COMPLETE'}  ${id} v${c.meta.version}  ${c.meta.pattern}: ${c.meta.title}${p.length ? '\n            ' + p.join('\n            ') : ''}`);
}
console.log(`\nRESULT: ${ok} of ${ids.length} cards complete.${ok < ids.length ? ' A card that is missing parts gives the AI room to guess.' : ''}\n`);
