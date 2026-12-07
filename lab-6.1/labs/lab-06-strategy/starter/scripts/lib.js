// Shared helpers for Lab 6.1. Plain Node.js, no packages needed.
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const RELEASES_PER_YEAR = 24; // Tinker Supply ships twice a month

function readCsv(file) {
  const lines = fs.readFileSync(path.join(ROOT, file), 'utf8').trim().split(/\r?\n/);
  const head = lines.shift().split(',');
  return lines.map((line) => {
    const cells = line.split(',');
    const row = {};
    head.forEach((h, i) => { const v = cells[i]; row[h] = v !== '' && !isNaN(v) ? Number(v) : v; });
    return row;
  });
}
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(ROOT, file), 'utf8'));

// Scale a list of numbers to 0..1 (smallest becomes 0, largest becomes 1).
function scaler(values) {
  const lo = Math.min(...values), hi = Math.max(...values);
  return (v) => (hi === lo ? 0.5 : (v - lo) / (hi - lo));
}

function scoreAll() {
  const tests = readCsv('data/manual-tests.csv');
  const defects = Object.fromEntries(readCsv('data/defects.csv').map((r) => [r.area, r]));
  const changes = Object.fromEntries(readCsv('data/changes.csv').map((r) => [r.area, r]));
  const w = readJson('weights.json');
  const ctx = readJson('context.json').decisions || {};

  const rows = tests.map((t) => {
    const d = defects[t.area] || { defects_last_12_months: 0, escaped_to_customers: 0 };
    const c = changes[t.area] || { code_changes_last_90_days: 0 };
    return { ...t, saved: t.runs_per_release * t.minutes, defects: d.defects_last_12_months,
      escaped: d.escaped_to_customers, changes: c.code_changes_last_90_days };
  });
  const sRep = scaler(rows.map((r) => r.saved));
  const sDef = scaler(rows.map((r) => r.defects + 2 * r.escaped));
  const sChg = scaler(rows.map((r) => r.changes));
  const total = w.repetition + w.risk + w.stability;

  for (const r of rows) {
    r.repetition = sRep(r.saved);
    r.risk = 0.6 * (r.business_risk - 1) / 4 + 0.4 * sDef(r.defects + 2 * r.escaped);
    r.stability = 1 - sChg(r.changes);
    r.score = Math.round((100 * (w.repetition * r.repetition + w.risk * r.risk + w.stability * r.stability)) / total);
    // Return on investment, in minutes of tester time
    r.build = r.build_hours * 60;
    r.upkeep = Math.round(r.build * (0.01 + 0.003 * r.changes));
    r.net = r.saved - r.upkeep;
    r.payback = r.net > 0 ? Math.ceil(r.build / r.net) : Infinity;
    r.yearly = Math.round((r.net * RELEASES_PER_YEAR - r.build) / 60);
    r.decision = decide(r);
    r.why = explain(r);
    if (ctx[r.id]) { r.decision = ctx[r.id].decision; r.why = ctx[r.id].reason; r.human = true; }
  }
  rows.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
  rows.forEach((r, i) => { r.rank = i + 1; });
  return { rows, weights: w };
}

function decide(r) {
  if (r.payback > RELEASES_PER_YEAR) return r.api_possible === 'yes' && r.risk >= 0.5 ? 'Automate at the API level' : 'Keep manual';
  if (r.stability < 0.4 && r.api_possible === 'yes') return 'Automate at the API level';
  if (r.score >= 55 && r.payback <= 8) return 'Automate now';
  return 'Automate later';
}
function explain(r) {
  const busy = `the area changes often (${r.changes} changes in 90 days)`;
  if (r.payback === Infinity) return `Upkeep (${r.upkeep} min a release) would cost more than the ${r.saved} min it saves.`;
  if (r.decision === 'Keep manual') return `Takes ${r.payback} releases to pay back; ${busy}.`;
  if (r.decision === 'Automate at the API level') return `Pays back slowly as a screen test; ${busy}. Test below the screen.`;
  if (r.decision === 'Automate now') return `High value, pays back in ${r.payback} release${r.payback === 1 ? '' : 's'}` + (r.stability < 0.4 ? `, but ${busy}.` : '.');
  return `Lower value now; pays back in ${r.payback} releases.`;
}

module.exports = { ROOT, readCsv, readJson, scoreAll, RELEASES_PER_YEAR };
