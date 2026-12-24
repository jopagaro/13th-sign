# w3m-cars: cars and bikes outside racing (movement wave 3)

Goal: no car or bike drives through another, through a wall, or through a person, outside racing. Smoother speed second. Movement only: no start, end, parked car, place or route moved (checked with `tools/overlap/ends.py`: every end place before vs after 0.00 m, except where noted below).

## The sweep tool (docs/motion/tools/overlap/)

- `rec.mjs` + `plans.py`: runs each scripted car move in the real page (headless, through `slot.sh`, one page at a time), stepped at 1/30 s, and records every frame: each vehicle's box (its model's real length and width, `sizes.json`, bikes too), people on foot, the page's static blocks. It also shoots 30 fps films (`shoot`, `shootFrom`/`shootTo`).
- `ana.py`: oriented-box (SAT) test of every vehicle against every other vehicle (moving and parked), the blocks, and people (0.25 m circles). It prints a ranked table: page, moment, the two things, the deepest overlap, how long. `ppl-walker` (someone getting in or out beside a car) and `blk-static` (a parked car against its own block) are listed apart: they are not motion faults.
- Node runs from the pages' own path data, for quick tuning: `leo-park.mjs` (Leo finish, every arrival order), `riv-grid.mjs` (Rivalry, out to the grid; `JF=1 G2=7.5` matches the page now), `opening-monday.mjs` (Monday turning circle), `unit.mjs` (CARPATH cases).
- `smooth.py` (one-frame heading spikes, position kinks, jerk, slip), `ends.py` (end places and when each one stops, before vs after), `vbuild.sh` (verification copies built outside the game folders).

## Sweep, before and after (deepest overlap between two vehicles, browser runs unless marked node)

| page, moment | before | after |
|---|---|---|
| Leo, finish and parking (stress staging: seven cars put 9 m apart at 30 m/s just before the line) | Leo x Grant 192 cm 2.4 s; Leo x Aria 190; Aria x Grant 184; Eli x Aria 178; Coralie x Grant 178 | round 1: Aria x Grant 119 cm. Now: Eli x Gemma 76 cm 0.6 s and Aria x Gemma 17 cm 1.1 s; the rest 0 (see "Still open") |
| Leo, finish (node, every arrival order) | up to 179 cm | 0 cm, all parked by about 40 s |
| Rivalry, out to the grid | Tripp x Hollis 179 cm 1.7 s; Hollis x Darius 178; Darius x Julian 151 | 0 cm |
| Rivalry, arrival (won and lost) | Porsche x Julian 178 cm; Fitz x Darius 173-183; Darius x Julian 66; people hit 48-55 cm | 0 cm (people: only getting in or out) |
| Rivalry, the Regents leave after a win (goIn) | Julian x Darius 182 cm 18.7 s; Darius x Sebastian 138; Hollis x Fitz 63 | 0 cm |
| Rivalry, the Regents' three turn round (goOut) | Fitz x Hollis 37 cm 4 s | 0 cm (each backs 4.5 m along the kerb first); the coupe past Ashby 0 |
| Aquarius, garage park | Porsche x V-Rod 27 cm (node up to 78) | 0 cm |
| Scorpio, Aria's car pulls out | car x parked bike 21 cm | 0 cm |
| Scorpio, bikes off to the grid | Eli's bike x Scarlett's 15 cm | 0 cm |
| Monday, Marina leaves the turning circle (node) | Aria x the Jaguar 12 cm | 0 cm |
| Capricorn roll / arrive / U-turn, Libra pre / after / park, Keep Up finish, Leo goes, Virgo out / in / push, Regents in the Opening, Sagittarius Grant leaves, Cancer park / pull-out, Taurus park, Monday 911 back-in | 0 cm | 0 cm |

Not swept: Taurus's drive home (the staging would not start it; 0 moving cars recorded).

## What changed (all tagged `motion-cars`, logged in docs/motion/CROSS-EDITS.md)

- `routes/shared/carpath.js`: keeping clear. A manoeuvre made with `self` and `size` looks ahead along its own line, as far as it needs to stop, against `CARPATH.scene()` (each page lists its cars, bikes and people on foot). It holds back, waits or creeps until the way is clear. It also checks where a moving car will be (up to 1.5 s ahead), stays out of the next 10 m an older manoeuvre is about to drive, lets the one in front go when two hold each other up, and has deadlock breakers so the story always goes on. Speed is jerk-limited (9 m/s³). Degenerate legs give no NaN. Pages with no scene act as before, apart from the smoother speed.
- Rivalry: arrival slots and reverse-ins (story.js arrive) and the scene (people.js). The grid now goes front row first, each car backing 1.2 m off the car ahead first; the second row leaves from 7.5 s (the grid takes about 4 s longer). In goOut each of the three waits until the one before is round. In goIn a car waits for one standing ahead of it in its line.
- Leo: the scene, reverse-in for kerb places with a place under 9 m behind, the lane past the kerb at 2.1 m, one steady brake from the line (T16, BK), the move over to its lane eased in after CARPATH's straight run (lat 3.5), and a 0.8 s following rule for those still coming to the line. The beat waits up to 40 s for the last to park (was 26).
- Scorpio, Aquarius, Monday: one middle line point each, wider of a parked car or bike (start and end the same).

## Smoothness

