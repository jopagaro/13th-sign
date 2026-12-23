# Motion audit: the shared character machinery (audit-motion-core, 23 Dec)

This is an audit only. No game files were changed. Scratch tools are in `docs/motion/tools/core/` and the evidence in `docs/motion/shots/core/`, both git-ignored.

- `motion_audit.mjs`: drives Eli's `Motion.actor` in node through gaits, starts, stops, turns, stairs, slopes, frame-rate changes and a cost test. It measures sole slide, sole depth below the floor and the largest bone turn in one frame.
- `pop_probe.mjs`: prints frame-by-frame state around a pop.
- `clip_check.py`: checks every clip in a motion library for pops, loop seams, knee range and wrist twist. Pass it a folder; the default is `opening/people/motion/`.
- `crowd_audit.py`: checks the NPC path (`crowd.js` and the per-page `animate()`) on a forged set. It covers phase alignment, seams, how much a matrix blend shrinks bones, and foot slip at each speed.
- `render.py`, `crowd_film.py`, `eli_film.py`, `eli_dump.mjs`: a small software renderer for the forged meshes. Each sheet shows a side row (fixed camera, floor ticks every 25 cm) and a front or back row.

No browser was used, so the shared limiter was not needed.

Re-running `castkit/moves.py` for Eli takes **2.3 s** and reproduces `opening/people/motion/motion.bin` byte for byte (checked with `cmp`). A small `forge()` set (the teachers) takes **under 1 s**. The large sets probably take tens of seconds, so `cast.py` for every place takes a few minutes. Rebuilding the pages costs more than the castkit step. Pages that pack Eli's `motion.*`: `opening` (`people/people.py`), `altair`, `altair-street` (and so `altair-one`), `siberia`, `beaumont`, `elysium`, `observatory`. Pages that pack crowd sets: the same, plus `dorm`, `classroom` and `courtyard` through the opening build.

**Tag key.** **NOW**: outside fix-clipping's files. **LATER**: in fix-clipping's files (`onfoot/**`, `entercar/**`, `stealth/**`, `opening/shell.js`, `castkit/**`). OWNERS.md also lists `opening/**` (which includes `opening/people/motion/motion.js` and `opening/people/crowd/*`) under **fix-school**, the other session's school and surroundings agent. The lead has cleared `motion.js` for this round, but each edit there still needs a line in `docs/motion/CROSS-EDITS.md` and a `motion-` comment.

---

## The picture in one paragraph

Only **Eli** uses `motion.js`, and it is very good. On flat ground at every speed from 0.3 to 6 m/s, at 30, 60 or 144 Hz, with jitter or 120 ms hitches, the planted sole never slides (median 0.000 m/s, 90th percentile at most 0.04 m/s). It has real foot locking, leg IK, stair timing and braking steps.

**Every other person** in a walked place animates through a second, much simpler path: `crowd.js` `sampleW`/`setPoseW` plus a copy-pasted `animate()` in 14 page files. That covers the school students and teachers, the Altair and Siberia crowds, the Beaumont and Elysium guests, Marina and the waiters. It has no foot locking, no IK, no turning steps and no head turn. Its feet slide at low speed and on arrival, the whole body spins on a pin when it turns, and the walk runs 15 to 35 % faster than it was recorded.

Route pages have a third path (`racekit/rider.js` `stand()` with dual-quaternion skinning), and the legacy 19-bone hero clips are a fourth. So the widest win is on the NPC side. Findings 1 to 4 below cover it.

---

## Findings, widest effect first

