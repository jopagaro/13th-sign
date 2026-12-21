# The 13th Sign · game systems (`Sign13`)

One dependency-free script that gives every scene page the same mission flow, scene-to-scene
transitions, dialogue box, phone and save game. Plain ES2020, no modules, no build step; the CSS is
injected by the script. Works from `file://`.

| File | What it is |
|---|---|
| `sign13.js` | The library. Exposes `window.Sign13`. |
| `friday.js` | All of Friday (CAMPAIGN.md section 9) as mission data. |
| `dialogue-friday.js` | The classroom dialogue, the dorm lines and the text threads, as data. |
| `demo.html` | Test page: a placeholder scene that can stand in for every Friday step. |
| `test.mjs` | `node test.mjs` runs the unit tests of the logic (mission, save, dialogue, phone, input). |

## Adding it to a scene

Four lines. After the scene's HUD markup:

```html
<script src="../systems/sign13.js"></script><script src="../systems/friday.js"></script><script src="../systems/dialogue-friday.js"></script>
<script>Sign13.boot();</script>
```

In the scene's `update(dt)`, do not move the player or the camera while the systems layer has the screen:

```js
if (Sign13.busy) return;            // a dialogue, the phone or a fade is up
```

Where the player reaches the scene's exit (this replaces the hand-written `#next=` check):

```js
if (!Sign13.goal()) showEndCard();  // true: Sign13 fades out and loads the next scene
```

That is the whole integration. Everything below is optional.

- The UI is attached to `#stage` if the page has one (the 16:9 box every scene uses), otherwise to
  `<body>`. Pass `Sign13.boot({ mount: element })` to choose.
- The data scripts may be loaded before or after `sign13.js`, but before `Sign13.boot()`.
- For a single-file build, paste the three scripts inline in the same order; nothing else changes.
- `Sign13.boot({ manual: true })` stops the step's `onEnter` from running, for a scene that wants to
  start the dialogue and the texts itself at the right moment (see "Driving it yourself").
- If the scene is opened on its own, with no mission and no `#next=`, `Sign13.goal()` returns
  `false` and the scene shows its own end card exactly as before.
- A scene with its own title screen should skip it when it is part of a mission:
  `if (Sign13.mission.here) startPlaying();` right after `Sign13.boot()`. The chapter card and the
  fade-in take its place.
- Sign13's layer sits at `z-index: 40` inside the stage, above the scene's HUD and end card. The
  objective banner is on the right edge below the top HUD line; the phone and its Tab hint use the
  bottom right corner; the dialogue box is centred at the bottom.

## How a mission moves between pages

A mission is an array of steps in `Sign13Data.missions`. Each step names the page that plays it.

```js
{ id: 'room', scene: '../opening/The-13th-Sign-Opening.html', mode: 'onfoot',   // 'onfoot' | 'drive' | 'race' | 'cine'
  title: 'Front Gates', time: '22:38', loc: 'academy',
  objective: 'Sneak out of North Hall',       // string, or S => string
  tasks: [{ id: 'aria', text: 'Meet Aria' }], // optional checklist
  onEnter(S, { first }) { ... },              // when the step begins on its page
  done(S) { return ... },                     // optional; default is "goal() was called and no task is left"
  todo: true }                                // no scene yet: skipped with a "not built yet" card
```

When a step finishes, Sign13 saves, fades to black and opens the next step's page as

```
../opening/The-13th-Sign-Opening.html#m=friday&s=room&sv=<save>&next=../routes/keep-up/The-13th-Sign-Keep-Up.html
```

- `m` and `s` name the mission and step. On arrival the hash wins over any stored save.
- `sv` is the whole save, base64url. It is always sent with a page change, and `Sign13.boot()` keeps
  whichever of it and `localStorage` was written last. So the game survives all three ways browsers
  treat `file://`: one shared `localStorage`, one per file, or none at all. When `localStorage`
  cannot be used the save is also kept in the hash while playing, so a reload restores it
  (`Sign13.storageMode` is then `'hash'`).
- `next` is the next playable scene, for a scene that has not been integrated and still follows the
  plain `#next=` convention.
