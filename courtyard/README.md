# Redwood Academy: the quad, the car park and the gates

Open `The-13th-Sign-Courtyard.html` in Chrome or Safari. It is one file and runs from disk.

![views](shots/contact.jpg)

**What it is.** Friday, 10:50 PM. Eli slips out of North Hall, crosses the quad under the clock tower, goes through the gatehouse arch to student parking, and gets into the 911. It takes about 25 seconds if he jogs. `shots/walk-to-the-car.mp4` is the whole thing.

**Controls.** W A S D to move, Shift to run, click to look with the mouse (Esc frees it), or drag, or the arrow keys. E (gamepad A) at the driver's door.

**Hand-off.** Once he is in and the lamps are on, the picture fades. Then `Sign13.goal()` if the mission layer is loaded, else `#next=<relative url>`, else the end card. `#from=<scene>` skips the title card.

## Files

- `layout.js` sizes, positions, collision boxes, parked cars. `geo.js` shape helpers. `scene.js` the buildings and grounds. `shaders.js` (the material list is at the top). `art.js` signs, tablets and leaves. `game.js` input, camera, drawing, test hook. `courtyard.js` pulls them together.
- `build.py` packs everything into the HTML file. It also takes these from next door, and leaves them out cleanly if they are missing: `../entercar/` (the car whose door opens, the clip and its cameras), `../audio/sound13.js`, the mission layer in `../systems/` (objective "Reach the Porsche", phone, hand-off) and Charlie's texts from `../writing/`. Run it again when either changes.
- `src/car_export.py` and `src/make_cars.py` make the cars in `media/`. The Porsche is the race demo's own mesh. `src/d1_export.py` and `src/d2_ual.py` make the hero's clips.
- `src/dorm_view.py` writes this layout into the view from the dorm's windows: `python3 src/dorm_view.py ../dorm/dorm.js <output>`. It never changes the file it reads. Its output went into `../dorm/dorm.js` on 19 Dec; if this layout changes, run it on that file again. Room 207's window is drawn differently and keeps its own view.

## How it is drawn

A depth pass, then the scene in HDR with 4x antialiasing, with a half-size mirror image for the wet ground. The moon has a shadow map. Lamplight on the ground, with the shadows of hedges, piers and cars, is worked out once at load time. Each 1.5 m square of ground carries a short list of the lamps that reach it, so walls are not lit by lamps they cannot see. About 9 to 12 ms a frame at 1920x1080 on an Apple M5. If a machine cannot keep up, the picture is drawn smaller.

### Depth pre-pass: what makes black blocks, and what to do

The same technique is used in the hall and in Room 207.

1. Anything whose colour shader discards pixels (arched windows, doors, leaves) must stay out of the pre-pass. Otherwise it writes depth where nothing is later drawn, and the hole shows black. Here those live in their own lists, `GD` and `GC`.
2. Both vertex shaders must work out `gl_Position` with the same expression, marked `invariant`. Changing one and not the other gave blocky black squares.
3. As a margin, the pre-pass is drawn with `polygonOffset(1, 2)` and the colour pass uses `LEQUAL`.

Checked by drawing four views with and without the pre-pass (`window.NOPRE=1`): no pixel differs, on the graphics card and on the software renderer. The pre-pass makes these views 1.2 to 2.2 times faster.

Faces that are still nearly black with the pre-pass off are a lighting matter: no lamp reaches them and the tone curve crushes what is left. The arch and the cloister have a little warm bounce light for that reason.

## Checking it

`shots.mjs` takes stills through `../game/launch.mjs` (run it from a scratch folder). `demo.shot({x,y,h,cam,to,run,steps,keep,use})` returns a JPEG. `demo.audit()` looks for solid things he can walk through and for places where the camera ends up inside something.

## What is rough

- Nobody else is out there. The quad is empty on purpose for now.
- The gates do not open and the car does not drive off; the scene ends with him at the wheel.
- Only Eli's car opens. The other five are parked scenery.
- No footsteps, by request. The other sounds have not been judged by ear.
- The trees beyond the wall are flat-shaded shapes and look it if you stare at them.

Head, body and hair meshes: Vincent Freelance, "Realtime male Fashion Hair collection 07" (CC-BY). Animation: Quaternius, Universal Animation Library (CC0).
