# done-boatyards — w4-boatyards (polish wave 4, 23 Dec 2026)

Pages: **Aquarius** (`routes/aquarius/The-13th-Sign-Aquarius.html`, 48.2 MB) and **The Rivalry** (`routes/rivalry/The-13th-Sign-Rivalry.html`, 47.1 MB, squeezed).
Both load to `window.ready` with no errors; the pilots still win (Aquarius 1st, 1:31 race; Rivalry 1st). `node systems/test.mjs`: 37/37 pass.
`node routes/road-story.test.cjs --drive`: exits 0 (its pages are keepup, aries, cruise, gemini, home: none of mine).
Shots: `docs/polish/shots/boatyards/` (before/, after1/, after2/, after3/ = final). Sheets, top row before, bottom row now: `yard-before-now.jpg`,
`garage-interior-before-now.jpg`, `ridge-before-now.jpg`, `rivalry-before-now.jpg`; plus `rivalry-farm-now.jpg` (free cameras on the new farm country). Tools: `docs/polish/tools/boatyards/`.

Hand-over (evening, from the lead): **boatyard-buildings** and **garage-interior** joined. I stay page owner (yard surface, water, boats, piers,
trees, landscape, Ridge and Rivalry roads, files.txt, packing). What I had started for them is listed in `CROSS-EDITS.md` ("w4-boatyards →
boatyard-buildings, garage-interior"): `routes/aquarius/garage-dress.js` (shopLife) is garage-interior's now; the big shed's monitor roof in
`yard.js` is boatyard-buildings'.

## 4. The Rivalry's upside-down first frame — fixed
`riv-d0001` in `riv-final.jpg` was not a reflection or an up-vector. The shooter's `drive:[…,1.0]` steps the race synchronously to the finish
without drawing a frame, so at the line `arrive()` set `W.camFrom = W.lastCam`, the last camera actually drawn, about 2 km back down the hill. The
arcMix blend from there to the finish camera passes under the terrain, so the first frame looked out from inside the hill, upside down.
In real play the last camera is always a frame old, so you can't see it there, but any long frame hitch or a tab coming back from the background
does the same thing. Fix in `routes/rivalry/story.js` camera(): if the blend's start is more than 60 m from where it is going, cut (`W.blend=1`).
Checked: `after3/riv-d0001.jpg` is the finish avenue the right way up.

## 1. The Boatyards (Aquarius)
- **Water:** the basin is murky green-grey, no longer cartoon blue. In `day.js` (k 14), the new co.g/co.b channels set by `mountain.js basinTone()`:
  murk (silt, finer wake ripples, darker deep colour, less sky, very little sun glitter) and the banks' reflections (sheds, boats and trees darken
  the water beside them). `bayWater()` lays 5 m cells near the basin so it shades, and no longer puts the white foam blotches 20 m off every shore.
