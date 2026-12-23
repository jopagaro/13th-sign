# props: artist-made furniture for the on-foot scenes

The dorm hall's furniture used to be built from boxes in code. This folder replaces it with 51 real models
(all from Poly Haven, CC0; see `CREDITS.md`) and hangs the museum pictures, clocks, busts, globes, cups and carpets of
`../art` (CC0, The Met and Cleveland; see `../art/CREDITS.md`). A small module draws both in the on-foot engine under the
same lamps, shadows and colour grade as the walls, and gives every piece its collision.

```
props13.js        the loader / draw / collision module (one function, Props13)
pack/             the furniture: props13.bin, props13.json, and per layer props13_<n>.webp (colour), _<n>x (gloss / metal / glow),
                  _<n>n (normal map)
src/              how it is made: props.json (one entry per prop), p1_process.py (Blender), p2_pack.py, p3_credits.py,
                  a1_hallart.py (frames, nameplates, clocks, busts, globes, cups and carpets from ../art)
hall/             the furnished North Hall: dorm.js, build.py, media/ (hero, and media/art made by a1_hallart.py),
                  check.mjs (collision and camera test), clip3.mjs (walkthrough), shots.mjs
CREDITS.md        every prop's Poly Haven asset and author
```

Open `hall/The-13th-Sign-North-Hall.html` (built by `python3 hall/build.py`) to walk the furnished floor.

## The pieces

Sizes are width x depth x height in metres. "floor" pieces have their origin on the floor at the centre of the
footprint, "hang" pieces at the ceiling fixing, "wall" pieces at the centre of their back. All face +Y.

