# The 13th Sign — project ledger

A running record of what this project is, what was asked for, what was built, what the owner said about it, and what was decided. Newest entries are at the end of each log. Last updated 18 December 2026.

## 1. What this is, and where this record comes from

**The 13th Sign** (first working title **Last Ferry**) is a third-person racing and romance game set in an unnamed Northern California bay city in November 2006, drawn to look like a late-PS2-era console game. The player drives an inherited burgundy 1986 Porsche 911 out of a brick boarding-school-style "Academy" in the redwoods and races named rivals down to the bay. Between races there is walking, talking, dating and a soundtrack the owner picks per rival.

The project was started on 17–18 December 2026 with a different AI agent (ChatGPT / Codex) and continued on 18 December 2026 with Claude Code.

**Important note on sources.** The literal chat transcript from the first agent is **not saved on this machine or in this repository**. Everything in this ledger about 17 December and the morning of 18 December is reconstructed from what that agent left behind:

- the documents in `docs/origins/`,
- the two git commits in this repository,
- the agent's work folder at `~/Documents/Codex/2026-12-17/new-chat/` (scripts, logs, renders, generated images, deliverables), using file modification times to order events.

Anything worked out from file names or timestamps rather than from a written document is marked **(inferred)**. Quotation marks are used only for text that appears in a document or that the owner wrote; everything else is paraphrase.

If you want the word-for-word record, export the original ChatGPT/Codex conversation and save it into `docs/origins/` (for example `docs/origins/chat-2026-12-17.md`). This ledger can then be checked against it.

The Claude Code session of 18 December is recorded from that session directly.

## 2. Timeline

All times are local (US Eastern), from file timestamps unless a document says otherwise.

### Thursday 17 December 2026 — first agent

| Time | What happened |
| --- | --- |
| 16:30 | Four reference stills supplied by the owner are saved as `refs/01-pair`, `02-cabin`, `03-reverse`, `04-lounge` (see section 3). |
| 16:37–16:38 | **The brief.** `Last-Ferry.md` (10 sections, about 300 lines), an HTML version, three CSV sheets and `Last-Ferry-Handoff.zip` are written. This is the art direction and implementation brief now kept at `docs/origins/Last-Ferry.md`. |
| 16:41–16:55 | **Opening film, version 1.** A custom C++ software renderer (`work/film/render.cpp`) with procedurally generated textures, eyes, titles and a synthesised score. Delivered as `The-13th-Sign.mp4` (43.5 s, 1920×840, 30 fps) plus `The-13th-Sign-Source.zip`. Its README calls it a self-contained procedural 3D short with no drivable game. The title "The 13th Sign" and the thirteen-star end card first appear here (inferred from file names; the brief written 17 minutes earlier still says "Last Ferry"). |
| 17:02–17:24 | **Concept art.** 24 images are generated: the Academy at night, the bay, portraits of the driver and Vera, model sheets for the 911 and the Ducati 996, the cockpit, the helmet, side and rear silhouettes. |
| 17:09–17:27 | **Opening film, version 2 ("nocturne").** A 20.25 s film at 1600×900, 48 fps: `The-13th-Sign-Opening-Race.mp4`, with `The-13th-Sign-Art-References.pdf` (16 pages) and `The-13th-Sign-Race-Kit.zip`. Its README is frank that this is a "2.5D cinematic test" made of projected artwork, sprites and procedural road, with no rigged characters or drivable vehicles. |
| 17:35–17:41 | **Change of method: build real geometry in Blender.** `The-13th-Sign-Blender-Handoff.md` is written at 17:39 ("Geometry first… No posed vehicle cutouts, projected shot backgrounds… or full-face cards"). Blender 4.5.5 is downloaded at 17:38 and Blender 3.6.23 at 17:40; all later work uses 3.6 (inferred from logs). |

### Friday 18 December 2026 — first agent, continued

