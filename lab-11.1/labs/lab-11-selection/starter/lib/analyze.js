// Change analysis: which parts of the store does a change touch?
// A "touchpoint" is something a test can reach: an API route (POST /api/login),
// a page (PAGE /checkout) or a file the browser loads (GET /styles.css).
const fs = require('fs');
const path = require('path');
const { STORE } = require('./store');

const PAGES = { 'index.html': '/', 'product.html': '/product', 'cart.html': '/cart', 'login.html': '/login', 'checkout.html': '/checkout', 'orders.html': '/orders', 'confirmation.html': '/confirmation' };

// Reads server.js and finds each API route and the lines that belong to it.
function routes(lines) {
  const out = [];
  lines.forEach((line, i) => {
    if (!/^\s*if \(.*\bm === '/.test(line) && !/^\s*if \(\(m ===/.test(line)) return;
    const methods = [...line.matchAll(/m === '(\w+)'/g)].map((x) => x[1]);
    const paths = [...line.matchAll(/p === '([^']+)'/g)].map((x) => x[1]);
    for (const x of line.matchAll(/p\.match\(\/\^(.*?)\$\//g)) paths.push(x[1].replace(/\\\//g, '/').replace(/\(\[\\w-\]\+\)/g, ':id'));
    if (!methods.length || !paths.length) return;
    out.push({ line: i, touch: methods.flatMap((m) => paths.map((p) => `${m} ${p}`)) });
  });
  out.forEach((r, k) => { r.end = k + 1 < out.length ? out[k + 1].line - 1 : lines.length - 1; r.body = lines.slice(r.line, r.end + 1).join('\n'); });
  return out;
}

function touchpointsFor(change) {
  const file = change.file.replace(/\\/g, '/');
  if (file.startsWith('public/')) {
    const name = file.slice(7);
    if (PAGES[name]) return { touch: [`PAGE ${PAGES[name]}`], how: `${name} is the page served at ${PAGES[name]}` };
    return { touch: [`GET /${name}`], how: `${name} is loaded by the browser on every page` };
  }
  if (file === 'server.js') {
    const text = fs.readFileSync(path.join(STORE, 'server.js'), 'utf8');
    const lines = text.split('\n');
    const at = text.slice(0, text.indexOf(change.find)).split('\n').length - 1;
    const rs = routes(lines);
    const r = rs.find((x) => at >= x.line && at <= x.end);
    if (r) return { touch: r.touch, how: `line ${at + 1} of server.js is inside the route ${r.touch.join(', ')}` };
    // Not inside a route: find the function it belongs to, then every route that calls it.
    for (let i = at; i >= 0; i--) {
      const m = lines[i].match(/^function (\w+)/);
      if (m) {
        const callers = rs.filter((x) => new RegExp(`\\b${m[1]}\\(`).test(x.body));
        return { touch: [...new Set(callers.flatMap((x) => x.touch))], how: `line ${at + 1} of server.js is inside ${m[1]}(), which ${callers.length} routes call` };
      }
    }
    return { touch: [], how: `line ${at + 1} of server.js is outside every route and function` };
  }
  return { touch: [], how: `no test in the map loads ${file} directly` };
}

module.exports = { touchpointsFor, PAGES };
