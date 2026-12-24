# friday-siberia: the drive to Siberia, old against new, and a middle ground (23 Dec)

No route, layout or game file was changed. This is a map and a proposal for the user's yes (the standing rule: show a map first).

- **Map, old vs now:** `map/siberia-old-vs-new.png`
- **Map, the proposal:** `map/siberia-proposal.png`
- **Matching moments, as driven:** `shots/friday-siberia/old-vs-new.jpg`. Rows: the start, the Chinatown gate, Lantern Row, the container docks, Siberia's door.
- **Tools:** `tools/friday-siberia/` (`run.sh` remakes all three). The old line comes from the 98e8f65 `bends` in `world.js` (`oldtrack.mjs`). Today's line is world.js's `bends` and `KU.p` (`newtrack.mjs`). The background is the 3D world map shot straight down (`mapshot.mjs`), at 0.6 px/m. It was checked against the map's own drawn route 3, and they agree to within about 10 m.

## What actually differs

| | Before (98e8f65) | Now |
|---|---|---|
| Car to door | 2.94 km of road from Marlowe Street, plus 0.25 km out of the shed = **3.2 km** (3.3 km of road with the shed behind the car), about 3 min | **4.74 km** (4.82 km of road), about 4 min |
| Where it is | Its own city. Approved map v2b drew it dotted, set down from Altair's kerb, ending 2.3 km from the map's Siberia | On the map's streets, from the real Long Pier to the real Siberia (Kessler Street) |
| Start | "Pier shed" standing on a downtown street (Marlowe Street, at Altair) | The real Long Pier: shed, quay over the water, the shore road |
| Order | Financial District → **gate 1.21 km** → Lantern Row (0.3 km) → Old Quarter → under the freeway → drawbridge → Warehouse Row → container docks (0.85 km of warehouses and docks) → door | waterfront → under the bridge → Ramp Street (0.55 km of plain rows) → **gate 1.64 km** → Lantern Row (0.3 km) → Old Quarter (0.6 km) → Broadway (0.8 km) → Canal Street (0.54 km) → drawbridge → Warehouse Row → docks (0.6 km of warehouses and docks) → Kessler → door |

Contrary to the complaint, the red gate, Lantern Row's lanterns and shops, and the container stacks are **all still in today's drive**. They are the same set pieces (`lanternGate(1394)`, `lanternString` 1410–1676, `stacks` 3858–4320), but the gate comes 0.43 km later and the docks are shorter. The compare page (`docs/motion/shots/showcase/compare.html`) shoots at every eighth of the race. On the longer road those eighths fall just past the gate and on Broadway and Canal Street, so the gate and the docks are missed and the "now" column looks like shop streets (strip rows 2 and 4 show both). What really changed:
- the road is 1.5 km longer, all of it plain city (waterfront, Ramp Street, Broadway, Canal Street);
- the Financial District's set pieces and the stretch under the freeway are gone;
- the docks at the end are shorter.

Why the old road can't simply go back on the real streets: downtown lies between the Long Pier and Siberia (2.9 km apart in a straight line). The shortest way round on the map's streets is about 4.05 km. The old road is 3.2 km.

## Proposal: the old drive, between the real Long Pier and the real Siberia

See `map/siberia-proposal.png`. About **3.3 km** from the car to the door (3.4 km of road), about 3 min.

1. **Start, as today:** today's s −330…115: the Long Pier's shed, the quay, and the right turn onto the shore road. Aries' hand-over (drive s = Aries s − 4976, `PIER`, `fresh`) is untouched.
2. **Then the old road, unchanged, from its Marlowe Street start.** Old s 0…2944 becomes new s 115…3059: the old `bends`, `height`, `kerb`/`roadHalf`, `BAYS`, `zone`, `crossings`, `sections`, `checkpoints`, park and finish, all shifted +115.
3. **End:** the old road already ended at the shared Kessler front (98e8f65 `siberiaDoor()` uses `KESSLER`, Siberia on the left, both cars parked across the street). Today's `KESSLER_DRESS` and `nsSiberiaLife` are added there.

**Coming back from 98e8f65** (`git show 98e8f65:routes/altair-to-siberia/<file>`):
- `world.js`: the road line (`bends`, `height`, `kerb`, `roadHalf`, `BAYS`, `zone`, `crossings`, `ROUTE.sections/checkpoints/park/traffic`), the street shader marks keyed to those crossings, `streetLamps`, `bridgeSide`, `fwyDeck`, and the old `fogOf`. Spliced after today's first 115 m.
- `landmarks.js`, the 22 builders w3-city deleted: `downtown()` and its pieces (`colonnade`, `theatre`, `departmentStore`, `brannock`, `cassian`, `plaza`, `streetcar`, `parkingGarage`), `underFreeway()`/`deckPath`, `warehouses()`, `backdrop()` and their helpers. Also the old `oldQuarter()` positions (gate at 964, lanterns 980–1246, Lux at 1278, the diner), the old `drawbridge()` at 1876 (not today's version rescaled to Gemini's canal) and `cityBlocks()`. **Not** the old `pierShed()`, which stood on Marlowe Street, and not `altair()`.
- `life.js`: the old lights, tram stop at 610, bridge timing (`WAIT`, 12.8 s lead), talk ranges and `passersBy`, each +115.
- `files.txt`: no `../aries/acity` unless step 1's view of the bay and bridge is kept (see risk 3).
- `writing/friday-part-two/road.json`: the drive's old `s` values +115 (110, 300, 430, 780, 1040, 1580, 1900 → 225, 415, 545, 895, 1155, 1695, 2015; vera-passes on the drawbridge at 2015). Then run make.py to update `systems/dialogue-friday-two.js`. No words change. Keep today's `ARIA.docks` "It's on the left.": the door is on the left in both versions, and the old "right" was wrong.

