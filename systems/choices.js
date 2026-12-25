/* The 13th Sign · reply choices (window.Sign13Choices).
 *
 * At a few moments in a conversation Eli picks what he says: two or three replies, each in a different
 * flavour (cocky, honest, flat...). A pick never changes the plot. It sets a flag and moves a few
 * relationship values (Aria, Vera, Charlie, Gemma, Theo, Tripp), and later lines and texts read them.
 *
 * It needs no change to sign13.js. Load it after sign13.js and before Sign13.boot():
 *   <script src="../systems/sign13.js"><\/script> ... <script src="../systems/choices.js"><\/script><script src="../systems/choices-friday.js"><\/script>
 *
 * How it hooks in. Sign13.dialogue.play is wrapped. Before a script is handed to Sign13 it is copied and
 * changed: a choice moment becomes one beat line ({ choice: id }, a very long pause) right after its
 * anchor line, and later lines (vary rules) are put in where their anchor is. Anchors are found by
 * speaker + text, never by index, so trims to the script are safe; a moment whose anchor has gone is left
 * out and the script plays as written. While the beat holds, the conversation is still on, so
 * Sign13.busy stays true and the scene waits. The pick puts Eli's line (and any reply) in after the beat
 * and the conversation goes on. Original lines reach the page's onLine with their own index; added
 * lines with index -1. The choice beat itself never reaches the page.
 *
 * Skipping (Esc, X, pad B): a skip runs to the next choice Eli has not made yet and stops there; it
 * never picks for him. At the choice box Esc does nothing but shake it. A choice already made in this
 * run (a replay, Continue) is not asked again: the old pick is played, and a skip goes straight through.
 *
 * Saved in the run (Sign13 flags): choice.<id> = option key, rel.<who> = number.
 *
 * Data (see choices-friday.js):
 *   Sign13Choices.moment({ id, in, after | before, replace, options: [{ key, tone, say | label, then, set, main }], when, timer, def })
 *   Sign13Choices.vary({ id, in, after | before | end, replace, lines(api), when(api) })
 *   Sign13Choices.text({ id, afterText: { from, text } | step, delay, when(api), texts(api) })
 *   anchor: { who, text } or { cue }, or an array of them (the first one found is used).
 *   api: { pick(id), rel(who), flag(name), won(race) }
 */
