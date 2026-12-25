/* fight13.js · The 13th Sign · schoolyard fights (mischief, 24 Dec 2026). window.Fight13. Needs mischief13.js; rep13.js for the consequences.
 *
 * How it plays (docs/design/WEEKEND-PLAY.md §5.1; Bully's rules, slapstick only: no weapons, no blood, a knockdown is a pratfall and he gets up
 * embarrassed and straightens his tie):
 *   F punch (three in a row: the third knocks him back) · Space or R shove (breaks a block, knocks him back) · Q block (with a direction: dodge)
 *   G grab, a headlock: works on someone blocking, dazed or worn out; held, F is a noogie (or the finish once he is worn down), Space throws him off
 *   E, while he sits there beaten: one humiliation (the wedgie, into the hedge or the pond where there is one, the noogie)
 *   C next target · T taunt (he comes on harder; the crowd likes it). Pad: X punch, B shove, LB block, RB grab, A humiliate, R3 target, D-pad up taunt.
 * Composure, not health: a bar each, refilling slowly when nobody is hitting. At zero: a pratfall. Some give up first (Hollis when his jacket
 * is touched, at about a third). Three endings: a pratfall, a surrender, or staff arriving.
 * Who (§5.1): Brooks, Hollis and Fitz (Fitz only once his hair has been mentioned: T first); Tripp never ("No, good.", then Brooks); Ashby never
 * (he runs, and tells: catch him and he hands over his notebook); North Hall boys play-fight if Eli shoves first (no demerit, no reputation);
 * staff, girls, the twelve and the clubs are never fought. Words: play-design's (Sign13Data.barks['play-fight'], ['play-taunt'], the
 * play-fight-<staff> talks) when the page has them, else the drafts below.
 * The AI by type (TYPES): jocks charge and shove, the Regents taunt, block and quit, prefects grab (a grab that lands = restrained = caught),
 * riders are hard. Friends of the one you hit (same group, close by) join in. Students nearby gather in a ring and cheer; staff and
 * prefects who see a punch come running (Coach Donnelly cannot be outrun); students who saw it tell Ashby (a demerit later).
 * Consequences (Rep13): demerits, group standing, `fight.won` / `fight.lost` / `fight.caught` counts.
 *
 *   Fight13.start(char, { why }) · Fight13.active (the fight or null) · Fight13.end(why) · Fight13.fightable(char)
 *   Fight13.places = { hedges: [[x0,y0,x1,y1],...], ponds: [[x,y,r],...] }   where a finisher can put someone (the page sets them)
 *   Fight13.LINES (the words, drafts) · Fight13.TYPES (the fighters) · Fight13.on(event, fn): start, hit, down, quit, end, caught
 */
