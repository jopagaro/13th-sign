# fix-npc-clubs: how the people move at Beaumont, Altair, Siberia and the two streets

Movement and animation only. Nobody, no prop and no place was moved: every person still stands, sits, dances and walks where the page puts them, along the same lanes and routes. What changed is how they step, turn, look, fade from one clip to the next and keep time.

Code changes are marked `motion-npc-clubs:`. One edit outside my area, logged in `CROSS-EDITS.md`: `altair-one/adapt.py` now fills the new include marker too.

## The shared step: `people/npcstep.js` (new)

`const NPC=(()=>{...})()`. It sits beside the crowd engine (`/*#npcstep.js*/` straight after `/*#crowd.js*/`) and uses the page's `SC` and `CROWD`. It also works for the old one-skeleton hero if you pass `{info}`. What it provides:

| call | in place of | what it does |
|---|---|---|
| `NPC.step(c,dt[,{info}])` | the page's `animate(c,dt)` for anyone who isn't Eli | **Phase:** advances only by distance travelled, over the stride the blended legs really take, so slow walking means shorter steps rather than quicker ones. The old `max(v,.35)` floor (sliding below 0.35 m/s) is gone. **Starting off:** the walk joins as the feet pass each other. **Weights:** they change mostly while the feet pass and least while both are down, so a planted foot is not pulled about. **Clip changes:** any change, including a page writing `c.clip=` directly, crossfades over 0.4 s. A new looped clip starts at the person's own phase, and sit-down/stand-up play once and hold. **Idle:** each person has their own rate (0.9–1.1×), so nobody breathes in step. **Turning on the spot:** measured from heading changes, it brings in a shuffle step. **Walk/jog:** the blend is smoothstepped between 1.5 and 2.1 m/s, so walkers no longer scurry. **Head:** looks toward `c.heed` (a person or a point). |
| `NPC.pose(c)` | `setPoseW(c)` | Clips are blended as **quaternions**. Joints are placed down the chain from the root, so a blend never shortens a bone (before, a limb lost up to 22% of its length in a blend). Then the chest turns 0.2 of the head yaw, the neck 0.3 and the head 0.5. Yaw is capped at ±1.15 rad, pitch between −0.32 and +0.28. While nobody is being looked at, the head drifts slightly on its own. Supports `c.walkClip` (the tray walk), `c.calm` and `c.build`. |
| `NPC.walkTo(n,x,y,dt,{pace,last,brake,cap})` | routers that slid toward a point | Moves along the heading at a capped turn rate, slows by cos² of the heading error (no crabbing round corners) and **brakes** into the last point (√(2·a·d)). For the last 0.3 m it blends straight onto the mark. Returns the distance left. |
| `NPC.turn(n,to,dt,{cap,k})` | `n.h+=angd(...)*ease(k,dt)` | Eased turn with a capped rate. Together with `step`'s shuffle, the person turns on the spot by stepping. |
| `NPC.face(c,q,dt,{dead})` | ring-face code that spun the whole body | Sets `c.heed`. The body turns only once the speaker is outside a dead zone; otherwise the head and shoulders do the work. |
| `NPC.pace(c,k)` | hard-coded 1.15 m/s | The person's own clip walk speed (distance ÷ duration of their set's walk, or their tray walk) × a personal factor (0.95–1.07) × k. In practice 0.87–1.06 m/s. |
| `NPC.beats(bpm,dur,slow)` | `BEAT/8` or `BEAT/4` written by hand | Picks a dance loop of 2, 4 or 8 beats closest to the clip's own length. It leans toward the slower choice, because a clip played fast looks frantic (at drum-and-bass tempo people dance half-time), and leans further for a slow clip (sway). |

Memory: the quaternion tables are built once per set and cached on the set: 0.7–0.9 MB each. Page size grew about 13 kB per page.

## Per page

- **Beaumont** (`beaumont/beaumont.js`, `cast.js`, `story.js`, `build.py`)
  - `animate` → `NPC.step`; `poseOf` → `NPC.pose`.
  - Waiters use the tray walk (`walkClip='traywalk'`) at their real speed via `walkTo`. While held for Eli they brake instead of stopping dead.
  - Routers use `walkTo` and only brake at the last point.
  - Party couples advance by gated time with less drift (0.12/0.10 instead of 0.35/0.28) and turn back by `NPC.turn`.
  - Talk rings: listeners `heed` the speaker and turn their body only past a dead zone. Seated people and anyone on 'slow' don't turn their body. `disperse` clears `heed`.
  - The `story.js:66-68` clip pops are now crossfades, because `step` fades every clip change.
  - `sitAll` is unchanged: I tried walking the dinner stragglers all the way to their chairs and reverted it, because it changes who is where during the dinner talk (see "What's left").
