# Libra: the drive to dinner, and the door

Saturday 14 October 2006, 7:25 PM to 7:58 PM. Eli, in black tie, drives his red 911 from the student car park at Redwood Academy out through the Lodge Gate, down Blackwood Pass, through the mountain tunnels, over Ascension Head and across Ascension Bridge into Port Aurelia, left at Bridge Plaza up into Harbour Heights (the city's hill of painted Victorian row houses over the bay, `../shared/heights.js`, the same on Keep Up's Friday night), and pulls in under the green awning of 13 Beaumont Street. A valet in white gloves comes to the car; they talk (`sat-keys-inside`); Eli keeps his key. He walks under the awning and up the steps, the black double doors open inward as he comes, and he walks into the lit hall. The house page (`beaumont/The-13th-Sign-Beaumont.html`, step `libra`) takes over from that picture.

Two steps of the mission `saturday` (`../../systems/saturday.js`) on one page, one picture, no cut:

| step | time | what |
| --- | --- | --- |
| `libra-road` | 7:25 | the drive (no rival, ordinary traffic), from the picture over the car park wall at the clock tower, as on Friday night before Keep Up; the car parks itself at the kerb and the step ends with `S.goal()` |
| `libra-door` | 7:58 | on foot (title *Libra*): out of the car, the valet, the steps, the doors; ends with `S.goal()` and the game's join (held last picture) |

`#alone&m=saturday&s=libra-road` or `s=libra-door` opens either (the second starts parked at the kerb).

## Build

From this folder: `python3 -B ../../racekit/pack.py`. It borrows Keep Up's road (`files.txt`: `academy`, `tunnels`, `bridge`, `city`, `pass`); `world.js` is a copy of Keep Up's with a few additions (the clock at 7:25, three new materials: black lacquer, a lit room, canvas; a little deep blue left low in the west; groups that can be hidden, for the door leaves). The people are made by `castkit/race.py`: `x_eli` (Eli walking in black tie), `elitux` (Eli at the wheel in black tie) and `valet` (the Siberia doorman's body in his dark officer's coat, the head and hair of The Barman, white cotton gloves).

## The road

Keep Up's line of metres over the bridge to Bridge Plaza (Keep Up's 6215), then the Heights' road, `../shared/heights-line.js`, metre for metre (`route.js`):

| metres | place |
| --- | --- |
| 0 | the student car park (Keep Up's start) |
| 0 to 90 | the Lodge Gate, the school drive |
| Keep Up's marks | Blackwood Pass, the mountain tunnels |
| 4720 to 4880 | Ascension Head, then Ascension Bridge (to 6170) |
| 6215 | Bridge Plaza: left off the bridge's ramp onto Cliff Avenue, west along the bluff over the ferry hall |
| 6645 to 6845 | the sweep, a hairpin to the right round the Overlook garden |
| 6845 | Beaumont Street: due east along the brow of the Heights, painted row houses both sides |
| 6974.5 | the kerb under the awning of number 13 (south side, its back to the bay) |
| 6976 | the middle of its front door |
| 7083 | the Belvedere at the street's end (where the cars turn for the race at 10 PM) |

About 6.98 km; at a normal pace (pilot capped at 25 m/s) the drive takes about five minutes.

## The house in this page's coordinates

`street.js`: `HF(ix,iy,z)` turns the house page's frame (front wall y = 0, door centred at x = 0, +y into the house) into world coordinates. The front door's middle is at road metres s = 6976, x = 9.6 (from the middle of the street), the threshold 0.82 m above the road; leaves hinged at ±0.9 m, 2.5 m high, swinging inward to 1.75 rad.

## Tests

`pilot.js` is the scripted driver used by the headless test (it is not in `files.txt`).

## 10 PM: the front steps and the race to Orpheus

After the dinner (Beaumont's `libra-leaving`) the page plays two more steps of `saturday`, inserted by `steplist.js` until `saturday.js` has them (`WIRING.md` has the objects to paste, the hand-overs and the last camera):

| step | time | what |
| --- | --- | --- |
| `libra-steps` | 9:55 | on foot: out of the front door, Pembroke on the steps (`sat-steps-pembroke`), Bianca's Maserati starts at the kerb, Tripp at the kerb (`sat-steps-tripp`), in through the Porsche's door |
| `libra-race` | 10:05 | out of the kerb and up the street, side by side facing east; Porsche against Bianca's Maserati to the Orpheus kerb downtown, nowhere near the bridge: Beaumont Street to the Belvedere, left down Lantern Street (15 %, cable-car rails, stepped pavements) to Lantern Foot (0.5 km), where the road divides: straight on for the hill, through Little Italy (Corso Avenue, the Piazza and San Lorenzo, Broadway; 3.5 km in all), or right for the harbor, along the waterfront (Front Street, Pier Street, the Embarcadero and the Market Hall, Market Street, Union Street; 3.8 km); both park at Orpheus, Bianca goes in, Eli walks toward the door |

- `steps.js`: both steps (people, doors, cameras, the race, Bianca's split, the fork prompt and minimap, parking). `lines.js`: the two race lines (`RACE.LB` harbor, `RACE.LH` hill), the shared ways down from the Heights (`../shared/ways-line.js`) and on into Orpheus's street, and Scorpio's street metres (`RACE.fromSc`); `KEEP`, what of Keep Up's downtown makes way for Orpheus's street. The streets of both ways, Lantern Street's houses, Little Italy, the Piazza and San Lorenzo, the waterfront and the Market Hall are `../shared/quarters.js`, built with Keep Up's city (Friday's city and Leo have them too). `ocity.js` is generated by `ocity-src/gen.py` from Keep Up's city and Scorpio's Orpheus front, so the finish is Scorpio's kerb.
- `#alone&m=saturday&s=libra-steps` or `s=libra-race` opens either (the race opens on the kerb with Eli already in the car).
- `pilot-race.js` is the scripted driver for the race test: `LIBRA10.sim(q=>pilotRace(q,'hill',1.06))` in `?test` runs the whole race in a few milliseconds and returns `{way, her, won, t, delta, walls}`. Clean (m 1.06, boost) wins narrowly on either way; sloppy (m 1.2, no boost, lifting) loses. `LIBRA10.K10` holds Bianca's pace on each way.
