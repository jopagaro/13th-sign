/* The 13th Sign · the end of Saturday night on the school page: the steps sat-home and sat-bed, until ../systems/saturday.js has them (SAT-END-WIRING.md
 * has the same objects to paste there after virgo-gates). Data only. Load it after saturday.js. Once saturday.js has a step called sat-home, this does nothing.
 *
 * sat-home (2:06 AM, on foot): Virgo's last picture (the Porsche in its bay, routes/virgo) is this page's first. He walks from the student car park through the arch, in at the
 *   service door on the quad's west wall, up North Hall's stairs to Room 207. Nobody is about. The step ends at 207's doorway.
 * sat-bed (2:15 AM, on foot): Charlie asleep sitting up in his bed, still half red. E: he goes to bed, the lamp goes out, Vera's "night" (vera-night) comes in the dark at 2:20,
 *   and the day ends on its card (missionMeta.saturday.end). */
(function (root) {
  'use strict';
  const D = root.Sign13Data = root.Sign13Data || {};
  const M = D.missions && D.missions.saturday; if (!M) return;
  const OPENING = '../opening/The-13th-Sign-Opening.html';
  const STEPS = [
    {
      // from the Porsche's bay: through the arch, the service door on the quad's west wall, up the stairs to 207. Charlie's eleven texts have said it all
      id: 'sat-home', scene: OPENING, mode: 'onfoot', time: '02:06', loc: 'academy', place: 'Student car park',
      objective: 'In by the service door, up to Room 207'
    },
    {
      // Charlie asleep sitting up, still half red. Into bed; the lamp goes out; Vera's "night" at 2:20; the day's card
      id: 'sat-bed', scene: OPENING, mode: 'onfoot', time: '02:15', loc: 'academy', place: 'Room 207',
      objective: 'Get into bed'
    }
  ];
  // the day's end: in bed, after Vera's text (it comes in the picture, so the card has no texts of its own)
  const end = D.missionMeta && D.missionMeta.saturday && D.missionMeta.saturday.end;
  if (end && end.sub === 'Saturday goes on') end.sub = 'Saturday night';
  if (M.some(s => s.id === 'sat-home')) return;
  // straight after Virgo's car park if it is there; otherwise at the end of the day for now, and moved there if Virgo's steps are added later on the same page
  // (routes/virgo/story.js adds them while it loads, when saturday.js has not got them)
  const place = () => {
    const at = M.findIndex(s => s.id === 'virgo-gates'), mine = M.findIndex(s => s.id === 'sat-home');
    if (at < 0 || mine === at + 1) return;
    const two = M.splice(mine, 2); M.splice(M.findIndex(s => s.id === 'virgo-gates') + 1, 0, ...two);
  };
  M.push(...STEPS.map(s => ({ ...s })));
  place();
  if (typeof root.setTimeout === 'function') root.setTimeout(place, 0);
  root.addEventListener && root.addEventListener('load', place);
})(typeof window !== 'undefined' ? window : globalThis);
