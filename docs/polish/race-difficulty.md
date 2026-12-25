# Race difficulty (race-difficulty, 25 Dec 2026)

The user: races should be harder and decided by skill; rivals must not let him by late (worst in the final race), must obey the same crash rules, and must fight each other. Friday easier, Sunday hardest, every race winnable by good driving. Bikes are already hard and stay that way. The player's handling and camera are unchanged (`racekit/check.cjs` lines 0-2 identical).

## What was wrong

1. **The pilots are timid, so the rivals were tuned to timid drivers.** raceStep takes up to 42% of the car's outward pull away when the player steers into a bend (`hold`). Every player gets it just by steering in. The route pilots' bend tables, and the rivals' table copied from them, leave it out. So a driver who simply drives the car as it goes takes tight bends about a quarter faster than any rival. `docs/polish/tools/race-difficulty/goodpilot.js` is exactly that driver: the pilots' own line and 1.12 margin, plus the hold, and no slides or drafting. Against the old rivals it won Keep Up by 12.5 s (the play-testers saw 13.6 s), Cancer by 15 s, Capricorn by 45 s and Pisces by 20 s.
2. **Rivals could not pass.** On a straight they pulled out of the slipstream 22 m back, gained nothing, and sat a length behind all race. A defensive move was held for as long as anyone stayed behind them, sometimes 600 m on the edge of the road.
3. **What read as "letting him by":** with a car on their tail, a rival's chance of a mistake went up to 3.6 times. The commonest mistake, running 1.8 m wide and 16% slow at a bend's entry, opened the door at nearly every bend.
4. Catch-up only worked one way: more than 70 m behind the player, a rival gained up to 3% pace.

## What changed (racekit/race.js, AIK and fairStep)

- **Bends:** `carHold` is the 911's real bend limit with the hold, margin 1.12. The old table (`car0`) is kept for the time trial's par and for a car racing in a bike race, so those are unchanged. Aries (`street: .6`) may also run out over the street's width through a short bend (`wideBend`), because its own pilot takes the downtown corners nearly flat.
- **Racecraft:**
  - On a straight an attacker tucks into the slipstream and pulls out only within 9 m (the slingshot). It keeps the side it took until the pass is done or dropped.
  - A defensive move lasts its bend, or 3.2 s on a straight, then there is a 1.2 s pause before the next one.
- **Mistakes:**
  - Pressure raises the chance by at most 2.2 times, capped at 3 in 10.
  - Running wide is now 1.1 m and 10% slow; a lock-up costs 13%.
  - A retry on the same page draws different mistakes, but the first attempt is the same as before. `RACE_AI_SEED` picks the draw for tests.
- **Band (pace by distance to the player):**
  - Symmetric and out of sight: 80-220 m behind the player a rival gets up to +3% pace; 80-220 m ahead, up to -3%.
  - Nothing within 80 m, and nothing in the last third of the race.
- **Contact:** unchanged (touchPair, touchTraffic and touchPlayer, as the racing agent left them).
- **TUNE** (per-race rival skill), recalibrated. Libra's Bianca on her own road: `K10` in routes/libra/steps.js multiplied by about 1.3, and her top speed there capped at the 911's 59.2 m/s (it was 62).

## Margins

Seconds at the line; + means the driver won. **Route** = the road's own pilot.js. **Good** = goodpilot.js. Every run used headless Chrome on the packed page (race.mjs, libra.mjs), 3 runs each with different traffic and mistake seeds. The Good "before" column comes from the node sim (sim.cjs) running the old race.js; the sim matches Chrome to 0.01 s wherever both were run.

| Race | Day | Reference | Route before | Route after | Good before | Good after |
|---|---|---|---|---|---|---|
| Keep Up | Fri | route | +4.6 | +2.2 +2.4 +2.5 | +12.5 | +8.5 |
| Aries | Fri | route | +10.3 | +1.9 +1.9 +1.9 | +8.8 | +2.5 |
| Gemini (bike) | Fri | route | +1.2 (sim) | +1.3 +0.5 +1.4 | | |
| Race Home (clock, 169 s) | Fri | route | +2.2 | +2.2 (untouched) | | |
| The Regents | Sat | good | +1.1 | -9.9 -10.4 -9.5 | +11.9 | +0.3 +0.3 +0.1 |
| Cancer | Sat | good | +2.8 | -11.4 -11.3 -10.6 | +15.2 | +0.5 +0.8 +0.7 |
| Taurus | Sat | good | +1.0 | -0.9 -0.9 -0.9 | +2.3 | +0.3 +0.3 +0.1 |
| Sagittarius | Sat | good | +0.3 | -7.2 -6.4 -7.2 | +11.8 | +0.2 +0.1 +0.2 |
| Libra (hill / harbour) | Sat | good | +2.3 / +3.2 | -11.7 / -5.8 | +15.8 / +19.9 | +1.1 / +0.5 |
| Scorpio (bike) | Sat | route | -0.3 | -1.0 -0.7 -1.0 | | |
| Leo | Sat | good | -0.6 | -2.7 -2.6 -2.6 | +4.7 | +1.3 +0.1 +2.5 |
| Virgo | Sat | good | +2.1 | -3.5 -3.5 -3.5 | +7.8 | +0.5 +0.6 +0.6 |
| Aquarius (bike) | Sun | route | +1.2 +1.0 +1.0 | +1.2 +1.2 +1.4 | | |
| The Rivalry | Sun | good | +1.6 | -12.0 -11.9 -11.8 | +12.1 | -0.5 -0.7 -0.8 |
| Capricorn | Sun | good | +0.6 | -38 -39 -39 | +45.3 | -1.6 -1.5 -1.6 |
| Long Way Home (Pisces) | Mon | good | +1.3 | -19.8 -20.1 -19.2 | +20.4 | -1.1 -1.1 -1.1 |

