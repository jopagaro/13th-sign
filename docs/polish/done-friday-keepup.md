# friday-keepup: Keep Up (and Friday night) against 98e8f65 and the wave-4 floor (23 Dec)

The complaint: since 98e8f65, Keep Up's redwoods aren't lit, the city on the way down is dark, the road "feels like a drop off", it lags, the trees don't load their branches, and it's too dark overall. The floor to beat is polish-wave4-23dec (ad01d58), which is byte-for-byte the page this round started from.

## What was wrong

1. **In the Mac app, every racekit page drew its pictures black.** This was the main cause.
   - In WebKit an image's load event fires before the image is decoded.
   - `racekit/main.js setup()` raced `decode()` against `load`, so `texImage2D` got an undecoded image. The result was `INVALID_VALUE` (gl error 1281) and an empty texture.
   - On Keep Up the road, forest, bark, academy and bay textures were all empty:
     - the redwood trunks were black silhouettes;
     - the leaf, fern and crown cards were invisible ("trees not loading their branches");
     - the road had no grain, patches or puddle mask. With `wtr=0` the wet mirror is the same on every square metre: one even polished sheet ("not a real street").
   - The bug came in with commit 92caa35.
   - Chrome decoded at once, so stills taken in a browser looked identical before and after. That is why the settled shots showed nothing.
2. **The city's pieces cost WebKit a draw call each, in every pass.**
   - The world is made of pieces ("chunks"), drawn in three passes: the main picture, the wet-road mirror and the bay mirror.
   - Keep Up went from 2,812 pieces at 98e8f65 to 4,107, mostly from the quarters and heights city. A third of them hold under 60 quads.
   - Draw calls at s 4800 (main / road mirror / bay mirror):
     - 98e8f65: 691 / 607 / 213;
     - wave4: 994 / 906 / 507.
   - The JS cost per frame rose too. `visibleChunks` (the culling test) was the biggest single item in a Chrome profile, at 27% of the city frame.
3. **Vehicles cost more** (richer cars, plus the mirrored fleet). At s 300: 98e8f65 drew 116 k triangles in 23 calls, now 320 k in 46. I left this alone: it is part of what is better now.
4. **Chrome's resolution judder.**
   - fix-render's adaptive canvas runs at 1900–2560 px wide, where 98e8f65 drew a fixed 1280. At about 25% late frames it neither steps down nor holds, so frames alternate 16/33 ms (p95 33).
   - That is fix-render's design and the user likes the sharper picture, so I did not change it.

## What I changed

- **`racekit/main.js` `setup()`**: wait for the decode; if it hasn't finished after 1.5 s, upload a `createImageBitmap` instead. No change in Chrome.
  - WebKit now has gl error 0, lit textured redwoods, ferns and a grainy road with puddles.
  - Every racekit page needs a repack to pick this up.
- **`routes/keep-up/world.js`**:
  - `K.done({merge})` / `mergeRaw`: joins small pieces that stand in the same 128 m square and have identical options into one piece, before the light is baked.
    - Only Keep Up's `build.js` asks for it.
    - Pixel diff against the unmerged page at 5 places: 0.00 mean, 0 pixels over 24.
    - Pieces: 4,107 → 2,724. Calls at s 4800: 994/906/507 → 651/573/323. At s 5800: 822/794/515 → 473/443/261.
  - `visibleChunks`: the same tests without a new array or a `hypot(...)` per piece.
  - Road shader: on Keep Up's own page the soft sheen between the puddles is .38 instead of .5 ("find the middle"). The puddles are unchanged. Pages that borrow this world (kroad.js, acity.js, where `KDIR` is set) keep .5.
    - Sheet: `shots/friday-keepup/road-sheen.jpg`.
