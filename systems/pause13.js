/* The 13th Sign · pause13: the pause menu, on every page (pause, 25 Dec 2026).
 * The builders put this file at the top of every packed page, after ../systems/preload13.js and held.js, before the data and the game.
 *
 * On foot (every page that is not a race):
 *   - Esc pauses when nothing else wants it. A cutscene or a conversation still takes Esc first and is skipped (Sign13), and so does any
 *     box of the page's own that closes on Esc (the phone, a choice, the map, the garage, a race slip): this file waits until the key
 *     has been through every listener and pauses only if nobody stopped it.
 *   - With the mouse captured (click to look) the browser keeps that first Esc to itself and only lets the mouse go: losing the capture
 *     that way (not by the page's own exitPointerLock) opens the pause too, unless a scene or conversation is up.
 *   - Paused, the page's time stands still, as a page opened ahead does (preload13.js): its frame callbacks wait, performance.now() stops,
 *     its timers wait, its sounds (every AudioContext) and videos stop. Sign13's clock, the story's timers, people walking, Briggs's round
 *     and a class's clock all run on those, so they all stop. The last picture stays on screen, dimmed. Esc again, or Resume, and time
 *     goes on from where it stood.
 * In a race (racekit): the race's own pause stays as it was (Esc or P pauses, P resumes, R restarts, Esc again goes to the start screen,
 *   G gearbox, M audio; Esc again goes to the title, or the race's own start screen on a page on its own). racekit/main.js tells this file when it pauses (Pause13.race), and this menu is drawn over the race in place of
 *   the old canvas one, with the same items as on foot.
 * The menu: where, when and the objective at the top; Resume, Phone, Missions (every step reached, by day: pick one to play it again,
 *   Sign13.mission.jump), Races (Races13, as the title screen has them), Controls, Settings (the volumes and mute of audio/sound13.js,
 *   the gearbox; in a race the race's audio), Save & Quit to Title (Sign13.quit).
 * Never on a page opened ahead and not yet woken, never while a held picture is up or the page is not ready, never during a join.
 * Window.Pause13: { on, open(), close(), race(on), mode, frozen }. Tests: Pause13.open() / .close(), Pause13._list() (the Missions rows). */
