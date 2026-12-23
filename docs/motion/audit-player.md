# Audit: Eli on foot (motion-player), 23 Dec 2026

Audit only, no game files changed. Scope was cut back by the lead halfway through (player on-foot fixes wait for the other session's fix-clipping agent), so this covers the 9 worst findings rather than every page.

**How it was measured.** Each page's own `requestAnimationFrame` loop is caught and stepped by hand at exactly 1/30 s. Eli is driven through the page's own input (`scene.sim` on the Motion pages, `action` on route pages). Every frame records his position, heading, speed and clip weights, plus the world positions of his feet (`actor.joint('ball_l')` …) on the Motion pages. `analyze.mjs` turns that into slip (how fast a planted foot moves), turn rates and pelvis bob. The tools are in `docs/motion/tools/player/` (`lib.mjs`, `motion-run.mjs`, `route-run.mjs`, `analyze.mjs`, `sheet.py`, `crop.py`, scenarios `yard1.json`, `hall1.json`, `tau1.json`, `tau2.json`). Run them through `slot.sh`. Each run's records are in `docs/motion/shots/player/<run>/rec.json` or `<run>.log`, and its contact sheets are in `docs/motion/shots/player/`. I deleted the raw frames to keep the folder small; rerun the scenario to get them back.

**Short version.** There are two separate systems:

- **The Motion engine** (`opening/people/motion/motion.js`, driving Eli on the Opening, Altair One, Siberia, Beaumont, Elysium and the Observatory) is good. Planted feet hold to within 0.02–0.04 m/s (median slip), starts and stops shift his weight, stairs are timed to the treads, the crouch walk is clean, and from the front the gait is grounded and masculine. The problems there come from the **controllers that feed it**, the same ten copied lines of steering code.
- **The route-page walker** (every road page with an on-foot part) has no foot IK and picks its clips crudely. Most of the visible movement bugs are there.

---

## Ranked findings

### 1. Route pages: Shift-run plays the walk clip at 2–3.5× speed (8 pages)
- **Seen:** `shots/player/tau1.log` (Taurus vineyard). While running at 3.5 m/s the weights are `{"walk":1}`, `run` is 0, and the walk phase moves 0.32 cycles in 3 frames: a 3.2 Hz cadence against the clip's own 0.92 Hz (about 390 steps a minute). He power-walks like a wind-up toy instead of running.
- **Pages:** Taurus, Sagittarius (it uses `taurus/people.js`), Aquarius (garage), Capricorn, Rivalry (cove, gates), Libra (on foot; run there is 2.1 m/s, so ×2), Virgo, Scorpio. Cancer and Leo are the exception: their own `eliClip` does switch to `run`.
- **Cause:** the clip pickers choose `run` only for a scripted walker: `p.go&&p.go.run?'run':'walk'`. The player's `walk(h)` always sets `p.go=null`, so the player never gets `run`.
  `routes/scorpio/story.js:42`, `routes/aquarius/people.js:42`, `routes/capricorn/people.js:38`, `routes/libra/people.js:39`, `routes/rivalry/people.js:35`, `routes/taurus/people.js:45-58` (clipOf/clips), `routes/virgo/people.js:34`.
- **Fix:** in each `clipOf`/`clips`, use `(p.go&&p.go.run)||(p.player&&p.v>2.4)?'run':'walk'`. Eli is created with `{player:1}`. Better still, use a shared helper (see group A).
- **Owners:** taurus/sagittarius → fix-satday; aquarius → fix-aquarius; capricorn/rivalry → fix-sunday; libra → fix-libra; scorpio/virgo → fix-night.

### 2. Route pages: starts glide, stops moonwalk and then freeze mid-stride (10 pages)
- **Seen:** `tau1.log`, segments `walk` and `stop`.
  - **Start:** his position moves at the full 1.5 m/s from the first frame, while the walk weight is still 0.47 at frame 2 and 0.74 at frame 5. The body slides over idle legs for about 0.2 s.
  - **Stop:** his position freezes on frame 0. The walk phase then runs on for 0.11 of a cycle (feet scrub about 12 cm in place), stops advancing once `v<.25`, and the frozen mid-stride walk pose fades into `stand` over about 0.4 s.
- **Cause:** `walk(h)` moves him at `st=sp*h` with no acceleration. `p.v` is only an eased copy used by the animation. Phase advances only `if(p.v>.25)`, and walk and stand are cross-faded by weight alone. `routes/<r>/story.js` `walk(h)`: aquarius:105, cancer:91, capricorn:75, leo:64, libra:96, rivalry:320, sagittarius:88, scorpio:299, taurus:74, virgo:319. The phase gate is in each `clips()`/`eliClip` (e.g. `routes/taurus/people.js:58`, `routes/cancer/story.js:100`).
- **Fix:**
  - Move him by an eased speed: `p.sp=ease(p.sp||0,n?sp*k:0,n?7:10,h); st=p.sp*h`.
  - While the walk or run weight is above 0.05, keep advancing the phase at `max(p.v,.6)/stride`.
  - On a stop, finish the stride to the next foot contact (phase 0 or 0.5) before the weight drops. Fade to stand over about 0.25 s, starting at that contact.
- **Owners:** as in finding 1, plus cancer → fix-satday, leo → fix-night.

### 3. Turning snaps on every Motion page (the same lines in 10 copies)
- **Seen:** `shots/player/yard1-turn180-crop.jpg` and `yard1/rec.json` (Opening, quad).
  - Reversing from a standstill turns him 180° in about 4 frames (0.13 s). Peak rate is 20 rad/s: 55° on the first frame, then 38°. His shoes turn with his hips, so he spins on a pin.
  - In North Hall (`hall1`, segment `up`), the copy that does have a pivot still peaks at 10–17 rad/s once he starts moving.
  - A 90° turn while walking is fine (5.3 rad/s).
- **Cause:** `if(p.v>.25)p.h+=angd(atan2(p.vx,p.vy),p.h)*ease(11,dt)` has no rate limit. Velocity eases toward the new direction and passes through zero, so its direction flips at once and the heading chases it at 31 % per frame. Only `dorm/dorm.js` has the standstill pivot (`piv`) and the 5.5 rad/s clamp, and only in the slow branch.
  Copies: `courtyard/game.js:40-41`, `room/dorm.js:575-576`, `classroom/classroom.js:624-625`, `dorm/dorm.js:589-594`, `altair/altair.js:998-1000`, `altair-street/street.js:609-611`, `siberia/siberia.js:439-441`, `beaumont/beaumont.js:838-842`, `elysium/elysium.js:210-214`, `observatory/observatory.js:207-211` (also the unplayed `beaumont-street/street.js:586-588`).
- **Fix:** write it once in shared code (group B):
  1. Clamp the heading step in both branches: walking about 7 rad/s, standing about 5 rad/s.
  2. Port dorm.js's `piv` (from a standstill he turns before stepping off) into every copy.
  3. While moving, scale `top` by `(1+cos(diff))/2` when the wanted direction is more than 120° off. He then brakes, plants and turns instead of the velocity passing through zero.
  4. Later: Motion has unused `turnleft`, `turnright` and `turnround` clips (and `start`, `stop`, `startrun`, `stoprun`) in `opening/people/motion/motion.json`. Use `turnround` as a full-body layer for standstill turns over about 120°.
- **Owners:** courtyard/room/classroom/dorm and `opening/**` → fix-school; altair*/siberia → fix-night; elysium/observatory → fix-sunday; beaumont → fix-libra. A shared helper would sit in `opening/people/` (fix-school owns that path; fix-clipping owns "castkit walking code", so check with both).

### 4. Route pages: sit down and stand up teleport him 0.55–0.8 m (Taurus, Aquarius; same helpers in Scorpio, Virgo)
- **Seen:** `shots/player/tau2-sit.jpg` and `tau2.log`. `sitDown` puts him on the seat point in one frame (0.82 m in the test) with `sitdown` weight 1 at once. `standUp` holds him at the seat through the clip, then on frame 32 he jumps 0.55 m forward (`pos -29.32 → -28.77`). Frames 034→035 show the jump.
- **In play:**
  - **Taurus:** the approach loop slides him standing straight into the chair's seat point, with a 30 ms wall-clock `setInterval` (`routes/taurus/story.js:100-103`).
  - **Aquarius:** he walks to 0.6 m in front, then teleports 0.6 m back into the seat (`routes/aquarius/story.js:154`).
- **Cause:** `routes/taurus/people.js:79-80`, `routes/aquarius/people.js:68-69` (`sitDown` sets s,x,a at once; `p.once` forces weights `p.w[k]=on` with no blend; `standUp` moves him 0.5–0.55 m in its `then`). Also `routes/scorpio/story.js` and `routes/virgo/story.js` (own copies).
- **Fix:**
  - **sitDown:** keep him where he is and ease s, x and a to the seat over the first 35 % of the clip (smoothstep). Walk him to 0.55 m in front of the seat first, with `walkTo`, not the interval lerp.
  - **standUp:** ease the 0.55 m forward over the last 40 % of the clip instead of jumping in `then`.
  - **Weights:** give `p.once` a 0.15 s fade in and out instead of `p.w[k]=on`.
- **Owners:** taurus → fix-satday; aquarius → fix-aquarius; scorpio/virgo → fix-night.

### 5. Route pages: the walk runs 1.5× too fast for the clip, and turning pivots on a pin
- **Cadence (code and numbers):**
  - Eli's castkit walk covers 1.097 m in 1.083 s, so its natural speed is about 1.0 m/s (`racekit/media/cast/w_eli.json`, measured by `castkit/race.py:505-507`). Route pages move him at 1.5 m/s, so the clip plays at ×1.48: about 164 steps a minute, a hurried, bouncy walk that breaks the "grounded, masculine" rule.
  - Cancer and Leo's run is the Jog clip at 3.6 m/s, also ×1.48.
  - The Motion pages walk at 1.35 m/s with matched stride, so Eli changes pace between pages.
- **Turn:** `tau1.log` (segment `turn`): heading goes 2.83 → 4.29 rad in one frame, then about 0.3 rad a frame. Speed is cut to zero by `clamp(cos(diff)*1.3,0,1)`, so he spins in the `stand` clip with his shoes turning under him.
- **Cause:** the `sp=run?3.6:1.5` line and the turn line `p.a+=wrap(dir-p.a)*min(1,h*9)` in every `walk(h)` listed under finding 2. Scorpio runs at 3.4 and Libra at 2.1.
- **Fix:**
  - **Speeds:** walk 1.25 m/s, run 3.2 m/s. That brings cadence to ×1.23 and narrows the gap with the Motion pages.
  - **Turning:** clamp the turn rate at about 6 rad/s. While turning faster than about 1.5 rad/s at low speed, blend in a little `walk` (weight about 0.35) and advance its phase with the turn rate, so he steps round. dorm.js's old `c.tr` did this.
  - **Long term:** drive route Eli with Motion through `EliActor`, as the night pages do. The new cast's bodies already carry `follow` bones for it. That would remove findings 1, 2, 5 and 6 together.

### 6. Cancer and Leo: walk↔run blend mixes two unrelated phases
- **Cause:** `eliClip` keeps separate `p.ph.walk` and `p.ph.run` clocks (`routes/cancer/story.js:99-100`, `routes/leo/story.js:381`) and cross-fades at 8/s. Halfway through the blend the legs come from two different points in the stride, so they scissor. I didn't film this; it follows from the code.
- **Fix:** keep one normalised phase, advanced by `v/mix(stride,runstride,wr)`, and sample both clips at it. If the Walk and Jog clips don't put the left foot down at the same point, line them up with a per-clip offset in `castkit/race.py`.
- **Owners:** fix-satday (cancer), fix-night (leo); castkit → fix-clipping.

### 7. Stairs off the North Hall have no speed cap (code; not filmed)
- **What works:** the hall stairs are good. Going down holds 0.95 m/s, feet hold (`hall1`, segment `down`: slip median 0.00, p90 0.02–0.04 m/s), and the pelvis bobs about 4 cm per step.
- **What doesn't:** the cap (`ENV.stairCap`, `opening/people/people.js:37`) is patched into the `hall` scene only (`opening/people/people.py:109`). Motion's own note says that above `STAIRS` (1.35 up, 1.1 down) "a heel can miss its tread". These copies let him run at 4 m/s on steps and slow nothing (no `p.st` term): Elysium (curved stair, `elysium-stairs`), Beaumont (`libra-landing` stair), Observatory steps, Siberia stairs, the quad and car-park steps in `courtyard/game.js`, Room 207 or office if any.
- **Fix:** export one `stairCap(p,floorZ,dt)` (People already has it; add the same to `EliActor` in `opening/people/actor.js`) and call it after the velocity update in each copy from finding 3, as part of group B.
- **Owners:** as in finding 3.

### 8. Route on-foot camera depends on the frame rate
- **Cause:** `walkCam` eases with fixed amounts per frame, not per second: `W.camA+=wrap(e.a-W.camA)*min(1,.016*(1+e.v*.6))`, `W.camD+(D-W.camD)*.035`, `W.blend+.012`. In `routes/{aquarius:370,cancer:460,capricorn:351,leo:412,libra:173,rivalry:360,sagittarius:329,taurus:313,virgo:369}/story.js` (and the matching `camD` lines).
- **Effect:** on a 120 Hz display the follow is twice as fast and the hand-over blend twice as short as at 60 Hz. While walking, the swing behind Eli reads as twitchy on fast screens and laggy on slow ones.
- **Fix:** keep `h` in `W.dt` from the update and use `1-exp(-k*W.dt)` with k = 0.97·(1+0.6v), 2.14 and 0.72/s respectively. These give the same feel at 60 fps.

### 9. Smaller Motion-page items
- **First step drags.** On a start (walk and run), the lead foot slides 3–5 cm along the floor before it lifts: ball at ground height moving 1–1.5 m/s for one frame. See `yard1/rec.json`, segment `start` frame 2, `runstart` frame 1. In `motion.js:76`, setting the phase when `still&&go>0` (`this.ph=om>0?.14:.64`) lands just before toe-off. Try about 0.05 later. File: `opening/people/motion/motion.js` (fix-school path).
- **Rushed sit and stand.** On the bed in Room 207 he sits at `rate:1.55` and stands at `rate:1.75` (`opening/people/people.js:46`). Try 1.15 and 1.3.
- **Door glide (suspected, not filmed).** `People.door` (`opening/people/people.js:67-76`) moves him up to 0.75 m in 0.32 s to the knob while a full-body door clip plays. Motion sees about 2.3 m/s of travel, and planted feet past their 0.30 m limit get lifted, so expect a skate or pop. Fix: start the clip 0.15 s later and spread the glide over 0.5 s, or walk him to the stand point with `sim.to` first. Owner: fix-school.
- **A/D walks in circles.** The camera turns after his heading whenever there is input (`camYaw+=angd(p.h,camYaw)*ease(1.6,dt)…` in every copy from finding 3), so holding a side key walks him round in a circle. That's common in third-person games. Optional: pause the follow while the input is mostly sideways.
- **Checked and fine:**
  - Front-view gait on the quad (`yard1-front-crop.jpg`): feet under the hips, little sway, no strut.
  - Crouch walk in North Hall (`hall1-crouch.jpg`): slip p90 0.02 m/s.
  - Run on flat ground: planted feet hold at 4 m/s.
  - No T-poses, jitter or clip pops seen on Motion pages.

---

## Fixes that can be made once

- **A. Route walker kit:** one shared file, e.g. `routes/shared/walker.js` (new, so no owner yet). It would hold the player's `walk(h)` (eased speed, turn-rate clamp, step-in-place) and one `locoClips(p,h,I)` (clip by speed for the player, a single shared phase, finishing the stride on a stop, blended `once` clips, gliding `sitDown`/`standUp`). Each road's `files.txt` would add it, and its own `walk` and `clips` would become one-line calls. That covers findings 1, 2, 4, 5 and 6 on 10 pages. The cross-edits fall in pages owned by fix-satday, fix-sunday, fix-night, fix-aquarius and fix-libra.
- **B. Motion-page steering:** one shared `steer(p,{want,m,run,dt,floor})` next to `opening/people/actor.js` / `people.js`, with velocity easing, `piv`, heading clamp, braking on reversal and `stairCap`. The 10 controller copies from finding 3 each call it (findings 3 and 7). Build-time patches like `people.py:109` can insert it without hand edits in every page. Note: `opening/**` belongs to fix-school by path, while fix-clipping owns `opening/shell.js` and castkit walking code, and is the agent the lead asked us to wait for.

## Engines map

| Page (steps) | Locomotion code (moves him) | Animation system |
|---|---|---|
| Opening: classroom | `classroom/classroom.js:616-625` (via `opening/adapt2.py`) | Motion: `opening/people/people.js` (`People.step`, desk sit) |
| Opening: North Hall, lobby, back stair, library wing (hall, sneak, service-entrance, Sat/Sun steps) | `dorm/dorm.js:589-596` (+ `stairCap` patch in `opening/people/people.py:109`), `opening/lobby.js`, `opening/backstair/patch.py` | Motion / People (doors: `People.door`) |
| Opening: Room 207, office (room, bed, sat-bed, sun-wake) | `room/dorm.js:575-576` | Motion / People (`sitdown`/`standup`/`sitbed` on the bed) |
| Opening: quad, car park, gates (courtyard, sat-quad, Black Tie out, gates, Monday) | `courtyard/game.js:40-41` | Motion / People; car in/out through `entercar` clips `carin`/`carout` |
| Altair One (club + street) | `altair/altair.js:998-1000`, `altair-street/street.js:609-611` | Motion via `opening/people/actor.js` (`EliActor`) |
| Siberia | `siberia/siberia.js:439-441` | EliActor |
| Beaumont (libra, libra-landing) | `beaumont/beaumont.js:838-842` | EliActor (`beaumont/cast.js:45`) |
| Elysium (elysium, elysium-stairs) | `elysium/elysium.js:210-214` | EliActor (`elysium/cast.js:54`) |
| Observatory | `observatory/observatory.js:207-211` | EliActor (`observatory/cast.js:13`) |
| Road pages on foot: Cancer (solarium/cancer), Leo (plaza), Taurus (vineyard), Sagittarius (cake), Aquarius (garage), Capricorn (gate), Rivalry (cove/gates), Libra (on foot), Virgo (kerb), Scorpio | `routes/<r>/story.js` `walk(h)` | racekit cast walker (`castkit/race.py` clips stand/walk/run/sit…, no IK); clip pickers `routes/<r>/people.js` `clips`/`clipOf` or `eliClip` (cancer, leo) |
| Not played: `onfoot/` test level, `beaumont-street/` | `onfoot/dorm.js`, `beaumont-street/street.js` | old hero clips |

Regents lunch and Crab Pot have no player walking (no `walk(h)` in `routes/regents`).
