// Shared helpers for the Lab 17.1 scripts. Plain Node.js, no extra packages.
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const write = (f, o) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(o, null, 2) + '\n'); };
const exists = (f) => fs.existsSync(f);
const pct = (a, b) => (b ? Math.round((100 * a) / b) : 0);

// Runs Playwright on the given test files. bug = a defect to switch on in the store, or ''.
function runTests(files, bug, label) {
  fs.rmSync('results/last-run.json', { force: true });
  spawnSync('npx', ['playwright', 'test', ...files], { stdio: 'inherit', shell: true, env: { ...process.env, BUGS: bug } });
  if (!exists('results/last-run.json')) { console.log('\nPlaywright did not write results/last-run.json. See the If it goes wrong panels in the lab.\n'); process.exit(1); }
  const r = read('results/last-run.json'); const out = [];
  const walk = (s) => { (s.specs || []).forEach((sp) => out.push({ title: sp.title, ok: sp.ok, file: sp.file })); (s.suites || []).forEach(walk); };
  r.suites.forEach(walk);
  const failed = out.filter((t) => !t.ok);
  const run = { label, store: bug ? `release 2.3 (${bug} switched on)` : 'release 2.3.1 (fixed)', files, passed: out.length - failed.length, failed: failed.map((t) => t.title), tests: out.map((t) => t.title) };
  const runs = exists('results/runs.json') ? read('results/runs.json') : [];
  runs.push({ time: new Date().toISOString(), ...run }); write('results/runs.json', runs);
  return run;
}

// Test files in tests/ and the journey and incident tags in their test titles.
function testTags(only) {
  const tags = new Set();
  for (const f of fs.readdirSync('tests').filter((x) => x.endsWith('.spec.ts') && (!only || x === only))) {
    for (const m of fs.readFileSync(path.join('tests', f), 'utf8').matchAll(/test\('([^']*)'/g)) for (const t of m[1].matchAll(/@([A-Z]+-?\d+)/g)) tags.add(t[1]);
  }
  return tags;
}

function sessions() { return fs.readFileSync('production/sessions.jsonl', 'utf8').trim().split('\n').map((l) => JSON.parse(l)); }

// Share of sessions that follow each journey, and which journeys a test covers.
// only = a single test file name, to measure the original release suite (journeys.spec.ts) alone.
function journeyCoverage(only) {
  const js = read('production/journeys.json').journeys; const ss = sessions(); const tags = testTags(only);
  const rows = js.map((j) => { const re = new RegExp(j.pattern); const n = ss.filter((s) => re.test(s.events.join(' '))).length; return { ...j, sessions: n, share: pct(n, ss.length), covered: tags.has(j.id) }; });
  rows.sort((a, b) => b.sessions - a.sessions);
  const all = rows.reduce((a, r) => a + r.sessions, 0); const cov = rows.filter((r) => r.covered).reduce((a, r) => a + r.sessions, 0);
  return { rows, total: ss.length, coverage: pct(cov, all) };
}

const kb = () => read('kb/entries.json');
module.exports = { fs, path, read, write, exists, pct, runTests, testTags, sessions, journeyCoverage, kb };