**Winnable by better driving:** on Pisces, goodpilot with a 1.05 margin instead of 1.12 (a later, cleaner drive) finishes -0.6, -0.4 and +0.03 against Marina. A human also has the slide's boost and the slipstream, which no pilot uses.

## Checks

- **Pisces:** no rival gives way late. Marina's only late place changes are her own passes, at about 19.4-19.8 km of 20.2. Where the goodpilot passes back it carries 2 m/s more through the bend, with no mistake and no contact. Marina makes no mistakes in these runs.
- **Overlaps:** no car was found inside another in any Chrome run (player and every rival checked pairwise each step, deeper than 0.25 m both ways).
- **Tests:**
  - `node systems/test.mjs`: 58 passed.
  - `node routes/road-story.test.cjs --drive`: exit 0. The Friday pilots still win.
  - parsecheck is clean on all 18 packed pages.
  - window.ready with no errors on every page.
- **`racekit/check.cjs`:** lines 0-2 are identical. Line 3 (Ridge Gate with the fair AI, a test line only; the page keeps its approved Vera) changed from `3 false 46.9416… -9.29 0.88 0 3` to `3 false 46.6333… -20.11 0.88 0 2`: Vera's bends now come from carHold, so she beats that line's pilot by 20 m instead of 9.

## Left for the lead

- The roads' own pilots now lose every Saturday and Sunday car race, by 1 to 39 s. Any qa chain that expects them to win needs `RACE_AI_SCALE` (for example 0.85) or goodpilot.js.
- If the new curve is too steep for the user, one number moves all of it: `RACE_AI_SCALE`, or the TUNE values.

Tools are in docs/polish/tools/race-difficulty/:

- race.mjs: a race page in Chrome with its pilot.
- libra.mjs: Libra's race, both ways.
- sim.cjs: the node sim.
- sweep.sh: scales × seeds.
- goodpilot.js
- ready.mjs

## Time trials (25 Dec)

- **Par (gold)** is now `AIK.trialPar()` in racekit/race.js: a clean run at the real limits (`carHold`, the same table as the races), times the road's TUNE `tt`. Bikes keep the old par.
- **Medals** for a car (systems/races13.js `KC`): gold = par, silver ×1.03, bronze ×1.08. Bikes keep ×1, ×1.07, ×1.15. The trial's clock (fail) is par ×1.15, as before.
- **Calibration**, with goodpilot.js in headless Chrome on the packed pages (`#from=menu&play=trial&race=<id>`):
  - A clean run (margin 1.12) lands 2% over par on Friday, 3% on Saturday (silver) and 4% on Sunday.
  - The cleanest run (margin 0.8) lands 0–2% over par. Sliding and boost can still reach gold.
- **Saved pars:** a car's stored `tt.<id>.par` from before this change is ignored. The flag `tt.<id>.pv` = 2 marks a new one.
- **Fixed on the way:** a trial on Leo or the Rivalry threw every step, because the story's race read `r.o[0]`.

| Race | Old par | New par | Clean goodpilot | Cleanest (m 0.8) |
|---|---|---|---|---|
| Keep Up (Fri) | 181.5 | 161.6 | 164.8 (+2.0%) | 163.9 |
| Aries (Fri) | 92.1 | 87.2 | 89.0 (+2.0%) | 87.6 |
| Race Home (Fri) | 148.5 | 139.2 | 141.9 (+2.0%) | 141.9 |
| Regents (Sat) | 108.3 | 90.9 | 93.6 (+3.0%) | 92.2 |
| Cancer (Sat) | 94 | 79.1 | 81.5 (+3.0%) | 80.9 |
| Taurus (Sat) | 65.5 | 55.4 | 57.0 (+3.0%) | 56.8 |
| Sagittarius (Sat) | 195.8 | 176.0 | 181.2 (+3.0%) | 179.6 |
| Libra (Sat) | 146 | 155.6 | 160.2 (+3.0%) | 158.3 |
| Leo (Sat) | 173.7 (vpar) | 148.7 | 153.2 (+3.0%) | 150.6 |
| Virgo (Sat) | 196.7 (vpar) | 169.4 | 174.4 (+3.0%) | 173.5 |
| Rivalry (Sun) | 101.9 | 88.6 | 92.2 (+4.0%) | 90.9 |
| Capricorn (Sun) | 107.2 | 112.7 | 117.2 (+4.0%) | 111.3 |
| Long Way Home (Sun) | 411.1 | 366.3 | 380.9 (+4.0%) | 377.6 |
| Gemini, Scorpio, Aquarius (bikes) | — | unchanged | | |

