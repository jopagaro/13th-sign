# Audit: the school (Redwood Academy) in every view

Polish round, 23 Dec 2026. Audit only: no game file was changed. All screenshots are in `docs/polish/shots/school/` (git-ignored).
**Start with `shots/school/contact.jpg`**: 20 views of the school's surroundings, Friday to Monday, in story order, numbered as below.

How they were taken: `docs/polish/tools/school/shoot.mjs` (one headless page at a time, through `tools/slot.sh`). Walked pages use the opening's own
free camera (`active=scenes.yard; active.scene.free={eye,at,fov}`, campus coordinates). Race pages get a campus-to-world camera (`CW`) and
`drawEnvironment`'s `s` pinned so the right chunks draw (`tools/school/race-common.js`). The `job-*.js` files there are the exact views, so they can be re-shot after fixes.

## The short version

The walked school (the opening page, `courtyard/scene.js`) and the night roads (Going Home, Virgo, Ridge Gate) put the school in redwoods.
**The day roads do not.** The Regents and the Rivalry (Saturday 11 AM, Sunday 4:30 PM) show the school on a bare golden-grass plateau with a few
scattered firs and a park of gold maples. Their own school trees are being lost to a bug (finding 1). The Keep Up lane (Friday 11 PM, also
Libra, Going Home, Virgo, Pisces) is an open lawned parkway with hedges and two extra buildings, not a redwood lane. These are the "normal trees" the user saw.

The **best redwoods that exist**, for others to reuse:

| use | implementation | why |
|---|---|---|
| Walked scenes, close up | `courtyard/scene.js:187` `redwood(x,y,h,r,n,solid)` | Tapered 7-piece trunk with a flared foot, then a spiral of needle-spray quads (`LEAF.branch`) with AO. Reads as a redwood at 2 m and at 60 m (shot 1, `op-courtyard-carpark-to-lodgegate.jpg`) |
| Roads, near (0 to 300 m) | `routes/sagittarius/school.js:32` `redwood(x,y,z,h,{lod})` + `rwBole` | The only road redwood with a bare lower bole, dead stubs, uneven tiers of drooping limbs and a leader. Has an LOD (`lod:1`). Shots 10, 11 |
| Roads, far (300 m+) | `routes/sagittarius/school.js:64` `farRedwood()` | Post bole plus a ragged column of 15 sprays. Cheap |
| Density, "stuck in the trees" | `game/world.js:217-235` (Ridge Gate) | Not a better tree, a better **forest**: a 0.35 to 1.2 m trunk post every ~2 m each side, 7.7 to 12.5 m off the road edge, 22 m tall, with fern/crown/fir cards behind. This is the look the user means (shot 20, `ridge-d-front-from-east.jpg`) |
| Avoid | Keep Up `trunk()+crown()` (`routes/keep-up/pass.js:63-73`), the `'red'` card (`routes/regents/media/forest.png`, left half) | The card is a fat Christmas-tree silhouette, foliage from a third of the way up. From the road it reads as a spruce, not a redwood |

Recommended approach: a shared `redwoodGrove(K, points, {near, far})` built from Sagittarius's `redwood`/`farRedwood`, planted at Ridge Gate density
round the campus on every road that shows the school. The walked scene keeps `courtyard/scene.js`'s own tree, but its colour by day should come down
(finding 9).

## Findings, worst first

### 1. The Regents and the Rivalry: the school's own redwoods are lost (double transform)
- **Pages/steps:** `routes/regents` (Saturday `regents`, 11:00, and its crane), `routes/rivalry` (Sunday `rivalry`, the finish at the Front Gates, 5:05).
- **What is wrong:** no redwoods in the quad (CAMPUS: three, 23, 20 and 15 m), none round the car park walls, none behind the ranges or round the forecourt.
  The quad is bare paving and hedges. Shots: `regents3-quad-to-tower.jpg`, `regents3-quad-to-northhall.jpg`, `regents-b-aerial-se.jpg`, `rivalry-b-aerial-se.jpg` (contact 7, 8, 13).
