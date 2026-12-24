#!/usr/bin/env node
// build-map.js -- Phase 1 of the campaign/star-map plan (docs/design/campaign-plan.md).
// Reads the three Spinward Marches tab files in data/ and writes data/map.json
// (for inspection) and data/map.js (window.LF_MAP = {...}, loaded by the game over
// file://, where fetch() of a local JSON is blocked). Columns are found by header
// name, never by position. The game never calls travellermap.com at runtime.
//
// Run from the project root:  node build-map.js
'use strict';
const fs = require('fs');
const path = require('path');

const DATA = path.join(__dirname, 'data');
const FILES = ['spinward-A.tab', 'spinward-B.tab', 'spinward-C.tab',
               'spinward-E.tab', 'spinward-F.tab', 'spinward-G.tab'];   // + rimward row for route depth
const JUMP = 2;                 // the fleet's jump reach in hexes (lanes are built to this)
const WANT_MIN = 40, WANT_MAX = 60;     // target system count after trimming
const ROUTE_MIN = 8, ROUTE_MAX = 12;    // target shortest-route length, in jumps
const ANCHOR_ENEMY = '0304';    // Chronor (spec's "Cronor"), Zhodani
const ANCHOR_HOME = '1910';     // Regina, Imperial
const NAVAL = new Set(['N', 'A', 'B', 'D', 'F', 'J', 'K', 'Y', 'Z']);

// ---- parse ----------------------------------------------------------------
function parseTab(text) {
  const lines = text.split(/\r?\n/).filter(l => l.length);
  const head = lines[0].split('\t');
  const col = name => head.indexOf(name);
  const iHex = col('Hex'), iName = col('Name'), iUWP = col('UWP'),
        iBases = col('Bases'), iPBG = col('PBG'), iAlleg = col('Allegiance'),
        iZone = col('Zone'), iStars = col('Stars'), iW = col('W');
  const EHEX = '0123456789ABCDEFGHJKLMNPQRSTUVWXYZ';            // Traveller extended hex (no I/O)
  const ehex = c => Math.max(0, EHEX.indexOf(String(c || '0').toUpperCase()));
  return lines.slice(1).map(l => {
    const f = l.split('\t');
    const hex = f[iHex], uwp = f[iUWP] || '', pbg = f[iPBG] || '', bases = f[iBases] || '';
    const alleg = f[iAlleg] || '';
    const starport = uwp[0] || 'X';
    const size = ehex(uwp[1]);                                // UWP: planetary diameter
    const atmo = ehex(uwp[2]);                                // UWP: atmosphere
    const hydro = ehex(uwp[3]);                               // UWP: hydrographics (surface water)
    const population = parseInt(uwp[4] || '0', 16) || 0;      // fifth char, hexadecimal
    const belts = parseInt(pbg[1] || '0', 10) || 0;          // PBG second digit
    const gasGiants = parseInt(pbg[2] || '0', 10) || 0;      // PBG third digit
    const stars = (f[iStars] || '').trim();                  // spectral classes, e.g. "G8 V M1 V" -> sets the habitable zone
    const worldCount = parseInt(f[iW] || '0', 10) || 0;      // W: total worlds in the system
    const zoneC = (f[iZone] || '').trim();
    const zone = zoneC === 'A' ? 'Amber' : zoneC === 'R' ? 'Red' : '';
    const navalBase = [...bases].some(c => NAVAL.has(c));
    const side = alleg.startsWith('Im') ? 'home' : alleg.startsWith('Zh') ? 'enemy' : 'neutral';
    const important = starport === 'A' || starport === 'B' || navalBase || population >= 9;
    const col2 = parseInt(hex.slice(0, 2), 10), row = parseInt(hex.slice(2, 4), 10);
    return { id: hex, name: f[iName], col: col2, row, cube: cube(col2, row),
             starport, uwp, size, atmo, hydro, population, belts, gasGiants,
             stars, worldCount, zone, navalBase, side, important };
  });
}

// ---- hex geometry (even columns sit half a hex lower) ---------------------
function cube(colNum, row) {
  const c = colNum - 1, x = c, z = row - (c - (c & 1)) / 2, y = -x - z;
  return [x, y, z];
}
function hexDist(a, b) {
  return Math.max(Math.abs(a.cube[0] - b.cube[0]), Math.abs(a.cube[1] - b.cube[1]), Math.abs(a.cube[2] - b.cube[2]));
}

