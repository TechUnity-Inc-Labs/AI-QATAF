// Step 3: mutation testing. Makes ten small changes (mutants) to a COPY of the store,
// runs the tests against each copy and reports which changes the tests notice (killed)
// and which they miss (survived). The real demo store is never changed.
const { spawn, spawnSync } = require('child_process');
const os = require('os'); const http = require('http');
const { fs, path, read, write, exists, audit, fileId, TEST_FILE, pad } = require('../lib/common');
const STORE = path.resolve('../../../demo-store'); const PORT = 3100;
if (!exists(path.join(STORE, 'server.js'))) { console.log(`\nCannot find the demo store at ${STORE}. Unzip the lab package into C:\\AIQATAF.\n`); process.exit(1); }
const mutants = read('governance/mutants.json').mutants;
const prev = exists('results/mutation.json') ? read('results/mutation.json') : null;
const equivalent = prev && prev.file === fileId() ? prev.equivalent || {} : {};
const health = () => new Promise((res) => { const r = http.get(`http://127.0.0.1:${PORT}/api/health`, (x) => { x.resume(); res(x.statusCode === 200); }); r.on('error', () => res(false)); r.setTimeout(500, () => { r.destroy(); res(false); }); });
async function runOn(dir) {
  const srv = spawn(process.execPath, [path.join(dir, 'server.js'), `--port=${PORT}`], { stdio: 'ignore' });
  let up = false; for (let i = 0; i < 40 && !up; i++) { await new Promise((r) => setTimeout(r, 250)); up = await health(); }
  if (!up) { srv.kill(); console.log(`\nThe store copy did not start on port ${PORT}. Close other programs using that port and retry.\n`); process.exit(1); }
  fs.rmSync('results/mutant-run.json', { force: true });
  spawnSync('npx', ['playwright', 'test'], { stdio: 'ignore', shell: true, env: { ...process.env, BASE_URL: `http://127.0.0.1:${PORT}` } });
  srv.kill(); await new Promise((r) => setTimeout(r, 300));
  if (!exists('results/mutant-run.json')) { console.log('\nPlaywright did not write a result. Run npm test first to check that the tests run.\n'); process.exit(1); }
  const out = []; const walk = (s) => { (s.specs || []).forEach((sp) => sp.tests.forEach((t) => out.push({ title: sp.title, status: t.status, skipped: t.status === 'skipped' || (t.results[0] || {}).status === 'skipped', failed: t.status === 'unexpected' }))); (s.suites || []).forEach(walk); };
  read('results/mutant-run.json').suites.forEach(walk);
  return out;
}
(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'aiqataf-mutants-'));
  console.log(`\nMUTATION TESTING: ${TEST_FILE} against ${mutants.length} changed copies of the store\n`);
  const base = path.join(tmp, 'original'); fs.cpSync(STORE, base, { recursive: true });
  const b = await runOn(base);
  if (b.some((t) => t.failed)) { console.log('Some tests fail on the UNCHANGED store. Fix them first (npm test shows which).\n'); process.exit(1); }
  console.log(`  Check: all tests pass on the unchanged store (${b.filter((t) => !t.skipped).length} ran, ${b.filter((t) => t.skipped).length} skipped).\n`);
  const results = [];
  for (const m of mutants) {
    const dir = path.join(tmp, m.id); fs.cpSync(STORE, dir, { recursive: true });
    const f = path.join(dir, 'server.js'); fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(m.find, m.replace));
    const r = await runOn(dir); const by = r.filter((t) => t.failed).map((t) => t.title.split(' ')[0]);
    const status = by.length ? 'KILLED' : equivalent[m.id] ? 'EQUIVALENT' : 'SURVIVED';
    results.push({ id: m.id, requirement: m.requirement, what: m.what, status, killedBy: by });
    console.log(`  ${m.id}  ${pad(m.requirement, 4)}${pad(m.what, 62)}${status}${by.length ? ' by ' + by.join(', ') : ''}`);
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  const killed = results.filter((r) => r.status === 'KILLED').length; const eq = results.filter((r) => r.status === 'EQUIVALENT').length;
  const score = Math.round((killed / (results.length - eq)) * 100);
  write('results/mutation.json', { file: fileId(), killed, equivalent, total: results.length, score, results });
  audit('mutation tester', 'tool', 'mutation test', `${TEST_FILE} (${fileId()})`, `${killed} of ${results.length - eq} killed (${score}%)`, { survived: results.filter((r) => r.status === 'SURVIVED').map((r) => r.id) });
  console.log(`\nMUTATION SCORE: ${killed} of ${results.length - eq} mutants killed (${score}%)${eq ? `, ${eq} marked equivalent` : ''}. The policy asks for at least ${read('governance/policy.json').minimumMutationScorePercent}%.\n`);
})();
