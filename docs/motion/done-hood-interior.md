# w3m-hood-interior: the girls sitting on cars, and the inside of Eli's 911 (23 Dec)

The user asked: "make sure the girl sitting on the cars, and the interior of his car, look better if you can."

## 1. Sitting on cars (`motion-hood:`)

Two women sit on a car in the game:
- Vera on the Porsche's bonnet at Virgo (with Eli beside her).
- Aria on the door of her red berlinetta at Leo.

No other page has anyone sitting or leaning on a car. Rivalry packs `w_vera` but has no such pose.

**Before:**
- Both used the chair clip ('Seated', one frame), lifted by a fixed amount: 0.27 m at Virgo, 0.47 m at Leo.
- Vera's hips were 12 cm inside the 911's wing. Her thighs stuck straight out, her shins hung 90° under her knees, and her feet were in the air. Her helmet floated at her chest.
- Eli floated off the other wing.
- Aria's thighs stuck straight out level from the door top, and her feet hung in mid-air.
- Getting on and off was a glide on a blend: 1.3 s with a 15 cm slide at Virgo; at Leo, 0.9 s of "hips down and 25 cm sideways".

**Now:**
- **New clips made from each person's own skeleton** (`castkit/perch.py`, called from `castkit/race.py walker(extra 'hood')`). Each one is built from the model's own Idle and Seated, and leaves the old 22-clip cast skeletons untouched.
  - `hood` is a 4 s loop: two breaths, a slow shift of weight from hand to hand, and the crossed foot swinging a little. The spine leans back onto the arms, and the neck and head counter it.
  - `hoodon` is 1.65 s of getting up: standing with her back to the panel, both hands go back onto it, she pushes up onto the edge, then slides back with her weight on her hands. Played backwards, it gets her down.
  - Hands are flat palms; legs and arms are solved by two-bone IK.
  - Old clips are byte-identical. The new frames are added after them.
- **Vera** (`w_vera`: seat 0.65, left ankle over the right) and **Eli** (`w_eliopen`: legs apart, lean 16°) at Virgo:
  - **Seat height.** Each person sits at the bonnet's real height under them. `HOODZ` holds two tables, measured from the 911's mesh (`docs/motion/tools/hood/hoodz.py`): what a 22 cm pelvis finds 8 cm back from the nose, and the bonnet top 40 cm further back. So Vera's lift is 0.16 on the wing crest and −0.01 after her slide nearer, and Eli's is 0.14.
  - **Hands on the bonnet.** `people/acting.js` gained an optional `plant.fix`. It puts the baked hands down on the bonnet's real top (and keeps them on the car), fading out when the clip lifts them.
  - **Legs.** Her legs hang over the nose, in front of the bumper: the heels are 15 cm or more clear of the bumper face, and the knees are over the lamp.
  - **Sitting down.** She steps to 0.40 m off the nose with her back to it, then `hoodon` plays. While it plays the root stays at the seat, so her feet don't slide.
  - **Getting up.** Eli's stand-up is `hoodon` backwards, then he walks to his mark. Vera's get-down for the dance is `hoodon` backwards (1.65 s), then she goes into the hold from where she stands. Before, she glided off the bonnet.
  - **Her slide nearer** follows the bonnet as it falls from the wing.
  - **Idle life.** The head follows whoever speaks (faceStep, unchanged), on top of the clip's breathing and weight shift and the acting layer's nods.
  - **Helmet.** As she sits, her right hand puts it down on the bonnet beside her, between her and Eli (`HPUT`), because her hands are on the bonnet now. It stays there through the dance. On her way back to the Ducati she walks by the nose (one waypoint added to her route) and picks it up.
  - Seats are unchanged: `HOOD` was not touched.
- **Aria** (`l_aria`, `routes/leo/cast.py ARIADOOR`):
  - She sits on the top of her open berlinetta's door. That top is 0.83 m up (measured from `cars/media/aria`).
  - Her hips are on the door top, her hands flat on it beside them, her thighs slope down over the outside, and her left knee is crossed over her right.
  - Her get-down before the speech is the clip backwards, then a 0.32 m step out. Her spot (x −3.3) is unchanged.
  - I first tried a lean (feet on the ground). It read as standing, so I replaced it with the knee-cross sit.

**Files:**
- New: `castkit/perch.py`.
- Edited:
  - `castkit/race.py` (a `walker()` hood parameter; w_vera and w_eliopen)
  - `routes/leo/cast.py` (l_aria)
  - `people/acting.js` (`plant.fix`)
  - `routes/virgo/story.js`
  - `routes/leo/story.js`
  - `routes/leo/people.js` (advances `ph.hood`)
