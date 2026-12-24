# Done: the vineyard, second pass (Taurus), w4-vineyard, 23 Dec

The user's words: "the vineyard needed a lot of work". The target was Napa or Sonoma in October at golden afternoon, at the level of Keep Up.

## Sheets
- `shots/vineyard/before-now.jpg`: the same race-camera frames, before | now, at lap 3, 11, 19, 27, 34, 42, 58, 66, 74, 84 and 95 % (the pilot never takes a 50 % frame, in either build).
- `shots/vineyard/set-pieces.jpg`: entrance, drive, house, forecourt, table, party, Hank's farmstead, the bridge at the dip, the finish, Blackwell's Mountain, aerial, yard.
- Passes: `shots/vineyard/before`, `p1` … `p5` (p5 is final). Plans are in `tools/vineyard/` (`before.txt`, `p5.txt`, `views2.json`).

## What changed
- **Hills** (`routes/shared/hills.js`, new and shared with Capricorn): cover worked out from the land's shape. There is oak woodland in the folds and on the north faces, chaparral on the steep faces turned to the sun, and rock on ridges. The shader paints straw grass, oak crowns that become solid canopy at distance, bedded sandstone, cattle trails and gullies. Shadow sides turn olive and blue-grey. Far oaks are placed from the same cover. The valley's walls have more relief (Taurus only).
- **Blackwell's Mountain:** ridges and gullies from the summit, a defined rocky top, forested lower and middle flanks, and chaparral above. The county road at its foot is unchanged.
- **Air:** clearer. The haze builds gradually and turns blue-violet, not white.
- **Vines:**
  - Blocks are planted at their own angles: north–south, east–west and slanted (`vinesB()` and the shader's `vblk()` agree).
  - Headlands run round each block.
  - Each block has its own leaves: red, gold or green-gold.
  - Near the road there are end posts with anchor wires and roses at the row heads.
  - Far off, a block is its canopy and the shade between its rows. It is darker than the straw round it, and the colour differences are softened so the aerial isn't a quilt.
- **Road** (k 26): two pairs of wheel tracks, a weedy crown, gravel and stones toward the sides, and grass and fennel growing in over the edge. It is the same width to drive. A lime line is raked across it at the start and finish.
- **`routes/taurus/sterling.js`** (landscape, mine):
  - the creek at the dip, its channel cut into `ground()` (`stCreekCut`), with stones, sedges, willows and a timber bridge where the lap crosses;
  - verges of wild fennel, dry mustard and oats, and dry-stone walls;
  - the drive: olives between the cypresses, lavender inside the gate and before the yard, and low stone walls behind the rows;
  - `ST`, the shared helpers, and `sterling()`, which calls everything.
- **Handed over** at the lead's request (see `CROSS-EDITS.md` and `OWNERS.md`):
  - `buildings.js` → vineyard-buildings: the house, the entrance (piers, lanterns, iron arch with the carved board, wing walls, plaque, mailboxes, farm gates) and Hank's farmstead (farmhouse with porch, red barn, water tower).
  - `props.js` → vineyard-table: the dressed table (cloth, settings, glasses, hurricane lamps, roses, posts and more strings of lights), the lemon cake from Coralie's radio line, and the start-line barrels, lanterns and Grant's board.

## Checks (final build, 39.4 MB)
- `check.sh`: every script parses.
- Ready in 2.8–4.6 s in the shoots (12.7 s once, under heavy machine load).
- Scene: about 892k quads (was about 853k at p3).
- Pilot: finishes the lap, end 1.60, s 3050, time 58.16 s.
- `node systems/test.mjs`: all 37 passed.
- Race line, AI, timings and story beats are untouched.
- Kept as asked: w3-valley's `farNear()` and keepOff grid, `../../people/acting` in files.txt, and `motion-` pieces.

## Still open (honest)
- At race speed the change is real but moderate. The hills, mountain and road read better. The vines are still a fast colour smear under the game's motion blur.
- From high above, the vineyard is still a regular pattern of rectangles, though much calmer than before.
- Sagittarius isn't wired yet. The note for w3-valley (in CROSS-EDITS) asks to add `../taurus/sterling ../taurus/buildings ../taurus/props` to Sagittarius's files.txt and call `stShared()`, so the table and house match when Sagittarius starts at the same table.

## Follow-up (lead, 23 Dec ~18:30)
- **Cypresses:** the drive and yard now use the Taurus-only `stCypress()` (sterling.js), not the shared one. It has a bare brown trunk at the foot and a narrow flame of clumped, layered sprays round a green core, pointed at the top, lighter and warmer on the side facing the sun, with ±8 % height variation. Shots: `shots/vineyard/p7/trees.jpg`. Up close, the smooth core still shows between the sprays on the nearest tree.
- **Blue gums** (the windbreaks, including those at the entrance): `stGum()` is the shared tree plus hanging masses of silver-green leaves round and down the crown.
- **Table-to-race camera** (`toRaceCam()` in story.js): it goes out to x -9.5 (was -12.5) and only then climbs, so it stays clear of the yard oak at s 28, x -22.6. Worked out from the geometry. A frame at that moment (p6 `r-t003.jpg`) now shows open sky and vines, not leaves.
- **Yard wall:** the north-west yard wall in places.js is back. A comment of mine had swallowed it.
- **Not yet in the real page:** built and shot only on the scratch page `routes/taurus/test-w4-trees.html`. `The-13th-Sign-Taurus.html` is not repacked, because vineyard-buildings asked for a hold.
