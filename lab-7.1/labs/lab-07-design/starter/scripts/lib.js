// Shared code for Lab 7.1: read Gherkin scenarios, check them against user story US-14,
// find duplicates and gaps, and try them against versions of the cart that contain bugs.
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const LAB = path.join(ROOT, '..');
const WORK = path.join(ROOT, 'scenarios.feature');

const CRITERIA = {
  AC1: 'Shipping is free at $50.00 or more after discount; otherwise $5.99',
  AC2: 'SAVE10 takes 10% off the subtotal, rounded to the cent; codes are not case-sensitive',
  AC3: 'An unknown code shows "This promo code is not valid" and changes nothing',
  AC4: 'A customer can buy 1 to 10 of each item',
  AC5: 'Removing the last item shows "Your cart is empty." and a count of 0',
  AC6: 'Tax is 8% of the total after discount; shipping is not taxed',
};
const TYPES = ['positive', 'negative', 'boundary', 'edge', 'recovery'];

// ---------- reading and writing .feature files ----------
function parse(text) {
  const lines = text.replace(/\r/g, '').split('\n');
  const out = { header: [], feature: 'Cart pricing', scenarios: [] };
  let tags = [], cur = null;
  for (const raw of lines) {
    const l = raw.trim();
    if (!l) continue;
    if (l.startsWith('#')) { if (!out.scenarios.length && !cur) out.header.push(l); continue; }
    if (l.startsWith('Feature:')) { out.feature = l.slice(8).trim(); continue; }
    if (l.startsWith('Rule:')) continue;
    if (l.startsWith('@')) { tags = l.split(/\s+/).map((t) => t.slice(1)); continue; }
    const m = l.match(/^Scenario:\s*(S\d+)?\s*(.*)$/);
    if (m) { cur = { id: m[1] || 'S' + String(out.scenarios.length + 1).padStart(2, '0'), name: m[2], tags, steps: [] }; out.scenarios.push(cur); tags = []; continue; }
    const s = l.match(/^(Given|When|Then|And|But)\s+(.*)$/);
    if (s && cur) { const prev = cur.steps.length ? cur.steps[cur.steps.length - 1].kw : 'Given'; cur.steps.push({ kw: /And|But/.test(s[1]) ? prev : s[1], word: s[1], text: s[2] }); }
  }
  for (const sc of out.scenarios) {
    sc.ac = sc.tags.find((t) => /^AC\d+$/.test(t)) || null;
    sc.type = sc.tags.find((t) => TYPES.includes(t)) || 'untagged';
  }
  return out;
}
const read = (file) => parse(fs.readFileSync(file, 'utf8'));
function write(file, feat, header) {
  const out = [...(header || feat.header), `Feature: ${feat.feature}`, '  Customers see what they will pay before they check out.', ''];
  const groups = {};
  for (const sc of feat.scenarios) (groups[sc.ac || 'none'] = groups[sc.ac || 'none'] || []).push(sc);
  for (const ac of Object.keys(groups).sort()) {
    out.push(`  Rule: ${ac} ${CRITERIA[ac] || 'Not linked to a criterion'}`, '');
    for (const sc of groups[ac]) {
      out.push(`    @${sc.tags.join(' @')}`, `    Scenario: ${sc.id} ${sc.name}`);
      for (const st of sc.steps) out.push(`      ${st.word} ${st.text}`);
      out.push('');
    }
  }
  fs.writeFileSync(file, out.join('\n'));
}