| Time | What happened |
| --- | --- |
| 01:48–02:09 | **Opening film, version 3 (Blender).** After a gap of about eight hours with no file activity (reason unknown), the Blender scripts are finished and rendered. Delivered: `The-13th-Sign.blend` (02:07), `The-13th-Sign-Blender-Source.zip` (02:08), `The-13th-Sign-Blender.mp4` (02:09; 43.5 s, 1440×630, 24 fps). The scene has 13 shots, 80 meshes, about 482,000 vertices and 112 materials. |
| 10:41–11:02 | **First playable build: Ridge Gate.** New face atlas (`actors.png`, 10:41), forest texture, music (10:44), game shell (10:46), WebGL engine (10:52), capture tooling (10:55). Delivered at 11:00–11:02: `Ridge-Gate.mp4` (76 s scripted run, 1280×720), `The-13th-Sign-Ridge-Gate.html` (12 MB, single file) and `Ridge-Gate-Source.zip`. |
| 11:10–11:12 | A smaller `Ridge-Gate-Preview.mp4` (960×540) and `Ridge-Gate-Play.zip` are produced and the HTML is re-tested in a `recovery` folder (inferred: a re-delivery after the first files were too large or did not open in preview). |
| 11:24–11:27 | Repository prepared. A script (`work/safe.py`) strips the local user folder path out of the `.blend` and renders before committing. **Commit `2654185`** at 11:27: "Archive Ridge Gate, the original two-racer build and preproduction documents". |
| 11:29–11:34 | Character and world revision: patches to the head and limb scripts (ears, sideburns, hair locks, muscle-like limb profiles, jacket bands), a generated wood-and-wallpaper texture sheet `hall.png`, a Blender rebuild, new `landmarks.js`. **Commit `de992c5`** at 11:34: "Rework racer silhouettes, hands and cabin, restore the clock tower and build the rock cut and bay". |
| 11:34–11:43 | **Unfinished and uncommitted work**: a walking demo, "West Hall" (see section 5.5), a shader pass that blurs and flattens the face textures to look more period (`work/era.py`), and a second 76 s capture, `Ridge-Gate-II.mp4` (11:42). The last file in the work folder is written at 11:43. |

### Friday 18 December 2026 — Claude Code session

| Time | What happened |
| --- | --- |
| about 12:05 | Claude read the GitHub repository, cloned it to `Racing/13th-sign`, and reported that it contains documents, code and two commits but **no chat transcript**. |
| after | The owner supplied two screen recordings (the current game build and a reference video) and four reference screenshots, gave the feedback logged in section 6, and pasted the first agent's own critique of its work. |
| after | The owner asked whether Claude can make and render games the way ChatGPT can. Answer: yes — it writes the code, runs Blender headless, packs the single-file HTML, and plays and captures the result to check it. |
| after | Decision to stop building characters from mathematical shapes and rebuild them on the open-source MakeHuman base mesh (section 7). The owner approved the download. |
| after | The owner added new cast direction (section 4.4) and asked for as many agents as possible to work in parallel. Work was split onto branches `characters-pass`, `world-pass` and `cars-pass`, plus this ledger. |

## 3. Vision and art direction

Source: `docs/origins/Last-Ferry.md` unless noted. Read that file for the full text; this is the short form.

### 3.1 The pitch

- Third person throughout: on foot, behind the car, behind the motorcycle. Directed in-engine cutscenes for the "awkward, funny, flirtatious moments between races".
- "A playable late-PS2-era drama with fashion-editorial faces, hand-painted shading, romantic coastal light and expensive little rooms."
- Owner's premise as recorded in the brief: the Academy, a classic Porsche revived through errands, the redwoods, the coast, a dense unnamed city, dating, car and motorcycle racing, club nights, a Russian organised-crime connection, and personally chosen rival soundtracks.
- The opening image to build first: an old Porsche pulls away from a brick academy, passes through fog and comes out above a blue city as a rival's record starts. "The player should recognize who just overtook them from a pair of taillights and four bars of music."
- Everyone in the cast is an adult, 21 or older. The Academy's institutional level is left unstated; its sign says only THE ACADEMY.

### 3.2 Order of authority

1. The owner's latest explicit direction, and any reference approved for that exact shot.
2. A character's approved model sheet, vehicle, voice and story state.
3. The four references, each limited to its assigned job.
4. The brief's own proposals. Names, year, cast, trims, routes and sample dialogue in the brief are "replaceable starting points".

### 3.3 The four reference roles (described in words; images are not stored here)

| ID | Scene | What it is | What to borrow | What to ignore |
| --- | --- | --- | --- | --- |
| R01 | Winter market | Two near-front-on faces at conversational distance against warm lights. One reads as a long vertical shape (centre part, high zip collar, silver hoops); the other as a wide cloud of curls with a red stripe and cream lapels. | Face treatment and the two-shot: painted lashes, shaped brows, soft cheek shading, hair as a solid sculpted mass with a few ribbons, and two people who stay different at thumbnail size. | Identity, the clothing combination, captions, platform UI. |
| R02 | Car cabin | A large near profile, a second face in the middle distance, pale seat, wood trim, green blur outside the window. | Composition: camera mounted in the cabin, 38–48 mm lens, both faces sharp, real scenery scrolling past at different speeds. | Identity, the source car model, framing bars. |
| R03 | Reverse angle | A profile close-up with a foreground shoulder and soft bulbs behind. | Readable nose bridge, brow, cheek plane and chin; one falling lock of hair as a signature; small eye and brow acting. | The face likeness, the prop, the source dialogue. |
| R04 | Cobalt bar | A real photograph of a dark lounge: a diagonal run of warm glass cubes, recessed blue rectangles, bottles. | Lighting and room layout only, translated into simple meshes and painted materials. | Photo-level detail, exact layout. |