### 1. NPCs: arrivals, slow walks and stops slide or scissor their feet (every story NPC who walks)  · NOW
- **Evidence.** `shots/core/crowd_router_stop.png`: between frames 3 and 6 the back foot slides forward to meet the front one as the stride collapses. `crowd_audit.py` measures the planted shoe sliding at 53 % of ground speed at 0.15 to 0.3 m/s and 33 % at 0.5 m/s. `crowd_walk_035.png` shows a half-walk shuffle.
- **Cause.**
  - The per-page `animate()` (e.g. `beaumont/beaumont.js:619`, `elysium/elysium.js:81`, `observatory/observatory.js:82`, `altair/altair.js:~939`, `siberia/siberia.js:180`, `courtyard/courtyard.js:51`, `classroom/classroom.js:449`, `dorm/dorm.js:483`, `room/dorm.js:413`, `beaumont-street/street.js:527`, `altair-street/street.js:465`) does `c.ph+=dt*max(v,.35)/stride`. Below 0.35 m/s the feet cycle faster than the body moves.
  - It also scales walk weight `ww=v/(WALK*.55)`, so stride amplitude and phase rate are not tied.
  - `router()` (`beaumont/cast.js:59`, `elysium/cast.js:67`) and `walker()` stop dead at 6 or 12 cm (`n.sp=0`, `play(idle)`). The walk weight then fades at 10/s while the phase keeps running at the 0.35 floor.
  - `walker()` (the tray waiters) sets `n.v=0` and plays `traywalk` on clip time, so its feet never match its 0.85 m/s.
- **Fix: one shared `npcStep(c,dt)` to replace the 14 copies.**
  - Advance phase strictly by distance: `ph += dist/stride` with no floor.
  - Shrink the step instead of the cadence at low speed: stride amplitude `~ (v/vclip)^0.5`, cadence takes the rest. Fade into idle only when a foot is down. Fade the walk weight by phase: finish the current half-cycle and land, as `motion.js` `brk` does.
  - In `router()`/`walker()`, brake over about 0.4 s (`v=min(pace, sqrt(2*1.6*d))`) instead of `d*2.2+.25`. Feed the real speed to `animate()`; the waiters should use `walk` phase driven by distance.
- **Files.** A new `opening/people/crowd/npc.js` (fix-school area, so log it as a cross-edit), plus the `animate()` and `router()`/`walker()` lines in the pages above. Those belong to the other session's page owners (fix-libra, fix-sunday, fix-night, fix-school), so each needs a one-line cross-edit. **The `onfoot/dorm.js` and `entercar/demo.js` copies are LATER.**

### 2. NPCs turn by spinning the whole pose on a pin, and crab sideways at corners  · NOW
- **Evidence.**
  - Turning only eases `n.h`: `router` at 7/s, `walker` at 4/s, conversation facing at 3 to 6/s in `beaumont/story.js:348` and `elysium/story.js:304`, `back` at 3/s. The idle or walk pose rotates rigidly about the root and the shoes rotate on the floor.
  - `router()` moves along `dx/d` towards the waypoint while the heading lags, so at each corner the NPC slides sideways relative to its feet.
  - `opening/monday.js:61` does this better: it moves along the heading, caps the turn rate at 4 rad/s and scales speed by `cos(t)`.
- **Cause.** No turning-in-place logic or clip in the crowd path. The models have no turn clip (the 22 are listed below). Eli's library has `turnleft`, `turnright` and `turnround`, but they are carried old clips and are not in the crowd sets.
- **Fix.**
  1. Move along the current heading, not straight at the target, and slow with `cos(error)`, as `monday.js` does.
  2. For standing turns over about 25°, either:
     - drive a short walk-weight "shuffle": phase advanced by `|dθ|·0.18 m`, weight 0.5, as long as the turn lasts; or
     - for story NPCs, use `Motion.actor` (finding 4), which already steps when it turns.
  3. Cap the turn rate near 3 rad/s standing and 5 rad/s walking.
- **Files.** As in finding 1: the shared `npc.js` plus `cast.js`/`story.js` lines per page. NOW, with cross-edits.

### 3. NPC walk cadence is overclocked, and the walk→jog blend is a bent-knee scurry  · NOW (anchors) / LATER (wider clips)
- **Evidence.**
  - `crowd_audit.py`: the model Walk is recorded at 1.00 m/s, 1.85 steps/s and 1.08 m per cycle. The page `WALK=1.35` drives it at 2.50 steps/s (+35 %). Router pace 1.15 gives 2.13 steps/s (+15 %).
  - Between 1.35 and 4 m/s the walk and the Jog (2.35 m/s, 2.67 steps/s) are matrix-blended at a shared phase. At 2.4 m/s that gives 3.56 steps/s with no flight phase and bent knees: `shots/core/crowd_jogblend_24.png`.
  - Walk and Jog do share phase 0 (left foot forward, landing), so the blend has no foot-phase mismatch. The problem is only the stride.
