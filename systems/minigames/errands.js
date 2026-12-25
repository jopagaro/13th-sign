/* The 13th Sign · errands in free time (activities, 24 Dec 2026). window.Errands13
 *
 * The same shape as systems/favours.js (somebody asks, Eli says yes, he does a small thing on a walk he can take anyway, it pays off),
 * but for the free-time windows (systems/play13.js) rather than for Friday night's story walks. favours.js stays as it is; the two never
 * share a flag. An errand is also a Play13 activity, so the phone's Free time list shows it and finishing it books its minutes and reward.
 *
 *   Errands13.define({ id, windows: [win ids], title, from: 'Mrs. Finch', where, mins, giver: { who, scene, label } | auto: true (the page asks:
 *                      Errands13.ask(id) when Errands13.canAsk(id)), hours: ['15:30', '17:00'] (when he can be asked), when: S => bool,
 *                      ask: 'play-err-<id>-ask', steps: [ step, ... ], reward: { cash, rep, unlock, with }, todo, done, paid })
 *   step: { kind: 'get', scene, at: [x, y], z, r, label, line: 'Eli thinks it', talk } (an item on a table, a shelf; talk after it, optional)
 *       | { kind: 'give', who, scene, label, talk: 'play-err-<id>-give' } (to the giver or to somebody else; the last one finishes it)
 *   State in flags: err.<id> = 'taken' | 'done' (asked and said yes / handed over); err.<id>.k = steps done.
 *   Errands13.spots() → Interact13 spots (the page adds them once: Interact13.add(Errands13.spots()))
 *   Errands13.rows() → [{ id, title, from, where, state, note, open, done }] for the phone's Errands page (Menu → Errands)
 *   Errands13.take(id) / .advance(id) for tests and the picture sheet.
 * Talks are Sign13.dialogue.play(<id>) of the lines in Sign13Data.dialogue (play-design's) or the TODO placeholders.
 */
