# fix-player-routes, wave 3: Eli on the road pages (partial; handed back)

This round fixed the frame-step jitter, the creeping stops, wall pressing and the standing-turn lurch, and found and proposed (not made) the fix for the camera snap. The deep body-mechanics pass and the switch to the school's Motion actor are not done; the plan for the switch is below.

What the user said about the road pages: "sometimes it glitches out, then other times it's very mellow", and the body mechanics "need so so so much". The school is "pretty much perfect".

**Tools** (in `docs/motion/tools/player-routes/`):
- `roam.mjs` drives Eli by keys for 45 s on any route page, with a chosen frame pattern (60 Hz with jitter, a 144 Hz spell, a 30 Hz spell, and 45–70 ms spikes). Each frame it logs speed, heading, clip weights and phases, walker state, story-walk flags, sim dt and the camera.
- `roamcheck.py` flags discontinuities in a roam log (position steps, turn spikes, clip pops, leg skate, camera jumps, sim-step anomalies). It also reports each held key's rise time and top speed, so the same keys can be checked for the same answer.
- Logs are in `docs/motion/shots/player-routes/roam/`.

## What caused the glitches and mellow spells

1. **The frame step jittered.** In `racekit/main.js`, each frame ran `while(elapsed>=1/120) raceStep(...)`. rAF timestamps jitter by about a millisecond and the leftover time drifts, so at 60 Hz frames got 1, 2 or 3 steps in turn instead of 2 every time. With ±1 ms jitter, about 12 % of frames were off. Everything (Eli, the camera, cars) moved in uneven jerks for spells, then smoothed out when the leftover drifted away from a step boundary.
   - **Fixed:** a frame's time within 1.2 ms of a whole number of steps is snapped to it. Offline: 60 Hz now gives 2 steps on 600/600 frames, and the sim rate stays within 0.4 % of real time at 30, 60, 75 and 144 Hz.
   - Every page packed by racekit picks this up on its next repack.
2. **The camera snapped in.** On every route page, `walkCam`'s occlusion pull-in (fix-clipping) is "in at once, back out slowly". Each lamp post, tree or sign crossing the line behind Eli jumps the camera in by up to 3 m in one frame; a Virgo roam logged a 2.5 m jump during a steady walk.
   - This is camera code, so I **proposed** the exact change to r-feel (`docs/polish/CROSS-EDITS.md`): probe three lines, and use a fast ease in (k = 16/s) instead of a snap.
   - I think this is the most visible "glitch" on road pages.
3. **The standing turn lurched.** The stepped turn from standing did two things: it swung the body up to 0.2 m round a planted foot (my wave-2 change), and it saved the turn while a foot was down and spent it while the foot was up. That gave bursts of about 12 rad/s and 1 m/s body jerks on every 90° start. Roam logs: frames 63–71 on both Virgo and Leo.
   - **Fixed** (`npcwalk.js`): the swing is held to 3 cm, the burst factor is x0.45, and the standing-turn cap is 5 rad/s.
   - Cost: the planted foot twists a little more in a standing turn (NPC sim, standing 180°: 0.49 → 0.65 m). Only real foot IK fixes both.
4. **Stops crept (a mellow spell).** The stop picks the passing step to land on and brakes so the legs reach it. A slow stop fitted the stride no shorter than 0.8, so the brake fell to around 0.1 m/s². Eli crept at 0.05–0.3 m/s for up to 2 s, legs walking, before he would turn. Virgo roam: brake pressed at 16.1 s, no turn until 17.9 s.
   - **Fixed** (`walker.js`): a minimum brake of 2.6 m/s², with the stride shortened to 0.3 if needed (a quick short step).
5. **Pressing into walls (a mellow spell).** Holding a key at an angle into a wall slid him along it at about 0.2 m/s, even with Run held, legs walking slowly and body facing the wall. The speed fed back on itself, so it never recovered.
   - **Fixed:** `ewSteer` picks the nearest free direction, up to 75° either side, nearer his facing first. He turns and walks along the wall or round the corner or car, facing where he goes. With nowhere to go he turns to the keys and stops.
6. **Pace.** The walk is now 1.3 m/s (was 1.2), with acceleration 4.2 m/s² and walking turns at 5.6 rad/s. Held keys now give the same answer every time. On the 3 s walks the rise to 90 % speed is 0.28–0.52 s and top speed is always 1.3.

## Before → after, Leo, same 45 s key path, mixed frame timing

| check | before | after |
|---|---|---|
| top walk speed | 1.20 | 1.30 |
| time to 90 % speed, 3 s walk | 0.34–0.59 s | 0.28–0.52 s |
| brake (reverse), time to 90 % | 0.94 s | 0.77 s |