- **Siberia** (`siberia/siberia.js`, `build.py`)
  - Crowd → `NPC.step`/`NPC.pose`. Eli keeps his own code.
  - Ring listeners `heed` the speaker; people on stools and chairs don't swivel.
  - `n.back` → `NPC.turn`.
  - Dancers use `NPC.beats` with the music's own BPM when the club cue plays, 140 otherwise. Before, the men were in half-time and the women in full-time.
  - The two lane walkers keep their own pace, brake to the end, turn round by steps, and change lane for Eli by steering, not by sliding sideways.
  - `stroll` (Theo and others) → `walkTo`.
- **Altair** (`altair/altair.js`, `build.py`)
  - Crowd → `NPC.step`/`NPC.pose`.
  - Dancers use `NPC.beats(174,…)` with offsets snapped to quarter beats (the offsets were 0.1/0.7, off the beat).
  - Dancers making room for Eli (`aside`) move at most 0.3 m/s, eased. They used to glide at up to 1.8 m/s.
  - Walkers move as at Siberia.
- **Altair Street** (`altair-street/street.js`, `build.py`)
  - Crowd → `NPC.step`/`NPC.pose`.
  - Lane walkers move as above, at their own pace instead of 1.15 m/s.
  - Aria looks at Eli with her head and turns to him by steps instead of an ease-spin.
- **Beaumont Street** (`beaumont-street/street.js`, `build.py`, old hero skeleton)
  - The walker uses `NPC.step(c,dt,{info})` (no 0.35 floor, crossfades, own idle rate) and walks like the others at the hero clip's own pace.
  - The pose stays the page's own: there is no bind data for the quaternion path.
