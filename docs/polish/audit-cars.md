# Audit: the cars and bikes, and how they are rendered (polish round, 23 Dec 2026)

Audit only. No game files were changed. Shots are in `docs/polish/shots/cars/` (git-ignored). The capture scripts are in `docs/polish/tools/cars/`:
- `carshots.mjs` opens a race page with `?test`, places every opponent round the player at a chosen distance and draws `take()` with the camera taken over.
- `MOTION=1 carshots.mjs` takes the four race cameras with the pack moving, so the post pass blurs.
- `walkshots.mjs` takes stills through an on-foot page's own `demo.shot()`.

Every run went through `slot.sh`.

**Summary.** The car models are mostly decent: the dimensions are right and the 911 and Aria's car are recognisable. What makes them look like toys is the shading and the setting:

- **Night reflections.** At night every car reflects a painted picture of the Academy, on every road.
- **Glass.** It is almost fully clear and reflects nothing, so coupes look like convertibles.
- **Wet roads.** No race road reflects the cars in its wet-road mirror, although the roads mirror everything else.
- **Shadows.** At night there is almost no contact shadow.
- **Highlights.** The car highlights come from two fixed light directions, not from the street lamps the car passes.

Altair Street is the proof of what fixing this buys. Its wet street does mirror the 911 and the Ducati, and it is the most cinematic car shot in the game (`altairstreet-911-34rear.jpg`).

The second problem is identity. Most of the named rivals' cars are one of four shapes in new paint. The four shapes are Aria's berlinetta, an M6-like V10, a DB7-like tourer and a compact coupe. On top of that, a lighter paint breaks up the lamps and grilles of three of those models.

---

## 1. Where the vehicles come from

| Vehicle | Mesh source | Used as | Triangles |
|---|---|---|---|
| Eli's 1986 911 Carrera 3.2 | `game/src/car.py` → `game/media/3d.dat` + `parts.json` (rig root 0, parts 0–15) | Player car in every race. `e911` for Coralie's Turbo (Leo), cab/roofless for Cancer (`routes/cancer/people.js` `CARMESH.red/cab`) | ~78k (117k with driver) |
| 911, walked scenes | `entercar/src/porsche_door.py` → `entercar/media/porsche.bin` (body + hinged door + cabin) | Courtyard car park, Altair Street, copied in at build time | n/a |
| 911, baked again | `courtyard/src/race_car.py`, `elysium/src/bake_car.py` → `observatory/cars.js`, `elysium/street.js` | Elysium and Observatory car parks | n/a |
| 911 + Ducati, static | `altair-street/src/export_vehicles.py` → `altair-street/media/vehicles.bin` | Altair Street | n/a |
| Vera's Ducati 996 | `game/src/moto.py` → `3d.dat` rig root 20 (`'996'`) | Every bike: Vera, Gemma, Theo, Scarlett, Naomi, Eli on Gemini, Aquarius and Libra | n/a |
| Aria's berlinetta | `cars/src/aria.py` → `cars/media/aria.*` | Aria, and also **Alexander's GT** (silver, Sagittarius/Leo), **Hollis** (orange, Rivalry) and **Marina** (silver, Pisces) | 41k |
| `v10` | `cars/src/gt.py` + `v10.py` | **Tripp's M6**, and also **Leo's Murciélago** (yellow) and **Conrad's SLR** (silver, Capricorn) | 46k |
| `tourer` | `gt.py` + `tourer.py` | **Grant's Vanquish**, **Sebastian**, **Bianca's Maserati**, the headmaster's Jaguar, Darius, Fitz | 46k |
| `coupe` | `gt.py` + `coupe.py` | Charlie, Julian | 50k |
| Traffic: `saloon`, `offroad`, `taxi` | `cars/src/traffic.py` | Moving traffic | 25k each |
| Parked: `sedan`, `suv`, `towncar` | `courtyard/src/make_cars.py` → `racekit/media/cars.bin`, plus copies per page | Parked cars | n/a |

All vehicles are code-built in Blender. No licensed car model is used anywhere (`art/CREDITS.md` and `props/CREDITS.md` list none).

