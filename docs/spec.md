# The Lost Fleet: specification

Describes the prototype as built on 23 December 2026 (v14), including the 0.2c combat limit, synchronised orders and replays, the full-screen layout of section 2.1, rule set 3 (the slow sea with gravity, orbits and slingshots, section 4.12), routs and split orders, and the change-light overlay of section 6.1. The Lost Fleet (formerly working-titled *Old light*) is a space fleet battle game inspired by the style of the *Lost Fleet* novels, with its own setting and names. `design/solar-systems.md` is the brief behind rule set 3. The campaign and its star map are specified in `design/campaign.md` and `design/star-map.md`; their core loop is now built (the star map, campaign state, in-system traversal, jumping and per-system activities — see `progress.md` and `design/campaign-plan.md`), while enemy fleets, battles and scoring remain deferred. Keep this file updated at every step of development.

## Version history

| Version | Notes |
|---|---|
| v14 | Current build, `Old light v14.html`. The start card split into a New battle card (what the New button shows) and a separate How to play card (the ? button beside the title). New teaching overlay: the light your changes travel by (section 6.1). Simulation untouched. |
| v13 | `Old light v13.html`. Rout (rule set 3): a broken enemy fleet strikes its colours or runs and the battle goes on. SPLIT orders. Cards, lists and keys follow the real group list. Gravity rebalanced (Sun gm 0.25); wrecks stop falling. |
| v12 | Rule set 3, step 5: COAST, ORBIT and SLINGSHOT orders; engine-driven courses dodge bodies automatically. |
| v11 | Rule set 3, step 4: the staff thinks in gravity (`coastAll` - coasted guesses, red areas, camera). |
| v10 | Rule set 3, step 3: gravity pulls formations; running into a body destroys it. |
| v9 | Rule set 3, step 2: the heavenly bodies - sun, gas giant, rocky world and moon on orbits. |
| v8 | Rule set 3, step 1: the slow sea - 0.10c cruise, 5c fuel, longer battles; tail-chase fix. |
| v7 | `Old light v7.html`. UI rebuild only, simulation untouched: full-screen layout, one-row command bar, my/enemy group cards, sci-fi style, small-screen panels. |
| v6 | `Old light v6.html`. Ship totals count each hull once across merges. |
| v5 | `Old light v5.html`. Join fix (transferred ships kept their hulls), shift-click multi-select, combined-away cards removed. |
| v4 | `Old light v4.html`. The player can combine two formations into one (a `join` order). |
| v3 | `Old light.html`. Rule sets, replays, braking for the pass, speed slider, synchronised orders. |
| v2 | Superseded experiment: 0.2c accuracy threshold and a first speed slider. Not the direct ancestor of v3. |
| v1 | Original prototype. |

The HTML file keeps this history as a comment at the top of the document; keep it updated when the file changes.

## 1. The idea

The player is an admiral commanding three formations from a flagship. Nothing travels faster than light, so:

- every ship is seen where it was when its light left it
- orders take time to arrive, and replies take time to come back
- the enemy admiral has the same limits

The player gives orders to formations, never to single ships. Weapons fire automatically.

## 2. Architecture

The playable game is one self-contained HTML file, `the-lost-fleet.html`, with the change history as a comment at the top. No framework or server. Since the Step 0 safety net it is **assembled from source slices in `src/` by `node build.js`** — a plain concatenation that reproduces the file byte-for-byte, so the output carries no "generated" banner. **Edit the slices, not the generated file**, then rebuild.

| Part | Source | Built into | Role |
|---|---|---|---|
| Markup and CSS | `src/shell-*.html` | head and body | Full-screen layout: command bar, map, two side panels, start and end card, plus the star-map panel. One near-black palette (section 2.1). |
| Config | `src/config.js` | top of `<script id="simcode">` | Tunable flight and combat constants (the contiguous block at the head of the simulation; other tunables such as `RULES`, `SYS_R` and `DAY` still live beside the code that uses them — full consolidation would move code and break the byte-identical rebuild, so it is deferred). |
| Simulation | `src/sim.js` | `<script id="simcode">` | The `Sim` class and its own maths functions (incl. the battle admiral). No DOM access, so it also runs in Node. |
| Interface and drawing | `src/interface.js` | second `<script>` | Input, orders, forecasts, replays, camera, canvas drawing, main loop. |
| Map data | `data/map.js` | `<script src>` | The Spinward Marches systems and lanes, as `window.LF_MAP` (built by `build-map.js`). |
| Campaign and star map | `src/campaign.js` | last `<script>` | Campaign state, jumping, per-system activities, the star-map view. |

Outside resources: the map data (`data/map.js`), the planet textures under `assets/` (optional, behind the "Planet textures" toggle), and the Saira font from Google Fonts with system fallbacks. The game still runs from `file://`.

**Central rule:** the simulation holds the truth. The interface builds the player's delayed view from it with `sim.see()`. Section 13 lists the places where this rule is bent.

