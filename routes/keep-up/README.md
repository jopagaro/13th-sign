# Keep Up

Friday, 11:00 PM. Eli's 911 against Vera's Ducati, from the lane outside Redwood Academy's Lodge Gate (the bottom of the student car park, where the courtyard scene leaves him in the car) to the kerb outside Altair. 8.77 km of racing, then about 130 m rolling to the stop. The stop is the street on foot's first picture: the 911 pulls in to the kerb in front of Aria's red car, Vera's Ducati comes in behind him (if she was ahead she waits and lets him by), the kerb cars and the doorman are the street's (`route.js` `KERB`, `city.js` Altair's kerbs).

**This is the city road.** The Academy has two ways out (`../../docs/CAMPUS.md`, "The two ways out"): this one, the Lodge Gate and the redwood lane past Summit Gas to Port Aurelia, which Going Home comes back up at 3:30 AM; and the Front Gates at the end of the maple avenue in front of Main, the bay road, which the Regents take on Saturday. Both are built from `schoolGrounds()` in `academy.js`; its options (`front`, `avenue`, `gates`, `lane`, `only`, `split`) add Main's east front, the forecourt and the avenue for the roads that need them, and with none it is this start, unchanged.

Open `The-13th-Sign-Keep-Up.html`. After the finish it goes on to `../../altair-street/The-13th-Sign-Altair-Street.html`, unless the address carries its own `#next=`.

Build: `python3 ../../racekit/pack.py` from this folder. `--out NAME` writes a trial build somewhere else.

| File | What it holds |
|---|---|
| `files.txt` | The route files in loading order |
| `route.js` | Marks along the road, bends, grades, widths, fog, ROUTE settings, the duel with Vera, where traffic is met |
| `academy.js` | The start: the Academy as he has just walked it, seen from outside the Lodge Gate. Car park walls, gate piers and open gates, the Lodge, the gatehouse with the quad lit through its arch, the south range, Main's south end, North Hall, the clock tower's top at eleven. Positions, sizes and colours from `../../docs/CAMPUS.md` and `../../courtyard/` (campus x, y map to road -1 - x, -65 - y). Also the Gothic brick of the two houses along the drive in `pass.js` |
| `pass.js` | Drive, gates, Summit Gas, redwoods, trestle, Raven Cut, creek bridge, Lantern Point, the Giants, distant view of the city, road signs |
| `tunnels.js` | Approach, both mountain tunnels, Widow Gorge, Harbour Heights |
| `bridge.js` | Ascension Bridge, the bay and its far shores |
| `city.js` | Off-ramp, downtown Port Aurelia, the Altair block |
| `world.js` | Geometry kit, materials (30-34 are the campus brick, slate, windows, clock dial and gilding), sky, lamps, wet road and bay reflections |
| `build.js` | Puts the road together; `setupRoute()`. Also this road's own opening camera (`OPEN`, `openingShots()`): 0 to 4.4 s from the clock tower over the lit gatehouse down to the Porsche, and the angle of Vera's two close shots. The courtyard's last camera move ends on the same view (`crane` in `../../opening/main.js`) |
| `pilot.js`, `shots.mjs` | Scripted driver, stills, frame timing and full-drive check (`SHOTS`, `PERF`, `DRIVE=1`) |
| `story.js` | The step in the Friday run: acts only when the address has `#m=friday&s=keep-up` (see `../../systems/`) |
| `media/`, `src/` | Parked cars and the script that made them; `media/hall.png` is the shared picture with the tower clock set to eleven |

`setupRoute()` wraps the racekit function `fresh` for this road only: it keeps half the evenly laid-out traffic on the bridge. The cars on the pass and downtown are met at chosen places (`MEET` in `route.js`), and Vera reads the player (`DUEL`).

While the page loads, `warmUp()` in `build.js` draws hidden frames along the road and every piece of scenery once, so nothing is compiled or uploaded during the race.

Credits shown on the title screen: see `../../cars/README.md`.

## In the run

`story.js` acts only when the page is opened as the mission step `keep-up` (`#m=friday&s=keep-up`). It holds the chapter card until the road is ready, shows the objective for the first seconds, keeps the result in the flag `race.won`, and goes on to the street outside Altair whether he won or lost. `files.txt` packs the mission layer from `../../systems` with the road.
