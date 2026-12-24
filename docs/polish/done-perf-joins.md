# perf-joins: lag and the hazy joins (23 Dec)

The user said there was "a new issue is lag and also the weird hazy transition clips". Before the polish rounds (98e8f65) nothing lagged.

## What was measured

All 24 first-PLAY pages were measured in Chrome (headless shell, Metal, 1280x720 window at 2x) and in the Mac app's WebKit (scratch copy of the test bundle). Each run measured:

- **ready**: the time from load to `window.ready`;
- **+1st frame**: the extra time to the first drawn frame;
- **frame ms**: average, p95 and worst over 20 s of driving or walking from that start;
- **JS ms/frame**: script time per frame (Chrome only).

Three versions of each page were run:

- **old**: the page as it was at 98e8f65;
- **now**: the page before my fixes;
- **fix**: the farworld speed-up plus the new join. The clear-colour fix below came later and is not in these runs.

Each chain ran its versions interleaved, so every row compares runs made close together in time. The machine was shared with the other agents throughout (load average 15 to 130), so single numbers are noisy. Compare within a row, not across rows. The two WebKit chains ran at different moments, which is why they are shown as separate pairs (A and B). In WebKit, Sagittarius "old" (80 s) and Taurus/Virgo/Aquarius "now" in run A were runs hit by load.

**Resolution changed:** the old race pages drew at 1280x720. Since the render round they draw at device pixels, up to 2560x1440, and adapt down in steps of x0.87. Part of the frame-time rise is that deliberate change (done-render.md), not new waste.

