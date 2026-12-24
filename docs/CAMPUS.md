# Redwood Academy: the model sheet

One school, seen from nine places. Anything that shows the Academy, inside or out, near or far, takes its sizes, colours and positions from here.

- **Origin:** the armillary sphere in the middle of the quad. **x runs east, y runs north, z up, metres.** Quad paving is z = 0.
- `../courtyard/layout.js` is the source for everything inside the quad, the car park and their walls. This page repeats its numbers and adds the rest of the school.
- The **east front** is the building in the Ridge Gate race (`../game/landmarks.js`, `academyGrounds`). That race is approved and stays as it is, so the front is measured from it.
- Compass: the quad's north. Maps inside the races have their own directions; see "The roads".

## The idea in four lines

1. The school is **one ring of buildings round one quad**, with **one clock tower** in the middle of its east side.
2. The tower's building, **Main**, has two faces. The **east front** (1887) is plain Georgian: three floors of white sash windows with dark shutters, dormers, a columned door. Ridge Gate sees it; Keep Up starts outside the Lodge Gate instead (see Gates).
3. The **quad side** and the other three ranges (1912) are collegiate Gothic in the same brick and the same stone: pointed windows, buttresses, battlements, a cloister, a chapel.
4. Above the roofs there is no Gothic left on the tower. Brick, pale quoins, the gold-rimmed dial, a low slate roof, a small brick lantern with a pyramid cap and a gilt finial. **That top is the school's signature: it is the same from every side, every road and every window.**

## Plan

```
                                     N
      service lane  <──────────────────────────────────────────  from the drive (north fork)
      y 47.5        arch x -10      kitchens x -26..-6, y 37..44
   ┌────────┐
   │ yard   │   ┌──────────┬───────────────────────┬──────────┐ y 42
   │x-60..-34   │ Studies  │  Long Room (above)    │  Chapel  ├──────┐ y 35
   └────────┘   │ NW block │  north range          │ x 9..22  │      │
                ├──────────┼───────────────────────┴──────────┤      │ y 23.6
                │          │  C L O I S T E R                 │ Main │
                │          ├──────────────────────────────────┤ Great│ y 20
  Whitcombe     │  North   │                                  │ Hall │
  House         │  Hall    porch        QUAD            west  ├──────┤      steps  ╔═ forecourt ══> AVENUE, 392 m,
  (girls)       │          │  44 x 40    (0,0)           door TOWER   ├──────────   ╚═ y -5.8          to the FRONT GATES
  x -76..-60    │ x -34.5  │                                  ├──────┤
                │  ..-22   │                                  │Librar│      faculty parking x 44..70, y -44..-18
                └──────────┼────────────┬ gate ┬──────────────┤      │ y -20
                           │ Masters'   │house │ Carrow House │      │
                           └────────────┴ arch ┴──────────────┤      │ y -28
     Athletic              │                                  ├──────┘ y -35
     Building  ── west ────┤   STUDENT CAR PARK   30 x 29     ├── east door
     x -70..-40   door     │        (the Porsche: -11,-48.6)  │   (path to the forecourt)
     y -66..-40            └───────── LODGE GATE ──────[Lodge]┘ y -57
                                       (0,-57)  the redwood lane south: the city road
                                          S
```

## The two ways out

The Academy has two gates to the outside world and two roads down the mountain. Every page that shows a car leaving or coming back keeps to this:

| Gate | Where | The road beyond it | Who uses it |
|---|---|---|---|
| **Lodge Gate** | (0, -57), the foot of the student car park | The redwood lane south (390 m, falling 5 m), the Academy gates on the lane (Keep Up's s 392), Summit Gas (s 545), Blackwood Pass, Ascension Bridge and Port Aurelia | Keep Up (Friday 11 PM) and Libra leave by it; Going Home (3:30 AM), Virgo and Pisces' Long Way Home come back up it; the Sunday opening leaves by it for the Boatyards; Monday's gates are here |
| **Front Gates** | The gate line at campus x 430.5: 392 m east of the foot of Main's steps (x 38.5), at the end of the maple avenue (y = -5.8) | About 250 to 400 m of road under the redwoods to **the fork**: the bay road (Chapel Grade, the Elbows, Hale Farm, down to Ellery Cove) and School Hill (down to the North Bay and Highway 1) | The Regents leave by it on Saturday at 11 AM (bay road); Sagittarius comes up School Hill to it at 7 PM; the Rivalry comes up the bay road and finishes 30 m outside it on Sunday; Capricorn goes out of it and down School Hill a minute later |

The Porsche lives in the student car park, so a car going out the front first takes **the drive**: out of the Lodge Gate, left at once off the lane (the lane goes on south to the city), east along the outside of the car park wall (y -64.9), north up x 52.8 through faculty parking, along the east front and round on to the avenue. `DRIVE` in `../routes/regents/route.js` is that shape; the Regents' opening drives it. The fork outside the Lodge Gate is where the two roads part.

**Both gates look the same on every page** (fix-approaches, 23 Dec 2026):

- **The Front Gates** are one builder, `../routes/shared/gates.js` `GATES.front()`, called by the Regents, the Rivalry, Sagittarius and Capricorn (the last two through `../routes/keep-up/academy.js` `avenue()`). Two dressed-stone piers 2.2 m square, 16.2 m apart centre to centre, 4.3 m to the moulded cap, an iron lantern on each to 7 m; the board REDWOOD ACADEMY on both faces of each pier; a stone wing wall with iron railings and gilt tips curving back from each pier; the iron leaves standing **open into the grounds**, folded back along the avenue. No lines are painted inside the gates; the double yellow starts at the gate line. No white rail along the avenue.
- **The Academy gates on the lane** (Keep Up's s 392, the estate's south gate; `../routes/keep-up/pass.js`, copied in `going-home/school.js` and `virgo/school.js`, and in KROAD) are the same design, 15.2 m apart, and their leaves also open **inward**, up the lane towards the school (they used to open out onto the public road).
- **The Lodge Gate** is one builder (`schoolGrounds()`), used by every page that shows it, and the walked school draws the same piers (±3.3 m) and leaves.

**Where the pages put the Front Gates.** The avenue is 392 m on every page. Sagittarius and Capricorn lay it straight east on y = -5.8, so their gate line stands at (430.5, -5.8) (Sagittarius anchors at 427.2; the 3.3 m difference is inside its finish). The Regents and the Rivalry drive it as their race line: their road leaves the forecourt east, eases 34° left after 130 m and back 42° right through the gates, so set down by their own school their piers stand at (402, 92) and (410, 77). Nobody sees both at once; on the world map draw the avenue with the Regents' curve. Just outside the gates the road bends right (Regents' s 330..450); Capricorn's road out now makes the same bend (`route.js` LANE, `[-4250, -4130, 42]`), so the Rivalry's way in and Capricorn's way out are one road.

