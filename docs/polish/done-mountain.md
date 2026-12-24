# w3-mountain: Capricorn, the Pisces road, the observatory, Elysium, the Long Way Home

Tools: `docs/polish/tools/mountain/` (`shoot.mjs` is the sunday-fix shooter with `tour`/`rcam`; `sheet.py` makes contact sheets; jobs `ref.json`, `before.json`, `cap-after.json`, `pr-after.json`, `obs-after.json`, `final.json`). Shots and sheets are in `docs/polish/shots/mountain/`.

## 1. What makes the reference strong (Keep Up down Blackwood Pass, Scorpio)
Sheets: `shots/mountain/ku-sheet.jpg`, `shots/mountain/sco-sheet.jpg`.
- **Near-road density.** Full-tier redwoods 8–14 m off the paint, about one trunk every 2 m, with ferns and young growth at their feet. The road is never shown against bare ground.
- **The road's own furniture, continuous.** Steel rails along every drop with reflectors every 12 m, chevrons with lamps on the bends, stone parapets round the hairpins, and lamps every 36 m. Rock cuttings where the road bites into the hill.
- **Set pieces about every 200 m.** A cottage, a call box, a shrine, a spring and a slip repair: something to read at every bend.
- **Material richness.** The wet, reflective road; bark, moss and stone all carry relief and wear, and nothing is a flat colour.
- **Light and air.** Moon shafts, mist planes between the trunks, a painted cloud sky with a crescent moon, and layered distance with each ridge paler than the last.
- Scorpio adds lit brick warehouses, refinery tanks and containers on a reflective street. The light sources are in the scene, not just the sky.

## 2. Gaps found (before)
Sheets: `before/` and `cap-sheet.jpg`, `pr-sheet.jpg`, `lwh-sheet.jpg`, `obs-sheet.jpg`, `ely-sheet.jpg`.
- **Capricorn:**
  - Redwoods stood in rows on gold grass with no understory.
  - The land was blended flat to the road within 19 m, so the 31 corners never felt cut into a mountain. There was no rock, no wall and no turnout.
  - The rails were one flat strip, and the posts were sparse.
  - The road was purple-blue, with paint on a crumbling county road.
  - The summit was one small dome and a lot.
- **Pisces road:**
  - The climb's woods were flat cards, near black, with no ground cover near the road.
  - The fog was one uniform density, and nothing caught the head lamps.
  - The rails were one flat strip, there were no chevrons, and there was no rock or stone at the corners.
- **Observatory (walked):** the ground near the dome was a flat dark green, with blob shrubs in a thin scatter.
- **Elysium:** the inside is good; the outside is plain but reads as a club front. Low priority.
- **Long Way Home:** its mountain leg uses MTN and the shared trees. It is moderate, and the lowest priority.

## 3. What I changed
### Capricorn (`routes/capricorn/`, all mine)
- **land.js:**
  - On the climb, the descent and the upper hills, the hill now rises on the uphill side within 5–9.5 m of the paving instead of easing out over 19 m. The new global `gBank` marks where.
  - The terrain clamp is tighter there.
  - The School Hill redwoods throw deeper shade (`woodOf`).
- **slopes.js (new, in files.txt after places):**
  - `cutFaces()`: rock cut into the hill wherever the rise at 7 m is over 2.1 m. The face is broken (upright foot, a ledge, blocks standing out row by row), has a gravel ditch at its foot, and has stones fallen out of it.
  - `outWalls()`: battered dressed-stone retaining walls under the outside of every hairpin, with a coping.
  - `turnouts()`/`turnoutsBuild()`: gravel turnouts on the downhill side of long straights, with whitewashed stones and boulders.
  - `chaparral()`: manzanita and coyote brush every 3 m, live oaks on the banks, and up to 9 redwood pockets in the gullies, each with bays and ferns.
  - `poles()`: telephone poles with crossarms, insulators and sagging wires along the lane, and mailboxes and tube gates at the farm drives.
  - `understory()`: ferns, fallen logs, stumps with fairy rings and bays on School Hill.
  - `summitHall()`/`summitHallBuild()`: the observatory's long stucco hall, with a porch toward the lot, arched windows (one lit) and the great dome at its far end. It sits beside the small dome, the same plan as the walked observatory. Five lot lamps were added.
