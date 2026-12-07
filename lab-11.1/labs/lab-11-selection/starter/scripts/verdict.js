// Step 8: add up the shadow runs and decide whether selection is ready to run on its own.
const fs = require('fs');
const S = require('../lib/store');
const LOG = 'results/shadow-log.json';
if (!fs.existsSync(LOG)) { console.error('No shadow runs yet. Run npm run shadow first (step 5).'); process.exit(1); }
const log = JSON.parse(fs.readFileSync(LOG, 'utf8'));
const ids = Object.keys(log).sort();
let sel = 0, full = 0, selMs = 0, fullMs = 0, failures = 0, missed = 0;
console.log('\n  Change  Selected  Test time (selected of full)  Full-suite failures  Missed by selection');
for (const id of ids) {
  const x = log[id];
  sel += x.selected; full += 24; selMs += x.selectedMs; fullMs += x.fullMs; failures += x.fullFailed.length; missed += x.missed.length;
  console.log(`  ${id.padEnd(6)}  ${String(x.selected).padStart(2)}/24     ${(S.sec(x.selectedMs) + ' of ' + S.sec(x.fullMs)).padEnd(28)}  ${String(x.fullFailed.length).padStart(10)}           ${x.missed.length ? x.missed.length + '  <-- ' + x.file : '0'}`);
}
const saved = fullMs ? Math.round(100 * (1 - selMs / fullMs)) : 0;
const ready = missed === 0 && ids.length >= 6;
const report = { changes: ids.length, testsSelected: sel, testsInFullRuns: full, selectedSeconds: +(selMs / 1000).toFixed(1), fullSeconds: +(fullMs / 1000).toFixed(1), timeSavedPercent: saved, failuresFound: failures, failuresMissed: missed, verdict: ready ? 'READY FOR A TRIAL' : 'NOT READY' };
fs.writeFileSync('results/shadow-report.json', JSON.stringify(report, null, 2));
console.log(`\nTOTAL: selection ran ${sel} of ${full} tests (${Math.round(100 * sel / full)}%) and ${saved}% less test time. The full suite found ${failures} failures; selection missed ${missed}.`);
console.log(ready
  ? 'VERDICT: READY FOR A TRIAL. Selection caught every failure in these changes. Run it on every change, and keep the full suite nightly and before every release.'
  : `VERDICT: NOT READY. ${missed ? 'Selection missed ' + missed + ' failure' + (missed > 1 ? 's' : '') + '. Find the cause, fix the rules and shadow the change again.' : 'Shadow all six changes first.'}`);
console.log('Saved in results\\shadow-report.json.\n');
