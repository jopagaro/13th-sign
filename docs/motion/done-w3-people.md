# w3m-people: people not walking through each other, and Eli on the night pages

Movement and animation only. No start, mark, seat, conversation spot, prop or place was moved. Code changes are tagged `// motion-people:` and logged in `CROSS-EDITS.md`. Nothing was committed.

Files changed: `people/npcstep.js` (everyone who is not Eli on the Motion night pages) and `people/steer.js` (Eli's steering on the night pages). `opening/people/motion/motion.js` was **not** changed: see "Proposal for motion.js" below. No school file was changed, so the school is exactly as it was and nothing was added for fix-school-2.

## 1. Eli on the night pages: the glitches and the "mellow" spells

The night pages (Altair, Altair Street, Altair One, Siberia, Beaumont, Beaumont Street, Elysium, Observatory, the on-foot test) steer Eli through `people/steer.js`. The school pages do not: they use two lines of their own (`courtyard/game.js:40-41` and the same lines in classroom, dorm, room and wing) and the school's `stairCap` in `opening/people/people.js`. Both drive the same `Motion` actor. Every difference between the night pages' Eli and the school's came from `steer.js`.

What I found, from per-frame logs of a 32-second key timeline on each night page (`docs/motion/tools/w3-people/drive.mjs`, `probe.js`, `ana.py`; logs in `docs/motion/shots/w3-people/before/` and `after/`):

| symptom | cause | fix |
|---|---|---|
| "mellow": he takes his time answering the keys | `steer.js` turned first and accelerated after. To 90 % of the new speed took 0.73-0.97 s after W/S/A/D changes. The school's controller takes 0.33 s (`ctrl.mjs` runs both on the same key timeline in node). | `move/turn/face` are now the school's own controller, line for line. On the same timeline it gives the same output as the school (same speeds, the same turn-rate p99 13.6 rad/s, the same re-steps). |
| "mellow" on every flight of stairs | at night a walking Eli was capped at 0.75 m/s up and 0.7 m/s down on stairs. At the school walking is capped at `Motion.STAIRS` (1.35 up, 1.1 down), the same as running. Example: Altair's entrance steps, 1.34 → 0.75 m/s for about a second. | Night stairs now use the school's caps. The stairs-ahead test (a flight is two risers, a lone kerb does not count) is kept. |
| sudden stop against a wall or kerb (e.g. Elysium 4.0 → 1.0 m/s in a frame, Beaumont 3.1 → 0.05) | the page's `collide()` zeroes the speed into a wall. The school does the same. | Not changed: same as the school. |
| feet re-stepping mid-stride (about 1 a second on Altair Street and the Observatory) | Motion's "twist" rule on curving walks and its "reach" rule. "Reach" is made worse by the motion.js bug below. | Not changed (motion.js, shared with the school). See the proposal. |

Roam logs, before → after, on the same keys: response to keys 0.73-0.97 s → 0.33 s on every page. Heading rate p99 4.5 → 10-14 rad/s, now the school's figure. The school turns that briskly too. Re-steps: Elysium 11 → 14, Beaumont 16 → 10, Altair 10 → 36, Altair Street 34 → 29, Observatory 34 → 23.

Altair went up because he now makes the school's quick turns and Motion re-plants on them. It matches the school, which you called "pretty much perfect". If it still reads as a glitch on Altair, the place to fix it is motion.js's twist rule, and that would change the school too.

**Proposal for motion.js (not applied; it needs your yes, because the school shares it).** `opening/people/motion/motion.js` line 146 has a real bug from commit 81bb25f. A `// motion-player: the shoe pitched to the slope about its ball` comment was written on the same line as code, so everything after it on that line is commented out. That is `P[0]+=this.sway` and the whole hip-drop (`low`) loop: Eli's pelvis never sways sideways or drops to keep a long stride on the ground. In replays the fix cut "reach" re-steps clearly. It changes the school's Eli as well, so I left it alone. The fix is one line break after the word "ball".

## 2. People not walking through each other or the furniture (`people/npcstep.js`)

All of this lives inside `NPC.walkTo`, so every page that walks its people with it gets it: Beaumont, Elysium, the Observatory, Siberia, and the waiters. The end mark is always reached exactly as before.

- **People and Eli.** Each frame the walker tries 17 headings either side of its way and 3 speeds (on, slower, waiting). It picks the one that passes everybody within 2.4 m by at least 0.62 m, judged from both people's velocities, turning and slowing least and staying close to last frame's choice. Someone sitting gets 0.12 m more room. This fades out over the last 0.8 m of a walk, so everyone still lands on their own mark.
- **Furniture.** Uses the page's `BOXES`: the real box, grown by up to 0.26 m (less where a chair or place sits right at the table).
  - If a box lies across the straight way, the walker plans a short way round over the nearby boxes' corners. A table with its chairs counts as one block.
  - It follows that way corner by corner, cutting to the furthest corner in sight, and plans again if a person pushes it out of sight of its next corner.
  - Headings that would enter a box are also penalised.
- **Walls.** On pages with a walkable test (`inA`: Beaumont, Elysium, Observatory, Altair), a sidestep may not take the body off the floor, unless the way itself already does.
- **Patience.** Someone held up for 2.5-4.5 s with no way round goes on slowly, so nobody waits for ever behind someone standing in a narrow passage.
- **Busy waypoints.** A point on the way (not the end) that someone is standing on counts as reached once the walker is within 0.7 m. They go on round that person instead of circling the doorway.

Node tests (`docs/motion/tools/w3-people/`):

| test | before | after |
|---|---|---|
| `avoid_test.mjs`: closest pass, head-on / crossing / standing / Eli / ring | 0.04 / 0.02 / 0.05 / 0.10 / 0.30 m | 0.62 / 0.63 / 0.62 / 0.65 / 0.63 m; all on their marks |
| `crowd_test.mjs`: 8 walkers crossing a 6 m circle, 20 seeds, 30/60/144 Hz | median closest 0.01-0.02 m | median 0.58-0.60 m, p10 0.35 m; all arrive at every rate |
| `box_test.mjs`: table across the way / long table broadside / to a place across the table | 83 / 55 / 55 cm into the table | 0 / 0 / 0 cm |
| `box_fuzz.mjs`: 1-4 random tables, 1,800 walks, 3 seeds, 144/60/30 Hz | p90 68 cm, max 113 cm into a table | 0 cm, every walk arrives; 15 % longer than the straight line (median) |
| `wall_test.mjs`: doorway with someone past it / 1.2 m corridor with someone standing in it | (walked through the person) | through the doorway without touching the jambs; squeezes past to 0.37 m and stays on the floor |

## 3. Body mechanics of the walkers (`npcstep.js`, in `NPC.pose`)

- **Foot lock** (`lockFeet`). A foot that is down stays put on the floor. The leg turns about the knee and hip to keep it there (two bones). The lock is dragged along on a 0.14 m leash and let go past 0.4 m, so there are no snaps.
  - Off for sitting, lying, dancing and `c.noLock`.
  - Planted-foot slide in m/s (`npc-clubs/slide.mjs`, p90), before → after:

    | case | before | after |
    |---|---|---|
    | steady walk | 0.198 | 0.052 |
    | start | 0.178 | 0.092 |
    | arrival | 0.232 | 0.045 |
    | 90° corner | 0.379 | 0.178 |
    | slow walk | 0.058 | 0.018 |
    | standing turn | 0.361 | 0.118 |

  - The same on the women's set and the other cast sets.
- **Each person's own walk** (`style`). The cast's men and women share one walk recording.
  - On top of it, each person gets their own arm swing (0.8-1.25 of the clip's).
  - The men's arms sit a little out from the body.
  - Each person has a small lean of their own, a little more forward when faster.
  - Only while walking. Standing, sitting and dancing keep the clip and w3m-acting's layer, whose `ACT.crowd` hook is untouched.

## 4. Overlap sweep

**How it was measured.** `docs/motion/tools/w3-people/ov.js` is put into each page and steps the page's own `update()` and `Sign13` timers for 90 s at 30 Hz, pressing Space every 1.1 s. Every frame it tests each person (a 0.25 m disc at their real position, 0.2 m for two seated people) against every other person, Eli, and the page's furniture `BOXES` (the real boxes: Eli's 0.2 m padding taken off).

- Contacts are split into **moving** (either of the two moving faster than 0.15 m/s during it: a motion problem) and **standing only** (both still the whole time: a placement question).
- Before = a copy of each page with the original `npcstep.js` (`docs/motion/shots/build-orig/`). After = a copy with the final one (`docs/motion/shots/build/`).
- The same random seed is used for both. Raw rows: `docs/motion/shots/w3-people/after/sw-*-B3` and `-A4` (`ov.json`, and `track.json` per frame for the Beaumont dinner, after-dinner and Elysium cake steps). Table: `docs/motion/tools/w3-people/ovtable2.py` → `table-B3-A4.txt`.

| page, step | moving contacts | worst (cm) | depth × time (m·s) |
|---|---|---|---|
| Beaumont, libra (party) | 8 → 6 | 37 → 31 | 10.3 → 4.0 |
| Beaumont, libra-dinner | 89 → 25 | 55 → 49 | 51.5 → 18.1 |
| Beaumont, libra-after | 58 → 22 | 83 → 83 | 25.4 → 11.6 |
| Beaumont, libra-landing | 6 → 4 | 46 → 37 | 4.9 → 3.0 |
| Beaumont, libra-leaving | 7 → 5 | 46 → 38 | 6.2 → 3.5 |
| Elysium | 2 → 0 | 39 → 0 | 1.6 → 0 |
| Elysium, stairs | 1 → 0 | 39 → 0 | 1.6 → 0 |
| Elysium, cake | 44 → 15 | 67 → 66 | 16.2 → 7.4 |
| Observatory | 2 → 2 | 88 → 88 | 3.5 → 3.6 |
| Siberia, Siberia going home | 1 → 1 each | 10 → 10 | 0.7 → 0.7 |
| Altair, Altair Street, Beaumont Street | 0 → 0 | 0 | 0 |
| **all** | **219 → 81** | 88 → 88 | **122.6 → 52.6** |

**Not 0 cm.** What is left, read from the per-frame tracks:

- **False positives, about half of what is left.** Someone walking into the chair they then sit on, or getting up out of it. The sweep counts the second before the sit clip starts. Examples: Elysium cake, all 10 furniture rows of about 1.2 s (grant, naomi, leonardo, scarlett, vera, gemma, aria, coralie, alexander, bianca); Beaumont after dinner, kingsley, bianca and fitz leaving their chairs. Also the quartet (q1-q4) seated in their chair boxes with the `violin` clip.
- **Dance couples.** d0/p0, d1/p1 and d2/p2 hold each other 0.35 m apart (15 cm "deep" by the disc test). That is their hold, set by the page's couples code, not a walk. I left it.
- **Beaumont dinner, Eli in the doorway.** The sweep leaves Eli standing where the step puts him, in the dining-room door at (7.3, 10.1). All twelve diners must come through it. Before, they walked through him and each other in a line; after, they step round and queue, and patience lets them squeeze past. A knot is still left round him (worst 30-49 cm, 1-4 s each). In play Eli walks to his seat at once, so this is mostly the test.
- **Beaumont dinner, kingsley and ellery** (49 cm, 21 s of 64). Kingsley hovers round Mr. Ellery's spot at (-0.2, 18.0) for the whole dinner step instead of being at the table. I could not find what drives him there in the time I had; it is not `walkTo` circling a point, which I fixed. Open.
- **Small ones.** moretti/gemma 29 cm 2.6 s; fitz/w1 20 cm 1.5 s; brooks/kingsley 12 cm 0.7 s; fitz/w4 12 cm 0.6 s; gemma/ellery 17 cm 0.4 s.

What got fixed, by name (before → after):

- tripp walking through kingsley after dinner: 38 cm for 10 s → none
- waiter w1 through thayer on the landing: 46 cm for 5.6 s → none
- w1 through the side table at Elysium (box26): 39 cm for 4 s → none
- gemma through the console by the stairs (box18): 63 cm → none
- fitz/bianca, tripp/fitz, grant/w2, pembroke/thayer, coralie/philippe (35-49 cm for 2-8 s each) → none
- the diners' single-file pile-up at the dining-room door: 89 → 25 contacts

## 5. Films (`docs/motion/shots/showcase/`, before | after, 640x360 each half, H.264 yuv420p, 30 fps real time)

- `w3-people-eli-steer-ely.mp4` (14 s): Elysium, the same 14 s of keys (W, run, D, S, A…). Left, the old night steering: he swings round and only then picks up speed. Right, the school's steering: he answers the keys at once. The two paths part because the right one answers sooner.
- `w3-people-eli-steer-ast.mp4` (14 s): the same on Altair Street, from the car.
- `w3-people-npc-walk-feet.mp4` (4.8 s): a Beaumont guest (the men's set) walking 3.4 m and stopping. Fixed side camera, floor ticks every 25 cm. Left: the planted shoe slides along the ticks. Right: it stays on its tick (foot lock), with his own arm swing and lean. This is the software renderer (`docs/motion/tools/core/render.py`) on the real `NPC.step`/`NPC.pose` output, not a browser capture.
- `w3-people-after-dinner-topdown.mp4` (14 s): Beaumont after dinner, from above, real positions every 1/30 s from the sweep. Discs are people (red while inside someone or a piece of furniture); grey is the real furniture. Left: tripp and kingsley walk through the quartet's chairs and each other. Right: they go round. Thayer stays red in both: he starts inside the table (question 1 below).
- `w3-people-dinner-topdown.mp4` (25 s): Beaumont, the diners going in to dinner past an Eli who stands in the door. Left: a red single file through him. Right: fewer and shorter overlaps, but still a knot round him (see above).

## 6. Placement questions for you

These people stand where the page puts them, inside something. Moving them is a place change, so I left them:

1. **Beaumont, after dinner: Thayer starts inside the dining table**, at (9.05, 12.9), the middle of the table. He walks out of it through the table and the person seated at its end (Philippe), 83 cm deep for 7 s. His libra-after start should be beside the table.
2. **Observatory: Marina starts inside the long bench or ledge** box9/box10 (x 7.5-15.1, y -18.1 to -16.4) at (11.4, -16.98), and walks out through it (88 cm for 3 s).
3. **Beaumont landing and leaving: Grant (1.2, 17.8) and Alexander (2.0, 17.45) stand inside box15** (x 0.8-3.8, y 17.3-18.2: the stair-landing furniture), and Kingsley (libra) and Aria (landing, leaving) inside box50 (x -3.35 to -0.85, y 17.2-18.9). 40-64 cm.
4. **Beaumont, from libra to leaving: Mr. Malhotra (0.55, 17.95) stands inside box20**, 37 cm. Coralie (0.4, 17.6) stands 12 cm into him on the landing.
5. **Beaumont after dinner: the diners stand up inside their chair boxes** (grant, coralie, alexander, helene, 33 cm) at the step's start. Waiters w3 and w4 overlap 14 cm at (7.5, 14.1).
6. **Elysium: Gemma (3.2, 6.46) stands 12 cm into box27.** g8 is 5 cm into box26.
7. **Siberia: the barman is inside the bar's box** (expected: he works behind it, and the box is Eli's). **Altair: the DJ is inside the booth's box** (expected). **Altair Street: Marina and #9 stand inside box5** (x 8.6-10.3, y 22.2-24.2), 64-77 cm.
8. **Beaumont landing: Alexander stands 5 cm into the seated g8, and Kingsley 40 cm into the seated g10** (11.08, 6.58: the same spot).

## 7. Repacks needed

The pages were repacked by others at 17:14-17:26 with an earlier `npcstep.js` (walk avoidance, foot lock, own walk) and my first `steer.js`. To carry the rest (furniture, walls, patience, busy waypoints, and the school's stairs caps for Eli), these need a repack from their build.py: **beaumont, elysium, observatory, siberia, altair, altair-street, altair-one, beaumont-street**, and the on-foot test. I did not rebuild them myself, so as not to pack other agents' half-done work. The lead's final rebuild covers it.

**No school page needs anything.** I changed nothing there. The Opening was not rebuilt.

## 8. What I did not get to

- **The school crowds' overlap sweep.** The school's students walk with their own code (`opening/afternoon.js` walkers, `dorm/dorm.js`, the crowd in `opening/people/crowd/`), not `npcstep.js`. Its pages need their own driver: the Opening is one 52 MB multi-scene page with no `chars`/`update` globals. Since you called the school "pretty much perfect" and it must not change, I spent the time on the night pages. Not swept.
- **Stealth guards** (`stealth/stealth.js`): not swept. `node stealth/test.mjs` passes (81/81).
- **The kingsley/ellery hover at Beaumont dinner** (above).
- **Altair's re-step count** went up with the school's quicker turns (10 → 36). It is the school's behaviour. The cure is in motion.js (the twist rule, and the line-146 bug), which needs your yes.

Tests: `node systems/test.mjs` 37/37, `node stealth/test.mjs` 81/81. None of the 28 sweeps (14 story steps × before/after, 90 s each) threw. That shows each step runs without errors, not that it plays through to the end. Node tests for this work: `avoid_test.mjs`, `crowd_test.mjs`, `box_test.mjs`, `box_fuzz.mjs`, `wall_test.mjs`, `npc-clubs/slide.mjs`, `ctrl.mjs`.
