# Friday campus walk

The English classroom joins the teaching wing at 8.1 m above the quad. Follow the corridor to the tower, descend the three flights, and approach the west doors. Walk across the daylight quad to North Hall's main porch. The porch opens at ground floor. Room 207 is up two flights in North Hall. The whole trip uses the same WebGL context and the doorway system carries movement and camera position between interiors and the courtyard.

The courtyard daylight lighting and surface pack come from the saved campus work. The west door and North Hall porch use the same physical layout by day as the outdoor scene. Approaching the tower or porch opens the appropriate door. After the room's evening sequence the yard returns to night and the separate service entrance stays available on the return after Going Home.

From the game worktree, run the muted headless launcher with `PLAY.html` and `opening/wing/check.js`, using `LIVE=1`. Set `PROBE_OUT` to an existing directory for screenshots. The probe places Eli by the classroom door after Vera's dialogue, uses the game movement controls and collision from there, and arrives in Room 207. It is a repeatable traversal check, with scripted steering and a direct call to open the final room door. It does not play the full Friday campaign.

[Daylight quad](daylight-quad.jpg) · [North Hall entry](north-hall-ground.jpg) · [Room 207](room-207-arrival.jpg)

## The library

`library.js` (part of the plan, included by `plan.js`, sizes at its top) is the two-storey library south of the tower: x 22.4..34.1, y -19.6..-4.4, floor z .3, gallery z 3.9, ceiling 7.98. Its doors are under the corner landing of the tower stair. Going down, turn round the foot of the last flight past the lamp on the wall, and go south into the small hall.

- `wing.js` holds its furniture (props), its people (`CAST` entries with an `id`), where one may walk and where the camera may go, and exports `scenes.wing.LIB`: door, leaves, hinges and opening angles, `libDoor(open)`, the book on shelf 822, standing places, the pale boards, `inLib`, `onGallery`.
- The leaves (`LIB.leafA`, `LIB.leafB`) and the red book (`LIB.book.verts`) are separate triangles. Whoever uses the scene has to hang them; until then the doorway is an empty hole that `libDoor` keeps shut.
- Lamps are `lamp(p, strength, colour)` in the plan and are part of the baked light. After any change to `plan.js` or `library.js`: `python3 -B opening/wing/parts.py "$PWD" bake` from the repository root (1 to 4 minutes on ten workers; `RAYS=128` for a quicker, rougher one).
- The dusty air is `libAir` in `light.glsl.js`: 16 steps along the view ray through the sun's shadow map, only for rays that cross the room.
