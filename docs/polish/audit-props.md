# Audit: what the dialogue talks about that the player can't see

Polish round, 23 Dec 2026. Audit wave: read-only. No game files were changed.

**The user's complaint.** "You can't see the walkie-talkies when they hand them out from dad's boat, so you have no idea what the kid is talking about." They found the same thing all through the game.

**How this was checked**
- Every scene in every day's script was read in story order: `writing/*/SCRIPT.md`, the compiled `dialogue-*.js`, the hall, faculty and texts JSON, and the lines kept in page code (`routes/*/story.js`, `altair-one/night.js`, `siberia/siberia.js`, `beaumont|elysium|observatory/story.js`, `opening/*.js`).
- Each reference was checked against the source code of the page that stages it: the models, the cue handlers, the camera calls and whether anything passes from hand to hand.
- The checks are in the page source. The built `The-13th-Sign-*.html` bundles may be older than their source.
- Every cue in the data was listed, with whether any page code names it: `tools/props/cues.mjs`. Its output overstates what is staged; see "Systemic" §2.
- The radio scene was screenshotted: `shots/props/radios-*.jpg` (see the end of this file).

**Key to the "vis" column.** **no**: not modelled or not shown. **part**: shown, but wrong or unreadable, the camera is elsewhere, or the hand-over isn't animated. **yes**: rows kept only for important objects (keys, cards, things handed over), so you can see they were checked.

**Totals.** The table has 247 rows; some rows cover two or three references. **107 rows are not visible at all** (103 "no", plus contradictions and content that never plays). **72 are only partly visible.** 59 are yes rows, kept as checks, and 9 are open or need a screenshot. Lines that are only words, like past events and remarks about things off screen, were left out.

---

## Fix these first (the player is lost without them)

1. **Saturday 10:31 `sat-radios`: Charlie's dad's marine radios.** The scene is talk only.
   - Missing: the canvas bag, the radios, the hand-out, Tripp waiting in his idling car, and the radio thrown in his window.
   - Every radio line afterwards depends on this scene: Regents "Is this on?", Cancer "We're always on it", Taurus and Sagittarius on 13, Leo "I can hear all of you", Rivalry "I heard you all on channel thirteen", Pisces "Charlie's radio is still in the car", Monday "Charlie's radio on the seat".
   - No radio is modelled anywhere in the game.
2. **Friday 3:40 AM, bed.**
   - Lines: "I count six feet… Two of the feet go back under the duvet" and "He's very flat."
   - Missing: the pillow, the loafers, the feet and Caldwell's flashlight. Eli is hidden (`p.gone=1`). The night's last joke plays over a made bed.
3. **Friday: the drainpipe and Darius's shoe.** These are set up at 3:45 PM and 10:40 PM, reported at Siberia, texted four times, and paid off at 3:30 AM. None of it is ever seen:
   - No pipe off the wall, none on the lawn, and no Briggs. His written barks never play.
   - The shoe never leaves Theo's hand and never goes in a door.
   - The words also disagree on which door: "green door" or "service door".
4. **Sunday 10:00, Pembroke's office: the keys.**
   - Missing: Theo's five old keys, the five sets laid on the silver tray, and the swaps. The swap is only a HUD bar.
   - The camera is pinned under the desk, so the desk top, his watch, the barometer and the laminated pass are never in frame.
   - "Your car is running under my window" shows no car, and the office window faces the wrong way.
5. **Saturday 8 PM, Mrs. Thayer's four pages.**
   - Never seen: at dinner (`list` only moves the camera) and in Pembroke's hand on the steps.
   - They are what costs Eli on Sunday, and Charlie's eleven texts depend on them.
6. **The key-tag chain.** Lyle's scales name three tags: "Two curls. A bull's head. An arrow." Each must read when it is first seen, and none does:
   - Coralie's crab tag has no glyph and no close-up.
   - The bull label has no close-up, and it is on the back of the bottle.
   - Alexander's arrow key isn't modelled.
   - The payoff is Vera's M-with-a-loop tag at the Lodge Gate ("It's not an M." / "Me."). It is never shown: `W.key` is never set in the won branch, and in the lost branch the cue turns it off.
7. **Saturday 6:36, the empty hanger and Fitz's note.** The `closet` cue is a camera move and a door sound, and `note(){}` is empty. Eli reads a note nobody can see, standing at a wardrobe full of shirts.
8. **The scarf chain.**
   - Darius finds it: the handler `scarf(){}` is empty.
   - "In your pocket": there is no corner showing in Eli's pocket.
   - `scarf-back`: nothing passes.
   - Bianca's "mother's scarf" appears only at the plaza drop.
9. **Saturday 9:50, the essay.**
   - It disappears from Eli's hand the moment he pulls it from Gus.
   - Hargreaves never holds it to the window (the ear print) and never files it.
10. **Siberia.**
    - Marcus "holds out a key": nothing passes.
    - Marcus "crouched with a flashlight" finds "that scratch": he just stands. The Siberia renderer can't put anything but a glass in a hand.

---

## The table, in story order

### Friday

