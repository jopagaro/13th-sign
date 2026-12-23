# w3-links: do the roads link up? (23 Dec 2026)

Every hand-over of the weekend, in story order, and every junction where one page's road meets another's. Checked in numbers (the campus frame, `map3d/data`, page metres) and in pictures: the last frame of one page and the first of the next, and each junction from both roads. Shots: `docs/polish/shots/links/`. Contact sheets, one per hand-over: `docs/polish/links/NN-*.jpg` (built by `docs/polish/tools/links/sheets.sh`).

**OK** = joins, matches, faces the right way. **Minor** = joins, with a visible difference a player may notice. **Broken** = a road or place that doesn't join, or faces the wrong way.

## 1. The table

| # | Hand-over / junction | Sheet | Result | Notes |
|---|---|---|---|---|
| 1 | School (Fri) → Keep Up: Lodge Gate, lane gates (KU 0, 392) | 01 | OK | Same Lodge Gate builder; lane gates open inward. Night, dry, 10:55 carries. |
| 2 | Keep Up last 400 m → Altair One kerb (KU 8900) | 02 | **Fixed** (was broken) | Keep Up built a floodlit Ascension Bridge tower at KU 9500, *ahead* of Altair (SSW); the real bridge is 2 km behind (NNE). Altair Street drew a second suspension bridge across the end of Marlowe Street. Both removed; the container quay's cranes stand there instead. Wet street, cars at the kerb, 11:20 carry over. |
| 3 | Altair One leaving → Aries → the drive to Siberia → Siberia's door | 03 | **Not checked** | w3-city's re-route; no w3-city report in CROSS-EDITS.md yet, and Aries's repacked page currently doesn't run (engine.js `CL` vs aries/world.js `const CL=60`, logged by r-drive). Shots ready: `tools/links/jobs-city.json`. |
| 4 | Siberia → Gemini → Siberia | 04 | OK | |
| 5 | Siberia → Going Home: Kessler Street → join with Keep Up's road (GH s 520 = KU 6740) | 05 | **Fixed → minor** | The road's own surface stopped in a hard straight line at KROAD's cut. A zebra and a stop bar now sit on the line, so it reads as a crossing. Map-level, minor: Kessler Street is 520 m on Going Home, while Scorpio puts Siberia ~1.75 km from KU 6740. |
| 6 | Going Home → Ascension Head → lane → school service entrance | 06 | OK | 3:16 AM carries. |
| 7 | School (Sat) → Regents, Front Gates fork (s 735) | 07 | OK | The School Hill stub exists (probed: 18.7 m off the road by s 799). It's easy to miss from the chase camera. |
| 8 | Regents end → Crab Pot → Cancer coast road, under the bridge (Cancer −2250; Keep Up `tunCoastRoad`) | 08 | OK | The bridge seen ahead to the SW across the water; the truss passes overhead, as Keep Up draws it from above. |
| 9 | Cancer race, Solarium | 09 | OK* | *The on-foot error ("reading 'map'", qblink) was fixed by w3-coast in racekit/rider.js. Not re-shot by me. |
| 10 | Taurus: road start on the gold hills → vineyard gate → cake | 10 | OK | |
| 11 | Sagittarius: Highway 1 junction (s 2390), fork and gates (9200–9440) → Black Tie card | 11 | Minor | The Y junction exists. At s 7250 the ground clips over the right road edge (w3-valley). The gate piers are dark against the sun. 5:16 sun → 6:30 dusk card: the known C3 light jump. |
| 12 | Libra: Lodge Gate → Bridge Plaza (KU 6215) → Beaumont → steps → race | 12 | Minor | Bridge Plaza's gantry matches Keep Up. The far end of Beaumont Street is near-black. |
| 13 | Scorpio: Orpheus quay → race → City Hall | 13 | Minor | Joins. The Orpheus step shows "undefined is not iterable" at cross/carry (reference page: passed to the lead). |
| 14 | Leo: plaza → race → Ascension Head island (KU 4807) | 14 | Minor | The island is built only on Leo (`leo/places.js buildIsland`). Keep Up, Libra, Going Home and Virgo show a plain lay-by at the same metre. Leo-after shows "reading '0' at at/surface" (passed to the lead). |
| 15 | Leo after (23:58, Altair) → Virgo kerb (1:00) | 15 | **Broken** | Virgo's Marlowe Street is its own 520 m build (dark slabs, light bars, lit blank panels), not Keep Up's wet brick downtown that Leo and Altair One show. It also joins Keep Up at KU 6740, while the real Altair is KU 8900, 2.1 km further on. A whole re-route: passed to the lead. |
| 16 | Virgo → car park → Sat home | 16 | OK | |
| 17 | School car park (Sun) → Aquarius garage → race → Ellery Cove → Rivalry terms | 17 | OK | On Keep Up there is no Boatyards-lane turn-off near tunnel 1 (KU 3300–3600): minor, see 23. |
| 18 | Hale Farm junction (Aquarius J 5800 ↔ Regents/Rivalry s 3000) | 18 | **Broken** | Neither road is drawn on the other's page: Aquarius merges into a road that isn't there, and Regents/Rivalry pass a junction with no side road. Requested from w3-coast (a stub and a fingerpost each way). |
| 19 | Rivalry end at the Front Gates → Capricorn gate, fork (M.fork) and lane | 19 | OK | The same gates, piers and bend on both. |
| 20 | Capricorn end (Ascension Head, 6681–7201) → Elysium (8 PM) | 20 | Minor | Capricorn's Ascension Head and bridge are its own: open oak hills, not Keep Up's rock headland and tunnel-2 portal, and the main road doesn't visibly join. The dusk sky becomes night at Elysium. Requested from w3-mountain. |
| 21 | Elysium stairs → observatory road (Ascension Head 2420, old state road 2522, upper gate 4019) → observatory | 21 | Minor | It joins, and Elysium's front matches. Its Ascension Head and bridge are its own, in fog. Same request as 20. |
| 22 | Pisces: dome gate → down the mountain → redwood lane → the opening's gates | 22 | **Broken** (look) | Start and end join. From s ~560 the legs are the *old* Going Home build (`going-home/landmarks.js`): the old bridge, a toll plaza and plain tunnels, unlike every other drive over the same road. Requested from w3-mountain (drive KROAD as Going Home does). |
| 23 | Keep Up junctions: tunnel 1 (Boatyards lane), Ascension Head (old state road), Bridge Plaza, the GH join (6740) | 23 | Minor | Bridge Plaza OK. Keep Up's street is continuous at 6740. There are no visible turn-offs for the Boatyards lane or the old state road; they exist only on their own pages. Requested. |