- **places.js:**
  - The rails are now a galvanised W-beam on timber posts and blocks, with flared ends and run as continuous runs (`railRuns`). There is a reflector on every 4th post, white on the right and amber on the left.
  - The climb is unpainted with a worn, crumbling edge.
  - The verges in the woods are forest floor with litter.
- **day.js:**
  - New k33 cut-rock material: beds, joints, cracks, iron stain, lichen on the ledges and dust at the foot, with relief.
  - The road shader draws no paint where the pave colour says so, with a crumbling edge.
  - Sky fill made less purple (`dySky`).
- **build.js:** calls the new passes before `terrain()`.
- **Page:** 25.9 MB, up from 25.8 MB. 1.16 M quads in 2,954 chunks.

### Pisces road (`observatory/road/`, mine)
- `files.txt` now packs `../../routes/shared/trees`.
- **world.js:**
  - `woodsNear()`: about 560 built redwoods, firs and bays, and 1,675 sword ferns, within 40 m of the climb. They are drawn by the shared TREES night kit through a small `K` adapter onto this page's `q`/`post`. The corners stay open, and the big flat cards no longer stand within 38 m of the climb.
  - `roadSides()`: rock cut into the bank where the hill rises, stone walls round the outside of each corner, and chevron boards on them with k23 reflective faces.
  - The rails are a 4-facet W-beam on paired timber posts.
  - **Fog:** density now drifts in slow wisps off the sea, at two scales and blown along, and the top of the bank rolls. The head lamps' beams stand in the fog: light scattered back along the view over the first 40 m, stronger where the fog is thick.
- **Page:** 21.3 MB.

### Walked observatory (`observatory/`, mine)
- **shade.js:** the mountain's ground (k77), within 45 m, now reads as combed tufts of pale dry wild oats, bare decomposed-granite paths, loose stones, and dark green under the shrubs.
- **place.js:** 520 bunch-grass tufts and 160 young chamise within 30 m of the brow (all low, so the views stay open), 220 more chaparral shrubs down the shoulders, 18 rock outcrops and 24 more oaks.
- **Page:** 8.0 MB.