- CARPATH speed (unit.mjs): peak jerk 9.0 m/s³ at 30, 60 and 144 Hz. End place exact (40.000, 2.000). Timing 8.77 / 8.75 / 8.74 s. With 1/8 s frame spikes: same end, jerk 36 m/s³ on the spike frames only, yaw step 1.6°.
- Rivalry's 0.35 s heading spikes (seen by `ana.py` earlier) were telemetry timing (frames sampled from a free-running page). In stepped runs `smooth.py` finds 0 one-frame yaw spikes on every vehicle on every page swept. Largest per-frame yaw step at 30 fps: 2.5°.
- Wheels: rolled by the distance driven (CARPATH odo). No slip above 3.5° in any swept move.
- Note: racekit/main.js now snaps frame time to whole 1/120 s steps (not my change). The after films may look smoother partly because of it.

## Films (docs/motion/shots/showcase/, 30 fps, before | after, 640x360 each half, H.264 yuv420p)

- `w3-cars-rivalry-grid.mp4`: out to the grid. Before, Tripp and Julian drive through Hollis and Fitz. After, the front row goes first.
- `w3-cars-rivalry-arrival.mp4`: arrival after a win. Before, cars run into one another at the kerb. After, they wait their turn and reverse into the slots.
- `w3-cars-rivalry-leaving.mp4`: the Regents leave after a win. Before, cars pull out through each other. After, they go one by one.
- `w3-cars-leo-finish.mp4`: the finish and parking at Altair (stress staging). After, each car brakes in its own line, then waits its turn and reverses in. Gemma's bike still closes onto the back of Eli's 911 just past the line (see below).
- `w3-cars-rivalry-goout.mp4`: the Regents' three turn round after a loss. Before, Fitz's swing forward runs into the tail of Hollis's car. After, each backs straight along the kerb first, then turns.
- `w3-cars-scorpio-pullout.mp4`: Aria's car pulls out wider of the two parked bikes.
- `w3-cars-aquarius-garage.mp4`: the Porsche backs into the garage wider of the V-Rods.

## Repacks needed (none done in the game folders; all tested on copies in the scratchpad)

- carpath.js is packed by leo, libra, keep-up (then gen.py: going-home, aries, virgo), aquarius, capricorn, rivalry, scorpio, elysium, observatory, altair-street, altair-one. All need a repack.
- Rivalry (w4-boatyards), Aquarius (w3-coast), Scorpio and Leo (w3-links / w3-head), the Opening (fix-school-2, monday.js: the lead's rebuild).

## Round 2 (after the lead's review)

- **Bug found and fixed:** my first wave-3 edit to CARPATH's drive() had run a comment into the line that applies the keep-clear speed cap, so the cap did nothing. Round 1 kept clear only by braking to stop short. The cap is back. Pages with no scene are unaffected.
- **Rivalry goOut:** each of the three backs straight 4.5 m along the kerb (the road behind is clear once the one before has gone), then makes its three-point turn. 0 cm. People walking are now checked where they will be (their pace), which clears the coupe that went into Ashby: 0 cm. The three turn one after another, so the last is still turning about 60 s after goOut starts. That runs in the background while the story goes on.
- **Leo finish:**
  - Each car keeps its own line while it brakes and moves over to its lane as late as it can, with one steady brake from the line.
  - Followers keep a headway by speed (`follow` 0.6 s).
  - At speed an older car claims 1.5 s of its line, and one about to reverse claims its way back.
  - The second of the two bikes waits 6 m short until the other is in. Bikes paddle at 1 m/s.
  - Racers still coming carry their pace in the scene.
  - The beat's fallback is 46 s (was 40). In the browser run every car and bike parks.

## Still open

1. **Leo finish, stress staging only:** Gemma's bike reaches the line 12 m behind Eli's 911, in the same line, 9 m/s faster (41 against 32 m/s), still racing (the racing AI). After the line Eli brakes and she runs into his back: 76 cm for 0.6 s, then 17 cm into Aria for 1.1 s. To miss him she needs Eli to hold his speed about a second after the line. I tried that (round 2 "coast"): it braked everyone harder later and two cars ended in a standoff, so I took it out. A real race finish this close depends on the racing AI. Ways on: steer a closing racer round the car ahead after the line, or relax the staging to the gaps the race actually gives. Node runs at ordinary finishing gaps (all orders, `leo-park.mjs`) are 0.
2. Leo: Coralie, reversing into her place, swings 47 cm over the walking block of Alexander's empty place beside it (no car is there; Alexander is away). Harmless unless a car is parked there.
3. Taurus drive home: not swept (staging failed).
4. Rivalry after a win: Ashby walks through the tail of a coupe standing at the kerb (53 cm, 0.4 s; the car is not moving). This is a walk-line issue, handed to w3m-people / fix-player-routes in CROSS-EDITS.md.

## Virgo: Vera's Ducati out of its gap (after the challenge)

- Before: the first back of 1.8 m on lock took her tail 4 cm into the red car's block.
- Now: back 0.8 m on the right lock, forward 1 m on the left, then out to her place beside the Porsche. Browser sweep, every frame: 0 overlap; 47 cm off the red car's block, 87 cm off the post, over 1 m off the Porsche.
- It is paddled at 1 m/s with the bars turned, with no turning while standing, and ends on her place. Virgo is repacked.
- Found on the way: CARPATH's `sat()` read boxes well clear as about 1 cm away, so keeping clear took 2 cm margins. It is fixed. Rivalry (grid, arrival, goOut, goIn) and Leo re-swept after the fix: the same results.
