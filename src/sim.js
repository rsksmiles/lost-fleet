// Portable sine, cosine, arctangent and hypotenuse (after Sun's fdlibm). Browsers round these
// differently in the last digit, which would send a recorded battle down another path.
const det = (() => {
  const b = new DataView(new ArrayBuffer(8)), hi = x => { b.setFloat64(0,x); return b.getInt32(0); }, lo = x => { b.setFloat64(0,x); return b.getUint32(4); };
  const words = (h,l) => { b.setInt32(0,h); b.setUint32(4,l); return b.getFloat64(0); };
  const P1 = 1.57079632673412561417e+00, T1 = 6.07710050650619224932e-11, P2 = 6.07710050630396597660e-11, T2 = 2.02226624879595063154e-21, IP = 6.36619772367581382433e-01;
  function ksin(x, y, iy) { const z = x*x, v = z*x, r = 8.33333333332248946124e-03+z*(-1.98412698298579493134e-04+z*(2.75573137070700676789e-06+z*(-2.50507602534068634195e-08+z*1.58969099521155010221e-10)));
    if (Math.abs(x) < 7.450580596923828e-9) return x;
    return iy ? x-((z*(.5*y-v*r)-y)-v*-1.66666666666666324348e-01) : x+v*(-1.66666666666666324348e-01+z*r); }
  function kcos(x, y) { const ix = hi(x)&0x7fffffff; if (ix < 0x3e400000) return 1;
    const z = x*x, r = z*(4.16666666666666019037e-02+z*(-1.38888888888741095749e-03+z*(2.48015872894767294178e-05+z*(-2.75573143513906633035e-07+z*(2.08757232129817482790e-09+z*-1.13596475577881948265e-11)))));
    if (ix < 0x3fd33333) return 1-(.5*z-(z*r-x*y));
    const q = ix > 0x3fe90000 ? .28125 : words(ix-0x00200000,0), i = .5*z-q; return (1-q)-(i-(z*r-x*y)); }
  function reduce(x) {             // x less a multiple of pi/2; fine for the small angles used here
    const h = hi(x), ix = h&0x7fffffff; let z, w, y0;
    if (ix < 0x4002d97c) {
      if (h > 0) { z = x-P1; if (ix !== 0x3ff921fb) w = T1; else { z -= P2; w = T2; } y0 = z-w; return [1, y0, (z-y0)-w]; }
      z = x+P1; if (ix !== 0x3ff921fb) w = T1; else { z += P2; w = T2; } y0 = z+w; return [-1, y0, (z-y0)+w];
    }
    const t = Math.abs(x), n = Math.trunc(t*IP+.5); let r = t-n*P1; w = n*T1; y0 = r-w;
    const e = ix>>20; if (e-((hi(y0)>>20)&0x7ff) > 16) { const s = r; w = n*P2; r = s-w; w = n*T2-((s-r)-w); y0 = r-w; }
    const y1 = (r-y0)-w; return h < 0 ? [-n,-y0,-y1] : [n,y0,y1];
  }
  const small = x => (hi(x)&0x7fffffff) <= 0x3fe921fb;
  const sin = x => { if (small(x)) return ksin(x,0,0); const [n,a,c] = reduce(x); switch (n&3) { case 0: return ksin(a,c,1); case 1: return kcos(a,c); case 2: return -ksin(a,c,1); default: return -kcos(a,c); } };
  const cos = x => { if (small(x)) return kcos(x,0); const [n,a,c] = reduce(x); switch (n&3) { case 0: return kcos(a,c); case 1: return -ksin(a,c,1); case 2: return -kcos(a,c); default: return ksin(a,c,1); } };
  const HI = [4.63647609000806093515e-01,7.85398163397448278999e-01,9.82793723247329054082e-01,1.57079632679489655800e+00], LO = [2.26987774529616870924e-17,3.06161699786838301793e-17,1.39033110312309984516e-17,6.12323399573676603587e-17];
  const AT = [3.33333333333329318027e-01,-1.99999999998764832476e-01,1.42857142725034663711e-01,-1.11111104054623557880e-01,9.09088713343650656196e-02,-7.69187620504482999495e-02,6.66107313738753120669e-02,-5.83357013379057348645e-02,4.97687799461593236017e-02,-3.65315727442169155270e-02,1.62858201153657823623e-02];
  function atan(x) {
    const h = hi(x), ix = h&0x7fffffff; let id = -1;
    if (ix >= 0x44100000) return h > 0 ? HI[3]+LO[3] : -HI[3]-LO[3];
    if (ix < 0x3fdc0000) { if (ix < 0x3e400000) return x; }
    else { x = Math.abs(x); if (ix < 0x3ff30000) { if (ix < 0x3fe60000) { id = 0; x = (2*x-1)/(2+x); } else { id = 1; x = (x-1)/(x+1); } } else if (ix < 0x40038000) { id = 2; x = (x-1.5)/(1+1.5*x); } else { id = 3; x = -1/x; } }
    const z = x*x, w = z*z, s1 = z*(AT[0]+w*(AT[2]+w*(AT[4]+w*(AT[6]+w*(AT[8]+w*AT[10]))))), s2 = w*(AT[1]+w*(AT[3]+w*(AT[5]+w*(AT[7]+w*AT[9]))));
    if (id < 0) return x-x*(s1+s2); const r = HI[id]-((x*(s1+s2)-LO[id])-x); return h < 0 ? -r : r;
  }
  function atan2(y, x) {
    const neg = x < 0 || Object.is(x,-0), low = y < 0 || Object.is(y,-0), PI = 3.1415926535897931160e+00, PL = 1.2246467991473531772e-16;
    if (y === 0) return neg ? (low ? -PI : PI) : y; if (x === 0) return low ? -PI/2 : PI/2;
    if (x === 1) return atan(y);
    const k = ((hi(y)&0x7fffffff)-(hi(x)&0x7fffffff))>>20; let z = k > 60 ? PI/2+.5*PL : neg && k < -60 ? 0 : atan(Math.abs(y/x));
    if (!neg) return low ? -z : z; return low ? (z-PL)-PI : PI-(z-PL);
  }
  function hypot(p, q) { p = Math.abs(p); q = Math.abs(q); const m = Math.max(p,q); if (m === 0) return 0; let s = 0, c = 0; for (const v of [p,q]) { const n = v/m, y = n*n-c, t = s+y; c = (t-s)-y; s = t; } return Math.sqrt(s)*m; }
  return {sin, cos, atan2, hypot};
})();
// Rule sets, so that recorded battles keep the rules they were fought under
const RULES = {
  1:{limit:.6, fall:4,   lance:[2,2], grape:15, nul:20, v0:.3, x0:1200, chase:.42, fuel:10, low:.3,  draw:9000,  a0:.2,  a1:.3,  ev:.36},
  2:{limit:.2, fall:2.5, lance:[5,3], grape:25, nul:40, v0:.3, x0:1200, chase:.42, fuel:10, low:.3,  draw:9000,  a0:.2,  a1:.3,  ev:.36},
  3:{limit:.2, fall:2.5, lance:[5,3], grape:25, nul:40, v0:.1, x0:800,  chase:.15, fuel:5,  low:.1,  draw:20000, a0:.13, a1:.1,  ev:.14}
};
// Rule set 4 (Step 0.5): the slow sea exactly as rule 3, but with the "out of reach" ending in place of the
// timer-based draw — the fight ends by disengagement only when the enemy is truly beyond reach (Sim.trackReach).
RULES[4] = {...RULES[3], disengage:true, offclock:1800};   // offclock: seconds the enemy must stay out of reach and not closing before the battle ends (tunable)
const wrap = a => det.atan2(det.sin(a), det.cos(a));

function slot(shape, i) {         // [forward, right] in light-seconds
  const k = Math.ceil(i/2), s = i%2 ? 1 : -1;
  if (shape === 'line')  return [0, s*k*1.1];
  if (shape === 'wedge') return [1.5-k*.8, s*k*.65];
  if (i === 0) return [0,0];
  if (i < 7) { const a = i*Math.PI/3; return [det.cos(a), det.sin(a)]; }
  const a = (i-7)*Math.PI/5+.3; return [1.9*det.cos(a), 1.9*det.sin(a)];
}

