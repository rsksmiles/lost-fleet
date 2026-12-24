# Rendezvous orders & the left-behind rule — design note

**Status:** proposed 2026-12-24, not built. Forward design for moving the three
formations together — to a jump gate or any point — and for what happens to a
group that isn't gathered when the fleet jumps. Relates to the deferred
**battles + ESCAPE** work in [`campaign-plan.md`](campaign-plan.md) and the
ESCAPE rule in [`campaign.md`](campaign.md).

## Problem

You can order a formation onto a course or at a target, but you can't tell the
fleet to **gather at a point and wait**, then **travel in together as separate
groups**, arrive together, and **spread back out** on the far side. The campaign
needs exactly this to bring all three groups to a jump gate and jump as one.

The three capabilities:

1. **Hold** — "go here and *stop*", arrive at a point and keep station there.
2. **Assemble** — send all groups to one point so they **arrive together but stay
   separate groups**.
3. **Deploy** — on arrival, spread from a tight cluster to fighting separation.

## What the engine gives us today (and the gaps)

Verified against the current `the-lost-fleet.html`:

- **`point {x,y}` is a fly-*through* waypoint.** Within 35 ls it reverts to a
  `course` order at the current heading and keeps its speed
  (`the-lost-fleet.html`, the `o.type === 'point'` branch). **There is no stop.**
- **`orbit` station-keeps, but only around a body** — it brakes onto a ring and
  holds; nothing station-keeps at a *free* point.
- **`join` already has a real intercept solver** — soonest rendezvous flown at
  chase speed, aimed where the target *will be* — but it ends in `merge()`, i.e.
  one group. We want the groups to stay separate.
- **Synchronised orders exist** — an order with a future `at` waits in the
  formation's `queue` and fires then (`send`/`due`). This is the mechanism for
  "arrive together".
- **`speed` / `match`** cruise and brake; `fly()` can decelerate (orbit and
  attack both brake through it).

## Design: add one primitive, compose the other two

Keep the `Sim` block deterministic — add a **single** new primitive and build
Assemble and Deploy on top of it in the interface.

### 1. Hold — the one new sim primitive

A `hold` flag on the point order (`{type:'point', x, y, hold:true}`), preferred
over a separate order type (fewer concepts for the player):

- Steer to the point, but **brake on approach so arrival speed ≈ 0** — reuse
  orbit's deceleration profile (`vin = √(2·ACC·0.8·max(0, d−r))`).
- Then **hold station**: each step cancel residual velocity + gravity with small
  burns (orbit already does this against a body; this is the same against a fixed
  point). At a jump gate (~640 ls, the weak-gravity Mars–Jupiter annulus) it is
  cheap and stable.

This is the only change inside the deterministic engine.

### 2. Assemble — a UI meta-order, no new sim code

Select the groups, pick the gate (or any point). The interface:

- issues each group a `point{hold}` to a **small distinct offset** around the
  target (a short arc, ~20–40 ls apart, all inside the 15 ls jump zone) so they
  arrive **adjacent, not stacked**, each still its own formation;
- times arrival together via the existing `at`/`queue`: take the farthest group's
  ETA at cruise, then give the nearer groups a later `at` start so everyone
  converges at the same moment (uniform cruise speed, staggered starts — tidier
  than per-group speeds, and kinder on fuel).

Assemble therefore *compiles to* three synchronised `point{hold}` orders.

### 3. Deploy — the same primitive, offsets around the arrival point

On arrival hand each group a `point{hold}` (or course) to its station — main
centre, wings ±110 ls, as in `begin()`'s opening layout. From a tight cluster
they fan out to fighting separation. Expose it as a manual order **and** fire it
automatically on jump-arrival.

**So: Hold is the atom; Assemble and Deploy are molecules.** Minimal engine
surface, maximal reuse.

## Campaign tie-in: jumping the cluster

Today the jump arms on the *flagship* within 15 ls and rebuilds the whole fleet
at the destination, so positions in the departing system are ignored and nothing
is ever left behind. The target behaviour:

- the jump takes **every player group within 15 ls** of the gate, carried as
  **separate** formations;
- they arrive **clustered at the destination's entry gate**, then auto-**Deploy**
  to separation.

(That "jump everyone in the zone, leave the rest" is also the deferred ESCAPE
battle rule, so Assemble + jump-the-cluster is a down payment on it.)

## The left-behind rule

A group outside the 15 ls zone at jump time splits by **whether there's a
threat** — the same peacetime/battle split the game already has.

| Situation | A group outside the zone when you jump |
|---|---|
| **Peacetime** (current state) | Never orphaned. The Jump control only fully arms with the fleet assembled; otherwise it warns ("N ships will be left behind — jump anyway?"). Assemble is the tool to gather them. |
| **Battle / ESCAPE** (deferred) | **Lost.** Abandoned to the enemy and struck from `camp.fleet` permanently (`campaign.md`: "Ships left behind are lost"; "Lost ships are gone"). No stranding, no going back. |

### Decision to lock in: a monolithic fleet

Keep the campaign fleet a **single travelling fleet — all-or-nothing jumps.** It
is never stranded across systems; a group is only ever **lost**, and only when a
battle forces the choice. Splitting the fleet across systems (multiple
locations, partial battles, a "go back for them" sub-game) is large scope for
little gain and is explicitly rejected here.

## Caveats (features, not bugs)

- **Perfect sync is impossible by design.** You see only old light and orders
  arrive late, so Assemble is a best-effort plan off your staff's guess; arrival
  may be slightly ragged. Lean into it rather than fake precision — it fits the
  game's whole premise.
- **Fuel.** Holding station and assembling both burn fuel (rule set 3 is
  fuel-limited), so Assemble carries a real tactical cost.

## Open decisions

1. **Hold:** a `hold` flag on `point` (recommended) vs a distinct `station`
   order in the picker.
2. **Assemble target:** jump gates only, or any clicked point too (recommended —
   barely more work, generally useful).
3. **Deploy:** auto on jump-arrival, manual order, or both (recommended: both).
4. **Monolithic fleet:** confirm the all-or-nothing rule above (recommended).

## Build order when picked up

1. `point` `hold` flag (brake-to-station + station-keep) — the primitive.
2. Assemble meta-order + the multi-select "Assemble" control.
3. Jump-the-cluster + auto-Deploy in the campaign jump; peacetime assemble/warn
   gate on the Jump control.
4. The battle/ESCAPE "left behind = lost" half lands with the deferred battles
   work, reusing the same 15 ls zone and Deploy.
