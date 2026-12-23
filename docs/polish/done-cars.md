# Done: cars and bikes (fix-cars, polish round 23 Dec 2026)

Plan followed: `audit-cars.md` §5, items 1–5 (with part of 6). Before shots are the audit's, in `docs/polish/shots/cars/`; after shots
with the same names are in `docs/polish/shots/cars/after/`, with side-by-side sheets (before left, after right):
`after/sheet-leo.jpg` (Leo, night city), `after/sheet-keepup.jpg` (Keep Up, night redwoods), `after/sheet-gemini-leo.jpg` (Gemini bikes, Leo tourer),
`after/sheet-rivalry.jpg` (Rivalry, day), `after/sheet-final.jpg` (Leo and Rivalry after the last tuning).

## What changed

**1. Cars and bikes in the wet-road mirror.** New kit function `mirrorFleet(plane | null,vp,eye)` (`racekit/engine.js`, after `fleetDraw`): draws the
player car or bike (`pose`) and the fleet (`fleetDraw`) with the road's mirror matrix, without people in cars, the veil, folk or far riders, and only
vehicles within 90 m (`MIRROR_REACH`). `take()` (`racekit/race.js`) now lists the fleet before the road by night too and keeps this frame's pose in
`MIRROR_NOW`. One-line hooks in the mirror passes of Keep Up, Leo (`kworld.js`), Libra, Gemini, Scorpio and Aries (Aries' own `mirrorCars`
stays as the fallback). Visible in `after/leo-Leo-v10-34front.jpg` (the yellow V10 under itself) and `after/keepup-*`.

**2. Z-fighting in the lamp, grille and vent recesses** of `coupe`, `tourer`, `v10` and `aria`: fixed in the meshes themselves
(`cars/media/*.dat`, patched by `docs/polish/tools/cars/zfix.py`; there is no Blender on this machine, so `cars/src` was not re-run). Detail pieces
lying on or just under the body are moved out 4.5 mm along the body's normal; stacked detail pieces 1.5 mm apart. Leo's yellow V10's black blotches,
Julian's white coupe's grille and the tourers' lamp ovals are clean (`sheet-rivalry.jpg` row 2, `sheet-leo.jpg` row 2). The dark-trim recolour
rule (`engine.js` `meshes()`) turned out not to be the cause and is unchanged. Originals: `/private/tmp/…/scratchpad/*.dat.orig` (lost on reboot; git has them).

**3. One car paint and glass shading by night** (`vehicleProgram()`, all marked `fix-cars`):
- Environment reflection per road, not the Academy picture everywhere: two 512×256 pictures drawn at load (`carEnvTextures()`): `wenv` the
  country (night sky, stars, moon, redwood ridge, a few lamps, wet ground) and `cenv` the city (skyline, lit windows, neon, sodium glow, wet
  streaks). `CARENV` says per road how much is city (Leo, Aries, Scorpio, cruise 1; Gemini .75, Virgo .65, Libra .5, Going Home .45, Pisces .15;
  Keep Up turns city after its second tunnel). A road can override with `ROUTE.carEnv`. The texture names `bay`/`academy` are aliased on the
  vehicle program only, so no road's own textures change.
- Clear coat (Schlick, F0 .04) over the colour for paint (k4) and the V10's satin body (k1); chrome a tinted mirror, never white; alloy a dull mirror
  that keeps its silver; rubber a grazing sheen; glass tinted (.012,.018,.024) with alpha .46 + .5·Fresnel and the reflection on top, so coupes read
  as hard-tops.
- A fill from the street all round (the environment blurred right down, `carEnv(N,6.)`), so wheels and dark bodies are not flat black at night.
- Street-lamp highlights from the nearest lamp (`lampNear(s)`) running over the paint, with the flake.
- Tail lamps and head lamps burn past 1 (`c*1.15..2.05`, `c*1.6+.2`) so the post's bloom takes them as light.
- **The 911 is burgundy everywhere**: the night shader's warm cast on it is gone (vertex colour 118,20,41 kept), and by day the seven `day.js`
  copies no longer push it to orange-red (`vec3(1.75,.45,.16)` → `vec3(1.05,.9,1.)`). Aria's car stays red. In full sun the burgundy still reads as a deep crimson (`after/sheet-final.jpg` row 3); darker would need the user's eye.

**4. Grounding at night.** `roadFX`'s car shadow is a rounded box the length of the car with a soft spread (`CONTACT`), and the player's own car
gets one too (it had none). Bike headlamp pools on wet roads at about half strength (`.09+.12u`, was `.19+.24u`), so a pack of bikes no longer
burns the road white (`sheet-gemini-leo.jpg` rows 1–2).

## Pages rebuilt
All 17 race pages (`docs/polish/tools/cars/rebuild.sh`, which uses each road's README command, including Leo/Regents/Rivalry's `squeeze.py`).
Sizes are at or below what they were: e.g. Leo 38.2 MB (squeezed), Rivalry 44.3, Regents 42.3, Keep Up 28.7, Gemini 23.0, Aries 20.8, Libra 30.8.
`node routes/road-story.test.cjs` passes. Leo, Keep Up, Gemini and Rivalry load and were shot after the change.

## Cross-edits
Logged in `CROSS-EDITS.md`: `racekit/race.js` (take), the six mirror hooks, the seven `day.js` lines.

## Not done / left
- **Other pages' car shaders** are separate copies and were only checked: Elysium, Observatory and Beaumont (`elysium/street.js`,
  `observatory/cars.js`, `beaumont/street.js`) draw the 911 as `cl*vec3(.95,.85,.8)`, i.e. burgundy (consistent); the courtyard
  (`courtyard/shaders.js`) tints it `vec3(.92,.76,.58)` (warmer, close to the approved courtyard look, left alone); Altair Street has its own car
  shader and mirror. Bianca's Maserati at Libra/Scorpio is the kit `tourer` drawn by the kit, so it has the new shading and the z-fix.
  Folding these into one include is audit item 3's second half.
- Altair-to-Siberia uses a smeared screen mirror, not a planar one: not hooked. Going Home, Virgo and Pisces have no planar mirror.
- Day roads: `dayCar` is still seven copies; only the 911 line changed. No HDR float buffer (audit item 6): lamps rely on the existing bloom.
- Tiny specks remain in the coupe's head-lamp bowl, the tourer's lamp oval and the V10's lower vent at close range.
- Night wheels are a darker, truer silver than before (they used to mirror the bright Academy picture).
- Several other agents rebuilt Leo/Rivalry with plain `pack.py` during the round (no `squeeze.py`): the pages work but are ~6 MB bigger until squeezed.
- Models (audit 7, 9): no new rival cars or 996 remake — no Blender here, and no licensed models found in the repo to drop in. Proposal for the
  911 (not done, shape approved 20 Dec): crowned roof with one arc to the bumper, raised wing tops round the lamps, a touch lower at the front.
- Tools: `docs/polish/tools/cars/` — `zfix.py`, `zfight2.py` (detector), `fixshots.mjs` (shots; SUB, ONLY), `after.sh`, `rebuild.sh`, `fixdebug2.mjs`.
