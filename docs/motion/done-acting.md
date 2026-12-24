# w3m-acting: what people do besides walking (wave 3, 23 Dec)

Movements and animations only. Nobody's spot, seat, mark, route or door changed; no x, s, heading, clip weight or walk phase is written by the new code. Every code change is tagged `motion-acting:`; edits outside my own files are in `docs/motion/CROSS-EDITS.md` (and one repack line in `docs/polish/CROSS-EDITS.md`).

## 1. What was most wooden (ranked, from real-time 30 fps films)

Films: `docs/motion/shots/acting/{before,after}/<moment>/` (every frame) and `<moment>.mp4`. Tools: `docs/motion/tools/acting/` (`film.mjs`: virtual clock, every frame stepped at exactly 1/30 s and shot, so the mp4 plays in real time; `close.js`: a closer camera from the player's side of a person; `pair.sh`: the side-by-side showcase).

1. **Road pages, everyone in a talk stood frozen** (Virgo's kerb, the Libra steps, Leo's plaza; the same code on Rivalry, Capricorn, Scorpio, Cancer, Aquarius, Taurus). Listeners: arms dead at the sides, no weight change, only the head turned. Speakers: the one `talk` loop, identical every line and every person; a seated speaker (Vera on the hood) had no talk clip at all, so only the jaw moved. `racekit/rider.js` gave them nothing else (it has no bone hook beyond the head, the jaw and r-feel's arm reach).
2. **Sitting on a car (Virgo's kerb: Vera and Eli on the 911's hood; Leo: Aria on her car's door):** a chair pose with the hands on the knees, floating in the air above the hood. Aria got off her door in one frame (lift 0.47 m to 0, 25 cm sideways).
3. **Getting into a car on the road pages:** he waited at the door with his arms at his sides while it opened by itself.
4. **The Piazza's diners and talkers (Libra):** one talk loop each, forever.
5. **Clubs, Beaumont, Elysium, Observatory (crowd engine):** better already (heads to the speaker, crossfades, own idle rates from motion-npc-clubs), but every speaker's hands did the same loop, listeners never nodded, nobody breathed, the head, neck and chest turned to a new speaker at exactly the same moment.
6. **The school** (Friday talks, Lodge Gate, Monday at the gates): the user calls it "pretty much perfect"; left alone (no clear win that is safe without rebuilding the Opening, which is not ours).

## 2. What was made: `people/acting.js` (new, shared)

One small "brain" per person, seeded per person (nobody in step with anybody) and run on its own clock (`performance.now`, so a page that draws somebody twice a frame, shadow pass and all, moves them once; frame-rate independent at 30/60/144 Hz):
- **Talking:** strokes in time with the line, one after another: `beat` (quick, 0.4-0.6 s), `present` (one hand out), `open` (both hands, palms turning out), `small`; one hand (a dominant side per person) or both; now and then a pause. Each stroke has a quick rise, a hold and a slower fall, a beat of the head on its rise, a small tilt of the head and a turn of the chest toward the gesturing side, and a slight lean in. Where the cast's own `talk` clip already plays, the layer is scaled to 0.8 so the two add up rather than fight; seated speakers (no talk clip) get it all. **Men** gesture at 0.8 of the amplitude with no wrist flicks and lower energy (grounded, not busy).
- **Listening:** nods (sometimes two), 2-6 s apart, a slow tilt of the head (less for men), a bigger weight shift, a glance away and back now and then.
- **Idle:** breathing (chest, shoulders), a slow weight shift of the upper body (two waves of the person's own), fidgets every 6-16 s (a hand that moves, a shift, a roll of the head), glances.
- **Look lead (crowd):** the head gets to a new speaker first, the chest follows late (head eased at 11/s, chest at 2.2/s, on top of npcstep's look).
- **Hands (crowd):** a relaxed curl at rest, each finger a little more toward the little finger, the thumb in; less on a gesture's way out; closed when `c.grip` says they hold something.
- **Reach:** `p.reach={s,x,z}` (road metres) or `{x,y,z}` (world), eased in and out, the nearer hand (or `k`), let go after 3.5 s at most.
- **Hands planted:** `p.plant={to:1}` puts both hands (or `k`) down on the seat behind the hips: sitting on a hood, a door, a wall.

Adapters:
- `ACT.stand(p,M,air,o)`: the road pages' people, in place of `RIDER.stand(p.model,M,air,o)`. The head takes the nods, tilts and glances (`o.head`), the hands take gestures, reaches and plants through rider.js's own two-bone reach (`o.arms`, with the elbow kept down and close: pole down, a little back and out), the root a weight shift and lean of under a degree about the feet. Never overrides an `o.arms` r-feel passes (a race starter).
- `ACT.crowd(c,S)`: the crowd engine (`people/npcstep.js` `NPC.pose` calls it last): bones turned in the model's own space (spine, chest, neck, head, clavicles, upper arm, elbow, forearm roll, wrist, each finger).
Both are wrapped so that an error can only fall back to the old draw (logged once as `ACT` in the console), never stop a page.

## 3. Where it is used

| Page | How | Repacked |
|---|---|---|
| Virgo, Libra, Leo, Scorpio, Capricorn, Cancer | `ACT.stand` in drawPeople; `../../people/acting` in files.txt | yes, tracked names |
| Aquarius, Rivalry, Taurus | same | **no** (lead's rule): copies in `docs/motion/shots/build/after-*.html`; "repack needed" in docs/polish/CROSS-EDITS.md |
| Libra's Piazza folk (`world.js` folkInView) | `ACT.stand` with the folk's clip: the talkers gesture, everyone shifts | yes |
| Beaumont, Siberia, Altair, Altair Street, Altair One, Elysium, Observatory | `ACT.crowd` from npcstep.js; acting.js appended where build.py fills the npcstep marker | yes |
| The Opening (school), courtyard | not touched | - |

Scene choreography (movement only):
- **Virgo, the hood:** hands down on the hood behind the hips as they sit (`sitOn`, `sitDown` from k 0.55), off as they stand (`standUp`).
- **Leo:** Aria's hands on her car's door while she sits on it; she gets down over 0.9 s (hips down, the same 25 cm step to the same place, hands off) instead of in one frame.
- **Get-ins (Virgo Eli, Libra getIn10, Leo getIn):** the hand goes to the door's handle (`doorHandle`, 0.9 m up) for 0.42 s, the door then opens as before, and he lets go once it is 30 % open. Door geometry and door speed unchanged; Virgo's 250 ms wait became the 420 ms reach.

## 4. Films and showcase

`docs/motion/shots/showcase/`:
- `w3-acting-virgo-kerb.mp4`: Vera and Eli on the hood, front three-quarter (before: hands on knees, still; after: hands on the hood, leaning, gestures, nods).
- `w3-acting-libra-steps.mp4`: Pembroke speaking on the steps.
- `w3-acting-leo-plaza.mp4`: the plaza talk with the game's own camera (Eli and Bianca; small at that distance).
- `w3-acting-beaumont-dinner.mp4`: Mrs. Beaumont speaking at the table (before: both hands flat on the cloth for the whole line; after: lifts, open palms and beats in time with the line, hands relaxed, back to the table between strokes).

Other evidence:
- **Get-in reach (Libra getIn10, `libra-getin`):** probe `W.eli.reach.w` 0.39 → 0.95 at the handle, the door starts after it and he lets go (0.13, 0.02) as it opens; the film is from behind him, so the hand itself is hidden by his back. Leo and Virgo use the same code; not filmed.
- **Crowd hands, measured offline** on Beaumont's men's set (`docs/motion/tools/acting/` scratch test, angle of each finger to the forearm, index/middle/ring/little): plain clips 23/14/13/21 deg standing (flat), sitting 31/29/32/39; with acting 24/26/32/33 standing, 32/37/41/45 sitting. The curl is to a target, not added on, so a clip that already curls (sittalk: 4/17/30/43) is not clenched. Hand travel in a gesture: up to 15 cm standing, 9 cm seated; head movement under 2.5 cm.
- **Load and play with acting on:** Siberia (doorman talk), Elysium, Observatory, Altair One (`after/*-chk`), Scorpio, Capricorn, Rivalry copy (free roam, idle), no page errors.

## 5. Checks

- `node systems/test.mjs`: all 37 passed.
- Story steps loaded and played (films above, no page errors in the logs): virgo-kerb (through the hood talk), libra-steps (talk), leo-plaza (talk), scorpio-orpheus, capricorn-gate, rivalry-terms (copy), beaumont libra-dinner, siberia, altair-one altair.
- Page sizes: acting.js adds about 15 kB per page; memory: a few hundred bytes of state per person; no new textures or meshes.

## 6. What's left

- **Road pages, deeper acting** needs a bone hook in `racekit/rider.js` (r-feel's): proposed in CROSS-EDITS.md: `if(o.post)o.post(after,carry,p)` at the end of `stand()` so acting.js could breathe the chest, shrug, roll the spine and curl the fingers there too. Without it, road people's chests don't breathe and their fingers stay as the clips have them.
- **Eyes:** no eye bones in either cast; the lead is head before chest only.
- **Hold.js grips:** `c.grip` closes a crowd hand, but no road or club page uses props/hold.js yet, so nothing sets it; Hold doesn't expose who holds what.
- **Sit-down / stand-up on chairs and stools in the clubs:** still the 0.4 s crossfade (motion-npc-clubs); the cast sets have `sitdown`/`standup` only at Beaumont.
- **Leaning on rails and walls, knocking, pointing, waving:** `p.reach` and `p.plant` make them possible on road pages; not choreographed into any scene this round.
- **Eli on the road pages:** w3m-elimotion is moving him to the school's Motion actor; when that lands he no longer gets these layers there, and his get-in reach needs the actor's own hand-on-door.
