# Siberia: the underground club, on foot

Open `The-13th-Sign-Siberia.html` in Chrome or Safari. It is one file and runs from disk.

![entry, walkway, floor, monitor wall, bikes, player](shots/contact.jpg)
![bar, machine room, walkway, Gemma, booths, stairs](shots/contact2.jpg)

**What it is.** Friday night, 1 am. You come in by a service door, go down five steps and along a concrete corridor, push through a plastic strip curtain and come out under a steel walkway into the hall: a lit glass dance floor, a DJ platform under a wall of 26 tubes, a raw steel bar under a projection, vinyl booths, a caged machine room of old computers, and three superbikes parked by a roller door. Find Gemma by the bikes. The stairs by the bar go up to the walkway, which you can walk all the way round.

**Friday campaign.** Before taking the key from Gemma, press E near the queue, the barman or the computer room to talk. Theo stands outside the cage of the computer room, looking in. Call back twice and watch the floor lights. After Gemma hands over the key, walk back to the entrance to start Gemini. The second visit begins by the bikes. Read Charlie’s warning and head out again to race home.

**Standalone controls.** W A S D to move, Shift to run, click to look with the mouse (Esc frees it), arrow keys or Q / E to turn, R to restart at the end. A gamepad works too.

**Standalone hand-off.** On reaching Gemma: if the address ends in `#next=<relative url>` the picture fades and the browser goes there; otherwise the end card shows.

## How it is built

- `siberia.js`: the on-foot engine from the dorm demo, with the changes listed below. `build.py` packs it, the files it pulls in, `media/` and (if it is there) `../audio/sound13.js` into the one HTML file.
- `geo.js`: geometry helpers. Besides the dorm's boxes and panels: smooth skins from point grids, tubes along a path, rings, turned shapes, slack cables, and "build at the origin, then turn and place".
- `scene.js`: the place itself, all built in code: shell, corridor, mezzanine, stairs, dance floor and rig, platform and monitor wall, bar, booths, machine room, bike bay, services under the slab, then the walkable areas, blockers, floor height, camera volumes and the people.
- `bikes.js`, `bikes.glsl`: the parked bikes are the game's own superbike mesh (the one raced in `../bike`), copied into `media/bike.bin` by `src/bike_extract.py` without its maker's lettering, repainted three ways, leant on a side stand with the bars turned.
- `art.js`: one 2048 texture painted at load: the club's mark and stencils, flyers, a terminal page, a desktop, the DJ's decks, plates and signs. All invented.
- `people.js`: `him()` and `her()`, which make a man or a woman from a named look. Who stands where is `PEOPLE()` in `scene.js`.
- `crowd.js`, `crowd.glsl.js`: everyone but the player, drawn by the same character shader. `media/f.*`: the women, with their own skeleton, four faces, five outfits and seven hairstyles. `media/m.*`: the men on the same kind of skeleton, eleven faces, five outfits and 21 named looks. Their clips include dancing, the DJ at his desk, sitting, talking and drinking.
- `views.json` + `shots.mjs` take the stills in `shots/`; `clip.mjs` records the walk from the door to Gemma (`shots/walk-through.mp4`). `shots/dance-floor.mp4` shows the dancers at the track's 170 bpm. Both scripts run through `../game/launch.mjs`.

**Light.** Twenty point lamps, each one an object in the room (caged bulkheads, tubes, cans on the truss, the stand lamp by the bikes). They are stopped by the mezzanine deck and by the wall between corridor and hall, so the space under the walkway is properly dark and the corridor does not glow blue. Screens, floor panels, tubes and the projection are emissive and animated in the shader; mesh, the strip curtain and light beams are drawn in a blended pass after everything solid.

**Sound.** With `../audio/sound13.js` packed in, the club's own cue plays: muffled in the corridor, opening up as you pass the curtain, with a heavy door at the start. There are no footsteps. The floor panels, the cans and the screens then follow the music's beat; without it they run at 140 a minute. Nobody has listened to this in the scene yet.

