# fix-render: done (23 Dec 2026)

Goal: things disappear less, look more solid and sharper, in the shared race rendering (all 18 racekit road pages). Plan: `audit-render.md`.
Tools added: `tools/render/play.mjs` (plays a page as a player would at a device scale, logs frame times + canvas size, screenshots),
`tools/render/strip2.mjs` (strip.mjs that also takes an absolute page path, for A/B against old builds), `tools/render/bench.mjs` (min/median full-frame ms at road metres), `tools/render/repack.sh` (every racekit page with its README command).
Pictures: `docs/polish/shots/render/after/` (git-ignored).

## Changes

| # | what | files | shots |
|---|---|---|---|
| 1 | **Resolution.** Race pages drew a fixed 1280x720 and stretched it (a quarter of the pixels in the Mac app). Now the 3D canvas is window size x devicePixelRatio (up to 2; the Mac app's 1280x720-point window is 2560x1440), capped at 3.7 MP. Adaptive both ways: x0.87 a step after ~24 late frames (down to half), back up after ~7 s of good frames (patience triples if a step up fails at once). The old one dropped to 960/640 on 9 slow frames and never came back. The HUD canvas is drawn at the same density (crisp type), still in 1280x720 units via a ctx scale. `?test` keeps 1280x720 (shot tools unchanged). | `racekit/main.js` (`fitScene`, `adaptFrame`, `run`) | `after/ku-s{200,2200,7300}-crop.jpg` and `-before-top-after-bottom.jpg` (before = 720p upscaled as the Mac app showed it) |
| 2 | **Vehicle pop.** Other vehicles were cut at 290 m whatever the air; now drawn to the air's own reach (`reachS`, 200-620 m) and dither-faded over the last 18 % (`vfade` uniform, one `discard` line at the top of the vehicle fragment shader; the glass follows its car). Cabins/interiors of the 911-rig cars stay to 150 m (was 75). A fading bike's rider goes at half fade. Drivers still 130 m. | `racekit/engine.js` (`fleet` put(), `fleetDraw`, vehicle shader head) | — (shows in motion) |
| 3 | **Keep Up's mountain range popping in at s=250.** The pass terrain group now starts at `from:-60` (distance + frustum culled anyway). Leo and Libra reuse the file. | `routes/keep-up/pass.js:140` (cross-edit, logged) | `after/ku-s200-before-top-after-bottom.jpg` |
| 4 | **Alpha to coverage for leaf cards.** `COVER` (GLSL `cover(a,T)`, fwidth-sharpened coverage) and `A2C(on)` in engine.js for every kit. Applied to racekit/world.js (Ridge Gate, reference) and to all 7 day-kit copies' envPr (flora/forest k2/k4, vine k27, oak k28; same thresholds; `A2C` only round the opaque chunk loop; shadow CUT untouched). Recipe for fix-trees and the night-kit owners at the top of `CROSS-EDITS.md`. | `racekit/engine.js`, `racekit/world.js`, `routes/{regents,cancer,taurus,sagittarius,aquarius,rivalry,capricorn}/day.js` | `after/a2c-cancer-s1900-zoom-left-off.jpg`, `after/a2c-cancer-s*-crop-left-off.jpg` |
| 5 | **One tone curve.** Day roads went through dyTone (ACES fit) and then post.js's night film shoulder: lifted blacks, whites capped ~242. Now a road with DAYLIGHT gets only a x1.02 gain and a soft knee above .9 (over the bloom); night roads keep the shoulder exactly as before (Friday's look unchanged). Cancer: p99.9 luma 240 -> 253, p1 and p50 the same within 1-4 levels. | `racekit/post.js` (`last2`, `day` uniform) | `after/tone-cancer-s{1000,1900,2600}-before-left.jpg` |
| 6a | **Ground contact (ambient occlusion).** New screen-space AO in post.js from the resolved depth: half size, 8 hemisphere samples within 1.3 m, normal-oriented (a sample counts only where the surface seen there rises above the point's own plane, so flat roads never darken themselves; an earlier depth-difference version banded the Cancer road), 4x4 rotation, depth-aware 5-tap blur both ways (depth packed in the AO target), out to 80 m, spared on bright pixels (lamps, windows). Night strength 1.0, day .7 (`ROUTE.ao={R,night,day,far}` or `false` per road; `#ao=off`, `#ao=show` to compare). Rails, posts, trunk feet, kerbs, ferns, the bikes and cars now sit on the ground; the night roads had nothing at all. Cost ~1 ms at 2560x1440 (Cancer bench). | `racekit/post.js` | `after/ao-cancer-s{1000,1900}-off-on-aobuffer.jpg` (off, on, the AO buffer), `after/ao-ku-*` |
| 6b | **Day shadow start offset.** Far cascade normal offset `.22` -> `.12+.10*(1-nl)` (shadows met their bases ~20 cm late). | `routes/shared/day.js`, `routes/{aquarius,capricorn,rivalry}/day.js` (cross-edits, logged) | — |
| 6c | **Anisotropic filtering** 8x on every tiling racekit texture, 4x on the clamped atlases (was 4x on the road only). | `racekit/engine.js` `texture()` | — |

## Measured

- Keep Up, play mode, 1280x720 window at device scale 2 (`play.mjs`), canvas 2560x1440 + HUD 2560x1440, 50 s: p50 16 ms, p90 16 ms, p99 16 ms on the drive before AO; with AO and two other agents' pages running, p50 16, p90 16-33, the adaptive scale dipped to .87 during the intro and climbed back to 1.0 by s 330.
- Cancer, `bench.mjs` at 2560x1440 (min/median ms of a full frame, back to back): AO off 12.1/13.0, 10.1/11.6, 15.8/16.1; AO on 13.4/14.3, 11.9/12.6, 16.0/16.7 (s 1000, 1900, 2600).

## Left / for others

- Night kits (Keep Up family, Aries, Gemini, Scorpio, Altair-Siberia, Going Home, Virgo, Pisces, courtyard): alpha to coverage still to apply, recipe in CROSS-EDITS.md (owners fix-night, fix-libra, fix-school, fix-trees).
- Keep Up family far edge (`fog*.92` then cut): not changed. Raising the fog weight to 1 before the cut would also put out the lit city skyline that is drawn past the fog line; the audit's sweep found these entries hidden (0.0-0.1 % of the frame). The day kit's far dither fade was done by fix-satday (`dyCut`).
- People LOD cross-fade (`racekit/rider.js`, fix-cars' file): not done.
- Road-metre culling on Aries / Altair-Siberia / Gemini / Scorpio (finding 8) and decal depth precision (finding 10): not done.
- The other families' tone curves (school "a" grade, Beaumont/Elysium/Observatory `1-exp(-1.5c)`, clubs) were not touched: not my files, and the user likes Friday night and the city as they are.

## Repack (12:20-12:35)

All 18 road pages + Ridge Gate repacked with `tools/render/repack.sh` (each README's command, squeeze for Regents/Leo/Rivalry) after reading CROSS-EDITS.md. Every built page's main script passes `node --check`. Capricorn's first pack caught `routes/capricorn/land.js` mid-edit by another agent (unclosed brace); repacked at 12:31 once it parsed. Smoke-loaded at 2560x1440 with `gl.getError()==0` and a rendered frame: Cancer, Keep Up, Taurus, Aquarius, Rivalry, Capricorn, Ridge Gate. The lead's final rebuild will pick up everything again.
Note: `routes/pisces/The-13th-Sign-The-Long-Way-Home.html` is an untracked page someone packed without `--out`; the tracked page is `The-13th-Sign-Pisces.html`.
