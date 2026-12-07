// A small, transparent self-healing locator for the AI-QATAF Lab 9.1.
// Commercial tools work the same way at heart: they remember what an element looked like
// (its fingerprint), and when the old locator finds nothing they score the elements on the
// page and pick the closest match. This one writes down every decision it makes.
import { Page, Locator, test } from '@playwright/test';
import fs from 'fs';
import path from 'path';

const ROOT = path.join(__dirname, '..');
const read = (f: string) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));

type Fingerprint = { selector: string; tag: string; type: string; name: string; form: string; heading: string; index: number };
type Candidate = Omit<Fingerprint, 'selector'> & { id: string };

// How much each matching attribute adds to the score (total 1.0).
const WEIGHTS = { tag: 0.1, type: 0.2, form: 0.2, heading: 0.15, index: 0.1, name: 0.25 };

function words(s: string) { return new Set(s.toLowerCase().split(/\W+/).filter(Boolean)); }
function nameSimilarity(a: string, b: string) {
  const A = words(a), B = words(b);
  const shared = [...A].filter((w) => B.has(w)).length;
  return A.size + B.size === 0 ? 1 : shared / new Set([...A, ...B]).size;
}

export async function heal(page: Page, key: string): Promise<Locator> {
  const fp: Fingerprint = read('heal/fingerprints.json')[key];
  if (!fp) throw new Error(`No fingerprint for "${key}" in heal/fingerprints.json`);
  await page.waitForLoadState('networkidle'); // let the page finish building itself first
  const original = page.locator(fp.selector);
  try { await original.waitFor({ state: 'attached', timeout: 2000 }); return original; } catch { /* broken: try to heal */ }

  const rules = read('healing-rules.json');
  if (rules.mode === 'off') throw new Error(`Locator ${fp.selector} for "${key}" found nothing. Self-healing is off.`);

  // Describe every element of the same kind on the page, the same way the fingerprint does.
  const candidates: Candidate[] = await page.evaluate((tag) => {
    const nameOf = (el: HTMLElement) => {
      const lbl = el.id ? document.querySelector(`label[for="${el.id}"]`) : null;
      return (el.getAttribute('aria-label') || (lbl && lbl.textContent) || el.textContent || '').trim();
    };
    const headingOf = (el: HTMLElement) => {
      const hs = [...document.querySelectorAll('h1, h2')].filter((h) => h.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING);
      return hs.length ? (hs[hs.length - 1].textContent || '').trim() : '';
    };
    return [...document.querySelectorAll(tag)].map((n) => {
      const el = n as HTMLInputElement;
      const form = el.form ? el.form.id : '';
      const same = form ? [...el.form!.querySelectorAll(tag)] : [];
      return { id: el.id, tag, type: el.type || '', name: nameOf(el), form, heading: headingOf(el), index: same.indexOf(el) };
    });
  }, fp.tag);

  const scored = candidates.filter((c) => c.id).map((c) => {
    const same: string[] = [], changed: { attribute: string; was: string; now: string }[] = [];
    let score = 0;
    for (const a of ['tag', 'type', 'form', 'heading', 'index'] as const) {
      if (String(c[a]) === String(fp[a])) { score += WEIGHTS[a]; same.push(a); }
      else changed.push({ attribute: a, was: String(fp[a]), now: String(c[a]) });
    }
    const sim = nameSimilarity(fp.name, c.name);
    score += WEIGHTS.name * sim;
    if (sim === 1) same.push('name'); else changed.push({ attribute: 'name', was: fp.name, now: c.name });
    changed.unshift({ attribute: 'id', was: fp.selector, now: '#' + c.id });
    return { c, score: Math.round(score * 100) / 100, same, changed };
  }).sort((x, y) => y.score - x.score);

  const best = scored[0];
  const testName = test.info().title;
  const critical = (rules.critical || []).includes(key);
  const to = best ? '#' + best.c.id : '(nothing)';
  const decisions = read('heal-decisions.json');
  const decision = decisions.slice().reverse().find((d: any) => d.key === key && d.to === to);

  let action: string, message = '';
  if (!best || best.score < rules.minScore) { action = 'no match'; message = `No element scored ${rules.minScore} or more.`; }
  else if (decision && decision.decision === 'rejected') { action = 'blocked'; message = `This heal was rejected by ${decision.by}: ${decision.reason}`; }
  else if (rules.mode === 'report') { action = 'suggested'; message = 'Report mode: the repair was suggested, not applied.'; }
  else if (critical && !(decision && decision.decision === 'approved')) { action = 'needs approval'; message = `"${key}" is in a critical flow, so a person must approve this heal first.`; }
  else { action = 'applied'; }

  const log = read('heal-log.json');
  log.push({ n: log.length + 1, time: new Date().toISOString(), test: testName, key, bug: process.env.BUGS || 'none',
    mode: rules.mode, from: fp.selector, to, score: best ? best.score : 0, critical, action, same: best ? best.same : [], changed: best ? best.changed : [] });
  fs.writeFileSync(path.join(ROOT, 'heal-log.json'), JSON.stringify(log, null, 2) + '\n');

  const line = `HEAL #${log.length} ${key}: ${fp.selector} -> ${to} (score ${best ? best.score : 0}) ${action.toUpperCase()}`;
  console.log(line);
  if (action !== 'applied') throw new Error(`Locator ${fp.selector} for "${key}" found nothing. ${line}. ${message} Run: npm run heals`);
  return page.locator(to);
}
