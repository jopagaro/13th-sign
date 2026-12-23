# Sagittarius

Saturday 14 October 2006, 5:00 PM to about 5:20 PM. The same long table at Sterling Vineyard half an hour after the case, now in late sun with a cake on it (a slice cut, candles out). Alexander says he will race Eli back to his school; Bianca's name slips out, then the tux. Alexander walks to his silver car; Eli gets up, takes the case and follows. Beside the car, the arrow on his key. Then the race: out of the vineyard, down a dry canyon to the coast highway, north along the cliffs with the sun going into the sea on the left, round into the bay, up the hill through the redwoods to the school's Front Gates and along the maple avenue to the forecourt. Last words by the cars in front of Main and the clock tower; Alexander drives back down the avenue.

The page plays three steps of the mission `saturday` (`../../systems/saturday.js`), one after another in one picture without a cut:

| step | time | what |
| --- | --- | --- |
| `cake` | 5:00 | on foot (title *Sagittarius*): `sat-biancas` at the table (its cue `table-quiet` turns every head to Coralie); Alexander walks to his car, Eli stands up with the case; at the car (E) `sat-arrow`; goodbyes to Coralie and Grant are optional (E) |
| `sagittarius` | 5:10 | the race, `road: sagittarius` on channel 13 (grid lines, the marks at 8, 24, 42, 58 and 76 % of the road, `near`, `pass`, `back`) |
| `sagittarius-after` | 5:16 | the two cars roll up the avenue and stop in the forecourt; on foot by the doors, `won` ("That's my school." / "It looks like a hospital.") or `lost`; Alexander gets in and drives back down the avenue; while the camera watches him go Eli gets back into the Porsche, and it drives round to its bay: out of the forecourt to the south, down the drive through faculty parking (x 52.8), west along the outside of the car park wall (y -64.9), in at the Lodge Gate (0, -57), up past the bay, and back into it, (-11, -48.6) nose east, the camera following all the way. Eli gets out at the driver's door, steps clear to (-9.4, -46.2) and looks up the car park to the gatehouse arch; then the hand-over to the school page (Black Tie, 6:30 PM, `bt-card`), which opens on that same picture. The clock is not moved on here: the tower is in the picture, and its hands read the story's clock |

The Taurus page hands over at the end of `taurus-after` (held picture, `next=`), so `cake` opens at the same table. `#alone&m=saturday&s=<step>` opens any of the three. Without `#m=` it is the race alone, with the kit's own result card.

Flags: `sagittarius.won` (1 or 0) and `sagittarius.time` (seconds). Won or lost, the day goes on.

## Build

From this folder: `python3 -B ../../racekit/pack.py --skip hall,forest,bark` (about 38 MB). The vineyard is Taurus's: `files.txt` takes `../taurus/route`, `land`, `places` and `people` as they are, and `media/` is a copy of Taurus's pictures. Nothing in `../taurus/` is changed. Where this page needs something different, a later file declares a function of the same name, and in the packed page the later one wins: `ground()`, `vineyard()` and `terrain()` (in `road.js` and `coast.js`).

