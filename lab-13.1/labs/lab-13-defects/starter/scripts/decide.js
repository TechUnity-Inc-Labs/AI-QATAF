// Step 6: a person decides each suggested match.
//   npm run accept G1        the group is the open defect it was matched with: link, do not file
//   npm run reject G4        the group is a new defect: file it
const { read, write, need } = require('../lib/common');
need('triage/groups.json', 'npm run dedupe');
const [verb, id] = process.argv.slice(2);
const doc = read('triage/groups.json');
const g = doc.groups.find((x) => x.id === String(id).toUpperCase());
if (!g || !['accept', 'reject'].includes(verb)) { console.error('Usage: npm run accept G1   or   npm run reject G4'); process.exit(1); }
if (g.status !== 'SUGGESTED') { console.log(`\n${g.id} has no suggestion to decide (status ${g.status}). Did you run npm run rule suggest-only on and npm run dedupe (step 5)?\n`); process.exit(1); }
if (verb === 'accept') { g.status = 'LINKED'; console.log(`\nACCEPTED: ${g.id} is ${g.match}. Its ${g.failures.length} failures (${g.failures.join(', ')}) will be linked to ${g.match}; no new defect.`); }
else { g.status = 'NEW'; g.rejected = g.match; g.match = null; console.log(`\nREJECTED: ${g.id} is not ${g.rejected}. It will be filed as a new defect.`); }
write('triage/groups.json', doc);
const left = doc.groups.filter((x) => x.status === 'SUGGESTED').map((x) => x.id);
const nNew = doc.groups.filter((x) => x.status === 'NEW').length, nLinked = doc.groups.filter((x) => x.status === 'LINKED' || x.status === 'MERGED').length;
console.log(left.length ? `Still to decide: ${left.join(', ')}.\n` : `DECIDED: ${nNew} new defects, ${nLinked} linked to an open defect. Every suggestion has a person's decision.\n`);
