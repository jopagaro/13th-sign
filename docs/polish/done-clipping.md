# fix-clipping: done (polish round, 23 Dec 2026)

Goal: no clipping or glitching that the player moves with. Plan: `audit-clipping.md` (24 findings) and `audit-clipping-parts/*.md`.
Every edit in a file fix-clipping does not own is one line in `CROSS-EDITS.md` (search "fix-clipping"). Nothing committed.
Shots: `shots/clipping-fix/{school,clubs,routes-onfoot,roads}/{before,after}/`. Probes: `tools/clipping/` (audit) and `tools/clipping-fix/`, `tools/clipping/roads-fix/`.

Tests after all changes: `node systems/test.mjs` 36/36 pass; `node routes/road-story.test.cjs --drive` passes.

## Shared (systemic) fixes

| # | Fix | Files | Findings |
|---|---|---|---|
| 1 | **Follow camera may come all the way in** (Altair's camTarget: target nudged out of walls, `max(dist,0)` instead of a 0.6 m floor; walkCam looks along the view so it works at 0 m, small fov widen when close; Eli fades as before) | `beaumont/beaumont.js`, `elysium/elysium.js`, `observatory/observatory.js` | #1 |
| 2 | **Camera volumes inset past the near plane**: Elysium `RR-.45`, Observatory `RD-.35`, Altair vestibule/arch split, Beaumont stair headroom cap (`stairTop()`), North Hall ceiling `HT-.55` (opening) | `elysium/hall.js`, `observatory/place.js`, `altair/altair.js`, `beaumont/beaumont.js`, `opening/adapt2.py` | #6, #15, #19, #20, #24 |
| 3 | **Ghosts turn solid again**: a ghost that has stopped (no route, not riding) is solid once Eli is 0.7 m clear; seated people block at the knees (0.28 m in front, r 0.42) | `collide()` in beaumont/elysium/observatory | #5 |
| 4 | **Props solid on raised floors**: `props13.js` makes floor pieces solid on the floor being built (`FLOORZ`), not only at z 0 | `{beaumont,elysium,observatory}/props13.js` | #14 (commode) |
| 5 | **Oriented car blocks**: new `routes/shared/carblock.js` `carBlock(b,s,x,a,L,Wd)` builds a parked car/bike's footprint from its heading | taurus (also Sagittarius), capricorn, aquarius, virgo `people.js` | #9 |
| 6 | **Blocks after cars move**: `parkMe();cast();` (Rivalry), `parkMe();cast10();` (Libra), `blocks()` after the Aquarius cones | rivalry/libra/aquarius story | #7, #10 (part) |
| 7 | **Route walk cameras**: Leo gets a pull-in (it had none) incl. Altair's wall; Cancer pulls in at umbrella poles and ducks under canopies; 7 pages' BLOCK pull-in steps 0.1 m and eases (in at once, out slowly) instead of popping | leo, cancer, aquarius, capricorn, libra, rivalry, sagittarius, taurus, virgo `story.js` | #11, #22, systemic 1 |
| 8 | **One way into/out of a car at Capricorn**: barrier, forecourt (Eli and Conrad), top, after the race all go through the open door (the page's own Front Gates boarding) | `routes/capricorn/story.js` | #8 |
| 9 | **School doors** (owned): a doorway is drawn through at once but becomes walkable only once the leaf is half open (`walk`, front doors 0.65); every swinging leaf, once open past 60%, is solid where it stands (its open footprint + 0.2 m goes into its scene's BOXES automatically, so Room 207's leaf no longer stands in his shoulder's way) | `opening/shell.js`; `opening/main.js` (`walk:.65`) | #13 (S1, S2) |
| 10 | **Race chase camera**: sideways swing soft-limited to `half(s-behind)+0.6` (tanh ease, no pop); the same on the bike | `racekit/race.js`, `racekit/bike.js` | #2 |
| 11 | **Scenery out of the drivable band (moved, road not narrowed)**: Taurus drive cypresses skipped near the lap, vine rows to 9 m; Pisces containers laid away from the road; shared guard rail at least `limit+0.95`; verge ferns set back by their card width; Aries pier paved at road level; Sagittarius Front Gates leaves swung flat and the road meets the flat avenue | taurus places/land, pisces legs, going-home landmarks, aries landmarks, keep-up academy, sagittarius road | #3, #12, #17, #18, #23 |
| 12 | **Recover/crash snaps**: `putBack()` takes the clearest of centre/sides when an opponent is alongside; the bike's crash slide eases in to the rail instead of snapping 1 m | `racekit/main.js`, `racekit/bike.js` | roads E |

## Page-by-page (beyond the shared fixes)
- **Beaumont**: music stands solid; the five palms' fronds boxed; stair camera capped (black-screen stair shots now show the room: `clubs/after/sheet-cams-after.jpg`). End-chair box left out on purpose (story.js lifts it so the far side can be left).
- **Observatory**: telescope pier r>1.05, step lane `STEPW-.45` + cheek walls, essay chair boxed until he sits; another agent's new boulders were spilling onto the terrace and lot (≈1,160 clip cells): blobs reaching within 0.4 m of where he walks are skipped.
- **Elysium**: stair and camera 0.45 m off the round wall; head kept under the dome on the upper treads.
- **Altair** booth pockets from x -2.72; **Siberia** stair lane, monitor stacks, podium; **Marlowe St** furniture blocks grown 0.15 m.
- **Rivalry** second café table + umbrella, planters, terrace light poles, village power poles, house front, picket fence.
- **Virgo** hydrant, news boxes, bins, Altair's ropes (lane to the door kept open). **Regents** leaving paths go round the planters. **Leo** lawns not walkable. **Capricorn** Front Gates pier boxes on the drawn piers.
- **Libra race start**: the floating Maserati shot was of the old street; in the current U-turn the Porsche drove into her (now keeps ≥6.8 m) and pulled out through Tripp's car (now backs up and leaves on full lock); the Maserati pitches/rolls with the street.

## Probe numbers, before → after
- Clubs (clusters ≥10 cells / bad camera samples / samples at the 0.6 m floor): Beaumont 10→1 / 407→149 / 159→0; Elysium 5→4 / 328→125 / 205→8; Observatory 7→3 / 494→201 / 274→6; Altair 4→0 / 91→38; Siberia 5→0 / 305→293; Marlowe St 25→1.
- Roads (probe hits touching a car on the rail): Pisces 3143→78, Taurus 42→3, Sagittarius 27→12.
- Routes: walk probes — Rivalry Porsche now stops him beside it (was its centre line), phantom wall gone; Taurus barn stops 0.8 m sooner (was 0.4 m inside the tail); Capricorn stops behind the tail (was 0.27 m in) and reaches the flank (was an invisible wall 1.7 m off); Capricorn door film shows door open, sit, door shut.
- School: `tools/clipping-fix/school/door.mjs`: doorway not walkable at a 0.18 (was walkable from frame one); open leaf boxes present after the swing; standing where the open 207 leaf is, collide pushes him to x 4.32 (clear of the leaf). `front.mjs`: running at North Hall's front doors from 3.2 m, the doorway opens for walking at a 0.67 and he crosses into the quad at a 0.82, no errors (`school/after/front-*.png`).

## What's left
- **Aquarius getting in/out of the 911 is still a teleport (#10)**: the 911 there is the street model, not the player's rig; handed to fix-aquarius (CROSS-EDITS), who is rebuilding the garage.
- Not done: Taurus sleepers, garage lift arms, the 5–8 cm pop on getting out at Cancer/Libra/Taurus (a fix was tried and reverted as too risky), Rivalry's open iron gate leaves at the top.
- Still in the probes: Beaumont's palm fronds above 1.05 m block the camera (the camera test doesn't see them); Elysium street posts at y≈-4; Observatory door frame and far gate posts; Siberia camera count barely moved (305→293, not investigated).
- For fix-trees (logged): tree pictures inside the race band (an oak on the Taurus county road, forest cards on Pisces' mountain stretch).
- The Academy gate finish taper (#4): fix-night moved the Going Home / Virgo finish to the Lodge Gate; Pisces stops before its gate. Pisces tunnels' walkway kerb (#8) not rechecked.
- Not verified: opponents/traffic overlapping in motion (only the Libra lead-in was checked), page hand-over snaps, held items one by one, bike crash pose. The stand-alone Altair page renders nearly black headless with the new look.js layer (fine with `#look=off`) — for fix-art/fix-render.
