# Virgo: 1:00 AM, the last race of Saturday

`The-13th-Sign-Virgo.html` contains four of Saturday's steps on one page, with no cut and no black between them. The words are in `writing/saturday/SCRIPT.md` under "1:00 AM · Virgo". `WIRING.md` explains how to add the steps to `systems/saturday.js`.

| Step | What happens |
|---|---|
| `virgo-kerb` (cine, 01:00) | Outside Altair on Marlowe Street, wet and empty. Eli is on the Porsche's hood. A single headlamp comes round the corner out of Harbor Street, and Vera's Ducati comes up the street and stops in the gap behind the Porsche, where it stood on Friday. She lifts the visor; her eyes show under the fringe. She gets off while the camera is on Eli and walks up with her helmet under her arm, and sits on the hood. The Porsche stands with its lamps off. Then `sat-kerb` and `sat-why` |
| `virgo-dance` (on foot, 01:20) | He gets up. E by Vera plays `sat-no-quartet`: the bass through Altair's wall, half a song, the dance. Then one of the black doors opens, the song is suddenly loud, and Alexander is in the doorway. Then `sat-challenge`, with her key's tag drawn in the corner. She goes back to the Ducati and rolls it out beside the Porsche. E at the driver's door: he gets in |
| `virgo` (race, 01:35) | Going Home's road, laid from Altair's kerb instead of Kessler Street: Marlowe Street, the approach, the Ascension Bridge, the Blackwood tunnels, the pass, Summit Gas, the Academy gates, the redwood lane, the Lodge Gate. Radio lines are `road: virgo`. There is no music until the bridge. Both sets of lamps go out for the last hundred yards. She does not wait |
| `virgo-gates` (cine, 01:41) | The student car park. The Porsche reverses into its bay, exactly as in Going Home. Her Ducati stands by the turning circle. Then `sat-gates-won` or `sat-gates-lost`, and `sat-gates-end` while she pushes the bike back out under the Lodge Gate into the redwoods. His phone gets `charlie-eleven` (the clock goes to 02:05). The camera ends on Going Home's last picture, which is the school page's first |

To open one step: `The-13th-Sign-Virgo.html#alone&m=saturday&s=virgo-kerb` (or `virgo-dance`, `virgo`, `virgo-gates`). Opened with no `#m=`, or with `?test`, the page is just the race.

## Files

