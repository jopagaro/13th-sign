# Done: the school's inside, fix-school-2 (23 Dec 2026)

The school's layout is now one plan, and every door leads where the plan says. Main has two new rooms, the chapel opens, and the two houses look like different houses. Nothing is committed.

- **Plan:** `docs/CAMPUS.md`, new section "Inside, floor by floor".
- **Diagram:** `shots/school-2/school-layout.png` (also in `shots/school-plan/`). It is drawn by `tools/school2/plan.py`.
- **Before/after sheet:** `shots/school-2/contact-school-2.jpg`.

## 1. The plan

Inventory of every space, door and window, and what was wrong:

| Problem | Fix |
|---|---|
| The **service door** was a window by day and a door at night, 4 m from the green door | It is drawn every day, shut and locked except on the nights Eli comes home. The plan names both doors: the service door leads by a boot passage to the stair foot; the green door is the back stair to Room 207's end. CAMPUS's old "service lane, cellar stairs" way in is replaced by what the game does. |
| **Pembroke's office** looked onto a "Headmaster's court" that wasn't on the plan, and the Porsche starts "under the window" | It is in the north range's **Dean's row** and looks north over a new **Kitchen Court** that the service lane reaches. The kitchens move west to make room for the carriageway. |
| **Carrow House** had a 40 m corridor in a 17.6 m house | Carrow's upper floor runs the whole south range, over the Masters' wing and the gatehouse arch. Its common room is over the arch, and its windows are drawn in that frame. |
| North Hall's rooms stuck out past its west wall | The plan makes the building 16 m deep. |
| Third floor | Rooms 301–310 exist on the plan and are not walked. |
| The library door was at (31.5, −4.2) in CAMPUS and (27.65, −4.36) in the game | CAMPUS uses the game's position. |
| The entrance hall and the Great Hall existed on paper only | Both are now built (section 2). |
| The "Dining Hall" over the cloister | Renamed the **Long Room**. Meals are in the Great Hall. |

## 2. What's new, and how to reach it

The new rooms in Main and the chapel are part of the `wing` scene, which is loaded by day: Friday 3:30 PM, Saturday morning and Monday. On other days these doors stay shut.

- **Great Hall** (helper; `opening/wing/greathall.js`, `greathall_art.js`):
  - Through the tower's west door, then the double doors in the stair hall's north wall, at (24.7, 4.36).
  - The dining and assembly hall: three laid tables, a dais and high table, a fireplace with the arms, headmasters' portraits and board, a minstrels' gallery, a piano, and people.
- **Entrance hall** (same helper):
  - Through the arch under the stair's east flight, at (28.4, 0).
  - Marble floor, the founder's portrait, the war memorial, the porter's desk, a trophy cabinet, the School Office hatch and the HEADMASTER door. The front doors are locked.
- **Chapel** (helper; `opening/wing/chapel.js`, `chapel-bake.mjs`, `opening/chapel/patch.py`, `join.js`):
  - The cloister's east door, at (11, 23.6), opens as Eli walks up.
  - Inside: an antechapel under the organ loft (walkable by its stair), a rose window, an oak screen, stalls, an eagle lectern, a font, house banners, memorials, and a north window over the altar.
  - Proved by walking in from the quad and back out.
- **Carrow House** (helper; `opening/carrow/house.js`, `patch.py`):
  - Dark mahogany panels, a green frieze, a dark coffered ceiling, an oxblood runner, mahogany doors and brass.
  - Green leather, seven oil portraits under brass picture lights, and low lamps that leave pools of light.
- **North Hall** (helper; `dorm/dorm.js`, `dorm/night.js`, `opening/lobby.js`):
  - Worn oak, off-white plaster, navy and old gold, sports kit, a boot room with a bike, team photos and posters.
  - The common room is a boys' room: a television, a dartboard and pizza.
  - All of it disappears in Carrow mode, where the hall scene stands in for Carrow.
- **Mine:**
  - The service door (`opening/adapt2.py`, `opening/backstair/patch.py`).
  - Five stale `CARROW_OFF` entries removed (`opening/carrow/house.js`).
  - The office comment (`opening/sunday/office.js`).
  - CAMPUS.md, the diagram and the shots.

## 3. Memory and tests

- **Mac app:** I measured it with the Master app's own binary in a test bundle (scratchpad, deleted), on the Friday `classroom` step. That step loads five scenes: the classroom, the wing (with the Great Hall, entrance hall and chapel), the hall, Room 207 and the yard. The camera was sent into the chapel and the Great Hall. Peak footprint of the WebContent process:
  - HEAD page: **2,737 MB**.
  - Now: **2,661 MB**.
  - The peak did not rise, so it stays well under 8 GB. The app draws the Great Hall correctly (`after/macapp-greathall.jpg`).
