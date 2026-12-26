{
// A battle played by hand by Claude, seeing only the flagship's picture: start conditions, orders, and the reason for each
const CLAUDES = {"rules": 1, "scenario": "even", "seed": 2026, "foe": {"skill": 0.65}, "orders": [
  {"t": 30, "o": [[0, {"order": {"type": "attack", "target": 5}, "pass": 1}], [1, {"order": {"type": "attack", "target": 5}, "pass": 1}], [2, {"order": {"type": "attack", "target": 5}, "pass": 1}]], "why": "Three on one. Everyone goes for Charlie, the weaker formation on their southern flank, and passes on its outer edge so Alpha and Bravo are out of reach."}, 
  {"t": 4190, "o": [[0, {"order": {"type": "attack", "target": 5}, "pass": 0}]], "why": "The wings are half a minute away from me and nearly on top of Charlie, so a new order could barely change their run. I leave them alone. The main body obeys at once: straight through Charlie, to finish what the wings leave."}, 
  {"t": 4520, "o": [[0, {"order": {"type": "attack", "target": 3}, "pass": 1}], [1, {"order": {"type": "attack", "target": 3}, "pass": -1}], [2, {"order": {"type": "attack", "target": 3}, "pass": -1}]], "why": "Everyone is braking to come round again. Alpha is their strongest formation, but it is well ahead of the other two. All three of us go for it before help arrives: main body down one edge, both wings down the other."}, 
  {"t": 5000, "o": [[0, {"order": {"type": "attack", "target": 3}, "pass": 0}]], "why": "Alpha has just swerved, seen 39 seconds late. The left wing is in it already and is taking losses. I re-aim the main body straight at Alpha."}, 
  {"t": 5200, "o": [[0, {"order": {"type": "course", "h": 2.7}, "speed": 0.3}], [2, {"order": {"type": "course", "h": 2.7}, "speed": 0.3}], [1, {"order": {"type": "course", "h": -2.79}, "speed": 0.36}]], "why": "That pass went badly. I spread out, they swerved, and most of my guns never came in range. The left wing is down to one crippled battleship, so I send it out of the fight. The other two break away together to regroup and make them chase."}, 
  {"t": 5600, "o": [[2, {"speed": 0.15}]], "why": "It worked: they are all turning to chase, with Alpha out in front again. The right wing is 44 light-seconds ahead of me, which is too far to fight together, so it slows down and lets me catch up. Shields recharge meanwhile."}, 
  {"t": 6200, "o": [[0, {"order": {"type": "attack", "target": 3}, "pass": 0, "speed": 0.3}], [2, {"order": {"type": "attack", "target": 3}, "pass": 0, "speed": 0.3}]], "why": "This is the moment I wanted. My two formations are together with full shields, and Alpha has chased a hundred light-seconds ahead of its friends. Both of us turn on it."}, 
  {"t": 6600, "o": [[0, {"order": {"type": "attack", "target": 3}, "pass": 0, "speed": 0.36}], [2, {"speed": 0.05}]], "why": "Alpha was so busy chasing the left wing that it flew right across our bows. It has only now turned to face us. The right wing would get there three minutes before me, so I speed up and tell it to slow down."}, 
  {"t": 6950, "o": [[2, {"order": {"type": "attack", "target": 3}, "pass": 0, "speed": 0.3}], [0, {"speed": 0.3}]], "why": "The right wing got the better of Alpha: two cruisers for one destroyer. Bravo and Charlie are still chasing my crippled left wing the other way. I keep both formations on Alpha while it is alone, and bring the right wing back up to speed."}, 
  {"t": 7650, "o": [[1, {"order": {"type": "attack", "target": 4}, "pass": 0, "speed": 0.3}]], "why": "Charlie strayed across my guns and is gone. I call back the left wing: its shields have recovered, and as a decoy it has earned its keep. It is eight light-minutes away, so this is an order for a quarter of an hour from now."}, 
  {"t": 7950, "o": [[0, {"order": {"type": "attack", "target": 3}, "pass": 0, "speed": 0.2}], [2, {"order": {"type": "attack", "target": 4}, "pass": 0, "speed": 0.3}]], "why": "Alpha slipped past my edge and nobody scored. At this range I need to turn tighter, not fly faster, so the main body slows to 0.2c. The right wing is over three light-minutes away with Bravo beside it, so that is its target now."}, 
  {"t": 9150, "o": [[0, {"order": {"type": "attack", "target": 3}, "pass": 0, "speed": 0.1}]], "why": "We keep flashing past each other with only seconds in range. I have the better ships here, so I slow right down to 0.1c. A slower pass means more shots, and my shields can take it."}, 
  {"t": 10150, "o": [[2, {"order": {"type": "attack", "target": 3}, "pass": 0, "speed": 0.3}]], "why": "The right wing has broken half of what was left of Bravo, and that pass has carried it back towards me. Alpha is down to two battleships and a destroyer, so I bring the wing over to make it two against one."}, 
  {"t": 12800, "o": [[0, {"order": {"type": "attack", "target": 4}, "pass": 0, "speed": 0.2}], [2, {"order": {"type": "attack", "target": 4}, "pass": 0, "speed": 0.2}]], "why": "Alpha has flown clear and needs time to come back. Bravo, with three ships left, is right here between me and the returning left wing. Everyone goes for Bravo. One more solid pass should break them."}, 
  {"t": 13700, "o": [[0, {"order": {"type": "attack", "target": 3}, "pass": 0, "speed": 0.15}], [2, {"order": {"type": "attack", "target": 3}, "pass": 0, "speed": 0.15}], [1, {"order": {"type": "attack", "target": 3}, "pass": 0, "speed": 0.2}]], "why": "It didn't. Bravo got through almost untouched. But Alpha has come back into the middle of all three of my formations, moving slowly. New target: Alpha, everyone, at low speed."}], "who": "I"};
const $ = id => document.getElementById(id), cv = $('map'), cx = cv.getContext('2d');
const OWN = '#7fd7ff', FOE = '#ff6a4d', SIG = '#ffe9a8', FONT = 'Saira,"Segoe UI",sans-serif';
let sim, sel, rate, pre, auto = true, autoSlow = true, truth = false, over, frac, view, seen, feed, intents, slowFor, etaT, missiles, alarm = {}, alarmTill = 0, draft = {}, plans = {}, planAt = -1e9, held = 0, proj = {}, guessing = true;
let W = 800, H = 500, dpr = 1;
const cam = {x:0, y:0, s:.4};
const RATES = [[0,'Pause'],[60,'60×'],[240,'240×'],[600,'600×']];
const stars = Array.from({length:150}, (_,i) => [(i*.6180339)%1, (i*.7548776)%1, i%7?1:1.8]);
const mmss = s => { s = Math.round(s); return s < 90 ? s+' s' : s < 5400 ? Math.round(s/60)+' min' : (s/3600).toFixed(1)+' h'; };
const hms = t => { t = Math.floor(t); return [t/3600|0, String((t/60|0)%60).padStart(2,'0'), String(t%60).padStart(2,'0')].join(':'); };

const ADMIRALS = [
  ['Rigid', .1, 'Charges the nearest target too fast to aim well, in clumsy formations, and never adjusts.'],
  ['Drilled', .4, 'Picks an edge, and sometimes swerves or answers your swerves. Average gunners.'],
  ['Cunning', .65, 'Masses the fleet on one of your formations, swerves late and usually answers yours.'],
  ['Veteran', 1, 'Times swerves tightly, declines bad fights, aims where you tend to turn, and has the better gunners.'],
  ['Learning', 0, '']];
const LEVEL = s => s < .2 ? 0 : s < .5 ? 1 : s < .8 ? 2 : 3, FRESH = () => ({skill:.1, habit:0, seen:0, fought:0});
let adm = 4, war = FRESH(), told = 0;
try { const w = JSON.parse(localStorage.getItem('oldlight-war')); if (w && w.skill >= 0) war = w; } catch {}
function keep() { try { localStorage.setItem('oldlight-war', JSON.stringify(war)); } catch {} }
// player settings (persisted): orbit-speed dial, and two render toggles for weaker machines
const SETTINGS0 = {orbitMul:1, textures:true, orbitLines:true, spin:true};
let settings = {...SETTINGS0};
try { const s = JSON.parse(localStorage.getItem('oldlight-settings')); if (s) settings = {...SETTINGS0, ...s}; } catch {}
function saveSettings() { try { localStorage.setItem('oldlight-settings', JSON.stringify(settings)); } catch {} }
$('cog').onclick = () => {
  $('orbspeed').value = settings.orbitMul; $('orbval').textContent = (+settings.orbitMul).toFixed(1)+'×';
  $('settex').checked = settings.textures; $('setspin').checked = settings.spin !== false; $('setorb').checked = settings.orbitLines; $('settings').hidden = false;
};
$('orbspeed').oninput = e => { settings.orbitMul = +e.target.value; $('orbval').textContent = settings.orbitMul.toFixed(1)+'×'; if (sim) sim.orbitMul = settings.orbitMul; saveSettings(); };
$('settex').onchange = e => { settings.textures = e.target.checked; saveSettings(); };
$('setspin').onchange = e => { settings.spin = e.target.checked; saveSettings(); };
$('setorb').onchange = e => { settings.orbitLines = e.target.checked; saveSettings(); };
$('setclose').onclick = () => { $('settings').hidden = true; };
$('settings').onclick = e => { if (e.target.id === 'settings') $('settings').hidden = true; };
function advise() {
  $('advice').textContent = adm < 4 ? ADMIRALS[adm][2] : war.fought ? `Has fought you ${war.fought} time${war.fought > 1 ? 's' : ''} and is now ${ADMIRALS[LEVEL(war.skill)][0].toLowerCase()}. Improves with every pass and remembers which way you turn.`
    : 'Starts rigid, improves with every pass, and carries it all into the next battle.';
  $('forget').hidden = adm < 4 || !war.fought;
}
let together = true, show = null, tape = null, joinedInto = {};     // battle being replayed; battle being recorded; which group joined into which, as the player has learned
let waves = [], pulses = [], seenlight = {}, mkey = {};             // changes you ordered, the light they travel by, and who has taken them in
const myIds = () => sim.groups.filter(g => !g.side).map(g => g.id);   // the interface no longer assumes three friendly formations - a split makes more
function lastTape() { try { return JSON.parse(localStorage.getItem('oldlight-last')); } catch { return null; } }
function saveTape() { if (show || !tape || !tape.orders.length) return; try { localStorage.setItem('oldlight-last', JSON.stringify(tape)); } catch {} $('mine').hidden = false; }
function release() {             // carry out the recorded order that the replay is holding on
  const o = show.cur; if (!o) return; show.cur = null; show.k++;
  for (const [i,c] of o.o) { const it = intents[i] || (intents[i] = {order:{type:'course'}, pass:0, shape:'globe', speed:sim.R.v0, match:sim.rules > 1, wait:0, at:0}); Object.assign(it, c); it.at = c.at || 0; it.wait = sim.send(0, i, c); }
  if (o.d !== false) sim.deliver();
  choose([]);
}
function hold(rt) {              // stop at a recorded order and show its forecast
  const o = show.orders[show.k]; show.cur = o; choose(o.o.map(x => x[0]).filter(i => seen[i].n)); if (!sel.length) return release();
  draft = {...o.o[0][1]}; show.till = rt+(o.why ? 2500+o.why.split(' ').length*330 : 2500); ui();
}
function begin(sc, rec, fleet) {
  const L = adm === 4; show = rec ? {...rec, k:0, cur:null} : null; const foe = rec ? rec.foe : L ? {skill:war.skill, habit:war.habit, seen:war.seen, learns:true} : {skill:ADMIRALS[adm][1]}, seed = rec ? rec.seed : Math.floor(Math.random()*2**32);
  const rs = rec ? rec.rules || 1 : sc === 'solo' ? 3 : ($('newton').getAttribute('aria-pressed') === 'true' ? 4 : 2);   // slow sea -> rule 4 (out-of-reach ending, Step 0.5); open sea -> rule 2; the sandbox stays rule 3 (gravity, no ending)
  tape = {rules:rs, scenario:sc, seed, foe:{...foe}, orders:[]}; sim = new Sim(sc, seed, foe, rs, fleet); coastT = -1e9; coastP = null;
  sim.orbitMul = rec ? (rec.orbitMul || 1) : settings.orbitMul; tape.orbitMul = sim.orbitMul;   // kept in the tape so a replay orbits exactly as recorded
  BODN = sim.bodies.map(b => b.name === 'Sun' ? 'the Sun' : b.name);
  waves = []; pulses = []; seenlight = {}; mkey = {};
  $('speed').min = sim.rules > 2 ? .01 : .02; $('speed').max = sim.rules > 2 ? .15 : .40; told = sim.ai[1] ? LEVEL(sim.ai[1].skill) : 0; sel = []; draft = {}; plans = {}; planAt = -1e9; held = 0; rate = 0; pre = 60; alarm = {}; alarmTill = 0; over = null; frac = 0; feed = []; slowFor = 0; etaT = null; missiles = []; joinedInto = {};
  intents = sim.groups.map(() => ({order:{type:'course'}, pass:0, shape:'globe', speed:sim.R.v0, match:sim.rules > 1, wait:0, at:0}));
  mkCards(); mkOrders();
  auto = true; $('cam').setAttribute('aria-pressed', true); look(); fit(1); ui();
}
function say(text, cls) { feed.push([text,cls]); if (feed.length > 5) feed.shift(); $('log').innerHTML = feed.map(([t,c]) => `<li class="${c}">${t}</li>`).join(''); }
const now = () => sim.t+frac;
// ---- campaign: the in-system view, jump points and leaving (interface only; the Sim class is untouched) ----
let campaignSys = null;
const SYS_R = 640;   // jump-point radius from the Sun, chosen to sit in the open Mars-Jupiter annulus (no planet orbit circle there)
function placeFleet(px, py, h, tight) {   // move the player's formations to (px,py); if h given, face that way; tight = emerge from a jump as one body, clustered inside the arrival ring
  const g0 = sim.groups.find(g => !g.side); if (!g0) return;
  if (tight) {                            // jumped in together: fan the formations into a small ring at the gate (all inside the 15 ls zone), facing inward
    const ps = sim.groups.filter(g => !g.side), n = ps.length;
    ps.forEach((g, k) => {
      const ang = -Math.PI/2 + (n > 1 ? k/n*Math.PI*2 : 0);
      const nx = px + (n > 1 ? Math.cos(ang)*3.5 : 0), ny = py + (n > 1 ? Math.sin(ang)*3.5 : 0);
      g.x = nx; g.y = ny; g.h = g.f = g.face = h; g.vx = g.vy = g.v = 0; g.order = {type:'point', x:nx, y:ny, hold:true};   // emerge stopped, holding station in the ring: no inward way to bleed off, so re-ordering a hold here is not a long brake-arc
      for (const e of g.hist) { e.x = nx; e.y = ny; e.h = e.f = h; e.vx = e.vy = e.v = 0; }   // just appeared here, stopped: collapse the trail so the staff's light-delayed picture shows them still, not carrying their old speed
    });
    return;
  }
  const dx = px - g0.x, dy = py - g0.y;
  for (const g of sim.groups) { if (g.side) continue;
    g.x += dx; g.y += dy;
    if (h != null) { g.h = g.f = g.face = h; g.vx = g.v*Math.cos(h); g.vy = g.v*Math.sin(h); g.order = {type:'course', h}; }
    for (const e of g.hist) { e.x += dx; e.y += dy; if (h != null) { e.h = h; e.vx = g.vx; e.vy = g.vy; } }
  }
}
function shapeSystem(sys) {   // replace the body set with this system's own procedural layout (star + goldilocks world + giants + fillers)
  sim.bodies = sim.buildSystem(sys || {});
  BODN = sim.bodies.map(b => b.name === 'Sun' ? 'the Sun' : b.name);
}
function renderSysbar(opts) {
  $('sysname').textContent = opts.name || opts.systemId || '';
  $('sysinfo').textContent = opts.readout || '';
  const box = $('sysacts'); if (box) { box.innerHTML = '';
    for (const a of (opts.activities || [])) {
      const btn = document.createElement('button'); btn.textContent = a.label; btn.className = 'act'; btn.dataset.act = a.id;
      if (a.id === 'skim') btn.disabled = !orbitingGiant();   // starts locked until a formation orbits a gas giant
      btn.onclick = () => { if (!campaignSys || !campaignSys.onActivity) return; const r = campaignSys.onActivity(a.id);
        if (r) { if (r.readout) $('sysinfo').textContent = r.readout; if (r.note) say(r.note, 'sig'); } };
      box.appendChild(btn);
    }
  }
}
function beginSystem(opts) {        // opts: {systemId, name, sys (full Traveller record), neighbours:[{id,name,angle}], entryId, goalId, activities, readout, note, onJump, onLeave, onActivity}
  begin('solo', null, opts.fleet || null);   // the slow-sea sandbox: one star system, no enemy; the campaign may hand in its surviving formations
  shapeSystem(opts.sys || { id: opts.systemId, name: opts.name, gasGiants: opts.gasGiants });   // build this system's own layout from its Traveller data
  mkOrders();                                 // begin() built the body picker from the default sandbox bodies; rebuild it now that shapeSystem has swapped in THIS system's bodies
  const pr = $('poprow'); if (pr) pr.dataset.pop = '';   // drop the cached option row so an already-used body popup rebuilds for the new bodies
  const sun = sim.bodies[0];
  campaignSys = { ...opts, jumps: (opts.neighbours || []).map((n, i) => {
    const rr = SYS_R + (i % 2) * 70;                       // stagger so near-parallel lanes do not overlap (both radii stay in the clean annulus)
    return { id: n.id, name: n.name, a: n.angle, x: sun.x0 + rr * Math.cos(n.angle), y: sun.y0 + rr * Math.sin(n.angle) };
  }), near: null };
  const entry = opts.entryId ? campaignSys.jumps.find(j => j.id === opts.entryId) : null;
  if (entry) placeFleet(entry.x, entry.y, Math.atan2(sun.y0 - entry.y, sun.x0 - entry.x), true);   // arrive at that gate as one tight body inside the ring, facing inward
  else placeFleet(sun.x0, sun.y0 + 360, -Math.PI / 2);                                       // start system: below the Sun, facing in
  $('card').hidden = true; if (window.StarMap) window.StarMap.hide();
  const bar = $('sysbar'); if (bar) bar.hidden = false; renderSysbar(opts);
  auto = true; look(); fit(1); ui(); syncSysbar();
  if (opts.note) say(opts.note, 'sig');
}
function leaveSystem() { campaignSys = null; const bar = $('sysbar'); if (bar) bar.hidden = true; }
function nearestJump() {            // the flagship formation within 15 ls of a jump point (true position, like the ESCAPE rule)
  if (!campaignSys) return null;
  const g = sim.flag(0) || sim.groups[0]; let best = null, bd = 15;
  for (const j of campaignSys.jumps) { const d = Math.hypot(g.x - j.x, g.y - j.y); if (d < bd) { bd = d; best = j; } }
  return best;
}
function orbitingGiant() {   // true when a player formation is established in orbit around a gas giant - gates the Skim activity
  if (!sim || !sim.bodies || !sim.bodies.length) return false;
  for (const g of sim.groups) {
    if (g.side) continue;
    const o = g.order; if (!o || o.type !== 'orbit') continue;
    const b = sim.bodies[o.target]; if (!b || b.type !== 'giant') continue;
    const q = sim.bodyAt(b, sim.t), d = Math.hypot(g.x - q.x, g.y - q.y), r = Math.max(o.r || 60, b.r + 4);
    if (d <= r * 1.4 + b.r) return true;   // circling the ring, not still flying in from across the system
  }
  return false;
}
function syncSysbar() {
  if (!campaignSys) return;
  if (campaignSys.getReadout) { const si = $('sysinfo'); if (si) si.textContent = campaignSys.getReadout(); }   // the campaign date advances live as time passes in the system
  campaignSys.near = nearestJump();
  const o = draft.order, chosen = o && o.type === 'point' && o.gate != null ? campaignSys.jumps.find(x => x.id === o.gate) : null;
  campaignSys.pick = chosen || null;
  const rb = $('sysrally'); if (rb) rb.textContent = chosen ? 'Assemble \u2192 ' + chosen.name : 'Assemble at gate';
  const box = $('sysacts'), kb = box && box.querySelector('[data-act="skim"]');   // Skim is only possible from orbit around a gas giant
  if (kb) { const ok = orbitingGiant(); kb.disabled = !ok; kb.title = ok ? 'Skim this gas giant for fuel' : 'Order a formation to orbit a gas giant first'; }
  const jb = $('sysjump'); if (!jb) return;
  if (campaignSys.near) { jb.disabled = false; jb.textContent = 'Jump \u2192 ' + campaignSys.near.name; }
  else { jb.disabled = true; jb.textContent = 'Fly to a jump point'; }
}
function drawJumps() {
  if (!campaignSys) return;
  for (const j of campaignSys.jumps) {
    const s = toScr(j.x, j.y), pick = campaignSys.pick && campaignSys.pick.id === j.id, near = campaignSys.near && campaignSys.near.id === j.id, col = pick ? SIG : near ? SIG : '#8fd0ff', rr = pick || near ? 13 : 10;
    cx.strokeStyle = col; cx.globalAlpha = pick || near ? 1 : .8; cx.lineWidth = pick || near ? 2 : 1.4;
    cx.beginPath(); cx.moveTo(s[0], s[1] - rr); cx.lineTo(s[0] + rr, s[1]); cx.lineTo(s[0], s[1] + rr); cx.lineTo(s[0] - rr, s[1]); cx.closePath(); cx.stroke();
    cx.beginPath(); cx.arc(s[0], s[1], 2.5, 0, 7); cx.fillStyle = col; cx.fill();
    const pr = 15 * cam.s; if (pr > 6) { cx.globalAlpha = .28; cx.setLineDash([3, 5]); cx.beginPath(); cx.arc(s[0], s[1], pr, 0, 7); cx.stroke(); cx.setLineDash([]); }
    cx.globalAlpha = 1; label('jump \u2192 ' + j.name, s[0], s[1] - rr - 7, col, 'center', 13);
  }
}
// ------------------------------------------------------------- the flagship's picture
let coastT = -1e9, coastP = null, coastW = 0;   // the enemies' gravity coast paths: one pass per formation, reused for a while
function look() {               // build the flagship's picture of the battle
  const t = now(), f = sim.flag(0) || sim.groups[0], o = sim.at(f, t);
  view = {t, x:o.x, y:o.y, id:f.id};
  seen = sim.groups.map(g => { const p = g === f ? {...o, age:0, t} : sim.see(g, o.x, o.y, t); p.n = sim.alive(g, p.t); p.g = g;
    p.px = p.x+Math.cos(p.h)*p.v*p.age; p.py = p.y+Math.sin(p.h)*p.v*p.age; return p; });
  // enemies under gravity: coast them from their last seen state - one path each,
  // recomputed only when the picture has moved on by 20 s, and reused everywhere
  if (sim.bodies.length) { const foes = seen.filter(p => p.g.side && p.n);
    if (!coastP || (t - coastT >= 20 && performance.now() - coastW > 400)) { coastW = performance.now(); coastT = t; coastP = sim.coastAll(foes, t + 3200); }
    foes.forEach((p, i) => { p.cpath = coastP[i]; const q = sim.coastAt(p.cpath, t); p.px = q.x; p.py = q.y; });
  } else coastP = null;
}
// ------------------------------------------------------------- orders
const drafted = () => Object.keys(draft).length > 0;
function edit(change) { if (show || over || !sel.length) return; Object.assign(draft, change); planAt = -1e9; ui(); }
function choose(list) {          // time stops while an order is drafted, then picks up where it was
  if (list.length && !sel.length && rate) { held = rate; rate = 0; }
  else if (!list.length) { if (held && !rate && !over) rate = held; held = 0; }
  sel = list; draft = {}; plans = {}; proj = {}; planAt = -1e9; ui(); }
function replan(rt) {           // refresh the staff's forecast a few times a second
  if (rt-planAt < (rate ? 350 : 1e9)) return; planAt = rt; const t = performance.now();
  const f = seen[view.id], live = sel.filter(i => seen[i].n); let act = show && show.cur ? show.cur.o[0][1].at : 0; plans = {};
  if (!show && together && live.length > 1) { for (const i of live) plans[i] = sim.forecast(seen, i, f, view.t, null); act = Math.ceil(view.t+Math.max(...live.map(i => plans[i].wait))); }
  if (act <= view.t+1) act = 0; shared = act;
  for (const i of live) plans[i] = sim.forecast(seen, i, f, view.t, drafted() ? personal(i) : null, undefined, act);
  proj = {}; if (guessing) for (const i of myIds()) if (seen[i].n && !sel.includes(i)) proj[i] = sim.forecast(seen, i, f, view.t, null, view.t+wait());
  planAt += Math.min(1500, (performance.now()-t)*6);
}
let shared = 0;
const wait = () => Math.max(0, ...sel.map(i => plans[i] ? plans[i].act : 0));
function ahead(i) { const p = plans[i] || proj[i]; if (!p) return null; const d = view.t-p.at; return {...p, x:p.x+p.vx*d, y:p.y+p.vy*d, t:seen[i].t, g:seen[i].g}; }
function guess(q) { const w = wait(), a = q.age+w;
  const c = q.cpath ? sim.coastAt(q.cpath, view.t+w) : {x:q.x+q.vx*a, y:q.y+q.vy*a};
  return {...q, x:c.x, y:c.y}; }
function personal(i) {          // several formations share one point order, each given its own aim-point
  if (show && show.cur) { const x = show.cur.o.find(o => o[0] === i); if (x) return x[1]; }
  const c = {...draft}, live = sel.filter(k => plans[k] || k === i);
  if (c.order && c.order.type === 'point' && sel.length > 1) {
    const m = sel.filter(k => seen[k].n);
    if (c.order.hold) {           // rally and hold: fan into a tight ring at the point, so every group sits inside the jump zone (not scattered by how far apart they started)
      const k = m.indexOf(i), ang = -Math.PI/2 + k/m.length*Math.PI*2;
      c.order = {type:'point', x:c.order.x+Math.cos(ang)*5, y:c.order.y+Math.sin(ang)*5, hold:true};
    } else {                      // fly-through: keep the formation's own spacing on the way
      const at = k => plans[k] || {x:seen[k].px, y:seen[k].py}, ax = m.reduce((n,k) => n+at(k).x,0)/m.length, ay = m.reduce((n,k) => n+at(k).y,0)/m.length;
      c.order = {type:'point', x:c.order.x+at(i).x-ax, y:c.order.y+at(i).y-ay};
    }
  }
  return c;
}
function command() {
  if (show) return release();
  if (over || !drafted()) return; if (planAt < 0) replan(0); const orders = sel.filter(i => seen[i].n).map(i => [i, shared ? {...personal(i), at:shared} : personal(i)]);
  for (const [i,c] of orders) { Object.assign(intents[i], c); intents[i].at = c.at || 0; intents[i].wait = sim.send(0, i, c); }
  if (rate === 0) sim.deliver();
  tape.orders.push({t:sim.t, o:orders, d:rate === 0});
  say('Order sent to '+(orders.length > 1 ? orders.length+' formations' : 'the '+sim.groups[orders[0][0]].name.toLowerCase())+'.', 'sig');
  choose([]);
}
// Assemble: rally the chosen formations tightly around (tx,ty) and hold, arriving together but as separate groups.
// Each gets a point{hold} order at its own small offset, flown at a per-group speed so the nearer ones go slower and all
// converge at one time T. No wait/'at': a waiting group would keep flying its old course, so instead each starts the moment
// its order arrives. Best-effort off the staff's guessed positions - light delay means arrival may be a little ragged.
function assemble(tx, ty, opts = {}) {
  if (!sim || show || over) return;
  const base = opts.ids && opts.ids.length ? opts.ids : (sel.length ? sel.slice() : sim.groups.filter(g => !g.side).map(g => g.id));
  const ids = base.filter(i => seen[i] && seen[i].n && sim.alive(sim.groups[i]));
  if (!ids.length) return;
  const f = sim.flag(0) || sim.groups[ids[0]], n = ids.length;
  const maxV = Math.min(sim.R.chase, opts.speed || .15);        // the fastest any group will push to make the rally
  const spread = opts.spread != null ? opts.spread : 5;         // tight ring near the gate centre, well inside a 15 ls jump zone with room to spare
  const plan = ids.map((i, k) => {
    const q = guess(seen[i]);                                    // the staff's best guess of where it is now
    const ang = -Math.PI/2 + (n > 1 ? k/n*Math.PI*2 : 0);
    const ox = tx + (n > 1 ? Math.cos(ang)*spread : 0), oy = ty + (n > 1 ? Math.sin(ang)*spread : 0);
    return { i, ox, oy, dist: Math.hypot(ox-q.x, oy-q.y), delay: Math.hypot(q.x-f.x, q.y-f.y) };   // delay = light-time for the order to reach it
  });
  const T = sim.t + Math.max(...plan.map(p => p.delay + p.dist/maxV)) + 20;   // one arrival time: the slowest to get there, flat out, plus a margin
  const orders = plan.map(p => {
    const avail = Math.max(1, T - sim.t - p.delay);             // time left to cross once the order lands
    const v = Math.max(.02, Math.min(maxV, p.dist/avail));      // nearer groups dawdle so everyone arrives at ~T
    return [p.i, { order:{type:'point', x:p.ox, y:p.oy, hold:true}, speed:v }];
  });
  for (const [i,c] of orders) { const it = intents[i] || (intents[i] = {order:{type:'course'}, pass:0, shape:'globe', speed:sim.R.v0, match:sim.rules > 1, wait:0, at:0});
    Object.assign(it, c); it.at = 0; it.wait = sim.send(0, i, c); }
  if (rate === 0) sim.deliver();
  tape.orders.push({ t:sim.t, o:orders, d:rate === 0 });
  say('Assembling '+(orders.length > 1 ? orders.length+' formations' : 'the fleet')+' at the rally point.', 'sig');
  choose([]);
}
function setRate(r) { if (over && r) return; held = 0; planAt = -1e9; if (r) pre = r; rate = r; ui(); }
// ------------------------------------------------------------- panel
function buttons(id, list, get, act) {
  $(id).innerHTML = list.map(([v,l]) => `<button data-v="${v}">${l}</button>`).join('');
  $(id).onclick = e => { const b = e.target.closest('button'); if (b) act(b.dataset.v); };
  return () => { const v = String(get()); for (const b of $(id).children) b.setAttribute('aria-pressed', b.dataset.v === v); };
}
function pops(id, list, get, act, dflt) {  // one icon button; hover or tap opens a floating option strip over the map
  $(id).innerHTML = '<button class="popbtn" aria-haspopup="true"></button>';
  const btn = $(id).firstChild, spec = {id, list, get, act, btn, dflt};
  btn.onclick = () => { if (pop && pop.id === id) closePop(); else openPop(spec); };
  btn.onmouseenter = () => { if (!istouch) { clearTimeout(popTimer); openPop(spec); } };
  btn.onmouseleave = () => { if (!istouch) popTimer = setTimeout(closePop, 350); };
  return () => {
    const v = String(get()), it = list.find(x => String(x[0]) === v);
    btn.innerHTML = it ? it[3] : dflt[0];
    btn.title = it ? it[1]+' - '+it[2] : dflt[1];
    btn.classList.toggle('set', !!it);
    btn.setAttribute('aria-expanded', pop && pop.id === id ? 'true' : 'false');
    if (pop && pop.id === id) paintPop();
  };
}
let pop = null, popTimer = 0, istouch = false;
function openPop(spec) {
  pop = spec; clearTimeout(popTimer);
  $('popup').hidden = false; paintPop();
  const r = spec.btn.getBoundingClientRect(), w = $('popup').offsetWidth;
  $('popup').style.left = Math.max(6, Math.min(r.left, innerWidth - w - 6)) + 'px';
  $('popup').style.top = (r.bottom + 7) + 'px';
  spec.btn.setAttribute('aria-expanded', 'true');
}
function paintPop() {
  const v = String(pop.get()), row = $('poprow');
  if (row.dataset.pop !== pop.id) {   // build the option buttons once; later ticks only relight the current one, so a click is never lost to a mid-click rebuild
    row.dataset.pop = pop.id;
    row.innerHTML = pop.list.map(([x,l,t,ic]) => `<button data-v="${x}" title="${t}">${ic}<small>${l}</small></button>`).join('');
  }
  for (const b of row.children) b.setAttribute('aria-pressed', b.dataset.v === v);
  if (pop.id === 'dist') { const cb = row.querySelector('[data-v="25"]'); if (cb) cb.disabled = (bodyT === 0); }   // the Sun has no close ring
}
function closePop() { if (!pop) return; pop.btn.setAttribute('aria-expanded', 'false'); pop = null; $('popup').hidden = true; }
$('poprow').onclick = e => {
  const b = e.target.closest('button'); if (!b || !pop || b.disabled) return;
  const x = pop.list.find(y => String(y[0]) === b.dataset.v);
  if (x) pop.act(x[0]);
  closePop();
};
$('popup').onmouseenter = () => clearTimeout(popTimer);
$('popup').onmouseleave = () => { if (!istouch) popTimer = setTimeout(closePop, 300); };
document.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') istouch = true;
  if (pop && !e.target.closest('#popup') && !e.target.closest('.popbtn')) closePop(); }, true);
