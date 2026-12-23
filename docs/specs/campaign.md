# Campaign — requirements

Original brief, preserved verbatim so the requirements are not lost.
Canonical spec for the game as a whole remains `spec.md`; the map it
uses comes from `star_map.md` (`map.json`).

**Goal:** Add a campaign that uses `map.json`. Read `spec.md` first.
Keep campaign code separate from the battle simulation. Single battles
must still work exactly as before.
Do one step at a time, then stop and tell me what to test.

**STORY:** my fleet is trapped at Cronor, deep behind enemy lines.
I must get it home to Regina.

## Step 1: Campaign state

Keep: day, current system, systems visited, seed, my fleet, and every
enemy fleet. My ships carry their hull damage, missiles, grapeshot and
fuel from battle to battle. Shields always refill. Lost ships are gone.
Save after every action, with Export and Import buttons.

## Step 2: Moving

Jump time: 4 days for 1 hex, 7 for 2 hexes, 10 for a long jump,
1 for a hypernet gate. Each jump uses one unit of supplies.
Start with 6 units and hold at most 8.
With no supplies I can still jump, but every ship loses 10% hull.

## Step 3: Things to do in a system

| Activity | Time | Effect |
|---|---|---|
| Skim fuel at a gas giant | 2 days | refills battle fuel, +2 supplies |
| Mine a belt | 3 days | +1 supplies |
| Field repairs | 4 days | +15% hull, up to 70% |
| Friendly or neutral A/B port | 5 days | full repair, missiles, supplies |
| Raid an enemy A/B port | battle | win: +4 supplies, half missiles |

Every day spent gives the enemy time to close in.

## Step 4: Enemy fleets

- Start with 5 fleets of 12 to 30 ships at enemy naval bases.
- They move by the same lanes and jump times as me.
- News also travels only by ship. An enemy fleet learns where I was
  after the time it takes to jump from there to it.
- I get the same treatment: show enemy fleets where they were last
  reported, with the age, such as "Fleet 3, 9 days ago".
- They hunt towards my last known position. Better admirals try to
  cut me off at crossroads instead of following.
- Enemy hypernet gates are always guarded.
- Destroyed fleets are replaced after 40 days, at most twice.

## Step 5: Battles

Start a battle when I enter or stay in a system with an enemy fleet.

- Build the battle map from the system: a sun, its gas giants, one
  main world, and a jump point at the edge for every lane, on the side
  facing the system it leads to. Same system, same layout every time.
- I arrive at the jump point I came through. The enemy may be anywhere,
  and I only see it as old light.
- New way to end a battle: ESCAPE. A formation within 15 ls of a jump
  point can jump out. Escaped ships are safe. Ships left behind are lost.
- If I escape, I arrive in the next system.
- Offer "Resolve automatically" using the computer admiral for my side.
- Afterwards, copy damage, ammunition and losses back to the campaign.

If this changes how battles play, put it in a new rule set.

## Step 6: The learning admiral

Use one learning admiral for the whole campaign. It improves only from
fleets that survive a battle with me and get home to report.

## Step 7: Winning and losing

Win: reach Regina. Score by ships brought home and days taken.
Lose: all battleships and cruisers are gone.
At the end, show my route on the map with the battles marked.

## Step 8: Tests

- Play 50 campaigns automatically with simple choices. Report how many
  get home, the average days, battles fought and ships left.
- Aim for about 1 in 3 getting home. Tune supplies and enemy fleet
  sizes first.
- Save, reload and continue: identical result.
- No campaign may get stuck with no possible move.

Then update `spec.md`.
