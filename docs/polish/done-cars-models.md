# Done: cars-models (polish round, 23 Dec 2026)

Owner: `cars/src/**`, `cars/media/*`, `cars/tools/`, the 911 and bike meshes in `game/media/3d.dat` + `parts.json`.
Shots are in `docs/polish/shots/cars-models/`: `pv-*.png` are model previews, `game/` holds in-game race-camera shots, and `ingame-rivals-1.jpg` / `-2.jpg` are the sheets. The 911 shots are in `911/` and the bike shots in `bikes/`.

## Pipeline without Blender
- **`cars/tools/nobpy.py`**: a pure Python + numpy stand-in for the parts of `bpy`/`mathutils` the car scripts use. It runs `cars/src/build.py` (and `game/src/*.py` through `rig3d.py`) unchanged and writes the same `.json`/`.dat` files.
- **Check against the Blender exports in git HEAD:**
  - `v10`, `tourer` and `coupe` match on triangle counts (45,984 / 46,382 / 49,878), positions, colours and material ids.
  - About 5% of normals differ by one step, and auto-smooth splits differ by a few vertices.
  - The 911 and 996 rig have the same triangle counts part by part.
- **Other tools:**
  - `datio.py`: read, write and compare `.dat` files.
  - `rig3d.py`: rebuilds the 911 or bike and splices it into `3d.dat` with the part order kept; it takes a lock and backs up first.
  - `preview.py`: a z-buffer preview renderer.
  - `mk.sh`: build, then zfix, then preview.

## 1. Distinct rivals: six new bodies (no badges, no plates)

| Model | Who | Triangles |
|---|---|---|
| `murci` | Leo (yellow); Hollis on Sunday (orange) | 37,900 |
| `slr` | Conrad | 44,900 |
| `gransport` | Bianca (Libra, Scorpio) | 48,300 |
| `vanquish` | Grant (Leo, Taurus); Fitz (Rivalry) | 48,300 |
| `fordgt` | Alexander, now **white with blue stripes** as in people.json (Leo, Virgo, Taurus, Sagittarius) | 38,000 |
| `carreragt` | Marina (Pisces) | 37,100 |

- `murci` is a wedge V12 with scissor doors.
- Aria's model is unchanged.
- **Wiring:**
  - The route, door and story edits are logged in CROSS-EDITS.
  - The door cuts were measured off each model: `routes/leo/doors.js` and `routes/rivalry/doors.js`, with a new `up` hinge for the scissor doors; Capricorn's gull-wing doors were re-measured for the `slr`; Libra's Maserati doors now use the `gransport`.
- **Repacked:** Leo, Virgo, Capricorn, Libra, Scorpio, Taurus, Sagittarius, Pisces and Rivalry. Altair-to-Siberia, Aries, Cancer and the Regents were also repacked so they pick up the new 911/996.

## 2. The 911 (fork): detail only, silhouette unchanged
- **Detail added:**
  - Fuchs-style five-spoke wheels with lips and centre caps.
  - Treaded tyres, discs and calipers.
  - Panel gaps, door handles, mirrors and rubber trims.
  - Lamp lenses and reflectors, tail-bar detail and the exhaust.
  - A fuller interior: gauges, gear knob and stitched seats.
- **Fix:** inverted normals on the left half of the body.
- **Size:** rig 0 went from 77k to 91k triangles.
- **Files:**
  - Source: `cars/src/911_detail.py`.
  - Backups: `parts.json.911-orig` and `3d.dat.911-orig` in the session scratchpad.

## 3. Bikes (fork)
- **The 996 was remade (about 45k triangles):**
  - Trellis frame and single-sided swingarm.
  - Twin under-seat pipes.
  - The 996 nose with its twin lamps.
- **Three new bikes:**
  - `cbr`: Theo and Naomi.
  - `r1`: Gemma.
  - `f4`: Scarlett, and the player in Scorpio.