| Prop | Poly Haven asset | artist's triangles | pack triangles | size | anchor |
|---|---|---|---|---|---|
| `sofa` | Sofa 02 (repainted from black to oxblood leather) | 2728 | 2728 | 1.81 x 0.82 x 0.71 | floor |
| `armchair` | Arm Chair 01 | 5626 | 5625 | 0.85 x 0.77 x 1.06 | floor |
| `green_chair` | Green Chair 01 | 4213 | 4213 | 0.67 x 0.66 x 1.06 | floor |
| `ottoman` | Ottoman 01 | 4240 | 700 | 0.88 x 0.62 x 0.62 | floor |
| `hall_chair` | Gallinera Chair | 11560 | 3600 | 0.58 x 0.6 x 1.03 | floor |
| `dining_chair` | Dining Chair 02 | 22013 | 2399 | 0.44 x 0.58 x 0.97 | floor |
| `console` | Classic Console 01 | 7566 | 4671 | 1.54 x 0.59 x 0.95 | floor |
| `nightstand` | Classic Nightstand 01 | 2002 | 2002 | 0.57 x 0.42 x 0.7 | floor |
| `coffee_table` | Gothic Coffee Table | 23836 | 4200 | 1.44 x 1.44 x 0.56 | floor |
| `tea_table` | Chinese Tea Table | 2508 | 1000 | 0.84 x 0.84 x 0.5 | floor |
| `plant_stand` | Side Table Tall 01 | 6408 | 1400 | 0.38 x 0.38 x 0.76 | floor |
| `round_table` | Round Wooden Table 01 | 8640 | 1798 | 1.4 x 1.4 x 1.0 | floor |
| `bench` | Wooden Table 01 (used as a long bench) | 952 | 952 | 1.8 x 0.66 x 0.55 | floor |
| `commode` | Gothic Commode 01 | 3897 | 3897 | 1.2 x 0.58 x 1.21 | floor |
| `hutch` | Vintage Cabinet 01 | 61078 | 4190 | 2.02 x 0.67 x 2.23 | floor |
| `gothic_cabinet` | Gothic Cabinet 01 | 12170 | 2196 | 1.72 x 1.11 x 2.36 | floor |
| `chandelier` | Chandelier 01 | 26860 | 4986 | 0.74 x 0.81 x 0.8 | hang |
| `lantern` | Lantern Chandelier 01 (panes painted amber) | 5971 | 5971 | 0.58 x 0.57 x 0.88 | hang |
| `oil_lamp` | Vintage Oil Lamp | 5864 | 1804 | 0.22 x 0.22 x 0.53 | floor |
| `longcase_clock` | Vintage Grandfather Clock 01 | 8563 | 5239 | 0.63 x 0.43 x 2.19 | floor |
| `mantel_clock` | Mantel Clock 01 | 25241 | 2200 | 0.34 x 0.13 x 0.16 | floor |
| `bust` | Marble Bust 01 | 17456 | 3600 | 0.27 x 0.3 x 0.51 | floor |
| `horse_bust` | Horse Head | 12068 | 1798 | 0.21 x 0.33 x 0.42 | floor |
| `lion_bust` | Lion Head | 47214 | 2600 | 0.32 x 0.21 x 0.44 | floor |
| `horse_figurine` | Horse Statue 01 | 22388 | 1400 | 0.16 x 0.11 x 0.22 | floor |
| `candelabra` | Brass Candleholders (five branches) | 32160 | 3600 | 0.41 x 0.37 x 0.84 | floor |
| `candelabra_small` | Brass Candleholders (three branches) | 7404 | 1800 | 0.26 x 0.1 x 0.4 | floor |
| `candlestick` | Brass Candleholders (single) | 2372 | 599 | 0.1 x 0.1 x 0.36 | floor |
| `cup_a`, `cup_b`, `cup_c` | Brass Goblets (stand in for trophies) | 3072-3264 | 900 each | 0.15 x 0.15 x 0.27 | floor |
| `brass_urn` | Brass Vase 03 | 2616 | 698 | 0.08 x 0.08 x 0.2 | floor |
| `china_vase` | Antique Ceramic Vase 01 | 9408 | 1000 | 0.26 x 0.26 x 0.44 | floor |
| `chess` | Chess Set | 76920 | 3567 | 0.55 x 0.55 x 0.11 | floor |
| `books` | Book Encyclopedia Set 01 | 67306 | 2185 | 0.55 x 0.16 x 0.24 | floor |
| `painting_landscape` | Fancy Picture Frame 01 | 938 | 938 | 0.6 x 0.02 x 0.46 | wall |
| `painting_town` | Fancy Picture Frame 02 | 35102 | 1800 | 0.66 x 0.09 x 0.77 | wall |
| `oval_photo` | Hanging Picture Frame 03 | 22300 | 1999 | 0.39 x 0.02 x 0.5 | wall |
| `mirror` | Ornate Mirror 01 | 14246 | 1798 | 0.49 x 0.03 x 0.74 | wall |
| `plant_tree` | Potted Plant 01 | 176226 | 4411 | 0.59 x 0.63 x 1.34 | floor |
| `plant_leafy` | Potted Plant 02 | 69806 | 3054 | 0.7 x 0.65 x 0.84 | floor |
| `trunk` | Wooden Crate 02 | 5176 | 1598 | 1.17 x 0.53 x 0.46 | floor |
| `suitcase_a`, `suitcase_b` | Vintage Suitcase (plain, and with labels) | 8237 | 1397 each | 0.69 x 0.23 x 0.57 | floor |
| `screen` | Chinese Screen Panels | 784 | 784 | 1.29 x 0.38 x 1.6 | floor |
| `tea_set` | Tea Set 01 | 40296 | 2592 | 0.92 x 0.48 x 0.17 | floor |
| `rugby_ball` | American Football | 4480 | 1200 | 0.45 x 0.26 x 0.26 | floor |
| `school_desk` | School Desk 01 | 4162 | 999 | 0.71 x 0.55 x 0.88 | floor |
| `frame_gilt`, `frame_slim` | Fancy Picture Frame 02 and 01, canvas removed (raw material for the museum pictures) | 35102, 938 | 2599, 900 | as the two paintings | wall |
| `school_chair` | School Chair 01 | 5072 | 1000 | 0.57 x 0.68 x 1.01 | floor |

The whole pack is 119,784 triangles; the hall uses 31 of the 51. The other 20 are kept for other scenes (or, for the two frames, are only used to make the pictures).

### Museum pieces (`hall/media/art`, 122,231 triangles for one of each)

