# fix-player-routes: done

This round covered Eli on foot on the route pages, the route people's feet, and the NPCs on Rivalry, Capricorn, Scorpio, Libra's Piazza, Leo's column and Virgo's hood. Every change is tagged `// motion-player:`. Nothing was moved: people, seats, marks, paths and props are where they were. Only timing, speed and poses changed.

## What changed

### Eli's walker: `routes/shared/walker.js` (new)

`eliWalk(p,h,o)` replaces the `walk(h)` that each page had copied. That old version ran at 1.5 or 3.6 m/s, turned at 9·h per frame, eased its speed at 12/s, and picked the walk clip at any speed.

- **Speed.** Real acceleration: 3.4 m/s² walking and 5 m/s² running. Braking is up to 7.5 m/s².
- **Stops.** He brakes to land on the next passing pose (phase .3 or .8). If that needs braking outside 2.5–12 m/s², the stride is stretched or shortened by at most 0.8–1.3× (`pfit`), so stops no longer glide or moonwalk.
- **Pace.**
  - Walking is 1.2 m/s, close to the clip's 1.01 m/s.
  - Running is 3.0 m/s. The run clip is really used: its weight is 0.9–1.0 while running, where it was 0.00 before. Walk and run blend on the same phase (`npcLegs`), so the two strides stay in step.
  - Libra keeps a brisk walk (Shift = 1.45 m/s, walk clip only), because it is in a dinner jacket.
- **Turning.**
  - The turn rate is capped and eased: 5.2 rad/s walking, 3.4 running, with 26 rad/s² acceleration.
  - Below 0.3 m/s, a turn of more than 0.6 rad is done standing first, as `npcLegs`' stepped turn.
  - Pushing back (more than 2 rad off his heading) brakes him before he turns, so there are no pin pivots.
  - The worst one-frame turn went from about 1.46 rad to the cap.
