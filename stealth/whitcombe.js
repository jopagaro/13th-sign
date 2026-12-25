/* stealth/whitcombe.js · The 13th Sign · Whitcombe House inside, as data and rules (mischief, 24 Dec 2026; docs/design/WEEKEND-PLAY.md §6.3 to §6.5). window.WhitcombeIn
 *
 * The page glue is opening/whitcombe/join.js (the doors, the house dressed, the people, the stealth); this is what it decides by, so node can test it.
 * Curfew comedy: nobody's room is gone into, nobody is undressed, nothing is looked at that should not be. Everything is in the hall scene's own frame
 * (North Hall's rooms as Whitcombe, visual-places' opening/whitcombe/house.js: x across the corridor, y along it, z 0 the first floor, FL the ground floor).
 *
 *   ROOK      Miss Rook's evening: her study door on the ground floor, and once every ninety seconds a walk up the corridor to the far end and back (§6.3)
 *   rookAt(t) where she is t seconds into the cycle: {x, y, z, h, v, up, ph: 'study' | 'up' | 'look' | 'down'}
 *   PAIGE     Paige's errand: from the common room's door to No. 11 at the far end and back, now and then (borrowing straighteners)
 *   paigeAt(t)
 *   bursar(p, dog, o)  whether Bursar barks at him: running past, or crouched near his face; never once he has had the treacle tart (§6.3)
 *   caught(id, ran)    what a catch does (§6.5): the talk, and then 'free' | 'sloane' | 'alarm' | 'rook'
 *   HIDES     the cupboard, the far curtain, the piano's dust sheet, the coats (§6.4), as Stealth hides (the near curtain hangs over the main stair's
 *             landing, where nobody can stand: left out)
 */