**The fork.** Going out, the road forks under the redwoods: **School Hill on the left** (north, down to the North Bay), **the bay road on the right** (east and down to Ellery Cove). In the gore stands a white fingerpost with three dark green arms, gilt letters: REDWOOD ACADEMY (back to the gates), ELLERY COVE · THE BAY ROAD, NORTH BAY · SCHOOL HILL · HIGHWAY 1 (`GATES.line`, `GATES.pave`, `GATES.sign`, words by `GATES.paint`). Each page paves the road it does not take for 60 to 70 m, and keeps trees and rails off it (`GATES.near`). The one exception is Sagittarius: its race line comes up School Hill from the south-east and turns *left* for the gates, so there School Hill joins from the right going out; the bay road goes on east from the gates' line.

| Page | Its road | The fork | The stub drawn |
|---|---|---|---|
| The Regents (Sat 11 AM) | the bay road, out | s 735, 379 m out, where the road turns right down to the Elbows (`land.js` FORK) | School Hill, straight on, on the left; sign rows 16, 17 (the sign picture is 18 rows now) |
| The Rivalry (Sun 4:30 PM) | the bay road, in | Saturday's s 735, the same place | School Hill, as on the Regents |
| Capricorn (Sun 5:05 PM) | School Hill, out | `M.fork`, 265 m out: it turns left | the bay road, straight on, on the right; sign rows 14, 15 |
| Sagittarius (Sat 7 PM) | School Hill, in | s 9200, 240 m out: a T; School Hill comes up and turns left for the gates | the bay road, on from the gates' line and bearing away east; sign rows 11, 12 |

**Heights.** The Front Gates stand about 260 to 270 m up: 259.7 m on the Regents and the Rivalry (255 m above the Cove), 270 m on Capricorn (`SCHOOLHILL`). Sagittarius is the exception, at 161 m (136 m above its North Bay road): its race line climbs School Hill in 1.3 km, and 270 m would need 19% grades, so it is left as it is. The Lodge Gate and the lane are level with the car park; Keep Up's lane drops 4.9 m to its gates.

**Still different, on purpose.** Capricorn's avenue inside the gates is straight (the Rivalry's eases 34°); from Capricorn's start the school stands straight up the avenue, from the Rivalry's finish about 14° to the right. Sagittarius' School Hill, by its race line, arrives from the south-east of the gates in its own frame, so its fork is the mirror of the others (above). The overlay of every page's road on this plan is `polish/shots/approaches/approaches.png` (before and after).

## Buildings

Floor numbers are American: the first floor is the ground floor.

| Building | Footprint (x, y) | Floors | Wall top / ridge | Windows and character |
|---|---|---|---|---|
| **North Hall** (boys) | -38..-22, -20..20 (16 m deep: the rooms on its west side need it. The yard now builds it 16 m deep too, with its back wall on the west walk: three floors, buttresses, a gabled centre and a west door at (-38, 1) onto the walk. The north-west block steps back to x -34.5. The road models still draw 12.5 m, which no road can see) | 3: z 0, 4.3, 7.7 | 11.4 / 17.1 | Quad face: 8 bays at y ±4.7, ±9, ±13.3, ±17.6, stone-mullioned, with a porch in the middle (4.5 m deep arch, oak doors at x -22, y 0). Three gables. Three brick chimney stacks |
| **Main**, quad side | 22..34.5, -20..20 | hall height (to z 7.8), teaching floor over it at z 8.1 | 12.2 / 15.3 | Three tall pointed windows each side of the tower; above them five classroom windows each side, 1.4 x 2.25 m, sill z 9.15; buttresses with pinnacles |
| **Main**, east front (built in the yard: `../opening/outbuildings/yard.js`) | 22..34.5, -35.1..35.1 | 3: z 0.4, 4.3, 8.1, and dormers | 12.1 / 15.2 | 13 bays of 5.4 m, the tower is the middle one. Two sashes a floor in each bay: 78 windows. The 4th bay each side of the tower stands 1.65 m forward. A dormer in every bay, a chimney in every second one |
| **Clock tower** | quad face x 20.4, 8.4 wide below z 13; east face x 35.2 | - | see below | West door to the quad, east door to the forecourt, a passage between them |
| **North range** | -22..8.8, 20..30.5 | cloister and the Dean's row (offices) on the ground floor; the Long Room above | 11.0 / 16.0 | Ten cloister arches 4.4 m apart; seven big mullioned windows above at z 6.3. Pembroke's office is in it (x -9.3..-3.9, y 23.8..30.2) |
| **Chapel** | 8.8..22, 20..42 | one tall space, organ loft over its south end | 11.6 / 19.8 | Gable to the quad with the rose window (2.1 m radius, centre z 10.9); turrets either side. **Walkable** (`../opening/wing/chapel.js`): door at the cloister's east end (11, 23.6) |
| **North-west block** (study hall, languages) | -34.5..-22, 20..33 | 2 | 8.0 / 12.0 | Joins North Hall to the north range. Tall white sashes on its west side |
| **Gatehouse** | -5.2..5.2, -28.7..-19.3 | arch, two floors over it | 12.2, corner turrets to 16.8 | Arch 4 m wide, 2.5 m to the springing, 5.2 m to the top. Setts underfoot. School arms over both faces |
| **Masters' wing** | -22..-5.2, -28..-20 | 2 | 7.9 / 12.4 | 4 bays each face. Ground floor: the masters' common room and studies. Upper floor: Carrow House's west rooms |
| **Carrow House** (the Regents) | ground floor 5.2..22, -28..-20; upper floor the whole south range, x -20..20 | 2 | 7.9 / 12.4 | 4 bays each face, single rooms. Its door is at (11, -20). Its upper corridor runs over the gatehouse arch (the common room) and the Masters' wing |
| **Lodge** | 9.2..14.9, -56.9..-51.6 | 1 | 3.2 / 5.9 | The porter's cottage by the Lodge Gate; lit all night |
| **Kitchens** | -26..-6, 37..43.8 (the Kitchen Court x -26..9, y 30.5..37 in front of them; a carriageway x -6..8 north to the service lane) | 1 | 4.6 / 7.4 | Lean-to slate roof, two louvred vents, one tall flue |
| **Whitcombe House** (girls) | -76.5..-60.5, -12..14 | 2 | 7.3 / 11 | Across the west lawn, 26 m from North Hall. Seen only from North Hall's west side |
| **Athletic Building** | -70..-40, -66..-40 | 2 | 8.0 / 11 | 1960s wing on a brick base: steel windows, a copper roof over the gym, a flat roof over the north range, ATHLETICS 1964 in brass over a canopied door at (-40, -45). Outside in the yard (`../opening/athletic/yard.js`), inside in the wing scene (`../opening/wing/athletic.js`) |

