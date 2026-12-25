# The weekend as a game: the design spec

play-design, 24 December 2026. Seven agents build from this page (see `docs/polish/OWNERS.md`, "Weekend game wave"). Sections land in order; each one is logged in `docs/polish/CROSS-EDITS.md` as it is saved. The words for everything here are in `writing/play/*.json`, generated into `systems/dialogue-play.js` (ids `play-…`).

**The rules this page keeps.** `docs/CAMPAIGN.md` is the story, and its timeline and the reveal do not move. Everything here is optional, sits *around* the approved steps, and is never needed to finish the weekend. One weekend, no more: this is a short Bully, not a long one. No rowing (there is no river at Redwood). No new roads or geography without the user's yes. No fades: time passes on screen, in the light. The voice is `writing/VOICE.md`. Everything that was marked for the user's decision was decided on 24 Dec: dusk on, midnight empty, Charlie's note, the post-credits text, the cufflinks callback, the two driving permissions.

**Words used on this page.** *Window*: a stretch of the weekend with nothing the story needs, where the player chooses what to do. *Activity*: one thing to do in a window (a class, an errand, a prank, a fight, a race). *Cost*: the in-game minutes an activity moves the clock when it ends. *Last call*: the clock time at which a window closes itself with the story's own next beat.

---

## 1. Free-time windows

### 1.1 How time passes (all windows)

- **The clock moves only when an activity ends**, by that activity's cost (table in 1.7), or when Eli chooses to let time pass: sit on a bench, a sofa or his bed and press E, "Let the afternoon go" (it runs to the next period, the next meal, or the window's last call). Walking, standing, talking in passing, looking at the phone and E-reactions cost nothing. There is never a countdown on screen. The time is on the phone's top line and on the clock tower, which is never wrong (`docs/CAMPUS.md`).
- **The light shows it.** When the clock jumps, the sun and lamps move over about four seconds while Eli keeps control (the device the opening already uses for "the evening goes by", `opening/main.js`). No black, no card.
- **The end is always one walk away.** Each window names the story's next beat as an "or" line under the objective (for example `Free until dinner · or: Room 207, turn in`). The player can end the window early by walking into it, at any moment.
- **Last call.** When the clock reaches the window's last call, the story's own next text or call arrives as written, and activities that would run past it are greyed in their prompt with a line ("Not now. Caldwell's on the stairs."). Nothing is lost: what was not done stays open in later windows where it fits (1.7).
- **Never punishing.** Getting caught, losing a class or a fight costs a line, a few seconds and perhaps a demerit (section 5), never the window.
- **Saved** as flags: `play.<window>.min` (minutes used), `play.<activity>` (`done`, `gold`/`silver`/`bronze`, a count), so a reload puts the clock and the light back where they were.
- **Engine:** `systems/play13.js` (activities) owns windows, the clock and the activity registry. `Sign13.clock` stays the one clock.

### 1.2 Friday · 3:30 PM to 10:38 PM · the school, before Room 207

