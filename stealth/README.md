# Stealth: sneaking past the faculty

A self-contained sneaking and detection system for the on-foot scenes of The 13th Sign. Plain ES2020, no dependencies, no build step. It knows nothing about rendering: the engine gives it the player's position each frame and gets back where every guard is, what they are doing and how close the player is to being caught.

| File | What it is |
|---|---|
| `stealth.js` | The system. Defines `window.Stealth` (and is `require()`-able in node). |
| `friday.js` | Friday's two North Hall set-ups as data: `Stealth.FRIDAY.sneakOut` (10:47 PM) and `Stealth.FRIDAY.goingHome` (3:15 AM), with scripted example runs. These are for the old, empty floor and are what the tests run on. **The live set-up for the furnished hall is `../dorm/night.js`.** |
| `debug.html` | Top-down simulator. Open it from disk; play with W A S D, Shift, C. |
| `test.mjs` | `node test.mjs` — 81 checks. |

It uses the on-foot engine's conventions exactly: metres, Z up, a character is `{x, y, h, v}`, heading `h` has `sin(h)` = +x and `cos(h)` = +y, `AREAS` are rectangles `[x0,y0,x1,y1]` a character's centre may occupy, `BOXES` are furniture blockers of the same shape.

## Try it

Open `debug.html`. Keys: **W A S D** move, **Shift** run, **C** crouch, **click** throws a coin (a noise), **1** sneak out, **2** going home, **3** a yard with Pembroke, Briggs and Donnelly, **4** bare test rooms, **V** watch a scripted run (press again for the next one), **R** restart, **P** pause, **T** speed, **G** overlays.

What you see: each guard's unblocked field of view (coloured by state), the path he is following, a breadcrumb trail of where everyone has been, noise rings, a suspicion bar over each guard (the tick is where he stops and stares), the HUD meter and the arc round the player that points at whoever is looking. Green rectangles are hiding places. The cone is drawn for the player's current stance, so it shrinks when you crouch.

## How it plays

- **Sight.** A guard sees inside a cone (`range`, `half` angle). Crouching cuts his range to 60 %; darkness cuts it by up to half (a per-area light level). Walls block sight; furniture blocks sight only below its own height, so a sofa hides a crouched player and not a standing one. A player standing within 1.3 m is noticed even from behind; a crouched one is not.
- **The meter.** While a guard can see the player his suspicion fills: about a third of a second at arm's length, 3.5 s at the edge of his range. It drains when he cannot. At 0.3 he stops and stares (`suspicious`); at 1.0 he gives chase.
- **Hearing.** Running carries 9 m, walking 3.2 m, crouch-walking is silent, and a wall or closed door cuts that to 60 %. A guard who hears something walks to where the sound was and looks round. `Stealth.noise(x, y, radius)` is for everything else: a door, a dropped book, a thrown coin.
- **Hiding places.** Crouched and not running inside a `hides` rectangle, the player is unseen unless a guard comes within that hide's `reveal` distance with a clear view. A guard who watched him duck in is not fooled.
- **Chase.** Faster than the player's walk (1.35 m/s), slower than his run (4.0 m/s), except Coach Donnelly, who has to be lost round a corner. Chases are short: past `leash` metres or `chaseTime` seconds the guard gives up. Losing sight for more than 0.7 s sends him to the last place he saw the player, then into a `search` of a couple of nearby spots, then back to his patrol. A guard who starts a chase shouts, and others within 14 m come to look.
- **Caught** when a chasing guard is within 0.85 m. `onCaught(guard)` fires once; the guards freeze until the engine calls `Stealth.restore()`.

States: `patrol` → `suspicious` → (`investigate` | back to patrol) → `chase` → `search` → `return` → `patrol`, plus `caught`.

## Putting it in the engine

```html
<script src="../stealth/stealth.js"></script>
<script src="../stealth/friday.js"></script>
```
(or paste both files into the packed HTML ahead of the engine code; they only add `window.Stealth`).

```js
// once, after AREAS and BOXES exist
const F = Stealth.FRIDAY;
Stealth.init(F.make('sneakOut', {
  areas: AREAS, boxes: BOXES,                 // the engine's own arrays; leave these two out to use the copies in friday.js
  onCaught(g) { showLine(g.name, g.bark.text); fadeThen(() => { Stealth.restore(); movePlayerTo(checkpoint); }); },
  onBark(g, text, kind) { subtitle(g.name, text); },
  onSeen(g) { music('chase'); }, onLost(g) { music('calm'); }, onHeard(g, at) {},
}));
// one engine character per guard; the module then writes x, y, h, v into it every frame
const guardChars = Stealth.sim.guards.map(g => { const c = makeChar(g.x, g.y, g.h, LOOKS[3]); Stealth.bind(g.id, c); return c; });
chars.push(...guardChars);                    // so animate() and the draw loop pick them up

// in the key handler
if (e.code === 'KeyC') Stealth.toggleCrouch();

// in update(dt): the top speed comes from the module, so crouching slows him
const top = Stealth.speed(run) * m;           // instead of (run ? RUN : WALK) * m
// ... the engine moves and collides the player as it does now ...
const s = Stealth.update(dt, player);         // player is the engine's own {x, y, h, v}
hud.meter = s.detect.value;                   // 0..1
hud.arrow = s.detect.dir - camYaw;            // which way the danger is, relative to the camera
if (s.player.hidden && Stealth.checkpoint()) checkpoint = { x: player.x, y: player.y };   // refuses while anyone is alarmed
if (Stealth.util.inRect(F.sneakOut.goal, player.x, player.y)) sceneDone();
```

