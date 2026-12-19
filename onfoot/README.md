# On-foot engine: Phase 3 moves

`The-13th-Sign-Onfoot-Test.html` is the North Hall scene on the extended on-foot engine. It is the test level for crouching, using things, doors, sitting, picking up and stairs. Build it with `python3 build.py`.

**Controls.** W A S D move, Shift run, C crouch (gamepad B), E use (gamepad A), arrows or mouse to look. Gamepad run moved to X / right trigger / left stick click.

## What a scene section can now call

All of these are optional. A scene written for the earlier engine runs unchanged.

| Call | What it does |
| --- | --- |
| `spot({x,y,r,label,face,action,...})` | Adds a place the player can use (same as pushing onto `INTERACT`). The prompt "E label" shows when he is within `r` (default 1 m) and roughly facing it. |
| `door({x,y,side,width,opensIn,locked,label,...})` | A hinged door in a wall, with its own spot. Returns the door object. |
| `part(()=>{ box(...); ... })` | Builds geometry that is kept apart from the fixed hall, so it can be hidden (`.hide=1`) or moved (`.move(matrix4x4)`). |

### Spots

- `action:'use'` plays the reach-out clip; `on(spot,player)` is called at the moment of contact. `once:1` removes the spot afterwards.
- `action:'pickup'` plays the pick-up clip. `item:` a `part(...)` that disappears when the hand reaches it. `low:1` bends him down for things below table height (a coffee table).
- `action:'sit'`: `x,y` is where his feet are when seated (the front edge of the seat) and `face` the heading he faces when seated (0 is +y, PI/2 is +x). He walks to a point 0.34 m in front (or `stand:[x,y]`), turns, steps back and sits; any move key stands him up. `talk:1` uses the talking sit loop.
- `action:` a function `(spot,player)=>{...}` for anything else; inside it `act('interact',{face,hit,on})` plays a one-shot.
- Other fields: `stand:[x,y]` where to stand, `reach` how close to walk (default 0.6), `look:[x,y]` the point he must be facing, `arc` how wide "facing" is (default 1.25 rad), `clip`, `rate`, `hit` to change the clip or its timing, `z` the floor height of the spot.
- `label` may be a getter if the text changes.

### Doors

`door({x:HW, y:15, side:'+x', label:'room 202'})`

- `x,y` is the middle of the doorway on the wall line; `side` is the way through the door from the player's side: `'+x'`, `'-x'`, `'+y'` or `'-y'`.
- Give the wall's `run()` a gap for it (`[y-.56,y+.56]`). The wallpaper is cut automatically.
- Options: `width` (0.92), `height` (2.1), `hinge:'left'|'right'` as seen from the player's side, `opensIn` (true), `locked`, `open` (starts open), `angle`, `frame:false` if the scene draws its own architrave, `plate:[u0,v0,u1,v1]` a number plate from the picture atlas, `room:false` for no room behind, `depth`, `roomWidth`, `roomHeight`, `window:false`, `furnish:false`, `on(door,player)` called when it is opened or closed.
- While open, the player can walk about a metre into the doorway. `d.locked`, `d.to` (0 or 1) and `d.open` (0 to 1) can be set from scene code.
- Each door with a window adds one `moon()` patch.

### Materials

61 to 64 are taken by the dark room (shell, wood, cloth, linen).

## State other systems can read

- `player.crouch`, `player.cr` (0 to 1), `player.height` (1.86 standing, 1.25 crouched)
- `player.noise`: 0 still or crouched, 1 walking, 2 running
- `player.busy`, `player.mode` (`''`, `go`, `turn`, `act`, `back`, `sitin`, `sit`, `sitout`, `leave`), `player.sitting`
- `window.SCENE`: `{player,npcs,spots,doors,parts,AREAS,BOXES,CAM,floorZ,ground,act,layer,useSpot,clips}`
- If `window.Stealth` exists, `Stealth.update(dt,player)` is called every frame and `Stealth.guards` (objects with `x,y,h` and optionally `v,z,crouch,clip` and the five colour fields) are animated and drawn as characters.

## Clips

`src/d2_ual.py` now also writes `crouch`, `crouchw`, `sitin`, `sitout`, `sittalk`, `interact`, `pickup`, `push`, `jump`, `land`. The first eight clips are byte for byte what they were. NPCs can use `clip:'sittalk'` or `crouch:true`. `layer(character,'clip',{loop,in,out,rate})` plays any clip over a character.

The library has no turning clip and no slower jog: he steps on the spot while he turns, and the jog is the same clip as before. `push` is a heavy two-handed shove, so doors use `interact`. `jump` and `land` are exported but not bound to a key.

## Test hook additions

`demo.shot({key:'e'|'c', crouch:0|1, clip:'name', ph:0..1, hud:1, size:[w,h], job:0})` and `demo.info()`.

## Test scripts

- `reel.mjs` records every move in sequence (frames to `OUT`, then ffmpeg at 30 fps); the result is `shots/moves.mp4`, with six stills in `shots/moves.jpg`.
- `seq.mjs` runs a JSON list of `demo.shot` steps (`SEQ`, `BASE`, `OUT` in the environment) and prints `demo.info()` after each named step.
- While seated the follow camera comes round to the player's front unless the mouse was moved in the last second.
