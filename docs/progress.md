# The Lost Fleet — Progress Log

Append-only. One `##` section per delivered phase, newest at the bottom; never
rewrite a past entry — correct it in a later one.

This log opens with the **campaign + star-map initiative** (the work planned in
[`design/campaign-plan.md`](design/campaign-plan.md)). The pre-campaign game —
the battle simulator, rule sets 1–3, the slow sea and the textured solar
system, up to v14 — is recorded in the change-history comment at the top of
[`../the-lost-fleet.html`](../the-lost-fleet.html) and specified in
[`spec.md`](spec.md); it is not back-filled here.

## Table of Contents

- [Campaign Phase 1: Map-data pipeline](#campaign-phase-1-map-data-pipeline--2026-12-24)
- [Campaign Phase 2: Star-map view](#campaign-phase-2-star-map-view--2026-12-24)
- [Campaign Phase 3: Campaign state, endpoints, save](#campaign-phase-3-campaign-state-endpoints-save--2026-12-24)
- [Campaign Phase 4: In-system view + jump points](#campaign-phase-4-in-system-view--jump-points--2026-12-24)
- [Campaign Phase 5: Jumping](#campaign-phase-5-jumping--2026-12-24)
- [Campaign Phase 6: Per-system bodies + activities](#campaign-phase-6-per-system-bodies--activities--2026-12-24)
- [Campaign Phase 7: Assemble / rendezvous orders](#campaign-phase-7-assemble--rendezvous-orders--2026-12-24)
- [Campaign Phase 8: Per-system layouts](#campaign-phase-8-per-system-layouts--2026-12-24)
- [Campaign Phase 9: Tilted globe rendering](#campaign-phase-9-tilted-globe-rendering--2026-12-24)
- [Campaign Phase 10: Planets from above + spin](#campaign-phase-10-planets-from-above--spin--2026-12-25)
- [Campaign Phase 11: Star map as a floating window](#campaign-phase-11-star-map-as-a-floating-window--2026-12-25)
- [Campaign Phase 12: Gravity routing + losses that stick](#campaign-phase-12-gravity-routing--losses-that-stick--2026-12-25)
- [Campaign Phase 13: Battle wear carries over](#campaign-phase-13-battle-wear-carries-over--2026-12-25)
- [Campaign Phase 14: Skim requires orbiting a gas giant](#campaign-phase-14-skim-requires-orbiting-a-gas-giant--2026-12-25)
- [Campaign Phase 15: Body picker follows the current system](#campaign-phase-15-body-picker-follows-the-current-system--2026-12-25)
- [Campaign Phase 16: Reliable (railed) orbits](#campaign-phase-16-reliable-railed-orbits--2026-12-25)
- [Campaign Phase 17: A continuous campaign clock](#campaign-phase-17-a-continuous-campaign-clock--2026-12-25)
- [Campaign Phase 18: Autosave on close](#campaign-phase-18-autosave-on-close--2026-12-25)
- [Campaign Phase 19: Assemble routes to the gate](#campaign-phase-19-assemble-routes-to-the-gate--2026-12-25)
- [Campaign Phase 20: Readable star-map labels](#campaign-phase-20-readable-star-map-labels--2026-12-25)
- [Campaign Phase 21: No weaving past a planet](#campaign-phase-21-no-weaving-past-a-planet--2026-12-25)
- [Campaign Phase 22: Clearer map lanes and body labels](#campaign-phase-22-clearer-map-lanes-and-body-labels--2026-12-25)
- [Campaign Phase 23: Step 0 safety net — tests, build and source split](#campaign-phase-23-step-0-safety-net--tests-build-and-source-split--2026-12-25)
- [Campaign Phase 24: Leaner end-of-battle card + Quick duel](#campaign-phase-24-leaner-end-of-battle-card--quick-duel--2026-12-26)
- [Step 0.5: Reflow — two-door menu + out-of-reach ending](#step-05-reflow--two-door-menu--out-of-reach-ending--2026-12-26)

---

## Campaign Phase 1: Map-data pipeline — 2026-12-24

Commit `6560e3b`.

### What was built

**Build tooling:**
- `build-map.js` — Node script (run with `-I`, paths as args). Reads the Traveller tab exports, finds columns by header name, derives per-world `id` / `starport` / `population` / `belts` / `gasGiants` / `navalBase` / `side` / `important`, computes hex distance over cube coords, builds the lane set (1-hex always; 2-hex only if an endpoint is important; "long jump" links to keep the graph connected), records chokepoints, and writes both outputs.

**Data:**
- `data/spinward-{A,B,C,E,F,G}.tab` — the six downloaded subsector files (travellermap.com, generic User-Agent; CRLF normalised to LF by git).
- `data/map.json` — pretty JSON for inspection, with `anchors`, `chokepoints`, `systems`, `lanes`.
- `data/map.js` — `window.LF_MAP = {…}`, loaded by a `<script src>` tag because `fetch()` of a local file is blocked over `file://`.

### Decisions made

- **Six subsectors, not three.** `design/star-map.md` lists only A/B/C but also wants ≥3 routes home. A/B/C alone is a thin corridor with mid-map bridges, so the rimward row E/F/G was added for depth.
- **Chokepoints are a feature, not a bug.** This corner of the Marches has rifts: the min-cut stays 1, so strict edge-disjoint triple-routes don't exist in the real data. Rather than fabricate routes, the chokepoints are recorded and replay variety comes from randomized endpoints.
- **No aggressive trim; keep the full ~153-system map.** Almost every interior world is a cut-vertex, so trimming toward 40–60 stalled or dismantled the corridor and bloated the route (observed 14 → 25 jumps). The 40–60 cap belonged to the old fixed-single-route idea; with randomized endpoints a bigger map is an asset. `build-map.js` only tidies a few far-flung unimportant dead ends.

### Known issues / TODOs

- Only one edge-disjoint route home (hard min-cut of 1 from the rifts); accepted as above.

### How to test

```bash
node build-map.js   # regenerates data/map.json and data/map.js
# Expect: 153 systems (home 82 / enemy 23 / neutral 48), 300 lanes,
# one connected component, Chronor(0304)->Regina(1910) = 14 jumps,
# chokepoints Whenge/Indo/Emerald/Plaven, and distance checks
# 0103->0202=1, 0101->0202=2, 0304->1910=16 all passing.
```

---

## Campaign Phase 2: Star-map view — 2026-12-24

Commit `ef16165`.

### What was built

**Game (`the-lost-fleet.html`):**
- A full-screen overlay `#starmap` with its own `<canvas>`, in a **separate script block** reading `window.LF_MAP`, exposing `window.StarMap` (`show`/`hide`/`draw`/`setRoute`/`select`). The battle block is untouched.
- Systems drawn at their hex positions (even columns half a row lower), lanes thin (long jumps dashed), cyan home / orange-red enemy / grey neutral, icons for A/B starport, naval base, gas giant and belt (shown when zoomed in).
- Drag to pan, wheel to zoom about the cursor, tap a system for a details panel with jumps-to-goal (BFS over the lanes). Chronor and Regina ringed and labelled. Traveller attribution notice.
- Entry via a **Star map** button on the title card; Close or Esc returns.

### Decisions made

- Overlay + separate script block (not a rewrite of the battle canvas) keeps the self-contained-file and `file://` properties and leaves the `Sim` block bit-identical.
- `map.js` via `<script src>` rather than `fetch` — `fetch` of a local file is blocked over `file://`.

### Known issues / TODOs

- None at this phase; `setRoute(ids)` is present but only wired to the travelled route in Phase 3.

### How to test

Open `the-lost-fleet.html`, click **Star map**. Pan/zoom/tap a system; confirm Chronor reads "14 jumps to Regina", lanes and icons render, Close/Esc returns, and the battle still boots behind the overlay with no console errors.

---

## Campaign Phase 3: Campaign state, endpoints, save — 2026-12-24

Commit `b6e98ce`.

### What was built

**Game (`the-lost-fleet.html`):**
- `window.Campaign` (in the star-map block): a seeded `mulberry32` RNG picks a far-apart pair either side — an **enemy** home to start from and a **home** world (naval base or A/B starport) to reach, **8–12 jumps** apart; falls back to the Chronor→Regina anchors (14).
- State: `day`, `supplies` (6, max 8), `pos`, `startId`, `goal`, `visited` (the travelled route), `fleet` (26 ships: 4 BB / 9 CA / 13 DD, each with hull, missiles, fuel).
- Saved to `localStorage['oldlight-campaign']` after every action; **Export** downloads JSON, **Import** reads it back.
- Title card gains **New campaign** and **Resume** (shown only when a save exists). The map renders the fleet marker, the goal, the travelled route and the lit jump-lanes to reachable neighbours, plus a campaign HUD.

### Decisions made

- Randomized endpoints "either side" generalise `design/campaign.md`'s fixed Chronor→Regina story; the named anchors become the fallback.
- Save after every action (not on a timer) so a reload is always faithful.

### Known issues / TODOs

- None blocking; entering a system (Phase 4) and jumping (Phase 5) were the next steps.

### How to test

Open `the-lost-fleet.html` → **Star map** → **New campaign**. Seed 12345 gives Terra Nova (enemy) → Pixie (home), 12 jumps, repeatable. Confirm a different seed gives a different pair, Export/Import and Resume round-trip, and the console is clean.

---

## Campaign Phase 4: In-system view + jump points — 2026-12-24

Commit `e265907`.

### What was built

**Game (`the-lost-fleet.html`):** an interface-only campaign layer in the battle block (the `Sim` class is untouched).
- `window.game.beginSystem(opts)` starts the slow-sea solo sandbox as the **in-system view** and places **one jump point per neighbouring system** around the Sun at the real bearing to that neighbour (`Math.atan2(wy(nb)-wy(here), wx(nb)-wx(here))`, the hex direction on the map), at ~640 ls (the open Mars–Jupiter annulus) with a ±70 ls stagger. Each gate is a labelled diamond with a 15-ls dashed arrival ring.
- The fleet arrives at its **entry gate** facing inward (or below the Sun in the start system); `fit()` keeps every gate framed.
- A **sysbar** overlays the view; `nearestJump()` arms **"Jump → \<name>"** when the flagship is within 15 ls of a gate. "Star map" returns with the campaign intact.
- Star-map side: `enterSystem(id)` builds the bearings and calls `beginSystem`; an **"Enter system"** button appears in campaign mode.

### Decisions made

- Jump points are **fixed relative to the Sun** (no `bodyAt` integration): Lost Fleet lore, a stable nav target, and determinism.
- 15 ls "close" threshold matches the (deferred) battle ESCAPE rule, so they will share one code path.
- Gates at ~640 ls sit in the clean Mars–Jupiter annulus so a gate never fouls a planet's orbit circle.

### Known issues / TODOs

- Uses the full solar system for every system (bodies made system-specific in Phase 6).
- `jumpTo(dest)` was a stub (returns to the map); real jumping is Phase 5.

### How to test

New campaign (seed 12345) → **Enter system**. Confirm four labelled gates (Sheyou / Mizan-fel / Sansibar / Asmodeus) at distinct bearings, the fleet below the Sun; fly the flagship onto a gate and watch "Jump → \<name>" arm; **Star map** restores the campaign (pos 0511, 12 jumps home). Clean console.

---

## Campaign Phase 5: Jumping — 2026-12-24

Commit `23d3554`.

### What was built

**Game (`the-lost-fleet.html`):**
- `jumpTo(dest)` (star-map block) advances the campaign along a lane. The armed **"Jump → \<name>"** button calls `campaignSys.onJump(gate.id)` → `jumpTo`.
- Day cost from each lane's own metadata (`laneOf`/`jumpCost`): **1 hex = 4 days, 2 hex = 7, long = 10**. Each jump **spends one supply**; with none left it jumps anyway and every ship takes a hull hit.
- Sets `camp.entryLane = from` so you **arrive at the gate pointing back the way you came**, pushes `dest` onto `visited`, advances the day, saves, and calls `setCampaign` to keep the map in step.
- **Continuous traversal:** unless home is reached, it drops you straight into the destination system at the entry gate with an arrival line in the log.
- Reaching `camp.goal` sets `camp.won`, leaves the system, re-frames the map on the goal and shows a **★ Home** banner in the HUD. `camp.won` is set *before* `setCampaign` so the banner renders on the same pass.

### Decisions made

- "Merge formations within 15 ls, leave the rest behind" is the **ESCAPE battle mechanic** (deferred). In peaceful traversal nothing is left behind, and `beginSystem` rebuilds formations on arrival, so no consolidation step is needed yet.
- Wiring the real `camp.fleet` (carried hull/missiles/fuel) into the in-system formations is a later concern (battles).

### Known issues / TODOs

- The no-supply hull penalty as first written used `Math.round(hull * 0.9)`, which on a 0..1 fraction rounds back to 1 — i.e. a **no-op**. **Corrected in Phase 6** to `hull = max(0, hull - 0.1)`.

### How to test

New campaign (seed 12345) → Enter → fly onto a gate → **Jump**. Confirm Terra Nova → Sheyou costs 4 days and one supply, you arrive at Sheyou's entry gate, and the map underneath moves. Driving the shortest route reaches Pixie in 12 jumps with the ★ Home banner; New-campaign clears `won`; save/Resume preserves `pos`/`day`/`supplies`/`entryLane`.

---

## Campaign Phase 6: Per-system bodies + activities — 2026-12-24

Commit `fed5c01`.

### What was built

**Game (`the-lost-fleet.html`):**
- `shapeSystem(gasGiants, mainWorldIdx)` tailors the sandbox to each system right after `begin('solo')`: keep the Sun, one terrestrial **main world** (`['Mercury','Venus','Earth','Mars'][hash32(id) % 4]` — a stable per-id pick, so a system looks the same every visit and different systems differ) and the first **N gas giants** (`Jupiter`/`Saturn`/`Uranus`/`Neptune`) with their moons; prune the rest, then an orphan-moon sweep, and rebuild `BODN`.
- **Activities** render as sysbar buttons for what the system offers (`activitiesFor` / `applyActivity`), with a live **Day / Supplies / Hull** readout (`campReadout`):

  | Action | Shown when | Cost | Effect |
  |---|---|---|---|
  | Skim fuel | `gasGiants > 0` | 2 days | every ship `fuel = 1`, +2 supplies |
  | Mine belt | `belts > 0` | 3 days | +1 supply |
  | Field repairs | always | 4 days | ships under 0.70 hull → `min(0.70, hull+0.15)` |
  | Dock at port | A/B starport, not enemy | 5 days | hull/fuel = 1, missiles to class max, supplies = 8 |

- Supplies cap at 8; hull/fuel are 0..1 fractions; missiles are counts (`MISSMAX` = BB 5 / CA 4 / DD 2, matching `fleet0`).
- **Phase-5 fix carried here:** the no-supply jump penalty now does `hull = max(0, hull - 0.1)` instead of the no-op `Math.round(hull * 0.9)`.

### Decisions made

- Prune `sim.bodies` from the interface rather than touching the `Sim` class — safe because the sim indexes bodies live each step and nothing caches the pre-prune array, and the gates sit at ~640 ls regardless of which bodies survive.
- Raiding an enemy A/B port is a **battle**, so it stays deferred; the other four activities are peaceful and wired now.

### Known issues / TODOs

- Activities change `camp.fleet` stats (fuel/missiles/hull) that nothing consumes yet — they take effect once battles land (deferred).
- The in-system formations are still the scenario's default fleet, not the 26-ship `camp.fleet`; wiring the real fleet in is a battles-era task.

### How to test

New campaign (seed 12345) → Enter. Terra Nova (gasGiants 2) shows Sun + Mercury + Jupiter + Saturn + moons (11 bodies) and Skim/Mine/Repair (no port — enemy C-port); Skim takes supplies 6→8 and tops fuel. A neutral B-port with a gas giant (e.g. Quar) offers **Dock**, which restores a damaged fleet to full; Field repairs lifts a 0.5 ship to 0.65→0.70 and leaves a 0.9 ship untouched. A real jump into another system shows a different body count. Clean console.

---

## Campaign Phase 7: Assemble / rendezvous orders — 2026-12-24

Commit `4317e52`.

### What was built

**Game (`the-lost-fleet.html`):** a rendezvous order for the in-system view, built on a new "hold station" point primitive. The `Sim` class gains only the steer primitive; the rest is interface-only.

- **Hold primitive** in `Sim.steer()`'s `point` branch: a `point` order may carry `hold:true`. A held group eases to a genuine dead stop (proportional slow-down `vt = min(speed, √(2·JETS·0.8·d), d·0.012)` → no overshoot/hunting), then station-keeps on the omni thrusters, cancelling drift **and** gravity each step. Braking is done on the thrusters, not by flipping the bow 180° to point the main engine retro.
- **`fly()` bow rule** reworked so a trim (thruster) burn never swings the bow, and a stopped group with no enemy keeps its bow still: `to = (burning && !trim) ? atan2(dy,dx) : face ?? (v > .003 ? h : f)`. This, plus the proportional stop, removes the braking/station-keeping **flip-flop** and the fuel drain it caused (was burning ~70% of fuel oscillating on station; now ~94% retained).
- **`assemble(tx,ty,opts)`** sends the selected groups (or all) a `point{hold}` order on a ring around the target, each at its own cruise speed.
- **Gate targeting on the map:** clicking within ~26 px of a jump gate drafts a `point{hold}` order at that gate (auto-selecting *all* if nothing is selected), highlights the gate, and relabels the sysbar button `Assemble → <name>`.
- **"Hold station" / "Pass through" toggle** in the order bar (`#holdset`), shown only while a point order is drafted; flips `order.hold`.
- **`personal(i)` hold-ring:** when several groups share one held point, they fan into a **tight 5-ls ring** at the point (angles `-π/2 + k/n·2π`) instead of being scattered by their start-offset from the formation centroid — so they pack in near the gate centre, well inside the 15-ls zone, where celestial drift is negligible.
- **Tight jump arrivals:** `placeFleet(px,py,h,tight)` with `tight=true` (used by `beginSystem` on entry) makes the fleet **emerge together, stopped and holding**, in a 3.5-ls ring at the entry gate, facing inward — and collapses each group's history (position **and** `vx`/`vy`/`v`) to the arrival point so the staff's light-delayed picture shows them stopped at once, not still carrying jump speed. This fixes the "weird planning" seen when re-selecting the gate you are already holding in.
- **Readouts** (`vel()`, `arrow()`) use the frozen bow heading (`f`) rather than the velocity heading (`h`) when a group is stopped (`v ≤ .003`), so the speed line and the vector arrow stop flip-flopping.

### Decisions made

- **Hold near the gate centre, not at the 15-ls edge.** The 15-ls zone is the gravity-weak annulus where drift is negligible; packing groups into a small ring at the centre (3.5–5 ls) keeps them put without constant correction, which is what makes the thruster-only station-keep cheap on fuel.
- **Brake on thrusters, freeze the bow when stopped.** The flip-flop was three stacked causes (bow flip to retro-thrust, bow chasing micro-corrections, residual drift the bow tracked); fixing all three was needed for a clean dead stop.
- **Emerge from a jump already stopped.** Arriving at jump speed (~0.1 c) and *then* being told to hold forced the weak thrusters to bleed that speed, drawing a large brake-arc in both the plan preview and the flight. Emerging at `v=0` and holding removes the arc entirely; the history collapse also zeroes the seen speed the preview reads.
- **Point primitive in `Sim`, everything else in the interface.** Keeps the deterministic sim minimal and Node-runnable; the order UI, gate targeting and arrival placement stay in the battle block.

### Known issues / TODOs

- On a tight jump arrival the group's actual order is `point{hold}` but the UI's order record (`intents[i]`) is still the default course, so a just-arrived card reads "Holding course, 0.00c" rather than "Holding at point". Cosmetic only — functionally the group holds, and any new order overrides it.
- `assemble` fans groups onto a ring but does not yet sequence their departures; wings and main body set off independently.

### How to test

New campaign (seed 12345) → Enter → **Assemble at gate** (or click a gate). Confirm all three groups fly to a tight ring inside the gate's 15-ls zone and stop dead — no spin/flip-flop, bow steady, speed 0.00c, fuel ~94% after settling. Jump: the fleet emerges stopped and holding in a ~3.5-ls ring at the entry gate. Re-select the same gate while already holding in it: the plan preview stays within ~4.5 ls (no brake-arc loop) and pressing Send does not send them charging off. Clean console; `node` parse-check of all three script blocks passes 3/3.

---

## Campaign Phase 8: Per-system layouts — 2026-12-24

Design note: [`design/system-layouts.md`](design/system-layouts.md).

### What was built

Each campaign system is now built from its **own** Traveller data instead of being a pruned copy of Sol. The inhabited world sits in its star's habitable ("goldilocks") zone, set by the real spectral class.

**Build tooling:**
- Modified `build-map.js` — `parseTab` now also pulls the full UWP digits (`size`, `atmo`, `hydro`), the raw `stars` column (spectral class), the `worldCount` (`W`) and the travel `zone` (Amber/Red), via a Traveller extended-hex parser; all written through to `map.systems`. Regenerated `data/map.json` + `data/map.js` (153 systems, 300 lanes; all distance checks still pass).

**Game (`the-lost-fleet.html`):**
- `Sim.buildSystem(sys)` (in the DOM-free `simcode` block, beside `mkBodies`) — a pure, id-seeded generator returning bodies in the engine's existing `{name,gm,r,p,orb,w,a}` shape, plus `tex`/`type`. It places: the star with a habitable-zone radius from its spectral class (O/B 520 … G 380 … M 235, ±subclass, clamped 210–540); the **main world in that zone**, textured by atmosphere + water (garden/ocean/desert/hot/ice); `gasGiants` giants beyond the frost line (860/1180/1520/1950 ls) each with 1–4 moons; and filler worlds up to the system's world count, split inner (hot) and outer (cold). The jump-gate annulus (580–760 ls) is kept clear of every orbit by construction. Seeds its own RNG from the id, so it never perturbs battle determinism.
- Rewrote `shapeSystem(sys)` to call `sim.buildSystem` and rebuild `BODN`; `beginSystem`/`enterSystem` pass the full Traveller record as `opts.sys`.
- Textures chosen by **type**: `paintBody` and the body-picker look up `DISC`/`RINGS`/`BODY_COL` by `b.tex || b.name`, so generated worlds reuse the baked maps and Sol battles (no `tex`) render unchanged. Added `Pluto` (`plutomap1k.jpg`) as the cold-ice map.
- Removed the now-dead `GIANTS`/`TERRAS`/`MOONS` tables, the old prune `shapeSystem`, and the orphaned `hash32`.

### Decisions made

- **Generate, don't prune.** A per-system generator keyed on the id gives each system a distinct, repeatable layout while leaving the physics (`bodyAt`/`pull`/orbits/slingshots) untouched — the bodies just have different radii/masses/positions.
- **Spectral class drives the goldilocks distance** (the heart of the note). Using the real `Stars` column makes the habitable zone authentic and visibly different per system; compressed so it never reaches the gate band.
- **Keep the gate annulus (580–760) sacred.** The existing invariant (gates never foul an orbit) is preserved by clamping the HZ below it and placing giants above it; a Node test checks every body in every system.
- **Textures by type, not name.** A four-line lookup change reuses the proven texture pipeline for arbitrarily-named worlds, and is a no-op for Sol battles.
- **Full UWP re-extract** (vs. deriving from the few fields we had) — chosen for authentic world types and habitability; `map.js` grows modestly.

### Known issues / TODOs

- Phase B (visuals) not started: belt rings, a drawn HZ band, star colour/size by class, Amber/Red zone treatment.
- Phase C (gameplay) not started: activities requiring proximity to the relevant body; habitable worlds as objectives.
- `population`/`starport` affect only world *type*, not placement yet (a hostile main world is still drawn in the HZ).
- Belts are counted toward the world-count maths but not yet drawn.

### How to test

```bash
node build-map.js                                   # regenerate; expect 153 systems, 300 lanes, distance checks OK
node /path/to/test-buildsystem.js                   # generator suite: ALL CHECKS PASSED across 153 systems
#   (determinism, main world in HZ, gate band 580-760 clear, giant counts, no orphan moons)
```

In the browser: New campaign (seed 12345) → Enter. Terra Nova is a K2 dwarf → HZ ~325, garden main world in the zone, 2 giants + Mars-type inner worlds + a Pluto outer world. Jump to Sheyou (F4 → HZ ~465): a different layout with scorched inner Mercury worlds and a Jupiter. Zoom in: the Sun and planets render with their type textures; console is clean. Starting an **Empty sea** battle still shows the full, unchanged Sol.

---

## Campaign Phase 9: Tilted globe rendering — 2026-12-24

### What was built

Every planet, moon and sun is now drawn as if seen from **45° above its equator** — a 3/4 perspective — instead of the old flat, pole-on disc. The northern hemisphere and the polar cap face the viewer, with the equator pushed low and latitudes foreshortened as they recede toward the pole.

**Game (`the-lost-fleet.html`):**
- Rewrote `bakeDisc(img, size)` (the one-time equirectangular-map → disc bake). It now stacks ~96 horizontal bands whose vertical placement follows the orthographic `sin(lat − TILT)` curve and whose width is the circle's chord at that height, then closes the crown over the visible pole with the polar row sampled once. Result: latitudes −45°…+90° shown, correctly foreshortened, silhouette stays a clean sphere, no seam, no moiré.
- Added one tunable constant, `TILT` (default `45°`), that dials the viewing elevation.
- `paintBody`, the body-picker, the night-side terminator shading, and the rest of the pipeline are untouched — the discs are still square texture canvases drawn the same way.

### Decisions made

- **drawImage-only, by necessity.** Off `file://` Chrome throws on *both* `getImageData` (2D readback) and WebGL `texImage2D` (texture upload) for locally-loaded images, so a true per-pixel sphere warp is impossible while the game runs straight off disk. The band-stack is the best spherical look achievable with `drawImage` alone. (Confirmed both throws in-browser before committing to the approach.)
- **Exact where it counts, approximate where it doesn't.** The vertical/visibility axis is geometrically correct (which latitudes are visible, and their foreshortening); only longitude curvature is skipped, and the existing limb-darkening gradient hides it. For bodies a few-to-tens of pixels across this reads as a convincing tilted globe.
- **Close the crown with the polar row sampled once.** A first attempt pulled far-side content over the pole (visible seam); a second repeated the polar slice (venetian-blind moiré). Sampling the polar strip a single time, pole at the junction, removes both.
- **One constant, not per-body.** A single `TILT` keeps every body consistent and is trivial to retune (e.g. to 30° for a gentler view).

### Known issues / TODOs

- Longitude lines do not curve (no left/right convergence toward the limb); only noticeable on a very large close-up of a high-detail body, and softened by the limb shading.
- A faint latitude line can remain at the crown junction on the busiest textures (Moon, Jupiter); it reads as a polar feature rather than an artefact.
- The planet's rotation/longitude shown is fixed (the central map strip); bodies do not spin.

### How to test

```bash
# parse-check the three script blocks after editing
node -e 'const h=require("fs").readFileSync("the-lost-fleet.html","utf8");
  [...h.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].forEach((m,i)=>{try{new Function(m[1])}catch(e){console.log(i,e.message)}});'
```

In the browser: open `the-lost-fleet.html`, New campaign → Enter, and zoom into any planet. Each globe shows its northern hemisphere and polar cap from above (Earth-type worlds show the ice cap up top; gas giants show foreshortened bands), with the Sun-direction night side shaded on top. Console is clean. Verified against Earth/Mars/Jupiter/Moon discs and an in-game gas giant (Thengo V) with its moons.

---

## Campaign Phase 10: Planets from above + spin — 2026-12-25

### What was built

Because the tactical map is a 2D **top-down** view, the planets are now shown from directly above — a polar (azimuthal) projection — and they rotate.

**Game (`the-lost-fleet.html`):**
- `bakePolar(img, size, lon, out)` — a top-down bake: `K` meridian slivers, each a column of the equirectangular map (pole row → equator row) drawn as a radius (centre → rim) under `rotate(θ)`, so the **north pole sits at the centre, the equator at the rim, longitude around**. `lon` turns the globe. `drawWrap` draws each slice across the map's left/right seam so the spin is seamless.
- `GLOBE` constant — `'polar'` (default, from above) or `'tilt'` (the 45° 3/4 view from Phase 9); `bakeGlobe` dispatches, and the loader + `bodyDisc` go through it. One word switches the whole look.
- **Spin**: `bodyDisc(key, r, phase)` re-bakes a body each frame at `lon = (frameRT/SPIN_MS + phase)` **only when it is large on screen** (`r ≥ 10`), into one reused `spinScratch` canvas — so spin adds no per-body memory and is skipped for the many tiny/distant bodies. `frameRT` is wall-clock (set in `draw(rt)`), so time-compression and pause never spin a planet absurdly. `IMG[name]` keeps the source maps so a body can be re-baked at a new longitude.
- Settings gained a **Spin the planets** toggle (`settings.spin`, default on), beside Planet textures / Orbit lines.

### Decisions made

- **Top-down matches the game.** The map looks straight down on the orbital plane, so a planet seen from overhead (pole at centre) is the consistent view; the earlier 45° tilt is kept one constant away.
- **Spin by rotating the texture, not the physics.** The body model and `bodyAt` are untouched; spin is purely a render-time longitude offset in the bake.
- **Wall-clock spin.** Tying spin to real time (not `sim.t`) keeps it a calm, constant turn whatever the time-compression, and it keeps turning while paused (the RAF loop still draws).
- **Re-bake only big bodies, into one scratch canvas.** Bounds the cost (a handful of large bodies per frame) and the memory (zero growth); distant bodies that can't show a turn use the static disc.
- **`drawImage` only.** Off `file://` both `getImageData` and WebGL `texImage2D` throw, so the polar bake, like the tilt, is built purely from `drawImage` slivers.

### Known issues / TODOs

- A gas giant's concentric bands are nearly rotation-symmetric, so its spin is subtle (deliberate — the asymmetric features still carry it); worlds with continents/craters show it clearly.
- The pole is a convergence point, so the very centre is slightly smeared (natural for an overhead pole).
- `SPIN_MS` (one revolution ≈ 30 s) and spin direction are fixed constants; not per-body or data-driven.

### How to test

```bash
node -e 'const h=require("fs").readFileSync("the-lost-fleet.html","utf8");
  [...h.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].forEach((m,i)=>{try{new Function(m[1])}catch(e){console.log(i,e.message)}});'
```

In the browser: New campaign → Enter, zoom into any planet. It is drawn from above (polar cap at the centre, equator at the rim) and turns slowly; watch a continent/crater world to see the rotation plainly. Settings (cog) → toggle **Spin the planets** off to freeze them. Set `GLOBE = 'tilt'` in the source to get the 45° view back.

---

## Campaign Phase 11: Star map as a floating window — 2026-12-25

### What was built

The Spinward Marches star map is now a movable popup window instead of a full-screen takeover, and the stale "Enter system" button label is fixed.

**Game (`the-lost-fleet.html`):**
- `#starmap` restyled from `inset:0` full-screen to a centred, bordered, rounded, shadowed **floating window** (`min(980px,92vw) × min(700px,88vh)`); its absolutely-positioned children (canvas, HUD, info, legend, note) now lay out inside the window unchanged. Added `#sm-backdrop`, a dimmed full-screen layer behind it.
- `#sm-top` became a **draggable title bar** (pointer drag moves the window, clamped on screen so the buttons stay reachable).
- Opened from inside a system (the sysbar **Star map** button → `StarMap.openOver()`), the map now overlays the **live** system — which keeps running underneath — instead of calling `onLeave()` and tearing the system down.
- **Button fix**: the enter button reads **"Back to system"** and simply hides the overlay (returning to the live system) when a system is live (`window.game.campaignSys`), and **"Enter system"** (and enters) when the map is opened from the title card with no system live. Close / Esc / backdrop-click also dismiss.

### Decisions made

- **Overlay, don't leave.** Glancing at the map shouldn't destroy and rebuild the system (losing positions and clock). Keeping the sim alive under a floating window is both the nicer UX and what makes "Back to system" meaningful.
- **`#starmap` *is* the window.** The existing `resize()` reads `wrap.getBoundingClientRect()`, so making `#starmap` itself the sized box (rather than wrapping a new inner element) kept the canvas-sizing code unchanged; the backdrop is a separate sibling.
- **Context-aware label from `window.game.campaignSys`.** The one honest signal for "am I already in a system" already crossed the block boundary, so the label and the button's action both key off it.
- **Re-centre on open, clamp on drag.** Predictable position each open, but the window can't be lost off-screen.

### Known issues / TODOs

- The window does not remember where it was dragged between opens (re-centres each time) — intentional, but could be made sticky.
- No resize handle; the window is a fixed (viewport-relative) size.
- Clicking a *different* system on the map still only shows its info — you reach other systems by jumping along lanes from inside a system, not by "entering" from the map.

### How to test

In the browser: New campaign → Enter a system. Click **Star map** on the sysbar: the map opens as a floating window over the still-running system (dimmed behind), and the button reads **Back to system**. Drag the window by its title bar. Click **Back to system** (or Close / Esc / the backdrop) — you return to the exact live system, not a rebuilt one. From the title card (no system entered), open the map: the button reads **Enter system** and entering builds the system as before.

---

## Campaign Phase 12: Gravity routing + losses that stick — 2026-12-25

### What was built

Two campaign bugs, both surfaced by a single playthrough: a formation flew into the Sun while assembling at a jump point on the star's far side, and then the destroyed formation reappeared after the jump.

**Game (`the-lost-fleet.html`) — Sun capture (bug 1):**
- `Sim.berth(b, speed)` — new keep-clear radius sized by a body's **mass** plus three margins: `Math.max(22, 2·b.r + 6, 1.7·speed²/ACC) + 170·b.gm`. The `170·b.gm` term is the mass stand-off (~78–85 ls for the Sun, gm 0.25); the `1.7·speed²/ACC` term is a turn-margin so a fast formation begins its arc early enough to make the turn; the flat `22` floor keeps even the small, light inner planets clear. Replaces the old `2·b.r + 6` in `dodge`, which gave the small-radius/deep-well Sun barely 34 ls.
- `Sim.dodge(g, want, speed)` rewritten around `berth`: each steering tick it lead-projects every massive body, finds the nearest one whose berth circle the run-ahead would cut, and re-aims `want` at that circle's tangent (left or right, whichever is closer to the original heading). Iterates up to 6 times so it threads past several bodies in one pass. Applies to **every** body with appreciable mass, not just the Sun.
- `Sim.wellFloor(g)` — new safeguard: whenever the formation is deep inside a well (within 1.7× a body's berth), it holds at least **1.25× escape speed** (`1.25·sqrt(2·gm/d)`), i.e. a hyperbolic flyby. This is what actually stops a slow formation (an "Assemble at gate" order creeps as it arrives) from being captured into orbit — an earlier floor at ~orbital speed produced a lasso around the Sun. Applied in both the common steering path and the `point`+`hold` branch.

**Game (`the-lost-fleet.html`) — losses that stick (bug 2):**
- Campaign roster is now **named formations** (`camp.formations = [{name, ships:[{cls,hull,missiles,fuel}]}]`), replacing the flat `camp.fleet`. `FORM0` matches the sim's default three (Main body 10 / Left wing 8 / Right wing 8 = 26). Helpers: `ship0`, `formations0`, `fleetShips`, `fleetSpec`, `ensureFormations` (v1→v2 save migration), `fleetHull`.
- `reconcileFormations()` — on leaving or jumping, keeps per formation and class only as many of its ships as survived in the live sim; a formation wiped out is dropped. Called at the top of `jumpTo` and in `backToMap`.
- `Sim` constructor + `begin()` take an optional `fleet` spec; in `'solo'` it spawns those formations instead of the hardcoded three. `beginSystem` passes `opts.fleet`, and `enterSystem` supplies `fleetSpec()` — so a system is entered with only the formations still alive.
- `window.game.playerSurvivors()` — exposes each live player formation's surviving ships (by class) to the campaign side.
- `applyActivity` / `jumpTo` hull and fuel loops now iterate `fleetShips(camp)`; the HUD shows "N ships, M formations".

### Decisions made

- **Berth by mass, not radius.** The failure was a mass/radius mismatch (the Sun is light-radius but heavy). A mass stand-off (`170·gm`) is the right physical scale. A first attempt instead scaled the whole berth by `1/v²` and told the formation to "hold cruise and not settle while diverting"; at low speed the berth ballooned past the approach distance, the tangent geometry degenerated, and the forecast paths looped — reverted wholesale. A separate "if caught inside a berth, run straight out (base+π)" branch produced spirals and was also reverted.
- **Two separate speed terms, for two separate failures.** A *fast* formation fails by turn radius (it can't pivot onto the tangent in time), so the berth carries a `1.7·v²/ACC` turn-margin that widens with speed. A *slow* formation fails by capture (thrusters can't hold it off a deep well), so `wellFloor` floors its speed at a hyperbolic flyby. The floor was first set near *orbital* speed, which made the formation lasso the Sun; `1.25×` *escape* speed is the fix.
- **Arc around, don't nudge.** Per the request: route *around* the obstruction (aim at the berth tangent each tick) and carry on to the destination, rather than deflecting off a straight line and slowing into the well.
- **Losses stick; wear does not (yet).** The chosen scope: a destroyed formation stays destroyed and the next system spawns the survivors, but battle damage is not written back into the roster and ships respawn full-hulled. Full two-way hull/ammo sync was deliberately deferred.
- **Reconcile by formation name.** Entry names the sim's groups from the roster, so leaving can match them back by name. A formation the sim has but the roster doesn't (born from an in-system split/merge) is carried in fresh.

### Known issues / TODOs

- **Gas-giant moon cluster at crawl speed.** A formation *ordered to crawl* (≤0.03c) can still clip a gas giant's dense moon swarm at some bearings: dodging a moon steers it toward the giant, and vice-versa. Two reactive fixes were tried (shadowing the moons; growing the planet's berth to cover them) — one wrecked *more* bodies and lassoed, the other stopped formations settling at the gate — and both were reverted. A robust fix needs precomputed per-system no-go zones rather than per-tick steering; scoped as a separate follow-up. The Sun capture (the actually-reported bug) is fully fixed at every speed.
- Battle damage (hull, missiles, fuel spent in a fight) still does not carry into the next system — only losses do. Full sync is the deferred follow-up.
- Merging/splitting formations in-system renames groups, so reconciliation falls back to carrying the renamed group in fresh (correct ship count, but its campaign hull resets to full and the name changes).
- Spin/`SPIN_MS`, gas-giant subtlety and the star-map drag-position items from Phases 10–11 remain open.

### How to test

Browser (Sun capture, `file://`): drive the real campaign — `window.game.assemble(tx, ty, {speed})` to send all three formations to a gate on the Sun's far side, then poll `window.game.sim.groups` for each formation's min distance to the Sun and whether it wrecked (`g.dead`). Sweep cruise speeds 0.02–0.15c × bearings around the Sun (full gate-to-gate transit). Expect **zero wrecks** at every speed with the Sun in the lane (the old `2·b.r+6` clearance captures a 0.1c formation), min distance to the Sun ~77–108 ls, clean wide arcs (no loop, no orbit-lasso), all formations arriving. Node single-formation tests pass misleadingly — the Sun capture only reproduces with the full 3-formation + planets system, so verify in-browser.

The remaining edge: a full-system sweep (5 speeds × 7 bearings) clears 34/35; the lone failure is a 0.03c formation clipping Jupiter's moon cluster — see Known issues.

Browser (losses stick, `file://`): New campaign → **Enter system** → confirm 3 formations. In the console, mark every ship of one group dead (`window.game.sim` → a side-0 group → `s.dead = sim.t`). Leave via the map (**Back to system**/`onLeave`) → `window.Campaign.state.formations` has dropped that formation. **Enter** the next system → `window.game.playerSurvivors()` shows only the survivors; the dead group does not reappear. Migration: an old `version:1` save with a flat `fleet` resumes into three named formations (26 → 10/8/8) with no flat `fleet` left.

---

## Campaign Phase 13: Battle wear carries over — 2026-12-25

### What was built

The second half of "losses stick" (Phase 12 carried only the losses). A system's survivors used to return for the next fight full-hulled, rearmed and refuelled; now each survivor keeps its post-battle condition, and the next system spawns it that way.

**Game (`the-lost-fleet.html`):**
- `Sim.applyWear(g, w, fuel)` — new method. Given a per-class queue of `{h: hull fraction, m: missiles}` and a fuel fraction, it stamps each freshly spawned ship's `hull`/`miss` and the group's `fuel`, then pops the full-condition t=0 history snapshot and re-records, so the staff's first picture of the formation is truthful.
- Modified `Sim.add(...)` — now returns the group `g` (so the constructor can wear it).
- Modified the constructor's player spawn — each fleet entry is now `[name, y, classlist, wear, fuel]`; when `wear` is present it calls `applyWear`. Default spawn (no fleet / no wear) is unchanged and full.
- Modified `playerSurvivors()` — each surviving ship now reports `{cls, hull (0..1), missiles}` and each formation reports its `fuel` (0..1), instead of just class strings.
- Modified `fleetSpec()` — builds, per formation, a per-class `{h, m}` wear queue and an average `fuel` fraction, appended to the spawn tuple. Falls back to full for any ship missing a field (old saves).
- Modified `reconcileFormations()` — the live sim is now the single source of truth for survivors *and* their condition: each surviving formation is rebuilt from `playerSurvivors()` (hull, missiles, fuel), dropping the old "keep the healthiest existing roster objects" heuristic, which Phase 12 only needed because the sim didn't track pre-battle hull.

### Decisions made

- **The sim is the source of truth, both directions.** Rather than reconcile the roster against itself, the condition round-trips through the sim: roster → `fleetSpec` → `applyWear` on spawn → battle → `playerSurvivors` → `reconcileFormations` → roster. This makes accumulation across many systems automatic and removes the Phase 12 healthiest-survive heuristic.
- **Spawn damaged, not just record damaged.** The chosen option was explicitly "ships currently respawn full-hulled" as the thing to fix — so damage had to flow *into* the next battle, not only show in the HUD. `applyWear` stamps the spawned ships so a battered fleet fights battered.
- **Fuel is per-group in the sim, per-ship in the roster.** The sim tracks one `g.fuel` per formation; the roster stores a `fuel` fraction on every ship. `fleetSpec` averages the formation's ships to one group fuel; `reconcile` writes the one group fuel back onto every ship. In practice they stay uniform (repairs/skim/port set them equally).
- **Alignment by class queue, not by ship identity.** Ships of a class are interchangeable, so `applyWear` consumes a per-class FIFO queue rather than trying to match individual ship ids through the sim's value-sort.

### Known issues / TODOs

- Fuel is now **consumed in-system and carried out**, where before every entry refilled the tank. A fleet can arrive low and need a gas giant (Skim) or an A/B port before long manoeuvres. This is intended (it gives Skim a purpose) but is a balance lever worth watching — jumping itself still costs supplies, not fuel, so a dry fleet is never hard-stranded.
- Shields are not carried over (they regenerate in-battle anyway, so there is nothing meaningful to persist).
- The in-system split/merge rename issue from Phase 12 is unchanged: a renamed group is carried in with its *current* sim condition (now correct for hull/ammo/fuel) but under its new name.

### How to test

Node (unit, `applyWear`): extract the first `<script>` block, build `new Sim('solo', 1, {skill:.65}, 3, fleet)` with a fleet spec carrying `{h, m}` wear and a fuel fraction, and assert each ship's `hull`/`miss` and the group's `fuel` match, the t=0 snapshot is rewritten (one hist entry, averaged hull), and a no-wear spawn is full.

```bash
node /tmp/.../wear-test.js   # ALL PASS
```

Browser (full loop, `file://`): `Campaign.create(seed)` → `Campaign.enter()` → in `window.game.sim` damage some side-0 ships (`s.hull`, `s.miss`), kill a few (`s.dead = sim.t`), wipe one formation entirely, burn a group's `g.fuel`. `window.game.campaignSys.onLeave()` → `Campaign.state.formations` shows the survivors with their reduced hull/missiles and the formation's fuel, and the wiped formation is gone. `Campaign.enter()` again → `window.game.sim` spawns each ship **at that damaged condition** (not full). Verified: Main body 10→7 (BB 50%/2 missiles, fuel 0.4), Left wing wiped → absent, Right wing CA at 30%/fuel 0.9; console clean.

---

## Campaign Phase 14: Skim requires orbiting a gas giant — 2026-12-25

### What was built

Refuelling by skimming a gas giant used to be available anywhere in a system that merely contained one. Now it is gated on a formation actually being in orbit around a gas-giant body — the natural complement to fuel now being consumed and carried between systems (Phase 13).

**Game (`the-lost-fleet.html`):**
- `orbitingGiant()` — new predicate (exposed on `window.game`): true when a side-0 formation's current order is `orbit` on a `type:'giant'` body and it is established on the ring (distance to the giant ≤ `1.4·r + b.r`, so it is circling, not still flying in). Orbiting a non-giant body does not count.
- Modified `syncSysbar()` — each frame, finds the Skim button (`#sysacts [data-act="skim"]`) and sets `disabled = !orbitingGiant()`, with a title hint ("Skim this gas giant for fuel" / "Order a formation to orbit a gas giant first"). The button therefore unlocks live the moment a formation settles into orbit.
- Modified `renderSysbar()` — activity buttons now carry `data-act="<id>"`; the Skim button starts disabled unless already orbiting a giant.
- Modified `applyActivity('skim')` — re-checks `window.game.orbitingGiant()` and refuses with a message if not orbiting, so the gate holds even if the button is pressed while locked.

### Decisions made

- **Gate availability, keep the effect.** The request was that Skim be *possible* only from orbit; the effect is unchanged (whole-fleet refuel, +2 supplies, 2 days). Per-formation refuelling (only the orbiting formation tops off) is a plausible future refinement but was out of scope.
- **"In orbit" means established, not merely ordered.** Having an orbit order queued while light-minutes away should not unlock Skim, so the predicate requires proximity to the ring (`≤ 1.4·r + b.r`), which cleanly separates "circling" from "approaching".
- **Defence in depth.** The button is disabled *and* `applyActivity` re-checks, because the button is rebuilt on entry and toggled per-frame; a double-check costs nothing and keeps the rule from depending on UI state alone.
- **Giants identified by `type:'giant'`.** `buildSystem` already tags gas giants this way (moons are `type:'moon'`), so no new body flag was needed.

### Known issues / TODOs

- Skim still refuels the whole fleet even though only one formation is at the giant. If per-formation fuel becomes a concern, restrict the top-off to formations currently orbiting a giant.
- Mine (belt) and the other activities are not position-gated; only Skim was requested. Mining could get the same treatment (orbit/visit a belt) later if desired.

### How to test

Browser (`file://`): enter a system with a gas giant (`window.game.orbitingGiant()` is `false`, the Skim button is present but `disabled`). `window.game.campaignSys.onActivity('skim')` while not orbiting → refused with "Order a formation into orbit around a gas giant before skimming its fuel", fuel/day/supplies unchanged. Order a formation to `{type:'orbit', target:<giant index>}` and place it on the ring → `orbitingGiant()` becomes `true` and the button enables within a frame. Click Skim → fuel tops to full, +2 supplies, +2 days. Verified end-to-end in a real campaign (Riverland, 4 giants); orbiting a non-giant planet does not unlock it.

---

## Campaign Phase 15: Body picker follows the current system — 2026-12-25

### What was built

A bug fix. The Orbit/Slingshot **body** popup in the order bar listed the default sandbox solar system (Mercury, Venus, …) instead of the bodies of the system the fleet was actually in, so you could not reliably target the current system's gas giant — which the new Skim-from-orbit rule (Phase 14) depends on.

**Game (`the-lost-fleet.html`):**
- Modified `beginSystem()` — after `shapeSystem()` swaps in the system's own bodies, it now re-runs `mkOrders()` (which rebuilds the body picker from `sim.bodies`) and clears the cached popup option row (`#poprow`'s `dataset.pop`) so an already-opened picker refreshes for the new bodies.

### Decisions made

- **Root cause was call ordering.** `begin()` builds the order controls — including the body list, `pops('body', sim.bodies.map(...))` — from `sim.bodies`, but `beginSystem()` calls `shapeSystem()` to install the real system layout *after* `begin()` returns. So the picker captured the constructor's default `mkBodies()` sandbox set. Rebuilding the controls after the swap is the direct fix; reordering `begin`/`beginSystem` would have been more invasive.
- **Clear the paint cache too.** `paintPop()` only rebuilds the option row when the open popup's id changes, so a picker opened in a previous system would otherwise show stale options even after `mkOrders()` reassigned the list. Clearing `#poprow`'s `dataset.pop` forces a rebuild on next open.
- **The controls array reads the sync live.** The order-controls array calls `() => bodySync()` against the module-level `bodySync`, which `mkOrders()` reassigns — so re-running `mkOrders()` is enough; the array picks up the new closure without being rebuilt.

### Known issues / TODOs

- None specific to this fix. (Other activities' position-gating and per-formation fuel from Phase 14 remain the open items.)

### How to test

Browser (`file://`): enter a campaign system, select a formation, choose the **Orbit** (or **Sling**) manoeuvre to enable the body button, and open it — the list is this system's bodies (e.g. "Riverland IV" and its moons), not Mercury/Venus. Move to another system and open it again — it shows the new system's bodies with no leftovers from the previous one. Verified by reading the popup's option labels directly: Riverland's 21 bodies, then Farpoint's, `hasMercury:false`, no cross-system leftovers; console clean.

---

## Campaign Phase 16: Reliable (railed) orbits — 2026-12-25

### What was built

A bug fix / redesign. Ordering a formation to **Orbit** a planet made it hunt — speed and heading jittered and it never settled on a ring — worst around small, light worlds. The orbit is now dependable.

**Game (`the-lost-fleet.html`):**
- Rewrote the `orbit` branch of `Sim.steer()` as a two-phase manoeuvre:
  - **Capture** (distance `> 1.8·r`): unchanged in spirit — brake inward on the main engine, already swinging the right way, so it arrives at the ring without overshooting.
  - **Hold** (at the ring): **railed**. Each tick the formation's angle advances a fixed step and its velocity is set so the next step lands exactly on that ring point, centred on where the body will be next tick (`bodyAt(b, t+1)`). It walks the circle on rails, like the bodies themselves.
- Ring speed `vt = min(chase, sqrt(b.gm + JETS·r), sqrt(b.gm + 0.75·JETS·r)·orbitMul)` — sized to what gravity plus the thrusters can actually hold (`v²/r ≤ b.gm/r + JETS`), scaled by the orbit-speed setting and capped at cruise.
- Station-keeping draws a trickle of fuel (`min(correction, JETS)` per tick), never more than the thrusters would cost.

### Decisions made

- **Railed hold, not a velocity controller.** The old hold aimed at the physical orbit speed `sqrt(b.gm/r)`, which for a light world is so small the formation (arriving far faster) could never bleed down to it; the thruster-limited controller overshot and oscillated. A position-driven rail can't oscillate — it is defined by where the formation should *be*, not by a velocity error to chase. This matches the game's existing "bodies are never integrated, their position is computed from time" model, extended to a held formation.
- **Bypass the thruster limiter for the hold correction.** `fly()` caps the per-tick velocity change at `JETS`, which is far too slow to track a ring from a standing start — that was why an earlier thrust-limited kinematic attempt settled ~40% too wide and still wobbled. The hold instead sets velocity directly (minus the gravity the step will add), so the rail is exact. Capture still uses `fly()` (real braking).
- **Hold speed sized to be holdable.** Even though the hold is railed, `vt` is kept within `sqrt(b.gm + JETS·r)` so the motion stays physically plausible (a formation that could in principle hold that ring) rather than an arbitrary fast spin.
- **Slingshot left alone.** Only Orbit was unreliable; the sling order is a separate branch and works.

### Known issues / TODOs

- The hold is kinematic, so it ignores a formation's incoming momentum at the capture→hold handoff (it snaps onto the ring velocity within a tick). Imperceptible under time compression, but it is not a physically integrated capture.
- `orbitMul` (the orbit-speed setting) scales `vt` up to the holdable cap; beyond that it has no further effect.

### How to test

Node (unit): extract the first `<script>` block, build `new Sim('solo', …)`, park a formation ~2.2·r out from a body, order `{type:'orbit', target:i, r}`, step, and measure distance stability over ~1400 ticks. Expect the mean distance ≈ the ring and spread (max−min)/mean < ~1%, with real angular progress, for Mercury (tiny), Earth and Jupiter at close and wide rings.

```bash
node /tmp/.../orbit-test.js   # ALL OK: steady ring, no crash, real angular progress
```

Browser (`file://`): enter a system, order a formation to Orbit a planet — it brakes in and settles onto a clean, steady ring (no speed/heading jitter), verified by sampling distance-to-body (Riverland garden world, ring 60 → 60.0 ls, spread 0.1%, holding ~0.14c).

---

## Campaign Phase 17: A continuous campaign clock — 2026-12-25

### What was built

The campaign date only advanced on jumps; time spent maneuvering inside a system never moved it, and the in-system clock reset to 0 on every entry — so time felt like it reset and didn't persist between systems or plays. The campaign now runs one continuous clock.

**Game (`the-lost-fleet.html`):**
- `camp.clock` — the campaign's running time in **seconds** (the sim's own unit; a day is `DAY = 86400`). Replaces the whole-day `camp.day` counter as the source of truth. `camp.day` is still written into the save as a human-readable derived value.
- Helpers: `curSim()`, `unbanked()` (in-system seconds not yet folded in), `liveSecs()` (= `camp.clock` + unbanked), `bankTime()` (folds the in-system time elapsed so far into `camp.clock`, tracked by `lastBankT` so it is banked once, never twice), `fmtDay()` (→ "Day D, Hh").
- `campReadout()`, the HUD Day field, and the win banner now derive from `liveSecs()`; `syncSysbar()` refreshes the sysbar readout each frame (via a new `getReadout` opt), so the date ticks up live as you maneuver.
- `bankTime()` is called on leave (`backToMap`) and jump (`jumpTo`) before the sim is torn down; jumps and activities add their days as `camp.clock += n*DAY`. `enterSystem` resets `lastBankT = 0` for the fresh in-system session, so entering continues the clock rather than resetting it.
- `save()` / `exportCampaign()` persist `liveSecs()` (so a mid-system save keeps the maneuver time) without disturbing the in-memory baseline. `setCampaign()` migrates an older save with no `clock` via `clock = (day||0)*DAY`.

### Decisions made

- **Seconds as the unit, 86400 per day.** The sim already counts in seconds (a light-second of distance = a second of time at c). Crossing a system at 0.1c is minutes-to-hours, i.e. a small fraction of a day, so maneuvering adds hours while jumps stay the dominant ~7-day costs — no rebalancing needed. Heavy time-compression lets the player deliberately fast-forward days, which is the point.
- **Baseline + unbanked, banked once.** `camp.clock` holds time up to the start of the current in-system session; the live date adds `sim.t - lastBankT`. Banking folds that delta in and advances `lastBankT`, so re-banking (an activity then a jump, say) never double-counts. `Math.max(0, …)` guards the transient at a system handoff where a fresh `sim.t` (0) is below `lastBankT`.
- **Save writes the live value, memory keeps the baseline.** `save()` serializes `liveSecs()` so reloading mid-maneuver keeps the time, but leaves `camp.clock` in memory as the baseline — avoiding a double-count on the next real bank.

### Known issues / TODOs

- Between an activity and leaving, maneuver time is only persisted on the next `save()` (activities and jumps/leaves all save), or on reload via the live-value save. There is no periodic autosave, so a crash (not a reload) mid-maneuver with no action taken could lose that session's seconds. A `beforeunload`/interval autosave is a cheap future add if needed.
- `camp.day` remains in the save as a derived convenience; nothing reads it back (the clock is authoritative).

### How to test

Browser (`file://`): `Campaign.create(seed)` → clock 0. `Campaign.enter()`, advance `window.game.sim.t` (e.g. to 90000 = 25h), let a frame run → the sysbar reads "Day 1, 1h" live. `window.game.campaignSys.onLeave()` → `Campaign.state.clock` banks the elapsed (e.g. 43200 = 0.5 day). Re-enter and maneuver more → the date continues (no reset to 0); leave again → no double-count. `Campaign.save()` mid-system writes the live clock (reload keeps it). `Campaign.setCampaign({…, day:5})` with no `clock` migrates to `clock = 5*86400`. All verified, console clean.

---

## Campaign Phase 18: Autosave on close — 2026-12-25

### What was built

Closes the last persistence gap left by Phase 17: time spent maneuvering was only saved on an action (activity/jump/leave), so a close or reload mid-maneuver with nothing done could lose that session's seconds.

**Game (`the-lost-fleet.html`):**
- Registered an `autosave` handler on both `beforeunload` and `pagehide` that calls `save()` when a campaign is active. Because `save()` persists `liveSecs()` (clock + un-banked in-system time) without mutating the in-memory baseline, the live date is kept and nothing is double-counted.

### Decisions made

- **Both `beforeunload` and `pagehide`.** `beforeunload` can be skipped (bfcache, some mobile paths), so `pagehide` is registered too; both call the same lightweight saver. For a `file://` desktop game either is usually enough, but registering both is free insurance.
- **Reuse `save()`, don't bank.** The handler does not call `bankTime()` — it just lets `save()` serialize the live value. Banking on unload could corrupt the baseline if the unload is cancelled; a plain save is idempotent and safe.

### Known issues / TODOs

- Still no periodic interval autosave; the unload handlers cover close/reload, which is the realistic loss case. An interval save is a trivial future add if a hard crash (no unload event) ever proves a problem.

### How to test

Browser (`file://`): `Campaign.create(seed)` → `Campaign.enter()`, advance `window.game.sim.t` (e.g. to 108000 = 1.25 days) without any activity/jump, then `dispatchEvent(new Event('pagehide'))` (or `'beforeunload'`) → the saved `oldlight-campaign.clock` now reflects the maneuvering time (1.25 days), while `Campaign.state.clock` (the in-memory baseline) stays unchanged. Verified for both events; console clean.

---

## Campaign Phase 19: Assemble routes to the gate — 2026-12-25

### What was built

Fixes a real routing bug: ordering the fleet to assemble at a jump-off (or clicking a gate with formations selected) sent formations wandering off — the main body the wrong way entirely, a wing overshooting past the gate — and, depending on the geometry, they often never settled on the gate at all.

**Game (`the-lost-fleet.html`):**
- Reworked the `point` + `hold` branch of `Sim.steer()` (the order `assemble()` and a gate click issue). The hold used to slow or turn **only on the thrusters** (`JETS`, ~1/7 of the main engine). Because `fly()` only applies the small per-tick correction it needs, the weak thruster cap bit only when a *large* correction was due — which is exactly a formation told to reverse cruise-speed momentum: it coasted up to ~`v²/2·JETS` (≈100 ls at cruise) the wrong way before the jets could turn it.
- New behaviour: when the formation is far out (`d > 40`) **and** its current way projected at the target is below `0.8·vt` (badly misaligned), it now sets `want`/`speed` and falls through to the common **main-engine** course path — pointing the bow at the target and driving there, swinging the whole velocity round in a single turn. Once it is roughly tracking toward the target it hands back to the gentle thruster hold for the final approach and station-keeping.
- Guarded the non-hold waypoint line (`else if (d < 35) …`) so the hold branch's `want`/`speed` are not overwritten when it cruises in on the main engine.

### Decisions made

- **Main engine only for the big correction, thrusters for the settle.** The thruster-only hold was a deliberate anti-flip-flop choice (bow stays forward, no 180° brake-flip at the destination). Rather than throw that away, the main engine is engaged *only* while far out and badly misaligned — the exact case the jets can't handle — so the steady approach and the dead-stop hold are unchanged and still never flip-flop.
- **`0.8·vt` misalignment gate.** Projecting current velocity on the target direction and comparing to `0.8·vt` catches "moving the wrong way / sideways / much too slow toward the target" in one scalar. Above it, the formation is already tracking, so the gentle thruster path takes over — no chattering of substance, since one main-engine tick lifts a misaligned formation back over the threshold.
- Orbit, plain course, and non-hold waypoints are untouched by design; only the hold branch changed.

### Known issues / TODOs

- Formations routing around the Sun can still clip a little inside the star's *berth* (not the star itself) on a tight arc — pre-existing `dodge()`/`wellFloor()` behaviour, no wrecks, unchanged by this fix.
- The misalignment path uses the formation's cruise `speed`; a formation with almost no fuel still turns slowly (physics, not a steering bug).

### How to test

Browser (`file://`), with a throwaway campaign (back up `localStorage['oldlight-campaign']` first — a `Campaign.create()` overwrites it):

```js
Campaign.create(); const id = Campaign.state.startId;
Campaign.enter(id);                 // wait a couple of animation frames for the sim to build
const g = window.game, sim = g.sim; g.setRate(0);
const sun = sim.bodies.find(b => b.type === 'star');
const gate = g.campaignSys.jumps[0];
// put the 3 formations on the FAR side of the Sun from the gate, flying AWAY from it, at 0.12–0.17c
// then: g.assemble(gate.x, gate.y);  and step sim.step() ~16000  times.
```

Expected (verified): all three converge on the gate (incl. the Sun directly between fleet and gate), max wrong-way drift ≤ 10 ls (was ~100 ls / outright stalls), none wreck on the Sun; and a formation parked next to a gate at rest holds station within ~0.3 ls with **zero** bow-reversals and zero residual speed. Node: `node orbit-test.js` still reports exact ring radii (orbit unaffected); all four `<script>` blocks parse (4/4). Console clean.

---

## Campaign Phase 20: Readable star-map labels — 2026-12-25

### What was built

System names on the strategic star map were barely readable, even at maximum zoom.

**Game (`the-lost-fleet.html`, star-map block):**
- Added two helpers next to `draw()`: `mapSize(base)` returns a font size that grows with `cam.s` (zoom), clamped to `[base, base+5]`; `haloText(t,x,y,color,size,weight)` strokes a dark halo (`rgba(3,7,12,.92)`, round join, width `size/4`) behind the fill so labels stay legible over the lanes.
- Routed all five label draws through `haloText`: ordinary system names (now `mapSize(11)`, alpha .96, was flat 9px/alpha .72), the `mark()` labels (home/start), the `your fleet` tag, and the no-campaign home/enemy anchors.

### Decisions made

- **Grow-with-zoom, capped.** The map clamps `cam.s` to `[0.2, 5]`, so a flat font never got bigger however far you zoomed — the root of "barely readable at max zoom". `mapSize` ties size to zoom but caps the gain at +5px so labels never dominate the dots; at the overview they are only ~0.2px over base.
- **Halo instead of a bigger solid font alone.** A dark stroke behind the text buys contrast against both the dark background and the semi-transparent lanes without enlarging the footprint — the same trick the battle view's `label()` already uses.
- **Overview clutter unchanged.** Ordinary names still only appear for `important` systems or at `cam.s > 1.35`, so the zoomed-out view labels just the few anchors, as before.

### Known issues / TODOs

- No per-label collision avoidance; at mid-zoom with all 153 systems named, adjacent labels can still overlap (pre-existing). The halo makes overlaps more legible but does not declutter them.

### How to test

Open the map (campaign → **Star map**, or `window.StarMap.openOver()`), zoom in to the cap with the wheel: system names render ~15px with a dark outline and are clearly readable; zoom out to the overview and only the important anchors are labelled (no new clutter). Parse 4/4, console clean.

---

## Campaign Phase 21: No weaving past a planet — 2026-12-25

### What was built

A formation flying past a body — worst near a system's clustered gas giants — would weave back and forth, bleed speed, and sometimes get stuck circling or never pass at all (the "excessive flip-flop" reported from a screencast of a fleet passing Vilis).

**Game (`the-lost-fleet.html`, `Sim.dodge`):**
- `dodge()` aims along a body's tangent when a straight run would cut inside its berth. It picked which of the two tangents (either side of the body) by the **goal bearing** `want`. Head-on, the goal sits exactly between the two tangents, so the pick was a near-tie that gravity's per-tick nudges flipped — and with several giants near the path, the *nearest blocker itself* flipped from tick to tick, swinging the fleet to and fro and bleeding its way.
- Now the tie is broken by the fleet's **current heading** (`g.v > .02 ? g.h : want`) for the primary (`k === 0`) body: once the fleet leans one way its heading leans that way, so the same tangent stays nearer and it holds one clean arc. Refinement passes for secondary bodies still aim by the goal.

### Decisions made

- **Heading-referenced, not a stored committed side.** An earlier attempt kept a committed side (and even forced the committed body) in group state. It did kill the weave but was too rigid: it made a fast fleet *circle the Sun* for ~10k ticks, overshoot a gate and fly off, or in one geometry steer *into* a giant. Referencing the heading is self-committing (the fleet's own turn reinforces the choice) yet stateless, so it never locks the fleet into circling a body or away from its goal, and it needs no new fields or lapse logic.
- **Only the primary (k=0) body uses the heading.** Secondary bodies in the 6-pass refinement still choose by the goal bearing, so the arc still curves back toward the destination.

### Known issues / TODOs

- A fleet squeezing *just inside* a gas giant's berth at low speed (≈15 ls off-path at 0.10c) still wobbles its **bow** (the icon facing) while it nearly stalls, though the **trajectory** stays smooth and it clears the body. Acceptable edge case; not the reported weave.
- Passing a giant that sits partly off a near-head-on path can route a wide arc (≈200 ls) around it — clean and collision-free, just not the shortest way by.

### How to test

Node (deterministic), compares a cruise past a planet before/after:

```bash
node /tmp/.../dodge-test2.js   # formation at 0.10c toward a jump point past a planet
```

A gas-giant pass (Jupiter, gm 0.09) drops from ~22 heading reversals and never getting past, to ~1 reversal and a clean arc (minDist stays well outside the body). Browser: enter a system with gas giants, place a formation cruising at 0.10c toward a jump point past one, `sim.step()` ~6000× — it rounds the giant in one arc and reaches the point. Regressions verified unchanged: `orbit-test.js` exact rings; `gate-test.js` all three far-side-gate cases arrive (the wrong-way/Sun-between case now clears the Sun wider, 70 vs 35 ls); assemble-to-gate all three formations arrive; parse 4/4; console clean.

---

## Campaign Phase 22: Clearer map lanes and body labels — 2026-12-25

### What was built

Two readability tweaks requested from screenshots: the star-map jump lanes were hard to see, and the in-system body names were dim and mostly absent at play zoom.

**Game (`the-lost-fleet.html`):**
- `StarMap.draw` (lanes) — jump lanes go from 1 px to **1.6 px** and lighter: solid jumps `rgba(120,150,170,.26)` → `rgba(152,180,200,.42)`, dashed long jumps `rgba(127,215,255,.22)` → `rgba(150,222,255,.36)`. The network reads clearly without overpowering the system dots.
- Tactical `draw` (body labels) — heavenly bodies were named in dim steel-grey `#6f8aa0` only once their disc grew past 4 px. They now use the fleet-group label style (Saira weight-500 + dark halo) with a hierarchy: the **star and gas giants** (`!b.p || b.r >= 7`) as bright `#d6e6f2` at 14 px, **other planets** as softer `#aec6d6` at 13 px, named from a lower zoom (`r > 3`); **moons** (`b.p && b.p.p`) stay gated at `r > 6` so they only appear when zoomed right in.

### Decisions made

- **Gas giants kept canonical.** A system shows the gas-giant count its Traveller PBG data gives — 99 of 153 systems have 1–4, but some (Vilis, Lanth, Saurus, Asgard) genuinely have none. The `buildSystem` → render path already carries this through correctly; no change made. Declined to guarantee a giant per system, which would diverge from the source data and trivialise the "Skim fuel" activity's scarcity.
- **Landmark vs. planet tint by structure, not name.** `!b.p` (the star) and `b.r >= 7` (gas giants) are the landmarks; moons are detected as `b.p && b.p.p` (a parent that itself orbits). This works for both the campaign `buildSystem` bodies (which set `type`) and the sandbox `mkBodies` bodies (which don't), so no reliance on the `type` field.
- **Moons stay gated high (`r > 6`).** `label()` has no collision avoidance (only `tag()` does), so naming every moon at mid-zoom would overlap; gating them to close zoom keeps the field clean.

### Known issues / TODOs

- `label()` still has no inter-label collision avoidance, so two planets whose discs nearly coincide on screen can overlap their names. Rare (bodies sit on distinct orbits) and unchanged by this phase.

### How to test

Open the campaign star map (**Star map**): the jump lanes are visibly thicker and lighter against the dark background, both solid and dashed, without washing out the system dots. Enter a system and watch the body names: the Sun and any gas giants show bright at 14 px, other planets softer at 13 px, both in the fleet-group font with a dark halo; zoom in and the inner planets pick up names (`r > 3`), zoom further and moons appear (`r > 6`). Enter a gas-giant system (e.g. Ghandi, Garda-Vilis, Tavonni) to confirm giants render and are labelled; Vilis shows none, as its data dictates. Parse 4/4; console clean.

---

## Campaign Phase 23: Step 0 safety net — tests, build and source split — 2026-12-25

### What was built

Step 0 of `next_steps.md`: version control, a Node test safety net, and the single file split into source files — strictly a *relocation*, so the built game is byte-for-byte identical to the proof-of-concept.

**Tooling:**
- `build.js` — concatenates the `src/` slices back into `the-lost-fleet.html`. Byte-identical rebuild (same SHA256 as the `proof-of-concept` tag).
- `src/shell-head.html`, `src/config.js`, `src/sim.js`, `src/shell-mid-1.html`, `src/interface.js`, `src/shell-mid-2.html`, `src/campaign.js`, `src/shell-tail.html` — contiguous slices of the original file (shells hold markup + script tags; `.js` files hold the code).

**Tests (`node test/run.js`):**
- `test/lib/load-sim.js` — extracts the `Sim` class from the built HTML.
- `test/lib/load-campaign.js` — runs the real campaign block headless against a small test-only DOM/canvas/`localStorage` stub.
- `test/lib/run-battle.js`, `test/lib/snapshot.js` — run a fixed battle to a deterministic stop and snapshot its final state.
- `test/config.js` — the frozen fixtures (5 battles, 1 campaign in 3 forms).
- `test/battle.test.js`, `test/campaign.test.js`, `test/soak.test.js`, `test/run.js`.
- `test/capture-golden.js` → `test/golden/battles.json`, `test/golden/campaign.json` — the references, captured from the proof-of-concept build.

**Docs:** `spec.md` §2 (architecture now built from `src/`) and §12 (the test suite) updated.

### Decisions made

- **Relocation only, byte-identical.** The file is cut into contiguous slices whose concatenation reproduces it exactly; nothing is reordered or renamed. This is the safety net's own proof — the rebuild matches the tag's SHA256. Consequence: the generated file carries no "do not edit" banner (a banner would change the bytes); the workflow is documented instead.
- **`config.js` is the contiguous top-of-sim constants only.** `RULES`, `SYS_R`, `DAY` and other tunables stay beside their code; moving them into one config file would reorder bytes and break the byte-identical rebuild. Full consolidation is deferred to a later, non-byte-identical step.
- **Battle admiral stays in `sim.js`; interface and drawing stay together.** Splitting the admiral into its own file or separating drawing would be restructuring (changing the form of the code), not relocation — out of scope for this step by agreement.
- **Campaign tested through the public `window.Campaign` API** with a test-only DOM stub, rather than reimplementing its state logic — the test exercises the real code. Deeper in-system/jump coverage waits for Step 1, when battles are wired into the campaign.
- **Golden references captured before any code moved**, so the suite proves the split changed nothing.

### Known issues / TODOs

- Tunables remain scattered (`RULES`, `SYS_R`, `DAY`, …); true "one config file" consolidation is deferred because it is a code move, not a relocation.
- The campaign test covers create / migrate / save-reload round-trip, not an in-system play-through or a jump (those need the battle↔campaign handoff from Step 1).
- No balance testing here — the suite guards reproducibility and persistence, not fun.
- `the-lost-fleet.html` is now a build artefact kept in the repo (so it still opens directly); remember to `node build.js` after editing `src/`.

### How to test

```bash
node build.js                 # rebuild the single file from src/
sha256sum the-lost-fleet.html # matches the proof-of-concept tag
git diff --stat the-lost-fleet.html   # empty: byte-identical
node test/run.js              # 12 checks: 5 battles, 6 campaign, 1 soak — all pass
```

---

## Campaign Phase 24: Leaner end-of-battle card + Quick duel — 2026-12-26

### What was built

**Frontend (vanilla HTML/CSS/JS):**
- Modified `src/shell-head.html` — the review button and a new **Main menu** button (`#tomenu`) now share one row (`#endrow`); the campaign block moved below with id `#camprow`. New CSS hides the campaign/scenario/replay rows in `.summary` mode, shows "Main menu" only there, and styles the two end buttons as a matched pair. Added a **Quick duel** start button (`data-sc="demo"`). Changelog bumped to v30.
- Modified `src/interface.js` — the loss/draw/won outcome card now **adds** the `summary` class (lean layout) instead of removing it; new `#tomenu` handler expands the card back to the full menu; the "Enemy fleet sighted" line finds the first enemy formation instead of assuming formation index 3.

**Simulation:**
- Modified `src/sim.js` — new `demo` scenario: the player keeps the default three formations, the enemy is a single group (Alpha). `even`/`hard`/`solo` untouched.

**Build:**
- `the-lost-fleet.html` — rebuilt from `src/` by `node build.js`.

### Decisions made

- After a battle, the card shows only the two sensible exits — "Back to the map" / "Look at the map" and "Main menu" — on one bottom row. New campaign / Resume / Browse map were confusing stacked over a result, so they now live only behind "Main menu".
- Reused the existing `.summary` state (previously the slow-sea win only) for **every** battle end, so win, loss and draw share one layout and one CSS path.
- "Main menu" expands the same card rather than navigating away, so the battle stays live behind it and "Back to the map" still returns to it.
- Quick duel keeps the player's full fleet and only shrinks the enemy to one group (as asked), so nothing changes for the player's side; it is a fast way to reach the end-of-battle screens.
- **Not a new rule set.** The demo scenario is additive and does not change how `even`/`hard`/`solo` play, so the golden battle references still match — tests stay at 12/12.

### Known issues / TODOs

- Quick duel is 26-vs-10, so it almost always ends in a win; it is meant for exercising the win screen quickly, not for testing losses (force a loss via Outnumbered, or by withholding orders).
- The lean loss/draw card no longer offers the scenario buttons directly — starting another battle is one extra click (Main menu, then a scenario).

### How to test

```bash
node build.js && node test/run.js      # 12/12 pass
```
Then open `the-lost-fleet.html` from `file://`:
- Start card → **Quick duel**: your three formations vs one enemy group; the fight ends quickly.
- On a win, the card shows **Back to the map** + **Main menu** only, on one row.
- **Main menu** expands to the full menu (scenarios, campaign, replays); **Back to the map** dismisses the card.
- Loss and draw share the same lean layout (title changes to "Your fleet is broken" / "The fleets break off").

---

## Step 0.5: Reflow — two-door menu + out-of-reach ending — 2026-12-26

Design brief: [`design/game-flow.md`](design/game-flow.md). Agreed before Step 1 so the campaign builds onto a settled flow.

### What was built

**Frontend (vanilla HTML/CSS/JS):**
- Modified `src/shell-head.html` — the start card is now the **main menu**: two doors (`#doors`), Campaign (`#newcamp`/`#resumecamp`/`#tomap`) and Single battle (`#tosetup`), with a Practice & replays row (`#replays`, now also holding Empty sea and Quick duel). New **setup card** (`#setupcard`) holds the Slow sea toggle, the admiral picker (`#admiral`), the advice, the Even/Outnumbered toggle (`#setmatch`) and Start/Back. Added `#offclk` (the break-off countdown) beside the clock; renamed the bar's New button to **Menu**. New `.summary` CSS hides `#doors`/`#replabel`/`#replays`. Fixed a latent bug: `#sysbar[hidden]{display:none}` (the `#sysbar` id rule had been beating the bare `[hidden]` attribute). Changelog bumped to v31.
- Modified `src/interface.js` — extracted `startBattle()`; added `showMenu()`, the setup-card wiring (`#tosetup`/`#setupback`/`#startbattle`/`#setmatch`, `matchSc`); the bar's Menu button (`#again`) now calls `window.Campaign.leaveToMenu()` when a campaign system is live, then shows the menu; the end-card title says "The enemy is out of reach" under a disengage rule set; the clock row shows `sim.disengageLeft()`; boot starts an idle `solo` sandbox; the slow-sea default rule is now 4; keyboard input is also ignored while the setup card is up.
- Modified `src/campaign.js` — new `leaveToMenu()` (reconcile losses/wear, bank time, leave the system, save, hide the map) exposed on `window.Campaign`, so the Menu button preserves a campaign.

**Simulation:**
- Modified `src/sim.js` — new **rule set 4** (`RULES[4] = {...RULES[3], disengage:true, offclock:1800}`). `trackReach()` (run each step only when `R.disengage`) maintains `offSince`; `disengageLeft()` reports the seconds left; `outcome()` ends in a draw once the break-off clock expires instead of using the timer-based `spent()`. Rules 1–3 are untouched.
- Modified `src/config.js` — added `CLOSE_EPS` (the enemy-velocity-toward-you threshold that counts as "closing").

**Build:**
- `the-lost-fleet.html` — rebuilt from `src/` by `node build.js`.

### Decisions made

- **Two doors, a separate setup card** (user's choice): Campaign and Single battle are the player's two real choices, so the menu leads with them; the sea/admiral/match settings move to their own card with one explicit Start, instead of the old "pick a match button = start" shortcut.
- **A single battle just starts** (user's choice): no warning when a campaign is saved — the save lives in `localStorage` untouched, so Resume brings it back. The Menu button banks + saves + leaves a live campaign system first, which is what actually protects the campaign.
- **Out-of-reach ending in a new rule set** so rules 1–3 replay bit-for-bit and the golden tests stay valid. The disengage test uses the longest weapon's reach (`MISSILE`, ~60 ls) and whether an enemy's own velocity carries it toward your fleet.
- **The break-off clock resets only on the enemy's move** (user's choice): an enemy re-entering gunnery range or turning/burning back toward you resets it; your own pursuit never does, so a stern-chase you cannot win ends.
- **Idle boot sandbox** so no battle "waits" behind the menu; a `solo` scene gives the map something to draw.

### Known issues / TODOs

- The out-of-reach test reads true positions/velocities (like the existing draw), a documented truth-leak (`spec.md` §13); moving it onto the flagship's delayed picture is deferred.
- `offclock` (1,800 s) is a first guess — tune once the campaign battles exist.
- The **Escape** ending, the in-system threat strip and the star-map tweaks in `game-flow.md` are Step 1+.
- Open sea (rule 2) keeps its old timer-draw; only the slow sea gained the out-of-reach ending.

### How to test

```bash
node build.js && node test/run.js      # 12/12 pass (rules 1–3 unchanged; soak still finishes)
```
Then open `the-lost-fleet.html` from `file://`:
- Main menu shows **Campaign** and **Single battle** as two doors; **Set up a battle** opens the setup card (sea, admiral, Even/Outnumbered, Start).
- Start a slow-sea battle → it runs as rule 4 (`window.game.sim.rules === 4`).
- Let two fleets drift apart with no orders: a **⏳ breaking off** countdown appears by the clock; turn back toward them and it resets; let it reach zero and the battle ends **"The enemy is out of reach"**.
- New campaign → Enter system → press **Menu**: the campaign is saved (Resume still offered) and the in-system bar is gone; starting a single battle leaves the save untouched.

---
