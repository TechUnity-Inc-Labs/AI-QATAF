// Step 5: compare the classifier with what people found the next morning.
const { classifyAll, read } = require('../lib/night');
const truth = read('night/morning-findings.json');
const cl = classifyAll();
const labels = ['application', 'data', 'test script', 'environment', 'flaky'];
const m = {};
let right = 0; const hidden = [], misrouted = [];
for (const f of cl) {
  const t = truth[f.job].label; m[t + '>' + f.label] = (m[t + '>' + f.label] || 0) + 1;
  if (t === f.label) right++;
  else if ((f.label === 'flaky' || f.label === 'environment') && !['flaky', 'environment'].includes(t)) hidden.push(f);
  else misrouted.push(f);
}
const H = { application: 'app', data: 'data', 'test script': 'script', environment: 'env', flaky: 'flaky' };
console.log('\n  Rows: found next morning. Columns: what the classifier said.\n');
console.log('  ' + ''.padEnd(13) + labels.map((l) => H[l].padStart(8)).join(''));
for (const t of labels) console.log('  ' + t.padEnd(13) + labels.map((l) => String(m[t + '>' + l] || '.').padStart(8)).join(''));
console.log(`\nCHECK: ${right} of ${cl.length} failures labeled correctly (${Math.round(100 * right / cl.length)}%).`);
for (const f of hidden) console.log(`  HIDDEN: ${f.id} ${f.job} ${f.test} was labeled ${f.label.toUpperCase()}, but it is a real ${truth[f.job].label} problem: ${truth[f.job].note}`);
for (const f of misrouted) console.log(`  MISROUTED: ${f.id} ${f.job} ${f.test} went to "${f.owner}" as ${f.label.toUpperCase()}; it is ${truth[f.job].label}.`);
console.log(hidden.length ? `${hidden.length} real failure${hidden.length > 1 ? 's were' : ' was'} dismissed as noise. That is the most costly mistake a classifier can make.\n` : 'No real failure was dismissed as noise.' + (misrouted.length ? ' Misrouted failures are still seen, by the wrong person first.\n' : '\n'));
require('fs').mkdirSync('triage', { recursive: true });
require('fs').writeFileSync('triage/check.json', JSON.stringify({ right, total: cl.length, matrix: m, hidden: hidden.map((f) => f.id), misrouted: misrouted.map((f) => f.id) }, null, 2));
