# Movement audit: everyone who is not the player (audit-npc, 23 Dec 2026)

This is an audit only. No game files were changed.

**Scope rules from the lead, applied here.** Fixes change *how* people move: blending, timing, gait rate, look-at, gestures, pacing, phase and speed variety. They never change *where* people, props or places are. Anything that can only be fixed by moving something is listed under "Needs a placement change". Files that are free for the fix wave now: `routes/libra`, `beaumont/`, `beaumont-street/`, `routes/aquarius`, `routes/keep-up` (not academy.js or pass.js), `routes/leo`, `routes/virgo`, `altair/`, `altair-street/`, `siberia/`. Findings whose fix lives anywhere else are marked **later**. Stealth and fix-clipping's files (`onfoot/**`, `entercar/**`, `stealth/**`, `opening/shell.js`, castkit walking code) are in the last section.

**How it was judged.** Driver: `docs/motion/tools/npc/film.mjs`. It takes over the page's clock (`performance.now` and `requestAnimationFrame`) and steps frames by hand at 1/30 s, or it uses a page's own `demo.shot({steps})` hook. Every run went through `slot.sh`. Contact sheets come from `docs/motion/tools/npc/sheet.py`. Shots are in `docs/motion/shots/npc/`. Logs with per-frame numbers (position, `p.v`, clip weights, walk phase) are in `docs/motion/tools/npc/*.log`. The numbers are the strongest evidence, because the films are small and dark.

**Is a fix needed in `opening/people/motion/motion.js`?** **No.** `Motion.actor` drives only Eli: People.step in `opening/people/people.js`, EliActor in `opening/people/actor.js` (used by Beaumont, Altair and Siberia), and the hand-on-door code. No NPC goes through motion.js. Every NPC is posed by sampling clips: `setPoseW` in `opening/people/crowd/crowd.js` and the clubs' copies of it, or `RIDER.stand` in `racekit/rider.js` on the route pages. All the fixes below belong in the per-page walker and talk code, or in the crowd `animate()`. Two of them would be easier if the cast had more clips, which is castkit export work (findings 9 and L2).

---

## Ranked findings (worst first)

### 1. Route walkers: the body glides at full speed while the legs ramp up, and it stops dead while the legs keep stepping (8 copies of one walker)
- **What I saw.** I made a test walker on Virgo's kerb (`w_vera`, speed 1.2) and sent her 6 m along, round a corner and to a stop. Log: `virgo2.log`. Sheets: `shots/npc/virgo-synth-start.jpg` (1/30 s frames) and `virgo-synth-key.jpg`.
  - From the very first frame her position moves 0.04 m per frame (1.2 m/s). Her walk weight is then only 0.30, 0.44, 0.56, 0.65… and stand is 0.70, 0.56…
  - So for about 0.25 s she slides sideways in a near-standing pose, feet together (frames 001–005 of `virgo-synth-start`).
  - At the end she covers the last 0.35 m and is at 0 m/s within 2 frames, while `p.v` and the walk weight decay over about 0.3 s. The walk phase also freezes once `p.v` < 0.25 (phase 8.02 → 8.03). The legs end in a frozen half-stride blend, not a planted stop.
- **Pages.** Every route page with people on foot: Virgo (kerb, walk, gates), Libra (steps, valet), Leo (plaza, intoAltair), Aquarius (garage), and **later** Rivalry, Cancer, Capricorn, Taurus, Scorpio.
- **Cause.**
  - `routes/virgo/people.js:43`: `st=min(d,sp*h*k)`. Position jumps straight to the target speed. There is no acceleration, and no braking except in the last frame.
  - `:45`: `p.v=ease(p.v,move,10,h)`. Only the animation speed is smoothed, so the body and the legs disagree.
  - `clips()` `:36`: the phase advances only `if p.v>.25`.
  - The same code is at `routes/libra/people.js:43-50`, `routes/leo/people.js:34-42`, `routes/aquarius/people.js:51-58`, and **later** `routes/{rivalry:39,cancer:42,capricorn:48,taurus:60}/people.js` and `routes/scorpio/story.js:47`.