### The clock tower

| Part | z | Size |
|---|---|---|
| Lower stage, quad side: west door, great window (z 6.9 to 10.2), octagonal corner turrets | 0 to 13.0, turret caps to 14.5 | 8.4 m wide |
| Lower stages, east side: base, columned door with a fanlight, two windows, stone bands at 6.6 and 12.1 | 0 to 12.2 | 6.3 m wide |
| **Clock stage**, brick with pale stone quoins at all four corners | 13.0 to 18.3 (12.2 on the road side) | 6.3 m wide |
| Dials on every side: face 3.9 m across, gilt ring 4.5 m, Roman numerals, black hands, lit from behind | centre 15.7 | |
| Stone cornice, then a low hipped slate roof | 18.3 to 20.5 | 6.8 m down to 3.3 m |
| Lantern: brick, stone corner posts, a lit window each side | 20.7 to 22.8 | 2.7 m square |
| Pyramid cap, gilt finial | 23.0 to 27.5 | 3.7 m |

It stands **27.5 m** to the finial. The redwoods round the school (old coast redwoods, 55 to 90 m, bare for half their height) are far taller. It has no spire, no battlements and no pinnacles above the roof line.

**What the clock says.** It is never wrong.

| Scene | Time |
|---|---|
| North Hall, Friday afternoon | 3:30 |
| North Hall and the quad, Friday night | 10:40, 10:50 |
| Keep Up | 11:00 |
| Ridge Gate (stands outside the weekend) | 12:00 |
| Going Home | 3:28 |
| The quad, Saturday morning | 9:30 |
| The Regents | 11:00 |

## Materials

Colours are sRGB as they should look in plain daylight, before any night grade. Linear values for shaders are in brackets.

| Material | Colour | Notes |
|---|---|---|
| Brick, every building and wall | `#7a3f34` (.195 .050 .034), single bricks from `#4d2c29` to `#96533f` | Courses 7.75 cm, stretchers 22.9 cm, mortar `#a09484`. Wine red and brown, never orange |
| Stone: quoins, bands, window frames, steps, caps | `#b3a78f` (.451 .386 .275) | Courses 27 cm. Grey streaks under ledges, green at the foot |
| Slate, every roof | `#5f6670` (.115 .133 .162) | Rows of 20 cm. Lead on ridges `#7c8086` |
| White sash frames (east front, north-west block) | `#d9d2c2` | |
| Shutters (east front) | `#1d2422` | |
| Oak doors | `#5b3822` | Both faces of the tower, the porch, the cloister |
| Ironwork: gates, lamps, railings, rainwater pipes | `#1f2023` | Pipes have square heads with the year 1912 |
| Gilding: dial ring, finial, gate crest | `#b58a3c` | |
| Window light, lamps | `#ffc47a` | One warm colour everywhere; nothing outside is white or blue at night |
| Flagstones `#8c8577`, setts `#6f6a64`, asphalt `#4d4c4c`, lawn `#56692f` | | |

Founded **1887** everywhere: gate plates, classroom portrait, boards. Arms: gold lion on navy, XIII.

## Gates, drive, walls, lamps, trees

- **Front Gates:** 392 m down the avenue from the steps (campus x 427, the Regents' s 356, Sagittarius' gates at (427.2, -5.8)); the bay road. Two stone piers 3.5 m high with caps and lanterns, black iron leaves standing open, low estate wall curving away each side. Board: REDWOOD ACADEMY, 1887.
- **Avenue:** 9.8 m of asphalt with pale kerbs, leaves the forecourt eastward on the line y = -5.8. Straight on the map; the Regents' road bends it gently after 130 m (its own curve, its gates at s 356 on it). Iron lanterns, clipped hedge by the house, then lawns. Maples (gold in October) along the drive, redwoods behind them and round the forecourt.
- **Forecourt:** in front of the east steps, x 36 to 62, low balustrades either side.
- **Lodge Gate** (0, -57): the iron pair at the bottom of the car park, 5.8 m wide, under an arch of iron with the crest. The leaves **stand open**, swung into the car park a little past square, on every page (the quad, Keep Up, Going Home, the Regents). Outside it the redwood lane runs south to the city: Keep Up starts on it 8 m outside the gate, and Going Home comes back up it. It is not the way to the Front Gates; the drive leaves the lane at once to the east (see "The two ways out").
- **Car park walls:** brick, 2.5 m, stone cap. There is a plank door in each side wall at y -42.1, where the hedge is broken: two oak leaves, 1.8 m, in a pale stone surround. They swing open as he comes and shut after him (`../opening/athletic/join.js`). The west one opens to the gravel track and the Athletic Building's forecourt (x -40..-29, y -50..-40). The east one opens to a short gravel path between 2.4 m hedges (x 15.4..27.3), ending at a pair of iron gates that stay shut, with the drive to faculty parking beyond them. The east row's black sedan is parked at y -37.9 so the door is clear.
- **Service gate** (Monday, `../opening/monday/patch.py`): the west wall's opening at y -42.5 has a pair of plain iron leaves, 2.4 m between the piers, where the plank door is on other days. Mr. Briggs unlocks it on Monday morning; a car reaches it from the Lodge Gate fork round the outside of the car park. It is not the service lane behind the kitchens (that one runs from the drive's north fork).
- **Lamps:** one pattern. Black iron post 3.9 m high with a four-sided lantern. On walls, the same lantern on a bracket. Positions in the quad are in `layout.js` and `scene.js`.
- **Quad trees:** three redwoods, at (-11, 10.6), (11.6, -9.8) and (11.2, 10.8), 28, 25 and 19 m, bare to about a third of their height.
- **The forest:** the school stands in old coast redwoods, 55 to 90 m, three or four deep out to about 110 m, on redwood duff with sword ferns and sorrel. Outside the Lodge Gate the lane runs south between them (6.6 m, pale kerbs, no centre line), the drive goes east along the car park wall (y -59.3 to -66.2) and north at x 49.6..56.2, and a gravel track runs round the west wall to the service gate (`courtyard/scene.js`).
- **Service lane:** leaves the drive at the north fork, 7 m wide between brick walls, runs west behind the chapel and the kitchens, through the arch (sign: KITCHENS), to the yard.

