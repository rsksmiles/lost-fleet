# Campaign + star map — implementation plan

Derived from the two preserved briefs, `star_map.md` and `campaign.md`,
and the live game in `last-frontier.html`. Those briefs stay the source
of requirements; this file is the build plan and records the design
decisions taken on 2026-12-24. Canonical whole-game spec remains
`spec.md`; update it as phases land.

## Scope for now

Build, in order: **star map → campaign state → traversing a system to a
jump point → jumping**. Enemy fleets, battles + ESCAPE, campaign scoring
and the auto-balance harness are **deferred** on purpose (campaign.md
Steps 4–8). Single battles must keep working exactly as they do.

## Architecture decision — stay a self-contained canvas app (not Next.js)

Considered migrating to a Next.js multi-page app; decided against it.

- Both heavy screens are `<canvas>` with an imperative `requestAnimation-
  Frame` loop (battle/system view, and the star map per `star_map.md`).
  A DOM framework contributes nothing to a canvas game loop.
- It would break three valued, deliberate properties: one self-contained
  file, runs straight off `file://`, and the `Sim` block extracts and runs
  in Node for tests. Replays/learning admiral depend on bit-identical sim
  behaviour (the `det.*` math); a transpile/bundle step is risk for no
  gameplay gain.
- "Multiple pages" here means **screens of a state machine**
  (`screen = 'map' | 'system' | 'battle'`), which the game already does
  with shown/hidden cards. "System" and "battle" are the *same* canvas in
  two modes, not two pages.

**Working layout:** keep one file, add a self-contained `Campaign` module
and the new screens as script blocks; the battle-sim block (`#simcode`)
stays untouched. If tooling/size ever demands it, the right later step is
**Vite + vanilla ES modules**, not Next; a hosted product (accounts,
shared replays, multiplayer — all "not built") is the only thing that
would justify a web-app shell, and even then the sim stays a
framework-agnostic canvas engine.

## Design resolutions

- **Jump points are fixed relative to the Sun** (they do not orbit). One
  per outgoing lane, at a fixed radius just inside the map edge, at the
  **bearing matching the hex direction to that destination system**, with
  a small per-lane radius stagger so near-parallel lanes do not overlap.
  3 lanes → 3 jump points in 3 directions (as in the books). You arrive at
  the lane you came through. Rationale: Lost Fleet lore (stable jump points
  pointing toward the linked star), a stable nav target to traverse to, and
  determinism/simplicity (no `bodyAt` integration).
- **"Close" to jump = within 15 ls** of a jump point the Jump control
  unlocks — the same threshold as the battle ESCAPE rule, so they share one
  code path later.
- **Merge + jump:** jumping consolidates every formation inside the 15 ls
  zone into one formation on arrival; formations outside are left behind
  (this is the ESCAPE mechanic, built early). In peaceful traversal you
  gather the fleet first.
- **Trade routes = the lanes in `map.json`.** Reachable destinations from a
  system are its lane neighbours. "Jump capability 2 hexes" is the cap that
  builds the lane set (1-hex always; 2-hex only if an endpoint is
  important; plus "long jump" links that keep the map connected). Off-lane
  jumps could be added later at higher cost.
- **Endpoints "either side":** each campaign the seed picks a far-apart
  pair — start = an enemy (Zhodani) home on the low-column side, goal = a
  home (Imperial) world on the high-column side. Generalises the fixed
  story; **Chronor (0304, enemy) → Regina (1910, home)** are the named
  anchors / fallback. (A deliberate change from `campaign.md`'s fixed
  story.) Hypernet gates ignored for now, per the brief and the user.

## Phases

1. **Map-data pipeline** — `build-map.js` (Node, run with `-I`, paths as
   args) reads `data/spinward-{A,B,C}.tab` → `data/map.json`: columns by
   header name; `id`/`starport`/`population`/`belts`/`gasGiants`/`navalBase`
   /`side`/`important` per `star_map.md` Step 2; hex distance; lanes; join
   components with "long jump"; trim to 40–60 systems and an 8–12-jump
   shortest route with ≥3 distinct routes; keep some dead ends; never cut
   the map in two. Print worlds, lanes, shortest route, dead ends and any
   cut-vertex. Validate the distance checks (0103→0202=1, 0101→0202=2,
   0304→1910=16).
