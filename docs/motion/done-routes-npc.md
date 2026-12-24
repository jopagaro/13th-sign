# w3m-routes-npc: people on the road pages (wave 3, movement)

Pages: Libra, Virgo, Aquarius, Leo, Rivalry, Capricorn, Scorpio, Pisces. All edits are tagged `// motion-npc (wave 3)` and logged in docs/motion/CROSS-EDITS.md. The repack notes and the rider.js proposal are in docs/polish/CROSS-EDITS.md. No mark, seat or start point was moved.

## What changed

### routes/shared/npcwalk.js: scripted walkers keep clear

**npcAvoid() inside npcGo.** This is the school's way of keeping clear (people/npcstep.js avoid()), worked in road metres.
- Each frame it tries 17 headings × 3 speeds and scores predicted near-misses against:
  - people on foot and Eli (0.62 m apart; Eli and earlier walkers go first);
  - cars as oriented boxes of their model's size: CARS, CAR, BIKES and the player's car. Moving cars are scored where they will be.
  - the page's BLOCKs, grown by 0.32 m.
- It fades out over the last 0.8 m, so every walker still arrives on their own mark.
- A walker already inside a margin (walking along a car's flank, past a post at a corner) keeps the gap they have rather than ignoring the thing.
- **Queueing.** Somebody standing on, or walking to, the same mark: wait a step short of them, for up to 3 s.
- **Ghosts.** Ghost walkers are now seen by others.

**npcLegs.**
- An NPC's stride shrinks with the walk's share while the legs blend in and out, as at the school.
- An NPC's stepped standing turn may swing 8 cm round the planted foot. Eli is untouched: both changes are guarded by `p.player || p===W.eli`.

### routes/libra/world.js: the Piazza's eight strollers (folkStrollAll)

The loops (quarters.js) are not moved; the diners' branch is unchanged (sitting is w3m-seating's).
- **A path round obstacles.** Each loop gets a sideways line, found once by a dynamic-programming pass. It goes round the planters, benches, trees, lamps, terrace tables and chairs, the Vespas and the folk who stand still.
- **A clock each.** Every stroller keeps their own clock, which lets them give way, slow, stop and keep right head-on. They go round somebody standing still and hold the veer until past. When two hold each other up for 2.5 s, the lower key goes.
- **Movement.** The heading eases at ≤3 rad/s, the legs keep their phase from the distance walked, and stopping blends to standing.

### NEW routes/shared/npcbody.js: body and feet, the school's way, without touching rider.js

rider.js has no bone hook, so npcbody works like elimotion.js does for Eli. It blends the page's clips itself, turns the bones, and writes the pose into one spare frame at the end of the model's moves ('nb'), which rider.js draws. ACT.stand is wrapped only to know whom rider.js is drawing.

- **Foot lock.** A shoe that the clip has still on the ground stays where it came down. The leg reaches it with a two-bone IK (ported from npcstep reachLeg), and the shoe doesn't swivel with the body. It lets go as the heel comes up, and creeps at ≤2 cm/s while locked.
- **Stepping, not pivoting.** A locked shoe 9 cm or 0.45 rad off takes a real step: lifted 5 cm, over 0.3 s, one foot at a time. Turns on the spot, stops and blends now step instead of sliding.
- **No hip sway** (the user: "runway-ish", no hip movement). While walking, 60 % of the pelvis turn and roll is taken out: ±5.9°→±2.5° turn, ±2.0°→±0.8° roll, measured. The chest's counter-turn (±6.4°) and the 1-2 cm weight shift over the planted foot stay, so the weight reads in the steps and shoulders. `NBODY.hips` = 0.6.
- **Each person their own:**
  - arm swing 0.8-1.25 of the clip;
  - their own lean and carriage (chest, chin);
  - the men's arms a little out from the body;
  - a lean into a start, a settle at a stop, a lean into a bend.
