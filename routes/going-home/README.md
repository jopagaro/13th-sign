# Going Home

Friday night, 3:15 AM. Eli drives from Kessler Street in Port Aurelia back to Redwood Academy: approach road, Ascension Bridge, headland, Blackwood tunnels, Blackwood Pass, the school drive and the service lane behind the kitchens. 5.9 km against a clock of 148 seconds. Charlie texts while the room check comes closer.

## Build

From this folder: `python3 ../../racekit/pack.py`. It writes `The-13th-Sign-Going-Home.html`. Add `#next=page.html` to the address to go on to another page after the arrival.

## Files

| file | what |
| --- | --- |
| `landmarks.js` | signs, city, bridge, tunnels, forest, pass, Academy, service yard |
| `world.js` | the route, its settings (`ROUTE`), light, ground, the few other cars, the climb, Charlie's texts (`NOTES`) |
| `music.js` | hands over from the lead-in to the loop |
| `media/` | `intro.mp3`, `music.mp3` |

`files.txt` gives the loading order. Nothing here needs a change in `racekit/`.

## The clock

Driven with real key presses, at 60 frames a second:

| driver | result |
| --- | --- |
| clean | arrives with 14.6 s left, no contact |
| clumsy: late hands, wandering line | arrives with 11.9 s left, one touch |
| careful, never above 33 m/s | fails, 1.4 km short |

The card after a failure restarts with Enter; after an arrival the next page opens by itself. To make it harder or easier, change `limit` in `ROUTE`.

## Where things come from

Cars and drivers are the shared ones in `wt-game/cars` and `wt-game/racekit`; their credits are in those folders.
