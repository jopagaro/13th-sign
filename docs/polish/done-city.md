# w3-city: Aries and the drive to Siberia, on the real city (23 Dec)

Both roads now run in Keep Up's world, on its streets, under its bridge, beside its bay. The city round them is Keep Up's own, built by its own code (`routes/aries/acity.js`, a closed copy made by `routes/aries/acity-src/gen.py`, the way Going Home's `kroad.js` is made). So the bridge, shore, downtown, Harbour Heights and Libra's streets stand exactly where Keep Up, Leo, Libra, Scorpio and the 3D map have them. Siberia's frontage is `routes/kessler-street.js` (KESSLER), the same frontage Scorpio and Gemini draw.

![old and new routes](shots/city/routes-before-after.png)

(Keep Up's world, in metres, with x flipped so it reads like map v2b. Dashed lines are the old lines, set down from Altair the way the map used to place them. Grey is Keep Up's road into Altair.)

## The routes

**Aries, 12:10 AM, "Under the Bridge"** (4491 m; before it was 4000 m and ran 4.4 km south into nowhere)
Altair's kerb (Keep Up's 8900, where Keep Up ends) → Kessler Street, past Siberia's door on the right at 117 m (Aria names it at the end) → the start lights at the corner (352) → Slip Road → the Quay (Keep Up's harbour edge) → Orpheus (1140) → Harbour Avenue → the Embarcadero → Pier Row → **under Ascension Bridge's south approach** (about 3600–3660), between the real anchorage and the bluff with the deck about 35 m overhead → the Ferry Terminal → Cannery Market → the Long Pier (Keep Up's shed pier at x −76 is left out; the Long Pier stands there) → the finish at the pier end, then the turn and the freight shed as before. Westbound along the shore with the water on the left, as map v2b has it. The rival, traffic and the meet points are re-timed to the new length; checkpoints are at 700, 1700, 2910 and 3600.

