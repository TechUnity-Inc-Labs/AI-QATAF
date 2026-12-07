// Step 3: label every failure: application, environment, test script, data or flaky.
const fs = require('fs');
const { classifyAll } = require('../lib/night');
const cl = classifyAll();
fs.mkdirSync('triage', { recursive: true });
fs.writeFileSync('triage/classified.json', JSON.stringify(cl, null, 2));
const short = (t) => t.replace('.spec.ts > ', ': ');
let last = '';
for (const f of cl) {
  if (f.job === 'j5' && last === 'j5') continue;
  const n = f.job === 'j5' ? cl.filter((x) => x.job === 'j5').length : 0;
  console.log(`  ${f.id}  ${f.job}  ${f.label.toUpperCase().padEnd(12)} ${n ? `(and ${n - 1} more in j5, same label) ` : ''}${short(f.test)}\n                       why: ${f.reason}`);
  last = f.job;
}
const counts = {};
for (const f of cl) counts[f.label] = (counts[f.label] || 0) + 1;
console.log(`\nCLASSIFIED ${cl.length} failures: ` + Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', ') + '. Saved in triage\\classified.json.\n');