| step | line id | words (short) | referred to | vis | fix | file(s) |
|---|---|---|---|---|---|---|
| classroom 15:15 | classroom `vera-approaches` | (Vera at his desk) | Vera walking up | part | She pops in already standing at VSPOT. Start her at her seat and walk her the 1.5 m with `veraWalk` | opening/people/people.py `talk()` |
| classroom | classroom l.2 | "Is that your Porsche outside?" | the red 911 | no | Fine off screen. Optional: red car in the window shader `outside()` | classroom/classroom.js |
| classroom | `eli-gives-number` | "Can I get your number?" | phone, the number changing hands | no | Unhandled. On the cue, play Eli's `phone` clip with `A.grip('r','phone')` (people.js already draws the handset) for 2.5 s. Vera in `desk` (writing) | people.py, opening/people/people.js |
| classroom | `charlie-leans` | "Bro." | Charlie leaning across | part | Cut to the boys only. Acceptable | classroom.js |
| hall 15:33 | lib-elliot `elliot-points` | "Gallery. Shelf eight twenty-two." | pointing up at the shelf | part | No handler, no point clip. Add a cue handler: Elliot stands, and the camera tilts up to `L.book.at` for 1.2 s | opening/afternoon.js:119 |
| hall | lib-book | red book, envelope, "he dies" | book on shelf 822, essay slip | yes | LBOOK mesh plus the 2D card | opening/wing/wing.js |
| hall | lib-desk / lib-tucker-after / shortcut-book | "You've had that out already." / "Is that her handwriting?" / "Is that the Sinclair book?" | the book or essay in Eli's hand | no | The card closes and his hands are empty. Hold a small `book` mesh in front of Eli each frame (the `holdBoard()` pattern) until Room 207 | afternoon.js, opening/quadprops.py |
| hall | lib-elliot-brings | Elliot brings the book | book in Elliot's hands | no | Same held book | afternoon.js:110 |
| hall | overheard lib-words | "How long is a thousand words?" | Gus's blank sheet | no | Low priority: a paper quad on the far table | wing.js |
| hall | overheard stair-gears | "Hear that? He missed third." | a car on the drive | no | Engine one-shot when the bark plays | afternoon.js `passing()` |
| hall 15:40 | quad-lawn | "Who drove on my lawn, Mr. Briggs?" | tyre track on the lawn | no | The `marks` mesh exists (placed only on Saturday). Place one by Pembroke and Briggs on Friday | afternoon.js `people()` |
| hall | quad-film | "Say something honest… Cut." | Bram's camcorder | no | Camcorder extra or held mesh | castkit/cast.py, afternoon.js |
| hall | quad-cards | "Double or nothing." | cards on the bench | no | Card quad on the bench (low) | afternoon.js |
| hall | quad-phone | "Mama, they're all in coats." | Hugo on the phone | no | He talks to nobody. Use the `phone` clip and handset | afternoon.js, people.js |
| hall | quad-towel | Kip: towel, no shoes | towel | ? | Check the look on screen | opening/people/cast/s.json |
| hall | chirp `ashby-writes` | "Is the car registered?" | Ashby writing in his book | no | `talk('chirp')` passes no cue map. Reuse blacktie.js:208 and give him a notebook | afternoon.js:172 |
| hall 15:45 | shortcut `theo-opens` | "Theo has the shoe." | knock, door, shoe in Theo's hand | yes | `holdShoe()` | afternoon.js:165 |
| hall | shortcut | "Any door stays open if you've got a shoe." | shoe wedged in a door | no | The shoe stays in Theo's hand. After the talk, put SHOE at the door jamb with the leaf ajar, and keep it there. This sets up 3 AM | afternoon.js:165, backstair/join.js |
| room 22:31 | text elliot-left-a-book | "ITS ON YOUR DESK" | red book on Eli's desk | no | Add the book on his desk when `lib.book` isn't set | room/dorm.js, people.py |
| room 22:38 | dorm-friday | "Did she text you yet? Check." | phone | yes | handset in hand | — |
| sneak 22:40 | julian-with-someone (texts) | "cant talk / with someone" → "HE IS EATING CEREAL" | Julian alone with cereal and a phone | part | Julian is there, but no cereal and no phone. The gag is the picture. Add a cereal box on his knee and the phone clip | dorm/night.js:20 |
| sneak | hall sebastian | "Your eyes are shut." / "That is a sofa." | Sebastian lying flat, arm over his eyes | no | He sits upright. Use the `lie` pose (satend.js ASLEEP) with an arm over his face | dorm/night.js:20,119 |
| sneak | hall sebastian `log` | "Put a log on." | a log onto the fire | no | `talk()` there ignores cues. Handle `log` (walk to the hearth, a log mesh, a flare), or cut the cue | dorm/night.js:91 |
| sneak | hall darius | "It sounds like a fax machine." / "Wait for track four." | player, speakers, music | no | Two speaker props and a quiet positional loop by the sideboard | dorm/dorm.js, dorm/night.js |
| sneak | hall theo | "Don't touch those. They're in an order." | problem sets on the low table | no | Paper quads on the table. Theo on the rug | dorm/night.js:21, dorm.js:208 |
| sneak | hall theo | "You want the Honda?… can't find the bike key." | Theo's Honda in the car park | no | THEOBIKE is placed only on Saturday. Place it on Friday night and at 3:30 AM | opening/main.js, saturday.js |
| sneak | hall toby / faculty caught | "I'm counting." / "This is going in the book, new boy." | stopwatch; Ashby's book | no | Low priority | dorm/night.js |
| altair-street 23:20 | vera-altair | "go in / my friends are at the bar" | Vera's Ducati at the kerb | yes | — | altair-street/street.js:263 |
| altair 23:24 | `vera-watches` / `vera-gone` | "Ask her." / empty ledge | Vera watching; helmet gone | yes | `T.look`, helmet on the ledge. The glass was dropped on purpose (no-drink rule) | altair-one/night.js:72-81 |
| leaving 23:55 | altair-out `door-opens` | doorman opens the door | doorman's hand on the door | part | OK | night.js:134 |
| leaving | `the-dry-patch` | "Her bike's gone." | dry patch | yes | `T.look` at the DRY shader | night.js:145 |
| leaving | `aria-looks-in` | "Is that a tape deck?" | the dash tape deck | part | Camera frames the two of them, not the dash. Add a 1.2 s `T.look` through the window at the console | altair-one/night.js:146 |
| aries 00:10 | grid | "Stay off the streetcar tracks." | tracks | yes | — | routes/aries/world.js:127 |
| cruise 00:40 | road | "Hello?… Vera gave it to me." | Aria on the phone ahead | part | Voice only. Acceptable | — |
| cruise | `tram` / `vera-passes` | "This light's always red." / "Did you see that bike?" | tram light; Vera's bike on the drawbridge | yes | life.js | routes/altair-to-siberia/life.js |
| siberia 01:00 | siberia-door `doorman-looks-at-car` | "Everybody's with Aria… Go on." | the Porsche at the kerb | no | The page starts inside; there is no street. Move the beat to the end of the cruise page, or change the line to "Red Porsche? Go on." | siberia/siberia.js:350 |
| siberia | siberia-barman `barman-tap` | "Nine dollars… It's imported." | water from a tap (the joke) | no | Generic camera turn only. Add a tap mesh, a water sound and the `glass` clip on the barman | siberia/siberia.js:382, scene.js |
| siberia | siberia-gemma | "You've had four beers." "Three." | Marcus drinking | no | Marcus is in `stand`. Use the `glass` clip and a bottle | siberia/scene.js:273 |
| siberia | `marcus-gives-key` | "Don't drop it." | key passing hand to hand | no | Camera only. The renderer draws only `glass` extras (siberia.js:497). Add a key extra on hand_r, plus a general extras draw like beaumont/crowd.js | siberia/siberia.js:302,497, castkit/cast.py |
| siberia | objective | "Marcus's bike, the red one" | a red bike in the bay | ? | Check that one bay bike reads red | siberia/bikes.js |
| going-home 03:15 | siberia-after | "sat on a crate for an hour" | crate, seated | no | Minor: `sit` on a crate | siberia.js:420 |
| going-home | `marcus-finds-something` | "What's that?" "That scratch was there." | crouch, flashlight, scratch on the tank | no | Turn plus frame only. Needs a crouch clip, a flashlight with a light spot, and a scratch decal | siberia.js:305, bikes.js, castkit |
| going-home | `gemma-looks-at-aria` | Aria looks at the floor | heads | part | Nobody's head goes down | siberia.js:306 |
| going-home | charlie-room-checks | "Eli has turned the phone round" / "What's a Briggs?" | phone shown to the others | no | The Siberia hero has no phone clip. Port the opening grip | siberia/siberia.js:337, siberia/media/hero.json |
| going-home | siberia-briggs | "Service door. Darius's shoe." | — | words | Clashes with 3:30 "Green door". Pick one: "Service door. Darius's shoe's still in it." | writing/friday-part-two/scenes.json |
| race-home 03:16 | texts | "BRIGGS FOUND A DRAINPIPE ON THE LAWN" / "I PUT A PILLOW IN YOUR BED AND SHOES" | promises of pictures | texts | Each must be seen at 3:30 and 3:40 (below) | — |
| service-entrance 03:30 | yard | "You're wet." "It was a deep shortcut." | Theo soaked | part | He's there but dry. Darker, glossier cloth and a puddle at his feet | opening/main.js:95 |
| service-entrance | yard | "Darius's shoe's still in it. You go first." | shoe in the door, door ajar | no | Leaf ajar about 15° with the white shoe (`shoeOnly`) at its foot | opening/main.js:164-169 |
| service-entrance | (sneak, theo-pond) | the shortcut | Theo's bike parked | no | THEOBIKE beside the Porsche | opening/main.js |
| service-entrance | barks `briggs_outside` (never played) + text "BRIGGS IS OUTSIDE" | "That was a good drainpipe." | Briggs carrying the pipe; the gap on the wall | no | Add Briggs to the quad with a held `pipe` mesh, play the barks within 6 m, and leave one North Hall downpipe missing | opening/main.js, quadprops.py, courtyard/scene.js:52 |
| service-entrance | caldwell rounds | "Feet, please." | Caldwell's flashlight | part | No flashlight. Add a moving point light | opening/return.js |
| bed 03:40 | bed-made `light-under-door` | pillow, loafers sticking out, flashlight | the fake Eli | no | Two loafers (`shoe()` in room/dorm.js:162) at the foot and a pillow lump, gated on these steps. A moving light in Caldwell's hand | room/dorm.js:154-162, opening/return.js:96 |
| bed | bed-made | "I count six feet." / `feet-go-in` "Four. Thank you." / "Shoes, Mr. Ophiuchus." | six feet; two go in | no | Show Eli in bed (`lie`), shod feet out beside the loafers, framed from the door under the flashlight. On `feet-go-in`, pull his legs in | opening/return.js:96-102 |
| bed (late) | `caldwell-at-the-bed` | "He's very flat." | fake Eli, flashlight | no | Same loafers, pillow and light | return.js:89-95 |
| bed (late) | `caldwell-turns` | "With your car keys." | keys in hand | no | Minor: grip a key | return.js:92 |
| bed | bed-stand `charlie-thinks` | Charlie rolls over | Charlie turning | no | Turn him on the cue | return.js:105 |
| bed | `phone-lights-up` | phone lights up on the nightstand | the phone screen | part | The camera VIEW.dark looks away, and the nightstand phone glows all the time ("10:38"). Keep it dark, flash it on the cue, and aim at the nightstand | return.js:56-63,105, room/dorm.js:170 |

