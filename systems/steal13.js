/* steal13.js · The 13th Sign · light fingers (mischief, 24 Dec 2026). window.Steal13. Needs mischief13.js (fight13.js for "Make me").
 *
 * From rich kids and the school, small things, comic consequences:
 *   Pickpocket: come up behind someone (his back to you, within a step) and hold E for a second. Marks look round now and then: a "..." over
 *     his head first, then he turns. Still lifting when he turns: caught. Some never look (headphones), some always do (Pierce).
 *   Rummage: a locker, a desk, a bag. Hold E longer; anyone who can see you while you do it catches you.
 *   Take: something left on a table or a bench. A quick E, if nobody is looking.
 * Caught: the owner (or whoever saw) has words, then a choice on screen: E give it back · F make me (a fight) · Space/R run (he chases you a few
 *   seconds) · B pay him off (Rep13.price: the Regents want more). Staff who catch you don't negotiate: it goes back and you get a demerit.
 * What is taken goes into the pockets (Mischief13.give; the phone's Standing → Pockets page). Things are used elsewhere: Steal13.USES
 *   (a prefect's keys open a gate, Tripp's letter is leverage: flag `leverage.tripp`). Money goes to the cash (Money13 if present).
 *
 *   Steal13.mark({ who, item, label, glance: { every: [a, b], dur, tell } | false, cash, when, missed: 'line when he notices it gone' })
 *   Steal13.stash({ id, at: [x, y] | fn, scene, label, item, owner, hold: 1.6, kind: 'rummage' | 'take', when })
 *   Steal13.clear() · Steal13.on(event, fn): taken, caught, settled · Steal13.LINES (drafts)
 */
