# Audit: Beaumont Street (13 Beaumont Street, the Libra dinner)

Polish round, 23 Dec 2026, audit wave. Nothing in the game was changed. Screenshots are in `docs/polish/shots/beaumont/` (git-ignored), and the scripts that made them are in `docs/polish/tools/beaumont/`: `shoot.mjs` with `jobs1.json`/`jobs2.json`, plus `geo.py` and `map.py` for the maps.

**What the user said:** on the way to Bianca's townhouse, the townhouses come *before* Ascension Bridge, though they never existed there before. They should be in a very nice part of the city, and they need to look a lot better.

**Recommendation, in one paragraph.** Move Beaumont Street out of the south-shore "old quarter" and into a new hillside district on the **city side of the bridge, just west of the bridge's north end**. This plan calls it **Aurelia Heights**; the world-atlas agent may rename it or move it. The drive becomes: Lodge Gate, down Blackwood Pass, through the tunnels, **across Ascension Bridge**, left at **Bridge Plaza**, up **Cliff Avenue** behind the ferry hall, round a climbing sweep, and along **Beaumont Street** on the brow of the Heights. Number 13 stands on the bay side with its back to the water and the lit bridge. The 10 PM race to Orpheus comes back down the same way, and **the road divides at Bridge Plaza, about 1 km in**, which is what the race script's own note says ("After 1 km the road divides"). From there the two existing ways are kept as they are: **the hill** (Signal Hill's tram route) and **the harbor** (Keep Up's ramp past the yards to Meridian Street). Everything after the fork (Bianca's pacing, the Orpheus finish, Scorpio's hand-over) is reused. The street itself is rebuilt as a San Francisco row of painted Victorians and Edwardians with bay windows, bracketed cornices and stoops. Number 13 is the one grand Beaux-Arts/Georgian house among them, and it keeps everything the story and the house page already show.

---

## 1. Current state

### 1.1 Where it is

