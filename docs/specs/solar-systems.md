# Solar systems — requirements (Rule Set 3)

Original brief, preserved verbatim so the requirements are not lost.
Canonical spec for the game as a whole remains `spec.md`.

**Goal:** Slow the game to a 0.1c cruise, then add gravity, orbits and slingshots.
Read `spec.md` first.

## Rules

- Units: seconds, light-seconds (ls), c = 1. One step = 1 second.
- In the simulation use only `det.sin`, `det.cos`, `det.atan2`, `det.hypot`
  and `Math.sqrt` for this maths.
- Put every change in steps 1 to 6 in ONE new rule set. Older rule sets
  keep their old speeds and no gravity, so old recordings still work.
- Do one step at a time, then stop and tell me what to test.

## Step 1: Slow the game down

| Setting | New | Old |
|---|---|---|
| Starting speed and default order speed | 0.10c | 0.30 |
| Speed slider | 0.01c to 0.15c | — |
| Limit when chasing | 0.15c | 0.42 |
| Enemy orders | Rigid 0.13c, others 0.10c, evasions 0.14c | — |
| Fuel | 5 | 10 |
| "Nearly out of fuel" for a draw | 0.1 | 0.3 |
| Draw after no contact for | 20,000 s | 9,000 |
| Fleets start | 800 ls either side of centre (wings and enemy wings 40 ls behind as now) | 1,200 |
| Time buttons | Pause, 60x, 240x, 600x | — |

Do not change: engine thrust, turning rate, weapons, or the 0.2c
combined accuracy limit.

**Test:** 20 computer battles all finish, most in 2 to 4 game hours.

## Step 2: Bodies

Each body: name, type, gm, radius, parent, orbit radius, start angle.

| Body | gm | radius | Parent / orbit |
|---|---|---|---|
| Sun | 1.9 | 12 | fixed at (0, -400) |
| Gas giant | 0.1 | 3 | orbits sun at 400 |
| Rocky world | 0.02 | 1.5 | orbits sun at 150 |
| Moon | 0.002 | 0.6 | orbits gas giant at 20 |

Orbits are circles. Work out positions directly from time:

```
angular speed = sqrt(parent gm / orbit radius^3)
body position = parent position + circle at (start angle + speed * t)
```

Write `bodyAt(body, t)`, returning position AND velocity. A moon's
velocity includes its planet's.

Start angles come from the seed. No body may start within 60 ls of
a formation. Draw bodies where they are now, with faint orbit lines.

## Step 3: Gravity

Each step, for every formation, for every body:

```
acceleration = gm / distance^2, towards the body
```

Add the total to vx, vy, THEN move the formation. It uses no fuel.
Treat a formation as one point. Missiles and light ignore gravity.
A formation whose centre goes inside a body's radius is destroyed.

## Step 4: Predictions

These currently assume straight lines. Make them all include gravity:

- `forecast()`: my groups, enemy groups, and the planned path
- the best-guess outlines and the centre of the red area
- `at()`, when it looks past the newest history sample

Predict enemies as coasting under gravity from where they were seen.
Calculate each predicted path once and reuse it, or it will be slow.

## Step 5: New orders

**COAST:** engines off, gravity only. Needed because "course" would keep
using thrusters to fight gravity.

**ORBIT:** choose a body, a distance and a direction.

```
circular speed = sqrt(gm / distance)
target velocity = body's velocity + circular speed along the orbit
```

Match that velocity on arrival, then hold it with thrusters.
Minimum distance: 2 x body radius.

**SLINGSHOT:** choose a body, closest distance, and which side to pass.
Aim, then coast through. When clear of the body, set the ordered speed
to the actual speed, even above the slider's 0.15c limit, so the
autopilot doesn't brake it away.

Show the best approach speed: `sqrt(gm / closest distance)`, relative
to the body, with a button that sets it.

While planning a slingshot, show the curved path, closest distance,
exit speed and exit direction. Label it "gains speed" or "loses speed".
Warn in red if the path hits a body.

Attack, course and point orders must steer around bodies, staying at
least 2 x radius away.

## Step 6: Enemy admirals

- All levels must avoid crashing.
- Cunning and Veteran may orbit a planet to wait.
- Veteran may slingshot when it gives a better or faster approach.

