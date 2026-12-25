/* The 13th Sign · Art · Mr. Fennimore · "Still Life" (activities, 24 Dec 2026; docs/design/WEEKEND-PLAY.md §3.3). Mini13 game 'art'.
 *
 * The Long Room, period 8: easels under the oriel ("The art studio's roof is being looked at. It has been looked at since March.").
 * Draw over a faint guide: a bead of light goes round the outline and the pencil follows it. Steer with WASD / arrows / the stick (the
 * pencil has a little weight); hold E (pad A) to put the pencil down; Shift (pad B) rubs out the last three seconds, once a round.
 *   1 · The pomegranate: the guide is clear (24 s).
 *   2 · The founder: the forecourt's bronze bust, brought in on a trolley by Mr. Briggs; the guide fades as you draw (30 s).
 *   3 · Fitz, who has volunteered to sit, in profile: the guide is gone after a second; draw from memory; Fitz moves when anybody laughs (32 s).
 * Each round scores how close the pencil kept to the bead while it was down (full inside 9 px, nothing past 48), times how much of the
 * round it was down. Medal on the average: 50% bronze, 72% silver, 88% gold. About two minutes and a half with the cards.
 * Words: Sign13Data.playWords['play-art'] (play-design) or playTodoWords (systems/minigames/words-todo.js).
 */
