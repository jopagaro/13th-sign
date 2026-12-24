# done: boatyard-buildings (wave 4, the Boatyards' building exteriors, Aquarius / Sunday)

What the user asked for: the garages "don't even make any sense, it looks horrible"; Naomi's garage is good "if its like a ruralish garage"; the world
"needs tons of aesthetic work". The lead added: line the yard's edges with buildings, keeping the cone course and the lane open, and make Naomi's
garage the best-looking building in the yard.

## Files

- **`routes/aquarius/buildings.js`** (new, mine). The page runs the same with or without it: each call site asks `typeof bld…==='function'`.
- Cross-edits, one guard each, all logged in CROSS-EDITS.md:
  - `files.txt`: `buildings` after `boatyard`.
  - `build.js`: buildRoad calls `bldAll()` after `ridgeDress()`.
  - `garage.js`: the outside shell is skipped when bldNaomi exists.
  - `mountain.js`: `boatShed()` hands over to `bldShed()`; the old chandlery house and its board are skipped.
  - `yard.js`: the old fuel-dock hut is skipped.
  - `story.js`: `yardBad()` also asks `bldBad()`, so the 911 stops at the new buildings.

## The kit (buildings.js, top)

- **Weathered colour per board:** `bscheme`/`bcol`. Salt-bleached paint, peeling to grey wood or rust, a tint per board, rain streaks under the eaves, grime and green at the foot.
- **Walls:** `bwall`. Three kinds:
  - lapboard: real 20 cm boards, each tilted out at its lap so the shadow lines catch the light;
  - board-and-batten: battens every 30 cm;
  - corrugated iron: the corrugated shader, with rust at the foot.
  - Every opening is a hole with a dark inside, not a decal.
- **Windows:** `bwin`. Reveals, muntins, casing, sill and dirt streaks. Panes can be dark, boarded, broken or **lit from inside** (warm emissive).
- **Doors and roofs:**
  - doors: `bboards` (Z-braced), `bslide` (sliding barn doors on a track; some are run back to show the dark inside);
  - roof: `broof`, corrugated sheets 0.86 m wide, a few rusted or replaced and some clear skylights, with fascia, soffit, ridge cap, gutters and downpipes.
- **Sign writing:** `BFONT`/`bletters`, a stroke font painted onto the boards, worn so the wall shows through. Ghost signs from older owners.

## The buildings

- **Naomi's garage** (`bldNaomi`), same footprint and openings as before:
  - **Walls and roof:** faded barn-red lapboard on a concrete plinth. Six-pane windows (lit inside), worn white trim and barge boards. Rusty corrugated roof with skylights, a ridge vent and a stove flue.
  - **Signs:** "AKIYAMA MOTO / MOTORCYCLES · REPAIRS · PARTS" hand-painted on the end facing the approach, over the ghost of "MACHINE SHOP NO. 3".
  - **Porch:** over the bench, on three white posts with knee braces. It has its own rusty roof, a lettered fascia ("SERVICE · TUNING · FABRICATION"), a lantern and a climbing rose.
  - **Rest of the outside:**
    - gutters and downpipes, a sagging back gutter to a rain barrel;
    - barn lamps;
    - a loft door with a hoist beam and rope;
    - a service mast and drop to a pole;
    - a back lean-to full of cordwood, timber, drums, tyres, an engine and a ladder;
    - a 1950s gas pump with globe and hose.
- **Boat sheds** (`bldShed`, every `boatShed()` on the page: PIER NINE, the small shed, the far-bank row):
  - Cycles through lap, batten and iron.
  - Sliding doors, gable windows, man doors, two rows of windows on the big shed, ventilators and flues.
  - PIER NINE carries the ghost lettering "PIER NINE / MARINE & MACHINE WORKS". The far-bank sheds are painted with their numbers.
- **Chandlery** (`bldChandlery`, s -562, replacing the house there): a false-front shop with "CHANDLERY · EST. 1924".
  - Display windows, porch boardwalk, awning and its board.
  - Lifebuoy, floats, net, oars, crab pots and a bench.
- **Harbourmaster's hut** on the quay: white lap with green trim and a "HARBORMASTER" board. Also a VHF board, aerial, flagpole, lifebuoy and a tide board.
- **Fuel-dock hut:** white-and-red board and batten, lettered "FUEL DOCK". Also a GAS · DIESEL · ICE board, a price board and an ice chest.
- **Bait & coffee shack:** on the quay opposite the yard (s -104).
  - Sea-green, with a propped hatch and a menu inside. "BAIT · COFFEE" and "LIVE BAIT" are lettered on it.
  - Stovepipe, propane, picnic table and a cooler.
