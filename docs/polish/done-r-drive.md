# r-drive: gearbox, redline, heat and launch (racing wave)

The user asked for gear shifting that players can do, a redline that pays off, and heat they can always see coming. All of it is now in the shared race kit. **Automatic stays the default and gives exactly the same races as before**: same floating point, same pilots, same AI pace. **Manual** is the player's choice: press G, and the choice is stored for every page.

## Design (numbers)

### The 911 box (`racekit/race.js`, `GEARBOX`)
- **Gears:** 5. Each gear reaches the shift point (7050 rpm) at 15.4 / 26 / 37 / 48 / 65 m/s. These are the automatic's own shift speeds, so both boxes run the same gearing.
- **Engine:** idle 900. The shift lamps start at 6000, the shift point is 7050 and the limiter is 7500.
- **Torque curve** (a factor on the automatic's drive):

  | rpm | 800 | 2500 | 4200 | 5000 | 5800 | 6400 | 6900–7250 | 7500 |
  |---|---|---|---|---|---|---|---|---|
  | factor | .30 | .60 | .92 | .98 | 1.00 | 1.01 | **1.03** | .97 |

  The few percent at the top is what makes the redline pay off. An early shift drops into the soft low band.
- **Torque cut on each upshift**, by timing. The automatic's own cut is .18 s.

  | Grade | Revs when you shift | Cut |
  |---|---|---|
  | PERFECT | from 7050 up to the limiter | .07 s, plus a kick of +0.35 m/s |
  | GOOD | from 6550 | .14 s |
  | EARLY | below 6550 | .18 s |
  | LATE | on the limiter | .20 s |

- **Downshifts:** .10 s, with a throttle blip of +600 rpm on the tach and in the sound. A downshift that would pass the limiter + 80 rpm is refused: OVER-REV, a buzz and the gear number blinks red.
- **Limiter:** at 7500 the drive is cut fully, with 160 rpm of hysteresis. The tach flickers and the sound stutters at 15 Hz. Staying on it loses drive.
- **Engine braking:** off the throttle, a drag of up to 1.05 m/s², growing with rpm. It is stronger in a lower gear.
- **Launch:** before GO, in manual, the player holds the revs with the throttle (they rise at 5600 rpm/s and fall at 3800). They are judged on the first step:

  | Grade | Revs held | Drive | For |
  |---|---|---|---|
  | PERFECT LAUNCH | 4800–6400 | ×1.15 | 1.1 s |
  | GOOD LAUNCH | 2500–4800 or 6400–7240 | ×1.06 | .8 s |
  | WHEELSPIN | at the limiter | ×.72 | .9 s |
  | BOG | under 2500 | ×.70 | .7 s |

  The launch is only judged off a line that was revved: not mid-race, not in a cruise.

### Heat (shared by car and bike)
- **Builds** at +0.22 ×throttle per second on the limiter (about 4.5 s from cold). In the red band with throttle above .5 it builds at +0.05/s.
- **Cools** everywhere else, at −0.08/s, or −0.14/s when lifted.
- **The gauge:**
  - The TEMP bar fades in from heat .08–.22.
  - ENGINE HOT shows with a beep from .72.
  - Steam rises from the engine lid from .80.
- **At 1.0: OVERHEAT.**
  - The car limps for about 4 s, until heat is down to .38: power ×.6 and the limiter drops to the shift point.
  - It shows 14 steam puffs, the warning lamp, a beep and the OVERHEAT flash.
  - It never ends the race.
- **The automatic never builds heat** (its heat only cools). A clean manual tops out at .05.

### The bike (`racekit/bike.js`, BK's own 6-speed)
- **Engine:** the ratios are already BK's own (11.78 … 4.095). Idle 1300, shift light 10200, limiter 10500.
- **Manual shifts:**

  | Grade | Revs when you shift | Cut |
  |---|---|---|
  | PERFECT | from 9900 | .045 s, plus a kick of +0.25 m/s |
  | GOOD | from 9000 | .075 s |
  | EARLY | below 9000 | .09 s |
  | LATE | on the limiter | .10 s |

- **Downshifts** are refused above the limiter + 150 rpm.
- **Launch:** the window is 5200–7600 rpm. A perfect launch is an extra push, not a torque multiplier, so it doesn't lift the front wheel.
- **Limiter:** 200 rpm of hysteresis. Heat works as on the car.

### Rivals (cosmetic only)
- Every rival car and bike has a spec, so `o.gear`, `o.rpm`, `o.ups` and `o.blip` follow its own engine. The AI pace is not touched.
- The specs:
  - aria: V8, 8500 rpm.
  - v10: 8700.
  - coupe: turbo, the only one, with spool and blow-off.
  - fordgt and slr: supercharged.
  - The other V12 and V10 cars, the 996 twin, and the cbr, r1 and f4 superbikes at 13000–13750.
- `GEARBOX.ai(o,h)` runs after `o.s+=o.v*h`.

## Controls
| | Keyboard | Pad | Touch |
|---|---|---|---|
| Shift up / down | **E / Q** | **RB / LB** | stays automatic |
| Automatic ↔ manual | **G** (any time), or the phone's Menu → **Gears** | **Y** while paused | stays automatic |

- The HUD hint under the dial reads `Q ▼  E ▲  G AUTO` in manual, or `G  MANUAL GEARS` in automatic.
- The title screen's control line and the pause screen show the box.
- Pressing E or Q in the automatic shows "G FOR MANUAL GEARS".
- In manual, the pad's boost moves to RT so the bumpers can shift.
- Only the player's own keys are manual (`action.manual`). A page's scripted keys always get the automatic.
- **Sign13 phone:** Menu has a fifth row, "Gears: Automatic / Manual". It reads and sets the kit's GEARBOX on a race page; elsewhere it sets the same stored key (`xiii.gearbox`). So it and G always agree, on every page.
- **E with a story prompt:** while a page's `W.act` prompt is up (Sign13 sends E there as "advance"), E acts and does **not** shift. A held E stays a non-shift until it is let go. The hint under the dial reads "E FOR THE PROMPT, NOT A SHIFT". Q still shifts down. (`actUp()` in main.js; false on pages without a story W.)

## HUD (`ui.js` `dialHUD`, `steamFX`)
- **The tach:**
  - The scale is 8000 for the car. For the bike it runs to 12000, or 14000 for Scorpio's superbike.
  - A red band runs from the shift point, with a notch at the limiter. Before GO in manual, an ice band shows the launch window.
  - The needle is gold, turning red in the band. It flickers white on the limiter and turns ice when boosting.
- **The gear number:**
  - 30 px in manual with an M, 24 px in auto with an A.
  - It pulses on each shift and blinks red when a downshift is refused.
- **Nine shift lamps** above the dial fill gold → amber → red from the lamp point, then all flash ice at the shift point.
- **The flash** above the dial shows PERFECT / GOOD / EARLY / LATE SHIFT, the four launch grades, OVER-REV, ENGINE HOT and OVERHEAT.
- **The TEMP bar** at the dial's left only wakes when heat matters. A lamp on the face lights at the same time.

**Result card** (`gearCard`, after a race with manual upshifts only): one gold-on-dark line between the standings and the keys: PERFECT SHIFTS n / m (ice when all were perfect), LAUNCH grade, PEAK HEAT % (amber over 72%, red with "OVERHEATED ×n").

## Sound (`sound.js`)
- **Engine pitch** follows the real rpm: the player's, and each rival's from its own spec and cylinder count.
- **Limiter** stutter at 15 Hz.
- **Shifts:**
  - A clunk on every change, and a crackle on a downshift.
  - A two-note chime on PERFECT (1568 and 2349 Hz).
  - A 110 Hz buzz on a refused downshift.
- **Heat:** beeps at ENGINE HOT and at OVERHEAT, and the steam hiss.
- **The turbo** whistle and blow-off play only when a turbo car (the coupe) is near.

## Tests
- **`node racekit/check.cjs`:** identical to before.
  ```
  0 true 51.24999999999773 47.467…
  1 true 46.99… 102.78…
  2 false 59.67… -10.23…
  ```
- **`node routes/road-story.test.cjs --drive`:** identical to before. Diffed in `tools/r-drive/before-drive.txt` and `after-drive.txt`.
- **`node systems/test.mjs`:** all 37 passed (new: "phone menu: Gears row switches the race gearbox, stored for every page").
- **`node racekit/drive-test.cjs`** (new): 15 ok, 0 failed. Output in `tools/r-drive/drive-test.txt`.

  | Test | Auto | Shift at the light | Amber | Early | Limiter abuse |
  |---|---|---|---|---|---|
  | 911, Ridge Gate race | 51.250 | **50.908 (−0.67%)** | 51.125 | 51.567 | 59.633: overheats at 13.2 s, recovers at 17.1 s, finishes |
  | 911, 400 m drag | 12.008 | **11.558** | 11.858 | 12.408 | overheats and recovers |
  | Bike, 400 m drag | 10.833 | **10.675 (−1.46%)** | 11.033 | 11.492 | overheats at 10 s, recovers at 13.8 s |

  Neither the automatic nor a clean manual overheats.
- **Browser pilots** (`tools/r-drive/pilots*.json` through slot.sh; repacked pages):

  | Race | Before (auto) | After (auto) | Manual, shifting at the light |
  |---|---|---|---|
  | Keep Up | won 203.2, gap 87 | **same** | won 202.133, gap 88 |
  | Scorpio | won 94.583, gap 35 | **same** | won 89.808, gap 37 |
  | Libra | won 295.583 | **same** | won 295.308 |
  | Capricorn | won 155.258, gap 14 | **same** | won 152.342, gap 16 |
  | Rivalry | won 104, gap 34 | **same** | won 103.033, gap 56 |
  | Leo | won 164.108, gap 28 | **same** | won 162.592, gap 32 |
  | Aries (road reshaped by its owner since: 4235 → 4491 m) | won 77.375, gap 40 (old road) | won 89.633, gap 3; matches road-story's new 89.6 s | won 89.208, gap 4 |

- **Clean wins and sloppy loses**, with manual at its best:

  | Race and driver | Auto | Manual |
  |---|---|---|
  | Scorpio `sloppy` | loses by 0.70 s | still loses by 0.64 s |
  | Scorpio m 0.9 | | wins |
  | Virgo bold 1.05 | wins | wins |
  | Virgo clean 1.12 | wins | wins |
  | Virgo no-boost 1.2 / 1.35 | loses by 36 / 51 m | still loses by 20 / 32 m |
  | Virgo "careful" 1.2 | loses by 0.4 m | **wins** by 4 m with perfect shifts every time |

  The Virgo "careful" 1.2 case was already a knife-edge. It flips only for a robot that shifts perfectly every time; a human careful driver won't.
  - Node harness: `MAN=1 node docs/polish/tools/r-drive/node-pilot.cjs virgo`.
  - Scorpio: `tools/r-drive/scorpio-sloppy.json`.
- **Repack:** every `routes/*` page, `observatory/road` and Ridge Gate, through `tools/r-drive/repack.sh` (gen.py first).

## HUD shots (`docs/polish/shots/r-drive/`)
- **Ridge Gate:**
  - `rg-01-line-revs` (launch band on the line)
  - `rg-02-launch`
  - `rg-03-revs`
  - `rg-04-shift` (PERFECT SHIFT flash)
  - `rg-05-engine-hot`
  - `rg-06-overheat` and `rg-07-overheat-close` (steam, OVERHEAT, TEMP bar)
  - `rg-08-automatic`
- **Live races:** `keepup-00…02`, `keepup-hot`, `keepup-overheat`, and the same for scorpio (the bike's 14k dial, shift lamps lit).
- `aries-00…02`, `aries-hot`, `aries-overheat`: retaken once the CL clash was fixed.
- `rg-09-prompt-hint` (E with a story prompt up), `rg-10-result-card` and `rg-11-result-overheated` (the result card's gearbox line). Job: `tools/r-drive/hud-card.json`. It also checks the guard: with W.act up, E gives no `up` and no shift; with it gone, E shifts (3 → 4).

## Edits to others' files (logged in CROSS-EDITS.md)
- `ui.js` (r-feel's part): `paint()` calls `steamFX`, and calls `dialHUD(S,true)` before GO in manual. The title screen and pause screen get the gearbox lines.
- `racekit/README.md`: a new "Gearbox" section.
- `systems/sign13.js`: the phone Menu's Gears row and `gears()`; `systems/test.mjs`: one test.
- `ui.js` `result()`: one call, `gearCard(S,570)`.

## What's left / for others
- **Second round (lead's list) done:** Gears in Sign13's phone Menu, the result-card line, the E guard. Re-run after it: check.cjs identical; drive-test 15 ok; systems 37 passed; every page repacked.
- **road-story `--drive` now differs from the first baseline, but not from my code:** the Aries race and the Altair-to-Siberia cruise were rebuilt by their owners (Aries 4235 → 4726 m in the node test, cruise 2938 → 4479 m; `routes/altair-to-siberia/world.js` changed at 16:03). No race.js or bike.js line changed in this round, and every other line is identical. New output in `tools/r-drive/after2-drive.txt`.
- **Aries CL clash:** gone (the repacked page no longer has two top-level `CL`s); the page parses, and pilots and shots are retaken.
- **Still left:** Leo and Rivalry log `TypeError … at clipPart` (doors.js) on load, passed to r-cars; their races run the same. Manual on touch screens (mobile stays automatic).
- **Fields for r-feel:** `r.shift` (torque-cut time left), `r.cut` (on the limiter), `r.sq`/`r.sqAt` (last grade and when), `r.blip`, `r.heat`, `r.hot`, `r.perfect`/`r.ups`/`r.launchQ`/`r.heatMax`/`r.hotN` (the card), `o.gear`, `o.rpm`, `o.ups`, `o.blip`. `fx.js` already feels the cuts through the real acceleration, and pops the exhaust on a downshift.
