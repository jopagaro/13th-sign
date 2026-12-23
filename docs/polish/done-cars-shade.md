# Cars, second pass: materials and light (cars-shade, 23 Dec)

Shots: `shots/cars2/before/` (the first pass's look), `shots/cars2/after/`, the sheets `shots/cars2/sheet-*.jpg` and `shots/cars2/final.jpg`.
Tools: `tools/cars2/` (`run.sh` race stills, `walked.sh` walked-page stills, `errs.mjs` console check, `sheet.py`).

## 1. One car material everywhere
- New `racekit/carmat.js` holds the material once: `cmSurface()` (paint base, metallic flake, clear coat with Schlick Fresnel and a two-lobe
  sharp highlight, roughness per material id; chrome, alloy, rubber, satin/carbon trim, glass with reflection and some see-through,
  tail lamps with lens ribs, head lamps with fluted lens over a reflector bowl), `cmAO()` (sill and underside, wheel-arch cavities from
  the car's own axles), and the 911's burgundy (`CARMAT_PAINT.me`, applied only to the 911's own vertex colour, so Aria's red stays red).
- Each scene supplies only its light: `cEnv` (reflection), `cIrr` (ambient), `cKey` (its lamps / sun / moon).
  - Race kit (`racekit/engine.js`): day roads use their own `dySun/dyEnv/dyAmb` (the seven `dayCar` copies in the day.js files are gone);
    night roads use the city or country panorama (taller lit facades, shop fronts, overhead lamps) plus the two nearest street lamps
    (`lampP` and the new `lampQ`) and the moon.
  - Walked pages: courtyard (and the opening's yard), Altair Street (and Altair One), Elysium, Observatory, Beaumont now call the same
    `cmSurface()` with their own lamps, env and ambient. Fog and tone stay each page's own.
- Altair Street's old warm tint no longer touches the 911, so it is the same burgundy as everywhere else.

## 2. Daylight
- Burgundy in sun: wine-red base, sky reflection band and horizon line on the flanks from the road's own sky, sun highlight on the lacquer.
- Arch and sill AO; tyres are rubber (soft sheen, no clear coat).

## 3. Night
- Head lamps: hot core + fluted lens + reflector bowl; lit only when the lamps are on. Tail lamps: ribbed lens; brake adds 3.2× (code path
  in place; I could not force the brake on in a still, so it is not shown).
- Two nearest lamps slide over the body as the car moves; country roads get a brighter horizon and less flat fill so the forest 911 reads glossy.
- Wet-road mirror: Going Home and Virgo now mirror the fleet through the Keep Up road's transform (`MIRROR_TO`, set in
  `routes/going-home/kroad-src/glue.js`); roads with no mirror of their own (Pisces, Altair-to-Siberia) get a half-size fallback mirror
  in `roadFX` (`carMirror`). Day roads are untouched.

## 4. Artefacts
- Glass a little darker (`.53+.45·F`), so the cabin no longer reads as roofless from the front.
- The white coupe's headlamp noise is in its mesh (cars-models); the lamp-recess specks on the 911 are gone with the new lamp shading.

## 5. Cinematic finish
- `racekit/post.js` (fix-render's, logged): by night the brightest bloom is drawn out into a thin cool horizontal streak (quarter size,
  25 taps). Fix-render's bloom and motion blur are already in place, so nothing else was added.

## Rebuilt
All 17 race pages (`tools/cars/rebuild.sh`, kroad `gen.py` first), courtyard, opening, Altair Street, Altair One, Elysium, Observatory,
Beaumont. `node routes/road-story.test.cjs` passes. Page sizes are unchanged within a few kB.

## Cross-edits (all in CROSS-EDITS.md)
`racekit/pack.py`, seven `routes/*/day.js`, `routes/going-home/kroad-src/glue.js`, `racekit/post.js`, `courtyard/shaders.js` +
`courtyard.js` (+ symlink `courtyard/carmat.js`), `altair-street/street.js` + `build.py`, `altair-one/build.py`, `elysium/street.js` +
`build.py`, `observatory/cars.js` + `build.py`, `beaumont/street.js` + `build.py`.

## Follow-up (lead's two points)
- Virgo, Taurus, Scorpio, Aries: my first check had timed out on a busy machine (three slots in use), not a fault. Loaded again one at a
  time: each reaches `window.ready` with no console errors and draws its cars (`shots/cars2/sheet-check-4roads.jpg`: chase, 3/4 front,
  rear close-up on each).
- Observatory: the car shader alone gets a soft moon key from high up (`observatory/cars.js`), so the 911 reads as burgundy in the car park
  and the silver Aria reads as silver; the rest of the scene is unchanged (`shots/cars2/after/obs2-a.jpg`, `obs2-b.jpg`). Rebuilt.

## Follow-up 2: dark maroon on roofs and bonnets (reported by cars-models)
- Cause, at night: in `carEnvTextures()` (racekit/engine.js) my own earlier comment had swallowed the sky fill (`g.fillStyle=gr;g.fillRect(...)`),
  so the panorama's sky was transparent. The faint edges of the horizon glows then un-premultiplied to full gold-brown on upload, and every
  upward reflection mirrored that instead of the night sky. The fill is back: overhead the lacquer now shows the dark sky with lamp glints.
- By day the environment was right (checked with `#cs=env`: upward reflections are sky blue), but the clear coat at F0 .04 was too thin to
  show it from above and a broad body-coloured sheen (`b*.45*Blinn28`) sat on every lit panel. In `racekit/carmat.js` the paint's coat is
  now F0 .07 (a deep waxed lacquer) and the base sheen is small and greyed, so roofs and bonnets carry a cool sky sheen.
- Night city reflections x2.5 (was x2.0) to keep the gloss now that the false gold is gone.
- Shots: `shots/cars2/topbefore/`, `topafter2/` (Rivalry day and Leo night, overhead and high 3/4), courtyard overhead in `topbefore/cy-*`
  and `after/cy-top.jpg`, `cy-hi.jpg`; sheet `shots/cars2/sheet-4-roofs.jpg`.
- Repacked all 17 race pages and the 7 walked pages (kroad gen.py first). Libra, Cancer and Keep Up (still being edited by fix-libra and
  fix-satday) parsed cleanly before the repack and load and draw their cars after it (`shots/cars2/check/`). `systems/test.mjs`: 36 passed;
  road-story test passes. (The earlier "never ready" reports came from my check loop: in zsh `set -- $p` doesn't split, so it was loading a
  path that didn't exist. Not a page fault.)
- Seen on the way: from overhead the 911's roof centre shows the seats, as if the roof panel were glass or missing; that's the mesh
  (cars-models).

## Open
- No "before" stills for Elysium, Observatory and Beaumont (my first run failed on a script bug before the patch landed).
- Brake lights are in the shader but not shown in a still.
- In Taurus's hard midday sun the burgundy leans a little raspberry; the user's eye should decide if it wants to go browner.
