/* mischief13.js · The 13th Sign · what fights, pranks and stealing share (mischief, 24 Dec 2026). window.Mischief13
 *
 * The hub the three systems (fight13.js, prank13.js, steal13.js) sit on: who may do what and when (the allow-list), the keys and the pad,
 * the bodies (Moves13 when the characters agent's systems/moves13.js is on the page, placeholders until then), the words on the screen,
 * markers over people, the E prompts, who can see what (witnesses), the pockets and the cash. A page loads rep13.js, this file, then the
 * systems, and a glue file of its own that does two things:
 *
 *   Mischief13.mount({ stage, scene(), player(), people(), move(c,dx,dy), hold(on), cam(), canvas(), los(ax,ay,bx,by), free(), spawn(look,x,y,h,o) })
 *   Mischief13.tick(dt)                     every frame, after the scene has moved
 *
 * When it may act. Mischief13.allowed(kind) (kind 'fight' | 'steal' | 'prank' | 'sneak'):
 *   never while Sign13 is busy, a cutscene or a conversation (walk-and-talks too) is on, or the page's free() says no, or story code has
 *   called Mischief13.off(reason) (and not yet on(reason));
 *   then the step decides: a step with `mischief: true | false | ['fight', ...]` in its mission data; else Play13.mischief(kind) if the
 *   activities agent's free-time windows say yes or no; else Mischief13.ALLOW[stepId]. `#mischief` in the address turns it all on (tests).
 * Keys (free on every on-foot page): F hit · Space shove · Q block (with a direction: dodge) · G grab / throw · R next target · T taunt ·
 *   E stays interact (and holds for a pickpocket, a rummage, a plant). Pad: X hit · B shove · LB block · RB grab/throw · R3 target · D-pad up taunt · A use.
 * Bodies: Mischief13.body(char, move, { target, dir, dur, to }) → MOVES13.play(char, MV[move], opts) when the page has it (the pose), plus a placeholder that only
 *   moves the person (a lunge, a knock back, a sit-down pratfall on the cast's 'sit' clip, a hop). Names used: punch, shove, hit, stagger,
 *   block, dodge, grab, throw, knockdown, getup, wedgie, noogie, hedge, pond, surrender, taunt, cheer, scratch, cough, pickpocket, rummage, plant.
 */