| File | What it is |
|---|---|
| `files.txt` | Load order: the Sign13 systems and Saturday's words, Keep Up's Academy, then this folder |
| `school.js`, `landmarks.js`, `music.js`, `world.js` | Going Home's road (`../going-home`), copied. `landmarks.js` has no Kessler Street. `world.js` has this race's ROUTE, Vera at the gate (`veraGate`), and no Theo, no room-check texts and no time limit. `music.js` keeps the music silent until the bridge |
| `street.js` | Since 23 Dec (w3-links): only what is tonight's on Keep Up's Marlowe Street: the leaf of Altair's door that opens (`DOORS`; Keep Up draws it shut), the cars at the kerb (`KERB`), and the light at the kerb for the people (`altairLights`). Until then it built its own 520 m of Marlowe Street |
| `wall.js` | 58 s of Altair's own cue (`audio/preview/altair-liquid-dnb.mp3`). It plays through a low pass for "through the wall" and unfiltered when the door is open |
| `people.js` | People on foot (Libra's code, on this road), the Porsche's driver's door (cut as in Libra), Vera's parked Ducati and her helmet |
| `story.js` | The four steps, cameras, the dance, the radio, Vera's pace, the car park |
| `pilot.js` | A scripted driver for tests. It is not packed |

## The road (polish round, 23 December)

From Altair to the Lodge Gate the road is Keep Up's, driven backwards and drawn by Keep Up's own code: `../going-home/kroad.js` (see `../going-home/README.md`, One road home). Since 23 Dec (w3-links, approved by the lead) it starts at the real Altair, Keep Up's metre 8908, the kerb across from Altair's door (Keep Up's 8904): `KROAD.KX.j` is set to 9500 in world.js, so Keep Up's whole downtown is kept (Marlowe, Union and Meridian Streets, the ramp), and s = 8908 - Keep Up's metre. At Altair this road's line runs 2.16 m right of Keep Up's (`OFF`), so the kerb scene keeps its numbers: the cars at x 5.9 stand on Keep Up's kerb line, the pavement starts at 6.94, Altair's front is at -15.66 across the street. The flag is at 8918 m (7270 before; 5882 on the old road). Leo leaves the cars at Altair's own kerb facing down Marlowe Street; here the valet has them on the kerb across, facing home. Vera's share (`VK`) was moved onto the new metres (`RERT` in story.js) and lowered a little downtown so the race comes out as before.

Pilot runs on the road from the real Altair (23 Dec, `node docs/polish/tools/night/virgo-pilot.cjs`, the same reckoning as the table below, without a browser):

| Driver | Result | Margin | Vera ahead | Within 15 to 85 m |
|---|---|---|---|---|
| `pilot(r,1.05)` bold | wins (by her at 1173, back at 1309, by again at 7864) | 6.5 m | 84% | 55% |
| `pilot(r,1.12)` clean | wins (by her at 1192, back at 1261, by again at 8065 in the lane) | 2.0 m | 87% | 57% |
| `pilot(r,1.2)` careful | loses | 2.7 m | 99% | 54% |
| `pilot(r,1.2,{nob:1})` no boost | loses | 44 m | 99% | 5% |

## Vera's pace

`VK` in `story.js` sets it: her share, stretch by stretch, of what a 996 can take on a clean line there (the same reckoning as the test pilot). Her pace depends only on where she is on the road, never on where Eli is: no rubber band. The kit's `duelPace` is replaced for her alone. She launches harder than the kit's opponents (`launch`), is strong downtown and on the bridge (up to the 996's 62 m/s after she has sat up), and careful in the tunnels, down the pass and in the redwood lane. On the bridge she sits up for three seconds (the radio cue `sits-up`), and she brakes for the Lodge Gate as he does (`GATE`). The radio's pass, back and near lines are not used in the first 300 m.

On a clean drive her tail lamp is ahead all the way to Summit Gas, mostly 20 to 80 m off; he closes through the pass and gets by her between Summit Gas and the Academy gates or in the lane. Pilot runs on the old road (`pilot.js`; `o.nob` means no boost), simulated in the page at 120 steps a second:

| Driver | Result | Margin at the flag | Vera ahead | Within 15 to 85 m |
|---|---|---|---|---|
| `pilot(r,1.05)` bold | wins (by her at 4706, she comes back at 4861, by again at 4992) | 0.79 s, 11.5 m | 79% | 56% |
| `pilot(r,1.12)` clean | wins (by her at 5381, past Summit Gas) | 0.44 s, 4.6 m | 89% | 65% |
| `pilot(r,1.2)` careful | loses | 0.12 s, 0.8 m | 99% | 80% |
| `pilot(r,1.2,{nob:1})` no boost | loses | 1.58 s, 39 m | 99% | 14% |
| `pilot(r,1.35,{nob:1})` brakes early | loses | 2.14 s, 69 m | 99% | 9% |
| sloppy (1.12, no boost, lifts off now and then) | loses | 17 s | 99% | 2% |

The same clean pilot driven with real keys through the story page won by 0.19 s, passing her in the redwood lane.

## The cast

These come from `castkit/race.py` and go into `racekit/media/cast`:

- `w_eliopen`: Eli in black tie with the bow tie off, on foot, with the clip `hug` added. The tie is painted on the suit's picture as well as modelled; `untie()` in `castkit/race.py` takes off both (`openneck()`: the shirt's pleats where the tie was, the collar open on a V of skin).
- `eliopen`: the same at the wheel.
- `w_vera`: Vera's riding jacket, with `hug` added.
- `w_alexnight`: Alexander at the door.

At the wheel Eli is `eliopen`: `elitux` with the bow tie off (`elitux` keeps it for Libra and Leo). On the bike Vera is the kit's `vera` rider.

To build: `python3 -B ../../racekit/pack.py` from this folder.