### Saturday, morning to sunset

| step | line id | words (short) | referred to | vis | fix | file(s) |
|---|---|---|---|---|---|---|
| sat-morning 9:30 | sat-wake `ruler` / `eyes-open` | "Four faces and a ruler" | ruler; friends in last night's clothes | yes | — | opening/saturday.js:53 |
| sat-morning | `eyes-open` | "Theo's hair is still wet from the pond" | wet hair | no | A wet-hair tint on `theo_night` | castkit look |
| sat-morning | sat-essay `all-look` | "Everyone looks at Eli, who still has his shoes on" | heads turn | no | Unhandled (`roomTalk('sat-essay')` has no cue map). Turn the friends' `home` to the player and play `cam(V.all)` | opening/saturday.js:56 |
| sat-morning | sat-gus `gus-rolls` | "The page comes with him, then does not" | page under Gus's cheek | yes | — | saturday.js:69-84 |
| sat-morning | (code) pulled | "Got it. 'The Pigeon in the Poem.'" | essay in Eli's hand | no | The paper is hidden at once (:77). Hold a leaf in front of Eli until it is mailed | opening/saturday.js:77 |
| sat-morning | mail slip | "slip it under the others" | sheet going under the pile | no | Add a sheet at the bottom of PILE on `mailed()` | saturday.js:111,192 |
| sat-morning | sat-mail-done `under-the-pile` | "holds it up to the window… the print of an ear" | essay in Hargreaves' hand, the ear print | no | He walks 0.7 m. Move a leaf to his hand, lift it to the window, close `cam()`, and add an ear-print decal | saturday.js:113 |
| sat-morning | `files-it` | "puts it in Miss Sinclair's box" | sheet into a labelled pigeonhole | no | Slide the leaf into a cell and label it "SINCLAIR" | saturday.js:113,190 |
| sat-quad 10:31 | sat-quad | M6 on the grass, Tripp and Brooks leaning, Ashby's board | M6, board, post, marks | yes | `holdBoard()` | saturday.js:124-147 |
| sat-quad | sat-quad | "Bring the one in the suit." / "Do I need shoes?" | Sebastian in last night's suit | part | Suit yes. Shoes optional | — |
| **sat-quad** | **sat-radios** (header) | "Charlie has a canvas bag" | canvas bag | **no** | Build a `bag` (canvas tote) in quadprops.py and hold it at Charlie's hip from `settled()` on (the holdBoard pattern) | opening/saturday.js:149,166, quadprops.py |
| **sat-quad** | **sat-radios** | "Everybody gets one. Channel thirteen." | radios handed out | **no** | Build a `radio` (yellow or grey marine VHF handheld with an antenna). On this line lerp one from Charlie to Eli and one to Sebastian (like `tossKey` in cancer), with `cam()` on the hands. Keep each held until they get in their cars | saturday.js:166, quadprops.py |
| **sat-quad** | sat-radios | "My dad's boat." / "He's got, like, nine." | where they come from | no | Words land once the radios are seen. Optional: a boat name stencilled on them | quadprops.py |
| **sat-quad** | sat-radios (header) | "Tripp is already in his car at the far end, engine running" | Tripp in the idling M6 | **no** | `Q.TRIPP.gone=1`: the M6 is empty, silent, and about 9 m away, probably out of frame. Seat Tripp and Brooks in it, play an idle loop, and frame the M6 behind Charlie | saturday.js:148,166 |
| **sat-quad** | sat-radios | "I threw one in his window. I want to hear him lose." | radio thrown through Tripp's window | **no** | Best: Charlie lobs one through the open window as Eli arrives (a lerp and a thunk). Minimal: a `cam()` on the M6 window, Tripp holding it up | saturday.js:166,171 |
| sat-quad | sat-m6-call `tripp-phone` | "Four hundred what?" | Theo's FOR SALE card; Tripp's phone | no | Unreachable: `tripp.calls` is never set and no code plays sat-m6-call here. Build the card activity or drop the scene. The dinner and Sunday versions are dead too | opening/saturday.js, beaumont/story.js:175, routes/rivalry/story.js:61 |
| regents 11:00 | GRID | "Not the lane, Eli. That's the city." | the lane is the road to the city | part | Lane is there, nothing labels it. Fingerpost at the fork: "BLACKWOOD PASS · CITY" / "FRONT GATES · BAY ROAD" | routes/regents (academy / signsAlong) |
| regents | TALK | "Is this on?" / "Bro. Is this on?" | the radios | no | Never seen (above). Also no caption says radio: `RADIO='CH 13'` is declared and unused. Add a radio glyph with "CH 13" to every race-radio caption | routes/regents/story.js:4,21 |
| regents | TALK | "That was a bridge." / "I can see a boat." | timber bridge; boats | yes | — | regents route.js, places.js:191 |
| crab-pot 11:20 | sat-chowder | Fitz at the table, Brooks gets out, bread, a boat | table, fair, boats | yes | — | regents places.js, scenery.js |
| crab-pot | sat-chowder-won/lost | "Loser buys." / "I've got four dollars. And this one's Canadian." / "I've got it." | the bill; Charlie's money | no | A bill folder on the table by the payer (switched by `regents.won`); a few bills and a coin by Charlie | routes/regents/scenery.js:146 |
| crab-pot | sat-chowder-tonight | "Do you even own a tux?" | Fitz sizing him up | part | Optional head move | regents/crowd.js |
| crab-pot | text coralie-hi | "come to the solarium" | Eli reading his phone | part | Phone UI carries it | — |
| solarium 12:30 | sat-beach-hello | "Coralie comes down the steps with tongs" | tongs | part | No tongs. Bake a hold or drop "with tongs" | routes/cancer/people.js, castkit/race.py |
| solarium | `charlie-ice` | "carrying ice for the rest of the scene" | box of ice | part | The `carry` clip plays, but **no box is drawn**: a mime. Add an ice tub PIECE at Charlie's hands (copy taurus people.js:96) | routes/cancer/people.js |
| solarium | sat-kevin | "Not that one. That's Kevin." (and later text "did you meet kevin") | the crab in the bucket | part | Kevin is a 5.5 cm cylinder the camera never looks down at. Remodel him as a crab of about 12 cm with claws, and ease the camera down to the bucket | routes/cancer/places.js:129, story.js:131 |
| solarium | sat-tess | "takes her sunglasses off" | sunglasses | no | Add glasses to w_tess, or cut the words | castkit/race.py:549 |
| solarium | `charlie-pool` / `charlie-under` | into the pool in his clothes | Charlie sinking | yes | No splash. Add a splash ring and a sound | cancer/story.js:205 |
| solarium | (code) outOfPool | Charlie dripping | wet clothes | no | `ch.wet=1` is set and never read. Darken and gloss the cloth | cancer/people.js |
| solarium | `cream-cabriolet` | "An old 911 Cabriolet, cream, under a sheet" | sheet pulled off | yes | `pullSheet` | cancer/story.js:182 |
| solarium | `key-toss` | "She throws him a key." | key hand to hand | yes | `tossKey` lerp | cancer/story.js:191 |
| solarium | sat-no-roof | "a little silver tag: two curls" / "Does that say sixty-nine?" "It's a crab." | the crab tag, readable | **no** | Coralie's keyring isn't modelled. The thrown key's tag is a plain 4 cm box. Give it a "69/crab" glyph and a close `W.look` on her raised hand. Pays off at Lyle's scales | cancer/people.js:149-159, story.js:136 |
| cancer 1:40 | road | "Are you on thirteen?… We're always on it." / "Is this on?" (Charlie on the deck) | radios; Charlie with the third radio | no/part | Captions only; Charlie at the rail holds nothing. Add the CH 13 glyph, optionally a radio PIECE at his hands | cancer/story.js:9,296 |
| cancer | road | "That's my dentist's house." / "Honk at the lighthouse" | house, lighthouse | yes | — | cancer places.js |
| cancer-after | `coralie-bread` | "She eats a roll" | roll | part | No roll, no eat clip. Add the clip or change the words | cancer/story.js:444 |
| cancer-after | `hug` | "There is butter on his shirt now." | butter stain | part | Optional decal, or cut | castkit look |
| cancer-after | sat-leave-charlie | "He'll burn." / "Only that side." | Charlie asleep half in shade | yes | Burn: the `halfRed` look exists later (Black Tie, Sunday) | — |
| vineyard 3:00 | sat-grant | ham, knife, sleeves rolled | ham and knife | part | The knife lies on the board, not in his hand. Acceptable | taurus/places.js:46 |
| vineyard | `eats` | "Eat that." / Eli eats it | ham slice on Eli's plate | part | `deat` clip on an empty plate. Turn on a ham-slice PIECE | taurus/places.js:145, story.js:134 |
| vineyard | `eats` | "Grant pours him a glass… a bottle with nothing on the front but a bull" | the pour; the bull | part | The glass and bottle pop on; no pour; the bull is on the back label. Animate the bottle from Grant to Eli with a pour sound, and put the bull on the front | taurus/story.js:134, people.js:100, places.js:154 |
| vineyard | `label` | "The bull on the front, once more, up close." / "Nice cow." | label readable | part | No close camera; label about 6 cm at 3–4 m. Add a 2 s close look. Pays off at Lyle's scales | taurus/story.js:135 |
| vineyard | sat-empty-chair | "The chair beside Eli's. A peach stone on the plate." | Vera's empty chair | part | Stone is 1.6 cm and the camera doesn't look. Ease the camera to the chair; a bigger stone and a dropped napkin | taurus/story.js:103, places.js:44 |
| vineyard | sat-boots `wrench` | "Pass me the big one." / "He puts a wrench in it." | wrench handed over | **no** | `PIECES.wrench` exists and is never turned on. Show it on a toolbox and lerp it to the boots' hand | taurus/story.js:119, places.js:152 |
| vineyard | sat-sinclair | Jaguar, box under one arm, "returning a carburetor", "oil on my sleeve" | Jaguar, box, stain | yes/part | Stain optional | taurus/people.js:98,125 |
| vineyard | `grant-finishes` | "He folds the napkin." | napkin | part | Optional | taurus/story.js:142 |
| taurus 4:00 | road | "That's Hank on the tractor. Wave." / "There's cake!" | Hank; Grant speeding | yes | — | taurus people.js:87 |
| taurus-after | won/lost | "Take the case." | case of grape juice | yes | PIECES.case | taurus/story.js:124 |
| cake 5:00 | `table-quiet` | "Forks stop. Everyone looks at Coralie." | forks | part | Heads turn; nobody holds a fork. Acceptable | sagittarius/story.js:108 |
| cake | sat-arrow | "a small silver arrow on his key" / "What's the arrow for?" | Alexander's key and arrow tag | **no** | No key mesh on this page. Copy cancer's KEYMESH with an arrow tag and a close camera. Pays off at the scales | sagittarius/story.js:109,115 |
| cake | sat-arrow | "Beside the Ford GT" | Ford GT | part | It is Aria's `aria` body in silver. Source a Ford GT | sagittarius/story.js:57; also pisces legs.js:296 |
| sagittarius 5:10 | road | "Look at that." "All of it." | sunset over the sea | ? | Probably fine; screenshot | — |
| sagittarius-after | won | "That's my school." / "It looks like a hospital." | forecourt and tower | yes | — | sagittarius/story.js:343 |