2. **Star-map view** — full-screen canvas in the game's thin-line style:
   systems at hex positions, lanes (long jumps dashed), cyan/orange-red/grey
   sides, icons for starport A/B, naval base, gas giant, belt; pan/zoom/tap,
   tap-for-details with jumps-to-goal, route travelled, Traveller
   attribution notice. Render + navigate `map.json` only.
3. **Campaign state + endpoints + save** — `Campaign` module: seed → pick
   start/goal; init fleet (ships, hull, missiles, fuel, supplies = 6, max 8),
   day = 0, visited = [start]. Save after every action; Export/Import;
   reload-identical. Map shows position, goal and reachable neighbours.
4. **In-system view + jump points** — entering a system builds the
   traversal sandbox (reuse the `solo` rule-3 Sim + full solar system *for
   now*) with fixed jump points drawn as labelled rings; arrive at the entry
   jump point; fly across.
5. **Jumping** — within 15 ls a Jump control lists accessible destinations;
   choosing one consolidates formations, spends 1 supply (or −10% hull if
   none), advances the day (4/7/10/1 by jump length), marks visited, returns
   to the star map, then drops you at the destination's matching entry jump
   point. Save each jump.
6. **Per-system bodies (`mkSystem`) + activities** — deterministic body set
   per system from its Traveller data (gas giants, belt, main world) so
   systems differ; wire skim-fuel / mine / repair / port with their day
   costs (campaign.md Step 3).

**Deferred:** enemy fleets & news-by-light (Step 4); battles + ESCAPE as a
new rule set (Step 5); campaign learning admiral (Step 6); win/lose +
route replay (Step 7); 50-run auto-balance (Step 8).

## Phase 2 — star-map view (done, 2026-12-24)

A full-screen overlay (`#starmap`) with its own canvas, in a **separate
script block** that reads `window.LF_MAP` (loaded via `<script
src="data/map.js">`) and exposes `window.StarMap` (`show/hide/draw/
setRoute/select`). The battle block is untouched. Systems at hex positions
(even columns half a row lower), lanes thin (long jumps dashed), cyan home
/ orange-red enemy / grey neutral, icons for A/B starport, naval base, gas
giant, belt (shown when zoomed in). Drag to pan, wheel to zoom about the
cursor, tap a system for a details panel with jumps-to-Regina (BFS over the
lanes). Chronor and Regina are ringed and labelled. Entry: the **Star map**
button on the title card; Close or Esc returns. `setRoute(ids)` draws the
travelled route (wired in Phase 3). Verified in the browser: fits the whole
sector, Chronor reads "14 jumps to Regina", no console errors, battle still
boots behind the overlay.

## Phase 6 — per-system bodies + activities (done, 2026-12-24)

**Bodies differ per system.** `beginSystem` now calls `shapeSystem(gasGiants,
mainWorldIdx)` right after `begin('solo')`: it keeps the Sun, **one terrestrial
main world** (`['Mercury','Venus','Earth','Mars'][hash32(id) % 4]` — a stable
per-id pick, so a system looks the same every visit and different systems
differ) and the first **N gas giants** from
`['Jupiter','Saturn','Uranus','Neptune']` where N is the world's Traveller
gas-giant count, each with its moons; everything else is pruned
(`sim.bodies = sim.bodies.filter(...)`, then an orphan-moon sweep), and `BODN`
is rebuilt. Pruning the array is safe because the sim indexes bodies live each
step and nothing caches the pre-prune array; the gates sit at ~640 ls
regardless. The `Sim` class is untouched — this is all interface-side.

**Activities** (`campaign.md` step 3) render as sysbar buttons for what the
system offers, built by `activitiesFor(sys)` and applied by `applyActivity(id)`
(both in the star-map block, which owns `camp`):

| Action | Shown when | Cost | Effect |
|---|---|---|---|
| Skim fuel | `gasGiants > 0` | 2 days | every ship `fuel = 1`, +2 supplies |
| Mine belt | `belts > 0` | 3 days | +1 supply |
| Field repairs | always | 4 days | ships under 0.70 hull → `min(0.70, hull+0.15)` |
| Dock at port | A/B starport, not enemy | 5 days | hull/fuel = 1, missiles to class max, supplies = 8 |

