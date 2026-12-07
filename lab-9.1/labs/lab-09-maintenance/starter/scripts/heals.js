// Shows every heal the healer has attempted, newest last, and any decisions people made.
const fs = require('fs');
const log = JSON.parse(fs.readFileSync('heal-log.json', 'utf8'));
const decisions = JSON.parse(fs.readFileSync('heal-decisions.json', 'utf8'));
if (!log.length) { console.log('\nNo heals yet. The healer has not had to repair anything.\n'); process.exit(0); }
console.log('\nHEAL LOG (heal-log.json)\n');
for (const h of log) {
  const d = decisions.slice().reverse().find((x) => x.key === h.key && x.to === h.to);
  console.log(`#${h.n}  ${h.key}   ${h.from} -> ${h.to}   score ${h.score}   ${h.action.toUpperCase()}${h.critical ? '   (critical)' : ''}`);
  console.log(`     test: ${h.test}   store change: ${h.bug}   mode: ${h.mode}`);
  console.log(`     same: ${h.same.join(', ') || '-'}`);
  for (const c of h.changed) console.log(`     changed ${c.attribute}: "${c.was}" -> "${c.now}"`);
  console.log(`     review: ${d ? `${d.decision.toUpperCase()} by ${d.by}: ${d.reason}` : 'not reviewed yet'}\n`);
}
const open = log.filter((h) => !decisions.some((d) => d.key === h.key && d.to === h.to));
console.log(open.length ? `${open.length} heal(s) not reviewed yet. Review with: npm run approve <number> "<reason>"  or  npm run reject <number> "<reason>"\n` : 'Every heal has been reviewed.\n');
