// Step 6: where the time goes, and what the current suggestion saves.
const { tests, byId, need, read, pad, secs, pct, sum } = require('../lib/common');
need('plan/suggestion.json', 'npm run review');
const T = byId(); const all = tests().map((t) => t.id); const s = read('plan/suggestion.json');
const total = sum(all);
console.log('\nCOST: seconds per run, slowest first\n');
for (const id of [...all].sort((a, b) => T[b].seconds - T[a].seconds)) {
  const bar = '#'.repeat(Math.max(1, Math.round(T[id].seconds / total * 60)));
  console.log('  ' + pad(id, 5) + pad(T[id].type, 5) + pad(T[id].seconds.toFixed(3), 7) + (s.retire.includes(id) ? 'R ' : '  ') + bar);
}
const api = s.retire.filter((id) => T[id].type === 'API'); const ui = s.retire.filter((id) => T[id].type === 'UI');
console.log('\n  R = suggested for retirement\n');
console.log(`COST: the suggestion saves ${secs(sum(s.retire))} a run (${pct(sum(s.retire) / total)}). Its ${ui.length} UI tests save ${secs(sum(ui))}; its ${api.length} API tests save only ${secs(sum(api))} together.`);
if (api.length) console.log(`The ${api.length} API tests guard rules such as "${T[api.find((x) => x === 'T09') || api[0]].guards}". Retiring them saves almost nothing.`);
console.log('');