Supplies cap at 8; hull/fuel are **0..1 fractions**; missiles are counts
(`MISSMAX` = BB 5 / CA 4 / DD 2, matching `fleet0`). Each action advances
`camp.day`, saves, calls `setCampaign`, and returns `{note, readout}`; the
battle block logs the note and updates the sysbar's **Day / Supplies / Hull**
readout (`campReadout`). Raiding an enemy A/B port is a **battle** and stays
deferred.

**Phase-5 fix carried here:** the no-supply jump penalty used
`Math.round(hull * 0.9)` which, on a 0..1 fraction, rounds back to 1 — a no-op.
It now does `hull = max(0, hull - 0.1)`.

Verified in-browser (seed 12345): Terra Nova (gasGiants 2) → Sun + Mercury +
Jupiter + Saturn + their moons (11 bodies), activities Skim/Mine/Repair (no
port: enemy C-port); Skim takes supplies 6→8 (capped), day +2, all fuel full;
Quar (neutral B, 1 gas giant) → Sun + Venus + Jupiter (+moons, 7 bodies) and
offers Dock, which restores a 0.4-hull/0.2-fuel/0-missile fleet to full +5
days; Field repairs lifts a 0.5 ship to 0.65→0.70 and leaves a 0.9 ship
untouched; a real proximity jump into Sheyou shows a different body count (8).
Clean console.

## Phase 5 — jumping (done, 2026-12-24)

`jumpTo(dest)` in the star-map block advances the campaign along a lane. The
armed **"Jump → <name>"** button (set when the flagship is within 15 ls of a
gate) calls `campaignSys.onJump(gate.id)` → `jumpTo`. Day cost by jump length
from the lane's own metadata (`laneOf`/`jumpCost`): **1 hex = 4 days, 2 hex =
7, long = 10** (per `campaign.md`). Each jump **spends one supply**; with none
left it still jumps but **every ship loses 10 % hull** (`camp.fleet[*].hull
*= 0.9`). It sets `camp.entryLane = from` so you **arrive at the gate pointing
back the way you came** (`beginSystem` picks that gate as the entry when it's a
neighbour), pushes `dest` onto `visited`, advances `day`, saves, and calls
`setCampaign` to keep the star map in step. Then — unless home is reached — it
calls `enterSystem(dest, note)` for **continuous traversal**: you drop straight
into the destination system at the entry gate, with an arrival line in the
system log. Reaching `camp.goal` sets `camp.won`, leaves the system, re-frames
the map on the goal and shows a **★ Home** banner in the campaign HUD (the
Enter-system button is hidden). `camp.won` is set *before* `setCampaign` so the
HUD renders the banner on the same pass.

Design note: the brief's "merge formations within 15 ls, leave the rest
behind" is the **ESCAPE battle mechanic** (deferred with battles). In peaceful
traversal nothing is left behind, and `beginSystem` rebuilds the standard
formations on arrival, so no consolidation step is needed yet. Wiring the
actual `camp.fleet` (26 ships, carried hull/missiles/fuel) into the in-system
formations is a Phase 6+ concern.

Verified in-browser (seed 12345): one real proximity+button jump
Terra Nova→Sheyou (day 0→4, supplies 6→5, entryLane 0511, dropped into
Sheyou); then a scripted shortest-path drive to the goal — a full **12-jump**
Terra Nova→Pixie run, **arriving exactly on each entry gate (dist 0)**, the
no-supply −10 % hull penalty kicking in once supplies hit 0, the ★ Home banner
and hidden Enter button on win, New-campaign clearing `won`, and
save/Resume preserving `pos`/`day`/`supplies`/`entryLane`. Clean console.

## Phase 4 — in-system view + jump points (done, 2026-12-24)

