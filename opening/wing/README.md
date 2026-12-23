# Friday campus walk

The English classroom joins the teaching wing at 8.1 m above the quad. Follow the corridor to the tower, descend the three flights, and approach the west doors. Walk across the daylight quad to North Hall's main porch. The porch opens at ground floor. Room 207 is up two flights in North Hall. The whole trip uses the same WebGL context and the doorway system carries movement and camera position between interiors and the courtyard.

The courtyard daylight lighting and surface pack come from the saved campus work. The west door and North Hall porch use the same physical layout by day as the outdoor scene. Approaching the tower or porch opens the appropriate door. After the room's evening sequence the yard returns to night and the separate service entrance stays available on the return after Going Home.

From the game worktree, run the muted headless launcher with `PLAY.html` and `opening/wing/check.js`, using `LIVE=1`. Set `PROBE_OUT` to an existing directory for screenshots. The probe places Eli by the classroom door after Vera's dialogue, uses the game movement controls and collision from there, and arrives in Room 207. It is a repeatable traversal check, with scripted steering and a direct call to open the final room door. It does not play the full Friday campaign.

[Daylight quad](daylight-quad.jpg) · [North Hall entry](north-hall-ground.jpg) · [Room 207](room-207-arrival.jpg)

## The library

`library.js` (part of the plan, included by `plan.js`, sizes at its top) is the two-storey library south of the tower: x 22.4..34.1, y -19.6..-4.4, floor z .3, gallery z 3.9, ceiling 7.98. Its doors are under the corner landing of the tower stair. Going down, turn round the foot of the last flight past the lamp on the wall, and go south into the small hall.

## The Great Hall and the entrance hall

`greathall.js` (part of the plan, included by `plan.js` after `library.js`; paintings in `greathall_art.js`, included by `art.js`) builds two more ground-floor rooms of Main (fix-school-2, Dec 2026).
- **The Great Hall** is north of the tower: x 22.4..34.1, y 4.4..19.6, floor .3, ceiling 7.98. Its doors are a pair of oak leaves at (24.7, 4.36) in the stair hall's north wall (`GH.leafA/leafB`), hung and swung by `director.js` (`connectGreatHall`), with `GH.ghDoor` as the doorway's walk area. Inside are:
  - three refectory tables with benches, and the dais with the high table and the lectern;
  - the lit fire, with the arms over it and three headmasters' portraits;
  - the serving hatch and the kitchens' door, both shut;
  - the minstrels' gallery over the south end, with the upright piano under it;
  - the HEADMASTERS board, the honours boards, house banners and lanterns;
  - Sam, Callum and Dash, who is on hall duty (`CAST`).
- **The entrance hall** is reached through the arch under the east flight (y -1.2..1.2 at x 28.4): x 28.8..34.3, |y| < 4.2, ceiling 4.05. It has:
  - a black-and-white marble floor;
  - the founder's portrait and the war memorial;
  - the trophy cabinet, and the porter's desk with the visitors' book;
  - the School Office hatch and the Headmaster's door, both shut;
  - the green front doors to the forecourt, locked, with daylight in the fanlight and side lights.
- Materials: 67 is panelling, 68 is the basket-weave oak floor, 69 is marble (`light.glsl.js`).
- Walk areas, floors and camera come from `GHAREAS`, `ghFloor` and `inGHC`, which `wing.js` uses.
- The light grid reaches y 20.1 (`bake.mjs`).
- **Paintings and furnishing (wing rooms pass, fix-school-2).** The pictures are the museum pack's own framed `pic_` props. Each room has a hanging list: `GHHANG` (greathall.js: eight headmasters, the founder, Nevada Falls), `LRHANG` (longroom.js) and `CKHANG` (clockroom.js: the celestial prints, tilted). Each list gives id, wall, position, centre height, scale, picture light and roll. `hangLights` draws a brass picture light (plate, arm, hood, glow) with a baked lamp over each big picture; `hangPics` hangs the props at run time.
  - Furniture oak is k 67 with uv.x −1 (`OAK`): figured grain, pores and rays (`ghOak` in clockroom.js `CK_FRAG`).
  - The parquet has worn lanes and dark wax at the walls.
  - The west windows have velvet curtains (`curtains`), and the high tables carry a decanter and a claret jug.
  - Carpets: k 78 is the Kashan, k 79 the Five Medallion runner. They are sampled from the props' texture array (`ptex` on unit 3, bound in `wing.js` draw; `rugK/rugR/rugL` set by `ckProps` from `props.maps`).

## The clock room

`clockroom.js` (included by `plan.js` after `greathall.js`; its plates and carved names in `clockroom_art.js`, included by `art.js`) builds the clock stage of the tower and the way up to it (fix-school-2, Dec 2026).
- **The way up**: on the third-floor landing (z 8.1), in the corner by the great window, a narrow iron gate (hinge 22.17, 3.05; latch 22.86, 2.44; `CK.leaf`, hung and swung by `director.js` `connectClockRoom`). Behind it is an iron spiral stair with oak treads: centre (21.9, 2.05), radius 1, 22 risers, one clockwise turn from its foot by the arch. It comes up through the room's floor in the north-west corner. The stair hall's ceiling at 12.9 (with the hole) is drawn here, not in `plan.js`.
- **The room**: x 20.85..26.25, |y| < 2.7, boarded floor 13.3, ceiling 17.95. It has:
  - the backs of the four dials, in milk glass lit by the day on that side (`ckDialC`, with numerals and hands at the story's time, `ckH`);
  - the dials' iron frames and motion works, and the leading-off rods from a gearbox over the clock;
  - the clock on its oak stand, with its going and striking trains, maker's plate, fly and hammer wire;
  - the pendulum beating in a slot in the floor, and the escape wheel ticking (`ckDraw`, drawn after the leaves);
  - the weights on chains over ceiling pulleys, dropping into two boarded trunks;
  - the ladder to the lantern's hatch, which is shut;
  - pigeons, feathers, names cut in the limewash, the winder's chair, lantern, trunk and shelf.
- The VII segment of the west dial stands open on its stay. Through it you see the quad, North Hall and the redwoods, ray-cast in the shader (`ckOut`).
- Materials are k 70..77 (`CK_MAT` / `CK_EARLY` in `clockroom.js`, spliced into `light.glsl.js`).
- Walking uses `ckFloors` (which wraps `floors`), `ckA` (asked before `AREAS` in `inA`), `CKAREAS`/`CKBOXES` and `ckCam`.
- Light: `python3 -B opening/wing/parts.py "$PWD" bake clock` runs `clock-bake.mjs` and writes `light-clock.bin`. `parts.py` stacks it beside the Long Room's (texture x 29.., rows 57.., layers K..K+15).

- `wing.js` holds its furniture (props), its people (`CAST` entries with an `id`), where one may walk and where the camera may go, and exports `scenes.wing.LIB`: door, leaves, hinges and opening angles, `libDoor(open)`, the book on shelf 822, standing places, the pale boards, `inLib`, `onGallery`.
- The leaves (`LIB.leafA`, `LIB.leafB`) and the red book (`LIB.book.verts`) are separate triangles. Whoever uses the scene has to hang them; until then the doorway is an empty hole that `libDoor` keeps shut.
- Lamps are `lamp(p, strength, colour)` in the plan and are part of the baked light. After any change to `plan.js` or `library.js`: `python3 -B opening/wing/parts.py "$PWD" bake` from the repository root (1 to 4 minutes on ten workers; `RAYS=128` for a quicker, rougher one).
- The dusty air is `libAir` in `light.glsl.js`: 16 steps along the view ray through the sun's shadow map, only for rays that cross the room.