### Saturday, Black Tie to bed

| step | line id | words (short) | referred to | vis | fix | file(s) |
|---|---|---|---|---|---|---|
| bt-card 18:30 | sat-card | "an envelope the size of a menu" | envelope in Mrs. Caldwell's hand | no | Optional cream slab held in front of her | opening/blacktie.js:43 |
| bt-card | `card` | gold edge, "Bianca" in pen | the invitation | yes | DOM card overlay | blacktie.js:45 |
| bt-hanger 18:36 | sat-hanger | "Charlie is exactly half red" | half red | yes | `halfRed` | — |
| bt-hanger | `closet` | "The closet opens." | wardrobe door | part | Camera plus sound; the door is baked static. Swing a leaf, or accept it (screenshot) | blacktie.js:61, room/dorm.js:226 |
| bt-hanger | sat-hanger | "That's a hanger." / "It was on that." | an EMPTY hanger | **no** | The wardrobe shows five shirts. Show a bare hanger leaf (`hangGeo`) centred in RV.closet | opening/blacktie.js |
| bt-hanger | `note` / "Borrowed this. Knew you'd be cool. Fitz." | note pinned to the hanger | the note | **no** | `note(){}` is empty. A paper slab on the hanger, plus a handwritten DOM note copied from `#bt-card` | opening/blacktie.js |
| bt-carrow 18:45 | `ashby-writes` | "Ashby opens the book and writes it down" | book and pencil | part | A step and a pose; no book. Draw a ledger and pencil at his palms, or a lectern | blacktie.js:208, opening/carrow/house.js |
| bt-carrow | sat-carrow-tie `tie-done` | "Chin up." | Tripp tying Brooks's tie | yes | IK hands | blacktie.js:163 |
| bt-carrow | sat-carrow-mirror | "I just threw it on." | Fitz at a mirror | part | No mirror. Optional | carrow/house.js |
| bt-carrow | sat-carrow-dad | "Fitz's phone rings" | ring; phone at his ear | no | Ring sound and a phone box at his ear | blacktie.js:239 |
| bt-carrow | `fitz-jacket` / `fitz-goes` | "steps out of the pants… in his socks" | Fitz without trousers; heap at his door | part | `fitz_shirt` still has full-length trousers. Make a bare-legs variant (screenshot first) | castkit/cast.py:33, blacktie.js:241 |
| bt-carrow | "Take your tux" | the heap, then the tux in hand | tux | yes | `drawTux` | blacktie.js:183 |
| bt-dressed 19:05 | sat-dressed | "Darius is doing the tie." / "Stand still." | Darius's hands at Eli's collar | part | Reuse Carrow's `handsOn`/`reach` IK | blacktie.js:102 |
| bt-dressed | `scarf` | "finds a silk scarf in the pocket… a corner shows" / "It's yours now." | the scarf | **no** | `scarf(){}` is empty. Scarf in Darius's hand (navy/gold like SCARFMESH), then a pocket corner painted on Eli's black-tie models | blacktie.js:103, castkit |
| libra-road 19:25 | (dinner, later) | "right under my bedroom… Blackwood Pass" | Mrs. Thayer's house | no | Optional: a house with one lit window above a pass corner | routes/libra/world.js, routes/virgo |
| libra-door 19:58 | sat-keys-inside | "Keys go inside." | valet, the key he keeps | yes | — | routes/libra/story.js |
| libra 20:00 | sat-lyle | "with a list" | Lyle's guest list | no | Optional card holdable | beaumont/cast.js:10 |
| libra | `scales` | "Two curls. A bull's head. An arrow… that pan goes down" | scales, tags, his key | yes | Tags modelled, PANS close-up, `putKeyIn` | beaumont.js:308, story.js:89 |
| libra | sat-are-you-parking `brooks-laugh` | "That's my tux." | Brooks; Fitz in grey | yes | — | beaumont/story.js:312 |
| libra | sat-bianca | "two glasses of ginger ale… gives him one… swaps them" | two glasses, the hand-over, the swap | part | Bianca has one tumbler; nothing passes. A second glass, `reach` + `grip(player)` as in `his-key`, and a `swap` cue | beaumont/story.js:305-314, SCRIPT.md |
| libra | sat-bianca | "Your headmaster's here too." | Pembroke in the salon | part | Camera stays on Bianca. Add a faceShot on Pembroke for that line | beaumont/story.js |
| libra-dinner 20:30 | sat-dinner-scarf | "Who has my scarf?" / "In your pocket." | corner in Eli's pocket | **no** | Painted pocket corner and a short shot on his chest | castkit, beaumont/story.js:170 |
| libra-dinner | `scarf-back` | "He gives it to her. Fitz studies a fork." | scarf passing; Fitz's fork | part | Camera on Fitz only; no scarf; Fitz's extras cleared. Scarf holdable passed along, FORKG on Fitz | beaumont/story.js, beaumont.js |
| libra-dinner | `under-table` | "Something happens to Alexander's shin" | kick | part | Acceptable | — |
| libra-dinner | `all-turn` | "The table turns to Alexander." | heads | part | Camera only. Set the diners' look to Alexander | beaumont/story.js:296 |
| libra-dinner | sat-dinner-m6 `tripp-phone` | "A phone vibrates against crystal." | phone, buzz | no | Dead: `tripp.calls` is never set | beaumont/story.js:175 |
| libra-dinner | `forks` | "Four forks stop." | forks | part | Only Grant holds one. FORKG on four diners, frozen on the cue | beaumont/story.js:118,177 |
| libra-dinner | `pembroke-glass` | "Pembroke puts down his glass." | his glass | **no** | All diners' extras are cleared at sitting (:141, :167). Seat him with `sitglass` and a flute, then put it down | beaumont/story.js |
| **libra-dinner** | **`list`** / "I have them with me." | "Four pages come out of a very small handbag." | clutch and four pages | **no** | Camera on Thayer only. New holdables (like KEYG): a clutch and a folded sheaf; reach them across to Pembroke | beaumont/beaumont.js:685, story.js:177 |
| libra-dinner | `tripp-sees` | "Tripp looks at the bear, and at his own chair." | Tripp's look | part | Set his look target to the bear | beaumont/story.js:179 |
| libra-after 21:05 | sat-kingsley-passage | seen in the mirrors | mirrors | yes | — | beaumont.js:377 |
| libra-after | `tripp-collar` | "Tripp touches his tie." | hand to tie | part | `reach` R to the collar | beaumont/story.js:209 |
| libra-after | `fitz-tray` | "holding a tray" | tray | yes | — | story.js:214 |
| libra-after | sat-dance | "Bianca takes Eli's glass away" | glass passing | part | Both just vanish. `reach` and a grip transfer | story.js:221 |
| libra-after | `hem` | "Silk, under his shoe." | shoe on her hem | part | She stands 0.75 m away. Place her about 0.35 m behind his heel | story.js:223 |
| libra-after | `looks-up` / `cake` | Vera with a helmet on the landing; plate, cake, one fork | — | yes | — | story.js:225 |
| libra-landing 21:20 | `cake-down` / `vera-cake` | plate on the rail | — | yes | — | — |
| **libra-landing** | **sat-photograph** | "Eli picks up the silver frame" / "Is that Aria?… There's twelve." | the photograph, room at the end of the row | part | Modelled, never framed or picked up. Grip it (FRAMEG with the PIC texture) and hold a close look over his shoulder for the names, or a DOM overlay of the photo | beaumont/story.js:238, beaumont.js:366 |
| libra-landing | `wave`, `helmet`, `vera-down`, `vera-gone` | five wave back; the Ducati | — | yes | — | story.js:242-246 |
| libra-leaving 21:45 | `lifts-keys` / `his-key` | two keys out of the scales; one into his hand | — | yes | Well staged | story.js:264 |
| libra-steps 21:55 | `maserati` | "with the lights off, a Maserati starts" | — | yes | — | routes/libra/steps.js:102 |
| libra-steps | `tripp-goes` | "Pembroke is still there, with four pages in his hand." | pages in Pembroke's hand | **no** | w_pemtux holds nothing. Make a variant holding a sheaf, plus a close shot | castkit/race.py, routes/libra/steps.js:118 |
| libra-race 22:05 | road .1 | "Was that light red?" | traffic light | no | No traffic signals exist anywhere. Add one on Beaumont Street, or reword | routes/libra/world.js |
| libra-race | road .72 `phone` | "A phone rings in her car." / "Maman? No, I'm in the library." | ring | no | `speak10` is called without `onCue` (steps.js:197,215,217,230), so every cue in the Libra race is skipped. Pass onCue and play a muffled ring | routes/libra/steps.js |
| scorpio-orpheus 22:25 | `key` | "slides a key down the lid… M with a tail" | key, tag | yes | slide plus HUD inset | scorpio/story.js:204,395 |
| scorpio-orpheus | `the-black-one` | two MV Agustas through the curtain | — | yes | — | scorpio/story.js:205 |
| scorpio-kerb 22:38 | sat-your-car | keys to Bianca; helmet and gloves; "The helmet fits." | hand-overs | yes | — | scorpio/story.js:224-297 |
| scorpio 22:40 | won/lost | "Leave it by the column." | the column | ? | Check the finish framing | routes/scorpio |
| leo-plaza 23:45 | sat-car-or-bike | "Bianca gets out of the red Porsche" | getting out | part | She starts standing. Use the `out` door logic | routes/leo/story.js:382 |
| leo-plaza | `two-keys` | "She drops his keys in his hand and takes the bike's." | two key hand-overs | **no** | Unhandled. Copy scorpio's ROOM.key transfer, twice | routes/leo/story.js, people.js |
| leo-plaza | sat-speech | "a flashlight, pointed at himself" | flashlight | part | Light only. Optional cylinder in Leo's hand | routes/leo |
| leo-plaza | `bianca-scarf` | "walks out… with her mother's scarf" | scarf in her hand | part | SCARF appears only at the drop. Attach it to her hand during the walk | routes/leo/story.js:130-144 |
| leo 23:50 | road .8 | "I'm in bed. I can hear all of you." | Charlie's radio | words | Lands only if the radios were seen | — |
| leo-after 23:58 | sat-wheres-vera | Scarlett's gloves; black doors | — | yes | — | leo/story.js:278 |
| virgo-kerb 01:00 | sat-kerb | "a leather jacket over the black dress" | same dress as the landing | ? | w_vera is VeraMoretti_Night, not the Beaumont dress. Screenshot or fix | castkit/race.py:855 |
| virgo-kerb | sat-why `quiet` | "She turns the key over in her hand." | key in her hand | part | She looks at an empty hand. Flash the M-loop HUD inset | routes/virgo/story.js:103 |
| virgo-dance 01:20 | `helmet-roof` | "puts her helmet on the roof of the Porsche" | helmet | part | It goes to the hood. Change the target or the note | virgo/story.js:133 |
| virgo-dance | `vera-key` | "M with a loop" | tag | yes | HUD inset | virgo/story.js:121 |
| **virgo-gates 01:41** | **sat-gates-won** | "She holds the tag where the moon gets it." / "It's not an M." / "Me." | the tag | **no** | `W.key` is never set in `gates()`. Show the inset for the whole talk | routes/virgo/story.js:222 |
| virgo-gates | sat-gates-lost `vera-tag` | "The tag catches the moon." | glint | **no** | The cue sets `W.key=0`. Flash it for 1.5 s with a glint | virgo/story.js:222 |
| virgo-gates | `vera-gone` | "His phone… starts to shake" | phone | part | UI plus shot; add a buzz sound | — |
| virgo-gates | charlie-eleven | "A LIST OF CAR COLORS / FROM SOME LADY ON BLACKWOOD PASS / HE TOOK OUR KEYS" | the list, the lady | dep. | Lands once the dinner list is shown | — |
| (Beaumont) | overheard `kitchen`, `tomorrow` | Conrad and Gemma upstairs: "He brakes early… Tomorrow" | Conrad | never plays | Not in HEAR, and Conrad isn't cast. Add both (sets up Sunday) | beaumont/story.js:121, cast.js |