- **Cause.** The fixed stride is `info.dist.walk/run` (`crowd.js:29` `strideW`), and the blend anchors in `animate()` are `WALK=1.35, RUN=4.0`. Human stride grows with speed. `forge()` only gives NPCs the native Walk and Jog (`castkit/cast.py:12` `NATIVE`), while Eli gets widened `brisk`/`run` (`castkit/moves.py:89` `widen`).
- **Fix.**
  - **Now.** Set the blend anchors to the clips' own speeds (walk at 1.0 to 1.1 m/s, jog from 2.35 m/s). Make NPC paces 0.95 to 1.2 m/s, with a per-person ±8 % jitter for variety. Make the walk→jog band narrow (about 1.9 to 2.4 m/s) so nobody holds the 50/50 blend.
  - **Later.** Have `forge()` emit `walkw` (Walk widened ×1.25 with `moves.widen`) and `runw` (Jog ×1.3) for each set, and blend walk→walkw→jog→runw by speed, as `motion.js` `GAITS` does. This needs a `cast.py` re-run (minutes) and rebuilds of every crowd page.
- **Files.** Now: the per-page `WALK/RUN` constants and the router `pace` defaults (cross-edits). Later: `castkit/forge.py`, `castkit/cast.py`.

### 4. Which `motion.js` work helps NPCs most: put the walking story NPCs on `Motion.actor`  · NOW
- **Evidence.**
  - The hook already exists: `crowd.js:31` `setPoseW` uses `c.actor.matrices(S.pose)` when `c.actor` is set.
  - Every `motion.js` feature needed by NPCs (foot lock, braking steps, turn steps, `look()` with chest, neck and head, `stand`/`play` with fades) works for any skeleton that `moves()` has converted. `moves()` takes 2.3 s per model.
  - Cost from `motion_audit.mjs`: 26 to 155 µs per update in node, about 1.0 ms per frame for 30 walking actors. The crowd path costs a few µs.
- **Fix.**
  1. Run `moves()` once per crowd skeleton: the men's set `s` (all its looks share one skeleton; `forge` asserts this), the women `f`, the teachers `t`. Write `motion_s.*` etc. with the clips trimmed to gaits, idle, idle2, talk, sit, sitdown, standup and turn*, about 300 KB instead of 1.1 MB.
  2. Give only the **story NPCs who walk or turn** (`go()`/`router` users, conversation partners, Marina, waiters) a `Motion.actor` with `ground: floorZ`.
  3. Keep background crowds on the cheap path. Add a distance LOD: beyond about 15 m, drop to the crowd path.
- **Small `motion.js` additions that NPCs need**, in priority order:
  1. A `lite` option that skips `_edge`/`_tread` stair probes and the second FK when `ground` is flat or the actor is far.
  2. `faceVelocity`: derive the heading from motion so callers stop crabbing.
  3. The knee-pole fix (finding 6).
  4. The turn-step fix (finding 7).
- **Files.**
  - `opening/people/motion/motion.js`: NOW, with a cross-edit line.
  - The page `cast.js` files: NOW, with cross-edits.
  - The new `moves()` outputs: running `castkit/moves.py` writes no castkit code, only output files under `opening/people/`. The run itself is NOW; any change to `moves.py` is LATER.

### 5. Baked flips in the carried clips: a thigh roll flip on every car entry and exit, a knee kick on every stair  · LATER (castkit) / NOW workaround in `motion.js` `load()`
- **Evidence** (`clip_check.py`, raw quaternions printed):
  - `carin` frames 61→62 and `carout` 36→37: `thigh_l` turns about 180° about its own axis in one frame. The bone direction is continuous but its side axis flips, so the trouser mesh on the left thigh wrings for one frame, every time Eli gets in or out of the 911. Contact sheet: `shots/core/eli_carin.png`. The flip is a roll, so it shows mostly as a mesh twist.
  - `stairsup` frames 7→8: the right shin swings 28° forward in one 60 Hz frame (straight, then kicked). This is a knee kick on every step up.
  - `stairsdown`: the loop seam is 20° (33° in the source) and the ball/toe jumps 20° at frame 27.
  - `startrun` and `turnround` have knee flips (unused clips).
  - All of these are **already in the source** `castkit/old/motion.bin` (same frames, same size). They are inherited, not created by the retarget. A prototype with a continuous-pole `Rig.reach` changed nothing, which proves it.
