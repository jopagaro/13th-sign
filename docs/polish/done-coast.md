# w3-coast: the coast and bay races (wave 3, 23 Dec 2026)

Pages: the Regents, Cancer, the Rivalry, Aquarius, and the shared tree set `routes/shared/trees.js`. No git operations.
Shots: `docs/polish/shots/coast/` (reference `ref/`, before `before/` and the sheets `*-before.jpg`, after `after/` and the sheets `*-after*.jpg`).
Tools: `docs/polish/tools/coast/` (`shoot.mjs`, the satday shooter writing to `shots/coast/$SUB`; `run-batch.sh`; `build.sh` repacks my four pages
with each README's command; `sheet.py` makes contact sheets; the job lists `ref.txt`, `before.txt`, `can1.txt`, `after2.txt`, `after3.txt`).

## 1. What makes the reference strong

Shot at nine points of Keep Up and five of Scorpio from the chase camera (`shots/coast/ref/ku-sheet.jpg`, `sco-sheet.jpg`).

- **Something at the driver's shoulder all the time.** Keep Up never has an empty verge: lamp standards, chevrons, Armco and its posts,
  redwood trunks as wide as a car, the tunnel's tiles, the bridge's cables and lamps, shop fronts. The eye always has a rhythm going past at
  a few metres, which is what sells the speed.
- **Material richness by light.** Night lets every surface show off: the wet road carries long streaks of every lamp and sign, glass and
  paint catch highlights, warm sodium against blue shadow. The detail is in how light lands on things, not only in the geometry.
- **Set pieces in sequence.** Pass → tunnel → bridge → downtown: each stretch has one thing you remember (the giants, the tunnel mouth, the
  orange towers, the neon street).
- **Layered distance.** A near frame (trees or buildings), a mid layer (the bay, the bridge), and a far skyline of points of light. The far
  layer is always busy but never sharp.
- **Post.** Bloom on lamps, motion blur, the film tone curve: soft highlights, deep but not crushed blacks.

The coast pages by day had the light and the land (the shared daylight kit, the surf, cliffs, stacks, the Regents' redwoods), but on
Cancer and the open halves of the Regents, the Rivalry and Aquarius the verge was gold grass and sky, the hills were bare, the cut walls of
the Big Sur stretch were one smooth ramp, and the roads had no built things on them beyond a rail.

## 2. Gaps found (before sheets: `shots/coast/reg-before.jpg`, `can-before.jpg`, `riv-before.jpg`, `aq-before.jpg`)

- Cancer: empty verges on both sides; the Big Sur cut a smooth, striped ramp; nothing on the sea (no kelp, nothing on the beaches); the
  stretch from the Cove to the bridge had no landmark; no sign of the state highway.
- Regents / Rivalry: the redwood half is strong; Hale Farm and Shore Road are open and plain at the verge; the bay beach under Shore Road bare.
- Aquarius: the start (Harbor Grade) is flat card firs on gold grass; the open Ridge and the far side have rails and grass only.
- **A crash**: Cancer froze on its first frame (`#alone&m=saturday&s=cancer`): `qblink` in `racekit/rider.js` threw for the f_* pavement folk,
  who have no lids (no `blink`). Fixed (below).

## 3. What changed

### The coast kit (new, `routes/cancer/coastkit.js`, packed by all four pages)
One set of built roadside pieces so the bay road and the coast road read as one county's roads, through each page's own day kit and road
functions (`R = {at, heading, ground}`, so the Rivalry passes Saturday's `at0`/`heading0`). It never calls the page's `rnd()`, so nothing else moves.
`CK.delineator(s)` white posts with amber/white reflectors, `postmile` paddles, the yellow `callbox` with its blue plate, rural `mailboxes`,
`ranchFence` (grey posts every 3.3 m, four strands of barbed wire, following the ground), `cow`/`herd` (black angus, red, hereford; grazing),
`driftwood`, `kelp` beds, `culvert` headwalls, gravel `turnout`.

### Cancer (`routes/cancer/dress.js` new; `land.js`, `day.js`, `build.js`, `files.txt`)
- **Built road edges** the whole way from the Cove to the light: delineators on the land side every 50 m (and on the sea side where there is
  neither rail nor wall), post-mile paddles every 400 m, three call boxes, culverts, mailboxes at the coast houses' drives and the dentist's.
- **California route 1 shields** at three places and a FALLING ROCKS diamond before the Big Sur cut (sign atlas row 6, tiles 3 and 4).
- **The Boatyards from the coast road** (atlas §0 row 7, "past the boatyards' inlet"): on the bay side at s −2715 a barn-red boat shed and a
  small white one, hulls on stands on the hard, a timber pier down to the water, four boats on moorings, a gravel apron off the road and the
  board "← THE BOATYARDS · MOORINGS · HAUL-OUT · REPAIRS" (atlas row 9). Rural, as Aquarius keeps the yard: no cranes or containers.
- **Ranch land**: a ranch fence along the grazing land inland (three runs, cut at the drives, the Solarium and the dentist's) and eight herds of
  cattle on the gold hills just above it.
- **The sea**: kelp beds lying off the cliffs on the open sea's side of the bridge (dark olive mats, a hand over the water); bleached driftwood
  thrown up on the sandy coves.
- **The Big Sur cut**: the land side's face is now crags and buttresses (`ground()` in land.js, only where the climb is steep and only from
  10.5 m out), with outcrops of the cliffs' stone (material 26) standing out of it and brush, shrubs and grass on its ledges; in the shader
  (k 26) the sedimentary beds and runnels are softer (they read as corrugated iron) and coyote brush hangs on the ledges.

### The bay road: the Regents and the Rivalry (`routes/regents/bayroad.js` new, called by both)
Saturday's metres, the same on both pages: delineators along Hale Farm and Shore Road's land side, culverts, three small herds on Hale Farm's
hill, driftwood and dark tide-line rocks on the bay's beach under Shore Road.

### Aquarius (`routes/aquarius/dress.js` new; `land.js`, `build.js`, `files.txt`)
Kept rural: delineators on the shore road in and at the start, culverts on the climb, a ranch fence along the open Ridge and down the far side
(both sides, back from the rail, not at Vista Point or the summit), five herds of cattle. The flat triangle fir cards on the open ground at
the start and in the thin wood are built Douglas-firs now (`TREES.fir` lod 1), drawing `rnd()` as the card did so no other tree moves.

### The Boatyards (Aquarius, the lead's Sunday redirect: `routes/aquarius/yard.js` new; `mountain.js`, `garage.js`, `day.js`, `build.js`, `files.txt`)
- **The yard round Naomi's shop**: 64 tarmac patches let into the old concrete with black sealant seams, 40 runs of cracks, 22 oil stains, weeds
  in the seams along the back, a gravel margin out to the trees, a drain grate. At the boatyard end the shipping container is gone (keep it rural):
  a rack of masts and spars on three trestles stands there, with coiled rigging; a work boat on a timber cradle with a ladder up her side; stacks of
  tyres, pallets, drums.
- **Up the lane, on the hard**: a big galvanised corrugated shed (44 x 22 m, 8.5 m to the eaves), rust along its foot and streaking from the eaves,
  two sliding doors on a track (one run back on a yacht's bow), THE BOATYARDS over the doors, a gravel apron and the trolley rails toward the basin.
- **On the basin**: a fuel dock off the end of the float (two pumps, hoses, a hut with its board, piles, cleats), a yellow jib crane on the quay
  with its chain and hook, rusty chain hanging between every pair of bollards.
- **Trees**: blue gums behind the yard and along the lane, Monterey cypress at the corner and on the basin's far bank (TREES).
- **Boats and sheds**: every hull now has a band of weed at the waterline and grubby topsides above it; the sheds' paints are weathered (less
  paint-box). The bay's shallows are grey-green, not tropical cyan (k 14's shallow colour; the sky reflection still dominates on a sunny day).
- Already there and kept: the shore road's boatyard (travel-lift, slipway into the big shed, hulls on stands, houseboats, chandlery, moorings).

### Hale Farm junction (w3-links' request)
The two pages share one world, so each draws the other road from its true centre line (`CK.HALE`, computed from both route.js files): on the
Regents and the Rivalry, Aquarius's road comes in from the south at the bay road's hairpin (s 2885-2945, the left-side wall and rail opened, the
chevrons kept off it); on Aquarius, the bay road comes in from the east at 5700 (the rail opened, the ranch fence cut back). Each stub is the
page's asphalt with its lines, opening into a bell-mouth, with a give-way line and a YIELD sign for the traffic coming in, and the same white
fingerpost stands in the gore on all three pages: ELLERY COVE / REDWOOD ACADEMY / BLACKWOOD PASS. Trees and rocks are kept off the stubs (CK.near).

### Shared trees (`routes/shared/trees.js`, mine)
- The Monterey pine had three balls on a bare pole: now 6 to 9 limbs from lower down, reaching wider, pads along them and a filled top.
- **Live oaks (the lead's item, from Capricorn's dark floating blobs):** the solid core is small and lighter (sky shows between the masses
  and the limbs show in the gaps); the leaf clumps are finer (×1.5 as many, ×0.7 the size), sit on each mass's skin, with a few windows
  through the crown; tops light olive, undersides darker but never black; one to three great low limbs sweep out from the foot of the trunk,
  twisting, their ends dipping to the grass with leaves on them, and sometimes a second stem; the trunk is a little taller. Every live oak
  has a **shade pool** on the ground under it (seven litter-and-shade cards following the slope, offset down-sun), so none floats. Far
  oaks (`farOak`) stay cheap: a lighter, smaller core and clumps lighter on top. Palette: `P.live` by day `[.54,.60,.40]` (was `[.46,.56,.40]`).
- **Backlight** (cross-edit, logged): the k 28 oak-leaf light on Capricorn, Taurus, Sagittarius and Aquarius (one line each, identical)
  now wraps wider, has a higher sky floor, and lets a low sun through the leaves, warm, strongest round the crown's edge.
- Repacked every page that packs trees.js (Taurus, Sagittarius, Capricorn, Pisces, Pisces Road, Keep Up, Leo + squeeze, Libra, my four),
  ran `kroad-src/gen.py`, repacked Going Home, Virgo and Aries (`docs/polish/tools/coast/treepack.sh` does all of it).

### Cross-edit (logged in both CROSS-EDITS files)
- `racekit/rider.js`: the two blink calls need `p.I.blink` too. The f_* folk have no lids; since motion-player's `joints()` gives them a nape
  they go through `face()`, and a blink there threw inside the shadow pass and froze the Cancer page. Any page whose f_* folk blink had it.

## 4. Before / after (all in `docs/polish/shots/coast/`)
- Reference: `ref/ku-sheet.jpg`, `ref/sco-sheet.jpg`.
- Cancer: before `can-before.jpg`; after `can-after1.jpg`, `can-after2.jpg`, `after3.jpg` (herd, Boatyards glimpse, Big Sur), race `can-final.jpg`.
- Regents / Rivalry: before `reg-before.jpg`, `riv-before.jpg`; after `reg-after1.jpg` (both pages), race `riv-final.jpg`.
- Aquarius race camera: before `aq-before.jpg`; after `aq-after1.jpg`, `aq-race-after.jpg`.
- The Boatyards: before `by-before.jpg` (and `docs/polish/shots/aquarius/ba-yard.jpg`); after `by-after3.jpg`, `by-final.jpg`.
- Hale Farm: `hale-final.jpg` (top: the Regents, with Aquarius's stub, YIELD sign and fingerpost; bottom: Aquarius with the bay road's stub).
- Live oaks: `oak-cap1.jpg`, `oak-cap2.jpg` (Capricorn, after).

## 5. Tests
- `node systems/test.mjs`: all 37 passed. `node routes/road-story.test.cjs --drive`: exit 0.
- Pilots (headless, full race): Regents finished 1st (s 4761 of 4700); Rivalry 1st (4460 of 4386); Aquarius 1st (4050 of 4000); Cancer 1st.
  All four pages load with no errors in the final run. Earlier in the session Cancer and the Rivalry would not start because of the car-door cut
  (`doorCut`/`clipPart`), while r-cars was regenerating the car meshes. That was not mine, and it is fixed now.
- Sizes: Regents 45.5 MB, Rivalry 46.5, Cancer 42.3, Aquarius 48.5 (each up 0.5 to 2 MB on the session, under the 8 GB scene limit as before).

## 6. Left / for others
- **The garage race and the Rivalry along their whole length are not yet at Keep Up's level.** The race-camera sheets show the open Ridge
  (Aquarius 3100–4000) and the Rivalry's Hale Farm and Shore Road as rails, grass and a fence. They need denser near-road set pieces: barns, a
  ranch gate, a quarry or turnout with parked trucks, oak groves at the verge, and wind-bent cypress on the ridge. That is the next step.
- Naomi's garage interior: not touched. Its floor is "just done" in the story, so no clutter on the floor. A pass on the bench and the shelves
  (mugs, a radio, rags, a jacket on the hooks) needs the bench's heights from garage.js.
- The basin's water is still mostly sky reflection, so it reads blue on a clear day. Real reflections of the sheds would need a planar pass in day.js.
- Big Sur's cut face still shows some banding at distance. The Cancer kelp is subtle.
- Far views stay w3-farworld's. The Cancer hand-off is at Ascension Head: everything within about 1.5 km of the bridge's north approach is mine.
- The Rivalry also has an older `The-13th-Sign-The-Rivalry.html` (56 MB, default pack name) beside the real `The-13th-Sign-Rivalry.html`. It is not mine and I left it.
