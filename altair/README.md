# Altair: the lounge walking demo

Open `The-13th-Sign-Altair.html` in Chrome or Safari. It is one file and runs from disk.

![the bar from across the room](shots/c-front.jpg)
![along the counter](shots/d-long.jpg)
![walking the bar](shots/g-walk.jpg)

More stills are in `shots/` (`contact.jpg` shows six at once); `shots/walk.mp4` is the walk from the doors to the bar.

**What it is.** 23:20, after the race down the ridge. You come in through the heavy doors, find Vera's friends at the bar, and they send you on to Aria. Walk up to her, the two of you talk, and you leave together. Plan: `docs/CAMPAIGN.md`, section 6, "ALTAIR".

**Controls.** W A S D to move, Shift to run, click to look with the mouse (Esc frees it), or drag, or the arrow keys. Space, E, Enter or a click hurries the talking. R to restart at the end. A gamepad works.

**Scene hand-off.** `The-13th-Sign-Altair.html#next=<relative url>` fades to black and goes to that address when the talk with Aria is over; without it the end card shows. `#from=<scene>`, or arriving with a `next=`, skips the title card. `../altair-street/` leads here through the same doors.

## Playing through to Aries

From PLAY.html choose **Altair to Room 207** for a separate run that leaves Continue intact.
After meeting the friends, cross the aisle to Vera and press E before approaching Aria.
The conversation changes what Eli tells Charlie later. Follow Aria out, walk around the front of
the Porsche and press E at the driver's door.

From the game root, `LIVE=1 node game/launch.mjs PLAY.html altair/walk-check.js` tests this path
in a fresh, muted browser profile. It uses keyboard input and checks that both conversations
survive the trip to Aries. The launcher creates a test profile in the working directory.

## The room

Almost all of it is black. What you see, you see by a few lights and their reflections.

- **Vestibule** (y -4.6 to 0). The inside of the doors you came through from the street: two heavy black leaves with cobalt light escaping round them, steel frame, long pulls; a line of light along the foot of each wall, the name on one side and the number 13 on the other.
- **The bar** (right of the walkway, 11.6 m long). The counter is a glass-topped case. Inside it, on a black mirror, stand about 175 stacks of glass plates of different sizes and heights, lit from within so their edges glow pale green-white: a model city, with Port Aurelia's suspension bridge near where Vera's friends stand. Each plate is real geometry; a second copy of every stack hangs upside down below the mirror so the reflection is true.
- **The back bar.** Two wide recesses in a black wall with a black pier between them. Each is washed in cobalt from a strip hidden behind the fascia at the top; the frosted glass front of the shelf glows blue-white in soft pools; the rear wall is black and studded with small glass blocks. On the glass shelf: stemware in ranks and two clusters of amber and red bottles, the only warm things in the room besides the pinlights and candles.
- **Booths** (left). Four recesses with curved, channelled black leather banquettes, a black glass table and one candle each. Glowing glass blocks on the piers and back walls.
- **The lounge** (far end, two steps up). Button-tufted sofas, swivel tub chairs, glass tables, a DJ behind a wall of small lights that rise and fall with the beat. The end wall and the right wall are glass, floor to ceiling: Port Aurelia's harbour at night, with the suspension bridge, the far shore, the water and a few towers close by. The room reflects faintly in the end window.
- **Light and air.** Low black ceiling with sparse warm pinlights, each with a faint cone in the haze; four slow moving beams that drift between cobalt, violet and azure; blue haze along the bar; headlights from the street sweeping the ceiling by the entrance every few seconds.
- **People.** 32: 25 women in 13 looks (four faces, five outfits, eight hairstyles) and seven men, each with his own face and clothes, placed so that neighbours differ: two bartenders, Vera's two friends, Aria alone at the bar in the only champagne silk in the room, Vera watching from a pier across from her, dancers in time with the music, and guests talking, drinking and sitting in the booths, on the stools and sofas and at the window.
- **Sound.** Sound13's `altair` cue (liquid drum and bass, 174 BPM): muffled in the vestibule, opening up as you come through, with the crowd; it dips under speech. The lights follow its beat.

## How it is built

