// npm test: runs tests/cart-rules.spec.ts against the Tinker Supply store (API tests, no browser).
const { spawnSync } = require('child_process');
const { fs, read, audit, fileId, TEST_FILE } = require('../lib/common');
fs.rmSync('results/last-run.json', { force: true });
console.log(`\nRunning ${TEST_FILE} against the store...\n`);
spawnSync('npx', ['playwright', 'test'], { stdio: 'inherit', shell: true });
if (!fs.existsSync('results/last-run.json')) { console.log('\nPlaywright did not write results/last-run.json. See the troubleshooting panel in the lab.\n'); process.exit(1); }
const s = read('results/last-run.json').stats;
const line = `${s.expected} passed, ${s.unexpected} failed, ${s.skipped} skipped`;
audit('test runner', 'tool', 'run tests', `${TEST_FILE} (${fileId()})`, line);
console.log(`\nRESULT: ${line}\n`);
