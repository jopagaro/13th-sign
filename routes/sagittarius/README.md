# Sagittarius

Saturday 14 October 2006, 5:00 PM to about 5:20 PM. The same long table at Sterling Vineyard half an hour after the case, now in late sun with a cake on it (a slice cut, candles out). Alexander says he will race Eli back to his school; Bianca's name slips out, then the tux. Alexander walks to his silver car; Eli gets up, takes the case and follows. Beside the car, the arrow on his key. Then the race: out of the vineyard, down a dry canyon to the coast highway, north along the cliffs with the sun going into the sea on the left, round into the bay, up the hill through the redwoods to the school's Front Gates and along the maple avenue to the forecourt. Last words by the cars in front of Main and the clock tower; Alexander drives back down the avenue.

The page plays three steps of the mission `saturday` (`../../systems/saturday.js`), one after another in one picture without a cut:

| step | time | what |
| --- | --- | --- |
| `cake` | 5:00 | on foot (title *Sagittarius*): `sat-biancas` at the table (its cue `table-quiet` turns every head to Coralie); Alexander walks to his car, Eli stands up with the case; at the car (E) `sat-arrow`; goodbyes to Coralie and Grant are optional (E) |
| `sagittarius` | 5:10 | the race, `road: sagittarius` on channel 13 (grid lines, the marks at 8, 24, 42, 58 and 76 % of the road, `near`, `pass`, `back`) |
| `sagittarius-after` | 5:16 | the two cars roll up the avenue and stop in the forecourt; on foot by the doors, `won` ("That's my school." / "It looks like a hospital.") or `lost`; Alexander gets in and drives back down the avenue; the clock goes to 5:50 and the mission's end card ("Saturday goes on") follows |

The Taurus page hands over at the end of `taurus-after` (held picture, `next=`), so `cake` opens at the same table. `#alone&m=saturday&s=<step>` opens any of the three. Without `#m=` it is the race alone, with the kit's own result card.

Flags: `sagittarius.won` (1 or 0) and `sagittarius.time` (seconds). Won or lost, the day goes on.

## Build

From this folder: `python3 -B ../../racekit/pack.py --skip hall,forest,bark` (about 31 MB). The vineyard is Taurus's: `files.txt` takes `../taurus/route`, `land`, `places` and `people` as they are, and `media/` is a copy of Taurus's pictures. Nothing in `../taurus/` is changed. Where this page needs something different, a later file declares a function of the same name, and in the packed page the later one wins: `ground()`, `vineyard()` and `terrain()` (in `road.js` and `coast.js`).

