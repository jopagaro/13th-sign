# Transitions inventory: every scene join of the weekend (transitions, 24 Dec)

The user: "prioritizing the seamless transitions getting rid of chop over fading or lag to wait for scenes to load in between like waiting to get in club leaving car etc."

## How a join worked before today

The story runs from Friday's classroom to Monday's class. It has **29 page-to-page joins**; every other step change happens inside a page.

When a page's last step ended, `Sign13.join.go` (systems/sign13.js) took the scene's last picture and loaded the next page. The player then waited for that page to build its world:

- **Browser:** the picture was held over the next page by `systems/held.js`. It drifted 2% and dimmed 20% after 2.5 s.
- **Mac app:** the old view laid that picture over itself and stopped drawing. The app loaded the next page in a second view under it, then crossfaded the two over 0.3 s once the new page was ready.

Either way, the player looked at a frozen frame for the whole load. In the Mac app that was 2.5 to 11 s, median 5.9 s (see the table). That frozen frame is the "lag to wait for scenes to load".

## What is different now (Mac app)

The next page is **opened ahead**, while the current scene is still playing:

- **When:** once the last step on a page has begun. It starts at a moment the player only watches (a cutscene, a race's fly-by, a conversation), or after 15 s at the latest.
- **How:** the app loads that page in a hidden view under the one being played. `systems/preload13.js` makes the page build its world and draw its first frames, and keeps it off the save. Then it **parks**: its frame loop, timers, clock and sounds stand still.
- **At the join:** the played page tells the app and holds its last picture for the few frames the swap takes. The app wakes the parked page. The parked page merges the save as the played page left it (the race result, the last choice, which door he used), and the app swaps the two views within a few frames.
- **Fallback:** today's held picture with its 0.3 s blend is only used when the next page isn't parked yet, or there isn't enough memory (see "Memory").

**Wait at the join, WebKit (the Mac app):** before, a median of 5.9 s and up to 11 s. Now 0.06 to 0.19 s to ready and about 0.4 s until the next scene is fully shown, which includes the 0.3 s blend. The table has every join.

**Cost:** the next page's load now happens while the current scene plays, so the current scene drops frames for those 4 to 12 s (worst frames 80 to 500 ms; see the table). That is why the load waits for a cutscene, fly-by or conversation.

**Memory:** two scenes are in memory for the whole last step, about 1.7 to 4.3 GB together in WebKit (the same peak as the old join, which also had both briefly). The app doesn't open ahead if the played scene is over 5.6 GB or the Mac has under 2.6 GB free (`Game.preload` in mac-demo/main.swift).

**Browser build (PLAY.html):** unchanged. A page can't keep another page loaded and parked across a top-level navigation. The browser could only do this if the game ran inside a frame shell (PLAY.html hosting two iframes and swapping them). That would change how every page is opened, saved, focused and closed, and it can't be tested here in Safari. See "Needs a call" below. Chrome waits are in the table: 0.8 to 10 s, end of A to B shown.

## The joins, worst first

Worst first means the frames don't meet (jump), then partial and near, then matched, and longest old wait first within each group. The frame verdicts are as of round 2 (below); the wait columns are round 1's measurements (the round 2 changes are cameras and walks, not loading; FR8 was re-measured: 0.60 s shown, see below).

- **frames:**
  - match: the last and first pictures were built to be the same;
  - near: same place, small camera change;
  - partial: same place, different camera;
  - jump: different place or position.
- **WebKit before / now:** measured in the Mac app's WebKit (`--check`), with A's last step ended by hand.
  - "ready": the next scene says it can be shown.
  - "shown": the blend is over.
  - "before" is the old app binary; "now" is today's main.swift.
- **Chrome:** headless Chrome, the browser build. Seconds from the end of A's step to B letting the held picture go.

| # | join (story order id) | how the pictures meet now | frames | Chrome: end to next shown | WebKit before: ready / shown | WebKit now: ready / shown | next page opened ahead (parked after) | played scene while it loaded: worst frame, frames over 50 ms | memory peak, both scenes (before / now) |
|---|---|---|---|---|---|---|---|---|---|
| 1 | **SU1**: Opening `sun-car-park` → Aquarius `garage` (12:00) | round 2: the car park’s last picture → Aquarius opens with the car at the same spot and size, the road running the same way (redwood lane, then shore road) | partial | 3.6 s | 7.0 s / 8.0 s | 0.1 s / 0.5 s | 13.3 s (12.1 s) | 203 ms, 37 of 440 | 3861 MB / 3996 MB |
| 2 | **SA8**: Beaumont `libra-leaving` → Libra `libra-steps` (21:55) | inside the hall looking at the doors as they open → from the street by the Porsche looking back at them (reverse angle) | partial | 2.6 s | 6.0 s / 6.9 s | 0.1 s / 0.4 s | 7.8 s (6.5 s) | 167 ms, 3 of 295 | 2743 MB / 2573 MB |
| 3 | **SU7**: Observatory `essay` → Pisces `long-way-home` (02:00) | he gets in, camera past the car to the gate → crane down the grid at the gate | partial | 3.4 s | 5.0 s / 5.9 s | 0.1 s / 0.4 s | 9.1 s (8.0 s) | 123 ms, 9 of 435 | 4231 MB / 4192 MB |
| 4 | **FR3**: Altair-One `leaving` → Aries `aries` (00:10) | he gets in at the kerb, in-car view → crane down the grid at the same kerb | partial | 1.6 s | 4.9 s / 5.8 s | 0.1 s / 0.4 s | 7.3 s (6.1 s) | 143 ms, 9 of 289 | 2343 MB / 2531 MB |
| 5 | **SA3**: Cancer `cancer-after` → Taurus `vineyard-road` (14:50) | round 2: Cancer’s last high crane → Taurus opens on the same crane mirrored for its road (the road’s curve and the cars line up; sea on one side, hillside on the other) | partial | 3.0 s | 4.3 s / 5.3 s | 0.3 s / 0.8 s | 13.3 s (12.0 s) | 312 ms, 32 of 412 | 3576 MB / 3424 MB |
| 6 | **FR2**: Keep-Up `keep-up` → Altair-One `altair-street` (23:20) | race finish camera, the car at Altair’s kerb → in-car camera, he switches off and gets out (same kerb, same car) | partial | 1.6 s | 3.3 s / 4.3 s | 0.1 s / 0.5 s | 5.6 s (4.4 s) | 137 ms, 13 of 167 | 2458 MB / 2193 MB |
| 7 | **SA11**: Leo `leo-after` → Virgo `virgo-kerb` (01:00) | Eli alone outside Altair → Vera rides up outside Altair (23:59 to 01:00) | partial | 2.0 s | 3.3 s / 4.2 s | 0.1 s / 0.4 s | 6.7 s (5.5 s) | 125 ms, 24 of 167 | 3478 MB / 3605 MB |
| 8 | **SA4**: Taurus `taurus-after` → Sagittarius `cake` (17:00) | he sits back down at the table → everyone at the same table, walking camera (16:30 to 17:00) | near | 10.0 s | 10.1 s / 11.0 s | 0.1 s / 0.4 s | 33.9 s (32.8 s) | 308 ms, 39 of 1492 | 4178 MB / 4090 MB |
| 9 | **SU6**: Pisces-Road `observatory-road` → Observatory `observatory` (23:00) | parked in the summit lot, kit finish camera → in front of the two cars, the dome beyond | near | 2.3 s | 6.8 s / 7.7 s | 0.1 s / 0.4 s | 8.6 s (7.5 s) | 112 ms, 14 of 372 | 2308 MB / 2747 MB |
| 10 | **SU5**: Elysium `elysium-stairs` → Pisces-Road `observatory-road` (22:50) | he gets in, camera behind the car down the street → the cruise from that kerb, chase camera | near | 1.4 s | 4.4 s / 5.4 s | 0.1 s / 0.4 s | 2.6 s (1.5 s) | 65 ms, 1 of 84 | 2180 MB / 2193 MB |
| 11 | **SU4**: Capricorn `capricorn-after` → Elysium `elysium` (20:00) | round 2: close behind the Porsche at night, the city ahead → the same framing of the Porsche parked at Elysium’s kerb, then he gets out (moving, then stopped) | near | 1.2 s | 3.3 s / 4.2 s | 0.1 s / 0.5 s | 4.7 s (3.6 s) | 198 ms, 5 of 99 | 3161 MB / 3375 MB |
| 12 | **SA6**: Opening `bt-out` → Libra `libra-road` (19:25) | get-in and crane to the tower → Keep Up’s tower view down to the car at the gate | match | 2.4 s | 9.1 s / 10.1 s | 0.1 s / 0.5 s | 15.4 s (14.1 s) | 857 ms, 62 of 267 | 4478 MB / 3677 MB |
| 13 | **SU8**: Pisces `long-way-home` → Opening `gates` (07:20) | up the lane, camera to the tower → the tower view, then the lane | match | 4.2 s | 8.5 s / 9.4 s | 0.1 s / 0.4 s | 10.4 s (9.3 s) | 414 ms, 15 of 387 | 4156 MB / 4253 MB |
| 14 | **SU3**: Rivalry `rivalry-after` → Capricorn `capricorn-gate` (17:05) | Vera rides off, picture on Eli → Eli by the left gate pier where she was | match | 5.9 s | 7.9 s / 8.8 s | 0.1 s / 0.5 s | 15.2 s (14.0 s) | 337 ms, 125 of 248 | 3777 MB / 3592 MB |
| 15 | **FR9**: Going-Home `race-home` → Opening `service-entrance` (03:30) | backed into the bay, camera down to the school’s first picture → that picture; he gets out | match | 4.1 s | 6.7 s / 7.6 s | 0.1 s / 0.5 s | 21.7 s (20.4 s) | 6721 ms, 24 of 476 | 3954 MB / 3924 MB |
| 16 | **SA10**: Scorpio `scorpio` → Leo `leo-plaza` (23:45) | round 2: the camera turns from the bikes up to City Hall’s column and roofs → Leo opens on the same picture of the square, then comes round to him | match | 2.1 s | 6.5 s / 7.4 s | 0.1 s / 0.4 s | 8.3 s (7.2 s) | 123 ms, 8 of 297 | 2549 MB / 2576 MB |
| 17 | **SU2**: Aquarius `aquarius-after` → Rivalry `rivalry-terms` (16:00) | Ellery Cove, Odell’s key, join shot → Rivalry’s arrival shot | match | 2.7 s | 6.5 s / 7.4 s | 0.1 s / 0.4 s | 8.0 s (6.8 s) | 161 ms, 10 of 349 | 3561 MB / 3807 MB |
| 18 | **FR1**: Opening `courtyard` → Keep-Up `keep-up` (23:00) | crane over the car park wall to the clock tower → the same tower view, down to the Porsche at the Lodge Gate | match | 2.5 s | 5.6 s / 6.5 s | 0.1 s / 0.5 s | 9.9 s (8.7 s) | 175 ms, 6 of 448 | 3076 MB / 3114 MB |
| 19 | **SA5**: Sagittarius `sagittarius-after` → Opening `bt-card` (18:30) | round 2: Eli at his mark by the bay, the yard camera → the Opening’s yard camera at the same distance (only the light differs: blue shade at 5:16, gold at 5:20) | match | 3.7 s | 5.6 s / 6.5 s | 0.1 s / 0.6 s | 33.6 s (32.5 s) | 11749 ms, 106 of 309 | 4508 MB / 5258 MB |
| 20 | **SA12**: Virgo `virgo-gates` → Opening `sat-home` (02:06) | back to the Porsche in its bay → the yard holds that picture, then comes round behind him | match | 3.8 s | 5.5 s / 6.4 s | 0.1 s / 0.5 s | 12.5 s (11.4 s) | 572 ms, 41 of 277 | 4556 MB / 4506 MB |
| 21 | **SA7**: Libra `libra-door` → Beaumont `libra` (20:00) | in at the Beaumonts’ front door, camera arcs to the house’s first picture → that picture | match | 1.5 s | 5.2 s / 6.1 s | 0.1 s / 0.4 s | 9.5 s (8.4 s) | 455 ms, 17 of 284 | 2368 MB / 2302 MB |
| 22 | **FR4**: Aries `aries` → Altair-to-Siberia `cruise` (00:40) | finish camera at the Long Pier → the cruise holds that framing 1.1 s, then swings to the chase camera | match | 2.8 s | 4.6 s / 5.5 s | 0.1 s / 0.5 s | 11.9 s (10.7 s) | 176 ms, 4 of 575 | 3087 MB / 3004 MB |
| 23 | **SA1**: Opening `sat-quad` → The-Regents `regents` (11:00) | crane to the clock tower → the tower view, cars pull out through the Lodge Gate | match | 2.5 s | 4.0 s / 4.9 s | 0.1 s / 0.4 s | 8.5 s (7.5 s) | 228 ms, 9 of 326 | 2990 MB / 3001 MB |
| 24 | **SA9**: Libra `libra-race` → Scorpio `scorpio-orpheus` (22:25) | both cars at Orpheus’s kerb, he stands at his mark → Scorpio’s arrival shot at that kerb | match | 1.2 s | 4.0 s / 4.9 s | 0.1 s / 0.4 s | 4.9 s (3.8 s) | 159 ms, 5 of 169 | 2646 MB / 3041 MB |
| 25 | **SA2**: The-Regents `crab-pot` → Cancer `coast-road` (12:10) | the camera out over the water → the same sea view, cars rolling | match | 4.6 s | 3.8 s / 4.7 s | 0.2 s / 0.7 s | 13.0 s (11.8 s) | 171 ms, 25 of 478 | 4319 MB / 4155 MB |
| 26 | **FR6**: Siberia `siberia` → Gemini `gemini` (02:00) | round 2: the roller door goes up, the camera goes out through the curtain to the foot of the ramp, looking up → Gemini opens there; the bike comes through past the camera, up to the street | match | 0.8 s | 2.4 s / 3.4 s | 0.1 s / 0.5 s | 4.1 s (3.0 s) | 252 ms, 19 of 54 | 1837 MB / 2036 MB |
| 27 | **FR8**: Siberia `going-home` → Going-Home `race-home` (03:16) | round 2: Eli on the landing at the shut street door, over his shoulder, the doorman at the left → Going Home opens on the same landing (built to Siberia’s metres); the door opens, he walks to the Porsche | match | 1.9 s | 2.0 s / 2.9 s | 0.1 s / 0.5 s | 7.4 s (6.1 s) | 196 ms, 15 of 138 | 2767 MB / 2540 MB |
| 28 | **FR7**: Gemini `gemini` → Siberia `going-home` (03:15) | round 2: after the flag he rides down the ramp and through the curtain; the camera ends on the ramp looking down at it → Siberia opens on that picture and goes on through the curtain to the bikes | match | 1.1 s | 1.7 s / 2.6 s | 0.1 s / 0.4 s | 6.0 s (4.8 s) | 155 ms, 13 of 188 | 1887 MB / 1698 MB |
| 29 | **FR5**: Altair-to-Siberia `cruise` → Siberia `siberia` (01:00) | over his shoulder just inside Siberia’s door (or at the bike curtain) → Siberia’s door check from that camera | match | 1.6 s | 1.6 s / 2.5 s | 0.1 s / 0.4 s | 6.9 s (5.7 s) | 177 ms, 6 of 250 | 2408 MB / 2528 MB |

**WebKit, hand-off to the next scene fully shown: before median 5.9 s (max 11.0 s), now median 0.44 s (max 0.78 s), 29 joins measured.** The before figures are from one run each, rerun where it hung. In the first batch run, FR8 and SA11 hung for 30 s, but neither did it again on a rerun. The Mac was shared with other agents throughout.

**What opening ahead costs the played scene.** The comparison is in WebKit, over the same window of the same step with nothing opened ahead (`wk-baseline-frames.txt`); the "now" column is from the table.

| join | worst frame, nothing opened ahead | worst frame, next page loading under it | frames over 50 ms |
|---|---|---|---|
| FR1 (Opening, quad) | 91 ms | 175 ms | 34 of 277 → 6 of 448 |
| FR4 (Aries race) | 153 ms | 176 ms | 12 of 563 → 4 of 575 |
| FR9 (Going Home race) | 95 ms | 621 ms (rerun; 6.7 s in the batch, see below) | 3 of 444 → 16 of 375 |

The page now waits for a cutscene, a race's fly-by or a conversation before it opens the next page, and opens it after 15 s regardless (`AHEAD_MAX`).

Across the 29 joins, the worst single frame was usually 120 to 350 ms. That is a hitch, mostly hidden under a cutscene or conversation.

In the batch, FR9 had one 6.7 s frame and SA5 one 11.7 s frame. Other agents had the machine at a load average of 15 then. Run alone, those were 621 ms and 523 ms.

The before figures are from one run each. FR8, SA11 and SA12 were rerun because they hung in the first batch, and neither hung again. The Mac was shared with other agents throughout.

## Round 2: the hitch while the next page loads

The page opened ahead runs in its own WebContent process; WebKit gave each view its own process in every run. So its build doesn't run on the played page's thread, and requestIdleCallback or a frame budget inside it can't see the played page's frames. What it shares with the played page is the machine's cores and WebKit's one graphics (GPU) process. Three levers were tried, all measured in the scratch WebKit bundle (`docs/polish/tools/transitions/hitch.sh`, results in `hitch.txt` and `hitch-fr9.txt`):

1. **Kept.** It draws at most 8 frames a second until it parks (`systems/preload13.js` `P.fps`). It used to draw every frame from its first loading picture on.
2. **Kept.** It parks as soon as its picture is lit (`systems/sign13.js` `J.frame`). That takes about 0.1–0.5 s after `window.ready`, where it used to take up to 2 s of drawing.
3. **Off by default** (`T13_PREBG=bg` turns it on). This puts its process in the Darwin background band while it builds, capped at 15 s and lifted when it's shown.
   - It helped light pages: Aries → the drive had 3–9 long frames at 55–56 fps, against 5–13 at 47–49 fps before.
   - It didn't help heavy ones: Going Home → the Opening's worst frame was 690–880 ms.
   - On a busy machine it slowed the build to over a minute, hence the 15 s cap.
   - Niceness can't be used: the app may raise it but not lower it again, so the page would stay slow once shown.

Played-page frames while the next page loads, WebKit. "Before" is every frame drawn and the 2 s park; "now" is the cap and the early park. 2–3 runs each. Other agents had the machine at a load average of 4–20 throughout, so treat these as indicative:

| join (played page → page opened ahead) | before: frames over 50 ms, worst | now: frames over 50 ms, worst |
|---|---|---|
| FR4 Aries → Altair-to-Siberia | 10, 18, 19 (worst 136–253 ms) | 3–6 (worst 115–132 ms; one run 305) |
| FR1 Opening → Keep Up | 13, 5 (152–166 ms) | 3, 9 (178–185 ms) |
| FR9 Going Home → Opening | 21, 40 (648–659 ms) | 17, 18, 6 (555–635 ms) |

**Result:** about half as many slow frames on the played page, and its frame rate is nearer its own (52–57 fps against 41–49). But the worst single frame isn't under 50 ms:
- 115–200 ms is typical;
- about 0.55–0.9 s when the Opening (56 MB) is the page being opened.

Those single long frames come in the opened page's build, between its first frame and `window.ready`, while it uploads its textures and compiles its shaders in WebKit's shared GPU process. Only that page's own build code could spread them: uploading a few textures a frame, or compiling shaders with KHR_parallel_shader_compile. That's page-by-page work, not join code. The Opening is the one to start with: it's the next page in FR9, SA5, SA12 and SU8.

Opening ahead still waits for a quiet moment (a cutscene, a race's fly-by or a conversation; at most 15 s), so most of what is left falls where the player is watching rather than steering.

### Round 3 (hitch agent, 24 Dec): the Opening builds gently when opened ahead

What held the played page, measured with a probe of the hidden page's WebGL calls and its build phases (`docs/polish/tools/hitch/`):
- **Shader compiles.** Each big shader (40 k characters) took 80–250 ms in the shared graphics process, and the played frame waited the same time. Fix in `systems/preload13.js`, for every page opened ahead: KHR_parallel_shader_compile (WebKit has it), and the page waits for each compile by polling COMPLETION_STATUS_KHR.
- **The quad's lamp bake** (`courtyard/courtyard.js` bakeLamps: 80 strips of heavy GPU work, ~0.7 s, queued at once). Opened ahead, it draws one strip at a time, each after the last has finished (`S13PRE.idle`).
- **The props texture-array layers** (`props/props13.js`). Opened ahead, each layer goes up only after the last is in.
- **warm()/measure()** (`opening/shell.js` warmSoft/measureSoft): the same draws, one at a time with a fence wait between them.

All of it runs only while the page is opened ahead (`S13PRE.on && !woken && soft`). Normal loads run the same code as before. `localStorage s13.presoft=0` turns it off for A/B tests. The build takes about 1–2 s longer (Chrome 4.0 s against 3.1 s).

Played-page frames over 50 ms while the Opening builds ahead (soft on against off, same pack):

| join | headless Chrome (two tabs, one GPU process) | WebKit (scratch bundle) |
|---|---|---|
| FR9 Going Home → Opening | 0 (worst 0) against 3 (215 ms) | quiet machine: 3, worst 169 ms, against 6, worst 560–578 ms. Load 10–17: 17–53, worst 392–463 ms, against 21–55, worst 490–800 ms |
| SA5 Sagittarius → Opening | 0 against 3 (261 ms) | not run (the user was playing) |
| SA12 Virgo → Opening | 0 against 3 (264 ms) | not run |
| SU8 Pisces → Opening | 0 against 2 (301 ms) | not run |

The preloaded first picture is pixel-identical with soft on and off for all four joins.

What's left in WebKit (quiet run): one 100–170 ms frame while the hall's canvas textures and props layers go up. A single texImage2D of a drawn canvas, with its mipmaps, can't be split. The other story pages get the shader part as soon as they're repacked with this preload13.js. Their own bakes and uploads aren't paced yet.

## Waits the user named

- **Waiting to get into the club (FR5, the Siberia walk-in; front door or bike door):** before 2.5 s on Siberia's door picture, now 0.4 s. The two pictures were already built to match (walkin.js / siberia.js doorTalk).
- **The Altair arrival (FR2, Keep Up's kerb → Altair One):** before 4.3 s held, now 0.4 s. Altair One no longer puts black and its card on black under the held picture while it loads (night.js); the "Altair" card still comes with the live picture.
- **Leaving the car:** every kerb, park and get-out join is now about 0.4 s, down from:
  - FR2: 4.3 s;
  - FR9 (the school bay): 7.6 s;
  - SA5 (back from the vineyard): 6.5 s;
  - SA9 (Orpheus's kerb): 4.9 s;
  - SA10 (the plaza): 7.4 s;
  - SU4 (Elysium's kerb): 4.2 s.
- **Leaving Siberia at 3:15 (FR8 → Going Home):**
  - before: 2.9 to 3.3 s on the held picture (and one 30 s hang in a batch run, which didn't come back);
  - now: 0.4 s;
  - the pictures still jump (see below).

## Round 2 (24 Dec evening): the seven joins that jumped, now matched

No join cuts between different pictures any more: every pair below opens B on A's last picture, or makes the move itself the join. No road, place, time or line changed.

| join | now | how | verdict | what still differs |
|---|---|---|---|---|
| FR8 Siberia 3:15 → Going Home | A ends with Eli on the landing at the shut street door, over his shoulder; Going Home opens on the same landing (built behind its door to Siberia's metres), the door opens onto the real street, he walks over Kessler Street to the Porsche, gets in, Theo rides up out of the bike door, the camera rises into the kit's fly-by | `routes/going-home/walkout.js` (new), its landmarks.js (the landing), world.js, files.txt; `siberia/siberia.js` (the ending) | match | his jacket is navy on Going Home's model and black on Siberia's; wall panels a little different; for about half a second the open door leaf shows bright blue. Going Home +2.56 MB (Eli on foot, the doorman); the walk is 17.6 s, skippable |
| FR7 Gemini → Siberia | after the flag he rides back, down the bike ramp and through the strip curtain; Gemini's camera ends on the ramp looking down at the curtain; Siberia opens on that picture and goes on through the curtain to the bikes | `routes/gemini/bikedoor.js` (new), Gemini landmarks.js (the bay to Siberia's measurements; a hole in the ground tile over it), world.js hook; `siberia/siberia.js`, sidedoor.js | match | Gemini's curtain is a flat glow, Siberia's shows the club through it; each page's chapter card comes over its first live picture |
| FR6 Siberia → Gemini | at Marcus's bike the roller door goes up and the camera goes out through the curtain to the foot of the ramp; Gemini opens there and the bike comes through past the camera, up to the street and round onto the grid | same files | match | Gemini's bay walls a shade lighter; the letterbox comes in over 2 s; the helmet clips a frame corner as it passes |
| SA10 Scorpio → Leo | over the line the camera turns from the bikes up to City Hall's column and roofs; Leo opens on the same picture, then comes round to him | `routes/shared/squarecam.js` (new), Scorpio and Leo story.js and files.txt | match | looking up keeps out what changes in that hour (people, the parked bikes) |
| SU4 Capricorn → Elysium | the last straight is close behind the Porsche, the city ahead; Elysium opens on the same framing of the Porsche at the kerb, then he gets out | Capricorn story.js, `elysium/story.js` | near | the car is moving in A and stopped in B; behind it the mountain road becomes Elysium's street |
| SA3 Cancer → Taurus | Taurus opens on Cancer's last high crane, mirrored for its road, and comes down to the chase camera | Cancer and Taurus story.js | partial | the road's curve and the cars line up; the sea on one side becomes a hillside |
| SU1 car park → Aquarius | Aquarius opens with the car at the same place and size in the frame, the road running the same way | Aquarius story.js | partial | redwood lane, then the shore road |
| SA5 Sagittarius → the Opening, sat-dusk (activities' question) | starts at the bay (the forecourt would hand over before the drive and leave the Porsche out for Black Tie); the Opening's yard camera now opens at Sagittarius's last camera distance, so Eli and the eye are the same on both | `opening/blacktie.js` begin(), Sagittarius story.js (no bars on its last frame) | match | the light: Sagittarius's car park is cool blue in the redwoods' shade at 5:16, the Opening's yard warm gold at 5:20 (each page's own lighting) |

Pictures: `docs/polish/shots/transitions/<ID>-match-before-now.jpg` (A's last frame, B's first, before and now), and `FR8-walk.jpg` (the walk from the door to the fly-by).

Still a cut of camera (same place): FR2, FR3, SU7 (in the car → the grid crane), SA8 (a reverse angle on the Beaumonts' door), SA4 and SA11 (same place, a time skip).

## In-page fades, black and dissolves (none of them is a join)

| where | what | length | kept? |
|---|---|---|---|
| sign13.js `leave()` | fade when steps are skipped ("Not built yet"), on `goto`, or with no `from` | 650 ms | not in the played run |
| sign13.js last line | instant black at load whenever the address has m= | – | **changed**: not on a page reached by a join (the black could show through as the held picture let go) |
| opening/main.js, altair-one/night.js | black and a card on black while the place loads | until ready | **changed**: not when arriving by a join; the card still plays over the live picture |
| road pages (road-story.js, keep-up and the route story.js files) | card on black during load | until ready | already skipped when arriving |
| sign13.js `J.cross` (opening/sneak.js, return.js) | caught by Briggs or Caldwell: dissolve back to the checkpoint | 900 ms | kept (gameplay retry) |
| racekit recovery | dip to black to put the car back | 0.9 s | kept (gameplay) |
| racekit skip veil | black while a skipped scene runs ahead | 0.14 s in, 0.4 s out | kept (the player asked to skip). **Fixed:** on Pisces it was stuck on from the start (below) |
| ui.js `PARK.fade` | race end fade | – | only standalone, not in the run |
| day ends (`closing()`) | black, texts, end card | – | kept (the day's end) |
| opening/main.js "the evening goes by" | 7.2 s time-lapse on his bed | – | kept (designed) |
| crane-covered teleports (cancer, taurus, sagittarius, aquarius, capricorn `toRace`; monday.js approach) | camera rises while cars are moved | – | kept (no black) |

## Fixed along the way

- **Pisces (The Long Way Home) was black for a real player.**
  - Cause: racekit/main.js's skip veil `veil(on)` shared its name with the fog builder `veil(s,x,w,h,k)` from going-home/landmarks.js, which Pisces calls during its build. The kit's function won, so the build made the skip veil and set it to opacity 1.
  - Fix: renamed to `warpVeil`, and `warpStop` now takes the veil down first.
  - Pisces repacked; reaches window.ready with the road visible; the skip still covers and uncovers.
- **Black under the held picture.**
  - Every page reached by a join went black at load (sign13.js), and the Opening and Altair One also showed a card on black. Both were under the held picture.
  - The held picture lets go when the scene's canvas is lit, so the black could show through for a moment.
  - Removed for pages reached by a join.

- **Siberia at 3:15 (qa-friday): Theo, Aria and Gemma stood inside Eli and each other.**
  - Cause: each follower aimed at `trail[0]`, which is Eli's own spot, until he had walked past its gap.
  - Fix (siberia/siberia.js `trailer(gap, home)`): each now waits on the spot it stood on when the walk-talk began. The closest pair is now 0.50 m apart (Eli and Theo, side by side).
  - `outDoor()` also no longer needs `sim` to finish. The walk to the mark ends on arrival, after a 5.5 s cap, or if anything replaced it, so the 3:15 exit can't stall.
  - Checked with `docs/polish/tools/transitions/qa/stack.mjs`.
- **routes/going-home/walkout.js threw "mist is not defined"** when loaded without the drawing kit. Its kit wraps are now guarded (`WO_KIT`). road-story.test.cjs also leaves the file out (mischief's fix).

## Needs a call

- **The browser build:** a seamless browser join needs the game to run inside a frame shell, with PLAY.html keeping two hidden/visible iframes. Same-origin when served by the local server; under file:// Safari may keep the save apart. Not built; it would change how every page is opened.
- **Opening ahead still costs a few frames in the played scene.** The worst single frame is usually 115–200 ms, and 0.55–0.9 s when the Opening is the page being opened. It waits for a cutscene or conversation to hide it, but a stealth or driving stretch with no talk within 15 s will show it. `preload: false` on a step turns it off for that step. Getting the worst frame under 50 ms needs the heavy pages' own builds (textures, shaders) spread over frames, starting with the Opening.
- **The SA5 light:** the bay at 5:16 on Sagittarius is cool blue shade and the Opening's yard at 5:20 is warm gold. It's the same picture otherwise; matching it is the lighting owners' call (visual-sat-sun / w3-valley / activities' yard light).

## Pictures

`docs/polish/shots/transitions/` has:

- `sheet.jpg`: all four together.
- `FR5-before-now.jpg`, `FR2-before-now.jpg`, `FR8-before-now.jpg`, `SU4-before-now.jpg`: for each join, A's last picture, 1 s after the hand-off, and B fully shown, before (top row) and now (bottom row).
- `pisces-veil-fixed.jpg`.

These are WebKit recordings with A's step ended by hand, and recording slows both rows. The clean waits are in the table above.

| join | recorded: before → now (s, to B fully shown) | clean run: before → now |
|---|---|---|
| FR5 into Siberia | 3.0 → 0.4 | 2.5 → 0.38 |
| FR2 Altair arrival | 4.0 → 0.5 | 4.3 → 0.52 |
| FR8 leaving Siberia 3:15 | 4.2 → 0.9 | 2.9 → 0.48 |
| SU4 out of the car at Elysium | 3.2 → 0.9 | 4.2 → 0.46 |

## Tools

All in `docs/polish/tools/transitions/`:

- `joins.cjs`: the join list from the mission data.
- `wkall.sh` and `wkjoin.sh`: WebKit join timing, before (old binary) and now.
- `chall.mjs`: Chrome join timing.
- `readyall.mjs`: every page reaches ready.
- `pretest.mjs`: a parked page in Chrome: storage, time, wake and merge.
- `veil*.mjs`: the Pisces veil.
- `table.py`: the table above.
- `sheet.py`, `leadsheet.py`, `recs.sh`: before/now sheets.
- `wk-baseline-frames.txt`: the played scene's frames with nothing opened ahead.
- `hitch.sh` (and `hitch.txt`, `hitch-fr9.txt`): the played page's frames while the next page loads, against the hidden page's start, first frame, ready and park.
- `match/` (cap.mjs, fr.sh, ends.sh), `SU4/`, `SA10/`, `FR8/`: round 2's last/first picture captures.
- `qa/stack.mjs`: the 3:15 followers' spacing.