(function (root) {
  'use strict';
  const C = root.Sign13Choices = root.Sign13Choices || {};
  if (C._installed) return;
  const MOMENTS = [], VARIES = [], TEXTS = [];
  const MARK = '__s13choices';
  const HOLD = 1e9;                       // the beat's pause: the box stays until a pick
  const listeners = {};
  let S = null;                           // Sign13
  let active = null;                      // the choice on screen: { runner, line, moment, sel, t0 }

  C.moment = m => { MOMENTS.push(m); return C; };
  C.vary = v => { VARIES.push(v); return C; };
  C.text = t => { TEXTS.push(t); return C; };
  C.moments = MOMENTS; C.varies = VARIES; C.texts = TEXTS;
  C.on = (ev, fn) => { (listeners[ev] = listeners[ev] || []).push(fn); };
  const emit = (ev, ...a) => (listeners[ev] || []).slice().forEach(fn => { try { fn(...a); } catch (e) { console.error(e); } });

  // ---------------------------------------------------------------- state (in Sign13's save)
  const flag = (k, v) => (S ? (v === undefined ? S.flag(k) : S.flag(k, v)) : undefined);
  C.pick = id => flag('choice.' + id) || undefined;
  C.rel = who => +flag('rel.' + who) || 0;
  const api = C.api = {
    pick: C.pick, rel: C.rel, flag: k => flag(k),
    won: race => flag(race + '.won') === 1
  };

  // ---------------------------------------------------------------- matching
  const norm = s => String(s == null ? '' : s).replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\u2014/g, '-').replace(/\s+/g, ' ').trim().toLowerCase();
  function hit(L, a) {
    if (!L || !a) return false;
    if (a.cue) return L.cue === a.cue;
    if (!L.text) return false;
    if (a.who && norm(L.who) !== norm(a.who)) return false;
    return norm(L.text) === norm(a.text);
  }
  const list = a => (a == null ? [] : Array.isArray(a) ? a : [a]);
  // where an anchor is: index of the first line that matches any of the anchors, tried in order
  function find(lines, anchors, from) {
    for (const a of list(anchors)) for (let i = from || 0; i < lines.length; i++) if (hit(lines[i], a)) return i;
    return -1;
  }
  function rangeIs(lines, at, anchors) {
    const want = list(anchors);
    for (let k = 0; k < want.length; k++) if (!hit(lines[at + k], want[k])) return false;
    return true;
  }
  function applies(rule, id) {
    if (!rule.in || !id) return true;
    return list(rule.in).includes(id);
  }
  // the index to put lines at, and how many lines after it to take out (replace), or null
  function locate(lines, rule) {
    let at;
    if (rule.end) at = lines.length;
    else if (rule.after) { const i = find(lines, rule.after); if (i < 0) return null; at = i + 1; }
    else if (rule.before) { const i = find(lines, rule.before); if (i < 0) return null; at = i; }
    else return null;
    const n = rule.replace ? list(rule.replace).length : 0;
    if (n && !rangeIs(lines, at, rule.replace)) return rule.replaceOptional ? { at, n: 0 } : null;
    return { at, n };
  }
  const ADDED = new WeakSet();
  const added = L => { const c = Object.assign({}, L); ADDED.add(c); return c; };
  function branch(o) {
    const out = [];
    if (o.say) out.push(added({ who: o.who || 'ELI', text: o.say, pause: o.pause }));
    for (const L of list(o.then)) out.push(added(L));
    return out;
  }

  /** The script as it will be played: choices and later lines put in. null when nothing changes. */
  function expand(script, id) {
    if (!Array.isArray(script) || script[MARK]) return null;
    const out = script.slice(); const orig = new Map(); script.forEach((L, i) => { if (L && typeof L === 'object') orig.set(L, i); });
    let changed = false, asks = 0;
    for (const rule of [...MOMENTS, ...VARIES]) {
      if (!applies(rule, id)) continue;
      try { if (rule.when && !rule.when(api)) continue; } catch (e) { continue; }
      const where = locate(out, rule); if (!where) continue;
      if (rule.options) {                                   // a choice moment
        const key = C.pick(rule.id);
        if (key !== undefined) {
          const o = rule.options.find(x => x.key === key);
          if (!o || o.main) continue;                       // the main reply is the script as written
          out.splice(where.at, where.n, ...branch(o)); changed = true;
        } else {
          const beat = { cue: 'choice', choice: rule.id, pause: HOLD };
          ADDED.add(beat); out.splice(where.at, 0, beat); changed = true; asks++;
        }
      } else {                                              // later lines
        let lines; try { lines = rule.lines(api); } catch (e) { console.error(e); lines = null; }
        if (!lines || !lines.length) continue;
        out.splice(where.at, where.n, ...lines.map(added)); changed = true;
      }
    }
    if (!changed) return null;
    Object.defineProperty(out, MARK, { value: { id, orig, asks }, enumerable: false });
    return out;
  }
  C._expand = expand;
  const byId = id => MOMENTS.find(m => m.id === id);

  // ---------------------------------------------------------------- the pick
  function record(m, o) {
    flag('choice.' + m.id, o.key);
    for (const who in (o.set || {})) flag('rel.' + who, C.rel(who) + (+o.set[who] || 0));
    if (S) S.save();
    emit('pick', m.id, o.key, o);
  }
  /** Choose option i at the choice on screen. */
  function choose(i) {
    const a = active; if (!a) return false;
    const m = a.moment, o = m.options[i]; if (!o) return false;
    const r = a.runner, L = r.lines; let k = L.indexOf(a.line); if (k < 0) k = r.i;
    if (!o.main) {
      const n = m.replace ? list(m.replace).length : 0;
      if (n && rangeIs(L, k + 1, m.replace)) L.splice(k + 1, n);
      L.splice(k + 1, 0, ...branch(o));
    }
    record(m, o);
    active = null; ui.hide();
    if (S && S.sfx) S.sfx('ok');
    if (r.state !== 'done') r.next();
    return true;
  }
  function move(d) {
    const a = active; if (!a) return;
    const n = a.moment.options.length; a.sel = (a.sel + d + n) % n; ui.draw();
    if (S && S.sfx) S.sfx('tick');
  }
  function confirm() { if (active) choose(active.sel); }
  function nudge() { if (active) ui.nudge(); }
  C.choose = choose; C.move = move; C.confirm = confirm;
  Object.defineProperty(C, 'active', { get() { return active ? { id: active.moment.id, sel: active.sel, options: active.moment.options.map(o => o.key) } : null; } });

  function open(runner, line) {
    const m = byId(line.choice); if (!m) { runner.next(); return; }
    if (C.pick(m.id) !== undefined) { runner.next(); return; }        // made meanwhile (same talk twice in a queue)
    let prompt = null;
    for (let j = runner.lines.indexOf(line) - 1; j >= 0; j--) { const p = runner.lines[j]; if (p && p.text) { prompt = p; break; } }
    active = { runner, line, moment: m, sel: Math.max(0, m.def || 0), t0: Date.now(), prompt };
    emit('open', m.id);
    ui.show();
    if (m.timer > 0 && S) S.after(m.timer, () => { if (active && active.line === line) choose(active.sel); });
  }

  // While a conversation with a choice in it is on, its runner's skip and advance know about the choice.
  function patch(r) {
    if (!r || r[MARK]) return; r[MARK] = 1;
    const skip0 = r.skip, adv0 = r.advance;
    r.advance = function () { if (active && active.runner === this) return confirm(); return adv0.call(this); };
    r.skip = function () {
      if (this.state === 'done') return;
      if (active && active.runner === this) { nudge(); return; }     // never picks for him
      const L = this.lines; let k = -1;
      for (let j = this.i + 1; j < L.length; j++) if (L[j] && L[j].choice && C.pick(L[j].choice) === undefined) { k = j; break; }
      if (k < 0) return skip0.call(this);
      for (let j = this.i + 1; j < k; j++) {                         // the beats on the way still reach the scene, flagged skipped
        const l = L[j]; if (l && l.cue && !l.choice && this.opts.onLine) { try { this.opts.onLine(l.who || null, l, j, { skipped: true }); } catch (e) { console.error(e); } }
      }
      this.i = k - 1; this.next();
    };
  }

  // ---------------------------------------------------------------- texts later in the night
  function sendTexts(rule) {
    if (flag('chtext.' + rule.id)) return;
    try { if (rule.when && !rule.when(api)) return; } catch (e) { return; }
    let msgs; try { msgs = typeof rule.texts === 'function' ? rule.texts(api) : rule.texts; } catch (e) { msgs = null; }
    if (!msgs || !msgs.length) return;
    flag('chtext.' + rule.id, 1); S.save();
    let t = rule.delay || 0;
    for (const m of msgs) { t += m.delay || 0; S.after(t, () => S.phone.receive(m.from, m.text)); }
  }

  // ---------------------------------------------------------------- install
  function install() {
    S = root.Sign13; if (!S || !S.dialogue || C._installed) return !!C._installed;
    C._installed = true; S.choices = C; keysFirst();
    const play0 = S.dialogue.play;
    S.dialogue.play = function (src, opts) {
      const id = typeof src === 'string' ? src : null;
      const D = (root.Sign13Data && root.Sign13Data.dialogue) || {};
      const script = id ? D[id] : src;
      const x = Array.isArray(script) ? expand(script, id) : null;
      if (!x) return play0.call(this, src, opts);
      const o = Object.assign({}, opts || {}), page = o.onLine, orig = x[MARK].orig;
      o.onLine = (who, line, i, info) => {
        if (line && line.choice) return;                       // the choice beat is ours (opened at dialogue:start's runner, below)
        if (page) page(who, line, orig.has(line) ? orig.get(line) : -1, info);
      };
      if (!id) return play0.call(this, x, o);
      const keep = D[id]; D[id] = x;                             // play() reads the script by id at once; the id (dlg.<id> flag, events) stays
      try { return play0.call(this, id, o); } finally { D[id] = keep; }
    };
    S.on('dialogue:start', () => { const job = S.dialogue.current; if (job && job.script && job.script[MARK] && job.script[MARK].asks) patch(S.dialogue.runner); });
    // The choice beat fires through Sign13's 'line' event (before the page's onLine)
    S.on('line', (who, line, i, info) => {
      if (!line || !line.choice || (info && info.skipped)) return;
      const r = S.dialogue.runner; if (!r || r.lines[r.i] !== line) return;
      patch(r); open(r, line);
    });
    S.on('dialogue:end', () => { if (active && (!S.dialogue.runner || S.dialogue.runner !== active.runner)) { active = null; ui.hide(); } });
    S.on('text', msg => { for (const t of TEXTS) if (t.afterText && norm(t.afterText.from) === norm(msg.from) && norm(t.afterText.text) === norm(msg.text)) sendTexts(t); });
    S.on('step', s => { for (const t of TEXTS) if (t.step && s && t.step === s.id) sendTexts(t); });
    return true;
  }
  C.install = install;

  // ---------------------------------------------------------------- input
  // Keys: registered now, before Sign13 mounts its own capture listener (at boot), so the box sees them first.
  // If Sign13's came first anyway, E still confirms (through the runner) and 1-3 and the mouse still pick.
  function onKey(e) {
    if (!active || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.code; let used = true;
    if (k === 'ArrowUp' || k === 'KeyW') move(-1);
    else if (k === 'ArrowDown' || k === 'KeyS') move(1);
    else if (k === 'KeyE' || k === 'Enter' || k === 'NumpadEnter' || k === 'Space') { if (!e.repeat) confirm(); }
    else if (/^(Digit|Numpad)[1-9]$/.test(k)) { if (!e.repeat) choose(+k.slice(-1) - 1); }
    else if (k === 'Escape' || k === 'KeyX' || k === 'Backspace' || k === 'KeyQ') { if (!e.repeat) nudge(); }
    else if (k === 'Tab') { /* no phone during a choice */ }
    else used = false;
    if (used) { e.preventDefault(); e.stopImmediatePropagation(); }
  }
  C._key = onKey;
  // Sign13 mounts its UI (and its key listener) at load when the address carries a mission (m=), which is before this file runs:
  // take its listener off, put ours on, and put its back, so ours is first in the capture phase either way.
  function keysFirst() {
    if (!root.addEventListener || !root.document) return;
    const theirs = root.Sign13 && root.Sign13._keys && root.Sign13._keys.down;
    const mounted = !!root.document.querySelector('.s13');
    if (theirs) root.removeEventListener('keydown', theirs, true);
    root.removeEventListener('keydown', onKey, true); root.addEventListener('keydown', onKey, true);
    if (theirs && mounted) root.addEventListener('keydown', theirs, true);
  }
  keysFirst();

  // Pad: A confirms through Sign13 (it routes A to the runner's advance); B/Start reach the runner's skip (a shake).
  // Up and down are read here, from the d-pad and the left stick.
  let padPrev = 0, padOn = false;
  function padLoop() {
    if (!active) { padOn = false; padPrev = 0; return; }
    let g = null; try { const ps = root.navigator.getGamepads(); for (let i = 0; i < ps.length; i++) if (ps[i] && ps[i].connected) { g = ps[i]; break; } } catch (e) { g = null; }
    if (g) {
      const b = n => !!(g.buttons[n] && g.buttons[n].pressed), ax = g.axes && g.axes[1] || 0;
      const d = b(12) || ax < -0.6 ? -1 : b(13) || ax > 0.6 ? 1 : 0;
      if (d && d !== padPrev) move(d);
      padPrev = d;
      if (d || b(0)) ui.dev('pad');
    }
    root.requestAnimationFrame(padLoop);
  }

  // ---------------------------------------------------------------- the box (styled like Sign13's .s13-dlg)
  const doc = root.document || null;
  const CSS = `
.s13c{--c:#d4b062;position:absolute;left:50%;bottom:4.2U;width:68U;margin-left:-34U;opacity:0;transform:translateY(1.2U);transition:opacity .16s ease,transform .16s ease;pointer-events:none;filter:drop-shadow(0 .8U 1.6U rgba(0,0,0,.75));z-index:3;font-family:inherit}
.s13c.on{opacity:1;transform:none;pointer-events:auto}
.s13c-edge,.s13c-panel{position:absolute;inset:0;clip-path:polygon(1.6U 0,100% 0,100% calc(100% - 1.6U),calc(100% - 1.6U) 100%,0 100%,0 1.6U)}
.s13c-edge{background:linear-gradient(135deg,#f3d98a,#c9a24a 18%,#7a5f24 50%,#c9a24a 82%,#f3d98a)}
.s13c-panel{inset:.16U;background:repeating-linear-gradient(180deg,rgba(255,255,255,.028) 0,rgba(255,255,255,.028) 1px,transparent 1px,transparent 3px),linear-gradient(180deg,rgba(22,34,78,.95) 0%,rgba(9,14,36,.96) 45%,rgba(4,6,16,.97) 100%)}
.s13c-panel:after{content:"";position:absolute;left:1.1U;right:1.1U;top:.5U;bottom:.5U;border-top:1px solid rgba(201,162,74,.28);border-bottom:1px solid rgba(201,162,74,.28)}
.s13c-name{position:absolute;left:3.2U;top:-1.5U;height:3U;min-width:12U;padding:0 2.4U 0 2U;display:flex;align-items:center;transform:skewX(-14deg);background:linear-gradient(180deg,rgba(255,255,255,.35),rgba(255,255,255,0) 45%,rgba(0,0,0,.28)),var(--c);box-shadow:0 0 0 .14U #05070f,0 0 0 .26U #c9a24a,.5U .5U 0 rgba(0,0,0,.55);z-index:2}
.s13c-name span{transform:skewX(14deg);font-size:1.5U;letter-spacing:.3em;text-indent:.15em;text-transform:uppercase;color:#fff;text-shadow:0 .12U 0 rgba(0,0,0,.65);font-weight:bold}
.s13c-name:after{content:"";position:absolute;left:100%;top:50%;width:.8U;height:.8U;margin:-.4U 0 0 1.3U;background:#c9a24a;transform:skewX(14deg) rotate(45deg);box-shadow:1.6U -1.6U 0 -.22U rgba(201,162,74,.5)}
.s13c-body{position:relative;padding:2.3U 4.4U 1.7U 4.2U}
.s13c-said{margin:0 0 1U .2U;font-size:1.45U;line-height:1.3;color:#9fa9cc;font-style:italic;text-shadow:.1U .12U 0 #000;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.s13c-said b{font-style:normal;font-weight:bold;letter-spacing:.2em;font-size:.82em;text-transform:uppercase;margin-right:.9U;color:#c9b27a}
.s13c-opt{position:relative;display:flex;align-items:baseline;gap:1.3U;margin:.35U 0;padding:.62U 1.4U .62U 2.6U;cursor:pointer;color:#cfc6ad;font-size:2.05U;line-height:1.3;text-shadow:.12U .14U 0 #000,0 0 .6U rgba(0,0,0,.8);transition:color .1s ease,background .1s ease}
.s13c-opt:before{content:"";position:absolute;left:.7U;top:50%;margin-top:-.6U;width:0;height:0;border-top:.6U solid transparent;border-bottom:.6U solid transparent;border-left:.85U solid #f3d98a;opacity:0;filter:drop-shadow(0 .1U 0 #000)}
.s13c-opt.sel{color:#fff7e2;background:linear-gradient(90deg,rgba(201,162,74,.26),rgba(201,162,74,.08) 60%,rgba(201,162,74,0))}
.s13c-opt.sel:before{opacity:1;animation:s13cnudge .8s ease-in-out infinite}
.s13c-tone{flex:none;min-width:8.6U;font-size:.98U;letter-spacing:.26em;text-transform:uppercase;color:#a8915a;font-weight:bold}
.s13c-opt.sel .s13c-tone{color:#f3d98a}
.s13c-txt i{color:#b9c3e6}
.s13c-foot{position:absolute;right:.4U;bottom:100%;margin-bottom:.7U;font-size:.86U;letter-spacing:.24em;text-transform:uppercase;color:#cfc6ad;text-shadow:0 1px 2px #000;white-space:nowrap}
.s13c-foot kbd{display:inline-block;min-width:1.7U;padding:.15U .45U;margin:0 .35U 0 .9U;border:1px solid rgba(243,217,138,.6);border-radius:.3U;font:inherit;font-weight:bold;color:#f3d98a;text-align:center;background:rgba(0,0,0,.35)}
.s13c-foot kbd.r{border-radius:50%}
.s13c-foot em{font-style:normal;color:#f3d98a}
.s13c-time{position:absolute;left:4.2U;right:4.4U;bottom:.9U;height:.22U;background:rgba(243,217,138,.18)}
.s13c-time i{display:block;height:100%;background:#f3d98a;transform-origin:left}
.s13c.shake{animation:s13cshake .32s ease}
@keyframes s13cnudge{0%,100%{transform:translateX(0)}50%{transform:translateX(.3U)}}
@keyframes s13cshake{0%,100%{transform:none}20%{transform:translateX(-.8U)}45%{transform:translateX(.7U)}70%{transform:translateX(-.4U)}}
.s13.s13-choosing .s13-skip,.s13.s13-choosing .s13-hint{opacity:0!important}
`;
  const ui = {
    el: null, devNow: null,
    mount() {
      if (ui.el) return ui.el;
      if (!doc || !S) return null;
      if (S.ui && S.ui.mount) S.ui.mount();
      const host = doc.querySelector('.s13'); if (!host) return null;
      const st = doc.createElement('style'); st.id = 'sign13-choices-css';
      st.textContent = CSS.replace(/(-?[\d.]+)U\b/g, 'calc(var(--s13u)*$1)'); doc.head.appendChild(st);
      const el = ui.el = doc.createElement('div'); el.className = 's13c';
      el.innerHTML = '<div class="s13c-edge"></div><div class="s13c-panel"></div><div class="s13c-name"><span>Eli</span></div><div class="s13c-body"><p class="s13c-said"></p><div class="s13c-opts"></div></div><div class="s13c-foot"></div><div class="s13c-time"><i></i></div>';
      host.appendChild(el);
      el.addEventListener('pointerdown', e => {
        e.preventDefault(); e.stopPropagation();
        const row = e.target.closest && e.target.closest('.s13c-opt'); if (row) choose(+row.dataset.i);
      });
      el.addEventListener('pointermove', e => {
        const row = e.target.closest && e.target.closest('.s13c-opt'); if (row && active && active.sel !== +row.dataset.i) { active.sel = +row.dataset.i; ui.draw(); }
      });
      el.addEventListener('animationend', () => el.classList.remove('shake'));
      return el;
    },
    show() {
      const el = ui.mount(); if (!el || !active) return;
      const a = active, m = a.moment;
      const said = el.querySelector('.s13c-said');
      if (a.prompt) { said.innerHTML = ''; const b = doc.createElement('b'); b.textContent = a.prompt.who || ''; said.appendChild(b); said.appendChild(doc.createTextNode(a.prompt.text)); said.style.display = ''; }
      else said.style.display = 'none';
      const box = el.querySelector('.s13c-opts'); box.innerHTML = '';
      m.options.forEach((o, i) => {
        const row = doc.createElement('div'); row.className = 's13c-opt'; row.dataset.i = i;
        const tone = doc.createElement('span'); tone.className = 's13c-tone'; tone.textContent = o.tone || '';
        const txt = doc.createElement('span'); txt.className = 's13c-txt';
        if (o.say) txt.textContent = '\u201c' + o.say.replace(/'/g, '\u2019') + '\u201d'; else { const it = doc.createElement('i'); it.textContent = o.label || '(Say nothing.)'; txt.appendChild(it); }
        row.appendChild(tone); row.appendChild(txt); box.appendChild(row);
      });
      el.querySelector('.s13c-time').style.display = m.timer > 0 ? '' : 'none';
      if (m.timer > 0) { const bar = el.querySelector('.s13c-time i'); bar.style.transition = 'none'; bar.style.transform = 'scaleX(1)'; void bar.offsetWidth; bar.style.transition = 'transform ' + m.timer + 'ms linear'; bar.style.transform = 'scaleX(0)'; }
      ui.devNow = null; ui.dev(S.input && S.input.device === 'pad' ? 'pad' : 'keys');
      ui.draw();
      el.classList.add('on');
      const host = doc.querySelector('.s13'); if (host) host.classList.add('s13-choosing');
      if (!padOn && root.requestAnimationFrame) { padOn = true; root.requestAnimationFrame(padLoop); }
    },
    draw() {
      if (!ui.el || !active) return;
      ui.el.querySelectorAll('.s13c-opt').forEach((row, i) => row.classList.toggle('sel', i === active.sel));
    },
    dev(d) {
      if (!ui.el || ui.devNow === d) return; ui.devNow = d;
      ui.el.querySelector('.s13c-foot').innerHTML = d === 'pad'
        ? '<kbd class="r">\u2195</kbd> Choose <kbd class="r">A</kbd> Say'
        : '<kbd>W</kbd><kbd>S</kbd> Choose <kbd>E</kbd> Say';
    },
    nudge() {
      if (!ui.el) return;
      ui.el.classList.remove('shake'); void ui.el.offsetWidth; ui.el.classList.add('shake');
      const f = ui.el.querySelector('.s13c-foot'); const was = ui.devNow; ui.devNow = null;
      f.innerHTML = '<em>Pick a reply</em>' + (was === 'pad' ? ' <kbd class="r">\u2195</kbd> <kbd class="r">A</kbd>' : ' <kbd>W</kbd><kbd>S</kbd> <kbd>E</kbd>');
      root.setTimeout(() => { if (active) ui.dev(was || 'keys'); }, 1600);
    },
    hide() {
      if (!ui.el) return;
      ui.el.classList.remove('on');
      const host = doc.querySelector('.s13'); if (host) host.classList.remove('s13-choosing');
    }
  };
  C._ui = ui;

  if (!install() && root.addEventListener) {
    // sign13.js loaded later than this file: install as soon as it is there
    let n = 0; const t = root.setInterval && root.setInterval(() => { if (install() || ++n > 200) root.clearInterval(t); }, 25);
  }
})(typeof window !== 'undefined' ? window : globalThis);
