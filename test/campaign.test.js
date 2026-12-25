'use strict';
// Save, reload and continue gives the same campaign. Each fixture is driven through the
// real public window.Campaign API, its saved JSON compared exactly against the golden,
// and then reloaded and re-saved to prove the round-trip changes nothing (so continuing
// from a reloaded save is identical). Covers a seeded fresh campaign, a v1->v2 migration
// and a mid-route save carrying battle wear.
const { loadCampaign } = require('./lib/load-campaign');
const { CAMPAIGN_SEED, V1_SAVE, V2_MIDROUTE } = require('./config');
const golden = require('./golden/campaign.json');

const CAMP_KEY = 'oldlight-campaign';
const clone = o => JSON.parse(JSON.stringify(o));

// Apply `setup` (which leaves a saved campaign), then reload that save and save again.
function saveReloadSave(setup) {
  const e = loadCampaign();
  setup(e);
  const first = e.localStorage.getItem(CAMP_KEY);
  e.Campaign.setCampaign(JSON.parse(first));
  e.Campaign.save();
  const second = e.localStorage.getItem(CAMP_KEY);
  return { first, second };
}

function check(out, label, first, second, want) {
  out.push({ name: label + ' matches golden', pass: first === want, detail: first === want ? 'ok' : 'saved JSON differs from golden' });
  out.push({ name: label + ' save/reload idempotent', pass: first === second, detail: first === second ? 'ok' : 'reload-then-save changed the campaign' });
}

function run() {
  const out = [];
  {
    const { first, second } = saveReloadSave(e => e.Campaign.create(CAMPAIGN_SEED));
    check(out, 'campaign create', first, second, golden.create);
  }
  {
    const { first, second } = saveReloadSave(e => { e.Campaign.setCampaign(clone(V1_SAVE)); e.Campaign.save(); });
    check(out, 'campaign v1->v2 migration', first, second, golden.v1migrated);
  }
  {
    const { first, second } = saveReloadSave(e => { e.Campaign.setCampaign(clone(V2_MIDROUTE)); e.Campaign.save(); });
    check(out, 'campaign v2 mid-route', first, second, golden.v2midroute);
  }
  return out;
}

module.exports = { run };
