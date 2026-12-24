# Done: the school's grounds (school-grounds, 23 Dec 2026)

Everything outside the buildings on campus: the forest floor, the quad's planting, the west lawn, the service yard, the playing field, signs and the air. All of it is redwoods: no broadleaf trees were added. Nothing is committed.

- **Files (mine):** `opening/grounds/patch.py` (`yard(s)`), `land.js` (`schoolLand()`), `air.js` (`GSA.draw`).
- **Test build:** `python3 -B docs/polish/tools/grounds/build.py`. It writes `opening/The-13th-Sign-Opening.grounds.html` and never touches the real page.
- **Shots:** `docs/polish/tools/grounds/pair.sh` takes both pages from the same cameras in one browser (`views.js`, 20 views). `webkit.sh` runs the Mac app's WebKit from a test bundle in the scratchpad.
- **Sheets:**
  - `shots/school-grounds/sheet-before-now.jpg`: Saturday 10:31 AM, the real Opening against mine.
  - `shots/school-grounds/sheet-new-places.jpg`: the new places, plus Friday 3:40 PM.
  - `shots/school-grounds/webkit/`: three WebKit shots.

## Wiring

`opening/build.py` PATCHES needs `r/'grounds'/'patch.py'` right after `outbuildings`. I asked fix-school-2 for it in CROSS-EDITS.md. Until that is done, **none of this is in the real Opening.**

What the patch does to the yard scene at build time:

- Pastes land.js and air.js before the car park block.
- Adds `schoolLand();` after the outbuildings' `grounds();`.
- Adds one hook at the end of scenePass: `GSA.draw(vp,eye,view,mir)`. It returns straight away in the wet mirror.
- Adds shader branches k 111–117:
  - 111 garden earth
  - 112 moss-backed bark
  - 113 sword-fern frond (cut out)
  - 114 climbing rose
  - 115 flower or herb clump
  - 116 van paint
  - 117 redwood sorrel
- Changes the quad lawn's mow line (k 31).

## What's new

| Where | What |
|---|---|
| **Forest floor** | ~1,150 sword ferns: a procedural frond (stem and pinnae, cut out, arched in two pieces), thick at the edge of the woods and thinning into them. About 420 sorrel mats (trefoil leaves) and salal or huckleberry. Fallen redwoods with moss on their backs and their roots up. Fairy rings of young redwoods round stumps. Ferns along the lane's and the avenue's verges and the west walk's edge. |
| **Sun and air** (air.js) | Shafts of sun through the canopy by day, about 60 of them, aimed along the real sun for each hour. They show best in the car park, the lane, the west lawn, the forecourt and from above. Mist banks low in the trees at the edges. Steam from the kitchens' two vents and door. Nine rooks wheeling over the canopy. The school flag (navy, XIII) flying on the forecourt pole. |
| **Quad** | Beds of roses, lavender and white flowers at the foot of the south range and North Hall, between the buttresses, with every door left clear. Climbing roses on the piers. Box balls in stone urns at the porch and the tower door, roses in urns at Carrow's door. A fingerpost with NORTH HALL, CARROW HOUSE and CHAPEL · LIBRARY. Mr. Briggs's barrow, rake and raked needles on the south-west lawn. The lawns have real mowing stripes, light or dark by which way you look along them, and a trimmed edge. |
| **West lawn** | Beds either side of Whitcombe's porch, a border along the yew hedge, and a bronze sundial in a ring of lavender. The WHITCOMBE HOUSE board. |
| **Service yard** (was bare tarmac) | Old setts with a gravel apron, a kerb and a drain. Weeds and moss at the wall feet. The laundry van (cream over green). Two raised herb beds and compost bays. Pallets, gas bottles, a hose reel, more bins and crates. A washing line of kitchen cloths and a bay tree in a pot. |
| **Playing field** | A white cricket pavilion with a green roof, a veranda, a clock gable and a scoreboard. Corner flags. Benches. The PLAYING FIELDS board. |
| **Signs** | Painted boards lettered from a canvas, readable at walking distance: REDWOOD ACADEMY / Visitors please call at the Lodge (the lane), STUDENT PARKING, ATHLETICS · FIELDS, SERVICE LANE, the avenue's 10 MPH, MAIN BUILDING, WHITCOMBE HOUSE, SERVICE YARD, PLAYING FIELDS. |
| **Car park** | A bike rack by the gatehouse. |
| **CAMPUS.md** | New paragraph "The landscape" under "Outside the ring". |

## Rules kept

- **Caps:** no lamps added. Every solid piece uses `gsBlock` = `block(…,p,0)`, so it adds no occluders; the benches' occluders are popped.
- **Randomness:** no `rnd()`. I use my own `gq()`, and where I reuse `redwood()` the yard's `seed` is saved and restored, so the forest does not move.
- **Walking:** nothing is placed on `AREAS` or `GR_AREAS` paths. Beds and urns block walking only where they stand.
- **Tests:** `node systems/test.mjs` passes, 37 of 37.
- **Loading:** the test page loads in Chrome (`ready`, 0 errors) and in the Mac app's WebKit (`ready:true`, 0 errors, ferns and lettering drawn).
- **Memory:** about 30k extra quads and one 512 px lettering canvas on texture unit 11. Small next to the 2.7 GB budget.
- **Not measured:** the peak footprint in the Mac app. `--check` only prints memory during a join.

## Left, and nits

- **Last edits not re-shot:** after the last Chrome pass I moved the field benches and the PLAYING FIELDS board off the track and removed the roller (it drew as a black box). The pavilion shot on the sheet still shows the old placement. That build is the WebKit-checked one.
- **Sunday not shot:** I didn't shoot Sunday's light. `late-for-class` opens in the classroom; `pair.sh` now uses `gates`.
- **The quad's three redwoods** (courtyard/scene.js) read as dark firs. Their r/from could be changed without moving `rnd()`. I didn't do it; it's for the lead to decide.
- **The forecourt's topiary lollipops** round the founder (fix-school-2's) are small ornamental trees. Their blocky ball crowns are close to the "never blocky crowns" line.
- **Flowers:** beds read at 5–10 m. From across the quad they are only colour.
- **Washing line:** the cloths are plain pale panels.
- **Never seen yet:**
  - the steam (the vents are on the kitchens' roof);
  - the flag (no shot frames the pole);
  - the rooks (too high for these cameras).
- **The sign lettering** has no lamplight at night; the boards are lit only by the ambient light and the moon.