| page | Chrome ready+1st frame s: old · now · fix | Chrome frame ms avg/p95/worst: old · now · fix | Chrome JS ms/frame: old · now · fix | WebKit run A ready s: old · now | WebKit run A frame ms: old · now | WebKit run B ready s: now · fix | WebKit run B frame ms: now · fix |
|---|---|---|---|---|---|---|---|
| Opening | 14.3+0.1 · 17.9+0.1 · 16.7+0.1 | 33/105/123 · 24/54/145 · 30/80/105 | 31 · 23 · 29 | 4.7+0.1 · 6.1+0.1 | 17/19/45 · 18/27/65 | 15.2+0.2 · 14.0+0.2 | 53/75/171 · 32/55/127 |
| Keep-Up | 4.6+0.2 · 8.9+0.4 · 6.6+0.3 | 17/18/22 · 19/30/125 · 19/29/146 | 1 · 3 · 3 | 2.1+0.1 · 3.0+0.1 | 17/18/20 · 18/24/81 | 9.0+0.3 · 8.0+0.3 | 19/33/183 · 20/38/193 |
| Altair-One | 4.1+0.0 · 5.9+0.1 · 5.2+0.1 | 20/39/128 · 20/40/88 · 20/46/82 | 3 · 12 · 10 | 2.2+0.0 · 2.4+0.1 | 17/24/39 · 22/30/98 | 4.6+0.1 · 3.2+0.1 | 20/32/137 · 18/26/87 |
| Aries | 2.0+0.3 · 5.3+0.5 · 6.6+0.4 | 17/18/23 · 21/33/173 · 19/30/180 | 3 · 17 · 9 | 2.1+0.2 · 4.1+0.6 | 17/19/88 · 19/32/476 | 3.7+0.2 · 2.7+0.2 | 20/32/201 · 21/39/193 |
| Altair-to-Siberia | 3.0+0.1 · 8.1+0.4 · 9.7+0.4 | 17/18/82 · 24/46/369 · 21/41/357 | 3 · 20 · 14 | 2.0+0.2 · 3.4+0.2 | 17/18/171 · 19/25/168 | 9.0+0.5 · 5.9+0.4 | 27/55/437 · 27/58/377 |
| Siberia | 3.2+0.1 · 3.1+0.1 · 4.8+0.2 | 22/36/87 · 23/40/120 · 19/32/184 | 2 · 2 · 2 | 2.1+0.1 · 3.0+0.2 | 38/48/131 · 37/48/178 | 1.7+0.1 · 3.2+0.2 | 29/45/118 · 46/54/132 |
| Gemini | 1.6+0.5 · 1.5+0.5 · 1.4+0.5 | 17/18/107 · 20/37/202 · 22/38/260 | 3 · 19 · 6 | 1.6+0.1 · 1.1+0.2 | 17/19/85 · 18/27/183 | 1.4+0.5 · 1.7+0.5 | 23/36/429 · 22/34/406 |
| Going-Home | 2.4+0.0 · 5.6+0.2 · 2.9+0.1 | 17/18/55 · 22/30/139 · 20/26/87 | 2 · 7 · 7 | 1.6+0.0 · 8.4+1.1 | 17/20/96 · 21/32/834 | 11.5+1.1 · 9.5+0.5 | 23/36/954 · 24/36/421 |
| The-Regents | 2.2+0.1 · 6.2+0.7 · 5.0+0.3 | 17/18/25 · 33/56/228 · 32/48/203 | 2 · 32 · 5 | 1.7+0.1 · 2.8+0.3 | 17/18/38 · 19/27/336 | 6.5+0.5 · 5.6+0.4 | 43/69/358 · 38/87/279 |
| Cancer | 4.3+0.3 · 13.0+0.7 · 8.5+1.5 | 18/24/128 · 26/45/311 · 33/48/505 | 2 · 22 · 3 | 1.9+0.1 · 10.4+1.0 | 18/23/174 · 25/46/424 | 9.4+1.2 · 8.6+0.7 | 33/62/661 · 27/48/388 |
| Taurus | 8.3+0.2 · 7.8+0.5 · 7.7+0.4 | 17/18/85 · 28/40/230 · 29/45/197 | 2 · 26 · 3 | 7.8+0.3 · 16.9+8.9 | 30/87/399 · 200/598/8513 | 7.8+0.7 · 8.7+0.7 | 35/70/780 · 27/45/554 |
| Sagittarius | 63.9+0.2 · 23.8+0.8 · 22.4+0.9 | 17/18/54 · 31/92/249 · 24/62/349 | 4 · 27 · 7 | 80.0+2.3 · 32.7+2.0 | 34/82/1558 · 117/377/1507 | 19.1+0.6 · 23.9+1.1 | 29/46/380 · 27/59/498 |
| Libra | 3.8+0.2 · 7.4+0.4 · 7.6+0.3 | 17/17/18 · 34/59/192 · 21/35/163 | 1 · 4 · 4 | 12.8+0.8 · 14.7+0.2 | 46/225/959 · 27/68/431 | 8.7+0.4 · 13.4+1.0 | 20/33/216 · 23/52/411 |
| Beaumont | 3.7+0.1 · 3.9+0.2 · 3.3+0.2 | 50/113/495 · 55/98/1059 · 38/66/312 | 5 · 12 · 9 | 7.0+0.4 · 6.4+0.3 | 39/93/357 · 40/98/295 | 6.5+0.4 · 6.6+0.3 | 34/75/409 · 30/67/318 |
| Scorpio | 3.9+0.3 · 3.4+0.5 · 3.6+0.7 | 18/25/46 · 24/40/292 · 22/40/336 | 2 · 20 · 4 | 3.4+0.4 · 5.0+4.3 | 20/37/209 · 37/67/4157 | 7.2+0.8 · 4.0+0.6 | 21/34/621 · 21/37/482 |
| Leo | 7.1+0.4 · 8.3+0.6 · 11.1+0.4 | 21/52/185 · 26/48/201 · 38/107/312 | 3 · 5 · 6 | 7.6+0.2 · 23.4+1.1 | 24/51/152 · 27/54/775 | 6.8+0.4 · 5.3+0.5 | 22/45/302 · 22/40/361 |
| Virgo | 3.4+0.4 · 5.3+0.8 · 5.3+0.5 | 17/18/26 · 23/37/386 · 22/31/280 | 2 · 6 · 6 | 5.6+0.2 · 13.1+6.1 | 18/30/141 · 46/82/5697 | 4.9+0.4 · 6.7+0.7 | 24/37/308 · 20/34/340 |
| Aquarius | 6.4+0.4 · 12.9+0.8 · 12.4+0.9 | 17/18/114 · 21/46/447 · 25/44/224 | 2 · 15 · 4 | 10.0+1.1 · 19.4+6.4 | 20/33/1053 · 54/73/5882 | 8.9+0.9 · 9.7+0.9 | 74/180/543 · 34/65/512 |
| Rivalry | 5.0+0.3 · 8.8+1.1 · 6.9+0.8 | 18/23/61 · 24/49/536 · 25/42/450 | 4 · 16 · 6 | 10.8+1.6 · 12.6+4.2 | 21/34/1448 · 39/72/4158 | 7.3+0.5 · 7.0+0.6 | 24/43/416 · 40/81/488 |
| Capricorn | 8.2+0.3 · 14.5+0.8 · 10.3+0.7 | 20/29/112 · 34/63/497 · 32/63/374 | 3 · 30 · 5 | 13.0+2.5 · 24.5+7.0 | 35/62/2359 · 52/69/6721 | 12.7+1.1 · 12.9+0.9 | 41/61/990 · 60/105/704 |
| Elysium | 1.8+0.1 · 1.9+0.2 · 3.1+0.1 | 41/94/304 · 19/28/282 · 20/30/362 | 2 · 12 · 13 | 6.0+1.3 · 6.7+1.6 | 32/89/1320 · 37/69/1640 | 3.7+0.3 · 4.8+0.4 | 29/50/305 · 46/81/349 |
| Pisces-Road | 1.9+0.3 · 3.6+0.2 · 4.1+0.6 | 17/17/23 · 22/32/80 · 23/39/280 | 1 · 22 · 20 | 22.4+0.6 · 6.3+0.9 | 24/57/466 · 67/178/767 | 4.4+0.4 · 4.0+0.4 | 22/42/313 · 23/38/294 |
| Observatory | 1.5+0.0 · 5.2+0.1 · 4.0+0.1 | 18/25/189 · 21/31/222 · 29/42/780 | 1 · 14 · 27 | 6.4+0.8 · 16.0+2.0 | 21/43/820 · 28/53/2002 | 6.9+0.3 · 4.1+0.1 | 21/36/326 · 23/36/175 |
| Pisces | 4.6+0.2 · 8.2+0.6 · 7.8+0.7 | 17/17/23 · 24/38/244 · 36/76/270 | 2 · 22 · 32 | 7.9+0.2 · 7.5+0.3 | 18/26/219 · 20/30/273 | 7.3+0.4 · 3.9+0.2 | 19/28/298 · 20/28/139 |

