// Picks the smallest set of edge-case rows that still covers every PAIR of factor values
// (pairwise or 2-way coverage), and makes it the test set.
const { readJson, writeJson } = require('../lib/util');
const all = readJson('data/generated-edges.json', null);
if (!all) { console.log('\nRun "npm run edges" first.\n'); process.exit(0); }
const names = Object.keys(all[0].factors);
const pairsOf = (row) => {
  const out = [];
  for (let a = 0; a < names.length; a++) for (let b = a + 1; b < names.length; b++)
    out.push(`${names[a]}=${row.factors[names[a]]} & ${names[b]}=${row.factors[names[b]]}`);
  return out;
};
// Every pair that at least one possible row contains must be covered.
const universe = new Set(all.flatMap(pairsOf));
const uncovered = new Set(universe), chosen = [];
while (uncovered.size) {
  let best = null, gain = 0;
  for (const row of all) {
    const g = pairsOf(row).filter((p) => uncovered.has(p)).length;
    if (g > gain) { best = row; gain = g; }
  }
  chosen.push(best); pairsOf(best).forEach((p) => uncovered.delete(p));
}
const before = readJson('data/test-set.json', []);
chosen.sort((a, b) => a.id.localeCompare(b.id));
const coverage = (rows) => Math.round(100 * new Set(rows.flatMap(pairsOf).filter((p) => universe.has(p))).size / universe.size);
writeJson('data/test-set.json', chosen);
writeJson('data/minimize-report.json', { fromRows: all.length, toRows: chosen.length, pairs: universe.size, coverage: 100, previousTestSet: { rows: before.length, coverage: coverage(before) } });
console.log(`\nPairs of factor values the store can produce: ${universe.size}`);
console.log(`Previous test set: ${before.length} rows covering ${coverage(before)}% of those pairs.`);
console.log(`Minimized set:     ${chosen.length} rows covering 100% of those pairs (picked from ${all.length}).`);
console.log(`Rows with an order of exactly $50.00: ${chosen.filter((r) => r.factors.amount === 'exactly-50').map((r) => r.id).join(', ')}`);
console.log('The minimized set is now the test set (data\\test-set.json).\n');
