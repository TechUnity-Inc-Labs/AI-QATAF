// Step 8: a named person approves the test file. The policy is checked first.
// Usage: npm run approve "Your Name"
const { read, write, exists, text, audit, verify, fileId, TEST_FILE } = require('../lib/common');
const who = process.argv.slice(2).join(' ').trim();
const policy = read('governance/policy.json'); const id = fileId(); const fails = [];
if (!who) fails.push('no approver named: type npm run approve "Your Name"');
if (/assistant|agent|\bai\b|\bbot\b/i.test(who)) fails.push(`"${who}" is not a person; an AI cannot approve its own work`);
const rv = exists('results/review.json') ? read('results/review.json') : null;
if (policy.reviewGateMustPass && !(rv && rv.file === id && rv.result === 'PASS')) fails.push(rv && rv.file === id ? `the review gate result is ${rv.result} (${rv.errors} errors)` : 'the review gate has not been run on this version of the file (npm run review)');
const mu = exists('results/mutation.json') ? read('results/mutation.json') : null;
if (!(mu && mu.file === id)) fails.push('mutation testing has not been run on this version of the file (npm run mutate)');
else if (mu.score < policy.minimumMutationScorePercent) fails.push(`the mutation score is ${mu.score}%, below the ${policy.minimumMutationScorePercent}% the policy asks for`);
if (policy.provenanceHeaderRequired && !/AI-GENERATED TEST FILE/.test(text(TEST_FILE))) fails.push('the provenance header is missing');
if (policy.auditTrailMustVerify && verify()) fails.push(`the audit trail does not verify (entry ${verify().seq} was changed)`);
if (fails.length) {
  console.log(`\nNOT APPROVED: ${TEST_FILE} (${id})`); fails.forEach((f) => console.log(`  - ${f}`));
  audit(who || 'unknown', /assistant|agent|\bai\b|\bbot\b/i.test(who) ? 'ai' : 'person', 'approve', `${TEST_FILE} (${id})`, 'refused by policy', { reasons: fails }); console.log(''); process.exit(0);
}
write('governance/approval.json', { file: id, approvedBy: who, time: new Date().toISOString(), review: rv.result, mutationScore: mu.score, equivalent: mu.equivalent || {} });
audit(who, 'person', 'approve', `${TEST_FILE} (${id})`, 'approved', { review: rv.result, mutationScore: mu.score });
console.log(`\nAPPROVED: ${TEST_FILE} (${id}) by ${who}. Review gate PASS, mutation score ${mu.score}%, audit trail verified.\nThe approval is recorded in governance/approval.json and log/audit.jsonl.\n`);