`animate(c, dt)` in dorm.js already blends idle, walk and run from `c.v`, so bound guards walk and run without more work. `g.clip` (`'idle' | 'walk' | 'run'`) is there for engines that pick clips by name. The engine's `collide()` pushes the player out of anything in `npcs`; add the guard characters to that loop if guards should be solid.

### What `Stealth.update(dt, player)` returns

One object, reused every frame:

| Field | Meaning |
|---|---|
| `guards[]` | The live guard objects. Read `id, name, x, y, h, v, clip, state, s` (suspicion 0..1), `sees`, `dist`, `bark` (`{text, kind}` for about 3 s after he speaks, else `null`), `viewRange`, `viewHalf`. Do not write to them. |
| `detect.value` | 0..1 for the HUD: the most alarmed guard's suspicion; 1 while hunted. |
| `detect.dir` | World heading from the player to that guard (subtract the camera yaw for a screen arrow). |
| `detect.guard`, `detect.dist` | Which guard, and how far. |
| `detect.level` | `'clear' \| 'hidden' \| 'noticed' \| 'suspicious' \| 'searching' \| 'hunted'`. |
| `player` | `{crouch, hidden, hide, noise, light, speed}`: stance, whether a hiding place is working (and its id), current noise radius in metres, light level where he stands, his walking top speed right now. |
| `caught` | The guard who caught him, or `null`. |

`player.crouch`, if the engine sets it on the object it passes in, overrides `setCrouch`. If `player.v` is missing the speed is worked out from the change in position.

### The rest of the API

| Call | Use |
|---|---|
| `Stealth.init(cfg)` / `Stealth.create(cfg)` | Start the one live simulation (`Stealth.sim`) / make a separate one (tests, previews). |
| `Stealth.setCrouch(on)`, `toggleCrouch()`, `Stealth.crouch` | Stance. |
| `Stealth.speed(run)` | Top speed the player should have now: 0.8 crouched, 1.35 walking, 4.0 running. |
| `Stealth.noise(x, y, radius, {kind})` | Any other sound. |
| `Stealth.bind(id, char)` | Drive an engine character from a guard. |
| `Stealth.checkpoint(force)`, `restore()`, `reset()`, `calm()` | Save the guards' state (only when nobody is alarmed, unless forced); put it back after a catch; back to the very start; is everyone calm. |
| `Stealth.setDoor(id, open)` | Doors in `cfg.doors` block sight and muffle sound while closed. |
| `Stealth.cone(guard, n)` | The unblocked part of a guard's view as a fan of points, for a minimap. |
| `sim.world.los(ax, ay, az, bx, by, bz)`, `.path(ax, ay, bx, by)`, `.lightAt(x, y)`, `.hideAt(x, y)` | The geometry, if the engine wants it for anything else (NPCs finding their way, for one). |

Callbacks in `cfg`: `onNotice(g)` (stops and stares), `onSeen(g)` (chase begins), `onHeard(g, {x, y, kind})`, `onLost(g)` (gives up), `onCaught(g)`, `onBark(g, text, kind)`, `onState(g, from, to)`, `onWaypoint(g, waypoint, index)`, `onRouteEnd(g)` (a `loop: 'once'` route finished).

## Describing a place

```js
{
  areas: AREAS, boxes: BOXES,
  sight: [[x0,y0,x1,y1], ...],          // optional: the real rooms, wall to wall. Default: the areas grown by sightPad (0.3)
  sightBoxes: [[x0,y0,x1,y1,height]],   // optional: what blocks sight at its true size; no height = floor to ceiling.
                                        // Default: BOXES shrunk by 0.25, full height (or boxHeights[i])
  hides:  [{ id, name, rect, reveal }],
  lights: [{ rect, level }], ambient: 0.45,     // later entries win
  doors:  [{ id, a: [x,y], b: [x,y], open }],
  safe:   [[x0,y0,x1,y1]],              // where the player is allowed to be: guards who are not already chasing ignore him there
  player: { walk, run, crouch, runNoise, walkNoise, ... },   // overrides of Stealth.PLAYER
  options: { lightMin, muffle, shoutRadius, seed },          // overrides of Stealth.OPTIONS
  guards: [{
    who: 'caldwell',                    // preset: pembroke, caldwell, briggs, donnelly, finch, hargreaves, prefect
    id: 'caldwell', x, y, h,
    loop: 'loop' | 'pingpong' | 'once',
    route: [{ x, y, wait: seconds, face: heading, faceTo: [x,y], look: sweepRadians, lookPeriod, speed, tag }],
    // any field of Stealth.BASE can be overridden here: range, half, hearing, walkSpeed, chaseSpeed, leash, ...
  }],
}
```

