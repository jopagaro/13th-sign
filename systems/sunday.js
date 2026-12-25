/* The 13th Sign · Sunday, October 15 2006, and Monday morning: the steps of the day, in order (data only). Load it after saturday.js;
 * the words are in ../writing/sunday/dialogue-sunday.js (written from SCRIPT.md there). The fields of a step are explained at the top of friday.js.
 * writing/sunday/README.md has the whole day. A step marked todo has no page yet and is passed with a "not built yet" card: whoever builds
 * a step's page takes its todo out and fills in its objective and join. Each page owns its own steps here and changes nothing else. */
(function (root) {
  'use strict';
  const D = root.Sign13Data = root.Sign13Data || {};
  D.missions = D.missions || {}; D.missionMeta = D.missionMeta || {};
  const OPENING = '../opening/The-13th-Sign-Opening.html';                  // the school: 207 by morning, Pembroke's office, the car park; the gates, Room 12 on Monday
  const AQUARIUS = '../routes/aquarius/The-13th-Sign-Aquarius.html';         // Naomi's garage, the mountain road by day, down the far side to Ellery Cove
  const RIVALRY = '../routes/rivalry/The-13th-Sign-Rivalry.html';            // Ellery Cove: the Regents' terms, three against three up the bay road to the Front Gates
  const CAPRICORN = '../routes/capricorn/The-13th-Sign-Capricorn.html';      // Conrad's mountain: the gatehouse, thirty-one corners, down into the city with the lamps on
  const ELYSIUM = '../elysium/The-13th-Sign-Elysium.html';                   // Bianca's birthday: the round white room, the water, the stars on the dome, the stairs
  const OBSERVATORY = '../observatory/The-13th-Sign-Observatory.html';       // Pisces: the road up behind Marina, the terrace, the room with red lamps, the essay
  const PISCES = '../routes/pisces/The-13th-Sign-Pisces.html';               // The Long Way Home: six roads joined, night to sunrise, to the school's service gate

  // Saturday's last picture goes on to Sunday
  if (D.missionMeta.saturday && D.missionMeta.saturday.end) Object.assign(D.missionMeta.saturday.end, { next: 'sunday', nextLabel: 'Sunday morning' });

  D.missionMeta.sunday = {
    title: 'Sunday', date: 'October 15, 2006', clock: '09:40', day: 2,
    end: { mission: 'sunday', title: 'The 13th Sign', sub: 'The end', menu: '../PLAY.html', texts: 'after-credits', credit: ((D.missionMeta.friday || {}).end || {}).credit }
  };

  /* Flags: aquarius.won, rivalry.won, capricorn.won, pisces.won (1 or 0; won or lost, the day goes on, only the talk after changes),
   * and each race's .time in seconds. */
  D.missions.sunday = [
    // 9:40 AM, Room 207 to Pembroke's office: the keys (writing/sunday/SCRIPT.md, Damage Control)
    { id: 'sun-wake', scene: OPENING, mode: 'onfoot', title: 'Damage Control', time: '09:40', loc: 'academy', place: 'Room 207',
      objective: 'Pembroke\u2019s office \u00b7 across the quad, by the cloister' },   // opening/sunday.js: wakes in 207, the hall, the quad, the bench
    { id: 'damage-control', scene: OPENING, mode: 'onfoot', time: '10:00', loc: 'academy', place: 'Pembroke\u2019s office',
      objective: 'Get your friends\u2019 keys back \u00b7 under the desk' },   // the bench, the office (opening/sunday/office.js), the carpet, the window
    { id: 'sun-car-park', scene: OPENING, mode: 'onfoot', time: '10:45', loc: 'academy', place: 'Student car park',
      objective: 'The Porsche \u00b7 student car park',
      join: { focus: [0.52, 0.56], push: 1.3, secs: 4 } },          // on toward the Lodge Gate, the city road, as the Porsche goes out through it

    // 12:00, Naomi's garage, then Aquarius at 2:30 and down to Ellery Cove
    { id: 'garage', scene: AQUARIUS, mode: 'onfoot', title: 'Garage Day', time: '12:00', loc: 'garage', place: 'Naomi\u2019s garage',
      objective: 'Naomi\u2019s garage \u00b7 the Boatyards, along the shore road' },   // routes/aquarius: the drive in, the door, the bench, the cones, the wait
    { id: 'aquarius', scene: AQUARIUS, mode: 'race', title: 'Aquarius', time: '14:30', loc: 'blackwood', place: 'The mountain road',
      objective: 'Beat Naomi\u2019s number \u00b7 to the top, on her motorcycle' },   // on one of Naomi's bikes; the Porsche stays on her lift
    { id: 'aquarius-after', scene: AQUARIUS, mode: 'drive', time: '15:20', loc: 'coast', place: 'Down to Ellery Cove',
      objective: 'Ellery Cove \u00b7 down the far side, to the harbour wall',
      join: { focus: [0.55, 0.56], push: 1.04, secs: 3 } },          // still on the bike; Odell has brought the Porsche down, it waits by the Crab Pot

    // 4:30, the Regents at Ellery Cove, three against three up to the Front Gates; Vera at the gate
    // 3:25 (activities, round 3; was 16:00): the step starts with half an hour free at the Cove (play13's sun-cove, spec §1.5, to 3:55) and Tripp's
    // talk after it, when he walks up to the long table or at last call. The sequence is as approved; the race stays at 4:30.
    { id: 'rivalry-terms', scene: RIVALRY, mode: 'onfoot', title: 'The Rivalry', time: '15:25', loc: 'coast', place: 'Ellery Cove',
      objective: 'Tripp \u00b7 at the long table outside the Crab Pot' },
    { id: 'rivalry', scene: RIVALRY, mode: 'race', time: '16:30', loc: 'coast', place: 'The bay road',
      objective: 'Beat Tripp to the Front Gates \u00b7 three against three' },
    { id: 'rivalry-after', scene: RIVALRY, mode: 'onfoot', time: '17:05', loc: 'academy', place: 'The Front Gates',
      objective: 'Vera \u00b7 on her Ducati by the gate', join: { focus: [0.5, 0.45], push: 1.06, secs: 4 } },

    // 6:00, Conrad's mountain, down into the city with the lamps on
    { id: 'capricorn-gate', scene: CAPRICORN, mode: 'onfoot', title: 'Capricorn', time: '17:05', loc: 'city', place: 'Conrad\u2019s gatehouse',
      objective: 'Conrad \u00b7 by the barrier, in front of the gatehouse' },   // routes/capricorn: starts inside the Front Gates where the Rivalry leaves Eli and the Porsche (5:05), out over the hills, the clock running to 6:00 at the barrier; the form
    { id: 'capricorn', scene: CAPRICORN, mode: 'race', time: '18:10', loc: 'city', place: 'Conrad\u2019s mountain',
      objective: 'Thirty-one corners \u00b7 beat Conrad to the top' },
    { id: 'capricorn-after', scene: CAPRICORN, mode: 'drive', time: '18:20', loc: 'city', place: 'Down into the city',
      objective: 'Elysium \u00b7 down the far side into the city \u00b7 Bianca\u2019s birthday at eight',
      join: { focus: [0.5, 0.42], push: 1.12, secs: 3.5 } },         // the top, the dome, the drive down (6:20 to 7:58, dusk to night); handed over on the move, the city lit below

    // 8:00, Elysium: everybody in one room, the cake, the name, the rule, the stairs
    { id: 'elysium', scene: ELYSIUM, mode: 'onfoot', title: 'Elysium', time: '20:00', loc: 'city', place: 'Elysium',
      objective: S => S.flag('dlg.sun-door') ? 'Bianca \u00b7 give her the tape \u00b7 she is across the water' : 'Elysium \u00b7 the curtain, where Imogen has the list' },
    { id: 'elysium-cake', scene: ELYSIUM, mode: 'onfoot', time: '21:30', loc: 'city', place: 'Elysium',
      objective: 'The cake \u00b7 stand by Marina, at the south of the ring' },
    { id: 'elysium-stairs', scene: ELYSIUM, mode: 'onfoot', time: '22:40', loc: 'city', place: 'The stairs',
      objective: S => S.flag('dlg.sun-vera-stairs') ? 'Outside \u00b7 the kerb' : 'Vera \u00b7 the stairs, over the water',
      join: { focus: [0.52, 0.5], push: 1.25, secs: 3 } },

    // 11:00, Pisces: behind Marina to the observatory; the essay
    { id: 'observatory-road', scene: '../observatory/road/The-13th-Sign-Pisces-Road.html', mode: 'drive', title: 'Pisces', time: '22:50', loc: 'observatory', place: 'Behind Marina',
      objective: 'Follow Marina \u00b7 up the old state road to the observatory', runClock: true,     // 10:50 at Elysium's kerb, 11:00 at the upper gate
      join: { focus: [0.5, 0.5], push: 1.1, secs: 3 } },
    { id: 'observatory', scene: OBSERVATORY, mode: 'onfoot', time: '23:00', loc: 'observatory', place: 'The observatory',
      objective: 'Marina \u00b7 the dome' },
    { id: 'essay', scene: OBSERVATORY, mode: 'onfoot', time: '00:10', loc: 'observatory', place: 'The observatory',
      objective: 'Write the essay \u00b7 a thousand words, typed',
      join: { focus: [0.5, 0.56], push: 1.25, secs: 3 } },

    // 2:00 AM, The Long Way Home: six roads, night to sunrise
    { id: 'long-way-home', scene: PISCES, mode: 'race', title: 'The Long Way Home', time: '02:00', loc: 'blackwood', place: 'The long way home',
      objective: 'Race Marina home \u00b7 Redwood Academy, before eight',
      join: { focus: [0.5, 0.5], push: 1.06, secs: 3.5 } },          // ends in the turnout short of the Lodge Gate, looking up at the clock tower (opening/monday.js SHOT.tower)

    // 7:20, the gates; 8:02 late for class; 8:40 English, the end (../opening/monday.js: one walk from the service gate to Room 12, then the credits)
    { id: 'gates', scene: OPENING, mode: 'onfoot', title: 'The Gates', time: '07:20', loc: 'academy', place: 'The service gate',
      objective: 'English \u00b7 Room 12, on the third floor of Main' },
    { id: 'late-for-class', scene: OPENING, mode: 'onfoot', title: 'Late', time: '08:02', loc: 'academy', place: 'Room 12',
      objective: 'Your chair by the windows \u00b7 move while the chalk goes' },
    { id: 'class', scene: OPENING, mode: 'cine', title: 'English', time: '08:40', loc: 'academy', place: 'Room 12',
      objective: '' }
  ];
})(typeof window !== 'undefined' ? window : globalThis);
