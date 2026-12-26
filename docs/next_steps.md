# Next steps: from proof of concept to game

This describes what to build next. `spec.md` describes what already exists. When a step is finished, move its final rules into `spec.md`.

**All numbers here are starting guesses.** Keep them together in one config file so they are easy to tune.

## 1. The game we are aiming for

You command a fleet trapped behind enemy lines and must get it home. You never see the present, only old light and old news. Neither does the enemy.

**The loop**

1. Your auxiliaries need raw materials, so you must stop.
2. Stopping costs time and gets you seen.
3. News of you spreads, but only as fast as ships can carry it.
4. The enemy moves its limited fleets to trap you.
5. You choose a route, using reports that may be out of date.
6. You fight, slip past or run. Losses and damage stay with you.

Every feature must strengthen this loop. If it doesn't, leave it out.

## 2. Ground rules for every step

- **No cheating by the enemy.** Enemy decisions use only what the enemy has seen or been told.
- **No free truth for the player.** Every screen shows what the flagship knows, with its age. The Truth view is a practice tool only.
- **Repeatable.** The same seed and the same choices give the same result. All randomness comes from the campaign or battle seed.
- **Portable maths.** In the simulation use `det.sin`, `det.cos`, `det.atan2`, `det.hypot` and `Math.sqrt`, never the browser's own versions of the first four.
- **Rule sets.** A change that alters how a battle plays goes into a new rule set, so old recordings still match.
- **Admiral only.** The player commands formations, never single ships.
- **Self-contained.** The finished game is one HTML file that runs from `file://` and never uses the network.
- **Old saves.** Give every save a version number. Convert older saves, or refuse them with a clear message.
- **Plain screens.** Short labels on the map, no explanatory notes.

## 3. Build order

| Step | What | Depends on |
|---|---|---|
| 0 | Safety net: tests, version control, split files | nothing |
| 0.5 | Reflow: two-door menu, battle setup card, out-of-reach ending | 0 |
| 1 | Small campaign with a win, a loss and an escape | 0 |
| 2 | Enemy high command | 1 |
| 3 | Intelligence reports | 2 |
| 4 | Hypernet | 2, 3 |
| 5 | Auxiliaries, asteroid belts and mining | 1 |
| 6 | Civilian traffic | 2, 3 |
| **Checkpoint** | **Is the small campaign fun? Fix it before going on.** | 1 to 6 |
| 7 | Captains, trust and mutiny | checkpoint |
| 8 | Training battles and debrief | checkpoint |
| 9 | Full map and balance | 7 |
| 10 | More from the books, one at a time | 9 |
| 11 | Polish | 9 |
| 12 | Testers and release | 11 |

---

## Step 0. Safety net

**Why:** the code is about to grow a lot, and mistakes must be easy to find and undo.

- Put the project under version control, with the current version tagged `proof-of-concept`.
- Split the single file into source files: battle simulation, campaign, enemy command, map data, interface, drawing, config.
- Add one small build script that joins them back into a single HTML file.
- Add automatic tests that run in Node:
  - a fixed battle gives the same final state as before the split
  - save, reload and continue gives the same campaign
  - 20 computer battles all finish

**Done when:** one command runs all tests, another builds the game, and it plays exactly as before.

## Step 0.5. Reflow

**Why:** agree the whole-game flow before building the campaign onto it. Full brief and screen
mock-ups: [`design/game-flow.md`](design/game-flow.md).

- **Two doors.** The main menu leads with Campaign (Resume / New / Browse) and Single battle
  (Set up a battle), with Practice and replays below; battle setup moves to its own card.
- **A single battle never touches a campaign.** The bar's Menu button banks, saves and leaves
  a live campaign system before showing the menu.
- **Fight to the end.** A new rule set (4) replaces the timer-draw with an "out of reach"
  ending: the fight ends by disengagement only when every enemy is beyond gunnery range and
  none is closing, shown by a visible break-off countdown that resets only when the enemy
  turns back — never on your own chase. Rules 1–3 are untouched, so recordings and the golden
  tests stay valid.

**Done when:** the menu presents Campaign and Single battle as separate doors, a single battle
leaves a saved campaign intact, and a battle only ends in a draw when the enemy truly cannot be
brought to action. (Delivered 2026-12-26 — see `progress.md`.)

## Step 1. Small campaign

**Why:** if a small map isn't fun, the full one won't be either.

- A second map of 8 to 12 systems, picked from the existing data and stored in the same format. Choose the map when starting a campaign.
- It needs a start, a home system, at least three different routes, one dead end, two belts, two gas giants and one enemy shipyard.
- **Escape:** a formation within 15 ls of a jump point can jump out. Ships left behind are lost.
- **Arrival:** I enter a system at the jump point I came through.
- **Lose:** no battleships or cruisers left.
- **Win:** reach home. Score by ships saved and days taken.
- An end screen showing the route, the battles and the losses.
- For now, place two enemy fleets that move by simple rules. Step 2 replaces them.

**Done when:** a campaign can be won, lost and replayed from the start without touching the code.

## Step 2. Enemy high command