After the clear-colour fix (Chrome, Pisces, 10 s drive, same moment): JS per frame went from **21.2 to 4.8 ms**, and frames averaged 24 to 25 ms at the larger canvas. The fix landed on Pisces, Pisces Road and every other night race page.

**Worst offenders, old → now:**

- **Load to ready (WebKit, quiet run A):** Going Home 1.6 → 8.4 s, Cancer 1.9 → 10.4, Leo 7.6 → 23.4, Capricorn 13 → 24.5, Aquarius 10 → 19.4.
- **Load to ready (Chrome):** Cancer 4.3 → 13.0, Altair-to-Siberia 3.0 → 8.1, Regents 2.2 → 6.2, Capricorn 8.2 → 14.5.
- **Frame time (Chrome JS per frame):** Regents 2 → 32 ms, Capricorn 3 → 30, Sagittarius 4 → 27, Taurus 2 → 26, Pisces 2 → 22. After the fixes these are 3 to 7 ms, except Pisces and Pisces Road. Those two were fixed by the clear-colour change, which came after this run.

## Causes

1. **The far world's state check (routes/shared/farworld.js) on every page that draws it.**
   - `FARWORLD.page()` read about 8 GL states back every frame (`isEnabled`, `getParameter(DEPTH_FUNC/…)`) to restore them after drawing.
   - Each read makes the page wait for the GPU process. Chrome, Aries: **15.8 to 18.8 ms per frame in that one call**.
   - This is most of the Chrome "JS ms/frame" rise: Regents, Capricorn, Sagittarius, Taurus, Cancer, Gemini, Scorpio, Aquarius, Rivalry, Aries, Altair-to-Siberia.
