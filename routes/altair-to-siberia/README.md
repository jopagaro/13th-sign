# Altair to Siberia

Saturday 14 October 2006, one in the morning. Not a race: Eli follows Aria's red car for 2,940 m, from the Altair Lounge through downtown, Lantern Row and the Old Quarter, under the freeway, over the canal and along the warehouses, and pulls in behind her outside Siberia. About three minutes.

In the Friday run (any `#m=` in the address) it follows Aries, which ends at the Long Pier, 4 km west along the waterfront. Since the polish round (docs/polish/WORLD-ATLAS.md row 11) the drive starts at Altair's block there too, as on its own: Aria has led him back along the waterfront to the club. (`pierShed()` in `landmarks.js`, which used to stand where the Altair front is, is kept but no longer built: `STORY` is false.)

Open `The-13th-Sign-Altair-to-Siberia.html`. It is a scene of its own: with nothing in the address it ends on the result card (Enter drives again, Esc goes to the title); with `#next=<relative url>` the picture fades after the arrival and the browser goes there.

Build: `python3 ../../racekit/pack.py --out The-13th-Sign-Altair-to-Siberia.html` from this folder.

| File | What it holds |
|---|---|
| `files.txt` | The route files in loading order |
| `world.js` | ROUTE settings, the line of the road, the street shader and its wet road, lamps, drawing |
| `landmarks.js` | The sign sheet and every building and set piece, district by district |
| `life.js` | Everything that changes during a drive: lights, tram, bridge, people, other cars' manners, Aria's texts, small sounds |
| `music.js` | The night-drive music |
| `src/towncar.py` | Copies the town car into `media/cars.bin`. The people on the pavements are the cast's, `racekit/media/cast/f_*` |

## What happens on the way

- **The lights** turn green as Aria comes up to them, all but the one at 610 m: the night tram crosses there and both cars wait.
- **The drawbridge** (1,880 m) is coming down. At a normal pace the wait is a few seconds. Somebody on a motorcycle waits at the far side and goes by.
- **Nobody can run either of them.** Every car, the player's too, is held to a speed it can stop from (`heldAt`), as the kit does at the parking bay.
- **Aria** keeps about 34 m ahead, stops when he is 150 m behind, and if he passes her she comes by again as soon as the pace allows.
- **The other cars** going the same way keep ahead of the two of them. One that ends up between them pulls in to the kerb (`manners`).
- **People** stand outside the Altair, the two cinemas, the hotel and Siberia, and walk on the pavements (`passersBy`).

## Aria's texts (draft)

All in the table `ARIA` in `life.js`; `talkStep` says when each is sent, once in a drive. In the Friday run a global `roadSay()` takes the lines instead and no panel is drawn; the two opening lines are then left out.

## The wet road

`mirrorStreet` in `world.js` draws the street upside down into a 480 x 270 picture and smears it twice. `wetLook` in the road shader lays that on the ground: puddles keep some of its shape, plain asphalt only streaks of colour. Turn it up or down with the last factor in `wetLook`.

## Numbers to turn

`WAIT` (stop lines, how far the bridge stands open), the bridge's lead time (`12.8` seconds in `lifeStep`), `traffic` in ROUTE.
