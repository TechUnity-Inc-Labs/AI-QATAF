// npm run bump P-GEN-1 "Your Name": starts a new version of a card. The old version moves to
// prompts/history, the new one names you as its reviewer, and CHANGELOG.md gets a line.
const { fs, cardIds, current, isPerson } = require('../lib/common');
const [id, ...name] = process.argv.slice(2); const who = name.join(' ').trim();
if (!cardIds().includes(id)) { console.log('\nType a card ID and your name, for example: npm run bump P-GEN-1 "Your Name"\n'); process.exit(0); }
if (!who) { console.log(`\nNOT BUMPED: type your name, for example: npm run bump ${id} "Your Name"\n`); process.exit(0); }
if (!isPerson(who)) { console.log(`\nNOT BUMPED: "${who}" is not a person. AI can draft a prompt; a person reviews each version.\n`); process.exit(0); }
const card = current(id); const v = card.meta.version; const nv = v + 1;
if (fs.existsSync(`outputs/${id}`) && !fs.readdirSync(`outputs/${id}`).some((f) => f.startsWith(`v${nv}.`))) { console.log(`\nNOT BUMPED: this lab has no recorded AI output for ${id} v${nv}. In this lab, bump P-GEN-1.\n`); process.exit(0); }
fs.copyFileSync(card.file, `prompts/history/${id}.v${v}.md`);
const today = new Date().toISOString().slice(0, 10);
let text = fs.readFileSync(card.file, 'utf8').replace(/\r\n/g, '\n');
text = text.replace(/^version: .*$/m, `version: ${nv}`).replace(/^reviewedBy: .*$/m, `reviewedBy: ${who}`).replace(/^date: .*$/m, `date: ${today}`);
fs.writeFileSync(card.file, text);
fs.appendFileSync('prompts/CHANGELOG.md', `- ${today} ${id} v${nv}: started from v${v}, reviewer ${who}. Reason: v${v} output failed its checks.\n`);
console.log(`\nBUMPED ${id} to v${nv}. v${v} is saved in prompts/history/${id}.v${v}.md, and CHANGELOG.md has a new line.\nNow open prompts/${id}.md and add what v${v} was missing (step 5).\n`);
