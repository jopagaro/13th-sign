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
      y 47.5        arch x -10      kitchens x -26..9, y 37..44
   ┌────────┐
   │ yard   │   ┌──────────┬───────────────────────┬──────────┐ y 42
   │x-60..-34   │ Studies  │  Dining Hall (above)  │  Chapel  ├──────┐ y 35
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
| **Lodge Gate** | (0, -57), the foot of the student car park | The redwood lane south, the Academy gates on the lane (Keep Up's s 392), Summit Gas (s 545), Blackwood Pass and the city, Port Aurelia | Keep Up leaves by it on Friday at 11 PM; Going Home comes back by it at 3:30 AM and parks in the Porsche's bay |
| **Front Gates** | 392 m east of Main's steps, at the end of the maple avenue (y = -5.8) | The bay road: Chapel Grade, the Elbows, down to Ellery Cove | The Regents leave by it on Saturday at 11 AM; Sagittarius comes back up it to the forecourt |

The Porsche lives in the student car park, so a car going out the front first takes **the drive**: out of the Lodge Gate, left at once off the lane (the lane goes on south to the city), east along the outside of the car park wall (y -64.9), north up x 52.8 through faculty parking, along the east front and round on to the avenue. `DRIVE` in `../routes/regents/route.js` is that shape; the Regents' opening drives it. The fork outside the Lodge Gate is where the two roads part.

## Buildings

Floor numbers are American: the first floor is the ground floor.

| Building | Footprint (x, y) | Floors | Wall top / ridge | Windows and character |
|---|---|---|---|---|
| **North Hall** (boys) | -34.5..-22, -20..20 | 3: z 0, 4.3, 7.7 | 11.4 / 17.1 | Quad face: 8 bays at y ±4.7, ±9, ±13.3, ±17.6, stone-mullioned, with a porch in the middle (4.5 m deep arch, oak doors at x -22, y 0). Three gables. Three brick chimney stacks |
| **Main**, quad side | 22..34.5, -20..20 | hall height (to z 7.8), teaching floor over it at z 8.1 | 12.2 / 15.3 | Three tall pointed windows each side of the tower; above them five classroom windows each side, 1.4 x 2.25 m, sill z 9.15; buttresses with pinnacles |
| **Main**, east front | 22..34.5, -35.1..35.1 | 3: z 0.4, 4.3, 8.1, and dormers | 12.1 / 15.2 | 13 bays of 5.4 m, the tower is the middle one. Two sashes a floor in each bay: 78 windows. The 4th bay each side of the tower stands 1.65 m forward. A dormer in every bay, a chimney in every second one |
| **Clock tower** | quad face x 20.4, 8.4 wide below z 13; east face x 35.2 | - | see below | West door to the quad, east door to the forecourt, a passage between them |
| **North range** | -22..8.8, 20..33 | cloister, hall above | 11.0 / 16.0 | Ten cloister arches 4.4 m apart; seven big mullioned windows above at z 6.3 |
| **Chapel** | 8.8..22, 20..42 | one tall space | 11.6 / 19.8 | Gable to the quad with the rose window (2.1 m radius, centre z 10.9); turrets either side |
| **North-west block** (study hall, languages) | -34.5..-22, 20..33 | 2 | 8.0 / 12.0 | Joins North Hall to the north range. Tall white sashes on its west side |
| **Gatehouse** | -5.2..5.2, -28.7..-19.3 | arch, two floors over it | 12.2, corner turrets to 16.8 | Arch 4 m wide, 2.5 m to the springing, 5.2 m to the top. Setts underfoot. School arms over both faces |
| **Masters' wing** | -22..-4.4, -28..-20 | 2 | 7.9 / 12.4 | 4 bays each face |
| **Carrow House** (the Regents) | 4.4..22, -28..-20 | 2 | 7.9 / 12.4 | 4 bays each face, single rooms |
| **Lodge** | 9.2..14.9, -56.9..-51.6 | 1 | 3.2 / 5.9 | The porter's cottage by the Lodge Gate; lit all night |
| **Kitchens** | -26..9, 37..43.8 | 1 | 4.6 / 7.4 | Lean-to slate roof, two louvred vents, one tall flue |
| **Whitcombe House** (girls) | -76.5..-60.5, -12..14 | 2 | 7.3 / 11 | Across the west lawn, 26 m from North Hall. Seen only from North Hall's west side |
| **Athletic Building** | -70..-40, -66..-40 | 2 | 8.0 / 11 | 1960s wing on a brick base. Not in any scene yet |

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

It stands **27.5 m** to the finial. The redwoods (30 to 45 m) are taller. It has no spire, no battlements and no pinnacles above the roof line.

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
- **Car park walls:** brick, 2.5 m, stone cap. There is a plank door in each side wall at y -42.1, where the hedge is broken: the west one to the Athletic Building, the east one to the forecourt and faculty parking.
- **Lamps:** one pattern. Black iron post 3.9 m high with a four-sided lantern. On walls, the same lantern on a bracket. Positions in the quad are in `layout.js` and `scene.js`.
- **Quad trees:** three redwoods, at (-11, 10.6), (11.6, -9.8) and (11.2, 10.8), 23, 20 and 15 m.
- **Service lane:** leaves the drive at the north fork, 7 m wide between brick walls, runs west behind the chapel and the kitchens, through the arch (sign: KITCHENS), to the yard.

## What is behind which windows

| Indoors | Where it is | Sees |
|---|---|---|
| North Hall, second floor (`../dorm`) | Corridor x -32.2..-28.8, y 18 down to -21.6, floor z 4.3. Dorm (x, y, z) is campus (-30.5 - x, 18 - y, z + 4.3) | Window seats and the landing look **east over the quad** to the tower. The far window looks south to the car park. The common room looks west to Whitcombe House |
| Room 207 (`../room`) | Second floor, west side, about (-35, -14.5). Its window wall is the west wall | **The west lawn and the redwoods.** No tower, no quad. Moonlight comes over the roof late at night, so light on the floor but no moon's disc |
| Lobby and stairs (`../opening/lobby.js`) | First floor, behind the porch | Front doors open on (-22, 0) |
| English, Room 12 (`../classroom`) | **Main, third floor**, north of the tower, over the Great Hall. See "The teaching floor" | **West over the quad:** lawns below, the front of North Hall opposite, redwoods and the ridge above its roof |
| Library | Main, first floor, south of the tower: x 22.4..34.1, y -19.6..-4.4, floor z 0.3, 7.5 m high, gallery at z 3.9. Door from the entrance hall at (31.5, -4.2) | West through three tall pointed windows at y -17.37, -12.10, -6.83 (2.7 m wide, z 2.2..7.9) to the quad; east through the front's sashes to the forecourt |
| Great Hall | Main, quad side, north of the tower | The quad |
| Main stair | Inside the tower; the great window over the west door (z 6.9) lights it | The quad, from the top landing |
| Headmaster's study | Main, second floor, behind the tower, over the entrance hall | The forecourt and the avenue |
| Other classrooms | Main, third floor both sides of the tower, and the rooms of the east front | Quad or forecourt |
| Dining Hall | Over the cloister, the seven big windows | The quad |
| Chapel | Behind the rose window; door at the east end of the cloister (11, 23.6) | - |
| Clock room | Behind the dials, up the tower stair | - |
| Service corridor | Under the kitchens, the north-west block and North Hall: from the yard's back door (about -34, 45) to the foot of North Hall's stairs | - |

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

Doors that exist in the walls and could be opened later: the porch (-22, 0); the tower's west door (20.4, 0); the cloister doors at (-6.6, 23.6) into the north range and (11, 23.6) into the chapel; the car park's side doors at (±15, -42.1); the Lodge door (9.2, -53.1).

Places with room for something to happen: the four lawns (about 13 x 11 m each); the paving round the armillary; the tower steps; the seven benches (four on the cross paths, three in the cloister); the notice board in the cloister; the Lodge's lit window; the turning circle; Eli's parking space.

**Three ways back in at night**, all of which fit the plan:

1. **Service lane:** arch, yard, back door, service corridor, North Hall's cellar stairs. This is how Friday ends: Going Home parks the Porsche in its bay and Eli walks from the car park to the service door. No windows look at it but the kitchen's.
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
