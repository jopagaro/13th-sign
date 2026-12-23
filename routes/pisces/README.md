# The Long Way Home (Pisces)

`The-13th-Sign-Pisces.html`, step `long-way-home` of Sunday (`../../systems/sunday.js`). The last race of the game: 2:00 AM to 7:20 AM,
Eli's red 911 against Marina's silver car (Aria's model in silver, as on the Elysium and observatory pages), from the observatory's gate on top
of Conrad's mountain to Redwood Academy. Words: `../../writing/sunday` (road `long-1-mountain` to `long-6-pass`, text `long-texts`).

Build: `python3 ../../racekit/pack.py --out The-13th-Sign-Pisces.html` from this folder. `files.txt` lists the load order.

## One road made of six

| leg | metres (s) | what | joined to the next inside |
| --- | --- | --- | --- |
| 1 | S0 (about -10790) to the fog | Conrad's road the other way (`../capricorn/mountain.js`, MTN), from the observatory's gate down into the fog | a fog bank (2:20 to 2:25) |
| 2 | docks | Kessler Street as Gemini drives it (`../going-home/landmarks.js` street(), built along this leg by `transplant` in legs.js), Siberia, then the yards and cranes | the pier shed (2:38 to 2:50) |
| 3 | waterfront | the promenade, Altair and its crowd | a tunnel through the headland (3:05 to 4:40) |
| 4 | coast | the beach (Coralie), Grant's gate and the dogs, Alexander's GT, the cliffs; no lamps; first light behind the hills | sea fog (4:56 to 6:05) |
| 5 | 560 to 2850 | Going Home's road from its bridge approach on, unchanged: the bridge, the toll, the first tunnel | the last tunnel (7:02) |
| 6 | 2850 to 5480 | Blackwood Pass up to the Academy gates (the flag); Vera from the last tunnel; the sun at 4822 | |

From metre `JB` (560) on, the line is Going Home's own, the same shape in the same place, so its bridge, mountain, pass and school are
built from it unchanged (`../going-home/landmarks.js`, `../going-home/school.js`, `../keep-up/academy.js`). Before JB the line is this page's
(`LEGPLAN` in world.js), turned and placed so that it runs into JB. The legs overlap in space; each is drawn only while the car is on it
(`ZN` zones in world.js, `zoneRun` in legs.js), which is what lets a join change the whole world.

The kit counts the start as metre 0; this race starts at S0. `story.js` puts every fresh start there, and until the lights metres -60 to 320 of the
line are a copy of the gate's (`introTrack` in world.js), so the kit's crane shot is over the gate.

## Light and time

`clockAt(s)` (legs.js) is the clock at every metre; the HUD clock and Sign13's time follow it. `dawnAt` (world.js) is how far the dawn has got:
a glow behind the hills from 4:25, grey on the bridge, the sun up at 7:18 where the pass comes out of the trees. `lightAt` lays the dawn over each
leg's own night air (`AIR` in legs.js) and Going Home's.

## The end

The flag is the Academy gates. Both cars roll on up the lane to the turnout short of the Lodge Gate, where `../../opening/monday.js` finds them
(TURN: Eli at campus (-1.5, -70.6), Marina at (1.7, -71.1), a little over a metre between them). The Lodge Gate is shut (Keep Up's open leaves are swung shut as schoolGrounds builds
them, along.js), Pembroke is in his chair in front of it, the Jaguar beside it; the tower clock says ten past seven. Marina's won or lost lines
are said, then the camera goes up to SHOT.tower (campus eye [1.2, -79.5, 2.3], at [16, -8, 19], fov .62), the picture `gates` starts from.
Flags: `pisces.won`, `long-way-home.won`, `long-way-home.time`.

## Test

`pilot.js` is the scripted driver (not packed); with `var halfW=s=>roadLimit(s),roadEnd=trackEnd` it drives this road.
