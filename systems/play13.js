/* The 13th Sign · free time (activities, 24 Dec 2026). window.Play13
 *
 * A free-time window is a stretch of a story step where nothing is waiting for Eli: the phone's home screen says "Free until 6:00 PM",
 * and what he does (a class, an errand) moves the clock on by what it costs. Nothing runs on a punishing clock: standing still costs
 * nothing. When the clock comes near the window's end (or he says he's done, on the phone), the story's next text arrives and the next
 * objective takes over; the window closes when the step changes. The approved steps and their times never move: an activity can never
 * push the clock past the window's `until`, which is always at or before the next step's own time (Sign13.time.advanceTo would
 * otherwise roll over to the next day).
 *
 * Data (systems/minigames/weekend.js):
 *   Play13.window({ id, mission, step, from: 'HH:MM', until: 'HH:MM', note, warn: minutes, endText: [{ from, text, delay }] | id,
 *                   endObjective: [text, mark?, markLabel?], when: S => bool (opens when this holds, checked every tick), pending })
 *                   periods: [{ at: 'HH:MM', name }] (the timetable: "Let the afternoon go" runs to the next one; the phone shows the one on now))
 *   Play13.activity({ id, windows: [ids], kind: 'class'|'errand'|'spot', title, where, mins, from, until, once: true,
 *                     slots: [{ from, until, mins, place, extra }] (a class in its period and as extra credit: once each),
 *                     game: '<Mini13 id>' | play(ctx) => Promise<result|null>, reward: (result, S, slot) => ({ cash, rep, with, unlock, give: { item: n }, set }) })
 * Medals (spec §3): result.medal 'bronze'|'silver'|'gold' is kept as play.class.<id> (the best one); Play13.medalNew(id, medal) says which
 *   levels have not paid out yet, so what a medal gives is given once.
 * State, in Sign13 flags (saved with the run): play.open (window id) · play.<win>.end (last call has come) · play.<win>.closed · play.<win>.min (minutes used) ·
 *   play.done.<act> (times done) · play.best.<act> (best score 0..1) · play.grade.<act> · play.cash / play.rep (only if Money13 / Rep13
 *   are not on the page) · unlock.<name> · inv (items, the same object Mischief13 keeps, when it is not on the page).
 * The page (opening/play.js) calls Play13.tick() every frame and Play13.start(id) from an E spot. Events: Play13.on('open'|'ending'|
 *   'close'|'start'|'done'|'quit', fn).
 */
