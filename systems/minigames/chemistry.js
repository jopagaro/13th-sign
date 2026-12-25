/* The 13th Sign · Chemistry · Mr. Thackeray · "The Titration" (activities, 24 Dec 2026; docs/design/WEEKEND-PLAY.md §3.2). Mini13 game 'chemistry'.
 *
 * Room 10, period 7 (and make-up work after Games). Three rounds:
 *   1 · Titrate (3 flasks): hold E (pad A) to run the burette, tap for one drop; near the end a drop leaves a pink swirl that fades.
 *       Stop at the palest pink that stays and press D / Right to record it. Faint 100, pink 60, loud 25, magenta 0, still clear 0.
 *   2 · Flame test (4 flames): a wire loop in the flame; name the salt by its colour (copper green, sodium orange, lithium crimson,
 *       potassium lilac). A/D choose, E names it; faster each time (6, 5, 4, 3 seconds). 50 each.
 *   3 · Don't (3 times): Theo, at the next bench, suggests something. Shift (pad B) refuses (30), E goes along: a harmless foam crawls off
 *       the bench and Mr. Thackeray says something (0). Going along all three times gets Theo's film canister whatever the score.
 * Medal on the total (590): 50% bronze, 72% silver, 90% gold. About two and a half minutes.
 * Words: Sign13Data.playWords['play-chem'] (play-design) or playTodoWords (systems/minigames/words-todo.js).
 */