A guard with no `route` stands at `x, y` facing `h` (and sweeps by `look`). Sight through walls is decided by `sight`; give the real room rectangles when you can, because the default (areas grown by 0.3 m) makes corners a little fatter than they are.

### The faculty

| `who` | Walk | Chase | Sees | Hears | Gives up after | Character |
|---|---|---|---|---|---|---|
| `pembroke` | 0.95 | 2.6 | 13 m, ±50° | ×1.0 | 12 m / 8 s | Slow, sharp-eyed, suspicion fills 30 % faster, searches longest. |
| `caldwell` | 1.1 | 3.1 | 11 m, ±55° | ×1.1 | 18 m / 9 s | The all-rounder. |
| `briggs` | 1.15 | 3.3 | 10 m, ±50° | ×1.1 | 22 m / 10 s | Flashlight: darkness does not help inside a ±24° beam. |
| `donnelly` | 1.5 | 4.6 (5.2 for 5 s) | 12 m, ±60° | ×0.8 | 70 m / 20 s | Cannot be outrun. Hard of hearing. |
| `finch` | 0.9 | 2.4 | 8 m, ±45° | ×2.2 | 10 m / 6 s | Hears a walk at 7 m. |
| `hargreaves` | 1.05 | 2.9 | 11 m, ±50° | ×1.0 | 16 m / 8 s | |
| `prefect` | 1.25 | 3.6 | 9 m, ±50° | ×1.0 | 20 m / 9 s | Quick, short-sighted, loses interest fast. |

Each has lines for `notice, heard, backup, seen, search, lost, dismiss, caught` in `Stealth.BARKS`. They are invented for this game; replace or extend them per scene with `barks:` on the guard.

## Friday on the North Hall floor (`friday.js`)

`Stealth.FRIDAY.make('sneakOut' | 'goingHome', extra)` returns a fresh config. The floor data (`engineAreas`, `boxes`, `sight`, `sightBoxes`, `hides`, `rooms`, `stairs`, `bedroom`) uses dorm.js' own numbers. `bayAreas` are two thin extra walkable strips that let the player press 20 cm into the window bays; the hiding rectangles also cover a player pressed against the wall at the bay mouth, so the bays work even if the engine does not add them.

**10:47 PM, sneak out.** Start at Eli's door (1.15, 36.5); goal `stairs`. Mrs. Caldwell walks the whole hall, steps into the common room between the columns and looks round, walks to the window end by Eli's door, then all the way down to look over the landing: one lap is about 69 s. A prefect, Ashby, idles at the landing window with his back to the stairs and every 24 s comes to the hall mouth for a 4 s look up the corridor. Two ways through, both in `FRIDAY.demos`:
- `sneakOut` (58 s, never noticed): run to the common room while she is far away, crouch behind the south sofa while she checks the room, leave the moment she has gone past up the hall, walk the corridor while Ashby is at his window, take the stairs behind his back.
- `sneakOutBay` (103 s): the same start, then sit in the south window bay while she walks past twice, and go when she is back up the hall and Ashby has just had his look.
- Standing still at the door gets Eli caught at about 40 s; walking down the middle of the hall at 16 s.

**3:15 AM, going home.** Start at the stair head; goal `bedroom` (Eli's door, room 209). Mr. Briggs works north door by door with his flashlight, stops twice to shine it back down the hall, and reaches 209 last at 69 s. `onRouteEnd` is the engine's cue that the player is too late. The way through (`demos.goingHome`, 65.5 s): south bay for the first look back, behind the sofa for the second, then crouch past behind him while he faces the doors opposite. The plan's text message says Briggs is doing the checks while its summary says "the supervisor"; change `who: 'briggs'` to `'caldwell'` in one place to swap.

## Checks

`node test.mjs` covers: line of sight through walls, round and over boxes and through doors; cone edges, range, crouch, darkness, the flashlight; hearing radii and muffling; pathfinding round the common-room columns and sofas, with a guard walked along each path to prove he never leaves the floor, enters furniture or stalls; every state transition; checkpoints; the faculty's speeds and lines; and the six scripted Friday runs (two that sneak through, one caught, for each set-up).

## Known limits

- Guards do not avoid each other or the engine's wandering students, and nothing here makes them solid to the player.
- One floor, flat: no stairs or vertical sight lines. Light is a level per rectangle, not real lamp falloff.
- Guards path through `doors` as if open; the engine has no enterable rooms yet, so door-opening was not built.
- The two Friday set-ups were tuned with scripted players in the debug view, not by a person with a controller in the 3D scene. Expect to adjust waits and `reveal` distances once it is playable in the engine.
- No climbing through windows, room inspections of the inside of a room, or disguise/permitted-hours logic beyond the simple `safe` rectangles.