The junctions named in the brief, where they are:
- Front Gates fork: 7, 19
- Lodge Gate lane: 1, 6
- Ascension Head roundabout: 14, 20, 21, 23
- Bridge Plaza: 12
- Lantern Foot / old state road turn-off: 21, 23
- Highway 1: 11
- Ellery Cove: 17
- Boatyards lane: 17, 23
- Siberia's door: 3, 4
- Altair kerb: 2, 15
- Orpheus quay: 13

## 2. What I fixed

- **`routes/keep-up/city.js`** (last 400 m, ctyAltair's far end): the Ascension Bridge tower at KU 9500 became the container quay. Three ship-to-shore cranes with booms over the water, floodlit, with red lamps on top, and stacked containers and yard masts. The footprint is the same, so collisions are unchanged. Repacked Keep Up, Libra, Leo, Scorpio (its `kcity-src/gen.py` first), `going-home/kroad-src/gen.py`, Going Home, Virgo and Aries. Before and after: `ku-s8950-past-altair` / `kuA-s8950-past-altair`.
- **`altair-street/street.js`** (the waterfront past the cross street): the suspension bridge across the end of Marlowe Street was removed; the water is the inner harbour, with the same quay and cranes. Rebuilt Altair Street and Altair One. After: `alt-*.jpg`.
- **`routes/going-home/world.js`, `routes/virgo/world.js`** (road shader, at the join): a zebra (s 511–516) and a stop bar (s 509.4) at s 520.
- All of these are logged in `docs/polish/CROSS-EDITS.md` (w3-links) and `docs/motion/CROSS-EDITS.md`. No `motion-` lines touched. `routes/shared/gates.js` was not changed.

## 3. What I requested, and whether it got done

| To | What | Done? |
|---|---|---|
| w3-mountain | Pisces legs 5–6 on KROAD (no toll); Capricorn's and the observatory road's Ascension Head and bridge through KROAD.placePart/buildPart/drawPart, with the main road joining at the roundabout | Not yet at hand-back |
| w3-coast | Hale Farm stubs both ways; confirm the Cancer error is fixed | The Cancer error is fixed (their rider.js entry); the stubs are not yet done at hand-back |
| lead | Virgo's start on Keep Up's Altair (KU 8900); the Leo-after and Scorpio Orpheus errors | Open |
| w3-mountain / school | Boatyards and old state road turn-offs on Keep Up | Open (minor) |
| w3-city | Aries and the drive to Siberia: check after the re-route; the Aries `CL` name clash (r-drive's note) | Open: no w3-city entry yet |
| school agent (report only) | `sun-car-park` first frame shows the quad, not the car park | Reported |

## 4. Tests

- `node systems/test.mjs`: all 36 passed.
- `node routes/road-story.test.cjs`: passed. `--drive`: Gemini 4040 m and race-home 7276 m driven won and lost, with no failures.
- Going Home and Virgo were driven through the join in story mode after the fix: `ghdrive-*`, `vidrive-*`.
- Built pages are syntax-checked, except Aries (the `CL` clash; not mine).

## 5. Side effects to know

- At 14:57 I ran `node map3d/tools/trace.cjs` once. It re-traced all 18 pages into `map3d/data/<page>.json` from the code as it stood then, with 0 errors. I didn't run `frames.py` or `build.py`. `frames.py` and `city.py` still use the old Going Home anchors (M.lodge 5880, 1090/2380).
- Scripts: `docs/polish/tools/links/`:
  - `shoot.mjs`: story-mode shots with an rcam hook.
  - `rshoot.mjs`: `?test` road shots.
  - `ashoot.mjs`: Altair Street's `demo.shot`.
  - `jobs.py`, `jobs-*.json`, `rjobs.sh`: the shot lists.
  - `build.sh`: repacks and syntax-checks pages.
  - `sheet.py`, `sheets.sh`: the contact sheets.
