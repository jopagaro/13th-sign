# Sound13

The sound layer for The 13th Sign. One file, `sound13.js`, plain ES2020, no
dependencies. Every sound is synthesised in code: the game loads no audio
files, uses no samples and downloads nothing. It exposes `window.Sound13`.

`preview/` holds MP3 renders of the two main pieces of music for listening
outside the game. The game does not need them.

Open `demo.html` from disk to try everything: sliders for rpm, throttle, speed,
slip and openness, an engine selector, a button for each effect and cue, and a
self-test that renders offline and prints measurements.

**Nobody has listened to this yet.** It was built and checked by measurement
only (see Checks). The numbers say it is clean, in tune with the rpm and on the
beat. They cannot say whether the 911 sounds like a 911 or whether the music is
any good. A person has to listen and judge the tone.

## Using it in a scene

```html
<script src="../audio/sound13.js"></script>
```

```js
Sound13.scene('dorm-night');                 // mixer preset: music, ambience, reverb
Sound13.vehicle.use('flat6');                // only in driving scenes
// every frame:
Sound13.vehicle.update({ rpm, throttle, load, speed, gear, slip, wet });
// when things happen:
Sound13.door('open', { heavy: true });
```

Nothing else is needed. The AudioContext is created on the first pointer, touch
or key event; anything called before that is remembered (scene, engines,
volumes, ambience) and applied when audio starts. One-shot effects requested
before then are dropped. To pack the game into one HTML file, inline
`sound13.js` as it is: the engine worklet is loaded from a `data:` URL built
from the file's own source, so it works from `file://`.

## API

### Start, volume, mute
| Call | What it does |
|---|---|
| `Sound13.start()` | Create / resume audio. Automatic on the first gesture; call it from a "click to start" button if you have one. Returns `Sound13.whenReady`. |
| `Sound13.whenReady` | Promise, resolves when audio runs and the engine worklet has loaded. `Sound13.ready` is the same as a boolean. |
| `Sound13.volume({master, music, effects, dialogue})` | Set any of the four (0..1). Returns the current values. |
| `Sound13.mute(true/false)` | Mute everything. `Sound13.mute()` returns the state. |
| `Sound13.pause(true/false)` | Suspend / resume the audio clock (pause menu). |
| `Sound13.scene(name, {fade})` | Switch mixer preset, see Scenes. |

### Engines
`Sound13.engineTypes`: `flat6` (air-cooled flat six, the red 911), `vtwin`
(Ducati 90 degree V-twin), `inline4` (litre superbike), `v8` (cross-plane V8),
plus two extras on the same model: `v8flat` (flat-plane V8) and `v12`.

```js
Sound13.vehicle.use('flat6');                       // the player's engine
Sound13.vehicle.update({ rpm, throttle, load, speed, gear, slip, wet });

const rival = Sound13.engine('v8');                 // any number of others
rival.update({ rpm, throttle, gear, pan, gain, doppler });
rival.stop();
```

| Field | Range | Meaning |
|---|---|---|
| `rpm` | idle..redline | Crank speed. Smoothed inside the engine (28 ms), so it may jump on a gear change. |
| `throttle` | 0..1 | Pedal / twist grip. Opens the intake rasp and sharpens the exhaust pulse. |
| `load` | -1..1 | Torque demand; defaults to `throttle`. Negative = engine braking. |
| `gear` | integer | A change triggers the shift sound: up = ignition cut, down = throttle blip. `engine.shift(+1/-1)` does the same by hand. |
| `speed` | m/s | Tyre roll and wind (`Sound13.vehicle.speedMax`, default 90, is "full"). |
| `slip` | 0..1 | Tyre scrub from 0, squeal above about 0.4. |
| `wet` | 0..1 | Wet-road hiss and spray; also mutes the squeal. |
| `pan`, `gain`, `doppler` | -1..1, 0..1, ratio | For rivals: position, level, and pitch ratio from relative speed (`343 / (343 - closingSpeed)`). |

