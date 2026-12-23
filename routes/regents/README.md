# The Regents

Saturday 14 October 2006, 11:00 AM. Tripp challenges Eli's group and four school cars race down the mountain: out of Redwood Academy by the Front Gates and down the bay road to the village of Ellery Cove. The first road by day. 4.7 km, a little under two minutes.

The page plays two steps of the mission `saturday` (`../../systems/saturday.js`): `regents`, the race, and `crab-pot`, the table after it, in one picture without a cut. `#alone&m=saturday&s=regents` or `s=crab-pot` opens either. Without `#m=` it is the race alone, with the kit's own result card.

## Build

From this folder: `python3 -B ../../racekit/pack.py`. The people are made with `castkit/race.py` (see its head).

## Out by the front

The Academy has two ways out (`../../docs/CAMPUS.md`, "The two ways out"). Friday's is the Lodge Gate at the foot of the student car park and the redwood lane to the city (Keep Up, Going Home). Saturday's is the other one: the forecourt in front of Main's east front, the maple avenue and the **Front Gates**, then the bay road. The page makes that plain without a cut:

1. **The first picture** is the school page's last one (`../../opening/main.js` crane: eye (-3.6, -55.5, 15.6), looking at (11.5, 0, 9.6), the same lens), over the car park wall to the clock tower. The page's held picture of it gives way to this one in place. The tower's hands show the time the school page handed over at (10:52), not the step's 11:00: `dialStart()` in `story.js` reads the story's clock as it was before the step moved it on (`academy.js` takes `clock` as a function).
2. **The car park.** The camera comes down to the Lodge Gate. Tripp pulls out first, then Sebastian and Charlie from their bays (`../../courtyard/layout.js` CARS), then Eli from the Porsche's.
3. **The fork.** Through the Lodge Gate the redwood lane goes straight on south (Friday's road, drawn 90 m) and the drive turns left. Charlie: "Not the lane, Eli. That's the city." Tripp: "Out the front gates, Elliot. The Cove's the bay road."
4. **The drive** (`DRIVE` in `route.js`): east along the outside of the car park wall, north up through faculty parking with the east front on the left, round across the forecourt under the clock tower, on to the avenue. The four cars end in their grid places at s 0, on the avenue just east of the forecourt.
5. **The race** starts there: the avenue of maples, then the Front Gates at s 356 (392 m from Main's steps, the same stone piers and iron leaves as everywhere), then Chapel Grade.

The opening is `OPENING`, `openingPaths()`, `openingCamera()` and `openingDrive()` in `story.js`: the cars' paths and speeds are worked out once, the kit's `take()` is fed a stand-in state for the 26 s before the clock starts (`RT.fly`). `#alone&m=saturday&s=regents` plays it; tests skip it. The road from s -156 (the car park) to 0 is drawn but is not raced on.

`academy.js` builds the school: `schoolByDay()` calls Keep Up's `schoolGrounds({front: true, lane: 90, split: -118})`, so the quad, the car park and the Lodge Gate are Friday's, by day, and the front, forecourt, faculty parking and avenue come from the same builder (`docs/CAMPUS.md`, "Building the front"). The land is laid level under the school and the first 90 m of the lane.

## The road

| metres | place |
| --- | --- |
| -156 to 0 | Redwood Academy, before the clock starts: student car park, the Lodge Gate, the drive, faculty parking, the forecourt |
| 0 to 440 | Redwood Academy: the avenue of maples, the Front Gates at 356, the playing field |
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

After the race the camera leaves the road, turns over the bay and comes down at the long table outside the Crab Pot. While it looks at the water the four cars go to their marked places and the boys sit down. A lost race ends where the car is when Tripp crosses the line, so there the camera first flies along the shore. `CRABPOT` in `places.js` holds the seats and the parking places, `TABLE` and `tableMoves()` in `crowd.js` who sits there and how they move (look at the speaker, talk, eat, blink), `lunch()` and `lunchCamera()` in `story.js` the order of things and the camera. Fitz sits there from the start of the race: he drove down by the other road, and his silver Aston is parked just short of the four places. Brooks got into Tripp's car on the quad, rides down with him and sits down with the others. They wear what they wear in the morning at school: last night's clothes.

## Leaving the table

After `sat-friend` they get up (Fitz stays: he came by the other road and is in no hurry) and walk to the cars, each as the walker made from the same model (`w_elinight`, `w_charlienight`, `w_trippnight`, `w_brooksnight`, `w_sebastiannight`, `castkit/race.py`): round the end of the table or straight out to the pavement, between two cars to the street side, to the driver's door; Brooks gets in beside Tripp on the kerb side and sits there. The camera goes from the table to the pavement past Charlie's car and looks back along the four cars. Tripp's silver car turns round in the street and goes back the way they came, Sebastian's after it; then Eli pulls out, Charlie behind him, and the camera comes round behind Eli's car. Out of the village it goes out over the shore and looks down on the open water to the left of the car (`seaView()`, `SEA`: no land and no far shore in the picture), and as it turns the bay's water becomes the Cancer page's open sea, with that page's colour and its sun on the water (`daySea` in `day.js`, set in `leaveStep()`). Then the page hands over to the Cancer page, which begins with the same picture (the same `SEA`) and the two cars at the same pace (`LV`: 11 m/s, Charlie 18 m behind). When the last talk (`sat-friend`) ends nothing stays on the screen: its box closes and the text's little window does not come back up. `leaveTable()`, `leaveStep()`, `leaveView()` and `leavePeople()` in `story.js`; getting in has no animation (the person is at the door, then at the wheel).

It sets the flags `regents.won` (1 or 0), `regents.time` and `regents.place`.

## Files

| file | what |
| --- | --- |
| `route.js` | shape of the road, marks `A` (`A.gate` 356, the Front Gates), the drive behind the start (`DRIVE`, `CAMPUS0`) |
| `academy.js` | the present school, taken over from `../keep-up/academy.js` surface by surface into daylight colours, with the east front, forecourt, avenue and Front Gates; a change there changes it here too. `schoolByDay(place)` can lay it on any day road |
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

Build: `python3 -B ../../racekit/pack.py && python3 -B ../leo/squeeze.py ../regents/The-13th-Sign-The-Regents.html`. The squeeze gzips the rig, the street cars and the racing cars (48.8 MB to 41 MB); `unzip()` in build.js restores them before the kit reads them. A page packed without it still works, only bigger.
