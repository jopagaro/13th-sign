# Altair, the street outside

Open `The-13th-Sign-Altair-Street.html` in Chrome or Safari. It is one file and runs from disk.

![six views](shots/contact.jpg)

**What it is.** Friday, 11:20 PM, downtown Port Aurelia after rain. The 911 has just pulled in outside Altair. Eli switches off, gets out, and walks round the car, past the rope and the doorman, to the black doors. Vera's Ducati stands behind him. `shots/walk.mp4` is the whole thing, about 14 seconds.

**Controls.** W A S D to move, Shift to run, click to look with the mouse (Esc frees it), or drag, or the arrow keys. E (gamepad A) at the doors. E, Space or Enter skips the getting-out shots.

**Hand-off.** `#next=<relative url>` fades out and goes there when he goes in; without it the end card shows. `#from=<scene>` (or `#m=<mission>`) skips the title card.

## Files

- `street.js` engine and scene, `street.html` page, `build.py` packs them with `media/`.
- The scene runs from `// ---------- layout ----------` to the line starting `const hallCount=`.
- `media/vehicles.bin` is the race demo's 911 and Ducati (`src/export_vehicles.py` reads `../game/media`); `media/cars.bin` is the other parked cars (`src/gen_cars.py`).
- `crowd.js`, `crowd.glsl.js`: everyone but Eli. `media/f.*` the women, `media/m.*` the men; each set has its own skeleton and is drawn by the same character shader. Without a set, the hero in other tints stands in.
- Women: head, body and hair by Vincent Freelance (CC-BY), skeleton Quaternius (CC0). Men: Microsoft Rocketbox Avatar Library (MIT, (c) 2020 Microsoft) and VALID (MIT, (c) 2022 Tiffany Do), changed; the licence texts are in `media/LICENSES-men.txt` and travel inside the page.
- Taken from next door at build time, and left out cleanly if missing: `../entercar/` (the 911 whose door opens, the clip and cameras of him getting out) and `../audio/sound13.js`. Run `build.py` again when either changes.

## Walls, people and the camera

`AREAS` and `BOXES` hold him in. `collide()` tests them again after people have pushed him: a step that would put him through a wall or into a car is undone, so he cannot end up outside and freeze. The camera stays inside `CAM`, above cars (`CARH`) and out of `POSTS` (planters, valet stand, marquee, awning); with his back to a wall it comes all the way in, and `solid()` fades whoever is within about 0.9 m of it.

## How it looks wet

The street is drawn twice: once upside down into a half-size picture, then for real. The road and pavement read the first picture back, smeared toward the eye, sharp where water stands. Each lamp also adds a long streak. There are no shadow maps, only dark patches under cars and people.

## Sound

Altair's music plays through the wall the whole time: quieter across the road, and from 11 m out it clears a little with every step toward the doors. Engine idle until he switches off, car door, the heavy door as he goes in.

## Checking it

`shots.mjs` takes stills through `../game/launch.mjs` (run it from a scratch folder). `demo.shot({open:1,steps:n})` starts the getting-out shots and runs n sixtieths of a second; `demo.shot({open:0,keep:1,steps:n})` runs on.

## What is rough

- The doors do not open; the picture fades as he goes in.
- The 911 is already parked when the scene starts; it does not drive in.
- The tall facades are windows drawn on flat walls. No traffic passes.

## In the run

As the mission step `altair-street`, the scene starts on his getting out of the car, Vera's two texts arrive once he stands on the street, and the doors lead on through the mission layer. Look for `inRun()`.
