// Puts the lab back to its starting state.
const fs = require('fs');
const clear = (dir, note) => { fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir); fs.writeFileSync(`${dir}/README.txt`, note + '\n'); };
clear('results', 'Playwright writes the result of the last test run here.');
clear('report', 'npm run report writes the governance evidence report here.');
fs.rmSync('governance/approval.json', { force: true });
fs.rmSync('test-results', { recursive: true, force: true });
fs.copyFileSync('ai/generated-v1.spec.ts', 'tests/cart-rules.spec.ts');
fs.rmSync('log', { recursive: true, force: true }); fs.mkdirSync('log'); fs.writeFileSync('log/README.txt', 'Every AI action, tool check and human decision is written to log/audit.jsonl.\n');
const { audit } = require('../lib/common');
audit('coding assistant', 'ai', 'generate', 'tests/cart-rules.spec.ts', 'written, not reviewed', { prompt: 'P-CART-7 v1', model: 'example-model (illustrative)', tokens: 5200 });
console.log('Lab 16.1 reset: the first AI-generated test file, no results, no approval and a new audit trail.');
