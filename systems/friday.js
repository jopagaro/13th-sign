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
  // To start at night in Room 207 instead, write from: 'room'. To play all of Friday, write to: 'bed'.
  const RUN = { from: 'classroom', to: 'altair' };

  // From his desk to the Porsche is one walk on one page (../opening): the classroom, North Hall, Room 207 and the quad, joined at their
  // doors. The four scenes also keep pages of their own, which PLAY.html's list opens.
  const OPENING = '../opening/The-13th-Sign-Opening.html';
  const ROOM = '../room/The-13th-Sign-Room-207.html';
  const KEEP_UP = '../routes/keep-up/The-13th-Sign-Keep-Up.html';
  const ALTAIR_STREET = '../altair-street/The-13th-Sign-Altair-Street.html';
  const ALTAIR = '../altair/The-13th-Sign-Altair.html';
  const SIBERIA = '../siberia/The-13th-Sign-Siberia.html';

  // Scenes that are planned and named below, but whose built page was not on disk when this file was written
  // go in this list. Their steps are skipped like any other todo step so the mission never opens a missing file.
  // DELETE A NAME FROM THIS LIST AS SOON AS ITS PAGE EXISTS. Nothing else needs to change. (19 Dec 2026: all built.)
  const NOT_BUILT_YET = [];

  // The step is over when the scene has reported its exit and the extra condition holds.
  const goalAnd = (id, test) => S => !!S.flag('goal.' + id) && test(S);

  D.missionMeta.friday = {
    title: 'Friday', date: 'October 13, 2006', clock: '15:15', newGame: true,
    // The opening clip, from the game's root. PLAY.html plays it before the classroom if the file is there (see README.md).
    clip: 'cutscenes/opening.mp4',
    // The last beat, after Eli has left Altair with Aria: black, Charlie's texts, the title. Nothing follows it.
    end: {
      mission: 'friday', texts: 'charlie-friend', title: 'The 13th Sign', sub: 'Friday night', menu: '../PLAY.html',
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
      objective: 'Find your room · 207'
    },
    // ------------------------------------------------------------ 10:38 PM · Front Gates (he leaves his room at 10:40; lights out was at ten)
    {
      id: 'room', scene: OPENING, mode: 'onfoot', title: 'Front Gates', time: '22:38', loc: 'academy', place: 'Room 207',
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
      id: 'courtyard', scene: OPENING, mode: 'onfoot', time: '22:50', loc: 'academy', place: 'The courtyard',
      objective: 'Reach the Porsche'
    },
    // ------------------------------------------------------------ 11:00 PM · Keep Up
    {
      id: 'keep-up', scene: KEEP_UP, mode: 'race', title: 'Keep Up', time: '23:00', loc: 'blackwood', place: 'Blackwood Pass',
      objective: 'Keep up with Vera'
    },
    {
      id: 'altair-street', scene: ALTAIR_STREET, todo: NOT_BUILT_YET.includes('altair-street'), mode: 'onfoot', title: 'Altair', time: '23:20', loc: 'altair', place: 'Outside Altair', hold: 500,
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
    // ------------------------------------------------------------ 12:10 AM · Aries
    {
      id: 'aries', scene: null, todo: true, mode: 'race', title: 'Aries', time: '00:10', loc: 'altair',
      objective: "Race Aria's Ferrari through the waterfront"
    },
    // ------------------------------------------------------------ 1:00 AM · Siberia
    {
      id: 'siberia', scene: SIBERIA, mode: 'onfoot', title: 'Siberia', time: '01:00', loc: 'siberia',
      objective: 'Head back outside',
      tasks: [
        { id: 'gemma', text: 'Meet Gemma and her motorcycle friends' }
      ],
      onEnter(S) { S.flag('contact.gemma', 1); }
    },
    // ------------------------------------------------------------ 2:00 AM · Gemini
    {
      id: 'gemini', scene: null, todo: true, mode: 'race', title: 'Gemini', time: '02:00', loc: 'industrial',
      objective: 'Mixed car and motorcycle race through the industrial district'
    },
    // ------------------------------------------------------------ 3:15 AM · Going Home
    {
      id: 'going-home', scene: SIBERIA, mode: 'cine', title: 'Going Home', time: '03:15', loc: 'siberia',
      objective: S => S.phone.delivered('charlie-room-checks') ? 'Get back to school' : 'Your phone is buzzing',
      onEnter(S) { S.phone.receiveScript('charlie-room-checks'); },
      done: goalAnd('going-home', S => S.phone.delivered('charlie-room-checks'))
    },
    {
      id: 'race-home', scene: null, todo: true, mode: 'race', loc: 'blackwood',
      objective: 'Race back to school'
    },
    {
      id: 'service-entrance', scene: null, todo: true, mode: 'onfoot', loc: 'academy',
      objective: 'Sneak through the service entrance'
    },
    {
      id: 'bed', scene: ROOM, mode: 'onfoot', loc: 'academy',
      objective: 'Reach your bed before Briggs reaches your room'
    }
  ];

  // Steps outside RUN are switched off.
  const all = D.missions.friday, at = id => all.findIndex(s => s.id === id);
  all.forEach((s, i) => { s.off = i < at(RUN.from) || i > at(RUN.to); });
})(typeof window !== 'undefined' ? window : globalThis);