The new driver `alexander` (the Ford GT's driver) was added to `castkit/race.py` beside `grant`; the walkers `v_eli`, `v_coralie`, `v_grant`, `v_alexander` are Taurus's.

## The road

One line of metres, from Taurus's yard straight (0). 9.8 km in all; the finish line is the Front Gates (9440 m), then the cars roll on to the forecourt (`SG` in `plan.js`).

| metres | place |
| --- | --- |
| 0 to 170 | the yard straight, beside the table (Taurus's track) |
| 170 to 480 | north across the estate, dirt, to the north gate |
| 480 to 2390 | Arroyo Grade: a dry canyon down to the sea, oaks and scrub, chevrons and drop rails; 230 m down |
| 2390 | the T junction with Highway 1 (south to Ascension Bridge and Port Aurelia, north to the North Bay); the race turns right |
| 2460 to 7250 | Highway 1 north: 12 m of asphalt, long sweepers along the cliff top, the rail on the sea side, telephone poles inland, sea stacks, Salmon Creek bridge (5846), Gull Rock gas station (6650), sparse oncoming traffic |
| 7250 to 8000 | round the headland into the bay, along the shore; the shore road goes straight on east at the fork |
| 8000 to 9440 | School Hill: two hairpins up through redwoods, about 140 m of climb |
| 9440 | the Front Gates: stone piers, lanterns, iron leaves standing open, the REDWOOD ACADEMY board |
| 9440 to 9832 | the avenue, 392 m, maples gold in October, redwoods behind, lanterns; the forecourt and Main's east front with the clock tower, its hands at the story's time |

The sun is low in the west-south-west (`SUNH -1.74`, `SUNE .085`): along the highway it is on the left over the sea, and it lights the school's front from behind the player as they come up the avenue.

## Alexander

His car is meant to be a Ford GT. There is no Ford GT in the repo; it is the kit's `aria` mesh (the mid-engined car with side strakes) painted silver (`GTSILVER` in `story.js`). Not Aria's red: that car stays red.

He drives at the kit's standard pace; a little over it (to 3.5 %) when Eli is ahead, under it (to 95.5 %) when far behind, 1 % under it up the hill. The kit's own opponent never slows below about 25 m/s whatever the bend, so `gtLimit()` holds him to what each bend allows, reckoned the way the test pilot reckons a clean line but a shade more carefully (`GTM` 1.24 against the pilot's 1.12); without it he took the hairpins at twice their speed. Half of the kit's catching-up when Eli leads is taken back. `drive()` in `story.js`.

Measured in the hidden browser with `pilot.js` (9440 m to the gates, about 3 min 11 s; both cars top out near 56 m/s on the highway, so the canyon, the turn into the bay and the hairpins decide it):

| driver | result |
| --- | --- |
| clean line | won by 5.4 m (191.1 s) |
| the same with 2.5 s off the throttle on the hill | lost by 2.2 m (192.0 s) |
| sloppy (never over 22 m/s) | lost by about 3.6 km |

Measured again after the art pass (redwoods, far land, roadside; the road and the drivers unchanged): clean line won by 5.9 m (191.1 s); 2.5 s off the throttle on the hill lost, 17 m behind when he crossed (192.2 s).

Earlier settings for comparison: with `GTM` 1.30 and 2 % off up the hill a clean line won by 31 m and 2.5 s off still won by 5 m; with the kit's opponent unchecked he took the hairpins at 30 m/s and won by 150 m. The oncoming traffic on the highway (kit `traffic`, one lane, sparse) costs a driver who cuts the bends into the other lane: the first pilot, which ignored it, lost 20 to 40 m at each meeting.

## On foot

As Taurus: WASD or the arrows walk, Shift runs, E talks. Everyone is where Taurus left them (Coralie and Grant seated, Eli in his chair with the case on the table beside him, the cake on the table); Alexander stands by the end of the table. Miss Sinclair has gone in the half hour, and her Jaguar with her. After `sat-biancas` he walks to his car at the lot; the talk at the car can start from either side of it.

## Files

| file | what |
| --- | --- |
| `plan.js` | the marks `SG`, the bends and heights of the new road |
| `day.js` | Taurus's daylight kit, copied and changed: the sun at ten past five, a sunset sky (gold to the west, violet and blue round the rest), warmer haze, Cancer's sea (with the sun's track on it), creek, coast ground (k 30) and sand, the surf |
| `road.js` | the road from the yard on (replaces Taurus's track from 170 m), widths, lines and shoulders by section, the junction's south arm and the shore road east, the coastline, the ground (`ground()`), the paving, verges, rails, guide posts, chevrons, boards, telephone poles |
| `coast.js` | the ground in tiles, the surf line, sea stacks, what grows by the road (scrub, oaks in the canyon, cypress windbreaks, rocks), the creek bridge, the gas station, and far off (`horizon()`): five layers of headlands across the bay's mouth, the far shore and the city, the bridge, the ranges inland, sails, all lit by the low sun (k 31 in `day.js`, below) |
| `roadside.js` | along the highway: three gravel turnouts and the vista point on the sea side (the rail stops there, `railGap()`), ranch driveways with mailboxes, two ranch gates behind cattle guards with barbed wire along the hill, four more cypress windbreaks, two parked cars (`parkedCars()`), spray at the stacks and the foot of the bluffs; the VISTA POINT, CATTLE GUARD and SLOWER TRAFFIC USE TURNOUTS boards (rows 8 to 10 of the signs picture). Its own random stream, so nothing else on the page moves |
| `valley.js` | (w3-valley) the land worked and lived in: the barbed-wire fence along the highway's hill, black and red cattle in herds, coyote brush in drifts, sandstone where the road is cut in, fennel and pampas on the bluff, blue-gum groves, alders up Salmon Creek, lone cypress on the bluff; Arroyo Grade's culverts (headwalls, riprap, drop inlets) and poison oak; the North Bay's tules, pilings and fishing pier; sword ferns on School Hill. Its own rnd() stream. Also `../taurus/estate.js` (`estateTall()`: the frost fans and power line seen across the vines) |
| `school.js` | School Hill's coast redwoods (The Regents' fluted bole, a high, narrow, ragged crown of sprays in tiers; cheaper ones far up the hill); the shared school front (`schoolByDay`) in the evening's colours (`eveningTone`), its trees drawn in this road's redwoods and gold maples, its faculty cars as `CARS` |
| `story.js` | the link with the mission, the cake, the phases (walk, to the race, race, after), the talks, Alexander's driving, the radio, the cameras |
| `world.js`, `build.js` | `ROUTE`; puts it together; the signs picture (Taurus's rows, then the highway, school, junction, chevron and gas boards) |
| `pilot.js` | a scripted driver for tests (Taurus's, with this road's width and an eye on the traffic), not in the page |

No change to `racekit/` or to `routes/taurus/`. One option added to `../regents/academy.js` (`tone`, below); without it the Regents page is as it was.

## The school

The Front Gates, the avenue, the forecourt and Main's east front are the shared ones: `schoolGrounds()` in `../keep-up/academy.js`, placed and lit for day by `schoolByDay()` in `../regents/academy.js` (both in `files.txt`), so this road and the Regents road show the same school. `school()` in `school.js` calls `schoolByDay({o: the gates at forecourt level, X0: 427.2, Y0: -5.8, h: campus east back down the avenue, only: 'front', avenue: 392, gates: 392, hands: DIALS})`. With `hands` (an array) the builder leaves the hands off each dial and gives the road the dial's face instead; `handsBuild()` makes each hand a piece of its own (`PIECES`, `../taurus/places.js`) and `towerHands()` turns them about the middle of the dial every frame with the story's clock (`Sign13.time`), so the tower reads 5:13, 5:16 and on as the story goes. (`clock: [h, m]`, or a function giving it, still fixes the hands at a time; without either the dial reads eleven.) So was `tone(colour, kind)`: every colour the builder lays down goes through it first. Here `eveningTone()` takes the brick darker and greyer (in the orange sun it glowed), brings the white stone trim, the gate piers and the slate down to a warm grey limestone, so the front reads as brick and stone in the last sun; the Regents morning passes no `tone` and is unchanged. The trees the builder asks for (`crown`, `treeCard`, `maple`) are kept and drawn after it in this road's redwoods and gold maples; the cars it parks in faculty parking (`PARKED`) stand here as `CARS`. The whole school is built (not `only: 'front'`), with the lane a little way past the Lodge Gate (`lane: 40`), for the drive round to the student car park at the end; `drivePave()` lays the drive outside the car park wall, which the shared builder does not. The student car park holds what the school page has there on Saturday (`YARDCARS`: Charlie's blue coupe, Sebastian's tourer, Tripp's M6 at the turning circle nose to the gate, the grey 911, the black saloon, the navy offroader; `parked` in `ROUTE` packs the coupe, the tourer and the v10, so Grant's car at the vineyard is a tourer now, as on the Taurus page) and Theo's silver motorcycle on its side stand south of the Porsche's bay (`THEOBIKE`; the kit's superbike without rider or lettering, drawn by `theoBike()` in `story.js`). Campus to world: `CF`, `toCampus`, and for headings `CAMPUSH` / `CAMPUSOF`. The shared school stands on one level, so the avenue is level from the gates to the forecourt and the climb ends at that height. `campusFlat()` in `school.js` lays the land flat round it.

The climb from the bay to the gates is not the Regents road metre for metre (that one goes down the other side of the hill to Ellery Cove).

## Weak or unfinished

- The margin is thin: a clean line wins by about 5 m. One mistake on the hill and he has it; a mistake on the highway costs less, because both cars sit at top speed there and he cannot pass a car he is stuck behind.
- The Ford GT is the `aria` mesh in silver.
- The script used to have Eli say the school is "fifty miles"; the road is 9.8 km (about six miles); Eli now says "That's the other end of the coast."
- Getting in and out of the cars has no animation (as Taurus): people appear at the doors. At the end Eli gets in while the camera is looking down the avenue after Alexander, and gets out behind the Porsche's roof, rising from the seat height (a lift, not a clip).
- The drive round to the bay takes about 50 seconds (about 140 m forward at up to 8.5 m/s, then 13 m back into the bay). The kit's own car is moved 10 km off to the side while `CARS.red` drives; the engine note is the kit's, from `r.rpm`.
- The light is still 5:16 PM when it hands over to the school page at 6:30 PM dusk; the held picture covers the change.
- From the watching eye in the car park the motorcycle's front wheel is just in the left edge of the picture.
- The redwoods cost about 0.5 ms a frame on the hill over the old cards (about 1.26 million quads in the page against 1.04). Far up the hill their sprays are alpha-tested cards; `day.js` (k 2 and 4) raises the sprays' alpha with the mip level they are read at and lowers the cut a little with distance, so far crowns stay crowns (the shadow pass keeps the old cut). The furthest still read thinner than the near ones.
- The city and the bridge are 6 to 12 km off and still mostly haze; the headlands' layers part but the furthest two are close in tone.
- To keep the clock tower in the forecourt picture the talk camera is wide (up to 62 degrees) and low; the two of them are small in it.
