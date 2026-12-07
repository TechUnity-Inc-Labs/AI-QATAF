// npm run scorecard: did the team close the loop on INC-214 and on its largest journey gap?
const { read, exists, journeyCoverage, kb, write } = require('../lib/common');
const rows = [];
const rep = exists('results/reproduce.json') ? read('results/reproduce.json') : null;
rows.push(['Escaped defect INC-214 has a test that reproduces it', rep && rep.failsOnDefect && rep.passesOnFix, rep ? 'fails on 2.3, passes on 2.3.1' : 'not yet: npm run reproduce']);
const runs = exists('results/runs.json') ? read('results/runs.json') : [];
const last = runs.filter((r) => r.label === 'test').pop();
const inSuite = !!(last && last.tests.some((t) => /@INC-214/.test(t)) && last.failed.length === 0);
rows.push(['The test runs in the release suite, and the suite passes', inSuite, last ? `last npm test: ${last.passed} passed, ${last.failed.length} failed` : 'not yet: npm test']);
const c = journeyCoverage(); const base = journeyCoverage('journeys.spec.ts').coverage;
rows.push(['Journey coverage is at least 80%', c.coverage >= 80, `${base}% for the original suite, ${c.coverage}% now`]);
const lesson = kb().find((e) => e.tags.includes('INC-214'));
rows.push(['The lesson is in the knowledge base, linked to the test', !!lesson, lesson ? `${lesson.id}, approved by ${lesson.approvedBy}` : 'not yet: npm run kb add INC-214 "Your Name"']);
console.log('\nIMPROVEMENT SCORECARD: release 2.3.1');
rows.forEach(([n, ok, d]) => console.log(`  ${(ok ? 'MET' : 'NOT YET').padEnd(8)} ${n.padEnd(58)} ${d}`));
const met = rows.filter((r) => r[1]).length;
const gap = c.rows.find((r) => !r.covered);
console.log(`\n${met} of ${rows.length} improvements made.${gap ? ` Next gap: ${gap.id} ${gap.name} (${gap.share}% of sessions).` : ''}\n`);
write('results/scorecard.json', { met, of: rows.length, rows: rows.map(([n, ok, d]) => ({ item: n, met: !!ok, detail: d })), nextGap: gap ? gap.id : null });