- **Cause:** `routes/regents/academy.js:17` `crown()` turns Keep Up's point into a road point with `schoolAt()` and calls `redwood()` (`regents/land.js:56`).
  But `redwood()` draws through `K.q4`/`K.q`, which `schoolByDay()` has replaced for the build (`academy.js:51-58`). Those replacements apply `T` (the
  campus transform) **again** and recolour everything (`q4` becomes kind 1 with a fixed colour, boughs become kind 5 with `day()` colours). The trees end
  up mirrored to the wrong place and unlit. `treeCard()` at `academy.js:18` has the same fault. `routes/rivalry/academy.js:17-18` is a copy.
- **Fix:** do what Sagittarius already does (`routes/sagittarius/school.js:70-73`, `:112`): in `crown()`, `treeCard()` and `maple()`, push a closure
  onto `SCHOOLTREES` and draw them after `schoolGrounds()` returns, when `K` is restored:
  `function crown(x,y,z,h){const p=schoolAt([x,y,0]);SCHOOLTREES.push(()=>redwood(p[0],p[1],p[2]-.2,h/.92,.42+h*.012,{n:16,from:.3}))}`, then
  after the `try{schoolGrounds(...)}finally{...}` in `schoolByDay`: `K.group({far:1300},()=>{SCHOOLTREES.forEach((f,i)=>{f();if(i%12===11)K.put()})});SCHOOLTREES.length=0;`.
  Same in `rivalry/academy.js`. Better: plant Sagittarius's `redwood()` here too (see the table).

### 2. The Regents and the Rivalry: the school stands in open golden grassland
- **Pages/steps:** same as 1. The player sees it in the crane shot that opens the Regents (car park, Lodge Gate), on the start line, and at the Rivalry's finish.
- **What is wrong:** through the Lodge Gate there is a bare yellow hillside with a few firs (`regents-a-carpark-to-lodgegate.jpg`, contact 6), half an hour
  after the walked quad showed a wall of redwoods there (`op-satquad-carpark-to-lodgegate.jpg`). From above, the school is on a mown plateau with a
  view of the bay (`regents-b-aerial-se.jpg`). The start is a gold-maple park avenue with open lawns (`regents2-intro-05.jpg`, contact 9). This is the
  clearest "normal trees" picture.
- **Cause:** `routes/regents/land.js:29` `WOOD=[[-340,.12],[330,.15],[440,.8],...]`: wood density 0.12 to 0.15 for the first 440 m. `forest()`
  (`land.js:85`) only starts at `s=392`. Round the school there is only `slopes()` (grass tufts, shrubs) and the far "hills that close the view" at
  130 m+ (`land.js:105`). `rivalry/land.js` is a copy.
- **Fix:** make `WOOD` 1.0 from -340 to 440. Extend `forest()` to start at `s=-232`, keeping out the campus footprint (campus x -85..105, y -78..58, plus the
  avenue strip; the box `schoolByDay` already flattens at `academy.js:28`). Behind the school (campus north and west of the ranges) plant 30 to 50 m redwoods at Ridge Gate
  density (`game/world.js:217-235`), with `farRedwood`s up the hill. Along the avenue keep the maples at 13.5 m, but put a solid redwood wall from 20 m
  out (CAMPUS: "Maples ... along the drive, redwoods behind them and round the forecourt"). Sagittarius's avenue (`sag-d-front-from-east.jpg`, contact 10) is the model.

### 3. The Keep Up lane (city road out of the Lodge Gate) is an open parkway, not a redwood lane
- **Pages/steps:** Keep Up (Friday `keep-up`, 11:00 PM: the whole start), Libra (`libra-road`, 7:25 PM), Going Home (`race-home`, 3:30 AM arrival), Virgo (`virgo`, the race home, 1:41 AM),
  Pisces (`long-way-home`, the Monday 7:20 AM arrival), and Leo (it includes `pass.js`).
