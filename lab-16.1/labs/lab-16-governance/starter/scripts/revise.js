// Step 6: the AI assistant revises the tests from the reviewer's findings (saved answer to prompt P-CART-7 v2).
const { fs, audit, fileId, TEST_FILE } = require('../lib/common');
const before = fileId();
fs.copyFileSync('ai/generated-v2.spec.ts', TEST_FILE);
fs.rmSync('governance/approval.json', { force: true });
audit('coding assistant', 'ai', 'revise', `${TEST_FILE} (${fileId()})`, 'written, not reviewed', { prompt: 'P-CART-7 v2', replaces: before, model: 'example-model (illustrative)', tokens: 7400 });
console.log(`\nAI ASSISTANT: revised ${TEST_FILE} from prompt P-CART-7 v2 (ai/prompts.md). 7 tests, each naming its requirement.`);
console.log(`The file has a new fingerprint (${fileId()}), so earlier review and mutation results no longer apply.`);
console.log('Next: npm test, then npm run review and npm run mutate.\n');