(function (root) {
  'use strict';
  const { PI, hypot, atan2, max, min } = Math;
  const FL = -3.06;
  // ---------- Miss Rook: her study, then the corridor. Times in seconds; the cycle is ninety
  const ROOK = {
    cycle: 90, first: 25, speed: 1.05, look: 4,
    study: [-4.8, -8.2, FL, -PI / 2],                           // in her doorway off the hall, the door ajar, looking out at it
    path: [[-.6, 2.0], [0, 4.2], [0, 33.6]],                    // the stair head, along the middle of the corridor, to the far end (she looks down it to the window)
    lookAt: [0, 40]
  };
  const len = pts => { let s = 0; for (let i = 1; i < pts.length; i++) s += hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return s; };
  const along = (pts, d) => {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], l = hypot(b[0] - a[0], b[1] - a[1]);
      if (d <= l || i === pts.length - 1) { const k = l ? min(1, max(0, d / l)) : 1; return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, h: atan2(b[0] - a[0], b[1] - a[1]) }; }
      d -= l;
    }
    const q = pts[pts.length - 1]; return { x: q[0], y: q[1], h: 0 };
  };
  // t from when he came in: she is in her study for `first` seconds, then walks up, looks, walks back, and is in her study until the cycle comes round
  function rookAt(t) {
    const R = ROOK, L = len(R.path), walk = L / R.speed, c = t < R.first ? -1 : (t - R.first) % R.cycle;
    const s = R.study, study = { x: s[0], y: s[1], z: s[2], h: s[3], v: 0, up: false, ph: 'study' };
    if (c < 0 || c > 2 * walk + R.look) return study;
    if (c < walk) { const q = along(R.path, c * R.speed); return { x: q.x, y: q.y, z: 0, h: q.h, v: R.speed, up: true, ph: 'up' }; }
    if (c < walk + R.look) { const q = R.path[R.path.length - 1]; return { x: q[0], y: q[1], z: 0, h: atan2(R.lookAt[0] - q[0], R.lookAt[1] - q[1]), v: 0, up: true, ph: 'look' }; }
    const back = R.path.slice().reverse(), q = along(back, (c - walk - R.look) * R.speed); return { x: q.x, y: q.y, z: 0, h: q.h, v: R.speed, up: true, ph: 'down' };
  }
  // ---------- Paige: the common room's door, up to No. 11 and back, every seventy seconds, a minute after he comes in
  const PAIGE = { cycle: 70, first: 50, speed: .95, wait: 6, home: [3.15, 25.0, 0, -PI / 2], path: [[3.15, 25.0], [1.0, 25.0], [-.9, 30], [-1.0, 36.0]], door: [-1.45, 36.5] };
  function paigeAt(t) {
    const P = PAIGE, L = len(P.path), walk = L / P.speed, c = t < P.first ? -1 : (t - P.first) % P.cycle, h = P.home;
    if (c < 0 || c > 2 * walk + P.wait) return { x: h[0], y: h[1], z: 0, h: h[3], v: 0, ph: 'home' };
    if (c < walk) { const q = along(P.path, c * P.speed); return { x: q.x, y: q.y, z: 0, h: q.h, v: P.speed, ph: 'out' }; }
    if (c < walk + P.wait) { const q = P.path[P.path.length - 1]; return { x: q[0], y: q[1], z: 0, h: -PI / 2, v: 0, ph: 'door' }; }
    const q = along(P.path.slice().reverse(), (c - walk - P.wait) * P.speed); return { x: q.x, y: q.y, z: 0, h: q.h, v: P.speed, ph: 'back' };
  }
  // ---------- Bursar, across the foot of the back stair, his head to the stair (+x)
  const BURSAR = { at: [-7.95, 38.2, FL], face: [-7.75, 38.45], hear: 3.2, face_r: 1.1, run: 2.4, hide: 5 };
  function bursar(p, o) {
    o = o || {}; if (o.friend || !p) return false;
    const B = BURSAR; if (Math.abs((p.z || 0) - B.at[2]) > 1.2) return false;
    const d = hypot(p.x - B.at[0], p.y - B.at[1]), f = hypot(p.x - B.face[0], p.y - B.face[1]);
    if (d < B.hear && (p.v || 0) > B.run) return 'run';
    if (f < B.face_r && (p.crouch || p.cr > .5)) return 'face';
    return false;
  }
  // ---------- what a catch does (§6.5). ran: he ran into her
  const GIRL = { paige: 'free', margot: 'free', clem: 'alarm' };
  function caught(id, ran) {
    if (id === 'rook' || id === 'bursar') return { talk: 'play-caught-rook', then: 'rook' };
    if (id === 'sloane') return { talk: 'play-caught-sloane', then: 'sloane' };
    if (GIRL[id]) return ran ? { talk: 'play-caught-' + id, then: 'sloane' } : { talk: 'play-caught-' + id, then: GIRL[id] };
    return { talk: null, then: 'free' };
  }
  // ---------- where to hide (Stealth hides: crouched inside, unseen unless she comes within `reveal`)
  const HW = 1.8;
  const HIDES = [
    { id: 'curtain-far', name: 'behind the curtain', rect: [-.7, 38.45, .75, 39.0], reveal: .9 },          // in the fire-escape window's bay, the chintz drawn round him (the bureau and the fern either side are solid)
    { id: 'linen', name: 'in the linen cupboard', rect: [-HW + .02, 16.55, -HW + .62, 17.65], reveal: .7 },
    { id: 'piano', name: 'behind the piano\u2019s dust sheet', rect: [1.95, 27.15, 3.7, 27.75], reveal: 1.0 },
    { id: 'coats', name: 'among the coats', rect: [-8.1, -11.75, -7.25, -10.75], reveal: .9 }
  ];
  // the far end, where the note goes and the window is
  const DOOR12 = [HW - .35, 36.5], FIRE = [0, 39.3];
  const WI = root.WhitcombeIn = { FL, ROOK, rookAt, PAIGE, paigeAt, BURSAR, bursar, caught, HIDES, DOOR12, FIRE, len, along };
  if (typeof module !== 'undefined' && module.exports) module.exports = WI;
})(typeof window !== 'undefined' ? window : globalThis);
