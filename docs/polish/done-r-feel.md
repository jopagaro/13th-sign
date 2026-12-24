# r-feel: done

Races now have a start, a finish and drivers worth watching. Most of the work is in one new kit file, **`racekit/feel.js`** (about 20 kB, packed after race.js). Like fx.js, it only reads race state and never writes it. Add `#feel=off` to the URL and every page renders as it did before.

## What it does

### Drivers
- **The hands follow the wheel.** Eli's hands already followed the player's steering. The rivals' drivers now take the steer of their own car (`e.steer` from the fleet), so they visibly turn into their lane changes.
- **Reaching for the shifter.** On every gear change (`S.gear` changes; the same in r-drive's manual and automatic), the right hand leaves the wheel, goes to the lever on the tunnel and comes back, over about 0.4 s. This is a two-bone IK (`reachTo` in rider.js), solved from the cast's own baked poses: shoulder, elbow and wrist are found by least squares from the frames, so there are no hand-placed joints. Rivals do it too, on a pseudo-gearbox from their speed. Checked through the windscreen: `after/taurus-shift-*` (frames 69 to 87).
- **Heads.** The driver looks into corners, glances across every couple of seconds at a rival alongside (within about 7 m along and 5.5 m across), and looks at the starter on the grid. Rivals do the same at the player, look at the road ahead into bends, and look across at the player just before the off.
- Bikes: rider lean, tuck and the knee out were already in bike.js. I added finish cameras only (see below).

### Starts
- **A starter.** On race pages without an intro, one of the cast's own `f_*` folk stands at the kerb 12 m ahead of the grid on the player's side, facing the cars. They raise both arms about 1.7 s before the lights, pump them on each count, drop them at GO and relax. The arms use the same IK as the drivers' shifting arm. pack.py adds that one model to the page's cast (about 0.4 to 0.6 MB). Rivalry and Pisces have no starter (the story has nobody there), and so does any page whose ROUTE sets `starter:false`. The choice of who comes from the page id, so it is the same on every load.
- **Staging cameras.** The old crane shot became three: a high crane over the grid, a low shot by the 911's rear wheel when the grid is held long enough, and a push-in over the starter's shoulder through the count.
- **Revs.** Pre-race blips, then the engine held near the limiter through the count. The 911's body rocks with them (fx.js), and so do the rivals', each a little off from the others. In manual, the 911 follows the player's own revs (r-drive's `prerev`), and my scripted engine voice hands over to r-drive's live engine at the lights.
- **Launch.** A camera dip and FOV kick at GO. FX's smoke does the rest. The start timing is untouched: GO is still at t=21 and raceStep is unchanged.

### In the race
- **Overtakes:** an "OVERTAKE · NAME" callout in ice, a short FOV and lean beat toward the passed car, and a panned whoosh. Being passed gets a quiet "NAME PASSES" in red with no camera beat.
- **Near misses** with traffic (close, fast, undamaged): a "NEAR MISS" callout, a beat and a small shake.
- **Slipstream:** within 3 to 30 m of a rival, nearly in line, above about 54 mph. It shows streaks converging on the car ahead, a SLIPSTREAM meter, a small camera shake and more edge blur. **It is visual only**: r-drive owns physics, and `FEEL.st.draft` (0 to 1) is there if they want a real draft.
- **Rival contact:** sparks from fx.js when a rival is flagged as touching (`o.tw`). Brake lights and lane changes were already there; the drivers now steer them.
- **Speed (post.js, two uniforms, no new pass):** radial edge blur from about 100 mph, lighter in the low cameras; a FOV push of up to 3.4° at top speed; lens dirt that lights up against lamps and the sun (bloom × dirt mask); lens drops on wet night roads behind a car, or all the time in rain, which run off with speed.
- **WRONG WAY:** a flashing red warning when the car has been pointing back down the road for about 0.6 s.

