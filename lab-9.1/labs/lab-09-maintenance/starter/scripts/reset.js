// Puts the lab back to its starting state.
const fs = require('fs');
fs.writeFileSync('healing-rules.json', JSON.stringify({ mode: 'off', minScore: 0.7, critical: [] }, null, 2) + '\n');
fs.writeFileSync('heal-log.json', '[]\n');
fs.writeFileSync('heal-decisions.json', '[]\n');
fs.copyFileSync('extras/checkout.spec.original.ts', 'tests/checkout.spec.ts');
console.log('Lab 9.1 reset: self-healing is off, the heal log and decisions are empty, and the checkout test is back to its original version.');
