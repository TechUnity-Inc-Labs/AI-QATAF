// Runs the tests against a copy of the store with one known bug switched on.
// Usage: npm run check:shipping   (see package.json for the other checks)
const { spawnSync } = require('child_process');
const [bug, ...rest] = process.argv.slice(2);
console.log(`\nStarting the store with the bug "${bug}" switched on, then running the tests...\n`);
const result = spawnSync('npx', ['playwright', 'test', ...rest], {
  stdio: 'inherit',
  shell: true,
  env: { ...process.env, BUGS: bug },
});
console.log(result.status === 0
  ? `\nAll tests passed. The tests did NOT notice the "${bug}" bug.\n`
  : `\nAt least one test failed. The tests caught the "${bug}" bug.\n`);
process.exit(0);
