// Step 3: record the impact map. A small recorder sits between the tests and the store
// and notes every page, file and API route each test reaches.
const fs = require('fs');
const http = require('http');
const S = require('../lib/store');
const REC = 3012;
const norm = (method, url) => {
  const p = url.split('?')[0];
  if (p === '/api/test/reset' || p === '/favicon.ico') return null;
  if (p.startsWith('/api/')) return `${method} ${p.replace(/^(\/api\/(products|cart\/items|orders))\/(?!draft$)[\w-]+$/, '$1/:id')}`;
  if (/\.(js|css|svg)$/.test(p)) return `GET ${p}`;
  return `PAGE ${p}`;
};
(async () => {
  S.freshCopy();
  const store = await S.start();
  const log = [];
  const rec = http.createServer((req, res) => {
    log.push({ t: Date.now(), touch: norm(req.method, req.url) });
    const up = http.request({ host: '127.0.0.1', port: S.PORT, path: req.url, method: req.method, headers: req.headers }, (u) => { res.writeHead(u.statusCode, u.headers); u.pipe(res); });
    up.on('error', () => { res.writeHead(502); res.end(); });
    req.pipe(up);
  }).listen(REC, '127.0.0.1');
  console.log('\nRecording which parts of the store each test reaches. This runs all 24 tests once (about a minute).\n');
  let r;
  try { r = await S.runSuite(`http://127.0.0.1:${REC}`, 'results/map-run.json'); } finally { store.kill(); rec.close(); }
  // The tests run one at a time, so each request belongs to the test that started most recently.
  const byStart = [...r.tests].sort((a, b) => a.start - b.start);
  const map = Object.fromEntries(r.tests.map((t) => [t.id, new Set()]));
  for (const x of log) {
    if (!x.touch) continue;
    let owner = null;
    for (const t of byStart) { if (t.start <= x.t) owner = t; else break; }
    if (owner) map[owner.id].add(x.touch);
  }
  for (const id of Object.keys(map)) map[id] = [...map[id]].sort();
  fs.writeFileSync('impact-map.json', JSON.stringify(map, null, 2));
  const all = [...new Set(Object.values(map).flat())].sort();
  for (const [id, tp] of Object.entries(map)) console.log(`  ${id}\n      ${tp.join(', ')}`);
  console.log(`\nIMPACT MAP: ${Object.keys(map).length} tests, ${all.length} touchpoints, saved in impact-map.json.`);
  if (r.failed) console.log(`Note: ${r.failed} tests failed during recording. Run npm run full first and check it gives 24 passed.`);
  console.log('');
})();
