# Cancer

Saturday 14 October 2006, 12:20 PM to 2:50 PM. Eli drives from Ellery Cove along the coast to the Solarium, Coralie's lunch on one deck over the sea. On foot there: hello at the steps, Kevin at the grill, Tess by the pool, the cream car under its sheet. Then the race, tops down: the Solarium to the lighthouse and back, 4 km, about a minute and a half. Then the parking, Charlie asleep, and away.

The page plays four steps of the mission `saturday` (`../../systems/saturday.js`), one after another in one picture without a cut:

| step | time | what |
| --- | --- | --- |
| `coast-road` | 12:20 | the drive from Ellery Cove, Charlie's blue coupe behind; `julian-coralie` comes at 12:24; both cars turn into the parking |
| `solarium` | 12:30 | on foot (title *Cancer* over the picture): `sat-beach-hello`, `sat-kevin`, `sat-tess`, `sat-no-roof` |
| `cancer` | 1:40 | the race (`road: cancer` on the radio) |
| `cancer-after` | 2:15 | back in the parking: the end of the radio talk (`won` or `lost`) on foot, `sat-leave-charlie`, the drive out; `vera-fed` at 2:20, `charlie-woke` at 2:50, then the mission's end card |

The Regents page hands over at the end of `crab-pot` the way Friday's pages do (held picture, `next=`), so the drive starts here at Ellery Cove's end of the coast road. `#alone&m=saturday&s=<step>` opens any of the four. Without `#m=` it is the race alone, with the kit's own result card.

It sets the flags `cancer.won` (1 or 0) and `cancer.time`.

## Build

From this folder: `python3 -B ../../racekit/pack.py`. The people are made with `castkit/race.py` (the walkers `w_eli`, `w_charlie`, `w_coralie`, `w_tess` and the drivers `eliday`, `charlieday`, `coralie` were added for this page; see `walker()` there).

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
| 1885 to 2155 | round the lighthouse, one wide lane |
| 2155 to 4040 | the same road back |

## Coralie

One car against one: Coralie in her Turbo Cabriolet, Eli in her mother's cream one. She is quick everywhere (her pace is about 7 % over the kit's standard), a little quicker still when he is on her bumper or ahead of her, and she eases only when she is far in front. When he closes on her she takes the middle of the road once and holds it for about four seconds. In the hidden tests a scripted driver on a clean line won by 2.4 m (1:32.69) and a more careful one lost by 2.1 m (1:37.05): to beat her, drive well; she is never far away either way. `drive()` in `story.js`.

## The words

All the words are in `../../writing/saturday` (`SCRIPT.md`, and the same as data in `dialogue-saturday.js`), used as written; nothing new was added. **They are a draft, for the user to read and change.** The race talk is `road: cancer`: the grid lines over the start, the marks at 6, 22, 48 and 72 % of the way (at 48 % two horns and then the lighthouse's own), `near`, `pass`, `back` when they happen, and `won` or `lost` said on foot in the parking after it (with the hug and the bread). Charlie has the third radio on the deck.

## On foot

WASD or the arrows walk (the camera's way), Shift runs, E talks or gets in the car. The camera follows behind and a little above and turns after him; while two people talk it looks at both from the side that is clear. `SOL` in `places.js` holds the deck (the walls, the pool, the grill, the bays); `free()` in `people.js` keeps everyone on the deck, the steps and the parking and off the tables, loungers, cars and each other. Who walks where and what is said in which order is `beat()` in `story.js`; the guests (`d_*`) stand and talk where `GUESTS` in `people.js` puts them.

- Coralie comes down the steps with the tongs when he gets near them. On the cue `charlie-ice` Charlie carries ice from the pool house to the cooler by the grill until he finds Tess.
- `sat-tess`: on `charlie-pool` he walks into the pool in his clothes; on `charlie-under` he goes under, comes up, and climbs out by the ladder.
- `sat-no-roof`: on `cream-cabriolet` the sheet comes off the cream car (it goes at once).
- Eli and Charlie are in their Day clothes as the artist made them: Charlie's is a blazer.

## The cars

Eli's red 911 is the kit's player car. The cream Cabriolet and Coralie's Turbo are the same rig with the roof taken off: `cabParts()` in `people.js` cuts the roof, the rear window and the side glass out of part 11 (roof, glass, seals and wipers) and keeps the windscreen and its frame. `mine()` swaps that part on the player's rig while he drives the cream car; the cream and the Turbo are painted (`CREAM`, `TURBO`), the red car is not (so it stays red in shade, see `dayCar()` in `day.js`). Charlie's coupe and the cars in the parking are the street meshes.

## Files

| file | what |
| --- | --- |
| `route.js` | shape of the road (the loop round the lighthouse closes by itself), marks `A` |
| `day.js` | the Regents' daylight kit, copied and changed: the sun a little lower, the colours a little less strong, pool water, cloth, sand, and chunks that can be hidden (the sheet) |
| `land.js` | the shore, slopes, scrub, cypresses, the edges of the road, the sea |
| `places.js` | the Solarium (`SOL`), the lighthouse, the houses, the boats |
| `people.js` | everybody on foot, the cars standing about, the roofless rig |
| `story.js` | the link with the mission, the phases (drive, park, walk, race, home, after, away), the talks, Coralie, the radio, the cameras |
| `world.js`, `build.js` | `ROUTE`; puts it together |
| `pilot.js` | a scripted driver for tests, not in the page |

No change to `racekit/`.

## Where things come from

All from the repo: the materials and the forest pictures are the Regents' (`media/`, copied; Poly Haven and ambientCG, CC0), the cars and their credits are in `../../cars`, everybody is from the game's own cast (`racekit/media/cast`, `castkit/race.py`). The sea and sky are painted in the shaders. Horns and the sea are made in WebAudio. Music: the kit's.

## Weak or unfinished

- Getting in and out of cars has no animation: people appear at the door, and vanish into the seat.
- The sheet goes at once; Coralie throws no key that can be seen, and there are no tongs in her hand.
- After the finish both cars roll on past the turn (the kit stops them 42 m on), then come back round through the gap in the kerb into their bays.
- The camera that watches the arrival from the road's edge passes close over the red car on its way there.
