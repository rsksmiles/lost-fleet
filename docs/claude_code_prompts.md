# Claude Code prompts

Put `next_steps.md` and `spec.md` in the project folder. Then paste these prompts **one at a time, in order**.

**How to use them**
1. Start a fresh session for each step.
2. Paste the prompt. Claude Code will reply with a plan. Read it, ask for changes, then say "go".
3. When it finishes, play the game using its test list.
4. If something is wrong, describe what you saw. If it's right, move to the next step.

---

## Prompt A. Standing rules (once, before step 0)

```text
Read next_steps.md and spec.md, then look through the code.

Create a CLAUDE.md for this project with these rules:

WORKING METHOD
- We build next_steps.md one step at a time, in order. Never start the
  next step without my say-so.
- For each step: read its section and the related code, give me a short
  plan, and wait for my "go".
- Work on a branch for each step, with small commits. Don't merge until
  I say it works.
- When finished: run all tests, update spec.md, then give me a list of
  up to 6 things to try in the game.
- If the code and next_steps.md disagree, or a rule won't work, stop
  and ask. Don't quietly choose.

CODE RULES
- Copy in the "Ground rules" section of next_steps.md.
- All tunable numbers go in one config file, with a comment on each.
- Keep the battle simulation free of any page or drawing code.

TALKING TO ME
- Plain English, short, and tell me what changes for the player.

Then list anything in next_steps.md that already exists in the code, and
anything you think will be difficult. Change nothing else yet.
```

---

## Prompt 0. Safety net

```text
Do step 0 of next_steps.md: tests, version control and splitting the file.

- Before changing anything, record the results of 5 fixed battles and
  one fixed campaign. These are the reference for the tests.
- Tag the current version "proof-of-concept".
- Only move code in this step. Don't improve or rename things on the way.
- The built game must still be one HTML file that runs from file://.
- Don't watch replays through in a browser. Compare the final states.

Plan first, then wait for my go.
```

## Prompt 1. Small campaign

```text
Do step 1 of next_steps.md: the small campaign.

- Reuse the existing star map code and data format.
- Before building, show me the 8 to 12 systems you picked, how they
  link, and why. I want to approve the map.
- Damage, fuel and munitions already carry over between battles. Check
  that they also survive escaping, saving and reloading.
- Test: 20 automatic campaigns, all ending in a win or a loss.

Plan first, then wait for my go.
```

## Prompt 2. Enemy high command

```text
Do step 2 of next_steps.md: the enemy high command.
This is the most important step, so take care over the design.

- Put it in its own file. It must receive a "what the enemy knows"
  object and never the real campaign state, so it cannot cheat.
- Build it in this order, stopping after each part to show me:
  1. fleets, the fixed total, and movement
  2. news and orders that travel by ship
  3. the daily decision
  4. the five personalities
- Add a developer screen showing what the enemy believes, each fleet's
  mission, and messages on their way. Keep it out of the normal game.
- Write the "secret move" test before writing the decision code.
- Test: 20 automatic campaigns for each personality. Show me how often
  each one catches the player.

Plan first, then wait for my go.
```

## Prompt 3. Intelligence reports

```text
Do step 3 of next_steps.md: intelligence reports.

- Build reports from the same news system the enemy uses.
- The player's screens must read only from reports, never from real
  enemy positions. Add a test for this.
- Match the current star map style. Show the age first, then the facts.
- Show me a mock-up of the report panel before building it.

Plan first, then wait for my go.
```

## Prompt 4. Hypernet

```text
Do step 4 of next_steps.md: the hypernet.

- Suggest which systems get gates on the small map, and why.
- Extend the enemy's daily decision to cover gates. It should have to
  choose between guarding gates and blocking lanes, and never have
  enough ships for both.
- Run the comparison in the spec: always gates, never gates, mixed.
  Tune the numbers until mixing does best, and show me the results.

Plan first, then wait for my go.
```

## Prompt 5. Auxiliaries, belts and mining

