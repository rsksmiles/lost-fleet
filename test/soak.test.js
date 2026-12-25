'use strict';
// Twenty computer battles all finish: a spread of seeds, admirals, scenarios and rule
// sets, each run with no player orders to a generous step cap. "Finish" means the
// simulation reaches an outcome (won, lost or draw) rather than running on forever.
const { loadSim } = require('./lib/load-sim');
const { runBattle } = require('./lib/run-battle');

const SKILLS = [0.10, 0.40, 0.65, 1.00];
const RULES = [3, 3, 3, 2, 1];

function run() {
  const Sim = loadSim();
  let finished = 0;
  const stuck = [];
  for (let i = 0; i < 20; i++) {
    const cfg = {
      scenario: i % 3 === 0 ? 'hard' : 'even',
      seed: 7000 + i * 13,
      foe: { skill: SKILLS[i % SKILLS.length] },
      rules: RULES[i % RULES.length],
      cap: 60000,
      orders: [],
    };
    const r = runBattle(cfg, Sim);
    if (r.outcome !== null) finished++; else stuck.push('seed ' + cfg.seed + ' (rules ' + cfg.rules + ')');
  }
  return [{
    name: '20 computer battles all finish',
    pass: finished === 20,
    detail: finished === 20 ? 'all reached an outcome' : (finished + '/20 finished; stuck: ' + stuck.join(', ')),
  }];
}

module.exports = { run };
