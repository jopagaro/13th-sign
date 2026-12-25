# racekit: the shared race code

The approved Ridge Gate race, generalised. A road supplies `world.js` and `landmarks.js` (or its own list of files); everything else comes from this folder. With no `ROUTE` object the page **is** Ridge Gate: same handling, cameras, HUD, opening and stopwatch.

## Merging a road onto the kit

1. Keep `world.js`, `landmarks.js` and the road's own `media/`. Its copies of `engine.js`, `race.js`, `main.js`, `ui.js`, `sound.js`, `game.html` and `pack.py` are no longer used. If any was edited, move the edit into `ROUTE` (below) or bring it to the kit; do not copy the whole file over the kit.
2. From the road's folder run `python3 ../../racekit/pack.py`. It writes `The-13th-Sign-<Title>.html` there. Useful options: `--out NAME`, `--skip forest,hall` (shared textures the road never samples), `--test '{"mode":"cruise"}'` (lay fields over `ROUTE` for a try-out).
3. Every `.jpg`/`.png` in the road's `media/` becomes a texture with the file's name. `media/cars.json` + `cars.bin` there replace the kit's three street cars and are also readable by `landmarks.js` as `data.cars`.
4. `drawEnvironment(s,x,yaw,b,bx,by,t,brake)`, `at`, `heading`, `height`, `surface`, `track`, `roadStart`, `finish`, `signs()` and `buildRoad()` must exist, as in the base. `b` is -10000 when no original rival bike is on the road. Extend `track` at least 120 m beyond `finish`.
5. A road in more files lists them in `files.txt`, in loading order, e.g. `route academy tunnels bridge city world pass build`. They take the place of `landmarks world`; `ROUTE` may be in any of them. They load after engine.js and before bike.js and race.js.
6. Optional functions a road may define: `setupRoute()` runs once when the page opens, before `signs()` and `buildRoad()` (make extra textures here; may be async); `parkedInView()` returns parked cars to draw with the traffic's shader, `[{m:CARMESH[name],k:'car',s,M,d:distance,vis:1,paint,brake:0,steer:0,lean:0}]`; `beaconSeen(p)`.
7. Do not reuse these top-level names: RIDER RB RIMS riderBones VT BIKE CARMESH KD ME PAINTS RIGS RT dirPool fleet fleetDraw fleetList fxBuf fxPr fxVao gridS guidePace holdEnd kitCars meshVao nextRival ordinal paintFinish paintOf reach rivalView roadFX rollTo sightline standings stay streetMesh thread touchPlayer trafficCars tunnelAt verdict.

A countdown, guide car, parking bay or destination HUD written for one road should be removed: the kit has them.

## ROUTE

Put `const ROUTE={...};` at the top of `world.js`, ending in `};` on the same or a new line. Everything is optional except `id` and `title`.

