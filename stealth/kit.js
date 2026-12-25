/* stealth/kit.js · The 13th Sign · a reusable sneaking set-up for any on-foot page (mischief, 24 Dec 2026). window.StealthKit
 *
 * Friday's two sneaks (opening/sneak.js: Mr. Briggs at 3:30 AM; opening/lodgegate/yardguard.js: Briggs at 10:50 PM) proved the pieces;
 * this is the same thing made general, built on stealth.js (Stealth.create, never the shared Stealth.sim) and leaving those two files alone:
 *   guards walking rounds, with or without a torch (the light drawn on the floor where it falls, Eli's own shape cut out of it; the yard's
 *   shader torch too, through YardGuard.torch, when the page has it) · hiding places (crouched inside one he is out of sight unless a guard
 *   comes close) · peeking (hold Q while hidden: every guard's "?" or "!" and his light show wherever he is, but the hide gives you away
 *   from further off) · distractions (G throws a coin where he is looking: the nearest guard who hears it goes to look) · noisy ground
 *   (gravel carries a walk much further than grass) · the eye at the top of the screen (how close to being seen, and which way) ·
 *   caught: the guard's lines (Esc skips), then back to the last safe place, never to black, never a game over.
 *
 *   const run = StealthKit.start(page, cfg)     page: { scene() → name, player(), cam() → {eye, at, fov}, canvas(), stage, chars(), spawn(look, x, y, h, o), solid(x, y), yard }
 *   every frame: run.step(dt)                  run.stop() · run.sim · run.crouch(on) · run.coin() · run.caughtN · run.put(x, y, h, crouch)
 *   cfg: { name, areas, boxes, sightBoxes, hides, lights, ambient, safe, player, options,
 *          guards: [{ who, id, name, look | char, x, y, h, route, loop, torch: { range, half } | null, barks, ...Stealth.BASE overrides }],
 *          loud: [{ rect, walk, run }]  (footstep radius on that ground, metres),
 *          checkpoints: [{ id, zone: p => bool, p: [x, y, h, crouch] }],
 *          caught: (n, guard) => [[WHO, text], ...], onCaught(guard, n), onBack(guard, n), coins: 3, tip: 'first-time words', gait: 'walk' }
 * Keys: C crouch (pad B) · Q peek (pad LB) · G coin (pad RB). Shift and WASD as the page has them.
 */
