'use strict';
// The fixed inputs the golden references and the tests share. Changing anything here
// changes the reference, so treat it as frozen once golden files are captured.

// Five fixed battles, spread across the three rule sets, both scenarios, several
// admirals, and both with and without scripted player orders. Explicit `foe.skill`
// only (never the learning admiral), so no battle depends on stored browser state.
const BATTLES = [
  { name: 'r3-rigid-noorders', scenario: 'even', seed: 1001, foe: { skill: 0.10 }, rules: 3, cap: 40000, orders: [] },
  { name: 'r3-drilled-attack', scenario: 'even', seed: 2002, foe: { skill: 0.40 }, rules: 3, cap: 40000, orders: [
      { t: 5, side: 0, g: 0, change: { order: { type: 'attack', target: 3 } } },
      { t: 5, side: 0, g: 1, change: { order: { type: 'attack', target: 4 } } },
      { t: 5, side: 0, g: 2, change: { order: { type: 'attack', target: 5 } } },
  ] },
  { name: 'r3-cunning-hard', scenario: 'hard', seed: 3003, foe: { skill: 0.65 }, rules: 3, cap: 40000, orders: [
      { t: 10, side: 0, g: 0, change: { order: { type: 'attack', target: 3 }, speed: 0.12 } },
  ] },
  { name: 'r2-cunning', scenario: 'even', seed: 4004, foe: { skill: 0.65 }, rules: 2, cap: 40000, orders: [
      { t: 5, side: 0, g: 0, change: { order: { type: 'attack', target: 3 } } },
  ] },
  { name: 'r1-veteran', scenario: 'even', seed: 5005, foe: { skill: 1.00 }, rules: 1, cap: 40000, orders: [] },
];

// One fixed campaign, exercised through three fixtures (all via the public
// window.Campaign API): a freshly created campaign (seed -> start/goal/roster is
// deterministic from the map), an old v1 save (flat `fleet`, to test migration), and a
// mid-route v2 save carrying battle wear. Each must survive save -> reload -> save
// unchanged ("save, reload and continue gives the same campaign").
const CAMPAIGN_SEED = 777777;

const V1_SAVE = {   // a pre-formations save: a flat fleet, version 1
  version: 1, seed: 424242, day: 12, supplies: 4,
  pos: '1006', startId: '0304', goal: '1910', visited: ['0304', '0705', '1006'],
  fleet: [
    { cls: 'BB', hull: 0.8, missiles: 3, fuel: 0.5 },
    { cls: 'CA', hull: 1, missiles: 4, fuel: 0.6 },
    { cls: 'CA', hull: 0.4, missiles: 2, fuel: 0.6 },
    { cls: 'DD', hull: 1, missiles: 1, fuel: 0.7 },
    { cls: 'DD', hull: 0.3, missiles: 0, fuel: 0.7 },
  ],
};

const V2_MIDROUTE = {   // a continuing campaign, formations with wear and a live clock
  version: 2, seed: 99, clock: 37 * 86400 + 5 * 3600, supplies: 3,
  pos: '0705', startId: '0304', goal: '1910', visited: ['0304', '0705'], entryLane: '0304',
  formations: [
    { name: 'Main body', ships: [
      { cls: 'BB', hull: 0.65, missiles: 2, fuel: 0.4 },
      { cls: 'CA', hull: 1, missiles: 4, fuel: 0.4 },
      { cls: 'DD', hull: 0.5, missiles: 1, fuel: 0.4 },
    ] },
    { name: 'Left wing', ships: [
      { cls: 'CA', hull: 0.9, missiles: 3, fuel: 0.55 },
      { cls: 'DD', hull: 1, missiles: 2, fuel: 0.55 },
    ] },
  ],
};

module.exports = { BATTLES, CAMPAIGN_SEED, V1_SAVE, V2_MIDROUTE };
