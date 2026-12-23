# Clipping audit: the drivable roads (race and cruise)

Sub-audit of the polish round, 23 Dec 2026. Scope: things the player's car (or bike) passes through, sinks into, or that the chase camera ends up inside, on every road page built on `racekit/`. No game file was edited.

## How it was checked

- **Geometry probe** (`docs/polish/tools/clipping/roads/geo.mjs`, all pages run by `all.sh`, summaries by `sum.mjs` / `bykind.mjs`, raw output in `tools/clipping/roads/out/*.json|txt`). A hook installed before the page runs keeps every static vertex buffer the page uploads: the racekit layout (stride 36, float kind), Keep Up's (stride 36, kind in the top byte), the `day.js` family (stride 28, kind in byte 27) and the quad-indexed city builders (gemini/scorpio/ocity). Every triangle within reach of the road is sampled every ~0.45 m and projected onto the road (`at()`): `s` along, `x` across, `z` above `height(s)`. It reports:
  - solid geometry at body height (z 0.18 to 1.35) with |x| < half(s) + 0.95, where `half = RT.halfAt(s)` is how far the car's centre may go. "clear" below = |x| − half: below 0 it is inside the band the car's centre can reach, below 0.92 it touches the body (the 911 is 0.92 m from centre to flank) when the car is on the rail;
  - geometry at chase-camera height (z 1.6 to 3.1) over the road;
  - stretches where the drawn road surface is not at `height(s)` (wheels sink or float);
  - stretches without ground just beyond the rail.
  It cannot see the meshes drawn with a model matrix (cars, people, props from GLB), and it counts transparent texels of foliage cards and invisible shadow-only geometry, so each hit was triaged and the important ones checked on screen.
- **Screenshots** (`tools/clipping/roads/shot.mjs`): the car placed at (s, x) with no traffic, shot with the race's own chase camera or a free camera. Files are in `docs/polish/shots/clipping/roads/`.
- **Code reading**: `racekit/race.js` (rail, contacts, traffic, `parkAct`, `take()` camera), `main.js` (`recover`/`putBack`), `bike.js`, each road's `world.js`/places.

Pages probed: keep-up, aries, gemini, altair-to-siberia, going-home, leo, libra (race), regents, cancer, taurus, sagittarius, virgo, scorpio, rivalry, capricorn, aquarius, pisces, observatory/road. The cruise steps on the same pages (coast-road, vineyard-road, libra-road, garage, capricorn-gate) drive the same track with the same `half` through `step0`/`raceStep`, so the same results apply.

**Clean in the probe** (nothing solid inside half + 0.5 m along the race): altair-to-siberia, gemini, aquarius, capricorn, scorpio (one kerb-height lip), and the Keep Up / Leo / Libra shared mountain, tunnel and bridge (after discounting the invisible kind-0 and light-volume geometry, see the end). Aria's car, the barriers and the walls on these roads stop the car at the rail with the flank just touching them, as intended.

---

## Findings, ranked by how often a player will hit them

### 1. Taurus: cypresses of the estate drive stand in the race road (s ≈ 2862 to 2888)

- **Page/step:** `routes/taurus/The-13th-Sign-Taurus.html#alone&m=saturday&s=taurus`, race, 140 m before the flag (finish 3002).
- **What happens:** the race road comes back to the estate and crosses the cypress avenue of the drive. Two of the drive's cypresses stand inside the race road: one at x ≈ −0.6 (s 2862–2866), one at x ≈ +1.4 (s 2874–2876), plus one at the rail (+, s 2886, clear 0.30). The racing line goes straight through the first trunk. Every Taurus run passes it.
- **Evidence:** `shots/clipping/roads/ta-gate2864.jpg` (chase cam at x 0: the trunk is in the middle of the road ahead), `ta-gate2864-side.jpg`; probe: kind 28 (tree picture) and kind 5 (trunk) at clear −4.02 / −2.88, z 0.32 to 1.29.
- **Code:** `routes/taurus/places.js:232`
  `for(let s=A.gate+40;s<-100;s+=11)for(const e of [-1,1]){const p=at(s,e*7.6);...cypress(p[0],p[1],z,...)}`. The trees are placed beside the drive (s −290 to −100, x ±7.6) with no test against the later stretch of the same track that crosses there.
