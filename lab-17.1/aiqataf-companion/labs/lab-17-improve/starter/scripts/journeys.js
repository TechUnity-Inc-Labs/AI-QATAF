// npm run journeys: how often customers follow each journey (production/sessions.jsonl)
// and whether a test in tests/ names it. Coverage is weighted by how many sessions follow each journey:
// sessions on journeys with a test, divided by sessions on all journeys (a session can follow several).
const { journeyCoverage } = require('../lib/common');
const c = journeyCoverage();
console.log(`\nUSER JOURNEYS in ${c.total} production sessions (illustrative data), most common first`);
console.log('  Journey                                              Sessions  Share  Test');
c.rows.forEach((r) => console.log(`  ${(r.id + '  ' + r.name).padEnd(53)}${String(r.sessions).padStart(8)}  ${String(r.share).padStart(4)}%  ${r.covered ? 'yes' : 'NONE'}`));
const base = journeyCoverage('journeys.spec.ts').coverage;
console.log(`\nJOURNEY COVERAGE: ${c.coverage}% of journey sessions follow a journey that has a test (${base}% for the original journey suite).`);
const gap = c.rows.find((r) => !r.covered);
console.log(gap ? `Largest gap: ${gap.id} ${gap.name}, ${gap.share}% of sessions, no test.\n` : 'Every journey has a test.\n');
