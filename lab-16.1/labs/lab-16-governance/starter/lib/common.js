// Shared helpers for Lab 16.1. Plain Node.js, no extra packages.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const write = (p, o) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(o, null, 2) + '\n'); };
const exists = (p) => fs.existsSync(p);
const text = (p) => fs.readFileSync(p, 'utf8');
const pad = (s, n) => String(s).padEnd(n);
const TEST_FILE = 'tests/cart-rules.spec.ts';
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
// A short fingerprint of the test file, so that results are tied to the exact version they checked.
const fileId = () => sha(text(TEST_FILE).replace(/\r\n/g, '\n')).slice(0, 12);
function need(file, step) {
  if (!exists(file)) { console.log(`\nNOT YET: ${file} does not exist. Run ${step} first.\n`); process.exit(1); }
}
// Split the test file into its tests: [{ title, kind: 'test' | 'skip' | 'only', body }]
function tests(src = text(TEST_FILE)) {
  const parts = src.split(/^(?=test(?:\.skip|\.only)?\(')/m).slice(1);
  return parts.map((b) => { const m = b.match(/^test(\.skip|\.only)?\('([^']+)'/); return { title: m[2], kind: m[1] ? m[1].slice(1) : 'test', body: b }; });
}
// ---------- audit trail: every entry carries the hash of the one before it ----------
const LOG = 'log/audit.jsonl';
const entries = () => (exists(LOG) ? text(LOG).split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l)) : []);
const hashOf = (e, prev) => sha(prev + JSON.stringify({ seq: e.seq, time: e.time, actor: e.actor, type: e.type, action: e.action, target: e.target, result: e.result, details: e.details }));
function audit(actor, type, action, target, result, details = {}) {
  const all = entries(); const prev = all.length ? all[all.length - 1].hash : 'GENESIS';
  const e = { seq: all.length + 1, time: new Date().toISOString(), actor, type, action, target, result, details };
  e.hash = hashOf(e, prev);
  fs.mkdirSync('log', { recursive: true }); fs.appendFileSync(LOG, JSON.stringify(e) + '\n');
  return e;
}
// Returns the first entry whose hash does not match, or null if the whole chain checks out.
function verify() {
  let prev = 'GENESIS';
  for (const e of entries()) { if (hashOf(e, prev) !== e.hash) return e; prev = e.hash; }
  return null;
}
module.exports = { fs, path, read, write, exists, text, pad, TEST_FILE, fileId, need, tests, entries, audit, verify, LOG };