## Step 7: Tests (run in Node)

1. Gas giant held still and alone, ship at 0.1c, closest distance 8:
   turns about 68 degrees and leaves at 0.10c.
2. Orbit the moving gas giant at distance 10: one lap takes about
   10.5 minutes and distance stays between 9.5 and 10.5 for 10 laps.
3. Pass behind the moving gas giant: leaves faster. In front: slower.
4. Same seed and orders twice: identical result.
5. 20 computer battles: nobody crashes and all of them finish.

Then update `spec.md`.

---

## Implementation status (as of 2026-12-23, build v12)

All of the above lives in **rule set 3** only; rule sets 1 and 2 are
bit-for-bit unchanged so old recordings still replay.

| Step | Status | Build |
|---|---|---|
| 1 — slow + time buttons | Done, plus 1b tail-chase fix (in rule set 3 only) | v8 |
| 2 — bodies + orbits + drawing | Done (`bodyAt(body, t)` with parent velocity) | v9 |
| 3 — gravity on formations, collision destruction | Done (forecast curves too) | v10 |
| 4 — gravity in predictions (`coastAll()`, memoised, sampled every 10 s) | Done | v11 |
| 5 — COAST / ORBIT / SLINGSHOT orders, `dodge()` clearance, brief-line readback | Done | v12 |
| 6 — enemy admirals exploit gravity | **Not done** — admirals obey `dodge()` (avoid crashes) but are "blind to opportunity": no orbit-to-wait, no slingshot | — |
| 7 — Node test suite | Partial: one-off scripts used so far; no permanent suite | — |
| Update `spec.md` | **Not done** — spec.md documents up to v7 | — |

---

## v13 additions (2026-12-26) — outside the numbered steps

Requested after step 5: a defeated enemy should surrender or run, and the
player should be free to keep exploring after the win.

- **Rout (rule set 3 only).** A fleet broken to a quarter of its value is
  `won` with survivors (the 25% threshold was already the win condition;
  rule set 3 now stops there instead of requiring annihilation). On the win:
  enemy formations worth ≤ 4 strike their colours (`struck`) and drift with
  engines cold; the rest turn away from their nearest pursuer and run at the
  chase limit (`flee`), their orders travelling by light like any others;
  the enemy admiral stops thinking (`ai.off`). `outcome()` returns null once
  `routed` — except `lost` if your own fleet then dies. The victory card is
  a summary only (title + one paragraph + Back to the map); `#card.summary`
  hides the instructions, start buttons and replay row.
- **SPLIT order.** A formation divides into 2–5 new formations, ships
  shared out as evenly as class value allows (heaviest first into the
  least-loaded part, like a join in reverse: the old formation's ships are
  dated out and cloned into the new ones, so delayed views stay truthful
  until the news arrives). Parts inherit course and speed; named `A`, `B`,
  `C…` off a common base name.
- **Dynamic group lists.** Cards, Join/Target button rows and number keys
  follow `sim.groups` instead of assuming 3 friendly + 3 enemy.
- **Verified:** v12↔v13 sims are bit-identical for rule sets 1 and 2;
  determinism holds with split orders in the tape; 20 rule-set-3 computer
  battles run to conclusions, and post-rout exploration runs thousands of
  seconds without error. A latent bug was caught here: the never-struck
  sentinel must be a future time (1e12), not -1e9, or every formation
  counts as struck and nobody ever fires.

Not done yet: step 6 (admirals exploiting gravity), step 7 (permanent
Node test suite), and the `spec.md` update through v13.

### Gravity rebalance (same day, after playtest)

Playtest finding: the bodies pulled too hard — a formation that strayed into
the Sun's well could not burn out. Cause: with Sun gm 1.9 the escape speed at
chase limit (0.15c) reached out 169 ls; even ORBIT rings around the Sun needed
impossible speeds (0.25c at 30 ls). Changes, rule set 3 only:

