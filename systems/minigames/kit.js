/* The 13th Sign · class minigames: the shell they play in (activities, 24 Dec 2026). window.Mini13
 *
 * A class is a short 2D game over the scene, as Bully's were: a card with the teacher, the room and the keys; two or three minutes of
 * play; a results card with the grade and what it earned. It covers the 16:9 stage, takes every key while it is up (its listener is put
 * ahead of Sign13's, as systems/choices.js does) and holds Sign13.busy, so the scene and the phone wait.
 *
 *   Mini13.register({ id, title, teacher, room, blurb, keys: [[key, what], ...], pad: [[button, what], ...], make(rng, opts) => sim })
 *   sim: { done, step(dt, input), draw(g, W, H, ui), result() => { score 0..1, grade?, notes: [..], lines?: [[who, text]] }, auto(dt, skill, input) }
 *   Mini13.play(id, opts) → Promise<result | { quit: true }>  (opts.act: the Play13 activity, for the card's "takes 50 minutes")
 *   Mini13.simulate(id, { skill 0..1, seed }) → result, no DOM: the same sim driven by its own auto-player (tests, headless runs)
 * input: { x, y (held, -1..1), act (held), press (act this frame), alt (second action this frame), altHeld, up, down, left, right (pressed this frame), n (1-4) }
 * Keys: arrows / WASD move, E / Space / Enter act, Shift second action, 1-4 pick, Esc pauses (leave or stay).
 * Pad: stick / d-pad, A act, B second action, Start pauses. On the first card B (or Esc) is "Not now".
 * The canvas is drawn at 1280 x 720 and scaled to the stage.
 */
