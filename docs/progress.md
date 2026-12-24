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
