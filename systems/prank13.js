/* prank13.js · The 13th Sign · pranks (mischief, 24 Dec 2026). window.Prank13. Needs mischief13.js.
 *
 * Pick up a kit (E at its spot: it goes into the pockets), then either plant it (E, held, at a target: a blazer, a locker, a pew) or throw
 * it (G, toward where he is facing; it lands on the target if one is in front of him and in range, wherever it falls if not). Then the
 * consequences play out on their own, a beat at a time: the victim, the people round him, who saw it, Rep13. Seen planting: the victim (or
 * whoever saw) confronts him as Steal13 does, staff hand out a demerit.
 *
 *   Prank13.kit({ id, name, text, kind: 'plant' | 'throw', pickup: { at, scene, label, when }, range,
 *                 targets: [{ id, at, scene, label, r, when, owner }], chain(ctx) })
 *     chain(ctx) runs when it lands: ctx = { kit, target, x, y, seen: [people], after(s, fn), say(c|WHO, text), body(c, move, o),
 *       flee(c, from, secs), near(r) → people within r, find(name), spawn(look, x, y, h, o), rep(g, n, why), demerit(n, why), mark(id, o) }
 *   Prank13.KITS · Prank13.clear() · Prank13.on(event, fn): picked, planted, thrown, landed, done
 * Eight kits are planned (play-design's spec, docs/design/WEEKEND-PLAY.md section 5); until it lands, two are built as tests of the engine,
 * in the page's own glue (opening/mischief.js): itching powder in Fitz's blazer, and a stink bomb at the chapel door.
 */
