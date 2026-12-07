// Step 9: check every claim in a summary against the night's data. Usage: npm run verify <file>
const fs = require('fs');
const { facts } = require('../lib/summary');
const file = process.argv[2];
if (!file || !fs.existsSync(file)) { console.error('Usage: npm run verify extras/ai-exec-summary.md   (or reports/executive-summary.md)'); process.exit(1); }
const F = facts();
const text = fs.readFileSync(file, 'utf8');
const checks = [];
const add = (claim, ok, truth) => checks.push({ claim, ok, truth });
let m;
if ((m = text.match(/pass rate[^0-9]*([\d.]+)%/i))) add(`pass rate ${m[1]}%`, Math.abs(+m[1] - F.passRate) < 0.1, `${F.passRate}% (${F.passed} of ${F.total})`);
if ((m = text.match(/\((\d+) of (\d+)/))) add(`${m[1]} of ${m[2]} passed`, +m[1] === F.passed && +m[2] === F.total, `${F.passed} of ${F.total}`);
const apps = F.by('application').length;
if (/no product defects/i.test(text)) add('no product defects', apps === 0, `${apps} problem${apps === 1 ? '' : 's'} labeled application`);
else if ((m = text.match(/(\d+) product defects?/i))) add(`${m[1]} product defects`, +m[1] === apps, `${apps} labeled application`);
if (/checkout is stable/i.test(text)) add('checkout is stable', !F.checkoutUnstable, F.checkoutUnstable ? 'npm run trends: GROWING INSTABILITY in the checkout test' : 'no trend');
if (/checkout is not stable/i.test(text)) add('checkout is not stable', F.checkoutUnstable, 'npm run trends');
if (/all (six|6) branches can be merged/i.test(text)) add('all six branches can be merged', F.blocked.length === 0, `blocked: ${F.blocked.join(', ')}`);
if ((m = text.match(/do not merge yet:\*?\*? ([^.\n(]+)/i))) { const named = m[1].split(',').map((s) => s.trim()).filter(Boolean).sort().join(', '); add(`do not merge: ${named}`, named === [...F.blocked].sort().join(', '), F.blocked.join(', ')); }
console.log(`\nVERIFY ${file}: ${checks.length} claims checked against the night’s data.\n`);
for (const c of checks) console.log(`  ${c.ok ? 'SUPPORTED    ' : 'NOT SUPPORTED'}  "${c.claim}"${c.ok ? '' : `   the data says: ${c.truth}`}`);
const bad = checks.filter((c) => !c.ok).length;
console.log(bad ? `\nDO NOT SEND: ${bad} of ${checks.length} claims are not supported by the data.\n` : `\nOK TO SEND: every claim is supported by the data.\n`);