- **Scope.**
  - It applies only on foot, in stand, walk, run and talk, within 32 m, and never to Eli.
  - It steps aside, eased over 0.25 s, for a seat, a ride, a hug or a once-clip, or when `p.sitting`, `p.seat` or `p.nbOff` is set. The w3m-seating hand-over is in CROSS-EDITS.
  - If anything throws, it switches itself off and the plain clips come back.
- **Joints** are solved once per model from its own clips by least squares, with residuals ≤0.2 mm.
- **Wired** in files.txt after `../../people/acting` on libra, virgo, aquarius, leo, rivalry, capricorn and scorpio.

### Why not elimotion's Motion actor for NPCs

- Its follow table is fitted to Eli_Day's skeleton and proportions.
- Its clips are Eli's masculine walk, which would make every woman walk like Eli.
- It needs a 42-bone actor per person.
- npcbody keeps each person's own clips and gives the same feet for far less.
- The school's own crowd uses clips plus npcstep, not Motion, and npcbody follows it.

## Overlap sweep (docs/motion/tools/overlap-routes/)

- **Tools.** rec.mjs (every frame at 1/30 s, rAF frozen), ana.py (0.25 m person vs people, Eli, car boxes and blocks, ranked by depth×duration), piazza.mjs, sim/piazza-sim.js, sim/sim.js (offline scenarios), plans.py and auto.js.
- **Piazza (30 min of the square):** 278 episodes and 369.5 s inside things → **3 episodes and 1.7 s**.
  - Before, strollers went through the planters (60 cm deep) and a side bench (49 cm, 4.8 s).
  - The 3 left are stroller-stroller brushes of 4-11 cm.
- **sim.js, after:**

  | Scenario | Gap |
  |---|---|
  | Head-on | +12 cm |
  | Crossing | +43 cm |
  | Eli standing | +12 cm |
  | Parked car | +19 cm (before −88) |
  | Car crossing | +16 cm |
  | Block | +10 cm (before −25) |
  | Libra's corner post | +13 cm (before −25) |
  | Along Leo's car | +15 cm (before −40) |
  | Same door | +11 cm (before −50) |
  | Car door | +8 cm |

  Everyone arrives within 4 cm of their mark.
- **Story moments, before → after:**

  | Moment | Before | After | Notes |
  |---|---|---|---|
  | rivalry-terms | 24 | 1 | The one left is Eli getting into Tripp's car, intended. |
  | leo-after | people 3 | people 1 | Gemma 6.6 cm behind Coralie for 0.17 s at a shared door. |
  | scorpio-orpheus | 0 | 0 | |
  | virgo-kerb, capricorn-gate | | | Only the intended contacts: a lean, a boarding. |
  | libra-steps | 1 | 1 | Eli and the corner post, fixed offline afterwards. |
- **Playthrough.** Libra to the race, Leo after to the end, Rivalry terms, Scorpio to 'out' and Virgo kerb all play through.
- **Waits.** Walks got ≤2 s longer (Coralie 17.7→19.7 s, Leo 6.6→7.8 s) against waits of 24-25 s, so **no wait was raised**. The 2.5-3.5 s waits are short door steps where avoidance is faded out.

## Feet (tools/npc-body/bodycmp.sh: total planted-foot slide, npcbody off → on)

| Scenario | Off | On |
|---|---|---|
| Vera corner+stop+turn | 0.54 m | 0.36 m |
| Odell, the same | 0.79 m | 0.63 m |
| Standing 180° | 0.53 m | 0.25 m |
| Standing 70° | 0.26 m | 0.18 m |
| Start facing away | 0.32 m | 0.23 m |
| Zig-zag | 0.62 m | 0.56 m |
| Short step | 0.14 m | 0.13 m |
| Run | 0.18 m | 0.17 m |
| Tripp long straight walk | 0.36 m | 0.48 m |

Tripp's walk is the one regression: an idle creep of about 2 cm/s and a 2 mm IK fidget at the stop, below what a 30 fps film shows.

