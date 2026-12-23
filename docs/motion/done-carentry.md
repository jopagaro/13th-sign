# fix-carentry: done (wave 2, 23 Dec)

Movements only: no car, door, seat, person or place moved; door geometry and door speed (cars-models / fix-clipping) unchanged. Edits tagged `motion-entry:`; cross-edits logged in CROSS-EDITS.md.

## 1. The carried clips, cleaned at the data level (`castkit/moves.py`)
`clean()` runs on every carried clip after `Rig.carry`/`Body.encode` (`moves(..., clean_on=True)`):
1. the thigh's roll follows the knee's bend plane (taken from the clean Walk) once the knee bends past ~35°, but only where it removes a flip and adds no new jump; world positions unchanged (largest change 7e-16 m);
1b. a calf twist about its own axis of 30°+ is removed (the foot compensated);
2. stairsup, stairsdown, carin, carout: isolated one-frame leg spikes smoothed over ±3 frames (loop-aware, so the stairsdown seam too);
3. wrists: half the hand's twist about the forearm moved into the forearm.

`opening/people/motion/motion.bin` re-made (skeleton.json and motion.json byte-identical; originals kept in the scratchpad). motion.js not touched.

Numbers (docs/motion/tools/carentry/clip_check.py, worst bone step per frame, before → after):
- carin 89.6° @61 (thigh_l roll) → 12.4° (lowerarm, real motion); carout 89.7° @36 → 13.0°
- stairsup 40.1° @7 (calf_r) → 11.6°; stairsdown loop seam 20.1° → 5.1°
- wrist max twist: door/pull 62–64° → 31–32°, carin 72 → 36, carout 70 → 35, lean 87 → 43, sitdown/standup 42–44 → 21–22, phone 43 → 21
- hinge.py: carin left knee plane offset 0° through the old frame 57–61 flip
- diffpos.py (joint positions vs the old clips): stairsup max 7.8 cm (feet 3.0), stairsdown 4.1 (feet 3.0), carin 4.1 (feet 2.8), carout 5.0 (feet 2.4); every other clip 0.0
Films: `docs/motion/shots/carentry/{before,after}/clip_carin*.png, clip_carout*.png, clip_stairs.png, cmp_*.png` (front, side, 3/4): the one-frame leg wring in carin (frames 56–61) and carout (37–40) is gone. Stairs: little visible change (the IK leads there).

Rebuilt (all pages that pack motion.*, not the Opening): altair, altair-street, altair-one, siberia, beaumont, elysium, observatory. Sizes +0.1–0.2 %.

