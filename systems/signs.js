/* signs.js · The 13th Sign · hidden zodiac signs to collect (fun-extras, 24 Dec).
 *
 * Thirteen small gold marks (twelve and one older than the rest), hidden around the school and Friday night's places.
 * Walk up to one and press E: Eli's thought (Interact13's line), a chime, a card, and the phone's Signs page fills in. Needs
 * systems/marks13.js (the marks, the card) and systems/interact13.js (the E prompt) on the page; the count and the phone page work with sign13.js alone.
 *
 * Saved in the Sign13 save as flags: `sign.<id>` = 1 (they survive new missions: only goal./dlg./sms./once. flags are cleared).
 *   Signs13.count() · Signs13.found(id) · Signs13.list (the 13, in phone order) · Signs13.SPOTS (where they are) · Signs13.collect(id)
 *   window event 'sign13:sign' ({ detail: { id, count } }) when one is found.
 * Phone: Menu → "Signs n/13" (Sign13.phone.screens.signs; up/down picks one; shows where it was found).
 *
 * On screen they are only ever "marks" (writing/VOICE.md bans zodiac, sign, horoscope and the names); ids stay internal.
 * Placement rules: each is a spot a player can find by looking (behind, under, on top of something), never in the 3:30 AM sneak (fun-sneak)
 * and never where E already does something. The thirteenth stays vague: Elysium's reveal (writing/sunday) must land on its own.
 */
