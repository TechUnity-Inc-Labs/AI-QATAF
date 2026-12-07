// Step 2: run all 24 tests once on a clean copy of the store and keep the timings.
const fs = require('fs');
const S = require('../lib/store');
(async () => {
  S.freshCopy();
  const store = await S.start();
  console.log('\nRunning all 24 tests on a clean copy of the store. A browser runs in the background; this takes about a minute.\n');
  let r;
  try { r = await S.runSuite(`http://127.0.0.1:${S.PORT}`, 'results/full-run.json'); } finally { store.kill(); }
  for (const t of r.tests) console.log(`  ${t.ok ? 'passed' : 'FAILED'}  ${S.sec(t.ms).padStart(7)}  ${t.id}`);
  const ui = r.tests.filter((t) => t.id.startsWith('ui/'));
  console.log(`\nFULL SUITE: ${r.passed} passed, ${r.failed} failed. Test time ${S.sec(r.ms)} (UI tests ${S.sec(ui.reduce((s, t) => s + t.ms, 0))} of it).`);
  fs.writeFileSync('results/timings.json', JSON.stringify(Object.fromEntries(r.tests.map((t) => [t.id, t.ms])), null, 2));
  console.log('Saved the time of each test in results\\timings.json.\n');
})();