// ---- graph helpers --------------------------------------------------------
function adjacency(ids, lanes) {
  const adj = new Map(ids.map(id => [id, []]));
  for (const L of lanes) { adj.get(L.a).push(L.b); adj.get(L.b).push(L.a); }
  return adj;
}
function components(ids, lanes) {
  const adj = adjacency(ids, lanes), seen = new Set(), comps = [];
  for (const id of ids) {
    if (seen.has(id)) continue;
    const q = [id], comp = []; seen.add(id);
    while (q.length) { const v = q.pop(); comp.push(v); for (const w of adj.get(v)) if (!seen.has(w)) { seen.add(w); q.push(w); } }
    comps.push(comp);
  }
  return comps;
}
function bfs(start, goal, ids, lanes, blocked = new Set()) {   // shortest path, node list inclusive; null if none
  if (blocked.has(start) || blocked.has(goal)) return null;
  const adj = adjacency(ids, lanes), prev = new Map([[start, null]]), q = [start];
  while (q.length) {
    const v = q.shift();
    if (v === goal) { const p = []; for (let x = v; x !== null; x = prev.get(x)) p.push(x); return p.reverse(); }
    for (const w of adj.get(v)) if (!prev.has(w) && !blocked.has(w)) { prev.set(w, v); q.push(w); }
  }
  return null;
}
function isCutVertex(id, ids, lanes) {   // removing id disconnects the (currently connected) graph?
  const rest = ids.filter(x => x !== id);
  if (!rest.length) return false;
  const laneRest = lanes.filter(L => L.a !== id && L.b !== id);
  return components(rest, laneRest).length > 1;
}
function distinctRoutes(start, goal, ids, lanes, k = 3) {   // up to k node-disjoint routes (endpoints shared)
  const routes = [], blocked = new Set();
  for (let i = 0; i < k; i++) {
    const p = bfs(start, goal, ids, lanes, blocked);
    if (!p) break;
    routes.push(p);
    for (const n of p) if (n !== start && n !== goal) blocked.add(n);
  }
  return routes;
}
function edgeDisjointRoutes(start, goal, ids, lanes, k = 3) {   // up to k routes sharing no lane
  let avail = lanes.slice(); const routes = [];
  for (let i = 0; i < k; i++) {
    const p = bfs(start, goal, ids, avail);
    if (!p) break;
    routes.push(p);
    for (let j = 0; j < p.length - 1; j++) {
      const a = p[j], b = p[j + 1], idx = avail.findIndex(L => (L.a === a && L.b === b) || (L.a === b && L.b === a));
      if (idx >= 0) avail.splice(idx, 1);
    }
  }
  return routes;
}
function forcedNodes(start, goal, ids, lanes) {   // endpoints of anchor-separating bridges: chokepoints every route must cross
  const f = new Set();
  for (const L of lanes) {
    const trial = lanes.filter(x => x !== L);
    if (!bfs(start, goal, ids, trial)) { f.add(L.a); f.add(L.b); }
  }
  return f;
}
function looseRoutes(start, goal, ids, lanes, k = 3) {   // routes that diverge everywhere except the forced chokepoints
  const forced = forcedNodes(start, goal, ids, lanes), routes = [], blocked = new Set();
  for (let i = 0; i < k; i++) {
    const p = bfs(start, goal, ids, lanes, blocked);
    if (!p) break;
    routes.push(p);
    for (const n of p) if (n !== start && n !== goal && !forced.has(n)) blocked.add(n);
  }
  return routes;
}

// ---- build ----------------------------------------------------------------
let worlds = [];
for (const fn of FILES) worlds = worlds.concat(parseTab(fs.readFileSync(path.join(DATA, fn), 'utf8')));
const byId = new Map(worlds.map(w => [w.id, w]));

// lanes: 1 hex always; 2 hex if either end important
let lanes = [];
for (let i = 0; i < worlds.length; i++) for (let j = i + 1; j < worlds.length; j++) {
  const a = worlds[i], b = worlds[j], d = hexDist(a, b);
  if (d < 1 || d > JUMP) continue;
  if (d === 1 || a.important || b.important) lanes.push({ a: a.id, b: b.id, d, long: false });
}

