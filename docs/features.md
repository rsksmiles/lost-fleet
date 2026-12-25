# The Lost Fleet — Feature Overview

A single-file, browser-based game of **real-time-with-pause fleet combat** wrapped in a
**star-to-star campaign**. You command a battle fleet trapped behind enemy lines; the goal is
to fight and navigate your way home across the Spinward Marches. The whole game is one
self-contained `the-lost-fleet.html` — no build step, no server, runs from `file://`.

> This is a high-level inventory of what the game does. For *why* it works the way it does, see
> [`spec.md`](spec.md) (design intent) and the design notes under [`design/`](design/); for the
> build history, see [`progress.md`](progress.md).

---

## At a glance

- **Two connected layers:** a strategic star map (where you jump system to system) and a
  tactical battle view (where fights and in-system navigation happen).
- **Signature mechanic — light-lag:** you see every contact where its light *left it*, not where
  it is now, and your orders travel at light speed too. Information and command are never instant.
- **Deterministic, data-driven universe:** 153 real *Traveller* systems; each system's planets are
  generated reproducibly from its canonical data.
- **A learning enemy admiral** that adapts across battles and carries its experience into the campaign.
- **Save / Resume / autosave**, campaign import-export, and battle replays.

---

## Campaign layer (the star map)

- **153-system Spinward Marches map** built from real *Traveller* data: each system carries its
  UWP, starport class, naval base, population, star spectral class, asteroid-belt count and
  gas-giant count.
- **Jump network.** Systems are linked by lanes — **solid = a one-hex jump, dashed = a long jump**.
  You fly to a jump point inside a system, then jump along a *lit* lane toward home. Jump cost in
  days scales with lane length.
- **Campaign clock & logistics.** A continuous day/hour clock; **supplies** that deplete over time
  (running dry inflicts a hull penalty); a jumps-to-home counter; home / enemy / neutral system sides.
- **In-system activities** (each costs days): **skim fuel** from a gas giant, **mine** an asteroid
  belt — so a system's gas-giant and belt counts actually matter.
- **Persistence.** Autosave on close, explicit Save/Resume, and **import/export** of a campaign to a
  file to move it between machines or browsers.
- **Objective.** Bring the fleet home: reaching your home system wins the campaign.

---

## Tactical battle layer

### The light-lag core ("you are seeing the past")
Every ship on the map is drawn where its light left it. Concentric **age rings** around your flagship
measure light-travel distance, so they double as "how old is this view"; **arrows** show each
formation's speed and heading as you currently see them. Crucially, **your own orders travel at light
speed** and take time to reach a formation — you command the past and plan for the future.

### Your fleet
- You command **three formations** from the flagship: **Main body (flag)**, **Left wing**, **Right wing**.
- Each formation is a mix of ship classes — **BB battleship, CA cruiser, DD destroyer** — each tracking
  **shields, hull and fuel**, with wear carried between battles.

### Flight model
- Newtonian-style movement: a bow-aligned **main engine** plus weaker omnidirectional **thrusters**,
  real momentum, a limited fuel budget (total change of velocity), and **gravity wells** around massive
  bodies.
- Planets and the star sit on **exact orbital rails** (positions computed from time, never integrated),
  so space is identical for both sides and reproducible on replay.
- **Automatic hazard routing:** formations give each body a computed *berth* and **dodge** around it along
  its tangent, arcing past rather than flying through — without weaving or stalling.

### Orders
Waypoint / point (with optional **hold** to stop on the spot), **course**, **orbit** a body, **slingshot**,
**join**, **attack**, **coast**, and **assemble at gate** to rally the whole fleet on a jump point.

### Combat model
Weapons are **layered by range**, so closing distance changes the fight:

| Weapon | Range | Character |
|---|---|---|
| **Missiles** | Long | Limited load (5 / 4 / 2 by class); crews hold fire at poor aim |
| **Lance** | Medium | Beam fire |
| **Grapeshot** | Close | Spread; more effective the closer it lands |
| **Null** | Point-blank | Heaviest single hit; battleships & cruisers only |

**Shields are directional** — strongest over the bow, weakest over the stern — so a formation's *facing*
(which may legitimately be a retro-burn with its nose back, or shields turned to the enemy) is a real
tactical choice.

### The enemy admiral
A single AI opponent with a **personality** — Rigid, Drilled, Cunning, Veteran, or **Learning**. The
Learning admiral starts rigid, **improves with every pass, and carries that experience into the next
battle** of the campaign.

### Setup, controls & review
- **Scenario sea states:** Slow sea, Even fight, Outnumbered, Empty sea.
- **Fog-of-war toggles:** **Guess** (what you can infer from stale light) versus **Truth** (actual
  positions) — plus a free **camera** and time controls (**Pause**, 60× / 240× / 600×, **Slow**).
- **Replays:** rewatch **your last battle**, or a bundled reference battle.

---

## Systems & space

Each system you enter is **generated deterministically from its *Traveller* data** (seeded from the
system id, so it's identical every visit):

- A **star** sized and coloured by its real spectral class, with a habitable zone to match.
- A **main (inhabited) world** placed in that habitable zone.
- **Gas giants beyond the frost line**, each with a few moons — the count comes straight from the
  system's canonical PBG data (most systems have 1–4; some genuinely have none).
- **Filler worlds and asteroid belts** out to the system's world count, and a clear **jump-gate
  annulus** kept free of every orbit so gates never collide with a planet.
- Planets are rendered from **real surface textures**, baked into lit, **tilted, optionally-spinning**
  globes; the sandbox battle uses the familiar eight-planet Sol layout.

---

## Presentation & technical notes

- **One self-contained HTML file.** Four `<script>` blocks; the core simulation (`Sim`) is DOM-free and
  deterministic (its own portable trig) so recorded battles replay identically across browsers.
- **Readable map & labels.** The star map uses haloed, zoom-scaled system names and clear jump lanes;
  in-system bodies are named in the fleet-group label style — the star and gas giants as bright
  landmarks, other planets softer, moons only when zoomed in.
- **No external dependencies at runtime** beyond bundled planet textures and the embedded map data.

---

*A living document — update it as features land. The authoritative build log is
[`progress.md`](progress.md); design rationale lives in [`spec.md`](spec.md).*
