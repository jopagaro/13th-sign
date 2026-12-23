# Render audit: why things disappear and look less solid (23 Dec 2026)

Wave: AUDIT. Nothing in the game was changed. Scripts are in `docs/polish/tools/render/`, pictures in `docs/polish/shots/render/` (git-ignored).

## The short version

1. **The race pages are drawn at a quarter of the on-foot pages' pixels.** Every racekit page (all 18 road pages) draws its 3D picture into a fixed 1280x720 canvas and stretches it to the window. The on-foot pages (school, Altair, Siberia, Beaumont, Elysium, Observatory) draw at the screen's own pixel density, up to 4.2 MP. In the Mac app (a 1280x720-point window, 2560x1440 pixels on a Retina screen), every road is upscaled 2x per axis: soft edges, smeary foliage, thin poles that break up. This is the biggest single reason the roads look "less solid" next to the school. If frames come late, racekit also drops to 960 or 640 wide and **never goes back up**. Measured: at 2560x1440 Keep Up holds 60 fps (p50 16 ms) and Cancer mostly does (p90 16 to 33 ms) with three pages on the machine at once. Picture: `res-ku-s2200.jpg`.
2. **Every tree is an alpha-tested card with no alpha-to-coverage.** The MSAA buffer is already there (racekit POST 4x, courtyard 4x), but `discard` makes leaf edges hard and pixel-stepped, and they crawl and flicker as the camera moves. That is the "polygonal trees" look and most of the "flicker in and out". The mips do not thin the leaves; they fill the gaps, so far crowns turn into solid blobs (measured below). Fix: alpha-to-coverage in the colour pass. It is almost free. Picture: `ku1440-s2200-crop.jpg`.
3. **Real pop-in is rare, and one case is big.** I swept Keep Up, Cancer, Capricorn and Taurus metre by metre and rendered each sample with culling switched off. Distance culling of scenery is close to lossless: 0.0 to 0.1 % of pixels change, the day pages' distant trees come in as 3 to 5 px specks, and the city is hidden behind buildings and fog. The visible pop is **Keep Up at s = 250**: the whole mountain range on the horizon appears in one frame (`pass.js:162`, `from:250`). That is 3.4 % of the frame, at fog 0.27, on the first race of the game. Leo and Libra reuse that file. Picture: `kufrom-d250.jpg`.
4. **Cars and drivers pop.** Every other vehicle is cut at 290 m ahead along the road (`engine.js:296`), whatever the fog says. On the clear day roads the haze at 290 m is 4 %, so rivals and traffic appear and vanish at full contrast on the coast straights. Cabins vanish at 75 m and drivers at 130 m.
5. **Nothing touches the ground on the night roads.** The night kits (Keep Up and its family, Aries, Gemini, Going Home and others) have no shadow maps, no ambient occlusion and no contact shadow, only light baked per vertex from the lamps. Redwood trunks, rails, posts and ferns stand on flat dark green slabs with no darkening where they meet them. They read as pasted on. The day kit has two sun-shadow cascades, but cast shadows stop about 190 m ahead and the far cascade lifts shadows about 22 cm off their bases.
6. **Five different tone curves.** Night roads, day roads (ACES fit, then racekit's film shoulder on top of it: twice), the school (HDR plus the "a" grade), the Beaumont/Elysium/Observatory family (`1-exp(-1.5c)`) and Siberia/Altair each finish the picture differently. On the day roads the double pass lifts the blacks (p1 luma 12 to 16, or 14 to 30) and caps the whites (p99.9 250 to 242). That is the slightly milky look of Saturday and Sunday. Picture: `tone-cancer-s1900.jpg` (left: post off, right: as shipped).

Where it is fixed: findings 1, 4 and 9 are **one file in `racekit/`**, then a repack of all 18 road pages. Findings 2, 5 and 7 must be made in **each kit's own copy** of its shader: the day kit exists 7 times, and the night kits are separate files.

---

## How it was measured

| tool | what it does |
|---|---|
| `tools/render/strip.mjs` | opens a packed race page with `?test`, calls the page's own `trial(t,s,x,cam)` at chosen road metres and saves each frame. Optional: a second frame with a culling override (`c.far=1e6`, `from/to` off, or "hide what entered in the last N metres"), so the difference is exactly what culling removes. `diff.py` paints the difference red. |
| `tools/render/sweep.mjs` | drives the chase camera along a whole road in 2 m steps and lists every scenery chunk that enters the draw list because of its `far` or its `from`, with its distance and its fog or haze at that moment. |
| `tools/render/pace.mjs` | plays a road for 20 to 30 s with the throttle held and reports frame-time percentiles and whether `adaptFrame` shrank the canvas. Optionally at 2560x1440. |
| `tools/render/coverage.py` | the share of a foliage texture that passes its alpha test at each mip level (box-filtered, as `generateMipmap` does). |

Pages measured, all with a GPU (Metal), through `slot.sh`:
- Keep Up (Friday night: school lane, redwoods, tunnels, bridge, city)
- Cancer (Saturday day coast)
- Taurus (Saturday day vineyard)
- Capricorn (Sunday day mountain)
- the school, from the school agent's existing shots (`shots/school/op-satquad-*`, `op-btcard-aerial-se.jpg`)

### Sweep results (scenery chunks entering the draw list while still visible: fog or haze under 0.6, in front of the camera)

| page | span (m) | entries from `far` | entries from `from`/`to` | visible after render check |
|---|---|---|---|---|
| Keep Up | 0 to 8800 | 263 (nearly all at fog of 1 or more) | 454 | **s 250: mountain range, 3.4 % of the frame** (`kufrom-d250.jpg`). s 700, 2360, 3880, 4540, 4794, 4844: 0.0 to 0.1 % (hidden by terrain, tunnel walls or fog) |
| Cancer | -1000 to 4000 | 953, at haze 0.02 to 0.28 | 0 | 0.0 to 0.1 % (`cafar-d*.jpg`): 2 to 5 px specks |
| Taurus | -1400 to 3000 | 642, at haze 0.19 to 0.34 | 0 | 0.0 % (`tafar-d*.jpg`) |
| Capricorn | -100 to 4400 | 226, at haze 0.16 to 0.30 | 0 | 0.0 % (`capri-d*.jpg`, with from/to off as well) |

Rendering each sample with all distance culling off (`c.far=1e6`) changed 0.0 to 0.1 % of pixels on all four pages (`ku-d*.jpg`, `cancer-d*.jpg`, `taurus-d*.jpg`, `capri-d*.jpg`). The hand-tuned `far` values hold up. Even so, on the day roads something enters at 2 to 34 % haze every 2 to 6 m of driving. At 1280x720 that is a speck. At 2560x1440 (finding 1) it doubles and starts to show as twinkling on the far hills. So finding 1 and the dithered fade in finding 7 belong together.

### Frame time (`pace.mjs`, 1280x720 window, three game pages running on the machine at once)

| page | canvas | p50 | p90 | p99 | frames over 47 ms per 5 s |
|---|---|---|---|---|---|
| Cancer | 1280x720 | 16 | 16 | 16 | 0 |
| Keep Up | 1280x720 | 16 | 16 | 16 | 0 |
| Cancer | 2560x1440 | 16 | 16 to 33 | 33 to 66 | 0 to 9 |
| Keep Up | 2560x1440 | 16 | 16 | 16 to 50 | 0 to 8 |

### Foliage coverage per mip (`coverage.py`)

| texture (alpha test) | mip 0 | mip 3 | mip 6 | mip 7 |
|---|---|---|---|---|
| `routes/cancer/media/flora.png` (.4) | 25.0 % | 25.8 % | 27.0 % | 28.1 % |
| `routes/cancer/media/forest.png` (.4) | 33.5 % | 35.0 % | 36.5 % | 38.5 % |
| `game/media/forest.jpg`, chroma-keyed (.33) | 34.8 % | 37.8 % | 41.4 % | 44.8 % |

Coverage **rises** at low mips because the thresholds are under 0.5. Far crowns do not thin out; they fill in and become blobs, and neighbouring atlas cells bleed into each other below mip 3 (the cells have only about 3 texels of padding). Up close, the edges stay hard and alias.

---

## The renderers

| family | pages | renderer | 3D resolution | AA | far plane, culling | shadows | foliage | tone |
|---|---|---|---|---|---|---|---|---|
| racekit core | all 18 road pages | `racekit/engine.js`, `post.js`, `main.js`, `race.js`, packed by `pack.py` with each road's own files | **fixed 1280x720** (`game.html:3`); `main.js:174-181` drops to 960 or 640 after 9 net frames over 47 ms, never back | POST: 4x MSAA renderbuffer (`post.js:14-16`); default framebuffer `antialias:!testing` | infinite far plane; near .24 chase, .07 cockpit (`race.js:351`); vehicles cut at s+290 (`engine.js:296`) | cars: shadow blob quads (`roadFX`) at night; day: depth into the day kit's maps | n/a | film shoulder at .72 plus 1.05 saturation (`post.js:48`) |
| day kit | Regents, Cancer, Taurus, Sagittarius, Aquarius, Rivalry, Capricorn (**7 copies of `day.js`**, 188 to 333 lines different from each other) | `routes/<r>/day.js` (`visible()`, `shadowPass`, `envPr`) | as racekit | as racekit | proper sphere-frustum cull, per-group `far` 120 to 30 000 m, `from/to` by s | 2 cascades of 2048²: near ±21 m centred 15 m ahead, far ±105 m centred 84 m ahead (`day.js` `shadowMap(2048,105,330,150 or 330)`; the last two arguments are the depth range along the sun); beyond them a constant (`dyWood.y`) | alpha test .4 (`cancer/day.js:160`, `taurus/day.js:170`) | `dyTone` (ACES fit plus gamma) **then** the POST shoulder |
| Keep Up family (night) | Keep Up (`world.js`), Leo (`kworld.js`), Libra (`world.js`), Scorpio's city (`kcity.js`), sharing `academy/tunnels/bridge/city/pass.js` | `visibleChunks()` `keep-up/world.js:313-324` | as racekit | as racekit | cull at `c.far` or fog plus 25 m; foliage discarded at fog plus 8 m (`world.js:267`); `from/to` by s | **none**; lamps baked per vertex (`world.js` `done()`) | alpha test .33 (`world.js:136,158`) | fog weight capped at .92 (`world.js:270`), then the POST shoulder |
| other night roads | Aries, Gemini, Scorpio, Altair to Siberia, Going Home, Virgo, Pisces, Pisces Road | each `world.js` | as racekit | as racekit | Aries and Altair to Siberia: **by road metre** (`altair-to-siberia/world.js:549`, `ahead=min(430,fog+150)`); Gemini and Scorpio: "near" chunks cut at 45 m (`gemini/world.js:379`); Going Home, Virgo and Pisces: by distance (`c.view`) | none | alpha test .33 to .5 | own fog, then the POST shoulder |
| the school (opening) | Opening: classroom, North Hall, Room 207, quad and car park, Saturday and Sunday on foot | `opening/shell.js` drives `classroom/`, `dorm/`, `room/`, `courtyard/` and `opening/look.js` | DPR up to 2, up to 4.2 MP, adaptive both ways (`shell.js:88-95`) | 4x MSAA (`courtyard.js:87`) | courtyard `persp(...,.15,240)` (`game.js:90`); no culling, everything drawn | moon or sun map 4096² over ±56 m, baked lamps | alpha test .4 to .42 (`courtyard/shaders.js:91,182,194`) | HDR, bloom, the look "a" grade |
| clubs and houses | Altair One (`altair-one/stage.js`, `altair/`, `altair-street/`), Siberia, Beaumont, Elysium, Observatory | own | DPR up to 2 (Altair One up to 4.2 MP) | `antialias:true`; Beaumont-street uses alpha-to-coverage | far 90 (Altair, Siberia, Beaumont, Elysium), 420 (Observatory), 4200 (Altair Street) | per page | per page | per page (`1-exp(-1.5c)` and others) |

Provoking vertex: set to FIRST in `engine.js:4`, `shell.js:7`, `stage.js`, `siberia.js`, `beaumont.js`, `elysium.js`, `observatory.js`, `altair.js` and `altair-street/street.js`. The on-foot scenes run inside `shell.js`'s context, so they are covered. Nothing to fix.

---

## Findings, ranked

### 1. Race pages are drawn at 1280x720 and stretched; on a Retina Mac that is a quarter of the school's pixels (high, shared)

- `racekit/game.html:3`: `<canvas id="scene" width="1280" height="720">`, with CSS stretching it to the window. Nothing ever sizes it to `devicePixelRatio`.
- `racekit/main.js:174-181` `adaptFrame()`: after 9 net frames over 47 ms, `scene.width` goes to 960 and then 640. There is no way back up. A hitch while shaders compile or the page loads, or a Mac app window that is briefly slow, leaves a road at half or quarter resolution until the page is left.
- Every on-foot page sizes itself from `clientWidth*min(dpr,2)` up to 4.2 MP and adapts in both directions (`opening/shell.js:88-95`, `altair-one/stage.js:131-134`, `courtyard/game.js:89`). The Mac app window is 1280x720 points (`mac-demo/main.swift:115`), which is 2560x1440 pixels on Retina.
- On screen: `res-ku-s2200.jpg` and `res-ku-s7300.jpg` (left: the 720p picture scaled up, as the Mac app shows it; right: the same frame drawn at 1440p). Poles, rails, leaf edges and signs come apart on the left.
- **Change.**
  - In `racekit/main.js`, replace `adaptFrame` with the shell's `size()`/`pace()` pair. The canvas is `clientWidth*dpr`, capped at about 3.7 MP, shrinks by 0.87 after about 24 late frames and climbs back after about 7 s of good frames (only when `r.v` is low or on a straight, as the shell does). Keep `#hud` at 1280x720 (it is a separate canvas).
  - The 16:9 constants (`focus*.5625` in `engine.js:17`, `16/9` in the sky programs and in every `visible()`) are safe, because `main` is locked to 16:9 in CSS.
  - `POST.begin()` already reallocates when `scene.width` changes.
- **Cost.**
  - GPU: 4x fill. Measured above: Keep Up holds 60 fps and Cancer mostly does.
  - Memory at 2560x1440: MSAA colour plus depth is 4 x (14.7 + 14.7) MB, about 118 MB, plus the resolve and bloom targets, about 40 MB. That is far under the 8 GB WebKit limit.
  - Keep a cap (3.7 MP) so a 5K fullscreen window does not ask for 14 MP.
- **Shared:** yes (`racekit/main.js` and `racekit/game.html`). **Rebuild:** all 18 pack.py pages: keep-up, aries, altair-to-siberia, gemini, going-home, regents, cancer, taurus, sagittarius, libra, scorpio, leo, virgo, aquarius, rivalry, capricorn, pisces, `observatory/road`.

### 2. Foliage is alpha-tested without alpha-to-coverage: hard, crawling edges up close, blobs far off (high, per kit)

- Thresholds:
  - `racekit/world.js:69` (`q.a<.33`)
  - `routes/keep-up/world.js:136,158` (.33), and the same in Leo's `kworld.js` and Libra's `world.js`
  - `pisces`, `going-home` and `virgo/world.js` (.33 and .5)
  - `aries` (.33 and .42), `gemini` and `scorpio` (.35)
  - the day kit `routes/<r>/day.js:~156-170` (.4)
  - `courtyard/shaders.js:91,182,194` (.42, .4 and .4)
- On screen: `ku1440-s2200-crop.jpg`. The redwood sprays have stair-stepped edges even at 1440p with 4x MSAA, because MSAA cannot smooth a `discard`. Moving, those steps crawl, and thin sprays and grass tufts flicker. Far off (coverage table above), crowns fill in to solid blobs, as in the oaks of `capri-s2100.jpg`.
- **Change.**
  - In the colour pass of each kit, replace `if(q.a<T)discard;` with a sharpened coverage `a=clamp((q.a-T)/max(fwidth(q.a),1e-4)+.5,0.,1.)`, keep `if(a<.01)discard`, and write `frag.a=a`. Enable `gl.SAMPLE_ALPHA_TO_COVERAGE` around the environment draw.
  - Every other material already writes alpha 1, so enabling it for the whole pass is safe. Check this for the day kit's blend chunks, which are drawn with A2C off.
  - Keep `discard` in the shadow passes (`depPr`/`CUT` in `day.js`) and in the mirror passes, whose targets have no samples (`mirrorTarget` in `keep-up/world.js:305`).
  - Optional, at load: build foliage mips that preserve coverage (scale each mip's alpha so its share above T matches mip 0). Also give the atlas cells 8 to 16 px of gutter (`FL()`/`CELL()` insets of .003 are 3 px) to stop the far blobs bleeding.
- **Cost:** a few ALU per leaf pixel and one `gl.enable`. No memory. It works on WebKit with an MSAA renderbuffer. With `#post=off` it falls back to the default framebuffer's own MSAA.
- **Shared:** no, it is shader text in each kit. Racekit's own `world.js` is used only by the Ridge Gate test page. **Rebuild:**
  - day kit (7): regents, cancer, taurus, sagittarius, aquarius, rivalry, capricorn
  - Keep Up family: keep-up, leo, libra, scorpio
  - other night roads: aries, gemini, altair-to-siberia, going-home, virgo, pisces, `observatory/road`
  - the school: courtyard, then `opening/build.py`
  - Also Altair, Altair Street, Siberia, Beaumont, Elysium and Observatory, wherever they use leaf cards (`beaumont-street/street.js` already does this and can serve as the reference).

### 3. Keep Up s = 250: the mountain range pops in on the horizon (high, one line)

- `routes/keep-up/pass.js:162`: `group({from:late1?2360:250,to:3700}, …)`, the pass terrain (material 14, the hills that close the horizon ahead of the school lane).
- On screen: `kufrom-d250.jpg` (top: the frame without the chunks that entered at s 248 to 250; bottom: as shipped, with those chunks in red). A band 3.4 % of the frame high, at fog 0.27, appears in one frame where painted sky and city lights were. It happens on the first race of the game, 8 seconds in.
- The same file is in Leo's and Libra's `files.txt` (`../keep-up/pass`), on their own metre scales.
- **Change:** start the stretch earlier, for example `from:-60` (it is already culled by distance and frustum), or fade it in over 40 m. Its cost before s 250 is tiny: it is far off and fogged. Check the other Keep Up groups with `from` against fog the same way. The sweep found them at s 700, 2360, 3880 and 4540 to 4930, but terrain, tunnel walls or fog hide them (0.0 to 0.1 % in `kufrom-d*.jpg`).
- **Cost:** about 0. **Rebuild:** keep-up, leo, libra.

### 4. Other vehicles are cut at 290 m whatever the air; cabins at 75 m, drivers at 130 m (medium-high, shared)

- `racekit/engine.js:291`: `reachS=clamp(air[0],200,620)`. Then `engine.js:296`: `vis:…&&s<F.s+290`, which caps the reach at 290 anyway.
- On the day roads the reach is 620 to 1600 (`ROUTE.air`) and the haze at 290 m is 4 % (Cancer, `airOf` .00028), so a rival or an oncoming car appears or vanishes at 96 % contrast. At 290 m a car is about 5x4 px at 720p and 10x7 px at 1440p.
- `engine.js:362`: past 75 m a car's cabin, interior and script are not drawn. `engine.js:355,381`: drivers only within 130 m.
- **Change.**
  - Use `s<F.s+reachS` for `vis`. Fade the last 15 % with a dither in the vehicle shader (one uniform per car, the same trick as finding 7).
  - Raise the cabin cut-off to 150 m, or swap in a dark glass panel instead of nothing.
  - Leave drivers at 130 m, but pop them only behind glass that is at least 50 % opaque.
- **Cost:** more vehicle draws in sight. On a long day straight that is 2 to 6 more cars at about 20 to 90 draws each (articulated models). Cheap.
- **Shared:** yes. **Rebuild:** all 18 pack.py pages.

### 5. Night roads have no contact shadow or ambient occlusion, so trunks, rails and props look pasted on; day shadows stop about 190 m ahead (medium, per kit)

- Night: `routes/keep-up/world.js` has no shadow or occlusion term at all. Light is baked per vertex from lamps (`done()`, `world.js:44-62`). The same holds for the other night `world.js` files. On screen: in `ku1440-s2200-crop.jpg` every trunk meets the flat green ground slab with no darkening. In `ku-s2200.jpg` the ferns and rails float.
- Day: `routes/<r>/day.js`.
  - The `dySun()` normal offset for the far cascade is `.22` m (`cancer/day.js:54-57`), on texels of about 10 cm. Tree and post shadows start about 20 cm off their bases.
  - Beyond the far map, a constant is used, so distant trees lose their own shadows. The far map is a ±105 m square centred 84 m ahead, so it covers about -21 to +189 m ahead and ±105 m to the side. Its third argument (150 or 330) is only the depth range along the sun.
  - Measured on Capricorn by widening the far map to ±420 m (`capshad-d*.jpg`): 0.3 to 0.6 % of pixels. Real but small, so it ranks below the night ground.
- **Change.**
  - Night: bake ambient occlusion into the vertex colour where `done()` already bakes the lamps. For each ground vertex, darken by the trunks, rails and walls within 2 to 3 m (a disc per post or trunk, a strip along rails). Add a dark contact ring (a flat quad, multiply blend) at each trunk foot when the trunk is placed. Load-time CPU only.
  - Day: reduce the far-cascade normal offset to about 2 far texels (`.12`), or fade the offset by `nl`. Optionally a third cascade (2048², ±450 m, re-rendered only after 60 m of travel, since the sun does not move): +16 MB and one cheap pass every 2 s or so.
- **Shared:** no. **Rebuild:**
  - night: keep-up, leo, libra, scorpio, aries, gemini, altair-to-siberia, going-home, virgo, pisces, `observatory/road`
  - day: the 7 day-kit pages

### 6. Day roads tone-map twice; five different finishes across the game (medium, shared plus per family)

- `racekit/post.js:48` (`c=c*1.02+.004; hi=max(c-.72,0.); c=min(c,.72)+.28*(1.-exp(-hi/.28))`, then `mix(vec3(l),c,1.05)`) runs on every racekit page, by night and by day.
- The day kit's `dyTone()` (`cancer/day.js:67`, the same in all 7) already maps to display range with an ACES fit and gamma. So on Saturday and Sunday roads a white surface ends at about 0.90 and blacks are lifted: measured p1 luma 12 to 16 (Cancer s 1900) and 14 to 30 (s 1000), p99.9 250 to 242.
- On screen: `tone-cancer-s1900.jpg` (left `#post=off`, right as shipped). The lighthouse and the house lose their white; the shadows go grey.
- The school (look "a"), the night roads (the POST shoulder only), Beaumont, Elysium and Observatory (`1-exp(-1.5c)`) and the clubs each have their own curve. The jump between Friday's night roads, the school and Saturday's day roads is partly a grading jump, not an art one.
- **Change:** give POST a `ROUTE.grade` (or test `typeof DAYLIGHT==='object'`). Day pages skip the shoulder and the black lift and keep only blur, bloom and grain. Then pick one reference curve (the school's "a" is the approved look) and match the others' midtones and whites to it with a short LUT-free curve in each family's last pass.
- **Cost:** 0. **Shared:** `racekit/post.js`. **Rebuild:** 18 pack.py pages; the others only if their curves are changed.

### 7. Hard draw-distance edges with no fade (medium-low today, higher once finding 1 lands)

- Day kit: `visible()` (`cancer/day.js:~328-333`) drops a chunk the moment `D-r > c.far`. The sweep counts an entry every 2 to 6 m at 2 to 34 % haze (oaks at `far:1600`, scrub at `far:140`, the sea's trees at `far:420`). Each is a 2 to 5 px speck today (`cafar-d*.jpg`, `tafar-d*.jpg`); at 1440p they twinkle on the hills.
- Keep Up family: objects are fogged with `mix(col,air.rgb,fog*.92)` (`keep-up/world.js:270`, the same in `leo/kworld.js:273`, `libra/world.js:292` and `scorpio/kcity.js:1412`). A fully fogged object keeps 8 % of its own colour. It is then cut at `air+25` (`world.js:317`) or discarded at `far+8` (foliage, `world.js:267`), so lit facades and lamp-lit trees blink out at 8 % contrast. `racekit/world.js:136-139` has the same pattern (fog `*.92`, `discard` at `far+6`). `altair-to-siberia/world.js:287` uses `.94`.
- **Change.**
  - Day kit: pass `c.far` as a uniform per chunk (already a loop). In the fragment shader, `if(fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.0058))))>1.-smoothstep(far*.85,far,d))discard`: a dithered fade over the last 15 %. With alpha-to-coverage (finding 2), output it as alpha instead.
  - Keep Up family: let the fog weight reach 1 before the cut, `fog*mix(.92,1.,smoothstep(far*.8,far,d))`.
- **Cost:** one uniform per draw and a few ALU. **Rebuild:** the day-kit 7; keep-up, leo, libra, scorpio, altair-to-siberia.

### 8. Some night roads choose scenery by road metre, not by distance (medium-low, needs a check per road)

- `routes/altair-to-siberia/world.js:549`: `vis=chunks.filter(c=>… c.lo+CL>=s-behind&&c.lo<s+ahead)` with `ahead=min(430,fog+150)`. `routes/aries/world.js:406`: `seen(c,a,z)=>c.hi>es-a&&c.lo<es+z`. On a hairpin or a long bend, scenery that is close in space but far along the road is missing until the car gets there. The Keep Up-type kits use eye distance and do not have this problem.
- `routes/gemini/world.js:379` and `scorpio/world.js:480`: chunks marked `near` are cut at 45 m from the eye whenever a clip plane is set.
- Not swept: `sweep.mjs` handles only the `visible()` and `visibleChunks()` kits. A version for these four takes one line (`kind`) and should be run by whoever fixes them.
- **Change:** cull by eye distance and frustum, as `visibleChunks()` does, keeping `lo/hi` only for stage swaps. **Rebuild:** altair-to-siberia, aries, gemini, scorpio.

### 9. Anisotropic filtering only on the road texture (low, shared)

- `racekit/engine.js:31`: `if(aniso&&name==='road')…ANISOTROPY…,4`. The academy, hall, bark, signs, city, forest and actor textures get trilinear only, so facades seen along a street, the gatehouse, tunnel walls and road signs at a glance are blurred. The day kit's material arrays already use 8x (`day.js` `matArrays`). Keep Up's city sets it itself.
- **Change:** 8x for every repeating texture in `texture()`. 4x is enough for the clamped atlases (`academy`, `hero`, `actors`).
- **Cost:** about 0 on Apple GPUs. **Shared:** yes. **Rebuild:** all 18 pack.py pages.

### 10. Depth precision and far planes (low)

- Racekit uses an infinite projection (`engine.js:17`) with near .24 m (chase), .07 m (cockpit, `race.js:351`) and down to .013 to .016 in the intro shots. With 24-bit depth the chase camera resolves about 1 cm at 200 m and about 6 cm at 500 m. Coplanar pieces drawn 1.5 cm above the road (`racekit/world.js:201` reflectors and similar decals in the night kits) can shimmer past about 250 m, or past about 80 m in the cockpit camera. Lift such decals 3 to 5 cm, or use `polygonOffset` as `roadFX` already does (`engine.js:456`).
- On-foot far planes: Beaumont and Elysium (90 m) fog the street to 93 % by 90 m (`beaumont/street.js`, `exp(-.030d)`), so that is fine. Courtyard 240 m: the walked school ends in a square slab, which shows only from the aerial and crane cameras (`shots/school/op-btcard-aerial-se.jpg`). Make the crane shot into Keep Up and the Sunday car-park crane stay below the redwood tops, or ring the slab with the low hill cards.
- **Rebuild:** only what is changed.

### 11. People's LOD switches are hard cuts (low)

- `racekit/rider.js:147`: `level=d=>d<9?0:d<26?1:2`. Faces and hands change mesh in one frame at 9 m and 26 m. That shows at the Crab Pot deck, Leo's plaza and the kerbside folk. Add 1 m of hysteresis per person, or a dithered cross-fade over 1.5 m. **Rebuild:** pages with `people:true`, `folk:true` or `rider:true` (most of the 18).

---

## What it would cost to push it all (budget)

| change | GPU time | GPU memory | page size | WebKit risk |
|---|---|---|---|---|
| 1. DPR canvas, capped at 3.7 MP | 2 to 4x fill; measured 60 fps at 1440p on Keep Up, 30 to 60 on Cancer | +about 150 MB | 0 | none (POST already reallocates) |
| 2. alpha-to-coverage | +1 to 2 % | 0 | 0 | none |
| 2b. coverage-preserving foliage mips | 0 (load-time CPU about 50 ms per atlas) | 0 | 0 | none |
| 3. Keep Up pass terrain earlier | about 0 | 0 | 0 | none |
| 4. vehicles to `reachS` with a fade | +2 to 6 cars | 0 | 0 | none |
| 5. baked AO and contact rings at night | 0 (vertex colour) | 0 | 0 (built at load) | load +100 to 300 ms |
| 5b. third static sun cascade by day | +1 to 2 ms every 2 s | +16 MB | 0 | none |
| 6. one tone curve | 0 | 0 | 0 | none |
| 7. dithered far fade | about 0 | 0 | 0 | none |
| 9. anisotropic 8x | about 0 | 0 | 0 | none |

Instancing: not needed for draw distance. The kits already merge scenery into a few hundred to a few thousand chunks (Keep Up 2812, Cancer 1070, Capricorn 2856, Taurus 1325), drawn with `drawArrays`. Pushing draw distance further is not where the visual loss is, according to the uncull test. Spend the budget on resolution (1) and edges (2) first.

The 8 GB limit and the provoking-vertex rule: none of the changes adds `flat` varyings or index lists. The largest memory item (1) is about 150 MB.

## Order of work I recommend

1. `racekit/main.js` and `game.html` (finding 1), `engine.js` (findings 4 and 9), `post.js` (finding 6). One pass, then repack all 18 road pages.
2. `keep-up/pass.js:162` (finding 3). Repack Keep Up, Leo and Libra.
3. Alpha-to-coverage plus the fog/far fade (findings 2 and 7) in each kit's shader: the day kit (7 copies; a script applying the same text edit to all 7 is safer than doing it by hand), the Keep Up family, the other night roads, the courtyard.
4. Night ground occlusion and contact rings (finding 5), then a check of findings 8, 10 and 11 per road.

## Files

- Scripts: `docs/polish/tools/render/strip.mjs`, `sweep.mjs`, `pace.mjs`, `diff.py`, `coverage.py`
- Pictures (`docs/polish/shots/render/`):
  - `res-ku-s2200.jpg`, `res-ku-s7300.jpg` (resolution)
  - `ku1440-s2200-crop.jpg` (alpha-tested edges, no contact shadow)
  - `kufrom-d250.jpg` (the Keep Up mountain pop)
  - `tone-cancer-s1900.jpg` (double tone map)
  - `capshad-d*.jpg` (day shadow range)
  - `*-d<s>.jpg` (unculled vs culled: Keep Up, Cancer, Taurus, Capricorn)
  - `cafar-d*.jpg`, `tafar-d*.jpg`, `kufrom-d*.jpg` (what entered in the last 40 m or 3 m)
  - plain frames `ku-s*.jpg`, `cancer-s*.jpg`, `capri-s*.jpg`, `taurus-s*.jpg`, and 1440p frames `ku1440-*`, `capri1440-*`