`cars/README.md` says "No badges or real plates". The 911 does carry the PORSCHE script and the crest, though, and the bike carries "DUCATI 996". Whether to keep the marques is the user's call, but the README is wrong.

## 2. The shading pipeline as it is

There are at least **six separate car shaders**. The same 911 looks different in each.

1. **Race, night: `racekit/engine.js` `vehicleProgram()`.** Used by every night race and every on-foot scene built on racekit (Libra steps, Virgo kerb, Scorpio kerb, Aquarius garage, Cancer solarium, Kessler Street).
   - **Light.** Fixed hemispheric light: a warm key `(.57,.55,.7)`, a moon and an ambient term.
   - **`lamp` pulse.** A pulse every 36 m along the road, `lamp=.9*pulse((|dist+18|%36-18)/6)`, brightens the **whole car** at once. It is the stand-in for driving under street lamps.
   - **Reflections.** `env = textureLod(academy|bay, equirect(R), mip 2)`. `academy.jpg` is the painted Gothic school at night (a 16:9 painting wrapped round as if it were a panorama), and `bay.jpg` is the Ridge Gate bay. **So the cars in the city, the docks and the freeway all reflect the school.**
   - **Fresnel and highlights.** Paint reflection is `gloss*(env*(.44+edge))`. That is a flat 44 % mirror at every angle plus a rim term; there is no F0/Schlick, so the paint looks milky rather than clear-coated. The highlights come from two fixed directions.
   - **Glass (`k==5`).** `alpha=.30+edge*.41`, base nearly black, and the same weak reflection.
   - **Lamps (`k==7`).** `c*1.24`, written into an 8-bit buffer.
   - Flakes and pearl come from `paintFinish()`.
   - There is no self-shadowing and no ambient occlusion.
2. **Race, day: `DAYLIGHT.glsl`'s `dayCar()` in each day road's `day.js`.** There are seven copies in three different versions:
   - one shared by Aquarius, Cancer, Regents and Rivalry;
   - one shared by Sagittarius and Taurus;
   - one for Capricorn alone.

   This one is physically saner. It has the sun with cascaded shadow maps (`smNear/smFar`, so the cars do cast shadows by day), Schlick Fresnel with F0 .045 on paint, an `dyEnv` sky with a tree line, a sharp sun highlight and ACES-like tone mapping. The player's paint is pushed to `b*vec3(1.75,.45,.16)`, which is why **the 911 is orange-red by day and crimson at night**.
3. **Courtyard car park: `courtyard/shaders.js`.** Car pass with F0 .05 and specular power 90, rain beads on paint and glass, HDR with 4× MSAA, a half-size wet-ground mirror, and a moon shadow map. The 911 reads **burgundy** here.
4. **Altair Street: `altair-street/street.js`.** Its own shader, and **the street mirror includes the cars**. Red.
5. **Elysium and Observatory car parks: `observatory/cars.js` = `elysium/street.js`.** Its own F0/Fresnel, 16 lamps and a procedural `env()`. Not shot in this audit.
6. **Beaumont, Altair One, Siberia** each have their own builders. Not audited for cars.

Around the shaders:

- **Light and shadow on the road (`roadFX`, engine.js).** At night it draws, for opponents and traffic, a lamp pool, a tail glow and a Gaussian shadow `sh=.91*exp(...)`. It is skipped by day, where the shadow maps take over. The player's car light and shadow come from each road's own `drawEnvironment`.
- **Wet-road mirrors.** The roads' mirror passes (Keep Up, Gemini, Leo, Aries, Going Home, Virgo, Libra, Pisces, Altair to Siberia, Scorpio) draw **scenery only**. At night `fleet()` even runs after `drawEnvironment` (`racekit/race.js:362`), so the cars do not exist yet when the mirror is drawn. Only the lamp streaks are faked.
- **Post (`racekit/post.js`).** 4× MSAA into **RGBA8** (low dynamic range). Motion blur that keeps the vehicles sharp. Bloom taken from pixels over 0.80 of an 8-bit value, so a white shirt blooms about as much as a headlamp. Film curve and grain. Lamp halos are drawn as overlays (`F.glow`).
- **Level of detail.** There is none. The 911 drops its cabin beyond 75 m and drivers are dropped beyond 130 m. Every other car draws its full 25k to 50k triangles out to the fog (`reachS` is 200–620 m). Pop-in is hidden by the fog and was not seen.

