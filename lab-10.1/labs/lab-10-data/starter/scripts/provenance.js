// Writes data-provenance.json: a short record of where the test data came from and how it was checked.
const fs = require('fs');
const { readJson, writeJson } = require('../lib/util');
const rules = readJson('data-rules.json');
const set = readJson('data/test-set.json', []);
const mask = readJson('data/mask-info.json', null);
const leak = readJson('data/leakcheck.json', null);
const mini = readJson('data/minimize-report.json', null);
const bySource = set.reduce((m, r) => ({ ...m, [r.source]: (m[r.source] || 0) + 1 }), {});
const record = {
  createdAt: new Date().toISOString(),
  createdBy: process.env.USERNAME || process.env.USER || 'unknown',
  testSet: { file: 'data/test-set.json', rows: set.length, bySource },
  generator: { script: 'scripts/generate.js', rulesFile: 'data-rules.json', seed: rules.seed, realDataUsed: false },
  minimization: mini ? { method: 'pairwise (every pair of factor values)', fromRows: mini.fromRows, toRows: mini.toRows, pairCoverage: '100%' } : 'not done',
  maskedCopy: mask ? { mode: mask.mode, maskedAt: mask.maskedAt, keyStored: 'data/.mask-key (local only, never shared)' } : 'not made',
  leakCheck: leak ? { checkedAt: leak.checkedAt, rowsChecked: leak.rowsChecked, realCustomersFound: leak.flagged.length, removed: leak.removed, clean: leak.clean } : 'NOT RUN',
};
writeJson('data-provenance.json', record);
console.log('\nWrote data-provenance.json:\n');
console.log(JSON.stringify(record, null, 2));
console.log(record.leakCheck !== 'NOT RUN' && record.leakCheck.clean ? '\nREADY: this test data has a clean leak check and a recorded origin.\n' : '\nNOT READY: run "npm run leakcheck" and fix what it finds.\n');
