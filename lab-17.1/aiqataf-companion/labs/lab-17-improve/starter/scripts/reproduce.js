// npm run reproduce: runs tests/inc-214.spec.ts on release 2.3 (defect on), then on 2.3.1 (fixed).
// A regression test is useful only if it fails on the broken release and passes on the fixed one.
const { runTests, write, exists } = require('../lib/common');
if (!exists('tests/inc-214.spec.ts')) { console.log('\nNOT YET: tests/inc-214.spec.ts does not exist. Run npm run draft INC-214 first.\n'); process.exit(0); }
console.log('\n1 of 2: release 2.3, with the INC-214 defect switched on. The test should FAIL.\n');
const a = runTests(['tests/inc-214.spec.ts'], 'stale-cart-badge', 'reproduce-2.3');
console.log('\n2 of 2: release 2.3.1, fixed. The test should PASS.\n');
const b = runTests(['tests/inc-214.spec.ts'], '', 'reproduce-2.3.1');
const ok = a.failed.length === 1 && b.failed.length === 0;
write('results/reproduce.json', { test: 'tests/inc-214.spec.ts', failsOnDefect: a.failed.length === 1, passesOnFix: b.failed.length === 0 });
console.log(ok ? '\nREPRODUCED: the test fails on release 2.3 and passes on 2.3.1. It catches INC-214 and guards the fix.\n'
  : `\nNOT REPRODUCED: release 2.3 ${a.failed.length ? 'failed' : 'passed'}, release 2.3.1 ${b.failed.length ? 'failed' : 'passed'}. A test that cannot tell the two releases apart does not guard the fix.\n`);