38 pictures and 12 objects, named `pic_<id>` and `obj_<id>` after the ids in `../art/art.json`. Paintings: an artist's carved gilt frame cut into
corners and repeated lengths, 5,600-6,600 triangles. Prints and the plainer portraits: moulded walnut or black frames, 90-104 triangles.
The nine portraits of the headmasters' wall carry brass plates with invented names.

| Piece | What it is | Triangles |
|---|---|---|
| `obj_G-03` | tall case clock, left wall by the common room | 1892 |
| `obj_G-04` | bracket clock on the mantel | 180 |
| `obj_G-07` | floor globe, wearing the 1746 world map (D-11) | 6584 |
| `obj_G-08` | celestial globe, on the landing's round table | 7004 |
| `obj_G-11`, `G-12`, `G-13` | cups on the chest of drawers | 3104, 2544, 3584 |
| `obj_F-01`, `F-03`, `F-05`, `F-06`, `F-08` | heads on and in the bookcase and elsewhere | 4488-4576 |

The objects are modelled from single museum photographs: right from the front, plausible from the side, not scans.

The built hall is 11.9 MB of HTML (the old one: 5.2 MB). 57,000 triangles of room and 257,000 of furniture and art per frame; no draw-call batching beyond
one buffer per pass. On an Apple M5 a 1280x720 frame, including reading it back as a JPEG, took 23 ms in the corridor and 37 ms in the common room
(30 and 47 ms without the depth pass). It has not been timed on a slower machine.

### What still looks wrong

- The gilt frames repeat one length of carving; within half a metre a faint joint shows every 30 cm or so.
- The student model is shared by everyone, and the shirt hem shows as a ragged white edge where a seated student's jersey meets his trousers.
- Walking close past an oak post of the common room, the post can fill part of the picture for a moment (the camera stays outside it).
- The plants' leaves are flat cards. `rugby_ball` is crumpled and is not placed.
- The radiators, fireplace, curtains, bookcase, wall lamps, cushions, panelling and doors are still built in code: there was no model for them on disk.
- Shadows of the room and furniture are fixed at the start; people throw a simplified upright shadow (a seated person's is a shorter one).

## Using the pack in another scene

The engine side is one function in `props13.js`. The scene's `build.py` puts the pack into `DATA.props` and appends
`props13.js` after the scene's own code (see `hall/build.py`, four lines). Then, in the scene script:

```js
const props=Props13(gl,DATA.props);                    // before the scene is laid out

const s=props.put('sofa',4.35,23.2,0,0,{s:1.12});      // name, x, y, z, heading, options
props.put('painting_town',-HW+.006,25,1.86,PI/2);      // a wall piece: its back on the wall, heading = the way it faces
props.put('chandelier',4.35,25,HT-.16);                // a hanging piece: z is the ceiling fixing
const t=props.put('coffee_table',4.35,25,0,0,{s:.72});
props.on(t,'chess',.02,0,PI/2);                        // stand a thing on a placed piece (offsets in that piece's own frame);
                                                       // its height is read from the piece's real surface under that point
npcs.push({...makeChar(0,0,0,LOOKS[4]),...props.seat(s,0,2),still:1,clip:'sit'});   // seat 0 of 2 on the sofa

props.push(c);                                         // in the collision step: moves {x,y,vx,vy} out of every piece (turned and round footprints too)
props.blocks(x,y,z);                                   // in the camera test: true inside or close to a piece, at that height
props.build(program,LIGHTS);                           // once, after the last put(): one vertex buffer and the shaders
await props.load();                                    // in the scene's async start-up: the atlases
// in draw(), in the depth pass and the shadow maps:   props.depth();
// in draw(), after the room:   common(props.pr); props.draw(); props.shadows(vp);
```

- Heading 0 faces +Y, PI/2 faces +X (the same sense as `makeChar`). Options: `s` scale, `solid` (false = no blocker),
  `shadow` (false, or a strength 0-1), `tilt`, `roll`.
- Floor pieces taller than 0.25 m block the player by default. `round:1` gives a round footprint. `props.solids` lists every footprint with its heights.
- A second pack goes in `DATA.props.more` (see `hall/build.py`); its pieces are placed by the same `props.put`.
- `build(program,LIGHTS)` expects the hall's `LIGHTS` (shadow maps) and its `invariant gl_Position`.
- `props.seat(piece,i,n,{forward})` returns `{x,y,z,h}` for a character's root in the `sit` clip: seat on the cushion, back against the back-rest, heels clear of the front edge.
  Seats with anchors: `sofa`, `armchair`, `green_chair`, `hall_chair`, `dining_chair`, `ottoman`, `school_chair` (`seat` in `src/props.json`: height, front edge, back-rest).
- A lamp prop gives no light by itself. Add the scene's own `lamp([x,y,z],strength,WARM,{p:[...],r:...})` beside it
  (the hall does this for the chandelier, each lantern, and the two oil lamps) and raise `NL` in the engine to the number of lamps (23 in the hall).
- Flames and lit shades glow from the pack's third texture channel; candles get the engine's `glows.push({p,r,c:FIRE})` halo.
- `pack/props13.json` also gives each prop `min`, `max`, `box`, `top`, a front-to-back height `profile`, and its atlas `rect`.

Pack format: `props13.bin` holds, per prop, 16-byte vertices (position as three uint16 across the prop's own bounding
box, normal int8 x3, atlas layer int8, UV uint16 x2, two spare bytes) and then uint16 triangle indices; `v` and `i` in the
index are `[byte offset, count]`. The atlases are WebP: 2048 px colour, 2048 px normals, 1024 px R gloss, G metal, B glow / 3.

## Rebuilding or extending the pack

The downloads are not in this repo (public domain, but large); `src/props.json` names each asset. To add a piece:

1. Fetch the asset's glTF at 1k from Poly Haven (`https://api.polyhaven.com/files/<id>`, the `gltf` / `1k` entry and every
   file in its `include` list) into its own folder `<downloads>/<id>/`.