**Carried over from today:**
- the pier shed, quay and quay life (`pierShed()`, `quay()`), and the lead-in's first bend;
- Friday's weather (w3-links: soaked out of the shed, clearing). `WX(s)` is re-keyed so the cloud breaks over the old Old Quarter (about 1380–1660) and it is dry by Warehouse Row (about 2205);
- night-streets' `dress.js`, re-keyed:
  - warehouse and dock dressing (masts, pallets, razor wire, dock bays) onto old 2094–2872 (+115);
  - street furniture (meters, booths, shelters, wires) onto the Financial District and Lantern Row;
  - the road-surface patches;
- `KESSLER_DRESS` and the Siberia street life at the door;
- the new 911/996 and car work (they come with a repack);
- the farworld hook, if ACITY stays for the start.

**What it means for the map:**
- Both ends sit exactly where approved map v2b has them: the Long Pier pin and Siberia's door on Kessler Street.
- The middle is the old page's own city, as it was when v2b was approved.
- Laid between the two ends ("to plan", dotted), it runs:
  - south near today's Ramp Street (the gate lands about 140 m from where it is today);
  - west across the south of downtown;
  - through City Hall square, where it crosses Keep Up's road;
  - beside Keep Up's last 250 m into Altair, to Siberia.
- Drawn to plan it is 11% longer than driven (rotation −90.6°).
- No other drive uses its streets. Keep Up shows downtown where this road shows warehouses. That is the same own-city compromise as before this round.
- Today's Ramp Street (only the drive had it) goes. The map's Old Quarter pin (today the drive's s 1700) moves about 300 m to the old quarter on the new line.
- map3d: `tools/city.py` should place the drive by a two-point fit (pier, door), not as traced. Draw it dotted from s 115, rewrite route 3's description in `build.py`, and run PINCHECK.
- If the user would rather the map be exact than "to plan", the old straights could be lengthened about a tenth so the page lands on the line drawn (about 3.6 km). It would still cross downtown.

**Effect on story and other pages:**
- Aries is unchanged and still ends in the Long Pier's shed.
- Gemini still starts on Siberia's street, and the front is the same `KESSLER` front.
- Going Home, Scorpio and Libra are unaffected (Libra's Broadway is no longer driven on Friday).
- The Friday timeline's "12:40 in the pier shed" holds. The drive is about 1 min shorter.
- `siberia/` (the walked page) begins at the same door, with the car across the street, as before and now.

**Risks:**
1. Night-streets owns `routes/altair-to-siberia/**`, and `world.js`, `landmarks.js`, `files.txt` and the packed page all have **uncommitted edits right now**. Splice into those rather than checking out 98e8f65 files whole.
2. `dress.js` and the weather are keyed to today's metres. Every position needs moving, or pieces will stand in the road. Run fix-clipping's probe after.
3. The start's bay and bridge view comes from `ACITY` (Keep Up's city). If it stays for the first 400 m, `CITYMASK` must drop every Keep Up building inland, or they will stand in the old road. The road's own frame continues from Keep Up's frame at the shore, so they overlap from there. The other choice is to drop `ACITY` and use the old `backdrop()`, which loses the bridge from the quay.
4. Tests to rerun:
   - `node systems/test.mjs`;
   - `node routes/road-story.test.cjs` and `--drive` (it should run about 3.3 km);
   - the links chain Altair One → Aries → the drive → Siberia;
   - map3d PINCHECK.

## Smaller alternative (no road change, so no map yes needed)
- Keep today's line.
- Turn Ramp Street (0.55 km, only the drive has it) into the old Financial District with the old set pieces.
- Possibly move the gate up to Ramp Street's start, so Chinatown begins at about 1.1 km.
- Broadway and Canal Street stay shops (Broadway is Libra's street), so the drive stays 4.7 km.

## Side find
- At the Vallejo corner (today's s ≈ 1300, looking at the gate), a yellow **"24 HR GARAGE" sign reads backwards** across the street (`shots/friday-siberia` source frame `new-gate`; the frame is in the scratchpad and not kept). It is probably a Keep Up city (`acity`) sign seen from behind, so Libra may show it too. Not touched.
