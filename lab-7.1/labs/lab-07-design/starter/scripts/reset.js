// npm run reset: put the lab back to its starting point
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
fs.writeFileSync(path.join(root, 'scenarios.feature'), '# Your working copy of the scenarios. Type  npm run draft  to start.\nFeature: Cart pricing\n');
for (const f of ['trace-map.html', 'cart-approved.feature', 'questions-for-product-owner.md']) fs.rmSync(path.join(root, f), { force: true });
console.log('The lab is back at its starting point.');
