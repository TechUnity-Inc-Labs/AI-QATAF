// npm test        runs tests/orders.spec.ts against the normal store
// npm run trap    runs it against a store with the "rename-submit" defect switched on
const { spawnSync } = require('child_process');
const { fs, need, read, log, write } = require('../lib/common');
need('tests/orders.spec.ts', 'npm run generate');
const bug = process.argv[2] || '';
fs.rmSync('results/last-run.json', { force: true });
console.log(bug ? `\nStarting the store with the defect "${bug}" switched on, then running the tests...\n` : '\nRunning tests/orders.spec.ts against the store...\n');
spawnSync('npx', ['playwright', 'test', 'tests/orders.spec.ts'], { stdio: 'inherit', shell: true, env: { ...process.env, BUGS: bug } });
if (!fs.existsSync('results/last-run.json')) { console.log('\nPlaywright did not write results/last-run.json. See the troubleshooting table in the lab.\n'); process.exit(1); }
const r = read('results/last-run.json'); const out = [];
const walk = (s) => { (s.specs || []).forEach((sp) => out.push({ title: sp.title, ok: sp.ok })); (s.suites || []).forEach(walk); };
r.suites.forEach(walk);
const failed = out.filter((t) => !t.ok);
write('results/last-mode.json', { store: bug || 'normal', failed: failed.map((t) => t.title) });
log('runner', 'run orders.spec.ts', bug ? `${bug} store` : 'normal store', `${out.length - failed.length} passed, ${failed.length} failed`);
console.log(`\nRESULT: ${out.length - failed.length} passed, ${failed.length} failed${failed.length ? ': ' + failed.map((t) => t.title.split(' ')[0]).join(', ') + '. Next: npm run heal' : ''}\n`);