## 2. Getting in and out (doors as they are)
Pattern everywhere: wait clear of the door's sweep (the 911's stand point is inside it) facing the handle → door opens → only when it is >75 % open he steps into the gap → turns his back to the seat on his feet (stepping turn) → down and back into the seat → legs swung in → the door shuts. Out: door opens with him still seated (R.until) → legs out, up out of the seat facing out → a step out past the door's swing → door shuts → on. `seatK(k,out)` gives the phases (move .25–.72, sit .22–.62, lift .32–.78, turn 0–.28, swing .7–1).
- Virgo (`routes/virgo/story.js`): getin beat, gates() get-out, rideStepPerson. Also walk(h) skipped while the story walks him (shared eliWalk zeroed his speed: he crawled 0.1 m in 8 s; see CROSS-EDITS).
- Leo (`doors.js` seatK/doorWait/doorHandle/doorOpen/rideStep, `story.js` getIn/getOut), Libra (`people.js`, `story.js` getOut, `steps.js` getIn10/getOut10, arrive's snap turn now e.aim), Rivalry (`doors.js` rideStep with the side mirror, `story.js` getIn/getOut; side 'B' now uses the door it sits through), Capricorn (`story.js` doorIn/doorRun/doorOut, waitAt): NPCs and Eli the same.
- Elysium and Observatory (`story.js` ride/rideAt/rideStep): phases to → face → step → seat → (clear) → shut. No spin: in, the heading goes c.h → c.h−90° (turn on his feet) → back to c.h (legs in), each one way; was a 90° swing and back while sliding. Marina walks to the wait spot (doorWaitPt) and does the same. The step out goes past the car's blocking box too (Observatory: he used to be pushed 1.15 m in one frame when he got his feet; now 1.8 cm).

Evidence (probes in the logs, films in `shots/carentry/after/`):
- Virgo get-in (`vi-in-side|q3|front`, sheets): at the wait spot 7.6 s, door 0→1 8.2–8.8 s while he stands still, steps 8.8–10.0, turn 10.0–10.6, sits 10.6–11.3, legs in by 11.9, hidden 12.1, door shuts 12.1–12.7. Before: 1.35 m snap and the door swept through him (`before/vi-in-*`).
- Virgo get-out (`vg-out-side|q3`): door opens 1.6–2.1 s with him seated, legs out, up 2.8–3.8, out past the door 4.0–5.0, door shuts 5.2–5.7.
- Elysium (`ely-in`, `ely-out`), Observatory (`obs-out`, `obs-in`, `obs-npc-in` Marina; `after2/obs-out` with the box fix), Capricorn (`cap-after`: door held until open, out, door shuts after he is clear).
- Leo, Libra, Rivalry: syntax-checked, packed; not filmed (same rideStep as Capricorn's/Virgo's).

## 3. The idling 911 (Altair Street opening)
`entercar/entercar.js`: while the engine is on, the body (and the door riding on it) gets `CARPATH.body(st,dt,{idle})` (eased in after the ignition, out after it is switched off). CARPATH comes from `routes/shared/carpath.js` (unchanged, read only), packed in a closure by `entercar/carpath_lib.py` from altair-street/build.py and altair-one/build.py (cross-edit). Without CARPATH on a page (courtyard, opening, the demo) nothing changes. Probe (street-idle): seated, the body matrix moves ±1.4e-3 (≈0.08° roll, ±0.5 mm), and settles to rest ~0.8 s after the engine goes off as he gets out.

## Checks
`node systems/test.mjs`: all 36 passed. Pages rebuilt: altair, altair-street, altair-one, siberia, beaumont, elysium, observatory, virgo, leo, libra, rivalry, capricorn. No routes/shared or keep-up file touched (no gen.py rebuild needed). Browser runs one at a time through slot.sh, 960x540.

## Left
- The Opening page: not rebuilt (lead's job); it takes the new motion.bin when rebuilt.
- Crowd forge sets (`lean`, `sitx`, `sittalk` in the cast packs) still have the old wrist roll: needs castkit cast.py + the opening rebuild.
- r-feel hand-over (rider.js seated poses vs the walker's last sit frame): a line in CROSS-EDITS.md; not matched numerically.
- Aquarius: getting in/out is a teleport (no door rig): fix-aquarius's. Pisces: no get-in code.
- Observatory: the cars' blocking boxes are axis-aligned with their length across x while the cars face ±y; the stand point is inside the box (place, not motion: for the other session).
- Unused clips start/stop/turn* not cleaned (not played).
- entercar's own demo page not rebuilt (its build re-runs append_clips on its media).

## Steps for the Saturday pages (fix-satday's: taurus, sagittarius, cancer, regents)
1. Copy `seatK`, `doorWait`, `doorHandle`, `doorOpen` from `routes/leo/doors.js` next to the page's INOUT/rideStep (cancer: `people.js` line ~71).
2. rideStep: `if(R.until&&!R.until())h=0;` first; k = out ? 1−.75q : q (cars); position by `g.m`, sit weight `g.sit`, lift `g.lift`, heading `c.a − PI*.5*g.turn` (mirror with e=−1 on the passenger side); for `g.feet`, `npcLegs`/`clips(p,h,I)` with `p.om` so the turn steps.
3. getIn: walk to `doorWait(c)` facing `doorHandle(c)`, open the door, `await until(()=>doorOpen(c),1500)`, walk to the stand point facing ahead, ride dur 1.9, then hide and shut. Cancer's 380 ms fixed waits go.
4. getOut: door open, ride `{out:1,dur:1.9,until:()=>doorOpen(c)}`, no `p.a=c.ah` snap, walk to `carPt(c,stand.x−.65,stand.y)`, then shut.
5. Taurus/Sagittarius people appear or rise from the ground where there is no door rig: needs a door first (cars-models).