- **Altair One** (fix-night's Friday page) builds from altair.js and street.js, so it gets all of the above through the one-line `adapt.py` include.

## Evidence

Shots are in `docs/motion/shots/npc-clubs/{before,after}/<job>/` with contact sheets `<job>.jpg`, plus `ring-compare.jpg`, `s-floor-compare.jpg` and `a-dance-compare.jpg`. Tools are in `docs/motion/tools/npc-clubs/`:

- `film.mjs` + `probe.js`: frames and per-frame soles. Run through `slot.sh`.
- `slide_log.py LOG`: planted-sole slide per person.
- `slide.mjs`: node harness, old step vs new on the real clips.

Harness, `node docs/motion/tools/npc-clubs/slide.mjs` (Beaumont men's set; planted-sole slide in m/s, med / p90 / max):

| case | old | new |
|---|---|---|
| steady walk | 1.15 m/s at 2.20 steps/s (clip 1.85) | 1.03 m/s at 1.96 steps/s |
| setting off | .094 / .850 / 1.04 | .098 / .178 / .213 |
| arrival | .016 / .221 / .617 | .083 / .232 / .342 |
| 90° corner | crab 79°, max 1.53 | crab 0°, max .49 |
| slow walk 0.3 m/s | .158 / .169 / .176 | .007 / .058 / .077 |
| standing 150° turn | p90 .45, max 1.15 | p90 .36, max .59 (steps round) |
| shortest bone in a 50/50 blend (idle/walk, walk/run, sit/walk) | 92 % / 88 % / 78 % | 100 % / 100 % / 100 % |

In the pages, through `slot.sh` (planted-sole slide in m/s, med / p90 / max):

| page / person | before | after |
|---|---|---|
| Beaumont, Lyle routed across the hall | .057 / .341 / **2.16** | .052 / .367 / .685 |
| Beaumont, waiter w2 (tray) | .277 / 1.36 / **1.54** | .114 / .466 / .576 |
| Beaumont, ring: Grant | .102 / .370 / .466 | .090 / .188 / .281 |
| Beaumont, ring: Coralie | .060 / .244 / .323 | .058 / .175 / .237 |
| Beaumont, ring: Alexander (clip pop) | .048 / .493 / **2.14** | .155 / .242 / .306 |
| Siberia, lane walker | .133 / .180 / .367 | .021 / .126 / .228 |
| Siberia, Theo strolling | .087 / .604 / **4.66**; turns snap at 20.8 rad/s | .060 / .236 / .704; turn ≤ 2.8 rad/s, 1.35 → 1.05 m/s |
| Altair Street, lane walker | .048 / .265 / .666 at 1.15 m/s, 2.34 steps/s | .020 / .171 / .210 at 0.87 m/s, 1.80 steps/s |
| Altair, dancer making room | glides up to 1.76 m/s | ≤ 0.30 m/s |

Dance tempo (all dance clips here are 1.88 s; speed = clip played vs as made):

| page | old | new |
|---|---|---|
| Siberia, 140 BPM | women ×1.09, men ×0.55 | everybody dancing ×1.09; sway ×0.55 |
| Siberia, 170 BPM | women ×1.33, men ×0.66 | everybody ×0.66, half-time |
| Altair, 174 BPM | everyone ×0.68 | same, now on the beat |

Load and play checks:

- Every changed page was rebuilt with its own `build.py`: Beaumont 25.7 MB, Siberia 43.3 MB, Altair 41.5 MB, Altair Street 19.0 MB, Beaumont Street 6.8 MB, Altair One 20.5 MB. Each is within about 13 kB of its earlier size.
- Each page loaded and ran its jobs with no page errors.
- Altair One (`#alone&m=friday&s=altair`) loads into Friday at Altair with its objective and runs 9 s (`after/one-load`).
- Beaumont story steps: see "Story run" below.

## Story run (Beaumont)

Each Saturday step at Beaumont (`#alone&m=saturday&s=libra`, `libra-dinner`, `libra-after`, `libra-leaving`) was loaded into the rebuilt page and run for 30 s of game time, with Space pressed every second to move the lines on. Job: `tools/npc-clubs/j-story.json`, log: `after-story.log`, frames: `shots/npc-clubs/after/story-*`. No page errors in any step.

- **libra-dinner:** the ring of 12 gathers, the dinner talk plays, and the 14 people on routes arrive and sit (14 → 2 still moving).
- **libra-after:** people disperse and settle (9–12 on routes, down to 3).
- **libra and libra-leaving:** the hall runs.

One thing seen, not mine: in the dinner run (frames 024 and 028 of `story-libra-dinner.jpg` and `story-libra-dinner2.jpg`), the table camera passes through a guest's jacket while Eli goes to his chair. It happens the same with and without my `sitAll` trial. That is the talk/table camera (fix-clipping), so I left it and am flagging it here.

## What's left

- **Aside without stepping:** Altair dancers making room still move (now ≤ 0.3 m/s) with dance feet, not stepping. `c.shuffle` exists for this, but blending walk into a dance clip looked worse in my tests.
- **Turns on the spot are shuffles, not true foot-planted steps.** That would need foot IK or turn clips in the castkit sets. Standing-turn slide is down (max 1.15 → .59 m/s) but not zero.
- **Arrival p90 is unchanged (~.23 m/s);** the bad cases (max .62 → .34) are cut. A stop clip would close the last step.
- **Talk gestures:** NPCs already play 'talk' where the page asks for it. There is no separate gesture clip in these sets to layer on.
- **Seated people settling in** uses the crossfade into 'sit'/'stool' (0.4 s) plus the one-shot hold for `sitdown`. The pages here mostly don't play `sitdown`, so sitting is a fade, not a lowering.
- **Beaumont Street** has no bind data, so it keeps linear matrix blending and has no head look.
- **Beaumont dinner (`story.js` `sitAll`):** diners still on their route from the salon when the talk starts are still put behind their chairs (as before), then walk the last step and sit. Walking them the whole way (tried, then reverted) avoids that jump, but it keeps about 12 people crossing the dining room for about 20 s of the talk. It is a one-line change in `sitAll` if wanted: drop the `Object.assign(n,{x:b[0],y:b[1],z:.3})` jump and call `go(n,[...(n.route?n.route.map(p=>p.slice()):[]),[q.x,q.y]],…,{pace:n.route?NPC.pace(n,1.2):.9,…})`.

## How the later pages adopt it (opening/school crowd, Elysium, Observatory, classroom, courtyard)

1. In the page's `build.py`, add `'npcstep.js':(root/'people'/'npcstep.js').read_text()` to whatever fills `/*#…*/` markers. For a `/*code*/`-style build, chain `.replace('/*#npcstep.js*/',…)` after the code is put in. The file itself contains no `/*#` text, so recursive includers are safe.
2. Put `/*#npcstep.js*/` on the line after `/*#crowd.js*/`. It needs `SC` and `CROWD` to exist by the time it is called, not when it loads.
3. `function animate(c,dt){if(isW(c)&&c!==player)return NPC.step(c,dt); …old code for Eli…}` and `setPose`: `if(isW(c))return c===player?setPoseW(c):NPC.pose(c);`. Keep Eli on his own path (motion.js / actor).
4. **Walkers:**
   - Replace `x+=dx/d*s` sliding with `NPC.walkTo(n,x,y,dt,{pace:NPC.pace(n),last})` and set `n.v` from the real position change.
   - Lane walkers: steer with `NPC.turn(n,atan2(lane-n.x,dir*1.6),dt,{cap:1.4,k:3})` and move along `sin/cos(n.h)`.
   - Brake with `min(pace,sqrt(2*1.4*left))`.
   - At the end, `n.v=0` and `NPC.turn(n,th,dt,{cap:2.2})` while they wait.
5. **Talks:** for listeners, `c.heed=speaker` plus `NPC.face(c,speaker,dt,{dead:.45})` (skip the body turn when seated). Clear `heed` when the talk ends.
6. **Dancers:** `n.idle=BEAT/NPC.beats(bpm,durOf(n),n.clip==='sway')+offset`, with the offset in quarter beats.
7. Writing `c.clip=` directly is fine: `step` notices and crossfades. For a deliberate instant cut, set `c.mixT=0;c.clip0=<old>` yourself, as `play()` does.

The opening's own `opening/people/crowd/crowd.js` / `motion.js` (fix-school-2) were not touched. These pages use that crowd.js unchanged; `npcstep.js` only replaces `animate`/`setPose` for the crowd.
