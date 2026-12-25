# The Long Way Home (Pisces)

`The-13th-Sign-Pisces.html`, step `long-way-home` of Sunday (`../../systems/sunday.js`). The last race of the game: 2:00 AM to 7:20 AM,
Eli's red 911 against Marina's silver car, from the observatory's gate to the turnout short of the Lodge Gate. Words: `../../writing/sunday`
(road `long-1-mountain` to `long-6-pass`, text `long-texts`).

Build: `python3 -B ../../racekit/pack.py --out The-13th-Sign-Pisces.html` from this folder. `files.txt` lists the load order. If
`../going-home/kroad.js` changes, run `python3 -B pku-src/gen.py` first (it makes `pku.js` from it).

## One drive on the world's own roads (24 Dec, pisces-build; route approved: ../../docs/polish/shots/pisces-map/proposed-route.png)

No cuts: one road, about 20.7 km, each leg the real road another page drives, and the clock paced along it (legs.js CLOCK).

| leg | metres | road (whose) | beats |
| --- | --- | --- | --- |
| old | 0 to 2778 | the old state road down from the observatory (Capricorn's DOWN, `../capricorn/route.js`), into Ascension Head by its 1911 bore | Conrad, "Nineteen" at a hairpin, Scarlett |
| bridge | to 4115 | Keep Up's Ascension Bridge southbound, a fog bank lying on the strait | |
| town | to 6806 | Keep Up's downtown to the real Altair and its 3 AM crowd | Aria, Bianca, Leonardo at Altair's door |
| kess | to 7863 | Aries' road: Kessler Street (Going Home's street(), transplanted), Siberia, the cranes, Slip Road to the quay | the docks talk, Gemma and the bikes |
| harb | to 9902 | NEW: the harbour front under the Presidio woods (`../shared/harbourfront.js`), to the headland | |
| tunnel, coast | to 12232 | the page's own bore and shore road (Presidio Beach), the Presidio's woods inland | Coralie, Grant and the dogs, Alexander, first light |
| emb | to 13501 | Aries' Embarcadero in sea fog, then Harbour Heights' Pier and Front Streets up to Keep Up at 6880 (Bridge Plaza is 33 m over the Embarcadero) | Ashby |
| back | to the end | Keep Up's road backwards: Bridge Plaza, the bridge at dawn, the head, the tunnels, Blackwood Pass, Summit Gas, the Academy | Owen's texts, Vera, the sun |

Files: `line.js` lays the line from those roads (Capricorn's DOWN, Keep Up's kroad via `pku.js`, Aries' bends, Harbour Heights' ways) and
tags each metre with its leg and its metre on the road it came from; `pku.js` is Keep Up's world (going-home kroad.js with this page's
host hooks), drawn in this page's light; `world.js` the marks, widths, light, sky and drawing; `legs.js` what this page builds itself;
`along.js` the people; `story.js` the radio. Tools: `../../docs/polish/tools/pisces-build/` (line.cjs prints the line; look.mjs takes
stills; pilot.mjs drives it headless).