- **Fix (one change, pasted into each copy).**
  - Give the walker a real speed with limits: `p.vs+=clamp(sp*k*arrive - p.vs, -2.4*h, 1.8*h)`, where `arrive=min(1,sqrt(2*2.4*max(0,dEnd-.05))/sp)` on the last point. Then `st=min(d,p.vs*h)`.
  - Set `p.v=st/h` directly (or ease at about 25 instead of 10), so the legs read the speed the body really has.
  - In `clips()`, advance `ph.walk` by `p.v/stride` whenever `w.walk>0.01`, with no 0.25 threshold. On the stop, let the phase run on to the next foot-plant (0 or 0.5) before freezing it.
  - Mark it `// motion-npc:`.
- **Files.** Free now: `routes/virgo/people.js`, `routes/libra/people.js`, `routes/leo/people.js`, `routes/aquarius/people.js`. Later (fix-satday / fix-sunday / fix-night): the other five.

### 2. Every route NPC walks too fast for their clip: legs cycle at 1.3–1.7× the authored cadence (scurrying)
- **What I saw.**
  - The cast's walk is about 1.0–1.15 m per cycle over 1.083 s (`racekit/media/cast/*.json` `stride` and `clips.walk`). That makes the authored walking speed about 0.87–1.06 m/s: Eli 1.01, Vera 0.94, Naomi 0.87, Charlie 0.96, Conrad 1.04.
  - The walkers' default `speed` is 1.3–1.4. Overrides go up to 1.45 (Naomi, valet) and 1.75 (Leo's `intoAltair`).
  - In the Virgo test the phase advanced 1.18 cycles/s against an authored 0.92 (1.28×). Naomi at 1.45 m/s cycles at 1.67×, about 185 steps a minute. Feet do not slide, but everyone hurries with tiny quick steps.
  - The same is true in the opening (walk dist 0.992 m per 1.083 s against `go(...,1.25)`, 1.36×) and in Beaumont (`pace` 1.15 against 0.92, 1.25×).
- **Cause.**
  - `person(...{speed:1.35})` defaults: `routes/virgo/people.js:27` (1.3), `libra/people.js:32` (1.35), `leo/people.js:27` (1.4), `aquarius/people.js:34` (1.35).
  - Overrides: `aquarius/story.js:88-91`, `libra/story.js:38`, `libra/steps.js:62-64`, `leo/story.js:288` (1.75).
  - Beaumont: `beaumont/cast.js:56` (`pace 1.15`).
- **Fix (pacing, not placement).**
  - Default `p.speed` to the model's own speed times a per-person factor: `p.speed??=I.stride/I.clips.walk[2]*(.97+.14*hsh(s,x))`. That gives about 0.9–1.1 m/s and speed variety for free.
  - Where a beat needs someone faster, blend toward `run` above about 1.3× rather than over-speeding the walk: `wr=clamp((v-1.15*vn)/(1.6*vn),0,1)`.
  - Check story waits after the change. Calls like `until(()=>!p.go, 6000..14000)` time out and snap on (finding 6). Walks get about 25 % longer, so raise any timeout that is close.
- **Files.** The same `people.js` copies, the `story.js` overrides, and `beaumont/cast.js:56`. Opening `go()` defaults (`opening/saturday.js:13`, `sunday.js:26`, `monday.js:61`, `blacktie.js:17`, v 1.25): **later** (fix-school).

### 3. Eli, when the script walks him, has his legs at half speed (big foot-slide): `walk()` and `stepPerson()` fight over `p.v`
- **What I saw.** Libra, step `libra-steps`. The script walks Eli out of the door and down the front steps.
  - He moves 1.17–1.2 m/s (s/x per frame in `libra.log` and `libra2.log`), yet `p.v` sits at **0.62** for the whole walk.
  - The walk phase therefore runs at about half the rate it needs, and his feet skate about 0.55 m every second.
  - Shots: `shots/npc/libra-steps-game.jpg` (game camera) and `libra-steps-game-z.jpg`.
- **Cause.**
  - `routes/libra/story.js:98` `walk()`: `if(W.talking||W.busy||p.auto||!n){p.v=ease(p.v,0,10,h)...}` runs every frame.
  - Then `peopleStep` → `stepPerson` eases `p.v` back toward the real speed (`people.js:50`). The two eases settle at about half.
  - The same pattern exists where `walk()` eases `p.v` to 0 during `W.busy` or `p.go`:
    - `routes/virgo/story.js:321` (gates, getting into the car)
    - `routes/aquarius/story.js:107` (the sit beat, the 911)
    - **later**: `rivalry/story.js:322`, `capricorn:77`, `taurus:76`, `sagittarius:90`, and `scorpio:301`, which tests `p.go` explicitly, so it is certain there.
  - Leo (`leo/story.js:65`) and Cancer (`:92`) already return early on `p.auto`, so they are fine.
