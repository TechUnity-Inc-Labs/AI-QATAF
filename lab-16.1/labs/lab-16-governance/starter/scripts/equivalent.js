// A person marks a surviving mutant as equivalent: it changes the code but cannot change any result.
// Usage: npm run equivalent M10 "cents() rounds the same way"
const { read, write, need, audit } = require('../lib/common');
need('results/mutation.json', 'npm run mutate');
const [raw, ...why] = process.argv.slice(2); const id = String(raw || '').toUpperCase(); const reason = why.join(' ').trim();
const mr = read('results/mutation.json'); const r = mr.results.find((x) => x.id === id);
if (!r || !reason) { console.log('\nUsage: npm run equivalent M10 "your reason"\n'); process.exit(1); }
if (r.status !== 'SURVIVED') { console.log(`\nNOT MARKED: ${id} is ${r.status}. Only a surviving mutant can be marked equivalent.\n`); process.exit(1); }
const othersOpen = mr.results.filter((x) => x.status === 'SURVIVED' && x.id !== id).length;
mr.equivalent = { ...(mr.equivalent || {}), [id]: reason }; r.status = 'EQUIVALENT';
const eq = Object.keys(mr.equivalent).length; mr.score = Math.round((mr.killed / (mr.total - eq)) * 100);
write('results/mutation.json', mr);
audit('reviewer', 'person', 'mark equivalent', id, 'equivalent', { reason });
console.log(`\nMARKED EQUIVALENT: ${id}. Reason recorded: "${reason}"`);
console.log(`MUTATION SCORE: ${mr.killed} of ${mr.total - eq} mutants killed (${mr.score}%).${othersOpen ? ` ${othersOpen} other mutants still survive.` : ''}\n`);