- `scene` is written from the game's root as `../folder/page.html`, or `../routes/road/page.html` for a page
  two folders deep. Sign13 turns it into the right address from the page it is on.
- A page opened by hand carries on with the saved run only if it is the saved step's own page. With `#alone`
  in the address it never reads or writes the save; `PLAY.html`'s list of single scenes uses that.
- Two steps in a row on the same page change in place, with no reload.

## Joins: the next page without black

When a step ends and the next step lives on another page (and nothing is skipped between them), `Sign13` does not fade to black.
It copies the page's last picture (`Sign13.join.grab()`, every visible scene canvas, read in the same task the scene draws it), keeps it in
`sessionStorage` under `s13.held` and opens the next page with `j=<step>` in the address. `held.js` is put at the very top of every packed
page by the builders (`racekit/pack.py`, `opening/build.py`, `altair-one/build.py`, `siberia/build.py`). It shows that picture at once, in
the 16:9 box, slowly moving toward the step's `join.focus` (a CSS animation, so it moves while the page loads). The arriving page skips its
black and its card on black; once `window.ready` is true and two frames are drawn, the held picture fades out over 0.9 s through the live one
(`Sign13.join.release()`; a page that wants to choose the moment sets `Sign13.join.wait = true`).

In the Mac app the page being left posts `{go}` to the app instead. The app loads the next page in a second view under it. The old page keeps
drawing and its canvases move toward `join.focus` until the new page posts `{ready}`. Then the app crossfades the two views over 0.9 s and closes the old one.

Per step, in the mission data: `join: { focus: [x, y], push, secs }` (see `friday.js`). Races do not fade at the kerb while a join is under way
(`racekit/ui.js`, `joinOut`). In the opening the camera rises over the Porsche before it hands over (`opening/main.js`, `crane`).

## What is played: the run, the opening clip and the last card

`PLAY.html` has "Play from the start" (a new game), "Continue" (shown when a run is saved) and the single scenes.

**The run.** Friday runs from English class to Room 207 at 4:05 AM. All four races let Eli continue
after a loss. The flags `race.won`, `aries.won`, `gemini.won` and `home.won` hold each result.
Arriving late or getting caught in the hall changes the room check. Vera's last texts precede the credits.

**The opening.** `classroom`, `hall`, `room`, `sneak` and `courtyard` are all played on `../opening/The-13th-Sign-Opening.html`,
one walk without a page change. Saves hold the step, not the page, so older ones go on there. The pages in `classroom/`,
`dorm/`, `room/` and `courtyard/` are for opening one scene alone.

**The opening clip.** Put the video at `cutscenes/opening.mp4` (beside `PLAY.html`; H.264 and AAC, 16:9; the path is
`missionMeta.friday.clip` in `friday.js`). "Play from the start" plays it first, with sound; Enter, Space, Esc, E or a click skips
it. It then cuts to the classroom with Eli on his feet beside his desk and the conversation already had, as in the clip's last
picture (A26), and without the card "The New Boy", which the clip carries itself. With no file, or one that will not play,
the run starts in the classroom and the conversation is played there.

Friday's steps (`friday.js`): `classroom`, `hall`, `room`, `sneak`, `courtyard`, `keep-up`,
`altair-street`, `altair`, `leaving`, `aries`, `cruise`, `siberia`, `gemini`, `going-home`, `race-home`,
`service-entrance`, `bed`.

The Marlowe Street and Altair steps share a page. Walking through the same physical door progresses the story in both directions. The two Siberia visits reuse its club page. The last two steps share
the opening page. On the way back the lantern marks the service door beside the stairs. The main doors remain open to players too.
Travel between separate files still involves page loads.

Run `node systems/test.mjs` and `node routes/road-story.test.cjs` from the game root.
Add `--drive` to the road test to run all five routes through departure, including both outcomes of each race.
`altair-one/walk-check.js` exercises the joined club route through Aries with keyboard events.
Edit the second half in `writing/friday-part-two/*.json`, run its `make.py`, and copy the resulting
`dialogue-friday-two.js` to `systems/` before rebuilding pages. Each packed HTML includes its own scripts.

