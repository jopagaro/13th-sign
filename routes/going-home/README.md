# Going Home

Friday night, 3:15 AM. Eli drives from Kessler Street in Port Aurelia back to Redwood Academy: approach road, Ascension Bridge, headland, Blackwood tunnels, Blackwood Pass, then home the way Keep Up left at eleven. That means past Summit Gas, in at the Academy gates, up the redwood lane, through the Lodge Gate and into the student car park, where he reverses the Porsche into its bay. 5.9 km to the flag in the Lodge Gate, against a clock of 143 seconds. Charlie texts while the room check comes closer. Theo leaves first on his silver motorcycle and turns off for his shortcut (see Theo, below). The school page has him waiting, wet, in the car park.

## One road home (polish round, 23 December)

From the foot of the bridge's city ramp, where Kessler Street runs into it (s 520), to the Lodge Gate, this road is **Keep Up's road driven backwards, built and drawn by Keep Up's own code**: `kroad.js`, written by `kroad-src/gen.py` from `../keep-up/files.txt` (route, the shared trees, academy, tunnels, bridge, city, Harbour Heights, world, pass) and closed inside `KROAD` with `kroad-src/glue.js`. The ramp, the Ascension Bridge, Ascension Head, both tunnels, Widow Gorge, the pass, Summit Gas, the lane and the Academy are therefore the same metre for metre, light for light, as on Friday at eleven, and so is the sky and the wet-road mirror. Before s 520 the road is this road's own (Kessler Street, `../kessler-street.js`, `landmarks.js`). Keep Up's metre is `ku = 520 + 6740 − s` (`kuOf`, `sOfKu` in `world.js`); `KROAD.place` lays Keep Up's world on this road with one rigid move, and its pieces past the join (and this road's pieces past it, `q` in `buildRoad`) are left out.

**After any change to Keep Up's road or the shared trees/Heights, run `python3 -B kroad-src/gen.py` here, then pack this page and `../virgo`.**

The road is now 7270 m to the flag (was 5882). Virgo uses the same `kroad.js`.

## The two roads off the mountain

The Academy has two ways out (`../../docs/CAMPUS.md`):

- **The Lodge Gate is the city road.** Keep Up leaves by it at 11 PM and this road comes back by it at 3:30 AM. Both pages build the same Academy: Keep Up's `schoolGrounds()`, its lane and Summit Gas (`../keep-up/academy.js`, `../keep-up/pass.js`), laid on this road by `school.js`.
- **The Front Gates are the bay road.** The Regents leave that way on Saturday morning: the forecourt in front of Main, the maple avenue, then the Front Gates.

This road used to end at an older, separate model of the school front with its own drive. That model is gone.

## The last kilometre

Keep Up's first 400 m, run the other way. Keep Up's lane (s, x) is this road's (`M.lodge` − 8 − s, −x), turned through 180 degrees, so words still read the right way round. The Academy board on the gates also has an outer face here, for the way in.

| mark | s | what |
| --- | --- | --- |
| Summit Gas | about 6670 to 6760 (Keep Up's 498 to 592) | on the right, Keep Up's station with its two parked cars; no guard rail in front of it |
| `M.gate` | 6868 | the Academy gates (Keep Up's s 392), lanterns, the board; the lane's lawns, hedges and lanterns begin |
| | about 6910 to 7190 | the lane's two bends (Keep Up's, reversed) |
| | the last 200 m at most | Eli brakes for the gate (`gateBrake`, `GATE`): from 48 m/s that starts at about 5725; 6 m/s at the flag, braking at 7.5 m/s² for it, whatever the player does. The lamps go off from 5850 |
| | 5805 to 5868 | the car is drawn in to the lane's middle, within 1.3 m of it at the piers (`gateLine`); the piers stand 2.8 m out |
| `M.lodge` | 7268 | the Lodge Gate, campus (0, −57) |
| finish (`ROUTE.length`) | 7270 | the flag, in the Lodge Gate: the car is through the piers |
| `trackEnd` | 7408 | the road runs on into the campus |

From 78 m short of the Lodge Gate the road is straight. There, and over the whole campus, campus (X, Y) is road (s = `M.lodge` + 57 + Y, x = X): `campusAt(X, Y, Z)` and `toCampus(x, y)` in `world.js`. Past the Lodge Gate no road surface is drawn: the car park paving, its lines and the school are `schoolGrounds()`'s.

## The arrival

When the flag drops, `arrive()` in `world.js` drives the car instead of the kit; `r.s`, `r.x` and `r.yaw` are set after each of the kit's steps.

1. He comes to the flag at walking pace with his lamps off (The last kilometre), rolls on at 5.5 m/s, eases across to the right of the turning circle, and stops at campus (−3.2, −43.3), 14 m in from the gate.
2. Half a second later he reverses through a quarter circle into the row and straight back to the wheel stop. The Porsche ends in its bay at campus (−11, −48.6), nose to the east, as it was left at eleven (`../../courtyard/layout.js` PORSCHE).
3. The camera leaves the chase view when he stops. It swings out round the east side of the car, north of the turning circle (2.7 m clear of its lamp, whose lantern hangs at the camera's height), and comes down beside the driver's door. That is the school page's first picture: eye (−12.75, −46.15, 1.3), looking at (−10.95, −48.12, 0.78), 37.8 degrees (`../../opening`, step `service-entrance`). The page hands over from there with a cross-dissolve, and nothing goes black.

While he parks, the end card waits short of the hand-off (`ARRIVE.hold`). The verdict shows while he rolls in and is gone before he backs up. If the clock runs out in the story's run he still drives home and parks; standalone, a failure stops on the lane as before.

Not yet right: the glass of the Porsche's head lamps still glows after the lamps go off. That glass is racekit's (`engine.js`, the car shader's `k==7`, drawn at 1.24 times its colour whatever happens), so it needs a change there. `world.js` already gives the kit what it needs, `headLamps(s)` (1 lit, 0 off).

## Theo

`THEO` in `world.js`; his rider is packed by `rider:true` and `escort` in `ROUTE`, his bike is Gemini's silver (`#c9ccd2`). He is on the page in the story's run and opened alone. He used to be only in the run, stood 13 m up the street, left with the lights and had no lamps, so past 50 m he was a dark speck in a dark street.

- On the grid he waits in the street beside the Porsche's door, out of Siberia's bike door (`landmarks.js`), for the talk (`grid` in `../../systems/dialogue-friday-two.js`: "I know a shortcut." / "Is it a road?" / "Part of it." / "See you at your car.").
- He pulls away 2 s before GO, during the countdown, and rides ahead of the car down Kessler Street with his head and tail lamps lit (halos, and his lamp's pool on the road), drawn with the other vehicles (`theoFleet`, through the kit's `fleet`).
- He paces himself on the car: he means to be into his turn with the car 32 m behind (`THEO.lead`). With the car flat out he is 20 to 70 m ahead (braking a motorcycle to 14 m/s for a right angle costs that much), and he brakes, leans and goes right into the first cross street (s 262) as the car comes up to the crossing. A car boosting off the line catches him just before the corner: he moves over to the kerb and turns in behind it.

## Build

From this folder: `python3 ../../racekit/pack.py`. It writes `The-13th-Sign-Going-Home.html`. It also packs the parked cars (`sedan`, `suv`), because `../keep-up/academy.js` parks them. Add `#next=page.html` to the address to go on to another page after the arrival.

## Files

| file | what |
| --- | --- |
| `kroad.js` | generated (do not edit): Keep Up's road from the ramp to the Lodge Gate, see One road home |
| `kroad-src/` | `gen.py` writes `kroad.js`; `glue.js` places, builds and draws it on this road |
| `landmarks.js` | signs, the city round Kessler Street, Kessler Street (`street()`); its old bridge, toll, tunnels, mountain and pass are no longer built |
| `school.js` | (no longer built: Keep Up's own Academy comes with `kroad.js`; kept for `atK`, `PARKED`, `HOME_CARS`) the Academy: Keep Up's lane, gates, Summit Gas and `schoolGrounds()`, recoloured for this road's shader, their lamps as this road's lights; the cars at the pumps and in the car park |
| `world.js` | the route, its settings (`ROUTE`), light, ground, the few other cars, the climb, Charlie's texts (`NOTES`), the arrival (`ARRIVE`, `arrive()`) |
| `music.js` | hands over from the lead-in to the loop |
| `media/` | `intro.mp3`, `music.mp3` |

`files.txt` gives the loading order. It loads `kroad` (Keep Up's road) before `school.js`. Only the head lamp glass (The arrival) needs a change in `racekit/`.

## The clock

| driver | result |
| --- | --- |
| clean, real key presses (before the road was changed; not remeasured) | arrived with 14.6 s left, no contact |
| clumsy: late hands, wandering line (before the change) | arrived with 11.9 s left, one touch |
| careful scripted (`routes/friday-pilot.test.js`), flag at 5730, limit 138 (before) | reached the flag at 135.3 s: 2.7 s left |
| careful scripted, flag in the Lodge Gate (5882), limit 143 | reaches the flag at 140.5 s: 2.5 s left, no contact |
| careful, never above 33 m/s | fails (the flag at 190.4 s) |
| careful scripted, Keep Up's road (7270 m), limit 169 (23 Dec) | reaches the flag at 166.8 s: 2.2 s left (`node routes/road-story.test.cjs --drive`) |

The flag moved 152 m on, into the Lodge Gate, and the last of it is braked for the gate, so the limit went from 138 to 143 s. The card after a failure restarts with Enter. After an arrival the next page opens by itself. To make it harder or easier, change `limit` in `ROUTE`.

## Where things come from

Cars and drivers are the shared ones in `wt-game/cars` and `wt-game/racekit`; their credits are in those folders. The Academy, its lane and Summit Gas are Keep Up's (`../keep-up`).
