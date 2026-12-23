# cars-fx: done

Cars in races now move and mark the road. Everything is in a new kit file, **`racekit/fx.js`** (28 kB, packed into all 17 race pages). It only reads race state, never writes it. Add `#fx=off` to the URL to turn it off and get the old look.

## What it does
- **Body motion (player 911 and every opponent model):** spring/damper pitch, roll and heave driven by the car's real acceleration and yaw rate. Squat under power, dive under braking, roll in corners, bumps from a road-noise field, a kick on hits. Three tunings: the 911 (rear-heavy, softer pitch, pivot behind the middle), sport, street.
- **Steering:** front wheels show the driver's input with speed falloff, and countersteer when the tail slides (`steerV` also feeds the mirror pass).
- **Wheels:** they roll at the true road speed. Above about 0.1 rad a frame, 3 to 5 faint rotated copies blur the spokes, so they don't strobe like wagon wheels. This covers the player, opponents and bike wheels; mirrors are skipped.
- **Brake discs** glow faintly after hard braking at night (temperature model, one glow sprite per front wheel).
- **One particle pass:** instanced, at most 1600, sorted back to front, lit by ambient light plus up to 8 point lights (own and opponent tail lamps, headlight pool, nearest street lamp), fogged.
  - Tyre smoke on wheelspin, slides and locked brakes. It is light for launches and heavier in drifts, and thinner and greyer on the wet.
  - Wet night roads: droplet spray and mist trails behind every car within 110 m, and puddle splashes, read from the same road texture the road shader uses for its puddles.
  - Sparks on rail scrapes (held 0.45 s after a bounce), on hard hits (with debris chips and trim bits), and on bottoming out over crests.
  - Dust and gravel chips off the edge by day.
  - Exhaust: flame pops on lift-off and downshift for the player 911 (pipe at its real position) and for opponent sports cars, never for traffic. Boost flame on bikes. Cold vapour at idle and on night starts.
- **Skid marks:** a 4000-strip ring that persists 45 to 75 s and up to 90 to 240 m back. Fainter on the wet.
- **Camera (chase and close only):** brake lag of up to 0.3 m, a small speed shake above 36 m/s plus a shake on contact, and a FOV push of up to 2.6° at top speed. The cockpit camera rides the sprung body. The shake is centimetres and is applied before `camera()`, so fix-clipping's clamp still has the last word.
- **Bikes:** the rider lean, wheelies and stoppies come from the existing bike sim (checked on Gemini: lean and wheelie read clearly). FX adds wheel roll and blur, spray, crash sparks and skid smoke.

## Not done
- Heat haze at idle: it needs a refraction pass in post.js (fix-render's file). It was left out to keep the pass cheap.
- Chain animation on bikes: the bike meshes have no separate chain part.

## Checks (results identical)
`node routes/road-story.test.cjs --drive`, `racekit/check.cjs`, and the page pilots (aries, keep-up, virgo, pisces, scorpio) were run before and after. Saved as `docs/polish/tools/cars-fx/before-*.txt` and `after-*.txt`.
- All results are identical.
- One exception: the Virgo pilot's printed gap went from −4.1 to −4.0 m, with the same time (144.82) and the same win. The pilot never calls `take()` or FX, so the change comes from another agent's Virgo route edits, not from FX.
- `raceStep` matches HEAD byte for byte.
- The other pilots fail in the node VM both before and after (an existing template issue).

## Files
- New: `racekit/fx.js`.
- Cross-edits, all logged in CROSS-EDITS.md:
  - `racekit/pack.py`: fx added to the list.
  - `racekit/engine.js`: pose and fleetDraw hooks, guarded by `typeof FX`.
  - `racekit/race.js`: `take()` hooks only.
- All 17 race pages repacked (going-home kroad regenerated first). The size change from FX is about 30 kB a page; other size changes come from the other agents' work.
- Shots in `docs/polish/shots/cars-fx/`:
  - `before/` and `after/`, plus the strips `before-after-*.jpg` (Keep Up night: launch, brake, drift, scrape; chase and side).
  - Working sheets: `a8-lift.jpg` and `a9-lift.jpg` (flame pops), `b1/b2-leo.jpg` (opponents), `c2/c3-rivalry.jpg` (day smoke, sparks, chips), `d1-gemini.jpg` (bike).
- Tools: `docs/polish/tools/cars-fx/` (`clip.mjs` capture harness, `sheet.py`, `pilots.sh`).
