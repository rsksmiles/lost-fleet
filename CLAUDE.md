# The Lost Fleet — project rules for Claude

A space fleet-battle game with a star-to-star campaign, built from the *Lost Fleet* novels'
style but with its own setting and names. Light never travels instantly: you see old light and
command the past.

**Canonical docs — read before acting:**
- [`docs/spec.md`](docs/spec.md) — what already exists (the built prototype). The source of truth for current behaviour.
- [`docs/next_steps.md`](docs/next_steps.md) — what to build next, one step at a time, in order.
- [`docs/progress.md`](docs/progress.md) — append-only build log; one section per delivered phase.
- [`docs/design/`](docs/design/) — the briefs behind the systems; [`docs/features.md`](docs/features.md) — high-level feature overview.

---

## Working method

- We build `docs/next_steps.md` **one step at a time, in order**. Never start the next step without my say-so.
- For each step: read its section and the related code, give me a **short plan**, and **wait for my "go"**.
- Work on a **branch for each step**, with **small commits**. Don't merge until I say it works.
- When finished: **run all tests, update `docs/spec.md`**, then give me a list of **up to 6 things to try** in the game.
- If the code and `next_steps.md` disagree, or a rule won't work, **stop and ask**. Don't quietly choose.

## Code rules

### Ground rules (copied from `docs/next_steps.md` §2 — binding on every step)

- **No cheating by the enemy.** Enemy decisions use only what the enemy has seen or been told.
- **No free truth for the player.** Every screen shows what the flagship knows, with its age. The Truth view is a practice tool only.
- **Repeatable.** The same seed and the same choices give the same result. All randomness comes from the campaign or battle seed.
- **Portable maths.** In the simulation use `det.sin`, `det.cos`, `det.atan2`, `det.hypot` and `Math.sqrt`, never the browser's own versions of the first four.
- **Rule sets.** A change that alters how a battle plays goes into a **new rule set**, so old recordings still match.
- **Admiral only.** The player commands formations, never single ships.
- **Self-contained.** The finished game is one HTML file that runs from `file://` and never uses the network.
- **Old saves.** Give every save a version number. Convert older saves, or refuse them with a clear message.
- **Plain screens.** Short labels on the map, no explanatory notes.

### This project's standing code rules

- **All tunable numbers go in one config file, with a comment on each.** No magic numbers scattered through the logic.
- **Keep the battle simulation free of any page or drawing code.** The `Sim` block (`<script id="simcode">`) must stay DOM-free so it runs in Node — no `document`, `window`, `canvas` or render calls inside it.

## Talking to me

- **Plain English, short**, and tell me **what changes for the player**.
