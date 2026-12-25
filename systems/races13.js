/* The 13th Sign · races13.js · every race of the weekend, again (economy, 24 Dec 2026).
 *
 * The catalogue of the sixteen story races, The Book (each rival raced in the story can be raced again, for money), time trials on the
 * same roads (gold, silver, bronze), best times, and the launch and the finish of a rematch or a trial on the race's own page.
 *
 *   Races13.list                  the catalogue, story order
 *   Races13.raced(id)             true once that race has been run in the story (its `<id>.won` flag is there), or after the weekend
 *   Races13.unlocked()            the catalogue entries raced so far (the race menu and PLAY.html's "Races" list only show these)
 *   Races13.book()                the rivals, one row each: { id, rival, title, purse, wins, tries, open }
 *   Races13.record(id)            { best, story, trial, medal, par, medals:[g,s,b], wins, tries }
 *   Races13.launch(id, play)      play 'rematch' | 'trial': saves, then joins to the race page (#from=menu&play=..&race=..&back=..)
 *   Races13.finish(res)           called at the line on that page (or by racing): { race, play, won, place, time, par } → { purse, medal, best }
 *   Races13.canLaunch() / whyNot() where the phone may start one (config.phoneLaunch: in free time, outside); comeBack(step) puts him back
 *
 * Saved flags: rm.<id>.tries, rm.<id>.wins, best.<id> (best race time, story runs count), tt.<id> (best trial time), tt.<id>.medal
 * (1 bronze, 2 silver, 3 gold), tt.<id>.par (the gold time, from the road's length the first time it is driven), tt.<id>.pv (2: a car's par from
 * the real cornering; race-difficulty 25 Dec). Medals: gold = par, silver and bronze x1.03, x1.08 for a car, x1.07, x1.15 for a bike.
 *
 * On a race page (last in files.txt, after the road's ROUTE and before race.js runs) with #play= in the address it sets the page up:
 * racing's window.RACE_MODES.rematch/trial(ROUTE) if racing defines it, otherwise a fallback (rematch: the story field a little quicker,
 * no story talk; trial: the clock alone, the bronze time as the limit). Then it boots Sign13 for the save and the held picture, pays at
 * the line and shows a slip. After the finish Enter races again (the kit's own) and Esc goes back where the race was started from.
 */