// ---------- the cart rules from the story, with optional planted bugs ----------
const cents = (x) => Math.round(x * 100 + 1e-7) / 100;
const money = (x) => '$' + x.toFixed(2);
const BUGS = {
  B1: 'Free shipping starts above $50.00, not at $50.00',
  B2: 'The discount is rounded down to 10 cents',
  B3: 'Free shipping is judged before the discount',
  B4: 'An 11th item of the same kind is allowed',
  B5: 'Lowercase promo codes are refused',
  B6: 'Shipping is taxed',
};
const N = (s) => Number(String(s).replace(/[$,]/g, ''));
function run(sc, bug) {
  const st = { subtotal: 0, qty: 0, items: 0, promo: null, msg: null, silent: null };
  const sum = () => {
    const discount = !st.promo ? 0 : bug === 'B2' ? Math.floor(st.subtotal * 0.1 * 10 + 1e-7) / 10 : cents(st.subtotal * 0.1);
    const after = cents(st.subtotal - discount);
    const free = bug === 'B1' ? after > 50 : bug === 'B3' ? st.subtotal >= 50 : after >= 50;
    const shipping = st.items === 0 || free ? 0 : 5.99;
    const tax = cents((bug === 'B6' ? after + shipping : after) * 0.08);
    return { discount, after, shipping, tax, total: cents(after + shipping + tax) };
  };
  const results = [];
  for (const step of sc.steps) {
    const t = step.text; let m;
    if (step.kw === 'Given' || step.kw === 'When') {
      if ((m = t.match(/^my cart holds items worth (\$[\d.,]+)$/))) { st.subtotal = N(m[1]); st.items = 1; st.qty = 1; }
      else if ((m = t.match(/^my cart holds (\d+) of one item$/))) { st.qty = +m[1]; st.items = 1; st.subtotal = st.qty * 10; }
      else if (/^my cart holds one product$/.test(t)) { st.subtotal = 24.99; st.items = 1; st.qty = 1; }
      else if (/^I open my cart$/.test(t)) { /* nothing changes */ }
      else if ((m = t.match(/^I apply the promo code "(.*)"$/))) {
        const code = bug === 'B5' ? m[1].trim() : m[1].trim().toUpperCase();
        if (code === 'SAVE10') { st.promo = code; st.msg = null; } else st.msg = 'This promo code is not valid';
      }
      else if (/^I remove the promo code$/.test(t)) st.promo = null;
      else if ((m = t.match(/^I change the quantity to (\d+)$/))) {
        const q = +m[1];
        if (q > (bug === 'B4' ? 11 : 10)) st.msg = 'You can buy at most 10 of each item';
        else if (q < 1) st.silent = `The story does not say what happens when the quantity is ${q}.`;
        else st.qty = q;
      }
      else if (/^I remove it$/.test(t)) { st.items = 0; st.qty = 0; st.subtotal = 0; st.promo = null; st.msg = 'Your cart is empty.'; }
      else return { status: 'notInStory', why: `"${step.word} ${t}" is not a step in the story.` };
      continue;
    }
    if (st.silent) return { status: 'notInStory', why: st.silent };
    const s = sum();
    let want, got;
    if ((m = t.match(/^shipping shows (?:"Free"|(\$[\d.]+))$/))) { want = m[1] ? N(m[1]) : 0; got = s.shipping; results.push(['shipping', want, got, s]); }
    else if ((m = t.match(/^the discount is (\$[\d.]+)$/))) results.push(['discount', N(m[1]), s.discount, s]);
    else if ((m = t.match(/^the tax is (\$[\d.]+)$/))) results.push(['tax', N(m[1]), s.tax, s]);
    else if ((m = t.match(/^the total is (\$[\d.]+)$/))) results.push(['total', N(m[1]), s.total, s]);
    else if ((m = t.match(/^I see "(.*)"$/))) results.push(['message', m[1], st.msg || '(no message)', s]);
    else if ((m = t.match(/^the quantity is (\d+)$/))) results.push(['quantity', +m[1], st.qty, s]);
    else if ((m = t.match(/^the cart count in the header shows (\d+)$/))) results.push(['cart count', +m[1], st.qty, s]);
    else return { status: 'notInStory', why: `"${step.word} ${t}" is not a result in the story.` };
  }
  const bad = results.find((r) => r[1] !== r[2]);
  if (bad) {
    const show = (v) => (typeof v === 'number' && bad[0] !== 'quantity' && bad[0] !== 'cart count' ? (bad[0] === 'shipping' && v === 0 ? '"Free"' : money(v)) : JSON.stringify(v));
    const ac = { shipping: 'AC1', discount: 'AC2', tax: 'AC6', total: 'AC1 and AC6', quantity: 'AC4', 'cart count': 'AC5' }[bad[0]] || sc.ac;
    let why = `The story gives ${bad[0]} ${show(bad[2])}, not ${show(bad[1])} (${ac}).`;
    if (bad[0] === 'shipping') why += ` After the discount the order is ${money(bad[3].after)}.`;
    if (bad[0] === 'discount') { const sub = cents(bad[3].after + bad[3].discount); why += ` 10% of ${money(sub)} is $${(sub * 0.1).toFixed(3)}, which rounds to ${money(bad[3].discount)}.`; }
    return { status: 'wrong', why, outcome: results.map((r) => r[2]) };
  }
  return { status: 'match', outcome: results.map((r) => r[2]) };
}