- **Sun gm 1.9 → 0.25.** The 0.15c escape radius shrinks to 22 ls, just inside
  the Sun's own safe-pass clearance (24 ls). Gravity still bends courses and
  swings slingshots (a 0.10c flyby 100 ls out now curves in to ~83 ls and
  leaves 0.095c away), but nothing is a trap. A ship at 0.05c even at 30 ls
  from the Sun burns out to open space on well under one tank. Giant, world
  and moon are unchanged — their wells (escape radii 9/2/0 ls) were already
  near their clearances, and the Giant's 10-ls orbit ring (the brief's test
  ring) needs gm 0.1 exactly.
- **Wrecks stop falling.** A formation no longer feels gravity once it is
  gone; before this, formations sunk in battle near a body were observed
  accelerating to absurd speeds (over 4c) as dead formations kept being
  pulled. (Also stops duplicate wreck reports for battle-killed groups
  drifting through a body.) Rule sets 1 and 2 are unaffected either way —
  verified bit-for-bit against v12 again.

---

## Full solar system (2026-12-24) — replaces the three-body sketch

Requested after the orbit/sandbox work: populate rule set 3 with the real
solar system, textured, in **every** slow-sea battle (not just the sandbox).

- **22 bodies.** `mkBodies()` now builds the Sun, the eight planets
  (Mercury → Neptune) and their major moons (Luna; Phobos, Deimos; Io,
  Europa, Ganymede, Callisto; Titan, Rhea, Iapetus; Titania, Oberon;
  Triton). Distances and radii are **compressed to a playable layout**, not
  to scale — the ordering is real, the ratios are not. The Sun stays fixed at
  (0, -400), gm 0.25, r 14. Planet orbit radii run 150 (Mercury) → 2000
  (Neptune); moons orbit their planet at 10–62 ls. Same circular-orbit maths
  as before (`w = sqrt(parent gm / orbit^3)`, `bodyAt` recursing through the
  parent chain), so determinism and the gravity/orbit/slingshot orders carry
  over unchanged. The old Giant/Rock/Moon trio is gone, so the brief's Step-7
  test rings (gas giant at orbit 400, gm 0.1, 10-ls ring) no longer match the
  live bodies; the determinism and "no crash / all finish" tests still hold.
- **Textured rendering.** Real equirectangular surface maps live in
  `assets/textures/` (planetpixelemporium maps via the threex.planets repo;
  see `CREDITS.txt`). Each is baked once into a round, limb-darkened disc; at
  draw time a Sun-lit terminator gives the night side, and Saturn/Uranus get
  rings. The bake never reads pixels back (no `getImageData`), so it works
  when the file is opened straight off disk; a texture that fails to load
  falls back to the body's flat colour. Small moons are flat-coloured by
  design. Interface-side only — the simulation stays DOM-free and portable.
- **Settings (cog, top left).** `Sim.orbitMul` scales the speed a formation
  holds in orbit (1.0 = the natural circular speed `sqrt(gm/d)`; lower reads
  as a gentle "normal" orbit). It is stored in the tape so replays reproduce,
  and persisted (with the texture/orbit-line render toggles) in
  `localStorage` under `oldlight-settings`. Default 1.0 keeps older recordings
  bit-identical.
- **Orbit approach / picker.** The Sun's "Close" (25 ls) ring is removed — at
  that height a Sun orbit ran at full cruise (0.10c), the "relativistic
  insertion" the playtest flagged. The body picker is built from the live body
  list and wraps to hold all 22. The empty-sea camera frames the fleet with
  the inner system (bodies within 650 ls of the Sun); zoom out for the giants.
- **Orbit sense fixed counter-clockwise** (`Sim.orbitDir = -1`), not "whichever
  way it swung". The planets run clockwise about the Sun, and at the offered
  rings a group's orbital speed is close to a planet's own heliocentric speed;
  in that regime the prograde (clockwise) sense cusps the world-frame path into
  a figure-8 and can even fail to capture, while the retrograde (counter-
  clockwise) loop stays clean. Node check: clockwise flung the group to 7500 ls;
  counter-clockwise holds the ring with zero path self-crossings, deterministic.
- **Verified (Node + browser smoke):** 22 bodies built; a Sun orbit falls in
  930 → 60 ls and holds the ring with no overshoot; `orbitMul` 0.3–1.5× all
  hold station without NaN; same seed twice is identical. In the browser the
  system renders (Sun corona, planets on orbit rings), textures load over
  `file://`, and the settings modal works, with a clean console.
