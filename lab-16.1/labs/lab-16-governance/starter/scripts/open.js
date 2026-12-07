// Opens report\governance-report.html in your default browser.
const { exec } = require('child_process'); const path = require('path'); const fs = require('fs');
const f = path.resolve('report', 'governance-report.html');
if (!fs.existsSync(f)) { console.log('\nNOT YET: report\\governance-report.html does not exist. Run npm run report first.\n'); process.exit(1); }
const cmd = process.platform === 'win32' ? `start "" "${f}"` : process.platform === 'darwin' ? `open "${f}"` : `xdg-open "${f}"`;
exec(cmd, (e) => console.log(e ? `\nCould not open the browser. Open this file yourself:\n${f}\n` : `\nOPENED: ${f}\n`));
