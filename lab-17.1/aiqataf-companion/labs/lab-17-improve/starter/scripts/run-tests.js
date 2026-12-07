// npm test: runs every test in tests/ against the fixed store (release 2.3.1).
const { runTests, fs } = require('../lib/common');
const files = fs.readdirSync('tests').filter((f) => f.endsWith('.spec.ts')).map((f) => 'tests/' + f);
console.log(`\nRunning ${files.length} test file(s) against the store, release 2.3.1 (fixed)...\n`);
const r = runTests(files, '', 'test');
console.log(`\nRESULT: ${r.passed} passed, ${r.failed.length} failed${r.failed.length ? ': ' + r.failed.map((t) => t.split(' ')[0]).join(', ') : ''}\n`);
