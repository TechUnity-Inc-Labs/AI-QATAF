// npm run review: apply the test lead's review decisions to scenarios.feature
const fs = require('fs');
const path = require('path');
const { ROOT, WORK, read, write, report } = require('./lib');
const R = JSON.parse(fs.readFileSync(path.join(ROOT, 'extras', 'review-decisions.json'), 'utf8'));
const feat = read(WORK);
if (feat.scenarios.length < 20) { console.log('Review the expanded set: type  npm run expand  first.'); process.exit(1); }
const kept = [];
const questions = ['# Questions for the product owner (US-14)', ''];
for (const sc of feat.scenarios) {
  if (R.remove[sc.id]) { console.log(`  Removed ${sc.id}: ${R.remove[sc.id]}`); continue; }
  if (R.askProductOwner[sc.id]) { console.log(`  Moved ${sc.id} to the questions file: ${R.askProductOwner[sc.id]}`); questions.push(`- ${sc.id} ${sc.name}: ${R.askProductOwner[sc.id]}`); continue; }
  const f = R.fix[sc.id];
  if (f) { for (const st of sc.steps) if (`${st.word} ${st.text}` === f.from) st.text = f.to.replace(/^\w+ /, ''); sc.name = f.name; if (f.type) { sc.tags = sc.tags.map((t) => (t === sc.type ? f.type : t)); sc.type = f.type; } console.log(`  Fixed ${sc.id}: ${f.why}`); }
  kept.push(sc);
}
feat.scenarios = kept;
write(WORK, feat, ['# Scenarios for US-14 after review. Removed, fixed and moved items are listed by npm run review.']);
fs.writeFileSync(path.join(ROOT, 'questions-for-product-owner.md'), questions.join('\n') + '\n');
console.log('\nSaved scenarios.feature and questions-for-product-owner.md.');
report(read(WORK), 'scenarios.feature');
require('./map').build();