(function (root) {
  'use strict';
  if (root.Races13) return;

  // id: the story step; m: its day; rival: who is raced; with: their phone contact; ride: the player's car or bike; page: from the game's root;
  // len: metres, roughly (the menus only); par: the gold time, s (cars: race.js AIK.trialPar, the real cornering, as the packed page measures it, race-difficulty 25 Dec; bikes:
  // the road at its opponents' clean pace plus a standing start, measured headless 24 Dec;
  // a race page measures it again and keeps it in tt.<id>.par), or vpar, a clean average in m/s, where not measured yet; purse: the rival's side bet (spec §9.1), paid once, on the first rematch won
  const LIST = [
    { id: 'keep-up', m: 'friday', title: 'Keep Up', rival: 'Vera', with: 'vera', ride: 'car', where: 'The Lodge Gate to Altair', when: 'Friday night', page: 'routes/keep-up/The-13th-Sign-Keep-Up.html', len: 9530, par: 161.6, purse: 0 },
    { id: 'aries', m: 'friday', title: 'Aries', rival: 'Aria', with: 'aria', ride: 'car', where: 'The waterfront', when: 'Friday night', page: 'routes/aries/The-13th-Sign-Aries.html', len: 5130, par: 87.2, purse: 100 },
    { id: 'gemini', m: 'friday', title: 'Gemini', rival: 'Gemma', with: 'gemma', ride: 'bike', where: 'The docks', when: 'Friday night', page: 'routes/gemini/The-13th-Sign-Gemini.html', len: 4030, par: 89.2, purse: 100 },
    { id: 'race-home', m: 'friday', title: 'The Race Home', rival: 'Theo', with: 'theo', ride: 'car', where: 'Kessler Street to the Lodge Gate', when: 'Friday night', page: 'routes/going-home/The-13th-Sign-Going-Home.html', len: 7400, par: 139.2, purse: 20 },
    { id: 'regents', m: 'saturday', title: 'The Regents', rival: 'Tripp', with: 'tripp', ride: 'car', where: 'The bay road to Ellery Cove', when: 'Saturday', page: 'routes/regents/The-13th-Sign-The-Regents.html', len: 4994, par: 90.9, purse: 200 },
    { id: 'cancer', m: 'saturday', title: 'Cancer', rival: 'Coralie', with: 'coralie', ride: 'car', where: 'Round the lighthouse', when: 'Saturday', page: 'routes/cancer/The-13th-Sign-Cancer.html', len: 4340, par: 79.1, purse: 50 },
    { id: 'taurus', m: 'saturday', title: 'Taurus', rival: 'Grant', with: 'grant', ride: 'car', where: 'One lap of the vines', when: 'Saturday', page: 'routes/taurus/The-13th-Sign-Taurus.html', len: 3300, par: 55.4, purse: 0 },
    { id: 'sagittarius', m: 'saturday', title: 'Sagittarius', rival: 'Alexander', with: 'alexander', ride: 'car', where: 'The coast highway', when: 'Saturday', page: 'routes/sagittarius/The-13th-Sign-Sagittarius.html', len: 9960, par: 176.0, purse: 300 },
    { id: 'libra-race', m: 'saturday', title: 'Libra', rival: 'Bianca', with: 'bianca', ride: 'car', where: 'Beaumont Street to Orpheus', when: 'Saturday night', page: 'routes/libra/The-13th-Sign-Libra.html', len: 7150, par: 155.6, purse: 250 },
    { id: 'scorpio', m: 'saturday', title: 'Scorpio', rival: 'Scarlett', with: 'scarlett', ride: 'bike', where: 'The tunnel and the docks', when: 'Saturday night', page: 'routes/scorpio/The-13th-Sign-Scorpio.html', len: 5200, par: 95.7, purse: 0 },
    { id: 'leo', m: 'saturday', title: 'Leo', rival: 'Leo', with: 'leo', ride: 'car', where: 'Over the bridge and back', when: 'Saturday night', page: 'routes/leo/The-13th-Sign-Leo.html', len: 7990, par: 148.7, purse: 500 },
    { id: 'virgo', m: 'saturday', title: 'Virgo', rival: 'Vera', with: 'vera', ride: 'car', where: 'Marlowe Street to the Lodge Gate', when: 'Saturday night', page: 'routes/virgo/The-13th-Sign-Virgo.html', len: 9050, par: 169.4, purse: 0 },
    { id: 'aquarius', m: 'sunday', title: 'Aquarius', rival: 'Naomi', with: 'naomi', ride: 'bike', where: 'Up the mountain', when: 'Sunday', page: 'routes/aquarius/The-13th-Sign-Aquarius.html', len: 7800, par: 85.2, purse: 200 },
    { id: 'rivalry', m: 'sunday', title: 'The Rivalry', rival: 'The Regents', with: 'tripp', ride: 'car', where: 'The bay road to the Front Gates', when: 'Sunday', page: 'routes/rivalry/The-13th-Sign-Rivalry.html', len: 4922, par: 88.6, purse: 300 },
    { id: 'capricorn', m: 'sunday', title: 'Capricorn', rival: 'Conrad', with: 'conrad', ride: 'car', where: 'Thirty-one corners', when: 'Sunday', page: 'routes/capricorn/The-13th-Sign-Capricorn.html', len: 7240, par: 112.7, purse: 0 },
    { id: 'long-way-home', m: 'sunday', title: 'The Long Way Home', rival: 'Marina', with: 'marina', ride: 'car', where: 'Night to sunrise', when: 'Monday, early', page: 'routes/pisces/The-13th-Sign-Pisces.html', len: 6018, par: 366.3, purse: 0, after: true }
  ];
  const BY = {}; LIST.forEach(r => { BY[r.id] = r; });
  const MEDAL = [null, 'Bronze', 'Silver', 'Gold'];
  const K = [1, 1.07, 1.15];          // gold, silver, bronze: the clean time, then 7% and 15% over it (bikes)
  const KC = [1, 1.03, 1.08];         // race-difficulty: a car's: a clean drive of the real car is about silver, its cleanest about gold (race.js trialPar)
  const PV = 2;                       // tt.<id>.pv: pars stored before the cars' real cornering (pv missing) are not read for a car

  // where the phone may start a rematch (the lead, 24 Dec): 'window' = only in a Play13 free-time window, outside on the quad, and he comes
  // back to the same place and clock (opening/economy.js) | 'menu' (PLAY.html only) | 'onfoot' (any on-foot step outside the reveal's rooms) | 'always'
  const config = { phoneLaunch: 'window' };
  const NOT_HERE = ['elysium', 'elysium-stairs', 'observatory-road', 'observatory', 'long-way-home', 'gates', 'late-for-class'];

  const S = () => root.Sign13 && root.Sign13.flag ? root.Sign13 : null;
  const f = (k, v) => { const s = S(); if (!s) return undefined; return v === undefined ? s.flag(k) : s.flag(k, v); };
  const num = v => (typeof v === 'number' && isFinite(v)) ? v : null;
  const weekendOver = () => { const s = S(); return !!(s && s.state && s.state.flags && (s.state.flags['long-way-home.won'] !== undefined || s.state.finished && s.state.mission === 'sunday')); };

  function raced(id) {
    const r = BY[id]; if (!r) return false;
    if (r.after) return weekendOver();
    return f(id + '.won') !== undefined || num(f(id + '.time')) !== null;
  }
  const unlocked = () => LIST.filter(r => raced(r.id));
  function par(id) { const r = BY[id]; const old = r && r.ride === 'car' && num(f('tt.' + id + '.pv')) !== PV, p = old ? null : num(f('tt.' + id + '.par')); return p || (r ? r.par || Math.round(r.len / r.vpar) : 0); }
  function medals(id) { const p = par(id), r = BY[id]; return (r && r.ride === 'car' ? KC : K).map(k => Math.round(p * k * 10) / 10); }
  function record(id) {
    const story = num(f(id + '.time')), best = num(f('best.' + id)), trial = num(f('tt.' + id));
    return { best: best !== null ? best : story, story, trial, medal: num(f('tt.' + id + '.medal')) || 0, par: par(id), medals: medals(id),
      wins: num(f('rm.' + id + '.wins')) || 0, tries: num(f('rm.' + id + '.tries')) || 0, won: f(id + '.won') };
  }
  function book() {
    return LIST.filter(r => r.rival).map(r => Object.assign({ open: raced(r.id) }, r, record(r.id), { purse: f('rm.' + r.id + '.paid') ? 0 : r.purse }));
  }
  function totals() {
    let won = 0, raced_ = 0, golds = 0, silvers = 0, bronzes = 0, rm = 0;
    for (const r of LIST) { const w = f(r.id + '.won'); if (w !== undefined) { raced_++; if (w) won++; } const c = record(r.id); rm += c.wins; if (c.medal === 3) golds++; else if (c.medal === 2) silvers++; else if (c.medal === 1) bronzes++; }
    return { won, raced: raced_, rematchWins: rm, golds, silvers, bronzes };
  }
  const clock = t => { if (t == null || !isFinite(t)) return '\u2014'; const m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1); };

  // ------------------------------------------------------------------ launching (from the phone or the title menu)
  function b64e(str) {
    const bin = encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, (m, x) => String.fromCharCode(parseInt(x, 16)));
    return (root.btoa ? root.btoa(bin) : Buffer.from(bin, 'binary').toString('base64')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function blob() {     // the save, with the last texts only, as Sign13 carries it in an address
    const s = S(); const o = Object.assign({}, s.state); let keep = 24, out;
    do { o.sms = (s.state.sms || []).slice(-keep); out = b64e(JSON.stringify(o)); keep >>= 1; } while (out.length > 6000 && keep > 0);
    return out;
  }
  // how far this page is below the game's folder: PLAY.html 0, routes/<x>/ and observatory/road/ 2, the rest 1 (Sign13.config.depth wins)
  function depth() {
    const s = S(); if (s && s.config && typeof s.config.depth === 'number') return s.config.depth;
    const p = (root.location && root.location.pathname || '').replace(/\\/g, '/');
    if (/\/PLAY\.html$/i.test(p)) return 0;
    return /\/(routes\/[^/]+|observatory\/road)\/[^/]*$/.test(p) ? 2 : 1;
  }
  const up = () => '../'.repeat(depth());
  // put key=value pairs into an address's hash, before a `next=` (which Sign13 reads greedily to the end)
  function withHash(url, pairs) {
    const i = url.indexOf('#'); let base = i < 0 ? url : url.slice(0, i), h = i < 0 ? '' : url.slice(i + 1);
    const keys = Object.keys(pairs); let next = '';
    const m = /(^|&)next=/.exec(h); if (m) { next = h.slice(m.index + m[1].length); h = h.slice(0, m.index); }
    const parts = h.split('&').filter(p => p && keys.indexOf(p.split('=')[0]) < 0);
    for (const k of keys) if (pairs[k] !== null && pairs[k] !== undefined) parts.push(pairs[k] === '' ? k : k + '=' + pairs[k]);
    if (next) parts.push(next);
    return base + (parts.length ? '#' + parts.join('&') : '');
  }
  // why the phone may not start one here ('' = it may). play-design's words: Sign13Data.playWords['play-phone13'] (systems/dialogue-play.js)
  const PH13 = { 'Not from here.': 'notHere', 'From the race menu.': 'menu', 'In free time.': 'free', 'Not now.': 'busy', 'Outside, on the quad.': 'outside' };
  function whyNot() { const w = whyNot0(), D = root.Sign13Data, P = D && D.playWords && D.playWords['play-phone13']; return w && P && typeof P[PH13[w]] === 'string' ? P[PH13[w]] : w; }
  function whyNot0() {
    if (config.phoneLaunch === 'always') return '';
    const s = S(); if (!s) return 'Not from here.';
    const st = s.mission && s.mission.here && s.mission.step && s.mission.step();
    if (!st) return '';                                                   // PLAY.html, or a race page's own menu
    if (config.phoneLaunch === 'menu') return 'From the race menu.';
    if (st.mode === 'race' || st.mode === 'cruise' || st.mode === 'drive' || NOT_HERE.indexOf(st.id) >= 0) return 'Not from here.';
    if (config.phoneLaunch === 'window') {
      const P = root.Play13, here = root.Phone13 && root.Phone13.here;
      if (!P || !P.isOpen || !P.isOpen() || (P.ending && P.ending())) return 'In free time.';
      if (P.busy) return 'Not now.';
      if (!here || here.scene !== 'yard' || !root.Phone13.backHook) return 'Outside, on the quad.';
    }
    return '';
  }
  function canLaunch() { return !whyNot0(); }
  // the page he left, as he left it: set by a phone launch, read once by the page when he comes back (opening/economy.js)
  function keepPlace(s) {
    const st = s.mission && s.mission.step && s.mission.step(), here = root.Phone13 && root.Phone13.here;
    if (!st || !here) { f('rm.back', null); return; }
    f('rm.back', { m: s.state.mission, step: st.id, clock: s.time.get(), scene: here.scene, x: +here.x.toFixed(2), y: +here.y.toFixed(2), z: +(here.z || 0).toFixed(2), h: +(here.h || 0).toFixed(3) });
  }
  function comeBack(stepId) {
    const s = S(), b = s && f('rm.back'); if (!b || typeof b !== 'object') return null;
    f('rm.back', null);
    if (b.m !== s.state.mission || b.step !== stepId) return null;
    if (typeof b.clock === 'number' && s.time) s.time.set(b.clock);
    return b;
  }
  function launch(id, play, opts) {
    const r = BY[id], s = S(); if (!r || !s) return false;
    play = play === 'trial' ? 'trial' : 'rematch';
    opts = opts || {};
    const here = root.location ? root.location.href.replace(/([#&])(sv|j)=[^&]*/g, '$1').replace(/&&+/g, '&').replace(/#&/, '#') : '';
    const hi = here.indexOf('#'), path = hi < 0 ? here : here.slice(0, hi), hash = hi < 0 ? '' : here.slice(hi);   // the hash may hold paths of its own
    const back = opts.back || path.split('/').slice(-1 - depth()).join('/') + hash;   // from the game's folder: opening/The-13th-Sign-Opening.html#m=...
    s.flag('races.from', back);
    if (opts.back) f('rm.back', null); else keepPlace(s);     // from the phone: where he stood, and when
    s.save();
    const url = withHash(up() + r.page, { from: 'menu', play, race: id, back: encodeURIComponent(back), j: 'phone', sv: blob() });
    if (s.phone && s.phone.isOpen) s.phone.close();
    if (opts.dry) return url;
    if (s.join && s.join.go && s.join.on !== false) s.join.go(url); else root.location.href = url;
    return url;
  }

  // ------------------------------------------------------------------ at the line
  function settle(res) {
    const r = BY[res.race], s = S(); if (!r || !s) return null;
    const out = { purse: 0, medal: 0, best: false, play: res.play };
    const t = num(res.time);
    if (res.play === 'trial') {
      if (res.par) { f('tt.' + r.id + '.par', Math.round(res.par * 10) / 10); f('tt.' + r.id + '.pv', PV); }
      if (res.won && t) {
        const [g, sv, b] = medals(r.id); out.medal = t <= g ? 3 : t <= sv ? 2 : t <= b ? 1 : 0;
        const old = num(f('tt.' + r.id)); if (old === null || t < old) { f('tt.' + r.id, Math.round(t * 100) / 100); out.best = true; }
        if (out.medal > (num(f('tt.' + r.id + '.medal')) || 0)) f('tt.' + r.id + '.medal', out.medal);
      }
    } else {
      f('rm.' + r.id + '.tries', (num(f('rm.' + r.id + '.tries')) || 0) + 1);
      if (res.won) {
        f('rm.' + r.id + '.wins', (num(f('rm.' + r.id + '.wins')) || 0) + 1);
        out.purse = f('rm.' + r.id + '.paid') ? 0 : r.purse;          // the side bet (spec §9.1): once, on the first rematch won
        if (out.purse) { f('rm.' + r.id + '.paid', 1); if (root.Money13) root.Money13.earn(out.purse, 'Side bet \u00b7 ' + r.rival); }
        out.first = (num(f('rm.' + r.id + '.wins')) || 0) === 1;
      }
      if (res.won && t) { const old = num(f('best.' + r.id)), st = num(f(r.id + '.time')), was = old !== null ? old : st; if (was === null || t < was) { f('best.' + r.id, Math.round(t * 100) / 100); out.best = true; } }
    }
    if (s.save) s.save();
    return out;
  }
  function back() {
    const s = S(); const h = hashArgs(); let to = h.back || (s && s.flag('races.from')) || '';
    to = /^[a-z]+:/i.test(to) ? to : up() + (to || 'PLAY.html#races');
    const url = withHash(to, { sv: s ? blob() : null, j: 'race' });
    if (s && s.join && s.join.go) s.join.go(url); else root.location.href = url;
    return url;
  }
  function hashArgs() {
    const o = {}; const h = (root.location && root.location.hash || '').slice(1);
    for (const kv of h.split('&')) { const i = kv.indexOf('='); if (i > 0) { try { o[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1)); } catch (e) { o[kv.slice(0, i)] = kv.slice(i + 1); } } else if (kv) o[kv] = ''; }
    return o;
  }

  const R = root.Races13 = { list: LIST, by: BY, MEDAL, config, raced, unlocked, record, book, totals, medals, par, clock, launch, finish: settle, back, canLaunch, whyNot, comeBack, withHash, _blob: () => blob() };

  // ------------------------------------------------------------------ on the race page itself
  const H = hashArgs();
  const kitHere = typeof raceStep === 'function' && typeof ROUTE === 'object' && !!root.document && typeof testing !== 'undefined' && !testing;
  if (!kitHere || !H.play || !BY[H.race]) return;
  const play = H.play === 'trial' ? 'trial' : 'rematch', race = BY[H.race];
  R.playing = { play, race: race.id };
  try {
    const M = root.RACE_MODES;
    // A trial runs the road alone, but some roads' own set-up (hooks() in cancer, taurus, capricorn, sagittarius ... story.js) reads its
    // first rival as it builds: lend it the rivals for that call, then take them away again
    const lend = play === 'trial' ? (ROUTE.opponents || []).map(o => Object.assign({}, o, { g: o.g || o.grid || [0, o.lane || 0] })) : [];
    if (lend.length && typeof hooks === 'function') {
      const h0 = hooks;
      hooks = function () {
        const list = typeof RT === 'object' && RT && RT.opponents || ROUTE.opponents, was = list.length;
        if (!was) list.push(...lend);
        try { return h0.apply(this, arguments); } finally { if (!was) list.length = 0; }
      };
    }
    if (M && typeof M[play] === 'function') M[play](ROUTE, race);
    else if (play === 'rematch') {
      (ROUTE.opponents || []).forEach(o => { o.pace = (o.pace || 1) * 1.03; });
      if (ROUTE.mode !== 'race' && ROUTE.mode !== 'timetrial') ROUTE.mode = 'race';
    } else {
      const len = +ROUTE.length || race.len;
      ROUTE.mode = 'timetrial'; ROUTE.opponents = []; ROUTE.intro = false; if (ROUTE.duel) ROUTE.duel = null; ROUTE.limit = Math.round(len / 24); ROUTE.bonus = 0; ROUTE.failGo = false;   // a generous clock: the medal is judged at the line
      ROUTE.failText = 'Out of time'; ROUTE.winText = 'Time';
    }
    ROUTE.store = 'xiii.' + play + '.' + race.id;          // its own best on the kit's title, apart from the story's
    if (typeof phone === 'function') phone = () => {};         // a road's own story texts on the way (Going Home's), as ../routes/road-story.js does in the story
  } catch (e) { console.error(e); }

  const boot = () => {
    const s = S(); if (!s) return;
    try { s.boot({ manual: true, fadeIn: false }); } catch (e) { console.error(e); }
    if (s.phone) s.phone.enabled = false;
  };
  if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', boot); else setTimeout(boot, 0);

  // the gold time: the road driven at the opponents' own clean pace (race.js roadPace, pace 1, Vera's), plus a standing start
  // race-difficulty: a car's from race.js (AIK.trialPar, the real cornering) where the page has it, as its trial will measure it
  function cleanPar() { try { if (race.ride === 'car' && typeof AIK === 'object' && AIK && typeof AIK.trialPar === 'function') return Math.round(AIK.trialPar() * 10) / 10; if (typeof roadPace !== 'function' || typeof finish !== 'number') return 0; let t = 2.5; for (let s = 0; s < finish; s += 5) t += 5 / Math.max(12, roadPace(s)); return Math.round(t * 10) / 10; } catch (e) { return 0; } }
  let parSet = false;
  let slipEl = null, shown = 0;
  const step0 = raceStep;
  raceStep = function (q, h, a) {
    step0.apply(this, arguments);
    if (!q) return;
    if (typeof RT === 'object' && RT && +RT.par > 0) { if (f('tt.' + race.id + '.par') !== +RT.par) f('tt.' + race.id + '.par', +RT.par); if (f('tt.' + race.id + '.pv') !== PV) f('tt.' + race.id + '.pv', PV); parSet = true; }   // racing's par (a trial)
    else if (!parSet) { parSet = true; if (!f('tt.' + race.id + '.par') || race.ride === 'car' && f('tt.' + race.id + '.pv') !== PV) { const p = cleanPar(); if (p) { f('tt.' + race.id + '.par', p); if (race.ride === 'car' && typeof AIK === 'object') f('tt.' + race.id + '.pv', PV); } } }
    if (!q.end) { q.rmDone = 0; return; }
    if (q.rmDone) return; q.rmDone = 1;
    let par_ = 0; try { par_ = typeof RT === 'object' && RT.par ? RT.par : cleanPar(); } catch (e) { par_ = 0; }
    const won = play === 'trial' ? !q.fail && (!!q.won || q.finishTime > 0 && q.finishTime <= ((typeof RT === 'object' && +RT.limit) || 1e9)) : !!q.won || q.place === 1;   // a trial counts when he reaches the line inside the clock
    const out = settle({ race: race.id, play, won, place: q.place, time: q.finishTime, par: par_ }) || {};
    setTimeout(() => showSlip(won, q, out), 1400);
  };
  function showSlip(won, q, out) {
    const doc = root.document;
    if (!slipEl) {
      const css = doc.createElement('style');
      css.textContent = '.r13s{position:fixed;right:2.4vw;top:12vh;width:330px;z-index:2147481000;font:bold 15px Arial,sans-serif;opacity:0;transform:translateX(16px);transition:opacity .3s,transform .3s;pointer-events:none}' +
        '.r13s.on{opacity:1;transform:none}.r13s header{display:flex;justify-content:space-between;background:#0d2c46ee;border-bottom:2px solid #8fd0ff;padding:8px 14px;color:#e7f4ff;letter-spacing:.14em}' +
        '.r13s header b{color:#f3d98a;letter-spacing:.24em}.r13s header b.lost{color:#ff9d8c}.r13s p{margin:4px 0 0;background:#e0f1eae8;color:#10243c;padding:8px 14px}.r13s p em{font-style:normal;color:#5a6b80;margin-right:10px;letter-spacing:.08em}' +
        '.r13s footer{margin-top:4px;background:#05070fd8;padding:7px 14px;font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:#cfc6ad}.r13s footer i{font-style:normal;color:#f3d98a}';
      doc.head.appendChild(css); slipEl = doc.createElement('div'); slipEl.className = 'r13s'; doc.body.appendChild(slipEl);
    }
    const head = play === 'trial' ? 'TIME TRIAL \u00b7 ' + race.title.toUpperCase() : 'REMATCH \u00b7 ' + (race.rival || race.title).toUpperCase();
    const res = play === 'trial' ? (out.medal ? MEDAL[out.medal].toUpperCase() : 'NO MEDAL') : (won ? 'WON' : 'LOST');
    const rows = [];
    rows.push('<p><em>TIME</em>' + clock(q.finishTime) + (out.best ? ' \u00b7 best' : '') + '</p>');
    if (play === 'trial') { const m = medals(race.id); rows.push('<p><em>G / S / B</em>' + m.map(clock).join(' \u00b7 ') + '</p>'); }
    else rows.push('<p><em>SIDE BET</em>' + (out.purse && root.Money13 ? '+' + root.Money13.fmt(out.purse) : '\u2014') + '</p>');
    if (root.Money13) rows.push('<p><em>WALLET</em>' + root.Money13.fmt(root.Money13.balance()) + '</p>');
    slipEl.innerHTML = '<header><span>' + head + '</span><b class="' + (won ? '' : 'lost') + '">' + res + '</b></header>' + rows.join('') +
      '<footer><i>Enter</i> again \u00a0 <i>Esc</i> back</footer>';
    slipEl.classList.add('on'); shown = performance.now();
  }
  // after the finish, Esc goes back where the race was started (the kit's Enter still races again)
  root.addEventListener('keydown', e => {
    if (!slipEl || !slipEl.classList.contains('on') || performance.now() - shown < 600) return;
    if (e.code === 'Escape' || e.code === 'Backspace') { e.preventDefault(); e.stopImmediatePropagation(); slipEl.classList.remove('on'); back(); }
    else if (e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space') slipEl.classList.remove('on');
  }, true);
})(typeof window !== 'undefined' ? window : globalThis);
