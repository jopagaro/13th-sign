/* The 13th Sign · Chemistry · Mr. Thackeray · the heist (chem-heist, 25 Dec 2026; replaces "The Titration"). window.ChemHeist
 *
 * The user: "you don't do work, you steal chemicals to get nitrous or something … it would be a fun intro mission". Friday, Period 7 (3:45,
 * Room 10, Main's third floor), the first real mission of free time: Theo's plan, whispered at the back bench (play-chem-start). The prep room
 * behind the lab has a bottle of nitrous (the kitchens', for whipped cream: "catering grade"); the Porsche could have it tonight.
 *   The key hangs on the hook by Mr. Thackeray's desk. He teaches on a rhythm you can read: at the board (his back to the room), at the front
 *   (looking the class over), down an aisle, at someone's place checking the work. Crouched (C) the benches hide Eli; standing he is a boy out of
 *   his seat. Theo will make a small harmless fizz when nodded to (E at Theo, once): Mr. Thackeray goes to the back bench to look at it.
 *   A beaker knocked off a bench end makes him come and look there. Ashby, at the front bench, tells if Eli stands near him.
 *   Key → the prep-room door at the back → the bottle (and, if he likes, Theo's box marked DO NOT, and Monday's answers off the desk) →
 *   back to his place before the bell, or out of the door.
 * Seen: once, a warning and back to his place; twice, a demerit (Mischief13 / Rep13) and back to his place; three times, sent out of the
 *   lesson (with the bottle, if it is already in his bag: that is a getaway too). The bell without the bottle is a miss: make-up work at
 *   5:15 is the second go (the activity's second slot, only while he has not got it).
 * The result is Play13's: { score, grade, heist: 'clean'|'seen'|'out'|'door'|'bell'|'failed', caught, bottle, donot, sheet, mins }.
 * What he gets (nitrous agent's contract, docs/polish/CROSS-EDITS.md): inv.nitrous = 6 charges (Mischief13.give), flag n2o.got = 1, chem.heist,
 *   chem.caught, key.prep-room = 1 (he keeps the key: Saturday's prep-room cupboard, opening/mischief.js), chem.sheet. Rep with the crew.
 * This file is the rules and the room as data (node tests use it); the page glue is opening/chemheist.js (the people, StealthKit, the prompts).
 * The room is lab-room's: window.ROOM10 (or the wing handle's ROOM10) when it is there, otherwise today's Room 10 (opening/wing/room10.js).
 * No real chemistry: a cartoon caper. Things are labelled vaguely.
 */
