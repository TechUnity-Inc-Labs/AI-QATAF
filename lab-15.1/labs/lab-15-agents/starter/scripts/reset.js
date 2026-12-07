// Puts the lab back to its starting state.
const fs = require('fs');
const clear = (dir, note) => { fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir); fs.writeFileSync(`${dir}/README.txt`, note + '\n'); };
clear('specs', 'The planner writes its test plan here (npm run plan).');
clear('patches', 'The healer writes its suggested patches here (npm run heal).');
clear('log', 'Every agent action and every human decision is written to log/activity.jsonl.');
clear('results', 'Playwright writes the result of the last test run here.');
fs.rmSync('tests/orders.spec.ts', { force: true });
fs.rmSync('test-results', { recursive: true, force: true });
const cfg = fs.readFileSync('playwright.config.ts', 'utf8').replace(/retries: \d+,/, 'retries: 0,');
fs.writeFileSync('playwright.config.ts', cfg);
console.log('Lab 15.1 reset: no plan, no decisions, no generated tests, no patches and an empty activity log.');