- **Fix:** skip a cypress whose position lies within `half(s')+1.5` m of the race road at any s' in the crossing stretch, e.g. a `clearOfRoad(p, 2800, 2950, 1.5)` helper that projects `p` onto `at(s')`. Or end the avenue before the crossing.

### 2. Going Home, Virgo and Pisces: the Academy gate piers are inside the drivable band at the finish (s ≈ 5872 to 5884)

- **Pages/steps:** `routes/going-home/...#alone&m=friday&s=race-home` (the time trial ends at the gate, finish 5882), `routes/virgo/...#...&s=virgo` (same road and geometry), `routes/pisces/...#...&s=long-way-home` (s 5880 to 5918).
- **What happens:** the gateway between the stone piers is about ±2.8 m wide, but `roadLimit` stays 4.61 up to s 5881, then jumps to 14. A car more than 1.9 m off centre (for example cutting the last bend at full speed in a time trial, or just a little off) drives through the pier and the brick wall beside it. After the flag `parkAct` steers to `half − .56`, which is 13.4 m once past 5884, so the car is pulled sideways into the forecourt wall and lamp posts.
- **Evidence:** `gh-gateview.jpg` (the opening is far narrower than the white edge lines), `gh-gateR.jpg` (car at x 3.6 in line with the right pier); probe at s 5880: kinds 27/29/0 at clear −1.79 (|x| ≈ 2.8), z 0.24 to 1.34, both sides.
- **Code:** `routes/going-home/world.js:48`
  `const roadLimit=table([...,[2330,4.61],[5881,4.61],[5884,14],[6300,14]]);` (Virgo and Pisces use the same values through `ghLimit`).
- **Fix:** taper the limit to the opening: `[5850,4.61],[5872,1.85],[5888,1.85],[5900,14]`, with a soft funnel (the rail bounce already turns the car). Start the narrowing about 25 m before the gate so a player at the rail is guided in rather than stopped dead. Make `parkAct` target `min(half−.56, 1.6)` until s > 5890.

### 3. Pisces (the long way home): container stacks reach 2.5 m into the road on the docks (s −5920 to −4850, nine places)

- **Page/step:** `routes/pisces/The-13th-Sign-Pisces.html#alone&m=sunday&s=long-way-home`, the docks leg.
- **What happens:** wherever a row has 5 or more containers, the row reaches x ≈ −3.46 while `half` is 6.0. Driving on the left, the car goes up to 2.5 m into the containers and the chase camera ends up inside them. Hits at s −5920, −5874, −5736, −5598, −5414, −5368, −5138, −5046 and −4862 (12.2 m long each). A ninth object at −4790 spans both sides at clear −0.8 (not checked on screen).
- **Evidence:** `pi-m5730L.jpg` (the picture is made of corrugated container walls; the car shows only through a slot between them); probe: kind 21 at clear −2.54 to −2.74 and kind 5 at −1.98, z 0.2 to 1.3.
- **Code:** `routes/pisces/legs.js:169`
  `const p=K.on(s,-(roadWide(s)+12));containers(K,p,0,0,3+floor(hsh(s,5)*4),s);`
  together with `routes/going-home/landmarks.js:150` `containers()`: `u0=u+i*2.7; fbox(p,u0,u0+2.44,...)`. Each container is laid further in +u, which is towards the road for a row on the left, so the 5th to 6th container ends 12 − 2.7·n + 2.44 m from the kerb.
- **Fix:** lay the row away from the road. On the left, pass a sign: `containers(K,p,-(n*2.7),0,n,s)`, or in `containers` use `u0=u-i*2.7-2.44` when the row is on the left. Or move the origin to `-(roadWide(s)+12+n*2.7)`.

### 4. Pisces: foliage cards and an object across a narrow lane (s −6944 to −6872, −6620, −6604)

- **What happens:** on the narrow stretch (half 2.6 to 4.3), forest cards (kind 2) reach the centre line on both sides over about 70 m, and a kind-20 object spans the road at s −6620 and −6604 (clear −4.6 / −5.5, z 0.23 to 1.32).
- **Evidence:** probe only (`out/pisces.txt`). `pi-m6900.jpg` was taken but is inconclusive at night; check it at the step's own time.
- **Fix:** as in systemic cause B: test the card's extent, not its centre, against `half(s)+1`.

### 5. Going Home / Virgo / Pisces: fern cards at the verge poke into the road (several places, s 3100 to 5300)

- **What happens:** the verge ferns are drawn as crossed cards, placed at `x = W+.95+rnd()**1.6*6`, with a random angle and a half-width of up to `h*1.05` ≈ 1.84 m. A card set at an angle near the verge reaches up to about 0.9 m inside the drawn edge. The probe found card texels inside the band at s 3430 (−1.85), 4120 (−2.10), 4310 (−1.68), 4358 (+, −0.92), 5156 (+, −2.13), 3498, 4026 and others.
- **Evidence:** probe (`bykind.mjs out/going-home.json`). The rail screenshots at 4120 and 5156 (`gh-fern4120L-top.jpg`, `gh-fern5156R-top.jpg`) show ferns close behind the rail but no card through the car. The hits are probably mostly transparent corners of the cards. Low confidence; worth one look in the game.
- **Code:** `routes/going-home/landmarks.js:406` (`const x=W+.95+rnd()**1.6*6 ... if(nearRoad(p[0],p[1])[0]<W+.6)continue; ... w=h*1.05`): it tests only the card's centre.
- **Fix:** skip a card if `x − w < half(s) + 1.0`, or turn verge cards to lie along the road.

