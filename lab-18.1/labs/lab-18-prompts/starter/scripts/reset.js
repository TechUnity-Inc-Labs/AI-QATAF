// npm run reset: puts Lab 18.1 back to its starting state.
const { fs } = require('../lib/common');
const v1 = 'prompts/history/P-GEN-1.v1.md';
if (fs.existsSync(v1)) { fs.copyFileSync(v1, 'prompts/P-GEN-1.md'); fs.rmSync(v1); }
for (const f of fs.readdirSync('prompts/history')) if (/^P-GEN-1\.v\d+\.md$/.test(f)) fs.rmSync('prompts/history/' + f);
fs.writeFileSync('prompts/CHANGELOG.md', '# Prompt library change log (oldest first)\n\n- 2026-10-19 P-DES-1 v2: techniques, coverage of every criterion, JSON output. Reviewer Dana Lee.\n- 2026-10-21 P-DAT-1 v2: real products and prices, stock and limits. Reviewer Dana Lee.\n- 2026-10-23 P-TRI-1 v2: five categories, quoted evidence, JSON output. Reviewer Ken Ito.\n- 2026-10-26 P-REP-1 v2: grounded in the results, word limit, no sales language. Reviewer Sam Ortiz.\n');
for (const d of ['dist', 'context/store-ui.json', 'context/products.json', 'test-results']) fs.rmSync(d, { recursive: true, force: true });
fs.mkdirSync('tests/generated', { recursive: true });
for (const f of fs.readdirSync('tests/generated')) if (f.endsWith('.spec.ts')) fs.rmSync('tests/generated/' + f);
for (const f of fs.readdirSync('results')) if (f !== 'README.txt') fs.rmSync('results/' + f, { recursive: true, force: true });
console.log('\nLab 18.1 reset: P-GEN-1 is back at version 1, no store facts, no results and no export.\n');
