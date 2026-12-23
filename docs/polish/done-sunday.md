# fix-sunday: what was done (23 Dec 2026)

Pages: `routes/rivalry`, `routes/capricorn`, `elysium`, `observatory/road` (Pisces road), `observatory`, `routes/pisces` (the Long Way Home).
Two helpers did part of the work: one did the Observatory and Elysium, the other did Pisces and the Rivalry. Their work is listed below with mine.
Shots: before in `docs/polish/shots/sunday/` (the audit's, same names) and `docs/polish/shots/sunday-fix/before/`; after in `docs/polish/shots/sunday-fix/after/`.
Shooter: `docs/polish/tools/sunday-fix/shoot.mjs` (the audit shooter, `SHOTS=<dir>` sets where shots go). Jobs: `cap.json`, `cap2.json`, `pisroad.json`, `obs-*.json`, `ely-*.json`.
Capricorn must be loaded **without** `?test`: with it the page draws black.

## Geography changes (pending the user's map, then approved)

The lead paused map changes partway through. The user then approved the v1 map (`map/world-proposed.png`), with one change to Saturday's coast that none of these pages shows. All of the changes below follow that map's rows for these pages and are in place.

1. **Capricorn: Front Gates raised to ~270 m, with School Hill first** (`routes/capricorn/route.js` `SCHOOLHILL`, `land.js` `baseRaw`).
   - A broad dome of land round the school, flat where the school and avenue stand, lifts the road and the land.
   - The road now leaves the gates at 270 m and falls about 230 m to the hills by about -1300 m, at 8–14 %.
   - The lane, the forecourt, the race and the timings are unchanged.
2. **Capricorn: School Hill in redwoods** (`gates.js` new `woodsAt`, `WOODS_END`; `land.js` terrain colours).
   - Redwoods now run from the fork down to about -2350 m: about 170 built trees close to the road, cards behind.
   - The ground under them is forest floor (needle litter, darker). The hills' oaks and tufts are kept off it.
3. **Capricorn's far side ends at Ascension Head, with the bridge and Port Aurelia across the strait** (`route.js` descent to 96 m at `M.end`; `land.js` `STRAIT`, `strait()`, `inStrait`, a new `far()` city; `places.js` `street()` rewritten as Ascension Head, new `bridge()`; `build.js` signs row 1 is the green board).
   - The houses of "the city's first street" are gone. The road ends at a stone-parapeted headland with sodium lamps and a green board: "ASCENSION BRIDGE ↓ PORT AURELIA".
   - Ascension Bridge goes on straight across a 1.6 km strait: orange towers with portals and ribs, cables with lamps, suspenders, and a deck with lamps.
   - The far shore has the Marina's waterfront lamps, Harbour Heights, downtown towers on a turned grid, the freeway ribbon, and the Presidio woods with the ocean to the right.
   - The descent now ends at 96 m instead of 150 m, so it is about 2 % steeper on average. `HAND_S` and the clock are unchanged.
4. **Pisces road (`observatory/road/world.js`): Elysium → Ascension Bridge in fog → Ascension Head → the old state road.**
   - 2.2 km was inserted after the street's right turn (`LB`, `BR`, `bridgeZ`). The road climbs a ramp from the Marina to a 44 m deck.
   - The bridge has two towers, cables, suspenders, sodium lamps every 50 m, orange railings and a truss. Beneath it is a water strait (`SEAZ`, terrain quads drawn as dark water).
   - The fog is thick on the bridge, and the sky and the ground below turn to fog with it. The section names are now Ascension Bridge, Ascension Head and The Old State Road.
   - The corner sign reads "OBSERVATORY 4 MI · VIA ASCENSION BRIDGE".
   - The painted city in the sky is now south of the strait.
   - Everything keyed to `CLIMB`/`G` moved with it (the observatory join, the texts, the hairpin clearings).
   - The run is about 2.2 km (about 1.5 min) longer, and the clock text was not changed.
5. **Observatory view (helper):** the city is now painted to the south-east across the strait with the bridge, the bay to the east, the ocean to the west and the school's ridge to the north-east (`observatory/sky.js`). The 2 AM `mapLine` camera was turned to look south (`observatory/story.js`). The README and comments now say south-east.
6. **Long Way Home (helper):** the coast leg's section is now "Ocean Beach". Grant's farm gate was replaced by a beach turnout (fence, gate to the beach path, an "OCEAN BEACH / dogs off leash" board). The far town across the water was replaced by the open Pacific (`routes/pisces/legs.js`, `along.js`). Dialogue was not changed. See the clash below.
   - **Dialogue clash (not changed; the user's call):** `long-4-coast` (`writing/sunday/road.json`, `dialogue-sunday.js` line 986) at share .33 has GRANT say "Would you mind slowing down by our gate. It's the dogs." Its cue note reads: "Nine dogs, sitting in a row at the roadside, watching them come." Then GRANT says "Thanks. Off you go." "Our gate" means his family's land. Saturday (`dialogue-saturday.js` 226–239) puts that land at Sterling Vineyard, inland, but the coast leg now stages it at a public Ocean Beach turnout with a "dogs off leash" board. Either the line becomes a beach or the place goes back to Grant's farm gate.

Map changes made after the approval:

- The Pisces road's Marina side is flat city ground with low hills behind. It used to borrow the climb's heights, which stood as black walls 50–100 m high along the ramp.
- There are no woods at the Marina, on the ramp or on the bridge.

## Look and quality (not geography)

- **Capricorn ground** (`day.js`): the gold grass has much less green smear (the olive patches were 80 % green mix, now 28 %). The dry grass is warmer, and the far hills (k 15) are gold, not brown.
- **Conrad's thirteen garages** (`places.js`): now a stone carriage house in the lodge's dressed stone.
  - Each bay has racing-green carriage doors with cream frames, braces and a band of glazing.
  - Coach lamps between the doors light up at dusk.
  - A cupola with louvres, a clock, a slate cap and a weathervane stands on the roof.
- **The "floating shadow blob"** by the gatehouse is an artefact of the audit's shooter, not the game. The shooter moves `drawEnvironment`'s metre, so the car's ground-AO patch (`cars[0]`) is drawn at the shot's metre, under no car. Nothing to fix.
- **Pisces road night** (`observatory/road/world.js`):
  - The fog and ambient are moonlit grey-blue instead of near-black.
  - A cool moonlight term comes from high in the south-west, so trunks, banks and rails read in the woods.
  - The stars fade out inside the fog instead of showing through it.
  - Sodium street lamps now light the ramp from the Marina up to the deck. It was dark for 400 m.
- **Capricorn School Hill redwoods** (`gates.js`): the tree cards used half of the flora sheet, which drew walls of autumn leaves. They now use its needle spray. About 900 built far redwoods (`TREES.redwood` lod 2) fill the middle distance in front of the cards.
- **Observatory (helper)**:
  - A Lick-style hall: stone base, stucco, pilasters, arched windows, pedimented entrance, one lit end window.
  - A great dome on a drum. Both domes have ribs, seams and a shutter slit.
  - The asphalt lot has bays and coping. Rocks, chaparral, oaks, grey pines and firs grow off the plateau.
  - The terrain falls about 400 m into haze, so there is no hard black edge.
  - The city panorama is a ray-marched heightfield: a street grid, downtown, freeways, reflections, the lit bridge.
  - The night is moonlit blue.
- **Elysium (helper)**:
  - Inside: 2700 K light, gold curtain uplights, brass trim, about 180 coloured bottles, and a birthday table (three-tier cake with candles, presents, flowers, balloons).
  - Outside: a lit marquee, brass posts with a red rope, warm windows across the road, the bridge's glow to the west.
  - The interior keeps its layout and mood.
- **Pisces / Long Way Home (helper)**:
  - A new ground kind (k 52: gold-grey dry grass, coyote brush, sand, rock) on the mountain and coast legs, with scrub, cypress, pines and ice plant.
  - The flat grey wall at the headland join is now a rock heightfield with tunnel portals. It came from the coast road sinking below the sea; fixed in `zat`.
  - Bluer fog and brighter ambient on those legs.
- **Rivalry (helper)**:
  - The school front is now walled in by redwoods. A new `schoolWoods()` plants them 30–40 m behind the avenue's fences and over the hill behind Main, and the ground there is wood floor (`schoolWoodAt()`, plus the k 15 far-hill shader).
  - The far-off Ascension Bridge is now international orange.

## The look on Elysium and the observatory

`elysium/build.py` and `observatory/build.py` now pack `opening/look.js` (fix-school's) with the clubs' preset and `altair/lookctx.js`, the same way `altair/build.py` and `siberia/build.py` do. It gives the painted grade, glow, soft diffusion and people on the soft light ramp, and it runs before any shader compiles. `#look=off` shows the old picture.

Both pages load and draw. Elysium is 24,067 kB and the observatory 7,783 kB. Shots with the look are in `shots/sunday-fix/after/look/`, against the same names in `after/`. Elysium is warmer and softer, with the cake candles blooming. The observatory's outdoor night is a little darker.

## Tests

- `node --check` passes on every JS file I or the helpers edited (capricorn, observatory/road, pisces, rivalry, observatory, elysium).
- Two of my edits had put a `//` comment into the middle of a line and swallowed the code after it. Both are fixed: `land.js` terrain (this broke the Capricorn page while another agent packed it) and `day.js` k 10. All my other end-of-line comments were checked and end real lines.
- Pisces pilot: finishes and wins, 370 s, 0 hits. Rivalry pilot: wins, 104 s, 0 hits. `node systems/test.mjs`: 36/36 (helpers' runs).
- Pilots (job `tools/sunday-fix/pilots.json`, made by `mkpilot.py`, each page's own `pilot.js` at 1.12):
  - Capricorn: won by 14 m in 155.3 s, 0 hits, 0 wall drops. The README says 153.7 s and 14.1 m, so it matches.
  - Pisces road: 0 hits, 0 drops. The pilot passes the bridge's start at 12 s, Ascension Head at 53 s and the upper gate (`G`) at 110 s. A raw pilot doesn't stop at the end; the story parks the car there.
  - Long Way Home: won by 7 m in 370.4 s, 0 hits, 0 drops.
- The final Capricorn and Pisces road pages load without exceptions in the shooter. Capricorn is 24,169 kB, the Pisces road 19,365 kB.
- The final `node systems/test.mjs` run: all 36 passed.

## Left / notes for others

- Room 12's brown slab and camera behind furniture: belongs to the school owner (note only).
- The end of the Marina street now opens to stars over low hills, where there used to be a wall of hill.
- **Pisces clock:** no change is needed. `routes/road-story.js` `runClock` runs the clock from the step's time (22:50) to the next step's (23:00) in proportion to `r.s/finish`. So the longer road still arrives at 11:00, and the HUD distance (4.1 km) comes from the road itself. The Pisces road has no dialogue that gives a drive time.
- **Old state road built twice** (roads audit B4): left as it is. Capricorn builds it with the racekit K kit (`places.js`, `land.js`). The Pisces road builds it with its own single-VAO world (`observatory/road/world.js`), with different shaders, terrain and track code. Sharing one piece would mean porting one engine's road into the other. That is not quick or safe in this round. The two still differ in length and height (Capricorn descends about 350 m, the Pisces road climbs about 150 m).
- The Capricorn far-side city is boxes with lit windows and street lamps, seen from 2–6 km at night. It is not Keep Up's facade shader, because the street of boxes close to the road is gone.
- Helper notes:
  - A dark band crosses the road ahead of the car in the Pisces after-shots. The Pisces helper thinks it comes from shared racekit edits.
  - The Rivalry `riv-after` opens on a driving shot because of someone else's uncommitted `story.js`.
  - On the observatory, the near slopes are still dark, and there are faint streaks in the far haze.