- **Cause.** The old library data is passed through by `castkit/moves.py:95-98` (`carry`).
- **Fix.** In `moves.py` `put()`, add a clean-up pass:
  1. Unwrap bone roll across frames: when a bone's side axis flips by more than 120° between frames, rotate it by π about its own axis and its child by the inverse. World positions stay exactly the same.
  2. Low-pass the knee swing over ±2 frames where a single-frame step is more than 4× the median.
  3. Cross-fade the last 6 frames of looping stair clips into the first.

  Then re-run `moves()` (2 s) and rebuild the seven pages that pack `motion.*`. As a stop-gap, NOW, `motion.js` `load()` could run the same unwrap over `raw` once at load.
- **Files.** `castkit/moves.py` (LATER), or `opening/people/motion/motion.js` `load()` (NOW, cross-edit).

### 6. `motion.js` leg IK pops at full extension (stop settle step, first stair, kerbs)  · NOW
- **Evidence.**
  - `pop_probe.mjs stop`: at 3.30 s, 0.4 s after stopping, `calf_r` turns 43° in one frame as the settle step lands.
  - `pop_probe.mjs stairs`: `thigh_r` turns 49° and `calf_r` 65° in single frames on the first two treads (2.15 s and 2.32 s).
  - Kerb (15 cm, 1.3 m/s): a 5.5 m/s single-frame sole jump and a 22° thigh snap.
  - `shots/core/eli_stairs.png`, frames 3 to 4: a knock-kneed dip onto the first tread.
  - The native Idle and Speak clips hold the left knee at **0°**, fully locked (`clip_check.py`: `idle` knee L 0/0).
