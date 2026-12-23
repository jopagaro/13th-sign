# r-cars: the rival cars at the 911's level, in a race (racing wave, 23 Dec)

The 911 is untouched (model, burgundy and material). Aria is not rebuilt: nobpy cannot make her "ARIES" plate text.

## Gaps found (before shots, compared with the 911)

Shot by night (Virgo) and by day (Rivalry): grid, chase, wheel to wheel, rear 3/4, front 3/4, close, wheel, side, tail.

- **Wheels:** rival rims read dark grey, almost black at night. No brake discs or calipers showed behind the spokes; the murci, Ford GT and Carrera GT had red boxes on the body instead. The tyres were plain tubes with no tread or sidewall.
- **Plates:** blank white slabs. The 911 has California XIII and Aria has ARIES. The Vanquish and GranSport plates z-fought.
- **Tail lamps:** flat red fields with dots, with no cover or depth. The murci, Ford GT and Carrera GT have black slab tails.
- **Head lamps at night:** tiny dots, with the reflector bowls unlit. The GranSport's chrome lens showed a white scribble.
- **Intakes:** the murci's nose intakes read as flat black stickers.
- **In a race:** nothing in the air. There were no tail-lamp streaks, no beams in fog or spray, and no grime; every car looked showroom-clean all race.
- **Already fine:** stance, mirrors, exhaust tips and interiors with a driver were already there and read well. By day the rivals were close to the 911.

## What changed

### Shared kit (`cars/src/kit.py`)
- **Brakes:** every kit wheel now has a drilled, vented disc: three rings of drilled holes, a dark vented edge and a hat. A four-pot caliper with bolts sits behind the axle in each car's own colour. The calipers are separate parts named `@caliper` and do not spin.
  - They are added **last** in the export, so parts 10, 11 and 12 (body, roof, interior) keep their numbers. The door-cutting pages rely on those numbers.
- **Tyres:** three tread grooves and an outer sidewall band.
- **Plates:** `platetext()` uses a stroke font (digits and A–Z) with a red script line, like a California plate.
- **Lamp covers:** new material k 19, a clear lamp cover drawn as thin Fresnel glass. There are clear and red-tinted versions.

### Per car (triangle counts before → after; LODs rebuilt by lod.py, which now keeps k 19 fine)

| car | rival | plate | caliper | other changes | triangles |
|---|---|---|---|---|---|
| vanquish | Grant | 5VQS117 | silver | lit k7 bowls, covers, 4 exhaust positions | 48.3k → 52.9k |
| gransport | Bianca | 4GRN044 | red | chrome lens → lit k7 lens (the scribble is gone), covers, exhaust | 48.3k → 52.9k |
| slr | Conrad | 6SLR722 | silver | lit bowls, covers, exhaust at the side-pipe ends | 44.9k → 49.5k |
| tourer | Sebastian | 2TRR614 | | covers, exhaust | 46.4k → 50.9k |
| v10 | Tripp | 4VTN851 | | covers, exhaust | 46.0k → 50.5k |
| coupe | Julian | 5CPE309 | red | lit back bowls, covers, exhaust | 49.9k → 54.5k |
| murci | Leo | 5WDG112 | | body caliper boxes removed (real calipers now), lit lens and bowls, clear head cover, mesh trim in the nose intakes, polished rings round the tail cores, red tail cover | 37.9k → 44.2k |
| fordgt | Alexander | 4GTW066 | | caliper boxes removed, lit lens, head cover, chrome tail rings with red covers, valance trim lines | 38.0k → 44.2k |
| carreragt | Marina | 6CGT980 | | caliper boxes removed, lit lens, head and tail covers, exhaust corrected to the two high centre pipes | 37.1k → 42.0k |

- **Rims:** silver rims are brighter on every rival. The engine now lights bare-metal rims as alloy (k 3) rather than a dark mirror, so they stay silver at night.
- **Sizes:** .dat files are now 1.05–1.27 MB each; cars/media went from 15 MB to 17 MB. Race pages changed by under 1 MB.