- **Fix.** At the top of each `walk()`: `if(p.auto||p.go||p.ride)return 0;`, before the easing line. It is one line per file. It is Eli, but the bug is in the NPC walker hand-off, so it is listed here. Tell audit-player.
- **Files.** Free: `routes/libra/story.js`, `routes/virgo/story.js`, `routes/aquarius/story.js`. Later: the other route `story.js` files.

### 4. Turning on the spot is a pin pivot, up to 180° in about 0.5 s, with feet still (route walkers and club walkers)
- **What I saw.**
  - In the Virgo test the walker arrives and turns to her `face` (−π/2). Her heading goes 1.53 → 0.49 → −1.17 rad over 12 frames at 1/30 s, with the walk weight already near 0 (`virgo2.log` f96–f108; `virgo-synth-key.jpg` bottom row). The whole body spins on the stand pose.
  - The same happens with `p.aim=…` after every `walkTo(...,face)` and at every talk (`e.aim=pm`, `t.aim=e`, …).
  - Corners over about 90° also stop and spin, because `k=cos(...)*1.2` drops the speed to 0 while `p.a` swings at rate 7.
- **Cause.**
  - `routes/virgo/people.js:44` `p.a+=wrap(tg-p.a)*min(1,h*4)` (and the `:43` `*min(1,h*7)`). These are exponential, so the start is the fastest part, and nothing steps.
  - The same is in `libra/people.js:49`, `leo/people.js:41`, `aquarius/people.js:57`, Libra `steps.js:105` (`e.a+=...*.22` loop), and the club walkers: `altair/altair.js:1025` and `siberia/siberia.js:459`, which turn 180° at `dt*4` while waiting at each end; Beaumont ring facing `beaumont/story.js:348` `face(c,q,k)` and Siberia's `siberia/siberia.js:447-449`.
- **Fix.**
  - Turn at a capped rate with ease in and out: `om=clamp(e*5,-2.6,2.6)`, smoothed.
  - While `|om|>0.5` and `v<0.4`, blend the walk clip in at weight `min(.55,|om|/3)` and advance `ph.walk` by `|om|*h*.22`. That is "steps on the spot", the same idea `dorm/dorm.js:486` already uses for the hero skeleton (`c.tr`).
  - For corners over 100°, plan a short arc: keep `k>=.35` while turning, so they round the corner instead of stopping.
- **Files.** Free: the route `people.js` copies above, `routes/libra/steps.js`, `altair/altair.js`, `siberia/siberia.js` (club walkers and ring facing), `beaumont/story.js` and `beaumont/beaumont.js` (ring facing). Later: the other route copies.

### 5. Beaumont (Libra dinner): every line of dialogue pops speakers and listeners between stand, talk and glass, and between sit and sittalk, with no blend
- **What I saw.** Read in code. `beaumont/beaumont.js:622` `play()` crossfades (sets `clip0`, `mixT=0`), but the conversation code sets `n.clip=` directly. `setPoseW` (`beaumont/crowd.js:28`) only blends when `mixT<1`, so the pose snaps on the first frame of every line and again when the talk ends. `idle` is not reset either, so the new clip starts at the old clip's time, which is a random frame.
- **Cause.** `beaumont/story.js:66-68` (ring speaker, listener and seated loops, plus the `.then` reset). `beaumont/story.js` has 18 direct `.clip=` writes.
- **Fix.** Either route those writes through `play(n,clip)`, or do what `siberia/siberia.js:186` (fix-night) now does in `animate`: `if(c.clip!==c.was){if(c.was){c.clip0=c.was;c.idle0=c.idle;c.mixT=0}c.was=c.clip}`. That is one line in `beaumont/beaumont.js:619-620` and catches every direct write. Siberia already has it. Check `altair-street/street.js` (one direct write) and `beaumont-street/street.js`.
- **Files.** `beaumont/beaumont.js`, `beaumont/story.js` (free).

