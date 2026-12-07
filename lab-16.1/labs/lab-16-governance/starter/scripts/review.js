// Step 2: the static review gate. Reads the test file and applies governance/review-rules.json.
const { read, write, text, tests, audit, fileId, TEST_FILE, pad } = require('../lib/common');
const rules = Object.fromEntries(read('governance/review-rules.json').rules.map((r) => [r.id, r]));
const src = text(TEST_FILE); const found = [];
const add = (test, id, detail) => found.push({ test, rule: id, level: rules[id].level, detail });
if (!/AI-GENERATED TEST FILE/.test(src) || !/Prompt:\s*\S+/.test(src)) add('(file)', 'ai-provenance', 'no provenance header');
if (/sk-[A-Za-z0-9]{16,}|api[_-]?key\s*[:=]\s*['"][^'"]+['"]/i.test(src)) add('(file)', 'no-secrets', 'a key or token in the code');
for (const t of tests(src)) {
  const id = t.title.split(' ')[0];
  if (t.kind === 'skip') add(id, 'no-skipped-test', 'test.skip');
  if (t.kind === 'only') add(id, 'no-focused-test', 'test.only');
  if (!/expect\(/.test(t.body)) add(id, 'expect-expect', 'no expect(...) at all');
  if (/setTimeout\(|waitForTimeout\(/.test(t.body)) add(id, 'no-wait-for-timeout', 'waits a fixed 1 second');
  const weak = t.body.match(/\.toBeTruthy\(\)|\.toBeGreaterThan\(0\)/g);
  if (weak) add(id, 'prefer-exact-assertion', `${weak.join(', ')} passes for almost any value`);
  if (!/\(R\d/.test(t.title)) add(id, 'requirement-tag', 'title names no requirement');
}
const errors = found.filter((f) => f.level === 'error').length; const warnings = found.length - errors;
console.log(`\nREVIEW GATE: ${TEST_FILE}, ${tests(src).length} tests, ${Object.keys(rules).length} rules\n`);
if (!found.length) console.log('  No findings.');
for (const f of found) console.log(`  ${pad(f.test, 8)}${pad(f.level.toUpperCase(), 9)}${pad(f.rule, 24)}${f.detail}`);
const result = errors ? 'BLOCK' : 'PASS';
write('results/review.json', { file: fileId(), result, errors, warnings, findings: found });
audit('review gate', 'tool', 'static review', `${TEST_FILE} (${fileId()})`, `${result}: ${errors} errors, ${warnings} warnings`);
console.log(`\nREVIEW GATE: ${result} (${errors} errors, ${warnings} warnings)${errors ? '. The file cannot be approved until every error is fixed.' : '.'}\n`);