A page that is named before it exists goes in `NOT_BUILT_YET` (now empty) and is skipped until its
name is taken out. To try such a step, set `Sign13.config.skipTodo = false`:
todo steps that name a scene are then played, and only the ones with no scene are skipped.

## API

### Boot, state, save

| Call | Does |
|---|---|
| `Sign13.boot(opts)` | Restore the save, work out the step for this page, show the objective, fade in. `opts`: `manual`, `fadeIn:false`, `mount`, `config:{}`. |
| `Sign13.busy` | `true` while a dialogue is playing, the phone is open or a fade is running. |
| `Sign13.goal()` | The player reached the exit. Returns `true` if Sign13 handles it. |
| `Sign13.save()` | Write the save. Returns the JSON blob (mission step, time of day, flags, outfit, vehicle, texts). |
| `Sign13.load(blob?)` | Read the save back (or import a blob). Returns `true` if one was loaded. |
| `Sign13.reset()` | Wipe the save. |
| `Sign13.flag(name)` / `Sign13.flag(name, value)` | Read / write a flag (saved with the next `save()`). |
| `Sign13.once(name)` | `true` the first time, `false` after. |
| `Sign13.outfit(id?)`, `Sign13.vehicle(id?)` | Read, or set and save. Emits `outfit` / `vehicle`. |
| `Sign13.state` | The live save object (read it; change it through the calls above). |
| `Sign13.storageMode` | `'localStorage'` or `'hash'`. |
| `Sign13.on(event, fn)` | `step`, `complete`, `finished`, `travel`, `line`, `dialogue:start`, `dialogue:end`, `text`, `phone`, `destination`, `busy`, `time`, `save`, `load`. |

### Mission

| Call | Does |
|---|---|
| `Sign13.mission.start('friday')` | Begin a mission. Follow with `Sign13.go()` to travel to its first scene. |
| `Sign13.mission.step()` | The current step object, or `null`. |
| `Sign13.mission.complete(id?)` | Finish the current step and move on (to the next page if needed). With another step's id, only records it as done. |
| `Sign13.mission.objective()` | The HUD text. `objective('text')` overrides it for this step, `objective(null)` clears that. |
| `Sign13.mission.task(id)` | Tick a task. Returns how many are left. |
| `Sign13.mission.next()`, `.goto(id)`, `.here` | Peek at the next step, jump to a step, whether this page is playing the current step. |
| `Sign13.travel(url, hash?)` | Fade out and open any page. |

### Dialogue

```js
Sign13.dialogue.play('classroom', {
  onLine(who, line, index, info) {      // every spoken line and every beat
    if (line.cue === 'vera-leaves') vera.walkTo(door);     // beats carry a cue for the scene
    else if (who) { camera.lookAt(cast[who]); cast[who].talk(); }
  }
}).then(({ skipped }) => { ... });
```

A script is an array of lines:

| Line | Meaning |
|---|---|
| `{ who, text }` | A spoken line, typed out. `who` is the name shown on the plate. |
| `pause` on a spoken line | Milliseconds of silence before it. |
| `auto` on a spoken line | Advance by itself this many ms after it is fully typed. |
| `{ cue, note, pause }` (no `text`) | A beat: nothing on screen, `onLine(null, line)` fires at once and the scene has `pause` ms to act it out. |
| `{ text }` with no `who` | Narration: centred, italic, no name plate. |

The player advances with **E**, **Space**, **Enter**, a click on the box or gamepad **A** (the first
press completes the line, the second moves on) and skips the whole conversation by holding **X**,
**Backspace**, **Esc** or gamepad **B**. When a conversation is skipped, the remaining beats still
reach `onLine` with `info.skipped === true`, so the scene can snap everyone to where they end up.
Named scripts set the flag `dlg.<id>` when they end. `letterbox: true` adds cinema bars (on by
default during `cine` steps). Name-plate colours come from `Sign13Data.speakers[NAME].color`.

`Sign13.DialogueRunner` is the sequencer with no UI, if a scene wants to draw its own subtitles.

### Phone

**Tab** or gamepad **Y** raises it; arrows or **W/S** move, **E/Enter** selects, **Backspace/Q**
goes back. The scene never sees those keys while it is up.

