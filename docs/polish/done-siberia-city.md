# siberia-city — the Friday drive's city, Long Pier to Siberia (23 Dec)

The ask: keep today's road, and make the city "cooler to race and look at": a lit, graphic, late-PS2/early-PS3 night port. Nothing on the road, route,
handling, chase camera, collisions, the Long Pier shed/STORY start (continuity-joins) or friday-keepup's lighting was touched.

## Files
- `routes/altair-to-siberia/neon.js` (new, in files.txt after `dress`): everything below, called once from the end of `dress.js` nsDress() (`scCity()`).
  It paints its own sign sheet (`scPaint`, 2048×2560 canvas, TEXTURE6 `scn`; the landmarks sheet was 95% full).
- `routes/altair-to-siberia/world.js` (the drive's own shader):
  - two materials: k32, the neon/sign sheet (emissive, alpha-cut), and k31, bulb strips (round dots, faded to an even line in the distance by fwidth);
  - water (k12): the lamp rows round the water mirrored analytically, per row (8 rows max, uniform `scRow[]`, no lights, no per-frame CPU), long
    broken streaks toward the eye;
  - road (k1): uniform `rg` (= `SC_GLOSS`, now .3). See "Road" below.
  All neon.js references in world.js are guarded (`typeof`), so the page still builds if neon.js is left out.
- `dress.js`: one line. `files.txt`: `neon` added.

## What was added, by stretch
- **Long Pier quay / sea wall** (quay() only, the pier module untouched): festoons of bulbs along both quay edges (none over the road: the open LONG PIER
  gateway is continuity-joins');
  twin lamps every 16 m along the sea-wall promenade for 570 m, mirrored as rows in the bay; three ships at anchor (hull, house, deck lights, dressed
  lines to the masthead, nav lights) and a lit ferry close in with window bands, all reflected.
- **Waterfront / shore road**: four lit billboards on the bluff over the retaining wall; the first green overhead gantry at 540 (Bay Crossing / 101 North,
  Downtown).
- **Ramp Street, Lantern Row, Old Quarter** (s 822–2262): vertical neon blades on the house fronts every 8–15 m, both sides, some stacked a second higher;
  Chinese blades in the Old Quarter; horizontal neon bands; rooftop letter signs (PORT AURELIA, HOTEL MARINER, SEA LION CANNERY, JADE PALACE) and lit
  three-quarter billboards on the tall lots; gantry at 806 (Broadway).
- **Broadway and Canal Street** (s 2334–3528): pole-mounted vertical signs on both kerbs (pole on the walk, sign over the walk at 5 m), so the street
  reads as two rows of colour into the distance; gantries at 2440 (Canal District) and 3320 (Port of Aurelia EXIT 13).
- **Canal drawbridge**: truss chords and towers outlined in bulbs, red bars on the towers; festoons on both canal quays mirrored in the canal; guard
  rails on the approaches with a bright top strip catching the light.
- **Warehouse Row and the docks**: three yard gantry cranes outlined in bulbs (3990, 4100, 4290), three 30–36 m high-mast floodlights, and four quay
  cranes at Container Terminal 5 outlined in bulbs with red aviation lights.
- **Skyline**: 14 lit towers to the right of the drive (glazed, crowns of bulbs, masts, red aviation lights), drawn far chunks from 300 to 3700.

Nothing stands within the car's reach: the drive's rail is |x| ≤ 4.61 and the kerb is ≥ 5.9; every post is at kerb+.35 or beyond, and every sign over
the walk is at 5 m or higher.

## Road
**The open quay at the start** (continuity-joins opened the shed on 23 Dec): the drive's road shader still gave the old shed floor one flat colour,
and added the shed's ceiling-lamp pools on top of the span lamps that now bake their own light, so the quay read bright and polished. It now keeps the
asphalt's grain and patches (a little darker than the street) and the pools are cut to a third, so it is the same middle-ground road as the street from
the first frame (`shots/siberia-city/quay-road-and-ferry-before-now.jpg`). The white board on the water east of the pier was my ferry's deck-light
reflection (16 lamps 4 m apart with wide streaks running together): now 9 narrow sodium streaks, and the far ships' streaks are narrowed too.

The gloss came from the drive's own world.js, not a shared shader. The three strengths at the Lantern Row moment, in one strip:
`shots/siberia-city/road-three-strengths-lantern-row.jpg` (0 old-like, .3 middle, 1 the mirror). I went with the middle, `.3`: asphalt grain, rutted wet
tracks and aggregate first, an overall rain sheen that still takes the neon, the mirror only in the puddles. One number to move it: `SC_GLOSS` at the top
of neon.js. friday-keepup's note stands: in the Mac app, judge the road only on a page packed after their racekit/main.js texture fix (this pack has it).

## Frame times
Chrome headless, friday-keepup's `drive.mjs` with the pilot (whole drive, `#alone&m=friday&s=cruise`). The page scales resolution, so `w` (canvas width)
is part of each result: a higher w at the same time is a cheaper page. Other agents were using the GPU all evening, so the pages were run
**interleaved, back to back** (before, now, before, now). "Before" is the tracked page as it was at 20:39, before this work.

| run (Chrome, whole drive) | avg ms | p95 ms | worst ms | frames >33 ms | mean canvas w |
|---|---|---|---|---|---|
| before, run 1 | 20.4 | 33.4 | 66.7 | 89 | 1280 |
| **now, run 1** | **18.2** | 33.3 | 50.1 | 25 | 1290 |
| before, run 2 | 19.2 | 33.4 | 66.7 | 46 | 1286 |
| **now, run 2** | **20.6** | 33.4 | 83.4 | 257 (a 30 s spike in Lantern Row: 40 ms avg there, 17–19 ms in every other stretch) | 1280 |
| before, alone at 20:39 (quieter machine) | 18.1 | 33.3 | 50.1 | 20 | 1474 |
| now, alone at 21:20 (mid-work) | 17.9 | 33.3 | 116.6 | 29 | 1454 |

Means of the interleaved pairs: before 19.8 ms, now 19.4 ms, p95 the same (33.4: the 30 fps step), worst no higher (66.7 / 83.4 against 66.7 / 66.7,
both inside the same contended windows). Stretch by stretch the now runs are level with or under before everywhere except that one spike.

WebKit (the Mac app's engine, test bundle `--check`, `webkit-drive.sh`, 280 s), interleaved the same way:

| run (WebKit, s 0–4484) | avg ms | p95 ms | worst ms | frames >33 ms | mean canvas w |
|---|---|---|---|---|---|
| before, pair 1 | 17.0 | 24 | 110 | 63 | 1283 |
| **now, pair 1** | **17.6** | 26 | 99 | 203 | **1372** (it held a higher resolution from the pier to the Old Quarter) |
| before, pair 2 | 20.4 | 35 | 235 | 737 | 1430 |
| now, pair 2 | 22.7 | 41 | 746 | 676 | 1280 |
| now, pair 3 (run first) | 32.4 | 120 | 2076 | 1576 | 1280 |
| before, pair 3 | 21.2 | 34 | 205 | 673 | 1284 |

Another agent's WebKit bundle (PJ2.app) was driving at the same time as pairs 2 and 3. Its load shows as a flat ~125 ms p95 plateau that lands on
**whichever page is running at that moment**: before-3 has it in Canal Street and the drawbridge (p95 124 / 128 ms), now-2 has it from Canal Street
on, and now-3 has it from Broadway on. Pair 1 is the only clean comparison, and there the two pages are level stretch by stretch (now 16.7–17.5 ms
avg from the pier to the Old Quarter, against 16.4–20.7 ms before, at 1464 px wide against 1280). So no WebKit cost from this work shows above
the noise, but WebKit should get one more quiet before/now pair when nothing else is driving the GPU.

Static cost (bench.mjs COUNT, 1280×720, 14 points along the drive): +1 to +3 draw calls and +0.1–0.5% vertices per frame; lights baked 1758 → 2130
(baked into vertices at load, not per frame); glowing beacons 692 → 675 (all new lights are `noGlow`, so the per-frame glow list did not grow).

## Sheets (docs/polish/shots/siberia-city/)
- `before-now-1-quay-to-lantern-row.jpg`, `before-now-2-old-quarter-to-kessler.jpg`: the chase camera at the same road metres in the same pilot drive.
- `heroes.jpg` and `hero-1.jpg` … `hero-6.jpg`: Ramp Street blades, the Long Pier quay festoons, Broadway pole signs, Canal Street to the EXIT 13
  gantry, the canal mirrored, the skyline over the waterfront.
- `road-three-strengths-lantern-row.jpg`, `road-closeup-before-now.jpg`, `quay-road-and-ferry-before-now.jpg`.

## Checks
`node systems/test.mjs` 37 passed; `node routes/road-story.test.cjs --drive` no fail lines (cruise-altair-siberia 4484 m, won); the tracked page reaches
window.ready with 0 errors in Chrome and WebKit; the drive completes (4484 of 4506, the parking bay) in both.

## What's left
- The docks still read less than the city: the T5 cranes are far and the dock fog eats them. Lighter dock fog would help but changes the draw distance,
  so I left it.
- The drawbridge from the driver's seat is mostly the existing steel; the bulbs show best from the canal quays.
- The road gloss is one number (`SC_GLOSS`) if the user wants it wetter or drier after the playthrough.
