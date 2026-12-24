# Seating (w3m-seating), wave 3 — done

Covers sitting down, sitting and getting up for the crowd-engine pages (people drawn through people/npcstep.js). Every change is tagged `motion-seat`. The edits are logged in docs/motion/CROSS-EDITS.md, and the repacks in docs/polish/CROSS-EDITS.md.

## What changed

**castkit/seat.py** (new; perch.py is untouched)
- Adds real transition clips to each cast set, built in the skeleton of the set's own first model, from that model's native SitDown, StandUp and Seated clips.
- Clips are appended only: the old frames are byte-for-byte unchanged. The new clip names are listed in `info.seatclips`, and a rerun replaces them.

| Clip | What it does |
|---|---|
| `seatdown` | Starts with the feet planted, back to the seat. The hands reach back to the seat beside the hips, the body lowers with its weight, then a 0.5 s settle (shuffle back about 2 cm) ends exactly on the set's own `sit` pose. |
| `seatup` | A 0.45 s lean forward with the hands to the seat, then a push off and stand. The feet stay planted at the end. |
| `cross` / `uncross` (women) | Knee over knee, from `sit` to `sitx` and back. |
| `lean` / `unlean` / `sitback` (men) | Sit back wide: hips forward, one foot out and one stretched forward, spine back. |
| `sitn` | The native Seated clip, only for sets that had no `sit`. |

- Sets done: altair-one f/m, siberia f/m, beaumont f/m, elysium f/m, observatory f.
- To rerun: `python3 -B castkit/seat.py "<Cast/Playground/Models>" [set...]`.

**people/seat.js** (new, packed after acting.js)

`SEAT.sit(n, q, o)`:
1. Walks the given points to just in front of the seat. `o.direct` says how many final legs go straight in, so the seat's own box doesn't send them round behind it.
2. Turns round on the feet with NPC.turn's steps (no pivot).
3. Plays `seatdown` while the height follows the clip's own hip curve.
4. Lands on the seat and switches to the seated loop with no fade, so there is no pop.

`SEAT.stand(n, o)` does the reverse and ends on the point in front of the seat. Its `o.wait` keeps the person seated for a moment first.

Seated idles: after 14–40 s of sitting quietly (not talking, listening or routed), women cross or uncross their legs and men sit back or come up again. A variant stops as soon as the page changes the clip.

Safety:
- It steps aside whenever the page sets `seated`, `route` or `off` itself.
- It does nothing for a set without the clips, or when `SEAT.CFG.on` is false.
- Errors go to `SEAT.CFG.err`. `globalThis.SEAT13` lists every scene's instance, for checks.

**elysium/story.js**
- `toChair` (the cake): guests come round outside the ring, in through the gap beside their chair, turn on their feet and sit. Before, they walked through the chair.
- Getting up with SEAT.stand, then out by the gap: `leaveRoom` (the hour), `roamAgain`, Gemma in `friendsGather`, `veraUp`, and Aria in `coats`.

**beaumont/story.js**
- `sitAll`: late guests now walk the rest of their way to the table, a little brisker, instead of appearing behind their chairs. A guest hemmed in by a standing group for 3 s, or still not there after 14 s, is placed behind the chair as before.
- Kingsley (after the passage talk) and Philippe (after dinner) sit down properly in the sitting-room bergères through `intoArmchair`. Before, Kingsley jumped about 2 m into his chair from the end of his walk.

**Builds**
- seat.js is packed in beaumont/build.py, elysium/build.py, siberia/build.py and altair-one/adapt.py (both scenes).
- Repacked: Beaumont, Elysium, Siberia, Altair One.
- Smoke check of the four packed pages: SEAT loaded, 0 errors, and idles fired in Beaumont, Siberia and the Altair One club.

## Films

Side by side, before on the left and after on the right, 640x360 per half, H.264 yuv420p, real time at 30 fps, in docs/motion/shots/showcase/:

