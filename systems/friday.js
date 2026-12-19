/* The 13th Sign · FRIDAY, October 13 2006 (docs/CAMPAIGN.md section 9) as mission data.
 *
 * Step fields
 *   id         unique within the mission; goes in the url hash as s=<id>
 *   scene      the standalone page that plays this step, relative to any scene folder (null if there is none)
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
 *   todo       true = no page exists for it yet. Skipped with a "not built yet" card.
 *              With Sign13.config.skipTodo = false, todo steps that do name a scene are played anyway.
 */
(function (root) {
  'use strict';
  const D = root.Sign13Data = root.Sign13Data || {};
  D.missions = D.missions || {};
  D.missionMeta = D.missionMeta || {};

  const CLASSROOM = '../classroom/The-13th-Sign-English.html';
  const HALL = '../dorm/The-13th-Sign-North-Hall.html';
  const ROOM = '../room/The-13th-Sign-Room-207.html';
  const COURTYARD = '../courtyard/The-13th-Sign-Courtyard.html';
  const RIDGE = '../game/The-13th-Sign-Ridge-Gate.html';
  const ALTAIR_STREET = '../altair-street/The-13th-Sign-Altair-Street.html';
  const ALTAIR = '../altair/The-13th-Sign-Altair.html';
  const SIBERIA = '../siberia/The-13th-Sign-Siberia.html';

  // Scenes that are planned and named below, but whose built page was not on disk when this file was written
  // (18 Dec 2026). Their steps are skipped like any other todo step so the mission never opens a missing file.
  // DELETE A NAME FROM THIS LIST AS SOON AS ITS PAGE EXISTS. Nothing else needs to change.
  const NOT_BUILT_YET = ['courtyard', 'altair-street'];

  // The step is over when the scene has reported its exit and the extra condition holds.
  const goalAnd = (id, test) => S => !!S.flag('goal.' + id) && test(S);

  D.missionMeta.friday = { title: 'Friday', date: 'October 13, 2006', clock: '15:15', newGame: true };

  D.missions.friday = [
    // ------------------------------------------------------------ 3:15 PM · The New Boy
    {
      id: 'classroom', scene: CLASSROOM, mode: 'cine', title: 'The New Boy', time: '15:15', loc: 'academy',
      objective: S => S.flag('dlg.classroom') ? 'Leave the classroom' : 'English class',
      onEnter(S) {
        if (S.flag('dlg.classroom')) return;
        S.after(1500, () => S.dialogue.play('classroom').then(() => { S.flag('contact.vera', 1); S.save(); }));
      },
      done: goalAnd('classroom', S => !!S.flag('dlg.classroom'))
    },
    {
      id: 'hall', scene: HALL, mode: 'onfoot', loc: 'academy',
      objective: 'Find your room · 207'
    },
    // ------------------------------------------------------------ 10:47 PM · Front Gates
    {
      id: 'room', scene: ROOM, mode: 'onfoot', title: 'Front Gates', time: '22:47', loc: 'academy',
      objective: S => S.phone.delivered('vera-gates') ? 'Sneak out of North Hall' : 'Wait for Vera to text',
      onEnter(S) {
        if (S.phone.delivered('vera-gates')) return;
        const texts = () => S.phone.receiveScript('vera-gates');
        if (S.flag('dlg.dorm-friday')) texts(); else S.after(1200, () => S.dialogue.play('dorm-friday').then(texts));
      },
      done: goalAnd('room', S => S.phone.delivered('vera-gates'))
    },
    {
      id: 'sneak', scene: HALL, mode: 'onfoot', loc: 'academy',
      objective: 'Sneak out. Avoid faculty.'
    },
    {
      id: 'courtyard', scene: COURTYARD, todo: NOT_BUILT_YET.includes('courtyard'), mode: 'onfoot', loc: 'academy',
      objective: 'Reach the Porsche'
    },
    // ------------------------------------------------------------ 11:00 PM · Keep Up
    {
      id: 'keep-up', scene: RIDGE, mode: 'race', title: 'Keep Up', time: '23:00', loc: 'blackwood',
      objective: 'Keep up with Vera'
    },
    {
      id: 'altair-street', scene: ALTAIR_STREET, todo: NOT_BUILT_YET.includes('altair-street'), mode: 'drive', loc: 'altair',
      objective: 'Park outside Altair'
    },
    // ------------------------------------------------------------ 11:20 PM · Altair
    {
      id: 'altair', scene: ALTAIR, mode: 'onfoot', title: 'Altair', time: '23:20', loc: 'altair',
      objective: 'Leave with Aria',
      tasks: [
        { id: 'aria', text: 'Meet Aria' },
        { id: 'lounge', text: 'Walk around the lounge' },
        { id: 'friends', text: "Meet some of Vera's friends" },
        { id: 'flirt', text: 'Flirt with Aria' },
        { id: 'annoy', text: 'Annoy Vera' }
      ],
      onEnter(S) { S.flag('contact.aria', 1); }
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
})(typeof window !== 'undefined' ? window : globalThis);
