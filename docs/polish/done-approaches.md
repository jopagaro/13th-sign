# fix-approaches: the roads into the school (23 Dec 2026)

The user asked that "all the road entrances coming into the school make sense and line up". I paused while the world map was settled, then finished after the lead said it was approved (v1, `docs/polish/map/world-proposed.png`).

## 1. What a player now sees

- **One Front Gates.** The Regents, the Rivalry, Sagittarius and Capricorn all draw the same gates from `routes/shared/gates.js` `GATES.front()`:
  - stone piers 4.3 m to the cap, with lanterns reaching 7 m;
  - REDWOOD ACADEMY boards on both faces;
  - curved wing walls with railings;
  - leaves folded back into the grounds;
  - the piers 16.2 m apart on every page, at the same metre where the Rivalry hands over to Capricorn.
  - There are no painted lines inside the gates and no white rail along the avenue.
- **The fork outside the Front Gates is on every page that passes it.** School Hill leaves on the left going out; the bay road goes on the right. A stub of the road not taken is paved for 64 to 70 m, with trees, rails and chevrons kept off it. A white fingerpost stands in the gore with three dark-green arms in gilt: REDWOOD ACADEMY, ELLERY COVE · THE BAY ROAD, NORTH BAY · SCHOOL HILL · HIGHWAY 1.

| Page | Where the fork is | What it shows |
|---|---|---|
| Regents | s 735, 379 m out | School Hill straight on |
| Rivalry | the same place | the same |
| Capricorn | M.fork, 265 m out | the bay road straight on |
| Sagittarius | s 9200, 240 m out | a Y: the bay road carrying on from the gates' line and bearing away east, School Hill turning left for the gates |

- **Capricorn's way out is the Rivalry's way in.** Just outside the gates, the road now bends right 42°, the same bend the Rivalry comes in round. This is `route.js` LANE `[-4250,-4130,42]`. Only the avenue, the gates and 120 m of bay road move; the fork, the lane and the climb do not.
- **Keep Up's lane gates** (the estate's south gate, s 392) now open **inward**, up the lane, like every other gate of the school. Before, they opened out onto the public road. The same edit is in the copies in `going-home/school.js` and `virgo/school.js`, and in KROAD (regenerated). So Keep Up, Libra, Leo, Going Home, Virgo and Pisces all show it.
- **The Lodge Gate** was already one builder everywhere; no change.

## 2. What is still different, and why

