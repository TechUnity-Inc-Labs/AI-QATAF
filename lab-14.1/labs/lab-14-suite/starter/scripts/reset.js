// Puts the lab back to its starting state.
const fs = require('fs');
fs.rmSync('plan', { recursive: true, force: true }); fs.mkdirSync('plan');
fs.writeFileSync('plan/README.txt', 'This folder starts empty. The steps write the suggestion, the decisions and the dashboard here.\n');
fs.writeFileSync('review-rules.json', JSON.stringify({ keepUniqueCatchers: false, minSavingSeconds: 0 }, null, 2) + '\n');
console.log('Lab 14.1 reset: no suggestion, no decisions, no dashboard and the original review rules.');
