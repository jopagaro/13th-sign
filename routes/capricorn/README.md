# Capricorn

Sunday 15 October 2006, 5:05 PM to 7:58 PM. The page opens where the Rivalry ends, inside the school's Front Gates: Eli by the left pier, the Porsche on the avenue. He gets in through its door, turns it round and drives out through the gates and down the bay road under the redwoods. At the fork he turns off over the hills, then along the lane at the foot of Blackwell's Mountain to Conrad Blackwell's gatehouse. Conrad is waiting by the barrier with a form. Eli initials its four pages, the barrier goes up, and they race up Conrad's private road to the top, thirty-one corners, with the sun going down over the sea. At the top the sun is on the sea and there is a white dome with one lit window ("Only Marina. You've met her."). Then Eli drives on over the top and down the far side, in the mountain's shadow, from dusk into full night (lamps and headlamps on, the sky going dark blue to black, stars). On the last long straight the city is lit below, and the Elysium page takes over from that moving picture. Its first picture is Eli at Elysium's kerb.

The page plays three steps of the mission `sunday` (`../../systems/sunday.js`), one after another in one picture, with no cut:

| step | time | what |
| --- | --- | --- |
| `capricorn-gate` | 5:05 | Inside the Front Gates, as `routes/rivalry` leaves them (5:05, clock unchanged): the Porsche 17 m in on the right going out, its nose to the school, and Eli where Vera was by the pier. The player walks him to the car (E, Drive). The door opens (`../rivalry/doors.js`, the 911's door cut out of its body as on that page), he sits in, and the door shuts. The car turns round on the avenue by itself, watched from by the pier, and goes out through the gates. The player drives from there: down the bay road, left at the fork, 3.8 km over the grass hills, then the lane, and the car stops itself at the barrier. The clock runs with the distance, 5:05 to 6:00 at the barrier, faster than real time as the game does on its other drives, and the sun eases down from late afternoon toward dusk. The HUD counts the kilometres to the gatehouse. At the barrier the title *Capricorn* shows with 6:00 PM. On foot: Conrad is by the barrier post (E, `sun-conrad-sign`). He then holds the form. Optional, before signing: the enamel board on the gatehouse wall (E, `sun-board`; Conrad walks over) and the row of numbered garages, where thirteen stands open as a tiled bathroom (E, `sun-doors`). Then E at Conrad opens the form. Each page needs E to initial it. Page two shows corner six with its rail crossed out, page three shows a drawing of nineteen tightening over a crest, and page four is the one that says what it says. After the fourth, Conrad takes the form back and the barrier lifts. Each goes to his car: Conrad's doors open upward, he sits, and they come down. Eli gets into the Porsche. The two cars roll under the barrier to the foot of the road, Conrad's ahead on the left, and the camera follows behind them at a walk |
| `capricorn` | 6:10 | The race, using `road: capricorn` on channel 13. The grid lines are spoken over the countdown, and marked lines play at 17 % (corner six, "You waived this one."), 35 % (the wall at twelve) and 65 % (about 80 m before nineteen), plus `pass` and `back`. Over the top: CORNER n / 31 shows from 60 m before each corner (nineteen in red) |
| `capricorn-after` | 6:20 | Both cars roll into the top and stop by the parking. Eli climbs out, and Conrad's doors go up and come down as he gets out. On foot: `won` or `lost`, then `after`. Its cue `one-light` turns the camera up over the dome to its lit window and the sea. Conrad goes up the steps to the dome; the player walks Eli to his car (E, Drive). The player then drives over the top, through the upper gate and down the far side, about 1.8 km. The clock runs from 6:20 to 7:58 with the distance, and the light goes with it from dusk to full night: the lamps and headlamps come on, the sky goes dark blue to black with stars, the city's lamps get brighter. At 6300 m, on the straight that points at the city, the car carries on by itself at a steady speed. The camera rises behind it and looks out over the city lit below. About five seconds later Elysium's page takes over from that moving picture (`join`) |

`#m=sunday&s=<step>` opens any of the three. Without `#m=`, the page is the race alone, with the kit's own result card.

Flags: `capricorn.won` (1 or 0) and `capricorn.time` (seconds). Won or lost, the day goes on.

The texts `sun-conrad` (5:20) and `sun-bianca` (5:24) are part of this hour. If they have not come by the time this page opens, it puts them in the phone, unread, stamped with their own times (`backTexts()` in `story.js`). The cleaner home for them is the end of the Rivalry page, after Vera at the gate.

## Build

From this folder: `python3 -B ../../racekit/pack.py --skip hall,forest,bark` (about 31 MB; since w3-head, 23 Dec, pack.py keeps forest and bark anyway, for the shared Ascension Head in kroad.js). `media/` is a copy of Sagittarius's pictures. The country is Northern California in October. The grass is gold. Coast live oaks are round and dark: woods down the gullies and on the slopes that face north, and twos and threes out on the grass. There are a few redwoods or firs (tiers of dark cones) deep in the gullies, and chaparral in dark patches on the steep sunny faces (`country()` in `land.js`). `day.js` is Sagittarius's light, with an evening added (`dayNight`: how far the evening has gone, lamps lit, the Porsche's head lamps, how much sun is left; a lamp and lit-window material, k 32; stars). The flora and the trees' picture are copied from `../taurus/land.js`. The picture's crowns are made round here (a live oak's, not an umbrella), and so are the built oaks' crowns.

Conrad's two cast entries (`wc_conrad` on foot, `rc_conrad` at the wheel, model `20_ConradBlackwell_Signature`) were added to `castkit/race.py`. Eli is `w_eli` (his own clothes, as on the Rivalry page) and `eliday`.

## The road

The road is a single line of metres (`route.js`), with 0 at the barrier:

| metres | place |
| --- | --- |
| -4330 to -4250 | inside the Front Gates (**`gates.js`**): the avenue of gold maples, the lamp standards, the white rail fence each side; the avenue runs on 300 m past the road's start, beside the playing field, to Main's brick front and clock tower. The piers at -4250 (`M.gate`): stone, caps, lanterns, the iron leaves standing open, the low wall with railings curving away. The Rivalry's look (`../rivalry/places.js` `academy()`, `../keep-up/academy.js`); its redwoods and maples are `../rivalry/land.js`'s `bole`, `redwood`, `broadleaf`, drawn in this kit with the same flora picture |
| -4250 to -3985 | the bay road outside the gates, under the redwoods, falling 6 m to the fork (`M.fork`), where a stub of the bay road goes on down towards the cove |
| -3985 to -620 | the road over the hills: long bends, rolling (21–47 m above the sea), no fence |
| -620 to -78 | the lane along the foot of the mountain: two lanes, ranch fence (its last 1.4 km), the board at the turn |
| -78 to 0 | the forecourt: the gatehouse (stone, slate, the enamel board, a lamp), the row of thirteen garages opposite, Conrad's car in its bay, the barrier |
| 0 to 4465 | Conrad's road, **`mountain.js`**: narrow (two 3.3 m lanes, a metre more round the hairpins), 31 numbered corners, 398 m of climb up the south-west face. Six has no rail (old posts sawn off), twelve is a hairpin with his mother's dry-stone wall round its outside, and nineteen is a right-hand hairpin over a crest at the end of a 300 m straight that keeps tightening. Rails where the hill falls away, guide posts, chevrons round the hairpins, a white enamel number on a black post 26 m before each corner |
| 4465 | the finish, at the top |
| 4465 to 4535 | the top: the parking on the left, the white dome on its rise beyond it (one window lit red-gold), a low wall |
| 4575 | the upper gate, with stone piers and lamps |
| 4535 to 6681 | down the north-east face on the old state road, which reopens below the upper gate: ten bends, about 280 m down |
| 6300 (`HAND_S`) | the hand-over: the last straight, aimed at the city. No trees are close in front of it |
| 6681 to 7201 | the city's first street, seen ahead and below: lamps both sides, houses with their windows lit. Beyond it the city runs down to the bay. An avenue of lamps carries the road on, low blocks come first, then towers by the water, with lamps through it all. Nobody drives this part now |

The sun is low in the west-south-west (`SUNH -1.83`, `SUNE .064`): the climb is in it, and the far side is in the mountain's shadow.

### Shared with the Long Way Home

`mountain.js` defines one name, `MTN`, and nothing else, so `routes/pisces` can list `../capricorn/mountain` in its `files.txt` and build the same road. `MTN.pts` are the world points of the climb, one per metre (pts[0] is the barrier). `MTN.down(m)` gives the same road going down (m metres from the top). `MTN.corners` lists the 31 corners with their kinds, and `MTN.half(s)` gives the paved half width. The forecourt, the lane and the far side are this page's own (`route.js`).

## Conrad

His car is a silver gullwing grand tourer: the kit's V10 coupe (`cars/media/v10`) in a deep silver with chrome (`SLRSILVER` in `people.js`). The V10 has no doors of its own. `gullBuild()` cuts them out of its body, roof and side glass by position: between the seams in front of and behind the door, and from the sill up over the roof's edge. Each door is hung on a part of its own from a hinge along the roof near its middle, and both open upward (`GULL.want`). The Rivalry page's Tripp drives the same V10 shape, in its own colour, without these doors.

He drives at the kit's standard pace, held to what each bend allows (`gtLimit()`, as Alexander's on Saturday, `GTM` 1.21 against the test pilot's 1.12). He goes up to 3 % over it when Eli is ahead and up to 2.5 % under it when he is far ahead. He also gathers speed no faster than a car can up this hill (`acc` in `drive()`, about the Porsche's acceleration less the grade). The kit's opponent accelerates at the same rate uphill and down, so before this he gained ten metres out of every hairpin on the nine per cent climb and won whatever the player did. `drive()` in `story.js`; `CPACE` scales him as a whole.

