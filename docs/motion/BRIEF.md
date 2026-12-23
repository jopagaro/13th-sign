# Movement polish, 23 Dec 2026: shared brief for every agent

The user asked (their words, lightly cleaned):

> There is another session working on polishing the world and the appearance of many things. Use a bunch of agents to polish **animations, player movements, and the static and dynamic movement of cars and other things that aren't currently in a race**: the movements of the characters, their bodies and animations, the movement of the main character's car and the NPCs' cars, and everything revolving around the **movement of assets**, not background or world beautification.

So this round is about **motion**, not looks: how Eli and everyone else walk, turn, start, stop, sit, climb stairs, open doors, get in and out of cars, idle and talk; how crowds and story NPCs move; how parked cars sit and how cars arrive, park, pull away, roll and steer outside races (story drives, car parks, traffic, the walk/after phases of route pages, Theo's bike, Aria's car). **Not** racing physics during a race, and **not** scenery, lighting, trees, textures or buildings (the other session owns those).

## Read first

- `docs/polish/BRIEF.md` (the game, standing decisions, tools: headless Chrome, `slot.sh`, how pages are opened with `#alone&m=<day>&s=<step>`).
- `docs/polish/OWNERS.md` and `docs/polish/CROSS-EDITS.md` (the other session's file owners and every edit they made).
- `README.md`, `PLAY.html` (scenes in story order), the README of any page you touch.
- Shared character animation: `opening/people/motion/motion.js` (+ its README), `castkit/` (`forge.py`, `moves.py`, `cast.py`: the new cast, its own skeletons and clips), `opening/people/crowd/`, `onfoot/README.md` (the on-foot engine's moves: spots, doors, sit, pickup, stairs).

## Standing decisions that touch motion (do not undo)

- **One continuous world, no cuts**: no fades, no page-load cards; doors really open, stairs and grounds are walked, cars drive in and park.
- **The new cast keeps its own skeletons and its own clips** (22 per model). Old moves (doors, sneaking, Porsche entry) are carried onto their skeletons only where their clips lack something.
- **Men walk grounded and masculine**: feet under their own hips, little hip sway, movement in the shoulders, relaxed, no runway strut. Check gaits **from the front**.
- Aria's car is red everywhere. The approved 911 is burgundy.
- Mac app (WebKit) kills a scene above 8 GB; keep memory and page size sane. `flat` shaders need `WEBGL_provoking_vertex` FIRST.
- Never commit, stash, reset, checkout or push. The lead (this session's main agent) commits.

## Scope for now (user, 23 Dec)

The other session's **fix-clipping** agent is still editing `onfoot/**`, `entercar/**`, `stealth/**`, `opening/shell.js` and the `castkit` walking code. **Do not touch those files.** This wave fixes **car and bike movement outside races** and **NPC / crowd motion** only. Player on-foot movement, getting in and out of cars and stealth guards wait until fix-clipping is done.

**No locational changes (user, 23 Dec):** this run is movements and animations only. Do not move where places, buildings, props, parked cars or people are placed, and do not change routes, maps or layouts. Change *how* things move (animation, timing, easing, gait, blending, wheels, suspension, steering, pacing), not *where* they are. A fix that needs a thing moved goes in your report as a note for the user, not into the game.

### Who still owns what (from the polish-round lead, 23 Dec ~12:30)

Still live, **keep out** (at most a tiny logged cross-edit, and none at all in fix-clipping's files):
- fix-clipping: `onfoot/`, `entercar/`, `stealth/`, `opening/shell.js`, castkit walking code, **and follow-camera and car-block (collision box) edits across many pages**. Wait for `docs/polish/done-clipping.md`.
- fix-props: `props/hold.js`, `props/things.py` and their wiring in story files (including `opening/return.js`).
- fix-cars: `cars/`, car and bike shading in `racekit/engine.js`, `racekit/bike.js`, `racekit/rider.js`.
- fix-render: `racekit/post.js`, `main.js`, `game.html`, `world.js`, non-car parts of `racekit/engine.js`.
- fix-satday: `routes/regents`, `cancer`, `taurus`, `sagittarius`.
- fix-sunday: `routes/rivalry`, `capricorn`, `pisces`, `observatory/`, `elysium/`.
- fix-night (second pass): `routes/aries`, `gemini`, `scorpio`, `going-home` (kroad gen.py), `altair-one`.
- fix-trees: `routes/shared/trees.js`, oak placement in cancer, taurus, capricorn, rivalry, sagittarius, aquarius.
- fix-school-2: `opening/` (except shell.js; this includes `opening/people/motion/motion.js` and the crowd), `courtyard/`, `classroom/`, `dorm/`, `room/`, `docs/CAMPUS.md` (a big school build-out).
- fix-approaches: school gates and approaches across road pages, maybe `routes/shared/gates.js`.
- map3d: `map3d/`.

**Free for this round** (Edit only, tag `motion-`, log any edit of a file outside your own area): `routes/libra`, `beaumont/`, `beaumont-street/`, `routes/shared/heights*.js`, `routes/aquarius` (except oak placement), `routes/keep-up` (except `academy.js` and `pass.js`), `routes/leo`, `routes/virgo`, `altair/`, `altair-street/`, `siberia/`.

**Rebuild rule:** after any change to `routes/keep-up/*` or `routes/shared/*`, run `routes/going-home/kroad-src/gen.py`, then repack Going Home and Virgo.

### Update from the polish lead (23 Dec, after wave 1)

- **fix-clipping is finished** (`docs/polish/done-clipping.md`): player on-foot movement is open to us. Read done-clipping.md first.
- **Getting into cars:** the lead's **cars-models** agent is still fixing door openings and get-in/get-out at Capricorn (gull-wings), Libra's Maserati, Aquarius and Taurus. Read `done-clipping.md`, `done-cars-models.md` and the cars-models rows in `docs/polish/CROSS-EDITS.md` first. **Door geometry and door timing belong to cars-models**; we only do the body animation around them, and only after the lead says cars-models is finished.
- **cars-models is finished** (`docs/polish/done-cars-models.md`): getting in and out of cars is open to us. Keep its door geometry and door timing (Libra's door uses `routes/shared/doorclip.js`; kit cars have LODs switching at 38 m with a dither cross-fade by 50 m).
- **Libra is free again** (fix-libra finished; read `docs/polish/done-libra.md` first). The 10 PM race is new: from No. 13 down Lantern Street, splitting at Lantern Foot into a Little Italy / Piazza / San Lorenzo hill way and a waterfront harbor way. New shared pieces: `routes/shared/ways-line.js`, `quarters.js` (also in Keep Up and Leo). The Piazza has 35 cast walkers and diners in Libra's `route.js` / `world.js` `folkInView`, plus parked Vespas (`cars/media/vespa.*`). Our CARPATH kerb pull-out and `routes/shared/doorclip.js` were kept.
- **motion.js:** `opening/people/motion/motion.js` may be edited (by fix-player-engines), and `castkit/moves.py` re-run (by fix-carentry). Log it in CROSS-EDITS.md. **Never rebuild the Opening page**: the school agents are rebuilding it, and the lead rebuilds it at the end. Rebuild the other pages that pack motion.js.
- **Rebuild rule now:** after touching `routes/keep-up/*` or `routes/shared/*`: `gen.py`, then repack Going Home, Virgo **and Aries**.
- Still live: fix-satday (Saturday routes), fix-approaches (school gates on several race pages), the school agents (`opening/`), cars-models, cars-fx (`racekit/fx.js` and race pages), fix-libra.

## Working alongside the other session

All work happens in the same checkout, `wt-master` (disk is 95 % full: no new worktrees). Their fix agents may still be editing files.

1. **Edit only files your brief assigns you.** For a small change in anyone else's file: Read it again right before, use Edit (never Write) with the smallest change, and log one line in `docs/motion/CROSS-EDITS.md` (who, file, what, why).
2. Mark every code change with a short comment containing `motion-` and your area (e.g. `// motion-player: ...`) so it can be found and isn't reverted by mistake.
3. Rebuilding a page is fine (`python3 -B opening/build.py`, `python3 -B ../../racekit/pack.py` from a route folder, each page's `build.py`). Don't edit built `*.html` by hand.
4. Run tests where they exist (`node systems/test.mjs`, `node stealth/test.mjs`, route pilots) after changes.

## Browser runs

- **Always** through the shared limiter: `bash docs/polish/tools/slot.sh node your-script.mjs ...` (max 3 headless pages machine-wide, shared with the other session). One page at a time per agent, 1280x720 or smaller, kill the browser when done, delete any profile folders you create.
- Motion must be judged **moving**: take frame sequences (e.g. 12-30 frames at 1/30 s steps through the page's test hooks or by stepping time), and lay them out as contact sheets, or make short mp4s with ffmpeg. Look at them with the Read tool. Front, side and three-quarter views for gaits.
- Screenshots and films go in `docs/motion/shots/<area>/` (git-ignored like docs/polish/shots; keep them small). Scratch scripts go in `docs/motion/tools/<area>/` or the scratchpad, never inside game folders. Reuse the other session's working drivers in `docs/polish/tools/*/` (e.g. `onfoot/shoot.mjs`, `inject.js`, `clipping/`) rather than starting from scratch.

## What a good result looks like

- No foot sliding: feet planted while in contact, stride matched to ground speed, at every speed including the walk-run blend and on stairs/slopes.
- Starts, stops and turns read as weight shifts, not instant snaps; turning on the spot steps, not pivots on a pin; no popping between clips (blend, matching phase).
- Idles breathe and vary; people in conversation look at each other and gesture; seated people sit on the seat.
- NPCs walk paths that make sense, at varied speeds, turn smoothly, don't walk through each other or the player, and don't stand in T/A-poses or freeze mid-stride.
- Parked cars sit on their tyres with weight (no floating, no sinking, wheels straight or plausibly turned), rock slightly on a door slam; cars driven in story beats accelerate, brake, steer and roll their bodies believably, wheels spin at the right rate and turn with the steering, and they stop where they park; no cars sliding sideways, no instant stops, no teleports.
- Getting in and out of cars lines the hand up with the handle, the door opens before he passes, and he sits in the seat.