### Sunday and Monday

| step | line id | words (short) | referred to | vis | fix | file(s) |
|---|---|---|---|---|---|---|
| sun-wake 9:40 | sun-summons | "HE STILL HAS ALL 5 KEYS" | Charlie half red, asleep | yes | — | opening/sunday.js:57-67 |
| damage-control 10:00 | sun-bench | "Seven boys on a bench for five" | the bench | yes | — | sunday.js:248 |
| damage-control | `elliot-waves` | "Elliot Marsh raises a hand" | wave | part | Only `sittalk`. Port castkit `waving()` to the opening forge | sunday.js:250, castkit/cast.py:187 |
| damage-control | sun-plan | "The chapel bell stops" | bell | no | A bell toll that stops | sunday.js `bench()` |
| **damage-control** | **`theo-keys`** | "five old keys, one of them slimy" into Eli's hand | keys hand to hand | **no** | Only a pose. Build `oldkeys` (a bunch of five, one green-black) in props.py and fake-hold it Theo → Eli (`holdHelmet` pattern), with the camera on their hands | opening/sunday/props.py, sunday.js:251 |
| damage-control | sun-carpet | shoes, rug fringe | under-desk view | yes | — | office.js:57 |
| **damage-control** | **`keys-out`** | "lays five sets of keys on a silver tray" | key sets on the tray | **no** | The tray stays empty, and the camera under the desk never sees the top. Five `keyset` meshes laid one at a time; ease to a peek camera at TRAY [5.2,2.12,.79] for the cue | office.js:84, props.py, sunday.js:131 |
| damage-control | sun-carpet | "Four motor cars. One motorcycle. One drainpipe." | key fobs | no | A helmet fob and a bit of pipe on the keysets | props.py |
| damage-control | sun-carpet | "Mrs. Thayer handed me four pages" (later: "under the tray") | the list | no | A four-sheet prop half under the tray | office.js |
| **damage-control** | swap (code) | "swap that boy's key" | a key off, an old key on | **no** | Only a HUD bar. Move key meshes between the tray and the kneehole while F is held | sunday.js:318-327 |
| damage-control | `pembroke-waits` | "takes out his watch…" | pocket watch | no | Only lengthens `glance`. A watch prop seen in the peek camera, or HUD text | sunday.js:121 |
| damage-control | `pembroke-looks` | bookcase glass, the button | reflection | part | HUD text only. Peek camera | sunday.js:121,324 |
| damage-control | sun-turn-theo | "is that barometer right? It says 'Stormy.'" | barometer | part | Painted, never framed. A 1.4 s camera to the dial | office.js:107, sunday.js `turn()` |
| damage-control | `sebastian-faints` | "He picks the rug." | faint | yes | floor-level `lie` | sunday.js:124 |
| damage-control | `teddy-pass` | "It is laminated." / "This is for the roof." | the pass | **no** | Empty handler. A small card fake-held at Teddy's hand in the peek camera, or line: "Sir, I have a laminated pass." | sunday.js:121 |
| damage-control | sun-caught-1 | "those are loafers" | Eli's feet sticking out | part | Eli is `gone`. Draw his feet at the kneehole when caught | sunday.js:136 |
| damage-control | `porsche-starts` | "an old flat six starts… Emmett" | car and Emmett | no | Sound only | sunday.js:153 |
| **damage-control** | sun-window | "Your car is running under my window" | the 911 under the window | **no, contradicts** | The window faces the Headmaster's court; the car is in its car-park bay. Make VO.window look out at a car, or line: "…in the car park. I can hear it from here." | sunday.js:107, office.js:3 |
| damage-control | `the-photograph` | "young man in goggles beside a Jaguar" | photo | yes | `cam(VO.photo)` | sunday.js:155 |
| sun-car-park 10:45 | sun-keys-back | "Eli hands the five keys back as they go" | keys to each friend | **no** | Fake-hold the keyset and pass it to each friend in turn | sunday.js `keysBack()` |
| sun-car-park | sun-keys-back | "It was under the tray. It's just colors." | the list | no | List prop | — |
| sun-car-park | sun-vera-steps | "sitting on the wall… helmet beside her" | Vera seated | part | She stands (no sit clip). Add the clip or change the note | sunday.js:92 |
| sun-car-park | `dust` | "She looks at his knees. They are gray." | grey knees | **no** | Only turns her. Grey knee tint after the office, camera tilt down | sunday.js:185 |
| sun-car-park | `vera-helmet-on` | helmet onto her head | helmet | yes | `holdHelmet()` | sunday.js:97 |
| garage 12:00 | sun-garage-door | "Odell is in his socks. So is Pru." / "Shoes off." | socks; Eli's shoes on the mat | part | Mat of shoes yes; the walkers wear shoes. Sock-foot variants and Eli's pair on the mat | castkit/race.py:961, aquarius/garage.js:166 |
| garage | sun-naomi | "a stopwatch round its neck" | stopwatch | no | Lanyard and watch on `wa_naomi` | castkit/race.py |
| garage | `naomi-writes`, `-again` | "She writes it down." | pad and pencil | **no** | Only `faceTo`. A notebook PIECE at her hand | aquarius/story.js:131 |
| garage | `eject` | "The tape comes out." | cassette | yes | TAPE piece plus close camera | aquarius/story.js:350 |
| garage | sun-tape | "Who's singing?" | music from the tape | ? | No tape audio found. Play a muffled song | aquarius/story.js |
| garage | sun-hooks | thirteen hooks, the marks, the broom; "That's Coralie's crab" | hook board | part | Modelled; the talk's two-shot may lose the board. Keep `e.look` on it for the tag lines | aquarius/story.js walkCam |
| aquarius-after | `theo-arrives` | "a small branch in his brake lever" | branch | no | A branch mesh on Theo's bike | aquarius people/story |
| aquarius-after | coveIn | Odell hands Eli the key | key fob | no | A key piece between their hands | aquarius/story.js:254 |
| rivalry-terms 4:00 | sun-tripp-harbor | "THEY SAT AT OUR TABLE" | Regents at the friends' table | contradicts | SITS puts them at separate tables. Seat them together or change the text | rivalry/people.js:63 |
| rivalry-terms | `ashby-holds-it` | "Ashby puts both hands on it" | the book | part | The book stays on the table. `BOOK.who='ASHBY'` at the cue | rivalry/story.js:100 |
| rivalry-terms | sun-m6-man | "It says one careful owner" | FOR SALE card on the M6 | no | Dead flag `tripp.calls` (see Saturday) | rivalry/people.js |
| rivalry-terms | sun-judge | "I heard you all on channel thirteen" | radios | **no** | No radio on the page. A radio on Vera's tank or in her hand, and on the Regents' table | rivalry/people.js |
| rivalry 4:30 | road | "Regents… cannot find the off switch" | radios | no | Radio on each Regent's dash; CH 13 caption glyph | rivalry |
| rivalry | road .36 | "Hollis, your fog lights are on" | fog lamps | no | Lit fog lamps on Hollis's car | rivalry world/people |
| rivalry | road .72 | "Fitz is in a hedge" | Fitz on the verge | part | Seen only if Eli is behind him | — |
| rivalry-after 5:05 | `ashby-gives-it` | "The pencil comes with it, on its string" | book handover | yes | `giveBook()` | rivalry/story.js:251 |
| rivalry-after | `regents-go` | "a bag in every passenger seat. Ashby writes the time down." | bags; writing | part | Bags yes; no writing | rivalry/story.js:240 |
| rivalry-after | `seb-keys` | "Sebastian holds out the keys of his DB7" | keys | **no** | A key piece in Sebastian's `handM` passed to Ashby | rivalry/story.js:228 |
| capricorn-gate | sun-conrad-sign | "Initial every page." / "You will need a pen" | clipboard and pen | yes | FORM pieces | capricorn/people.js:73 |
| capricorn | various | SLR, the enamel plates, garage 13, "my mother's wall", one lit dome window | — | yes | Well staged | routes/capricorn |
| elysium 8:00 | sun-door | Imogen "with a list" / "You're on here twice. Once in pen." | clipboard list | **no** | No extras on Imogen. A clipboard extra in the elysium forge | elysium/cast.js:18, castkit/cast.py:273 |
| elysium | arrival | valet takes the key | key | part | Minor | elysium/story.js:136 |
| elysium | sun-talk-sebastian | "He's been asleep on me since seven" | Sebastian leaning on Grant | part | Side by side only. Lean him over | elysium/cast.js:23 |
| elysium | `charlie-turns` | "Exactly half of him is red" | half red | yes | — | elysium/story.js:95 |
| elysium | sun-talk-darius | "doing something to Leo's cuffs" | hands at the cuffs | part | `idle`. Hands-forward pose | cast.js:27 |
| elysium | sun-talk-theo | "Theo is wet to the shins" | wet trousers | no | Darken the trouser hems | elysium cast |
| **elysium** | sun-talk-julian + text "WHY IS SHE HOLDING JULIAN" | "A girl… is holding his arm" | Nell on Julian's arm | **no** | They stand 0.62 m apart, Nell on `talk`. An arm-in-arm pose, or text "WHO IS THAT WITH JULIAN" | elysium/cast.js:31, SCRIPT.md |
| elysium | sun-talk-scarlett | "You still have my gloves" | gloves on Eli | no | Gloves aren't modelled on this page (they are at Leo). Small | — |
| elysium | sun-talk-regents | "There's a fish in the wall" | fish in the aquarium | part | Aquarium, no fish. A few moving fish quads | elysium/hall.js:95 |
| elysium | `leo-glass` | "puts an empty glass in Fitz's hand" | glass handover | yes | `leoGlass()` | story.js:102 |
| elysium | `vera-across` | "lifts her glass of water about an inch" | water glass | yes | water extra (cues.tsv wrong) | story.js:111 |
| elysium | sun-talk-bianca | "It's a tape" | tape hand to hand | yes | `grip(player,TAPEG)` → Bianca | story.js:106 |
| elysium-cake | `the-cake` / coats on the 13th chair | cake, candles in the water | — | yes | — | hall.js:135-148 |
| elysium-cake | sun-the-name | "Conrad has a pen out" / "I'm only writing it down" | pen | **no** | No pen extra. Add one to the forge | elysium/cast.js:40, castkit |
| elysium-cake | `the-ceiling`, `beside-him`, `the-coats` | the man with the snake; Marina's plate on her knee; the coats moved | — | yes | Well staged | story.js:60-183 |
| elysium-cake | `elliot-is-here` | "in somebody else's scarf" | scarf | **no** | Elliot has none. Scarf mesh or `makeCoat` with a scarf | elysium/cast.js:51 |
| elysium-stairs 10:40 | `the-water` | "somebody's shoe goes past, floating" | floating shoe | **no** | The camera looks at empty water. A shoe drifting down the channel | elysium/hall.js, story.js:246 |
| elysium-stairs | `the-sleeve` | "frosting on your sleeve… with her thumb" | frosting; her reach | part | Two-shot only. A white smear on his sleeve and a `reach` | elysium/story.js:247 |
| observatory 11:00 – essay 2:00 | sandwich, chart, terrace, terminal, tea, lamp, essay pages, the map | — | yes | The best-staged stretch in the game: everything handed over is gripped | observatory/story.js |
| long-way-home 2:00 | stage | "Charlie's radio is still in the car, and everybody is on thirteen" | radio in the 911 | **no** | Captions only. A radio on the passenger seat in the cockpit, and the CH 13 glyph | routes/pisces, race kit cockpit |
| long-way-home | legs | Gemma's escort, Odell and Pru, the Altair wavers, Coralie's fire, nine dogs, the headlamp | — | yes | — | pisces along.js, legs.js |
| long-way-home | `alexander-waves` | "A Ford GT… a man on its roof" | Ford GT | part | `aria` body in silver | pisces/legs.js:296 |
| long-way-home | `vera-turns-off` | "turns off by the girls' dormitory" | the turn | part | She just accelerates away. A road or line change | pisces/along.js |
| long-way-home | Lodge Gate | Pembroke in the chair with a blanket, the Jaguar | Pembroke | part, **continuity** | Here he is in black tie (`w_pemtux`) and `blanket:1` is never drawn. monday.js shows tweed and a blanket at the same gate across a no-cut join. Use a tweed race model and draw the blanket | pisces/along.js:13-19, castkit/race.py:730 |
| gates 7:20 | `the-chair`, `marina-goes` | folds the blanket; the Jaguar goes after her | — | yes | — | monday.js:100-142 |
| gates | sun-briggs | "standing… with his dog" | dog | **no** | Briggs is alone. Reuse pisces `dog()` | opening/monday/gateprops.py |
| gates | `briggs-opens` | "He takes out his keys and opens it" | keys | part | Gate swings, no keys | monday.js:146 |
| gates | sun-quite-good | "Charlie's radio on the seat, very faint" | radio on the passenger seat | **no** | The camera frames the window; the seat is empty. A `radio` mesh in gateprops.py placed with `prop()` | monday.js:131, gateprops.py |
| late-for-class 8:02 | mon-caldwell | "with a pile of sheets" | sheets | no | A held stack | monday.js:151 |
| late-for-class | `vera-at-the-chair`, `chalk-stops`, `foot-moves` | empty chair, Elliot's "Here", Brooks's foot | — | yes | — | monday.js:163-238 |
| class 8:40 | `the-essays` | "Four of them are on white paper… the fifth… turns it over and looks at the man with the snake" | essays in her hand, the chart turned over | part | The sheet just vanishes. A held stack of four white sheets plus the chart, turned to show the engraving | monday.js:262 |

