// The facts both reports are built from, and that npm run verify checks claims against.
const { results, night, jobs, classifyAll, problems, history } = require('./night');
function facts() {
  const cl = classifyAll(), ps = problems(cl);
  const failed = results.filter((r) => r.status === 'failed').length;
  const by = (l) => ps.filter((p) => p.label === l);
  const blocked = [...new Set(ps.filter((p) => ['application', 'test script', 'data', 'unknown'].includes(p.label)).map((p) => p.branch))];
  const untested = [...new Set(by('environment').map((p) => p.branch))];
  const checkoutTrend = (history.tests['ui/checkout.spec.ts > a signed-in customer can place an order'] || '').slice(7).split('f').length - 1 >= 2;
  return { night: night.night, total: results.length, passed: results.length - failed, failed, passRate: +(100 * (results.length - failed) / results.length).toFixed(1), cl, ps, by, blocked, untested, checkoutUnstable: checkoutTrend, branches: night.jobs.map((j) => j.branch) };
}
module.exports = { facts, jobs };