- Rebuilt `racekit/media/cast/{w_vera,w_eliopen,l_aria}.*`. The originals are in the scratchpad `cast-orig/`.
- Repacked, under their tracked names: `routes/virgo/The-13th-Sign-Virgo.html` and `routes/leo/The-13th-Sign-Leo.html`. Leo also carries the new 911 cabin.
- All edits are logged in `docs/motion/CROSS-EDITS.md`.
- Tools are in `docs/motion/tools/hood/`:
  - `film.mjs`: real-time 30 fps films.
  - `mk.py` and `mkleo.py`: the film jobs.
  - `pv.py` and `pva.py`: stick-figure previews over the car's mesh.
  - `hoodz.py`: the bonnet tables.
  - `castrun.py`: builds cast files into another folder.
  - `sbs.sh`: the side-by-sides.

**Evidence** (`docs/motion/shots/showcase/`; before on the left, after on the right):
- `w3-hood-vera-sit.mp4`: the walk-up and sit at Virgo (3/4).
- `w3-hood-vera-front.mp4` and `w3-hood-vera-front2.jpg`: the front view.
- `w3-hood-vera-close.mp4`: close.
- `w3-hood-vera-q3.jpg`: still.
- `w3-hood-aria-q3.mp4`, `w3-hood-aria-front.jpg`, `w3-hood-aria-side.jpg`: Aria on the door.
- `w3-hood-aria-down.mp4`: her get-down.
- `w3-hood-getdown-vera-eli.mp4` (after only): on the left, Vera off the bonnet for the dance; on the right, Eli getting up. The Eli film was shot before the helmet move, so the helmet is still on her lap in it.
- All films are in `docs/motion/shots/hood/{before,before2,after,after2}/`.

## 2. The inside of Eli's 911 (`motion-interior:`)

Done earlier in this task by my fork. Its log is in `docs/motion/CROSS-EDITS.md` (line ~57) and `docs/polish/CROSS-EDITS.md` (line ~304).

**The new cabin:** `cars/src/cabin911.py`, one cabin for every copy of the car.
- Shaped cognac bucket seats with bolsters and headrests, plus rear seats.
- A padded dash with the hooded binnacle over five round VDO gauges. They light at night through the existing dial material.
- A three-spoke wheel, centre console, gear lever, handbrake, door cards, quarter trims, carpet and a headliner.
- A cabin palette chosen for the burgundy body. The body colour is unchanged.

**Where it went:**
- `cars/src/911_detail.py` swaps the old cabin blocks for it. `game/media/3d.dat` and `parts.json` were rebuilt (parts 12, 14 and 15 only; 4.75 → 5.10 MB). Part names, order, pivot and door cut are unchanged.
- `racekit/engine.js`: one line gives cognac leather in a rigged car a soft sheen.
- The on-foot 911 (`entercar/src/porsche_door.py` and `carlib.py`, with env `EC_RIG` and `EC_OLDCABIN=1`) takes cabin911's parts too. `entercar/media/porsche.*` and `entercar.json` were regenerated (2.12 → 2.48 MB).
- Rebuilt pages: altair-street, altair-one, the entercar demo and Libra. Leo has the cabin now too (repacked here).
- Eli's seat point, hands-on-wheel and the door cut and timing are unchanged. No rider.js change was needed.

**Evidence:** `w3-interior-vi-{door,dash,seats,rear34,wheel}.jpg`, `w3-interior-as-{dash,seats,win,q3}.jpg`, `w3-interior-rig-{dash,seats,driver,door}.jpg`, `w3-interior-virgo-getin.mp4`.

## Repacks needed, by owner (also in `docs/polish/CROSS-EDITS.md`)

- **Rivalry** (w4-boatyards; never repacked by us): it packs w_vera, which now has two more clips. There is no visible change, so the final rebuild covers it.
- **Every route page** packs `people/acting.js`. The new `plant.fix` does nothing unless a page uses it.
- **Interior** (the fork's list): keep-up, scorpio, gemini, going-home, pisces, Ridge Gate and the bike page are free. The courtyard's parked 911 is unchanged. Owned pages are listed in the fork's line.
- The lead's final rebuild carries all of it.

## Tests

`node systems/test.mjs`: all 37 passed.

## What's left

- Vera's wing seat at x −0.58 (unchanged by the no-move rule) puts her hips on the wing's round crest above the headlamp. It reads well. A seat 10–15 cm inboard would let both hands sit on the flat bonnet. Before, her outer hand was off the car; now it is held on the wing's edge.
- The helmet glides about 0.6 m into place over roughly 0.4 s while her right hand reaches. A real hand-carry would need a prop bone.
- Aria's dress is skinned to her thighs, so with her knees crossed it shows a small pale wedge. It is the same in the old pose: a cloth or skin-weight matter, not motion.
- The courtyard 911 (school car park) still has the old cabin, and the headliner and visors changed after the fork's last browser shots (see the fork's notes).
