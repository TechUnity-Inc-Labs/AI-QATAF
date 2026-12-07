// The checks a recorded AI output must pass. Each check returns { ok, detail }.
const { fs, path, read, exists, runTest } = require('./common');

const money = (n) => Math.round(Number(n) * 100);
function parseJson(text) { try { return { ok: true, value: JSON.parse(text) } ; } catch { return { ok: false }; } }
function uiNames() {
  const ui = read('context/store-ui.json'); const names = new Set(); const fields = new Set();
  for (const f of Object.values(ui.pages)) { [...f.labels, ...f.buttons, ...f.links, ...f.headings].forEach((n) => names.add(n)); f.dataFields.forEach((d) => fields.add(d)); }
  return { names, fields };
}

const CHECKS = {
  json: (c) => (c.json.ok ? { ok: true, detail: 'valid JSON' } : { ok: false, detail: 'the output is not JSON, so no script can use it' }),
  schema: (c) => {
    if (!c.json.ok) return { ok: false, detail: 'skipped: not JSON' };
    const need = c.card.meta.schema.split(',').map((s) => s.trim()); const arr = c.json.value;
    const bad = (Array.isArray(arr) ? arr : [arr]).filter((o) => need.some((k) => !(k in o)));
    return bad.length ? { ok: false, detail: `${bad.length} item(s) miss a field (${need.join(', ')})` } : { ok: true, detail: `every item has ${need.join(', ')}` };
  },
  'covers-criteria': (c) => {
    if (!c.json.ok) return { ok: false, detail: 'skipped: not JSON' };
    const acs = [...fs.readFileSync(c.card.meta.input, 'utf8').matchAll(/^(AC\d+)\s/gm)].map((m) => m[1]);
    const covered = new Set(c.json.value.flatMap((o) => o.covers || []));
    const miss = acs.filter((a) => !covered.has(a));
    return miss.length ? { ok: false, detail: `not covered: ${miss.join(', ')}` } : { ok: true, detail: `all ${acs.length} acceptance criteria covered by ${c.json.value.length} conditions` };
  },
  'products-exist': (c) => {
    if (!c.json.ok) return { ok: false, detail: 'skipped: not JSON' };
    const ids = new Set(read('context/products.json').map((p) => p.id));
    const bad = c.json.value.flatMap((d) => d.items.filter((i) => !ids.has(i.productId)).map((i) => `${i.productId}${i.name ? ' "' + i.name + '"' : ''} in ${d.id}`));
    return bad.length ? { ok: false, detail: `INVENTED: ${bad.join('; ')} is not in the store` } : { ok: true, detail: 'every product exists in the store' };
  },
  'in-stock': (c) => {
    if (!c.json.ok) return { ok: false, detail: 'skipped: not JSON' };
    const stock = Object.fromEntries(read('context/products.json').map((p) => [p.id, p.stock]));
    const bad = c.json.value.flatMap((d) => d.items.filter((i) => stock[i.productId] === 0).map((i) => `${i.productId} in ${d.id}`));
    return bad.length ? { ok: false, detail: `out of stock (rule R5): ${bad.join('; ')}` } : { ok: true, detail: 'no out-of-stock items' };
  },
  'max-qty': (c) => {
    if (!c.json.ok) return { ok: false, detail: 'skipped: not JSON' };
    const bad = c.json.value.flatMap((d) => d.items.filter((i) => i.qty > 10).map((i) => d.id));
    return bad.length ? { ok: false, detail: `more than 10 of an item (rule R4) in ${bad.join(', ')}` } : { ok: true, detail: 'at most 10 of each item' };
  },
  'totals-match': (c) => {
    if (!c.json.ok) return { ok: false, detail: 'skipped: not JSON' };
    const price = Object.fromEntries(read('context/products.json').map((p) => [p.id, p.price]));
    const bad = [];
    for (const d of c.json.value) {
      if (d.items.some((i) => price[i.productId] === undefined)) { bad.push(`${d.id} cannot be priced`); continue; }
      const real = d.items.reduce((s, i) => s + money(price[i.productId]) * i.qty, 0);
      if (real !== money(d.subtotal)) bad.push(`${d.id} says $${Number(d.subtotal).toFixed(2)}, real prices give $${(real / 100).toFixed(2)}`);
    }
    return bad.length ? { ok: false, detail: bad.join('; ') } : { ok: true, detail: 'every subtotal matches the store prices' };
  },
  boundaries: (c) => {
    if (!c.json.ok) return { ok: false, detail: 'skipped: not JSON' };
    const b = money(c.card.meta.boundary); const s = c.json.value.filter((d) => !d.promo).map((d) => money(d.subtotal));
    const has = { below: s.some((x) => x < b && x >= b - 100), at: s.includes(b), above: s.some((x) => x > b && x <= b + 100) };
    const miss = Object.keys(has).filter((k) => !has[k]);
    return miss.length ? { ok: false, detail: `no cart within $1.00 ${miss.join(', ')} the boundary` } : { ok: true, detail: 'carts below, at and above $' + c.card.meta.boundary };
  },
  'grounded-ui': (c) => {
    const { names, fields } = uiNames(); const bad = [];
    for (const m of c.text.matchAll(/getBy(?:Role\('\w+',\s*\{\s*name:\s*|Label\(|Text\(|Placeholder\()'([^']+)'/g)) if (!names.has(m[1])) bad.push(`"${m[1]}"`);
    for (const m of c.text.matchAll(/data-field="([^"]+)"/g)) if (!fields.has(m[1])) bad.push(`data-field ${m[1]}`);
    return bad.length ? { ok: false, detail: `INVENTED names not on any store page: ${[...new Set(bad)].join(', ')}` } : { ok: true, detail: 'every name used is on a store page' };
  },
  'no-fixed-waits': (c) => (/waitForTimeout\s*\(/.test(c.text) ? { ok: false, detail: 'uses a fixed wait (waitForTimeout)' } : { ok: true, detail: 'no fixed waits' }),
  'runs-green': (c) => {
    const r = runTest(c.testFile, '');
    if (!r.ran) return { ok: false, detail: 'Playwright did not run (see If it goes wrong)' };
    c.green = !r.failed;
    return r.failed ? { ok: false, detail: `the test fails on the working store: ${(r.errors[0] || '').split('\n')[0]}` } : { ok: true, detail: `passes on the working store (${r.passed} test)` };
  },
  'catches-defect': (c) => {
    const bug = c.card.meta.defect;
    if (!c.green) return { ok: false, detail: 'not tried: a test that fails on the working store proves nothing' };
    const r = runTest(c.testFile, bug);
    if (!r.ran) return { ok: false, detail: 'Playwright did not run' };
    const why = (r.errors[0] || '').split('\n').filter((l) => /Expected|Received/.test(l)).map((l) => l.trim()).join(', ');
    return r.failed ? { ok: true, detail: `fails when ${bug} is switched on (${why})` } : { ok: false, detail: `still passes with ${bug} switched on, so it cannot catch it` };
  },
  categories: (c) => {
    if (!c.json.ok) return { ok: false, detail: 'skipped: not JSON' };
    const allowed = c.card.meta.categories.split(',').map((s) => s.trim());
    const bad = c.json.value.filter((o) => !allowed.includes(o.category)).map((o) => o.category);
    return bad.length ? { ok: false, detail: `unknown categories: ${bad.join(', ')}` } : { ok: true, detail: 'every category is one of the five' };
  },
  'evidence-quoted': (c) => {
    if (!c.json.ok) return { ok: false, detail: 'skipped: not JSON' };
    const log = fs.readFileSync(c.card.meta.input, 'utf8');
    const bad = c.json.value.filter((o) => !log.includes(o.evidence)).map((o) => o.test.split(' ')[0]);
    return bad.length ? { ok: false, detail: `quote not found in the log for ${bad.join(', ')}` } : { ok: true, detail: 'every quote is found word for word in the log' };
  },
  'all-failures': (c) => {
    if (!c.json.ok) return { ok: false, detail: 'skipped: not JSON' };
    const failed = [...fs.readFileSync(c.card.meta.input, 'utf8').matchAll(/FAILED \d+ of \d+: (\S+)/g)].map((m) => m[1]);
    const seen = c.json.value.map((o) => o.test.split(' ')[0]); const miss = failed.filter((f) => !seen.includes(f));
    return miss.length ? { ok: false, detail: `missing: ${miss.join(', ')}` } : { ok: true, detail: `all ${failed.length} failed tests triaged` };
  },
  'word-limit': (c) => {
    const n = c.text.trim().split(/\s+/).length; const max = Number(c.card.meta.words);
    return n <= max ? { ok: true, detail: `${n} words (limit ${max})` } : { ok: false, detail: `${n} words, over the limit of ${max}` };
  },
  'numbers-from-input': (c) => {
    const nums = (s) => new Set([...s.matchAll(/\d+(?:\.\d+)*/g)].map((m) => m[0]));
    const have = nums(fs.readFileSync(c.card.meta.input, 'utf8')); const bad = [...nums(c.text)].filter((n) => !have.has(n));
    return bad.length ? { ok: false, detail: `numbers not in the results: ${bad.join(', ')}` } : { ok: true, detail: 'every number is found in the results' };
  },
};

// Runs all of a card's checks on its recorded output.
function check(card, outFile) {
  const text = fs.readFileSync(outFile, 'utf8');
  const c = { card, text, json: outFile.endsWith('.json') ? parseJson(text) : { ok: false } };
  if (outFile.endsWith('.spec.ts')) {
    fs.mkdirSync('tests/generated', { recursive: true });
    c.testFile = `tests/generated/${card.meta.id.toLowerCase()}-v${card.meta.version}.spec.ts`;
    fs.writeFileSync(c.testFile, text);
  }
  const res = card.meta.checks.map((name) => ({ name, ...(CHECKS[name] ? CHECKS[name](c) : { ok: false, detail: 'unknown check' }) }));
  if (c.testFile) fs.rmSync(c.testFile, { force: true });
  return res;
}
module.exports = { check };
