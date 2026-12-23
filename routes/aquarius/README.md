# Aquarius

Sunday 15 October 2006, noon to four. Eli drives the 911 from the Academy to Naomi's garage at the Boatyards on the bay shore, leaves his shoes with Odell, and meets Naomi. The car goes on her lift for the afternoon (two upgrades of three). At half past two he races her number up the mountain road on one of her motorcycles, with Theo along on his Honda, and then rides down the far side to Ellery Cove, where Odell is waiting with the finished Porsche.

The page plays three steps of the mission `sunday` (`../../systems/sunday.js`), one after another in one picture without a cut:

| step | time | what |
| --- | --- | --- |
| `garage` | 12:00 | the drive in along the shore road to the Boatyards; the yard and the garage on foot: `sun-garage-door` (Odell lifts the steel door afterwards), `sun-naomi` by the lift, `sun-tape` with Naomi in the 911's seat (the tape comes out at the cue `eject`), `sun-upgrades` (the bench: two of brakes, tires, springs), the cones in the 911 (`sun-cones`), Naomi takes the car in and up on the lift; then free: `sun-hooks` (optional, the board inside the front wall), `sun-crew` (optional, Odell and Pru by the V-Rods), and the crates by the small door: E sits Eli down and the afternoon passes in the light until 2:24 (`sun-charlie-noon` arrives at 1:10) |
| `aquarius` | 2:30 | the race on the bikes (`road: aquarius` on channel 13), from the line in front of the garage to the summit lay-by |
| `aquarius-after` | 3:20 | at the top the `won` or `lost` lines and the `after` talk (Theo rolls in from his bush at `theo-arrives`), the light goes on to twenty past three; then Eli rides down the far side alone (`sun-theo-months` at 3:40; `sun-tripp-harbor` near the bottom, unless it was delivered already), Naomi and Theo catch him up, and at the Cove he rides along the harbour wall to the Porsche; Odell gives him the keys, gets on the borrowed bike and rides away up the hill with the other two. The step ends on the first picture of `../rivalry` (`rivalry-terms`) |

The opening page hands over at the end of `sun-car-park` (held picture, `next=`), so the drive starts here on the shore road at the foot of Blackwood Pass, past the turn-off by the tunnels (the opening's car park drive leaves by the Lodge Gate and down the pass). `#alone&m=sunday&s=<step>` opens any of the three. Without `#m=` it is the race alone, with the kit's own result card.

It sets the flags `aquarius.won` (1 or 0), `aquarius.time` (seconds), `aquarius.up` (the two upgrades, e.g. `brakes,tires`) and `upgrade.brakes`, `upgrade.tires`, `upgrade.springs` (1 or 0) for the car races after it: the Porsche is not driven again on this page. Suggested small effects for the Rivalry page: brakes about 8 % more deceleration, tires about 6 % more grip before the slide, springs about 6 % quicker turn-in.

## Build

From this folder: `python3 -B ../../racekit/pack.py` (about 40 MB). The people are made with `castkit/race.py`: the walkers `wa_naomi`, `wa_odell`, `wa_pru`, `wa_theo` (and Saturday's `v_eli`), Naomi at the wheel of the 911 `na_naomi`, and the riders `naomi` (white helmet with a red line) and `odell` (a plain dark helmet), added for this page. `pilot.js` is a scripted rider for tests (Scorpio's), not part of the page.

Files (`files.txt`): `route.js` the road; `day.js` the light (Regents', with pieces that move); `land.js` the ground, the woods and the edges; `places.js` the house helpers; `cove.js` Saturday's Ellery Cove (the Regents' places, in this road's metres); `mountain.js` the Boatyards (hulls, boat sheds, the travel-lift, the basin, the bay water), the turnout and the summit; `furniture.js` the garage's sofa and crates (made by `furnish.py`); `garage.js` Naomi's garage and the cones; `people.js` the people, the cars and the bikes standing about; `story.js` the story; `world.js` the race; `build.js` puts it together.

## The road

One line of metres. 0 is the line in front of the garage. From 5800 on it is the Regents' road from Hale Farm (its metre 3000) down to Ellery Cove, laid exactly as Saturday has it (`OFF = 2800`), so the Cove, the fair and the Crab Pot are the same place.

| metres | place |
| --- | --- |
| -1300 to -300 | the drive in: the shore road at the foot of Blackwood Pass, along the bay (water on the right, redwoods and oaks up the hill on the left): the houseboat pier, the chandlery and cottages, the Boatyards' hardstand with the big boat shed (PIER NINE · MARINE & MACHINE WORKS, the yard's old name), the slipway, the travel-lift and hulls on stands |
| -300 | the corner: left up the boatyard lane, the boat basin and its float on the right, boat sheds on its far bank, hulls on stands on the left |
| -160 to 20 | the yard on the left, concrete, the cones, a plank fence, live oaks, the shop's van, three hulls on stands, a container; Naomi's shop (20 by 13 m, AKIYAMA MOTO, the old machine shop of the boatyard) from -74 to -54 |
| 0 to 700 | Harbor Grade, out of the Boatyards and up |
| 700 to 1700 | the Ridge: redwoods, the first hairpins |
| 1700 to 3000 | Lone Pine and the woods; Theo goes into a bush at .44 |
| 3160 | Vista Point: the turnout on the right, the whole bay below (`the-view`, at .79: the camera looks right for a moment) |
| 4000 | the summit, the line; the lay-by beyond it (the stop, 4058), a radio mast on the knoll |
| 4000 to 5800 | down the far side among oaks |
| 5800 to 7800 | the Regents' road: Hale Farm, the shore, Ellery Cove; the Porsche waits on the harbour side at 7586 |

## Naomi's number

Three bikes: Eli on one of Naomi's (graphite, the kit's player bike), Naomi on her white one, Theo on his silver Honda (both drawn by the kit as opponents, `naomi` and `theo` riding). There is no clock on the screen: her stopwatch is the only one. She rides her own line a little above the kit's standard pace, a little quicker when he sits right behind her, quicker again once he is past, and eases when he is far back. Theo goes off into a bush at .44 and arrives at the top later.

