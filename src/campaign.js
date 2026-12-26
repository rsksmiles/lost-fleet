{ // ---- star map view; reads window.LF_MAP, independent of the battle block ----
const $ = id => document.getElementById(id);
const MAP = window.LF_MAP;
const wrap = $('starmap'), cvs = $('skymap'), ctx = cvs.getContext('2d');
const cs = getComputedStyle(document.documentElement), cvar = (n, d) => (cs.getPropertyValue(n).trim() || d);
const C = { own: cvar('--own', '#7fd7ff'), foe: cvar('--foe', '#ff6a4d'), dim: cvar('--dim', '#7d95a8'),
            ink: cvar('--ink', '#cfe3ee'), line: cvar('--line', '#1d3648'), sig: cvar('--sig', '#ffe9a8'), bg: cvar('--bg', '#060a10') };
const sideCol = s => s === 'home' ? C.own : s === 'enemy' ? C.foe : C.dim;

const COLW = 44, ROWH = 38;
const systems = MAP ? MAP.systems : [];
const byId = new Map(systems.map(s => [s.id, s]));
const wx = s => s.col * COLW;
const wy = s => s.row * ROWH + (s.col % 2 === 0 ? ROWH / 2 : 0);

// adjacency + jumps-to-home, by breadth-first search over the lanes
const adj = new Map(systems.map(s => [s.id, []]));
if (MAP) for (const L of MAP.lanes) if (adj.has(L.a) && adj.has(L.b)) { adj.get(L.a).push(L.b); adj.get(L.b).push(L.a); }
const laneOf = new Map();
if (MAP) for (const L of MAP.lanes) { laneOf.set(L.a + '|' + L.b, L); laneOf.set(L.b + '|' + L.a, L); }
function jumpCost(a, b) { const L = laneOf.get(a + '|' + b); return !L ? 7 : L.long ? 10 : (L.d <= 1 ? 4 : 7); }   // days: 1 hex 4, 2 hex 7, long 10
function jumpsFrom(goal) {
  const d = new Map([[goal, 0]]), q = [goal];
  while (q.length) { const v = q.shift(); for (const w of adj.get(v) || []) if (!d.has(w)) { d.set(w, d.get(v) + 1); q.push(w); } }
  return d;
}
const toHome = MAP ? jumpsFrom(MAP.anchors.home) : new Map();

let cam = { x: 0, y: 0, s: 1 }, sel = null, W = 0, Hh = 0, dpr = 1, fitted = false, route = [], camp = null, reach = new Set(), goalDist = toHome;
const SX = X => (X - cam.x) * cam.s + W / 2, SY = Y => (Y - cam.y) * cam.s + Hh / 2;

function resize() { const b = wrap.getBoundingClientRect(); W = b.width; Hh = b.height; dpr = Math.min(2, devicePixelRatio || 1); cvs.width = W * dpr; cvs.height = Hh * dpr; }
function fit() {
  if (!systems.length) return;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const s of systems) { const X = wx(s), Y = wy(s); x0 = Math.min(x0, X); y0 = Math.min(y0, Y); x1 = Math.max(x1, X); y1 = Math.max(y1, Y); }
  cam.s = Math.min(W / (x1 - x0 + COLW * 2), Hh / (y1 - y0 + ROWH * 2)) * 0.96;
  cam.x = (x0 + x1) / 2; cam.y = (y0 + y1) / 2; fitted = true;
}
// map labels grow a little as you zoom in (capped so they never dominate), and carry a dark halo so they stay legible over the lanes
function mapSize(base) { return Math.max(base, Math.min(base + 5, base + cam.s * 0.8)); }
function haloText(t, x, y, color, size, weight) { ctx.font = `${weight || 600} ${size}px Saira,sans-serif`; ctx.textAlign = 'center'; ctx.lineWidth = Math.max(2.5, size / 4); ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(3,7,12,.92)'; ctx.strokeText(t, x, y); ctx.fillStyle = color; ctx.fillText(t, x, y); }
function draw() {
  if (!MAP) { ctx.clearRect(0, 0, cvs.width, cvs.height); ctx.fillStyle = C.ink; ctx.font = '16px Saira,sans-serif'; ctx.textAlign = 'center'; ctx.fillText('Star-map data not loaded (data/map.js).', cvs.width / 2, cvs.height / 2); return; }
  ctx.save(); ctx.scale(dpr, dpr); ctx.clearRect(0, 0, W, Hh); ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, Hh);
  // lanes
  ctx.lineWidth = 1.6;
  for (const L of MAP.lanes) {
    const a = byId.get(L.a), b = byId.get(L.b); if (!a || !b) continue;
    ctx.strokeStyle = L.long ? 'rgba(150,222,255,.36)' : 'rgba(152,180,200,.42)';
    ctx.setLineDash(L.long ? [5, 5] : []);
    ctx.beginPath(); ctx.moveTo(SX(wx(a)), SY(wy(a))); ctx.lineTo(SX(wx(b)), SY(wy(b))); ctx.stroke();
  }
  ctx.setLineDash([]);
  // route travelled (Phase 3+)
  if (route.length > 1) {
    ctx.strokeStyle = C.sig; ctx.lineWidth = 2; ctx.beginPath();
    route.forEach((id, i) => { const s = byId.get(id); if (!s) return; const X = SX(wx(s)), Y = SY(wy(s)); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); });
    ctx.stroke();
  }
  const icons = cam.s > 0.85, names = cam.s > 0.7;
  for (const s of systems) {
    const X = SX(wx(s)), Y = SY(wy(s)), col = sideCol(s.side), r = s.important ? 3.2 : 2.1;
    ctx.beginPath(); ctx.fillStyle = col; ctx.arc(X, Y, r, 0, 7); ctx.fill();
    if (s.important) { ctx.beginPath(); ctx.strokeStyle = col; ctx.globalAlpha = .45; ctx.arc(X, Y, r + 3, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
    if (icons) drawIcons(s, X, Y);
    if (names && (s.important || cam.s > 1.35)) { const fs = mapSize(11); ctx.globalAlpha = .96; haloText(s.name, X, Y + r + fs, C.ink, fs); ctx.globalAlpha = 1; }
  }
  if (camp) {
    const here = byId.get(camp.pos);
    if (here) { const hx = SX(wx(here)), hy = SY(wy(here));
      for (const nid of reach) { const n = byId.get(nid); if (!n) continue; const nx = SX(wx(n)), ny = SY(wy(n));
        ctx.strokeStyle = C.own; ctx.globalAlpha = .5; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(nx, ny); ctx.stroke();
        ctx.globalAlpha = .85; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(nx, ny, 6, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; } }
    const mark = (id, color, lab, r) => { const s = byId.get(id); if (!s) return; const X = SX(wx(s)), Y = SY(wy(s));
      ctx.beginPath(); ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.arc(X, Y, r, 0, 7); ctx.stroke();
      haloText(s.name + ' \u00b7 ' + lab, X, Y - r - 4, color, mapSize(11.5), 700); };
    mark(camp.goal, C.own, 'home', 9);
    if (camp.startId !== camp.pos) mark(camp.startId, C.foe, 'start', 7);
    if (here) { const hx = SX(wx(here)), hy = SY(wy(here));
      ctx.beginPath(); ctx.fillStyle = C.sig; ctx.arc(hx, hy, 4.5, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.strokeStyle = C.sig; ctx.lineWidth = 1.5; ctx.arc(hx, hy, 9, 0, 7); ctx.stroke();
      haloText('your fleet', hx, hy - 13, C.sig, mapSize(11.5), 700); }
  } else {
    for (const [key, color, lab] of [['enemy', C.foe, 'enemy home'], ['home', C.own, 'home']]) {
      const s = byId.get(MAP.anchors[key]); if (!s) continue; const X = SX(wx(s)), Y = SY(wy(s));
      ctx.beginPath(); ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.arc(X, Y, 8, 0, 7); ctx.stroke();
      haloText(s.name + ' \u00b7 ' + lab, X, Y - 12, color, mapSize(11.5), 700);
    }
  }
  if (sel) { const s = byId.get(sel); if (s) { const X = SX(wx(s)), Y = SY(wy(s)); ctx.beginPath(); ctx.strokeStyle = C.sig; ctx.lineWidth = 1.5; ctx.arc(X, Y, 10, 0, 7); ctx.stroke(); } }
  ctx.restore();
}
function drawIcons(s, X, Y) {
  ctx.lineWidth = 1; let ox = 5;
  if (s.starport === 'A' || s.starport === 'B') { ctx.fillStyle = C.ink; ctx.globalAlpha = .85; ctx.font = '8px Saira,sans-serif'; ctx.textAlign = 'left'; ctx.fillText(s.starport, X + ox, Y - 2); ctx.globalAlpha = 1; ox += 6; }
  if (s.navalBase) { ctx.strokeStyle = C.ink; ctx.globalAlpha = .7; ctx.beginPath(); ctx.moveTo(X + ox, Y + 2); ctx.lineTo(X + ox + 3, Y - 3); ctx.lineTo(X + ox + 6, Y + 2); ctx.closePath(); ctx.stroke(); ctx.globalAlpha = 1; ox += 8; }
  if (s.gasGiants > 0) { ctx.strokeStyle = C.dim; ctx.globalAlpha = .8; ctx.beginPath(); ctx.arc(X + ox + 2, Y - 6, 2.1, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.ellipse(X + ox + 2, Y - 6, 3.6, 1.2, 0, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
  if (s.belts > 0) { ctx.fillStyle = C.dim; ctx.globalAlpha = .8; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(X - 6 - i * 2.4, Y - 5, .8, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
}
function pick(mx, my) {
  let best = null, bd = 16 * 16;
  for (const s of systems) { const dx = SX(wx(s)) - mx, dy = SY(wy(s)) - my, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = s; } }
  return best;
}
function showInfo(s) {
  sel = s ? s.id : null; const box = $('sm-info');
  if (!s) { box.hidden = true; draw(); return; }
  const jg = goalDist.has(s.id) ? goalDist.get(s.id) : null;
  const goalName = (camp ? byId.get(camp.goal) : byId.get(MAP.anchors.home)).name;
  box.hidden = false; box.className = s.side;
  box.innerHTML = `<h3>${s.name}</h3><div class="id">${s.id} \u00b7 ${s.side}${s.important ? ' \u00b7 key system' : ''}</div>`
    + `<dl><dt>Starport</dt><dd>${s.starport}</dd><dt>Population</dt><dd>${s.population}</dd>`
    + `<dt>Gas giants</dt><dd>${s.gasGiants}</dd><dt>Belts</dt><dd>${s.belts}</dd>`
    + `<dt>Naval base</dt><dd>${s.navalBase ? 'yes' : 'no'}</dd></dl>`
    + (jg != null ? `<div class="goal">${jg === 0 ? 'This is ' + goalName : jg + ' jump' + (jg > 1 ? 's' : '') + ' to ' + goalName}</div>` : '')
    + (camp && reach.has(s.id) ? `<div class="reach">Adjacent to your fleet \u2014 on your jump routes</div>` : '');
  draw();
}
// ---- interaction ----
let drag = null;
cvs.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, moved: 0 }; cvs.setPointerCapture(e.pointerId); cvs.classList.add('drag'); });
cvs.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy); cam.x -= dx / cam.s; cam.y -= dy / cam.s; draw(); });
cvs.addEventListener('pointerup', e => { cvs.classList.remove('drag'); const moved = drag && drag.moved > 4; drag = null; if (!moved) { const b = cvs.getBoundingClientRect(); showInfo(pick(e.clientX - b.left, e.clientY - b.top)); } });
cvs.addEventListener('pointercancel', () => { drag = null; cvs.classList.remove('drag'); });
cvs.addEventListener('wheel', e => {
  e.preventDefault(); const b = cvs.getBoundingClientRect(), mx = e.clientX - b.left, my = e.clientY - b.top;
  const wxp = (mx - W / 2) / cam.s + cam.x, wyp = (my - Hh / 2) / cam.s + cam.y;
  cam.s = Math.max(0.2, Math.min(5, cam.s * Math.exp(-e.deltaY * 0.0012)));
  cam.x = wxp - (mx - W / 2) / cam.s; cam.y = wyp - (my - Hh / 2) / cam.s; draw();
}, { passive: false });
// ---- show / hide ----
function sub() { if (!MAP) return; const n = s => systems.filter(x => x.side === s).length; $('sm-sub').textContent = `${systems.length} systems \u00b7 ${n('home')} home \u00b7 ${n('enemy')} enemy \u00b7 ${n('neutral')} neutral`; }
function inSystem() { return !!(window.game && window.game.campaignSys); }   // a live system sits behind the map (overlay), vs. opened from the title card
function show() { $('sm-backdrop').classList.add('on'); wrap.classList.add('on'); wrap.setAttribute('aria-hidden', 'false');
  wrap.style.left = ''; wrap.style.top = ''; wrap.style.transform = '';   // re-centre the floating window on each open
  resize(); if (!fitted) fit(); sub(); hud(); draw(); }
function hide() { wrap.classList.remove('on'); wrap.setAttribute('aria-hidden', 'true'); $('sm-backdrop').classList.remove('on'); }
function openOver() { if (camp) openView(camp.pos); else show(); }   // overlay the map on the live system without leaving it
$('sm-close').onclick = hide;
$('sm-backdrop').onclick = hide;
(function() {   // drag the window by its title bar
  const bar = $('sm-top'); let d = null;
  bar.addEventListener('pointerdown', e => { if (e.target.closest('button')) return;
    const r = wrap.getBoundingClientRect(); wrap.style.transform = 'none'; wrap.style.left = r.left+'px'; wrap.style.top = r.top+'px';
    d = {x:e.clientX, y:e.clientY, l:r.left, t:r.top}; try { bar.setPointerCapture(e.pointerId); } catch {} e.preventDefault(); });
  bar.addEventListener('pointermove', e => { if (!d) return;
    const maxL = Math.max(8, innerWidth - wrap.offsetWidth - 8), maxT = Math.max(8, innerHeight - wrap.offsetHeight - 8);   // keep the whole window (and its buttons) on screen
    wrap.style.left = Math.max(8, Math.min(maxL, d.l + e.clientX - d.x)) + 'px';
    wrap.style.top  = Math.max(8, Math.min(maxT, d.t + e.clientY - d.y)) + 'px'; });
  bar.addEventListener('pointerup', () => { d = null; });
})();
$('sm-fit').onclick = () => { fit(); draw(); };
const tomap = $('tomap'); if (tomap) tomap.onclick = show;
window.addEventListener('keydown', e => { if (wrap.classList.contains('on') && e.key === 'Escape') { if (sel) showInfo(null); else hide(); } });
addEventListener('resize', () => { if (wrap.classList.contains('on')) { resize(); draw(); } });
$('sm-legend').innerHTML = '<b>Sides</b> &nbsp;<span style="color:' + C.own + '">\u25cf home</span> &nbsp;<span style="color:' + C.foe + '">\u25cf enemy</span> &nbsp;<span style="color:' + C.dim + '">\u25cf neutral</span><br><b>Icons</b> &nbsp;A/B starport &nbsp;\u25b3 naval base &nbsp;gas giant &nbsp;\u22ef belt &nbsp;&nbsp;<b>Lanes</b> solid = jump, dashed = long jump';

// ---------------- campaign state (separate from the battle sim) ----------------
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const CAMP_KEY = 'oldlight-campaign';
const MISSMAX = { BB: 5, CA: 4, DD: 2 };   // full missile load by class
const DAY = 86400;        // seconds (of light-travel time, the sim's unit) in one campaign day
let lastBankT = 0;        // the sim clock value already folded into camp.clock, so in-system time is banked once, not twice
// The roster is kept as named formations, so a formation wiped out in a system does not reappear
// after a jump. Each ship: {cls, hull 0..1, missiles, fuel}. FORM0 matches the sim's default three.
const FORM0 = [['Main body', 'BB BB CA CA CA DD DD DD DD DD'], ['Left wing', 'BB CA CA CA DD DD DD DD'], ['Right wing', 'BB CA CA CA DD DD DD DD']];
const FORM_Y = [0, -110, 110, -210, 210];
function ship0(cls) { return { cls, hull: 1, missiles: MISSMAX[cls] || 0, fuel: 1 }; }
function formations0() { return FORM0.map(([name, list]) => ({ name, ships: list.split(' ').map(ship0) })); }
function fleetShips(c) { return (c && c.formations ? c.formations : []).flatMap(f => f.ships); }
function ensureFormations(c) {   // migrate a v1 save (a flat c.fleet) into named formations, filling each by class
  if (!c || c.formations) return c;
  const pool = {}; for (const s of (c.fleet || [])) (pool[s.cls] || (pool[s.cls] = [])).push(s);
  const forms = FORM0.map(([name, list]) => { const ships = [];
    for (const cls of list.split(' ')) { const got = pool[cls] && pool[cls].shift(); if (got) ships.push(got); }
    return { name, ships }; });
  for (const cls in pool) for (const s of pool[cls]) forms[0].ships.push(s);   // anything left over rides with the main body
  c.formations = forms.filter(f => f.ships.length); delete c.fleet;
  return c;
}
function fleetSpec() {   // [name, y, classlist, wear-by-class, fuel] per surviving formation, so the sim spawns each ship at its carried-over condition
  if (!camp || !camp.formations) return null;
  return camp.formations.map((f, i) => {
    const wear = {}; for (const s of f.ships) (wear[s.cls] || (wear[s.cls] = [])).push({ h: s.hull != null ? s.hull : 1, m: s.missiles != null ? s.missiles : (MISSMAX[s.cls] || 0) });
    const fuel = f.ships.length ? f.ships.reduce((a, s) => a + (s.fuel != null ? s.fuel : 1), 0) / f.ships.length : 1;
    return [f.name, FORM_Y[i] != null ? FORM_Y[i] : i * 110, f.ships.map(s => s.cls).join(' '), wear, fuel];
  });
}
function fleetHull(c) { const f = fleetShips(c); return f.length ? Math.round(100 * f.reduce((a, s) => a + s.hull, 0) / f.length) : 0; }
// A single continuous campaign clock (camp.clock, seconds). camp.clock is the time banked up to the
// start of the current in-system session; the live time adds whatever the sim has run since, so the
// date advances while you manoeuvre and carries across systems and plays instead of resetting.
function curSim() { return (window.game && window.game.campaignSys && window.game.sim) ? window.game.sim : null; }
function unbanked() { const s = curSim(); return s ? Math.max(0, s.t - lastBankT) : 0; }   // in-system seconds not yet folded into camp.clock
function liveSecs() { return (camp ? (camp.clock || 0) : 0) + unbanked(); }
function bankTime() { const s = curSim(); if (camp && s) { camp.clock = (camp.clock || 0) + Math.max(0, s.t - lastBankT); lastBankT = s.t; } }   // fold the in-system time elapsed so far into the clock
function fmtDay(secs) { const d = Math.floor(secs / DAY), h = Math.floor((secs % DAY) / 3600); return 'Day ' + d + (h ? ', ' + h + 'h' : ''); }
function campReadout() { return camp ? fmtDay(liveSecs()) + ' \u00b7 Supplies ' + camp.supplies + '/8 \u00b7 Hull ' + fleetHull(camp) + '%' : ''; }
// Carry the just-fought system's result into the roster. The live sim is the truth for both who
// survived (losses stick: a formation reduced to nothing is gone for good) and in what condition
// (wear sticks: each survivor keeps its post-battle hull and missiles, the formation its fuel).
function reconcileFormations() {
  const surv = window.game && window.game.playerSurvivors && window.game.playerSurvivors();
  if (!camp || !camp.formations || !surv) return;
  const byName = new Map(surv.filter(f => f.ships.length).map(f => [f.name, f]));
  const mk = sg => ({ name: sg.name, ships: sg.ships.map(s => ({ cls: s.cls, hull: s.hull, missiles: s.missiles, fuel: sg.fuel != null ? sg.fuel : 1 })) });
  const next = [];
  for (const f of camp.formations) {
    const sg = byName.get(f.name); if (!sg) continue;   // this formation was wiped out: it does not return
    byName.delete(f.name); next.push(mk(sg));
  }
  for (const sg of byName.values()) next.push(mk(sg));   // a formation born from an in-system split: carry it in with its condition
  camp.formations = next;
}
function activitiesFor(sys) {   // the day-cost actions a system offers (campaign.md step 3; raiding an enemy port is a battle, deferred)
  const a = [];
  if (sys.gasGiants > 0) a.push({ id: 'skim', label: 'Skim fuel \u00b72d' });
  if (sys.belts > 0) a.push({ id: 'mine', label: 'Mine belt \u00b73d' });
  a.push({ id: 'repair', label: 'Field repairs \u00b74d' });
  if ((sys.starport === 'A' || sys.starport === 'B') && sys.side !== 'enemy') a.push({ id: 'port', label: 'Dock at port \u00b75d' });
  return a;
}
function applyActivity(id) {   // mutate the campaign fleet/supplies, spend the days, save; returns the sysbar note + readout
  if (!camp) return null;
  let note;
  if (id === 'skim') {
    if (window.game && window.game.orbitingGiant && !window.game.orbitingGiant()) return { note: 'Order a formation into orbit around a gas giant before skimming its fuel.', readout: campReadout() };
    camp.clock += 2*DAY; camp.supplies = Math.min(8, camp.supplies + 2); for (const s of fleetShips(camp)) s.fuel = 1; note = 'Skimmed a gas giant: fuel topped off, +2 supplies, 2 days.'; }
  else if (id === 'mine') { camp.clock += 3*DAY; camp.supplies = Math.min(8, camp.supplies + 1); note = 'Mined the belt: +1 supply, 3 days.'; }
  else if (id === 'repair') { camp.clock += 4*DAY; for (const s of fleetShips(camp)) if (s.hull < 0.70) s.hull = Math.min(0.70, s.hull + 0.15); note = 'Field repairs: +15% hull, up to 70%, 4 days.'; }
  else if (id === 'port') { camp.clock += 5*DAY; camp.supplies = 8; for (const s of fleetShips(camp)) { s.hull = 1; s.fuel = 1; s.missiles = MISSMAX[s.cls] || s.missiles; } note = 'Docked at port: full repair, missiles and supplies, 5 days.'; }
  else return null;
  bankTime(); save(); setCampaign(camp);   // fold in the time spent manoeuvring before this action, then persist
  return { note, readout: campReadout() };
}
function pickEndpoints(rng) {   // far-apart pair, either side, an 8-12 jump separation
  const homes = systems.filter(s => s.side === 'home' && (s.navalBase || s.starport === 'A' || s.starport === 'B'));
  const foes = systems.filter(s => s.side === 'enemy');
  for (let t = 0; t < 500; t++) {
    const h = homes[(rng() * homes.length) | 0]; if (!h) break;
    const d = jumpsFrom(h.id), c = foes.filter(e => { const k = d.get(e.id); return k != null && k >= 8 && k <= 12; });
    if (c.length) return { goal: h.id, start: c[(rng() * c.length) | 0].id };
  }
  return { goal: MAP.anchors.home, start: MAP.anchors.enemy };   // fallback: the named anchors (14 jumps)
}
function setCampaign(c) {
  camp = ensureFormations(c);
  if (camp && camp.clock == null) camp.clock = (camp.day || 0) * DAY;   // migrate an older save (whole-day counter) to the continuous clock
  if (c) { route = c.visited.slice(); goalDist = jumpsFrom(c.goal); reach = new Set(adj.get(c.pos) || []); }
  else { route = []; goalDist = toHome; reach = new Set(); }
  hud(); draw();
}
function newCampaign(seed) {
  if (!MAP) return;
  const s = (seed >>> 0) || ((Math.random() * 2 ** 32) >>> 0), rng = mulberry32(s), ep = pickEndpoints(rng);
  setCampaign({ version: 2, seed: s, clock: 0, supplies: 6, pos: ep.start, startId: ep.start, goal: ep.goal, visited: [ep.start], formations: formations0() });
  save(); openView(camp.pos);
}
function save() { if (!camp) return; const snap = { ...camp, clock: liveSecs() }; snap.day = Math.floor(snap.clock / DAY);   // persist the live clock (incl. time manoeuvring in the current system) without disturbing the in-memory baseline; keep a human-readable day in the file
  try { localStorage.setItem(CAMP_KEY, JSON.stringify(snap)); } catch {} refreshButtons(); }
function loadSaved() { try { const j = localStorage.getItem(CAMP_KEY); return j ? JSON.parse(j) : null; } catch { return null; } }
function resume() { const c = loadSaved(); if (c && byId.has(c.pos)) { setCampaign(c); openView(c.pos); } }
function openView(centerId) { show(); const s = centerId && byId.get(centerId); if (s) { cam.x = wx(s); cam.y = wy(s); cam.s = Math.max(cam.s, 1.25); } draw(); }
function exportCampaign() {
  if (!camp) return;
  const snap = { ...camp, clock: liveSecs() }; snap.day = Math.floor(snap.clock / DAY);
  const a = document.createElement('a'), url = URL.createObjectURL(new Blob([JSON.stringify(snap, null, 2)], { type: 'application/json' }));
  a.href = url; a.download = 'lost-fleet-campaign-day' + snap.day + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 3000);
}
function importCampaign(file) {
  const r = new FileReader();
  r.onload = () => { try { const c = JSON.parse(r.result); if (c && c.pos && c.goal && byId.has(c.pos)) { setCampaign(c); save(); openView(c.pos); } else alert('Not a valid campaign file.'); } catch { alert('Could not read that file.'); } };
  r.readAsText(file);
}
function refreshButtons() { const rb = $('resumecamp'); if (rb) rb.hidden = !loadSaved(); const ex = $('sm-export'); if (ex) ex.hidden = !camp; }
function hud() {
  const box = $('sm-hud'), en = $('sm-enter');
  if (en) { en.hidden = !camp; en.textContent = inSystem() ? 'Back to system' : 'Enter system'; }   // already in it: the button returns, it does not re-enter
  if (!box) return;
  if (!camp) { box.hidden = true; return; }
  box.hidden = false;
  const here = byId.get(camp.pos), goal = byId.get(camp.goal), jg = goalDist.get(camp.pos);
  if (en) en.hidden = !!camp.won;
  box.innerHTML = `<h3>Campaign</h3><dl>`
    + `<dt>Day</dt><dd>${fmtDay(liveSecs()).replace('Day ', '')}</dd><dt>Supplies</dt><dd>${camp.supplies}/8</dd>`
    + `<dt>System</dt><dd>${here ? here.name : camp.pos}</dd><dt>Home</dt><dd>${goal ? goal.name : camp.goal}</dd>`
    + `<dt>Jumps home</dt><dd>${jg == null ? '\u2013' : jg}</dd><dt>Fleet</dt><dd>${fleetShips(camp).length} ships, ${camp.formations.length} formation${camp.formations.length === 1 ? '' : 's'}</dd></dl>`
    + (camp.won
      ? `<div class="hint" style="color:var(--sig)">\u2605 Home. Your fleet reached ${goal ? goal.name : camp.goal} in ${Math.floor(liveSecs() / DAY)} days, ${camp.visited.length - 1} jumps. Start a new campaign to play again.</div>`
      : `<div class="hint">Enter the system, fly to a jump point, and jump along a lit lane toward home.</div>`);
}
// wiring
const nbtn = $('newcamp'); if (nbtn) nbtn.onclick = () => newCampaign();
const rbtn = $('resumecamp'); if (rbtn) rbtn.onclick = resume;
$('sm-export').onclick = exportCampaign;
$('sm-import').onclick = () => $('sm-file').click();
$('sm-file').onchange = e => { if (e.target.files[0]) importCampaign(e.target.files[0]); e.target.value = ''; };
// ---- entering a system / jumping ----
function enterSystem(id, note) {
  id = id || (camp && camp.pos); if (!id || !camp || !window.game || !window.game.beginSystem) return;
  const here = byId.get(id); if (!here) return;
  const neighbours = (adj.get(id) || []).map(nid => { const nb = byId.get(nid);
    return { id: nid, name: nb.name, angle: Math.atan2(wy(nb) - wy(here), wx(nb) - wx(here)) }; });
  const entryId = (camp.entryLane && neighbours.some(n => n.id === camp.entryLane)) ? camp.entryLane : null;
  window.game.beginSystem({ systemId: id, name: here.name, sys: here, neighbours, entryId, goalId: camp.goal, note,
    fleet: fleetSpec(),                             // spawn only the formations that are still alive
    activities: activitiesFor(here), readout: campReadout(), getReadout: () => campReadout(), onActivity: applyActivity,
    onJump: dest => jumpTo(dest), onLeave: backToMap });
  lastBankT = 0;                                     // a fresh in-system session starts at sim time 0; nothing banked yet
}
function backToMap() { reconcileFormations(); bankTime(); if (window.game && window.game.leaveSystem) window.game.leaveSystem(); save(); setCampaign(camp); openView(camp.pos); }
// Leave a live campaign system for the main menu (the bar's Menu button): carry losses/wear into the roster,
// bank the time, tear the system down and save — so the campaign is preserved and resumable, untouched by any
// single battle started from the menu. Does not open the star map (the menu card takes over).
function leaveToMenu() { if (camp) { reconcileFormations(); bankTime(); if (window.game && window.game.leaveSystem) window.game.leaveSystem(); save(); } hide(); }
// Phase 5 — jump out of the current system to a lane neighbour
function jumpTo(dest) {
  if (!camp || !(adj.get(camp.pos) || []).includes(dest)) { backToMap(); return; }
  reconcileFormations();                            // carry this system's losses into the roster before leaving it
  const from = camp.pos, days = jumpCost(from, dest), name = byId.get(dest).name;
  let note;
  if (camp.supplies > 0) { camp.supplies--; note = 'Jumped to ' + name + '. ' + days + ' days. Supplies ' + camp.supplies + '/8.'; }
  else { for (const s of fleetShips(camp)) s.hull = Math.max(0, s.hull - 0.1); note = 'Jumped to ' + name + ' on empty tanks: ' + days + ' days, every ship -10% hull.'; }   // hull is a 0..1 fraction
  bankTime(); camp.clock += days * DAY; camp.entryLane = from; camp.pos = dest;   // fold in the time spent in the system just left, then add the jump's days
  if (!camp.visited.includes(dest)) camp.visited.push(dest);
  if (dest === camp.goal) camp.won = true;            // reached home - end the run (win/replay polish is Step 7)
  save(); setCampaign(camp);                          // hud() (inside) now sees camp.won; the map shows the fleet at the new system
  if (camp.won) { if (window.game && window.game.leaveSystem) window.game.leaveSystem(); openView(dest); showInfo(byId.get(dest)); return; }
  enterSystem(dest, note);                            // continuous traversal: drop straight into the new system at the entry gate
}
const eb = $('sm-enter'); if (eb) eb.onclick = () => { if (inSystem()) hide(); else enterSystem(); };   // return to the live system, or enter it from the title card
// Persist the campaign (save() writes the live clock, so in-system manoeuvring time is kept) when the
// page is closed or reloaded mid-play - pagehide as well as beforeunload, since beforeunload can be skipped.
const autosave = () => { if (camp) save(); };
addEventListener('beforeunload', autosave); addEventListener('pagehide', autosave);
refreshButtons();

window.StarMap = { show, hide, openOver, draw, setRoute: ids => { route = ids || []; draw(); }, select: id => showInfo(byId.get(id)), MAP, toHome };
window.Campaign = { create: newCampaign, resume, load: loadSaved, save, export: exportCampaign, enter: enterSystem, leaveToMenu, get state() { return camp; }, setCampaign };
}
