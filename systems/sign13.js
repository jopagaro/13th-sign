/* The 13th Sign · game-systems layer
 * Mission manager, scene transitions, dialogue, phone/SMS, save/load and shared input.
 * Plain ES2020, no dependencies, no modules. Exposes window.Sign13. CSS is injected by this file.
 * Data (missions, dialogue scripts, text threads) lives in window.Sign13Data and may be loaded
 * before or after this file. See README.md for the API and for how a scene integrates it.
 */
(function (root) {
  'use strict';

  const doc = root.document || null;
  const DATA = root.Sign13Data = root.Sign13Data || {};
  ['missions', 'dialogue', 'texts', 'speakers'].forEach(k => { DATA[k] = DATA[k] || {}; });

  // ---------------------------------------------------------------- world data (CAMPAIGN.md section 2)
  DATA.locations = DATA.locations || [
    { id: 'academy', name: 'Redwood Academy', kind: 'place' },
    { id: 'blackwood', name: 'Blackwood Pass', kind: 'road' },
    { id: 'tunnels', name: 'Mountain Tunnels', kind: 'road' },
    { id: 'bridge', name: 'Ascension Bridge', kind: 'road' },
    { id: 'altair', name: 'Altair Lounge', kind: 'place' },
    { id: 'siberia', name: 'Siberia', kind: 'place' },
    { id: 'beaumont', name: 'Beaumont Townhouse', kind: 'place' },
    { id: 'coast', name: 'Pacific Coast', kind: 'road' },
    { id: 'industrial', name: 'Industrial District', kind: 'road' },
    { id: 'beach', name: 'Beach House', kind: 'place' },
    { id: 'vineyard', name: 'Sterling Vineyard', kind: 'place' },
    { id: 'garage', name: 'Underground Garage', kind: 'place' },
    { id: 'observatory', name: 'Observatory', kind: 'place' }
  ];
  DATA.roads = DATA.roads || [
    ['academy', 'blackwood'], ['blackwood', 'tunnels'], ['tunnels', 'bridge'], ['bridge', 'altair'],
    ['altair', 'siberia'], ['altair', 'beaumont'], ['altair', 'coast'], ['altair', 'industrial'],
    ['coast', 'beach'], ['coast', 'vineyard'], ['industrial', 'garage'], ['siberia', 'observatory']
  ];
  // A contact shows in the phone when it is `known`, when flag `contact.<id>` is set, or when it has a thread.
  DATA.contacts = DATA.contacts || [
    { id: 'vera', name: 'Vera', full: 'Vera Moretti', note: 'Ducati 996', rides: true },
    { id: 'charlie', name: 'Charlie', full: 'Charlie Whitmore', note: 'BMW M3', known: true },
    { id: 'julian', name: 'Julian', full: 'Julian Reyes', note: 'Porsche 928 GTS', known: true },
    { id: 'sebastian', name: 'Sebastian', full: 'Sebastian Walsh', note: 'Aston Martin DB7', known: true },
    { id: 'darius', name: 'Darius', full: 'Darius Bennett', note: 'Mercedes CL55 AMG', known: true },
    { id: 'theo', name: 'Theo', full: 'Theo Park', note: 'Honda CBR1000RR', rides: true, known: true },
    { id: 'aria', name: 'Aria', full: 'Aria Bellini', note: 'Ferrari F355' },
    { id: 'gemma', name: 'Gemma', full: 'Gemma Laurent', note: 'Yamaha YZF-R1', rides: true }
  ];
  const SPEAKER_DEFAULTS = {
    ELI: '#c9a24a', VERA: '#b8405e', CHARLIE: '#4f7fd6', JULIAN: '#2f9c86', SEBASTIAN: '#8f9a45',
    DARIUS: '#8a5fc2', THEO: '#d07a3a', ARIA: '#c8382e', GEMMA: '#3aa3c2'
  };

  // ---------------------------------------------------------------- core object, config, events
  const cfg = {
    saveKey: 'sign13.save',   // localStorage key
    sound: true,              // tiny synthesised UI sounds (only after a user gesture)
    typeSpeed: 42,            // dialogue characters per second
    fadeMs: 650,              // scene fade length
    skipTodo: true,           // steps marked todo:true are skipped with a "not built yet" card. false = play the
                              // ones that do name a scene (a todo step with no scene is always skipped)
    sceneUrl: null,           // optional fn(step) -> url, overrides step.scene (demo and tests use it)
    mount: null,              // element the UI is attached to; default #stage, else <body>
    timeRate: 0,              // in-game minutes per real minute while not busy (0 = clock only moves by script)
    cards: true,              // show the chapter card when a titled step begins
    knownLocations: ['academy'],
    hashAlways: false,        // also mirror the save into the URL hash when localStorage works
    depth: null               // folders between the game's root and this page; worked out from the mission data (0 for PLAY.html)
  };
  const S = { version: '1.0.0', config: cfg, data: DATA };
  const listeners = {};
  S.on = function (ev, fn) { (listeners[ev] = listeners[ev] || []).push(fn); return S; };
  S.off = function (ev, fn) { const a = listeners[ev]; if (a) { const i = a.indexOf(fn); if (i >= 0) a.splice(i, 1); } return S; };
  function emit(ev) {
    const a = listeners[ev]; if (!a) return;
    const args = Array.prototype.slice.call(arguments, 1);
    a.slice().forEach(fn => { try { fn.apply(S, args); } catch (err) { report(err); } });
  }
  function report(err) { if (root.console) root.console.error(err); }
  // r-drive: the race kit's gearbox (automatic or manual), one choice for every page, kept in step with G in a race: the phone menu's
  // Gears row reads and sets the kit's GEARBOX when the page has one, else the same stored key ('xiii.gearbox').
  function gears(m) {
    const G = typeof GEARBOX !== 'undefined' ? GEARBOX : null;
    if (m === undefined) { if (G) return G.manual; try { const ls = env.storage(); return !!ls && ls.getItem('xiii.gearbox') === 'manual'; } catch (err) { return false; } }
    if (G) G.set(m); else try { const ls = env.storage(); if (ls) ls.setItem('xiii.gearbox', m ? 'manual' : 'auto'); } catch (err) { /* blocked */ }
    return !!m;
  }

  // Everything that touches the browser goes through env, so node tests can replace it.
  const env = S._env = {
    storage() { return root.localStorage; },                       // may throw when blocked
    hash() { return root.location ? root.location.hash : ''; },
    setHash(h) {
      if (!root.location) return;
      try { root.history.replaceState(root.history.state, '', h || '#'); }
      catch (err) { try { root.location.replace(h || '#'); } catch (e2) { /* ignore */ } }
    },
    page() { return root.location ? root.location.pathname + root.location.search : ''; },
    go(url) { root.location.href = url; },
    reload() { root.location.reload(); },
    now() { return Date.now(); }
  };

  // ---------------------------------------------------------------- state and save/load
  const START_CLOCK = 15 * 60 + 15;                                 // Friday 3:15 PM, minutes since Friday 00:00
  function fresh() {
    return { v: 1, rev: 0, t: 0, mission: null, step: null, entered: null, done: [], skipped: [], finished: false,
      clock: START_CLOCK, loc: 'academy', flags: {}, tasks: {}, outfit: 'uniform', vehicle: 'porsche-911', sms: [] };
  }
  let st = fresh();
  Object.defineProperty(S, 'state', { get() { return st; } });

  function b64e(str) {
    // no escape()/unescape() here: a page may have a function of that name (the fire escapes of the city), and the carried save was lost there
    const bin = encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, (m, x) => String.fromCharCode(parseInt(x, 16)));
    const b = root.btoa ? root.btoa(bin) : Buffer.from(bin, 'binary').toString('base64');
    return b.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64d(str) {
    str = str.replace(/-/g, '+').replace(/_/g, '/'); while (str.length % 4) str += '=';
    const bin = root.atob ? root.atob(str) : Buffer.from(str, 'base64').toString('binary');
    return decodeURIComponent(bin.replace(/[^]/g, c => '%' + ('0' + c.charCodeAt(0).toString(16)).slice(-2)));
  }
  function valid(o) { return !!o && typeof o === 'object' && o.v === 1 && typeof o.flags === 'object'; }
  function parseBlob(json) { try { const o = typeof json === 'string' ? JSON.parse(json) : json; return valid(o) ? o : null; } catch (err) { return null; } }
  // Compact copy for the URL: full state, but only the most recent texts so the link stays short.
  function hashBlob() {
    const o = Object.assign({}, st); let keep = 24; let s;
    do { o.sms = st.sms.slice(-keep); s = b64e(JSON.stringify(o)); keep = keep >> 1; } while (s.length > 6000 && keep > 0);
    return s;
  }
  // #a=b&c=d ; `next` is always written last and read greedily (its value is a url that may hold ? = &).
  function readHash() {
    let h = env.hash() || ''; if (h[0] === '#') h = h.slice(1);
    const out = {}; const order = [];
    const m = /(^|&)next=/.exec(h);
    if (m) { out.next = safeDecode(h.slice(m.index + m[0].length)); h = h.slice(0, m.index); }
    h.split('&').forEach(p => { if (!p) return; const i = p.indexOf('='); const k = i < 0 ? p : p.slice(0, i); out[k] = i < 0 ? '' : safeDecode(p.slice(i + 1)); order.push(k); });
    out._order = order; return out;
  }
  function safeDecode(v) { try { return decodeURIComponent(v); } catch (err) { return v; } }
  function buildHash(h) {
    const parts = [];
    (h._order || []).forEach(k => { if (['m', 's', 'sv', 'next'].indexOf(k) < 0) parts.push(h[k] === '' ? k : k + '=' + encodeURIComponent(h[k])); });
    ['m', 's', 'sv'].forEach(k => { if (h[k]) parts.push(k + '=' + h[k]); });
    if (h.next) parts.push('next=' + h.next);
    return parts.length ? '#' + parts.join('&') : '';
  }
  let storageMode = 'none', alone = false;
  Object.defineProperty(S, 'storageMode', { get() { return storageMode; } });
  function lsRead() { if (alone) return null; try { const ls = env.storage(); return ls ? ls.getItem(cfg.saveKey) : null; } catch (err) { return null; } }
  function lsWrite(json) {
    if (alone) return false;
    try { const ls = env.storage(); if (!ls) return false; ls.setItem(cfg.saveKey, json); return ls.getItem(cfg.saveKey) === json; } catch (err) { return false; }
  }
  function syncHash(force) {
    const h = readHash(); const cur = M.step();
    if (st.mission && cur && M.here) { h.m = st.mission; h.s = cur.id; const n = nextSceneAfter(cur); if (n) h.next = relative(n, hereDepth()); else delete h.next; }
    else { delete h.m; delete h.s; }
    if (force || storageMode !== 'localStorage' || cfg.hashAlways) h.sv = hashBlob(); else delete h.sv;
    const nh = buildHash(h); if (nh !== (env.hash() || '')) env.setHash(nh);
  }

  /** Persist the game. Returns the JSON blob that was written. */
  S.save = function () {
    st.rev++; st.t = env.now();
    const json = JSON.stringify(st);
    storageMode = lsWrite(json) ? 'localStorage' : 'hash';
    syncHash();
    emit('save', json);
    return json;
  };
  /** Restore the game. With no argument reads localStorage and the URL hash and keeps the newer one.
   *  With a JSON string or object, imports that blob. Returns true if a save was loaded. */
  S.load = function (blob) {
    let best = null;
    if (blob !== undefined) best = parseBlob(blob);
    else {
      const a = parseBlob(lsRead()); const h = readHash(); let b = null;
      if (h.sv) { try { b = parseBlob(b64d(h.sv)); } catch (err) { b = null; } }
      // Newest wall-clock save wins (rev counters from two separate file:// stores cannot be compared); a tie keeps
      // localStorage, which holds the full text history.
      best = a; if (b && (!a || b.t > a.t || (b.t === a.t && b.rev > a.rev))) best = b;
    }
    if (!best) return false;
    st = Object.assign(fresh(), JSON.parse(JSON.stringify(best)));
    M._obj = null; emit('load'); ui.refresh();
    return true;
  };
  /** Wipe the save (storage and hash) and return to a fresh state. */
  S.reset = function () {
    st = fresh(); M.here = false; M._obj = null; timers.length = 0; running = {};
    if (!alone) try { const ls = env.storage(); if (ls) ls.removeItem(cfg.saveKey); } catch (err) { /* blocked */ }
    const h = readHash(); delete h.m; delete h.s; delete h.sv; delete h.next;
    const nh = buildHash(h); if (nh !== (env.hash() || '')) env.setHash(nh);
    emit('reset'); ui.refresh();
    return st;
  };
  /** Read or write a flag. Writing does not save by itself; call Sign13.save() or let the next step change do it. */
  S.flag = function (name, value) {
    if (arguments.length > 1) { if (value === null || value === false || value === undefined) delete st.flags[name]; else st.flags[name] = value; return value; }
    return st.flags[name];
  };
  /** True the first time it is called for `name`, false ever after (persisted). */
  S.once = function (name) { if (st.flags['once.' + name]) return false; st.flags['once.' + name] = 1; return true; };
  S.outfit = function (id) { if (id !== undefined) { st.outfit = id; emit('outfit', id); S.save(); } return st.outfit; };
  S.vehicle = function (id) { if (id !== undefined) { st.vehicle = id; emit('vehicle', id); S.save(); } return st.vehicle; };

  // ---------------------------------------------------------------- in-game clock
  const DAYS = [['FRI', 'FRIDAY', 13], ['SAT', 'SATURDAY', 14], ['SUN', 'SUNDAY', 15], ['MON', 'MONDAY', 16]];
  function parseHM(v) { if (typeof v === 'number') return v; const m = /^(\d{1,2}):(\d{2})$/.exec(v); return m ? (+m[1]) * 60 + (+m[2]) : NaN; }
  let clockFrac = 0;
  const T = S.time = {
    /** Minutes since Friday 00:00. */
    get() { return st.clock; },
    /** Absolute set: minutes since Friday 00:00, or 'HH:MM' on the current day. */
    set(v) { const m = parseHM(v); st.clock = typeof v === 'number' ? m : Math.floor(st.clock / 1440) * 1440 + m; emit('time', st.clock); return st.clock; },
    /** Move forward to the next 'HH:MM' (rolls past midnight; never moves backwards). */
    advanceTo(hm) { const m = parseHM(hm); const day = Math.floor(st.clock / 1440); let t = day * 1440 + m; if (t < st.clock) t += 1440; st.clock = t; emit('time', t); return t; },
    add(min) { st.clock += min; emit('time', st.clock); return st.clock; },
    hm(t) { t = t === undefined ? st.clock : t; const m = ((Math.floor(t) % 1440) + 1440) % 1440; return [Math.floor(m / 60), m % 60]; },
    /** '10:47 PM' */
    label(t) { const a = T.hm(t); const h = a[0] % 12 || 12; return h + ':' + String(a[1]).padStart(2, '0') + (a[0] < 12 ? ' AM' : ' PM'); },
    /** 'FRI 13 OCT' */
    dayLabel(t) { const d = DAYS[Math.max(0, Math.min(3, Math.floor((t === undefined ? st.clock : t) / 1440)))]; return d[0] + ' ' + d[2] + ' OCT'; },
    /** 'Friday · October 13' */
    dateLabel(t) { const d = DAYS[Math.max(0, Math.min(3, Math.floor((t === undefined ? st.clock : t) / 1440)))]; return d[1].charAt(0) + d[1].slice(1).toLowerCase() + ' \u00b7 October ' + d[2]; },
    isNight(t) { const h = T.hm(t)[0]; return h >= 19 || h < 6; }
  };

  // ---------------------------------------------------------------- world helpers
  const W = S.world = {
    location(id) { return DATA.locations.find(l => l.id === id) || null; },
    /** Shortest chain of location ids from a to b along DATA.roads (inclusive), or null. */
    route(a, b) {
      if (a === b) return [a];
      const prev = {}; prev[a] = null; const q = [a];
      while (q.length) {
        const n = q.shift();
        for (const r of DATA.roads) {
          const o = r[0] === n ? r[1] : r[1] === n ? r[0] : null;
          if (o && !(o in prev)) { prev[o] = n; if (o === b) { const path = [b]; let p = n; while (p) { path.unshift(p); p = prev[p]; } return path; } q.push(o); }
        }
      }
      return null;
    },
    known(id) { return cfg.knownLocations.indexOf(id) >= 0 || !!st.flags['loc.' + id]; },
    discover(id) { st.flags['loc.' + id] = 1; },
    here() { return st.loc; }
  };

  // ---------------------------------------------------------------- timers and the tick
  const timers = [];
  /** Run fn after ms of game-loop time (driven by Sign13.tick, so node tests can step it by hand). */
  S.after = function (ms, fn) { const t = { ms: Math.max(0, ms), fn }; timers.push(t); return t; };
  let lastBusy = false;
  S.tick = function (dt) {
    if (!(dt > 0)) dt = 0;
    // timers started by a callback during this tick wait for the next one
    const due = []; for (let i = 0; !holding && i < timers.length;) { const t = timers[i]; t.ms -= dt; if (t.ms <= 0) { timers.splice(i, 1); due.push(t); } else i++; }
    due.forEach(t => { try { t.fn(); } catch (err) { report(err); } });
    input.poll(dt);
    Dlg.update(dt);
    if (cfg.timeRate > 0 && !S.busy && st.mission) { clockFrac += dt / 60000 * cfg.timeRate; if (clockFrac >= 1) { const n = Math.floor(clockFrac); clockFrac -= n; T.add(n); } }
    const cur = M.step();
    if (cur && M.here && !transition && !Dlg.active && isDone(cur)) M.complete();
    const b = S.busy; if (b !== lastBusy) { lastBusy = b; emit('busy', b); }
    ui.frame(dt);
    J.frame(); J.aheadTick();
  };
  let loopOn = false, lastT = 0;
  function pump() { const now = root.performance ? root.performance.now() : env.now(); let dt = now - lastT; lastT = now; if (dt > 1000) dt = 1000; if (dt > 0) S.tick(dt); }   // a slow scene must not slow the texts down
  function startLoop() {
    if (loopOn || !doc) return; loopOn = true; lastT = root.performance ? root.performance.now() : env.now();
    const raf = () => { pump(); root.requestAnimationFrame(raf); };
    if (root.requestAnimationFrame) root.requestAnimationFrame(raf);
    root.setInterval(() => { const now = root.performance ? root.performance.now() : env.now(); if (now - lastT > 180) pump(); }, 200);   // keeps timers alive in a hidden tab
  }

  // ---------------------------------------------------------------- mission manager
  let transition = false;     // true while fading between steps or scenes
  let holding = false;        // true while a chapter card stands on black and the step has not begun
  let pending = Promise.resolve();
  const M = S.mission = {
    here: false,              // true when the current step belongs on this page
    _obj: null,
    get name() { return st.mission; },
    steps(name) { return DATA.missions[name || st.mission] || []; },
    find(id, name) { return M.steps(name).find(s => s.id === id) || null; },
    index() { const a = M.steps(); for (let i = 0; i < a.length; i++) if (a[i].id === st.step) return i; return -1; },
    /** The current step object, or null. */
    step() { return st.mission && st.step ? M.find(st.step) : null; },
    /** The step that will follow the current one (skipping todo steps when config.skipTodo). */
    next(from) { const a = M.steps(); let i = a.indexOf(from || M.step()) + 1; while (a[i] && skips(a[i])) i++; return a[i] || null; },
    /** Begin a mission at its first playable step (or at `at`). Does not navigate: call Sign13.travel() or go(). */
    start(name, at) {
      const a = DATA.missions[name]; if (!a || !a.length) throw new Error('Sign13: unknown mission "' + name + '"');
      let first = at ? a.find(s => s.id === at) : a.find(s => !skips(s));
      if (!first) throw new Error('Sign13: mission "' + name + '" has no step "' + at + '"');
      const meta = (DATA.missionMeta || {})[name] || {};
      if (meta.newGame && !at) { const keep = { rev: st.rev, outfit: st.outfit, vehicle: st.vehicle }; st = Object.assign(fresh(), keep); timers.length = 0; running = {}; }
      else Object.keys(st.flags).forEach(k => { if (/^(goal|dlg|sms|once)\./.test(k)) delete st.flags[k]; });
      if (meta.clock && !at) T.set(meta.day ? meta.day * 1440 + parseHM(meta.clock) : parseHM(meta.clock));
      st.mission = name; st.step = first.id; st.entered = null; st.done = []; st.skipped = []; st.finished = false; st.tasks = {};
      M._obj = null; M.here = pageIs(first);
      emit('start', name);
      if (M.here) enterStep(); else { S.save(); ui.objective(); }
      return first;
    },
    /** Finish a step. With no id (or the current id) advances the mission and moves to the next scene.
     *  With another id it only records that step as done. Returns the new current step, or null. */
    complete(id, opts) {
      const cur = M.step(); if (!cur) return null;
      if (id && id !== cur.id) { if (st.done.indexOf(id) < 0) { st.done.push(id); S.save(); } return cur; }
      if (!M.here && !(opts && opts.force)) return null;          // this page is not playing the current step
      if (transition) return M.step();
      if (st.done.indexOf(cur.id) < 0) st.done.push(cur.id);
      emit('complete', cur);
      const a = M.steps(); let i = a.indexOf(cur) + 1; const skipped = [];
      while (a[i] && skips(a[i])) { if (!a[i].off) { skipped.push(a[i]); st.skipped.push(a[i].id); if (a[i].time) T.advanceTo(a[i].time); } i++; }
      const nxt = a[i] || null;
      st.step = nxt ? nxt.id : null; if (!nxt) st.finished = true;
      M._obj = null; M.here = !!nxt && pageIs(nxt);
      S.save();
      leave(nxt, skipped, Object.assign({ from: cur.id }, opts || {}));
      return nxt;
    },
    /** Jump straight to a step (debug, chapter select). Navigates if the step lives on another page. */
    goto(id) {
      const s = M.find(id); if (!s) return null;
      st.step = s.id; st.finished = false; st.entered = null; M._obj = null; M.here = pageIs(s); S.save(); leave(s, [], { fade: true }); return s;
    },
    /** pause (25 Dec): chapter select from the pause menu (systems/pause13.js). Step `id` of mission `name`, begun afresh at its own time on its
     *  own page (loaded again even when it is this one). Flags, money, choices, texts and flags.reach (the furthest step reached, see enterStep)
     *  are kept; as start() does, the mission's progress flags (goal., dlg., sms., once.) go and its tasks start again; the steps before it count as done. */
    jump(name, id) {
      const a = DATA.missions[name] || [], s = a.find(x => x.id === id); if (!s) return null;
      Object.keys(st.flags).forEach(k => { if (/^(goal|dlg|sms|once)\./.test(k)) delete st.flags[k]; });
      st.clock = M.when(name, id); clockFrac = 0;
      st.mission = name; st.step = s.id; st.entered = null; st.finished = false; st.tasks = {}; st.skipped = [];
      st.done = a.slice(0, a.indexOf(s)).filter(x => !x.off).map(x => x.id);
      if (s.loc) st.loc = s.loc;
      M._obj = null; M.here = false; S.save(); emit('jump', s);
      const url = travelUrl(s); transition = true;
      pending = ui.fade(true).then(() => { if (pageIs(s)) { env.setHash(url.slice(url.indexOf('#'))); env.reload(); } else env.go(url); }).catch(report);
      return s;
    },
    /** pause (25 Dec): minutes since Friday 00:00 at which step `id` of mission `name` begins (the mission's start clock, then each timed step on as advanceTo moves it). */
    when(name, id) {
      const meta = (DATA.missionMeta || {})[name] || {}; let t = (meta.day || 0) * 1440 + (meta.clock ? parseHM(meta.clock) : 0);
      for (const s of DATA.missions[name] || []) { if (s.time && !s.off) { let u = Math.floor(t / 1440) * 1440 + parseHM(s.time); if (u < t) u += 1440; t = u; } if (s.id === id) break; }
      return t;
    },
    /** The objective text for the HUD. Pass a string to override it for the current step, null to clear the override. */
    objective(text) {
      if (text !== undefined) { M._obj = text; ui.objective(true); }
      const s = M.step(); if (!s || !M.here) return '';
      if (M._obj) return M._obj;
      if (s.tasks) { const t = s.tasks.find(k => !st.tasks[s.id + '.' + k.id]); if (t) return t.text; }
      return typeof s.objective === 'function' ? s.objective(S) : (s.objective || '');
    },
    /** Tick off one of the current step's tasks. Returns how many tasks remain. */
    task(id) {
      const s = M.step(); if (!s || !s.tasks) return 0;
      if (!st.tasks[s.id + '.' + id]) { st.tasks[s.id + '.' + id] = 1; emit('task', id, s); S.save(); ui.objective(true); }
      return s.tasks.filter(k => !st.tasks[s.id + '.' + k.id]).length;
    },
    tasksLeft() { const s = M.step(); return s && s.tasks ? s.tasks.filter(k => !st.tasks[s.id + '.' + k.id]).length : 0; }
  };
  function isDone(s) {
    if (typeof s.done === 'function') { try { return !!s.done(S); } catch (err) { report(err); return false; } }
    return !!st.flags['goal.' + s.id] && M.tasksLeft() === 0;
  }
  function skips(step) { return !!step.off || !!step.todo && (cfg.skipTodo || !sceneUrl(step)); }
  function sceneUrl(step) { return step ? (cfg.sceneUrl ? cfg.sceneUrl(step) : step.scene) || null : null; }
  // Mission data names pages as '../folder/page.html' or '../routes/road/page.html', counted from the game's root. These turn that
  // into an address that is right from the page we are on, however many folders deep it sits.
  function depthOf(u) { return String(u).split('#')[0].replace(/^(\.\.\/)+/, '').split('/').length - 1; }
  function hereDepth() {
    if (cfg.depth !== null) return cfg.depth;
    for (const m in DATA.missions) for (const s of DATA.missions[m]) if (s.scene && pageIs(s)) return depthOf(s.scene);
    return 1;
  }
  function relative(u, depth) { return u && /^\.\.\//.test(u) ? '../'.repeat(depth) + u.replace(/^(\.\.\/)+/, '') : u; }
  function baseName(u) { u = String(u || '').split('#')[0]; const q = u.indexOf('?'); const path = q < 0 ? u : u.slice(0, q); return safeDecode(path.slice(path.lastIndexOf('/') + 1)) + (q < 0 ? '' : u.slice(q)); }
  // Does the page we are on host this step? Compares file names (and the query, if the step's url has one).
  function pageIs(step) {
    const u = sceneUrl(step); if (!u) return false;
    const want = baseName(u); const page = env.page(); const have = baseName(page);
    return want.indexOf('?') >= 0 ? want === have : want === have.split('?')[0];
  }
  // The url an un-integrated scene should hand off to: the next playable step that lives on another page.
  function nextSceneAfter(step) {
    const a = M.steps(); const here = baseName(sceneUrl(step));
    for (let i = a.indexOf(step) + 1; i < a.length; i++) { if (skips(a[i])) continue; const u = sceneUrl(a[i]); if (u && baseName(u) !== here) return u; }
    return null;
  }
  function travelUrl(step, from) {
    const u = sceneUrl(step); const n = nextSceneAfter(step);
    return relative(u, hereDepth()) + '#' + (alone ? 'alone&' : '') + (from ? 'j=' + encodeURIComponent(from) + '&' : '') + 'm=' + st.mission + '&s=' + step.id + '&sv=' + hashBlob() + (n ? '&next=' + relative(n, depthOf(u)) : '');
  }
  // A mission may belong to a later day than the clock shows, when it is opened straight from the list of scenes (missionMeta.<name>.day, 0 = Friday)
  function onDay() { const d = ((DATA.missionMeta || {})[st.mission] || {}).day || 0; if (st.clock < d * 1440) st.clock = d * 1440; }
  function enterStep() {
    const s = M.step(); if (!s) return;
    const first = st.entered !== s.id;
    M.here = true;
    if (first) {
      st.entered = s.id;
      onDay(); if (s.time) T.advanceTo(s.time);
      if (s.loc) { st.loc = s.loc; st.flags['loc.' + s.loc] = 1; }
      { const R = st.flags.reach = Object.assign({}, st.flags.reach), a = M.steps(), w = a.findIndex(x => x.id === R[st.mission]); if (a.indexOf(s) > w) R[st.mission] = s.id; }   // pause: the furthest step reached in each mission (the pause menu's Missions list)
      S.save();
    } else syncHash();
    ui.objective(true);
    J.aheadFor = null; J.calmSince = 0;   // transitions: the preload of the next page is worked out again for this step (J.aheadTick)
    emit('step', s, { first });
    if (!S.manual && typeof s.onEnter === 'function') { try { s.onEnter(S, { first }); } catch (err) { report(err); } }
  }
  // Leave the current step: fade, show "not built" cards for skipped steps, then either enter the next
  // step in place (same page) or navigate to its scene.
  function leave(nxt, skipped, opts) {
    const same = nxt && pageIs(nxt);
    if (nxt && same && !skipped.length && !opts.fade) { enterStep(); if (nxt.title && cfg.cards) ui.card(stepCard(nxt), 2600); return; }
    transition = true;
    if (nxt && !same && !skipped.length && !opts.fade && opts.from && J.on && doc) {
      const how = (M.find(opts.from) || {}).join || {}; ['focus', 'push', 'secs', 'blend'].forEach(k => { if (how[k] != null && J[k] == null) J[k] = how[k]; });
      emit('travel', nxt); pending = J.go(travelUrl(nxt, opts.from), nxt).catch(report); return; }
    pending = ui.fade(true).then(() => skipped.reduce((p, s) => p.then(() => ui.card(Object.assign(stepCard(s), { note: 'Not built yet \u00b7 skipping ahead' }), 1900)), Promise.resolve()))
      .then(() => {
        if (!nxt) {
          emit('finished', st.mission);
          const end = ((DATA.missionMeta || {})[st.mission] || {}).end; if (end) { closing(end); return; }
          return ui.card({ date: T.dateLabel(), title: 'End of ' + (st.mission || 'mission'), sub: T.label() }, 3200).then(() => { transition = false; M.here = false; ui.objective(); return ui.fade(false); });
        }
        if (same) { transition = false; enterStep(); const p = ui.fade(false); if (nxt.title && cfg.cards) ui.card(stepCard(nxt), 2400); return p; }
        emit('travel', nxt); env.go(travelUrl(nxt));
      }).catch(report);
  }
  // The last beat: the picture is black, a text or two arrives, then the title and what to do next. Nothing follows it.
  function closing(end) {
    ui.closing(true); transition = false; M.here = false; ui.objective(); env.setHash((alone ? '#alone&' : '#') + 'end=' + end.mission);
    const texts = !end.texts ? Promise.resolve() : new Promise(res => S.after(end.wait || 1400, () => S.phone.receiveScript(end.texts).then(() => S.after(4200, res))));
    return texts.then(() => {
      if (P.isOpen) P.close(); P.enabled = false; P.peekUntil = 0; ui.phone(); emit('closing'); const next = !!(end.next && DATA.missions[end.next]); ui.closingCard(end, next);
      const go = e => {
        const pick = e.type === 'pointerdown' ? e.target.getAttribute('data-end') : e.code === 'Escape' ? 'menu' : ['Enter', 'NumpadEnter', 'Space', 'KeyE'].includes(e.code) ? 'again' : null;
        if (!pick) return; e.preventDefault(); e.stopPropagation(); root.removeEventListener('keydown', go, true);
        if (pick === 'menu') env.go(relative(end.menu, hereDepth())); else { M.start(next ? end.next : end.mission); S.go(); }
      };
      if (doc) root.setTimeout(() => { root.addEventListener('keydown', go, true); el.card.addEventListener('pointerdown', go); }, 900);
    });
  }
  function stepCard(s) {
    onDay(); let t = st.clock; if (s.time && st.entered !== s.id) { const m = parseHM(s.time); t = Math.floor(st.clock / 1440) * 1440 + m; if (t < st.clock) t += 1440; }
    return { date: T.dateLabel(t), title: s.title || s.id, sub: s.time ? T.label(t) : '' };
  }
  // ---------------------------------------------------------------- joins: on to the next page without black
  // Leaving: the page's last picture is drawn once more and copied; the next page (../systems/held.js, at the top of every packed page)
  // shows it at once, moving forward a little, and lets its own first live pictures come up through it. In the Mac app this page stays
  // alive and moving while the next one loads beside it, and the app crossfades the two (../mac-demo/main.swift).
  //   Sign13.join.focus = [x, y]   where in the picture the eye is going (0..1 across, 0..1 down): the held picture moves toward it,
  //                 .push = 1.3    to this size, .secs = 3 over so many seconds. A step can say the same in its mission data: join: { focus, push, secs }
  //   Sign13.join.wait = true       this page lets the held picture go itself, with Sign13.join.release(); otherwise it goes once
  //                                 window.ready is true, the frames come at an even pace (the first ones compile and upload) and the
  //                                 scene's canvas shows a real picture (lit, not one flat colour); at the latest 2 s after ready.
  //                                 The arriving step's card waits until then (whenShown)
  //   The held picture is the full-size canvas (JPEG .92), and it moves at most 2% (J.MAXPUSH): a bigger push enlarged it into a blur.
  //   Sign13.join.arriving          true on a page reached by a join; .from is the step that handed over, .look what it asked to be seen
  const J = S.join = {
    on: true, focus: null, push: null, secs: null, look: null, wait: false, arriving: false, from: null, released: false, frames: 0, t0: 0,
    MAXPUSH: 1.02, calm: 0, lastF: 0, readyAt: 0, watching: false, shown: [],
    // transitions (24 Dec): the next page is opened ahead of time under this one (../systems/preload13.js, ../mac-demo/main.swift)
    //   Sign13.join.ahead()     ask the app for the next page now (it is asked by itself AHEAD_MS after this page's last step begins, or for a
    //                           race step during its fly-by). A step may say preload: false (never) or 'end' (once its race is over:
    //                           Sign13.join.raceOver(), called by the kit at the flag)
    //   Sign13.join.blend       seconds the app blends the two pictures over at the swap (step data join.blend; 0.3 if absent)
    //   Sign13.join.hold()      this page's last picture over it and its frame loop stopped (the app asks for it if the next page is not ready)
    //   Sign13.join.woke(url)   on the page that was opened ahead: the save as the played page left it is merged in (its own changes kept)
    blend: null, preloaded: null, aheadFor: null, calmSince: 0, raceDone: false, AHEAD_MS: 2500, AHEAD_MAX: 15000, preBase: null, parkAsked: false,
    /** The step after this one, if it is played on another page and nothing is skipped between: the page to open ahead. */
    after() {
      const cur = M.step(); if (!cur || !M.here) return null;
      const a = M.steps(); let i = a.indexOf(cur) + 1;
      while (a[i] && skips(a[i])) { if (!a[i].off) return null; i++; }   // a todo step between: that goes by a fade, not a join
      const nxt = a[i]; return nxt && !pageIs(nxt) ? { cur, nxt } : null;
    },
    ahead(url) {
      if (J.preloaded || !J.on || !doc) return false;
      const app = J.app(), w = url ? null : J.after(); if (!app || !(url || w) || root.sign13Preload !== true) return false;   // only an app that knows how (main.swift sets the flag)
      J.preloaded = new root.URL(url ? J.marked(url) : travelUrl(w.nxt, w.cur.id), root.location.href).href;
      try { app.postMessage({ preload: J.preloaded }); } catch (err) { report(err); }
      emit('preload', w.nxt);
      return true;
    },
    raceOver() { J.raceDone = true; },
    /** An address with j= in its hash (held.js shows the held picture only on such a page). */
    marked(url, from) { const i = url.indexOf('#'), tag = 'j=' + encodeURIComponent(from || 'menu'); return i < 0 ? url + '#' + tag : /[#&]j=/.test(url) ? url : url.slice(0, i + 1) + tag + '&' + url.slice(i + 1); },
    /** On to any page without black, outside the mission's own steps (economy's rematches from the phone, a free-time trip): the same join as a
     *  step's. Call Sign13.join.ahead(url) first, as early as the choice is known, and the app opens that page ahead. Returns the promise of J.go. */
    travel(url, from) { if (transition) return pending; transition = true; pending = J.go(J.marked(url, from)).catch(report); return pending; },
    aheadTick() {
      if (J.preloaded || !J.on || !doc || transition || root.ready !== true) return;
      const P = root.S13PRE; if (P && P.on && !P.woken) return;                  // opened ahead itself: it asks once it is the one played
      if (J.arriving && !J.released) return;
      const cur = M.step(); if (!cur || !M.here || cur.preload === false) return;
      const now = root.performance.now(); if (!J.calmSince) { J.calmSince = now; return; }
      if (now - J.calmSince < J.AHEAD_MS) return;
      // the next page's load costs the played scene frames (WebKit, 24 Dec: up to ~250 ms, for the 7-12 s it takes), so it starts while the player
      // only watches or listens (a cutscene, a race's fly-by, a conversation) if one comes within AHEAD_MAX; then anyway
      if (!(Cut.active || Dlg.active) && now - J.calmSince < J.AHEAD_MAX) return;
      if (cur.preload === 'end' && !J.raceDone) return;                          // a step that wants it only once its race is over
      if (J.aheadFor === cur.id) return; J.aheadFor = cur.id;                    // worked out once a step
      if (J.app()) J.ahead();
    },
    /** The save as the played page left it (the newer of localStorage and the address the app was asked to go to), merged into this page's own:
     *  what this page changed since it loaded is kept, everything else comes from the played page. */
    woke(url) {
      try {
        const base = J.preBase; let theirs = parseBlob(lsRead());
        const sv = url && /[#&]sv=([^&]*)/.exec(url); if (sv) { try { const b = parseBlob(b64d(safeDecode(sv[1]))); if (b && (!theirs || b.t > theirs.t)) theirs = b; } catch (err) { /* keep localStorage */ } }
        if (base && theirs) {
          const mine = st, out = JSON.parse(JSON.stringify(theirs)), same = (x, y) => JSON.stringify(x) === JSON.stringify(y);
          ['flags', 'tasks'].forEach(k => { const b = base[k] || {}, m = mine[k] || {}; out[k] = out[k] || {};
            Object.keys(m).forEach(n => { if (!same(m[n], b[n])) out[k][n] = m[n]; });
            Object.keys(b).forEach(n => { if (!(n in m) && same(out[k][n], b[n])) delete out[k][n]; }); });
          out.sms = out.sms || []; (mine.sms || []).slice((base.sms || []).length).forEach(x => { if (!out.sms.some(y => same(y, x))) out.sms.push(x); });
          ['mission', 'step', 'entered', 'finished', 'loc'].forEach(k => { out[k] = mine[k]; });
          ['outfit', 'vehicle'].forEach(k => { if (mine[k] !== base[k]) out[k] = mine[k]; });
          out.clock = Math.max(theirs.clock || 0, mine.clock || 0);
          ['done', 'skipped'].forEach(k => { out[k] = (theirs[k] || []).concat((mine[k] || []).filter(x => (theirs[k] || []).indexOf(x) < 0)); });
          out.rev = Math.max(theirs.rev || 0, mine.rev || 0);
          st = Object.assign(fresh(), out); M._obj = null; S.save(); emit('load'); ui.refresh();
        }
      } catch (err) { report(err); }
      J.preBase = null; emit('wake');
      if (J.parkAsked) { J.parkAsked = false; J.release(); }
    },
    /** Run fn once the held picture has gone (at once if it has, or if this page was not reached by a join): the arriving card waits for it. */
    whenShown(fn) { if (!J.arriving || J.released) fn(); else J.shown.push(fn); },
    /** The scene's canvases on screen (not the phone, not the held picture), the biggest first. */
    canvases() {
      if (!doc) return [];
      const cs = Array.prototype.filter.call(doc.querySelectorAll('canvas'), c => { if (c.width < 16 || (c.closest && c.closest('.s13,#s13-held'))) return false; const b = c.getBoundingClientRect(); return b.width > 16 && b.height > 16 && root.getComputedStyle(c).visibility !== 'hidden'; });
      // the scene is the biggest canvas (the first, if two are as big: a picture under its HUD)
      const area = c => { const b = c.getBoundingClientRect(); return b.width * b.height; };
      return cs.sort((a, c) => area(c) - area(a));   // sort is stable: of two as big, the first stays first
    },
    app() { try { return root.webkit && root.webkit.messageHandlers && root.webkit.messageHandlers.join || null; } catch (e) { return null; } },
    /** Copy what is on screen: every visible canvas of the scene (not the phone), one over the other, into a JPEG data url. Null if blank. */
    still(maxW, q) {
      if (!doc) return null;
      try {
        const cs = J.canvases();
        if (!cs.length) return null;
        const main = cs[0], box = main.getBoundingClientRect();
        // the canvas at its own size (it is drawn that big on screen), so the held picture is as sharp as the scene was
        const w = Math.min(maxW || 2560, Math.max(main.width, Math.round(box.width)), Math.round(box.width * Math.max(1, Math.min(2, root.devicePixelRatio || 1)))), h = Math.round(w * box.height / box.width);
        const o = doc.createElement('canvas'); o.width = w; o.height = h; const g = o.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
        g.drawImage(main, 0, 0, w, h);
        // a WebGL picture that has already gone to the screen reads back empty: then this was not the moment, try after the next callback
        const px = g.getImageData(0, 0, w, h).data; let lit = 0; for (let y = 1; y < 8; y++) for (let x = 1; x < 8; x++) { const i = ((y * h / 8 | 0) * w + (x * w / 8 | 0)) * 4; if (px[i] + px[i + 1] + px[i + 2] > 6) lit++; }
        if (lit < 3) return null;
        for (const c of cs) { if (c === main) continue; const b = c.getBoundingClientRect(), k = w / box.width; const a = +root.getComputedStyle(c).opacity; if (!(a > 0)) continue; g.globalAlpha = a; g.drawImage(c, (b.left - box.left) * k, (b.top - box.top) * k, b.width * k, b.height * k); }
        g.globalAlpha = 1;
        return o.toDataURL('image/jpeg', q || 0.92);
      } catch (err) { report(err); return null; }
    },
    /** The next frame the scene draws, copied as soon as it is drawn (a WebGL picture can only be read in the same task). */
    grab(maxW, q) {
      return new Promise(res => {
        const raf = root.requestAnimationFrame; let n = 0, done = false;
        const fin = v => { if (done) return; done = true; if (root.requestAnimationFrame !== raf) root.requestAnimationFrame = raf; res(v); };
        if (!raf) { fin(J.still(maxW, q)); return; }
        // read in a microtask: it runs once the whole frame callback has returned, after a page's own wrapper has put its picture on the canvas
        // (the look.js pages draw into their own buffer and copy it to the canvas after each callback), and before the frame goes to the screen
        root.requestAnimationFrame = function (cb) { return raf.call(root, t => { cb(t); if (!done) Promise.resolve().then(() => { if (done) return; const v = J.still(maxW, q); if (v || ++n > 12) fin(v); }); }); };
        root.setTimeout(() => fin(J.still(maxW, q)), 500);
      });
    },
    /** Move things inside one scene without black: the last picture is held, change() puts everyone where they belong, and the live picture comes up through it. */
    cross(change, ms) {
      ms = ms == null ? 1100 : ms;
      return J.grab().then(img => {
        const main = Array.prototype.filter.call(doc.querySelectorAll('canvas'), c => !(c.closest && c.closest('.s13,#s13-held'))).sort((a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight)[0];
        if (!img || !main) { change(); return; }
        const b = main.getBoundingClientRect(), el = doc.createElement('img');
        el.style.cssText = 'position:fixed;pointer-events:none;z-index:30;left:' + b.left + 'px;top:' + b.top + 'px;width:' + b.width + 'px;height:' + b.height + 'px;opacity:1;transition:opacity ' + ms + 'ms ease';
        el.src = img;
        const ready = el.decode ? el.decode().catch(() => 0) : Promise.resolve();
        return ready.then(() => new Promise(res => {
          doc.body.appendChild(el); change();
          root.setTimeout(() => { void el.offsetWidth; el.style.opacity = '0'; root.setTimeout(() => { el.remove(); res(); }, ms + 60); }, 120);
        }));
      });
    },
    /** Go on to url (made by travelUrl with j=). */
    go(url) {
      J.t0 = root.performance ? root.performance.now() : 0;
      const app = J.app();
      if (app) {
        const abs = new root.URL(url, root.location.href).href, msg = { go: abs, blend: J.blend == null ? 0.3 : +J.blend };
        // transitions: the next page was opened ahead (J.ahead): the app is told at once and wakes it, and this page holds its last picture
        // meanwhile (the swap is a few frames later). Left drawing, a race page paused itself as the other view woke (its blur), and that showed
        if (J.preloaded && J.preloaded.split('#')[0] === abs.split('#')[0]) { try { app.postMessage(msg); } catch (err) { report(err); } return J.hold(); }
        return J.hold().then(() => app.postMessage(msg));
      }
      const keep = img => { root.sessionStorage.setItem('s13.held', JSON.stringify({ img, to: baseName(url), at: env.now(), focus: J.focus, push: J.push, secs: J.secs, look: J.look })); };
      return J.grab().then(img => {
        try { keep(img); env.go(url); return; } catch (err) { /* too big for sessionStorage: a smaller copy below */ }
        return J.grab(1600, 0.86).then(small => { try { keep(small); } catch (err) { /* blocked: the next page starts on black */ } env.go(url); });
      });
    },
    /** The app is about to show the next page: this page's last picture is held over it and the scene stops drawing. */
    hold() {
      if (J.holding) return J.holding;
      {
        // perf-joins (23 Dec): this page's last picture is held over it, sharp, and the scene stops drawing, so the next page loads beside it
        // without a fight for the GPU (a scene kept moving stuttered, up to 2.5 s a frame, and slowed the load). Without a picture it moves on.
        const go = () => 0, f = J.focus || [0.5, 0.52], push = Math.min(J.push || 1.015, J.MAXPUSH), secs = J.secs || 6;
        return (J.holding = J.grab(2560, 0.95).then(img => {
          try {
            const main = J.canvases()[0];
            if (img && main) {
              const b = main.getBoundingClientRect(), el = doc.createElement('img');
              el.style.cssText = 'position:fixed;pointer-events:none;z-index:2147483000;left:' + b.left + 'px;top:' + b.top + 'px;width:' + b.width + 'px;height:' + b.height + 'px;' +
                'transform-origin:' + (f[0] * 100) + '% ' + (f[1] * 100) + '%;transition:transform ' + secs + 's cubic-bezier(.2,.6,.35,1)';
              el.src = img;
              const shown = el.decode ? el.decode().catch(() => 0) : Promise.resolve();
              return shown.then(() => {
                doc.body.appendChild(el); void el.offsetWidth; el.style.transform = 'scale(' + push + ')';
                root.requestAnimationFrame = () => 0;   // the scene's loops end here; Sign13's own timers go on (its interval)
                go();
              });
            }
            go();
            const host = doc.getElementById('stage') || doc.querySelector('body > main');
            if (host) Array.prototype.forEach.call(host.querySelectorAll('canvas'), c => { if (c.closest('.s13')) return; c.style.transformOrigin = (f[0] * 100) + '% ' + (f[1] * 100) + '%'; c.style.transition = 'transform ' + secs + 's cubic-bezier(.2,.6,.35,1)'; void c.offsetWidth; c.style.transform = 'scale(' + push + ')'; });
          } catch (err) { report(err); }
        }));
      }
    },
    /** Let the held picture go: it fades out over the live one (the app crossfades the two pages itself). */
    release(ms) {
      const PRE = root.S13PRE; if (PRE && PRE.on && !PRE.woken) { if (!J.parkAsked) { J.parkAsked = true; PRE.park('ready'); } return; }   // opened ahead: wait, drawn and still
      const H = root.S13HELD; if (J.released) return; J.released = true;
      J.shown.splice(0).forEach(fn => { try { fn(); } catch (err) { report(err); } });
      if (!H || H.gone) return; H.gone = true; H.released = root.performance.now();
      const app = J.app();
      if (app) { H.el.remove(); root.requestAnimationFrame(() => root.requestAnimationFrame(() => { try { app.postMessage({ ready: 1 }); } catch (err) { report(err); } })); return; }
      ms = ms == null ? 300 : ms; H.el.style.transition = 'opacity ' + ms + 'ms ease'; void H.el.offsetWidth; H.el.style.opacity = '0';
      root.setTimeout(() => H.el.remove(), ms + 120);
    },
    /** Each tick on a page reached by a join: once ready, wait for an even pace (three frames under 60 ms), then for a real picture (watch). */
    frame() {
      if (!J.arriving || J.released || J.wait || root.ready !== true) return;
      const now = root.performance ? root.performance.now() : env.now(), dt = J.lastF ? now - J.lastF : 1e9; J.lastF = now;
      if (!J.readyAt) J.readyAt = now;
      const PRE = root.S13PRE, slow = PRE && PRE.on && !PRE.woken && PRE.fps > 0;   // transitions: opened ahead, its frames come a few a second (preload13 P.fps)
      J.frames++; J.calm = dt < (slow ? 1000 / PRE.fps + 60 : 60) ? J.calm + 1 : 0;
      if (now - J.readyAt > 2000) { J.release(); return; }   // a slow machine: not longer than 2 s after ready, the scene's story is running
      if ((J.calm >= 3 || slow) && !J.watching) J.watch();   // opened ahead: its frames are few and slow on purpose, so look for its picture at once
    },
    /** Is the scene's canvas showing a picture: lit, and not one flat colour? Read right after a frame callback (a WebGL picture reads back empty later). */
    lit() {
      const main = J.canvases()[0]; if (!main) return true;
      const c = J.lc || (J.lc = doc.createElement('canvas')); c.width = 24; c.height = 14;
      const g = c.getContext('2d', { willReadFrequently: true }); g.clearRect(0, 0, 24, 14); g.drawImage(main, 0, 0, 24, 14);
      const d = g.getImageData(0, 0, 24, 14).data; let on = 0, lo = 765, hi = 0;
      for (let i = 0; i < d.length; i += 4) { const v = d[i] + d[i + 1] + d[i + 2]; if (v > 30) on++; if (v < lo) lo = v; if (v > hi) hi = v; }
      return on > 24 * 14 * 0.3 && hi - lo > 45;
    },
    /** Look at the scene after each frame callback until it shows a real picture, then let the held one go (at most 1.5 s of looking). */
    watch() {
      J.watching = true;
      const raf = root.requestAnimationFrame, t0 = root.performance.now(); let done = false;
      const fin = () => { if (done) return; done = true; if (root.requestAnimationFrame !== wrap) { /* someone wrapped it after us: leave theirs */ } else root.requestAnimationFrame = raf; J.release(); };
      const look = () => { if (done || J.released) return; let ok = false; try { ok = J.lit(); } catch (err) { ok = true; } if (ok || root.performance.now() - t0 > 1000) fin(); };
      const wrap = function (cb) { return raf.call(root, t => { cb(t); Promise.resolve().then(look); }); };   // after the frame callback, as grab() reads
      if (!raf) { J.release(); return; }
      root.requestAnimationFrame = wrap;
      root.setTimeout(fin, 1500);
    }
  };

  /** Resolves when the transition started by the last complete()/goto()/travel() has finished. */
  S.settled = function () { return pending; };

  /** Tell the systems layer the player reached this scene's exit. Returns true when Sign13 takes over
   *  (mission step completes, or the page was opened with #next=...), false when the scene should show its own end card. */
  S.goal = function () {
    const cur = M.step();
    if (cur && M.here) {
      st.flags['goal.' + cur.id] = 1;
      if (isDone(cur)) { M.complete(); return true; }
      S.save(); ui.objective(true); return true;
    }
    const h = readHash(); if (h.next) { S.travel(h.next); return true; }
    return false;
  };
  /** Fade to black and open another page. `hash` (without #) is appended if given. */
  S.travel = function (url, hash) {
    if (transition) return pending;
    transition = true;
    const target = url + (hash ? '#' + hash : '');
    pending = ui.fade(true).then(() => {
      const samePage = baseName(url) === baseName(env.page()) && url.indexOf('/') < 0;
      env.go(target); if (samePage && doc) env.reload();
    });
    return pending;
  };
  /** Travel to the current step's scene (use after mission.start() from a menu page). */
  /** pause (25 Dec): save and go back to the title (PLAY.html), as the closing card's Menu does. */
  S.quit = function () { S.save(); transition = true; pending = ui.fade(true).then(() => env.go(relative('../PLAY.html', hereDepth()))).catch(report); return true; };
  S.go = function () { const s = M.step(); if (!s) return null; if (pageIs(s)) { if (!M.here || st.entered !== s.id) enterStep(); return s; } transition = true; pending = ui.fade(true).then(() => env.go(travelUrl(s))); return s; };

  /** Call once from the scene after its HUD exists. Restores the save, works out which step this page is
   *  playing, shows the objective and fades in from black.
   *  opts: { manual:true  -> do not run the step's onEnter (the scene drives dialogue and texts itself)
   *          fadeIn:false -> do not fade in,  mount: element,  config: {...} } */
  S.boot = function (opts) {
    opts = opts || {};
    if (opts.config) Object.assign(cfg, opts.config);
    if (opts.mount) cfg.mount = opts.mount;
    S.manual = !!opts.manual;
    if (doc && !doc.body) { doc.addEventListener('DOMContentLoaded', () => S.boot(opts)); return S; }
    ui.mount();
    const h = readHash(); alone = 'alone' in h;
    if ('j' in h) { J.arriving = true; J.from = h.j; delete h.j; h._order = h._order.filter(k => k !== 'j'); env.setHash(buildHash(h)); const H = root.S13HELD; if (H) J.look = H.look; }
    if (opts.fadeIn !== false && !J.arriving) ui.black(true);
    S.load();
    if (root.S13PRE && root.S13PRE.on && !root.S13PRE.woken) J.preBase = JSON.parse(JSON.stringify(st));   // opened ahead: the save as it was then (J.woke)
    if (alone) storageMode = 'hash'; else try { const ls = env.storage(); storageMode = ls ? 'localStorage' : 'hash'; if (ls) { ls.setItem(cfg.saveKey + '.probe', '1'); ls.removeItem(cfg.saveKey + '.probe'); } } catch (err) { storageMode = 'hash'; }
    M.here = false;
    const ended = h.end && ((DATA.missionMeta || {})[h.end] || {}).end;
    if (ended) { ui.black(true); startLoop(); closing(Object.assign({}, ended, { texts: null })); return S; }
    if (h.m && DATA.missions[h.m]) {
      // The hash names the step: it wins (deep links, and file:// pages that do not share localStorage).
      if (st.mission !== h.m) { st.mission = h.m; st.done = []; st.skipped = []; st.finished = false; st.entered = null; st.step = null; }
      const target = (h.s && M.find(h.s)) || M.step() || M.steps().find(s => !skips(s));
      if (target) { if (st.step !== target.id) { st.step = target.id; st.entered = null; st.finished = false; } M.here = true; }
    } else if (st.mission && M.step() && !h.next && !h.from && !alone) {
      if (pageIs(M.step())) M.here = true;                          // the saved step's own page, opened by hand: carry on from there
    }
    startLoop();
    const cur = M.step();
    if (M.here && cur) {
      const first = st.entered !== cur.id;
      const card = first && cur.title && cfg.cards && !(cur.nocard && cur.nocard(S)) ? stepCard(cur) : null;
      enterStep();
      if (J.arriving) { if (card) J.whenShown(() => ui.card(card, 2600)); }   // the card comes with the first live picture, not under the held one
      else if (opts.fadeIn !== false) {
        if (card) { const hold = cur.hold || 900; holding = true; ui.card(card, hold + 1400); root.setTimeout(() => { holding = false; ui.fade(false); }, hold); }
        else ui.fade(false);
      } else if (card) ui.card(card, 2300);
    } else { ui.objective(); if (opts.fadeIn !== false && !J.arriving) ui.fade(false); }
    emit('boot');
    return S;
  };

  // activities (24 Dec): S.hold(key, on) keeps busy true while a page overlay (a class, systems/minigames/kit.js) has the screen
  const holds = new Set();
  S.hold = (key, on) => { if (on === false) holds.delete(key); else holds.add(key); };
  Object.defineProperty(S, 'busy', { get() { return Dlg.active && !Dlg.walking || P.isOpen || transition || holding || holds.size > 0; } });
  Object.defineProperty(S, 'transitioning', { get() { return transition; } });

  // ---------------------------------------------------------------- dialogue
  /** Pure sequencer for a dialogue script. No DOM; the UI reads view().
   *  Line: { who, text, pause, auto, cue, note }
   *    who+text  spoken line. `pause` = ms of silence before it. `auto` = ms after it is fully typed to advance by itself.
   *    no text   a beat: fires onLine at once (so a scene can animate from `cue`), then waits `pause` ms.          */
  function DialogueRunner(script, opts) {
    this.lines = script || []; this.opts = opts || {}; this.cps = this.opts.cps || cfg.typeSpeed;
    this.i = -1; this.state = 'idle'; this.t = 0; this.shown = 0; this.cost = []; this.skipped = false;
  }
  DialogueRunner.prototype = {
    start() { this.next(); return this; },
    line() { return this.lines[this.i] || null; },
    fire() { const L = this.line(); if (this.opts.onLine) { try { this.opts.onLine(L.who || null, L, this.i, {}); } catch (err) { report(err); } } },
    next() {
      this.i++; this.t = 0; this.shown = 0;
      const L = this.line();
      if (!L) { this.finish(false); return; }
      if (!L.text) { this.state = 'beat'; this.fire(); if (!(L.pause > 0)) this.next(); return; }
      if (L.pause > 0) { this.state = 'pause'; return; }
      this.begin();
    },
    begin() {
      const L = this.line(); const per = 1000 / this.cps; let acc = 0; this.cost = [];
      for (let k = 0; k < L.text.length; k++) {
        acc += per; this.cost.push(acc);
        const ch = L.text[k]; const nx = L.text[k + 1];
        if (nx === ' ' || nx === undefined) { if (ch === '.' || ch === '!' || ch === '?') acc += nx === undefined ? 0 : 240; else if (ch === ',') acc += 120; }
      }
      this.state = 'typing'; this.t = 0; this.shown = 0; this.fire();
    },
    update(dt) {
      if (this.state === 'done' || this.state === 'idle') return;
      this.t += dt; const L = this.line();
      if (this.state === 'pause') { if (this.t >= L.pause) this.begin(); }
      else if (this.state === 'beat') { if (this.t >= L.pause) this.next(); }
      else if (this.state === 'typing') {
        let n = this.shown; while (n < this.cost.length && this.cost[n] <= this.t) n++;
        this.shown = n; if (n >= L.text.length) { this.state = 'wait'; this.t = 0; }
      } else if (this.state === 'wait') { const auto = L.auto != null ? L.auto : this.opts.walk ? 700 + 32 * L.text.length : null; if (auto != null && this.t >= auto) this.next(); }   // fun-walktalk: a walked line goes on by itself
    },
    /** Player pressed the advance button. */
    advance() {
      const L = this.line(); if (!L) return;
      if (this.state === 'typing') { this.shown = L.text.length; this.state = 'wait'; this.t = 0; }
      else if (this.state === 'wait') this.next();
      else if (this.state === 'pause') this.begin();              // impatient: cut the silence short
      // beats carry animation cues and are not cut short
    },
    /** Player skipped the whole conversation. Remaining cue lines still fire, flagged as skipped. */
    skip() {
      if (this.state === 'done') return;
      for (let k = this.i + 1; k < this.lines.length; k++) { const L = this.lines[k]; if (L.cue && this.opts.onLine) { try { this.opts.onLine(L.who || null, L, k, { skipped: true }); } catch (err) { report(err); } } }
      this.finish(true);
    },
    finish(skipped) { this.state = 'done'; this.skipped = skipped; this.i = this.lines.length; if (this.opts.onEnd) { try { this.opts.onEnd(skipped); } catch (err) { report(err); } } },
    view() { const L = this.line(); return { state: this.state, index: this.i, who: L ? L.who || null : null, text: L && L.text ? L.text : '', shown: this.shown, line: L }; }
  };
  S.DialogueRunner = DialogueRunner;

  const dlgQueue = [];
  const Dlg = S.dialogue = {
    runner: null, current: null,
    get active() { return !!Dlg.runner; },
    /** fun-walktalk: a walk-and-talk is playing (play(id, { walk: true, hold })): the player keeps control, Sign13.busy stays false. ../systems/walktalk.js */
    get walking() { return !!(Dlg.runner && Dlg.current && Dlg.current.opts.walk); },
    /** Play a script (an id in Sign13Data.dialogue, or an array of lines). Returns a Promise resolved with
     *  { skipped } when it ends. opts: { onLine(who, line, index, info), onEnd(skipped), letterbox, cps } */
    play(src, opts) {
      const id = typeof src === 'string' ? src : null;
      const script = id ? DATA.dialogue[id] : src;
      if (!Array.isArray(script)) throw new Error('Sign13: unknown dialogue "' + src + '"');
      return new Promise(resolve => { dlgQueue.push({ id, script: opts && opts.walk ? script.slice() : script, opts: opts || {}, resolve }); if (!Dlg.runner) nextDialogue(); });
    },
    advance() { if (Dlg.runner) { const was = Dlg.runner.state; Dlg.runner.advance(); if (was === 'wait') sfx('next'); } },
    skip() { if (Dlg.runner) Dlg.runner.skip(); },
    update(dt) { if (Dlg.walking && Dlg.runner.state !== 'typing' && (P.isOpen || Dlg.current.opts.hold && Dlg.current.opts.hold())) return; if (Dlg.runner) { const before = Dlg.runner.shown; Dlg.runner.update(dt); if (Dlg.runner && Dlg.runner.shown > before && Dlg.runner.state !== 'wait' && (Dlg.runner.shown & 1)) sfx('type'); } },
    /** Colour used for a speaker's name plate. */
    color(who) { const sp = DATA.speakers[who]; return (sp && sp.color) || SPEAKER_DEFAULTS[who] || '#c9a24a'; }
  };
  function nextDialogue() {
    const job = dlgQueue.shift(); if (!job) { Dlg.runner = null; Dlg.current = null; ui.dialogue(); return; }
    Dlg.current = job;
    const o = job.opts;
    const step = M.step();
    job.letterbox = o.walk ? false : o.letterbox !== undefined ? !!o.letterbox : !!(step && M.here && step.mode === 'cine');
    Dlg.runner = new DialogueRunner(job.script, {
      cps: o.cps, walk: !!o.walk,
      onLine(who, line, i, info) { emit('line', who, line, i, info); if (o.onLine) o.onLine(who, line, i, info); },
      onEnd(skipped) {
        if (job.id) { st.flags['dlg.' + job.id] = 1; S.save(); }
        Dlg.runner = null; input.clearHold();
        emit('dialogue:end', job.id, skipped);
        if (o.onEnd) { try { o.onEnd(skipped); } catch (err) { report(err); } }
        job.resolve({ skipped });
        nextDialogue();
      }
    });
    emit('dialogue:start', job.id);
    ui.mount(); startLoop();
    Dlg.runner.start();
    if (Cut.skipping && Dlg.runner && Dlg.current === job) Dlg.runner.skip();   // a conversation that starts inside a skipped cutscene is skipped too
    ui.dialogue();
  }

  // ---------------------------------------------------------------- cutscenes (skippable scripted beats)
  /** A cutscene is any stretch the player only watches: a camera move, a walk-on, a car pulling up, a scripted
   *  beat between lines. While one is open a single tap of Esc / X / pad Start or B skips it:
   *    - its `skip` callback runs once (the page puts everything at its END state there: flags, step, people,
   *      camera handed back, objective),
   *    - the dialogue on screen ends through Dlg.skip() (cue lines still fire, flagged skipped), and every
   *      dialogue that starts before end() is skipped too,
   *    - handle.wait(ms) and handle.guard(promise) resolve at once, so an async script runs straight to its end.
   *  Usage:
   *    const cs = Sign13.cutscene.begin({ label: 'walk-on', skip() { snapToEnd(); } });
   *    await cs.wait(1200); if (!cs.skipped) await walk(...); ...; cs.end();
   *  or  await Sign13.cutscene.run(async cs => { ...; await cs.wait(800); ... }, () => snapToEnd(), { label });
   *  Nested cutscenes are allowed; a skip skips them all. */
  const cutStack = [];
  const cutWaits = [];        // resolvers of open waits, flushed by any skip
  function cutWait(ms) {
    if (Cut.skipping) return Promise.resolve(false);
    return new Promise(res => {
      let done = false; const fin = full => { if (done) return; done = true; const i = cutWaits.indexOf(early); if (i >= 0) cutWaits.splice(i, 1); res(full); };
      const early = () => fin(false); cutWaits.push(early); S.after(ms || 0, () => fin(true));
    });
  }
  function cutEnd(h) { if (h.ended) return; h.ended = true; const i = cutStack.indexOf(h); if (i >= 0) cutStack.splice(i, 1); emit('cutscene:end', h.label, h.skipped); ui.skipHint(); ui.phone(); }
  const Cut = S.cutscene = {
    get active() { return cutStack.length > 0; },
    /** True while a skipped cutscene is still winding down (before its end()). */
    get skipping() { return cutStack.some(h => h.skipped); },
    get current() { return cutStack[cutStack.length - 1] || null; },
    /** Open a cutscene. opts: { skip: fn, label, skippable (default true) }. Returns its handle. */
    begin(opts) {
      opts = typeof opts === 'function' ? { skip: opts } : opts || {};
      const waits = [];       // guard() races
      const h = {
        label: opts.label || 'cutscene', skipped: false, ended: false, skippable: opts.skippable !== false,
        /** Skip this cutscene (and its dialogue). Returns true when it did something. */
        skip() {
          if (h.skipped || h.ended || !h.skippable) return false;
          h.skipped = true; emit('cutscene:skip', h.label);              // pages snap their walks and camera moves here, before the script goes on
          if (Dlg.runner) Dlg.skip();
          waits.splice(0).forEach(r => r()); cutWaits.splice(0).forEach(r => r());
          if (opts.skip) { try { opts.skip(h); } catch (err) { report(err); } }   // all of these run before the script's next line (that is a microtask later)
          ui.skipHint();
          return true;
        },
        /** A pause that ends early when the cutscene is skipped. Resolves true when it ran its full length. */
        wait(ms) { return h.skipped ? Promise.resolve(false) : cutWait(ms); },
        /** Race any promise (a walk, a camera tween) against the skip. Resolves with its value, or undefined on skip. */
        guard(p) { if (h.skipped || h.ended) return Promise.resolve(undefined); return Promise.race([p, new Promise(res => waits.push(() => res(undefined)))]); },
        end() { cutEnd(h); }
      };
      cutStack.push(h); emit('cutscene:begin', h.label); ui.mount(); ui.skipHint(); ui.phone(); startLoop();
      return h;
    },
    /** Run an async script as a cutscene: fn(handle) is awaited, onSkip runs once on a skip, end() is automatic. */
    async run(fn, onSkip, opts) {
      const h = Cut.begin(Object.assign({}, opts || {}, { skip: onSkip }));
      try { return await fn(h); } finally { h.end(); }
    },
    /** Skip whatever is skippable now: every open cutscene, else the conversation on screen. True when consumed. */
    skip() {
      let any = false;
      for (let i = cutStack.length - 1; i >= 0; i--) if (cutStack[i] && cutStack[i].skip()) any = true;
      if (!any && Dlg.runner) { Dlg.skip(); any = true; }
      return any;
    },
    /** A pause in game-loop time (Sign13.after) that resolves at once while a cutscene is skipped, or when one is.
     *  Resolves true when it ran its full length. Use it for the waits inside a scripted sequence. */
    wait(ms) { return cutWait(ms); },
    /** Close every open cutscene (a page reset). */
    clear() { cutStack.slice().forEach(cutEnd); }
  };

  // ---------------------------------------------------------------- phone model
  let running = {};
  const P = S.phone = {
    isOpen: false, enabled: true, stack: [], picker: null, peekUntil: 0, lastFrom: null,
    screens: {},             // add-on screens (systems/signs.js): screens[name] = (lcd, sc) => draws it; lcd = { g, rect, text, glyphs, titleBar, softKeys, wrap, clip, textW, COL, LW, LH }. Extra menu rows: wrap P.items.
    contact(id) { return DATA.contacts.find(c => c.id === id) || { id, name: id.charAt(0).toUpperCase() + id.slice(1) }; },
    /** A text arrives. `from` is a contact id. opts: { thread, silent } */
    receive(from, text, opts) {
      opts = opts || {}; from = String(from).toLowerCase();
      const th = opts.thread || from;
      const reading = P.isOpen && P.screen().name === 'thread' && P.screen().arg === th;
      const msg = { th, from, text, at: st.clock, read: reading ? 1 : 0 };
      st.sms.push(msg); st.flags['contact.' + th] = 1;
      P.lastFrom = th;
      if (!opts.silent) { ui.mount(); ui.buzz(msg); sfx('buzz'); }
      emit('text', msg);
      if (!opts.nosave) S.save();
      return msg;
    },
    /** Eli sends a text. */
    send(to, text, opts) {
      to = String(to).toLowerCase();
      const msg = { th: to, from: 'eli', text, at: st.clock, read: 1 };
      st.sms.push(msg); emit('text', msg); sfx('sent'); if (!(opts && opts.nosave)) S.save(); ui.dirty(); return msg;
    },
    /** Deliver a timed run of texts: an id in Sign13Data.texts or an array of { from, text, delay } (delay in ms
     *  before that text; { from:'eli', to } sends one). Named scripts are delivered once and resume after a reload.
     *  Returns a Promise resolved when the last one has arrived. */
    receiveScript(src, opts) {
      opts = opts || {};
      const id = typeof src === 'string' ? src : null;
      const items = id ? DATA.texts[id] : src;
      if (!Array.isArray(items)) throw new Error('Sign13: unknown text script "' + src + '"');
      const key = id ? 'sms.' + id : null;
      if (id && running[id]) return running[id];
      let k = key && !opts.force ? Math.min(st.flags[key] || 0, items.length) : 0;
      const p = new Promise(resolve => {
        const stepOne = () => {
          if (k >= items.length) { if (id) delete running[id]; resolve(); return; }
          const it = items[k];
          S.after(it.delay || 0, () => {
            if (it.from === 'eli' || it.from === 'me') P.send(it.to || it.thread, it.text, { nosave: true }); else P.receive(it.from, it.text, { thread: it.thread, nosave: true });
            k++; if (key) st.flags[key] = k; S.save(); stepOne();
          });
        };
        stepOne();
      });
      if (id) running[id] = p;
      startLoop();
      return p;
    },
    /** True once every text of a named script has arrived. */
    delivered(id) { const items = DATA.texts[id]; return !!items && (st.flags['sms.' + id] || 0) >= items.length; },
    /** Threads, most recent first: [{ id, name, messages, unread, last }] */
    threads() {
      const by = {}; const order = [];
      st.sms.forEach((m, i) => { let t = by[m.th]; if (!t) { t = by[m.th] = { id: m.th, name: P.contact(m.th).name, messages: [], unread: 0, last: null, _i: 0 }; order.push(t); } t.messages.push(m); if (!m.read) t.unread++; t.last = m; t._i = i; });
      return order.sort((a, b) => b._i - a._i);
    },
    unread() { let n = 0; st.sms.forEach(m => { if (!m.read) n++; }); return n; },
    markRead(th) { let ch = false; st.sms.forEach(m => { if (m.th === th && !m.read) { m.read = 1; ch = true; } }); if (ch) S.save(); return ch; },
    contacts() { return DATA.contacts.filter(c => c.known || st.flags['contact.' + c.id] || st.sms.some(m => m.th === c.id)); },
    /** Places the destination picker lists: [{ id, name, known, here, route:[names of the roads on the way] }] */
    destinations(from) {
      from = from || st.loc;
      return DATA.locations.filter(l => l.kind === 'place').map(l => {
        const r = W.route(from, l.id) || [];
        return { id: l.id, name: l.name, known: W.known(l.id), here: l.id === from, route: r.slice(1, -1).map(id => W.location(id).name), legs: Math.max(0, r.length - 1) };
      });
    },
    screen() { return P.stack[P.stack.length - 1] || { name: 'home', sel: 0 }; },
    push(name, arg) {
      P.stack.push({ name, arg, sel: 0, scroll: null });
      if (name === 'thread') P.markRead(arg);
      if (name === 'dest') P.screen().sel = Math.max(0, P.destList().findIndex(d => d.known && !d.here));
      ui.dirty();
    },
    pop() { if (P.picker && P.screen().name === 'dest') { P.finishPick(null); return; } if (P.stack.length > 1) P.stack.pop(); else P.close(); ui.dirty(); },
    open(screen, arg) {
      if (!P.enabled || Dlg.active || transition || holding) return false;
      ui.mount();
      if (!P.isOpen) { P.isOpen = true; P.stack = [{ name: 'home', sel: 0 }]; sfx('open'); emit('phone', true); }
      if (screen && screen !== 'home') { if (screen === 'thread') P.stack.push({ name: 'threads', sel: 0 }); P.push(screen, arg); }
      startLoop(); ui.phone(); return true;
    },
    close() {
      if (!P.isOpen) return;
      if (P.picker) { const pk = P.picker; P.picker = null; pk.resolve(null); }
      P.isOpen = false; P.stack = []; sfx('close'); emit('phone', false); ui.phone();
    },
    toggle() { if (P.isOpen) P.close(); else P.open(P.unread() ? 'thread' : null, P.unread() ? P.newestUnread() : undefined); },
    newestUnread() { for (let i = st.sms.length - 1; i >= 0; i--) if (!st.sms[i].read) return st.sms[i].th; return null; },
    /** Open the destination picker. opts: { from, only:[ids], title, onPick(location) }.
     *  Returns a Promise resolved with the chosen location object, or null if the player backed out. */
    pickDestination(opts) {
      opts = opts || {};
      return new Promise(resolve => {
        ui.mount();
        if (P.picker) { P.picker.resolve(null); P.picker = null; }
        if (!P.isOpen) { P.isOpen = true; emit('phone', true); sfx('open'); }
        P.picker = { opts, resolve };
        P.stack = [{ name: 'dest', sel: 0, scroll: null }];
        P.screen().sel = Math.max(0, P.destList().findIndex(d => d.known && !d.here));
        startLoop(); ui.phone();
      });
    },
    destList() {
      const o = P.picker ? P.picker.opts : {}; let l = P.destinations(o.from);
      if (o.only) l = l.filter(d => o.only.indexOf(d.id) >= 0).map(d => Object.assign(d, { known: true }));
      return l.filter(d => d.known).concat(l.filter(d => !d.known));          // places Eli knows first, then the locked ones
    },
    finishPick(dest) {
      const pk = P.picker; P.picker = null;
      const loc = dest ? Object.assign({}, W.location(dest.id), { route: dest.route, legs: dest.legs }) : null;
      if (loc) { sfx('ok'); emit('destination', loc); if (pk && pk.opts.onPick) { try { pk.opts.onPick(loc); } catch (err) { report(err); } } }
      P.isOpen = false; P.stack = []; emit('phone', false); ui.phone();
      if (pk) pk.resolve(loc);
    },
    items() {
      const sc = P.screen();
      if (sc.name === 'menu') return [{ id: 'threads', label: 'Messages', icon: 'mail', count: P.unread() }, { id: 'contacts', label: 'Contacts', icon: 'person' }, { id: 'dest', label: 'Go to', icon: 'pin' }, { id: 'save', label: 'Save game', icon: 'disk' }, { id: 'gears', label: 'Gears: ' + (gears() ? 'Manual' : 'Automatic'), icon: 'gear' }];
      if (sc.name === 'threads') return P.threads();
      if (sc.name === 'contacts') return P.contacts();
      if (sc.name === 'dest') return P.destList();
      return [];
    },
    /** Phone navigation: 'up' | 'down' | 'ok' | 'back'. */
    nav(a) {
      if (!P.isOpen) return;
      const sc = P.screen(); const items = P.items(); ui.key(a);
      if (a === 'back') { sfx('tick'); P.pop(); return; }
      if (sc.name === 'thread') { if (a === 'up' || a === 'down') { sc.scroll = (sc.scroll == null ? 1e9 : sc.scroll) + (a === 'up' ? -18 : 18); sc.manual = true; } ui.dirty(); return; }
      if (a === 'up' || a === 'down') {
        if (items.length) { let n = sc.sel; for (let k = 0; k < items.length; k++) { n = (n + (a === 'up' ? -1 : 1) + items.length) % items.length; if (sc.name !== 'dest' || (items[n].known && !items[n].here)) break; } if (n !== sc.sel) sfx('tick'); sc.sel = n; }
        ui.dirty(); return;
      }
      if (a !== 'ok') return;
      sfx('ok');
      if (sc.name === 'home') P.push('menu');
      else if (sc.name === 'menu') { const it = items[sc.sel]; if (it.id === 'save') { S.save(); sc.note = 'Saved ' + T.label(); sc.noteT = 1800; ui.dirty(); } else if (it.id === 'gears') { gears(!gears()); sc.note = gears() ? 'Manual: Q and E' : 'Automatic'; sc.noteT = 1800; ui.dirty(); } else P.push(it.id); }
      else if (sc.name === 'threads') { if (items[sc.sel]) P.push('thread', items[sc.sel].id); }
      else if (sc.name === 'contacts') { if (items[sc.sel]) P.push('contact', items[sc.sel].id); }
      else if (sc.name === 'contact') { if (st.sms.some(m => m.th === sc.arg)) P.push('thread', sc.arg); }
      else if (sc.name === 'dest') { const d = items[sc.sel]; if (d && d.known && !d.here) { if (!P.picker) P.picker = { opts: {}, resolve() {} }; P.finishPick(d); } }
    }
  };

  // ---------------------------------------------------------------- input (keyboard + gamepad, edge detected)
  const KEYS = {
    KeyE: 'advance', Space: 'advance', Enter: 'advance', NumpadEnter: 'advance',
    Tab: 'phone', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
    Backspace: 'back', Escape: 'back', KeyQ: 'back', KeyX: 'skip'
  };
  const PAD = { 0: 'advance', 1: 'back', 3: 'phone', 9: 'skip', 12: 'up', 13: 'down', 14: 'left', 15: 'right' };
  const HOLD_MS = 550;      // kept for pages that read it; a single tap of a skip key now skips (SKIP_KEYS / SKIP_PAD)
  const SKIP_KEYS = { Escape: 1, KeyX: 1 };          // tap to skip a cutscene or the whole conversation
  const SKIP_PAD = { 1: 1, 9: 1 };                   // pad B and Start
  const inputListeners = {};
  const input = S.input = {
    device: 'keys',          // 'keys' or 'pad': which one was used last (the hints follow it)
    hold: 0, holding: false, padPrev: {}, stickPrev: 0, gestured: false,
    /** Listen for an action ('advance','phone','up','down','left','right','back','skip') while Sign13 is NOT busy. */
    on(action, fn) { (inputListeners[action] = inputListeners[action] || []).push(fn); },
    /** Feed an action in by hand (tests, on-screen buttons). */
    inject(action) { return route(action, 'inject'); },
    clearHold() { input.hold = 0; input.holding = false; },
    poll(dt) {
      input.hold = 0;
      const nav = root.navigator; if (!nav || !nav.getGamepads) return;
      let g = null; try { const pads = nav.getGamepads(); for (let i = 0; i < pads.length; i++) if (pads[i] && pads[i].connected) { g = pads[i]; break; } } catch (err) { return; }
      if (!g) return;
      for (const b in PAD) {
        const down = !!(g.buttons[b] && g.buttons[b].pressed); const was = !!input.padPrev[b]; input.padPrev[b] = down;
        if (down && !was) { input.device = 'pad'; input.gestured = true; if (!(SKIP_PAD[b] && !P.isOpen && (Cut.active || Dlg.active) && Cut.skip())) route(PAD[b], 'pad'); }
      }
      const sy = g.axes && Math.abs(g.axes[1]) > 0.6 ? Math.sign(g.axes[1]) : 0;
      if (sy !== input.stickPrev) { input.stickPrev = sy; if (sy && P.isOpen) route(sy < 0 ? 'up' : 'down', 'pad'); }
    }
  };
  // Returns true when Sign13 consumed the action (the scene must not also act on it).
  function route(action, src) {
    if (!action) return false;
    if (transition) return true;
    if (Cut.active && !P.isOpen && (action === 'skip' || action === 'back')) {   // an open phone keeps its own back key
          // a cutscene takes the skip keys (keys: only Esc and X, see onKeyDown)
      if (src !== 'keys') Cut.skip();
      return true;
    }
    if (Dlg.walking && (action === 'skip' || action === 'back' && src !== 'keys')) { Dlg.skip(); return true; }   // fun-walktalk
    if (Dlg.active && !Dlg.walking) {
      if (action === 'advance') Dlg.advance();
      else if (action === 'skip' || action === 'back' && src !== 'keys') Dlg.skip();    // keys: only Esc and X skip (see onKeyDown), not Q or Backspace
      return true;
    }
    if (P.isOpen) {
      if (action === 'phone') P.close();
      else if (action === 'advance' || action === 'right') P.nav('ok');
      else if (action === 'back' || action === 'left' || action === 'skip') P.nav('back');
      else P.nav(action);
      return true;
    }
    if (action === 'phone' && P.enabled && uiReady) { P.toggle(); return true; }
    const a = inputListeners[action]; if (a) a.slice().forEach(fn => { try { fn(action); } catch (err) { report(err); } });
    return false;
  }
  function typing(e) { const t = e.target; return !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable); }
  function onKeyDown(e) {
    if (typing(e) || e.ctrlKey || e.metaKey || e.altKey) return;
    const action = KEYS[e.code]; if (!action) return;
    input.gestured = true; input.device = 'keys';
    const wasBusy = S.busy;
    if (e.repeat) { if (wasBusy || e.code === 'Tab' || input.skipKey === e.code) { e.preventDefault(); e.stopImmediatePropagation(); } return; }
    if (SKIP_KEYS[e.code] && !P.isOpen && (Cut.active || Dlg.active)) {   // one tap skips: the cutscene (and its lines), or the whole conversation
      input.skipKey = e.code; Cut.skip(); e.preventDefault(); e.stopImmediatePropagation(); return;
    }
    if (Dlg.walking && !Cut.active && (e.code === 'Enter' || e.code === 'NumpadEnter')) { Dlg.advance(); e.preventDefault(); e.stopImmediatePropagation(); return; }   // fun-walktalk: E, Space, WASD stay the scene's
    const used = route(action, 'keys');
    // While a dialogue or the phone is up the scene never sees these keys; otherwise only Tab is taken.
    if (used || wasBusy) { e.preventDefault(); e.stopImmediatePropagation(); }
  }
  function onKeyUp(e) { if (input.skipKey === e.code) input.skipKey = null; }   // keyup is never swallowed, so scenes do not get stuck keys
  S._keys = { down: onKeyDown, up: onKeyUp };   // tests   // keyup is never swallowed, so scenes do not get stuck keys

  // ---------------------------------------------------------------- sound (tiny synth, no assets)
  let actx = null;
  function tone(f, t0, dur, type, vol, f2) {
    const o = actx.createOscillator(); const g = actx.createGain(); o.type = type || 'square'; o.frequency.setValueAtTime(f, t0);
    if (f2) o.frequency.linearRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(actx.destination); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  function sfx(name) {
    if (!cfg.sound || !doc || !input.gestured) return;
    try {
      if (!actx) { const AC = root.AudioContext || root.webkitAudioContext; if (!AC) return; actx = new AC(); }
      if (actx.state === 'suspended') actx.resume();
      const t = actx.currentTime;
      if (name === 'type') tone(1250, t, 0.018, 'square', 0.012);
      else if (name === 'next') tone(660, t, 0.05, 'triangle', 0.05, 880);
      else if (name === 'tick') tone(1500, t, 0.02, 'square', 0.02);
      else if (name === 'ok') { tone(988, t, 0.05, 'square', 0.025); tone(1319, t + 0.05, 0.07, 'square', 0.025); }
      else if (name === 'open') tone(520, t, 0.07, 'triangle', 0.05, 780);
      else if (name === 'close') tone(780, t, 0.07, 'triangle', 0.05, 520);
      else if (name === 'sent') tone(1047, t, 0.09, 'sine', 0.04, 1568);
      else if (name === 'buzz') { for (let i = 0; i < 2; i++) tone(92, t + i * 0.33, 0.24, 'sawtooth', 0.07); tone(1568, t + 0.02, 0.08, 'sine', 0.035); tone(2093, t + 0.12, 0.12, 'sine', 0.035); }
    } catch (err) { /* audio is optional */ }
  }
  S.sfx = sfx;

  // ---------------------------------------------------------------- pixel font for the phone's LCD (own design, 5 px wide, 7 tall + 2 descender rows)
  const FONT_SRC = [
    'A .###. #...# #...# ##### #...# #...# #...#', 'B ####. #...# #...# ####. #...# #...# ####.', 'C .###. #...# #.... #.... #.... #...# .###.',
    'D ####. #...# #...# #...# #...# #...# ####.', 'E #### #... #... ###. #... #... ####', 'F #### #... #... ###. #... #... #...',
    'G .###. #...# #.... #.### #...# #...# .####', 'H #...# #...# #...# ##### #...# #...# #...#', 'I ### .#. .#. .#. .#. .#. ###',
    'J ..## ...# ...# ...# ...# #..# .##.', 'K #...# #..#. #.#.. ##... #.#.. #..#. #...#', 'L #... #... #... #... #... #... ####',
    'M #...# ##.## #.#.# #.#.# #...# #...# #...#', 'N #...# ##..# #.#.# #..## #...# #...# #...#', 'O .###. #...# #...# #...# #...# #...# .###.',
    'P ####. #...# #...# ####. #.... #.... #....', 'Q .###. #...# #...# #...# #.#.# #..#. .##.#', 'R ####. #...# #...# ####. #.#.. #..#. #...#',
    'S .#### #.... #.... .###. ....# ....# ####.', 'T ##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..', 'U #...# #...# #...# #...# #...# #...# .###.',
    'V #...# #...# #...# #...# #...# .#.#. ..#..', 'W #...# #...# #...# #.#.# #.#.# ##.## #...#', 'X #...# #...# .#.#. ..#.. .#.#. #...# #...#',
    'Y #...# #...# .#.#. ..#.. ..#.. ..#.. ..#..', 'Z ##### ....# ...#. ..#.. .#... #.... #####',
    'a ..... ..... .###. ....# .#### #...# .####', 'b #.... #.... ####. #...# #...# #...# ####.', 'c .... .... .### #... #... #... .###',
    'd ....# ....# .#### #...# #...# #...# .####', 'e ..... ..... .###. #...# ##### #.... .###.', 'f ..## .#.. ###. .#.. .#.. .#.. .#..',
    'g ..... ..... .#### #...# #...# #...# .#### ....# .###.', 'h #.... #.... ####. #...# #...# #...# #...#', 'i # . # # # # #',
    'j ..# ... ..# ..# ..# ..# ..# ..# ##.', 'k #... #... #..# #.#. ##.. #.#. #..#', 'l # # # # # # #',
    'm ..... ..... ##.#. #.#.# #.#.# #.#.# #.#.#', 'n ..... ..... ####. #...# #...# #...# #...#', 'o ..... ..... .###. #...# #...# #...# .###.',
    'p ..... ..... ####. #...# #...# #...# ####. #.... #....', 'q ..... ..... .#### #...# #...# #...# .#### ....# ....#', 'r .... .... #.## ##.. #... #... #...',
    's .... .... .### #... .##. ...# ###.', 't .#.. .#.. ###. .#.. .#.. .#.. ..##', 'u ..... ..... #...# #...# #...# #...# .####',
    'v ..... ..... #...# #...# #...# .#.#. ..#..', 'w ..... ..... #...# #...# #.#.# #.#.# .#.#.', 'x ..... ..... #...# .#.#. ..#.. .#.#. #...#',
    'y ..... ..... #...# #...# #...# #...# .#### ....# .###.', 'z ..... ..... ##### ...#. ..#.. .#... #####',
    '0 .###. #...# #..## #.#.# ##..# #...# .###.', '1 ..#.. .##.. ..#.. ..#.. ..#.. ..#.. .###.', '2 .###. #...# ....# ...#. ..#.. .#... #####',
    '3 .###. #...# ....# ..##. ....# #...# .###.', '4 ...#. ..##. .#.#. #..#. ##### ...#. ...#.', '5 ##### #.... ####. ....# ....# #...# .###.',
    '6 ..##. .#... #.... ####. #...# #...# .###.', '7 ##### ....# ...#. ..#.. .#... .#... .#...', '8 .###. #...# #...# .###. #...# #...# .###.',
    '9 .###. #...# #...# .#### ....# ...#. .##..',
    '! # # # # # . #', '" #.# #.# ... ... ... ... ...', '# .#.#. .#.#. ##### .#.#. ##### .#.#. .#.#.', '$ ..#.. .#### #.#.. .###. ..#.# ####. ..#..',
    '% ##..# ##..# ...#. ..#.. .#... #..## #..##', '& .##.. #..#. #.#.. .#... #.#.# #..#. .##.#', "' # # . . . . .", '( .# #. #. #. #. #. .#', ') #. .# .# .# .# .# #.',
    '* ..... #.#.# .###. ##### .###. #.#.# .....', '+ ..... ..#.. ..#.. ##### ..#.. ..#.. .....', ', .. .. .. .. .. .# .# #.', '- .... .... .... #### .... .... ....',
    '. . . . . . . #', '/ ....# ....# ...#. ..#.. .#... #.... #....', ': . . # . . # .', '; .. .. .# .. .. .# .# #.', '< ...# ..#. .#.. #... .#.. ..#. ...#',
    '= ..... ..... ##### ..... ##### ..... .....', '> #... .#.. ..#. ...# ..#. .#.. #...', '? .###. #...# ....# ...#. ..#.. ..... ..#..',
    '@ .###. #...# #.### #.#.# #.### #.... .####', '[ ## #. #. #. #. #. ##', '] ## .# .# .# .# .# ##', '_ ..... ..... ..... ..... ..... ..... #####',
    '| # # # # # # #', '~ ..... ..... .#... #.#.# ...#. ..... .....', '\u00b7 . . . # . . .'
  ];
  const GLYPH = { ' ': { w: 3, rows: [] } };
  FONT_SRC.forEach(line => { const rows = line.slice(2).split(' '); GLYPH[line[0]] = { w: rows[0].length, rows }; });
  const ICONS = {
    mail: ['#########', '##.....##', '#.#...#.#', '#..#.#..#', '#...#...#', '#.......#', '#########'],
    person: ['...###...', '..#####..', '..#####..', '...###...', '.#######.', '#########', '#########'],
    pin: ['..#####..', '.##...##.', '.#..#..#.', '.##...##.', '..#####..', '...###...', '....#....'],
    disk: ['########.', '#.####.##', '#.####..#', '#.......#', '#.#####.#', '#.#...#.#', '#########'],
    here: ['.........', '...###...', '..#####..', '..#####..', '..#####..', '...###...', '.........'],
    gear: ['...#.#...', '.#######.', '.##...##.', '###.#.###', '.##...##.', '.#######.', '...#.#...'],
    lock: ['..###..', '.#...#.', '.#...#.', '#######', '###.###', '###.###', '#######'],
    up: ['..#..', '.###.', '#####'], down: ['#####', '.###.', '..#..'], right: ['#..', '##.', '###', '##.', '#..']
  };
  function norm(s) { return String(s).replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\u2026/g, '...').replace(/[\u2013\u2014\u2212]/g, '-'); }
  function textW(s, bold) { s = norm(s); let w = 0; for (const ch of s) w += (GLYPH[ch] || GLYPH['?']).w + 1 + (bold ? 1 : 0); return Math.max(0, w - 1); }
  function wrap(s, maxW, bold) {
    const out = []; let line = '';
    norm(s).split(' ').forEach(word => {
      const t = line ? line + ' ' + word : word;
      if (textW(t, bold) <= maxW || !line) line = t; else { out.push(line); line = word; }
      while (textW(line, bold) > maxW && line.length > 1) { let n = line.length - 1; while (n > 1 && textW(line.slice(0, n), bold) > maxW) n--; out.push(line.slice(0, n)); line = line.slice(n); }
    });
    if (line) out.push(line); return out;
  }
  function clip(s, maxW, bold) { s = norm(s); if (textW(s, bold) <= maxW) return s; while (s.length > 1 && textW(s + '..', bold) > maxW) s = s.slice(0, -1); return s.replace(/\s+$/, '') + '..'; }
  S._font = { GLYPH, textW, wrap, clip };

  // ---------------------------------------------------------------- UI
  let uiReady = false;
  const LW = 120, LH = 148;                 // the phone's LCD, in its own pixels
  const el = {};
  const ui = {
    mount() {
      if (uiReady || !doc || !doc.body) return uiReady;
      const style = doc.createElement('style'); style.id = 'sign13-css'; style.textContent = CSS.replace(/(-?[\d.]+)U\b/g, 'calc(var(--s13u)*$1)').replace(/(-?[\d.]+)P\b/g, 'calc(var(--s13p)*$1)');
      doc.head.appendChild(style);
      const host = cfg.mount || doc.getElementById('stage') || doc.querySelector('body > main') || doc.body;
      const r = el.root = doc.createElement('div'); r.className = 's13'; r.innerHTML = HTML; host.appendChild(r);
      ['obj', 'dlg', 'bars', 'ph', 'hint', 'fade', 'card'].forEach(k => { el[k] = r.querySelector('.s13-' + k); });
      el.objText = el.obj.querySelector('b'); el.name = r.querySelector('.s13-dlg-name'); el.nameText = el.name.querySelector('span');
      el.shown = r.querySelector('.s13-dlg-shown'); el.rest = r.querySelector('.s13-dlg-rest'); el.keysHint = r.querySelector('.s13-dlg-keys');
      el.skipBar = r.querySelector('.s13-dlg-skip i'); el.skip = r.querySelector('.s13-skip'); el.badge = el.hint.querySelector('.s13-badge'); el.hintKey = el.hint.querySelector('kbd');
      el.screen = r.querySelector('.s13-ph-lcd'); el.lcd = doc.createElement('canvas'); el.lcd.width = LW; el.lcd.height = LH;
      el.host = host;
      const size = () => {
        const w = host === doc.body ? Math.min(root.innerWidth, root.innerHeight * 16 / 9) : host.clientWidth;
        const dpr = root.devicePixelRatio || 1;
        const k = Math.max(1, Math.round(w * dpr / 700));          // whole device pixels per LCD pixel, so the pixel font stays crisp
        r.style.setProperty('--s13u', (w / 100) + 'px'); r.style.setProperty('--s13p', (k / dpr) + 'px');
        if (el.screen.width !== LW * k) { el.screen.width = LW * k; el.screen.height = LH * k; }
        ui.k = k; ui.dirty();
      };
      size(); root.addEventListener('resize', size); if (root.ResizeObserver && host !== doc.body) new root.ResizeObserver(size).observe(host);
      root.addEventListener('keydown', onKeyDown, true); root.addEventListener('keyup', onKeyUp, true);
      root.addEventListener('pointerdown', () => { input.gestured = true; }, true);
      root.addEventListener('pageshow', e => { if (e.persisted) { transition = false; ui.fade(false); } });
      el.dlg.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); input.device = 'keys'; route('advance', 'pointer'); });
      el.skip.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); Cut.skip(); });
      el.hint.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); route('phone', 'pointer'); });
      el.ph.addEventListener('pointerdown', e => { e.stopPropagation(); const k = e.target.getAttribute && e.target.getAttribute('data-k'); if (k) { e.preventDefault(); route(k === 'ok' ? 'advance' : k, 'pointer'); } });
      el.screen.addEventListener('pointerdown', e => {
        const b = el.screen.getBoundingClientRect(); const x = (e.clientX - b.left) / b.width * LW, y = (e.clientY - b.top) / b.height * LH;
        for (const h of ui.hits) if (x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h) { h.fn(); break; }
      });
      uiReady = true; ui.refresh(); return true;
    },
    k: 2, hits: [], lcdDirty: true, peekMsg: null, banner: null, bannerT: 0, keyT: 0,
    dirty() { ui.lcdDirty = true; },
    refresh() { if (!uiReady) return; ui.objective(); ui.phone(); ui.dialogue(); },
    black(on) { if (!uiReady) return; el.fade.style.transition = 'none'; el.fade.classList.toggle('on', !!on); void el.fade.offsetWidth; el.fade.style.transition = ''; },
    fade(on, ms) {
      if (!ui.mount()) return Promise.resolve();
      ms = ms == null ? cfg.fadeMs : ms;
      el.fade.style.transitionDuration = ms + 'ms'; el.fade.classList.toggle('on', !!on);
      return new Promise(res => root.setTimeout(res, ms + 40));
    },
    card(c, ms) {
      if (!ui.mount()) return Promise.resolve();
      el.card.innerHTML = '<div class="d"></div><div class="r"></div><div class="t"></div><div class="r"></div><div class="c"></div><div class="n"></div>';
      const q = s => el.card.querySelector(s);
      q('.d').textContent = c.date || ''; q('.t').textContent = c.title || ''; q('.c').textContent = c.sub || ''; q('.n').textContent = c.note || '';
      el.card.classList.add('on'); root.clearTimeout(ui.cardT);
      return new Promise(res => { ui.cardT = root.setTimeout(() => { el.card.classList.remove('on'); root.setTimeout(res, 450); }, ms || 2200); });
    },
    closing(on) { if (uiReady) el.root.classList.toggle('s13-end', on); },
    closingCard(end, next) {
      if (!uiReady) return; root.clearTimeout(ui.cardT);
      el.card.innerHTML = '<div class="d"></div><div class="r"></div><div class="t"></div><div class="r"></div><div class="c"></div><div class="b"><b data-end="again"></b><b data-end="menu"></b></div><div class="k"></div>';
      const q = s => el.card.querySelector(s);
      q('.d').textContent = end.date || ''; q('.t').textContent = end.title; q('.c').textContent = end.sub || ''; q('[data-end=again]').textContent = 'Enter \u00b7 ' + (next ? end.nextLabel || 'go on' : 'play again'); q('[data-end=menu]').textContent = 'Esc \u00b7 all scenes'; q('.k').textContent = end.credit || '';
      el.card.classList.add('on');
    },
    objective(flash) {
      if (!uiReady) return;
      const text = M.objective();
      if (!text || Dlg.active && Dlg.current && Dlg.current.letterbox) { el.obj.classList.remove('on'); if (!text) ui.objShown = ''; return; }
      el.obj.classList.add('on');
      if (text !== ui.objShown) {
        ui.objShown = text; el.objText.textContent = text;
        if (flash) { el.obj.classList.remove('flash'); void el.obj.offsetWidth; el.obj.classList.add('flash'); }
      }
    },
    dialogue() {
      if (!uiReady) return;
      ui.skipHint();
      const job = Dlg.current; const on = !!Dlg.runner;
      el.bars.classList.toggle('on', on && !!job.letterbox); el.dlg.classList.toggle('walk', on && !!job.opts.walk);
      el.root.classList.toggle('s13-talking', on);
      if (!on) { el.dlg.classList.remove('on'); ui.dlgLine = -1; ui.dlgKey = ''; }
      ui.objective(); ui.phone();
    },
    /** The small "Esc Skip" tag, shown while a cutscene runs or a conversation is up with its box hidden (the box has its own). */
    skipHint() {
      if (!uiReady) return;
      const cut = Cut.active && !Cut.skipping && cutStack.some(h => h.skippable);
      const on = cut && !ui.dlgOn || !Cut.active && Dlg.active && !ui.dlgOn && !!Dlg.runner && !Dlg.runner.skipped;
      const pad = input.device === 'pad';
      if (ui.skipDev !== pad) { ui.skipDev = pad; el.skip.innerHTML = pad ? '<kbd class="r">B</kbd> Skip' : '<kbd>Esc</kbd> Skip'; }
      el.skip.classList.toggle('on', !!on);
    },
    dlgFrame() {
      const r = Dlg.runner; if (!r) { if (ui.dlgOn) { ui.dlgOn = false; ui.skipHint(); } return; }
      const v = r.view();
      const visible = v.state === 'typing' || v.state === 'wait' || (v.state === 'pause' && v.line.pause < 350);
      el.dlg.classList.toggle('on', visible);
      if ((v.state === 'typing' || v.state === 'wait') && ui.dlgLine !== v.index) {
        ui.dlgLine = v.index;
        el.dlg.classList.toggle('narr', !v.who);
        el.nameText.textContent = v.who || '';
        el.dlg.style.setProperty('--c', Dlg.color(v.who));
        el.dlg.classList.remove('pop'); void el.dlg.offsetWidth; el.dlg.classList.add('pop');
      }
      if (v.state === 'typing' || v.state === 'wait') {
        const key = v.index + ':' + v.shown; if (ui.dlgKey !== key) { ui.dlgKey = key; el.shown.textContent = v.text.slice(0, v.shown); el.rest.textContent = v.text.slice(v.shown); }
      }
      el.dlg.classList.toggle('wait', v.state === 'wait');
      const pad = input.device === 'pad';
      const hk = (pad ? 1 : 0) + (Dlg.walking ? 2 : 0);
      if (ui.hintDev !== hk) { ui.hintDev = hk; el.keysHint.innerHTML = Dlg.walking ? (pad ? '<kbd class="r">B</kbd> Skip' : '<kbd>Enter</kbd> Next <kbd>Esc</kbd> Skip') : pad ? '<kbd class="r">A</kbd> Next <kbd class="r">B</kbd> Skip' : '<kbd>E</kbd> Next <kbd>Esc</kbd> Skip'; }
      if (ui.dlgOn !== visible) { ui.dlgOn = visible; ui.skipHint(); }
    },
    phone() {
      if (!uiReady) return;
      const peek = !P.isOpen && ui.peekMsg && P.peekUntil > 0 && !Dlg.active;
      el.ph.classList.toggle('open', P.isOpen); el.ph.classList.toggle('peek', !!peek);
      el.hint.classList.toggle('on', P.enabled && !P.isOpen && !peek && !transition && !Dlg.active && !Cut.active);   // the Esc Skip tag takes its corner during a cutscene
      const n = P.unread(); el.badge.textContent = n > 9 ? '9+' : String(n); el.hint.classList.toggle('unread', n > 0);
      ui.dirty();
    },
    buzz(msg) {
      if (!uiReady) return;
      ui.peekMsg = msg;
      if (P.isOpen) { ui.banner = msg; ui.bannerT = 2600; }
      else if (!Dlg.active && !transition) P.peekUntil = 3400;
      el.ph.classList.remove('buzz'); el.hint.classList.remove('buzz'); void el.ph.offsetWidth; el.ph.classList.add('buzz'); el.hint.classList.add('buzz');
      ui.phone();
    },
    key(a) { if (!uiReady) return; const k = el.ph.querySelector('[data-k="' + a + '"]'); if (k) { k.classList.add('down'); root.setTimeout(() => k.classList.remove('down'), 130); } },
    frame(dt) {
      if (!uiReady) return;
      ui.dlgFrame();
      if (P.peekUntil > 0 && ui.lastTalk !== !!Dlg.active) { ui.lastTalk = !!Dlg.active; ui.phone(); }        // the phone goes down while somebody is talking to him, and comes back after
      if (P.peekUntil > 0 && !Dlg.active) { P.peekUntil -= dt; if (P.peekUntil <= 0 || P.isOpen) { P.peekUntil = 0; ui.phone(); } }
      if (ui.bannerT > 0) { ui.bannerT -= dt; if (ui.bannerT <= 0) ui.banner = null; ui.dirty(); }
      const sc = P.screen(); if (sc.noteT > 0) { sc.noteT -= dt; if (sc.noteT <= 0) sc.note = null; ui.dirty(); }
      const minute = Math.floor(st.clock); if (minute !== ui.lastMinute) { ui.lastMinute = minute; ui.dirty(); }
      ui.objT = (ui.objT || 0) + dt; if (ui.objT > 200) { ui.objT = 0; ui.objective(true); }
      const tr = transition; if (tr !== ui.lastTr) { ui.lastTr = tr; ui.phone(); }
      if (ui.hintPad !== (input.device === 'pad')) { ui.hintPad = input.device === 'pad'; el.hintKey.textContent = ui.hintPad ? 'Y' : 'Tab'; el.hintKey.classList.toggle('r', ui.hintPad); }
      if ((P.isOpen || P.peekUntil > 0) && ui.lcdDirty) { ui.lcdDirty = false; drawLCD(); }
    }
  };
  S.ui = { card: (c, ms) => ui.card(c, ms), fade: (on, ms) => ui.fade(on, ms), mount: () => ui.mount(), dirty: () => ui.dirty() };   // dirty: economy (24 Dec), a phone screen redraws when its picture has loaded

  // ------------------------------------------------ LCD drawing (LW x LH pixels, then blown up by whole pixels)
  const COL = { bg0: '#070d24', bg1: '#0e1b48', text: '#eee6d0', dim: '#7c8ab8', gold: '#d2ab52', goldHi: '#f3d98a', ink: '#0a0f24', bar: '#050918', line: '#27376f', bubble: '#1a2a63', mine: '#5a4a1e', red: '#d8443c', green: '#5ec26a' };
  let g = null;
  function rect(x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }
  function glyphs(rows, x, y, c, s) { s = s || 1; g.fillStyle = c; for (let r = 0; r < rows.length; r++) { const row = rows[r]; for (let i = 0; i < row.length; i++) if (row[i] === '#') g.fillRect(x + i * s, y + r * s, s, s); } }
  // o.bold spaces the letters one pixel wider; a 5 px font has no room for a true bold
  function text(str, x, y, c, o) {
    o = o || {}; str = norm(str); const s = o.scale || 1; const w = textW(str, o.bold) * s;
    if (o.align === 'right') x -= w; else if (o.align === 'center') x -= Math.round(w / 2);
    for (const ch of str) { const gl = GLYPH[ch] || GLYPH['?']; glyphs(gl.rows, x, y, c, s); x += (gl.w + 1 + (o.bold ? 1 : 0)) * s; }
    return w;
  }
  function hgrad(y0, y1, a, b) { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, y0, LW, y1 - y0); }
  function hit(x, y, w, h, fn) { ui.hits.push({ x, y, w, h, fn }); }
  function statusBar() {
    rect(0, 0, LW, 10, COL.bar);
    for (let i = 0; i < 4; i++) rect(3 + i * 3, 7 - i * 2, 2, 1 + i * 2, COL.text);
    if (P.unread()) glyphs(ICONS.mail, 19, 1, COL.gold);
    text(T.label(), LW / 2 + 4, 1, COL.text, { align: 'center' });
    rect(LW - 17, 2, 13, 6, COL.text); rect(LW - 16, 3, 11, 4, COL.bar); rect(LW - 4, 4, 1, 2, COL.text);
    for (let i = 0; i < 3; i++) rect(LW - 15 + i * 3, 4, 2, 2, COL.green);
    rect(0, 10, LW, 1, COL.line);
  }
  function titleBar(t) { hgrad(11, 23, COL.goldHi, COL.gold); rect(0, 23, LW, 1, '#6b5220'); text(t.toUpperCase(), LW / 2, 14, COL.ink, { align: 'center', bold: true }); }
  function softKeys(l, r) {
    rect(0, LH - 12, LW, 12, COL.bar); rect(0, LH - 13, LW, 1, COL.line);
    if (l) text(l, 4, LH - 9, COL.goldHi, { bold: true }); if (r) text(r, LW - 4, LH - 9, COL.text, { align: 'right' });
    hit(0, LH - 13, LW / 2, 13, () => route('advance', 'pointer')); hit(LW / 2, LH - 13, LW / 2, 13, () => route('back', 'pointer'));
  }
  function listRow(i, y, h, sel, fn) {
    if (sel) { const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, COL.goldHi); gr.addColorStop(1, COL.gold); g.fillStyle = gr; g.fillRect(1, y, LW - 2, h); rect(1, y + h - 1, LW - 2, 1, '#8a6a26'); }
    hit(0, y, LW, h, fn);
  }
  function scrollMarks(top, bottom, more0, more1) { if (more0) glyphs(ICONS.up, LW - 8, top, COL.dim); if (more1) glyphs(ICONS.down, LW - 8, bottom - 3, COL.dim); }
  function wallpaper() {
    const gr = g.createLinearGradient(0, 11, 0, LH - 13); gr.addColorStop(0, '#050a22'); gr.addColorStop(0.55, '#10226a'); gr.addColorStop(1, '#2a1d5c'); g.fillStyle = gr; g.fillRect(0, 11, LW, LH - 24);
    let seed = 13; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < 46; i++) { const x = Math.floor(rnd() * LW), y = 12 + Math.floor(rnd() * 84), b = rnd(); rect(x, y, 1, 1, b > 0.8 ? '#ffffff' : b > 0.4 ? '#8fa2e8' : '#4a5aa8'); }
    if (!P.unread()) {
      // the thirteenth sign: a bowl crossed by a wave, as a faint mark in the sky
      const cx = LW / 2, cy = 92; g.fillStyle = 'rgba(226,190,104,.7)';
      for (let a = 0; a <= 90; a++) { const t = a / 90 * Math.PI; g.fillRect(Math.round(cx - Math.cos(t) * 12), Math.round(cy + Math.sin(t) * 14), 1, 1); }
      for (let y = -13; y < 0; y++) { g.fillRect(cx - 12, cy + y, 1, 1); g.fillRect(cx + 12, cy + y, 1, 1); }
      for (let x = -21; x <= 21; x++) g.fillRect(cx + x, Math.round(cy - 6 - Math.sin(x / 21 * Math.PI) * 3), 1, 1);
    }
    // ridge line
    g.fillStyle = '#040816'; for (let x = 0; x < LW; x++) { const h = 9 + Math.round(5 * Math.sin(x * 0.07) + 3 * Math.sin(x * 0.19 + 1) + 2 * Math.sin(x * 0.43)); g.fillRect(x, LH - 13 - h, 1, h); }
  }
  function drawHome() {
    wallpaper();
    const lab = T.label(); const parts = lab.split(' ');
    const w = textW(parts[0]) * 3; const x = Math.round((LW - w - 12) / 2);
    text(parts[0], x + 1, 33, '#02040c', { scale: 3 }); text(parts[0], x, 32, COL.text, { scale: 3 });
    text(parts[1], x + w + 3, 46, COL.goldHi, { bold: true });
    text(T.dayLabel(), LW / 2, 59, COL.dim, { align: 'center' });
    const n = P.unread();
    if (n) { rect(14, 72, LW - 28, 15, 'rgba(5,9,24,.82)'); rect(14, 72, LW - 28, 1, COL.gold); rect(14, 86, LW - 28, 1, COL.gold); glyphs(ICONS.mail, 20, 76, COL.goldHi); text(n + (n === 1 ? ' new message' : ' new messages'), 33, 76, COL.text); hit(14, 72, LW - 28, 15, () => { P.push('threads'); P.push('thread', P.newestUnread() || P.threads()[0].id); }); }
    const hn = P.homeNote && P.homeNote(); if (hn) { const hy = n ? 92 : 74; rect(10, hy, LW - 20, 13, 'rgba(5,9,24,.7)'); text(clip(hn, LW - 24), LW / 2, hy + 3, COL.goldHi, { align: 'center' }); }   // activities: "Free until 6:00 PM" (systems/play13.js)
    softKeys('Menu', 'Close');
  }
  function drawMenu(sc) {
    titleBar('Menu'); const items = P.items(), pitch = items.length > 6 ? 15 : 17;   // seven rows (add-on screens: Signs, Favours) still clear the soft keys
    // economy (24 Dec): more than seven rows scroll, seven at a time, the selected one kept in view
    const per = 7, top = items.length > per ? Math.max(0, Math.min(sc.sel - 3, items.length - per)) : 0;
    if (items.length > per) scrollMarks(27, 27 + per * pitch, top > 0, top + per < items.length);
    items.forEach((it, i) => {
      if (i < top || i >= top + per) return;
      const y = 27 + (i - top) * pitch; const sel = i === sc.sel; listRow(i, y, pitch - 1, sel, () => { sc.sel = i; P.nav('ok'); });
      glyphs(ICONS[it.icon] || it.glyph || ICONS.here, 6, y + 4, sel ? COL.ink : COL.gold); text(it.label, 21, y + 4, sel ? COL.ink : COL.text, { bold: sel });
      if (it.count) { const cw = textW(String(it.count)) + 6; rect(LW - 8 - cw, y + 3, cw, 10, COL.red); text(String(it.count), LW - 5 - cw, y + 4, '#fff'); }
    });
    const ny = Math.min(LH - 30, Math.max(104, 31 + items.length * pitch));
    if (sc.note) { rect(10, ny, LW - 20, 15, COL.bar); rect(10, ny, LW - 20, 1, COL.gold); rect(10, ny + 14, LW - 20, 1, COL.gold); text(sc.note, LW / 2, ny + 4, COL.goldHi, { align: 'center' }); }
    softKeys('Select', 'Back');
  }
  function drawThreads(sc) {
    titleBar('Messages'); const items = P.items();
    if (!items.length) text('No messages', LW / 2, 60, COL.dim, { align: 'center' });
    const per = 5; const top = Math.max(0, Math.min(sc.sel - 2, items.length - per));
    for (let i = top; i < Math.min(items.length, top + per); i++) {
      const t = items[i]; const y = 25 + (i - top) * 22; const sel = i === sc.sel; listRow(i, y, 21, sel, () => { sc.sel = i; P.nav('ok'); });
      if (t.unread) glyphs(ICONS.mail, 4, y + 3, sel ? COL.ink : COL.goldHi);
      text(t.name, t.unread ? 16 : 5, y + 3, sel ? COL.ink : COL.text, { bold: true });
      text(T.label(t.last.at).replace(' ', '').toLowerCase().replace('m', ''), LW - 5, y + 3, sel ? '#4a3a12' : COL.dim, { align: 'right' });
      text(clip((t.last.from === 'eli' ? 'You: ' : '') + t.last.text, LW - 12), 5, y + 12, sel ? '#3a2d0c' : COL.dim);
      if (!sel) rect(4, y + 21, LW - 8, 1, '#16224f');
    }
    scrollMarks(26, LH - 15, top > 0, top + per < items.length);
    softKeys(items.length ? 'Open' : '', 'Back');
  }
  function drawThread(sc) {
    const th = sc.arg; titleBar(P.contact(th).name);
    const msgs = st.sms.filter(m => m.th === th); const blocks = []; let y = 0; let lastAt = -1e9, lastFrom = null;
    msgs.forEach(m => {
      if (m.at - lastAt >= 2 || lastFrom === null) { blocks.push({ kind: 'time', y: y + 2, h: 11, label: T.label(m.at) }); y += 13; }
      let lines = wrap(m.text, 84); if (!lines.length) lines = ['']; const w = Math.max.apply(null, lines.map(l => textW(l))) + 8; const h = lines.length * 9 + 5;
      blocks.push({ kind: 'msg', y, h, w, lines, mine: m.from === 'eli' }); y += h + 3; lastAt = m.at; lastFrom = m.from;
    });
    const top = 26, bottom = LH - 14, viewH = bottom - top; const maxScroll = Math.max(0, y - viewH);
    if (sc.scroll == null || !sc.manual) sc.scroll = maxScroll; sc.scroll = Math.max(0, Math.min(maxScroll, sc.scroll)); if (sc.scroll >= maxScroll) sc.manual = false;
    g.save(); g.beginPath(); g.rect(0, top, LW, viewH); g.clip();
    blocks.forEach(b => {
      const by = top + b.y - sc.scroll; if (by > bottom || by + b.h < top) return;
      if (b.kind === 'time') { text(b.label, LW / 2, by + 2, COL.dim, { align: 'center' }); return; }
      const x = b.mine ? LW - 4 - b.w : 4;
      rect(x + 1, by, b.w - 2, b.h, b.mine ? COL.mine : COL.bubble); rect(x, by + 1, b.w, b.h - 2, b.mine ? COL.mine : COL.bubble);
      rect(x + 1, by, b.w - 2, 1, b.mine ? '#8a7230' : '#31469a');
      if (b.mine) { rect(x + b.w - 3, by + b.h, 2, 1, COL.mine); rect(x + b.w - 2, by + b.h + 1, 1, 1, COL.mine); } else { rect(x + 1, by + b.h, 2, 1, COL.bubble); rect(x + 1, by + b.h + 1, 1, 1, COL.bubble); }
      b.lines.forEach((l, i) => text(l, x + 4, by + 3 + i * 9, b.mine ? COL.goldHi : COL.text));
    });
    g.restore();
    if (!msgs.length) text('No messages', LW / 2, 60, COL.dim, { align: 'center' });
    scrollMarks(top + 1, bottom, sc.scroll > 0, sc.scroll < maxScroll);
    softKeys('', 'Back');
  }
  function drawContacts(sc) {
    titleBar('Contacts'); const items = P.items(); const per = 9; const top = Math.max(0, Math.min(sc.sel - 4, items.length - per));
    for (let i = top; i < Math.min(items.length, top + per); i++) {
      const c = items[i]; const y = 26 + (i - top) * 12; const sel = i === sc.sel; listRow(i, y, 12, sel, () => { sc.sel = i; P.nav('ok'); });
      glyphs(ICONS.person, 5, y + 2, sel ? COL.ink : COL.dim); text(c.name, 19, y + 2, sel ? COL.ink : COL.text, { bold: sel });
    }
    scrollMarks(26, LH - 15, top > 0, top + per < items.length);
    softKeys('View', 'Back');
  }
  function drawContact(sc) {
    const c = P.contact(sc.arg); titleBar('Contact');
    rect(8, 31, 24, 24, COL.bubble); rect(8, 31, 24, 1, '#31469a'); glyphs(ICONS.person, 11, 35, COL.goldHi, 2);
    wrap(c.full || c.name, LW - 44, true).forEach((l, i) => text(l, 38, 33 + i * 10, COL.text, { bold: true }));
    rect(8, 62, LW - 16, 1, COL.line);
    if (c.note) { text(c.rides ? 'RIDES' : 'DRIVES', 8, 68, COL.dim); wrap(c.note, LW - 16).forEach((l, i) => text(l, 8, 79 + i * 10, COL.text)); }
    const n = st.sms.filter(m => m.th === c.id).length;
    text(n ? n + (n === 1 ? ' message' : ' messages') : 'No messages', 8, 106, COL.dim);
    softKeys(n ? 'Texts' : '', 'Back');
  }
  function drawDest(sc) {
    titleBar((P.picker && P.picker.opts.title) || 'Go to'); const items = P.items(); const per = 6; const top = Math.max(0, Math.min(sc.sel - 3, items.length - per));
    for (let i = top; i < Math.min(items.length, top + per); i++) {
      const d = items[i]; const y = 26 + (i - top) * 11; const ok = d.known && !d.here; const sel = i === sc.sel && ok;
      listRow(i, y, 11, sel, () => { if (ok) { sc.sel = i; P.nav('ok'); } });
      if (!d.known) { glyphs(ICONS.lock, 4, y + 2, '#4a5890'); text('? ? ?', 14, y + 2, '#4a5890'); }
      else { glyphs(d.here ? ICONS.here : ICONS.pin, 3, y + 2, sel ? COL.ink : d.here ? COL.dim : COL.gold); text(clip(d.name, 104), 14, y + 2, sel ? COL.ink : d.here ? COL.dim : COL.text); }
    }
    scrollMarks(27, 91, top > 0, top + per < items.length);
    const d = items[sc.sel]; rect(0, 93, LW, LH - 13 - 93, COL.bar); rect(0, 93, LW, 1, COL.line);
    if (d && d.known && !d.here) {
      text('ROUTE', 4, 97, COL.gold, { bold: true }); text(d.legs + (d.legs === 1 ? ' leg' : ' legs'), LW - 4, 97, COL.dim, { align: 'right' });
      const lines = wrap(d.route.length ? d.route.join(' > ') : 'Direct', LW - 8);
      if (lines.length > 3) { lines.length = 3; lines[2] = clip(lines[2].replace(/\s*>\s*$/, ''), LW - 24) + ' ...'; }
      lines.forEach((l, i) => text(l, 4, 107 + i * 9, COL.text));
    } else text('Nowhere to go yet', LW / 2, 108, COL.dim, { align: 'center' });
    softKeys('Drive', 'Back');
  }
  function drawPeek(m) {
    hgrad(11, LH, COL.bg1, COL.bg0);
    rect(0, 11, LW, 13, COL.gold); text('NEW MESSAGE', LW / 2, 14, COL.ink, { align: 'center', bold: true });
    glyphs(ICONS.mail, 6, 30, COL.goldHi); text(P.contact(m.th).name.toUpperCase(), 19, 30, COL.text, { bold: true });
    wrap(m.text, LW - 12).slice(0, 3).forEach((l, i) => text(l, 6, 42 + i * 9, COL.text));
  }
  const LCD = { get g() { return g; }, rect, text, glyphs, titleBar, softKeys, wrap, clip, textW, COL, LW, LH };   // for P.screens
  function drawLCD() {
    g = el.lcd.getContext('2d'); ui.hits = [];
    hgrad(0, LH, COL.bg0, COL.bg1);
    statusBar();
    if (!P.isOpen) { if (ui.peekMsg) drawPeek(ui.peekMsg); }
    else {
      const sc = P.screen();
      ({ home: drawHome, menu: drawMenu, threads: drawThreads, thread: drawThread, contacts: drawContacts, contact: drawContact, dest: drawDest }[sc.name] || (P.screens[sc.name] && (q => P.screens[sc.name](LCD, q))) || drawHome)(sc);
      if (sc.name === 'thread') P.markRead(sc.arg);
      if (ui.banner && !(sc.name === 'thread' && sc.arg === ui.banner.th)) { rect(0, 11, LW, 22, COL.bar); rect(0, 11, LW, 1, COL.gold); rect(0, 32, LW, 1, COL.gold); glyphs(ICONS.mail, 4, 14, COL.goldHi); text(P.contact(ui.banner.th).name.toUpperCase(), 16, 14, COL.goldHi, { bold: true }); text(clip(ui.banner.text, LW - 8), 4, 23, COL.text); }
    }
    const k = ui.k, c = el.screen.getContext('2d'); c.imageSmoothingEnabled = false; c.drawImage(el.lcd, 0, 0, LW * k, LH * k);
    if (k >= 2) { c.fillStyle = 'rgba(0,0,12,' + (k >= 3 ? 0.22 : 0.16) + ')'; for (let x = k - 1; x < LW * k; x += k) c.fillRect(x, 0, 1, LH * k); for (let y = k - 1; y < LH * k; y += k) c.fillRect(0, y, LW * k, 1); }
    const v = c.createRadialGradient(LW * k * 0.5, LH * k * 0.42, LH * k * 0.2, LW * k * 0.5, LH * k * 0.5, LH * k * 0.78); v.addColorStop(0, 'rgba(120,150,255,.07)'); v.addColorStop(1, 'rgba(0,0,10,.34)'); c.fillStyle = v; c.fillRect(0, 0, LW * k, LH * k);
    const n = P.unread(); el.badge.textContent = n > 9 ? '9+' : String(n); el.hint.classList.toggle('unread', n > 0);
  }

  // ------------------------------------------------ markup and CSS (U = 1% of the stage width, P = one LCD pixel)
  const KEYPAD = [['1', ''], ['2', 'abc'], ['3', 'def'], ['4', 'ghi'], ['5', 'jkl'], ['6', 'mno'], ['7', 'pqrs'], ['8', 'tuv'], ['9', 'wxyz'], ['*', '+'], ['0', '\u2423'], ['#', '\u21e7']];
  const HTML =
    '<div class="s13-bars"><i></i><i></i></div>' +
    '<div class="s13-obj"><small><i></i>Objective</small><b></b></div>' +
    '<div class="s13-hint"><span class="s13-mini"><i></i></span><kbd>Tab</kbd><span class="s13-badge">0</span></div>' +
    '<div class="s13-ph"><div class="s13-ph-shake"><div class="s13-ph-shell"></div><div class="s13-ph-face"></div><div class="s13-ph-ear"></div><div class="s13-ph-led"></div>' +
      '<div class="s13-ph-lens"><canvas class="s13-ph-lcd"></canvas><div class="s13-ph-glare"></div></div>' +
      '<div class="s13-ph-nav"><b class="sl" data-k="ok"></b><b class="sr" data-k="back"></b><b class="call"></b><b class="end" data-k="phone"></b>' +
        '<div class="pad"><b class="u" data-k="up"></b><b class="d" data-k="down"></b><b class="c" data-k="ok"></b></div></div>' +
      '<div class="s13-ph-keys">' + KEYPAD.map(k => '<b><u>' + k[0] + '</u><s>' + k[1] + '</s></b>').join('') + '</div>' +
    '</div></div>' +
    '<div class="s13-dlg"><div class="s13-dlg-edge"></div><div class="s13-dlg-panel"></div><div class="s13-dlg-name"><span></span></div>' +
      '<p class="s13-dlg-text"><span class="s13-dlg-shown"></span><span class="s13-dlg-rest"></span></p><div class="s13-dlg-next"></div>' +
      '<div class="s13-dlg-foot"><span class="s13-dlg-keys"></span><span class="s13-dlg-skip"><i></i></span></div></div>' +
    '<div class="s13-skip"></div><div class="s13-fade"></div><div class="s13-card"></div>';

  const CSS = `
.s13{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:40;font-family:Georgia,"Times New Roman",serif;color:#eadfc4;--s13u:12.8px;--s13p:2px;-webkit-user-select:none;user-select:none}
.s13 *{box-sizing:border-box}
.s13-fade{position:absolute;inset:0;background:#000;opacity:0;transition:opacity 650ms ease}
.s13-fade.on{opacity:1;pointer-events:auto}
.s13-card{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;opacity:0;transition:opacity .45s ease;text-shadow:0 .15U .5U #000}
.s13-card.on{opacity:1}
.s13-card .d{font-size:1.05U;letter-spacing:.5em;text-indent:.5em;text-transform:uppercase;opacity:.85}
.s13-card .t{font-size:5.4U;letter-spacing:.2em;text-indent:.2em;color:#c9a24a;text-transform:uppercase;line-height:1.1}
.s13-card .c{font-size:1.5U;letter-spacing:.42em;text-indent:.42em;text-transform:uppercase}
.s13-card .n{font-size:1U;letter-spacing:.3em;text-indent:.3em;text-transform:uppercase;color:#7c8ab8;margin-top:1.6U;min-height:1.2U}
.s13-card .r{width:30U;height:1px;margin:1.1U 0;background:linear-gradient(90deg,transparent,#c9a24a 30%,#c9a24a 70%,transparent)}
.s13-card .c:empty,.s13-card .d:empty{display:none}
.s13-card .b{display:flex;gap:3.4U;margin-top:3.4U}.s13-card .b b{font-weight:normal;font-size:1.15U;letter-spacing:.24em;text-indent:.24em;text-transform:uppercase;color:#cfc6ad;padding:.5U 1U;cursor:pointer;pointer-events:auto}.s13-card .b b:hover{color:#f3d98a}
.s13-card .k{position:absolute;left:8U;right:8U;bottom:2.6U;font:.95U/1.5 Arial,Helvetica,sans-serif;color:#8d8c80}
.s13-end .s13-ph{z-index:3}
.s13-bars i{position:absolute;left:0;right:0;height:7.2U;background:#000;transition:transform .5s ease}
.s13-bars i:first-child{top:0;transform:translateY(-101%)}.s13-bars i:last-child{bottom:0;transform:translateY(101%)}
.s13-bars.on i{transform:none}

.s13-obj{position:absolute;right:0;top:9.2U;max-width:44U;padding:.85U 2.6U 1U 7U;text-align:right;opacity:0;transform:translateX(2U);transition:opacity .5s ease,transform .5s ease;text-shadow:0 1px 2px #000,0 0 .5U #000;background:linear-gradient(90deg,rgba(4,6,14,0),rgba(4,6,14,.74) 30%,rgba(6,9,22,.88));border-right:.4U solid #c9a24a}
.s13-obj.on{opacity:1;transform:none}
.s13-obj small{display:block;font-size:.82U;letter-spacing:.38em;text-transform:uppercase;color:#d9b45c;padding-bottom:.45U;border-bottom:1px solid;border-image:linear-gradient(90deg,rgba(201,162,74,0),rgba(201,162,74,.8) 40%) 1}
.s13-obj small i{display:inline-block;width:.55U;height:.55U;background:#c9a24a;transform:rotate(45deg);margin-right:.9U;vertical-align:.05U}
.s13-obj b{display:block;font-weight:normal;font-size:1.22U;letter-spacing:.16em;text-transform:uppercase;margin-top:.55U;line-height:1.35}
.s13-obj.flash b{animation:s13flash 1.4s ease}
@keyframes s13flash{0%{color:#fff;text-shadow:0 0 1.2U #f3d98a}100%{color:#eadfc4}}

.s13-dlg{--c:#c9a24a;position:absolute;left:50%;bottom:4.2U;width:68U;margin-left:-34U;min-height:10.6U;opacity:0;transform:translateY(1.2U);transition:opacity .18s ease,transform .18s ease;pointer-events:none;filter:drop-shadow(0 .8U 1.6U rgba(0,0,0,.75))}
.s13-dlg.on{opacity:1;transform:none;pointer-events:auto;cursor:pointer}
.s13-dlg.walk{left:2U;margin-left:0;bottom:5U;transform-origin:0 100%}.s13-dlg.walk.on{transform:scale(.6);pointer-events:none}
.s13-dlg-edge,.s13-dlg-panel{position:absolute;inset:0;clip-path:polygon(1.6U 0,100% 0,100% calc(100% - 1.6U),calc(100% - 1.6U) 100%,0 100%,0 1.6U)}
.s13-dlg-edge{background:linear-gradient(135deg,#f3d98a,#c9a24a 18%,#7a5f24 50%,#c9a24a 82%,#f3d98a)}
.s13-dlg-panel{inset:.16U;background:repeating-linear-gradient(180deg,rgba(255,255,255,.028) 0,rgba(255,255,255,.028) 1px,transparent 1px,transparent 3px),linear-gradient(180deg,rgba(22,34,78,.94) 0%,rgba(9,14,36,.95) 45%,rgba(4,6,16,.97) 100%)}
.s13-dlg-panel:after{content:"";position:absolute;left:1.1U;right:1.1U;top:.5U;bottom:.5U;border-top:1px solid rgba(201,162,74,.28);border-bottom:1px solid rgba(201,162,74,.28)}
.s13-dlg-name{position:absolute;left:3.2U;top:-1.5U;height:3U;min-width:12U;padding:0 2.4U 0 2U;display:flex;align-items:center;transform:skewX(-14deg);background:linear-gradient(180deg,rgba(255,255,255,.35),rgba(255,255,255,0) 45%,rgba(0,0,0,.28)),var(--c);box-shadow:0 0 0 .14U #05070f,0 0 0 .26U #c9a24a,.5U .5U 0 rgba(0,0,0,.55)}
.s13-dlg-panel:before{content:"";position:absolute;left:1.9U;top:2.3U;bottom:1.7U;width:.28U;background:var(--c);box-shadow:0 0 .8U var(--c);opacity:.9}
.s13-dlg.narr .s13-dlg-panel:before{display:none}
.s13-dlg-name:after{content:"";position:absolute;left:100%;top:50%;width:.8U;height:.8U;margin:-.4U 0 0 1.3U;background:#c9a24a;transform:skewX(14deg) rotate(45deg);box-shadow:1.6U -1.6U 0 -.22U rgba(201,162,74,.5)}
.s13-dlg-name span{transform:skewX(14deg);font-size:1.5U;letter-spacing:.3em;text-indent:.15em;text-transform:uppercase;color:#fff;text-shadow:0 .12U 0 rgba(0,0,0,.65);font-weight:bold}
.s13-dlg.pop .s13-dlg-name{animation:s13pop .22s ease-out}
@keyframes s13pop{0%{transform:skewX(-14deg) translateX(-1.5U);opacity:0}100%{transform:skewX(-14deg);opacity:1}}
.s13-dlg-text{position:relative;margin:0;padding:2.5U 5.4U 2.1U 4.2U;font-size:2.2U;line-height:1.34;color:#f4ecd8;text-shadow:.12U .14U 0 #000,0 0 .6U rgba(0,0,0,.8)}
.s13-dlg-rest{visibility:hidden}
.s13-dlg.narr .s13-dlg-name{display:none}.s13-dlg.narr .s13-dlg-text{font-style:italic;text-align:center;color:#b9c3e6}
.s13-dlg-next{position:absolute;right:2.4U;bottom:1.7U;width:0;height:0;border-left:.85U solid transparent;border-right:.85U solid transparent;border-top:1.05U solid #f3d98a;opacity:0;filter:drop-shadow(0 .1U 0 #000)}
.s13-dlg.wait .s13-dlg-next{opacity:1;animation:s13bob .7s ease-in-out infinite}
@keyframes s13bob{0%,100%{transform:translateY(0)}50%{transform:translateY(.45U)}}
.s13-dlg-foot{position:absolute;right:.4U;bottom:100%;margin-bottom:.7U;font-size:.86U;letter-spacing:.24em;text-transform:uppercase;color:#cfc6ad;text-shadow:0 1px 2px #000;white-space:nowrap}
.s13 kbd{display:inline-block;font:bold .82U/1.5U Verdana,Arial,sans-serif;letter-spacing:0;min-width:1.7U;height:1.6U;padding:0 .4U;margin:0 .35U 0 1.2U;text-align:center;color:#0b1024;background:linear-gradient(180deg,#f6efda,#bfb597);border-radius:.3U;box-shadow:0 .14U 0 #5d563f,0 .2U .3U #000;text-shadow:none;vertical-align:.1U}
.s13 kbd.r{border-radius:1U;background:linear-gradient(180deg,#f3d98a,#b18a35)}
.s13-dlg-skip{display:none}
.s13-skip{position:absolute;right:3U;bottom:2.4U;font-size:.86U;letter-spacing:.24em;text-transform:uppercase;color:#cfc6ad;text-shadow:0 1px 2px #000;white-space:nowrap;opacity:0;transform:translateY(.6U);transition:opacity .3s ease,transform .3s ease}
.s13-skip.on{opacity:.9;transform:none;pointer-events:auto;cursor:pointer}

.s13-hint{position:absolute;right:3U;bottom:3U;display:flex;align-items:center;opacity:0;transform:translateY(1U);transition:opacity .35s ease,transform .35s ease;font-size:.86U}
.s13-hint.on{opacity:.9;transform:none;pointer-events:auto;cursor:pointer}
.s13-hint kbd{margin:0 0 0 .7U}
.s13-mini{position:relative;display:block;width:1.5U;height:2.9U;border-radius:.4U;background:linear-gradient(100deg,#d9dde6,#7b808d 30%,#2a2d36 60%,#9ea3af);box-shadow:0 .15U .4U #000}
.s13-mini i{position:absolute;left:.22U;right:.22U;top:.3U;height:1.2U;background:#10226a;box-shadow:inset 0 0 0 1px #000}
.s13-mini:after{content:"";position:absolute;left:.3U;right:.3U;bottom:.3U;height:.9U;background:repeating-linear-gradient(180deg,#0e0f14 0,#0e0f14 .16U,#5c6170 .16U,#5c6170 .3U)}
.s13-badge{position:absolute;left:.9U;top:-.9U;min-width:1.7U;height:1.7U;padding:0 .35U;border-radius:1U;background:radial-gradient(circle at 35% 30%,#ff8a7c,#c62a22 70%);color:#fff;font:bold .95U/1.7U Verdana,Arial,sans-serif;text-align:center;box-shadow:0 0 0 .12U #1a0503,0 0 .8U rgba(255,70,50,.8);transform:scale(0);transition:transform .25s cubic-bezier(.3,1.6,.5,1)}
.s13-hint.unread .s13-badge{transform:scale(1)}
.s13-hint.unread .s13-mini i{background:#f3d98a;animation:s13blink 1s steps(2) infinite}
.s13-hint.buzz .s13-mini{animation:s13buzz .42s linear 3}
@keyframes s13blink{0%{background:#f3d98a}100%{background:#10226a}}

.s13-ph{position:absolute;right:3.2U;bottom:0;width:152P;height:322P;transform:translateY(108%) rotate(5deg);transform-origin:70% 100%;transition:transform .48s cubic-bezier(.2,.9,.3,1.06);pointer-events:auto;filter:drop-shadow(0 0 14P rgba(0,0,0,.8))}
.s13-ph.peek{transform:translateY(calc(100% - 112P)) rotate(2deg)}
.s13-ph.open{transform:translateY(calc(100% - 252P))}
.s13-ph-shake{position:absolute;inset:0}
.s13-ph.buzz .s13-ph-shake{animation:s13buzz .42s linear 3}
@keyframes s13buzz{0%,100%{transform:none}12%{transform:translate(-1.5P,.5P) rotate(-.9deg)}25%{transform:translate(1.5P,-.5P) rotate(.8deg)}37%{transform:translate(-1.2P,0) rotate(-.7deg)}50%{transform:translate(1.2P,.5P) rotate(.7deg)}62%{transform:translate(-1P,-.5P) rotate(-.5deg)}75%{transform:translate(1P,0) rotate(.4deg)}87%{transform:translate(-.5P,.5P) rotate(-.2deg)}}
.s13-ph-shell{position:absolute;inset:0;border-radius:24P 24P 30P 30P/20P 20P 34P 34P;background:linear-gradient(98deg,#585d6a 0%,#e9ecf2 5%,#9a9fab 11%,#4b4f5b 20%,#3a3d47 50%,#4b4f5b 80%,#a7acb8 90%,#eef0f5 95%,#5d626f 100%);box-shadow:inset 0 1P 0 rgba(255,255,255,.7),inset 0 -3P 4P rgba(0,0,0,.55)}
.s13-ph-face{position:absolute;inset:4P;border-radius:20P 20P 26P 26P/17P 17P 30P 30P;background:radial-gradient(120% 60% at 50% 0%,#343844 0%,#1b1d25 45%,#0d0e13 100%);box-shadow:inset 0 0 0 1P #000,inset 0 2P 1P rgba(255,255,255,.12)}
.s13-ph-ear{position:absolute;left:50%;top:10P;width:36P;height:5P;margin-left:-18P;border-radius:3P;background:repeating-linear-gradient(90deg,#000 0,#000 2P,#2b2e38 2P,#2b2e38 3P);box-shadow:inset 0 1P 1P #000,0 1P 0 rgba(255,255,255,.16)}
.s13-ph-led{position:absolute;right:20P;top:11P;width:3P;height:3P;border-radius:50%;background:#1d2a22}
.s13-ph.buzz .s13-ph-led{background:#7dff9a;box-shadow:0 0 5P #4dff7a}
.s13-ph-lens{position:absolute;left:8P;top:22P;width:136P;height:166P;border-radius:7P;background:#010204;box-shadow:0 0 0 1P #5a5f6c,0 0 0 2P #07080c,inset 0 0 5P #000}
.s13-ph-lcd{position:absolute;left:8P;top:9P;width:120P;height:148P;display:block;image-rendering:pixelated;box-shadow:0 0 10P rgba(40,80,220,.45);cursor:pointer}
.s13-ph-glare{position:absolute;inset:0;border-radius:7P;pointer-events:none;background:linear-gradient(118deg,rgba(255,255,255,.16) 0%,rgba(255,255,255,.05) 24%,rgba(255,255,255,0) 24.4%)}
.s13-ph-nav{position:absolute;left:0;right:0;top:193P;height:50P}
.s13-ph-nav b{position:absolute;display:block;cursor:pointer}
.s13-ph-nav .sl,.s13-ph-nav .sr{top:3P;width:38P;height:13P;background:linear-gradient(180deg,#eef0f5,#9399a6 45%,#5b606d);box-shadow:0 1P 0 #000,inset 0 1P 0 #fff}
.s13-ph-nav .sl{left:11P;border-radius:7P 3P 3P 7P}.s13-ph-nav .sr{right:11P;border-radius:3P 7P 7P 3P}
.s13-ph-nav .sl:after,.s13-ph-nav .sr:after{content:"";position:absolute;left:50%;top:50%;width:10P;height:2P;margin:-1P 0 0 -5P;background:#2a2d36}
.s13-ph-nav .call,.s13-ph-nav .end{top:22P;width:34P;height:15P;background:linear-gradient(180deg,#3a3e4a,#16181e);box-shadow:0 1P 0 #000,inset 0 1P 0 rgba(255,255,255,.25)}
.s13-ph-nav .call{left:11P;border-radius:4P 4P 4P 9P}.s13-ph-nav .end{right:11P;border-radius:4P 4P 9P 4P}
.s13-ph-nav .call:after,.s13-ph-nav .end:after{content:"";position:absolute;left:50%;top:50%;width:14P;height:4P;margin:-2P 0 0 -7P;border-radius:2P 2P 0 0;border:1.5P solid #56d86c;border-bottom:0;box-shadow:0 0 4P #2fae48}
.s13-ph-nav .end:after{border-color:#ff5a4c;box-shadow:0 0 4P #c8281e;transform:rotate(180deg)}
.s13-ph-nav .pad{position:absolute;left:50%;top:0;width:46P;height:46P;margin-left:-23P;border-radius:50%;background:radial-gradient(circle,#191b22 0,#191b22 38%,#8d929e 40%,#e9ecf2 52%,#8a8f9b 66%,#3f434e 70%,#0c0d11 72%);box-shadow:0 2P 3P #000}
.s13-ph-nav .pad .u,.s13-ph-nav .pad .d{left:9P;width:28P;height:14P}.s13-ph-nav .pad .u{top:0}.s13-ph-nav .pad .d{bottom:0}
.s13-ph-nav .pad .u:after,.s13-ph-nav .pad .d:after{content:"";position:absolute;left:50%;margin-left:-3P;border:3P solid transparent}
.s13-ph-nav .pad .u:after{top:1P;border-bottom-color:#2a2d36;border-top:0}.s13-ph-nav .pad .d:after{bottom:1P;border-top-color:#2a2d36;border-bottom:0}
.s13-ph-nav .pad .c{left:14P;top:14P;width:18P;height:18P;border-radius:50%;background:radial-gradient(circle at 40% 35%,#f4f6fa,#8d929e 60%,#555a66);box-shadow:0 0 0 1P #000}
.s13-ph-nav b.down{filter:brightness(1.6)}
.s13-ph-keys{position:absolute;left:11P;right:11P;top:247P;display:grid;grid-template-columns:repeat(3,1fr);gap:3P 4P}
.s13-ph-keys b{display:flex;align-items:baseline;justify-content:center;height:15P;border-radius:3P 3P 6P 6P;background:linear-gradient(180deg,#3b3f4b,#1a1c23);box-shadow:0 1P 0 #000,inset 0 1P 0 rgba(255,255,255,.22);font:bold 9P/15P Verdana,Arial,sans-serif;color:#cfe6ff;text-shadow:0 0 4P #58a6ff}
.s13-ph-keys u{text-decoration:none}.s13-ph-keys s{text-decoration:none;font-size:5.5P;margin-left:2P;font-weight:normal;color:#8fb8e8;letter-spacing:.5P}
`;

  if (typeof module !== 'undefined' && module.exports) module.exports = S;
  root.Sign13 = S;
  if (doc && root.addEventListener) root.addEventListener('s13:wake', e => J.woke(e.detail && e.detail.url));   // ../systems/preload13.js
  if (doc && doc.body && /[#&]m=/.test(env.hash()) && !/[#&]j=/.test(env.hash())) { ui.mount(); ui.black(true); }   // transitions: not on a page reached by a join (the held picture covers it; black under it could show through as it lets go)
})(typeof window !== 'undefined' ? window : globalThis);