(function (root) {
  'use strict';
  const M = root.Mini13; if (!M) return;
  const D = root.Sign13Data = root.Sign13Data || {};
  const words = () => (D.playWords && D.playWords['play-art']) || (D.playTodoWords && D.playTodoWords['play-art']) || {};
  // outlines in a 0..1 box (x right, y down), closed
  const POMEGRANATE = [[.5, .1], [.56, .03], [.6, .1], [.58, .16], [.74, .22], [.86, .38], [.9, .56], [.84, .74], [.7, .88], [.5, .94], [.3, .88], [.16, .74], [.1, .56], [.14, .38], [.26, .22], [.42, .16], [.4, .1], [.44, .03]];
  const BUST = [[.5, .02], [.62, .06], [.68, .18], [.68, .3], [.64, .4], [.6, .46], [.62, .52], [.8, .58], [.92, .7], [.94, .96], [.06, .96], [.08, .7], [.2, .58], [.38, .52], [.4, .46], [.36, .4], [.32, .3], [.32, .18], [.38, .06]];
  const PROFILE = [[.42, .04], [.6, .06], [.7, .16], [.72, .28], [.78, .36], [.74, .4], [.76, .46], [.72, .5], [.73, .56], [.66, .62], [.6, .64], [.6, .76], [.72, .84], [.8, .98], [.2, .98], [.3, .84], [.38, .74], [.34, .6], [.26, .48], [.24, .3], [.3, .14]];
  const SUBJ = [{ id: 'pomegranate', name: 'The pomegranate', pts: POMEGRANATE, secs: 24, box: [400, 130, 480, 500], guide: 'clear' },
    { id: 'founder', name: 'The founder', pts: BUST, secs: 30, box: [400, 110, 480, 540], guide: 'fade' }, { id: 'fitz', name: 'Fitz, in profile', pts: PROFILE, secs: 32, box: [420, 110, 440, 540], guide: 'memory' }];
  function curve(P, box) {
    const pts = P.map(([x, y]) => [box[0] + x * box[2], box[1] + y * box[3]]), n = pts.length, out = [];
    for (let i = 0; i < n; i++) { const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      for (let k = 0; k < 16; k++) { const t = k / 16, t2 = t * t, t3 = t2 * t, c = j => .5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3); out.push([c(0), c(1)]); } }
    out.push(out[0]); const len = [0]; for (let i = 1; i < out.length; i++) len.push(len[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
    return { pts: out, len, total: len[len.length - 1], at(s) { s = Math.max(0, Math.min(this.total, s)); let i = 1; while (i < len.length - 1 && len[i] < s) i++; const k = (s - len[i - 1]) / ((len[i] - len[i - 1]) || 1); return [out[i - 1][0] + (out[i][0] - out[i - 1][0]) * k, out[i - 1][1] + (out[i][1] - out[i - 1][1]) * k]; } };
  }

  M.register({
    id: 'art', title: 'Still Life', teacher: 'Mr. Fennimore', room: 'Art \u00b7 the Long Room',
    blurb: 'Follow the light round the outline with the pencil down. A pomegranate, the founder, and Fitz, who volunteered. Mr. Fennimore sold a painting in 1979.',
    keys: [['W A S D', 'Steer the pencil'], ['E', 'Hold: pencil down'], ['Shift', 'Rub out, once a round']],
    pad: [['Stick', 'Steer the pencil'], ['A', 'Hold: pencil down'], ['B', 'Rub out, once a round']],
    make(rng) {
      const W = words();
      const st = { done: false, i: -1, t: 0, s: 0, pen: [0, 0], vel: [0, 0], ink: [], samples: [], scores: [], cur: null, flash: null, rub: false, lead: 0, off: [0, 0], laugh: 0, laughLine: '' };
      const next = () => { st.i++; if (st.i >= SUBJ.length) { st.done = true; return; } const S = SUBJ[st.i]; st.cur = curve(S.pts, S.box); st.t = 0; st.s = 0; st.pen = st.cur.at(0).slice(); st.vel = [0, 0]; st.ink = []; st.samples = []; st.lead = 1.4; st.rub = false; st.off = [0, 0]; st.laugh = 0; };
      next();
      const score = () => { const S = st.samples; if (!S.length) return 0; let down = 0, acc = 0; for (const x of S) if (x.down) { down++; acc += x.k; } return (down ? acc / down : 0) * Math.min(1, down / S.length / .85); };
      return {
        get done() { return st.done; },
        step(dt, inp) {
          if (st.done) return;
          if (st.flash) { st.flash.t += dt; if (st.flash.t > 1.8) { st.flash = null; next(); } return; }
          const S = SUBJ[st.i];
          if (st.lead > 0) { st.lead -= dt; return; }
          st.t += dt; st.s = st.cur.total * Math.min(1, st.t / S.secs);
          // Fitz moves when somebody laughs: the outline shifts a little, once or twice
          if (S.guide === 'memory' && st.laugh <= 0 && rng() < dt * .08) { st.laugh = 1.6; st.off = [(rng() - .5) * 26, (rng() - .5) * 16]; const L = W.laughs || ['Charlie laughs.', 'Somebody laughs at the back.']; st.laughLine = L[Math.floor(rng() * L.length)]; }
          if (st.laugh > 0) st.laugh -= dt;
          const acc = 1500, drag = 6;           // top speed 250 px a second: the bead goes 50-70
          let ix = inp.x, iy = inp.y; const l = Math.hypot(ix, iy); if (l > 1) { ix /= l; iy /= l; }
          st.vel[0] += (ix * acc - st.vel[0] * drag) * dt; st.vel[1] += (iy * acc - st.vel[1] * drag) * dt;
          st.pen[0] = Math.max(40, Math.min(1240, st.pen[0] + st.vel[0] * dt)); st.pen[1] = Math.max(70, Math.min(700, st.pen[1] + st.vel[1] * dt));
          const down = !!inp.act;
          if (down) { const last = st.ink[st.ink.length - 1]; if (!last || last.br || Math.hypot(st.pen[0] - last.x, st.pen[1] - last.y) > 3) st.ink.push({ x: st.pen[0], y: st.pen[1], t: st.t }); }
          else if (st.ink.length && !st.ink[st.ink.length - 1].br) st.ink.push({ br: 1, t: st.t });
          const b = st.cur.at(st.s), d = Math.hypot(st.pen[0] - b[0] - st.off[0], st.pen[1] - b[1] - st.off[1]), k = d <= 9 ? 1 : d >= 48 ? 0 : 1 - (d - 9) / 39;
          st.samples.push({ t: st.t, down, k });
          if (inp.alt && !st.rub) { st.rub = true; const t0 = st.t - 3; st.ink = st.ink.filter(x => x.t < t0); st.samples = st.samples.filter(x => x.t < t0); }
          if (st.t >= S.secs) { const f = score(); st.scores.push(f); const n = (W.notes || {})[S.id] || {}; st.flash = { f, t: 0, note: f >= .85 ? (n.good || 'Mr. Fennimore says nothing, which in 1979 meant a sale.') : f >= .55 ? (n.ok || 'Recognisable. He says it like a diagnosis.') : (n.bad || 'Mr. Fennimore calls it brave.') }; }
        },
        auto(dt, skill, inp) {
          if (st.flash || st.done || !st.cur) return;
          const S = SUBJ[st.i], ahead = st.cur.at(st.cur.total * Math.min(1, (st.t + .12 - (1 - skill) * .9) / S.secs)), dx = ahead[0] + st.off[0] - st.pen[0], dy = ahead[1] + st.off[1] - st.pen[1], d = Math.hypot(dx, dy);
          const wob = (1 - skill) * 3.2; inp.act = st.lead <= 0;
          if (d > 2) { inp.x = dx / Math.max(d, 18) + (rng() - .5) * wob; inp.y = dy / Math.max(d, 18) + (rng() - .5) * wob; }
        },
        result() {
          const f = st.scores.length ? st.scores.reduce((a, b) => a + b, 0) / st.scores.length : 0, medal = M.medal(f, .5, .72, .88);
          const head = medal === 'gold' ? 'Fitz wants the portrait. Fitz will pay for the portrait.' : medal ? 'Mr. Fennimore pins one up. He doesn\u2019t say which is his favourite; it isn\u2019t Fitz.' : 'Mr. Fennimore says art is a journey. Yours went somewhere else.';
          return { score: f, medal, tally: st.scores.map(x => Math.round(x * 100) + '%').join(' \u00b7 '), notes: [head], fitz: st.scores[2] || 0 };
        },
        draw(g, Wd, H, ui) {
          ui.desk(g);
          ui.paper(g, 150, 80, 980, 610, -.006);
          const S = SUBJ[Math.min(st.i, SUBJ.length - 1)];
          ui.hud(g, 'Mr. Fennimore \u00b7 the Long Room', S.name + '   \u00b7   ' + Math.min(st.i + 1, SUBJ.length) + ' of ' + SUBJ.length);
          if (!st.cur || st.done) return;
          // the guide: clear, fading as he draws, or a second and gone
          const k = st.t / S.secs, ga = S.guide === 'clear' ? .24 : S.guide === 'fade' ? .24 * (1 - k) : st.lead > 0 || st.t < 1 ? .24 : 0;
          if (ga > .005) { g.strokeStyle = 'rgba(60,50,40,' + ga + ')'; g.lineWidth = 2; g.setLineDash([4, 9]); g.beginPath(); st.cur.pts.forEach((p, i) => i ? g.lineTo(p[0] + st.off[0], p[1] + st.off[1]) : g.moveTo(p[0] + st.off[0], p[1] + st.off[1])); g.stroke(); g.setLineDash([]); }
          g.strokeStyle = 'rgba(30,26,22,.85)'; g.lineWidth = 2.6; g.lineJoin = 'round'; g.lineCap = 'round';
          g.beginPath(); let pen = false; for (const p of st.ink) { if (p.br) { pen = false; continue; } if (pen) g.lineTo(p.x, p.y); else { g.moveTo(p.x, p.y); pen = true; } } g.stroke();
          const b = st.cur.at(st.s), bx = b[0] + st.off[0], by = b[1] + st.off[1], pulse = .6 + .4 * Math.sin(Date.now() / 140);
          const gr = g.createRadialGradient(bx, by, 0, bx, by, 22); gr.addColorStop(0, 'rgba(255,214,120,' + (.9 * pulse) + ')'); gr.addColorStop(1, 'rgba(255,214,120,0)');
          g.fillStyle = gr; g.beginPath(); g.arc(bx, by, 22, 0, Math.PI * 2); g.fill();
          const isDown = st.samples.length && st.samples[st.samples.length - 1].down;
          g.save(); g.translate(st.pen[0], st.pen[1] - (isDown ? 0 : 6)); g.rotate(-.7); g.fillStyle = '#d9a63a'; g.fillRect(0, -4, 60, 8); g.fillStyle = '#e9cfa4'; g.beginPath(); g.moveTo(0, -4); g.lineTo(-12, 0); g.lineTo(0, 4); g.fill(); g.fillStyle = '#222'; g.beginPath(); g.moveTo(-8, -1.4); g.lineTo(-12, 0); g.lineTo(-8, 1.4); g.fill(); g.restore();
          if (!st.flash) ui.bar(g, 440, 664, 400, 6, st.lead > 0 ? 1 : 1 - k, ui.INK);
          if (st.lead > 0 && !st.flash) ui.text(g, S.name, Wd / 2, 140, { font: ui.hand(40), color: '#3a3126', align: 'center' });
          if (st.laugh > 0) ui.text(g, st.laughLine, Wd / 2, 120, { size: 20, italic: true, color: '#6b5d48', align: 'center' });
          const p = ui.pad();
          if (!st.flash) { ui.key(g, p ? 'A' : 'E', 160, 712, { size: 15 }); ui.text(g, 'hold: pencil down', 200, 712, { size: 15, color: '#eadfc4' }); if (!st.rub) { ui.key(g, p ? 'B' : 'Shift', 400, 712, { size: 15 }); ui.text(g, 'rub out', p ? 444 : 470, 712, { size: 15, color: '#eadfc4' }); } }
          if (st.flash) { ui.text(g, Math.round(st.flash.f * 100) + '%', Wd / 2, 150, { font: ui.hand(54), color: ui.RED, align: 'center' }); ui.text(g, st.flash.note, Wd / 2, 640, { size: 24, italic: true, align: 'center' }); }
        }
      };
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