## Changes to the engine (against the frozen dorm.js)

1. `program()`: defines `NC` (people) instead of `NM` (moonlight patches); the moonlight uniforms are gone.
2. `LIGHTS`: `occ()` shadows lamps behind the mezzanine deck and the corridor wall; colder, thinner haze and a little more contrast in `grade()`.
3. Hall shader: new vertex code for the swaying strip curtain; new fragment materials 12, 27, 30 to 49, 50 and 51 (bikes), 60 to 75 (plain colours); near-black ambient; blob shadows respect height; alpha output.
4. Character shader: cold ambient; a `sheen` uniform per look (leather and technical fabric).
5. `START` / `GOAL` objects replace the hard-coded start and goal; `finish()` does the `next=` hand-off.
6. `AREAS` entries carry a level (0 ground, 1 walkway, 2 stairs) and `floorZ` reads the player's height, so the walkway over walkable floor works; `BOXES` entries may carry a level; people on another level do not push you.
7. Camera: `CAM` are 3D boxes of free air, `CAMX` solid lumps inside them and `POSTS` the columns, replacing the 2D rectangles and the fixed ceiling test.
8. `draw()`: solid pass, people, then the blended pass; lamps may throb with the beat (`bt`); people behind the camera are skipped; `demo.shot` takes `z`.
9. `update()`: `beat()` and `sound()` hooks; walkers keep to any lane.
10. The crowd (`crowd.js`): `B[126]` bones, a material byte varying and the `fem` branch (1 women, 2 men) in the character shader; `womanLook`, `isW`, `setPoseW`, `drawWoman`, `durOf` and `strideW` used by `makeChar`, `setPose`, `draw` and `animate`.
11. Dancing: all of it is driven by `BEAT`. The women's `dance` clip takes four beats and `sway` eight; the men's clips are four beats long and run at half time. (`groove()` only serves as a stand-in when the crowd files are missing.) The track runs at 170 bpm, so a move on every beat would look frantic. `STAND` gives men who stand about an upright pose.

## What is rough

- The men's hands are stiff and their mouths do not move. The women share one head in four versions and have no leathers, so Gemma wears a red top and black trousers.
- There are two dances for the women and two for the men, so a long look shows the repeats.
- The three bikes are one model in three paint schemes. Gemma's own machine is not modelled.
- Lamps do not cast shadows apart from the deck and the corridor wall; people and furniture have only a blob under them.
- The camera can still clip the mesh of the machine room. It comes right up to the player in tight places, and he fades as it does (`solid()`).
- The strip curtain parts round the player; strips between him and the camera thin out. See-through surfaces are not sorted against each other.
- No one speaks, and Gemma does nothing when you arrive except trigger the end card.

The bike mesh is the project's own. Head, body and hair meshes of the character: Vincent Freelance, "Realtime male Fashion Hair collection 07" (CC-BY). The women's head, body and hair are Vincent Freelance's as well (CC-BY), their skeleton and walk weights from the same Quaternius library (CC0). Animation: Quaternius Universal Animation Library (CC0). The men: Microsoft Rocketbox, (c) 2020 Microsoft, and the VALID avatar library, (c) 2022 Tiffany Do, both MIT; the full texts are in `media/LICENSES-men.txt` and inside the page.

**Talks.** Everybody who speaks is in the room: the doorman across the steps (he moves aside after "Go on."), Theo by the caged machines, and by the bikes Gemma, Marcus, Aria (as in Altair) and, from the cue `theo-walks-up`, Theo. `cast('GEMMA')` finds them; `gather`, `converse` and `disperse` in `siberia.js` run a talk. The camera is `../altair-one/frame.js`: it looks at the speaker over the listener's shoulder and glides, never cuts. `build.py` packs Theo alone out of the school cast (`only()`, about 19,000 vertices) and gives his hair, eyes and small things their own branches in the character shader (kind 2.2).