## Films (docs/motion/shots/showcase/, real time, 30 fps, H.264, 640x360 a side; left is before, right is after)

- **w3-routes-piazza-bench.mp4.** Following stroller #29 (a man). Before, he walks through the side bench for about 4 s; after, he goes round it. Stills are in w3-routes-piazza-bench-sheet.jpg.
- **w3-routes-piazza-follow-woman.mp4.** The same for #28.
- **w3-routes-body-man-back.mp4 / -woman-back.mp4.** npcbody off | on, before the hip change.
- **w3-routes-body-man-nohips.mp4 / -woman-nohips.mp4.** npcbody off | on, on the repacked Libra with the hip sway taken out.
  - These were meant to be front views, but the camera flip didn't take: they are from behind/three-quarter too. A real front-on check of the men is still to do.
- **w3-routes-piazza-east.mp4, -planter-e.mp4, -planter-w.mp4.** Wider views.
- The camera override is through `cam0` (`window.__cam` plus a per-frame follow); walkCam was left to w3m-elimotion.
- It is night in the square, so the figures read mostly as silhouettes.

## Placements for the user (need a mark moved; not changed)

1. **Leo plaza.** Coralie's red car (0, −4.3) and Gemma's 996 (−1.2, −5.6) are parked overlapping. Coralie's way to her door stands her inside the 996 for about 3 s.
2. **Leo after.** Gemma and Scarlett stand 0.39 m inside their 996s' boxes for about 40 s. It may be a perch; check by eye.
3. **Virgo kerb.** Vera's lean mark touches the 911's box: intended contact.
4. **Aquarius garage.** Theo's mark is 0.8 m inside a block at (−52.7, −13.0).
5. **Leo / Keep Up Piazza.** Strollers the page doesn't walk stand at the square's centre, inside the fountain.

## Builds and checks

- **Repacked in place:** Libra, Leo (+squeeze), Virgo, Scorpio, Capricorn. Pisces was rebuilt too, but it uses none of my code.
- **Repack needed (copies only):** Aquarius and Rivalry, logged in docs/polish/CROSS-EDITS.md.
- `node --check` passes on npcbody.js, npcwalk.js and libra/world.js. `node systems/test.mjs`: all 37 passed.

## Same keys, same result (Libra)

Libra's story `until()` polled on a 30 ms real-time timer, so beats landed on different frames run to run, including the camera snap in steps() that Eli walks by. It now polls once per game step (`untilTick` in story.js, called from both raceSteps). Two Libra roams with the same keys now end 1.8e-14 m apart; before, they ended 7 cm apart. The setup has to clear the in-flight beat (docs/motion/tools/overlap-routes/roam-libra-det.json). Details are in CROSS-EDITS.

## Stood-still cars kept in avoidance (Rivalry after a win)

npcwalk dropped a parked car from a walker's avoidance when the walker was already touching its margin, or when their mark was within 0.9 m of it.
- Ashby walked across Charlie's coupe's tail (73 cm, 7 s) and through Hollis's car to its far door (95 cm, 4.7 s).
- The margin is now as much as there's room for, and is kept even at zero. Wider bends round a car's end are tried.
- In the page, both are 0 (3.8 cm at the door mark), and the sims are unchanged.
- **Repack needed: Rivalry.** The copy is docs/motion/shots/build/npc-rivalry.html.

## Notes for others

- **w3m-elimotion.** `RIDER.on` is false on Libra, so `emoInit()` bails and Libra's Eli is on the old clips.
- **r-feel.** The bone-hook proposal for rider.js stands; with it, npcbody's spare frame could go.
- **w3m-seating.** The hand-over hook is in docs/motion/CROSS-EDITS.md: npcwalk brings them to the seat's mark, and npcbody steps aside on `p.sitting`, `p.seat` or `p.nbOff`.
- **Not done:** a steady-head pass and extra shoulder counter-turn beyond the clip's own. The front-on film check of the men also remains.
