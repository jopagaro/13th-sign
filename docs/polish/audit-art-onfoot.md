# Art audit: the walked places (on foot)

Audit wave, 23 Dec 2026. No game files were changed. Screenshots are in `docs/polish/shots/onfoot/` (git-ignored). The script that took them is
`docs/polish/tools/onfoot/shoot.mjs` (plans `p2.json` to `p6.json`, helpers `inject.js`, contact sheets `sheet.py`). Every shot is 1280x720, taken through the slot limiter.

**How the shots were taken (so fix agents can take them again):**
- **Opening page** (`opening/The-13th-Sign-Opening.html#alone&m=<day>&s=<step>`): `scenes`, `active` and the scene objects are globals. `active=scenes.yard; scenes.yard.scene.free={eye:[x,y,z],at:[x,y,z],fov:1.1}` gives a free camera in that scene's own metres. `inject.js` wraps this as `V(scene,eye,at,fov)`, `R(scene,angle,{back,up,dist,drop})` (relative to the player) and `HUD()` (hides the overlays). Courtyard coordinates are in `courtyard/layout.js`.
- **Altair, Siberia, Beaumont, Elysium, Observatory**: add `?test` and call `demo.shot({x,y,h,steps,cam:{eye,at,fov}})`. The views in `altair/views.json` and `siberia/views.json` still work. On the Observatory set `T.on=false` first, or the talk camera wins.
- **Route pages (Crab Pot, solarium, garage)**: the story replaces `camera`, so overriding `camera` does nothing. Override `walkCam` (Cancer and Aquarius) or `lunchCamera` (Regents) to return `{pos:at(s,x,z),look:at(s,x,z),f}`.
- The prefixes are `o-<step>-*` (opening steps), `y-day-*` and `y-night-*` (absolute courtyard views), `*-lookb-*` (the same view with `&look=b`), and `altair-*`, `siberia-*`, `beaumont-*`, `elysium-*`, `obs-*`, `crabpot-*`, `solarium-*`, `garage-*`.

## The short version

Friday's interiors (classroom, North Hall at night, Room 207 at night, the night quad and car park) are close to the target. They are warm, lived in and well lit, and the night quad already has most of the Keep Up magic. The quality falls off in three ways, and they match what the user felt about Saturday and Sunday:

