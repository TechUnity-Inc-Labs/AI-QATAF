// npm run render P-GEN-1: shows the full prompt the AI receives, with the input file and the
// store facts filled in. Saves it in results/ so you can paste it into your own assistant.
const { write, exists, cardIds, current, fs } = require('../lib/common');
const { render } = require('../lib/render');
const id = process.argv[2];
if (!id || !cardIds().includes(id)) { console.log(`\nType a card ID, for example: npm run render P-GEN-1\nCards: ${cardIds().join(', ')}\n`); process.exit(0); }
const card = current(id); const { text, missing } = render(card);
if (missing.length) { console.log(`\nNOT RENDERED: the card needs store facts that have not been captured yet (${missing.join(', ')}). Run npm run context first.\n`); process.exit(0); }
fs.mkdirSync('results', { recursive: true });
const f = `results/rendered-${id}-v${card.meta.version}.txt`; fs.writeFileSync(f, text + '\n');
const lines = text.split('\n');
console.log(`\nRENDERED ${id} v${card.meta.version}: ${lines.length} lines, ${text.split(/\s+/).length} words. Saved in ${f}\n`);
console.log(lines.slice(0, 40).map((l) => '  | ' + l).join('\n') + (lines.length > 40 ? `\n  | ... (${lines.length - 40} more lines in the file)` : ''));
console.log('');
