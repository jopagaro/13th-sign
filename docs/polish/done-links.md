# w3-links: do the roads link up? (23 Dec 2026)

Every hand-over of the weekend, in story order, and every junction where one page's road meets another's. Checked in numbers (the campus frame, `map3d/data`, page metres) and in pictures: the last frame of one page and the first of the next, and each junction from both roads. Shots: `docs/polish/shots/links/`. Contact sheets, one per hand-over: `docs/polish/links/NN-*.jpg` (built by `docs/polish/tools/links/sheets.sh`).

**OK** = joins, matches, faces the right way. **Minor** = joins, with a visible difference a player may notice. **Broken** = a road or place that doesn't join, or faces the wrong way.

## 1. The table

| # | Hand-over / junction | Sheet | Result | Notes |
|---|---|---|---|---|
| 1 | School (Fri) → Keep Up: Lodge Gate, lane gates (KU 0, 392) | 01 | OK | Same Lodge Gate builder; lane gates open inward. Night, dry, 10:55 carries. |
| 2 | Keep Up last 400 m → Altair One kerb (KU 8900) | 02 | **Fixed** (was broken) | Keep Up built a floodlit Ascension Bridge tower at KU 9500, *ahead* of Altair (SSW); the real bridge is 2 km behind (NNE). Altair Street drew a second suspension bridge across the end of Marlowe Street. Both removed; the container quay's cranes stand there instead. Wet street, cars at the kerb, 11:20 carry over. |
| 3 | Altair One leaving → Aries → the drive to Siberia → Siberia's door | 03 | Minor | Checked after w3-city's re-route (late round). Aries starts at Keep Up's real Altair (KU 8900, the blue ALTAIR front, the HOTEL across), Aria's car red at the kerb; runs the quay, under the bridge, out to the Long Pier finish (4491); the drive starts in the same pier shed (s = Aries' s − 4976), past the drawbridge (gates down, 3735) to Kessler Street, parking across from Siberia's door (4490, its sign and the bikes there); Siberia opens at Level B2, 1:00 AM. Times 11:57 PM → 12:10 → 12:40 → 1:00 carry. Both pages load with no error (the Aries `CL` clash is gone). **Weather fixed** (third round): the drive now starts as wet as Aries ends, under the same heavy cloud, and dries and clears to the moon by Siberia's door (sheet 03b). Gemini at 2:00 and Going Home at 3:16 then read the same: damp streets, a clear sky with the moon. Scorpio is Saturday night, not this one. Altair One's leaving street: see §6. |
| 4 | Siberia → Gemini → Siberia | 04 | OK | |
| 5 | Siberia → Going Home: Kessler Street → join with Keep Up's road (GH s 520 = KU 6740) | 05 | **Fixed → minor** | The road's own surface stopped in a hard straight line at KROAD's cut. A zebra and a stop bar now sit on the line, so it reads as a crossing. Map-level, minor: Kessler Street is 520 m on Going Home, while Scorpio puts Siberia ~1.75 km from KU 6740. |
| 6 | Going Home → Ascension Head → lane → school service entrance | 06 | OK | 3:16 AM carries. |
| 7 | School (Sat) → Regents, Front Gates fork (s 735) | 07 | OK | The School Hill stub exists (probed: 18.7 m off the road by s 799). It's easy to miss from the chase camera. |
| 8 | Regents end → Crab Pot → Cancer coast road, under the bridge (Cancer −2250; Keep Up `tunCoastRoad`) | 08 | OK | The bridge seen ahead to the SW across the water; the truss passes overhead, as Keep Up draws it from above. |
| 9 | Cancer race, Solarium | 09 | OK* | *The on-foot error ("reading 'map'", qblink) was fixed by w3-coast in racekit/rider.js. Not re-shot by me. |
| 10 | Taurus: road start on the gold hills → vineyard gate → cake | 10 | OK | |
| 11 | Sagittarius: Highway 1 junction (s 2390), fork and gates (9200–9440) → Black Tie card | 11 | Minor | The Y junction exists. At s 7250 the ground clips over the right road edge (w3-valley). The gate piers are dark against the sun. 5:16 sun → 6:30 dusk card: the known C3 light jump. |
| 12 | Libra: Lodge Gate → Bridge Plaza (KU 6215) → Beaumont → steps → race | 12 | Minor | Bridge Plaza's gantry matches Keep Up. The far end of Beaumont Street is near-black. |
| 13 | Scorpio: Orpheus quay → race → City Hall | 13 | **Fixed → minor** | Joins. The Orpheus step's "undefined is not iterable" at cross/carry is fixed (racekit/rider.js: the jaw turn needs a jaw joint; see §2). The rest of the row's minor note stands. |
| 14 | Leo: plaza → race → Ascension Head island (KU 4807) | 14 | Minor | The island is built only on Leo (`leo/places.js buildIsland`). Keep Up, Libra, Going Home and Virgo show a plain lay-by at the same metre. Leo-after shows "reading '0' at at/surface" (passed to the lead). |
| 15 | Leo after (23:58, Altair) → Virgo kerb (1:00) | 15 | **Fixed** (was broken) | Re-routed with the lead's approval: Virgo now starts on Keep Up's road at the real Altair (KU 8908, across from the door at 8904), so its Marlowe Street *is* Keep Up's downtown: same fronts, lamps, meters, the blue ALTAIR, MERIDIAN EXCHANGE next door, the HOTEL across. Leo leaves the cars at Altair's own kerb; at 1:00 the Porsche is on the kerb across, facing home (the valet turned it). Leo-after also no longer stops on its first frame (§2). |
| 16 | Virgo → car park → Sat home | 16 | OK | |
| 17 | School car park (Sun) → Aquarius garage → race → Ellery Cove → Rivalry terms | 17 | OK | On Keep Up there is no Boatyards-lane turn-off near tunnel 1 (KU 3300–3600): minor, see 23. |
| 18 | Hale Farm junction (Aquarius J 5800 ↔ Regents/Rivalry s 3000) | 18 | **Broken** | Neither road is drawn on the other's page: Aquarius merges into a road that isn't there, and Regents/Rivalry pass a junction with no side road. Requested from w3-coast (a stub and a fingerpost each way). **Update:** w3-coast has since drawn each road as a stub on the other page (CK.HALE, fingerposts; their entry in CROSS-EDITS.md). I haven't re-shot it. |
| 19 | Rivalry end at the Front Gates → Capricorn gate, fork (M.fork) and lane | 19 | OK | The same gates, piers and bend on both. |
| 20 | Capricorn end (Ascension Head, 6681–7201) → Elysium (8 PM) | 20 | Minor | Capricorn's Ascension Head and bridge are its own: open oak hills, not Keep Up's rock headland and tunnel-2 portal, and the main road doesn't visibly join. The dusk sky becomes night at Elysium. Requested from w3-mountain. **Now w3-head's** (the shared Ascension Head piece). |
| 21 | Elysium stairs → observatory road (Ascension Head 2420, old state road 2522, upper gate 4019) → observatory | 21 | Minor | It joins, and Elysium's front matches. Its Ascension Head and bridge are its own, in fog. Same request as 20. **Now w3-head's** (the shared Ascension Head piece). |
| 22 | Pisces: dome gate → down the mountain → redwood lane → the opening's gates | 22 | **Broken** (look) | Start and end join. From s ~560 the legs are the *old* Going Home build (`going-home/landmarks.js`): the old bridge, a toll plaza and plain tunnels, unlike every other drive over the same road. Requested from w3-mountain (drive KROAD as Going Home does). **Now w3-head's** (the shared Ascension Head piece). |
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
- **Virgo re-route** (approved by the lead; `routes/virgo/world.js`, `street.js`, `story.js`, `people.js`, README): Virgo starts on Keep Up's road at the real Altair. `KROAD.KX.j=9500` is set in Virgo's world.js (no kroad-src edit; coordination note to w3-head in CROSS-EDITS), s = 8908 − Keep Up's metre, and Virgo's line runs 2.16 m right of Keep Up's by Altair so the kerb scene keeps its numbers. street.js keeps only what is tonight's (the door leaf that opens, the kerb cars, the kerb light); its own Marlowe blocks, T-junction and Altair front are gone. Vera's ride-in, Alex, the door shot and the quartet camera are on the new side; Vera's pace table and the radio lines are moved onto the new metres (`RERT`). The zebra I'd added at Virgo's old s 520 join went with the old join. Sheet 15.
- **Leo-after's crash** ("reading '0' at at/surface"): `routes/leo/story.js` `parkStep`, one guard line. leo-after opens with everyone already in their slot; the park manoeuvre from a point to the same point had no length, `CARPATH.step` returned NaN for s and x, and fx.js's new grid-blip line called `surface(NaN)`. Now a car already in its place is just parked. (CARPATH itself still gives NaN for a zero-length leg: the owner may want a guard there too.)
- **Scorpio Orpheus's crash** ("undefined is not iterable" at cross/carry): `racekit/rider.js` `face()`, one condition. People with a nape but no jaw joint were being given a jaw turn when they talked, and `carry(h,undefined)` threw. The jaw turn now needs a jaw joint. Leo and Scorpio repacked; both steps load with no error. Every page packs rider.js and takes the guard on its next pack.
- **Pilot harness** (`docs/polish/tools/night/virgo-pilot.cjs`, the node-VM pilots behind `tools/cars-fx/pilots.sh`): this wave's new engine globals broke it on Taurus (`COVER`), Aquarius (`top`, after `COVER`), Leo (`paintFinish`) and Libra (`texture`). The pure ones (COVER, paintFinish with RIMS) are lifted from engine.js, and the rest are stubbed as global properties, so a page's own declaration still wins (Libra wraps `texture`): `texture`, `decode`, `kitCars`, `pose`, `top`, a no-op `gl`, and kit parts with empty shapes. Any further missing name is stubbed automatically and the page reloaded, and the stubbed names are printed (Leo: `meshVao`; Libra: `mapHUD`). A synchronous setupRoute that calls hooks() itself (Taurus, Libra) isn't hooked a second time, which had made raceStep call itself. An async setupRoute's later failure is logged instead of killing the run. A missing rival at the end prints "(no rival left)". The pages weren't changed.
- All of these are logged in `docs/polish/CROSS-EDITS.md` (w3-links) and `docs/motion/CROSS-EDITS.md`. Every `motion-` line was kept. `routes/shared/gates.js` was not changed.

## 3. What I requested, and whether it got done

| To | What | Done? |
|---|---|---|
| w3-mountain | Pisces legs 5–6 on KROAD (no toll); Capricorn's and the observatory road's Ascension Head and bridge through KROAD.placePart/buildPart/drawPart, with the main road joining at the roundabout | The lead forwarded it; now w3-head's |
| w3-coast | Hale Farm stubs both ways; confirm the Cancer error is fixed | Done: the Cancer error is fixed (their rider.js entry), and the Hale Farm stubs are drawn on both roads (CK.HALE). Not re-shot by me |
| lead | Virgo's start on Keep Up's Altair (KU 8900); the Leo-after and Scorpio Orpheus errors | Done: approved, and I did all three myself (§2) |
| w3-mountain / school | Boatyards and old state road turn-offs on Keep Up | Open (minor) |
| w3-city | Aries and the drive to Siberia: check after the re-route; the Aries `CL` name clash (r-drive's note) | Re-routed, and checked by me (row 3: minor). Aries loads with no error |
| w3-head | Rows 20–22 (the Ascension Head and bridge on Capricorn, the observatory road, Pisces and the Long Way Home) are now w3-head's. Please keep `KROAD.KX.j` read at build/place time, and `cars[].ku` (Virgo relies on both) | Handed over |
| w3-city (minor) | Aries (wet, heavy cloud) → the drive 30 minutes later (dry, clear moon): ease the change, or let the rain stop on screen | Open |
| school agent (report only) | `sun-car-park` first frame shows the quad, not the car park | Reported |

## 4. Tests (second hand-back)

- `node systems/test.mjs`: all 37 passed.
- `node routes/road-story.test.cjs`: passed. `--drive`: passed (Gemini 4040 m, race-home 7276 m, won and lost).
- In story mode, with no error: leo-after, scorpio-orpheus, virgo-kerb, Aries and the drive to Siberia (`docs/polish/tools/links/errs.mjs`).

**Virgo's new baseline.** r-feel saw the pilot go from 144.82 s to 181.01 s. That's the re-route: the road from the real Altair is 8918 m, not 7270, and the extra 1648 m are Keep Up's downtown (Marlowe, Union and Meridian Streets and the ramp), about 36 s at race pace. The race is as fair as before. Vera's pace table was moved onto the new metres and lowered ×.94 downtown, so the margins match the old road (old in brackets):

| Pilot | Result | Time | Margin | Vera ahead |
|---|---|---|---|---|
| 1.05 bold | wins (wins) | 181.01 s | 6.5 m (4.0) | 84% |
| 1.12 clean | wins (wins) | 181.47 s | 2.0 m (1.6) | 87% |
| 1.2 careful | loses (loses) | 181.75 s | 2.7 m (0.4) | 99% |
| 1.2, no boost | loses (loses) | 181.75 s | 43.7 m (35.9) | 99% |

The radio lines are on the new road: "There's nobody on it" on Ascension Bridge (3684), "You always brake here" at Widow Creek (7028), and "Lights off. Briggs walks the gate" at the Academy, 290 m from the Lodge Gate (8627). One effect of the extra downtown: the first line now comes about 3.7 km in, against 2 km before. The near, pass and back lines still play from 300 m. If the writer wants a line downtown, that's a writing change.

**Every pilot** (`docs/polish/tools/night/virgo-pilot.cjs <folder>`, node VM, all 14 pages run again; margin in m, + = the pilot is behind):

| Page | 1.05 | 1.12 | 1.2 | 1.2 no boost | Stubbed |
|---|---|---|---|---|---|
| Aquarius | wins 29.8, 84.6 s | wins 36.1, 83.6 s | wins 39.8 | loses +7.2 | |
| Aries | wins 3.1, 89.6 s | same | same | same | |
| Cancer | wins 3.1, 91.7 s | wins 2.6 | loses +0.2 | loses +0.2 | audio |
| Capricorn | wins 32.0, 152.3 s | wins 13.1 | wins 10.7 | wins 10.7 | |
| Keep Up | wins 87.1, 203.3 s | same | same | same | |
| Leo | wins 29.6, 163.2 s | wins 27.6 | wins 24.6 | wins 24.6 | meshVao |
| Libra | drive only (no rival in this run), 294.1 s | same | same | same | mapHUD |
| Pisces | wins 11.7, 368.4 s | wins 5.8 | loses +1.9 | loses +1.9 | mist, lightFX |
| Regents | wins 2.5, 104.1 s | wins 2.1 | wins 1.4 | wins 1.4 | |
| Rivalry | loses +6.6, 104.1 s | loses +4.6 | wins 24.3 | wins 24.3 | |
| Sagittarius | wins 18.3, 190.4 s | wins 11.4 | loses +2.1 | loses +2.1 | |
| Scorpio | wins 4.1, 98.5 s | wins 1.9 | wins 5.9 | loses +50.9 | |
| Taurus | wins 40.0, 58.1 s | wins 33.7 | wins 12.8 | wins 12.8 | |
| Virgo | wins 6.5, 181.0 s | wins 2.0 | loses +2.7 | loses +43.7 | |

How the harness was fixed is in §2.

**Libra, measured on its race** (lead's request). The harness now runs `LIBRA10.sim` with `pilot-race.js` on both ways at the fork. Her way is the other one each time; the margin is the page's own `r.delta`, in seconds:

| Pilot | Hill | Harbor |
|---|---|---|
| 1.06 clean | wins by 10.0 s | wins by 16.0 s |
| 1.12 | wins by 9.8 s | wins by 15.8 s |
| 1.2 | wins by 9.4 s | wins by 15.5 s |
| 1.2, no boost | wins by 8.7 s | wins by 14.1 s |
| 1.2, no boost, lifting (the README's sloppy driver) | **loses** by 1.5 s | **wins** by 3.7 s |

This is easier than the README says ("clean wins narrowly on either way; sloppy loses"). Every pilot wins by 9–16 s, and the sloppy driver still wins on the harbor. One doubt about the measure: r.delta is the gap at the line divided by speed, and the two cars are on different lines after the fork. So it's worth confirming in the browser (the page's own `?test` run) before re-tuning `LIBRA10.K10` (Bianca's pace on each way). That's for Libra's owner; I haven't changed it.

**Why some pilots give the same result, or the wrong order** (report only; nothing changed):
- **Aries and Keep Up give identical results for every pilot.** The main cause is in the test driver: `routes/aries/pilot.js` and `routes/keep-up/pilot.js` are `pilot(S)`. They take no skill margin and no options, so 1.05, 1.12, 1.2 and "no boost" are all the same driver. Keep Up's pilot also holds back behind Vera on purpose until the last 900 m (`keep`). Underneath that, both races are duels (racekit `duelPace`). Up to `DUEL.free` (Aries 3350 of 4491, Keep Up 6500 of about 8900) the rival follows a fixed script of gaps to the player (`DUEL.script`, [metre, metres ahead]) at the player's own recent pace. Only after `free` does she ride at `pace`, part of the way towards the player's form (`mercy`, `chase`). So most of each race is a fixed-gap script relative to the player, which is rubber-banding by design, and only the last 1.1 km (Aries) or 2.4 km (Keep Up) is a real race. To see skill on the table, the two pilots need the `vtab(m)` driver Virgo, Rivalry and Capricorn use. That's a test change; the race itself only changes if you want it to.
- **Rivalry rewards careful over bold.** The pass points show why: bold (1.05) gets by Tripp at 481 m, he's back past at 1913, by again at 2683, back at 3212, and Tripp wins by 6.6 m. Careful (1.2) sits behind until 2860 and gets by for good at 3952, winning by 24 m. In `routes/rivalry/story.js` `drive()`, Tripp's pace gets `+CATCH` (0.03) as soon as the player is more than 40 m ahead, and keeps a quarter of the kit's pull towards the player (`HOLD` .25; racekit up to 5 m/s more when the player is ahead). He also moves across in front of whoever closes on him from 7–40 m back (`r.block`). So leading early sets off the catch-up for 3.5 km, while a late pass leaves him no road to use it. Rubber-banding plus blocking, not a fixed-time script. Possible fixes, your call: switch `CATCH` off in the last third, or hold it back while Tripp is being shown up close.

## 5. Side effects to know

- At 14:57 I ran `node map3d/tools/trace.cjs` once. It re-traced all 18 pages into `map3d/data/<page>.json` from the code as it stood then, with 0 errors. I didn't run `frames.py` or `build.py`. `frames.py` and `city.py` still use the old Going Home anchors (M.lodge 5880, 1090/2380).
- Scripts: `docs/polish/tools/links/`:
  - `shoot.mjs`: story-mode shots with an rcam hook.
  - `rshoot.mjs`: `?test` road shots.
  - `ashoot.mjs`: Altair Street's `demo.shot`.
  - `jobs.py`, `jobs-*.json`, `rjobs.sh`: the shot lists.
  - `build.sh`: repacks and syntax-checks pages.
  - `sheet.py`, `sheets.sh`: the contact sheets.
  - `errs.mjs`: loads a page in story mode and prints its console errors with full stacks (`EVAL=` to read state).
  - `jobs-virgo2.json`, `jobs-city2.json`: the re-routed Virgo, Aries' end and the drive's door.
- Sheets redone this round: `docs/polish/links/15-sat-leo-to-virgo.jpg` (Leo-after → the re-routed Virgo) and `docs/polish/links/03-fri-altair-leaving.jpg` (Altair One → Aries → the drive → Siberia).
- At about 17:20 I ran `pkill -f virgo-pilot.cjs` to stop my own superseded pilot run. It would also have stopped anyone else's run of that harness at that moment (logged in CROSS-EDITS).


## 6. Third round (the lead's five items)

1. **Weather, Friday night: done.** The drive to Siberia (`routes/altair-to-siberia/world.js`, mine now) leaves the pier shed on a soaked street under Aries' own sky: heavy cloud, the moon dimmed behind it. The cloud breaks over the Old Quarter, the street dries, and by Warehouse Row it's the moon in a clearing sky over a damp road. That's how Gemini at 2:00 and Going Home at 3:16 already look, so the night reads the same from Aries to bed. Sheet: `links/03b-fri-weather-aries-to-home.jpg` (Aries' finish; the drive at 60, 700, 1500, 2400, 3900 and the door; Gemini's grid; Going Home's start). Scorpio is Saturday night and stays as it is. Tests: road-story `--drive` runs the drive end to end (4484 m, no hits).
2. **Altair One's leaving street: not changed, and it's closer than I said.** Keep Up's Altair block (`routes/keep-up/city.js` ctyAltair) is a port of Altair Street. It has the same buildings and words (ORIEL & VANE, the black ALTAIR house with its cobalt line, HOTEL CASSIAN over the way, GALERIE NOCTURNE, MARLOWE EXCHANGE, PORT AURELIA SAVINGS) and the same kerb cars, "change one, change the other". So leaving Altair One already shows the block you arrive at. What still differs is the street's width and what lies beyond it. Altair Street's kerbs are at ±5.5 m with fronts at +10.5/−9.5, and the block ends at Front Street and the quay. Keep Up's kerbs are at ±9.1 m (two lanes and a parking lane each way), fronts at ±13.5, and its downtown carries on. Altair Street is a separate engine (its own street.js, not racekit), so it can't simply load Keep Up's city as Virgo now does. Widening it moves every building, the kerb, the cars, the door and the walk, and with them Altair One's door, getting-out script and walk checks (`altair-one/adapt.py`, `stage.js`, `walk-check.js`). That's a rebuild of the Altair One exterior, not a link fix. Your call: give it to the Altair One owner, or ask me for it as its own task.
3. **Keep Up turn-offs: one built and taken out; one is w3-head's.**
   - *Boatyards lane.* I built it on the map's point: the lane leaving Keep Up on the left at KU 3584, just before tunnel 1, towards the start of Aquarius' drive-in (campus (177, −2730), 62 m from KU 3680, which is *inside* the bore). It had a bell-mouth, give-way line, edge lines, and a white three-armed fingerpost: BOATYARDS / PORT AURELIA / REDWOOD. Shot (`shots/links/kuB-*`), it doesn't work. Both sides of the road there rise 9–10 m within 20 m (measured: ground minus road at ±20 m is +10.0 left and +8.9 right at 3584). The lane ran into the portal's concrete wing wall, and Aquarius' road starts at sea level beside the bore. So I took it out; Keep Up is byte for byte as before. A believable junction needs a decision. One option is the bottom of the cutting near KU 3200, where the ground is within about 3 m of the road out to 40 m on the left, with Aquarius' drive-in start moved up to meet it (w3-coast's page; the garage itself doesn't move). The other is to leave the lane off Keep Up and keep Garage Day's "down the pass, a lane to the boatyards" as Aquarius' own drive-in. I didn't run gen.py or repack Going Home, Virgo or Aries, because nothing in Keep Up changed in the end.
   - *Old state road.* w3-head has built it as part of the shared Ascension Head piece (kroad `HEAD.arm`: bell-mouth, cutting, 1911 portal) for Capricorn, the Pisces road, the Long Way Home and Leo. I've asked w3-head (CROSS-EDITS) to show the same arm on Keep Up itself, Going Home and Virgo, so the turn-off is the very one the observatory road leaves by.
4. **Balance: report in §4** ("Why some pilots give the same result"). Aries and Keep Up: their test drivers take no skill margin, and both races are fixed-gap duel scripts up to `DUEL.free`. Rivalry: Tripp's catch-up (`CATCH`) and blocking punish an early lead.
5. **Libra: done.** The harness now measures `LIBRA10.sim` on both ways (§4). It comes out easier than its README: clean wins by 10–16 s, and the sloppy driver still wins on the harbor. Worth confirming in the browser before Bianca's pace (`LIBRA10.K10`) is re-tuned.

Repacked this round, with the tracked names: The-13th-Sign-Altair-to-Siberia.html, and The-13th-Sign-Keep-Up.html (twice; it's back to its starting content). `node systems/test.mjs` 37/37; road-story and `--drive` pass.


## 7. Fourth round (the lead's decisions)

**The pilot harness didn't run the race clock** (`clock` stayed 0). Every page whose rival logic waits for `clock>=21` ran without it in node. For Rivalry that meant no `drive()`: no Tripp pace, catch-up, blocking or hedge. So my Rivalry note in §4 ("careful beats bold") was wrong; it was the harness, not the race. With the clock running (fixed, harness only):

| Page | 1.05 bold | 1.12 | 1.2 careful | 1.2 no boost | sloppy (1.2, no boost, lifting) |
|---|---|---|---|---|---|
| Aquarius | W 29.8 | W 36.1 | W 39.8 | L +7.2 | L +7.2* |
| Aries | W 3.1 | same | same | same | same (pilot takes no margin) |
| Cancer | W 3.1 | W 2.6 | L +0.2 | L +0.2 | L +0.2* |
| Capricorn | W 32.0 | W 13.1 | W 10.7 | W 10.7 | W 10.7* |
| Keep Up | W 87.1 | same | same | same | same (pilot takes no margin) |
| Leo | W 29.6 | W 27.6 | W 24.6 | W 24.6 | W 24.6* |
| Pisces | W 13.3 | W 6.9 | L +0.9 | L +0.9 | L +0.9* |
| Regents | W 2.5 | W 2.1 | W 1.4 | W 1.4 | W 1.4* |
| **Rivalry** | **W 52.7** | **W 18.4** | **W 9.1** | **W 9.1** | **L (7.5 s behind)** |
| Sagittarius | W 18.3 | W 11.4 | L +2.1 | L +2.1 | L +2.1* |
| Scorpio | W 4.1 | W 1.9 | W 5.9 | L +50.9 | L +50.9* |
| Taurus | W 40.0 | W 33.7 | W 12.8 | W 12.8 | W 12.8* |
| Virgo | W 6.5 | W 2.0 | L +2.7 | L +43.7 | L +43.7* |

(m ahead or behind at the finish. *Only Rivalry's and Libra's pilots know `lift`; elsewhere this column is the same as no boost.)

- **Rivalry: no change needed, none made.** Run properly, it already meets your targets: bold-clean wins by 52.7 m, careful by 9.1 m, sloppy loses. I tried what you described (catch-up only past 80 m and fading, a third of the pull, one committed block). Careful then **lost** by 4.4 m, because Tripp's pull towards a player who is behind is what lets a careful driver hang on. So I put story.js back exactly as it was. Rivalry's pilot.js (test only) gained `o.nob`/`o.lift` for the sloppy run. Nothing to repack.
- **Libra, in the browser** (the real page in headless Chrome: `LIBRA10.sim` with `pilot-race.js`, both ways). It's much closer than node said; the node stubs made it look easy:

| Pilot | Hill | Harbor |
|---|---|---|
| 1.06 | W 1.08 s | W 2.54 s |
| 1.12 | **L 1.16 s** | W 1.94 s |
| 1.2 | W 0.64 s | W 1.07 s |
| 1.2 no boost | W 0.31 s | W 0.53 s |
| sloppy (no boost, lifting) | L 7.64 s | L 2.46 s |

  Sloppy loses both ways, so I didn't touch `K10.harbor`. But clean only wins by 0.3–2.5 s, not "comfortably", and 1.12 loses on the hill. If you want clean wins to be comfortable, ease Bianca a little (`K10.hill` .70 → about .66). That's your call, or Libra's owner's. The browser numbers are the ones to trust; the node Libra rows in §4 overstate the margins.

**Libra, eased (the lead's call).** `K10.hill` did nothing for the hill race. When you take the hill, Bianca takes the harbor, so the knob is `K10.harbor`. I swept it in the real page (.93, .91, .89, .87) and set it from .95 to **.91** in routes/libra/steps.js. Repacked to The-13th-Sign-Libra.html and re-checked in the browser (0 errors, 0 wall hits):

| Pilot | Hill | Harbor |
|---|---|---|
| 1.06 | W 1.90 s | W 2.55 s |
| 1.12 | **W 1.77 s** (was L 1.16) | W 1.97 s |
| 1.2 | W 1.62 s | W 1.09 s |
| 1.2 no boost | W 1.42 s (was 0.31) | W 0.56 s |
| sloppy (no boost, lifting) | **L 4.39 s** | **L 2.45 s** |

The harbor-way column is unchanged (Bianca's hill pace wasn't touched). Tests: systems/test.mjs 37/37; road-story and --drive pass.
