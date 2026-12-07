// Change a review rule.
//   npm run rule keep-catchers on   (or off)
//   npm run rule min-saving 0.1
const { read, write } = require('../lib/common');
const [name, val] = process.argv.slice(2);
const r = read('review-rules.json');
if (name === 'keep-catchers' && (val === 'on' || val === 'off')) r.keepUniqueCatchers = val === 'on';
else if (name === 'min-saving' && val !== undefined && !isNaN(+val) && +val >= 0 && +val < 10) r.minSavingSeconds = +val;
else { console.error('Usage: npm run rule keep-catchers on   (or off)\n       npm run rule min-saving 0.1'); process.exit(1); }
write('review-rules.json', r);
if (name === 'keep-catchers') console.log(`\nRULE: keep-catchers is ${val.toUpperCase()}. ` + (r.keepUniqueCatchers ? 'A test that is the only one to catch a known defect is never suggested for retirement.' : 'Only coverage decides which tests are kept.') + '\n');
else console.log(`\nRULE: min-saving is ${r.minSavingSeconds} s. Only tests that take at least that long are suggested for retirement.\n`);