### Finishes
- **Photo finish:** when the predicted margin at the line is under 1.15 s, time slows to 0.32 (main.js clock only; raceStep steps stay 1/120, so results are identical), with letterbox bars and "PHOTO FINISH". It eases back after the line.
- **Finish cameras:** a line camera at the kerb for the first 1.6 s when the car crossed near the line, then a slow low orbit of the car as it coasts. Bikes get the same.
- **Coasting:** light tyre smoke from the rear as the car slows (fx.js), and heat shimmer over the 911's engine lid (post.js haze) on the grid and after the line.
- **Finish banner:** the place (or MADE IT), the time, and "AHEAD / BEHIND BY x S", or "BY A NOSE". It shows from 0.05 to 2.2 s after the line. The result card now fades in after it (from 1.95 s on the end clock) instead of at once. Pages that set or hold the end clock themselves (Leo's walk home, Cancer, Capricorn, road-story's talks) are detected and keep the old card timing, and they never get the finish camera if they jump the clock.

### Cameras
`C` now cycles through 6 cameras in the car: chase, close, far, cockpit, plus **hood** (on the bonnet, FOV 58 plus speed) and **bumper** (low, FOV 70 plus speed). Bikes still cycle through 4. Fix-clipping's clamp is untouched: the new cameras are inside the body, with a near plane of 0.05.

### UI (r-drive's tach, gear and heat untouched)
- Position with an ordinal ("2ND / 8"), in paper colour when first.
- A gap-to-rival pill in seconds: red "+0.40 s" when the rival is ahead, ice "−0.77 s" when Eli leads.
- Countdown: a closing gold ring for 3, 2 and 1, and an ice "GO" with a streak.
- Callouts, the SLIPSTREAM meter, WRONG WAY, the photo-finish bars and the finish banner, all gold on dark in Georgia and Arial like the rest.
- The minimap and the progress line were already there and are unchanged. Checkpoint splits are r-drive's (`splitHUD`) and are unchanged.

## Follow-ups (second round)
- **Leo, and other pages that set the end clock themselves:**
  - The finish banner and the finish camera now run on FEEL's own finish clock (time since the line), not on `S.end`. They play on pages that jump or hold the end clock too.
  - On Leo, the kit camera that its `homeCam` blends from is now the finish-line camera and then the orbit, so the shot arcs from the line to Leo's kerb shot.
  - The result card's timing on those pages is the page's own curve (`S.end` is untouched). It is only held back by the banner's 2 s, so the banner is seen first.
  - The standings on the card are frozen at the moment of the line, so cars still rolling to their places no longer reshuffle it.
  - **Leo's countdown ring is missing on purpose.** Leo's story.js replaces `countdown` because Bianca's scarf starts that race. For the same reason Leo now has no kit starter (feel.js NOSTARTER and pack.py).
