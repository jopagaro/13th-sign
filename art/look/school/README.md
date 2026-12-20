# Afternoon window light

Open `preview.html#alone` in Chrome. Press **L** to switch between the original classroom lighting and the study, even while walking. This is a standalone English class scene. No campaign file has been updated.

The study uses three soft transitions in the light from the left windows. A cool shoulder highlight makes the navy knit legible against the paneling. The cheek and nose keep a warm lit plane, with less white glare along their edges. The knit stripe fades as its projected width approaches a pixel. Room geometry, grade, models, animation and albedo textures are unchanged.

Compare each pair of images in `frames`. The portrait makes the cheek and jaw changes easy to see. The aisle checks legibility during play. The desks reveal a bigger issue. The classroom still uses one head, rig, pose and outfit in different colors. The detached-looking collar and sleeve deformation need work in the model. Before applying this light elsewhere, compare the replacement school cast in motion at the same angles, especially faces with darker skin. Keep the input light direction tied to the local windows and test the shadow side of each face.

Run `python3 build.py` in this directory after changes to `character.glsl`. The script reads the packed classroom and writes only this preview. `capture.js` is a script body for the game's headless launcher. Pass preview.html and capture.js, set OUT to the frames directory, and leave LIVE unset. Each pair uses one WebGL context, one camera and a frozen pose.

## Separate cast study

The `cast`, `room`, and `walk` pairs are archived captures of the earlier opening and the existing experimental swap. Their sources are `character-work/handoff/scratch/agents/wiring/out/cmpo` (old) and `cmp` (new), shots 03, 01 and 05. They do not include the shader experiment. The walking views follow Eli and do not match his exact stride.

The playable cast study is [The 13th Sign opening](The-13th-Sign-Opening.html#alone&m=friday&s=classroom). This earlier opening has Eli's updated rig and the distinct school cast. Play it separately from the current Friday campaign. Darius is absent from this preview.

Hairstyles, heads and bodies are based on work by [Vincent Freelance](https://sketchfab.com/VincentFreelance), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), modified for the game. The cast also uses Microsoft Rocketbox and VALID models under MIT and the Quaternius Universal Animation Library under CC0. See [asset credits and licenses](LICENSES-school.txt).
