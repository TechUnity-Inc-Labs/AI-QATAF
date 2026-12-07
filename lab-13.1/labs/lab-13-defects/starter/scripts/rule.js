// Step 6: change a triage rule.
//   npm run rule suggest-only on   (or off)
//   npm run rule merge-at 0.40
const { read, write } = require('../lib/common');
const [name, val] = process.argv.slice(2);
const r = read('triage-rules.json');
if (name === 'suggest-only' && (val === 'on' || val === 'off')) r.oldMatchesSuggestOnly = val === 'on';
else if (name === 'merge-at' && !isNaN(+val) && +val > 0 && +val < 1) r.mergeAt = +val;
else { console.error('Usage: npm run rule suggest-only on   (or off)\n       npm run rule merge-at 0.40'); process.exit(1); }
write('triage-rules.json', r);
if (name === 'merge-at') console.log(`\nRULE: drafts merge at similarity ${r.mergeAt.toFixed(2)} or more.\n`);
else console.log(`\nRULE: suggest-only is ${val.toUpperCase()}. ` + (r.oldMatchesSuggestOnly ? 'A match with a defect already in the tracker is only suggested; a person decides whether to merge.' : 'A close match with an open defect is merged automatically.') + '\n');