(function () {
  'use strict';
  var W = window, D = document;
  if (W.Pause13) return;
  var Q = W.Pause13 = { on: false, mode: null, frozen: false, panel: 'main', sel: 0, opened: 0, why: '' };

  // ------------------------------------------------------------------ the page's time (inert until paused)
  var perf = W.performance, base = perf.now, pnow = function () { return base.call(perf); };
  var F = { frozen: false, at: 0, off: 0 };
  try { perf.now = function () { return (F.frozen ? F.at : pnow()) - F.off; }; } catch (e) { /* read-only */ }
  var raf0 = W.requestAnimationFrame, caf0 = W.cancelAnimationFrame, fseq = 0, live = {}, heldF = [];
  if (raf0) {
    W.requestAnimationFrame = function (cb) {
      var id = ++fseq;
      if (F.frozen) { heldF.push([id, cb]); return id; }
      live[id] = raf0.call(W, function (t) { delete live[id]; if (F.frozen) { heldF.push([id, cb]); return; } cb(t - F.off); });
      return id;
    };
    W.cancelAnimationFrame = function (id) {
      if (live[id]) { caf0.call(W, live[id]); delete live[id]; }
      for (var i = 0; i < heldF.length; i++) if (heldF[i][0] === id) { heldF.splice(i, 1); break; }
    };
  }
  var sto0 = W.setTimeout, cto0 = W.clearTimeout, si0 = W.setInterval, heldT = {};
  var later = function (f, ms) { return sto0.call(W, f, ms || 0); };
  W.setTimeout = function (fn, ms) {
    var args = Array.prototype.slice.call(arguments, 2), id;
    if (typeof fn !== 'function') { var code = String(fn); fn = function () { (0, eval)(code); }; }
    id = sto0.call(W, function () { if (F.frozen) { heldT[id] = function () { fn.apply(W, args); }; return; } fn.apply(W, args); }, ms);
    return id;
  };
  W.clearTimeout = function (id) { delete heldT[id]; return cto0.call(W, id); };
  W.setInterval = function (fn, ms) {
    var args = Array.prototype.slice.call(arguments, 2);
    if (typeof fn !== 'function') { var code = String(fn); fn = function () { (0, eval)(code); }; }
    return si0.call(W, function () { if (!F.frozen) fn.apply(W, args); }, ms);
  };
  var contexts = [];
  ['AudioContext', 'webkitAudioContext'].forEach(function (k) {
    var A = W[k]; if (!A || typeof Proxy !== 'function') return;
    try { W[k] = new Proxy(A, { construct: function (T, a, nt) { var c = Reflect.construct(T, a, nt); contexts.push(c); return c; } }); } catch (e) { /* leave it */ }
  });
  var stoppedMedia = [];
  function freeze() {
    if (F.frozen) return; F.frozen = true; F.at = pnow(); Q.frozen = true;
    contexts.forEach(function (c) { try { if (c.state === 'running') { c.suspend(); c.__p13 = 1; } } catch (e) { /* closed */ } });
    stoppedMedia = Array.prototype.filter.call(D.querySelectorAll('video,audio'), function (v) { return !v.paused; });
    stoppedMedia.forEach(function (v) { try { v.pause(); } catch (e) { /* gone */ } });
  }
  function thaw() {
    if (!F.frozen) return; F.off += pnow() - F.at; F.frozen = false; Q.frozen = false;
    heldF.splice(0).forEach(function (f) { live[f[0]] = raf0.call(W, function (t) { delete live[f[0]]; if (F.frozen) { heldF.push(f); return; } f[1](t - F.off); }); });
    var ts = heldT; heldT = {}; Object.keys(ts).forEach(function (k) { later(ts[k], 0); });
    contexts.forEach(function (c) { if (c.__p13) { c.__p13 = 0; try { c.resume(); } catch (e) { /* closed */ } } });
    stoppedMedia.splice(0).forEach(function (v) { try { var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (e) { /* needs a gesture */ } });
  }

  // ------------------------------------------------------------------ where we are
  var g = function (f, d) { try { return f(); } catch (e) { return d; } };
  // a race page: racekit's own globals (classic scripts share them by name)
  function racePage() { return g(function () { return typeof raceStep === 'function' && typeof RT === 'object' && typeof pause === 'function'; }, false); }
  function S13() { return W.Sign13 && W.Sign13.mission ? W.Sign13 : null; }
  // on a race page, what the story is doing: 'race' (or a page on its own), 'drive', or 'foot' (a walk or a scene on the race page: the kerb, the
  // plaza, the garage); only a race keeps Restart and Esc-to-title, the rest resume on Esc as on foot
  function raceKind() { var S = S13(), s = S && g(function () { return S.mission.here && S.mission.step(); }, null); if (!s || s.mode === 'race') return 'race'; return s.mode === 'drive' || s.mode === 'cruise' ? 'drive' : 'foot'; }
  function sceneBusy() {
    var S = S13(); if (!S) return false;
    return g(function () { return S.cutscene.active || S.dialogue.active || S.phone.isOpen || S.busy || S.transitioning; }, false);
  }
  function canPause() {
    if (Q.on) return false;
    var P = W.S13PRE; if (P && P.on && !P.woken) return false;                       // opened ahead, unseen
    if (D.getElementById('s13-held')) return false;                                  // a join's held picture is up
    if ('ready' in W && W.ready !== true) return false;
    if (D.hidden) return false;
    return !sceneBusy();
  }

  // ------------------------------------------------------------------ keys and the mouse
  var progExit = -1e9, lockEl = null, lockOpen = -1e9;
  try {
    var ex = Document.prototype.exitPointerLock;
    if (ex) Document.prototype.exitPointerLock = function () { progExit = pnow(); return ex.apply(this, arguments); };
  } catch (e) { /* leave it */ }
  D.addEventListener('pointerlockchange', function () {
    if (D.pointerLockElement) { lockEl = D.pointerLockElement; return; }
    if (pnow() - progExit < 400 || Q.on) return;                                     // the page let go itself (a talk, the phone, a door)
    if (racePage()) { g(function () { if (phase === 'play' && !paused && !r.end) pause(true); }); return; }
    if (!canPause()) return;
    lockOpen = pnow(); open('lock');
  });
  W.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (Q.on) { menuKey(e); return; }
    if (e.code !== 'Escape' || e.repeat || racePage()) return;
    if (!canPause()) return;                                                         // a scene or a talk: Sign13 skips it, as before
    if (pnow() - lockOpen < 400) return;
    var stopped = false, a = e.stopPropagation, b = e.stopImmediatePropagation;
    e.stopPropagation = function () { stopped = true; return a.apply(e, arguments); };
    e.stopImmediatePropagation = function () { stopped = true; return b.apply(e, arguments); };
    later(function () { if (!stopped && canPause()) open('esc'); }, 0);              // after every other listener has had the key
  }, true);

  // ------------------------------------------------------------------ settings that already exist elsewhere
  var VOLKEY = 'xiii.volume';
  function vol() { var o = null; try { o = JSON.parse(W.localStorage.getItem(VOLKEY) || 'null'); } catch (e) { o = null; } return Object.assign({ master: 0.9, music: 0.8, muted: false }, o || {}); }
  function setVol(o) {
    var v = Object.assign(vol(), o); try { W.localStorage.setItem(VOLKEY, JSON.stringify(v)); } catch (e) { /* blocked */ }
    var S = W.Sound13; if (S) { try { S.volume({ master: v.master, music: v.music }); S.mute(!!v.muted); } catch (e) { /* not yet */ } }
    return v;
  }
  (function apply(n) { if (W.Sound13) { var v = vol(); try { W.Sound13.volume({ master: v.master, music: v.music }); if (v.muted) W.Sound13.mute(true); } catch (e) { /* later */ } return; } if (n < 120) later(function () { apply(n + 1); }, 500); })(0);
  function gears(m) {
    var G = g(function () { return typeof GEARBOX !== 'undefined' ? GEARBOX : null; }, null);
    if (m === undefined) { if (G) return !!G.manual; try { return W.localStorage.getItem('xiii.gearbox') === 'manual'; } catch (e) { return false; } }
    if (G && G.set) G.set(m); else try { W.localStorage.setItem('xiii.gearbox', m ? 'manual' : 'auto'); } catch (e) { /* blocked */ }
    return m;
  }
  // the key hint: "Esc frees it" becomes "Esc pause" wherever a page still says it
  function hint() { Array.prototype.forEach.call(D.querySelectorAll('#keys'), function (el) { if (/esc frees it/i.test(el.textContent)) el.textContent = el.textContent.replace(/esc frees it/i, function (s) { return s === s.toUpperCase() ? 'ESC PAUSE' : 'Esc pause'; }); }); }
  (function tick(n) { g(hint); if (n < 240) later(function () { tick(n + 1); }, 1000); })(0);

  // ------------------------------------------------------------------ the story's steps
  var ORDER = ['friday', 'saturday', 'sunday'], DAYN = ['Friday', 'Saturday', 'Sunday', 'Monday'];
  function list() {
    var S = S13(), Dd = W.Sign13Data; if (!S || !Dd || !Dd.missions || !S.mission.when) return [];
    var st = S.state, cur = st.mission, names = ORDER.filter(function (m) { return Dd.missions[m]; }).concat(Object.keys(Dd.missions).filter(function (m) { return ORDER.indexOf(m) < 0; }));
    var ci = names.indexOf(cur), R = (st.flags && st.flags.reach) || {}, out = [];
    names.forEach(function (m, mi) {
      var a = Dd.missions[m] || [], far = a.findIndex(function (s) { return s.id === R[m]; });
      if (ci >= 0 && mi < ci) far = a.length - 1;
      if (m === cur) { var i = a.findIndex(function (s) { return s.id === st.step; }); if (st.finished) i = a.length - 1; far = Math.max(far, i); }
      a.forEach(function (s, i) {
        if (s.off || i > far || s.todo && !s.scene) return;
        var t = S.mission.when(m, s.id), day = Math.max(0, Math.min(3, Math.floor((t - 300) / 1440)));
        out.push({ m: m, id: s.id, title: s.title || '', place: s.place || s.id, t: t, time: S.time.label(t), day: DAYN[day], now: m === cur && s.id === st.step && !st.finished });
      });
    });
    return out;
  }
  Q._list = list;
  function here() {
    var S = S13(), o = { place: '', when: '', obj: '' };
    if (S) g(function () {
      var s = S.mission.step(), L = S.world && S.world.location(S.state.loc);
      o.place = (s && s.place) || (L && L.name) || '';
      o.when = S.time.dateLabel() + '  \u00b7  ' + S.time.label();
      o.obj = S.mission.objective() || '';
    });
    if (!o.obj) o.obj = g(function () { var b = D.querySelector('.s13-obj b'); return b ? b.textContent : ''; }, '');
    if (!o.place) o.place = (D.title || '').replace(/^The 13th Sign\s*[\u00b7:-]?\s*/i, '');
    return o;
  }
  function titleUrl() {
    var p = (location.pathname || '').replace(/\\/g, '/');
    return (/\/PLAY\.html$/i.test(p) ? '' : /\/(routes\/[^/]+|observatory\/road)\/[^/]*$/.test(p) ? '../../' : '../') + 'PLAY.html';
  }

  // ------------------------------------------------------------------ the menu
  var CSS = '#p13{position:fixed;inset:0;z-index:2147482000;display:none;--u:min(1vw,1.7778vh);font-family:Georgia,"Times New Roman",serif;color:#eadfc4;font-style:normal;' +
    'background:radial-gradient(ellipse at 50% 45%,rgba(3,6,16,.5),rgba(2,3,9,.82));-webkit-user-select:none;user-select:none;cursor:default}' +
    '#p13.on{display:flex;align-items:center;justify-content:center;animation:p13in .16s ease}@keyframes p13in{from{opacity:0}to{opacity:1}}' +
    '#p13 .pn{position:relative;width:calc(var(--u)*50);max-height:calc(100vh - var(--u)*6);display:flex;flex-direction:column;padding:calc(var(--u)*2.6) calc(var(--u)*3.4) calc(var(--u)*2.2);' +
    'background:linear-gradient(180deg,rgba(6,9,22,.9),rgba(4,6,14,.94));border:1px solid rgba(201,162,74,.55);box-shadow:0 0 0 calc(var(--u)*.3) rgba(4,6,14,.6),0 calc(var(--u)*1.4) calc(var(--u)*4) rgba(0,0,0,.7)}' +
    '#p13 .pn:before{content:"";position:absolute;left:0;right:0;top:0;height:calc(var(--u)*.35);background:linear-gradient(90deg,#7a5f24,#f3d98a 30%,#c9a24a 70%,#7a5f24)}' +
    '#p13 h1{margin:0;text-align:center;font-weight:normal;font-size:calc(var(--u)*3.3);letter-spacing:.32em;text-indent:.32em;color:#c9a24a;text-transform:uppercase}' +
    '#p13 .r{height:1px;margin:calc(var(--u)*1.1) 0;background:linear-gradient(90deg,transparent,#c9a24a 30%,#c9a24a 70%,transparent);flex:none}' +
    '#p13 .hd{text-align:center;flex:none}#p13 .hd small{display:block;font-size:calc(var(--u)*.95);letter-spacing:.38em;text-indent:.38em;text-transform:uppercase;color:#d9b45c}' +
    '#p13 .hd .w{font-size:calc(var(--u)*1.05);letter-spacing:.24em;text-transform:uppercase;color:#cfc6ad;margin-top:calc(var(--u)*.4)}' +
    '#p13 .hd .o{margin-top:calc(var(--u)*1.1)}#p13 .hd .o b{display:block;font-weight:normal;font-size:calc(var(--u)*1.25);letter-spacing:.14em;text-transform:uppercase;line-height:1.35;margin-top:calc(var(--u)*.35);color:#eadfc4}' +
    '#p13 .it{overflow:auto;flex:1 1 auto;min-height:0;scrollbar-width:thin;scrollbar-color:#5a4a22 transparent}' +
    '#p13 .i{display:flex;align-items:center;gap:calc(var(--u)*1);padding:calc(var(--u)*.62) calc(var(--u)*1.2);font-size:calc(var(--u)*1.5);letter-spacing:.24em;text-transform:uppercase;color:#cfc6ad;cursor:pointer}' +
    '#p13 .i:before{content:"";width:calc(var(--u)*.6);height:calc(var(--u)*.6);flex:none;transform:rotate(45deg);background:transparent}' +
    '#p13 .i.s{color:#f3d98a;background:linear-gradient(90deg,rgba(201,162,74,.16),rgba(201,162,74,0))}#p13 .i.s:before{background:#c9a24a}' +
    '#p13 .i em{margin-left:auto;font-style:normal;font:calc(var(--u)*1)/1 Arial,Helvetica,sans-serif;letter-spacing:.12em;color:#8d8c80}' +
    '#p13 .i.x{opacity:.38;cursor:default}' +
    '#p13 .i.m{font-size:calc(var(--u)*1.12);letter-spacing:.12em;text-transform:none;padding:calc(var(--u)*.45) calc(var(--u)*1.2)}#p13 .i.m b{font-weight:normal;color:#e6c46e;text-transform:uppercase;letter-spacing:.16em}' +
    '#p13 .i.m i{font-style:normal;flex:none;width:calc(var(--u)*7.4);font:calc(var(--u)*1)/1 Arial,Helvetica,sans-serif;letter-spacing:.06em;color:#a9a899}' +
    '#p13 .i.m.n{color:#f3d98a}#p13 .i.m.n em{color:#c9a24a}' +
    '#p13 .dy{padding:calc(var(--u)*1) calc(var(--u)*1.2) calc(var(--u)*.3);font-size:calc(var(--u)*.95);letter-spacing:.38em;text-transform:uppercase;color:#d9b45c;border-bottom:1px solid rgba(201,162,74,.3)}' +
    '#p13 .kv{display:flex;justify-content:space-between;gap:calc(var(--u)*2);padding:calc(var(--u)*.38) calc(var(--u)*1.2);font:calc(var(--u)*1.1)/1.35 Arial,Helvetica,sans-serif;color:#cfc6ad}' +
    '#p13 .kv b{font-weight:bold;color:#f3d98a;letter-spacing:.06em;white-space:nowrap}' +
    '#p13 .bar{margin-left:auto;display:flex;gap:2px}#p13 .bar u{width:calc(var(--u)*1.1);height:calc(var(--u)*1);background:rgba(201,162,74,.18)}#p13 .bar u.f{background:#c9a24a}' +
    '#p13 .q{font-size:calc(var(--u)*1.3);letter-spacing:.08em;text-align:center;line-height:1.45;padding:calc(var(--u)*.6) calc(var(--u)*1) calc(var(--u)*1.2)}' +
    '#p13 .k{margin-top:calc(var(--u)*1.2);text-align:center;font:calc(var(--u)*.95)/1.5 Arial,Helvetica,sans-serif;color:#8d8c80;letter-spacing:.08em;flex:none}';
  var el = null, rows = [];
  function mount() {
    if (el) return el;
    var st = D.createElement('style'); st.id = 'p13-css'; st.textContent = CSS; (D.head || D.documentElement).appendChild(st);
    el = D.createElement('div'); el.id = 'p13'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Paused');
    (D.body || D.documentElement).appendChild(el);
    ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'dblclick', 'wheel', 'contextmenu', 'touchstart', 'touchend'].forEach(function (k) {
      el.addEventListener(k, function (e) { e.stopPropagation(); if (k === 'contextmenu') e.preventDefault(); });
    });
    el.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('[data-i]');
      if (t) { var i = +t.getAttribute('data-i'); if (rows[i] && !rows[i].off) { Q.sel = i; act(rows[i], e); } return; }
      if (!e.target.closest || !e.target.closest('.pn')) resume(true);              // a click beside the panel resumes
    });
    el.addEventListener('mousemove', function (e) { var t = e.target.closest && e.target.closest('[data-i]'); if (t) { var i = +t.getAttribute('data-i'); if (i !== Q.sel && rows[i] && !rows[i].off) { Q.sel = i; mark(); } } });
    el.addEventListener('wheel', function (e) { var b = el.querySelector('.it'); if (b) b.scrollTop += e.deltaY; }, { passive: true });
    return el;
  }
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function bar(v) { var h = ''; for (var i = 1; i <= 10; i++) h += '<u class="' + (v * 10 >= i - .01 ? 'f' : '') + '"></u>'; return '<span class="bar">' + h + '</span>'; }
  function items() {
    var S = S13(), race = Q.mode === 'race', kind = race ? raceKind() : 'foot', R = W.Races13, a = [];
    if (Q.panel === 'main') {
      a.push({ k: 'resume', label: 'Resume', em: kind === 'race' ? 'P' : 'Esc' });
      if (kind === 'race') a.push({ k: 'restart', label: 'Restart race', em: 'R' });
      if (!race && S && g(function () { return S.phone.enabled && !!D.querySelector('.s13'); }, false)) a.push({ k: 'phone', label: 'Phone', em: 'Tab' });
      if (S && S.mission.jump && list().length) a.push({ k: 'missions', label: 'Missions' });
      if (R && S && g(function () { return R.unlocked().length > 0; }, false)) a.push({ k: 'races', label: 'Races' });
      a.push({ k: 'controls', label: 'Controls' }, { k: 'settings', label: 'Settings' }, { k: 'quit', label: S && S.quit ? 'Save & Quit to Title' : 'Quit to Title' });
    } else if (Q.panel === 'settings') {
      if (race) {
        a.push({ k: 'raceaudio', label: 'Audio', em: g(function () { return muted; }, false) ? 'OFF  \u00b7  M' : 'ON  \u00b7  M' });
        a.push({ k: 'gears', label: 'Gearbox', em: (gears() ? 'MANUAL' : 'AUTOMATIC') + '  \u00b7  G' });
      } else {
        var v = vol(), snd = !!W.Sound13;
        if (snd) {
          a.push({ k: 'master', label: 'Volume', html: bar(v.master), adj: 1 });
          a.push({ k: 'music', label: 'Music', html: bar(v.music), adj: 1 });
          a.push({ k: 'mute', label: 'Sound', em: v.muted ? 'OFF' : 'ON' });
        }
        a.push({ k: 'gears', label: 'Gearbox', em: gears() ? 'MANUAL' : 'AUTOMATIC' });
      }
      a.push({ k: 'back', label: 'Back' });
    } else if (Q.panel === 'controls') {
      a.push({ k: 'back', label: 'Back' });
    } else if (Q.panel === 'missions') {
      var day = '';
      list().forEach(function (s) {
        if (s.day !== day) { day = s.day; a.push({ day: day }); }
        a.push({ k: 'jump', s: s, m: 1 });
      });
      a.push({ k: 'back', label: 'Back' });
    } else if (Q.panel === 'races') {
      g(function () {
        R.unlocked().forEach(function (r) {
          if (r.rival) a.push({ k: 'race', id: r.id, play: 'rematch', label: r.title, em: 'Rematch \u00b7 vs ' + r.rival });
          a.push({ k: 'race', id: r.id, play: 'trial', label: r.title, em: 'Time trial' });
        });
      });
      a.push({ k: 'back', label: 'Back' });
    } else if (Q.panel === 'confirm') {
      a.push({ k: 'go', label: Q.confirm.yes }, { k: 'back', label: 'Back' });
    }
    return a;
  }
  var CONTROLS = {
    foot: [['W A S D', 'Move'], ['Shift', 'Run / walk'], ['Mouse', 'Look (click to capture it)'], ['E', 'Use, talk, get in'], ['C', 'Crouch, when sneaking'], ['G', 'Throw a coin, when sneaking'],
      ['Tab', 'Phone'], ['Enter', 'Hurry a line'], ['Esc  or  X', 'Skip a scene or a conversation'], ['Esc', 'Pause']],
    race: [['W A S D  /  Arrows', 'Drive'], ['Shift', 'Boost'], ['N', 'Nitrous, when he has some'], ['Space', 'Slide / rear brake'], ['G', 'Gearbox: automatic or manual'], ['Q  E', 'Gears down / up (manual)'],
      ['C', 'Camera'], ['R', 'Back on the road (racing) / restart (paused)'], ['M', 'Audio on / off'], ['P  or  Esc', 'Pause'], ['Esc  (paused)', 'Title screen'], ['Esc  or  X', 'Skip a scene']]
  };
  function render() {
    mount(); rows = items();
    if (Q.sel >= rows.length || !rows[Q.sel] || rows[Q.sel].day) Q.sel = rows.findIndex(function (r) { return !r.day && !r.off; });
    var h = here(), race = Q.mode === 'race', kind = race ? raceKind() : 'foot', html = '<div class="pn">';
    html += '<h1>' + (Q.panel === 'missions' ? 'Missions' : Q.panel === 'races' ? 'Races' : Q.panel === 'controls' ? 'Controls' : Q.panel === 'settings' ? 'Settings' : 'Paused') + '</h1><div class="r"></div>';
    if (Q.panel === 'main' || Q.panel === 'confirm') {
      html += '<div class="hd">' + (h.place ? '<small>' + esc(h.place) + '</small>' : '') + (h.when ? '<div class="w">' + esc(h.when) + '</div>' : '') +
        (h.obj ? '<div class="o"><small>Objective</small><b>' + esc(h.obj) + '</b></div>' : '') + '</div><div class="r"></div>';
    }
    if (Q.panel === 'confirm') html += '<div class="q">' + esc(Q.confirm.text) + '</div>';
    if (Q.panel === 'missions') html += '<div class="q" style="font-size:calc(var(--u)*1);padding-top:0">Play any part again. Your save keeps everything you have reached.</div>';
    if (Q.panel === 'races' && W.Money13) html += '<div class="q" style="font-size:calc(var(--u)*1);padding-top:0">Wallet  ' + esc(g(function () { return W.Money13.fmt(W.Money13.balance()); }, '')) + '</div>';
    html += '<div class="it">';
    if (Q.panel === 'controls') (kind === 'foot' ? CONTROLS.foot : CONTROLS.race).forEach(function (c) { html += '<div class="kv"><b>' + esc(c[0]) + '</b><span>' + esc(c[1]) + '</span></div>'; });
    rows.forEach(function (r, i) {
      if (r.day) { html += '<div class="dy">' + esc(r.day) + '</div>'; return; }
      if (r.m) { var s = r.s; html += '<div class="i m' + (s.now ? ' n' : '') + '" data-i="' + i + '"><i>' + esc(s.time) + '</i><span>' + (s.title ? '<b>' + esc(s.title) + '</b>  \u00b7  ' : '') + esc(s.place) + '</span>' + (s.now ? '<em>NOW</em>' : '') + '</div>'; return; }
      html += '<div class="i' + (r.off ? ' x' : '') + '" data-i="' + i + '"><span>' + esc(r.label) + '</span>' + (r.html || '') + (r.em ? '<em>' + esc(r.em) + '</em>' : '') + '</div>';
    });
    html += '</div><div class="k">' + (race && Q.panel === 'main' && kind === 'race' ? 'P  resume    \u00b7    R  restart    \u00b7    Esc  title screen    \u00b7    \u2191 \u2193  Enter  choose' :
      Q.panel === 'settings' ? '\u2190 \u2192  change    \u00b7    \u2191 \u2193  choose    \u00b7    Esc  back' : 'Esc  ' + (Q.panel === 'main' ? 'resume' : 'back') + '    \u00b7    \u2191 \u2193  choose    \u00b7    Enter  select') + '</div></div>';
    el.innerHTML = html; mark(true);
  }
  function mark(scroll) {
    if (!el) return;
    Array.prototype.forEach.call(el.querySelectorAll('[data-i]'), function (n) { var on = +n.getAttribute('data-i') === Q.sel; n.classList.toggle('s', on); if (on && scroll && n.scrollIntoView) n.scrollIntoView({ block: 'nearest' }); });
  }
  function go(panel) { Q.panel = panel; Q.sel = 0; render(); if (panel === 'missions') { var n = rows.findIndex(function (r) { return r.m && r.s.now; }); if (n >= 0) { Q.sel = n; mark(true); } } }
  function act(r, e) {
    var S = S13(), race = Q.mode === 'race';
    switch (r.k) {
      case 'resume': resume(!!e && e.type === 'click'); break;
      case 'restart': g(function () { command('KeyR'); }); break;
      case 'phone': resume(false); later(function () { g(function () { S.input.inject('phone'); }); }, 0); break;
      case 'missions': case 'races': case 'controls': case 'settings': go(r.k); break;
      case 'back': go(Q.panel === 'confirm' ? Q.confirm.from : 'main'); break;
      case 'quit': Q.confirm = { text: 'Save and go back to the title screen?', yes: S && S.quit ? 'Save & Quit' : 'Quit', from: 'main', fn: quit }; go('confirm'); break;
      case 'jump': {
        var s = r.s; Q.confirm = { text: 'Go to ' + s.day + ', ' + s.time + ': ' + (s.title ? s.title + ', ' : '') + s.place + '? This scene ends here.', yes: 'Go', from: 'missions',
          fn: function () { close(); S.mission.jump(s.m, s.id); } };
        go('confirm'); break;
      }
      case 'race': { var id = r.id, play = r.play; close(); g(function () { W.Races13.launch(id, play); }); break; }
      case 'go': { var f = Q.confirm.fn; f(); break; }
      case 'gears': if (race) g(function () { command('KeyG'); }); else gears(!gears()); render(); break;
      case 'raceaudio': g(function () { command('KeyM'); }); render(); break;
      case 'mute': setVol({ muted: !vol().muted }); render(); break;
      case 'master': case 'music': adjust(r, vol()[r.k] >= .99 ? -10 : 1); break;   // a click steps it up, from full back to nothing
    }
  }
  function adjust(r, dir) { if (!r || !r.adj) return; var o = {}; o[r.k] = Math.round(Math.min(1, Math.max(0, vol()[r.k] + dir * .1)) * 10) / 10; setVol(o); render(); }
  function quit() {
    var S = S13(); close();
    if (S && S.quit) { S.quit(); return; }
    location.href = titleUrl();
  }
  function menuKey(e) {
    var k = e.code, race = Q.mode === 'race', kind = race ? raceKind() : 'foot';
    if (e.type !== 'keydown') return;
    var mine = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyS', 'KeyA', 'KeyD', 'Enter', 'NumpadEnter', 'Space', 'KeyE', 'Tab', 'Backspace', 'KeyQ'];
    if (race) {                                                                     // the race keeps its own P, R, G, M and Esc (start screen)
      if (k === 'Escape' && Q.panel === 'main' && kind !== 'race') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) resume(false); return; }   // a walk or a drive on a race page: Esc resumes, as on foot
      if (k === 'Escape' && Q.panel !== 'main') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) go(Q.panel === 'confirm' ? Q.confirm.from : 'main'); return; }
      if (mine.indexOf(k) < 0) { if (k === 'KeyG' || k === 'KeyM') later(function () { if (Q.on) render(); }, 0); return; }
    }
    e.preventDefault(); e.stopImmediatePropagation();                               // paused on foot: the page hears nothing (key-ups still go through)
    if (e.repeat && !/Arrow|KeyW|KeyS|KeyA|KeyD/.test(k)) return;
    var step = function (d) { var n = Q.sel; for (var i = 0; i < rows.length; i++) { n = (n + d + rows.length) % rows.length; if (!rows[n].day && !rows[n].off) break; } Q.sel = n; mark(true); };
    if (k === 'Escape' || k === 'Backspace' || k === 'KeyQ') { if (Q.panel === 'main') { if (k === 'Escape') resume(false); } else go(Q.panel === 'confirm' ? Q.confirm.from : 'main'); return; }
    if (k === 'ArrowUp' || k === 'KeyW') return step(-1);
    if (k === 'ArrowDown' || k === 'KeyS') return step(1);
    if (k === 'ArrowLeft' || k === 'KeyA') return adjust(rows[Q.sel], -1);
    if (k === 'ArrowRight' || k === 'KeyD') return adjust(rows[Q.sel], 1);
    if (k === 'Tab') { var ph = rows.find(function (r) { return r.k === 'phone'; }); if (ph) act(ph); return; }
    if (k === 'Enter' || k === 'NumpadEnter' || k === 'Space' || k === 'KeyE') { var r = rows[Q.sel]; if (r && !r.day && !r.off) { act(r); } }
  }

  // ------------------------------------------------------------------ open and close
  function open(why) {
    if (Q.on) return false;
    Q.mode = racePage() ? 'race' : 'foot'; Q.why = why || 'api';
    Q.on = true; Q.opened = pnow(); Q.panel = 'main'; Q.sel = 0;
    if (Q.mode === 'foot') freeze();
    render(); el.classList.add('on');
    try { W.dispatchEvent(new CustomEvent('pause13', { detail: { on: true, why: Q.why } })); } catch (e) { /* old browser */ }
    return true;
  }
  function close() {
    if (!Q.on) return false;
    Q.on = false; if (el) el.classList.remove('on');
    thaw();
    try { W.dispatchEvent(new CustomEvent('pause13', { detail: { on: false } })); } catch (e) { /* old browser */ }
    return true;
  }
  function resume(click) {
    if (Q.mode === 'race') { g(function () { if (paused) pause(false); }); close(); return; }
    close();
    if (click && lockEl && lockEl.isConnected && lockEl.requestPointerLock) { try { var p = lockEl.requestPointerLock(); if (p && p.catch) p.catch(function () {}); } catch (e) { /* not now */ } }
  }
  Q.open = function () { return canPause() || racePage() ? open('api') : false; };
  Q.close = function () { if (Q.mode === 'race') { resume(false); return true; } return close(); };
  /** racekit/main.js: the race has paused (true) or gone on (false). */
  Q.race = function (on) { if (on) { if (!Q.on) open('race'); } else if (Q.on && Q.mode === 'race') close(); };
  Object.defineProperty(Q, 'shown', { get: function () { return Q.on; } });
  W.addEventListener('pageshow', function (e) { if (e.persisted && Q.on) close(); });
})();