(function (root) {
  'use strict';
  const M = root.Mini13 = root.Mini13 || {};
  if (M._installed) return; M._installed = true;
  const GAMES = M.games = {};
  M.register = g => { GAMES[g.id] = g; return g; };
  const W = 1280, H = 720;
  const INK = '#1f1a14', PAPER = '#efe6cf', GOLD = '#c9a24a', NAVY = '#0b1230', RED = '#8c2b25';
  M.colors = { INK, PAPER, GOLD, NAVY, RED };

  // a small seeded random, so a sim can be replayed
  M.rng = seed => { let s = (seed >>> 0) || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; };
  M.medal = (f, b, s, g) => f >= g ? 'gold' : f >= s ? 'silver' : f >= b ? 'bronze' : null;
  M.grade = f => f >= .9 ? 'A' : f >= .82 ? 'A-' : f >= .74 ? 'B+' : f >= .66 ? 'B' : f >= .58 ? 'B-' : f >= .5 ? 'C+' : f >= .4 ? 'C' : 'See me';
  M.shuffle = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /** Run a game with its auto-player and no screen. */
  M.simulate = (id, o) => {
    o = o || {}; const g = GAMES[id]; if (!g) throw new Error('Mini13: no game ' + id);
    const sim = g.make(M.rng(o.seed || 7), o), dt = 1 / 30, inp = blank();
    let t = 0;
    while (!sim.done && t < 600) { const i = blank(); sim.auto(dt, o.skill === undefined ? .8 : o.skill, i); sim.step(dt, i); t += dt; }
    const r = sim.result(); r.secs = Math.round(t); r.grade = r.grade || M.grade(r.score); return r;
  };
  const blank = () => ({ x: 0, y: 0, act: false, press: false, alt: false, altHeld: false, up: false, down: false, left: false, right: false, n: 0 });

  // ---------------------------------------------------------------- the overlay
  let host = null, cv = null, g = null, run = null;
  const held = {};
  function mount() {
    if (host) return host;
    const doc = root.document, stage = doc.getElementById('stage') || doc.body;
    host = doc.createElement('div'); host.id = 'mini13';
    host.innerHTML = '<style>#mini13{position:absolute;inset:0;z-index:46;display:none;background:#05070f}#mini13.on{display:block}' +
      '#mini13 canvas{position:absolute;left:0;top:0;width:100%;height:100%;image-rendering:auto}</style><canvas width="' + W + '" height="' + H + '"></canvas>';
    stage.appendChild(host); cv = host.querySelector('canvas'); g = cv.getContext('2d');
    keysFirst();
    root.addEventListener('keyup', e => { held[e.code] = false; }, true);
    root.addEventListener('blur', () => { for (const k in held) held[k] = false; });
    return host;
  }
  function keysFirst() {
    const S = root.Sign13, theirs = S && S._keys && S._keys.down, ch = root.Sign13Choices && root.Sign13Choices._key;
    if (theirs) root.removeEventListener('keydown', theirs, true);
    if (ch) root.removeEventListener('keydown', ch, true);
    root.removeEventListener('keydown', onKey, true); root.addEventListener('keydown', onKey, true);
    if (ch) root.addEventListener('keydown', ch, true);
    if (theirs && root.document.querySelector('.s13')) root.addEventListener('keydown', theirs, true);
  }
  M._keysFirst = keysFirst;
  const edges = [];
  function onKey(e) {
    if (!run) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (e.repeat) return;
    held[e.code] = true; edges.push(e.code);
  }
  const ACT = ['KeyE', 'Space', 'Enter', 'NumpadEnter'], ALT = ['ShiftLeft', 'ShiftRight'];
  const UP = ['ArrowUp', 'KeyW'], DOWN = ['ArrowDown', 'KeyS'], LEFT = ['ArrowLeft', 'KeyA'], RIGHT = ['ArrowRight', 'KeyD'];
  let padPrev = {};
  function readInput() {
    const i = blank(), any = l => l.some(k => held[k]);
    i.x = (any(RIGHT) ? 1 : 0) - (any(LEFT) ? 1 : 0); i.y = (any(DOWN) ? 1 : 0) - (any(UP) ? 1 : 0); i.act = any(ACT); i.altHeld = any(ALT);
    let back = false;
    for (const c of edges) {
      if (ACT.includes(c)) i.press = true; if (ALT.includes(c)) i.alt = true;
      if (UP.includes(c)) i.up = true; if (DOWN.includes(c)) i.down = true; if (LEFT.includes(c)) i.left = true; if (RIGHT.includes(c)) i.right = true;
      const d = /^(Digit|Numpad)([1-4])$/.exec(c); if (d) i.n = +d[2];
      if (c === 'Escape' || c === 'KeyX' || c === 'Backspace') back = true;
    }
    edges.length = 0;
    const nav = root.navigator; let p = null;
    try { const ps = nav && nav.getGamepads ? nav.getGamepads() : []; for (const q of ps) if (q && q.connected) { p = q; break; } } catch (e) { p = null; }
    if (p) {
      const b = k => !!(p.buttons[k] && p.buttons[k].pressed), edge = k => { const d = b(k), w = padPrev[k]; padPrev[k] = d; return d && !w; };
      const ax = p.axes[0] || 0, ay = p.axes[1] || 0;
      if (Math.abs(ax) > .25) i.x = ax; if (Math.abs(ay) > .25) i.y = ay;
      if (b(12)) i.y = -1; if (b(13)) i.y = 1; if (b(14)) i.x = -1; if (b(15)) i.x = 1;
      if (b(0) || b(7)) i.act = true; if (edge(0)) i.press = true; edge(7);
      if (edge(12)) i.up = true; if (edge(13)) i.down = true; if (edge(14)) i.left = true; if (edge(15)) i.right = true;
      if (b(1)) i.altHeld = true; if (edge(1)) i.alt = true; if (edge(9)) back = true;
      const sx = Math.abs(ax) > .6 ? Math.sign(ax) : 0, sy = Math.abs(ay) > .6 ? Math.sign(ay) : 0;
      if (sx !== padPrev.sx) { padPrev.sx = sx; if (sx > 0) i.right = true; if (sx < 0) i.left = true; }
      if (sy !== padPrev.sy) { padPrev.sy = sy; if (sy > 0) i.down = true; if (sy < 0) i.up = true; }
      M.device = 'pad';
    }
    i.back = back;
    return i;
  }
  M.device = 'keys';
  root.addEventListener && root.addEventListener('keydown', () => { M.device = 'keys'; }, true);

  // ---------------------------------------------------------------- drawing helpers the games share
  const ui = M.ui = {
    W, H, INK, PAPER, GOLD, NAVY, RED,
    font: (px, o) => (o && o.italic ? 'italic ' : '') + (o && o.bold ? 'bold ' : '') + px + 'px Georgia, "Times New Roman", serif',
    type: px => px + 'px "American Typewriter", "Courier New", Courier, monospace',
    hand: px => 'italic ' + px + 'px "Bradley Hand", "Segoe Print", "Comic Sans MS", cursive',
    text(g, s, x, y, o) { o = o || {}; g.font = o.font || ui.font(o.size || 28, o); g.fillStyle = o.color || INK; g.textAlign = o.align || 'left'; g.textBaseline = o.base || 'alphabetic'; g.fillText(s, x, y); },
    wrap(g, s, maxW) { const out = []; let line = ''; for (const w of String(s).split(/\s+/)) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; } if (line) out.push(line); return out; },
    paper(g, x, y, w, h, rot) { g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(rot || 0); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 24; g.shadowOffsetY = 8; g.fillStyle = PAPER; g.fillRect(-w / 2, -h / 2, w, h); g.restore(); },
    desk(g) {   // the room behind every class: dark oak, a lamp's warm pool
      const gr = g.createRadialGradient(W * .5, H * .42, 60, W * .5, H * .5, W * .75); gr.addColorStop(0, '#5a3c22'); gr.addColorStop(.6, '#2e1d10'); gr.addColorStop(1, '#120a05');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.globalAlpha = .07; g.fillStyle = '#000'; for (let y = 0; y < H; y += 9) g.fillRect(0, y + ((y * 7) % 5), W, 2); g.globalAlpha = 1;
    },
    bar(g, x, y, w, h, k, col) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, y, w, h); g.fillStyle = col || GOLD; g.fillRect(x, y, w * Math.max(0, Math.min(1, k)), h); g.strokeStyle = 'rgba(234,223,196,.5)'; g.lineWidth = 1; g.strokeRect(x + .5, y + .5, w - 1, h - 1); },
    key(g, label, x, y, o) { o = o || {}; g.font = ui.font(o.size || 20); const w = Math.max(30, g.measureText(label).width + 16); g.strokeStyle = GOLD; g.lineWidth = 1.5; g.strokeRect(x, y - 22, w, 30); ui.text(g, label, x + w / 2, y, { size: o.size || 20, color: GOLD, align: 'center' }); return w; },
    hud(g, left, right) {   // the strip along the top of the screen
      g.fillStyle = 'rgba(5,8,20,.78)'; g.fillRect(0, 0, W, 54); g.fillStyle = GOLD; g.fillRect(0, 54, W, 1);
      ui.text(g, left, 28, 36, { size: 22, color: '#eadfc4' }); ui.text(g, right, W - 28, 36, { size: 22, color: GOLD, align: 'right' });
    },
    pad: () => M.device === 'pad'
  };

  // ---------------------------------------------------------------- one class, card to card
  /** Play a game on the stage. Resolves with its result (score, grade, notes, reward) or { quit: true }. */
  M.play = (id, opts) => new Promise(resolve => {
    opts = opts || {};
    const game = GAMES[id]; if (!game || !root.document) { resolve({ quit: true }); return; }
    mount(); keysFirst();
    const S = root.Sign13, phoneWas = S && S.phone ? S.phone.enabled : true;
    if (S && S.hold) S.hold('mini13', true); if (S && S.phone) { if (S.phone.isOpen) S.phone.close(); S.phone.enabled = false; }
    for (const k in held) held[k] = false; edges.length = 0;
    const sim = game.make(M.rng((Date.now() & 0xffff) + 1), opts);
    run = { game, sim, phase: 'card', t: 0, res: null, opts };
    host.classList.add('on');
    let last = 0;
    const finish = out => {
      run = null; host.classList.remove('on');
      if (S && S.hold) S.hold('mini13', false); if (S && S.phone) S.phone.enabled = phoneWas;
      resolve(out);
    };
    M._finish = finish;
    const frame = ts => {
      if (!run) return;
      const dt = Math.min(.05, last ? (ts - last) / 1000 : 1 / 60); last = ts; run.t += dt;
      const i = readInput(), ap = M.autoplay;                 // M.autoplay = skill: the game plays itself on screen (headless runs, the picture sheet)
      if (ap != null) { if (run.phase === 'play') sim.auto(dt, ap, i); else if (run.t > (run.phase === 'card' ? 1.5 : 3)) i.press = true; }
      if (run.phase === 'card') { if (i.press) { run.phase = 'play'; run.t = 0; } else if (i.back || i.alt) { finish({ quit: true }); return; } drawCard(game, opts); }
      else if (run.phase === 'play') {
        if (i.back) { run.phase = 'pause'; }
        else { sim.step(dt, i); }
        sim.draw(g, W, H, ui);
        if (sim.done) { const r = sim.result(); r.grade = r.grade || M.grade(r.score); run.res = r; run.phase = 'result'; run.t = 0; if (opts.onResult) { try { run.reward = opts.onResult(r); } catch (e) { /* */ } } }
      }
      else if (run.phase === 'pause') { if (i.press) run.phase = 'play'; else if (i.back || i.alt) { finish({ quit: true }); return; } sim.draw(g, W, H, ui); drawPause(game); }
      else if (run.phase === 'result') { drawResult(game, run.res, opts); if ((i.press || i.back) && run.t > .6) { finish(run.res); return; } }
      root.requestAnimationFrame(frame);
    };
    root.requestAnimationFrame(frame);
  });
  M.active = () => !!run;
  /** For headless checks: what is on screen. */
  M.state = () => run ? { id: run.game.id, phase: run.phase, t: run.t, res: run.res } : null;

  function drawCard(game, opts) {
    ui.desk(g);
    ui.paper(g, 300, 70, 680, 580, -.012);
    g.save(); g.translate(640, 360); g.rotate(-.012); g.translate(-640, -360);
    ui.text(g, (game.room || '').toUpperCase(), 640, 140, { size: 18, color: '#6b5d48', align: 'center', font: ui.font(18) });
    ui.text(g, game.title, 640, 200, { size: 54, align: 'center' });
    ui.text(g, game.teacher || '', 640, 240, { size: 24, italic: true, color: '#4a3f31', align: 'center' });
    g.fillStyle = INK; g.fillRect(560, 262, 160, 1.5);
    g.font = ui.font(23); let y = 305; for (const l of ui.wrap(g, game.blurb || '', 560)) { ui.text(g, l, 640, y, { size: 23, align: 'center' }); y += 32; }
    y += 14;
    const rows = ui.pad() ? (game.pad || game.keys) : game.keys;
    for (const [k, what] of rows || []) { const w = ui.key(g, k, 400, y, { size: 18 }); ui.text(g, what, 400 + w + 14, y, { size: 20, color: '#3a3126' }); y += 40; }
    const mins = opts.mins || (opts.act && opts.act.mins); if (mins) ui.text(g, 'Takes ' + (root.Play13 ? root.Play13.mins(mins) : mins + ' min') + ' of the day \u00b7 two or three minutes to play', 640, 605, { size: 18, italic: true, color: '#6b5d48', align: 'center' });
    g.restore();
    const p = ui.pad();
    ui.key(g, p ? 'A' : 'E', 470, 690, { size: 18 }); ui.text(g, 'Take your seat', 512, 690, { size: 18, color: '#eadfc4' });
    ui.key(g, p ? 'B' : 'Esc', 700, 690, { size: 18 }); ui.text(g, 'Not now', 760, 690, { size: 18, color: '#eadfc4' });
  }
  function drawPause(game) {
    g.fillStyle = 'rgba(5,7,15,.72)'; g.fillRect(0, 0, W, H);
    ui.text(g, 'Leave ' + game.title + '?', 640, 320, { size: 40, color: '#eadfc4', align: 'center' });
    ui.text(g, 'Nothing is lost but the class.', 640, 362, { size: 22, italic: true, color: '#b9ab8c', align: 'center' });
    const p = ui.pad();
    ui.key(g, p ? 'A' : 'E', 480, 440, { size: 18 }); ui.text(g, 'Stay', 522, 440, { size: 20, color: '#eadfc4' });
    ui.key(g, p ? 'B' : 'Esc', 660, 440, { size: 18 }); ui.text(g, 'Leave, no medal', 720, 440, { size: 20, color: '#eadfc4' });
  }
  function drawResult(game, r, opts) {
    ui.desk(g);
    ui.paper(g, 330, 60, 620, 600, .01);
    g.save(); g.translate(640, 360); g.rotate(.01); g.translate(-640, -360);
    ui.text(g, game.title.toUpperCase() + ' \u00b7 ' + (game.teacher || ''), 640, 120, { size: 18, color: '#6b5d48', align: 'center' });
    const MC = { gold: '#b8862b', silver: '#8d9298', bronze: '#9a5f33' };
    if (r.medal) { g.fillStyle = MC[r.medal]; g.beginPath(); g.arc(640, 205, 48, 0, Math.PI * 2); g.fill(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3; g.stroke(); ui.text(g, r.medal.toUpperCase(), 640, 214, { size: 22, bold: true, color: '#fff8e8', align: 'center' }); }
    else ui.text(g, 'No medal', 640, 225, { font: ui.hand(54), color: RED, align: 'center' });
    ui.text(g, (r.tally || Math.round(r.score * 100) + ' / 100') + '   \u00b7   ' + r.grade, 640, 300, { size: 24, color: '#4a3f31', align: 'center' });
    g.font = ui.font(22); let y = 350;
    for (const n of (r.notes || []).slice(0, 3)) { for (const l of ui.wrap(g, n, 520)) { ui.text(g, l, 640, y, { size: 22, italic: true, align: 'center' }); y += 30; } y += 6; }
    const rw = run && run.reward; y = Math.max(y + 10, 500);
    if (rw && (rw.cash || (rw.unlockText && [].concat(rw.unlockText).some(Boolean)) || rw.prize)) {
      g.fillStyle = INK; g.fillRect(540, y - 24, 200, 1.5);
      if (rw.prize) { ui.text(g, rw.prize, 640, y + 6, { size: 22, bold: true, align: 'center' }); y += 34; }
      const bits = []; if (rw.cash) bits.push('+$' + rw.cash); for (const u of [].concat(rw.unlockText || [])) if (u) bits.push(u);
      g.font = ui.font(21); for (const l of ui.wrap(g, bits.join('  \u00b7  '), 560)) { ui.text(g, l, 640, y + 6, { size: 21, color: '#5a4310', align: 'center' }); y += 28; }
    }
    g.restore();
    if (run.t > .6) { ui.key(g, ui.pad() ? 'A' : 'E', 590, 692, { size: 18 }); ui.text(g, 'Go on', 632, 692, { size: 18, color: '#eadfc4' }); }
  }
})(typeof window !== 'undefined' ? window : globalThis);
