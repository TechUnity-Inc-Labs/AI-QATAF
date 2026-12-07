// Fills a card's {{placeholders}} with the input file and the store facts in context/.
const { fs, read, exists } = require('./common');

function facts(name) {
  if (name === 'rules') return fs.readFileSync('context/store-rules.md', 'utf8').trim();
  if (!exists('context/store-ui.json')) return null;
  if (name === 'products') return read('context/products.json').map((p) => `${p.id} ${p.name}, $${p.price.toFixed(2)}, ${p.stock ? p.stock + ' in stock' : 'OUT OF STOCK'}`).join('\n');
  if (name === 'ui') {
    const ui = read('context/store-ui.json'); const lines = [`Store facts captured ${ui.capturedAt}:`];
    for (const [p, f] of Object.entries(ui.pages)) {
      const parts = [];
      if (f.headings.length) parts.push('headings: ' + f.headings.slice(0, 3).join(' | ') + (f.headings.length > 3 ? ' | (one per product)' : ''));
      if (f.labels.length) parts.push('labels: ' + f.labels.join(' | '));
      if (f.buttons.length) parts.push('buttons: ' + f.buttons.slice(0, 3).join(' | ') + (f.buttons.length > 3 ? ' | (one per product)' : ''));
      if (f.dataFields.length) parts.push('data fields: ' + f.dataFields.join(' | '));
      lines.push(`Page ${p}: ${parts.join('; ')}`);
    }
    return lines.join('\n');
  }
  return null;
}

function render(card) {
  const sections = ['Role', 'Context', 'Task', 'Constraints', 'Output format'];
  let text = sections.filter((s) => card.sections[s]).map((s) => `${s.toUpperCase()}\n${card.sections[s]}`).join('\n\n');
  const missing = [];
  text = text.replace(/\{\{(\w+)\}\}/g, (all, name) => {
    if (name === 'input') return fs.readFileSync(card.meta.input, 'utf8').trim();
    const f = facts(name); if (f === null) { missing.push(name); return all; } return f;
  });
  return { text, missing };
}
module.exports = { render, facts };
