# Art audit: Friday night (roads, city, clubs) and the benchmark

Audit wave, 23 Dec 2026. No game files were changed. Screenshots are in `docs/polish/shots/friday/` (git-ignored); contact sheets are in `shots/friday/sheets/`. The capture tools in `docs/polish/tools/friday/` can be reused:

- `road.mjs` works on any racekit road page. It loads the page with `?test` and shoots `snap({s|f, cam, eye:[ds,x,z], at:[ds,x,z], fov, ps})`. The free camera works in road coordinates, and `ps` moves the player apart from the camera, which is how the pop-in test works.
- `walk.mjs` works on walked pages. It runs JS steps (teleporting or calling `demo.shot`) and then takes a screenshot.
- `sheet.py` makes labelled contact sheets.

Pages covered:

| Page | Shots |
|---|---|
| Keep Up | 17 along the road, 5 aerials, 5 side views, 8 extra views, 64 pop-in frames |
| Aries | 11 along the road, 3 aerials, 6 side views |
| Altair to Siberia | the same set as Aries |
| Gemini | the same set as Aries, plus 7 road-level views |
| Going Home | the same set as Aries, plus 7 at the school |
| Altair-One street (as played) | 10 |
| Altair club | 14 views from `views.json` |
| Siberia | 12 views from `views.json` |
| Ridge Gate (`racekit/`) | 11 |

`game/` Ridge Gate is the old standalone build. It is not in the story run (see PLAY.html), so it was only glanced at.

---

## (a) The benchmark: what makes Friday good, and where it lives

The user is right that Friday holds up. Most of the reason is in each road's own `world.js`, not in the shared kit. Every one of the 17 route pages gets the same `racekit/post.js`, so the post pass is not what separates Friday from Saturday. What separates them is lighting, atmosphere, surface and density.

### 1. Wet road as a real planar mirror

- `routes/keep-up/world.js` `drawEnvironment()` renders the scene mirrored about the road plane 10 m ahead into a 640×360 target with mipmaps (`mirrorTarget('refl',640,360)`, `envPass(...,1,plane)`).
- The road shader samples that target in `wetMirror(rough,jitter)` with a 5-tap vertical smear. Roughness comes from the road noise texture (`k==1`: `u`, `grain`, `wtr` puddles) and also sets the mip level.
- The bay has its own mirror (`mBay`), refreshed every other frame.
- The same idea appears in `routes/aries/world.js` (its "mirror pass that puts the city in the wet road"), `routes/altair-to-siberia/world.js` `mirrorStreet()` and `routes/gemini/world.js` (`mirror` sampler).
- **Copy this** for any road at dusk, rain or night. In daylight, a weaker version (rough 0.8–1) still gives the asphalt depth.

### 2. Light baked into every vertex, plus depth-tested halos

- In `K.lamp(p,c,I,R)` and `K.done()` (`routes/keep-up/world.js`, lines 7–70), every lamp is put into a 32 m spatial hash.
- Each vertex then gets falloff × normal term, stored as 8-bit sqrt colour in the vertex. The result is warm pools on walls, kerbs, trunks and signs at no runtime cost.
- `lightAt()` gives the same light as a six-sided ambient cube for the cast standing there (`folkInView`).
- `haloPr` (same file) draws glows that are depth-tested, so hills and trunks hide lamps. They also have a minimum screen size (`m=.0078`), so far lamps twinkle instead of vanishing.
- Gemini goes one better with per-pixel clustered lamps. `lamps()` in `routes/gemini/world.js` keeps a 12 m grid (`GRID`, `cellT` uint texture) of the 12 lamps that matter most in each cell, with specular on wet ground.
- **Copy:** daytime pages should bake sky and bounce the same way, since the K kit already has the hook. Any page with lamps should use `haloPr`.

### 3. Sky equals fog at the horizon, with a fog table along the road

