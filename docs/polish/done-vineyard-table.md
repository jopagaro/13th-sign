# vineyard-table: set dressing and props at Sterling Vineyard (Taurus), 23 Dec

Owner of `routes/taurus/props.js` (w4-vineyard handed it over). The before/now sheet is `docs/polish/shots/vineyard-table/before-now.jpg`. The shots are in `shots/vineyard-table/before/`, `after/` (the final test build, t2) and `t1/` (the first pass).

## What changed
- **The table** (`prTable`, called from places.js yard()):
  - a walnut plank top on trestles;
  - **mismatched chairs**: ladder-back with rush seats, cross-back bistro, painted Windsors, painted farmhouse chairs, and Grant's oak carver at the head. Every seat stays at .47 m, so the sit poses are unchanged;
  - two more chairs (west 16.65 and the table's foot), so it is laid for twelve.
- **The cloth and places** (`stParty`):
  - a linen cloth that falls to a hem with soft folds and cone corners, and an unbleached runner hanging over both ends;
  - a place at every chair: rattan charger, blue-rimmed plate, knife and fork.
  - Where someone has eaten, the cutlery lies across the plate, the napkin is crumpled and there are crumbs, with half-drunk wine and water glasses. Where nobody has come yet, the napkin is folded on the plate.
  - Vera's plate keeps the peach stone. Grant's end has his glass, the napkin he folds ("He folds the napkin"), and a new glazed ham carved to the bone with a carving knife and fork.
- **Down the middle**:
  - three hurricane lamps with lit pillar candles and glass chimneys, and votives;
  - a grape stand, a water carafe with lemon, bread boards with boules and baguettes, the bowl of peaches, a cheese board, a platter of figs, salami and olives;
  - a decanter, two jars of garden flowers, cruets, corks and a corkscrew;
  - **wine bottles with the bull on the front** ("nothing on the front but a bull").
  - The cake's spot (s 19.03–19.37) is kept clear.
- **Coralie's lemon cake** (still appears from her "There's cake!"): a two-layer cake on a milk-glass stand with a white glaze running down the sides and lemon wheels and leaves on top. One slice is cut out and sits on a plate beside the stand with a fork.
- **String lights**: globe bulbs on drops, from the oaks and the two end posts, plus a run out to the canopy.
- **The party round the table** (`prParty`):
  - a white canopy with a scalloped valance and guy ropes, over a serving table: stacked plates, upturned glasses, an ice tub of bottles, a salad, bread, lemonade and a crate of lemons;
  - a bar made of two barrels and a plank, with bottles, glasses, a decanter and a chalkboard;
  - three barrels stood on end as tables, each with a votive and glasses, and hay bales beside them;
  - **the band's corner with nobody in it**: a pallet stage with a rug, stools, the bass on its side with the bow across it, a guitar on its stand, an amp, a mic and a case, with hay bales facing it.
- **Hank's trailer** (`prTrailer`, via places.js hankTractor()): a steel deck on tandem wheels with a drawbar to the tractor's hitch and two bins heaped with grapes. It is narrow enough for the alley.
- **Working estate** (`prEstate`, Taurus only):
  - stacks of yellow picking lugs, some full, at row ends near Hank and round the lap, with bins of grapes on the headland and a wheelbarrow;
  - the orchard ladder against the barn's south gable and the hose reel by the trough;
  - crates stencilled STERLING · HARVEST 2006 at the winery door;
  - a hand-painted DRIVE SLOW · OLD DOG · OLD VINES sign on the drive (signs rows 11–12 via `prSigns`).
- **The loggia** (`prLoggia`): the old golden dog asleep near the top of the steps with his water bowl, two teak chairs and a low table with a paper and a mug, and lemons in pots by the door. This is agreed with vineyard-buildings, whose own loggia chairs are at the south end.
- **Miss Sinclair's box** (piece `box`): the flaps are up and the carburettor shows ("Returning a carburetor").

## Dialogue check (Taurus lines → visible where said)
| Line | Now visible |
| --- | --- |
| The ham, knife, "Eat that" | Yes |
| The bottle with only a bull | Yes, and the table bottles carry it too |
| The glass | Eli's is the story piece |
| The peach stone | Yes |
| Grant folds the napkin | Yes, at his place |
| The carburettor box | Yes |
| The Jaguar, the old cars, the boots, the wrench | Unchanged |
| Hank on the tractor | Now with a full grape trailer |
| "There's cake! … Lemon" | Lemon cake with lemon wheels |
| Take the case | Unchanged |

## Files
- Mine: `routes/taurus/props.js`.
- Small logged hooks in others' files (CROSS-EDITS):
  - places.js: `prTable` guard round the old table block, and `prTrailer` in hankTractor();
  - build.js: `prSigns`.
- Tools: `docs/polish/tools/vineyard-table/` (shootn.mjs takes several pages in one slot; dry.cjs is a no-GL dry run that counts quads).

## Tests
- `node systems/test.mjs`: 37/37 passed.
- Taurus pilot (`virgo-pilot.cjs taurus`): wins at 1.05 (58.07 s) and at 1.2 (60.62 s).
- dry.cjs: no errors and no NaNs, about 34k quads added.
- The test page loads to ready in about 11–14 s on the loaded machine. The page is about the same size as before (39.4 MB).

## Not done / nits
- **The tracked page is not repacked by me.** The hand-over to vineyard-buildings (the Taurus packer) is logged.
- The dog's last nudge (to u 2.75, v 8.85, so the potted lemon doesn't hide him) is not re-shot.
- The band's corner is small from the race road. A rug colour or bunting could make it read more.
- Peaches are still a bit faceted, and the glasses are opaque grey glass (the kit has no transparency for scenery).
- Not done: a flatbed truck at the barn (the pickers' camp at 1830 already has one), and mailboxes and farm gates (w4's entrance has them).
- The "before" is w4-vineyard's own earlier shot (`shots/vineyard/before/v-v-table.jpg`). The committed HEAD page hangs headless on load, so I could not re-shoot it.
- Sagittarius: w3-valley needs to load `../taurus/sterling ../taurus/buildings ../taurus/props` for the same table at five (logged).
- Flagged to w4-vineyard: a comment in places.js grounds() swallowed the yard's north-west wall call.

## Follow-up (lead, 23 Dec evening)
- **Grape bins** (`prGrapeBin`): Hank's trailer and the row-end bins are now old slatted wooden bins on skids, or faded grey ribbed plastic ones. The fruit is heaped over the rim in a mound with about 16 clusters lying every way and a few green and gold vine leaves.
- **Sagittarius** now loads `../taurus/sterling ../taurus/buildings ../taurus/props` (files.txt, after estate). build.js calls `stShared()` (else `stParty()`) after cakeBuild(). So at 5 PM the house, the entrance, the table and the party match Taurus. Sagittarius keeps its own cake piece; mine shows only on Taurus.
- **Packed by me**: Taurus and Sagittarius, under their tracked names.
  - Taurus: ready in 10 s, no errors, pilot wins at 1.05 and 1.2.
  - Sagittarius: ready in 11.3 s, the same as a build without the wiring (stShared adds about 66 ms and 73k quads). No errors. Pilot wins at 1.05. At 1.2 it loses by 2.1 m, exactly as the unwired build does.
- Shots: `shots/vineyard-table/now-bins-sagittarius.jpg`, `after/taurus-*.jpg`, `after/sagittarius-*.jpg`.