The battle block gains an interface-only campaign layer (the `Sim` class is
untouched). `window.game.beginSystem(opts)` starts the slow-sea solo sandbox
(the full solar system, no enemy) as the **in-system view**, and places
**one jump point per neighbouring system** around the Sun at the real bearing
to that neighbour — `Math.atan2(wy(nb)-wy(here), wx(nb)-wx(here))`, the hex
direction on the star map — so the gate you fly to lines up with where that
system sits on the map. Gates sit at **~640 ls** (the open Mars–Jupiter
annulus, where no planet's orbit circle falls, so a gate never fouls a body)
with a ±70 ls radius stagger so near-parallel lanes don't overlap. Each is a
labelled diamond with a **15-ls dashed arrival ring**. The fleet arrives at
its **entry gate** (the lane it jumped in by) facing inward; in the start
system it begins just below the Sun facing in. `fit()` keeps every gate in
frame while traversing.

A **sysbar** (system name, Jump button, Star map button) overlays the battle
view; `nearestJump()` arms **"Jump → <name>"** when the flagship formation is
within 15 ls of a gate (true position, like the ESCAPE rule), checked each
frame. "Star map" calls `leaveSystem()` and returns to the overlay with the
campaign intact. Star-map side: `enterSystem(id)` builds the neighbour
bearings and calls `beginSystem`; an **"Enter system"** button appears in the
star-map bar in campaign mode; `jumpTo(dest)` is a Phase-5 stub (returns to
the map for now). Verified in-browser (seed 12345, Terra Nova): entering
shows 22 bodies + 4 labelled gates (Sheyou/Mizan-fel/Sansibar/Asmodeus) at
distinct bearings, fleet below the Sun; moving the flagship onto the Asmodeus
gate arms "Jump → Asmodeus"; "Star map" restores the campaign (pos 0511,
12 jumps home); clean console.

Jumping (advancing the campaign — consuming the gate, moving `pos`, spending
a supply, re-deriving reachability) is **Phase 5**.

## Phase 3 — campaign state, endpoints, save (done, 2026-12-24)

`window.Campaign` (in the star-map block): seeded `mulberry32` RNG picks a
far-apart pair either side — an **enemy** home to start from and a **home**
world (naval base or A/B starport) to reach, **8–12 jumps** apart; falls
back to the Chronor→Regina anchors (14). State carries `day`, `supplies`
(6, max 8), `pos`, `startId`, `goal`, `visited` (the travelled route) and
`fleet` (26 ships: 4 BB / 9 CA / 13 DD, each with hull, missiles, fuel).
Saved to `localStorage['oldlight-campaign']` after every action; Export
downloads JSON, Import reads it back. Title card gains **New campaign** and
**Resume** (shown only when a save exists). The map renders the fleet
marker, goal, travelled route and the lit jump-lanes to reachable
neighbours, plus a campaign HUD. Verified in-browser: seed 12345 →
Terra Nova (enemy) → Pixie (home), 12 jumps, deterministic on repeat; a
different seed gives a different pair; Resume round-trips; clean console.
Entering a system (Phase 4) and jumping (Phase 5) are next. (Phase 4 done.)

## Phase 1 — map pipeline (done, 2026-12-24)

`build-map.js` reads `data/spinward-{A,B,C,E,F,G}.tab` and writes
`data/map.json` (inspection) and `data/map.js` (`window.LF_MAP`, loaded by
a script tag — `fetch()` of a local file is blocked over `file://`).

Decisions forced by the real geography, with rationale:

- **Six subsectors, not three.** `star_map.md` lists only A/B/C, but also
  demands ≥3 routes home. A/B/C is the coreward strip; its only
  Chronor→Regina path is a corridor with mid-map bridges (Whenge–Indo,
  Emerald–Plaven). Adding the rimward row **E/F/G** gives real depth. Even
  so, this corner of the Marches has **rifts**: the min-cut stays 1, so
  strict edge-disjoint triple-routes do not exist in real data here — the
  canonical alternates loop through the whole sector. We treat the handful
  of **chokepoints** as a feature (strategic gates the enemy guards later),
  record them in `map.json`, and rely on **randomized endpoints** for
  replay variety rather than forcing three routes for the fixed pair.
- **No aggressive trim; keep the full map (~153 systems).** Almost every
  interior world is a cut-vertex, so trimming toward 40–60 stalls or
  dismantles the corridor and bloats the route with detours (observed:
  14 → 25 jumps). The 40–60 cap belonged to the old fixed-single-route
  design; with randomized endpoints a bigger map is an asset. `build-map.js`
  only tidies a few far-flung unimportant dead ends.

Result: **153 systems** (home 82, enemy 23, neutral 48), 300 lanes
(1-hex 124, 2-hex 170, long 6), one connected component, degrees 1–10
(3–6 typical, so plenty of local route choice). Chronor→Regina **14 jumps**
on the direct corridor; chokepoints **Whenge, Indo, Emerald, Plaven**.
Distance checks 0103→0202=1, 0101→0202=2, 0304→1910=16 all pass. Phase 3
endpoint selection will pick far-apart enemy/home pairs with an 8–12-jump
separation; Chronor→Regina stays the extreme reference anchor.
