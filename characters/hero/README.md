# Main character (hero) — first approved build, 18 Dec 2026

The first version of the main character that was approved as "a huge step up". Not yet in the game.

![close-up](renders/outfit-close.jpg)
![full body](renders/outfit-full.jpg)

## What is here

| File | What it is |
|---|---|
| `hero.blend` | Blender 3.6 file: head, eyes, hair, hands, neck, and the outfit as separate objects. Textures are packed inside. |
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

## Known gaps

- Fabric has no folds; shirt has no buttons; zip is flat strips.
- Eyes are more open than the design; side and back of the head are plain skin tone.
- A-pose only, no skeleton, about 1.68 m tall before scaling.
- The mouth interior exists in the mesh, but there are no teeth, tongue or talking shapes yet.
- Still high-poly; reduction to the game's budget comes after the look is approved.

## Credit (required)

Head, body and hair meshes: **"Realtime male Fashion Hair collection 07" by Vincent Freelance**
(sketchfab.com/VincentFreelance), licensed CC BY 4.0. Modified: textured, re-UV'd hair, body trimmed under clothing.
