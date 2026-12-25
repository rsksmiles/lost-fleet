'use strict';
// One command runs every Step 0 test:  node test/run.js
// Exits non-zero if anything fails, so it can gate a build or a commit.
const suites = [
  ['battle', require('./battle.test')],
  ['campaign', require('./campaign.test')],
  ['soak', require('./soak.test')],
];

let total = 0;
let failed = 0;
for (const [label, suite] of suites) {
  console.log('\n' + label);
  for (const r of suite.run()) {
    total++;
    if (!r.pass) failed++;
    const mark = r.pass ? '  ok  ' : ' FAIL ';
    console.log(mark + r.name + (r.detail ? '  (' + r.detail + ')' : ''));
  }
}

console.log('\n' + (failed ? failed + ' of ' + total + ' failed' : 'all ' + total + ' passed'));
process.exit(failed ? 1 : 0);
