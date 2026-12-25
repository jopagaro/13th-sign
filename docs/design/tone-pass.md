# Tone pass on today's optional lines (play-design, 24 Dec 2026)

Files read in full (the line text only): `systems/reactions-friday.js`, `systems/choices-friday.js`, `systems/favours.js`, `systems/bets.js`. Most of today's lines were already in the house voice, short, exact and condescending, and are left alone. Changed only where a line was flat, broke the cut on rowing, contradicted the rules on lights out, or used British spelling in American mouths and signs (STYLE.md: American spelling). The user's own lines (CAMPAIGN.md) and lines pinned by `systems/test.mjs` are untouched.

## Changed (all in `systems/reactions-friday.js`)

| Spot | Before | After | Why |
|---|---|---|---|
| `wing-trophies` | Rowing cups back to 1931. Seventy-five years of winning facing backwards. | Sailing cups back to 1931. Seventy-five years of winning sitting down. | No rowing at Redwood (no river; the user: "forget rowing"). Sailing is on the bay, and the joke is now about money, not oars |
| `wing-notices` | Crew trials, chess, one lost cello. The cello has been lost since March. | Debating, chess, one lost cello. The cello has been lost since March. | "Crew trials" offered rowing as a thing to do |
| `yard-curfew` (day) | CURFEW 10:30. CREW BUS 6 AM. CHAPEL SUNDAY. The whole weekend in three lines. | HOUSE BY 9:30. LIGHTS OUT 10. CHAPEL SUNDAY. The whole weekend in three lines. | Rowing again; and lights out is at ten everywhere else (friday.js, VOICE.md, the board in North Hall). Matches the Friday window (WEEKEND-PLAY.md 1.2) |
| `yard-curfew` (night) | Curfew, 10:30. It's ten to eleven. I'm reading the rules on my way out. | Lights out at ten. It's ten to eleven. I'm reading the rules on my way out. | The same rule, and the joke still lands |
| `yard-barrow` (day) | Mr. Briggs's barrow and rake. He's never far from either. | Mr. Briggs's barrow and rake. The only things here older than the money. | Flat; now it satirises the school |
| `yard-sedan` (day) | Mr. Hargreaves's. Parked dead centre in the space. He measured. | Mr. Hargreaves's. Parked dead center in the space. He measured. | American spelling |
| `sb-engines` (day) | "ENGINES OFF PAST THIS LINE." There's a tyre mark straight through the line. | "ENGINES OFF PAST THIS LINE." There's a tire mark straight through the line. | American spelling |
| `sb-engines` (late) | "ENGINES OFF PAST THIS LINE." Two of the tyre marks are mine now. | "ENGINES OFF PAST THIS LINE." Two of the tire marks are mine now. | American spelling |

## Read and left as they are

- `systems/choices-friday.js`: every new reply and answer already does its job in under ten words ("Two P's." / "Two.", "I'm wet. That's different.", "Good. Then he can borrow things."). The user's lines it wraps ("Can I get your number?", "Well, fucking check again.") are not touched.
- `systems/favours.js`: tight and funny ("Nine dollars for Marcus.", "Different camille"). Marcus's "Fine. It was there. You got me a water." would be sharper as a plain "We're even", but `systems/test.mjs` pins it, so it stays.
- `systems/bets.js`: offers and settlements are in voice ("It's a small tank.", "He cries.", "'Checks.'", "Smart. She's undefeated.").

## For other owners (not changed: not my files)

- `systems/garage13.js` (economy): "Every dentist in Marin." The world renames Marin; say "the North Bay". On-screen part names say "tyres"; American is "tires".

## Second pass, 24 Dec (afternoon)

| File | Where | Before | After |
|---|---|---|---|
| systems/favours.js | phone menu row | `Favours` | `Favors` (American spelling on screen) |
| systems/favours.js | screen title | `Favours` | `Favors` |

Naomi's shop words in `systems/garage13.js` are now overridden from `writing/play/words.json` (`play-garage-items`), not edited in place. Changes worth noting: "Tyres" → "Tires"; "Every dentist in Marin" → "Every orthodontist in the North Bay"; the plate **XIII** becomes **OLD MNY** (the id `thirteen` stays, so saves keep working), because a Roman thirteen on Eli's plate points at the reveal before the credits do.