R01–R03 govern characters and blocking. R04 governs one interior.

### 3.4 Casting rule

Quoted from the brief: "Invent the people. Match the degree of simplification, precision and expressiveness of the supplied faces. The images are a rendering and craft benchmark only. Never trace facial landmarks, transfer a likeness, extract a head texture or cast somebody by matching hair, wardrobe and features from the same still."

In practice: every face is an original design. References set the level of finish, never who the person is.

### 3.5 Character construction

Style name from the brief: "Late-sixth-generation console character art, texture-painted semi-realism, fashion illustration proportions, sculpted hair clumps and machinima-style shot blocking."

- Body 7.5–8 heads tall; vary torso, shoulders, stance. Reject if "every rival looks like the same rig wearing a different wig".
- Head: defined temple, brow, cheek wedge, jaw, chin; a distinct side profile per person.
- Eyes: heavier painted upper lid, off-white sclera, small catchlight; gaze animated separately from the head.
- Skin: painted base, blush, lip value; no pores, no waxy highlights.
- Hair: a cap, 6–12 main locks or curl clusters, then silhouette pieces, with wide painted highlights. Reject if "the crown reads as a helmet".
- Clothes: modelled lapels, ribbed collars, hems; painted seams, wrinkles and knit direction; sparse geometric jewellery.
- Hands: separate thumb and index finger; specific poses for wheel, shifter, key, flip phone, helmet clasp.
- Starter budgets: speaking character 12–20k triangles (3–5k for the head), 512² face and hair maps, 1024² outfit; player car 24–40k exterior plus 10–18k cabin; bike 15–24k plus rider.
- Face approval process: three original adults designed bald in grey first, then colour, then a contact sheet and a six-second listening reaction in two lighting set-ups.

### 3.6 Districts and palettes

| Place | Style label | Palette (dominant → accent) | Notes |
| --- | --- | --- | --- |
| The Academy | Collegiate Americana | `#202C25 #6A3033 #BA9059 #EBD9B6` | Redwoods taller than the bell tower; salt-streaked brick, slate, bronze, ivy; oak panelling, brass mail slots, old racing trophies inside. |
| Ridge Road | Coastal forest | `#152628 #3B5443 #859D99 #EAB765` | Ferns, red bark, blue fog in ravines, amber sodium-lamp pools; a phone booth at the turnout. |
| Coast Highway | Gen X Soft Club | `#527781 #B7C8C3 #ECE3CD #9A543E` | Glass motel, walnut, linen, brushed steel guardrails, long sweepers. |
| Financial blocks | Metropolitan glamour | `#141D2B #425369 #BC9165 #A62F42` | San Francisco grades, Manhattan-height walls, hotel forecourts, taxis. |
| The Sounding (club) | Gen X Soft Club + Cyberia | `#070B12 #142343 #365DB4 #F6E8BD` | Upstairs is the R04 cobalt bar; downstairs a low bass room with CRT glow. |
| Bay Test Annex | DORFic + Frutiger Aero | `#E6E8E4 #899498 #F06422 #85C6C8` | White barriers, orange marks, aqua partitions; a banked test loop. |
| South Quay | Motorcycle workshop | `#202427 #534D42 #934733 #D7AA62` | Corrugated steel, fluorescent tubes; dock straights and tight service turns. |

Geography: Academy → Ridge Road → coast motel → harbour tunnel → downtown → nightclub; a causeway from the docks to the test annex. Landmarks that locate the player without a map: a radio mast, two suspension towers, a green clock on the ferry building.

### 3.7 Rendering recipe (short form)

Neutral sky, one directional light, broad fill; large colour changes painted into textures; wrapped diffuse on faces; car paint with two broad reflection shapes; layered fog; bloom only on the hottest lights; 1280×720 internal render with an optional 960×540 soft mode; 60 fps for racing. Subtitles: optional, "warm yellow fill, dark outline, two lines maximum".

### 3.8 "Diagnose bad renders" rules

| If it looks like… | Change this first |
| --- | --- |
| A photoreal luxury-car commercial | Simplify reflections and skin response, paint clear value groups, exaggerate the silhouette. |
| A faceted 1990s game | Smooth cheeks and fenders, add selective bevels, use filtered painted textures. |
| An anime fighter | Remove ink outlines and hard lighting ramps, reduce eye height, restore lip and nose structure. |
| A modern neon cyberpunk city | Turn off most emissive signs; ordinary offices, taxis and dark floors. |
| A flat blue club | Kill the blue ambient wash; light the recesses; restore black ceiling space. |
| A mobile avatar editor | Break facial symmetry, vary skulls, hairlines and posture, reduce lip gloss. |
| A brown filter over every district | Reset to neutral daylight; put warmth in timber, lamps and wardrobe. |

### 3.9 Target restated on 18 December