## What is behind which windows

| Indoors | Where it is | Sees |
|---|---|---|
| North Hall, second floor (`../dorm`) | Corridor x -32.2..-28.8, y 18 down to -21.6, floor z 4.3. Dorm (x, y, z) is campus (-30.5 - x, 18 - y, z + 4.3) | Window seats and the landing look **east over the quad** to the tower. The far window looks south to the car park. The common room looks west to Whitcombe House |
| Room 207 (`../room`) | Second floor, west side, about (-35, -14.5). Its window wall is the west wall | **The west lawn and the redwoods.** No tower, no quad. Moonlight comes over the roof late at night, so light on the floor but no moon's disc |
| Lobby and stairs (`../opening/lobby.js`) | First floor, behind the porch | Front doors open on (-22, 0) |
| English, Room 12 (`../classroom`) | **Main, third floor**, north of the tower, over the Great Hall. See "The teaching floor" | **West over the quad:** lawns below, the front of North Hall opposite, redwoods and the ridge above its roof |
| Library | Main, first floor, south of the tower: x 22.4..34.1, y -19.6..-4.4, floor z 0.3, 7.5 m high, gallery at z 3.9. Doors from the stair hall, under the stair's corner landing, at (27.65, -4.36) | West through three tall pointed windows at y -17.37, -12.10, -6.83 (2.7 m wide, z 2.2..7.9) to the quad; east through the front's sashes to the forecourt |
| Great Hall | Main, north of the tower: x 22.4..34.1, y 4.4..19.6, floor z 0.3, ceiling 7.8. Double doors from the stair hall at (24.7, 4.36). The school's dining and assembly hall: dais and high table at the north end, minstrels' gallery over the south end | West through three tall pointed windows (y 6.83, 12.1, 17.37) to the quad; east through the front's sashes to the forecourt |
| Main stair | Inside the tower; the great window over the west door (z 6.9) lights it | The quad, from the top landing |
| Entrance hall | Main, x 28.8..34.3, y -4.2..4.2, through the arch under the stair's east flight. Porter's desk, founder's portrait, war memorial, School Office hatch, the HEADMASTER door; the front doors to the forecourt are locked | The forecourt, through the fanlight and side lights |
| Headmaster's study | Main, second floor, over the entrance hall; its stair is behind the HEADMASTER door (not walked yet) | The forecourt and the avenue |
| Other classrooms | Main, third floor both sides of the tower, and the rooms of the east front | Quad or forecourt |
| Long Room | North range, upper floor, x -22..8.8, over the cloister and the Dean's row (it was the dining hall; meals are now in the Great Hall). Exams, prep, prize-giving. **Walkable** (`../opening/wing/longroom.js`): from the chapel's organ loft by a door in its west wall (8.8, 26.7..27.7), or up a stone stair from the cloister's west door (-20.6, 23.6) | South through seven leaded windows to the quad; an oriel over the dais; a west gable window |
| Chapel | x 8.8..22, y 23.6..42; door at the east end of the cloister (11, 23.6); organ loft over the antechapel, stair on its south side | Rose window over the loft (south, the quad's side); a great five-light window over the altar (north); stained lancets in the sanctuary |
| Pembroke's office | North range, ground floor: x -9.3..-3.9, y 23.8..30.2; his door (-6.6, 23.6) and a side door (-7.95, 23.6) in the cloister | **North over the Kitchen Court**, where a car can come round by the service lane (the Porsche "under the window" on Sunday) |
| Carrow House | Ground floor (lobby, stairs) behind its door at (11, -20); upper corridor along y -24 from x 20 to -20 | North side over the quad (the common room, over the arch, sees the cloister and chapel); south side over the car park |
| Clock room | The tower's clock stage, x 20.85..26.25, y -2.7..2.7, floor z 13.3. **Walkable** (`../opening/wing/clockroom.js`): an iron gate in the corner of the third-floor landing (22.5, 2.7), then an iron spiral stair (22 risers) up through the floor | The backs of the four dials, lit by the day; the west dial's VII pane opens on the quad and North Hall below |
| Service corridor | Under the kitchens, the north-west block and North Hall: from the laundry's back door on the service yard (-34.5, 40.3) to the foot of North Hall's stairs | - |

## Inside, floor by floor (the plan, 23 December 2026)

The drawing is `polish/shots/school-2/school-layout.png` (made by `polish/tools/school2/plan.py`; git-ignored, re-run it after a change here). Each walked interior is its own scene joined to the quad at a real door (`../opening/shell.js` `doorway()`), so this table is the rule: **every door leads where it says, from every day's scene.**

### The doors of the quad, and what is behind them

| Door (campus) | In the wall of | Leads to | Walked on |
|---|---|---|---|
| Porch, oak pair (-22, 0) | North Hall | The lobby: boot room, coats and kit, the house phone; the main stairs up to the second floor | Every day |
| Service door (-22, -13.3), wall lantern | North Hall | Boot passage to the foot of the main stairs | Friday 3:30 AM, Saturday night (`service-entrance`, `sat-home`); shut otherwise |
| Green door (-22, -17.6) | North Hall | The back stair, up to the south end of the second-floor corridor, a few steps from Room 207 | By day once Theo has shown it (Friday 3:45 PM on), Saturday, Sunday morning |
| Tower west door (20.4, 0) | Main | The stair hall in the tower's foot (pigeonholes, the clock, Tucker's corner); from it: the **library** (27.65, -4.36), the **Great Hall** (24.7, 4.36), the **entrance hall** through the arch under the east flight (28.4, 0), and the stair up to the third floor and, from its landing, the iron gate and spiral stair to the **clock room** | By day (Friday afternoon, Saturday morning, Monday) |
| Chapel door (11, 23.6) | Cloister, east end | The **chapel**: antechapel under the organ loft, screen, stalls, sanctuary; the loft by its stair, and from the loft the door into the **Long Room** | By day, as the tower door |
| Long Room door (-20.6, 23.6) | Cloister, west end | A stone stair (two flights) up to the Long Room's screens passage | By day, as the tower door |
| Pembroke's door (-6.6, 23.6) and side door (-7.95, 23.6) | Cloister | Pembroke's office (Dean of Students), the Dean's row of the north range | Sunday morning |
| Carrow door (11, -20) | South range | Carrow House: lobby and stairs, then the upper corridor | Saturday Black Tie |
| Gatehouse arch (0, -24) | South range | The student car park, the Lodge Gate (0, -57) and the lane | Always open |
| Lodge door (9.2, -53.1) | Lodge | The porter's cottage | Shut |
| Car park side doors (±15, -42.1) | Car park walls | West: the track to the Athletic Building (Monday: the service gate instead). East: the hedged path to the shut gates on the faculty drive | Open as he comes, every step the yard is loaded |
| Athletic Building front door (-40, -45) | Athletic Building | The lobby; then the gym (door at x -43.5), the changing room (from the gym, x -52), the boat and kit store (from the gym, x -59.4), the stair to the gym's viewing balcony | Joined like the chapel: opens where the yard and the wing are both loaded (Friday 3:30 PM, Saturday morning, Monday), otherwise shut |
| Front doors (34.5, 0) | Main's east front | The forecourt | Locked (a card says to use the quad door) |

