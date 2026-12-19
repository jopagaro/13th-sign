# Room 207: Eli's dorm room

Open `The-13th-Sign-Room-207.html` in Chrome or Safari. It is one file and runs from disk.

![from the door end](shots/a-ne.jpg)
![the window](shots/f-window.jpg)
![at the door](shots/h-door.jpg)

**What it is.** **The first playable page of Friday night.** Friday 13 October 2006, 10:38 PM, North Hall, Redwood Academy. *Begin* starts a new night (*Continue* goes back to a saved one). Charlie asks whether she has texted; a few seconds later Vera's five texts arrive, the objective changes, and the door (E) opens on to the hall at 10:40. Before the last text the door says why it will not. `Sign13.goal()` does the hand-off; opened with `#next=<relative url>` instead it goes there; with neither it shows its own end card. The same page is the `bed` step at the end of the night: walk to the bed.

**Controls.** W A S D to move (the first push stands him up), Shift to run, click to look with the mouse (Esc frees it), arrow keys to turn, E to use the door, Tab for the phone. A gamepad works too.

**The room.** 4.2 m by 5.5 m with a 3 m ceiling: oak panelling to the chair rail as in the corridor, plaster above, picture rail and cornice. Two wooden beds with rumpled duvets, two desks, a beige CRT and tower on Eli's, a laptop and a banker's lamp on Charlie's, wardrobe with a trunk on top, bookcase, sash window with curtains on a brass pole, cast-iron radiator, rug, nightstands (the phone is lit, the alarm clock reads 10:38), clothes on a chair, trainers by the door, bags, a guitar and practice amp. Everything on the walls is original and painted at load time onto one texture: a night-race poster, a circuit map, a gig poster for an invented band, the academy pennant and crew banner, a corkboard, a calendar with the 13th ringed.

**Light.** Dark on purpose. Moonlight comes in through the window opening only and falls across Eli's side of the room; the banker's lamp on Charlie's desk is the one warm pool; the phone and laptop give small cool glows; the hall light shows over the transom and under the door.

## How it is built

- `dorm.js`: the on-foot engine from `../dorm` with this room as its scene. The scene is the part between `// ---------- layout ----------` and `const hallCount=`, plus `art()`, `AREAS`, `BOXES`, `CAM`, the people and the start and end.
- `build.py` packs `dorm.html`, `dorm.js`, `media/`, `../systems` and `../audio/sound13.js` into the single HTML file: `python3 build.py`.
- `shots.mjs` takes stills and `clip.mjs` records the walk from bed to door in headless Chrome through `../game/launch.mjs`, for example
  `SHOTS='{"start":{"seat":1,"keep":1,"steps":30}}' OUT=out node ../game/launch.mjs The-13th-Sign-Room-207.html shots.mjs`.
  Room coordinates start at the south-west corner; world x is room x + 2 (`OX`).
- `shots/walk.mp4` is that recording: he stands up, pushes against his desk chair, the wardrobe, the amp by the east wall and Charlie's desk without passing through them, then leaves. `clip.mjs` also checks on every frame that he is inside the room and outside every blocker.

## Changes to the engine (outside the scene section)

1. `HT` 3.3 to 3.0 (ceiling height, also the camera's ceiling limit).
2. Shadows: scene boxes (`occ`, made with `solid()`) are passed to both shaders as `OB`; lights flagged `cast` are tested against them (`shd()` in `LIGHTS`), and the room shader darkens surfaces next to them (`boxao()`). The first `NCH` people get two boxes each, refreshed every frame, and skip their own (`me`). New defines `NO`, `NA`, `NS`.
3. `AMB`: the scene scales the flat ambient term in both shaders.
4. New surfaces: 60 plaster, 61 painted floor covering that takes people's blob shadows.
5. A depth-only first pass (`zPr`) before the room is shaded, with `invariant gl_Position`.
6. `setPose`: an optional second idle clip (`clip0`, `mixk`) to blend from, used for sitting to standing.
7. `update`: the `rise` state (seated start, first input stands him up and slides him off the bed edge; collisions start once he is up), the goal text, the door test and `leave()` for the hand-off.
8. `art()` replaced with this room's paintings; `player`, `npcs`, `reset()`, the camera's starting angle, `AREAS`, `BOXES`, `floorZ`, `CAM` replaced.
9. Test hook: `seat:1` starts him seated, a given position stands him up, `size:[w,h]` sets the picture size.

## What is rough

- Charlie is the hero model in different colours, sitting with the library's one sitting clip. He cannot be asleep in bed with the clips there are.
- Standing up is a blend from the sitting clip to the idle clip, not an animation of its own.
- Shadows come from boxes, so they are blocky close up, and small props cast none.
- The door does not swing; the picture fades.

## Credits

- Head, body and hair meshes: Vincent Freelance, "Realtime male Fashion Hair collection 07" (CC-BY).
- Idle, walk, jog, talking and sitting animations: Quaternius, Universal Animation Library (CC0, quaternius.itch.io/universal-animation-library), retargeted to the hero's rig by `../dorm/src/d2_ual.py`. The library files are not stored in this repo.
