# w3m-elimotion: road-page Eli moved by the school's Motion

## What was built

- **castkit/elimotion.py** (new, beside moves.py). It builds road Eli's per-bone table offline.
  - Road Eli is the 32-bone `walker()` model from race.py. That covers w_eli, v_eli, x_eli, w_eliopen, w_elinight and l_eli. All six share one skeleton and one Idle base pose (checked).
  - For each of the 32 bones, it takes the school joint that race.py's `merged()` attaches that bone to. It then chains three things: that joint's entry in the school Eli's follow table (moves.py's, from Eli_Day), the kit-to-rig axes, and the inverse of the road bone's base.
  - It packs the school's own clips: stroll, walk, brisk, jog, run, idle, talk, talk2. These come from opening/people/motion/motion.bin.
  - Output: **routes/shared/elimotion-data.js** (262 KB). Running it with `--check` passes: Motion's pose, put through the table, matches w_eli's own stand frame 0 to within 0.0008 (DQ units).
- **routes/shared/elimotion.js** (new). It runs one `Motion.actor` for Eli from his real position and heading each frame.
  - Each frame it writes Motion's pose into one spare frame appended to the model's own clip data, `I.clips.motion`. rider.js then draws that like any other clip.
  - It hooks in by wrapping `RIDER.stand` and the page's global `npcLegs` at load. Neither file is edited.
  - **motion.js is loaded unchanged.** rider.js is not touched.
  - **Hand-overs.** Motion's share eases 0→1 or 1→0 over 0.3 s (smoothstep), blended in DQ space against the page's own moves. Motion hands back to the page's clips when Eli is riding, sitting, mounting, driving, lifted, hidden, or in any story pose that isn't stand/walk/run/talk. When Motion comes back, he is set down afresh where he stands.
  - **Talking.** He keeps Motion's 'talk' base clip while he is still and talk outweighs stand.
  - **npcLegs.** While Motion drives Eli, the stride pivots and stepped standing turns that npcLegs makes are undone for him, so nothing slides him behind Motion's back.
  - `EMO.set(false)` restores the old road behaviour exactly. That is how the "before" runs were made.
- **routes/shared/walker.js** (now mine). `eliWalk` hands off to `eliWalkM`, which copies the school's walker (courtyard/game.js, opening/wing/wing.js, people/steer.js):
  - Walk 1.35 m/s, run 4.0 m/s.
  - Speed eases toward the stick at 6.5/s walking, 4.5/s running and 9/s stopping.
  - Heading chases his velocity at 11/s once he is above 0.25 m/s. Standing, he turns toward the stick at 8/s.
  - Collisions still go through the page's own `free()`. Story holds, `o.sp` and Libra's walk-only are kept. The old walker is still there for when EMO is off.
- **Wired** through files.txt on Libra, Virgo, Aquarius, Leo, Rivalry, Capricorn and Scorpio: `../../opening/people/motion/motion ../shared/elimotion-data ../shared/elimotion` after `../shared/walker`.
  - It adds about 0.3 MB per page and one actor (42 bones).
  - Init waits for a microtask, because pack.py puts rider.js after the route files.
