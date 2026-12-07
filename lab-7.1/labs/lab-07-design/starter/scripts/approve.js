// npm run approve: record that a person reviewed and approved the scenarios
const fs = require('fs');
const path = require('path');
const readline = require('readline');
const { ROOT, WORK, read, write, check } = require('./lib');
const feat = read(WORK);
const c = check(feat);
const problems = c.rows.filter((r) => r.status !== 'match');
if (problems.length || c.missing.length) { console.log(`Not ready to approve: ${problems.length} scenario(s) need attention and ${c.missing.length} criteria not covered. Type  npm run check  to see them.`); process.exit(1); }
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
rl.question('Type your name to approve the scenarios, then press Enter: ', (name) => {
  rl.close();
  name = name.trim() || 'Unnamed reviewer';
  write(path.join(ROOT, 'cart-approved.feature'), feat, [`# Approved scenarios for user story US-14, cart pricing.`, `# Approved by ${name} on ${new Date().toLocaleDateString()}. ${feat.scenarios.length} scenarios cover all 6 acceptance criteria.`]);
  console.log(`\nSaved cart-approved.feature. ${feat.scenarios.length} scenarios are approved, covering all 6 acceptance criteria.`);
});
