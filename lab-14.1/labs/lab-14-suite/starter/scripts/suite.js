// Step 1: the suite as it runs every night.
const { tests, pad, secs, pct, history } = require('../lib/common');
const T = tests(); const total = T.reduce((s, t) => s + t.seconds, 0);
console.log('\nTHE SUITE: the 24 reference tests for Tinker Supply\n');
console.log(pad('ID', 5) + pad('Type', 5) + pad('Seconds', 9) + 'Test');
for (const t of T) console.log(pad(t.id, 5) + pad(t.type, 5) + pad(t.seconds.toFixed(3), 9) + t.title);
const ui = T.filter((t) => t.type === 'UI'); const uiS = ui.reduce((s, t) => s + t.seconds, 0);
console.log(`\n${T.length - ui.length} API tests and ${ui.length} UI tests. One run takes ${secs(total)}; the ${ui.length} UI tests take ${secs(uiS)} of it (${pct(uiS / total)}).`);
console.log(`History: ${history().nights.length} nights of results in history\\nights.json.\n`);
console.log(`SUITE: 24 tests, ${secs(total)} a run, ${history().nights.length} nights of history.\n`);
