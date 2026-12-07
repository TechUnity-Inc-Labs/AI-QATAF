// npm run bugs: which planted bugs would each set of scenarios catch?
const fs = require('fs');
const path = require('path');
const { LAB, WORK, BUGS, read, check, catches } = require('./lib');
const sets = [
  ['AI first draft', path.join(LAB, 'captured-ai-output', 'ai-draft.feature')],
  ['AI draft + 40 more', path.join(LAB, 'captured-ai-output', 'ai-bulk.feature')],
  ['AI expanded set', path.join(LAB, 'captured-ai-output', 'ai-expanded.feature')],
  ['Your reviewed set', WORK],
].filter(([, f]) => fs.existsSync(f));
console.log('\nSix versions of the cart each contain one planted bug:');
for (const [b, t] of Object.entries(BUGS)) console.log(`  ${b}  ${t}`);
console.log('\nSet                   Scenarios   Bugs caught   Caught');
for (const [name, file] of sets) {
  const f = read(file); const c = catches(f);
  const got = c.filter((x) => x.by.length);
  console.log(`${name.padEnd(22)}${String(f.scenarios.length).padStart(9)}${(got.length + ' of 6').padStart(14)}   ${got.map((x) => x.bug).join(' ') || '-'}`);
}
const mine = catches(read(WORK));
console.log('\nWhich of your scenarios caught each bug:');
for (const x of mine) console.log(`  ${x.bug}  ${x.by.length ? x.by.join(', ') : 'NOT CAUGHT'}`);