### 6. NPCs blocked by someone or something walk straight through after 1.2 s; timeouts let beats walk on through
- **What I saw.** Read in code. `stepPerson` waits 1.2 s when `free()` refuses the next step, then moves anyway. That is ghosting through a table, a car or the player. (The clipping audit filmed Rivalry examples: `docs/polish/audit-clipping.md`.)
- **Cause.** `routes/virgo/people.js:43` `if(p.wait>1.2){p.s+=...}`. The same is in all copies (the `wait>1.2` lines listed above). Also `p.wait` is never reset after a free step, so after one block it stays above 1.2 and ghosts every later block at once.
- **Fix (behaviour, not placement).**
  - Reset `p.wait=0` on every free step.
  - When blocked, try a sidestep of ±0.35 m and ±0.6 m across the walking direction (the first free one) before waiting. Only after 3 s, and only if `p.ghost` is allowed by the beat, go through.
  - While waiting, set `move=0` so the legs stop, and look at the blocker (`p.look=blocker`).
- **Files.** The free route `people.js` copies; the others later.

### 7. Leo: NPCs never gesture when they talk (the talk clip is never chosen)
- **What I saw.** Read in code. In `routes/leo/people.js:43` the clip chooser is `p.v>.25?(run?'run':'walk'):p.want`. `p.talk`, which `leo/story.js:45-46` sets per line, only drives the jaw (`:55`). Aria, Bianca, Leo and Coralie stand still with moving jaws through every Leo talk (`sat-aria`, `sat-car-or-bike`, the plaza).
  - Eli's own chooser `eliClip` (`leo/story.js:381`) does use `talk`, so Eli gestures and they don't.
  - Virgo, Libra and Aquarius do use it (`clips()` `p.talk&&I.clips.talk&&p.want==='stand'?'talk'`).
- **Fix.** In `leo/people.js:43`: `clip=p.v>.25?(run?'run':'walk'):p.talk&&I.clips.talk&&p.want==='stand'?'talk':p.want`. Also blend at 5 rather than 7 for talk on and off, so per-line flicker is soft.
- **Files.** `routes/leo/people.js` (free).

### 8. Beaumont waiters: the tray-walk cadence is not tied to speed, so they skate when they start, slow, or stop for Eli
- **What I saw.** In the Beaumont party (`beaumont-party` log) w1 starts at frame 48: `sp` 0.76 and 0.84 with `traywalk` running at a fixed `idle` rate. Each waiter ramps `sp` 0 → 0.85 with `ease(5)`, slows near every point (`min(1,d/.5+.25)`), and stops dead when Eli is within 1 m in front. The clip keeps its own 1.12 s cycle until `sp<.12`.
- **Cause.** `beaumont/cast.js:50-54` `walker()`: `n.v=0` is forced and `play(n,sp>.12?'traywalk':'tray')`. `animate` advances `c.idle` by `dt/dur` (`beaumont/beaumont.js:620`), so the phase knows nothing of `n.sp`. traywalk is authored at 0.985 m per 1.12 s, about 0.88 m/s.
- **Fix.** Drive traywalk by distance: in `walker()` set `n.v=n.sp`. Either sample traywalk through the walk slot (a `c.walkClip='traywalk'` that `setPoseW` uses in place of `'walk'`, with `strideW` reading `dist.traywalk`), or advance `n.idle+=n.sp*dt/0.985` directly while the clip is traywalk. Also ramp `go` with a small acceleration cap, as in finding 1.
- **Files.** `beaumont/cast.js`, `beaumont/crowd.js` (free).

### 9. NPCs pop between standing and sitting (no sit-down or stand-up), or snap into a seat
- **What I saw.** Read in code.
  - School cast sets have no `sitdown` or `standup` clips (`opening/people/cast/s.json`, `t.json` clips: idle, lean, run, sit, sittalk, sitx, sprint, stand, talk, walk, walkf). Every NPC who sits in the school swaps `clip:'sit'` in place, sometimes with an instant `x/y` shift. Example: `opening/saturday.js:57`, where Charlie's walk ends with `Object.assign(B.CHARLIE,{x:5.34,y:1.5,h:-PI/2,clip:'sit'})`, a 0.1–0.3 m teleport plus a pose pop.
  - Beaumont does have them (`sitdown`, `standup`), but `beaumont/story.js:211` `sitAll` teleports anyone still walking to behind their chair (`Object.assign(n,{x:b[0],y:b[1],z:.3})`) before they sit.
  - Route walkers sit through `p.w={sit:1}` (`routes/virgo/story.js:315`, `aquarius clips()` `p.once` sets weights with no blend: `aquarius/people.js:47`).