```text
Do step 5 of next_steps.md: auxiliaries, asteroid belts and mining.

- Do it in three parts, stopping after each: belts in battle, then
  auxiliaries, then mining.
- Belts and auxiliaries change how battles play, so use a new rule set.
- Update forecasts, automatic steering and the enemy admirals so they
  all understand belts and slow ships.
- Enemy admirals should see auxiliaries as a tempting target. The
  better ones should try to draw my escorts away first.
- Belts must draw smoothly on an iPad. Tell me the frame rate.

Plan first, then wait for my go.
```

## Prompt 6. Civilian traffic

```text
Do step 6 of next_steps.md: civilian traffic.

- Use simple, cheap movement for freighters.
- Their news must go through the same news system as everyone else's.
- Trust between captains doesn't exist yet. Record attacks on civilians
  now so step 7 can use them.
- Test: a freighter that never gets away must never cause a report.

Plan first, then wait for my go.
```

## Checkpoint prompt

```text
We are at the checkpoint in next_steps.md. Don't add features.

- Run 50 automatic campaigns on the small map. Tell me: wins, average
  days, battles, ships saved, gates used, days spent mining, and the
  most common reason for losing.
- Tell me which choices the numbers say don't matter, because one
  option is always best.
- I'll play it and give you notes. Then suggest the three changes most
  likely to make it more fun, and wait.
```

## Prompt 7. Captains, trust and mutiny

```text
Do step 7 of next_steps.md: captains, trust and mutiny.

- Do it in three parts, stopping after each: captains and trust, then
  conferences and traits in battle, then mutiny.
- Every trust change must have a reason the player can look up.
- Write at least 40 short lines for conferences and warnings, varied by
  trait. Use original names, none from the books.
- A mutiny must never happen without at least two warnings the player
  could have seen. Add a test for this.
- Trait behaviour changes battles, so use a new rule set.

Plan first, then wait for my go.
```

## Prompt 8. Training and debrief

```text
Do step 8 of next_steps.md: training battles and the debrief.

- Each training battle should take under 5 minutes and teach one idea.
- Teach by doing. No more than two short sentences on screen at a time.
- Build the debrief from the existing recordings. Choose the three key
  moments automatically, and explain each in one plain sentence.

Plan first, then wait for my go.
```

## Prompt 9. Full map and balance

```text
Do step 9 of next_steps.md: the full map and balance.

- First show me which systems you would keep and cut, with a picture of
  the resulting map. I want to approve it.
- Then balance using automatic campaigns. Change one number at a time
  and keep a log of what you tried.
- Test each formation and passing side against each enemy admiral. Show
  me the table before changing any combat rule.

Plan first, then wait for my go.
```

## Prompt 10. More from the books

Use this once for each feature, changing the name each time.

```text
From step 10 of next_steps.md, add only this feature: CRIPPLED SHIPS.

- Write a half-page design first: what the player decides, what it
  costs, how the enemy reacts, and how it feeds the main loop.
- If you don't think it improves the loop, say so.
- After building it, run 50 automatic campaigns and tell me what changed.

Design first, then wait for my go.
```

Suggested order: crippled ships, prison camps, minefields, destroying a gate, civilian goodwill, sabotage, the hidden third side.

## Prompt 11. Polish

```text
Do step 11 of next_steps.md: polish.

- Start by playing through the game in a browser as a new player would.
  List everything confusing, slow or ugly, worst first.
- Let me choose from the list before you change anything.
- Generate sounds in code, or use files whose licence allows it. The
  game must still be one file.
- Check it at iPad size, both ways up.

List first, then wait for my go.
```

## Prompt 12. Testers and release

```text
Do step 12 of next_steps.md: get ready for testers.

- Search the code, text and data for names from the Lost Fleet books and
  from Traveller, and list them for me.
- List every outside asset with its source and licence. Mark any you
  can't confirm.
- Suggest 10 original titles.
- Write a one-page feedback form with no more than 8 questions.
- Add a "copy report" button that gathers the version, seed and
  recent choices, so I can reproduce a tester's problem.

Don't publish or upload anything.
```
