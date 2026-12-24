# school-rooms: what is inside the school's rooms (23 Dec)

My job was the rooms' contents: furnishings, props and decoration. The rooms themselves belong to fix-school-2 and its helpers.

## 1. One step left for fix-school-2: wire it in

None of this is in the real Opening page yet. Everything I made lives in `opening/furnish/` and comes in through one patch module.

**To do (fix-school-2):** add `r/'furnish'/'patch.py'` as the **last** entry of `PATCHES` in `opening/build.py`. It is already asked for in CROSS-EDITS.md.

- My test builds use `docs/polish/tools/school-rooms/build.py`. It runs the real `build.py` with my patch added and writes `opening/The-13th-Sign-Opening.rooms.html`.
- I never wrote the real `The-13th-Sign-Opening.html`.
- The "before" page, `opening/The-13th-Sign-Opening.rooms0.html`, is the same sources without my patch.
- Both pages are test copies and can be deleted after the wiring is done.
- **If another agent moves the text my patch looks for:** the wing changes are soft. Each one is left out with a `furnish: skipped …` warning, and the build still finishes. The office patch uses the normal `s.sub`, so a moved anchor stops the build with an error.

## 2. What changed

### Pembroke's office (office scene; `furnish/office.js`, `furnish/officeart.js`, `patch.py` `office()`)

**Paintings.** All are real CC0 museum works from `art/`, in deep gilt or black frames, each with hanging cords. They use a second picture strip, `window.FURN_OIM`, built from `art.json`.
- **Vanderlyn portrait (A-07):** east wall, lit, with a brass plate.
- **Eakins's *Biglin Brothers* (C-02):** east wall, by the door, lit, with a plate.
- **Claesz's skull still life (E-05):** over the waiting chair, with a plate.
- **Audubon's peregrines (D-19):** west wall, black frame.

**Team photographs.** Two sepia photos on the north wall, *School VIII, 1961* (with oars) and *The XV, 1958* (with a ball). They are painted in code, in black frames.

**Rug and carpet.** The flat blue and red rug is replaced by the H-03 Kashan, with its border and fringe. The carpet under the desk uses the central crop of the H-01 runner.

**Books.** The bright primary-coloured spines are repainted in old calf and cloth colours, with rubbed gilt bands.

**On the bookcase top:** a gilt cup, two silver cups, a brass carriage clock and two black deed boxes.

**On the desk:** a photograph facing Pembroke, a brass bell, a stack of three books, and a mahogany letter rack with envelopes.

**Wastepaper basket:** a wicker basket with a paper ball, by the window. It has a walk box only, no occluder.

**Lights:** two picture lights added (intensity .2, cast 0).

**Walk paths:** these stay clear. They are the walks in `sunday.js`: Pembroke in front of the desk, Eli's crawl down the east side, and the boys on the carpet.

### Athletic Building changing room (wing scene; `furnish/wing.js`, `patch.py` `wing()`)

- **Hanging kit is now cloth.** All the kit that was flat cards is replaced by `furnCloth`, which hangs from the top edge, gathered at the peg, in vertical folds that grow towards an uneven hem. That covers:
  - shirts and towels on the peg rails;
  - kit on both sides of the island's hook rail;
  - towels over the shower wall;
  - shirts on the locker doors.
- **Kit bags are now duffels.** Twelve kit bags that were boxes are replaced by `furnBag`: a slumped soft body with fuller ends, a zip and two black handles. Only boxes of kit colour at least 20 cm tall are changed. Folded towels and shirts lying on things stay as they were.

### Tower stair (wing scene; `furnish/wing.js` `furnWingProps`)

The bare stone walls get six framed museum pieces from the props pack. Each hangs 1.75 m above the tread below it, so the pictures climb with the flights:
- Watkins's redwoods (B-21) and Weed's Yosemite (B-22);
- Heade's *Point Judith* (B-18);
- Rowlandson's fencing school (D-25);
- C-14;
- Harnett's memento mori (E-02).

They are props with `solid:false` (no occluder and no collision) and have no lamps. None of these pieces was used elsewhere in the wing.

### Carrow House decanter (`opening/carrow/house.js`, the Carrow helper's file; logged in CROSS-EDITS)

