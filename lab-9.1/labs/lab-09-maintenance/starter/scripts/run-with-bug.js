// Runs the lab tests against a fresh copy of the store with one UI change switched on.
// Usage: npm run break:search   or   npm run break:checkout
const { spawnSync } = require('child_process');
const fs = require('fs');
const [bug, ...rest] = process.argv.slice(2);
const mode = JSON.parse(fs.readFileSync('healing-rules.json', 'utf8')).mode;
console.log(`\nStarting the store with the change "${bug}" switched on. Self-healing mode: ${mode}.\n`);
const r = spawnSync('npx', ['playwright', 'test', ...rest], { stdio: 'inherit', shell: true, env: { ...process.env, BUGS: bug } });
console.log(r.status === 0 ? '\nAll tests passed.' : '\nAt least one test failed.');
console.log('Run "npm run heals" to see what the healer did.\n');
process.exit(0);