$('orders').addEventListener('scroll', () => closePop());
addEventListener('resize', () => closePop());
const I = s2 => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${s2}</svg>`;
const DOT = '<circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/>';
const IC = {
  coast: I('<path d="M14 7l6 5-6 5z"/><path d="M3 9h5M3 12h7M3 15h5"/>'),
  orbit: I('<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="4.5" r="2" fill="currentColor" stroke="none"/>'),
  sling: I('<circle cx="8.5" cy="15" r="3.5"/><path d="M2 6c7 .5 12 5 15 12"/><path d="M13.5 16l3.5 2.5.5-5"/>'),
  kind:  I('<path d="M12 4l8 8-8 8-8-8z"/>'),
  sun:   I('<circle cx="12" cy="12" r="4.5"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/>'),
  giant: I('<circle cx="12" cy="12" r="7.5"/><path d="M5.5 9.8h13M5 14h14"/>'),
  rock:  I('<circle cx="12" cy="12" r="6"/><circle cx="10" cy="10.5" r="1.3"/><circle cx="14" cy="14.3" r="1"/>'),
  moon:  I('<path d="M14.5 3.5a8.5 8.5 0 1 0 6 14 9.5 9.5 0 0 1-6-14z"/>'),
  body:  I('<circle cx="12" cy="12" r="4.5"/><ellipse cx="12" cy="12" rx="9.5" ry="3.5"/>'),
  close: I(DOT+'<circle cx="12" cy="12" r="5" stroke-dasharray="3 3"/><circle cx="12" cy="7" r="1.8" fill="currentColor" stroke="none"/>'),
  near:  I(DOT+'<circle cx="12" cy="12" r="8.5" stroke-dasharray="3 3"/><circle cx="12" cy="3.5" r="1.8" fill="currentColor" stroke="none"/>'),
  far:   I(DOT+'<circle cx="12" cy="12" r="10.5" stroke-dasharray="3 3"/><circle cx="12" cy="1.5" r="1.8" fill="currentColor" stroke="none"/>'),
  dist:  I('<circle cx="12" cy="12" r="3.5"/><circle cx="12" cy="12" r="9" stroke-dasharray="3 3"/>'),
  thru:  I(DOT+'<path d="M12 3v18"/><path d="M8.5 17l3.5 3.5 3.5-3.5"/>'),
  edgel: I(DOT+'<path d="M12 3c-5 5-5 13 0 18"/><path d="M8.5 17l3.5 3.5 3.5-3.5"/>'),
  edger: I(DOT+'<path d="M12 3c5 5 5 13 0 18"/><path d="M8.5 17l3.5 3.5 3.5-3.5"/>'),
  evadel:I(DOT+'<path d="M12 3C2.5 8 2.5 16 12 21"/><path d="M8.5 18l3.5 3 3.5-3"/>'),
  evader:I(DOT+'<path d="M12 3c9.5 5 9.5 13 0 18"/><path d="M8.5 18l3.5 3 3.5-3"/>'),
  pass:  I('<circle cx="8" cy="12" r="2.5"/><path d="M13 12h8M17 8l4 4-4 4"/>'),
  globe: I('<circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="8" stroke-dasharray="2 3"/><circle cx="12" cy="4.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="18.5" cy="8.2" r="1.4" fill="currentColor" stroke="none"/><circle cx="18.5" cy="15.8" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="19.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="5.5" cy="15.8" r="1.4" fill="currentColor" stroke="none"/><circle cx="5.5" cy="8.2" r="1.4" fill="currentColor" stroke="none"/>'),
  wedge: I('<path d="M12 4.5L4.5 19M12 4.5L19.5 19" stroke-dasharray="2 3"/><circle cx="12" cy="4.5" r="1.6" fill="currentColor" stroke="none"/><circle cx="8.2" cy="11.8" r="1.4" fill="currentColor" stroke="none"/><circle cx="15.8" cy="11.8" r="1.4" fill="currentColor" stroke="none"/><circle cx="4.5" cy="19" r="1.4" fill="currentColor" stroke="none"/><circle cx="19.5" cy="19" r="1.4" fill="currentColor" stroke="none"/>'),
  line:  I('<path d="M3.5 12h17" stroke-dasharray="2 3"/><circle cx="3.5" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="9.2" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="14.8" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="20.5" cy="12" r="1.5" fill="currentColor" stroke="none"/>'),
  shape: I('<circle cx="7.5" cy="8" r="1.5" fill="currentColor" stroke="none"/><circle cx="16.5" cy="8" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="16.5" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="11" r="8.5" stroke-dasharray="2 3"/>'),
};
const common = k => !sel.length ? '' : draft[k] !== undefined ? draft[k] : sel.every(i => intents[i][k] === intents[sel[0]][k]) ? intents[sel[0]][k] : '';
let bodyT = 1, distR = 60;   // what a fresh orbit/slingshot order aims at, until picked otherwise
let tgtSync = () => {}, joinSync = () => {}, bodySync = () => {};   // rebuilt per battle: group list (split) and body list (which solar system)
const curOrd = () => !sel.length ? null : draft.order || (sel.length === 1 ? intents[sel[0]].order : null);
// the picked formations' manoeuvre, for the icon buttons: a draft order, or one every picked formation already holds
const sharedOrd = test => { if (draft.order && test(draft.order)) return draft.order; const q = sel.map(i => intents[i].order); return q.length && q.every(o => o && test(o)) ? q[0] : null; };
const isGrav = o => o.type === 'coast' || o.type === 'orbit' || o.type === 'sling';
const syncs = [
  buttons('admiral', ADMIRALS.map((a,i) => [i,a[0]]), () => adm, v => { adm = +v; advise(); ui(); }),
  buttons('rates', RATES, () => rate, v => setRate(+v)),
  () => tgtSync(), () => joinSync(),
  buttons('split', [['','—'],[2,'2'],[3,'3'],[4,'4'],[5,'5']], () => { const o = curOrd(); return o && o.type === 'split' ? o.n : ''; },
    v => { if (v === '') { delete draft.order; planAt = -1e9; ui(); } else edit({order:{type:'split', n:+v}}); }),
  pops('kind', [['coast','Coast','Cut the engines and let the fall decide the path.',IC.coast],
                ['orbit','Orbit','Circle the chosen body: gravity steers, engines only hold station.',IC.orbit],
                ['sling','Sling','Fall past the body and leave carrying its speed.',IC.sling]],
    () => { const o = sharedOrd(isGrav); return o ? o.type : ''; },
    v => { if (v === 'coast') edit({order:{type:'coast'}}); else edit({order:{type:v, target:bodyT, r:distR}}); }, [IC.kind,'Choose a manoeuvre.']),
  () => bodySync(),
  pops('dist', [[25,'Close','Standoff ring: 25 ls from the body.',IC.close],
                [60,'Near','A ring 60 ls out.',IC.near],
                [120,'Far','A wide ring, 120 ls out.',IC.far]],
    () => { const o = sharedOrd(o => o.type === 'orbit' || o.type === 'sling'); return o ? o.r : ''; },
    v => { distR = +v; const o = sharedOrd(o => o.type === 'orbit' || o.type === 'sling'); if (o) edit({order:{...o, r:+v}}); }, [IC.dist,'Choose how wide a ring.']),
  () => { const v = common('speed'), el = $('speed'); if (v !== '' && Math.abs(el.value-v) > .001) el.value = v; $('speedval').textContent = v === '' ? 'mixed' : (+v).toFixed(2)+'c'; },
  buttons('match', [[true,'Slow for pass'],[false,'Hold speed']], () => common('match'), v => edit({match:v === 'true'})),
  buttons('hold', [[true,'Hold station'],[false,'Pass through']], () => { const o = curOrd(); return o && o.type === 'point' ? !!o.hold : ''; },
    v => { const o = curOrd(); if (o && o.type === 'point') edit({order:{...o, hold:v === 'true'}}); }),
  buttons('sync', [[true,'Together'],[false,'Each']], () => together, v => { together = v === 'true'; planAt = -1e9; ui(); }),
  pops('pass', [[-3,'Evade L','Clean away: leave the battle area to the left.',IC.evadel],
                [-1,'Edge L','Pass the target down its left edge.',IC.edgel],
                [0,'Thru','Pass straight through the target.',IC.thru],
                [1,'Edge R','Pass the target down its right edge.',IC.edger],
                [3,'Evade R','Clean away: leave the battle area to the right.',IC.evader]],
    () => common('pass'), v => edit({pass:+v}), [IC.pass,'Choose a closing line.']),
  pops('shape', [['globe','Globe','Ball up: one ship at the centre, the rest in rings all around.',IC.globe],
                 ['wedge','Wedge','A V with the point forward: broad beams, thin nose.',IC.wedge],
                 ['line','Line','Abreast, 1.1 ls apart: broadside to the enemy.',IC.line]],
    () => common('shape'), v => edit({shape:v}), [IC.shape,'Choose a formation.'])
];
// the group cards and the Join/Target button rows follow the real group list (a split adds formations)
function mkCards() {
  $('groups').innerHTML = sim.groups.filter(g => !g.side).map(g => `<button data-g="${g.id}"><b></b><svg height="18" preserveAspectRatio="xMinYMid meet" aria-hidden="true"></svg><small class="cnt"></small><small class="ord"></small><small class="nav"></small><small class="sts"></small></button>`).join('')+'<button class="all" data-g="all">All</button>';
  $('foes').innerHTML = sim.groups.filter(g => g.side).map(g => `<button data-f="${g.id}"><b></b><svg height="18" preserveAspectRatio="xMinYMid meet" aria-hidden="true"></svg><small class="nav"></small></button>`).join('');
}
function mkOrders() {
  const short = g => g.name === 'Main body' ? 'Main' : g.name.replace(/ wing$/, '');
  tgtSync = buttons('target', [['keep','Keep'], ...sim.groups.filter(g => g.side).map(g => [g.id, g.name])], () => { if (!sel.length) return ''; const o = draft.order || (sel.length === 1 ? intents[sel[0]].order : null); return !o ? '' : o.type === 'attack' ? o.target : o.type === 'point' && draft.order ? '' : 'keep'; },
    v => { if (v === 'keep') { delete draft.order; const p = seen[sel[0]]; if (sel.some(i => intents[i].order.type === 'attack')) draft.order = {type:'course', h:p.h}; planAt = -1e9; ui(); } else edit({order:{type:'attack', target:+v}}); });
  joinSync = buttons('join', [['','—'], ...sim.groups.filter(g => !g.side).map(g => [g.id, short(g)])], () => { if (!sel.length) return ''; const o = draft.order; if (o && o.type === 'join') return o.target;
    const q = sel.map(i => intents[i].order); return q.every(x => x && x.type === 'join' && x.target === q[0].target) ? q[0].target : ''; },
    v => { if (v === '') { delete draft.order; planAt = -1e9; ui(); } else edit({order:{type:'join', target:+v}}); });
  const swatch = c => `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="${c}"/></svg>`;
  bodySync = pops('body', sim.bodies.map((b,i) => [i, b.name,
      b.p ? 'Orbit or slingshot '+b.name+', a moon of '+b.p.name : b.name === 'Sun' ? 'The star at the centre of the system.' : 'The planet '+b.name+'.',
      swatch(BODY_COL[b.tex || b.name] || '#8aa0b4')]),
    () => { const o = sharedOrd(o => o.type === 'orbit' || o.type === 'sling'); return o ? o.target : ''; },
    v => { bodyT = +v; if (bodyT === 0 && distR === 25) distR = 60;   // the Sun has no close ring
      const o = sharedOrd(o => o.type === 'orbit' || o.type === 'sling');
      if (o) edit({order:{...o, target:bodyT, r: bodyT === 0 && o.r === 25 ? 60 : o.r}}); },
    [IC.body,'Choose which body to swing around.']);
}
$('foes').onclick = e => { const b = e.target.closest('button'); if (!b || show || !seen[+b.dataset.f].n) return;
  if (!sel.length) { choose([view.id]); replan(0); } edit({order:{type:'attack', target:+b.dataset.f}}); };
function chases(j) { let k = j, n = 0; while (joinedInto[k] !== undefined && n++ < 5) k = joinedInto[k]; return k === j ? -1 : k; }
const sil = p => { let x = 0; const g = p.g.ships.map(s => { if (s.joined > p.t || s.left <= p.t) return ''; const r = s.k === 'BB' ? 8 : s.k === 'CA' ? 6 : 4, h = x; x += r*1.35+3;
    return `<path d="M${h} ${9-r*.8}L${h+r*1.35} 9L${h} ${9+r*.8}Z" fill="currentColor" opacity="${s.dead > p.t ? 1 : .2}"/>`; }).join(''); return [g, Math.max(120, x)]; };
const cnt = p => ['BB','CA','DD'].map(k => p.g.ships.filter(s => s.k === k && s.joined <= p.t && s.left > p.t && s.dead > p.t).length+' '+k).join('  ');
$('groups').onclick = e => { const b = e.target.closest('button'); if (b) pickGroup(b.dataset.g, e.shiftKey); };
function pickGroup(g, shift) {
  if (show || g === undefined || (g !== 'all' && !seen[+g])) return;
  if (g !== 'all' && shift && seen[+g].n) {
    choose(sel.includes(+g) ? sel.filter(i => i !== +g) : [...sel, +g].sort((x,y) => x-y)); return;
  }
  const l = g === 'all' ? myIds().filter(i => seen[i].n) : seen[+g].n ? [+g] : [];
  choose(l.join() === sel.join() ? [] : l);
}
const nudge = v => edit({speed:Math.max(+$('speed').min, Math.min(+$('speed').max, Math.round(v*100)/100))});
$('speed').oninput = e => nudge(+e.target.value); $('slower').onclick = () => nudge(+$('speed').value-.01); $('faster').onclick = () => nudge(+$('speed').value+.01);
$('cancel').onclick = () => show ? $('again').onclick() : choose([]); $('send').onclick = command;
function brief() {
  if (show) return show.cur ? show.cur.why || 'Order sent: '+show.cur.o.map(([i]) => sim.groups[i].name.toLowerCase()).join(', ')+'.' : show.k ? show.orders[show.k-1].why || 'Replay running.' : 'Replay running. It pauses at each order.';
  const live = sel.filter(i => seen[i].n && plans[i]);
  if (!live.length) return 'Pick a formation to give an order.';
  const who = live.length > 1 ? `${live.length} formations` : sim.groups[live[0]].name, o = draft.order, bits = [];
  if (o) bits.push(o.type === 'attack' ? `attack ${sim.groups[o.target].name}, steering by their own eyes` : o.type === 'join' ? `combine with the ${sim.groups[o.target].name.toLowerCase()}; the ships form one body on meeting` : o.type === 'split' ? `divide into ${o.n} formations, sharing the ships out as evenly as possible` : o.type === 'point' ? (o.hold ? 'steer for the marked point and hold station there' : 'steer for the marked point') : o.type === 'coast' ? 'engines cold, fall where the bodies pull' : o.type === 'orbit' ? `circle ${BODN[o.target]} at ${o.r} ls` : o.type === 'sling' ? `slingshot past ${BODN[o.target]}, aiming ${o.r} ls out` : 'hold course');
  if (draft.speed) { const v = seen[live[0]].v; bits.push((draft.speed > v+.004 ? 'speed up to ' : draft.speed < v-.004 ? 'slow to ' : 'keep to ')+draft.speed.toFixed(2)+'c'); }
  if (draft.pass !== undefined) bits.push(['evade left','','pass their left edge','go straight through','pass their right edge','','evade right'][draft.pass+3]);
  if (draft.match !== undefined) bits.push(draft.match ? 'slow for the pass' : 'hold speed through the pass');
  if (draft.shape) bits.push('form '+({globe:'a globe',wedge:'a wedge',line:'a line'})[draft.shape]);
  const w = Math.max(...live.map(i => plans[i].wait)), b = Math.max(...live.map(i => plans[i].back)), m = live.length === 1 && plans[live[0]].meet;
  return `${who}: ${bits.length ? bits.join(', ') : 'choose a target, or click the map to set a course'}. `+(w < 1 ? 'Obeys at once.' : shared ? `All act together in about ${mmss(shared-view.t)}, once the last has the order.` : `Order arrives in about ${mmss(w)}, reply in ${mmss(b)}.`)+(m && o ? o.type === 'attack' ? ` Meets ${sim.groups[o.target].name} in about ${mmss(m)} at ${plans[live[0]].close.toFixed(2)}c combined, ${Math.round(sim.aim(plans[live[0]].close)*100)}% accuracy, if it holds course.` : ` Gets there in about ${mmss(m)}.` : '')+planSea(live[0], o);
}
let BODN = ['the Sun'];   // display names for the order text, rebuilt from the real body list in begin()
function planSea(i, o) {   // read the plan back through the sky: closest approach past a body, and the speed the fall ends at
  if (!o || !sim.bodies.length || !(o.type === 'coast' || o.type === 'orbit' || o.type === 'sling')) return '';
  const p = plans[i]; if (!p || !p.path || p.path.length < 3) return '';
  const t0 = Math.floor(seen[i].t); let mn = 1e9, who = -1;
  for (let k = 0; k < sim.bodies.length; k++) { const b = sim.bodies[k];
    for (let j = 0; j < p.path.length; j++) { const q = sim.bodyAt(b, t0+(j+1)*30), d = Math.hypot(p.path[j][0]-q.x, p.path[j][1]-q.y)-b.r;
      if (d < mn) { mn = d; who = k; } } }
  const L = p.path.length-1, sp = Math.hypot(p.path[L][0]-p.path[L-1][0], p.path[L][1]-p.path[L-1][1])/30;
  if (mn < 0) return ` Warning: this path runs into ${BODN[who]}.`;
  if (o.type === 'sling') {   // escape-speed read, measured the way the sim flies the pass: speed RELATIVE to the body against escape speed at the pass distance
    const b = sim.bodies[o.target]; if (!b) return ` Closest ${Math.round(mn)} ls past ${BODN[who]}.`;
    const r = Math.max(o.r||60, 2*b.r+6), vEsc = Math.sqrt(2*b.gm/r);   // r: the distance from the body's centre the sim actually holds; escape speed there, in c
    const bq = sim.bodyAt(b, view.t), s = seen[i],
          gvx = s.vx !== undefined ? s.vx : s.v*Math.cos(s.h), gvy = s.vy !== undefined ? s.vy : s.v*Math.sin(s.h),
          rel = Math.hypot(gvx-bq.vx, gvy-bq.vy);   // your speed past the body; its gravity answers to this, not to your speed past the Sun
    const head = ` Escape speed past ${BODN[o.target]} here is ${vEsc.toFixed(3)}c; you cross it at ${rel.toFixed(3)}c.`;
    return head+(rel < vEsc ? ` Under escape - it swings you hard and you can come out much slower than you went in. Aim wider, or come in faster, for a clean fling.`
      : rel < vEsc*1.5 ? ` A deep pass: a large swing, and the side you take decides whether you gain or lose speed.`
      : ` Well clear: a gentle fling with little change of speed.`);
  }
  return ` Closest ${Math.round(mn)} ls past ${BODN[who]}; the fall ends at ${sp.toFixed(2)}c.`;
}
function ui() {
  syncs.forEach(f => f());
  const idle = !sel.length || !!over; $('orders').classList.toggle('dim', idle || !!show); $('timing').hidden = sel.length < 2; $('holdset').hidden = !(curOrd() && curOrd().type === 'point'); $('combs').hidden = $('splits').hidden = !sel.length; $('maneuvers').hidden = $('bodieset').hidden = $('distset').hidden = sim.rules < 3; $('speed').disabled = idle; $('send').textContent = show ? 'Carry on' : 'Send'; $('cancel').textContent = show ? 'Stop replay' : 'Cancel'; for (const b of $('orders').querySelectorAll('button')) b.disabled = idle || (b.parentNode.id === 'target' && +b.dataset.v && !seen[+b.dataset.v].n) || (b.parentNode.id === 'join' && b.dataset.v !== '' && (!seen[+b.dataset.v].n || sel.includes(+b.dataset.v))) || (b.parentNode.id === 'split' && +b.dataset.v && sel.some(i => !seen[i].n || seen[i].n < +b.dataset.v));
  for (const s of $('orders').querySelectorAll('.popbtn')) s.disabled = idle || !!show;
  $('send').disabled = show ? !show.cur : idle || !drafted(); $('cancel').disabled = show ? false : idle; $('brief').textContent = $('brief').title = brief();
  const bs = $('groups').children;
  for (const b of bs) {
    if (b.classList.contains('all')) { b.setAttribute('aria-pressed', sel.length > 1); continue; }
    const i = +b.dataset.g, p = seen[i], g = p.g, o = intents[i] || (intents[i] = {order:{type:'course'}, pass:0, shape:'globe', speed:g.speed, match:sim.rules > 1, wait:0, at:0}), c = b.children;
    b.setAttribute('aria-pressed', sel.includes(i));
    b.hidden = !p.n && !!p.merged;      // a formation that combined away loses its card
    const withs = myIds().filter(j => chases(j) === i);
    c[0].textContent = g.name+(view.id === i ? ', flag' : '')+(withs.length ? ' (with '+withs.map(j => sim.groups[j].name.toLowerCase()).join(', ')+')' : '');
    const [sv,w] = sil(p); c[1].setAttribute('viewBox', `0 0 ${w} 18`); c[1].innerHTML = sv;
    c[2].textContent = p.n ? cnt(p) : (p.merged ? 'Joined' : 'Destroyed');
    const T = p.n ? contact(p) : Infinity;
    c[3].textContent = !p.n ? '' : T < 600 ? `Contact ${mmss(T)} at ${meetAt.toFixed(2)}c, `+(p.age < 1 ? 'obeys at once' : p.age*1.1 > T ? 'too late to reach' : 'orders take '+mmss(p.age)) : view.t < o.at ? 'Acts in '+mmss(o.at-view.t) : o.wait ? 'Order sent, no reply yet' : o.order.type === 'join' ? 'Joining the '+sim.groups[o.order.target].name.toLowerCase() : o.order.type === 'split' ? 'Dividing into '+o.order.n : o.order.type === 'attack' ? 'Attacking '+sim.groups[o.order.target].name : o.order.type === 'point' ? (o.order.hold ? 'Holding at point' : 'On ordered course') : o.order.type === 'coast' ? 'Coasting free' : o.order.type === 'orbit' ? 'Orbiting '+BODN[o.order.target] : o.order.type === 'sling' ? 'Slingshot past '+BODN[o.order.target] : 'Holding course';
    c[4].textContent = p.n ? vel(p)+doing(p)+(p.age > 1 ? ', light '+mmss(p.age) : '') : '';
    c[5].innerHTML = p.n ? [['Sh',p.sh],['Hu',p.hull],['Fu',p.fuel/sim.R.fuel]].map(([l,v]) => `<span class="gauge"><em>${l}</em><i><b style="width:${Math.max(0,Math.round(v*100))}%"></b></i>${Math.round(Math.max(0,v)*100)}</span>`).join('') : '';
  }
  const fb = $('foes').children;
  for (const b of fb) {
    const i = +b.dataset.f, p = seen[i], c = b.children;
    b.disabled = !p.n;
    b.setAttribute('aria-pressed', drafted() && draft.order && draft.order.type === 'attack' && draft.order.target === i);
    c[0].textContent = p.g.name+(p.age > 1 ? ', seen '+mmss(p.age)+' ago' : '');
    const [sv,w] = sil(p); c[1].setAttribute('viewBox', `0 0 ${w} 18`); c[1].innerHTML = sv;
    c[2].textContent = vel(p)+(p.flee ? ', running' : '');
    b.classList.toggle('sees', view.t-(seenlight[i]||0) < 150);
  }
}
// ------------------------------------------------------------- map input
const toMap = (x,y) => [cam.x+(x-W/2)/cam.s, cam.y+(y-H/2)/cam.s], toScr = (x,y) => [W/2+(x-cam.x)*cam.s, H/2+(y-cam.y)*cam.s];
const ptr = new Map(); let moved = 0, pinch = 0;
const local = e => { const r = cv.getBoundingClientRect(); return [e.clientX-r.left, e.clientY-r.top]; };
const manual = () => { auto = false; $('cam').setAttribute('aria-pressed', false); };
function zoom(f, x, y) { const [mx,my] = toMap(x,y); cam.s = Math.max(.06, Math.min(90, cam.s*f)); cam.x = mx-(x-W/2)/cam.s; cam.y = my-(y-H/2)/cam.s; manual(); }
cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); if (!ptr.size) moved = 0; ptr.set(e.pointerId, local(e)); if (ptr.size > 1) moved = 99; pinch = 0; };
cv.onpointermove = e => {
  const a = ptr.get(e.pointerId); if (!a) return; const b = local(e);
  moved += Math.hypot(b[0]-a[0], b[1]-a[1]); ptr.set(e.pointerId, b);
  if (ptr.size === 2) { const [p,q] = [...ptr.values()], d = Math.hypot(p[0]-q[0], p[1]-q[1]); if (pinch) zoom(d/pinch, (p[0]+q[0])/2, (p[1]+q[1])/2); pinch = d; }
  else if (moved > 8) { cam.x -= (b[0]-a[0])/cam.s; cam.y -= (b[1]-a[1])/cam.s; manual(); }
};
cv.onpointercancel = e => ptr.delete(e.pointerId);
cv.onpointerup = e => {
  if (!ptr.delete(e.pointerId) || moved > 8 || show) return; const [x,y] = local(e);
  let best = null, bd = 34; const spots = seen.filter(p => p.n).map(p => [p,p]);
  if (guessing || sel.length) for (const p of seen) if (p.n) { const q = p.g.side ? guess(p) : ahead(p.g.id); if (q) spots.push([p,q]); }
  for (const [p,q] of spots) { const s = toScr(q.x,q.y), d = Math.hypot(s[0]-x, s[1]-y); if (d < bd) { bd = d; best = p; } }
  if (best && !best.g.side) return pickGroup(best.g.id);
  if (campaignSys && !best) {       // a jump gate near the click is a target to rally on; gate clicks default to hold (gather, don't fly through)
    let gj = null, gd = 26; for (const j of campaignSys.jumps) { const s = toScr(j.x, j.y), dd = Math.hypot(s[0]-x, s[1]-y); if (dd < gd) { gd = dd; gj = j; } }
    if (gj) { if (!sel.length) pickGroup('all'); return edit({order:{type:'point', x:gj.x, y:gj.y, gate:gj.id, hold:true}}); }
  }
  if (!sel.length) { if (!best) return; choose([view.id]); replan(0); }
  if (best) return edit({order:{type:'attack', target:best.g.id}});
  const [mx,my] = toMap(x,y); edit({order:{type:'point', x:mx, y:my}});
};
cv.addEventListener('wheel', e => { e.preventDefault(); const [x,y] = local(e); zoom(Math.exp(-e.deltaY*.0015), x, y); }, {passive:false});
$('cam').onclick = () => { auto = !auto; $('cam').setAttribute('aria-pressed', auto); };
$('slow').onclick = () => { autoSlow = !autoSlow; $('slow').setAttribute('aria-pressed', autoSlow); };
$('best').onclick = () => { guessing = !guessing; $('best').setAttribute('aria-pressed', guessing); planAt = -1e9; };
$('truth').onclick = () => { truth = !truth; $('truth').setAttribute('aria-pressed', truth); };
$('help').onclick = () => { $('helpcard').hidden = false; };
$('helpclose').onclick = () => { $('helpcard').hidden = true; };
// Back to the main menu: pause, keep any replay lesson, and if a campaign system is live, bank + save + tear it
// down first so a single battle can never touch it. The paused battle stays behind "Back to the map".
function showMenu() {
  $('setupcard').hidden = true; $('card').classList.remove('summary');
  $('ctitle').textContent = 'The Lost Fleet';
  $('cbody').innerHTML = '<p>You command a fleet trapped behind enemy lines. You see only old light, and your orders travel no faster. Bring the fleet home.</p>';
  $('review').hidden = false; $('review').textContent = 'Back to the map'; advise(); $('card').hidden = false;
}
$('again').onclick = () => { setRate(0); if (!over && !campaignSys) saveTape();
  if (sim && sim.ai[1] && sim.ai[1].learns && !over && sim.t && !show) { const B = sim.ai[1]; war = {...war, skill:B.skill, habit:B.habit, seen:B.seen}; keep(); }
  if (campaignSys && window.Campaign && window.Campaign.leaveToMenu) window.Campaign.leaveToMenu();   // preserve the campaign; clear the in-system state
  showMenu(); };
$('forget').onclick = () => { war = FRESH(); keep(); advise(); };
$('review').onclick = () => { $('card').hidden = true; };
$('tomenu').onclick = () => showMenu();
$('tosetup').onclick = () => { $('card').hidden = true; advise(); $('setupcard').hidden = false; };
$('setupback').onclick = () => { $('setupcard').hidden = true; $('card').hidden = false; };
let matchSc = 'even';   // the single-battle match setting (even / hard), chosen on the setup card
$('setmatch').onclick = e => { const b = e.target.closest('[data-mt]'); if (!b) return; matchSc = b.dataset.mt; for (const x of $('setmatch').children) x.setAttribute('aria-pressed', x === b); };
$('startbattle').onclick = () => startBattle(matchSc, null);
// start (or replay) a battle: tear down the menu, carry any lesson from an abandoned battle, then begin
function startBattle(sc, rec) {
  $('card').hidden = true; $('setupcard').hidden = true; if (!over) saveTape();
  if (sim && sim.ai[1] && sim.ai[1].learns && !over && sim.t && !show) { const B = sim.ai[1]; war = {...war, skill:B.skill, habit:B.habit, seen:B.seen}; keep(); }   // lessons from an abandoned battle still count
  begin(sc, rec); $('log').innerHTML = '';
  if (sim.solo) say('The system is yours. No enemy - try orbits and slingshots.', 'sig');
  else say('Enemy fleet sighted. That light is '+mmss((seen.find(p => p.g.side) || seen[0]).age)+' old.', 'foe');
  setRate(60);
}
$('card').onclick = e => { const b = e.target.closest('[data-sc],[data-rep]'); if (!b) return; const rec = b.dataset.rep ? b.dataset.rep === 'last' ? lastTape() : CLAUDES : null; if (b.dataset.rep && !rec) return; startBattle(rec ? rec.scenario : b.dataset.sc, rec); };
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || !$('card').hidden || !$('helpcard').hidden || !$('setupcard').hidden) return;
  if (e.key === ' ') { e.preventDefault(); setRate(rate ? 0 : pre); }
  else if (e.key === 'Enter' && !['BUTTON','SELECT'].includes(e.target.tagName)) command(); else if (e.key === 'Escape') { if (pop) closePop(); else if (!show) choose([]); }
  else if (/^[1-9]$/.test(e.key)) pickGroup(myIds()[+e.key-1], e.shiftKey); else if (e.key === 'a') pickGroup('all');
});
// ------------------------------------------------------------- camera
function closest() {            // nearest pair as seen from the flagship
  let b = null; for (const p of seen) if (!p.g.side && p.n) for (const q of seen) if (q.g.side && q.n) {
    const d = Math.hypot(p.x-q.x, p.y-q.y); if (!b || d < b.d) b = {d,p,q}; } return b;
}
function fit(k) {
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9; const c = closest(), pts = [];
  if (c && c.d < 14 && wait() < 20) { const mx = (c.p.x+c.q.x)/2, my = (c.p.y+c.q.y)/2; pts.push([mx-9,my-6],[mx+9,my+6]); }
  else for (const p of seen) if (p.n) { pts.push([p.x,p.y]); if (p.g.side) pts.push(sel.length ? [guess(p).x,guess(p).y] : [p.px,p.py]); else { const a = ahead(p.g.id); if (a) pts.push([a.x,a.y]); } }
  if (sim.solo) { const su = sim.bodyAt(sim.bodies[0], sim.t);   // the sandbox frames your fleet with the inner system; zoom out for the giants
    for (const b of sim.bodies) { const o = sim.bodyAt(b, sim.t); if (Math.hypot(o.x-su.x, o.y-su.y) <= 650) pts.push([o.x,o.y]); } }
  if (campaignSys) for (const j of campaignSys.jumps) pts.push([j.x, j.y]);   // keep every gate in view when traversing a system
  for (const [x,y] of pts) { x0=Math.min(x0,x); x1=Math.max(x1,x); y0=Math.min(y0,y); y1=Math.max(y1,y); }
  if (!pts.length) return;
  const pad = 0;      // the ship list is in its own column now, not over the map
  const s = Math.max(.06, Math.min(46, (W-130-pad)/Math.max(18,x1-x0), (H-210)/Math.max(12,y1-y0)));
  cam.s *= Math.pow(s/cam.s, k); cam.x += ((x0+x1)/2-pad/2/cam.s-cam.x)*k; cam.y += ((y0+y1)/2-28/cam.s-cam.y)*k;
}
// ------------------------------------------------------------- drawing
function label(t, x, y, c, a='center', size=14) { cx.font = `500 ${size}px ${FONT}`; cx.textAlign = a; cx.lineWidth = 3; cx.strokeStyle = '#060a10'; cx.lineJoin = 'round'; cx.strokeText(t,x,y); cx.fillStyle = c; cx.fillText(t,x,y); }
function tri(x, y, h, r, fill, stroke) {
  const c = Math.cos(h), s = Math.sin(h), P = (a,b) => [x+c*a-s*b, y+s*a+c*b];
  cx.beginPath(); cx.moveTo(...P(r,0)); cx.lineTo(...P(-r*.8,-r*.7)); cx.lineTo(...P(-r*.45,0)); cx.lineTo(...P(-r*.8,r*.7)); cx.closePath();
  if (fill) { cx.fillStyle = fill; cx.fill(); } if (stroke) { cx.strokeStyle = stroke; cx.lineWidth = 1; cx.stroke(); }
}
const bearing = h => String(Math.round(((h*180/Math.PI+90)%360+360)%360)%360).padStart(3,'0')+'°';
const vel = p => p.v.toFixed(2)+'c, '+bearing(p.v > .003 ? p.h : p.f);   // all but stopped: show where the bow points (steady), not the jittering drift course
function turning(p) { const d = p.t > 5 ? wrap(p.f-sim.at(p.g, p.t-5).f) : 0; return Math.abs(d) < .06 ? 0 : Math.sign(d); }   // swinging in place
const doing = p => { const t = turning(p); return (t ? t > 0 ? ', swinging right' : ', swinging left' : '')+(p.burn ? ', burning' : ''); };
const plansOnly = p => p.path !== undefined || !seen.includes(p);
function arrow(p, col) {        // length follows speed, whatever the zoom
  const h = p.v > .003 ? p.h : p.f;   // all but stopped: lie the stub along the steady bow, not the jittering drift course
  const [x,y] = toScr(p.x,p.y), c = Math.cos(h), n = Math.sin(h), a = Math.max(24, cam.s*2.6), b = a+p.v*230, ex = x+c*b, ey = y+n*b;
  cx.strokeStyle = cx.fillStyle = col; cx.lineWidth = 1.6; cx.beginPath(); cx.moveTo(x+c*a,y+n*a); cx.lineTo(ex,ey); cx.stroke();
  cx.beginPath(); cx.moveTo(ex+c*9,ey+n*9); cx.lineTo(ex-n*5.5,ey+c*5.5); cx.lineTo(ex+n*5.5,ey-c*5.5); cx.closePath(); cx.fill();
  const t = p.g && p.age !== undefined && !p.wait && !plansOnly(p) ? turning(p) : 0; if (t) { const r = Math.max(30, cam.s*3.4)+8, q = p.f; cx.strokeStyle = SIG; cx.beginPath(); cx.arc(x,y,r,t>0?q:q-.45,t>0?q+.45:q); cx.stroke();   // hook on the side it is turning towards
    const z = q+t*.45, hx = x+Math.cos(z)*r, hy = y+Math.sin(z)*r, u = z+t*Math.PI/2; cx.fillStyle = SIG; cx.beginPath(); cx.moveTo(hx+Math.cos(u)*8,hy+Math.sin(u)*8); cx.lineTo(hx+Math.cos(z)*5,hy+Math.sin(z)*5); cx.lineTo(hx-Math.cos(z)*5,hy-Math.sin(z)*5); cx.closePath(); cx.fill(); }
}
function link(p, a, col) {       // thin tie between what you see and its outline, in place of words
  cx.globalAlpha = .35; cx.strokeStyle = col; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(...toScr(p.x,p.y)); cx.lineTo(...toScr(a.x,a.y)); cx.stroke(); cx.globalAlpha = 1;
}
let boxes = [];
function tag(lines, x, y, col) { // two-line label, nudged clear of the others
  cx.font = `500 14px ${FONT}`; const w = Math.max(...lines.map(l => cx.measureText(l).width))/2+4, hh = 34; x = Math.max(w+4, Math.min(W-w-4, x));
  const clash = q => boxes.some(b => Math.abs(b[0]-x) < b[2]+w && Math.abs(b[1]-q) < hh); let best = y;
  for (const d of [0,-36,36,-72,108,-108,144]) if (!clash(y+d)) { best = y+d; break; }
  boxes.push([x,best,w]); label(lines[0], x, best, col); label(lines[1], x, best+15, col, 'center', 13);
}
function fleet(g, st, t, col, hollow) {
  // a ghost/forecast outline points the way it is travelling (its velocity); a solid ship keeps
  // its facing, which may legitimately be a retro-burn (nose back to brake) or shields to the enemy
  const dir = hollow && st.h != null ? st.h : st.f;
  const k = Math.max(cam.s, 8.5), [ox,oy] = toScr(st.x,st.y), c = Math.cos(dir), n = Math.sin(dir);
  for (const s of g.ships) {
    const [f,r] = sim.offset(g,s,t), x = ox+(c*f-n*r)*k, y = oy+(n*f+c*r)*k;
    if (!hollow && s.dead > t && s.joined <= t) { s.sx = x; s.sy = y; }
    if (s.dead <= t || s.joined > t) continue;
    const z = (s.k === 'BB' ? 9 : s.k === 'CA' ? 6.5 : 4.5)*(cam.s > 14 ? 1.45 : 1);
    if (st.burn && !hollow) { const l = z*(1.5+Math.random()*.7); cx.strokeStyle = '#fff1c4'; cx.lineWidth = z*.42; cx.beginPath(); cx.moveTo(x-c*z*.6,y-n*z*.6); cx.lineTo(x-c*(z*.6+l),y-n*(z*.6+l)); cx.stroke(); }
    tri(x, y, dir, z, hollow?null:col, hollow?col:null);
  }
}
// -------------------------------------------------------- the planets, moons and the Sun
// Real equirectangular surface maps (assets/textures, planetpixelemporium via threex.planets)
// are baked once into a lit, limb-darkened disc; small moons fall back to a flat colour.
// Nothing here reads pixels back, so it is safe when the file is opened straight off disk.
const TEX_FILE = {Sun:'sunmap.jpg', Mercury:'mercurymap.jpg', Venus:'venusmap.jpg', Earth:'earthmap1k.jpg',
  Mars:'marsmap1k.jpg', Jupiter:'jupitermap.jpg', Saturn:'saturnmap.jpg', Uranus:'uranusmap.jpg',
  Neptune:'neptunemap.jpg', Moon:'moonmap1k.jpg', Pluto:'plutomap1k.jpg'};   // Pluto map stands in for cold ice worlds
const BODY_COL = {Sun:'#ffd36a', Mercury:'#9a8b7e', Venus:'#d8b172', Earth:'#3f6fb0', Mars:'#c1613b',
  Jupiter:'#caa277', Saturn:'#d8c38a', Uranus:'#9fd6db', Neptune:'#3f63c0', Moon:'#9a9a9a', Pluto:'#c7b9a8',
  Phobos:'#7d7266', Deimos:'#8a7d6e', Io:'#d8c86a', Europa:'#cdbd9a', Ganymede:'#9a8d7c',
  Callisto:'#6f6456', Titan:'#c9942f', Rhea:'#b9b9bd', Iapetus:'#8a7a63', Titania:'#9fb0b5',
  Oberon:'#93a1a6', Triton:'#cdbfae'};
const RINGS = {Saturn:{tilt:-0.42, flat:0.42, rIn:1.45, rOut:2.35, col:'#d9c597'},
  Uranus:{tilt:1.35, flat:0.55, rIn:1.5, rOut:1.95, col:'#bfe6ea'}};
const DISC = {}, IMG = {};               // DISC: the static baked globe; IMG: the source map, kept so a body can be re-baked at a new longitude (to spin)
const SPIN_MS = 30000;                    // one revolution, on the wall clock - so time compression and pause never spin a planet absurdly
let frameRT = 0;                          // the current animation timestamp, set each frame by draw(rt)
const spinScratch = document.createElement('canvas');   // one reusable canvas: large bodies re-bake into it each frame, so spin costs no memory
function drawWrap(x, img, srcX, srcY, srcW, srcH, dX, dY, dW, dH) {   // a horizontal source slice that wraps around the map's left/right seam
  const W = img.width; srcX = ((srcX % W) + W) % W;
  if (srcX + srcW <= W) { x.drawImage(img, srcX, srcY, srcW, srcH, dX, dY, dW, dH); return; }
  const w1 = W - srcX, f = w1/srcW;                       // the slice straddles the seam: draw it in two, order preserved
  x.drawImage(img, srcX, srcY, w1, srcH, dX, dY, dW*f, dH);
  x.drawImage(img, 0, srcY, srcW - w1, srcH, dX + dW*f, dY, dW*(1-f), dH);
}
// We view every globe from TILT above its equator: a 3/4 perspective, not pole-on, not edge-on.
// file:// forbids reading image pixels (getImageData and WebGL texImage2D both throw), so a true
// per-pixel sphere warp is impossible off disk; drawImage is all we have. We fake the tilt by
// stacking horizontal bands whose vertical place follows the orthographic sin(lat - tilt) curve,
// each band as wide as the circle's chord there, so the latitudes -45..+90 show foreshortened and
// the silhouette stays a clean sphere. Only longitude curvature is skipped; the limb shading hides it.
const TILT = 45 * Math.PI / 180;
// How a planet faces the camera. 'polar' looks straight down on the north pole, matching the 2D
// top-down tactical map (the planet turns like a disc); 'tilt' is a 45-degree 3/4 view. One switch.
const GLOBE = 'polar';
function bakeGlobe(img, size, lon, out) { return GLOBE === 'polar' ? bakePolar(img, size, lon, out) : bakeDisc(img, size, lon, out); }
function bakePolar(img, size=256, lon=0, out) {   // top-down azimuthal: north pole at the centre, equator at the rim, longitude around; lon (0..1) turns it
  const c = out || document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'), R = size/2;
  const W = img.width, H = img.height, K = 240, colW = W/K*1.6, t = (2*Math.PI*R/K)*1.7;   // K meridian slivers, each a touch wide so they overlap with no gaps
  x.save(); x.beginPath(); x.arc(R,R,R,0,7); x.clip(); x.translate(R,R);
  for (let k=0;k<K;k++) {
    const th = 2*Math.PI*(k/K + lon), col = (k/K)*W;
    x.save(); x.rotate(th);
    drawWrap(x, img, col, 0, colW, H*0.5, -t/2, 0, t, R);   // a meridian column (pole row -> equator row) drawn as a radius (centre -> rim)
    x.restore();
  }
  const g = x.createRadialGradient(0,0,R*0.2, 0,0,R);       // limb darkening rounds the disc into a sphere
  g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(.68,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(0,0,0,.5)');
  x.fillStyle = g; x.fillRect(-R,-R,size,size); x.restore();
  return c;
}
function bakeDisc(img, size=256, lon=0, out) {   // equirectangular map -> tilted, limb-darkened globe; lon (0..1) spins it about its axis
  const c = out || document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'), R = size/2;
  const sw = img.width*0.62, sx = (img.width-sw)/2 + lon*img.width;   // central longitudes, scrolled by lon to turn the globe
  const latSrc = p => (0.5 - p/Math.PI) * img.height;      // equirectangular source row for latitude p (radians)
  const chord = y => Math.sqrt(Math.max(0, R*R - (y-R)*(y-R)));
  x.save(); x.beginPath(); x.arc(R,R,R,0,7); x.clip();
  const N = 96, lo = TILT - Math.PI/2;                     // near face: 45 deg south, up and over to the pole
  for (let i=0;i<N;i++) {
    const la = lo + (Math.PI/2 - lo)*i/N, lb = lo + (Math.PI/2 - lo)*(i+1)/N;   // la < lb (lb nearer the pole)
    const yTop = R - Math.sin(lb - TILT)*R, yBot = R - Math.sin(la - TILT)*R;   // higher latitude sits higher
    if (yBot - yTop < 0.2) continue;
    const yc = (yTop+yBot)/2, hw = chord(yc);
    drawWrap(x, img, sx, latSrc(lb), sw, latSrc(la)-latSrc(lb), R-hw, yTop, 2*hw, yBot-yTop+1);
  }
  const capY = R - Math.sin(Math.PI/2 - TILT)*R;           // crown above the visible pole
  const pole = img.height * 0.06, M = 18;                   // the polar cap, sampled once over the crown (pole at the junction): no seam, no repeat
  for (let i=0;i<M;i++) {
    const yTop = capY*i/M, yBot = capY*(i+1)/M, yc = (yTop+yBot)/2, hw = chord(yc);
    const sB = pole*(1 - (i+1)/M), sT = pole*(1 - i/M);     // pole row meets the near face; latitude eases off toward the crown
    drawWrap(x, img, sx, sB, sw, sT - sB, R-hw, yTop, 2*hw, yBot-yTop+1);
  }
  const g = x.createRadialGradient(R,R,R*0.25, R,R,R);
  g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(.72,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(0,0,0,.55)');
  x.fillStyle = g; x.fillRect(0,0,size,size); x.restore();
  return c;
}
for (const [name, file] of Object.entries(TEX_FILE)) {
  const img = new Image(); img.onload = () => { try { IMG[name] = img; DISC[name] = bakeGlobe(img); } catch {} }; img.src = 'assets/textures/' + file;
}
function bodyDisc(key, r, phase) {   // the globe to draw: a live-spun frame when the body is big enough to see it turn, else the cheap static disc
  if (settings.textures === false) return null;
  if (settings.spin !== false && IMG[key] && r >= 10)
    return bakeGlobe(IMG[key], 256, ((frameRT/SPIN_MS) + phase) % 1, spinScratch);
  return DISC[key];
}
function ringHalf(sx, sy, r, ring, back) {   // one half of a ring; back half behind the globe, front half over it
  cx.save(); cx.translate(sx, sy); cx.rotate(ring.tilt); cx.scale(1, ring.flat);
  const rad = (ring.rIn+ring.rOut)/2*r, w = Math.max(1, (ring.rOut-ring.rIn)*r);
  cx.beginPath(); back ? cx.arc(0,0,rad, Math.PI, 2*Math.PI) : cx.arc(0,0,rad, 0, Math.PI);
  cx.strokeStyle = ring.col; cx.lineWidth = w; cx.globalAlpha = .5; cx.stroke(); cx.globalAlpha = 1; cx.restore();
}
function paintBody(b, sx, sy, r) {
  const so = sim.bodyAt(sim.bodies[0], sim.t), ss = toScr(so.x, so.y);   // light comes from the Sun
  let dx = ss[0]-sx, dy = ss[1]-sy; const dl = Math.hypot(dx,dy)||1; dx/=dl; dy/=dl;
  const key = b.tex || b.name;                                               // pick the surface map by world type, not by its (per-system) name
  const disc = bodyDisc(key, r, (b.a || 0) / (2*Math.PI)), ring = RINGS[key];   // a live-spun frame when the body is large, else the static disc
  if (!b.p) {                                   // the Sun: bright disc with a soft corona, no terminator
    const halo = cx.createRadialGradient(sx,sy,r*0.6, sx,sy,r*2.6);
    halo.addColorStop(0,'rgba(255,226,150,.5)'); halo.addColorStop(.5,'rgba(255,170,70,.16)'); halo.addColorStop(1,'rgba(255,150,40,0)');
    cx.fillStyle = halo; cx.beginPath(); cx.arc(sx,sy,r*2.6,0,7); cx.fill();
    cx.save(); cx.beginPath(); cx.arc(sx,sy,r,0,7); cx.clip();
    if (disc) cx.drawImage(disc, sx-r, sy-r, 2*r, 2*r); else { cx.fillStyle = '#ffd36a'; cx.fillRect(sx-r,sy-r,2*r,2*r); }
    cx.restore();
    cx.strokeStyle = 'rgba(255,220,150,.8)'; cx.lineWidth = 1; cx.beginPath(); cx.arc(sx,sy,r,0,7); cx.stroke();
    return;
  }
  if (ring) ringHalf(sx, sy, r, ring, true);
  cx.save(); cx.beginPath(); cx.arc(sx,sy,r,0,7); cx.clip();
  if (disc) cx.drawImage(disc, sx-r, sy-r, 2*r, 2*r);
  else { cx.fillStyle = BODY_COL[b.tex || b.name] || '#5b6c7a'; cx.fillRect(sx-r,sy-r,2*r,2*r);
    const lg = cx.createRadialGradient(sx,sy,r*0.2, sx,sy,r);
    lg.addColorStop(0,'rgba(0,0,0,0)'); lg.addColorStop(.7,'rgba(0,0,0,0)'); lg.addColorStop(1,'rgba(0,0,0,.5)');
    cx.fillStyle = lg; cx.fillRect(sx-r,sy-r,2*r,2*r); }
  if (r > 3) {                                  // the night side, away from the Sun
    const sub = [sx+dx*r, sy+dy*r], tg = cx.createRadialGradient(sub[0],sub[1],r*0.15, sub[0],sub[1],r*2.1);
    tg.addColorStop(0,'rgba(0,0,0,0)'); tg.addColorStop(.5,'rgba(0,0,0,0)'); tg.addColorStop(1,'rgba(4,8,14,.82)');
    cx.fillStyle = tg; cx.fillRect(sx-r,sy-r,2*r,2*r);
  }
  cx.restore();
  cx.strokeStyle = 'rgba(120,150,175,.4)'; cx.lineWidth = 1; cx.beginPath(); cx.arc(sx,sy,r,0,7); cx.stroke();
  if (ring) ringHalf(sx, sy, r, ring, false);
}
function draw(rt) {
  frameRT = rt || performance.now();   // drives the planet spin; falls back to wall-clock when draw is called off the RAF loop
  cx.setTransform(dpr,0,0,dpr,0,0); cx.fillStyle = '#060a10'; cx.fillRect(0,0,W,H);
  for (const [a,b,r] of stars) { cx.fillStyle = r > 1 ? '#9fc4d855' : '#9fc4d822'; cx.fillRect((((a*W-cam.x*cam.s*.02)%W)+W)%W, (((b*H-cam.y*cam.s*.02)%H)+H)%H, r, r); }
  const F = toScr(view.x, view.y);
  // rings of equal age around the flagship
  let last = 0; cx.setLineDash([]);
  for (const r of [1,2,5,10,20,30,60,120,300,600,1200,1800,3600]) {
    const px = r*cam.s; if (px < 44 || px < last*1.7 || px > 4000) continue; last = px;
    cx.beginPath(); cx.arc(F[0],F[1],px,0,7); cx.strokeStyle = '#1c3648'; cx.lineWidth = 1; cx.stroke();
    const lx = F[0]+px*.7071, ly = F[1]-px*.7071; if (px > 60) label(mmss(r), lx, ly, '#3f5d73', 'center', 13);
  }
  // the heavenly bodies and their orbit lines (true positions - the sky is the same for everyone)
  for (const b of sim.bodies) {
    if (settings.orbitLines && b.orb*cam.s > 6) { const q = sim.bodyAt(b.p, sim.t), pc = toScr(q.x, q.y);
      cx.beginPath(); cx.arc(pc[0], pc[1], b.orb*cam.s, 0, 7); cx.setLineDash([3,7]);
      cx.strokeStyle = '#14283a'; cx.lineWidth = 1; cx.stroke(); cx.setLineDash([]); }
    const o = sim.bodyAt(b, sim.t), s0 = toScr(o.x, o.y), r = Math.max(2, b.r*cam.s);
    paintBody(b, s0[0], s0[1], r);
    const land = !b.p || b.r >= 7;                                       // the star and the gas giants are the system's landmarks
    if ((b.p && b.p.p) ? r > 6 : r > 3)                                  // name planets freely; moons only once zoomed in
      label(b.name, s0[0], s0[1]-r-8-(RINGS[b.tex || b.name]?r*0.4:0), land ? '#d6e6f2' : '#aec6d6', 'center', land ? 14 : 13);
  }
  drawJumps();   // campaign jump points (interface overlay)
  // where each enemy could be by now, or by the time the drafted order arrives
  const extra = wait(), planning = sel.length > 0;
  for (const p0 of seen) if (p0.g.side && p0.n && (p0.age+extra)*cam.s*p0.v > 8) {
    const p = {...p0, age:p0.age+extra};
    if (p0.cpath) { const c = sim.coastAt(p0.cpath, view.t+extra); p.px = c.x; p.py = c.y; }
    else { p.px = p.x+p.vx*p.age; p.py = p.y+p.vy*p.age; }
    cx.beginPath();
    for (let i=0;i<48;i++) { const a = p.h+i*Math.PI/24, dx = Math.cos(a)*p.v-p.vx, dy = Math.sin(a)*p.v-p.vy, l = Math.hypot(dx,dy)||1, tb = l/ACC, go = p.age < tb ? ACC*p.age*p.age/2 : l*(p.age-tb/2);
      cx[i?'lineTo':'moveTo'](...toScr(p.px+dx/l*go, p.py+dy/l*go)); }
    if (Math.min(p.v*p.age*2, ACC*p.age*p.age/2)*cam.s < Math.max(W,H)*.8) { cx.closePath(); cx.fillStyle = '#ff6a4d1a'; cx.fill(); }
  }
  // tracks
  for (const p of seen) if (p.n) { cx.beginPath(); for (let i=0;i<=30;i++) { const s = i ? sim.at(p.g, p.t-i*18) : p; cx[i?'lineTo':'moveTo'](...toScr(s.x,s.y)); }
    cx.strokeStyle = p.g.side ? '#ff6a4d55' : '#7fd7ff44'; cx.lineWidth = 1; cx.stroke(); }
  // intentions
  cx.setLineDash([5,6]);
  for (const i of myIds()) { const p = seen[i]; if (!p.n || planning || !intents[i]) continue; const o = intents[i].order; let q = null;   // a just-split formation is in sim.groups at once but has no intent until its light reaches us; read visibility before its order
    if ((o.type === 'attack' || o.type === 'join') && seen[o.target].n) q = [seen[o.target].x, seen[o.target].y];
    if (o.type === 'point' && Math.hypot(o.x-p.x,o.y-p.y) > 30) q = [o.x,o.y];
    if (o.type === 'sling' && sim.bodies[o.target]) { const b = sim.bodyAt(sim.bodies[o.target], view.t); q = [b.x,b.y]; }
    if (q) { cx.beginPath(); cx.moveTo(...toScr(p.x,p.y)); cx.lineTo(...toScr(...q)); cx.strokeStyle = sel.includes(i) ? SIG : '#ffe9a855'; cx.lineWidth = 1.3; cx.stroke(); } }
  cx.setLineDash([]);
  // orders going out to one formation, and its answer coming back
  const beam = (x,y,tx,ty,r,col) => { const o = toScr(x,y), a = Math.atan2(ty-y,tx-x), px = r*cam.s; if (px < 2) return;
    const w = Math.max(.07, Math.min(.5, 26/px)); cx.strokeStyle = col; cx.lineCap = 'round';
    for (let i=0;i<3;i++) { const q = px-i*7; if (q < 2) break; cx.globalAlpha = 1-i*.3; cx.lineWidth = 2.6-i*.55; cx.beginPath(); cx.arc(o[0],o[1],q,a-w*(1-i*.22),a+w*(1-i*.22)); cx.stroke(); }
    cx.globalAlpha = 1; cx.lineCap = 'butt'; };
  for (const m of sim.mail) if (!m.side) { const p = seen[m.gid]; beam(m.x, m.y, p.px, p.py, view.t-m.t, SIG); }
  for (const n of sim.news) if (n.kind === 'ack' && !n.side) beam(n.x, n.y, view.x, view.y, view.t-n.t, '#8dffd9');
  // the light your changes travel by: a pale ring expands from every change your formations carry out;
  // when it passes an enemy formation, that formation can now see it (its card flashes, a pulse marks it)
  for (const w of waves) { const age = view.t-w.t, r = age*cam.s;
    if (r >= 3) { cx.beginPath(); cx.arc(...toScr(w.x,w.y), r, 0, 7); cx.setLineDash([2,6]);
      cx.strokeStyle = `rgba(255,233,168,${(0.5*(1-age/2600)).toFixed(3)})`; cx.lineWidth = 1; cx.stroke(); cx.setLineDash([]); }
    if (age < 90) { const o0 = toScr(w.x,w.y); cx.strokeStyle = SIG; cx.lineWidth = 1.5;
      cx.beginPath(); cx.moveTo(o0[0]-4,o0[1]); cx.lineTo(o0[0]+4,o0[1]); cx.moveTo(o0[0],o0[1]-4); cx.lineTo(o0[0],o0[1]+4); cx.stroke(); } }
  for (const p of pulses) { const q = toScr(p.x,p.y), pa = view.t-p.t;
    cx.beginPath(); cx.arc(q[0],q[1], 7+pa*.4, 0, 7); cx.strokeStyle = `rgba(255,106,77,${(0.85*(1-pa/90)).toFixed(3)})`; cx.lineWidth = 2; cx.stroke(); }
  // alarm: an enemy seen to turn
  for (const q of seen) { const a = alarm[q.g.id]; if (!a || !a.hot || !q.n) continue; const k = (rt-a.rt)/2200; if (k > 1) continue;
    const s = toScr(q.x,q.y); cx.globalAlpha = 1-k; cx.beginPath(); cx.arc(s[0],s[1],90-50*k,0,7); cx.strokeStyle = SIG; cx.lineWidth = 2; cx.stroke(); cx.globalAlpha = 1; }
  // ships
  if (truth && !planning) for (const g of sim.groups) if (sim.alive(g) && g.id !== view.id) { const s = sim.at(g,view.t); link(seen[g.id], s, g.side?FOE:OWN); fleet(g, s, view.t, g.side?FOE:OWN, true); }
  boxes = [];
  if (planning) {               // the staff's forecast, drawn over the old light
    for (const i of sel) { const a = ahead(i); if (!a) continue; const moved = a.act > 1;
      if (draft.order || draft.speed) { cx.setLineDash([7,5]); cx.strokeStyle = SIG; cx.lineWidth = 2; cx.beginPath(); a.path.forEach((q,k) => cx[k?'lineTo':'moveTo'](...toScr(...q))); cx.stroke(); cx.setLineDash([]);
        const e = toScr(...a.path[a.path.length-1]); cx.beginPath(); cx.arc(e[0],e[1],5,0,7); cx.fillStyle = SIG; cx.fill(); }
      if (moved) { link(seen[i],a,OWN); fleet(a.g, a, a.t, OWN, true); arrow(a, OWN); const s = toScr(a.x,a.y); boxes.push([s[0]-44, s[1]-8, 30]); label(mmss(a.act), s[0]-26, s[1]-4, SIG, 'right'); } }
    if (extra > 1) for (const q of seen) if (q.g.side && q.n) { const a = guess(q); fleet(q.g, a, q.t, FOE, true); arrow(a, FOE); link(q,a,FOE); }
  }
  // everyone else at that same moment: when the order arrives, or right now if no order is being planned
  const far = (a,p) => Math.hypot(a.x-p.x, a.y-p.y)*cam.s > 16;
  if (guessing && (planning || (!truth && cam.s < 14))) {
    for (const i of myIds()) { const a = sel.includes(i) ? null : ahead(i); if (!a || !far(a,seen[i])) continue; link(seen[i],a,OWN); fleet(a.g, a, a.t, OWN, true); if (extra > 1) arrow(a, OWN); }
    if (extra <= 1) for (const q of seen) if (q.g.side && q.n) { const a = guess(q); if (!far(a,q)) continue; link(q,a,FOE); fleet(q.g, a, q.t, FOE, true); }
  }
  const faint = planning && extra > 1;
  for (const p of seen) if (p.n) {
    const pcol = p.struck ? '#93a8bb' : p.g.side?FOE:OWN;      // struck colours read pale grey
    cx.globalAlpha = faint && p.g.id !== view.id ? .42 : 1;
    fleet(p.g, p, p.t, pcol); const s = toScr(p.x,p.y);
    if (!p.g.side && sel.includes(p.g.id) && !faint) { cx.beginPath(); cx.arc(s[0],s[1],Math.max(30,cam.s*3.4),0,7); cx.strokeStyle = OWN; cx.lineWidth = 1.5; cx.stroke(); }
    arrow(p, pcol);
    tag([p.g.name+(p.age > 1 ? ', '+mmss(p.age) : ''), vel(p)+(p.struck ? ', struck' : p.flee ? ', running' : '')], s[0], s[1]-Math.max(50, cam.s*4+12), pcol);
  } else if (p.g.side === 0) for (const s of p.g.ships) s.sx = undefined;
  cx.globalAlpha = 1;
  // missiles, each seen by its own late light
  if (sim.fired) { missiles.push(...sim.fired); sim.fired = null; }
  missiles = missiles.filter(m => { const s = sim.see(m, view.x, view.y, view.t); if (s.t < m.t0) return true; if (s.t > m.end) return false;
    const [x,y] = toScr(s.x,s.y); cx.strokeStyle = m.side?'#ffb09c':'#eaf7ff'; cx.lineWidth = 1.6; cx.beginPath(); cx.moveTo(x,y); cx.lineTo(x-Math.cos(s.h)*9, y-Math.sin(s.h)*9); cx.stroke(); return true; });
  // weapon effects, stamped when their light arrives
  sim.fx = sim.fx.filter(f => {
    if (!f.rt) { if (view.t-f.t < Math.hypot(f.x-view.x, f.y-view.y)) return true; f.rt = rt; }
    const life = f.k === 'boom' ? 1300 : f.k === 'lance' ? 240 : 420, a = 1-(rt-f.rt)/life; if (a <= 0) return false;
    const s = f.a, x = s.sx, y = s.sy; if (x === undefined) return true; cx.globalAlpha = Math.max(0,a);
    const col = s.g.side ? '#ff9a80' : '#a9dcf5';
    if (f.b && f.b.sx !== undefined) {
      cx.strokeStyle = f.k === 'null' ? '#b9ff9c' : f.k === 'grape' ? SIG : col; cx.lineWidth = f.k === 'null' ? 7 : f.k === 'grape' ? 4 : f.ok ? 2.2 : .8;
      cx.setLineDash(f.k === 'grape' ? [2,5] : []); cx.beginPath(); cx.moveTo(x,y); cx.lineTo(f.b.sx,f.b.sy); cx.stroke(); cx.setLineDash([]);
    } else if (f.k === 'boom') { const [bx,by] = cam.s > 8.5 ? toScr(f.x,f.y) : [x,y]; const r = 6+34*(1-a); cx.fillStyle = '#fff3d6'; cx.beginPath(); cx.arc(bx,by,r*a+2,0,7); cx.fill(); cx.strokeStyle = col; cx.lineWidth = 2; cx.beginPath(); cx.arc(bx,by,r,0,7); cx.stroke(); }
    else { cx.strokeStyle = f.k === 'hit' ? '#fff3d6' : '#7d95a8'; cx.lineWidth = 1.5; cx.beginPath(); cx.arc(x,y,(f.k==='hit'?14:7)*(1.2-a),0,7); cx.stroke(); }
    cx.globalAlpha = 1; return true;
  });
  // scale
  let u = 1; for (const n of [1,5,10,30,60,300,600,1800]) if (n*cam.s < 130) u = n;
  const bw = u*cam.s; cx.fillStyle = '#7d95a8'; cx.fillRect(W-16-bw, H-16, bw, 1); label(u < 60 ? u+' light-second'+(u>1?'s':'') : u/60+' light-minute'+(u>60?'s':''), W-16, H-23, '#7d95a8', 'right', 13);
}
// ------------------------------------------------------------- loop
const NAMES = {BB:'battleship', CA:'cruiser', DD:'destroyer'};
function readNews() {
  sim.news = sim.news.filter(n => {
    if (n.side && !['lost','wreck','struck','flee'].includes(n.kind)) return false;
    if (view.t-n.t < Math.hypot(n.x-view.x, n.y-view.y)) return true;
    if (n.kind === 'commit') { if (!n.side) say(n.g.name+' is committed to its run and holding course.', 'sig'); }
    else if (n.kind === 'ack') { const o = intents[n.g.id]; if (o.wait === n.mail) { o.wait = 0; if (n.g.id !== view.id) say(n.g.name+' acknowledges your order.', 'sig'); } }
    else if (n.kind === 'join') { say(`The ${sim.groups[n.from].name.toLowerCase()} combines with the ${n.g.name.toLowerCase()}.`, 'sig'); joinedInto[n.from] = n.g.id; }
    else if (n.kind === 'split') { say(`The ${n.g.name.toLowerCase()} reports it has divided into ${n.n} formations.`, 'sig');
      for (const q of sim.groups) if (!q.side && !intents[q.id]) intents[q.id] = {order:{type:'course'}, pass:0, shape:'globe', speed:q.speed, match:sim.rules > 1, wait:0, at:0};
      mkCards(); mkOrders(); }
    else if (n.kind === 'wreck') say(`${n.g.name} flew into ${n.body === 'Sun' ? 'the Sun' : n.body === 'Rock' ? 'the rocky world' : 'the '+n.body.toLowerCase()}. All ${n.n} hulls were lost.`, n.side ? 'own' : 'foe');
    else if (n.kind === 'struck') say(n.side ? 'An enemy formation has struck its colours and sits with engines cold.' : `The ${n.g.name.toLowerCase()} has struck its colours.`, n.side ? 'sig' : 'own');
    else if (n.kind === 'flee') say(n.side ? 'An enemy formation is breaking off, running for the edge.' : `The ${n.g.name.toLowerCase()} is running away.`, n.side ? 'sig' : 'foe');
    else say(n.side ? `${n.g.name} lost a ${NAMES[n.ship.k]}.` : `We lost a ${NAMES[n.ship.k]} in the ${n.g.name.toLowerCase()}.`, n.side ? 'own' : 'foe');
    return false;
  });
}
let meetAt = 0;                   // combined speed of the soonest meeting
function contact(only) {            // estimated time until formations meet
  let b = Infinity; for (const p of seen) if (!p.g.side && p.n && (!only || p === only)) for (const q of seen) if (q.g.side && q.n) {
    const x = q.px-p.px, y = q.py-p.py, vx = Math.cos(q.h)*q.v-Math.cos(p.h)*p.v, vy = Math.sin(q.h)*q.v-Math.sin(p.h)*p.v, T = -(x*vx+y*vy)/(vx*vx+vy*vy+1e-9);
    if (T > 0 && Math.hypot(x+vx*T, y+vy*T) < 25) { if (T < b) { b = T; meetAt = Math.hypot(vx,vy); } } } return b;
}
// Light from an enemy turn has just arrived
function watch(rt) {
  for (const q of seen) if (q.g.side && q.n && q.t > 20) {
    const b = sim.at(q.g, q.t-10), dh = Math.abs((q.vx-b.vx)*b.vy-(q.vy-b.vy)*b.vx)/Math.max(.02,b.v), a = alarm[q.g.id];
    if (dh < .005) { if (a && view.t-a.t > 60) a.on = false; continue; }
    if (a && a.on) { a.t = view.t; continue; }
    const near = seen.filter(p => !p.g.side && p.n).map(p => [Math.hypot(q.px-p.px, q.py-p.py), p]).sort((x,y) => x[0]-y[0])[0];
    if (!near) continue; const T = contact(near[1]);
    alarm[q.g.id] = {on:true, t:view.t, rt};
    if (T < 420 && near[0] < 260) { alarm[q.g.id].hot = true; if (rt > alarmTill) alarmTill = rt+7000; say(`${q.g.name} is changing course! That was ${mmss(q.age)} ago. Contact in ${mmss(T)}.`, 'foe'); }
  }
}
let prev = 0, uiAt = 0, flagId = 0;
// ------------------------------------------------------------- the light your changes travel by
function watchChanges() {   // teaching aid: every change your formations carry out spreads out at c
  for (const g of sim.groups) if (!g.side && sim.alive(g)) {
    const k = JSON.stringify([g.order, g.speed, g.pass, g.match, g.shapes[g.shapes.length-1].s]);
    if (mkey[g.id] === undefined) { mkey[g.id] = k; continue; }        // first sight of this formation, no wave
    if (mkey[g.id] !== k) { mkey[g.id] = k; waves.push({x:g.x, y:g.y, t:sim.t, hit:new Set()}); }
  }
  waves = waves.filter(w => view.t-w.t < 2600);
  for (const w of waves) { const r = view.t-w.t; if (r < 1) continue;
    for (const g of sim.groups) if (g.side && sim.alive(g) && !w.hit.has(g.id) && Math.hypot(g.x-w.x, g.y-w.y) <= r) {
      w.hit.add(g.id); pulses.push({x:g.x, y:g.y, t:view.t}); seenlight[g.id] = view.t;
      say('The change reaches '+g.name+' now.', 'sig'); } }
  pulses = pulses.filter(p => view.t-p.t < 90);
}
function frame(rt) {
  const dt = Math.min(.1, (rt-prev)/1000); prev = rt;
  let r = rate, why = ''; const c = closest();
  if (show && show.cur) { r = 0; if (rt > show.till) release(); }
  if (r && autoSlow) {          // replays move along faster
    if (c && c.d < 11 && slowFor < (show ? 7 : 14)) { r = Math.min(r, sim.rules > 1 ? 8 : show ? 7 : 4); slowFor += dt; why = 'Slowed for the pass'; }
    else if (rt < alarmTill && !show) { r = Math.min(r, 6); why = 'Enemy changing course. Pick a formation, click it and send.'; }
    else if (etaT < 260 || (c && c.d < 25)) { r = Math.min(r, show ? 60 : 20); why = etaT < 260 ? 'Contact in '+mmss(etaT) : 'Slowed for contact'; }
    if (c && c.d > 25) slowFor = 0;
  }
  if (r) { frac += dt*r; const stop = performance.now()+35; while (frac >= 1) { sim.step(); frac -= 1; if (show && show.orders[show.k] && show.orders[show.k].t <= sim.t) { frac = 0; look(); hold(rt); break; } if (performance.now() > stop) { frac %= 1; break; } } }
  look(); readNews(); watchChanges(); watch(rt); replan(rt); if (auto) fit(1-Math.exp(-dt*4)); draw(rt);
  if (view.id !== flagId) { if (view.id > flagId) say('Flag transferred to the '+sim.groups[view.id].name.toLowerCase()+'.', 'sig'); flagId = view.id; }
  if (campaignSys) syncSysbar();
  if (rt-uiAt > 250) {
    uiAt = rt; etaT = contact(); ui();
    const lv = sim.ai[1] ? LEVEL(sim.ai[1].skill) : 0; if (sim.ai[1] && sim.ai[1].learns && lv > told && !show) { told = lv; say(['','The enemy has stopped charging straight in.','The enemy is massing and feinting now.','The enemy has your measure. Break your habits.'][lv], 'sig'); } $('clock').textContent = hms(view.t);
    const dl = !over && sim.disengageLeft ? sim.disengageLeft() : null;   // the break-off countdown, shown by the clock while the enemy is out of reach (Step 0.5)
    const oc = $('offclk'); if (oc) { oc.hidden = dl == null; if (dl != null) oc.textContent = '\u23f3 breaking off ' + mmss(dl); }
    $('eta').textContent = rate === 0 && !over ? (show && show.cur ? 'Replay: an order is about to go out.' : held ? 'Paused while you plan.' : 'Paused. You can still give orders.') : why || (etaT < 1e5 ? 'Contact in about '+mmss(etaT) : '');
    const res = !over && sim.t ? sim.outcome(0) : null;
    if (res === 'won' && !show && sim.rules > 2) {   // the broken fleet gives up; the battle does not stop - the system is yours
      const left = s => seen.filter(p => p.g.side === s).reduce((n,p) => n+p.n, 0), all = s => sim.groups.filter(g => g.side === s).reduce((n,g) => n+g.ships.filter(sh => sh.joined <= sim.t && sh.left > sim.t).length, 0);
      let after = '';
      saveTape();
      if (sim.ai[1].learns) { const B = sim.ai[1], was = LEVEL(war.skill); war = {skill:Math.min(1, B.skill+.07), habit:B.habit*.7, seen:B.seen*.7, fought:war.fought+1}; keep(); adm = 4;
        const is = LEVEL(war.skill); after = ` <strong>${is > was ? 'Their admiral has gone from '+ADMIRALS[was][0].toLowerCase()+' to '+ADMIRALS[is][0].toLowerCase()+'.' : 'Their admiral is still '+ADMIRALS[is][0].toLowerCase()+(war.skill < 1 ? ', but learning.' : ', and knows your habits.')}</strong>`; }
      sim.rout(); advise(); rate = 0; ui();
      let sunk = 0, struck = 0, ran = 0;
      for (const g of sim.groups) if (g.side) { if (!sim.alive(g)) sunk++; else if (sim.t >= g.struck) struck++; else ran++; }
      $('ctitle').textContent = 'The enemy fleet is broken';
      $('cbody').innerHTML = `<p>${sunk} of their formations are destroyed${struck ? ', '+struck+' have struck their colours' : ''}${ran ? ', '+ran+' are running for the edge' : ''}. As far as you can see you have ${left(0)} of ${all(0)} ships left, they ${left(1)} of ${all(1)}. The battle took ${mmss(sim.t)}.${after}</p><p>Close this card and the system is yours to explore: orbit, slingshot, or chase down the runners. New starts a fresh battle from the bar.</p>`;
      $('card').classList.add('summary'); $('review').hidden = false; $('review').textContent = 'Back to the map'; $('card').hidden = false;
    } else if (res) {
      over = res;
      const left = s => seen.filter(p => p.g.side === s).reduce((n,p) => n+p.n, 0), all = s => sim.groups.filter(g => g.side === s).reduce((n,g) => n+g.ships.filter(sh => sh.joined <= sim.t && sh.left > sim.t).length, 0);
      let after = '';
      if (!show) saveTape();
      if (sim.ai[1].learns && !show) { const B = sim.ai[1], was = LEVEL(war.skill); war = {skill:Math.min(1, B.skill+(over === 'won' ? .07 : 0)), habit:B.habit*.7, seen:B.seen*.7, fought:war.fought+1}; keep(); adm = 4;
        const is = LEVEL(war.skill); after = ` <strong>${is > was ? 'Their admiral has gone from '+ADMIRALS[was][0].toLowerCase()+' to '+ADMIRALS[is][0].toLowerCase()+'.' : 'Their admiral is still '+ADMIRALS[is][0].toLowerCase()+(war.skill < 1 ? ', but learning.' : ', and knows your habits.')}</strong>`; }
      advise(); rate = 0; ui(); $('ctitle').textContent = over === 'won' ? 'The enemy fleet is broken' : over === 'draw' ? (sim.R.disengage ? 'The enemy is out of reach' : 'The fleets break off') : 'Your fleet is broken';
      $('cbody').innerHTML = `<p>${show && show.who ? 'That was Claude\'s battle, with' : show ? 'That was your last battle. You had' : 'You have'} ${left(0)} of ${all(0)} ships left. The enemy has ${left(1)} of ${all(1)}, as far as you can see. The battle took ${mmss(sim.t)}.${after}</p>`;
      $('review').hidden = false; $('review').textContent = 'Look at the map'; $('card').classList.add('summary'); $('card').hidden = false;
    }
  }
  requestAnimationFrame(frame);
}
const ro = new ResizeObserver(() => { const b = cv.getBoundingClientRect(); W = b.width; H = b.height; dpr = Math.min(2, devicePixelRatio||1); cv.width = W*dpr; cv.height = H*dpr; if (sim && auto) fit(1); });ro.observe(cv);
$('mine').hidden = !lastTape(); advise(); begin('solo'); $('review').hidden = false; $('review').textContent = 'Back to the map'; requestAnimationFrame(frame);   // boot: an idle sandbox sits behind the main menu, so no battle is waiting until the player picks a door
$('newton').onclick = () => $('newton').setAttribute('aria-pressed', $('newton').getAttribute('aria-pressed') !== 'true');
new ResizeObserver(([e]) => document.body.style.setProperty('--hh', e.target.offsetHeight+'px')).observe($('hdr'));
for (const [b,cls] of [['pl','openL'],['pr','openR']]) $(b).onclick = () => $(b).setAttribute('aria-pressed', document.body.classList.toggle(cls));
// The player's formations as they stand in the live sim: each surviving group with its alive ships and
// their post-battle condition. The campaign uses this to carry losses AND wear (hull, missiles, fuel)
// across a jump - a formation wiped out does not come back, and the survivors keep their damage.
function playerSurvivors() {   // each live player formation's surviving ships, with their post-battle condition (hull 0..1, missiles), and the formation's fuel 0..1
  if (!sim) return null;
  const maxf = sim.R.fuel || 1;
  return sim.groups.filter(g => !g.side).map(g => ({ name:g.name, fuel: Math.max(0, Math.min(1, g.fuel / maxf)),
    ships: g.ships.filter(s => s.joined <= sim.t && s.dead > sim.t).map(s => ({ cls:s.k, hull: Math.max(0, Math.min(1, s.hull / s.c.hull)), missiles: Math.max(0, Math.round(s.miss)) })) }));
}
window.game = {get sim(){return sim}, get seen(){return seen}, get myIds(){return myIds}, setRate, beginSystem, leaveSystem, assemble, playerSurvivors, orbitingGiant, get campaignSys(){return campaignSys}};
const sj = $('sysjump'); if (sj) sj.onclick = () => { if (campaignSys && campaignSys.near && campaignSys.onJump) campaignSys.onJump(campaignSys.near.id); };
const smb = $('sysmap'); if (smb) smb.onclick = () => {   // the map opens as a floating overlay ON the live system; it no longer leaves it
  if (campaignSys && window.StarMap && window.StarMap.openOver) window.StarMap.openOver();
  else if (campaignSys && campaignSys.onLeave) campaignSys.onLeave();
  else leaveSystem();
};
const rally = $('sysrally'); if (rally) rally.onclick = () => {   // gather the fleet at the picked gate (click one on the map), else the gate nearest the flagship; then Jump arms
  if (!campaignSys) return;
  const o = draft.order, chosen = o && o.type === 'point' && o.gate != null ? campaignSys.jumps.find(x => x.id === o.gate) : null;
  let tgt = chosen;
  if (!tgt) { const g = sim.flag(0) || sim.groups[0]; let bd = Infinity; for (const j of campaignSys.jumps) { const d = Math.hypot(j.x-g.x, j.y-g.y); if (d < bd) { bd = d; tgt = j; } } }
  if (tgt) { assemble(tgt.x, tgt.y); say('Rallying the fleet on the '+tgt.name+' jump point.', 'sig'); }
};
}