Measured in the hidden browser with `pilot.js`, 4465 m to the top in about 2 min 33 s. The pilot's own time varies by about 2 s from run to run, and more when another test shares the GPU:

| driver | result |
| --- | --- |
| **now** (his car the V10, he starts 7 m ahead on the left, Eli on the right): clean line (`pilot` 1.12), `GTM` 1.21 | won by 14.1 m (153.7 s) |
| **now**: sloppy (never over 22 m/s) | lost by 93 m (208.0 s) |
| clean line (`pilot` 1.12), `GTM` 1.21, with the tourer | won by 13.9 m (153.7 s) |
| clean line, `GTM` 1.22 | won by 32.8 m (152.3 s); a second run beside another test, won by 13.7 m (155.6 s) |
| clean line, `GTM` 1.19 | lost by 29.2 m (154.1 s) |
| sloppy (never over 22 m/s), `GTM` 1.22 | lost by 92 m (207.6 s); he eases off when far ahead |
| before the hill was taken into account (his acceleration unchecked): clean line, `GTM` 1.22 | lost by 23 m and 20 m; with `GTM` 1.30, lost by 99 m |

## On foot

Walking (WASD/arrows, Shift to run) works in the forecourt (into garage thirteen too) and at the top. E does what the prompt says. The cameras: behind Eli; a two-shot while people talk; at the top, the dome shot for the cue.

## What is rough

- The doors are cut by position, so their edges are ragged up close. With them open, the inside of a door shows no panel. Getting in and out is a sink or a rise beside the door, with no clip for it.
- The clocks are joined: rivalry leaves 5:05, the barrier is 6:00, the hand-over 7:58, and Elysium opens at 8:00. The drives run faster than real time (the approach is about 2½ minutes of play for 55 game minutes, the descent about a minute for an hour and a half).
- The school beyond the gates is a stand-in seen from far off (a brick front, a slate roof, the tower), not the shared campus model. The light at the gates is this page's: a low sun from the south-west and a blue afternoon sky that turns to sunset along the drive. The Rivalry's sun stands higher.
- The turn on the avenue is a set path, about 4.5 m in radius, onto the verge on the left. It is tighter than a real 911 could make it.
- The city is simple boxes with lit windows, plus lamps seen from far off. The bay lies beyond it and hardly shows from the hand-over.
- Nobody gets in or out of a car with an animation (there is no clip for it). Eli rises from the seat height beside the door, as on Saturday.