(function (root) {
  'use strict';
  const E = root.Errands13 = root.Errands13 || {};
  if (E._installed) return; E._installed = true;
  const S = () => root.Sign13, PL = () => root.Play13;
  const LIST = E.list = [];
  const st = id => { const s = S(); return s ? s.flag('err.' + id) : undefined; };
  const k = id => { const s = S(); return (s && s.flag('err.' + id + '.k')) || 0; };
  const set = (id, v, kk) => { const s = S(); s.flag('err.' + id, v); if (kk !== undefined) s.flag('err.' + id + '.k', kk); s.save(); };
  const byId = id => LIST.find(e => e.id === id);
  const talk = (id) => { const s = S(), P = PL(), D = root.Sign13Data || {}; if (!s || !id) return Promise.resolve(); if (D.dialogue && D.dialogue[id]) return s.dialogue.play(id); const L = P && P.lines(id); return L ? s.dialogue.play(L) : Promise.resolve(); };   // by name, so dlg.<id> is set
  const open = e => { const P = PL(), w = P && P.current(); return !!(w && e.windows.includes(w.id)); };
  const hm = t => { const [h, m] = String(t).split(':').map(Number); return h * 60 + (m || 0); };
  const inHours = e => { const s = S(); if (!e.hours || !s) return true; const t = ((s.time.get() % 1440) + 1440) % 1440; return t >= hm(e.hours[0]) && t < hm(e.hours[1]); };
  /** Can he be asked now? */
  E.canAsk = id => { const e = byId(id), P = PL(); return !!(e && open(e) && !st(id) && inHours(e) && !(P && (P.ending() || P.busy)) && (!e.when || e.when(S()))); };
  /** The ask: the giver's lines, then it is his (Eli always says yes; a "no" is play-design's, spec §4 declined). */
  // He may say no (spec §4: err.<id> = 'declined', never asked again): with fun-choices' systems/choices.js on the page, a choice after the
  // ask's last line, its replies play-design's play-err-<id>-yes / -no (or a plain "Okay." / "Not today."). Without choices.js he says yes.
  const CH = () => { const C = root.Sign13Choices; return C && typeof C.moment === 'function' && C._installed ? C : null; };
  const momented = {};
  function moment(e) {
    const C = CH(), D = root.Sign13Data || {}, ask = D.dialogue && D.dialogue[e.ask]; if (!C || !Array.isArray(ask)) return null;
    if (!momented[e.id]) {
      momented[e.id] = 1;
      const last = ask.filter(l => l && l.who && l.text).pop(), yes = (D.dialogue['play-err-' + e.id + '-yes'] || [{ who: 'ELI', text: 'Okay.' }]).filter(l => l.text), no = (D.dialogue['play-err-' + e.id + '-no'] || [{ who: 'ELI', text: 'Not today.' }]).filter(l => l.text);
      if (!last) return null;
      C.moment({ id: 'err-' + e.id, in: e.ask, after: { who: last.who, text: last.text },
        options: [{ key: 'yes', tone: 'Help', label: e.title, say: yes[0].text, then: yes.slice(1) }, { key: 'no', tone: 'Pass', label: 'Not now', say: no[0].text, then: no.slice(1) }] });
    }
    return C;
  }
  // play (activities-away): the page's own talk (people turn and speak on race pages); the choice still comes after the ask's last line
  E.ask = (id, play) => { const e = byId(id); if (!E.canAsk(id)) return Promise.resolve(false); E._asking = id; const C = moment(e);
    return (play ? Promise.resolve(play(e.ask)) : talk(e.ask)).then(() => { E._asking = null; const r = C ? C.pick('err-' + id) : 'yes'; if (r === 'no') { set(id, 'declined'); return false; } if (r === 'yes') return E.take(id); return false; }); };
  E.decline = id => { if (st(id)) return false; set(id, 'declined'); return true; };

  E.define = def => {
    const e = Object.assign({ mins: 15, steps: [] }, def); LIST.push(e);
    const P = PL();
    if (P) P.activity({ id: 'err-' + e.id, kind: 'errand', windows: e.windows, title: e.title, where: e.where, mins: e.mins, once: true, late: true,
      hint: e.hint || e.todo, status: () => { const s = st(e.id); if (s === 'taken') { const x = e.steps[k(e.id)]; return 'To do \u00b7 ' + (x && x.short || x && x.label || ''); } if (s === 'declined') return 'Said no'; if (s) return ''; if (!inHours(e)) return e.hours && hm(e.hours[0]) > ((S().time.get() % 1440) + 1440) % 1440 ? 'From ' + e.hours[0] : 'Gone for today'; return e.auto ? e.where : 'Ask ' + e.from; },
      reward: () => e.reward });
    return e;
  };
  /** He said yes. */
  E.take = id => { const e = byId(id); if (!e || st(id)) return false; set(id, 'taken', 0); const P = PL(); if (P && P._registerPhone) P._registerPhone(); registerPhone(); return true; };
  /** One step done; the last one hands it over: Play13 books the minutes and the reward. */
  E.advance = id => {
    const e = byId(id); if (!e || st(id) !== 'taken') return false;
    const n = k(id) + 1;
    if (n >= e.steps.length) { set(id, 'done', n); const P = PL(); if (P) P.finish('err-' + id, { mins: e.mins }); return 'done'; }
    set(id, 'taken', n); return 'step';
  };
  E.state = st;
  /** Which step he is on (0-based), and back to an earlier one (a dropped pizza goes back to being picked up). */
  E.step = id => k(id);
  E.back = (id, n) => { if (st(id) !== 'taken') return false; set(id, 'taken', n || 0); return true; };

  /** Interact13 spots for every errand: the ask on the giver, then each step in turn. */
  E.spots = () => {
    const out = [];
    for (const e of LIST) {
      const g = e.giver;
      const where = o => o.at ? { at: o.at, z: o.z } : { person: o.who };     // somebody in the scene, or a fixed place (a door with somebody behind it)
      if (g) out.push(Object.assign({ id: 'err-' + e.id + '-ask', scene: g.scene, r: g.r || 1.9, label: g.label || ('Talk to ' + e.from),
        when: () => E.canAsk(e.id),
        lines: [{ who: g.who, text: firstLine(e.ask) }],
        use: () => E.ask(e.id) }, where(g)));
      e.steps.forEach((x, i) => {
        const base = { id: 'err-' + e.id + '-' + i, scene: x.scene, r: x.r || 1.6, label: x.label, when: () => st(e.id) === 'taken' && k(e.id) === i && !E._busy };
        if (x.kind === 'get') out.push(Object.assign(base, { at: x.at, z: x.z, lines: [x.line || x.label], use: () => { if (x.talk && i === e.steps.length - 1) { const s = S(); E._busy = 1; return (s ? new Promise(r => s.after(1400, r)) : Promise.resolve()).then(() => talk(x.talk)).then(() => { E._busy = 0; E.advance(e.id); }); } E.advance(e.id); } }));
        else out.push(Object.assign(base, where(x), { lines: [{ who: x.who, text: firstLine(x.talk) }], use: () => talk(x.talk).then(() => E.advance(e.id)) }));
      });
      if (e.after && g) out.push(Object.assign({ id: 'err-' + e.id + '-after', scene: g.scene, r: g.r || 1.9, label: g.label || e.from, when: () => st(e.id) === 'done', lines: e.after }, where(g)));
    }
    return out;
  };
  function firstLine(id) { const P = PL(), L = P && P.lines(id); const l = L && L.find(x => x.text); return l ? l.text : '\u2026'; }

  // ---------------------------------------------------------------- the phone: Menu → Errands
  E.rows = () => LIST.filter(e => st(e.id)).map(e => {
    const s = st(e.id), x = e.steps[k(e.id)], gone = s === 'taken' && !open(e);
    return { id: e.id, title: e.title, from: e.from, where: x && s === 'taken' ? (x.where || e.where) : e.where,
      state: s === 'done' ? 'Done' : s === 'declined' ? 'Said no' : gone ? 'Missed' : 'To do', note: s === 'done' ? (e.done || 'Done.') : s === 'declined' ? 'Not this time.' : gone ? 'Too late now.' : (x && x.todo) || e.todo || '', open: s === 'taken' && !gone, done: s === 'done' };
  });
  const TICK = ['.......#', '......##', '#....##.', '##..##..', '.####...', '..##....', '........'];
  function registerPhone() {
    const s = S(); if (!s || !s.phone || !s.phone.screens || s.phone._errands) return;
    const P = s.phone; P._errands = 1;
    const items = P.items;
    P.items = function () {
      const sc = P.screen(), r = items.apply(P, arguments);
      if (sc && sc.name === 'menu' && E.rows().length) { const i = Math.max(0, r.findIndex(x => x.id === 'save')); r.splice(i, 0, { id: 'errands', label: 'Errands', glyph: TICK, count: E.rows().filter(x => x.open).length }); }
      if (sc && sc.name === 'errands') return E.rows();
      return r;
    };
    P.screens.errands = (L, sc) => {
      const { rect, text, titleBar, softKeys, wrap, clip, COL, LW } = L, list = E.rows(); sc.sel = Math.min(sc.sel || 0, Math.max(0, list.length - 1));
      titleBar('Errands');
      if (!list.length) { text('Nobody has asked yet', LW / 2, 60, COL.dim, { align: 'center' }); softKeys('', 'Back'); return; }
      const per = 4, top = Math.max(0, Math.min(sc.sel - 1, list.length - per));
      for (let j = top; j < Math.min(list.length, top + per); j++) {
        const r = list[j], y = 25 + (j - top) * 18, sel = j === sc.sel;
        if (sel) rect(2, y, LW - 4, 18, COL.gold);
        text(clip(r.title, LW - 10, true), 5, y + 2, sel ? COL.ink : COL.text, { bold: true });
        text(clip(r.state + ', ' + r.from, LW - 10), 5, y + 10, sel ? '#4a3a12' : r.done ? COL.gold : r.open ? COL.goldHi : COL.dim);
      }
      const r = list[sc.sel], y0 = 25 + per * 18 + 2;
      rect(0, y0, LW, 1, COL.line);
      text(clip((r.where || '').toUpperCase(), LW - 8), 4, y0 + 3, COL.gold, { bold: true });
      wrap(r.note, LW - 8).slice(0, 2).forEach((l, i) => text(l, 4, y0 + 12 + i * 9, COL.text));
      softKeys('', 'Back');
    };
  }
  E._registerPhone = registerPhone;
  function hook() { const s = S(); if (!s || !s.on || E._hooked) return !!E._hooked; E._hooked = true; s.on('step', registerPhone); s.on('load', registerPhone); return true; }
  if (!hook() && root.addEventListener) root.addEventListener('DOMContentLoaded', hook);
  if (root.setTimeout) root.setTimeout(() => { hook(); registerPhone(); }, 0);
})(typeof window !== 'undefined' ? window : globalThis);
