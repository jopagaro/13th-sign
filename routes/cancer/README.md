# Cancer

Saturday 14 October 2006, 12:20 PM to 2:50 PM. Eli and Charlie walk up from lunch at the Crab Pot to their cars at the kerb in Ellery Cove and drive along the coast to the Solarium, Coralie's lunch on one deck over the sea. On foot there: a change of clothes in the cabins, hello on the deck, Kevin at the grill, Tess by the pool, the cream car under its sheet. Then the race, tops down: the Solarium to the lighthouse and back, 4 km, about a minute and a half. Then the parking, Charlie asleep, and away.

The page plays four steps of the mission `saturday` (`../../systems/saturday.js`), one after another in one picture without a cut:

| step | time | what |
| --- | --- | --- |
| `coast-road` | 12:20 | the two cars roll out of Ellery Cove at 11 m/s as the Regents page left them (Eli in front, Charlie 18 m behind, both in last night's clothes); the first picture is that page's last, a look down on open water from out over the shore to the left of Eli's car, with no land in it (`SEA`, the same on both pages; the Regents page turns its bay into this page's sea as it gets there), and the camera comes down behind him (`ROLL`, `seaView()` in `story.js`); then the player drives; `julian-coralie` comes at 12:24; both cars turn into the parking |
| `solarium` | 12:30 | on foot (title *Cancer* over the picture): still in last night's clothes up the steps and along the deck to the changing cabins in the pool house (E at his door: it opens, he goes in, it shuts, it opens and he comes out in his day clothes; Charlie does the same next door), then `sat-beach-hello` where Coralie meets them, `sat-kevin`, `sat-tess`, `sat-no-roof` |
| `cancer` | 1:40 | the race (`road: cancer` on the radio) |
| `cancer-after` | 1:45 | back in the parking: the end of the radio talk (`won` or `lost`) on foot; then the camera looks up the coast while the clock goes to 2:15 (Charlie lies down on his lounger out of the picture meanwhile) and comes back; `sat-leave-charlie`, `vera-fed` at 2:20, the drive out; well up the road the camera rises over the coast, the clock goes to 2:50 and `charlie-woke` comes; then the hand-over to Taurus |

The Regents page plays the walk from the Crab Pot's table to the cars, Tripp (with Brooks) and Sebastian turning in the street and going back the other way, and Eli and Charlie pulling out and driving out of the village (`leaveTable()` in `../regents/story.js`); it hands over (held picture, `next=`) with the camera turned to the water beside Eli's moving car, and this page begins with the same picture and the same pace, so the drive goes on here at Ellery Cove's end of the coast road. (The old start, both cars parked at a kerb and the two walking up, is still in `story.js` as `coast-road-kerb` but no step uses it.) `#alone&m=saturday&s=<step>` opens any of the four. Without `#m=` it is the race alone, with the kit's own result card.

It sets the flags `cancer.won` (1 or 0) and `cancer.time`.

## Build

From this folder: `python3 -B ../../racekit/pack.py`. The people are made with `castkit/race.py` (the walkers `w_eli`, `w_charlie`, `w_coralie`, `w_tess`, `w_elinight`, `w_charlienight` and the drivers `eliday`, `charlieday`, `coralie` were added for this page; see `walker()` there; on the drive there Eli and Charlie are the Night drivers `eli` and `charlie`).

## The road

One line of metres. 0 is the Solarium's turn; the race goes out to the lighthouse, once round the point, and back on the same road (`route.js`: past `A.k` a point of the road is `finish - s` on the way out, the other way).

| metres | place |
| --- | --- |
| -1000 to 0 | the coast road from Ellery Cove (the drive there; not raced) |
| 0 | the Solarium: start and finish |
| 0 to 400 | Gull Bluff, the road climbing over the sea |
| 400 to 890 | to the dentist's white house (*Wave!*) |
| 890 to 1180 | down to Cypress Point |
| 1180 to 1885 | the low road to the lighthouse |
| 1885 to 2155 | round the lighthouse, one wide lane, one way: in on the left arm, clockwise round the lawn (the light on the right), out on the other arm |
| 2155 to 4040 | the same road back |

## Coralie

