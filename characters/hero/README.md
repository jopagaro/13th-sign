# Main character (hero) — first approved build, 18 Dec 2026

The first version of the main character that was approved as "a huge step up", now with a skeleton, movement loops and a talking mouth.

![close-up](renders/outfit-close.jpg)
![full body](renders/outfit-full.jpg)

## What is here

| File | What it is |
|---|---|
| `hero.blend` | Blender 3.6 file: the rigged character with outfit, poses, loops and mouth shapes. Textures are packed inside. |
| `hero.glb` | The same character exported with modifiers applied (about 55k triangles, not yet reduced for the game). |
| `tex/` | Head texture (2048 px), hair strand texture, eye, skin and the lion crest. |
| `renders/` | Reference renders. The left panel of the close-up is the character design this is built to match. |
| `scripts/` | The Blender/Python scripts that built it. They expect the source collection and the design portrait beside them and are kept as a record, not as a one-command build. |

## How it was made

After several rejected attempts at generating a head from code, the approach that worked was:

1. **Artist-made head and body.** The base is the male bust from "Realtime male Fashion Hair collection 07" with hairstyle 9 of that set. Its shape is unchanged.
2. **Face.** The character design portrait is warped to the head's own landmarks (eyes, nose, mouth, chin) and projected onto its existing UV layout. Only skin facing the camera is taken from the portrait; sides and back are filled with sampled skin tone. Eyes are painted separately.
3. **Hair.** The collection ships hair strips without textures, so each strip got new UVs and a painted dark-brown strand texture with tapered tips.
4. **Outfit.** Built as separate garments over the body, against the portrait: navy ribbed quarter-zip with an open V and standing collar, blue shirt collar and plackets, zip, lion crest cropped from the portrait, straight chinos, loafers. The hidden body underneath is removed.

## Skeleton, movement and mouth (added later on 18 Dec 2026)

![poses](renders/pose-stand.jpg)
![walk](renders/walk-sheet.jpg)
![mouth](renders/mouth-sheet.jpg)

- **Skeleton:** 19 bones placed from the body's measurements; every part (head, hair, hands, outfit, shoes) is weighted to it.
- **Stored poses and loops** in `hero.blend`, all on one timeline:

| Frames | What |
|---|---|
| 1 | A-pose as built |
| 2 | Standing relaxed |
| 3 | Seated, driving |
| 5 | Motorcycle riding pose |
| 50-97 | Idle loop |
| 100-131 | Walk loop (feet follow a planted path) |
| 140-161 | Run loop |
| 200-271 | Talking test |

- **Mouth:** shape keys `open`, `O`, `EE` and `blink` on the head, with matching keys on `mouth_parts` (teeth and tongue). The inside of the mouth is painted dark red in `tex/face.png`.
- Clips: `renders/walk.mp4`, `renders/run.mp4`, `renders/talk.mp4`.

## Known gaps

- Fabric has no folds; shirt has no buttons; zip is flat strips.
- Hands are rigid: no finger bones yet.
- Loops play on the spot; there are no turn, start or stop moves.
- Teeth are plain white bands; the blink reads as a dark smudge because the lid texture is stretched.
- Seated and motorcycle poses are not fitted to the actual vehicles.
- Eyes are more open than the design; side and back of the head are plain skin tone.
- About 1.68 m tall before scaling, and still high-poly.
- `hero.glb` has the skeleton and animation but not the mouth shape keys (modifiers are applied on export).

## Credit (required)

Head, body and hair meshes: **"Realtime male Fashion Hair collection 07" by Vincent Freelance**
(sketchfab.com/VincentFreelance), licensed CC BY 4.0. Modified: textured, re-UV'd hair, body trimmed under clothing.
