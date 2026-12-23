# fix-carmotion: what was done

Movements and animations only. No car, spot, route, prop or layout was moved: every park, pull-out and turn starts and ends where it did before.
Every code change is tagged `// motion-cars:`. No cross-edits (`CROSS-EDITS.md` has nothing from me; `racekit/engine.js` was not touched).
Nothing committed.

## A. `routes/shared/carpath.js` (new): one global, `CARPATH`

(Not `CP`: Virgo and Sagittarius's school.js already have their own `CP`.)

- `path(pts,{from,a0,end,back,lead})`: a line through the points, starting from the car as it stands (a lead-in along its current heading at its current speed, so there is no sideways whip at the hand-over) and ending with its last tangent laid on the heading asked for (nose lined up before it stops, no crabbing in the last metres). Tangent smoothed; no heading steps.
- `speeds()`: speed limited by curvature (lateral g) and by a comfortable stop (`brake`, default 4 m/s², `hard` cap); starts from the car's speed, accelerates at `acc`.
- `manoeuvre(legs, from, {wb, maxSteer, rate, holdBrake, keepLock})` + `step(M,h)`: several legs one after another (forward, stop, reverse, forward). The heading changes only while the car moves, by bicycle geometry (yaw rate = v / wheelbase · tan(steer)), steer limited to `maxSteer` and wound at `rate`; between legs the car stops, pauses, re-steers for the next leg while standing, and its body settles. Outputs per step: `s,x,a,v,dir,steer` (kit units, from curvature), `odo` (wheel roll by distance actually travelled, backwards when reversing), `brake` (lamps), `acc`, `lat`, `done`. `M.cap` holds a leg behind a car in front.
- `arc()`, `threePoint()` (forward on full lock, stop, reverse the other way, forward away) and `turnBack()`-style U-turns built from them.
- `body(state,h,{acc,lat,idle,rpm})`: damped pitch/roll/heave (a spring, 9 rad/s, damping 0.45) — dive under braking, squat pulling away, roll in turns, settle after stopping, a small idle shake with the engine running. Capped at 1.6° pitch / 2° roll.
- `dress(entry,{steer,odo,body,brake})`, `wheels(...)`: put the steer, roll, body and lamps on a kit fleet entry / the player's car.
- Unit tests (node, no browser): `docs/motion/tools/carmotion/unit.mjs` — three-point turn, park from 12 m/s, forward-then-reverse into a slot, Vera into her Keep Up gap, Aquarius back-in, a U on a bike, Leo's four parks, Naomi to the lift, Vera out to the Virgo grid. All end exactly on the asked spot and heading; `turnStill` (heading changed while standing) is 0 in every one.
- Fixed while testing: the last path segment was mis-mapped (legs ended short or hung), short legs (bike shuffles) did not start/end on their headings, and a car leaving from a standstill on a very short leg crept (now it pulls away properly).

## B/C. By page

Numbers from `ana.py` / `probes.py` on 25 fps captures from a fixed camera (slot.sh). slip = angle between where the car points and where it goes (a car can't do more than a few degrees at parking speed); yawjump = largest heading step in one frame.

| page / moment | what changed | before → after |
| --- | --- | --- |
| **Libra**: arrival at the house (`libra-park`, `libra-park-long`) | Eli now drives past the spot, stops, and reverses into the same kerb spot (free kerb between the parked cars; the spot itself unmoved). Wheels steer from curvature and roll by distance, brake lamps, body. Plays on through the LIBRA title and Eli getting out. | slip 2.6° (was a straight slide-in), steer_bad 38 frames of ~600 |
| Libra 9:55 pull-out (`libra-pre`) | Porsche and Bianca's Maserati pull out of the kerb on arcs (no crab), round to the grid | Bianca slip 25° → 0.8°, yawjump 37.8° → 0.4°, roll_bad 26 → 0 |
| Libra after the race (`libra-after`) | Bianca's park at Orpheus via manoeuvre | slip 13° → 3.8°, yawjump 16.3° → 3° |
| **Aquarius** park (`aq-park`) | stop past the place, reverse in; steer and body on the shown car | slip 5.7° → 2.6°, yawjump 1.5° → 0.15°, steer_bad 40 → 1 |
| Aquarius Naomi to the lift (`aq-naomi`) | reverse arc out, then a forward curve round to the lift door (was: 107° of turn in 2.6 m at the door) | slip 21.4° → 7.4° (probe max 38° → 4.6°), yawjump 28.5° → 0.6° |
| Aquarius riders turning back | `turnBack()` real U-turns for Naomi / Theo / Odell (staggered 0 / 0.6 / 1.6 s), bars and lean, wheel roll | unit: heading never turns while standing |
| **Leo** Leo drives off (`leo-goes`) | swing out via CARPATH (was a 61° crab), wheels/body on his car (people.js `dress`) | probe slip 61° → ≤0.5° |
| Leo home parks (`leo-home`) | cars park lined up in one leg; Gemma/Scarlett's bikes ride past and reverse into their slots; fleet steer/bars/roll/lamps | car slip ≤11° → ≤7.7°, yawjump ≤1.5° → ≤1.1°; same end positions (sheets) |
| **Keep Up** finish (`keepup-finish`) | 911 tucks to the kerb with steer from curvature; Vera rides past her gap, stops, reverses into it (bars, lean, odo); she can only move across as fast as her wheels allow; the page holds (up to 14 s) until she's in | before: the page left with Vera still rolling at 5.7 m/s and 36° off her nose; after: max slip 14.7° (in the swing to the kerb), parked at yaw −0.62 on her spot |
| **Virgo** Vera out to the grid (`vi-out`) | was a 69° slide out of the kerb; now three short bike shuffles (R 2.0 m, paddled, bars on) then forward onto her grid spot | slip 68.8° → 6.6°, no turning on the spot |
| Virgo Vera through the gate (`vi-in`) | after the gate a CARPATH leg into her stop; in the gate squeeze her nose points where she goes | slip 25° → 14° (the remaining slide is the race kit's squeeze, see later) |
| Virgo Eli's arrival (`vi-in`) | wheels roll by distance (backwards when reversing), steer from yaw rate, lock wound on standing, `CARPATH.wheels` | Eli slip 90° → 3.9° |
| Virgo push (`vi-push`) | forward U on an arc then out (was a pivot), steer/roll, Vera walks beside | slip 83° → 8.7° |

Contact sheets (fixed camera): `docs/motion/shots/carmotion/before/<moment>/sheet*.jpg` and `.../after/<moment>/sheet*.jpg`, for aq-naomi, aq-park, keepup-finish, leo-goes, leo-home, libra-after, libra-park (+ after/libra-park-long), libra-pre, vi-in, vi-out, vi-push. "Before" pages were built from the original sources into the scratchpad, so they are the game as it was. Logs and plans: `docs/motion/tools/carmotion/` (`before-*.log`, `after-*.log`, `p-*.json`, `plans.py`, `sheet.py`, `crop.py`, `probes.py`, `unit.mjs`).

## Files

`routes/shared/carpath.js` (new); `routes/libra/story.js`, `steps.js`, `files.txt`; `routes/aquarius/story.js`, `people.js`, `files.txt`; `routes/leo/story.js`, `people.js`, `files.txt`; `routes/keep-up/route.js`, `files.txt` (carpath after `route`, which gen.py needs first); `routes/virgo/world.js`, `story.js`, `files.txt`.
Rebuilt and checked (every script parses): Libra, Aquarius, Leo (+ squeeze.py), Keep Up, `going-home/kroad-src/gen.py` → Going Home, Virgo.

## Checks

- Each changed step was played on through in the captures: Libra arrival → title → Eli out; Libra pre → race start; Keep Up finish → Vera parked; Leo home → parked; Aquarius park, Naomi; Virgo out → grid, in → after, push.
- The pages' race pilots (`pilot.js`, `pilot-race.js`) were not re-run: nothing in race driving changed (my code runs before the start or after the finish).

## Left / later

- **D (ground contact)** not done: story cars on my pages run on flat streets/yards; worth doing on Taurus/Sagittarius roads.
- **Altair Street opening idle shake**: the idling 911 is `EnterCar`'s car (`entercar/`, fix-clipping's); `CARPATH.body(...,{idle:1})` is ready for it.
- **Virgo, Vera's ride-in (`rideStep`)** and the race kit's gate squeeze (`racekit/race.js` easing `o.x` sideways, ~11–14° of slide) left as they are; the squeeze belongs to race.js.
- **Libra race start**: for one frame Bianca's race car moves 84° off her nose as `race.js` eases her out of the grid (≈0.2 s). race.js.
- **Owned pages that can now use CARPATH** (manoeuvre / threePoint / arc / body / dress): Taurus, Cancer, Regents, Rivalry, Capricorn, Sagittarius (its own `CP` stays; use the `CARPATH` name), school, Elysium, Observatory; racekit `engine.js` pose/fleet could read `e.fxB/e.fxRoll` from `CARPATH.body` directly.
- The audit's `ana.py` (docs/motion/tools/cars) has the steer sign inverted; my copy in `tools/carmotion/` is fixed (`want=-atan(2.3*yr/d)/.23*dir`).
- Libra's kerb camera is fix-clipping's.
