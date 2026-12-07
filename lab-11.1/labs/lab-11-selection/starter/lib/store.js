// Copies the demo store into .work\store, applies one change to the copy and starts it.
// The real demo-store folder is never edited.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { spawn } = require('child_process');

const STORE = path.resolve(__dirname, '../../../../demo-store');
const WORK = path.resolve(__dirname, '../.work/store');
const PORT = 3011;

function freshCopy() {
  fs.rmSync(WORK, { recursive: true, force: true });
  fs.mkdirSync(WORK, { recursive: true });
  for (const f of ['server.js', 'package.json']) fs.copyFileSync(path.join(STORE, f), path.join(WORK, f));
  fs.cpSync(path.join(STORE, 'public'), path.join(WORK, 'public'), { recursive: true });
  fs.cpSync(path.join(STORE, 'data'), path.join(WORK, 'data'), { recursive: true });
  return WORK;
}

function readChange(id) {
  const f = path.resolve(__dirname, '../changes', `${id}.json`);
  if (!fs.existsSync(f)) { console.error(`No change called "${id}". The changes are c1 to c6 (see the changes folder).`); process.exit(1); }
  return JSON.parse(fs.readFileSync(f, 'utf8'));
}

function applyChange(change) {
  const file = path.join(WORK, change.file);
  const text = fs.readFileSync(file, 'utf8');
  if (!text.includes(change.find)) throw new Error(`Change ${change.id}: text not found in ${change.file}`);
  fs.writeFileSync(file, text.replace(change.find, change.replace));
}

function health(port) {
  return new Promise((resolve) => {
    const req = http.get({ host: '127.0.0.1', port, path: '/api/health', timeout: 1000 }, (res) => { res.resume(); resolve(res.statusCode === 200); });
    req.on('error', () => resolve(false)); req.on('timeout', () => { req.destroy(); resolve(false); });
  });
}

async function start(port = PORT) {
  if (await health(port)) { console.error(`Port ${port} is already in use. Close the other terminal that is running a store or a lab, then try again.`); process.exit(1); }
  const child = spawn(process.execPath, [path.join(WORK, 'server.js'), `--port=${port}`], { stdio: 'ignore' });
  for (let i = 0; i < 50; i++) { if (await health(port)) return child; await new Promise((r) => setTimeout(r, 200)); }
  child.kill(); throw new Error('The store copy did not start.');
}

// Runs the 24 tests once and returns { tests: [{ id, ok, ms, start }], passed, failed, ms }.
function runSuite(url, jsonFile) {
  fs.mkdirSync(path.dirname(jsonFile), { recursive: true });
  fs.rmSync(jsonFile, { force: true });
  return new Promise((resolve, reject) => {
    const child = spawn('npx', ['playwright', 'test', '--reporter=json'], { shell: true, stdio: ['ignore', 'ignore', 'pipe'], env: { ...process.env, STORE_URL: url, PLAYWRIGHT_JSON_OUTPUT_NAME: jsonFile } });
    let err = '';
    child.stderr.on('data', (d) => { err += d; });
    child.on('close', () => {
      if (!fs.existsSync(jsonFile)) { console.error(err); return reject(new Error('Playwright did not produce a result file. Did step 1 (npm install) finish?')); }
      resolve(readResults(jsonFile));
    });
  });
}

function readResults(jsonFile) {
  const j = JSON.parse(fs.readFileSync(jsonFile, 'utf8'));
  const tests = [];
  const walk = (suite, file) => {
    for (const s of suite.specs || []) for (const t of s.tests) {
      const res = t.results[t.results.length - 1] || {};
      tests.push({ id: `${(s.file || file).replace(/\\/g, '/')} > ${s.title}`, ok: res.status === 'passed', ms: res.duration || 0, start: Date.parse(res.startTime || 0) });
    }
    for (const c of suite.suites || []) walk(c, c.file || file);
  };
  for (const s of j.suites) walk(s, s.file);
  tests.sort((a, b) => a.id.localeCompare(b.id));
  return { tests, passed: tests.filter((t) => t.ok).length, failed: tests.filter((t) => !t.ok).length, ms: tests.reduce((s, t) => s + t.ms, 0) };
}

const sec = (ms) => (ms / 1000).toFixed(1) + ' s';
module.exports = { STORE, WORK, PORT, freshCopy, readChange, applyChange, start, runSuite, readResults, sec };
