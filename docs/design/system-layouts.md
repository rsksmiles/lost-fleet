# Per-system layouts — each star system built from its own Traveller data

Seed idea (Robert, `thought.txt`):

> each system defined as to where the sun is (the middle!) and where the other
> planets are relative to the sun, taking into account goldilocks distances for
> habitable planets.

This note expands that into a design and records what is built. Canonical spec
is `spec.md`; the rule-set-3 body/gravity model it builds on is in
`solar-systems.md`.

## The problem it replaces

Until now there was **one** solar system. `Sim.mkBodies()` hardcodes Sol (Sun +
8 planets + 13 moons at fixed orbit radii) and the old `shapeSystem()` merely
**pruned** that set per visited system: keep the Sun, one terrestrial as the
"main world" (`hash32(id) % 4` over Mercury/Venus/Earth/Mars), the first N gas
giants, their moons. So every system was a subset of Sol at identical distances —
Earth always at 380 ls, Jupiter always at 760 — and "goldilocks" meant nothing:
the main world sat wherever its pruned slot happened to be.

## The design

Replace *prune-Sol* with *generate-per-system*: a pure function
`Sim.buildSystem(sys)` that returns a bodies array in the **exact
`{name, gm, r, p, orb, w, a}` shape the engine already consumes**, so `bodyAt`,
`pull`, `coastAll` and the orbit/slingshot orders all work unchanged. Everything
is keyed off a hash of the system id, so a system looks identical every visit and
different systems differ. It seeds its own RNG and never touches `this.rnd`, so a
campaign visit cannot perturb battle determinism.

### Data source — the real UWP

`build-map.js` extracts the full Traveller **UWP** and the **Stars** column for
every world, into `data/map.{json,js}`:

| Field | From | Used for |
|---|---|---|
| `size` / `atmo` / `hydro` | UWP digits 2/3/4 | main-world type and physical radius/mass |
| `population` | UWP digit 5 | (reserved — habitability weighting) |
| `stars` | Stars column, e.g. `G8 V M1 V` | **the habitable-zone radius** (primary spectral class) |
| `gasGiants` / `belts` | PBG | how many giants to place; belt rings (Phase B) |
| `worldCount` (`W`) | W column | how many filler worlds to add |
| `zone` | Zone column | Amber/Red flavour (Phase B/C) |
| `starport` / `navalBase` | UWP / Bases | the port world (dock/raid, Phase C) |

### Goldilocks, concretely

The primary star's spectral class sets the habitable-zone radius `hz`
(compressed, so it always lands inside the reserved gate band — ordering real,
ratios not):

```
O/B 520   A 510   F 460   G 380   K 300   M 235     (± subclass, clamped 210..540)
```

So a dim K/M dwarf's zone draws in to ~250 ls, a Sun-like G sits near ~380, a hot
F/A pushes out past ~460. The **inhabited main world is placed in that zone**,
and its texture/type comes from its atmosphere + water (garden / ocean / desert /
hot / ice).

### Radius plan (one hard invariant: keep the gate annulus clear)

The jump gates sit at `SYS_R` 640 ls (±70 stagger). No orbit may enter
**580–760 ls**, or a gate could collide with a planet. The generator guarantees
this by construction:

```
150 … (hz−70)   inner hot/rocky filler worlds
hz ≈ 235–540    ★ MAIN WORLD — in the goldilocks zone
[ 580 … 760 ]   RESERVED — jump gates, no planet orbits
860,1180,1520…  gas giants + moons (only as many as `gasGiants`)
beyond          outer ice/rock filler worlds
```

Moons orbit their giant (≥ 810 ls heliocentric, so clear of the band). A Node
test asserts, for all 153 systems, that no body's circular orbit crosses
580–760.

### Rendering by type

Generated worlds carry a `b.tex` (texture *type*: Earth/Mars/Venus/Mercury/
Pluto/Moon or a giant map) chosen from the world's nature, and `paintBody`/the
body-picker look up the surface map by `b.tex || b.name`. So per-system worlds
reuse the existing baked textures without needing a file per name; Sol battles
(whose `mkBodies` bodies have no `tex`) fall back to `b.name` and render exactly
as before. `plutomap1k.jpg` was wired in as the cold-ice map.

## Status

- **Phase A — generator + physics + textures-by-type: DONE (build v16).** Full
  UWP re-extracted; `buildSystem` replaces `shapeSystem`; Node-tested across all
  153 systems (determinism, HZ placement, gate band clear, giant counts, no
  orphan moons) and browser-verified (Terra Nova K2→HZ 325 garden world; Sheyou
  F4→HZ 465 with scorched inner worlds; clean console).
- **Phase B — visual polish: not started.** Belt rings (tie to *Mine belt*), a
  drawn habitable-zone band, star colour/size by spectral class, world labels
  refined, Amber/Red zone treatment.
- **Phase C — gameplay hooks: not started.** Activities require proximity to the
  relevant body (skim at an *actual* gas giant, mine at a belt, dock at the port
  world); habitable worlds as objectives; hazards in Red zones.

### Known limitations (Phase A)

- A system is a snapshot of static data; `population`/`starport` do not yet shift
  world placement beyond type (e.g. a domed colony on a hostile main world is
  still drawn in the HZ).
- Belts are counted for world-count maths but not yet drawn (Phase B).
- Body count runs 5–23 (avg ~12), within the per-step gravity budget.
