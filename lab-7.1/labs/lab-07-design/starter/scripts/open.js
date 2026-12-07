// opens a page from the starter folder in your default browser
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const file = path.join(__dirname, '..', process.argv[2] || 'trace-map.html');
if (!fs.existsSync(file)) { console.log('No map yet. Type  npm run draft  first.'); process.exit(1); }
const cmd = process.platform === 'win32' ? ['cmd', ['/c', 'start', '""', '"' + file + '"']] : process.platform === 'darwin' ? ['open', [file]] : ['xdg-open', [file]];
const child = spawn(cmd[0], cmd[1], { stdio: 'ignore', detached: true, windowsVerbatimArguments: process.platform === 'win32' });
child.on('error', () => console.log('Could not open a browser. Double-click ' + path.basename(file) + ' in the starter folder instead.'));
child.unref();
child.on('spawn', () => console.log('Opened ' + path.basename(file) + ' in your browser.'));
