/* The 13th Sign · the weekend's free-time windows, classes and errands, as data (activities, 24 Dec 2026; docs/design/WEEKEND-PLAY.md §1-4).
 * Engine: ../play13.js (Play13). Games: kit.js + english.js, art.js; Chemistry is a heist in the room (chemistry.js + ../../opening/chemheist.js). Errands: errands.js. Words: words-todo.js (TODO) until
 * play-design's dialogue-play.js. Places are each scene's own ground frame (the opening's wing and yard, see ../reactions-friday.js).
 *
 * FRIDAY 3:30 PM → 10:30 PM, step `hall` (no step added or moved; spec §1.2). The library and Miss Sinclair's book stay the first
 *   objective; the rest is open from the start, by the timetable:
 *     3:45-4:30 Period 7 Chemistry, Room 10's door (third floor) · 4:30-5:15 Period 8 Art, the Long Room's easels · 6:00-6:45 dinner,
 *     the Great Hall · 7:30-9:00 prep: English with Miss Sinclair, the Long Room · extra credit: English in Room 12 to 5:15, Chemistry at
 *     Room 10 5:15-6:00, Art at the Long Room's easel 6:45-7:30 (20 minutes each).
 *   5:15-6:00 Games: Dodgeball in the gym (the Athletic Building, walked through its front door).
 *   Errands: Mrs. Finch's ringing phone on the library gallery (3:30-9:00), Darius's shirts from Carrow's door (ask 3:30-5:00), Adrian's
 *   pizza from the Lodge Gate past Mr. Briggs (house time, 9:30-10:30). From 9:30 the outside is out of bounds: Briggs's round (opening/play.js).
 *   It ends when he sits on his bed in 207 ("the evening goes by" runs from the window's clock to 10:38, as before), or at last call
 *   (10:30), when the objective is Room 207. Lights out at ten.
 * SATURDAY morning (`sat-quad`), Saturday dusk (`sat-dusk`, a new step) and Sunday (`rivalry-terms`): in the registry, `pending` until
 *   their pages carry Interact13 and the glue (see the report in docs/polish/CROSS-EDITS.md).
 */
