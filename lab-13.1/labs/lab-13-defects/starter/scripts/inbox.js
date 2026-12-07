// Step 1: what is waiting to become a defect.
const { failures, tracker, pad } = require('../lib/common');
const F = failures();
console.log('\nINBOX: application failures confirmed by the Domain 7 triage (Lab 12.1)\n');
console.log('  ' + pad('Failure', 9) + pad('Night', 12) + pad('Branch', 32) + 'Test');
for (const f of F) console.log('  ' + pad(f.id, 9) + pad(f.night, 12) + pad(f.branch, 32) + f.test);
const nights = new Set(F.map((f) => f.night)).size, branches = new Set(F.map((f) => f.branch)).size;
const T = tracker();
console.log(`\nTRACKER: ${T.length} open defects: ` + T.map((t) => t.id).join(', ') + '. Open tracker\\open-defects.json to read them.');
console.log(`\nINBOX: ${F.length} failures from ${nights} nights on ${branches} branches, waiting to become defects.\n`);
