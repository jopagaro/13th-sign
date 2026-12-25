# Fix wave: who owns which files

All fix agents work in the same checkout (`wt-master`; the disk is too full for more worktrees). To stay out of each other's way:

1. **Edit only files you own.** If you need a change in someone else's file, make the smallest possible edit with the Edit tool (never rewrite a whole file you don't own), Read it again first, and log it in `docs/polish/CROSS-EDITS.md` (one line: who, file, what, why).
2. **Use Edit, not Write, on any existing game file** (another agent may have edited it a minute ago).
3. **Rebuilding a page is fine at any time** (`python3 -B ../../racekit/pack.py` from the road's folder; `python3 -B opening/build.py`, etc.); the lead rebuilds everything at the end. Don't edit built `*.html` by hand.
4. **Do not git commit, stash, reset, checkout or push.** The lead commits.
5. Run the page's own tests where they exist (`node systems/test.mjs`, `node routes/road-story.test.cjs --drive`, pilots), and check with screenshots (always through `bash docs/polish/tools/slot.sh`). Keep a before/after pair for every visible change in `docs/polish/shots/<your-area>/after/`.
6. Mind the Mac app: no scene above ~6 GB, keep page sizes near what they are, `WEBGL_provoking_vertex` for `flat` shaders.
7. Write what you did to `docs/polish/done-<area>.md`: each change, files, before/after shots, what's left.

## Map decisions (from the lead, pending the user's say)

- Use `docs/polish/map/world-proposed.png` and `docs/polish/WORLD-ATLAS.md` §3–4 as the world.
- The city hill where Beaumont Street now goes keeps the name **Harbour Heights**; the north end of Ascension Bridge (Keep Up's old "Harbour Heights" label, Leo's roundabout) is renamed **Ascension Head**.
- **Naomi's garage** stays on the school side of the bay near Ellery Cove, re-dressed as a working motorcycle shop in an old **boatyard** ("the Boatyards"); the drive in (Front Gates → bay road → Cove → shore road → Boatyards) is played, not skipped.

## Owners

| Area | Owner | Files |
|---|---|---|
| Libra + Beaumont move | fix-libra | `routes/libra/**`, `beaumont/**`, `beaumont-street/**`, new `routes/shared/heights.js` (the Heights district, to be added to Keep Up's and Leo's `files.txt` so it exists on every page that shows that part of the city); label renames to Ascension Head in `routes/keep-up/route.js`, `routes/leo/world.js`, `routes/leo/places.js` |
| Naomi's garage, Aquarius | fix-aquarius | `routes/aquarius/**`; garage lines in `writing/sunday/*` |
| Cars and bikes | fix-cars | `cars/**`, car/bike meshes in `game/media/`, car + bike shading in `racekit/engine.js` (car material code only), `racekit/bike.js`, `racekit/rider.js`; one-line hooks in road `world.js` files to draw cars into the wet mirror (log them) |
| Rendering, pop-in | fix-render (later) | `racekit/post.js`, `racekit/main.js`, `racekit/world.js`, non-car parts of `racekit/engine.js`, culling/LOD constants in pages (log cross-edits) |
| Shared trees | fix-trees (later) | new `routes/shared/trees.js`; swapping tree calls in road pages (log cross-edits) |
| School and its surroundings | fix-school (later) | `opening/**` except `opening/shell.js`, `courtyard/**`, `classroom/**`, `dorm/**`, `room/**`, `routes/keep-up/academy.js` |
| Saturday day roads | fix-satday (later) | `routes/regents/**`, `routes/cancer/**`, `routes/taurus/**`, `routes/sagittarius/**` |
| Sunday roads and places | fix-sunday (later) | `routes/rivalry/**`, `routes/capricorn/**`, `observatory/**`, `elysium/**`, `routes/pisces/**` |
| Friday + Saturday-night roads, clubs | fix-night (later) | `routes/keep-up/**` (not academy.js), `routes/aries/**`, `routes/altair-to-siberia/**`, `routes/gemini/**`, `routes/going-home/**`, `routes/scorpio/**`, `routes/leo/**`, `routes/virgo/**`, `altair*/**`, `siberia/**` |
| Clipping (shared walking/collision) | fix-clipping (later) | `onfoot/**`, `entercar/**`, `stealth/**`, `opening/shell.js`, `castkit/**` walking code |
| Dialogue props | fix-props (later) | new shared hold-and-pass module, prop models in `props/**`; wiring in pages as cross-edits |

## Wave 3 (23 Dec, afternoon): elevate the world, fit the city

The user's words: "siberia and aries should be made to fit the map and also make it make sense. the problem i have right now with the bridge is the orientation of things in the city being shown across the water etc to make long distance rendering better. the cars look much better, can we elevate the rest of the world and exterior of the roads to that level. the down the mountain and city races are very strong, can we elevate the other races and areas to that high high high level, like the vineyard and observatory etc. we need the world to look much much better and be more cohesive, and make sure the roads actually link up and work and are visually correct."

**The bar** is Keep Up (down the mountain, over the bridge, downtown) and the night city races (Scorpio, Leo, Libra). Study how they get their look (materials, lighting and post, density and detail near the road, set pieces, how the far view is layered) before changing anything, and bring your pages up to it in the daylight or night their scene has.

**The map** is `docs/polish/map/world-proposed-v2b.png` (the city where the game builds it) and `WORLD-ATLAS.md` §0, rendered in 3D by `map3d/` (whose `map3d/tools/frames.py` and `map3d/data/` put every page in one campus frame). Don't move a place the map shows. Re-routing Aries and the drive to Siberia onto the map is approved by the user.

**Not yours** (other people are in them): `opening/**` and the school (fix-school-2, until it reports), and the separate movement session's work. That session is editing people, NPC walks and car motion on Libra, Rivalry, Capricorn, Pisces, Scorpio, Aries, Gemini, Elysium and Observatory: keep everything tagged `motion-`, use Edit on those files, and log in `docs/motion/CROSS-EDITS.md` too when you touch its files.

| Area | Owner | Files |
|---|---|---|
| One far world, seen right from everywhere | w3-farworld | new `routes/shared/farworld.js` (+ its data, generated from `map3d/`), the horizon/backdrop code in every road page (cross-edit those lines only, log them) |
| Aries and the drive to Siberia onto the map | w3-city | `routes/aries/**`, `routes/altair-to-siberia/**` |
| Vineyard and valley: Taurus, Sagittarius | w3-valley | `routes/taurus/**`, `routes/sagittarius/**`, `routes/shared/day.js` (others cross-edit it) |
| The vineyard, second pass (Taurus) | w4-vineyard | `routes/taurus/**` except buildings.js and props.js (landscape: hills, oaks, mountain, vines, road and drive, air and light; plus files.txt, packing, load time) (taken over from w3-valley, who keeps Sagittarius), new `routes/shared/hills.js` (the interior's gold hills, woodland, chaparral and rock: shared with Capricorn / the observatory) |
| Taurus estate buildings | vineyard-buildings | `routes/taurus/buildings.js` (house, entrance, farmstead; the winery/barns in places.js to be lifted over). Taurus page, files.txt, packing: w4-vineyard |
| Taurus table, party and props | vineyard-table | `routes/taurus/props.js` (the table, lights, cake, start-line props; Hank's tractor and yard props to be lifted over). Taurus page, files.txt, packing: w4-vineyard |
| Coast: Regents, Cancer, Rivalry, Aquarius | w3-coast | `routes/regents/**`, `routes/cancer/**`, `routes/rivalry/**`, `routes/aquarius/**`, `routes/shared/trees.js` (others cross-edit it) |
| Mountain and observatory: Capricorn, Pisces, the Observatory, Elysium | w3-mountain | `routes/capricorn/**`, `routes/pisces/**`, `observatory/**`, `elysium/**` |
| Roads link up: every hand-over and junction | w3-links | `docs/polish/links/**`; small edits at road ends and junctions (first and last ~400 m) in any road page, logged; `routes/shared/gates.js` |

Keep Up, Scorpio, Leo, Libra, Gemini, Going Home and Virgo are the reference: edit them only for horizon (w3-farworld) or link (w3-links) fixes. After any edit to `keep-up/*` or `routes/shared/*`, run `routes/going-home/kroad-src/gen.py`, then repack Going Home, Virgo and Aries.

## Racing wave (23 Dec, alongside wave 3)

The user's words: "the 911 is fine i like it, its purplish but pretty. then make the cars even better like the other cars, esp in a race make them look really cool, and lets really work hard as well on the racing mechanics, making racing cooler: shifting a thing players can do, redlining work but you cant overheat etc, and racing animations and whatnot even cooler, to a high level racing game."

The 911's colour stays as it is. The bar: a top-tier racing game of the 2006 era (think the best street racers of that time), in this game's own look. Races must still be winnable and fair, the story beats must still play, the AI must still race, and `pilot.js` runs must still pass. Automatic stays the default, so the pilots keep driving as before. Respect the Mac limits.

| Area | Owner | Files |
|---|---|---|
| Rival cars at the 911's level, cool in a race | r-cars | `cars/**`, `racekit/carmat.js`, the car-material parts of `racekit/engine.js` |
| Drivetrain: manual shifting, redline, limiter, heat, launch | r-drive | `racekit/race.js` (car physics and gearbox), `racekit/bike.js` (its gearbox), input handling in `racekit/main.js`, the tach/gear/heat parts of `racekit/ui.js`, `racekit/sound.js` (engine and shift sounds) |
| Racing animations and presentation | r-feel | `racekit/fx.js`, `racekit/rider.js` (drivers and riders), race cameras, the starts and finishes, the rest of `racekit/ui.js` |

Wave-3 agents own the road pages; racing-wave agents edit them only through shared racekit hooks (log any page edit in CROSS-EDITS.md). Repack all race pages when racekit changes (the order: `routes/going-home/kroad-src/gen.py` first, then every `routes/*` page with `python3 -B ../../racekit/pack.py`, plus `racekit/The-13th-Sign-Ridge-Gate.html`).

## Weekend game wave (24 Dec 2026, from the lead): owners

The brief is in `/private/tmp/claude-501/s/722965113166/scratchpad/play-common.md`, and the spec in `docs/design/WEEKEND-PLAY.md`.

| Agent | Owns |
|---|---|
| play-design | `docs/design/**`, all new words: new `writing/play/**` and generated `systems/dialogue-play.js`; tone passes on the line text (strings only) in `systems/reactions-friday.js`, `choices-friday.js`, `favours.js` and `bets.js` |
| characters | `routes/shared/{walker,npcwalk,motion,elimotion,acting,npcbody}.js`, `castkit/**`, cast media (`game/media/cast/**`, `racekit/media/cast/**`), new `systems/moves13.js` (move and interaction animation API used by the other agents) |
| mischief | `stealth/**`, new `systems/fight13.js`, `systems/prank13.js`, `systems/steal13.js`, `systems/rep13.js`, and new content files for the girls' house sneak (location chosen with play-design) |
| activities | new `systems/play13.js` (free-time windows, time-of-day, activity registry), `systems/minigames/**` (classes, errands), new step/window entries in `systems/friday.js`, `saturday.js` and `sunday.js` (add, never reorder approved steps), and play hooks in `opening/**` (log them) |
| economy | new `systems/money13.js`, `systems/garage13.js`, the phone screens for the race menu, rematches, camera, map and stats (via `Sign13.phone.screens`), `PLAY.html` menu entries, and garage dressing hooks in `routes/aquarius/**` (log them) |
| racing | `racekit/race.js`, AI and opponent physics in `racekit/main.js`, `racekit/feel.js`, `racekit/check.cjs`, `racekit/media`-free tuning params (+ the tuning API economy calls), free-drive/rematch/time-trial modes in racekit |
| transitions | `systems/held.js`, `mac-demo/main.swift` (joins and preloading only), page-join code in every page's story/joins (log each), and a new `systems/preload13.js` |
| visual-places | on-foot places and far landscapes: `siberia/scene.js`, `altair*/` dressing, `elysium/` and `observatory/` dressing, docks dressing in `routes/gemini/**` and `routes/altair-to-siberia/landmarks.js`, plus the open visual notes |
| road-props (running) | race-road props and Taurus (`routes/taurus/**`, Aries and Going Home prop fixes) |
| pisces-build (running) | `routes/pisces/**`, `observatory/road/**` |

If two agents need the same file (e.g. `systems/sign13.js`, `opening/main.js`, a page's `build.py`), make small Edits only, re-read first, and log them.