- **Boats that bob:** `boatyard.js` FLOATS — 13 moored boats (on the float's fingers, at the quay, three on moorings, two at the far bank) are
  pieces with their own matrix that pitch and roll (`floatsPlace` from garage.js `piecesPlace`). Three gulls circle; more stand on piles,
  bollards and the bank. The six old static basin boats in mountain.js are turned off (`if(0)`).
- **Quay and basin edge:** planking along the quay top, kerb log, ladders every 34 m, cleats, tyre fenders, foam lines on the quay face, the far
  bank and round the piles. A marine railway (rails and sleepers) runs from the yard across the lane and down a slip cut through the quay face, with
  an empty cradle on it. At the basin's head there is a low-tide mud flat with rocks, a derelict launch on her side, a skiff, and a life-ring post.
- **Ground:** old blue-black tarmac on the cone course and along the lane, worn paler in the wheel lines; the shop's apron and the boatyard end are
  concrete. Repair patches are newer, blacker tarmac (yard.js). There is a yellow keep-clear hatch in front of the roll-up door, white bike bays by
  the side door, weeds along the shop wall, the fence and the big shed's foot, gravel on the south hard and behind the fence, and puddles.
- **Boats and gear:** 11 hulls on stands on the south hard (two rows: tarps, scaffolds, ladders, stains, buckets, timber). Five more are laid up
  behind Naomi's fence (`flatRect` widened to x -60). At the north end: a project car under a cover, a boat on a trailer, a dinghy rack. At the shop
  front: a bench with a boom-box radio and coffee can, a sleeping dog, a tyre stack, a chalk A-board (atlas row 18), and a geranium half-barrel.
  Yard workers (ONLOOKERS with `yard:1`) stand at the hulls, on a scaffold, on the float and at the travel-lift.
- **Big shed:** monitor roof with a clerestory of steel windows, and multi-pane windows along the long walls (now boatyard-buildings').
- **Setting:** redwood, fir and bay planting both sides of the lane from s -330 to 520 (behind the yard x -66..-196).
- Story collisions kept: `story.js yardBad` widened by 1.4 m for the bench; walking blockers for the new props in `GA.props`.

## 2. Naomi's garage interior (handed to garage-interior)
`garage-dress.js` shopLife(): the list in CROSS-EDITS.md. Everything the script names is visible: the steel door, twelve machines (one on the lift),
the bench, the hooks and the broom, the shoes on the mat, the tape deck, the whiteboard ("brakes, tires, springs"), the sofa and fridge. Added:
Naomi's desk with a computer showing the spreadsheet (her friends' birthdays), caged work lamps on orange cords, the rafters full of storage, and
clutter on the bench and shelves. The floor stays clean. The lift is a dull worn blue instead of toy blue, and the bins are desaturated.

## 3. The Ridge race and the Rivalry — new shared kit `routes/shared/rural.js` (RURAL)
Like coastkit: `R={at,heading,ground}`, never calls the page's rnd(). It has `wall` (a dry-stone wall: coursed body in k 8, coping stones on edge,
through-stones, tumbled gaps), `hedge` (coyote brush and bay), `gate` (galvanised five-bar gate on heavy posts, gravel ruts, optional mailboxes),
`outcrop`/`rock`, `oaks` (live oaks where the ground is a fold, lone valley oaks on slopes), `windbreak` (blue gums, or `cypress:1` Monterey
cypress leaning inland), `silo`, and `sign`.
- **Aquarius** `routes/aquarius/ridge.js` (2960–5700):
  - The Blackwood Ranch rock wall runs on the left. CK's ranch fence stays on the bay side, so the view at Vista Point and at "Look right" is still
    all bay.
  - The ranch gate at 3330 has a tall frame and a "BLACKWOOD RANCH · EST. 1874" board (atlas row 19). Field gates at 3712, 4425, 5060 and 5480 have
    mailboxes; "OPEN RANGE" boards stand at 2930 and 4120.
  - Hedges, 34 rock outcrops, oaks in the folds, and two cypress windbreaks.
  - Down the far side the wall changes to the right-hand side.
  - dress.js: two of the four ranch-fence runs are now the walls.
- **Rivalry** `routes/rivalry/farmland.js` (Saturday metres 3000–4350, kit 420–1770, Shore Road and Hale Farm):
  - A rock wall on the land side, replacing meadow's rail fence 3015–3444; the farm frontage keeps its white rails. A short wall runs on the bay side.
  - Field gates by the mailboxes, hedges, outcrops (and low ones at Gull Point), oaks in the folds, a cypress windbreak across the fields and a blue
    gum row.
  - Two silos by the Hales' red barn.
- `routes/shared/trees.js`: not changed (no treepack needed).

## Rules kept
- Race lines, timings, AI, story beats, pilots and npcwalk/walker lines in files.txt are untouched.
- Aquarius files.txt: `… ../cancer/coastkit ../shared/rural dress yard garage-dress boatyard ridge ../shared/carblock ../shared/npcwalk ../shared/walker …`
- Rivalry files.txt: `… ../cancer/coastkit ../shared/rural farmland ../regents/bayroad …`
- The stray `routes/rivalry/The-13th-Sign-The-Rivalry.html` was already gone when I looked. The real file is `The-13th-Sign-Rivalry.html`, built
  with the README command (pack `--out` + `../leo/squeeze.py`).

## Still weak (harsh)
- The yard is still one large flat apron in front of the shop. The surface breaks up, but the cone course (story) and the lane keep it wide.
  boatyard-buildings could close it in with a lean-to or hut along the fence line.
- On the Ridge the walls sit behind the guard rail, so from the race camera the gain is the oaks, the cypress windbreak on the skyline and the
  outcrops, not the walls. The Rivalry's wall reads as neat coursed stone rather than rubble.
- The far hills are still smooth shaded ramps. `routes/shared/hills.js` (w4-vineyard: hlSurf in k 15) would fix them, but both pages' k 15
  colour channels mean something else. Worth a dedicated pass.
- The sun glitter on the basin, seen from high up, still shows a few white flecks.
- In the Rivalry's race-camera shot at kit 2000 (Gull Point), the pilot's car ran into roadside foliage. The road is clear from a free camera
  (`after2/rp-2000-road.jpg`), so this is the test pilot's line, not something placed on the road.
