# Clipping audit: the clubs and walkable stand-alone pages (Eli on foot)

Scope: `altair-street/`, `altair/` (both played through `altair-one/`), `siberia/`, `beaumont/` (libra, libra-after, libra-landing), `elysium/`, `observatory/` (the walk), plus `beaumont-street/` (stand-alone only: the played `libra-door` step is on `routes/libra`, so it is listed last).
Audit only. No game file was changed.

## How it was measured

The whole of each page was checked by a probe, not by walking through it: `docs/polish/tools/clipping/clubs/probe.js`, driven by `run.mjs` and `batch.mjs`. It runs in the page's own global scope, so it reads the scene's real `AREAS`, `BOXES`, `inA`, `collide`, `floorZ`, `camTarget`, `walkCam`, `props` and the vertex arrays (`G`, `GO/GM/GF`, `ZG/GF/XR/DOORS`).

1. **Body vs. geometry.** On a 10 cm grid, a cell counts as allowed when Eli's centre may stand there. That means: inside `inA`, not strictly inside a `BOXES` entry, and left in place by the page's own `collide()` (which includes `props.push`). NPCs are removed for this test. Every drawn triangle in his body band is then sampled: vertical faces from floor +0.2 m to +1.75 m, horizontal faces (table tops, seats) from +0.3 m. "Floor" means `floorZ` under that triangle. An allowed cell is flagged (magenta) if any geometry lies within **0.15 m** of it, i.e. his ~0.27 m body overlaps the mesh by at least ~0.12 m. Flagged cells are grouped into clusters with a bounding box, height and material id.
2. **Floor vs. drawn floor.** For every allowed cell, the nearest horizontal surface is compared with `floorZ`.
3. **Camera.** On a 0.5 m grid of allowed points, the probe sets `camX/Y/Z`, `camYaw` (8 headings) and `camPitch` (0.1 and 0.4), calls the page's `camTarget()` and `walkCam()`/`camera()`, and casts:
   - the line from his head to the eye. A hit means the camera is behind something.
   - 15 rays from the eye to the near plane (0.2 m, fov, 16:9). A hit means the near plane cuts a surface open, so you see through the wall.
4. Evidence shots come from `demo.shot` (`?test`) through `shots.mjs`.

**Maps.** `docs/polish/shots/clipping/clubs/<page>-L0.png` is a top-down view: light grey = geometry in the body band, green = allowed, magenta = clip, red = `BOXES`, orange = walk-solid props, yellow = NPCs. Siberia also has `-L1` for the walkway. Raw numbers are in `<page>.json`. Re-run with `bash docs/polish/tools/slot.sh node docs/polish/tools/clipping/clubs/batch.mjs docs/polish/tools/clipping/clubs/jobs1.json` (about 1 minute for all pages once a slot is free).

Overall: **the Altair club and Siberia are nearly clean.** The **Beaumont house** is worst for furniture. Problems shared by **Beaumont, Elysium and the Observatory** come from their common engine (camera floor, "ghost" people, props off the ground floor). The floors match `floorZ` everywhere, including the Beaumont and Elysium stairs: nothing floats or sinks.

---

## Findings, most often hit first

### 1. Beaumont / Elysium / Observatory: the camera is pushed through walls whenever Eli backs up to anything (engine)
- **Where:** all three pages, everywhere: any wall, column, prop or stair soffit within 0.6 m behind him. Every player hits this many times per scene.
- **What happens:** `camTarget()` finds the free distance behind him and then clamps it to **at least 0.6 m**. When the free distance is shorter, the eye is placed inside or behind the wall. You see the inside of a wall (a flat brown or black screen), the room behind, or the void.
- **Evidence:**
  - Probe counts of samples where the camera sat at the 0.6 m floor with the head-to-eye line blocked or the near plane cutting:
    - Beaumont: 159 of 10,656.
    - Elysium: 205 of 18,368. 123 of the 150 bad samples on the Elysium stairs and landing are this case.
    - Observatory: 284 of 39,552.
  - Shots:
    - `shots/clipping/clubs/bea-cam0.jpg`: salon south-west corner (-5.35, 8.7), facing north. The screen is a solid dark wall.
    - `beaumont-cams.jpg` (four views).
