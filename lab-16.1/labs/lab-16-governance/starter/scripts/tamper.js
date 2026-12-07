// Step 9: see what happens if someone edits the audit trail to hide a failed review.
//   npm run tamper        changes the first BLOCK in the log to PASS
//   npm run tamper undo   changes it back
const { fs, LOG } = require('../lib/common');
const MARK = 'log/tampered-entry.json';
const lines = fs.readFileSync(LOG, 'utf8').split(/\r?\n/);
if (process.argv[2] === 'undo') {
  if (!fs.existsSync(MARK)) { console.log('\nNothing to undo.\n'); process.exit(0); }
  const { seq, original } = JSON.parse(fs.readFileSync(MARK, 'utf8'));
  const i = lines.findIndex((l) => l && JSON.parse(l).seq === seq); lines[i] = original;
  fs.writeFileSync(LOG, lines.join('\n')); fs.rmSync(MARK);
  console.log(`\nUNDONE: entry ${seq} says BLOCK again. Run npm run audit to check.\n`); process.exit(0);
}
const i = lines.findIndex((l) => l.includes('"result":"BLOCK'));
if (i < 0) { console.log('\nNo BLOCK result in the log to change. Run npm run review on the first test file first.\n'); process.exit(0); }
const seq = JSON.parse(lines[i]).seq;
fs.writeFileSync(MARK, JSON.stringify({ seq, original: lines[i] }) + '\n');
lines[i] = lines[i].replace('"result":"BLOCK', '"result":"PASS');
fs.writeFileSync(LOG, lines.join('\n'));
console.log(`\nTAMPERED: entry ${seq} now says PASS instead of BLOCK. Run npm run audit to see whether anyone could tell.\n`);
