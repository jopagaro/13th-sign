# North Hall: the dorm walking demo

Open `The-13th-Sign-North-Hall.html` in Chrome or Safari. It is one file and runs from disk.

![hall](shots/b-walk.jpg)
![noticeboard](shots/e-board.jpg)
![window end](shots/f-window.jpg)

**What it is.** The opening beat before the race: it is 23:41, Vera's text arrives, and you walk the main character from his room at the window end of the boys' dorm to the stairwell doors at the far end. Other students walk the hall, one reads the noticeboard and one stands by the bench.

**Controls.** W A S D to move, Shift to run, drag or the arrow keys to look, R to restart at the end.

**How it is built**

- `dorm.js`: the whole demo in plain WebGL 2. The hall is built in code (panelled oak wainscot, striped plaster, green six-panel doors with brass numbers and transoms, plank floor, navy runner, beams, sconces, lanterns, a moonlit window). Wall art, the noticeboard, the clock, the plaque and the door numbers are painted at load time onto one texture. Lighting is twelve point lights with soft glows, corner darkening and blob shadows.
- The character is the rigged hero from `characters/hero` (branch `hero-character`), skinned in the vertex shader with four bone weights a vertex. `src/d1_export.py` exports the mesh and the idle, walk and run loops from `hero.blend`; the demo blends between them by speed and matches the playback rate to the ground speed so the feet do not slide.
- `build.py` packs `dorm.html`, `dorm.js` and `media/` into the single HTML file.
- `shots.mjs` and `clip.mjs` take stills and a clip in headless Chrome through `game/launch.mjs`. `shots/walk-through.mp4` is a recording of the walk and run.

**What is rough**

- The other students are the same model as the hero with different hair, skin and clothing colours. They are placeholders until the side characters are made.
- No turning, start or stop animations; hands are rigid; nobody talks.
- You cannot open doors or enter rooms. The hall is one straight corridor.
- Characters pass through each other; only walls and the two pieces of furniture block the player.
- Not tested on a phone, and there are no touch controls.

Head, body and hair meshes: Vincent Freelance, "Realtime male Fashion Hair collection 07" (CC-BY).

## Movement update (18 Dec 2026, evening)

- **Animation:** idle, walk, jog, talking and sitting now come from Quaternius' Universal Animation Library (CC0, quaternius.itch.io/universal-animation-library). `src/d2_ual.py` copies each library bone's rotation onto the hero's 19-bone rig and scales the hips to his leg length. The library files are not stored in this repo.
- **Controls:** the player has a velocity that eases toward the keys or gamepad stick, so starts, stops and turns carry momentum; he leans into corners; walls, furniture and people push him aside instead of stopping him dead.
- **Camera:** click to capture the mouse (Esc frees it), a soft follow, quick pull-in near walls and slow ease back out, and a slightly wider view when running.
- **Known limits:** hands are still rigid, the sweater bulges at the lower back when he leans, and there are no turn-on-the-spot or strafing clips in the free library.
- `clip2.mjs` records the walk, weave, run, stop and turn-back test in `shots/movement.mp4`.


## Hall rebuild (18 Dec 2026, night)

The single straight corridor is now a floor with three parts:

- **Corridor** (40 m): ten numbered rooms, two window bays with cushioned seats and moonlight across the floor, a tall window at the far end, the house plaque and a long bench at the near end.
- **Common room**, opening off the corridor through a row of columns: fireplace with an animated fire, two leather sofas round a rug and coffee table, a wall of books, tall curtained windows, sideboard with cups, chandelier and reading lamp. Three students are in there (two talking by the fire, one on a sofa); a fourth sits in a window bay.
- **Stair landing** at the near end: big window, long-case clock, lantern, a balustrade round the stair well, and nine steps down. Walking down the stairs ends the demo.

Engine changes that came with it: walls are built from one `run()` helper (paper, cornice, panelling, rails, with gaps for doors and windows); 20 point lights; moonlight patches are data (`moon()`); the player is kept inside a list of walkable rectangles and slides along walls; floor height follows the stairs; the camera stays inside the rooms; the fire and its light flicker.

`clip3.mjs` records a walk through the whole floor.

Not done: doors do not open, nobody reacts to the player, the people are still copies of the hero with different colours, and the sofa sitter's pose is the library's chair pose.
