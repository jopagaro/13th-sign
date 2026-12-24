# Taurus

Saturday 14 October 2006, 2:50 PM to about 4:30 PM. Eli drives inland from the Solarium behind Coralie's Turbo Cabriolet to Sterling Vineyard (Charlie stayed asleep at the Solarium). As he turns in at the gate a motorcycle leaves the other way; nobody names its rider. On foot there: the long table under two oaks, Grant at its head with a ham and a knife, Coralie, an empty chair with a peach stone on the plate; Alexander walks up from behind the barn in the middle of Grant's story; Miss Sinclair with a cardboard box by a green Jaguar at the barn; a pair of boots under an old tractor. Then the race: one lap of the estate road through the vines, 3 km, dust, against Grant's Vanquish. Then back at the table, and the case.

The page plays four steps of the mission `saturday` (`../../systems/saturday.js`), one after another in one picture without a cut:

| step | time | what |
| --- | --- | --- |
| `vineyard-road` | 2:50 | the drive from the coast, Coralie's Turbo ahead; the motorcycle at the gate; both cars park by the barn |
| `vineyard` | 3:00 | on foot (title *Taurus* over the picture): `sat-grant` at the table, `sat-empty-chair`, `sat-alexander` (he walks up while Grant talks), `sat-sinclair` at the Jaguar, `sat-boots` (optional, the tractor), then `sat-when-finished` back at the table |
| `taurus` | 4:00 | the race (`road: taurus` on channel 13) |
| `taurus-after` | 4:20 | the cars roll back to the yard; at the table the end of the radio talk (`won` or `lost`) on foot; E takes the case, Eli carries it back along the table to his place, puts it down beside his plate and sits; then the hand-over to Sagittarius (the same table, half an hour on) |

The Cancer page hands over at the end of `cancer-after` (its drive out ends in `S.goal()`; held picture, `next=`), so the drive starts here at the coast end of the county road. `#alone&m=saturday&s=<step>` opens any of the four. Without `#m=` it is the race alone, with the kit's own result card.

It sets the flags `taurus.won` (1 or 0), `taurus.time` and `taurus.case`.

## Build

From this folder: `python3 -B ../../racekit/pack.py --skip hall,forest,bark` (the hall and forest pictures are not used here; that keeps the page at about 30 MB). The people are made with `castkit/race.py`: the walkers `v_eli`, `v_coralie`, `v_grant`, `v_alexander`, `v_sinclair`, `v_boots` and the drivers `grant`, `hank` were added for this page (`vineyard()` there); Hank now drives as `t_hank`; Eli and Coralie drive as `eliday` and `coralie` from the Cancer page.

## The road

One line of metres. 0 is the line on the yard straight beside the table; the lap goes clockwise round the vines and back (`route.js`).

| metres | place |
| --- | --- |
| -1500 to -330 | the county road from the coast, asphalt (the drive there; not raced) |
| -330 | the gate: the drive turns in to the left, the county road goes on east |
| -330 to -80 | the estate drive up through the vines, dirt from here on |
| -80 to 0 | the yard straight: lot, table, oaks and barn on the left |
| 0 to 700 | north and up to the top of the hill |
| 700 to 1450 | the east side, the S |
| about 1170 | Hank on his tractor in a row of vines, to the right (`at .34`); he waves as Eli comes by |
| 1450 to 2150 | down the east side to the dip |
| about 1980 | the cake (`at .66`): from here Grant is quicker |
| 2150 to 3002 | the dip along the south, back up to the yard; the line |

The roads are 8.5 m wide in the estate, 8.8 m on the county road; the tightest bends are the gate (about 22 m radius, at drive speed) and one in the south (about 45 m).

## Grant

One car against one: Grant's Vanquish (the kit's `tourer` mesh painted dark grey, `VANQ`, as `writing/saturday/people.json` has it) and Eli's red 911 (not painted; it stays red). Grant starts a car length ahead ("No. Stay back there.") and drives a little under the kit's standard pace (98.5 %) until Coralie calls the cake; from there he is 4 % over it. When Eli is close behind he takes the middle of the road for a few seconds. `drive()` in `story.js`.

Measured in the hidden tests with `pilot.js` (one lap, 3002 m): a clean line won by 27.9 m (58.44 s); the same line with one second off the throttle at 30 s still won by 4.8 m (58.94 s); two and a half seconds off lost by 10.7 m (59.50 s); the sloppy driver lost by most of a lap. So: drive well and it is close; one real mistake and he has it.

## The words

All the words are in `../../writing/saturday` (`SCRIPT.md`, and the same as data in `dialogue-saturday.js`), used as written; nothing new was added. The race talk is `road: taurus`: the grid lines over the start, `near` and `pass` as they happen (at the lights he is ahead), the marks at 12, 34 and 66 % of the lap, `back` if Grant gets in front again, and `won` or `lost` on foot at the table after it.

Grant's bottle is grape juice (`ninety-nine`); nobody who drives is seen drinking. Eli is handed a glass; it stands at his place.

