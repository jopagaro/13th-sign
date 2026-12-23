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

Each page gets one draw line after its opaque chunk loop, the far-world files in files.txt, and a guard so its own painted far hills, city or bridge stop drawing when the far world is there. Every edit is logged in CROSS-EDITS.md (and in docs/motion/CROSS-EDITS.md for the movement session's pages). All the pages were repacked.

| Page | Change | Result |
|---|---|---|
| Regents | `FARWORLD.page('regents',{})`; places.js far() ridge rows off | At road height the page's own hills fill most views, so little changes there. From above and along the bay, the real far shore and land show behind. |
| Rivalry | `FARWORLD.page('rivalry',{})`; places.js far() ridge rows **and the WNW city + orange bridge** off | The wrong-side city and bridge are gone. The real city and bridge are where the map puts them (SSW). **Not checked in a picture:** Rivalry as packed stops in setup on another session's doors.js error ("undefined is not iterable", noted in docs/motion/CROSS-EDITS.md by fix-carmotion-2). It does the same without the far world. |
| Aquarius | `FARWORLD.page('aquarius',{})`; cove.js far() ridge rows and city + bridge off | The pale-blue box of a "city" at Vista Point is gone. The real forested ridge stands there now, and the bridge's tower shows on the left, far off. |
| Cancer | `FARWORLD.page('cancer',{skip:{bridge:1}})`; land.js far() off | Cancer's own strait, bridge and Port Aurelia stay near. Beyond them, the real north shore, and the city's towers on the far shore where the map has them. The far world's own bridge is skipped, because Cancer's fit is ~250 m off and the two bridges doubled. |
| Gemini | `FARWORLD.page('gemini',{vp:M,eye:E})` in the main pass (not the mirror); skyline()'s round hills ring and its glows off | Across the harbour: the real shore, a dark hill with house lights, city blocks with lit windows. Downtown and the far-shore towers of skyline() stay. |
| Scorpio | the same line before KCITY.draw | As Gemini (it shares gemini/landmarks.js). |
| Taurus, Sagittarius | wired, shot, then **taken back** | The valley roads sit ~1.2 km off the map (Taurus s 0 lands on the sea in map3d). The real land came out wrong behind them, and Taurus lost its painted ranges for nothing. Their own far views stay. |
| Keep Up, Libra, Leo, Going Home, Virgo | not touched | The reference. From the bridge, the city, lighthouse and bay read the right way round (checked against the map). Only pass.js vista()'s painted city and bridge, seen from the pass, are 1–1.3 km off. |
| Capricorn, Pisces, Aries, Altair-Siberia, Observatory, Elysium | not wired | See below. |

The far world adds about 600 KB of data and 60 KB of code to a page. Init takes 50 to 550 ms, once. No page grew past its neighbours: the big size jumps since this morning are other agents' scenery.

Tests: `node systems/test.mjs`: all 37 passed. `node routes/road-story.test.cjs --drive`: every route drove to the end, with no failures or errors.

## Before / after

Side by side, before on the left. The single frames are in `docs/polish/shots/farworld/{before,after}/<page>/`.

- `docs/polish/shots/farworld/sheet-cancer.jpg`
- `docs/polish/shots/farworld/sheet-aquarius.jpg`
- `docs/polish/shots/farworld/sheet-gemini.jpg`
- `docs/polish/shots/farworld/sheet-regents.jpg`
- Scorpio after: `docs/polish/shots/farworld/after/scorpio/`. Gemini's views toward the bridge and the lighthouse: `after/gemini/m900-bridge.jpg`, `m900-light.jpg`, `m3900-bridge.jpg`.

Re-shoot with `bash docs/polish/tools/farworld/before.sh after <page>...`, then `python3 docs/polish/tools/farworld/sheet.py <page>...`.

## What's left

- **Valley (Taurus, Sagittarius) and Capricorn.** Their roads do not sit on the map: rms 1.2 km for the valley pages, ~700 m for Capricorn. Fit each road to the map3d route first (or move the route in map3d to the page), regenerate with `map3d/tools/farworld.py`, then add the same one line each. For Capricorn add `skip:{bridge:1}`, since its own bridge set piece stays near.
- **Keep Up's pass vista** (pass.js 337–406). Its painted city and bridge, 1–1.3 km off, could give way to the far world's night city and bridge. Keep the land-under-the-road part (360–364). Then regenerate kroad with gen.py and repack Going Home, Virgo and Aries. I left it, because the hand-painted night vista is the reference look.
- **Aries / Altair to Siberia.** Wire them once w3-city has them on the map, with frames from frames.py and `skip:{bld:1}` near the page's own towers.
- **Pisces.** It has no mirror and its own sky bands: one line after world.js:529, and remove its painted hill bands.
- **Observatory.** It has its own engine. It needs `proj:[A,B]` from its perspective (A=(f+n)/(f−n), B=2fn/(f−n)) and its own eye and VP. Its painted panorama would go.
- **Quality.**
  - The far world's near edge (1.4 km, dithered over 700 m) shows as a speckled fringe where a big ridge crosses it (Aquarius).
  - Day land is still a little pale against the pages' own grass.
  - Trees are flat cards.
  
  A soft alpha edge, or a page-specific `nr`, would help.
- **Rivalry needs a picture** once the doors.js error is fixed.