The task was queued to me as "Carrow's decanter reads flat."
- **Before:** a flat black bottle with flat orange glasses.
- **Now:**
  - The decanter is cut glass with eight facets, and you can see through it.
  - The whisky (k63) is a darker amber. The first pass was too orange, so I toned it down.
  - The tray (k64) is polished silver.

## 3. Rules kept

- **Occluders:** none added. The office basket's `solid()` was removed, and the stair pictures use `solid:false`.
- **Lamps:** two picture lights in the office scene and none in the wing.
- **Other agents' files:** the only one I edited is `carrow/house.js`, logged twice in CROSS-EDITS. I changed nothing in the wing's source files: the Athletic changes are made at build time by my patch, and each one is skipped if its anchor text has moved.
- **People and motion:** nothing touched.

## 4. Checks

- `node systems/test.mjs`: **37/37 passed**.
- **WebKit (the Mac app's binary, in a test bundle in the scratchpad):** the rooms page loads on Friday `hall` with ready true, no errors, and the scenes hall, room, yard and wing. It draws correctly (the third-floor corridor shot).
- **Chrome (headless):** loads with ready true on these steps:
  - Friday `hall`, `classroom`;
  - Saturday `bt-carrow`;
  - Sunday `damage-control` (office).
- **WebKit, Sunday `damage-control` (office step):** ready true, no errors, scenes office and yard.
- **Walk check** (`opening/wing/check.js` in WING_HALL mode, run on the rooms page by `docs/polish/tools/school-rooms/job-walk.js`):
  - **Passes:** down the tower stair (past the new pictures), out to the quad, into North Hall and up to Room 207 (`walk2.log`).
  - **One earlier run stopped** in the third-floor corridor at x 28. The boys walking that corridor were in the way. My pictures are `solid:false`, which the props code adds to neither `solids` nor `boxes`, and the re-run went through.
- **Memory (Mac app binary, Friday `classroom` step, peak footprint of the new WebContent process):**
  - before (rooms0): **3,350 MB**;
  - now (rooms): **3,468 MB**, so +118 MB.
  - Both pages were measured today in the same way, so they compare with each other but not with fix-school-2's earlier 2,661 MB: the baseline has grown since that measurement.
  - The sampling can also catch other agents' WebKit runs, so take ±100 MB as noise. Both are far under the app's 8 GB limit, but both are over the ~2.7 GB in the brief, and most of that was already there before my changes.

## 5. Shots

Before/now sheets are in `docs/polish/shots/school-rooms/`:
- `contact-office.jpg`: east wall, north wall, bookcase, rug, desk. Before on the left, now on the right.
- `contact-athletic.jpg`: the changing room, the island, the pegs, the lockers.
- `contact-stair.jpg`: the tower stair.
- `contact-carrow.jpg`: the decanter.
- `contact-all.jpg`: one sheet of the biggest changes.

**Not in the shots:** the whisky darkening, and the office's resized team photos and skull picture. Both were changed after the last shoot.

The single shots are in `before/` and `pass2/` (`o-` = before, `n-` = now).

## 6. Still open (harsh critic)

- **Athletic island:** three boxes on top of it stay boxes, because they are under 20 cm tall (a red one shows).
- **Classroom shots:** not taken. I stopped them when the lead asked for fewer browser runs.
- **Seen in passing, not mine:** on the WebKit damage-control shot, one blond boy on the bench has a solid red face (`/private/tmp/claude-501/s/722965113166/scratchpad/sr/wk-office.png`). It is probably a skin or material issue for the people or materials agents.
- **Office books:** the spines read lighter on screen than the colours painted on the sheet. The room's lighting lifts them, but they are much calmer than before.
- **Office north wall:** still plain between the doors. The two team photos and the old print are all that fit without blocking the doors.
- **Stair pictures:** unlit. Each would need a picture light, and the lamp cap stops that.
- **Rooms already strong:** I did not add to the Great Hall, entrance hall, library, clock room, Long Room, chapel or Room 207. North Hall and the classroom were still being worked on by their own helpers.
- **The art atlases:** they hold only nine portraits (A-01 to A-16), and every building already repeats them. There are no new portraits, no sporting prints beyond the rowing pieces, and no flags, banners or trophies as images. New portraits would have to be painted in code or sourced. I downloaded nothing.
