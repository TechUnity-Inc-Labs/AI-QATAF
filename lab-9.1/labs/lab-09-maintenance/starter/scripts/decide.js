// Records a person's review of a heal.  npm run approve 1 "reason"   |   npm run reject 2 "reason"
const fs = require('fs');
const os = require('os');
const [decision, num, ...words] = process.argv.slice(2);
const reason = words.join(' ').trim();
const log = JSON.parse(fs.readFileSync('heal-log.json', 'utf8'));
const h = log.find((x) => x.n === Number(num));
if (!h) { console.log(`There is no heal #${num}. Run "npm run heals" to see the numbers.`); process.exit(1); }
if (!reason) { console.log(`Add a reason in quotes, for example: npm run ${decision === 'approved' ? 'approve' : 'reject'} ${num} "Label text changed; same field"`); process.exit(1); }
const decisions = JSON.parse(fs.readFileSync('heal-decisions.json', 'utf8'));
decisions.push({ key: h.key, from: h.from, to: h.to, decision, reason, by: os.userInfo().username, date: new Date().toISOString().slice(0, 10) });
fs.writeFileSync('heal-decisions.json', JSON.stringify(decisions, null, 2) + '\n');
console.log(`Heal #${h.n} (${h.key}: ${h.from} -> ${h.to}) ${decision.toUpperCase()}: ${reason}`);