**The drive to Siberia, 12:40 AM** (to the door 4490 m, about 4 min at the pilot's pace; before it was 2944 m)
It starts in the freight shed beside the Long Pier, where Aries' story run leaves the two cars (`PIER`, unchanged), not at Altair: the Friday timeline says "12:40 in the pier shed". Then: up the shed's quay → right along the shore → under the bridge → left under Keep Up's ramp up **Ramp Street** → across Vallejo (Libra's) → Lantern Row and **the Old Quarter** (the drive's own old-quarter houses, the Lux cinema and the diner, 430 m on from where they were) → right onto **Broadway** (Libra's) → **Canal Street** → left at the canal → right over **the canal drawbridge** (Gemini's canal at lap x −310, 40 m of water; the leaves, gates, tender's house and tugs are scaled to it, and Vera's pass is still on it) → left up Warehouse Row → right to the docks → right onto **Kessler Street** → parked across from Siberia's door (Gemini's lap (0, 0), within 5 m). The route is a sensible detour: Siberia is only about 300 m from Altair, but from the pier shed this is the way round. The car stops where `siberia/` begins, with the same frontage, queue, rope and doorman.

## Hand-overs
- Keep Up ends at Altair (8900), and Aries starts there (`KU.s = 8900`).
- Aries ends at the pier end; its story run turns into the freight shed (`SHED`). The drive's s is Aries' s less 4976, so it starts where Aries leaves the cars.
- The drive parks at DOOR−13..DOOR+7 on Kessler Street, across from the door. `life.js` uses DOOR for the end camera, and `siberia/` is the walked page from that door.
- `road.json` line positions moved with the roads (cross-edit, logged). Aries: 800 and 2750. The drive: 150, 420, 640, 1000, 1450, 2400, and the vera-passes cue at 3735 on the drawbridge. No words changed.

## What changed (files)
- `routes/aries/`: `files.txt` (acity instead of kroad); `world.js` (route, bends, kerbs, duel script, sections, CITYMASK: what of Keep Up's city to leave out, Keep Up's parked cars); `landmarks.js` (Kessler and Siberia front, docks, quay, Harbour Avenue, the shore and under-bridge lamps, Cannery Market, the pier; the old freeway, bridge and horizon pieces are no longer called); `acity-src/` (gen.py and glue.js) → `acity.js`.
- `routes/altair-to-siberia/`: `files.txt` (+ ../aries/acity); `world.js` (route in Keep Up's world, DOOR and DBM, kerbs, bays, zones, crossings, shader marks, fog, CITYMASK, ACITY drawn and its cars); `landmarks.js` (oneCity(): pier shed and quay, Ramp Street rows and cross streets, the old quarter moved, drawbridge rescaled with canal quays and water, canal street, Warehouse Row, Siberia at DOOR, ground behind its own houses); `life.js` (gates and wait at the drawbridge, talk ranges, strolls, door camera).
- Shared or others' files (all logged in `docs/polish/CROSS-EDITS.md`): `writing/friday-part-two/road.json` (+ make.py output, `systems/dialogue-friday-two.js`), `routes/going-home/kroad-src/gen.py` (now also regenerates acity.js), `map3d/tools/city.py` and `map3d/build.py`. The movement session is noted in `docs/motion/CROSS-EDITS.md`; Aries had no `motion-` tags.
- Keep Up's city walls that would stand across a new street are dropped by edge test (`across()` in glue.js), below 6 m only, so decks overhead stay.

## Before / after
- Aries: `shots/city/sheet-aries-before.jpg` → `shots/city/sheet-aries-after.jpg`. The after sheet includes the under-bridge view, Siberia's door from Kessler Street and the aerial with the bridge, ferry terminal and Long Pier.
- The drive: `shots/city/sheet-drive-before.jpg` → `shots/city/sheet-drive-after.jpg`, with the drawbridge and the door.
- Single frames are in `shots/city/before/` and `shots/city/after/`. `tools/city/after.sh` re-shoots them.

## Tests
- `node systems/test.mjs`: all 37 passed.
- `node routes/road-story.test.cjs`: every hand-over passed.
- `--drive`: Aries ran 4726 m to the stop, won and lost both, about 90 s, 2 hits each. The drive ran 4484 m, 244 s, won, 0 hits.
- Both pages load to `ready` in headless shots: Aries 23.3 MB, the drive 35.1 MB.
- 3D map: re-traced, city.py and build.py, stills re-shot. `PINCHECK`: Aries starts at Altair (0 m) and ends at the Long Pier (0 m). The drive ends at Siberia (6 m). Its start is 159 m from the Long Pier pin, because it starts inside the shed beside the pier, not at the pier end.

## Polish pass (same day, after the lead's review)
- **Canal Street's crossing** has a real bridge: a low iron truss on each side (top chord, verticals, diagonals and a handrail), the deck's girder face, stone abutments, cross beams and a lamp at each corner. You see it 127 m along the canal from the drawbridge (`drawbridge()` in routes/altair-to-siberia/landmarks.js). Picture: `shots/city/after/drive-canal-truss.jpg`.
- **Under the bridge in Aries.** Keep Up's ramp deck now has a double row of sodium lamps under it every 10 m; they sit in a far chunk, so they read from about 300 m off. Each of the ramp's six columns beside the road has floodlights at its foot and light climbing it, and mist hangs in the light under the deck. In the chase camera the deck, the columns and the lit anchorage frame the road from about 3500 m (`shots/city/after/aries-under-approach.jpg`, `aries-under-chase.jpg`). racekit has no road hook for a look-up camera, so I left r-feel a note in CROSS-EDITS.md.
- **The line now reads "It's on the left."**, which is right for the new route.
- **`map3d/tools/frames.py` runs again.** It skips files that are not traces, places both roads as laid, and anchors Gemini at the drive's door. w3-farworld is told.
- **Ramp Street and the pier quay have life.** Ramp Street has cars in all five bays, 15 groups of people at shop doors and corners, and eight blade signs. The quay has four cars, two anglers and a bait hut with its lamp. Four people stroll on the shore road. Pictures: `shots/city/after/drive-ramp-street*.jpg`, `drive-quay.jpg`, and the whole pass on `shots/city/sheet-polish-pass.jpg`.
- **Old builders removed.** I took 15 dead functions out of Aries' landmarks.js (the freeway, its own bridge, the terminal, piers, tram, cafe, marina, market, stadium, tall ship, wheel, horizon, the old roadbed and pier shed), and 22 out of the drive's (downtown and its landmarks, underFreeway, warehouses, backdrop and their helpers).
- Tests are still green: systems 37/37, road-story every hand-over, `--drive` gives the same numbers. The note for w3-links to check Altair One → Aries → the drive → Siberia is in CROSS-EDITS.md.

## What's left
- Ramp Street is a new street through Keep Up's city ground at x 640 (Keep Up has no street there). The drive builds its houses; other city pages do not show it yet.
- A look-up camera beat under the bridge needs a racekit hook (r-feel).
- The drive's start is 159 m from the map's Long Pier pin, because it starts inside the shed beside the pier, not at the pier end.
