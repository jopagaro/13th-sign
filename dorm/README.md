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
