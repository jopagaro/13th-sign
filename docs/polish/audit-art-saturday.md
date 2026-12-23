# Art audit: Saturday's roads and places (23 Dec 2026)

Audit only, no game files changed. Every page in the brief was opened headless with the GPU (slot limiter) and shot in story mode (`#alone&m=saturday&s=<step>`).
Races were driven with each page's `pilot.js` to fixed distances. Free cameras went in through `camera()`, or through `walkCam()` on foot.
Shots are in `docs/polish/shots/saturday/` (git-ignored). `sheets/` holds 2x2 contact sheets of them. The scripts are in `docs/polish/tools/saturday/` (`shoot.mjs`, `run-batch.sh`, `batch*.txt`, `sheet.py`).
For comparison, Friday's Keep Up and Aries were shot the same way (`FRIDAY-*.jpg`, `sheets/friday.jpg`).

Shot names: `<page>-tNNN` is seconds after load, `-dNNNN` is the race metre or fraction (`d0045` = 45 %, `d0007` = 70 %), `-v-<name>` is a free camera, and `-s-<name>` is a scripted position.

## Why Saturday looks worse than Friday

1. **Night hides things; day shows everything.** All of Friday runs at night on one mature shader, Keep Up's `world.js` (copied into Aries, Libra, Leo and Scorpio). It has wet asphalt reflecting lit windows, neon, warm sodium pools, fog and darkness past 200 m. That hides low-poly shapes, plain walls, empty ground and pop-in.
   Saturday from 11 AM to 5 PM uses the **daylight kit** (`routes/regents/day.js`). That kit has been **forked four times** (`cancer/day.js`, `taurus/day.js`, `sagittarius/day.js`, each 33 to 47 KB, all edited separately). Under clear sun and thin haze every untextured box, card tree and flat field shows.
   The Saturday night pages that reuse Keep Up's city (Scorpio at Orpheus, Leo's square, the tunnels and pass in Libra and Virgo) look as good as Friday (`sheets/scorpio-leo.jpg`, `libra1.jpg`).
2. **The places you walk by day are big empty flats.** Friday's places are packed: shopfronts, signs, awnings and props every few metres. Saturday's are not: the Crab Pot's lawn, the Solarium's deck and car park, and Sterling Vineyard's yard are wide single-material planes with a few props. The characters (the new cast) are now far more detailed than the ground they stand on.
3. **The wrong trees for Northern California, built cheaply.** The interior uses `routes/taurus/land.js` `oak()`/`standIn()`/`cypress()`, which Sagittarius shares. Its oaks have flat umbrella crowns on bare, smooth, untextured trunks, so they read as African acacias or Italian stone pines, not coast live oaks or valley oaks. Its Italian cypresses are dark cones or thin cards.
   The valley floor is one overbright beige. There are no golden hills with dark oak woodland on the north slopes, no green creek lines, and no mountains between the coast and the vineyard.
4. **The school changes forest from page to page.** Keep Up (night) rings it with redwoods. The Regents puts it in open grass with a few firs and an avenue of yellow maples. Sagittarius rings it with Italian-cypress cards. Each page plants different trees through the same `treeCard()`/`crown()` hooks (details in finding 3).
5. **New streets were rebuilt more crudely than their prototypes.** Beaumont Street in the race page (`routes/libra/street.js`) uses the gate-pier ashlar shader across whole house fronts. It lost everything that made the standalone `beaumont-street/` prototype look good. Virgo's Marlowe Street (`routes/virgo/street.js`) is flat dark boxes, where Friday's downtown (`routes/keep-up/city.js`) has signage everywhere.
6. **Pop-in shows by day.** The day pages draw verges, shrubs, tufts, fences and near oaks only out to 120 to 520 m (`far:` in `cancer/land.js` `verge()` 140, `taurus/land.js` `country()` 520 and `fences()` 500). On a clear day that edge is visible; at night it is dark. `visible()` in `day.js` also drops any chunk whose `from/to` range does not hold the **player's** s, so cinematic cameras that look away from the car can see scenery missing.

## Findings, ranked by visual impact

