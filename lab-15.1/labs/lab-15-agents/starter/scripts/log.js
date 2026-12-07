// Step 11: the activity log. Who did what, what was allowed and what it cost.
const { read, entries, pad } = require('../lib/common');
const b = read('team/budget.json'); const e = entries();
if (!e.length) { console.log('\nThe activity log is empty. Run the lab steps first.\n'); process.exit(0); }
console.log('\nACTIVITY LOG (log/activity.jsonl)\n');
console.log(`  ${pad('#', 3)} ${pad('Who', 10)}${pad('Action', 30)}${pad('Target', 26)}Result`);
e.forEach((x, i) => console.log(`  ${pad(i + 1, 3)} ${pad(x.actor, 10)}${pad(x.action.slice(0, 29), 30)}${pad(String(x.target).slice(0, 25), 26)}${String(x.result).slice(0, 34)}`));
const count = (f) => e.filter(f).length;
const tokens = e.reduce((s, x) => s + (x.tokens || 0), 0);
console.log('\nSUMMARY');
console.log(`  Agent actions:        ${count((x) => ['planner', 'generator', 'healer'].includes(x.actor))}`);
console.log(`  Gate checks:          ${count((x) => x.actor === 'gate')} (${count((x) => x.actor === 'gate' && !/^pass/.test(x.result))} flagged or blocked)`);
console.log(`  Human decisions:      ${count((x) => x.actor === 'person')} (${count((x) => x.actor === 'person' && x.result === 'approved')} approved, ${count((x) => x.actor === 'person' && x.result === 'rejected')} rejected, ${count((x) => x.actor === 'person' && x.result === 'refused')} refused by a gate)`);
console.log(`  Permission denials:   ${count((x) => /DENIED/.test(x.result))}`);
console.log(`  Agent tokens:         ${tokens.toLocaleString('en-US')} of a ${b.tokenBudgetPerStory.toLocaleString('en-US')} budget (${Math.round((tokens / b.tokenBudgetPerStory) * 100)}%)`);
console.log(`  Estimated cost:       $${((tokens / 1e6) * b.dollarsPerMillionTokens).toFixed(2)} (illustrative tokens and price)\n`);