(function (root) {
  'use strict';
  const D = root.Sign13Data = root.Sign13Data || {};
  const { PI, atan2, hypot, min, max } = Math, DEG = PI / 180;
  const CH = root.ChemHeist = root.ChemHeist || {};

  // ---------------------------------------------------------------- the room (wing frame: x east, y north, metres; z the third floor)
  // Today's Room 10 (room10.js R10): x 29.2..33.8, y -8.0..0.28; the door at x 30.3 in the north wall; the prep room the north-east corner
  // (x > 31.9, y > -1.6) with its door at x 32.86; the board on the south wall; benches at y -4.9 and -2.95 (x 30.0..33.3), the
  // demonstration bench in front, his desk in the south-east corner. Everyone stands at the benches, facing the board (south).
  const FALLBACK = {
    z: 8.1, rect: [29.2, -8.0, 33.8, .28],
    door: { x: 30.3, y: -.15, out: [30.3, .9] },
    prep: { rect: [31.95, -1.55, 33.75, .23], door: { x: 32.86, y: -1.6, h: 0 } },
    board: { x: 31.3, y: -7.55, h: PI }, front: { x: 31.0, y: -7.5, h: 0 },
    desk: { x: 33.25, y: -6.75, h: PI / 2, key: [33.72, -6.85, 9.6], sheet: [33.05, -7.55, 8.88] },
    aisles: [[29.65, -5.85], [29.65, -3.9], [29.65, -2.2]],
    seats: [{ id: 'eli', x: 30.75, y: -2.22, h: PI }, { id: 'theo', x: 31.55, y: -2.22, h: PI }, { id: 'hugo', x: 32.5, y: -2.22, h: PI },
      { id: 'ashby', x: 30.75, y: -4.17, h: PI }, { id: 'paige', x: 31.55, y: -4.17, h: PI }, { id: 'wes', x: 32.4, y: -4.17, h: PI }],
    hides: [{ id: 'fume', name: 'by the fume cupboard', rect: [29.5, -6.75, 30.05, -6.2], reveal: 1.2 },
      { id: 'cabinet', name: 'beside the chemicals cabinet', rect: [29.5, -2.2, 29.95, -1.75], reveal: 1.1 },
      { id: 'demo', name: 'behind the demonstration bench', rect: [30.4, -6.3, 32.7, -6.0], reveal: 1.4 }],
    shelves: [{ id: 'n2o', at: [33.45, -.35, 9.3] }, { id: 'donot', at: [32.3, -.05, 9.1] }],
    knock: [{ id: 'front', at: [33.45, -4.9, 9.05] }],
    benches: [[30.0, -5.29, 33.3, -4.51, .92], [30.0, -3.34, 33.3, -2.56, .92], [30.35, -6.95, 32.75, -6.35, .92], [32.85, -7.88, 33.62, -7.05, .76]]
  };
  CH.FALLBACK = FALLBACK;
  // lab-room's ROOM10 (docs/polish/CROSS-EDITS.md, 25 Dec): { lab, prep, store, z, door, prepDoor, storeDoor, altDoor, locked, open(name, on),
  // isOpen(name), take(id), hides, shelves, cupboard, n2o, ledger, key, thackeray: { board, demo, desk, prep }, seats: [[x, y, h, id?]], aisles,
  // knock, areas, sight, sightBoxes, lights }. Read as it is; whatever it leaves out comes from FALLBACK.
  const P3 = v => !v ? null : Array.isArray(v) ? { x: v[0], y: v[1], h: v[2] || 0 } : Object.assign({ h: 0 }, v, v.at && !('x' in v) ? { x: v.at[0], y: v.at[1] } : {});
  const at3 = (v, z) => !v ? null : Array.isArray(v) ? [v[0], v[1], v[2] != null ? v[2] : z] : v.at ? [v.at[0], v.at[1], v.at[2] != null ? v.at[2] : (v.z != null ? v.z : z)] : v.rect ? [(v.rect[0] + v.rect[2]) / 2, (v.rect[1] + v.rect[3]) / 2, v.z != null ? v.z : z] : [v.x, v.y, v.z != null ? v.z : z];
  const SEATIDS = ['eli', 'theo', 'hugo', 'ashby', 'paige', 'wes'];
  /** The room, one shape whichever room is there: lab-room's ROOM10 where it says something, today's room where it doesn't. */
  CH.room = function (W) {
    const R = root.ROOM10 || (W && W.ROOM10) || null, F = FALLBACK, z = R && R.z != null ? R.z : F.z;
    if (!R) {
      const o = JSON.parse(JSON.stringify(F)); o.lab = false;
      o.doors = [{ name: 'prep', x: F.prep.door.x, y: F.prep.door.y, locked: true, seg: [[F.prep.door.x - .46, F.prep.door.y], [F.prep.door.x + .46, F.prep.door.y]] }];
      o.preps = [F.prep.rect]; o.n2o = { at: F.shelves[0].at, stand: [F.shelves[0].at[0] - .45, F.shelves[0].at[1] - .3] };
      o.donot = { at: F.shelves[1].at, stand: [F.shelves[1].at[0], F.shelves[1].at[1] - .5] };
      o.key = { at: F.desk.key, stand: [F.desk.key[0] - .55, F.desk.key[1]] }; o.sheet = { at: F.desk.sheet, stand: [F.desk.sheet[0], F.desk.sheet[1] + .55] };
      o.deskSpot = { x: F.desk.x - .55, y: F.desk.y + .2, h: -PI / 2 };
      return o;
    }
    const T = R.thackeray || {}, o = { lab: true, z, api: R };
    const rectOf = v => !v ? null : Array.isArray(v) ? v.slice(0, 4) : v.rect ? v.rect.slice(0, 4) : null;   // prep/store: [x0,y0,x1,y1] or { rect, door }
    const PR = rectOf(R.prep), SR = rectOf(R.store);
    o.rect = R.lab || R.rect || F.rect;
    o.door = Object.assign({}, F.door, P3(R.door));
    o.board = P3(T.board) || F.board; o.front = P3(T.demo || T.front) || F.front; o.deskSpot = P3(T.desk) || null;
    // the doors the key opens, and the one that opens by itself
    const seg = (d, rects) => {
      if (d.seg) return d.seg; let vert = false;
      for (const r of rects) if (r && (Math.abs(d.x - r[0]) < .25 || Math.abs(d.x - r[2]) < .25)) vert = true;
      for (const r of rects) if (r && (Math.abs(d.y - r[1]) < .25 || Math.abs(d.y - r[3]) < .25)) vert = false;
      return vert ? [[d.x, d.y - .5], [d.x, d.y + .5]] : [[d.x - .5, d.y], [d.x + .5, d.y]];
    };
    const L = R.locked || { prep: true, alt: true, store: false }, rects = [o.rect, PR, SR];
    o.doors = [['prep', R.prepDoor || R.prep && R.prep.door], ['alt', R.altDoor], ['store', R.storeDoor || R.store && R.store.door]].filter(d => d[1]).map(([name, d]) => { const q = P3(d); return { name, x: q.x, y: q.y, locked: L[name] !== false, seg: seg(q, rects) }; });
    o.preps = [PR].filter(Boolean); o.store = SR;
    o.prep = { rect: PR || F.prep.rect, door: o.doors.find(d => d.name === 'prep') || F.prep.door };
    const stand = (v, dflt) => v && v.stand ? { x: v.stand[0], y: v.stand[1] } : dflt;
    o.n2o = R.n2o ? { at: at3(R.n2o, z + 1.2), stand: R.n2o.stand } : null;
    o.donot = R.cupboard ? { at: at3(R.cupboard, z + 1.1), stand: R.cupboard.stand } : null;
    const dk = o.deskSpot || P3(F.desk);
    o.key = R.key ? { at: at3(R.key, z + 1.4), stand: R.key.stand || [dk.x, dk.y], leaf: R.key.leaf } : { at: [dk.x + .35, dk.y, z + 1.2], stand: [dk.x, dk.y] };
    const ds = R.desk && R.desk.sheet ? { at: R.desk.sheet, stand: R.desk.stand } : null;      // Monday's quiz on his desk (lab-room calls it the ledger; the stock ledger is R.stock)
    o.sheet = R.ledger ? { at: at3(R.ledger, z + .8), stand: R.ledger.stand } : ds ? { at: at3(ds.at, z + .8), stand: ds.stand } : null;
    o.lanes = R.lanes || null;
    // places at the benches: [x, y, h, id] or the order SEATIDS
    o.seats = (R.seats || F.seats).map((s, i) => Array.isArray(s) ? { id: s[3] || SEATIDS[i] || 'seat' + i, x: s[0], y: s[1], h: s[2] || PI } : Object.assign({ id: SEATIDS[i] || 'seat' + i }, s));
    o.aisles = R.aisles || null;
    if (!o.aisles) {                                    // down the west side of the benches to the back and up again
      const xs = o.seats.map(s => s.x), ys = o.seats.map(s => s.y), x = Math.min(...xs) - .75;
      o.aisles = [[x, Math.min(...ys) - .4], [x, Math.max(...ys)]];
    }
    o.hides = R.hides || []; o.knock = R.knock || [];
    o.benches = R.benches || null; o.sightBoxes = R.sightBoxes || null; o.areas = R.areas || null; o.sight = R.sight || null; o.lights = R.lights || null;
    o.desk = { x: dk.x, y: dk.y, h: dk.h };
    return o;
  };
  const seat = (R, id) => (R.seats || []).find(s => s.id === id) || null;
  CH.seat = seat;

  // ---------------------------------------------------------------- Mr. Thackeray's lesson: a rhythm you can read
  // board (back turned, 7 s) → front (looking the room over, 5 s) → behind Ashby (checking the work, 6 s) → front (4 s)
  // → board (9 s) → his desk (marking, looking up, 6 s) → behind Wes (5 s) → front. The paths between are the floor's (Stealth's A*). About seventy seconds round; the windows: the board (the desk and the
  // back of the room are his), the back-bench check (his back to the front: the key), the front-bench check (the prep door).
  CH.route = function (R) {
    const b = R.board, f = R.front;
    // he looks at someone's work from behind them: in the lane behind that place (lab-room's lanes; else 0.58 m behind), over the shoulder
    const fwd = s => [Math.sin(s.h == null ? PI : s.h), Math.cos(s.h == null ? PI : s.h)];
    const laneBehind = s => { const f = fwd(s), L = R.lanes ? Object.values(R.lanes) : []; if (L.length && Math.abs(f[1]) > .7) { const c = L.filter(v => (v - s.y) * -f[1] > .2).sort((a, b) => Math.abs(a - s.y) - Math.abs(b - s.y))[0]; if (c != null) return [s.x, c]; } return [s.x - f[0] * .58, s.y - f[1] * .58]; };
    const behind = s => { if (!s) return null; const q = laneBehind(s); return { x: q[0], y: q[1], faceTo: [s.x, s.y], tag: 'check', who: s.id }; };
    const W = (o, more) => Object.assign({}, o, more);
    // the front bench's places (the lane between the benches): the back bench, Eli's, is only walked past when something calls him there
    const back = seat(R, 'ashby') || seat(R, 'paige'), front = seat(R, 'wes') || seat(R, 'paige') || seat(R, 'hugo');
    const r = [W(b, { wait: 7, face: b.h, look: 0, tag: 'board' }), W(f, { wait: 5, face: f.h, look: 34 * DEG, lookPeriod: 4.2, tag: 'front' })];
    const c1 = behind(back); if (c1) r.push(W(c1, { wait: 6 }));
    r.push(W(f, { wait: 4, face: f.h, look: 28 * DEG, lookPeriod: 3.6, tag: 'front' }), W(b, { wait: 9, face: b.h, look: 0, tag: 'board' }));
    const d = R.deskSpot || null, mid = [(R.rect[0] + R.rect[2]) / 2, (R.rect[1] + R.rect[3]) / 2];
    if (d) r.push({ x: d.x, y: d.y, wait: 6, faceTo: mid, look: 20 * DEG, lookPeriod: 5, tag: 'desk' });
    const c2 = behind(front); if (c2) r.push(W(c2, { wait: 5 }));
    r.push(W(f, { wait: 4, face: f.h, look: 34 * DEG, lookPeriod: 4, tag: 'front' }));
    return r;
  };
  // across the bench from Theo, looking at the foam: his back to the board, the desk and the prep door
  CH.fizzSpot = R => { const t = seat(R, 'theo'); if (!t) return null; const f = [Math.sin(t.h == null ? PI : t.h), Math.cos(t.h == null ? PI : t.h)], L = R.lanes ? Object.values(R.lanes) : [];
    let q = [t.x + f[0] * 1.8, t.y + f[1] * 1.8]; if (L.length && Math.abs(f[1]) > .7) { const c = L.filter(v => (v - t.y) * f[1] > 1).sort((a, b) => Math.abs(a - t.y) - Math.abs(b - t.y))[0]; if (c != null) q = [t.x + .15, c]; }
    return { x: q[0], y: q[1], wait: 18, faceTo: [t.x, t.y], tag: 'fizz', temp: 1 }; };

  // what blocks his sight: the benches (low: a crouched boy behind one is hidden), the room's walls are the areas' edges
  CH.sightBoxes = R => R.sightBoxes ? R.sightBoxes.map(b => b.slice()) : (R.benches || []).map(b => [b[0], b[1], b[2], b[3], b[4] != null ? b[4] : .92]);
  CH.hides = R => (R.hides || []).map(h => Object.assign({ reveal: 1.2 }, h, { rect: h.rect.slice() }));
  // his own place (and a step round it) is safe: a boy at his bench is a boy at his bench
  CH.safe = R => { const s = seat(R, 'eli'); return s ? [[s.x - .45, s.y - .4, s.x + .45, s.y + .45]] : []; };
  CH.inRect = (r, x, y) => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3];
  CH.atSeat = (R, p, d) => { const s = seat(R, 'eli'); return !!s && hypot(p.x - s.x, p.y - s.y) < (d || .6); };
  CH.inPrep = (R, p) => (R.preps || [R.prep.rect]).some(r => CH.inRect(r, p.x, p.y));
  CH.inLab = (R, p) => CH.inRect(R.rect, p.x, p.y) || CH.inPrep(R, p) || (!!R.store && CH.inRect(R.store, p.x, p.y));

  // ---------------------------------------------------------------- the stages, the catches
  CH.STAGES = ['key', 'door', 'bottle', 'back'];
  CH.stage = st => !st.key ? 'key' : !st.open ? 'door' : !st.bottle ? 'bottle' : 'back';
  /** What a catch does: 1 a warning, 2 a demerit, 3 sent out. Always back to his place first (StealthKit's checkpoint). */
  CH.policy = n => ({ talk: 'play-chem-caught-' + min(3, n), demerit: n === 2, out: n >= 3 });
  CH.PERIOD = 240;            // real seconds of lesson after the briefing (3:52 to the bell at 4:30)
  CH.MAKEUP = 200;            // make-up work: 5:20 to 6:00
  CH.clock = (t, makeup) => { const a = makeup ? 17 * 60 + 20 : 15 * 60 + 52, b = makeup ? 18 * 60 : 16 * 60 + 30, P = makeup ? CH.MAKEUP : CH.PERIOD; return a + (b - a) * min(1, max(0, t / P)); };
  CH.label = m => { m = Math.floor(m); const h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; };

  /** The result for Play13, from how it went. */
  CH.result = st => {
    const heist = !st.bottle ? 'failed' : st.out ? 'out' : st.door ? 'door' : st.bell ? 'bell' : st.caught ? 'seen' : 'clean';
    const score = { clean: 1, seen: st.caught > 1 ? .7 : .85, door: .75, out: .6, bell: .65, failed: 0 }[heist];
    const G = (CH.words().grade || {}), gname = heist === 'seen' ? (G.seen || 'Seen') + (st.caught > 1 ? ' twice' : ' once') : G[heist] || heist;
    return { score, grade: gname, heist, caught: st.caught | 0, bottle: !!st.bottle, donot: !!st.donot, sheet: !!st.sheet, secs: Math.round(st.t || 0) };
  };

  // ---------------------------------------------------------------- what it gives (weekend.js's reward)
  CH.ITEM = { name: 'Nitrous bottle', text: 'N2O \u00b7 catering grade. N in a race: two shots a race.', kind: 'kit' };
  CH.CHARGES = 6;
  CH.reward = (r, S, slot, preview) => {
    const flag = (k) => S && S.flag ? S.flag(k) : undefined;
    const out = { rep: 0, with: 'crew', why: 'Chemistry', give: {}, set: {}, unlockText: [] };
    if (!r || !r.heist) return out;                                     // a runner with nothing of the heist in it (tests): the clock and the grade only
    if (!preview) { out.set['chem.heist'] = r.heist; out.set['chem.caught'] = (flag('chem.caught') | 0) + (r.caught | 0); }
    if (r.bottle && !flag('n2o.got')) {
      out.give.nitrous = CH.CHARGES; out.set['n2o.got'] = 1; out.set['key.prep-room'] = 1;
      out.rep += r.heist === 'clean' ? 6 : 4; out.unlockText.push((CH.words().got) || 'Nitrous \u00b7 six shots \u00b7 N in a race');
    }
    if (r.donot && !flag('chem.donot')) { out.give['kit-stink'] = 2; out.set['chem.donot'] = 1; out.unlockText.push('Two stink bombs, from the box marked DO NOT'); }
    if (r.sheet && !flag('chem.sheet')) { out.rep += 3; out.set['chem.sheet'] = 1; out.unlockText.push('Monday\u2019s answers, by heart'); }
    return out;
  };

  // ---------------------------------------------------------------- words (play-design's: systems/dialogue-play.js from writing/play)
  CH.words = () => (D.playWords && D.playWords['play-chem']) || {};
  CH.talk = id => (D.dialogue && D.dialogue[id]) || null;
  CH.barks = id => { const B = D.barks && D.barks[id]; return (Array.isArray(B) ? B : (B && B.barks) || []).filter(b => b && b.who && b.text); };
  CH.SURNAME = { hugo: 'Lindqvist', paige: 'Kendrick', wes: 'Calloway', ashby: 'Ashby', theo: 'Park' };
  /** The check line for a student, by surname. */
  CH.checkLine = id => { const n = CH.SURNAME[id], L = CH.barks('play-chem-check'); return (n && L.find(b => b.text.indexOf(n) >= 0)) || L[0] || null; };
  // the people in the room: [seat id, look, label]. Mr. Thackeray: a look of his own if the cast has one, else made up from the cast's parts
  CH.PEOPLE = [['theo', 'theo', 'THEO'], ['hugo', 'hugo', 'HUGO'], ['ashby', 'ashby', 'ASHBY'], ['paige', 'paige', 'PAIGE'], ['wes', 's11', 'WES']];
  CH.MAKEUP_PEOPLE = ['theo', 'hugo'];

  if (typeof module !== 'undefined' && module.exports) module.exports = CH;
})(typeof window !== 'undefined' ? window : globalThis);