## 3. Findings, per vehicle

### Eli's 911

Shots: `keepup-me-*`, `leo-chase`, `regents-me-*`, `rivalry-me-side`, `courtyard-911-*`, `altairstreet-911-*`.

- **Silhouette.** The dimensions are right: about 4.32 m long, 1.36 m high, wheelbase 2.27 m. The **roofline is wrong**, though (`rivalry-me-side.jpg`):
  - The roof peaks at the top of the windscreen, runs flat, then drops in a straight rear glass onto a high, flat deck. That reads as a hatchback. A real 3.2's roof crowns over the B-pillar and falls in one convex arc to the bumper.
  - The front wings do not stand proud of the bonnet, so the upright headlamp "frog eyes" are lost in profile.
  - The front arch gap is too tall.
- **Paint.**
  - Night: a flat colour with warm blotches. Those are the academy painting seen through mip 2.
  - Day: flat, saturated and plastic. There is almost no sky reflection on the flanks.
  - **Colour per page:** burgundy (courtyard), crimson (night races), red (Altair Street), orange-red (day races).
- **Glass.** Almost perfectly clear. From the chase camera you see both seats through the rear window (`leo-chase.jpg`). From the front three-quarter view, in the courtyard, the car reads as roofless; the roof is there, but the glass gives nothing back (`courtyard-911-34front.jpg`).
- **Lamps.**
  - Race: flat white discs at night and flat cream discs by day.
  - Walked scenes: fluted lens glass.
  - So the same car is drawn two ways.
  - The headlamps are not bright enough to bloom; the bloom takes values over 0.8 of an 8-bit value.
- **Exhaust tip.** Clips to pure white in the chase view.
- **Grounding.** By day the car sits well in its shadow-map shadow. At night in the city (`leo-chase.jpg`) there is no visible dark patch under any car, and no reflection of any car in a road that mirrors every building.

### Aria's berlinetta (`aria`)

Shots: `aries-Aria-*`, `gemini-Aria-*`, `leo-Aria-*`.

- **Good:** a strong Testarossa/348 shape, red as required, strakes, raised pop-up lamps, quad round tail lamps.
- **Weak:**
  - Oversized ball mirrors.
  - Clear glass reads as a targa.
  - The paint shows no reflection of the city.
  - The body under the sills is not shadowed.
- **Reuse.** The same model in silver is **Alexander's GT** and **Marina's** car, and in orange it is **Hollis's**. A player sees "Aria's car in another colour" where the dialogue names a different car (`leo-Alexander-aria-*`, `sagittarius-Alexander-*`, `rivalry-Hollis-*`).

### `v10`: Tripp's M6, Leo's Murciélago, Conrad's SLR

Shots: `regents-Tripp-*`, `leo-Leo-v10-*`, `capricorn-Conrad-*`.

- It reads as a BMW M6 (E63), kidney grille and all. That is right for Tripp, but **wrong for a Murciélago** (a mid-engined wedge) and for an **SLR** (long bonnet, side pipes).
- **Bug: painting it with a finish breaks it up** (`leo-Leo-v10-34front.jpg`):
  - The grille and lamp surrounds turn yellow, with black blotches around the arches and the rear quarter.
  - The cause is the heuristic at `racekit/engine.js:108`. It recolours any dark, bluish `k<2` vertex colour into the paint, and these models' trim was never authored for it.
- The black roof with clear glass reads as a convertible.

### `coupe`: Charlie and Julian

Shots: `regents-Charlie-*`, `rivalry-Julian-*`.