| | world (x east, y north) | Keep Up metres |
|---|---|---|
| School car park (start) | 0, 0 | 0 |
| Last tunnel portal (Harbour Heights) | 506, 3437 | 4720 |
| **Turn into Beaumont Street (between stone piers)** | 529, 3509 | **4796** |
| Number 13's door | 370, 3551 | (ML 4978) |
| Ascension Bridge, south end / north end | 534, 3593 / 534, 4883 | 4880 / 6170 |
| Bridge's end (Libra's fork, Signal Hill leaves) | 534, 4913 | 6200 |
| Orpheus (Scorpio's street, off Union St) | ~2215, 6000 | crossing 8745 |

Beaumont Street is built **on the south shore, 84 m before the bridge**. In `routes/libra/headland.js`, Keep Up's headland (an overlook and a path) is replaced by an "old quarter" of pale stone terraces that does not exist on Friday. You can see the cause at a glance on the left of `map-now-vs-proposed.png`.

### 1.2 Screenshots (`docs/polish/shots/beaumont/`)

| file | what it shows |
|---|---|
| `01-door-step-default.jpg` | `libra-door` as the player sees it: the valet, the Porsche, No. 13's porch and awning |
| `02-drive-in-turn-before-bridge.jpg` | the drive at Keep Up 4735: the bridge is straight ahead, and the turn into the street comes just before it on the left |
| `03-aerial-quarter-and-bridge.jpg` | the old quarter on the south headland **before** the bridge, with the city across the water. This is the user's complaint in one picture |
| `04-street-from-mouth.jpg`, `07-street-looking-east.jpg` | the street: a flat, straight canyon of grey block-stone, 5 storeys each side, the same front repeated. It reads as a London or Paris street, not Northern California |
| `05-house-front.jpg`, `06-house-front-wide.jpg` | No. 13: seven bays, huge "cinder-block" rustication (0.6 m courses across the whole front), the green awning lost against it |
| `08-above-house-to-bay.jpg` | the one thing that already works: from above the house, the lit bridge and Port Aurelia's skyline across the bay. **The street itself never shows this view** |
| `09/10-steps-10pm-*.jpg` | `libra-steps`: Pembroke on the steps, Eli, Tripp, a grey stone wall behind |
| `11-race-start-default.jpg`, `12-race-later.jpg` | `libra-race`: the grid in the canyon, then the U-turn at the cross street (tight, as the README admits) |
| `20-friday-bridge-end-aerial.jpg`, `21-friday-meridian.jpg`, `22-friday-union.jpg`, `25-friday-city-high.jpg` | Friday's Port Aurelia (Keep Up) for comparison: warm, rich and solid. That is the bar the user means by "the city looks really good" |
| `24-friday-west-of-bridge-end.jpg`, `26-friday-ferry-building-west.jpg` | **west of the bridge's north end on Friday**: the ferry hall with its clock tower on the waterfront, and behind it a flat car park, the bus depot and the rail yard, with the dark coast mountains beyond. That empty ground is where this plan puts the Heights |
| `13-signal-hill-houses.jpg`, `14-signal-hill-aerial.jpg` | Signal Hill, the race's "hill" way (Libra only): the same grey stone canyon as Beaumont Street (its fronts are `street.js front()`). From above it is a **pair of sheer stone walls** running across the yards between the bridge and downtown, because each row's body drops straight to the ground (`buildHill`'s bodies) and there is no terrain under the hill. It needs the same Victorian kit, real ground with gardens and retaining walls, and a place in Friday's city (see 2.3) |
| `map-now-vs-proposed.png`, `map-proposed-heights.png` | the maps from `tools/beaumont/map.py`: Keep Up's line, the bridge, the yards, Signal Hill, Orpheus, the old street, and the proposed district with metres and heights |

### 1.3 Everything Beaumont touches (read for this audit)

- `routes/libra/route.js`: the drive line `ML` is Keep Up's `KL` up to `A.turn` 4796, then a 90° left into Beaumont Street. `A.street 4846`, `A.kerb 4976.5`, `A.house 4978`, `end2 5330`. `KU` decides whether `at()` reads Keep Up's line or this road's. It also holds `pavedM`, `ROUTE.half`, `AIR`, `sections`, and traffic (to 4700).
- `routes/libra/street.js`: the street and No. 13 (`front()`, `beaumont()`, `awning()`, `doors()`, `hall()`, `terraces()`, `front2()`), with `ST={end:5084,kerb:5,line:8.6,kz:.14,door:9.6,floor:.82}` and `HF()`, which maps the house page's frame onto the world.
- `routes/libra/headland.js`: the old quarter's ground (`QL`, `quarterLand`), replacing Keep Up's `tunHeadland()`.
- `routes/libra/lines.js`: the race lines. The base runs from Beaumont Street east to the piers, takes a left quarter circle onto `KL`, and follows `KL` to `FK=6200`. There `LB` (harbor: Keep Up's ramp, Meridian St) and `LH` (hill: `hillXY`, Signal Hill) part. They join at Keep Up 7584 and run Union St to the crossing at 8745, then into Orpheus's street (`OCITY`). It also holds `survey()` (kind 0 = Beaumont St, read backwards: `cs = G0 - s`), `halfOf`, `fromSc/toSc`.
- `routes/libra/hill.js`: Signal Hill (road, houses copied from `street.js front()`, lamps, tram wires), `KEEP`, and `forkGantry()`. **Signal Hill exists only on this page**: on Friday the same ground is Keep Up's container yard.
- `routes/libra/steps.js`: `libra-steps` and `libra-race`. `DOORSHOT`, the walk paths, and the cameras `mas` and `steps2` are all in ML metres relative to `A.house`/`A.kerb`/`ST.door`. Two spots hard-code street metres: the pre-race turn path `road10([[A.kerb,3.92],…,[5000,2.3],[5050,2.4],[5071,2.7],[5080,3.8],[5085.5,5.6],…,[5040,-2.3]])` and `sk(4880)` in the section labels. The fork logic (`FORK`, `FKD=FORK+38`, `setRace` by nearest line), the banner, the minimap, `K10` Bianca's pace, and `sim()` also live here.
- `routes/libra/people.js`: guests' cars `CARS` at `A.kerb±…` (fine). The on-foot ground and blocks hard-code `4866`, `4900`, `5080`, `4940–5030`.
- `routes/libra/story.js`: the arrival path, the valet, and the walk to the door, all relative to `A.kerb`/`A.house` (fine). `OPEN` is the first picture at the school (fine).
- `routes/libra/build.js`: builds Keep Up's pieces (`KU=1`, KEEP filter), then this road from `A.turn`. Its `signs()` row 11 is "BEAUMONT STREET / HARBOUR HEIGHTS" plus the two "13" plates. It also places `forkGantry(RACE.FK-150)` on the bridge, and `warmUp()`.
- `routes/libra/ocity.js` with `ocity-src/gen.py` and `glue.js`: Orpheus's street, generated from Scorpio. **It needs no change**: it does not care where the race starts.
- `beaumont/` (the house page): `beaumont/street.js` (`OUT`) is what the open front doors show. It uses the race page's metres through `x = 4978 - s, y = x_road - 9.6, z = z_road - 0.82`, with the kerbs at y -4.6/-14.6 and the opposite fronts at -18.2. In `beaumont/beaumont.js`, `paintCity()` and the shader `sky()` (line ~535) paint the back windows' view: "the windows face +y; the bridge lies a little to the right", a skyline across water, the bridge at azimuth 79–101.
- `beaumont-street/`: the original design page for the arrival ("the old European quarter, blue hour after rain"). It is not in the story and is now obsolete.
- `routes/keep-up/city.js`, `bridge.js`: Port Aurelia. Its ground floor west of the bridge's end is `ctyYards()` (ferry car park, bus depot, rail yard at x 240–560, y 4958–5276). `briTerminal()`, the ferry hall with its 86 m clock tower, stands at x 223–379, y 4877–4907. The bridge towers are about 130 m above the deck. City ground `cityZ` is -243; the bridge deck ends at -209.
- `systems/saturday.js`: `libra-road` (place 'Blackwood Pass'), `libra-door` and the 10 PM steps (place 'Beaumont Street'). No location text needs to change.
- `writing/saturday/` (dialogue and `road.json`): nothing says *where* the street is. Lines that matter: the valet ("Leave it right there, sir. Keys go inside." / "Mrs. Beaumont keeps the keys." / "So people stay."); Bianca ("Race me to Orpheus. It's a bar downtown… The hill or the harbor?"); Vera ("If Bianca asks, say the hill."); Pembroke on the steps waiting for his Jaguar; Tripp at the kerb in shirtsleeves; the Maserati starting with its lights off. In the race radio, Bianca says "Was that light red?" at 10 %, then "Oh, good. It's prettier." (harbor) or "Vera told you." (hill). `road.json`'s note says "about 4 km. **After 1 km the road divides**". Today the divide is at 1.6 km, so the proposed layout fits the script better than the current one, and **no dialogue has to change**.
- `docs/CAMPAIGN.md` describes the Beaumont Residence as Georgian architecture, a marble entrance, a grand staircase, a private roof terrace. `systems/sign13.js` lists 'Beaumont Townhouse' on the phone map, linked to 'altair'.

---

## 2. Where it goes: Aurelia Heights

### 2.1 Why there (and not Signal Hill)

Two places in the city qualify as "the nice hill by the bridge":

1. **Signal Hill**, east of the bridge's end (Libra's `hill.js`), between the bridge and downtown. If Beaumont Street were on its crest, the race would have to start on the hill. "The hill" way (over the top and down the 12 % tram street) would then be about 2.2 km and "the harbor" way (back down to the plaza, the ramp, Meridian) about 3.4 km. The two ways would be badly unequal, both short of 4 km, and the hill/harbor fork with its pacing would have to be rebuilt.
2. **West of the bridge's end** (recommended). The race comes down from the Heights to Bridge Plaza (about 1.0 km) and the road divides there into today's two ways, unchanged. Totals: **hill ≈ 3.4 km, harbor ≈ 3.7 km**, close to the script's "about 4 km", with the divide "after 1 km" exactly as written. The view is the one the user asked for: the bay below, the lit bridge right there (the near tower about 550 m away and the north end about 360 m away), and the south shore's dark mountains, where the school is, across the water. In San Francisco terms this is Pacific Heights or Sea Cliff seen from the Golden Gate's approach.

In Friday's Port Aurelia, the ground west of the bridge's north end holds only a ferry car park, a bus depot and a rail yard (`24-friday-west-of-bridge-end.jpg`), so the Heights replace nothing anyone remembers. The ferry hall and its clock tower stay on the waterfront, below Cliff Avenue.

### 2.2 The layout (`map-proposed-heights.png`)

Metres below are along the new drive line (`ML`), starting from Bridge Plaza. Heights are world z (city -243, bridge deck -209, bay -247).

| ML metres (from plaza) | Keep Up / ML s | world x, y, z | what |
|---|---|---|---|
| 0 | 6195 | 533, 4908, -210 | **Bridge Plaza**, just past the bridge's north pylons, at deck level on the bluff. Four ways meet: the bridge (south), Keep Up's ramp downtown (north, then its right-hand curve), Signal Hill's tram route (east) and **Cliff Avenue** (west) |
| 0–45 | 6195–6240 | | the drive bears left off Keep Up's road (a 90° eased left, as `A.turn` does today) |
| 45–475 | 6240–6670 | 490→76, 4935, -209→-199 | **Cliff Avenue**: west along the bluff, about 28 m behind the ferry hall's roof. The clock tower stands at eye level on the left, with the bay and the bridge behind. Two lanes, a stone parapet, iron lamps, Monterey cypress. Climbs 2.5 % |
| 475–675 | 6670–6870 | 76, 4935→5032, -199→-175 | **the sweep**: a 180° right-hand climb at 12 % through terraced gardens and retaining walls (the steepest bit, with the city's lights wheeling past) |
| 675–947 | 6870–7142 | 76→348, 5032, -175→-177 | **Beaumont Street**, east along the brow. Level along No. 13's frontage, then falling about 3 % toward the east end |
| 838.5 / 840 | **A.kerb 7033.5 / A.house 7035** | 241, 5032 | No. 13 on the **south (right, bay) side**, its back to the bay |
| ~947 | ST.end ≈ A.house+107 | 348, 5032 | the **Belvedere**: a T with **Lantern Street**, which climbs north at 14 % with stepped facades (a dead end with steps at the top). Beyond the T is a balustraded lookout and turning circle over the ramp, the bridge and Signal Hill |

- The drive is about **7.03 km** to the kerb (today 4.98 km). At the pilot's 25 m/s that is about 4 min 40 s; a player at about 30 m/s takes about 4 min. The extra minute is the bridge and the climb, which is the reveal.
- The Heights replace `ctyYards()`'s west rectangles `[250,4958,508,5036]`, `[250,5036,512,5190]` and `[240,5190,560,5276]` with terrain and houses. That is the ferry car park, bus depot and west rail yard; the masts, buses and lorries there go too. The ferry hall (`briTerminal`) and the waterfront below y ≈ 4915 stay.
- The same footprint numbers keep Lantern Street and the north slope clear of Keep Up's petrol station (x 636–672, y 5216–5262) and of the ramp (x ≥ 534). The Heights' east flank drops to the ramp behind a stone retaining wall.

### 2.3 Continuity across the game

- **The old quarter goes.** Remove `headland` from `routes/libra/files.txt`. Keep Up's own `tunHeadland()` from `../keep-up/tunnels.js` is then built, and the south shore looks exactly as it does on Friday (the overlook and the path to the point). That alone answers "the townhouses are before the bridge".
- **The Heights must exist on Friday too**, or the user will say again that they "didn't exist before". Build them in a shared file (proposal: `routes/heights/heights.js`, with its terrain, a far "mass" LOD of roofs and lit windows, and the near street). Include it from Keep Up's, Leo's and Libra's `files.txt`; all three include `../keep-up/city.js`. Keep Up's `ctyYards()` then skips the west rectangles. On Friday the player crosses the bridge and sees lit Victorians stacked on the hill to the left, and on Saturday goes there.
- **Signal Hill has the same problem.** It exists only on Libra's page; on Friday it is a container yard. Whoever owns the roads and atlas should either add Signal Hill to Keep Up's city the same way, or accept it as Libra-only. This audit flags it and does not solve it.
- On the phone map (`systems/sign13.js`), 'Beaumont Townhouse' stays linked to 'altair' (it is in the city), which is now true. If the atlas draws the phone map, put Beaumont west of the bridge's city end.

---

## 3. The relocation, step by step (files and code)

The quantities below are the recommended ones. Every one is a named constant, so the atlas agent can slide the district without touching logic.

### 3.1 `routes/libra/route.js`

```js
// this road: Bridge Plaza at the bridge's north end, left onto Cliff Avenue along the bluff behind the ferry hall, the sweep up (right, 180°),
// Beaumont Street east along the brow of Aurelia Heights; the Porsche's place at No. 13's kerb; its door; the Belvedere at the street's end
const A={/* Keep Up's marks as now */ turn:6195,cliff:6240,sw0:6670,sw1:6870,street:6870,kerb:7033.5,house:7035,end2:7330};
const MBENDS=[...KBENDS.filter(b=>b[0]<A.turn),[A.turn,A.cliff,-90],[A.sw0,A.sw1,180]];
const MGRADES=[...KGRADES.filter(g=>g[0]<=6160),[6195,-1],[A.cliff,1.5],[A.cliff+40,2.5],[A.sw0-15,2.5],[A.sw0+25,12],[A.sw1-30,12],[A.sw1,0],
  [A.house+30,0],[A.house+55,-3],[9999,-3]];
```

- `pavedM`: Keep Up's `paved()` to `A.turn`. Cliff Avenue and the sweep are two lanes, 5.6 m half. Beaumont Street stays 5.0 (kerb to kerb 10 m, as `ST.kerb`).
- `ROUTE.half`: the same shape: 4.61 on the pass, Keep Up's to `A.turn`, 4.4 on Cliff Avenue and the sweep, and **1.85 from `A.street`** (the parking lane, as now).
- `ROUTE.sections`: keep everything to `[A.t2b,'Harbour Heights']`, then add `[4880,'Ascension Bridge']`, `[A.turn,'Cliff Avenue']`, `[A.street,'Beaumont Street']`. Set `checkpoints` to `[2205,3620,A.t2b,6170]` and `dest` stays '13 Beaumont Street'.
- `AIR`: Keep Up's on the bridge. From `A.turn`, use about 900 m with the bay's colour (`.087,.101,.17`). The Heights look over water, not into downtown haze.
- `traffic.to`: change it from 4700 to 6150, so the bridge has Saturday-night traffic as Keep Up's does from 5000.
- README/comments: "Harbour Heights" becomes "Aurelia Heights" (the district), Beaumont Street is "on the brow", and "about 7.0 km".

### 3.2 `routes/libra/files.txt` and `headland.js`

- Remove `headland` from `files.txt`. Keep Up's `tunHeadland()` then builds the south shore as on Friday. `QY`/`QZ`/`QL`/`kuX` are used by `street.js terraces()` (the hill houses behind the south side); that code is replaced anyway (3.4).
- New `heights` module (shared, see 2.3). It holds the ground `HZ(x,y)`, built with `tunLand(W,xs,ys,HZ,{lit:1,rough:.6,chunk:16,...})` exactly as `headland.js quarterLand()` does today. Ground profile: the waterfront at `cityZ`; a stone bluff and retaining wall up to Cliff Avenue's bench at -209…-199; terraced gardens up to the brow at -175; Lantern Street's slope to about -150 at y 5200; and the east flank down to the ramp. Then `KEEP(x,y)` returns false for Keep Up's triangles inside the Heights' footprint, except the ferry hall (y < 4910).

### 3.3 `routes/libra/build.js`

- `KU=1` part: unchanged, but Keep Up's west-yard pieces are dropped through `KEEP` (3.2), and `PARKED` cars inside the footprint go the same way.
- `KU=0` part: the carriageway from `A.turn` to `ST.end+16` is laid as now, but with flag `[1,0,0]` (Keep Up's marked road) on Cliff Avenue and the sweep, and `[2,0,0]` (the street's own asphalt, no lines) from `A.street`.
- The T at the plaza: cut Keep Up's west kerb, parapet and lamp posts between 6185 and 6215 (they are Keep Up's `bridge.js` and `city.js` pieces; drop them through `KEEP` by world position). Pave the plaza as one surface 25 m across, with a planted island between the hill and harbor branches.
- `signs()` row 11: "BEAUMONT STREET / AURELIA HEIGHTS". Add a plaza gantry panel for the drive: "← AURELIA HEIGHTS · CLIFF AVE   ↑ DOWNTOWN   SIGNAL HILL →".
- `forkGantry(RACE.FK-150)`: today it stands 150 m before the fork **on the bridge**, facing traffic coming off it, but the race now arrives from Cliff Avenue. Move it onto Cliff Avenue about 120 m before the plaza: a gantry over Cliff Avenue with the same panel, row 5 ("↑ HARBOR / SIGNAL HILL ↗" becomes "↖ HARBOR · DOWNTOWN / SIGNAL HILL →").
- `buildBeaumont()` becomes `pavements(); streetLamps(); heightsHouses(); beaumont(); belvedere();` (3.4).
- `warmUp()`: fine as written (it walks `s < A.kerb`).

### 3.4 `routes/libra/street.js` (rewrite of the street, keep No. 13)

- Keep `ST={end:A.house+107,kerb:5.0,line:8.6,kz:.14,door:9.6,floor:.82}` and **keep `HF=(ix,iy,z)=>at(A.house-ix,ST.door+iy,ST.floor+z)` as it is**. The road frame is right-handed whichever way the street runs, so the house's frame (y into the house, the door at x=0) maps the same way. The house page's hand-over formulas stay `x = A.house - s, y = x_road - 9.6, z = z_road - 0.82`; only the number 4978 becomes `A.house`.
- Replace `front()`, `terraces()` and `front2()` with the Victorian kit of section 4. Keep `beaumont()`, `awning()`, `doors()` and `hall()` with their measures, and make the look changes in 4.4.
- `pavements()`: same section, plus the slope east of the house, tree pits, and the Belvedere's balustrade and turning circle (radius about 14 m around a lamp standard; this fixes the README's "U-turn tight near the kerb corners").
- `streetLamps()`: the loop `for(let s=4866…)` becomes `for(let s=A.street+12…)`.
- Remove the corner garden at 4830–4858 (it belonged to the shelf turn).

### 3.5 `routes/libra/lines.js` (the race lines)

Only the **base** changes: the shared part before the fork. Everything after `FK` stays as it is.

- `G0` = `A.house+62` (the grid 62 m east of the door, cars facing west after the turn round the Belvedere: the same offset as today's 5040-4978).
- Base: ML **backwards** from `G0+60` down to `A.cliff` (Beaumont Street, the sweep downhill, Cliff Avenue eastbound), with real `atL(ML,m)` points. The current code flattens Beaumont Street onto `y = BY` because it was straight; the sweep is not. Then Cliff Avenue's last metres and **the plaza connector** run as a Y (see below) onto `KL` northbound and the hill's start.
- **The divide at Bridge Plaza must stay a Y, not a right-angle crossroads.** `steps.js` chooses the way at `FKD = FORK+38` by whichever line the car is nearer, with `RT.halfAt` opened to 6.4 m around the fork. That works when the two lines part gradually, as they do today. So bring Cliff Avenue's last ~100 m up onto the plaza heading about 60° (north-east). The **harbor** connector bears left about 60° onto Keep Up's road north at about 6215, then Keep Up's own right-hand ramp. The **hill** bears right about 30° onto the tram route east. In `hillXY`, generalise `seg(0,HILL.h1,HILL.L1)` to start at the base's heading (60°) at the plaza's east side instead of 0° at `atL(KL,FK)`, and keep `FK=6200` as the Keep Up metre the hill's houses, `KEEP` and `HZ` refer to. Open `RT.halfAt` to about 10 m over the plaza (`FORK-30 … FKD+3`), and pave the plaza and its island to match.
- `M.mouth` (end of "kind 0", the street read backwards) becomes `G0 - A.cliff`, so `drawEnvironment` uses ML metres for chunk visibility in the whole Heights (`cs = G0 - s`). Keep Up's pieces built with Keep Up metres 6195–7150 (the ramp, the arrival street, the side street at 6880) then count as "in range" while the car is in the Heights. That is harmless: the far-distance culling still applies, and those pieces are in view from the Heights anyway.
- `RACE.M.fork` comes out at about race metre 950–1000, down from 1588. `M.jB`, `M.jH`, the crossing and Orpheus are re-derived by `near()` as now.
- Race lengths come out at about 3.4 km over the hill and about 3.7 km round the harbor.

### 3.6 `routes/libra/steps.js`

- Pre-race path `road10([...])`: replace the absolute metres with offsets from `A.house`. Today's 5000, 5050, 5071, 5080, 5085.5 become `A.house+22`, `+72`, `+93`, `+102`, `+107.5`, and so on. The turn then happens round the Belvedere's circle, not in a 10 m cross street.
- `RT.sections`: `[[0,'Beaumont Street'],[MOUTH-(A.cliff-A.street)…,'Cliff Avenue'],[FORK-30,'Bridge Plaza'],…]`. Drop `sk(4880)` ('Ascension Bridge'); the race no longer crosses it.
- The banner "THE ROAD DIVIDES AT THE END OF THE BRIDGE" becomes "**THE ROAD DIVIDES AT BRIDGE PLAZA**" (`◀ KEEP LEFT · THE HARBOR · wide, longer` / `KEEP RIGHT ▶ · SIGNAL HILL · short, steep, tram rails`). It still shows from about 560 m before the fork, which is now on the sweep and Cliff Avenue; that is fine.
- `K10` (Bianca's pace on each way) and `herK`: the pre-fork pace is 1 (the same as the reference), so nothing changes structurally. **Re-tune by `sim()`**, because the shared part is now technical (a 12 % hairpin downhill and a plaza Y) instead of a straight shelf and bridge.
- `pilot-race.js`: `if(!pw&&s>F-450&&s<FK+4) target=…` makes the pilot hug one side for 450 m before the fork, which would now be in the sweep. Change it to `F-120`.
- `DOORSHOT`, `mas`, `steps2`, `W.pem`, `W.tripp` and the walk paths are all relative to `A.house`/`A.kerb`/`ST.door`, so they need no change.
- **Traffic lights.** Bianca's "Was that light red?" plays at 10 % (about 350 m, on the sweep or Cliff Avenue). Put a signal head at the foot of the sweep (Cliff Avenue × Lantern Street's lower stair, or a crossing) so there *is* a light. Use `ctySignals`/`ctyHead` from Keep Up's `city.js`.

### 3.7 `routes/libra/people.js`, `story.js`

- `people.js` lines 10–24 hard-code the street's metres for the on-foot ground and blocks: `4866`, `4900`, `5080`, `4940–5030`. Make them `A.street+12`, `A.house-78`, `A.house+102`, `A.house±38`. The ground stays flat at `ST.kz` because No. 13's frontage is level (MGRADES above); keep that level stretch at least ±40 m from the door.
- `story.js`: everything is relative to `A.kerb`/`A.house` already. The arrival camera (`ARRIVE` and "the camera swings round to the house") should be checked by eye, since the bridge is now behind the car on the arrival. The shot should end with the house and the awning while the bridge glows in the far right of the frame.

### 3.8 The house page (`beaumont/`)

- `beaumont/street.js` (`OUT`, what the open front doors show). The mapping comment changes from 4978 to `A.house`. Rebuild the "houses opposite with their lit windows": the opposite side is now the **uphill** side, so Victorians raised 2–3 m on garages with stoops and bay windows looking down at the door. That is the money shot from the hall. Add, to the right as one looks out (east, toward the Belvedere), the street falling away to the lookout's balustrade and the lit bridge towers beyond. The car positions don't change.
- `beaumont/beaumont.js paintCity()` and `sky()` (the back windows, house +y, which is now geographically **south**). The current comment says "the bridge lies a little to the right". Measured from No. 13's back windows, the new view is:
  - the bridge **on the left**: north end at 59° left (≈360 m), near tower at 34° left (≈550 m, top ≈10° up), far tower at 15° left (≈1.25 km);
  - the ferry hall's clock tower 24° left, ≈150 m, its lit top about 5° up;
  - straight ahead and right, the bay, with the south shore's dark mountains 1.4–1.6 km away: the tunnel portal's glow, Blackwood Pass's few road lamps and the headland. The school is up there; this is the continuity line from the dinner to the drive;
  - to the right, the strait opening west to the ocean (fog bank);
  - the Heights' own gardens and roofs stepping down below the sills, and Cliff Avenue's lamps;
  - the downtown skyline is behind the left shoulder (north-east) and only shows at the leftmost window edge.

  Re-paint, then re-aim `sky()`'s `az` offset (now +83) so the bridge lands where these angles say.
- `beaumont-street/` is the old design prototype. Mark it obsolete in its README, or leave it; it is not in the story.

### 3.9 Keep Up's city (shared continuity work, owner: atlas/roads)

- `routes/keep-up/city.js ctyYards()`: drop the west rectangles listed in 2.2, and `ctyVerge` masts at x < 560.
- Include the shared Heights module in `routes/keep-up/files.txt` and `routes/leo/files.txt`: the far mass LOD always, the near street only in Libra.
- Bridge Plaza: Keep Up's road passes the T on Friday too. Build the plaza and Cliff Avenue's first 100 m in the shared module so all pages agree.

---

## 4. The look: an SF townhouse street at night

Northern California, October 2006, Saturday about 7:58 PM and 10 PM, wet from the rain. The art direction stays the game's: the Bully/PS2 painted look with warm haze, using painted procedural surfaces (no photo textures) and the warm windows and wet reflections of the Keep Up start.

### 4.1 The street

- **Section:** 10 m carriageway; 3.6 m pavements in warm grey concrete scored in 1.5 m squares; granite kerbs with a 0.14 m upstand. The road is old asphalt, glossy wet, patched, with a painted white "STOP" and limit lines at the Belvedere. Tree pits in the pavement 0.9 m from the kerb.
- **Slope and stepped facades:** level along No. 13 (±40 m). East of it the street falls about 3 % toward the Belvedere, so every 7.6 m lot steps down about 0.25 m, which is visible in the cornice line. The real stepping is in **Lantern Street** (14 %: each house is about 1.06 m lower than the one above, with its own stoop height) and along the sweep. Those are seen from No. 13's doorstep and from the drive. Parked cars on slopes have their front wheels turned to the kerb.
- **Trees:** London planes (mottled cream and grey trunks, broad crowns going yellow-brown in October) on the bay side every 10–11 m. Victorian box (*Pittosporum*, dense, round, dark glossy green) on the uphill side. On the Heights' slopes and Cliff Avenue: Monterey cypress (flat-topped, wind-shaped) and Monterey pine. That is the Northern California signal; no palms in the Heights, since palms are downtown's. Trees are lit from below by the lamps and catch window light.
- **Lamps:** cast-iron standards about 4.2 m with a single lantern head (the existing `lantern()` from `pass.js` is the right family), warm 2700 K, every 17 m alternating sides. The Belvedere gets a taller triple-lantern standard in the middle of the turning circle.
- **Street furniture:** fire hydrants (white body, blue bonnet, as in SF), a blue USPS mailbox at the Belvedere, a green street-name sign on a post at each end ("BEAUMONT ST", "LANTERN ST", with Keep Up's `n` atlas cells style), a "NO PARKING 7 PM–2 AM VALET" plate by No. 13's awning, a couple of wheelie bins tucked in a garage apron (it's Saturday), and low iron fences with gilded finials in front of the grand houses.
- **Parked cars** (beyond the guests'): a black Mercedes S-class (sedan, black), a dark green Range Rover (suv), a silver Bentley-ish coupe (v10 in pale silver), a navy town car, a vintage Mercedes SL convertible under a cover (Poly Haven `covered_car`). Spacing about 6.5 m, with gaps at the driveways.
- **The view:** at the Belvedere, a stone balustrade with urns, two benches (Poly Haven `painted_wooden_bench`) and the lit bridge filling the right half of the frame over the ramp's lights. A low fog bank lies on the bay under the bridge deck (Keep Up's `briFog` already does this). From the doorstep looking east, the bridge towers show over the end of the street.

### 4.2 The row houses (a kit of four types, dealt so neighbours differ)

All are 7.6 m wide (a 25 ft lot), with zero side setback. They have 2–3 storeys over a raised basement: floors 3.5–3.8 m, ground floor about 1.2 m above the pavement on the bay side and 2.4–3.0 m on the uphill side (garages under).

| type | era | front | roof line | entry |
|---|---|---|---|---|
| **Italianate** | 1870s | flat front with one **angled 3-sided bay** (0.9 m out, 45° sides) running two storeys; tall narrow 1-over-1 sashes with **segmental or round heads and hood moulds**; quoins | **bracketed cornice**: deep (0.6 m), paired scroll brackets every 0.9 m, a frieze panel, and a **false-front parapet** hiding the gable | recessed porch, Corinthian columns, 6–8 steps with turned balusters |
| **Stick-Eastlake** | 1880s | **squared bay** with vertical stick boards and incised panels, square-headed windows with little pediments | cornice under a front **gable with a sunburst** panel | porch hood on brackets, a transom with the street number |
| **Queen Anne** | 1890s | **corner turret** (round, 2.6 m dia) with a **conical slate roof** and a finial; fish-scale shingles in the gable; a mix of bay and flat front | asymmetric gable, cresting | spindle-work porch, stained-glass transom |
| **Edwardian** | 1900s–10s | wide **flat-topped bays** on both upper floors, plainer surrounds | classical cornice with dentils and modillions, flat parapet | **garage at street level**, stair alongside up to a classical portico |

- **Paint**, tasteful Pacific Heights rather than Alamo Square circus. Bodies: cream `#e9e0c8`, dove grey `#b9b8b0`, sage `#9fae92`, slate blue `#7d8fa3`, dusty rose `#c9a3a0`, ochre `#c8a25e`, deep teal `#3f6461` (one of each per block at most). Trim in ivory `#f3ecdc` with a second accent: forest green `#2f4a3a`, oxblood `#6a2424`, navy `#26324a` or charcoal `#33322f`. A **little gold leaf** on brackets, medallions and the house number on maybe one house in four. Doors are lacquered in deep colours.
- **Siding:** painted horizontal **rustic channel siding** (0.15 m boards with a shadow groove). The Italianates have flush board fronts scored as ashlar, and the Queen Anne gables have fish-scale shingles. These are new procedural painted materials (one shader kind each, in the style of Keep Up's city materials, kinds 60–89), not photos.
- **Windows:** tall double-hung sashes. At night about 55 % are lit warm (2700 K), half of those with drawn sheers and a few with a visible chandelier or bookcase (Keep Up's `ctyMood`/shop-interior atlas trick). The bay windows glow on three faces. Transoms carry gilt numbers. Upper-floor rooms are dimmer.
- **Detail at the scale the camera sees:** window surrounds, sills, brackets and cornice dentils must be **geometry** (boxes), not texture. That is what makes them "solid" in the user's sense, and what the current street lacks (its fronts read as flat stone sheets).

### 4.3 Number 13 (the grand one; keep what the story says)

Number 13 is a **Beaux-Arts/Georgian-revival mansion** of 7 bays (24.2 m), the width of three lots, in pale limestone, as `docs/CAMPAIGN.md` says. San Francisco has exactly this among its Victorians (e.g. the Pacific Heights mansions on Washington and Broadway). Keep, with today's measures: the porch with columns, the **black lacquer double doors** with brass, the **brass 13 in the fanlight**, the hanging lantern, the four steps, the two lanterns on iron standards on pedestals, the clipped bays in black planters, the **dark green awning from the kerb to the steps with the cream 13 on its valance**, and the red runner.

Changes:

- **Stone:** replace the 0.6 m rusticated block over the whole front (the "cinder block" look in `05-house-front.jpg`) with smooth ashlar in 0.32 m courses on the upper floors. Keep rustication only on the ground floor, in 0.5 m channelled bands, and add a moulded water table, a balustraded parapet over the cornice, and a **slate mansard with copper cresting** (green patina) and lit dormers.
- **Front garden strip:** a 1.2 m areaway behind a low stone kerb and an **iron railing with gilded spear finials** each side of the porch, with the uplights already there.
- **Piano nobile:** the continuous balcony stays, with a finer iron rail. All seven first-floor windows lit (the party), with silhouettes of guests at two of them (the crowd cards the house page already has) and a string quartet glimpse at one.
- **Neighbours:** No. 11 and No. 15 are an Italianate and an Edwardian, both smaller, so No. 13 reads as the grandest by contrast, not by height alone.
- **Back (bay) elevation**, seen from Cliff Avenue and the bridge: a two-storey glazed conservatory or orangery and the **roof terrace** from `CAMPAIGN.md`, lit, with terraced gardens down to Cliff Avenue's wall. On Friday's drive over the bridge it is the brightest house on the brow.

### 4.4 How to build it (functions to reuse)

| need | reuse |
|---|---|
| a house front on any frame, openings, rails, boxes, lamps | `K.q`, `K.box`, `K.post`, `K.tri`, `K.lamp`, `K.glow`, `K.group`, `K.frameAt` (the kit), and the structure of Libra's `front()` (its `opening()`, `rail()`, `wall()` helpers): write `vic(e,u0,u1,type,o)` next to it |
| bay windows on a lot edge | **`ctyBays(b,i,us,z0,z1)`** (Keep Up's `city.js`): already angled bays with per-floor windows |
| lot footprints that never overlap; rows dealt from templates | `ctyTake`, `ctyFree`, `ctyHit`, `ctyRow`/`ctyLot`-style template dealing (neighbours and opposite sides differ) |
| cornices and bands | `ctyBand`, `ctyRing`, `ctyPiers`, `ctyEdge`, `ctyFace`/`ctyFlat`/`ctyPierce` (section 9's house-for-house builder for Altair's street is the closest model of a row of fronts) |
| **LOD so the houses don't vanish** | **`ctyFlush(s0,s1,o)`**: the mass/mid/sign/near groups. Give the Heights a "mass" level (boxes, roofs, lit-window texture) with `far` ≥ 2700 so they are seen from the whole bridge and from downtown, a mid level at about 900, and the near detail at 300–450. The user asked for art that "disappears less": no house should pop at the street's length |
| lamps, signals, trees, people | `lantern()` (pass.js), `ctyLamp`, `ctySignals`/`ctyHead`, `ctyTree(p,h,r,o)` (coordinate with the tree agents, who are upgrading trees), `ctyMan` (a doorman, a couple walking a dog, a valet stand) |
| terrain | `tunLand()` (keep-up/tunnels.js) as `headland.js quarterLand()` uses it |
| road edges, kerbs, parapets, retaining walls | `hill.js buildHill()`'s pavement, kerb and parapet loops (Cliff Avenue and the sweep) |

**Licensed assets** (both CREDITS files checked: `props/` holds interior Poly Haven CC0 furniture and `art/` holds museum images, with nothing for a street). CC0 models on Poly Haven that would help, checked against its asset list today: `fire_hydrant`, `large_iron_gate` (No. 13's side gate and the Belvedere), `painted_wooden_bench`, `planter_box_01/02/03`, `potted_plant_01/02/04` (stoops), `covered_car`, `shrub_01–04` (front gardens). `street_lamp_01/02` are industrial and wrong for this street, so keep `lantern()`. There is no suitable licensed Victorian row house. The house fronts should be procedural, which also fits the standing "painted cartoon-era procedural" rule.

### 4.5 Memory

The Libra page is 31 MB today. Removing the old quarter (`headland.js` ground plus about 20 stone fronts and the 26 hill houses) roughly pays for about 40 Victorians. With a mass LOD and about 80 houses (Beaumont Street about 30, Lantern Street about 16, the sweep and Cliff Avenue about 20, the rest as mass), expect +3–5 MB packed. Watch the 8 GB Mac-app scene limit: build the Heights' near detail in `ctyFlush`-style groups with tight `from`/`to` so only one street's detail is resident.

---

## 5. Tests that must still pass

1. **Drive:** `#alone&m=saturday&s=libra-road` with `?test` and `pilot.js` (pilot capped at 25 m/s) reaches the kerb and the step ends with `S.goal()`. Watch for no wall hits in the sweep (12 %, R about 64 m) and the plaza left turn (check `ROUTE.half` there). Time is about 4:40.
2. **Door:** `s=libra-door` opens parked at the kerb. The valet's walk (`VPOST`), `sat-keys-inside`, the doors opening at 1.75 rad, and the join to `beaumont/…#…s=libra` (the hall picture) all still work. `HF()` puts the house page's door at the porch: check the porch, landing and steps meet the pavement on the level stretch.
3. **House page:** from inside `beaumont/` (steps `libra`, `libra-leaving`), the open doors show the new street (`OUT`), and the back windows show the new bay and bridge (`paintCity`). Verify there is no seam at the door hand-over in either direction.
4. **Steps:** `s=libra-steps`: `DOORSHOT` joins Beaumont's last picture. Pembroke, Tripp, the Maserati starting with its lights off, and Eli getting in through the door (`DOORCUT.tourer`).
5. **Race:** `s=libra-race`, then `LIBRA10.sim(q=>pilotRace(q,'hill',1.06))` and `…'harbor',1.06…`: clean wins narrowly on either way. `…1.2, {nob:1, lift:1}` loses. `walls` stays about 0. `D10.fk` shows the choice detected both ways at the plaza Y. Re-tune `K10` until those hold. Bianca drops in behind and takes the other way; the minimap draws both ways with HILL and HARBOR. The finish, parking at Orpheus and `ARRIVE10` are unchanged (Scorpio's `scorpio-orpheus` first picture).
6. **Flags:** `libra.way`, `libra.won`, `libra.time` are set as before.
7. **Friday continuity** (if 2.3 is done): `routes/keep-up/…#alone&m=friday&s=keep-up` still runs. Vera's duel pacing is untouched (the Heights are scenery), the plaza T does not catch the Keep Up pilot, and `routes/friday-pilot.test.js` passes.
8. **Pack sizes and memory:** pack Libra, Keep Up and Leo. Open each in the Mac app wrapper and watch memory, staying under 8 GB per scene.
9. **Look checks** (the clipping agent's tools apply): the player and cars don't clip the awning poles, the stoop railings or the Belvedere balustrade. People stand on stoops, not in them.

---

## 6. Risks

- **World consistency is the real risk.** The Heights, Bridge Plaza and Signal Hill must exist on every page that sees the bridge's north end: Keep Up (Friday), Leo (Saturday midnight, over the bridge and back) and Libra. If only Libra gets them, the user will see the same "didn't exist before" problem in a new place. Doing that is a shared-module job across three pages; coordinate with the atlas and roads agents first.
- **The plaza Y is the trickiest code.** The fork logic was written for two lines that start side by side on one carriageway. If a ±30° Y proves awkward, the fallback is to keep the race merging onto Keep Up's road at about 6215 and move `FK` (the hill's departure) to about 6255, before Keep Up's right-hand bend at 6260. That pushes Signal Hill about 55 m north (still about 75 m clear of the ramp) and changes `hill.js`'s houses' positions.
- **Race balance:** the shared 1 km is now technical (hairpin, downhill, plaza) instead of fast. `K10` and the pilot margins need re-tuning; "clean wins narrowly" is the acceptance test.
- **The drive gets about 2 km longer** (7.0 vs 5.0 km, about +1 min). It is the bridge and the reveal, but if it drags, Cliff Avenue can be shortened (the 430 m straight is a constant) at the cost of the race's pre-fork length (~1.0 km becomes ~0.8).
- **The house page** needs real work, both the `OUT` street and the window panorama. If that is skipped, the doors and windows will show the old stone street and an old view, a continuity seam between the two pages.
- **Keep Up's yards** west of the bridge are used for Friday's arrival view (`20-friday-bridge-end-aerial.jpg`, left side). Replacing them with the Heights changes Friday's look (for the better, but it is a change the user will notice). The ferry hall stays.
- `beaumont-street/` and old screenshots in docs mention "Harbour Heights" for Beaumont Street. Rename them in the docs to avoid confusion: Harbour Heights stays the name of the **south** shore by the tunnel portal (Keep Up's sections).

---



## Notes on the shots

All shots in the table were taken. `jobs3.json` retook 13/14 at Keep Up metre 6500: on `libra-race` before the start, `LINE` is null, so the forced metre is read as a Keep Up metre.

How `shoot.mjs` works: it wraps the engine's `drawEnvironment(s,…)`, forcing the metre that decides which chunks are drawn, and calls Libra's `cam0` (the engine camera under `story.js`'s on-foot camera). Any view in either page can be taken in world coordinates (`atK`, `atL(ML,…)`, `RACE.*`).
