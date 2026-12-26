# Game flow — screens, options and suggested changes

**Status: partly built.** The core reflow landed as **Step 0.5** on 2026-12-26 (two-door menu, the
battle setup card, the "Menu" button, and the out-of-reach ending with its break-off countdown — see
`progress.md` and `spec.md`). The campaign-only pieces (the Escape card, the in-system threat strip,
star-map tweaks) remain forward intent for Step 1+.

This maps the whole game as the player moves through it — every
menu, card and bar — shows it as a flowchart, and suggests changes to the content and
flow. Nothing here is built yet; it is a brief to agree on *before* Step 1. Flow diagrams
are [Mermaid](https://mermaid.js.org) (they draw on GitHub); the pop-up layouts are plain
ASCII so they read anywhere.

Read `spec.md` for how the game behaves today and `next_steps.md` for the build order.
When any of this is agreed and built, fold the settled parts into `spec.md` and delete them
from here (the `design/` rule in `docs/README.md`).

---

## 1. The player's mental model: two doors

Everything hangs off **two top-level choices**, exactly as you put it:

- **Campaign** — the real game. Trapped behind enemy lines, fight your way home. It is
  **saved**, so it can be **started** and later **resumed**. It spans many systems and
  many battles; losses, damage and days carry across all of them.
- **Single battle** — one stand-up fight, set up fresh. **Played any time, saved nowhere,
  touches no campaign.** Win, lose or break off, you are dropped back at the menu and your
  saved campaign is exactly as you left it.

Two supporting doors sit below those, clearly secondary:

- **Practice** — the sandboxes and (later) the training battles. Today: *Empty sea* and
  *Quick duel*. `next_steps.md` Step 11 already says to move these into a Practice menu.
- **Replays** — watch your last battle, or the built-in one.

> **What changes for the player:** today the opening card is one flat list that mixes the
> intro, the admiral picker, the sea toggle, four start buttons, the campaign row and the
> replay row. A newcomer cannot see that Campaign and Single battle are the two real
> choices. The proposal is to lead with those two doors and tuck setup, practice and
> replays behind them.

---

## 2. Flow as built today

```mermaid
flowchart TD
  boot([Page loads]) --> card[Main card<br/>intro + admiral + sea toggle<br/>+ 4 start buttons + campaign row + replay row]

  card -->|Even / Outnumbered| batt[Battle runs]
  card -->|Empty sea / Quick duel| batt
  card -->|Claude's / Your last battle| replay[Replay]
  card -->|New campaign| smap[Star-map window]
  card -->|Resume| smap
  card -->|Browse map| smap

  batt -->|New button| card
  batt --> endc{outcome}
  endc -->|won rule 3| rout[The enemy fleet is broken<br/>rout; keep exploring]
  endc -->|won rule 1/2| win[The enemy fleet is broken]
  endc -->|lost| lose[Your fleet is broken]
  endc -->|draw| drw[The fleets break off]
  rout --> card
  win --> card
  lose --> card
  drw --> card

  smap -->|Enter system| sys[In-system view + sysbar]
  sys -->|Jump to neighbour| sys
  sys -->|Star map| smap
  sys -->|reach home| won[Home — campaign won]
```

Two things to notice, both fixed in the proposal:

1. **There is no real door structure** — one card is everything.
2. **Single battle and the campaign share the same live view.** Pressing **New** inside a
   campaign system opens the same card over the running system; starting a battle from it
   builds a fresh fight **without clearing the campaign's in-system state**, leaving a mixed
   screen (the system bar still showing over a standalone battle). A single battle must
   never be reachable without first leaving — and saving — the campaign.

---

## 3. Proposed flow

```mermaid
flowchart TD
  menu[MAIN MENU<br/>Campaign · Single battle · Practice · Replays]

  menu -->|New campaign| cnew[Confirm if a save exists] --> smap
  menu -->|Resume| smap[STAR MAP<br/>campaign]
  menu -->|Browse map| smap
  menu -->|Set up a battle| setup[BATTLE SETUP<br/>sea · admiral · match]
  menu -->|Practice| prac[PRACTICE<br/>Empty sea · Quick duel · Training later]
  menu -->|Watch a replay| rep[REPLAY]

  setup -->|Start battle| batt[BATTLE]
  prac --> batt
  rep --> batt

  batt -->|Menu / New| leaveB[End or abandon?] --> menu
  batt --> outc{How did it end?}
  outc -->|enemy broken| won1[VICTORY card] --> back1[Back to map / Menu]
  outc -->|your fleet broken| lost1[DEFEAT card] --> menu
  outc -->|out of reach + cannot be caught| off1[OUT OF REACH card] --> menu

  smap -->|Enter system| sys[IN-SYSTEM<br/>activities · assemble · jump]
  sys -->|Jump| sys
  sys -->|enemy present, later steps| batt2[CAMPAIGN BATTLE]
  batt2 -->|enemy broken| sys
  batt2 -->|escape through a gate| sys
  batt2 -->|your fleet broken| cend[CAMPAIGN LOST]
  sys -->|Star map| smap
  smap -->|reach home| cwin[CAMPAIGN WON<br/>route + losses]
```

The campaign battle (`batt2`) is the same battle engine as a single battle, but its ending
feeds the campaign instead of the menu, and it gains **Escape** (jump out) as a way to end.
That is `next_steps.md` Steps 1 and 5; shown here so the shape is agreed early.

---

## 4. Screen by screen — content and sample layouts

Style note for every card: near-black panel, thin cyan brackets at the corners, cyan for our
side, orange-red for the enemy, pale yellow for the primary action. `[●Label]` = a toggle
that is on; `[ Label ]` = a button; `▸ WORD ◂` = the lit heading.

### 4.1 Main menu (replaces today's overloaded card)

```
┌─ THE LOST FLEET ──────────────────────────────────── ⚙   ? ─┐
│                                                              │
│  You command a fleet trapped behind enemy lines. You see     │
│  only old light, and your orders travel no faster. Bring     │
│  the fleet home.                                             │
│                                                              │
│  ┌──────────────────────────┐  ┌──────────────────────────┐ │
│  │  CAMPAIGN                 │  │  SINGLE BATTLE            │ │
│  │  Fight your way home      │  │  One stand-up fight       │ │
│  │                           │  │                           │ │
│  │  [ Resume ]   ← if a save │  │  [ Set up a battle ]      │ │
│  │  [ New campaign ]         │  │                           │ │
│  │  [ Browse the map ]       │  │                           │ │
│  └──────────────────────────┘  └──────────────────────────┘ │
│                                                              │
│  Practice   [ Empty sea ]  [ Quick duel ]  [ Training ·soon ]│
│  Replays    [ Your last battle ]  [ Claude's battle ]        │
└──────────────────────────────────────────────────────────────┘
```

- **Resume** is listed first and only when a save exists (it already is, via `#resumecamp`).
- The ⚙ and ? keep their current jobs (Settings, How to play).
- No battle runs behind this card on boot. Today a battle is quietly set up at load; instead
  the map should sit idle until the player picks a door.

### 4.2 Battle setup (new — splits "pick everything at once" into real steps)

```
┌─ SET UP A BATTLE ───────────────────────────────── ✕ ─┐
│                                                        │
│  Sea        [●Slow sea]   off = open sea, faster       │
│                                                        │
│  Enemy admiral                                         │
│    [ Rigid ] [ Drilled ] [ Cunning ] [ Veteran ]      │
│    [●Learning ]                                        │
│    › Starts rigid, improves every pass, and remembers  │
│      which way you turn.        [ Reset the learner ]  │
│                                                        │
│  The fight   [●Even fight]   [ Outnumbered ]           │
│                                                        │
│                 [ Start battle ]        [ Back ]       │
└──────────────────────────────────────────────────────────┘
```

> **What changes for the player:** today *Even fight* and *Outnumbered* are each both the
> match setting **and** the Start button, so you cannot choose the admiral and the match and
> then commit — picking a match starts the fight at once. Splitting out a single **Start
> battle** makes the three settings (sea, admiral, match) feel like settings.

### 4.3 In-battle — the command bar

Unchanged from `spec.md` §2.1 (it is the strong part of the UI). Two additions:

- The bar's **New** button should read **Menu** and route through §4.4's "end or abandon?"
  check, rather than silently replacing the live battle (and, in a campaign, corrupting it).
- A small **disengagement countdown** sits next to the game clock, shown only while the
  enemy is out of reach (§5): `0:00:00  ⏳ breaking off 4:32`. It counts down in pale yellow
  and resets only when the enemy turns back to fight (§5), so the player can read "they are getting away"
  and decide to chase or let the fight end.

### 4.4 End of battle

Today the end card is already lean (title + one line + two buttons). The proposal keeps that
and **changes which endings exist and how they read.** Four endings, each with its own title:

**Victory** (enemy broken — in the slow sea they rout; you may keep the system):

```
┌─ THE ENEMY FLEET IS BROKEN ───────────────────────────┐
│  2 of their formations destroyed, 1 struck its         │
│  colours, 1 running for the edge. You have 19 of 26    │
│  ships; they have 4 of 26. The fight took 42 min.      │
│  › Their admiral has gone from rigid to drilled.       │
│                                                        │
│  The system is yours — close this to chase the         │
│  runners, orbit or slingshot.                          │
│          [ Back to the map ]      [ Main menu ]        │
└──────────────────────────────────────────────────────────┘
```

**Defeat** (your fleet broken, or no battleships/cruisers left in a campaign):

```
┌─ YOUR FLEET IS BROKEN ─────────────────────────────────┐
│  You have 5 of 26 ships; the enemy has 17 of 26.       │
│  The fight took 51 min.                                │
│          [ Look at the map ]      [ Main menu ]        │
└──────────────────────────────────────────────────────────┘
```

**Escape** (campaign only — a formation jumped out; see §5 and Step 1/5):

```
┌─ YOU SLIPPED AWAY ─────────────────────────────────────┐
│  18 ships jumped clear to Jae Tellona. 3 were too far  │
│  from the gate and are lost.                           │
│          [ Continue ]             [ Star map ]         │
└──────────────────────────────────────────────────────────┘
```

**Out of reach** (replaces today's "The fleets break off" — and only when it is *true*):

```
┌─ THE ENEMY IS OUT OF REACH ────────────────────────────┐
│  No formation of yours can bring them to action, and   │
│  they are not closing. You have 22 of 26 ships.        │
│          [ Look at the map ]      [ Main menu ]        │
└──────────────────────────────────────────────────────────┘
```

See §5 for the exact rule — this is the ending you flagged.

### 4.5 Campaign — the star-map window (small tweaks only)

The floating star-map window works. Keep it; sharpen the primary action:

```
┌─ SPINWARD MARCHES ─────────── 48 systems · 12 home · … ───┐
│ ┌─ CAMPAIGN ────────────┐                   (draggable)   │
│ │ Day     7, 14h        │        ·  ·   ·                 │
│ │ Supplies 4/8          │     ·   ●────○   ·   ← lit      │
│ │ System  Rhylanor      │        │     jump routes        │
│ │ Jumps home  6         │   ·   ◇ your fleet   ·          │
│ │ Fleet  22 ships, 3 fm │        ·    ·    ·              │
│ │ › Fly to a gate and   │                                 │
│ │   jump toward home.   │   ○ home ·········· start ◆     │
│ └───────────────────────┘                                 │
│                                                            │
│  [ Enter system ]   [ Export ] [ Import ] [ Fit ] [ Close ]│
└────────────────────────────────────────────────────────────┘
```

- Make **Enter system** the lit (primary) button; the rest stay plain. It already toggles to
  **Back to system** when a system is live underneath — good.
- **Close** should return to wherever you came from: the main menu if you opened the map from
  there, the live system if you opened it over one. (It does the latter today.)

### 4.6 Campaign — the in-system bar

```
  System ▸ RHYLANOR ◂    Day 7, 14h · Supplies 4/8 · Hull 72%
  [ Skim fuel ·2d ]  [ Mine belt ·3d ]  [ Field repairs ·4d ]  [ Dock ·5d ]
  [ Assemble at gate ]      [ Jump → Jae Tellona ]      [ Star map ]
```

- **Skim** stays disabled until a formation is actually in orbit around a gas giant (already
  so); keep the tooltip that says why.
- Replace the disabled **"Fly to a jump point"** button with a plain dim hint — a disabled
  button that is really a status message reads as broken. When within 15 ls of a gate it
  becomes the lit **Jump → <name>**.
- (Later steps) when an enemy fleet is in-system, add a one-line **threat strip** here showing
  the last report and its age — "Enemy fleet, 9 days ago" — never the true position.

### 4.7 Practice & 4.8 Settings / Help

- **Practice** gathers *Empty sea*, *Quick duel* and (Step 8) the training battles. Truth view
  and the Sol layout move here too, per Step 11.
- **Settings** (⚙) and **How to play** (?) are unchanged; both already block keyboard input
  while open.

---

## 5. "Fight to the end" — when does the enemy actually get away?

This is the behaviour you flagged: *it is wrong to say the enemy broke off when you are right
on top of them.* Today the draw rule (`Sim.spent`, titled **"The fleets break off"**) fires on
any of:

1. no ship-to-ship contact (within 15 ls) for 20,000 s (slow sea) / 9,000 s — **even if the
   fleets are circling each other at 60 ls the whole time**;
2. the nearest gap exceeds 5,000 ls;
3. the gap exceeds 300 ls and every one of your formations is nearly out of fuel.

Rule 1 is the culprit: two fleets can dance inside gunnery reach for the whole timer without a
sub-15-ls pass, and the game then declares they "broke off" while they are nose to nose.

**Proposed rule — a battle ends by disengagement only when the enemy genuinely cannot be
brought to action:**

> Run the countdown only when, for the living fleets **as the flagship sees them**, **both**
> hold:
> - every enemy formation is **beyond gunnery range** of **every** one of your formations
>   (outside the longest weapon's reach — missiles, ~60 ls — not the 15 ls contact gap); **and**
> - **no** enemy formation is **closing** on your fleet — they are all holding away or running.
>
> While that holds, a **visible countdown** runs next to the game clock (§4.3), e.g.
> `⏳ breaking off 4:32`. When it reaches zero the battle ends with "The enemy is out of reach."
>
> **The countdown resets only on an enemy move** — never on yours:
> - an enemy formation **turns or burns back toward your fleet** (the range starts closing again
>   on *their* account), or **comes back inside gunnery range** → reset to full.
> - **your own chase does nothing.** If they keep running and you cannot catch them before the
>   clock expires, the fight ends — that is the point: a stern-chase you cannot win is not an
>   endless battle. (Against a fleet running flat out you *can't* re-enter gunnery range unless
>   they slow or turn, so in practice re-engagement is always something the enemy did.)
>
> For an AI-vs-AI soak with no human watching, the same countdown is the anti-hang safety net.

In short: **destruction, escape (campaign) or a stern-chase you cannot win** — and the player
watches the clock run down, able to break it only by making the enemy turn and fight. No "they
fled" while you can still shoot them.

Two knock-on points:

- **The slow-sea rout is not a draw and is fine as is.** When you break the enemy to a
  quarter, the strong formations run for the edge — you *can* chase them, and the victory card
  already invites it. That is the enemy running *because they are beaten*, not the game ending
  the fight for you.
- **In the campaign** (Steps 1–5) the honest way to leave a fight you cannot win is **Escape** —
  jump a formation out through a gate. "Out of reach" should be rare there; a fight is normally
  settled by breaking one fleet or by escaping.

This changes how a battle plays, so by the ground rules it belongs in a **new rule set** when
built, leaving old recordings untouched.

---

## 6. Wording and flow changes, at a glance

| Where | Today | Proposed | Why |
|---|---|---|---|
| Boot | A battle is set up behind the card | Idle map until a door is picked | A single battle should be a deliberate choice |
| Main card | One flat list of everything | Two doors (Campaign, Single battle) + Practice + Replays | Match the player's model |
| Battle start | *Even fight* / *Outnumbered* are also the Start button | Separate settings + one **Start battle** | Let the player set the fight, then commit |
| Bar | **New** silently replaces the battle | **Menu**, via an "end or abandon?" check | Don't corrupt a running campaign |
| Draw | "The fleets break off" on a hidden timer | "The enemy is out of reach", only when true, with a visible countdown by the clock that resets only when the enemy turns back (§5) | Don't end a fight you are winning; let the player see it coming |
| Campaign end-of-fight | (none yet) | **Escape** card when you jump out | The campaign's honest retreat |
| In-system bar | Disabled "Fly to a jump point" button | Dim status hint, lit "Jump →" when armed | A disabled button reads as broken |
| Practice | *Empty sea* / *Quick duel* beside real fights | Grouped under Practice | Keep test tools out of the main path |

---

## 7. Decisions (settled 2026-12-26)

1. **Two separate cards** — Main menu → Battle setup, as drawn in §4.1 and §4.2.
2. **Single battle just starts** when a campaign is saved — no warning. The save is untouched
   on disk and is reloaded by Resume, so there is nothing to protect the player from.
3. **"Out of reach" uses a visible countdown** (§5), shown next to the game clock (§4.3). It
   runs only while every enemy is beyond gunnery range and none is closing, and it **resets only
   on an enemy move** — an enemy turning/burning back toward you or re-entering gunnery range.
   **Your own chase never resets it**, so a stern-chase you cannot win does end. Zero ends the
   battle; the same countdown doubles as the anti-hang net for AI-vs-AI soak tests.
4. **Practice menu waits until Step 11.** *Empty sea* and *Quick duel* stay where they are for
   now; they move under Practice (with Truth view and the Sol layout) as part of Step 11 polish.
```