One car against one: Coralie in her Turbo Cabriolet, Eli in her mother's cream one. She is quick everywhere (her pace is about 7 % over the kit's standard), a little quicker still when he is on her bumper or ahead of her, and she eases only when she is far in front. When he closes on her she takes the middle of the road once and holds it for about four seconds. In the hidden tests a scripted driver on a clean line won by 2.4 m (1:32.69) and a more careful one lost by 2.1 m (1:37.05): to beat her, drive well; she is never far away either way. `drive()` in `story.js`.

## The words

All the words are in `../../writing/saturday` (`SCRIPT.md`, and the same as data in `dialogue-saturday.js`), used as written. **They are a draft, for the user to read and change.** The race talk is `road: cancer`: the grid lines over the start, the marks at 6, 22, 43 (Coralie: round the lighthouse, keep it on your right; added 22 Dec), 48 and 72 % of the way (at 48 % two horns and then the lighthouse's own), `near`, `pass`, `back` when they happen, and `won` or `lost` said on foot in the parking after it (with the hug and the bread). Charlie has the third radio on the deck.

## On foot

WASD or the arrows walk (the camera's way), Shift runs, E talks or gets in the car. The camera follows behind and a little above and turns after him; while two people talk it looks at both from the side that is clear. `SOL` in `places.js` holds the deck (the walls, the pool, the grill, the bays); `free()` in `people.js` keeps everyone on the deck, the steps and the parking and off the tables, loungers, cars and each other. Who walks where and what is said in which order is `beat()` in `story.js`; the guests (`d_*`) stand and talk where `GUESTS` in `people.js` puts them.

- Coralie comes down the steps with the tongs when he gets near them. On the cue `charlie-ice` Charlie carries ice from the pool house to the cooler by the grill until he finds Tess.
- `sat-tess`: on `charlie-pool` he walks into the pool in his clothes; on `charlie-under` he goes under, comes up, and climbs out by the ladder.
- `sat-no-roof`: on `cream-cabriolet` the sheet comes off the cream car (it goes at once).
- Eli and Charlie arrive in last night's clothes, as they sat at the Crab Pot (`w_elinight`, `w_charlienight`), and change in the cabins (`CABINS`, `DOORS` in `places.js`; `cabin()` in `story.js`): the swap happens while the door is shut. After that they are in their Day clothes as the artist made them: Charlie's is a blazer.
- Charlie stands at the rail with the third radio through the race and after it; he is moved to his lounger only while the camera looks up the coast.

## The cars

Eli's red 911 is the kit's player car. The cream Cabriolet and Coralie's Turbo are the same rig with the roof taken off: `cabParts()` in `people.js` cuts the roof, the rear window and the side glass out of part 11 (roof, glass, seals and wipers) and keeps the windscreen and its frame. `mine()` swaps that part on the player's rig while he drives the cream car; the cream and the Turbo are painted (`CREAM`, `TURBO`), the red car is not (so it stays red in shade, see `dayCar()` in `day.js`). Charlie's coupe and the cars in the parking are the street meshes.

## The look (22 Dec)

Northern California, an October afternoon. What is drawn, and where:

- **The ground** (`land.js`, material 26 in `day.js`): every tile of the land is one coast shader. Gold grass that greens on the shaded side, coyote brush, ice-plant mats (a few pink), a dirt shoulder by the road; on the sea side a terrace, a steep cliff with dipping strata, hard ledges and runnels, then a beach or a rock shelf (`coastAt()`), a wet band and the swash. The cliff and shore band is cut in 2 m tiles so the strata read; the rest is coarse.
- **The sea** (`k==14`): finer chop, two swells, kelp beds, a deep colour that does not go pale. **The surf** is one ribbon along the waterline (`surfLine()`, `k==3` in `airPr`): sets of waves breaking in sections, trailing foam, lace on the sand. Ten sea stacks off the bluffs (`stacks()`), boulders on the shelf.
- **Trees and things on the land**: wind-bent Monterey cypresses (`cypress()`, groves at Cypress Point, windbreaks, a lone one on the bluff, nine round the lighthouse), oaks inland, a pole line with three sagging wires and transformers on the land side.
- **The Solarium** (`places.js`): a two-storey clapboard clubhouse with shutters, dormers, a brick chimney, a cupola with a crab weathervane; the bar with its awning and sign, the changing cabins with doors that open (`cabinDoors()`), a white balustrade with pots of geraniums, hydrangeas in the planters, a steel grill cart with smoke, the buffet dressed, towels on the loungers. Under the deck the club's beach (`solBeach()`): a stair down, umbrellas and towels, the lifeguard's chair, a dinghy, driftwood.
- **The lighthouse** (`lighthouse()`): a whitewashed conical tower on a stone plinth, door porch, stair windows, a gallery on corbels with its railing, a glazed lantern with the lens alight, a dome and ball, the horn; the keeper's two-storey house, the fog-signal building, the oil house, a washing line, the picket fence along the inside of the loop, the path to its gate, a flagpole.
- **Round the point** (22 Dec; the user found the loop confusing: the old picket fence was a circle round the light that crossed the road four times and stood across the way in like the end of the road). The fence now edges the inside of the loop 7.6 m from the road's middle (`pointFence()` in `places.js`), its two ends meeting on the nose between the way in and the way out, with a gate where the gravel path from the door meets it. `pointSigns()`: a concrete kerb along the inside edge from the nose; on the nose a board of three black chevrons on yellow pointing left with ONE WAY (arrow left) over it; big chevrons every 16 m round the outside behind the rail; a yellow diamond (the road going once round and back) 170 m before. The road's white edge lines now go on round the loop and draw the nose; no yellow in the middle there; a long white arrow on the tarmac every 45 m (`k==1` in `day.js`). Cypresses that stood on the road at the point are moved in towards the light. The map in the corner shows the whole loop with gold arrows from 200 m before it (`mapHUD` in `story.js`).
- **The sky**: a low marine layer lying out on the sea, brightest towards the sun; far hills shaded by aspect. Across the water five ridges of headlands (`far()`), each paler and bluer, ending in bluffs, their feet lost in haze.
- **Fog** (`fogs()`, `k==4` in `airPr`): thin banks lying on the water under the cliffs and a few wisps against the cliff faces, drifting; they fade when seen edge-on.
- **The verge** (`verge()`): grass tufts close along both sides of the road, standing on the verge strip, drawn only near (140 m).
- **Close up**: the keeper's house and the fog-signal building have green shutters, sills and corner boards; the oil house is whitewashed brick with an iron door. The wall under the deck is weathered (streaks, wet green-black at the foot). The tables have pleated cloths; the buffet has a runner, sourdough, prawns, corn, a salad, a cheese board and a chafing dish.

Peak in a hidden Chrome: about 1.0 to 1.3 GB, 60 fps; about 336 000 quads in 894 chunks.

## Files

| file | what |
| --- | --- |
| `route.js` | shape of the road (the loop round the lighthouse closes by itself), marks `A` |
| `day.js` | the Regents' daylight kit, copied and changed: the sun a little lower, the colours a little less strong, pool water, cloth, sand, and chunks that can be hidden (the sheet) |
| `land.js` | the ground and coast (`coastAt()`), slopes, scrub, cypresses and oaks, poles and wires, the surf line, sea stacks, the edges of the road, the sea |
| `places.js` | the Solarium (`SOL`) and its beach, the cabin doors, the lighthouse and its station, the houses, the boats |
| `people.js` | everybody on foot, the cars standing about, the roofless rig |
| `story.js` | the link with the mission, the phases (drive, park, walk, race, home, after, away), the talks, Coralie, the radio, the cameras |
| `world.js`, `build.js` | `ROUTE`; puts it together |
| `pilot.js` | a scripted driver for tests, not in the page |

No change to `racekit/`.

## Where things come from

All from the repo: the materials and the forest pictures are the Regents' (`media/`, copied; Poly Haven and ambientCG, CC0), the cars and their credits are in `../../cars`, everybody is from the game's own cast (`racekit/media/cast`, `castkit/race.py`). The sea and sky are painted in the shaders. Horns and the sea are made in WebAudio. Music: the kit's.

## Weak or unfinished

- Getting in and out: the driver's door is cut out of the car's own mesh and swings (`doorCut()`, `rideStep()` in `people.js`); the person turns and sinks into the seat with a blend from `stand` to `sit`. There is no leg-over or hand-on-door clip in the cast, and the cut door has no inner edge.
- The sheet slides off in 19 stages (`dustSheet()` in `places.js`, `pullSheet()` in `story.js`); Coralie tosses the key on an arc (`tossKey()`), but it is small. There are no tongs in her hand.
- After the finish both cars roll on past the turn (the kit stops them 42 m on), then come back round through the gap in the kerb into their bays.
- The camera that watches the arrival from the road's edge passes close over the red car on its way there.