Lifting off above about 2600 rpm gives overrun burble and crackle. Holding the
throttle at the red line gives the limiter stutter. The V-twin's dry clutch
rattles at idle and fades as the revs rise.

Other vehicle calls: `Sound13.vehicle.tunnel(0..1)` (convolution reverb with a
synthesised tunnel impulse), `Sound13.vehicle.level(0..1)`,
`Sound13.collision(intensity 0..1, pan)`,
`Sound13.whoosh({relSpeed, side, size})` for a passing object (the band falls
in pitch as it passes; `size` 2 adds a pressure thud).

### On foot
| Call | Notes |
|---|---|
| `Sound13.step(surface, loudness, pan)` | **Switched off at the user's request (`FOOTSTEPS = false` in sound13.js): plays nothing.** `wood`, `carpet`, `stone`, `wet` (aliases: `rug`, `marble`, `pavement`, `asphalt`). Five variants per surface, never the same twice running, small random pitch and level changes. `loudness` about 0.35 sneaking, 0.8 walking, 1.2 running. |
| `Sound13.door('open' / 'close', {heavy, pan, gain})` | `heavy: true` for the club's black doors. |
| `Sound13.rustle(amount)` | Cloth, for crouching. |
| `Sound13.phone('buzz' / 'sms', {world})` | 2006 vibration motor on a desk; an original six-note SMS chirp. `world: true` puts it in the room reverb instead of the interface bus. |
| `Sound13.ui('move' / 'select' / 'back' / 'confirm' / 'tick')` | Menu sounds. Not ducked, no reverb. |
| `Sound13.ambience({fire, room, club}, fade)` | Fireplace crackle, room tone and a club crowd (26 synthesised talkers with no words, some laughter, glasses), 0..1 each, up to 2. Seamless loops. The crowd takes a second or so to build, in small slices so that no frames drop; `preload(['club'])` on a loading screen starts it early. `firePan` / `roomPan` place them. |
| `Sound13.space(name, send)` | Reverb for on-foot sounds and ambience: `room`, `hall`, `club`, `street`. |
| `Sound13.preload(['steps', 'amb', 'ir'])` | Build buffers ahead of time (a loading screen) so first use does not hitch. |

### Music
Six original cues, each with an intro, a loop and an outro:

| Cue | What it is |
|---|---|
| `altair` | The lounge. Liquid drum and bass in a 2005-06 manner, 174 BPM, C minor / A flat major. Rolling two-step with ghost snares, shuffled hats and a breakbeat layer; a sine sub that walks; Rhodes-like ninth chords through a stereo tremolo; wide string and choir pads; an "ooh" line; filter sweeps. 64-bar loop, 88.3 s. |
| `city` | Night driving between the school and the clubs. Atmospheric drum and bass, 170 BPM, C sharp minor: sadder and sparser, rain on the windscreen, falling bell notes. 48-bar loop, 67.8 s. |
| `siberia` | Jungle / breakbeat drum and bass, 170 BPM. The drums are a rendered break chopped into eighth notes. |
| `race` | Driving drum and bass, 174 BPM. |
| `dorm` | Quiet ambient pad. |
| `altairHouse` | An alternative for Altair: deep house, 122 BPM. |

Sections by loop bar, for `{ from: bar }`:
`altair` 0 first drop, 16 the line comes in, 32 breakdown, 40 build, 48 second
drop (new progression), 56 home progression with everything playing, 62
turn-round. `city` 0 groove, 8 bell line, 16 breakdown, 24 full with the reese
bass, 32 second progression, 40 wind down, 44 half time.

