// Puts the lab back to its starting state: removes everything the steps created in data\.
const fs = require('fs');
const path = require('path');
for (const f of fs.readdirSync('data')) if (f !== 'README.txt') fs.rmSync(path.join('data', f), { recursive: true, force: true });
if (fs.existsSync('data-provenance.json')) fs.rmSync('data-provenance.json');
console.log('Lab 10.1 reset: the data folder is empty again. The production export and the rules are unchanged.');