- **Cause.** `reach()` (`motion.js:43-45`) takes the bend plane from the current knee. When the leg is at or near straight, `p` degenerates and falls back to `[0,-1,0]`, so the knee can flip sides between frames. The hard clamp at `stretch=.9995` also snaps a straight leg to bent. The locked-knee idle starts every stop and settle step in that degenerate state.
- **Fix.**
  - Give `Actor` a per-leg memory of the last good bend direction (in model space, relative to the hips' forward). Use it when `pl < 0.12·l1`, and blend between it and the measured one.
  - Soft IK: approach full reach asymptotically from 97 % (the usual soft-IK curve).
  - Add a 3 to 4° knee bend to the base standing pose at update time: rotate `LEG[i]` and `LEG[i]+1` before `_feet`.
- **Files.** `opening/people/motion/motion.js` (NOW, cross-edit).

### 7. `motion.js` turn on the spot: the body turns 77° over planted feet, so the legs cross  · NOW
- **Evidence.** `shots/core/eli_turn.png` (180° in 0.6 s): frames 4 to 7 show the legs crossed and twisted before the steps catch up. `motion_audit.mjs`: up to 11° per frame at the foot, and a single-frame 77° snap when a caller snaps the heading.
- **Cause.**
  - `_feet`: a planted shoe may twist up to `f.y` clamped at ±1.35 rad (`motion.js:122`).
  - Idle steps fire only when `err>1` (`|f.y|/.42`) or after `rest>.12` **and** `|om_|<.15`. So during the turn the second foot waits, and each step takes 0.34 s divided by `(1+.35|om|)`.
  - The library has `turnleft`, `turnright` and `turnround`, with root-rotation `move` tracks, but **nothing plays them** (grep finds no use).
- **Fix.**
  - Allow a step while turning when `|f.y| > 0.45` rad.
  - Alternate feet at `d ≈ .22 s` while `|om_| > 1`.
  - Lower the twist clamp to about 0.9 rad.
  - Optionally, for a standing turn over 70° requested by a caller (`People`, the `go()` facing), play `turnleft`/`turnright`/`turnround` with their `move` driving the heading.
- **Files.** `motion.js` (NOW). The callers that should hand over turns instead of snapping `h` are the page files (cross-edits).

### 8. Soles stay level on slopes: heel or toe 3 cm in the ramp, slipping downhill  · NOW
- **Evidence.** `motion_audit.mjs`:
  - 20 % ramp down: lowest sole 3.3 cm below the floor (5th percentile 3.2 cm), planted slide 90th percentile 0.19 m/s.
  - 10 % ramp up and a 15 % cross-slope are fine (0.3 to 0.4 cm).
  - `shots/core/eli_ramp.png`.
- **Cause.** `_feet` turns each shoe only about the vertical (`tg[i][1]`, `motion.js:138`). The ground height is sampled at the ball only (`motion.js:132`). Nothing pitches the foot to the slope.
- **Fix.** Sample `ground` at heel and ball and pitch the foot (and `ball`) by the difference, limited to ±20°. Raise the hip `low` term to suit. Matters for Elysium's stairs and slopes, the observatory paths and the school grounds.
- **Files.** `motion.js` (NOW).

### 9. Linear matrix blending shrinks NPC limbs in blends, and hand rolls wring the wrists  · NOW (shader or blend) / LATER (clips)
- **Evidence.**
  - `crowd_audit.py`: a 50 % blend of walk/run scales bones down by up to 13 % (fingers), walk/sit by 25 % (hand), idle/walk by 5.5 % (shin).
  - `clip_check.py`: wrist roll in carried clips reaches 87° (`lean`), 72° (`carin`), 62 to 64° (`door`/`pull`), 42 to 44° (`sitdown`/`standup`), 43° (`phone`, right hand). With one forearm bone and linear-blend skinning in `CHVS` (e.g. `beaumont/beaumont.js:593-596`), the wrist collapses at those rolls.
- **Cause.**
  - `crowd.js:26` `sampleW` sums weighted 3×4 matrices: it interpolates between frames and between clips.
  - The per-page skinning is linear-blend (`r0+=bw[i]*B[j]`).
  - `racekit/rider.js:87` already does dual quaternions for route people.
- **Fix.**
  - **Now.** In `sampleW`, blend per bone as quaternion plus translation, then rebuild the matrix. That is about 38 small nlerps, cheap. This removes the shrink. Port `rider.js`'s dual-quaternion skinning into `CHVS` only if the wrist wringing shows at play distance.
  - **Later.** In `moves.py`/`forge.Rig.carry`, give half of each hand's roll to the forearm.
- **Files.** `opening/people/crowd/crowd.js` (fix-school area), the four forks `altair/crowd.js`, `altair-street/crowd.js`, `beaumont/crowd.js`, `siberia/crowd.js` (each page's owner), and `castkit/*` (LATER).

### 10. NPCs in conversation don't turn their heads, and every idle is the same 4 s loop  · NOW
- **Evidence.**
  - `crowd.js:37` `gazeAt` moves only the **eyes** (±0.42 rad).
  - Listeners turn the whole body, pivoting as in finding 2 (`beaumont/story.js:348`).
  - `idle` and `stand` are both the model's Idle (4 s), and `talk` is Speak (2.5 s) for everyone (`castkit/cast.py:12`). `CheckTime` (Eli's `idle2`) never reaches the crowd sets. Nothing varies rate.
- **Fix.**
  - After `setPoseW`, rotate the Neck and Head matrices about their joints toward the speaker: about 35 % neck, 65 % head, yaw clamped to 1.1 rad. `rider.js` `face()` already does this for route people and can be copied.
  - Give each NPC a rate of 0.9 to 1.1× on idle and talk.
  - Add `idle2: 'CheckTime'` to `NATIVE` and switch now and then. This last part is LATER (castkit) plus a re-forge.
- **Files.** `crowd.js` and its forks (NOW, cross-edits); `castkit/cast.py` (LATER).

### 11. Duplication: four animation paths and 14 copies of the NPC step  · NOW (architecture note)
- **Evidence.**
  - `crowd.js` is forked in `altair/`, `altair-street/`, `beaumont/` and `siberia/`.
  - `animate()` is copied in the 14 files listed in finding 1.
  - Legacy 19-bone hero clips with the `STAND` hack: `courtyard/courtyard.js`, `classroom/`, `room/`, `props/hall/`, `beaumont-street/`, `onfoot/`, `entercar/demo.js`, made by `onfoot/src/d2_ual.py`.
  - Route walkers: `racekit/rider.js` `stand()` with phase by distance in `routes/*/people.js:58`. Phase freezes below 0.25 m/s, and walkers move along `dx/d` (a mild crab).
  - Pavement extras in `routes/pisces/along.js` and `routes/regents/crowd.js` play clips on time. They stand still, which is fine.
- **Fix.** Land findings 1 to 3 and 10 as **one** shared `npc.js`, built into every crowd page from its `files.txt` or `build.py`, instead of patching 14 copies. Leave the route walkers and the legacy hero alone this round.

### 12. Gait band cadence in `motion.js` (Eli)  · NOW (anchors) / LATER (wider brisk)
- **Evidence.**
  - `GAITS` (`motion.js:47`) drives brisk at 1.8 to 2.0 m/s, which is 2.55 to 2.83 steps/s on a 1.41 m cycle.
  - Jog at 2.4 m/s drops to 2.38 steps/s, so cadence *falls* as speed rises through the walk→jog switch.
  - The player's walk (`WALK=1.35`) runs at 2.15 steps/s against the recorded 1.85 (+16 %).
- **Fix.**
  - **Now.** Move the anchors: brisk at 1.6, jog from 2.2.
  - **Later.** Widen `brisk` to about 1.6× and `walk` to about 1.3× in `moves.py:89`, then re-run `moves()` (2 s) and rebuild the seven pages.
- **Files.** `motion.js` / `castkit/moves.py`.

### 13. Fingers have one bone each, so grips curl only at the first knuckle  · LATER, low priority
- **Evidence.** The cast skeleton has one joint per finger (`Index.L`, …). `Body.main` maps the old two-bone fingers to one, so `grip('phone'|'handle'|'wheel')` bends only the base. Drivers in races avoid this because `race.py` bakes the curl into the mesh.
- **Fix.** Bake a mid-curl into the hand mesh for the phone and handle moments, or accept it. Noted only.

---

## Clip inventory (the cast's 22 per model, from the .glb files)

| Clip | Where it is used |
|---|---|
| Idle | NPCs (`idle`/`stand`), Eli |
| Walk | NPCs (`walk`/`walkf`), Eli's stroll, walk and brisk (widened) |
| Jog | NPCs (`run`/`sprint`), Eli's jog and run (widened) |
| Speak | NPCs, Eli `talk`/`talk2` |
| Seated | NPCs, Eli |
| CheckTime | Eli `idle2` only |
| SitDown, StandUp | `castkit/cast.py:221` (wave sets), `race.py` (Taurus) |
| Drive, Ride | `race.py` (bakes driver and rider meshes) |
| SteerLeft, SteerRight, LeanLeft, LeanRight, Jump, Guard, Jab, Cross, Hook, Kick, Block, Hit | Not used. The fight clips would suit a shove or scuffle; Jump is unused. |

**Faked or missing for the game:**
- **Turn in place.** The crowd has nothing. Eli has the old turn clips, unused, and uses foot shuffles.
- **Start and stop.** Eli has old start, stop, startrun and stoprun clips, all unused. `motion.js` handles both procedurally and well. The crowd stops dead.
- **Jog.** There is no slow jog; walk and jog are blended.
- **Stairs.** Eli uses carried old clips (with the pops in finding 5). The crowd has nothing, and its feet go through steps.
- **Sit variants.** `sitx`, `sittalk`, `sitglass`, `stool` are carried from the old library.
- **Talk gestures.** One Speak loop for everyone.
- **Look-at.** Eli only (`motion.js` `look`). NPCs move their eyes only.

## Checked and fine

- `motion.js` on flat ground: no sliding at any speed or frame rate.
- Ease functions are exponential (`ease(k,dt)`), so motion does not depend on frame rate. Pages clamp `dt` at 50 ms (game time slows below 20 fps; that is accepted).
- Crowd walk and jog share phase 0, left foot landing.
- No pops in the forged crowd clips; one 2.5° seam in `sittalk`.
- The crowd walk reads grounded from the front (`crowd_walk_115.png`): ±2 cm hip sway, feet under the hips. The toe clears only 2 cm mid-swing, so it reads a little shuffly.