| Call | What it does |
|---|---|
| `Sound13.music.play(cue, {fade, intro, bars, vary})` | Start a cue, cross-fading from the current one (`fade` seconds, default 2.5). Nothing happens if it is already playing, unless `restart: true`. `intro: false` starts on the loop. `from: 32` starts on that loop bar. `bars: n` plays n loop bars then the outro. `vary: false` makes the loop repeat exactly. |
| `Sound13.music.stop({outro: true})` | Play the ending from the next bar line, then silence. |
| `Sound13.music.stop({fade})` | Fade out. |
| `Sound13.music.openness(x)` | 0 = heard through a wall (low-pass at 140 Hz, +9 dB bass shelf), 1 = in the room, and louder. Sweep it as the player nears the club door. The club crowd is muffled by the same control. |
| `Sound13.music.register(cue, source, {bpm, bars})` | Optional: play a pre-rendered loop (URL, ArrayBuffer or AudioBuffer) instead of generating the cue. Falls back to generating it if the file cannot be loaded. |
| `Sound13.music.state()` | `{cue, section, bar, beat, phase, bpm, openness}` from the audio clock: use `beat` / `phase` to pulse lights in time. |
| `Sound13.music.vary = false` | Turn off the per-pass variation for cues started afterwards. |

The scheduler places bar n at exactly `t0 + n * barLength` on the audio clock,
a little ahead of time, so loops cannot drift. `Sound13.update()` may be called
once per frame for tighter scheduling; a 40 ms timer runs regardless.

### From page to page
| Call | What it does |
|---|---|
| (nothing to call) | A page opened with `#from=`, `#m=` or `#next=` starts its sound without waiting for a key, if the browser allows it. The Altair street, Altair and Siberia pages start while they are still loading (`PAGES` in sound13.js). |
| (nothing to call) | Leaving a page fades the sound in 60 ms, so nothing is cut off with a click, and the next page goes on from the same bar if it plays the same cue. |
| `Sound13.fadeOut(seconds)` | A longer fade before leaving. Loading a page takes 0.4 to 0.9 s, so a long fade makes a hole. |
| `Sound13.fadeBack(seconds)` | Undo it, if the player stays after all. |

### The night drive on the roads
`../routes/going-home/` and `../routes/altair-to-siberia/` play `city` through
the race kit. `media/intro.mp3` ends with the cue's eight-bar lead-in, exactly at
second 21 of the kit's clock; `media/music.mp3` is the 48-bar loop
(48 x 240 / 170 s). Both were rendered with `Sound13.offline`. Each road's
`music.js` trims the loop to its exact length, fades starts and stops and holds
a chord while the page loads; `music:` in the road's `ROUTE` sets the level.

### Mixer and dialogue
Buses: music, effects (vehicle, on-foot, ambience, interface), dialogue. They
meet in a master with a gentle compressor and a soft clipper that cannot reach
0 dBFS.

| Call | What it does |
|---|---|
| `Sound13.duck(true / false)` | Dip the music (to about -10 dB) and the effects (a little) under speech. |
| `Sound13.duck(0.2)` | Same with a chosen music level. |
| `Sound13.say(seconds)` | Duck for a fixed time. |
| `Sound13.connectDialogue(audioElementOrNode)` | Route speech through the dialogue bus; the music then ducks by itself whenever that bus carries sound. `Sound13.dialogueInput` is the bus node. |

### Scenes
`Sound13.scene(name)` sets music cue, openness, music level, ambience, reverb
and vehicle level in one call. A key a scene does not mention is left alone.

`silent`, `menu`, `dorm-night`, `dorm-hall`, `common-room` (fire on),
`campus-night`, `altair-street` (bass through the wall, a faint
murmur), `altair-door`, `altair-corridor`, `altair` (main floor),
`siberia-street`, `siberia-door`, `siberia`, `drive`, `city-drive` (the `city`
cue under the car), `race`, `cutscene` (vehicle off, music untouched).

`Sound13.defineScene(name, {music, open, musicLevel, room, fire, club, space, send, vehicle, tunnel})`
adds one. For a smooth approach to a club, switch to `altair-street` and drive
`Sound13.music.openness()` from the distance to the door yourself.

