// Step 4: noise elimination. Group failures that share one cause into problems.
const { classifyAll, problems } = require('../lib/night');
const cl = classifyAll();
const ps = problems(cl);
console.log('');
for (const p of ps) console.log(`  ${p.id}  ${p.label.toUpperCase().padEnd(12)} ${String(p.failures.length).padStart(2)} failure${p.failures.length > 1 ? 's' : ' '}  ${p.branch.padEnd(32)} -> ${p.owner}`);
const noise = ps.filter((p) => p.label === 'flaky' || p.label === 'environment');
console.log(`\nPROBLEMS: ${cl.length} failures are ${ps.length} problems. ${noise.length} of them (${noise.reduce((s, p) => s + p.failures.length, 0)} failures) are labeled noise: flaky or environment.\n`);