- **Code:** `beaumont/beaumont.js:818`, `elysium/elysium.js:222` and `observatory/observatory.js:219` all have `return {t,d,dist:max(dist,.6)}`. The Altair club already fixed this (`altair/altair.js:1018-1021`): it nudges the target if it starts inside geometry, then returns `dist:max(dist,0)`, and `solid()` fades Eli when the camera is close.
- **Fix:** port Altair's `camTarget` to all three pages: the `if(!ok(0)){near:…}` nudge plus `dist:max(dist,0)`. Keep the `solid()` fade the pages already have (Beaumont `solid` after `walkCam`). Optionally widen the FOV when close, as `altair-one/stage.js camOf()` does.

### 2. Beaumont: the curved stair puts the camera inside the stair soffit and the hall ceiling (libra-landing, every player)
- **Where:** the brass stair from the hall to the landing, (-4.9 … -3.3, 1.7 … 6.7), z 0.7 to 3.3. Players must climb it to reach Vera in `libra-landing`.
- **What happens:**
  - With the camera trailing him up the curve, the eye goes into the underside of the flight above (mat 51 `PARU`) or of the hall ceiling. The screen goes dark, or shows the stair from inside the slab with Eli faded.
  - Low on the stair (z < 1.7) the eye rises to about 3.0 to 3.4 m, above the hall ceiling (`HC`=3.0). `inC` accepts it because the stair rule is `inStair(x,y,.12)&&z>floorZ+.3&&z<6.1`, which ignores the ceiling and the turn of the flight overhead.
- **Evidence:** `bea-cam1.jpg` and `bea-cam2.jpg` (Eli at (-4.85, 4.2/4.7), z 2.1 to 2.3, yaw 45°: black screen); `bea-cam3.jpg` (Eli at (-4.35, 2.7), z 1.32: eye at z 3.02 inside the ceiling, looking down through it). Probe hot spots: (-4,3) 16 blocked samples, (-3,2), (-3,4), (-2,5), (-4,6).
- **Code:** `beaumont/beaumont.js:477`, the last clause of `inC`: `||(inStair(x,y,.12)&&z>floorZ(x,y)+.3&&z<6.1)`.
- **Fix:**
  - Cap the stair clause by the real headroom: `z < min(6.1, overhead(x,y)-.25)`. `overhead` is the soffit height at that plan point (the flight one turn above, `floorZ` + 2.6), or `HC-.25` while the point is under the hall ceiling, outside the stair well `[-4.2,5.95…]`.
  - Together with finding 1 (no 0.6 m floor), the camera then comes in close and fades Eli instead of entering the slab.
  - Simpler alternative: while `inStair(player)`, set `camPitch` to at least 0.25 and lerp `camYaw` toward the stair's tangent (up-flight direction) so the eye stays over the treads behind him, not over the outer wall.

### 3. Beaumont and Elysium: people stop being solid forever once they have walked or sat ("ghosts")
- **Where:**
  - Beaumont: from `libra-after` (9:05 PM) on. Every diner except Odette and Pembroke is made a ghost when the dinner ends and never made solid again, so the whole salon and sitting room are full of people Eli walks through during `libra-after` and `libra-landing`. Bianca stays a ghost after the dance (`story.js:227`), and so do the four quartet players.
  - Elysium: anyone who has walked a route (`go()`) or been seated (`sitAt()`), which covers most of the 35-person room as the evening runs.
  - Observatory: Marina after her car ride.
- **What happens:** `collide()` skips `n.ghost`, and nothing ever sets `ghost` back to 0. Eli passes straight through standing guests. Seated guests' knees and feet stick out 0.4 to 0.5 m beyond the chair blocker, and he walks through those too.
- **Code:**
  - `beaumont/beaumont.js:796`, `elysium/elysium.js:200`, `observatory/observatory.js:197`: `if(n.off||n.ghost)continue`.
  - Set in `beaumont/story.js:187` (`n.ghost=1` for the diners), `beaumont/cast.js:7` (`sitAt`) and `:56` (`go`), `elysium/cast.js:7` and `:64`, `observatory/cast.js:7` and `:21`, and `elysium/story.js:261` / `observatory/story.js:71` (`ride`).
  - There is no `ghost=0` anywhere (`grep -n "ghost" beaumont elysium observatory`).