- **Seat hand-over (fix-carentry's request):** `docs/polish/tools/r-feel/seatfit.cjs` measures both poses from the cast files.
  - The walker's 'sit' left Eli's hips 7.5 cm low, 6.7 cm back and 2 cm outboard of the seated driver's. `INOUT.e911.seat` in the six route files is now [-.338,.167,-.125], so the hips land on the seated hips.
  - In the walker's sit, the torso leans about 15° further forward. rider.js seat() starts at that lean and settles back over 0.5 s.
  - The legs are not matched (a chair sit against feet on the pedals). They change behind the door. This is noted for the movement session's wave 3.
- **Broadcast replay:**
  - While a car race runs, FEEL records every number on the player's car, the rivals and the traffic, 30 times a second (about 5–10 MB for a long race; capped at 8 minutes). Recording stops 3.2 s after the line.
  - On the result card, "R   Replay" plays the race back from GO through the finish. It draws a copy of the race state through the same take(), with television cameras cycling every 4–6.5 s: TRACKSIDE (a post ahead at the roadside with a long lens that zooms as the car comes past), HELICOPTER (behind and high, drifting), LOW (at the wheels) and CHASE.
  - The screen has a REPLAY tag with a blinking red dot, the shot's name, the race time and "ESC Back to the results". ESC, ENTER or R stops it and returns to the card.
  - It is offered only on plain race pages: car races (not cruises, not bikes) whose card is the kit's own and whose end clock runs normally. Story pages that park or jump the clock never show it, so their hand-offs are unchanged.
  - R during a race, and R on the title screen, still restart as before.

- **Sheets for this round** (in `docs/polish/shots/r-feel/sheets/`):
  - `replay-taurus.jpg`: the replay's TRACKSIDE, HELICOPTER, LOW and CHASE shots, with the REPLAY bar. The frames are `after/taurus-replayed-*`.
  - `leo-finish.jpg`: Leo's line camera, the 8TH banner, then the card with standings that no longer reorder. The frames are `after2/leo-finish-*`.
  - The banner leaves out the gap line on pages that keep no gap (Leo).

## Answered for others
- **r-cars (pink streaks under the sills at night):** these were fx.js's spray droplets lit by the tail-lamp point lights. A drop now takes lamp light as a pale glint (lamp light capped and mostly desaturated), and the drops are a little fainter. fx.js draws no tail-lamp streaks or beams, so nothing doubles with engine.js's.
- **Lead (rider.js `joints()` for Libra's Piazza heads):** untouched. My additions (`armJoints`, `reachTo`, and the `o.arms` line in `stand()`) only run when a caller passes arms (the starter) or FEEL is on in a seat. Libra repacked.

## Checks
- `racekit/check.cjs`: identical to cars-fx's `after-check.txt` (`0 true 51.2499…`, `1 true 46.99…`, `2 false 59.67…`).
- `systems/test.mjs`: all 36 passed.
- Virgo pilot: identical to cars-fx's after-run (144.82 WINS gap −4.0; 145.33 loses 0.4) while Virgo's road was unchanged. After a wave-3 agent edited routes/virgo (16:15–16:19) it reads 181.01 / 181.75. That comes from the road, since the pilot loads neither feel.js nor fx.js.
- `road-story.test.cjs --drive` now runs through. It is identical to cars-fx's after-run except Aries (4235 → 4726 m) and the Altair–Siberia cruise (2938 → 4484 m), whose roads were lengthened by the wave-3 road agents.
- The Taurus, Aquarius, Leo and Libra pilots fail in the node VM on `COVER`, `paintFinish` and `texture` (other agents' road work). Neither the pilots nor the drive test load feel.js, and raceStep is not touched, so the results cannot depend on this work.
- feel.js never assigns to `S`, to opponents or to traffic. fx.js only writes its own `e.fx*` drawing fields.

## Shots (`docs/polish/shots/r-feel/`)
- `before/`: Aries start, pass and finish from before the work.
- `after/`:
  - `taurus-start-*`: starter, staging shots, the arms and the count.
  - `taurus-pass/draft/bump-*`: callouts, slipstream and contact.
  - `taurus-hood/bumper/cockpit-*`: the cameras.
  - `taurus-driver-*` and `taurus-shift-*`: the hands, the shifter reach and the head turned to the rival.
  - `taurus-finish-*`: photo finish, line camera, orbit, banner, then the card.
  - `leo-start/pass/finish-*`: a night start with a full grid and wet streets, and Leo's own story ending (card timing as before).
  - `aries-start-*`: Port Aurelia at night, with the starter at the kerb and the over-the-shoulder push-in. `aries-pass/draft-*`: wet night racing.

## Left
- Replay on bike races: not offered (BIKE.view and the rider's own state weren't checked against a copied state).
- The shifter lever position (`LEVER` in feel.js) is set by eye for the 911. The rivals' drivers use the same spot in their own frame (every cast driver shares the seat pose), which reads fine at chase-camera distance.

## Files
- New: `racekit/feel.js`, and `docs/polish/tools/r-feel/seq.mjs` (the frame-sequence harness: `node seq.mjs <page> "" <label> start,launch,pass,draft,fast,finish,hood,bumper,cockpit,driver,shift,bump`, with env `SUB`, `EVERY`, `FROM`, `LOGEND`; run it through slot.sh).
- Mine: `racekit/fx.js` (grid revs, rival contact sparks, coasting smoke, spray tint), `racekit/rider.js` (`armJoints`, `reachTo`, and the hooks in seat() and stand(); `joints()` and the `motion-` work untouched), `racekit/ui.js` (position, gap pill, countdown, the FEEL.hud call, result fade).
- Cross-edits, all logged in docs/polish/CROSS-EDITS.md (and docs/motion/CROSS-EDITS.md for rider.js and engine.js):
  - `racekit/race.js`: take() only.
  - `racekit/main.js`: CAMS and the slow-motion clock.
  - `racekit/post.js`: fe0/fe1 in the last2 pass. All zero renders exactly as before.
  - `racekit/engine.js`: `{car:e}` on two seatPerson calls.
  - `racekit/pack.py`: feel in the list, and the starter's model in the cast.
- All 18 route pages and Ridge Gate are repacked, with kroad regenerated first.
