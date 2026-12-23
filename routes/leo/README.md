# Leo

Saturday 14 October 2006, 11:45 PM to 11:59 PM. The square in front of City Hall in Port Aurelia: the cars and the two motorcycles stand in a fan, Eli's black F4 from Scorpio parked at its end, and Aria sits on the door of her red car. Leonardo makes his speech from the steps of the column with a flashlight, and Bianca drops her mother's scarf. Leonardo's car has already gone. Then eight are on the road: downtown, the waterfront, over the Ascension Bridge, once round the island at the top of Harbor Heights, back over the bridge and back to Altair. Eli in the red Porsche is one of them for seven kilometres. At Altair the cars and bikes pull in at the kerb, Leonardo tells him how it was, and everybody goes in. Eli stays outside.

The page is `The-13th-Sign-Leo.html`. Open it with `#alone&m=saturday&s=<step>`; without `m=` (or with `?test`) it is the race alone with the kit's card. It plays three steps of the mission `saturday`. `WIRING.md` has them for `../../systems/saturday.js`. Until they are there, `story.js` adds them after Scorpio.

| step | time | what |
| --- | --- | --- |
| `leo-plaza` | 23:45 | on foot in the square. First the boys' texts from 11:20 arrive (`boys-tonight`; the phone is on until everyone goes to the cars). Then `sat-car-or-bike`, if Scorpio's page has not played it: Bianca has driven the Porsche over from Orpheus and gives Eli its keys; the bike stays parked. Then Aria on her car's door (`sat-aria`, E to talk). Then the speech: Leonardo's torch comes on, everybody turns to him, and the camera finds each speaker (`sat-speech`, up to the `bianca-scarf` cue). Everyone walks to their car or bike round whatever stands in the way: the driver's door opens, they turn, sit down into the seat, swing in, and the door shuts; Gemma and Scarlett swing a leg over and sit on, bareheaded, and stay sat there until the camera is off them; only then is the kit's rider there instead, helmet on, sat up with the left boot down (the kit's own pose for a rider stopped on the grid, so the race takes over the same rider at the scarf). The camera is on Eli's door while he gets in. Leonardo comes down off the steps and runs for his car. Bianca waits for the front row, then walks out in front of the fan (left of Leonardo's car, clear of his door). "When I drop it, or when it lands?" At `leo-goes`, the yellow car pulls out round her and away up the street. The scarf falls, turning, and lands |
| `leo` | 23:50 | the race (`road: leo` on channel 13). There is no countdown: the scarf is the start |
| `leo-after` | 23:58 | outside Altair. Everyone parks at the kerb, and the camera comes in close while they get out: doors open, out, doors shut, and the riders swing off and put their bikes on the stands. A rider takes the helmet off once stopped at the kerb and the camera is elsewhere (`bareOnBike`): from then on it is the walker sitting on the bike, and that is who swings off. Eli gets out of the Porsche last. Leonardo comes over (`won` or `lost`) and goes in, and so do the others but Aria and Coralie. They wait on the pavement by the doors; E to talk (`sat-wheres-vera`). At `they-go-in` they go in, and the doors let out the noise for a moment. Eli is left by the Porsche; the clock goes to 23:59 and the step ends (Virgo is next, 1:00 AM, outside Altair) |

Flags: `leo.won` (1 if Eli crosses the line before Leonardo), `leo.time` (s) and `leo.place` (1 to 8).

## Build

From this folder: `python3 -B ../../racekit/pack.py && python3 -B squeeze.py`. `squeeze.py` gzips the big meshes (the rig, the street cars and the three racing cars, listed in `data.gz`); `setupRoute` in `build.js` unzips them before the kit reads them. The page is about 39 MB (44.9 MB without the squeeze, which still works). The people (`data.cast`) are not gzipped: `rider.js` reads them as the page's code loads.
- **Doors.** `doors.js` cuts each driver's door out of the 911 (the player's rig and Coralie's, `red`) as `../cancer` does, and out of the V10, the tourer and Aria's berlinetta along their own shut lines (`clipCut`): the panel, door card, window and its trim, drawn by itself while open and swung about its front edge. `getIn`, `getOut`, `clear_` and `route` (a way round the cars on a half-metre grid) are in `story.js`.
- **People.** The people on foot are the new cast with their own skeletons and clips, made by `cast.py` into `../../racekit/media/cast/l_*`: `l_eli` (tuxedo, gloves), `l_aria`, `l_leonardo`, `l_bianca`, `l_gemma`, `l_coralie`, `l_grant`, `l_alexander` and `l_scarlett`.
- **Drivers.** At the wheel, Eli is `eliopen` (the tuxedo with the tie off and the collar open, as on foot and in Virgo). The others drive as the kit's street drivers (`man1`, `man2`, `woman`; Aria is `aria`). `cast.py` also makes `ld_*` drivers with their own faces, but they are left out to keep the page under 45 MB.
- **On the pavements.** Six of Keep Up's people stand on the pavements, Altair's doorman among them (`folks`). `folk:true` would pack all thirty and push the page past the limit.

## Files

| file | what |
| --- | --- |
| `ku.js` | Keep Up's road (`../keep-up/route.js`), renamed: `kAt`, `kHeading`, `kHeight`, `kTrack`. While `KU=1`, `at`, `heading` and `height` are Keep Up's, so its city, bridge and tunnel code builds unchanged |
| `line.js` | Leo's own line of metres, on Keep Up's road. Race metre 0 is the square (Keep Up's metre 8470). The out leg runs Keep Up backwards, on the left-hand side (`x = -kx`), to Harbor Heights, where the island is a loop solved so it ends in the far lane. The back leg runs Keep Up forwards, on its own side, to the line at Altair (Keep Up's metre 8770) and on to the kerb. The two sides are kept apart on the bridge and its ramps by `latAt`. `toKU(s, x, yaw)` turns a point of Leo's into Keep Up's |
| `kworld.js` | Keep Up's world (`../keep-up/world.js`), with the lamps of the player's car turned round on the out leg (`KDIR`) |
| `places.js` | the fan in the square (`FAN`), the kerb places at Altair (`SLOT`), the island (kerb, grass, lamp, chevrons, ONE WAY boards, arrows) and the green ROUNDABOUT boards before it, and the sign sheet repainted for this road |
| `world.js` | `ROUTE`: seven opponents (Leonardo, Aria, Grant, Coralie, Alexander in cars; Gemma and Scarlett on motorcycles), the drivers, the walkers, the sections. Leonardo's car is the kit's silver V10 coupe, made yellow at load |
| `build.js` | `buildRoad()` builds Keep Up's tunnel, headland, bridge and city on Keep Up's line, then the island. `drawEnvironment()` draws Keep Up's world from the Keep Up point of the car |
| `people.js` | the people on foot (`person`, `walkTo`, `stepPerson`, `drawPeople`), where they may walk (`free`, `blocks`), the cars standing in the fan (`CARS`, `parkedInView`), the scarf |
| `story.js` | the steps, the speech, the cameras, the race (the pack's pace, Alexander's wrong turn, the radio, the finish), the parking at the kerb, and the end on foot |
| `pilot.js` | a scripted driver for tests (not packed): `pilot(S, m)`, `autopilot(m, cap)` |
| `cast.py` | the people on foot, from the new cast |

## The race

- **The pack.** Each of the seven has a place relative to Eli (`PACK`): Leonardo 34 m ahead, the others between 13 m behind and 20 m ahead. Each runs at the road's own pace, less for the bends, and never faster than Eli plus what closes the gap to its place. So a clean drive keeps the pack round the Porsche all the way, swapping places. A slow drive sees them go: they never drop below four fifths of the road's pace, whoever is behind. In the last kilometre everyone goes flat out, except Leonardo, who is waving at the pavements (0.97 of the road's pace).
- **The island.** Everyone slows for it in good time. On the way out, the green boards at Harbor Heights say ROUNDABOUT · BACK TO DOWNTOWN, a chevron board marks its nose, and arrows on the road and ONE WAY boards show the way round. The island is to the left, as Aria says on the radio at 41 %. The map in the corner shows the whole loop, with gold arrows, from 260 m before it.
- **Alexander** goes straight on at the corner at Meridian Street (`ALEX`). He is gone for a while, then comes back in from a side street on the right, a few blocks on, ahead of somebody.
- **The finish.** The finish is the line in the street at Altair. A racer over it before Eli leaves the kit's race and slows to its place at the kerb. The race ends when Eli crosses. He has won if Leonardo has not crossed yet. Then the camera goes over to the far pavement while the Porsche pulls in.

## Pilot runs

Scripted driver, driving through the kit's own input:

| pilot | result | time | place |
| --- | --- | --- | --- |
| clean (m 1.12, full throttle where the road allows) | with the pack all the way, places 1 to 7 as they swap; passes Leonardo in the last kilometre and wins by 22 to 27 m | 164.6 s | 3rd |
| middling (never above 46 m/s) | with the pack to the bridge, then a few hundred metres behind; Leonardo is over the line first | 184.5 s | 8th |
| sloppy (never above 33 m/s, no boost) | the pack is gone before the bridge; last, more than a minute behind | 242.1 s | 8th |

A racer that is over the line parks at its place at the kerb, so the street at Altair fills up as the others arrive. The won or lost lines then play outside Altair, on foot. The sloppy and middling runs hear "Did you see it? From the back?" and the clean run hears "You saw that! Everybody saw that!"

## Rough

- The V10, the tourer and the berlinetta have no door parts of their own: their doors are cut out along the shut lines drawn in their bodywork (`clipCut` in `doors.js`), triangles cut in two on the line, and the back edge is carried on up through the glass to the roof. So the panel, the window, the trim along it and the door card swing together and leave an opening of the same shape. On the V10 and the tourer the door's back edge is behind the little black post in the side glass, so the post goes with the door and a narrow strip of the fixed glass behind it too. The cut ends are open: looking along an open door you see the inside of the door card's edge.
- Gemma and Scarlett sit on in the walkers' sit, then the kit's riders take their place, helmets on. The change is made only while the camera is off them (`unseen` in `doors.js`). At Altair a rider who comes in after Eli parks in sight; then, as everybody gets out, the camera first looks back along the kerb at Leo's and Aria's doors, the helmets come off behind it, and the riders swing off once theirs is off (`outAtKerb`, `lookBack` in `homeCam`). If a helmet is somehow still in sight after 6 s, the rider changes in sight, as before.
- The engine heard on foot is the Porsche's: silent while it stands empty, idling once Eli is in, off when he gets out. The other cars are not heard off the road.
- Leonardo's car is the V10 coupe in yellow, not a Murciélago.
- The square is Keep Up's (the column with the star). Scorpio now finishes in the same square: Eli's bike stops at Keep Up's metre 8479, where `FAN.black` parks it.