---

## Systemic gaps

1. **No shared way to put an object in a character's hand, let alone pass it to another.** Each page family invented its own, and most have none:
   - **Beaumont** has a good runtime `holdable` / `grip` / `reach` system (beaumont.js:685-690: KEYG, KEYT, FORKG). Observatory and Elysium share it (SANDG, SHEETG, TAPEG, `grip(player,…)`). These pages hand things over well. Beaumont uses it for only three objects.
   - **Castkit forge "extras"** (`castkit/cast.py` 80-290: flute, tumbler, water, plate, knee, tray, violin, cello, helmet) are baked per scene. They exist only for Beaumont, Elysium, the observatory and the opening crowds, and hold only drinks, plates and instruments: no keys, pen, clipboard, scarf, phone or radio.
   - **Opening pages** have no hand attach. They fake it by moving a "car" prop in front of a body every frame (`holdBoard()` in saturday.js, `holdHelmet()` in sunday.js, `holdShoe()` in afternoon.js, `prop()/unprop()` in monday.js), or with Eli-only palm boxes (`drawTux`). Every new held prop needs its own follower.
   - **Race pages** (castkit `race.py`): people have only `carry` / `hold` poses. Taurus draws PIECES at a body offset, Rivalry has its own `handM()`, Capricorn has its own clipboard, Cancer has `tossKey`, and Scorpio moves ROOM.key and the helmet. Cancer and Sagittarius can't hold anything. Libra-steps, Leo and Virgo can only show a HUD inset.
   - **Siberia and Altair** crowds draw only a `glass` (siberia.js:497). The Siberia Eli has no phone clip.

   **Recommendation:** one small shared module, used by every page family. It needs `hold(person, prop, hand, offset)`, which follows the hand bone where the page has bones and the body plus an offset where it doesn't. It also needs `pass(prop, from, to, secs)`, a lerp between two hands like `tossKey`. Back it with a shared prop library (below). Lift Rivalry's `handM()` and Beaumont's `holdable` as the starting points.