- **Bug: in white, the headlamps, grille and vents show black-and-white camouflage noise** (`rivalry-Julian-coupe-34front.jpg`).
- This is z-fighting. Surfaces in the lamp, grille and vent recesses of the `gt.py` family sit at or under about 0.1 mm apart, and positions are stored to 1/9000 m, so they collapse onto each other.
- Dark paint (Charlie's blue) hides it.

### `tourer`: Grant's Vanquish, Bianca's Maserati, Sebastian, the Jaguar, Darius, Fitz

Shots: `leo-Grant-*`, `regents-Sebastian-*`, `rivalry-Darius-*`, `rivalry-Fitz-*`.

- A soft DB7/XK8 blob.
- The headlamps are flat ovals with sparkle noise, and the oval grille shows the same z-fight noise.
- **Six different named cars, one shape.** Bianca's Maserati is the car the user will look at most (Libra kerb, Scorpio kerb, the Libra race), and it is this blob.

### Coralie's 911 Turbo (`e911`, teal) and her cabriolet (`cab`)

Shots: `leo-Coralie-*`, `cancer-*`.

- Fine as a variant of the 911, and it inherits the 911's roofline.
- No Turbo cues: no whale tail and no wide arches.

### Ducati 996: Vera's bike and every other rider's

Shots: `keepup-Vera-*`, `gemini-me-side`, `gemini-*-996-*`, `aquarius-*`, `altairstreet-911-34rear`.

- **Proportions are off** (`gemini-me-side.jpg`):
  - a full skirt of fairing down to the road;
  - an ordinary swingarm, where the 996's signature is a **single-sided** one;
  - a silver side can, where the 996 has **twin under-seat** pipes;
  - a slit headlamp, where the 996 has stacked twin lamps;
  - a stubby tail.
- It reads as a generic 1990s toy sport bike.
- Every rider rides the same bike in a different colour.
- At night the bike headlamp pools burn the wet road to white (`gemini-Theo-996-34rear.jpg`).
- On the bike the rider's leg hangs off at standstill. That is a posing matter for the rider rig, not the bike.

### Traffic and parked cars

Shots: `aries-*`, `leo-*`, `altairstreet-street`, `courtyard-carpark`.

- `saloon`, `offroad` and `taxi` and the parked `sedan`, `suv` and `towncar` are acceptable at traffic distance.
- Their windows are dark and opaque unless the road has people.
- They reflect the academy at night like everything else.
- In the Aries chase view a taxi crosses into a pillar footing (`aries-chase.jpg`). That belongs to the clipping auditor's area: traffic lanes against the scenery.

### Motion and the race cameras

See section 6.

## 4. Same car, different pages

| Page | 911 colour | Glass | Reflects in the road | Lamps |
|---|---|---|---|---|
| Courtyard (walked) | burgundy | clear, rain beads | faintly | fluted lens |
| Keep Up / Libra / Virgo (race, night) | crimson | clear | no | flat white disc |
| Leo / Aries (race, night city) | crimson | clear | no, though the road mirrors buildings | flat white disc |
| Altair Street (walked) | red | dark | **yes** | fluted lens |
| Regents / Rivalry / Capricorn (race, day) | orange-red | clear | n/a (dry) | flat cream disc |

## 5. Fix plan, ranked by how much better the game looks per day of work

Shared code first, so one change lifts every page. Per the standing art rule, each step goes to the user as a before/after sheet on one road (Leo by night and Rivalry by day are good test pages) before it is rolled out.

| # | Change | Where | What it buys | Cost and risk |
|---|---|---|---|---|
| 1 | **Cars in the wet-road mirror.** A kit function `mirrorFleet(VPmirror,plane)`: `pose()` and `fleetDraw()` with the flipped matrix, no glass, people beyond 30 m or halos. Move `fleet()` before `drawEnvironment` at night (as is already done by day). Add one line to each night road's mirror pass. | `racekit/engine.js`, `racekit/race.js:362`, mirror passes in `routes/{keep-up,gemini,leo,aries,going-home,virgo,libra,pisces,altair-to-siberia,scorpio}/` | The single biggest gain in a hyper-real look at night: the Altair Street look on every wet road. | 1–2 days. One extra vehicle draw at 640×360, under about 1–2 ms. No page size. Low risk. |
| 2 | **A real environment for car reflections**, replacing `academy` and `bay`. Each road supplies `carEnv(R)`: night is a dark sky, a row of city lights, warm lamps and a dark ground; day reuses `dyEnv`. Better still: a 128² cube map rendered from the road's own `drawEnvironment` (a cheap pass with no mirror and a short far plane), refreshed one face per frame. | `racekit/engine.js` vehicle shader; roads' `world.js` / `day.js` | The cars sit in their own world: city lights slide over the paint, and the school is no longer reflected downtown. Drops two shared textures from pages that need them for nothing else. | 2 days. About 0.5 MB of GPU memory. Less page size where `academy`/`bay` go. |
| 3 | **One shared car-shading module** (`racekit/carshade.js`). Clear coat with Schlick (F0 .04) over a diffuse base, with the existing `paintFlake`. Glass with F0 .06, alpha about .55 + .4·Fresnel and the environment on top (no more "convertible" coupes). A cheap occlusion term from `lp.z` and the wheel arches. Lamps emissive and above 1. Real street-lamp highlights from a road's `lampsNear(s)` in place of the global 36 m `lamp` pulse. Fold the three `dayCar` versions into one kit copy; roads supply only sun, sky and haze. Later, include the same chunk in `courtyard/shaders.js`, `altair-street/street.js` and `observatory/cars.js`. | `racekit/engine.js`, `routes/*/day.js` (7 copies), the walked-scene builders | Paint that looks lacquered, consistent across pages, with one paint spec per car. Settles the colour of the 911 in one place. | 3 days. A few KB of page. Every race page has to be repacked and looked at. Medium risk (day roads differ in tone). |
| 4 | **Grounding at night.** Make `roadFX`'s shadow a soft rounded rectangle with the car's own length and width, stronger directly under the sills. Give the player car the same on roads whose `drawEnvironment` lacks it. Bake per-vertex ambient occlusion into the car meshes (Blender bake into the colour alpha or a spare byte). | `racekit/engine.js` `roadFX`, `cars/src/core.py`, `game/src/car.py` | Cars stop floating on the shiny roads. | 1 day. No size change (the vertex format has room in the normal's pad). |
| 5 | **Fix the artefacts.** (a) Z-fighting in the lamp, grille and vent recesses of `gt.py`: inset the inner surfaces by 1.5–2 mm and rebuild `coupe`, `v10` and `tourer`. (b) Replace the dark-trim recolour heuristic (`engine.js:108`) with explicit material ids (trim, painted shut line) set in the kit. (c) Tame the over-bright exhaust tip and chrome (`k==2` gloss) and the bikes' night headlamp pools on wet roads (`roadFX` cone strength for `e.k==='bike'`). | `cars/src/gt.py`, `kit.py`, `racekit/engine.js` | Removes the most visible "broken" pixels in light-coloured rivals. | 1 day. Then repack the pages that use those cars. |
| 6 | **HDR post.** Draw into RGBA16F (needs `EXT_color_buffer_float`, which WebKit has). Bloom from values over 1 only, plus a short horizontal streak on head and tail lamps. Tone-map in `post.js`. | `racekit/post.js`; lamp outputs in the vehicle shader; roads' shaders that clamp | Headlamps and tail lamps glow like light rather than paint. Highlights roll off. | 1–2 days. Render targets ×2: about +15 MB at 720p, about +60 MB at 1440p. Fine under 8 GB. Medium risk: roads that tone-map themselves must not be mapped twice. |
| 7 | **Give each named rival its own car.** The dialogue names them, and the player should see them. Kit tables, built like `v10.py` and `tourer.py`: **Bianca's Maserati** (3200GT: boomerang tail lamps, oval grille), **Leo's Murciélago** (a wedge, from the `aria.py` mid-engined kit), **Conrad's SLR** (long nose, side pipes), **Grant's Vanquish** (Aston face), **Alexander's GT** (not Aria's shape). | `cars/src/*.py` new tables → `cars/media/*.json/.dat`; `mesh:` in the routes | Characters' cars become recognisable. Ties straight into the "render what the dialogue references" theme. | 1–2 days per car. About 0.8–0.9 MB base64 in each page that uses one (pages are 20–45 MB). Licensed models are possible but carry real marques; check each licence, and they need retopology and material ids. The kit is the safer path. |
| 8 | **911 silhouette refinement**: crowned roof and one arc to the bumper, wing tops and lamp bulges, front ride height. **Ask first:** the refined 911 was approved on 20 Dec. | `game/src/car.py` → `3d.dat`; then `entercar/src/porsche_door.py`, `courtyard/src/race_car.py`, `elysium/src/bake_car.py`, `altair-street/src/export_vehicles.py` (every copy has to be rebuilt) | The hero car reads as a 911 in profile. | 1–2 days and a full rebuild. Show a before/after sheet first. |
| 9 | **Ducati 996 remake**: single-sided swingarm, twin under-seat pipes, stacked twin headlamps, visible trellis frame, half fairing, longer tail. A second bike shape (for example Theo's or Gemma's) so a pack of bikes is not one model. | `game/src/moto.py` → `3d.dat` rig 20; `altair-street` vehicles | Vera's bike is a story object. It should read as *the* 996. | 2 days. Small size change. |
| 10 | **Texture details**: tyre sidewall lettering and tread (procedural, by the tyre material and uv), drilled discs and calipers on the heroes, plates per car. Decide on the badges. | `racekit/engine.js` (shader), `cars/src/kit.py` `mkwheel` | Close-up credibility in cut-scenes and on the kerb. | 1 day. Almost no size change. |
| 11 | **Level of detail for the fleet**: a decimated `lod` part list (drop cabin, interior and underbody beyond 60 m; 16-sided wheels beyond 40 m). | `cars/src/core.py` export; `fleetDraw` | Frame time only (Rivalry and Leo draw 6–8 heroes plus traffic). Matters if the fixes above add cost. | 1 day. Adds about 30 % to each car's data. |

**Order to do it:** 1 and 5 first (quick, safe, visible). Then 2 + 3 together (the shading rework). Then 4 and 6. Then the model work: 7, 9, and 8 only if the user says yes.

**Mac 8 GB.** None of this adds meaningful memory:
- The mirror pass, cube map and HDR buffers are all under 100 MB.
- New car models add about 1 MB each to the pages that use them.
- Keep `WEBGL_provoking_vertex` set to first, because the vehicle shader uses `flat int k`.

## 6. Motion and race cameras

`MOTION=1` takes the chase, bumper, overhead and cockpit cameras with the pack moving 0.75 m between the two drawn frames (`keepup-m-*`, `leo-m-*`, `rivalry-m-*`).

- **Motion blur works well.** The road and the roadside streak while the player car and the rivals stay sharp. This part already looks cinematic.
- **The "cockpit" camera (mode 3) is a bonnet camera.** The red bonnet and wing tops fill the bottom third of the picture for the whole race. That makes the paint and reflection quality there the most-seen surface in the game. At present it shows a flat red with a smeared, low-resolution reflection. Fixes 2 and 3 (environment and clear coat) pay off most here.
- **Night overhead** (`keepup-m-overhead`, `leo-m-overhead`): almost no dark patch under any car, and no car in the road's mirror. **Day overhead** (`rivalry-m-overhead`): proper shadows.
- **The `v10` breakage shows in motion too.** In `leo-m-cockpit` the yellow car ahead has black patches across its rear diffuser.
- Nothing popped in or out between frames. Cars fade into the fog at `reachS`.

## 7. Not covered

- Elysium and Observatory car parks (`observatory/cars.js`), the Beaumont, Altair One and Siberia pages, and Bianca's Maserati on the Libra and Scorpio kerbs were not shot. The `libra-race` test page draws Ridge Gate defaults with no opponents in `?test`.
- `routes/libra` `libra-*.jpg` therefore shows only the 911.
- The courtyard was shot from the stand-alone `courtyard/The-13th-Sign-Courtyard.html` (same code and same `porsche.bin`), not inside the 49 MB Opening page.