- `nightSky()` and `skyPr` (`routes/keep-up/world.js`) paint the sky from the painted bay sheet. They blend it into `air.rgb` haze below the horizon and add the city's glow toward the skyline.
- `airAt(s)` / `AIR` (`routes/keep-up/route.js`) gives sight distance and fog colour per stretch: 150 m in the redwoods, 420 m in the gorge, 1500 m on the bridge.
- Fog is set per material family at the end of the env shader. Trees (`k==2,3,22`) fade into fog between `far-12` and `far+8` instead of popping.
- **Copy:** every page needs one `air(s)` table that drives sky, fog and draw distance together.

### 4. Facades as a shader, with level of detail built in

- `GLSL_CITY` in `routes/keep-up/city.js` (lines 117–263) has `cWall()`. It draws windows, brick and limestone joints on a grid sized from `fwidth`, so joints fade out when they get smaller than a pixel.
- `cFar()` merges far windows into lit groups, so towers "sparkle and never turn grey". `cEnv()` gives panes a fake reflection.
- Shop windows use interior mapping (kind 67, `ctyGlass`). Altair to Siberia has its own "window with a room behind it" (`world.js`, line 52).
- All signs, neon, posters and shop interiors are painted at startup into one canvas atlas (`paintCity()`, 2048×2560), with invented names, so every sign is readable.
- **Copy:** daytime towns (Saturday's Cannery Row, Sunday's interior towns) should use `cWall()` and `cFar()` rather than flat textured boxes.

### 5. Fake volumes for the "ethereal haze"

These are all additive, blended kinds in the env shader:

- Lying mist (`k==101`, two scrolling noise lookups)
- Light shafts under lamps (`k==102`)
- Falling water (`k==103`)
- City steam, haze walls and light cones (130–136 in `city.js`)
- The fog bank under the bridge (`bridge.js`)

They give Keep Up its soft, warm air. Gemini's `airPr` ("halos, floodlight beams, blinking lamps, steam and the refinery flame") does the same.

### 6. Trees that are part modelled, part painted

- In `routes/keep-up/pass.js`, `bole()` is an 11-sided trunk in five rings with a root flare and lobes, sunk 3.4 m into the ground. `crown()` then sets painted card crowns on it.
- Material `k==22` cuts the painted trunk out of the card, so the modelled trunk shows through (`world.js`, line 138).
- The placement rules in `put1` are what make the pass feel like a forest:
  - `open()` and `viewy()` keep vistas clear.
  - `hidden()` drops trees nobody can see.
  - Ferns are placed at 7–11 m from the road, firs at 11–38 m and redwoods at 12–90 m.
  - The giants stand inside a `from:2360` group.

### 7. Culling that doesn't show

- `visibleChunks()` (`routes/keep-up/world.js`) culls each chunk's bounding sphere against the 16:9 frustum, plus `far` (sight + 25 m by default), plus a `from`/`to` window on the player's distance along the road. Chunks are drawn nearest first.
- Gemini splits each 48 m chunk into a far bag (landmark sight, up to 620 m or more) and a near bag (small things, 130 m) (`Bag`, `sel()`, `fine()`).
- **I tested every `from`/`to` threshold in Keep Up**: 32 of them, each shot with the player 1.5 m either side and the camera fixed (`shots/friday/pop/`, sheet `sheets/pop.jpg`). Nothing visible pops. Each threshold sits behind a bend, a tunnel mouth or the forest.
- `warmUp()` in `routes/keep-up/build.js` draws every chunk once while the page loads, so nothing compiles mid-race.

### 8. The shared post pass (`racekit/post.js`, all 17 route pages)

- 4× MSAA buffer
- Bloom: bright pass from 0.80 to 1.05, at ¼ and 1/12 resolution
- Camera motion blur that leaves vehicles going your way sharp
- Highlight roll-off above 0.72
- +5% saturation and 1.4% film grain

It is good, but it is not why Friday wins. One cheap lift for every page: add a per-road `ROUTE.grade` (lift, gamma, tint, vignette) to `last2`, so day roads can get the Keep Up warmth.

### 9. Copy these too

