# w3-farworld: one far world, seen the same way from everywhere

## What it is

- `map3d/tools/farworld.py` (run it with `python3 map3d/tools/farworld.py`, ~15 s) runs map3d's own land (build.py up to the pictures) and writes
  `routes/shared/farworld-data.js` (`FWD`, ~600 KB):
  - the land on a 50 m grid (14.5 x 18 km), and an outer ring on a 500 m grid to ±40 km (the Pacific west, hills north and east, the peninsula south);
  - cover at 100 m: redwood, oak/cypress, vines and fields, town;
  - 5,200 city boxes (every tower over 28 m and a sample of the rest) and 435 street lamps (the city's lines, the Heights, the Presidio, the shore);
  - Ascension Bridge from Keep Up's own numbers (deck, towers at KU s 5150 and 5900, cable top 132.6 m, cable ±11.3 m);
  - the landmarks: the observatory dome, the lighthouse, the Solarium, the school, the cranes, the sea stacks;
  - each page's frame into the campus frame (from `map3d/tools/frames.py`) and each page's roads in campus metres.
  
  Heights are map3d's, lowered 20.7 m toward the sea (`h - 20.7*clamp(h/25,0,1)`) so they agree with Keep Up's z (Keep Up's sea is at −247.3).
- `routes/shared/farworld.js` (`FARWORLD`) draws it:
  - land chunks far to near;
  - instanced trees from the cover;
  - instanced buildings (lit windows at night);
  - one landmark mesh;
  - point-sprite lights: bridge lamps, red tower lights, cars crossing the bridge, the lighthouse.
  
  Cost: about 4,000 triangles of landmarks, one land pass and 3 instanced passes. It builds in about 50 ms.
- **Light.** A day page gets the page's own `GLSL_LIGHT` and `DAYLIGHT.bind` (sun, sky light, haze, grade), with the air thinned for distance. Night and dusk use the far world's own presets.
- **Depth.** It uses the page's own projection up to 86% of the far plane, then squeezes. It reads 3% further than it is (`kb`), so wherever the page has its own land or water at the same place, the page's wins. The far world only shows where the page drew sky, or something further away than the real land.
- **Corridor.** It is cut within 450 m of the page's own roads, so the page's near world is never covered.
- **Page call.** `FARWORLD.page(key,{})` goes in one line, right after the page's opaque chunk loop. Options:
  - `skip:{bridge,bld,mesh,trees,lamps,water}`;
  - `w`: corridor width;
  - `dry`: page rectangles where the page has its own water;
  - `kb`;
  - `light`: preset or object.
- **Tools.**
  - `docs/polish/tools/farworld/view.html`: the far world alone, in the campus frame. Its hash is `x,y,z,yaw,pitch,fov,light`.
  - `docs/polish/tools/farworld/page.mjs`: holds a page at s and puts the camera at a bearing.
  - `docs/polish/tools/farworld/before.sh`: the shot list per page.

## Survey: what each page shows far off

| Page | Far view today (code) | What is wrong against the map |
|---|---|---|
| Keep Up | pass.js `vista()` (~337–406): a painted city, bridge, hills and bay; bridge.js `briBay` (394–420): water and ridges round the bridge; city.js skyline | The vista's city and bridge are placed "nearer and higher", 1–1.3 km off the real ones. From the bridge itself everything is right: the bridge, city.js and the pass are Keep Up's own and are the reference. |
| Libra / Leo | Keep Up's world (the same vista) | As Keep Up. |
| Going Home / Virgo | kroad.js (Keep Up's world, generated) + the host's own `city()` water | As Keep Up. The page's own water and Keep Up's bay overlap. |
| Pisces | painted hill bands in its sky; an old Going Home line | No real land beyond; the bands do not match the map. |
| Gemini / Scorpio | landmarks.js `skyline()` (353–364): a ring of hills at r 1650 + glows | The ring is round: no strait, no bay, no headlands. |
| Aries | landmarks.js `horizon()` (747–775): ridges, water, cranes, a lighthouse, towers | Placed by hand. Aries is being re-routed onto the map by w3-city. |
| Altair to Siberia | landmarks.js `backdrop()` (835–855) | As Aries (w3-city's). |
| Regents | places.js `far()`: bay rings, 5 ridge rows, marine layer (city and bridge already off) | The ridge rows are a ring round one point: the real far shore is the East Bay hills (300–450 m) across a 2–3 km bay; the city lies SSW beyond the bay's south end. |
| Rivalry | places.js `far()`: as Regents, **plus the city at WNW and an orange bridge** | **The wrong side:** the city and bridge stood WNW across the bay. The map puts them SSW, 7–8 km, behind the school mountain's south shoulder. |
| Aquarius | cove.js `COVE.far()`: as Rivalry (city + bridge on) | As Rivalry: Vista Point looked at a city placed by hand. Its own bay water (z≈50) is w3-coast's. |
| Cancer | land.js `far()`: 5 rows of headlands to the north; bridge.js strait, Port Aurelia, Ascension head, Big Sur | The headlands are a ring round one point, and the real north shore is the school's redwood mountain. The strait, bridge and city near the road are Cancer's own and good. |
| Taurus | land.js `far()`: rings of hills round the vineyard | Rings, not the real valley walls, gold hills and coast. |
| Sagittarius | coast.js `horizon()`: headlands north, a North Bay town, ranges | Placed by hand. The real bay mouth, city and bridge are to the east and south-east. |
| Capricorn | land.js `far()`: three ranges + Port Aurelia blocks; places.js `bridge()` (near set piece) | The ranges are rings. The plan fit to the map is off by ~700 m, so the city drawn from the map would not sit where Capricorn's own bridge points. |
| Observatory | own engine; `paintLand()` panorama from the v1 atlas | A painted panorama. Not wired (own projection: it would need `proj:[A,B]`). |
| Elysium | far plane 90 m; painted backdrop | Nothing far is seen. Not wired. |
| Opening (school; read only) | its own forest and sky | Not mine (fix-school-2). |

## What changed, page by page

Each page gets one draw line after its opaque chunk loop, the far-world files in files.txt, and a guard so its own painted far hills, city or bridge stop drawing when the far world is there. Every edit is logged in CROSS-EDITS.md (and in docs/motion/CROSS-EDITS.md for the movement session's pages). All the pages below were repacked after the last farworld.js change (round 2).

| Page | Change | Result |
|---|---|---|
| Regents | `FARWORLD.page('regents',{})`; places.js far() ridge rows off | At road height the page's own hills fill most views. From above and along the bay, the real far shore and land show behind. |
| Rivalry | `FARWORLD.page('rivalry',{})`; places.js far() ridge rows **and the WNW city + orange bridge** off | The wrong-side city and bridge are gone; the real city and bridge are where the map puts them (SSW). Loads now that r-cars fixed doors.js. |
| Aquarius | `FARWORLD.page('aquarius',{})`; cove.js far() ridge rows and city + bridge off | The pale-blue box of a "city" at Vista Point is gone; the real forested ridge stands there, the bridge's tower far off on the left. |
| Cancer | `FARWORLD.page('cancer',{skip:{bridge:1}})`; land.js far() off; **round 2:** bridge.js `portAurelia(F)` off when the far world is there | The "white ribbed shape" over the water (rows 3–4 of the old sheet) was Cancer's own Port Aurelia: Harbour Heights' terraces drawn as big pale ribs (it is in the before shots too). The far world's city now stands across the Strait: Port Aurelia's low land, the Presidio's green, the Heights' houses as pale specks, downtown's towers with sunlit and shadowed faces, the haze growing with distance. Cancer's own strait, bridge, Big Sur and Ascension Head stay. |
| Gemini | `FARWORLD.page('gemini',{vp:M,eye:E})` in the main pass (not the mirror); skyline()'s round hills ring and its glows off | Across the harbour: the real shore, a dark hill with house lights, city blocks with lit windows. |
| Scorpio | the same line before KCITY.draw | As Gemini. |
| Taurus | **round 2:** `FARWORLD.page('taurus',{s})`; land.js far() off | Wired again on the Arroyo Grade's own frame: the vineyard sits where the map has it (page z and map height agree within ~10 m). |
| Sagittarius | **round 2:** `FARWORLD.page('sagittarius',{s})`; coast.js horizon() off | Three frames by s (vineyard and Arroyo Grade; Highway 1; School Hill), eased at the T junction (2140–2710) and in the redwoods on the climb (7650–8250). |
| Capricorn | **round 2:** `FARWORLD.page('capricorn',{s,skip:{bridge:1}})`; land.js far() off | From the dome: the Pacific, the strait, Ascension Head and the city in the evening haze; on the old state road, the city's lights beyond the page's own bridge. |
| Pisces (the Long Way Home) | **round 2:** `FARWORLD.page('pisces',{skip:{bridge:1},light:night…})` after the chunk loop (not in tunnels); the sky's two painted hill bands off | The real north shore, mountain and dome behind the docks and the bridge approach at dawn. |
| The Pisces road (observatory/road) | **round 2:** `FARWORLD.page('observatory-road',{s,skip:{bridge:1},…})` after the road's draw | Frame by s: the bridge span fitted span to span (the page's 1300 m main span is the map's 750), the climb held to the dome, eased in the upper woods' fog (2420–3800). |
| Observatory | **round 2:** build.py includes the far world, and draw() has the call after the first `scene()` (page `vp`, `eye`, `proj:[A,B]` for n .12 / f 2600, squeezed in front of the painted sky sphere at R 1800). **Gated off (`FW_ON=false`).** | From the terrace at 441 m the far world's land near the summit stood above the eye: a flat-topped rim with the near hand-over on, a dark wall with it off. Its heights and the page's disagree up there. The painted panorama stays, unchanged. Shots: `sheet-observatory.jpg` (the last pass, still on). |
| Aries, Altair to Siberia | **round 2:** after `ACITY.draw` (main view only): `FARWORLD.page(…,{skip:{bridge:1,bld:1},light:night…})` | Keep Up's own city, bay and bridge stay near (acity.js); beyond them the far world adds the north shore, the mountain with the dome and the school's lights, the lighthouse, the Pacific. Frame: Keep Up's (x, y), z + 4.2. |
| Keep Up, Libra, Leo, Going Home, Virgo | not touched | The reference. Keep Up's vista left alone, as asked. |
| Elysium | not wired | Walked, indoors and the street; nothing far to show. |

### Round 2: quality

- **Near edge.** The far world no longer cuts off at 1.4 km. Land, trees and buildings sink below the ground between 0.55 × and 1 × the page's near radius (`nr`, default 1400 + 500 m), so a ridge that crosses the edge goes down into the page's own ground instead of ending in a speckled fringe. Trees fade with a dithered (interleaved-gradient) alpha over 1 km.
- **Day colour.** On day pages the far world has its own haze (`fa`: visibility 16 km, the sky's own colour low in that direction, thickening with distance and height), lit with the page's sun and sky (`dySunC`, `dyAmb`). The grass takes three colours (`grass`, default dry gold, deeper gold, north-face green) so the far hills match the pages' own. No flat white wash.
- **Trees.** 4 triangles each: redwoods in tiers, oaks as clumped crowns with dark undersides, heights varied, shade by height.
- **Buildings.** Stucco (cream, grey, peach, a little green) for houses; towers of stone or glass, windows in bands, roofs darker. A bug that had commented out the roofs' colour is fixed.

### Round 2: the frames (Taurus, Sagittarius, Capricorn, the Pisces road)

The lead asked to fix the map's frames in frames.py, and reshape the map's land if needed. I didn't move any road, and I didn't edit frames.py or map3d's land. These pages' roads are shorter than the map's lines (Sagittarius' Highway 1 is 5.5 km on the page and 9.4 km on the map), so no single rotation fits the whole road. Instead `map3d/tools/farworld.py` fits each stretch to the map's own line (ICP, ends held where the map's stretches meet) and writes `framesS`: [s, rotation, translation, dz] keys that the page eases between by s, at a junction or in the forest, where a slow turn of the far world goes unseen. Fit rms: Sagittarius 68 / 222 / 69 m, Capricorn 307 / 24 / 159 m, the Pisces road's bridge 162 m. The map3d stills didn't need rebuilding for this, since the map is unchanged. frames.py still has the old single anchors; it should take `framesS` from farworld.py if the map's own page overlays are to follow.

### Round 2: the map's land skirt (map3d)

The lead's map stills (top, sw) showed long streaks on the east shore strip, the north block's edges and the outer ring. The land grid's skirt (`terrVS`) pushed the edge row out 2.5 km, so the edge's land classes were stretched across it. The skirt now runs 6 km on a ragged line down under the sea, is lit by its own slope, and gets oak patches from world noise instead of the edge texels. map3d rebuilt; all seven stills re-shot in `docs/polish/map/now/`.

## Before / after

Side by side, before on the left. The single frames are in `docs/polish/shots/farworld/{before,after}/<page>/`.

- `docs/polish/shots/farworld/sheet-cancer.jpg` (round 2: the far shore across the Strait, the white ribs gone)
- `docs/polish/shots/farworld/sheet-capricorn.jpg` (round 2)
- `docs/polish/shots/farworld/sheet-taurus.jpg` (round 2: Blackwell's Mountain and the dome over the vineyard)
- `docs/polish/shots/farworld/sheet-sagittarius.jpg` (round 2)
- `docs/polish/shots/farworld/sheet-rivalry.jpg` (round 2: the wrong-side city and bridge gone)
- `docs/polish/shots/farworld/sheet-aquarius.jpg` (round 2: no near-edge fringe)
- `docs/polish/shots/farworld/sheet-gemini.jpg`, `sheet-regents.jpg` (round 1)
- **Round 2 at a glance: `docs/polish/shots/farworld/sheet-round2.jpg`** (Cancer ×2, Rivalry, Taurus, Capricorn, Aquarius; before | now).
- New pages, after only: `after/pisces/sheet.jpg`, `after/obsroad/sheet.jpg`, `after/aries/sheet.jpg`, `after/siberia/sheet.jpg`. Their befores (commit 81bb25f) are in `before/<page>/`. Aries' and Siberia's views mostly face street buildings; Aries' s 2500 shows the mountain across the bay.
- The map stills after the skirt fix: `docs/polish/map/now/*.png`.

Re-shoot with `bash docs/polish/tools/slot.sh bash docs/polish/tools/farworld/all.sh` (one slot, every page in turn), or `bash docs/polish/tools/farworld/before.sh after <page>...`, then `python3 docs/polish/tools/farworld/sheet.py <page>...`. Repack every far-world page with `bash docs/polish/tools/farworld/repack.sh <page>...` (it keeps each page's tracked file name: `--out` for Rivalry, Pisces and the Pisces road).

Tests (round 2, after the last repack): `node systems/test.mjs`: all 37 passed. `node routes/road-story.test.cjs --drive`: every route drove to the end, with no failures or errors.

## What's left

- **The Observatory, the showpiece, is not done; its far world is gated off (`FW_ON=false`).** Round 3 fixed the summit. In map3d the land east of the dome stands 10–17 m above the terrace out to 1 km, while the page's mountain falls away. A new `cone` option keeps far land within 1.4 km under the terrace, and the page's mountain owns the first 600 m. The wall and rim are gone. What's left is the city. Across the strait the far world's night city is a dark block with a few lamps, and the painted panorama's lit street grid reads better. To turn it on, the far world needs a lit street grid on its city land at night (the land shader, like map3d's terrFS city glow), then `FW_ON=true`. WebKit: loads, ready, no errors. Diagnostic shots: `docs/polish/shots/farworld/try/observatory/sheet.jpg`.

- **frames.py** still has the old single anchors for Sagittarius, Taurus, Capricorn and the Pisces road. The far world uses `framesS` from farworld.py. If the map's own page overlays should follow, frames.py could read them.
- **The Pisces road's climb** is shorter on the page than on the map (1.2 km straight-line from the bridge's end to the lot, against 2.5 km). The frame eases between the bridge's and the dome's fits over 2420–3800, in the upper woods' fog, so the far world turns slowly there.
- **Far ridges by day** (Aquarius' Vista Point, Taurus' mountain) read as smooth green-teal faces: right in colour and place, but with no canopy texture past the trees' 1.8 km reach. Some noise in LANDF's canopy colour would help.
- **Cancer's own Port Aurelia** (bridge.js portAurelia) is off when the far world is there. If w3-coast wants it back near, see CROSS-EDITS (pass `skip:{bld:1}` instead).
- **The city pages (Aries, the drive to Siberia)** see the far world only where the street opens to the water (the north shore and the mountain across the bay at Aries' s 2500). From the street canyons nothing far shows, as it should.
- **w3-head's shared Ascension Head and bridge**: every bridge page passes `skip:{bridge:1}`. Nothing from w3-head was in CROSS-EDITS when I finished.
- **Keep Up's vista** left alone, as asked.
- **Browser slots.** The shared 3 slots were held by other agents' long batches for most of an hour at a time this round. All my shots ran in one slot, one page after another (`all.sh`).
