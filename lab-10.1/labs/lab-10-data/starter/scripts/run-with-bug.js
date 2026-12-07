// Runs the tests against a fresh copy of the store with one defect switched on.
// Usage: npm run break:shipping   (orders of exactly $50.00 are wrongly charged shipping)
const { spawnSync } = require('child_process');
const fs = require('fs');
const bug = process.argv[2];
const rows = fs.existsSync('data/test-set.json') ? JSON.parse(fs.readFileSync('data/test-set.json', 'utf8')).length : 0;
console.log(`\nStarting the store with the defect "${bug}" switched on. Test set: ${rows} rows.\n`);
const r = spawnSync('npx', ['playwright', 'test'], { stdio: 'inherit', shell: true, env: { ...process.env, BUGS: bug } });
console.log(r.status === 0
  ? '\nAll tests passed: this test data did NOT catch the defect.\n'
  : '\nAt least one test failed: this test data CAUGHT the defect.\n');
process.exit(0);