class Sim {
  // foe: {skill 0..1, learns, habit: net turns to starboard seen, seen: turns counted}
  constructor(scenario='even', seed=1, foe={skill:.65}, rules=2, fleet=null) {
    this.rules = rules; this.R = RULES[rules];
    this.t = 0; this.touch = 0; this.seed = seed>>>0; this.groups = []; this.missiles = []; this.mail = []; this.sent = [];
    this.fx = []; this.news = []; this.ids = 0;
    const main = 'BB BB CA CA CA DD DD DD DD DD', wing = 'BB CA CA CA DD DD DD DD';
    const hard = scenario === 'hard', solo = scenario === 'solo', demo = scenario === 'demo';   // solo: your fleet and the solar system, no enemy - a sandbox for orbits and slingshots. demo: your full fleet against a single enemy group - a quick skirmish for testing
    this.solo = solo;
    const y0 = (this.rnd()-.5)*700;
    // the player's formations: a custom roster (the campaign's surviving formations) if one is given, else the default three
    const mine = (solo && fleet && fleet.length) ? fleet : [['Main body',0,main],['Left wing',-110,wing],['Right wing',110,wing]];
    mine.forEach(([n,y,l,wear,fuel]) => { const g = this.add(0,n,-this.R.x0-(y?0:40),y,0,l); if (wear) this.applyWear(g,wear,fuel); });
    if (!solo) (demo ? [['Alpha',0,main]] : [['Alpha',0,main+(hard?' BB CA DD DD':'')],['Bravo',-110,wing+(hard?' CA DD DD':'')],['Charlie',110,wing+(hard?' CA DD DD':'')]])
      .forEach(([n,y,l]) => this.add(1,n,this.R.x0+(y?0:40),y0+y,Math.PI,l));
    this.value0 = [0,1].map(s => this.sum(s, () => this.t));
    this.ai = [null, solo ? null : {next:30, last:{}, near:{}, habit:0, seen:0, first:foe.skill, ...foe}];
    this.orbitMul = 1;   // settings dial: scales the speed a formation holds in orbit (1 = the natural circular speed)
    this.orbitDir = -1;  // orbit sense: -1 is counter-clockwise on screen. Planets run clockwise about the Sun, so a retrograde loop keeps the world path clean; the other way cusps into a figure-8 when the orbit speed is near the planet's own
    this.bodies = this.rules > 2 ? this.mkBodies() : [];
    this.routed = -1e9; this.live = true;   // the broken fleet (rule set 3); forecast clones are not live
    this.offSince = -1;   // Step 0.5: sim time the enemy went out of reach (break-off clock), or -1 while in reach
  }
  rnd() { let a = this.seed = (this.seed+0x6D2B79F5)|0; a = Math.imul(a^a>>>15, 1|a); a = a+Math.imul(a^a>>>7, 61|a)^a; return ((a^a>>>14)>>>0)/4294967296; }
  add(side,name,x,y,h,list) {
    const g = {id:this.groups.length, side, name, x, y, h, v:this.R.v0, vx:this.R.v0*det.cos(h), vy:this.R.v0*det.sin(h), f:h, burn:false, face:h, fuel:this.R.fuel, order:{type:'course',h}, speed:this.R.v0, pass:0, commit:false, match:this.rules > 1, slow:false, sling:-1e9, queue:null,
      ext:false, extAt:-1e4, struck:1e12, flee:false, shapes:[{t:-1e9,s:'globe'}], hist:[]};
    g.ships = list.split(' ').sort((a,b) => CLASSES[b].val-CLASSES[a].val).map((k,i) => ({id:++this.ids, g, k, c:CLASSES[k], slot:i,
      hull:CLASSES[k].hull, sh:FACING.map(f => f*CLASSES[k].sh), joined:-1e9, left:Infinity, dead:Infinity, miss:CLASSES[k].miss, grape:5, cl:0, cg:0, cn:0, cm:0}));
    this.groups.push(g); this.record(g); return g;
  }
  // Apply a formation's carried-over condition (the campaign's roster -> its freshly spawned ships):
  // per class, the next queued {h: hull fraction, m: missiles} onto each ship, and the formation's
  // fuel fraction onto the group. Rewrites the t=0 snapshot so the staff's first picture is truthful.
  applyWear(g, w, fuel) {
    const q = {}; for (const k in w) q[k] = w[k].slice();
    for (const s of g.ships) { const d = q[s.k] && q[s.k].shift(); if (!d) continue;
      s.hull = Math.max(.5, Math.min(s.c.hull, d.h * s.c.hull));
      s.miss = Math.max(0, Math.min(s.c.miss, Math.round(d.m))); }
    if (fuel != null) g.fuel = Math.max(0, Math.min(this.R.fuel, fuel * this.R.fuel));
    g.hist.pop(); this.record(g);
  }
  // The heavenly bodies (rule set 3): the Sun, the eight planets and their major moons,
  // on circular orbits. Distances and radii are compressed to a playable layout, not to
  // scale; the ordering (Mercury out to Neptune, moons about their planet) is real.
  // Positions are never integrated - bodyAt computes them from time, so any moment is exact.
  mkBodies() {
    const sun = {name:'Sun', gm:.25, r:14, x0:0, y0:-400, p:null, orb:0, w:0, a:0};
    const out = [sun];
    const mk = (name, gm, r, p, orb) => { const b = {name, gm, r, p, orb, w:Math.sqrt(p.gm/(orb*orb*orb)), a:0};
      for (let k=0; k<24; k++) { b.a = this.rnd()*Math.PI*2; const q = this.bodyAt(b, 0);
        if (this.groups.every(g => det.hypot(g.x-q.x, g.y-q.y) >= 60)) break; }   // no body starts on top of a fleet
      out.push(b); return b; };
    const earth   = (mk('Mercury', .004, 2.2, sun, 150),
                     mk('Venus',   .03,  4.0, sun, 260),
                     mk('Earth',   .035, 4.2, sun, 380));
    const mars    = mk('Mars',     .012, 3.0, sun, 520);
    const jupiter = mk('Jupiter',  .09,  12,  sun, 760);
    const saturn  = mk('Saturn',   .07,  10,  sun, 1120);
    const uranus  = mk('Uranus',   .045, 7,   sun, 1550);
    const neptune = mk('Neptune',  .05,  7,   sun, 2000);
    mk('Moon',     .0008,  1.2, earth,   22);                      // Luna
    mk('Phobos',   .00005, .5,  mars,    10);  mk('Deimos', .00003, .45, mars, 16);
    mk('Io',       .0004,  .9,  jupiter, 20);  mk('Europa', .0003,  .8,  jupiter, 28);
    mk('Ganymede', .0006,  1.1, jupiter, 38);  mk('Callisto', .0005, 1.0, jupiter, 50);
    mk('Titan',    .0005,  1.1, saturn,  42);  mk('Rhea',   .0001,  .6,  saturn, 26);
    mk('Iapetus',  .0001,  .6,  saturn,  62);
    mk('Titania',  .0002,  .7,  uranus,  22);  mk('Oberon', .0002,  .7,  uranus, 32);
    mk('Triton',   .0004,  .9,  neptune, 24);
    return out;
  }
  // Build ONE campaign system's bodies from its Traveller data, deterministically from the
  // system id, in the exact {name,gm,r,p,orb,w,a} shape mkBodies makes - so bodyAt, pull,
  // coastAll and the orbit/slingshot orders all work unchanged. The inhabited main world sits
  // in the star's habitable ("goldilocks") zone, which is set by the real spectral class; gas
  // giants lie beyond the frost line; filler worlds fill the system out to its world count; and
  // the jump-gate annulus (SYS_R +- stagger, 580..760 ls) is kept clear of every orbit so a
  // gate never collides with a planet. Textures are chosen by world TYPE (b.tex), not by name.
  // Pure function of the system data: it seeds its own RNG from the id and never touches this.rnd.
  buildSystem(sys) {
    sys = sys || {};
    let seed = (() => { let h = 2166136261; const s = String(sys.id || sys.name || 'X');
      for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; })();
    const rnd = () => { let a = seed = (seed + 0x6D2B79F5) | 0; a = Math.imul(a ^ a >>> 15, 1 | a); a = a + Math.imul(a ^ a >>> 7, 61 | a) ^ a; return ((a ^ a >>> 14) >>> 0) / 4294967296; };
    const span = (lo, hi) => lo + rnd() * (hi - lo);
    const EHEX = '0123456789ABCDEFGHJKLMNPQRSTUVWXYZ', ehex = c => Math.max(0, EHEX.indexOf(String(c == null ? '0' : c).toUpperCase()));
    const uwp = sys.uwp || '';
    const size  = sys.size  != null ? sys.size  : ehex(uwp[1]);
    const atmo  = sys.atmo  != null ? sys.atmo  : ehex(uwp[2]);
    const hydro = sys.hydro != null ? sys.hydro : ehex(uwp[3]);

    // --- the star and its habitable zone, from the real spectral class --------------------
    const star = (sys.stars || 'G2 V').trim();
    const cls = (star.match(/[OBAFGKM]/i) || ['G'])[0].toUpperCase();
    const subM = star.match(/[OBAFGKM]\s*(\d)/i), sub = subM ? +subM[1] : 5;    // 0 hot .. 9 cool within the class
    const HZ0 = { O: 520, B: 520, A: 510, F: 460, G: 380, K: 300, M: 235 };
    let hz = (HZ0[cls] != null ? HZ0[cls] : 380) + (4.5 - sub) * (cls === 'M' ? 6 : 10);
    if (/\b(?:III|II|Ib|Ia|IV)\b/.test(star)) hz *= 1.22;                       // sub-giants and giants: wider zone
    hz = Math.max(210, Math.min(540, hz));                                      // never reaches the gate annulus (inner edge 580)
    const sunR = { O: 18, B: 18, A: 16, F: 15, G: 14, K: 12, M: 11 }[cls] || 14;
    const sun = { name: 'Sun', gm: .25, r: sunR, x0: 0, y0: -400, p: null, orb: 0, w: 0, a: 0, tex: 'Sun', type: 'star', starClass: cls + sub, hz };
    const out = [sun];
    const mk = o => { const b = { name: o.name || null, gm: o.gm, r: o.r, tex: o.tex, type: o.type,
      p: o.p || sun, orb: o.orb, a: rnd() * Math.PI * 2 };
      b.w = Math.sqrt(b.p.gm / (b.orb * b.orb * b.orb)); out.push(b); return b; };

    // world type (texture + label) from atmosphere, water and how warm the orbit is
    const classify = (orb, at, hy, sz) => { const warm = orb / hz;
      if (warm > 1.6)  return hy >= 1 ? ['Pluto', 'ice']   : ['Moon', 'ice'];     // cold outer
      if (warm < 0.55) return at >= 8 ? ['Venus', 'hot']   : ['Mercury', 'hot'];  // scorched inner
      if (at >= 10)    return ['Venus', 'hot'];                                     // exotic/corrosive air
      if (at >= 4 && at <= 9 && hy >= 1 && sz >= 4) return ['Earth', 'garden'];     // breathable, watered: a garden world
      if (hy >= 8)     return ['Earth', 'ocean'];
      if (hy <= 1)     return ['Mars', 'desert'];
      return ['Mars', 'temperate']; };

    // --- the main (inhabited) world, placed in the goldilocks zone ------------------------
    const [mtex, mtype] = classify(hz, atmo, hydro, Math.max(size, 4));
    mk({ orb: hz * span(.96, 1.04), name: sys.name, tex: mtex, type: mtype,
      r: Math.max(2.4, 1.8 + size * .34), gm: Math.max(.004, .003 + size * .0052) }).main = true;

    // --- gas giants, beyond the frost line, each with a few moons -------------------------
    const GI = [['Jupiter', 12, .09], ['Saturn', 10, .07], ['Uranus', 7, .045], ['Neptune', 7, .05]];
    const GOR = [860, 1180, 1520, 1950], MOR = [18, 26, 36, 50];
    const ng = Math.min(sys.gasGiants || 0, 4);
    for (let i = 0; i < ng; i++) { const [gt, gr, ggm] = GI[i];
      const g = mk({ orb: GOR[i] * span(.96, 1.05), gm: ggm, r: gr, tex: gt, type: 'giant' });
      const nm = 1 + Math.floor(rnd() * (i < 2 ? 4 : 2));
      for (let k = 0; k < nm; k++) mk({ p: g, orb: MOR[k] * span(.9, 1.1), gm: span(.0001, .0006), r: span(.5, 1.1), tex: 'Moon', type: 'moon' });
    }

    // --- filler worlds up to the system's world count, clear of the gate annulus ---------
    let others = Math.min(6, Math.max(0, (sys.worldCount || 0) - 1 - (sys.belts || 0) - ng));
    const innerLo = 150, innerHi = Math.max(170, hz - 70), outerBase = ng ? GOR[ng - 1] + 260 : 900;
    const inN = Math.round(others * span(.3, .7)), outN = others - inN;
    for (let i = 0; i < inN; i++) { const orb = span(innerLo, innerHi), sz = Math.floor(rnd() * 6);
      const [tx, ty] = classify(orb, Math.floor(rnd() * 4), Math.floor(rnd() * 3), sz);
      mk({ orb, gm: .002 + sz * .004, r: 1.6 + sz * .24, tex: tx, type: ty }); }
    for (let i = 0; i < outN; i++) { const orb = outerBase + i * span(220, 360), sz = Math.floor(rnd() * 6);
      const [tx, ty] = classify(orb, 0, Math.floor(rnd() * 3), sz);
      mk({ orb, gm: .002 + sz * .004, r: 1.6 + sz * .22, tex: tx, type: ty }); }

    // --- names: planets numbered outward (the main world keeps the system's name) ---------
    const rom = n => { let s = ''; for (const [r, v] of [['X', 10], ['IX', 9], ['V', 5], ['IV', 4], ['I', 1]]) while (n >= v) { s += r; n -= v; } return s; };
    const planets = out.filter(b => b.p === sun && b !== sun).sort((a, b) => a.orb - b.orb);
    planets.forEach((b, i) => { if (!b.name) b.name = sys.name + ' ' + rom(i + 1); });
    for (const b of out) if (b.type === 'moon' && !b.name) { const sib = out.filter(m => m.p === b.p); b.name = b.p.name + ' ' + String.fromCharCode(97 + sib.indexOf(b)); }
    return out;
  }
  bodyAt(b, t) {   // true position and velocity at time t; orbits run anticlockwise
    if (!b.p) return {x:b.x0, y:b.y0, vx:0, vy:0};
    const q = this.bodyAt(b.p, t), a = b.a + b.w*t, c = det.cos(a), s = det.sin(a);
    return {x: q.x+b.orb*c, y: q.y+b.orb*s, vx: q.vx-b.orb*b.w*s, vy: q.vy+b.orb*b.w*c};
  }
  pull(g) {   // gravity of the bodies, added to velocity; it costs no fuel (rule set 3)
    if (!this.bodies || !this.bodies.length) return;
    for (const b of this.bodies) { const o = this.bodyAt(b, this.t), dx = o.x-g.x, dy = o.y-g.y, d = det.hypot(dx,dy);
      const a = b.gm/(d*d*d); g.vx += dx*a; g.vy += dy*a; }   // gm/d^2 along the line to the body
    g.v = det.hypot(g.vx,g.vy); g.h = det.atan2(g.vy,g.vx);
  }
  wreck(g, b) {   // a formation whose centre enters a body is gone
    let n = 0;
    for (const s of g.ships) if (s.joined <= this.t && s.dead > this.t) { s.dead = this.t; n++; }
    if (n) this.report(g.side, 'wreck', g, {body:b.name, n});
  }
  // Where last-seen states drift under gravity with engines off. Every state is flown
  // in one pass with the body positions shared, so the whole guess costs one walk of
  // the sky; the paths are sampled every 10 s and reused wherever it is needed.
  coastAll(sts, until) {
    if (!this.bodies || !this.bodies.length) return sts.map(() => null);
    const memo = new Map(), nb = this.bodies.length;
    const bx = new Float64Array(nb), by = new Float64Array(nb);
    return sts.map(s0 => {
      const pts = [[s0.t, s0.x, s0.y]]; let x = s0.x, y = s0.y, vx = s0.vx, vy = s0.vy, k = 0;
      for (let t = Math.ceil(s0.t); t < until; t += 2, k++) {   // 2 s steps: guess work, not navigation
        for (let j = 0; j < nb; j++) { const key = j*1e6+t; let p = memo.get(key);
          if (!p) { const o = this.bodyAt(this.bodies[j], t); p = memo.set(key, [o.x, o.y]).get(key); }
          const dx = p[0]-x, dy = p[1]-y, d = det.hypot(dx,dy), a = this.bodies[j].gm/(d*d*d)*2;   // 2 s of acceleration
          vx += dx*a; vy += dy*a; }
        x += vx*2; y += vy*2;
        if (k % 5 === 4) pts.push([t+2, x, y]);
      }
      pts.push([until, x, y]); return pts;
    });
  }
  coastAt(P, t) {   // interpolate a coast path at time t, clamped at both ends
    const L = P.length-1;
    if (t <= P[0][0]) return {x:P[0][1], y:P[0][2]};
    if (t >= P[L][0]) return {x:P[L][1], y:P[L][2]};
    let i = Math.floor((t-P[0][0])/10); if (i >= L) i = L-1;
    while (i > 0 && P[i][0] > t) i--;
    while (i < L && P[i+1][0] <= t) i++;
    const a = P[i], b = P[i+1], f = (t-a[0])/(b[0]-a[0]);
    return {x:a[1]+(b[1]-a[1])*f, y:a[2]+(b[2]-a[2])*f};
  }
  record(g) {
    let hull=0, sh=0, ms=0, n=0;
    for (const s of g.ships) if (s.joined <= this.t && s.dead > this.t) { n++; ms+=s.miss; hull+=s.hull/s.c.hull; sh+=(s.sh[0]+s.sh[1]+s.sh[2]+s.sh[3])/(3.8*s.c.sh); }
    g.hist.push({t:this.t, x:g.x, y:g.y, vx:g.vx, vy:g.vy, h:g.h, v:g.v, f:g.f, burn:g.burn, burning:g.burning, order:g.order, speed:g.speed, pass:g.pass, commit:g.commit, match:g.match, slow:g.slow, merged:g.mergedAt||0, ext:g.ext, extAt:g.extAt, struck:this.t >= g.struck, flee:g.flee, fuel:g.fuel, hull:n?hull/n:0, sh:n?sh/n:0, ms});
  }
  // State of a group or missile at a past (or barely future) moment
  at(o, t) {
    const H = o.hist, L = H.length-1;
    let i = Math.floor((t-H[0].t)/SAMPLE);
    if (i < 0 || i >= L) { const s = H[i<0?0:L], d = t-s.t; return {...s, x:s.x+det.cos(s.h)*s.v*d, y:s.y+det.sin(s.h)*s.v*d}; }
    const a = H[i], b = H[i+1], f = (t-a.t)/(b.t-a.t);
    const s = {...a, x:a.x+(b.x-a.x)*f, y:a.y+(b.y-a.y)*f};
    if (a.vx !== undefined) { s.vx = a.vx+(b.vx-a.vx)*f; s.vy = a.vy+(b.vy-a.vy)*f; s.v = det.hypot(s.vx,s.vy); if (s.v > 1e-6) s.h = det.atan2(s.vy,s.vx); s.f = a.f+wrap(b.f-a.f)*f; }
    return s;
  }
  // What an observer at (x,y,t) sees: find when the light now arriving left the object
  see(o, x, y, t=this.t) {
    let lo = 0, hi = 1, s;
    const late = d => { s = this.at(o, t-d); return det.hypot(s.x-x, s.y-y) - d; };
    while (late(hi) > 0) hi *= 2;
    for (let i=0;i<26;i++) { const m = (lo+hi)/2; late(m) > 0 ? lo = m : hi = m; }
    s = this.at(o, t-hi); s.age = hi; s.t = t-hi; return s;
  }
  alive(g, t=this.t) { let n=0; for (const s of g.ships) if (s.joined <= t && s.dead > t) n++; return n; }
  value(g, t=this.t) { let n=0; for (const s of g.ships) if (s.joined <= t && s.dead > t) n+=s.c.val; return n; }
  sum(side, when) { return this.groups.reduce((n,g) => g.side===side ? n+this.value(g, when(g)) : n, 0); }
  flag(side) { return this.groups.find(g => g.side===side && this.alive(g)); }
  offset(g, s, t) {
    let i = g.shapes.length-1; while (i && g.shapes[i].t > t) i--;
    const b = slot(g.shapes[i].s, s.slot); if (!i) return b;
    const a = slot(g.shapes[i-1].s, s.slot), f = Math.min(1,(t-g.shapes[i].t)/90);
    return [a[0]+(b[0]-a[0])*f, a[1]+(b[1]-a[1])*f];
  }
  shipPos(g, s, st, t) {
    const [f,r] = this.offset(g,s,t), c = det.cos(st.f), n = det.sin(st.f);
    return [st.x+c*f-n*r, st.y+n*f+c*r];
  }
  // Orders leave the flagship as an expanding shell of light
  send(side, gid, change) {
    const f = this.flag(side); if (!f) return 0;
    const m = {id:++this.ids, side, gid, change, x:f.x, y:f.y, t:this.t}; this.mail.push(m); if (!side) this.sent.push(m); return m.id;
  }
  deliver() {
    this.mail = this.mail.filter(m => {
      const g = this.groups[m.gid];
      if (det.hypot(g.x-m.x, g.y-m.y) > this.t-m.t) return true;
      m.got = this.t; if (!this.alive(g)) return false;
      this.receive(g, m);
      this.report(g.side, 'ack', g, {mail:m.id}); return false;
    });
  }
  // An order can name a moment to act, so that several formations move together
  receive(g, m) {
    if (g.queue) { g.queue.dropped = this.t; g.queue = null; }      // the latest order replaces one still waiting
    if (m.change.at > this.t) g.queue = m; else this.apply(g, m.change);
  }
  due(g) { if (g.queue && this.t >= g.queue.change.at) { const m = g.queue; g.queue = null; this.apply(g, m.change); } }
  // Share of shots that find their mark at a given combined speed
  aim(v) { return v <= this.R.limit ? 1 : Math.max(.1, 1-(v-this.R.limit)*this.R.fall); }
  apply(g, c) {
    if (c.order) { g.order = {...c.order}; g.ext = false; g.sling = -1e9; }
    if (c.order && c.order.type === 'split') {            // divide the formation, then the parts hold course
      if (this.live) this.split(g, c.order.n);
      g.order = {type:'course', h:g.h}; g.speed = g.v;
    }
    if (c.order || c.pass !== undefined || c.speed) g.commit = false;   // any new order means aim again
    if (c.speed) g.speed = c.speed;
    if (c.match !== undefined) g.match = c.match;
    if (c.order || c.speed || c.match !== undefined) g.slow = false;
    if (c.pass !== undefined) g.pass = c.pass;
    if (c.shape && g.shapes[g.shapes.length-1].s !== c.shape) g.shapes.push({t:this.t, s:c.shape});
  }
  // Staff estimate, from the flagship's picture only: where will this formation be when an order
  // sent now reaches it, and where would the drafted change take it? Enemies are assumed to hold course.
  forecast(seen, gid, flag, t0, draft, until, act) {   // act: the moment a synchronised order takes effect
      // with until: just run its known orders to that moment
    const S = Object.create(Sim.prototype), me = seen[gid];
    S.t = Math.floor(me.t); S.rules = this.rules; S.R = this.R; S.news = []; S.report = () => {}; S.bodies = this.bodies; S.orbitMul = this.orbitMul; S.orbitDir = this.orbitDir;
    S.see = (e, x, y, t=S.t) => {   // everything holds a straight line here, so the light delay solves exactly
      const p = e.hist[0], a = t-p.t, rx = p.x+p.vx*a-x, ry = p.y+p.vy*a-y, A = 1-p.vx*p.vx-p.vy*p.vy, B = rx*p.vx+ry*p.vy, C = rx*rx+ry*ry, d = (-B+Math.sqrt(B*B+A*C))/A;
      return {...p, x:rx+x-p.vx*d, y:ry+y-p.vy*d, age:d, t:t-d};
    };
    S.groups = seen.map((p,i) => ({id:i, side:p.g.side, x:p.x, y:p.y, vx:p.vx, vy:p.vy, h:p.h, v:p.v,
      hist:[{t:p.t, x:p.x, y:p.y, h:p.h, v:p.v, vx:p.vx, vy:p.vy}], ships:p.g.ships.filter(s => s.joined <= p.t && s.dead > p.t).map(() => ({dead:Infinity}))}));
    const g = S.groups[gid]; Object.assign(g, {f:me.f, burn:me.burn, burning:me.burning, face:null, fuel:me.fuel, order:me.order, speed:me.speed, pass:me.pass, commit:me.commit, match:me.match, slow:me.slow, queue:null, ext:me.ext, extAt:me.extAt, shapes:[{t:-1e9,s:'globe'}], told:1e12});
    const due = this.sent.filter(m => m.gid === gid && !(Math.max(m.got, m.change.at||0) <= me.t || m.dropped <= me.t));
    const step = () => { S.t++; while (due.length && det.hypot(g.x-due[0].x, g.y-due[0].y) <= S.t-due[0].t) S.receive(g, {...due.shift()}); S.due(g); S.steer(g); S.pull(g); g.x += g.vx; g.y += g.vy; };
    let n = 0;
    if (until !== undefined) { while (S.t < until && n++ < 12000) step(); return {x:g.x, y:g.y, vx:g.vx, vy:g.vy, h:g.h, v:g.v, f:g.f, burn:false, at:t0}; }
    const near = me.age < .01;
    if (!near) while (n++ < 9000 && !(S.t > t0 && det.hypot(g.x-flag.x, g.y-flag.y) <= S.t-t0)) step();
    const w0 = near ? 0 : S.t-t0; let back = w0; for (let i=0;i<40;i++) back = w0+det.hypot(flag.x+flag.vx*back-g.x, flag.y+flag.vy*back-g.y);
    if (act) while (S.t < act && n++ < 20000) step();
    const out = {wait:w0, act:act ? Math.max(0, act-t0) : w0, close:null, x:g.x, y:g.y, vx:g.vx, vy:g.vy, h:g.h, v:g.v, f:g.f, burn:false, path:[[g.x,g.y]], at:t0, meet:null};
    out.back = near ? 0 : back;
    if (draft) {
      S.apply(g, draft); const o = g.order, e = o.type === 'attack' || o.type === 'join' ? seen[o.target] : null; let best = 1e9;
      for (let i=1;i<=9000;i++) {
        step(); if (i%30 === 0) out.path.push([g.x,g.y]);
        if (e) { const a = S.t-e.t, d = det.hypot(e.x+e.vx*a-g.x, e.y+e.vy*a-g.y); if (d < best) best = d; if (best < 14 && d > best) { out.meet = S.t-t0; out.close = det.hypot(e.vx-g.vx, e.vy-g.vy); break; } }
        else if (o.type === 'point' && g.order.type === 'course') { out.meet = S.t-t0; break; }
        else if (o.type === 'course' && i > 900) break;
      }
      out.path.push([g.x,g.y]);
    }
    return out;
  }
  report(side, kind, g, more) { this.news.push({t:this.t, x:g.x, y:g.y, side, kind, g, ...more}); }
  // a's surviving ships join formation b as one formation. The originals are dated
  // dead at this moment, so delayed views keep showing them in a until the light of
  // the transfer arrives; the clones carry their damage, shields and ammo across.
  merge(a, b) {
    let n = 0;
    for (const s of a.ships) if (s.joined <= this.t && s.dead > this.t) {
      b.ships.push({...s, id: ++this.ids, g: b, joined: this.t, left: Infinity, p: undefined});   // copy first: the clone keeps its hull, shields and ammo
      s.dead = this.t; s.left = this.t;   // the original belongs to the old formation only until here; delayed views show it until the news arrives
      n++;
    }
    b.ships.sort((x,y) => CLASSES[y.k].val-CLASSES[x.k].val);
    b.ships.forEach((s,i) => s.slot = i);
    a.mergedAt = this.t; a.order = {type:'course', h:a.h};
    if (n) this.report(b.side, 'join', b, {from: a.id, n});
  }
  // Split one formation into n (2..5), sharing the ships out as evenly as the classes allow.
  // Like a join in reverse: the moved hulls are dated out of the old formation and cloned
  // into the new ones at this moment, so delayed views of the old one stay true until the
  // news arrives. The parts hold their mother's course and speed.
  split(g, n) {
    n = Math.max(2, Math.min(5, n|0));
    const live = g.ships.filter(s => s.joined <= this.t && s.dead > this.t);
    if (live.length < 2) return;
    n = Math.min(n, live.length);
    const w = Array(n).fill(0), share = Array.from({length:n}, () => []);
    for (const s of [...live].sort((a,b) => CLASSES[b.k].val-CLASSES[a.k].val)) {   // heaviest hulls first, into the least-loaded part
      let k = 0; for (let j=1;j<n;j++) if (w[j] < w[k]) k = j;
      share[k].push(s); w[k] += CLASSES[s.k].val;
    }
    const base = g.base || g.name; g.base = base; g.name = base+' A';
    const kids = [g];
    for (let i=1;i<n;i++) {
      const q = {id:this.groups.length, side:g.side, name:base+' '+String.fromCharCode(65+i), base, x:g.x, y:g.y, h:g.h, v:g.v, vx:g.vx, vy:g.vy, f:g.f, burn:false, face:g.f, fuel:g.fuel, order:{type:'course',h:g.h}, speed:g.speed, pass:0, commit:false, match:g.match, slow:false, sling:-1e9, queue:null, ext:false, extAt:-1e4, struck:1e12, flee:false, shapes:[{t:-1e9,s:'globe'}], hist:[], ships:[]};
      this.groups.push(q); kids.push(q);
    }
    for (let i=1;i<n;i++) for (const s of share[i]) {
      kids[i].ships.push({...s, id: ++this.ids, g: kids[i], joined: this.t, left: Infinity, p: undefined});   // copy first, like a join: the clone keeps hull, shields and ammo
      s.dead = this.t; s.left = this.t;   // the old formation carries them only until here; delayed views show them until the news arrives
    }
    for (const q of kids) { q.ships.sort((x,y) => CLASSES[y.k].val-CLASSES[x.k].val); q.ships.forEach((s,j) => s.slot = j); this.record(q); }
    this.report(g.side, 'split', g, {n});
  }
  // v13 (rule set 3): a broken fleet gives up. The least effective formations strike their
  // colours and drift; the rest run for the edge at the chase limit, under orders that
  // travel by light like any other. The enemy admiral stops thinking.
  rout() {
    this.routed = this.t; if (this.ai[1]) this.ai[1].off = true;
    for (const g of this.groups) if (g.side && this.alive(g)) {
      if (this.value(g) <= 4) { g.struck = this.t; g.order = {type:'coast'}; this.report(g.side, 'struck', g); }
      else {
        let away = g.h;
        let near = null, nd = 1e9;
        for (const e of this.groups) if (!e.side && this.alive(e)) { const d = det.hypot(e.x-g.x, e.y-g.y); if (d < nd) { nd = d; near = e; } }
        if (near) { const p = this.see(near, g.x, g.y); away = det.atan2(g.y-p.y-p.vy*p.age, g.x-p.x-p.vx*p.age); }
        g.flee = true; this.send(g.side, g.id, {order:{type:'course', h:away}, speed:this.R.chase, match:false});
        this.report(g.side, 'flee', g);
      }
    }
  }
  steer(g) {
    const o = g.order; let want = g.h, speed = g.speed;
    if (this.t >= g.struck) { this.fly(g, 0, 0); return; }  // struck: engines cold, drift
    if (o.type === 'coast') { this.fly(g, 0, 0); return; }          // engines cold: let the bodies do the steering
    if (o.type === 'orbit' && this.bodies.length) {   // hold the formation on a steady ring: brake in from afar, then walk the circle kinematically so it never hunts
      const b = this.bodies[o.target], q = this.bodyAt(b, this.t), q1 = this.bodyAt(b, this.t+1);
      const rx = g.x-q.x, ry = g.y-q.y, d = det.hypot(rx,ry)||1, r = Math.max(o.r||60, b.r+6);
      const sg = this.orbitDir;     // one fixed sense, so the world path never cusps into a figure-8
      // the ring speed: fast enough to read as an orbit, but within what gravity plus the jets can actually hold (v^2/r <= b.gm/r + JETS), scaled by the orbit-speed setting and capped at cruise
      const vt = Math.min(this.R.chase, Math.sqrt(b.gm + JETS*r), Math.sqrt(b.gm + JETS*.75*r) * (this.orbitMul||1));
      if (d > r*1.8) {   // CAPTURE: still well outside the ring - fall in on the main engine, braking to arrive at the ring without overshooting, already swinging the right way
        const nx = rx/d, ny = ry/d, vin = Math.min(this.R.chase, Math.sqrt(2*ACC*.8*(d-r)));
        const c = {x:g.x, y:g.y, vx:g.vx, vy:g.vy}; this.pull(c);   // cancel the gravity the step will add; the engines supply the rest
        this.fly(g, q.vx-ny*sg*vt-nx*vin-c.vx, q.vy+nx*sg*vt-ny*vin-c.vy);
        return;
      }
      // HOLD: rail onto the ring - set the velocity so the next step lands exactly on the next ring point, co-moving with the body. On rails like the bodies themselves, so it is perfectly steady and never hunts.
      const ang = det.atan2(ry,rx) + sg*(vt/r), rr = r + (d-r)*.88;   // next angle on the ring; ease the radius smoothly towards r
      const px = q1.x + rr*det.cos(ang), py = q1.y + rr*det.sin(ang);   // where it should be next tick, centred on where the body will be
      const c = {x:g.x, y:g.y, vx:g.vx, vy:g.vy}; this.pull(c);         // the gravity the step is about to add
      const dvx = (px-g.x)-c.vx, dvy = (py-g.y)-c.vy;                   // the correction to apply on top of that gravity
      g.fuel = Math.max(0, g.fuel - Math.min(det.hypot(dvx,dvy), JETS));   // a trickle of station-keeping fuel, never more than the jets would cost
      g.vx += dvx; g.vy += dvy;                                         // apply it in full: a held ring, not a thrust-limited chase (so a light world still gives a real orbit)
      g.v = det.hypot(g.vx,g.vy); if (g.v > 1e-6) g.h = det.atan2(g.vy,g.vx);
      g.burn = false; g.burning = false;
      g.f = wrap(g.f + Math.max(-PIVOT, Math.min(PIVOT, wrap(g.h-g.f))));   // swing the bow to follow the heading at the normal rate
      return;
    }
    if (o.type === 'course') want = o.h;
    else if (o.type === 'point') {
      const dx = o.x-g.x, dy = o.y-g.y, d = det.hypot(dx,dy);
      if (o.hold) {                 // go to the point and hold station: ease smoothly to a dead stop, then keep station on the thrusters
        const c = {x:g.x, y:g.y, vx:g.vx, vy:g.vy}; this.pull(c);   // the velocity gravity is about to add this step
        if (d < 1) { this.fly(g, -c.vx, -c.vy, true); return; }     // settled: just cancel drift and gravity (no chasing, no bow swing)
        let vt = Math.min(g.speed, Math.sqrt(2*JETS*.8*d), d*.012);   // target speed falls off near the point, so it slows smoothly to rest instead of overshooting and hunting
        vt = Math.max(vt, this.wellFloor(g));   // keep hyperbolic way on while passing a well (gates sit far from any star, so this never blocks the final stop)
        let w = det.atan2(dy,dx); if (d > 6) w = this.dodge(g, w, Math.max(vt,.02));
        // Far out and carrying real way the wrong direction? Point the bow at the target and drive there on
        // the MAIN engine (a normal course arc), which turns the whole velocity round in a single turn. The
        // thruster-only hold below can only null a big error at JETS - so a formation ordered to a far gate
        // while cruising the wrong way would coast up to ~v^2/2JETS (~100 ls at cruise) past before the jets
        // bite, which is what sent assembled fleets wandering off instead of converging on the jump-off.
        const toward = c.vx*det.cos(w) + c.vy*det.sin(w);   // our current way projected at the target
        if (d > 40 && toward < vt*.8) { want = w; speed = vt; }   // misaligned: fall through to the main-engine course path
        else { const dvx = det.cos(w)*vt-c.vx, dvy = det.sin(w)*vt-c.vy; this.fly(g, dvx, dvy, true); return; }   // cruise/settle on the thrusters (no bow flip)
      }
      else if (d < 35) g.order = {type:'course', h:g.h}; else want = det.atan2(dy,dx);   // non-hold waypoint; the hold branch above has already set want/speed when it cruises in on the main engine
    } else if (o.type === 'join') {
      const e = this.groups[o.target], p = this.see(e, g.x, g.y);
      if (!this.alive(e, p.t)) g.order = {type:'course', h:g.h};
      else {
        const rx = p.x+p.vx*p.age-g.x, ry = p.y+p.vy*p.age-g.y;   // the other formation as it is now, as far as we can tell
        if (det.hypot(e.x-g.x, e.y-g.y) < 6) this.merge(g, e);   // true distance, like gunnery
        else {
          // the soonest rendezvous flown at the chase speed we are about to use
          const s = Math.min(this.R.chase, g.speed*1.3), A = p.vx*p.vx+p.vy*p.vy-s*s, B = rx*p.vx+ry*p.vy, C = rx*rx+ry*ry, D = B*B-A*C;
          let T = det.hypot(rx,ry)/s;
          if (Math.abs(A) < 1e-9) { if (B < 0) T = -C/(2*B); }
          else if (D >= 0) { const q = Math.sqrt(D), c = [(-B-q)/A, (-B+q)/A].filter(z => z > 0); if (c.length) T = Math.min(...c); }
          want = det.atan2(ry+p.vy*T, rx+p.vx*T); speed = s;
        }
      }
    } else if (o.type === 'attack') {
      const e = this.groups[o.target], p = this.see(e, g.x, g.y);
      if (!this.alive(e, p.t)) g.order = {type:'course', h:g.h};
      else {
        const vx = det.cos(p.h)*p.v, vy = det.sin(p.h)*p.v;
        const rx = p.x+vx*p.age-g.x, ry = p.y+vy*p.age-g.y, d = det.hypot(rx,ry);
        const cx = vx-det.cos(g.h)*g.v, cy = vy-det.sin(g.h)*g.v, opening = rx*cx+ry*cy > 0;
        const off = Math.abs(wrap(det.atan2(ry,rx)-g.h));
        // After a pass, run straight to open the range, then come about once
        if (!g.ext && d < 40 && opening && this.t-g.extAt > 150) { g.commit = false; g.ext = true; g.extAt = this.t; }
        if (g.ext && (d > 90 || this.t-g.extAt > 200)) g.ext = false;
        // Brake so that the two sides meet at no more than the speed gunners can handle
        let run = g.speed;
        if (g.match && Math.abs(g.pass) < 3) {
          const er = -(rx*vx+ry*vy)/(d||1), lim = this.R.limit, s = Math.min(g.speed, er < 0 ? lim-er : Math.max(.05, Math.min(lim/2, lim-er)));
          if (!g.slow && !opening && d < Math.abs(g.v-s)/ACC*det.hypot(cx,cy)*.8+60) g.slow = true;
          if (g.slow && d > 260) g.slow = false;
          if (g.slow) run = s;
        }
        speed = run;
        if (!g.ext) speed = opening && off < .8 ? Math.min(this.R.chase, run*1.3) : run;
        // the slow sea: a tail-chase that never closes is pointless - speed up and force a pass
        if (!g.ext && this.rules > 2 && !opening) { const cl = -(rx*cx+ry*cy)/d;
          if (Math.abs(cl) < .015 && d > 1.5 && d < 260) { g.commit = false; speed = Math.min(this.R.chase, run*1.3); } }
        if (!g.ext) {
          const s = Math.max(.03,speed), A = vx*vx+vy*vy-s*s, B = rx*vx+ry*vy, C = rx*rx+ry*ry, D = B*B-A*C;
          let T = d/s;
          if (Math.abs(A) < 1e-9) { if (B < 0) T = -C/(2*B); }
          else if (D >= 0) { const q = Math.sqrt(D), c = [(-B-q)/A, (-B+q)/A].filter(z => z > 0); if (c.length) T = Math.min(...c); }
          T = Math.min(T, 4*d/s);
          let ax = rx+vx*T, ay = ry+vy*T; const l = det.hypot(ax,ay)||1;
          const ox = -ay/l*g.pass*3.8, oy = ax/l*g.pass*3.8;
          const aim = det.atan2(ay+oy, ax+ox), cc = cx*cx+cy*cy, tc = -(rx*cx+ry*cy)/(cc+1e-9);
          if (opening) g.commit = false;
          else if (!g.commit && tc < COMMIT && det.hypot(speed*det.cos(aim)-g.vx, speed*det.sin(aim)-g.vy) < .003) { g.commit = true; if (this.t-(g.told||-1e9) > 900) { g.told = this.t; this.report(g.side, 'commit', g); } }
          if (g.commit) speed = g.v; else want = aim;     // once committed, only the admiral can change the run
        }
      }
    } else if (o.type === 'sling' && this.bodies.length) {
      // aim a pass a set distance beside where the body will be - wide enough that the fall
      // does not bend it tighter - then once engaged let the fall run: that is where the speed is
      const b = this.bodies[o.target], q0 = this.bodyAt(b, this.t), cd = det.hypot(q0.x-g.x, q0.y-g.y);
      if (cd < 100) g.sling = this.t;
      if (g.sling > this.t - 1e8) { this.fly(g, 0, 0); return; }
      const r = Math.max(o.r||60, 2*b.r+6), rel = det.hypot(g.vx-q0.vx, g.vy-q0.vy);
      const off = r*Math.sqrt(1 + 2*b.gm/(r*Math.max(rel*rel, 1e-6)));   // wider aim so gravity keeps the pass at r
      let lead = 0, q = q0;
      for (let i = 0; i < 3; i++) { q = this.bodyAt(b, this.t+lead);
        lead = Math.max(0, ((q.x-g.x)*det.cos(want)+(q.y-g.y)*det.sin(want))/Math.max(speed,.02)); }
      const dx = q.x-g.x, dy = q.y-g.y, l = det.hypot(dx,dy)||1;
      const w1 = det.atan2(dy+dx/l*off, dx-dy/l*off), w2 = det.atan2(dy-dx/l*off, dx+dy/l*off);
      want = Math.abs(wrap(w1-g.h)) < Math.abs(wrap(w2-g.h)) ? w1 : w2;
      speed = g.speed;
      this.fly(g, speed*det.cos(want)-g.vx, speed*det.sin(want)-g.vy, true);   // only side-thrust: the falling is gravity's job
      return;
    }
    speed = Math.max(speed, this.wellFloor(g));   // carry hyperbolic way past a deep well: a flyby, never an orbit or a capture
    want = this.dodge(g, want, speed);             // then route clear of every body at that speed
    this.fly(g, speed*det.cos(want)-g.vx, speed*det.sin(want)-g.vy);
  }
  // How wide a berth to give a body: a flat minimum (so even a tiny inner planet is never clipped
  // on a cross-system run), enough room to actually turn around it at this speed (turn radius grows
  // with v^2, so a fast formation starts bending earlier), and extra for a heavy body's gravity
  // well (the Sun, gm .25, ~80+ ls). Keyed to MASS, not radius alone, which is what the Sun needed.
  berth(b, speed) { return Math.max(22, 2*b.r + 6, 1.7*speed*speed/ACC) + 170*b.gm; }
  // A speed floor near a gravity well: the thrusters alone can't hold a slow formation off a body,
  // so it must carry enough way to fly PAST. 1.25x ESCAPE speed makes the pass hyperbolic - a clean
  // flyby, not a near-circular orbit (which is what made it lasso the Sun). Zero away from any well,
  // and gates sit far from every star, so this never stops a formation settling at its destination.
  wellFloor(g) {
    let v = 0;
    for (const b of this.bodies) { if (b.gm < .02) continue;
      const o = this.bodyAt(b, this.t), d = det.hypot(o.x-g.x, o.y-g.y);
      if (d < this.berth(b, this.R.chase)*1.7) v = Math.max(v, 1.25*Math.sqrt(2*b.gm/Math.max(d, b.r))); }
    return v;
  }
  // Keep clear of the bodies: if a straight run ahead would cut inside a body's berth, aim along
  // the tangent of that circle instead. Re-aimed every step and over several bodies per call, so a
  // formation routes around the whole inner system - a wide arc, not a straight line into a planet.
  dodge(g, want, speed) {
    if (!this.bodies.length) return want;
    for (let k = 0; k < 6; k++) {
      const ux = det.cos(want), uy = det.sin(want), s = Math.max(speed, .02);
      let hit = null, hr = 0, hp = Infinity;
      for (const b of this.bodies) {
        let lead = 0, q = this.bodyAt(b, this.t);
        for (let i = 0; i < 3; i++) { q = this.bodyAt(b, this.t+lead);
          lead = Math.max(0, ((q.x-g.x)*ux+(q.y-g.y)*uy)/s); }
        const R = this.berth(b, speed), ahead = (q.x-g.x)*ux+(q.y-g.y)*uy, perp = (q.x-g.x)*uy-(q.y-g.y)*ux;
        if (ahead > -R && Math.abs(perp) < R && Math.abs(perp) < hp) { hit = q; hr = R; hp = Math.abs(perp); }   // the nearest body actually blocking the run ahead
      }
      if (!hit) break;
      const dx = hit.x-g.x, dy = hit.y-g.y, d = det.hypot(dx,dy), base = det.atan2(dy,dx);
      const al = d > hr ? det.atan2(Math.sqrt(d*d-hr*hr), hr) : Math.PI/2;
      const w1 = wrap(base+al), w2 = wrap(base-al);
      // Break the two-tangent tie by the way we are ALREADY turning, not the goal bearing. Head-on the goal
      // sits dead between the two tangents, so gravity's nudges used to flip the pick every tick and the fleet
      // weaved past the body (the planet-dodge flip-flop). Refer to the heading instead: once the fleet leans
      // one way its heading leans that way too, so that tangent stays nearer and it holds one clean arc - a
      // self-committing choice that needs no stored side and so never locks the fleet into circling a body.
      const ref = (k === 0 && g.v > .02) ? g.h : want;
      want = Math.abs(wrap(w1-ref)) <= Math.abs(wrap(w2-ref)) ? w1 : w2;
    }
    return want;
  }
  // Swing the whole formation in place, then burn. It keeps drifting on its old course meanwhile.
  fly(g, dx, dy, trim) {
    const need = det.hypot(dx,dy), dry = g.fuel <= 0;
    if (dry || need < .0015) g.burning = false; else if (need > .012) g.burning = true;
    if (this.t%6 === g.id) {       // when not burning, keep the strongest shields towards the nearest enemy
      let bd = 120; g.face = null;
      for (const e of this.groups) if (e.side !== g.side && det.hypot(e.x-g.x, e.y-g.y) < 170) { const p = this.see(e,g.x,g.y), d = det.hypot(p.x-g.x,p.y-g.y); if (d < bd && this.alive(e,p.t)) { bd = d; g.face = det.atan2(p.y+p.vy*p.age-g.y, p.x+p.vx*p.age-g.x); } }
    }
    const to = (g.burning && !trim) ? det.atan2(dy,dx) : g.face ?? (g.v > .003 ? g.h : g.f), turn = wrap(to-g.f);   // thruster (trim) burns are omnidirectional: don't swing the bow to face them; and when all but stopped (and no enemy to show shields to) keep the bow still, don't chase the residual drift - that was the station-keeping flip-flop
    g.f = wrap(g.f+Math.max(-PIVOT, Math.min(PIVOT, turn)));
    g.burn = g.burning && Math.abs(turn) < .2;
    if (!dry && need > 0) {
      const a = Math.min(need, !trim && g.burn ? ACC : JETS); g.vx += dx/need*a; g.vy += dy/need*a; g.fuel = Math.max(0, g.fuel-a);
      g.v = det.hypot(g.vx,g.vy); if (g.v > 1e-6) g.h = det.atan2(g.vy,g.vx);
    }
  }
  hit(s, dmg, from, direct) {
    if (s.dead <= this.t) return;
    const a = wrap(det.atan2(from[1]-s.p[1], from[0]-s.p[0])-s.g.f);
    const f = Math.abs(a) < .8 ? 0 : Math.abs(a) > 2.35 ? 2 : a > 0 ? 1 : 3;
    if (!direct) { const x = Math.min(s.sh[f], dmg); s.sh[f] -= x; dmg -= x; }
    s.hull -= dmg;
    if (s.hull <= 0) {
      s.dead = this.t; this.fx.push({t:this.t, x:s.p[0], y:s.p[1], k:'boom', a:s});
      this.report(s.g.side, 'lost', s.g, {ship:s});
    }
  }
  fight() {
    const near = new Set();
    for (const a of this.groups) for (const b of this.groups)
      if (!a.side && b.side && det.hypot(a.x-b.x, a.y-b.y) < MISSILE+8 && this.alive(a) && this.alive(b)) { near.add(a); near.add(b); if (det.hypot(a.x-b.x, a.y-b.y) < 15) this.touch = this.t; }
    for (const g of new Set([...near, ...this.missiles.map(m => m.to.g)])) for (const s of g.ships) s.p = this.shipPos(g, s, g, this.t);
    // missiles
    this.missiles = this.missiles.filter(m => {
      const s = m.to, dx = s.p[0]-m.x, dy = s.p[1]-m.y, d = det.hypot(dx,dy);
      if (s.dead <= this.t || this.t-m.t0 > 150) { m.end = this.t; return false; }
      if (d < .8) {
        m.end = this.t; const pd = Math.min(.75, .3+.035*this.alive(s.g));
        const ok = this.rules > 1 ? this.rnd() < (1-pd)*m.aim : this.rnd() > pd; this.fx.push({t:this.t, x:s.p[0], y:s.p[1], k:ok?'hit':'pop', a:s});
        if (ok) this.hit(s, 26, [m.x,m.y]); return false;
      }
      m.h = det.atan2(dy,dx); m.x += dx/d*.75; m.y += dy/d*.75;
      if (this.t-m.hist[m.hist.length-1].t >= SAMPLE) m.hist.push({t:this.t,x:m.x,y:m.y,h:m.h,v:.75});
      return true;
    });
    const shots = [], drill = [0,1].map(i => this.ai[i] ? this.tactics(this.ai[i].skill).gun : 1);   // crews are as good as their admiral
    for (const g of near) if (this.t < g.struck) for (const s of g.ships) {
      if (s.dead <= this.t) continue;
      let best = null, bd = 1e9;
      for (const e of near) if (e.side !== g.side) for (const q of e.ships) if (q.dead > this.t) {
        const d = det.hypot(q.p[0]-s.p[0], q.p[1]-s.p[1]); if (d < bd) { bd = d; best = q; } }
      if (!best) continue;
      const e = best.g, vx = det.cos(e.h)*e.v-det.cos(g.h)*g.v, vy = det.sin(e.h)*e.v-det.sin(g.h)*g.v, vr = det.hypot(vx,vy);
      const aim = this.aim(vr), save = this.rules > 1 && aim < .35, hurt = s.hull < s.c.hull*.4 ? .5 : 1, t = this.t;
      const closing = (e.x-g.x)*vx+(e.y-g.y)*vy < 0;
      if (bd < MISSILE && bd > 15 && closing && s.miss && !save && t > s.cm) {
        s.miss--; s.cm = t+200+this.rnd()*60;
        const pool = e.ships.filter(q => q.dead > t), to = pool[Math.floor(this.rnd()*pool.length)];
        this.missiles.push({x:s.p[0], y:s.p[1], h:g.h, to, aim, side:g.side, t0:t, end:Infinity, hist:[{t,x:s.p[0],y:s.p[1],h:g.h,v:.75}]});
        this.fired = this.fired||[]; this.fired.push(this.missiles[this.missiles.length-1]);
      }
      if (bd < NULLF && s.c.nul && t > s.cn) { s.cn = t+this.R.nul; if (this.rnd() < (this.rules > 1 ? .6*aim : .6)) shots.push([best,s.c.nul*hurt,s,true]); this.fx.push({t,x:s.p[0],y:s.p[1],k:'null',a:s,b:best}); }
      if (bd < GRAPE && s.grape && !save && t > s.cg) { s.cg = t+this.R.grape; s.grape--; shots.push([best,s.c.grape*hurt*drill[g.side]*(.4+.6*aim)*(1.2-bd/GRAPE*.6),s]); this.fx.push({t,x:s.p[0],y:s.p[1],k:'grape',a:s,b:best}); }
      if (bd < LANCE && t > s.cl) { s.cl = t+this.R.lance[0]+this.rnd()*this.R.lance[1]; const ok = this.rnd() < aim*(1-bd/4.5)*drill[g.side];
        if (ok) shots.push([best,s.c.lance*hurt,s]); this.fx.push({t,x:s.p[0],y:s.p[1],k:'lance',a:s,b:best,ok}); }
    }
    for (const [q,d,s,direct] of shots) this.hit(q, d, s.p, direct);
  }
  // The computer admiral works only from what its own flagship can see
  // Tactics unlocked by skill; each value is a probability or a switch
  tactics(s) {
    const up = (a,b) => Math.max(0, Math.min(1, (s-a)/(b-a)));
    return {mass:s >= .5, edge:up(.1,.4), poor:.9-.85*up(.1,.8), feint:up(.25,.65)*.85, evade:up(.4,.65)*.28, reaim:up(.15,.85)*.95, decline:s > .75, read:s > .7, wait:60-48*up(.1,.6), gun:.6+.55*s, speed:s < .2 ? this.R.a0 : this.R.a1, match:s >= .2, ...this.tune};
  }
  think(side) {
    const B = this.ai[side], f = this.flag(side); if (!B || B.off || !f || this.t < B.next) return;
    const K = this.tactics(B.skill); B.next = this.t+K.wait;
    const foes = this.groups.filter(g => g.side!==side).map(g => ({g, p:this.see(g,f.x,f.y)})).filter(o => this.value(o.g,o.p.t));
    const mine = this.groups.filter(g => g.side===side).map(g => ({g, p:this.see(g,f.x,f.y)})).filter(o => this.value(o.g,o.p.t));
    if (!foes.length) return;
    this.study(B, mine, foes);
    const now = o => [o.p.x+det.cos(o.p.h)*o.p.v*o.p.age, o.p.y+det.sin(o.p.h)*o.p.v*o.p.age];
    const gap = (a,b) => { const p = now(a), q = now(b); return det.hypot(p[0]-q[0], p[1]-q[1]); };
    let pick = null, bs = 1e9;
    for (const e of foes) {
      let w = mine.reduce((n,m) => n+gap(m,e), 0)/mine.length + this.value(e.g,e.p.t)*14;
      if (B.target === e.g.id) w -= 160;
      if (w < bs) { bs = w; pick = e; }
    }
    B.target = pick.g.id;
    for (const m of mine) {
      // only a capable admiral masses the fleet on one target
      let e = K.mass ? pick : [...foes].sort((a,b) => gap(m,a)-gap(m,b))[0]; const d = gap(m,e);
      for (const o of foes) if (gap(m,o) < 140 && gap(m,o) < d*.5) e = o;
      const L = B.last[m.g.id] = B.last[m.g.id]||{}, p = now(m), q = now(e);
      const vx = det.cos(e.p.h)*e.p.v-det.cos(m.p.h)*m.p.v, vy = det.sin(e.p.h)*e.p.v-det.sin(m.p.h)*m.p.v;
      const T = -((q[0]-p[0])*vx+(q[1]-p[1])*vy)/(vx*vx+vy*vy+1e-9);
      let again = false;
      if (T > 420 || T < 0) { if (L.phase !== 0) { L.phase = 0; L.pass = this.rnd() < K.edge ? (this.rnd() < .5 ? 1 : -1) : 0; L.shape = this.rnd() < K.poor ? (this.rnd() < .5 ? 'line' : 'wedge') : 'globe'; L.feint = 100+this.rnd()*(K.read ? 60 : 150); } }
      else {
        if (L.phase === 0) { L.phase = 1; L.seenH = e.p.h; }
        // the feint: swerve to another edge, or clean out of reach, at a moment it hopes you see too late
        if (L.phase === 1 && T-m.p.age < L.feint) { L.phase = 2; const z = this.rnd();
          if (K.decline && this.value(m.g,m.p.t) < .45*this.value(e.g,e.p.t)) L.pass = this.rnd() < .5 ? 3 : -3;          // declines a bad fight
          else if (K.read && B.seen >= 3 && Math.abs(B.habit) > .4*B.seen && this.rnd() < .6) L.pass = B.habit > 0 ? -1 : 1;  // aims where you usually swerve
          else if (z < K.feint) L.pass = this.rnd() < K.evade ? (this.rnd() < .5 ? 3 : -3) : L.pass > 0 ? -1 : L.pass < 0 ? 1 : this.rnd() < .5 ? 1 : -1; }
        if (Math.abs(wrap(e.p.h-L.seenH)) > .05) { L.seenH = e.p.h; again = this.rnd() < K.reaim; }
      }
      const key = [e.g.id,L.pass,L.shape].join();
      if (key !== L.key || again) { L.key = key; this.send(side, m.g.id, {order:{type:'attack',target:e.g.id}, pass:L.pass, shape:L.shape, ...(this.rules > 1 ? {speed:Math.abs(L.pass) > 2 ? this.R.ev : K.speed, match:K.match} : {speed:.3})}); }
    }
  }
  // What the enemy admiral takes from each pass it has watched
  study(B, mine, foes) {
    for (const e of foes) for (const m of mine) {
      const k = m.g.id+'-'+e.g.id, d = det.hypot(m.p.x-e.p.x, m.p.y-e.p.y), N = B.near[k];
      if (d < 200 && !N) B.near[k] = {h:null, d, turn:0};
      else if (N) {
        if (d < N.d) { N.d = d; if (d < 90) { if (N.h !== null) N.turn += wrap(e.p.h-N.h); N.h = e.p.h; } }
        if (d > 210 || (d > 60 && N.d < 30)) { if (N.d < 30 && Math.abs(N.turn) > .025) { B.habit += Math.sign(N.turn); B.seen++; }
          if (N.d < 30 && B.learns) B.skill = Math.min(1, B.first+.16, B.skill+.02); delete B.near[k]; }
      }
    }
  }
  step() {
    this.t += 1;
    this.deliver(); for (const g of this.groups) this.due(g);
    this.think(0); this.think(1);
    for (const g of this.groups) {
      const live = this.alive(g);
      if (live) this.steer(g);
      if (live) this.pull(g);           // a wreck no longer falls: gravity stops acting the moment a formation is gone
      g.x += det.cos(g.h)*g.v; g.y += det.sin(g.h)*g.v;
      for (const b of this.bodies) if (live) { const o = this.bodyAt(b, this.t);   // but not through solid ground
        if (det.hypot(g.x-o.x, g.y-o.y) < b.r) { this.wreck(g, b); break; } }
      if (this.t%20 === 0) for (const s of g.ships) if (s.dead > this.t) for (let i=0;i<4;i++) s.sh[i] = Math.min(FACING[i]*s.c.sh, s.sh[i]+FACING[i]*s.c.sh/45);
    }
    this.fight();
    if (this.R.disengage) this.trackReach();   // Step 0.5: advance the break-off clock (disengage rule sets only; step() is otherwise unchanged, so rules 1-3 replay bit-for-bit)
    if (this.t%SAMPLE === 0) for (const g of this.groups) if (g.hist[g.hist.length-1].t < this.t) this.record(g);
  }
  // Step 0.5: the enemy is "out of reach" when every living enemy formation is beyond gunnery range of every one
  // of yours AND none is closing on your fleet. While that holds the break-off clock runs; it resets only when an
  // enemy re-engages (comes back into range, or turns/burns toward you) — never because you give chase.
  trackReach() {
    const mine = this.groups.filter(g => !g.side && this.alive(g));
    const foe  = this.groups.filter(g =>  g.side && this.alive(g));
    if (!mine.length || !foe.length) { this.offSince = -1; return; }
    let off = true;
    for (const e of foe) {
      let nd = 1e9, nm = mine[0];
      for (const m of mine) { const d = det.hypot(e.x-m.x, e.y-m.y); if (d < nd) { nd = d; nm = m; } }
      const dx = nm.x-e.x, dy = nm.y-e.y, dd = det.hypot(dx,dy) || 1;
      const closing = (e.vx*dx + e.vy*dy)/dd > CLOSE_EPS;   // the enemy's own motion carries it toward your fleet
      if (nd <= MISSILE || closing) { off = false; break; }  // in gunnery reach of one of yours, or coming at you
    }
    if (off) { if (this.offSince < 0) this.offSince = this.t; }
    else this.offSince = -1;
  }
  disengageLeft() {             // seconds left on the break-off countdown, or null when it is not running
    if (!this.R.disengage || this.offSince < 0 || this.routed > -1e8) return null;
    return Math.max(0, this.R.offclock - (this.t - this.offSince));
  }
  spent(side) {                 // no fuel left to turn and nobody close
    const live = this.groups.filter(g => this.alive(g)), mine = live.filter(g => g.side === side), foe = live.filter(g => g.side !== side);
    const gap = Math.min(...mine.flatMap(a => foe.map(b => det.hypot(a.x-b.x,a.y-b.y))));
    return this.t-this.touch > this.R.draw || gap > 5000 || (gap > 300 && mine.every(g => g.fuel < this.R.low));   // or the fleets have lost each other
  }
  // Outcome as known on the bridge of one side's flagship
  outcome(side) {
    const f = this.flag(side); if (!f) return 'lost';
    if (this.solo) return null;   // sandbox: nothing to beat, so it only ends if you lose your own fleet
    const left = s => this.sum(s, g => this.see(g,f.x,f.y).t)/this.value0[s];
    if (this.routed > -1e8) return left(side) <= .25 ? 'lost' : null;   // decided: the winner may stay and look around, but losing your own fleet still ends it
    if (this.R.disengage)   // Step 0.5: no timer draw; disengagement ends it only once the break-off clock expires
      return left(1-side) <= .25 ? 'won' : left(side) <= .25 ? 'lost' : (this.offSince >= 0 && this.t - this.offSince >= this.R.offclock) ? 'draw' : null;
    return left(1-side) <= .25 ? 'won' : left(side) <= .25 ? 'lost' : this.spent(side) ? 'draw' : null;
  }
}
