# Audit: the roads and the joins between scenes (23 Dec 2026)

Scope: every hand-over in story order (`systems/friday.js`, `saturday.js`, `sunday.js`), which gate each drive leaves by, and whether roads that are meant to be the same road are the same in every page. Read from the route code and READMEs; checked on screen where it mattered. Screenshots are in `docs/polish/shots/roads/`. The shooter is `docs/polish/tools/roads/shoot.mjs`, run through the slot limiter: it loads a page with `?test` and moves the kit's camera to road metres. Other agents' road sweeps are reused where noted (`shots/friday/keepup-*`, `shots/sunday/aq-garage-*`, `shots/saturday/regents-*`).

No game files were changed.

---

## 1. Every join, in story order

OK means the next scene starts where, when and how the last one ended: same place, car, clothes, light, passengers. A page that plays several steps in one picture is one row per page; joins inside a page are not listed unless something breaks there.

| # | From step (page) | To step (page) | Verdict |
|---|---|---|---|
| F1 | `classroom` … `courtyard` (opening) | same page | OK: one walk, joined at doors. |
| F2 | `courtyard` (opening; crane from the car park to the tower) | `keep-up` (Keep Up) | OK. Same picture; the race starts 8 m outside the **Lodge Gate** = the city road (CAMPUS.md). |
| F3 | `keep-up` (911 at Altair's kerb, Aria's car behind, Vera's Ducati in the gap) | `altair-street` / `altair` / `leaving` (altair-one) | OK by code (`KERB` in `keep-up/route.js` is the street's). |
| F4 | `leaving` | `aries` (Aries) | OK: same kerb, the 911 where he left it, Aria 9 m behind. |
| F5 | `aries` (Long Pier, 12:40) | `cruise` (altair-to-siberia) | OK: in the run the cruise starts from the pier shed (`pierShed()`). |
| F6 | `cruise` (parked across from Siberia, 1:00) | `siberia` | OK. |
| F7 | `siberia` | `gemini` (Gemini; Marcus's bike from Siberia's bike door) | OK: same front (`routes/kessler-street.js`). |
| F8 | `gemini` (rolls to Siberia's bike door) | `going-home` (Siberia page, cine) | OK. |
| F9 | `going-home` | `race-home` (Going Home) | OK at the join (Porsche on Kessler Street, Theo beside it). **The road itself is not Keep Up's road** (finding B1). |
| F10 | `race-home` (parks in the Porsche's bay) | `service-entrance` → `bed` (opening) | OK: the school page's first picture is the arrival's last camera. In by the Lodge Gate, correct. |
| S1 | Friday end | `sat-morning` → `sat-quad` (opening) | OK. |
| S2 | `sat-quad` (crane over the car park) | `regents` → `crab-pot` (Regents) | OK. Out of the Lodge Gate, left at the fork, round the drive to the forecourt, out by the **Front Gates** = the bay road. Correct gate. Tower reads 10:52 from the handed-over clock. |
| S3 | `crab-pot` (camera turns to the open sea beside the moving car) | `coast-road` (Cancer) | OK: same `SEA` picture, same speed, Charlie 18 m behind, same clothes. |
| S4 | `cancer-after` (drive out, 2:50) | `vineyard-road` (Taurus) | Join OK. **The road between is wrong for the world**: a 1.2 km county road "east over the hills" from the coast, not up through mountains to an interior valley (finding A4). |
| S5 | `taurus-after` (table, the case) | `cake` (Sagittarius) | OK: same table half an hour on, Miss Sinclair and her Jaguar gone. |
| S6 | `sagittarius` race | `sagittarius-after` | Arrives by the **Front Gates** (right gate for the bay side), drives round to the bay. **But the climb from the bay is "School Hill", a third road up to the Front Gates**, and the compass on its boards contradicts Keep Up's (findings B3, A5). |
| S7 | `sagittarius-after` (5:16 PM sunlight, Eli in the car park) | `bt-card` (opening, 6:30 PM dusk) | Place OK. **Light jumps** 5:16 sun → 6:30 dusk under a held picture; the README admits it. Minor (C3). |
| S8 | `bt-out` (crane to the tower) | `libra-road` (Libra) | Gate OK (Lodge Gate, city road). **Destination wrong**: Beaumont Street is off the cliff road *before* Ascension Bridge (finding A1). |
| S9 | `libra-door` (front door, 7:58) | `libra` … `libra-leaving` (Beaumont) | OK (house frame `HF()` matches the door). |
| S10 | `libra-leaving` | `libra-steps` → `libra-race` (Libra) | OK at the door. The race goes over the bridge into the city (follows from A1). |
| S11 | `libra-race` (Orpheus kerb) | `scorpio-orpheus` (Scorpio) | OK: `ocity.js` is generated from Scorpio's Orpheus front. |
| S12 | `scorpio` (bike stops at Keep Up m 8479, by the column) | `leo-plaza` (Leo) | OK: same square, bike at `FAN.black`; Bianca has driven the Porsche over. |
| S13 | `leo` race | `leo-after` | **Breaks continuity with Libra**: the turn-round island is at Keep Up m 4807, eleven metres from Libra's Beaumont Street turn (m 4796), and Beaumont Street is not there (finding A1). |
| S14 | `leo-after` (23:59, cars at Altair's kerb) | `virgo-kerb` (Virgo, 1:00) | OK: Virgo's `KERB` copies Leo's `SLOT` (Leo's double-parked car moved to the kerb on purpose). |
| S15 | `virgo` race (Altair → Lodge Gate) | `virgo-gates` → `sat-home` (opening) | Gate OK. **Road is Going Home's, not Keep Up's/Leo's**: two hours after Leo's race over Keep Up's bridge, the same bridge and headland look different (finding B1). |
| U1 | `sun-car-park` (out by the Lodge Gate, the city road, 10:45) | `garage` (Aquarius, 12:00) | **Breaks.** The drive is not shown; the page opens on an empty "industrial street" of white boxes in a grass field at the foot of a mountain whose other side comes down onto Saturday's bay road. It is not the docks anyone has seen, and the Lodge Gate does not lead there (finding A2). |
| U2 | `aquarius-after` (Ellery Cove, Porsche by the Crab Pot) | `rivalry-terms` (Rivalry) | OK: same Cove (Aquarius lays Regents' metres with `OFF = 2800`). |
| U3 | `rivalry-after` (inside the Front Gates, Vera at the left pier, 5:05) | `capricorn-gate` (Capricorn) | Place and clock OK. **Different gates, different school, different sun**: Capricorn builds its own gates and a stand-in school, and a fork 265 m down the bay road that the Regents and Rivalry roads don't have. That same stretch is redwood forest on the Regents page and open oak grassland here (finding B2). |
| U4 | `capricorn-after` (down the far side, the city lit below, 7:58) | `elysium` (8:00) | Join picture OK. **Topology breaks**: the city is reached over a mountain from the school's bay road with no bridge, while on every night drive the city is only reached across Ascension Bridge (finding A3). |
| U5 | `elysium-stairs` | `observatory-road` (Pisces road; Elysium's kerb) | Join OK. **The old state road is built twice and differently**: it is Capricorn's descent at 6:20 and the Pisces road at 10:50 (finding B4). |
| U6 | `observatory-road` | `observatory` → `essay` | OK (README: Marina's car stops past the bay, the on-foot page has them side by side; small). |
| U7 | `essay` | `long-way-home` (Pisces) | Start OK (the observatory gate). **Leg order puts Saturday's coast on the city side of the bridge** (finding A6). |
| U8 | `long-way-home` (turnout short of the Lodge Gate, gate shut, Pembroke) | `gates` → `late-for-class` → `class` (opening/monday.js) | OK. Home by the Lodge Gate, correct. |

Gate check: every exit and return uses the right gate (Lodge Gate = city road: Keep Up, Going Home, Libra, Virgo, Sunday morning, the Long Way Home; Front Gates = bay road: Regents, Sagittarius, Rivalry, Capricorn). The one exit that goes by the right gate to the wrong place is Sunday's (U1).

---

## 2. Findings, worst first

Each finding says whether its fix **depends on the world-map reorganisation** (the atlas agent's map) or **stands alone**.

### A1. Beaumont Street is on the school side of Ascension Bridge, appears only on the Libra page, and Leo's race turns round in the same spot two hours later. (Critical; fix depends on the map only for the exact street, the move itself stands)

- **Page, step:** Libra `libra-road`, `libra-door`, `libra-steps`, `libra-race`; also Leo `leo`; Keep Up, Going Home, Virgo pass the place.
- **Evidence:**
  - `routes/libra/route.js`: `A.turn = 4796`, "on the shelf of Harbour Heights just short of Ascension Bridge, left off it into Beaumont Street". Keep Up's Harbour Heights is only metres 4720 to 4880, between the second tunnel and the bridge (`routes/keep-up/route.js` `A.t2b`, `A.br0`).
  - `shots/roads/libra-2-turn-piers.jpg`: the corner house of Beaumont Street at the foot of the bridge's towers, the city across the water. `libra-1-approach-turn.jpg`: the same corner from the cliff road.
  - `shots/friday/keepup-s04824f.jpg` (Friday 11 PM): the same headland is bare grass and pines. Nothing is there.
  - `shots/roads/leo-1-island-same-spot-as-beaumont-turn.jpg` (Saturday 11:50 PM, the same camera as `libra-2`): a roundabout island with a shrine, chevrons and ONE WAY boards. No corner house, no piers, no street. `routes/leo/line.js` `LN.kt = 4807`: the island is 11 m from the Beaumont turn. Leo's `files.txt` doesn't load `../libra/headland`, and Going Home and Virgo have their own headland with a toll plaza (B1).
  - `systems/saturday.js` objective "13 Beaumont Street, Harbour Heights", `PLAY.html` "Out by the Lodge Gate to Harbour Heights".
- **What the user wants:** the townhouses across the bridge, in a very nice part of the city, looking much better.
- **Fix (stands alone):** put Beaumont Street on **Signal Hill**, on the city side. `routes/libra/hill.js` already builds Signal Hill at the far end of the bridge (Keep Up m 6200, the tram route climbing right), with "Beaumont Street's stone, tall houses with iron balconies, lanterns", and the Libra race already runs over it.
  1. `routes/libra/route.js`: drop `MBENDS`' turn at 4796. Let the drive (`ML`) follow Keep Up's line over the bridge to the ramp (6200), then turn off up Signal Hill along `hill.js`'s line, with number 13 near the top and a view back over the bay to the bridge. `A.turn`, `A.street`, `A.kerb`, `A.house`, `finish` move. Leave `headland.js`'s old quarter out of `files.txt`.
  2. `routes/libra/street.js` / `HF()`: re-anchor the house frame on the new kerb. The Beaumont page (`beaumont/`) is unaffected; it only needs the hand-over picture.
  3. `routes/libra/lines.js`: the race to Orpheus no longer crosses the bridge. Keep a choice of two ways down: down Signal Hill's tram street, or down the back of the hill and along the harbour (`RACE.LH` / `RACE.LB` already split at 6200, so the existing city halves can be kept and the bridge half dropped). Bianca's pace (`K10`) needs retuning on the shorter race.
  4. Clock: the drive gets about 1.6 km longer (bridge plus hill), about a minute at a cruise. 7:25 to 7:58 still fits.
  5. Text: `systems/saturday.js` (`libra-road` objective, the comment block), `PLAY.html` ("to Harbour Heights" becomes e.g. "over the bridge to Signal Hill"), `writing/STORY-READ.md`. No dialogue line names Harbour Heights.
  6. Leo's island can stay at Harbour Heights (a lay-by on the school side is a good turn-round), and Keep Up, Going Home and Virgo then agree with every other page.
- **Art (for the art agents):** `libra-4-beaumont-st.jpg` and `libra-5-number13.jpg` show one stone facade repeated the length of the street, a blank wall closing the west end (`libra-5`, left), and the guests' cars standing in the lane. On the hill it wants varied houses (bays, stoops, different heights and colours, the Pacific Heights look), trees in the pavement and the bay below.

### A2. Naomi's garage "by the docks" is not at any docks the game has, and the Lodge Gate does not lead to it. (Critical; depends on the map)

- **Page, step:** opening `sun-car-park` → Aquarius `garage`, `aquarius`, `aquarius-after`.
- **Evidence:**
  - `writing/sunday/SCRIPT.md` 223, Vera: "Noon, at her garage. By the docks." Gemma on Saturday: "He rode one of my bikes round the docks" (Port Aurelia's docks, Gemini). `writing/sunday/README.md` 138 planned it as "Siberia's shell in white".
  - `routes/aquarius/route.js` header: the garage is "in the light-industrial strip at the foot of the mountain", and the road goes "up the inland face … down the bay side to join the bay road at Hale Farm". So it is on the inland side of a mountain that drops to Saturday's bay road, not in Port Aurelia and not across the bridge.
  - `opening/sunday.js` 14: "He gets in and drives off by the Lodge Gate, the city road." The 10:45 to 12:00 drive is never shown, and the page opens at Aquarius metre -700.
  - `shots/sunday/aq-garage-00-start.jpg`, `aq-garage-11-docks-east.jpg`: plain white boxes on an open grass field, one bare pole, two toy cranes and a few containers on an open sea horizon. Nothing reads as docks, or as Northern California.
- **Fix (recommended, needs the map):** put Naomi's garage in **Port Aurelia's docks**, on Kessler Street near Siberia, as the script meant. Reuse `routes/kessler-street.js` and Gemini's yards, cranes and sheds by day (the Gemini/Scorpio docks pieces are built with `KU`-style borrowing already).
  - The drive in: Lodge Gate → Blackwood Pass → tunnels → Ascension Bridge by day → the docks. Or start the page at the bridge's city end with the clock run on (`runClock`), the way Keep Up joins 11:00 to 11:20.
  - Aquarius race: from the garage up the city's hill road (Signal Hill or the mountain behind the docks) to a summit lay-by with "the whole bay, and the bridge" (`the-view`, already in the script).
  - `aquarius-after`: the ride down goes back over Ascension Bridge and down under its north end to Ellery Cove, which gives the user's "coast road under the bridge" on screen. 3:20 to 4:00 PM leaves room.
  - **Alternative if the map keeps the mountain:** make it a working harbour (boatyard, fish dock, a small container quay with a proper apron, fences, rail spur) at Ellery Cove's end of the bay road. Change `sun-car-park` to leave by the **Front Gates** (bay road), and change Vera's line to "by the harbour".
- **Stands alone either way:** the garage street needs real dockland (quay edge, bollards, chain-link, rail tracks, stacked containers at scale, gantry cranes at true size, warehouses with signage, puddles, gulls), not boxes on grass. That is for the art agents, with `routes/aquarius/mountain.js` `industry()` as the place.

### A3. The city is reached two ways that cannot both be true. (High; depends on the map)

- **Page, step:** Capricorn `capricorn-gate` (out of the Front Gates, the bay road, "over the hills"), `capricorn-after` (down the far side "into the city"), then Elysium. Against Keep Up, Going Home, Libra, Virgo, Leo, where the city is only across Ascension Bridge.
- **Evidence:** `routes/capricorn/README.md` road table: Front Gates (-4250) → fork (-3985) → hills → lane → gatehouse → Conrad's road → top → the old state road down the north-east face → "the city's first street". No bridge. Keep Up's sign at the top of the pass: `panel(0,'Port Aurelia 9','SOUTH ↓')`, and the only way into the city is the bridge (4880 to 6170).
- **Fix options (for the map agent to choose):**
  1. **The far side comes down to the bridge.** Capricorn's descent ends at Harbour Heights, at the bridge's north end. The hand-over at `HAND_S` 6300 already looks out over the lit city; make that view across the water, the bridge's lamps in it. Elysium stays in the city. The Pisces road (U5) then has to cross the bridge too: give it more clock (10:50 to 11:10) or start it at the bridge.
  2. **Elysium is on the north shore,** at the water under the bridge's north tower ("the stairs, over the water"), with the city lit across the bay. Then Capricorn's descent and the Pisces road both stay on the school side and need no bridge. Cheapest in code: Capricorn's 6681+ "city's first street" becomes the shore lane under the bridge.
- Either way, `observatory/sky.js` (city "far below to the north-east", ridges between) should agree with Capricorn's descent (city 1.8 km down the far side).

### A4. The vineyard is not "in the interior beyond the north coast and the mountains". (High; depends on the map)

- **Page, step:** Cancer `cancer-after` drive out → Taurus `vineyard-road`; Sagittarius race.
- **Evidence:** `routes/taurus/route.js`: the drive is `roadStart -1500` to the gate at -330, "the county road from the coast, heading east over the hills", gentle grades, 2:50 to 3:00. Sagittarius goes the other way: "Arroyo Grade: a dry canyon down to the sea … 230 m down", then Highway 1. So the vineyard is about 230 m above a coast it is 2 km from. That is a coastal terrace, not an interior valley behind a range.
- **What the user wants:** north coast and lighthouse → keep going → up through the mountains on the other side, around the mountain → the interior → the vineyard.
- **Fix:** lengthen `vineyard-road` into a real mountain crossing: from the coast end of the county road, up a grade through the coast range (redwoods and fir on the sea side, then oak and chaparral, a summit cut), round the shoulder of a named mountain, and down into a wide valley floor of vine blocks with the ranges beyond (`far()` in `taurus/land.js` already draws them). Clock 2:20 to 3:00 (Cancer's drive out already runs the clock to 2:50; start the hand-over earlier). Sagittarius' Arroyo Grade should be the **same crossing driven back**, so the user sees the same summit cut and the same mountain twice. Today it is a different canyon.
- **Stands alone:** none. The road length and the time are tied to the map.

### A5. The compass disagrees between the night roads and the coast. (High; depends on the map)

- **Evidence:**
  - Keep Up / Libra pass board: Port Aurelia **SOUTH**.
  - Aries board on the waterfront: "Ascension Br. **NORTH BAY** ↑". Consistent with Keep Up: the city is south of the bridge.
  - Sagittarius (`routes/sagittarius/build.js` 21, 25): the junction board reads "← 1 SOUTH Monterey · 1 NORTH Bay Bridge →", and "1 NORTH · BAY BRIDGE · CITY". The race goes **north** along the coast, round a headland into the bay and up to the school without crossing a bridge. `coast.js`: "the coast going on north beyond the bay's mouth … across the bay the city … and the long bridge". That puts the vineyard coast **south** of the bay mouth, on the city's side, and the school on the bay's south shore.
  - The user's picture: the lighthouse is on the **north** coast, the school side, Marin-like.
- **Fix:** one compass for the whole world. If the map follows the user (school and coast north of the strait, city south), flip Sagittarius: Highway 1 runs **south** toward the bridge and the school, the sun on the right over the sea, the boards read "1 SOUTH · Ascension Bridge · Port Aurelia" and "1 NORTH · Mendocino" (or similar). `SUNH` in `sagittarius/day.js` swaps side. The race road can stay as built; only the boards, the sun and the far scenery (`horizon()` in `coast.js`: the city should be ahead, past the school, not across the bay mouth to the side) change.

### B1. Ascension Bridge, the headland and the Blackwood tunnels and pass are two different roads. (High; stands alone)

- **Pages:** Keep Up (Fri 11 PM), Libra (Sat 7:25 PM), Leo (Sat 11:50 PM) build them from `routes/keep-up/{pass,tunnels,bridge}.js`. Going Home (Fri 3:16 AM), Virgo (Sat 1:35 AM) and the Long Way Home legs 5 and 6 (Mon dawn) build them from `routes/going-home/landmarks.js`. The player drives them alternately: down by one, home by the other, on both nights.
- **Evidence (same places, two builds):**

  | | Keep Up / Libra / Leo | Going Home / Virgo / Pisces |
  |---|---|---|
  | Bridge | red towers with white Gothic stone pylons lettered ASCENSION / BRIDGE at the north end (`shots/friday/keepup-s04824f`, `keepup-s05262`, `roads/libra-2`) | plain red towers, no pylons, concrete parapets (`roads/gohome-2-bridge-mid`, `gohome-7-lookback-bridge`) |
  | North end | Harbour Heights: open grass headland, pines, stone parapets, 160 m | Headland Road: a redwood cut, concrete barriers and a **toll plaza** (`gohome-3-headland-toll`), 310 m |
  | Tunnels | ornate stone portals with towers and lamps, ferns (`keepup-s03508`); 530 m and 440 m, Widow Gorge between | plain arch in a sheer rock cut (`gohome-4-tunnel-portal`); 280 m and 200 m |
  | Pass | 3.2 km: Raven Cut, Widow Creek bridge, Lantern Point vista, the Giants, the trestle | 2.4 km, none of those named places (grep finds none in `going-home/landmarks.js`) |
  | Lodge Gate to bridge's far end | 6.17 km | 3.71 km |
- **Fix (stands alone):** make Going Home's road Keep Up's road run backwards, as Going Home already does for the last 400 m (`school.js`) and Leo does for the whole city (`ku.js`: Keep Up's line read the other way, `x = -kx`). Concretely: in `going-home/files.txt` load `../keep-up/pass`, `tunnels`, `bridge` and a `ku.js`-style alias, and lay Going Home's line on Keep Up's from the city ramp (6200) to the gate (392), reversed. That also fixes Virgo and Pisces legs 5 and 6, which borrow Going Home's. Then:
  - `ROUTE.limit` (143 s) needs re-measuring: the road gets about 2.5 km longer.
  - Vera's `VK` pace table in Virgo needs re-measuring.
  - Pisces `JB` (560) must move.
  - Either drop the toll plaza or add it to Keep Up's Harbour Heights (`keep-up/tunnels.js` `tunHeadland()`). One headland, one look.
- **Cost:** significant (three pages share it). Worth it: the user drives this road five times.

### B2. The road outside the Front Gates is built four ways, and on Sunday the school's redwoods are gone. (High; stands alone)

- **Pages:** Regents (Sat 11 AM, down), Sagittarius (Sat 5:10 PM, up), Rivalry (Sun 4:30 PM, up, Regents reversed), Capricorn (Sun 5:05 PM, down).
- **Evidence:**
  - Regents and Rivalry: gates at s 356, then Chapel Grade, the Elbows, Sawmill Creek, Abbey Grove, Gull Point, Hale Farm, Shore Road, Ellery Cove.
  - Sagittarius: up from the bay by "School Hill: two hairpins up through redwoods". The README admits "The climb from the bay to the gates is not the Regents road".
  - Capricorn: its own gates (`gates.js`), "the school beyond the gates is a stand-in … not the shared campus model", and a **fork 265 m outside the gates** (`M.fork`, "where a stub of the bay road goes on down towards the cove") that the Regents and Rivalry roads do not have (no fork or junction in `regents/route.js`, `places.js`, `rivalry/route.js`).
  - Capricorn picks up from the Rivalry at the same minute and the same pier, so the change of gates, school and sun lands at a join.
  - Screenshots: `shots/roads/gates-*` (see the section "Front Gates, four pages" below). 265 m outside the gates the Regents road is deep redwood forest, while Capricorn's is open oak grassland (`gates-regents-3` against `gates-capricorn-3`). The three avenues differ in lines, fences, trees and piers.
- **Fix (stands alone):**
  1. Capricorn: build the gates, the avenue and the school with the shared `schoolByDay({only:'front', avenue:392, gates:392})`, as Sagittarius does (`sagittarius/school.js`), and lay its first 265 m on the Regents' line reversed (Rivalry's `OLD(s)`). Give the Regents and Rivalry pages the fork at that metre: a side road leaving the bay road with a board ("Blackwell Mountain Rd"). The Sun-at-5:05 light should start from Rivalry's.
  2. Sagittarius: the climb from the shore should be the last 1.4 km of the bay road (Shore Road → Hale Farm → … → Chapel Grade → gates), as in the Regents reversed. Or, if School Hill stays, it must join the bay road below the gates at a junction both pages show. Cheapest: lay Sagittarius 8000 to 9440 on Rivalry's line (it already climbs the same road to the same gates).

### B3. Sagittarius doesn't pass anything the morning passed. (Medium; depends on the map)

- **Evidence:** the evening race goes along a coast and into the bay to the Front Gates without passing the Solarium, the lighthouse, Ellery Cove or the bay road's landmarks seen that morning. Its coast (Salmon Creek bridge, Gull Rock gas) is a different coast from Cancer's (Gull Bluff, Cypress Point).
- **Fix:** follows A4 and A5. Once the vineyard is in the interior, the way back to school is the same mountain crossing, down to the north coast at the lighthouse, past the Solarium and Ellery Cove, and up the bay road to the Front Gates. Sunset over the sea the whole way. If that's too long for a race, end the race at the coast and let `runClock` carry the bay road as a drive.

### B4. The old state road (Capricorn's descent, the Pisces road) is built twice and differently. (Medium; stands alone)

- **Evidence:**
  - Capricorn: 4535 to 6681, ten bends, about 280 m down, the upper gate at 4575, the top about 445 m above the sea (gatehouse 21 to 47 m plus 398 m of climb).
  - `observatory/road/world.js`: from Elysium's street, four legs and three hairpins (`PLAN`), about 1.65 km at about 10 % (about 150 m of climb), the upper gate at 1909.
  - Same road, same gate, same dome, four hours apart; different length, height and shape. The dome is also built three times (Capricorn top, Pisces road, the observatory page).
- **Fix:** export Capricorn's descent the way `mountain.js` exports `MTN` (say `OLDSTATE` with `pts`), and lay the Pisces road on it reversed from Capricorn's `HAND_S` / city end. Keep the fog. Use one dome builder, or at least the same proportions and the same red-gold window.

### A6. The Long Way Home puts Saturday's coast on the city side of the bridge. (Low-medium; depends on the map)

- **Evidence:** `routes/pisces/world.js` `LEGPLAN`: the mountain → fog → the docks → the pier shed → the waterfront → a tunnel through the headland → **the coast** (Coralie's beach, Grant's gate, Alexander's GT) → sea fog → **the bridge approach on the city side** → the bridge → the tunnels → the pass. The coast and the vineyard gate are school-side places (A4, A5), so driving them before crossing from the city is backwards. The fog joins excuse a jump; they don't excuse the order.
- **Fix:** swap legs 4 and 5: waterfront → bridge (with the dawn on it) → off at the north end under the bridge (join in the bridge tower's shadow, as `writing/sunday/SCRIPT.md` 985 already offers) → the coast → sea fog → Blackwood tunnels → pass → Academy. `clockAt` and the dawn keep their order.

### C1. Two spellings, one place. (Low; stands alone)

"Harbour Heights" (Keep Up, Libra) and "Harbor Heights" (Leo README and boards); "harbour wall" (Aquarius, Rivalry) and "Hill or harbor" (PLAY.html). Pick one; the rest of the game writes British "harbour", "kerb".

### C2. Sunday morning's drive to the garage is never seen. (Low; follows A2)

10:45 to 12:00 is covered by a held picture from the car park to an unknown street. Once the garage has a real place, start Aquarius with a short run-in that shows where you are (the bridge, or the docks' gate with a name board), as Keep Up's opening does.

### C3. The light jumps at Sagittarius → Black Tie. (Low; stands alone)

`routes/sagittarius/README.md`: "The light is still 5:16 PM when it hands over to the school page at 6:30 PM dusk; the held picture covers the change."

- **Fix:** let the last camera hold (Eli looking up at the gatehouse arch) while the sun sets, using the page's `SUNE` ramped toward dusk over 3 to 4 s. Or hand over at 5:16 and let the school page run its clock from 5:16 to 6:30 in its first shot, as `room` does on Friday.

### C4. One bridge, two colours. (Low; stands alone)

The far-off Ascension Bridge on the day pages (`routes/regents/places.js` `far()`, also copied into Rivalry and Aquarius) is pale grey (`pale=[.64,.66,.66]`). Sagittarius draws it red-orange, and every night page red. It should be red everywhere (international orange), with the white Gothic pylons if B1 settles on Keep Up's bridge.

### C5. Beaumont Street ends in a blank wall. (Low; follows A1)

`shots/roads/libra-5-number13.jpg`, left background: the west end of the street is a flat stone plane with no houses, sky or turn. If the street moves to Signal Hill, make sure both ends lead somewhere (a cross street, the hill's crest with the bay beyond).

---

## 3. Front Gates, four pages

Same camera intent on each page: about 265 m outside the gates looking back at them, and from inside the gates looking out.

| Page (time) | Inside the gates looking out | 265 m outside |
|---|---|---|
| Regents (Sat 11 AM) | `gates-regents-2-inside-looking-out.jpg`: double yellow line, white rail fence on one side only, gold maples, slender redwoods, low stone wall and piers | `gates-regents-3-265m-out-ahead.jpg`: **deep redwood forest**, guard rails, chevrons, ferns, going down. That is right |
| Sagittarius (Sat 5:15 PM) | `gates-sagitt-2-inside-looking-out.jpg`: no centre or edge lines, no fence, lumpy brown round "maples" (they read as oaks), dense redwoods, the piers barely show | the climb up from the shore ("School Hill"), not the bay road (`gates-sagitt-1-outside-looking-up.jpg`) |
| Rivalry (Sun 4:30 PM) | not shot: the shooter's `at()` fails on this page's reversed line. The road is the Regents' reversed (`OLD(s)`) | same as Regents |
| Capricorn (Sun 5:05 PM) | `gates-capricorn-2-inside-looking-out.jpg`: white rail fences **both** sides, different trees (tall, mottled, wilted-looking), different piers and lamps, a pink sky | `gates-capricorn-3-fork-ahead.jpg`: **open grassland with round oaks, no redwoods**, a stub road on the right. The same 265 m was redwood forest in the Regents' picture the day before |

This is the user's complaint about the school "in some renderings completely surrounded by redwoods … in others just normal trees", on a road. Capricorn's first 265 m (`routes/capricorn/route.js` `M.gate` to `M.fork`, scenery from `capricorn/land.js` `country()`) must be the Regents' redwood road, with the grassland starting only after the fork and well down the hill.

Also from these runs:
- `gates-capricorn-4-handover-city.jpg` (6300 m, test-mode daylight): the city lies on the plain at the foot of the grass hills, reached without water or a bridge. That is A3.
- `gates-sagitt-4-hwy1-junction.jpg`: the junction with Highway 1 is a bare grass bend with the sea ahead and no board in view from the chase camera.

---

## 4. Fixes by dependency

**Depend on the world map (do after the atlas agent's map is agreed):**
- A2: where Naomi's garage is, and which gate Sunday morning leaves by.
- A3: whether Capricorn's far side comes down at the bridge, or Elysium moves to the north shore.
- A4: the mountain crossing to the interior vineyard (Taurus drive, Sagittarius' first 2.4 km).
- A5: one compass. Sagittarius boards, sun side, far scenery.
- A6: the order of the Long Way Home's legs.
- B3: Sagittarius' way back past the morning's places.
- A1's exact spot on Signal Hill (the move across the bridge does not wait).

**Stand alone (can start now):**
- A1: move Beaumont Street across the bridge to Signal Hill (`hill.js` is already there), retune the Libra race, change the three text mentions. Leo's island stays.
- A2's art half: the garage's surroundings must read as docks, wherever they end up.
- B1: one Blackwood Pass, one set of tunnels, one headland, one Ascension Bridge. Going Home, Virgo and Pisces borrow Keep Up's, driven backwards.
- B2: one road outside the Front Gates, the shared school and gates in Capricorn, the fork shown on the Regents and Rivalry roads.
- B4: one old state road, one dome.
- C1 to C5.

## 5. What was not checked

- Start and end shots were not taken for every road page: the browser slots were mostly full, and other agents' sweeps already cover Keep Up, the Regents and Aquarius. Shot here: Libra, Leo, Going Home, Regents, Sagittarius, Capricorn. Rivalry failed in the shooter (its reversed `at()`), and the Rivalry road is the Regents' reversed.

- The Elysium and observatory pages on screen (not racekit, so the shooter doesn't drive them). Checked from code only.
- Altair's front is built separately by Keep Up (`city.js`), altair-one, Aries (`marlowe`), altair-to-siberia, Virgo (`street.js`) and Pisces leg 3. The READMEs say they match. I did not compare them on screen; the Friday agent's shots are the place to look.
- Clothes: by code, Eli is in last night's clothes until Cancer's cabins, in Day clothes for Taurus and Sagittarius, black tie from Black Tie to Virgo (`elitux`, then `eliopen` once the tie comes off at Scorpio), and in the same `Eli_Day` outfit again all Sunday (`v_eli` at the garage, `w_eli` at Rivalry and Capricorn). Wearing Saturday's outfit again on Sunday may be meant; it is worth one question to the user.
