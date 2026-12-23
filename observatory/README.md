# The Observatory (Pisces)

Sunday 15 October 2006, 10:50 PM to 2:00 AM. Two pages, one after the other, with a held picture between them (no black).

| step | page | what |
| --- | --- | --- |
| `observatory-road` | `road/The-13th-Sign-Pisces-Road.html` | A cruise (racekit). From the kerb outside Elysium (the club's pale front with its fins and white canopy on the right, the stone houses across the road, Tripp's car still parked ahead) west to the end of the street, right onto the old state road, up past the last houses and through the woods in four legs and three hairpins, into the fog and out above it at the upper gate. Marina's silver car (Aria's model in silver, as on the Elysium page) leads. Charlie's texts (`sun-chair`) come in the woods. The run ends in the bay in the lot; the clock runs 10:50 to 11:00 |
| `observatory` | `The-13th-Sign-Observatory.html` | On foot. Both get out of their cars through the doors. Up the steps, her coat on the hook, the kettle, `sun-sandwich` (she holds out half). The old chart on the wall (optional, E: `sun-chart`, SERPENTARIUS). The terrace (`sun-terrace`): no moon, the plane, the gas station, the city under the fog coming in |
| `essay` | same page | 12:10. `sun-essay`: she clears the sweater off the terminal, the printer and the box of star charts. Cue `he-types`: he sits and types; the dome's slit turns over him, the stars go by, the fog rises at its foot, the lamps go on and off, Marina moves too fast to see (tea, lamp, a look over his shoulder); he does not move. 1:55: he takes the pages. On the terrace, `sun-the-map`: fog has filled everything below; Alexander's chart with the marker line goes into his hand. She drives out first; he gets into his car; held picture to `long-way-home` |

`sun-marina` plays on the Elysium page and is not repeated here.

## Build

    python3 -B observatory/build.py                                    the on-foot page (from the repository's root), about 8 MB
    cd observatory/road && python3 -B ../../racekit/pack.py --skip hall --out The-13th-Sign-Pisces-Road.html     the road, about 21 MB

The cast: `castkit/cast.py <models> observatory` (Marina, Eli: `cast/`); Marina at the wheel is `rd_marina` in `castkit/race.py`.

## Files

- `plan.js` measures and materials; `place.js` the summit, the terrace, the drum and dome, the room (desk, terminal, kettle, hooks, chart, books, telescope); `sky.js` the painted stars, the land and city below, the chart and the pages; `shade.js` the shaders (stars turning, fog floor); `cars.js` the two cars at the lot; `cast.js` Marina and Eli; `story.js` the steps.
- The chart on the wall is Albrecht Dürer's northern celestial hemisphere (1515, public domain, CC0 scan); the engraved figure's name label is scraped off in `build.py` so nobody's sign is printed, and SERPENTARIUS is lettered on.
- `road/world.js` is the whole road (the line, the street, the hill, the woods, the gate, the sky and its city carpet under the fog).

## What is rough

- Eli has no coat to hang: `makeCoat` works only on the women's skeleton; his dark jacket stays on.
- On the road Marina, as the kit's guide, pulls up on the road past the bay rather than beside his car; the on-foot page opens with the two cars side by side.
- The dome on the road page is simple (drum, rings, slit, red window); the woods are cards, dark beyond the head lamps.

## Polish, 23 Dec 2026 (fix-sunday helper)
- The summit: a Lick-style hall (stucco on a stone base, arched windows, pedimented entrance, lit end window) and a great dome (ribbed, with a shutter slit), north-east of the small dome. The lot is asphalt with bay lines, coping and lamps. Rocks, chaparral, oaks, grey pines and firs grow off the plateau. The terrain falls about 400 m into haze, and the road switchbacks down the south-east face. Walkable area (`inA`) is unchanged.
- The view follows docs/polish/WORLD-ATLAS.md §3. Port Aurelia is south-east across the strait, a lit street grid laid out two ways with a downtown core. Ascension Bridge stands to the south-south-east (orange towers, lamp catenary). The bay is east, the Pacific and its fog bank west, and the school's redwood ridge north-east. `paintLand()` in sky.js ray-marches a heightfield into an 8192×1024 panorama, about 0.9 s at load.
- The map camera at two (`mapLine` in story.js) now looks south over the rail into the fog, toward the bridge and the city's glow. It used to look north-east.