### 6. Pisces (s −1968 to 560) and Taurus: posts at the rail pass through the car's flank

- **Pisces:** the white delineator posts every 12 m stand at half + 0.25 (kind 7 reflector at z 0.86 to 0.95). On the rail the car's flank (half + 0.92) goes 0.67 m through every post: about 210 posts over 2.5 km of coast road. See `pi-m1000L.jpg`: the post is under the car's left flank.
- **Taurus:** kind-5 posts (gate and mailbox posts) at half + 0.38 to 0.42, z 0.35 to 1.09, at s 588, 950, 966, 1988, 2028, 2584, plus many kind-5/28 at half + 0.47 to 0.62 on the left from 1930 to 2730 (vine-row end posts).
- **Fix:** move the posts out to at least half + 1.0 (rail posts are at half + 0.95 on the clean roads), or lower `half` there by 0.7.

### 7. Aries: after the finish the car sinks 15 cm into the pier round (s 4032 to 4192)

- **Page/step:** `routes/aries/...#alone&m=friday&s=aries`. In story mode both cars roll on to `stop` 4140 and turn into the freight shed, every time.
- **What happens:** the causeway and the round at the pier end are drawn at an absolute z of +0.15, while `height(s)` is 0 there. The wheels are buried 14 to 15 cm for the whole roll-out and the turn while the result plays.
- **Evidence:** probe "road surface vs height(s)": s 4032 to 4192, offset +0.14 to +0.15.
- **Code:** `routes/aries/landmarks.js:700` `const P=(t,r,z=.15)=>...`, and `:708` `ground(...[at(s+3,7,.15),...])`. `routes/aries/world.js:26` `function height(s){return 6*(1-sm(20,325,s))}`.
- **Fix:** add `+.15*sm(4020,4030,s)` to `height(s)` (the car then rides up the 15 cm step where the deck starts), or draw the round at z 0.

### 8. Going Home / Virgo / Pisces tunnels: the walkway kerb overlaps the body by 13 cm (s 2476 to 2766, 2848 to 3050)

- **What happens:** the raised walkway inside both tunnels (kinds 5/8, z 0.19 to 0.68) is at half + 0.79. A car on the rail has its sill and wheel arch 0.13 m inside the kerb. It happens to anyone who scrapes the tunnel wall, which the narrow tunnels make likely.
- **Fix:** move the kerb face to half + 0.95, or drop `roadLimit` by 0.15 inside the tunnels.

### 9. Libra (the turn off to Beaumont Street) and Leo: objects inside the narrowing band (not checked on screen)

- Libra s 4726 to 4768, left: kind-0 geometry at clear −0.86 to −2.44 (z 0.2 to 1.3) while `half` tapers 5.4 → 1.85 (`routes/libra/route.js:63`). This is probably the corner's kerb wall or railing, met where the band has not yet narrowed. Check it with `shot.mjs` at `s:4750,x:'L'`. The fix is the same as in item 2: start the taper earlier or follow the drawn corner.
- Leo s 3704 to 3716, right: kind 0 at clear −1.11. Leo's road (`kworld.js`) differs from Keep Up's there.

### 10. Smaller hits (probe only)

- Sagittarius s 6620 to 6656, right: kind 1 (raised road-kind surface, probably a driveway apron) at clear −0.10 and kind 5 at +0.40. At the finish (s 9436 to 9460) gantry or barrier posts are at half + 0.19 on both sides (z 0.69 to 1.33), and the road there is drawn 0.27 m below to 0.23 m above `height(s)`, so the car bobs through the flag area.
- Observatory road s 1954 to 1956 (after the finish, on the way to the bay at G+7 to G+19): kind 16 within ±0.3 m of the centre (clear −2.6, half 2.75). Past 1974 there is no ground beyond the edge (the lot). Tripp's car is solid in code (`observatory/road/world.js:336`): good.
- Scorpio s 146 to 150, right: a kerb-height lip (z 0.18) at clear −0.43, and no ground beside the kerb at s 152 to 162 and 4198 to 4208 on both sides.
- Capricorn start grid s −14, right: kind 16 at half + 0.30. Leaves (kind 28) at z 2.3 to 2.5 over the left/right edge at s 1956 and 2194: the chase camera passes through them on the rail.
- Aries start (s −12 to 4, half 9.2): kerb objects at half + 0.57. The car starts at x 8.25, so only a hard left-to-right swerve on the grid reaches them.