// ---------- checking a whole set ----------
const codeKind = (c) => (c === 'SAVE10' ? 'valid' : c.trim().toUpperCase() === 'SAVE10' ? 'other-case' : 'unknown');
const shape = (sc) => sc.steps.map((s) => (s.kw === 'Then' ? s.text.replace(/\$[\d.]+/g, '#') : s.text.replace(/"([^"]*)"/g, (m, c) => codeKind(c)).replace(/\$[\d.]+|\d+/g, '#'))).join(' | ');
function check(feat) {
  const seen = {};
  const rows = feat.scenarios.map((sc) => {
    const r = run(sc);
    const row = { ...sc, ...r };
    if (!sc.ac || !CRITERIA[sc.ac]) { row.status = 'notInStory'; row.why = 'It is not linked to an acceptance criterion.'; }
    const key = sc.ac + '/' + sc.type + '/' + shape(sc);
    if (row.status === 'match' && seen[key]) { row.status = 'duplicate'; row.why = `It tests the same thing as ${seen[key]}, with different numbers.`; }
    else if (row.status === 'match') seen[key] = sc.id;
    return row;
  });
  const covered = Object.keys(CRITERIA).filter((ac) => rows.some((r) => r.ac === ac && r.status === 'match'));
  const byType = Object.fromEntries(TYPES.map((t) => [t, rows.filter((r) => r.type === t).length]));
  return { rows, covered, missing: Object.keys(CRITERIA).filter((a) => !covered.includes(a)), byType };
}
function catches(feat) {
  const ok = check(feat).rows.filter((r) => r.status === 'match');
  return Object.keys(BUGS).map((b) => ({ bug: b, text: BUGS[b], by: ok.filter((sc) => { const r = run(sc, b); return r.status !== 'match' || JSON.stringify(r.outcome) !== JSON.stringify(sc.outcome); }).map((s) => s.id) }));
}
const LABEL = { match: 'Matches the story', wrong: 'Does not match the story', notInStory: 'Not in the story', duplicate: 'Duplicate' };
function report(feat, title) {
  const c = check(feat);
  const n = (s) => c.rows.filter((r) => r.status === s).length;
  console.log(`\n${title}: ${c.rows.length} scenarios`);
  console.log(`  By type: ${Object.entries(c.byType).filter(([, v]) => v).map(([k, v]) => `${v} ${k}`).join(', ')}`);
  const v = (k, one, many) => `${n(k)} ${n(k) === 1 ? one : many}`;
  console.log(`  ${v('match', 'matches', 'match')} the story, ${v('wrong', 'does not match', 'do not match')}, ${n('notInStory')} not in the story, ${v('duplicate', 'duplicate', 'duplicates')}`);
  console.log(`  Acceptance criteria covered: ${c.covered.length} of 6${c.missing.length ? '   NOT COVERED: ' + c.missing.join(', ') : ''}\n`);
  for (const r of c.rows) if (r.status !== 'match') console.log(`  ${r.id}  ${LABEL[r.status].toUpperCase()}: ${r.name}\n       ${r.why}`);
  return c;
}
module.exports = { ROOT, LAB, WORK, CRITERIA, TYPES, BUGS, LABEL, parse, read, write, run, check, catches, report };
