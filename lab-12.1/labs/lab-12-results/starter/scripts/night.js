// Step 2: what happened last night?
const { night, results } = require('../lib/night');
console.log(`\nNIGHT OF ${night.night}: ${night.jobs.length} jobs, one per branch, each running the 24 reference tests.\n`);
console.log('  Job  Branch                            Change                                   Passed  Failed');
for (const j of night.jobs) {
  const r = results.filter((x) => x.job === j.id);
  console.log(`  ${j.id}   ${j.branch.padEnd(32)}  ${j.change.padEnd(40)} ${String(r.filter((x) => x.status === 'passed').length).padStart(5)}  ${String(r.filter((x) => x.status === 'failed').length).padStart(6)}`);
}
const f = results.filter((x) => x.status === 'failed').length;
console.log(`\nTOTAL: ${results.length} test results, ${results.length - f} passed, ${f} failed (pass rate ${(100 * (results.length - f) / results.length).toFixed(1)}%).\n`);