### 2.1 Screen layout (v7)

The page is a full-viewport CSS grid — no page scrolling; panels scroll internally — with the command bar across the top, my groups down the left, the map in the middle and enemy groups down the right.

- **Command bar.** One row: My/Foes panel buttons (narrow screens only), title with a ? help button beside it, clock, status, the time-compression buttons, the view buttons (Cam, Slow, Guess, Truth) and New, the order controls (target, speed slider, closing, join, act, form, and icon buttons for the manoeuvre - Coast/Orbit/Sling - the body, the orbit distance, the pass and the formation shape - Globe/Wedge/Line) and Cancel/Send. Each of those four icon buttons shows what the picked formations are already doing (plain when mixed or not applicable); hovering it, or tapping on a touch screen, opens a floating horizontal strip of icon options just under the bar - a popup over the map that never shifts the layout - with the current choice lit, a tooltip on every option, and the strip closing on choice, on Escape, on click elsewhere, or on leaving both button and strip. With nothing selected the order controls dim instead of hiding, so the map never jumps; if the window is too narrow the order group scrolls sideways rather than wrapping. Below the row, one fixed line carries the order summary or, during a replay, the commentary; Carry on and Stop replay appear in the bar during replays. The bar's short labels (Keep, Slow for pass, Together, Evade L, Main…) stand for the full option names of section 7, which the summary line always spells out.
- **Main menu, setup card and help card (Step 0.5).** The opening card is the main menu: a short intro, then two doors — **Campaign** (Resume, New campaign, Browse the map) and **Single battle** (Set up a battle) — with a Practice & replays row (Empty sea, Quick duel, your last battle, Claude's battle) below. "Set up a battle" opens a separate **setup card**: the Slow sea toggle, the enemy-admiral picker and its advice, Even fight / Outnumbered, then Start battle or Back. On boot an idle sandbox sits behind the menu — no battle waits until a door is picked. The bar's **Menu** button returns here; from inside a campaign system it first banks, saves and leaves the system, so a single battle never touches a saved campaign. When a battle ends — won, lost, drawn or out of reach — the main menu returns as a lean result (the `.summary` state): the outcome title and text, a "Back to the map" / "Look at the map" button that dismisses it, and a "Main menu" button that restores the full menu; the two doors and the Practice & replays row are hidden over a result. "How to play" lives in its own help card, opened by the ? button and closed by its Close button. Keyboard input is ignored while the menu, the setup card or the help card is up.
- **Group cards.** Each of my formations is a card: name and light delay, silhouette, class counts, current order, speed/bearing/swinging, and shields/hull/fuel as thin line gauges with fixed-width numbers. A combined fleet is one card naming the groups in it. Enemy cards show only seen information: name, light delay, last-seen silhouette, speed and bearing. Cards are built from `seen` only — never from true positions or true counts.
- **Style.** Near-black; thin glowing lines; cyan for our side, orange-red for the enemy, pale yellow for orders and warnings. Buttons are outlined and filled only when active; cards have notched corners; all numbers are tabular so they do not jitter.
- **Small screens.** Below 1000 px the side panels collapse and reopen with the My/Foes bar buttons; below 700 px they slide over the map one at a time. Buttons grow to 44 px for touch. The map always fills the remaining space and its clicks stay exact.

`window.game` exposes `sim`, `seen` and `setRate` for debugging and tests.

## 3. Units and coordinates

- Time is in seconds, distance in light-seconds (ls), and speed is a fraction of light speed (c = 1).
- Angles are in radians. x points right and y points down, so a positive turn is to the right.
- Displayed bearings are in degrees, clockwise, with 000° at the top of the map.
- The simulation always advances in steps of exactly 1 second.
- Inside the simulation, sine, cosine, arctangent and hypotenuse come from `det`, a portable version of the standard formulas. Browsers can round the built-in ones differently, which would send a replay down another path. **Never use `Math.sin`, `Math.cos`, `Math.atan2` or `Math.hypot` in the simulation block.**

## 4. Simulation

### 4.1 Setup

`new Sim(scenario, seed, foe, rules)`

- `scenario`: `'even'`, `'hard'` (shown as "Outnumbered"), `'solo'` (the "Empty sea" sandbox, no enemy) or `'demo'` (the "Quick duel" test battle — your full fleet against a single enemy group)
- `seed`: drives all randomness in the simulation. The page picks a random one for each battle.
- `foe`: `{skill, learns, habit, seen}` for the enemy admiral
- `rules`: the combat rule set. 4 ("Slow sea", section 4.12, with the out-of-reach ending of section 4.10) is the default for a new battle, chosen by the Slow sea toggle on the setup card; off gives 2. Rule set 3 is the same slow sea with the older timer-draw ending, kept for the in-system campaign sandbox and for recordings. Rule set 1 exists so the oldest recordings play correctly (section 4.11).

| Formation | Side | Battleships | Cruisers | Destroyers | Extra when outnumbered |
|---|---|---|---|---|---|
| Main body | Player | 2 | 3 | 5 | none |
| Left wing, Right wing | Player | 1 | 3 | 4 | none |
| Alpha | Enemy | 2 | 3 | 5 | 1 battleship, 1 cruiser, 2 destroyers |
| Bravo, Charlie | Enemy | 1 | 3 | 4 | 1 cruiser, 2 destroyers |

That is 26 ships a side in an even fight, or 26 against 36. The fleets start about 2,400 ls apart, closing at 0.3c each. Wings start 110 ls either side of their main body, and the enemy fleet has a random vertical offset of up to 350 ls.

### 4.2 Step order

Each `step()`:

1. Advances time by 1 second.
2. Delivers orders whose light has reached their formation, and applies waiting orders whose moment has come.
3. Lets the enemy admiral think, if due.
4. Steers and moves each formation. Every 20 s, shields recharge by 1/45 of full strength.
5. Resolves missiles and weapons.
6. Every 4 s, records a history sample for each formation.

### 4.3 Light delay

Each formation keeps a history of position, velocity, facing, engine state, orders, fuel and condition, sampled every 4 s.

- `at(object, t)` returns the state at time `t`, interpolating between samples. Outside the history it extends a straight line.
- `see(object, x, y, t)` returns what an observer at that point sees. It searches by bisection for the delay `d` at which the distance to the object's position at `t - d` equals `d`. The result includes `age`, the delay in seconds.

Ships store the time they died, so a destroyed ship stays visible until the light of its loss arrives.

### 4.4 Flagship

The flagship is in the first formation with ships left, in the order Main body, Left wing, Right wing. If that formation is lost, the flag moves to the next one at once.

### 4.5 Orders and replies

`send(side, formation, change)` records an order with the flagship's position and the time. It is delivered when elapsed time is at least the distance from that point to the formation. `change` can hold:

| Field | Values |
|---|---|
| `order` | `{type:'course', h}`, `{type:'point', x, y}`, `{type:'attack', target}` or `{type:'join', target}`; also, since v13, `{type:'split', n}` with n from 2 to 5; and under rule set 3 `{type:'coast'}`, `{type:'orbit', target, r}` and `{type:'sling', target, r}` (section 4.12) |
| `speed` | Target speed in c |
| `pass` | -3 evade left, -1 left edge, 0 through, 1 right edge, 3 evade right |
| `shape` | `globe`, `wedge` or `line` |
| `match` | True to brake for the pass, false to hold speed |
| `at` | Optional. The simulation time at which to act. |

On delivery the formation issues an acknowledgement, which travels back at light speed. This happens on receipt, even if the order is to act later.

**Synchronised orders:** an order with a future `at` waits in the formation's `queue`. The formation carries on with its existing orders until then. A newer order replaces one that is still waiting. An order that arrives after its `at` takes effect immediately.

### 4.6 Flight

Facing (`f`) is separate from velocity (`vx`, `vy`). To change course a formation swings in place, burns its engines, and drifts on its old path until the new velocity is reached.

| Constant | Value | Meaning |
|---|---|---|
| `ACC` | 0.001 c/s | Main engines, only along the bow |
| `JETS` | 0.00015 c/s | Thrusters, any direction |
| `PIVOT` | 0.08 rad/s | Swing rate, about 40 s for a half turn |
| `FUEL` | 10 c | Total change of velocity available |

- The main burn starts when the velocity error exceeds 0.012c and stops below 0.0015c. Thrusters handle smaller corrections.
- Engines only fire when facing is within 0.2 rad of the needed direction.
- Reversing from 0.3c takes about 10 minutes.
- When not burning, bows turn towards an enemy seen within 120 ls. Otherwise they point along the direction of travel.
- With no fuel, a formation can still swing but cannot change velocity.

### 4.7 Steering

- **Course:** match the heading at the ordered speed.
- **Point:** head for the point, then hold course once within 35 ls.
- **Attack:** work out an intercept from the target as the *formation* sees it, not as the flagship does.
  - The aim point shifts sideways by `pass × 3.8` ls, so an edge pass aims 3.8 ls off centre and an evasion 11.4 ls.
  - **Commit:** within 170 s of contact, once lined up, the formation stops correcting its aim. A new course, target, speed or pass order makes it aim again.
  - **Brake for the pass:** if `match` is on (the default) and the order is not an evasion, the formation slows so that the two sides meet at no more than 0.2c combined. Its own speed in the pass is normally between 0.05c and 0.1c, so a fast enemy can still push the total higher. Braking starts early enough to finish before contact, and ends once the range opens past 260 ls.
  - **After a pass:** it runs straight until 90 ls away or 200 s have passed, then comes about.
  - When chasing, it may go up to 30% over its intended speed, to a limit of 0.42c.
  - If it sees its target destroyed, it holds its present course.
- **Join:** steer to the friendly formation as that *formation* can see it, solving the soonest rendezvous at up to 1.3× the ordered speed (0.42c cap). When the two are within 6 ls of each other, `merge()` transfers every surviving ship into the target formation: damage, shields and ammo carry across, and slots are re-sorted so the largest ships keep the lowest slots. The joined formation shows "Joined" once the light of the transfer reaches the player; until then the delayed view still shows its ships where they were. Joining a formation you have seen destroyed falls back to holding course.

### 4.8 Formations

Slot 0 is the centre. The largest ships take the lowest slots. A change of shape takes 90 s.

Each ship carries the time it joined and the time it left its formation. Every count - the end screen's "x of y", the order of battle, the formation cards - counts a ship only while it belongs to that formation, so a transferred hull is counted once, in its new formation.

- **Globe:** one ship in the centre, six at 1 ls, the rest at 1.9 ls
- **Wedge:** a V with the point forward
- **Line:** abreast, 1.1 ls apart

### 4.9 Combat

| Class | Hull | Shield | Lance | Grapeshot | Null field | Missiles | Value |
|---|---|---|---|---|---|---|---|
| Battleship | 100 | 60 | 9 | 24 | 50 | 5 | 4 |
| Cruiser | 55 | 36 | 6 | 15 | 30 | 4 | 2 |
| Destroyer | 26 | 16 | 3.5 | 8 | none | 2 | 1 |

Shields have four faces: bow 1.3 times the base strength, sides 1, stern 0.5. Damage goes to the face towards the attacker, then the hull.

| Weapon | Range (ls) | Reload | Rule |
|---|---|---|---|
| Missile | 15 to 60, closing only | 200 to 260 s | 26 damage. Flies at 0.75c to a random ship in the nearest enemy ship's formation, for up to 150 s. |
| Lance | 3 | 5 to 8 s | Chance to hit falls with range and combined speed |
| Grapeshot | 1.5 | 25 s, 5 shots | Always hits. Weaker with range and combined speed. |
| Null field | 0.6 | 40 s | 60% chance at full accuracy. Ignores shields. |

- Apart from missiles, each ship fires at the nearest enemy ship.
- Point defence stops a missile with a probability of 0.3 plus 0.035 for each ship left in the target's formation, up to 0.75.
- **Combined speed limit:** above 0.2c between the two formations, accuracy falls, because ships can't work out exactly where the enemy is.

  | Combined speed | Accuracy factor |
  |---|---|
  | Up to 0.2c | 1.00 |
  | 0.3c | 0.75 |
  | 0.4c | 0.50 |
  | 0.5c | 0.25 |
  | 0.56c and above | 0.10 |

  - It multiplies the chance to hit of lances, null fields and missiles. A missile uses the factor at launch.
  - Grapeshot damage is multiplied by 0.4 plus 0.6 times the factor.
  - Below a factor of 0.35, crews hold back missiles and grapeshot.
- Guns on a ship below 40% hull do half damage.
- Enemy lance and grapeshot results are multiplied by the admiral's gunnery factor (section 5). The player's factor is 1.

### 4.10 Ending

The result is judged from what the player's flagship can see:

| Result | Condition |
|---|---|
| Won | Enemy value at or below 25% of its start |
| Lost | Player value at or below 25%, or no ships left |
| Draw | No formations within 15 ls of each other for 9,000 s, or the fleets over 5,000 ls apart, or all player formations nearly out of fuel (below 0.3c) with no enemy within 300 ls |

These are checked in the order shown, except that having no ships left is always a loss.

**Out of reach (rule set 4, Step 0.5):** rule set 4 replaces the three Draw conditions above with a single disengagement test. The battle ends in a draw, titled **"The enemy is out of reach"**, only when — for a continuous stretch of `offclock` seconds (1,800 by default) — every surviving enemy formation is beyond gunnery range (the longest weapon, missiles at ~60 ls) of every one of your formations **and** none is closing on your fleet (no enemy's own velocity carries it toward your nearest formation above `CLOSE_EPS`). `Sim.trackReach()` maintains the clock each step and `Sim.disengageLeft()` reports the seconds left; a visible break-off countdown by the game clock shows it. The clock resets to full the moment an enemy re-enters gunnery range or turns/burns back toward your fleet — your own pursuit never resets it, so a stern-chase you cannot win does end. Win and loss are judged exactly as above. Rule sets 1–3 keep the timer-based Draw, unchanged, so their recordings and the golden tests are bit-for-bit identical.

**Rout (rule set 3, v13):** when the enemy fleet falls to 25% of its value the player has won, but under rule set 3 the battle does not stop. `rout()` makes every surviving enemy formation give up: those worth 4 value or less strike their colours and drift with engines cold, the rest are ordered (by light, like any order) to run for the edge at the chase limit, and the enemy admiral stops thinking. The victory card becomes a short summary; closing it leaves the system to explore - orbits, slingshots, chasing the runners. From then on only losing your own fleet ends the battle. Rule sets 1 and 2 keep the old full-stop victory exactly as it was.

### 4.11 Rule sets

`RULES` holds the combat numbers that differ between versions, so old recordings stay valid. If a change to the simulation would alter how a battle plays out, add a new rule set rather than editing an existing one. The default for a new slow-sea battle is **rule set 4** — the slow sea exactly as rule 3 (section 4.12), with the out-of-reach ending of section 4.10 (`disengage:true`, `offclock`) in place of the timer-based draw. Rule set 3 is the same slow sea with the older draw, still used by the in-system campaign sandbox and by older recordings.

| | Rule set 1 | Rule set 2 |
|---|---|---|
| Accuracy starts to fall at | 0.6c combined | 0.2c combined |
| Loss of accuracy per extra 0.1c | 0.40 | 0.25 |
| Lance reload | 2 to 4 s | 5 to 8 s |
| Grapeshot reload | 15 s | 25 s |
| Null field reload | 20 s | 40 s |
| Applies to missiles and null fields | No | Yes |
| Braking for the pass | No | Yes |

### 4.12 Rule set 3 - the slow sea and gravity (v8-v13)

The current default, built in six steps from the brief in `design/solar-systems.md`. One new rule set holds all of it, so rules 1 and 2 keep their old battles bit for bit.

| | Rule set 3 | Was (rules 1-2) |
|---|---|---|
| Start and default order speed | 0.10c | 0.30c |
| Speed slider | 0.01c to 0.15c | 0.02c to 0.40c |
| Chase cap | 0.15c | 0.42c |
| Enemy order speeds | Rigid 0.13c, others 0.10c, evasions 0.14c | Rigid 0.2c, others 0.3c, evasions 0.36c |
| Fuel | 5c | 10c |
| "Nearly out of fuel" for a draw | below 0.1c | below 0.3c |
| Draw after no contact | 20,000 s | 9,000 s |
| Fleets start | 800 ls either side of centre | 1,200 ls |
| Time buttons | Pause, 60×, 240×, 600× | Pause, 20×, 60×, 240× |

Thrust, turning, weapons and the 0.2c accuracy limit are unchanged. **Tail-chase fix:** at these speeds two attacking fleets can lock into a parallel tail-chase at zero closing speed, and with match-braking neither ever speeds up or breaks off. Under rule set 3 only, a formation attacking an enemy that is neither opening nor closing and is under 260 ls away lets go of its commit and chases at the cap, which forces a pass.

**Bodies.** Four of them, drawn with faint orbit lines (true positions - the sky is the same for everyone): the Sun (gm 0.25, radius 12 ls) fixed at (0, -400); a gas giant, the Giant (gm 0.1, r 3 ls), around it at 400 ls; a rocky world (gm 0.02, r 1.5) at 150 ls; and the Moon (gm 0.002, r 0.6) around the giant at 20 ls. Circular orbits at sqrt(gm/orbit³); start angles come from the seed, and no body may start within 60 ls of a formation.

**Gravity.** Each step, every living formation feels gm/d² from every body, summed and added to its velocity before it moves. Gravity costs no fuel, and formations are pulled as one point. A formation whose centre enters a body is destroyed at once, with the body named in the report. Missiles and light are unaffected. Dead formations do not fall (a v13 fix - sunk formations were being dragged to absurd speeds). The Sun's gm was rebalanced from 1.9 to 0.25 after playtest: at 1.9 its well reached past the chase limit and swallowed fleets that strayed in; now each body's escape radius sits just inside its own safe-pass clearance, so gravity bends courses and swings slingshots but never traps a fleet. (Rule set 3 tapes made between v10 and v12 replay differently after this; rules 1 and 2 are untouched.)

**Gravity orders.**

- **Coast:** engines cold; the bodies do the steering. Fuel is untouched.
- **Orbit:** circle a chosen body at Close (25 ls), Near (60) or Far (120), keeping whichever way the formation already swung and easing in and out of the ring; a moving body carries its orbiters, so one can circle the Moon around the Giant.
- **Slingshot:** aim a pass a set distance past a body and fall through it with only side-thrust - the speed the fall gives is kept, not fought.
- **Dodge:** every engine-driven order (course, point, attack, join) feels the bodies ahead; if the next few minutes' straight line would pass within twice a body's radius plus 6 ls, the aim bends to that clearance. Enemy admirals obey this, but still do not exploit gravity for advantage - that is step 6 of the brief, not built.

The staff's forecasts, the best-guess outlines and the red "could be" areas coast every enemy forward under gravity (`coastAll`: one pass per formation, recomputed when the picture has moved on by 20 s), so curved enemy tracks show.

**Split (v13, any rule set).** A formation can divide itself into 2 to 5 new formations, sharing its ships out as evenly as class value allows (heaviest hulls first into the least-loaded part - a join in reverse: the hulls are dated out of the old formation and cloned into the new, so delayed views stay truthful until the news arrives). The parts inherit course and speed and are named A, B, C… off a common base name. The order travels by light like any other. Cards, the Join and Target lists and the number keys follow the real group list, which can now grow. Old tapes hold no split orders, so no new rule set was needed.

## 5. Enemy admiral

The admiral plans from what the enemy flagship sees, and sends orders at light speed like the player. Skill runs from 0 to 1.

| Level | Skill | Thinks every | Edge pass | Poor formation | Late swerve | Answers a swerve | Masses fleet | Gunnery |
|---|---|---|---|---|---|---|---|---|
| Rigid | 0.10 | 60 s | 0% | 90% | 0% | 0% | No | 0.66 |
| Drilled | 0.40 | 31 s | 100% | 54% | 32% | 34% | No | 0.82 |
| Cunning | 0.65 | 12 s | 100% | 23% | 85% | 68% | Yes | 0.96 |
| Veteran | 1.00 | 12 s | 100% | 5% | 85% | 95% | Yes | 1.15 |

**Speed:** under rules 1-2, Rigid orders 0.2c and never brakes for the pass; the others cruise at 0.3c and brake as the player does; evasions are flown at 0.36c. Under rule set 3 the levels order 0.10c (Rigid 0.13c, evasions 0.14c). Admirals use orbits and slingshots only by accident, never by plan (step 6 of `design/solar-systems.md`, not built).

"Poor formation" means choosing wedge or line, which are currently weaker than globe.

- **Target choice:** from skill 0.5, the whole fleet masses on one formation, favouring near and weak ones. Below that, each formation attacks its nearest enemy.
- **Late swerve:** rolled once per approach. Up to 28% of swerves are evasions, and the rest switch edge.
- **Above skill 0.7:** after at least three observed turns, it may aim towards the side the player usually swerves to, and it times swerves more tightly.
- **Above skill 0.75:** it evades when its formation is worth less than 45% of its opponent.

### 5.1 Learning admiral

- Starts at skill 0.10 and gains 0.02 for each close pass it sees, up to 0.16 per battle. It gains a further 0.07 if the player wins.
- Records which way the player's formations turn during close passes. The record fades by 30% after each completed battle.
- Named levels change at skill 0.2, 0.5 and 0.8.
- Saved in the browser under the `localStorage` key `oldlight-war` as `{skill, habit, seen, fought}`. If storage is unavailable, the game still works but forgets.
- Starting a new battle partway through keeps what was learned so far.

## 6. The player's picture

Every frame, `look()` rebuilds `seen`: one entry per formation, as it appears from the flagship.

| On the map | Meaning |
|---|---|
| Solid ships | What you see now, which is old light |
| "Left wing, 5 min" | Name and light distance, with speed and bearing below |
| Rings | Light distance from the flagship |
| Outlined ships | Best guess of where they are now or, while planning, when the order arrives |
| Faint line | Ties an outline to its solid ships |
| Red area | Where an enemy could be at that same moment |
| Arrow | Direction and speed of travel, as seen |
| Yellow hook | The formation is swinging, and which way |
| Flame | Engines burning |
| Yellow arc | Your order on its way to one formation |
| Green arc | The reply on its way back |
| Yellow dashed line | While planning: the path the drafted order would produce |
| Pale ring | A change your formations carried out, spreading at light speed from where it happened (section 6.1) |
| Orange pulse, lit enemy card | An enemy formation the ring has reached: it can see the change from then on |

- The red area assumes the enemy keeps its seen speed but can turn at full thrust. It is not drawn when it would swamp the view.
- Best-guess outlines are hidden when they are less than 16 pixels from the solid ships, and in close-ups when no order is being planned.
- **Show the truth** draws outlines at real present positions instead. It is a cheat for learning and testing.

### 6.1 The light your changes travel by (v14)

A teaching overlay; it reads the simulation and never changes it. Whenever one of your formations actually carries out something new - a fresh order, speed, pass edge or shape, or one it chose itself, like braking for the pass or coming about after it - a pale ring starts at the formation's position and grows at c from that moment. When the ring passes an enemy formation, that formation can see the change from then on: an orange pulse marks the moment on the map, the enemy's card lights up for a couple of minutes, and the log says so. Rings fade out after about 2,600 s. Like "Show the truth", this shows something real rather than what the flagship can see; it exists to teach the timing of the game.

## 7. Giving an order

1. **Pick** one or more formations: click replaces the selection, shift-click adds or removes a formation, **All** picks every living one. The game pauses. Orders apply to every picked formation.
2. **Choose** a target, or click the map for a course. With one formation picked you can instead combine it with another (see below).
3. **Set** a speed with the slider, from 0.02c to 0.40c in steps of 0.01c. The rest is optional.
4. **Send**, or cancel. The game resumes at its earlier speed.

| Option | Choices | Default |
|---|---|---|
| As you close with a target | Slow to 0.2c combined, or hold my speed | Slow |
| Combine with (one or more formations selected) | None, Main body, Left wing, Right wing | None |
| When to act (more than one formation selected) | All together, or as each receives it | All together |
| Pass the target | Evade left, left edge, through, right edge, evade right | Through |
| Formation | Globe, wedge, line | Globe |

- **All together** sets the order's `at` to the forecast arrival time at the last formation. The flagship's own formation waits too, and each card counts down.
- Nothing leaves the flagship until Send.
- A summary line spells out the order, its arrival time, the reply time and, where it can be worked out, the time to contact, the combined speed and the expected accuracy.
- If the player had already paused, the game stays paused after sending. Pressing a time-compression button (not the speed slider) while planning restarts time.
- With All, a course order keeps the formations' spacing.
- **Combine with** issues a join order: each picked formation steams to the chosen one and its ships form one body with it on meeting; the target cannot itself be among the picked formations. Concentration is real — every gun of the merged formation aims at once, shields stack and point defence rises — but the lump can be attacked from several bearings at once and point defence caps at 13 ships. Chains are allowed; all three formations can become one. Once the light of a transfer reaches the player, the formation that joined away loses its card.
- Clicking an enemy with nothing selected picks the flagship's formation and drafts an attack.

## 8. Forecasts

`sim.forecast()` produces the outlines, order times and planned path, using only the flagship's picture.

1. Start from the formation as last seen, including the orders it was following then.
2. Run the real steering code forward, applying orders already sent when their light would arrive.
3. Stop when a new order sent now would reach it. This gives the arrival time and position.
4. Estimate the reply time from there, assuming the flagship holds its velocity.
5. For a synchronised order, continue on existing orders until the shared moment. All outlines then show that moment.
6. If an order is drafted, apply it and continue for up to 9,000 s to draw the path. For an attack, this also gives the combined speed at contact.

Enemies are assumed to hold course and speed. Forecasts refresh roughly every 0.35 to 1.9 s while time runs, and once per change while paused.

In nine test cases, run before the 0.2c limit was added, the arrival time was within 10 s of the actual one. Positions were within 0.5 ls for course and point orders. For formations already attacking they were up to 114 ls out, because those react to things the flagship has not seen yet.

## 9. Main loop

`frame()` runs on `requestAnimationFrame`:

1. Set the time rate: Pause, 20×, 60× or 240× (rule set 3: Pause, 60×, 240× or 600×), then apply Auto slow.
2. Run whole simulation steps for the elapsed time, for at most about 35 ms per frame. The leftover fraction keeps motion smooth.
3. Rebuild the player's picture, deliver messages whose light has arrived, and check for enemy course changes.
4. Refresh forecasts, move the camera and draw.
5. Every 250 ms, update the command bar and side cards and check for the end of the battle.

**Auto slow** caps the rate. The first matching row applies:

| Situation, as seen from the flagship | Cap |
|---|---|
| Opposing formations within 11 ls, for up to 14 real seconds | 8× |
| A nearby enemy has just been seen swerving, for 7 real seconds | 6× |
| Contact expected within 260 s, or formations within 25 ls | 20× |

Only sideways changes count as swerving, so braking does not raise the alarm.

**Auto camera** frames all formations and their outlines, and zooms in on a pass. Dragging or zooming switches it off.

## 10. Replays

The simulation is fully repeatable, so a recording is only its starting conditions and orders:

```json
{"rules": 2, "scenario": "even", "seed": 2026, "foe": {"skill": 0.65},
 "orders": [{"t": 30, "o": [[0, {"order": {"type": "attack", "target": 5}}]], "d": true, "why": "Optional comment"}]}
```

- `t` is the simulation time of sending, and `o` lists pairs of formation number and change. `d` is false only if the order was sent while time was running.
- **Your last battle:** saved in `localStorage` under `oldlight-last` when a battle ends or is left, if at least one order was given. Only the latest is kept.
- **Claude's battle:** built into the page as `CLAUDES`, with a comment for each order. It uses rule set 1.
- Playback pauses at each order, shows its forecast and comment, then sends it. **Carry on** skips the wait.
- During playback, orders can't be given, and the learning admiral's record is not changed.
- A recording with no `rules` entry is treated as rule set 1. `rules` can also be 3 (the slow sea). Rule set 3 tapes made between v10 and v12 replay differently now, because the gravity rebalance changed the Sun (section 4.12); rule sets 1 and 2 are unaffected.
- Join orders are new in v4; no older recording contains one, so rule set 2 still replays every old tape exactly and no new rule set was needed.

## 11. Controls

| Input | Action |
|---|---|
| Click or tap a formation or its card | Select, or cancel if already selected |
| Click or tap an enemy, or its outline | Make it the target |
| Click or tap empty space while planning | Set a course |
| Drag, wheel, pinch | Pan and zoom |
| 1, 2, 3, A | Select a formation, or all |
| Enter, Esc | Send, cancel (Esc closes an open option strip first) |
| Space | Pause or resume |
| Hover or tap the manoeuvre / body / distance / pass icons | Open the floating option strip |

The command bar carries everything: the time buttons, the view buttons (Cam, Slow, Guess, Truth) and New, and the order controls. The ? button beside the title opens the How to play card; its Close button closes it. Below 1000 px the My and Foes buttons in the bar open and close the side panels; below 700 px the panels slide over the map, one at a time.

## 12. Testing

Since the Step 0 safety net there is a Node test suite under `test/`, run with one command:

```
node test/run.js
```

It checks three things against golden references captured from the proof-of-concept build (`test/golden/`):

- **Battle reproducibility** — five fixed battles across rule sets 1, 2 and 3, both scenarios, several admirals, with and without scripted orders, each run to a deterministic stop; the full final state must match exactly (bit-for-bit, via the portable `det` maths).
- **Campaign save/reload** — a seeded fresh campaign, a v1→v2 save migration and a mid-route save with battle wear, each driven through the real `window.Campaign` API; the saved JSON must match the reference and survive save → reload → save unchanged. The campaign code is DOM-bound, so the harness supplies a small test-only DOM/canvas/`localStorage` stub (`test/lib/load-campaign.js`); nothing in the game changes.
- **Soak** — twenty computer battles all reach an outcome rather than running forever.

Regenerate the references deliberately with `node test/capture-golden.js` (only with a reviewed reason — it redefines "correct"). Because `build.js` rebuilds the game byte-for-byte, the references stay valid across the split.

Under the hood the suite extracts the simulation block the same way as this snippet:

The simulation block can be extracted and run in Node:

```js
const fs = require('fs');
const html = fs.readFileSync('the-lost-fleet.html', 'utf8');
const code = html.split('<script id="simcode">')[1].split('</script>')[0];
const Sim = eval(code + ';Sim');

const sim = new Sim('even', 42, {skill: 0.65});
sim.send(0, 0, {order: {type: 'attack', target: 3}});
let result = null;
while (!result && sim.t < 40000) {
  sim.step();
  sim.fx = []; sim.news = []; sim.fired = null;   // normally emptied by the interface
  if (sim.t % 20 === 0) result = sim.outcome(0);
}
console.log(result, sim.t);
```

This uses the current rules.

Formation numbers are 0 to 2 for the player and 3 to 5 for the enemy. The same seed and the same orders give the same battle.

**Difficulty check:** a simple scripted player fought 8 even battles at each level under the current rules, each stopped at 14,000 s. This is a small sample.

| Level | Player won | Player lost | Unfinished or drawn |
|---|---|---|---|
| Rigid | 7 | 1 | 0 |
| Drilled | 7 | 0 | 1 |
| Cunning | 6 | 0 | 2 |
| Veteran | 1 | 7 | 0 |

That difficulty check was a one-off script. The standing automated suite is `node test/run.js`, described at the top of this section; it guards reproducibility and the save/reload round-trip, not balance.

## 13. Known limits

**Balance**
- Globe was clearly the strongest formation when last tested, before pivot-and-burn flight was added. Wedge and line have no real purpose yet.
- Rigid, Drilled and Cunning are too close in difficulty, and Veteran is a big jump.
- Slower passes give more time to react, so light delay matters less in the final approach than it did at 0.3c.

**Departures from the books**
- Ships cruise at 0.3c rather than about 0.1c, so that light delay matters. They brake to about 0.1c to fight, and the 0.2c combined limit follows the books.
- Weapon ranges are stretched to light-seconds, so that a pass can be seen.
- Battles are flat. There is no up or down.
- Time dilation and visual distortion are ignored.

**Places where the truth leaks past the light delay**
- The flag moves to another formation instantly.
- Gunners and missiles use true positions, though only at close range.
- A formation uses true distance to decide whether an enemy is near enough to look for.
- A formation uses true distance to decide whether it has caught up with a friendly formation it is combining with.
- The draw conditions use true positions and fuel; rule set 4's out-of-reach test (gunnery range and whether an enemy is closing) likewise reads true positions and velocities.
- The learning admiral's "level up" messages appear at once.

**Not built**
- The rest of the campaign: enemy fleets and news-by-light, battles + ESCAPE, campaign scoring and route replay, and the auto-balance harness (`design/campaign.md` steps 4–8; roadmap in `design/campaign-plan.md`). The core loop — star map, campaign state, in-system traversal, jumping and peaceful activities (fleet repairs / resupply) — is built; see `progress.md`.
- Enemy admirals that exploit gravity, and a permanent Node test suite (steps 6 and 7 of `design/solar-systems.md`)
- Captains with their own personalities
- Saving a battle in progress. Reloading the page loses it.
- A library of recordings, or sharing them
- Multiplayer
- Sound
