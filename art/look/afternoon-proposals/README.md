# Friday afternoon: proposed looks

Three new people for the library mission: Tucker Pruitt, Elliot Marsh, Mrs. Finch. **Chosen and in the game: Tucker A, Elliot A, Mrs. Finch C** (`opening/people/cast/s.json` and `t.json`). The other options are not used. Everyone is 18 or older.

- `sheet.jpg`: the picture sheet. Three options each, next to somebody already in the game.
- `looks.json`: the exact look of every option. Copy one over a person's own look (`makeChar(x,y,h,{...look})`).

The pictures come from the game itself, in the library. The close pictures have the last colour pass turned down so that brown, white and green can be judged. The pictures marked "the game's own warm colour" are what the player sees.

## Recommended

| who | option | why |
|---|---|---|
| Tucker | **A**, buttoned blazer | The only fully done-up outfit, a true side part, and a pale, prim face. B looks stern; C looks like any classmate in shirtsleeves. |
| Elliot | **A**, side-swept brown hair | At eight metres he has Eli's sweater, stone trousers, brown shoes and height, and nearly his hair. Up close he has a softer face, a V-neck and a tie. C is as close from afar, but its heavy brows are also like Eli's up close. B's glasses help up close, but his hair is darker than Eli's from afar. |
| Finch | **C**, black blouse, black glasses | Dark up to the throat is the nearest to a high collar, and it is furthest from Mrs. Caldwell's plum and cream. |

Elliot's hair in A and C is lighter than the "dark brown" in the script, because Eli's own hair is drawn that light and the two have to match from across the room. B is the dark brown as written.

## Borrowed faces

There are nineteen young men's faces and two women's faces, and all of them are in use. Every option therefore shares its face with somebody:

| option | face of | where he or she is seen | to do if chosen |
|---|---|---|---|
| Tucker A | `s11`, who has copper hair and glasses | the classroom, and walking through this wing | keep `s11` away from the library doors |
| Tucker B | `s07` | the classroom | nothing in the wing, once Elliot no longer uses `s07` as a stand-in |
| Tucker C, Elliot B | `s13` | Louis at the near library table | give Louis another look; do not choose both options |
| Elliot A | `s12` | North Hall; Tucker's stand-in now | give Tucker his own look at the same time |
| Elliot C | `roommate` | Jasper at the far library table | give Jasper another look |
| Finch A, B, C | `caldwell` | North Hall | see below |

## What the existing pieces cannot do

**Tucker.** No folder and no pose with both hands in front, so he stands with his arms down. The haircut is Charlie's in brown. No pressed creases beyond the ordinary uniform.

**Elliot.** No quarter-zip like Eli's in the shared clothes. The V-neck comes with a red tie that cannot be taken off or recoloured, and the tie and white neckline still show at eight metres from the front. From behind he passes much better.

**Mrs. Finch.** This one needs the most work.
- She has Mrs. Caldwell's face. The other woman's face is Miss Sinclair's, which is far too young. Hair, build, height, skin and colours are changed, and they read as different women across a room, but close up the features are the same.
- No high collar: every blouse is open at the neck, C included.
- No chain: the glasses sit on her nose.
- The hair is pinned up behind but has a soft fringe and loose strands, and small dark gaps show in white from behind.
- Heels, not flat soft shoes.
- She stands a little on one hip; nothing in the set is properly upright.

## For the final models

1. Finch: a face of her own (thin, 64), hair fully off the forehead, a high collar, a chain, flat shoes, an upright stand.
2. Tucker: a folder and a two-handed hold. A face of his own.
3. Elliot: a plain navy sweater without the tie, and a face of his own.