| Field | Meaning (default) |
| --- | --- |
| `id`, `title`, `place`, `when`, `region` | Hand-off name; title screen and result; caption at the start. `region` is the small line (PORT AURELIA / OCTOBER 2006) |
| `mode` | `'race'`, `'timetrial'` or `'cruise'` (`race`) |
| `opponents` | 0 to 7, see below. Race only; a cruise uses the first one as a guide |
| `traffic` | `true`, a density (1 = a car about every 195 m in each lane) or `{density,lanes:[[x,dir],...],speed:[18,24],from:150,to,kinds:['saloon','offroad','taxi',...]}`. Repeat a kind to see it more often. `dir` is 1 with you, -1 oncoming; speeds in m/s |
| `half` | How far the car's centre may go from the middle, metres: a number or `s=>...` for a road that changes width (4.61, Ridge Gate) |
| `stop` | Metres along the road where the run really ends, past `finish`. After the flag everyone rolls on to it and stands still, and the hand-off fades only then |
| `corner` | How much a corner slows the opponents (404, never more than 26 m/s off). Raise it on a tight, twisting road |
| `air` | `s=>[sight,r,g,b]`: how far one can see and the fog colour there (an extra first value is ignored). Cars and headlamps then fade into the road's own fog and show up to `sight` away (120 to 620 m) |
| `startX` | Player's grid position (-1.37; 2.3 in the right lane with traffic or in a cruise) |
| `sections` | `[[s,'Name'],...]` shown on the HUD as you reach them |
| `tunnels` | `[[from,to],...]`: echo, low overhead camera, hidden lamps |
| `checkpoints` | Split marks in metres (20, 40, 60, 80 %) |
| `limit`, `bonus`, `warn` | Time trial: seconds; seconds added at each checkpoint (number or list); clock goes red below `warn` (20) |
| `failText`, `winText` | Heading of the result card |
| `failGo` | `true`: running out of time also goes on to `next=`, with `won=0` (the retry card stays) |
| `park`, `dest` | Cruise: `{from,to,x:[left,right]}` parking bay (last 46 m, full width); name on the HUD (`place`) |
| `flyby` | Seconds of the crane shot before the lights (4.2, 0 for none) |
| `intro` | `true` only for the Academy opening with Vera; needs an uncoloured bike as first opponent |
| `music` | Level of the race loop (1; cruise .42) |
| `fog`, `sight` | Distance at which headlamp pools fade (135, or .85 of `air`'s sight); how far from the road lamps may be seen across a bend (22, raise it in open country) |
| `people` | `true`: the cast's own people drive the cars (Eli, Aria, plain drivers in traffic) in place of the dark figures. An opponent's `driver:'name'` picks one of `media/cast` |
| `rider` | `true`: the cast ride the motorcycles, each by the opponent's name in small letters (`vera`, `gemma`, `theo`; the player is `elirider`), in place of the jointed rider. `RIDER.player=false` keeps the old one on the player's own bike |
| `folk` | `true`: packs the thirteen people for the pavements (`f_*`). A road draws them itself with `RIDER.stand()`: see `folkInView()` in `routes/keep-up/world.js`, or `drawFolk()` in `routes/altair-to-siberia/life.js` |
| `store` | Key for best time and result (`xiii.<id>`) |
| `player`, `color` | `'bike'`: the player rides the superbike instead of driving the 911, see below. `color` is then the bike's paint (graphite) |

**Opponent:** `{name,kind:'car'|'bike',color,pace:1,lane,amp,mesh,grid:[s,x]}`. `pace` 1 is Vera's; .97 is easy, 1.03 hard. `lane` is the metres from the centre they like, `amp` how far they wander. `color` is a name from `PAINTS` in race.js, `#rrggbb` or linear `[r,g,b]`. The player starts at the back of the grid.

```js
const ROUTE={id:'gemini',title:'GEMINI',place:'Warehouse Row',when:'Saturday 2:00 AM',mode:'race',
 opponents:[{name:'Gemma',kind:'bike',color:'teal',lane:-1.6},{name:'Aria',kind:'car',mesh:'aria',lane:1}]};

const ROUTE={id:'home',title:'GOING HOME',place:'The Docks',when:'Saturday 3:15 AM',mode:'timetrial',
 limit:150,bonus:8,checkpoints:[1200,2600,4100],traffic:.4,failText:'Room check. You were not in it.'};

const ROUTE={id:'to-siberia',title:'ALTAIR TO SIBERIA',place:'Downtown',when:'Saturday 1:00 AM',mode:'cruise',dest:'Siberia',
 park:{from:2930,to:2948,x:[2.9,5.2]},half:s=>roadHalf(s),traffic:.8,opponents:[{name:'Aria',kind:'car',mesh:'aria',pace:.6}]};
```

**Race.** First over the line ends it; everyone takes the place they hold then. **Time trial.** No opponents; the clock starts on GO. Set `limit` from a clean run. **Cruise.** No countdown, position or clock. The guide keeps about 34 m ahead, slows and waits if you drop back and pulls up past the bay. The run ends when the car stands still in the bay; it brakes itself rather than overshoot.

**Traffic** keeps its lane and its distance and is solid: hitting one square costs most of your speed, a scrape a little. Cars you have passed come round again ahead. Cars more than 800 m ahead wait, so a long road keeps its traffic where `from` and `to` put it; on a narrow stretch they move in from lanes that are wider than `half`. On Ridge Gate's two lanes there is room along the centre line between both directions. `traffic.meet:[[s,lane,way],...]` adds cars met at a chosen place: each waits out of sight and sets off so that it passes the player within a few metres of `s` whatever the player's speed (`way` 1 for a car going the player's way; left out, it comes towards them). Use it where sight is short; `from` and `to` still place the ordinary cars.

**Headlamp glass**: a road may define `headLamps(s)` (1 lit, 0 off, by the player's distance along the road); the player car's lamp glass goes dark with it (`dark` in the vehicle shader). Going Home uses it when Eli switches off in the car park.

**Contacts with the opponents** (`touchPlayer` in race.js) go by who ran into whom, with equal masses. Nose to tail, the one behind is held there and loses about all it was closing at, and the one in front is shoved on by about a third of it (at most 4 m/s) and, hit on a corner, turned a touch. Side by side, both are pushed apart, and whoever came across into the other (the faster sideways, measured from where each stood the step before) loses most of the speed; two that drift together through a bend share a gentle rub. The shake and red flash (`r.damage`) follow the fault: run into from behind or from the side the player gets only a jolt and loses nothing. Opponents brake late and hard rather than drive into the back of the player, and never steer into the player's door when alongside. A rider who rams loses the speed and may be thrown (13 m/s in one blow) or wobble; an opponent's bike wobbles after a knock (`o.wob`). Traffic keeps its own rules, above.

**A long duel.** Give a single opponent `duel:{free,pace,mercy,chase,script:[[s,gap],...]}` and they read the player. Up to `free` metres they ride to the script, metres ahead (minus is behind) at each mark, at the player's own recent pace, so the lead changes hands. From `free` they ride at `pace` (a share of a clean line), moved towards a slower player's pace by `mercy` and a faster player's by `chase` (0 to 1), and the better driver wins. They keep to one side while either is passing. For tuning: raise `pace` to make the finish harder, `mercy` to keep slow players in sight. `../routes/keep-up/route.js` is the worked example.

## Fair opponents (racing, 24 Dec 2026)

In a race on any road with a `ROUTE` (Ridge Gate keeps its approved Vera; `RACE_FAIR=true` gives it the new one), the opponents are driven by `AIK` and `fairStep` in race.js, and **the old pace terms are not read**: `pace`, `RT.corner`, a `duel` (script, mercy, chase) and a story's `d.pace`. Cruise guides and the finish roll are as before.

- **The same limits as the player.** Corner speed from the 911's own yaw and slip lines (the pilots' table, margin 1.12), the 911's braking, the automatic's drive, shift cuts, drag and top speed (56 natural, 59.2 cap, 68 on the boost, which they fill in bends and spend as the player does), the scrub of steering hard in a bend, and the same slipstream (also given to the player's car now: right behind someone at speed, up to a third less air). On a bike race (`player:'bike'`) the bike's own drive from `BIKE.BK` and the bike pilots' bend table. An opponent's bike in a car race: the car's table, 12% more pull under 30 m/s, 8% less braking.
- **Skill** (`AIK.TUNE[RT.id]`): `k` is the share of those limits they use, a name may carry its own factor. `RACE_AI_SCALE` multiplies it (a rematch: 1.02), `RACE_AI_K` replaces it (tests).
- **The bends (race-difficulty, 25 Dec).** The rivals' bend table is the 911 as raceStep really drives it, steering into the bend (`carHold`: raceStep's hold takes up to 42% of the outward pull away when the player steers in, which the pilots' tables leave out; a player who just drives the car as it goes was a quarter quicker through the tight bends than any rival). The old table (`car0`) still gives the time trial's par and a car's pace in a bike race. A race whose TUNE has `street` (Aries) also lets them run out over the street's width on a short bend (`wideBend`), as that road's pilot does.
- **Calibration** (docs/polish/race-difficulty.md, tools in docs/polish/tools/race-difficulty/): Friday against the road's own pilot (the story tests need it to win): it wins by 1-4 s. Saturday and Sunday against `goodpilot.js` (the pilots' line and margin, with the steer-in help): Saturday it wins by up to a second, Sunday the rival is about a second ahead (a cleaner, later-braking drive with the slipstream and the slide's boost wins). The roads' own pilots now lose the Saturday and Sunday races. Bikes as they were. Libra's Bianca on her own road is `K10` in routes/libra/steps.js (same calibration).
- **No rubber band in sight.** Nothing within 80 m of the player reads the gap for pace. Out of reach it is as mild one way as the other: 80-220 m behind the player up to 3% more of their limits, as far ahead up to 3% less; none in the last third.
- **Racecraft.** The line (outside in, the inside at the apex), defending the inside into a bend with one move made before the attacker is alongside and covering a slipstream on a straight, attacking (out of the slipstream to the side with room, out-braking into a bend, the switchback), leaning on a door (alongside, closing in no faster than 0.7 m/s; touchPlayer judges the rub), and mistakes at the entry of a bend on a seeded random, at most 2.2 times as likely with someone on their tail and never more than 3 in 10 (run wide by about a metre, lock up, a missed shift; with 3.6 times and 1.8 m a car on their tail saw them open the door at nearly every bend). On a straight an attacker tucks into the slipstream and pulls out only when close (the slingshot), keeping the side it took; a defensive move lasts its bend. A retry on the same page draws other mistakes (`RACE_AI_SEED` picks them for tests). Who they are is `AIK.PERS` (err, def, att, lean, boost, feint, line), from CAMPAIGN.md and VOICE.md: Aria aggressive and late on the brakes, Vera clean and fast, Tripp closes the door, Julian feints, Conrad precise, Leonardo operatic and error-prone, and so on.
- **The same contact rules.** `touchPair` (two opponents) and `touchTraffic` (an opponent and traffic) are touchPlayer's and the player-against-traffic rules: nothing passes through anything, whoever runs into whom pays. The barrier costs them a tenth and a bounce. A rider is thrown by a blow over 13 m/s, by the barrier at more than 7 m/s sideways, or by throwing the bike at somebody: down for about two seconds, then back on (`aiCrash`). A car is never spun, the player's included.
- **What a story may still do.** `d.hold` (m/s) holds one for a beat the story shows; `d.cap` (m/s) caps a place the road's heading does not show (Leo's island, Virgo's Lodge Gate); `d.push` (0-1) is how much of their own skill they use (Grant before the cake); `d.story=true` hands one back to the story (Fitz in the hedge). Anything else written into `o.v`, `o.s` or `o.x` between two steps is undone by the referee (`AIK.referee`) beyond what full braking could take off.
- **Read out.** Each opponent's `o.ai`: `k, errs, defs, hits, walls, contacts, crashes, slip, boost, err` (the mistake in progress).

## Nitrous (25 Dec)

- **Where it comes from.** The save's pockets: Sign13 flag `inv` = `{nitrous: n}` (the Friday chemistry prep-room heist gives 6; Naomi's garage sells refills of two, $120, up to six). A car race (`RT.mode` race, the 911) may use `min(n, 2)`; time trials, cruises and bike races have none. Spent from the save at the line (`N2O.commit`), so a restart or a quit gives a shot back. `RACE_N2O = n` sets a race's charges for tests and touches no save. With no charges nothing changes (race.js adds 0 to every sum; `check.cjs` and the sims are identical).
- **A shot** (`N2O` in race.js, input `a.n2o`: N, pad B or the left stick pressed, the N2O touch button): 3 s, full for a second then tapering; up to 11 m/s² more drive and 17 m/s over the top speed, let go over 6 s. Only on the throttle (a lift pauses it, braking or a hard knock ends it), above 12 m/s. Out of a corner onto a 600 m straight it gains 1.2-1.7 s; in the races 0.5-1.3 s a shot.
- **The rival's shot.** `AIK.TUNE[road].n2o` names one rival with one shot (Rivalry: Tripp, Capricorn: Conrad, Pisces: Marina), only when the player has nitrous: on a straight in the last 45% of the race, within 75 m of the player. Same thrust, same blue flame, a callout.
- **Shown** (nitrous.js, fx.js, take()): the bottle by the dial with a pip a shot, "N2O ×2", the key; the blue flame from the pipe; streaks of air and a blue rim; the lens 9° wider, the camera back and a little shake; a valve thump, whoosh and hiss. Nothing is drawn when the player has none.

## Free drive, rematch, time trial

`#play=free|rematch|trial` on any race page, or `RACE_MODES.free|rematch|trial(ROUTE)` (modes.js, packed right after engine.js so systems/races13.js can call it; it marks `ROUTE.__mode`). Without the story's `m=`.

- **free**: the road with its traffic (the road's own, else .45), no clock, nobody; the HUD is the cruise's; it ends at the end of the road. `F` on the result card of a page with nowhere to go next starts it there.
- **rematch**: the race as it is, the rivals 2% sharper.
- **trial**: no rivals; `RT.par` is `AIK.trialPar()`: a car's is a clean run at the real limits (`carHold`, as the races; skill 1, no boost, no slipstream) times the road's TUNE `tt` (race-difficulty, 25 Dec: a clean drive lands 2% over it on Friday, 3% Saturday, 4% Sunday); a bike's is `AIK.par()` on its own table. The limit is `par x 1.15`.

## Off the line (cruise and free drive)

Where the road says there is more ground the edge is not a wall: `ROUTE.verge(s)` (metres past `half`, or a number), by default a paved shoulder (`paved(s)` past `half`, where a road defines `paved`), each side on its own, and always short of a car parked at the kerb (`PARKED` entries with `s`, `x`). The car runs onto it on a rougher surface (3 m/s² plus 2 per metre out) and meets the barrier only at its far side. In a race, never; a story drive may set `RT.roam=true` for it.

## Tuning (economy's garage)

`window.RACE_TUNE={grip,brake,gear,turn}`, read every step (systems/garage13.js sets it from the save). The 911 only, not in a cruise; stock `{grip:1,brake:1,gear:0,turn:1}` is the car exactly as before. `grip` 1-1.10 divides the bend's outward pull and moves the tyre squeal up by as much; `brake` 1-1.25 times the braking; `gear` -1..+1 (short: 6% more drive below fifth, 5% less top speed; long: the reverse); `turn` 1-1.12 times the yaw response, less roll.

## New car models

Files in the format of `wt-game/cars` (`name.json` + `name.dat`) need no code: write `mesh:'name'` (or list it in `traffic.kinds`). `pack.py` finds them in the road's `media/` or `wt-game/cars/media/`, and the model brings its own lamps, wheel size and steering hubs. Give no `color` to keep the model's own paint. Static models go in `cars.json`/`cars.bin` with a row in `CARMESH` (engine.js) for the lamps. Built-in names: `e911`, `996`. Default traffic is `saloon`, `offroad` and `taxi`, whose wheels turn. `sedan`, `suv` and `towncar` are the static cars shared with the street scenes: fine parked, wrong when moving. They are packed only when a road names them.

**Paint finish.** A paint may carry a finish: `paintFinish([r,g,b],{flake,size,pearl,rims,chrome})` (engine.js) returns the colour with `.finish`, and it goes wherever a paint goes: an opponent's `color`, a parked car's `paint` in `parkedInView()`. All fields are optional; a paint without a finish draws exactly as before.

| Field | Meaning |
| --- | --- |
| `flake` | Metallic, 0 to 1 (.5 is a usual metallic): a sheen of the paint's own colour round the mirror direction, a little darker at grazing angles, and flakes that glint in the sun's or a lamp's highlight. Each flake is a cell of the car's own space, so the glints stay put on the body; where a cell is smaller than a pixel they give way to their average, so a car further off has the sheen and no grain |
| `size` | Flake cell in mm (2.5) |
| `pearl` | `[r,g,b,amount]`: the colour the paint turns towards at grazing angles (amount .35) |
| `rims` | `'dark'`, `'gunmetal'` (painted, satin), `'silver'` (bare metal), or `[r,g,b,gloss]` (gloss 0 to 1 painted, 2 bare metal). The wheels are the children of a `Hub` in a model, parts 3, 5, 7, 9 of the 911 rig; static cars (`cars.bin`) have none |
| `chrome` | `true`: brightwork (material 2: window frames, grille, lamp rings, bumper strips) as chrome. No model has a separate strake material: Aria's strakes are body paint and dark material 0 |

With a finish the body's own dark tones (shut lines, vents and the strakes' inserts, materials 0 and 1 in the model's own colour) take a dark shade of the new paint, so a silver `aria` has no red lines. By night the kit lights the flakes itself; by day a road's `dayCar` adds them with one line, as in `../routes/taurus/day.js`: `#ifdef PAINT_FINISH` / `if(k==4)o+=paintFlake(b,N,V,sunDir,sunColour*shadow);` / `#endif` (rider.js compiles `dayCar` too, without it). Used for Grant's Vanquish (`VANQ`, taurus/people.js) and Alexander's GT (`GTSILVER`, sagittarius/story.js). The player's own car (drawn by `pose()`) takes no finish: Eli's red 911 is as approved.

**Cost.** Measured on an M5 with eight times the Keep Up road's traffic (about 75 cars within 460 m, 25 to 55 drawn): 12 to 18 ms a frame with a forced read-back, against 8 to 17 without the crowd.

## Hand-off

`#next=<relative url>` goes on with `from=<id>&won=0|1&time=<s>&place=<n>` and stores `{won,time,place,mode}` in session storage under `<store>.result`. A failed time trial stays on its retry card unless `failGo`.

## What changed from the base

- **race.js** New: PAINTS, paintOf, RT, ME, tunnelAt, KD, reach, rivalView, trafficCars, thread, guidePace, gridS, rollTo, holdEnd. Changed: `fresh` (opponents in `r.o`, traffic in `r.tr`; `r.b r.bx r.bv r.by r.lean` still read and write the first opponent), `raceStep`, `take`.
- **engine.js** Changed: `meshes` (rest pose), vehicle shader (`paint`, `suit`, `ly`, `finish`, `pearl`, `rim`), `pose` (argument `slot`, draws the fleet). New: CARMESH, RIGS, RIMS, paintFinish, meshVao, streetMesh, kitCars, fleet, sightline, fleetDraw, fxPr, dirPool, roadFX.
- **main.js** Changed: `setup`, `start`, `command`, `point`, `putBack`, `leave`/`depart`, `pollPad`, `run`, `loop`. New: nextRival, stay. Gone: the global `checkpoints` (now `RT.checkpoints`).
- **ui.js** Changed: `mist`, `lightFX`, `movie`, `mapHUD`, `raceUI`, `countdown`, `home`, `result`, `splitHUD`, `parkCard`, `paint`. New: ordinal, verdict, standings.
- **sound.js** Changed: `soundStart` (third engine voice, only where there are other cars), `score` (no beeps in a cruise), `soundTick`.
- **bike.js** New: BIKE (the player's motorcycle and every opponent rider's pose).
- **game.html** unchanged. **pack.py** rewritten. **landmarks.js** unchanged; **world.js** only takes the ninth argument. Both are here for Ridge Gate and the tests.

## Player on the bike

`player:'bike'` in `ROUTE` is all a road needs. `bike.js` holds the single-track model and the live rider rig of `wt-game/bike`; `raceStep` calls `BIKE.drive` in place of the car's handling and fills in the same `r.s r.x r.v r.vel r.gear ...`, so contacts, HUD, map, recovery, time trial, cruise and hand-off work unchanged.

- **Riding.** Lean is the steering. The rider tucks in by themselves at full throttle above 29 m/s, sits up under the front brake and hangs off in corners. Space is the rear brake, Shift the boost. It is quicker off the line than the 911 (0 to 60 in 3.1 s) and brakes a little less hard.
- **Corner speed.** `BK.grip` (2.45) is how far cornering exceeds real tyres; it brings the bike to the opponents' pace at a believable 52 degrees of lean. Lower it to make a road harder. Slow down for right-angled corners: flat out, the bike runs wide into the barrier.
- **Crash.** Losing more than 13 m/s in one blow, sliding too far, or meeting the barrier at more than 7 m/s sideways puts the rider down. They slide, the screen dips and they start again from rest on the centre line, about two seconds later. Nobody falls after the finish.
- **Cameras.** Chase, low behind the tail, overhead, and from inside the helmet; the first two roll with the lean.
- **Light on the road.** The kit calls `drawEnvironment(s,x,yaw,b,bx,by,t,brake,bike)`. A road that declares the ninth argument should draw a motorcycle's light and shadow under the player when it is 1 (see world.js here: one lamp pool, one tail streak, a narrow shadow). A road that does not gets `x` = 10000, so its car light and shadow fall out of sight, and the kit lays the bike's pool on the road instead; its head lamp then does not light walls or scenery.

## Gearbox: automatic or manual, the limiter, heat and the launch

`GEARBOX` in race.js. **Automatic** is the default and drives exactly as before (raceStep's own shift table and drive term; `check.cjs`, the
road-story drive and every pilot give the same numbers); it only gets real revs to show and hear. **Manual** is the player's choice: `G` on
the title screen, the pause screen or while racing (gamepad: Y on the title or pause screen), stored in `localStorage['xiii.gearbox']` for every page.

- **Keys.** `E` up, `Q` down; gamepad RB up, LB down (X alone is then the boost). Shown under the dial. Touch screens stay automatic.
- **Only the player's own keys.** main.js marks its keys `manual`; raceStep gives the manual box only to those. A story or test that drives the
  car with keys of its own (`step0(r,h,{gas:1})`) gets the automatic, so scripted drives never bog in a wrong gear.
- **The 911.** Five gears, the automatic's own shift speeds (15.4, 26, 37, 48 m/s at 7050 rpm) and a tall fifth (65 m/s). Torque relative to
  the automatic's pull (`SPEC.e911.torque`): the automatic's own from 5800 rpm, 3% more near the light (6900-7250), soft at the bottom.
  Shift light from 6000, shift point 7050, limiter 7500 (a hard cut with 160 rpm of hysteresis: it bounces and the car stops pulling).
- **Shift timing.** Torque cut for an upshift: PERFECT (7050 to the limiter) 0.07 s and +0.35 m/s, GOOD (6550-7050) 0.14 s, EARLY 0.18 s and
  the low revs bog it, LATE (off the limiter) 0.2 s; the automatic's own is 0.18 s. A downshift that would pass the limiter by 80 rpm is
  refused (OVER-REV); a good one blips (rpm, crackle, fx.js pops). Off the throttle the engine brakes up to 1.05 m/s² at the limiter.
- **Heat.** On the limiter +0.22/s, in the red band +0.05/s, elsewhere -0.08/s (-0.14/s lifted): about 4.5 s on the limiter from cold. At 1
  it overheats: limp at 60% power with the limiter at the shift point until it is down to 0.38 (about 4 s), whatever the driver does. It
  never ends a race. The temperature bar wakes from 8%, a lamp lights at 60%, ENGINE HOT at 72%, steam from 80%. The automatic never heats.
- **Launch.** On the line (from the lights, manual only) the revs follow the throttle. At GO: in the window (4800-6400) PERFECT LAUNCH, 1.15x
  drive for 1.1 s; on the limiter WHEELSPIN 0.72x for 0.9 s; under 2500 BOG 0.7x; otherwise GOOD 1.06x. A line that was never revved is not judged.
- **The bike** (`bike.js`): its own six-speed and torque table; manual shifts in `manualBox` (PERFECT from `BK.shiftUp-300`), the same heat,
  the launch as a push of its own (more torque would only lift the front). Scorpio's tuned F4 moves the windows with its own `BK`.
- **Rivals** (`GEARBOX.ai`): each car's engine from `SPEC[mesh]` (cylinders, rpm, six ratios) gives `o.gear o.rpm o.ups o.downs o.blip`
  for the eye and ear only; nothing there touches `o.v` or `o.s`. Charlie's `coupe` is the turbo (whistle, blow-off on upshifts).
- **For drawing and sound:** `r.rpm r.gear r.shift` (cut timer) `r.cut` (on the limiter) `r.heat r.hot r.sq r.sqAt` (last shift or launch
  and when) `r.deny r.blip r.perfect r.ups r.downs`.
- **Test:** `node drive-test.cjs` (Ridge Gate and a flat drag, auto against four manual drivers, car and bike).

## Tests

`python3 pack.py` builds Ridge Gate; `python3 pack.py pack`, `bike`, `trial` and `cruise` build the test pages (ignored by git). `node check.cjs` runs the pilot without a browser: the first line must end `true 51.258...`.

## The people

`media/cast/<name>.json`, `.bin`, `.webp`, all made by `castkit/race.py` out of the cast's models; everybody has the skeleton, proportions, clothes and face of their own model. `pack.py` packs only those a road needs, and then leaves out the old figures' meshes and pictures.

- **Riders** (`vera`, `elirider`, `gemma`, `theo`): bones driven live by `riderBones()` in `rider.js`, from the part matrices that `bike.js` and the opening set. All wear Vera's helmet, each in their own colours.
- **Drivers** (`eli`, `aria`, `man1`, `woman`, `man2`; `tripp`, `sebastian`, `charlie` for The Regents): five baked poses with the wheel from left to right.
- **On foot** (`f_*`): baked moves `stand`, `talk`, `walk`, `sit`.

    python3 -B castkit/race.py <folder with the cast's .glb models> [names]        from the repository's root; then pack the roads again
