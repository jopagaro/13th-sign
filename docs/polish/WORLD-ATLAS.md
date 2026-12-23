# World atlas: one map for the whole weekend

Audit wave, 23 Dec 2026. Nothing in the game was changed. Two renders:

- `docs/polish/map/world-current.png`: every road traced from its own code and set down in one frame, with the 12 contradictions ringed.
- `docs/polish/map/world-proposed.png`: v1 of the proposed world.
- `docs/polish/map/world-proposed-v2.png`: **v2, the current proposal** (v1 plus the user's corrections of 23 Dec; see §0). The script is `docs/polish/tools/atlas/render_v2.py`.

Frame: campus kilometres from `docs/CAMPUS.md` (x east, y north, origin the quad's armillary). Tools, all under `docs/polish/tools/atlas/`:

| tool | what it does |
|---|---|
| `trace.cjs` | runs each road page's own `route.js`/`world.js` in a node vm with stubs and samples `at(s)` every 10 m → `data/<page>.json` (marks, sections, length, points). `node docs/polish/tools/atlas/trace.cjs [page…]` from the repo root. All 18 road pages trace. |
| `frames.py` | sets each page down in the campus frame where the story hands over to it → `data/world-current.json` |
| `render_current.py`, `render_proposed.py` | the two PNGs (matplotlib; `common.py` has the shared helpers) |
| `quick.py` | small multiples of each page's own road → `docs/polish/shots/atlas/quick.png` |

How the pages share frames now: Keep Up, Libra, Leo, Virgo (copy of Going Home) and Scorpio's downtown sit on Keep Up's line; the Regents, the Rivalry and Aquarius share the Regents' frame, which `docs/map/mountain.py` already ties to the campus (Front Gates at Regents s=356). Every other page has a frame of its own and was set down at its hand-over point with its own heading.

---

## 0. v2: the user's corrections (23 Dec), which override §3–4 where they differ

The user approved v1 with these changes. Pages are being changed against v2 now.

1. **Beaumont Street across the bridge, in Harbour Heights**: kept from v1.
2. **Naomi's garage**: kept where it is, at the boatyards at the bottom of the pass. It should read as a rural boatyard garage, not a container port. Garage Day's drive in (scene 17) is now Lodge Gate → down the pass → a lane to the boatyards, not round by the Cove.
3. **Much more coast between Ellery Cove (the Crab Pot) and the bridge.** The coast road leaves the Cove, goes round the East Head, past the boatyards' inlet, then along the cliffs to the bridge.
4. **The coast road passes right under the bridge's north approach, just below Ascension Head.** It has to agree with Keep Up's view there: the tunnel mouth coming out of the mountain and the headland. Fix-satday's `routes/cancer/bridge.js` (a bridge over Cancer's coast road) is right in principle. Check that its position matches this.
5. **Then a short Big Sur stretch** just west of the bridge: the road cut into steep cliffs above the surf, with cypress, sea stacks and fog. That is the look the coast has in the game now. After about 1.5 km it is **back to the gold hills** of v1, through Cypress Point to **the Solarium** and **the lighthouse**, and on up round the mountain into the valley and the vineyard (Taurus, Sagittarius as in v1).
6. **Libra's 10 PM race no longer forks at the bridge's end.** It is a new route from Beaumont Street with a choice of two city neighbourhoods, neither of which uses the bridge. On the map: **over Signal Hill** (the hill way along the crest) or **down through Lantern Row** (the flats south of the Heights), both ending at Orpheus. The bridge's end is now a plain junction, with no HARBOR / SIGNAL HILL fork gantries.
7. **Downtown moved to match the game: SW of the bridge foot** (Altair, Orpheus, Siberia and the docks where Keep Up, Scorpio and Gemini build them; no city page moves). See `map/world-proposed-v2b.png` and the 3D map.

### v2 check list: what the player should see, scene by scene

| # | scene | what the road should show under v2 | in the game now |
|---|---|---|---|
| 1 | Keep Up | pass in redwoods → tunnels → out at Ascension Head → bridge → downtown | ✔ (the Harbour Heights label becomes Ascension Head) |
| 5, 16 | race home, Virgo | the same in reverse | ✔ |
| 6 | Regents | Front Gates → redwood grade → Hale Farm → the Cove; the bay below to the right | ✔ road. ✗ `routes/regents/places.js` paints the city and the bridge close across the water from the Cove. The bridge should be a far glimpse to the south-west at most, with the city faint beyond it. |
| 7 | the coast road | Cove → East Head → boatyards → **under the bridge** below the tunnel mouth → Big Sur cliffs → gold hills → Solarium | partial: Cancer's coast road has a bridge now (`routes/cancer/bridge.js`). Check that it comes after a long run of coast, not right outside the Cove; Big Sur stretch first, then gold. |
| 8 | Cancer | Solarium → Cypress Point → lighthouse on the open sea; the bridge behind, to the east | check `routes/cancer/places.js`/`world.js` far views |
| 9–11 | road inland, Taurus, Sagittarius | as v1 | ✔ (Sagittarius' signs and "Bay Road" label as §4 row 7) |
| 12 | drive to dinner | bridge → bridge's end → up Harbour Heights → #13 | ✗ until Libra's turn moves (row 1) |
| 13 | Libra race | #13 → Signal Hill **or** Lantern Row → Orpheus, no bridge | ✗ new route needed (row 1) |
| 17 | Garage Day | pass → lane → boatyards | ✗ not played |
| 18 | Aquarius | boatyards → Vista Point (the bay and the bridge to the south-west) → summit → Hale Farm → Cove | ✔ view. Garage dressing: rural, not a container port. |
| 20–22 | Capricorn, far side, Pisces road | as v1 | ✗ as §4 rows 5 and 8 |

---

## 1. Places: where they are now, where they go

"Now" is where the page(s) put it once set down in the campus frame (km). "Proposed" is the map in `world-proposed.png`.

| place | pages that show it | now (campus km) | proposed |
|---|---|---|---|
| Redwood Academy (quad) | campus, regents, keep-up, libra, capricorn (stand-in box), sagittarius | (0, 0); height 270 m (campus), 260 m above the Cove (Regents), 160 m (Sagittarius), 42 m (Capricorn) | (0, 0), ~270 m, in redwoods on every page |
| Lodge Gate | keep-up, libra, going-home, virgo, pisces | (0, -0.057) | same; the **city road** |
| Front Gates | regents, rivalry, sagittarius, capricorn | (0.43, -0.01) | same; the **bay road**, plus the fork to School Hill / the hills |
| Summit Gas | keep-up (s 545), observatory terrace sees "the gas station" | (-0.02, -0.59) | same |
| Blackwood Pass, Raven Cut, Widow Creek, Lantern Point, the Giants | keep-up, libra, going-home, virgo | the pass, 0.4–2.6 km south of the school | same |
| Mountain tunnels 1 and 2, Widow Gorge | keep-up, libra, leo, going-home, virgo, pisces | (0.13, -2.65) to (-0.45, -3.4) | same |
| "Harbour Heights" (north end of the bridge) | keep-up sections, leo (island board, sections), libra (Beaumont Street shelf) | (-0.51, -3.50) | **renamed Ascension Head**: the overlook and Leo's roundabout. The name Harbour Heights moves to the city. |
| Beaumont Street, #13 (Bianca's) | libra drive and race, beaumont, beaumont-street | (-0.53, -3.76): on the school side, 84 m before the bridge | **across the bridge**, on the crest of Harbour Heights above the Marina, ~(0.45, -5.7) |
| Ascension Bridge | keep-up, libra, leo, going-home, virgo, aries, pisces, regents (far shore), aquarius (Vista Point) | Keep Up (-0.53, -3.66 → -4.95); Going Home lands it 1.5 km NE of the school; Aries 3.7 km from Keep Up's | Keep Up's: north–south over the Strait at x ≈ -0.53 |
| Signal Hill | libra (hill.js, race fork), leo gantry | at Keep Up s 6200, the bridge's south end, "the last of Harbour Heights' old streets" | east of Harbour Heights, between it and downtown, (1.15, -6.0) |
| Altair / Marlowe Street | keep-up (8900), altair, altair-street, aries, altair-to-siberia | (-2.27, -6.22) | downtown, (1.6, -6.0) |
| City Hall square, Union St, Meridian St | keep-up, leo, scorpio | Keep Up 7075–8470 | downtown |
| Orpheus | libra race end, scorpio start | Keep Up's downtown | downtown, (1.8, -6.25) |
| Waterfront: Embarcadero, Pier Row, Ferry Terminal, Corinthian Basin, Cannery Market, Seawall, Long Pier | aries | south-west of Altair, Aries' bridge at (-1.98, -8.7) | the city's north shore, east to west, under the bridge's south foot |
| Old Quarter, canal drawbridge, Warehouse Row | altair-to-siberia | south of Altair | south-east of downtown, toward the docks |
| Siberia, Kessler Street, the docks (Gemini lap, CT5, North Yard, Coal Road tunnel, Refinery Rd) | siberia, altair-to-siberia, gemini, scorpio, going-home, virgo, pisces | (-2.3, -8.6) | the city's south-east docks, (3.35, -8.2) |
| Elysium | elysium, observatory/road start, sunday script ("In the city") | beside Capricorn's "city", 2.3 km **north** of the school | the Marina by the bridge's south foot, (0.0, -5.25) |
| Hale Farm, Gull Point, the Elbows, Shore Road | regents, rivalry, aquarius | (1.72, 0.22) etc. | same |
| Ellery Cove (the Crab Pot) | regents, rivalry, aquarius, cancer (coast road start), sagittarius (signpost) | (3.23, 0.82) | same |
| Naomi's garage | aquarius (garage.js, mountain.js), sunday script "By the docks" | (1.17, -2.40), 54 m up, on the bay shore, dressed as a container port | same spot, **re-dressed as the Boatyards** (old shipyard; Sausalito's Marinship) |
| Vista Point | aquarius (3160, whole bay and bridge); sagittarius roadside VISTA POINT board | (1.54, -0.61), and again on the coast highway | Aquarius' only. Sagittarius' board becomes "Gull Rock turnout" or similar |
| The Solarium, Gull Bluff, dentist, Cypress Point, lighthouse | cancer | carried on from the Cove: (4.2, 1.34), lighthouse (3.26, 0.84) i.e. beyond the Cove on the **bay** | the north coast west of the bridge: Solarium (-2.0, -3.9), lighthouse at the tip (-3.85, -4.25) |
| Sterling Vineyard, Taurus lap | taurus, sagittarius | (1.84, 6.09), 6 km north of the school | interior valley west of Blackwell's Mountain, (-3.15, -2.15) |
| Highway 1 junction, Salmon Creek, Gull Rock gas | sagittarius | (2.93, 4.33) and the highway south of it | west coast, (-4.95, -1.3), highway north along the ocean |
| School Hill, "the Bay Road" | sagittarius | north-east of the school | School Hill climbs from **the North Bay** (an ocean inlet north of the school) to the fork outside the Front Gates |
| Conrad's gatehouse, 31 corners, the dome (observatory), upper gate, old state road | capricorn, observatory, observatory/road, pisces | gatehouse (3.1, 2.28), dome (1.17, 2.57) 432 m, north of the school | Blackwell's Mountain, west of the pass: gatehouse (-2.75, -0.45), dome (-1.6, -1.3) 440 m; old state road down the SE face to Ascension Head |
| Capricorn's "city's first street" | capricorn far side | (-0.61, 2.71) | gone: the old state road comes down at Ascension Head, the city is over the bridge |
| Coralie's beach, Grant's gate and dogs, Alexander's GT (Long Way Home leg 4) | pisces | coast between the city waterfront and the bridge north | the city's ocean beach, west of the Presidio, through the headland tunnel |

---

## 2. Contradictions (ringed on `world-current.png`)

1. **Beaumont Street is on the school side of the bridge.** `routes/libra/route.js` turns off Keep Up's road at 4796, 84 m short of Ascension Bridge, onto a shelf it calls Harbour Heights. The user wants the townhouses in a very nice part of the city, across the bridge. Libra's own `hill.js` already calls Signal Hill (at the bridge's city end) "the last of Harbour Heights' old streets", so the page half-agrees with the user.
2. **"Harbour Heights" names the bridge's north end** in Keep Up and Leo (the green board "Harbor Heights · ROUNDABOUT · BACK TO DOWNTOWN" in `routes/leo/places.js`); Going Home and Virgo call the same stretch Headland Road.
3. **Naomi's garage is "by the docks" but on the school side.** Aquarius shares the Regents' frame, so its yard is 2.4 km south of the school on the bay shore, yet `routes/aquarius/mountain.js`/`garage.js` dress it with container cranes, and "the docks" everywhere else is Port Aurelia's (Gemini, Scorpio, Siberia). The drive from school to it is not played. This is the "makes no sense" the user felt.
4. **Going Home is not Keep Up the other way.** Set down at the Lodge Gate, its bridge lands 1.5 km NE of the school and Kessler Street by Ellery Cove; its city is 0.5 km of approach where Keep Up has 2.6 km of downtown. (It reads fine at speed; it only matters if the map is shown.)
5. **The Saturday loop does not close.** Sagittarius, set down at the Front Gates, puts the vineyard 6 km north of the school; Cancer, carried on from the Cove, puts the Solarium and lighthouse past the Cove on the bay; Sagittarius' junction says the highway goes south "to the Solarium and Ellery Cove".
6. **Three heights for the Front Gates.** Regents 260 m above the Cove; Sagittarius 160 m above its bay; Capricorn 42 m above the sea, with a stand-in box school (`routes/capricorn/gates.js`).
7. **Capricorn comes down into a city that is not Port Aurelia.** Its far side ends at "the city's first street" north of the school, then joins Elysium "in the city"; Port Aurelia is 5 km south across the bridge.
8. **Aries' bridge is 3.7 km from Keep Up's.** Leaving Altair, Aries passes "Ascension Bridge" at 2.6 km on a different line; the city pages disagree about which way the bay is from Altair.
9. **The drive to Siberia starts in a pier shed on Marlowe Street**, although Aries finished at the Long Pier 4 km away.
10. **The coast road turns the bay into the open sea without passing the strait.** The Regents hand over looking at the bay; Cancer opens on the ocean. Nothing between shows the bridge or the strait, the only way from the bay to the sea.
11. **Elysium sits at the foot of Conrad's mountain** (the Pisces road's start lands beside Capricorn's "city"); the observatory terrace paints the city to the north-east; Sunday's script says "School is twenty minutes away, up Blackwood Pass".
12. **One gate, three roads, two bays.** CAMPUS.md: the Front Gates lead to the bay road and Ellery Cove. Capricorn forks off it "over the hills"; Sagittarius climbs School Hill from another bay and calls its shore "The Bay Road".

Also found:
- `altair-street/street.js` says Marlowe Street is two blocks from the bridge; Keep Up has 2.6 km of downtown between them.
- Two Vista Points (Aquarius' turnout; Sagittarius' roadside board).
- The Long Way Home's coast leg (Grant's gate, Coralie's beach) comes after the city waterfront and before the bridge north, i.e. on the city side.
- The school's trees: redwoods on the night roads; maples and broadleaf round the front on the day pages; Capricorn's stand-in school (the art agents have the details).

---

## 3. The proposed world

Two land masses either side of a strait, the bay to the east, the Pacific to the west: Marin and San Francisco, renamed.

**The north side: the Academy's mountains.**
- **Redwood Academy** at (0,0), ~270 m, in redwoods that cover the whole mountain from the school down the pass to the tunnels and east to Hale Farm. Gold grass and live oaks only to the west and on the valley side.
- **Lodge Gate → the city road** (Keep Up as built): Summit Gas, Blackwood Pass, Raven Cut, Widow Creek, Lantern Point, the Giants, the two mountain tunnels, out at **Ascension Head** (the overlook, Leo's roundabout), onto **Ascension Bridge**.
- **Front Gates → the fork** 250 m outside: east, the **bay road** (Regents) down through the Elbows, Gull Point and Hale Farm to **Ellery Cove**; north, **School Hill** down to **the North Bay** and Highway 1.
- **The coast road** (Saturday 12:10): from the Cove south-west along the bay shore, past the **Boatyards** (Naomi's garage), **under the bridge's north approach**, west along the strait to **the Solarium** and round to **the lighthouse** at the tip (Cancer).
- **The road inland** (Saturday 2:50): from the Solarium north up round the mountain's south-west flank into **the interior valley** and **Sterling Vineyard** (Taurus).
- **Arroyo Grade → Highway 1** (Sagittarius): west from the vineyard to the coast highway, north along the ocean (sea on the left, as built), Salmon Creek, Gull Rock, round the headland into the North Bay, along its south shore, up School Hill to the Front Gates. Saturday is a clockwise ring round **Blackwell's Mountain**.
- **Blackwell's Mountain** (440 m) stands west of the pass. **Conrad's gatehouse** at its west foot is reached from the North Bay shore by a lane south (Capricorn's hills and lane). 31 corners up the west face to **the observatory dome**; the **old state road** down the south-east face to Ascension Head, then the bridge to Elysium. Same road up at Pisces time.
- **Aquarius** as traced: Boatyards → Harbor Grade → the ridge → **Vista Point** (the whole bay and the bridge) → the summit knoll → Hale Farm → Ellery Cove.

**The south side: Port Aurelia.**
- The bridge lands at the toll and **the bridge's end** junction (the HARBOR / SIGNAL HILL gantries, already in `routes/libra/build.js`).
- **Elysium** at the Marina, just east of the bridge's foot.
- **Harbour Heights** (Pacific Heights): the hill straight up from the Marina. **Beaumont Street** runs along its crest; #13's back windows look north over the strait at the bridge (on the left) and the school's mountain.
- **Signal Hill** east of it, then **downtown**: Altair on Marlowe Street, City Hall square, Union and Meridian, **Orpheus**.
- **The waterfront** along the north shore from the Embarcadero west past the Ferry Terminal and the Cannery, under the bridge, to the **Long Pier** (Aries).
- **The docks** south-east: Old Quarter, canal drawbridge, Warehouse Row, **Siberia** on Kessler Street, the Gemini lap, Coal Road tunnel. The **freeway** runs from the docks up to the bridge.
- The **Presidio** woods and a **headland tunnel** west of the bridge foot, through to the **ocean beach** (Long Way Home leg 4).

Story order (numbers on the map): Fri 1 Keep Up, 2 Aries, 3 the drive to Siberia, 4 Gemini, 5 the race home; Sat 6 Regents, 7 coast road, 8 Cancer, 9 road inland, 10 Taurus, 11 Sagittarius, 12 drive to dinner (Libra), 13 hill or harbor (Libra race), 14 Scorpio, 15 Leo, 16 Virgo; Sun 17 drive to the garage (not played yet), 18 Aquarius, 19 Rivalry, 20 Capricorn, 21 Capricorn's far side, 22 Pisces road, 23 the Long Way Home; Mon the Gates.

---

## 4. Per page: where it starts and ends, and what changes (ranked)

Size: TINY = strings; SMALL = a few lines/a painted view; MEDIUM = a new piece of scenery or a re-dressed set; LARGE = a road re-laid or a race re-cut.

| # | page | start → end on the new map | change | files | size |
|---|---|---|---|---|---|
| 1 | **Libra drive + Beaumont + Libra race** | Lodge Gate → pass → bridge → bridge's end → up Harbour Heights → #13; race (v2): #13 → a new road over Signal Hill **or** down through Lantern Row → Orpheus, no bridge | Move the turn-off from Keep Up 4796 to after the bridge (~6230, the ramp), and put the street on a hill crest south-east of the bridge's foot. Drop the old quarter from the north headland. The race is re-cut as a new route from Beaumont Street with two city ways and no bridge; the bridge's-end fork and its gantries go. #13's view: bridge to the left, the school's mountain across the strait, not the city. Rename the shelf. | `routes/libra/route.js` (turn, sections, fog), `headland.js` (move the quarter to the city end), `street.js` (HF frame), `lines.js`, `steps.js` (race line, sections), `build.js`, `hill.js`, `ocity.js`; `beaumont/beaumont.js` (paintCity), `beaumont-street/` | **LARGE**: the main ask |
| 2 | **Aquarius / Naomi's garage** | Boatyards → Vista Point → Hale Farm → Ellery Cove (fits) | v2: keep it where it is. Make it read as a rural boatyard garage (boat sheds, slipways, hulls, a travel-lift), with no container cranes. Vera's line "By the docks" → "at the boatyards, at the bottom of the pass". Drive in: down the pass, then a lane to the yard. | `routes/aquarius/garage.js`, `mountain.js`, `cove.js`; `writing/sunday/dialogue-sunday.js` l.188, `writing/sunday/SCRIPT.md`, `scenes.json` | MEDIUM |
| 3 | **The coast road (Regents leave → Cancer)** | Ellery Cove → East Head → past the Boatyards → under the bridge → Big Sur cliffs → gold hills → Solarium | v2: a long coast first; the bridge's north approach overhead just below Ascension Head; then about 1.5 km of Big Sur cliffs (cypress, sea stacks, fog); then the gold hills. Cancer's far view: west to the open sea, east back to the bridge. Regents' far view from the Cove: no near city or bridge. | `routes/cancer/route.js`, `bridge.js`, `land.js`, `world.js`, `places.js`; `routes/regents/story.js` (the leave scene), `routes/regents/places.js` | MEDIUM |
| 4 | **Redwoods everywhere round the school** | — | Every outside view of the Academy and the Front Gates in redwoods; replace Capricorn's stand-in school with the shared model. | `routes/capricorn/gates.js`; the regents/rivalry/sagittarius gate scenery (art agents) | MEDIUM |
| 5 | **Observatory road / Capricorn far side / observatory** | Capricorn far side: the dome → old state road → Ascension Head → bridge → Elysium; Pisces road the reverse | Insert the bridge (in fog at Pisces time) between Elysium's street and the old state road; Capricorn's descent ends at Ascension Head with the city across the strait instead of "the city's first street". Observatory sky: city to the south-east over the strait, bay east, ocean west. | `observatory/road/world.js`, `routes/capricorn/` (far-side end), `observatory/sky.js` | MEDIUM–LARGE |
| 6 | **Renames at the north end** | — | "Harbour Heights" → "Ascension Head" in Keep Up's sections, Leo's sections and green board ("ASCENSION HEAD · ROUNDABOUT · BACK TO PORT AURELIA"), Libra's sections, README lines. | `routes/keep-up/route.js` l.16, `routes/leo/world.js` l.29, `routes/leo/places.js` l.81–83, `routes/libra/route.js` l.58, READMEs | TINY |
| 7 | **Sagittarius** | vineyard → Arroyo Grade → Highway 1 north → North Bay → School Hill → Front Gates | Section "The Bay Road" → "The North Bay"; junction signs: south "to the Solarium and the lighthouse", not Ellery Cove; Vista Point board → another name; school height 160 → ~270 (the climb up School Hill longer or the gates higher). | `routes/sagittarius/world.js` l.14, `plan.js`, `roadside.js` | SMALL |
| 8 | **Capricorn heights and start** | Front Gates → School Hill → North Bay shore hills → lane → gatehouse | Gates at 42 m → fall from ~270 m (the descent of School Hill comes first); the "fork toward the cove" stub stays (the bay road). | `routes/capricorn/` (route/plan) | MEDIUM |
| 9 | **Taurus** | Solarium → road inland → the vineyard gate | Fits. The county road's "from the coast" now means from the Solarium; check the sign text. | `routes/taurus/` | TINY |
| 10 | **Pisces (Long Way Home)** | dome → fog → docks → waterfront → headland tunnel → ocean beach → bridge → pass → Lodge Gate | Coast leg on the city's ocean side (west of the Presidio); Grant's gate and dogs at a beach turnout, not a farm gate; leg 5 from the bridge approach as now. | `routes/pisces/legs.js`, `along.js` | SMALL |
| 11 | **Altair street / Aries / drive to Siberia** | Altair (downtown) → waterfront → Long Pier; Altair → docks | Marlowe Street: "two more blocks, then the bridge" → "then the waterfront"; Aries runs west along the north shore under the bridge's south foot (as written: city left, bay right); the drive to Siberia starts at Altair's block, not the pier shed. | `altair-street/street.js`, `routes/aries/` (sections only), `routes/altair-to-siberia/` | SMALL |
| 12 | **Going Home / Virgo** | Kessler St / Altair → freeway → bridge → tunnels → pass → Lodge Gate | Fits in story. Its compressed city approach is a known difference from Keep Up; leave unless a map is shown in game. | — | note only |
| 13 | **Docs** | — | `docs/CAMPUS.md` "two ways out": add the fork outside the Front Gates (bay road / School Hill); `docs/map/` take the proposed map. | `docs/CAMPUS.md`, `docs/map/` | SMALL |

**Fits already:** Keep Up (except the Harbour Heights label), the Regents, the Rivalry, Taurus, Gemini, Scorpio, Siberia, Altair, Leo (except the board), Elysium (place it at the Marina in prose), Going Home, Virgo, Aries.

---

## 5. Open questions (v1; the first two were answered in v2: both kept as drawn)

- The city's nice hill: "Harbour Heights" moving across the bridge (as drawn), or a new name for it (e.g. "Pacific Heights"-like "Presidio Heights") so the north end keeps its sign?
- Naomi's garage: keep it on the school side as the Boatyards (as drawn; smallest change, matches Sausalito), or move it into the city's docks (then Aquarius' Vista Point/Hale Farm road no longer starts at her door)?
- The drive to the garage (17) is not played; with the no-cuts rule it should be: a short drive (Front Gates → bay road → Cove → coast road to the Boatyards), or the start of Aquarius moved back to the Front Gates.