- `altair.js`: the on-foot engine from `dorm/` with a new scene. `build.py` packs `altair.html`, `altair.js` and `media/` (the hero, copied from `dorm/media`) into the single HTML file.
- The scene section runs from `// ---------- layout ----------` to the line that starts `const hallCount=`. It holds the geometry, lights, pinlights, the cast, `AREAS`/`BOXES`/`CAM`/`floorZ`, `START`, `GOAL`, and the hooks `sceneTick`, `sceneArt`, `sceneInit`.
- Sections marked `seat_` (stools, banquettes, sofas, chairs) and `bw_` (bottles, glasses, bar tools) are the furniture and the bar. Materials 31 and up are new: black lacquer (31, 53, 59, 61), blended glass (32), black glass (33), glass plate (34), candle (35), frosted shelf front (36), recess wall and soffit (37, 38), cobalt line (39), black leather (40, 65), polished stone floor (41, 58), carpet (42), ceiling with pinlights (43), street window (47), window wall (48), side window (67), goal ring (49), bridge cable (51), lit glass shelf (52), wall glass block (54), stemware (55), bottle (56), glass edge (62), lit ledge (63), dark metal (64).
- **Reflections.** Each frame the room is drawn three times: upside down into a half-size texture that the floor shows, smeared a little; mirrored in the far wall into a half-size texture for the window glass (skipped when the camera looks away from it); then for real. Glass, lacquer and the ceiling use a cheaper trick: the reflected ray is followed to the back bar wall or to the ceiling and the known pattern of light there is looked up.
- **Light.** 12 point lights, 13 strip lights (each optionally shadowed by one straight edge), 4 moving spots. The pinlights are two small pictures drawn at load: sharp dots for the ceiling and its reflections, soft pools for the light they throw down.
- **The view** is painted once at load by `paintCity()` into a 4096 x 1024 picture, 240 degrees round, and looked up by direction, so it slides as you move. The shader moves the water and blinks the beacons.
- **Speed.** A depth-only pass first, lighter meshes for people more than 2.6 m away and in reflections, all glows in one draw call. About 14 ms a frame at 1920 x 1080 and 9 ms at 1280 x 720 on an Apple M5. `pace()` lowers the resolution if a machine cannot keep up.
- **The women** are a second model with its own skeleton (42 bones), clips, outfits and shading, packed from the local character sources by `build.py`. **The men** are a third, in the same format, in `media/m.*`. `crowd.js` loads and draws both and `crowd.glsl.js` shades them; `build.py` puts the two files where `altair.js` names them. Do not run `patch_engine.py` or `apply_scene.py` on this folder again. Hair stays at full detail out to 12 m (the `hairLod` argument of `drawWoman`), since the lighter meshes lose strands. The hero's model key is `eli`. In `CAST`, `wc` is the clip she plays and `wz` her height; `man` names one of the men's looks, `face` swaps his head, and `wx`, `wy` move him onto the seat; every sitting clip has its origin at the feet, not the seat. Without the model files everyone falls back to the hero.
- **Faces** get a warm key light from the side in the talking shots (`KEYS`).

## Checking it

`shots.mjs` takes stills and `clip.mjs` records the walk from the doors to the bar, in headless Chrome through `game/launch.mjs`:

    SHOTS="$(cat views.json)" OUT=shots node ../game/launch.mjs The-13th-Sign-Altair.html shots.mjs
    OUT=frames node ../game/launch.mjs The-13th-Sign-Altair.html clip.mjs

`views.json` is the list of camera positions for the stills. `clip.mjs` reads `STEP` (sixtieths of a second between frames, default 5) and `SIZE` (default `640x360`).

Run them from a scratch folder, not from here: the browser leaves a `testprofile` folder where it starts.

## What is rough

- The women's faces are smooth close up. Only four faces, so in a full view some recur. The men's hands are stiff.
- Vera has her own face, hair and cream racing jacket (look `vera`); her hands are bare. Mouths do not move.
- The page is about 31 MB with the women in it.
- No voices: the lines are subtitles. The doors do not open; you start just inside them.
- Reflections in the counter glass and lacquer show the back bar and the pinlights, not people.
- Light casts no real shadows; candles shine through bench backs.
- The small mirror in the back wall is painted, not a true reflection.
- Not tried on a phone or an older machine.
- Nobody has judged the music in the room by ear yet.

## Credits

Head, body and hair models: Vincent Freelance, CC BY (also named on the end card). Skeleton, skin weights and some clips: Quaternius Universal Animation Library, CC0. The men: Microsoft Rocketbox, (c) 2020 Microsoft, and the VALID avatar library, (c) 2022 Tiffany Do, both MIT; the full texts are in `media/LICENSES-men.txt` and inside the page.

## In the run

As the mission step `altair`, the last scene of the run. Vera's friends and Aria are its two tasks. "She said almost." is only said if he lost the race. After Aria's last line it goes black, Charlie's texts arrive, and the last card comes up (`missionMeta.friday.end` in `../systems/friday.js`). Look for `inRun()`.

**In the joined page (`../altair-one`)** all talks start with E and use the gold box: Vera's friends, Vera, Aria, and the talk by the cars. `altair-one/frame.js` is the talking camera and `converse` in `night.js` runs a talk; the captions and the fixed shots here (`say`, `SHOTS`) remain for this folder's own page and for the few words on the way out. Aria walks beside Eli (`mate`), and one behind the other only where the way is too narrow. Dancers give way to him (`aside`). Glasses in people's hands are drawn last, blended.