## On foot

WASD or the arrows walk, Shift runs, E talks, sits or takes. The camera follows behind and a little above; while two people talk it looks at both from the side that is clear, and when the speaker is far away it looks past Eli at them. `YD` in `places.js` holds the yard (the lot, the table and its chairs, the oaks, the barn and its door, the Jaguar, the tractor); `free()` in `people.js` keeps everyone in the yard and off the table, chairs, cars, trunks, walls and each other. Who walks where and what is said in which order is `beat()` in `story.js`.

- `sat-grant`: Grant carves at the head of the table; Coralie sits; E at a chair sits Eli down.
- `sat-empty-chair`: the peach stone on the plate. Alexander comes round the barn while Grant talks and sits across from Eli.
- `sat-sinclair`: by the Jaguar at the barn door, the box in her arms.
- `sat-boots`: two boots under the old tractor by the barn, a wrench handed out; never more than the boots.
- `sat-when-finished`: back at the table; then everyone stands and the camera goes up over the vines to the cars on the line.

## The cars

Alexander's silver Ford GT (the kit's `aria` mesh, as on the Sagittarius page) stands beside the lap road north of the table (s 33, x -9.6) from the start of the page: he was here before Eli and walks up from behind the barn; it stands in the same place at five on the next page. Eli's red 911 is the kit's player car; Coralie's Turbo is the roofless rig from the Cancer page (`cabParts()`), painted `TURBO`. In the barn: two cars under sheets, an old 911 and an old maroon tourer; Miss Sinclair's green Jaguar outside it is the kit's `saloon` in a dark Sherwood green (`JAG`), so it is not mistaken for Sebastian's racing-green tourer. The saloon is named in `ROUTE.cars` so `pack.py` packs it (it brings the kit's three traffic drivers with it, about 1.5 MB). The motorcycle at the gate is the kit's escort bike with the rider from the Keep Up page.

## Files

| file | what |
| --- | --- |
| `route.js` | shape of the road (the lap is a closed spline, the drive and the county road join it at the yard), marks `A` |
| `day.js` | Cancer's daylight kit, copied and changed: the sun of three o'clock (`SUNH -2.45`, `SUNE .62`: Cancer's, a little lower after the drive inland), dirt road, vineyard ground with its blocks, the vine rows (one strip of leaves repeated, in the shader, with bunches of grapes in the blocks not yet picked), the hills beyond (golden grass, oak dots and their shadows, k 15), the trees' picture (k 28), dry sandstone (k 29), fallen leaves (k 31), dust behind the cars |
| `land.js` | the ground, the vine rows (end posts with their anchor wires at the road), the trees' picture painted at start (`oakArt()`, 2048 x 1024: two clumps of oak leaves, three whole oaks, a cypress, a bush), oaks built in full (`oak()`: trunk, roots, climbing limbs, a crown of leaf clumps lit from its middle), oaks on the hills as crossed cards (`standIn()`, about 7,000, thicker on the slopes facing north), cypresses (`cypress()`), scrub, the ranges beyond (`far()`, three ridged walls the haze layers), the road and its edges, fences |
| `places.js` | the yard (`YD`), the table, the barn, the tractors, the gate, Hank's row, the case, glass and bottle; `grounds()`: the stone winery west of the table (`WIN`, arched cellar door, shutters, the name, barrels), the windmill and water tank north-west of the barn, harvest bins by the barn, lights strung between the oaks, cypresses up the drive and by the winery door, dry-stone walls; `litterUnder()`: fallen leaves under the two oaks |
| `people.js` | everybody on foot, the cars standing about, the motorcycle |
| `story.js` | the link with the mission, the phases (drive, park, walk, race, home, after), the talks, Grant, the radio, the cameras |
| `world.js`, `build.js` | `ROUTE`; puts it together |
| `pilot.js` | a scripted driver for tests, not in the page |

No change to `racekit/`.

## Where things come from

All from the repo: the materials and the flora picture are the Cancer page's (`media/`, copied; Poly Haven and ambientCG, CC0), the cars and their credits are in `../../cars`, everybody is from the game's own cast (`racekit/media/cast`, `castkit/race.py`). The sky, the far hills and the dust are painted in the shaders; the trees' picture is painted on a canvas when the page starts (`oakArt()` in `land.js`), and a page that uses `day.js` must make it: `texture('oak',oakArt(),false)` (in `signs()`, `build.js`). Music: the kit's.

## Weak or unfinished

- Getting in and out of cars has no animation: people appear at the door, and vanish into the seat.
- The Vanquish is the kit's `tourer` mesh painted dark grey; there is no Aston Martin in the repo.
- Hank (`t_hank`, castkit/race.py) is put together from the cast: Wes Calloway's ranch jacket and jeans, Lyle's face browned by the sun, Mr Briggs's flat cap in a dusty tan. He sits on the tractor's seat with his boots on its footplates, one hand on the wheel and the other on his knee, and as Eli comes up the road he lifts it and waves. From the road at race speed he is a small figure 13 m off in the vines; the wave reads, the face does not. His face is Lyle's, a lean older man's, not deeply lined.
- The oaks are cards of a picture painted in code; from under a crown the cards still show.
- The far vineyard is a painted ground past 120 m from the road (in blocks of 24 rows by 90 m, each its own grape and colour, as the rows built near the road).
- The cypresses are four crossed cards; close beside the drive they are flat.

## The working estate (w3-valley, 23 Dec)

`estate.js`: frost fans over the blocks the lap runs past, owl boxes on poles, block boards at the lanes (rows 4-9 of the signs picture), heritage valley oaks left standing in the rows, the pickers' camp at 1830 (flatbed with bins, canopy, porta-john), the pond and pump house at the dip, the lone oak and bench at the top of the hill, a power line along the county road and the east side, stones and weeds along the dirt. `estatePre()` keeps the rows off those places before `vines()`; `estateDress()` builds them after. In `land.js` `vines()`: roses at the heads of the rows by the road, trellis posts that stand clear of the leaves with cross-arms. The light (`day.js`) is clearer and a little lower (SUNE .54).

## The estate, second pass (w4-vineyard, 23 Dec)

The user: "the vineyard needed a lot of work". The aim is Napa or Sonoma in October at golden afternoon, seen through the PS2-era look the rest of the game has.

- **The hills** use `../shared/hills.js` (shared with the mountain pages). `HILLS.cover()` reads the land's shape and puts oak woodland in the folds and on the north faces, chaparral on the steep faces turned to the sun, and rock on the ridges. `land.js terrain()` stores this cover in the far grid's colour. `hlSurf()` (day.js k 15) paints straw-gold grass, crowns of oaks that become solid woodland canopy at distance, chaparral, bedded sandstone and cattle trails, and bends the normal with gullies. On the shadow side `hlLight()` turns the hills olive and blue-grey. `country()` places its far oaks from the same cover. Taurus only (`TAURUS_LAND` in day.js): the valley's walls have more relief (`HILL`).
- **Blackwell's Mountain** (`mountain()`) now has ridges and gullies running from the summit and a defined rocky top. Only the upper slopes changed, so the county road at its foot is unchanged. Its lower and middle flanks are wooded, with chaparral above and crags round the summit (`hillCover()`).
- **The air:** clearer (`airOf` .00022). The distance turns blue-violet (`hazeA`, aerial .50). Towards the sun the haze is a warm grey, not a glare.
- **The vines:** `vinesB()` plants each block its own way: north–south, east–west or at a slant (`VBLK()`, and `vblk()` in day.js k 25, which must agree). Each block has a headland of earth and grass round it. Each block also has its own leaves (day.js `vineLeaf` picks the leaf cells per block): red grapes turning crimson and rust, gold, and late green-gold. Close by there are catch wires and a fruiting wire, end posts with anchor wires at every row end, and roses at the heads of rows by the road. Sagittarius still uses the old north–south `vines()`.
- **The road** (k 26): two pairs of dusty wheel tracks, a crown of weeds, gravel and stones towards the sides, and grass, weeds and fennel growing in over the edge. The road is the same width to drive, but it reads as a farm road. A lime line is raked across it at the start and finish.
- **`sterling.js`, `buildings.js`, `props.js`:** since 23 Dec ~17:45 the house, entrance and farmstead are in `buildings.js` (owner: vineyard-buildings), and the table, cake and start props are in `props.js` (owner: vineyard-table). `sterling.js` (w4-vineyard) keeps `ST`, the shared helpers, the creek, the verges and the calls. The pieces as first built:
  - `stHouse`: the Sterling house west of the yard. The ground floor is sandstone and the upper floor cream boards under a hipped shingle roof, with two stone chimneys. A loggia of five arches has a balcony over it. There are shutters and warm-lit windows. The north wing has a pergola terrace under an old vine, with a table. The forecourt has a fountain and olives, with lavender, box and roses. A path comes through a new gap in the yard's west wall (`places.js`).
  - `stEntrance`: taller piers with iron lanterns, an iron arch carrying the carved board, curved wing walls with a plaque, lavender, roses and olives, mailboxes, and farm gates along the county road.
  - `stParty`: a full cloth, a place set at every chair, hurricane lamps, jars of roses, tall posts and more strings of lights. Coralie's lemon cake is on its stand from the moment she calls it on the radio (`ST.cake`, the place Sagittarius has it).
  - `stCreek`: the creek at the dip, with its channel cut into the land (`stCreekCut` in `ground()`), stones, sedges, willows and a timber bridge where the lap crosses.
  - `stFarm`: Hank's farmstead outside the lap before his tractor: a white farmhouse with a porch, a rocker and a picket fence, a red barn, and a wooden water tower.
  - `stVerges`: wild fennel, dry mustard and oats along the lap and the drive, and dry-stone walls.
  - `stStart`: barrels with lanterns at the line, and Grant's ONE LAP board (signs row 10).
  - `stShared()` is the part Sagittarius can draw too: the house, the entrance and the party.
