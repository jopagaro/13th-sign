# fix-libra: done

Bianca's street, 13 Beaumont Street, is now across Ascension Bridge in **Harbour Heights**, the city's hill of painted Victorian row houses above the ferry hall. The old Beaumont quarter on the bridge's north headland is gone, and that headland is now **Ascension Head**.

## What changed

- **The district is shared.** `routes/shared/heights-line.js` gives the road's line, starting at Bridge Plaza (Keep Up metre 6215). From there it runs west along Cliff Avenue, takes the sweep hairpin round the Overlook, then runs east along Beaumont Street and ends at the Belvedere turning circle.
  - `routes/shared/heights.js` builds the district: the hillside ground and bluff, the plaza with its fountain, balustrades and lanterns, about 800 row houses in four styles (Italianate, Stick, Queen Anne with turret, Edwardian over a garage), street trees, parked cars and the roads.
  - Each house has bay windows, a bracketed cornice, a stoop with iron railings, painted trim and lit rooms.
  - It also clears the old city filler blocks from the hill.
  - It is wired into Keep Up's and Leo's `files.txt` (logged in CROSS-EDITS) and into Libra's.
- **Libra drive.** The route is Lodge Gate → Blackwood Pass → the tunnels → Ascension Head → the bridge → left at Bridge Plaza → Cliff Avenue → the sweep → Beaumont Street → the kerb of No. 13 (6974.5 on the line).
  - No. 13 is the grand stone house, with the green awning and black double doors.
  - `street.js back13()` is new: the back of the house faces the bay, with a long lit balcony and a garden terrace.
  - The section names, checkpoints and the plaza fingerpost (↖ HARBOR / ↑ SIGNAL HILL) all follow the new route.
- **10 PM race.** The grid is on Beaumont Street, facing west. The road goes down the Heights to the fork on Bridge Plaza.
  - Harbor: an eased left onto the ramp, then the old harbor line.
  - Signal Hill: straight east across the deck, then up.
  - Both finish at the Orpheus kerb.
  - The fork is decided 28 m past its start; the race pilot hugs its side over the last 200 m.
  - Bianca's pace on the hill (`K10.hill`) went from .79 to .75. The harbor and tail values are unchanged.
- **House page (`beaumont/`).** The houses opposite are now painted wooden fronts with bay windows. The back-window panorama is repainted for the new site: the bridge close on the left, the lit deck going out over the bay, the mountain across the water, the ferry clock tower and the Heights' roofs.
- **Renames.** "Ascension Head" is now the label in Keep Up (`route.js`), Leo (`world.js`, `places.js` board) and Libra's sections. The Libra README is updated, and `beaumont-street` is marked as the design study.

## Second pass (lead's v2 list)

- **No. 13 is rebuilt as a mansion.** It is now a three-storey Italianate house with a garden floor at the back, in cream painted stone.
  - Rusticated ground floor and quoins.
  - Two canted bays carried up the front to the cornice.
  - Pediments over the piano nobile's windows; the long iron balcony runs between the bays.
  - A deep bracketed cornice with paired consoles and dentils, and a balustrade with piers and urns.
  - Kerb floodlights wash the front at night.
  - Kept as they were: the green awning, the black lacquer doors, the porch, the steps and the valet's kerb. The door, the hall and the ground-floor height did not change, so the house page still joins.
  - The back matches: cream, a flat roof with a balustrade, garden-floor windows over a lower terrace.
  - `front()` in `street.js` gained options for this: `k`, `rust`, `flat`, `bayAt`.
  - Keep Up's and Leo's stand-in for No. 13 (`heights.js grand()`) has the same height, bays and cornice.
- **The bluff under Cliff Avenue is broken up.**
  - Three terraces of stone retaining wall, with ivy and ice plant on the ledges and trailing down the faces.
  - Monterey cypresses (`TREES.cypress`) on the ledges.
  - Coherent patches of planting across the steep ground, and warmer rock with gentle colour variation.
