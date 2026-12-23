# Scorpio: wiring Orpheus (on foot), the kerb and the race into Saturday

The Scorpio page now opens at Orpheus's kerb. It has three steps, and there is no cut between them:

1. **`scorpio-orpheus`**, 22:25, on foot: the kerb, in through Orpheus's door, Leo in his booth, Scarlett at the piano.
2. **`scorpio-kerb`**, 22:38, at the kerb: the keys go to Bianca, she drives the Porsche away, Scarlett gives Eli the helmet, he gets on the black bike.
3. **`scorpio`**, 22:40, the race: unchanged, from the same kerb to the City Hall square.

Until these steps are in `systems/saturday.js`, `steps.js` (loaded before `../road-story.js`) inserts them into `Sign13Data.missions.saturday`:

- It puts them after the last `libra…` step, or before an existing `scorpio` step if there is one.
- It adds Leo's three steps after `scorpio` if `leo-plaza` is missing.

So `#alone&m=saturday&s=scorpio-orpheus` works now. Once the steps below are pasted, `steps.js` sees them and does nothing.

## Paste into `systems/saturday.js`

Put these right after the Libra race steps (the race from the Beaumonts' to Orpheus). The race step's id is **`scorpio`**, the same as now, and it stays the third of the three. Delete any older `scorpio` step, so that there is only one.

```js
{ id: 'scorpio-orpheus', scene: '../routes/scorpio/The-13th-Sign-Scorpio.html', mode: 'onfoot', title: 'Scorpio', time: '22:25', loc: 'city', place: 'Orpheus', objective: 'Find Bianca \u00b7 Orpheus' },
{ id: 'scorpio-kerb', scene: '../routes/scorpio/The-13th-Sign-Scorpio.html', mode: 'cine', time: '22:38', loc: 'city', place: 'Orpheus Street', objective: '' },
{ id: 'scorpio', scene: '../routes/scorpio/The-13th-Sign-Scorpio.html', mode: 'race', time: '22:40', loc: 'city', place: 'Orpheus Street', objective: 'Beat Scarlett to the plaza \u00b7 City Hall' },
```

- Only the first step has a `title`. Sign13 shows a chapter card for any step with a title, and a card in the middle of the page would be a cut.
- The page itself sets the objectives inside `scorpio-orpheus`. The beats are:
  - "Find Bianca · Orpheus";
  - then, once he is through the door, "Talk to the man in the booth";
  - then "The woman at the piano";
  - then "Out to the kerb · the black bike".
- The page moves from step to step with `S.goal()`. No page loads between them.
- Leo's steps (`leo-plaza`, `leo`, `leo-after`, from `routes/leo/WIRING.md`) come right after `scorpio`.

## Hand-over in: the Libra race finishes at this kerb

The Libra race's last picture has to show what this page's first picture shows. This is the same street and the same kerb, so the metres are the same on both pages: **s** is metres along Orpheus's street, with the race going +s, and **x** is metres across it, with Orpheus's side +x.

| what | s | x | facing |
|---|---|---|---|
| Eli's red Porsche (e911), parked, empty, doors shut | **-11.0** | **5.3** | +s (heading 0, along the street) |
| Bianca's Maserati (`coupe`, paint `[.035,.06,.16]`), parked, empty | **-17.5** | **5.3** | +s |
| Scarlett's black MV Agusta F4, on its stand, leaning .13 | -4.6 | 5.75 | +s |
| Scarlett's red and silver F4, on its stand | -2.0 | 5.75 | +s |
| Eli, standing on the pavement, `x_eli` (tux, tie on) | **-7.6** | **7.55** | 0.35 rad from +s toward the building |
| Orpheus's door (the middle of it) | 8.0 | about 9.9 | |

- **The car order:** the Porsche is in front (larger s), and the Maserati is 6.5 m behind it. Both are nose toward +s, the way the race goes.
- **Bianca has already gone in.** She is in Leo's booth when Eli gets there.
- The kerb is at about x = 6.42. The pavement starts there, 15 cm up.

**First camera** (`scorpio-orpheus`, the `arrive` shot in `story.js`):

- Street metres: position `at(-25.5, 3.4, 1.9)`, looking at `at(-2, 8.4, 1.55)`, vertical field of view 44°.
- It is low, behind both cars, in the street lane. The Maserati is in the foreground on the right, the Porsche ahead of it, the two bikes beyond, then Eli on the pavement and the red Orpheus canopy.
- The camera holds for 2.6 s, or until Eli moves, then blends into the walking camera behind him.

The same points in this page's world coordinates (x, y, z), for checking:

| what | world position | notes |
|---|---|---|
| first camera, position | (181.26, -268.84, 1.84) | |
| first camera, looking at | (157.76, -263.84, 1.44) | |
| Porsche | (166.76, -266.94) | heading -π/2: +s is world -x here |
| Maserati | (173.26, -266.94) | same heading |
| black F4 | (160.36, -266.49) | |
| red F4 | (157.76, -266.49) | |
| Eli | (163.36, -264.69) | |
| Orpheus door | (147.75, -262.32) | |

The street is straight here, along world x.

## Hand-over out: to Leo's page (the City Hall square)

- **The Porsche.** Bianca drives it away from the kerb, past the crossing with Union Street, toward the plaza. Leo's page has it at the square, and Bianca hands Eli the keys there ("I drove it from Orpheus. It pulls to the left."), as in `routes/leo/WIRING.md`.
- **The black bike.** Eli races it to the square. It ends where `FAN.black` parks it (Keep Up's metre 8479). Scarlett's radio line at the end now says "Leave it by the column", which matches Bianca's "Leave the bike. You're in the car." on Leo's page.
- **Eli.** Tux, bow tie off and collar open, the helmet on (`elibt` while riding, `l_eli` on foot after the kerb).
- **Flags set:**
  - `dlg.sat-leo`, `dlg.sat-scarlett`, `dlg.sat-your-car`;
  - `scorpio.won` (1 or 0), `scorpio.time`, `scorpio.place`.
- **Hand-out at the finish:** road-story's `keep()` and `depart` → `S.goal()` → `leo-plaza`, as before.
