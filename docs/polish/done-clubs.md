# fix-clubs: what was done (23 Dec)

The brief: "the same club, just crisper and richer". The user likes both clubs, so every layout, light position, palette and the crowd are unchanged. Only materials, haze and detail were refined.

Sheets: `docs/polish/shots/altair-v2.jpg` and `docs/polish/shots/siberia-v2.jpg` (BEFORE on the left, AFTER (v2) on the right, same cameras as `*-before-now.jpg`; the first Altair row is Altair One's club start).
Single shots: `docs/polish/shots/clubs/before/` and `after/` (same names). Plans: `docs/polish/tools/clubs/*.json`, shot with `docs/polish/tools/night/shoot.mjs`.

## Altair (`altair/altair.js`)

- **The bar's "green cash" is now Port Aurelia's skyline under glass.**
  - Each stack of green plates in the counter case is now one building: smoked glass with lit floors (mostly cool white, some warm amber), bright ice-blue vertical edges and roof line, and a soft glow at its foot.
  - New `tower()` and material 72. Every building stands where its stack stood and is as tall as the stack was.
  - `tower()` takes the same numbers from `rnd()` as `stack()` did, so the pinlights, wall blocks and everything else placed after the city stay where they were.
  - Buildings are turned only 30 % as much as the plates were, so the streets read.
  - The small glass bridge and its cables changed from green to the same ice glass (materials 34 and 51).
- **Wall glass blocks** (material 54): softer rim, a blue core lit from inside, less of a hard white frame. Same positions.
- **Brass foot rail** (new material 73: brushed brass, with warm-tinted specular and reflections). It is the one warm metal line along the bar; the brackets stay dark.
- **A cobalt line along the plinth** under the counter's overhang. It shows as a line of light in the floor's mirror.
- **The bay through the window wall** is painted at 1.5× (`paintCity`, `SS`, 6144×1536): sharper skyline and windows. The water's dark ripple strokes are a little lighter to make up for it.
- **Haze:** the moving beams +20 %, the pinlight cones +20 %. The floor's mirror is a little less smeared.

## Siberia (`siberia/siberia.js`)

- The cans' **beams carry more haze** (+75 %, drifting smoke noise instead of a flat shimmer).
- **Dance floor panels:** a faint diffuser grid and a lit inner edge give the glass some depth; a little more gloss and reflection.
- **The lit floor lights the people** on and beside it from below (cool blue, fading with height). Visible on legs and skin.
- **The air over the dance floor glows** faintly in `grade()` (inside look.js's `grade` hook; its signature is untouched).

## Altair One

- Rebuilt with `python3 -B altair-one/build.py`. No adapter match was touched; `adapt.py` is unchanged and all its asserts pass.
- `shots/clubs/after/a1-club.jpg` shows the page running with the new bar.

## Checks

- `node systems/test.mjs`: all 36 passed.
- Page sizes are unchanged: Altair 41,500 kB, Siberia 43,276 kB, Altair One 20,493 kB.
- GPU memory: the bay texture grows from about 22 MB to about 50 MB with mipmaps. No new render targets and no `flat` changes.
- No collision changes: nothing walkable or standing was added. Everything new is inside the counter case or a surface finish.
- No cross-edits outside `altair/` and `siberia/`. Nothing tagged `motion-` was touched (`docs/motion/CROSS-EDITS.md` lists only fix-clipping's earlier, unrelated changes).

## Left out on purpose (the lead: be conservative)

- Lasers and moving heads in Siberia, extra crowd, new colour accents beyond the brass rail, and posters or stickers.
- Rim light on Altair's people.
- The sofa women's floating hands (audit-art-onfoot finding 14) are animation, not touched.
