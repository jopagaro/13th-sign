# Gemini

Saturday 14 October 2006, 2:00 AM. Cars against motorcycles, one 4,032 m lap of the docks at Port Aurelia from the door of Siberia and back to it. Eli rides; Gemma (blue bike), Aria (her red berlinetta) and Theo (silver bike) race him. First over the line wins.

Open `The-13th-Sign-Gemini.html`. It is a scene of its own: with nothing in the address it ends on the result card; with `#next=<relative url>` it fades and goes there, won or lost.

Siberia's front and the buildings beside it are `../kessler-street.js` (`KESSLER`), the same as on the drive and Going Home. The line is at Siberia's open bike door (s 4033 to 4038, on the right): the grid stands at it, and with `#next=` the race rolls on to s 4040 and stops there, door beside them.

Build: `python3 ../../racekit/pack.py` from this folder.

| File | What it holds |
|---|---|
| `files.txt` | The route files in loading order |
| `world.js` | ROUTE settings, the line of the road, ground and building shaders, lamps, reflections, haze, drawing |
| `landmarks.js` | Everything beside the road, district by district, and the painted sign sheet |
| `riders.js` | How the other three ride, boost for close riding, the order on the result card |

## How the others ride

`RIDERS` in `riders.js`. Each has a speed for every metre of the lap (share of grip, braking, top speed) and a share of the racing line; the kit's own opponent step does the rest.

- **Gemma** takes the racing line, carries speed through the bends, sits in slipstreams and steps out late. She is the one a fast player has to beat: up to about 3,250 m she trades places with them (`duel`, metres ahead along the lap, at most 6 % of her pace either way) and has a boost of her own. After that she rides her own race (`match`) and the better one wins.
- **Aria** has the fastest car on the straights, brakes first and leaves the inside open.
- **Theo** leaves the line first, changes lane all the time and runs wide in two or three bends, different ones each race.

Aria and Theo ride to about three quarters of the player's own level and ease off or press with the distance; that help fades out between 900 and 500 m from the line. To make the finish harder raise the second numbers of `match` (Gemma) or `m` (the other two), .005 at a time.

Manners, all in `riders.js`: `seeTraffic` (round a car, through a gap, or in behind the player; the oncoming driver pulls over as well), `leaveRoom` (they keep their own strip beside the player, lift on the outside of a bend and ride round a fallen player), `shiftOver` (the last half metre). A touch with a car never costs a rival more than a quarter of their speed at once.

## Riding

- Boost comes back in a slipstream and for close passes: more along a wall, most for going between two of them.
- Yellow boards with three, two and one bars count down to the right-angled bends.
- Six traffic cars are met on the straights (`traffic.meet`), never in a bend.
- A lane change takes about a tenth less time than on the other roads (`BIKE.BK` in `setupRoute`).
- `rider:true`: everyone on a bike has the skinned rider, as in Keep Up.

Test hooks, only with `?test` in the address: `window.blocked` lists anything solid inside the barriers; `window.nocull=1` draws everything at any distance.
