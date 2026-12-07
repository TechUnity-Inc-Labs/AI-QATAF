// Step 2: load the defect reports the AI assistant drafted, one for each failure.
const { read, write, pad } = require('../lib/common');
const D = read('ai/drafts.json').drafts;
write('triage/drafts.json', { about: 'Working copy of the AI drafts. Steps 3 and 4 check and repair it.', drafts: D });
console.log('\nDRAFTS: one defect report per failure, written by an AI assistant (prompt in ai\\prompt.txt)\n');
for (const d of D) console.log('  ' + pad(d.id, 6) + pad(d.failure, 7) + d.title);
console.log(`\nDRAFTED ${D.length} defect reports. Saved in triage\\drafts.json. Open it to read them in full.\n`);
