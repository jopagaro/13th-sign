# Done: the school (fix-school), 23 Dec 2026

Redwood Academy now stands in one redwood forest on every page that shows it on foot, and the walked school has a light for the hour.
Nothing is committed. Shots are in `docs/polish/shots/school/` (`before/`, `after/`), and the after contact sheet is `shots/school/after/contact-after.jpg`.

## 1. The walked school's surroundings (`courtyard/scene.js`, `courtyard/shaders.js`, `courtyard/layout.js`)

**The forest.** The ring of 27–43 m pines is gone. `redwood()` takes options for a bare bole, root buttresses, dead stubs, and a narrow, drooping, ragged crown.
- The forest is three bands of old coast redwoods, 55–90 m, nearest first: one every ~7 m out to 34 m, every ~11 m to 70 m, every ~16 m to 118 m. Each band is cheaper than the one before.
- The trees are kept off the buildings, the car park, the lane, the drive, the track round the west wall, the service lane and the yard.
- The lane is lined at Ridge Gate density: a redwood every 5–8 m each side, with pale boles between them.
- There are 760 sword-fern clumps and 46 fallen limbs on the duff near the walls.

**The quad's three redwoods** are now 28, 25 and 19 m, bare to a third of their height, with buttresses and stubs.

**Ground and bark.**
- `k==51` is now redwood duff, with needle streaks, sorrel patches and drifts. It runs to ±300 m, so no edge shows.
- Bark `k==41` has deeper furrows and grey ridges. By day it is cinnamon instead of orange (its day boost was cut from 1.7× to 1.25×).
- Needles `k==42` are blue-green. The fern variant uses `par.x`. The day foliage boost dropped from (2.15, 1.95, 1.75) to (1.3, 1.25, 1.35): no more lime. The lawn and hedge boosts are gentler too.

**Far backdrop.** The sky's smooth hill line is now two ranks of ragged redwood spires, the far rank paler in the haze.

**Outside the Lodge Gate** (Monday's `gates`, and every look back through the gate):
- The lane runs south for 190 m: asphalt 6.6 m wide, pale kerbs, no centre line, and three iron lamps (glass and halo only).
- The drive runs east along the car park wall to faculty parking, then north. Marina and the Jaguar drive off on it.
- A gravel track runs round the west wall to the service gate (the 911's way in on Monday).
- The asphalt shader's brown verge is now only the hedge bed inside the car park.

**Daylight.** Morning and afternoon have a warmer sun, a less blue sky fill, a warm ground bounce and a golden fog (the recipe). The morning ground fog is a little thinner.

**Performance.** 60 fps capped in headless Metal on the night, day and Monday views. JS heap is 116 MB. The page size is unchanged: the trees are procedural.

**Windows** (sibling fork):
- Room 207: the west lawn, three ranks of redwoods, Whitcombe House's roof; the hills are gone and the moon is half its size (`room/dorm.js`, `opening/adapt2.py` room section).
- Room 12: looks down over the quad at North Hall's front, with redwoods above it (`classroom/classroom.js` `outside()`).
- North Hall corridor: the CAMPUS tower (lantern, pyramid cap, finial) and a redwood band behind it (`dorm/dorm.js`).
- Room 12's sun on Monday morning stays behind the building (`opening/monday.js`).

## 2. Look by hour (`opening/look.js`, `opening/adapt2.py`)

- Look `a` now has three rows:
  - **night**: outdoors after dark and at dusk, close to look `b`. Haze 0.16, halos, a soft glow, people on the light ramp.
  - **day**: outdoors by day. Shadow fill 0.18 instead of 0.42, fill light 1.08, a thin warm haze, no milkiness.
  - **inside**: the approved interiors, with a breath of mist.
- The picture eases between rows (about 0.6 s time constant) as Eli goes through a door or the hour turns.
- The yard gives out its hour set (`get NOW()` in adapt2's yard handle).
- The shader knobs are now a uniform block (`LKU`, binding 9) instead of `#define`s, so they change without recompiling. look.js creates the block's buffer itself on the first link, so pages that only take the shader edits (Altair, Siberia, which fix-night set up) keep working.
- Other pages can choose a row with `window.LOOK_ROW`. How to adopt the full painted grade on Beaumont, Elysium and the Observatory is written up in `CROSS-EDITS.md` for their owners.

## 3. The Lodge Gate lane on the roads, and Capricorn (road fork; cross-edits logged)

- **`routes/keep-up/pass.js`:**
  - The crownless poles are now trees with crowns.
  - The lawns, hedges, both hall blocks and the second chapel are gone.
  - The verges are duff with ferns, with a dense redwood block along them.
- **`keep-up/world.js`:** no centre line until the Academy gates.
- **Going Home and Virgo:** `keepUpLane` mirrors the same changes. Pisces picks them up through `going-home`.
- **Capricorn:** the box-with-spire is replaced by `schoolByDay({only:'front',avenue:392,gates:392})`: the real east front and tower, and the shared Front Gates and avenue. The white rail fence, the playing field and the yellow lines are gone.
- Shots: `after/ba-*.jpg`, `after/capri-before-after-default.jpg`.

## 4. Interiors, the quad, names

- **Day quad:** Saturday has six more students (cloister pair, tower steps, west bench, south walk) and Sunday four more (`opening/saturday.js`, `opening/sunday.js` `OUT_`).
- **Carrow House** already has its own palette, trophies and oars (`opening/carrow/house.js`). Its window now looks across the quad from the south (`opening/carrow/patch.py`).
- **Room 12's "brown slab"** was the camera pressed against Eli's hair at the door. Late-for-class now starts a step inside the room (`opening/monday.js`).
- **Camera at the hall step:** Eli now starts facing down the corridor, so the camera is no longer in the doorway (`opening/main.js`).
- **The red patch on the blond boy's neck** was Charlie's half-red face (Sunday's story) wrapping round his neck. It now stays on the face (`opening/people/crowd/crowd.glsl.js`).
- **Names:**
  - `PLAY.html` now says "Lodge Gate" for 10:38 PM.
  - The service gate in the dialogue's stage directions now matches the one built in the car park's west wall (no spoken line changed).
  - `docs/CAMPUS.md` gains the service gate, the forest, the lane, the drive and the new quad tree heights.

## Tests

- `node systems/test.mjs`: 36/36.
- `node routes/road-story.test.cjs --drive`: ran to the end (road fork).
- The opening was rebuilt with `python3 -B opening/build.py`. The courtyard and the roads touched were rebuilt too.

## Left

- **The Mac app** has not been checked. The forest adds about 85k quads (a ~26 MB vertex buffer) to the yard. The 8 GB issue was the index rewrite, which `WEBGL_provoking_vertex` already handles, but this needs one look in the app.
- **Crown shape:** the far crowns still read a little like spruces from inside the quad. A better crown card, or fix-trees' redwood, would help.
- **Not done:**
  - Pembroke still sits just outside the shut gate, between the leaves and his Jaguar.
  - No dog for Mr. Briggs.
  - The wing's west window is still the old still picture.
  - Room 207's window by day was checked only on Friday afternoon (the Saturday wake overlay covers it).
- **For other agents:**
  - Pisces' dawn bark glow (fix-sunday).
  - Yellow centre lines in Going Home's, Leo's and Libra's own `world.js` (fix-night, fix-libra).
  - The double yellow lines just inside Capricorn's gates (road kit).
  - Swapping the road lane blocks for `routes/shared/trees.js` (fix-trees).
