'use strict';
// Record the reference results the Step 0 tests compare against. Run ONCE against the
// proof-of-concept build, before the file is split. After the split the build rebuilds
// the game byte-for-byte, so these references stay valid.
//
//   node test/capture-golden.js
//
// Writes test/golden/battles.json and test/golden/campaign.json. Do not hand-edit the
// golden files; regenerate them here (and only with a deliberate, reviewed reason).
const fs = require('fs');
const path = require('path');
const { loadSim } = require('./lib/load-sim');
const { runBattle } = require('./lib/run-battle');
const { stringify } = require('./lib/snapshot');
const { loadCampaign } = require('./lib/load-campaign');
const { BATTLES, CAMPAIGN_SEED, V1_SAVE, V2_MIDROUTE } = require('./config');

const CAMP_KEY = 'oldlight-campaign';
const GOLDEN = path.join(__dirname, 'golden');
const NOTE = 'Reference captured from the proof-of-concept build before the Step 0 split. '
  + 'Do not hand-edit; regenerate with `node test/capture-golden.js`.';

function captureBattles() {
  const Sim = loadSim();
  const battles = {};
  for (const cfg of BATTLES) battles[cfg.name] = runBattle(cfg, Sim);
  return { _note: NOTE, battles };
}

// Each campaign fixture is driven through the real public API and the resulting saved
// JSON string is the reference (the game writes it with JSON.stringify, so the exact
// string is what "save" means).
function captureCampaign() {
  const clone = o => JSON.parse(JSON.stringify(o));

  const a = loadCampaign();
  a.Campaign.create(CAMPAIGN_SEED);
  const create = a.localStorage.getItem(CAMP_KEY);

  const b = loadCampaign();
  b.Campaign.setCampaign(clone(V1_SAVE)); b.Campaign.save();
  const v1migrated = b.localStorage.getItem(CAMP_KEY);

  const c = loadCampaign();
  c.Campaign.setCampaign(clone(V2_MIDROUTE)); c.Campaign.save();
  const v2midroute = c.localStorage.getItem(CAMP_KEY);

  return { _note: NOTE, create, v1migrated, v2midroute };
}

function main() {
  fs.mkdirSync(GOLDEN, { recursive: true });
  fs.writeFileSync(path.join(GOLDEN, 'battles.json'), stringify(captureBattles()) + '\n');
  fs.writeFileSync(path.join(GOLDEN, 'campaign.json'), stringify(captureCampaign()) + '\n');
  console.log('Wrote golden references:');
  console.log('  test/golden/battles.json  (' + BATTLES.length + ' battles)');
  console.log('  test/golden/campaign.json (create, v1migrated, v2midroute)');
}

main();