- **How they are drawn:** the engine swaps rig parts 24–27, so the rider poses still fit.

## Checks
- **In-game shots:** close front and rear 3/4 views, chase view and a pack view, on Leo, Rivalry and Pisces (night) and on Capricorn, Taurus and Sagittarius (day and dusk).
- **Libra/Scorpio:** a probe confirmed the `gransport` loads and its doors cut.
- **Decal z-fighting:** the mid-engined cars' decals were z-fighting in the engine. Ends are now pushed along the surface normal, and the diffusers are solid.
- **Page sizes:** the largest page is Rivalry at 43.5 MB gzipped.

## Second pass (after the lead's list)
- **Doors, checked opening frame by frame:** `docs/polish/tools/cars-models/doorshots.mjs` takes three cameras at four openings. Sheets are `doors-*.jpg`.
  - Leo: the murci's scissor doors and the vanquish's and fordgt's swing doors.
  - Rivalry: Hollis's murci.
  - Capricorn: the slr gull-wings.
  - Libra: Bianca's GranSport.
  - None swings through the body or the sill.
- **Libra's door fix:** the Maserati's door edges were saw-toothed, because whole triangles were split off. The door is now cut along its own shut lines by the new `routes/shared/doorclip.js`.
- **Aquarius and Taurus:** neither has a rival door. Aquarius's door is the garage door, and Taurus only takes the 911's roof off.
- **Bianca's car in the Libra race:** checked on the grid and in the chase (`libra-bianca.jpg`).
- **murci and carreragt intakes:** cleaned up. The outlines are now dense, with several rings, so the black follows the curve of the nose.
- **Naomi's twelve bikes (Aquarius):** now a mix of the 996, cbr, f4 and r1 in her twelve colours. Naomi's and Theo's own bikes are the cbr.
- **Pisces fix:** a comment from the bikes work had swallowed `const M=` in `routes/pisces/along.js`, which would have thrown when Gemma and Theo escort. It is back on its own line.
- **LODs:** `cars/tools/lod.py` makes a far version of every kit car: about 13–15k triangles instead of 38–48k, with no interior. The engine draws it past 38 m and cross-fades to it by 50 m with the vehicle dither (racekit/engine.js `LOD`).
  - The 911 rig has no LOD; it already drops its cabin past 150 m.
  - All race pages were repacked. `node systems/test.mjs`: all 36 tests pass.
- **For cars-shade:** in shots from overhead, the roofs and bonnets reflect a dark maroon sky by day and by night. This is the environment map, not the models.

## The 911's roof seen from above (cars-shade's report)
- **Checked, and nothing is missing.** The sheet is `roof-check-911.jpg`.
  - **Data:** a top-down map of the topmost material shows solid paint over the roof centre in every 911 mesh: the rig (game/media 3d.dat part 11, before and after the detail pass) and the courtyard's `entercar/media/porsche.bin`.
  - **In game:** overhead and high 3/4 shots on Keep Up (night), Taurus (day), Leo (night) and the courtyard (day and night) show the same solid roof.
  - No walked page needs a rebuild.
- **Where the roof comes off:** only Cancer (the cream Cabriolet, `MINE==='cream'`) and Coralie's `cab`, both on purpose. No other page swaps part 11, except while a door is open (it then drops the side seals only).
- **What looks like a hole:** the 911's big rear window. Its glass is 53% opaque head-on (racekit/engine.js k==5, cars-shade's), so from above the sunlit tan seats show through it like a sunroof. If that should read as glass, the fix is the glass tint or alpha, not the model.
- The 996 rig has no roof part.

## Not done / open
- **`libra/badge.js`:** it still puts the trident on the `tourer`, so it is not on Bianca's new car.
- **Not built:**
  - No naked bike.
  - No traffic tidy-ups.
- **Story choices to confirm:** Hollis in the `murci` (orange) and Fitz in the `vanquish` (silver) were my picks.
