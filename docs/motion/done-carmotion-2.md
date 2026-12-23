# fix-carmotion-2: what was done (wave 2 of car motion, 23 Dec)

Movements and animations only. No car, spot, route or place was moved: every park, pull-out, turn and roll starts and ends where it did before (checked by end pose in the unit tests and the probes). Every code change is tagged `// motion-cars:`. Nothing committed. Edits outside my files are logged in `docs/motion/CROSS-EDITS.md`.

**Following the lead's update:** my two Aries edits are **reverted** (`routes/aries/world.js` is byte-identical to before: hold for w3-city), and the Aries steps are in "Left" below. My `racekit/race.js` and `engine.js` edits are logged in CROSS-EDITS. The Libra start is fixed in `engine.js` (display), not in r-feel's start code.

## 1. Story cars on CARPATH (`routes/shared/carpath.js`)

| page / moment | what changed | before → after (numbers: tools below) |
| --- | --- | --- |
| **Capricorn**: the roll to the start line (`toRoll`/`rollStep`) | Both cars are driven by `CARPATH.manoeuvre` on a gentle S to the same places (him x 1.6 at s 0, the SLR -1.6 at s 7), with real speed, steer, wheel roll and brake lamps. Before, both slid sideways with their noses held straight. The SLR also has springs (`slrMotion`): it squats, dives, settles, rocks when the gull-wings come down, and shakes at idle. The camera follows their progress (`W.rq`). | SLR slip 86° → ≤9° (unit: 0 frames turning while standing, bicycle error 0.007 rad/m) |
| Capricorn: the U-turn at Conrad's gate (`uturnStep`) | Driven on the same line's points, with 30 m of run-on so it never brakes for an end it doesn't reach. It slows in the tight part, and its heading comes only from where it rolls. Lock is allowed up to 34° (`maxSteer 2.6`), because the line's tightest part needs it. | wheel-roll faults 260 → 3, steer faults 286 → 17, slip 7.6° → 2.5° |
| Capricorn: the last 34 m to the barrier (`arriveStep`) | It brakes as a car from its own line and speed (about 3.2 m/s²), with its nose lined up before the stop. Before, x was eased sideways with yaw eased to 0. | slip 10.4° → 5.0° (single noise frames); same stop (s -21, x 1.7) |
| **Rivalry**: to the grid (`toGrid`) | Every Regents car and the Porsche are driven from the kerb with steer, roll and brake lamps. Fitz has no room for the long line: its fourth point went back down the road and the car looped on the spot (34° yaw jump). He now takes a plain S onto the same slot. | yaw jumps up to 34° → <1°; steer faults 63-96 → 18-53; slip on steps >2 cm ≤5° |
| Rivalry: arrival at the top (`arrive`) | Each car comes in from its own line, heading and speed, braking at 4.5 m/s². Before, speed was cut to 24 m/s in a frame. The Regents' places are 5-20 m past the line, too near to stop for at 20 m/s, so those cars now brake at 8 m/s² on past their place, stop, and back straight into it. Before, they stopped dead. | slip over 0.25 s ≤5.8° (before 32.7°); back-in ends exactly in place |
| Rivalry: the Regents leave (`goOut`) | A real three-point turn (`CARPATH.threePoint`, R 5.6): forward on full left lock, stop, a short shunt back on right lock, then forward away down the hill. It uses the room the old U used (tools/carmotion2/tp.mjs). Before, they drove a 4 m loop with the wheels straight. | yaw jumps 139-141° → ≤3.1°; wheel-roll faults 493-753 → 10-17; slip over 0.25 s 61-79° → ≤3.7° |
| Rivalry: Vera's Ducati ridden off (`veraStep`) | It is ridden as a motorcycle (wheelbase 1.43) on the same points, with wheels rolled by distance (`VB.odo`). | unit/probe |
| Rivalry: all story cars | `carsBody(h)` (people.js) runs every frame: springs, the door-shut rock, and idle shake. `ourCars` dresses each car (steer, roll, body). | |
| **Scorpio**: Bianca's Porsche pull-out (`carStep`) | Driven by CARPATH on the same way. The frame is world y along, world x across, so the heading is the world heading. It uses its own control points: their uneven spacing had thrown the old spline sideways by a metre at 7 m. It is steered, rolled and braked, with body springs, and pitched with the street's slope. The page's own `CARPATH` variable is renamed `CARWAY`. | peak slip 23.3° → 2.9°; heading change per 0.25 s 22.9° → 5.9° |
| Scorpio: the two bikes to the grid (`bikeStep`) | Ridden by CARPATH from their stands. Before, the heading snapped to the line on the first frame (-16° and -22°) and they stopped 7-8° crooked on the grid. Now they get bars, lean from the bend and speed, and wheel roll. The red bike still leaves 0.6 s later. | first-step heading -16°/-22° → -1.5°/-0.6°; end 8°/7° off → 0°; top speed 5-6 → 2.6 m/s |
| **Elysium**: Marina pulls out (`driveStep`) | Driven by CARPATH on the same way, 1.9 m out from the kerb and 26 m west, stopping in the same place. Before, it was a time curve with the heading eased in time. It has body springs. `build.py` includes `carpath.js` with the kit helpers it needs, kept inside it (this page's own `ease` differs). | slip 22.9° → 0.6°; body pitch/roll 0 → 0.4°/0.5° |
| **Observatory**: Marina out through the gate (`driveStep`) | Driven by CARPATH on the old Bézier's points to the same place past the gate. Before, the car turned 20° on its first frame (the Bézier set off 20° off the bay) and the heading was eased in time. It has body springs. | first-frame turn 20.1° → 0°; slip 2.6° → 1.9° |
| **Pisces**: Gemma's, Theo's and Vera's escort bikes (`along.js hold`) | Speed changes are capped at 7 m/s² up and 9 down. Before, they went from 0 to his speed in one frame out of the cross street. They move across only while rolling (≤0.3 m per metre), with their nose on the way they go (`e.y`; before, drawn straight while sliding across). Lean comes from that turn, and the wheels roll by the real distance (`fxRoll`). | unit-free; no capture (the escort scenes need a long drive) |
| **Libra**: his pull-out and the 10 PM pre-roll (`steps.js`) | `r.vel` is now the car's sideways speed, not 0. fx.js reads vel against yaw as a slide, so it was turning the 911's front wheels into a slide that wasn't there. Same fix on Capricorn and Rivalry. | Capricorn arrive: steer -0.85 against the curve → follows it |
| `carpath.js` itself | From a standstill, the driver puts the lock on before moving off (`prelock:false` skips this). Between legs, the car waits until the lock is on (2 s at most). Before, it moved off with the wheels half over. | three-point bicycle error 0.229 → 0.091 rad/m |

Item D (ground under the axles): Capricorn's `parkedInView` takes height, pitch and roll from `CARPATH.ground` under the four wheels. On Rivalry, Scorpio, Elysium and the Observatory the cars stand on the road plane or a flat lot (`zAt` is 0 where they stand), so nothing sat high or low there. Coralie's 9 cm is Taurus (fix-satday): steps are below.

## 2. `racekit/engine.js` (display only; logged in CROSS-EDITS)

- **Opponents are shown through `shownOf()`** (new, after `fleet()`; nothing is written back to `o`, and raceStep, pilots and results read only `o`):
  - The nose follows the car's real motion. Its heading turns only while it rolls: at most a full lock per metre, and at most 1.2 rad/s for a car or 2 for a bike.
  - Its sideways speed is smoothed. The race starts each move across at full rate in one frame.
  - Up to about 0.6 m of the race's sideways ease is made up as it rolls.
  - Front wheels steer from road curvature plus its own turn.
  - It resets on teleports and when not racing.
  - This fixes **Vera's slide in the Virgo gate squeeze** (11-14°) and **Bianca's 84° one-frame slide off the Libra grid**.
- **Traffic**: steer comes from the road's curvature (`roadK`) plus its lane changes. `rs` makes oncoming cars' wheels roll forwards; they used to spin backwards. Both wheel lines in `fleetDraw` use `(e.rs||1)*(e.fxRoll??e.s)`.
- **Body motion for fleet cars** was already in place: fx.js `FX.frame` springs every fleetList car (cars-fx). I did not duplicate it.

## 3. `racekit/race.js` (logged in CROSS-EDITS)

Only `MEROLL`/`meRoll()`, before `take()`, plus one call in `take()`. The 911's wheel roll is topped up by the distance the car really moves along its nose, not by Δs alone. A car turning round or crossing the road no longer rolls its wheels backwards or not at all (Capricorn U-turn: roll ratio -0.99 → +1.0). It is idle while `CARPATH.ME.odo` drives the wheels, on teleports, and after pauses. Physics, gearbox, starts and finishes are untouched.

## Evidence

All numbers come from `bash docs/motion/tools/carmotion2/allana.sh`. Captures are real-time, fixed camera, through slot.sh, one page at a time. The night pages are stepped by hand at 1/30 s.

- **Shots:** `docs/motion/shots/carmotion-2/{before,after}/<moment>/` (frames, `tel.json` / `rec.json`, `sheet-*.jpg`). The moments are cap-roll, cap-uturn, cap-arrive, riv-grid, riv-arrive, riv-out, sc-car, sc-bikes, li-start, vi-in, elysium-out and observatory-out. Before-pages are the pages as built before my changes, copied to the scratchpad.
- **Libra start (li-start):**
  - Bianca's slip is 88.6° before and 3.3° after. Her wheel-roll faults drop 355 → 327 and steer faults 158 → 37.
  - The player's 911 is unchanged: slip 2.9°, the same pre-roll.
  - A second "biancanight" track in both runs (slip 31°, no yaw change) is a far copy matched by nearest-neighbour, not a car moving.
- **Virgo gate (vi-in, bikes, `bikeana.py`):** Vera's peak slip goes from 25.1° to 2.9°. Before, 148 of 553 moving frames were over 5°; after, 0 of 579.
- **Capricorn:**
  - roll: Conrad's SLR slip goes from 86.4° to 9.0°. Its yaw change per frame is ≤0.02° (before, 5°).
  - U-turn: wheel-roll faults 260 → 3, steer faults 286 → 17, slip 7.6° → 2.5°. The biggest turn per frame is 3.9°, at 0.19 m per frame.
  - arrival: slip 10.4° → 5.0°.
- **Rivalry, to the grid (riv-grid):** yaw jumps up to 34° → ≤0.9°. Steer faults go from 63-96 to 18-53. Slip on steps over 2 cm is ≤5°.
- **Rivalry, arrival and leaving (riv-arrive, riv-out):**
  - Before: the Regents' leave had yaw jumps of 139-141°, slip of 71-89° and wheel-roll faults of 493-753.
  - **After** (retaken 23 Dec on the 16:09 repack, once r-cars had put the part numbers back; every `motion-cars:` block is in the page): the leave's yaw jumps are 1.6-3.1° (before 139-141°), wheel-roll faults 10-17 (before 493-753), steer faults 22-45 (before 119-139).
  - `ana.py`'s frame-to-frame slip on the leave still peaks at 28-49°. Those peaks are single frames where the logged position steps under 1 cm sideways, roughly every 0.35 s (telemetry timing, not motion). `sideana.py` measures what the eye sees: the sideways step per frame is ≤0.018 m (before 0.036-0.100 m), and slip over 0.25 s is ≤3.7° (before 61-79°).
  - Arrival: slip over 0.25 s is ≤5.8° on every car (before, one Regents car 32.7°), and yaw jumps are ≤6° (before 27°).
  - The back-in works: the Regents car for the place at s 4406 brakes from about 14 m/s, stops at about 4426, backs about 20 m at 3 m/s along its own side, and stops exactly on 4406 / x 3.7.
  - Contact sheets `after/riv-out/sheet-0-110.jpg` (the three cars square across the road on lock, shunt and drive away down the hill) and `after/riv-arrive/sheet-0-64.jpg`.
- **Scorpio (`scana.py`):** Porsche slip 23.3° → 2.9°. Bikes: the first-step heading snap of -16°/-22° → -1.5°/-0.6°, and they end straight (before, 8°/7° off).
- **Elysium / Observatory (`nightana.py`):** Elysium slip 22.9° → 0.6°. The Observatory's first-frame turn 20° → 0°, slip 2.6° → 1.9°. Both end on the same pose; body pitch/roll are about 0.4°.
- **Unit tests:** `node docs/motion/tools/carmotion2/unit.mjs` reports **all ok**. It covers:
  - Rivalry's three-point turns (inside the old U's room), the arrival from 22 m/s, the too-near place (past, stop, back in), and Fitz to the grid.
  - Capricorn's roll (both cars), U-turn and arrival.
  - Scorpio's two bikes, and Elysium's and the Observatory's pull-outs.
  - `shownOf` on synthetic race motion: the Virgo squeeze shows slip 2.7° where the race has 31°, with lag 0.57 m. Libra's start shows 1.7° where the race has 77.5°. A lane change at 30 m/s lags 0.25 m at worst.
  - Wave 1's `docs/motion/tools/carmotion/unit.mjs` still runs, with the same end poses.