- **`routes/keep-up/city.js`** (lead's request, continuity): the 70 m before Oriel & Vane, on both sides, is now Marlowe Street's own block, as `altair-street/street.js` has it: plain brick, rows of lit windows over one dark glass front, no signs.
  - The neon shop rows and the brick lot that stood there now stop at s 8808.5.
  - Dressing only: no road was moved.
  - Keep Up's finish now has Oriel & Vane behind the car, and looking back up the street it sees what Altair One opens on.
  - Sheets: `shots/friday-keepup/marlowe-before-now.jpg`, `marlowe-finish-webkit.jpg`.
- **`routes/keep-up/route.js`**: a `#carpath=off` switch (Vera eases into the kerb without the CARPATH manoeuvre).
- No change to handling, camera, race line, roads or geography.

## Frame times, real-time drive with the pilot (ms per frame)

The machine was shared with 3–4 other agents, with load averages of 30–57. The pairs below were run back to back. Treat single runs as ±2 ms average and ±10 ms p95. Runs made while another agent's GPU job was running (the last row) swing far more than that, in both directions.

**Mac app (WebKit, T13.app `--check`, 2560x1440 window, adaptive canvas)**

| run | avg | p95 | worst | frames > 33 ms | canvas |
|---|---|---|---|---|---|
| old 98e8f65 (no textures in the app either) | 17.7 | 29 | 196 | 300 | 1280 |
| wave4, quiet pair (textures black, so cheaper) | 18.1 | 28 | 247 | 236 | 1497 |
| now, quiet pair (textures drawn) | **17.9** | **24** | 630 (one hitch on the bridge) | **153** | 1338 |
| wave4, busy pairs | 20.8 / 23.6 / 17.7 | 36 / 43 / 25 | 652 / 928 / 400 | 702 / 1167 / 184 | 1280–1460 |
| now, busy pairs | 19.3 / 20.1 / 18.5 | 31 / 32 / 30 | 611 / 998 / 516 | 448 / 467 / 329 | 1280–1376 |
| last pair (final page, sheen .38), machine under heavy load | now 17.7, wave4 28.4, now again 43.0 | 26 / 119 / 127 | 650 / 741 / 1725 | 183 / 1109 / 1569 | 1280–1464 |
| final pair, load average about 6 | **now 18.2**, wave4 26.3 | **26** / 118 | 981 / 1482 | **216** / 907 | 1280 / 1979 |

By stretch, quiet pair (avg / p95 / worst):

| stretch | old 98e8f65 | wave4 | now |
|---|---|---|---|
| Redwood Academy | 17.7 / 32 / 103 | 16.8 / 19 / 75 | 17.8 / 23 / 64 |
| Blackwood Pass | 17.9 / 26 / 155 | 16.7 / 23 / 81 | 16.7 / 21 / 80 |
| Raven Cut | 19 / 31 / 85 | 16.7 / 22 / 31 | 16.7 / 24 / 35 |
| Widow Creek | 17.6 / 22 / 196 | 17.1 / 23 / 88 | 16.7 / 24 / 83 |
| Lantern Point | 19.5 / 32 / 124 | 20.9 / 37 / 109 | 17.2 / 25 / 86 |
| The Giants | 18.4 / 25 / 175 | 19.6 / 33 / 106 | 17.9 / 25 / 208 |
| Blackwood Pass (lower) | 17.4 / 21 / 122 | 18.3 / 30 / 247 | 17.9 / 29 / 67 |
| Mountain Tunnel No. 1 | 17.9 / 27 / 168 | 18 / 29 / 133 | 16.7 / 18 / 56 |
| Widow Gorge | 17.7 / 31 / 84 | 16.5 / 26 / 36 | 16.7 / 18 / 19 |
| Mountain Tunnel No. 2 | 16.8 / 30 / 43 | 17.9 / 32 / 47 | 17.4 / 22 / 41 |
| Ascension Head | 18.9 / 35 / 72 | 24.8 / 37 / 53 | 18.8 / 25 / 43 |
| Ascension Bridge | 16.7 / 29 / 166 | 19.7 / 30 / 143 | 19.9 / 25 / 630 |
| Downtown Port Aurelia | 17.7 / 28 / 183 | 17.5 / 23 / 204 | 18.1 / 22 / 99 |
| Meridian Street | 18.3 / 31 / 116 | 17.3 / 22 / 83 | 18.1 / 26 / 127 |
| Union Street | 16.7 / 29 / 93 | 19.2 / 33 / 103 | 19.7 / 34 / 67 |
| Altair | 18 / 31 / 168 | 16.8 / 23 / 87 | 17.2 / 21 / 98 |

**Chrome (1280x720 window at device scale 2, so the canvas is up to 2560 wide and adaptive)**

| run | avg | p95 | worst | > 33 ms | canvas |
|---|---|---|---|---|---|
| old 98e8f65 (fixed 1280) | 17.0 | 16.8 | — | 24 | 1280 |
| wave4 (pair) | 17.9 | 33.3 | 150 | 10 | 2285 |
| now (pair) | 18.0 | 33.3 | 117 | 8 | 1995 |
| now (busier run, canvas stepped down) | 17.1 | 16.8 | 67 | 1 | 1353 |

Chrome is level with wave4: both judder 16/33 at about 2000–2500 px. That comes from fix-render's adaptive canvas, which I kept. Chrome never had the texture bug.

## Movement modules (measured, not edited)

- **carpath.js on Keep Up** (Vera's parking at the finish, s > 8889):
  - WebKit synchronous bench, 9 places from 300 to 8400, with vs without carpath packed: 40–61 ms vs 41–63 ms. No measurable cost.
  - Switch added anyway: `#carpath=off` (route.js `onKU`).
- **Other per-frame costs** (Chrome, JS ms per frame, s 1500 / 4800 / 5800 / 7500):
  - all vehicles (`pose`): 0.73 / 1.03 / 2.19 / 3.08;
  - people (`RIDER.draw`): 0.25 / 0.26 / 0.37 / 0.53;
  - `folkInView`: 0.43 at 7500.
  - None of these is a hitch source.
- npcwalk.js, walker.js, npcbody.js and elimotion.js are not packed into Keep Up. I did not measure them on Virgo.

## Rest of Friday night

- **Aries**, Chrome real time: old 16.7 flat; wave4 avg 18.1, p95 33.3, worst 1016, canvas 1464–2047 (the same adaptive judder).
- **Going Home, Virgo, Aries and Altair-to-Siberia** draw Keep Up's road through kroad.js/acity.js.
  - They gain the WebKit picture fix and the faster culling.
  - The merge and the .38 sheen are Keep Up only.
  - All four repacked pages (Going Home, Virgo, Aries; Keep Up) reach window.ready in WebKit with gl error 0 and no page errors.
- **Gemini, Going Home and Virgo** frame times old vs now: not measured (time and shared slots).
- **Altair-to-Siberia**: untouched (siberia-city and continuity-joins own and pack it). It also packs acity.js and main.js, so it carries both fixes on its next pack.

## Sheets (moving frames from the app's real-time drive, same pilot, every 32 s)

- `shots/friday-keepup/keepup-webkit-drive-1.jpg` (start, Blackwood Pass, Lantern Point, tunnel) and `-2.jpg` (bridge, downtown, Union Street, finish): old 98e8f65, wave4 and now.
- `shots/friday-keepup/road-sheen.jpg`: .5 vs .38 between the puddles.
- `shots/friday-keepup/marlowe-before-now.jpg` and `marlowe-finish-webkit.jpg`: Marlowe Street's block, and the finish in the app.
- `shots/friday-keepup/merge-check/`: merged vs unmerged pieces, the same picture.

## Checks

- `node systems/test.mjs`: all 37 passed.
- `node routes/road-story.test.cjs --drive`: 0 fail lines.
- `racekit/check.cjs`: `0 true 51.2499…`, `1 true 46.99…`, `2 false 59.67…`.
- The Keep Up pilot drives to 8900 and the race ends (every WebKit run above).

## Tools

- `docs/polish/tools/friday-keepup/drive.mjs`: Chrome real-time pilot drive, per-stretch frame times, shots.
- `docs/polish/tools/friday-keepup/webkit-drive.sh`: the same in T13.app, with a shot every 16 s.
- `docs/polish/tools/friday-keepup/bench.mjs`: synchronous take() at road places. `COUNT=1` gives calls, triangles and JS ms; `PROF=1` gives a CPU profile.