### Altair, from the street to the floor
```js
Sound13.preload(['club']);                        // on the loading screen
Sound13.scene('altair-street');                   // openness 0
// every frame on the approach, d = 0 at the kerb .. 1 on the dance floor:
Sound13.music.openness(d);                        // one control: music and crowd open together
Sound13.door('open', { heavy: true });
```
Or step through the presets `altair-street`, `altair-door`, `altair-corridor`
and `altair`; the cue keeps playing across them.

## How the engines are made
Each engine is a small physical description in `ENGINES`: where in the
720 degree cycle each cylinder fires, which exhaust bank it feeds, how unequal
the pipes are, and the fixed resonances of exhaust and intake. An AudioWorklet
plays one band-limited pressure-pulse wavetable per cylinder (four band-limit
levels, so nothing aliases at 13000 rpm), with a little random variation per
firing. The pulses ring a bank of fixed resonators and a soft saturator
(exhaust), feed an asymmetric shaper through the airbox resonances (intake
rasp, grows with throttle), and gate two noise bands (flow noise). On top:
valve-gear tick, the 911's cooling-fan whine, the Ducati's dry-clutch rattle,
overrun pops, shift cut / blip and a rev limiter.

The flat six fires evenly every 120 degrees, so its energy sits on the 3rd
engine order and multiples; the two banks have unequal pipes, which lets orders
1.5 and 4.5 through. The V-twin fires at 0 and 270 degrees, giving strong half
orders. The cross-plane V8's banks fire unevenly, giving the low rumble under
its 4th-order note.

If AudioWorklet is missing, engines fall back to two PeriodicWave oscillators
(closed and open throttle spectra) through the same resonators. The fallback
has no per-firing variation, crackle, rattle or shift sounds.

## Checks
Run in headless Chrome with `OfflineAudioContext`; analysed with numpy.
**Nobody has heard any of it; a person has to listen and judge the tone.**

Liquid cues, rendered at 48 kHz through the game's mixer:

| | `altair` | `city` |
|---|---|---|
| Loudness (two loops) | -17.0 LUFS | -17.4 LUFS |
| True peak | -3.4 dBTP | -4.7 dBTP |
| Kick timing against the grid | 92 hits, sd 0.06 ms | 72 hits, sd 0.08 ms |
| Largest sample step at the loop point / 99.9th percentile | 0.139 / 0.183 | 0.086 / 0.157 |
| Left/right correlation, 30-120 Hz / 500-2000 Hz | 1.00 / 0.46 | 1.00 / 0.37 |
| Level lost when summed to mono | 0.4 dB | 0.5 dB |
| Processor time while playing | about 8 % of one core | about 9 % of one core |

- Walking in to Altair: street -20.7, door -19.5, corridor -19.3, floor
  -18.5 dBFS rms. Above 1 kHz the music is closed off outside and opens on the
  way in.
- Crowd: seam step 0.002; it starts about 2.5 s after it is first asked for,
  with no main-thread gap over 15 ms.
- Live page in headless Chrome: start on a click, scene changes, jumping to a
  section, a registered MP3 loop and a missing file all behaved. The decoded
  MP3 was 4 microseconds short of the exact loop length.

Engines and the other cues, 44 checks, none failed: firing frequency within
0.02 % of the expected value at five speeds for each of the six engines; no
steps on abrupt throttle or gear changes; `siberia`, `race` and `dorm` repeat
on the bar, peak below 0 dBFS and end in silence. An engine costs at most about
1.3 % of one core (measured on an earlier build). The demo page's self-test
repeats a shorter version of these checks.

The files in `preview/` are louder than the game: gain and a limiter were added
(-13.6 LUFS for the two cues). `altair-liquid-dnb.mp3` and
`city-night-drive.mp3` are one pass each with intro and ending;
`altair-street-to-floor.mp3` is the approach with muffling, doors
and crowd.