### Main (the clock tower's building)

```
 y 35 ┌──────────────────────────┐
      │ Main north: staff room,  │   (shut)
      │ Bursar                   │
 y 20 ├──────────────────────────┤   kitchens' door (shut) in the north wall
      │ dais · high table        │
      │ GREAT HALL               │   z .3 .. 7.8, three pointed windows west, sashes east
      │ (dining + assembly)      │   Room 12 and the corridor are above it, z 8.1
      │ minstrels' gallery over  │
 y 4.4├──[doors 24.7]────────────┤
quad  │ TOWER     │ ENTRANCE     │   front doors x 34.5 (locked)
door ►│ STAIR     ◄arch  HALL    │   porter, founder, war memorial,
x20.4 │ 45 steps  │ HEADMASTER ▪ │   School Office hatch (shut)
 y-4.4├──[doors 27.65]───────────┤
      │ LIBRARY, two storeys,    │   gallery z 3.9 on the east side, stair along the south wall
      │ gallery east             │
 y-20 ├──────────────────────────┤
      │ Main south: classrooms   │   (shut)
 y-35 └──────────────────────────┘
       x 22                x 34.5
```

- **Second floor (z 4.3):** the library's gallery (z 3.9), the Great Hall's minstrels' gallery, the Headmaster's study over the entrance hall (behind the HEADMASTER door; not walked yet).
- **Third floor (z 8.1):** the corridor (x 22.45..33.8, y 4.6..6.8) with its bay, Room 12 (English) north of it, Rooms 9–11 east of it (shut), glazed doors to the east front (shut); the classrooms over the library (shut). The stair's top landing is at its west end.
- **The clock room** (z 13.3, behind the dials): through the iron gate in the corner of the third-floor landing and up the spiral stair. The movement on its oak stand, the pendulum, weights on chains into their trunks, the winder's chair, carved names, pigeons; the hands show the story's time; the west dial's VII pane opens on the quad. The lantern hatch above stays shut.

### North Hall (boys)

- **Ground floor:** the porch and the lobby behind it (boot room, pegs, the house phone, a bike); the main stairs at its back; the boot passage from the service door to the stairs' foot; the back stair at the south end behind the green door. The day room (the old door to English in the lobby) is shut.
- **Second floor** (`../dorm`): one corridor north to south, x -32.3..-28.7. West side: 201, 202, 203, the common room (y -3..-11, looks west to Whitcombe House), 207 (Eli and Theo), 209. East side: 204, 205, 206, 208, 210. The main stair comes up at the north-east, the back stair at the south end.
- **Third floor:** rooms 301–310 (Gus in 302). Not walked.
- **Its look:** worn honey oak, off-white plaster, navy doors and curtains with old gold, team photos, posters, sticks, balls, boots and kit bags, socks on the radiators; a boys' common room (sagging sofa, television, dartboard, pizza box).

### The south range: the Masters' wing, the gatehouse and Carrow House

- **Ground floor**, west to east: the Masters' wing (common room and studies), the gatehouse arch, Carrow House's lobby and stairs (door at (11, -20)).
- **Upper floor: Carrow House**, the whole length of the range. The corridor runs east to west along y -24 from the stair landing (x 20) to x -20: rooms 1–3 and 7, 9 on the quad side, 4 (Fitz), 5, 6, 8, 10 on the car park side; the **common room over the gatehouse arch**, its windows north over the quad to the cloister and the chapel. (In the walked scene the hall scene stands in for it, so this is the frame its windows are drawn in: hall (x, y) is campus (20 - y, -24 + x).)
- **Its look:** dark mahogany panelling to the picture rail, a dark green frieze, a dark coffered ceiling, an oxblood runner, mahogany doors with brass numbers, deep green leather, oil portraits of old Carrow men under brass picture lights, low lamps and pools of light.

### The north range and the chapel

- **North range, ground floor:** the cloister (y 20..23.6), then the **Dean's row** behind it: the Dean's offices with **Pembroke's office** (x -9.3..-3.9, y 23.8..30.2) and the Bursar to the east. Their windows look north over the **Kitchen Court** (x -26..9, y 30.5..37), which the service lane reaches by a carriageway beside the kitchens.
- **North range, upper floor:** the **Long Room** (the old dining hall; floor about level with the organ loft): screens passage and minstrels' gallery at the west end, seven exam tables with green lamps, a stone fireplace with the arms, cases of cups, honours boards (scholarships, Oxford, Cambridge, captains, the Boat Race), painted oars, banners and portraits, a dais with the high table and the prize lectern. Reached from the chapel loft or by its own stair from the cloister's west door (-20.6, 23.6).
- **Chapel** (`../opening/wing/chapel.js`, in the wing scene): antechapel and organ loft (z ≈ 4.8) over its south end, under the rose window; an oak screen; collegiate stalls facing across the aisle; brass eagle lectern, font, house banners (North Hall, Carrow, Whitcombe), memorials; the sanctuary and a great window at the north end.

