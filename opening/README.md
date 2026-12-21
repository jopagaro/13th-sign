# The opening: one walk from the desk to the Porsche

`The-13th-Sign-Opening.html` plays the first five steps of Friday (`classroom`, `hall`, `room`, `sneak`, `courtyard`) as one continuous walk: no page change, no loading
screen, no black between them. Getting into the Porsche hands over to Keep Up: the camera
rises off the car until the clock tower stands over the gatehouse roofs, which is the view the race opens on (`crane` in `main.js`, `OPEN` in `../routes/keep-up/build.js`; change them together).

    python3 build.py            # reads the scene folders beside this one, writes the page

The scenes are not copied here. `build.py` takes each scene's own source (`classroom/`, `dorm/`, `room/`, `courtyard/`) and changes it by exact pieces of text (`adapt.py`,
`adapt2.py`). Change a scene in its own folder, build that scene, then build this. If a piece it needs has changed, the build stops and names it. The hall's furniture, art
and Mrs. Caldwell come from the packed North Hall page, so build `dorm/` first.

| file | what it is |
|---|---|
| `shell.js` | the stage: one WebGL context, the scenes side by side, doorways, swinging doors, the hand-over, the camera at a door, picture size |
| `main.js` | the director: what opens when, the bed and the evening, missions and saves, what is loaded for each step and when it is given back |
| `lobby.js` | the ground floor of North Hall and the lower stairs, built in the hall's own scene with its own pieces |
| `afternoon.js` | the errand, the library's doors and people, the Regents, Darius and Theo, what is said in passing |
| `backstair/` | the green door in the quad and the stair behind it, up to the corridor by 207 |
| `day.js` | the light in Room 207 at any hour from 3:30 PM to 10:38 PM |
| `roomshade.js`, `fast.py` | the same shadows as in the scenes, made cheaper |

**A doorway** is one opening as two scenes see it. While its door is open, the scene beyond is drawn first, inside the opening only, and the scene the camera is in is drawn
over it. When he steps through, place, speed, stride, keys and camera go over to the other scene. One door is open at a time; it shuts when he and the camera are through.

**Who draws the people.** All scenes share one mesh, one picture and one set of clips for the student figure (`SHARED` in `shell.js`: `heroVao`, `heroAtlas`, and `drawHero`, which
also fades him at a doorway). A new body goes in there; each scene still poses it and lights it with its own character program (`setPose`, `charPr`).

**The bed and the evening.** In Room 207 by day E anywhere in the room sends him to the bed, round the furniture. Twenty seconds without a key or the mouse do the same. A movement
key on the way stops him at once. Then the light goes from 3:30 PM to 10:38 PM in about seven seconds. Once a player has seen that (`localStorage` `s13-evening`), E hurries it along.

**The afternoon** (`afternoon.js`, words in `../writing/friday-afternoon/SCRIPT.md`). 3:32 to 3:50 PM, inside the step `hall` and optional: Tucker at the foot of the tower
stair, the library (`wing/library.js`), the four Regents in the quad, the green door and the back stair (`backstair/`). It hangs on `HOOKS` in `main.js` (`connect`, `start`, `step`,
`crossed`). It keeps `lib.book`, `lib.met` and `shortcut.back` in the save, and the `dlg.<id>` flag of every conversation. Two noises in the library (running, the pale boards of the
gallery) get a word from the desk; the third puts him out. If the errand was left undone, Charlie's texts are on the phone at 10:38. The people in the quad are added by day only.
Tucker, Elliot, Mrs. Finch, Max, Louis, Gus and Jasper are played by others from the cast until their looks are chosen: `../art/look/afternoon-proposals/`.

**Picture size.** Behind the loading card the costliest views are drawn a few times and timed (`measure()`); that sets the size for the whole walk, up to 4.2 million points.
Changing the size takes about a tenth of a second, so it is only made smaller, or put back, while he stands still, unless a great many frames come late.

**Memory.** The classroom is deleted when its door has shut behind him, Room 207 when he is on the stairs at night, North Hall when the front doors have shut. The courtyard's
working pictures are made on the lower stairs.

**Start at a step:** `#m=friday&s=hall` (or `classroom`, `room`, `sneak`, `courtyard`). Saves and Continue land on the same steps.

## Returning after Going Home

`#m=friday&s=service-entrance` starts in the parked Porsche. Walk through the arch, turn left and look for a single lantern over the service entrance on the west wall. That door opens beside the stairs. The main double doors farther along the wall still work. Climb both flights and get past Mrs. Caldwell. She is doing the room checks up the hall in door order (201, 204, 202, 203, 205, 206), four seconds at each, and never turns back towards the stairs. If she sees him, or hears him running, she sends him to 207 and walks there ahead of him. Crouched (C) and on the far side of the hall from the door she is at, he gets by; standing, he does not. If he lost the race home she is already waiting at 207. Room 207 opens as you approach. Inside, move away from the door and press E to go to bed. `#m=friday&s=bed` resumes inside the room.

`return.js` sets up the rounds and chooses the ending. Losing Going Home or being caught changes the room check to the demerit version. The phone ending belongs to the campaign. Theo speaks off camera, and Eli sits on the bed during the check.
