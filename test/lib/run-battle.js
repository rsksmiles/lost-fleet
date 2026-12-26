'use strict';
// Run one fixed battle to a deterministic stop and return its final-state snapshot.
// Orders are sent at their exact simulation second, then step() delivers them by light
// like the live game. The per-step clearing of fx/news/fired mirrors what the interface
// normally does (spec.md section 12), so memory does not grow without bound.
const { loadSim } = require('./load-sim');
const { snapSim } = require('./snapshot');

function runBattle(cfg, Sim) {
  Sim = Sim || loadSim();
  const sim = new Sim(cfg.scenario, cfg.seed, cfg.foe, cfg.rules);
  const pending = (cfg.orders || []).slice().sort((a, b) => a.t - b.t);
  const cap = cfg.cap || 40000;
  let outcome = null;
  while (!outcome && sim.t < cap) {
    while (pending.length && pending[0].t === sim.t) {
      const o = pending.shift();
      sim.send(o.side, o.g, o.change);
    }
    sim.step();
    sim.fx = []; sim.news = []; sim.fired = null;
    if (sim.t % 20 === 0) outcome = sim.outcome(0);
  }
  return snapSim(sim, outcome);
}

module.exports = { runBattle };
