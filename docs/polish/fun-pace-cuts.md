# fun-pace: lines cut from Friday (24 Dec)

Every spoken line removed in the Friday trim, so any can be put back. To restore one, put it back after the line in the "after" column, in the source named, and rebuild (part two: `writing/friday-part-two/make.py`, then copy `dialogue-friday-two.js` to `systems/`; afternoon: `writing/friday-afternoon/build.py`; the hall talks and Caldwell are read straight from the json by `dorm/build.py` and `opening/build.py`).

No line was reworded. No dialogue id was renamed and no cue was removed. The user's own lines (classroom, dorm-friday, the gate texts, BRIGGS IS DOING ROOM CHECKS, you home / december) are untouched; the classroom and dorm-friday are also pinned word for word by `systems/test.mjs`.

**If you put a line back into `siberia-gemma` or `siberia-after`**, shift the line numbers in `BIKES` in `siberia/siberia.js` (who each line is said to).

## Lines cut

| Dialogue id | Who | Line | After | Why |
|---|---|---|---|---|
| `lib-errand` | ELI | Yeah. | You're Eli. The new one. | Filler; Tucker goes straight on to his name. |
| `lib-finch` | ELI | I haven't. | You collected it. | Finch's 'An hour ago. You were very polite.' runs on from 'You collected it.' |
| `lib-elliot` | ELI | Where is it? | She said Ophiuchus. I said yes. She looked so relieved. | Elliot's 'In the book. I put the book back.' answers it unasked. |
| `chirp` | ELI | Yeah. | Did Vera Moretti ask for your number? | Fitz answers his own question ('She asked for mine last spring.'). The plan's Porsche exchange is untouched. |
| `shortcut` | ELI | Yeah. | You're Charlie's roommate. 207. | Filler; Darius's intro follows on. |
| `shortcut` | ELI | Sort of. | You met Kingsley? Silver M6, collar up. | Filler; Theo answers for him. |
| `shortcut-book` | THEO | Sorry. It's a good one. | Yeah. Me. | Ends on 'Yeah. Me.' (stop early). |
| `Altair, Aria at the bar (altair/altair.js ARIA)` | ELI | What is it? | Mine's red. | Aria says what it is next ('A Ferrari. Three-fifty-five.'). |
| `Altair, Aria at the bar (altair/altair.js ARIA)` | ELI | Is it fast? | “Nice.” | 'Faster than yours.' reads as her challenge without the question. |
| `leaving` | ELI | She was just in there. | Yeah. | Restates 'Her bike's gone.'; 'She does that.' answers it directly. |
| `leaving` | ARIA | Yeah. | Her bike's gone. | Filler before the answer. |
| `siberia-theo` | THEO | Oh, hey. | Theo? | Greeting filler; Theo's next line answers. |
| `siberia-gemma` | ELI | Right. | Home. It's one in the morning. | Filler; Gemma moves straight on. |
| `siberia-gemma` | GEMMA | Not yet. House rule. One lap of the docks. | Home. It's one in the morning. | Says the race twice; 'Once around the docks, back to this door.' stays and names it. |
| `siberia-gemma` | GEMMA | Who's that? | Is this a race? | Eli names Theo anyway ('Theo.'), so the question is a repeat beat. |
| `siberia-gemma` | GEMMA | She always brings the car. | I'm bringing the car. | Tag line after Aria's; nothing set up by it. |
| `siberia-after` | ELI | What? | What's that? | Ping-pong; 'What's that?' / 'That scratch was there.' keeps the joke. |
| `siberia-after` | MARCUS | That. | What's that? | Ping-pong (see above). |
| `siberia-after` | ELI | What? | Huh. | Ends on 'Huh.' (stop early, STYLE.md 9). |
| `siberia-after` | GEMMA | Nothing. | Huh. | As above. |
| `siberia-briggs` | ELI | Why? | That might be me. | Theo's next line explains without being asked. |
| `bed-made` | CHARLIE | What? | I count six feet. | Filler between her two lines; 'I count six feet.' / 'In two beds.' reads as one thought. |
| `bed-made` | MRS. CALDWELL | Goodnight, gentlemen. | No. | Ends on her punchline, 'Shoes, Mr. Ophiuchus.' |
| `bed-late` | CHARLIE | Yeah. | And this is Mr. Ophiuchus. | Filler; 'He's very flat.' follows straight on. |
| `bed-dark` | CHARLIE | All night? | I barely saw her. | Repeat beat; Charlie goes straight to the friend. |
| `bed-dark` | ELI | Go to sleep. | I barely saw her. | As above. |
| `bed-stand` | CHARLIE | Where? | I walked off. | Eli's 'I walked off.' / 'Over to her friend Aria.' read as one answer. |
| `bed-stand` | ELI | Go to sleep. | Aria. Is she the friend? | Charlie's two questions land harder back to back. |
| `hall julian[1]` | ELI | Does what? | She does this, you know. | Julian's two lines read as one; Eli's prompt is filler. |
| `hall julian[2]` | ELI | Yeah? | I was seeing a girl like her this summer. | Filler prompt. |
| `hall darius[0]` | ELI | Yeah. | A tape deck. | Filler before Darius's verdict. |
| `hall darius[3]` | ELI | Okay. | Both of them. He's got two shirts on and both collars are up. | Filler before the payoff line. |
| `hall theo[2]` | ELI | Okay. | Caldwell only looks in here from the door. | Filler. |
| `hall elliot[3]` | ELI | Yeah. | Is Jasper in there? My roommate. | First of two 'Yeah.'s; Elliot's next question follows on. |
| `caldwell caught_first.a` | ELI | Mrs. Caldwell. | Mr. Ophiuchus. | Plays every first catch; her two lines run on. |
| `caldwell caught_third` | MRS. CALDWELL | Come on. I'll walk you, since apparently I have to. | Headmaster's office, Monday, eight o'clock. | She does not walk him (he is put back at the checkpoint); ends on the Monday line. |

