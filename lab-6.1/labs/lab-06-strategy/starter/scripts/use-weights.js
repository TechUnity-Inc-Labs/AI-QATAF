// npm run weights:risk / weights:balanced: copy a ready-made weights file into place
const fs = require('fs');
const path = require('path');
const name = process.argv[2];
const from = path.join(__dirname, '..', 'extras', `weights-${name}.json`);
fs.copyFileSync(from, path.join(__dirname, '..', 'weights.json'));
const w = JSON.parse(fs.readFileSync(from, 'utf8'));
console.log(`weights.json now uses the ${name} weights: repetition ${w.repetition}, risk ${w.risk}, stability ${w.stability}.`);
console.log('Scoring again with the new setting...');
require('./score');