(function (root) {
  'use strict';
  const P = root.Play13 = root.Play13 || {};
  if (P._installed) return; P._installed = true;
  const S = () => root.Sign13;
  const D = root.Sign13Data = root.Sign13Data || {};
  // the user's decisions of 24 Dec (CROSS-EDITS): Friday's free time runs to last call, Saturday's dusk window is in. A page may set either false.
  // valetRamp (the valets' ramp in the bank's side wall, Marlowe Street): new geography the user left OFF (25 Dec: the ramp-off valet run ships).
  // grapeRows (two Cabernet rows by the Taurus barn): the user said ON (25 Dec). Pages read both as `=== true`, so a page without Play13 needs
  // its own line (routes/sagittarius/story.js sets grapeRows there; activities-away, decisions).
  D.playFlags = Object.assign({ friTurnIn: true, satDusk: true, valetRamp: false, grapeRows: true }, D.playFlags || {});
  const WINS = P.windows = {}, ACTS = P.acts = [];
  const listeners = {};
  P.on = (ev, fn) => { (listeners[ev] = listeners[ev] || []).push(fn); };
  const emit = (ev, a, b) => { for (const fn of listeners[ev] || []) { try { fn(a, b); } catch (e) { if (root.console) console.error(e); } } };
  const flag = (k, v) => { const s = S(); if (!s) return undefined; return v === undefined ? s.flag(k) : s.flag(k, v); };
  const hm = t => { const [h, m] = String(t).split(':').map(Number); return h * 60 + (m || 0); };
  const now = () => { const s = S(); return s ? s.time.get() : 0; };
  const day = () => { const t = now(); return t - ((t % 1440) + 1440) % 1440; };
  const stepId = () => { const s = S(), st = s && s.mission && s.mission.step && s.mission.step(); return st ? st.id : ''; };
  const missionId = () => { const s = S(); return s && s.state ? s.state.mission : ''; };

  P.busy = false;            // an activity is on screen
  // slack (activities-away, 24 Dec; spec §1.6): an approved on-foot step with room in it (Altair, Siberia, the Solarium, the vineyard, Naomi's
  // garage). Errands can be asked and paid there, but the clock never moves, there is no "Free until" and no last call: the step ends as it does now.
  P.window = def => { WINS[def.id] = Object.assign({ warn: 20 }, def); return WINS[def.id]; };
  P.activity = def => { const i = ACTS.findIndex(a => a.id === def.id); const a = Object.assign({ once: true, mins: 30, windows: [] }, def); if (i >= 0) ACTS[i] = a; else ACTS.push(a); return a; };
  P.act = id => ACTS.find(a => a.id === id) || null;

  // ---------------------------------------------------------------- the window
  /** The window this step has (open or not yet), or null. */
  P.forStep = (id) => { id = id || stepId(); const m = missionId(); return Object.values(WINS).find(w => w.step === id && (!w.mission || !m || w.mission === m) && !w.pending) || null; };
  /** The open window, or null. */
  P.current = () => { const id = flag('play.open'), w = id && WINS[id]; return w && w.step === stepId() && !flag('play.' + w.id + '.closed') ? w : null; };
  P.isOpen = () => !!P.current();
  /** Room 207 should not sit him down by itself (main.js's twenty idle seconds) while there is free time left. */
  P.holdBed = () => { const w = P.current(); return !!w && !P.ending() && (!w.holdBed || !!w.holdBed(S())); };
  P.ending = () => { const w = P.current(); return !!(w && flag('play.' + w.id + '.end')); };
  const untilOf = w => typeof w.until === 'function' ? w.until(S()) : w.until;   // a window's end may hang on a switch (Sign13Data.playFlags)
  P.untilAt = w => { w = w || P.current(); return w ? day() + hm(untilOf(w)) : 0; };
  P.left = () => { const w = P.current(); return w ? Math.max(0, P.untilAt(w) - now()) : 0; };
  P.note = () => { const w = P.current(); if (!w || w.slack) return ''; if (P.ending()) return w.lateNote || 'Free time is over'; const pr = P.period(w); return (pr && pr.note) || (typeof w.note === 'function' ? w.note(S()) : w.note) || 'Free until ' + S().time.label(P.untilAt(w)); };
  /** The timetable row on now, and the next boundary (minutes after midnight). */
  P.period = (w) => { w = w || P.current(); if (!w || !w.periods) return null; const t = ((now() % 1440) + 1440) % 1440; let cur = null; for (const pr of w.periods) if (hm(pr.at) <= t) cur = pr; return cur; };
  P.nextAt = (w) => { w = w || P.current(); if (!w) return 0; const t = ((now() % 1440) + 1440) % 1440, end = hm(untilOf(w)); const nx = (w.periods || []).map(pr => hm(pr.at)).filter(m => m > t && m < end); return day() + (nx.length ? Math.min.apply(null, nx) : end); };
  /** "Let the afternoon go": the clock to the next period (or last call), in the light. Returns the minutes moved. */
  P.passTime = () => { const w = P.current(); if (!w || P.busy || P.ending()) return 0; const add = P.advance(P.nextAt(w) - now()); emit('pass', add); P.tick(); return add; };
  /** Open a window (normally done by tick() when its step and `when` hold). */
  P.open = id => {
    const w = WINS[id]; if (!w || w.step !== stepId() || flag('play.' + id + '.closed')) return false;
    if (flag('play.open') === id) return true;
    flag('play.open', id); const s = S(); s.save(); emit('open', w); return true;
  };
  /** The story's next text: once per window. reason 'time' (the clock came near the end) or 'player' (Call it a day). */
  P.end = (reason) => {
    const w = P.current(); if (!w || flag('play.' + w.id + '.end')) return false;
    const s = S(); flag('play.' + w.id + '.end', reason || 'time'); s.save();
    const T = typeof w.endText === 'string' ? (D.texts && D.texts[w.endText]) || P.lines(w.endText) : w.endText;
    if (Array.isArray(T) && T.length) s.phone.receiveScript(typeof w.endText === 'string' && D.texts && D.texts[w.endText] ? w.endText : T);
    emit('ending', w, reason); return true;
  };
  P.close = (id) => { id = id || flag('play.open'); if (!id || flag('play.' + id + '.closed')) return false; flag('play.' + id + '.closed', 1); if (flag('play.open') === id) flag('play.open', 0); emit('close', WINS[id]); return true; };
  /** What the objective should say, or null to leave it to the page: [text, mark, markLabel] once the end text is out. */
  P.objective = (scene) => { const w = P.current(); if (!w || !P.ending() || !w.endObjective) return null; const o = typeof w.endObjective === 'function' ? w.endObjective(scene) : w.endObjective; return o || null; };

  /** Every frame (or every few): open the step's window when it may, send the end text when the clock is near the end. */
  P.tick = () => {
    const s = S(); if (!s || !s.mission) return;
    const cur = flag('play.open');
    if (cur && WINS[cur] && WINS[cur].step !== stepId()) P.close(cur);         // the story has moved on
    else if (cur && WINS[cur] && WINS[cur].when && !WINS[cur].when(s)) P.close(cur);   // or its own beat has come (Tripp's talk on Saturday)
    if (!P.current()) {
      const w = P.forStep(); if (w && !flag('play.' + w.id + '.closed') && (!w.when || w.when(s))) P.open(w.id);
      return;
    }
    const w = P.current();
    if (!w.slack && !P.busy && !P.ending() && now() >= P.untilAt(w) - ((typeof w.warn === 'function' ? w.warn(S()) : w.warn) || 0)) P.end('time');
  };
  /** Mischief13 asks this (systems/mischief13.js): an open window allows fights, pranks and stealing; elsewhere it is the step's own say. */
  P.mischief = (kind) => P.current() ? true : undefined;

  /** Move the clock on by `mins`, never past the window's end. Returns the minutes actually added. */
  P.advance = mins => {
    const w = P.current(), s = S(); if (!w || w.slack || !s || !(mins > 0)) return 0;
    const cap = P.untilAt(w), t = now(), add = Math.max(0, Math.min(mins, cap - t));
    if (add) { s.time.add(add); flag('play.' + w.id + '.min', (flag('play.' + w.id + '.min') || 0) + add); }
    return add;
  };

  // ---------------------------------------------------------------- activities
  const winOf = a => { const w = P.current(); return w && a.windows.includes(w.id) ? w : null; };
  /** Can it be started now? */
  /** The slot of a slotted activity that is on now (index), or -1; activities without slots: 0. */
  P.slotNow = id => { const a = typeof id === 'string' ? P.act(id) : id; if (!a) return -1; if (!a.slots) return 0; const t = ((now() % 1440) + 1440) % 1440; return a.slots.findIndex(x => t >= hm(x.from) && t < hm(x.until)); };
  const doneKey = (a, w, i) => 'play.done.' + a.id + '.' + w.id + (a.slots ? '.' + i : '');
  P.can = (id, slot) => {
    const a = typeof id === 'string' ? P.act(id) : id, w = a && winOf(a); if (!w || P.busy) return false;
    if (P.ending() && !a.late) return false;
    if (a.slots) { const i = P.slotNow(a); if (i < 0 || (slot !== undefined && slot !== i) || flag(doneKey(a, w, i))) return false; if (a.when && !a.when(S())) return false; return true; }
    const t = now() % 1440;
    if (a.from && t < hm(a.from)) return false;
    if (a.until && t >= hm(a.until)) return false;
    if (a.once && flag('play.done.' + a.id + '.' + w.id)) return false;
    if (a.when && !a.when(S())) return false;
    return true;
  };
  P.available = () => ACTS.filter(a => P.can(a));
  P.listFor = () => { const w = P.current(); return w ? ACTS.filter(a => a.windows.includes(w.id) && !a.hidden) : []; };
  P.status = a => {
    const w = P.current(); if (!w) return '';
    const medal = flag('play.class.' + a.id);
    if (a.slots) {
      const i = P.slotNow(a), t = ((now() % 1440) + 1440) % 1440;
      if (i >= 0 && P.can(a)) return (a.slots[i].extra ? 'Extra credit, ' : 'On now, ') + mins(a.slots[i].mins) + (medal ? ' \u00b7 ' + medal : '');
      const nx = a.slots.find(x => hm(x.from) > t); if (nx && !P.ending()) return 'From ' + S().time.label(day() + hm(nx.from)) + (medal ? ' \u00b7 ' + medal : '');
      return medal ? 'Done \u00b7 ' + medal : 'Over for today';
    }
    if (flag('play.done.' + a.id + '.' + w.id)) { const g = flag('play.grade.' + a.id); return g ? 'Done \u00b7 ' + g : 'Done'; }
    if (a.status) { const t = a.status(S()); if (t) return t; }
    if (P.can(a)) return a.mins ? 'About ' + mins(a.mins) : 'Open';
    const t = now() % 1440;
    if (a.until && t >= hm(a.until)) return 'Closed for today';
    if (a.from && t < hm(a.from)) return 'From ' + S().time.label(day() + hm(a.from));
    return P.ending() ? 'Too late now' : 'Not now';
  };
  const mins = m => m >= 60 ? (m % 60 ? Math.floor(m / 60) + 'h ' + (m % 60) + 'm' : (m / 60) + 'h') : m + ' min';
  P.mins = mins;

  /** Start an activity. runner(act, ctx) may stand in for the minigame (tests, headless runs). Resolves with the result, or null if he backed out. */
  P.start = async (id, runner) => {
    const a = P.act(id); if (!a || !P.can(a)) return null;
    const s = S(), w = P.current(), slot = P.slotNow(a), ctx = { act: a, window: w, S: s, Play13: P, slot, extra: !!(a.slots && a.slots[slot] && a.slots[slot].extra) };
    P.busy = true; emit('start', a);
    let res = null;
    try {
      const has = id => id && D.dialogue && D.dialogue[id];
      if (!runner && has(a.intro)) await s.dialogue.play(a.intro);                 // the teacher's lines before the game (play-design's, when there)
      if (runner) res = await runner(a, ctx);
      else if (a.play) res = await a.play(ctx);
      else if (a.game && root.Mini13) res = await root.Mini13.play(a.game, { act: a, window: w, slot, mins: a.slots ? a.slots[slot].mins : a.mins, onResult: r => (a.reward ? a.reward(r, s, slot, true) : null) });
    } catch (e) { if (root.console) console.error(e); res = null; }
    P.busy = false;
    if (!res || res.quit) { emit('quit', a, res); return null; }
    const out = P.finish(a, res, w, slot);
    const o = !runner && a.outro && a.outro(res); if (o && D.dialogue && D.dialogue[o]) s.dialogue.play(o);   // and after, by medal
    return out;
  };
  /** Book an activity as done: the clock, the reward, the flags. Errands call it too (systems/minigames/errands.js). */
  P.finish = (a, res, w, slot) => {
    a = typeof a === 'string' ? P.act(a) : a; w = w || P.current(); res = res || {};
    const s = S(); if (slot === undefined) slot = P.slotNow(a);
    const cost = res.mins !== undefined ? res.mins : a.slots && a.slots[slot] ? a.slots[slot].mins : a.mins;
    const r = a.reward ? a.reward(res, s, slot) : res.reward;           // before the medal is booked: it pays only levels not paid before
    if (res.medal) { const RANK = { bronze: 1, silver: 2, gold: 3 }, old = flag('play.class.' + a.id); if (!old || RANK[res.medal] > RANK[old]) flag('play.class.' + a.id, res.medal); }
    const added = P.advance(cost);
    if (w) flag(doneKey(a, w, slot), (flag(doneKey(a, w, slot)) || 0) + 1);
    flag('play.done.' + a.id, (flag('play.done.' + a.id) || 0) + 1);
    if (typeof res.score === 'number') { const best = flag('play.best.' + a.id) || 0; if (res.score >= best) { flag('play.best.' + a.id, Math.round(res.score * 1000) / 1000); if (res.grade) flag('play.grade.' + a.id, res.grade); } }
    const got = r ? P.reward(Object.assign({ why: a.title }, r)) : null;
    s.save();
    const out = Object.assign({}, res, { added, reward: got });
    emit('done', a, out);
    P.tick();
    return out;
  };

  /** Money, reputation and unlocks. Goes to economy's Money13 and mischief's Rep13 when the page has them; otherwise flags. */
  P.reward = (r) => {
    const s = S(), got = {};
    if (r.cash) {
      const M = root.Money13;
      if (M && typeof M.earn === 'function') M.earn(r.cash, r.why || 'free time');
      else if (M && typeof M.add === 'function') M.add(r.cash, r.why || 'free time');
      else flag('play.cash', (flag('play.cash') || 0) + r.cash);
      got.cash = r.cash;
    }
    if (r.rep) {
      const R = root.Rep13;
      if (R && typeof R.add === 'function') R.add(r.with || 'school', r.rep, r.why || 'free time');
      else flag('play.rep', (flag('play.rep') || 0) + r.rep);
      got.rep = r.rep;
    }
    for (const u of [].concat(r.unlock || [])) { if (!u) continue; flag('unlock.' + u, 1); (got.unlock = got.unlock || []).push(u); }
    if (r.set) for (const k in r.set) flag(k, r.set[k]);
    if (r.give) for (const id in r.give) {
      const n = r.give[id]; if (!n) continue; const X = root.Mischief13;
      if (X && X.item && X.ITEMS && !X.ITEMS[id] && P.ITEMS && P.ITEMS[id]) X.item(id, P.ITEMS[id]);
      if (X && typeof X.give === 'function') X.give(id, n); else { const o = Object.assign({}, flag('inv') || {}); o[id] = (o[id] || 0) + n; flag('inv', o); }
      (got.give = got.give || {})[id] = n;
    }
    if (s) s.save();
    emit('reward', got, r);
    return got;
  };
  /** The medal levels a new result earns that have not paid before: ['silver', 'gold'] after a bronze, say. */
  P.medalNew = (id, medal) => { const L = ['bronze', 'silver', 'gold'], have = L.indexOf(flag('play.class.' + id)), got = L.indexOf(medal); return got < 0 ? [] : L.slice(have + 1, got + 1); };
  P.cash = () => { const M = root.Money13; if (M && typeof M.balance === 'function') return M.balance(); return flag('play.cash') || 0; };

  // ---------------------------------------------------------------- words (play-design's systems/dialogue-play.js wins; TODO placeholders otherwise)
  /** The lines for an id: Sign13Data.dialogue[id] (dialogue-play.js) or the placeholder in Sign13Data.playTodo. */
  P.lines = id => (D.dialogue && D.dialogue[id]) || (D.playTodo && D.playTodo[id]) || null;
  P.text = (id, fallback) => { const v = (D.playWords && D.playWords[id]) || (D.playTodoWords && D.playTodoWords[id]); return v === undefined ? (fallback || '') : v; };
  /** Put placeholder lines into Sign13Data.dialogue where play-design has not written them, so Sign13.dialogue.play(id) works by name. */
  P.installWords = () => { D.dialogue = D.dialogue || {}; const T = D.playTodo || {}; for (const k in T) if (!D.dialogue[k]) D.dialogue[k] = T[k]; };

  // ---------------------------------------------------------------- the phone: "Free until 6:00 PM" on the home screen, Menu → Free time
  function registerPhone() {
    const s = S(); if (!s || !s.phone || !s.phone.screens || s.phone._play13) return;
    const PH = s.phone; PH._play13 = 1;
    PH.homeNote = () => P.note();
    const items = PH.items;
    PH.items = function () {
      const sc = PH.screen(), r = items.apply(PH, arguments);
      if (sc && sc.name === 'menu' && P.current() && !P.current().slack) {
        const i = Math.max(0, r.findIndex(x => x.id === 'save'));
        r.splice(i, 0, { id: 'play', label: 'Free time', glyph: CLOCK, count: 0 });
      }
      if (sc && sc.name === 'play') return rows();
      return r;
    };
    PH.screens.play = drawPhone;
    // E on a row: Call it a day ends the window (the text arrives); other rows say where to go
    const nav = PH.nav;
    PH.nav = function (k) {
      const sc = PH.screen();
      if (sc && sc.name === 'play' && k === 'ok') { const r = rows()[sc.sel || 0]; if (r && r.id === '_end' && !P.ending()) { P.end('player'); PH.close(); } else if (r && r.id === '_pass') { PH.close(); P.passTime(); } return; }
      return nav.apply(PH, arguments);
    };
  }
  const CLOCK = ['..###..', '.#...#.', '#..#..#', '#..##.#', '#.....#', '.#...#.', '..###..'];
  function rows() {
    const out = P.listFor().map(a => ({ id: a.id, title: a.title, where: a.where || '', state: P.status(a), open: P.can(a) }));
    const w = P.current();
    if (w && !P.ending() && P.nextAt(w) < P.untilAt(w)) out.push({ id: '_pass', title: w.passLabel || 'Let the afternoon go', where: '', state: 'To ' + S().time.label(P.nextAt(w)), open: true });
    if (w && !P.ending() && (w.endText || w.endObjective)) out.push({ id: '_end', title: w.endLabel || 'Call it a day', where: '', state: w.endState || 'The evening goes on', open: true });
    return out;
  }
  function drawPhone(L, sc) {
    const { rect, text, titleBar, softKeys, wrap, clip, COL, LW } = L, list = rows(); sc.sel = Math.min(sc.sel || 0, Math.max(0, list.length - 1));
    titleBar('Free time');
    text(clip(P.note(), LW - 8), LW / 2, 25, COL.goldHi, { align: 'center', bold: true });
    const per = 4, top = Math.max(0, Math.min(sc.sel - 1, list.length - per));
    for (let k = top; k < Math.min(list.length, top + per); k++) {
      const r = list[k], y = 36 + (k - top) * 18, sel = k === sc.sel;
      if (sel) rect(2, y, LW - 4, 18, COL.gold);
      text(clip(r.title, LW - 10, true), 5, y + 2, sel ? COL.ink : r.open ? COL.text : COL.dim, { bold: true });
      text(clip(r.state, LW - 10), 5, y + 10, sel ? '#4a3a12' : r.open ? COL.goldHi : COL.dim);
    }
    const r = list[sc.sel], y0 = 36 + per * 18 + 2;
    rect(0, y0, LW, 1, COL.line);
    if (r) {
      if (r.where) text(clip(r.where.toUpperCase(), LW - 8), 4, y0 + 3, COL.gold, { bold: true });
      const note = r.id === '_end' ? (P.current().endHint || 'The next text comes now.') : r.id === '_pass' ? 'The light moves on. Nothing is lost.' : (P.act(r.id).hint || '');
      wrap(note, LW - 8).slice(0, 2).forEach((l, i) => text(l, 4, y0 + 12 + i * 9, COL.text));
    }
    softKeys(r && (r.id === '_end' || r.id === '_pass') ? 'Select' : '', 'Back');
  }

  // ---------------------------------------------------------------- wiring
  function hook() {
    const s = S(); if (!s || !s.on || P._hooked) return !!P._hooked;
    P._hooked = true; s.play = P;
    P.installWords();
    s.on('step', () => { P.installWords(); registerPhone(); P.tick(); });
    s.on('load', () => { registerPhone(); });
    return true;
  }
  P._registerPhone = registerPhone;
  if (!hook() && root.addEventListener) root.addEventListener('DOMContentLoaded', hook);
  if (root.setTimeout) root.setTimeout(() => { hook(); P.installWords(); registerPhone(); }, 0);
})(typeof window !== 'undefined' ? window : globalThis);
