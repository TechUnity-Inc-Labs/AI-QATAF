// npm run approve: record that a person reviewed and approved the backlog
const fs = require('fs');
const path = require('path');
const readline = require('readline');
const { ROOT, scoreAll } = require('./lib');
const { rows, weights } = scoreAll();
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
rl.question('Type your name to approve the backlog, then press Enter: ', (name) => {
  rl.close();
  name = name.trim() || 'Unnamed reviewer';
  const now = rows.filter((r) => r.decision.startsWith('Automate now') || r.decision.startsWith('Automate at the API level now'));
  const md = [`# Tinker Supply automation backlog`, ``, `Approved by ${name} on ${new Date().toLocaleDateString()}.`, ``,
    `Weights: repetition ${weights.repetition}, risk ${weights.risk}, stability ${weights.stability}.`, ``,
    `| Rank | Test | Score | Decision | Why |`, `|---|---|---|---|---|`,
    ...rows.map((r) => `| ${r.rank} | ${r.id} ${r.title} | ${r.score} | ${r.decision}${r.human ? ' (team decision)' : ''} | ${r.why} |`), ''].join('\n');
  fs.writeFileSync(path.join(ROOT, 'backlog-approved.md'), md);
  console.log(`\nSaved backlog-approved.md. ${now.length} tests are approved for automation now.`);
});