The new driver `alexander` (the Ford GT's driver) was added to `castkit/race.py` beside `grant`; the walkers `v_eli`, `v_coralie`, `v_grant`, `v_alexander` are Taurus's.

## The road

One line of metres, from Taurus's yard straight (0). 9.8 km in all; the finish line is the Front Gates (9440 m), then the cars roll on to the forecourt (`SG` in `plan.js`).

| metres | place |
| --- | --- |
| 0 to 170 | the yard straight, beside the table (Taurus's track) |
| 170 to 480 | north across the estate, dirt, to the north gate |
| 480 to 2390 | Arroyo Grade: a dry canyon down to the sea, oaks and scrub, chevrons and drop rails; 230 m down |
| 2390 | the T junction with Highway 1 (south to Monterey, north to the bay bridge); the race turns right |
| 2460 to 7250 | Highway 1 north: 12 m of asphalt, long sweepers along the cliff top, the rail on the sea side, telephone poles inland, sea stacks, Salmon Creek bridge (5846), Gull Rock gas station (6650), sparse oncoming traffic |
| 7250 to 8000 | round the headland into the bay, along the shore; the shore road goes straight on east at the fork |
| 8000 to 9440 | School Hill: two hairpins up through redwoods, about 140 m of climb |
| 9440 | the Front Gates: stone piers, lanterns, iron leaves standing open, the REDWOOD ACADEMY board |
| 9440 to 9832 | the avenue, 392 m, maples gold in October, redwoods behind, lanterns; the forecourt and Main's east front with the clock tower at a quarter past five |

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

Earlier settings for comparison: with `GTM` 1.30 and 2 % off up the hill a clean line won by 31 m and 2.5 s off still won by 5 m; with the kit's opponent unchecked he took the hairpins at 30 m/s and won by 150 m. The oncoming traffic on the highway (kit `traffic`, one lane, sparse) costs a driver who cuts the bends into the other lane: the first pilot, which ignored it, lost 20 to 40 m at each meeting.

## On foot

As Taurus: WASD or the arrows walk, Shift runs, E talks. Everyone is where Taurus left them (Coralie and Grant seated, the cake on the table); Alexander stands by the end of the table. After `sat-biancas` he walks to his car at the lot; the talk at the car can start from either side of it.

## Files

| file | what |
| --- | --- |
| `plan.js` | the marks `SG`, the bends and heights of the new road |
| `day.js` | Taurus's daylight kit, copied and changed: the sun at ten past five, a sunset sky (gold to the west, violet and blue round the rest), warmer haze, Cancer's sea (with the sun's track on it), creek, coast ground (k 30) and sand, the surf |
| `road.js` | the road from the yard on (replaces Taurus's track from 170 m), widths, lines and shoulders by section, the junction's south arm and the shore road east, the coastline, the ground (`ground()`), the paving, verges, rails, guide posts, chevrons, boards, telephone poles |
| `coast.js` | the ground in tiles, the surf line, sea stacks, what grows by the road (scrub, oaks in the canyon, cypress windbreaks, rocks), the creek bridge, the gas station, and far off: headlands across the bay's mouth, the far shore and the city, the bridge, the ranges inland, sails |
| `school.js` | School Hill's redwoods; the shared school front (`schoolByDay`), its trees drawn in this road's redwoods and gold maples, its faculty cars as `CARS` |
| `story.js` | the link with the mission, the cake, the phases (walk, to the race, race, after), the talks, Alexander's driving, the radio, the cameras |
| `world.js`, `build.js` | `ROUTE`; puts it together; the signs picture (Taurus's rows, then the highway, school, junction, chevron and gas boards) |
| `pilot.js` | a scripted driver for tests (Taurus's, with this road's width and an eye on the traffic), not in the page |

No change to `racekit/` or to `routes/taurus/`.

## The school

The Front Gates, the avenue, the forecourt and Main's east front are the shared ones: `schoolGrounds()` in `../keep-up/academy.js`, placed and lit for day by `schoolByDay()` in `../regents/academy.js` (both in `files.txt`), so this road and the Regents road show the same school. `school()` in `school.js` calls `schoolByDay({o: the gates at forecourt level, X0: 427.2, Y0: -5.8, h: campus east back down the avenue, only: 'front', avenue: 392, gates: 392, clock: [5, 16]})`. The `clock` option (the hands' time) was added to `schoolByDay` for this; without it the dial reads eleven as before. The trees the builder asks for (`crown`, `treeCard`, `maple`) are kept and drawn after it in this road's redwoods and gold maples; the cars it parks in faculty parking (`PARKED`) stand here as `CARS`. The shared school stands on one level, so the avenue is level from the gates to the forecourt and the climb ends at that height. `campusFlat()` in `school.js` lays the land flat round it.

The climb from the bay to the gates is not the Regents road metre for metre (that one goes down the other side of the hill to Ellery Cove).

## Weak or unfinished

- The margin is thin: a clean line wins by about 5 m. One mistake on the hill and he has it; a mistake on the highway costs less, because both cars sit at top speed there and he cannot pass a car he is stuck behind.
- The Ford GT is the `aria` mesh in silver.
- The script used to have Eli say the school is "fifty miles"; the road is 9.8 km (about six miles); Eli now says "That's the other end of the coast."
- Getting in and out of the cars has no animation (as Taurus): people appear at the doors.
- The shared school's brick and stone are lit by a sunset here, so the front glows orange and the white stone trim is very bright; the gate piers read almost white in the low sun.
- The redwoods are cards of the vineyard's cypress picture, darkened, on thick trunks; near the road they read as tall dark spires more than redwoods.
- The headlands, the far shore, the city and the bridge are flat self-lit shapes in the haze, convincing at distance only.
- The talk camera in the forecourt looks at the two of them from the avenue side, so the tower is often out of the frame.