- **The yard's edges** (`bldYard`):
  - **Lean-to:** a long one along the fence (s -83.5..-46.5, x -37.8..-44.4), six bays under one roof:
    - a sloop laid up with her mast on trestles;
    - **the paint bay** (plastic sheeting, a launch in grey primer, an extractor, PAINT BAY / NO SMOKING boards, paint tins);
    - a boarded **workshop** with a lit window;
    - timber racks, a dinghy on trestles, oars and an outboard on its stand.
  - **Container workshops:** three old shipping containers stacked into workshops at the far corner past the cones: "SAILS & CANVAS" and "RIGGING" with cut-in lit windows and doors, a welder's with its end open, and a steel stair and landing.

## Kept

- Cone course and lane are open.
- Drive-in and GA.park are clear: the porch posts are at x -12.25 and the parked car's side is at -11.2.
- Fence and w4's boats behind it are untouched.
- Story walks are unchanged (Theo's walk to s -56.6, x -31.5 is clear).
- People walk round everything through `GA.props`. The 911 stops at it through `bldBad`.

## Checks

- `node systems/test.mjs`: all 37 passed after the last edit. The Aquarius pilot runs (virgo-pilot.cjs aquarius) and the 1.05/1.12/1.2 runs win as before.
- **Tracked page:** `routes/aquarius/The-13th-Sign-Aquarius.html` was packed with `--out` at 18:42, 48.5 MB (was about 48.2). That is about 0.3 MB for buildings.js; the rest is garage-interior's garage-props.
  - garage-interior's files went in as they stood, as agreed in CROSS-EDITS.
  - The page loads headless (`window.ready`) with **no console errors**, in both the scratch pass (all 19 angles) and the tracked-page check.
- A headless harness that stubs K counts 34k quads for all the buildings with no NaNs.
- Every entry point is wrapped: a throw drops one building and logs `buildings.js <name>`. It does not take down the page.
- **Shots:** `docs/polish/shots/boatyard-buildings/`
  - `before-now-garage.jpg`, `before-now-yard.jpg`, `before-now-shore.jpg` (before on the left, now on the right);
  - raw frames are in `after1/` (`b-` before, `a-` first pass) and `now/` (tracked page, after the fixes).
- **The harsh pass fixed:**
  - board-and-batten and iron walls lost the strip of wall under and over each window (lifts were cut whole by a hole); they now break at every sill and head;
  - lit windows were flat yellow and are now a dim warm amber;
  - the dirt streaks under the sills rendered as dotted squares and are now off by default.

## Nits left (for a next pass)

- The paint bay's plastic sheeting still reads as a bright white panel in full sun. It wants folds, or a darker milky tint, or k7 glass.
- Rusty roofs read orange from a distance. A browner rust would sit better with the redwoods.
- Naomi's climbing rose reads as a green column from a distance.
- The containers are small seen from the garage end of the yard. A brighter paint colour, or a sign board over them, would carry further.
- The chandlery board's atlas orientation looked right in the shot but was not checked up close.
- I did not drive the 911 against the new `bldBad` footprints in a browser. The logic is the same shape as the existing `yardBad` clauses.

## Logged

- CROSS-EDITS.md:
  - the guard lines;
  - the story.js `yardBad` clause;
  - the files.txt repair: garage-interior's 18:07 edit had joined `boatyard buildings` into `boatyardbuildings`, which broke the pack;
  - the pack turn: "packing now", then "done".

## Pass 2 (the lead's four points; packed to the tracked name 23 Dec, 48.5 MB, page loads with no console errors, tests 37/37)

- **Windows are glass now.** Each pane has the sky in its top edge and darkens to the room below, with a lighter diagonal that varies pane to pane. Some panes show a faint warm room behind; about one in seven glows dim amber. No flat yellow, blue or grey panes. This applies to every building (it lives in `bwin`).
- **The service pole** is no longer at the lane edge. It stands behind the garage at s -49.5, x -25.6, and its drop runs to a mast on the end wall near the back corner. `bldBad` and `GA.props` were moved to match.
- **Paint-bay sheeting:** dusty off-white going dirty at the foot, folds of alternating shade (12 per side, 10 on the curtain), and a matt material (k5 in place of painted metal).
- **Rust:** `broof` mutes each roof's paint toward grey and rusts it brown-grey, `BRR [.33,.27,.22]`, with darker patches, `BRD`. The skylights are dulled.
- **Sheet:** `docs/polish/shots/boatyard-buildings/now-pass2.jpg` (frames in `now2/`).
- **Still to do:** PIER NINE's and the far sheds' roofs still read striped pale and orange in full sun. That comes from the corrugated shader's own highlight and rust (k26, day.js, not mine). A next step would be fewer skylights on the big shed, or a darker roof paint.