- **Light maps and page size:** `light.bin` went from 1.15 MB to 1.69 MB, plus `light-chapel.bin` at 0.53 MB. The page went from about 48.4 MB to 49.5 MB. No new scene engines were added; the rooms live in the wing scene, which is already loaded on those steps.
- **Checks:**
  - `python3 -B opening/build.py` builds.
  - `node systems/test.mjs`: 36/36.
  - `opening/wing/check.js` (desk → stair → quad → North Hall → Room 207) passes (`after/walk-check-desk-to-207.jpg`).
  - Smoke loads of `hall`, `service-entrance`, `bt-carrow`, `damage-control` and `gates` showed no page errors.

## 4. Round two: more places to walk (the lead's list)

All of these are walked with no fades, and each was proved by a key-driven walk there and back.

- **Clock room** (helper; `opening/wing/clockroom.js`, `clockroom_art.js`, `clock-bake.mjs`):
  - **Way in:** through the iron gate in the corner of the third-floor landing (by the great window), then up an iron spiral stair (22 risers) to the clock stage at z 13.3.
  - **Inside:**
    - the milk-glass backs of the four dials, the hands showing the story's time, and the movement on its oak stand with a swinging pendulum and a ticking escape wheel;
    - weights on chains into their trunks, the winder's chair, carved names, pigeons, and the maker's plate (E. Halloran & Sons, 1887);
    - the west dial's VII pane opens on the quad and North Hall.
- **Long Room** (helper; `opening/wing/longroom.js`, `longroom-bake.mjs`):
  - **Ways in:** through a door in the chapel organ loft's west wall, or up a new stone stair behind a new quad door at the cloister's west end (−20.6, 23.6).
  - **Inside:**
    - a screens passage, a minstrels' gallery, an arch-braced roof, and seven leaded windows to the quad;
    - exam tables with green lamps, a fireplace with the arms, cases of cups, and honours boards (scholarships, Oxford, Cambridge, captains, the Boat Race);
    - oars, banners, portraits, and a dais with the prize lectern.
- **Car park side doors** (helper; `opening/athletic/patch.py`, `yard.js`, `join.js`):
  - Oak plank pairs at (±15, −42.1) that open as he comes.
  - **West door:** leads by a gravel track to the Athletic Building. On Monday it is still Briggs's iron service gate.
  - **East door:** leads to a short hedged path that ends at shut iron gates on the faculty drive.
  - The black sedan now parks one bay north so the east door is clear.
- **Athletic Building** (same helper; `opening/wing/athletic.js`, `athletic_art.js`, `athletic-bake.mjs`):
  - **Outside:** a 1964 brick-and-steel wing with ATHLETICS 1964 in brass, a canopied door at (−40, −45), and a forecourt. The playing field shows through the trees.
  - **Inside:**
    - a lobby with the Regents Cup and an open stair to the gym's viewing balcony;
    - the gym/court, with a sprung maple floor, lines, baskets, ropes and wall bars;
    - the changing room, with named lockers, showers and steam;
    - the boat and kit store, with shells, oars, sticks and a rowing machine.
  - **Second dressing pass** (asked for by the lead) adds the oar racks, rigger parts, crew photos and pennants, team boards, wet floor marks, the workbench, the coach's office window, and pooled light. Status: SEE_ATHLETIC.
- **Pembroke's office window** (mine; `opening/sunday/patch.py` `courtView`, office scene only): the window now looks north over the **Kitchen Court**. The view shows:
  - setts with a gutter;
  - the kitchens' brick front with lit windows and a door, their slate roof, the tall flue and steam from the vents;
  - the carriageway to the service lane on the right;
  - redwoods over everything.

  Room 207 keeps its own view of the west lawn. Shot: `after/office-window.jpg`.
- **Plan and diagram:**
  - `docs/CAMPUS.md` covers every new door and room. The doors table gains the Long Room's door, the clock gate, the side doors and the Athletic door.
  - `shots/school-2/school-layout.png` is redrawn, with new insets for the Long Room and the clock room and the Athletic Building's rooms and paths on the ground plan.
- **Light:** each room has its own small stacked light grid, placed in spare layers of the existing 3D light texture. The texture did not grow for the Long Room or the clock room.

| File | Size |
|---|---|
| `light.bin` | 1.69 MB, unchanged |
| clock | 31 kB |
| Long Room | 0.53 MB |
| Athletic | 0.32 MB |

MEMORY2

## Left

- Not walked yet. The next places for missions are the Headmaster's study, the Masters' common room, the kitchens and service lane, Whitcombe House inside, the playing field, and the tower's lantern.
- The Long Room's minstrels' gallery can't be walked onto.
- The store's west doors stay shut.
- In the clock room's view out, the redwoods read as flat stripes.
- Carrow's far-end window looks west where North Hall stands.
- The chapel's side windows can't be seen from the quad.
- The road models still draw North Hall 12.5 m deep and the kitchens at their old size. No road shows either.
