# Libra, 10 PM: wiring the front steps and the race to Orpheus into Saturday

This page (`The-13th-Sign-Libra.html`) now plays two more steps after the dinner. There is no cut between them; they follow each other on the page with `S.goal()`.

1. **`libra-steps`**, 21:55, on foot: out through the front door of number 13, Pembroke on the steps (`sat-steps-pembroke`), Bianca's Maserati starting at the kerb, Tripp at the kerb (`sat-steps-tripp`), Eli gets into the Porsche through its door.
2. **`libra-race`**, 22:05, race: out of the kerb, round in the cross street, side by side in Beaumont Street; Porsche against Bianca's Maserati GranSport to the Orpheus kerb downtown. The road divides at the end of Ascension Bridge: over Signal Hill or round the harbor. After the line both cars park at Orpheus's kerb, Bianca goes in, Eli walks toward the door.

Until the steps are in `systems/saturday.js`, `steplist.js` inserts them into `Sign13Data.missions.saturday` after `libra-leaving` (or after `libra-door` if that is missing). So `#alone&m=saturday&s=libra-steps` and `s=libra-race` work now. Once the objects below are pasted, `steplist.js` sees `libra-steps` and does nothing.

## Paste into `systems/saturday.js`, right after `libra-leaving`

```js
    {
      id: 'libra-steps', scene: '../routes/libra/The-13th-Sign-Libra.html', mode: 'onfoot', time: '21:55', loc: 'city', place: 'Beaumont Street',
      objective: S => S.flag('dlg.sat-steps-tripp') ? 'Get in the Porsche' : S.flag('dlg.sat-steps-pembroke') ? 'The Porsche \u00b7 at the kerb' : ''
    },
    {
      id: 'libra-race', scene: '../routes/libra/The-13th-Sign-Libra.html', mode: 'race', time: '22:05', loc: 'city', place: 'Beaumont Street',
      objective: 'Beat Bianca to Orpheus \u00b7 downtown'
    },
```

- No `title` on either: a chapter card in the middle of the page would be a cut.
- Then Scorpio's three steps (`scorpio-orpheus`, `scorpio-kerb`, `scorpio`, from `../scorpio/WIRING.md`). Until they are in `saturday.js` too, the step list on this page ends at `libra-race`, so after the last picture here the game shows Saturday's end card (`#alone&end=saturday`). That is expected; it goes away when Scorpio's steps are pasted.

## Flags this page sets

| flag | value |
|---|---|
| `libra.way` | `'hill'` or `'harbor'`: the way Eli took (set at the fork; `'harbor'` if he somehow never chose) |
| `libra.won` | `1` or `0` |
| `libra.time` | his race time in seconds |
| `dlg.sat-steps-pembroke`, `dlg.sat-steps-tripp` | set by the dialogue system as usual |

## Hand-over in: from Beaumont's entrance hall

- `libra-steps` opens outside number 13, on the pavement left of the steps, looking at the front door (`DOORSHOT` in `steps.js`: road metres position `at(4973.4, 1.25, 1.62)`, looking at `at(4978.15, 9.6, 1.8)`, fov 40). The black double doors open inward and Eli walks out of the lit hall, down the steps, and stops facing Pembroke.
- **What Beaumont's last picture should be:** Eli in the entrance hall walking to the front door (the door is at the house's y = 0), the doors starting to open. Any picture of him at or near the door joins.
- **Pembroke** is on the steps waiting for his Jaguar when Eli comes out. **Beaumont must have him leave the table before `libra-leaving` ends** (a line such as "If you'll excuse me. My car." or just him getting up and going out), otherwise he is in the dining room and on the steps at once.
- **Tripp** comes out of the house after Eli, in black tie, then goes back up the steps to Pembroke when Pembroke calls him.
- **Bianca** is in the Maserati at the kerb already, engine off. She does not come out of the house on screen: Beaumont's hall scene should end with her gone ahead of him (out to her car), which fits "she took two keys from the scales".

## Hand-over out: the last camera (for Scorpio's `scorpio-orpheus`)

The last picture is **Scorpio's own `arrive` shot**, held:

- **Scorpio's street metres** (s along Orpheus Street, race going +s; x across, Orpheus's side +x): position `at(-25.5, 3.4, 1.9)`, looking at `at(-2, 8.4, 1.55)`, vertical fov **44°**.
- In this page's world coordinates (for checking only; Scorpio's page has its own): eye `[2347.28, 5933.48, -241.08]`, at `[2329.43, 5949.56, -241.49]`, fov 44.
- The join: `S.join.focus=[.6,.55]`, `push 1.0`, `secs 1.2`.

What is in it, matching `../scorpio/WIRING.md`'s first picture:

| what | Scorpio s | x | facing |
|---|---|---|---|
| Eli's red Porsche, parked, empty, doors shut | -11.0 | 5.3 | +s |
| Bianca's Maserati (`coupe`), parked, empty, doors shut | -17.5 | 5.3 | +s |
| Black MV Agusta F4, on its stand | -5.2 | 5.75 | +s |
| Red and silver MV Agusta F4, on its stand | -2.0 | 5.75 | +s |
| Eli, standing on the pavement (`x_eli`, tux, tie on) | -7.6 | 7.55 | 0.35 rad from +s toward the building |

- **Car order:** the Porsche in front, the Maserati 6.5 m behind it, both nose toward +s.
- **Bianca has gone in.** She gets out of the Maserati through its door, walks along the pavement onto the red carpet, Orpheus's doors open for her and close behind her; the page waits for them to shut before the step ends.
- Orpheus's front (neon, canopy, red carpet, doors, the lit windows) is Scorpio's code, copied into `ocity.js` by `ocity-src/gen.py` from `../scorpio/scorpio.js` and `../scorpio/room.js` (`ORPH`, `orpheusWindow`, the door leaves). Re-run `python3 -B ocity-src/gen.py` if Scorpio's front changes, so the two pages stay alike.

## The race

- About 4.0 km over the hill, 4.3 km round the harbor. **The road divides at 1.6 km, not 1 km:** it is the end of Ascension Bridge, the first place the two ways part on Keep Up's map. Beaumont Street to the bridge is about 1.6 km.
- **The choice:** a gantry over the road at the end of the bridge (`↑ HARBOR` / `SIGNAL HILL ↗`), a banner from about 560 m before it ("THE ROAD DIVIDES AT THE END OF THE BRIDGE", `◀ KEEP LEFT · THE HARBOR · wide, longer` / `KEEP RIGHT ▶ · SIGNAL HILL · short, steep, tram rails`, the side he is on lit), and the minimap zooms out near the fork and draws both ways with HILL and HARBOR labels. Keep right for the hill, left for the harbor.
- **Bianca** drops in behind Eli as the bridge ends and takes the other side; she is drawn on her own line while they are apart (out of sight, but on the minimap), and they meet again where the two ways join, about 1.2 km before Orpheus.
- **No traffic** in this race (`RT.traffic=null`): it is 10 PM downtown, and the fork reads better on an empty road.
- **Radio** (`road: libra`): grid, at .1, hill or harbor at the fork, near, pass, back, at .72, won, lost.

## Dialogue

- No script lines changed, no lines added. `sat-steps-pembroke`, `sat-steps-tripp` and `road: libra` play as written. Tripp calls him "Elliot".

## Cast files added (castkit, outside this folder)

`castkit/race.py` has three new entries (after `valet()`), built into `racekit/media/cast/`:

- `w_pemtux`: Pembroke walking, in black tie (Eli's black-tie body with Pembroke's head and hair).
- `w_tripptux`: Tripp walking, in black tie (the same, Tripp's night head and hair). Not used on the steps any more: see `w_trippshirt`.
- `w_trippshirt`: Tripp at the kerb at 10 PM, come out without his coat (`sat-steps-tripp`): the same, with `shirtsleeves()` taking the dinner jacket off Eli's black-tie body (its skirt cut away, its picture painted as the white dress shirt, the shirt front, studs and bow tie kept, a black cummerbund at the waist). `steps.js` and `route.js` walk him in it.
- `biancanight`: Bianca at the wheel, in her night look.

## Still rough

- Tripp's jacket (above).
- The pre-race U-turn in the cross street is tight near the kerb corners.
- Bianca disappears 2 m inside Orpheus's door once it has closed behind her (Scorpio's interior is not built on this page).
- The key without a tag that Bianca gave him is not shown.