- **Fix:**
  - In `router()` (cast.js), when the route ends: `if(!n.seated)n.ghost=0`.
  - In `beaumont/story.js:187`: drop `n.ghost=1`, or clear it when `later()` finishes.
  - For seated people, keep them out of the circle test but add a blocker at the knees: in `collide`, for `n.seated` use centre `n + 0.28·(sin h, cos h)` and radius 0.32 instead of skipping them.
  - Walkers can stay ghosts while `n.route` is set (they would otherwise shove him), but clear it on arrival.

### 4. Beaumont: the quartet's four music stands are not solid (salon, on the way to the dining room)
- **Where:** stands at (3.52, 10.14), (4.21, 9.86), (4.81, 10.01) and (4.91, 10.45), in front of the quartet chairs at the mouth of the dining room steps. Eli passes them going to and from dinner (`libra`, `libra-after`).
- **What happens:** he walks through the tripod and the music desk. Only the gilt chairs have boxes.
- **Evidence:** `b-stands.jpg` (stand leg and desk through his left side). Probe clusters `73 cells @ [3.95,9.6,5.15,10.7]` and `28 @ [3.25,9.9,3.85,10.4]`, mats 39 (`LAQ`) and 55 (`PIC`).
- **Code:** `beaumont/beaumont.js:433-434`, `for(const [x,y,h] of QUART)place(x,y,-h,()=>{place(0,-.22,0,gilt);place(0,.92,PI,stand)})`. `stand()` (`:227`) has no `solid()`.
- **Fix:** inside `stand()` add `solid(-.26,-.26,.26,.26)`, or add after line 434: `for(const [x,y,h] of QUART){const sx=x-.92*sin(-h),sy=y+.92*cos(-h);BOXES.push([sx-.5,sy-.45,sx+.5,sy+.45])}`. Alternatively, one box for the whole quartet: `BOXES.push([3.0,8.5,5.45,10.95])`. Check that it keeps clear of the dining steps' area `[6.0,10.95,7.3,13.45]`; it does.

### 5. Beaumont: palms and fan palms at body height, including the palm beside the foot of the stair
- **Where (from the probe; these are allowed centre positions within 0.15 m of fronds):**
  - Hall, beside the foot of the stair: palm at (-3.0, 5.2), `place(-3.0,5.2,0,()=>palm(2.5,12,…))`, `beaumont.js:322`. Cluster `63 cells @ [-2.45,4.9,-1.55,5.7]` and `39 @ [-3.35,3.7,-3.05,4.7]` (fronds over the bottom treads). Every player going up to the landing brushes through it.
  - Salon north-west corner, where Kingsley, Moretti and the Thayers stand: palm (-3.4, 18.7) and fan palm (-1.5, 18.85), `beaumont.js:427`. Clusters `203 @ [-3.45,17.1,-1.15,19]` and `122 @ [-5.15,17.8,-3.95,19]` (about 3 m² of fronds at 0.3 to 1.75 m).
  - Salon south-west: fan palm (-5.8, 9.1), `beaumont.js:437`. Cluster `60 @ [-6.05,8.7,-5.05,9.9]`.
  - Sitting room: fan palm (10.4, 7.55), `beaumont.js:390`. Cluster `29 @ [9.65,7,10.55,7.8]`.