2. **The night car mirror (racekit/engine.js, new since 98e8f65).**
   - `carMirror()` read `COLOR_CLEAR_VALUE` back every night frame. Chrome, Pisces: **6.4 s of every 8 s** was spent waiting in that call.
   - Every night race page has it.
3. **More world built at load.** Counts, old → now, Chrome:
   - Aries: 12 → 26 programs, 32K → 139K shader characters, 96 → 221 MB of textures, 197 → 1299 draws per frame. About 900 of those draws are the city drawn twice (main view and wet mirror).
   - Draws per frame: Altair-to-Siberia 83 → 502, Virgo 107 → 684, Aquarius 362 → 1364, Going Home 138 → 328.
   - The load profile of Aries is the city build (1.3 s), quarters (0.8 s), heights (0.6 s), program compiles (1.75 s), textures (0.7 s) and the first far-world draw (1.4 s).
   - Aquarius spends 1.8 s in `land.js` ground()/hill() (the far60 loop) and 1.2 s in ridge dressing and oaks.
   - This is content the rounds asked for. I did not cut it.
4. **Bigger canvases.** As noted above the table, the race pages now draw at device pixels, up to 2560x1440, instead of 1280x720. That decision belongs to the render round.
5. **The look.js pages:**
   - These are Opening, Altair One, Siberia, Elysium and Observatory.
   - look.js `end()` makes about 20 synchronous state reads per frame. This has been there since 21 Dec, so it predates today's rounds.
   - On Opening it is the top self-time item (1.8 s of the load profile), ahead of the school build-out (the quad, the wing scene and their programs).
6. **The joins looked hazy because:**
   - in the browser, the held picture was a 0.86 JPEG of at most 1280 px, stretched to full screen;
   - it zoomed toward 1.07 for as long as the next page loaded, and pages took longer this round;
   - it faded over 900 ms.
   - **Bug: no held picture from look.js pages.** look.js copies its picture to the canvas after the frame callback, so the grab caught an empty canvas. Altair One → Aries in Chrome held a black box.
   - **In the Mac app:** a 0.9 s crossfade of two live pages, while the old page kept running (and stalling, worst frame 2.5 s) as the new one built. The overlap reads as ghosting.

## What I changed

- **routes/shared/farworld.js** (pure speed-up, identical output):
  - The GL state is read once.
  - Thin wrappers on enable/disable/depthMask/depthFunc/activeTexture keep a copy up to date, so the restore needs no read-back.
  - Chrome, Aries: `FARWORLD.page` 16 to 19 ms → 0.1 to 0.2 ms per frame. JS per frame 22 to 26 → 6 to 8 ms.
- **racekit/engine.js** (pure speed-up, identical picture):
  - `carMirror()` gets the clear colour from a tracked copy (`clearColorNow`, a gl.clearColor wrapper) and restores the same colour.
  - I also tried compiling shaders lazily. It moved the wait into the first texture uploads instead of saving it, so I withdrew it.
- **systems/held.js and systems/sign13.js** (the join):
  - **Grab:** the picture is taken at the canvas's full size (up to 2560 px), as a 0.92 JPEG in the browser and 0.95 in the app.
  - **Look.js pages fixed:** the canvas is read in a microtask after the frame callback, so their held picture is no longer black.
  - **Zoom:** the slow zoom is capped at 1.015 to 1.02 with an easing curve, instead of 1.07.
  - **Long waits:** after 2.5 s the held picture dims by 20% over 1.4 s, so it reads as a deliberate held frame.
  - **Release:** the held picture fades out in 300 ms. It waits for 3 calm frames (each under 60 ms) after ready and for a canvas that shows a real picture (lit, more than one flat colour), and goes at most 2 s after ready.
  - **Arriving card:** it now waits for the held picture to go (`Sign13.join.whenShown`), so it is not played out underneath.
  - **In the app:** the leaving page lays its own full-resolution still over its canvas and stops its frame loop before it posts `go`. The old scene stops costing frames while the new one builds, and the crossfade blends two still pictures.
