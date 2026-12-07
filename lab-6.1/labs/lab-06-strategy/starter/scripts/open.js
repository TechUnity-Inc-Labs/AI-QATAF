// npm run backlog: open backlog.html in your default browser
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const file = path.join(__dirname, '..', process.argv[2] || 'backlog.html');
if (!fs.existsSync(file)) { console.log('No backlog yet. Type  npm run score  first.'); process.exit(1); }
const cmd = process.platform === 'win32' ? ['cmd', ['/c', 'start', '""', '"' + file + '"']] : process.platform === 'darwin' ? ['open', [file]] : ['xdg-open', [file]];
spawn(cmd[0], cmd[1], { stdio: 'ignore', detached: true, windowsVerbatimArguments: process.platform === 'win32' }).unref();
console.log('Opened ' + path.basename(file) + ' in your browser.');
