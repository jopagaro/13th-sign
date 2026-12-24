# vineyard-buildings: done (23 Dec, wave 4)

Page: **Taurus** (`routes/taurus/`, Sterling Vineyard, Saturday 4 PM). My file: `routes/taurus/buildings.js` (handed over by w4-vineyard holding `stHouse`, `stEntrance`, `stFarm`; rewritten). Tools: `docs/polish/tools/vineyard-buildings/`. Shots: `docs/polish/shots/vineyard-buildings/`.

## What was built

Everything is Napa/Sonoma estate stone, timber and terracotta, through Bully-PS2 eyes: big readable shapes first, then the detail that holds up in a close still. All of it uses the page's shared materials (stone k8, sandstone k29, shingles/tile k12, painted boards k13, planks k11, iron k16, glass k7, self-lit k19) and is merged into `K.group` chunks with `far` distances, so it adds no draw calls of its own.

**The Sterling house** (`stHouse`, same footprint and frame as before, `ST.house`)
- Stone ground floor with quoins and a string course, cream boards above with a frieze and corner boards, on a stone plinth with a coping and a six-step flight down to the court.
- A hipped shingle roof with a real fascia, soffit, rafter tails, copper gutters and downpipes, ridge and hip caps; three dormers sitting on the roof slope; two stone chimneys with pots.
- The loggia: arched stone piers with bases, capitals, keystones and a cornice; a tiled floor; the balcony above with iron balusters and geranium boxes; French doors and a front door with a fanlight; wall lamps and pendant lanterns that glow.
- Shuttered upper windows on every face, lit warm from inside (curtains, glazing bars).
- The north wing (stone, hipped roof) and the pergola terrace with the old vine and grapes.
- Close detail (`far` 700): bougainvillea up the loggia's south end and over its first arch and up the east corner, potted lemons at the foot of the steps and on the loggia, two chairs and a round table at the south end of the loggia (vineyard-table dresses the rest of the loggia: dog, teak chairs, lemons by the door).
- **The south garden:** a lawn terrace held by a low sandstone wall, a box parterre round four beds of lavender, a bronze sundial in the middle, a stone seat between two cypresses at the far end, a gravel walk from the loggia.
- The forecourt (gravel round the fountain, olives, lavender, box, roses) kept.

**The winery** (`bdWinery`, replaces the old box in places.js `grounds()` through a guard)
- A long stone cellar with quoins, a string course, a cornice and coped gables with slit vents; a terracotta roof with soffit, barge boards, rafter tails and ridge; a back chimney.
- The entrance bay: a projecting gable whose roof runs properly into the main roof, an oculus, a bell-cote; the arched oak cellar door with voussoirs, iron straps, studs and rings; the carved limestone plaque STERLING VINEYARD · WINERY · MCMXXXVII; lanterns either side; barrels stacked by the door.
- Arched grilled cellar windows, shuttered upper windows, buttresses, Boston ivy turning red up the walls, a sliding cellar door on the north end.
- **The crush pad** (`bdCrush`, north end): a slab under a tin roof on steel posts, three stainless tanks (one with a ladder), the destemmer with its must pump, a basket press, bins of fruit and empty bins, a pallet jack, a hose.
- **The tasting room and terrace** (`bdTasting`, south end): a hipped tile-roofed room with doors and windows, a raised stone terrace with a parapet and steps, a pergola with a vine, iron tables with umbrellas, barrel standing tables, pots, a hanging TASTING ROOM board and festoon lights.
- **The barrel barn** (`bdBarrelBarn`, west of the winery, x -90.5, s 37): a long board-and-batten bank barn on a concrete footing, a tin roof with a ridge vent, big rolling doors at its south end open on barrels racked three high in the dark, a lean-to of firewood on its west side.

**The estate entrance** (`stEntrance`, `bdGate`, the lodge)
- Rusticated stone piers with plinths, cornices, lanterns and finials; curved wing walls ending in piers with stone balls.
- The iron arch over the drive with rings and the carved oak board, gilded STERLING VINEYARD · EST. 1937.
- The gate leaves (`bdGate`, replaces the old gate through a guard): ornate iron, open, spear pickets, a ring band and a gilded S medallion.
- **The gate lodge** (`bdLodge`, 40 m in from the gate, beside the drive, clear of the road): a small stone cottage with quoins, a steep shingle roof, a chimney, a door under a hood, windows with flower boxes, a lamp, a bench and roses, and steps down to the drive.
- The plaque, mailboxes and farm gates kept.

