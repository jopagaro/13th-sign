# English, Room 12: the classroom walking demo

Open `The-13th-Sign-English.html` in Chrome or Safari. It is one file and runs from disk.

![from Eli's desk](shots/5-eli.jpg)
![looking back from the teacher's desk](shots/2-teacher.jpg)
![contact sheet](shots/contact.jpg)

Stills of the six checked views are in `shots/`; `shots/walk-to-door.mp4` is Eli getting up and walking out. `5-eli.jpg` and `2-teacher.jpg` show the present seating; the other stills and the film were made before Eli moved to the window column.

**What it is.** The game's opening beat: Friday 13 October 2006, 3:15 PM, Miss Sinclair's English class at Redwood Academy. Eli starts in his seat by the windows, in the third row from the blackboard (the same seat as in the opening clip). The first push on the keys stands him up and steps him into the aisle; the goal is "Leave class" through the open door at the back.

**Controls.** W A S D to move, Shift to run, click to look with the mouse (Esc frees it), arrow keys or Q/E to turn, R to restart at the end. A gamepad works too.

## The room

About 8 m by 10 m with a 3.9 m ceiling. x runs across the room (windows on the -x wall), y from the back wall and the door (y = 0) to the blackboard (y = 10).

- **Window wall:** four tall windows, three panes by five, in deep reveals with sill boards, roller blinds (two part drawn) and a column radiator under each. Outside: a hazy afternoon sky, a far ridge and two ranks of redwoods, drawn from the direction of each view ray so they slide properly as you walk.
- **Sun:** 25 degrees up and 15 degrees off square, so the window-shaped patches slant toward the blackboard across floor, desks and people. Desks, seats, sills, the teacher's desk and the people throw shadows into the patches. Polished wood mirrors the windows. The beams show in the air, and specks of dust drift and glint only while they are inside a beam.
- **Front:** a slate blackboard in an oak frame with today's lesson chalked on it (reading list, the "not in our stars" line from Julius Caesar, FATE vs. FREE WILL, "ESSAY due MONDAY ... No extensions."), chalk and a felt eraser in the tray, the map roller, a clock at 3:15, the school banner, an October 2006 calendar with the 13th ringed, a television on a cart.
- **Teacher's desk:** an apple-green banker's lamp (lit), a stack of marked essays and a red pen, the term's books, a cup of tea, an apple, a pen pot, a brass plate reading MISS V. SINCLAIR. Her chair is pushed back with her coat over it and her bag beside it.
- **Sixteen desks** with attached seats on iron runners, four by four, each a little out of true, with notebooks, the set text, bags stowed under the seats. Vera's desk (Eli's row, two to his right, next to Julian) has her crash helmet and gloves on it.
- **Right wall:** bookcases over cupboards, a plaster bust and a cup on top, three framed pictures, the noticeboard, an old map, a globe on a turned stand.
- **Back wall:** the door (open, number plate 12 on its face), a row of brass hooks with blazers, coats, satchels and a scarf, an umbrella stand, a landscape and class photographs. Through the door there is a short stub of corridor with a lit sconce.

## People

Everyone is the hero model in different colours until the rest of the cast is made:

- Eli (the player), navy sweater, seated in the window column, second row from the back (row 3 from the blackboard, as in section 2c of the opening clip's brief).
- Nine seated classmates (clip `sit`) in burgundy, forest, grey, cream, charcoal and gold. Seating follows the opening clip: Julian (cream) on Eli's right, turned toward him; Charlie (light grey, red hair) directly behind him; Darius (gold) directly in front; Vera's desk on Julian's right. The clip's fifth row (Sebastian) does not exist here. The desk behind Julian is empty so the opening view is clear.
- Two standing at the back by the coats (`talk` and `idle`), clear of the aisles and the way to the door.
- **Miss Sinclair is not in the room.** There is no female model yet and a male clone must not stand in for her, so her desk, coat, bag and handwriting do the work. `SCENE.spots.sinclair` marks where she should stand.
- Vera is not in the room either, for the same reason; her desk is empty apart from the helmet.

## For whoever stages the dialogue

`window.SCENE = {name:'classroom', spots:{...}}`, all `[x, y]` in metres:

`eliDesk`, `eliSeat`, `veraDesk`, `veraSeat`, `charlieDesk`, `julianDesk`, `dariusDesk`, `door`, `board`, `teacherDesk`, `sinclair`.

A desk spot is the middle of the desk top; the matching seat is 0.47 m behind it. Seated characters face +y (heading 0).

**Hand-off.** When the player walks out of the door (y < -0.7): if the address contains `#next=<relative url>` the screen fades and the page goes there (everything after `next=` is used, so chains such as `#next=b.html#next=c.html` work; an address that resolves to another site or another scheme is refused). Otherwise the scene's own end card shows.

## How it is built

- `classroom.js`: the scene and the engine in one file of WebGL 2. The engine is the North Hall one (`../dorm/dorm.js`, frozen copy of 18 Dec); the sections "layout", "geometry helpers", "the room" down to "light", and `art()` are new.
- `classroom.html`: the page template. `build.py` packs both and `media/hero.*` into `The-13th-Sign-English.html`.
- `shots.mjs` takes stills and `walk.mjs` records Eli getting up and walking to the door, both through `../game/launch.mjs` in headless Chrome:
  `SHOTS='{"name":{...}}' OUT=dir node ../game/launch.mjs The-13th-Sign-English.html shots.mjs`
- New geometry helpers in the scene section: `at(x,y,angle,fn,z)` (nested placement and turn), `frust`, `lathe`, `rod`, `ball`, `dial`, `framed`, `book`, `sheet`, `pen`, `desk`, `pack`, `radiator`, `win`, and `shadow(x0,y0,z0,x1,y1,z1,ao)` which registers a box that blocks the sun.
- Wall art is painted at load time onto one 2048 px sheet; the table `A` says where each piece is.

## Changes to engine code (outside the scene section), for merging

1. **Constants:** `W, HW, LEN` removed, `HT` 3.3 to 3.9, `NL` 20 to 8.
2. **`program()`:** the injected `#define NM moons.length` became `#define NO occ.length` and `#define NC NCH` (number of shadow boxes and of characters).
3. **Shared shader chunk `LIGHTS`:** new uniforms `sunD, sunC, ambC, skyC, chars[NC], SW, SZ, WB, fogC, RM, OB0[NO], OB1[NO], BL[8], expo`; new functions `bars`, `wins` (the row of windows as a mask in the plane of the glass), `sunAt`, `shade` (ray against the shadow boxes), `pshade` (people as ellipsoids, room shader only), `amb` (sky light falling off from the window wall), `shaft` (exact length of a view ray inside the four beams). `grade` now takes fog colour, fog density and exposure from uniforms.
4. **Room fragment shader:** `moon()` and the uniforms `MO, MA, chars[7]` removed. Materials 9 (night window), 19 (rug) and 22 (fire) removed. Material 2 (floor) lighter with broad variation and window reflections; 13 a little darker with a faint reflection; 7 and 16 a little lighter; 4 also serves as 44 (same panels in oak). New materials: 31 tall panelling, 32 plaster, 33 desk oak, 34 cloth, 35 matt colour, 36 enamel, 37 daytime window, 38 sunlit blind, 39 opal glass, 40 slate with the lesson, 41 green lamp glass, 42 painted iron, 45 cloth in folds (34, 35, 36 and 45 take their colour from a 16-entry palette indexed by `uv.x`). The corridor-specific corner darkening was replaced by one driven by the room rectangle `RM` and height `RH`; the floor also darkens under the shadow boxes; sun, sun highlight, window reflections (`rf`, `rr` per material) and shafts are added before the grade.
5. **Character fragment shader:** ambient from `amb`, direct sun with furniture shadows, a rim in sunlight, shafts.
6. **`setPose`:** a character with `seat` between 0 and 1 has the `sit` clip mixed in by that much (helper `sm`).
7. **`LOOKS`, `player`, `npcs`:** twelve looks; the player starts seated; NPCs are built from the tables `SEATED` and `STANDING`.
8. **`reset()` and the initial camera values** use the seat and `YAW0`, the direction the scene opens on.
9. **`AREAS`, `BOXES`, `floorZ`, `CAM`** replaced; new `finish()` implements the hand-off.
10. **`update()`:** a block before the velocity code handles sitting and rising (`player.seat`, `player.rise`, `SEAT`, `AISLE`); `collide` is skipped while seated; goal text and end test changed.
11. **`camTarget()`:** the look-at point drops 0.3 m while seated. **Camera follow in `update()`:** the factor `.5+.5*cos(angle)` is floored at the new constant `CAMSWING` (0.16), so the camera comes round slowly when he walks straight at it; 0 restores the North Hall behaviour.
12. **`draw()`:** a depth-only pass of the room with the new trivial program `depthPr` runs first, then the room is drawn with `depthFunc(LEQUAL)`, so the room shader runs once a pixel (`invariant gl_Position` in both vertex shaders); test size comes from `TW, TH`; `common()` also sets the table `LIGHT`, `BL`, `expo`, `OB0`, `OB1` and `chars` (x, y, half height); `RH` set; dust specks drawn after the glows.
13. **Test hook:** `demo.pos()` also returns `seat`; `demo.boxes()`; `demo.shot` takes `sit:1` (back in the seat) and `size:[w,h]`.
14. **`collide()`:** after people and furniture have pushed him, the result is checked against walls and furniture again; a step that would leave him outside is undone, so he cannot be pushed through a wall and freeze. Each column of desks is one blocker (the gaps between rows are too narrow to pass), and the coats, umbrella stand and TV cart block too.
15. **Camera at walls:** `camTarget()` may come all the way in to his head (it was stopped at 0.6 m and went through the wall). `CAM` leaves out the open door, the bookcases, the TV cart and the space of the hanging lamps; the doorway (`CAMD`) counts only while he stands in it. `solid()` fades anyone within about 0.9 m of the camera.
14. **`art()`** rewritten for this room. **Page template:** titles, toast, end card, a `#fade` layer.

## Checked

- Six views rendered and looked at over six rounds (door, teacher's desk, window wall, blackboard, Eli seated, back corner), plus close views of the desk, coats, exit, globe and television.
- `walk.mjs`: from the seat back down the aisle past Charlie, behind the last row, and out: `to:[-1.6,1.62]`, `[2.8,1.4]`, `[2.8,-1.2]`. 163 frames, every position tested against all of `BOXES`, never inside one; ends in state `done` at (2.80, -0.90).
- Played on real keys (19 December): start, stand up, leave, end card, R, the `#next=` hand-over; each of W, A, S, D held from the seat; 70 random runs (103 m) without getting stuck; the bookcase aisle, both standing boys, the gaps between desks, the back wall, the door and the television corner for the camera. 60 frames a second at 1280 by 720 on an M5.
- The hand-off address check was run in Node against relative, chained, absolute, protocol-relative and `javascript:` addresses. The hand-off itself (a real second page) was not run in a browser.
- All renders are headless Chrome with a software renderer; not run on a real graphics card or by hand with a keyboard.

## What is rough

- Every person is the same body and face in different colours, and all nine sitters play the same loop; each is only tipped a little forward or aside as a whole (`pit`, `roll` in `SEATED`), which pivots at the floor. Nobody writes, turns or talks to a neighbour.
- Standing up is a 0.7 s blend from the sitting pose to standing while he slides sideways into the aisle; there is no real stand-up clip, and his legs pass through the seat frame as he goes.
- Sitters' hands rest in the air above their knees rather than on the desk, and thighs sit close under the book box.
- Shadows are only thrown by boxes registered with `shadow()` (desks, seats, sills, teacher's desk, television) and by people as soft ellipsoids. Small props, the chair, the globe and the bookcases throw none. The shafts ignore furniture.
- Coats and bags on the hooks are built from tapered boxes and tubes and read as simple shapes up close. The painted portraits are flat-colour figures, soft on purpose.
- The redwoods are a shader silhouette; there is no real outside.
- The corridor is a stub: one long wall, two sconces, three pictures, no floor detail and no ends. The scene ends 0.7 m past the door.
- The camera starts behind Eli looking at the board, and the door is behind it. It comes round slowly as he walks toward it (`CAMSWING`); for the first second or two of the walk he is walking at the camera.
- No sound. No dialogue. Not tested on a phone.

Head, body and hair meshes: Vincent Freelance, "Realtime male Fashion Hair collection 07" (CC-BY). Animation: Quaternius, Universal Animation Library (CC0).

## In the run

Opened by the mission (`#m=friday&s=classroom`, see `../systems/README.md`), this is the first playable scene. Miss Sinclair's notice shows, then the conversation with Vera and the boys plays with two fixed cameras (`TALKCAM`; Vera is not in the room, so her half is seen through her eyes), then he is free to leave. After the opening clip he starts on his feet and the conversation is not repeated. The code is the block `story` and every `inRun()`.
