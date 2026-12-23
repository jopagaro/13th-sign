# The Rivalry

Sunday 15 October 2006, 4:00 to 5:05 PM. Ellery Cove, three against three up the bay road, the Front Gates. One page, one picture: no cut and no black
from the harbour wall to Vera's engine. The words are in `writing/sunday/SCRIPT.md` ("4:30 PM · The Rivalry"), played by id from
`writing/sunday/dialogue-sunday.js`; who drove what is in `writing/sunday-CLARITY.md` ("Continuity decisions").

Steps (`systems/sunday.js`):

- `rivalry-terms` (on foot). Eli by the Porsche at the harbour wall, where Odell left it; Tripp's text (`sun-tripp-harbor`) if it has not come on the way
  down. Walk to the long table outside the Crab Pot: `sun-terms`, `sun-m6-man` (only with the flag `tripp.calls`), `sun-who-drives`, `sun-judge`. Vera
  rides off up the hill while the camera is on Julian. Everybody gets up and into their own car through its door; Ashby beside Charlie. E at the
  Porsche's door: in.
- `rivalry` (the race). The cars pull out of the kerb onto the grid in the street (no cut: the kit's fly-round is not shown; the camera waits behind the
  Porsche through the radio's grid lines and the lights). Up Saturday's road the other way, 4.4 km to the line 30 m below the Front Gates. Radio:
  `road: rivalry` (at shares of the distance, Tripp's pass and back lines). Won if Eli is ahead of Tripp when the first car reaches the line:
  flags `rivalry.won` (1 or 0), `rivalry.time`, `rivalry.place`.
- `rivalry-after` (on foot). Every car brakes from where it was to its place: ours inside the gates on the left, Charlie's M3 and Sebastian's DB7 (who
  followed) inside on the right, the Regents' three outside on the bay road. Everybody gets out through a door and walks over to Vera on her Ducati by
  the left pier. `sun-rivalry-won` (Ashby hands over the book; everybody goes in up the avenue, Ashby with Hollis) or `sun-rivalry-lost` (the Regents'
  three turn on the bay road and go back down; Ashby drives the DB7 in with Sebastian in the back). Then E at Vera: `sun-vera-gate`, and the step's
  goal hands over to `capricorn-gate`.

Small things (`people.js` `drawProps`, drawn in the scenery's light after the people, `day.js`): Ashby's green notebook (on the long table, in his
hand from the moment he stands, passed to Eli on `ashby-gives-it` or `seb-keys`, carried by Eli after); Vera's helmet (on the Ducati's tank, on her
head from `vera-rides-in`, when she starts the engine and rides off up the avenue; the Ducati's sound is the kit's bike pipe, `story.js` hooks);
the script's "a bag in every passenger seat" as a navy holdall in Hollis's car and a brown one in Fitz's, seen through the glass in the race and
at the gates (Brooks sits beside Tripp). The opponents' pace has a share by stretch of road (`BIAS` in `story.js`): more on Shore Road and Hale Farm,
less through the Elbows and the hairpins, so the pack stays in sight of a clean drive instead of dropping back and closing again.

Cars (meshes from `cars/`): Eli the red 911; Tripp the silver M6 (`v10`, Brooks beside him); Julian the white coupe; Darius the black grand tourer;
Hollis an orange berlinetta (`aria`); Fitz the silver grand tourer (his Aston, as at the Crab Pot on Saturday); Charlie the blue coupe (his M3);
Sebastian the green grand tourer (his DB7). People: `castkit/race.py` `rv_*` (at the wheel) and `wv_*` (on foot) in their own Sunday clothes, with
`w_eli`, `w_charlie`, `w_vera`, `eliday`.

Files: `route.js` turns Saturday's road round (`OLD(s)` is Saturday's metre for this road's `s`; the copied scenery keeps Saturday's metres under the
names `at0`, `heading0`, ...). `day.js`, `land.js`, `places.js`, `scenery.js`, `academy.js` are `../regents/` copies (the sun at half past four,
lower and warmer; Fitz's parked car gone from the Crab Pot's kerb; the start stripe beside the Crab Pot). `crowd.js` the fair's strangers and the
parked cars, `doors.js` (from `../leo/doors.js`, with the coupe and the passenger's side), `people.js` the walkers, the cars standing about and Vera's
Ducati, `story.js` the beats, cameras, race (opponents' pace, Fitz's hedge) and radio. `pilot.js` is a test driver, not packed.

Build, from this folder:

    python3 -B ../../racekit/pack.py --out The-13th-Sign-Rivalry.html && python3 -B ../leo/squeeze.py ../rivalry/The-13th-Sign-Rivalry.html

The page is about 44 MB (five of the fair's ten strangers, each used twice, keep it under 45).