- **Racing unchanged:**
  - `node routes/road-story.test.cjs --drive` output is identical to cars-fx's `after-drive.txt`.
  - All 14 road pilots (`docs/polish/tools/night/virgo-pilot.cjs`, RUNS 1.05 / 1.2) give identical lines to cars-fx's `after-pilot-*.txt`. Libra's errors in that harness are the same as before; it can't load Libra's `lines.js`.
  - Libra's own race test (`LIBRA10.sim` with `pilot-race.js`, both ways, clean and sloppy, `tools/carmotion2/libra-sim.mjs`) gives the same result, time, gap and walls before and after: hill and harbor are won clean (87.07 s / 97.49 s) and lost sloppy. Output is in `tools/carmotion2/pilots/libra-sim-{before,after}.txt`; the after-file shows a longer `L` log.
  - `node systems/test.mjs`: all 36 passed.
- **Rebuilt:**
  - `going-home/kroad-src/gen.py`.
  - Every road page: going-home, virgo, aries, keep-up, altair-to-siberia, aquarius, cancer, gemini, leo, pisces, regents, sagittarius, taurus, observatory/road, capricorn, rivalry, scorpio, libra.
  - Elysium and Observatory (`build.py`), and the racekit Ridge Gate page.
  - Every inline script parses (`tools/carmotion2/parse.mjs`) **except Sagittarius and Taurus**: `Identifier 'estate' has already been declared`. That comes from w3-valley's new `routes/taurus/estate.js` next to `route.js`, live work that isn't mine. Repack both once it's settled.
