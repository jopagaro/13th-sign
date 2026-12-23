# Leo: wiring it into Saturday

The page is `routes/leo/The-13th-Sign-Leo.html`. It plays three steps of Saturday. Until they are in `systems/saturday.js`, `story.js` adds them itself, after the last `scorpio*` step (or after `libra-leaving` while Scorpio is not wired). So `#alone&m=saturday&s=leo-plaza` (or `s=leo`, `s=leo-after`) already works. Once the steps below are in `saturday.js`, the shim sees them there and does nothing.

## The steps

Add these after Scorpio's last step and before Virgo's first. `LEO` is the page as the other scenes name theirs:

```js
const LEO = '../routes/leo/The-13th-Sign-Leo.html';

    // 11:45 PM: the square in front of City Hall. Bianca has brought the red Porsche (sat-car-or-bike, if Scorpio's page has not played it);
    // the cars and the two motorcycles in a fan, engines running; Aria on the door of her red car (sat-aria); Leonardo on the steps
    // with a flashlight (sat-speech); the scarf. Flags: dlg.sat-car-or-bike, dlg.sat-aria, dlg.sat-speech
    {
      id: 'leo-plaza', scene: LEO, mode: 'onfoot', title: 'Leo', time: '23:45', loc: 'city', place: 'City Hall plaza',
      objective: S => S.flag('dlg.sat-aria') ? '' : 'Aria \u00b7 sitting on her red car, at the front'
    },
    // the race: eight on the road, over the Ascension Bridge, round the island at Harbor Heights and back to Altair (road: leo).
    // Flags: leo.won (1 if Eli is over the line before Leonardo), leo.time (s), leo.place (1 to 8)
    {
      id: 'leo', scene: LEO, mode: 'race', time: '23:50', loc: 'city', place: 'Over the bridge and back to Altair',
      objective: 'Keep up \u00b7 over the bridge, round the island, back to Altair'
    },
    // outside Altair: the cars and bikes at the kerb; Leonardo's won/lost lines; everyone goes in but Aria and Coralie; sat-wheres-vera;
    // they go in too. Eli stays outside, by the Porsche. Flag: dlg.sat-wheres-vera
    {
      id: 'leo-after', scene: LEO, mode: 'onfoot', time: '23:58', loc: 'city', place: 'Outside Altair',
      objective: S => S.flag('dlg.sat-wheres-vera') ? '' : 'Aria and Coralie \u00b7 by Altair\u2019s doors'
    },
```

The clock stays as above. `leo-plaza` → `leo` at the scarf (`S.goal()` when the race starts). `leo` → `leo-after` when Eli crosses the line (`S.goal()`). The page moves the clock to 23:59 and calls `S.goal()` once Aria and Coralie have gone in and Eli is alone at the kerb. The next step is Virgo's first (1:00 AM, `sat-kerb`, outside Altair). It is a different page, so Sign13 goes there as it does between any two scenes.

## Hand-overs

- **From Scorpio.** Scorpio ends with Eli on his black F4 (the black MV Agusta Scarlett lent him) in this same square: it stops at Keep Up's metre 8479, `FAN.black`, and Scarlett's red bike beside him or just ahead. Its script ends with `sat-car-or-bike`: Bianca gets out of the red Porsche, which she drove over from Orpheus, and gives Eli his keys. The Leo page plays that talk at the very start of `leo-plaza` if `dlg.sat-car-or-bike` is not set. If Scorpio's page plays it, Leo skips it. The black F4 stays parked at the end of the fan, on its stand, with nobody on it; Scarlett races on her red one.
- **The car.** There is no choice: Bianca hands Eli the Porsche's keys ("I drove it from Orpheus. It pulls to the left." … "Leave the bike. You're in the car."). Eli drives the red Porsche in Leo.
- **The Porsche at Altair.** Eli parks the Porsche at Altair's kerb, on the club's side of the street. That is Keep Up's metre 8900 (kx 8.06, facing the way Friday's race finished), just short of the doors. **Virgo begins with it there**: "Eli is sitting on the hood of the Porsche" outside Altair. Aria's red car is in front of it, at ku 8890.8 (Friday's spot). Grant, Coralie and Alexander are behind it. The two motorcycles are between them. Leonardo's yellow car is double-parked in the street at ku 8884.5.
- **Keep Up's kerb cars.** Keep Up parks static cars along Altair's kerb, Aria's among them. The Leo page removes those at the eight places above (`clearKerbs` in `places.js`), so nothing stands twice. Virgo builds its own street; if it reuses Keep Up's kerb, it should do the same at ku 8900 for the Porsche.
- **Where the plaza is.** Leo's plaza is Keep Up's square downtown in front of City Hall: the column with the star, the fountain, the kiosk and the string lights, at Keep Up's metre 8470. Leo's race starts there and goes away from Altair. Scorpio now finishes in the same square (it builds Keep Up's city too), so the two pages share it. The fan in `places.js` (`FAN`) is the only thing tied to the square; Eli's bike from Scorpio is `FAN.black`.
- **Clothes.** Eli is in the tuxedo, tie off, with Scarlett's gloves on. On foot he is `l_eli` (gloves); at the wheel he is `eliopen` (tie off, as in Virgo). Bianca is in the dress she wore at dinner.

## The script

Only the Leo section of `writing/saturday/SCRIPT.md` was changed. After a change, run `writing/saturday/build.py`, then `--check`, then `writing/check.py`.
- In `sat-speech`, the introductions each say who the person is and how Eli knows them. Coralie's "We should do this every weekend." and Aria's "We do." were added from `VOICE.md` note 7.
- In `road: leo`, Alexander's wrong turn is at `.1`, Coralie at `.17`, and Aria's "At the top of the hill, round the island and back. Keep it on your left." at `.41`.
- The road note says Eli is in the red Porsche.
- `sat-car-or-bike` (Scorpio's section): "Car or bike?" is gone. Bianca drove the Porsche from Orpheus and simply hands Eli the keys; the bike stays parked.
