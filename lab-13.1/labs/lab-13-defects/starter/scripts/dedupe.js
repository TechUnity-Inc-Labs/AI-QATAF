// Steps 5 and 6: group drafts that describe the same defect, and match each group with the
// defects already open in the tracker. Similarity is TF-IDF cosine on each report's words.
const { read, write, need, tracker, rules, vectors, cosine, draftText, failures, KEY, pad } = require('../lib/common');
need('triage/drafts.json', 'npm run draft');
const D = read('triage/drafts.json').drafts;
const T = tracker();
const R = rules();
const F = Object.fromEntries(failures().map((f) => [f.id, f]));
const V = vectors([...D.map(draftText), ...T.map((t) => `${t.title} ${t.description}`)]);
// 1. group drafts with each other (union-find)
const parent = D.map((_, i) => i);
const find = (i) => (parent[i] === i ? i : (parent[i] = find(parent[i])));
for (let i = 0; i < D.length; i++) for (let j = i + 1; j < D.length; j++) if (cosine(V[i], V[j]) >= R.mergeAt) parent[find(j)] = find(i);
const groups = [];
D.forEach((d, i) => { const r = find(i); let g = groups.find((x) => x.root === r); if (!g) groups.push((g = { root: r, drafts: [] })); g.drafts.push(i); });
// 2. match each group with the open defects
const out = [];
console.log(`\nDEDUPE: ${D.length} drafts compared with each other and with ${T.length} open defects (merge at similarity ${R.mergeAt.toFixed(2)})\n`);
groups.forEach((g, k) => {
  const id = `G${k + 1}`;
  const ds = g.drafts.map((i) => D[i]);
  const key = KEY(F[ds[0].failure].test);
  let best = null;
  T.forEach((t, ti) => { const s = Math.max(...g.drafts.map((i) => cosine(V[i], V[D.length + ti]))); if (!best || s > best.s) best = { t, s }; });
  let status, match = null;
  if (best && best.s >= R.mergeAt) { match = best.t.id; status = R.oldMatchesSuggestOnly ? 'SUGGESTED' : 'MERGED'; } else status = 'NEW';
  out.push({ id, key, drafts: ds.map((d) => d.id), failures: ds.map((d) => d.failure), title: ds[0].title, bestMatch: best ? { id: best.t.id, similarity: +best.s.toFixed(2) } : null, status, match });
  console.log(`  ${pad(id, 4)}${pad(ds.map((d) => d.failure).join(', '), 20)}${ds[0].title}`);
  if (status === 'MERGED') console.log(`        MERGED into ${match} "${best.t.title}" (similarity ${best.s.toFixed(2)}): no new defect`);
  else if (status === 'SUGGESTED') console.log(`        SUGGESTED: may be ${match} "${best.t.title}" (similarity ${best.s.toFixed(2)}). A person decides.`);
  else console.log(`        NEW defect (closest open defect: ${best.t.id}, similarity ${best.s.toFixed(2)})`);
});
write('triage/groups.json', { mergeAt: R.mergeAt, oldMatchesSuggestOnly: R.oldMatchesSuggestOnly, groups: out });
// 3. compare with what the triage lead decided
const dec = read('team/decisions.json');
let right = 0; const notes = [];
for (const g of out) {
  const truth = dec.groups[g.key] || [];
  const sameGroup = truth.length === g.failures.length && truth.every((f) => g.failures.includes(f));
  const truthDup = dec.duplicateOf[g.key];
  if (!sameGroup) notes.push(`  SPLIT WRONG: ${g.id} holds ${g.failures.join(', ')}; the triage lead grouped ${truth.join(', ')}.`);
  if (g.status === 'MERGED' && g.match !== truthDup) notes.push(`  WRONG MERGE: ${g.id} was merged into ${g.match}, but it is a new defect. ${dec.notes[g.key] || ''}`);
  if (g.status === 'NEW' && truthDup) notes.push(`  MISSED DUPLICATE: ${g.id} is ${truthDup}. A new defect would repeat an open one.`);
  if (g.status === 'SUGGESTED' && g.match !== truthDup) notes.push(`  SUGGESTION TO REJECT: ${g.id} is not ${g.match}. Nothing was merged, so a person can catch it.`);
  if (g.status === 'SUGGESTED' && g.match === truthDup) notes.push(`  SUGGESTION TO ACCEPT: ${g.id} is ${g.match}.`);
  if (sameGroup && ((g.status === 'MERGED' && g.match === truthDup) || (g.status === 'NEW' && !truthDup) || (g.status === 'SUGGESTED'))) right++;
}
console.log(`\nGROUPS: ${D.length} drafts are ${out.length} defects: ${out.filter((g) => g.status === 'NEW').length} new, ${out.filter((g) => g.status === 'MERGED').length} merged into open defects, ${out.filter((g) => g.status === 'SUGGESTED').length} suggested matches for a person.`);
console.log(`CHECK against the triage lead's decisions (team\\decisions.json): ${right} of ${out.length} groups handled safely.`);
notes.forEach((n) => console.log(n));
if (!notes.some((n) => /WRONG MERGE|SPLIT WRONG|MISSED/.test(n))) console.log('Nothing was merged wrongly.' + (out.some((g) => g.status === 'SUGGESTED') ? ' Decide each suggestion with npm run accept or npm run reject (step 6).' : ''));
console.log('');
