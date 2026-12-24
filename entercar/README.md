# Getting into and out of the Porsche

Eli walks up to the race's own red 911, gets in, the lamps come on and the scene hands over. The same the other way round for arriving somewhere.
`The-13th-Sign-Enter-Car.html` is a test scene that opens straight from disk (walk to the driver's door, E, E again to get out; `#from=car` starts in the seat).

| file | what |
|---|---|
| `entercar.js` | the whole feature, one plain script: `EnterCar({...})` |
| `media/porsche.bin`, `.json` | the race car, cut into `body` and `door`, with a door card, sill, floor, pedals and seats added. 16 bytes a vertex: position (shorts, metres x 9000), normal (bytes), pad, r g b kind at offset 10 |
| `media/entercar.anim`, `.json` | clips `carin` and `carout` (3.6 s each, 30 fps, same 19 bones as the hero), door angle per frame, marks, events, camera shots |
| `media/hero.*` | copy of the on-foot hero for the demo, with the two clips appended |
| `src/` | `porsche_door.py` (mesh), `rig.py` + `clips.py` (movement and cameras), `clear.py` (clearance check), `append_clips.py` |
| `shots/` | `enter-car.mp4`, `frames.jpg` (every stage, three angles), `contact-sheet.jpg` |

Rebuild: `python3 src/porsche_door.py; python3 src/clips.py; python3 build.py`. **Then rebuild every scene that uses it**: they copy `media/` in at build time.
motion-interior (23 Dec): the cabin (seats, dash and gauges, wheel, console, trims) is `../cars/src/cabin911.py`'s, the same one the race rig has; the exterior and door cut are still made from the rig of git `d5fd848`: `mkdir -p /tmp/rig0; for f in 3d.dat parts.json; do git show d5fd848:game/media/$f > /tmp/rig0/$f; done; EC_RIG=/tmp/rig0 python3 src/porsche_door.py` (the later rig would move the cut). `EC_OLDCABIN=1` with that rig gives back the old `porsche.bin` byte for byte.

## Merging into an on-foot scene

Both the courtyard and the Altair street already do all of this; the list is for checking them and for the next scene.

1. **Build script.** Append `entercar.anim` to the hero's anim bytes, and for `in` and `out` set `clips[clip]=[framesBefore+first,frames]`, `dur[clip]=dur` (or run `src/append_clips.py <media folder>` once). Pack `porsche.bin` as `DATA.car`, `entercar.json` as `DATA.ecar`, and put `entercar.js` before the scene's script.
2. **Set up**, after the hero's clips and the GL context exist:
   `CAR=EnterCar({x,y,z,h,data:DATA.ecar,clips:info.clips,onSeated,onOut,on})`, then `CAR.mesh(gl,bytes,loc)`. `h` is the engine's heading (0 = +y, PI/2 = +x). Do not draw the old parked 911 in that place.
3. **`setPose(c)`**, last line: `if(c===player)CAR.pose(pose,ANIM)`.
4. **`update(dt)`**: skip the player's own movement and collision while `CAR.busy`; after it, before characters are animated, `CAR.update(dt,player,useTapped)`.
5. **`camera()`**, first line: `const cc=CAR.camera();if(cc)return cc;`. Also do not hide the player for being near the camera while `CAR.busy`.
6. **Drawing** with the car shader: `CAR.draw(gl,modelUniform,'opaque')` with the solid things, `'glass'` with the blended ones.
7. **Lamps**: `CAR.lit` = `{head,tail,dome}` 0..1 for the shader (kinds 6 tail, 7 head); `CAR.glows` are halos; `CAR.lights` are four lamps `{p,c,i}`.
8. **Foot shadow**: use `CAR.at(player)` instead of the player's x, y.
9. Leave about 1.3 m free on the driver's side and nothing within 3.6 m that the cameras could stand in.

| | courtyard | Altair street |
|---|---|---|
| `mesh` loc | `{p:0,n:1,c:2,unitPos:true,unitColour:true}` | none (defaults 0, 1, 3) |
| place | `PORSCHE` in `layout.js` | `CARPOS` in `street.js` |
| paint | `paint` = -1,0,0 (the race's own) | `tint`: use **1.1,.80,.55** for the race's red; the present .82,.72,.78 goes pink |
| start | `CAR.near(p)` or near the door + E -> `CAR.getIn(p)` | `CAR.sit(p)`, then `CAR.getOut(p)` |
| end | `CAR.state==='seated'` -> the scene's own fade | `onOut(p)` gives the player back |

## Options and calls

`stay` (E gets him out again), `hold` (seconds seated before the hand-off, 1.3), `onSeated(p,car)`, `onOut(p,car)`, `on(name)` for sound (`latch open slam ignition off`), `shots` (replace the cameras, car space), `label`, `labelOut`.
`getIn(p) getOut(p) sit(p) reset(p) near(p) prompt()`; engines with a use-spot list can push `CAR.spot`.
With `#next=<page>` in the address the screen fades and goes there once he is seated. Only relative addresses are followed.