1. **Daylight is flat and milky.** Saturday morning, the Saturday quad, Sunday's wake and Sunday's quad use the same look settings as night. Shadows are filled in by 42 %, fill light is raised by 32 % and no haze is added. Under a blue sky that gives grey, shadowless, washed pictures with lime-green trees. Night hides this; day shows it.
2. **The school stands on a 140 x 190 m brown square in a ring of Christmas trees.** The world ends just outside the walls. Outside the Lodge Gate (Monday's `gates`, also seen through the gate on every day) there is a flat brown plain and a few smooth orange cones. The redwoods inside the quad are bright green fluffy pines. This is the "normal trees, not redwoods" complaint, seen from the ground.
3. **The pages built after Friday never got the school's look.** `opening/look.js` (look `a`, Bully warm: the painted flattening filter, warm grade, glow) runs only on the Opening page. Altair, Siberia, Beaumont, Elysium, the Observatory and every route page's on-foot part are drawn without it. Elysium and the Observatory are also simply under-built: a bare white dome on a black void, and a bare white club on a mirror street.

**Priority order for fix agents** (impact on what the user sees, times how often it is seen):

1. the forest and ground round the school (1, 3);
2. daylight on the school (2);
3. Naomi's garage (16);
4. the look on the other pages (7);
5. Elysium (5);
6. the Observatory (6);
7. the Crab Pot and solarium (17);
8. window views (4);
9. hedges, walls and clutter (10, 11);
10. Carrow House (8);
11. the step-start camera (9);
12. Room 207 by day (12);
13. Beaumont panels (13);
14. people (14).

Findings 16 and 17 were shot last, so they sit at the end of the list below.

## Findings, by visual impact

### 1. The forest around the school is a brown square of cartoon pines (quad, car park, Lodge Gate; every day; worst on Monday)
- **Shots:** `y-day-woods-aerial.jpg` (the whole world from 60 m up: a flat square, about 70 small pines, grey void), `y-day-outside-lodgegate.jpg`, `y-night-outside-lodgegate.jpg`, `o-gates-2eye1.jpg`, `o-gates-2eye2.jpg` (bark close up), `o-gates-3wide.jpg`, `y-day-park-wide.jpg`, `y-day-lodgegate-in.jpg`.
- **What is wrong:**
  - The ground outside the walls is one quad, `pz(-.03,-70,-120,70,70,51)` (`courtyard/scene.js:43`), shaded as plain fbm brown (`courtyard/shaders.js:113`, `k==51`, doubled by day at line 158). There is no duff, fern, sorrel, fallen limb or root, and the plain ends at 70 m into fog.
  - The ring trees are 27–43 m tall (`courtyard/scene.js:192-193`), so they read as small pines behind 15–20 m buildings. Mature coast redwoods are 60–90 m and should tower over the clock tower.
  - There is one row, so you see straight through it to the sky and the "lake" ridge.
  - Bark (`k==41`, `shaders.js:132`) becomes a smooth orange cylinder with fine streaks by day (`base*=1.+.7*day`). There are no deep furrows, no grey weathering and no root flare.
- **Fix:**
  1. Replace `courtyard/scene.js` `redwood()` for the ring with the best redwood in the repo, `routes/sagittarius/school.js` `redwood()` / `rwBole()` / `farRedwood()` (★★★★★ in `audit-art-friday.md` (b)). It has bare lower trunks, dead stubs, drooping tiers and a leader. It is written for the race kit, so write a small adapter onto the courtyard's `prism`/`quad` lists (`G`, `GC`) with material 41/42.
  2. Make the ring 3–4 rows deep out to 110 m, with heights `55+rnd()*30` (near rows) and `70+rnd()*25` (back rows). Put the first row 6–10 m off the car-park wall so trunks are seen, not only crowns.
  3. Past 110 m, ring the page with `farRedwood()` or a painted band of redwood silhouettes on a cylinder at r ≈ 160 m, fog-matched, so the world never ends.
  4. Make `k==51` redwood duff: base `vec3(.20,.11,.07)` (by day) with fbm needle streaks. Scatter sword-fern clumps (re-use the `LEAF.grass` tuft quad with a fern card: 0.6–0.9 m, 3–5 fronds) and redwood-sorrel patches (low green fbm mask, 30 % cover) under the ring, plus fallen limbs (thin prisms, mat 41).
  5. Bark `k==41`: deepen the furrows (raise `rd` contrast, `pow(rd,.6)`), mix the ridge tops towards grey `vec3(.30,.27,.25)`, and darken the furrows by AO. Cap the day boost at `1.+.35*day` and shift it redder, `vec3(.24,.12,.08)`, so it is cinnamon, not orange.
  6. Add a root flare: the bottom segment 1.6x wider, 4–5 lobes.
- Monday's lane outside the Lodge Gate (`o-gates-*`) should be the redwood lane the script describes: verges of duff and fern, a split-rail or stone edge, and a ditch. Today it is a grey strip on the brown plain.

### 2. Daylight on the school is flat, grey and washed (Saturday and Sunday, every on-foot daytime step)
- **Shots:** `o-sat-quad-*.jpg`, `y-day-*.jpg`, `o-sat-morning-2eye*.jpg`, `o-sun-wake-2eye*.jpg`, `o-sun-car-park-*.jpg`. Compare the night versions `o-courtyard-2eye0.jpg` and `y-night-east-range.jpg`.
- **Cause:** look `a` (`opening/look.js:16-24`) uses one set of shader knobs for every hour: `SH:.42` (42 % of each shadow filled back in), `AMB:1.32`, `HAZE:0`. With the morning's bright blue sky fill (`courtyard/layout.js` `HOURS.morning`: `amb1:[.50,.57,.66]`) the sun's shadows almost vanish. Walls, paving and lawns go the same grey-beige, and nothing glows. On top of that, the daytime multipliers in `courtyard/shaders.js:158` push the foliage to lime (`k==42` x(2.15,1.95,1.75), hedges x2.3, lawn x2.7).
- **Fix:**
  1. Make look `a` hour-aware. Feed it `day` (the courtyard shaders already have it) or set the defines per scene: by day `SH:.18, AMB:1.08`, warm haze `HAZE:.07, HD:.02, HAZEG:1.0` with the fog colour pushed gold; by night as now.
  2. Morning light (`HOURS.morning`): `sunC:[1.75,1.38,.92]`, `amb1:[.40,.44,.50]` (less blue sky fill), `amb0:[.30,.27,.22]` (warmer ground bounce), fog `[.70,.66,.58]` and glow `[.60,.44,.24]`, so the low sun reads.
  3. In `shaders.js:158` cut the foliage day boost to `vec3(1.45,1.35,1.2)` for `k==42`, `1.7` for hedges and `2.1` for the lawn. Redwood foliage should be dark blue-green, `vec3(.10,.17,.12)` after lighting, not lime.
  4. In the post pass by day use `glow:.28, thr:.82` (so sunlit stone blooms a little), `lift:[.03,.022,.014]` and `sat:1.2`.
- Look `b` is not the answer by day: `y-day-lookb-q-wide.jpg` is milky. At night `b` is close to what the user wants (`y-night-lookb-east-range.jpg`: halos round the lamps, a soft mist on the far range). See the recipe below.

### 3. The quad's own redwoods are bright green Christmas trees (quad; every day)
- **Shots:** `y-day-redwood-up.jpg`, `y-day-q-wide.jpg`, `o-sat-quad-2eye1.jpg`, `o-courtyard-2eye3.jpg` (night: a thick trunk under a flat dark blob).
- **Cause:** `courtyard/scene.js:191`: three `redwood(...,solid=1)` at 15–23 m whose crowns start at 20 % of the height (`z0=h*.2`), with branch cards sized `r` 2.9–3.7 m. The result is a broad cone from the ground up, which is a fir's shape. Day colour as in finding 2.
- **Fix:** taller (30–40 m: they were "planted 1887", so they are 120 years old), crown starting at 40 % of the height, short drooping branchlets (`len*0.6`), a narrow irregular top with a leader, and the bare trunk with dead stubs from `rwBole()`. Put a low iron guard ring or a bench round the base of one, and needle litter on the lawn under it (mat 51 patch).

### 4. Window views do not show the school's world (classroom, tower stair, Room 207; all days)
- **Shots:** `o-classroom-2eye2.jpg` (a green lawn running to small grey firs), `o-hall-2eye3.jpg` (tower stair: lawn and blue hills), `o-room-2eye1.jpg` (Room 207 at night: a flat moon disc and a black hill line), `o-sat-morning-2eye1.jpg` and `o-sun-wake-2eye1.jpg` (Room 207 by day: green hills, no trees, no quad).
- **Cause:** each room paints its own outside:
  - `classroom/classroom.js:292-299` `trees()`/`outside()`: two ranks of 5–15 m cones;
  - `opening/wing/light.glsl.js:46`: the same idea;
  - `room/dorm.js:330` (`k==9`): a flat UV-painted sky with a moon and a hill line, no depth;
  - only North Hall's corridor (`dorm/dorm.js:287` `outside()`) ray-traces the quad's ranges (`BA`/`BB` boxes) and lamps.
- **Fix:**
  1. Give all four one shared `outside(ro,rd)` built from `dorm/dorm.js:287`. Keep its facades and lamps, and add a redwood band: tall trunk silhouettes (thin dark verticals with red-brown rim light) rising out of the top of the frame, with narrow crowns starting high. Drop the green hills: the school is in the woods, and the only far view should be through gaps, a blue ridge in haze.
  2. Room 207 overlooks the quad (layout.js: dorm (x,y,z) = (-30.5-x, 18-y, z+4.3)), so ray-trace it like the corridor, not a UV painting.
  3. The moon disc in `room/dorm.js:330` is about 3x too big; halve its radius and add the haze halo used in `dorm.js:291`.

### 5. Elysium is sterile and unfinished (Sunday 8 PM; the street and the club)
- **Shots:** `elysium-0default.jpg`, `elysium-eye1.jpg`, `elysium-eye2.jpg`, `elysium-wide.jpg` (outside), `elysium-stairs-*.jpg` (inside).
- **What is wrong:**
  - **Outside:** the street is a black perfect mirror, and the facades opposite are one flat brick panel with identical windows. The club front is bare white ribs with no sign, no rope or queue rail, no doorman's lectern, no awning lights and no posters. There is no kerb clutter: no hydrant, meters, bins, newspaper boxes, trees in grates or parked scooters.
  - **Inside:** grey-white curtains and white counters under flat white light. Bottles are untextured white silhouettes, the floating stairs are bare grey slabs, the pool is the only colour, and the room has no warm light at all. It reads as a placeholder, not a birthday party.
- **Fix:**
  - **Outside (`elysium/street.js`):** mirror roughness 0.35–0.5 with fbm puddle masks (copy Friday's planar road mirror and roughness from `audit-art-friday.md` (a)1). The facades should use Friday's `cWall()`/`cFar()` facade shader (`audit-art-friday.md` (a)4) with varied bays, cornices, fire escapes and lit shop fronts at street level. The club front needs a lit marquee or neon name, two brass rope posts with a red rope, a doorman, a short queue and two posters.
  - **Inside (`elysium/room.js`, `shade.js`):** add 2700 K practicals (table candles with halos, warm cove light under the bar lip, gold uplights on the curtains every 3 m), colour the bottles (amber, green, clear with a highlight; the `props/` pack has the brass urn and vases), add a birthday table with a cake, gifts, balloons or a banner (it is Bianca's birthday), and lounge furniture from `props/` (sofa, armchair, ottoman, tea table). Curtains need a fold normal and a warm sheen, not flat grey.

### 6. The Observatory is a white dome on a black void (Sunday 11 PM)
- **Shots:** `observatory-0default.jpg`, `obs-terrace.jpg`, `obs-dome-close.jpg`, `obs-wide.jpg`, `obs-lot-city.jpg`, `obs-room.jpg`, `obs-room2.jpg`.
- **What is wrong:**
  - The dome is untextured matte white: no panel seams, rivets, shutter rails, weathering or rust streaks.
  - The terrace and parking stand on nothing. Beyond the lot is black: no summit rocks, chaparral, manzanita, oaks or fence, and no silhouette of Blackwell's Mountain falling away.
  - The city below is one flat orange texture plane with a hard edge.
  - Inside, there is a red-lit drum with a plain tube telescope, one desk and one chair. There are no star charts, logbooks, ladder, cabling, filing cabinet, kettle, chalkboard or photos of the 13 signs.
  - The README admits "the woods are cards, dark beyond the head lamps".
- **Fix (`observatory/place.js`, `plan.js`, `shade.js`, `sky.js`):**
  - Dome: 24 radial panel seams (normal grooves), two shutter rails either side of the slit, a 5 % rust/drip fbm below each seam, and a dull painted-metal sheen (gloss .25).
  - The ground beyond the lot: a falling terrain skirt (a radial mesh dropping 40–200 m) with rock outcrops, manzanita and scrub-oak cards, and a chain-link or post fence at the edge.
  - The city: mount it on a terrain plane with a bay edge and a bridge line (the Ascension Bridge's lights), and fog the lights' feet (`audit-art-friday.md` (a)5, fake volumes).
  - Inside: a proper equatorial mount (pier, counterweight, finder), and from `props/` a desk lamp, books, chair, longcase clock or mantel clock, globe and framed charts (`art/atlas_prints_celestial.jpg` is already in the repo: hang them). A red safelight halo on each lamp.

### 7. The places built after Friday lack the school's look (Altair, Siberia, Beaumont, Elysium, Observatory, Crab Pot, solarium, garage)
- **Shots:** compare `o-classroom-1nohud.jpg` and `o-courtyard-2eye0.jpg` with `beaumont-libra-eye0.jpg`, `elysium-stairs-0default.jpg` and `obs-terrace.jpg`.
- **Cause:** `opening/look.js` is only in the Opening build. The other on-foot pages have no paint filter, no warm split-tone and no highlight roll-off, so they look like a different, harder-edged engine. Their shaders already carry the hook look.js edits (`vec3 grade(vec3 c,vec3 w,vec3 eye){` is in `beaumont/beaumont.js`, `elysium/shade.js`, `observatory/shade.js`, `siberia/siberia.js` and `altair/altair.js`). Its last pass works on any WebGL 2 page because it takes over the default framebuffer.
- **Fix:** include `opening/look.js` before the engine script in `altair/build.py`, `siberia/build.py`, `beaumont/build.py`, `elysium/build.py` and `observatory/build.py`, with per-page `LOOK_SET` presets:
  - **Clubs (Altair, Siberia):** `paint:.45, glow:.45, thr:.75, sat:1.15, orton:.12`, so neon blooms and the hard CG edges soften. Keep their colour.
  - **Beaumont, Elysium:** `paint:.6, glow:.35, lift:[.03,.022,.015], gain:[1.06,1.0,.92], sat:1.2`.
  - **Observatory:** `paint:.5, glow:.4, thr:.7, orton:.15` (the red lamps and city should glow).
  - Check the Mac app's 8 GB limit: look.js adds one 4x MSAA colour+depth buffer and about 10 small targets.
  - For the route pages' walks (Crab Pot, solarium, garage), add a "walk" preset to `racekit/post.js`: when the story's phase is `walk` or `after`, ease in `sat 1.15`, warm gain `[1.05,1.0,.93]` and a mild highlight roll-off over a second. Racing stays hyper-real; walking is Bully.

### 8. Black Tie's Carrow House is North Hall redressed (Saturday 6:45 PM)
- **Source:** `opening/blacktie.js:3-5` and `opening/carrow/patch.py:1-17`: "Carrow House has no rooms of its own: its front door opens on North Hall's own lobby, stairs and corridor", with plaques and door numbers repainted. (I could not stage the walk inside headlessly; the quad at dusk outside it is `o-bt-carrow-*.jpg`, `o-bt-card-*.jpg`.)
- **Why it matters:** a player who has just walked North Hall's lobby (same tiles, same Captains board, same coat wall: `o-hall-*.jpg`) walks into the identical room across the quad. It reads as a re-use and undercuts the "one continuous world".
- **Fix (cheap, keeps the doorway trick):** when `ENV.house('Carrow House')` is set, change the palette, not only the words:
  - wallpaper from `art/textures/damask_green_H-07.jpg` (already in the repo) instead of the cream plaster;
  - the runner from `carpet_runner_H-01` swapped to `carpet_kashan_H-03`;
  - dark green paint for the doors instead of the hall's;
  - a different Captains board (Carrow's own house colours);
  - `props/` swaps: the hutch for the gothic_cabinet, a chess table and a longcase clock in the lobby, and a rugby ball and trophies (cup_a/b/c) on the console. Carrow is a sporting house;
  - warmer, lower lamps.
- (Layout is the school agent's call; this only changes the look.)

### 9. The camera starts inside walls and shows Eli see-through (opening steps `hall` and `courtyard` start, lobby)
- **Shots:** `o-hall-0default.jpg` (tower stair start: a wall edge splits the frame, Eli 50 % transparent), `probe` runs of the lobby show the same.
- **Cause:** the first frame's camera is placed before collision settles, and Eli fades out within 0.88 m of the eye (`solid()` in each scene, for example `classroom/classroom.js:591` `clamp((d-.38)/.5,0,1)`, applied as `drawHero` in `opening/shell.js:25`). This is the "art disappears" the user saw at the start of steps.
- **Fix:**
  - At each step start, run the camera solver for 30 frames (or set the step's `look` camera, as `night()` does for the hall in `opening/main.js`) before the picture comes up.
  - In tight places (stairs, lobby) shorten the boom to 1.6 m and raise it 0.25 m rather than letting it slide into a pillar.
  - Treat the collision probe as a 0.25 m sphere, not a point, so the near plane never straddles a wall edge.
  - The clipping agent owns the details; this is the art symptom.

### 10. The hedges and the walls read as boxes (quad, car park; every day)
- **Shots:** `o-service-entrance-2eye1.jpg` (a 25 m blank brick corner over a box hedge), `y-day-cloister.jpg`, `o-sat-quad-2eye1.jpg`, `o-bt-card-2eye3.jpg`.
- **Cause:** `courtyard/geo.js:89` `hedge()` is two boxes. The car-park wall (`courtyard/scene.js:155` `wall`) is flat brick between piers every 4.6 m, with no grime, stains, posters or ivy breaks.
- **Fix:**
  - **Hedge:** build it from a rounded profile (a 6-segment loft: vertical sides, 0.25 m radius chamfer, slightly domed top). Add ±4 cm fbm bulges by vertex, and lighten the top 20 % (`base*=1.25` where `N.z>.6`) so the clipped top catches the light, as in Bully.
  - **Car-park wall:**
    - darken the bottom 0.4 m (wet splash, `mix(base,base*.6,smoothstep(.4,0.,w.z))`);
    - add drip stains under each pier cap (vertical fbm streaks, 15 % darker);
    - add moss on the coping;
    - break the ivy (mat 47) up over a third of the bays;
    - hang two notice boards ("STUDENT PARKING", "NO PARKING ON THE LAWN"), a bike rack with two bikes, a bin and a grit box along the 25 m runs.
  - **The cloister paving and stone** use one sandstone tile everywhere. Vary it per block (fbm hue ±6 %), lay the paving joints in courses rather than a grid, and set a darker worn path down the middle of each walk.

### 11. The quad lacks lived-in clutter by day (Saturday and Sunday quad)
- **Shots:** `o-sat-quad-3wide.jpg`, `y-day-east-range.jpg`, `o-sun-car-park-eye0.jpg`.
- **What is there:** paving, lawn, hedges, topiary cones, eight lamps, benches, the armillary sphere and a car on the lawn.
- **What Bully's Bullworth has that this lacks:**
  - bins with litter;
  - a bike rack with bikes;
  - a notice board with posters by each door (the Regents' sign-up, the Black Tie invitation, "13th Sign" stargazing);
  - school banners or pennants on the ranges;
  - a drinking fountain;
  - fallen leaves heaped against the kerbs (there are a few loose ones);
  - a groundsman's barrow and rake;
  - lost-property bits: a scarf on a bench, a rugby ball, a stack of books;
  - window boxes;
  - a flag on the tower.
- **Fix:** a "quad dressing" list in `opening/quadprops.py` (it exists for this) using `props/` pieces: bench, books, rugby_ball, trunk, suitcase, plant_stand, china_vase in windows. Add simple code pieces for the bins, bike rack and notice boards. Dress only by day; at night a few bikes and the boards are enough.

### 12. Room 207 by day is bare and grey (Saturday morning, Sunday wake)
- **Shots:** `o-sat-morning-2eye1.jpg`, `o-sun-wake-2eye0.jpg`, `o-sun-wake-2eye2.jpg`. Compare the night `o-room-2eye0.jpg` and the evening `o-bt-dressed-0default.jpg`, both good.
- **What is wrong:** the walls are large flat grey-beige planes, and the sun through the window makes no shape on the floor or wall. The far wall has only the San Lazaro poster.
- **Fix:**
  - **`opening/day.js`:** morning sun 1.6 warm `[1.0,.82,.6]` with a hard window-shaped patch on the floor and the bed (the room already has a moonlight-through-window light, `room/dorm.js:102`; drive it with the sun by day). Dust motes in the beam (the classroom has them) and less sky fill.
  - **Walls:** a faint painted wallpaper stripe or a plaster fbm with hand-painted wear at the skirting.
  - **Clutter:** more pinned photos and pennants over the bare wall, clothes over the chair, a laundry bag, a towel on the door hook, sneakers. After Friday night it should look slept in.

### 13. Beaumont: big black panels and a cramped landing (Saturday 8 PM)
- **Shots:** `beaumont-libra-eye1.jpg`, `beaumont-libra-eye3.jpg` (large unlit black wall panels with thin gold frames that read as holes), `beaumont-landing-*.jpg` (the landing camera sits on Eli's shoulder with Bianca's ponytail filling a third of the frame), and `beaumont-libra-eye2.jpg` (the street seen through the front door: one beige block wall).
- **Fix:**
  - **Black panels:** fill them with lacquer and gilt: a dark red or green lacquer `vec3(.10,.03,.03)` with a gloss sheen and painted chinoiserie, or hang the `art/atlas_paintings.jpg` pictures in them.
  - **Landing camera:** pull back to 2.2 m and raise it (see the clipping agent's notes).
  - The street and townhouses outside are covered by `audit-beaumont.md`.

### 14. People: things that look off (do not redesign; fix the render)
- **`o-sun-car-park-eye0.jpg` (crop in the scratch sheet):** the blond boy walking at the front has a bright red-orange rectangle on the back of his neck. It looks like a UV island sampling the wrong atlas cell (the collar or the lips) or the atlas bleeding at a seam. Check his body's neck UVs and the atlas padding in `opening/people/` (`people.py` packs the atlas; give every island 4 px of edge padding and dilate).
- **`o-sat-morning-2eye2.jpg`:** a wooden shelf plank passes through the arm of the girl in the black riding jacket (Vera) at shoulder height, in Room 207 on Saturday morning. Move her mark 0.4 m off the wall (the morning visit's places are in `opening/saturday.js`). The clipping agent may already have it.
- **`siberia-3-floor.jpg`:** a dancer's arm passes through the man in white beside her (the dancers are too close). This frame is `?test`, where clips are frozen at phase 0, so check it in play. Spacing of at least 0.9 m between dance spots in `siberia/people.js`.
- **`altair-l-sofa.jpg`:** the two women on the sofa hold their hands floating over their laps (the sit clip's hands are not on anything). Rest them on the knees or give one a glass.
- **`beaumont-landing-*.jpg`:** Bianca's bare arms are flat untextured cream with no shading change at the elbow. Raise the character ramp (`CHAR` in look.js does this for the school, finding 7).
- **Character lighting:** faces in the clubs (`altair-*`, `siberia-*`) are lit flat by one blue key. The school's character light ramp (`LK_char`, look `b` `CHAR:.7`) would help here even if the world look stays `a`.

### 15. Small things
- **Altair:** stacks of white blocks on the bar (`altair-d-ref3-long.jpg`, `altair-c-ref2-front.jpg`) read as untextured boxes. If they are napkins or chips, print them (a top texture, slight jitter) or halve their number.
- **Siberia:** good. Concrete, pipes, monitors, bikes, hazard paint: it is the most "lived in" interior. Leave it, apart from the look (finding 7).
- **Classroom (`o-classroom-*`):** the best room in the game. The only miss is the window view (finding 4).
- **North Hall corridor at night (`o-sneak-*`):** very good; it is the reference for interiors. The pictures, sconces with halos, runner, longcase clock and transoms are all there.
### 16. Naomi's garage is an empty white hangar in a field (Sunday, `routes/aquarius`)
- **Shots:** `garage-1-in-from-door.jpg`, `garage-2-in-wide.jpg`, `garage-3-machines.jpg`, `garage-6-bench.jpg` (inside), `garage-4-front-ext.jpg`, `garage-5-ext-wide.jpg`, `garage-0default.jpg` (the drive in: plain white boxes on a yellow plain).
- **What is wrong:**
  - The user's words are "doesn't make any sense and looks horrible".
  - Inside is a 36 x 20 m, 8.6 m high shed (`routes/aquarius/garage.js:7` `GA`) with a bare light-grey floor. Twelve bikes stand along two walls like toys. One lift stands in the middle of nothing, with one bench and pegboard, two posters and cream walls. It is evenly overlit.
  - Outside is a corrugated box with one roller door on a blue-grey apron, alone in a dry field, with three more blank white boxes up the road.
- **Fix (`garage.js`, `day.js` materials 22–27, `places.js`):**
  - **Size:** shrink it to a believable two-bay shop: s span 30 m to about 18 m, x span 20 m to about 12 m, `H` 8.6 to 5.2 m. Or keep the shell and wall off half of it as a parts store with a mezzanine.
  - **Floor:**
    - a sealed concrete in warm grey, `vec3(.42,.40,.37)`;
    - oil stains (fbm blobs under each bike and the lift);
    - tyre arcs from the door;
    - a drain grate;
    - yellow bay lines, worn.
  - **Clutter:**
    - a red tool chest by each bay;
    - parts shelving with boxes;
    - stacked tyres;
    - an air-line reel and hoses;
    - oil drums;
    - a fridge with stickers;
    - a beaten sofa and a TV (the `props/` sofa or armchair, re-tinted);
    - a calendar;
    - a radio on the bench;
    - rags;
    - a bike on a stand with its fairing off;
    - a 911 on the lift with its wheels off (it is the story's car).
  - **Light:**
    - fluorescent tubes as visible emitters with a slight green tint `[.92,1,.95]`;
    - a warm work lamp at the bench `[1,.72,.42]`;
    - darker corners: drop the ambient 30 % and let the lamps make pools.
  - **Outside:**
    - corrugated metal with rust streaks under each seam;
    - the AKIYAMA MOTO sign painted on the metal, not a board;
    - a chain-link fence with a rolling gate;
    - pallets, a dumpster, weeds in the apron's cracks, a parked van;
    - neighbouring units built as real buildings (roller doors, signs, a fence line), not blank boxes.
  - Where it sits (Bay-side industrial street versus field) is the roads/map agents' call.

### 17. The Crab Pot and the solarium are bright, clean and blank (Saturday noon, `routes/regents`, `routes/cancer`)
- **Shots:** `crabpot-0default.jpg`, `crabpot-1-eye-table.jpg`, `crabpot-2-wide.jpg`, `crabpot-4-house-front.jpg`, `crabpot-5-side.jpg`, `solarium-0default.jpg`, `solarium-1-deck-eye.jpg`, `solarium-2-wide.jpg`, `solarium-3-bays.jpg`, `solarium-4-deck-back.jpg`, `solarium-5-pool.jpg`.
- **What is wrong:**
  - **The Crab Pot** is a pure white box with flat black windows (no frames, sashes or curtains). It has one long red sign and an awning, and no weathering. A NorCal crab shack (Bodega Bay, Tomales Bay) is weathered shingle or clapboard with salt-faded paint, stacked crab pots, buoys and nets on the wall, a chalkboard menu and a fish-crate bench.
  - **The lawn** is a saturated golf-green plane right to the road.
  - **The table food** is white untextured boxes (a fries bucket, takeout boxes).
  - **The solarium deck** is about 60 x 30 m of teak with a few white loungers and umbrellas 8–10 m apart, so it reads empty.
  - **Both are lit** by a hard noon sun with blown white walls.
  - Saturday's "much worse than Friday" is mostly this: hyper-real noon light on blank geometry with no painted surface.
- **Fix:**
  - **Crab Pot walls (`routes/regents/places.js` `CRABPOT`, its materials in `day.js`):** clapboard in a painted shader: 18 cm boards, `vec3(.86,.84,.78)` with grey salt streaks and peeling at the corners. Window frames 8 cm white with dark-green sashes. Shingle roof with moss.
  - **Crab Pot props:** crab pots stacked 3 high by the door, two buoys and a net on the side wall (`crabpot-5-side.jpg` is the empty wall for them), a chalkboard A-frame with the menu, and a hand-painted crab on the sign.
  - **Food:** paper boats with fries and crab (a texture, not a white box).
  - **Lawn:** cut the lawn saturation 20 % and add a gravel strip and a split-rail at the road.
  - **Solarium deck (`routes/cancer/places.js` `solarium()`):**
    - double the furniture density and group it in clusters: 4 loungers with towels and a side table, then a gap;
    - cabana curtains on the pool-house side;
    - glass wind screens with a teak cap along the sea rail (they are in the plan: line 53);
    - potted olive trees and lavender;
    - string lights between the umbrella poles.
  - **Both:** a "walk" grade in `racekit/post.js` when on foot (finding 7) with a highlight roll-off above 0.8, so the white walls hold their shading.

## Bully + ethereal: the recipe for this codebase

Use look `a` as the base. Make it hour-aware, take the haze, glow and character ramp from `b` at night, and take it to every walked page.

**Shader knobs** (`opening/look.js` `SHADER`; per page via `LOOK_SET.shader`):

| | SH (shadow fill) | AMB | SP | HF | BUMP | HAZE | HD | HZF | HAZEG | CHAR | CBUMP | CTEX |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| night/dusk | .42 | 1.30 | .45 | .3 | .4 | .16 | .045 | .30 | 1.8 | .5 | .5 | .75 |
| day | .18 | 1.08 | .40 | .3 | .45 | .06 | .02 | .30 | 1.0 | .4 | .6 | .8 |
| interiors | .35 | 1.20 | .40 | .3 | .4 | .05 | .06 | .35 | 1.4 | .45 | .5 | .75 |

**Post** (`POST`):

| | paint | glow | thr | orton | lift | gain | lo / hi | sat | con | vign |
|---|---|---|---|---|---|---|---|---|---|---|
| night | .75 | .42 | .84 | .18 | [.03,.024,.03] | [1.04,1,.94] | [.98,.97,1.04] / [1.05,1,.91] | 1.22 | .94 | .18 |
| day | .75 | .26 | .82 | .06 | [.026,.02,.012] | [1.05,1,.93] | [1.03,.99,.94] / [1.03,1,.95] | 1.2 | 1.0 | .12 |
| interiors | .8 | .3 | .86 | .1 | [.024,.017,.012] | [1.05,1,.92] | as a | 1.26 | .97 | .14 |

Blend between the rows with the hour (the opening already knows it: `R.hour`, `HOURS`), over two seconds when a doorway is crossed.

**Light**
- Warm practicals at 2700 K `[1,.72,.42]` (`WARM` in `courtyard/layout.js`) for every lamp, window and candle. Moonlight cool `[.42,.55,1]` and weak.
- Daylight sun `[1.75,1.38,.92]`.
- Sky fill no bluer than `[.40,.44,.50]` by day.
- Ground bounce warm `[.30,.27,.22]`.
- Every lit window gets a halo (`glows`); every lamp gets a depth-tested halo (`haloPr` from Friday's pages).

**Wet:** the night quad, car park and lane stay wet (`wet:1`). In the morning `wet:.55` is right but needs puddle masks (fbm > .6) so the wet reads in patches, not as a uniform sheen.

**Textures:** painted, not photographic.
- **Brick and stone:** procedural, with 1–2 px dark mortar, per-brick hue jitter ±6 %, and hand-drawn wear (darkening at the ground, under sills and below copings: 15–40 % fbm streaks).
- **Wood:** grain at 2–3 bands per board, not the 20-plus fine lines of `o-hall-2eye2.jpg`.
- **Detail level:** large forms readable at 10 m, detail shown by colour rather than relief (keep `BUMP` ≤ .45).

**Shapes:** chunky and bevelled.
- Every box that a player passes within 3 m gets a 2–4 cm chamfer: hedges, walls, coping, steps, door frames.
- Silhouettes against the sky need breaks: chimneys, finials, the redwoods' ragged tops.

**Foliage:**
- Enable `SAMPLE_ALPHA_TO_COVERAGE` for the leaf cards (`k==42`, `47`, `48`, `60`). look.js already renders into a 4x MSAA buffer, so it is free, and leaves stop vanishing into speckle at distance (the user's "disappears").
- Redwood foliage is dark blue-green `[.10,.17,.12]`; maples and oaks are warmer and lighter. October: one maple turning red-gold by the gatehouse is very Bully.

**Clutter rule:** each 5 m of walked path shows at least one small story prop at waist height or lower (bin, bag, books, bike, notice, flowerpot, leaf heap). Use `props/` (CC0 Poly Haven) first; code-build only bins, racks and boards.

**Haze, the "ethereal":** at night, `HAZE` .16 with the halos and `orton` .18 is the Keep Up start feel (`y-night-lookb-east-range.jpg` is the closest shot in this set). By day keep it to a thin warm depth haze (`HAZE` .06) so distant ranges soften without milkiness (`y-day-lookb-q-wide.jpg` is too much).
