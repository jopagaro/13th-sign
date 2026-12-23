# Audit: how cars and bikes move outside the race (motion polish, 23 Dec 2026)

This is an audit only: no game file was changed. It covers every car and bike outside the race itself: parked stance, arrivals, parking, pulling away, story drives, traffic in walked scenes, the roll-out after the flag, and wheels, steering and body motion. Getting in and out of cars is in the last section, "Later (fix-clipping's files)". How the cars *look* was covered by `docs/polish/audit-cars.md` and `done-cars.md`.

## How the motion was judged

Tools are in `docs/motion/tools/cars/`, and every run went through `docs/polish/tools/slot.sh`.

- **`seq.mjs plan.json`** opens a page in real time (no `?test`) and runs a setup. It then takes 56 to 72 frames at 250 to 300 ms into `docs/motion/shots/cars/<name>/`.
- At the same time it wraps `pose()` and `parkedInView()` and records **per-frame vehicle telemetry** into `tel.json`, with mirror passes skipped. The telemetry holds:
  - the player car's world matrix, its wheel-roll source and its steer;
  - every fleet and story car's matrix, wheel source and steer.
- **`ana.py <dir>`** reads the telemetry per vehicle. It reports:
  - speed;
  - side-slip (velocity against the nose);
  - wheel-roll ratio (change in the wheel angle source ÷ distance moved: 1 means rolling, 0 means frozen wheels);
  - shown steer against the steer the path's curvature needs;
  - yaw jumps, height and pitch, and hard decelerations.

  It also makes `sheet.jpg`.
- **`near.py`** lists other cars close to the player car, measured in the car's own frame.
- Films are `film.mp4` in each shot folder: 4 fps, every other frame, odd frames deleted for space.

Shot runs used for this audit:

| Run | Page and step | What it covers |
|---|---|---|
| `taurus-park/` | Taurus `vineyard-road`: the drive behind Coralie and both cars into the yard | `sheet.jpg`, `sheet-turnin.jpg`, `film.mp4` |
| `libra-park/` | Libra `libra-road`: Beaumont Street and the 911 into the kerb at No. 13 | `sheet.jpg`, `sheet-kerb.jpg`, `film.mp4` |
| `keepup-finish/` | Keep Up `keep-up`: the last 140 m, the flag, the roll-out to Altair's kerb, Vera into her slot | `sheet.jpg`, `film.mp4` |

A Rivalry post-race run (`arrive()` / `rollStep`) was taken and thrown away. My own teleport put the cars past their parking spots, so the U-turn flips it showed were not real. Rivalry findings below come from the code only.

The other findings come from reading the code. Each says whether it was shot.

---

## Summary

Every arrival, parking manoeuvre and story drive outside a race is driven by one of about **eight hand-made copies of the same small "path" code**:

- `trail()` + `follow()` in Taurus, Libra, Aquarius, Cancer, Regents and Rivalry;
- `cpath()` + `speeds()` in Sagittarius;
- `curve`/`curveOf` on the school page (Saturday, Sunday, Monday);
- Bézier or time-eased paths on Elysium and Observatory.

The copies disagree, and most of them do the same five things wrong:

1. **The wheels don't turn with the steering.** The front wheels stay straight through every turn into a bay or a kerb, and so do traffic and NPC cars in bends.
2. **The wheels freeze when the car moves sideways to the road.** The wheels roll by distance along the road (`s`), not by distance driven. The player's car on every page, and Charlie's car on Cancer, stop spinning when they move across the road into a car park or kerb. On the school page and at Elysium and the Observatory the wheels never turn at all: those cars are single rigid meshes.
3. **The heading steps and snaps.** It is taken from 0.5–1.4 m path segments, so it changes in steps. It snaps when a path starts away from the car's line, and it rotates on the spot in the last metre or two.
4. **The bodies are rigid.** No car anywhere dives under braking, squats under throttle, rolls in a turn, rocks when it stops or a door slams, or shakes at idle.
5. **Speed jumps at hand-overs.** A path takes over at whatever speed the player had and clamps it in one frame.

Sagittarius's drive to the student car park (`routes/sagittarius/story.js:212–243`) already does most of this right:

- heading from either side of the point;
- a speed profile limited by bend tightness and by the stopping distance;
- steering from curvature;
- wheels rolled by speed, also in reverse;
- a real reverse into the bay.

It is the template for one shared helper (**Shared fix A**, below).

---

## Findings, worst first