2. Add an entry to `src/props.json` (the `_doc` line at its top explains the fields).
3. `Blender --background --factory-startup --disable-autoexec --python src/p1_process.py -- src/props.json <downloads> <work> <name>`
   (Blender 3.6; `QUICK=1` in the environment skips the bakes to check the shape first). It reduces the mesh, unwraps it afresh,
   bakes colour, gloss / metal / glow and light from the artist's model, and renders `<work>/pairs/<name>.jpg`: the original
   on the left, the reduced piece on the right. Look at it.
4. `python3 src/p2_pack.py src/props.json <work> pack` repacks everything (needs numpy and Pillow; run `a1_hallart.py` after it if a frame changed), then
   `python3 src/p3_credits.py src/props.json pack <poly haven model list json> CREDITS.md`.

The museum pieces: `cd src; python3 a1_hallart.py ../../art ../pack ../hall/media/art`. Then `python3 hall/build.py`.

## Checking the hall

`check.mjs`, `clip3.mjs` and `shots.mjs` run through `../game/launch.mjs`. `check.mjs` prints every overlap between two pieces or with a wall, and lets a player wander at random
for twenty minutes of game time while it looks for him, the walkers or the camera inside anything. Last run: 48 solid pieces, no problems. In 2 of 24,000 frames the camera was
nearer to something than its safety margin. `clip3.mjs` reaches every waypoint and the stairs.

**The furnished hall now lives in `../dorm`** (19 Dec 2026), with the people, the sneaking and the hand-off added. `hall/` here is the unpeopled original, kept as the furniture test page; change `../dorm/dorm.js`, not this one.

## Merging the hall into `../dorm`

Replace `dorm.js` and `build.py`, add `props13.js`, `pack/` and `media/art/` (`build.py` expects `props13.js` and `pack/` one folder up). `dorm.html`, `shots.mjs` and the hero files are unchanged.

Scene section (between `// ---------- layout ----------` and `const hallCount=`): rewritten. Same plan, doors, bays, stairs and route.

