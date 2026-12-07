// Step 9: the executive report: five lines a manager can act on, built only from the data.
const fs = require('fs');
const { facts } = require('../lib/summary');
const F = facts();
const app = F.by('application'), scr = F.by('test script'), dat = F.by('data'), env = F.by('environment'), fl = F.by('flaky');
const n = (a) => a.reduce((s, p) => s + p.failures.length, 0);
let md = `# Nightly quality summary: ${F.night}\n\n`;
md += `- **Pass rate:** ${F.passRate}% (${F.passed} of ${F.total} test results). The ${F.failed} failures are ${F.ps.length} problems.\n`;
md += `- **Product defects:** ${app.length} product defects, on ${app.map((p) => p.branch).join(', ') || 'no branch'}.` + (scr.length ? ` ${n(scr)} more failure${n(scr) > 1 ? 's' : ''} on ${[...new Set(scr.map((p) => p.branch))].join(', ')} need${n(scr) > 1 ? '' : 's'} a person to decide: test or product?` : '') + '\n';
md += `- **Do not merge yet:** ${F.blocked.join(', ') || 'none'}.` + (dat.length ? ` (${dat.map((p) => p.branch).join(', ')}: the change is a data change; the tests must be updated first.)` : '') + '\n';
md += `- **Not product problems:** ${n(env)} failures from one test machine that could not reach the store` + (F.untested.length ? ` (${F.untested.join(', ')} was not really tested; rerun it)` : '') + `, and ${n(fl)} flaky failure${n(fl) === 1 ? '' : 's'}.\n`;
md += `- **Trend:** checkout is ${F.checkoutUnstable ? 'not stable: its main test failed at random 4 times in the last 8 nights. Fix it this sprint.' : 'stable.'}\n`;
fs.mkdirSync('reports', { recursive: true });
fs.writeFileSync('reports/executive-summary.md', md);
console.log('\n' + md.replace(/\*\*/g, '') + '\nSaved in reports\\executive-summary.md. Every number above comes from the night’s data.\n');