- **mac-demo/main.swift:** crossfade 0.9 s → 0.3 s, plus the README line. Built only into a scratch test bundle. The installed app was not touched; it needs the usual app rebuild to get this.

**Repacked** (tracked names; gen.py run first, kroad.js unchanged by it): Aries, Altair-to-Siberia, Gemini, Going Home, The Regents (+squeeze), Cancer, Taurus, Sagittarius, Libra, Scorpio, Leo (+squeeze), Virgo, Aquarius, Rivalry (+squeeze), Capricorn, Pisces, Pisces Road. Keep Up is not repacked by me (it is friday-keepup's). Its tracked page already carries the clear-colour change, so it was repacked after my edit.

## The join, before and after

Recorded in WebKit (scratch app; one 0.1 s recorded frame every 0.3 s or so):

- `shots/perf-joins/join-altair-one-to-aries-webkit.jpg`, before (top) and after (bottom):
  - **Before:** a 0.9 s blend, with Altair One's own street still running under the new street and the title card ghosting through.
  - **After:** a held still, then a 0.3 s fade straight to the live car, with the card after it.
  - Next scene ready: before 11.5 s, now 15.0 s on a busier machine.
  - Old scene's worst frame while the next one loaded: before 2479 ms (36 long frames), after 0, because the old page is stopped.
  - Frame lists: `frames-before-altair-one-to-aries.txt` and `frames-after-altair-one-to-aries.txt`.
- `shots/perf-joins/join-siberia-to-going-home-webkit-after.jpg`, the Going Home join that continuity-joins saw start black:
  - Now: the garage still is held, then a 0.2 s fade straight into the live street with Vera's car.
  - No black frame.
  - Before (the old page) it never came ready inside 30 s while the old scene kept running (worst frame 3.9 s, 61 long frames).
- `shots/perf-joins/chrome-before-1.jpg` (black held box, Altair One → Aries) and `chrome-after-live.jpg`: the browser path.

## Leo squeeze (asked for by the lead)

- squeeze.py gzips Leo's inlined binaries: 50.2 → 41.2 MB.
- WebKit, alternating runs, load to ready:
  - unsqueezed: 14.7 s and 4.3 s;
  - squeezed: 7.6 s and 5.2 s.
- These runs are noisier than any difference between them. A local file loads from disk either way, so the squeeze saves file size, not load time.
- The Regents and Rivalry already squeeze per their READMEs, and were repacked that way. No other page has the unzip code in its build, so the squeeze would not help them without a build change.

## Opening, service entrance (asked for by the lead)

- `opening/…#alone&m=friday&s=service-entrance`, WebKit scratch bundle at load average about 75: old 11.3 s, now 16.7 s to ready. I could not reproduce 50 s.
- Chrome profile, now (ready 11.6 s), in order: look.js `end()` 1.8 s self, `start` 1.5 s, quad 1.1 s, program compiles, warm 0.7 s.
- So the time goes to more school built at load, plus the look.js read-backs. Heavy machine load stretches all of it; that is the likely source of the 50 s.

## Movement modules (not edited; owned by the movement session)

Chrome CPU profile, 8 s of steady play 3 s after ready, self time per module:

| page | stretch | walker | elimotion | npcbody | motion | acting | all page JS |
|---|---|---|---|---|---|---|---|
| Leo | `leo-plaza` | 8 ms | 9 ms | 12 ms | 16 ms | 6 ms | 885 ms |
| Libra | `libra-road` | – | 0 ms | 0 ms | – | – | 843 ms |

- Combined, that is under 0.1 ms per frame. npcwalk and carpath were not found in these packs.
- The movement modules are not a lag cause.

## What's left


- **The installed Mac app** needs the normal rebuild to get the 0.3 s crossfade and the new pages.
- **The Aries / Altair-to-Siberia city** is drawn twice (main view and wet mirror), about 900 draws. Shortening the mirror's range made no measurable difference in WebKit, so I kept it.
- **Ridge Gate** (racekit's own pack) was not repacked.

## Checks (after the last edits)

- `node systems/test.mjs`: all 37 passed.
- `racekit/check.cjs`: prints `0 true 51.2499…`, `1 true 46.9916…`, `2 false 59.6749…`.
- `node routes/road-story.test.cjs --drive`: exit 0, no fail lines.
- WebKit (scratch app), every repacked page reaches `window.ready` with no errors, under shared load. Seconds to ready:
  - Aries 7.6
  - Altair-to-Siberia 12.3
  - Gemini 5.7
  - Going Home 8.9
  - Regents 6.5
  - Cancer 11.4
  - Taurus 12.6
  - Sagittarius 25.9
  - Libra 6.2
  - Scorpio 2.1
  - Leo 4.1
  - Virgo 4.1
  - Aquarius 5.4
  - Rivalry 3.1
  - Capricorn 5.4
  - Pisces Road 1.8
  - Pisces 5.3
- Also built with their own build.py, to carry the new join, and checked the same way:
  - Altair One 4.0
  - Siberia 4.1
  - Beaumont 6.3
  - Elysium 3.2
  - Observatory 6.0
- **Opening was not rebuilt** (the school session is working in opening/). It keeps the old join until the lead's final rebuild.

## Second pass (lead's request): look.js and Aquarius land

**look.js `end()` (opening/look.js), with altair/lookctx.js.** Pure speed-up, identical picture.
- **look.js:** `end()` read about 20 GL states back every frame. A copy is now kept by thin wrappers on the context. It is re-read for real after any delete of a texture, vertex array or program, and after a lost context.
- **Check:** `LOOK.audit()` compares the copy with the real state on every frame. Over 15 s of play it found no difference on any page: Opening (first PLAY start and service entrance), Altair One, Altair, Siberia, Elysium, Observatory.
- **lookctx.js:** writes each context's knob buffer only when the knobs change, which removes its per-frame binding read-back.
- **Read-backs per frame** (Chrome): about 20 → 0. Siberia's start had about 1, because its look pass doesn't run there.
- **`LOOK.end()` per frame, Chrome, same moment:**

| page | before | after |
|---|---|---|
| Opening | 28.9 ms | 0.18 ms |
| Altair One | 14.9 ms | 0.09 ms |
| Elysium | 8.2 ms | 0.09 ms |
| Observatory | 17.2 ms | 0.08 ms |

- **Page JS per frame, Chrome:** Opening 33.5 → 2.9 ms (p95 frame 82 → 42 ms, frames over 50 ms 48 → 1 in 8 s), Altair One 22 → 2.6, Elysium 11.8 → 4.9, Observatory 18.5 → 2.0.
- **WebKit (the Mac app)** was barely affected by these reads: `end()` 0.2–0.45 → 0.06–0.12 ms on its 1 ms clock. Its load and frame numbers, before/after alternating, were within noise.

**Aquarius land.js.** Pure speed-up. All 3240 geometry buffer uploads at load hash the same before and after (361 MB).
- `ground()` works out `hill()` only beyond 62 m from the road; nearer than that its weight `sm(62,128,dn)` is exactly 0. That covers 64% of the 288k calls.
- Long sorted tables are searched by halves and find the same row. This matters for waterD's 203-row SHOREPTS: 2M lookups averaging 123 rows each.
- Points surely past 130 m are skipped before `hypot`.
- **Chrome load profile:** ground + hill + table went from 1.37 + 1.45 + 0.45 = 3.3 s to 1.23 + 0.41 + 0.21 = 1.9 s.
- **WebKit, load to ready, alternating runs:** before 5.9 and 6.2 s, after 5.0 and 4.7 s.
- **What's left in `ground()`:** about 1.2 s of 17M road-point visits within 130 m. Each needs its `exp`, so cutting it further would change the terrain.

**Built:** Opening (it also gets the new join; the lead confirmed the school session had finished), Altair One, Altair, Siberia, Elysium and Observatory with their own build.py, and Aquarius with `pack.py --out`. All reach `window.ready` in WebKit with no errors.

**Checks after the second pass:**
- `node systems/test.mjs`: 37 passed.
- `racekit/check.cjs`: the three expected lines.
- `node routes/road-story.test.cjs --drive`: exit 0, no fail lines.
