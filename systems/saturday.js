/* The 13th Sign · Saturday, October 14 2006: the steps of the day, in order (data only). Load it after friday.js; the words are in
 * ../writing/saturday/dialogue-saturday.js (written from SCRIPT.md there). The fields of a step are explained at the top of friday.js.
 * Built so far: the morning, down to the table in Ellery Cove. The next steps (Cancer 12:30 PM, Taurus, Sagittarius, Black Tie, Libra, Scorpio,
 * Leo, Virgo) go in here as their places are made; writing/saturday/README.md has the whole day. */
(function (root) {
  'use strict';
  const D = root.Sign13Data = root.Sign13Data || {};
  D.missions = D.missions || {}; D.missionMeta = D.missionMeta || {};
  const OPENING = '../opening/The-13th-Sign-Opening.html';                 // the school by morning: opening/saturday.js
  const REGENTS = '../routes/regents/The-13th-Sign-The-Regents.html';     // the road, and the table outside the Crab Pot after it

  // Friday's last picture goes on to Saturday
  if (D.missionMeta.friday && D.missionMeta.friday.end) Object.assign(D.missionMeta.friday.end, { next: 'saturday', nextLabel: 'Saturday morning' });

  D.missionMeta.saturday = {
    title: 'Saturday', date: 'October 14, 2006', clock: '09:30', day: 1,      // day: 0 is Friday
    end: { mission: 'saturday', title: 'The 13th Sign', sub: 'Saturday goes on', menu: '../PLAY.html', credit: ((D.missionMeta.friday || {}).end || {}).credit }
  };

  /* Flags: regents.won 1 or 0 (won or lost, the day goes on), sat.essay (he has the essay), sat.mailed (it is in the pile), dlg.<id> for what has been said. */
  D.missions.saturday = [
    {
      id: 'sat-morning', scene: OPENING, mode: 'onfoot', title: 'Morning After', time: '09:30', loc: 'academy', place: 'Room 207',
      objective: S => S.flag('sat.mailed') ? 'Go outside' : S.flag('sat.essay') ? 'Put the essay under the others' : S.flag('dlg.sat-essay') ? 'Get the essay from Gus \u00b7 common room' : ''
    },
    {
      id: 'sat-quad', scene: OPENING, mode: 'onfoot', time: '10:31', loc: 'academy', place: 'The quad',
      objective: S => S.flag('dlg.sat-quad') ? 'Get to the cars' : 'Cross the quad',
      join: { push: 1.05, secs: 6 }
    },
    {
      id: 'regents', scene: REGENTS, mode: 'race', title: 'The Regents', time: '11:00', loc: 'academy', place: 'Redwood Academy',
      objective: 'Race Tripp to Ellery Cove'
    },
    {
      id: 'crab-pot', scene: REGENTS, mode: 'cine', time: '11:20', loc: 'coast', place: 'Ellery Cove',
      objective: ''
    }
  ];
})(typeof window !== 'undefined' ? window : globalThis);