- **Walk camera** (lead's extra task, CROSS-EDITS line 274). `walkCam`'s pull-in now goes through `camEase()` in walker.js on all seven pages, with a one-line call in each story.js.
  - It eases in at 16/s instead of jumping.
  - A blocker across the line pulls the eye in ahead of it: thick ones at once, thin ones (under 0.9 m, such as posts) only as the eye nears them.
  - Hard limit: the eye is stepped in 5 cm at a time until the page's own `open`/`camOK` test passes, so it never ends up inside a wall, car or person.

## Evidence (Leo, `#alone&m=saturday&s=leo-plaza`, keys from roam-leo.json, 45 s, mixed 60/144/30 Hz frame timing with spikes)

Tools are in docs/motion/tools/eli-motion/: `roam2.mjs` (roam.mjs plus Motion's feet), `elicheck.py`, `sim2.cjs`, `before.js`, `batch.sh`, `film.py`, `school.mjs`. Logs are in docs/motion/shots/eli-motion/roam/.

| | before (road clips) | after (Motion) |
|---|---|---|
| roamcheck flags | skate 49, pos 28, turnacc 25, cam 405, pop 4 | skate 0, pos 19, turnacc 24, cam 397, turn 26, pop 12 |
| legs vs speed ("skate": legs not matching ground speed) | 49 frames | 0, because Motion takes his feet from where he actually goes |
| planted shoe slide | not measurable (no plant) | L 0.008 m, R 0.103 m over 45 s (one 180° turn on the spot, see below) |
| shoes below the ground (−1 cm) | – | 0 frames; lowest ball +2.6 cm |
| camera coming in > 0.25 m in one frame | 3 | 0 (largest 0.16 m) |
| same keys twice | – | place 3e-14 m, heading 9e-15 rad, feet 2.8 mm (Motion's float noise) |

- **The new roamcheck flags are expected.** The 'pop' flags in the after run are roamcheck reading the page's weights (stand 1→0.85, walk 0→0.15) on the first frame of a walk. Those weights now only feed the fallback; Motion's share stays at 1 (0 share steps). 'turn' is the school's heading chase (up to 11.8 rad/s while turning onto a new course from a standstill), the same as at the school.
- **The one slide.** The 10 cm is a brake-from-standing about-face (f1135–1136): the planted foot pivots while he turns 180° at the school's rate.
- **Offline (sim2.cjs)**, same keys, Motion running through the real walker and the elimotion chain:
  - Determinism: two 60 Hz runs are identical.
  - Ending place: 60, 144, 30 Hz and mixed timing end within 14 cm of each other. The physics step is 1/120 s, so lap times differ by frame rate only as much as the school's do.
  - Speeds: walking reaches 90 % of 1.35 m/s in 0.35 s and running reaches 90 % of 4.0 m/s in 0.50 s, at every frame rate.
- **From the front** (leo-front-after, sheet docs/motion/shots/eli-motion/leo-front-sheet.jpg, crops leo-front-crop.jpg): he looks grounded and masculine.
  - Level shoulders, no hip sway, feet straight under the hips.
  - Arms hang at his sides with a small swing; they are not out from his body as in Motion's rest pose.
  - Heel strike and push-off are visible. Both feet stay on the asphalt at every frame.

## Turn lean fix (second round, after the user's "why does he pivot on an angle when he turns")

**Cause: Motion's turn lean tilts him OUT of the turn.**
- motion.js line 109 computes `R = atan2(v*om, 9.8)*.75` (at most 0.24 rad) and applies it as `qax(0,1,0,roll)`. Model +x is his left and +om is a right turn, so a right turn rolls his head to the left of his pelvis: away from the centre, like a motorbike leaning the wrong way.
- The feet are then IK'd back to the ground under the tilted body, so the legs splay and he seems to hang off one foot.
- **Why the road looked much worse than the school.** The road's walk camera turns with him, so the held keys walk him round tighter circles (about 1.9 rad/s against 1.3 at the school). The tilt reached 11–18°, against 7–8° at the school.
- **Ruled out:**
  - Heading units and sign: compass in both places, checked.
  - The 32-bone table: it carries the pose rigidly. The arm offset does not leak into the spine; offline the tilt is the same with no table at all.
  - Ground: the plaza is flat.
  - The camera: the fixed side camera shows the same tilt.

**Fix (route side only; motion.js and the school untouched).** `lean()` in routes/shared/elimotion.js:
- Before each update it works out the roll Motion is about to ease toward, then sets the actor's roll so that after Motion's own ease the roll is the route's.
- The route's roll goes into the turn. It is nothing at a walk and builds only at running speed (smoothstep 1.8–4.0 m/s), to at most 0.10 rad (6°), eased at the same 6/s.
- Forward and back pitch (speeding up, braking) is the school's, unchanged.

**Measurements** (docs/motion/tools/eli-motion/lean.cjs, output in docs/motion/shots/eli-motion/lean.txt; turntilt.py on the browser logs). Body side tilt, head against pelvis:

| case | v1 | now |
|---|---|---|
| walking circle, road camera rate (1.9 rad/s) | 12.0° out | 1.0° out / 0.2° in (stride sway) |
| walking 45 / 90 / 180° turn | 8.3 / 12.6 / 12.5° out | ≤ 1.0° |
| running 45 / 90 / 180° turn | 13.9 / 15.0 / 14.6° out | 5.1 / 4.8 / 3.4° in |
| running circle r = 2.5 m | 15.3° out | 5.9° in |
| Leo roam in the browser, turning frames (chase camera) | mean 7.4° out, worst 16.2° | mean 0.2°, worst 3.3° out / 4.2° in |
| same, fixed side camera | worst 13.8° out | worst 3.1° out / 4.5° in |
| school (Opening, same keys), for reference | worst 15.7° out, p95 14.1° | (school unchanged) |

- **Pelvis over the feet.** Running turns now keep the pelvis 0.12–0.16 m off the feet's middle sideways, against 0.16–0.22 m before.
- **Still holds after the fix:**
  - Same keys twice (leo-after vs leo-after2): place 3e-14 m.
  - Planted slide over 45 s: L 0.014 m, R 0.006 m.
  - 0 frames with a shoe below the ground.
  - 0 share steps.

**The school's Motion leans out the same way.** I left it alone (motion.js is not mine) and logged it for the motion.js owner in docs/motion/CROSS-EDITS.md.

**ACT (people/acting.js) and Motion together.**
- ACT.stand looks up `RIDER.stand` each time it draws, and elimotion replaces that property, so they compose in any load order.
- Eli gets Motion's pose, with ACT's head layers (nods, glances) and arm layers (gestures, the hand-to-handle reach, hands planted) on top. rider.js applies those after the clip blend.
- ACT's root tilt (weight shift, speaker's lean) is faded out by Motion's share (`upright()`). Motion's idle and talk clips already shift his weight, so otherwise it would be applied twice. When the page's clips take over (a seat, a car), ACT's tilt comes back with them.
- NPCs are untouched.

**No hip movement** (the user: the earlier hips looked "runway-ish"). On the route pages Eli gets no hip sway beyond the school's own walk clip:
- Motion's disabled sway (motion.js line 146) stays off.
- The actor is made with no `style`, so there is no chest or hip roll in time with the steps.
- ACT's weight shift is faded out under Motion (above).
- What is left is the clip itself, the same at the school (docs/motion/tools/eli-motion/hips.cjs, output in docs/motion/shots/eli-motion/hips.txt). Walking 1.35 m/s, the pelvis travels 4.0 cm side to side, with 3.9° hip drop and 11.7° hip yaw, peak to peak. Running 4 m/s: 2.9 cm, 5.3° and 14.3°. That is less hip drop than ordinary male walking, and there are no crossover steps.

**Seating hand-over** (w3m-seating owns the sit-downs). The hook is written up in docs/motion/CROSS-EDITS.md: Motion lets go on `p.sitting` (or any non-locomotion weight in p.w) over 0.3 s and re-places itself when he stands.

**Leo's page size.** The 51.3 MB build (18:29) was packed without `routes/leo/squeeze.py`: the rig and car mesh blobs went in un-gzipped, which accounts for 8.5 MB. The Motion data is 0.26 MB. I re-ran pack + squeeze: 42.1 MB. Logged for the full rebuild.

## Films (docs/motion/shots/showcase/)

Every film is real-time 30 fps, 27.5 s, the same keys (film-leo.json), H.264 yuv420p, 640x360 each half.

- **w3-eli-leo.mp4**: left v1 (Motion with its outward lean), right now (upright, steps round), with the game's own chase camera.
- **w3-eli-leo-side.mp4**: the same two from a fixed camera 8 m to his side.
- **w3-eli-school.mp4**: left the school (the Opening's courtyard, Motion through `scene.sim`), right road Eli now.
- **Older versions, kept:**
  - w3-eli-leo-v1.mp4: the road's own clips vs v1.
  - w3-eli-school-v1.mp4: school vs v1.
- **School side film: not included.** A fixed-camera school run, school-side, was shot, but the free camera's place left him too small to read, so it is not in a film.

## The school is unchanged

- Nothing the school runs was edited:
  - opening/people/motion/motion.js and its data are untouched.
  - None of my files are packed in the Opening (`grep emoInit|camEase|eliWalkM|ELIMD` finds 0 in opening/The-13th-Sign-Opening.html).
  - Any people/steer.js changes in git diff are other agents'. I did not touch it.
- **School runs** (school.mjs, on a copy of the current Opening: docs/motion/shots/build/eli-school.html; logs school-a/b.log):
  - Same keys, 1/30 s steps. Two runs agree to 8e-13 m in place and 3 mm in feet.
  - Planted slide: L 0.016 m, R 0.014 m. Runs up to 4.0 m/s.
  - Body pops above 30 m/s²: 46 in 27.5 s. That is about the same rate as road Eli now (101 in 45 s): the start-off jerks are Motion's own.
- **No "before" school film.** No school file changed, so there is no different "before" to film. The proof is that the Opening contains none of the new code, plus the two matching runs above.

## racekit/main.js frame snap (previous agent's change)

- **The usual pilots cannot see the snap.** virgo-pilot.cjs, road-story.test.cjs --drive and Libra's LIBRA10.sim call `raceStep(r,1/120)` directly and never run main.js's frame loop, so the snap cannot change their results.
- **Real A/B through main.js's accumulator.** docs/motion/tools/eli-motion/snap-pilot.cjs runs the pilot through it at 60 Hz with ±1.5 ms jitter. SNAP off / on:
  - Leo: 163.16 / 163.17 s.
  - Virgo: 180.89 / 180.90 s.
  - Capricorn: 152.13 / 152.03 s.
  - Scorpio: 98.55 / 98.53 s.
  - Aquarius: 84.51 / 84.50 s.
  - Rivalry: 103.98 lose / 103.17 win. Rivalry is chaotic either way: across jitter seeds it runs 101.6–104.2 s with the snap off and 102.5–105.1 s with it on, win or lose. With the snap on, ±1.0 and ±1.2 ms jitter give identical results (the snap's purpose).
- **Standard pilots now** (docs/motion/shots/eli-motion/pilots/now-*.txt), all wins unless noted:
  - Leo: 163.19 and 167.64.
  - Libra: hill 71.87 and 72.58; harbor 75.68 and 76.4.
  - Virgo: 181.01; at 1.2 it loses at 181.75.
  - Capricorn: 152.31 and 156.65.
  - Rivalry at 1.05: loses at 104.12.
  - Drive test: "home 7276 m 166.8 s won".
- The old cars-fx/after-*.txt files are from before other agents' route changes (Aries 4235 m then, 4726 m now), so they are not a like-for-like baseline. That is why the A/B above was run instead.
- Logged in docs/polish/CROSS-EDITS.md.

## Builds and repacks

- **Repacked in place** (lead's permission, tracked --out names): Leo, Libra, Virgo, Capricorn (`--skip hall,forest,bark`) and Scorpio. After the lean fix, Leo (with squeeze.py), Libra, Virgo and Scorpio were packed again. Capricorn's 18:46 build by another agent already has the fix.
- **Repack needed** (logged in docs/polish/CROSS-EDITS.md):
  - Aquarius (w3-coast) and Rivalry (w3-coast / w4-boatyards). Their verification copies in docs/motion/shots/build/ (eli-aquarius.html, eli-rivalry.html) are from before the lean fix.
  - Any page that packs routes/shared/walker.js picks up the school walker and camEase on its next repack. The lead's full rebuild covers that.

## What's left

- **Hand-overs were not filmed on a page.** Sitting, car get-in/out and story poses are covered by the 0.3 s share ease (0 share steps in the roam). Pages run them only inside story beats, so no browser slots were left to film them.
- **Leo's column-step drop** is still timed by the rider walk phase. Motion is given flat ground; no ground/stairs function is passed to Motion yet. Steps and kerbs are where the next work is.
- **NPC story walks** (npcwalk.js) still use their own pace. That is w3m-routes-npc's area.
- **Motion's start-off.** The first step from standing shows a pelvis jerk of 35–50 m/s², from Motion's own start-off (the school has it too). Body pops above 30 m/s²: 101 frames over 45 s, mostly at starts and stops.
- **Only Leo was roamed and filmed in the browser.** Virgo, Libra, Capricorn, Scorpio, Aquarius and Rivalry have the same code and data, and roam2.mjs / batch.sh run them with `bash docs/polish/tools/slot.sh bash docs/motion/tools/eli-motion/batch.sh <page> <hash> <name> mix mix2 bmix film bfilm front`.

## Libra (third round)

- **Libra's Eli never got Motion.** elimotion's init asked for `RIDER.on`, but that is only true when the cast has a driver with joints (rider.js line 242). Libra's cast has walkers only, so it was false there and Eli stayed on the old clips. Init now asks for `RIDER.stand` and `RIDER.who` instead. Libra is repacked to its tracked name.
- **Libra roam** (`#alone&m=saturday&s=libra-steps`, roam-libra.json, 45 s, mixed frame timing; logs libra-after/after2.log):
  - Motion has him on all 3028 frames, model x_eli, walk-only at up to 1.45 m/s.
  - Planted slide: L 0.007 m, R 0.008 m. 0 frames with a shoe below the ground. 0 share steps.
  - Turn tilt: worst 3.8° out of the turn.
- **Two Libra findings, left for others.**
  - **Same keys, two runs:** 7 cm apart after 45 s. They part at frame 111 by 1e-6 m. Leo's runs agree to 3e-14 m with the same tools and the same Eli code, so something Libra-specific moves him slightly differently each run: its people or folk, or something on a real-time clock.
  - **Camera:** it comes in by up to 1.4 m in one frame 18 times. This is camEase's hard limit (the eye is never left inside a wall) catching blockers that appear close as he turns on the steps. The eased pull-in at 16/s cannot get there first. The old instant pull-in jumped at the same places.
- Motion.LEAN_IN (motion.js now leans into turns itself) skips my `lean()`. The new motion-blur hook at the top of eliWalk is left in place.

## Walk camera: no more snaps (fourth round)

- **Cause.** camEase looked only along the camera's bearing as it was that frame. When he turned, each page's walkCam swung that bearing after him (up to 4 rad/s at an about-face), and the wall arrived on the line with the eye already in it. The hard limit then brought the eye in at once: 1.4 m on Libra's steps, 2.8 m at Virgo's kerb. On top of that, the pages' turn clock was stale after a stand (a 0.1 s step at once).
- **Fix** (routes/shared/walker.js `camEase`; all seven pages share it):
  - **It probes ahead.** It checks 5 bearings: now, ±0.2 rad, and 0.4 and 0.8 of the way to the bearing he faces. The nearest block on any of them sets the target.
  - **Capped pull-in:** at most 0.22 m a frame and 9 m/s.
  - **The camera's turn is held** to 3 rad/s, and to 1.6 rad/s while the eye is still coming in. camEase turns the page's `d` and `W.camA`.
  - **Thin blocks:** less than 0.9 m of the line around the eye, such as posts and planters inside the pages' 0.3 m margins. The eye may pass them on its way in front.
  - **Thick blocks** still bring the eye in at once, as the last resort, so it never stands in a wall. These are counted in `W.camSnaps`.
  - **Placements:** when he is placed (more than 1.5 m in a frame), the camera starts where it should be.
  - **Stale step:** the pages' turn clock is stamped every frame.
- **Roams**, same keys (docs/motion/shots/eli-motion/camjumps.txt):

  | page | frames in > 0.25 m, before → after | largest step in | eye moves > 0.3 m in a frame |
  |---|---|---|---|
  | Libra steps (45 s) | 18 → 0 | 1.44 → 0.22 m | 19 → 0 |
  | Virgo kerb (45 s) | 13 → 0 | 2.80 → 0.22 m | 17 → 1 (0.32 m) |
  | Leo plaza (45 s) | 0 → 0 | 0.16 → 0.22 m | 79 → 2 (0.31 m) |
  | Libra steps film (27.5 s, 1/30 s) | 16 → 1 (0.27 m, the last resort) | 1.81 → 0.27 m | 50 → 1 |

- **Side effect: the path changes.** The keys steer against the camera, so with the turn held, the same keys take a slightly different path. After an about-face the camera may show his front for a moment before it comes round behind him.
- **Film:** docs/motion/shots/showcase/w3-cam-libra.mp4 (before | after, Libra steps).
- **Repacked:** Leo (with squeeze), Libra, Virgo, Scorpio, Capricorn. Aquarius and Rivalry still need a repack.
