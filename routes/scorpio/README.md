# Scorpio — Saturday 10:40 PM

A night race on two motorcycles from the curb at Orpheus to the City Hall square, about 4.4 km. Build it from this folder with `python3 -B ../../racekit/pack.py`. `ROUTE.rider` is written `!0` and both riders are listed as `cast` drivers, so pack.py packs Scarlett and `elibt` but not the kit's unused `elirider`.

## The road
- **Race start:** Orpheus Street, by the supper club (neon, canopy, red carpet, valet). Then Canal Street, Carrier Way and Refinery Road.
- **The Coal Road Tunnel:** race metres 1662–2194, about 530 m with a 90° bend near its end. It has its own lamp strips, jet fans, SOS and exit points, and lane signals.
- **The docks, ridden the other way:** North Yard, the Container Terminal 5 quay, then Slip Road onto Kessler Street. These are Gemini's lap pieces, built with `KU=1` and re-trimmed by `scPatch` in `scorpio.js`.
- **The finish:** the crossing at the end of Kessler, then Union Street to the line at 4398 m, beside the square in front of City Hall. The bikes roll on to `RS.stop` (4468 m) and stand at the right kerb by the column with the star. This is the square Leo's race starts from an hour later, and the bike stops where Leo's black bike stands at the end of the fan (`../leo/places.js` `FAN.black`, Keep Up's metre 8479).

## Files
- `world.js` is Gemini's world. It defines the race line (`SC`, `RS`), the duel (`DUEL`), `ROUTE`, and a second sign sheet (`signs2`, materials 23 and 24).
- `scorpio.js` holds the tunnel, Orpheus, the signs, the F4 tuning, the radio and the lights-out, and calls `KCITY.build()` for Union Street (`square()`).
- `kcity.js` is Keep Up's downtown, so the square is the one Leo shows. Don't edit it by hand: change `kcity-src/glue.js` and run `python3 -B kcity-src/gen.py`, then pack. `gen.py` builds it from `../leo/ku.js`, `../keep-up/world.js` (the kit, materials, halos and sky program) and all of `../keep-up/city.js`, wrapped in one closure (`KCITY`) with glue at the end. `buildCity()` runs whole so every house keeps its look, and `put()` keeps only what stands within 150 m of Union Street between Keep Up's metres 7960 and the crossing, plus the downtown skyline to the south. The glue places Keep Up's metre 8745 (its cross street) on the crossing at the end of Kessler. Keep Up's road then runs on with its metres falling, the way Leo's race leaves the square. City lamps near the road become this road's lamps, parked cars join `parkedCars`, and it is drawn with Keep Up's own shader inside each of this road's passes, the wet-road mirror included (`KCITY.draw`). Keep Up's night sky fades in over the last 30 m of Kessler (`KCITY.sky`).
- `pilot.js` is test only and is not packed. It is a scripted rider (`pilot(S,m)`, `sloppy(S)`).
- `steps.js`, `furniture.js`, `room.js` and `story.js` hold Orpheus and the kerb before the race. `WIRING.md` explains how they join Saturday.
- `helmet.js` is Eli's helmet as a separate object: the piano lid, Scarlett's hands, then his head. `helmet.py` cuts it out of the race rider's own mesh (`racekit/media/cast/elibt`), so the helmet in his hands matches the one he races in. Run `python3 -B helmet.py` again if elibt changes.

## Before the race: Orpheus and the kerb (`scorpio-orpheus`, `scorpio-kerb`)
With `#m=saturday&s=scorpio-orpheus` (or `scorpio-kerb`), the page opens at Orpheus's kerb, before the race. Opened alone or with `?test`, it is the race only, as before.

**On foot (`story.js`):**
- Eli walks in through Orpheus's real door. The door's two leaves swing open for anyone near them.
- He talks to Leo in the big booth (`sat-leo`), then to Scarlett at the piano (`sat-scarlett`).
  - At cue `key`, the key slides across the lid, with its tag shown inset.
  - At cue `the-black-one`, the camera looks out through the parted curtain at the bikes.
- He walks back out to the kerb. The cine there is `sat-your-car`:
  - the keys go to Bianca;
  - she walks round the Porsche, opens its door, gets in, and drives it off down the street and into Union Street toward the plaza;
  - Scarlett's helmet goes onto Eli's head, and his tie is already off (`l_eli`);
  - both get on their bikes.
- They stay sat on the bikes as they are until the camera is off each of them. Only then does the kit's rider take that one's place (`elibt`, Scarlett helmeted), sitting up with a boot down.
- The two bikes roll to the line, and the race step starts with the camera held where it was.
- The walk uses the same rules as `../cancer/story.js`: you are never boxed in (a step out of a blocked spot is always allowed), `unstick()` gives Eli back after a 4 s stall, and the story walks people through doors as ghosts.

**The room (`room.js`, `furniture.js`):**
- A real interior behind Orpheus's front: 24 × 12.4 m, with the front window by the piano and the door cut through the stone.
- Walnut herringbone floor, oxblood damask, velvet booths and curtains, a gilt cornice.
- Three horseshoe booths, five candlelit tables and a bar.
- A grand piano with its lid down.
- 24 small lamps, lit only inside the room by the road's own shader: `world.js` `inRoom`/`lampsIn`, with materials 25 to 29 (matte, polished, velvet, parquet, brass).
- Furniture and props: Poly Haven models (CC0), baked by `furnish.py` from `../../props/pack`.
- Paintings: The Met Open Access (CC0) — Homer, *Moonlight, Wood Island Light*; Church, *Twilight in the Wilderness*; Heade, *Point Judith, Rhode Island*; Collier, *Vanitas Still Life*. The Kashan rug is from `../../art`.
- Re-run `python3 -B furnish.py` only if the props change.

## The lights-out
`scLights` arms the lights-out at 32 % of the race. It fires in the tunnel when she is within 42 m of him.
- **The dead lamps:** race metres `DEAD` (1684–1944, scorpio.js) are a stretch of the tunnel where most lamp fittings have failed; one in four still burns. The whole move happens in it, and the lamps come back about where she does.
- **Lamps off:** her mesh becomes `CARMESH.scDark`, a lampless rig with dimmed paint. She is also given `e.dark=1`, so the kit's fleet shader does not light her lamps. `fleetDraw` is wrapped to draw her last, in three passes (depth, a light darkening of what is behind her, a few per cent of her), so she is a passing shadow; her glass is left out.
- **Hidden:** the map and the next-rival HUD drop her.
- **Sound:** her engine gets louder than his, pans with her side of the road and bends in pitch as she closes and draws away; his engine and the wind drop back while it lasts.
- **The move:** over 4 s she crosses to his other side and changes place. If she was ahead, she ends level, just behind him. If she was level or behind, she ends 24 m or more up the road.

## The square, matched to Leo
At the same camera the two pages show the same City Hall, fountain, column with the star, kiosk, string lights, shops and parked cars. The road surface is this road's own wet asphalt, with Keep Up's lane layout: double yellow, lane lines at 3.37 m and 6.29 m drivable. Union Street has no utility cuts or tram rails.

## Balance
Her pace comes from a bend-and-braking speed table for a bike on the race line. Until 2900 m she holds the script's gap, then rides at `DUEL.pace` 0.955 of the table. From the pilot runs:

| Pilot | Result | Time |
|---|---|---|
| m 1.1 | wins by 0.48 s | 90.31 s |
| m 1.0 | wins by 0.40 s | 91.54 s |
| m 0.95 | wins by 0.25 s | 92.55 s |
| m 0.9 | wins by 0.10 s | 93.60 s |
| sloppy | loses by 0.69 s | 95.38 s |

Re-run with Union Street in place (22 Dec): the same to the hundredth (the finish moved, but the line is still at 4398 m).

## The finish
If he wins, `scPull` brings her up on his inside to stop beside him, half a bike ahead, instead of the kit's mark nine metres back out of the picture. Her radio waits until "hold W to accelerate" has gone from the screen.