- **Fix.**
  - Beaumont (free): in `sitAll`, instead of the teleport, give the walker `pace` 1.6 for the remaining route and `sitdown` on arrival.
  - Aquarius (free): blend `once` clips in over 0.15 s (`p.w[k]=ease(...,on,14,h)` rather than `=on`).
  - School (**later**): castkit's `vineyard()` in `castkit/race.py` already makes `sitdown` and `standup` for the v_* walkers. Export the same pair for the `s`, `t` and vera sets, and play them in `go()` endings and `pose(k,'sit')`. This is the cast's own skeleton and clips, as the standing decision requires.
- **Files.** `beaumont/story.js`, `routes/aquarius/people.js` (free); castkit export plus `opening/*.js` (later).

### 10. Club walkers slide sideways to dodge Eli, and Siberia's strollers crab while turning
- **What I saw.** Read in code.
  - Altair and Siberia corridor walkers change lane with `n.x+=(lane-n.x)*min(1,dt*2)` while the heading stays at 0 or π. When Eli is near they glide up to 0.35 m sideways with a straight-ahead walk cycle.
  - Siberia `stroll()` moves toward the target `(dx/d)` while the heading eases at rate 8, so on every turn the body crabs.
  - Altair dancers' `aside()` glides them up to 0.55 m out of Eli's way with the dance clip running (`altair/altair.js:1008`).
- **Cause.** `altair/altair.js:1025-1026`; `siberia/siberia.js:459-460`; `siberia/siberia.js:464-468` (`stroll`); `altair-street/street.js:617-618` and `beaumont-street/street.js:594-595` (the same lane code).
- **Fix.**
  - Make lane changes a heading change: aim at `(lane, y+dir*1.2)`, turn toward it at a capped rate, and move along the heading (`x+=sin(h)*v*dt`).
  - In `stroll`, move along `h`, not along `dx/d` (as `beaumont/cast.js:54` `walker()` does).
  - For `aside()`, cap the glide at 0.25 m/s and add a step: walk weight `min(.5, speed/0.5)`.
- **Files.** `altair/altair.js`, `siberia/siberia.js`, `altair-street/street.js`, `beaumont-street/street.js` (all free).

### 11. Leo: Leo comes down the column's steps by sliding his height on a flat walk
- **What I saw.** Read in code; not filmed. In `intoCar('leo')` Leo walks off the column. `p.z0` drops at a constant 0.55 m/s while the flat walk clip plays at full rate, so his feet float above, then sink into, each riser.
- **Cause.** `routes/leo/story.js:379` (`p.z0=max(g,p.z0-h*.55)`), set by `:148`.
- **Fix.** Make the descent follow the steps: `p.z0=groundZ(p.s,p.x)` eased at about 14 (the step profile from `groundZ`). Slow the walk to 0.75 of the speed with a 10 % shorter stride for the stairs, as `Motion.STAIRS` does for Eli. If `groundZ` has no steps there, at least scale `ph.walk` so that one cycle covers two risers.
- **Files.** `routes/leo/story.js` (free).

### 12. Altair: dancers dance at 0.68× speed, half-time against the music; men in Siberia always half-time
- **What I saw.**
  - Altair dancers use `n.idle=BEAT/8+n.dance`. The dance clip is 1.875 s, 4 beats at 128 BPM, so one loop is stretched over 8 beats at 174 BPM (2.76 s): 0.68× authored. They read slow and floaty against a drum-and-bass track. In `altair-dance` they move, with some phase variety: offsets 0, 0.5, 1.1, 1.7 and two clips.
  - Siberia women `dance` use `/4` (1.33×, on the beat), but `sway` and every man use `/8` (`siberia/siberia.js:458`). The two clubs disagree, and Siberia's men are half the women's speed.
- **Fix.** Altair: `n.idle=BEAT/4+n.dance` for `dance`, keeping `/8` for `sway`. Siberia: base `/4` vs `/8` on the clip, not on `n.model==='m'`. Add a small per-dancer energy factor (`n.big`, as `groove()` has) to vary hip and arm range. Everyone stays on the beat.
- **Files.** `altair/altair.js:1024`, `siberia/siberia.js:458` (free).

### 13. Beaumont slow-dancing couples glide: root drift and spin without steps
- **What I saw.** Read in code; the film's camera was outside the room. `party()` turns each couple at `c.w` (0.13–0.16 rad/s) and drifts their middle ±0.35/±0.28 m on sines. The `slow` clip plays in place, so the pair slides round the floor at up to about 0.1 m/s.
- **Cause.** `beaumont/cast.js:47` (`party`), `:36` (COUPLES).
- **Fix.** Cut the drift to ±0.12 m. Phase-lock the drift and the turn to the `slow` clip's step beats (`u` from `c.a.idle`, 4.6 s per cycle), so the root moves only during the clip's weight shifts. It does not change where the couples dance.
- **Files.** `beaumont/cast.js` (free).

