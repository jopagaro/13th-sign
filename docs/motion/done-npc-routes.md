# fix-npc-routes: people on foot on the route pages (Virgo, Libra, Leo, Aquarius), 23 Dec 2026

From `docs/motion/audit-npc.md` findings 1-4, 6, 7, 9 (Aquarius) and 14, plus audit-core 1-3. Movement and animation only: nobody, nothing and no path end was moved. Every code change is marked `motion-npc`.

## What changed

**One walker for the four pages: `routes/shared/npcwalk.js` (new).** It is listed in the four pages' `files.txt` just before `people` (not in Keep Up). Each page's `stepPerson` and `clips` now call it. The old eight-line walker in each `people.js` is gone.

1. **Starts, stops and phase (finding 1).**
   - The body has a real speed (`p.vs`). It speeds up at 1.5 m/s² and brakes at 2 m/s², planned to stop on the last point. It slows for a corner ahead.
   - `p.v` is the speed the body really moved at, so the legs read the body. There is no more glide on frame 1 and no 2-frame stop.
   - The walk phase is driven by distance, with no 0.25 m/s cut-off.
   - Over the last 2.4 m the stride is fitted, so the last step lands on the passing pose (phase .3 or .8: one foot under the hips, the other just off the ground behind). The trailing foot then comes alongside as the walk fades into standing.
   - A start takes its first step from that same pose. A stop with no plan (blocked, the player) runs the phase on to that pose.
   - The waypoint step no longer loses a frame of movement at every point.
2. **Each person's own pace (finding 2).**
   - The default `speed` is now 0, which means their own clip pace: stride ÷ 1.083 s × a per-model factor of 0.93 to 1.07. That comes out between about 0.84 and 1.10 m/s.
   - The ordinary over-speed overrides are gone:
     - Virgo: Vera (1.2).
     - Libra: the valet (1.45); Eli (1.25 and 1.2); Pembroke, Tripp and Bianca (1.2 and 1.4).
     - Aquarius: Odell, Pru and Theo (1.2 to 1.4).
   - Naomi is a little brisk at 1.05 (she was 1.45). Libra's long walk for Bianca to Orpheus's door is 1.15 (it was 1.35).
   - Leo's beats that need a hurry are kept: Bianca walking out to start the race at 1.9, and `intoAltair` at 1.75. Above 1.25× their pace the walk now blends into their own run on the same phase, so they jog lightly instead of scurrying with the walk clip at 2× cadence.
3. **The script-walked Eli whose legs ran at half speed (finding 3).** The `walk()` line in Virgo, Libra and Aquarius `story.js` no longer eases `p.v` to 0 while `p.go` or `p.auto` is set. In-page, Libra `libra-steps`: Eli now moves at 0.97 m/s with `p.v` 0.97. Before, he moved at 1.2 m/s with `p.v` 0.62 (audit `libra.log`).
4. **Turns (finding 4).**
   - `npcTurn` builds up turn speed at 11 rad/s² and brakes onto the target with no overshoot. The cap is 3 rad/s standing and 4.6 rad/s walking.
   - Walkers move along their heading, within ±0.15 rad of the path direction, so they round a bend instead of crabbing across it. They lean into a corner from 0.8 m out.
   - Standing turns step: half steps, each lifting one foot (the walk at the passing pose, up to 0.6 weight) and setting it down. The body turns mostly while a foot is up, about the planted foot, and stays within 5 cm of where they stood.
   - This applies to `aim` after every walk, conversation turns, and Eli's turn to whoever he talks to on Libra, Leo and Aquarius.
   - Libra `steps.js`: the 0.6 s spin loop that turned Eli to Pembroke is replaced by his stepped `aim` turn.
5. **Blocked walkers, talk, seats (findings 6, 7, 9, 14).**
   - **Blocked by a person** (a walker or the player): they brake for them from up to about 0.7 m ahead, wait, and after 0.45 s try one side step either way (±0.45 m, then ±0.8 m, at most two per leg). Only after 3 s do they go through, so no beat can hang. `p.wait` resets on every free step.
   - **Blocked only by a page's static blocks or bounds:** the scripted way is the author's, so they keep to it. They no longer freeze for 1.2 s first. This is the case below in the placement notes.
   - **Leo:** whoever speaks now plays their talk clip. Bianca's talk weight is 1.00 on her lines in `leo-plaza`. Before, the talk clip was never chosen. The blend rate is 6.
   - **Aquarius sitting down and standing up (crate):** no more jump into the seat (0.6 m) or out of it (0.5 m). The body is carried between where he stands and the seat over the frames where the clip moves the feet (frames 4-21 of 24), and the crate height eases in. He ends exactly where he did before. One-off clips blend in over about 0.15 s (they were set in one frame). The clip's last frame is held instead of blending into frame 0: `sitdown` at q 0.999 was showing the standing pose for a frame.
   - **Listeners (finding 14):** a standing NPC whose head has been turned more than 0.75 rad toward the speaker for 0.6 s turns their body three quarters of the way, with the stepped turn. This does not apply to the player, seated people, anyone with `aim` or `go`, or `fixLook`.

