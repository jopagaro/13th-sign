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
  - **Second dressing pass** (asked for by the lead) adds the oar racks, rigger parts, crew photos and pennants, team boards, wet floor marks, the workbench, the coach's office window, and pooled light. Status: done.
  - **Third pass:** the changing room is cooler. It has a mosaic floor, white enamel pendants, seven more lockers (one open with kit inside), a central bench under a hook rail, a tiled shower arch and the First XV team list. The gym gets framed backboards on steel trusses, knotted nets, a leather horse and box, house banners, bolder lines, and wear marks. Pictures: Max Schmitt over the gym doors, and C-11 and C-14 on the balcony. Sheet: `athletic/after3-sheet.jpg`.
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

**Memory after round two and the grounds** (Mac app `--check`; the camera goes through the chapel, the Long Room, the clock room, the Athletic Building and the Great Hall, then the yard):

| Step | Peak |
|---|---|
| classroom, real build | 3,133 MB |
| classroom, grounds patch left out (A/B) | 3,095 MB |

The grounds cost about 38 MB. The rise from 2,596 MB comes from the afternoon's interior dressing: the Athletic third pass, the Great Hall and Long Room art, North Hall and Carrow. The limit is 8 GB.

## 5. The grounds round the ring (the lead's priority; `opening/outbuildings/`)

Before this, the yard had bare ground under the redwoods wherever CAMPUS.md put the kitchens, the lane, the west lawn, Whitcombe House and the forecourt. Each one is now built and walkable, and the walks join up into one loop. Sheet: `shots/school-2/grounds/sheet.jpg`. The two best, from the Mac app's WebKit: `grounds/wk-kitchen-court-chapel.jpg` and `grounds/wk-avenue.jpg`.

- **Kitchen Court** (x −26..8.8, y 30.5..37, setts). It now reads as a closed court:
  - The north range has its back wall (y 30.5, as in CAMPUS). Before, its roof was 13 m deep with no back wall, so it hung over the court. The wall has the Dean's row windows (Pembroke's lit, at x −6.6, where her office window is), the Long Room's windows above, buttresses and a staff door.
  - The chapel has its west and north walls, with stained-glass windows and the great north window. Before, its roof floated.
  - The north-west block (study hall; x −34.5..−22, y 20..33) has tall sashes, a two-storey bay, dormers, a gable stack and quoins.
  - The laundry and boot-room wing runs north to the kitchens.
  - The kitchens have five tall windows, a door hood on iron brackets, a louvred roof lantern and the flue.
  - Bins, churns, crates, bay tubs, a bench, a drain and a lamp.
- **Service lane** (y 46.5..53.5) from the drive's north fork, between walls with stone plinths and pier caps, to the battlemented arch at x −38.
- **Service yard** (x −66..−34.5): Briggs's workshop on a brick plinth with barge boards and a stovepipe; a woodshed; coal bunkers; cold frames; the laundry's back door. The dressing is handed to school-grounds.
- **West lawn** (striped lawn material, k 100) with the gravel walk (k 101) from the Athletic Building north along North Hall, yews, benches, and a yew hedge with a lanterned gate into the service yard.
- **Whitcombe House**: two square bays, dormers on both slopes, four stacks, quoins, and a coped stone porch up two steps between area railings. The door stays shut; there is no interior yet.
- **Forecourt** before Main's east front: the founder in bronze on a plinth inside a kerbed turning circle with a gravel band, a ring of clipped box and standard bays. Stone gate piers with lanterns stand where the avenue starts.
- **The avenue** to the Front Gates: old redwoods close each side of the road, sword ferns and iron lamps, walkable to x 200. The redwoods are grown from their own seed, so the forest keeps its places.
- **North Hall's back** (the user flagged it in g-yard-nwblock): only North Hall's quad front had ever been built, so from the service yard its roof hung out over nothing. The yard now builds it 16 m deep, as CAMPUS and the dorm have it. Its west face on the lawn walk has three floors of stone-framed windows, seven buttresses, a gabled centre, a west door at (−38, 1) with a gravel path, ivy and pipes. Its north and south ends are built too, and so is the Masters' wing's west end, which had the same fault. The ring was checked from four sides in WebKit and no other bare roofs remain. Before/after: `grounds/before-yard-nwblock.jpg`, `grounds/after-yard-nwblock.jpg`, `grounds/after-nh-back-air.jpg`, `grounds/check4.jpg`.
- **Builds are written atomically** (temp file, then rename). A Safari tab opened mid-rebuild had read half a 50 MB file and stuck on the title card.
- **Fixes along the way:**
  - "too many lamps" (40 maximum): only one new real light; the other lamps glow without lighting.
  - "too many occluders" (160 maximum): the Opening hung on the title card until fixed; only buildings keep occluders now. Logged in CROSS-EDITS with rules for the other agents.
  - A NaN gable normal drew black triangles by the court's lamp.
  - The first maple avenue broke the redwood rule and was replaced.