(function (root) {
  'use strict';
  if (root.Fight13 && root.Fight13._v) return;
  const M = root.Mischief13; if (!M) throw Error('fight13.js needs mischief13.js first');
  const { sin, cos, atan2, hypot, min, max, abs, PI, random } = Math;
  const { wrap, clamp } = M.util;
  const F = root.Fight13 = { _v: 1, active: null, places: { hedges: [], ponds: [] } };

  const TYPES = F.TYPES = {
    eli: { max: 1, power: 1, quit: 0, speed: 0, think: 1 },
    jock: { max: 1.35, power: 1.2, speed: 2.4, aggr: .72, read: .22, blockP: .2, shoveP: .45, grabP: .16, quit: 0, think: .34, reach: 1.15, charge: 1 },
    regent: { max: .85, power: .8, speed: 2.0, aggr: .42, read: .35, blockP: .38, shoveP: .2, grabP: .05, quit: 0, think: .4, reach: 1.1, taunt: .22 },
    prefect: { max: 1.1, power: .8, speed: 2.7, aggr: .45, read: .5, blockP: .5, shoveP: .15, grabP: .55, quit: 0, think: .3, reach: 1.1, restrain: 1 },
    student: { max: .9, power: .85, speed: 2.1, aggr: .35, read: .25, blockP: .3, shoveP: .25, grabP: .05, quit: .42, think: .44, reach: 1.1, taunt: .1 },
    rider: { max: 1.5, power: 1.25, speed: 2.2, aggr: .6, read: .42, blockP: .45, shoveP: .3, grabP: .2, quit: 0, think: .3, reach: 1.2 }
  };
  const MOVES = F.MOVES = {
    hit: { wind: .15, act: .08, rec: .2, reach: 1.25, arc: 1.0, dmg: .12, stun: .3, push: .25, body: 'punch' },
    hit3: { wind: .2, act: .1, rec: .32, reach: 1.3, arc: 1.0, dmg: .2, stun: .6, push: 1.0, body: 'punch' },
    shove: { wind: .14, act: .1, rec: .32, reach: 1.35, arc: .95, dmg: .04, stun: .7, push: 1.35, breaks: 1, body: 'shove' },
    grab: { wind: .12, act: .1, rec: .45, reach: 1.05, arc: .85, body: 'grab' },
    knee: { wind: .12, act: .08, rec: .25, reach: 1.4, arc: 3, dmg: .1, stun: .2, push: 0, body: 'punch' }
  };
  // the words. Drafts in the house voice (writing/VOICE.md): new lines, they need the user's yes. Keys: by type, or by person ('fitz').
  const LINES = F.LINES = {
    regent: { taunt: ['Careful. This is cashmere.', 'My father has people for this.', 'Is this how they do it at your last school?'], hit: ['Not the face.', 'Ow. Rude.'],
      down: ['My scarf.', 'That was a cheap one.'], quit: ['Fine! Fine. It\u2019s dry clean only.', 'Okay. You win. It\u2019s yours. Whatever it is.'], win: ['Elliot. Get up. It\u2019s embarrassing.'] },
    fitz: { taunt: ['This? It\u2019s Italian.', 'Not the jaw. People look at the jaw.'], quit: ['Fine! It\u2019s Italian! Fine!'], down: ['My good side.'], wedgie: ['These are Sea Island cotton!'] },
    jock: { taunt: ['Come on, new boy.', 'Postgrad year. I\u2019ve got all day.'], hit: ['That all?'], down: ['Wet grass.', 'I slipped.'], win: ['Stay down. Coach likes me.'] },
    prefect: { taunt: ['That\u2019s a prefect you\u2019re looking at.'], restrain: ['Got him. I\u2019ve got him. Somebody write this down.'], down: ['This is going in the book.'] },
    student: { taunt: ['Not the blazer.'], down: ['Ow.', 'My mother irons these.'], quit: ['Okay! Okay. You win.'], win: ['Huh. I won.'] },
    rider: { taunt: ['Go home, Porsche.'], down: ['Huh.'], win: ['Bikes only.'] },
    finish: { wedgie: ['These are new!', 'My mother irons these!'], hedge: ['That\u2019s boxwood!', 'Somebody get Briggs.'], pond: ['Dry clean only!', 'It\u2019s cold!'], noogie: ['Not the hair. Not the hair.'] },
    crowd: ['Fight!', 'Fight! Not on the grass!', 'Ten on the new boy.', 'Twenty on the cashmere.', 'Somebody get Ashby.', 'Is this allowed?', 'That\u2019s going in the book.', 'Do it again.'],
    staff: { alert: ['Hey! Hey!', 'Break it up!'], caught: ['Name. Year. Demerit.'], lost: ['I know your face.'] },
    donnelly: { alert: ['Hey! Ophiuchus!', 'Break it up! Now!'], caught: ['Laps. Monday. Six a.m.', 'You want a sport? Wrestling. Tryouts Tuesday.'], lost: ['I know your face, new boy.'] },
    ashby: { alert: ['Stop! Prefect!'], caught: ['Name. I know your name. I\u2019m writing it anyway.'], lost: ['I\u2019m writing it down anyway.'], told: ['Ashby wrote it down.'] },
    benedict: { alert: ['Gentlemen.'], caught: ['I didn\u2019t see anything. I\u2019d like that noted.'], lost: [''] },
    eli: { win: ['Sorry about the scarf.', ''], lose: ['Wet grass.'], staff: ['No.'] }
  };
  const ears = {};
  F.on = (ev, fn) => { (ears[ev] = ears[ev] || []).push(fn); };
  const emit = (ev, ...a) => (ears[ev] || []).forEach(fn => { try { fn(...a); } catch (e) { console.error(e); } });
  F.rand = random;                                   // tests replace it with a seeded one
  const R = () => F.rand();
  const pickL = (list) => list && list.length ? list[Math.floor(R() * list.length) % list.length] : '';
  // play-design's barks first: Sign13Data.barks['play-taunt' | 'play-fight'] = [{ who, text, after: 'won' | 'lost' }]
  const playBarks = key => { const D = root.Sign13Data, B = D && D.barks && D.barks[key]; return Array.isArray(B) ? B : (B && B.barks) || []; };
  const PLAYKIND = { taunt: ['play-taunt', null], hit: ['play-fight', 'none'], down: ['play-fight', 'lost'], quit: ['play-fight', 'lost'] };
  const usedPlay = new Set();                         // each of their lines once a fight, then the drafts
  F.playLine = (c, kind) => { const k = PLAYKIND[kind]; if (!k) return ''; const who = M.nameOf(c); const L = playBarks(k[0]).filter(b => M.util.norm(b.who) === who && (k[1] === null || (k[1] === 'none' ? !b.after : b.after === k[1])) && !usedPlay.has(b.text)); if (!L.length) return ''; const t = pickL(L).text; usedPlay.add(t); return t; };
  const line = (c, kind) => { const n = M.nameOf(c), t = c.mtype || typeOf(c); return F.playLine(c, kind) || pickL((LINES[n] && LINES[n][kind]) || (LINES[t] && LINES[t][kind])); };
  const barkOf = (c, kind) => { const l = line(c, kind); if (l) M.say(M.speaker(c), l, 900 + l.length * 50); };

  function typeOf(c) { if (c.mtype) return c.mtype; const r = M.role(c); return r === 'regent' ? 'regent' : r === 'jock' ? 'jock' : r === 'prefect' ? 'prefect' : 'student'; }
  F.typeOf = typeOf;
  F.fightable = c => !!c && !c.gone && c.mfight !== false && !c.msit && (c.mfight === true || M.role(c) === 'regent' && M.nameOf(c) !== 'tripp' || M.role(c) === 'crew' || M.role(c) === 'jock' && c.mfight === true);
  const fighter = (c, type) => { const P = TYPES[type] || TYPES.student; return { c, type, P, max: P.max, st: P.max, act: null, stun: 0, block: 0, inv: 0, combo: 0, comboT: 0, grap: null, think: .3 + R() * .3, aggro: 0, side: R() < .5 ? -1 : 1, strafe: 0, out: null, home: { x: c.x, y: c.y, h: c.h, clip: c.clip, z: c.z || 0 }, quitAt: P.quit * P.max, hitT: 9 }; };

  // ------------------------------------------------------------ start and end
  F.start = function (c, o) {
    o = o || {};
    if (F.active || !F.fightable(c)) return null;
    const p = M.player(); if (!p) return null;
    usedPlay.clear();
    const fight = F.active = { eli: Object.assign(fighter(p, 'eli'), { st: 1 }), foes: [], lock: null, t: 0, crowd: [], seen: [], told: [], resp: null, why: o.why || '', ended: false, hype: 0, cheerT: 1, outT: 0, play: M.role(c) === 'crew', humT: 0, humO: null };
    fight.eli.st = fight.eli.max = TYPES.eli.max;
    const add = (q) => { const f = fighter(q, M.role(q) === 'crew' ? 'student' : typeOf(q)); if (M.role(q) === 'crew') { f.P = Object.assign({}, f.P, { quit: .5, power: .5 }); f.quitAt = .5 * f.max; } f.aggro = .3; fight.foes.push(f); q.mfighting = 1; if (/^(sit|sittalk|sitx|lean)$/.test(q.clip)) { q.clip = 'stand'; q.z = 0; } return f; };
    fight.lock = add(c);
    for (const f of fight.foes) if (M.nameOf(f.c) === 'hollis') f.quitAt = .34 * f.max;   // Hollis gives up when his jacket is touched (§5.1)
    // his friends join in: same group, close, not already busy
    for (const q of M.people()) if (q !== c && F.fightable(q) && q.mjoin !== false && M.role(q) === M.role(c) && M.role(c) === 'regent' && M.dist(q, c) < 7 && fight.foes.length < 3) add(q);
    M.hint(hints());
    emit('start', fight);
    barkOf(c, 'taunt');
    return fight;
  };
  const hints = () => (F.active && F.active.humO ? M.keys([['use', 'Humiliate']]) : '') + M.keys([['hit', 'Punch'], ['shove', 'Shove'], ['block', 'Block'], ['grab', 'Grab'], ['taunt', 'Taunt']]) + (F.active && F.active.foes.filter(f => !f.out).length > 1 ? M.keys([['target', 'Target']]) : '');
  F.end = function (why) {
    const fight = F.active; if (!fight || fight.ended) return;
    fight.ended = true; fight.endWhy = why; F.active = null; M.bars = null; M.hint('');
    for (const f of fight.foes) { f.c.mfighting = 0; M.mark('fight-' + idOf(f.c)); if (!f.out) f.out = 'off'; f.c.v = 0; leaving.push({ c: f.c, home: f.home, t: f.out === 'down' || f.out === 'quit' ? 2.6 : 1.2 }); }
    M.mark('fight-lock');
    for (const k of fight.crowd) leaving.push({ c: k.c, home: k.home, t: .4 + R() * 1.2, crowd: 1 });
    fight.crowd.length = 0;
    M.freeze(false);
    consequences(fight, why);
    emit('end', fight, why);
    if (fight.resp) pending.push(fight.resp);          // the responder keeps coming after a fight that ended without him, and walks back after
    fight.resp = null;
  };
  const ids = new WeakMap(); let idN = 0;
  const idOf = c => { if (!ids.has(c)) ids.set(c, ++idN); return ids.get(c); };
  F.fighting = () => !!F.active;
  M.fighting = F.fighting;

  // ------------------------------------------------------------ moves
  function begin(f, name, target) {
    if (f.act || f.stun > 0 || f.out || f.grap) return false;
    const m = MOVES[name]; f.act = { name, m, ph: 'wind', t: 0, target };
    if (target) M.face(f.c, target.c.x, target.c.y);
    M.body(f.c, m.body, { target: target && target.c, dur: m.wind + m.act + m.rec * .6 });
    return true;
  }
  function stepAct(fight, f, dt) {
    const a = f.act; if (!a) return;
    a.t += dt;
    if (a.ph === 'wind' && a.t >= a.m.wind) { a.ph = 'act'; a.t = 0; land(fight, f, a); }
    else if (a.ph === 'act' && a.t >= a.m.act) { a.ph = 'rec'; a.t = 0; }
    else if (a.ph === 'rec' && a.t >= a.m.rec) f.act = null;
  }
  const others = (fight, f) => f === fight.eli ? fight.foes.filter(o => !o.out) : [fight.eli];
  function land(fight, f, a) {
    const m = a.m; let hit = null, best = 9;
    for (const o of others(fight, f)) {
      const d = M.dist(f.c, o.c), ang = abs(wrap(atan2(o.c.x - f.c.x, o.c.y - f.c.y) - f.c.h));
      if (d <= m.reach && ang <= m.arc && d < best) { best = d; hit = o; }
    }
    if (a.name === 'grab') { if (hit && (hit.block || hit.stun > 0 || hit.st < hit.max * .36 || f !== fight.eli && R() < .5) && !hit.inv && !hit.grap) grapple(fight, f, hit); return; }
    if (!hit) return;
    apply(fight, f, hit, m, a.name);
  }
  function apply(fight, att, def, m, name) {
    if (def.inv > 0) return;
    const dir = atan2(def.c.x - att.c.x, def.c.y - att.c.y);
    const facing = abs(wrap(atan2(att.c.x - def.c.x, att.c.y - def.c.y) - def.c.h)) < 1.4;
    if (def.block && facing && !m.breaks) { def.st -= m.dmg * att.P.power * .15; def.stun = .08; M.body(def.c, 'hit', { dir, dist: m.push * .3, dur: .2 }); sound('block'); emit('hit', att, def, 'blocked'); return; }
    if (def.block && m.breaks) { def.block = 0; def.blockT = .6; }
    def.st -= m.dmg * att.P.power; def.stun = m.stun; def.hitT = 0;
    if (def.act && def.act.ph === 'wind') def.act = null;      // a hit stops a swing
    M.body(def.c, m.push > .8 ? 'stagger' : 'hit', { dir, dist: m.push });
    sound(name === 'shove' ? 'shove' : 'hit');
    if (att === fight.eli) { fight.hype += .15; witness(fight, att, def); } else if (def === fight.eli && R() < .3) barkOf(att, 'taunt');
    else if (R() < .25) barkOf(def, 'hit');
    emit('hit', att, def, name);
    check(fight, def);
  }
  function check(fight, f) {
    if (f.out) return;
    if (f.st <= 0) { f.st = 0; down(fight, f); return; }
    if (f !== fight.eli && f.quitAt > 0 && f.st <= f.quitAt && !f.c.mnoquit) { f.out = 'quit'; f.act = null; f.grap = null; M.body(f.c, 'surrender', { dir: atan2(f.c.x - fight.eli.c.x, f.c.y - fight.eli.c.y) }); barkOf(f, 'quit'); emit('quit', f); }
  }
  function down(fight, f, how) {
    f.out = 'down'; f.act = null; f.grap = null; f.block = 0;
    if (f === fight.eli) { M.body(f.c, 'knockdown', { dur: 2.6 }); M.freeze(true); setTimeoutish(2.6, () => M.freeze(false)); }
    else if (!how) { M.body(f.c, 'knockdown', { dur: 3.4 }); barkOf(f, 'down'); if (!fight.play) { fight.humO = f; fight.humT = 3.2; } }
    emit('down', f, how);
  }
  // timers on the game clock (a page in the background does not run them early)
  const timers = [];
  function setTimeoutish(s, fn) { timers.push({ t: s, fn }); }
  // a grab: the one held can't act; the holder can knee, finish or throw; the held struggles out (the player: tap F or Space)
  function grapple(fight, f, o) {
    f.grap = { o, t: 0, knees: 0 }; o.grap = { by: f, t: 0, mash: 0 }; o.act = null; o.block = 0;
    M.face(f.c, o.c.x, o.c.y); M.face(o.c, f.c.x, f.c.y);
    const p = [f.c.x + sin(f.c.h) * .55, f.c.y + cos(f.c.h) * .55]; M.move(o.c, p[0] - o.c.x, p[1] - o.c.y);
    if (f.P.restrain && o === fight.eli) { barkOf(f, 'restrain'); fight.restrained = f; }
    emit('grab', f, o);
  }
  function release(f, throwIt) {
    const g = f.grap; if (!g) return; const o = g.o; f.grap = null; o.grap = null;
    if (throwIt) { const dir = atan2(o.c.x - f.c.x, o.c.y - f.c.y); o.stun = .9; o.st -= .06; M.body(o.c, 'stagger', { dir, dist: 1.8 }); sound('shove'); }
    else o.stun = .25;
  }
  function finisher(fight, f, o) {
    const kind = finishKind(o);
    const g = f.grap; f.grap = null; o.grap = null; o.st = 0; o.out = 'down';
    const where = kind === 'hedge' ? nearHedge(o.c) : kind === 'pond' ? nearPond(o.c) : null;
    M.body(o.c, kind, { to: where, dur: kind === 'hedge' ? 3.4 : kind === 'pond' ? 3.6 : 2.2 });
    M.body(f.c, kind === 'hedge' || kind === 'pond' ? 'shove' : 'grab', { target: o.c });
    const l = pickL((LINES[M.nameOf(o.c)] && LINES[M.nameOf(o.c)][kind]) || LINES.finish[kind]); if (l) M.say(M.speaker(o.c), l);
    fight.hype += .6; fight.finished = kind; sound('cheer');
    emit('down', o, kind);
    return g;
  }
  // E on a beaten boy, while he sits there: one humiliation (§5.1), then the fight is over
  function humiliate(fight, e, o) {
    const kind = finishKind(o); fight.humO = null; fight.humT = 0;
    const where = kind === 'hedge' ? nearHedge(o.c) : kind === 'pond' ? nearPond(o.c) : null;
    M.stopBody(o.c); M.face(e.c, o.c.x, o.c.y);
    M.body(o.c, kind, { to: where, target: e.c, dur: kind === 'hedge' ? 3.4 : kind === 'pond' ? 3.6 : 2.2 });
    M.body(e.c, kind === 'hedge' || kind === 'pond' ? 'shove' : 'grab', { target: o.c });
    const l = pickL((LINES[M.nameOf(o.c)] && LINES[M.nameOf(o.c)][kind]) || LINES.finish[kind]); if (l) M.say(M.speaker(o.c), l);
    fight.hype += .6; fight.finished = kind; fight.outT = -2.4; sound('cheer');
    emit('humiliate', o, kind);
  }
  F.humiliate = () => { const f = F.active; if (f && f.humO) humiliate(f, f.eli, f.humO); };
  function nearHedge(c) { let best = null, bd = 2.4; for (const r of F.places.hedges || []) { const x = clamp(c.x, r[0], r[2]), y = clamp(c.y, r[1], r[3]), d = hypot(x - c.x, y - c.y); if (d < bd) { bd = d; best = [x, y]; } } return best; }
  function nearPond(c) { let best = null, bd = 4.5; for (const q of F.places.ponds || []) { const d = hypot(q[0] - c.x, q[1] - c.y) - (q[2] || 2); if (d < bd) { bd = d; best = [q[0], q[1]]; } } return best; }
  function finishKind(o) { if (nearPond(o.c)) return 'pond'; if (nearHedge(o.c)) return 'hedge'; const t = typeOf(o.c); return t === 'jock' || t === 'prefect' ? 'noogie' : 'wedgie'; }
  F.finishKind = c => finishKind({ c });

  // ------------------------------------------------------------ the player
  function player(fight, dt) {
    const e = fight.eli, p = e.c, foes = fight.foes.filter(o => !o.out);
    if (!fight.lock || fight.lock.out) fight.lock = foes.sort((a, b) => M.dist(a.c, p) - M.dist(b.c, p))[0] || null;
    if (M.pressed('target') && foes.length > 1) { const i = foes.indexOf(fight.lock); fight.lock = foes[(i + 1) % foes.length]; }
    const L = fight.lock;
    if (fight.humO && M.pressed('use') && M.dist(p, fight.humO.c) < 2.2) { humiliate(fight, e, fight.humO); return; }
    if (e.out || e.stun > 0) { M.pressed('hit'); M.pressed('shove'); M.pressed('grab'); return; }
    if (e.grap && e.grap.by) {                                  // held: tap to get out
      if (M.pressed('hit') || M.pressed('shove') || M.pressed('block')) e.grap.mash += 1;
      if (e.grap.mash >= 4) { const by = e.grap.by; release(by, false); by.stun = .5; }
      return;
    }
    if (e.grap) {                                               // holding someone
      const o = e.grap.o;
      if (M.pressed('hit')) { if (o.st <= o.max * .36) { finisher(fight, e, o); return; } e.grap.knees++; o.st -= MOVES.knee.dmg; M.body(p, 'punch', { target: o.c }); M.body(o.c, 'hit', { dur: .25, dist: 0 }); sound('hit'); fight.hype += .1; witness(fight, e, o); check(fight, o); if (e.grap && e.grap.knees >= 3) release(e, true); return; }
      if (M.pressed('shove')) { release(e, true); return; }
      return;
    }
    e.block = M.held('block') ? 1 : 0;
    if (M.pressed('block')) { const d = M.moveDir(); if ((d.f || d.r) && !e.act) { const h = (L ? atan2(L.c.x - p.x, L.c.y - p.y) : p.h) + atan2(d.r, d.f); e.inv = .28; e.block = 0; M.body(p, 'dodge', { dir: h, dist: 1.15 }); sound('dodge'); return; } }
    if (e.block) return;
    if (M.pressed('taunt')) { M.body(p, 'taunt'); fight.hype += .25; for (const o of foes) o.aggro = min(1, o.aggro + .35); return; }
    if (M.pressed('hit')) { const third = e.comboT > 0 && e.combo >= 2; if (begin(e, third ? 'hit3' : 'hit', L)) { e.combo = third ? 0 : e.combo + 1; e.comboT = .65; } return; }
    if (M.pressed('shove')) { begin(e, 'shove', L); return; }
    if (M.pressed('grab')) { begin(e, 'grab', L); return; }
  }

  // ------------------------------------------------------------ the others
  function ai(fight, f, dt) {
    const e = fight.eli, c = f.c, P = f.P;
    if (f.out === 'quit' || f.out === 'down' || f.out === 'off') return;
    if (f.flee) { const d = M.dist(c, e.c), h = atan2(c.x - e.c.x, c.y - e.c.y); c.h = h; const v = P.speed * 1.2; M.move(c, sin(h) * v * dt, cos(h) * v * dt); c.v = v; if (d > 14) f.out = 'fled'; return; }
    if (f.grap && f.grap.by) { f.grap.t += dt; if (f.grap.t > 1.1 + R() * .8) { release(f.grap.by, false); f.stun = .2; } return; }   // held: he struggles out
    if (f.grap) {                                                   // he is holding Eli
      f.grap.t += dt; const o = f.grap.o;
      if (fight.restrained === f) { if (f.grap.t > 1.6) { fight.restrainedDone = 1; } return; }
      if (f.grap.t > .5 && f.grap.knees < 2 && f.grap.t > .5 + f.grap.knees * .55) { f.grap.knees++; o.st -= MOVES.knee.dmg * P.power; M.body(o.c, 'hit', { dur: .25, dist: 0 }); sound('hit'); check(fight, o); }
      else if (f.grap.t > 1.8) release(f, true);
      return;
    }
    if (f.act || f.stun > 0) { c.v = 0; return; }
    const d = M.dist(c, e.c), want = (P.reach || 1.1) - .15, face = atan2(e.c.x - c.x, e.c.y - c.y);
    c.h += wrap(face - c.h) * min(1, dt * 9);
    f.think -= dt; if (f.strafe > 0) f.strafe -= dt;
    if (e.out === 'down') { c.v = 0; return; }                    // no kicking a man who's down: they stand and gloat
    if (d > want + .35) {                                         // close in
      const v = P.speed * (P.charge && d > 3 ? 1.25 : 1) * (f.st < f.max * .3 ? .7 : 1);
      M.move(c, sin(face) * v * dt, cos(face) * v * dt); c.v = v; return;
    }
    if (f.strafe > 0) { const h = face + f.side * PI / 2, v = 1.2; M.move(c, sin(h) * v * dt, cos(h) * v * dt); c.v = v; return; }
    c.v = 0;
    if (f.blockT > 0) { f.blockT -= dt; if (f.blockT <= 0) f.block = 0; return; }
    if (f.think > 0) return;
    f.think = P.think * (.7 + .6 * R()) * (1 - f.aggro * .3);
    const r = R(), ea = e.act;
    if (ea && ea.ph === 'wind' && R() < P.read) { if (R() < .75) { f.block = 1; f.blockT = .55; } else { f.inv = .28; M.body(c, 'dodge', { dir: face + PI + f.side * .6, dist: 1.0 }); } return; }
    if (e.block && R() < P.shoveP + .3) { begin(f, 'shove', e); return; }
    if (f.st < f.max * .3 && R() < .4) { f.strafe = .5; f.side = -f.side; return; }
    if (P.taunt && R() < P.taunt) { barkOf(c, 'taunt'); M.body(c, 'taunt', { dur: .8 }); f.think += .6; return; }
    if (r < P.aggr + f.aggro * .3) { const q = R(); begin(f, q < P.grabP ? 'grab' : q < P.grabP + P.shoveP ? 'shove' : 'hit', e); return; }
    f.strafe = .35 + R() * .3; if (R() < .4) f.side = -f.side;
  }

  // ------------------------------------------------------------ the crowd, the witnesses, the staff
  function crowd(fight, dt) {
    const mid = fight.lock ? [(fight.eli.c.x + fight.lock.c.x) / 2, (fight.eli.c.y + fight.lock.c.y) / 2] : [fight.eli.c.x, fight.eli.c.y];
    if (fight.crowd.length < 6 && (fight.t < 1 || R() < dt)) {
      for (const c of M.people()) {
        if (fight.crowd.length >= 6) break;
        if (c.mfighting || c.mcrowd === false || c.mbusy || fight.crowd.some(k => k.c === c) || leaving.some(l => l.c === c)) continue;
        const r = M.role(c); if (r === 'staff' || r === 'prefect') continue;
        if (hypot(c.x - mid[0], c.y - mid[1]) > 16) continue;
        const a = atan2(c.x - mid[0], c.y - mid[1]) + (R() - .5) * .5, rad = 3.3 + R() * .8;
        fight.crowd.push({ c, home: { x: c.x, y: c.y, h: c.h, clip: c.clip, z: c.z || 0 }, a, rad, cheer: R() * 2 });
        if (c.clip === 'sit' || c.clip === 'sittalk' || c.clip === 'lean') { c.clip = 'stand'; c.z = 0; }
      }
    }
    for (const k of fight.crowd) {
      const c = k.c, to = [mid[0] + sin(k.a) * k.rad, mid[1] + cos(k.a) * k.rad], d = hypot(to[0] - c.x, to[1] - c.y);
      if (d > .3) { const h = atan2(to[0] - c.x, to[1] - c.y), v = min(2.6, d * 2); c.h += wrap(h - c.h) * min(1, dt * 8); M.move(c, sin(h) * v * dt, cos(h) * v * dt); c.v = v; }
      else { c.v = 0; M.face(c, mid[0], mid[1], min(1, dt * 6)); k.cheer -= dt; if (k.cheer <= 0) { k.cheer = 1.6 + R() * 2.4; M.body(c, 'cheer'); } }
    }
    fight.cheerT -= dt * (1 + fight.hype);
    if (fight.cheerT <= 0 && fight.crowd.length) { fight.cheerT = 3.2; const k = fight.crowd[Math.floor(R() * fight.crowd.length)]; const own = playBarks('play-fight').filter(b => !b.after && M.util.norm(b.who) === M.nameOf(k.c)); const l = own.length ? pickL(own).text : pickL(LINES.crowd); M.say(M.speaker(k.c), l, 1300); }
  }
  // who saw that punch: staff and prefects come; students who saw it may tell
  function witness(fight, att, def) {
    for (const w of M.witnesses(att.c.x, att.c.y, { except: fight.foes.map(f => f.c) })) {
      const r = M.role(w);
      if ((r === 'staff' || r === 'prefect') && fight.seen.indexOf(w) < 0) { fight.seen.push(w); if (!fight.resp && w.mrespond !== false) respond(fight, w); }
      else if ((r === 'regent' || r === 'student') && fight.told.indexOf(w) < 0 && R() < (r === 'regent' ? .7 : .25)) fight.told.push(w);
    }
  }
  function respond(fight, w) {
    const n = M.nameOf(w), sp = n === 'donnelly' ? 4.6 : n === 'benedict' ? 1.4 : M.role(w) === 'prefect' ? 3.6 : 3.1;
    fight.resp = { c: w, play: fight.play, speed: sp, t: 0, home: { x: w.x, y: w.y, h: w.h, clip: w.clip, z: w.z || 0 }, said: 0 };
    const l = pickL((LINES[n] || LINES.staff).alert); if (l) M.say(M.speaker(w), l, 1200);
    M.mark('resp', { at: () => [w.x, w.y, 2.3], text: '!', color: '#ff5a3c' });
    sound('whistle');
    for (const f of fight.foes) if (!f.out && M.role(f.c) !== 'prefect') { f.flee = R() < .6; }
  }
  const pending = [];
  function tickResp(r, dt, fight) {
    const p = M.player(), c = r.c; r.t += dt;
    if (r.back) { const to = r.home, d = hypot(to.x - c.x, to.y - c.y); if (d > .3) { const h = atan2(to.x - c.x, to.y - c.y); c.h = h; M.move(c, sin(h) * 1.4 * dt, cos(h) * 1.4 * dt); c.v = 1.4; return true; } Object.assign(c, { h: to.h, clip: to.clip, z: to.z, v: 0 }); return false; }
    const d = M.dist(c, p), h = atan2(p.x - c.x, p.y - c.y); c.h = h;
    if (c.clip === 'sit' || c.clip === 'sittalk') { c.clip = 'stand'; c.z = 0; }
    if (d > 1.05) { const v = r.speed; M.move(c, sin(h) * v * dt, cos(h) * v * dt); c.v = v; }
    const n = M.nameOf(c), L = LINES[n] || LINES.staff;
    if (d <= 1.1) {                                             // caught
      c.v = 0; M.mark('resp');
      const talk = root.Sign13Data && root.Sign13Data.dialogue && root.Sign13Data.dialogue['play-fight-' + n], S = root.Sign13, play = r.play;
      if (talk && S && S.dialogue && S.dialogue.play) setTimeoutish(.2, () => { try { S.dialogue.play(talk); } catch (e) { /* */ } }); else { const l = pickL(L.caught); if (l) M.say(M.speaker(c), l, 1800); }
      // the costs (§5.1): Ashby, Mrs. Caldwell, Mr. Hargreaves a demerit; Coach Donnelly laps, no demerit; a play-fight costs nothing
      if (!play && n !== 'benedict' && n !== 'donnelly') { M.demerit(1, 'Fisticuffs'); M.rep('staff', -2, 'Caught fighting by ' + M.label(c)); }
      if (!play) M.flag('fight.caught', (+M.flag('fight.caught') || 0) + 1);
      if (n === 'donnelly' && !play) M.flag('fight.laps', (+M.flag('fight.laps') || 0) + 1);
      if (F.active) F.end('caught');
      M.freeze(true); setTimeoutish(1.8, () => M.freeze(false));
      emit('caught', c);
      r.back = 1; return true;
    }
    if (d > (n === 'donnelly' ? 40 : 20) || r.t > (n === 'donnelly' ? 14 : 9)) {   // got away
      M.mark('resp'); const l = pickL(L.lost); if (l) M.say(M.speaker(c), l, 1400);
      if (n !== 'benedict' && !r.play) M.rep('staff', -2, 'Ran from ' + M.label(c));
      r.back = 1; return true;
    }
    return true;
  }
  // after the fight: everyone who moved goes back where they were
  const leaving = [];
  function tickLeaving(dt) {
    for (let i = leaving.length - 1; i >= 0; i--) {
      const L = leaving[i], c = L.c; if (L.t > 0) { L.t -= dt; continue; }
      if (!M.bodyDone(c)) continue;
      const d = hypot(L.home.x - c.x, L.home.y - c.y);
      if (d > .25) { const h = atan2(L.home.x - c.x, L.home.y - c.y), v = min(1.4, d * 2 + .3); c.h += wrap(h - c.h) * min(1, dt * 7); M.move(c, sin(h) * v * dt, cos(h) * v * dt); c.v = v; continue; }
      Object.assign(c, { x: L.home.x, y: L.home.y, h: L.home.h, clip: L.home.clip, z: L.home.z, v: 0 }); leaving.splice(i, 1);
    }
  }

  // ------------------------------------------------------------ what it costs, what it earns
  function consequences(fight, why) {
    const L = fight.lock || fight.foes[0], g = L ? (root.Rep13 ? root.Rep13.groupOf(M.nameOf(L.c)) : null) : null, name = L ? M.label(L.c) : '';
    if (fight.play) { if (why === 'won' || why === 'lost') M.flag('fight.play', (+M.flag('fight.play') || 0) + 1); return; }   // North Hall: a headlock and a laugh
    const won = why === 'won', lost = why === 'lost';
    if (won) {
      M.flag('fight.won', (+M.flag('fight.won') || 0) + 1);
      const fin = fight.finished;
      if (g === 'carrow') { M.rep('crew', fin ? 6 : 4, 'Beat ' + name + (fin ? ' (' + fin + ')' : '')); M.rep('carrow', fin ? -6 : -4, (fin ? 'A ' + fin + ' for ' : 'Beat ') + name); }
      else if (g) M.rep(g, -3, 'Beat ' + name);
      afterBark('won');
    } else if (lost) {
      M.flag('fight.lost', (+M.flag('fight.lost') || 0) + 1);
      if (g === 'carrow') M.rep('carrow', -2, 'Fought ' + name);
      if (L) barkOf(L.c, 'win');
    }
    if (fight.restrainedDone) { M.demerit(1, 'Restrained by a prefect'); }
    // students who saw it tell: a demerit a minute later, unless staff already dealt with it
    if (why !== 'caught' && fight.told.length && !fight.seen.length) setTimeoutish(40, () => { const w = fight.told[0]; M.demerit(1, (root.Rep13 && M.nameOf(w) !== 'ashby' ? M.label(w) + ' told Ashby' : 'Ashby wrote it down')); });
    // hitting someone who had given up
    if (fight.cheap) { M.rep('crew', -3, 'Hit someone who\u2019d given up'); }
  }

  // after a win, someone of his in the crowd says something (play-fight, after: 'won'), else Eli's draft
  function afterBark(kind) {
    const L = playBarks('play-fight').filter(b => b.after === kind && root.Rep13 && root.Rep13.groupOf(b.who) === 'crew');
    if (L.length) { const b = pickL(L); M.say(b.who, b.text, 1800); return; }
    const l = pickL(LINES.eli.win); if (l) M.say('ELI', l, 1400);
  }
  // ------------------------------------------------------------ every frame
  F.tick = function (dt) {
    for (let i = timers.length - 1; i >= 0; i--) { timers[i].t -= dt; if (timers[i].t <= 0) { const t = timers.splice(i, 1)[0]; try { t.fn(); } catch (e) { console.error(e); } } }
    tickLeaving(dt);
    for (let i = pending.length - 1; i >= 0; i--) if (!tickResp(pending[i], dt)) pending.splice(i, 1);
    tickChase(dt);
    const fight = F.active;
    if (!fight) { idle(dt); return; }
    if (M.quiet()) return;                                       // a talk or a cutscene: everyone holds still
    fight.t += dt;
    const all = [fight.eli, ...fight.foes];
    for (const f of all) { f.stun = max(0, f.stun - dt); f.inv = max(0, f.inv - dt); f.comboT = max(0, f.comboT - dt); f.hitT += dt; if (!f.out && f.hitT > 2 && f.st < f.max) f.st = min(f.max, f.st + .045 * dt * f.max); stepAct(fight, f, dt); }
    player(fight, dt);
    for (const f of fight.foes) ai(fight, f, dt);
    // the one who gave up: hitting him again is cheap
    for (const f of fight.foes) if (f.out === 'quit' && fight.eli.act && fight.eli.act.ph === 'act' && M.dist(f.c, fight.eli.c) < 1.3) fight.cheap = 1;
    crowd(fight, dt);
    if (fight.resp) tickResp(fight.resp, dt, fight);
    if (!F.active) return;
    // markers and bars
    const L = fight.lock;
    M.mark('fight-lock', L && !L.out ? { kind: 'lock', at: () => [L.c.x, L.c.y, 2.25], color: '#f3d98a' } : null);
    M.bars = { a: { name: 'Eli', v: fight.eli.st / fight.eli.max }, label: 'Composure', b: L ? { name: M.label(L.c), v: L.st / L.max } : null };
    M.hint(hints());
    // how it ends
    if (fight.eli.out === 'down') { fight.outT += dt; if (fight.outT > 1.2) F.end('lost'); return; }
    if (fight.restrainedDone) { F.end('caught'); return; }
    if (fight.humT > 0) { fight.humT -= dt; if (fight.humT <= 0) fight.humO = null; }
    if (fight.foes.every(f => f.out)) { fight.outT += dt; if (fight.outT > .9 && !(fight.humO && fight.humT > 0)) F.end(fight.foes.some(f => f.out === 'down' || f.out === 'quit') ? 'won' : 'off'); return; }
    if (M.dist(fight.eli.c, L ? L.c : fight.eli.c) > 16 && fight.foes.every(f => f.out || M.dist(f.c, fight.eli.c) > 12)) F.end('walked');
  };
  // no fight on: F or Space on someone in front of him starts one (only where fights are allowed); E is never taken
  function idle(dt) {
    const p = M.player(); if (!p) return;
    if (!M.allowed('fight')) { if (hintOn) { M.hint(''); hintOn = 0; } return; }
    let best = null, bd = 1.7;
    for (const c of M.people()) { const d = M.dist(c, p); if (d < bd && M.ahead(p, c, 1.0)) { bd = d; best = c; } }
    const h = !!best && F.fightable(best) && !M.prompt;
    if (h !== !!hintOn) { hintOn = h ? 1 : 0; M.hint(h ? M.keys(M.nameOf(best) === 'fitz' && !best.mhair ? [['taunt', 'The hair']] : M.role(best) === 'crew' ? [['shove', 'Shove']] : [['hit', 'Punch'], ['shove', 'Shove']]) : ''); }
    const hit = M.pressed('hit'), shove = M.pressed('shove');
    if (best && M.pressed('taunt') && M.nameOf(best) === 'fitz' && F.fightable(best)) { best.mhair = 1; M.say('ELI', 'Nice hair.', 1000); const l = F.playLine(best, 'taunt') || 'He\u2019s looking at my hair. Everybody saw that.'; setTimeoutish(1.1, () => M.say(M.speaker(best), l, 1600)); return; }
    if (!best || !(hit || shove)) return;
    const n = M.nameOf(best), role = M.role(best);
    if (n === 'tripp' && best.mfight !== false) { declines(best); return; }
    if (role === 'prefect' && best.mfight !== false) { F.runs(best); return; }
    if (!F.fightable(best)) { if (role === 'staff') { const l = pickL(LINES.eli.staff); if (l) M.say('ELI', l, 900); } return; }
    if (role === 'crew' && !shove) return;                                  // North Hall: only if he shoves first
    if (n === 'fitz' && !best.mhair) { M.say(M.speaker(best), 'Not unless you say something about the hair.', 1500); return; }
    const fight = F.start(best, { why: 'eli' }); if (!fight) return;
    // the first blow lands as he means it
    begin(fight.eli, shove ? 'shove' : 'hit', fight.lock); if (hit) { fight.eli.combo = 1; fight.eli.comboT = .65; }
  }
  let hintOn = 0;
  // Tripp: "No, good." (play-fight-tripp-declines)
  function declines(c) {
    const S = root.Sign13, D = root.Sign13Data, t = D && D.dialogue && D.dialogue['play-fight-tripp-declines'];
    if (t && S && S.dialogue && S.dialogue.play) S.dialogue.play(t); else M.say(M.speaker(c), 'No, good.', 1400);
    emit('declined', c);
  }
  // Ashby: he runs, and tells. Catch him (within a metre, inside twelve seconds) and he hands over his notebook (§5.3), which wipes the demerits
  F.runs = function (c) {
    if (F.chase) return; const S = root.Sign13;
    M.say(M.speaker(c), 'Prefect! I\u2019m a prefect!', 1300);
    F.chase = { c, t: 0, home: { x: c.x, y: c.y, h: c.h, clip: c.clip, z: c.z || 0 } }; c.mbusy = 1; if (/^sit/.test(c.clip)) { c.clip = 'stand'; c.z = 0; }
    M.mark('ashby-run', { at: () => [c.x, c.y, 2.3], text: '!', color: '#f0b63f' });
    emit('runs', c);
  };
  function tickChase(dt) {
    const C = F.chase; if (!C) return; const c = C.c, p = M.player(); if (!p) return; C.t += dt;
    if (C.back) { const to = C.home, d = hypot(to.x - c.x, to.y - c.y); if (d > .3) { const h = atan2(to.x - c.x, to.y - c.y); c.h = h; M.move(c, sin(h) * 1.4 * dt, cos(h) * 1.4 * dt); c.v = 1.4; return; } Object.assign(c, { h: to.h, clip: to.clip, z: to.z, v: 0 }); c.mbusy = 0; F.chase = null; return; }
    const d = M.dist(c, p), h = atan2(c.x - p.x, c.y - p.y), v = 3.3;
    if (d <= 1.0) {
      M.mark('ashby-run'); C.back = 1; c.v = 0;
      if (M.has && !M.has('ashby-notebook') && !M.flag('steal.ashby-notebook')) { M.flag('steal.ashby-notebook', 1); M.give('ashby-notebook'); if (M.demerits && M.demerits()) { M.clearDemerits(); setTimeoutish(2, () => M.toast('Ashby\u2019s notebook', 'Every demerit in it, gone')); } M.say(M.speaker(c), 'Fine. Take it. Don\u2019t read Tuesday.', 1800); }
      else M.say(M.speaker(c), 'I\u2019ve nothing else. I\u2019m writing this down. In my head.', 1800);
      emit('caughtAshby', c); return;
    }
    if (d > 18 || C.t > 12) { M.mark('ashby-run'); C.back = 1; M.demerit(1, 'Ashby wrote it down'); return; }
    c.h = h; M.move(c, sin(h) * v * dt, cos(h) * v * dt); c.v = v;
  }
  // the Regents pick a fight when they think little enough of him (Rep13 regents ≤ -30): "Elliot. A word."
  F.provoke = function (c, words) { if (F.active || !M.allowed('fight')) return null; if (words) M.say(M.speaker(c), words, 1600); const f = F.start(c, { why: 'them' }); if (f) f.lock.aggro = .8; return f; };
  // a beat of sound if the page has the sound layer (audio/sound13.js); silent otherwise
  function sound(kind) { const S = root.Sound13; if (!S || !S.ui) return; try { S.ui(kind === 'hit' || kind === 'shove' ? 'tick' : kind === 'cheer' ? 'ok' : 'tick'); } catch (e) { /* */ } }
  F.leaving = leaving; F.pending = pending; F.timers = timers;
  M.use({ tick: F.tick });
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
})(typeof window !== 'undefined' ? window : globalThis);
