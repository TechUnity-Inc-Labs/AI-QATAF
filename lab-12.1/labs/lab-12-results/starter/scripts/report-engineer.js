// Step 8: the engineer report: every problem, its evidence and who should act.
const fs = require('fs');
const { facts, jobs } = require('../lib/summary');
const F = facts();
let md = `# Engineer report: night of ${F.night}\n\n${F.total} test results, ${F.passed} passed, ${F.failed} failed. ${F.failed} failures grouped into ${F.ps.length} problems.\n`;
for (const p of F.ps) {
  const f = p.failures[0], j = jobs[p.job];
  md += `\n## ${p.id}  ${p.label.toUpperCase()}  (${p.failures.length} failure${p.failures.length > 1 ? 's' : ''})\n\n`;
  md += `- Branch: ${j.branch} (${j.change}${j.author !== '-' ? ', ' + j.author : ''}), machine ${j.machine}\n- Owner: ${p.owner}\n- Why this label: ${f.reason}\n- Tests: ${p.failures.length > 3 ? p.failures.length + ' tests, for example ' + f.test : p.failures.map((x) => x.test).join('; ')}\n\n`;
  md += '```\n' + f.error.split('\n').slice(0, 4).join('\n') + '\n```\n';
}
fs.mkdirSync('reports', { recursive: true });
fs.writeFileSync('reports/engineer-report.md', md);
console.log(`\nENGINEER REPORT: ${F.ps.length} problems, each with its branch, owner, reason and the first lines of the error. Saved in reports\\engineer-report.md (${md.split('\n').length} lines).\n`);
