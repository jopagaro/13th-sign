/* The 13th Sign · Games · Coach Donnelly · "Dodgeball" (activities, 24 Dec 2026; docs/design/WEEKEND-PLAY.md §3.4). Mini13 game 'dodgeball'.
 *
 * Friday 5:15-6:00, the gym in the Athletic Building (the sprung maple court; opening/wing/athletic.js). North Hall against Carrow, six a side,
 * seen from the balcony. Tripp referees "for fairness" from the chair and is not fair. Best of three, a minute a round at most (about two and a
 * half minutes with the cards). Out when hit below the shoulders: a pratfall and a walk to the bench. A head-height throw is a foul and the
 * thrower is out. Brooks throws hard, and by the second round he is out of breath.
 *   Move: WASD / arrows / the stick (your half). Walk over a ball to pick it up. E (pad A) throws at the Carrow boy nearest where you're
 *   pointing. Shift (pad B) catches, at the right moment, a ball coming at you: the thrower is out and one of yours comes back in.
 * Medals: win the match (bronze), win it with Eli still on the court at the end (silver), win it having caught one of Brooks's throws (gold).
 * Words: play-design's play-dodge-* talks before and after (weekend.js); the calls during play are Sign13Data.playWords['play-dodge'] or
 * playTodoWords (words-todo.js).
 */