- **Walls.** A wall square in his path ahead makes him slow to stop short of it, on a passing pose. He used to hit it at full speed and stop in one frame. Where he can slide along the wall, he still does.
- **Camera smoothing.** `camK(k)` makes the walk camera's smoothing independent of frame rate. It is used on every page that has `walkCam`.
- **Story walks win.** While the story walks him (`p.go`), the walker leaves npcGo's speed alone and only resets its own stop state. fix-carentry found that it used to zero `p.vs` every frame, so Eli crawled 0.1 m in 8 s on Virgo. Virgo's step-loop skip (fix-carentry's) is still there and agrees with this. The legs always come from `npcLegs`, using the distance he actually moved.
- **Wired on:** Libra, Virgo, Aquarius, Leo, Rivalry, Capricorn and Scorpio. On each, `files.txt` lists `../shared/npcwalk ../shared/walker`. Leo's `eliClip` used two cross-faded phase clocks (the legs scissored); it is now `npcLegs`.

### Route people's feet: `routes/shared/npcwalk.js`

Foot locking had to go here rather than in `racekit/rider.js`. The cast JSON has no inverse-bind data, and rider.js is now r-feel's.

- **`npcPlant`, corners while moving.** During a turn, the body turns about the planted foot. The foot's position comes from the clip phase: the walk plants from phase 0 to .5, the run from 0 to .28.
- **`npcFoot`, standing step turns.** The pivot uses the real foot spot, blended between the wide stand stance and the walk's passing pose. 22 narrow-stance models are listed in `NPCW.narrow`. The pivot may now swing the body up to 0.2 m (it was held to 5 cm, which twisted the foot 13 cm across the floor). While a foot is lifted, the body drifts back over the spot the turn started on, at up to 15 cm/s, so a turn on a mark still ends on the mark. Without that drift a turn ended 5–12 cm off.
- **Rise before walking.** `npcGo` stands someone up before they walk away from a seat.

### NPCs

- **Rivalry, Capricorn, Scorpio.** `clips` uses `npcLegs` and `stepPerson` uses `npcGo` / `npcTurn` / `npcCoast`. The default speed is 0, meaning each model walks at its clip's own pace.
  - Overrides dropped: Conrad's 1.2, Scorpio Leo's 1.3, and Bianca and Scarlett's 1.45 (they now walk at 1.05).
  - Kept: Capricorn's `c.speed=1.5` in `toCars`.
- **Libra Piazza, the 35 pavement folk.** This is in `folkInView` in `routes/libra/world.js` (logged in CROSS-EDITS).
  - **Strollers** walk at 0.9–1.1 m/s (was 1.05–1.3). Their timing is stateless (`folkGo`): legs of 13–20 m, each a whole number of half strides, then a 2.5–6.5 s stop. They speed up from a standstill at 1.1 m/s² and slow into each stop at 1.6 m/s². Every stop lands on a passing step and blends to stand. Pairs share a schedule and keep step.
  - **Heading** follows the path's curve (±0.45 m), instead of jumping 13° at each of the 28 segments.
  - **Everyone else** (diners, fountain sitters, talkers, waiters, bench sitters) looks about with slow head turns, each on its own timing (`folkLook`). Talkers stay mostly toward their partner. Strollers look about while stopped. Diners can't idle any other way: the folk's `sit` clip is one frame.
  - **How the head turns work.** The f_* folk have no neck or nape joints. A `joints()` solver in rider.js finds them from the models' own moves. Checked against w_eli and l_bianca, it lands within 3 mm of castkit's values. I added it before the lead gave rider.js to r-feel, and it is now in HEAD (commit 81bb25f). It is logged in CROSS-EDITS for r-feel to keep or remove; without it the folk simply don't turn their heads.
- **Leo's column steps (audit-npc 11).** Leo now steps down one 17 cm riser per footfall. The drop comes just after the foot lands and is driven by his own leg phase. Before, his height slid down at a steady 0.55 m/s under a flat walk. If he stands still for more than a second, the old slide still applies, so he never hangs in the air. His position and the column are unchanged.
- **Virgo hood.**
  - **Sitting down (Vera)** is now two moves. First a step or two back and round to just in front of the seat; the walk clip steps by distance, backwards when she goes back. Then down: the hips go back the last 15 cm as the sit pose comes in.
  - **Standing up (Eli)** reverses it: up first, hips forward over his feet. Then he walks to his mark at his own pace (`npcGo`) and turns to face Vera. Before, he was carried 1.2 m in 1.1 s while rising, then snapped round about 180°.
  - The seat and the end mark are where they were.
- **Scorpio Bianca's stand-up and Rivalry's seat-to-walk** use the rise-before-walk in `npcGo`.

## Evidence

Shots are in `docs/motion/shots/player-routes/{before,after}/`: frames per page, `*.log` rows, and contact sheets `libra-{stop,reverse,front}.jpg`, `virgo-run.jpg`, `virgo-sit-sheet.jpg` and `virgo-up-sheet.jpg`. The tools are in `docs/motion/tools/player-routes/`:

- `film.mjs` drives a page through `action`, stepping 1/30 s at a time.
- `segs.py` reports per-segment speed, turn peak, run weight and foot slide (using feet.py).
- `before/*.js` holds the HEAD walk, clips and sit code, injected into the new build to film "before".
- `sim/eli.js` and `sim/run.sh` run the same walk offline.

### In-page films: total planted-foot slide per segment, before → after

The scenario is the same on every page: walk, stop, run, stop, reverse, stop, 90° turn, stop, walk towards the camera, stop.

| segment | Libra | Virgo | Scorpio | Capricorn | Leo | Aquarius |
|---|---|---|---|---|---|---|
| walk | .154 → .081 | .154 → .081 | .283 → .078 | .240 → .081 | .151 → .080 | .154 → .081 |
| stop | .260 → .102 | .260 → .099 | .235 → .107 | .252 → .099 | .283 → .114 | .250 → .102 |
| run | .203 → .081 | .503 → .091 | .377 → .095 | .410 → .091 | .308 → .365* | .599 → .177* |
| run stop | .354 → .100 | .095 → .123 | .408 → .179 | .418 → .123 | 0 → .051 | .008 → .123 |
| reverse | .634 → .216 | .438 → .209 | .732 → .212 | .821 → .209 | .668 → .248 | .437 → .214 |
| stop after reverse | .364 → .115 | .049 → .103 | .285 → .115 | .257 → .106 | .351 → .105 | .070 → .106 |
| 90° turn | .230 → .101 | .106 → .101 | .801 → .111 | .201 → .110 | .275 → .102 | .321 → .174 |
| towards camera | .381 → .093 | .257 → .093 | .467 → .093 | .295 → .092 | .978 → .395* | .114 → .098 |

- **Peaks.** The peak foot slide fell from 1.4–4.3 m/s to about 0.4–0.6 m/s on open ground. The peak turn rate fell from 18.5 rad/s to 8.6 rad/s (stepped).
- **Run clip weight while running:** 0.00 on every page before (Leo 0.80); 0.88–1.00 after.
- **\* Wall hits.** On Leo and Aquarius he ran into a wall in this scenario. Those films predate the wall braking. Offline, running into a wall now slides 0.30 m against the old 0.82 m and stops on a passing pose.
- **Libra's run** is the 1.45 m/s brisk walk, which is why its peak speed is low.
- **Virgo hood, by eye** (`virgo-sit-sheet.jpg`, `virgo-up-sheet.jpg`): Vera backs in and sits; Eli rises, walks round and faces her.
  - Eli's stand-up: 2.28 m of foot slide before, 0.68 m after.
  - Vera's sit-down: 0.87 m before and after. feet.py counts the stand→sit pose change as slide. On screen she now steps rather than glides.

### Offline sim (`sim/run.sh`): total slid, old → new

| scenario | old | new |
|---|---|---|
| walk 3 s, stop | 0.73 | ~0.35 |
| 90° turn while walking | 0.97 (peak 12.6 rad/s) | ~0.44 (5.2 rad/s) |
| reverse | 1.03 (25 rad/s) | ~0.66 (8.7 rad/s) |
| standing 180° then walk | 1.34 | ~0.34 |
| 90° tap | 0.67 | 0.18 |
| run, stop | 1.20 | 0.31 |
| walk → run → walk | 0.79 | 0.38 |
| run into a wall | 0.82 | 0.30 |

### NPC sim (`docs/motion/tools/npc-routes/sim/compare.sh`): wave 1 → now

| scenario | wave 1 | now | note |
|---|---|---|---|
| corner, Vera | 0.741 | 0.727 | |
| corner, Naomi | 0.656 | 0.497 | |
| corner, Odell | 0.898 | 0.738 | |
| standing 180° | 0.564 | 0.489 | |
| standing 70° | 0.388 | 0.403 | turns now end on the mark, within 1 cm, where they ended 5–12 cm off |
| facing away | 0.427 | 0.351 | |
| zig-zag | 0.760 | 0.647 | |

Peak slide is 0.77 m/s or less.

## Story waits changed

- **Rivalry getIn:** 25 s → 45 s. **Leo afterTalk:** 12 s → 24 s. Both are above.
- **Rivalry, the M6 man's exit walk (about 40 m).** He was hidden 22 s after setting off, mid-walk. He is now hidden when he arrives (`until(!m.go, 60 s)`).
- **Virgo `standUp`.** It now resolves only when Eli has reached his mark and turned (game-time timeout of 8 s). The story awaits it, so nothing is cut.
- **Virgo `sitDown`.** It is longer by the back-step (about 0.8 s for Vera). The story awaits it.

Story walks checked with `docs/motion/tools/npc-routes/watch.mjs`, which plays each page in real time and presses Enter every 3 s:

- **Virgo (`virgo-kerb`).** Vera's 6.66 m walk to the hood took 7.8 s, inside its 12 s wait. She sits, then the scene plays to the `ride` beat.
- **Capricorn (`capricorn-gate`) and Scorpio (`scorpio-orpheus`).** Both reach the player's on-foot beat (`walk gates`, `walk find`) and wait there for the keys. Their scripted walks wait on `!go` with long timeouts or none, so slower walks are waited out, not cut.
- **Leo and Rivalry, after r-cars fixed the door-cut crash.** Both repacked pages list `../shared/npcwalk ../shared/walker` and carry my code. I played each through with its beat triggered from the console (Leo `aria-talk`, Rivalry `terms`, then `leo-after` and `rivalry-after`) and timed every walk:
  - **Leo plaza → race:** every walk arrives inside its wait. Leo's 39.8 m run off the column took 13.8 s (wait 25 s); the car walks 2.4–8 s (25 s); the step to the door 1.3–1.4 s (3.5 s); Bianca's 28.4 m took 16.5 s (30 s).
  - **Leo after → Altair:** Leo's 17 m walk to Eli took 18.5 s against a 12 s wait, so the talk began with him still walking. **Raised to 24 s** (`afterTalk`). The others' walks into Altair took 4–17 s and arrived.
  - **Rivalry terms:** the walks to the cars after `terms` were cut by getIn's 25 s wait. Sebastian (36.6 m) stopped 11.3 m short, Charlie (33.4 m) 10.1 m short, Julian 0.7 m short. **Raised to 45 s** (getIn, line 77; logged). Eli's walk to the table is at most about 4 m in play, since the prompt needs him within 3.6 m, so about 5 s against its 8 s wait.
  - **Rivalry after (gates):** every walk arrives (the longest, Fitz's 35.4 m, took 35.7 s). The talk waits for the seven named people, the slowest at 22 s, inside its 45 s.
- **Leo's column descent, filmed by forcing it** (`leo-down.log`). Height by run phase: .62 → .45 at phase 0–.16, then .44 → .28 at phase .5–.65, then .26 → ground at the next footfall. The drops land on footfalls and he holds level between them; before, the height fell at a steady 0.55 m/s.
- **Libra's Piazza, checked in the page by number** (`libra-race`). 35 folk, 8 strollers, the schedule finite for all of them, the folk's nape solved, no errors.
- **Libra's Piazza by eye: not done.** My camera override didn't take on that page, so the stroll and head turns haven't been checked on screen. That is still to do.

## Tests

- `node systems/test.mjs`: all 36 passed.
- Seven pages rebuilt with their own commands: Libra, Virgo, Aquarius, Leo (+ squeeze), Rivalry (`--out` + squeeze), Capricorn (`--skip hall,forest,bark`) and Scorpio. I checked each built page for the new code, and fix-carentry's `motion-entry:` code is still in Libra, Virgo, Leo, Rivalry and Capricorn.
- The Going Home / gen.py rebuild rule was not needed. Keep Up and Going Home don't pack `npcwalk.js` or `walker.js`, and I didn't touch `routes/keep-up/*`.

## What's left

- **Pisces, Gemini, Aries.** Pisces and Gemini have only standing folk and no player walking, so nothing was changed. Aries is on hold (w3-city).
- **Real foot IK** (a pinned planted foot with the leg solved to it) would need rest joints for the cast in the JSON. The root-pivot locking above covers corners and standing turns. The settle from a stop into the stand stance (about 6 cm of width change over 0.3 s) still slides a little.
- **Piazza diners** only turn their heads. A seated idle clip for the f_* folk would need castkit.
- **Pages w3-coast and w3-mountain are reworking** (Rivalry, Aquarius, Capricorn). Re-check after their rebuilds that `../shared/npcwalk ../shared/walker` are still in `files.txt` and that `walk(h)` still calls `eliWalk`.

## Cancer, Taurus, Sagittarius, Regents (once fix-satday is done)

1. In each `files.txt`, add `../shared/npcwalk ../shared/walker` before `people` / `story`. The files are space-separated on some pages; keep their form.
2. In `story.js`, replace the body of `walk(h)` with:

   ```js
   const p=W.eli,a=action;if(!W.talking&&!p.go&&!p.auto)p.want='stand';
   return eliWalk(p,h,{f:(+a.gas||0)-(+a.brake||0),sd:(+a.right||0)-(+a.left||0),camA:W.camA,run:!!a.boost,hold:W.talking||W.busy})
   ```

   Add any page-specific hold to `hold` (a form or choice open, as Capricorn and Aquarius do).
3. In `walkCam`, replace the frame-step easing of `camA` / `camD` with `camK(k)` / `camK(k,1)`, where `k` is the old per-second rate. Libra shows the form: `camK(.97*(1+e.v*.6))` and `camK(2.14,1)`.
4. In `peopleStep`, in Eli's own branch (not walking by story, not riding), call `npcCoast(p,h)` before his clips. Make his clips `npcLegs(p,h,I,talk?'talk':'stand',8)` plus the stand and talk phase clocks.
5. In `people.js` `clips`, use `npcLegs(p,h,I,talk?'talk':p.want,p.slow?2.2:7)`. In `stepPerson`, use `npcGo` / `npcTurn` / `npcCoast` with `p.v=move`. Set the person default speed to 0 and drop per-person speed overrides unless the story needs one.
6. Cancer's `eliClip` (two phase clocks, lines 99–100) becomes `npcLegs`, as Leo's did.
7. Taurus `sitDown` / `standUp`: use Virgo's pattern (step back then sit; rise then `walkTo` the mark with `face`, resolving on arrival). Replace Taurus's `setInterval` approach (`taurus/story.js` 100–103) with `walkTo` + `until(!p.go)`. Sagittarius uses `taurus/people.js`, so it gets the same.
8. Regents has no player walking; only step 5 applies to its folk.
9. Rebuild each page. Film the walk scenario with `film.mjs` (copy `virgo.json`, setting the page's on-foot `W.ph` in `setup`). Run `watch.mjs` and raise any wait that now cuts off a walk: walks run about 20–25% slower than the old 1.3–1.5 m/s.