(function (root) {
  'use strict';
  const M = root.Mini13; if (!M) return;
  const D = root.Sign13Data = root.Sign13Data || {};
  const words = () => (D.playWords && D.playWords['play-chem']) || (D.playTodoWords && D.playTodoWords['play-chem']) || {};
  const FLASKS = 3, FLAME_T = [6, 5, 4, 3], TITRATE_T = 26, MAX = FLASKS * 100 + 4 * 50 + 3 * 30;
  const FLOW = 2.6, DROP = .05;
  const SALTS = [['copper', 'Copper', '#3fd17a'], ['sodium', 'Sodium', '#ffa23a'], ['lithium', 'Lithium', '#e0213f'], ['potassium', 'Potassium', '#b48cf0']];

  M.register({
    id: 'chemistry', title: 'The Titration', teacher: 'Mr. Thackeray', room: 'Chemistry \u00b7 Room 10',
    blurb: 'Three flasks to the palest pink, four flames to name, and Theo at the next bench with ideas. Mr. Thackeray has seen all three before and was disappointed each time.',
    keys: [['E', 'Hold to pour, tap a drop \u00b7 name a flame \u00b7 go along'], ['D', 'Record the reading'], ['A D', 'Choose a salt'], ['Shift', 'Refuse Theo']],
    pad: [['A', 'Pour, drop, name, go along'], ['\u2192', 'Record the reading'], ['D-pad', 'Choose a salt'], ['B', 'Refuse Theo']],
    make(rng) {
      const W = words();
      const flasks = []; for (let i = 0; i < FLASKS; i++) flasks.push({ end: 10 + rng() * 12 + i * 2 });
      const flames = M.shuffle([0, 1, 2, 3], rng);
      const st = { done: false, round: 1, i: 0, t: 0, vol: 0, open: 0, held: 0, drops: [], swirl: 0, pts: 0, rows: [], flash: null, sel: 0, along: 0, refused: 0, foam: 0 };
      const f = () => flasks[st.i], p = () => st.vol / f().end;
      const flash = (pts, note, ok) => { st.pts += pts; st.flash = { pts, note, ok, t: 0 }; };
      const next = () => {
        st.flash = null; st.t = 0; st.i++;
        if (st.round === 1 && st.i >= FLASKS) { st.round = 2; st.i = 0; st.sel = 0; }
        else if (st.round === 2 && st.i >= 4) { st.round = 3; st.i = 0; }
        else if (st.round === 3 && st.i >= 3) { st.done = true; }
        st.vol = 0; st.open = 0; st.held = 0; st.swirl = 0; st.drops.length = 0;
      };
      const record = () => {
        const k = p(), over = k < 1 ? -1 : (k - 1) * 100;
        if (over < 0) flash(0, W.clear || 'Still clear. You stopped at the interesting part.');
        else if (over <= 4) flash(100, W.faint || 'Palest pink. That\u2019s the one.', true);
        else if (over <= 10) flash(60, W.pink || 'Pink. Keen.');
        else if (over <= 25) flash(25, W.loud || 'That\u2019s not pale. That\u2019s a sweater.');
        else flash(0, W.magenta || 'Magenta. Mr. Thackeray writes something down.');
        st.rows.push(st.vol);
      };
      return {
        get done() { return st.done; },
        step(dt, inp) {
          if (st.done) return;
          if (st.flash) { st.flash.t += dt; st.foam = Math.max(0, st.foam - dt * .25); if (st.flash.t > 1.6) next(); return; }
          st.t += dt;
          if (st.round === 1) {
            if (inp.act) st.held += dt; else { if (st.held > 0 && st.held < .18) { st.vol += DROP; st.drops.push({ y: 0, v: 0 }); } st.held = 0; }
            st.open += ((st.held >= .18 ? 1 : 0) - st.open) * Math.min(1, dt * 8);
            st.vol += st.open * FLOW * dt;
            if (st.open > .05 && rng() < st.open * dt * 20) st.drops.push({ y: 0, v: 0 });
            for (const d of st.drops) { d.v += 900 * dt; d.y += d.v * dt; }
            for (let j = st.drops.length - 1; j >= 0; j--) if (st.drops[j].y > 190) { st.drops.splice(j, 1); if (p() > .9) st.swirl = Math.min(1, st.swirl + .35 * Math.min(1, (p() - .9) * 10)); }
            st.swirl = Math.max(0, st.swirl - dt * .8);
            if (inp.right || st.t >= TITRATE_T) record();
          } else if (st.round === 2) {
            if (inp.left) st.sel = (st.sel + 3) % 4; if (inp.right) st.sel = (st.sel + 1) % 4; if (inp.n) st.sel = inp.n - 1;
            const want = flames[st.i];
            if (inp.press) { if (st.sel === want) flash(50, (W.flame || {})[SALTS[want][0]] || SALTS[want][1] + '. Yes.', true); else flash(0, (W.flameNo || 'No. That was ') + SALTS[want][1].toLowerCase() + '.'); }
            else if (st.t >= FLAME_T[st.i]) flash(0, W.flameLate || 'Mr. Thackeray names it himself. It hurts him.');
          } else {
            if (inp.alt) { st.refused++; flash(30, (W.refuse || [])[st.i] || 'You don\u2019t. Theo looks disappointed in you.', true); }
            else if (inp.press) { st.along++; st.foam = 1; flash(0, (W.along || [])[st.i] || 'A foam climbs out of the beaker and goes for the edge of the bench.'); }
            else if (st.t >= 8) { st.refused++; flash(30, W.ignore || 'You let it pass. Theo does it himself, smaller.', true); }
          }
        },
        auto(dt, skill, inp) {
          if (st.flash || st.done) return;
          if (st.round === 1) {
            const k = p(), aim = 1 + (1 - skill) * .12;
            if (k < .93 - (1 - skill) * .15) { inp.act = true; return; }
            if (k >= aim) { inp.right = true; return; }
            st._a = (st._a || 0) + dt; if (st._a > .14) { st._a = 0; if (st.held === 0) inp.act = true; }
          } else if (st.round === 2) {
            if (st.t < .6 + (1 - skill) * 2) return;
            const want = rng() < skill + .1 ? flames[st.i] : (flames[st.i] + 1) % 4;
            if (st.sel !== want) { inp.right = true; return; } inp.press = true;
          } else { if (st.t < 1.2) return; if (rng() < skill) inp.alt = true; else inp.press = true; }
        },
        result() {
          const sc = st.pts / MAX, medal = M.medal(sc, .5, .72, .9);
          const head = medal === 'gold' ? 'Mr. Thackeray says "Adequate" and means it as a eulogy.' : medal ? 'Some pink, some fire, nobody hurt. He has had worse Fridays.' : 'Mr. Thackeray opens a window. Not for the fumes.';
          return { score: sc, medal, tally: st.pts + ' / ' + MAX, notes: [head], along: st.along, theo: st.along >= 3 };
        },
        draw(g, Wd, H, ui) {
          g.fillStyle = '#1b1712'; g.fillRect(0, 0, Wd, H);
          g.fillStyle = '#26231f'; g.fillRect(0, 470, Wd, H - 470); g.fillStyle = '#3a342c'; g.fillRect(0, 470, Wd, 6);
          g.fillStyle = 'rgba(255,255,255,.035)'; for (let x = 0; x < Wd; x += 80) g.fillRect(x, 60, 1, 410); for (let y = 60; y < 470; y += 80) g.fillRect(0, y, Wd, 1);
          const RN = ['', 'Titrate', 'Flame test', 'Don\u2019t'][st.round], of = st.round === 1 ? FLASKS : st.round === 2 ? 4 : 3;
          ui.hud(g, 'Mr. Thackeray \u00b7 Room 10 \u00b7 ' + RN, (st.done ? '' : (st.i + 1) + ' of ' + of + '   \u00b7   ') + st.pts);
          if (st.done) return;
          const pad = ui.pad(), cx = 520;
          if (st.round === 1) {
            const k = p();
            g.fillStyle = '#2b2b2b'; g.fillRect(cx - 160, 455, 320, 18); g.fillRect(cx + 110, 70, 10, 390); g.fillRect(cx, 140, 120, 8);
            g.fillStyle = 'rgba(210,230,240,.12)'; g.fillRect(cx - 14, 80, 28, 230);
            const lvl = Math.min(1, st.vol / 50); g.fillStyle = 'rgba(200,220,255,.35)'; g.fillRect(cx - 12, 82 + lvl * 220, 24, 226 - lvl * 220);
            g.fillStyle = 'rgba(240,240,240,.5)'; for (let j = 0; j <= 25; j++) g.fillRect(cx - 14, 82 + j * 8.8, j % 5 ? 6 : 12, 1);
            g.fillStyle = '#8a8a8a'; g.fillRect(cx - 4, 310, 8, 26);
            g.save(); g.translate(cx, 322); g.rotate(st.open * Math.PI / 2); g.fillStyle = '#c9c0a0'; g.fillRect(-18, -4, 36, 8); g.restore();
            g.fillStyle = 'rgba(210,230,255,.85)'; for (const d of st.drops) { g.beginPath(); g.ellipse(cx, 340 + d.y, 3, 5, 0, 0, Math.PI * 2); g.fill(); }
            if (st.open > .3) { g.fillStyle = 'rgba(210,230,255,.5)'; g.fillRect(cx - 1.5, 340, 3, 180 * st.open); }
            flask(g, cx, k < 1 ? 0 : Math.min(1, .12 + (k - 1) * 100 / 30), st.swirl);
            ui.paper(g, 800, 110, 380, 440, .02);
            g.save(); g.translate(990, 330); g.rotate(.02); g.translate(-990, -330);
            ui.text(g, 'Titration ' + (st.i + 1), 830, 160, { font: ui.hand(30) });
            ui.text(g, 'Reading:', 830, 210, { font: ui.type(20) }); ui.text(g, st.vol.toFixed(2) + ' mL', 1140, 210, { font: ui.type(20), align: 'right' });
            st.rows.forEach((r, j) => ui.text(g, (j + 1) + '.  ' + r.toFixed(2) + ' mL', 830, 260 + j * 30, { font: ui.type(18), color: '#3a3126' }));
            g.restore();
            ui.key(g, pad ? 'A' : 'E', 330, 560, { size: 18 }); ui.text(g, 'hold to pour \u00b7 tap for a drop', 374, 560, { size: 18, color: '#eadfc4' });
            ui.key(g, pad ? '\u2192' : 'D', 330, 600, { size: 18 }); ui.text(g, 'record it at the palest pink', 374, 600, { size: 18, color: '#eadfc4' });
          } else if (st.round === 2) {
            const s = SALTS[flames[st.i]], tt = performance.now() / 1000;
            g.fillStyle = '#333'; g.fillRect(cx - 22, 360, 44, 100); g.fillStyle = '#555'; g.fillRect(cx - 30, 450, 60, 12);
            for (let j = 0; j < 7; j++) { const w = 26 - j * 3, h = 70 + 14 * Math.sin(tt * 9 + j); g.globalAlpha = .55 - j * .06; g.fillStyle = j < 2 ? '#7fb4ff' : s[2]; g.beginPath(); g.ellipse(cx + Math.sin(tt * 7 + j) * 3, 330 - j * 18, w, h / 2, 0, 0, Math.PI * 2); g.fill(); }
            g.globalAlpha = 1; g.strokeStyle = '#bbb'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx + 140, 250); g.lineTo(cx + 10, 300); g.stroke(); g.beginPath(); g.arc(cx + 5, 302, 6, 0, Math.PI * 2); g.stroke();
            SALTS.forEach((x, j) => { const X = 260 + j * 250, sel = j === st.sel; g.fillStyle = sel ? '#efe6cf' : 'rgba(239,230,207,.55)'; g.fillRect(X - 100, 520, 200, 60); ui.text(g, x[1], X, 560, { size: 26, align: 'center' }); });
            ui.bar(g, 340, 620, 600, 6, 1 - st.t / FLAME_T[st.i], 'rgba(234,223,196,.8)');
            ui.text(g, 'Name the salt by its flame', 640, 110, { size: 24, italic: true, color: '#eadfc4', align: 'center' });
          } else {
            flask(g, cx, 0, 0);
            if (st.foam > 0) { g.fillStyle = 'rgba(240,250,235,' + (.6 * st.foam + .2) + ')'; for (let j = 0; j < 22; j++) { g.beginPath(); g.arc(cx - 60 + j * 9 + Math.sin(j * 3) * 8, 380 - (1 - st.foam) * 30 + Math.cos(j) * 12 - j * 2 * (1 - st.foam), 16, 0, Math.PI * 2); g.fill(); } }
            const T = (W.theo || [])[st.i] || 'Put the other one in. The white one. Trust me.';
            ui.paper(g, 760, 140, 440, 190, .015);
            ui.text(g, 'THEO', 790, 186, { size: 18, color: '#6b5d48' });
            g.font = ui.font(25); let y = 226; for (const l of ui.wrap(g, T, 380)) { ui.text(g, l, 790, y, { size: 25 }); y += 32; }
            ui.key(g, pad ? 'B' : 'Shift', 360, 560, { size: 18 }); ui.text(g, 'refuse', pad ? 404 : 432, 560, { size: 18, color: '#eadfc4' });
            ui.key(g, pad ? 'A' : 'E', 360, 600, { size: 18 }); ui.text(g, 'go along with it', 404, 600, { size: 18, color: '#eadfc4' });
          }
          if (st.flash) { g.fillStyle = 'rgba(5,7,15,.6)'; g.fillRect(0, 640, Wd, 60); ui.text(g, st.flash.note, Wd / 2, 680, { size: 26, italic: true, color: st.flash.ok ? '#f3c6dc' : '#eadfc4', align: 'center' }); }
          function flask(g, cx, pinkStay, swirl) {
            const fy = 360, fh = 110;
            g.beginPath(); g.moveTo(cx - 18, fy); g.lineTo(cx - 18, fy + 30); g.lineTo(cx - 80, fy + fh); g.lineTo(cx + 80, fy + fh); g.lineTo(cx + 18, fy + 30); g.lineTo(cx + 18, fy); g.closePath();
            g.strokeStyle = 'rgba(230,240,255,.55)'; g.lineWidth = 2; g.stroke();
            const a = Math.max(pinkStay, swirl * .55);
            g.save(); g.clip(); g.fillStyle = 'rgba(' + Math.round(235 - 40 * pinkStay) + ',' + Math.round(225 - 200 * a) + ',' + Math.round(235 - 90 * a) + ',' + (.35 + a * .5) + ')'; g.fillRect(cx - 82, fy + 55, 164, fh - 55); g.restore();
            if (swirl > .05) { g.strokeStyle = 'rgba(255,120,190,' + swirl * .8 + ')'; g.lineWidth = 3; g.beginPath(); g.ellipse(cx, fy + 85, 40 * swirl + 10, 8, 0, 0, Math.PI * 2); g.stroke(); }
          }
        }
      };
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