**Why:** this is the opponent. Everything else depends on it.

### Forces
- A fixed total: about 40 ships on the small map and 150 on the full one, split into fleets and garrisons.
- Losses are permanent. Shipyards add 2 ships every 10 days. Raiding a shipyard stops it for 20 days.
- Damaged fleets must return to a base to repair.

Each fleet has: position, or journey with arrival day; its ships and their condition; an admiral with a skill level; and a mission of chase, block, guard or refit.

### News
- News is a message with a source, a day and an arrival day.
- It travels by ship, at normal jump times, and can use hypernet gates.
- **Orders travel the same way.** High command cannot redirect a distant fleet at once.
- A fleet that sees me for itself may act without waiting for orders.
- An inhabited system reports me once light from my fleet has reached it and a courier has jumped out. An empty system reports nothing.

### Deciding
Each day, high command works only from messages it has received:

1. **Where could they be?** From the last sighting, find every system I could have reached by now. Score each one higher if it leads towards home, or has a gate, a belt or a gas giant. Set the score to zero where a fleet has looked and found nothing recently.
2. **What matters most?** Rank crossroads, gates, shipyards and the last approaches to home.
3. **Who goes where?** Match fleets to the best targets. Send only forces strong enough to fight me, joining fleets if needed. Always keep a guard at each shipyard.

### Personalities
| Level | Behaviour |
|---|---|
| Rigid | Sends everyone to the last sighting |
| Drilled | Also blocks the next crossroads |
| Cunning | Splits forces between chasing, blocking and gates |
| Veteran | Works out what I am short of, and waits where I must go to get it |
| Learning | Improves only when survivors of a battle get home to report |

**Tests**
- Move my fleet secretly with no sighting: enemy decisions must not change.
- The enemy total never rises except through shipyards.
- Print a daily log for a test campaign showing what high command believed and why it acted.

**Done when:** I can lose a pursuer by choosing a route it didn't expect, and can also be caught by a trap that makes sense afterwards.

## Step 3. Intelligence reports

**Why:** route choices should be judgements, not guesses.

A report on a system holds: the day it was observed, its source, its reliability, enemy ships as a range, defences, resources and gates.

| Source | Reliability |
|---|---|
| Seen by my own fleet | High when observed, then ages |
| Captured base records | High |
| Freighter records | Medium |
| Prisoners | Medium, sometimes wrong |
| Old charts, given at the start | Low, 60 days old |

- Tapping a system on the star map opens its latest report, with its age shown first.
- Older reports can be opened, so I can see how things changed.
- Enemy fleets appear where last reported, fading with age.
- An **estimate of total enemy strength**, shown as a range such as "90 to 130". It narrows as I learn more.
- Unknown must look different from empty.

**Done when:** I can plan a route from the reports, and being wrong feels like bad information rather than bad luck.

## Step 4. Hypernet

**Why:** it is the game's biggest gamble: fast travel into a possible trap.

- Only some systems have a gate: 3 on the small map, 6 to 10 on the full one.
- Any gate reaches any other gate in 1 to 3 days, whatever the distance.
- My fleet starts with a captured key, so it can use enemy gates.
- Before going, show the destination's latest report and its age.
- I arrive at the gate. A formation within 15 ls of the gate can leave through it again, if it survives that long.
- If the enemy sees me enter a gate, it knows I could come out of any other. If nobody sees me, it learns only when I arrive.
- Each time I use the network, the enemy values its gates more and guards them better.
- The enemy uses gates too, for messages and fleets.

**Tests:** over 50 automatic campaigns, compare always using gates, never using them and mixing the two. Mixing should do best.

**Done when:** I hesitate before using a gate.

## Step 5. Auxiliaries, belts and mining

**Why:** they are the reason the fleet has to stop, and the thing it must protect.

### Auxiliaries
- A new ship class, starting with 4 ships in their own **Support group**. They can join another formation.
- Main engine at 40% of normal, light shields, no weapons except point defence.
- A formation accelerates only as fast as its slowest ship.
- Each carries up to 100 raw materials and uses up to 20 a day. 10 raw materials make one of:
  - 5 missiles
  - half a fuel load for one ship
  - 10% hull repair for one ship
- The player sets priorities for fuel, missiles and repairs, not individual jobs.
- The existing supplies counter stays, for jumping.
- If all auxiliaries are lost, the campaign goes on, but only ports and captured stores can resupply the fleet.

### Asteroid belts
- A ring around the star, generated from the system's belt data. Same system, same belt every time.
- Moving faster than 0.05c inside it damages ships, more so with speed.
- A formation inside can only be seen from within 60 ls.
- Missiles hit half as often inside it.
- Forecasts and automatic steering must know about belts.

### Mining
- Auxiliaries must be in a belt and almost still. Each gathers 25 raw materials a day.
- Show the return and the risk before committing: days needed, and the nearest reported enemy.
- If an enemy fleet arrives while mining, the battle starts with the auxiliaries still in the belt.
- This replaces the current "mine a belt" action.

**Done when:** protecting the Support group changes how I fight, and "one more day of mining" is a hard choice.

## Step 6. Civilian traffic