**The working buildings** (`stFarm`, same farm frame `ST.farm`)
- The farmhouse: painted boards with ambient occlusion, a tin roof with rust and ribs, a brick chimney, a deep porch with a swing and a screen door, shuttered windows.
- The red barn with white trim, an X-braced door, a hayloft door and a weathervane; the water tower with its ladder.
- The equipment shed (open front, tin roof, spray rig, trailer with bins, tyres, bench and tools), an old pickup, a fuel tank on a stand, a clothesline with washing; the picket fence, roses and the oak kept.

## Wiring (cross-edits, each logged in CROSS-EDITS.md)

- `routes/taurus/files.txt`: `buildings` (added by w4-vineyard).
- `routes/taurus/places.js` (w4-vineyard's): `gate()` starts `if(typeof bdGate==='function')return bdGate();`; in `grounds()` the winery block is `if(typeof bdWinery==='function')bdWinery();else{…old winery…}`.
- `routes/taurus/build.js`: `signs()` calls `bdSigns(g,fit,H)` after vineyard-table's `prSigns` — rows 13–15 of the signs picture (rows 11–12 stay vineyard-table's).
- Sagittarius-safe: the lodge only builds on Taurus's own page (`TAURUS_LAND` defined), and the carved boards only draw when `bdSigns` has painted their rows (`BD.signs`). Every entry point is wrapped so a throw drops only that building and logs `buildings.js <name>` to the console.
- Clearings: `CLEAR` circles for the lodge (r 9), the crush pad (r 10), the tasting terrace (r 12) and the barrel barn (r 17), so vines and flora stay out.

## Packing

w4-vineyard finished this round, so Taurus packing is mine (turns shared with vineyard-table in CROSS-EDITS). I packed `routes/taurus/The-13th-Sign-Taurus.html` twice with `--out` (19:15 and 19:47). Each pack is logged in CROSS-EDITS with "packing now" and "done", and check.sh is clean. The page now also carries w4-vineyard's cypresses, gums, camera fix and restored yard wall, plus vineyard-table's props.js as it stands. I deleted the scratch `routes/taurus/test-w4-trees.html`. `../../people/acting` and w3-valley's `farNear()`/keepOff grid are unchanged.

## Checks

- `node systems/test.mjs`: all 37 passed.
- check.sh on the packed page: checked 2, bad=0.
- **Taurus pilot** on the packed page (`tools/vineyard-buildings/final.txt`): one browser load drives the whole lap with routes/taurus/pilot.js (s 3002/3002, end true), and the screen reads **1ST, Victory**. No console errors.
- Load: ready after 8.4 s on the scratch page and 10.6 s on the packed page while the machine was running four browser slots. The before page measured 8.9 s, so the buildings cost well under a second. Size: 39,323 kB → 39,432 kB. Quads: 852,820 before → about 928,000 now, about 75k more, which includes w4-vineyard's trees.
- Node smoke test of Taurus's `buildRoad()` with WebGL stubbed (`scratchpad/smoke/smoke.cjs`): no throws and no console errors. Builder times: house 17 ms, winery with crush pad, tasting room and barrel barn about 20 ms, entrance 6 ms, farm 7 ms, gate 3 ms.

## Shots

- Before and now sheets: `shots/vineyard-buildings/sheet-1-house-winery.jpg` and `sheet-2-entrance-farm.jpg`, plus `sheet-3-new-buildings.jpg` (barrel barn, south garden, lodge, tasting room, winery door, the finish).
- Raw stills: `before/`, `after/` (first browser pass) and `now/` (packed page: barrel barn, garden, lodge, pickup, tasting board, the drive shots and the finish).
- "Before gate lodge" is empty because there was no lodge before.

## Nits left (not done this round)

- The old pickup is still boxy at close range. Its wheels are now solid with hubcaps, but the body is a single colour.
- The equipment shed's spray rig is a plain white box.
- The farm barn and the yard barn (w4-vineyard's, in places.js) are both red. The yard barn is not mine.
- The windmill and tank are still w4-vineyard's in places.js, unchanged.
- From the lodge's front a drive cypress stands close in front of its door. The cypress is in w4-vineyard's row, and the camera stood in that row, so a player on the drive sees the lodge clear.
- The house's south garden sits a little low on its east corner where the ground falls; the wall hides it.