### Story waits checked against the slower walks

| Page | Wait | Before | After | Why |
|---|---|---|---|---|
| Virgo | Vera to the hood | 9 s | 12 s | measured: 6.7 m in 7.8 s |
| Virgo | Vera back to the Ducati | 9 s | 12 s | |
| Aquarius | Odell to the door | 6 s | 11 s | 8.8 m; at 1.2 m/s it was 7.3 s, so the old wait already cut it short |
| Libra | `getIn10` turn wait | 0.9 s | 2 s | |
| Libra | `until(b.hide)` | 25 s | 34 s | Bianca's 37 m walk at 1.15 |

Measured in-page with `docs/motion/tools/npc-routes/watch.mjs` (it wraps `walkTo` and logs every walk's length, how long it took and how far from its mark it ended):

- **Libra `libra-steps`, played to the end of the step:** Eli 4.6 m in 5.3 s; Eli 8.9 m in 10.3 s (wait 14 s); Tripp 5.8 m in 6.1 s (waits 7 and 14 s); Tripp 2.75 m in 3.7 s. Every walk ended 1-4 cm from its mark. No exceptions.
- **Virgo `virgo-kerb`:** Vera 6.7 m in 7.8 s.
- **Leo `leo-plaza`:** talks ran, with no exceptions.
- **Aquarius `garage`:** loads with no exceptions. Its walks start only after the player drives in, so they were not reached headless. Its other waits were checked from the path lengths: Naomi to the 911 is about 12-17 m against 20 s; the rest are short.

## Files
- New: `routes/shared/npcwalk.js`.
- `routes/{virgo,libra,leo,aquarius}/files.txt`: adds `../shared/npcwalk` before `people`.
- `routes/{virgo,libra,leo,aquarius}/people.js`: `person` speed default, `clips`, `stepPerson`; Aquarius `sitDown`/`standUp`.
- `routes/virgo/story.js`: Vera's speed, `walk()`, the two waits.
- `routes/libra/story.js`: valet and Eli speeds, `walk()`, Eli's talk turn in `peopleStep`.
- `routes/libra/steps.js`: speeds, the turn wait, Eli's turn to Pembroke, Bianca's pace and wait.
- `routes/leo/story.js`: Eli's talk turn in `peopleStep`.
- `routes/aquarius/story.js`: speeds, `walk()`, `eliStep` turn, Odell's wait.
- Rebuilt: all four pages (`python3 -B ../../racekit/pack.py`).
- `routes/going-home/kroad-src/gen.py` was not re-run. It reads only Keep Up's `files.txt`, which does not list `npcwalk`, so `kroad.js` is unchanged. Virgo was repacked.
- Logged in `docs/motion/CROSS-EDITS.md`: on Virgo, Libra and Aquarius, Eli's key-walk leg animation now also comes from `npcLegs`, because `clips()` is shared. His walking speed and steering are untouched.
- Tests: `node systems/test.mjs` passed all 36. The pages' `pilot.js` files are race drivers, untouched by people code, and were not run.

## Before and after

**Offline, the same scenarios through the old walker and the new one, scored by foot slide.**
- Tools:
  - `docs/motion/tools/npc-routes/sim/compare.sh`, using `sim/old-walker.js` (the old Virgo `stepPerson`/`clips`) and `sim/run.js`.
  - `feet.py` measures the planted shoe from the model's own skinned clips: `racekit/media/cast/*.bin`, the same dual-quaternion blend as `RIDER.stand`. The authored walk at its own pace scores 2 %.
- Full table: `docs/motion/tools/npc-routes/compare.txt`.

| Scenario | Total slid, before | Total slid, after | Peak slide speed, before | Peak slide speed, after |
|---|---|---|---|---|
| 6 m, right-angle corner, stop, turn back (Vera) | 1.11 m | 0.66 m | 2.08 m/s | 0.73 m/s |
| The same (Naomi) | 0.84 m | 0.58 m | 2.30 m/s | 0.54 m/s |
| The same (Odell) | 1.07 m | 0.81 m | 2.01 m/s | 0.77 m/s |
| Short 1.5 m step and stop | 0.48 m | 0.30 m | 2.17 m/s | 0.62 m/s |
| Standing turn 180° | 0.88 m | 0.56 m | 1.88 m/s | 0.78 m/s |
| Standing turn 70° | 0.34 m | 0.39 m | 0.73 m/s | 0.70 m/s |
| Starting facing away (150°) | 0.87 m | 0.42 m | 1.81 m/s | 0.38 m/s |
| Zig-zag, three 45° bends | 0.92 m | 0.76 m | 2.09 m/s | 0.62 m/s |

The 70° turn is not better by the numbers, though it now steps instead of spinning (see "Left").

**In-page, Virgo, a synthetic walker on the kerb (the audit's test).** Logs are `docs/motion/tools/npc-routes/before-virgo.log` (the old build) and `after-virgo-walk.log`.

| Segment | Before: total slid | Before: peak | After: total slid | After: peak |
|---|---|---|---|---|
| First second (start) | 0.30 m | 4.2 m/s (part of it a setup frame) | 0.06 m | 0.7 m/s |
| Stop and turn | 0.45 m, only part of the turn filmed | 1.8 m/s | 0.34 m, the whole 180° | 0.6 m/s |

**Cadence.** Vera's walk is 0.91 m/s now. Before it was 1.3 m/s on a 1.02 m stride: 1.28 cycles/s against the authored 0.92, i.e. 1.39×. Now it is 0.96×.

**Sheets (frames are 1/15 s apart).**
- After:
  - `docs/motion/shots/npc-routes/after/virgo-walk-start.jpg`
  - `virgo-walk-corner.jpg`
  - `virgo-walk-stopturn.jpg`: the step-down to a stand, then the stepped 180°.
  - `virgo-synth-turn.jpg`
- Before:
  - `docs/motion/shots/npc-routes/before/virgo-synth-stopturn.jpg` (and the frames in `before/virgo-synth/`).
  - The audit's `docs/motion/shots/npc/virgo-synth-start.jpg` and `virgo-synth-key.jpg`.

The synthetic walker is `ghost`. On the kerb it now passes a car another agent parked there. That is a test artifact, not a game path.

## Placement notes (for the user, not changed)
- **Virgo: Vera's walk to the Porsche's hood.** Its last point (`HOOD.s+.35, HOOD.vera-.3`) is inside the car's block margin, and Eli sits on the hood within 0.62 m of it. The old walker waited 1.2 s, then walked through. The new one walks straight there. Seated people and static blocks no longer stop a scripted walk; only standing people do. Moving the mark a little off the car would make the approach exact.
- **Libra: Bianca's walk to Orpheus's door** is 37 m. At a natural pace she takes about 32 s, and the player waits for her. A shorter route, or starting her earlier, would keep the old timing; her speed is a compromise (1.15).

## Left
- **Foot slide from turning the root.** Corners and the 70° turn still slide a planted foot up to about 0.6-0.8 m/s for a few frames. The root rotates under a planted foot, and there is no foot IK on route people. The real fix is foot locking in `RIDER.stand`, which is fix-cars' `racekit/rider.js`, or turn clips from castkit (audit L2).
- **Leo: Leo down the column's steps (finding 11)** is still a constant 0.55 m/s height slide while he runs. The column's step profile is not in `groundZ`. It needs the steps' depth and rise to tie the drop to his footfalls.
- **Getting NPCs in and out of cars (finding 17,** `rideStep` in Libra/Virgo/Leo): left alone. It overlaps the getting-into-cars work fix-clipping still holds, and fix-carmotion's edits in the same story files.
- **Virgo's hood `sitDown`/`standUp` (Vera and Eli)** already blend over 1.3 s and 1.1 s. They still glide the body to the hood with no step. If a walk is ever cut short, `sitDown` lerps from wherever she is.
- **Leo: Eli's key-walk clip chooser (`eliClip`)** is unchanged (player scope). His talk turn there is eased but does not step.
- **Not reached headless: Aquarius in-page walks and the sit on the crate.** They come only after driving into the garage. The code was checked offline, and the page loads clean.

## The same fix on the later pages (Rivalry, Cancer, Capricorn, Taurus, Scorpio, Sagittarius)
1. Add `../shared/npcwalk` to the page's `files.txt` before `people`. Scorpio's walker lives in `story.js:47`, so put it before `story` there.
2. In `people.js`:
   - Set `person` to `speed:0`.
   - Replace the `if(p.go&&p.go.pts.length){...}else if(p.aim!=null){...} p.v=ease(p.v,move,10,h);` block with the four lines in `routes/libra/people.js` `stepPerson` (`npcGo` / `npcTurn` / `npcCoast`, then `p.v=move`).
   - In `clips()`, replace the walk/run weight and phase lines with `npcLegs(p,h,I,<base clip>,7)`. Keep the page's extra clip phases.
   - The copies: `rivalry/people.js:39`, `cancer:42`, `capricorn:48`, `taurus:60`.
3. In `story.js` `walk()`, guard the ease with `if(!p.go&&!p.auto)p.v=ease(p.v,0,10,h)`. The lines: `rivalry:322`, `capricorn:77`, `taurus:76`, `sagittarius:90`, `scorpio:301`. Scorpio tests `p.go`, so it is certain there.
4. Replace Eli's `p.a+=wrap(tg-p.a)*min(1,h*4)` talk turns with `npcTurn(p,tg,h,NPCW.turn)`, else `npcCoast`.
5. Drop over-speed `speed:` overrides. Then check every `until(()=>!x.go, ms)` against the path length at about 1 m/s plus 1 s; `watch.mjs` measures it.
6. Taurus and Rivalry have `sitdown`/`standup`. Use the Aquarius `sitDown`/`standUp` carry: the body moves to the seat over frames 4-21 while the feet stay, and the `once` phase is clamped at 0.958 so the last frame is not blended into frame 0. Check those clips' foot travel with `feet.py` first.
7. Rebuild each page. If `npcwalk.js` changes, repack all pages that list it.