### 1. Beaumont Street (Libra `libra-road`, `libra-door`, `libra-steps`, `libra-race`): a grey cinder-block canyon
Shots: `libra-road-d4820.jpg`, `d4900.jpg`, `d4960.jpg`, `libra-street-v-street-low.jpg`, `libra-street-v-facade13.jpg`, `libra-race-t003.jpg`, `t015.jpg`; sheets `libra2.jpg`, `libra-street.jpg`, `libra4.jpg`.
Compare the prototype: `bstreet-t010.jpg`, `bstreet-s-north.jpg`, `bstreet-s-south.jpg`, `bstreet-s-house.jpg` (`sheets/bstreet.jpg`).

What is weak (file `routes/libra/street.js`, `front()`, `terraces()`, `front2()`):
- **Every wall is material 18, "ashlar".** That is Keep Up's gate-pier and parapet shader (`world.js` k==18): 0.62 x 0.31 m blocks, each with ±40 % brightness and dark joints. `front()` scales it by 0.55 on the ground floor, which makes metre-wide blocks. The result is a patchwork of cinder blocks, and the house closing the street's end (`front2`) looks like a prison wall (`libra-race-t015.jpg`).
- **The fronts are flat planes**, the same height and the same grey, set flush on both sides, so the street is one canyon (`libra-street-v-street-low.jpg`). There is no bay, setback, stoop, garden, street tree or change of level. The street is dead level, on a shelf, with the bay invisible.
- **Windows are flat emissive rectangles** with no frame depth or glazing bars. The unlit ones are black holes, and on the ground floor they are as big as doors.
- **Rooflines are straight ruled lines** against the sky. The mansards are one slanted quad, with chimneys only at the party walls.
- The turn-in at s 4796 to 4846 shows a flat green-grey plane level with the road on the bay side (`d4820`).
- The style is Parisian/Haussmann (pale stone, iron balconies, mansards). That is "the old European quarter", not San Francisco.
- The prototype (`beaumont-street/street.js`, 80 KB) is far better than the port. It has pale cut stone with fine joints, carved consoles under balconies, wrought-iron balconies with scrolls, gold curtains behind lit windows, shopfronts with gilt signs (Orrin & Vale, Lark & Little), and a lit cross-street house. Only its colour and awning came across to the race page.
- There are **three copies** of this street that must agree: `routes/libra/street.js` (the drive, the steps, the race start), `beaumont/street.js` (what the open front door shows) and `beaumont-street/street.js` (the prototype).

