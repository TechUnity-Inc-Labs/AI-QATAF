// Shared helpers for the Lab 18.1 scripts. Plain Node.js, no extra packages.
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const write = (f, o) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(o, null, 2) + '\n'); };
const exists = (f) => fs.existsSync(f);
const SECTIONS = ['Role', 'Context', 'Task', 'Constraints', 'Output format', 'Checks'];

// Reads a prompt card: front matter (key: value lines between ---) and ## sections.
function parseCard(file) {
  const text = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  const meta = {}; const sections = {};
  if (!m) return { file, meta, sections, text };
  for (const line of m[1].split('\n')) { const i = line.indexOf(':'); if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim(); }
  let cur = null;
  for (const line of m[2].split('\n')) {
    const h = line.match(/^##\s+(.+?)\s*$/);
    if (h) { cur = h[1]; sections[cur] = ''; } else if (cur) sections[cur] += line + '\n';
  }
  for (const k of Object.keys(sections)) sections[k] = sections[k].trim();
  meta.version = Number(meta.version || 0);
  meta.checks = (meta.checks || '').split(',').map((s) => s.trim()).filter(Boolean);
  return { file, meta, sections, text };
}

// What a card is missing: the six parts of a prompt, a named reviewer, and grounding in store facts.
function lintCard(card) {
  const problems = [];
  for (const s of SECTIONS) if (!card.sections[s]) problems.push(`no ${s} section`);
  if (card.meta.grounding) {
    const all = Object.values(card.sections).join('\n');
    for (const g of card.meta.grounding.split(',').map((x) => x.trim())) if (!all.includes(`{{${g}}}`)) problems.push(`does not use the store facts {{${g}}}`);
  }
  if (!card.meta.reviewedBy) problems.push('no reviewedBy (a person must review each version)');
  return problems;
}

const cardIds = () => fs.readdirSync('prompts').filter((f) => /^P-[A-Z]+-\d+\.md$/.test(f)).map((f) => f.replace('.md', '')).sort();
const current = (id) => parseCard(`prompts/${id}.md`);
function versionCard(id, v) {
  const cur = current(id);
  if (cur.meta.version === v) return cur;
  const f = `prompts/history/${id}.v${v}.md`;
  return exists(f) ? parseCard(f) : null;
}
function versions(id) {
  const vs = new Set([current(id).meta.version]);
  for (const f of fs.readdirSync('prompts/history')) { const m = f.match(new RegExp(`^${id}\\.v(\\d+)\\.md$`)); if (m) vs.add(Number(m[1])); }
  return [...vs].sort((a, b) => a - b);
}
function outputFile(id, v) {
  const d = `outputs/${id}`; if (!exists(d)) return null;
  const f = fs.readdirSync(d).find((x) => x.startsWith(`v${v}.`));
  return f ? path.join(d, f) : null;
}

// Runs Playwright on one test file. bug = a defect to switch on in the store, or ''.
function runTest(file, bug) {
  fs.rmSync('results/last-run.json', { force: true });
  spawnSync('npx', ['playwright', 'test', file], { stdio: 'ignore', shell: true, env: { ...process.env, BUGS: bug } });
  if (!exists('results/last-run.json')) return { ran: false, passed: 0, failed: 0, errors: [] };
  const r = read('results/last-run.json'); const out = [];
  const walk = (s) => { (s.specs || []).forEach((sp) => out.push(sp)); (s.suites || []).forEach(walk); };
  r.suites.forEach(walk);
  const errors = [];
  for (const sp of out) for (const t of sp.tests || []) for (const res of t.results || []) for (const e of res.errors || []) errors.push(String(e.message || '').replace(/\u001b\[[0-9;]*m/g, ''));
  return { ran: true, passed: out.filter((s) => s.ok).length, failed: out.filter((s) => !s.ok).length, errors };
}

const isPerson = (who) => who && !/assistant|agent|\bai\b|\bbot\b|copilot|claude|gpt|gemini/i.test(who);
module.exports = { fs, path, read, write, exists, SECTIONS, parseCard, lintCard, cardIds, current, versionCard, versions, outputFile, runTest, isPerson };