- **Signal Hill** now has the Heights' painted row houses (`HTS.vic`), each on its own wall down to the ground below. `heights.js` now exports `PAL`, `TRIM` and `ACC` for this.
- **`routes/libra/headland.js` is deleted.** Nothing loaded or called it.
- **Parked cars' headlights in Keep Up:** not a one-line change in a file I own (the light comes from the car mesh shader), so I logged it in CROSS-EDITS for fix-cars and fix-night.
- **Screenshots:** `shots/libra/after/*-v2.jpg`. Worth a look: 05 (house front), 06 (the street), 13 and 14 (the bluff from the bay), 15 (Signal Hill), and k1–k6 (Keep Up).

## Tests

| Test | Before | After |
| --- | --- | --- |
| Libra drive (pilot) | reached the kerb, 4 wall touches | reached the kerb, **0 wall touches**, 294 s |

Libra race after the change:

| Driving | Player's road | Bianca's road | Result |
| --- | --- | --- | --- |
| Clean (1.06) | hill | harbor | won by 57 m |
| Clean (1.06) | harbor | hill | won by 17 m |
| On the limit (1.0) | hill | harbor | won by 65 m |
| On the limit (1.0) | harbor | hill | won by 27 m |
| Sloppy (1.2, no boost, lifting) | hill | — | lost |
| Sloppy (1.2, no boost, lifting) | harbor | — | lost |

Other suites:
- `routes/road-story.test.cjs` (normal and `--drive`) exits 0; the Keep Up and Leo routes are fine with the new district.
- `systems/test.mjs`: 36 of 36 passed in the first pass. In the second pass, 1 of 36 failed: "Friday: the room check…" stops with `window is not defined`. I did not change anything in `systems/` or `writing/` in either pass.
- After the second pass, the Libra drive and race results are identical to the table above.
- Keep Up, Leo, Libra, `beaumont` and `beaumont-street` are all rebuilt and load with no errors.

Screenshots: `docs/polish/shots/libra/before/` and `docs/polish/shots/libra/after/` (k1–k6 are the Keep Up city; 01–12 are Libra; 20 is the house panorama).

## What's left

- A rocky knoll north of the plaza, seen from the bridge ramp (k2), is still grey. It is probably Keep Up's own city ground; I did not touch it.
- Libra's traffic still stops before the bridge, so the bridge is empty on the drive.
- Parked cars in Keep Up show headlights; that comes from Keep Up's car renderer.
- Leo's comments still mention "the headland" in a few places.

## Third pass: the 10 PM race through two neighbourhoods (lead's redesign)

