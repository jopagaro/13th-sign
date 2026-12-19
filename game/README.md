# THE 13TH SIGN
## Ridge Gate • Northern California • November 2006

Open The-13th-Sign-Ridge-Gate.html in a desktop browser with WebGL 2 and audio enabled. Everything needed to play is inside the file. The title screen appears after the meshes and textures load. In a preview that blocks scripts, save the HTML and open it directly in Chrome.

You drive the burgundy 1986 Porsche 911 Carrera. Vera rides a Ducati 996. Reach the finish gantry on the bridge first. Leave the Academy, cut across Bear Creek, descend Russian Ridge and take the tunnel to the bay. The course measures 2,370 m. The first racer over the line ends the event. A small number at the top left tracks the distance to Vera. A minus sign means you're ahead.

| Control | Action |
| --- | --- |
| Enter | Begin with the opening, accept a menu selection or try again after the race |
| R | While driving: back on the road centre, straight and stopped, after a short fade (the clock keeps running). From the title, the opening, the pause screen or the result: restart at the countdown |
| Space | Skip the opening or use the handbrake during the race |
| W / ↑ | Accelerate. Hold during countdown for a clean launch |
| S / ↓ | Brake |
| A, D / ←, → | Steer. Tap to trim the line and hold through a long bend |
| Shift | Boost while accelerating. Sliding replenishes a little of the reserve |
| C | Switch between the high chase, low chase, overhead and hood cameras |
| P | Pause or resume |
| Esc | Pause, then return to title. After the finish this returns directly to the title |
| M | Mute or restore audio |

A gamepad with the standard layout works alongside the keyboard: right trigger accelerates and left trigger brakes (both analogue), left stick or d-pad steers, A is the handbrake, X or RB is boost, Y changes camera, Start pauses and Back puts the car back on the road. In menus A or Start accepts and the d-pad chooses. While paused, Start or A resumes, X restarts and Back returns to the title. If the car sits against the rail for three seconds it is put back on the road by itself. A split time and the gap to Vera show briefly at each of the four section marks.

Try getting on Vera's inside through Bear Creek and saving the last half of your boost for the straight out of the tunnel. The game remembers your fastest winning run if the browser allows local storage. Audio starts with input. Desktop keyboard is the tested setup. Optional touch controls appear on coarse-pointer devices.

## Linking from other scenes

Two optional arguments go after `#` in the address, joined with `&`.

| Argument | Effect |
| --- | --- |
| `from=<scene>` | Skip the title screen and the place caption and begin with the opening, for example `#from=courtyard`. Sound starts with the first key or button if the browser holds it back. |
| `next=<relative url>` | After the finish the car pulls over to the right-hand kerb, a short caption gives the result, the picture fades and the browser goes to that address. Enter, Space, A or a tap skips to the fade. `#from=ridge-gate&won=1&time=51.26` is added to the address unless it already has a `#` part, and the same result is left in session storage under `xiii.ridge.gate.result`. Percent-encode the address if it contains `&` or `#`. Addresses with a scheme or a host are ignored. |

Without `next` the race ends on the result card as before. The switches for these additions are the `FEAT` object at the top of main.js.

## What is here

| File | What to change |
| --- | --- |
| Ridge-Gate.blend | Packed Blender 3.6 casting stage. Use F12 in Cycles or the timeline camera markers. Frame 378 shows both racers, 170 the phone, 271 the driver and 414 Vera. The actors have articulated mesh parts, keyed transforms, and painted faces. The Academy facade is a scenic backdrop. |
| shots/blender*.jpg | Four full-size Cycles renders from the casting stage |
| src/ | Blender build scripts for the vehicles, drivers, phone, stage and animation. The runtime data is exported before the studio cameras and background planes are added. |
| media/ | Packed meshes, transform keys, texture maps and original stereo tracks |
| game.html, pack.py | Shell and offline packer |
| engine.js | WebGL 2 shaders, geometry reader, actor and vehicle poses, lighting and materials |
| world.js | Road spline, surface shading, vegetation, overhead signs, tunnel, bridge and skyline |
| landmarks.js | Academy clock tower and wings, Hollow Rock portals and the ridge over the tunnel, bridge towers, bay water, far-shore city, ferry building and radio mast |
| race.js | Fixed-step handling, rider pace, separation, contact penalties, shots and camera positions |
| main.js, ui.js | Keyboard and touch, simulation loop, title, timing, instrument cluster, course map and result |
| sound.js | Music cues, engine harmonics, stereo position, tunnel reflections and tire sounds |
| score.py, audio.py | Original score synthesis and 160 BPM racing loop. Both MP3s are already included. |
| pilot.js, capture, launch.mjs, mix.py, encode.sh | Repeatable driving input, capture and stereo video mix. The pilot is external to the playable HTML. |

## Development

Run `python3 pack.py` in this directory after editing the JavaScript or replacing media. It requires only the Python standard library. The playable game uses its own renderer for the course. The Blender file is a separate stage for inspecting and refining the foreground models. The racing route, game lighting, HUD, sound and camera timing are assembled by the browser.

To rebuild the rigs and mesh data, use Blender 3.6 with `blender --background --factory-startup --python-exit-code 3 --python src/build.py`, then pack again. On the Mac used for the build the command also included `--gpu-backend opengl`. The build script overwrites the packed scene and runtime geometry, so save any hand-edited blend under a separate name. The preview script in src/preview.py rebuilds and renders four stills. Geometry in the current runtime is indexed by assembly order. If you add or remove objects, check the indices in engine.js against media/parts.json. One Blender unit is a meter in the driving world. Positive Y is forward, positive Z is up.

For a new rival track, replace media/music.mp3 with a seamless loop and repack. The bundled loop runs 24 seconds and starts after the 21-second intro. To rebuild the original synthesis, use Python 3 with NumPy to run score.py and audio.py. They output sign.wav and loop.wav. Encode the first 21 seconds of sign.wav as intro.mp3 and loop.wav as music.mp3 using FFmpeg.

## Capture

The movie is a program-driven run of the WebGL game. It advances at five physics steps per video frame. It switches cameras at set points. The stereo mix follows vehicle telemetry and includes a finish sting. The browser uses live synthesis so the two mixes differ slightly. The playable build also has minor foliage clearance and camera adjustments for players who use overhead view in the tunnel.

To make a new recording, set the environment variable CHROME_HEADLESS_SHELL to a compatible Chromium headless shell executable. From this directory run the following commands with Node, Python 3 with NumPy, FFmpeg and FFprobe installed.

```sh
python3 pack.py
mkdir -p frames
node launch.mjs The-13th-Sign-Ridge-Gate.html capture
bash encode.sh
```

This is one sprint. Steering is assisted along the road, including guardrail contact and speed loss. The event has a win and loss state. The player drives the Porsche and Vera controls the bike. The Academy and the city beyond the bridge are scenery. The opening uses physical gestures and the text message for dialogue.