- **What is wrong:** past two trunks at the gate, the first thing the race shows is a wide wet road with double yellow lines, clipped hedges, lamp
  standards, wide lawns and a few thin firs (`ku2-intro-04.jpg`, `ku-i-lane-south.jpg`, `libra-00-default.jpg`, contact 2, 3, 12). It also has **two
  three-storey "houses of the Academy" and a second chapel with a spire** on the lane, which CAMPUS does not have (its one chapel is in the north range).
- **Code:** `routes/keep-up/pass.js` `buildPass()`: the drive `group({to:620})` from `:92` (lawns `:100-106`; specimen trees `:107-110`, 26 per side, half of them `'fir'` cards;
  `hallBlock` `:115`; the chapel `:133`). Going Home and Virgo copy it, reversed (`routes/going-home/school.js:105` `keepUpLane`, `routes/virgo/school.js:105`).
- **Fix:** drop the lawns, hedges, `hallBlock`s and the chapel. Line the lane with redwoods at Ridge Gate density: trunk posts every 2 to 3 m at 7.5 to 14 m out,
  crowns from 55% of their height up, ferns at their feet. Use Sagittarius's `redwood({lod})` within 30 m and `farRedwood` beyond. Keep the iron lamps
  (CAMPUS: "the same lantern"), the Academy gates at s 392 and Summit Gas. Make the road one paved lane each way with pale kerbs and no centre line
  until the Academy gates, as a private drive would be. Change it in `pass.js`; Going Home and Virgo should then call the same function rather than keep a copy.

