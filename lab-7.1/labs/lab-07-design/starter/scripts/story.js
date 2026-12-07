// npm run story: print user story US-14
const fs = require('fs');
const path = require('path');
console.log(fs.readFileSync(path.join(__dirname, '..', 'story', 'US-14-cart-pricing.md'), 'utf8'));
