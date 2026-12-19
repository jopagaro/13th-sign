# The Regents

Saturday 14 October 2006, 11:00 AM. Tripp challenges Eli's group and four school cars race down the mountain: from the gates of Redwood Academy to the village of Ellery Cove on the bay. The first road by day. 4.7 km, a little under two minutes.

It is a separate scene and not linked to anything yet.

## Build

From this folder, with a racekit that knows daylight (see below): `python3 ../../racekit/pack.py`. With a kit kept somewhere else: `RACEKIT_ROOT=<wt-game> python3 <kit>/pack.py --out <file>`.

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

Everything the boys say is in `story.js` (`GRID`, `TALK`, `AFTER`). **It is a draft, for the user to read and change.** They talk over marine radios of Charlie's. After the finish a short exchange plays first and the result card follows; winning and losing both go on.

## The table

After the race the story goes on at the long table outside the Crab Pot, just past the finish: `CRABPOT` in `places.js` holds the eight seats (metres along the road, metres to the right of its middle) and the four marked parking places. Brooks and Fitz wait there during the race; the other six seats are free.

## Files

| file | what |
| --- | --- |
| `route.js` | shape of the road, marks `A` |
| `academy.js` | the Academy, copied from `routes/keep-up` |
| `day.js` | geometry kit, sun, shadows, materials, sky, leaves, the light on the cars (`DAYLIGHT`) |
| `land.js` | slopes, trees, grass, walls, the edge of the road |
| `places.js` | landmarks, village, fair, the far shore |
| `crowd.js`, `crowd-data.js` | onlookers, parked cars, the heads of Tripp, Charlie and Sebastian on the kit's seated drivers, Brooks and Fitz at the table; the data comes from `src/crowd.py` |
| `story.js` | the drivers and the words |
| `world.js`, `build.js` | `ROUTE`; puts it together |
| `pilot.js` | a scripted driver for tests, not in the page |

## Daylight in the kit

The kit needs three small additions, all asleep unless a road defines an object called `DAYLIGHT`: the vehicles' shader lights every pixel with the road's own `dayCar()`, head lamps and their pools stay off, and `fleet()` runs before `drawEnvironment()` so that the road can draw the cars' shadows.

## Where things come from

Redwood, fir and fern: the game's own forest picture, relit for the day. Materials, all CC0: Poly Haven (metasequoia bark, medieval blocks 03, asphalt 02, forrest ground 01, leafy grass, plank flooring 04, roof slates 02, castle brick 02 red) and ambientCG (LeafSet017). Cars, drivers and their credits: `wt-game/cars`. Onlookers: the crowd of the clubs, with hair by Vincent Freelance (CC BY 4.0) and men from Microsoft Rocketbox and VALID (MIT); the kit shows that credit on the title and result cards. Music: the kit's.
