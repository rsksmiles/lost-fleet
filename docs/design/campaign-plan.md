# Campaign + star map — design record & roadmap

Design decisions and the forward roadmap for the campaign + star-map
initiative. The two source briefs are [`campaign.md`](campaign.md) and
[`star-map.md`](star-map.md); the canonical whole-game spec is
[`../spec.md`](../spec.md). **What has shipped is logged in
[`../progress.md`](../progress.md)** — this file holds intent and decisions, not
a progress log.

## Status

The core loop is built and shipped (campaign Phases 1–6, all 2026-12-24): the
star map, campaign state with randomized endpoints and save/resume, entering a
system and traversing to its jump points, jumping along a lane, and per-system
bodies with peaceful activities. Per-phase detail is in
[`../progress.md`](../progress.md). What remains is the **Deferred** block at the
end of this file. Single battles must keep working exactly as they do.

## Architecture decision — stay a self-contained canvas app (not Next.js)

Considered migrating to a Next.js multi-page app; decided against it.

- Both heavy screens are `<canvas>` with an imperative `requestAnimation-
  Frame` loop (battle/system view, and the star map per `star-map.md`).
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
  (this is the ESCAPE mechanic, built with battles). In peaceful traversal
  you gather the fleet first.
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

## Deferred — the next initiatives

Pushed back on purpose (`campaign.md` steps 4–8). In rough build order:

- **Enemy fleets & news-by-light** (step 4) — enemy fleets that move by the
  same lanes and jump times, seen only as old light carrying an age ("Fleet 3,
  9 days ago"); destroyed fleets replaced after 40 days, at most twice.
- **Battles + ESCAPE as a rule set** (step 5) — contact in a system starts a
  battle; a formation within 15 ls of a jump point can **ESCAPE** (the merge /
  leave-behind mechanic, sharing the 15-ls path with the Jump control). This is
  where the real `camp.fleet` (carried hull / missiles / fuel) wires into the
  in-system formations, and where **raiding an enemy A/B port** lives. The
  assemble / Hold / Deploy orders and the "left behind = lost" rule are designed
  in [`rendezvous-orders.md`](rendezvous-orders.md).
- **Campaign learning admiral** (step 6).
- **Win/lose + route replay** (step 7) — the ★ Home banner is a placeholder;
  proper scoring (ships brought home, days taken) and a replay of the route go
  here.
- **50-run auto-balance harness** (step 8) — aim for about 1 in 3 fleets getting
  home; tune supplies and enemy strength.
