// Step 9: the AI audit trail. Prints every entry and checks the hash chain.
const { entries, verify, pad, LOG } = require('../lib/common');
const e = entries();
console.log(`\nAUDIT TRAIL (${LOG}), ${e.length} entries\n`);
console.log(`  ${pad('#', 4)}${pad('Who', 18)}${pad('Type', 8)}${pad('Action', 17)}Result`);
for (const x of e) console.log(`  ${pad(x.seq, 4)}${pad(x.actor.slice(0, 17), 18)}${pad(x.type, 8)}${pad(x.action, 17)}${String(x.result).slice(0, 44)}`);
const bad = verify();
console.log(bad ? `\nCHAIN BROKEN at entry ${bad.seq}: its content no longer matches its hash. Someone changed the log after it was written.\n`
  : `\nCHAIN VERIFIED: each of the ${e.length} entries matches its hash and the hash of the entry before it.\n`);
