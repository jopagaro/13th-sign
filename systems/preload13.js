/* The 13th Sign · preload13: a page opened ahead of time, under the scene being played, so the next place is ready when the player gets there.
 * The builders put this file at the very top of every packed page, with ../systems/held.js, before the megabytes of data.
 *
 * The page being played asks for it (Sign13.join.ahead, ../systems/sign13.js) once its last step on that page has begun; the Mac app
 * (../mac-demo/main.swift) opens the next page in a second view under the first, with &pre=1 in its address. Here that page:
 *   - loads, builds its world and draws its first frames as usual (the shaders compile, the textures go up), unseen;
 *   - writes nothing to the save meanwhile (the scene being played owns it): its writes go to a shadow copy that is thrown away;
 *   - then stops its own time ("parks"): frame callbacks, timers, performance.now(), its sounds and videos stand still, so its story waits
 *     exactly where it was and the view costs no frames while the player plays on;
 *   - when the player reaches the join, the app wakes it: S13PRE.wake(url). Sign13 merges the save as it now is (the race result, the
 *     last choice) into the page's own (Sign13.join.woke), time runs on from where it stood, and the page's first picture is already drawn,
 *     so the app swaps the two views at once.
 * A page that is never woken is simply closed. Without &pre=1 nothing here runs. */