### Outside the ring

The grounds round the ring are built and walked (fix-school-2, 23 Dec: `../opening/grounds/yard.js`). One loop joins them: out of the car park's west side door, past the Athletic Building, up the west walk to the lawn and Whitcombe House, through the hedge gate into the service yard, through the arch into the service lane, down the carriageway into the Kitchen Court; or east along the lane, down the drive to the forecourt and the avenue.

- **The west walk and the west lawn** (x -60.5..-38.5, y -15..29): a gravel walk from the Athletic Building's forecourt north along North Hall's west side (x -43..-38.6), five clipped yews, two benches, three lamps. A yew hedge closes the north side, with a gate between brick piers and lanterns at x -41.3 into the service yard.
- **Whitcombe House** (girls; x -76.5..-60.5, y -12..14): two storeys and attics, brick with stone quoins and dressings. Two square bays face the lawn. A coped gable rises over the stone porch, which faces North Hall across the lawn up two steps between iron railings (door at (-60.5, 1); shut, not walked inside). Dormers, four stacks, ivy, lit windows.
- **The service yard** (x -66..-34.5, y 29..53.5): Mr. Briggs's workshop (timber on a brick plinth, slate roof, x -64.5..-56, y 30.5..37.5), the woodshed on the north wall, three coal bunkers, the log pile, cold frames, a wheelbarrow, and the laundry's back door (-34.5, 40.3) into the service corridor.
- **The north-west block** (study hall below, languages above; x -34.5..-22, y 20..33, eaves 8, ridge 12) joins North Hall to the north range. Tall sashes and a two-storey bay on its west side over the yard, two dormers, a chimney on its north gable over the Kitchen Court.
- **The laundry and boot room** (one storey, x -34.5..-26, y 33..43.8) run north from it to the kitchens. The back door on the yard is at (-34.5, 40.3); the kitchen-passage door on the court is at (-26, 35). Both are shut.
- **The service lane** (y 46.5..53.5) runs from the drive's north fork (x 49.6..56.2) west, between brick walls, behind the chapel and the kitchens, to the arch at x -38 (4.5 m, battlemented) into the service yard.
- **The kitchens** (x -26..-6, y 37..43.8): one storey of brick, five lit windows on the court, the kitchen door (-8.3, 37) and the scullery door on the carriageway (-6, 40.4), both shut; a lean-to slate roof from 4.6 m up to 7.4 m at the back, two louvred vents, the tall flue (-17, 42.6).
- **The Kitchen Court** (x -26..8.8, y 30.5..37, setts): bins, churns and crates by the kitchen door, a bench for the kitchen staff on the north-west block's wall, a drain, bay trees in tubs, a lamp. Pembroke's office and the Dean's row look down on it. The carriageway (x -6..8.8) runs north from it to the lane.
- **The forecourt** (x 38.5..60, y -20..8, gravel) before Main's east front: the founder in bronze on his plinth in the turning circle (49, -5.8), benches, two lamps, a stone pier with a lantern each side where the avenue begins (x 60). The drive runs through it, south to faculty parking and north to the lane.
- **The avenue** (y -9.3..-2.3, asphalt, kerbed) east toward the Front Gates: old redwoods close each side of the road (7.4 to 9 m off its middle, every 8 to 12 m), as the lane's are, with sword ferns under them and unlit iron lamps. Walked to x 200; the gates are at x 430.5.
- **Athletic Building** (x -70..-40, y -66..-40): built (fix-school-2, 23 Dec). Ground floor: the lobby (x -46.9..-40.35, y -49.9..-40.35) with a terrazzo floor, a trophy case with the Regents Cup, the honours board and notices, and an open stair to a landing and the gym's viewing balcony (z 3.4, x -56..-41.5, y -51.9..-50.1). The gym (y -65.65..-50.1) has a sprung maple court with painted lines, two baskets, climbing ropes, wall bars and trusses. The boys' changing room (x -57.9..-47.1) has 20 named lockers, pegs and benches, showers with steam, and a lost sock. The boat and kit store (x -69.65..-58.1) has racing shells on racks and trestles, oars, lacrosse sticks, nets and a rowing machine. The upper floor of the north range is not built. The playing field (a cinder track round a rugby pitch, centred at (-105, -100)) is seen from the air and through the trees. It cannot be walked yet.

**The landscape** (school-grounds, 23 Dec: `../opening/grounds/land.js`, `air.js`). No broadleaf trees anywhere round the school: redwoods only.

- **The forest floor:** sword ferns thick at the edge of the woods and thinning into them; redwood sorrel in mats; salal and huckleberry; fallen redwoods with moss on their backs and their root plates up; fairy rings of young redwoods round old stumps; ferns along the lane's and the avenue's verges.
- **The quad:** beds of roses, lavender and white flowers at the foot of the south range and North Hall, between the buttresses, with the doors left clear; climbing roses on the piers; box balls in stone urns either side of the porch and the tower door, roses in urns at Carrow's door; a fingerpost at the south-east lawn corner (3.05, -17.1): NORTH HALL, CARROW HOUSE, CHAPEL · LIBRARY; Mr. Briggs's barrow, rake and raked needles on the south-west lawn (-15.6, -13.8). The lawns are mown in stripes.
- **The west lawn:** beds either side of Whitcombe's porch, a border along the yew hedge, a bronze sundial in a ring of lavender at (-51.5, 15).
- **The forecourt:** roses round the founder; the school flag (navy, XIII) on a white pole at (56.8, 5.6).
- **The service yard:** the laundry van (cream over green) by the north wall, two raised herb beds by the workshop, compost bays, pallets, gas bottles, a hose reel, a washing line of kitchen cloths, a bay in a pot; steam from the kitchens' vents and door.
- **Signs** (painted boards): REDWOOD ACADEMY on the lane outside the Lodge Gate, STUDENT PARKING, ATHLETICS · FIELDS, SERVICE LANE, the avenue's 10 MPH board, MAIN BUILDING, WHITCOMBE HOUSE, SERVICE YARD, PLAYING FIELDS.
- **The air:** shafts of sun through the canopy by day, mist low in the trees at the edges, rooks wheeling over the canopy.

Still not walked, the next places for missions: the Masters' common room, the Headmaster's study, the kitchens inside, Whitcombe House inside, the playing field, the tower's lantern, the avenue beyond x 200.