- Libra's goodpilot runs touched something five times. Its par was measured on that drive and may be slightly generous.


## Nitrous (nitrous, 25 Dec)

The Friday heist gives Eli a bottle (6 shots, `inv.nitrous`); a car race may use two. Details in racekit/README.md, Nitrous.

- **A shot:** 3 s, holding for a second, then tapering. Up to 11 m/s² of extra drive and 17 m/s over the top speed, let go over 6 s. Peak about 155 mph.
- **Gain per shot:**
  - Out of a corner onto a 600 m straight: 1.2-1.7 s.
  - In the races as they are, measured: 0.5-1.3 s a shot. The next bend takes the extra speed back.
  - Bigger numbers hardly moved this. At 13.5 / 20, Regents gained 0.1 s more and Sagittarius 0.5 s. So the shot stays at a believable size.
- **The rival's one shot:** Rivalry Tripp, Capricorn Conrad, Pisces Marina. They have it only when the player has nitrous, and use it on a straight in the last 45% within 75 m of him.
- **No nitrous:** nothing changes. The node sim with no charges is byte-identical to before on Regents, Capricorn, Pisces and Leo. `check.cjs` lines 0-3 are unchanged.

**Driver:** `docs/polish/tools/nitrous/n2opilot.js` is goodpilot plus nitrous used well:
- One shot on the best corner exit in the last quarter (or its longest flat-out run).
- One shot on the best corner exit of the rest.
- `N2O_MODE=top2` takes simply the two best exits.

Each road was run 3 times in headless Chrome on the packed pages (`docs/polish/tools/nitrous/race.mjs`, `N2O=2`). Seconds at the line; + means the driver won. "Good, no N2O" is the table above.

| Race | Day | Good, no N2O | Good + N2O (Chrome) | Shots | Has it, never fires (sim) |
|---|---|---|---|---|---|
| Keep Up | Fri | +8.5 | +11.2 +11.2 +11.2 | 2 | |
| Aries | Fri | +2.5 | +5.2 +4.7 +4.8 | 2 | |
| The Regents | Sat | +0.3 +0.3 +0.1 | +1.4 +1.5 +1.7 (top2: +2.1 +2.1 +2.2, sim) | 2 | |
| Cancer | Sat | +0.5 +0.8 +0.7 | +1.4 +1.6 +1.5 | 2 | |
| Taurus | Sat | +0.3 +0.3 +0.1 | +1.0 +1.0 +0.7 | 1 (3 km lap: one good exit) | |
| Sagittarius | Sat | +0.2 +0.1 +0.2 | +3.4 +3.2 +3.2 | 2 | |
| Leo | Sat | +1.3 +0.1 +2.5 | +4.8 +2.1 +5.6 | 2 | |
| Virgo | Sat | +0.5 +0.6 +0.6 | +1.5 +1.5 +1.5 | 2 | |
| The Rivalry | Sun | -0.5 -0.7 -0.8 | +0.5 +1.1 +2.0 (Tripp fired, 6-21 m away) | 2 | -1.4 0.0 -0.7 |
| Capricorn | Sun | -1.6 -1.5 -1.6 | +0.7 -1.2 +0.7 (Conrad fired, 1-6 m behind) | 2 | -2.3 -2.3 -2.3 |
| Long Way Home (Pisces) | Mon | -1.1 -1.1 -1.1 | +1.1 +1.1 +1.1 (Marina never came within 75 m in time) | 2 | -1.7 -1.9 -1.9 |

**Reading:**
- **Saturday:** a driver who uses nitrous well now wins every car race, by 1-5 s instead of 0.1-1.3.
- **Sunday:** the win is narrow, by 0.5-2 s, and Capricorn is lost one time in three.
- **Holding the nitrous back:** having it and never firing costs about half a second on Sunday, because the rival uses theirs.
- Libra was not measured. Its race needs libra.mjs, which knows nothing of nitrous. The nitrous code is the same there.

**Not done:**
- If the user wants Saturday more comfortable than this, the lever is the number of shots (`MAX` in race.js N2O), not their size.
- Pisces's Marina will fire for a player who races her closer than goodpilot does. That run would land nearer the "has it, never fires" column, about 1.5 s worse than shown.
