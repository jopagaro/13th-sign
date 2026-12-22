# Going Home

Friday night, 3:15 AM. Eli drives from Kessler Street in Port Aurelia back to Redwood Academy: approach road, Ascension Bridge, headland, Blackwood tunnels, Blackwood Pass, through the gates and up the drive to the forecourt. 5.8 km against a clock of 138 seconds. Charlie texts while the room check comes closer. Theo leaves first on his silver motorcycle (`THEO` in `world.js`, his rider packed by `rider:true` and `escort`) and turns off for his shortcut; the school page has him waiting, wet, in the car park.

The road used to end in the lane behind the kitchens. It now ends in the forecourt, so the school page goes on in the car park Eli left from; the lane and the kitchen yard still stand beyond the finish.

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
| clean | arrives with 14.6 s left, no contact (before the finish moved; not remeasured) |
| clumsy: late hands, wandering line | arrives with 11.9 s left, one touch (before the finish moved) |
| careful scripted (`routes/friday-pilot.test.js`), finish in the forecourt | arrives with 2.1 s left |
| careful, never above 33 m/s | fails, 1.4 km short |

The card after a failure restarts with Enter; after an arrival the next page opens by itself. To make it harder or easier, change `limit` in `ROUTE`.

## Where things come from

Cars and drivers are the shared ones in `wt-game/cars` and `wt-game/racekit`; their credits are in those folders.