(function () {
  'use strict';
  if (window.Signs13) return;
  const PI = Math.PI;

  // ------------------------------------------------------------ the glyphs: strokes in a 1x1 box centred on 0,0, y down
  const G = {
    aries(g) { g.moveTo(0, .45); g.lineTo(0, -.08); g.moveTo(0, -.02); g.bezierCurveTo(-.04, -.46, -.44, -.46, -.4, -.16); g.moveTo(0, -.02); g.bezierCurveTo(.04, -.46, .44, -.46, .4, -.16); },
    taurus(g) { g.moveTo(.25, .17); g.arc(0, .17, .25, 0, PI * 2); g.moveTo(-.42, -.42); g.bezierCurveTo(-.32, -.02, .32, -.02, .42, -.42); },
    gemini(g) { g.moveTo(-.17, -.33); g.lineTo(-.17, .33); g.moveTo(.17, -.33); g.lineTo(.17, .33); g.moveTo(-.4, -.43); g.quadraticCurveTo(0, -.26, .4, -.43); g.moveTo(-.4, .43); g.quadraticCurveTo(0, .26, .4, .43); },
    cancer(g) { g.moveTo(-.08, -.12); g.arc(-.2, -.12, .12, 0, PI * 2); g.moveTo(-.2, -.24); g.quadraticCurveTo(.16, -.38, .42, -.16); g.moveTo(.32, .12); g.arc(.2, .12, .12, 0, PI * 2); g.moveTo(.2, .24); g.quadraticCurveTo(-.16, .38, -.42, .16); },
    leo(g) { g.moveTo(-.06, .12); g.arc(-.2, .12, .14, 0, PI * 2); g.moveTo(-.08, .04); g.bezierCurveTo(-.22, -.52, .36, -.52, .2, -.04); g.bezierCurveTo(.1, .26, .2, .44, .42, .34); },
    virgo(g) { g.moveTo(-.4, -.32); g.lineTo(-.4, .36); g.moveTo(-.4, -.2); g.quadraticCurveTo(-.26, -.4, -.13, -.2); g.lineTo(-.13, .36); g.moveTo(-.13, -.2); g.quadraticCurveTo(.01, -.4, .14, -.2); g.lineTo(.14, .24); g.bezierCurveTo(.14, .46, .44, .32, .36, .06); g.bezierCurveTo(.3, -.06, .12, .06, .22, .42); },
    libra(g) { g.moveTo(-.43, .3); g.lineTo(.43, .3); g.moveTo(-.43, .1); g.lineTo(-.17, .1); g.bezierCurveTo(-.27, -.4, .27, -.4, .17, .1); g.lineTo(.43, .1); },
    scorpio(g) { g.moveTo(-.42, -.3); g.lineTo(-.42, .32); g.moveTo(-.42, -.18); g.quadraticCurveTo(-.28, -.38, -.15, -.18); g.lineTo(-.15, .32); g.moveTo(-.15, -.18); g.quadraticCurveTo(-.01, -.38, .12, -.18); g.lineTo(.12, .26); g.quadraticCurveTo(.16, .4, .4, .3); g.moveTo(.26, .18); g.lineTo(.41, .3); g.lineTo(.28, .42); },
    sagittarius(g) { g.moveTo(-.4, .4); g.lineTo(.4, -.4); g.moveTo(.06, -.4); g.lineTo(.4, -.4); g.lineTo(.4, -.06); g.moveTo(-.24, -.06); g.lineTo(.06, .24); },
    capricorn(g) { g.moveTo(-.44, -.26); g.lineTo(-.24, .3); g.lineTo(-.04, -.3); g.lineTo(.07, .2); g.bezierCurveTo(.11, .44, .43, .4, .39, .14); g.bezierCurveTo(.35, -.06, .1, -.01, .12, .2); g.quadraticCurveTo(.12, .42, -.06, .46); },
    aquarius(g) { for (const y of [-.12, .16]) { g.moveTo(-.43, y + .06); g.lineTo(-.215, y - .08); g.lineTo(0, y + .06); g.lineTo(.215, y - .08); g.lineTo(.43, y + .06); } },
    pisces(g) { g.moveTo(-.38, -.43); g.quadraticCurveTo(-.04, 0, -.38, .43); g.moveTo(.38, -.43); g.quadraticCurveTo(.04, 0, .38, .43); g.moveTo(-.36, 0); g.lineTo(.36, 0); },
    // the thirteenth: a staff with a snake across it, as it was cut, and nothing written beside it
    thirteenth(g) { g.moveTo(-.3, -.04); g.lineTo(-.3, .2); g.quadraticCurveTo(-.3, .42, 0, .42); g.quadraticCurveTo(.3, .42, .3, .2); g.lineTo(.3, -.04); g.moveTo(-.44, -.2); g.bezierCurveTo(-.27, -.44, -.11, -.44, 0, -.2); g.bezierCurveTo(.11, .04, .27, .04, .44, -.2); }
  };
  // phone order. On screen they are only "marks" and what they look like: writing/VOICE.md "Never" bans the words zodiac, sign,
  // horoscope and every sign's name, and nothing may announce the theme (the reveal is Sunday's). `name`: what Eli sees.
  const LIST = [
    { id: 'aries', name: 'Two horns' }, { id: 'taurus', name: 'A ring with horns' }, { id: 'gemini', name: 'Two pillars' },
    { id: 'cancer', name: 'Two curls' }, { id: 'leo', name: 'A loop and a tail' }, { id: 'virgo', name: 'An M with a loop' },
    { id: 'libra', name: 'A level' }, { id: 'scorpio', name: 'An M with a sting' }, { id: 'sagittarius', name: 'An arrow' },
    { id: 'capricorn', name: 'A V and a curl' }, { id: 'aquarius', name: 'Two waves' }, { id: 'pisces', name: 'Back to back' },
    { id: 'thirteenth', name: 'Not like the others' }
  ];

  // ------------------------------------------------------------ where they are (Friday first)
  // page/scene as in interact.js; at: the mark (metres, Z up); face: heading it faces (0 = +Y, PI/2 = +X) or 'up'/'down'; floor: the height
  // he stands at; r: reach; where: the phone's words once found; line: Eli's one thought on the card. steps: the mission steps it can be found
  // in (none: any time the page is up, and always when the page is opened on its own).
  const SCHOOL = ['hall', 'room', 'sneak', 'courtyard', 'sat-morning', 'sat-quad', 'bt-card', 'bt-out', 'sun-car-park', 'gates', 'late-for-class'];
  const SPOTS = [
    // the school (opening/): the quad ('yard'), the tower stair ('wing'), North Hall ('hall'), Room 207 ('room')
    { sign: 'aries', page: 'opening', scene: 'yard', at: [-.42, 0, .78], face: -PI / 2, clear: 1.7, r: 2.5, where: 'The quad, the sundial\'s plinth', line: 'Right in the middle of the quad. Bold.' },
    { sign: 'taurus', page: 'opening', scene: 'yard', at: [-2.88, -6.45, .32], face: PI / 2, clear: .7, where: 'The quad, the planter by the south path', line: 'Somebody had a lot of time and a key.' },
    { sign: 'gemini', page: 'opening', scene: 'yard', at: [-6.5, 23.4, 1.1], face: PI, clear: .6, where: 'The quad, the old door on the north side', line: 'Cut into the door. Somebody waited out here a long time.' },
    { sign: 'cancer', page: 'opening', scene: 'yard', at: [0, -17.4, 3.0], face: 0, r: 1.8, size: .36, where: 'The arch to the car park, the keystone', line: 'Looking up is free.' },
    { sign: 'libra', page: 'opening', scene: 'wing', at: [27.4, 4.96, 9.85], face: 0, floor: 8.1, where: 'The tower stair, the Captains\' board', line: 'Captain of the School, 1987. And this, in the corner.' },
    { sign: 'leo', page: 'opening', scene: 'hall', at: [-4.0, 6.5, 1.15], face: PI, r: 1.8, where: 'North Hall, the landing, by the clock', line: 'Next to the clock. It\'s been wrong since about 1960.' },
    { sign: 'virgo', page: 'opening', scene: 'room', at: [1.76, 4.6, 1.55], face: PI / 2, r: 1.9, where: 'Room 207, the race poster', line: 'Drawn on the track map. Somebody\'s idea of a shortcut.' },
    // Altair (altair-one/: 'street' outside, 'club' in)
    { sign: 'scorpio', page: 'altair', scene: 'street', at: [9.93, 21, .5], face: -PI / 2, where: 'Outside Altair, low by the queue', line: 'Somebody in the queue got bored. Months ago.' },
    { sign: 'sagittarius', page: 'altair', scene: 'street', at: [-8.93, 26, 1.3], face: PI / 2, where: 'Across the street from Altair', line: 'Aimed at the door across the road. Fair.' },
    { sign: 'capricorn', page: 'altair', scene: 'club', at: [1.47, 8.94, .5], face: -PI / 2, where: 'Altair, low on the front of the bar', line: 'Down by the foot rail. Where nobody looks.' },
    // Siberia
    { sign: 'aquarius', page: 'siberia', scene: 'siberia', at: [.93, -8, 1.6], face: -PI / 2, clear: .9, where: 'Siberia, the way in, by the fuse box', line: 'Sprayed, not carved. Different crowd.' },
    { sign: 'pisces', page: 'siberia', scene: 'siberia', at: [5.9, 18.6, .5], face: -PI / 2, r: 1.7, where: 'Siberia, through the cage by the machines', line: 'Back to back, not talking. Like Julian and the truth.' },
    { sign: 'thirteenth', page: 'siberia', scene: 'siberia', at: [-.93, -4.4, .3], face: PI / 2, clear: .9, where: 'Siberia, the way in, down by the floor', line: 'Cut deeper than the others. Older.' }
  ];
  SPOTS.forEach(s => { if (!s.steps && s.page === 'opening') s.steps = SCHOOL; });
  SPOTS.forEach(s => { if (!s.steps && s.page === 'altair') s.steps = ['altair-street', 'altair', 'leaving']; });
  SPOTS.forEach(s => { if (!s.steps && s.page === 'siberia') s.steps = ['siberia', 'going-home']; });

  const S13 = () => window.Sign13;
  const found = id => { const S = S13(); return !!(S && S.flag && S.flag('sign.' + id)); };
  const count = () => LIST.filter(s => found(s.id)).length;
  const info = id => LIST.find(s => s.id === id);
  const spotOf = id => SPOTS.find(s => s.sign === id);
  const stepNow = () => { const S = S13(); try { return S && S.mission && S.mission.here && S.mission.step() ? S.mission.step().id : ''; } catch (e) { return ''; } };

  function collect(id) {
    const S = S13(); if (!S || found(id)) return false;
    S.flag('sign.' + id, 1); try { S.save(); } catch (e) { /* saved with the next save */ }
    const n = count(), L = info(id), I = window.Marks13;
    if (I) {
      I.chime();
      const first = n === 1;
      I.toast({ title: 'A mark · ' + n + ' of ' + LIST.length, sub: L.name,
        line: first ? 'Tab · Menu · Marks' : '', icon: (q, s) => icon(q, s, id, 1), ms: first ? 5200 : 3800 });
    }
    if (typeof CustomEvent === 'function' && window.dispatchEvent) try { window.dispatchEvent(new CustomEvent('sign13:sign', { detail: { id, count: n } })); } catch (e) { /* old engine */ }
    return true;
  }

  // ------------------------------------------------------------ drawing
  function stroke(g, id, w, col) { g.beginPath(); G[id](g); g.lineWidth = w; g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); }
  // the card's icon: a gold seal
  function icon(q, s, id, k) {
    q.save(); q.translate(s / 2, s / 2); q.scale(s * .8, s * .8);
    q.beginPath(); q.arc(0, 0, .5, 0, PI * 2); q.fillStyle = 'rgba(40,30,8,.9)'; q.fill(); q.lineWidth = .035; q.strokeStyle = '#d2ab52'; q.stroke();
    q.scale(.7, .7); stroke(q, id, .1, k ? '#f3d98a' : '#6c6040'); q.restore();
  }
  // in the world: a small gold medallion cut into the surface, with a glint now and then so an eye going past catches it
  function mark(id) {
    return function (g, it, k, t) {
      const got = found(id), a = k * (got ? .4 : 1);
      g.globalAlpha = a;
      g.beginPath(); g.arc(0, 0, .5, 0, PI * 2); g.fillStyle = 'rgba(20,14,4,.42)'; g.fill(); g.lineWidth = .035; g.strokeStyle = 'rgba(210,171,82,.85)'; g.stroke();
      g.save(); g.scale(.72, .72); g.translate(.02, .03); stroke(g, id, .11, 'rgba(0,0,0,.55)'); g.translate(-.02, -.03); stroke(g, id, .095, got ? '#a08850' : '#f3d98a'); g.restore();
      if (!got) {
        const ph = (t * .42 + (it.seed || 0)) % 1, s = Math.max(0, 1 - Math.abs(ph - .5) * 9);      // a glint for about a quarter of a second in every 2.4
        if (s > 0) { g.globalAlpha = a * s; g.fillStyle = '#fff6d8'; g.beginPath(); const x = .28, y = -.3, r = .32 * s, w = .05;
          g.moveTo(x, y - r); g.lineTo(x + w, y - w); g.lineTo(x + r, y); g.lineTo(x + w, y + w); g.lineTo(x, y + r); g.lineTo(x - w, y + w); g.lineTo(x - r, y); g.lineTo(x - w, y - w); g.closePath(); g.fill(); }
      }
      g.globalAlpha = 1;
    };
  }

  // ------------------------------------------------------------ the phone's page
  const STAR = ['....#....', '...###...', '#########', '.#######.', '..#####..', '.##...##.', '##.....##'];
  function phone() {
    const S = S13(); if (!S || !S.phone || S.phone._signs) return; const P = S.phone; P._signs = 1;
    const items = P.items;
    P.items = function () {
      const sc = P.screen(), r = items.apply(P, arguments);
      if (sc && sc.name === 'menu') { const i = Math.max(0, r.findIndex(x => x.id === 'save')); r.splice(i, 0, { id: 'signs', label: 'Marks ' + count() + '/' + LIST.length, glyph: STAR }); }
      if (sc && sc.name === 'signs') return LIST;
      return r;
    };
    if (P.screens) P.screens.signs = drawPhone;
  }
  function drawPhone(L, sc) {
    const { rect, text, titleBar, softKeys, wrap, COL, LW } = L, g = L.g; sc.sel = sc.sel || 0;
    titleBar('Marks');
    const cols = 5, cw = 22, x0 = Math.round((LW - cols * cw) / 2), y0 = 27;
    LIST.forEach((s, i) => {
      const cx = x0 + (i % cols) * cw, cy = y0 + Math.floor(i / cols) * cw, sel = i === sc.sel, got = found(s.id);
      if (sel) { rect(cx, cy, cw - 1, cw - 1, COL.gold); rect(cx + 1, cy + 1, cw - 3, cw - 3, COL.bar); }
      else rect(cx + 1, cy + 1, cw - 3, cw - 3, got ? '#1d2550' : '#0b1230');
      if (got) { g.save(); g.translate(cx + (cw - 1) / 2, cy + (cw - 1) / 2); g.scale(14, 14); stroke(g, s.id, .13, sel ? COL.goldHi : COL.gold); g.restore(); }
      else text('?', cx + (cw - 1) / 2, cy + 7, sel ? COL.goldHi : '#34407a', { align: 'center', bold: true });
    });
    const s = LIST[sc.sel], got = found(s.id), sp = spotOf(s.id); let y = y0 + 3 * cw + 3;
    rect(4, y - 2, LW - 8, 1, COL.line);
    text(got ? s.name : 'Not found yet', 5, y + 1, got ? COL.goldHi : COL.dim, { bold: true }); y += 11;
    const words = got ? (sp ? sp.where : '') : 'Look behind, under, up.';
    wrap(words, LW - 10).slice(0, 2).forEach(l => { text(l, 5, y, COL.text); y += 9; });
    text(count() + ' of ' + LIST.length + ' found', LW / 2, 125, COL.dim, { align: 'center' });
    softKeys('', 'Back');
  }

  // ------------------------------------------------------------ the marks on this page
  // The mark is drawn by Marks13 (systems/marks13.js); the E prompt is fun-reactions' Interact13 (systems/interact13.js): its page glue
  // already knows when E is free (no tip of the page's own, no talk, no car). Its load() clears the list, so the spots are put back if gone.
  const PAGE = (window.Marks13 && window.Marks13.page) || '';
  const mine = () => SPOTS.filter(s => s.page === PAGE);
  function spotFor(s, i) {
    return { id: 'sign-' + s.sign, scene: s.scene, at: [s.at[0], s.at[1]], z: s.floor || 0, dz: 1.6, r: s.r || 1.5, cone: 2.2, label: 'Look closer',
      when: () => !found(s.sign) && allowed(s), lines: [s.line], use: () => collect(s.sign), sign: s.sign };
  }
  function ensure() {
    const I = window.Interact13; if (!I || !I.add || !I.spots) return;
    const have = new Set(I.spots.map(o => o.id)), add = mine().map(spotFor).filter(o => !have.has(o.id));
    if (add.length) I.add(add);
  }
  function place() {
    const M = window.Marks13; if (!M || !PAGE) return;
    mine().forEach((s, i) => M.add({ id: 'sign-' + s.sign, page: s.page, scene: s.scene, at: s.at, face: s.face, size: s.size || .32, far: s.far || 10, clear: s.clear, seed: i * .37, draw: mark(s.sign) }));
    ensure(); setInterval(ensure, 1000);
  }
  function allowed(s) {
    const S = S13(); if (!S || !S.mission || !S.mission.here) return true;   // opened on its own: always
    const st = stepNow(); return !s.steps || s.steps.indexOf(st) >= 0;
  }

  const Signs13 = window.Signs13 = { list: LIST, SPOTS, count, found, collect, icon, glyphs: G, total: LIST.length };
  function boot() { phone(); place(); }
  const wait = () => { if (window.Sign13 && window.Sign13.phone) boot(); else setTimeout(wait, 300); };
  if (typeof document !== 'undefined' && document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wait); else wait();
  Signs13.boot = boot;
})();
