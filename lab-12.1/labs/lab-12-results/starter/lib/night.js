// Loads last night's results and classifies each failure with the rules in classifier-rules.json.
const fs = require('fs');
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const night = read('night/jobs.json');
const jobs = Object.fromEntries(night.jobs.map((j) => [j.id, j]));
const results = read('night/results.json');
const history = read('history/last-14-nights.json');
const failures = () => results.filter((r) => r.status === 'failed').map((r, i) => ({ id: 'F-' + String(i + 1).padStart(2, '0'), ...r }));
const OWNER = { application: 'Developer of the branch', environment: 'Platform team', data: 'Data owner', 'test script': 'Test author', flaky: 'Automation team (quarantine)', unknown: 'Test lead' };
const flakyCount = (test) => ((history.tests[test] || '').match(/f/g) || []).length;
const valueMismatch = (e) => /Expected:[\s\S]*Received:/.test(e);

function classify(f, rules) {
  const job = jobs[f.job];
  const has = (list) => list.find((s) => f.error.includes(s));
  let m;
  if ((m = has(rules.environment))) return { label: 'environment', reason: `error says "${m}": the store could not be reached` };
  if (valueMismatch(f.error) && job.files.some((x) => x.startsWith('data/'))) return { label: 'data', reason: `wrong value, and branch ${job.branch} changed ${job.files.join(', ')}` };
  const sig = has(rules.flakySignatures), n = flakyCount(f.test);
  if (sig) return { label: 'flaky', reason: `known flaky signature "${sig}"` + (n ? `; flaked ${n} times in 14 nights` : '') };
  if (!rules.flakyNeedsSignature && n >= rules.flakyHistoryThreshold) return { label: 'flaky', reason: `this test flaked ${n} times in the last 14 nights` };
  if ((m = has(rules.testScript))) return { label: 'test script', reason: `the test could not find an element ("${m}...")` };
  if (valueMismatch(f.error)) return { label: 'application', reason: 'the store returned a wrong value' };
  return { label: 'unknown', reason: 'no rule matched' };
}
function classifyAll() {
  const rules = read('classifier-rules.json');
  return failures().map((f) => { const c = classify(f, rules); return { ...f, ...c, owner: OWNER[c.label] }; });
}
// A problem = failures with the same label and the same error once numbers and quotes are removed.
const signature = (f) => f.label + ' | ' + f.error.split('\n')[0].replace(/\d+(\.\d+)?/g, '#').replace(/'[^']*'/g, "'…'").slice(0, 90);
function problems(cl) {
  const map = new Map();
  for (const f of cl) { const k = signature(f) + ' | ' + f.job; if (!map.has(k)) map.set(k, []); map.get(k).push(f); }
  // environment failures from one machine are one problem, whatever the test
  const out = [];
  for (const [, fs2] of map) out.push(fs2);
  return out.map((fs2, i) => ({ id: 'P-' + (i + 1), label: fs2[0].label, owner: fs2[0].owner, job: fs2[0].job, branch: jobs[fs2[0].job].branch, failures: fs2 }));
}
module.exports = { read, night, jobs, results, history, failures, classifyAll, problems, OWNER, flakyCount };
