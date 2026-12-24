# The Lost Fleet

A self-contained, single-file space-fleet-battle game inspired by the style of
the *Lost Fleet* novels — with its own setting and names. The entire game is one
HTML file you open in a browser: no build step, no server, no dependencies. It
runs straight off `file://`.

> Formerly working-titled *Old light*.

## The idea

You are an admiral commanding **three formations** from a flagship. Nothing
travels faster than light, so the whole game turns on **light-delay**:

- every ship is seen where it *was* when its light left it — not where it is now;
- your orders take time to reach a formation, and its acknowledgement takes time
  to come back;
- the enemy admiral labours under exactly the same limits.

You give orders to **formations, never to single ships**, and weapons fire
automatically. The craft is in reading stale light, leading your targets, and
timing orders that won't arrive for minutes.

## Running it

Open [`the-lost-fleet.html`](the-lost-fleet.html) in any modern browser — double-click it, or
drag it onto a browser window. That's the whole game. (Planet textures load from
`assets/` when present and fall back to flat colour if the file isn't there, so
it works fully offline.)

## What's in it

- **Light-delayed command** — position/velocity/orders history per formation;
  you see and shoot at the past, and forecasts show where contact will happen.
- **Synchronised orders** — an order can carry a future act-time (`at`) so
  separated formations do things *together* despite different signal delays.
- **Order types** — course, go-to-a-point, attack, join (merge), split; plus,
  under the slow sea, coast, orbit and slingshot.
- **Rule sets** — 1 and 2 are the classic fast battles (0.2–0.3c); **rule set 3,
  "the slow sea"**, adds Newtonian **gravity, orbits and slingshots** around a
  full, textured **solar system** (the Sun, eight planets and their major moons).
- **Routs, split orders, replays**, and a "change-light" overlay that shows your
  own orders propagating outward at light speed.
- **A learning enemy admiral** that adapts across a battle.
- **Campaign + star map** — a seeded campaign across the Traveller *Spinward
  Marches*: start in an enemy home system and get your fleet home. Fly a star
  map, traverse each system to its jump points, jump along trade lanes, and skim
  fuel / mine / repair / dock between jumps. (Enemy fleets, battles and scoring
  are the next initiative — see the roadmap.)

## Project layout

| Path | What it is |
|---|---|
| [`the-lost-fleet.html`](the-lost-fleet.html) | The whole game. Three `<script>` blocks: a DOM-free `Sim` engine (also runnable in Node for tests), the battle/in-system interface, and the star-map/campaign module. |
| [`build-map.js`](build-map.js) | Node script that turns the Traveller subsector exports in `data/` into `data/map.json` and `data/map.js`. |
| `data/` | Star-map source: the `spinward-*.tab` exports and the generated `map.json` / `map.js`. |
| `assets/` | Planet surface textures for the slow-sea solar system. |
| [`docs/`](docs/) | Spec, progress log and design notes — start at [`docs/README.md`](docs/README.md). |

## Documentation

Docs are split by tense (see [`docs/README.md`](docs/README.md)):

- **[`docs/spec.md`](docs/spec.md)** — what the game is and how it behaves (living spec).
- **[`docs/progress.md`](docs/progress.md)** — append-only log of what has shipped.
- **[`docs/design/`](docs/design/)** — briefs and the forward roadmap (incl. the campaign plan).

## Determinism

The `Sim` engine uses its own `det.*` fixed-point math (never `Math.sin/cos/…`)
so a battle plays back bit-for-bit from its seed and recorded orders. Keep sim
code deterministic — replays and the learning admiral depend on it.

## Credits

The *Traveller* game in all its forms is owned by **Mongoose Publishing**;
*Traveller* is their registered trademark. Star-map data is derived from
[travellermap.com](https://travellermap.com). This project is **unofficial and
non-commercial**. All other code, art and text are the author's own.