1. Corridor: museum pictures hung from the rail on cords, the portrait wall with plates, two carpets, turned wall lamps with glass shades, `console` with lamp, books and head, tall case clock, vase stand, notice board, new door furniture.
2. Window bays: two cushions and loose pillows each, folded curtains, mullioned windows. The student in the first bay sits on the cushion with his feet on the floor.
3. Common room: damask walls, Persian carpet, fireplace with a brick recess, grate, logs, marble surround and layered flames, bookcase with separate books and heads, two `sofa`, `coffee_table` with `chess`, two `armchair`,
   `commode` with cups and `candelabra`, two `hall_chair`, `green_chair`, floor globe, lion head, `chandelier`, column radiators.
4. Landing: `longcase_clock`, `trunk`, two suitcases, `round_table` with the celestial globe, potted tree, turned balusters, pictures D-11, D-30, B-18.
5. Ends: `bench`, stand with horse head, a picture light over the name board; far window, `hutch`, `plant_leafy`.
6. Not hung, because the planned place was a window or too narrow: E-05, C-02, C-03, C-09, D-19, D-23, D-25. Moved: E-01, B-18, D-30.

People: a student on each of one sofa and one armchair, one standing talking beside the second, one at the bookcase, one in the bay. The two who stood in front of the mantel are gone from there.

ENGINE changes (outside the scene section):

1. Constants: `NL` 20 to 23, new `NC=8` (people) and `SRES, SK, SN, SF` (shadow maps); `program()` defines them for the shaders.
2. `LIGHTS`: `shd()` (six-sided shadow map per lamp, four taps) and `body()` (shadow of an upright person); lamps fade to nothing at a distance; new uniforms `shm`, `CH`, `me`.
3. `zPr` (depth-only program) and `bakeShadows()`, called once at start-up after `props.load()`.
4. `draw()`: depth pass first, then `depthFunc(LEQUAL)`; `common(pr,me)` sets the shadow uniforms; `props.draw()`, `props.shadows(vp)`; the flames are drawn last, added.
   The depth pass needs `polygonOffset(1,4)`. Without it Metal drew black holes in the walls although both shaders say `invariant gl_Position`:
   against a frame with no depth pass, 19,994 and 2,398 pixels differed in two of three test views, and none with the offset. The software renderer showed no difference either way.
5. Hall materials: new 31 to 39 (no 30); changed 5, 9, 10, 14, 20, 21, 22, 24, 28; removed 3, 19, 23.
6. Jersey rib: weaker, and faded out by `fwidth` before it can shimmer.
7. `STAND` and `setPose`: the upright stance from `../altair-street`, for the player and the standing students.
8. `npcs`: places taken from `props.seat`, one person more.
9. `BOXES` cut to the hearth and the two bay seats; new `POSTS`; the collision step calls `props.push`; walkers keep their lane out of `props.boxes`.
10. Camera: `inC(x,y,z)` is now in three dimensions and also refuses `props.blocks` and the new `FIXED` list; the nearest distance is .2 instead of .6; the sideways offset shrinks in steps.
11. `art()`: the painted pictures of cells 0, 1, 2, 5, 6, 7 are gone; the door numbers moved to y 1792.
12. `b64()` also takes byte arrays; start-up loads the damask tile; `window.demo` gains `step`, `props`, `npcs`, `camera`, `camInfo`, `inC`, `collide`, `counts`, `update`, `player`, `AREAS`, `BOXES`, and `shot()` takes `pre` and `off` to switch the depth pass.

`build.py`: sends only the furniture that is placed, compresses meshes and animation with gzip, and adds a short start script that unpacks them with `DecompressionStream` (Safari 16.4, Chrome 80, Firefox 113 or newer).

## Things held and passed: `things.py` + `hold.js`

`things.py` builds the small story props in code (radios, keys with tags, pages, notes, the scarf, the drainpipe, shoes…) in the yard's car-vertex
format; `../opening/build.py` packs them into the yard and as `window.THINGS`. `hold.js` (`window.Hold`) holds a thing in a hand, passes it from one
person to another over a cue, puts it down, picks it up, tosses it, and gives a short look-at camera beat; it draws through the page's own drawer
(the yard's car list, the rooms' leaves, or its own small GL program). Its header documents the calls.
