/* The 13th Sign · phone13.js · the phone's own things: wallet, races, camera, map, stats (economy, 24 Dec 2026).
 *
 * A 2006 flip phone, so these are its menu rows, drawn on the same 120 x 148 LCD as Sign13's own screens (Sign13.phone.screens, rows put
 * in by wrapping P.items, as systems/signs.js does):
 *   Wallet $340     the money (systems/money13.js) and what it went on
 *   Races           The Book (every rival raced so far, again, for money) and Time trials (gold, silver, bronze on roads already driven);
 *                   a race's page: Rematch / Time trial, which join to that race page (systems/races13.js)
 *   Camera          a picture of what is on screen (Sign13.join.grab), kept in this browser (localStorage 'sign13.photos', not in the save,
 *                   which travels in the address); Gallery
 *   Map             the paper road map (systems/map13-paper.js, drawn from the approved world map): where he is, the races, Naomi's, errands
 *   Stats           races won, money, best times, medals, marks, photos, reputation (systems/rep13.js when the page has it)
 * Photo spots: Phone13.photoSpot({ id, page, scene, at, z, r, label, steps, line }) puts an E spot (Interact13) that takes the picture and
 * counts it (flag photo.<id>); a few on the school's grounds by default. Errands with a place: Play13 activities with `map: 'Place name'`
 * (a name from Map13Paper.places) show on the map.
 * Words here are placeholders (TODO play-design).
 */