2. **"Handled" cues that only move the camera.** About 30 cue handlers point the camera at a person while the action itself never happens, so the cue list overstates the staging. Examples:
   - Friday: marcus-gives-key, marcus-finds-something, barman-tap, doorman-looks-at-car.
   - Saturday: note, scarf, list, pembroke-glass, forks, scarf-back, tripp-collar, all-turn, closet.
   - Sunday: keys-out, theo-keys, pembroke-waits, teddy-pass (empty), dust, naomi-writes, ashby-holds-it, seb-keys.

   Unhandled outright: eli-gives-number, elliot-points, all-look, two-keys, log, charlie-thinks, the hall's whole `talk()` (dorm/night.js:91, ignores cues), and the Libra race (`speak10` without `onCue`).

   **Rule for the fix wave:** a cue that names an object must show that object.
3. **Cameras pinned to a gameplay view hide the action.** Examples: Pembroke's office (under the desk), Room 207 at 3:40 (the pillow view), the race-page walk cameras with no close-up on a named object (Taurus, Sagittarius). Cue handlers should ease the camera to the thing for 1 to 2 s and back. `cam()` and `T.look` are eased moves, so this stays inside the no-cuts rule.
4. **The radios are invisible all weekend.** A dozen lines on four days talk on "channel 13". Race captions never say radio. `routes/regents/story.js` declares `RADIO='CH 13'` and never uses it.
   - Fix once: the hand-out scene, a radio prop, a CH 13 glyph on every radio caption, and a radio on the 911's passenger seat (Pisces cockpit, Monday gate).