### 14. Conversations on route pages: heads turn to the speaker, bodies only when the story says, and the head can reach 63°
- **What I saw.** Read in code. This is the better part: `faceStep` (`virgo/people.js:47-53`, the same in all copies) turns the head to `W.speaker` and eases at 3.4, with idle head drift and blinks.
  - The head turn is clamped at ±1.1 rad (63°), and the body never follows unless a beat sets `p.aim`. Listeners to the side or behind twist their necks to the limit.
  - Listeners do not change weight or posture; only the speaker plays `talk`.
- **Fix.** When the head yaw stays above 0.7 rad for over 0.6 s, let the body follow: set `p.aim` toward the speaker, turned with the stepping turn from finding 4. Keep `fixLook` people as they are. Optional: listeners play `talk` at 0.25 weight on the upper body every other line, as a nod.
- **Files.** The free route `people.js` copies; the others later.

### 15. Walk weight and phase while stopping in clubs and the school: the phase keeps running at 0.35 m/s on a standing body
- **What I saw.** Read in code. Every crowd `animate()` uses `c.ph+=dt*max(v,.35)/stride`. While the walk weight fades out over about 0.3 s after a stop, the legs keep cycling for a body at rest. This is a small slide at every stop in the clubs, Beaumont and the school.
- **Cause.** `beaumont/beaumont.js:620`, `altair/altair.js` animate, `siberia/siberia.js:187`, `altair-street/street.js:466`, `elysium/elysium.js:82`, `observatory/observatory.js:83`, the school's `classroom/classroom.js`, `courtyard/courtyard.js`, `room/dorm.js`, `dorm/dorm.js:486`.
- **Fix.** `c.ph+=dt*v/stride` once `v<.05`, and finish the current half-cycle (to a foot-plant) rather than spinning at 0.35.
- **Files.** Free: Beaumont, Altair, Siberia, Altair Street, Beaumont Street. Later: Elysium and Observatory (fix-sunday); classroom, courtyard, room and dorm (fix-school).

### 16. School (opening): listeners never look at the speaker, and every line pops speaker clips  (**later**, fix-school)
- **What I saw.** Read in code.
  - `opening/afternoon.js:56-59` `talk()` sets `n.clip='talk'` or `'sittalk'` directly on every line and resets it after (`quiet()`). The crowd `setPoseW` blends only if `mixT` was set, so the speaker pops twice per line.
  - Only the player is turned (`facing()` `:61`). NPC heads cannot turn: crowd poses have no head look-at, and `gazeAt` (eyes only) is used only in `opening/monday.js`. In the school, listeners stare where their clip points.
  - Saturday's, Sunday's and Monday's `go()` walkers (`opening/saturday.js:13`) are better than the route ones: speed and legs agree, and they brake. But they turn at a constant 4 rad/s on the spot, and the cast has no stepping turn (`dorm.js` `c.tr` only acts on the hero skeleton).
