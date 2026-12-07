// npm run draft / npm run expand / npm run mine: copy a set of scenarios into scenarios.feature and check it
const fs = require('fs');
const path = require('path');
const { ROOT, LAB, WORK, read, report } = require('./lib');
const which = process.argv[2];
const src = { draft: path.join(LAB, 'captured-ai-output', 'ai-draft.feature'), expand: path.join(LAB, 'captured-ai-output', 'ai-expanded.feature'), mine: path.join(ROOT, 'my-scenarios.feature') }[which];
if (!fs.existsSync(src)) { console.log('Save your AI assistant’s answer as my-scenarios.feature in the starter folder first.'); process.exit(1); }
fs.copyFileSync(src, WORK);
console.log(`Copied ${path.basename(src)} into scenarios.feature.`);
report(read(WORK), 'scenarios.feature');
require('./map').build();