### Engine (`racekit/engine.js`, the car-material parts) and `racekit/carmat.js`
- **Light streaks (`rcLights`):** by night, every car's tail lamps leave a short red ribbon over the last ~0.13 s. The ribbon brightens under braking and fades out right at the lens. The player's 911 has them too.
- **Beams:** head-lamp beams are soft cones in the air, stronger on a wet road or in thick air. They are drawn once with the glass, additively, and skipped in the wet-road mirror. Turn them off with `#fx=off`.
- **Grime (`rcGrimeOf` and `cmDirt` in carmat):**
  - Dust and road film build up along the race (×0.55 on the player, 0.38 on traffic), low on the body, behind the wheel arches and over the tail.
  - They are wet-dark on a wet road and dusty on dry ones, and they dull the lacquer and the wheels.
  - A road can turn grime off with `ROUTE.grime:false` or scale it with a number.
  - Walked pages never set it, so they draw as before.
- **Kit default finish (`RC_KITFIN`):** kit cars without a road paint now get flake and clear coat like the 911.
- **Dark trim:** the recolour now applies only with a road's own finish.
- **Spin:** `@` parts don't spin.
- **Exhaust:** every GT-family json now has `exhaust` positions (they were []), so r-feel's fx.js exhaust pops fire from the real pipes.

### Recognisable on the grid
- Each rival has its own plate number and caliper colour.
- Each also keeps the road's paint from people.json: Leo yellow, Bianca navy pearl, Grant dark grey on gunmetal rims, Alexander white with the blue stripe, Marina and Conrad silver, Sebastian green.

## Breakages caused and fixed (23 Dec)
- **Door cuts:** the calipers first landed in the middle of the part list. That moved body/roof/interior off parts 10/11/12, and doors.js clipPart threw "undefined is not iterable" on Rivalry and Leo. Fix: the calipers are now built last in the export.
- **Name clash:** my top-level `CL` clashed with `const CL` in routes/aries/world.js. All new globals are now prefixed: `rcLights`, `RC_KITFIN`, `RC_GRIME`, `rcGrimeOf`.
- **Checks:**
  - A new `docs/polish/tools/r-cars/parse.cjs` compiles every packed page's inline scripts. All 19 pages pass.
  - Aries, Leo (leo-plaza), Rivalry, Capricorn and Libra (libra-steps) load to ready with 0 errors.

## Rebuild and tests
- **Rebuild:** I ran kroad `gen.py`, then repacked all 17 roads via `docs/polish/tools/cars/rebuild.sh` (their squeeze steps included), plus `racekit/The-13th-Sign-Ridge-Gate.html`.
- **`node systems/test.mjs`:** all 37 pass.
- **`node routes/road-story.test.cjs --drive`:** runs through (gemini and home drives finish).
- **`racekit/check.cjs`** (run from racekit/): completes.

## Sheets (`docs/polish/shots/r-cars/`)
- **Before/after pairs by car**, in `ba/`. The labels "before" and "AFTER" are on each tile.
  - Night A (911, the 6 new rivals, Aria): `ba/nA-{front34,rear34,chase,tail,wheel,w2w,close,side}.jpg`
  - Night B (tourer, coupe, v10, cbr, r1, f4, 996): `ba/nB-{front34,rear34,chase,tail,wheel}.jpg`
  - Day (Rivalry): `ba/dA-{front34,rear34,chase,tail,wheel}.jpg`
  - Grid, night and day: `ba/grid.jpg`
- **Raw shots:** `before/`, `after/`
- **Tools:** `docs/polish/tools/r-cars/` holds `shoot.mjs`, `paints.js`, `sheet.py`, `ba.sh` and `parse.cjs`.

## Left / notes
- **Not rebuilt:** the bikes (cbr, r1, f4) and the 996. They already had drilled discs and gold calipers. Aria was also left as she is.
- **Not added:** interior dash gauges. Per-rival stripes beyond the Ford GT's existing one were not added.
- **For r-feel, heat haze:** this stays theirs (post.js).
- **For r-feel, pink streaks:** fx.js streaks under the sills show pinkish by night behind the rivals. They look like spray lit by the tail lamps; it is their call.
- **Overwritten previews:** `cars/tools/mk.sh` overwrote `docs/polish/shots/cars-models/pv-<car>.png` for the nine rebuilt cars.
- **Backups:** the originals of the sources and media are in the session scratchpad (`rc-build/src-orig`, `rc-build/media-orig`). They are not durable.
- **For anyone exporting cars:** smoke-load the door-cutting pages (Rivalry, Leo, Capricorn, Libra) after every car export.
