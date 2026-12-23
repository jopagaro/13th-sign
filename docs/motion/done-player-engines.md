# Done: fix-player-engines (wave 2, movement polish)

Eli's turning, setting off and stairs on the Motion pages, the motion.js fixes the lead allowed (audit-core 6, 7, 8, 12; audit-player 9),
and the Elysium and Observatory crowds on `people/npcstep.js`. Movements and animations only: no person, prop, place or layout moved.
Every change is tagged `motion-player:`. Nothing committed. (The `motion-player` tags in `routes/` are fix-player-routes', not mine.)

## What changed

### 1. `people/steer.js` (new): one steering helper for Eli
The ten pages each had two copied lines: velocity eased straight at the stick, heading chasing the velocity at 11/s with no limit, so a
reversal from standing spun him 180 degrees in about 4 frames (20-29 rad/s) with his shoes turning under him. Now:
- `STEER.move(p,{m,top,want,k,dt,to,ground})` replaces the velocity line, `STEER.turn(p,dt)` the heading line (after collide and after
  the page takes `h0`, so its lean still sees the turn), `STEER.face(p,h,dt,k)` the scenes' `p.h+=angd(h,p.h)*ease(k,dt)` (talks, meetings).
- Heading has its own turn rate that builds and brakes: standing at most 3 rad/s (peaks 4.5 in the eased pivot), so a reversal from
  standing is a ~1.05 s stepped pivot; walking up to 5 rad/s; running, limited to about 1 g sideways. Frame-rate independent (30/60/144 Hz agree).
- He goes where he faces (within 26 degrees): from standing he turns first and steps off once within ~90 degrees; moving, a sharp
  change brakes him over his feet, turns and goes. Pushed along a wall he faces along it.
- Scripted walks (`sim.to`: the story's walkTo, Siberia's mark, Altair's meet) keep the story's own path and time exactly (the old
  velocity line), because the scenes place, cut and time things on it; only the heading is capped (7 rad/s), so he steps round as
  he sets off instead of spinning. Node: same 3.08 m path and arrival time, peak turn 27.6 -> 7.0 rad/s.
- Stairs: two risers within 0.6 m (ahead or just behind) make a flight; walking he climbs at 0.75 m/s and comes down at 0.7, running
  at most `Motion.STAIRS` (1.35 up, 1.1 down), braking in from 1.4 m so each foot lands on its tread. A lone kerb does not slow him.
  This is the stairs cap for Elysium, Beaumont, Observatory, Siberia (and Altair, the streets): it is in STEER.move via `ground:floorZ`.

Wired into: `altair/altair.js`, `altair-street/street.js` (and so `altair-one`), `siberia/siberia.js`, `beaumont/beaumont.js`,
`beaumont-street/street.js`, `elysium/elysium.js`, `observatory/observatory.js`, `onfoot/dorm.js` (test level; its own `piv` gate
replaced by STEER's, `STEER.reset` while locked). STEER.face in: altair meet, altair-street leaving talk, siberia talk ring, beaumont,
elysium and observatory talk rings. Builds: `steer.js` added to the own-dicts (altair, altair-street, siberia, beaumont, elysium,
observatory), chained in beaumont-street/build.py, `s.sub('/*#steer.js*/',...)` in altair-one/adapt.py, prepended in onfoot/build.py.

### 2. `opening/people/motion/motion.js` (lead-approved; logged in CROSS-EDITS.md). Opening NOT rebuilt (the lead does)
1. reach(): legs remember their knee-bend direction and use a soft reach from 99.3% of full length (audit-core 6, knee pop).
2. GAITS walk-jog band: stroll .85, walk 1.25, brisk 1.55, jog 2.2 / 2.7 (audit-core 12): Eli's 1.35 m/s walk 2.03 steps/s; brisk->jog level.
3. First step starts at phase .19 / .69 (was .14 / .64) (audit-player 9, first-step drag): sole drag 2.7 cm -> 0.6 cm.
4. On stairs the swing foot's re-plant waits for the end of stance; the unplanted foot's ground follows in two stages (no step jumps).
5. Turn on the spot (audit-core 7): a planted foot twisted past .45 rad while turning > .8 rad/s re-steps (clamp .9, was 1.35), the
   re-step leads into the turn, idle steps quicken with the turn rate. No legs crossing over the planted foot. Turn clips
   (turnleft/turnright/turnround) tried as an idea and not used: their fixed pivots do not match a capped turn of any angle, and the
   stepped idle turn already keeps the feet planted.
6. Soles pitch to smooth slopes up to 20 degrees (not on stairs) (audit-core 8): heel and ball both on a ramp.

### 3. Elysium and Observatory crowds on `people/npcstep.js` (as done-npc-clubs.md "How the later pages adopt it")
- elysium.js / observatory.js: `/*#npcstep.js*/` after `/*#crowd.js*/`, `animate` -> `NPC.step`, `poseOf` -> `NPC.pose` (Eli's own pose still
  from his Motion actor); build.py own-dicts get `npcstep.js`.
- elysium/cast.js: waiters' tray walk is their walk clip (`n.walkClip='traywalk'`) driven by NPC.walkTo (distance-driven steps, braking into
  each stop and for Eli, same points and the same back-off rule); `go()` paces by `NPC.pace(n)`; `router()` walks along the heading and brakes
  into the last point (same points); `n.back` turns with `NPC.turn` (capped, stepped).
- observatory/cast.js: same router/go/back; `n.v` is real-time speed while TSCALE speeds her up, so her steps keep up.
- elysium/story.js, observatory/story.js: talk rings set `c.heed=speaker` and turn listeners with `NPC.face(c,q,dt,{dead})`, seated people turn
  only their heads; `disperse()` clears heed. No get-in/out or car code touched (fix-carentry / fix-carmotion-2 areas left alone).

### 4. Room 207 / onfoot
- `onfoot/dorm.js`: on STEER (above).
- Room 207 sit/stand rates (1.55 / 1.75) live in `opening/people/people.js:46`, not mine: proposal below.

## Evidence
(see the sections below; all tools in `docs/motion/tools/player-engines/`, shots in `docs/motion/shots/player-engines/{before,after}/`)

### Node (no browser): Eli's actor with the page controller, `steer_test.mjs` (logs `node-old-old.log` = old controller + original motion.js, `node-new-new.log` = now)
| case | peak turn rad/s | faces new way | planted twist | ankles min sep (cm, <0 = crossed) |
|---|---|---|---|---|
| reverse from standing, 60 Hz | 27.6 -> 4.5 | 0.27 -> 1.07 s (stepped pivot, steps off at 0.83 s) | 77 -> 52 deg | -4.9 -> +11.2 |
| same at 30 / 144 Hz | 28.9 / 26.6 -> 4.5 / 4.5 | 1.07 / 1.08 s | | +9.9 / +9.6 |
| walk then reverse | 23.5 -> 4.5 | 0.37 -> 0.95 s (brakes, turns, goes) | 77 -> 52 | 6.6 -> 5.0 |
| run then reverse | 24.2 -> 5.0 | 0.42 -> 0.70 s | 77 -> 52 | -1.0 -> +5.9 |
| walk, stop, turn back | 27.6 -> 4.5 | | 77 -> 33 | -2.5 -> +13.3 |
| scripted walk to a point behind (story walkTo) | 27.6 -> 7.0 | 0.27 -> 0.50 s, **same path 3.08 m and arrival time** | 77 -> 44 | -5.3 -> +3.8 |
| stairs run up / down: pelvis off the ramp line | 22.7 / 12.3 -> 6.2 / 8.3 cm; knee jump 84 / 75 -> 43 / 21 deg | | | |
| kerb run | not slowed (path 9.98 m both) | | | |
`walkto.mjs`: scripted walks arrive at exactly the old times for 1-5 m at 0/90/180 deg (the scenes' waits, cuts and placements are timed on them).

motion.js alone (`docs/motion/tools/core/motion_audit.mjs`, `pop_probe.mjs`; logs `audit-before.log` / `audit-after.log`, `pop-*-{before,after}.log`):
start/stop worst bone turn 43.2 -> 9.5 deg (knee pop); stairs up 65.3 -> 52.5; kerb 22.5 -> 17.1; 20 % ramp down lowest sole -3.3 -> -0.1 cm,
slide p90 .189 -> .009 m/s; snap-90 on the spot planted twist 77 -> 52 deg; walk 1.35 m/s unchanged (p90 .006); cost 0.22 ms / 30 actors.
First step (`firststep.mjs`): sole drag in the first 0.6 s 2.7 -> 0.6 cm.

### Browser, built pages (`films.sh` -> `run.mjs`, 30 Hz hand-stepped, held stick turned against the camera; `ana.py`, `sep.py`)
Elysium flat (Observatory, Beaumont, Altair, Altair Street the same within a few %):
| segment | before | after |
|---|---|---|
| reverse from standing | 20.1 rad/s, faces in 0.23 s, twist 77, slide p90 .174 max 2.49 | 4.5 rad/s, 1.03 s, twist 52, p90 .047 max 1.04 |
| walking reversal | 22.1 rad/s, slide p90 .369 max 2.64 | 4.5 rad/s, p90 .053 max .24 |
| running reversal | 28.9 rad/s, ankles across root -28.2 cm | 5.0 rad/s, +13.6 cm |
| legs crossing (feet's own direction, worst of all segments) | -9.0 cm (ely), -8.7 (bea) | -0.3 cm (ely, obs, altair street), -1.1 (bea) |
| walking from the front | slide p90 .085 | .060 |
Stairs on the flight (walking up / down / running up, median speed): Observatory 1.35 / 1.35 / 3.85 -> 1.04 / 1.01 / 1.61 m/s;
Elysium (curved stair) 1.35 / 1.25 / - -> 0.87 / 0.89 / 1.35. No page errors on any film.
Sheets: `shots/player-engines/{before,after}/ely-rev0.jpg`, `ely-wrev.jpg`, `ely-rrev.jpg`, `ely-front.jpg`. Before: he spins in 2 frames and walks off;
after: he steps round on the spot (feet apart, no crossing), steps off at ~0.9 s; from the front/back his feet stay under his hips, no sway.
Siberia: its opening talk keeps the page busy, so the stick is (rightly) ignored in the new films; the first after-films (`after-v1/sib`, scripted
input) showed the talk ring turning him at 7-9 rad/s, which is now `STEER.face` (3 rad/s cap). The stair side-camera at Elysium sits inside the
curtain wall (sheet unusable); stairs are judged by numbers.

### Story steps
`j-story.json` through `npc-clubs/film.mjs` (30 s of game time each, Space pressed every second): elysium, elysium-stairs, elysium-cake,
observatory, libra, siberia, altair, altair-street all load and run with no page errors; at elysium-cake 16 people walk their routes and
arrive (16 -> 1 still walking), Marina's observatory route completes. Scripted walks are unchanged in path and time by construction (above).
`node systems/test.mjs`: all 36 passed. Page sizes unchanged: Altair 41.5 MB, Siberia 43.3, Beaumont 25.7, Elysium 24.1, Altair One 20.6,
Altair Street 19.0, Observatory 7.8, Beaumont Street 6.8, Onfoot 5.7. Every built page carries the final steer.js (checked after the
w3-mountain / other agents' rebuilds of Elysium and Observatory at 15:03).

## Files
New: `people/steer.js`. Edited (all `motion-player:`): `opening/people/motion/motion.js`; `altair/altair.js`, `altair/build.py`;
`altair-street/street.js`, `altair-street/build.py`; `altair-one/adapt.py`; `siberia/siberia.js`, `siberia/build.py`; `beaumont/beaumont.js`,
`beaumont/story.js`, `beaumont/build.py`; `beaumont-street/street.js`, `beaumont-street/build.py`; `elysium/{elysium,cast,story}.js`,
`elysium/build.py`; `observatory/{observatory,cast,story}.js`, `observatory/build.py`; `onfoot/dorm.js`, `onfoot/build.py`.
Rebuilt: altair, altair-street, altair-one, siberia, beaumont, beaumont-street, elysium, observatory, onfoot. **Opening not rebuilt** (lead).
Tools: `docs/motion/tools/player-engines/` (steer_test, walkto, firststep, dump, knee, run.mjs, films.sh, ana.py, sep.py, j-story.json, logs).
Originals of every file I edited: `/private/tmp/claude-501/s/562095880547/scratchpad/orig/` (scratch, may be cleared).

## What's left
- Stair toe-off: the stair clips themselves bend the knee ~11 deg a frame at native speed, so the stairs-up probe still reads 52 deg; a cleaner
  stair clip would be the fix (castkit, not mine).
- Kerb: one-frame 5.5 m/s foot jump at the kerb edge is unchanged.
- Planted twist on a fast 90 deg walking turn still reaches the 52 deg clamp before the re-step.
- Running set-off with a slight turn still drags ~7 cm on the first step.
- Observatory stairs read 1.0 m/s walking (not 0.75): some of its steps are shallower than the 6 cm riser test.
- Men NPCs on Siberia's talk ring (non-`isW` people) still turn with the old eased line (wave 1's choice; left alone).
- `props/hall/dorm.js` and `entercar/demo.js` still carry the copied steering (not my files; same two-line swap as below).

## Proposals for opening/people/people.js (not edited)
- Room 207 rush: `opening/people/people.js:46` plays `sitdown` at rate 1.55 and `standup` at 1.75. Proposed 1.15 and 1.3 (the clip's own speed
  is 1.0; at 1.55-1.75 the bed sit is a drop and the stand a spring). One Edit: `rate:1.55` -> `rate:1.15`, `rate:1.75` -> `rate:1.3`.
- North Hall: `People.stairCap` could take its caps from `STEER.T.wup` / `wdown` so the school and the night pages climb alike.

## Steps for the school pages (courtyard, room, classroom, dorm, opening wing): adopting STEER
Each has the same two lines. For each page:
1. Its build: put `people/steer.js` in before the page's code (as onfoot/build.py: `(R/'people'/'steer.js').read_text()+'\n'+code`, or an
   own-dict entry plus a `/*#steer.js*/` marker near the top of the page script).
2. Replace `p.vx+=((m?sin(want)*top:0)-p.vx)*k;p.vy+=((m?cos(want)*top:0)-p.vy)*k;` with
   `STEER.move(p,{m,top,want,k,dt,to,ground:<the page's floor height (x,y)>});` (pass `to` only for scripted walks; give `ground` only if the
   page has stairs that are not already capped, e.g. not North Hall's People.stairCap).
3. Replace `if(p.v>.25)p.h+=angd(atan2(p.vx,p.vy),p.h)*ease(11,dt);else if(m)p.h+=angd(want,p.h)*ease(8,dt);` (keeping `const h0=p.h;` before it)
   with `STEER.turn(p,dt);`. Where a page places or seats him (cuts, seats, doors), call `STEER.reset(p)` after placing.
4. Scenes turning him to someone: `p.h+=angd(h,p.h)*ease(k,dt)` -> `STEER.face(p,h,dt,k)`.
Lines: `courtyard/game.js:40-41` (keep its `if(inCar);else` guard: `if(!inCar)STEER.turn(p,dt)`), `room/dorm.js:575-576`,
`classroom/classroom.js:624-625`, `dorm/dorm.js:812-814` (its `clamp(...,-5.5*dt,5.5*dt)` standing turn goes too), `opening/wing/wing.js:164-167`.
The motion.js changes reach these pages as soon as the Opening is rebuilt; no page edit needed for them.
