// npm run reset: puts Lab 17.1 back to its starting state.
const { fs, read, write } = require('../lib/common');
for (const f of ['tests/inc-214.spec.ts', 'tests/j3-guest-checkout.spec.ts']) fs.rmSync(f, { force: true });
for (const f of fs.readdirSync('results')) if (f !== 'README.txt') fs.rmSync('results/' + f, { recursive: true, force: true });
fs.rmSync('test-results', { recursive: true, force: true });
write('kb/entries.json', read('kb/entries.json').filter((e) => Number(e.id.slice(3)) <= 12));
console.log('\nLab 17.1 reset: the four journey tests, no AI drafts in tests, no results and 12 knowledge base entries.\n');