(function (root) {
  'use strict';
  const { sin, cos, atan2, hypot, min, max, abs, PI } = Math;
  const DEG = PI / 180;
  const wrap = a => { a %= 2 * PI; return a > PI ? a - 2 * PI : a < -PI ? a + 2 * PI : a; };
  const S13 = () => root.Sign13;
  const now = () => (root.performance ? root.performance.now() : Date.now());
  let live = null;                                    // one at a time

  function start(page, cfg) {
    const St = root.Stealth; if (!St) throw Error('StealthKit: stealth.js is not loaded');
    if (live) live.stop();
    const p0 = page.player();
    // the guards: the page's own people, or new ones in the cast's looks
    const defs = cfg.guards.map(g => Object.assign({ loop: 'loop', hearing: 1, range: 10, half: 48 * DEG }, g));
    const sim = St.create({ areas: cfg.areas, boxes: cfg.boxes, sightBoxes: cfg.sightBoxes, hides: cfg.hides || [], lights: cfg.lights || [], ambient: cfg.ambient ?? .35, safe: cfg.safe || [],
      options: Object.assign({ shoutRadius: 0, lightMin: .42, seed: 13 }, cfg.options), player: Object.assign({ crouchHeight: .6, crouch: .9 }, cfg.player),
      guards: defs.map(d => { const o = Object.assign({}, d); delete o.char; delete o.look; return o; }),
      onSeen: g => caught(g), onCaught: g => caught(g),
      onBark: (g, text, kind) => { if (kind === 'caught' || kind === 'seen' || kind === 'backup' || !text || held) return; say(g.name.toUpperCase(), text); },
      onNotice: () => { const s = root.Sound13; s && s.ui && s.ui('tick'); } });
    const chars = {};
    for (const d of defs) {
      let c = d.char || null;
      if (!c && page.spawn) c = page.spawn(d.look || d.who, d.x, d.y, d.h || 0, { who: (d.name || d.who).toUpperCase(), clip: 'idle', mrole: 'staff', mcrowd: false, mfight: false });
      if (c) { sim.bind(d.id, c); chars[d.id] = c; }
    }
    sim.update(0, p0);
    const run = live = { sim, chars, cfg, on: true, caughtN: 0, coins: cfg.coins ?? 3, cp: 0, snaps: [sim.snapshot()] };
    let held = 0, grace = 0, prev = null, taught = 0, t0 = now(), lastSay = 0, peek = false, peekWas = null, padWas = {}, gaitWas;
    const S = S13(); if (S) { gaitWas = S.gait; S.gait = cfg.gait || 'walk'; }

    // ---------- the screen: our own layer (floor light, markers) and words
    let layer = null, ctx = null, box = null, eyeEl = null, sayEl = null, tipEl = null; const marks = {};
    function makeLayer() {
      if (layer || typeof document === 'undefined') return;
      const cv = page.canvas(); if (!cv) return;
      layer = document.createElement('canvas'); layer.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;mix-blend-mode:screen;filter:blur(1.5px);opacity:0;transition:opacity .5s';
      cv.after(layer); ctx = layer.getContext('2d');
      box = document.createElement('div'); box.style.cssText = 'position:absolute;inset:0;pointer-events:none;font-family:Georgia,"Times New Roman",serif;color:#eadfc4;text-shadow:0 1px 3px #000;z-index:36';
      (page.stage || cv.parentNode).append(box);
      box.innerHTML = '<style>.skit-eye{position:absolute;left:50%;top:3.2%;width:7.4%;transform:translateX(-50%);text-align:center;opacity:0;transition:opacity .25s;color:#eadfc4;font-size:clamp(9px,.95vw,13px);letter-spacing:.2em;text-transform:uppercase}' +
        '.skit-eye svg{display:block;width:100%;overflow:visible}.skit-eye.suspicious,.skit-eye.searching{color:#f0b63f}.skit-eye.hunted{color:#ff5a3c}.skit-eye.hidden{color:#8fb6e8}.skit-eye div{margin-top:-1.1em;min-height:1.2em}' +
        '.skit-say{position:absolute;left:50%;bottom:21%;transform:translateX(-50%);max-width:62%;padding:.65em 1.3em .75em;background:rgba(8,12,26,.82);border:1px solid rgba(201,162,74,.6);border-radius:.4em;text-align:center;opacity:0;transition:opacity .2s;font-size:clamp(12px,1.35vw,20px);line-height:1.35}' +
        '.skit-say b{display:block;font-size:.66em;letter-spacing:.2em;color:#c9a24a;font-weight:normal;margin-bottom:.2em}' +
        '.skit-tip{position:absolute;left:0;right:0;bottom:11%;text-align:center;opacity:0;transition:opacity .35s;font-size:clamp(11px,1.2vw,17px);letter-spacing:.16em;text-transform:uppercase}' +
        '.skit-tip b{display:inline-block;min-width:1.5em;line-height:1.5em;border:1px solid #c9a24a;border-radius:5px;background:rgba(8,10,18,.75);color:#c9a24a;margin:0 .6em 0 1.2em;letter-spacing:0;font-weight:normal}.skit-tip b:first-child{margin-left:0}' +
        '.skit-mk{position:absolute;transform:translate(-50%,-100%);font:bold clamp(16px,2.2vw,30px) Georgia,serif;opacity:0;transition:opacity .15s}.s13-still .skit-say,.s13-still .skit-tip,.s13-still .skit-eye{opacity:0!important}</style>' +
        '<div class="skit-eye"><svg viewBox="0 0 80 80"><g class="skit-dir"><path d="M40 3 l6 9 h-12z" fill="currentColor"/></g><path d="M18 40 Q40 22 62 40 Q40 58 18 40z" fill="rgba(5,7,14,.6)" stroke="currentColor" stroke-width="2.4"/><circle cx="40" cy="40" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><circle class="skit-iris" cx="40" cy="40" r="2" fill="currentColor"/></svg><div></div></div>' +
        '<div class="skit-say"></div><div class="skit-tip"></div>';
      eyeEl = box.querySelector('.skit-eye'); sayEl = box.querySelector('.skit-say'); tipEl = box.querySelector('.skit-tip');
    }
    const say = (who, text, ms) => { if (!sayEl) return; sayEl.innerHTML = '<b></b><span></span>'; sayEl.firstChild.textContent = who; sayEl.lastChild.textContent = text; sayEl.style.opacity = 1; lastSay = now() + (ms || 1100 + text.length * 60); };
    const tip = html => { if (!tipEl) return; if (tipEl.dataset.k !== html) { tipEl.dataset.k = html; tipEl.innerHTML = html; } const s = S13(); tipEl.style.opacity = html && !(s && s.busy) ? 1 : 0; };
    run.say = say; run.tip = tip;
    function marker(g) { let m = marks[g.id]; if (!m) { m = marks[g.id] = document.createElement('div'); m.className = 'skit-mk'; box.append(m); } return m; }

    // ---------- camera maths (as opening/sneak.js)
    function cam() { const c = page.cam(), e = c.eye, f = [c.at[0] - e[0], c.at[1] - e[1], c.at[2] - e[2]], l = hypot(...f), F = f.map(v => v / l), rl = hypot(F[0], F[1]) || 1e-6, r = [F[1] / rl, -F[0] / rl, 0], u = [r[1] * F[2], -r[0] * F[2], r[0] * F[1] - r[1] * F[0]]; const cv = page.canvas(); return { e, F, r, u, T: 1 / Math.tan(c.fov / 2), asp: cv.width / cv.height }; }
    const toC = (C, q) => { const d = [q[0] - C.e[0], q[1] - C.e[1], q[2] - C.e[2]]; return [C.r[0] * d[0] + C.r[1] * d[1], C.u[0] * d[0] + C.u[1] * d[1] + C.u[2] * d[2], C.F[0] * d[0] + C.F[1] * d[1] + C.F[2] * d[2]]; };
    const toS = (C, q, W, H) => [(.5 + .5 * q[0] * C.T / C.asp / q[2]) * W, (.5 - .5 * q[1] * C.T / q[2]) * H];
    function poly(C, pts, W, H) { const N = .2, q = pts.map(p => toC(C, p)), o = []; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length], ia = a[2] >= N, ib = b[2] >= N; if (ia) o.push(a); if (ia !== ib) { const t = (N - a[2]) / (b[2] - a[2]); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, N]); } } return o.map(c => toS(C, c, W, H)); }
    function fan(world, g, R, H, n, z) { const out = []; for (let i = 0; i <= n; i++) { const a = g.h - H + 2 * H * i / n, sx = sin(a), cy = cos(a); let d = R; if (!world.los(g.x, g.y, g.eye || 1.6, g.x + sx * R, g.y + cy * R, z)) { let s = .35; while (s < R && world.los(g.x, g.y, g.eye || 1.6, g.x + sx * s, g.y + cy * s, z)) s += .35; let lo = max(0, s - .35), hi = min(R, s); for (let k = 0; k < 4; k++) { const m = (lo + hi) / 2; if (world.los(g.x, g.y, g.eye || 1.6, g.x + sx * m, g.y + cy * m, z)) lo = m; else hi = m; } d = lo; } out.push([sx * d, cy * d]); } return out; }
    const COL = { patrol: [255, 232, 186], return: [255, 232, 186], suspicious: [255, 186, 72], investigate: [255, 186, 72], search: [255, 170, 60], chase: [255, 84, 56], caught: [255, 84, 56] };
    const fades = {};
    function drawGuard(C, W, H, g, fade) {
      if (fade < .01) return; const c = COL[g.state] || COL.patrol, R = g.viewRange || g.range, Hh = g.viewHalf || g.half, t = g.torch, z0 = .03, world = sim.world;
      const band = (rays, alpha, rings) => { for (let k = 0; k < rings; k++) { const t0 = k / rings, t1 = (k + 1) / rings, a = alpha * (1 - t0 * .85), P = []; for (const r of rays) P.push([g.x + r[0] * t0, g.y + r[1] * t0, z0]); for (let i = rays.length - 1; i >= 0; i--) P.push([g.x + rays[i][0] * t1, g.y + rays[i][1] * t1, z0]); const s = poly(C, P, W, H); if (s.length < 3) continue; ctx.beginPath(); ctx.moveTo(s[0][0], s[0][1]); for (let i = 1; i < s.length; i++) ctx.lineTo(s[i][0], s[i][1]); ctx.closePath(); ctx.fillStyle = 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (a * fade).toFixed(3) + ')'; ctx.fill(); } };
      band(fan(world, g, R, Hh, 22, .5), peek ? .22 : .15, 4);
      if (t) band(fan(world, g, min(t.range, R * 1.15), t.half, 14, .4), page.yard && page.yard.ENV && page.yard.ENV.torchB ? .22 : .5, 5);
      const m = marker(g), lv = g.state === 'chase' || g.state === 'caught' ? '!' : g.s > .3 || g.state === 'investigate' || g.state === 'search' ? '?' : peek ? '\u00b7' : '', h = toC(C, [g.x, g.y, z0 + 2.25]);
      if (!lv || h[2] < .4 || fade < .5) m.style.opacity = 0; else { const [x, y] = toS(C, h, 1, 1); m.textContent = lv; m.style.color = lv === '!' ? '#ff5a3c' : lv === '?' ? '#f0b63f' : '#8fb6e8'; m.style.left = (x * 100).toFixed(2) + '%'; m.style.top = (y * 100).toFixed(2) + '%'; m.style.opacity = x > 0 && x < 1 && y > 0 && y < 1 ? 1 : 0; }
    }
    function draw() {
      if (!layer) return;
      const here = run.on && page.scene() === (cfg.scene || page.scene());
      layer.style.opacity = here ? 1 : 0; if (!here) { for (const k in marks) marks[k].style.opacity = 0; return; }
      const cv = page.canvas(), W = max(2, cv.clientWidth * .5 | 0), H = max(2, cv.clientHeight * .5 | 0); if (layer.width !== W || layer.height !== H) { layer.width = W; layer.height = H; } ctx.clearRect(0, 0, W, H);
      const C = cam();
      for (const g of sim.guards) { const e = C.e, seen = peek || sim.world.los(e[0], e[1], min(e[2], 2.6), g.x, g.y, 1.1) || hypot(e[0] - g.x, e[1] - g.y) < 4; fades[g.id] = (fades[g.id] || 0) + ((seen ? 1 : 0) - (fades[g.id] || 0)) * .15; drawGuard(C, W, H, g, fades[g.id]); }
      const p = page.player(); if (p) { const z = p.z || 0, f = toC(C, [p.x, p.y, z + .02]), h = toC(C, [p.x, p.y, z + (p.crouch ? 1.05 : 1.82)]);
        if (f[2] > .25 && h[2] > .25) { const [fx, fy] = toS(C, f, W, H), [hx, hy] = toS(C, h, W, H), w = .34 * C.T / f[2] * H * .5; ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse((fx + hx) / 2, (fy + hy) / 2, max(4, w), max(6, abs(fy - hy) / 2 + w * .5), 0, 0, 2 * PI); ctx.fill(); ctx.restore(); } }
    }
    function eye(o) {
      if (!eyeEl) return; const d = o && o.detect, lv = held ? 'hunted' : d ? d.level : 'clear', v = d ? (lv === 'hidden' ? .8 : min(1, d.value * 4)) : 0, s = S13();
      eyeEl.style.opacity = run.on && d && !(s && s.busy) && (d.value > .02 || lv === 'hidden') ? max(.35, v) : 0;
      if (eyeEl.dataset.lv !== lv) { eyeEl.dataset.lv = lv; eyeEl.className = 'skit-eye ' + lv; eyeEl.lastChild.textContent = { hidden: peek ? 'Peeking' : 'Hidden', suspicious: 'Noticed', searching: 'Searching', hunted: 'Seen' }[lv] || ''; }
      if (!d) return; eyeEl.querySelector('.skit-iris').setAttribute('r', (1.5 + 7.5 * d.value).toFixed(1));
      const g = sim.guard(d.guard) || sim.guards[0], c = cam(), yaw = atan2(c.F[0], c.F[1]), p = page.player(), dir = d.value > .02 && isFinite(d.dist) ? d.dir : atan2(g.x - p.x, g.y - p.y), ar = eyeEl.querySelector('.skit-dir');
      ar.style.opacity = d.value > .02 || lv === 'hidden' && hypot(g.x - p.x, g.y - p.y) < 14 ? 1 : 0; ar.setAttribute('transform', 'rotate(' + (wrap(dir - yaw) / DEG).toFixed(0) + ' 40 40)');
    }

    // ---------- keys: C crouch, Q peek (held), G a coin
    const keys = {};
    function key(e) {
      if (!run.on || page.scene() !== (cfg.scene || page.scene())) return; const s = S13(); if (s && s.busy) return;
      if (e.type === 'keyup') { keys[e.code] = 0; return; }
      if (e.repeat) return; keys[e.code] = 1;
      if (e.code === 'KeyC' && !held) { crouch(!page.player().crouch); e.preventDefault(); }
      if (e.code === 'KeyG' && !held) { coin(); e.preventDefault(); }
    }
    if (typeof root.addEventListener === 'function') { root.addEventListener('keydown', key, true); root.addEventListener('keyup', key, true); }
    function crouch(v) { const p = page.player(); p.crouch = !!v; p.cr = v ? 1 : 0; if (v) taught = 1; }
    // a coin, thrown where he is looking: it lands on the first solid thing or 8 m out, and makes a noise there
    function coin() {
      if (run.coins <= 0 || held) return false;
      const p = page.player(); let dir = p.h; try { const c = page.cam(); dir = atan2(c.at[0] - c.eye[0], c.at[1] - c.eye[1]); } catch (e) { /* his heading */ }
      let d = 1.5, x = p.x, y = p.y; while (d < 8) { const nx = p.x + sin(dir) * d, ny = p.y + cos(dir) * d; if (page.solid && page.solid(nx, ny)) break; x = nx; y = ny; d += .25; }
      run.coins--; sim.noise(x, y, 7.5, { kind: 'coin' }); run.lastCoin = [x, y, now()];
      const s = root.Sound13; s && s.ui && s.ui('tick');
      return true;
    }
    run.coin = coin; run.crouch = crouch;

    // ---------- caught: lines, then back to the last safe place
    async function caught(g) {
      if (held || grace > 0) return; held = 1; run.caughtN++;
      const p = page.player(); p.vx = p.vy = p.v = 0; const Y = page.yard; if (Y && Y.keys) for (const k in Y.keys) Y.keys[k] = 0; if (sayEl) sayEl.style.opacity = 0;
      const turn = atan2(p.x - g.x, p.y - g.y); g.h = turn; if (g.char) g.char.h = turn;
      if (cfg.onCaught) try { cfg.onCaught(g, run.caughtN); } catch (e) { console.error(e); }
      const L = (cfg.caught && cfg.caught(run.caughtN, g)) || [[g.name.toUpperCase(), 'Back you go.']];
      const S = S13(), cs = S && S.cutscene ? S.cutscene.begin({ label: (cfg.name || 'stealth') + '-caught' }) : null;
      if (S && S.dialogue) { if (cs) await cs.wait(380); await S.dialogue.play(L.map(([who, text]) => ({ who, text }))); }
      else for (const [w, x] of L) say(w, x);
      const again = () => { const c = (cfg.checkpoints || [])[run.cp]; if (run.snaps[run.cp]) sim.restore(run.snaps[run.cp]); if (c) { const [x, y, h, low] = c.p; Object.assign(p, { x, y, h, hp: h, v: 0, vx: 0, vy: 0 }); crouch(!!low); if (Y) Y.cam = { camX: x, camY: y, camYaw: h, camPitch: .08 }; } prev = null; sim.player.fresh = true; sim.update(0, p); grace = 2.5; };
      if (S && S.join && S.join.cross && !(cs && cs.skipped)) await S.join.cross(again, 900); else again();
      held = 0; if (cs) cs.end();
      if (cfg.onBack) try { cfg.onBack(g, run.caughtN); } catch (e) { console.error(e); }
    }
    run.caught = caught;

    // ---------- every frame
    let out = null;
    run.step = function (dt) {
      if (!run.on) return false;
      if (!layer) makeLayer();
      const p = page.player(), here = page.scene() === (cfg.scene || page.scene()), s = S13();
      if (!here) { if (eyeEl) eyeEl.style.opacity = 0; tip(''); draw(); return true; }
      // crouched he goes at a crouch (the page moves him at a walk; this takes it back to 0.9 m/s; running stands him up)
      if (p.crouch) { if (p.v > 2.2) crouch(false); else if (prev) { const dx = p.x - prev.x, dy = p.y - prev.y, d = hypot(dx, dy), m = .9 * dt; if (d > m && d < 1) { p.x = prev.x + dx * m / d; p.y = prev.y + dy * m / d; } const v = hypot(p.vx || 0, p.vy || 0); if (v > .9) { p.vx *= .9 / v; p.vy *= .9 / v; } p.v = min(p.v, .9); } }
      prev = { x: p.x, y: p.y };
      // the pad: B crouch, LB peek (held), RB coin
      const gp = typeof navigator !== 'undefined' && navigator.getGamepads && [...navigator.getGamepads()].find(q => q && q.connected), btn = i => !!(gp && gp.buttons[i] && gp.buttons[i].pressed);
      if (btn(1) && !padWas[1] && !(s && s.busy) && !held) crouch(!p.crouch); if (btn(5) && !padWas[5] && !held) coin(); padWas[1] = btn(1); padWas[5] = btn(5);
      // noisy ground: gravel, flagstones
      const P = sim.pcfg, base = run.base || (run.base = { walk: P.walkNoise, run: P.runNoise });
      const L = (cfg.loud || []).find(z => p.x > z.rect[0] && p.x < z.rect[2] && p.y > z.rect[1] && p.y < z.rect[3]);
      P.walkNoise = L ? L.walk ?? base.walk * 2 : base.walk; P.runNoise = L ? L.run ?? base.run * 1.4 : base.run;
      // peeking from a hide: everything shows, and he can be seen from further off
      const hide = p.crouch ? sim.world.hideAt(p.x, p.y) : null;
      peek = !!hide && (!!keys.KeyQ || btn(4));
      if (peekWas && peekWas !== hide) { peekWas.reveal = peekWas.reveal0; peekWas = null; }
      if (hide) { if (hide.reveal0 === undefined) hide.reveal0 = hide.reveal; hide.reveal = peek ? hide.reveal0 * 1.7 : hide.reveal0; peekWas = hide; }
      if (grace > 0) { grace -= dt; for (const g of sim.guards) g.s = 0; }
      if (!held && !(s && s.busy)) {
        out = sim.update(dt, p);
        const C = cfg.checkpoints || [];
        for (let i = C.length - 1; i > run.cp; i--) if (C[i].zone(p)) { if (sim.calm() && !sim.guards.some(g => g.sees || g.s > .02)) { run.cp = i; run.snaps[i] = sim.snapshot(); } break; }
        if (cfg.goal && !run.reached) { const G = cfg.goal; if (G.zone ? G.zone(p) : (p.x > G.rect[0] && p.x < G.rect[2] && p.y > G.rect[1] && p.y < G.rect[3])) { run.reached = 1; if (G.onReach) try { G.onReach(run); } catch (e) { console.error(e); } } }
      }
      eye(out);
      // the yard's shader torch follows the first guard who carries one
      const tg = sim.guards.find(g => g.torch);
      if (tg && page.yard && root.YardGuard && YardGuard.torch && YardGuard.pose) { const q = YardGuard.pose(tg, held && tg.char ? [p.x, p.y, .95] : null); YardGuard.torch(page.yard, q.p, q.d, 1); }
      if (sayEl && now() > lastSay) sayEl.style.opacity = 0;
      // the tips: first how, then what's in reach
      if (!taught && !(s && s.busy)) { tip(cfg.tip || '<b>C</b>Crouch \u00b7 keep out of the light'); if (now() - t0 > 9000) taught = 1; }
      else if (!(s && s.busy)) { const h2 = !p.crouch ? sim.world.hideAt(p.x, p.y) : null; tip(h2 ? '<b>C</b>Crouch ' + h2.name : hide ? '<b>Q</b>' + (peek ? 'Peeking' : 'Peek') + (run.coins > 0 ? '<b>G</b>Coin \u00d7' + run.coins : '') : run.coins > 0 && out && out.detect.value > .05 ? '<b>G</b>Throw a coin \u00d7' + run.coins : ''); }
      draw();
      return true;
    };
    run.put = (x, y, h = 0, low = false) => { const p = page.player(); Object.assign(p, { x, y, h, hp: h, v: 0, vx: 0, vy: 0 }); crouch(low); if (page.yard) page.yard.cam = { camX: x, camY: y, camYaw: h }; prev = null; sim.player.fresh = true; };
    run.stop = function (keepLight) {
      run.on = false; if (live === run) live = null;
      if (typeof root.removeEventListener === 'function') { root.removeEventListener('keydown', key, true); root.removeEventListener('keyup', key, true); }
      if (layer) { layer.remove(); box.remove(); layer = null; }
      const s = S13(); if (s) s.gait = gaitWas === undefined ? null : gaitWas;
      if (!keepLight && page.yard && page.yard.ENV && page.yard.ENV.torch) page.yard.ENV.torch[3] = 0;
      for (const g of sim.guards) { g.v = 0; if (g.char) g.char.v = 0; }
      const p = page.player(); if (p && p.crouch) crouch(false);
    };
    run.out = () => out;
    run.peeking = () => peek;
    return run;
  }
  const StealthKit = root.StealthKit = { start, get live() { return live; } };
  if (typeof module !== 'undefined' && module.exports) module.exports = StealthKit;
})(typeof window !== 'undefined' ? window : globalThis);