(function (root) {
  'use strict';
  if (root.Steal13 && root.Steal13._v) return;
  const M = root.Mischief13; if (!M) throw Error('steal13.js needs mischief13.js first');
  const { sin, cos, atan2, hypot, abs, min, PI } = Math;
  const { wrap } = M.util;
  const St = root.Steal13 = { _v: 1, marks: [], stashes: [], chase: null };
  const ears = {};
  St.on = (ev, fn) => { (ears[ev] = ears[ev] || []).push(fn); };
  const emit = (ev, ...a) => (ears[ev] || []).forEach(fn => { try { fn(...a); } catch (e) { console.error(e); } });
  const pick = l => l && l.length ? l[Math.floor(Math.random() * l.length)] : '';

  // the words (drafts, house voice: new lines, they need the user's yes)
  const LINES = St.LINES = {
    caught: { any: ['That\u2019s mine.', 'Excuse me. That\u2019s mine.', 'Are you\u2026 in my pocket?'], regent: ['Elliot. That\u2019s mine.', 'Is this a public school thing?'], staff: ['Mr. Ophiuchus. Put it back.'], prefect: ['Name. I know your name. I\u2019m writing it anyway.'], saw: ['I saw that.'] },
    back: { any: ['Thank you. Weirdo.', 'Don\u2019t.'], regent: ['Good boy.'] },
    paid: { any: ['Fine. I didn\u2019t see anything.'], regent: ['Twenty? What is this, a tip?', 'Fine. Buy yourself a nicer jacket.'] },
    chase: { any: ['Hey!', 'Come back here!'], gaveup: ['I know where you sleep.', 'I know your room number.'], got: ['Mine.'] },
    missed: ['Has anybody seen my\u2026?', 'Where\u2019s my\u2014']
  };
  // the things themselves (Mischief13.ITEMS): words for the phone's Pockets page
  M.item('ipod', { name: 'Sam\u2019s iPod', text: 'Four thousand songs. One band.', kind: 'loot' });
  M.item('money-clip', { name: 'A money clip', text: 'Silver, somebody else\u2019s initials.', kind: 'loot' });
  M.item('ski-pass', { name: 'Hugo\u2019s ski pass', text: 'Gstaad. Expired in March.', kind: 'loot' });
  M.item('betting-slip', { name: 'Pierce\u2019s slip', text: '"Tripp by a length." Twenty dollars.', kind: 'loot' });
  M.item('ashby-notebook', { name: 'Ashby\u2019s notebook', text: '\u201cFitz: hair.\u201d And your name, a few times.', kind: 'loot' });
  M.item('prefect-keys', { name: 'Ashby\u2019s keys', text: 'Every door he\u2019s allowed through. Two he isn\u2019t.', kind: 'key' });
  M.item('tripp-letter', { name: 'A letter to Tripp', text: 'From Dartmouth. One word: waitlisted.', kind: 'leverage' });
  M.item('fitz-comb', { name: 'Fitz\u2019s comb', text: 'Tortoiseshell. Warm.', kind: 'loot' });
  // used elsewhere: the girls' house gate (stealth/girlshouse.js), a word with Tripp (the flag; play-design's lines read it)
  St.USES = { 'prefect-keys': { door: 'whitcombe-gate' }, 'tripp-letter': { leverage: 'tripp' } };
  St.leverage = who => !!M.flag('leverage.' + who);

  const flag = M.flag;
  const done = id => !!flag('steal.' + id);
  const typeOf = c => { const r = M.role(c); return r === 'regent' ? 'regent' : r === 'prefect' ? 'prefect' : r === 'staff' ? 'staff' : 'any'; };
  const lineFor = (set, c) => pick(set[typeOf(c)] || set.any || []);

  // ------------------------------------------------------------ marks: pickpocket
  St.mark = function (o) {
    const m = Object.assign({ hold: 1.0, glance: { every: [4, 9], dur: 1.3, tell: .5 } }, o); St.marks.push(m);
    const id = 'pp-' + o.who + '-' + o.item;
    const who = () => m.c && !m.c.gone ? m.c : (m.c = M.find(o.who));
    M.spot({ id, kind: 'steal', r: 1.0, hold: m.hold, cone: 1.6,
      at: () => { const c = who(); return c ? [c.x, c.y] : null; },
      label: () => 'Lift ' + (m.label || M.label(who()) + '\u2019s ' + (M.ITEMS[o.item] ? M.ITEMS[o.item].name.replace(/^.*\u2019s\s/, '') : 'wallet')),
      when: () => { const c = who(), p = M.player(); return !!c && !done(id) && !c.mfighting && !c.mbusy && !St.chase && (!o.when || o.when()) && behind(c, p) && (p.v || 0) < 1.7; },
      start: () => { M.body(M.player(), 'pickpocket', { target: who() }); },
      during: () => { const c = who(), p = M.player(); if (!c) return false; if ((M.glancing(c) || !behind(c, p, 1.3)) && M.sees(c, p.x, p.y, { near: 1.5 })) { caught(c, c, id, o.item, false); return false; } return true; },
      use: () => { const c = who(); flag('steal.' + id, 1); M.spendTime(5); if (o.cash) { M.earn(o.cash, 'pickpocket'); M.toast('$' + o.cash, M.ITEMS[o.item] ? M.ITEMS[o.item].name : ''); } else M.give(o.item); M.rep('school', 0, ''); emit('taken', o.item, c); St.after(o.missedIn || 30 + Math.random() * 20, () => { const q = who(); if (q && !q.gone) M.say(M.speaker(q), o.missed || pick(LINES.missed), 1600); }); }
    });
    m.spot = id;
    if (o.glance !== false) St.after(.1, () => { const c = who(); if (c) M.glancer(c, m.glance); });
    return m;
  };
  // behind him: Eli is in the half-circle at his back (k: how strict, 1 = 90 degrees either side of straight behind)
  function behind(c, p, k) { if (!c || !p) return false; const a = abs(wrap(atan2(p.x - c.x, p.y - c.y) - c.h)); return a > PI - (k || 1.05); }
  St.behind = behind;

  // ------------------------------------------------------------ stashes: rummage, take
  St.stash = function (o) {
    const s = Object.assign({ kind: 'rummage', hold: o.kind === 'take' ? .35 : 1.6 }, o); St.stashes.push(s);
    const id = 'st-' + s.id;
    let last = 0;
    M.spot({ id, kind: 'steal', r: s.r || 1.3, hold: s.hold, scene: s.scene, at: s.at,
      label: s.label || (s.kind === 'take' ? 'Take it' : 'Go through it'),
      when: () => !done(id) && !St.chase && (!s.when || s.when()),
      start: () => { M.body(M.player(), s.kind === 'take' ? 'pickpocket' : 'rummage'); last = 0; },
      during: (k, dt) => { last -= dt; if (last > 0) return true; last = .25; const p = M.player(), w = M.witnesses(p.x, p.y).filter(c => M.role(c) !== 'crew' && c.mwitness !== false)[0]; if (w) { const owner = s.owner ? M.find(s.owner) : null; caught(w, owner || w, id, s.item, w !== owner); return false; } return true; },
      use: () => { flag('steal.' + id, 1); M.spendTime(s.mins === undefined ? 5 : s.mins); if (s.cash) { M.earn(s.cash, 'stash'); M.toast('$' + s.cash, s.label); } if (s.item) M.give(s.item); const u = St.USES[s.item]; if (u && u.leverage) flag('leverage.' + u.leverage, 1); if (s.taken) try { s.taken(); } catch (e) { /* */ } emit('taken', s.item, null); }
    });
    return s;
  };

  // ------------------------------------------------------------ caught: words, then the choice
  function caught(w, owner, id, item, saw) {
    const p = M.player(); M.face(w, p.x, p.y); M.face(p, w.x, w.y);
    const role = M.role(w), name = M.label(w);
    emit('caught', w, item);
    M.mark('caught', { at: () => [w.x, w.y, 2.2], text: '!', color: '#ff5a3c' });
    St.after(2.2, () => M.mark('caught'));
    if (role === 'staff' || role === 'prefect') {                   // no negotiating with staff or a prefect: it goes back, a demerit (§5.1, §5.3)
      M.say(M.speaker(w), lineFor(LINES.caught, w), 1600);
      M.demerit(1, 'Stealing'); M.rep('staff', -3, name + ' caught him stealing');
      M.freeze(true); St.after(1.6, () => M.freeze(false));
      flag('steal.caught', (+flag('steal.caught') || 0) + 1);
      return;
    }
    M.say(M.speaker(w), saw ? pick(LINES.caught.saw) : lineFor(LINES.caught, w), 1500);
    flag('steal.caught', (+flag('steal.caught') || 0) + 1);
    const R = root.Rep13, g = R ? R.groupOf(M.nameOf(owner)) : 'school', price = R ? R.price(typeOf(w) === 'regent' ? 40 : 20, M.nameOf(w)) : 20;
    const opts = [{ key: 'use', label: 'Give it back', act: () => { M.rep(g, -2, 'Caught with his hand in ' + M.label(owner) + '\u2019s pocket'); M.say(M.speaker(w), lineFor(LINES.back, w), 1300); emit('settled', 'back', w); } }];
    if (root.Fight13 && root.Fight13.fightable(w)) opts.push({ key: 'hit', label: 'Make me', act: () => { root.Fight13.start(w, { why: 'steal' }); flag('steal.' + id, 0); emit('settled', 'fight', w); } });
    opts.push({ key: 'shove', label: 'Run', act: () => { St.chase = { c: w, t: 0, id, home: { x: w.x, y: w.y, h: w.h, clip: w.clip, z: w.z || 0 } }; M.say(M.speaker(w), pick(LINES.chase.any), 1000); emit('settled', 'run', w); } });
    if (M.cash() >= price) opts.push({ key: 'bribe', label: 'Pay ' + (w === owner ? 'him' : 'him off') + ' $' + price, act: () => { M.spend(price, 'a bribe'); M.say(M.speaker(w), lineFor(LINES.paid, w), 1500); M.rep(g, 1, 'Paid ' + name + ' off'); emit('settled', 'paid', w); } });
    St.after(.9, () => M.choose({ title: name, options: opts, timeout: 7, def: 'use' }));
  }
  St.caught = caught;

  // ------------------------------------------------------------ a short chase after "Run"
  function chase(dt) {
    const C = St.chase; if (!C) return;
    const c = C.c, p = M.player(); C.t += dt;
    if (C.back) { const d = hypot(C.home.x - c.x, C.home.y - c.y); if (d > .3) { const h = atan2(C.home.x - c.x, C.home.y - c.y); c.h = h; M.move(c, sin(h) * 1.3 * dt, cos(h) * 1.3 * dt); c.v = 1.3; return; } Object.assign(c, { x: C.home.x, y: C.home.y, h: C.home.h, clip: C.home.clip, z: C.home.z, v: 0 }); St.chase = null; return; }
    if (c.clip === 'sit' || c.clip === 'sittalk') { c.clip = 'stand'; c.z = 0; }
    const d = M.dist(c, p), h = atan2(p.x - c.x, p.y - c.y); c.h = h;
    if (d > .9) { const v = 3.5; M.move(c, sin(h) * v * dt, cos(h) * v * dt); c.v = v; }
    if (d <= .95) { M.body(p, 'stagger', { dir: h, dist: .9 }); M.say(M.speaker(c), pick(LINES.chase.got), 1000); flag('steal.' + C.id, 0); M.rep('school', -2, 'Caught by ' + M.label(c) + ' after running'); C.back = 1; c.v = 0; return; }
    if (d > 14 || C.t > 6) { M.say(M.speaker(c), pick(LINES.chase.gaveup), 1500); M.rep(root.Rep13 ? root.Rep13.groupOf(M.nameOf(c)) : 'school', -3, 'Got away from ' + M.label(c)); C.back = 1; }
  }

  // game-clock timers
  const timers = [];
  St.after = (s, fn) => { timers.push({ t: s, fn }); };
  St.tick = function (dt) {
    for (let i = timers.length - 1; i >= 0; i--) { timers[i].t -= dt; if (timers[i].t <= 0) { const t = timers.splice(i, 1)[0]; try { t.fn(); } catch (e) { console.error(e); } } }
    if (!M.quiet()) chase(dt);
  };
  St.clear = () => { for (const m of St.marks) { M.unspot(m.spot); if (m.c) M.unglance(m.c); } for (const s of St.stashes) M.unspot('st-' + s.id); St.marks.length = 0; St.stashes.length = 0; St.chase = null; };
  M.use({ tick: St.tick });
  if (typeof module !== 'undefined' && module.exports) module.exports = St;
})(typeof window !== 'undefined' ? window : globalThis);
