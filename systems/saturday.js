/* The 13th Sign · Saturday, October 14 2006: the steps of the day, in order (data only). Load it after friday.js; the words are in
 * ../writing/saturday/dialogue-saturday.js (written from SCRIPT.md there). The fields of a step are explained at the top of friday.js.
 * Built so far: the morning, the table in Ellery Cove, Cancer (the coast road, the Solarium, the lighthouse and back), Taurus (the road inland,
 * the vineyard, a lap of its road), Sagittarius (cake at the vineyard, the coast highway at sunset, the school's forecourt) and Black Tie (the school page again: North Hall,
 * Room 207, Carrow House). The next steps (Libra, Scorpio, Leo, Virgo) go in here as their places are made; writing/saturday/README.md has the whole day. */
(function (root) {
  'use strict';
  const D = root.Sign13Data = root.Sign13Data || {};
  D.missions = D.missions || {}; D.missionMeta = D.missionMeta || {};
  const OPENING = '../opening/The-13th-Sign-Opening.html';                 // the school by morning: opening/saturday.js
  const REGENTS = '../routes/regents/The-13th-Sign-The-Regents.html';     // the road, and the table outside the Crab Pot after it
  const CANCER = '../routes/cancer/The-13th-Sign-Cancer.html';             // the coast road on, the Solarium, the lighthouse and back
  const TAURUS = '../routes/taurus/The-13th-Sign-Taurus.html';             // the road inland, Sterling Vineyard, one lap of the estate road
  const SAGITTARIUS = '../routes/sagittarius/The-13th-Sign-Sagittarius.html'; // the vineyard's table again, then the coast highway north at sunset to the school's Front Gates

  // Friday's last picture goes on to Saturday
  if (D.missionMeta.friday && D.missionMeta.friday.end) Object.assign(D.missionMeta.friday.end, { next: 'saturday', nextLabel: 'Saturday morning' });

  D.missionMeta.saturday = {
    title: 'Saturday', date: 'October 14, 2006', clock: '09:30', day: 1,      // day: 0 is Friday
    end: { mission: 'saturday', title: 'The 13th Sign', sub: 'Saturday goes on', menu: '../PLAY.html', credit: ((D.missionMeta.friday || {}).end || {}).credit }
  };

  /* Flags: regents.won 1 or 0 (won or lost, the day goes on), cancer.won 1 or 0 and cancer.time (seconds), taurus.won and taurus.time the same, sagittarius.won and sagittarius.time the same, sat.essay (he has the essay), sat.mailed (it is in the pile), bt.tux, bt.ashby, bt.brooks, bt.tripp (Black Tie, below), dlg.<id> for what has been said. */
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
    },
    {
      // from the table to the car, then on along the coast; Charlie follows in his own. The text from Julian comes on the way
      id: 'coast-road', scene: CANCER, mode: 'drive', time: '12:20', loc: 'coast', place: 'The coast road',
      objective: 'Drive to the Solarium'
    },
    {
      id: 'solarium', scene: CANCER, mode: 'onfoot', title: 'Cancer', time: '12:30', loc: 'solarium', place: 'The Solarium',
      objective: S => S.flag('dlg.sat-tess') ? 'Coralie \u00b7 the parking' : S.flag('dlg.sat-kevin') ? 'Find Charlie \u00b7 the pool' : S.flag('dlg.sat-beach-hello') ? 'Coralie \u00b7 the grill' : 'Change \u00b7 the cabins by the pool house'
    },
    {
      id: 'cancer', scene: CANCER, mode: 'race', time: '13:40', loc: 'solarium', place: 'The Solarium',
      objective: 'Race Coralie to the lighthouse and back'
    },
    {
      id: 'cancer-after', scene: CANCER, mode: 'onfoot', time: '13:45', loc: 'solarium', place: 'The Solarium',
      objective: S => S.flag('dlg.sat-leave-charlie') ? '' : 'Charlie \u00b7 the loungers'
    },
    {
      // inland behind Coralie, Charlie left asleep at the Solarium. At the gate a motorcycle comes out the other way
      id: 'vineyard-road', scene: TAURUS, mode: 'drive', time: '14:50', loc: 'vineyard', place: 'The road inland',
      objective: 'Follow Coralie to the vineyard'
    },
    {
      id: 'vineyard', scene: TAURUS, mode: 'onfoot', title: 'Taurus', time: '15:00', loc: 'vineyard', place: 'Sterling Vineyard',
      objective: S => S.flag('dlg.sat-when-finished') ? '' : S.flag('dlg.sat-sinclair') ? 'Back to the table' : S.flag('dlg.sat-alexander') ? 'The barn' : S.flag('dlg.sat-grant') ? '' : 'The table under the oaks'
    },
    {
      id: 'taurus', scene: TAURUS, mode: 'race', time: '16:00', loc: 'vineyard', place: 'Sterling Vineyard',
      objective: 'Race Grant once round the vines'
    },
    {
      id: 'taurus-after', scene: TAURUS, mode: 'onfoot', time: '16:20', loc: 'vineyard', place: 'Sterling Vineyard',
      objective: S => S.flag('taurus.case') ? '' : 'The table'
    },
    {
      // the same table half an hour on: cake, Bianca's let slip; then Alexander's car
      id: 'cake', scene: SAGITTARIUS, mode: 'onfoot', title: 'Sagittarius', time: '17:00', loc: 'vineyard', place: 'Sterling Vineyard',
      objective: S => S.flag('dlg.sat-arrow') ? '' : S.flag('dlg.sat-biancas') ? "Alexander's car" : ''
    },
    {
      id: 'sagittarius', scene: SAGITTARIUS, mode: 'race', time: '17:10', loc: 'coast', place: 'The coast highway',
      objective: 'Race Alexander to your school · he follows your lead'
    },
    {
      // in at the Front Gates and up the avenue: the forecourt, the last words, Alexander away down the avenue. Then the school page: Black Tie
      id: 'sagittarius-after', scene: SAGITTARIUS, mode: 'cine', time: '17:16', loc: 'academy', place: 'Redwood Academy',
      objective: ''
    },
    // ------------------------------------------------------------ 6:30 PM · Black Tie (../opening/blacktie.js): all on the school page, one walk.
    // The quad and Mrs. Caldwell at North Hall's front doors, Room 207 and the empty hanger, across the quad to Carrow House (North Hall's own corridor and stairs,
    // other people in them), past Ashby at the foot of the stairs, Fitz upstairs in the tux, back to 207 and the tie. Flags: bt.tux (he has it), bt.ashby ('talked' or 'sneaked'),
    // bt.brooks / bt.tripp (who caught him, if anybody)
    {
      id: 'bt-card', scene: OPENING, mode: 'onfoot', title: 'Black Tie', time: '18:30', loc: 'academy', place: 'The quad',
      objective: S => S.flag('dlg.sat-card') ? 'Go up to Room 207 · Darius is waiting to dress you' : 'Mrs. Caldwell has something for you · North Hall’s front doors'
    },
    {
      id: 'bt-hanger', scene: OPENING, mode: 'onfoot', time: '18:36', loc: 'academy', place: 'Room 207',
      objective: S => S.flag('dlg.sat-hanger') ? 'Get your tux back from Fitz · Carrow House, across the quad' : 'Show Darius the tux'
    },
    {
      id: 'bt-carrow', scene: OPENING, mode: 'onfoot', time: '18:45', loc: 'academy', place: 'Carrow House',
      objective: S => S.flag('bt.tux') ? 'Take the tux back to Room 207 · North Hall' : 'Get your tux back from Fitz · Carrow House, upstairs'
    },
    {
      // back in 207 with the tux, pants included: Fitz texts, Darius does the tie. Then on to dinner at the Beaumonts' (Libra, 8:00 PM, not built yet: the day's end card)
      id: 'bt-dressed', scene: OPENING, mode: 'onfoot', time: '19:05', loc: 'academy', place: 'Room 207',
      objective: ''
    }
  ];
})(typeof window !== 'undefined' ? window : globalThis);