- **Fix.**
  - Use the Siberia auto-blend line in the crowd `setPoseW` and `animate` (`opening/people/crowd/crowd.js` plus the scenes' `animate`).
  - Add a head and neck look-at: rotate `Neck` and `Head` about the neck's foot, as `nodW` in `opening/people/people.py` already does, with yaw toward `talking.n`, clamped at ±60° and eased at 3.
  - Turn listeners' bodies with the stepping turn.
- **Files.** `opening/afternoon.js`, `opening/people/crowd/crowd.js`, `opening/people/people.py`, `opening/saturday.js`, `sunday.js`, `monday.js`, `blacktie.js` (all later).

### 17. Getting NPCs in and out of cars: they glide sideways into the seat in the stand-to-sit cross-fade  (route pages)
- **What I saw.** Read in code. `rideStep` lerps position from the door point to the seat over 1.15 s, swings yaw by ½π·sin, and cross-fades stand to sit with no step or duck. It reads as sliding into the car.
- **Cause.** `routes/libra/people.js:102`, `routes/virgo/story.js:332`, `routes/leo/doors.js:133`; later `routes/cancer/people.js:73`, `routes/rivalry/doors.js:134`.
- **Fix.** Overlap the person with the car work: one side-step (walk weight 0.4 for the first 0.3 s), then a duck (spine pitch about 0.35 rad over 0.3–0.7) before the sit weight rises. Better still, carry the `carin` and `carout` clips onto these skeletons, as the standing decision allows. Coordinate with the cars and getting-in agents.
- **Files.** Free: Libra, Virgo, Leo. Later: Cancer, Rivalry. Possibly the cars agent's area.

### Smaller, seen but not ranked high
- **Phase variety.** Route walkers hash their phase (`hsh(s+k.length,x)`), and Siberia's two strollers were already de-synced by fix-night. Altair's and Altair Street's corridor walkers all use `1.15` m/s: give them `n.sp` per person, as Siberia now has.
- **Dancers.** In Siberia and Altair they read as varied enough in `shots/npc/siberia-floor*.jpg` and `altair-dance-z.jpg`. Siberia's dancers also rotate ±10° in place (`n.h=n.h0+.18*sin(...)`). It is fine at that size.
- **T-poses, A-poses, frozen people.** None seen. Every set falls back to `idle` when a clip is missing (`sampleW`). But that fallback is itself a risk: a model asked for a clip it lacks just stands. Altair's `m` set has no `dance` or `sway`, and Altair puts only women on the floor, so this is fine today.

---

## Shared fixes (make once, then paste or port)

1. **Route walker kit** (findings 1, 2, 4, 6, 14).
   - Files: `stepPerson`, `clips`, `faceStep` and `person` in 8 `people.js` copies plus `scorpio/story.js`. They are identical apart from small extras (Leo has no `clips()`; Aquarius has `once`).
   - Write the new `stepPerson` and `clips` once, mark them `// motion-npc:`, and paste them into the free copies now (Virgo, Libra, Leo, Aquarius). Hand the same text to fix-satday, fix-sunday and fix-night for Cancer, Taurus, Rivalry, Capricorn and Scorpio later.
   - A shared `routes/shared/walker.js` would be cleaner, but it would change five more `files.txt` and builds owned by others. Do it later if the lead wants.
2. **`walk()` early return on `p.auto||p.go`** (finding 3): one line per route `story.js`.
3. **Crowd auto-blend on clip change** (findings 5 and 16): the line Siberia now has. Add it to `beaumont/beaumont.js`, `altair/altair.js` (it uses `play()`, so check its direct writes), `altair-street/street.js`, `beaumont-street/street.js`; later `opening/people/crowd/crowd.js` and the scenes' `animate`.
4. **Stride-tied phase everywhere, no 0.35 floor** (findings 8 and 15).

## Needs a placement change (ask the user)
- None of the findings above needs one. A few blocked paths in finding 6 may only go away fully if a table, planter or car stood elsewhere (the clipping audit has the Rivalry terrace cases). That is for the user, not this run.

---

## Later (fix-clipping's files)

### L1. Stealth guards and patrolling teachers: pin turns, sweeps without steps, crabbing on corners
- **Cause.** `stealth/stealth.js`:
  - `GP.face` (`:371`) turns at a constant `this.turn` rate.
  - `GP.sweep` (`:373-378`) swings the heading `lookBase ± amp` in place, so the whole body rotates on its feet while it "looks about".
  - `GP.follow` (`:380-399`) moves along `dx/d` (toward the point), not along `h`. It walks at full speed up to 0.5 rad off its heading (`a<0.5?1`), so it crabs.
  - The guards are drawn with the cast sets (`isW`), so the hall's stepping turn (`dorm/dorm.js:486` `c.tr`) does nothing for them.
- **Fix.**
  - Sweep with the head and neck (the look-at from finding 16) and the upper spine, not the root. Turn the root only past ±35°.
  - Move along `h`.
  - Give cast characters the `tr` stepping turn: blend the walk clip in by `c.tr` in the crowd `setPoseW`, as the hero path does.
- **Files.** `stealth/stealth.js`, `dorm/dorm.js` and `onfoot/dorm.js` `animate`/`setPose`.

### L2. Cast clips for turning and sitting
`castkit/` (forge.py, cast.py, race.py): export `sitdown`, `standup`, and a turn-in-place (or a short step-turn) for the `s`, `t`, `f` and walker sets, from each model's own skeleton. Findings 4, 9 and L1 then become clip plays instead of procedural fixes.

---

## Table: NPC group → code → animation system

| NPC group | Code that moves and poses them | Animation system |
|---|---|---|
| Eli (for reference) | `opening/people/people.js`, `opening/people/actor.js` (Beaumont, Altair, Siberia) | `Motion.actor` (`opening/people/motion/motion.js`): footprints, stride fitting, look |
| School story NPCs: Vera, Charlie, Bianca, teachers, Pembroke… (Fri–Mon in the school) | `opening/afternoon.js` (`stroll`, `talk`), `saturday.js`/`sunday.js`/`monday.js`/`blacktie.js` (`go`, `stepWalks`, `pose`), `return.js`, `satend.js` | Crowd clip sampling: `opening/people/crowd/crowd.js` `setPoseW` (+`people.py` patches: `nodW`, `lieW`, `lay`, `build`), cast sets `opening/people/cast/s,t` and `vera/f` |
| School crowds: quad students, benches, Benedict and Nate's loop | `opening/afternoon.js:143-147` (`OUT`, `LOOP`, `stroll`), `opening/saturday.js:130` (extras) | Same crowd clip sampling; the scene's `animate` (`courtyard/courtyard.js:51`, patched by `people.py:79`) |
| Classroom seated pupils, Vera's talk walk | `classroom/classroom.js` (SEATED/STANDING), `people.py` `talk()` (`veraWalk`) | Crowd clip sampling + `seat` mix |
| North Hall / Room 207 residents, Mrs. Caldwell | `dorm/dorm.js`, `room/dorm.js`, `opening/return.js` | Crowd clip sampling; `dorm/dorm.js:483` `animate` (has `c.tr`, hero skeleton only) |
| Stealth guards, prefects and teachers on patrol | `stealth/stealth.js` (`Guard`, `follow`, `sweep`), `stealth/friday.js` | Positions from Stealth; posed by the scene's `animate` and crowd `setPoseW` |
| Altair club: guests, dancers, DJ, walkers | `altair/altair.js:650-662` (CAST), `:1008` `aside`, `:1024-1026` update; `altair-one/night.js` | Crowd clip sampling `altair/crowd.js`; dancers beat-locked (`BEAT/8`) |
| Altair Street people | `altair-street/street.js:616-620` | Crowd clip sampling `altair-street/crowd.js` |
| Siberia: dancers, strollers, Marcus, Gemma, doorman | `siberia/scene.js:265-275` (cast), `siberia/siberia.js:458-468` (`stroll`, walkers, dancers), `:270-283` (rings), `:189-202` `groove()` | Crowd clip sampling `siberia/crowd.js`; procedural `groove()` for non-crowd men; auto-blend `animate` `:184-187` |
| Beaumont (Libra dinner): guests, waiters, couples, Bianca, Pembroke, the five | `beaumont/cast.js` (`party`, `walker`, `go`, `router`), `beaumont/story.js` (rings, `sitAll`, beats), `beaumont/play.js` | Crowd clip sampling `beaumont/crowd.js` + `play()` crossfade (`beaumont.js:622`); sit and stand clips present |
| Beaumont Street | `beaumont-street/street.js:593-597` | Hero-skeleton clip sampling (street engine) |
| Route walk and after phases: Virgo (Vera), Libra (Pembroke, Tripp, Bianca, valet), Leo (Aria, Bianca, Leo, Coralie), Aquarius (Naomi, Theo, Odell, Pru) | `routes/<r>/people.js` (`person`, `walkTo`, `stepPerson`, `clips`, `faceStep`), `routes/<r>/story.js` (beats, `peopleStep`, `walk`), `routes/libra/steps.js`, `routes/leo/doors.js` | `RIDER.stand` in `racekit/rider.js`: castkit walker sets `racekit/media/cast/w*_*.json` (stand, talk, walk, run, sit, + extras); head and jaw from `faceStep` |
| Saturday and Sunday route people (later): Rivalry, Cancer, Capricorn, Taurus, Scorpio, Sagittarius | `routes/<r>/people.js` or `story.js`, same copies | Same as above (Taurus and Rivalry have dine, sitdown and standup) |
| Elysium, Observatory people (later) | `elysium/elysium.js:81`, `observatory/observatory.js:82` | Crowd clip sampling |

Tools: `docs/motion/tools/npc/film.mjs` (virtual-clock frame stepper plus `demo.shot` mode), `docs/motion/tools/npc/track.js` (route camera override, `__track`, `__ps`), `docs/motion/tools/npc/sheet.py`, and the job files `j-*.json`.