(function (root) {
  'use strict';
  if (root.Prank13 && root.Prank13._v) return;
  const M = root.Mischief13; if (!M) throw Error('prank13.js needs mischief13.js first');
  const { sin, cos, atan2, hypot, abs, min, max, PI } = Math;
  const { wrap } = M.util;
  const P = root.Prank13 = { _v: 1, KITS: {}, live: [], flying: null };
  const ears = {};
  P.on = (ev, fn) => { (ears[ev] = ears[ev] || []).push(fn); };
  const emit = (ev, ...a) => (ears[ev] || []).forEach(fn => { try { fn(...a); } catch (e) { console.error(e); } });
  const timers = [];
  const after = (s, fn) => { timers.push({ t: s, fn }); };
  P.after = after;
  const at = o => { try { return typeof o.at === 'function' ? o.at() : o.at; } catch (e) { return null; } };
  const sceneOk = o => !o.scene || !M.page || !M.page.scene || o.scene === M.page.scene();

  // flags: prank.<kit> counts the kit's uses (any target), prank.<kit>.<target> = 1 once that target has had it; got.<kit>: its pickup was taken
  const done = (k, t) => !!(t && M.flag('prank.' + k.id + '.' + t.id));
  const mark = (k, t) => { M.flag('prank.' + k.id, (+M.flag('prank.' + k.id) || 0) + 1); if (t) M.flag('prank.' + k.id + '.' + t.id, 1); };
  P.done = done;
  P.kit = function (k) {
    k = Object.assign({ kind: 'plant', range: 9, targets: [] }, k); P.KITS[k.id] = k;
    M.item('kit-' + k.id, { name: k.name, text: k.text || '', kind: 'kit' });
    if (k.pickup) M.spot({ id: 'pk-' + k.id, kind: 'prank', r: k.pickup.r || 1.3, scene: k.pickup.scene, at: k.pickup.at, label: k.pickup.label || ('Take the ' + k.name.toLowerCase()),
      when: () => !M.has('kit-' + k.id) && !M.flag('got.' + k.id) && (!k.pickup.when || k.pickup.when()),
      use: () => { M.give('kit-' + k.id); M.flag('got.' + k.id, 1); emit('picked', k); M.hint(k.kind === 'throw' ? M.keys([['grab', 'Throw the ' + k.name.toLowerCase()]]) : ''); after(5, () => M.hint('')); } });
    if (k.pickup) M.mark('pk-' + k.id, { kind: 'item', at: () => { const q = at(k.pickup); return q && !M.has('kit-' + k.id) && !M.flag('got.' + k.id) && (!k.pickup.when || k.pickup.when()) && sceneOk(k.pickup) && M.allowed('prank') ? [q[0], q[1], (q[2] || .9)] : null; }, color: '#bfe39a' });
    if (k.kind === 'plant') for (const t of k.targets) {
      let last = 0;
      M.spot({ id: 'pt-' + k.id + '-' + t.id, kind: 'prank', r: t.r || 1.1, hold: t.hold || .9, scene: t.scene, at: t.at, cone: 1.8,
        label: t.label || ('Plant the ' + k.name.toLowerCase()),
        when: () => M.has('kit-' + k.id) && !done(k, t) && (!t.when || t.when()),
        start: () => { M.body(M.player(), 'plant'); last = 0; },
        during: (q, dt) => { last -= dt; if (last > 0) return true; last = .2; const p = M.player(), w = M.witnesses(p.x, p.y).filter(c => M.role(c) !== 'crew')[0]; if (w) { seen(k, t, w); return false; } return true; },
        use: () => { M.take('kit-' + k.id); mark(k, t); M.spendTime(10); emit('planted', k, t); land(k, t, at(t)); }
      });
      M.mark('pt-' + k.id + '-' + t.id, { kind: 'item', seed: 2, at: () => { const q = at(t); return q && M.has('kit-' + k.id) && !done(k, t) && sceneOk(t) && (!t.when || t.when()) && M.allowed('prank') ? [q[0], q[1], (q[2] || .8)] : null; }, color: '#f3d98a' });
    }
    return k;
  };

  // seen: the victim or a witness has words; staff give a demerit; the kit is gone either way
  function seen(k, t, w) {
    M.take('kit-' + k.id); mark(k, t);
    const role = M.role(w);
    if (role === 'staff') { M.say(M.speaker(w), 'Mr. Ophiuchus. I\u2019ll take that.', 1600); M.demerit(1, 'A prank'); M.freeze(true); after(1.5, () => M.freeze(false)); }
    else if (root.Steal13 && root.Steal13.caught) root.Steal13.caught(w, t.owner ? (M.find(t.owner) || w) : w, 'prank-' + k.id, null, !t.owner || M.nameOf(w) !== t.owner);
    else M.say(M.speaker(w), 'I saw that.', 1200);
    emit('done', k, 'seen');
  }

  // throwing: G while he has a throwable kit and nothing else is going on
  function tryThrow() {
    if (P.flying || (M.fighting && M.fighting()) || M.choosing) return;
    const p = M.player(); if (!p) return;
    const k = Object.values(P.KITS).find(q => q.kind === 'throw' && M.has('kit-' + q.id)); if (!k) return;
    if (!M.allowed('prank')) return;
    if (!M.pressed('grab')) return;
    // a target in front of him and in range takes it; otherwise it goes as far as it goes
    let t = null, best = 9;
    for (const q of k.targets) { if (!sceneOk(q) || done(k, q) || (q.when && !q.when())) continue; const a = at(q); if (!a) continue; const d = hypot(a[0] - p.x, a[1] - p.y), ang = abs(wrap(atan2(a[0] - p.x, a[1] - p.y) - p.h)); if (d <= k.range && ang < .55 && d * (1 + ang) < best) { best = d * (1 + ang); t = q; } }
    let to = t ? at(t) : null;
    if (!to) { let d = min(k.range * .7, 6); to = [p.x + sin(p.h) * d, p.y + cos(p.h) * d]; }
    M.take('kit-' + k.id); mark(k, t); M.spendTime(10);
    M.body(p, 'throw', { to });
    const seenBy = M.witnesses(p.x, p.y).filter(c => M.role(c) !== 'crew');
    P.flying = { k, t, from: [p.x, p.y, 1.4], to: [to[0], to[1], .3], s: 0, dur: max(.35, hypot(to[0] - p.x, to[1] - p.y) / 11), seen: seenBy };
    emit('thrown', k, t);
  }
  function fly(dt) {
    const F = P.flying; if (!F) return;
    F.s += dt / F.dur; const s = min(1, F.s);
    const q = [F.from[0] + (F.to[0] - F.from[0]) * s, F.from[1] + (F.to[1] - F.from[1]) * s, F.from[2] + (F.to[2] - F.from[2]) * s + sin(PI * s) * 1.4];
    M.mark('flying', { kind: 'item', at: q, color: '#bfe39a' });
    if (s >= 1) { M.mark('flying'); P.flying = null; land(F.k, F.t, F.to, F.seen); }
  }

  // it lands: the kit's own chain plays, with what it needs to hand
  function land(k, t, where, seenBy) {
    where = where || [0, 0];
    const ctx = { kit: k, target: t, x: where[0], y: where[1], seen: seenBy || [], after,
      say: (c, text, ms) => M.say(typeof c === 'string' ? c : M.speaker(c), text, ms), body: M.body, find: M.find, mark: M.mark,
      near: r => M.people().filter(c => hypot(c.x - where[0], c.y - where[1]) < r), rep: M.rep, demerit: M.demerit,
      spawn: (look, x, y, h, o) => M.page && M.page.spawn ? M.page.spawn(look, x, y, h, o) : null,
      despawn: c => { if (M.page && M.page.despawn) M.page.despawn(c); else if (c) c.gone = 1; },
      flee: (c, from, secs) => flee(c, from || where, secs), walk: (c, to, speed, then) => walkers.push({ c, to, speed: speed || 1.3, then }),
      staffSaw: () => (seenBy || []).filter(c => M.role(c) === 'staff' || M.role(c) === 'prefect') };
    emit('landed', k, t, ctx);
    if (k.chain) { try { k.chain(ctx); } catch (e) { console.error(e); } }
    // whoever saw him throw it: staff hand out a demerit once the smoke clears (a prefect writes it down)
    const staff = ctx.staffSaw().filter(c => M.nameOf(c) !== 'benedict');
    if (staff.length) after(4, () => M.demerit(1, M.label(staff[0]) + ' saw the ' + k.name.toLowerCase()));
    after(12, () => emit('done', k, 'landed'));
  }
  P.land = land;

  // people running from something, and coming back when it's over; people walking somewhere for a beat of the chain
  const fleeing = [], walkers = [];
  function flee(c, from, secs) {
    if (!c || c.mfighting || fleeing.some(f => f.c === c)) return;
    const home = { x: c.x, y: c.y, h: c.h, clip: c.clip, z: c.z || 0 };
    if (/^(sit|sittalk|sitx|lean)$/.test(c.clip)) { c.clip = 'stand'; c.z = 0; }
    fleeing.push({ c, from, t: secs || 4, home });
  }
  function stepMovers(dt) {
    for (let i = fleeing.length - 1; i >= 0; i--) {
      const f = fleeing[i], c = f.c; f.t -= dt;
      if (f.t > 0) { const d = hypot(c.x - f.from[0], c.y - f.from[1]); if (d < 9) { const h = atan2(c.x - f.from[0], c.y - f.from[1]), v = 3.2; c.h += wrap(h - c.h) * min(1, dt * 8); M.move(c, sin(h) * v * dt, cos(h) * v * dt); c.v = v; } else { c.v = 0; M.face(c, f.from[0], f.from[1], min(1, dt * 4)); } continue; }
      const d = hypot(f.home.x - c.x, f.home.y - c.y);
      if (d > .25) { const h = atan2(f.home.x - c.x, f.home.y - c.y), v = min(1.4, d * 2 + .3); c.h += wrap(h - c.h) * min(1, dt * 7); M.move(c, sin(h) * v * dt, cos(h) * v * dt); c.v = v; continue; }
      Object.assign(c, { x: f.home.x, y: f.home.y, h: f.home.h, clip: f.home.clip, z: f.home.z, v: 0 }); fleeing.splice(i, 1);
    }
    for (let i = walkers.length - 1; i >= 0; i--) {
      const w = walkers[i], c = w.c, d = hypot(w.to[0] - c.x, w.to[1] - c.y);
      if (d > .2) { const h = atan2(w.to[0] - c.x, w.to[1] - c.y); c.h += wrap(h - c.h) * min(1, dt * 8); const v = min(w.speed, d * 3); M.move(c, sin(h) * v * dt, cos(h) * v * dt); c.v = v; continue; }
      c.v = 0; walkers.splice(i, 1); if (w.then) try { w.then(c); } catch (e) { console.error(e); }
    }
  }
  P.fleeing = fleeing; P.walkers = walkers;

  P.tick = function (dt) {
    for (let i = timers.length - 1; i >= 0; i--) { timers[i].t -= dt; if (timers[i].t <= 0) { const t = timers.splice(i, 1)[0]; try { t.fn(); } catch (e) { console.error(e); } } }
    if (M.quiet()) return;
    tryThrow(); fly(dt); stepMovers(dt);
  };
  P.clear = () => { for (const id in P.KITS) { const k = P.KITS[id]; M.unspot('pk-' + id); M.mark('pk-' + id); for (const t of k.targets) { M.unspot('pt-' + id + '-' + t.id); M.mark('pt-' + id + '-' + t.id); } } P.KITS = {}; };
  M.use({ tick: P.tick });
  if (typeof module !== 'undefined' && module.exports) module.exports = P;
})(typeof window !== 'undefined' ? window : globalThis);
