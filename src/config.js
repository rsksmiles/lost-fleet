// ---------------------------------------------------------------- Simulation
// Units: seconds, light-seconds, c = 1. No DOM access in this block.
const ACC = 1e-3;             // main engines, c per second, only along the bow
const JETS = 1.5e-4;          // manoeuvring thrusters, any direction
const PIVOT = .08;            // radians per second a formation can swing in place
const SAMPLE = 4;             // seconds between history samples
const FUEL = 10;              // total change of velocity available, in c (per-rule-set value lives in RULES)
const CLASSES = {
  BB:{name:'battleship', hull:100, sh:60, lance:9, grape:24, nul:50, miss:5, val:4},
  CA:{name:'cruiser',    hull:55,  sh:36, lance:6, grape:15, nul:30, miss:4, val:2},
  DD:{name:'destroyer',  hull:26,  sh:16, lance:3.5, grape:8, nul:0, miss:2, val:1}
};
const FACING = [1.3, 1, .5, 1];   // shield strength: bow, starboard, stern, port
const LANCE = 3, GRAPE = 1.5, NULLF = .6, MISSILE = 60;
const COMMIT = 170;            // seconds before contact when a formation stops correcting its aim
const CLOSE_EPS = 2e-3;        // c: enemy velocity toward your fleet above this counts as "closing" — it, or re-entering MISSILE range, resets the break-off clock (Step 0.5 out-of-reach ending)
