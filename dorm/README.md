# North Hall

Open `The-13th-Sign-North-Hall.html` in Chrome or Safari. It is one file and runs from disk. Opened by itself it plays the night; to play it in the story, start at `../room/The-13th-Sign-Room-207.html`.

![views](shots/contact.jpg)

**What it is.** The second floor of the boys' dormitory, Friday 13 October 2006, 10:40 PM. Lights out was at ten. Eli comes out of Room 207 and has to reach the stairs at the other end without being seen by Mrs. Caldwell, who walks the hall, or Ashby, the prefect, who should be watching the stairs and is mostly watching the drive. One to two minutes.

**Controls.** W A S D move, Shift run, C crouch, E use or talk, Tab phone, mouse or arrow keys to look. Gamepad: stick, X or a trigger to run, B crouch, A use.

**How to get past.** Wait for Mrs. Caldwell to look into the common room and walk on up the hall, hidden behind a sofa, behind a post, or on the window seat; or crouch in the dark parts. Running is heard 9 m off (there are no footstep sounds; the eye at the top of the screen shows it). At the landing, go down while Ashby is looking out of the window. Being caught costs a few lines and a minute on the clock, then he is back at the last of four checkpoints: his door, the common room, the window bay, the landing. Each starts with her walking away.

**The same floor by day.** The mission step `hall` (3:30 PM) uses this page with nobody on duty: the goal is the door of 207, which carries a marker; E opens it and the story cuts to 10:38 PM in the room. The windows show daylight.

## Files

- `dorm.js`: the engine and the floor. Shell, furniture (`../props`), light, camera, walking, crouching, the stairs.
- `night.js`: the evening. Who is where, what Mrs. Caldwell can see past, her route, the hiding places, checkpoints, being caught, talking; and the afternoon. The data is at the top of the file.
- `dorm.html` the page and its HUD. `build.py` packs them with `../props`, `../systems`, `../stealth`, `../audio/sound13.js`, the lines from `../writing`, and Mrs. Caldwell's model: `python3 build.py` (needs numpy).
- North Hall's own look (`dorm.js`, "North Hall's own"): navy doors and curtains, plaster walls, an old-gold common room with a television, dartboard, posters and throws, kit, boots, socks, name cards and team photos; the boot room by the front doors is in `../opening/lobby.js`. All of it is made in `nh()` and its colours are behind the shader's `NH`, so on the school page Carrow House (the same rooms) shows none of it. Pack pieces that are North Hall's alone go in with `nhPut`/`nhHang` (the lobby's Audubon and Yosemite prints): they are listed in `NH_PROPS`, which joins Carrow's `CARROW_OFF` after the `const MOv` line. The second pass added the stick stand, the notice board's paper, the lost-property crate, the kettle corner and the boots drying on the hearth; Room 207's desk is dressed on the school page by `../opening/room207/patch.py`.
- `check.mjs`: twenty simulated minutes of a wandering player and the guards after him. Fails if anyone is ever inside furniture, a post, a person or a wall, or if a hiding place does not hide him.
- `src/` made the hero's clips.

State that is saved (Sign13 flags): `sneak.cp`, `sneak.caught`, `talk.<who>.<n>`.

The windows show `../courtyard`'s quad (`../courtyard/src/dorm_view.py`).

## What is rough

- Mrs. Caldwell is a young model with grey hair; the face is too young for her. Everyone else is the hero in other colours.
- Doors do not swing.
- The students stay where they are and do not turn round when she comes in.
- Not tried on a phone; no touch controls.

Head, body and hair meshes: Vincent Freelance, "Realtime male Fashion Hair collection 07" (CC-BY). Animation: Quaternius, Universal Animation Library (CC0). Furniture credits are in `../props/README.md`.
