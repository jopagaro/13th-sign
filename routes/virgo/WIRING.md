# Virgo: what to add to `systems/saturday.js`

Virgo is the last thing that happens on Saturday. It comes after Leo, which is at 11:45 PM and ends with `sat-wheres-vera`: everyone goes into Altair. The page is
`routes/virgo/The-13th-Sign-Virgo.html`. One page plays all four steps with no cut and no black between them.

Until these steps are in `systems/saturday.js`, `routes/virgo/story.js` adds the same four objects to the end of `Sign13Data.missions.saturday` if they are missing (see `VSTEPS`), so that `#alone&m=saturday&s=virgo-kerb` works now. Once you have added them, that fallback stops doing anything.

## 1. The scene constant

Put it beside the others at the top:

```js
const VIRGO = '../routes/virgo/The-13th-Sign-Virgo.html';             // outside Altair at one, the road home over the bridge and the pass, the Lodge Gate and the student car park
```

## 2. The steps

Put these after Leo's last step, in this order:

```js
    // ------------------------------------------------------------ 1:00 AM · Virgo
    // Outside Altair, nobody about. Eli is on the Porsche's hood. Vera rides up on the Ducati and stops behind it, where it stood on Friday, and lifts her
    // visor. sat-kerb, then sat-why, play by themselves (cine). The clock reads Sunday 15 October from here on: advanceTo rolls it past midnight.
    {
      id: 'virgo-kerb', scene: VIRGO, mode: 'cine', title: 'Virgo', time: '01:00', loc: 'city', place: 'Outside Altair',
      objective: ''
    },
    // On foot (Eli gets up off the hood). E by Vera: sat-no-quartet (the wall, the dance, Alexander at the door), then sat-challenge. She goes back to
    // the Ducati and rolls it out beside the Porsche. E at the driver's door: he gets in. Then the race step begins on the same page.
    {
      id: 'virgo-dance', scene: VIRGO, mode: 'onfoot', time: '01:20', loc: 'city', place: 'Outside Altair',
      objective: S => S.flag('dlg.sat-challenge') ? 'Get in the Porsche' : 'Talk to Vera'
    },
    // The race: Marlowe Street, the Ascension Bridge, the Blackwood tunnels, the pass, Summit Gas, the redwood lane, the Lodge Gate (5.9 km, Going Home's
    // road). Porsche against Ducati 996. She does not wait. Flags: virgo.won 1 or 0, virgo.time (seconds). The radio lines are road: virgo.
    {
      id: 'virgo', scene: VIRGO, mode: 'race', time: '01:35', loc: 'city', place: 'Marlowe Street',
      objective: 'Beat Vera home · the Lodge Gate'
    },
    // The student car park: the Porsche reversed into its bay as on Friday night, her Ducati by the turning circle. sat-gates-won or sat-gates-lost, then
    // sat-gates-end while she pushes the bike back out under the Lodge Gate into the redwoods. Then his phone: charlie-eleven, eleven texts, and the clock
    // goes to 02:05. The picture ends on Going Home's last one (the school page's first view of the bay), so the school page can take over with no cut.
    {
      id: 'virgo-gates', scene: VIRGO, mode: 'cine', time: '01:41', loc: 'academy', place: 'Student car park',
      objective: ''
    },
```

The page delivers the texts itself, with `S.phone.receiveScript('charlie-eleven')`, then calls `S.goal()`. If you would rather the step waited on them, add
`done: goalAnd('virgo-gates', S => S.phone.delivered('charlie-eleven'))`, the way Friday's `going-home` step does.

## 3. Hand-overs

| From | To | How |
|---|---|---|
| Leo (Altair, `sat-wheres-vera`, 11:45 PM to about 12:40) | `virgo-kerb` 1:00 AM | A new page. The step card says **Virgo · 1:00 AM**. The street is empty and the doors are shut, so it continues from "the black doors open and close, and take the noise with them." |
| `virgo-kerb` | `virgo-dance` | Same page. `S.goal()` after `sat-why` |
| `virgo-dance` | `virgo` | Same page. `S.goal()` when he is in the car. The kit's countdown runs over the grid lines ("Is this on?" / "Yeah.") |
| `virgo` | `virgo-gates` | Same page. `S.goal()` once both have stopped in the car park |
| `virgo-gates` | next (below) | `S.goal()` after the eleven texts. The last picture is the same as Going Home's last one: eye at campus (−12.75, −46.15, 1.3), looking at (−10.95, −48.12, 0.78), fov 37.8, with the Porsche in its bay at (−11, −48.6). That is the school page's first view (`opening`, `service-entrance`) |

**How the Porsche got to Altair.** On my page it is parked at Altair's kerb: on Friday's spot, with Aria's red car behind it and the other racers' cars along the kerb. This matches `routes/leo/WIRING.md`:

- Bianca brings the Porsche to the City Hall square and hands Eli the keys (`sat-car-or-bike`).
- Eli drives it in Leo's race whatever happens, because only the car is built.
- He parks it at Altair's kerb on the club's side, at Keep Up metre 8900, "just short of the doors". Virgo begins with it there.

So no extra line is needed while Leo stays car-only. If a bike branch is ever added to Leo, the Porsche would be left at the plaza. In that case add the line suggested in `writing/VOICE.md`, "Suggested" item 1, and `writing/STORY-READ.md` part 5, to `sat-wheres-vera`: **BIANCA:** "Your car's outside. I brought it. Again." I have not added it, because that section belongs to Leo.

## 4. What comes next

The script ends Saturday with Vera's text "night" at 02:20, **"On black, before the title."** That is what the mission's `end` already does: the picture goes black, the texts arrive, then the title card. So I recommend:

1. **Bed in Room 207 on the school page (preferred, like Friday).** Add two steps on `OPENING`, as Friday has `service-entrance` and `bed`:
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
   `opening/` has to play them. Its first picture is the Porsche's bay, and the corridor needs no new words: Charlie's texts have already said everything. Then let the mission end:
   ```js
   end: { mission: 'saturday', texts: 'vera-night', wait: 1400, title: 'The 13th Sign', sub: 'Saturday night', next: 'sunday', nextLabel: 'Sunday morning', menu: '../PLAY.html', credit: ... }
   ```
   `next: 'sunday'` only works once a `Sign13Data.missions.sunday` exists: `writing/sunday/dialogue-sunday.js` has the words but is not wired, and there is no `systems/sunday.js` yet. Until then, leave `next` out and the card offers the menu.
2. **No school page yet.** Let Saturday end after `virgo-gates`. The same `end` (with `texts: 'vera-night'`) then plays straight after the car park: black, "night", the title. This works today with no other page.

Either way, `missionMeta.saturday.end` should get `texts: 'vera-night'`. Today it has no texts, and its `sub` reads "Saturday goes on".