## The teaching floor, and Friday afternoon's walk

The classrooms are in **Main**, the clock tower's building. North Hall is the dormitory. They face each other across the quad, so leaving class means **down the tower stair, out under the clock, and straight across to the porch**.

### Room 12

`../classroom` is used as it is. Its frame is the campus frame, moved and not turned:

> **campus (x, y, z) = (26.26 + x, 7.0 + y, 8.1 + z)**

| Part | Classroom | Campus |
|---|---|---|
| Room | x -4..4, y 0..10 | x 22.26..30.26, y 7..17, floor z 8.1 |
| Outer face of the window wall | x -4.26 | x 22.0, Main's quad wall |
| Four windows, 1.4 wide, 1.05 to 3.3 over the floor | y 1.55, 3.85, 6.15, 8.45 | y 8.55, 10.85, 13.15, 15.45; z 9.15..11.4 |
| Door, 0.92 x 2.15 | (2.8, 0) | (29.06, 7.0), opens south into the corridor |
| Corridor, 2.2 m wide, as already drawn | x -3.5..8, y -2.4..-0.2 | x 22.76..34.26, y 4.6..6.8. A fifth window like the four ends it in the west: y 5.7, z 9.15..11.4. East of x 29.2 it widens south into a bay, y 0.4..4.6, with windows to the forecourt |

Its sun comes from bearing 255, so the window wall has to face west, and the only west wall in Main is the quad wall. Nothing else can stand between it and the room.

### The tower stair

Inside the tower's foot: **x 20.9..28.4, y -3.8..3.8, z 0.3 to 8.1, open in the middle**. 45 steps of 17.3 cm, 28 cm going, flights 1.5 m wide round three walls. The west wall stays clear for the door below and the great window above.

| Piece | Where |
|---|---|
| Out of Room 12 | turn **right** (west), 5 m along the corridor |
| Arch through the tower's north wall | x 22.9..24.1, y 3.8..4.6, z 8.1 |
| Top landing | x 20.9..24.1, y 2.3..3.8, z 8.1. The great window (3.4 m wide, z 6.9..10.2, centred on y 0) is beside it, sun coming in |
| First flight, east along the north wall | x 24.1..26.9, 11 steps, to z 6.19 |
| Corner, then south along the east wall | y 2.3..-2.3, 17 steps, to z 3.25 |
| Corner, then west along the south wall | x 26.9..22.4, 17 steps, to the floor, z 0.3 |
| Floor | turn right to the west door. An arch under the east flight, y -1.2..1.2, leads to the entrance hall (x 28.8..34.3, y -4.2..4.2) and the shut east doors |
| **West door** | (20.4, 0), facing west: opening 2.4 m wide, springing at z 2.8, point at z 4.5, two leaves. Outside, two steps of 15 cm, then paving at x 18.95 |

Stairs about 13 m, corridor and floor about 10 m, quad 40 m: a minute or so from desk to dormitory door at a walk.

### Across the grounds

From the west door the axis path runs due west, y = 0, round either side of the armillary (solid to 1.8 m), to the porch arch (-19.5, 0) and North Hall's oak doors (-22, 0). All of it is walkable already except the tower's steps and doorway. They need one more rectangle, **x 18.4..21.0, y -1.05..1.05**, the floor rising to 0.15 at x 18.95 and 0.30 at x 19.35, with the solid blocks there split either side of it **in the afternoon only**. At night the door is locked and nothing changes.

North Hall's lobby (`../opening/lobby.js`) is then entered by its front doors. The door in it that led to English belongs to the day room and stays shut.

### The light at 3:30

| | |
|---|---|
| Sun | bearing 255 (west, a little south), 29 degrees up. Towards the sun: (-0.845, -0.226, 0.485) |
| In sunlight | The tower, Main, the chapel gable, the east half of the quad |
| In shade | North Hall's front, the porch, the west half: its shadow ends near the armillary |
| The clock | 3:30 |

## For activities on campus

Open ground the player can already walk on (from `scene.js`; do not change it):

| Where | Rectangle (x0, y0, x1, y1) |
|---|---|
| Porch | -21.7, -1.5, -18, 1.5 |
| Quad and cloister walk | -21.7, -19.65, 21.7, 23.25 |
| Gatehouse passage | -1.75, -29.5, 1.75, -18 |
| Car park | -14.6, -56.55, 14.6, -28.35 |

Doors in the quad's walls (all are listed with what they lead to in "Inside, floor by floor"): the porch (-22, 0); the service door (-22, -13.3); the green door (-22, -17.6); the tower's west door (20.4, 0); the chapel door (11, 23.6); the Long Room's stair door (-20.6, 23.6); Pembroke's two doors (-6.6 and -7.95, 23.6); Carrow's door (11, -20). The car park's side doors at (±15, -42.1) open too (west to the Athletic Building, east to the hedged path; on Monday the west one is the iron service gate). Still shut on every day: the Lodge door (9.2, -53.1).

Places with room for something to happen: the four lawns (about 13 x 11 m each); the paving round the armillary; the tower steps; the seven benches (four on the cross paths, three in the cloister); the notice board in the cloister; the Lodge's lit window; the turning circle; Eli's parking space.

**Three ways back in at night**, all of which fit the plan:

