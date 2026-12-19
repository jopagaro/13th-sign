# Altair: the lounge walking demo

Open `The-13th-Sign-Altair.html` in Chrome or Safari. It is one file and runs from disk.

![the bar from across the room](shots/c-front.jpg)
![along the counter](shots/d-long.jpg)
![walking the bar](shots/g-walk.jpg)

More stills are in `shots/` (`contact.jpg` shows six at once); `shots/walk.mp4` is the walk from the doors to the bar.

**What it is.** 23:20, after the race down the ridge. You come in through the heavy doors and walk the length of the room to find Vera's friends at the bar. Plan: `docs/CAMPAIGN.md`, section 6, "ALTAIR".

**Controls.** W A S D to move, Shift to run, click to look with the mouse (Esc frees it), or drag, or the arrow keys. R to restart at the end. A gamepad works.

**Scene hand-off.** `The-13th-Sign-Altair.html#next=<relative url>` fades to black and goes to that address when you reach the marked spot at the bar; without it the end card shows. `#from=<scene>` skips the title card.

## The room

Almost all of it is black. What you see, you see by a few lights and their reflections.

- **Vestibule** (y -4.6 to 0). Two heavy black doors with long steel pulls behind you, a line of cobalt light along the foot of each wall, the name on the left.
- **The bar** (right of the walkway, 11.6 m long). The counter is a glass-topped case. Inside it, on a black mirror, stand about 175 stacks of glass plates of different sizes and heights, lit from within so their edges glow pale green-white: a model city, with Port Aurelia's suspension bridge near where Vera's friends stand. Each plate is real geometry; a second copy of every stack hangs upside down below the mirror so the reflection is true.
- **The back bar.** Two wide recesses in a black wall with a black pier between them. Each is washed in cobalt from a strip hidden behind the fascia at the top; the frosted glass front of the shelf glows blue-white in soft pools; the rear wall is black and studded with small glass blocks. On the glass shelf: stemware in ranks and two clusters of amber and red bottles, the only warm things in the room besides the pinlights and candles.
- **Booths** (left). Four recesses with a lower ceiling, channelled black leather, a black glass table and one candle each. Glowing glass blocks on the piers and back walls.
- **The lounge** (far end, two steps up). Low sofas against a wall of smoked mirror that really reflects the room, low tables with candles, lines of cobalt light under the step nosings and the sofas.
- **Ceiling.** Low and black, sparse warm pinlights, a faint blue wash near the bar. High strip windows either side of the entrance: every few seconds headlights from the street sweep across the ceiling.
- **People.** A bartender, someone alone at the bar in the blue of the back bar (where Eli first meets Aria), Vera's two friends talking, one on a stool, three in the booths, one in the lounge. All are the hero model in dark clothes for now, so they stand where the light finds mostly their edges. A soft light travels with the player, so people come out of the dark as he nears them.

## How it is built

- `altair.js`: the on-foot engine from `dorm/` with a new scene. `build.py` packs `altair.html`, `altair.js` and `media/` (the hero, copied from `dorm/media`) into the single HTML file.
- The scene section runs from `// ---------- layout ----------` to the line that starts `const hallCount=`. It holds the geometry, lights, pinlights, the cast, `AREAS`/`BOXES`/`CAM`/`floorZ`, `START`, `GOAL`, and the hooks `sceneTick`, `sceneArt`, `sceneInit`.
- Materials 31 and up are new: black lacquer (31, 53, 59, 61), blended glass (32), black glass (33), glass plate (34), candle (35), frosted shelf front (36), recess wall and soffit (37, 38), cobalt line (39), black leather (40), polished stone floor (41, 58), carpet (42), ceiling with pinlights (43), street window (47), smoked mirror (48), goal ring (49), bridge cable (51), lit glass shelf (52), wall glass block (54), stemware (55), bottle (56), glass edge (62), lit ledge (63), dark metal (64).
- **Reflections.** Each frame the room is drawn three times: upside down into a half-size texture that the floor shows, smeared a little; mirrored in the far wall into a full-size texture for the smoked mirror (skipped when the camera looks away from it); then for real. Glass, lacquer and the ceiling use a cheaper trick: the reflected ray is followed to the back bar wall or to the ceiling and the known pattern of light there is looked up.
- **Light.** Up to 12 point lights (candles, the fill that follows the player, the headlights) and 11 strip lights (the hidden strips of the back bar, the lit shelf, step and sofa lines), each strip optionally shadowed by one straight edge (the fascia, the counter). The pinlights are two small pictures drawn at load: sharp dots for the ceiling and its reflections, soft pools for the light they throw down.

## Checking it

`shots.mjs` takes stills and `clip.mjs` records the walk from the doors to the bar, in headless Chrome through `game/launch.mjs`:

    SHOTS="$(cat views.json)" OUT=shots node ../game/launch.mjs The-13th-Sign-Altair.html shots.mjs
    OUT=frames node ../game/launch.mjs The-13th-Sign-Altair.html clip.mjs

`views.json` is the list of camera positions for the stills. `clip.mjs` reads `STEP` (sixtieths of a second between frames, default 5) and `SIZE` (default `640x360`).

Run them from a scratch folder, not from here: the browser leaves a `testprofile` folder where it starts.

## What is rough

- Everyone is the same man. Aria, Vera's friends and the bartender are stand-ins until the side characters exist; nobody talks, and there is no meeting yet, only the walk.
- No sound. The plan asks for muffled bass in the vestibule that opens up as you enter.
- The doors do not open; you start just inside them.
- The floor's reflection is exact but the stone has no roughness map, and the reflections in glass and lacquer show only the back bar and the pinlights, not people or furniture.
- Light does not cast real shadows. The counter and the fascia shadow the bar's strips by a straight-edge test; candles shine through bench backs.
- The bottles and glasses are simple turned shapes of 10 to 12 sides.
- Three passes a frame of about 59,000 triangles. It has only been run in the software renderer used for the stills, where it is far too slow to judge; the frame rate on a real GPU or a phone has not been measured. If it is heavy, the mirror pass is the first thing to make half size.
- The close view of the counter still has a blue sheen over the nearest stacks (the lit shelf reflected in the glass top).
