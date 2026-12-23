# Saturday's end: wiring for systems/saturday.js

The school page (opening/) now plays the end of Saturday night: from the student car park at 2:06 AM, in by the service door, up to Room 207, Charlie asleep, into bed, the lamp out, Vera's "night" at 2:20, then Saturday's card.
Saturday's mission does not have these two steps yet. Until it does, `opening/satend-steps.js` adds them at runtime (as `routes/virgo/story.js` does with `VSTEPS`).

## 1. Paste after `virgo-gates` in `systems/saturday.js`

```js
    {
      id: 'sat-home', scene: OPENING, mode: 'onfoot', time: '02:06', loc: 'academy', place: 'Student car park',
      objective: 'In by the service door, up to Room 207'
    },
    {
      id: 'sat-bed', scene: OPENING, mode: 'onfoot', time: '02:15', loc: 'academy', place: 'Room 207',
      objective: 'Get into bed'
    }
```

`OPENING` is `'../opening/The-13th-Sign-Opening.html'`, the same constant Saturday morning's steps use. (If saturday.js names it differently, use that.)

- `sat-home` starts on Virgo's last picture. Virgo's `virgo-gates` ends on the car park with the camera at eye (-12.75,-46.15,1.3) looking at (-10.95,-48.12,0.78), fov 37.8°, and Eli at (-7.4,-45.3). `opening/satend.js` (`LAST`, `START`) opens on that exact camera, holds it for 1.7 s, then the camera swings round behind him. There is no cut and no black: `systems/held.js` holds Virgo's last frame until the school page draws its first frame.
- `sat-bed` follows on the same page. It begins when he steps into 207 (`HOOKS.crossed`). Started directly from the menu, it begins in 207.
- Both steps put the clock onto Sunday 15 October (`main.js`), so the card says "Sunday · October 15".

## 2. Saturday's end meta

In `missionMeta.saturday.end`:

```js
    end: { sub: 'Saturday night' }          // no texts: Vera's "night" arrives in 207 at 2:20, in the picture, before the card
```

`satend-steps.js` changes the placeholder `sub: 'Saturday goes on'` to `'Saturday night'` at runtime. Leave out `end.texts`: `vera-night` is already played in the room by `SatEnd.lightsOut()`, and if it were also in `end.texts` it would arrive twice.

## 3. Handing over to Sunday (later)

When `systems/sunday.js` exists and defines `Sign13Data.missions.sunday`, add to Saturday's end:

```js
    end: { sub: 'Saturday night', next: 'sunday', nextLabel: 'Sunday morning' }
```

The card's Enter then starts Sunday's first step. To keep it with no black, as `writing/sunday/README.md` wants (the moonlight going blue, gray, yellow, Charlie's bed empty, the phone), Sunday's first step should also be on the school page, in 207, and `sat-bed` should hand over by `S.goal()` straight into it instead of going through the card. In that case:

- drop the `end` card for Saturday (or keep it only for the menu's "Room 207" entry), and
- set the morning's light by easing `scenes.room.dark` from 1 to 0 and `scenes.room.hour` from 2.3 to 10. `opening/day.js` already reads `ENV.dark` (0 is normal night, 1 is lights out with moonlight only).

## 4. Once pasted

- Remove `'opening/satend-steps.js'` from `opening/build.py`'s libs.
- Remove it from `PLAY.html`'s scripts.
- Remove `../../opening/satend-steps` from `routes/virgo/files.txt`, then rebuild Virgo (`cd routes/virgo && python3 -B ../../racekit/pack.py`).
- Then delete `opening/satend-steps.js`.
- The insert does nothing when `sat-home` is already in the mission, so it does no harm if it is left in for a while.
- Systems test: `Saturday: Virgo hands over to the school page...` loads `satend-steps.js`. Remove its `END` script from that test once saturday.js has the steps.

## 5. What else changed on the school page

- `opening/satend.js` (new): the director for both steps.
  - The quiet hall, Charlie asleep.
  - The markers: the arch, then the service door, then the stairs, then 207.
  - The doors opening as Eli comes up to them.
  - The lamp going out, then the moon, then the text.
  - The never-boxed-in rule and a stall safety net.
- `opening/main.js`: the two step ids, `need`, the card, the clock onto Sunday, and `director.satEnd`. Friday's bed code is reused for "Get into bed".
- `opening/saturday.js`: its hooks stand aside for `sat-home` and `sat-bed`.
- `opening/day.js`: `ENV.dark` dims the room for lights out.
- `opening/people/open.py` (new) writes `opening/people/eli/o.*`: Eli's black tie with the bow tie off and the collar open. It does the same untying as Virgo's `eliopen` (`castkit/race.py` `untie()` and `openneck()`).
  - `people.py` / `build.py` / `people.js` wear it as clothes 3 (`director.tux=3`).
  - To make it again: `python3 -B opening/people/open.py <the cast's Models folder>`.
- `PLAY.html`: two Saturday entries, "Home" and "Room 207", and the satend-steps script.
- `routes/virgo/files.txt`: `../../opening/satend-steps`, so Virgo's page knows where `virgo-gates` goes next.
