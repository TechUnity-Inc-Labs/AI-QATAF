// Shared helpers for Lab 15.1. Plain Node.js, no extra packages.
const fs = require('fs');
const path = require('path');
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const write = (p, o) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(o, null, 2) + '\n'); };
const exists = (p) => fs.existsSync(p);
const text = (p) => fs.readFileSync(p, 'utf8');
function need(file, step) {
  if (!exists(file)) { console.log(`\nNOT YET: ${file} does not exist. Run ${step} first.\n`); process.exit(1); }
}
// Activity log: one line of JSON for every agent action, gate check and human decision.
const LOG = 'log/activity.jsonl';
function log(actor, action, target, result, tokens = 0) {
  const e = { time: new Date().toISOString(), actor, action, target, result, tokens };
  fs.mkdirSync('log', { recursive: true }); fs.appendFileSync(LOG, JSON.stringify(e) + '\n');
}
const entries = () => (exists(LOG) ? text(LOG).split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []);
// Decisions made by a person: { S1: 'approved', H-02: 'rejected', ... }
const DEC = 'log/decisions.json';
const decisions = () => (exists(DEC) ? read(DEC) : {});
const saveDecisions = (d) => write(DEC, d);
// The plan: scenarios S1..Sn with the requirement each one cites.
function scenarios(file = 'specs/orders-plan.md') {
  return text(file).split(/^## /m).slice(1).map((b) => {
    const [head] = b.split('\n'); const m = head.match(/^(S\d+)\s+(.*)$/);
    const req = (b.match(/^Requirement:\s*(.*)$/m) || [])[1] || '';
    return { id: m[1], title: m[2].trim(), requirement: req.trim() };
  });
}
const requirementIds = () => [...text('requirements/orders.md').matchAll(/^- (R\d+):/gm)].map((m) => m[1]);
// Text the requirements quote, such as "Place order". A patch must not change it.
const quotedText = () => [...text('requirements/orders.md').matchAll(/"([^"]+)"/g)].map((m) => m[1].replace(/\.$/, ''));
const pad = (s, n) => String(s).padEnd(n);
module.exports = { fs, path, read, write, exists, text, need, log, entries, decisions, saveDecisions, scenarios, requirementIds, quotedText, pad };
