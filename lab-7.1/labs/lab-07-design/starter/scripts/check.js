// npm run check: check scenarios.feature against user story US-14
const fs = require('fs');
const { WORK, read, report } = require('./lib');
if (!fs.existsSync(WORK) || !read(WORK).scenarios.length) { console.log('scenarios.feature has no scenarios yet. Type  npm run draft  first.'); process.exit(1); }
report(read(WORK), 'scenarios.feature');
require('./map').build();