(function (root) {
  'use strict';
  if (root.Phone13) return;
  const S = () => root.Sign13;
  const D = () => root.Sign13Data || {};
  const Mo = () => root.Money13, Ra = () => root.Races13;
  const fl = k => { const s = S(); return s && s.flag ? s.flag(k) : undefined; };

  const GL = {
    wallet: ['.........', '#########', '#.......#', '#....####', '#....#.##', '#....####', '#########'],
    flag: ['#.#.#.#..', '.#.#.#.#.', '#.#.#.#..', '.#.#.#.#.', '#........', '#........', '#........'],
    camera: ['..###....', '#########', '#..###..#', '#.#...#.#', '#.#...#.#', '#..###..#', '#########'],
    map: ['##..##..#', '#.#.#.#.#', '#..#..#.#', '#.#.#.#.#', '#..#..#.#', '#.#.#.#.#', '##..##..#'],
    stats: ['.......#.', '.......#.', '....#..#.', '....#..#.', '.#..#..#.', '.#..#..#.', '#########'],
    medal: ['..###..', '.#####.', '#######', '#######', '#######', '.#####.', '..###..']
  };
  const MEDALC = [null, '#c98a52', '#c9ced6', '#f3d98a'];

  // ------------------------------------------------------------------ photos (this browser only)
  const PKEY = 'sign13.photos', PMAX = 24;
  function photos() { try { return JSON.parse(root.localStorage.getItem(PKEY) || '[]'); } catch (e) { return []; } }
  function keepPhotos(list) { try { root.localStorage.setItem(PKEY, JSON.stringify(list.slice(-PMAX))); return true; } catch (e) { return false; } }
  const imgs = {};
  function img(src) { if (imgs[src]) return imgs[src]; const im = new root.Image(); im.onload = () => { const s = S(); if (s && s.ui && s.ui.dirty) s.ui.dirty(); }; im.src = src; imgs[src] = im; return im; }
  function placeName() { const s = S(), st = s && s.mission && s.mission.step && s.mission.step(); return st ? (st.place || st.title || '') : ''; }
  function flash() {
    const doc = root.document; if (!doc || !doc.body) return;
    const f = doc.createElement('div'); f.style.cssText = 'position:fixed;inset:0;background:#fff;opacity:.85;z-index:2147483600;pointer-events:none;transition:opacity .35s ease';
    doc.body.appendChild(f); requestAnimationFrame(() => requestAnimationFrame(() => { f.style.opacity = '0'; })); setTimeout(() => f.remove(), 500);
  }
  /** Take a picture of the scene (not the phone). Resolves the photo or null. spot: a photo spot id it counts for. */
  function snap(spot) {
    const s = S(); if (!s || !s.join || !s.join.grab) return Promise.resolve(null);
    if (!spot) { const st = SPOTS.find(o => !o.at && o.step && (!o.page || pageIs(o.page)) && stepNow() === o.step && !fl('photo.' + o.id)); if (st) spot = st.id; }   // a step's own view: any picture there
    return s.join.grab(320, 0.78).then(src => {
      if (!src) return null;
      flash(); try { if (s.sfx) s.sfx('ok'); } catch (e) { /* quiet */ }
      const p = { src, at: s.state ? s.state.clock : 0, place: placeName(), spot: spot || null };
      const list = photos(); list.push(p); if (!keepPhotos(list)) { list.splice(0, 6); keepPhotos(list); }
      s.flag('photo.count', (+s.flag('photo.count') || 0) + 1);
      if (spot && SPOTS.some(o => o.id === spot) && !s.flag('photo.' + spot)) { s.flag('photo.' + spot, 1); if (Mo()) Mo().toast(pw('pictures', 'My Pictures'), spotCount() + ' of ' + SPOTS.length); spotTaken(spot); }
      s.save(); if (s.ui && s.ui.dirty) s.ui.dirty();
      return p;
    });
  }

  // ------------------------------------------------------------------ photo spots
  // The twelve of play-design's spec §10.2 (docs/design/WEEKEND-PLAY.md), numbered as there: each one's first picture goes to somebody and
  // one text comes back (Sign13Data.texts['play-photo-<n>'], systems/dialogue-play.js); all twelve, and Bram pays $100 for his film.
  //  with `at`:   an E spot (Interact13) on that page, where the view is
  //  with `step`: a page without Interact13 (the race pages' on-foot steps): any picture taken with the phone's camera in that step counts
  //  neither:     another page's own moment calls Phone13.snap('<id>') (mischief: the M6's card; the tower's clock room; racing: the pier,
  //               Ascension Head) and it counts. Labels and lines: play-design's (playWords['play-phone13'].spots, copied here for pages without
  //               systems/dialogue-play.js; the loaded words win).
  const SPOTS = [];
  function photoSpot(def) { if (!SPOTS.some(s => s.id === def.id)) SPOTS.push(Object.assign({ r: 1.6, line: 'Click.' }, def)); }
  [ { n: 1, id: 'tower', label: 'Photograph the clock tower', line: 'Half past three. The only time anyone here is free.', page: 'Opening', scene: 'yard', at: [-4, 1.5], r: 2.2, steps: ['hall'], what: 'The clock tower from the middle of the quad' },
    { n: 2, id: 'm6-card', label: 'Photograph the M6', line: 'FOR SALE. One careful owner. Tripp will never know who.', what: 'Tripp\u2019s M6 with the card under its wiper' },
    { n: 3, id: 'vii-pane', label: 'Photograph the quad through the VII', line: 'The quad, upside down in old glass.', what: 'The quad from the clock room\u2019s VII pane' },
    { n: 4, id: 'altair-doors', label: 'Photograph Altair\u2019s doors', line: 'Black doors, no name. If you need the name, you\u2019re not going in.', page: 'Altair-One', scene: 'street', at: [5.6, 26.6], r: 1.8, what: 'Altair\u2019s black doors from across Marlowe Street' },
    { n: 5, id: 'long-pier', label: 'Photograph the city', line: 'The city, all lit up, and none of it is yours.', what: 'The Long Pier from the end' },
    { n: 6, id: 'siberia-bikes', label: 'Photograph the bikes', line: 'Somebody\u2019s going to ask you to delete that.', page: 'Siberia', scene: 'siberia', at: [-3.6, 14.4], dz: .8, r: 1.8, what: 'The bikes inside Siberia' },
    { n: 7, id: 'ascension', label: 'Photograph the bridge', line: 'Postcard. You\u2019d send it if you knew anyone poor.', what: 'The bridge from Ascension Head' },
    { n: 8, id: 'lighthouse', label: 'Photograph the house from the top', line: 'With the house in it. Coralie\u2019s mother will cry, then crop.', page: 'Cancer', step: 'cancer-after', what: 'The lighthouse\u2019s house, from the gallery' },
    { n: 9, id: 'vines', label: 'Photograph the vines', line: 'Grapes in rows, like a seating plan.', page: 'Taurus', step: 'taurus-after', what: 'The barn and the vines' },
    { n: 10, id: 'beaumont', label: 'Photograph No. 13', line: 'Every window lit. Somebody\u2019s paying for that.', page: 'Libra', step: 'libra-door', what: 'No. 13 Beaumont Street, lit, from the curb' },
    { n: 11, id: 'lift', label: 'Photograph the 911 on the lift', line: 'Naomi says don\u2019t put her in it. She\u2019s in it.', page: 'Aquarius', step: 'garage', what: 'The 911 on Naomi\u2019s lift' },
    { n: 12, id: 'cove', label: 'Photograph the cove', line: 'The Crab Pot\u2019s sign. The only honest thing on the coast.', page: 'Rivalry', step: 'rivalry-terms', what: 'Ellery Cove from the harbor wall' }
  ].forEach(photoSpot);
  const prompt = () => { const W = root.Sign13Data && root.Sign13Data.playWords, v = W && W.prompts && W.prompts.photo; return typeof v === 'string' ? v.replace(/^[EA]\s*\u00b7\s*/, '') : 'Take the picture'; };
  const spotWord = (id, k, fb) => { const D = root.Sign13Data, w = D && D.playWords && D.playWords['play-phone13'], v = w && w.spots && w.spots[id] && w.spots[id][k]; return typeof v === 'string' && v ? v : fb; };
  function spotTaken(id) {                   // the first picture of a spot: its text back, and Bram's $100 for all twelve
    const s = S(), sp = SPOTS.find(o => o.id === id); if (!s || !sp) return;
    const T = root.Sign13Data && root.Sign13Data.texts, k = 'play-photo-' + sp.n;
    if (T && T[k] && s.phone && s.phone.receiveScript) { try { s.phone.receiveScript(k); } catch (e) { /* no phone here */ } }
    if (spotCount() >= SPOTS.length && !fl('photo.bram')) { s.flag('photo.bram', 1); if (Mo()) Mo().earn(100, 'Bram \u00b7 twelve pictures for his film'); }
  }
  const stepNow = () => { const s = S(), st = s && s.mission && s.mission.here && s.mission.step && s.mission.step(); return st ? st.id : ''; };
  const word = (id, fb) => { const W = root.Sign13Data && root.Sign13Data.playWords; const v = W && W[id]; return typeof v === 'string' ? v : v && v.text || fb; };
  const spotCount = () => SPOTS.filter(s => fl('photo.' + s.id)).length;
  const pageIs = p => !!(root.location && root.location.pathname && root.location.pathname.indexOf(p) >= 0);
  function ensureSpots() {
    const I = root.Interact13; if (!I || !I.add || !I.spots) return;
    const have = new Set(I.spots.map(o => o.id));
    const add = SPOTS.filter(s => s.at && (!s.page || pageIs(s.page)) && !have.has('photo-' + s.id)).map(s => ({
      id: 'photo-' + s.id, scene: s.scene, at: s.at, z: s.z || 0, dz: s.dz, r: s.r, label: spotWord(s.id, 'label', s.label || prompt()), steps: s.steps || undefined, lines: [spotWord(s.id, 'line', s.line)],
      when: () => !fl('photo.' + s.id), use: () => { snap(s.id); }
    }));
    if (add.length) I.add(add);
  }

  // ------------------------------------------------------------------ the rows and screens
  // play-design's words (Sign13Data.playWords.phone, systems/dialogue-play.js) where they exist: the menu's names, My Pictures, Records
  const PW = () => (root.Sign13Data && root.Sign13Data.playWords && root.Sign13Data.playWords.phone) || {};
  const pw = (k, fb) => { const v = PW()[k]; return typeof v === 'string' && v ? v : fb; };
  const MENU = () => [
    { id: 'p13camera', label: pw('camera', 'Camera'), glyph: GL.camera },
    { id: 'p13gallery', label: pw('pictures', 'My Pictures'), glyph: GL.camera },
    { id: 'p13map', label: pw('map', 'Map'), glyph: GL.map },
    { id: 'p13races', label: pw('book', 'The Book'), glyph: GL.flag, count: 0 },
    { id: 'p13stats', label: pw('records', 'Records'), glyph: GL.stats }
  ];
  const clock = t => Ra() ? Ra().clock(t) : '\u2014';
  const SCR = {};
  function items(sc) {
    const R = Ra();
    switch (sc.name) {
      case 'p13wallet': return Mo() ? Mo().ledger().reverse() : [];
      case 'p13races': return [{ id: 'p13book', label: 'Rematches' }, { id: 'p13trials', label: 'Time trials' }];
      case 'p13book': return R ? R.book() : [];
      case 'p13trials': return R ? R.unlocked() : [];
      case 'p13race': { const r = R && R.by[sc.arg]; if (!r) return []; const o = []; if (r.rival && R.raced(r.id)) o.push({ id: 'rematch', label: 'Rematch' }); if (R.raced(r.id)) o.push({ id: 'trial', label: 'Time trial' }); return o; }
      case 'p13camera': return [{ id: 'snap', label: 'Take a picture' }, { id: 'gallery', label: pw('pictures', 'My Pictures') }];
      case 'p13gallery': return photos();
      case 'p13stats': return statRows();
      default: return null;
    }
  }
  function statRows() {
    const R = Ra(), t = R ? R.totals() : { won: 0, raced: 0, rematchWins: 0, golds: 0, silvers: 0, bronzes: 0 }, M = Mo(), mt = M ? M.totals() : { earned: 0, spent: 0 };
    const P = root.Rep13, F = root.Sign13Favours;
    let fav = '\u2014'; try { if (F && F.list) fav = F.list.filter(x => F.done(x.id)).length + ' of ' + F.list.length; } catch (e) { /* not yet */ }
    const N = (PW().recordsRows || []).concat([]);
    const lab = (i, fb) => N[i] || fb;     // Cash, Demerits, Races, Medals, The Book, Marks, Pictures, Favours
    const rows = [
      [lab(0, 'Cash'), M ? M.fmt(M.balance()) : '\u2014', 'p13wallet'],
      [lab(1, 'Demerits'), String(P && P.demerits ? P.demerits() : +fl('play.demerits') || 0)],
      [lab(2, 'Races'), t.won + ' of ' + t.raced + ' won'],
      [lab(3, 'Medals'), t.golds + 'G ' + t.silvers + 'S ' + t.bronzes + 'B', 'p13trials'],
      [lab(4, 'The Book'), t.rematchWins + ' won', 'p13book'],
      [lab(5, 'Marks'), root.Signs13 ? root.Signs13.count() + ' of ' + root.Signs13.total : '\u2014'],
      [lab(6, 'Pictures'), spotCount() + ' of ' + SPOTS.length, 'p13gallery'],
      [lab(7, 'Favours'), fav],
      ['Standing', repText()],
      ['Earned', M ? M.fmt(mt.earned) : '\u2014'],
      ['Spent', M ? M.fmt(mt.spent) : '\u2014']
    ];
    if (R) for (const r of R.unlocked()) { const c = R.record(r.id); if (c.best != null) rows.push([r.title, clock(c.best)]); }
    return rows.map(([k, v, go]) => ({ k, v, go }));
  }
  function repText() {
    const P = root.Rep13; if (!P) { const v = fl('rep') ?? fl('play.rep'); return v == null ? '\u2014' : String(v); }
    try { if (P.label) return String(P.label()); if (P.value) return String(P.value()); if (P.score) return String(P.score()); if (P.total) return String(P.total()); } catch (e) { /* not yet */ }
    return '\u2014';
  }

  function list(L, sc, rows, draw, per, pitch, top0) {
    const { rect, LW } = L; per = per || 6; pitch = pitch || 15; top0 = top0 || 26;
    sc.sel = Math.min(sc.sel || 0, Math.max(0, rows.length - 1));
    const top = Math.max(0, Math.min(sc.sel - Math.floor(per / 2), rows.length - per));
    for (let i = top; i < Math.min(rows.length, top + per); i++) {
      const y = top0 + (i - top) * pitch, sel = i === sc.sel;
      if (sel) rect(1, y, LW - 2, pitch - 1, L.COL.gold);
      draw(rows[i], y, sel, i);
    }
    if (top > 0) L.glyphs(['..#..', '.###.', '#####'], LW - 8, top0, L.COL.dim);
    if (top + per < rows.length) L.glyphs(['#####', '.###.', '..#..'], LW - 8, top0 + per * pitch - 4, L.COL.dim);
  }

  SCR.p13wallet = (L, sc) => {
    const { text, titleBar, softKeys, rect, clip, textW, COL, LW } = L, M = Mo();
    titleBar(pw('cash', 'Cash'));
    const b = M ? M.fmt(M.balance()) : '$0';
    text(b, LW / 2, 29, COL.goldHi, { align: 'center', scale: 2 });
    const mt = M ? M.totals() : { earned: 0, spent: 0 };
    text('In ' + (M ? M.fmt(mt.earned) : '') + '  Out ' + (M ? M.fmt(mt.spent) : ''), LW / 2, 48, COL.dim, { align: 'center' });
    rect(4, 59, LW - 8, 1, COL.line);
    const rows = items(sc);
    if (!rows.length) text('Nothing yet', LW / 2, 80, COL.dim, { align: 'center' });
    list(L, sc, rows, (r, y, sel) => {
      const amt = (r.n > 0 ? '+' : '') + (M ? M.fmt(r.n) : String(r.n)).replace('\u2212', '-');   // the LCD font has a hyphen, not a minus
      text(amt, 5, y + 3, sel ? COL.ink : r.n > 0 ? COL.green : '#ff9d8c', { bold: true });
      text(clip(r.why, LW - 16 - textW(amt, true)), LW - 5, y + 3, sel ? COL.ink : COL.text, { align: 'right' });
    }, 5, 13, 62);
    softKeys('', 'Back');
  };
  SCR.p13races = (L, sc) => {
    const { text, titleBar, softKeys, glyphs, COL, LW } = L, R = Ra();
    titleBar(pw('book', 'The Book')); const rows = items(sc);
    const sub = [R ? R.book().filter(b => b.open).length + ' of ' + R.book().length + ' rivals' : '', R ? R.unlocked().length + ' roads' : ''];
    list(L, sc, rows, (r, y, sel, i) => { glyphs(i ? GL.medal : GL.flag, 5, y + 4, sel ? COL.ink : COL.gold); text(r.label, 18, y + 3, sel ? COL.ink : COL.text, { bold: true }); text(sub[i], 18, y + 12, sel ? '#4a3a12' : COL.dim); }, 2, 24);
    const t = R ? R.totals() : null;
    if (t) { text('Medals', 6, 84, COL.dim); [3, 2, 1].forEach((m, k) => { glyphs(GL.medal, 46 + k * 24, 84, MEDALC[m]); text(String(m === 3 ? t.golds : m === 2 ? t.silvers : t.bronzes), 56 + k * 24, 84, COL.text); });
      text('Rematch wins ' + t.rematchWins, 6, 98, COL.dim); }
    softKeys('Open', 'Back');
  };
  SCR.p13book = (L, sc) => {
    const { text, titleBar, softKeys, clip, COL, LW } = L, M = Mo();
    titleBar('The Book'); const rows = items(sc);
    list(L, sc, rows, (r, y, sel) => {
      if (!r.open) { text('? ? ?', 6, y + 3, '#4a5890'); return; }
      text(clip(r.rival, 62), 6, y + 3, sel ? COL.ink : COL.text, { bold: true });
      text(r.wins ? r.wins + 'W' : (r.purse && M ? M.fmt(r.purse) : ''), LW - 6, y + 3, sel ? COL.ink : r.wins ? COL.green : COL.goldHi, { align: 'right' });
    }, 6, 14);
    const r = rows[sc.sel]; L.rect(0, 112, LW, 1, COL.line);
    if (r) text(clip(r.open ? r.title + ' \u00b7 ' + r.where : 'Not raced yet', LW - 8), 4, 117, COL.dim);
    softKeys(r && r.open ? 'Open' : '', 'Back');
  };
  SCR.p13trials = (L, sc) => {
    const { text, titleBar, softKeys, clip, glyphs, COL, LW } = L, R = Ra();
    titleBar('Time trials'); const rows = items(sc);
    if (!rows.length) text('No roads yet', LW / 2, 60, COL.dim, { align: 'center' });
    list(L, sc, rows, (r, y, sel) => {
      const c = R.record(r.id);
      if (c.medal) glyphs(GL.medal, 4, y + 3, MEDALC[c.medal]);
      text(clip(r.title, 66), 14, y + 3, sel ? COL.ink : COL.text, { bold: sel });
      text(c.trial != null ? clock(c.trial) : '\u2014', LW - 6, y + 3, sel ? COL.ink : COL.dim, { align: 'right' });
    }, 7, 14);
    softKeys(rows.length ? 'Open' : '', 'Back');
  };
  SCR.p13race = (L, sc) => {
    const { text, titleBar, softKeys, clip, wrap, glyphs, rect, COL, LW } = L, R = Ra(), r = R && R.by[sc.arg], M = Mo();
    if (!r) { titleBar('Races'); softKeys('', 'Back'); return; }
    titleBar(clip(r.title, 100)); const c = R.record(r.id);
    let y = 26;
    text(r.rival ? 'vs ' + r.rival : 'Against the clock', 5, y, COL.goldHi, { bold: true }); { const pu = R.book().find(b => b.id === r.id); if (pu && pu.purse) text(M ? M.fmt(pu.purse) : '', LW - 5, y, COL.goldHi, { align: 'right' }); } y += 11;
    text(clip(r.where, LW - 10), 5, y, COL.dim); y += 11;
    text('Best', 5, y, COL.dim); text(clock(c.best), LW - 5, y, COL.text, { align: 'right' }); y += 10;
    text('Rematches', 5, y, COL.dim); text(c.wins + ' of ' + c.tries, LW - 5, y, COL.text, { align: 'right' }); y += 10;
    c.medals.forEach((t, k) => { const m = 3 - k; glyphs(GL.medal, 5 + k * 39, y + 1, c.medal >= m ? MEDALC[m] : '#2a3566'); text(clock(t), 14 + k * 39, y + 1, c.medal >= m ? COL.text : COL.dim); }); y += 13;
    rect(4, y, LW - 8, 1, COL.line); y += 3;
    const rows = items(sc);
    list(L, sc, rows, (o, yy, sel) => text(o.label, 8, yy + 3, sel ? COL.ink : COL.text, { bold: true }), 2, 14, y);
    if (sc.note) { rect(6, 120, LW - 12, 12, COL.bar); text(clip(sc.note, LW - 16), LW / 2, 122, COL.goldHi, { align: 'center' }); }
    softKeys(rows.length ? 'Go' : '', 'Back');
  };
  SCR.p13camera = (L, sc) => {
    const { text, titleBar, softKeys, rect, glyphs, COL, LW } = L, ph = photos();
    titleBar('Camera');
    // the viewfinder: the last picture, or the brackets
    const x = 6, y = 26, w = LW - 12, h = Math.round(w * 9 / 16);
    rect(x, y, w, h, '#02040c');
    const last = ph[ph.length - 1];
    if (last) { const im = img(last.src); if (im.complete && im.naturalWidth) L.g.drawImage(im, x, y, w, h); }
    else text('No pictures', LW / 2, y + h / 2 - 3, COL.dim, { align: 'center' });
    [[x, y], [x + w - 5, y], [x, y + h - 5], [x + w - 5, y + h - 5]].forEach(([a, b], k) => { rect(a, b + (k > 1 ? 4 : 0), 5, 1, COL.goldHi); rect(a + (k % 2 ? 4 : 0), b, 1, 5, COL.goldHi); });
    const rows = items(sc);
    list(L, sc, rows, (o, yy, sel) => { glyphs(GL.camera, 6, yy + 3, sel ? COL.ink : COL.gold); text(o.label, 19, yy + 3, sel ? COL.ink : COL.text, { bold: sel }); }, 2, 14, y + h + 4);
    text(ph.length + ' pictures \u00b7 ' + spotCount() + '/' + SPOTS.length + ' spots', LW / 2, 124, COL.dim, { align: 'center' });
    softKeys('Select', 'Back');
  };
  SCR.p13gallery = (L, sc) => {
    const { text, titleBar, softKeys, rect, clip, COL, LW } = L, ph = items(sc);
    titleBar(pw('pictures', 'My Pictures'));
    if (!ph.length) { text('No pictures', LW / 2, 60, COL.dim, { align: 'center' }); softKeys('', 'Back'); return; }
    if (sc.sel == null || sc.sel >= ph.length || sc.fresh !== false) { sc.sel = ph.length - 1; sc.fresh = false; }
    const p = ph[sc.sel], x = 4, y = 28, w = LW - 8, h = Math.round(w * 9 / 16);
    rect(x - 1, y - 1, w + 2, h + 2, COL.gold);
    const im = img(p.src); if (im.complete && im.naturalWidth) L.g.drawImage(im, x, y, w, h); else rect(x, y, w, h, '#02040c');
    const s = S(); text(clip(p.place || '', LW - 10), 5, y + h + 6, COL.text, { bold: true });
    text(s && s.time ? s.time.label(p.at) : '', 5, y + h + 16, COL.dim);
    text((sc.sel + 1) + '/' + ph.length, LW - 5, y + h + 16, COL.dim, { align: 'right' });
    softKeys('', 'Back');
  };
  SCR.p13stats = (L, sc) => {
    const { text, titleBar, softKeys, clip, COL, LW } = L;
    titleBar(pw('records', 'Records')); const rows = items(sc);
    list(L, sc, rows, (r, y, sel) => { text(clip(r.k, 62), 4, y + 2, sel ? COL.ink : COL.dim); text(clip(r.v, 52), LW - 4, y + 2, sel ? COL.ink : COL.text, { align: 'right', bold: true }); }, 9, 11);
    const cur = rows[sc.sel || 0]; softKeys(cur && cur.go ? 'Open' : '', 'Back');
  };
  SCR.p13map = (L, sc) => {
    if (root.Wayfind13 && root.Wayfind13.phoneMap && root.Wayfind13.phoneMap(L)) return;   // wayfinding: at the school, the campus plan (opening/wayfind.js)
    const { text, titleBar, softKeys, rect, COL, LW } = L, MP = root.Map13Paper;
    titleBar('Map');
    const x = 10, y = 26, w = LW - 20, h = MP ? Math.round(w * MP.h / MP.w) : 90;
    rect(x - 1, y - 1, w + 2, h + 2, COL.gold);
    if (MP) { const im = img(MP.src); if (im.complete && im.naturalWidth) L.g.drawImage(im, x, y, w, h); const here = herePin(); if (here) { rect(x + here[0] * w - 1, y + here[1] * h - 1, 3, 3, COL.red); } }
    else text('No map', LW / 2, 60, COL.dim, { align: 'center' });
    softKeys('Unfold', 'Back');
  };

  // ------------------------------------------------------------------ where he is (the step's place), on the map
  const HERE = {
    'Altair': ['altair-street', 'altair', 'leaving', 'aries', 'cruise', 'leo-after', 'virgo-kerb', 'virgo-dance', 'virgo'],
    'Siberia': ['siberia', 'going-home', 'gemini', 'race-home'],
    'Ellery Cove': ['crab-pot', 'coast-road', 'aquarius-after', 'rivalry-terms', 'rivalry'],
    'The Solarium': ['solarium', 'cancer', 'cancer-after', 'vineyard-road'],
    'Sterling Vineyard': ['vineyard', 'taurus', 'taurus-after', 'cake', 'sagittarius'],
    '13 Beaumont Street': ['libra-door', 'libra', 'libra-dinner', 'libra-after', 'libra-landing', 'libra-leaving', 'libra-steps', 'libra-race'],
    'Orpheus': ['scorpio-orpheus', 'scorpio-kerb', 'scorpio'],
    'City Hall square': ['leo-plaza', 'leo'],
    'The Boatyards': ['garage', 'aquarius'],
    'Front Gates': ['rivalry-after'],
    'Conrad\u2019s gatehouse': ['capricorn-gate', 'capricorn'],
    'The observatory': ['capricorn-after', 'observatory', 'essay', 'long-way-home'],
    'Elysium': ['elysium', 'elysium-cake', 'elysium-stairs', 'observatory-road']
  };
  function hereName() {
    const s = S(), st = s && s.mission && s.mission.step && s.mission.step(); if (!st) return null;
    for (const k in HERE) if (HERE[k].indexOf(st.id) >= 0) return k;
    return 'Redwood Academy';
  }
  function herePin() { const MP = root.Map13Paper, n = hereName(); return MP && n && MP.places[n] || null; }

  // ------------------------------------------------------------------ the paper map, unfolded over the scene
  let mapEl = null, mapOpen = null;
  function openMap() {
    const MP = root.Map13Paper, doc = root.document; if (!MP || !doc || !doc.body) return Promise.resolve();
    if (mapOpen) return mapOpen;
    const s = S(); if (s && s.phone && s.phone.isOpen) s.phone.close();
    if (!mapEl) {
      const css = doc.createElement('style');
      css.textContent = '.m13{position:fixed;inset:0;z-index:2147480000;background:rgba(3,4,8,.6);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .3s;font-family:Georgia,serif}' +
        '.m13.on{opacity:1}.m13 .sheet{position:relative;height:90vh;aspect-ratio:var(--ar);transform:perspective(1400px) rotateX(10deg) scale(.96);transition:transform .45s cubic-bezier(.2,.7,.3,1);box-shadow:0 18px 40px rgba(0,0,0,.6)}' +
        '.m13.on .sheet{transform:none}.m13 img{width:100%;height:100%;display:block}.m13 svg{position:absolute;inset:0;width:100%;height:100%}' +
        '.m13 .key{position:absolute;left:calc(100% + 18px);top:4%;width:230px;background:#efe4c8;color:#3a2c1e;padding:14px 16px;box-shadow:0 0 0 1px #6b5436,4px 4px 0 rgba(0,0,0,.4);font:13px/1.5 Georgia,serif}' +
        '.m13 .key h4{margin:0 0 6px;font:bold 12px Arial,sans-serif;letter-spacing:.28em}.m13 .key div{display:flex;align-items:center;gap:8px;margin:3px 0}.m13 .key i{display:inline-block;width:14px;height:14px;border-radius:50%;flex:none}' +
        '.m13 .key small{display:block;margin-top:10px;font:11px Arial,sans-serif;letter-spacing:.18em;color:#6b5436;text-transform:uppercase}' +
        '@keyframes m13p{0%{r:9}100%{r:22;opacity:0}}.m13 .pulse{animation:m13p 1.4s ease-out infinite}';
      doc.head.appendChild(css);
      mapEl = doc.createElement('div'); mapEl.className = 'm13'; doc.body.appendChild(mapEl);
    }
    const W = MP.w, H = MP.h, R = Ra(), P = q => [q[0] * W, q[1] * H];
    let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '">';
    const raced = R ? R.unlocked() : [];
    // the races he has driven, inked in red, numbered at the start
    raced.forEach(r => { (MP.lines[r.id] || []).forEach(seg => { svg += '<polyline points="' + seg.map(p => P(p).map(v => v.toFixed(1)).join(',')).join(' ') + '" fill="none" stroke="#b3261e" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round" opacity=".85"/>'; }); });
    raced.forEach(r => { const seg = (MP.lines[r.id] || [])[0]; if (!seg) return; const [x, y] = P(seg[0]); const n = R.list.indexOf(r) + 1;
      svg += '<g><circle cx="' + x + '" cy="' + y + '" r="9" fill="#b3261e" stroke="#efe4c8" stroke-width="2"/><text x="' + x + '" y="' + (y + 4) + '" text-anchor="middle" font="bold 11px Arial" font-family="Arial" font-weight="bold" font-size="11" fill="#fff">' + n + '</text></g>'; });
    // Naomi's
    const nao = MP.places['The Boatyards']; if (nao) { const [x, y] = P(nao); svg += '<rect x="' + (x - 7) + '" y="' + (y - 7) + '" width="14" height="14" fill="#2f5d8a" stroke="#efe4c8" stroke-width="2" transform="rotate(45 ' + x + ' ' + y + ')"/>'; }
    // errands with a place (Play13 activities that say map: 'Place')
    const errs = []; try { const PL = root.Play13; if (PL && PL.acts) for (const a of PL.acts) if (a.map && MP.places[a.map] && !(fl('play.done.' + a.id))) errs.push(a); } catch (e) { /* none */ }
    errs.forEach(a => { const [x, y] = P(MP.places[a.map]); svg += '<circle cx="' + (x + 10) + '" cy="' + (y - 10) + '" r="6" fill="#d9a321" stroke="#3a2c1e" stroke-width="1.5"/>'; });
    // here
    const hp = herePin(); if (hp) { const [x, y] = P(hp); svg += '<circle class="pulse" cx="' + x + '" cy="' + y + '" r="9" fill="none" stroke="#b3261e" stroke-width="3"/><circle cx="' + x + '" cy="' + y + '" r="6" fill="#b3261e" stroke="#fff" stroke-width="2"/>'; }
    svg += '</svg>';
    const marks = root.Signs13 ? root.Signs13.count() + ' of ' + root.Signs13.total : '\u2014';
    const key = '<div class="key"><h4>THE WEEKEND</h4>' + (hp ? '<div><i style="background:#b3261e;box-shadow:0 0 0 2px #fff inset"></i>You are here \u00b7 ' + hereName() + '</div>' : '') +
      '<div><i style="background:#b3261e"></i>' + raced.length + ' roads raced</div><div><i style="background:#2f5d8a;border-radius:0;transform:rotate(45deg) scale(.8)"></i>Naomi\u2019s garage</div>' +
      '<div><i style="background:#d9a321"></i>' + errs.length + ' errands</div><div><i style="background:#efe4c8;box-shadow:0 0 0 1px #6b5436 inset"></i>Marks found: ' + marks + '</div>' +
      '<small>Esc, Tab or M to fold it</small></div>';
    mapEl.innerHTML = '<div class="sheet" style="--ar:' + W + '/' + H + '"><img src="' + MP.src + '" alt="">' + svg + key + '</div>';
    mapEl.style.display = '';
    const phoneWas = s && s.phone ? s.phone.enabled : null; if (s && s.phone) s.phone.enabled = false;
    return (mapOpen = new Promise(resolve => {
      const close = () => { if (s && s.phone && phoneWas !== null) setTimeout(() => { s.phone.enabled = phoneWas; }, 0); root.removeEventListener('keydown', k, true); mapEl.classList.remove('on'); setTimeout(() => { mapEl.style.display = 'none'; }, 320); mapOpen = null; resolve(); };
      const k = e => { e.preventDefault(); e.stopImmediatePropagation(); if (['Escape', 'Tab', 'KeyM', 'Backspace', 'KeyQ'].indexOf(e.code) >= 0) close(); };
      root.addEventListener('keydown', k, true); mapEl.onclick = close;
      requestAnimationFrame(() => mapEl.classList.add('on'));
    }));
  }

  // ------------------------------------------------------------------ OK on our screens
  function ok(sc, it) {
    const s = S(), P = s.phone, R = Ra();
    switch (sc.name) {
      case 'p13races': if (it) P.push(it.id); break;
      case 'p13book': if (it && it.open) P.push('p13race', it.id); break;
      case 'p13trials': if (it) P.push('p13race', it.id); break;
      case 'p13race':
        if (!it || !R) break;
        { const why = R.whyNot ? R.whyNot() : R.canLaunch() ? '' : 'Not from here.'; if (why) { sc.note = why; sc.noteT = 1800; break; } }    // TODO play-design §9: the words
        R.launch(sc.arg, it.id); break;
      case 'p13camera':
        if (it && it.id === 'gallery') P.push('p13gallery');
        else if (it) { snap(null); }
        break;
      case 'p13map': if (!(root.Wayfind13 && root.Wayfind13.openPlan && root.Wayfind13.openPlan())) openMap(); break;   // wayfinding: the campus plan at the school, R from it to the road map
      case 'p13stats': if (it && it.go) P.push(it.go); break;
    }
    if (s.ui && s.ui.dirty) s.ui.dirty();
  }

  function register() {
    const s = S(); if (!s || !s.phone || !s.phone.screens || s.phone._p13) return false;
    const P = s.phone; P._p13 = 1;
    const items0 = P.items;
    P.items = function () {
      const sc = P.screen(), r = items0.apply(P, arguments);
      if (sc && sc.name === 'menu') { const i = Math.max(0, r.findIndex(x => x.id === 'save')); r.splice(i, 0, ...MENU()); return r; }
      const mine = sc && items(sc); return mine || r;
    };
    for (const k in SCR) P.screens[k] = SCR[k];
    const nav0 = P.nav;
    P.nav = function (a) {
      const sc = P.screen(), name = sc && sc.name;
      if (P.isOpen && name && SCR[name] && a === 'ok') { const rows = items(sc) || []; try { if (s.sfx) s.sfx('ok'); } catch (e) { /* quiet */ } ok(sc, rows[sc.sel || 0]); return; }
      return nav0.apply(P, arguments);
    };
    return true;
  }

  root.Phone13 = { snap, photos, photoSpot, spots: SPOTS, _spotTaken: spotTaken, openMap, hereName, register, glyphs: GL };
  const wait = () => { if (register()) { ensureSpots(); setInterval(ensureSpots, 1000); } else setTimeout(wait, 300); };
  if (root.document) { if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', wait); else wait(); }
})(typeof window !== 'undefined' ? window : globalThis);