// join separate pieces with the shortest possible link, marked "long jump"
function joinComponents(ids, lanes) {
  let comps = components(ids, lanes), guard = 0;
  while (comps.length > 1 && guard++ < 50) {
    // connect component 0 to its nearest other-component world
    const inC0 = new Set(comps[0]);
    let best = null;
    for (const a of ids) for (const b of ids) {
      if (inC0.has(a) === inC0.has(b)) continue;
      const d = hexDist(byId.get(a), byId.get(b));
      if (!best || d < best.d) best = { a, b, d, long: true };
    }
    lanes.push(best);
    comps = components(ids, lanes);
  }
  return lanes;
}
let ids = worlds.map(w => w.id);
lanes = joinComponents(ids, lanes);

if (process.env.LF_DIAG) {   // ceiling check on the untrimmed geography
  console.log('--- untrimmed diagnosis ---');
  console.log(`worlds ${ids.length}, lanes ${lanes.length}`);
  const nd = distinctRoutes(ANCHOR_ENEMY, ANCHOR_HOME, ids, lanes, 6);
  const ed = edgeDisjointRoutes(ANCHOR_ENEMY, ANCHOR_HOME, ids, lanes, 6);
  console.log(`node-disjoint routes: ${nd.length}`);
  nd.forEach((p, i) => console.log(`  n${i + 1} (${p.length - 1}j): ${p.map(id => byId.get(id).name).join(' > ')}`));
  console.log(`edge-disjoint routes: ${ed.length}`);
  ed.forEach((p, i) => console.log(`  e${i + 1} (${p.length - 1}j): ${p.map(id => byId.get(id).name).join(' > ')}`));
  const nb = id => lanes.filter(L => L.a === id || L.b === id).map(L => (L.a === id ? L.b : L.a) + (L.long ? '(long)' : '/' + L.d));
  console.log(`Chronor(0304) neighbours: ${nb('0304').map(x => x).join(', ')}`);
  console.log(`Regina(1910) neighbours: ${nb('1910').join(', ')}`);
  // bridges on the Chronor->Regina min path
  const path1 = nd[0] || [];
  const bridgesOnPath = [];
  for (let i = 0; i < path1.length - 1; i++) {
    const a = path1[i], b = path1[i + 1], trial = lanes.filter(L => !((L.a === a && L.b === b) || (L.a === b && L.b === a)));
    if (!bfs(ANCHOR_ENEMY, ANCHOR_HOME, ids, trial)) bridgesOnPath.push(`${byId.get(a).name}-${byId.get(b).name}`);
  }
  console.log(`bridges on the route (cutting any one isolates Chronor from Regina): ${bridgesOnPath.join(', ') || 'none'}`);
  const lr = looseRoutes(ANCHOR_ENEMY, ANCHOR_HOME, ids, lanes, 4);
  console.log(`loose (substantially-different) routes: ${lr.length}`);
  lr.forEach((p, i) => console.log(`  L${i + 1} (${p.length - 1}j): ${p.map(id => byId.get(id).name).join(' > ')}`));
  process.exit(0);
}

// trim to WANT_MAX: drop unimportant, non-cut-vertex worlds, periphery (farthest from the
// Chronor->Regina corridor) first, protecting the anchors and the chokepoints and keeping
// some dead ends. Never removes a cut-vertex, so the map stays connected and the route survives.
function degree(id) { let n = 0; for (const L of lanes) if (L.a === id || L.b === id) n++; return n; }
function route() { return bfs(ANCHOR_ENEMY, ANCHOR_HOME, ids, lanes) || []; }
function corridorDist() {   // graph distance from every world to the nearest shortest-route node
  const adj = adjacency(ids, lanes), dist = new Map(), q = [];
  for (const id of route()) { dist.set(id, 0); q.push(id); }
  while (q.length) { const v = q.shift(); for (const w of adj.get(v)) if (!dist.has(w)) { dist.set(w, dist.get(v) + 1); q.push(w); } }
  return dist;
}
// No aggressive trim. The real Spinward Marches geography across these six subsectors is a
// corridor threaded with chokepoints, not a redundant mesh: almost every interior world is a
// cut-vertex, so trimming toward 40-60 either stalls or dismantles the direct corridor and
// bloats the route with detours. With randomized endpoints (campaign.md generalisation) a
// larger map is an asset, so we keep the full set. We only tidy away a few of the most
// peripheral unimportant dead ends if there are a great many, to reduce star-map clutter.
function tidyDeadEnds(maxDeadEnds = 16) {
  let guard = 0;
  while (guard++ < 200) {
    const leaves = ids.filter(id => degree(id) === 1 && !byId.get(id).important
      && id !== ANCHOR_ENEMY && id !== ANCHOR_HOME);
    if (leaves.length <= maxDeadEnds) break;
    const dist = corridorDist();
    leaves.sort((p, q) => (dist.get(q) || 99) - (dist.get(p) || 99));   // drop the farthest-flung first
    const drop = leaves[0];
    ids = ids.filter(x => x !== drop);
    lanes = lanes.filter(L => L.a !== drop && L.b !== drop);
  }
}
tidyDeadEnds();