What a fine San Francisco townhouse street needs (Pacific Heights, Alamo Square or Russian Hill; Italianate, Stick-Eastlake and Queen Anne rows of about 1875 to 1905, with Edwardian flats among them):
- **Narrow lots**, 7.5 to 8 m (25 ft), each house its own front. The houses are attached but differ in height (2 to 3 storeys over a garage or raised basement), colour and style. They are never one continuous wall.
- **Bay windows.** Every house has a two- or three-storey **angled or square bay** standing about 0.9 m out from the wall. Each bay has three tall double-hung sashes with visible frames, panelled skirts under the sills, and its own little cornice. That one element gives the rhythm and the shadow that the flat fronts lack.
- **Bracketed cornices and false fronts.** A deep cornice on scroll brackets (Italianate) or a gable with fish-scale shingles in the peak (Queen Anne), finished with a parapet. Rooflines step up and down with the hill.
- **Stoops.** 8 to 12 steps rising from the pavement to a recessed porch with a pair of columns, an arched or pedimented hood and a transom. A cast-iron or turned-wood handrail. A garage door or service door under the stoop.
- **Painted wood**, not stone: rustic or shiplap siding, quoins in wood, and a "painted lady" palette of 3 to 5 colours per house. Main body in deep green, slate blue, ochre, cream or oxblood, trim in white or cream, accents in gold or burgundy. Keep the Bully-PS2 painted look with bold flat colour blocks and a hand-painted trim texture, not photo textures.
- **Slope.** San Francisco streets climb. Give the street a 5 to 8 % grade. Each house's floor steps up from its neighbour, and the stoops and garage doors take up the difference. Cars park at the kerb angled into it, wheels turned.
- **Street trees and planting.** London planes or ficus in square pavement wells about every 8 m, small front gardens behind low iron fences, box hedges, and hydrangeas or agapanthus in planters.
- **Lamps.** Cast-iron twin-globe or single acorn lamps on fluted posts, warm. Lit transoms and porch lanterns at each door, and lamp glow on the painted wood after rain.
- **Parked cars** along both kerbs, with gaps for driveways: Volvos, a Mercedes W123/W124 and an old Saab. The guests' cars stand under the awning of number 13.
- **Detail at eye level.** Brass door numbers, mail slots, wrought-iron gates, garbage cans in recesses, overhead trolley or phone wires on one side, a fire hydrant, and a "2 HR PARKING" sign.
- **A view.** At the end of the street the land drops away to the bay and the lit Ascension Bridge. Put the crossing street at the brow of the hill so that view opens when the player reaches it. That is what makes it "a very nice part of the city".
- **Number 13** should stay the grandest house: a corner Queen Anne mansion with a turret, or a double-width Italianate with a carriage porch. Keep its awning and the black double doors (the house page's interior matches them).
- **Moving it.** The map agents should place it in Keep Up's city past the bridge (Harbor Heights, near Signal Hill, `routes/libra/hill.js`), not on the cliff road before the bridge (`routes/libra/route.js` A.street = 4846). `beaumont/street.js`'s exterior view and the house page's frame (`HF()`) move with it.
- **Shaders.** Add a k for painted siding (horizontal boards 0.15 m, painted colour from `co`, a soft shadow line under each board, gentle grime near the ground). Add a k for trim and brackets (cream paint, AO in recesses). Keep k 18 for the stoop's granite and the basement only, with half the block variance.

### 2. Sterling Vineyard and the road inland (Taurus: `vineyard-road`, `vineyard`, `taurus`, `taurus-after`; and Sagittarius `cake`, which reuses it)
Shots: `sheets/taurus-road.jpg`, `taurus-vineyard.jpg`, `taurus-race.jpg`, `places-taurus.jpg` (`taurus-place-v-yard-high.jpg`, `-v-barn.jpg`, `-v-table.jpg`, `-v-hills.jpg`), `sheets/sag1.jpg`.
- **Not Northern California.** The valley is one flat beige plain under oaks with umbrella crowns, spaced evenly. It reads as an African savanna or Tuscany (`taurus-place-v-yard-high.jpg`, `taurus-road-t003.jpg`).
  A Napa or Sonoma valley in October has golden grass hills, dark **coast live oak** woodland filling the north slopes and gullies, **valley oaks** standing alone in the fields, green willow and sycamore lines along a creek, mustard between the vine rows, and eucalyptus windbreaks. The Mayacamas ridges stand close and blue. Italian cypress at a winery entrance is fine (several Napa estates have them), but not lining the county road.
- **The ground is overbright and flat.** The yard, the estate drive and the fields are the same sandy beige at nearly full value. The dirt road and the yard merge with no edge or tyre tracks, and the vines blur into an orange carpet at speed. Files: `routes/taurus/land.js` `ground()`, `vineyard()`, `terrain()`; colour in `taurus/day.js`.
- **Polygonal trees.**
  - `oak()` (`taurus/land.js` line ~104): the trunk and limbs are smooth `post()` tubes coloured BARK with no bark texture. The roots are 5 straight sticks, and the limbs are straight segments.
  - The crowns are flat leaf cards (`leafCard`, OAKC cells). Up close you see the card edges and **clumps floating in the air** with no branch to them (`taurus-place-v-barn.jpg`, top). From a distance they read as broccoli.
  - `cypress()`: 6 cards round a dark post core. Near the road it reads as a solid dark-green cone (`taurus-road-t060.jpg`); far off (`standIn`) it is a thin 2D card.
  - Sagittarius's table oak (`sag-cake-t003.jpg`) has a trunk like a giant smooth orange cylinder with blotches.
- **The road inland has no mountains.** "Up through the mountains on the other side, around the mountain, to the interior" (the user's words) is today a flat straight county road through oak savanna (`taurus-road`). The mountains are a far backdrop only (`farRange` in `sagittarius/coast.js`).
- **On foot the camera sits so close behind Eli** that his back fills 40 % of the frame (`taurus-vineyard-t003.jpg`, the same in `cancer-solarium-t003.jpg`). `walkCam()` in `routes/taurus/story.js` (and `cancer/story.js`): pull back to about 4.5 m and 2 m up, and look past him.
- Fixes:
  - (a) A new NorCal tree kit: a live oak with a twisted, textured trunk (k 3 bark), a dense rounded crown of overlapping clumps attached to limbs, and darker evergreen leaves. A valley oak that is taller with weeping outer branches. Use them in `taurus/land.js`, which Sagittarius and Capricorn copy.
  - (b) Terrain: rolling hills inside 400 m of the road. Oak woodland density keyed to slope aspect (it already exists: `dens()` in `country()`, but it is weak). Ground colour varied by slope and wetness: gold, tan and olive. A darker dirt road with tyre ruts and grass on the crown.
  - (c) Send the drive from the coast over a pass, which the map agents should lay out.
  - (d) Better art: a stone winery with a tiled roof and a proper barn sit well with the PS2 painted look, but the barn needs weathering and the yard needs gravel, barrels, a hose, crates and a water tank.

### 3. The school from Sagittarius's road: broken Front Gates and Italian cypress round the school (`sagittarius`, `sagittarius-after`)
Shots: `sag-race-d0099.jpg` (zoom: `sheets/zoom-saggates.jpg`) against the Regents' gates `regents-gates-v-gates-out.jpg` (`sheets/regents-gates.jpg`). The trees: `sag-race-d0092.jpg`, `sag-race-d0082.jpg`.
- **The Front Gates are huge, flat, untextured brown slabs** (piers about three times too big) with a **floating wall plank** that has grass visible under it. The Regents builds the same gates correctly: white stone piers, lanterns, iron leaves and a low white wall.
  The shared builder is `schoolByDay()` (`routes/regents/academy.js`) calling `schoolGrounds()` (`routes/keep-up/academy.js`). Sagittarius calls it with `{o, X0:427.2, Y0:-5.8, h:heading(SG.gates)+PI, gates:392, tone:eveningTone}` (`routes/sagittarius/school.js` `school()`).
  The suspects are the placement and turning (`h`, the campus transform `CF`/`schoolAt`) and `eveningTone()` for k 5/12/18. The page's material set also differs: TEX has no `forest`, and the pack skips `hall,forest,bark`. **The cause is not verified.** Diff the gate surfaces' k and scale between the two pages.
- **School trees.** In Sagittarius `treeCard()` is redefined as `standIn(..., kind 1)`, which is the **Italian cypress** card (`school.js` line 72), and `maple()` becomes gold `mapleW` blobs. So the school's backdrop of redwoods turns into thin cypress cards and orange blobs (`d0099`).
  In the Regents `treeCard()` is a `card(...,'red')` redwood card (`regents/academy.js` line 18). Fix: make `treeCard` and `crown` plant redwoods on every page. Better, move the school's planting into `schoolGrounds()` so no page can substitute other trees.
- **School Hill's redwoods** (`climbWoods()`/`redwood()` in `sagittarius/school.js`) are sparse at a distance: tall bare poles with a few short spray tiers (`d0092`). They are thinner than the Regents' `redwood()` (`regents/land.js`), which uses the forest atlas, and much thinner than Keep Up's night redwoods.
  Port the Regents' redwood and its `forest` texture. The pack's `--skip ...forest` keeps the page at 38 MB, so budget about 2 MB for it.
- The light is very purple at 5 PM (`sheets/sag2.jpg`). The grade in `sagittarius/day.js` pushes magenta into the sky and the asphalt. Make it a warmer gold, with the sun low.

### 4. Redwood Academy by day (the Regents opening, `regents`): open grass, firs and maples, flat-lit
Shots: `regents-t003.jpg`, `regents-t012.jpg`, `regents-t022.jpg`, `regents-gates-v-school-high.jpg`, `regents-gates-v-school-from-avenue.jpg`.
- From above (`school-high`) the school sits alone on a **bare grassy hillside** with scattered firs, and the avenue of yellow maples leads to it. The user wants it "stuck up in the redwoods". `schoolByDay()` lays the land level and plants little round it.
  Plant a solid redwood stand within 30 to 80 m on the north, west and south sides and behind the car park. Keep only the avenue and the playing field open. Do the same in `routes/keep-up/academy.js`, so night and day agree.
- **The school daylight is flat.** The slate is a saturated royal blue, the brick a uniform procedural noise, and there is no AO in the corners (`regents-t003.jpg`). Desaturate the slate to blue-grey, add soot and AO under the eaves and in the corners, and give the parapets a cast shadow. The tone lives in `schoolByDay`'s surface remap in `regents/academy.js`.
- **The opening crawl is heavily motion-blurred** at walking pace (`regents-t012.jpg`, `t022.jpg`). The kit's blur scales with camera motion, so it needs a cap while `RT.fly`/`openingCamera()` drives the camera (`regents/story.js`).

### 5. The Solarium on foot (Cancer `solarium`, `cancer-after`)
Shots: `sheets/places-cancer.jpg` (`cancer-place-v-deck-high.jpg`, `-v-deck.jpg`, `-v-house.jpg`, `-v-sea.jpg`), `sheets/solarium.jpg`.
- It is a vast empty deck and a vast flat car park. The deck runs straight to the sea at water level, with no rocks, cliff or beach under it. A white picket at the edge is the only rail.
- **There is no solarium.** No glass sunroom or conservatory, which the name promises and which a NorCal coast house of the 1920s would have. Add a glazed conservatory wing on the pool house with white mullions and warm reflections.
- **The umbrellas are one-sided cones.** From below they are a flat orange plane (`-v-house.jpg`). The loungers are plain white boxes.
- The pool house (`house()` in `cancer/places.js`) is a clean clapboard box with stuck-on dormers, which is all right for Bully. It needs window depth, trim and a weathered shingle roof texture.
- Fixes in `routes/cancer/places.js` `solarium()`, `umbrella()`, `lounger()`, `beach()`:
  - Halve the deck's area and break it into levels with steps.
  - Raise the deck about 4 m on piers above a rocky cove with surf (`surfLine()` already exists).
  - Add a glass rail, potted cypress, a hedge of ice plant, and a gravel car park with timber edging.
  - Make the umbrellas two-sided with ribs.

### 6. The Crab Pot and Ellery Cove (`crab-pot`, the end of `regents`)
Shots: `sheets/crabpot.jpg`, `sheets/places-regents.jpg`, `regents-d4600.jpg` (zoom: `sheets/zoom-onlookers.jpg`).
- The table stands on a **bright golf-green lawn** beside the road. The Crab Pot itself is almost out of the picture: a red wall at the left edge.
- The village houses are clean white or yellow clapboard boxes with no trim depth (`regents/places.js` `house()`, `village()`). A Mendocino-style village would have weathered grey shingles, false-front stores, a water tower and picket gardens.
- At the finish, under motion blur, the crowd turns into **see-through ghosts** (the rope shows through their bodies). The beach in the opening shot (`crabpot-t003.jpg`) is a flat sand plane.
- Fixes:
  - Swap the lawn for a deck or patio of boards or gravel. Give the Crab Pot a front: shingle siding, a hand-painted sign, buoys, crab pots, a chalkboard menu.
  - Dull the lawn green toward olive (`regents/land.js` `ground()`, k 19 in `day.js`).
  - Add weathered-shingle siding to `house()`.

### 7. Marlowe Street outside Altair (Virgo `virgo-kerb`, `virgo-dance`)
Shots: `virgo-kerb-t012.jpg`, `virgo-kerb-t025.jpg` against Friday downtown `FRIDAY-keepup-d0008.jpg` (`sheets/virgo-fri.jpg`, `sheets/friday.jpg`).
- Dark, flat-faced boxes with a grid of window quads, black ground floors, one gilt sign (Oriel & Vane), and an empty street.
- Friday's city builds every block with shopfronts, awnings, neon, lit signs and wet-road reflection (`routes/keep-up/city.js`).
- `routes/virgo/street.js` `block()` should take Keep Up's shop-front and sign pieces, or `ctyAltair` from `keep-up/city.js`, the way `altair-street` does. The street needs a couple of open bars, a neon sign, a taxi and the steam from a grate.

### 8. Coast highway and Cancer's coast: good, but empty and with floating bits (`coast-road`, `cancer`, Sagittarius's Highway 1)
Shots: `sheets/coastroad.jpg`, `cancer-race.jpg`, `cancer-race2.jpg`, `sag2.jpg`.
- The golden hills, cypress and cliffs are right. Distant slopes are bare **smeared texture** with a thin band of card trees at the crest (`sag-race-d0045.jpg`, `d0058.jpg`). The highway verges are empty between poles.
- **Floating or thin things:**
  - A grey sign board with no visible posts hangs beside Highway 1 (`sag-race-d0032.jpg`, right of the road: `board()` in `sagittarius/road.js`).
  - Two grey rectangles sit on the sea horizon (`cancer-race-d0075.jpg`).
  - Sea stacks are coarse 11-sided extrusions (`stack()` in `cancer/land.js` and `sagittarius/coast.js`).
- **Pop-in.** `verge()` in `cancer/land.js` has `far:140` and `groves`/oaks around 420 to 700, with nearly no haze by day. Raise the near-detail far to 250 to 300. Fade in by distance with the alpha-to-coverage cut (`CUT` already discards cards) instead of popping. Add distance haze in `dyHaze` that grows from 300 m.
- The lighthouse is seen only from the Crab Pot, on an islet (`crabpot-t003.jpg`). In Cancer's race it should stand on the headland at the turn (`lighthouse()` in `cancer/places.js`). The map agents should check that it is visible on the approach.

### 9. The Regents' road: the best of Saturday, with a few faults
Shots: `sheets/regents2.jpg`, `regents-d0900.jpg`, `d1400.jpg`, `d2800.jpg`, `d3400.jpg`.
- Chapel Grade and the Elbows are the best of Saturday: lit redwoods, god-rays, ferns.
- Abbey Grove (`regents-d2400.jpg`): the uphill slope is a **smeared green blotch** with no trees on it. `slopes()` in `regents/land.js` should plant the bank.
- Sprays **hang in the sky** above the gates (`regents-gates-v-gates-out.jpg`, top centre). A crown is drawn but its trunk is culled, or a card sits off its tree.
- From Hale Farm the far shore shows the city and the Ascension Bridge (`d3400.jpg`), good for continuity. Its oaks are the same umbrella oaks as Taurus.

### 10. The Libra race start: Bianca's Maserati floating and tilted
Shot: `libra-race-t015.jpg`. At the cross street (ST.end) the blue Maserati is in the air and rolled about 15°, beside the Porsche, against the end house's wall. This belongs to the clipping agent: `routes/libra/steps.js`, the race start (`LIBRA10`), and the rival's height and bank on the cross street.

### 11. Night pages that are fine
Scorpio at Orpheus (`scorpio-orpheus-*.jpg`), the Coal Road/Carrier Way race (`scorpio-race-*`), Leo's square (`leo-plaza-t012.jpg`), Leo's race, the Beaumont house dinner (`beaumont-*.jpg`, rich and warm), and Virgo's bridge, tunnels and pass all hold Friday's standard. They share Keep Up's city, tunnels, bridge and pass. The only night faults are the new streets (findings 1 and 7).

## Where one fix lifts several pages

| fix | file(s) | pages it lifts |
| --- | --- | --- |
| NorCal oak kit (live oak and valley oak), real bark on trunks, crowns attached to limbs | `routes/taurus/land.js` `oak()`, `standIn()`, `cypress()` | Taurus, Sagittarius (takes `../taurus/land`), Capricorn (Sunday, a copy) |
| Day haze from 300 m, warmer grade, AO on ground under trees, distance fade for cards | `routes/regents/day.js`, then port the same block to `cancer/`, `taurus/`, `sagittarius/day.js` (and Sunday's `capricorn/`, `aquarius/`, `rivalry/day.js`) | every day road |
| The school's trees: redwoods only, planted by `schoolGrounds()` itself | `routes/keep-up/academy.js`, `routes/regents/academy.js` (`crown`, `treeCard`), `routes/sagittarius/school.js` (drop its `treeCard`/`maple` overrides) | Keep Up, Going Home, Regents, Sagittarius, Libra, Leo, Virgo, Pisces, Rivalry |
| A painted-siding and trim material, then SF townhouse fronts | `routes/libra/world.js` (new k), `routes/libra/street.js`, `beaumont/street.js` | Libra (four steps), the house page's door view |
| Shopfront pieces for downtown blocks | `routes/keep-up/city.js`, used by `routes/virgo/street.js` | Virgo, Altair Street |
| On-foot camera further back | `walkCam()` in `routes/taurus/story.js`, `routes/cancer/story.js`, `routes/sagittarius/story.js` | all of Saturday's daytime walks |
| Raise the near-detail `far:` and fade instead of pop | `cancer/land.js` `verge()` and `groves()`, `taurus/land.js` `country()` and `fences()`, `regents/land.js` | Cancer, Taurus, Sagittarius, Regents |

## Notes for the fix wave

- Page memory and size matter: Sagittarius takes 37 to 40 s to be ready headless and packs to about 38 MB. Taurus and Sagittarius skip the `forest` and `bark` pictures to stay small. Adding the redwood atlas back costs about 2 MB.
- **On-foot steps ignore a `camera()` override.** Each story wraps `camera` and calls `walkCam()`, so a free view needs `walkCam` replaced (see `docs/polish/tools/saturday/batch5.txt`). The Libra door scene also ignored the override.
