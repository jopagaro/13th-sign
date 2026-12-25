/* stealth/girlshouse.js · The 13th Sign · Whitcombe House after lights out (mischief, 24 Dec 2026; docs/design/WEEKEND-PLAY.md §6). window.GirlsHouse
 *
 * Curfew comedy and stealth, nothing else: no peeping, nobody undressed, no girl's room ever entered. Charlie has written Vera's friend a
 * note ("Whichever one. Vera'll know.") and it goes under Vera's door, upstairs, at the end of the corridor, by the fire-escape window.
 * Whitcombe is across the west lawn from North Hall (opening/outbuildings/yard.js: x -76.5..-60.5, y -12..14, the porch on the lawn front at
 * y 1). Miss Rook, Whitcombe's housemistress, has gone across to play bridge with Mrs. Caldwell and comes back early ("Mrs. Caldwell
 * cheats."), then does her round of the lawn side with a lantern; she hears a floorboard from two floors away. Gravel is loud, grass is not;
 * crouched behind a bench, along the yew hedge or in the ivy he is hidden; a coin (G) sends her to look.
 * Built here (the outside): the lawn, Miss Rook's round, the hides, the catches. The three ways in are real doors and a window, walked through
 * with no cut (opening/whitcombe/join.js, whitcombe/yard.js): the front door in the porch; the boot room's door in the north gable, which
 * Ashby's keys open (steal13.js / Fight13.runs); the fire escape up the north gable to the corridor's far window. Once he is in, Miss Rook
 * has gone in too (GirlsHouse.enter: her lawn round stops) and the inside is join.js's (stealth/whitcombe.js): the note goes under No. 12
 * (play-vera-door, GirlsHouse.deliver), and he comes out any way he likes.
 * Caught on the lawn (§6.5): play-design's play-caught-rook, then play-caught-rook-caldwell, a demerit, and he is back on the walk by North Hall.
 * Caught inside: join.js (caught-rook: Mrs. Caldwell's lines when he is home; caught-sloane). The window goes on either way. Done:
 * `sneak.whitcombe` = 'delivered' | 'caught-rook' | 'caught-sloane', `whitcombe.way` = 'front' | 'fire' | 'back'. No reputation changes (§6.6).
 * Mr. Briggs's out-of-bounds round (opening/play.js) and this never run at once: his round stands still while GirlsHouse.active(), and the
 * sneak does not start while he is walking Eli back.
 *
 *   GirlsHouse.offer(page)       Charlie's note in his pocket and Miss Rook out on the lawn (opening/mischief.js calls it: Friday from 9:30 PM,
 *                                house time, once Charlie's note has been said yes to in Room 207: flag `note.yes` from play-note-ask)
 *   GirlsHouse.start(page)       the sneak itself (offer() starts it when he steps onto the lawn or the walk)
 *   GirlsHouse.step(dt)          every frame while offered · GirlsHouse.stop() · GirlsHouse.state: '' | 'offered' | 'out' | 'in' | 'back' | 'done'
 *   GirlsHouse.enter(way)        he is inside (join.js) · GirlsHouse.active(): the sneak is under way ('out', 'in' or 'back')
 *   GirlsHouse.AREA, HIDES, ROUND, LIGHTS, LOUD, CHECKPOINTS, FIRE, BACKDOOR: the set-up as data (node tests run it with Stealth alone)
 * page: as stealth/kit.js wants it, plus boxes() (the yard's BOXES).
 */
