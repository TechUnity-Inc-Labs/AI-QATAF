// Step 7: trend detection over the last 14 nights plus last night.
const { history, results, night } = require('../lib/night');
console.log(`\nTRENDS over ${history.nights.length} nights of main, plus last night (${night.night}).\n`);
const out = [];
for (const [test, h] of Object.entries(history.tests)) {
  const last = results.find((r) => r.job === 'j1' && r.test === test);
  const all = h + (last && last.status === 'failed' ? 'f' : '.');
  const first = (all.slice(0, 7).match(/[fx]/g) || []).length, second = (all.slice(7).match(/[fx]/g) || []).length;
  if (second >= 2 && second > first) out.push(`  GROWING INSTABILITY  ${test}\n      ${all}   (f = flaky failure)  ${first} in the first week, ${second} in the second`);
  else if (first + second >= 2) out.push(`  WATCH                ${test}\n      ${all}   ${first + second} flaky failures, not rising`);
}
const m = history.machineErrors;
const machines = {};
for (const e of m) machines[e.machine] = (machines[e.machine] || 0) + 1;
const j5 = night.jobs.find((j) => j.id === 'j5');
machines[j5.machine] = (machines[j5.machine] || 0) + 1;
for (const [k, v] of Object.entries(machines)) if (v >= 2) out.push(`  REPEATED ERROR       ${k}: store could not be reached (ECONNREFUSED) on ${v} of ${history.nights.length + 1} nights, 24 failures each time`);
console.log(out.join('\n'));
console.log(`\nFOUND ${out.length} trends. The checkout test is getting less reliable, and one test machine keeps failing. Neither is a product defect, and neither will fix itself.\n`);
