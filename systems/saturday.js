/* The 13th Sign · Saturday, October 14 2006: the steps of the day, in order (data only). Load it after friday.js; the words are in
 * ../writing/saturday/dialogue-saturday.js (written from SCRIPT.md there). The fields of a step are explained at the top of friday.js.
 * Built so far: the morning, the table in Ellery Cove, Cancer (the coast road, the Solarium, the lighthouse and back), Taurus (the road inland,
 * the vineyard, a lap of its road), Sagittarius (cake at the vineyard, the coast highway at sunset, the school's forecourt) and Black Tie (the school page again: North Hall,
 * Room 207, Carrow House) and Libra (the drive to Beaumont Street, then dinner at the Beaumont house). The next steps (Scorpio, Leo, Virgo) go in here as their places are made; writing/saturday/README.md has the whole day. */
(function (root) {
  'use strict';
  const D = root.Sign13Data = root.Sign13Data || {};
  D.missions = D.missions || {}; D.missionMeta = D.missionMeta || {};
  const OPENING = '../opening/The-13th-Sign-Opening.html';                 // the school by morning: opening/saturday.js
  const REGENTS = '../routes/regents/The-13th-Sign-The-Regents.html';     // the road, and the table outside the Crab Pot after it
  const CANCER = '../routes/cancer/The-13th-Sign-Cancer.html';             // the coast road on, the Solarium, the lighthouse and back
  const TAURUS = '../routes/taurus/The-13th-Sign-Taurus.html';             // the road inland, Sterling Vineyard, one lap of the estate road
  const SAGITTARIUS = '../routes/sagittarius/The-13th-Sign-Sagittarius.html'; // the vineyard's table again, then the coast highway north at sunset to the school's Front Gates
  const LIBRA_ROAD = '../routes/libra/The-13th-Sign-Libra.html';           // out of the Lodge Gate to the city, Beaumont Street, the valet and the front door
  const BEAUMONT = '../beaumont/The-13th-Sign-Beaumont.html';              // the Beaumont house: hall, salon, dining room, the landing
  const SCORPIO = '../routes/scorpio/The-13th-Sign-Scorpio.html';           // Orpheus (the supper club), its kerb, the bike race to the City Hall square
  const LEO = '../routes/leo/The-13th-Sign-Leo.html';                      // the City Hall square, the eight-car race over the bridge, back to Altair
  const VIRGO = '../routes/virgo/The-13th-Sign-Virgo.html';                // outside Altair at one, the road home, the Lodge Gate and the student car park

  // Friday's last picture goes on to Saturday
  if (D.missionMeta.friday && D.missionMeta.friday.end) Object.assign(D.missionMeta.friday.end, { next: 'saturday', nextLabel: 'Saturday morning' });

  D.missionMeta.saturday = {
    title: 'Saturday', date: 'October 14, 2006', clock: '09:30', day: 1,      // day: 0 is Friday
    end: { mission: 'saturday', title: 'The 13th Sign', sub: 'Saturday night', menu: '../PLAY.html', credit: ((D.missionMeta.friday || {}).end || {}).credit }
  };

  /* Flags: regents.won 1 or 0 (won or lost, the day goes on), cancer.won 1 or 0 and cancer.time (seconds), taurus.won and taurus.time the same, sagittarius.won and sagittarius.time the same, sat.essay (he has the essay), sat.mailed (it is in the pile), bt.tux, bt.ashby, bt.brooks, bt.tripp (Black Tie, below), libra.dance, libra.up, tripp.calls (Libra, below), heard:<id> (an overheard scrap), dlg.<id> for what has been said. */
  D.missions.saturday = [
    {
      id: 'sat-morning', scene: OPENING, mode: 'onfoot', title: 'Morning After', time: '09:30', loc: 'academy', place: 'Room 207',
      objective: S => S.flag('sat.mailed') ? 'Go outside' : S.flag('sat.essay') ? 'Put the essay under the others' : S.flag('dlg.sat-essay') ? 'Get the essay from Gus \u00b7 common room' : ''
    },
    {
      id: 'sat-quad', scene: OPENING, mode: 'onfoot', time: '09:50', loc: 'academy', place: 'The quad',   // 9:50 (was 10:31): free time on the quad before Tripp (docs/design/WEEKEND-PLAY.md §1.3, systems/minigames/weekend.js); Tripp's talk still sets 10:40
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
      id: 'coast-road', scene: CANCER, mode: 'drive', time: '12:10', loc: 'coast', place: 'The coast road',
      objective: 'Drive to the Solarium \u00b7 Coralie, Vera\u2019s friend, up the coast road'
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
      objective: 'Follow Coralie to Grant\u2019s vineyard \u00b7 Vera might be there'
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
      objective: S => S.flag('dlg.sat-arrow') ? '' : S.flag('dlg.sat-biancas') ? "Alexander's car \u00b7 race him back to school" : ''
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
    {
      // 5:20 PM, home from the coast with an hour before Black Tie: free time on the school page, golden hour (activities; spec §1.4, the user's yes of
      // 24 Dec). He starts by the Porsche as bt-card did; walking up to Mrs. Caldwell at North Hall's front doors begins bt-card in place (opening/play.js),
      // and at 6:25 Darius texts. No title card: "Black Tie" stays at 6:30. Off with Sign13Data.playFlags.satDusk = false (the step is skipped).
      id: 'sat-dusk', scene: OPENING, mode: 'onfoot', time: '17:20', loc: 'academy', place: 'Redwood Academy',
      get off() { const F = root.Sign13Data && root.Sign13Data.playFlags; return !!F && F.satDusk === false; },
      objective: () => (root.Play13 && root.Play13.ending && root.Play13.ending()) ? 'Mrs. Caldwell has something for you \u00b7 North Hall\u2019s front doors' : 'Free until 6:25 PM \u00b7 or: Mrs. Caldwell, North Hall\u2019s front doors'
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
      // back in 207 with the tux, pants included: Fitz texts, Darius does the tie
      id: 'bt-dressed', scene: OPENING, mode: 'onfoot', time: '19:05', loc: 'academy', place: 'Room 207',
      objective: ''
    },
    {
      // dressed: out of 207, down the stairs, across the quad and through the arch to the Porsche in the student car park. In the car the camera rises to the tower, as on Friday night
      id: 'bt-out', scene: OPENING, mode: 'onfoot', time: '19:20', loc: 'academy', place: 'Room 207',
      objective: 'Dinner at the Beaumonts\u2019 \u00b7 the Porsche, in the student car park',
      join: { focus: [0.68, 0.34], push: 1.05, secs: 5 }
    },
    // ------------------------------------------------------------ 8:00 PM · Libra. The drive (../routes/libra): out of the Lodge Gate, down Blackwood Pass and through the tunnels to
    // Harbour Heights, Beaumont Street; the valet under the awning, up the steps and in at the front door. Then the house (../beaumont): the hall and Lyle's scales, the salon, dinner,
    // the dance, the landing, and the hall again at nearly ten. Flags: dlg.<id>; libra.dance ('left' | 'right'); libra.up (he went up to the landing); tripp.calls (Theo's card is on the M6:
    // the call at dinner, sat-dinner-m6)
    {
      id: 'libra-road', scene: LIBRA_ROAD, mode: 'drive', time: '19:25', loc: 'city', place: 'Blackwood Pass',
      objective: 'Dinner at the Beaumonts\u2019 \u00b7 13 Beaumont Street, Harbour Heights'
    },
    {
      // the Porsche at the kerb under the awning: the valet, the steps, the front door. No title: he parks it himself and the clock has kept pace
      // with the drive (routes/libra/drive.js, libra-build 24 Dec), so there is no card and no jump here
      id: 'libra-door', scene: LIBRA_ROAD, mode: 'onfoot', time: '19:58', loc: 'city', place: 'Beaumont Street',
      objective: S => S.flag('dlg.sat-keys-inside') ? 'Go in \u00b7 the front door' : 'The valet \u00b7 under the awning'
    },
    {
      // the entrance hall (Lyle, the scales, Tripp, Brooks and Fitz), the salon (the families, Bianca)
      id: 'libra', scene: BEAUMONT, mode: 'onfoot', time: '20:00', loc: 'city', place: 'The Beaumont house',
      objective: S => S.flag('dlg.sat-bianca') ? 'Dinner \u00b7 the dining room, up the steps' : S.flag('dlg.sat-lyle') ? 'Find Bianca \u00b7 the salon' : 'Lyle \u00b7 the butler, by the scales'
    },
    {
      // thirteen at table and a bear: soup, fish, the main course
      id: 'libra-dinner', scene: BEAUMONT, mode: 'cine', time: '20:30', loc: 'city', place: 'The dining room',
      objective: ''
    },
    {
      // after dinner: coffee through the mirrored passage (Tripp and his father), Fitz and the tray, the dance with Bianca, the hem, the landing over her shoulder
      id: 'libra-after', scene: BEAUMONT, mode: 'onfoot', time: '21:05', loc: 'city', place: 'The salon',
      objective: S => S.flag('dlg.sat-dance-up') ? 'Vera \u00b7 the landing, up the stairs' : S.flag('dlg.sat-dance') ? '' : S.flag('dlg.sat-kingsley-passage') ? 'Bianca \u00b7 the salon' : 'Coffee \u00b7 the sitting room, through the hall'
    },
    {
      // the landing: Vera, the cake, the photograph, the wave
      id: 'libra-landing', scene: BEAUMONT, mode: 'onfoot', time: '21:20', loc: 'city', place: 'The landing',
      objective: ''
    },
    {
      // Grant and Tripp in the salon, Bianca in the hall by the scales at nearly ten, two keys out of them, one of them his. Then out of the front door
      id: 'libra-leaving', scene: BEAUMONT, mode: 'onfoot', time: '21:45', loc: 'city', place: 'The salon',
      join: { focus: [0.5, 0.42], push: 1.12, secs: 3 },
      objective: S => S.flag('dlg.sat-grant-tripp') ? 'Bianca \u00b7 the hall, by the scales' : 'Find Bianca \u00b7 the salon'
    },
    // ------------------------------------------------------------ 9:55 PM · the front steps, and the race to Orpheus (routes/libra)
    // Out of number 13: Pembroke on the steps waiting for his Jaguar (sat-steps-pembroke), Tripp at the kerb (sat-steps-tripp), into the Porsche.
    {
      id: 'libra-steps', scene: LIBRA_ROAD, mode: 'onfoot', time: '21:55', loc: 'city', place: 'Beaumont Street',
      objective: S => S.flag('dlg.sat-steps-tripp') ? 'Get in the Porsche' : S.flag('dlg.sat-steps-pembroke') ? 'The Porsche \u00b7 at the kerb' : ''
    },
    // Porsche against Bianca's Maserati to Orpheus; the road divides at the end of Ascension Bridge (hill or harbor). Flags: libra.way, libra.won, libra.time
    {
      id: 'libra-race', scene: LIBRA_ROAD, mode: 'race', time: '22:05', loc: 'city', place: 'Beaumont Street',
      objective: 'Beat Bianca to Orpheus \u00b7 downtown'
    },
    // ------------------------------------------------------------ 10:25 PM · Scorpio
    // Orpheus: Leonardo in the big booth (sat-leo), Scarlett at the piano (sat-scarlett), then the kerb: his keys to Bianca, the helmet, the black bike
    { id: 'scorpio-orpheus', scene: SCORPIO, mode: 'onfoot', title: 'Scorpio', time: '22:25', loc: 'city', place: 'Orpheus', objective: 'Find Bianca \u00b7 Orpheus' },
    { id: 'scorpio-kerb', scene: SCORPIO, mode: 'cine', time: '22:38', loc: 'city', place: 'Orpheus Street', objective: '' },
    // two MV Agustas through the Coal Road Tunnel and the docks to the City Hall square. Flags: scorpio.won, scorpio.time, scorpio.place
    { id: 'scorpio', scene: SCORPIO, mode: 'race', time: '22:40', loc: 'city', place: 'Orpheus Street', objective: 'Beat Scarlett to the plaza \u00b7 City Hall' },
    // ------------------------------------------------------------ 11:45 PM · Leo
    // the square: Bianca brings the Porsche and his keys (sat-car-or-bike), Aria on her red car (sat-aria), Leonardo on the steps (sat-speech), the scarf
    {
      id: 'leo-plaza', scene: LEO, mode: 'onfoot', title: 'Leo', time: '23:45', loc: 'city', place: 'City Hall plaza',
      objective: S => S.flag('dlg.sat-aria') ? '' : 'Aria \u00b7 sitting on her red car, at the front'
    },
    // eight on the road, over the Ascension Bridge, round the island and back to Altair. Flags: leo.won, leo.time, leo.place
    {
      id: 'leo', scene: LEO, mode: 'race', time: '23:50', loc: 'city', place: 'Over the bridge and back to Altair',
      objective: 'Keep up \u00b7 over the bridge, round the island, back to Altair'
    },
    // outside Altair: everyone goes in but Aria and Coralie (sat-wheres-vera), then they go in too. Eli stays by the Porsche
    {
      id: 'leo-after', scene: LEO, mode: 'onfoot', time: '23:58', loc: 'city', place: 'Outside Altair',
      objective: S => S.flag('dlg.sat-wheres-vera') ? '' : 'Aria and Coralie \u00b7 by Altair\u2019s doors'
    },
    // ------------------------------------------------------------ 1:00 AM · Virgo
    // outside Altair, nobody about; Vera rides up (sat-kerb, sat-why), the wall and the dance (sat-no-quartet), sat-challenge; the race home; the car park
    {
      id: 'virgo-kerb', scene: VIRGO, mode: 'cine', title: 'Virgo', time: '01:00', loc: 'city', place: 'Outside Altair',
      objective: ''
    },
    {
      id: 'virgo-dance', scene: VIRGO, mode: 'onfoot', time: '01:20', loc: 'city', place: 'Outside Altair',
      objective: S => S.flag('dlg.sat-challenge') ? 'Get in the Porsche' : 'Talk to Vera'
    },
    // Marlowe Street, the Ascension Bridge, the tunnels, the pass, Summit Gas, the redwood lane, the Lodge Gate. Flags: virgo.won, virgo.time
    {
      id: 'virgo', scene: VIRGO, mode: 'race', time: '01:35', loc: 'city', place: 'Marlowe Street',
      objective: 'Beat Vera home \u00b7 the Lodge Gate'
    },
    // the student car park: her line, she pushes the Ducati back out under the Lodge Gate, then Charlie's eleven texts
    {
      id: 'virgo-gates', scene: VIRGO, mode: 'cine', time: '01:41', loc: 'academy', place: 'Student car park',
      objective: ''
    },
    // ------------------------------------------------------------ 2:06 AM · home (the school page: opening/satend.js)
    {
      id: 'sat-home', scene: OPENING, mode: 'onfoot', time: '02:06', loc: 'academy', place: 'Student car park',
      objective: 'In by the service door, up to Room 207'
    },
    // 207: Charlie asleep, still half red; the lamp out; Vera's "night" at 2:20 in the room, then the card
    {
      id: 'sat-bed', scene: OPENING, mode: 'onfoot', time: '02:15', loc: 'academy', place: 'Room 207',
      objective: 'Get into bed'
    }
  ];
})(typeof window !== 'undefined' ? window : globalThis);