| Call | Does |
|---|---|
| `Sign13.phone.receive('vera', 'text')` | A text arrives: buzz, peek from the corner, unread badge. |
| `Sign13.phone.send('vera', 'text')` | Eli sends one. |
| `Sign13.phone.receiveScript('charlie-room-checks')` | A timed run of texts from `Sign13Data.texts` (or an array of `{ from, text, delay }`). Returns a Promise. A named script is delivered once per game and picks up where it stopped after a reload. |
| `Sign13.phone.delivered(id)` | `true` once all of a named script has arrived. |
| `Sign13.phone.pickDestination({ onPick, only, from, title })` | Open the destination list (CAMPAIGN.md section 2). Calls `onPick(location)` and resolves the returned Promise with `{ id, name, route, legs }`, or `null` if the player backs out. Places Eli has not been to are locked unless listed in `only`. |
| `Sign13.phone.open()`, `.close()`, `.toggle()`, `.isOpen`, `.enabled` | Set `enabled = false` to keep the phone away (during a race, say). |
| `Sign13.phone.threads()`, `.unread()`, `.contacts()`, `.destinations()` | The data behind the screens. |

The phone's clock is the in-game time.

### Clock and world

`Sign13.time.label()` gives `'10:38 PM'`; `.dayLabel()` `'FRI 13 OCT'`; `.advanceTo('23:00')` moves
forward (over midnight if needed); `.set()`, `.add(minutes)`, `.get()` (minutes since Friday 00:00),
`.isNight()`. A step's `time` is applied when the step first begins. `Sign13.config.timeRate` makes
the clock run by itself (in-game minutes per real minute; default 0).

`Sign13.world.route('academy', 'altair')` returns the chain of location ids along the roads;
`.discover(id)` unlocks a place in the picker; a step's `loc` does that automatically.

### Input

Sign13 listens on `window` in the capture phase. While it is not busy it takes only **Tab**; every
other key reaches the scene untouched. While a dialogue or the phone is up it consumes the keys it
uses and never swallows a key-up, so a scene's key table cannot stick. `Sign13.input.on('advance', fn)`
lets a scene share the edge-detected actions (`advance`, `up`, `down`, `left`, `right`, `back`,
`skip`) from keyboard and gamepad; `Sign13.input.device` is `'keys'` or `'pad'`.

### Config (`Sign13.config`)

`saveKey`, `sound`, `typeSpeed` (characters a second), `fadeMs`, `skipTodo`, `cards`, `timeRate`,
`knownLocations`, `mount`, `sceneUrl(step)` (map a step to a different page, as `demo.html` does).

## Driving it yourself

`friday.js` gives each step a default `onEnter` so the mission plays through even on a bare page.
A finished scene will want its own timing. Boot with `manual: true` and call the same things when
the moment comes:

```js
Sign13.boot({ manual: true });
// ...when Vera has walked up to Eli's desk:
Sign13.dialogue.play('classroom', { onLine }).then(() => Sign13.flag('contact.vera', 1));
// ...when the player sits on the bed in Room 207:
Sign13.dialogue.play('dorm-friday').then(() => Sign13.phone.receiveScript('vera-gates'));
```

## Testing

- `node test.mjs` : 22 tests, including all of Friday played page to page under each `file://`
  storage behaviour, and a check that the dialogue data matches `docs/CAMPAIGN.md` word for word.
- `demo.html` : open it, press "New game". Add `?nols` to block `localStorage`, `?iso` to give every
  step its own store.

## Known gaps

- The race step uses the Ridge Gate demo. One line in `friday.js` (`KEEP_UP`) switches it to `../routes/keep-up/`.
- Steps `aries`, `gemini`, `race-home` and `service-entrance` have no scene and are skipped.
- `NOT_BUILT_YET` in `friday.js` is empty: every Friday page it names exists. Sign13 cannot test from
  `file://` whether a page exists, so a step that names a missing page would open the browser's error page.
- When the save has to ride in the hash, only the 24 most recent texts travel with it.
- Not here yet from CAMPAIGN.md Phase 4: race triggers and checkpoints, music, outfit and vehicle
  pickers (only the saved fields exist), NPC behaviour, faculty detection.