The race no longer goes near the bridge, and there is no fork at Bridge Plaza. Route plan: `shots/libra/map-race-new.png`. Shots: `shots/libra/v3/` (L01–L16 are the race on both ways; q1–q10 are the same streets in Keep Up's Friday city).

- **Start:** at No. 13. Both cars pull out of the kerb (fix-carmotion's CARPATH pull-out is kept) and drive 45 m up Beaumont Street to the grid, facing east. There is no U-turn.
- **Common start:** Beaumont Street, then the Belvedere, then left down **Lantern Street**: 15 %, cable-car rails, stepped pavements, row houses stepping down the Heights' north face. It ends at **Lantern Foot**, about 0.5 km in. A gantry 70 m above the foot and a banner from the top of the street announce the fork.
- **The hill (left / straight on, 3.5 km):** Corso Avenue through Little Italy. It has bulb festoons, warm lamps, café tables and umbrellas. The road loops round three sides of the **Piazza**, past the steps of **San Lorenzo** (twin bell towers and a lit rose window). Then right along Broadway, over the crossing and into Orpheus's street.
- **The harbor (right, 3.8 km):** Vallejo Street, then Front Street's brick lofts, then down Pier Street. Then along **the Embarcadero**: sodium lamps, freight rails and the pier sheds. Past the **Market Hall** and its 70 m clock tower, up Market Street, then Union Street and right into Orpheus's street.
- **Shared code:** the streets are `routes/shared/ways-line.js` (the lines) and `routes/shared/quarters.js` (the districts). They are built after Keep Up's city, and Keep Up's towers make room for them, so Friday's city and Leo have them too.
  - `heights.js` carves Lantern Street out of the hill.
  - Cross-edits are logged: Keep Up's and Leo's files.txt in `docs/polish/CROSS-EDITS.md`, the pre-race CARPATH path in `docs/motion/CROSS-EDITS.md`.
- **Bianca:** her split, the minimap (HILL left, HARBOR right) and the prompt all work on the new lines. Her pace: `K10 = {hill:.70, harbor:.95}`.
- `routes/libra/hill.js` (Signal Hill) is deleted. README and WIRING are updated.

| Driving | Player's road | Result | Wall touches |
| --- | --- | --- | --- |
| Clean (1.06) | hill | won by 60 m | 0 |
| Clean (1.06) | harbor | won by 110 m | 0 |
| On the limit (1.0) | hill | won by 68 m | 0 |
| On the limit (1.0) | harbor | won by 117 m | 0 |
| Sloppy (1.2) | hill | lost by 365 m | 0 |
| Sloppy (1.2) | harbor | lost by 117 m | 0 |

- The Libra drive still reaches the kerb with 0 wall touches.
- `road-story.test.cjs` (normal and `--drive`) exits 0.
- Rebuilt: Libra, Keep Up and Leo.
- `going-home/kroad-src/gen.py` was rerun, and Going Home, Virgo and Aries were repacked.
- Left: the clean hill run is 10 s quicker than the clean harbor run, so Bianca's pace evens the two out rather than the roads themselves. The map has not had the user's yes yet.
- **Piazza, San Lorenzo, behind the church (closed):** all in `routes/shared/quarters.js`. Shots: `shots/libra/v3/P1–P7`.
  - The Piazza now has two café terraces with umbrellas, four triple-lantern standards round the fountain, lemon trees in stone planters and benches.
  - **People (lead's follow-up):** the blocky figures are gone. The Piazza's 35 people are now the game's own pavement folk (`f_m3`, `f_w2`, `f_m6`, `f_w1`, `f_w3`; packed in Libra's `route.js` walkers) using their own clips. Diners sit at the tables, a few people sit on the fountain's rim and on benches, two waiters stand, pairs stand talking, and eight strollers walk loops round the square. In Libra, the strollers walk with the walk clip's phase taken from the distance covered (`folkInView` in `routes/libra/world.js`). In Keep Up and Leo the same people stand where they are.
  - **Scooters (lead's follow-up):** the blocky Vespas are gone. There is a new kit scooter, `cars/src/vespa.py`, built with `cars/tools/nobpy.py` and the bike kit, exported to `cars/media/vespa.json`/`.dat` (17.8k tris, 314 kB). It has a lofted monocoque with round-hipped cowls, a curved legshield with chrome beading and a horn grille, a headset with a round headlamp, chrome bars and mirrors, a saddle, a rack, a deep mudguard, 10-inch split rims, a centre stand and a silencer. Ten are parked in six colours (paint material 4), in Libra only.
  - Libra's page grows from 33.7 MB to 36.8 MB. JS heap in headless Chrome: 364 MB on libra-road and 139 MB at the Piazza in libra-race; scene quads 915k. Both are far under the Mac app's ~6 GB line. Tests after this change: the drive has 0 wall touches, clean driving wins both ways (+60 m hill, +110 m harbor), sloppy driving loses both ways, and no race run touches a wall. Keep Up (158 FOLK) and Leo load with no errors. Shots: `shots/libra/v3/P1, P3, P4, P7, x-diner-side, x-vespa-close, x-strollers`.
  - San Lorenzo now has studded double doors with lit fanlights, columns and a pediment over the main door, a string course, and saints in niches. It also has a deep moulded rose window, clock faces, belfries open on all four sides, and full-width steps with lantern cheek walls. The floodlights are softened so the detail reads.
  - The ground behind the church now holds a rectory on the north side, and a walled garden of cypresses with a lit gate on the south side. A cobbled lane runs round the apse, with Italian houses along it and along the street on both sides (10 new lots).
  - None of this changed the race lines or timings.
- Bianca's car is on the grid of the new route (L01). cars-models' `../shared/doorclip` line in Libra's files.txt is kept.
