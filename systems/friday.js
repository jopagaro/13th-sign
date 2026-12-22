/* The 13th Sign · FRIDAY, October 13 2006 (docs/CAMPAIGN.md section 9) as mission data.
 *
 * Step fields
 *   id         unique within the mission; goes in the url hash as s=<id>
 *   scene      the standalone page that plays this step, written '../folder/page.html' from the game's root (null if there is
 *              none). Pages deeper down, such as ../routes/keep-up/, work too: Sign13 works out the address from where it is.
 *   mode       'onfoot' | 'drive' | 'race' | 'cine'   (CAMPAIGN.md section 12)
 *   title      chapter card shown when the step begins (only the timed chapters have one)
 *   time       'HH:MM' the in-game clock moves forward to when the step begins
 *   loc        where Eli is (an id from Sign13Data.locations); also unlocks it in the destination picker
 *   objective  HUD text: a string, or a function of Sign13 returning one
 *   tasks      optional checklist; the HUD shows the first one not yet ticked with Sign13.mission.task(id)
 *   onEnter    function (S, { first }) run when the step begins on its page. Skipped when the scene calls
 *              Sign13.boot({ manual: true }) and drives dialogue and texts itself.
 *   done       function (S) -> true when the step is finished. Checked every frame. If absent, the step is
 *              finished when the scene calls Sign13.goal() and every task is ticked.
 *   hold       milliseconds the chapter card stands on black before the picture comes up (900 if absent)
 *   nocard     function (S) -> true to leave the chapter card out
 *   place      what PLAY.html's Continue button calls this step
 *   join       { focus: [x, y], push, secs }: when the next step is on another page, how the last picture moves while that page loads
 *   runClock   a road (../routes/road-story.js): the clock runs on from this step's time to the next step's as the road goes by, and the
 *              race's HUD shows it, so the next step begins at the minute the road ended on. For the races and the drive that join two times.
 *              (Sign13.join in ../systems/sign13.js, ../systems/held.js). Without it the picture moves on a little toward the middle.
 *   off        set by RUN below: the step is left out, with no card and no mention
 *   todo       true = no page exists for it yet. Skipped with a "not built yet" card.
 *              With Sign13.config.skipTodo = false, todo steps that do name a scene are played anyway.
 */
