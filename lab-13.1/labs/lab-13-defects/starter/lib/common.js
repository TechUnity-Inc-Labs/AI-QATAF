// Shared helpers for Lab 13.1. Plain Node.js, no packages.
const fs = require('fs');
const path = require('path');
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const write = (p, o) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(o, null, 2) + '\n'); };
const exists = (p) => fs.existsSync(p);
const failures = () => read('inbox/failures.json').failures;
const tracker = () => read('tracker/open-defects.json').open;
const rules = () => read('triage-rules.json');
function need(file, step) {
  if (!exists(file)) { console.log(`\nNOT YET: ${file} does not exist. Run ${step} first.\n`); process.exit(1); }
}
// ---- text similarity: TF-IDF with cosine, the classic duplicate-report method ----
const STOP = new Set('a an the and or of to in on at for is are was were be been it its this that with as by from after before when then than not no so if into out up down still only all any one two three our your their there'.split(' '));
const words = (s) => String(s).toLowerCase().replace(/[^a-z0-9$.]+/g, ' ').split(' ').map((w) => w.replace(/\.$/, '')).filter((w) => w.length > 1 && !STOP.has(w));
function vectors(docs) {
  const tok = docs.map(words);
  const df = new Map();
  tok.forEach((ws) => new Set(ws).forEach((w) => df.set(w, (df.get(w) || 0) + 1)));
  const N = docs.length;
  return tok.map((ws) => { const v = new Map(); ws.forEach((w) => v.set(w, (v.get(w) || 0) + 1)); for (const [w, c] of v) v.set(w, (1 + Math.log(c)) * Math.log(1 + N / df.get(w))); return v; });
}
function cosine(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (const [w, x] of a) { na += x * x; if (b.has(w)) dot += x * b.get(w); }
  for (const [, y] of b) nb += y * y;
  return na && nb ? dot / Math.sqrt(na * nb) : 0;
}
const draftText = (d) => `${d.title} ${d.summary} ${d.actual}`;
const KEY = (test) => /cart badge/.test(test) ? 'badge' : /ships free/.test(test) ? 'shipping' : /SAVE10/.test(test) ? 'promo' : /place an order|field errors/.test(test) ? 'checkout' : 'other';
const pad = (s, n) => String(s).padEnd(n);
module.exports = { read, write, exists, failures, tracker, rules, need, words, vectors, cosine, draftText, KEY, pad };