Sources: `lib-*`, `chirp`, `shortcut*` in writing/friday-afternoon/SCRIPT.md; `leaving`, `siberia-*`, `bed-*` in writing/friday-part-two/scenes.json; `hall <id>[n]` in writing/hall-friday-night.json (talk id, state block); `caldwell *` in writing/faculty-caught.json.

## Pauses shortened (ms)

| Dialogue id | Cue | Was | Now |
|---|---|---|---|
| `classroom` | vera-approaches | 1400 | 1000 |
| `classroom` | eli-gives-number | 2200 | 1500 |
| `classroom` | vera-leaves | 2000 | 1500 |
| `classroom` | charlie-leans | 600 | 400 |
| `lib-elliot` | elliot-points | 1400 | 900 |
| `chirp` | ashby-writes | 1400 | 900 |
| `shortcut` | theo-knocks | 1400 | 1000 |
| `shortcut` | theo-opens | 1400 | 1000 |
| Altair, Aria (ARIA const) | vera (beat) | 1900 | 1400 |
| `altair-vera-lost` | vera-looks-past-him | 1100 | 800 |
| `altair-vera-won` | vera-looks-past-him | 1100 | 800 |
| `altair-out` | door-opens | 1200 | 800 |
| `leaving` | the-dry-patch | 2200 | 1500 |
| `leaving` | aria-looks-in | 1400 | 1000 |
| `leaving` | aria-at-her-car | 1600 | 1100 |
| `siberia-door` | doorman-looks-at-car | 1300 | 900 |
| `siberia-barman` | barman-tap | 1600 | 900 |
| `siberia-gemma` | theo-walks-up | 1200 | 800 |
| `siberia-gemma` | marcus-gives-key | 1400 | 1000 |
| `siberia-after` | marcus-finds-something | 1200 | 800 |
| `siberia-after` | gemma-looks-at-aria | 1600 | 1100 |
| `siberia-briggs` | everyone-looks-at-theo | 1300 | 900 |
| `bed-made` | light-under-door | 1700 | 1200 |
| `bed-made` | feet-go-in | 1300 | 1000 |
| `bed-made` | door-shuts | 1600 | 1000 |
| `bed-late` | caldwell-at-the-bed | 1700 | 1200 |
| `bed-late` | caldwell-turns | 1200 | 900 |
| `bed-late` | door-shuts | 1600 | 1000 |
| `bed-dark` | phone-lights-up | 1800 | 1300 |
| `bed-stand` | charlie-thinks | 1150 | 800 |
| `bed-stand` | phone-lights-up | 1800 | 1300 |

Step delays in systems/friday.js: the classroom talk starts 2400 ms into the step (was 3200); dorm-friday 800 ms (was 1200).

Not changed: the road lines (D.road: Aries, the drive, Gemini, Going Home). They are said while driving, so they cost no time, and changing them needs every race page repacked.