Each finding says which files it would touch and whether `docs/polish/OWNERS.md` (with the coordinator's 23 Dec update) frees them now:

- **now**: free now (`routes/libra`, `beaumont/`, `beaumont-street/`, `routes/aquarius`, `routes/keep-up` except `academy.js`/`pass.js`, `routes/leo`, `routes/virgo`, `altair/`, `altair-street/`, `siberia/`);
- **later**: still owned by another agent (`racekit/`, `cars/`, `opening/`, `courtyard/`, the Saturday and Sunday routes, the other Friday and Saturday-night roads, `elysium/`, `observatory/`).

### 1. The car whips sideways when a story path takes over from driving (Taurus; the same code in Libra, Cancer and Aquarius)

**What I saw.** `taurus-park/sheet-turnin.jpg` covers frames 14–21: frame 18 is in `film.mp4` at 4.5 s.

- At the hand-over from `drive` to `park`, the 911 swings about 35° nose-left for a fraction of a second while it is going straight, then swings back.
- The telemetry shows a yaw rate of **2237°/s for one frame, then ±270°/s for 0.3 s**, with 7.7° side-slip. That is an S-shaped jink.

**Where.** Taurus `vineyard-road` → `park`, about 106 m before the yard. Libra `libra-road` → `park` (its first jink was only 6°, because the car was already near the path's line). Cancer `coast-road`/kerb `park` (`W.ch`, `W.me`). Aquarius `carPath`.

**Cause.**
- `routes/taurus/story.js:178` builds the path as `trail([[r.s,r.x],...ARRIVE.red])`: from wherever the car is, straight to a fixed first point 5–6 m ahead (`[-100,1.8]`).
- If the car is 2 m off that line, the Catmull-Rom spline starts at a steep angle. The heading is then read straight from the path (`follow()` at `:61`, `P.at()` at `:60`), with no blend from the car's own heading `r.yaw`.
- `routes/libra/story.js:65` does the same.

**Fix (motion only).**
- Give the path a lead-in along the car's present heading: a point `[r.s+max(6,v*0.6), r.x+tan(r.yaw)*...]` before the fixed points. Drop any fixed points that are less than about `v*0.8` metres ahead.
- Ease the shown heading from `r.yaw` to the path heading over about 0.4 s.
- Both belong in shared fix A.

**Files.**
- `routes/taurus/story.js`: later, fix-satday.
- `routes/libra/story.js`: now.
- `routes/cancer/story.js`: later.
- `routes/aquarius/story.js`: now.

### 2. Front wheels stay straight through every turn into a bay, a kerb or a car park

**What I saw.** In all three runs, the steer value sent to the renderer is 0 for the whole park manoeuvre while the car turns up to 117°/s. That is 161 of 1023 frames in the Taurus run and 105 of 534 in the Libra run, where the path's curvature needs a steer of 1 to 3 kit units.

- `taurus-park/sheet.jpg`, frames 30–54: the 911 and Coralie's cabriolet curve into the yard with their wheels pointing straight ahead.
- Keep Up's roll-out does steer, because it runs through `parkAct`. Even so, the final tuck to the kerb (Keep Up's own `r.x` easing) is done with steer 0.13 while it needs about 0.9.

**Where.**
- Player car: Taurus (park, home), Libra (park), Cancer (all phases), Aquarius `carPath`, Rivalry `rollStep`, Capricorn `rollStep`, Regents.
- NPC story cars: everywhere except Sagittarius.
- Traffic: always.
- Opponents: in bends.

**Cause.**
- Every story page sets `turn:0` on the player car while it follows a path: `routes/taurus/story.js:181,207`, `routes/libra/story.js:68`, `routes/cancer/story.js:245`, `routes/rivalry/story.js:211`, `routes/capricorn/story.js:161`. `racekit/race.js take()` passes `S.turn` to `pose()` as the steer (`racekit/engine.js pose()`, about :259–260 today; the file is being edited).
- NPC cars: `steer:c.steer||0`, and nobody sets `c.steer`:
  - `routes/taurus/people.js:136`, `routes/cancer/people.js:173`, `routes/capricorn/people.js:105`;
  - `routes/libra/people.js:120` and `routes/rivalry/people.js:81` hard-code 0;
  - `routes/leo/people.js:107` hard-codes `steer:0`.
- Aquarius path cars: `carPathStep` sets `steer:0` (`routes/aquarius/story.js:82`).
- Traffic: `fleet()` puts `steer:0` (`racekit/engine.js` traffic `put`, about :382).
- Opponents: `steer:clamp(o.y*5)` (about :380) only reacts to lane changes. In a constant bend `o.y` is about 0, so the wheels are straight.

**Fix.**
- The kit's steer unit is 0.23 rad (`rz(-steer*.23)` on parts 4 and 8, `o.steer` hubs).
- From a path: `steer = atan(2.35·Δheading/Δd)/0.23`, measured over ±0.5 m, with the sign flipped in reverse. This is exactly Sagittarius's line, `routes/sagittarius/story.js:237`.
- On the road: add the road's own curvature, `κ=(heading(s+1)-heading(s-1))/2`, giving `steer = atan(2.35·κ·dir)/0.23 + o.y*5`.
- Ease it at about 6/s so the wheel turns smoothly, and clamp it to ±1.8.
- Story pages should hand `r.turn` the same value (it is only drawn while the page owns the car).

**Files.**
- Shared fix A: new file.
- `racekit/engine.js` `fleet()` for traffic and opponents: later.
- The page lines above: Libra, Aquarius, Leo now; the rest later.

### 3. The wheels stop turning when the car moves across the road (player car on every page; Charlie on Cancer)

**What I saw.** Taurus run, last 3 s into the bay: the wheel-roll ratio drops from 1.0 to **0.19, then 0.00** while the 911 is still moving at 2.1 and 0.66 m/s across the yard (`taurus-park`, frames 60–66). The wheels freeze and the car slides into its bay.

**Cause.**
- `pose()` turns the player's wheels by `rx(-dist/.318)`, where `dist` is `r.s`, the distance along the road (`racekit/engine.js` about :261).
- Story paths that run across the road (into car parks, yards and kerbs) change `r.x`, not `r.s`.
- NPC cars that use `c.roll += hypot(...)` are right: Taurus `herPark` at `:188` and `:208`, Sagittarius.
- Cancer adds only the change in `s` for Charlie (`routes/cancer/story.js:268`, `C.roll+=(cs-C.s)*1`) and for Coralie (`:293`, `T.roll+=(q[0]-T.s)`).
- Rivalry and Libra draw story cars with `s:c.s` (`routes/rivalry/people.js:81`, `routes/libra/people.js:120`).

**Fix.**
- Keep an odometer per vehicle, `odo += v*h` (negative in reverse), and roll the wheels by it.
- For the player car:
  - add an `r.odo` that `raceStep` advances by `r.v*h*cos(r.yaw)`;
  - story pages that place `r` advance it by path distance;
  - `take()` passes `S.odo??S.s` as the wheel source. It has to stay separate from `dist`, because `dist` also drives the lamp pulse and `lampNear`.
- Story cars pass `s:c.roll` everywhere.

**Files.**
- `racekit/engine.js pose()` (one argument) and `racekit/race.js take()`: later.
- `routes/cancer/story.js:268,293`, `routes/rivalry/people.js:81`: later.
- `routes/libra/people.js:120`: now.
- Interim for free pages: a page can already wrap `pose`, as Cancer does at `routes/cancer/story.js:356`, and pass its own odometer as the fifth argument.

### 4. Cars on the school page, at Elysium and at the Observatory drive with frozen wheels and no steering (rigid single meshes)

**What I saw.** Code only; the Opening page was busy with the movement-player agent.

- `courtyard/courtyard.js:69` draws each car as one matrix (`carModel`) over a single baked mesh (`DATA.cars`, `media/*.bin`): there are no wheel parts.
- The cars that drive on this page all have frozen wheels and no front-wheel steer:
  - Tripp's M6 drives through the quad (`opening/saturday.js:166–169`, `stepCar`, up to 4.6 m/s);
  - the 911 pulls out of its bay and leaves by the Lodge Gate on Sunday (`opening/sunday.js:214`, `stepDrive`, up to 9 m/s; it moves EnterCar's `body`/`door` matrices, whose mesh has its wheels baked in);
  - the Monday cars (the 911, Marina's car and the Jaguar) drive, reverse into bays and drive off (`opening/monday.js:76–79`, `drive`/`stepDrives`).
- Elysium (`elysium/story.js:287`) and the Observatory (`observatory/story.js:239`): Marina's berlinetta pulls out and drives off as one mesh (`observatory/cars.js:58,72`), with frozen wheels and a fixed `LOTZ` height.

**Fix.**
- Split the wheels out of these meshes and turn them. Car-local wheel centres are known per model (the 911: `game/src/car.py`; kit cars: parts 3, 5, 7, 9 and 4, 8 for steer).
  - Least work: draw the moving car with the kit mesh and rig where the page already has racekit (it doesn't here).
  - Otherwise, export four wheel sub-ranges in `courtyard/src/car_export.py` and `entercar/src/porsche_door.py`, and draw them with `model·T(hub)·Rz(steer)·Rx(-odo/R)`.
- Speed and steer come from shared fix A, with the school page's own (x, y, h) coordinates. The steering here is already smooth: the heading is eased from ±0.9 to 1.3 m of the path.

**Files.**
- `opening/saturday.js`, `opening/sunday.js`, `opening/monday.js`, `courtyard/courtyard.js` + `courtyard/src/car_export.py`: later, fix-school.
- `entercar/src/porsche_door.py`: later, fix-clipping.
- `elysium/story.js`, `observatory/story.js`, `observatory/cars.js`: later, fix-sunday.

### 5. No car has any suspension or body motion (dive, squat, roll, settle, idle shake)

**What I saw.** In every run the body pitch tracks only the road gradient (0.86° on the Taurus county road), and the story cars' pitch is always 0.

- In the Libra kerb stop (`libra-park/sheet.jpg`, frames 16–22) the 911 brakes from 9.5 m/s to rest with the body dead level.
- In the Keep Up roll-out it brakes from 43 m/s at 7–8 m/s² with no nose dive.
- At Altair's kerb and in every bay the car simply stops: no settle, no rock.
- With the engine idling, at the Altair Street opening ("engine idling and lamps on", `altair-street/street.js:566–584`) and on Sunday morning in the bay, the car is perfectly still.

**Cause.**
- `pose()` only adds a body roll from steer, `ry(-steer*.022)`, on part 1 (`racekit/engine.js` about :258).
- `fleetDraw` adds `ry(-e.steer*.022-e.lean*.07)` on rig part 1 (about :433).
- Kit "parts" cars and every story car get nothing.

**Fix: one body-motion function.** `bodyMotion(e,h)` keeps a small spring-damper per vehicle (ω about 9 rad/s, ζ about 0.45):
- **pitch** = −0.0025 rad per m/s² of forward acceleration, clamped to ±0.03 (about 1.6° nose-down in a hard stop, squat on pull-away);
- **roll** = 0.004 rad per m/s² of lateral acceleration (v²κ), clamped to ±0.035;
- **heave** about 1 cm.

The damper makes the car overshoot and settle for about 0.4 s when it stops, which is the "rock on stopping".

On top of that:
- **idle shake** while the engine is on and v < 0.2: ±0.0012 rad roll and ±0.6 mm heave from two sines (7.3 Hz and 11.1 Hz), times `rpm/900`;
- **door slam**: an impulse of 0.012 rad roll towards the door side, decaying in about 0.5 s.

Apply it to the body part only, so the wheels stay on the ground: `pts[1]` in `pose()`, rig part 1 in `fleetDraw`, `parts[1]` for kit cars. Story pages pass `acc`, `lat`, `idle` and `slam` on the entry they push.

**Files.**
- `racekit/engine.js` `pose()` and `fleetDraw()` (body part only): later (fix-render owns the non-car parts; fix-cars the car material).
- Calls from story pages: Libra, Aquarius, Leo, Virgo, Keep Up now; the rest later.
- The school page, Elysium and the Observatory need finding 4 first.

### 6. Heading changes in steps, and the car crabs or turns on the spot in the last metre or two of a park

**What I saw.**
- **Steps.** In the Taurus run the yaw rate alternates between 0 and 60–117°/s on consecutive frames all through the yard (for example 9.10 s at 76°/s, then 0, then 0, then −82°/s). On screen the cars turn in small jerks rather than a smooth arc (`taurus-park/film.mp4`, 7–15 s).
- **Crab into the kerb.** At Libra, in the last 2 m into the kerb, the 911's side-slip reaches **−10° to −11°**. Its nose is turned straight while it is still moving across (`libra-park/sheet-kerb.jpg`, bottom row).
- At Taurus the last 1.6 m add 4–5° of slip, plus the frozen wheels of finding 3.

**Cause.**
- `trail().at(d)` returns `atan2` of the one 1/20-segment the point is on (`routes/taurus/story.js:60`, `routes/libra/story.js:55`, the same in Aquarius, Cancer, Regents and Rivalry). The heading is constant within a segment and jumps between segments.
- `follow()` then forces the heading towards `endA` (Taurus, Aquarius) or 0 (Libra, `a*(1-sm(P.len-2,P.len,d))`), independent of the path's own direction in the last 1.6–2 m (`:61`, `:56`).

**Fix.**
- Take the heading from points on either side, `P.at(d±0.6)`, as Sagittarius's `cpath` does (`:212`).
- Get the final heading by putting the last path points along the bay's axis: add a point 2.5 m short of the stop, on its centre line. Don't rotate the body on its own.
- Both are in shared fix A.

**Files.**
- Libra, Aquarius: now.
- Taurus, Cancer, Regents, Rivalry: later.

### 7. Instant brake when the park path takes over (Libra); the same clamp exists on four pages

**What I saw.** In the Libra run the speed falls from **26.8 to 17.2 m/s in one sample** (about 48 m/s², nearly 5 g) when `park` starts (`libra-park`, 2.6–2.8 s). In the film the car visibly loses speed in a frame.

**Cause.**
- `follow()` clamps `v` to `sqrt(2·2.6·left)` the moment the path starts (`routes/libra/story.js:56`).
- With about 46 m left that is 15.5 m/s, whatever the car was doing. The `c.v-6*h` deceleration limit applies only to `vmax`, not to the stopping-distance cap.
- Taurus, Aquarius and Cancer have the same code with 3.2 m/s². A player who arrives fast gets the same jolt.

**Fix.**
- Never take more than about 7 m/s² off the speed per second: `v=max(c.v-7*h, min(...))`.
- Start the path's braking point earlier when the car is faster: trigger `park` at `A.kerb - max(46, v²/(2·4)+10)`. That changes the trigger distance only, not any place.

**Files.**
- `routes/libra/story.js`, `routes/aquarius/story.js`: now.
- Taurus, Cancer: later.

### 8. The 911 cuts across a parked car on its way into the Libra kerb (measured; the camera hides it)

**What I saw.** From the telemetry (`near.py libra-park`), at 6.6–7.0 s:

- a parked kit car (s = 6967.2, standing still the whole run) is **1.88 m to the right of the 911's centre, side by side, while the 911 is yawed 12–15° towards it**;
- both cars are about 1.75 m wide, so parallel they would have 0.13 m between them; turned 14°, the 911's front-right corner overlaps the parked car by about 0.3–0.4 m for half a second.

The arrival camera at that moment stands inside a parked SUV (frames 24–46 of `libra-park/sheet.jpg` look through its windows and roof rails). The overlap was not seen on screen, and the camera problem is itself visible.

**Cause.**
- The kerb spot `KERB=[A.kerb,3.92]` (`routes/libra/story.js:41`) is only about 7.3 m ahead of that parked car, which leaves about 3 m of bumper gap.
- `ARRIVE` steers diagonally into it while still alongside the parked car.

**Fix (motion only).** Drive past the space and **reverse-park**:
1. stay in the lane until the 911's rear is past the spot;
2. stop with the brake lamps on;
3. reverse in on a curve, with steer from curvature (as Sagittarius `st:'back'`, `:241`);
4. finish straight.

It is a two-leg path in the shared helper. **If that is not wanted, the parked car must move (see "Needs a placement change").** The camera inside the SUV is for the camera/clipping owner (`routes/libra/steps.js` `ARRIVE10` and the `park` camera in `routes/libra/story.js`).

**Files.** `routes/libra/story.js`: now.

### 9. Oncoming traffic's wheels spin backwards

**What I saw.** Code only; it is too small to read in stills.

**Cause.**
- `fleetDraw` rolls kit wheels by `rx(-e.s/m.wheelR)` and rig wheels by `rx(-e.s/.318)` (`racekit/engine.js` about :416 and :435).
- For an oncoming car (`dir<0`), `fleet()` turns the body round with `rz(PI-…)` (about :356), but `e.s` falls as it drives, so the angle runs the wrong way. The top of each wheel moves backwards.
- (`rx` as defined in engine.js:9 maps the top of the wheel to (0, −sin a, cos a). Forward rolling needs a < 0 and falling. For an oncoming car, −e.s grows.)

**Fix.** Use `rx(-e.dir*e.s/R)`, or the odometer from finding 3.

**Files.** `racekit/engine.js`: later.

### 10. Vera's Ducati pivots on the spot into her slot at Altair's kerb (Keep Up)

**What I saw.** Keep Up roll-out, probes 35–45:
- the bike stands still (`o.v=0`) while its yaw goes from +0.33 to −0.57 to −0.62 rad, about **55° turned in place over about 1.5 s**;
- at the same time `o.s` is eased to the mark at 0 speed: it slides the last 0.7–1.1 m with no rider effort.

The rider is drawn standing (`BIKE.rival` at v=0).

**Cause.** `routes/keep-up/route.js:72–73`:
- `if(home…)o.s=ease(o.s,B.s,1.8,h)` while `o.v<.4`;
- `o.y=…ease(oy, … B.yaw,3,h)` while stopped.

**Fix.**
- Bring her in on a short path, the last 2 m at walking pace: `o.v` about 1.2 m/s, heading from the path, a slight lean.
- Then the "turned out on its stand" angle: the bike's front wheel steers to lock (part 13 `ry(steer*.77)`), the bike leans about 0.17 rad onto the side stand (as `VB` does on Virgo and Rivalry), and the rider puts a foot down.
- Don't turn the whole bike about its centre.

**Files.** `routes/keep-up/route.js`: now. The kit's stopped-rider pose is in `racekit/bike.js` and `rider.js`: later, fix-cars.

### 11. Story cars don't pitch with the slope and use a separate "lot" height: Coralie floats or sinks against the 911

**What I saw.** Taurus run, Coralie's cabriolet compared with the 911 at the same spots on the vineyard drive:
- she is **up to 9 cm lower** (−0.077 to −0.091 m at 5.3–6.7 s);
- her pitch is 0° where the 911 is pitched 0.35–0.86°;
- her height pops by 3.5 cm when `C.road=0` is set at the start of her park path.

One of the two is off the ground at the wheels.

**Cause.**
- `parkedInView` builds `M=tr(q)·rz(…)` with no pitch or roll (`routes/taurus/people.js:135`).
- `q[2]` is `YZ` (the flat yard level, `routes/taurus/places.js:21`) whenever `c.lot!==undefined && !c.road`, and switches to the road height on `c.road` (`routes/taurus/story.js:174, 208`).
- The same pattern:
  - Capricorn `zAt(c.s)` (`routes/capricorn/people.js:104`);
  - Aquarius and Cancer `at(c.s,c.x,c.z||0)`: road height, no pitch;
  - Leo `at(c.s,c.x,0)`.

**Fix.**
- Take height and pitch from the ground under the axles: sample the page's ground at the front and rear axle (±1.15 m along the heading) and at the left and right track (±0.75 m). Give the body pitch `atan(Δz/2.3)` and roll `atan(Δz/1.5)`.
- Blend between road and lot height by distance into the yard (`yardLevel` already returns a weight), not by a flag.

**Files.**
- `routes/taurus/people.js`, `routes/capricorn/people.js`, `routes/cancer/people.js`: later.
- `routes/aquarius/people.js`, `routes/leo/people.js`: now.

### 12. Cars crab sideways onto the start line (Capricorn) and pull out sideways (Elysium)

**What I saw.** Code only.

- **Capricorn `capricorn-gate` → `roll`** (`routes/capricorn/story.js:159–162`): `r.s` and `r.x` are interpolated with a smoothstep in time, and Conrad's SLR's `s` and `x` likewise, with **`yaw:0` and `C.a` unchanged**. Both cars slide sideways to x = ±1.6 with their noses straight.
- **Elysium Marina pull-out** (`elysium/story.js:287–288`): `x`, `y` and the heading are three separate time curves. The heading swings 0.22 rad and back in 2.2 s while the car moves 1.9 m across and 26 m along. The sideways part is not where the nose points. The car then stops dead at k = 1, 26 m down the street, with a smoothstep in time, not braking to the street's end.
- **Observatory** (`observatory/story.js:239–240`): the position follows a Bézier in time, so it speeds up and slows down with the curve's parameterisation, not with a real acceleration.

**Fix.** Drive them on a path with the shared helper: speed from acceleration and braking limits, heading from the path, steer from curvature.

**Files.** `routes/capricorn/story.js`, `elysium/story.js`, `observatory/story.js`: later, fix-sunday.

### 13. Small cues: brake lamps, the steer scale and the start of a skip

- **No brake lamps** while the 911 brakes to a stop in the Taurus yard and the "home" U-turn. The telemetry shows `br=0` all through `park`. `Object.assign(r,{…})` at `routes/taurus/story.js:181,207` never sets `brake`, so it keeps its last race value. Fix: `brake:W.me.v<prev-0.2?1:0`, then 0 a second after stopping, as Libra does (`:68`). File: later.
- **Aquarius front wheels turn too little.** The drivable yard car is a proper bicycle model (`routes/aquarius/story.js:55–63`). `showCar` passes `steer:c.steer*1.6` (`:70`), but `c.steer` is in radians and the kit's unit is 0.23 rad, so it should be `c.steer/0.23` (×4.35). The wheels show 37 % of the steering that actually turns the car. File: `routes/aquarius/story.js`, now.
- **Leo's car jumps 60 m forward** when the scene is skipped (`leoGoes(skip)`: `c.s+=60;c.v=22`, `routes/leo/story.js:151`). That is fine if it is out of view. Check the camera at that moment. File: now.

---

## Shared fixes (do once)

### A. One "drive a car along a path and park it" helper

A **new file** `routes/shared/carpath.js`. Nobody owns it: list it in each road's `files.txt` (log those as cross-edits). The school page needs a twin in its own (x, y, h) space, `opening/carpath.js` (later, fix-school). It is built from Sagittarius's `cpath`/`speeds`/`move` (`routes/sagittarius/story.js:212–243`), which is the only correct copy.

```
path(points, {from:{s,x,yaw,v}})   // Catmull-Rom, resampled every 0.25 m; heading = P.at(d±0.6); a lead-in point along the car's own heading
speeds(P, top(d), {lat:2.2, brake:3.0, acc:2.2, v0})   // limited by bend tightness (lateral 2.2 m/s²), stopping distance and acceleration; starts at the car's own speed
drive(c, P, h, {back})   // c gets s, x, yaw, v, steer (curvature ÷ 0.23, eased), odo (± v·h), brake (decelerating or stopped), acc and lat (for body motion)
park(c, legs)   // several legs (forward, stop, reverse into a bay); 0.6–1.1 s pause between legs with the brake lamps on and the wheels re-steered while still
```

Every `trail`/`follow`/`pullOut`/`rollStep`/`brake()` copy is replaced by calls to it. That fixes findings 1, 2, 3, 6, 7, 8 and 12, and gives finding 5 its input.

| Page | Copy to replace | Owner |
|---|---|---|
| Libra | `routes/libra/story.js:52–56` | now |
| Aquarius | `routes/aquarius/story.js:75–82` | now |
| Taurus | `routes/taurus/story.js:57–61` | later |
| Cancer | `routes/cancer/story.js:76–80, 319–323` | later |
| Regents | `routes/regents/story.js:120` | later |
| Rivalry | `routes/rivalry/people.js:89`, `story.js:209` | later |
| Capricorn | `routes/capricorn/story.js:159–162` | later |
| Sagittarius | it becomes the helper | later |

### B. Wheels and steering in the kit

In `racekit/engine.js`, later (fix-render with fix-cars):

- `fleet()` gives every vehicle a steer from the road's curvature, `atan(2.35·κ·dir)/0.23`, plus lane changes. That covers traffic too.
- Its wheels roll by an odometer (`e.odo`, or `dir*s`), not by `s`.
- `pose()` takes a separate wheel source (`S.odo`).

That fixes findings 2, 3 and 9 for every road at once.

### C. Body motion in the kit

`bodyMotion()` in `racekit/engine.js`, applied to the body part in `pose()` and `fleetDraw()`, as finding 5 describes. It is fed by `r` (player: `r.v` change and `r.vel`/yaw rate), opponents and traffic (their `v` change and curvature), and story entries (`acc`, `lat`, `idle`, `slam` fields). Later.

### D. Ground contact for story cars

A shared `groundPose(q, heading, zAt)` gives the four-point axle sampling of finding 11. It goes in `routes/shared/carpath.js`, and each page's `parkedInView` calls it (Taurus, Cancer, Capricorn, Aquarius, Leo, Libra, Rivalry).

---

## Needs a placement change (ask the user)

- **Libra kerb (finding 8).** If the arrival should stay a forward drive-in rather than a reverse park, the parked car at s = 6967.2 on the 911's side (`routes/libra` parked list, `PARKED`/`CARS`) would have to move back 2–3 m, or the 911's spot `KERB` (`routes/libra/story.js:41`) forward. Either is a placement change. The reverse park in finding 8 needs no move, but it needs about 7–8 m of free kerb ahead of the spot; check that first.
- No other finding needs anything moved.

---

## Parked stance: what was checked

- In the three runs, parked kit cars sit on their tyres at the right height with straight wheels: the Libra kerb row (the green Jaguar), Altair's kerb on Keep Up, and the Taurus yard.
- No floating or sunken parked car was seen.
- None has the idle or settle motion of finding 5. That is expected for cars nobody is in, but wrong for the 911 at the Altair Street opening and Sunday's bay, where the engine is running.
- The school page, Elysium and the Observatory park at fixed heights (`z=0`, `LOTZ`) and were not shot here. The other session's `docs/polish/audit-cars.md` covers their look and contact shadows.

---

## Vehicle situation → code file

| Situation | Code |
|---|---|
| Player 911 drawn (wheels, steer, body roll) | `racekit/engine.js` `pose()`; fed by `racekit/race.js` `take()` |
| Opponents, traffic: placement, steer, wheel spin | `racekit/engine.js` `fleet()`, `fleetDraw()` |
| Traffic behaviour (lanes, braking, meets) | `racekit/race.js` `raceStep()` traffic loop, `trafficCars()` |
| Pre-race grid, the Academy roll-up, crane shot | `racekit/race.js` `gridS`, `take()` (t < `RT.t0`) |
| After the flag: roll on to `RT.stop`, kerb steer | `racekit/race.js` `rollTo()`, `parkAct()`, `holdEnd()` |
| Keep Up: 911 to Altair's kerb, Vera into her slot | `routes/keep-up/route.js:59–74` |
| Cruise parking bay, guide car pulling up | `racekit/race.js` `guidePace()`, `RT.park` |
| Going Home: the arrival into the school car park | `routes/going-home/world.js:470–490` (`r.arr`) |
| Story paths (arrive, park, pull out, U-turn) | `trail`/`follow` in `routes/{taurus,libra,aquarius,cancer,regents}/story.js`, `routes/rivalry/people.js`; `cpath`/`speeds` in `routes/sagittarius/story.js` |
| Story cars drawn (height, heading, wheels, steer, doors) | `parkedInView()` in `routes/{taurus,cancer,aquarius,capricorn,leo,libra}/people.js`, `routes/rivalry/{people,crowd}.js`, `routes/regents/crowd.js`, `routes/virgo/story.js:254` |
| Leo's car leaving the plaza | `routes/leo/story.js:151–155` |
| Aquarius drivable yard car | `routes/aquarius/story.js:50–70` |
| Rivalry crowd rolling to the top | `routes/rivalry/story.js:184–212` |
| Capricorn roll to the line | `routes/capricorn/story.js:159–162` |
| School page: Tripp's M6, the Sunday drive-off, the Monday cars | `opening/saturday.js:166`, `opening/sunday.js:204–220`, `opening/monday.js:74–79`; meshes `courtyard/courtyard.js:64–69` |
| Elysium / Observatory: Marina pulls out | `elysium/story.js:280–288`, `observatory/story.js:232–240`, `observatory/cars.js` |
| Car doors (route pages) | `routes/{leo,rivalry}/doors.js:118–121`, `routes/cancer/people.js:138–140`, `routes/virgo/people.js:88–91`; Capricorn gull-wing `routes/capricorn/people.js` `gullPose` |
| Car doors (Elysium, Observatory) | `observatory/cars.js:55,72` (`hingeM`, `step`) |
| Bike stopped and ridden | `racekit/bike.js` (`BIKE.rival`), `racekit/rider.js`; Virgo/Rivalry parked Ducati `VB` (`routes/virgo/story.js:158–162,255`) |
| Altair Street opening (idling 911) | `altair-street/street.js:566–590` |

---

## Later (fix-clipping's files): getting in and out of cars

Getting in and out is fix-clipping's (`entercar/**`). The coordinator also asked that the route pages' get-in and get-out code wait until clipping finishes. Nothing here was shot in game. The new cast's carry-over of `carin`/`carout` should be filmed once fix-clipping is done.

1. **EnterCar's door timing is right.** In `entercar/media/entercar.json` the `in` door curve is 0 until frame 16 (0.53 s), opens to 0.93 by frame 36 (1.2 s), and he reaches the sill after that. So the door is open before he passes. The `out` curve opens from frame 13 (0.43 s).
   - Missing: the door has no overshoot or bounce at full open, and the slam has no body rock (finding 5's `slam`).
   - To check on the new cast's skeletons: the hand on the handle (`handle:[-0.818,-0.46,0.698]`) and the seat contact (`seat`). Files: `entercar/entercar.js`, `entercar/src/clips.py` (later, fix-clipping).
2. **Virgo: he starts moving into the door while it is still opening.** `RDOOR.toL=1` and `e.ride={t:0,…}` are set in the same frame (`routes/virgo/story.js:128` to get in, `:223` to get out). The door takes 0.55 s (`doorsStep`, `routes/virgo/people.js:90`). Cancer waits 380 ms (`routes/cancer/story.js:171`), which is the right pattern. Fix: start the ride when the door is past 0.7. File: Virgo (free, but held for clipping).
3. **The route pages' doors swing linearly.** `doorsStep` (`routes/leo/doors.js:118`, and the copies in Rivalry, Cancer and Virgo) moves the door at a constant 1/0.55 s with a smoothstep on the angle. Elysium and the Observatory's `CARS.step` uses a constant 1/0.6 s (`observatory/cars.js:72`). Opening and closing feel the same: no quick unlatch, no fling, no check-strap stop, no slam. Fix: an opening curve that eases out with a 3–5 % overshoot, a closing curve that speeds up into the latch, then a 0.012 rad body rock.
4. **Elysium and the Observatory: he pivots into the seat.** `rideAt` slides him from the standing spot to the seat on a straight line while turning him by `PI/2·sin(πk)` (`elysium/story.js:264`, `observatory/story.js:74`). He spins in place as he slides in, with no step or duck, and the car doesn't dip when he sits.
5. **Sagittarius: he rises out of the ground beside a closed door.** At the bay, `e.lift` goes from −0.95 to 0 over 1.15 s at `BAY.door` (`routes/sagittarius/story.js:244–245`), and no door opens. The page has no door rig.
6. **Taurus and Aquarius: nobody gets out.** At the yard, Eli and Coralie simply appear beside their cars (`routes/taurus/story.js:184`: `e.hide=0`, placed at the door). Aquarius parks and shows Eli the same way.
7. **The Libra and Leo pattern is the one to copy**: `getOut` with the door (`routes/libra/story.js:76`, `routes/leo/doors.js`).
