# night-streets: Friday night's roadside and road (23 Dec)

Owner of `routes/aries/**`, `routes/altair-to-siberia/**` and `routes/gemini/**` for this round, plus the Siberia-street part of Going Home through the shared `routes/kessler-street.js`. The job was the user's "the world and the road and everything needs tons of aesthetic work" and "very lacklustre", on `docs/polish/links/03b-fri-weather-aries-to-home.jpg`.

Sheets (before | now, same race-camera positions):
- `shots/night-streets/sheet-aries.jpg`: Aries along the shore road and at the Long Pier finish
- `shots/night-streets/sheet-drive.jpg`: the drive to Siberia, the user's wx frames and the shore road
- `shots/night-streets/sheet-siberia-street.jpg`: Siberia's street on Gemini and Going Home (its before frames already had the dress: see below)
- `shots/night-streets/sheet-siberia-doors.jpg`: pass 2, door-facing cameras on Gemini and Going Home (new jobs `ge-door`, `gh-door`), plus the drive at the door
- Single frames: `shots/night-streets/before/`, `shots/night-streets/after/` (pass 1 in `p1/`, pass 2 in `after-p1/`)

**What the sheets show, judged harshly:**
- **Big wins:**
  - the Long Pier finish: lit shed face, bulb strings, real water with reflections where the brown sheet was, barriers, and cars;
  - the drive's wx01060: a gas station, a diner glowing on the quay and a full car lot where there were brown voids;
  - wx01700: construction hoarding and frame on the left, a gas station on the right;
  - s1250: lit bars down both sides of the shore road;
  - Aries 3800: the garage and lots now show in the bluff.
- **Small or no visible change:** wx02500, wx03400, wx04900 and wx05470. The furniture, yards and Siberia-street life are there, but they are small at race-camera distance.
- **Bluff teeth:** fixed in pass 2 (below).
- **Gemini and Going Home:** their "before" frames were shot after the Kessler dress was already packed, so `sheet-siberia-street.jpg` shows no difference. The dress is in those frames (the booth and the newspaper boxes are mine). The marquee, mural and fire escapes are outside those camera views; a camera facing Siberia's door is needed to show them.

## What changed

**The bay (both roads).** Keep Up's sea showed from the street as a flat brown sheet round the Long Pier and the drive's quay. Each road now lays its own lit water over it, from past the Long Pier to the ferry hall (material 12, with light columns running toward the viewer). The aerials show the reflections.

**The Long Pier finish (Aries, `routes/aries/dress.js` `nsLongPier`).**
- Strings of warm bulbs zig-zag over the deck from slim poles, from the corner to the finish.
- The freight shed's pier face (the black wall on the left) now has lit bays, open lit roller doors, wall-pack lamps and two painted PIER 7 signs.
- Crowd barriers line the last 120 m. The meet's cars are parked on the walk with their lights on, and there is a lit tent past the line.
- Five boats with lit wheelhouses and anchor lights sit along the pier.

**The shore road (both roads, `routes/aries/nightdress.js`, `NSD` pieces laid by `NSD_SHORE`).** It is laid once in Keep Up's world, so Aries (12:10, westbound) and the drive (12:40, eastbound) see the same street.
- **North side:** Keep Up's bluff stood at the back of the walk with flat green patches. Its first face is now cut away along the road (`NSD_SHORE.cut`, called first in each road's `CITYMASK.keep`), and these stand in the notch, west to east:
  - an all-night gas station facing the quay T;
  - a chrome diner;
  - board-formed retaining walls with weep holes, rust streaks, tags, ivy, wall-pack lamps, and a planted top with a rail;
  - waterfront-style bars;
  - a parking garage;
  - a second diner;
  - a used-car lot behind chain-link and razor wire;
  - a construction site with hoardings, a concrete frame and a tower crane, on the plaza by the bridge (drive only; Aries joins the shore road west of it).
  - Behind each deep piece, a lit retaining wall closes the cut.
