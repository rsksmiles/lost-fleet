'use strict';
// Turn a battle's final state into a plain, JSON-safe snapshot: the fields that define
// the outcome of the fight, with every object reference (class stats, back-pointers,
// target formations) reduced to a scalar so the result compares by deep equality and
// serialises deterministically. Floats are kept exact - the simulation is bit-for-bit
// reproducible (portable `det` maths), so the test is exact equality, not a tolerance.

function snapOrder(o) {
  if (!o) return null;
  const out = {};
  for (const k of Object.keys(o)) {
    const v = o[k];
    out[k] = (v && typeof v === 'object' && 'id' in v) ? v.id : v;   // target formation -> its id
  }
  return out;
}

function snapGroup(g) {
  return {
    id: g.id, side: g.side, name: g.name,
    x: g.x, y: g.y, vx: g.vx, vy: g.vy, h: g.h, f: g.f, v: g.v, fuel: g.fuel,
    order: snapOrder(g.order), speed: g.speed, pass: g.pass,
    commit: g.commit, match: g.match, struck: g.struck, flee: g.flee,
    queueLen: Array.isArray(g.queue) ? g.queue.length : 0,
    ships: g.ships.map(s => ({
      id: s.id, k: s.k, slot: s.slot,
      hull: s.hull, sh: s.sh, miss: s.miss, grape: s.grape,
      joined: s.joined, left: s.left, dead: s.dead,
      cl: s.cl, cg: s.cg, cn: s.cn, cm: s.cm,
    })),
  };
}

function snapSim(sim, outcome) {
  return { t: sim.t, outcome: outcome || null, groups: sim.groups.map(snapGroup) };
}

// Stable JSON: object keys are emitted in construction order above, which is fixed, so a
// plain stringify is already deterministic. Pretty-print for a readable, diffable golden.
function stringify(value) {
  return JSON.stringify(value, null, 2);
}

module.exports = { snapOrder, snapGroup, snapSim, stringify };
