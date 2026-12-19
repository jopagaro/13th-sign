# Keep Up

Friday, 11:00 PM. Eli's 911 against Vera's Ducati, from the steps of Redwood Academy to the kerb outside Altair. 8.77 km of racing, then about 130 m rolling to the stop.

Open `The-13th-Sign-Keep-Up.html`. After the finish it goes on to `../../altair-street/The-13th-Sign-Altair-Street.html`, unless the address carries its own `#next=`.

Build: `python3 ../../racekit/pack.py` from this folder. `--out NAME` writes a trial build somewhere else.

| File | What it holds |
|---|---|
| `files.txt` | The route files in loading order |
| `route.js` | Marks along the road, bends, grades, widths, fog, ROUTE settings, traffic thinning, Vera's give-way rule |
| `academy.js` | The Academy's buildings and grounds |
| `pass.js` | Drive, gates, Summit Gas, redwoods, trestle, Raven Cut, creek bridge, Lantern Point, the Giants, distant view of the city, road signs |
| `tunnels.js` | Approach, both mountain tunnels, Widow Gorge, Harbour Heights |
| `bridge.js` | Ascension Bridge, the bay and its far shores |
| `city.js` | Off-ramp, downtown Port Aurelia, the Altair block |
| `world.js` | Geometry kit, materials, sky, lamps, wet road and bay reflections |
| `build.js` | Puts the road together; `setupRoute()` |
| `pilot.js`, `shots.mjs` | Scripted driver, stills, frame timing and full-drive check (`SHOTS`, `PERF`, `DRIVE=1`) |
| `media/`, `src/` | Parked cars and the script that made them |

`setupRoute()` wraps two racekit functions for this road only: `fresh` (fewer cars on the pass and bridge, none ahead in the player's direction near the finish) and `thread` (Vera eases off instead of stopping dead when an oncoming car boxes her in beside the player).