The first agent's self-critique, pasted by the owner, restated the target as: "High-end 2003–2007 semi-realistic 3D game art, with fashion-conscious character design, detailed hand-painted textures, anatomically convincing models and period-appropriate rendering… The nostalgia should come from the rendering technology. The underlying artwork still needs to be beautiful."

The owner's own reference screenshots for characters (18 December), described in words: mid-2000s semi-realistic low-poly characters seen inside car interiors and on a pier. Sharp, angular faces with painted features. Chunky sculpted polygon hair with painted strands. Real clothing detail — a ribbed turtleneck, a pinstripe suit, a hoodie with a print and chains, hoop earrings. Fashion-attractive adults. Simple environments. Yellow subtitle text. The owner said this is the theme they want, "not exactly".

## 4. Cast and vehicles

### 4.1 The player (the driver)

- Brief: PLAYER, age 23. Car: an inherited, slightly neglected 1980s Porsche 911 Carrera coupe — faded wine paint, one primer-grey mirror, warm ivory interior, a lighter passenger door from another car, an unmarked CD in the glovebox that is the first clue to the nightclub.
- Blender handoff: adult; "tapered, angular jaw, dark eyebrows, brushed-back dark brown hair with a single falling lock, relaxed navy quarter-zip over an open pale Oxford. No tie." He drives in what he wore to class.

### 4.2 Vera

- Brief: Vera Antonova, 26, independent bike builder; her brother owes a crew money. Blunt fringe, off-white leather with one red shoulder, smoke visor. Red Ducati 996 with twin high exhausts. Racing tell: tucks on straights, commits early to a clean arc, struggles if forced to change line twice. Music placeholder: dark jungle.
- Blender handoff: adult; muted teal eyes, dark ponytail, dark full-face helmet with a slim red stripe, ivory leathers with red bands, dark trousers, boots, gloves.
- Her opening text message: "Still think you can beat me? Ridge gate. Midnight."

### 4.3 The brief's suggested roster (seven rivals)

| ID | Who | Look and machine | Music placeholder |
| --- | --- | --- | --- |
| CLAIRE | Claire Bell, 23, Academy rowing captain | Dark bob, camel coat, oxblood gloves; deep green BMW E30 M3 | Piano-led deep house |
| SIMONE | Simone Vale, 25, night photographer | Close-cropped coils, amber glasses, teal suede; pearl Nissan 300ZX twin-turbo | Liquid drum and bass |
| INEZ | Inez Mora, 24, telemetry at the annex | Cropped copper hair, white windbreaker; silver Honda S2000 | Breaks and garage |
| NADIA | Nadia Orlova, 27, runs the club's late set | Auburn updo, ivory blouse, onyx pendant; black Mercedes SL500 | Vocal deep house |
| VERA | Vera Antonova, 26, bike builder | See 4.2; red Ducati 996 | Dark jungle |
| KIT | Kit Lin, 23, courier | Narrow braid, short blue jacket; blue Yamaha YZF-R6 | Melodic drum and bass |
| LEON | Leon Markov, 31, collects for a Russian crew | Heavy leather, pale collar; graphite Honda CBR1100XX | Industrial breaks |

Vehicle names are proportion and handling references; the brief asks for unbadged original meshes at first, with the Porsche as the one explicit hero car. Only the driver and Vera have been built so far.

### 4.4 Cast direction added by the owner on 18 December

