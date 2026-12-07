// Steps 2, 4 and 7: what the suite-review assistant suggests, under the current rules.
const { tests, byId, rules, write, read, pad, secs, pct, sum, greedyKeep, covered, uniqueCatchers, coverage } = require('../lib/common');
const R = rules(); const T = byId(); const all = tests().map((t) => t.id);
let keep = greedyKeep();
if (R.keepUniqueCatchers) for (const id of uniqueCatchers()) if (!keep.includes(id)) keep.push(id);
const retire = all.filter((id) => !keep.includes(id) && T[id].seconds >= R.minSavingSeconds);
const after = all.filter((id) => !retire.includes(id));
const notes = read('ai/review-notes.json').notes;
const total = sum(all);
console.log(`\nRULES: keep-catchers ${R.keepUniqueCatchers ? 'ON' : 'OFF'}, min-saving ${R.minSavingSeconds} s\n`);
console.log(`The assistant keeps ${keep.length} tests that together cover the store: ${keep.join(', ')}.`);
console.log(`\nSUGGESTED TO RETIRE (${retire.length}):`);
for (const id of retire) console.log('  ' + pad(id, 5) + pad(T[id].type, 5) + pad(T[id].seconds.toFixed(3) + ' s', 9) + T[id].title);
console.log(`\nAssistant's note: ${R.minSavingSeconds > 0 ? notes.cost : notes.coverage}`);
console.log(`\nSUGGESTION: retire ${retire.length} of ${all.length} tests. Coverage stays at ${covered(after)} of ${coverage().totalStatements} statements (all 24 tests: ${covered(all)}). A run falls from ${secs(total)} to ${secs(sum(after))} (-${pct(1 - sum(after) / total)}).\n`);
write('plan/suggestion.json', { rules: R, keep, retire, after });