(function (root) {
  'use strict';
  const { PI, hypot } = Math, DEG = PI / 180;
  const S13 = () => root.Sign13;
  const M = () => root.Mischief13;

  // ---------- the place (yard frame: x east, y north, metres from the armillary)
  const AREA = [[-60.2, -14.8, -38.6, 28.7], [-43, -40.1, -38.6, 29], [-73.0, 14.35, -60.0, 17.6]];   // the west lawn, the gravel walk up North Hall's west side, along the north gable
  const REGION = [-77, -16, -38, 30];                                          // where the sneak is on
  const HOUSE = [-76.5, -12, -60.5, 14];
  const FIRE = { at: [-72.7, 15.4], face: PI / 2 };                             // the foot of the fire escape, at the west end of the north gable (whitcombe/yard.js)
  const BACKDOOR = { at: [-62.6, 14.7], face: PI };                             // the boot room's door in the north gable
  const FRONT = { at: [-59.9, 1.0], face: -PI / 2 };                            // the porch
  const HIDES = [
    { id: 'bench-e', name: 'behind the bench', rect: [-50.05, -1.5, -47.95, -.72], reveal: 2.0 },
    { id: 'bench-w', name: 'behind the far bench', rect: [-56.05, -1.5, -53.95, -.72], reveal: 2.0 },
    { id: 'hedge', name: 'along the yew hedge', rect: [-59.9, 26.55, -44.1, 27.4], reveal: 2.2 },          // in front of the border under the hedge
    { id: 'ivy', name: 'in the ivy', rect: [-60.15, 13.2, -58.9, 14.7], reveal: 1.6 },
    { id: 'bay-s', name: 'in the shadow of the bay', rect: [-59.15, 7.7, -58.25, 9.45], reveal: 1.6 }
  ];
  const LIGHTS = [
    { rect: [-60.2, -14.8, -38.6, 28.7], level: .26 },
    { rect: [-43.2, -40.1, -38.6, 29], level: .42 },
    { rect: [-47.2, .6, -39.8, 7.4], level: .74 },                             // the lamp by the walk (-43.5, 4)
    { rect: [-61, -.4, -55.4, 6.6], level: .82 },                              // the lamp by the porch (-58.6, 3.2) and the porch lantern
    { rect: [-59.2, 9.6, -56.9, 13.0], level: .55 },                           // the lit window's spill
    { rect: [-59.9, 26.55, -44.1, 27.4], level: .12 }                          // under the hedge
  ];
  const LOUD = [{ rect: [-43.15, -40.1, -38.6, 29], walk: 5.2, run: 11 }, { rect: [-60.6, -.6, -57.6, 2.6], walk: 4.6, run: 10 }];   // gravel; the porch flags
  // Mrs. Finch's round, about a minute: the porch, out along the south front to look over the lawn, past the benches, up to the lit window
  // (she checks it, her back to the lawn), back to the porch
  const ROUND = [
    { x: -58.1, y: 1.0, wait: 5, face: PI / 2, look: 26 * DEG, lookPeriod: 4, tag: 'porch' },
    { x: -57.6, y: -6.4 },
    { x: -52.6, y: -9.2, wait: 3.2, face: PI / 2 - .35, look: 22 * DEG, lookPeriod: 3.5, tag: 'lawn' },
    { x: -51.6, y: .4 },
    { x: -56.6, y: 5.2 },
    { x: -57.3, y: 9.7 },
    { x: -57.15, y: 12.3, wait: 4.5, face: -PI / 2, look: 10 * DEG, lookPeriod: 4, tag: 'window' },
    { x: -57.3, y: 9.7 },
    { x: -58.1, y: 4.6 }
  ];
  const CHECKPOINTS = [
    { id: 'walk', zone: () => true, p: [-41.2, 2.6, -PI / 2, 0] },
    { id: 'bench', zone: p => p.x > -50.1 && p.x < -47.9 && p.y > -1.55 && p.y < -.7, p: [-49, -1.12, -PI / 2, 1] },
    { id: 'hedge', zone: p => p.x < -52 && p.y > 26.5, p: [-55.5, 27.0, PI, 1] }
  ];
  // Miss Rook's barks while she looks (drafts; play-design's caught line is "Wrong house, Mr. Ophiuchus.")
  const BARKS = { notice: ['Hm?'], heard: ['That was a floorboard.', 'Gravel.'], backup: [''], seen: ['Wrong house, Mr. Ophiuchus.'],
    search: ['I can hear you breathing.', 'Bursar? Is that you?'], lost: ['Foxes.'], dismiss: ['Foxes.', 'Hm.'], caught: [''] };
  // the words: play-design's talks when the page has systems/dialogue-play.js; else these stand-ins (mostly theirs, from writing/play)
  const ROOK = 'MISS ROOK';
  const TALK = id => { const D = root.Sign13Data; return (D && D.dialogue && D.dialogue[id]) || null; };
  const LINES = {
    text: ['BRO. THE NOTE. UNDER HER DOOR. UPSTAIRS. THE END', 'ROOK\u2019S BACK FROM BRIDGE. SHE CAN HEAR A SOCK'],                 // drafts (Charlie, if the note talk hasn't played)
    caught: [[ROOK, 'Mr. Ophiuchus.'], ['ELI', 'Miss Rook.'], [ROOK, 'North Hall is that way. It hasn\u2019t moved since 1912.'], [ROOK, 'I\u2019ll telephone ahead. So they can put the kettle on.']],
    caldwell: [['MRS. CALDWELL', 'Whitcombe telephoned.'], ['ELI', 'I was returning something.'], ['MRS. CALDWELL', 'You were delivering something. I know Mr. Whitmore\u2019s handwriting.'], ['MRS. CALDWELL', 'Bed, Mr. Ophiuchus.']],
    door: [['', 'V. MORETTI on a card. No light under the door. The hook beside it, where a helmet would hang, is empty.'], ['', 'The note goes under. It doesn\u2019t come back out.']],
    noKey: 'Locked. Obviously.',
    tip: '<b>C</b>Crouch \u00b7 grass is quiet, gravel is not \u00b7 keep out of Miss Rook\u2019s lantern',
    home: 'Back across the lawn to North Hall'
  };
  const inR = (r, x, y) => x > r[0] && x < r[2] && y > r[1] && y < r[3];
  // what blocks her sight: the page's own blockers on the lawn; benches and railings are low, everything else stands to the roof
  function sightBoxes(boxes) {
    const out = [[-60.5, 28.6, -43.1, 29.4, 1.7], [-39.4, 28.6, -34.5, 29.4, 1.7]];
    for (const b of boxes || []) {
      if (b[2] < REGION[0] - 2 || b[0] > REGION[2] + 2 || b[3] < REGION[1] - 2 || b[1] > REGION[3] + 2) continue;
      const x0 = b[0] + .2, y0 = b[1] + .2, x1 = b[2] - .2, y1 = b[3] - .2, w = x1 - x0, h = y1 - y0; if (w < .2 || h < .2) continue;
      const long = max2(w, h) / Math.max(.01, Math.min(w, h)) > 2.4 && w * h < 3;
      out.push(long ? [x0, y0, x1, y1, .9] : [x0, y0, x1, y1]);
    }
    return out;
  }
  const max2 = (a, b) => a > b ? a : b;
  function config(page, extra) {
    const boxes = (page.boxes ? page.boxes() : []).filter(b => b[2] > REGION[0] - 3 && b[0] < REGION[2] + 3 && b[3] > REGION[1] - 3 && b[1] < REGION[3] + 3);
    return Object.assign({ name: 'whitcombe', scene: 'yard', areas: AREA, boxes, sightBoxes: sightBoxes(boxes), hides: HIDES.map(h => Object.assign({}, h)), lights: LIGHTS, ambient: .26,
      loud: LOUD, checkpoints: CHECKPOINTS, coins: 3, tip: LINES.tip,
      guards: [{ who: 'rook', id: 'rook', name: 'Miss Rook', look: GH.LOOK, x: ROUND[0].x, y: ROUND[0].y, h: ROUND[0].face, route: ROUND.map(w => Object.assign({}, w)), loop: 'loop',
        range: 10, half: 50 * DEG, torch: { range: 8.5, half: 22 * DEG }, walkSpeed: .9, tNear: .4, tFar: 2.4, barks: BARKS }],
      caught: () => { const a = TALK('play-caught-rook'), b = TALK('play-caught-rook-caldwell'); return (a ? a.map(l => [l.who, l.text]) : LINES.caught).concat(b ? b.map(l => [l.who, l.text]) : LINES.caldwell); },
      onCaught: (g, n) => { const X = M(); if (X) X.demerit(1, 'Whitcombe after lights out'); flag('sneak.whitcombe', 'caught-rook'); flag('gh.caught', n); } }, extra);
  }

  const GH = root.GirlsHouse = { state: '', run: null, AREA, REGION, HOUSE, FIRE, BACKDOOR, FRONT, HIDES, LIGHTS, LOUD, ROUND, CHECKPOINTS, LINES, config, sightBoxes,
    LOOK: 'rook' };      // Miss Rook's own look: the cast's Celia Thayer model, in castkit's teachers' set (opening/people/cast/t); the page falls back to 'sinclair'
  let page = null, rook = null;
  const flag = (k, v) => { const S = S13(); if (!S) return undefined; return v === undefined ? S.flag(k) : S.flag(k, v); };
  GH.offer = function (pg) {
    if (GH.state || flag('sneak.whitcombe') === 'delivered' || flag('gh.done')) return false;
    page = pg; GH.state = 'offered';
    const S = S13();
    if (S && S.phone && !flag('note.yes') && !flag('gh.texted')) { flag('gh.texted', 1); let t = 600; for (const l of LINES.text) { const x = l; setTimeout(() => S.phone.receive('charlie', x), t); t += 2200; } }
    const X = M(); if (X && !X.has('note')) { X.item('note', { name: 'Charlie\u2019s note', text: 'To Vera\u2019s friend. In capitals. Don\u2019t read it.', kind: 'loot' }); X.quietToast = 1; X.give('note'); X.quietToast = 0; }
    return true;
  };
  GH.start = function (pg) {
    page = pg || page; if (!page || GH.run) return GH.run;
    GH.run = root.StealthKit.start(page, config(page));
    rook = GH.run.chars.rook || null;
    if (rook) Object.assign(rook, { mfight: false, mcrowd: false, mlabel: 'Miss Rook', mname: 'rook', mrole: 'staff', who: ROOK });
    GH.state = 'out';
    const X = M();
    // she is back early from bridge (§6.3): Sloane and Miss Rook at the porch, overheard across the lawn
    const back = TALK('play-rook-back'); if (X && back && !flag('gh.rookBack')) { flag('gh.rookBack', 1); let t = 400; for (const l of back) if (l && l.who && l.text) { const q = l; setTimeout(() => { if (!GH.inHouse()) X.say(q.who, q.text, 1500 + q.text.length * 40); }, t); t += 1900 + l.text.length * 40; } }
    // the ways in are walked (whitcombe/join.js): a marker at the fire escape's foot says where the quiet one is
    if (X) X.mark('gh-fire', { kind: 'item', at: () => GH.state === 'out' ? [FIRE.at[0], FIRE.at[1], 1.6] : null, color: '#f3d98a' });
    return GH.run;
  };
  GH.held = () => !!(GH.run && GH.run.sim && GH.run.sim.caught);
  GH.active = () => GH.state === 'out' || GH.state === 'in' || GH.state === 'back';
  GH.inHouse = () => !!(root.WhitJoin && root.WhitJoin.on && (root.WhitJoin.inside || (page && page.scene() === 'hall')));
  // he is in (join.js): Miss Rook has gone in before him, so her lawn round is over
  GH.enter = function (way) {
    if (GH.run) { GH.run.stop(); GH.run = null; }
    if (rook && page && page.despawn) page.despawn(rook); rook = null;
    const X = M(); if (X) { X.mark('gh-fire'); X.hint(''); }
    if (GH.state === 'out' || GH.state === 'offered') GH.state = 'in';
    GH.inHouseWas = 1; flag('whitcombe.in', way);
  };
  // Mr. Briggs walking him back to the quad (opening/play.js's round): the sneak waits until he has been let go
  const briggsBusy = () => { const o = root.PlayNight && root.PlayNight.ob; return !!(o && (o.caught || o.walk)); };
  async function deliver(how) {
    const X = M(), S = S13(); if (X) X.take('note');
    GH.state = 'back'; flag('gh.done', how); flag('sneak.whitcombe', 'delivered'); flag('whitcombe.way', how);
    if (X) X.mark('gh-fire');
    const t = TALK('play-vera-door') || LINES.door.map(([who, text]) => ({ who, text }));
    if (S && S.dialogue) { try { await S.dialogue.play(t); } catch (e) { /* */ } }
    if (X) X.toast('Delivered', GH.inHouse() ? 'Out \u00b7 any way you like' : LINES.home);
  }
  GH.deliver = deliver;
  GH.step = function (dt) {
    if (!GH.state || GH.state === 'done' || !page) return;
    const p = page.player(); if (!p) return;
    const yard = page.scene() === 'yard', inside = yard && inR(REGION, p.x, p.y), house = GH.inHouse();
    if (GH.state === 'offered') { if (inside && !briggsBusy()) GH.start(); else return; }
    if (GH.run && !house) GH.run.step(dt);
    const X = M();
    if (X && yard) X.hint(GH.state === 'out' && inside && GH.run ? '<b>C</b>Crouch<b>G</b>Coin' : '');
    if (GH.state === 'back' && yard && p.x > -43.2 && !GH.held()) { GH.state = 'done'; GH.stop(true); home(); }
    if (GH.active() && !yard && !house) GH.stop();     // indoors anywhere else (North Hall): it's over (the note stays in his pocket if he never went)
  };
  // home from a catch inside by Miss Rook: Mrs. Caldwell at North Hall, who has had the telephone call (§6.5)
  function home() {
    if (flag('sneak.whitcombe') !== 'caught-rook' || flag('gh.caldwell') || !GH.inHouseWas) return;
    flag('gh.caldwell', 1); const S = S13(), b = TALK('play-caught-rook-caldwell');
    if (S && S.dialogue && b) S.dialogue.play(b).catch(() => {});
  }
  GH.stop = function (keep) {
    if (GH.run) GH.run.stop(); GH.run = null;
    const X = M(); if (X) { X.mark('gh-fire'); X.hint(''); }
    if (rook && !keep) { rook.v = 0; }
    if (GH.state !== 'done') GH.state = flag('gh.done') ? 'done' : '';
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = GH;
})(typeof window !== 'undefined' ? window : globalThis);
