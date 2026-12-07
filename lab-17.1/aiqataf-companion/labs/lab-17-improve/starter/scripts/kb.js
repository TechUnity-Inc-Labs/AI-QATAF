// npm run kb search <words>          searches the knowledge base
// npm run kb add INC-214 "Your Name" adds the AI's draft lesson for INC-214, approved by a named person
const { read, write, exists, kb } = require('../lib/common');
const [cmd, ...rest] = process.argv.slice(2);
const entries = kb();
if (cmd === 'search') {
  const words = rest.join(' ').toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) { console.log('\nType one or more words, for example: npm run kb search badge\n'); process.exit(0); }
  const scored = entries.map((e) => {
    let s = 0; const text = (e.title + ' ' + e.lesson).toLowerCase();
    for (const w of words) { if (e.tags.map((t) => t.toLowerCase()).includes(w)) s += 3; if (text.includes(w)) s += 1; }
    return { e, s };
  }).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 3);
  console.log(`\nKNOWLEDGE BASE: ${entries.length} entries. Best matches for "${words.join(' ')}":`);
  if (!scored.length) console.log('  No entry matches. If this is a new lesson, add one when the work is done.');
  scored.forEach(({ e, s }) => { console.log(`\n  ${e.id}  ${e.date}  ${e.type}  (score ${s})\n  ${e.title}\n  Lesson: ${e.lesson}\n  Files:  ${e.files.join(', ')}\n  Approved by: ${e.approvedBy}`); });
  console.log('');
} else if (cmd === 'add') {
  const [inc, ...name] = rest; const who = name.join(' ').trim();
  if (inc !== 'INC-214') { console.log('\nThis lab has one draft lesson: npm run kb add INC-214 "Your Name"\n'); process.exit(0); }
  if (!who) { console.log('\nNOT ADDED: type your name, for example npm run kb add INC-214 "Your Name"\n'); process.exit(0); }
  if (/assistant|agent|\bai\b|\bbot\b/i.test(who)) { console.log(`\nNOT ADDED: "${who}" is not a person. An AI drafts lessons; a person approves them.\n`); process.exit(0); }
  if (!exists('tests/inc-214.spec.ts')) { console.log('\nNOT ADDED: the lesson points to tests/inc-214.spec.ts, which does not exist yet. Do step 6 first.\n'); process.exit(0); }
  if (entries.some((e) => e.tags.includes('INC-214'))) { console.log('\nALREADY ADDED: the knowledge base has a lesson for INC-214. Run npm run kb search INC-214 to see it.\n'); process.exit(0); }
  const d = read('ai/kb-INC-214.json');
  const id = 'KB-' + String(entries.length + 1).padStart(3, '0');
  entries.push({ ...d, id, approvedBy: who });
  write('kb/entries.json', entries);
  console.log(`\nADDED ${id}: ${d.title}\n  Lesson: ${d.lesson}\n  Files:  ${d.files.join(', ')}\n  Drafted by the coding assistant (prompt P-KB-1), approved by ${who}.\nThe knowledge base now has ${entries.length} entries.\n`);
} else console.log('\nUse npm run kb search <words> or npm run kb add INC-214 "Your Name"\n');