- **The avenue's shape.** The Regents and the Rivalry drive their race line along the avenue: it eases 34° left and then 42° right through the gates. So, set down by their own school, their piers stand at about (406, 84). Sagittarius and Capricorn lay the avenue straight, with the gate line at (430.5, -5.8). Bending those two would mean rebuilding Sagittarius' finish scene and Capricorn's start. Inside the gates, the school sits straight up the avenue on Capricorn and about 14° to the right on the Rivalry. Outside the gates the roads now match (diagram, top right).
- **Sagittarius is mirrored at the fork.** Its race line comes up School Hill and turns *left* for the gates. A School Hill "on the left going out" would mean turning right. I gave it a natural junction instead: the bay road carries on from the gates' line and bears away east. Changing the turn would move the race line.
- **Height.** The gates are at 259.7 m on the Regents and the Rivalry (255 m above the Cove) and 270 m on Capricorn. Sagittarius is still at 161 m. Its School Hill climb is 1.3 km of race line, and reaching 270 m would need grades of about 19%. I left it alone; it is documented in CAMPUS.md and the atlas row 7.
- **`docs/CAMPUS.md`.** I edited only "The two ways out": the figures, the shared design, where each page puts the gates, the fork table, heights, and the remaining differences. The bullet "Gates, drive, walls… / Front Gates" (fix-school-2's) still says "x 427, piers 3.5 m"; there is a note for fix-school-2 in CROSS-EDITS.md.

## 3. The diagram

`docs/polish/shots/approaches/approaches.png` has before (top) and after (bottom). The after half is also saved alone as `approaches-after.png`.

The after half has three panels:
- every page's road set down by its own school, with stubs and fingerposts;
- each page's road out of its own Front Gates in the gates' frame (this is where the fork and the bend line up);
- the Lodge Gate and the lane.

Tools are in `docs/polish/tools/approaches/`:
- `trace.cjs`, `pages.cjs`;
- `probe.cjs` (new: `node probe.cjs page 'expr'` evaluates an expression after a page's files);
- `render.py` (before), `render_after.py`;
- `build.sh` (repacks and syntax-checks each built page);
- `mkpilot.py`;
- `shots.sh` (now with fork, fork-high and fork-sign cameras).

## 4. Edits (all surgical; each logged in CROSS-EDITS.md)

- **Mine:** `routes/shared/gates.js`. It adds `GATES.line`, `near`, `pave`, `gore`, `finger`, `paint`, `half` and `sign` after `front()`.
- **fix-night's files:**
  - `keep-up/pass.js`, `going-home/school.js`, `virgo/school.js`: the lane-gate leaves, `at(g+1.2+j,…)` → `at(g-1.2-j,…)`.
  - `going-home/kroad.js` regenerated with `kroad-src/gen.py`.
- **Regents and Rivalry** (`regents/*`, `rivalry/*`):
  - `land.js`: `FORK0`/`FORK`; `kept()` also checks `GATES.near` (left side, s 715 to 935); `BARE` adds `[FORK0-10, FORK0+90, -1]`; `tileUV`/`rowUV` use 18 rows.
  - `build.js`: the canvas is 2304 px high, and `GATES.paint` writes rows 16 and 17.
  - `places.js` `academy()`: paves the stub and stands the fingerpost, in its own `K.group({from:200,to:1100})`. The academy group stops at 700, which would hide the fork.
- **Capricorn:**
  - `route.js`: LANE `[-4250,-4130,42]`.
  - `gates.js`: `forkStub()` uses the shared builder (same stub geometry, plus the fingerpost; `FORKL` at top level), and the redwood spots and School Hill's trees skip `GATES.near`.
  - `build.js`: `GATES.paint` writes rows 14 and 15, which were blank plates.
- **Sagittarius:**
  - `school.js`: `SGFORK` and `forkSign()`; `climbWoods()` skips `GATES.near`.
  - `road.js`: the climb's rails and the 80° bend's chevrons skip `GATES.near`.
  - `build.js`: `GATES.paint` writes rows 11 and 12.
- **Before the pause** (unchanged since, listed in the earlier version of this file):
  - the gate blocks replaced by `GATES.front`, and the fence removed (Regents, Rivalry);
  - the bridge-tower loop fix in `rivalry/places.js`;
  - `files.txt` wiring;
  - the `academy.js` `avenue()` hook;
  - the `k===6` pass-through in `regents/academy.js`;
  - the Sagittarius board;
  - the Capricorn anchor (430.5), stone and pier blocks;
  - no lines painted inside the gates (Regents, Rivalry, Capricorn).

## 5. Builds, tests, pilots, shots

**Repacked with `tools/approaches/build.sh`**, which also runs `node --check` on each page's big script:
- Regents, Rivalry, Sagittarius, Capricorn;
- Keep Up, Going Home, Virgo, Libra, Leo, Pisces.

All passed the syntax check, with two catches along the way:
- **`racekit/fx.js`** was mid-edit by another agent when I first packed at 12:51. Every page then failed to load with "Unexpected token ')'". I repacked all ten once it passed.
- **`sagittarius/coast.js`** was mid-edit at 13:02 (one brace short). I repacked Sagittarius once it passed.

**Tests:**
- `node systems/test.mjs`: 36/36 passed.
- `node routes/road-story.test.cjs --drive`: ran clean. It drives Keep Up, Aries, Altair–Siberia, Gemini and Going Home, the same as before.

**Pilots** (each page's own `pilot.js` at 1.12, jobs in `tools/approaches/pil/`):

| Page | Result |
|---|---|
| Regents | won, 105 s, 0 hits, 0 drops |
| Rivalry | won, 104 s, 0 hits |
| Sagittarius | won, 191 s, 0 hits |
| Capricorn | won, 155 s, 0 hits |
| Keep Up | could not be piloted or shot: the page does not start |

Keep Up fails with "Cannot access 'WAYS' before initialization" (then `rivalView`). That comes from the Beaumont/"two ways" work going on in `routes/shared/ways-line.js` and `heights.js` with Keep Up's `route.js` (13:08), not from this change. My Keep Up edit is the one-line flip of the leaves.

**Shots** are in `docs/polish/shots/approaches/after/`, from the same cameras as `before/`:
- front-inside, front-outside, front-high and fork-265 on every Front Gates page;
- plus fork, fork-high and fork-sign;
- `sheet-forks.jpg`.

Going Home, Virgo and Pisces still cannot be shot by this shooter: their `at()` is not filled in test mode. Keep Up and Libra are blocked by the load error above.

## 6. Fixes found by the shots (after the first after-pass)

- **The Regents and the Rivalry hid the fork.** The academy's draw group ends at s 700, so the fork could not be seen from 700 on. It now has its own group (s 200 to 1100).
- **The stubs were hidden.** They lay under the verge and under bulges in the terrain mesh. `GATES.pave` now places the stub over the verge profile and over the highest of five ground samples.
- **The stubs' paint showed through the main road.** On the page's own road (its paved half width + 0.6 m), stub quads are now left out or sunk 15 cm.
- **Chevrons stood in School Hill's mouth** on the Regents and the Rivalry. The bend chevrons there now skip `GATES.near`.
- **Sagittarius' stub hugged the bend.** It now bears away 35° left, so the bay road separates within about 40 m.
- **Final views:**
  - `after/sheet-forks.jpg`: the Regents' School Hill stub on the left, Capricorn's clean Y with the fingerpost, and the Sagittarius junction from above.
  - `after/sheet-gates.jpg`: before and after views of the gates on all four pages.
- **Last build:** all four pages repacked at the end, each script syntax-checked. `node systems/test.mjs`: 36/36 passed.
