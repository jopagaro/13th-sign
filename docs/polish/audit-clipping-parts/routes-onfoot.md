# Clipping audit: the on-foot stops inside the race pages (`routes/`)

Scope: Eli on foot (and the people around him) at the Crab Pot (regents), Solarium (cancer, cancer-after), vineyard (taurus), cake (sagittarius), Beaumont Street steps (libra), Orpheus (scorpio), the square (leo-plaza, and Altair's kerb after the Leo race), Altair's kerb (virgo-kerb), Naomi's garage (aquarius), the Crab Pot again (rivalry-terms), the Front Gates and Conrad's forecourt (capricorn-gate). Audit only: no game file was changed.

## How it was checked

- **Code**: for each page, the walker (`walk()`), what it may stand on (`free()`), the blockers (`BLOCK`/`blocks()`), the floor height (`zAt`/`groundZ`/`posOf`), the camera (`walkCam()`), and the getting in and out of cars, read against every prop the page's `places.js`/`street.js`/`garage.js`/`city.js` draws in the walkable area.
- **Overlays** (`docs/polish/tools/clipping/routes-onfoot/page.mjs`, `taurus*.mjs`, `cancer.mjs`, shared helpers in `lib.mjs`): the page's camera is replaced by a top-down one, and `free(s,x,Eli)` is sampled every 0.2 to 0.5 m and drawn over the real render: **green dot = Eli may stand here**, faint red = he may not, **yellow = a BLOCK rectangle**, cyan = people. A green dot on top of a drawn thing is a clip. Shots in `docs/polish/shots/clipping/routes-onfoot/<page>-<view>.png`.
- **Walk probes** (`rivalry2.mjs`, `probe2.mjs`, `probe()` in `lib.mjs`): Eli is put next to a prop, the camera heading is set, KeyW is held, and his path is logged; the shot is taken from the game's own camera (`*-walk-*.png`).

Coordinates are each page's own road metres `(s, x)`: s along the road, x to its right, as in the code.

---

## Findings, most often hit first

### 1. Rivalry, `rivalry-terms`: Eli walks through his own Porsche; a ghost car blocks the street at the start line
- **Where**: the Crab Pot, Sunday 4 PM. Eli starts 1.45 m beside the Porsche (`PORSCHE` s -14, x 6.6). The walk lasts the whole step, until he boards at the end.
- **What happens**: the Porsche has no BLOCK, so he walks straight into its middle. A car-sized invisible wall stands in the middle of the street at s 0, x 1.6, where nothing is drawn.
- **Evidence**: probe `start (-14,4.2) walking +x → end (-14, 6.65)`, i.e. the car's centre line. Shot `rivalry-walk-porsche.png` shows him standing up through the roof. In the overlay `rivalry-north.png` the empty yellow box in the road has no car under it, and the red Porsche has no box. The BLOCK dump has `[-2.3,2.3,2.45,0.55]`, which is r at the kit's grid slot.
- **Cause**: `routes/rivalry/story.js:300` `cast();parkMe();...`. `cast()` ends in `blocks()` (`story.js:63`) while `r` is still on the kit's grid. `parkMe()` (`story.js:65`) then moves `r` to `PORSCHE`, and nothing rebuilds BLOCK until `story.js:216` (the gates).
- **Fix**: `parkMe();cast();` at `story.js:300`, or end `parkMe()` with `;if(W.P.ELI)blocks()`.

### 2. Capricorn: Eli rises out of the tarmac and sinks back into it beside a shut car door
- **Where**: at the gatehouse barrier (`capricorn-gate`, arrival), on getting back in after the form (`toCars`), and after the race at the top (`after`). Every playthrough sees all three.
- **What happens**: there is no door animation. He appears 1.15 m beside the car, starting 0.9 m below the ground (`lift:-.9`), and rises to standing in 1.1 s. To get in he sinks 0.9 m straight down into the road beside the closed door and vanishes.
- **Code**: `routes/capricorn/story.js:135-136` (out at the barrier), `:155` (in, `e.lift=-.9*sm(.4,1.3,q)`), `:288` (out after the race). Conrad has the same at `:151` and `:289`, though his gull-wing does open.
- **Fix**: the same page already boards properly at the Front Gates (`story.js:229-236`, `gboardStep`): `RDOOR.toL=1`, he turns, sits into `sideOf(...,-.36,.1)` with `lift -.62`, and the door shuts. Use that, or `getIn`/`getOut` from `../rivalry/doors.js` (INOUT `e911`), for the barrier, the forecourt and the top.

### 3. Car and bike footprints turned 90°: he walks into noses and tails, and invisible walls stand beside the cars
Every page writes car blocks by hand as `b(s, x, halfAlongS, halfAcrossX)`, which assumes how that page's first car was parked. Wherever a car or bike stands the other way, the box is sideways.

| Page / step | Thing | Code | Car's heading | Box (½ s, ½ x) | Result |
|---|---|---|---|---|---|
| sagittarius `cake` | Alexander's GT, the car the objective sends Eli to | `routes/taurus/people.js:24` (`b(c.s,c.x,.98,2.35)`), GT at `sagittarius/story.js:70,81` `GTBAY=[33,-9.6,PI]` | along s | .98 / 2.35 | walks ~1.3 m into the nose and tail; a 1.35 m invisible wall beside each door. The dumped box is `[32.02,33.98,-7.25,-11.95]`: 2 m along a car 4.6 m long, 4.7 m across a car 1.9 m wide. Overlay `sagittarius-barn.png`, right edge: both parked cars run along s and their boxes lie across them. The same page's barn has the taurus fault in the next rows (it uses `../taurus/people.js`) |
| sagittarius `cake` | Eli's Porsche, `parkMe([40.5,-11.6],PI)` | `taurus/people.js:25`, `sagittarius/story.js:83` | along s | .98 / 2.35 | same |
| capricorn `capricorn-gate` | Conrad's SLR (`a:0`) and the Porsche at the barrier and at the Front Gates | `routes/capricorn/people.js:17-18` (`b(c.s,c.x,1.0,2.35)`, `b(r.s,r.x,1.0,2.3)`) | along s (r.yaw -3.11 at the gates) | 1.0 / 2.35 | The step opens with "The Porsche" as the objective, so every player walks to it. Probe from behind: from s -4260.5 he walks to -4265.07, 0.27 m into the tail (`capricorn-walk-gate-porsche-tail.png`, waist-deep in the engine lid). Probe from the side: he stops at x 0.8, 1.7 m short of the car's flank, against an invisible wall. The dumped box is `[-4268,-4266,5.7,1.1]`. Overlay `capricorn-forecourt-b.png` shows the SLR running out of its box |
| taurus `vineyard` | the four old cars in the barn (`a:-PI/2`, across) | `routes/taurus/people.js:21` (`b(s,-38.4,2.35,1.05)`) | across (x) | 2.35 / 1.05 | walks 0.9 m into each nose and tail. Probe: from (47.9, -33.2) walking west he ends at x -36.55, 0.4 m inside the 911's tail, stopped only by the box. `taurus-walk-barn-911-nose.png` shows him waist-deep in the engine lid. Overlays `taurus-barn-inside.png`, `taurus-barn-eye.png` |
| aquarius `garage` | the 11 machines on the back wall (`a:±PI/2`), Theo's and Naomi's bikes (`PI/2+.2`) | `routes/aquarius/people.js:20,24` (`b(s,x,1.05,.45)`), bikes `aquarius/story.js:97-100` | across | 1.05 / .45 | front wheels stick ~0.3 m out of box + margin; overlay `aquarius-garage-in.png` |
| virgo `virgo-kerb` | the two 996s on the pavement, turned -1.1 rad | `routes/virgo/people.js:11` (`b(s,x,1.05,.4)`), `virgo/street.js:120` | 63° | 1.05 / .40 | the ends stick ~0.5 m out across the pavement; overlay `virgo-south.png` |

- **Fix, per line**: swap the two half-sizes where the heading is across: taurus `:21` → `b(s,-38.4,1.05,2.35)`; capricorn `:17` → `b(c.s,c.x,2.35,1.0)` and `:18` → `b(r.s,r.x,2.3,1.0)`; aquarius `:20` → `b(s,x,.45,1.05)` and `:24` by heading.
- **Systemic fix**: give `free()` an oriented box, as Scorpio already does (`routes/scorpio/story.js:146`, `box(cs,cx,a,L,W)`). Then put one `carBlock(c)` (s, x, a, half-length from the mesh, half-width) in a shared file and use it for every `CARS`, `BIKES`, `PARKED`, `KERB` and `r`. Until then, the bounding box of the turned car: `const c=abs(cos(a)),n=abs(sin(a));b(s,x,L*c+Wd*n,L*n+Wd*c)`.

### 4. Aquarius, Garage Day: in and out of the 911 by teleport
- **Where**: arriving at the garage (`parked()`), after the cones (`endCones`), Naomi getting out (`'tape'` → `sun-upgrades`), and getting in for the cones (`cones-in`).
- **What happens**: the driver vanishes from the seat, and the walker appears standing 1.3 m from the car, with no door. Getting in, Eli vanishes on the spot.
- **Code**: `routes/aquarius/story.js:207` `parked(){...CARS.red.who=null;Object.assign(e,{hide:0,s:CAR.s+.5,x:CAR.x-1.35})`, `:183`, `:143`, `:145` (`e.hide=1`).
- **Fix**: `getIn`/`getOut` with `RDOOR` from `../rivalry/doors.js`, as Libra, Virgo, Cancer and Rivalry do.
- **Same page, smaller**: after the cones the 911 stands wherever Eli stopped it, at any angle, and `endCones` does not call `blocks()`. Until `:188` it has no block, and its old box still stands where it was before.

### 5. Leo: the walking camera has no collision at all
- **Code**: `routes/leo/story.js:400-415` `walkCam()` puts the eye 3.9 m (4.6 m running) behind Eli at 1.85 m, with no check. The talk camera only picks a side.
- **Where it shows**: in the square, behind him through the tree trunks (x 13.4), the lamp posts (x 19, 32), the kiosk, the news stand, and the column's 4 × 4 m pedestal (s 2, x 37, 6 m high). After the race, at Altair's kerb (`ALT.wall` 13.4, walkable to 13.1), the eye is inside Altair whenever he turns his back to the building.
- **Fix**: copy Virgo's pull-in (`routes/virgo/story.js:363-372`: `open()` on BLOCK plus the street limits, stepping D down), and add `x<ALT.wall-.3` for the after-race part.

### 6. Rivalry, the Crab Pot terrace: props with no block, and the house front walkable to the wall
All of these sit on the way to the long table, which is the step's objective.
- **The second small table and its umbrella** (`routes/rivalry/places.js:178` `tb(cs+6.8,12.3,1.7,2)`) are not in `TABLES` (`routes/rivalry/people.js:60` lists only `long` and `small`). Overlay `rivalry-south.png`, top left: the blue and white umbrella has green dots under it. **Fix**: add `small2:{s:OLD(CRABPOT.house[0]+6.8),x:-12.3,len:1.7}` to `TABLES`.
- **The four half-barrel planters** at x -11.1, s -9.6, -14.8, -21.4, -26.6 (`places.js:181`, radius 0.4). **Fix**: in `blocks()`, `for(const t of [-8.4,-3.2,3.4,8.6])b(OLD(CRABPOT.house[0]+t),-11.1,.42,.42)`.
- **The Crab Pot's front wall** is at x -15.6, and `free()` allows `x>-15.6` (`people.js:19`), so he can put half his body into the façade. **Fix**: `x<-15.2`.
- **The picket fence and gardens of the house south of it** (x -10.9, s -44.5 to -53), and the utility pole in the verge (overlay `rivalry-south.png`, the dark pole with its cross-arm at about s -38, x -9.5), have no block. **Fix**: limit `x>-10.6` for `s<-44`, and add `b(-38,-9.5,.2,.2)`. Read the pole's exact place from `scenery.js`.
- *Not confirmed*: at the top (`gates`), the gate piers and the open leaves have no block in `rivalry/people.js`. The overlay at `M.gate` (`rivgates-gates.png`) drew no gates there, so where the piers stand in this page's metres needs checking.

### 7. Virgo, Altair's kerb: the ropes at the door and the kerb clutter
- **Code**: `routes/virgo/street.js:56-57` draws five rope posts and three ropes in front of Altair's door, `p(u,v)`: posts at u -.45 and -2 off the façade and v ±1.25 and 3.4 along it, with the ropes at 1.06 m. `street.js:106-110` draws a hydrant (s -16, x 8.1), two newspaper boxes (s -24 and -23.4, x 8.3), and a bin (s -30, x -8.4). None is in `blocks()` (`virgo/people.js:9-15`). Overlay `virgo-south.png`: green dots run over the boxes, the hydrant and the bin.
- **Fix**: `b(-16,8.1,.2,.2);b(-23.7,8.3,.55,.3);b(-30,-8.4,.4,.4)`. For the ropes, thin boxes `[ALT.door+1.2,ALT.door+1.3,ALT.face-.4,ALT.face-2.05]`, `[ALT.door-1.3,ALT.door-1.2,ALT.face-.4,ALT.face-2.05]`, `[ALT.door+1.25,ALT.door+3.45,ALT.face-1.95,ALT.face-2.05]`. These leave the lane between the ropes open to the door; check the sign of `v` against the probe shot.

### 8. Regents, `crab-pot`, leaving the table (scripted, in full view of the street camera): Eli and Charlie walk through the terrace planters
- **Code**: `routes/regents/story.js:126-130` `leavePaths()`. Eli goes from his place (4790, 11.55) to (4786.2, 10.6), and at s 4786.8 he is 0.35 m from the planter at (4786.8, 11.1), whose radius is 0.40 (`regents/places.js:181`). Charlie goes from (4790.9, 11.55) to (4796, 10.9), and at s 4793.4 he is 0.13 m from the planter at (4793.4, 11.1): straight through it.
- **Fix**: make each path's first point a step back off the table, then along the terrace's road edge: `ELI:[[t0,10.2],[E+3.0,8.3],...]` and `CHARLIE:[[t0+.9,10.2],[C+3.0,10.2],[C+3.0,8.3],...]`.

### 9. Leo, the lawns at the top of the square: feet sink about 0.25 m
- **Code**: `routes/keep-up/city.js:688` draws the lawns behind a 0.4 m kerb at x > 35.6 (Leo's x), for ku 8406 to 8450 and 8484 to 8510, which is Leo's s 20 to 44 and -14 to -40. All of that is inside `free()`'s plaza (`x<42`, `routes/leo/people.js:19-23`). `groundZ` (`leo/people.js:8`) gives 0.15 there.
- **Fix**: `x<35.3` in `free()` for those s, or return .34 from `groundZ` on the lawns.

### 10. Cancer, the Solarium deck: the camera has only the pool-house rule, and grazes the umbrellas
- **Code**: `routes/cancer/story.js:457-470`: the only guard is the pool house (`cs=max(...,-39.5)`) and the rise over the deck's edge. The free umbrellas (`places.js:160,201-203`, r 1.6, h 2.3) have their valance from 1.86 to 2.02 m over the deck. The eye is at deck + 1.85, so walking past the umbrellas along the pool, the orange and white band sweeps across the lens. Under the table umbrellas (valance bottom at 2.01) the canopy fills the top of the frame.
- **Fix**: use the other pages' `open()` pull-in, and add an overhead check: within r + 0.3 of an umbrella, lower the eye to 1.6.
- Everything else on the deck and the lot is blocked well (overlays `cancer-solarium-{lot,deck-north,deck-south}.png`). Two small things: the flower bed between the lot and the planter wall is walkable, and the deck steps are a ramp (`people.js:8`), so feet float or sink about 0.1 m on each tread.

### 11. Small ones
- **Capricorn, the Front Gates**: the pier boxes (`capricorn/people.js:12`, `b(GATE.s,e*8.1,1.15,1.15)`) sit about 1.4 m inside the drawn piers, whose caps are centred near |x| 9.5 (overlay `capricorn-gates.png`). That puts an invisible wall on the road's shoulder at |x| 7.0 and leaves the outer half of each pier open. **Fix**: `e*9.5`, ±1.35.
- **Aquarius, the garage**: the lift's arms lie on the floor across the middle of the garage, and only the two posts are blocked (`people.js:22`). The arms are low, so this is minor.
- **Taurus, the lot**: the line of railway sleepers along the front of the lot is walked through at floor height.
- **Getting out at Cancer, Libra and Taurus**: the INOUT stand point is 1.2 m from the car's centre line, but the box with its margin reaches 1.25 to 1.28 m. `clear_()` then shifts him 5 to 8 cm as soon as he is out, a tiny pop.

### Pages that are clean
- **Scorpio, Orpheus** (`scorpio-orpheus`): the street has the rope, the canopy poles, the valet's stand, the lamp, both cars and both bikes as oriented boxes, and the room has its own solids (`room.js:208-226`). Overlay `scorpio-street.png` shows nothing walkable on a drawn thing.
- **Libra, the front steps** (`libra-steps`): the pedestals, lanterns, planters, awning poles, kerb lamps and the parked cars are blocked, and the floor follows the four steps (`libra/people.js:3-6`). The page has the same ordering bug as finding 1: `steps.js:387` is `cast10();parkMe();`, `cast10()` calls `blocks()` at `steps.js:63`, so the Porsche at the kerb (s 4976.5, x 3.92) has no box (overlay `libra-house.png`, the red car with no yellow box). It does no harm today, because `steps.js:365` starts the Tripp scene, which walks Eli as a ghost, once he is within 3.6 m of the car, before he can touch it. Still, swap the order to `parkMe();cast10();`.
- **Taurus**: the lot and the table are clean (overlays `taurus-top-lot.png`, `taurus-top-table.png`). Only the barn has a fault (finding 3).

---

## Systemic causes and fixes

1. **Hand-typed blocks drift from what is drawn.** Every page keeps one list of things to draw (`places.js`, `street.js`, `city.js`) and a second, hand-copied list of things in the way (`blocks()`). Anything added later to the first, such as the second small table, the planters, the kerb clutter or the Altair ropes, never reaches the second.
   **Fix**: let each drawing call that makes something solid push its own footprint, e.g. `solid(s,x,halfS,halfX[,a])` next to `tb(...)`, `bin(...)` and `post(...)` in places.js, into a `SOLIDS` list that `blocks()` copies. Even just exporting the placement arrays (`[[s,x],...]`) and looping over them in `blocks()` would have caught findings 6 to 8.
2. **Boxes are axis-aligned, and their (½ s, ½ x) order is guessed per page.** This is finding 3, on four pages.
   **Fix**: oriented boxes in `free()` (Scorpio's `box()`), with one shared `carBlock(c)`.
3. **BLOCK is a snapshot.** It is rebuilt only when a page remembers to (rivalry `cast()` before `parkMe()`; aquarius after the cones).
   **Fix**: rebuild BLOCK whenever a parked car or bike changes (a `moved()` call in `parkMe()`, `lot()` and the car-step end), or check cars live in `free()` from `CARS`/`r` instead of the snapshot.
4. **Camera collision is 2-D, stepped and partial.**
   - Leo has none. Cancer has only the pool house.
   - Taurus, Sagittarius, Aquarius, Libra, Virgo, Rivalry, Capricorn and Scorpio pull the eye in through BLOCK in 0.25 m steps, recomputed every frame with no easing, so it pops in and out along walls and cars (`for(;D>1.1;D-=.25)` in each `walkCam`).
   - `WALLS()` (taurus/sagittarius `story.js`) leaves out every block under 1.3 × 1.3 m, so the line test ignores posts, trunks and lamps.
   - Nothing looks up: umbrellas, awnings, the barn's eaves and the garage-13 lintel are never tested.

   **Fix**: one shared `camPull(e,A,Dmax)` that ray-tests BLOCK, every thin block included, eases D (fast in, slow out, about 8/s and 2/s), and takes a per-page list of overhead boxes `[s0,s1,x0,x1,zBottom]` that lower the eye.
5. **Getting in and out of cars is done three ways.** The good way is the door opens, the walker turns and sits into the seat, and the door shuts (`getIn`/`getOut` with `INOUT`, `RDOOR`: cancer, libra, virgo, rivalry, leo, Capricorn's Front Gates). The bad ways are a teleport (aquarius) and rising out of or sinking into the ground (capricorn's barrier, forecourt and top). Sagittarius hides the boarding off-screen (`boardCar`, `inPicture`), which is fine.
   **Fix**: move `getIn`/`getOut`/`rideStep`/`INOUT` into one shared racekit file and use it everywhere.
6. **People pass through people.** In every `stepPerson`, an NPC blocked for 1.2 s walks on through whatever is in the way, Eli included (e.g. `cancer/people.js:45`: `if(p.wait>1.2){p.s+=...}`). Scripted walks set `ghost=1` and go in straight lines between hand-placed points; only Leo has a path search (`leo/story.js:103`).
   **Fix**: when `wait>1.2`, side-step (try ±60° for 0.5 s) instead of passing through, and run scripted ghosts through Leo's grid search against BLOCK.

## Tools
- `docs/polish/tools/clipping/routes-onfoot/lib.mjs`: the top-down free()/BLOCK overlay (`run`) and the walk probe (`probe`).
- `page.mjs <key,...>`: overlays for rivalry, rivgates, leo, virgo, aquarius, capricorn, scorpio, libra, sagittarius.
- `taurus.mjs`, `taurus2.mjs`, `cancer.mjs`, `rivalry2.mjs`, `probe2.mjs`: page-specific overlays and probes.

Run any of them through `bash docs/polish/tools/slot.sh node <script>`.