5. **Consequences don't carry forward.** The world rarely shows what happened earlier:
   - the drainpipe, the shoe in the door, Theo's bike, wet Theo, Charlie wet after the pool (`ch.wet` set, never read);
   - Eli's grey knees, Theo's wet hems, Pembroke's clothes at the gate, the essay in Eli's hand, the book on his desk.

   Some do carry forward: Charlie's `halfRed` from Black Tie to Sunday, and Scarlett's gloves into Leo. Copy that pattern.
6. **Things are reported in words but never staged:** third-party phone calls (Fitz, Tripp at dinner, Bianca's car), "writing it down" (Ashby ×3, Naomi ×2, Conrad), keys (Marcus, Theo ×2, Pembroke ×2, Sebastian, Odell, Briggs, the valet, Bianca at the plaza).
7. **Dead or unwired content.**
   - The `tripp.calls` flag (Theo's FOR SALE card) is never set. So `sat-m6-call` (quad), `sat-dinner-m6` (dinner) and `sun-m6-man` (Rivalry) never play.
   - `briggs_outside` barks never play.
   - Overheard `kitchen` and `tomorrow` (Conrad on Saturday) are not in Beaumont's HEAR.
   - `friends-before-he-goes.json` is never played.
8. **The script points at things the world doesn't have:**
   - a traffic light ("Was that light red?"; there are no signals anywhere);
   - Mrs. Thayer's house on the pass;
   - the office window over the car;
   - Fitz's mirror;
   - Vera "sitting on the wall";
   - the helmet "on the roof" (it goes on the hood);
   - "green door" vs "service door";
   - "THEY SAT AT OUR TABLE" (they didn't);
   - a "Ford GT" that is Aria's Ferrari body in silver.

## Props to source or build

None of these are in `props/` (the Poly Haven pack is furniture and decor only). Source CC0 or licensed versions first (`props/CREDITS.md`, `art/CREDITS.md`) and build in code only if nothing good exists.

**High priority (story objects)**
- **Marine VHF handheld radio** (×4+, yellow or grey with an antenna) and **Charlie's canvas bag**.
  - Where: the quad hand-out; Tripp's window; the Cancer deck; the Rivalry Regents and Vera; the Pisces cockpit; the Monday passenger seat.
- **Car keys with tags**, a shared mesh with one tag glyph each, matching the scales tags in beaumont.js:308:
  - Coralie's crab "69"; Alexander's arrow; the bull label; Vera's M-loop and Scarlett's M-tail (inset art exists);
  - Marcus's bike key; the Porsche fob; the DB7 keys;
  - five key sets with fobs (one helmet, one bit of drainpipe) for Pembroke's tray;
  - Theo's bunch of five old keys, one slimy;
  - Briggs's ring.
- **Paper props**:
  - Mrs. Thayer's four folded pages and a tiny evening clutch (Beaumont, then Pembroke on the steps and under the tray on Sunday);
  - the group essay sheet with an ear print and a "SINCLAIR" pigeonhole label;
  - Fitz's note pinned to an **empty wooden hanger** (plus a DOM note overlay);
  - Imogen's clipboard list; Teddy's laminated pass;
  - Sinclair's stack of four white essays plus the star chart.
- **Silk scarf**, navy with a gold border (match SCARFMESH, routes/leo/people.js:75): in Darius's hand, as a pocket corner on Eli's black-tie models, at the dinner, and in Bianca's hand at the plaza.
- **The bed fake**: two loafers and a pillow lump (room/dorm.js `shoe()`/`pillow()` exist), plus a **flashlight** with a moving light (Caldwell; also Marcus at Siberia).
- **Drainpipe section** (~3 m) carried by Briggs and/or lying on the lawn, plus a gap on the North Hall wall.
- **Darius's shoe in the door**: reuse `shoeOnly` at the jamb, at 3:45 PM and 3:30 AM.
- **Ledger and pencil** (Ashby, Friday and Saturday), **notebook and pencil** (Naomi), **pen** (Conrad).
- **2006 flip phone and ring/buzz sounds**: Fitz, Tripp, Hugo, Eli at Siberia, Bianca's car (sound only).

**Medium**
- Ice tub (Charlie, Cancer).
- A real crab for Kevin.
- Ham slice; the wrench (mesh exists; it needs turning on) plus a toolbox.
- Bill folder and coins (Crab Pot).
- Pocket watch (Pembroke).
- Silver photo frame as a holdable (Beaumont landing).
- Second ginger-ale tumbler and wine glass at the dinner table.
- Floating shoe (Elysium).
- Briggs's dog (reuse pisces `dog()`).
- Cereal box (Julian); speakers (Darius); problem sets (Theo); log (hall fire).
- Bar tap with a water sound (Siberia); beer bottle (Marcus); crate.
- Scratch decal on Marcus's red bike.
- Tyre marks on the Friday lawn (mesh exists).
- Theo's bike in the car park on Friday night (mesh exists).
- Ford GT body (Sagittarius, Leo, Pisces).
- Traffic signal post, or reword the line.

**Looks and tints**
- Wet hair or cloth (Theo at 3:30 AM and Saturday morning, Charlie after the pool).
- Grey knees (Eli on Sunday).
- Wet hems (Theo at Elysium).
- Fitz with bare legs.
- Tweed Pembroke race model plus the blanket (Pisces gate).
- Sock feet (Odell and Pru).
- Sunglasses (Tess).
- Frosting smear (Eli's sleeve).

**Poses**
- Seated wave (opening crowd); crouch or kneel (Siberia men); arm-in-arm (Nell and Julian); lying on the sofa with an arm over the eyes (Sebastian at 10:40 PM); Vera sitting on a ledge; collar IK for Darius (reuse Carrow's).

## Screenshots, and moments still to shoot

`shots/props/radios-*.jpg`: Saturday 10:31, the quad talk, then `sat-radios` in student parking. The shots confirm the user's complaint:
- At "Okay. Everybody gets one. Channel thirteen." (`radios-3`) and "My dad's boat." (`radios-4-window`), Charlie and Sebastian stand empty-handed by the red 911 and Sebastian's green DB7. There is no bag and no radio.
- Tripp's M6 is not in the frame at all, so "I threw one in his window" points at nothing.
- The camera stands behind Eli's shoulder, and the dialogue box covers the bottom third of the picture, which is where hands at waist height would be. Any hand-over needs its own close `cam()`, framed above the box. The same is true of every hand-over the fix wave adds.

Script: `tools/props/shoot.mjs` with `tools/props/radios.json` (a copy of the onfoot shooter: it moves the player into each trigger and presses Enter to advance).

Worth shooting in the fix wave. The subagents audited from code, so they could not see these:
- **Friday:**
  - `#alone&m=friday&s=bed`: the `bed-made` pillow view (any loafers or feet?) and `phone-lights-up`.
  - `s=service-entrance`: Theo wet? Anything in the door? Anything on the lawn?
  - `s=sneak`: Julian, Sebastian.
- **Saturday:**
  - `s=bt-hanger`: is the wardrobe even in frame at "That's a hanger"?
  - `s=bt-carrow`: does Fitz read as having no trousers?
  - Beaumont `s=libra-dinner` (`list`, `pembroke-glass`) and `s=libra-landing` (the photograph).
  - Virgo `s=virgo-kerb` (Vera's dress) and `s=virgo-gates` (the tag).
  - Cancer `s=solarium` (Kevin, the ice mime, the tag).
  - Taurus `s=vineyard` (label, wrench).
  - Sagittarius `s=cake` (arrow key, "Ford GT").
- **Sunday:**
  - `s=damage-control` (`keys-out`; any car through the window?).
  - Elysium `s=elysium-stairs` (`the-water`).
  - Pisces Lodge Gate, then `s=gates` (Pembroke's clothes, the radio seat, Briggs's dog).