- The driver and Vera stay.
- **Eleven more rival racers**, all attractive adult women with clearly different looks: light-skinned Black, Asian, and mostly different types of white — Russian, preppy, punk, alt and so on.
- **School friends for the main character**: one handsome guy with light tan skin, "very inspired" by the general look of a popular streamer — the owner was explicit that this is not a likeness, and he is to be an original character; and one nerdy friend.
- All characters are adults (the brief's 21+ rule stands).

**How this changes the brief.** The brief proposed seven rivals, mixed between women and men, cars and bikes (Vera plus six). The new direction makes it Vera plus eleven women — twelve rival racers — and adds a friend group that the brief did not have. Claire, Simone, Inez, Nadia and Kit could be kept as five of the eleven; Leon no longer fits as a rival racer but could remain as the crew's collector in the story. Names, machines, driving tells and music placeholders for the remaining rivals have not been decided. The casting rule in 3.4 applies to all of them, including the streamer-inspired friend.

## 5. What has been built

### 5.1 Opening film, three versions

| Version | File | Method | Honest limits |
| --- | --- | --- | --- |
| 1 (17 Dec, 16:55) | `The-13th-Sign.mp4`, 43.5 s | Custom C++ software renderer, procedural textures, synthesised score | Concept render; nothing drivable |
| 2 (17 Dec, 17:26) | `The-13th-Sign-Opening-Race.mp4`, 20.25 s | "2.5D": generated concept paintings projected onto simple geometry, sprites for the vehicles | No rigged characters, no real vehicle models; vehicle views differ per cut |
| 3 (18 Dec, 02:09) | `The-13th-Sign-Blender.mp4`, 43.5 s, and `The-13th-Sign.blend` | Real 3D in Blender 3.6: both vehicles, articulated driver and rider, Academy, road, forest, bridge, skyline; rendered in Cycles with a separate depth pass, then a C++ finishing program for focus, haze, glow and titles | Choreographed, not playable; no lip-sync |

Shot order of version 3 (from the handoff): the Academy at midnight with a square clock tower and the 911 → Vera's text on a period phone → key and starter → the Ducati rolls up → the look, visor down, launch → tracking and overhead shots → chase through redwood bends → the bay, the suspension bridge and the city lights → title card with thirteen stars. The 160 BPM break starts at 21 s.

### 5.2 Ridge Gate — the playable race

`game/The-13th-Sign-Ridge-Gate.html`: one self-contained file (about 16 MB) that runs in a desktop browser with WebGL 2. You drive the 911 against Vera's Ducati over a 2,370 m course: leave the Academy, cut across Bear Creek, descend Russian Ridge, take the tunnel to the bay, finish at a gantry on the bridge. It has an opening sequence, countdown, boost, handbrake, four cameras, pause, a win and a loss state, a gap readout, and a saved best time. Controls are in `README.md`. Steering is assisted along the road. The Academy and the city are scenery.

### 5.3 How the pipeline works

1. **Blender scripts** (`game/src/`): `core.py` (mesh, paint and material helpers), `car.py`, `moto.py`, `heads.py`, `actors.py`, `phone.py`, `stage.py`. `build.py` runs them in order inside Blender 3.6 in background mode, bakes the performance, and calls `export.py`.
2. **Export**: `export.py` writes `game/media/3d.dat` (binary mesh data) and `game/media/parts.json` (the part list and animation keys). Parts are indexed by build order, so adding or removing an object means re-checking the indices in `engine.js`.
3. **Runtime** (plain JavaScript, no libraries): `engine.js` (WebGL 2 shaders, geometry reader, poses, lighting), `landmarks.js` (Academy grounds, rock cut, bay), `world.js` (road spline, vegetation, tunnel, bridge, skyline), `race.js` (fixed-step handling, Vera's pace, cameras), `sound.js`, `ui.js`, `main.js`.
4. **Pack**: `python3 pack.py` base64-encodes the media and inlines it with the JavaScript into `game.html`, producing the single HTML file. Standard library only.
5. **Blender stage**: `game/Ridge-Gate.blend` is a separate casting stage for inspecting the foreground models (frames 170 phone, 271 driver, 378 both racers, 414 Vera). The game does not load it.

Until now the characters were made entirely in code: heads lofted from tables of cross-sections, limbs from swept profiles with sine-wave bulges, and a generated portrait image (`media/actors.png`) projected onto the head as the face. This is the method being replaced (section 7).

### 5.4 Capture and music

- **Capture**: `launch.mjs` starts a headless Chromium, `capture` drives the game with a scripted pilot (`pilot.js`) at five physics steps per video frame, saves 1,824 JPEG frames and `telemetry.json`; `mix.py` builds a stereo mix from the telemetry; `encode.sh` runs FFmpeg to make a 76 s, 1280×720, 24 fps MP4. `check.cjs` is a quick load test.
- **Music**: nothing is licensed or sampled. `score.py` synthesises the opening score with NumPy (pads, keys, drums, a 160 BPM break); `audio.py` extends it and cuts a seamless 24 s racing loop. These become `media/intro.mp3` and `media/music.mp3`. Engine, tyre and tunnel sounds are synthesised live in the browser.
- **Soundtrack rules** (from the brief): the owner supplies the real tracks. A rival's assigned record always beats district or generic music. `tracks.csv` lists recordings, `music_rules.csv` maps them to rival / event / route / meeting. All eight slots (seven rival defaults plus a Nadia club rematch) are currently empty placeholders.

### 5.5 West Hall — the unfinished walking demo

Found in the first agent's work folder, **not in this repository and not committed anywhere**:

- Location: `~/Documents/Codex/2026-12-17/new-chat/13th-sign/game/` — `hall.js` (22 KB), `The-13th-Sign-West-Hall.html` (12.6 MB, packed), `media/residents.png`, a changed `engine.js` and `pack.py`, and seven screenshots `shots/hall*.jpg`. All written between 11:34 and 11:40 on 18 December.
- What it is: a third-person walk down a 41.6 m panelled corridor, "The Academy / Boys' Residence / West Hall", at 11:57 PM. Objective: find the Porsche keys on the hall table near room 213, then reach the clock tower stairs. Two other residents walk the hall and can be spoken to. The common room is "Locked since eleven." It ends on the line "Midnight. A motorcycle is idling in the quad." — which leads straight into the race opening.
- Controls: WASD move, Shift run, E interact, C turn camera, drag to look, P pause, R restart.
- State: it loads and runs in the agent's headless test and produced screenshots (inferred from `work/halltest` and the shots). The environment reads well — sconces, windows, a patterned runner, numbered doors, yellow subtitles. The characters have the same problems the owner flagged in the race: blocky bodies and faces projected from generated portraits. The two residents' faces come from `residents.png`.
- It reuses the race engine's buffers and shaders through a second entry point in `pack.py`.

This matches the owner's later request for a hallway and boys'-dorm walking demo, so it is a starting point rather than something to rebuild from nothing.

## 6. Owner feedback log

**17 December (recorded in the brief as "Owner direction").** The premise: the Academy, a classic Porsche revived through errands, redwoods, coast, dense unnamed city, dating, car and motorcycle racing, club nights, a Russian organised-crime connection, personally chosen rival soundtracks. Keep the Academy's level unstated; everyone is 21+.

**17 December, about 17:35 (from the Blender handoff).** Keep the first 43.5 s film's direction, route, sound cues and thirteen-star reveal; upgrade the models and acting; build real geometry instead of projected pictures; only two racers appear. (Inferred to reflect owner feedback on film versions 1 and 2; the handoff does not quote the owner.)

**18 December, morning (inferred from commit `de992c5`).** The second commit reworks silhouettes, hands and the cabin, "restore[s] the clock tower" and builds the rock cut and bay — suggesting the owner had already asked for better character shapes and for the clock tower back once before.

**18 December, Claude session — after watching the current build.**

- Overall: "some great stuff"; "really really good so far".
- **Works well:** the road ("looks great"), the trees ("very good"), the racing itself, and the camera angles.
- **Academy:** should go back to its chill, original clock-tower form.
- **Characters:** bodies and shapes still need work; this is the main problem. "The polygons of our characters are severely lacking."
- **Cars:** need work too, but only slightly.
- **Tunnel:** needs to actually look like going under a mountain.
- **Bridge and cityscape:** need to look a bit better.
- **Two demos wanted eventually:** the race demo, and a walking-around demo — a hallway in the Academy, with characters walking around the boys' dorm. But first, perfect the characters in the racing demo.
- **Record-keeping:** save everything to GitHub and write down the whole history, art styles included, as a ledger. This file is that.

**18 December — the first agent's self-critique (pasted by the owner).** Its characters were built programmatically from mathematical shapes, swept geometry and projected face textures. That is why the hair looks like moulded plastic, the clothes look like shells and the faces look uncanny, and raising the polygon count does not fix it. Its comparison table set the references against its own render for faces (pinched, mannequin-like), hair (sculpted plastic ridges), eyes (flat, painted on), clothing (solid-colour shells), skin (uniform orange-brown), car interiors (barely furnished), vehicles (toy-like), environment (repetitive architecture, geometric vegetation), lighting (an artificial purple wash), and overall finish. Restated target: see 3.9.

**18 December — new cast direction.** See 4.4.

**18 December — working method.** Use as many agents in parallel as possible, for speed and quality.

## 7. Decisions and rules of the road

1. **Original faces only.** References are a craft benchmark, never a likeness (3.4). This includes the streamer-inspired friend.
2. **Everyone is an adult, 21+.**
3. **Characters are no longer built from maths shapes.** They will be rebuilt on the open-source MakeHuman base mesh (MPFB2 data, CC0 licence), shaped with its body and face targets, reduced and painted to the 2005 console look, with painted texture atlases. The owner approved the download on 18 December. Each new cast member then becomes a set of shape and texture settings rather than a new program.
4. **Beautiful art, old rendering.** The period feel comes from the rendering (resolution, filtering, lighting model, polygon budget), not from crude artwork (3.9).
5. **Geometry first.** No cut-outs, projected backgrounds or face cards standing in for models (Blender handoff).
6. **Keep what works.** Road, trees, race handling and cameras are approved as they are; change them only for a stated reason.
7. **Order of work:** characters in the race demo first, then cars, then world, then the walking demo, then the wider cast.
8. **The owner picks the music.** Genre notes are placeholders. No music files are bundled; the current tracks are synthesised originals.
9. **Stable IDs.** Keep rival, track and vehicle IDs fixed when names, songs or art change.
10. **One file to play.** The game ships as a single HTML file built by `pack.py`.
11. **Evidence over claims.** Each pass should come back with real screenshots or footage from the actual build, matching frames across revisions, one variable changed at a time (brief, section 10).
12. **No personal paths in committed files.** The first agent scrubbed local user paths from the `.blend` and renders before committing; keep doing that.
13. **Order of authority** in 3.2 settles conflicts.

## 8. Open work and roadmap

| Order | Work | Branch | Done when |
| --- | --- | --- | --- |
| 1 | **Characters.** Rebuild the driver and Vera on the MakeHuman base: believable bodies and proportions, angular painted faces, sculpted hair with painted strands, real clothing detail (ribbed knit, collars, leathers, jewellery), hands that hold the wheel and bars. | `characters-pass` | Close-ups in the race opening stand next to the owner's reference screenshots without looking like mannequins. |
| 2 | **Cars.** Refine the 911 and the Ducati 996: proportions, wheels and arches, lamps, glass, a furnished cabin. | `cars-pass` | The 911 reads as a 911 and the 996 as a 996 from every race camera. |
| 3 | **World.** Academy back to the clock-tower form; a real mountain over the tunnel with a proper portal; better bridge and skyline. | `world-pass` | Owner signs off on the Academy, tunnel, bridge and city shots. |
| 4 | **Walking demo.** Bring West Hall into the repository, replace its characters with the new ones, extend to the boys' dorm with residents walking around. | not started | Playable hallway and dorm that hands off into the race opening. |
| 5 | **Wider cast.** Design the eleven additional rivals and the two friends as shape-and-texture sets; decide names, machines, tells and music slots; update the CSVs. | not started | A line-up sheet where every character is distinct in silhouette at thumbnail size. |
| Later | The brief's remaining passes: errands to revive the Porsche, conversations and consequences, the motorcycle lesson at South Quay, the cobalt bar, owner-supplied music. | — | — |

Open questions for the owner:

- Which of the brief's rivals (Claire, Simone, Inez, Nadia, Kit) carry over into the eleven, and what happens to Leon?
- Names and one-line identities for the two friends.
- The real tracks for each rival, when ready.
- Whether to save the original ChatGPT/Codex transcript into `docs/origins/`.

## 9. Where everything lives

### Repository

- GitHub: `jopagaro/13th-sign` (`origin`). Local clone: `Racing/13th-sign`.
- Commits on `main`: `2654185` (11:27, archive) and `de992c5` (11:34, silhouettes, clock tower, rock cut, bay).
- Working branches created 18 December: `characters-pass` (in `Racing/13th-sign`), `cars-pass` (worktree `Racing/wt-cars`), `world-pass` (worktree `Racing/wt-world`).

| Path | Contents |
| --- | --- |
| `README.md`, `game/README.md` | How to play, file map, rebuild and capture instructions (identical files) |
| `docs/LEDGER.md` | This file |
| `docs/origins/Last-Ferry.md` | The full art direction and implementation brief |
| `docs/origins/The-13th-Sign-Blender-Handoff.md` | Shot list and model notes for the Blender opening |
| `docs/origins/tracks.csv`, `music_rules.csv`, `scene_refs.csv` | Soundtrack slots, music rules, reference scope sheet |
| `game/The-13th-Sign-Ridge-Gate.html` | The playable race, single file |
| `game/*.js`, `game/game.html`, `game/pack.py` | Runtime source and packer |
| `game/src/*.py` | Blender build scripts |
| `game/media/` | Mesh data, textures, the two MP3s |
| `game/Ridge-Gate.blend` | Blender casting stage |
| `game/shots/` | Cycles renders (`blender170/271/378/414.jpg`) and in-game stills (`intro`, `arr`, `head`, `visor`, `over`, `t2`, `br`) |

Not in the repository: the four reference stills (`refs/*.webp`), any video, the generated concept images, and the West Hall demo.

### The first agent's work folder — `~/Documents/Codex/2026-12-17/new-chat/`

| Path | Contents |
| --- | --- |
| `outputs/Last-Ferry.md`, `.html`, `Last-Ferry-Handoff.zip` | The brief as delivered, with the four reference stills inside the zip |
| `outputs/The-13th-Sign.mp4`, `The-13th-Sign-Source.zip` | Film version 1 and its source |
| `outputs/The-13th-Sign-Opening-Race.mp4`, `The-13th-Sign-Art-References.pdf`, `The-13th-Sign-Race-Kit.zip` | Film version 2, the 16-page reference book, and its kit |
| `outputs/The-13th-Sign-Blender.mp4`, `The-13th-Sign.blend`, `The-13th-Sign-Blender-Source.zip`, `The-13th-Sign-Blender-Handoff.md` | Film version 3 and its source |
| `outputs/Ridge-Gate.mp4`, `Ridge-Gate-Preview.mp4`, `Ridge-Gate-Play.zip`, `Ridge-Gate-Source.zip`, `The-13th-Sign-Ridge-Gate.html` | First playable build (11:00–11:11) and its capture |
| `outputs/Ridge-Gate-II.mp4` | Second 76 s capture (11:42), made after the last commit |
| `generated_images/` | 27 generated images: 24 concept pieces from 17 December, plus on 18 December the face atlas (`actors.png`), the forest backdrop, the hall texture sheet and the residents' faces |
| `work/refs/` | The four owner-supplied reference stills |
| `work/film/`, `work/nocturne/`, `work/geometry/`, `work/g/` | Working files for film v1, film v2, film v3 (Blender) and the first Ridge Gate build, in that order |
| `work/recovery/` | Re-test of the delivered HTML |
| `work/rebuild.py`, `rig.py`, `era.py`, `safe.py`, `halltest`, `facestest` | The last patches and test scripts from the morning of 18 December |
| `13th-sign/` | The first agent's own checkout of this repository, with the uncommitted West Hall demo and later edits in `game/` (section 5.5) |

### Owner's reference material (18 December)

Two screen recordings and four screenshots supplied in the Claude session. They are the owner's files and are not copied into the repository; section 3.9 describes the character style they show.

## 10. Addendum: afternoon of 18 Dec 2026

**Character rebuild attempt, rejected.** The driver and Vera were rebuilt on the MakeHuman base mesh with the generated portrait sheet (`media/actors.png`) projected onto the faces, generated hair and clothing painted onto the body. The owner reviewed the test stills and rejected all of it: faces, hair, bodies and clothes, and the overall direction ("absolutely horrible", "nothing like the PS2 iconic faces I sent"). The experiment is kept only as a local commit on `characters-pass` for reference. The playable game still uses the earlier characters.

**Main character's design, confirmed.** The main character is the man on the portrait sheet (`media/actors.png`): swept-back brown hair with lighter streaks, strong brows, green-grey eyes, tanned skin, a navy ribbed quarter-zip with a gold lion crest over a pale blue shirt. Vera is the rider on the same sheet. The owner's game screenshots (a dark-haired man in a pinstripe suit and others) are references for the style of polygons, faces and clothing only, not his design. A second test bust built from those screenshots was a misreading and was also rejected.

**Approach under review.** Shaping a generic 3D human head and painting it by code has been rejected twice. The owner asked whether open character libraries in the PS2/PS3 style exist to build from instead.

**Lessons recorded.**
- Do not project a soft generated portrait onto a head. The target faces are simple angular geometry with crisp, deliberately drawn features.
- Do not paint clothes onto a bare body. Garments need their own modeled volume (collars, lapels, folds).
- Agree one character as a plain bust next to the owner's reference before anything goes into the game.
- The owner also found the car "too bubbly". Smoother is not the goal; the vehicles need crisper, more deliberate surfaces.

**World pass (branch `world-pass`).** The tunnel now runs through a modeled ridge with proper portals, and the bridge, finish gantry, far shore and skyline were rebuilt. The Academy was left as it was: the last commit before today already showed the red-brick clock tower version the owner asked for, and the owner's recording was of an older build with the ornate gothic backdrop.

**Cars pass (branch `cars-pass`, not merged).** A refinement of the 911 and the Ducati was built but reads rounder and more toy-like, which is the opposite of the owner's note. It is parked on its branch pending a new direction.


## 18 Dec 2026, later: the main character is rebuilt, and two demos use him

**What changed in approach.** Every head I generated from code or from the MakeHuman base was rejected ("creepy man", "normal dude"). The direction given was: start from a professionally made, licensed head that is already handsome, in the style "idealized classical beauty, aristocratic Y2K fashion, Japanese semi-realistic character design, Western heroic anatomy, late-sixth-generation console rendering", and apply PS2-era limits afterwards. The owner picked Vincent Freelance's free "Realtime male Fashion Hair" collections on Sketchfab (CC-BY) and chose bust m07-9 for the main character, face and hair.

**Main character, in order**

1. The portrait from `game/media/actors.png` is warped to the artist head's landmarks and projected onto its own texture layout. Approved: "it looks good, the face is applied well".
2. Hair and eyebrows made dark brown on request.
3. Outfit built as separate garments over the body: navy ribbed quarter-zip with zip and lion crest, pale blue shirt collar, chinos, loafers. First version rejected ("the outfit is so bad"), rebuilt against the portrait, then the collar, trousers and shoes tightened ("basically right there").
4. Skeleton of 19 bones; standing, driving and motorcycle poses; idle, walk and run loops with planted feet and arms at his sides.
5. Talking mouth: open, O, EE and blink shapes with teeth and tongue.

All of that is on branch `hero-character` under `characters/hero`.

**Race demo.** On branch `hero-in-race` the old code-built driver is replaced by the new hero, seated in the 911 with hands on the wheel. `game/src/hero` holds the two scripts.

**Dorm demo.** On branch `dorm-demo`, `dorm/` is a new walking demo set in a preppy boys' dorm hall, described in `dorm/README.md`.

**Still open.** Vera and the eleven rivals, the two school friends, finger bones, cloth folds, polygon reduction, fitting the motorcycle pose to the Ducati, and merging these branches into `main`.

**Credit required.** Head, body and hair meshes by Vincent Freelance (sketchfab.com/VincentFreelance), CC-BY.
