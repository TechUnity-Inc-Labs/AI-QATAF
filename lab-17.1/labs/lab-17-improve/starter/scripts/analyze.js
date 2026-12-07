// npm run analyze: production numbers computed from production/sessions.jsonl, then the AI's analysis.
const { read, sessions, pct, testTags, journeyCoverage } = require('../lib/common');
const ss = sessions();
const rem = (rel) => ss.filter((s) => s.release === rel && s.events.includes('remove'));
const done = (list) => list.filter((s) => s.events.includes('order')).length;
const b = rem('2.2'), a = rem('2.3');
const j6 = journeyCoverage().rows.find((r) => r.id === 'J6');
console.log('\nPRODUCTION EVIDENCE for INC-214, computed from production/sessions.jsonl (illustrative data)');
console.log(`  Sessions that removed an item: ${b.length + a.length} of ${ss.length} (${j6.share}%), journey J6`);
console.log(`  Of those, sessions that went on to order: release 2.2 ${done(b)} of ${b.length} (${pct(done(b), b.length)}%), release 2.3 ${done(a)} of ${a.length} (${pct(done(a), a.length)}%)`);
console.log(`  Tests in tests/ that cover J6: ${testTags().has('J6') ? 'yes' : 'none'}`);
const x = read('ai/analysis-INC-214.json');
console.log(`\nAI ANALYSIS (${x.by}, ${x.prompt}). Check it before you act on it.`);
for (const k of ['symptom', 'likelyCause', 'journey', 'whyMissed', 'suggestedTest', 'confidence']) console.log(`  ${k.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase()).padEnd(15)} ${x[k]}`);
console.log('\nNext: npm run kb search badge, to check the lesson the analysis cites.\n');
