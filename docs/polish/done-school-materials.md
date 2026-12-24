# Done: surfaces at Redwood Academy, school-materials (23 Dec 2026)

Brief: make the school's surfaces (brick, stone, slate, setts, glass, panelling, floors, plaster) look as good as they can, starting with the places built in this round (the Kitchen Court, kitchens, north-west block, service lane and arch, service yard, Whitcombe House, the forecourt and the founder's plinth, the Athletic Building, the car-park side doors, the Long Room). The look stays Bully PS2, hand-painted and procedural, not photo PBR. Nothing is committed.

## How it is wired

Everything is in one new file: **`opening/materials/patch.py`**. It is a patch module like the others: it rewrites shader text at build time.
- `yard(s)` changes the outdoor shader (from `courtyard/shaders.js`) and a few geometry helpers in the yard scene.
- `wing(s)` changes the indoor shader (`opening/wing/light.glsl.js`, plus `athletic.js`'s materials).
- It does not edit `courtyard/`, the wing's files or any building file. Material numbers, lamps and occluders are unchanged.
- The two new ids are yard-only: **k 120** (the stain decal) and **k 121** (ridge tiles).

**To go live**, `opening/build.py` needs `r/'materials'/'patch.py'` as the **last** entry in PATCHES. fix-school-2 owns that file and the real build, so I asked them in CROSS-EDITS.md. Until then:
- `python3 -B docs/polish/tools/school-materials/build.py` writes `opening/The-13th-Sign-Opening.materials.html`.
- `MAT_OFF=1 OPENING_OUT=… build.py` writes a before copy built at the same moment.

## Changes

| Surface | What changed | Where |
|---|---|---|
| **Brick** (k 30, every brick building and wall) | English garden-wall bond: a darker, burnt header course every fourth course. Each brick has its own clay: mostly red, with some orange, purple-brown and a rare blue-black. Stretchers carry fire-flash, faces are sandy with iron specks, arrises are chipped and faces pillowed, standing proud of recessed lime joints whose recess sits in shadow. About 2 % are newer, cleaner replacement bricks. Joints fade out at their own distance; brick colour holds further back, so walls 10–40 m away no longer go flat orange. | `brick()` |
| **Brick weather** | Rain runs down from copings. Salt bloom low down, mostly in the joints. Rising damp up to a ragged tide line, splash darkening at the foot, moss in the joints near the ground, soot higher up. | k 30 branch |
| **Sill and string-course stains** (new geometry) | A decal 4 mm in front of the wall (k 120) under every window sill and string course of a brick range. It is also under the copings of the lane walls and the Athletic Building's steel-window sills. It draws the same brick and weather, darker and greener where water runs: two drips off the sill ends, a dirty fan under the sill, and runs of random length under the courses. It goes with the cut panels (`CUTS`), so the depth pre-pass doesn't hide the wall behind where it discards. | `matRun()`, hooks in `range()`, `grWall()`, `steelWin()` |
| **Dressed stone** (k 32 / 55: quoins, sills, copings, plinths, porches, the founder's plinth) | Each ashlar block is its own bed (warmer or greyer), with a drafted margin, batted tooling and worn arrises. Small pieces work out their true edges from their uv (`faceEdge()`), so every box's arrises are worn pale with the odd chip, and the edge is rounded in the lighting. Tops carry moss patches and lichen rosettes; faces carry lichen and water stains. | `ashlar()`, `faceEdge()`, k 32 branch |
| **Slate** (k 36, every roof) | Welsh slate in blue-grey, purple and green-grey, with stagger and the odd slipped slate. Each course has its thickness the right way up: a tail edge, with the shadow under it. Moss is thick at the eaves and in the joints, with redwood needles and lichen spots. | k 36 branch |
| **Ridge tiles** (new, k 121) | Blue clay ridge tiles, each joint with a lip and some moss. They replace the plain stone rod on every `roof()` ridge. | `roof()` hook, k 121 |
| **Setts** (k 35, Kitchen Court, carriageway) | Granite setts with rounded corners and domed faces, in calmer greys with a few warm ones. Joints hold soil and moss. They are worn smoother and glossier along the carriageway and across the court, where carts and feet go. | k 35 branch |
| **Glass** (k 45 / 46, mullioned windows) | By day the panes reflect a rank of redwood trunks with their dark crowns, the sky above, and ground below. They had reflected only the sky. Each pane is also very slightly wavy, like old crown glass. | `glassEnv()` |
| **Indoor stone** (wing k 50: the Long Room's walls, the tower) | Real relief: recessed joints, batted tooling and worn arrises, lit through a new `bumpW()`. Each block is its own bed, with patches of grime. | `ashlarW()` |
| **Indoor dressed stone** (wing k 57) | Tooling with relief. | |
| **Oak trim and furniture** (wing k 13) | The varnish is worn pale and dull at hand height (0.75–1.2 m), and lightly on tops. | |
| **Plaster** (wing k 7) | Hand-laid unevenness in the relief, and slightly darker near the floor. | |
| **Oak strip floors** (wing k 61 / 65 / 63: the Long Room, the library) | Deeper board gaps, nail heads at the board ends, worn pale patches where the wax has gone, and slight relief. | |
| **Athletic Building** (wing k 94 glazed brick, k 92 tiles) | Joints recessed in the relief. | |

## Checks

- **WebKit (the Mac app's engine):** run with the Master app's own binary in a test bundle in the scratchpad, using `--check`. The page is `ready:true` with no page errors, and both shaders draw (shots: yard and Long Room).
- **Chrome:** before and now from 20 fixed cameras, Friday 3:30 PM.
- `node systems/test.mjs`: 37/37.
- **Memory:** no textures added. The yard gains the decal quads: two triangles per sill and per string-course run. No lamps and no occluders were added. Page size is +~10 kB.
- **Sheets** are in `docs/polish/shots/school-materials/`:
  - `final-out-a.jpg`, `final-out-b.jpg`, `final-in.jpg`: before | now, Chrome.
  - `wk-*.jpg`: WebKit, the final build, including the last glass fix. That fix came after `final-out-b`, whose lower panes still show the whiter glass.
  - `p1-*` and `p2-*`: the earlier passes.

## Bugs found and fixed on the way

- **Glass looked frosted.** The first glass reflection showed sky at the horizon behind the trunks, which read as white blotches on the lower panes. Below the crowns the reflection is now the dark forest.

- **Black patches close to the decals.** The decals first went into the solid mesh. The depth pre-pass (`game.js`, solid mesh only, no discard) then kept their depth where the shader discarded them, and the wall 4 mm behind failed the depth test. They now go to the panel list.

## Left / for others

- **Gutters and lead flashing.** These are geometry, and the buildings are fix-school-2's. The roofs end at the eaves cornice with no gutter.
- **Under-eaves soot band.** The roof's eaves line isn't known to the wall shader. It could be done with a `matRun` at H on each range.
- **Interiors.** The athletic store and changing room ceilings, and the Long Room's panelling (the chapel's panel material), were not reworked. The ceilings read smeared mainly because of the room's warm air, not the material.
- **Night.** Not shot. All changes are albedo and relief, so they light the same way, but the wet-night look of the new walls was not checked.
- **School-grounds' lawn and gravel** (k 100 / 101) and fix-school-2's k 90–92 are untouched.