### Elysium, Long Way Home
- Not changed (see what's left).

## 4. Checks
- `node systems/test.mjs`: all 36 passed.
- `node routes/road-story.test.cjs --drive`: runs clean, with nothing failing for my roads.
- **Pilots** (`docs/polish/tools/sunday-fix/pilots.json`, log `shots/mountain/pilots.log`):
  - Capricorn: won in 153.98 s, gap 14, 0 hits, 0 drops. This is the same as before.
  - Pisces road: 0 hits, 0 drops. It runs on past `G` as before, since the story parks the car.
  - Long Way Home: won in 370.4 s, 0 hits.
- No place has moved, and the race lines, timings and story beats are unchanged. No `motion-` tags were touched.

## 5. Before/after sheets
- Reference: `shots/mountain/ku-sheet.jpg`, `sco-sheet.jpg`.
- Before: `shots/mountain/cap-sheet.jpg`, `pr-sheet.jpg`, `obs-sheet.jpg`, `ely-sheet.jpg`, `lwh-sheet.jpg`.
- After:
  - `shots/mountain/cap-final.jpg` (Capricorn tour, the far side, close-ups of the cuts and the summit hall)
  - `shots/mountain/pr-final.jpg` (Pisces road)
  - `shots/mountain/obs-after1.jpg` (observatory)
  - `shots/mountain/cap-after1.jpg` (the first pass, with the pale "pipe" rock that was then fixed)
  - The raw shots are in `final/`, `after3/`, `after2/` and `after/`.

## 6. What's left
- **Capricorn's climb is still sparser than Blackwood Pass.** That is partly by design: open chaparral and gold grass at golden hour, not redwood forest. But the hillsides between the corners could take denser brush and more oak clumps. The cut faces read as warm sandstone in the low sun, and some are long and even; they could be broken into shorter cuts.
- **Oaks** (w3-coast's `routes/shared/trees.js`). The live oaks read as dark lumpy blobs against the low sun, with a few stray lumps on sticks. A lighter, more broken crown edge for `liveOak` would lift Capricorn's hills more than anything else. I did not touch it.
- **The Pisces road's tour point past `ROADVIS`** (m 4271) shows the void past the summit. Cars never go there in play.
- **The Pisces road bridge:** the main cables are flat unlit red where they come down to the deck at mid-span. They could take the moon and fog.
- **Elysium outside:** the club's front could take a stone base, a cornice and some facade relief. The inside is already at the bar.
- **Long Way Home:** shares MTN, but not Capricorn's slopes.js. Packing `../capricorn/slopes` there would need its `ground()`/`LEVEL` globals, which that page doesn't have.
- **Far views** are w3-farworld's: see the hand-off in `CROSS-EDITS.md`.

## 7. Second pass (the lead's notes, 23 Dec evening)
Sheets: `shots/mountain/cap-pass3.jpg` (Capricorn tour, the far side at night, and close-ups of the cuts, chevrons, the summit steps, the car park and a farm) and `shots/mountain/ely-pr-pass2.jpg` (Elysium's front and the Pisces road tour). The raw shots are in `pass3/` and `pass2/`.

1. **Cut rock (`slopes.js cutFaces`, `day.js` k33):**
   - Cuts now run 18 to 80 m and are broken by grassed-over banks of 8 to 38 m. Each cut tapers into the grass at both ends.
   - The geometry has real shape: an upright foot, undercut shale beds in some rows, a ledge, the upper face and the crest. The shape varies smoothly in 7.5 m blocks with a little row-to-row jitter.
   - There are fractured blocks standing out of the face, a talus wedge and rubble at the foot, and shrubs on the ledges and along the crest.
   - The shader is new: darker buff-grey sandstone beds with recessed dark shale partings, wandering fractures (no grid), dark varnish streaks, grey-green and orange lichen on the tops, iron stain, and ambient occlusion low down.
2. **Terrain:**
   - Hollows are greener and darker and spurs paler. This is baked from the land's curvature into the vertex colours, near and far.
   - Near ground (k10): cattle trails along the contours, and erosion gullies of raw soil down the fall line on steeper slopes. Both fade out before they alias.
   - Far hills (k15): the same hollows, gullies and trails at larger scale.
   - `outcrops()`: sandstone outcrops on the spurs with shrubs, and single boulders in the grass, from the hills lane to the far side.
3. **Road:**
   - A yellow hairpin-warning diamond with an advisory speed plate (15/20/25/35 MPH) before every corner over 55°.
   - Chevrons now on every corner over 45° (they were on hairpins only).
   - White cat's eyes along both edges of the climb.
   - The road shader adds patches with sealed seams and thin black tar snakes. The first version glared white in the low sun; that is fixed.
   - A ragged gravel strip spills off the crumbling edge (k21).
   - The turnouts now have a bench and a brown VISTA POINT board.
   - The numbered corner plates were already on every corner (`cornerPlate`).
   - The sign sheet grew from 16 to 20 rows (`SIGNROWS` in places.js). New tiles: the diamonds and speed plates in row 2. New rows: the observatory board, the Ascension Head turn-off, VISTA POINT and a ranch board.
4. **The far side at night:**
   - Amber cat's eyes on the centre line and white on the edge lines.
   - Guide posts every 24 m, with reflectors that glow after dark (k32).
   - Curve warnings and chevrons on the far side's own bends, found from the road line (`farBends`).
   - Dry-stone walls along field edges where the land is level with the road.
   - The green ASCENSION HEAD 2 / OLD STATE ROAD board.
   - Three farms (`farmSites`/`farmBuild`): a white farmhouse with lit windows and porch lamp, a red barn, a yard light, oaks, and the ranch board and mailbox at the road.
   - No gas station or roadhouse: the atlas has none at Ascension Head (Summit Gas is on Keep Up's pass).
5. **Summit (`summitGrounds`):**
   - The county's brown BLACKWELL OBSERVATORY board at the car park's mouth.
   - A stone kerb along the car park's road side.
   - A flight of stone steps from the car park up to the dome's terrace, with cheek walls and four lamps. The car park wall now opens for it.
   - Four benches on the terrace.
   - Three parked saloons in the bays. `world.js` ROUTE now has `parked:[{mesh:'saloon'}]` so that the pack includes the saloon.
6. **Elysium's front (`hall.js`, `shade.js`):** a rusticated darker stone base with a chamfered capping, string courses at both floors (across the door too), a three-step cornice with dentils, a parapet, and ashlar block shading on the front (staggered joints, each block its own shade, weathering).
7. **Pisces road bridge:** a necklace of warm bulbs on stalks every 6.25 m along both main cables, each with its glow, as on Keep Up's bridge.

**Checks after the second pass:**
- `node systems/test.mjs`: all 37 pass.
- `node routes/road-story.test.cjs --drive`: no failures.
- Pilots (`shots/mountain/pilots2.log`):
  - Capricorn: won in 155.3 s, gap 14, 0 hits.
  - Pisces road: 0 hits, 0 drops.
  - Long Way Home: won in 370.4 s.
- The movement session's `../shared/npcwalk ../shared/walker` lines in Capricorn's files.txt and all `motion-` tags are kept.

**Pages:**
- Capricorn: 28.4 MB (was 25.9). Of that, +1.8 MB is the saloon mesh and the `woman`/`man2` cast that pack.py adds with a saloon; the rest is the new geometry (1.25 M quads).
- Pisces road: 21.5 MB.
- Elysium: 24.7 MB.
- Observatory: 8.0 MB.

## 8. Not done: w3-links' KROAD request (done-links.md items 20, 21, 22)
I did not do this one. It is a page-level re-engineering of three pages, not polish, and these are the blockers I found:
- **Long Way Home legs 5–6 (from s 560):**
  - The page draws with its own engine: six legs, zones, dawn and `AIR`, all in world.js. Going Home and Virgo were built around `KROAD.frame`, which draws Keep Up's whole scene with Keep Up's night shader and sky.
  - Driving KROAD here means rebuilding the track from `kLine` past JB, and rewriting `drawEnvironment` for s > JB to call `KROAD.frame`.
  - Then the dawn (a grey sky on the bridge, sunrise at 4822, `dawnAt`/`lightAt`) has to be carried into Keep Up's shader, which has no dawn.
  - The race end has to be re-checked against `opening/monday.js` (the TURN positions at the Lodge Gate), and Vera's join from the last tunnel re-placed.
- **Capricorn far side and the Pisces road:**
  - `KROAD.placePart`/`buildPart`/`drawPart` give only the bridge; Ascension Head and the roundabout aren't in it. Adding them means a new part in `routes/going-home/kroad-src/glue.js`, which isn't mine, and regenerating `kroad.js`.
  - KROAD also needs Keep Up's textures (forest, bark, hall, city), which Capricorn and the Pisces road pack without (`--skip`). That adds several MB per page.
  - Aries is listed as the example, but its world.js does not call `placePart` yet (only a comment in landmarks.js), so there's no working host to copy.
- **What I'd suggest:** first, whoever owns `glue.js` adds an "Ascension Head part" (the roundabout, the headland, the tunnel-2 portal and the bridge) with a `drawPart` that takes the host's air. Then I can swap Capricorn's and the Pisces road's `bridge()` for it.
  - The Long Way Home's legs 5–6 should be a separate task, given the dawn lighting work.

## 9. Third pass (23 Dec): the observatory's architecture, quieter road patches

The lead's notes on `cap-pass3.jpg`: the observatory read as flat white boxes, with a red square and blank arches, and the road patches read as black holes.

**The observatory** (`slopes.js` `summitHallBuild`, `places.js` `summit`, `slopes.js` `summitGrounds`) now reads as Lick in the 1880s at golden hour.
- **New materials** in `day.js`:
  - k34 is warm lime stucco, with trowel marks, hairline cracks and rain stains.
  - k35 is a dome's painted steel plates, with plate seams, a dull sheen and rust weeping from the seams.
- **The hall:**
  - It stands on a dressed-stone base with a projecting base course.
  - Pilasters carry bases and caps. Above them run a frieze, a three-step cornice with dentils, and a hipped roof with standing seams and a ridge.
  - The windows are deep-set arched sashes in moulded surrounds, with keystones, sills and glazing bars. Most glow warm in two tones (k32), and a few are dark.
  - The porch has four columns on plinths, an architrave, a pediment and five stone steps. Its panelled door sits under a lit fanlight, with a porch lamp pushed to LAMPS.
- **The great dome:**
  - It sits on a stone plinth with a stucco drum, a cornice and twelve small arched drum windows in frames.
  - A catwalk with a two-rail iron balustrade runs round it.
  - The dome has 48 segments of plates, 24 ribs, and the shutter slit between two heavy rails.
- **The small dome:**
  - It now uses the same stucco and plates, with 20 ribs, the slit rails and a catwalk with its rail.
  - Eight round windows sit in the drum.
  - The red square is gone. In its place is an arched lit window in a frame.
- **The grounds:** a flagpole with the flag out on the sea breeze, a bronze plaque on a stone block at the foot of the steps, and the visitors' board at their head.

**The road patches** (`day.js`, k1) are fewer: the chance per cell dropped from .06 to .028. They now differ only a little in tone (×0.70 of the road around them), with a matte finish, a feathered edge with only a faint seam, and a crack running through about half of them. Nothing near the road reads as a hole now, at tour02, tour04 or the top approach.

**Sheets:**
- `docs/polish/shots/mountain/obs-pass4b.jpg` shows the porch, windows, great dome, steps and summit lot.
- `docs/polish/shots/mountain/obs-pass4.jpg` shows those plus top-hall, top-approach, tour02 and tour04. It was shot before the arch-head fix, so voussoir spikes still show in it.
- Raw shots are in `pass4/` and `pass4b/`. Compare with `cap-pass3.jpg`.

**Checks:**
- `systems/test.mjs`: all 37 passed.
- `road-story --drive`: 0 fail or error lines.
- Capricorn pilot: won in 155.26 s, gap 14, 0 hits, 0 drops (unchanged).
- Page size: 27.7 MB, 1.26 M quads.
- `npcwalk`/`walker` and every `motion-` piece are kept.
- Only my own files changed, so there is no cross-edit to log.

**Left:**
- The golden-hill terrain and the oaks are waiting on w3-valley and w3-coast. The lead will bring their solution here.
- The interior through the lit windows is only a glow, not a modelled room.
- Ascension Head and KROAD now belong to w3-head.

## 10. Fourth pass (23 Dec, evening): the land round the summit and the climb, then the domes, the car park, the windows, the night observatory, Elysium's front

The lead passed on the user's words, "observatory looks great but the outside world around it needs a ton of work", and made the land the first job.

**The hills (Capricorn).**
- **The near ground and the far hills are one look now.** Capricorn uses w4-vineyard's `routes/shared/hills.js`, as Taurus does, so the interior's hills match across pages. Details are in CROSS-EDITS.md.
  - k 15 (the 40 m far mesh) is `hlSurf`, with `HILLS.cover(base,x,y)` in its vertex colour (oak wood, chaparral, rock, tone).
  - k 10 (the 5 m near mesh) takes its dry grass from the same straw.
  - `hlLight` turns the shaded side of a hill olive and blue-grey.
- **Fixes to the ground.**
  - The old near-ground mottle and bare-dirt blotches are gone, and the contour trails are faint.
  - The far mesh's 40 m chords used to stand through the near ground in the hollows as flat pale polygons (`land0/cap-x-climb-air.jpg`). The far mesh is now sunk up to 7 m below the near ground, deeper the further inside it is.
- **Woods, scrub and rock.**
  - The oaks (3D trees near the road, the solid far oaks out to 650 m) are thicker down the folds and on north faces and thinner on the spurs. The caps went from 60 to 130 and from 1700 to 2400.
  - The chaparral's colour is darker.
  - About 170 granite tors break through the ridges round the top. They use a new k 37 (weathered grey granite: speckle, streaks, lichen), with manzanita and coyote brush round them.
  - The cut rock's pale lichen blotches and the bright talus wedges are toned down.
- **The air.** The haze is blue-violet (.31,.33,.58), not lavender-white. It is softer toward the sun and builds more gradually (exponent 1.25 → 1.12).

**The summit.**
- **The car park** is asphalt (new k 36): sun-greyed and worn, with two rows of painted bays and oil in the middle of each. It replaces the estate road's dirt and the dashes that floated on it. The kerb and the low stone wall stay. The third parked saloon moved into a bay (logged in docs/motion/CROSS-EDITS.md).
- **Tended terraces.** Round the buildings the terraces' ground is a kept, greener grass (`summitAt()` feeds land.js's lawn factor).
  - Gravel walks run along the hall's front and out to the great dome.
  - Bunchgrass grows in clumps, with manzanita and coyote brush round the rim.
  - Coast live oaks frame the hall, the great dome and the small dome.
- **A viewpoint across the road** from the parking (`summitGarden()`, `VIEWPT`): a gravel path out to a paved half-round with a stone parapet and an iron rail, a coin telescope on a post, a bench and the VISTA POINT board.
- **The domes** are painted steel now, not a white glass grid.
  - New k 35: off-white and matte, with faint plate seams (the joins across fainter than those up), weather streaks and a slight sheen.
  - The 24 and 20 ribs are thin (2 cm).
  - The slit and its rails are dark.
- **The windows.** The hall's lit windows show a room behind the glass (new k 38): a lamplit wall, bookcases with rows of coloured books, and over them a framed painting (a landscape, or a portrait in about half the windows), with the sky faintly in the glass. The lamps are on inside by the time the race arrives.

**The observatory page (night, `observatory/place.js`).**
- The small dome has 24 ribs stopped either side of the open slit, and a catwalk ring with an iron rail round the drum's head.
- The red window has a stone surround with an arched head.
- Two lamp standards stand on the terrace's edge, with warm lights and glows (the lamp count went from 16 to 18; NL is 20).
- The great dome has 24 ribs.
- Not done: the story has **no moon** that night (README, `sun-terrace`), so I did not add moonlight. The far view (the city and the bridge across the strait) is w3-farworld's FARWORLD, already wired in.
- Shots: `shots/mountain/obs5a.jpg` (before), `obs5b.jpg` (after).

**Elysium's front (`elysium/hall.js`).** It already had the canopy marquee with the lit name, the rope, the bay trees, the sodium standards and the fronts across the road. I added:
- the valet stand dressed: a lacquer face with brass rails, a key box with tags on a post, and a small brass reading lamp
- four long black planters of clipped box hedge with white flowers along the front
- a lit brass number plate by the door

Elysium's Marina setting by the bridge's south foot is the far world's (w3-farworld) and is not touched here. Elysium rebuilt cleanly (24.1 MB), but I did not re-shoot it: the machine's three browser slots stayed full for over 30 minutes, so I stopped my queued job.

**Before and after sheets** (`docs/polish/shots/mountain/`):
- `land0-sum.jpg` and `land0-climb.jpg` are before; `land6-sum.jpg` and `land6-climb.jpg` are after (final).
- `land5` is the same build with the near ground's cattle trails still on, and the room windows brighter.
- `land1`–`land3` are the steps between.
- `land4` is all black. It was packed while w3-head's in-progress head.js/kroad.js threw in `drawHead`, so it is not a picture of this work.

**Checks (fourth pass):**
- `systems/test.mjs`: all 37 passed.
- `road-story --drive`: 0 fail or error lines.
- Capricorn pilot: won in 155.26 s, gap 14, 0 hits, 0 drops (unchanged).
- Capricorn page: 31.2 MB, 1.52 M quads. About 2.2 MB of the growth since §9 is w3-head's kroad/head work, packed in with it. Observatory: 8.5 MB. Elysium: 24.1 MB.
- npcwalk, walker and every `motion-` line are kept. The Pisces road and the Long Way Home were not touched (w3-head's).

**Left:**
- From the air, the shared hills' cattle trails on the far mesh read strongly (noted to w4-vineyard).
- The k 38 rooms are a painted picture: no parallax, no modelled furniture.
- The viewpoint's path reads as a plain gravel strip.
- Elysium's Marina setting and the city and bridge from the observatory are the far world's (w3-farworld).
- In the story there is no moon over the observatory that night.

## 11. Fifth pass (23 Dec, late): the stripes, the car park's edge, a hanging oak, the summit grounds

- **The contour stripes** had two causes, and both are fixed.
  - `routes/shared/hills.js` (w4-vineyard's; edited with the lead's leave, logged in CROSS-EDITS): the cattle trails are sparse, broken into lengths, patchy, faint (×.30) and gone by 40 m from the eye.
  - Capricorn's own k 10 "terracettes" (`sin(w.z*3.1…)`, a 30% darkening every 2 m of height within 110 m) were the strong stripes in `cap-x-climb-air` and `cap-x-sum-below`. They are now 10%, broken, and within 45 m only.
  - Taurus was checked from a scratch pack (deleted afterwards) and looks the same. Sheet: `shots/mountain/taurus-hills.jpg`, top row before, bottom row now. The real Taurus page was not repacked.
- **The car park's edge.** One levelling circle had left the lot's ends and corners standing through the asphalt as a sawtooth. Now a row of levelling circles holds the whole rectangle just under it, and stone kerbs run across both ends. The road-side kerb and the wall were already there.
- **The hanging oak.** No near oak now stands on a bank over the road (within 24 m and more than 3.5 m above it). In `cap-x-top-approach` the tree there now stands on its trunk.
- **The summit grounds.**
  - The kept grass factor went from .62 to .85.
  - The planting is about 2.5× denser: bunchgrass clumps, manzanita and coyote brush.
  - Dry-stone walls hold the terraces: behind the hall, beyond the front walk, and in an arc round the far side of the great dome.
  - New walks run from the porch to the front walk and from the small dome's terrace to it, and stepping stones lead out to the oaks behind the hall.
- **Elysium's front, re-shot.** Before and now: `shots/mountain/ely-front-before-now.jpg`.

**Checks:**
- `systems/test.mjs`: all 37 passed.
- `road-story --drive`: 0 fail or error lines.
- Capricorn pilot: won in 153.98 s, gap 14, 0 hits, 0 drops.
- Capricorn page: 31.2 MB.

**Sheets:** the final Capricorn sheets are `land8-sum.jpg` and `land8-climb.jpg`. Compare with `land0-*` (before) and `land6-*` (the last pass).

**Left:**
- The steep sides of the levelled pads under the buildings still read as sandy dirt (`cap-x-sum-back`). Retaining walls along those faces, or planting on them, would finish it.
- The near ground from the air is smooth straw, with no tussock texture.
