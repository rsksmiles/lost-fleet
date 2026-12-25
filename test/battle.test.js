'use strict';
// A fixed battle gives the same final state as the reference (spec.md section 12). Each
// of the five battles is re-run from the built game and its snapshot compared, exactly,
// against the golden captured from the proof-of-concept build.
const { BATTLES } = require('./config');
const { runBattle } = require('./lib/run-battle');
const { loadSim } = require('./lib/load-sim');
const { stringify } = require('./lib/snapshot');
const golden = require('./golden/battles.json');

function run() {
  const Sim = loadSim();
  const out = [];
  for (const cfg of BATTLES) {
    const got = stringify(runBattle(cfg, Sim));
    const want = stringify(golden.battles[cfg.name]);
    const pass = got === want;
    const s = JSON.parse(got);
    out.push({
      name: 'battle ' + cfg.name,
      pass,
      detail: pass ? ('t=' + s.t + ' ' + (s.outcome || '(cap)')) : 'final state differs from golden',
    });
  }
  return out;
}

module.exports = { run };