- **Courtyard foliage alpha:** `courtyard/shaders.js`, line 91, raises the alpha of far branch cards (`a*=1.15+.25*min(fw*30.,2.)`), so foliage stays solid at distance instead of thinning to nothing.
- **Translucent, wrap-lit leaves:** `k==42` (`trans=.5; wrap=.45`).
- **Antialiased paint:** `routes/gemini/world.js` `lines()` antialiases line paint and fades it to its average when it is finer than a pixel. Use it for kerbs, lane lines and siding seams anywhere.

### Who shares what: one fix, many pages

| File | Used by | A fix here lifts |
|---|---|---|
| `racekit/engine.js`, `post.js`, `race.js`, `rider.js`, `bike.js`, `ui.js`, `main.js` | all 17 route pages | car shader, post and grade on every road, day and night |
| `routes/keep-up/academy.js` `schoolGrounds()` | keep-up, going-home, leo, libra, pisces, regents, rivalry, sagittarius, virgo (9) | **the school's surroundings everywhere it is seen from a road**. Regents, Rivalry and Sagittarius already send its `crown()`/`treeCard()`/`maple()` calls to their own trees. |
| `routes/keep-up/tunnels.js`, `bridge.js`, `city.js` (and `pass.js` via copies) | keep-up, leo, libra | bridge, headland, downtown (and Libra's Beaumont approach) |
| `routes/kessler-street.js` | altair-to-siberia, gemini, going-home, scorpio | Siberia's street |
| `routes/gemini/landmarks.js` | gemini, scorpio | the docks |
| `routes/going-home/school.js`, `landmarks.js` | going-home, pisces | the lane, Summit Gas and the forest grid |
| `routes/regents/academy.js` | regents, sagittarius | |
| `routes/taurus/{route,day,land,places,people}` | taurus, sagittarius | the oak country |
| `routes/capricorn/mountain` | capricorn, pisces | |
| `routes/road-story.js`, `systems/*` | the story layer only | |
| painted tree atlas `forest.png`/`.jpg` (game/media, regents, rivalry, aquarius, cancer media) | every card tree | swapping in a better painted sheet lifts every distant tree at once |

**Forks to watch.** `routes/leo/kworld.js` and `routes/libra/world.js` are hand-made copies of `routes/keep-up/world.js` (32 and 122 diff lines). A fix to the Keep Up shader, mirror or culling does not reach them. Fold them back into one file with hooks (`KDIR`, `hide()`, `DROP`).

The redwood and bough code is copied five times: `regents`, `rivalry` and `aquarius` `land.js`, `capricorn/gates.js` `gRedwood`, and `sagittarius/school.js`. It should become one shared `routes/flora.js` (see section b).

---

## (b) Tree survey: every tree in the repo, rated

The ratings are for how each tree looks at the distance it is used. The sheet `sheets/trees-other.jpg` puts the Saturday and school trees next to Friday's.

| # | Where | What it is | Rating |
|---|---|---|---|
| 1 | `routes/sagittarius/school.js` `redwood()`, `rwBole()`, `farRedwood()` | **Best redwood.** A 12-sided lobed bole with dead stubs on the bare trunk. 12–15 uneven tiers of drooping limbs, some missing a side, with sprays hanging from real limb posts and a leader at the top. Has an `lod` flag (8 sides, fewer tiers) and a cheap far version (two posts + 15 bough pairs) for 300 m+. Planted densely by `climbWoods()` with `far:1500` and `far:4000` groups. | ★★★★½ |
| 2 | `routes/taurus/land.js` `oak()`, `standIn()`, `oakArt()` | **Best broadleaf; a real valley oak.** A low fork into 3–5 heavy limbs with roots. The crown is clumps of leaf cards over a flattened dome, each card with a **dome normal** and a **sky-occlusion** value in alpha, so cards light like a volume. `standIn()` is a 2-card impostor for the hills. The atlas is painted at startup (`oakArt`: canvas, no files). | ★★★★½ |
| 3 | `courtyard/scene.js` `redwood()` (walked quad) | A 7-segment prism trunk (18 sides on solid ones) with 34–90 branch-spray cards in a golden-angle spiral, drooping, in tilted pairs, darkened toward the trunk (`AO`). The shader (`k==42`) adds translucency, wrap light and the distance alpha boost. **Best tree for close, walked views.** | ★★★★ |
| 4 | `routes/cancer/land.js` `cypress()` | **Best Monterey cypress.** A leaning trunk with 2–4 limbs ending in flat pads of 16+5 boughs, shorter on the windward side. The NorCal coast tree done right. | ★★★★ |
| 5 | `routes/regents/land.js` (also `rivalry`, `aquarius`; `capricorn/gates.js` `gRedwood`) `redwood()`, `broadleaf()`, `shrub()` | A bole plus 24 whorls × 3 boughs and a top card. The broadleaf maple builds limbs and sprays and drops leaves (`YEL`/`drift()`). Good by day (`saturday/regents-d0400.jpg`), but more regular than #1. | ★★★½ |
| 6 | `routes/aries/landmarks.js` `palm()` | **Best palm.** 38 fronds of 5 curved, drooping strip segments in a golden spiral, a 4-segment curved trunk and a baked shadow. Right for the Embarcadero. | ★★★★ |
| 7 | `routes/keep-up/pass.js` `treeCard()`, `bole()`, `crown()` (copied into `going-home/school.js`) | **Friday's forest.** Crossed cards from the one painted sheet (`forest`: one redwood, one fir, one fern) on modelled boles. Great at night under 150 m fog. The weaknesses: every redwood is the same picture, the X shows from above (`keepupx-aerial-gate.jpg`), alpha is a hard cut at 0.33, and nothing moves. | ★★★½ at night, ★★ by day |
| 8 | `routes/sagittarius/coast.js` `windCypress()` | 5 layers × 13 boughs, leaning. Good; plainer than #4. | ★★★½ |
| 9 | `routes/cancer/land.js` `oak()` (coast live oak) | 4 tiers × 10 boughs on a short post. It reads as a dark blob, with no limbs showing. | ★★★ |
| 10 | `routes/keep-up/city.js` `ctyPalm()` (also `scorpio/kcity.js`) | 13 fronds × 3 segments. Fine at speed. | ★★★ |
| 11 | `routes/capricorn/land.js` `cypress()` (also `taurus/land.js`) | Italian cypress: 6 cards round a dark core. Fine for vineyards. | ★★★ |
| 12 | `routes/going-home/landmarks.js` forest grid (around line 387) | 2 crossed cards (62% redwood, 38% fir) every 12.5 m over the whole mountain, noise-masked. **This is the forest that surrounds the school on the way home.** At a distance it reads as "normal trees" (`homex-aerial-school.jpg`). | ★★½ |
| 13 | `routes/keep-up/city.js` `ctyTree()` (also `scorpio/kcity.js`) | A post, 4 limbs and 7 big leaf quads. Reads as a yellow-green lollipop (`keepup-s08332.jpg`, the off-ramp in `keepup-s06578f.jpg`). | ★★½ |
| 14 | `routes/aries/landmarks.js` `tree()` | 3 crossed cards from the Ridge Gate sheet. Parkland firs on the waterfront (`aries-s02400.jpg`). | ★★½ |
| 15 | `routes/keep-up/tunnels.js` `cypress()` (also `libra/headland.js`) | A two-post trunk and 9 flat quads. Supposed to be a Monterey cypress, but reads as torn paper (`keepup-side0.55.jpg`). | ★★ |
| 16 | `routes/keep-up/tunnels.js` `tunTree()` | A single card turned to face the road. | ★★ |
| 17 | `routes/altair-to-siberia/landmarks.js` `tree()` | Bare recursive branches wrapped in fairy lights. Leafless in mid-October reads as winter. | ★★ |
| 18 | `routes/capricorn/land.js` `fir()` | A stack of 6 cones. PS1-like. | ★★ |
| 19 | `racekit/world.js` / `game/world.js` (Ridge Gate) | A wall of cards and posts. Not in the story. | ★★ |
| — | `beaumont/beaumont.js` `palm`/`fanpalm`, `classroom/classroom.js` `trees()` | Potted interior palms, and procedural trees in the window shader. Out of scope. | |

**Nothing anywhere sways.** No tree in the game has wind. Alpha-to-coverage is used once (`beaumont-street/street.js`). There are **no eucalyptus, no Douglas-fir proper, no Monterey pine and no London plane** anywhere in the repo.

### What a shared tree set needs

Suggested home: `routes/flora.js`, plus a startup-painted atlas like `oakArt()`.

1. **NorCal species, one builder each.**
   - Coast redwood: #1 near, #3 for walked views.
   - Douglas-fir: #1's builder with denser, shorter tiers that go down to the ground.
   - Coast live oak: #2's clump method, dark glossy, low and wide.
   - Valley oak: #2.
   - Monterey cypress: #4.
   - Monterey pine: #4's pads on a taller, straighter trunk.
   - Blue-gum eucalyptus: a tall pale peeling bole, sparse hanging leaf clumps, silver-green, for the coast and windbreaks.
   - Street trees: London plane / Victorian box from #2 at 6–9 m. Canary Island date palm from #6, for the Embarcadero only.
   - Italian cypress from #11, for the vineyards.
2. **Three levels of detail with no pop.** The built hero tree inside about 60 m; the same tree with `lod` (#1's flag) out to about 250 m; a 2–3 card impostor painted from the hero at startup beyond that. Crossfade between levels with screen-door dither over 10 m. Never switch at one fixed distance.
3. **A silhouette, not a sticker.** Show sky gaps through the crown, uneven tiers, a leader, bare lower trunks on redwoods, flared roots and dead stubs. #1 already has all of these.
4. **Card lighting.** Give each card a dome normal plus a sky-occlusion value (#2), wrap light and translucency (#3, `k==42`), and the far alpha boost (`courtyard/shaders.js`, line 91). Use alpha-to-coverage where MSAA is on (post.js already renders 4×).
5. **Colour variation.** Use `hsh(x,y)` for tint per tree and per spray, a few shades of needle, and warmer, browner tips in October.
6. **Wind.** A vertex offset ∝ (height above the trunk base)² × sin(time × 0.7 + x × 0.13 + y × 0.11), stronger on cards than on boles, with a gust term. On the coast, cypress and eucalyptus get more.
7. **Density without pop-in.** Place trees on a jittered grid with a noise mask (going-home's grid), keep clearings by rule (`open`/`viewy`/`hidden` in pass.js), and put an always-drawn **treeline silhouette band** at fog distance, so the horizon is never bare.

---

## (c) Friday's own findings, ranked

### 1. HIGH: The school sits on an empty plain, not in the redwoods (Keep Up's start)

**Seen in:**
- `keepupx-aerial-school.jpg`, `keepupx-aerial-lane.jpg`
- `keepup-s00030.jpg`, `keepup-s00175.jpg` (flat lawn, hedges, a flat bare horizon line)
- `keepup-side0.05.jpg`

At ground level, right at the Lodge Gate, it looks right (`keepupx-lookback-school.jpg`). Beyond about 150 m there is nothing: a flat dark-green plain with a few lone fir cards.

**Why:**
- `routes/keep-up/academy.js` `tree()` plants only the quad's 3 trees and a few rows near the buildings.
- `routes/keep-up/pass.js` places 120 trees per side on the lane, at 62–96 m out (line 105).
- `forest()` starts only at `A.pass+8`.
- AIR sight is 150 m, so the empty distance meets the sky as a bare line.

**Conflict with Going Home:** `routes/going-home/landmarks.js` surrounds the same campus with its forest grid (`homex-aerial-school.jpg`), so the two pages disagree. Its trees read as firs, which is the user's "normal trees".

**Fix:**
- Add a **redwood skirt** to the shared `schoolGrounds()` in `routes/keep-up/academy.js`, so all 9 pages get it:
  - Rings of redwoods from about 40 m to 600 m around campus, with clearings for the lawn, lane, car park and forecourt.
  - Use the built `redwood()` from `sagittarius/school.js` within about 80 m, `farRedwood()` beyond that, and a card treeline band at the edge.
- Make the redwood share at least 80%, and swap the lane's lone `'fir'` cards (pass.js, line 105) for `'red'`.
- Pull Going Home's grid toward redwoods too.

### 2. HIGH: Two different Ascension Bridges, tunnels and passes (continuity)

**Seen in:**
- Bridge: Keep Up `keepup-s05262.jpg`, `keepup-s05788.jpg` vs Going Home `home-s01176.jpg`, `home-s01765.jpg`. The tower design differs, and Going Home's deck is ice-blue and white instead of sodium.
- Tunnel: Keep Up `keepup-s04122.jpg`, `keepup-s04648.jpg` (pale tiles, yellow and black edge, white lights) vs Going Home `home-s02941.jpg` (orange tile).

**Why:** `routes/going-home/landmarks.js` builds its own `bridge()`, `toll()`, `boreRing()`, `portal()` and `mountain()` instead of using `routes/keep-up/bridge.js` and `tunnels.js`.

**Fix:** load Keep Up's `bridge.js` and `tunnels.js` from Going Home's `files.txt` and drive them backwards, as `routes/leo/kworld.js` does with `KDIR=-1`. At the very least, copy the tower geometry, deck lamp colour and tunnel tile and lamp materials.

### 3. HIGH: The city is one block deep; roofs and back lots are black voids

**Seen in:**
- `keepup-s06578f.jpg`: the off-ramp, which the player drives with a view over the parking lots.
- `keepupx-aerial-downtown.jpg`
- `home-s00882f.jpg`: the Going Home approach ramp, which the player drives.
- `aries-s03000f.jpg`
- `tosib-s01332f.jpg`, `tosib-s02220f.jpg`

Roofs are unlit flat slabs. Between the street fronts there is black ground.

**Fix:**
- Give every roof parapets, gravel and tar, and `ctyTank()`/`ctyMech()` (already in `city.js`).
- Light some skylights.
- Fill back lots with cheap extruded blocks using the `cFar()` window shader.
- Lay a ground plane under the whole city at the street colour, with a baked glow from the street grid, instead of black.
- In Going Home's `city()` (landmarks.js, line 91), add streets with lamps between the blocks.

### 4. MEDIUM: Friday's forest is one picture repeated, and it doesn't move

**Seen in:** `keepup-s01140.jpg`, `keepup-s02894.jpg`, `keepupx-aerial-gate.jpg`, `home-s04117.jpg`, `sheets/forest-atlas.jpg`.

**Why:** there is a single redwood cell and a single fir cell. The alpha test `if(q.a<.33)discard` (`routes/keep-up/world.js`, line 136) thins far crowns. Nothing sways.

**Fix:**
- Add 2–3 redwood and fir variants to the atlas.
- Copy courtyard's far alpha boost.
- Add wind to `envPr`'s vertex shader for kinds 2 and 22.
- Use `sagittarius` `redwood()` for the 10–20 trees nearest each bend apex.

### 5. MEDIUM: City trees and species

**Seen in:**
- `keepup-s08332.jpg`, `keepup-s08682.jpg`: yellow lollipop `ctyTree()`.
- `keepup-s08156f.jpg`: palms on Union Street.
- `keepup-s06578f.jpg`: yellow blobs along the ramp.
- `aries-s02400.jpg`, `aries-s02800.jpg`: generic firs in the waterfront park.
- `routes/altair-to-siberia/landmarks.js` `tree()`: leafless.

**Fix:**
- Rebuild `ctyTree()` with `taurus` `oak()`'s leaf-clump method as a London plane, keeping the grate and the fairy-light option.
- Give Altair to Siberia's trees leaves and keep their lights.
- In Aries, use Monterey cypress or plane trees in the park instead of firs.
- Keep palms only on the Embarcadero stretch.

### 6. MEDIUM: Empty, paper-flat ends on Aries and the docks

**Seen in:**
- `aries-s03600.jpg`, `aries-s03920.jpg`: the Seawall Straight and the pier. Flat dark ground, a 200 m freight-shed wall with almost no relief, and cold white lamps.
- `gemini-sideL0.45.jpg`, `gemini-sideR0.45.jpg`, `geminix-s02621f.jpg`, `geminix-s03226f.jpg`: wide flat brown lots with nothing in them.

**Fix:**
- Break the shed wall with bays, piers (`ctyPiers()`), lit loading doors, downpipes, signage and rail wagons.
- Put container stacks, pallets, trailers, light towers and puddles in the dock lots (the kit has them).
- Add a waterline fog bank like the bridge's.

### 7. MEDIUM: Painted cut-out people in shop windows

**Seen in:** `aries-sideL0.75.jpg`, `aries-sideR0.75.jpg` (Cannery Market), `tosib-sideL0.45.jpg` (Café Lisboa), `tosib-sideR0.45.jpg`.

Black silhouettes and flat painted rooms read as cardboard at the speeds the cruise runs.

**Fix:**
- Use the parallax room shader (Altair to Siberia's "window with a room behind it", or `city.js` kind 67) for every shop.
- Soften and dim the silhouettes, or put 1–3 low-poly cast members in a few windows.

### 8. MEDIUM: Altair to Siberia's road is pale and dry-looking

**Seen in:** `tosib-s00059.jpg` to `tosib-s00888.jpg`, `tosib-sideL0.15.jpg`, `tosib-sideR0.15.jpg`.

The asphalt is light grey and the reflections are weak next to Keep Up and Aries, which are the same night and the same rain.

**Fix:** in `routes/altair-to-siberia/world.js`, take the road albedo down toward Keep Up's `(.132,.158,.204)` and raise the strength and puddle mask of `mirrorStreet`.

### 9. MEDIUM: The headland and Lantern Point

**Seen in:**
- `keepup-side0.55.jpg`: a flat grey cliff, paper cypress (`tunnels.js` `cypress()`), Italian-cypress spikes.
- `keepupx-lookout-city.jpg`: the lookout's ground is flat and empty.

**Fix:**
- Use `cancer` `cypress()` (wind-shorn pads), the Monterey cypress, for the headland.
- Add rock (`taurus` `boulder()`), coyote brush and dry grass tufts to the slopes.

### 10. LOW: The Altair street on foot (Bully look)

**Seen in:** `altone-04-far-side.jpg`, `altone-07-door.jpg`, `altone-08-south-end.jpg`.

The wet street is excellent. The facades are flat: upper windows are black holes with no frames or recess, and Altair's black-lacquer front reads as a void.

**Fix (light touch, since the user likes the city):**
- Recess windows 12 cm with frame quads, and light about 25% of upper windows warm (the `cFar()` idea).
- Add a faint blue rim and some sheen to Altair's front.

### 11. LOW: The clubs

**Altair** (standalone `altair/` page, `sheets/club.jpg`):
- The bar's glass top holds a miniature city whose white blocks read as stacks of paper or cash (`club-b-ref1-close.jpg`, `club-d-ref3-long.jpg`). Warm them with tiny lit windows or drop them.
- Everything is one blue. Add 2–3 warm accent sources, such as candles, the bottle shelf and the door.
- Check that `altair-one` (as played) shows the new cast; the standalone page looks older.

**Siberia** (`sheets/siberia.jpg`):
- Good and Bully-like, but monochrome blue.
- `siberia-9-walkway.jpg` shows two identical men side by side in step. Vary the phase of their clips and their looks.

### 12. LOW: Things seen only from above

**Seen in:** `home-s02647f.jpg`.

Going Home's tunnel tube lies exposed on the hillside, but only a free camera sees it. Worth knowing if a map or cutscene camera ever flies there.

### Pop-in on Friday

None of the `from`/`to` windows showed a visible pop (see section a, point 7). Friday's "disappearing" is instead:

- The empty distance beyond the fog sight around the school (finding 1).
- The void behind the first row of city buildings (finding 3).

Saturday and Sunday pages should be run through the same `ps` test with `road.mjs`.