1. **The service door** (-22, -13.3), in North Hall's quad face, three bays south of the porch, under its own wall lantern. Behind it a short boot passage runs to the foot of the main stairs. This is how Friday ends: Going Home parks the Porsche in its bay, Eli walks through the gatehouse arch, turns left and goes in by it (Darius's shoe holds it open). It is drawn on every day, shut and locked except that night. (The green door at (-22, -17.6), the back stair's, is a different door: by day it is the shortcut up to the corridor by Room 207.)
2. **Car park wall and cloister:** west door of the car park (-15, -42.1), round the outside of North Hall to the north-west block, in by a study hall window (first floor, west side), through the cloister's west end. Passes under Room 207.
3. **Through the quad:** gatehouse, then the hedges. The dark line is along the foot of the Masters' wing and North Hall. The stair window in the tower and the landing window in North Hall both look at it.

## What each road sees

| Road | Sees | Place on the plan |
|---|---|---|
| Ridge Gate | East front and forecourt, from the steps | Race (x, y) is campus (62 + y, -5.8 - x) |
| Keep Up | The car park, the Lodge, the gatehouse and the tower from 8 m outside the Lodge Gate, then the redwood lane, the Academy gates at 392 m, Summit Gas | Keep Up's world (x, y) is campus (-1 - x, -65 - y): `P()` and `SCHOOL` in `../routes/keep-up/academy.js` |
| The Regents | The car park from the crane's last picture, the Lodge Gate, the fork, the drive round the car park wall and through faculty parking, the east front and the clock tower, the forecourt, the maple avenue, the Front Gates at s 356 | s 0 is campus (74.5, -5.8) heading east: campus (74.5 + y, -5.8 - x). Built by `schoolByDay()` in `../routes/regents/academy.js` |
| Going Home | Summit Gas, the Academy gates, the redwood lane uphill, the Lodge Gate, the car park; parks in the Porsche's bay | Keep Up's first 400 m reversed; campus (X, Y) is road (`M.lodge` + 57 + Y, X). Built by `../routes/going-home/school.js` |
| Sagittarius | The Front Gates, the avenue, the forecourt and the east front from the east | Campus (427.2, -5.8) is its gates. `schoolByDay({only: 'front', avenue: 392, gates: 392, clock: [5, 16]})` in its `school.js`; the avenue is level with the forecourt |
| Altair to Siberia, Aries, Gemini | Nothing | - |

## Where scenes disagree

| What | Ridge Gate, Keep Up | Regents | Going Home | Quad, before this pass | North Hall's windows | Rule |
|---|---|---|---|---|---|---|
| Tower top | Hipped roof, lantern, finial, 27.5 m | same | Battlements, pinnacles, spire, 44 m | Battlements, turrets, spire, 34 m | Flat top, 25 m | 27.5 m, lantern and finial |
| Tower width | 6.3 | 6.3 | 8.6 | 8.4 | 8.4 | 8.4 below, 6.3 above |
| Clock centre | 15.7 | 15.7 | 26.8, dial 7.8 m | 16.2 | 16.2 | 15.7, face 3.9 m |
| Bays, east front | 13 of 5.4 m | same | 19 of 5.4 m | - | - | 13 |
| Windows lit | All | All, at 11 AM | Five | About one in three | One in three | All at 11 PM, few at 3 AM, none by day |
| Roof | Slate with dormers | Paler slate | Slate, six dormers | Slate | - | Slate `#5f6670`, dormer in every bay of the front |
| Brick | Wine red | Paler, orange | Orange at the kitchens | Orange red | Brown | `#7a3f34` |
| Founded | - | - | 1871 | 1887 | - | 1887 |
| Front Gates | 392 m, stone and iron | 392 m from the steps (s 356), stone piers 3.5 m (Keep Up's builder) | Not seen any more: comes in by the Lodge Gate | - | - | 392 m, stone |
| Avenue trees | Redwoods, ferns | Maples | Redwood lane (Keep Up's) | - | - | Maples, redwoods behind |
| Lamps | 3.9 m, tapered glass | 4.3 m, round | Lantern | 3.9 m, four-sided | Point of light | Four-sided lantern, 3.9 m |
| Clock at 3:30 PM | - | - | - | - | 10:50 | 3:30 |
| Room 12 | - | - | - | - | A door in North Hall's lobby | Main, third floor, looking at North Hall |
| Moon | Behind the building | - | - | South-east, 42° up | South-east | South-east; not in Room 207's window |
| Windows by day | - | Lit at 11 AM | - | - | Lit at 3:30 PM, lamp pools on the grass | Dark glass, a lamp on here and there inside |
| Tower over the avenue | 5.8 m south of the avenue's axis | On the axis | Ahead on the left | - | - | 5.8 m off |

Also found, between the rooms and the plan:

- The classroom's windows do not show the quad and North Hall yet. They should: the room is in Main and looks west.
- `CAMPUS-ACTIVITIES.md` puts the window of Room 12 along the front of North Hall. Room 12 is on the third floor of Main, so the window by which to slip back in belongs to the study hall, first floor, north-west block, west side.
- North Hall's windows show round-headed windows on every wall of the quad. The quad has square stone-framed ones, and tall pointed ones only at the foot of Main.

**Two things the plan allows itself.** They cannot be seen by a player and must not be "corrected":

- The clock stage is flush with the quad face (x 20.4) when seen from the quad, and flush with the east face (x 35.2) when seen from the road.

## Building the front

`schoolGrounds(o)` in `../routes/keep-up/academy.js` builds the whole school in Keep Up's frame. With no options it is exactly Keep Up's start (and Going Home's arrival). The options:

| option | what |
|---|---|
| `front: true` | also Main's east front (13 bays, sashes, shutters, dormers, chimneys), the tower's road face with its door and steps, the forecourt with its lawns and balustrades, faculty parking with five parked cars, redwoods round them |
| `only: 'front'` | only that, not the quad, the car park and the other ranges (for a road that sees the school from the east only) |
| `avenue: L`, `gates: G` | L metres of the maple avenue east of the forecourt, and the Front Gates G metres from the steps (piers, lanterns, iron leaves, the curved wall) |
| `lane: L` | L metres of the redwood lane south of the Lodge Gate (the start of the city road) |
| `split: s` | draw the tower's quad face while the player's s < s and its road face after |

Keep Up's frame: campus (X, Y, Z) is `P(X, Y, Z) = [SCHOOL.gx - X, SCHOOL.gy + SCHOOL.GY - Y, Z]`; a road places it with `K.group` / its own transform. `../routes/regents/academy.js` shows how: `schoolByDay({o, X0, Y0, h, ...options})` lays campus (X0, Y0) at world point `o`, campus east along world heading `h`, recolours the surfaces for daylight and calls `schoolGrounds`. A road coming up the avenue from the Front Gates (Sagittarius) can call it with `{only: 'front', avenue: 392, gates: 392}` and its own `o`, `X0: 427.2, Y0: -5.8` and heading, after adding `../keep-up/academy.js` and `../regents/academy.js` to its `files.txt`.

## The shared road model

`campus.js` is this school at low detail for the roads: the east front drawn exactly as Ridge Gate draws it (3,724 triangles), and everything behind it (1,590). Roads other than Ridge Gate should call it in place of their own copy.

## What is in the game and what is not yet (19 December 2026)

This sheet is the target. Not yet in the game: the tower's new head, the photo surfaces, morning and afternoon light and the opening tower door on the quad; the new tower in North Hall's windows; `campus.js` in any road. All are finished as patches or files and wait to be put in.