- Roam flags went from {pos 26, turn 0, pop 16, cam 381} to {pos 53, turn 31, pop 30, cam 411}, so not better on this count. The first after-roam still had the 12 rad/s turn bursts and up to 6 cm lurches (fixed since, as above), a pop threshold since raised from 7 to 9 per second, and the camera snaps (item 2, not mine to change).
- The offline sims after the last changes: walk circle 0.145 m slid, 3 s walk-and-stop 0.23 m.
- **Not re-measured.** Leo and Libra were rebuilt with the final code, but I have not re-roamed them, and I have not made the real-time 30 fps before/after films yet.

## Not done; for the next agent

1. **Drive route-page Eli with the school's Motion actor.** This is the coordinator's main fix and is not started beyond the feasibility check below.
2. **Real-time 30 fps before/after films** (`docs/motion/shots/showcase/w3-routes-*.mp4`).
3. **The overlap sweep** (`docs/motion/tools/overlap-routes/`).
4. **The body-mechanics pass on the rider path** (lean, hip bob, arms, flight phase). It would be redundant once Motion drives him: Motion already does lean, footprints, head and gait by speed.

### Motion on route pages: what I found

**The two Elis don't share a skeleton.**
- **School:** Motion drives Eli with the crowd engine and a 38-bone rig (`opening/people/eli/e.*`). Motion's 42-bone skeleton is `opening/people/motion/skeleton.json` (bind with cx 1.25, floor −0.238, scale 1.088), and `follow` maps the rig's joints onto it.
- **Route pages:** `w_eli`, 32 bones (castkit/race.py), drawn by `racekit/rider.js` as dual quaternions blended from Int16 clips.

**Fitting w_eli's joints to Motion's bind.** I solved w_eli's rest joints from its own moves (the least-squares method in rider.js `joints()`) and fitted them to Motion's bind with a similarity transform. The fit is scale 0.94 with a 180° turn about z. Residuals are 5–9 cm on hips, knees, ankles, neck and head, and 12–32 cm on the arms. Motion's bind has the arms out (T-pose); w_eli's rest has them down. So a single rigid mapping is not enough: each bone needs its rest-orientation offset. That is exactly what castkit/moves.py's `follow` table encodes.

**Cleanest path (no change to motion.js, none to rider.js):**
1. **castkit (offline).** Build a `follow` table for w_eli's 32 bones, from the same source rig moves.py uses for the school Eli. Map race.py's bone names to rig joints (pelvis → Hips … toeR → ball_r). Write `racekit/media/cast/w_eli.follow.json`.
2. **A shared include** `routes/shared/elimotion.js` with files.txt entries `../../opening/people/motion/motion ../shared/elimotion`:
   - `Motion.load(motion.json, motion.bin)` and `Motion.body({...skeleton, follow})`.
   - One `Motion.actor(LIB, BODY, {seed})` for Eli.
   - Each frame: `actor.update(dt, X, Y, Z, h)` with Eli's position in a rebased local frame (Int16 limits), then `actor.matrices(out)`, which gives 32 × 3×4 through `follow`.
   - Convert each to a dual quaternion relative to Eli's root (translate + heading).
   - Write those into one spare frame appended to `RIDER.who.w_eli.moves` (a new clip `motion`, one frame), and draw him with `moves:[['motion',0,1]]`. This needs no rider.js change. The data must be packed as base64 in a generated .js (about 1.5 MB per page), or by a pack.py hook.
3. **Hand-over.** Use Motion only while he walks free or is walked by the story. Keep the rider clips for seated, talk and ride poses, and cross-fade the two in DQ space over 0.25 s.
4. **The walker.** `walker.js` keeps input, speed and steering. Set it to the school's numbers (people/steer.js: walk 1.35, the turn and stop constants) so the feel matches.
5. **Proof.** Real-time 30 fps films of the same key path, school and a road page, side by side.

The alternative, the crowd engine plus Eli's school mesh as Siberia packs it (siberia/build.py), gives exactly the school's look and motion. But it needs a second renderer on racekit pages, with different lighting and shadows, which is a much bigger change.

## Files changed this wave

- `racekit/main.js`: the frame step snap (logged).
- `routes/shared/walker.js`: wall steering, minimum brake, brisker constants.
- `routes/shared/npcwalk.js`: the pivot held to 3 cm, the turn burst factor.
- Story waits (wave-2 follow-up):
  - `routes/leo/story.js` afterTalk: 12 s → 24 s.
  - `routes/rivalry/story.js` getIn: 25 s → 45 s.
- Rebuilt: Leo and Libra (no live owner). Rivalry was repacked once before I saw the no-repack rule; that is logged for w3-coast.
- Repack needed, logged in `docs/polish/CROSS-EDITS.md`: Virgo, Aquarius, Rivalry, Capricorn and Scorpio, and every racekit page for the main.js snap.
- Proposed to r-feel: the walk camera's eased pull-in.
