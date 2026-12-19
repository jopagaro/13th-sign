# Keep Up

Friday, 11:00 PM. Eli's 911 against Vera's Ducati, from the steps of Redwood Academy to the kerb outside Altair. 8.77 km of racing, then about 130 m rolling to the stop.

Open `The-13th-Sign-Keep-Up.html`. After the finish it goes on to `../../altair-street/The-13th-Sign-Altair-Street.html`, unless the address carries its own `#next=`.

Build: `python3 ../../racekit/pack.py` from this folder. `--out NAME` writes a trial build somewhere else.

| File | What it holds |
|---|---|
| `files.txt` | The route files in loading order |
| `route.js` | Marks along the road, bends, grades, widths, fog, ROUTE settings, the duel with Vera, where traffic is met |
| `academy.js` | The Academy's buildings and grounds |
| `pass.js` | Drive, gates, Summit Gas, redwoods, trestle, Raven Cut, creek bridge, Lantern Point, the Giants, distant view of the city, road signs |
| `tunnels.js` | Approach, both mountain tunnels, Widow Gorge, Harbour Heights |
| `bridge.js` | Ascension Bridge, the bay and its far shores |
| `city.js` | Off-ramp, downtown Port Aurelia, the Altair block |
| `world.js` | Geometry kit, materials, sky, lamps, wet road and bay reflections |
| `build.js` | Puts the road together; `setupRoute()` |
| `pilot.js`, `shots.mjs` | Scripted driver, stills, frame timing and full-drive check (`SHOTS`, `PERF`, `DRIVE=1`) |
| `story.js` | The step in the Friday run: acts only when the address has `#m=friday&s=keep-up` (see `../../systems/`) |
| `media/`, `src/` | Parked cars and the script that made them; `media/hall.png` is the shared picture with the tower clock set to eleven |

`setupRoute()` wraps the racekit function `fresh` for this road only: it keeps half the evenly laid-out traffic on the bridge. The cars on the pass and downtown are met at chosen places (`MEET` in `route.js`), and Vera reads the player (`DUEL`).

While the page loads, `warmUp()` in `build.js` draws hidden frames along the road and every piece of scenery once, so nothing is compiled or uploaded during the race.

Credits shown on the title screen: see `../../cars/README.md`.

## In the run

`story.js` acts only when the page is opened as the mission step `keep-up` (`#m=friday&s=keep-up`). It holds the chapter card until the road is ready, shows the objective for the first seconds, keeps the result in the flag `race.won`, and goes on to the street outside Altair whether he won or lost. `files.txt` packs the mission layer from `../../systems` with the road.