(function (root) {
  'use strict';
  const M = root.Mini13; if (!M) return;
  const D = root.Sign13Data = root.Sign13Data || {};
  const words = () => (D.playWords && D.playWords['play-dodge']) || (D.playTodoWords && D.playTodoWords['play-dodge']) || {};
  const talk = id => { const t = D.dialogue && D.dialogue[id]; return Array.isArray(t) ? t.filter(l => l && l.who && l.text).map(l => [l.who, l.text]) : null; };
  // the court, in canvas pixels: the centre line at x 640
  const CT = { x0: 120, x1: 1160, y0: 150, y1: 640, mid: 640 };
  const R = 17, BALL = 9, SECS = 60;
  const NH = ['ELI', 'CHARLIE', 'DASH', 'CALLUM', 'WES', 'ADRIAN'], CA = ['BROOKS', 'HOLLIS', 'FITZ', 'ASHBY', 'CABOT', 'SUTTON'];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  M.register({
    id: 'dodgeball', title: 'Dodgeball', teacher: 'Coach Donnelly', room: 'Games \u00b7 the gym',
    blurb: 'North Hall against Carrow, six a side, below the shoulders. Mr. Kingsley is refereeing, for fairness. Best of three.',
    keys: [['W A S D', 'Move (walk over a ball to pick it up)'], ['E', 'Throw'], ['Shift', 'Catch, as it reaches you']],
    pad: [['Stick', 'Move, and point'], ['A', 'Throw'], ['B', 'Catch, as it reaches you']],
    make(rng) {
      const W = words();
      const st = { done: false, round: 0, won: [0, 0], t: 0, lead: 0, flash: null, people: [], balls: [], line: '', lineT: 0, catchT: 0, caughtBrooks: false, eliInAtEnd: false,
        fouls: 0, catches: 0, hits: 0, outs: 0, aim: null, last: [1, 0], tired: 0, said: {} };
      const say = (s, secs) => { st.line = s; st.lineT = secs || 2.4; };
      const pick = a => a[Math.floor(rng() * a.length)];
      function setup() {
        st.round++; st.t = 0; st.lead = 1.6; st.balls = []; st.people = [];
        NH.forEach((n, i) => st.people.push({ id: n, side: 0, x: i === 0 ? 420 : 200 + (i % 3) * 120, y: i === 0 ? 395 : 220 + Math.floor(i / 3) * 330 + (i % 3) * 30, out: false, ball: null, cd: 1 + rng() * 2, vx: 0, vy: 0, fall: 0 }));
        CA.forEach((n, i) => st.people.push({ id: n, side: 1, x: 860 + (i % 3) * 110, y: 220 + Math.floor(i / 2) * 140, out: false, ball: null, cd: 1.4 + rng() * 2.2, vx: 0, vy: 0, fall: 0 }));
        for (let i = 0; i < 4; i++) st.balls.push({ x: CT.mid + (i % 2 ? 14 : -14), y: 210 + i * 125, vx: 0, vy: 0, by: null, held: null, live: false, head: false });
        st.tired = st.round >= 2 ? 1 : 0;
        if (st.round === 2 && !st.said.tired) { st.said.tired = 1; say(W.tired || 'Brooks has his hands on his knees.'); }
      }
      setup();
      const eli = () => st.people.find(p => p.id === 'ELI');
      const alive = side => st.people.filter(p => p.side === side && !p.out);
      const out = (p, why) => { if (p.out) return; p.out = true; p.fall = 1.1; if (p.ball) { p.ball.held = null; p.ball.x = p.x; p.ball.y = p.y; p.ball = null; } if (p.id === 'ELI') st.outs++;
        // the bench: back in the order they went out
        if (why) say(why); };
      const backIn = side => { const p = st.people.find(q => q.side === side && q.out && q.fall <= 0); if (p) { p.out = false; p.x = side ? 1100 : 180; p.y = 395; } };
      function throwBall(p, tx, ty, o) {
        const b = p.ball; if (!b) return; p.ball = null; b.held = null; o = o || {};
        const sp = (o.speed || 640) * (p.id === 'BROOKS' ? (st.tired ? .82 : 1.42) : 1), dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy) || 1;
        Object.assign(b, { x: p.x + dx / d * (R + 4), y: p.y + dy / d * (R + 4), vx: dx / d * sp, vy: dy / d * sp, by: p, live: true, head: !!o.head, t: 0 });
        p.cd = (p.side ? 3.2 : 3.0) + rng() * 2.8 + (p.id === 'BROOKS' && st.tired ? 1.5 : 0);
      }
      function endRound() {
        const a = alive(0).length, c = alive(1).length, w = a > c ? 0 : 1;     // a tie goes to Carrow: Tripp's call
        st.won[w]++;
        const e = eli(); const last = st.won[0] >= 2 || st.won[1] >= 2 || st.round >= 3;
        if (last) st.eliInAtEnd = !e.out && w === 0;
        const n = w === 0 ? (W.roundWon || 'North Hall takes the round.') : a === c ? (W.tie || 'TRIPP: "Tie goes to Carrow." Nobody remembers that rule.') : (W.roundLost || 'Carrow takes the round.');
        st.flash = { t: 0, note: n, last };
      }
      // the people who aren't Eli: run about their half, pick up balls, throw at somebody
      function ai(p, dt) {
        if (p.out || p.id === 'ELI') return;
        const mine = b => p.side ? b.x > CT.mid : b.x < CT.mid;
        if (!p.ball) {
          const b = st.balls.filter(b => !b.held && !b.live && mine(b)).sort((a, c) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(c.x - p.x, c.y - p.y))[0];
          const tx = b ? b.x : (p.side ? 900 : 380) + Math.sin(st.t * .7 + p.y) * 80, ty = b ? b.y : p.y + Math.cos(st.t + p.x) * 40;
          const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy), v = p.id === 'BROOKS' && st.tired ? 120 : 175;
          if (d > 3) { p.x += dx / d * v * dt; p.y += dy / d * v * dt; }
        } else {
          p.cd -= dt;
          if (p.cd <= 0) {
            const foes = alive(1 - p.side); if (!foes.length) return;
            const e = eli(), t = p.side && !e.out && rng() < .42 ? e : pick(foes);
            const lead = .28 + rng() * .1, tx = t.x + (t.vx || 0) * lead + (rng() - .5) * 90, ty = t.y + (t.vy || 0) * lead + (rng() - .5) * 90;
            throwBall(p, tx, ty, { head: p.side === 1 && rng() < .08 });
          }
        }
        // dodge: a ball coming at an AI boy is side-stepped sometimes
        for (const b of st.balls) if (b.live && b.by && b.by.side !== p.side) { const d = Math.hypot(b.x - p.x, b.y - p.y); if (d < 120 && !p._dodged) { p._dodged = b; if (rng() < .7) { p.vy = (b.vy > 0 ? -1 : 1) * 330; } } }
        if (p.vy) { p.y += p.vy * dt; p.vy *= Math.pow(.02, dt); if (Math.abs(p.vy) < 10) p.vy = 0; }
        p.x = clamp(p.x, p.side ? CT.mid + R + 6 : CT.x0 + R, p.side ? CT.x1 - R : CT.mid - R - 6); p.y = clamp(p.y, CT.y0 + R, CT.y1 - R);
      }
      return {
        get done() { return st.done; },
        step(dt, inp) {
          if (st.done) return;
          if (st.lineT > 0) st.lineT -= dt;
          if (st.flash) { st.flash.t += dt; if (st.flash.t > 2.2) { const last = st.flash.last; st.flash = null; if (last) st.done = true; else setup(); } return; }
          if (st.lead > 0) { st.lead -= dt; return; }
          st.t += dt;
          for (const p of st.people) if (p.fall > 0) p.fall -= dt;
          const e = eli();
          // Eli
          if (!e.out) {
            let ix = inp.x, iy = inp.y; const l = Math.hypot(ix, iy); if (l > 1) { ix /= l; iy /= l; }
            if (l > .2) st.last = [ix, iy];
            e.vx = ix * 260; e.vy = iy * 260; e.x = clamp(e.x + e.vx * dt, CT.x0 + R, CT.mid - R - 6); e.y = clamp(e.y + e.vy * dt, CT.y0 + R, CT.y1 - R);
            // the aim: the Carrow boy nearest the line he's pointing along
            const foes = alive(1); let best = null, bs = 1e9;
            for (const f of foes) { const dx = f.x - e.x, dy = f.y - e.y, d = Math.hypot(dx, dy), off = 1 - (dx * st.last[0] + dy * st.last[1]) / (d || 1); const s = off * 900 + d * .3; if (s < bs) { bs = s; best = f; } }
            st.aim = best;
            if (inp.press && e.ball && best) { throwBall(e, best.x + (best.vx || 0) * .2, best.y, { speed: 820 }); }
            if (inp.alt && st.catchT <= 0) st.catchT = .34;
          }
          if (st.catchT > 0) st.catchT -= dt;
          for (const p of st.people) ai(p, dt);
          // the balls
          for (const b of st.balls) {
            if (b.held) { b.x = b.held.x + (b.held.side ? -R : R) * .8; b.y = b.held.y + 4; continue; }
            if (!b.live) {
              b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= Math.pow(.08, dt); b.vy *= Math.pow(.08, dt);
              if (b.x < CT.x0 + BALL || b.x > CT.x1 - BALL) b.vx = -b.vx; if (b.y < CT.y0 + BALL || b.y > CT.y1 - BALL) b.vy = -b.vy;
              b.x = clamp(b.x, CT.x0 + BALL, CT.x1 - BALL); b.y = clamp(b.y, CT.y0 + BALL, CT.y1 - BALL);
              for (const p of st.people) if (!p.out && !p.ball && p.fall <= 0 && Math.hypot(p.x - b.x, p.y - b.y) < R + BALL && (p.side ? b.x > CT.mid : b.x < CT.mid)) { p.ball = b; b.held = p; break; }
              continue;
            }
            b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt;
            // into somebody on the other side
            for (const p of st.people) {
              if (p.out || p.side === b.by.side || Math.hypot(p.x - b.x, p.y - b.y) > R + BALL) continue;
              if (p.id === 'ELI' && st.catchT > 0) {        // caught: the thrower is out, one of ours comes back in
                st.catches++; st.catchT = 0; if (b.by.id === 'BROOKS') st.caughtBrooks = true;
                out(b.by, b.by.id === 'BROOKS' ? (W.caughtBrooks || 'Caught. Brooks looks at his hands as if they did it.') : (W.caught || 'Caught! ' + b.by.id.charAt(0) + b.by.id.slice(1).toLowerCase() + ' is out.'));
                backIn(0); b.live = false; b.vx *= -.15; b.vy *= -.15; p.ball = b; b.held = p; break;
              }
              if (p.side === 1 && b.by.side === 0 && rng() < .2 && !p._caught) { p._caught = 1; out(b.by, b.by.id === 'ELI' ? (W.eliCaught || 'Hollis catches it. Eli walks to the bench.') : null); backIn(1); b.live = false; b.vx = b.vy = 0; p.ball = b; b.held = p; break; }
              if (b.head) {                                   // a head: the thrower is out, the hit boy falls over theatrically
                st.fouls++; p.fall = 1.1; out(b.by, null); const f = talk('play-dodge-foul'); say(f && !st.said.foul ? f[0][1] : (W.foul || 'Head. The thrower is out.'), 2.6); st.said.foul = 1;
              } else {
                out(p, p.id === 'ELI' ? (W.eliOut || 'Below the shoulders. Eli goes down like a man in an opera, and walks to the bench.') : null);
                if (b.by.id === 'ELI') { st.hits++; if (rng() < .18) say(W.trippNo || 'TRIPP: "Shoulder. Doesn\u2019t count." It counts.'); }
              }
              b.live = false; b.vx *= -.2; b.vy *= -.2; break;
            }
            if (b.live && (b.x < CT.x0 || b.x > CT.x1 || b.y < CT.y0 || b.y > CT.y1 || b.t > 2.2)) { b.live = false; b.x = clamp(b.x, CT.x0 + BALL, CT.x1 - BALL); b.y = clamp(b.y, CT.y0 + BALL, CT.y1 - BALL); b.vx *= .2; b.vy *= .2; }
          }
          for (const p of st.people) p._dodged = p._dodged && p._dodged.live ? p._dodged : null;
          if (!alive(0).length || !alive(1).length || st.t >= SECS) endRound();
        },
        auto(dt, skill, inp) {
          if (st.flash || st.done || st.lead > 0) return; const e = eli(); if (e.out) return;
          // a ball coming at him: catch it (skill) or step out of its way
          for (const b of st.balls) if (b.live && b.by.side === 1) { const d = Math.hypot(b.x - e.x, b.y - e.y), sp = Math.hypot(b.vx, b.vy) || 1, toward = ((e.x - b.x) * b.vx + (e.y - b.y) * b.vy) / (d * sp);
            if (toward > .85 && d / sp < .45) { if (d / sp < .25 && rng() < skill * .5) inp.alt = true; else if (rng() < .3 + skill * .65) { inp.x = -b.vy / sp; inp.y = b.vx / sp; if (e.y < CT.y0 + 60 || e.y > CT.y1 - 60) inp.y = e.y > 395 ? -1 : 1; return; } } }
          if (!e.ball) { const b = st.balls.filter(b => !b.held && !b.live && b.x < CT.mid).sort((a, c) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(c.x - e.x, c.y - e.y))[0];
            if (b) { const dx = b.x - e.x, dy = b.y - e.y, d = Math.hypot(dx, dy) || 1; inp.x = dx / d; inp.y = dy / d; } }
          else if (st.aim) { const dx = st.aim.x - e.x, dy = st.aim.y - e.y, d = Math.hypot(dx, dy) || 1; inp.x = dx / d * .3; inp.y = dy / d * .3; if (rng() < dt * (1 + skill * 2)) inp.press = true; }
        },
        result() {
          const win = st.won[0] >= 2 || st.won[0] > st.won[1], silver = win && st.eliInAtEnd, gold = win && st.caughtBrooks;
          const medal = !win ? null : gold ? 'gold' : silver ? 'silver' : 'bronze';
          const score = win ? (gold ? 1 : silver ? .8 : .6) : st.won[0] * .2;
          const head = medal === 'gold' ? 'Coach Donnelly blows the whistle, looks at it, and holds it out.' : medal === 'silver' ? 'North Hall wins, and Eli is still standing at the end of it.' : medal ? 'North Hall wins. Eli watched the end from the bench.' : 'Carrow wins. Tripp had the best view of it.';
          return { score, medal, won: win, eliIn: st.eliInAtEnd, caughtBrooks: st.caughtBrooks, tally: 'Rounds ' + st.won[0] + '\u2013' + st.won[1] + ' \u00b7 catches ' + st.catches + ' \u00b7 hits ' + st.hits, notes: [head] };
        },
        draw(g, Wd, H, ui) {
          // the gym from the balcony: maple boards, the court's lines, the benches
          g.fillStyle = '#1b130c'; g.fillRect(0, 0, Wd, H);
          const fl = g.createLinearGradient(0, CT.y0, 0, CT.y1); fl.addColorStop(0, '#c89a5e'); fl.addColorStop(1, '#a87a44'); g.fillStyle = fl; g.fillRect(CT.x0 - 30, CT.y0 - 30, CT.x1 - CT.x0 + 60, CT.y1 - CT.y0 + 60);
          g.globalAlpha = .12; g.fillStyle = '#5a3a18'; for (let y = CT.y0 - 30; y < CT.y1 + 30; y += 11) g.fillRect(CT.x0 - 30, y, CT.x1 - CT.x0 + 60, 1); g.globalAlpha = 1;
          g.strokeStyle = 'rgba(250,245,230,.8)'; g.lineWidth = 3; g.strokeRect(CT.x0, CT.y0, CT.x1 - CT.x0, CT.y1 - CT.y0); g.beginPath(); g.moveTo(CT.mid, CT.y0); g.lineTo(CT.mid, CT.y1); g.stroke();
          g.strokeStyle = 'rgba(140,43,37,.7)'; g.beginPath(); g.arc(CT.mid, (CT.y0 + CT.y1) / 2, 60, 0, Math.PI * 2); g.stroke();
          g.fillStyle = '#4a3120'; g.fillRect(CT.x0, CT.y1 + 34, 300, 16); g.fillRect(CT.x1 - 300, CT.y1 + 34, 300, 16);
          // Tripp on the referee's chair, at the centre line
          g.fillStyle = '#2a2a2a'; g.fillRect(CT.mid - 16, CT.y0 - 64, 32, 30); g.fillStyle = '#e6e1d4'; g.beginPath(); g.arc(CT.mid, CT.y0 - 74, 13, 0, Math.PI * 2); g.fill();
          ui.text(g, 'TRIPP', CT.mid, CT.y0 - 96, { size: 14, color: '#eadfc4', align: 'center' });
          ui.hud(g, 'Coach Donnelly \u00b7 the gym', 'Round ' + st.round + ' of 3   \u00b7   North Hall ' + st.won[0] + ' \u2013 ' + st.won[1] + ' Carrow');
          // people: out ones on the benches
          let bench = [0, 0];
          for (const p of st.people) {
            let x = p.x, y = p.y; if (p.out && p.fall <= 0) { x = p.side ? CT.x1 - 280 + bench[1]++ * 48 : CT.x0 + 20 + bench[0]++ * 48; y = CT.y1 + 30; }
            const col = p.side ? '#8c2b25' : '#1d2f66', me = p.id === 'ELI';
            g.save(); g.translate(x, y); if (p.fall > 0) { g.rotate((1.1 - p.fall) * 1.6 * (p.side ? -1 : 1)); g.globalAlpha = .85; }
            g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(3, 5, R, R * .7, 0, 0, Math.PI * 2); g.fill();
            g.fillStyle = col; g.beginPath(); g.arc(0, 0, R, 0, Math.PI * 2); g.fill(); g.fillStyle = '#f0e6d0'; g.beginPath(); g.arc(0, -3, 7, 0, Math.PI * 2); g.fill();
            if (me) { g.strokeStyle = ui.GOLD; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, R + 4, 0, Math.PI * 2); g.stroke(); }
            g.restore();
            if (!p.out || p.fall > 0) ui.text(g, me ? 'ELI' : p.id.charAt(0) + p.id.slice(1).toLowerCase(), x, y - R - 6, { size: 13, color: me ? ui.GOLD : '#f3ead6', align: 'center' });
          }
          // the aim
          const e = eli(); if (st.aim && !e.out && e.ball) { g.strokeStyle = 'rgba(201,162,74,.85)'; g.lineWidth = 2; g.setLineDash([6, 8]); g.beginPath(); g.moveTo(e.x, e.y); g.lineTo(st.aim.x, st.aim.y); g.stroke(); g.setLineDash([]); g.beginPath(); g.arc(st.aim.x, st.aim.y, R + 7, 0, Math.PI * 2); g.stroke(); }
          if (st.catchT > 0 && !e.out) { g.strokeStyle = 'rgba(255,240,200,' + (st.catchT / .34) + ')'; g.lineWidth = 4; g.beginPath(); g.arc(e.x, e.y, R + 12, 0, Math.PI * 2); g.stroke(); }
          for (const b of st.balls) { g.fillStyle = b.live ? '#d23b2e' : '#b5372c'; g.beginPath(); g.arc(b.x, b.y, BALL, 0, Math.PI * 2); g.fill(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; g.stroke(); }
          if (!st.flash) ui.bar(g, 440, 112, 400, 6, st.lead > 0 ? 1 : 1 - st.t / SECS, ui.GOLD);
          if (st.lead > 0 && !st.flash) ui.text(g, 'Round ' + st.round, Wd / 2, 420, { font: ui.hand(56), color: '#f6efdc', align: 'center' });
          if (st.lineT > 0) ui.text(g, st.line, Wd / 2, 138, { size: 20, italic: true, color: '#f3ead6', align: 'center' });
          if (e.out && !st.flash) ui.text(g, 'On the bench \u00b7 the others play on', Wd / 2, 700, { size: 16, color: '#eadfc4', align: 'center' });
          const p = ui.pad();
          if (!st.flash && !e.out) { ui.key(g, p ? 'A' : 'E', 160, 712, { size: 15 }); ui.text(g, 'throw', 200, 712, { size: 15, color: '#eadfc4' }); ui.key(g, p ? 'B' : 'Shift', 300, 712, { size: 15 }); ui.text(g, 'catch', p ? 344 : 370, 712, { size: 15, color: '#eadfc4' }); }
          if (st.flash) { g.fillStyle = 'rgba(5,8,20,.6)'; g.fillRect(0, 300, Wd, 120); ui.text(g, st.flash.note, Wd / 2, 372, { size: 30, italic: true, color: '#f6efdc', align: 'center' }); }
        }
      };
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
