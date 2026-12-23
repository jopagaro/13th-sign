# ARIES: the waterfront race

Saturday 14 October 2006, 12:10 AM, after rain. Aria Bellini races Eli from the kerb outside Altair to the end of the Long Pier. One against one, 4.0 km, about 1:17 to 1:30. A scene of its own: it opens, retries and ends without any other page.

## Build

From this folder: `python3 ../../racekit/pack.py --skip hall` writes `The-13th-Sign-Aries.html` (one file, opens from disk). Everything not listed here comes from `../../racekit` and `../../cars`.

| File | What |
| --- | --- |
| `world.js` | `ROUTE` and `DUEL` (the race), the line of the road, materials, baked lamp light, the mirror pass for the wet road, drawing |
| `landmarks.js` | the painted sign and facade sheets, and everything beside the road, district by district |
| `pilot.js`, `shots.mjs` | test driver and picture taker, not part of the game |

## The road

It starts on Marlowe Street at Altair's kerb, the same block as the end of Keep Up and the street on foot (`landmarks.js` `marlowe`, `world.js` `ALTAIR`): the low black house, its neighbours, the parked cars, the doorman, the 911 where he left it and Aria's red car 9 m behind it. That block is two-way; both cars pull out of the parking lane and she goes by him before the lights at 110 m. From the lights it is a one-way boulevard of four lanes, city on the left, bay on the right. Altair (0 m), the freeway (335), the Embarcadero (690), Pier Row (1190), Ferry Terminal (1650), the marina (2190), Ascension Bridge (2640), Cannery Market (2990), the sea wall (3330), finish (4000). Nothing needs the brakes if the line is right; chevrons stand on every bend.

**The Ascension Bridge is Keep Up's own** (polish round, 23 Dec). At 2790 ("Under the Bridge") the road runs along the city's shore beneath the bridge's south end. `files.txt` lists `../going-home/kroad`.
- `world.js` `buildRoad` places Keep Up's bridge with `KROAD.placePart`. Keep Up's metre 6092 on the bridge's axis stands over this road's centre at `BRIDGE_S`. The bridge goes inland on the left and out over the bay on the right, with Keep Up's sea level on this road's `SEA`.
- `KROAD.buildPart` builds it with Keep Up's own `bridge.js`: both anchorages, both towers, cables, deck, lamps and the off-ramp viaduct. The south anchorage stands 50 to 92 m inland on the left.
- `drawEnvironment` draws it with `KROAD.drawPart`, in the picture and the wet road's mirror.
- The road's own twin-deck truss bridge is gone. `landmarks.js` `bridge()` now only keeps the anchorage's ground clear and lights the road under it.
- After an edit to `keep-up/bridge.js`, run `python3 -B ../going-home/kroad-src/gen.py`, then pack this road too.

## The race

- **Aria** drives her red car. Up to 2950 m she keeps to a script of gaps measured from the player (`DUEL.script`), so the lead changes hands and she stays in the picture, mostly within 20 m. After that she drives her own race and the better driver wins.
- Simulated over 100 runs each: careful drivers win about 3 in 10, average ones 6 in 10, fast ones 9 in 10.
- To tune: `pace` makes the finish harder, `mercy` keeps slow players nearer (higher is kinder), `chase` how much of a fast player's pace she finds.
- **Traffic** drives with you in the two outer lanes, plus one car in a middle lane at about 1080 m and one at 2560 m. It thins out on the sea wall so that the last 300 m are clear. The layout is the same on every try and can be learned. A square hit costs about a second, a third of the kit's price: `KNOCK` in `world.js` shunts the struck car clear and gives part of the speed back.
- Both cars are red, and Aria's paint is the model's own: it must not be changed. What tells her apart is light: `HERS` in `world.js` sets how much falls on her body, her wheels and her four round tail lamps. The HUD gives her gap. The kit's burgundy traffic is repainted slate blue here so that no other moving car is red.

## Hand-off

`#next=<relative url>&from=<scene>` starts the race at once and, after the flag, lets both cars roll to the pier end (4140 m), where Aria pulls up level with him on his window's side, before going on with `from=aries&won=..&time=..&place=..`. Without `next` the result card offers Enter (again) and Esc (title).

## Things to know

- Scenery is built twice in the same order (`K.pass` 0 collects lamps and plots, 1 writes geometry). Anything random inside `if(K.pass)` must use `rn2` or `pick2`.
- The mirror picture is drawn every frame into its own framebuffer, 800 by 450. Aria and the traffic are in it up to `MIRROR.far` metres (about 0.4 ms at most); the player's car is not, and the glow of its lamps on the road comes from the kit.
- `stop` is only set when the page has a `next`: the kit freezes a stand-alone page with `stop` before its result card appears.
- Picture sheets are painted on canvases in `landmarks.js`; every name on a sign is invented.
- `world.js` wraps two kit functions: `raceStep` (cost of a hit, the stop side by side) and `take` (so that the mirror knows where the cars are). Other scripts may wrap them again.
- The streetcar rails in the first street are only paint in the road shader; they end before the corner at 205 m.