| | |
|---|---|
| **Step** | `hall` (`systems/friday.js`), on the opening page. No new step: the window is the `hall` step made longer. |
| **Starts** | 3:30, as now, on the tower stair after English. The library and Miss Sinclair's book (`lib.book`) stay the first objective, but everything in 2.2 is open from the start. |
| **Places** | The whole walked school (section 2): the quad, Main (library, Great Hall, Room 12, the stair hall, the clock room), the cloister, chapel and Long Room, North Hall, the Athletic Building, the grounds loop (west walk, Whitcombe's lawn, service yard, service lane, Kitchen Court, forecourt and avenue), the student car park. |
| **Ends** | (a) Eli turns in: E on his bed in Room 207, "Turn in", available once he has the book (`lib.book`). Or (b) last call at 10:30: Mrs. Caldwell's lights-out round reaches 207 and walks him in. Either way the opening's own "evening goes by" runs from the window's clock (not from 3:30) to 10:38, and the `room` step begins as it does now: the dorm-friday talk, then Vera's `vera-gates` texts. **Change for activities:** today the step ends when he reaches 207 with the book; it should end only on (a) or (b). |
| **Time** | By period, below. Lights out is at **ten** (as in `friday.js` and VOICE.md; the "10:30 curfew" in the brief is the window's last call, not lights out). |

| Clock | Period | What's on (section 3 for classes) |
|---|---|---|
| 3:30–3:45 | Break | The library (Sinclair's book, story); Theo shows the green door at 3:45 (as now) |
| 3:45–4:30 | Period 7 | **Chemistry**, Room 10, Main's third floor |
| 4:30–5:15 | Period 8 | **Art**, the Long Room |
| 5:15–6:00 | Games | **Dodgeball**, the gym (optional; Coach Donnelly) |
| 6:00–6:45 | Dinner | The Great Hall: friends, gossip, Julian's stories |
| 6:45–7:30 | Free | Dusk (sunset 6:35). The grounds, the car park |
| 7:30–9:00 | Prep | The Long Room, Mr. Hargreaves supervising. **English** with Miss Sinclair is played here (she takes Friday prep) |
| 9:00–9:30 | Free | Lamps on. Mr. Briggs starts his round at 9:30 |
| 9:30–10:00 | House | Boys in North Hall. Outside is out of bounds: stealth (Briggs and his light) |
| 10:00–10:30 | Lights out | Room 207, the corridor. Mrs. Caldwell's round |
| 10:30 | Last call | Caldwell reaches 207 → the evening goes by → 10:38, `room` |

A class not attended costs nothing; truancy is section 5 (prefects on the quad during periods 7 and 8).

### 1.3 Saturday · 9:50 to 10:40 AM · the school, before the Regents

| | |
|---|---|
| **Step** | `sat-quad` (`systems/saturday.js`). No new step. Today `sat-quad` begins when he comes out of Main with the essay mailed (clock 9:50, `opening/saturday.js`) and Tripp's talk starts when he walks up to Tripp and Brooks on the grass (clock 10:40). The window is that walk, made into free time. |
| **Starts** | 9:50, out of the tower's west door, `sat.mailed` set. Vera's `vera-aria` texts arrive 2.6 s later, as now. |
| **Places** | The quad, Main's stair hall, library and Great Hall (late breakfast until 10:15), North Hall, the Athletic Building, the grounds loop, the car park (the Regents' cars arriving for 11:00). |
| **Ends** | (a) He walks up to Tripp on the grass (the existing trigger, `sat-quad` talk). Or (b) last call at 10:40: Charlie on the radio, channel 13 (`play-sat-lastcall`), and Tripp walks over to *him*: the same talk, started where Eli stands. The race at 11:00 is unchanged. |
| **Time** | No periods (Saturday, no classes). Activities cost minutes (1.7). |

### 1.4 Saturday · 5:20 to 6:25 PM · the school, between the vineyard and Black Tie

| | |
|---|---|
| **Step** | **New step `sat-dusk`** on the opening page, between `sagittarius-after` (17:16, the forecourt, Alexander leaves) and `bt-card` (18:30). Added, nothing reordered. No title card (the "Black Tie" card at 6:30 stays where it is). |
| **Starts** | 5:20, on the forecourt, as Alexander's car goes down the avenue. Golden hour, the long light under the redwoods. |
| **Places** | The forecourt and avenue, the quad, Main (stair hall, Great Hall: Saturday supper is cold, laid out), the chapel (Father Benedict, evensong practice), the cloister, the Athletic Building, the grounds loop, Whitcombe's lawn, the Kitchen Court, the car park. **North Hall's porch is the end door** (see Ends). |
| **Ends** | (a) He goes in at North Hall's porch: Mrs. Caldwell is there with the card, and `bt-card` begins in place (no page change). Or (b) last call at 6:25: Darius texts (`play-darius-sixthirty`), and Caldwell calls across the quad from the porch; the objective becomes the porch. |
| **Why North Hall is shut until then** | The tux is found missing at 6:36 (`bt-hanger`). Room 207 must not be reached in this window, or he finds the empty hanger early. Carrow House's door is locked in this window (Fitz is upstairs in the tux: that is the story's scene). |
| **Time** | No periods. Sunset 6:33; the lamps come on at 6:15. |

### 1.5 Sunday · 3:25 to 3:55 PM · Ellery Cove, between Aquarius and the Crab Pot

| | |
|---|---|
| **Step** | `aquarius-after` ends at the harbor wall; `rivalry-terms` (16:00) begins on the Rivalry page with Tripp at the long table. The window is the start of `rivalry-terms`, before Tripp's talk. No new step. |
| **Starts** | 3:25, at the harbor wall, Eli on Naomi's bike. The Porsche is parked by the Crab Pot (Odell brought it down). |
| **Places** | Ellery Cove as the Rivalry page builds it: the harbor wall, the quay, the Crab Pot's terrace and long table, the beach, the car park. |
| **Ends** | (a) He walks up to the long table: Tripp's talk, as now. Or (b) last call at 3:55: Charlie texts (`play-sun-lastcall`) and the Regents' cars come down the hill; Tripp sits down at the table and the objective points there. |
| **Time** | Short: about three activities fit. |

### 1.6 Places with slack that are already on-foot steps (no new window)

These approved steps are already on foot with room in them. Small activities may sit inside them, ending the same way the step ends now. Their clocks do not change.

| Step | Clock | Place | What fits (sections 4, 9) |
|---|---|---|---|
| `altair` | Fri 11:24–11:57 PM | Altair | Valet run (4), Altair-set greetings |
| `siberia` | Fri 1:00–2:00 AM | Siberia | Courier for the Siberia crowd (4), Marcus |
| `solarium`, `cancer-after` | Sat 12:30–2:50 PM | The Solarium | The lighthouse climb (4), after the race |
| `vineyard`, `taurus-after` | Sat 3:00–5:00 PM | Sterling Vineyard | Grape picking (4) |
| `garage` | Sun 12:00–2:30 PM | Naomi's garage | Naomi's garage jobs (4), tuning (8) |
| `elysium` | Sun 8:00–9:30 PM | Elysium | Greetings that show reputation (7); nothing else: it is the reveal's room |

**Nothing optional in Elysium after the cake, at the observatory, or on the Long Way Home.** The reveal and the last race stay clean.

### 1.7 Conflicts and one proposal

- **No conflict with the timeline.** Every window ends on the beat that follows it now, at the time it has now. The two changes for activities are the Friday `hall` step ending on "turn in" instead of at the 207 door, and the new `sat-dusk` step.
- **Decided (24 Dec): Saturday midnight stays empty.** The user said dusk yes, midnight empty. What was weighed: **Saturday midnight, outside Altair (12:05 to 12:55 AM).** There is an hour between `leo-after` (11:58, everyone goes into Altair) and `virgo-kerb` (1:00, Vera finds him alone on the Porsche's hood). It could hold the valet run and the courier job on Marlowe Street. Against it: the plan says that at Virgo "the game slows down", and an errand just before may spoil the quiet. **Recommendation:** leave it out unless the user wants it; if they do, keep it to Marlowe Street and end it with Eli back on the hood, alone, by 12:55.
- **Activity costs** (minutes): a class 45 (one period); dinner 45; an errand 15 to 30; a prank 10; a fight 5; a theft 5; a sneak (Whitcombe) 30. Rematches and time trials are not played inside the school windows: they need a road and its time of day, and live in the race menu (section 9).

---

## 2. The school as a place to play

The school is `docs/CAMPUS.md`: one ring of buildings round one quad, joined at real doors. Nothing below moves a wall. Places marked *(build)* are not walked yet and need a room behind a door that already exists; until they are built, their activity is offered at that door and played without leaving the spot (never a fade to another page).

### 2.1 What is open when

| Place | Fri 3:30–6:45 | Fri 6:45–9:30 | Fri 9:30–10:38 | Sat 9:50–10:40 | Sat 5:20–6:25 |
|---|---|---|---|---|---|
| **The quad** | Open (prefects on it in periods 7–8: truancy, 5.1) | Open; dusk | Out of bounds: Briggs's round (stealth) | Open; Tripp and Brooks on the grass | Open; long light |
| **Main: tower stair hall, pigeonholes** | Open | Open till 9:00 | Locked | Open (the faculty mailbox) | Open |
| **Main: library** (Mrs. Finch) | Open | Open till 9:00 | Locked | Open | Locked ("Saturday. Out.") |
| **Main: Great Hall** | Tea 3:30–4:00; dinner 6:00–6:45 | Clearing up | Locked | Late breakfast till 10:15 | Cold supper laid out |
| **Main: Room 12** (Miss Sinclair) | Open, Sinclair marking till 5:15 | Shut | Locked | Shut | Shut |
| **Main: Room 10, Chemistry** *(build)* | Period 7 | Shut | Locked | Shut | Shut |
| **Main: clock room** | Open (the iron gate's latch is broken) | Open | Locked | Open | Open |
| **Cloister, chapel** (Father Benedict) | Open | Open | Chapel unlocked all night ("it's a chapel") | Open | Evensong practice |
| **Long Room** | Period 8: Art; prep 7:30–9:00 | Prep | Locked | Saturday detention (Ashby supervising) | Open, empty |
| **Pembroke's office, Dean's row** | Shut (Pembroke in, door closed) | Shut | Locked | Shut | Shut |
| **North Hall** (Mrs. Caldwell) | Open; Room 207 | Open | House time: open inside, curfew at the doors | Open | **End door** (1.4): going in starts Black Tie |
| **Carrow House** (the Regents) | Lobby open; upstairs Regents only (5.1) | Same | Locked | Lobby open | Locked (Fitz is upstairs) |
| **Athletic Building** (Coach Donnelly) | Games 5:15–6:00; lobby and trophy case open | Lobby open till 8 | Locked | Open (Donnelly's Saturday laps) | Open |
| **Whitcombe House** (girls) | Porch and lawn only | Lawn | **The sneak** (section 6) | Lawn | Lawn |
| **Grounds loop, Kitchen Court, forecourt, avenue** | Open | Open | Out of bounds (stealth) | Open | Open |
| **Student car park, the Lodge** | Open; the Porsche | Open | Out of bounds; Briggs | Open; the Regents' cars arriving | Open |
| **Masters' common room** *(build)* | Door only: the masters' voices (barks) | Door | Locked | Door | Door |

### 2.2 Who is where

Friday afternoon (the people of `writing/roster.json` and the faculty). Each one has a place per period and one line when E'd (barks, `writing/play/barks.json`), more if he has a job to give (section 4).

| Who | 3:30–4:30 | 4:30–6:00 | 6:00–6:45 | 6:45–9:30 | 9:30–10:30 |
|---|---|---|---|---|---|
| Charlie | The quad, on his phone | Art (badly) | Great Hall, Eli's table | Common room | Room 207 |
| Julian, Sebastian | Common room sofa | Sebastian on the sofa; Julian at Art | Great Hall | Common room | 208 |
| Darius | Car park, by his CL55 | Room 209, ironing | Great Hall | 209 | 209 |
| Theo | The green door (3:45), then Chemistry | Gym balcony, reading | Great Hall, late | Clock room (working something out) | 210 |
| Tripp, Brooks | Car park, the M6 | Carrow lobby | Great Hall, the high end | Carrow | Carrow |
| Fitz | Carrow lobby, a mirror | Art | Great Hall | The Aston, polishing it | Carrow |
| Ashby | The quad, prefect's notebook (truancy) | Chemistry | Great Hall | Long Room (prep monitor) | Carrow |
| Hollis | Car park | Games | Great Hall | Carrow | Carrow |
| Emmett, Wes, Nico | Car park (looking at the 911) | Chemistry | Great Hall | Car park | North Hall |
| Ansel, Ford, Raj | Common room (the book, cards) | Same | Great Hall | Common room | Common room |
| Paige, Sloane and the Whitcombe girls | The quad (benches), Great Hall tea | Art; Games | Great Hall | Whitcombe lawn | Whitcombe (section 6) |
| Miss Sinclair | Room 12, marking | Room 12 till 5:15 | High table | Prep, Long Room | Gone (her XK8 leaves at 9:10) |
| Mr. Thackeray (Chemistry) | Room 10 | Room 10 | High table | Masters' common room | – |
| Mr. Fennimore (Art) | The Long Room | The Long Room | High table | Masters' common room | – |
| Coach Donnelly | Athletic lobby | The gym | High table | The track (unseen) | – |
| Mr. Hargreaves | Main's corridors | Main | High table | Prep, Long Room | – |
| Mrs. Finch | Library | Library | Library (eats there) | Library till 9 | – |
| Father Benedict | Chapel | Chapel | High table | Chapel | Chapel (awake) |
| Mr. Briggs | The quad (the drainpipe) | Service yard, workshop | Kitchen Court | Workshop | **His round**, flashlight |
| Mrs. Caldwell | North Hall lobby | North Hall | High table | North Hall | **Lights-out round** |
| Pembroke | His office | His office | High table, grace | His office | His Jaguar, home |

Saturday morning: Tripp and Brooks on the grass (the trigger); Charlie, Sebastian with the radios; Gus asleep again; Ashby in the Long Room minding detention (Pierce, Kip); Briggs mowing stripes; Donnelly on the track; the Regents' four cars in the car park; Finch in the library; Whitcombe girls on their lawn with coffee. Saturday dusk: Benedict and three choristers in the chapel; Briggs in the Kitchen Court; Brooks and Hollis in the car park in dinner jackets, early; Wes, Nico and Emmett under the Mustang's bonnet; the Whitcombe girls going out to a party that is not Bianca's; Pembroke's Jaguar leaving for the Beaumonts'.

### 2.3 Rules of the place

- **No rowing.** The Athletic Building's kit store is where the lacrosse sticks and nets live; nobody mentions a river or crew.
- **Out of bounds** is shown by the HUD's eye (stealth's own), never by an invisible wall. Locked doors say why in one line ("Locked. It's a library, not a hotel.").
- **New rooms needed** (for visual-places and activities): Room 10 (Chemistry, behind a door already on the third-floor corridor; Room 12's shell with benches, a fume cupboard, a periodic table); Whitcombe House's ground floor and first floor (section 6). Nothing else. Art and prep use the Long Room as it is. Dodgeball uses the gym as it is.

---

## 3. Classes as short minigames

Bully's idea, not its games: a class is two to three minutes of one simple skill, the teacher is a character with lines, the room is full of people you know, and passing gives Eli a thing he can use for the rest of the weekend. Failing costs nothing but a line. Each class has three rounds that get harder; the medal is on the total.

**Common rules.** E at the teacher (or the empty desk) starts it; Esc leaves with no medal and no penalty. Eli sits; the camera goes to a framed desk shot (no fade, no page change; `systems/minigames/**` draws the game over the live room). Controls are keyboard and pad: A/D or arrows choose, E/Enter/pad A commits, Shift/pad B is the second action. Medals: **bronze** to pass, **silver**, **gold**. The best medal is kept (`play.class.<id>` = `bronze|silver|gold`). What a medal gives is kept from the first time it is earned. Every class line is in `writing/play/classes.json`.

**When.** Each class is in its period on Friday (1.2). It can be replayed: (a) as "extra credit" in its room outside the period on Friday (Room 12 till 5:15; Room 10 from 5:15 to 6:00; the Long Room easel 6:45 to 7:30), 20 minutes; (b) in the same places in the Saturday windows (the teachers live in); (c) from `PLAY.html`'s menu, "Classes", outside the story.

### 3.1 English · Miss Sinclair · "The Red Pen"

| | |
|---|---|
| **Where, when** | Friday prep, 7:30–9:00, the Long Room: Miss Sinclair takes Friday prep and walks the tables with a red pen. Extra credit: Room 12, 3:30–5:15, while she marks. |
| **Ties to the story** | Her essay: "Is character destiny?", a thousand words, by Monday (Tucker's line at 3:30; Eli writes it at the observatory on Sunday night). The sentences in the game are the essay he has not written: Eli's first draft, which she reads over his shoulder. |
| **Rules** | Ten sentences. Each has one word or phrase underlined in red. Round 1, **The word**: four cards slide up; pick the one that fits (right, pompous, wrong, and one that is Charlie's). Round 2, **Cut**: one word in the sentence does no work ("very", "actually", "in my opinion", "kind of"); cut it. Round 3, **The line**: pick the best of three closing sentences for the paragraph. Her pen taps while she waits: a gentle meter, not a clock; when it runs out she picks for him and says so. |
| **Controls** | A/D choose, E commit, Shift "Ask her" (once per game: she rules out one card, with a line). |
| **Scoring** | 10 sentences: 6 bronze, 8 silver, 10 gold. |
| **Reward** | **Bronze:** the essay's first sentence (flag `play.english.line`). **Silver:** **The excuse**: when a member of staff catches Eli (section 5), one extra reply is offered that halves the demerit. **Gold:** the first paragraph (`play.english.para`): at the observatory's essay step the typing goes faster ("He has the first paragraph.") and Sinclair's staff reputation goes up a step (section 7). |
| **In the room** | Miss Sinclair; Tucker (in love with her, at the front); Elliot Marsh; Owen (punctuation); Charlie at the next table, writing a note to "the friend" (section 6); Ashby, prep monitor, writing down who talks. |

### 3.2 Chemistry · Mr. Thackeray · "The Titration"

| | |
|---|---|
| **Where, when** | Period 7, 3:45–4:30, Room 10 on Main's third floor *(build)*. Extra credit 5:15–6:00, "make-up work". |
| **The teacher** | **Mr. Thackeray**, Chemistry, new to the roster: twenty-two years at Redwood, eyebrows that have grown back twice, a calm man who speaks of every compound as if it had disappointed him personally. |
| **Rules** | Round 1, **Titrate**: hold E to run the burette, tap for single drops; stop when the flask turns the palest pink. One drop past is magenta and a line. Three flasks. Round 2, **Flame test**: a wire loop goes into the flame; name the salt by its colour (copper green, sodium orange, lithium crimson, potassium lilac), four flames, faster each time. Round 3, **Don't**: Theo, at the next bench, suggests something. Three times: refuse (Shift) or go along (E). Going along makes a harmless foam that crawls off the bench (slapstick, a line from Thackeray) and costs points, but on the third time Theo slips Eli a film canister. |
| **Controls** | Hold/tap E; A/D to pick; Shift to refuse. |
| **Scoring** | Points per flask, per flame, per refusal: bronze, silver, gold. |
| **Reward** | **Bronze:** nothing but a line. **Silver:** the **stink bomb** recipe: two stink bombs in film canisters (prank kit, section 5); more can be made at the bench in Room 10 when it is open, one per visit. **Gold:** also **itching powder** (one), and Mr. Thackeray lets Eli keep the key to the prep room on Saturday ("Return it. Not to me. Put it back."), which opens the prep-room cupboard (a theft spot, section 5). **Going along all three times** gives Theo's canister whatever the score: one stink bomb. |
| **In the room** | Mr. Thackeray; Theo (lab partner); Emmett, Wes, Nico; Ashby (front bench, goggles on before anyone asked); two Whitcombe girls, Paige and Hattie, who did the reading. |

### 3.3 Art · Mr. Fennimore · "Still Life"

| | |
|---|---|
| **Where, when** | Period 8, 4:30–5:15, the Long Room: easels under the oriel ("The art studio's roof is being looked at. It has been looked at since March."). Extra credit 6:45–7:30 at the easel left up. |
| **The teacher** | **Mr. Fennimore**, Art, new to the roster: sold a painting in 1979 and has described it since. Speaks to the room as if it were a gallery opening that had not gone well. |
| **Rules** | Draw over a faint guide with the stick or mouse; the line must stay inside a soft band. Round 1, **The pomegranate** (the guide is clear). Round 2, **The founder**, the bronze bust from the forecourt, brought in on a trolley by Briggs (the guide fades as you draw). Round 3, **Fitz**, who has volunteered to sit, in profile (the guide is gone after a second; draw from memory; Fitz moves when anybody laughs). |
| **Controls** | Left stick or mouse draws, hold E to put the pencil down, Shift to rub out (once a round). |
| **Scoring** | Accuracy over the three. |
| **Reward** | **Bronze:** the drawing (pinned up on the Long Room's screen on Saturday, with a line from whoever stands in front of it). **Silver:** **The steady hand**: Eli can forge one signature: a hall pass signed by Mrs. Caldwell, which gets him past one member of staff once without a demerit (section 5), or the honours board prank (5.2). **Gold:** also a second forgery, and Fitz's portrait, which Fitz wants and will pay for ($40, section 8: "It's flattering." "It's accurate." "That's what I said."). |
| **In the room** | Mr. Fennimore; Fitz (the model); Julian; Charlie (gives the pomegranate a face; Fennimore: "Fruit doesn't smile, Mr. Whitmore." Charlie: "This one's happy."); Sloane and Paige from Whitcombe; Max (thinks he is in a French film); Bram filming it. |

### 3.4 Games (optional) · Coach Donnelly · "Dodgeball"

| | |
|---|---|
| **Where, when** | 5:15–6:00, the gym in the Athletic Building, the sprung maple court. North Hall against Carrow, six a side. |
| **Rules** | Two and a half minutes. Pick up, throw (aim with the stick, E throws), catch (Shift at the right moment) or dodge. Out when hit below the shoulders. Brooks throws hard and is out of breath by the second round. Tripp does not play: he referees, "for fairness", and is not fair. A head-height hit is a foul (the thrower is out) and the hit boy falls over theatrically. No blood, no injury: being hit is a pratfall and a walk to the bench. |
| **Scoring** | Win the match (bronze), win with Eli in (silver), win with Eli catching Brooks's throw (gold). |
| **Reward** | **Bronze:** the crew's reputation (section 7). **Silver:** Donnelly likes a boy who runs: **second wind**: Eli runs further before he slows, on foot, all weekend (chases, section 5). **Gold:** Donnelly's whistle, which can be blown once to send a prefect off to look the wrong way. |
| **In the room** | Coach Donnelly; North Hall: Eli, Charlie, Dash, Callum, Wes, Adrian. Carrow: Brooks, Hollis, Fitz (in his own kit), Ashby, two others. Tripp on the ref's chair. Whitcombe girls on the balcony, not watching. |

---

## 4. Errands and side jobs

The rule of `docs/CAMPUS-ACTIVITIES.md` holds: somebody wants something, it takes one to three minutes, and it comes back later as a joke, a favour, a price or a text. No collecting for strangers, no counters. Friday night's four favours (`systems/favours.js`: the notebook, the napkin, the jacket, the water) stay as they are; these are new. Words: `writing/play/errands.json` (the ask, yes, no, the hand-over, the payoff), ids `play-err-<id>-…`. State: flag `err.<id>` = `taken | declined | done | paid`, the same shape as `fav.<id>`, shown in the phone's Favours list.

| # | Errand | Giver | When, where | The job | Reward | Payoff |
|---|---|---|---|---|---|---|
| 1 | **Adrian's pizza** | Adrian (North 303) | Fri 9:30–10:30, Lodge Gate → North Hall | The delivery is at the Lodge Gate after curfew; Briggs is between it and the porch. Carry it back across the car park and the quad: no running (it slides), crouch in the beam's shadow. Dropped, Briggs sits on the bench and eats a slice (a distraction you can use) | $15 and a slice | Adrian is backup in one fight (section 5: he stands behind Eli and the other boy reconsiders). Saturday: "I owe you. I'm big. Use it." |
| 2 | **The phone in the library** | Mrs. Finch | Fri 3:30–9:00, the library | Somebody has hidden a flip phone on the gallery with a polyphonic ring (Jasper's, a prank of Rhys's on Teddy). It rings every forty seconds. Find it by ear before Finch does, and turn it off | Staff reputation; the library stays open to Eli after nine (a hiding place) | Saturday: Finch, to Ashby, about Eli: "He was quiet." Ashby writes it down |
| 3 | **Darius's shirts** | Darius (209) | Fri 3:30–5:00, the laundry (service yard) | The laundry has given Darius's six shirts to Brooks, because both name tapes were swapped (by whom: section 5). Get them back from Carrow's lobby rail before Brooks wears one | Darius does "looks" for half price all weekend (section 8) | Black Tie: Darius: "You got my shirts back. I'll do your studs properly." |
| 4 | **Channel 13** | Charlie | Sat 9:50–10:40, the clock room | Charlie's radios don't reach the bay road. Carry one up the tower and wedge it in the west dial's VII pane, "for height" | The radio talk in the Regents race is clearer (Charlie's lines on the road come through) | On the road: CHARLIE "Is this on?" THEO "It's on the clock, Charlie." |
| 5 | **The candles** | Father Benedict | Sat 5:20–6:25, the chapel | Evensong practice; the altar candles relight themselves (Theo's trick candles). Put them out and swap them from the vestry box without the choristers seeing | **Sanctuary**: a prefect or Briggs will not follow Eli into the chapel for the rest of the weekend | Sunday morning: BENEDICT "The candles behaved." |
| 6 | **The valet run** | Marco, Altair's doorman | Fri 11:24–11:57 PM, Marlowe Street | The valet has gone for cigarettes. A guest's black Bentley Continental GT must go round the block to the garage under Altair before she comes out. Three hundred metres, no scratch, no burnout | $20 (the guest thinks he works there) and the Altair set's reputation | Saturday at Leo's, outside Altair, the same guest: "That's the boy who parks." |
| 7 | **The last record** | The DJ at Siberia | Fri 1:00–2:00 AM, Siberia | His record bag is in the bike bay. The record playing has about ninety seconds left. Get the bag through the crowd and up to the platform. Miss it and the room goes quiet and turns to look at Eli; the DJ plays the other side. No fail | The Siberia riders' reputation; free water all night | 3:15 AM, leaving: the DJ plays something with a tape deck in it (a nod, no words) |
| 8 | **Naomi's jobs** | Naomi | Sun 12:00–2:30 PM, her garage | Three short jobs between her own: bleed the CBR's front brake (hold, release, in time with her count); find the Porsche's rattle (drive one lap of the yard and stop where it is loudest: it's a cassette in the door pocket); fetch the 10 mm socket nobody can find (it is in Odell's pocket) | Shop credit toward her tuning (section 8), $25 a job | NAOMI "You're useful. Don't let it get round." |
| 9 | **The lighthouse** | Coralie | Sat 1:45–2:50 PM, after the Cancer race, the lighthouse on its point (the race's loop road, open after the race) | Her mother wants this year's card photo "from the top, with the house in it". Drive out, climb the keeper's iron stair to the gallery, and take it with the phone's camera (section 10), the house in frame | Coralie feeds him (a sandwich from the cooler) and the twelve's reputation; a photo spot | Sunday at Elysium: CORALIE "My mother framed your picture. She thinks it's mine." |
| 10 | **The last Cabernet** | Grant | Sat 3:00–4:00 PM, Sterling Vineyard, the row by the barn | Pick one crate before the race: only the ripe bunches (dark, dusty), not the sour ones. Grant does a row in the time Eli does a crate | A bottle of the Sterling 2003, a gift (section 8). Drivers never drink it: it is for giving | At the Beaumonts': MR. BEAUMONT "Sterling '03. Grant's father won't sell me any." |

**Placing them.** Errands 1–3 and 5 are in the school windows (section 1). 4 is Saturday morning. 6, 7 sit inside the Friday steps `altair` and `siberia`; 8 inside `garage`; 9 inside `cancer-after`; 10 inside `vineyard`. None of them changes those steps' ends or times. The guest's car in 6 is a car already in `cars/`; if there is no Continental GT, it is the nearest black saloon there, and the words say "her car".

---

## 5. Fighting, pranks and stealing

Schoolyard and slapstick, Bully-style: shoves, a headlock, a punch, a wedgie, a boy pushed into a hedge. No weapons, no blood, no injury. A knockout is a pratfall; the loser gets up embarrassed and straightens his tie. All of it is at school (and once at Ellery Cove); the clubs, the twelve, girls and staff are never fought. Engines: `systems/fight13.js`, `prank13.js`, `steal13.js`, `rep13.js` (mischief). Words: `writing/play/mischief.json` and the barks.

### 5.1 Fighting

**Who, and when.**

| Who | Will fight | When | Notes |
|---|---|---|---|
| **Brooks** | Yes, gladly | Any school window; Sunday at Ellery Cove (a shoving match on the harbor wall) | Strong, slow, out of breath fast. Laughs a second late even when losing |
| **Hollis** | Yes, after naming his father | Any school window | Gives up when his jacket is touched |
| **Fitz** | Only if his hair is mentioned | Any school window | Fights with his face turned away from the punch |
| **Ashby** | Never: he runs, and tells | – | Catch him (a chase), and he hands over his notebook (5.3) |
| **Tripp** | Never. "No, good." Then Brooks steps in | – | Tripp can be the target of pranks and thefts, never a fight |
| **North Hall boys** (Wes, Nico, Charlie, Miles) | Play-fights only, if Eli shoves first | Any | No demerit, no reputation; a headlock and a laugh |

Regents start it by taunting (barks, `play-taunt`) when Eli walks by them in the open; the player answers by squaring up or walks on (no cost). In periods 7 and 8, anyone on the quad is truant: Ashby takes names (one demerit if caught; a prefect chase, like Briggs's).

**Rules.** Square up (hold the lock button, suggested Q / pad LT) and the other boy squares up too. Punch (F / pad X), shove (R / pad B: pushes him back a step, into a hedge if there is one), grab (G / pad Y: a headlock; tap to give him a noogie). Each boy has **composure** (a bar, not health). Hits knock it down; at zero he is beaten: a pratfall, and while he sits there one **humiliation** is offered (E): the wedgie, into the hedge (or the pond, where there is one), or the noogie. Nothing that undresses anybody. Blocking: hold the lock and back off. A fight lasts thirty seconds or less. Two on one only if Eli has backup (Adrian, errand 1; Charlie, if the crew's reputation is high).

**After a fight.**

| Seen by | What happens | Cost |
|---|---|---|
| Nobody | Barks from whoever saw from a window | Reputation only (section 7) |
| Ashby (a prefect) | He writes it down: "Ophiuchus. Fisticuffs." | One demerit |
| Mrs. Caldwell, Mr. Hargreaves | One line, a demerit, and they walk on | One demerit |
| Coach Donnelly | "Laps." Eli runs a lap of the quad while he watches (twenty seconds, played) | No demerit |
| Pembroke | Not seen; told. He mentions it on Sunday morning (one optional line) | – |

**Demerits** (`play.demerits`): only staff and prefects give them. One demerit: a line. Three by the end of Friday: Saturday's window begins in **Saturday detention** in the Long Room, Ashby minding it, and the first activity is getting out (a stealth exit past Ashby: the window, the back stair, or the excuse from English). Nothing else in the story changes. The silver English reward (the excuse) halves one demerit; Art's forged hall pass cancels one. Ashby's stolen notebook (5.3) removes them all.

### 5.2 Prank kits

Each kit is a thing Eli carries (the phone's "Pockets" screen, section 10), used with E at its spot. A prank takes ten minutes of clock. Seen by staff while placing it: one demerit and the kit is taken. Every prank has reactions (barks `play-prank`, `play-theft`) and one payoff.

| # | Kit (2006) | Where you get it | Target, spot | What happens | Payoff |
|---|---|---|---|---|---|
| 1 | **One careful owner** | Theo, the green door, Friday 3:45 (he has made the card) | Tripp's M6, the car park, under the wiper | Crouch along the row; don't lean on the car (the alarm, Briggs) | Already written and waiting: flag `tripp.calls` plays Tripp's phone at the Regents race, at Bianca's dinner, and the man with cash on Sunday |
| 2 | **Stink bomb** | Chemistry silver, the Room 10 bench, Theo | Carrow's common room vent; the high table before dinner; Saturday detention | The room empties, slowly and with dignity. A distraction: everyone in it leaves for a minute | Carrow sleeps with the windows open; Briggs: "Who's dead in Carrow." |
| 3 | **Itching powder** | Chemistry gold, or rose hips from Briggs's roses by the porch (the old way) | Brooks's kit before Games; Fitz's blazer on the Carrow lobby rail | The next time we see him, he scratches through it | Saturday, the Regents' grid: Brooks scratching. TRIPP "Stop that." BROOKS "Stop that." |
| 4 | **Whoopee cushion** | Rhys sells them from a catalogue ($3), or Teddy's trunk | Pembroke's chair at grace (Friday dinner); Miss Sinclair's chair in prep | Pembroke: a pause, grace finished, no comment. Sinclair: "Thank you, Mr. Ophiuchus." She knows it was him without looking | Pembroke on Sunday: "There was an incident at grace." |
| 5 | **The car alarm** | Nothing: a lean, a kick of a tire | Any Regent's car; Fitz's Aston is loudest | Briggs and the car's owner come to look: the car park empties of everyone else (a distraction) | Barks from the windows |
| 6 | **Swapped name tapes** | The laundry, service yard, Friday till 5 (a sewing kit on the table) | Tripp's shirts and Charlie's | Saturday morning Charlie wears a shirt far too good for him; Tripp's collar says C. WHITMORE | DARIUS (to Charlie) "That collar is better than you." TRIPP "It's comfortable." BROOKS "Comfortable." |
| 7 | **The honours board** | Gold paint from Briggs's workshop and Art silver (a steady hand) | The benefactors' board in the Athletic Building's lobby | "THE KINGSLEY FAMILY, 1998" gets "(CHECK CLEARED 2001)" in matching gilt | Sunday, damage control: PEMBROKE "Somebody has been at the benefactors." Saturday: Tripp stands in front of it and says nothing |
| 8 | **Fitz's Aston** | A pad of sticky notes from the School Office hatch | Fitz's V8 Vantage, next to Sebastian's DB7 | Forty yellow notes all over it: ASK ME ABOUT MY CAR | Everybody does, all weekend (barks). Vera's own line on Saturday about asking Fitz about his car lands harder; it is not changed |
| 9 | **Briggs's barrow** | Briggs's barrow on the south-west lawn, full of raked needles | Wheel it into Carrow's lobby | Briggs finds it and blames Carrow | For the rest of the weekend his rounds lean to Carrow's side of the quad: the north side and North Hall's doors are easier (a stealth payoff). BRIGGS "Carrow." |

### 5.3 Stealing

From rich boys and the school, small, comic, and returned if he is caught. Stealing takes five minutes of clock. Seen: a chase (a prefect or the owner); caught: the thing goes back, the owner's line, a demerit if it was staff. Stolen things sit on the phone's Pockets screen and, once home, on the shelf in Room 207 (Bully's trophies: Charlie comments on each).

| Thing | From | Where, when | Use |
|---|---|---|---|
| **Ashby's notebook** | Ashby | Long Room (prep monitor's desk), Friday 7:30–9:00; or catch him in a chase | Read it (a page of lines: "Fitz: hair."). Removes every demerit. Ashby's barks: "Has anybody seen a book? Small. Everything's in it." |
| **The prefect's keys** | Ashby's key ring, on his desk beside the notebook | Same | Open Carrow's upstairs, the Long Room at night, the Athletic Building after hours. Useful for the Whitcombe sneak's back way (section 6) |
| **Tripp's cufflinks** | Tripp's dish in Carrow's lobby, by the mirror | Friday, any time Tripp is out (6:00–6:45 at dinner) | Sell (Raj, $60) or give back. Given back: TRIPP "Those were my grandfather's." ELI "He had good taste." (the grandfathers thread; approved 24 Dec) |
| **The Regents Cup** | The trophy case, the Athletic Building's lobby (the case's lock is a paperclip's work) | Friday afternoon or Saturday | Display it in North Hall's common room (the crew's reputation, big). Ashby finds it by Saturday dusk and it goes back |
| **Pembroke's leaper** | The silver cat off his Jaguar's bonnet, parked on the forecourt by the founder during dinner | Friday 6:00–6:45 | Sell to Emmett ($80: "Late sixties. He's had it re-chromed."), or put it on Briggs's barrow. Sunday: PEMBROKE "And my cat." |
| **Locker money** | The changing room's twenty named lockers (Brooks, Fitz, Hollis open; the rest locked) | During Games or any time the building is open | $5–$30, a protein bar, a cologne that costs more than the locker. FITZ "Somebody's been in my locker. It smells of me." |
| **The prep-room cupboard** | Mr. Thackeray's prep room (Chemistry gold gives its key) | Saturday windows | More stink bombs and itching powder |
| **Dessert** | The Great Hall's servery, Friday dinner | 6:00–6:45 | A gift (section 8): Mrs. Caldwell takes treacle tart as other people take bribes |

**Never stolen:** anything of Vera's, the twelve's, Sinclair's, the girls', or anything at the clubs. A fence: Raj buys at a third of what a thing is worth "and writes it down"; Ford swaps it for something he doesn't own.

---

## 6. The girls' house sneak: Whitcombe House

Curfew-breaking comedy and stealth, like Bully's girls' dorm. **Nothing sexual, no peeping, nobody undressed, no girl's room ever entered**: the doors on the corridor stay shut, and Eli's business is with the corridor, the stairs and one door's gap.

### 6.1 Which house

**Whitcombe House**, across the west lawn from North Hall (`docs/CAMPUS.md`: x -76.5..-60.5, y -12..14, two storeys and attics, porch door at (-60.5, 1) facing North Hall's west side, 26 m off; seen from the common room and Room 207's window; sage banner in the chapel). It is the school's only girls' house, so it is **Vera's house** (`writing/STORY-READ.md`: "senior at Redwood, girls' house"; `CAMPAIGN.md` §3: "Girls' dormitory · Restricted exploration"). Its inside is not built yet: it is the one big new room this spec asks for (6.4).

### 6.2 Why: Charlie's note

**Friday, 9:30 PM, house time.** In prep Charlie has written a note (3.1). He finds Eli in the common room.

> CHARLIE: I wrote her friend a note.
> ELI: Whose friend?
> CHARLIE: Vera's. Whichever one. Vera'll know.
> ELI: Give it to Vera, then.
> CHARLIE: You give it to Vera. You've got an in.
> ELI: I've got her number.
> CHARLIE: That's an in, bro.

The note goes under Vera's door, first floor, the end of the corridor. Vera is not there: her room is dark and her helmet is not on its hook (nobody says why; at 10:38 she texts, as written). It is Charlie's "Ask if she has a friend" thread, run on paper, and Vera answers it in her own voice on Saturday morning (6.6). **Decided (24 Dec):** the user chose Charlie's note.

It is optional: Eli can say no ("I'm not going in there." / CHARLIE "Fine. I'll go." / he doesn't).

### 6.3 Who

| Who | What | How they behave |
|---|---|---|
| **Miss Rook** | Whitcombe's housemistress; Geography. New to the roster: dry, owlish, hears a floorboard from two floors away, plays bridge badly and blames her partners | At 9:30 she goes across the lawn to North Hall to play bridge with Mrs. Caldwell. **She comes back early**, once Eli is inside ("Mrs. Caldwell cheats."). Then she sits in her study by the hall, door ajar, and walks the corridor once every ninety seconds |
| **Bursar** | Miss Rook's dachshund, named after the school's bursar ("the resemblance") | Sleeps on the half landing. Barks at running, and at anyone crouching near his face. A slice of treacle tart (5.3) makes him a friend for the night |
| **Sloane** | Head of house, a prefect, a clipboard | At the hall desk signing girls in until 10. Ashby writes everything down; Sloane remembers it |
| **Hattie** | The other prefect | Does a lap of the upstairs corridor with the lights-out bell at 9:50 |
| **Paige, Clem, Margot** | Girls in the corridor and the common room (18, seniors) | Not scandalised: unimpressed. A DVD of a costume drama in the common room; they notice nothing that is not on the screen |

### 6.4 The house and the route

**Inside (new, mischief's content files with visual-places):**
- **Ground floor:** the porch and the hall (the desk, the house phone, the pigeonholes, a coat stand of waxed jackets); Miss Rook's study off the hall (door ajar, a lamp, the radio on low, a bridge score pad); the common room in the lawn-side bay (sofas, the television, a piano under a cover); the boot room at the back (riding boots, hockey sticks, a laundry trolley) and the back stair.
- **First floor:** one corridor, rooms 1 to 12 with name cards on their doors (V. MORETTI on 12, at the end, beside the fire-escape window); a linen cupboard; Sloane's room at the stair head, door open; the ironing alcove; long curtains at both windows.

**Three ways in, one way out (the hard part is leaving: Rook is back).**

| Way | How | What it costs |
|---|---|---|
| **The front door** | Get Sloane away from the desk: ring Whitcombe's hall phone from North Hall's house phone in the lobby (2006: a landline and a number on the board), or ask Charlie to ring as "Paige's father". She answers in the study for forty seconds | Short. The hall is the brightest place in the house |
| **The fire escape** | The iron stair on the north gable, up to the corridor's end window, which opens a hand's width ("for Miss Rook's cigarettes") | Comes out by Vera's door, at the far end from Sloane's. The stair rings if he runs |
| **The back door** | The boot room door, locked. Ashby's stolen keys open it (5.3) | Quiet and dark, but Bursar is on the half landing of the back stair |

The way out is any of them, with Miss Rook in the study and her corridor walks to time.

**Hiding spots:** the linen cupboard; behind the long curtains at either end of the corridor; the laundry trolley in the boot room (under Friday's sheets); among the waxed jackets on the coat stand; behind the piano's cover in the common room (the girls are watching the film). Crouch-walking past the common room door is safe while the film is loud; it goes quiet twice.

### 6.5 Caught

Nobody screams and nothing goes black. Each catch is a line or three, then the consequence.

| Caught by | What happens |
|---|---|
| **A girl** (Paige, Clem or Margot) | She holds out her hand for the note, reads it aloud to the corridor, corrects the spelling, and gives it back. Then she lets him go ("Back stair. Rook's in.") unless he ran into her, in which case she calls Sloane |
| **Sloane** | Walks him to the front door and writes it down: "Ophiuchus. North Hall. 9:52. Holding a note." One demerit. The note is confiscated, and she delivers it herself (6.6) |
| **Miss Rook** | "Mr. Ophiuchus. North Hall is that way." She telephones across the lawn; he walks back to find Mrs. Caldwell at North Hall's door with her arms folded. One demerit, the clock to 10:00 |
| **Bursar** | Barks; Rook comes out of her study. Treat as Rook unless he gets into a hiding spot in five seconds |

The window goes on either way (lights out at ten, last call at 10:30).

### 6.6 What it changes

| Outcome | Saturday 9:50 (the window), Charlie's pigeonhole in the tower stair hall |
|---|---|
| **Delivered** | The note is back. Under Charlie's words, in lower case, two words: `which friend`. CHARLIE "She wrote back." ELI "She wants to know which friend." CHARLIE "That's a yes, bro." THEO "It's a no with handwriting." |
| **Confiscated by Sloane** | The note is back, corrected in red, with a grade. CHARLIE "C-plus." ELI "From who?" CHARLIE "Doesn't matter. It's a pass." |
| **Not done** | Nothing |

Flags: `sneak.whitcombe` = `in | delivered | caught-girl | caught-sloane | caught-rook`; `whitcombe.way` = `front | fire | back`. No reputation changes: it is between Eli, Charlie and a note.

---

## 7. Reputation

Six groups, each with a number from -2 to +3 (`rep.<group>`, kept by `systems/rep13.js`). Reputation never changes the story: it changes how people greet Eli, what things cost, which doors open, and which extra races are offered. It is shown on the phone's Records screen as one word per group (the tier names below), never as a number.

| Tier | -2 | -1 | 0 | +1 | +2 | +3 |
|---|---|---|---|---|---|---|
| **The crew** (Charlie, Julian, Sebastian, Darius, Theo, North Hall) | "That guy" | "Theo's roommate" | "The new one" | "Ours" | "One of us" | "The one with the 911" |
| **Carrow** (the Regents) | "A problem" | "Elliot" | "Elliot" | "Elliot, actually" | "Ophiuchus" | "Eli" (said once, by Tripp, by mistake) |
| **The staff** | "Known to us" | "Mr. Ophiuchus" | "The new boy" | "Mr. Ophiuchus" (warmer) | "Promising" | "A credit to the house" |
| **The scholarship kids** (Neil, Annie, Simon: library desk, servery, the Lodge) | "One of them" | "Another one" | "New" | "All right" | "Decent" | "Not like them" |
| **The Siberia riders** (Gemma's crowd, Marcus, the door) | "Car guy" | "Aria's" | "Who?" | "Gemma's friend" | "Rides" | "Family" |
| **The Altair set** (the twelve's world, Altair's door, the valets, the parents at Bianca's) | "Whose is he?" | "The tape deck" | "Vera's" | "Aria's" | "Fun" | "One of ours" |

Carrow's tiers are the joke: they never stop calling him Elliot until the very top, and the top is an accident. "Vera's" at Altair is what the set calls him at the start, whatever Vera thinks.

### 7.1 What moves it

| Group | Up | Down |
|---|---|---|
| **The crew** | Errands for them (Darius's shirts, Channel 13, Charlie's note); winning a fight with a Regent; pranks on Carrow; the Regents Cup in the common room; dodgeball won; winning the Regents race and the Rivalry (story results count) | Being seen helping Carrow; getting the crew a demerit (Charlie caught covering) |
| **Carrow** | Losing to them gracefully (a reply choice); returning Tripp's cufflinks; Fitz's portrait | Every prank on them; fights; beating them in the story races and rematches (they go down and *like* him more at the very top) |
| **The staff** | Classes (silver and gold); the phone in the library; the candles; no demerits by Saturday | Demerits; being seen at a prank or a theft; Pembroke's cat; a loud exhaust (Pembroke hates modified exhausts, section 8) |
| **The scholarship kids** | Treating them like people: carrying a tray, a straight answer, not tipping them as if they were staff | Tipping them as if they were staff; the Regents Cup (Neil polishes it); Carrow's way of talking |
| **The Siberia riders** | Friday's Siberia favours (the jacket, the water); the last record; Gemini won or close; riding a bike well (Aquarius, Scorpio) | Being rude at the door; scratching Marcus's bike |
| **The Altair set** | The valet run; arriving in style (section 11); story races won; the lighthouse photo; the Cabernet; Black Tie done properly (Darius's looks) | Arriving with damage; parking badly at a curb they're watching; the wrong clothes |

### 7.2 What it changes

| Group | Greetings | Prices | Doors | Races |
|---|---|---|---|---|
| **The crew** | Barks by tier (`play-greet-crew`, `min`/`max`) | Darius's looks half price at +2 | Charlie covers at the 3:30 room check at +2 (one more line of cover, as Toby's favour does) | Wes and Nico offer a car-park drag race (section 9) at +1 |
| **Carrow** | "Elliot" until +3 | Raj gives more for Regent things at -2 ("Revenge pricing.") | Carrow's lobby is unlocked to him at +2 (Ashby holds the door) | The Book's Regents rematches open after the story race either way; at -2 Brooks challenges him to a fight on sight |
| **The staff** | Caldwell's and Hargreaves's lines warm a little | – | The library after nine (+1); Thackeray's prep room (+2, as Chemistry gold) | – |
| **The scholarship kids** | Neil and Annie talk to him at +1 | Annie slips him dessert free at +2 | Simon, the Lodge's night porter's nephew, leaves the Lodge Gate's wicket unlatched at +2 (an easier way in at 3:30) | Simon's porter's car chase (section 9) at +1 |
| **The Siberia riders** | The door at Siberia nods him through at +2 (on Saturday's and Sunday's rematches) | Water is free at +1 ("It's imported." "It's on Yuri.") | The bike door at +1 | Gemma's riders' cash sprints at +1 |
| **The Altair set** | Barks at Altair and at Bianca's by tier | The valet doesn't charge at +2 | Altair's door skips the line at +1 | Night touge invitations at +2 |

---

## 8. Money

Everybody is rich; the joke is what they think things cost. Eli has less to spend than any of them and a better car. Engine: `systems/money13.js` and `garage13.js` (economy). Kept as `money.cash` (dollars, whole) and `money.log` (the last twenty moves, for the Records screen).

**Eli starts Friday with $340 in cash** (economy's `money13.js` START; it was $180 here, raised so the cheapest of Naomi's parts is in reach by Sunday) and a gas card in his father's name that works at Summit Gas and nowhere else ("It's for gas." "What else would it be for?"). The gas card pays for fuel; nothing else.

### 8.1 Where it comes from

| Source | How much | Notes |
|---|---|---|
| **Bets** (`systems/bets.js`, Friday's four races; new bets on rematches) | The stake back doubled, $20–$100 | Already in `bets.net`; money13 adds it to cash |
| **Errands** (section 4) | $15–$25 | Adrian, the valet guest, Naomi's jobs |
| **Jobs** | Naomi $25 a job; the valet $20 | Naomi's pay can be taken as shop credit worth 1.5 times as much |
| **Race purses** | Only where people race for money: the riders' cash sprints ($100 in, the pot to the winner), Wes and Nico's drag ($50 a side), touge invitations ($200 a side, "for the gas") | The twelve never race for money in the story; it would be vulgar. Their rematches pay a side bet only if one is offered |
| **Rematches** | The Book: a first gold pays the rival's side bet once ($50–$500, by rival) | Section 9 |
| **Stealing** | Raj pays a third of a thing's worth: the cufflinks $60, the leaper $80 (Emmett, more), locker cash as found | Section 5.3 |
| **Selling** | Fitz's portrait $40 (Art gold) | |

### 8.2 Where it goes

| Sink | Prices (October 2006) | The snob's view |
|---|---|---|
| **Naomi's tuning** (Sunday, her garage; then from the phone's Garage screen, applied at the next race) | Brake pads and fluid $340 · a short shifter $280 · tires, a set, $920 · coilovers $1,650 · a limited-slip differential $1,900 · a chip for the Motronic $450 · a lightweight flywheel $780 · **a sport exhaust $1,400** (loud: staff reputation -1 for the weekend; Pembroke hates modified exhausts) | Hollis: "My father's driver spends that on wax." |
| **Looks and Eli's clothes** (Darius, Room 209; half price after his shirts errand). Story outfits (the tux, the beach) stay as they are; looks change what he wears in free time | A haircut from the barber in town who "does Darius" $45 · a navy cashmere V-neck $260 · loafers $340 · a better belt $120 · a watch on loan from Darius, free, "returned by Monday or you're dead" | Darius: "That's not expensive. That's correct." |
| **Gifts** (bought or found) | Flowers from the Cove's shop $25 · a box of chocolates at Summit Gas $8 · treacle tart (stolen) · the Sterling '03 (picked) | Caldwell takes treacle tart. Pembroke takes nothing in public. Bianca is given a tape by the story; nothing here touches it |
| **Bribes** | Briggs: $20 looks the other way once (and takes it as a tip); the Lodge porter $10; Altair's door $20 skips the line; Siberia's door: no ("Full.") | Ashby can't be bribed with money: only with Tripp's attention |
| **Small things** | Water at Siberia $9 ("It's imported.") · a slice of pizza $3 · a burned CD, free · a CD from the record shop $17.99 · gas, premium, $3.09 a gallon on the gas card · a whoopee cushion $3 | Raj: "Nine dollars is cheap for water. I've paid twenty." |

**Economy's shop wins.** `systems/garage13.js` already lists the parts (tires, brakes, ratios, springs, wheels, paint, plates) with prices in the same 2006 range and notes in the voice; keep its list and prices, and read the table above as the price level and the snobs' view, not a second list. Say "tires" on screen (American).

**Garage tuning** changes the car in the races (racing's tuning API): brakes (stopping), shifter (shift time), tires (grip), coilovers (body roll), differential (traction out of corners), chip (power, a little), flywheel (revs). It never makes a story race unwinnable or trivial: the AI's pace in story races is set without reference to Eli's tune (racing decides the scaling).

---

## 9. Racing for its own sake

All of this is played from the race menu (`PLAY.html`: "The Book", "Time trials", "Events") and listed on the phone's The Book screen. None of it is inside the story's clock: the story races stay where they are, once each, won or lost. Each event uses its road's own time of day and weather as the story drove it, on roads that already exist. Engines: racing (modes in racekit), economy (menu, phone screens).

### 9.1 The Book: rematches

The Book is Ansel's: he runs a book on anything, and from Saturday morning his little black notebook has a page for everybody Eli has raced, with odds. He is scrupulously fair, which is worse. A page fills in when Eli races that rival in the story, won or lost. From then on the page offers a rematch: the same road, the same rival, the same start, three difficulties (as raced, harder, "properly").

| Page | Unlocked by | Road | Side bet (first gold, once) |
|---|---|---|---|
| Vera | Keep Up (Fri) | The pass to the city | – (Vera doesn't bet; she texts: `again`) |
| Aria | Aries (Fri) | The waterfront to the Long Pier | $100 |
| Gemma | Gemini (Fri) | Once round the docks | $100, on bikes or cars |
| Theo | Going Home (Fri) | Siberia to the Lodge Gate | $20 and Theo's lunch |
| Tripp | The Regents (Sat) | The bay road to Ellery Cove | $200 ("It's nothing." BROOKS "Nothing.") |
| Coralie | Cancer (Sat) | The lighthouse loop | $50 and a sandwich |
| Grant | Taurus (Sat) | Once round the vines | A case of the '03 (not money: a gift) |
| Alexander | Sagittarius (Sat) | Highway 1 to the Front Gates | $300 (he forgets he has bet) |
| Bianca | Libra (Sat) | Beaumont Street to Orpheus | $250, or $500, she can't decide |
| Scarlett | Scorpio (Sat) | Orpheus to City Hall, on the F4 | – (she asks what he'd have bet) |
| Leonardo | Leo (Sat) | Over the bridge and back to Altair | $500 ("Beautiful! I'm furious!") |
| Vera, again | Virgo (Sat) | Altair to the Lodge Gate | – |
| Naomi | Aquarius (Sun) | The mountain, her number to beat | Shop credit $200 |
| Tripp, Brooks, Fitz | The Rivalry (Sun) | The bay road to the Front Gates, three on three | $300 |
| Conrad | Capricorn (Sun) | Thirty-one corners | – ("Tomorrow.") |
| Marina | The Long Way Home (Sun) | The whole way home | – (unlocked after the credits) |

**The ladder and the thirteenth page.** Each of the twelve's pages (Aria, Grant, Gemma, Coralie, Leonardo, Vera, Bianca, Scarlett, Alexander, Conrad, Naomi, Marina) gets a small gold mark in the corner when the hardest rematch is won (the marks' own drawing, `systems/marks13.js`; on screen only ever "a mark"). Before the end of the weekend the Book has a thirteenth page with nothing on it. It stays blank whatever the player does until the story is finished. **After the credits**, with all twelve marks, the thirteenth page fills in: no name, the Long Way Home at dawn, and the rival is Eli's own best run (a ghost of the 911). Winning it brings one text from the UNKNOWN NUMBER (`play-book-thirteen`, lower case, one comma, one period, as that number writes). Nothing before the credits names, numbers or hints at a thirteenth person: the reveal at Elysium must land on its own.

### 9.2 Time trials

Every story road, alone, against the clock. **Bronze** is the rival's own story time on that road, **silver** about 3% under, **gold** about 6% under (racing tunes them so gold is hard and fair). A ghost of the best run. Medals on the Records screen; a first gold pays nothing, but all golds on one night (Friday's five, Saturday's, Sunday's) each put a line in Ansel's texts ("I've shortened your odds. Don't thank me.").

### 9.3 New events (roads that exist)

| Event | Road | Format | Opponents | Unlocked by |
|---|---|---|---|---|
| **Night touge** | Blackwood Pass (Keep Up's road, the Lodge Gate to the tunnels), and Conrad's thirty-one corners | Two runs, lead and chase. Run one the rival leads and Eli must stay within the gap meter to the bottom; run two Eli leads and must not be passed or caught inside a car's length. Best of two; a third run if it's a draw | Aria (F355), Alexander (Ford GT), Conrad (SLR), Hollis (his Cayenne, to everyone's surprise) | The Altair set at +2, or Keep Up and Capricorn raced |
| **Checkpoint run** | Port Aurelia downtown and the waterfront (Aries, Leo and Libra streets) | Six checkpoints in any order (the Ferry Terminal clock, Altair's door, City Hall's steps, the Cannery, a payphone on Union, the Long Pier's gate), first to the last wins. Called a "drop": the riders carry a tape to each | Gemma's riders on bikes, three of them | The Siberia riders at +1, or Gemini raced |
| **The porter's car chase** | The Lodge Gate down the redwood lane to Summit Gas (Keep Up's first kilometre) | After curfew, Mr. Dobbs, the Lodge's night porter, sets off after the 911 in the school's pickup. Lose him before Summit Gas, or turn and get back into the car park before him. He never goes over thirty-five and knows every corner | Mr. Dobbs | The scholarship kids at +1 (Simon is his nephew and tells him which night), or Going Home raced |
| **The riders' cash sprint** | The docks (Gemini's road): Warehouse Row to the Coal Road tunnel | Point to point, bikes only, $100 in, winner takes the pot | Marcus, two riders | The Siberia riders at +1 |
| **The car-park drag** (small) | The student car park out of the Lodge Gate and down the lane to the Academy gates (390 m) | A standing start, straight line, one go | Wes (Mustang GT), Nico (S4), $50 a side | The crew at +1 |

---

## 10. The phone in 2006

A silver flip phone with a camera on the hinge: a small colour screen, a d-pad, two soft keys, signal bars and a battery that is always at two bars. No apps, no internet, no maps: a 2006 phone has a camera and messages, and the rest is what Eli keeps in his pockets. The phone is `Sign13.phone` (sign13.js); new screens go in through `Sign13.phone.screens` (economy). Texts stay as the voice bible says: Vera lower case, three words; Charlie capitals, `bro` when it's serious.

### 10.1 The menu (in this order)

| Row | Screen | What it shows | Words on screen |
|---|---|---|---|
| Messages | (exists) | Threads | `1 new message` · `Inbox` |
| Contacts | (exists) | Names as Eli saved them (Vera is `Vera`; Tripp is `Tripp K.`; Ansel is `Ansel (book)`) | |
| Camera | **new** | The viewfinder: the live picture in a 4:3 frame with a grain, the shutter on E | `Camera` · `Saved to My Pictures` · `PIC0013.JPG` |
| My Pictures | **new** | The photos taken, a grid of thumbnails, each with its file name and the time | `My Pictures` · `12 of 12` |
| Map | **new** | Not a phone map: the folded paper map from the 911's glovebox ("PORT AURELIA AND THE NORTH BAY · 1998"), with the day's places circled in Eli's pencil, and the printed directions somebody gave him for the drive in hand | `Map` · printed directions headed `Directions to: Sterling Vineyard` and `Total Est. Time: 41 minutes`, folded in quarters |
| Go to | (exists) | Destinations | |
| The Book | **new** | Ansel's book (section 9) | `The Book` · `Aria · 2-1 · rematch` |
| Pockets | **new** | Kits, stolen things and gifts carried (sections 5, 8) | `Pockets` · `Stink bomb x2` · `Cufflinks (not yours)` |
| Favours | (exists) | Errands and favours | |
| Marks | (exists) | `Marks n/13` | |
| Records | **new** | The stats page (10.3) | `Records` |
| Save game | (exists) | | |

### 10.2 The camera and photo spots

E with the camera up takes a picture: a shutter sound and a flash of white in the frame. Anything can be photographed (a picture of a Regent gets his bark: "Delete that."). Twelve **photo spots** are views worth having: walk into the spot and the viewfinder shows a faint frame; a picture inside it counts. Each spot's picture goes to somebody as a picture message (twenty-five cents, which Charlie says is a lot) and one text comes back (`play-photo-<n>`). All twelve: Bram, who films everything, wants them for his film and pays $100 ("Don't look at the camera." "It's a photograph." "Still.").

| # | Spot | When |
|---|---|---|
| 1 | The clock tower from the middle of the quad, the dial at 3:30 | Fri afternoon |
| 2 | Tripp's M6 with the card under its wiper (only if prank 1 is done) | Fri |
| 3 | The quad from the clock room's VII pane | Fri, Sat |
| 4 | Altair's black doors from across Marlowe Street | Fri night |
| 5 | The Long Pier from the end, the city behind | Fri, after Aries |
| 6 | The bikes inside Siberia from the walkway | Fri night |
| 7 | The bridge from Ascension Head | Any drive past it, stopped |
| 8 | The lighthouse's house, from the gallery (errand 9) | Sat |
| 9 | The barn and the vines from the end of the row | Sat |
| 10 | No. 13 Beaumont Street, lit, from the curb | Sat night |
| 11 | The 911 on Naomi's lift | Sun |
| 12 | Ellery Cove from the harbor wall, the Crab Pot's sign | Sun |

No spot looks into a window anybody lives behind.

### 10.3 Records

One screen, scrolled. Eli's own numbers, in the phone's small font:

```
RECORDS
Cash             $212
Demerits         2
Races            7 won · 3 lost
Medals           4 gold · 6 silver
The Book         5 marks
Marks            9/13
Pictures         8/12
Favours          6 done
---
The crew         Ours
Carrow           Elliot
Staff            The new boy
Scholarship      All right
Riders           Gemma's friend
Altair           Vera's
```

---

## 11. Driving freedom

The user likes the driving as it is; this adds room, not roads. **No new geography**: everything below is on roads the pages already build (`docs/polish/WORLD-ATLAS.md` §3). Anything that would need a new road, junction or building is listed at the end for the user.

### 11.1 On every drive (not races)

- **Follow drives** (`cruise` behind Aria, `vineyard-road` behind Coralie, `observatory-road` behind Marina): the leader no longer pulls Eli along. Drop back and she slows and says something on the phone or by flashing her lamps; pass her and she lets him, and he is told the turns by the same objective line (`Left at the drawbridge`). Nobody fails a follow drive.
- **Stop anywhere.** On drives, Eli can stop the car and get out at the places a page already builds on foot or as a lay-by: Summit Gas (fuel on the gas card, chocolates, a payphone), Ascension Head's overlook (a photo spot), Vista Point on Sunday (the bay), the Cove's harbor wall. Getting back in carries on the drive where it was.
- **The clock on drives** runs as it does now (`runClock`): a detour adds nothing to the clock; the drive still arrives at its own time.

### 11.2 What is open on each drive

| Drive | Free to explore (already built) | Not open |
|---|---|---|
| Sat 12:10 · the coast road, the Cove to the Solarium | The Boatyards' lane (Naomi's garage seen from the road, shut till Sunday); the lay-by under the bridge's north approach; the cliff pull-outs on the Big Sur stretch | The lighthouse loop until after the Cancer race |
| Sat 2:50 · the road inland | The Solarium's car park and the lighthouse loop (now open); the farm track at the vineyard's gate | |
| Sat 7:25 · to dinner (`libra-road`) | Summit Gas; Ascension Head; the two city neighbourhoods of Libra's approved choice, both ways | |
| Sun 10:45 · to the garage (the drive "not played yet" in the atlas) | The Lodge Gate fork, the lane, the pass; the shore road to the Boatyards | When it is built, as the atlas draws it; no new turns |
| Sun 3:20 · down to Ellery Cove (`aquarius-after`) | Vista Point; Hale Farm's lane | |
| Sun 6:20 · down into the city (`capricorn-after`) | Ascension Head; the bridge's end junction (HARBOR / SIGNAL HILL) to the Marina | |

### 11.3 Arrive in style

At the curbs where somebody is watching (Altair on Friday, the Solarium, the vineyard, Beaumont Street's valet, Orpheus, Naomi's door, the Crab Pot, Elysium's curb), the arrival is scored as he stops:

| Counts for | Counts against |
|---|---|
| Arriving briskly (the last 50 m above 30 mph, then a clean stop) | Crawling in, or arriving with the brakes locked |
| Stopping in the marked bay, straight, within half a meter of the curb | Two goes at it |
| No damage since the last stop | A dented 911 |
| The right clothes for the place (looks, section 8) | Last night's shirt |
| No horn | The horn |

**Style** gives a greeting line from whoever is at the curb (`play-style-<place>-good` / `-bad`) and the Altair set's reputation (+1 for a good one, once per place). A bad one is a line too, never a penalty beyond that. Examples: the valet at Beaumont Street, good: "Very good, sir." Bad: "I'll straighten it, sir." Aria at Altair, good: "'Nice.'"

### 11.4 Decided (24 Dec): the user approved both permissions below. No new road; nothing else opens without a yes and a map

- A short cut from the Lodge Gate fork to the Front Gates' avenue for free drives (the drive exists as `DRIVE` in `routes/regents/route.js`; opening it to free driving needs no new road, only permission to drive it outside the Regents' race).
- A turn-off to Summit Gas's forecourt as a real stop (it is a roadside place now; stopping needs its forecourt to be walkable).
- Nothing else. No new roads are proposed.