(function (root) {
  'use strict';
  if (root.Mischief13 && root.Mischief13._v) return;
  const { sin, cos, atan2, hypot, min, max, abs, PI } = Math;
  const M = root.Mischief13 = { _v: 1 };
  const S13 = () => root.Sign13;
  const wrap = a => { a %= 2 * PI; return a > PI ? a - 2 * PI : a < -PI ? a + 2 * PI : a; };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const norm = n => String(n || '').toLowerCase().replace(/^(mr|mrs|miss|ms|coach|father)\.?\s+/, '').replace(/_(night|tux|shirt|day)$/, '').trim();
  const now = () => (root.performance ? root.performance.now() : Date.now()) / 1000;
  M.util = { wrap, clamp, norm, now };

  // ------------------------------------------------------------ who people are
  const ROLES = {
    staff: ['pembroke', 'caldwell', 'briggs', 'donnelly', 'finch', 'hargreaves', 'sinclair', 'benedict', 'thackeray', 'fennimore', 'rook', 'dobbs'],
    prefect: ['ashby', 'sloane', 'hattie'],
    girl: ['vera', 'paige', 'clem', 'margot', 'aria', 'bianca', 'coralie', 'scarlett', 'gemma', 'naomi'],
    regent: ['tripp', 'brooks', 'fitz', 'hollis'],
    jock: ['callum', 'dash', 'adrian'],
    crew: ['charlie', 'theo', 'darius', 'sebastian', 'julian', 'roommate', 'wes', 'nico', 'miles']
  };
  M.ROLES = ROLES;
  M.nameOf = c => c ? norm(c.mname || c.as || c.who || c.id) : '';
  M.role = c => { const n = M.nameOf(c); if (c && c.mrole) return c.mrole; for (const r in ROLES) if (ROLES[r].indexOf(n) >= 0) return r; return 'student'; };
  M.label = c => { const n = M.nameOf(c); if (c && c.mlabel) return c.mlabel; const T = { donnelly: 'Coach Donnelly', briggs: 'Mr. Briggs', caldwell: 'Mrs. Caldwell', finch: 'Mrs. Finch', pembroke: 'Dr. Pembroke', hargreaves: 'Mr. Hargreaves', sinclair: 'Miss Sinclair', benedict: 'Father Benedict' }; return T[n] || (n ? n[0].toUpperCase() + n.slice(1) : '?'); };
  M.speaker = c => M.label(c).toUpperCase();

  // ------------------------------------------------------------ when (allow-list per step, as interact13.js does with steps:)
  // where a step says nothing and no Play13 window is open (a window allows everything: play13.js P.mischief). sat-quad and sat-dusk stay
  // open after their windows close (Tripp's walk over at 10:40, Caldwell's call at 6:25) only for what is already in his hands
  M.ALLOW = { 'sat-quad': ['fight', 'steal', 'prank', 'photo', 'buy'], 'sat-dusk': ['steal', 'prank', 'photo', 'buy'], 'sun-car-park': ['fight', 'steal', 'prank'] };
  M.blocked = new Set();
  M.off = reason => { M.blocked.add(reason || 'story'); };
  M.on = reason => { M.blocked.delete(reason || 'story'); };
  M.force = typeof location !== 'undefined' && /(^|[#&?])mischief(=|&|$)/.test((location.hash || '') + '&' + (location.search || '').replace(/^\?/, '&'));
  M.stepId = () => { const S = S13(); try { return S && S.mission && S.mission.here && S.mission.step() ? S.mission.step().id : ''; } catch (e) { return ''; } };
  M.quiet = () => { const S = S13(); return !!(S && (S.busy || (S.cutscene && S.cutscene.active) || (S.dialogue && (S.dialogue.active || S.dialogue.walking)))); };
  M.allowed = function (kind) {
    if (M.blocked.size || M.quiet()) return false;
    if (page && page.free) { try { if (!page.free(kind)) return false; } catch (e) { return false; } }
    if (M.force) return true;
    const S = S13(); let st = null; try { st = S && S.mission && S.mission.here ? S.mission.step() : null; } catch (e) { st = null; }
    if (st && st.mischief !== undefined) return st.mischief === true || (Array.isArray(st.mischief) && st.mischief.indexOf(kind) >= 0);
    const P = root.Play13; if (P && typeof P.mischief === 'function') { try { const r = P.mischief(kind, st && st.id); if (r !== undefined && r !== null) return !!r; } catch (e) { /* theirs */ } }
    const a = M.ALLOW[st ? st.id : ''] || (!S || !S.mission || !S.mission.here ? M.ALLOW._alone : null);
    return a === 'all' || !!(a && a.indexOf(kind) >= 0);
  };

  // ------------------------------------------------------------ input
  const KEYMAP = { KeyF: 'hit', Space: 'shove', KeyR: 'shove', KeyQ: 'block', KeyG: 'grab', KeyC: 'target', KeyT: 'taunt', KeyE: 'use', KeyB: 'bribe', Digit1: 'opt1', Digit2: 'opt2', Digit3: 'opt3', Digit4: 'opt4' };
  const PADMAP = { 2: 'hit', 1: 'shove', 4: 'block', 5: 'grab', 11: 'target', 12: 'taunt', 0: 'use' };
  const held = {}, hits = {}, padWas = {};
  let lastDev = 'keys', moveHeld = { f: 0, r: 0 };
  M.KEYMAP = KEYMAP; M.PADMAP = PADMAP;
  M.pressed = a => { if (hits[a]) { hits[a] = 0; return true; } return false; };
  M.peek = a => !!hits[a];
  M.held = a => !!held[a];
  M.press = a => { hits[a] = 1; };                   // tests: as if the key went down and up
  M.hold = (a, on) => { held[a] = !!on; if (on) hits[a] = 1; };
  M.device = () => lastDev;
  M.moveDir = () => moveHeld;                       // WASD as forward/right, -1..1 (for a dodge's direction)
  M.engaged = () => !!(M.fighting && M.fighting()) || !!M.prompt || !!M.choosing;
  function keydown(e) {
    const k = e.code;
    if (k === 'KeyW' || k === 'ArrowUp') moveHeld.f = 1; if (k === 'KeyS' || k === 'ArrowDown') moveHeld.f = -1; if (k === 'KeyD') moveHeld.r = 1; if (k === 'KeyA') moveHeld.r = -1;
    const a = KEYMAP[k]; if (!a) return; lastDev = 'keys';
    if (!e.repeat) hits[a] = 1; held[a] = 1;
    if (a !== 'use' && a !== 'target' && M.engaged() && !M.quiet()) e.preventDefault();
  }
  function keyup(e) {
    const k = e.code;
    if ((k === 'KeyW' || k === 'ArrowUp') && moveHeld.f > 0) moveHeld.f = 0; if ((k === 'KeyS' || k === 'ArrowDown') && moveHeld.f < 0) moveHeld.f = 0;
    if (k === 'KeyD' && moveHeld.r > 0) moveHeld.r = 0; if (k === 'KeyA' && moveHeld.r < 0) moveHeld.r = 0;
    const a = KEYMAP[k]; if (a) held[a] = 0;
  }
  function pollPad() {
    const g = typeof navigator !== 'undefined' && navigator.getGamepads && [...navigator.getGamepads()].find(p => p && p.connected); if (!g) return;
    for (const i in PADMAP) { const b = !!(g.buttons[i] && g.buttons[i].pressed), a = PADMAP[i]; if (b && !padWas[i]) { hits[a] = 1; lastDev = 'pad'; } if (b !== !!padWas[i]) held[a] = b ? 1 : 0; padWas[i] = b; }
    const ax = g.axes || [], dz = v => abs(v || 0) < .3 ? 0 : v; if (lastDev === 'pad') { moveHeld.f = -Math.sign(dz(ax[1])); moveHeld.r = Math.sign(dz(ax[0])); }
  }

  // ------------------------------------------------------------ the page
  let page = null, hud = null;
  M.mount = function (o) {
    page = M.page = o || {};
    if (!M._ears && typeof root.addEventListener === 'function') { M._ears = 1; root.addEventListener('keydown', keydown); root.addEventListener('keyup', keyup); root.addEventListener('blur', () => { for (const k in held) held[k] = 0; moveHeld.f = moveHeld.r = 0; }); }
    if (typeof document !== 'undefined') makeHud();
    return M;
  };
  M.player = () => page && page.player ? page.player() : null;
  M.people = () => { if (!page || !page.people) return []; try { return (page.people() || []).filter(c => c && !c.gone && !c.off && c !== M.player()); } catch (e) { return []; } };
  M.move = (c, dx, dy) => { if (!c) return; if (page && page.move) page.move(c, dx, dy); else { c.x += dx; c.y += dy; } };
  M.freeze = on => { if (page && page.hold) page.hold(!!on); };
  M.los = (ax, ay, bx, by) => { if (!page || !page.los) return true; try { return page.los(ax, ay, bx, by); } catch (e) { return true; } };
  M.find = name => { const n = norm(name); return M.people().find(c => M.nameOf(c) === n) || null; };
  M.ahead = (p, c, cone) => { const d = hypot(c.x - p.x, c.y - p.y); return d < .7 || abs(wrap(atan2(c.x - p.x, c.y - p.y) - p.h)) < (cone || 1.2); };
  M.dist = (a, b) => hypot(a.x - b.x, a.y - b.y);
  M.face = (c, x, y, k) => { const w = atan2(x - c.x, y - c.y); c.h += wrap(w - c.h) * (k === undefined ? 1 : k); };

  // who can see a point: in range, in front (a cone), nothing solid between (page.los). Sitting and talking people see less.
  M.sees = function (c, x, y, o) {
    o = o || {}; const d = hypot(x - c.x, y - c.y), R = o.range || (M.role(c) === 'staff' ? 16 : M.role(c) === 'prefect' ? 14 : 11);
    if (d > R) return false; if (d < (o.near || (c.mnear !== undefined ? c.mnear : 1.2))) return true;
    const half = (o.half || 1.15) * (c.clip === 'sit' || c.clip === 'sittalk' ? .8 : 1);
    if (abs(wrap(atan2(x - c.x, y - c.y) - (c.look !== undefined ? c.look : c.h))) > half) return false;
    return M.los(c.x, c.y, x, y);
  };
  M.witnesses = function (x, y, o) { o = o || {}; return M.people().filter(c => !(o.except && o.except.indexOf(c) >= 0) && c.mwitness !== false && (!o.roles || o.roles.indexOf(M.role(c)) >= 0) && M.sees(c, x, y, o)); };

  // people who look round now and then (a mark with his back turned, Fitz on his phone): a tell first ('...' over his head), then he turns
  // toward Eli for a moment and turns back. M.glancing(c) is true while he looks. o: { every: [min, max] s, dur, tell, range }
  const glancers = [];
  M.glancers = glancers;
  M.glancer = (c, o) => { M.unglance(c); const g = Object.assign({ c, every: [4, 9], dur: 1.3, tell: .5, range: 4.5 }, o); g.next = g.every[0] + Math.random() * (g.every[1] - g.every[0]); glancers.push(g); return g; };
  M.unglance = c => { for (let i = glancers.length - 1; i >= 0; i--) if (glancers[i].c === c) { const g = glancers[i]; if (g.look) c.h = g.h0; M.mark('glance-' + i); glancers.splice(i, 1); } };
  M.glancing = c => glancers.some(g => g.c === c && g.look);
  function stepGlancers(dt, p) {
    glancers.forEach((g, i) => {
      const c = g.c, id = 'glance-' + i; if (c.gone || c.mfighting) { M.mark(id); return; }
      if (g.look) { g.t -= dt; const w = atan2(p.x - c.x, p.y - c.y); c.h += wrap((g.t > .25 ? w : g.h0) - c.h) * min(1, dt * 10); if (g.t <= 0) { g.look = 0; c.h = g.h0; g.next = g.every[0] + Math.random() * (g.every[1] - g.every[0]); M.mark(id); } return; }
      const near = hypot(p.x - c.x, p.y - c.y) < g.range; if (!near) { M.mark(id); return; }
      g.next -= dt;
      if (g.next <= g.tell) M.mark(id, { at: () => [c.x, c.y, (c.clip === 'sit' ? 1.65 : 2.15) + (c.z || 0)], text: '\u2026', color: '#f0d9a0' });
      if (g.next <= 0) { g.look = 1; g.h0 = c.h; g.t = g.dur; M.mark(id, { at: () => [c.x, c.y, (c.clip === 'sit' ? 1.65 : 2.15) + (c.z || 0)], text: '?', color: '#f0b63f' }); }
    });
  }

  // ------------------------------------------------------------ bodies: Moves13, or placeholders that only move the person
  const acts = [];
  M.acts = acts;
  // our move names → MOVES13's (characters, systems/moves13.js). MOVES13 poses the body; it never moves anyone, so the placeholder below
  // still does the travel (a stagger back, a slide into the hedge), quietly, under the real animation.
  const MV = { punch: 'jab', hit3: 'hook', shove: 'shove', grab: 'headlock', throw: 'shove', hit: 'hitHead', stagger: 'stagger', block: 'block', knockdown: 'pratfall',
    getup: 'getup', wedgie: 'wedgie', noogie: 'headlock', hedge: 'pushInto', pond: 'pushInto', surrender: 'shrug', taunt: 'scoff', cheer: 'wave', pickpocket: 'pickpocket',
    rummage: 'lockerOpen', take: 'sneakTake', plant: 'plant', toss: 'throw', pickup: 'pickup', peek: 'peek', hide: 'hide', dust: 'dust', point: 'point' };
  M.MV = MV;
  const movesLib = () => (typeof MOVES13 !== 'undefined' ? MOVES13 : root.MOVES13 || root.Moves13 || null);
  M.body = function (c, move, o) {
    o = o || {};
    const X = movesLib(), name = MV[move] || move;
    let real = null;
    if (X && typeof X.play === 'function' && c && (!X.has || X.has(c.actor || c, name))) { try { const opt = Object.assign({}, o); delete opt.done; delete opt.to; if (o.target && !(o.target.actor || o.target.model)) delete opt.target; real = X.play(c.actor || c, name, opt) || null; } catch (e) { real = null; } }
    const a = place(c, move, o);
    if (a) a.real = !!real;
    return a;
  };
  M.bodyDone = c => !acts.some(a => a.c === c && !a.loop);
  M.stopBody = c => { for (let i = acts.length - 1; i >= 0; i--) if (acts[i].c === c) { finish(acts[i]); acts.splice(i, 1); } const X = movesLib(); if (X && X.stop) try { X.stop(c.actor || c); } catch (e) { /* */ } };
  const DUR = { punch: .32, shove: .36, hit: .34, stagger: .6, dodge: .3, grab: .3, throw: .45, knockdown: 3.0, getup: .6, wedgie: 2.2, noogie: 1.8, hedge: 3.4, pond: 3.6, surrender: 2.0, taunt: 1.2, cheer: 1.6, scratch: 3.5, cough: 2.2, pickpocket: .5, rummage: 1.2, plant: .8, block: .25 };
  function place(c, move, o) {
    if (!c) return null;
    for (let i = acts.length - 1; i >= 0; i--) if (acts[i].c === c) { finish(acts[i]); acts.splice(i, 1); }
    const a = { c, move, o, t: 0, dur: o.dur || DUR[move] || .5, done: o.done, f0: 0, z0: c.z || 0, clip0: c.clip, h0: c.h, hero: c === M.player() };
    acts.push(a);
    return a;
  }
  const ease = k => 1 - (1 - k) * (1 - k);
  function stepAct(a, dt) {
    const c = a.c, o = a.o, k0 = a.t / a.dur; a.t = min(a.dur, a.t + dt); const k = a.t / a.dur;
    const along = (d, f) => { const v = f(k) - f(k0), h = o.dir !== undefined ? o.dir : c.h; M.move(c, sin(h) * v * d, cos(h) * v * d); };
    if (a.real && !/^(stagger|dodge|hit|punch|shove|grab|throw|hedge|pond|surrender|knockdown|wedgie)$/.test(a.move)) return a.t >= a.dur;
    const sitDown = (z, at) => { if (a.real) return; if (!a.hero) { if (c.clip !== 'sit') { a.sat = 1; c.clip = 'sit'; } c.z = a.z0 + z * clamp(k / (at || .1), 0, 1); } else c.crouch = true; };
    switch (a.move) {
      case 'punch': along(.2, x => sin(PI * x)); break;
      case 'shove': case 'grab': case 'throw': along(.3, x => sin(PI * x)); break;
      case 'hit': along(.28, ease); break;
      case 'stagger': along(o.dist || 1.1, ease); break;
      case 'dodge': along(o.dist || 1.1, ease); break;
      case 'knockdown': { if (k < .78) sitDown(-.36, .09); else if (!a.real) { c.z = a.z0 + -.36 * (1 - (k - .78) / .22); if (a.hero) c.crouch = false; } break; }
      case 'wedgie': { if (a.real) break; if (k < .5) { c.z = a.z0 + abs(sin(k * 6 * PI)) * .12; c.h = a.h0 + sin(k * 40) * .15; } else sitDown(-.3, .6); break; }
      case 'noogie': c.h = a.h0 + sin(k * 34) * .25; break;
      case 'hedge': case 'pond': {
        const to = o.to || [c.x, c.y], dz = a.move === 'pond' ? -.5 : -.25;
        if (k < .2) { const e = k / .2; M.move(c, (to[0] - c.x) * min(1, e * 1.2), (to[1] - c.y) * min(1, e * 1.2)); }
        else if (k < .8) sitDown(dz, .3); else if (!a.real) { c.z = a.z0 + dz * (1 - (k - .8) / .2); }
        break;
      }
      case 'surrender': along(.8, ease); if (!a.real && !a.hero && c.clip !== 'stand') c.clip = 'stand'; break;
      case 'taunt': case 'cough': if (!a.hero && c.clip !== 'talk') c.clip = 'talk'; if (a.move === 'cough') c.h = a.h0 + sin(k * 25) * .12; break;
      case 'cheer': if (!a.hero && c.clip !== 'talk') c.clip = 'talk'; c.z = a.z0 + abs(sin(k * 4 * PI)) * .06; break;
      case 'scratch': c.h = a.h0 + sin(k * 30) * .3; c.z = a.z0 + abs(sin(k * 9 * PI)) * .05; if (!a.hero && c.clip !== 'talk') c.clip = 'talk'; break;
      default: break;
    }
    if (c.v !== undefined && !a.hero && a.move !== 'knockdown') c.v = 0;
    return a.t >= a.dur;
  }
  function finish(a) {
    const c = a.c;
    if (!a.hero && a.clip0 !== undefined && c.clip !== a.clip0 && a.move !== 'surrender') c.clip = a.clip0;
    if (a.move === 'knockdown' || a.move === 'wedgie' || a.move === 'hedge' || a.move === 'pond' || a.move === 'cheer' || a.move === 'scratch') c.z = a.z0;
    if (a.hero && c.crouch && (a.move === 'knockdown' || a.move === 'wedgie')) c.crouch = false;
    if (a.done) { try { a.done(); } catch (e) { /* */ } }
  }
  function stepActs(dt) { for (let i = acts.length - 1; i >= 0; i--) { const a = acts[i]; if (stepAct(a, dt)) { acts.splice(i, 1); finish(a); } } }

  // ------------------------------------------------------------ pockets and cash
  M.ITEMS = {};
  M.item = (id, def) => { M.ITEMS[id] = Object.assign({ id, name: id, text: '', kind: 'loot' }, def); return M.ITEMS[id]; };
  const store = {};
  const flag = (k, v) => { const S = S13(); if (S && S.flag) return v === undefined ? S.flag(k) : S.flag(k, v); if (v === undefined) return store[k]; store[k] = v; return v; };
  M.flag = flag;
  const inv = () => Object.assign({}, flag('inv') || {});
  M.has = id => (inv()[id] || 0) > 0;
  M.give = (id, n) => { const o = inv(); o[id] = (o[id] || 0) + (n || 1); flag('inv', o); const it = M.ITEMS[id]; if (it && !M.quietToast) M.toast(it.name, it.kind === 'kit' ? 'In your pocket' : 'Pocketed'); return o[id]; };
  M.take = (id, n) => { const o = inv(); if (!o[id]) return false; o[id] -= (n || 1); if (o[id] <= 0) delete o[id]; flag('inv', o); return true; };
  M.pockets = () => { const o = inv(); return Object.keys(o).map(id => Object.assign({ n: o[id] }, M.ITEMS[id] || { id, name: id })); };
  M.cash = () => { const X = root.Money13; if (X) { try { const v = typeof X.balance === 'function' ? X.balance() : typeof X.cash === 'function' ? X.cash() : X.balance; if (typeof v === 'number') return v; } catch (e) { /* */ } } const c = flag('cash'); return c === undefined || c === null ? 60 : +c; };
  M.spend = (n, why) => {
    const X = root.Money13; if (X && typeof X.spend === 'function') { try { return X.spend(n, why) !== false; } catch (e) { return false; } }
    const c = M.cash(); if (c < n) return false; flag('cash', c - n); return true;
  };
  M.earn = (n, why) => { const X = root.Money13; if (X && typeof (X.earn || X.add) === 'function') { try { (X.earn || X.add)(n, why); return; } catch (e) { /* */ } } flag('cash', M.cash() + n); };
  M.rep = (g, n, why) => { const R = root.Rep13; if (R) R.add(g, n, why); };
  // the clock: a prank takes ten minutes, a theft five (spec §5.2, §5.3); only inside a Play13 window, never past its end
  M.spendTime = mins => { const P = root.Play13; if (!P || typeof P.advance !== 'function') return 0; try { return P.advance(mins) || 0; } catch (e) { return 0; } };
  M.demerits = () => { const R = root.Rep13; return R ? R.demerits() : +flag('play.demerits') || 0; };
  M.clearDemerits = () => { const R = root.Rep13; if (R && R.clearDemerits) R.clearDemerits(); else flag('play.demerits', 0); };
  M.demerit = (n, why) => { const R = root.Rep13; const d = R ? R.demerit(n, why) : (flag('play.demerits', (+flag('play.demerits') || 0) + n)); M.toast('Demerit', why ? why + ' \u00b7 ' + d : String(d), true); return d; };

  // ------------------------------------------------------------ E prompts: the nearest spot in front of him; hold E where a spot says hold
  const spots = [];
  M.spots = spots;
  M.spot = sp => { M.unspot(sp.id); spots.push(Object.assign({ r: 1.4, hold: 0, kind: 'steal' }, sp)); return sp; };
  M.unspot = id => { for (let i = spots.length - 1; i >= 0; i--) if (spots[i].id === id) spots.splice(i, 1); };
  M.prompt = null; let prog = 0, progSpot = null;
  const at = sp => { try { return typeof sp.at === 'function' ? sp.at() : sp.at; } catch (e) { return null; } };
  function pickSpot(p) {
    let best = null, bs = 1e9;
    for (const sp of spots) {
      if (!M.allowed(sp.kind)) continue;
      if (sp.when) { try { if (!sp.when()) continue; } catch (e) { continue; } }
      if (sp.scene && page && page.scene && sp.scene !== page.scene()) continue;
      const q = at(sp); if (!q) continue;
      const d = hypot(q[0] - p.x, q[1] - p.y); if (d > sp.r) continue;
      const ang = abs(wrap(atan2(q[0] - p.x, q[1] - p.y) - p.h)); if (d > .8 && ang > (sp.cone || 1.4)) continue;
      const s = d * (1 + ang); if (s < bs) { bs = s; best = sp; }
    }
    return best;
  }
  function stepSpots(dt, p) {
    const I = root.Interact13, theirs = I && I.target && I.target();
    const sp = theirs || (M.fighting && M.fighting()) || M.choosing ? null : pickSpot(p);
    if (sp !== progSpot) { if (progSpot && prog > 0 && progSpot.cancel) try { progSpot.cancel(); } catch (e) { /* */ } prog = 0; progSpot = sp; }
    M.prompt = sp;
    if (!sp) { hits.use = hits.use && theirs ? 0 : hits.use; return; }
    const usePress = M.pressed('use');
    if (!sp.hold) { if (usePress) { try { sp.use(); } catch (e) { console.error(e); } } return; }
    if (held.use || (usePress && prog === 0)) {
      if (prog === 0 && sp.start) { try { if (sp.start() === false) return; } catch (e) { /* */ } }
      prog += dt / sp.hold;
      let ok = true; if (sp.during) { try { ok = sp.during(prog, dt) !== false; } catch (e) { ok = false; } }
      if (!ok) { prog = 0; progSpot = null; M.prompt = null; return; }
      if (prog >= 1) { prog = 0; try { sp.use(); } catch (e) { console.error(e); } }
    } else if (prog > 0) { if (sp.cancel) try { sp.cancel(); } catch (e) { /* */ } prog = 0; }
  }
  M.progress = () => prog;

  // ------------------------------------------------------------ the screen: prompt, key hints, bars, a line, a toast, a choice; markers over people
  const marks = {};
  M.mark = (id, o) => { if (!o) { delete marks[id]; return; } marks[id] = Object.assign(marks[id] || {}, o); };
  let say = [], sayT = 0, toastT = 0, hintTxt = '';
  M.say = (who, text, ms) => { if (!text) return; say.push([who, text, ms || 1000 + text.length * 55]); const P = root.People; if (P && P.say && who && who !== 'ELI') try { P.say(who, ms || 1500); } catch (e) { /* */ } };
  M.hush = () => { say.length = 0; sayT = 0; if (hud) hud.say.style.opacity = 0; };
  M.toast = (title, sub, bad) => { if (!hud) return; hud.toast.innerHTML = '<b></b><i></i>'; hud.toast.firstChild.textContent = title; hud.toast.lastChild.textContent = sub || ''; hud.toast.classList.toggle('bad', !!bad); hud.toast.style.opacity = 1; toastT = 2.6; };
  M.hint = t => { hintTxt = t || ''; };
  M.bars = null;          // { a: {name, v}, b: {name, v} } while a fight is on (fight13.js sets it)
  M.choosing = null;      // { title, options: [{ key, label, act }], t, timeout, def }
  M.choose = o => { M.choosing = Object.assign({ t: 0, timeout: 6 }, o); for (const k in hits) hits[k] = 0; drawChoice(); return M.choosing; };
  const KEYNAME = { hit: 'F', shove: 'Space', block: 'Q', grab: 'G', target: 'C', taunt: 'T', use: 'E', bribe: 'B' };
  const PADNAME = { hit: 'X', shove: 'B', block: 'LB', grab: 'RB', target: 'R3', taunt: '\u2191', use: 'A', bribe: 'Y' };
  M.keyName = a => (lastDev === 'pad' ? PADNAME : KEYNAME)[a] || a;
  M.keys = list => list.map(([a, t]) => '<b>' + M.keyName(a) + '</b>' + t).join('');
  function makeHud() {
    if (hud) return;
    const doc = document, el = (page && page.stage) || doc.getElementById('stage') || doc.body; if (!el) return;
    const box = doc.createElement('div'); box.id = 'mischief13';
    box.innerHTML = '<style>#mischief13{position:absolute;inset:0;pointer-events:none;z-index:37;font-family:Georgia,"Times New Roman",serif;color:#eadfc4;text-shadow:0 1px 3px #000}' +
      '#mischief13 canvas{position:absolute;left:0;top:0;width:100%;height:100%}' +
      '#mischief13 .tip{position:absolute;left:0;right:0;bottom:15%;text-align:center;font-size:clamp(11px,1.2vw,17px);letter-spacing:.18em;text-transform:uppercase;opacity:0;transition:opacity .15s}' +
      '#mischief13 b{display:inline-block;min-width:1.5em;margin:0 .6em 0 1.1em;padding:.15em .35em;border:1px solid #c9a24a;border-radius:.3em;color:#c9a24a;letter-spacing:0;font-family:Helvetica,Arial,sans-serif;font-weight:normal;background:rgba(8,10,18,.6)}' +
      '#mischief13 .tip b:first-child,#mischief13 .keys b:first-child{margin-left:0}' +
      '#mischief13 .tip b.ring{background:conic-gradient(rgba(201,162,74,.85) var(--k,0%),rgba(8,10,18,.6) 0)}' +
      '#mischief13 .keys{position:absolute;left:0;right:0;bottom:7.5%;text-align:center;font-size:clamp(9px,.9vw,13px);letter-spacing:.14em;text-transform:uppercase;opacity:0;transition:opacity .3s;color:#cfc4a8}' +
      '#mischief13 .bars{position:absolute;left:50%;top:4.2%;transform:translateX(-50%);display:flex;gap:2.2em;opacity:0;transition:opacity .25s;font-size:clamp(9px,.95vw,13px);letter-spacing:.2em;text-transform:uppercase}' +
      '#mischief13 .bars div{width:11em;text-align:center}#mischief13 .bars i{display:block;height:.45em;margin-top:.35em;border:1px solid rgba(201,162,74,.7);border-radius:.3em;background:rgba(8,12,26,.6);overflow:hidden}' +
      '#mischief13 .bars u{display:block;height:100%;background:#c9a24a;transition:width .12s}#mischief13 .bars div.low u{background:#e0603c}#mischief13 .bars div+div u{margin-left:auto}' +
      '#mischief13 .say{position:absolute;left:50%;bottom:21%;transform:translateX(-50%);max-width:62%;padding:.6em 1.3em .7em;background:rgba(8,12,26,.8);border:1px solid rgba(201,162,74,.6);border-radius:.4em;text-align:center;opacity:0;transition:opacity .2s;font-size:clamp(12px,1.3vw,19px);line-height:1.35}' +
      '#mischief13 .say em{display:block;font-size:.64em;letter-spacing:.2em;color:#c9a24a;font-style:normal;margin-bottom:.2em}' +
      '#mischief13 .toast{position:absolute;right:3.5%;top:29%;text-align:right;opacity:0;transition:opacity .3s;letter-spacing:.16em;text-transform:uppercase}' +
      '#mischief13 .toast b{display:block;border:0;margin:0;padding:0;background:none;color:#f3d98a;font:600 clamp(12px,1.3vw,19px) Georgia,serif;letter-spacing:.1em}#mischief13 .toast i{display:block;font-size:clamp(9px,.85vw,12px);color:#d9d2bd}' +
      '#mischief13 .toast.bad b{color:#ff8a66}' +
      '#mischief13 .pick{position:absolute;left:50%;bottom:33%;transform:translateX(-50%);padding:.55em 1.2em .7em;background:rgba(8,12,26,.86);border:1px solid rgba(201,162,74,.6);border-radius:.4em;text-align:center;opacity:0;transition:opacity .2s;font-size:clamp(11px,1.15vw,16px);white-space:nowrap}' +
      '#mischief13 .pick em{display:block;font-style:normal;font-size:.8em;letter-spacing:.18em;text-transform:uppercase;color:#c9a24a;margin-bottom:.4em}' +
      'html.s13-still #mischief13 .tip,html.s13-still #mischief13 .keys{opacity:0!important}</style>' +
      '<canvas></canvas><div class="bars"><div><span></span><i><u></u></i></div><div><span></span><i><u></u></i></div></div><div class="say"></div><div class="toast"></div><div class="pick"></div><div class="tip"></div><div class="keys"></div>';
    el.appendChild(box);
    const q = s => box.querySelector(s);
    hud = { box, cv: q('canvas'), bars: q('.bars'), say: q('.say'), toast: q('.toast'), pick: q('.pick'), tip: q('.tip'), keys: q('.keys') };
    hud.g = hud.cv.getContext('2d');
    hud.barA = hud.bars.children[0]; hud.barB = hud.bars.children[1];
  }
  function drawChoice() {
    if (!hud) return; const C = M.choosing;
    if (!C) { hud.pick.style.opacity = 0; return; }
    const h = '<em>' + (C.title || '') + '</em>' + C.options.map(o => '<b>' + M.keyName(o.key) + '</b>' + o.label).join('');
    if (hud.pick.dataset.h !== h) { hud.pick.dataset.h = h; hud.pick.innerHTML = h; }
    hud.pick.style.opacity = 1;
  }
  function stepChoice(dt) {
    const C = M.choosing; if (!C) return;
    C.t += dt;
    let picked = null;
    C.options.forEach((o, i) => { if (!picked && (M.pressed(o.key) || M.pressed('opt' + (i + 1)))) picked = o; });
    if (!picked && C.t > C.timeout) picked = C.options.find(o => o.key === C.def) || C.options[0];
    if (picked) { M.choosing = null; drawChoice(); try { picked.act(); } catch (e) { console.error(e); } }
  }
  // the scene's camera → screen (as systems/marks13.js does it)
  function basis(c, asp) {
    const e = c.eye; let f = [c.at[0] - e[0], c.at[1] - e[1], c.at[2] - e[2]]; const l = hypot(f[0], f[1], f[2]) || 1; f = f.map(v => v / l);
    let r = [f[1], -f[0], 0]; const rl = hypot(r[0], r[1]) || 1e-6; r = [r[0] / rl, r[1] / rl, 0];
    const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
    return { e, f, r, u, T: 1 / Math.tan((c.fov || 1) / 2), asp };
  }
  function proj(B, p, W, H) {
    const d = [p[0] - B.e[0], p[1] - B.e[1], p[2] - B.e[2]], w = d[0] * B.f[0] + d[1] * B.f[1] + d[2] * B.f[2]; if (w < .2) return null;
    const x = (d[0] * B.r[0] + d[1] * B.r[1] + d[2] * B.r[2]) * B.T / B.asp / w, y = (d[0] * B.u[0] + d[1] * B.u[1] + d[2] * B.u[2]) * B.T / w;
    return [(x * .5 + .5) * W, (.5 - y * .5) * H, w];
  }
  M.project = (p) => { if (!page || !page.cam || !hud) return null; const c = page.cam(); if (!c || !c.eye) return null; const W = hud.cv.width, H = hud.cv.height; return proj(basis(c, W / max(1, H)), p, W, H); };
  function drawMarks(t) {
    const cv = hud.cv, g = hud.g, W = Math.round(cv.clientWidth), H = Math.round(cv.clientHeight);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    g.clearRect(0, 0, W, H);
    if (M.quiet() || !page || !page.cam) return;
    let c = null; try { c = page.cam(); } catch (e) { c = null; } if (!c || !c.eye) return;
    const B = basis(c, W / max(1, H));
    for (const id in marks) {
      const m = marks[id]; let p = null; try { if (m.when && !m.when()) continue; p = typeof m.at === 'function' ? m.at() : m.at; } catch (e) { continue; }
      if (!p) continue; const s = proj(B, p, W, H); if (!s || s[0] < -40 || s[0] > W + 40) continue;
      const k = clamp(9 / s[2], .45, 1.6), col = m.color || '#f3d98a';
      g.save(); g.translate(s[0], s[1]); g.scale(k, k); g.fillStyle = col; g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 3;
      if (m.kind === 'lock') { const b = sin(t * 5) * 2; g.beginPath(); g.moveTo(-9, -14 + b); g.lineTo(9, -14 + b); g.lineTo(0, -3 + b); g.closePath(); g.stroke(); g.fill(); }
      else if (m.kind === 'item') { const a = .5 + .5 * sin(t * 4 + (m.seed || 0)); g.globalAlpha = .45 + .55 * a; g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 3 : 9, q = i * PI / 4 + t; g.lineTo(sin(q) * r, -cos(q) * r); } g.closePath(); g.fill(); }
      else if (m.kind === 'cloud') { g.globalAlpha = m.alpha === undefined ? .55 : m.alpha; g.fillStyle = col; for (let i = 0; i < 7; i++) { const q = i * 0.9 + t * .6; g.beginPath(); g.arc(sin(q) * 26 * (m.r || 1), -cos(q * 1.3) * 12 * (m.r || 1) - 10, 18 * (m.r || 1), 0, 2 * PI); g.fill(); } }
      else { g.font = 'bold 26px Georgia,serif'; g.textAlign = 'center'; g.strokeText(m.text || '!', 0, 0); g.fillText(m.text || '!', 0, 0); }
      g.restore();
    }
  }
  function stepHud(dt, t) {
    if (!hud) return;
    const quiet = M.quiet();
    // the prompt
    let tip = '';
    if (M.prompt && !quiet) { const sp = M.prompt, lab = typeof sp.label === 'function' ? sp.label() : sp.label; tip = '<b class="' + (sp.hold ? 'ring' : '') + '" style="--k:' + (prog * 100).toFixed(0) + '%">' + M.keyName('use') + '</b>' + (lab || ''); }
    if (hud.tip.dataset.h !== tip) { hud.tip.dataset.h = tip; hud.tip.innerHTML = tip; }
    hud.tip.style.opacity = tip ? 1 : 0;
    const kh = quiet ? '' : hintTxt; if (hud.keys.dataset.h !== kh) { hud.keys.dataset.h = kh; hud.keys.innerHTML = kh; } hud.keys.style.opacity = kh ? 1 : 0;
    // bars
    const Bs = M.bars; hud.bars.style.opacity = Bs && !quiet ? 1 : 0;
    if (Bs) for (const [el, o] of [[hud.barA, Bs.a], [hud.barB, Bs.b]]) { if (!o) { el.style.visibility = 'hidden'; continue; } el.style.visibility = 'visible'; el.firstChild.textContent = o.name; el.lastChild.firstChild.style.width = (clamp(o.v, 0, 1) * 100).toFixed(0) + '%'; el.classList.toggle('low', o.v < .3); }
    // the line
    if (sayT > 0) { sayT -= dt * 1000; if (sayT <= 0) hud.say.style.opacity = 0; }
    else if (say.length && sayT > -150) sayT -= dt * 1000;
    else if (say.length) { const [w, x, ms] = say.shift(); hud.say.innerHTML = '<em></em><span></span>'; hud.say.firstChild.textContent = w || ''; hud.say.lastChild.textContent = x; hud.say.style.opacity = quiet ? 0 : 1; sayT = ms; }
    if (toastT > 0) { toastT -= dt; if (toastT <= 0) hud.toast.style.opacity = 0; }
    drawChoice();
    drawMarks(t);
  }

  // ------------------------------------------------------------ every frame
  const systems = [];
  M.use = sys => { if (systems.indexOf(sys) < 0) systems.push(sys); return M; };
  M.systems = systems;
  let clock = 0;
  M.tick = function (dt) {
    dt = clamp(dt || 0, 0, .1); clock += dt;
    pollPad();
    stepActs(dt);
    const p = M.player();
    if (M.choosing && !M.quiet()) stepChoice(dt);
    for (const s of systems) { try { s.tick(dt, p); } catch (e) { console.error(e); } }
    if (p) { stepGlancers(dt, p); stepSpots(dt, p); }
    stepHud(dt, clock);
    for (const k in hits) hits[k] = 0;            // a press not taken this frame is gone
  };
  // only the HUD (the line, the toast, a prompt fading): for scenes where nothing else of mischief runs, so a line said outside finishes instead of hanging there
  M.tickHud = function (dt) { dt = clamp(dt || 0, 0, .1); clock += dt; stepHud(dt, clock); for (const k in hits) hits[k] = 0; };
  M.clock = () => clock;
  M.reset = () => { for (const k in store) delete store[k]; acts.length = 0; spots.length = 0; glancers.length = 0; M.blocked.clear(); M.choosing = null; M.bars = null; };
  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