- **South side:**
  - a pay lot under sodium lights in front of the Long Pier's corner (both roads);
  - the drive's bars on piles where Aries has Cannery Market;
  - a gas station on the bay side by the bridge (the user's wx01700 frame).

**The drive's other streets (`routes/altair-to-siberia/dress.js`).**
- **Warehouse Row and the docks:**
  - sodium masts with pools of light;
  - painted bays, pallet stacks, dumpsters and oil drums in every yard;
  - razor wire on the yards' chain-link;
  - fire escapes with lit landings, tags and a mural on the sheds' blank walls;
  - steam from the grates.
- **Ramp Street, the Old Quarter and Broadway:**
  - parking meters along every bay;
  - newspaper boxes at the corners;
  - phone booths and bus shelters with lit posters;
  - overhead wires on wooden poles across the cross streets.
- **The road surface (drive shader, `world.js` k 1):**
  - darker patched utility cuts;
  - a wandering tar seam on the lane joint;
  - crack sealing;
  - drain grates along both gutters every 38 m.
  - These add to the existing manholes, wet sheen and puddles.

**Siberia's street, the same on the drive, Gemini and Going Home (`routes/kessler-street.js` `KESSLER_DRESS`).**
- **On Siberia's side:** a marquee with bulbs over the door, cold neon under the cornice and beside the door, two fire escapes with lit windows, a sea mural, tags, a dumpster and a phone booth.
- **Across the street:** a posted hoarding, a hot-dog cart under a striped umbrella, a lit loading dock with pallets, a bodega with a lit window and awning, newspaper boxes, a fire escape, and a taxi rank with two taxis.
- **On the drive only (`nsSiberiaLife`):** smokers along the wall, the hot-dog man and a customer, the bodega man, and steam from three grates.
- Gemini and Going Home draw `KESSLER.next` generically, so they needed only a repack.

## Pass 2 (after the lead's notes)
- **Bluff teeth:** gone. The flat green blades over the north walk are cut with their own rule (`NSD_SHORE.cut`: y Y+5.6 to Y+12.6, x −50..625). The walk is now clean at Aries 3800/4100 and the drive's s1250/1450.
- **PIER 7:** a new painted board cell `nsPier7` (600×140, dark green, cream "PIER 7", with FREIGHT · CANNERY · COLD STORE under it) in Aries' sign sheet (landmarks.js). It reads correctly at the finish and in the lookback frame. The old 300×190 cell had been stretched to 4.7:1, which spaced the letters.
- **Warehouse Row:** each shed wall gets two open dock bays lit deep inside, with dark crates against the light, a leveller with bumpers and yellow guard posts, a sodium flood over each bay, and a man standing at one. s4600 now reads clearly from the road.
- **Siberia's door (shared `kessler-street.js`):** the marquee has a lit ice-blue fascia band, a second row of bulbs, and a warm wash on the wall under the canopy. It shows on Gemini's and Going Home's door cameras.
- **Not done:** extra parked cars on Ramp Street and Broadway.

## Files
- **Mine, new:**
  - `routes/aries/nightdress.js`: NSD set pieces and the NSD_SHORE layout and cut, shared by both roads;
  - `routes/aries/dress.js`: Aries' adapter and the Long Pier;
  - `routes/altair-to-siberia/dress.js`: the drive's adapter, Kessler dress, warehouses, streets and Siberia life.
- **Mine, edited:**
  - `routes/aries/landmarks.js`: scenery list;
  - `routes/aries/world.js` and `routes/altair-to-siberia/world.js`: one line in `CITYMASK.keep`, plus the drive's road-surface lines;
  - `routes/altair-to-siberia/landmarks.js`: the `'dress'` and shed-plan branches in `siberiaDoor()`, and `nsDress()` in `oneCity()`;
  - both `files.txt`.
- **Shared, logged in `CROSS-EDITS.md`:** `routes/kessler-street.js` (KESSLER_DRESS, one line in nbBoxes, two parked taxis).
- **Tools:** `docs/polish/tools/night-streets/` (`jobs.py`, `shoot.sh` for one browser and one slot for all pages, `probe.json`, `air.json`, `pairs.py`).

## Packed (tracked names)
`The-13th-Sign-Aries.html` (24.4 MB, was 24.3), `The-13th-Sign-Altair-to-Siberia.html` (35.4 MB, was 36.2 before w3's last pack), `The-13th-Sign-Gemini.html` (27.5 MB), `The-13th-Sign-Going-Home.html` (26.9 MB). kroad was not touched, so gen.py was not needed. **Libra** (ocity.js draws KESSLER.next too) picks up the Siberia street on its next pack; I did not pack it.

## Tests
- `node systems/test.mjs`: all 37 passed.
- `node routes/road-story.test.cjs --drive`: identical to the baseline:
  - Aries 4726 m, 89.8 s lost / 89.6 s won, 2 hits each;
  - the drive 4484 m, 244.0 s, won, 0 hits;
  - Gemini 4040 m, 94.8 s lost (1 hit) / 93.5 s won (0 hits);
  - home 7276 m, 196.3 s lost / 166.8 s won, 1 hit each.
- All four pages load to `ready` in the headless shots.
- Nothing I added is a collision: race lines, timings, story beats, the weather fade and the `motion-` pieces are untouched.

## Nits and next (not done this round)
Larger, brighter pieces in the city streets (wx02500/03400): parked cars and pedestrians, not just meters and boxes.
- People: the Long Pier finish has cars and barriers but no crowd figures (Aries has no walker kit loaded). Ramp Street, the Old Quarter and Broadway got furniture, but no extra pedestrians or parked cars beyond what was there.
- Trees with uplights were not added (the existing street trees stay).
- The shore road's bluff notch: if a cut tier end shows past a piece's side in some angle, close it with a short return wall (`NSD.wall` turned 90°).
- Aries' own road shader was already detailed (seams, cuts, drains, manholes), so it was left as it was.