---

## Systemic causes and fixes

**A. The chase camera has no collision.** `racekit/race.js` `take()`: `pos=at(s-behind, x-1.28*h-3.5*extra-.93*d, heightCam)`. The camera's lateral offset grows with yaw and with the bend ahead (`d`) and is never limited. On the rail beside a wall, containers (item 3), a cut or foliage, the camera is inside geometry (`pi-m5730L.jpg`). Fix: clamp the camera's x to `±(RT.halfAt(s-behind)+0.6)`. Where something solid is closer, shorten `behind` and lift the camera; a cheap version keeps a per-road "wall at x" table, as `RT.tunnels` already does for cam 2.

**B. Scenery is placed against the drawn road (`roadWide`, `kerb`, a fixed offset), never against the physics band, and cards and rows are tested only at their centre or origin.** Containers (3), verge fern cards (5), delineator and vine posts (6), tunnel kerbs (8) and the drive cypresses (1) are all this one mistake. Fix: one shared rule for every road: anything solid needs `|x| − extent ≥ half(s) + 1.0` (car half-width 0.92 plus a hand). Test the extent, not the centre. Add `geo.mjs` (or a cheaper build-time version over the builders' `q`/`fbox` calls) as a check before packing; it runs on any page in a minute.

**C. `half` keeps its full width through openings.** At gates and turns (items 2 and 9) `half` should follow the opening, tapered 20 to 30 m ahead, as Altair already does for its parking bays (`roadHalf` uses `kerb(s)-1.29`). Every place where `half` jumps (`[5881,4.61],[5884,14]`) is a candidate.

**D. Where a road's track passes the same ground twice** (Taurus' race over its own drive; Pisces' legs; the Keep Up / Leo / Libra shared roads), scenery built for one stretch is not tested against the other. Fix: the placement test in B must project onto the whole track (nearest point over all s), not only the s it was built for.

**E. Hand-offs and resets that snap the car.** These were read in the code, not filmed.
- `putBack()` (`racekit/main.js:116`) puts the car at x = 0 (or the traffic lane) at the same s without looking for opponents there. If one is alongside, `touchPlayer` shoves them apart in the first frame. It should also look at `r.o`.
- The bike's crash restart (`racekit/bike.js:66`) snaps x to `±(rail−1)` with v = 0 mid-race.
- After the flag, `parkAct` (`race.js:285`) steers to `half − .56`, which puts the flank at half + 0.36. On roads with posts or kerbs at half + 0.4 to 0.9 (6, 8) the parked car stands in them, and where `half` jumps (2) it swerves.

**F. Not verified.** I did not film the rider-to-bike fit, the bike's lean against the ground (drawn lean up to 0.95 rad; crash pose 1.36 rad) or opponents and traffic interpenetrating in motion. The contact code in `race.js` keeps cars apart by `reach()`. The parked-car probe (`tools/clipping/roads/parked.mjs` / `parked-all.sh`: every PARKED/HOME_CARS/PARK_HERE/props/CARS list against `half(s)`) is written but was not run, for lack of time. Code reading: parked cars are drawn only (not solid) except Tripp's. Keep Up's city kerb cars (`routes/keep-up/city.js:765-771`) stand at x ±8.06 from s 6706, where half is about 5.9, so clear is 2.16. That is enough, and the junction where half widens by 2.75 (s 8884 to 8918) is kept free of them.

## Probe hits that are not clipping (checked on screen)

- Regents and Rivalry, kind 1 at the centre of the road with z up to 3 m (dozens of places): nothing is visible (`rg-k1-742-low.jpg`, `rg-k1-856.jpg`). This is shadow-only or duplicate geometry.
- Cancer, kind 4 (flora) across the road at s 1896 to 2142: nothing is visible (`cn-k4-1990.jpg`).
- Keep Up / Libra bridge (s 5212 to 5562) and tunnel lay-by (3874 to 3886), kind 0 at the centre: nothing is visible (`ku-k0-5212.jpg`). Keep Up's kinds of 100 and above are additive light volumes.

## Files

- Report: `docs/polish/audit-clipping-parts/roads.md`
- Tools: `docs/polish/tools/clipping/roads/{geo.mjs,all.sh,sum.mjs,bykind.mjs,shot.mjs,inspect.mjs,parked.mjs,parked-all.sh}`; raw results in `docs/polish/tools/clipping/roads/out/`
- Screenshots: `docs/polish/shots/clipping/roads/` (gh-*, rg-*, cn-*, ta-*, ku-*, pi-*)