- **Cross-edit:** I fixed a one-line break in `routes/capricorn/story.js:69`. A `// motion-player:` comment had swallowed `blocks()}`, so the Capricorn page didn't start. Logged in CROSS-EDITS.

## Tools (docs/motion/tools/carmotion2/)

- `plans.py` (capture plans) and `run.sh` (one browser through slot.sh).
- `seq.mjs` now records bikes as well as cars.
- `night.mjs`: Elysium and the Observatory, stepped by hand.
- Analysis: `sideana.py` (sideways step per frame and slip over 0.25 s), `ana.py` (slip ignores steps under 2 cm, which are logging noise; reversing slip is no longer reported as 180 minus it), `bikeana.py`, `scana.py`, `nightana.py`, `allana.sh`.
- `unit.mjs`, `tp.mjs` (three-point fit) and `libra-sim.mjs`.
- `repack.sh`, `final-build.sh` and `parse.mjs` / `where.mjs`.

## Left

- **Rivalry back-in length:** the too-near car backs about 20 m. That is right for braking at 8 m/s^2 from 14 m/s, but long to watch. Arriving slower (the line's `top` before the gate) would shorten it, but that changes the arrival's pace, so I left it.
- **Aries (on hold for w3-city).** Two changes to make when it is free:
  - The post-finish shed approach (`world.js` lead block) eases `r.x` toward `SHED.x` with the nose almost straight at walking pace. Limit the move across to about 0.35 m per metre rolled, set `r.yaw` from that motion and `r.vel=(r.x-px)/h`. The tested patch is in this file's history: the CROSS-EDITS line "REVERTED".
  - `parkedInView` redraws Aria's car with wheels by `e.s` and without `e.fxB`. Use `-(e.rs||1)*(e.fxRoll??e.s)/wheelR` and `if(o.body&&e.fxB)a=mm(a,e.fxB)`, as fleetDraw does, or the two pictures of her car disagree. The opponents there already go through `shownOf`.
- **Gemini**: the riders' pull-overs push traffic sideways (`riders.js:69` `e.x` ±3.4 m/s) without turning it. Set `e.y` from that motion if it shows. The riders themselves are shown through `shownOf`.
- **Elysium and the Observatory**: each car is one baked mesh, so the wheels can't steer or roll. Splitting the wheels out of `bake_car.py`'s mesh is r-cars' work (`cars/**`).
- **Scorpio bikes**: the old line's middle point asks for more than a bike's lock for about a metre. The heading follows the line there (bicycle error 0.44 rad/m for that metre). The grid and kerb places are unchanged.
- **shownOf** may show a car up to 0.25 m off its race line for a moment, when the race starts an abrupt lane change at speed (0.57 m in the Virgo squeeze). Collisions still use the race's own `o.x`.

## Steps for the Saturday pages (taurus, cancer, regents, sagittarius: fix-satday / w3-valley / w3-coast)

1. Add `../shared/carpath` to `files.txt` before the file that moves cars. Watch for a page-local name `CARPATH` and rename it, as Scorpio's became `CARWAY`.
2. Any story car moved by a time curve or `ease(x,…)`: build `CARPATH.manoeuvre([{pts:[[s,x],…,[S,X]],top,acc,brake,lat,end:0}],{s,x,a,v,odo})` once, then `CARPATH.step(M,h)` each frame. Copy `s,x,a,v,steer,odo,brake,acc,lat` onto the car. Turning round is `CARPATH.threePoint({s,x,a},{side,R:5.6,p1:1.1,p2:.3,out:4})`, and append the way away to `legs[2].pts`.
3. When the player's 911 is driven this way, set `r.vel=M.v*sin(M.a)`, never 0 (fx.js turns the wheels into a slide otherwise), and `r.turn=M.steer`.
4. In `parkedInView`, call `CARPATH.dress(entry,{steer,odo,body})`. For the body, keep `c.bst={py:-.2,pz:.3}` and set `c.body=CARPATH.body(c.bst,h,{acc,lat,idle})` each frame, plus `CARPATH.slam(c.bst,-1,.7)` when a door shuts.
5. **Item D (Taurus: Coralie 9 cm below the 911).** Height, pitch and roll come from `CARPATH.ground(s,x,a,(s,x)=>groundZ)` with the page's own ground function, as Capricorn's `people.js` `parkedInView` does: `M=mm(tr(at(s,x,g.z)),mm(rz(-heading(s)-a),mm(rx(g.pitch),ry(g.roll))))`. Use the same for both cars in the yard.
6. A place too near to stop for at speed: drive on past it, stop, and back in (Rivalry `arrive`), never a dead stop.

## Steps for the school yard (opening/, courtyard/)

The same as Saturday's, with `CARPATH` from `routes/shared/carpath.js` (build.py `own` include). If the page lacks the kit's maths, wrap it as Elysium's `build.py` does: `TAU`, `atan`, `tan`, `ease(x,t,k,d)`, `mm`, `tr`, `rx` and `ry` kept inside. Work in a frame of world y along and world x across, so CARPATH's heading `a` is the page's `h` (0 along +y). Multiply the car's model matrix by `c.body` for the springs.