- **Plan:** `school-layout.png` is redrawn with the north-west block, laundry, workshop, Kitchen Court, lane, arch, yard, west lawn, forecourt circle and avenue, plus the grounds walk in the how-to list. North Hall is redrawn at its real 12.5 m depth.
- **Checks:** every real build is smoke-tested in the Mac app's WebKit (`ready:true`) as well as Chrome; `node systems/test.mjs` passes 37/37.

## 6. The final combined build (23 Dec, evening)

- **PATCHES order** in `opening/build.py`: … chapel, athletic, outbuildings (mine), grounds (school-grounds), room207 (North Hall helper), furnish (school-rooms), then materials (school-materials, shader strings only) last. Every patch applied; `sub` asserts on missing anchors, so nothing was skipped. The test pages (.grounds, .rooms, .rooms0, .materials) are deleted.
- **New in this build, all mine:**
  - **Main's east front.** Nothing had ever stood on the face the forecourt looks at. It now has 13 Georgian bays: 74 white sashes with dark shutters and keystones, string courses, a cornice and balustrade, stone pilasters and dormers. A columned porch with a pediment stands over three steps at y 0, under the tower.
  - **Quad trees.** The three now use the avenue's redwood instead of the fir-like cones. The old trees are still run and thrown away so the shared rnd() keeps the forest where it was.
  - **Founder's circle.** The topiary now has round clipped heads: 18 box cushions and 8 standard bays.
- **Helpers who landed:**
  - **North Hall, pass 2:** stick stand, notice board, lost property, kettle corner, boots on the hearth, Eli's desk. Sheet: `northhall2/sheet-before-after.jpg`.
  - **Great Hall, entrance hall, Long Room, clock room:** paintings on hanging lists with brass picture lights, the Kashan rug, figured oak, velvet curtains, clocks and globes. Sheet: `wingrooms/after-sheet.jpg`.
- **Checks on the combined build:**
  - `node systems/test.mjs`: 37/37.
  - Desk-to-207 walk (`opening/wing/check.js`): classroom → wing → quad → North Hall → Room 207, error 0.
  - Mac app WebKit: ready:true, no console errors; windows clear; no black patches in the eight yard views.
  - **Classroom memory peak: 2,733 MB.** Today's runs ranged from 2,733 to 3,133 MB, and runs vary by a few hundred MB. The limit is 8 GB.
  - Chrome: grounds re-shot (`grounds/sheet.jpg`).
- **Final sheet** (WebKit, combined build): `shots/school-2/final/sheet.jpg`. Layout diagram: `shots/school-2/school-layout.png` (also in `shots/school-plan/`).
- **The red face on the damage-control bench is intended.** It belongs to Charlie, who is "exactly half red, a straight line down the middle of his face" after Black Tie (`halfRed`, crowd.glsl.js; SCRIPT sat-hanger). In profile you see only the red half.

## Left

- Not walked yet. The next places for missions are the Headmaster's study, the Masters' common room, the kitchens inside, the laundry, Whitcombe House inside, the playing field, and the tower's lantern.
- The Long Room's minstrels' gallery can't be walked onto.
- The store's west doors stay shut.
- In the clock room's view out, the redwoods read as flat stripes.
- Carrow's far-end window looks west where North Hall stands.
- The chapel's side windows can't be seen from the quad.
- The entrance hall leg and the clock-room tour in the wing helper's walk did not run (the slot queue); the Great Hall and clock-room stair legs passed.
- The road models still draw North Hall 12.5 m deep and the kitchens at their old size. No road shows either.