Measured with `pilot.js` (one 4 km run each, GPU Chrome, 23 Dec):

| rider | result | time |
| --- | --- | --- |
| clean (`pilot m=1`) | wins by 23 m | 84.9 s |
| sloppy (lifts off now and then, late brakes) | loses by 113 m | 86.6 s |

Naomi rides a little above the kit's pace, faster when Eli sits on her wheel, and gives back only a quarter of the kit's rubber band once she is ahead; on the open straights at the top she uses all of the bike. Theo drops back at the bush (`.44` of the way).

## The words

All the words are in `../../writing/sunday` (`SCRIPT.md`, and the same as data in `dialogue-sunday.js`), played by talk id, never copied: `sun-garage-door`, `sun-naomi`, `sun-tape`, `sun-upgrades` (lines 0 to 2, the bench, then the rest), `sun-hooks`, `sun-crew` (and its repeats), `sun-cones` (the first three lines as cones go over, the rest when the car stops), `road: aquarius` for the race and the top, the texts `sun-charlie-noon`, `sun-theo-months` and `sun-tripp-harbor`. Nobody says a sign's name; the marks over the hooks are painted, not named.

Naomi's times in `road: aquarius` were "eight fifty" and the like; the climb takes about 85 seconds, so on 23 December they became a minute twenty-six (her best), a minute twenty (Eli's boast), a minute twenty-four (his time if he wins) and a minute twenty-five (hers if she does), in `SCRIPT.md`, rebuilt with `build.py`. The point of each line is kept.

## The garage

`garage.js` builds it; `shopArt()` in `build.js` paints its pictures (the sign, the pegboard, four posters, the cassette, the gauge, Odell's SOCKS ONLY sign, the calendar, the whiteboard, the van's side, the neon's back, the boatyard's ghost sign, the chandlery board), all invented. The old machine shop of the Boatyards, 20 by 13 m and 5 m to the eaves: board walls in faded barn red with white corner boards, a rusty corrugated roof, gables with a loft door, six-pane windows, the roll-up door with its hazard-striped frame and bollards, AKIYAMA MOTO on a board standing on the eaves under three gooseneck lamps, MOTO in red neon tube in the window, the small door propped open, a meter box, drums, pallets, spare cones, the parts for the 911 on a trolley by the door (pads, tyres, springs: the whiteboard's list). Inside, under its own warm light (materials 22 to 24 and 27, lit per corner by `shopLight()`: pools under three enamel lamps and a tube over the bench, the day in the door's mouth, darker corners and roof): the pale floor Naomi has just done, bottle-green dado and timber boards with battens above, king-post trusses, the two-post lift across the shop with the car's nose to the back wall, the bench with its pegboard, vice, grinder and radio cassette, shelving, two tool chests, ten machines along the back wall under a shelf of fairings and helmets, one on the bike table, one under a dust sheet, an engine on its stand, the tyre rack with the exhausts over it, the compressor and its hose, the fridge, the oxblood sofa and two crates (Poly Haven Sofa 02 and Wooden Crate 02, CC0: `furnish.py`), the whiteboard, the hooks board. Pieces with their own matrix: the roller door, the lift's arms, the cones, the tape, the Porsche's key (Odell to Eli at the Cove), Naomi's notepad (while she talks to him; tilted to write on the `naomi-writes` cues).

## On foot

WASD or the arrows walk, Shift runs, E talks, gets in or sits. In the 911 the keys drive it (W, S, A, D). The camera follows behind; while two people talk it looks at both from the side that is clear. Odell and Pru stay outside in their socks (they are scared of the floor); Naomi works at the car on the lift; Theo looks at the bikes.

## Still rough

- The walkers wear their shoes; Odell and Pru should be in socks, and Eli's shoes should be on the mat by the door.
- The V-Rods and Naomi's machines are still the kit's one superbike mesh in different paints and angles (one is on the bike table, one under a sheet).
- Nobody is seen getting in or out of a car or onto a bike: they are shown in it, beside it, or on it.
- The cassette slides out of the dash and rises to the window by itself; there is no hand on it.
- The garage is built in code (garage.js), not from bought models: no prop on disk fitted. Its tool chests, lift, compressor and van are boxes and tubes with some care taken.
