# Star map — requirements

Original brief, preserved verbatim so the requirements are not lost.
Canonical spec for the game as a whole remains `spec.md`.

**Goal:** Build a star map for a campaign from Traveller data.
Do one step at a time, then stop and tell me what to test.

## Step 1: Get the data

Download these once and save them in a `data/` folder:

```
https://travellermap.com/data/Spinward%20Marches/A/tab
https://travellermap.com/data/Spinward%20Marches/B/tab
https://travellermap.com/data/Spinward%20Marches/C/tab
```

They are tab-separated with a header row. Find columns by header name,
not position. The game must never call the website while running.

Tell me how many worlds there are and show me three rows.

## Step 2: Build map.json (Node script: `build-map.js`)

For each world:

| Field | Source |
|---|---|
| `id` | hex number, such as 1910 |
| `starport` | first letter of the UWP |
| `population` | fifth character of the UWP (hexadecimal) |
| `belts` | second digit of PBG |
| `gasGiants` | third digit of PBG |
| `navalBase` | true if Bases contains N, A, B, D, F, J, K, Y or Z |
| `side` | allegiance starts with `Im` = home, `Zh` = enemy, anything else = neutral |
| `important` | starport A or B, or a naval base, or population 9+ |

**Hex distance** (even columns sit half a hex lower):

```
c = column - 1
x = c
z = row - (c - (c & 1)) / 2
y = -x - z
distance = max(|dx|, |dy|, |dz|)
```

Check: 0103 to 0202 = 1.  0101 to 0202 = 2.  0304 to 1910 = 16.

**Lanes:**

- 1 hex apart: always linked
- 2 hexes apart: linked if either end is important
- If the map is in separate pieces, join them with the shortest
  possible link and mark it "long jump"

Start: **Cronor**. Goal: **Regina**. Find both by name.

Aim for **40 to 60 systems** and **8 to 12 jumps** on the shortest route.

- Too many systems: remove unimportant ones, but never cut the map in
  two, and keep some dead ends.
- Route too short: remove some 2-hex links.
- There must be at least 3 clearly different routes home.

**Hypernet gates:** 3 enemy systems and 3 home systems, all important
and spread out. Gates link only to gates on the same side.

**Print:** systems, lanes, shortest route, dead ends, and any system
whose loss would cut the map in two.

## Step 3: Draw it

A full-screen star map in the same thin-line sci-fi style as the game.

- Systems at their hex positions, lanes as thin lines, gates as rings,
  long jumps dashed
- Cyan home, orange-red enemy, grey neutral
- Small icons for starport A/B, naval base, gas giant and belt
- Pan, zoom and tap. Tapping a system shows its details and the
  number of jumps to Regina.
- Show the route already travelled

Put this notice on the title screen:

> "The Traveller game in all forms is owned by Mongoose Publishing.
> Traveller is a registered trademark of Mongoose Publishing.
> Map data from travellermap.com. Unofficial, non-commercial."
