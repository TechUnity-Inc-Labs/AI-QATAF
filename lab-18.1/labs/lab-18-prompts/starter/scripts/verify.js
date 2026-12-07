// npm run verify P-GEN-1     checks the recorded AI output for the card's current version
// npm run verify P-GEN-1@1   checks the output for version 1
const { exists, cardIds, versionCard, current, outputFile, lintCard } = require('../lib/common');
const { check } = require('../lib/checks');
const [id, v] = String(process.argv[2] || '').split('@');
if (!cardIds().includes(id)) { console.log(`\nType a card ID, for example: npm run verify P-GEN-1\nCards: ${cardIds().join(', ')}\n`); process.exit(0); }
if (!exists('context/store-ui.json')) { console.log('\nNOT VERIFIED: the store facts have not been captured yet. Run npm run context first.\n'); process.exit(0); }
const ver = v ? Number(v) : current(id).meta.version; const card = versionCard(id, ver);
if (!card) { console.log(`\n${id} has no version ${ver}.\n`); process.exit(0); }
const problems = lintCard(card);
if (ver > 1 && problems.length) { console.log(`\nNOT VERIFIED: ${id} v${ver} is missing parts (${problems.join('; ')}). Finish the card first (step 5); npm run lint shows what is missing.\n`); process.exit(0); }
const out = outputFile(id, ver);
console.log(`\nVERIFYING ${id} v${ver} (${card.meta.pattern}): the AI's recorded output ${out}`);
if (problems.length) console.log(`Note: this card is missing parts: ${problems.join('; ')}.`);
if (card.meta.checks.some((c) => c === 'runs-green')) console.log('Running the test in Playwright. This takes up to a minute...');
const res = check(card, out); const passed = res.filter((r) => r.ok).length;
for (const r of res) console.log(`  ${r.ok ? 'PASS' : 'FAIL'}  ${r.name.padEnd(18)} ${r.detail}`);
console.log(`\nRESULT: ${passed} of ${res.length} checks passed. ${passed === res.length ? 'A person can now review the output.' : 'Do not use this output. Improve the prompt, not the output.'}\n`);