**Why:** systems feel alive, and secrecy becomes something I can manage.

- Inhabited systems have 1 to 6 freighters, depending on population, moving between worlds, gas giants, jump points and gates.
- They act on what they see, so they react late, like everyone else. Most run for the nearest exit.
- A freighter that jumps out carries news of me.
- A formation that comes within 5 ls at a similar speed can stop one, gaining its records and a few supplies.
- Attacking civilians is possible, but costs trust among my captains (step 7) and makes systems more hostile.
- Traffic must not slow the game down. Move freighters with simple steering, not the full combat code.

**Done when:** I sometimes change my plan because of a freighter.

## Checkpoint

Play the small campaign at least three times. Go on only if the answers are yes:

- Did I want to play again?
- Did I make at least three hard route choices?
- When I lost, did I know why?
- Did the enemy feel clever rather than lucky?

If not, fix steps 1 to 6 first. Adding features will not help.

---

## Step 7. Captains, trust and mutiny

**Why:** the fleet should be people, not numbers.

- Each formation has a named commander, plus about 6 other notable captains, each on a particular ship.
- Traits: bold, cautious, loyal, ambitious or by the book.
- Each has a trust score from 0 to 100, starting at 50 to 70.

| Event | Change in trust |
|---|---|
| Win a battle with light losses | +5 |
| Rescue or go back for ships | +8 |
| Follow their advice, and it works | +5 |
| Heavy losses | -8 |
| Abandon ships | -10 |
| Ignore their advice, and it goes badly | -8 |
| Attack civilians | -12 |
| Retreat | bold -6, cautious +2 |

**In battle:** traits nudge behaviour. A bold commander may attack early, and a cautious one may hang back. I find out when the light reaches me.

**Conferences:** before a major choice I can call one. Three captains give short opinions, which also show who is wavering.

**Mutiny**
- Below 25 trust, a captain gives warnings: complaints, slow replies, private meetings.
- Below 15, after at least two warnings, they may leave at the next jump, taking 10% to 30% of the ships in their formation. They never take the flagship or every auxiliary.
- They then move on the campaign map. They may be destroyed, call for help, or be found and taken back.
- I can act first: talk to them, move them, replace them or give them what they want. Each has a cost.

**Done when:** a mutiny feels like the result of my decisions, and I remember the captain's name.

## Step 8. Training and debrief

**Why:** light delay is hard to grasp at first, even for someone who knows the books.

Three short training battles, each teaching one thing:
1. **You see the past.** One friendly wing and one distant enemy.
2. **Order for later.** Send a wing somewhere it will be needed, not where it is needed now.
3. **The pass.** Closing speed, choosing an edge and slowing for accuracy.

**Debrief** after any battle: play it back with what I saw beside what was true. Mark three key moments, such as "you ordered this 40 seconds after they had already turned".

**Done when:** someone new wins an even fight against Rigid without help.

## Step 9. Full map and balance

- Cut the 153 systems to between 40 and 60. Keep crossroads, bases, shipyards, gates, belts, dead ends and memorable places. Never cut the map in two.
- Keep at least three clearly different routes home, with 8 to 12 jumps on the shortest.
- Set difficulty through enemy ship numbers, high command skill and starting stores.
- Bring the battle admirals' difficulty levels evenly apart.
- Give wedge and line formations a purpose, if globe is still clearly best.

**Tests:** 50 automatic campaigns at each difficulty. Aim for about 1 in 3 getting home on normal. No campaign may get stuck.

**Done when:** two campaigns in a row feel different.

## Step 10. More from the books

Add one at a time, and play it before adding the next.

| Feature | How it feeds the loop |
|---|---|
| Crippled ships: tow, repair or scuttle | Speed against loyalty |
| Prison camps to raid | A risky detour for crews and officers |
| Minefields at jump points | Punishes predictable routes |
| Destroying a gate | Slows the enemy, but risks a huge blast |
| Civilian goodwill | Spared systems may help me, or rise up |
| Sabotage in my own fleet | Trust has consequences |
| A hidden third side | A late surprise that explains odd reports |

## Step 11. Polish

- Sound: a quiet bridge, weapons, and distinct alerts for swerves, contacts and replies
- Smooth running on an iPad, with touch targets of at least 44 px
- Settings: volume, text size, colour-blind colours, reduced motion
- Saves: three slots, plus autosave
- Move Truth view, Empty sea and the Sol layout into a Practice menu
- A clear title screen, credits and version number

**Done when:** nobody has to ask what a button does.

## Step 12. Testers and release

- Give the game its own title. "The Lost Fleet" belongs to the books. Remove any names taken from them.
- The Traveller map belongs to Mongoose Publishing. Check its current terms before sharing, and show its notice. If the game might ever be sold, use an original map instead.
- Check the licences of the planet textures and fonts, and list them in the credits.
- Ask 3 to 5 people to play while you watch. Don't explain anything. Write down where they stop.
- Fix the three most common problems, then repeat with new people.

**Done when:** testers come back without being asked.

---

## Not now

- Multiplayer
- 3D battles
- More planet detail
- Commanding single ships
