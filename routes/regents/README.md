# The Regents

Saturday 14 October 2006, 11:00 AM. Tripp challenges Eli's group and four school cars race down the mountain: from the gates of Redwood Academy to the village of Ellery Cove on the bay. The first road by day. 4.7 km, a little under two minutes.

The page plays two steps of the mission `saturday` (`../../systems/saturday.js`): `regents`, the race, and `crab-pot`, the table after it, in one picture without a cut. `#alone&m=saturday&s=regents` or `s=crab-pot` opens either. Without `#m=` it is the race alone, with the kit's own result card.

## Build

From this folder: `python3 -B ../../racekit/pack.py`. The people are made with `castkit/race.py` (see its head).

## The road

| metres | place |
| --- | --- |
| 0 to 440 | Redwood Academy: the avenue of maples, the gates, the playing field |
| 440 to 1150 | Chapel Grade: redwoods, sun between the trunks |
| 1150 to 1730 | The Elbows: two hairpins with low stone walls, the first open to the bay |
| 1730 to 2170 | Sawmill Creek: timber bridge, the old mill |
| 2170 to 2600 | Abbey Grove: the giants, a fallen trunk cut where the road passes |
| 2600 to 3000 | Gull Point: the terrace above the bay, two more hairpins |
| 3000 to 3900 | Hale Farm: dry grass, oaks, the red barn |
| 3900 to 4420 | Shore Road |
| 4420 to 4700 | Ellery Cove: the oyster fair and the finish |

## The others

- **Tripp** (silver coupe) is the one to beat. He moves over once in front of whoever closes on him and holds it for about three seconds: a feint gets past. He lifts a little when far ahead, because he wants to be seen winning.
- **Sebastian** (green grand tourer): wide, round lines, no hurry.
- **Charlie** (blue coupe): flat out, late on the brakes, wide out of the hairpins.

How they drive is in `drive()` in `story.js`; their paces are in `ROUTE` in `world.js`.

## The words

Everything the boys say is in `story.js` (`GRID`, `TALK`, `AFTER`). **It is a draft, for the user to read and change.** They talk over marine radios of Charlie's. After the finish a short exchange plays; winning and losing both go on to the table. The talk there is in `../../writing/saturday` (`sat-chowder-won` or `-lost`, `sat-chowder-tonight`, the texts `coralie-hi`, `sat-friend`).

## The table

After the race the camera leaves the road, turns over the bay and comes down at the long table outside the Crab Pot. While it looks at the water the four cars go to their marked places and the boys sit down. A lost race ends where the car is when Tripp crosses the line, so there the camera first flies along the shore. `CRABPOT` in `places.js` holds the seats and the parking places, `TABLE` and `tableMoves()` in `crowd.js` who sits there and how they move (look at the speaker, talk, eat, blink), `lunch()` and `lunchCamera()` in `story.js` the order of things and the camera. Brooks and Fitz sit there from the start of the race. They wear what they wear in the morning at school: last night's clothes.

It sets the flags `regents.won` (1 or 0), `regents.time` and `regents.place`.

## Files

| file | what |
| --- | --- |
| `route.js` | shape of the road, marks `A` |
| `academy.js` | the present school, taken over from `../keep-up/academy.js` surface by surface into daylight colours; a change there changes it here too |
| `day.js` | geometry kit, sun, shadows, materials, sky, leaves, the light on the cars (`DAYLIGHT`) |
| `land.js` | slopes, trees, grass, walls, the edge of the road |
| `places.js` | landmarks, village, fair, the far shore |
| `crowd.js` | onlookers, the six at the table, parked cars |
| `story.js` | the drivers, the words, the link with the mission, the table scene |
| `world.js`, `build.js` | `ROUTE`; puts it together |
| `pilot.js` | a scripted driver for tests, not in the page |

## Daylight in the kit

The kit has a few additions that are asleep unless a road defines an object called `DAYLIGHT`: the vehicles' shader lights every pixel with the road's own `dayCar()` and the people's with `dayPerson()`, people can be drawn into a shadow map (`shade`), head lamps and their pools stay off, and `fleet()` runs before `drawEnvironment()` so that the road can draw the cars' shadows.

## Where things come from

Redwood, fir and fern: the game's own forest picture, relit for the day. Materials, all CC0: Poly Haven (metasequoia bark, medieval blocks 03, asphalt 02, forrest ground 01, leafy grass, plank flooring 04, roof slates 02, castle brick 02 red) and ambientCG (LeafSet017). Cars and their credits: `../../cars`. Everybody is from the game's own cast (`racekit/media/cast`): the boys at the wheel, `t_*` at the table, `d_*` along the road. Music: the kit's.