// ---- report ---------------------------------------------------------------
const kept = ids.map(id => byId.get(id));
const deadEnds = ids.filter(id => degree(id) === 1);
const cuts = ids.filter(id => isCutVertex(id, ids, lanes));
const choke = [...forcedNodes(ANCHOR_ENEMY, ANCHOR_HOME, ids, lanes)];
const r = route();
const loose = looseRoutes(ANCHOR_ENEMY, ANCHOR_HOME, ids, lanes, 4);
const sides = kept.reduce((m, w) => (m[w.side] = (m[w.side] || 0) + 1, m), {});
const degHist = {}; for (const id of ids) { const d = degree(id); degHist[d] = (degHist[d] || 0) + 1; }

console.log(`systems kept:   ${ids.length}  (home ${sides.home || 0}, enemy ${sides.enemy || 0}, neutral ${sides.neutral || 0})`);
console.log(`lanes:          ${lanes.length}  (1-hex ${lanes.filter(L => L.d === 1 && !L.long).length}, 2-hex ${lanes.filter(L => L.d === 2 && !L.long).length}, long ${lanes.filter(L => L.long).length})`);
console.log(`components:     ${components(ids, lanes).length}  (1 = connected)`);
console.log(`degree spread:  ${Object.keys(degHist).sort((a, b) => a - b).map(d => d + ':' + degHist[d]).join('  ')}`);
console.log(`shortest route  ${byId.get(ANCHOR_ENEMY).name} -> ${byId.get(ANCHOR_HOME).name}: ${r.length ? (r.length - 1) + ' jumps  ' + r.map(id => byId.get(id).name).join(' -> ') : 'NONE'}`);
console.log(`routes that diverge (sharing only chokepoints): ${loose.length}`);
loose.forEach((p, i) => console.log(`  route ${i + 1}: ${p.length - 1} jumps  ${p.map(id => byId.get(id).name).join(' -> ')}`));
console.log(`chokepoints (every Chronor->Regina route crosses these): ${choke.map(id => byId.get(id).name).join(', ') || 'none'}`);
console.log(`dead ends:      ${deadEnds.length}  ${deadEnds.map(id => byId.get(id).name).join(', ')}`);
console.log(`cut vertices:   ${cuts.length}`);

// distance checks from the brief
const chk = (a, b, exp) => { const d = hexDist(byId.get(a) || mk(a), byId.get(b) || mk(b)); console.log(`  check ${a}->${b} = ${d} (expect ${exp}) ${d === exp ? 'OK' : 'FAIL'}`); };
function mk(hex) { return { cube: cube(parseInt(hex.slice(0, 2), 10), parseInt(hex.slice(2, 4), 10)) }; }
console.log('distance checks:');
chk('0103', '0202', 1); chk('0101', '0202', 2); chk('0304', '1910', 16);

// ---- write ----------------------------------------------------------------
const map = {
  sector: 'Spinward Marches', subsectors: ['A', 'B', 'C', 'E', 'F', 'G'],
  jumpHexes: JUMP, anchors: { enemy: ANCHOR_ENEMY, home: ANCHOR_HOME },
  chokepoints: choke,
  systems: kept.map(w => ({ id: w.id, name: w.name, col: w.col, row: w.row, cube: w.cube,
    starport: w.starport, uwp: w.uwp, size: w.size, atmo: w.atmo, hydro: w.hydro,
    population: w.population, belts: w.belts, gasGiants: w.gasGiants,
    stars: w.stars, worldCount: w.worldCount, zone: w.zone,
    navalBase: w.navalBase, side: w.side, important: w.important })),
  lanes: lanes.map(L => ({ a: L.a, b: L.b, d: L.d, long: L.long }))
};
fs.writeFileSync(path.join(DATA, 'map.json'), JSON.stringify(map, null, 2));
fs.writeFileSync(path.join(DATA, 'map.js'), 'window.LF_MAP = ' + JSON.stringify(map) + ';\n');
console.log(`\nwrote data/map.json and data/map.js (${map.systems.length} systems, ${map.lanes.length} lanes)`);