(function () {
  'use strict';
  var mark = /([#&])pre=1(?=&|$)/, again = false;
  // the same page reloading itself while still unwoken (within 2 minutes) stays opened ahead
  try { var was = (sessionStorage.getItem('s13.pre') || '').split('|'); again = was[0] === location.pathname && Date.now() - (+was[1] || 0) < 120000; } catch (e) { again = false; }
  if (!mark.test(location.hash) && !again) return;
  try { sessionStorage.setItem('s13.pre', location.pathname + '|' + Date.now()); } catch (e) { /* blocked */ }
  try { history.replaceState(history.state, '', location.hash.replace(/([#&])pre=1(&|$)/, function (x, a, b) { return b ? a : ''; }) || '#'); } catch (e) { /* keep it */ }

  var W = window, perf = W.performance, pnow = perf.now.bind(perf);
  var P = W.S13PRE = { on: true, parked: false, woken: false, parkedAt: 0, off: 0, readyAt: 0, t0: pnow(), url: null, why: '' };
  var post = function (m) {
    try { if (W.webkit && W.webkit.messageHandlers && W.webkit.messageHandlers.join) { W.webkit.messageHandlers.join.postMessage(m); return; } } catch (e) { /* no app */ }
    try { if (W.parent && W.parent !== W) W.parent.postMessage({ s13: m }, '*'); } catch (e) { /* no frame host */ }
  };

  // ---- the page's own time: stands still while parked
  var now = function () { return (P.parked ? P.parkedAt : pnow()) - P.off; };
  try { perf.now = now; } catch (e) { /* read-only: frames still stand still */ }

  // ---- its frames before it parks: at most P.fps a second (the scene being played keeps the graphics chip; this page only needs a few
  // frames to build and show its first picture). P.fps 0: every frame, as a page that is not opened ahead
  P.fps = 8; try { var f_ = W.localStorage && W.localStorage.getItem('s13.prefps'); if (f_ != null && f_ !== '') P.fps = +f_; } catch (e) { /* default */ }
  P.marks = { start: Date.now() };
  var raf = W.requestAnimationFrame.bind(W), caf = W.cancelAnimationFrame.bind(W), frames = [], live = {}, fseq = 0, gate = [], gated = 0, lastT = -1e9;
  var slow = function () { return !P.woken && P.fps > 0; };
  function pump(t) {
    gated = 0;
    if (P.parked) { Array.prototype.push.apply(frames, gate.splice(0)); return; }
    if (slow() && pnow() - lastT < 1000 / P.fps - 4) { gated = raf(pump); return; }
    lastT = pnow(); if (!P.marks.frame) P.marks.frame = Date.now();
    gate.splice(0).forEach(function (f) { f[1](t - P.off); });
  }
  W.requestAnimationFrame = function (cb) {
    var id = ++fseq;
    if (P.parked) { frames.push([id, cb]); return id; }
    if (slow()) { gate.push([id, cb]); if (!gated) gated = raf(pump); return id; }
    live[id] = raf(function (t) { delete live[id]; if (P.parked) { frames.push([id, cb]); return; } cb(t - P.off); });
    return id;
  };
  W.cancelAnimationFrame = function (id) {
    if (live[id]) { caf(live[id]); delete live[id]; }
    for (var i = 0; i < frames.length; i++) if (frames[i][0] === id) { frames.splice(i, 1); break; }
    for (var j = 0; j < gate.length; j++) if (gate[j][0] === id) { gate.splice(j, 1); break; }
  };

  var sto = W.setTimeout.bind(W), cto = W.clearTimeout.bind(W), timers = {}, held = [], tseq = 0;
  function arm(t) { t.h = sto(function () { fire(t); }, Math.max(0, t.due - now())); }
  function fire(t) {
    if (!timers[t.id]) return;
    if (P.parked) { held.push(t); return; }
    if (now() < t.due - 1) { arm(t); return; }
    if (t.every) { t.due = Math.max(t.due + t.every, now() + 4); arm(t); } else delete timers[t.id];
    t.fn.apply(W, t.args);
  }
  function timer(fn, ms, args, every) {
    if (typeof fn !== 'function') { var code = String(fn); fn = function () { (0, eval)(code); }; }
    ms = Math.max(0, +ms || 0);
    var t = { id: ++tseq, fn: fn, args: args, due: now() + ms, every: every ? Math.max(4, ms) : 0, h: 0 };
    timers[t.id] = t; arm(t); return t.id;
  }
  W.setTimeout = function (fn, ms) { return timer(fn, ms, Array.prototype.slice.call(arguments, 2), false); };
  W.setInterval = function (fn, ms) { return timer(fn, ms, Array.prototype.slice.call(arguments, 2), true); };
  W.clearTimeout = W.clearInterval = function (id) { var t = timers[id]; if (t) { cto(t.h); delete timers[id]; } };

  // ---- sounds and videos
  var contexts = [];
  ['AudioContext', 'webkitAudioContext'].forEach(function (k) {
    var A = W[k]; if (!A || typeof Proxy !== 'function') return;
    try { W[k] = new Proxy(A, { construct: function (T, a, nt) { var c = Reflect.construct(T, a, nt); contexts.push(c); return c; } }); } catch (e) { /* leave it */ }
  });
  var stopped = [];

  // ---- the save belongs to the scene being played until this page is woken
  var LS = null, shadow = {}; try { LS = W.localStorage; } catch (e) { LS = null; }
  if (LS && W.Storage) {
    var sp = W.Storage.prototype, gi = sp.getItem, si = sp.setItem, ri = sp.removeItem;
    sp.setItem = function (k, v) { if (this === LS && !P.woken) { shadow[k] = String(v); return; } return si.call(this, k, v); };
    sp.getItem = function (k) { if (this === LS && !P.woken && Object.prototype.hasOwnProperty.call(shadow, k)) return shadow[k]; return gi.call(this, k); };
    sp.removeItem = function (k) { if (this === LS && !P.woken) { shadow[k] = null; return; } return ri.call(this, k); };
  }

  /** Stop the page's time (Sign13.join calls this when the page would let its first picture go; a watchdog below otherwise). */
  P.park = function (why) {
    if (P.parked || P.woken) return;
    P.parked = true; P.parkedAt = pnow(); P.why = why || ''; P.marks.parked = Date.now();
    contexts.forEach(function (c) { try { if (c.state === 'running') { c.suspend(); c.__s13 = 1; } } catch (e) { /* closed */ } });
    stopped = Array.prototype.filter.call(document.querySelectorAll('video,audio'), function (v) { return !v.paused; });
    stopped.forEach(function (v) { try { v.pause(); } catch (e) { /* gone */ } });
    post({ parked: 1, ms: Math.round(pnow() - P.t0) });
  };
  /** The player is at the join: the save as it is now comes in, and time runs on from where it stood. */
  P.wake = function (url) {
    if (P.woken) return; P.woken = true; P.url = url || null; shadow = {}; P.marks.woken = Date.now();
    try { sessionStorage.removeItem('s13.pre'); } catch (e) { /* blocked */ }
    var was = P.parked;
    try { W.dispatchEvent(new CustomEvent('s13:wake', { detail: { url: url || null, parked: was } })); } catch (e) { /* old browser */ }
    if (was) {
      P.off += pnow() - P.parkedAt; P.parked = false;
      frames.splice(0).forEach(function (f) { live[f[0]] = raf(function (t) { delete live[f[0]]; f[1](t - P.off); }); });
      held.splice(0).forEach(function (t) { if (timers[t.id]) arm(t); });
      contexts.forEach(function (c) { if (c.__s13) { c.__s13 = 0; try { c.resume(); } catch (e) { /* closed */ } } });
      stopped.splice(0).forEach(function (v) { try { v.play(); } catch (e) { /* needs a gesture */ } });
    }
    post({ woke: 1 });
    return was;
  };
  // the frame host (a browser shell) wakes it by message
  W.addEventListener('message', function (e) { var d = e.data && e.data.s13wake; if (d) P.wake(typeof d === 'string' ? d : null); });
  // a page whose join never lets go by itself still parks: 6 s after it says it is ready
  var dog = sto(function watch() {
    if (P.parked || P.woken) return;
    if (W.ready === true) { if (!P.readyAt) { P.readyAt = pnow(); P.marks.ready = Date.now(); } else if (pnow() - P.readyAt > 6000) { P.park('watchdog'); return; } }
    dog = sto(watch, 250);
  }, 250);
})();
