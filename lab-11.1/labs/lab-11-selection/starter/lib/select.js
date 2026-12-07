// The selector: picks the tests whose touchpoints overlap the change's touchpoints.
const fs = require('fs');
const { touchpointsFor } = require('./analyze');
function select(change) {
  if (!fs.existsSync('impact-map.json')) { console.error('There is no impact map yet. Run npm run map first (step 3).'); process.exit(1); }
  const map = JSON.parse(fs.readFileSync('impact-map.json', 'utf8'));
  const rules = JSON.parse(fs.readFileSync('selection-rules.json', 'utf8'));
  const a = touchpointsFor(change);
  const rule = (rules.runAllWhenChanged || []).find((p) => change.file.replace(/\\/g, '/').startsWith(p.replace(/^demo-store\//, '').replace(/\\/g, '/')));
  if (rule) return { ...a, rule, tests: Object.keys(map) };
  return { ...a, tests: Object.keys(map).filter((id) => map[id].some((tp) => a.touch.includes(tp))) };
}
module.exports = { select };