- **What happens:** his head and shoulders pass through the fronds. Palms are the most visible soft clipping in the house. The fronds also block the camera: mat 42 is the top camera blocker in Beaumont (132 samples).
- **Evidence:** `beaumont-L0.png` (magenta fans), `b-palm-nw.jpg`.
- **Fix (either one):**
  - Box the foliage footprint. The cluster bounding boxes above are exactly the boxes needed: `BOXES.push([-2.45,4.9,-1.55,5.7],[-3.45,17.1,-1.15,19],[-5.15,17.8,-3.95,19],[-6.05,8.7,-5.05,9.9],[9.65,7,10.55,7.8])`.
  - Or in `palm()`/`fanpalm()` (`:238`, `:241`), keep fronds that reach beyond 0.45 m from the trunk above 1.85 m (raise `lean`, or clamp each frond tip's z to at least 1.85 when its horizontal reach is over 0.45 m). This is better for the stair-foot palm, where a box would narrow the way onto the stair.

### 6. Elysium: the camera cuts the room's curtain wall and the stair wall; Eli's shoulder goes into the outer wall on the upper stairs (elysium-stairs)
- **Where:**
  - The whole perimeter of the round room (r ≈ 9.2 to 9.4 from `RC`).
  - Above all, the floating stair and landing (x 5 to 8.5, y 15.5 to 19.7), where the `elysium-stairs` scene with Vera is played.
- **What happens:**
  - `inC` lets the eye go to `r = RR-.2` (9.4). The drape folds stand proud of `RR`, so the near plane (0.2 m) cuts the cloth open: blue void, or the street outside.
  - On the upper treads `onStair` allows his centre to `RR-.25` (9.35), within 0.15 m of the folds, so his outer shoulder sinks into the curtain.
- **Evidence:**
  - Probe: Elysium near-plane cuts are mostly mats 62, 63 and 65 (curtain and wall). Hot spots (6,19), (5,19), (7,18), (8,15) to (8,16) on the stair; (-7,6), (-6,5) and (-9,9 to 15) on the west wall.
  - Clip cluster `141 cells @ [4.95,15.45,8.45,19.65]` along the outer edge of the upper stair (`elysium-L0.png`, the magenta arc).
  - `ely-cam1.jpg` (west wall, x -8.75: the left third of the frame is the cut-open wall).
  - Third-person shots on the stair could not be taken: in `?test` the arrival talk camera and the car ride hold the player. See "Not verified".
- **Code:** `elysium/hall.js:170` `onStair … r<RR-.25+m`, `:183` `if(r>RR-.2)return false`.
- **Fix:** `onStair`: use `r<RR-.45+m`. `inC`: use `if(r>RR-.45)return false`, together with finding 1.

### 7. Beaumont dining room: the commode is not solid; standing in the end chair
- **Where:** the commode at (7.6, 14.45) on the dining floor (z 0.3). Dining `AREA` `[7.2,10.0,10.9,14.4]` lets his centre reach y 14.4 while the commode's front is at 14.22.
- **What happens:** he walks waist-deep into it. `props13` only makes floor props walk-solid when `z<.05`, and the dining floor is at 0.3.
- **Evidence:** `b-commode.jpg` (Eli standing inside the commode, its top at his waist). Probe `props` list: `commode lo [7.12,14.22,0.3] hi [8.08,14.68,1.27] walk:false`.
- **Code:** `beaumont/beaumont.js:456` `props.put('commode',7.6,14.45,Z,PI,{s:.8})`; `beaumont/props13.js:45` `solid=q.solid??(floor&&z<.05&&…)`.
- **Fix:** `{s:.8,solid:true}`. Systemic version: in `props13.js:45` test `z<FLOORZ+.05` (or `z-floorZ(x,y)<.05`), so any floor piece on a raised floor (dining at 0.3, landing at 3.3) is solid by default. Same file in `elysium/` and `observatory/`.
- **Also:** a 22-cell sliver at the foot end of the table, `[8.65,10,9.35,10.2]` (mats 36 and 45: the end chair's back). He can stand in the end chair's back (`b-dining-endchair.jpg`). Fix: `BOXES.push([8.6,9.75,9.4,10.25])` (the `seat()` chairs have no `solid`, only the table, `beaumont.js:450`).

### 8. Observatory: camera inside the dome room cuts the wall; the telescope and the essay chair clip him; the step cheeks
- **Camera:** `inC` allows the eye to `r<RD-.12` inside the room, so with a 0.2 m near plane the drum wall (mats 70, 79) is cut open all round the room. Probe hot spots (±4, ±4), (3,-6), (-3,6), (6,3): 197 + 93 near-plane cuts. **Fix:** `observatory/place.js:182` `if(r<RD-.12)` → `if(r<RD-.35)`, together with finding 1.
- **Telescope:** `inA` keeps him only `r>.82` from the pier (`place.js:171`), but the telescope's iron (mat 82) reaches r ≈ 1.0 at 1.7 m (cluster `14 @ [0.35,0.65,0.75,0.95]`). Something ceramic (mat 45) on the pier stands at 1.28 m (`11 @ [0.35,-0.85,0.85,-0.35]`). **Fix:** `return r>1.05`.
- **Essay chair:** `ECHAIR` is `props.put('dining_chair',…,{solid:false})` (`place.js:125`) and stands in the walkable room at (-4.2, -2.25). He walks through it during the whole `observatory` step. **Fix:** make it solid until he sits (`it.solid` toggle, or `BOXES.push` while the step is `observatory`).
- **Step cheeks:** the stone cheek walls of the four steps (`place.js:46`) stand 0.18 m above the terrace, which is up to 0.78 m above the lower treads. `onSteps` allows `abs(v)<STEPW-.3`, so at the bottom his outer leg overlaps the cheek. Cluster `56 @ [3.75,-10.55,4.65,-9.75]`, mat 73 `STONE`. **Fix:** `abs(v)<STEPW-.45`.
- **Low:** iron gate posts at (15.8 / 24.1, -28 … -27.4), mat 82, at the far end of the lot.

### 9. Altair club: the camera enters the wall of the arch between the vestibule and the lounge; booth pockets
- **Arch (every player, both ways, Friday 11:24 and on the way out):** `CAM[0]=[-1.06,VY+.34,1.06,.6]` runs to y 0.6 at full vestibule width. The opening is only `AREAS[1]=[-.66,-.6,.66,.6]` wide, so between y -0.6 and 0.6 the eye can sit inside the arch's walls (x 0.66 to 1.06) and the near plane opens them. Probe hot spots (0,0), (±1,0), (0,±1): 68 near-plane cuts, mat 31. Shots `alt-club-cam1.jpg` and `alt-club-cam2.jpg` (wall seen from inside, half the frame the lounge through the cut). **Fix** (`altair/altair.js:639`): split into `[-1.06,VY+.34,1.06,-.95]` and `[-.62,-.95,.62,.6]`. The camera then comes in and widens (stage.js `camOf`) instead.
- **Lounge corners (3,17) and (-3,18):** near cuts on the window mullions (mat 31) and a hanging lamp (mat 54) at pitch 0.4. Low.
- **Booth pockets** (`AREAS` `BOOTHS.map(yc=>[-2.88,yc-.42,ML+.4,yc+.42])`, `altair.js:635`): his centre can reach x -2.88, so his thighs go about 0.12 m into the drum table (mats 33 and 62, clusters `10 @ [-2.85,3.05…,-2.75]` × 4 booths). `alt-club-booth.jpg`. **Fix:** start the pocket at -2.72.

### 10. Siberia: small overlaps only (and the beams are not solid)
- **Stair rail by the bar:** `AREAS[3]=[5.78,2.05,6.82,7.75,2]` puts his centre 0.13 m from the rail and mesh at `SXb`=6.95. His right shoulder rubs through the rail all the way up (`44 cells @ x 6.75, y 2.75…7.05`, both levels; `s-stair-rail.jpg`). **Fix:** `siberia/scene.js:250`: `6.82` → `6.62`.
- **Monitor stacks under the walkway at (±3.0, 2.8):** the boxes `[-3.2,3.0,-2.2,4.36]` and `[2.2,3.0,3.2,4.36]` start 0.25 m behind the stack's front feet (`10 @ y 2.75…2.95`; `s-speaker.jpg`). **Fix:** `scene.js:252`: `[-3.35,2.65,-2.05,4.36]` and `[2.05,2.65,3.35,4.36]`.
- **The doorman's podium:** box `[-1.3,-2.9,-.45,-1.6]` ends 0.2 m short of the podium (`16 @ [-0.45,-2.75,-0.25,-1.75]`, mats 44 and 60; `s-doorman-podium.jpg`). **Fix:** x1 → -.22.
- The strip curtain (mat 36) and the par-can beams (mat 41, kind 2 in `TR`) are drawn after `opaqueN` and are meant to be passed through. Nothing to fix.
- **Floor:** the corridor's bottom step (y -7.75 … -7.55) has no horizontal face at `floorZ` within 5 cm over 54 cells. Feet may be up to one riser off for a stride. Low.

### 11. Altair Street (Marlowe Street): posts are boxed flush, not grown by his radius
- **Where:** every lamp standard (x ±6, every ~5 m), parking meter, bollard, the valet podium (6.5, 28.3), the sandwich board / news boxes (6.0 to 6.75, 36.3 to 38.1), the planters and the awning posts at 8.36 to 8.55.
- **What happens:** the blocks are the posts' own size (`block(x-.2,y-.2,x+.2,y+.2)`), so his body overlaps them by 0.1 to 0.2 m. This is about 40 small clusters (`altair-street-L0.png`, magenta rims). The README says the flush boxes are deliberate ("so that nothing catches him"); the cost is visible shoulder-in-post clipping, e.g. `as-board.jpg` (legs inside the news box).
- **Code:** `altair-street/street.js:75-81`, `:119`, `:123`, `:244`, `:249`, `:251`.
- **Fix:** grow each `block()` by 0.15 m. To keep him from catching, make posts round in `collide()`: push out of a circle of radius r+0.27 instead of a box, the way `props.push` handles `round`.

### 12. Beaumont Street (stand-alone page, not in the run)
The probe found the same flush-box pattern: café chairs (mat 37) at x ±5.35, y 55 to 70; planters (mat 50) at (6.2, 56.2 / 66.4); the railings (mat 32) at x -8 … -7, y 27.5 to 33.5 by the steps. Camera near-cuts are on street trees (mat 42). The played `libra-door` uses `routes/libra`, which belongs to the routes audit.

---

## Systemic causes and fixes

1. **The 0.6 m camera floor** (finding 1) is the main reason the Sunday and Saturday-night interiors feel glitchier than Altair. Port Altair's `camTarget` (nudge + `max(dist,0)`) into `beaumont.js`, `elysium.js` and `observatory.js`. Six lines each.
2. **`inC` margins smaller than the near plane.** Several camera volumes stop 0.12 to 0.2 m from a wall: Observatory `RD-.12`, Elysium `RR-.2`, Altair vestibule ±1.06 against the ±0.66 arch. With `persp(…, .2, …)` the near plane's corners reach about 0.29 m from the eye, so any `CAM`/`inC` boundary must sit at least **0.32 m** inside the visible surface. Rule: `CAM` = walls inset by 0.35 m. The probe's near-plane test checks this.
3. **"Ghost" never cleared** (finding 3): one line in each `cast.js` `router()`, plus a knee blocker for seated people.
4. **Props off the ground floor are never solid** (`props13.js:45`, `z<.05`): affects the dining room (0.3) and anything on the landing (3.3). Compare with the local floor instead.
5. **Boxes the size of the mesh, not grown by his radius** (street posts, Siberia stacks and podium, Altair booth pockets): `BOXES` are point tests and must be the mesh footprint + 0.27 m. Code-built pieces with no box at all: Beaumont music stands, the dining end chair, every palm.
6. **Stairs and the camera.** Both spiral stairs (Beaumont hall, Elysium) let the camera use the whole cylinder above the treads with no ceiling or soffit test. Add an overhead test, and lead the camera along the flight.
7. **Regression check:** `batch.mjs jobs1.json` re-measures every page in about a minute. A page is clean when its `<page>.json` has no clusters with `n ≥ 10` outside intended zones (curtains, beams), `cam.bad` has no samples with `dist<=.61`, and the near-plane count is near 0 on the played paths.

## Not verified (state of the pages in `?test`)
- Elysium and the Observatory keep the player in the arrival car or ride and the talking camera (`T.on`) while in `?test`. `demo.shot` positions are ignored (z stays at -0.35 / -0.8) and the frame shows the cinematic. Findings 6 and 8 therefore rest on the probe's geometry and camera numbers, which read the scene's own functions and do not depend on the story state, plus the one `ely-cam1.jpg`. A `demo.shot` that clears `T.on`, `player.ride` and `RIDES` would make these pages shootable.
- The `altair-one` build changes the doors (`adapt.py`): the leaf, the doorway strip added to `AREAS` while the door is open, and `stage.js` `camOf`. These were read, not probed. The door logic waits for `D.a>.5` (street) / `.42` (club) before handing control back, and the eased crossing (`stage.js step()`) keeps him in the middle of the opening. No clipping is expected there.
- Held items (glasses, phone, Bianca's dance hand) attach to skinning matrices in every page (`beaumont.js` `poseOf/eatArm/reachArms`, `altair.js` glasses drawn after everyone). None were seen floating in the shots taken, but they were not systematically checked.