(function (root) {
  'use strict';
  const P = root.Play13, E = root.Errands13, D = root.Sign13Data = root.Sign13Data || {};
  if (!P) return;
  const W3 = 8.1, W0 = .3, LRZ = 4.9;
  const word = (id, fb) => (D.playWords && D.playWords[id]) || (D.playTodoWords && D.playTodoWords[id]) || fb;

  // ---------------------------------------------------------------- windows
  // Free time running on to 10:30 and ending only when he turns in (Sign13Data.playFlags.friTurnIn): approved by the user on 24 Dec, on.
  // Off, the window ends at six (Room 207, and the bed sits him down after twenty idle seconds as before).
  const turnIn = () => !(D.playFlags && D.playFlags.friTurnIn === false);   // the user said yes (24 Dec): on
  P.window({ id: 'fri-afternoon', mission: 'friday', step: 'hall', from: '15:30', until: () => turnIn() ? '22:30' : '18:00', warn: 0, holdBed: () => turnIn(),
    lateNote: 'Free time is over \u00b7 Room 207', passLabel: 'Let the afternoon go',
    endToast: why => why === 'player' ? 'Room 207 \u00b7 turn in early' : turnIn() ? 'Mrs. Caldwell is on the stairs \u00b7 Room 207' : 'Six o\u2019clock \u00b7 back to Room 207',
    periods: [
      { at: '15:30', name: 'Break', note: 'Break \u00b7 Chemistry at 3:45' },
      { at: '15:45', name: 'Period 7', note: 'Period 7 \u00b7 Chemistry, Room 10' },
      { at: '16:30', name: 'Period 8', note: 'Period 8 \u00b7 Art, the Long Room' },
      { at: '17:15', name: 'Games', note: 'Games \u00b7 Dodgeball, the gym' },
      { at: '18:00', name: 'Dinner', note: 'Dinner \u00b7 the Great Hall' },
      { at: '18:45', name: 'Free', note: 'Free until prep at 7:30' },
      { at: '19:30', name: 'Prep', note: 'Prep \u00b7 English, the Long Room' },
      { at: '21:00', name: 'Free', note: 'Free until house time, 9:30' },
      { at: '21:30', name: 'House', note: 'House time \u00b7 outside is out of bounds' },
      { at: '22:00', name: 'Lights out', note: 'Lights out \u00b7 Room 207' }
    ],
    endHint: 'Room 207. Sit on your bed and the evening goes by.', endLabel: 'Call it a day', endState: 'Room 207, the bed', turnInTalk: 'play-fri-turn-in', lastCallTalk: 'play-fri-lastcall',
    endObjective: scene => scene === 'yard' ? ['Back to Room 207 \u00b7 North Hall, across the quad', [-22, 0, 3.1], 'Main doors'] : scene === 'hall' ? ['Go upstairs to Room 207', null] : scene === 'room' ? ['Sit on your bed', null] : ['Back to Room 207 \u00b7 North Hall', null] });
  // SATURDAY 9:50-10:40 AM, step `sat-quad` (spec §1.3): out of Main with the essay mailed, before Tripp's talk on the grass. Ends when he walks up
  // to Tripp (opening/saturday.js, as now) or at 10:40, when Charlie comes on the radio (play-sat-lastcall) and the objective is Tripp.
  P.window({ id: 'sat-morning', mission: 'saturday', step: 'sat-quad', from: '09:50', until: '10:40', warn: 0, note: 'Free until 10:40 AM', lateNote: 'Tripp wants a word',
    passLabel: 'Let the morning go', lastCallTalk: 'play-sat-lastcall', endToast: () => 'Tripp and Brooks \u00b7 on the grass',
    when: s => !s.flag('dlg.sat-quad') });
  // SATURDAY 5:20-6:25 PM, the new step `sat-dusk` (spec §1.4, approved): home from Sagittarius, golden hour, before Black Tie. North Hall's porch is
  // the end door (Mrs. Caldwell with the card: bt-card begins in place); at 6:25 Darius texts and Caldwell calls across the quad.
  P.window({ id: 'sat-dusk', mission: 'saturday', step: 'sat-dusk', from: '17:20', until: '18:25', warn: 0, note: 'Free until 6:25 PM', lateNote: 'Mrs. Caldwell, at North Hall',
    passLabel: 'Let the evening go', endText: 'play-darius-sixthirty', lastCallTalk: 'play-satdusk-lastcall', endToast: () => 'Mrs. Caldwell is at North Hall\u2019s door',
    endLabel: 'Go in now', endState: 'Mrs. Caldwell, the card',
    endObjective: scene => scene === 'yard' ? ['Mrs. Caldwell has something for you \u00b7 North Hall\u2019s front doors', [-21.05, .98, 2.1], 'Mrs. Caldwell'] : ['Mrs. Caldwell has something for you \u00b7 North Hall', null] });
  // SUNDAY 3:25-3:55 PM at Ellery Cove, the start of `rivalry-terms` on the Rivalry page (spec §1.5; the step's time moved to 3:25 for it). Ends when
  // he walks up to Tripp at the long table (the page's own beat, as before) or at last call, Charlie's texts (play-sun-lastcall). Glue: cove.js.
  P.window({ id: 'sun-cove', mission: 'sunday', step: 'rivalry-terms', from: '15:25', until: '15:55', warn: 0, note: 'Free until 3:55 PM', lateNote: 'Tripp is at the long table',
    passLabel: 'Let the afternoon go', endText: 'play-sun-lastcall', endLabel: 'Go to Tripp now', endState: 'Tripp, at the long table', endHint: 'The Regents are at the Crab Pot. Tripp has brought a clipboard.',
    endToast: () => 'Tripp \u00b7 at the long table outside the Crab Pot', endObjective: () => ['Tripp \u00b7 at the long table outside the Crab Pot', null] });
  // three things at the Cove, ten minutes each (the page's walkable street: s down to -53, x -15.2..10.6; the Crab Pot at s -18 on the left)
  const cove = (s, x, r) => ({ scene: 'cove', at: [s, x], z: 0, r: r || 1.8 });
  const sayThen = (id, pre) => ctx => { if (pre) pre(ctx); const L = P.lines(id); return (L ? ctx.S.dialogue.play(L) : Promise.resolve()).then(() => ({ score: 1 })); };
  P.activity({ id: 'cove-wall', kind: 'spot', windows: ['sun-cove'], title: 'The sea wall', where: 'Ellery Cove \u00b7 the harbor wall', mins: 10, map: 'Ellery Cove', hint: 'Boats, gulls, and the Regents not watching you.',
    slots: [{ from: '15:25', until: '15:55', mins: 10, place: cove(-30, 10.2), label: 'Sit on the sea wall', line: '' }], play: sayThen('play-cove-wall'), reward: () => ({ set: { 'cove.wall': 1 } }) });
  P.activity({ id: 'cove-chowder', kind: 'spot', windows: ['sun-cove'], title: 'Chowder', where: 'The Crab Pot\u2019s window', mins: 10, map: 'Ellery Cove', hint: 'Clam chowder in a bread bowl, four dollars.',
    slots: [{ from: '15:25', until: '15:55', mins: 10, place: cove(-6, -14.6), label: 'The Crab Pot\u2019s window \u00b7 chowder, $4', line: '' }],
    play: sayThen('play-cove-chowder', ctx => { const M = root.Money13; if (M && M.spend) M.spend(4, 'Chowder, the Crab Pot'); else ctx.S.flag('play.cash', (ctx.S.flag('play.cash') || 0) - 4); }), reward: () => ({ set: { 'cove.chowder': 1 } }) });
  P.activity({ id: 'cove-porsche', kind: 'spot', windows: ['sun-cove'], title: 'The Porsche', where: 'By the harbor wall', mins: 10, map: 'Ellery Cove', hint: 'Odell brought it down. Look it over.',
    slots: [{ from: '15:25', until: '15:55', mins: 10, place: cove(-14, 8.4, 1.6), label: 'Look the Porsche over', line: '' }], play: sayThen('play-cove-porsche'), reward: () => ({ set: { 'cove.porsche': 1 } }) });

  // ---------------------------------------------------------------- classes (Mini13 games), §3: three rounds, medals, rewards once per medal
  const medalPay = (id, r, pay) => {        // what each medal level gives, the first time it is earned
    const out = { rep: 0, with: 'staff', why: pay.why, unlockText: [], give: {}, set: {} }, levels = P.medalNew(id, r.medal);
    for (const L of levels) { const p = pay[L]; if (!p) continue;
      if (p.cash) out.cash = (out.cash || 0) + p.cash; if (p.rep) out.rep += p.rep; if (p.with) out.with = p.with;
      if (p.unlock) out.unlock = [].concat(out.unlock || [], p.unlock); if (p.text) out.unlockText.push(p.text);
      if (p.give) for (const k in p.give) out.give[k] = (out.give[k] || 0) + p.give[k]; if (p.set) Object.assign(out.set, p.set); }
    return out;
  };
  const dot = (scene, at, z, r) => ({ scene, at, z, r });
  // what the classes put in his pockets that Mischief13 does not already know (its kits, kit-stink and kit-itching, are opening/mischief.js's)
  P.ITEMS = Object.assign(P.ITEMS || {}, {
    drawing: { name: 'Your drawing', text: 'A pomegranate. Unmistakably.', kind: 'loot' },
    forgery: { name: 'A forged signature', text: 'Mr. Hargreaves’s, on an exeat slip. Good enough for a prefect.', kind: 'leverage' } });
  // Chemistry (chem-heist, 25 Dec 2026): no lesson. Theo's plan, the prep-room key, the bottle of nitrous (systems/minigames/chemistry.js has the
  // rules, opening/chemheist.js plays it in Room 10). The timetable slot, Room 10's marker and the objective's place are as they were; the
  // make-up work at 5:15 is the second go, while he has not got the bottle.
  P.ITEMS.nitrous = (root.ChemHeist && root.ChemHeist.ITEM) || { name: 'Nitrous bottle', text: 'N2O \u00b7 catering grade. N in a race: two shots a race.', kind: 'kit' };
  P.activity({ id: 'class-chemistry', kind: 'class', windows: ['fri-afternoon'], title: 'Chemistry', where: 'Main, third floor \u00b7 Room 10', map: 'Main',
    hint: 'Mr. Thackeray. Theo has a plan for the prep room.', plan: 'Theo has a plan',
    when: S => !S.flag('n2o.got'),
    play: ctx => (root.ChemHeist && root.ChemHeist.play ? root.ChemHeist.play(ctx) : Promise.resolve({ quit: true })),
    slots: [{ from: '15:45', until: '16:30', mins: 45, place: dot('wing', [30.3, .85], W3, 1.25), label: 'Room 10 \u00b7 Chemistry, period 7', line: 'Room 10. Mr. Thackeray is already disappointed. Theo has saved me a place.' },
      { from: '17:15', until: '18:00', mins: 20, extra: true, place: dot('wing', [30.3, .85], W3, 1.25), label: 'Room 10 \u00b7 make-up work', line: 'Room 10. Mr. Thackeray stays late on Fridays, for anyone who wants to be sorry.' }],
    reward: (r, S, slot, preview) => (root.ChemHeist && root.ChemHeist.reward ? root.ChemHeist.reward(r, S, slot, preview) : null) });
  P.activity({ id: 'class-art', kind: 'class', pose: 'paint', intro: 'play-art-start', outro: r => 'play-art-' + (r.medal || 'none'), game: 'art', windows: ['fri-afternoon'], title: 'Art', where: 'The Long Room \u00b7 the easels', map: 'Long Room',
    hint: 'Mr. Fennimore. A pomegranate, the founder, and Fitz.',
    slots: [{ from: '16:30', until: '17:15', mins: 45, place: dot('wing', [4.6, 26.2], LRZ, 2.2), label: 'The easels \u00b7 Art, period 8', line: 'Easels under the oriel. The art studio\u2019s roof is being looked at. It has been looked at since March.' },
      { from: '18:45', until: '19:30', mins: 20, extra: true, place: dot('wing', [4.6, 26.2], LRZ, 2.2), label: 'An easel \u00b7 extra credit', line: 'One easel left up, and the pomegranate, which nobody has eaten.' }],
    reward: (r) => medalPay('class-art', r, { why: 'Art',
      bronze: { rep: 3, give: { drawing: 1 }, text: 'Your drawing, to keep' },
      silver: { give: { forgery: 1 }, text: 'A hand steady enough to forge a signature' },
      gold: { rep: 5, cash: 40, give: { forgery: 1 }, set: { 'play.art.fitz': 1 }, text: 'Fitz buys his portrait' } }) });
  P.activity({ id: 'class-english', kind: 'class', pose: 'write', intro: 'play-eng-start', outro: r => 'play-eng-' + (r.medal || 'none'), game: 'english', windows: ['fri-afternoon'], title: 'English', where: 'Room 12 \u00b7 then prep in the Long Room', map: 'Main',
    hint: 'Miss Sinclair. The first draft of her essay, and her red pen.',
    slots: [{ from: '15:30', until: '17:15', mins: 20, extra: true, place: dot('wing', [29.06, 6.35], W3, 1.3), label: 'Room 12 \u00b7 Miss Sinclair, marking', line: 'Room 12. Miss Sinclair is still marking. She looks up as if she expected me.' },
      { from: '19:30', until: '21:00', mins: 45, place: dot('wing', [-6.6, 25.3], LRZ, 2.4), label: 'Prep \u00b7 English with Miss Sinclair', line: 'Prep. Mr. Hargreaves at the top table, Miss Sinclair walking the rows with a red pen.' }],
    reward: (r, S, slot, preview) => { const o = medalPay('class-english', r, { why: 'English',
      bronze: { rep: 3, set: { 'play.english.line': 1 }, text: 'A first line she underlines twice' },
      silver: { set: { 'play.english.excuse': 1 }, text: 'An excuse she\u2019ll believe, once' },
      gold: { rep: 6, set: { 'play.english.para': 1 }, text: 'A paragraph she reads out' } });
      if (!preview) Object.assign(o.set, { 'play.essay.score': Math.max(S.flag('play.essay.score') || 0, Math.round(r.score * 100) / 100), 'play.essay.words': (r.essay || []).join('|') });
      return o; } });
  // Games, 5:15-6:00 (§3.4): Dodgeball in the gym, the Athletic Building (opening/wing/athletic.js, in the wing's scene; its front door at
  // (-40, -45) is joined to the yard by athletic/join.js on this step). The spot is just inside the gym's door from the entrance hall.
  P.ITEMS.whistle = { name: 'Coach Donnelly\u2019s whistle', text: 'Blow it once and a prefect goes to look the wrong way.', kind: 'kit' };
  P.activity({ id: 'games-dodgeball', kind: 'class', intro: 'play-dodge-start', game: 'dodgeball', windows: ['fri-afternoon'], title: 'Dodgeball', where: 'The Athletic Building \u00b7 the gym', map: 'Athletic Building',
    hint: 'Coach Donnelly. North Hall against Carrow, six a side. Tripp referees, for fairness.',
    outro: r => { const d = D.dialogue || {}; if (r.medal === 'gold' && d['play-dodge-won'] && d['play-dodge-gold'] && !d['play-dodge-won+gold']) d['play-dodge-won+gold'] = d['play-dodge-won'].concat(d['play-dodge-gold']);
      return r.medal === 'gold' ? 'play-dodge-won+gold' : r.won ? 'play-dodge-won' : 'play-dodge-lost'; },
    slots: [{ from: '17:15', until: '18:00', mins: 45, place: dot('wing', [-45.6, -52.6], 0, 2.4), label: 'The gym \u00b7 Games, North Hall v Carrow', line: 'The gym. Coach Donnelly has the balls in a net bag. Tripp is up on the referee\u2019s chair already, being fair.' }],
    reward: (r) => medalPay('games-dodgeball', r, { why: 'Dodgeball',
      bronze: { rep: 4, with: 'crew', text: 'North Hall stands you a round' },
      silver: { set: { 'play.secondwind': 1 }, text: 'Second wind: you run further before you slow, all weekend' },
      gold: { give: { whistle: 1 }, set: { 'play.whistle': 1 }, text: 'Coach Donnelly\u2019s whistle' } }) });
  // dinner (§1.7: 45 minutes), a sit-down with lines rather than a game
  P.activity({ id: 'dinner', kind: 'spot', windows: ['fri-afternoon'], title: 'Dinner', where: 'The Great Hall', mins: 45, map: 'Main',
    hint: 'Friday supper. Charlie, Julian\u2019s stories.', slots: [{ from: '18:00', until: '18:45', mins: 45, place: dot('wing', [27.4, 13.6], W0, 1.8), label: 'Sit down to dinner', line: 'Friday supper. Charlie has kept me a place, with his blazer.' }],
    play: ctx => { const s = ctx.S, L = P.lines('play-dinner'); return (L ? s.dialogue.play(L) : Promise.resolve()).then(() => ({ score: 1 })); },
    reward: () => ({ rep: 2, with: 'crew', why: 'Dinner' }) });

  // ---------------------------------------------------------------- errands (§4), Friday
  if (E) {
    // #2 The phone in the library: it rings on the gallery every forty seconds (opening/play.js plays it); Mrs. Finch asks the first time
    // he is in the library with it ringing and her book in his hand. He finds it by ear before she does.
    E.define({ id: 'library-phone', windows: ['fri-afternoon'], hours: ['15:30', '21:00'], title: 'The phone in the library', from: 'Mrs. Finch', where: 'Main \u00b7 the library',
      mins: 15, auto: true, ask: 'play-err-library-phone-ask', when: s => !!s.flag('lib.book'),
      todo: 'A phone is ringing on the gallery. Find it by ear before Mrs. Finch does.', done: 'She said "Thank you" and meant something else by it.',
      steps: [
        { kind: 'get', scene: 'wing', at: [32.95, -10.4], z: 3.9, r: 1.15, label: 'The ringing phone', short: 'the gallery, by ear', where: 'The library \u00b7 the gallery',
          line: 'A silver flip phone behind the Gibbon, playing a polyphonic tune. I shut it. The whole gallery breathes out.', todo: 'Up on the gallery, by ear. It rings every forty seconds.', talk: 'play-err-library-phone-done' }
      ],
      reward: { rep: 6, with: 'staff', unlock: 'library.after-nine', unlockText: 'The library after nine', why: 'Mrs. Finch' } });
    // #3 Darius's shirts: the laundry gave them to Brooks (swapped name tapes); they hang on the rail inside Carrow's door
    E.define({ id: 'shirts', windows: ['fri-afternoon'], hours: ['15:30', '17:00'], title: 'Darius\u2019s shirts', from: 'Darius', where: 'The quad \u00b7 Darius',
      mins: 20, ask: 'play-err-shirts-ask', when: () => { const A = root.Afternoon; return !A || !A.said || A.said('shortcut'); },
      giver: { who: 'DARIUS', scene: 'yard', label: 'Darius' },
      todo: 'Six shirts on the laundry rail inside Carrow\u2019s door, before Brooks wears one.', done: 'Darius does looks. For you, half.',
      steps: [
        { kind: 'get', scene: 'yard', at: [11, -19.1], z: 0, r: 1.5, label: 'Darius\u2019s shirts', short: 'Carrow\u2019s door', where: 'The quad \u00b7 Carrow House',
          line: 'Six shirts on Carrow\u2019s rail, D.O. on the collars under the tape that says BROOKS.', todo: 'The laundry rail just inside Carrow\u2019s door.' },
        { kind: 'give', scene: 'yard', who: 'DARIUS', label: 'Give Darius his shirts', short: 'back to Darius', where: 'The quad \u00b7 Darius', talk: 'play-err-shirts-give', todo: 'Take them back to Darius.' }
      ],
      reward: { rep: 5, with: 'crew', set: { 'darius.half': 1 }, unlockText: 'Darius: half price all weekend', why: 'Darius\u2019s shirts' } });
  }

  if (E) {
    // #1 Adrian's pizza (house time, 9:30-10:30): ordered to the Lodge Gate after curfew; Mr. Briggs is doing his round between it and North
    // Hall (opening/play.js: YardGuard, as the 10:50 sneak). Carried, it slides if he runs; caught with it, he drops it and Briggs has a
    // slice (play-err-pizza-drop) and stands there eating it while Eli picks the box up again. PIZZA is where the box is (moved when dropped).
    const PIZZA = P.PIZZA = [2.1, -55.95];   // visual-places: at the foot of the east pier, where opening/pizza.js draws the box
    P.ITEMS.slice = { name: 'A slice of pizza', text: 'Large. Cold now. Still a slice.', kind: 'loot' };
    E.define({ id: 'pizza', windows: ['fri-afternoon'], hours: ['21:30', '22:30'], title: 'Adrian\u2019s pizza', from: 'Adrian', where: 'North Hall \u00b7 the common room', mins: 20,
      ask: 'play-err-pizza-ask', giver: { who: 'ADRIAN', scene: 'hall', r: 1.8, label: 'Adrian' },
      todo: 'A large pizza at the Lodge Gate, after curfew. Mr. Briggs is between it and the porch. Walk it back: it slides.', done: 'Adrian owes you one. He\u2019s big. Use it.',
      steps: [
        { kind: 'get', scene: 'yard', at: PIZZA, z: 0, r: 1.3, label: 'The pizza', short: 'the Lodge Gate', where: 'The student car park \u00b7 the Lodge Gate',
          line: 'A large pizza at the foot of the gatepost, still warm. The delivery boy has gone. Mr. Briggs has not.', todo: 'The Lodge Gate, at the bottom of the car park, past Mr. Briggs.' },
        { kind: 'give', scene: 'hall', who: 'ADRIAN', label: 'Give Adrian his pizza', short: 'back to Adrian', where: 'North Hall \u00b7 Adrian', talk: 'play-err-pizza-give', todo: 'Back across the quad to North Hall. Walk: it slides. Keep out of the torch.' }
      ],
      reward: { cash: 15, rep: 3, with: 'crew', give: { slice: 1 }, set: { 'adrian.backup': 1 }, unlockText: 'Adrian stands behind you, once', why: 'Adrian\u2019s pizza' } });
  }

  if (E) {
    // #4 Channel 13 (Saturday morning): Charlie's radios don't reach the bay road; one goes up the tower, wedged in the west dial's VII pane
    E.define({ id: 'radio', windows: ['sat-morning'], title: 'Channel 13', from: 'Charlie', where: 'The quad \u00b7 Charlie, with the radios', mins: 20,
      ask: 'play-err-radio-ask', giver: { who: 'CHARLIE', scene: 'yard', label: 'Charlie' },
      todo: 'Take a radio up the clock tower and wedge it in the west dial, at the VII.', done: 'Charlie on the road will come through.',
      steps: [{ kind: 'get', scene: 'wing', at: [21.5, -1.3], z: 13.3, r: 1.3, label: 'Wedge the radio in the VII pane', short: 'the clock room', where: 'Main \u00b7 the clock room',
        line: 'The VII pane has a gap a radio fits exactly. Somebody has done this before.', todo: 'Up the tower stair to the clock room, the west dial.', talk: 'play-err-radio-give' }],
      reward: { rep: 4, with: 'crew', set: { 'play.radio.up': 1 }, why: 'Channel 13' } });
    // #5 The candles (Saturday dusk): Theo's trick candles at evensong practice. Father Benedict at the chapel's oak door, the east end of the cloister
    // (CAMPUS.md: 11, 23.6); the chapel is the wing's (wing/chapel.js), walked through that door (chapel/join.js), the altar up two steps at the north end
    E.define({ id: 'candles', windows: ['sat-dusk'], title: 'The candles', from: 'Father Benedict', where: 'The cloister \u00b7 the chapel door', mins: 20,
      ask: 'play-err-candles-ask', giver: { who: 'FATHER BENEDICT', scene: 'yard', at: [11, 22.75], z: 0, r: 1.9, label: 'Father Benedict, at the chapel door' },
      todo: 'Swap the altar candles for the spares in the vestry box, without the choristers seeing.', done: 'Sanctuary: nobody follows you into the chapel.',
      steps: [{ kind: 'get', scene: 'wing', at: [15.4, 37.6], z: .45, r: 1.5, label: 'Swap the candles', short: 'the chapel, the altar', where: 'The chapel \u00b7 the altar',
        line: 'Three candles relight themselves behind the choristers\u2019 backs. I swap them one bar at a time. Nobody looks round.', todo: 'In at the chapel door, up the aisle between the stalls to the altar rail.', talk: 'play-err-candles-give' }],
      reward: { rep: 5, with: 'staff', set: { 'play.sanctuary': 1 }, unlockText: 'Sanctuary in the chapel', why: 'Father Benedict' } });
  }

  /** Interact13 spots for the classes and dinner: one per slot, at its place (the errands make their own: Errands13.spots()). */
  P.classSpots = () => {
    const out = [];
    for (const a of P.acts) (a.slots || (a.place ? [Object.assign({ place: a.place, label: a.place.label, line: a.place.line })] : [])).forEach((x, i) => {
      if (!x.place) return;
      out.push({ id: 'play-' + a.id + '-' + i, scene: x.place.scene, at: x.place.at, z: x.place.z, r: x.place.r, label: x.label,
        when: () => P.can(a.id, a.slots ? i : undefined), lines: [x.line], use: () => { if (root.setTimeout) root.setTimeout(() => P.start(a.id), 450); else P.start(a.id); } });
    });
    return out;
  };
})(typeof window !== 'undefined' ? window : globalThis);