(function (root) {
  'use strict';
  const D = root.Sign13Data = root.Sign13Data || {};
  D.missions = D.missions || {};
  D.missionMeta = D.missionMeta || {};

  // WHAT IS PLAYED. The run goes from the first of these steps to the second, and ends there with missionMeta.friday.end.
  // All of Friday: from his desk to his bed. To start at night in Room 207 instead, write from: 'room'.
  const RUN = { from: 'classroom', to: 'bed' };
  // From his desk to the Porsche is one walk on one page (../opening): the classroom, North Hall, Room 207 and the quad, joined at their
  // doors. The four scenes also keep pages of their own, which PLAY.html's list opens.
  const OPENING = '../opening/The-13th-Sign-Opening.html';
  const KEEP_UP = '../routes/keep-up/The-13th-Sign-Keep-Up.html';
  const ALTAIR = '../altair-one/The-13th-Sign-Altair-One.html';
  // One page may play several steps that follow each other: write the same name for each. Then nothing is loaded and nothing goes black
  // between them: the page calls Sign13.goal(), the next step begins in place, and the page hears of it through Sign13.on('step', ...).
  // That is how two scenes are joined (room, sneak and courtyard above are).
  const ARIES = '../routes/aries/The-13th-Sign-Aries.html';
  const CRUISE = '../routes/altair-to-siberia/The-13th-Sign-Altair-to-Siberia.html';
  const SIBERIA = '../siberia/The-13th-Sign-Siberia.html';
  const GEMINI = '../routes/gemini/The-13th-Sign-Gemini.html';
  const GOING_HOME = '../routes/going-home/The-13th-Sign-Going-Home.html';
  // Scenes that are planned and named below, but whose built page was not on disk when this file was written
  // go in this list. Their steps are skipped like any other todo step so the mission never opens a missing file.
  // DELETE A NAME FROM THIS LIST AS SOON AS ITS PAGE EXISTS. Nothing else needs to change. (19 Dec 2026: all built.)
  const NOT_BUILT_YET = [];

  // The step is over when the scene has reported its exit and the extra condition holds.
  const goalAnd = (id, test) => S => !!S.flag('goal.' + id) && test(S);

  // The races keep their results in flags: race.won (Keep Up), aries.won, gemini.won, home.won, 1 or 0. Won or lost, the night goes on.
  // His phone has been in his pocket since the stairs. What Charlie wrote at 10:54 is there, unread, when he is in the car with Aria.
  if (root.Sign13) root.Sign13.on('step', s => {
    const S = root.Sign13, id = 'charlie-which-one', list = D.texts && D.texts[id];
    if (s.id !== 'aries' || !list || S.phone.delivered(id)) return;
    for (const m of list) S.phone.receive(m.from, m.text, { silent: true, nosave: true });
    S.flag('sms.' + id, list.length); S.save();
  });

  D.missionMeta.friday = {
    title: 'Friday', date: 'October 13, 2006', clock: '15:15', newGame: true,
    // The opening clip, from the game's root. PLAY.html plays it before the classroom if the file is there (see README.md).
    clip: 'cutscenes/opening.mp4',
    // The last beat, when Eli is in bed and the light is out: Vera's texts in the dark, the title. Nothing follows it.
    end: {
      mission: 'friday', texts: 'vera-home', title: 'The 13th Sign', sub: 'Friday night', menu: '../PLAY.html',
      credit: 'Head, body and hair models by Vincent Freelance (sketchfab.com/VincentFreelance), CC BY 4.0, adapted \u00b7 Skeleton and some clips by Quaternius, CC0 \u00b7 Men in traffic and crowds: Microsoft Rocketbox (\u00a9 2020 Microsoft) and VALID (\u00a9 2022 Tiffany Do), MIT, adapted'
    }
  };

  D.missions.friday = [
    // ------------------------------------------------------------ 3:15 PM · The New Boy
    {
      id: 'classroom', scene: OPENING, mode: 'cine', title: 'The New Boy', time: '15:15', loc: 'academy', place: 'English class',
      nocard: S => !!S.flag('clip.opening'),                  // the clip ends on that title itself
      objective: S => S.flag('dlg.classroom') ? 'Leave the classroom' : 'English class',
      onEnter(S) {
        if (S.flag('dlg.classroom')) return;
        // Miss Sinclair's notice is read first
        S.after(3200, () => S.dialogue.play('classroom').then(() => { S.flag('contact.vera', 1); S.save(); }));
      },
      done: goalAnd('classroom', S => !!S.flag('dlg.classroom'))
    },
    {
      id: 'hall', scene: OPENING, mode: 'onfoot', time: '15:30', loc: 'academy', place: 'North Hall',
      objective: S => S.flag('lib.book') ? 'Go up to Room 207' : 'Library · Miss Sinclair\u2019s essay (then Room 207)'
    },
    // ------------------------------------------------------------ 10:38 PM · Lodge Gate (he leaves his room at 10:40; lights out was at ten)
    {
      id: 'room', scene: OPENING, mode: 'onfoot', title: 'Lodge Gate', time: '22:38', loc: 'academy', place: 'Room 207',
      hold: 2200,                                            // for a page that shows the card on black; the opening lets the evening go by instead
      objective: S => S.phone.delivered('vera-gates') ? 'Sneak out of North Hall' : 'Wait for Vera to text',
      onEnter(S) {
        if (S.phone.delivered('vera-gates')) return;
        const texts = () => S.phone.receiveScript('vera-gates');
        if (S.flag('dlg.dorm-friday')) texts(); else S.after(1200, () => S.dialogue.play('dorm-friday').then(texts));
      },
      done: goalAnd('room', S => S.phone.delivered('vera-gates'))
    },
    {
      id: 'sneak', scene: OPENING, mode: 'onfoot', time: '22:40', loc: 'academy', place: 'North Hall',
      objective: 'Sneak out. Avoid faculty.'
    },
    {
      id: 'courtyard', scene: OPENING, mode: 'onfoot', time: '22:50', loc: 'academy', place: 'The quad',
      objective: 'Get to the Porsche · Vera at the Lodge Gate, 11',   // the gate at the bottom of the car park; the Front Gates are the other way out (docs/CAMPUS.md)
      // the hand-over to the race (Sign13.join): the last picture, the clock tower over the gatehouse roofs, moves on a little toward the dial until the race's first, the same view, comes up through it
      join: { focus: [0.68, 0.34], push: 1.05, secs: 5 }
    },
    // ------------------------------------------------------------ 11:00 PM · Keep Up
    {
      id: 'keep-up', scene: KEEP_UP, mode: 'race', title: 'Keep Up', time: '23:00', loc: 'blackwood', place: 'Redwood Academy',
      objective: 'Keep up with Vera \u00b7 down the mountain to the city', runClock: true,             // 11:00 at the gate, 11:20 at Altair's kerb
      join: { focus: [0.52, 0.74], push: 1.5, secs: 4 }          // on toward the Porsche at the kerb: Marlowe Street begins beside it
    },
    {
      id: 'altair-street', scene: ALTAIR, todo: NOT_BUILT_YET.includes('altair-street'), mode: 'onfoot', title: 'Altair', time: '23:20', loc: 'altair', place: 'Outside Altair', hold: 500,
      objective: 'Go into Altair'
    },
    // ------------------------------------------------------------ 11:20 PM · Altair (no card at the door: he walks straight in)
    {
      id: 'altair', scene: ALTAIR, mode: 'onfoot', time: '23:24', loc: 'altair', place: 'Altair',
      objective: 'Leave with Aria',
      tasks: [
        { id: 'friends', text: "Meet Vera's friends" },
        { id: 'aria', text: 'Meet Aria' }
      ]
    },
    {
      id: 'leaving', scene: ALTAIR, mode: 'onfoot', time: '23:57', loc: 'altair', place: 'Outside Altair',
      objective: 'Get back in the Porsche'
    },
    // ------------------------------------------------------------ 12:10 AM · Aries
    {
      id: 'aries', scene: ARIES, mode: 'race', title: 'Aries', time: '00:10', loc: 'altair', place: 'Marlowe Street',
      objective: 'Race Aria to the Long Pier', runClock: true     // 12:10 at the kerb, 12:40 at the pier end
    },
    {
      id: 'cruise', scene: CRUISE, mode: 'drive', time: '00:40', loc: 'altair', place: 'The drive to Siberia',
      objective: 'Follow Aria to Siberia', runClock: true,        // 12:40 in the pier shed, 1:00 parked across from Siberia
      join: { focus: [0.38, 0.5], push: 1.45, secs: 2.8 }       // on toward Siberia's open door across the street, the doorman in it: the next picture is just inside it
    },
    // ------------------------------------------------------------ 1:00 AM · Siberia
    {
      id: 'siberia', scene: SIBERIA, mode: 'onfoot', title: 'Siberia', time: '01:00', loc: 'siberia', place: 'Siberia',
      objective: S => S.flag('dlg.siberia-gemma') ? 'Marcus\u2019s bike, the red one \u00b7 out by the roller door' : 'Find Aria and Gemma \u00b7 they know where Vera went',
      tasks: [
        { id: 'gemma', text: 'Find Aria and Gemma, by the bikes' }
      ],
      onEnter(S) { S.flag('contact.gemma', 1); }
    },
    // ------------------------------------------------------------ 2:00 AM · Gemini
    {
      id: 'gemini', scene: GEMINI, mode: 'race', title: 'Gemini', time: '02:00', loc: 'industrial', place: 'The docks',
      objective: 'Once around the docks',
      join: { focus: [0.86, 0.4], push: 1.35, secs: 3 }          // on into Siberia's bike door, rolled up on the right: the next picture is the bike bay at the foot of its ramp
    },
    // ------------------------------------------------------------ 3:15 AM · Going Home
    {
      id: 'going-home', scene: SIBERIA, mode: 'cine', title: 'Going Home', time: '03:15', loc: 'siberia', place: 'Siberia',
      objective: S => S.phone.delivered('charlie-room-checks') ? 'Get back to school' : 'Your phone is buzzing',
      onEnter(S) { S.phone.receiveScript('charlie-room-checks'); },
      done: goalAnd('going-home', S => S.phone.delivered('charlie-room-checks'))
    },
    {
      id: 'race-home', scene: GOING_HOME, mode: 'race', time: '03:16', loc: 'blackwood', place: 'Going home',
      objective: 'Get back before the room check', runClock: true  // 3:16 at Siberia's door, 3:30 in the car park
    },
    {
      id: 'service-entrance', scene: OPENING, mode: 'onfoot', time: '03:30', loc: 'academy', place: 'Student car park',
      objective: 'In by the service door, up to Room 207'
    },
    {
      id: 'bed', scene: OPENING, mode: 'onfoot', time: '03:40', loc: 'academy', place: 'Room 207',
      objective: 'Get into bed'
    }
  ];

  // Steps outside RUN are switched off.
  const all = D.missions.friday, at = id => all.findIndex(s => s.id === id);
  all.forEach((s, i) => { s.off = i < at(RUN.from) || i > at(RUN.to); });
})(typeof window !== 'undefined' ? window : globalThis);
