# Art audit: Sunday and Monday (audit wave, 23 Dec 2026)

Scope: `opening` Sunday/Monday steps, `routes/aquarius` (drive to Naomi's garage, garage + yard, bike race, ride down to Ellery Cove), `routes/rivalry`, `routes/capricorn`, `elysium`, `observatory/road` (Pisces road), `observatory`, `routes/pisces` (the Long Way Home). Friday comparison: `routes/keep-up`.

Screenshots: `docs/polish/shots/sunday/` (1280x720, GPU headless Chrome). Contact sheets in `docs/polish/shots/sunday/sheets/` (aq1–aq4, cap1–2, riv1–2, pisroad, pis1–2, ely/ely2, obs, op2, sunwake, fri). Shooter: `docs/polish/tools/sunday/shoot.mjs` (jobs `*.json` beside it). `rcam` and `tour` take over the racekit camera with road coordinates (`at(s,x,z)`) and pin the kit's metre (`drawEnvironment` s), so chunk culling matches that place. Note: `#alone&s=<step>` on the same file only changes the hash, so the shooter loads `about:blank` between jobs.

Overall: the Sunday **walked school** (sun-wake, damage-control, sun-car-park, the gates, Room 12) holds Friday/Saturday quality. Elysium is acceptable. The **Rivalry** (Saturday's Regents kit) is acceptable. The drop the user sees is in **Aquarius (docks, garage, yard)**, **Capricorn (hills, Conrad's garages, gatehouse, the city at the bottom)**, the **Pisces road and the observatory summit**, and the **coast legs of the Long Way Home**. In order of how often you see them and how bad they look:

---

## Ranked findings

### 1. Aquarius drive-in: "the street by the docks" is a prairie with white boxes. Critical
- **Page/step:** `routes/aquarius`, `garage` (first 700 m, the first thing on screen Sunday afternoon after the school).
- **Shots:** `aq-garage-00-start.jpg`…`03-drive-w2.jpg`, `aq-garage-10-street.jpg`, `11-docks-east.jpg`, `12-docks-west.jpg`, `13-docks-high.jpg`, `41-garage-from-hill.jpg`, `aq-race-01.jpg`.
- **What's on screen:** a two-lane country road through golden grass. Plain white or pale-grey gable boxes ("sheds") stand on the grass with no lots, kerbs, fences, signs, windows or vehicles. Two thin orange cranes and a few containers are ~250 m away across open grass, beside a flat blue water plane. There is no quay street, no port and no Bay Area dock feel. The "PIER NINE · MARINE & MACHINE" board stands alone in a field.
- **Cause (code):** `routes/aquarius/mountain.js` `industry()`: `shed()` is a single `K.box` in `SHED` near-white colours on material 13, with only 4 m blue door rectangles. The docks group sits at `DOCKX = at(-460)[0]+235` (`land.js`), so the quay, 70 container stacks and 2 cranes are 235 m+ east of the road, with grass between (`hill()` only lowers the land toward `DOCKZ`). The ground shader puts the same grass on everything: the sheds have no paved lots (`FLATS` only levels the garage yard). The air table `AIRS` (`land.js`) has almost no haze at the docks (.0006/m), and noon light makes everything flat and high-key.
- **What Friday/Sunday-night already has:** the Pisces docks leg (`routes/pisces/legs.js`, lines ~145–175) **transplants Kessler Street** (`../going-home/landmarks.js street()`, `../kessler-street.js`). It has brick warehouses with lit windows, container yards right at the road with fences, cranes over them, a quay and water (`pis-tour06…08`). Keep Up's city (`routes/keep-up/city.js`) has storefronts, signs and parked cars (`fri-keepup-tour07…09`).
- **Fix:** replace `industry()` with the Pisces/Kessler docks kit by day. Add `../going-home/landmarks`, `../kessler-street` and `containers()`/`fence()`/crane builders from `pisces/legs.js` to `routes/aquarius/files.txt`, and lay them along -700…0 with `transplant()` as Pisces does. Bring the quay to 40–60 m from the road (move `DOCKX` to about `+60`) so the cranes stand over the street. Pave the lots: add `flatRect` areas plus an asphalt/concrete ground material for x beyond ±7 m on -700…0, chain-link fences, bollards and parked trucks. Use real brick or corrugated-and-rust warehouses, not white boxes. Use the Bay Area palette: rust-red cranes (Oakland's are white/red, so "Port of Oakland" giraffe cranes), weathered teal and red containers, a grey-green marine layer over the water. Raise `AIRS` haze at metre <0 (about .0018/m, a pale grey-blue) to give fog off the bay.

### 2. Naomi's garage: an empty aircraft hangar in a field. Critical (the user named it)
See the dedicated section below. Shots: `aq-garage-20…33`, `aq-race-00-start.jpg`.

### 3. Capricorn's hills: cauliflower oaks, dull olive grass, flat light. High
- **Page/step:** `routes/capricorn`, `capricorn-gate` (3.8 km of hills plus the lane), `capricorn` race, `capricorn-after` descent.
- **Shots:** `cap-gate-tour00…14`, `cap-gate-20-forecourt-approach.jpg`, `23-forecourt-high.jpg`.
- **What's on screen:** the oaks are lumpy blobs. Close up they split into two flat halves of different tone (`tour01`, `tour13`): two crossed cards with their normals tilted differently. Every hill is the same muddy olive-brown smear. There are no golden-grass highlights, no fence lines and no cows or ranch details. The bent red trunks look like plastic. 5–6 PM reads grey-violet, not golden hour.
- **Cause:** `routes/capricorn/land.js` copies Taurus's flora (comment, line 3): `card()` (line 53) is two crossed quads with normal `[-sin,cos,.25]`. Oaks are `oakArt` clumps on cards plus `bough` quads. The ground texture and tint are Sagittarius's (`media/` is "a copy of Sagittarius's pictures").
- **Better elsewhere:** `routes/rivalry/land.js` / `routes/regents/land.js` `broadleaf()` and `redwood()`/`bole()` build real limbs and lobed trunks with spray clusters (`riv-terms-tour02`, `tour06`), and Rivalry's grass reads as gold.
- **Fix:** port `broadleaf()` (oak variant: low, wide, dark, `kind` 2 with a darker tint) and `bole()` from `rivalry/land.js` into capricorn's `files.txt`. Use cards only beyond about 150 m, and give both card planes one shared up-facing normal so the halves match. Re-tint the ground to Rivalry's gold (`country()` palette). Lower the sun and warm `day.js` `dayNight` for 5–6 PM (amber key, long shadows). Add post-and-wire ranch fence on the hills leg (the README says the fence is only on the last 1.4 km).

### 4. Conrad's thirteen garages and the gatehouse: two boxes on a car park in a field. High (probably "the garages" the user means when talking about the interior)
- **Page/step:** `routes/capricorn`, `capricorn-gate` (the barrier, the form).
- **Shots:** `cap-gate-21-garages.jpg`, `22-gatehouse.jpg`, `23-forecourt-high.jpg`.
- **What's on screen:** a long, low, flat orange-brick strip with 12 black door voids and one white tile box (13). There are no gutters, no lamps over the doors, no apron detail or plants, and no sign of the estate's wealth. The gatehouse is a plain ochre block-work shed. A dark oval blob shadow floats on the tarmac in front of it with nothing casting it (`22-gatehouse`). The whole forecourt sits on bare hillside with a few oaks. It does not read as the gate of a rich man's private mountain road.
- **Cause:** `routes/capricorn/places.js` lines ~40–100. The doors are `box` slabs in one dark green-grey (`[.30,.36,.34]`) with ribs, and they read black. The brick `BR=[.82,.50,.40]` on material 20 is saturated orange, with no mortar contrast at distance. There is no roof overhang shadow. The blob is a parked car shadow, or `CLEAR` pushing a car (check `people.js` blob shadows against `BAYS.slr`).
- **Fix:** make it an estate *carriage house*. Use stone (the piers' colour `[.88,.82,.72]`), slate roof with dormers and a cupola/clock, 13 painted timber carriage doors (cream or racing green) with glazing and coach lamps between them. Add a cobbled apron and clipped hedges, and make the gatehouse match: stone, slate, porch lamp, enamel board. Add an avenue of cypress or valley oaks up the lane. Find the blob owner and hide it when the car is not there.

### 5. The city at the end of Capricorn: cardboard houses. High
- **Page/step:** `routes/capricorn`, `capricorn-after` (the hand-over at 6300 m, looking at "the city's first street").
- **Shot:** `cap-gate-tour15-m6880.jpg`.
- **What's on screen:** flat-shaded pastel boxes with red hip roofs, dark square holes for windows, a grey sidewalk strip and identical lamp posts. This is the city the user said "looks really good", and the end of Sunday's drive shows it as untextured blocks.
- **Fix:** at the hand-over, stream the actual Friday city (`routes/keep-up/city.js` or `../going-home/landmarks.js`) in its evening lighting. If it is too heavy, keep the boxes beyond 300 m only, behind haze, and put real facades (Keep Up's storefront rows) on the first street.

### 6. Pisces road (behind Marina to the observatory): black screen through the woods. High
- **Page/step:** `observatory/road`, `observatory-road`.
- **Shots:** `pisroad-03.jpg`, `pisroad-tour01…06` (m375–m1824), `tour07-m2114`.
- **What's on screen:** from the end of Elysium's street to the gate, the picture is near-black, with only the road lines in the headlamps. The trees are flat silhouettes, and there are no guide posts, rails, reflectors, mailboxes or house lights. At the top (`tour07`) the summit is a flat grey slab and the "city under the fog" is a flat carpet of dots below a hard edge. It disappears into fog as designed, but the design leaves nothing to see.
- **Cause:** `observatory/road/world.js`: woods are cards (README "What is rough"), `AIR()` fog colour is about `[.06,.07,.09]` (near black), and `fogAt()` thickens it to 120 m. The sky city is a dot texture.
- **Fix:** light the fog. Raise the fog colour toward a moonlit/sodium grey-blue (`[.16,.17,.21]`) so trunks stand out in silhouette *against* it, the way Keep Up's redwoods stand dark against a blue night (`fri-keepup-tour00…03`). Use the Rivalry/Keep Up `bole()` redwoods near the road (trunks catch headlamps), add white guide posts with reflectors every 25 m, a few lit cabins on the lower legs, and a moon. At the top, add the drum/dome against the sky as a target from the last hairpin.

### 7. The observatory summit: a floating dark slab, a city painted on a cone, a small plain dome. High
- **Page/step:** `observatory`, `observatory` and `essay`.
- **Shots:** `obs-observatory-00…05.jpg`, `obs-essay-00…05.jpg`.
- **What's on screen:** the summit is a flat dark plane that ends in a hard straight edge over black. The city below is a tilted disc of straight orange "stick" streets with a black ellipse (the bay) in it, the same painted pattern in every direction, and it reads as a texture. The dome is a small white hemisphere on a drum with a red square window. There are no trees, rock or a mountain falling away. Northern California observatories (Lick on Mount Hamilton, Chabot in the Oakland hills) sit among oaks and pines, with a big domed main building, a stone or stucco hall and a winding road.
- **Cause:** `observatory/place.js` "the ground: the summit… everywhere else falling away into the dark" is a few quads. `observatory/sky.js` `paintLand()` draws the city as 420 straight random strokes (`for(let st=0;st<420;st++)…dir=r()*PI`) and 5200 dots on a panorama, so it has no grid, no freeways and no bridge.
- **Fix:** build a real summit. Use a terrain ring falling away 200–400 m with rock outcrops and black oak/grey pine silhouettes (Rivalry's `broadleaf` dark), a stone retaining wall, and a Lick-style main building (a stucco/stone hall with a larger dome at one end and the small dome at the other). Repaint `paintLand()` as a city grid: a regular street grid in two orientations, freeway ribbons with moving red/white streaks, the Ascension Bridge's lamp catenary across the dark bay, and the downtown cluster brighter. Soften the summit edge into fog (`shade.js` fog floor) so there is no hard black cut.

### 8. Long Way Home, coast legs: black clay ground, a flat cliff wall. Medium
- **Page/step:** `routes/pisces`, `long-way-home`, legs 1 (mountain) and 4 (coast).
- **Shots:** `pis-tour00…05` (Conrad's road down, brown untextured slopes), `pis-tour12…15` (coast: a black-brown slab ground, `tour15-m45` a huge flat grey vertical wall).
- **What's on screen:** the ground beside the road is a dark, uniform brown with no grass texture. The headland at the tunnel join is a single flat plane, which looks paper-thin. Compare the Going Home legs on the same page (`pis-tour16…23`): the bridge, Blackwood Tunnel and redwoods all look good.
- **Fix:** give leg 1 and leg 4 Capricorn's ground material (once fixed per item 3) and coastal scrub (coyote brush, cypress clumps). Replace the flat wall at the tunnel mouth with Keep Up's rock-face portal (`keep-up/tunnels.js`, `fri-keepup-tour04`: rock texture and a portal with a stone surround).

### 9. Rivalry and Monday: the school front is in an open meadow, not the redwoods. Medium (continuity with the user's ask)
- **Page/step:** `routes/rivalry` `rivalry-after` (the Front Gates), `routes/capricorn` `capricorn-gate` start, end of `routes/pisces`.
- **Shots:** `riv-after-00.jpg`, `riv-terms-tour11-m4714.jpg`, `cap-gate-00.jpg`, `pis-tour23-m5669.jpg`.
- **What's on screen:** the avenue up to Main runs through open mown grass with gold maples, under a bare golden hill. In Pisces it is a lone brick block on a green lawn. The bay road just outside is deep redwood (`riv-terms-tour06…10`), so the school sits in a clearing with nothing tall round it. The user wants it "stuck up in the redwoods".
- **Cause:** `routes/rivalry/places.js` `academy()` / `../keep-up/academy.js` and `routes/capricorn/gates.js` plant maples on the avenue. `rivalry/land.js` thins the woods to 0 near the school. The hill behind is bare.
- **Fix:** keep the gold maples on the avenue, but put a solid wall of redwoods (`redwood()` with `bole()`) 25–40 m behind the rail fences on both sides and behind Main. Cover the bare hill behind with redwood/Douglas fir. One shared "academy surround" planting list (for the map/school agents) should be used by `rivalry`, `capricorn/gates.js`, `pisces` (`going-home/school.js`) and `regents`.

### 10. Mixed tree species within one view. Medium
- **Shots:** `riv-terms-tour04…10`, `aq-garage-42-ridge.jpg`, `43-lonepine.jpg`.
- **What's on screen:** redwoods (good), generic blue-green Christmas-tree firs, and bright yellow maples side by side on the bay road and the mountain. The firs are card trees with a uniform cone silhouette, and the yellow maples look out of place in a redwood understory.
- **Fix:** in redwood zones, use redwood, Douglas fir (dark, irregular, with drooping branch tips), tanoak/bay laurel (dark green broadleaf) and sword fern. Keep gold/yellow broadleaf (bigleaf maple) to creek edges only. Use coast live oak and grey pine on dry slopes. That is the NorCal mix.

### 11. Aquarius summit and descent: floating stone wall, white gravel pads. Medium
- **Shots:** `aq-after-00-start.jpg`, `aq-garage-44-vista.jpg`, `45-summit.jpg`, `riv-terms-tour05-m2136.jpg`.
- **What's on screen:** the lay-by gravel is a flat, overbright white quad. A short dry-stone wall segment stands on its own beside the road. At Vista Point the camera's look at the bay shows a bare yellow hillside. The far-side hills are pale green with a smeared, low-resolution texture.
- **Cause:** `mountain.js` `heights()` gravel quads in `[.70,.66,.58]` on material 21, overexposed. `land.js` `WALLS`.
- **Fix:** darken the gravel to `[.48,.45,.40]` and blend its edges into the verge. Taper the wall ends into the ground. Check `A.view`: the camera turn (`the-view` cue) should face the bay (x > 0 side?), but the shot shows hillside.

### 12. Grass showing through the garage yard concrete. Medium (solidity)
- **Shot:** `aq-race-00-start.jpg` (lower left: a yellow grass patch inside the concrete yard).
- **Cause:** the yard slabs in `garage.js` are drawn at `wp(s,x,.012)` (road-relative), but `flatRect` levels the ground at `height(mid)-.02`. On the slope at the yard's ends the terrain rises above the slabs.
- **Fix:** sample `ground()` under each slab and lift the slab to it (or push `flatRect`'s z down 0.3 m inside the rect). Skirt the slab edges.

### 13. Elysium: grey and cold, not the warm ethereal party. Low–medium
- **Shots:** `ely-elysium-00…05` (street), `ely-elysium-cake-*`, `ely-elysium-stairs-*`.
- **What's on screen:** the interior is all one grey: curtain walls, floor, bar and stairs. The pool is the only colour. The cake is a glowing cylinder. Outside, the club front is a plain white fin wall. Composition and lighting are acceptable, but it is far below Friday's Altair/club glow.
- **Fix:** warm the downlights (2700 K), add coloured uplights on the curtain folds (deep blue to gold), brass trim on the bar and the stair edges, flowers or balloons for a birthday, a proper tiered cake with candles. Outside, add a lit canopy, a red rope and valet, and warm the townhouse windows across the road.

### 14. Room 12 (late-for-class): a brown slab hides the lower half of the picture. Medium (hand to the clipping agent)
- **Shot:** `op-late-for-class-00.jpg`, `01.jpg`.
- **What's on screen:** the camera sits behind or inside a large wooden object (a desk side or cupboard). The bottom 45 % of the frame is a flat brown plane.
- **Fix:** add a camera collision or near-plane check against `opening/monday.js` Room 12 furniture, or move the start camera.

Fine on Sunday (no action from this audit): `op-sun-wake-*` (207 by morning), `op-damage-control-*` (cloister bench), `op-sun-car-park-*` (quad by day), `op-gates-*` (Lodge Gate, Briggs, the two cars), the Crab Pot at Ellery Cove (`riv-terms-00…02`), the Going Home legs of Pisces.

---

## Naomi's garage (routes/aquarius/garage.js, mountain.js, people.js)

**Shots:** `aq-garage-20-garage-approach.jpg`, `21-garage-front.jpg`, `22-yard-high.jpg`, `23-yard-cones.jpg`, `30-inside-a.jpg`, `31-inside-b.jpg`, `32-inside-to-door.jpg`, `33-bench.jpg`, `aq-race-00-start.jpg`, `aq-race-01.jpg`.

### What exactly is wrong
1. **Where it sits:** on a two-lane country road among grass and white sheds, with the docks 250 m away across a field (finding 1). The code says two different things: README "Naomi's garage by the docks", `garage.js` line 1 "A working shop **in the hills**". So it is neither dockside nor in the hills.
2. **Scale:** `GA` makes it **36 m long, 20 m deep, 8.6 m to the eaves** (`GA.s:[-80,-44]`, `x:[-16,-36]`, `H:8.6`). That is about 720 m², a distribution warehouse or hangar. In `30-inside-a`/`31-inside-b` the people are tiny, twelve bikes are dots along the walls, and the roll-up door (5.2 x 4.4 m) is a small square in a huge pale wall. A one-woman bike-tuning shop is about 12–15 m by 10–12 m with a 4.5–5 m eave.
3. **What it looks like outside:** a pale corrugated box with a thin dark band and a small "AKIYAMA MOTO" board, on a very large empty concrete apron (`21-garage-front`). The low sun gives no shadow under the eaves. The yard (`22`, `23`) is a vast empty concrete field with a dozen cones and one plank fence on one side. It reads as an industrial lot, not a scene.
4. **Inside:** this is the main failure. There are flat pale-beige upper walls (`UPPER=[.86,.84,.80]`) over grey block, an even bright light everywhere (twin tubes plus a band of daylight windows, materials 22/27 with no darkness or shadow), and a polished grey floor with almost no stains visible at this scale. The bench and pegboard are a thin strip at one end (`33-bench`: a pegboard 4.5 m wide reads as a long strip, the tools as coloured sticks). Crates are plain tan boxes (`30-inside-a` foreground). The lift is a giant blue frame seen from below (`32`). The posters are postage stamps on a 9 m wall. Nothing hangs from the ceiling and nothing is stacked. There is no clutter, no colour and no personality: nothing says *Naomi*.
5. **Bikes:** all twelve machines plus the V-Rods are "the kit's one superbike mesh in different paints" (README "Still rough"). A tuning garage with a dozen identical sport bikes in a row reads as a showroom.
6. **Code-built:** the README says "no prop on disk fitted". Everything is `K.box`/`K.post`.

### What a convincing one needs
- **Place:** a **converted brick dock warehouse on the quay street**, the same street kit as Kessler Street / the Pisces docks leg (finding 1): rust-streaked brick or corrugated steel over a brick plinth, painted ghost sign of an old marine firm ("PIER NINE MARINE & MACHINE" belongs on the building, not a board in a field), cranes and container stacks directly behind across the yard fence, water at the end of the yard, gulls (aquarius has `drawGulls`). The cone yard becomes a fenced container yard: chain-link with slats, containers as the yard walls, a forklift, pallets, drums, puddles with oil sheen.
- **Size:** shrink `GA` to about **16 x 12 m, H 5.0**, with two roll-up doors (one open for the lift bay, one shut with a dirty foot). Or keep the footprint and split it: a workshop bay (the lift, the bench), a parts mezzanine on a steel stair, an office box with a window and blinds, and the back store behind a wall. Every space should feel *full*.
- **Roll-up doors:** keep the ribbed slats, but give the door frame yellow-and-black hazard tape, add a dented bollard, and paint the shop name above it big.
- **Lift:** a two-post lift at the right scale, the 911 on it, an oil drain caddy under it, and a creeper on the floor.
- **Workbench and tool walls:** a full long bench with pegboard *above it at eye level*, filled with outlined tools, a vice, a parts washer, a bench grinder, coffee cans of bolts, rags, a radio or cassette deck (the tape matters to the story), a work lamp, and rolling red tool chests with stickers.
- **Posters, neon:** two or three race posters (Suzuka 8 Hours, Isle of Man, Laguna Seca: the Monterey track is NorCal), a pin-up-free calendar, a neon "OPEN" or a brand-ish neon tube in the window, sticker-covered fridge, whiteboard with job list.
- **Floor:** dark stained concrete with clear oil stains under every bike and the lift, drain grate, rubber mats at the bench, a painted yellow line at the door (the socks line already exists).
- **Parts and bikes:** tyre racks stacked high, exhausts hung on a wall rail, fairings on a shelf, engine on a stand, a bike half-stripped on a bike table, a covered bike under a dust sheet, varied silhouettes (a cafe racer, a dirt bike, a classic, a sport bike) rather than twelve copies.
- **Lighting:** fewer, hotter pools. Hanging shop lights over the lift and bench, daylight spilling in from the roll-up door with dust in the beam, darker corners. Use Friday's ethereal warm haze: the Keep Up start lighting with warm windows and soft haze, scaled to day.
- **Sourced assets** (house preference, `art/CREDITS.md`, `props/CREDITS.md`): Poly Haven CC0 has workshop props that would slot into the existing `props/src` pipeline (`p1_process.py`/`p2_pack.py`): a metal tool chest, workbench, wooden crates, barrels/oil drums, jerrycans, tyres, a fire extinguisher, metal shelving, concrete/corrugated-iron/brick textures. Ask the assets agent to check exact names. Bikes: a second and third motorcycle mesh (classic, dirt) from a licensed pack would fix item 5.

Files to change: `routes/aquarius/garage.js` (GA dimensions, interior dressing), `mountain.js` (`industry()` replaced by the docks street), `land.js` (`DOCKX`, `AIRS`, `FLATS`), `people.js` (bike variety, where people stand), `build.js` `shopArt()` (bigger sign, ghost sign, more posters), `files.txt` (add the Kessler/Pisces docks builders).

---

## Why Sunday is worse

1. **Daylight on code-built geometry.** Friday is night: wet reflective roads, warm lit windows, neon and fog hide that buildings are boxes (`fri-keepup-tour07…09`). Sunday afternoon (Aquarius 12:00–3:20, Capricorn 5–6 PM) shows flat-coloured boxes (sheds, garage, gatehouse, garages, the Capricorn city) in plain noon light with low haze. Without textures, AO or set-dressing, they look like greybox.
2. **Sunday pages were built on older kits and did not inherit Friday's set pieces.** Capricorn uses Taurus/Sagittarius flora and ground (cross-card cauliflower oaks, olive smear grass). Aquarius builds its own docks from boxes instead of the Kessler Street/docks kit that Friday (Gemini, Going Home) and even Sunday night (Pisces) already share. The observatory summit and city are a few quads and a painted panorama. Friday's pages have dense, hand-dressed streets (`keep-up/city.js`, `going-home/landmarks.js`).
3. **Density and scale.** Sunday places are large and empty (a 720 m² garage, a 180 m yard, a 4 km hill road of identical oaks, the summit). Friday's places are tight and crowded with props, signs and cars at the kerb.
4. **The night legs went too dark** (Pisces road, observatory, Long Way Home coast). Friday's night is blue and readable (moon, skyline, lit tunnels). Sunday's fog is near-black, so the screen goes black.
5. **Continuity art not shared.** The school surround (meadow versus redwoods), tree species and the city's look differ page by page because each page has its own copy of `land.js`/`academy()`. Shared files (`../rivalry/land.js` `redwood`/`broadleaf`, `../kessler-street.js`, `keep-up/city.js`) exist and should be listed in each Sunday page's `files.txt` instead of local copies.

Priority for the build wave: (1) Aquarius docks street plus garage rebuild, (2) Capricorn flora/ground port plus Conrad's carriage house, (3) observatory summit and the Pisces road's fog colour, (4) the redwood surround of the school front shared across pages, (5) the Capricorn city hand-over and the Pisces coast ground.
