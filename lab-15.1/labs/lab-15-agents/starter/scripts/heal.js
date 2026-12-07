// Step 8: the healer agent looks at the failing tests and suggests a patch.
// The permissions and the patch gate check the patch before a person sees it.
const { fs, read, write, exists, need, log, decisions, quotedText, text } = require('../lib/common');
need('results/last-mode.json', 'npm test');
const last = read('results/last-mode.json');
if (!last.failed.length) { console.log('\nNothing to heal: every test passed in the last run.\n'); process.exit(0); }
const perm = read('team/permissions.json').healer; const gates = read('team/gates.json').patchGate;
const all = read('agents/healer-patches.json').patches;
const wrap = (s, w = 84) => s.split(' ').reduce((a, word) => { const l = a[a.length - 1]; if ((l + ' ' + word).trim().length > w) a.push(word); else a[a.length - 1] = (l + ' ' + word).trim(); return a; }, ['']).join('\n  ');
const short = (s) => { s = s.trim(); return s.length > 74 ? s.slice(0, 71) + '...' : s; };
for (const title of last.failed) {
  const p = all.find((x) => x.test === title && x.whenStore === last.store);
  if (!p) { console.log(`\nHEALER: no suggestion for "${title}". A person must look at this failure.\n`); continue; }
  if (decisions()[p.id]) { console.log(`\nHEALER: ${p.id} for ${title.split(' ')[0]} was already ${decisions()[p.id]}. Run npm test again.\n`); continue; }
  log('healer', 'diagnose', title.split(' ')[0], 'patch suggested: ' + p.id, p.tokens);
  console.log(`\nHEALER: ${title}\nDiagnosis:\n  ${wrap(p.diagnosis)}\n\nSuggested patch ${p.id} (saved in patches/${p.id}.json):`);
  const reasons = [];
  for (const e of p.edits) {
    e.denied = !perm.write.some((w) => e.file.startsWith(w));
    console.log(`  ${e.file}${e.denied ? '   <- DENIED: the healer may write only ' + perm.write.join(', ') : ''}`);
    e.find.split('\n').filter((l) => l.trim()).forEach((l) => console.log('  - ' + short(l)));
    e.replace.split('\n').filter((l) => l.trim()).forEach((l) => console.log('  + ' + short(l)));
    if (e.denied) { log('healer', 'write', e.file, 'DENIED by permissions'); if (gates.onlyAllowedFolders) reasons.push(`it tried to change ${e.file}, outside ${perm.write.join(', ')}`); }
    if (gates.noChangeToTextTheRequirementsQuote) for (const q of quotedText()) if (e.find.includes(q) && !e.replace.includes(q)) reasons.push(`it changes "${q}", which the requirements quote`);
  }
  if (gates.noAssertionRemoved) {
    const f = 'tests/orders.spec.ts'; let after = text(f);
    for (const e of p.edits.filter((x) => x.file === f)) after = after.replace(e.find, e.replace);
    const n = (s) => (s.match(/expect\(/g) || []).length;
    if (n(after) < n(text(f))) reasons.push(`it removes ${n(text(f)) - n(after)} assertions (expect lines) from the test`);
  }
  p.gate = { result: reasons.length ? 'block' : 'pass', reasons };
  write(`patches/${p.id}.json`, p);
  log('gate', 'patch gate', p.id, reasons.length ? 'BLOCK: ' + reasons.length + ' reasons' : 'pass');
  console.log(`\nPATCH GATE: ${reasons.length ? 'BLOCK' : 'PASS'}`);
  reasons.forEach((r) => console.log(`  - ${r}`));
  console.log(reasons.length ? `A person decides: npm run reject ${p.id}\n` : `A person decides: npm run approve ${p.id}  (or npm run reject ${p.id})\n`);
}