### 4. Crownless trunks behind the Lodge Gate ("telephone poles")
- **Pages:** Pisces (Monday dawn, the race's last view), Going Home, Virgo, Keep Up, Libra.
- **What is wrong:** behind the gate stand ten bare 23 m cylinders with no branches. At night they are dark sticks (`goinghome-a-carpark-to-lodgegate.jpg`). At Pisces's
  dawn they light up as gold poles (`pisces-a-carpark-to-lodgegate.jpg`, contact 15).
- **Code:** `routes/keep-up/pass.js:83`, `routes/going-home/school.js:117`, `routes/virgo/school.js:117`: `post(at(j,r*e,-.2),at(j,r*e,23),.8,...)`. Their
  foliage cards (`:84`) stand 4 to 12 m further out, so from the car park the post has no crown.
- **Fix:** replace each post with `trunk()+crown()` or, better, the shared redwood with its crown on the trunk. In Pisces's dawn, also take the trunk's glow
  down (it uses the night material, `routes/going-home/school.js:27-29`).

### 5. Capricorn's school at the end of the avenue is a box with a spire, and its Front Gates are not the Rivalry's
- **Page/step:** `routes/capricorn` `capricorn-gate` (Sunday 5:05 PM). It continues the Rivalry's finish with no cut.
- **What is wrong:** the school 392 m away is a flat beige box 96 m wide with a square tower and a **pointed slate spire to 34 m**, with no dial
  (`capri-zoom-distant-school.jpg`, contact 14). CAMPUS: the front is 70.2 m, the tower top is "lantern and finial, 27.5 m, no spire". The gates are its own:
  piers 4.3 m plus cap and lantern to about 7 m, stone-and-railing walls, leaves swung *out*, a white rail fence and a playing field. The Rivalry
  hands over from the shared gates (`keep-up/academy.js` `avenue()`: piers 3.5 m, low estate wall).
- **Code:** `routes/capricorn/gates.js:83-90` (the box), `:41-66` (gates), `:67-72` (fence, field), `:48-50` (the avenue paved with yellow lines).
- **Fix:** add `../keep-up/academy.js` and `../regents/academy.js` to `routes/capricorn/files.txt`. Call
  `schoolByDay({o:AP(GATE.s), X0:427.2, Y0:-5.8, h:heading(roadStart)+PI, only:'front', avenue:392, gates:392})` as Sagittarius does
  (`routes/sagittarius/school.js:111`). Delete the box and the own gates. Or, cheaper, use `campus.js` (the low-detail road model CAMPUS names). Plant redwoods
  behind the maples as in finding 2.

### 6. The walked school ends at the wall: the lane outside the Lodge Gate is empty floor
- **Page/steps:** opening, Monday `gates` (7:20 AM). The Porsche and Marina's car stand on the lane outside the shut Lodge Gate, and Marina drives
  off down it. Also any look back through the gate at night (`courtyard`, `service-entrance`, `sat-home`).
- **What is wrong:** south of the gate the walked world is a flat beige plane with one row of trunks and the sky's hill line
  (`op-gates2-lane-south.jpg`, contact 16; `op-courtyard2-lane-south.jpg`). Pisces delivered him a moment earlier onto Keep Up's lane (lamps, kerbs, the Academy gates).
  The aerials show the walked school as a tile in a void (`op-satquad-aerial-east.jpg`, contact 19). Only cranes and the Monday shots see that.
- **Code:** `courtyard/scene.js:190-192` (the `put()` rings of woods, `BACK0..BACK1`). The lane is not built.
- **Fix:** in `courtyard/scene.js`, build 120 m of the lane south of the gate: asphalt 6.6 m (`pave(-3.3, -57-120, 3.3, -69)` as `keep-up/academy.js:132` does),
  two lamps as Keep Up's (`pass.js:86-89`), and `redwood()` both sides every 6 to 9 m at x ±7.5..±20. Fade the ground into a far ring of
  `redwood(..., n=24)` or cards out to about 150 m all round, so no edge shows from the Monday crane. Keep the trees out of `AREAS`/`CAM`.

### 7. Same day, different school: Saturday 10:31 AM walked versus Saturday 11:00 AM race versus 5:00 PM race
- **Pages:** opening `sat-quad` (walked, redwood ring), Regents 11:00 (no trees, gold grass), Sagittarius 5:16 (redwoods, brown maples, bare brown hillsides).
  Contact 5 to 11.
- **What is wrong:** apart from 1 and 2, the maples are three different trees: gold fluffy `broadleaf` (Regents, Rivalry, Capricorn's `gMaple` copy),
  brown-orange ball `mapleW` (Sagittarius), none (Ridge Gate). The avenue is a public road with double yellow lines (Regents, Rivalry, Capricorn) or
  plain asphalt (Sagittarius). Fences differ: white rail fences and a playing field on Regents, Rivalry and Capricorn, none on Sagittarius.
- **Fix:** one maple, one avenue: `keep-up/academy.js` `avenue()` is the shared builder. Make every road plant through it (Capricorn included). No centre line on
  the avenue (CAMPUS: "9.8 m of asphalt with pale kerbs"). Pick Sagittarius's redwoods-behind-maples as the one look.

### 8. Window views from inside disagree with the plan
- **Room 207 by day** (opening `sat-morning`, `sun-wake`, `bt-*`): the window shows a green rolling hill under a pale sky, no redwoods and no Whitcombe
  House (`op-satmorning-window-zoom.jpg`, contact 17). CAMPUS: "The west lawn and the redwoods". Code: `room/dorm.js:330` (kind 9, sky and moon) with
  `opening/day.js:6,13` (`hill`). Fix: add redwood ranks to the k==9 shader; `classroom/classroom.js:291-299` `trees()` is the function to copy. Add
  Whitcombe House's roofline 26 m off, low in the frame.
- **Room 12** (opening `classroom` 3:15 PM, `late-for-class`/`class` Monday 8:02 AM): the windows show glare and squiggly tree silhouettes standing on the
  ground at eye height (`op-latefc-window-zoom.jpg`, contact 18). It is the third floor of Main and should look **down over the quad at North Hall's front**,
  with redwoods above its roof (CAMPUS "What is behind which windows"). Code: `classroom/classroom.js:294-299`.
  **Time of day:** on Monday at 8 AM the sun comes in through these west windows (`opening/monday.js:181` `setSun`: `d=[-.86,...]`, the sun in the west). The same walk's
  gates scene, ten minutes earlier, has the sun in the east (`monday.js:98`). The sun cannot enter a west window in the morning. Fix: in the morning keep
  `sunD` east (behind the room), no sun patches, cool fill from the sky (as `opening/day.js:8-9` already reasons for Room 207).
- **North Hall corridor windows** (opening `hall`, `sneak`, `sat-*`): the traced view (`dorm/dorm.js:267-310`) still has the flat-topped 25 m box tower (`BA[1]/BB[1]`, dial
  at z 16.2), round-headed windows on every range and no new tower head (`op-sneak-window-zoom.jpg`). CAMPUS lists these as "not yet in the game". Fix: as CAMPUS says,
  the tower box to 8.4 wide and 13 m tall with a 6.3 m clock stage to 18.3 m, hipped roof, lantern and finial; square stone-framed windows on the quad faces.

### 9. The walked school by day: the redwoods read as bright spruces, and the back row is thin
- **Pages:** opening `hall` (3:30 PM), `sat-quad`, `sun-wake`, `gates`.
- **What is wrong:** by day the needles are lime green with orange trunks, and the woods behind Main and the chapel are a sparse row of
  thin spires with sky between them (`op-satquad-quad-to-tower.jpg`, `op-hall-quad-to-tower.jpg`). At night the same trees look right (`op-courtyard-*`).
- **Code:** `courtyard/scene.js:190-192`: `n=34..42` sprays, radius `h*.085+1.2`, and one ring 1 to 3 deep. The day tint comes from `LEAF.branch`/`branch2` and the
  day light in `courtyard/layout.js:15,18`.
- **Fix:** a second and third ring behind the first (y 50..75, x ±50..±80), radius `h*.11+1.5`, n 56 or more. Colour toward redwood blue-green (about
  `#3f5a44` lit, trunks `#6b3a2a`), not lime. Taller trees behind Main, 40 to 50 m, so they overtop the 27.5 m tower as CAMPUS says.

### 10. Keep Up's start (night) is thinner than Going Home's (same place, four hours later)
- Going Home and Virgo build a dense wood round the campus (`goinghome-b-aerial-se.jpg`). Keep Up and Libra, which use the same `schoolGrounds()`, show sparse
  trees and open lawn (`ku-b-aerial-se.jpg`, `libra-b-aerial-se.jpg`). Only the crane and the first seconds show this. Fixing 3 covers most of it. Then plant
  the same outer wood in `pass.js` that `going-home/school.js` plants.

### 11. Names of gates and places disagree
- `PLAY.html` names Friday's 10:38 PM step **"Front Gates"**. The step's title in `systems/friday.js:97` is "Lodge Gate", and Vera is at the Lodge Gate. Rename the card to "Lodge Gate".
- Monday `gates`: `systems/sunday.js:88` `place:'The service gate'`, but PLAY says "Pembroke at the Lodge Gate". The dialogue (`writing/sunday/dialogue-sunday.js:796`) puts
  the service gate "along the drive and into the service lane behind the kitchens" (CAMPUS: the service lane runs from the drive's north fork). But
  `opening/monday.js:4-5` and `monday/patch.py` build it **in the car park's west wall**, where CAMPUS has only a plank door to the Athletic Building.
  Pick one. CAMPUS's service lane is the plan; if the west wall stays, change the dialogue's note and add the gate to CAMPUS.
- `capricorn-gate`: `place:'Conrad’s gatehouse'` (`systems/sunday.js:55`), but the step starts inside the school's Front Gates.

### 12. Interior and exterior agreement
- **Carrow House** (`bt-carrow`): its front door in the south range opens onto North Hall's own lobby, stairs and 40 m corridor, recoloured (`opening/blacktie.js:3-4`,
  `opening/carrow/house.js`). Carrow is 17.6 x 8 m and two storeys (CAMPUS). Inside, it is three times longer than its building. Few players will
  measure it, but its windows show North Hall's view (the quad from the west), not the quad from the south. Fix if cheap: shorten the corridor and turn the window view.
- **Pembroke's office** (`damage-control`): "off the cloister", the window "looks out on the Headmaster's own court" (`opening/sunday/office.js:2-3`).
  A room off the cloister is in the north range. CAMPUS has no Headmaster's court there, and the Headmaster's study is in Main behind the tower. Add the
  office to CAMPUS's table and make its window show the quad (or move it into Main).
- **Monday gates** (`op-gates-00-default.jpg`): Pembroke sits **inside** the shut Lodge Gate while his Jaguar is outside on the lane. Then "the Jaguar goes after her".
  Seat him outside by the car, or open the gate for him.

### 13. Smaller things
- The Regents' lane south of the Lodge Gate (`schoolGrounds({lane:90})`) is a narrow cracked path up a bare hill (`regents3-lane-south.jpg`). Friday's
  is a lit two-lane road. Draw Keep Up's lane look there too (after fix 3).
- Tree foliage on roads is cut off with distance: the shaders discard `k==2/3/22` past `far+8` (e.g. `routes/keep-up/world.js:267`, `game/world.js:136`).
  Trees round the school pop in and out as the crane rises. The art agents own this. For the school, give its wood `far:1500` or more.
- Clock tower top: the walked quad (`courtyard/scene.js:82`) and the shared builder (`keep-up/academy.js:259`) both have the CAMPUS head (lantern and finial). Only Capricorn (5) and North
  Hall's windows (8) are still wrong.
- Props the dialogue names on campus that are not there: Mr. Briggs's **dog** (`sun-briggs` note, "with his dog"; nothing in `opening/monday.js` or `monday/gateprops.py`).
  Monday's folding chair and blanket are there. Tripp's car on the grass (`sat-quad`) is there.

## What was looked at

| page, step | shots (prefix) | school surroundings | tree code |
|---|---|---|---|
| opening `classroom`, `late-for-class` | `op-classroom-*`, `op-latefc-*` | window shader: ridge, two redwood ranks | `classroom/classroom.js:291-299` |
| opening `hall` (3:30 PM) | `op-hall-*` | redwood ring, thin by day | `courtyard/scene.js:187-192` |
| opening `sneak` | `op-sneak-*` | traced window: box tower, cone trees | `dorm/dorm.js:267-310` (`TR[]`) |
| opening `courtyard`, `service-entrance`, `sat-home` (night) | `op-courtyard*`, `op-service-*`, `op-sathome-*` | redwood ring, good | `courtyard/scene.js` |
| opening `sat-morning`, `sun-wake` (Room 207) | `op-satmorning-*`, `op-sunwake-*` | green hill, no trees | `room/dorm.js:330`, `opening/day.js` |
| opening `sat-quad`, `bt-card`, `gates` | `op-satquad-*`, `op-btcard-*`, `op-gates*` | redwood ring; void beyond | `courtyard/scene.js` |
| Keep Up `keep-up` | `ku-*`, `ku2-intro-*` | trees at the gate, then lawned parkway | `keep-up/academy.js:286-294`, `pass.js:63-110` |
| Regents `regents` | `regents-*`, `regents2-*`, `regents3-*` | **none at the school**, gold grass, maples | `regents/academy.js:17-18`, `regents/land.js:29,85` |
| Sagittarius `sagittarius` | `sag-*` | redwoods + brown maples, bare hills | `sagittarius/school.js:32-112` |
| Going Home, Virgo | `goinghome-*`, `virgo-*` | dense dark wood; lawned lane; bare poles | `going-home/school.js`, `virgo/school.js` (same file) |
| Libra `libra-road` | `libra-*` | Keep Up's lane | `keep-up/pass.js` |
| Rivalry `rivalry` | `rivalry-*` | as the Regents | `rivalry/academy.js`, `rivalry/land.js` |
| Capricorn `capricorn-gate` | `capri-*` | box school, maple avenue | `capricorn/gates.js:24-110` |
| Pisces `long-way-home` (arrival) | `pisces-*` | Going Home's, at dawn: gold poles | via `going-home/school.js` |
| Ridge Gate | `ridge-*` | the redwood corridor (target) | `game/world.js:160-235` |

Not shot: the Sagittarius `sagittarius-after` cine and the Libra `libra-steps` return (they reuse the same builders shot above). Aquarius, Observatory road and
Leo show no school (Leo includes `pass.js` but starts in the city). The distant clock tower from other roads: none of the other route pages draws the tower.