| File | Shows |
|---|---|
| w3-seat-elysium-sit.mp4, w3-seat-elysium-sit2.mp4 | Alexander and Scarlett taking their cake chairs: through the chair before, by the gap with a turn and a hands-back sit after. |
| w3-seat-elysium-getup.mp4 | Leaving during the hour: up out of the chair and out by the gap. |
| w3-seat-beaumont-dinner.mp4 | Libra dinner: twelve guests appear behind their chairs before; eleven walk in after. |
| w3-seat-beaumont-armchair.mp4 | Kingsley into the bergère: a 2 m jump before, walk, turn and sit after. |
| w3-seat-seated-idle.mp4 | Knees crossed and uncrossed, and a man sitting back (pause shortened for the film). |

Frames and the scratch tools are in docs/motion/shots/seat/ and docs/motion/tools/seat/.

**Overlap check (Elysium).** Body taken as a 0.2 m disc against the 0.29 m chair, every frame.
- Walking-in overlap before: 29–48 cm for every guest (they walked through chairs).
- After: 6–9 cm, and only at their own chair's front edge, where the calves meet the seat.
- At Beaumont the step in through the chair stays; see the placement list.

## Story steps and waits

- Played through in films: `libra-dinner`, `libra-after`, `elysium-cake` (sit, hour leavers). `node systems/test.mjs`: all 37 passed.
- Seatdown takes 1.63 s against the old 1.7 s timer, and seatup 1.47 s against the old 1.5 s, plus a short turn on the feet.
- No story step waits for anyone to be seated, so **no waits needed raising**.
- `cakeTalk` still force-seats any guest still walking, and SEAT stands aside.

## Placement list (for the user; nothing was moved)

1. **Beaumont dining chairs** (beaumont.js `seat(hx+.27,…)`, `dchair`) sit pushed right in, with the seat front at the cloth's edge and about 6 cm between neighbours. They are fixed room mesh, not movable props.
   - No one can sit down from in front of them, so the guests still step in through the chair, and out again at `after()`.
   - Fix: pull the chairs about 0.35 m back from the table, or make them movable props (then seat.js can slide one out and back).
2. **Elysium tulip chairs.** Each has a ±0.6 m furniture box, much bigger than the 0.29 m round chair, which blocks the gaps between chairs for the crowd's avoidance. seat.js walks the last two legs straight in to get round this. A round or smaller box would let everyone else through too.

## Not done, and why

- **Observatory.** Marina's chair (`marinaRounds`) is inside the fast-forward time-lapse, so a real sit would play as a blur, and I left it. The car seats there belong to w3m-cars. There are no NPC benches on the page. The observatory f set has the clips, but seat.js is not packed there.
- **Car-seat sit at the end of each get-in.** That is the seatK ride plus rider.js's settle. It belongs to w3m-cars and r-feel; my proposal is logged in docs/polish/CROSS-EDITS.md, and rider.js is not edited.
- **Route pages** (Libra Piazza and cafe diners, Taurus Coralie and stand-ups, Scorpio banquette, Regents car doors, Aquarius sofa). They use routes/shared/npcbody.js and rider.js, a different engine, and their casts have no seatdown or seatup. npcbody.js:16 already gives seating to seat.js, but porting it means route-cast clips (castkit/seat.py can make them) and hooks agreed with w3m-routes-npc. Not started. Worst of them, from the inventory:
  - `taurus/people.js:79-80`: a 0.55–0.62 m root snap.
  - `regents/story.js:155`: the boys vanish at the car doors.
  - `scorpio/story.js:225`: Bianca rises inside the banquette.
- **School** (opening/afternoon.js: Elliot teleports about 1.8 m into and out of his library chair). Not touched: the Opening is never rebuilt by me, and the user rates the school near perfect. It is a clear win for fix-school-2 if wanted.
- **Clubs.** No scripted sits; the seated ambients get only the idles. The stools have no rung perch: no stool sit-down is scripted anywhere, so a rung clip would never play.
- **For w3m-people.** At Beaumont, a conversation group of ambient guests (Moretti, Ellery, Malhotra) boxes Kingsley in at the windows, and NPC.walkTo's avoidance never finds a way out. The dinner fallback covers it, but the avoidance itself could break such a ring.
