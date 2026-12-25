/* The 13th Sign · English · Miss Sinclair · "The Red Pen" (activities, 24 Dec 2026; docs/design/WEEKEND-PLAY.md §3.1). Mini13 game 'english'.
 *
 * Eli's first draft of her essay ("Is character destiny?"), which she reads over his shoulder with a red pen. Ten sentences, three rounds:
 *   1 · The word (4): one word is underlined; four cards: the right one, the pompous one, the wrong one, and Charlie's. A/D choose, E commits.
 *   2 · Cut (3): one word in the sentence does no work ("very", "actually", "in my opinion"); A/D walk along the sentence, E cuts.
 *   3 · The line (3): the best of three closing sentences for the paragraph. A/D (or W/S) choose, E commits.
 * Shift (pad B) "Ask her", once a game: she rules out a card, with a line. Her pen taps while she waits: a gentle meter, not a clock;
 * when it runs out she picks for him and says so (it counts as wrong). Medal on the total: 6 bronze, 8 silver, 10 gold.
 * About two and a half minutes. Words: Sign13Data.playWords['play-english'] (play-design) or playTodoWords (systems/minigames/words-todo.js).
 */
(function (root) {
  'use strict';
  const M = root.Mini13; if (!M) return;
  const D = root.Sign13Data = root.Sign13Data || {};
  const data = () => (D.playWords && D.playWords['play-english']) || (D.playTodoWords && D.playTodoWords['play-english']) || { word: [], cut: [], line: [], ask: [], late: [] };
  const PEN = 14;                       // seconds of tapping before she picks

  M.register({
    id: 'english', title: 'The Red Pen', teacher: 'Miss Sinclair', room: 'English \u00b7 Friday prep',
    blurb: 'Your first draft of her essay, which she reads over your shoulder. Pick the right word, cut the one doing nothing, choose the last line. She can tell.',
    keys: [['A D', 'Choose (or the arrows)'], ['E', 'Commit'], ['Shift', 'Ask her, once']],
    pad: [['D-pad', 'Choose'], ['A', 'Commit'], ['B', 'Ask her, once']],
    make(rng) {
      const W = data();
      const items = [...M.shuffle(W.word, rng).slice(0, 4).map(x => ({ kind: 'word', x })), ...M.shuffle(W.cut, rng).slice(0, 3).map(x => ({ kind: 'cut', x })), ...M.shuffle(W.line, rng).slice(0, 3).map(x => ({ kind: 'line', x }))];
      const st = { done: false, i: 0, t: 0, sel: 0, right: 0, asked: false, ruled: -1, flash: null, opts: null, round: 1, notes: [], chosen: [] };
      const deal = () => {
        const it = items[st.i]; if (!it) { st.done = true; return; }
        st.t = 0; st.sel = 0; st.ruled = -1; st.round = it.kind === 'word' ? 1 : it.kind === 'cut' ? 2 : 3;
        if (it.kind === 'word') st.opts = M.shuffle([['right', it.x.right], ['pompous', it.x.pompous], ['wrong', it.x.wrong], ['charlie', it.x.charlie]], rng);
        else if (it.kind === 'cut') { st.opts = it.x.text.split(' ').map((w, j) => [j === it.x.dead ? 'right' : 'no', w]); st.sel = 0; }
        else st.opts = M.shuffle(it.x.options.map((o, j) => [j === 0 ? 'right' : 'no', o]), rng);
      };
      deal();
      const commit = (k, late) => {
        const it = items[st.i], o = st.opts[k], ok = !late && o && o[0] === 'right';
        if (ok) { st.right++; if (it.x.essay !== false) st.chosen.push(it.kind === 'cut' ? 'cut:' + o[1] : o[1]); }
        const L = it.x, note = late ? pick(W.late, 'I\u2019ll choose, then.') : ok ? (L.yes || 'Yes.') : o[0] === 'pompous' ? (L.pompous_note || 'Shorter.') : o[0] === 'charlie' ? (L.charlie_note || 'That\u2019s Mr. Whitmore\u2019s word.') : (L.no || 'No.');
        st.flash = { ok, note, k, t: 0 };
        if (!ok && st.notes.length < 2) st.notes.push(note);
      };
      const pick = (L, fb) => (L && L.length ? L[Math.floor(rng() * L.length)] : fb);
      return {
        get done() { return st.done; },
        step(dt, inp) {
          if (st.done) return;
          if (st.flash) { st.flash.t += dt; if (st.flash.t > 1.5) { st.flash = null; st.i++; deal(); } return; }
          st.t += dt;
          const n = st.opts.length, it = items[st.i];
          if (inp.left || (it.kind === 'line' && inp.up)) { do st.sel = (st.sel - 1 + n) % n; while (st.sel === st.ruled); }
          if (inp.right || (it.kind === 'line' && inp.down)) { do st.sel = (st.sel + 1) % n; while (st.sel === st.ruled); }
          if (inp.n && inp.n <= n && inp.n - 1 !== st.ruled) st.sel = inp.n - 1;
          if (inp.alt && !st.asked && it.kind !== 'cut') {   // she rules out one wrong card
            const wrong = st.opts.map((o, j) => j).filter(j => st.opts[j][0] !== 'right'); st.ruled = wrong[Math.floor(rng() * wrong.length)]; st.asked = true;
            st.askLine = pick(W.ask, 'Not that one.'); st.askT = 2.4; if (st.sel === st.ruled) st.sel = (st.sel + 1) % n;
          }
          if (st.askT > 0) st.askT -= dt;
          if (inp.press) commit(st.sel); else if (st.t >= PEN) commit(-1, true);
        },
        auto(dt, skill, inp) {
          if (st.flash || st.done) return;
          const it = items[st.i], target = st.opts.findIndex(o => o[0] === 'right');
          if (st.t < 1 + (1 - skill) * 5) return;
          const want = rng() < skill + .15 ? target : (target + 1) % st.opts.length;
          if (st.sel !== want) { if (want > st.sel) inp.right = true; else inp.left = true; return; }
          inp.press = true;
        },
        result() {
          const sc = st.right / Math.max(1, items.length), medal = st.right >= 10 ? 'gold' : st.right >= 8 ? 'silver' : st.right >= 6 ? 'bronze' : null;
          const head = medal === 'gold' ? 'She reads it twice. She doesn\u2019t say anything, which is the point.' : medal ? 'Some of this is yours. Keep that part.' : 'Read it out loud, Mr. Ophiuchus. You\u2019ll hear it.';
          return { score: sc, medal, right: st.right, of: items.length, tally: st.right + ' of ' + items.length, notes: [head, ...st.notes.slice(0, 1)], essay: st.chosen };
        },
        draw(g, Wd, H, ui) {
          ui.desk(g);
          ui.paper(g, 150, 76, 980, 600, -.006);
          const it = items[st.i];
          ui.hud(g, 'Miss Sinclair \u00b7 ' + (['', 'The word', 'Cut', 'The line'][st.round] || ''), (st.i + 1 <= items.length ? 'Sentence ' + (st.i + 1) + ' of ' + items.length : 'Done') + '   \u00b7   ' + st.right + ' right');
          if (!it) return;
          g.save(); g.translate(640, 376); g.rotate(-.006); g.translate(-640, -376);
          // ruled lines
          g.fillStyle = 'rgba(70,90,130,.18)'; for (let y = 150; y < 660; y += 34) g.fillRect(190, y, 900, 1);
          g.fillStyle = 'rgba(160,40,40,.35)'; g.fillRect(250, 90, 1.5, 580);
          ui.text(g, 'Is character destiny?', 640, 132, { font: ui.hand(30), color: '#3a3126', align: 'center' });
          const flash = st.flash;
          if (it.kind === 'word') {
            const sTxt = it.x.text, k = sTxt.indexOf('___'), before = sTxt.slice(0, k), after = sTxt.slice(k + 3), fill = flash ? (st.opts[flash.k] || ['', '\u2026'])[1] : '________';
            sentence(g, ui, [before, fill, after], 230, flash ? (flash.ok ? '#2f6b3a' : ui.RED) : ui.RED);
            cards(g, ui, st.opts.map(o => o[1]), 470, 'row');
          } else if (it.kind === 'cut') {
            g.font = ui.font(32); const words = st.opts.map(o => o[1]), sp = g.measureText(' ').width, widths = words.map(w => g.measureText(w).width);
            let total = widths.reduce((a, b) => a + b, 0) + sp * (words.length - 1), x = 640 - Math.min(total, 860) / 2, y = 260;
            words.forEach((w, j) => {
              if (x + widths[j] > 1080) { x = 220; y += 52; }
              const sel = j === st.sel, cut = flash && flash.k === j;
              ui.text(g, w, x, y, { size: 32, color: sel && !flash ? '#000' : '#2c2118' });
              if (sel && !flash) { g.fillStyle = 'rgba(201,162,74,.35)'; g.fillRect(x - 3, y + 8, widths[j] + 6, 4); }
              if (cut) { g.strokeStyle = flash.ok ? ui.RED : '#7a6a55'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 4, y - 10); g.lineTo(x + widths[j] + 4, y - 10); g.stroke(); }
              x += widths[j] + sp;
            });
            ui.text(g, 'One word here does no work. Cut it.', 640, 420, { size: 22, italic: true, color: '#6b5d48', align: 'center' });
          } else {
            g.font = ui.font(26); let y = 200; for (const l of ui.wrap(g, it.x.text, 820)) { ui.text(g, l, 280, y, { size: 26 }); y += 34; }
            st.opts.forEach((o, j) => {
              const yy = 360 + j * 86, sel = j === st.sel, ruled = j === st.ruled, picked = flash && flash.k === j, isR = o[0] === 'right';
              g.fillStyle = flash ? (isR ? 'rgba(47,107,58,.12)' : picked ? 'rgba(140,43,37,.12)' : 'transparent') : sel ? 'rgba(201,162,74,.22)' : 'transparent'; g.fillRect(270, yy - 34, 760, 74);
              g.font = ui.font(23); let ly = yy; for (const l of ui.wrap(g, o[1], 720)) { ui.text(g, l, 290, ly, { size: 23, color: ruled ? 'rgba(44,33,24,.3)' : '#2c2118' }); ly += 28; }
              if (ruled) { g.strokeStyle = ui.RED; g.lineWidth = 2; g.beginPath(); g.moveTo(280, yy - 8); g.lineTo(1020, yy - 8); g.stroke(); }
            });
          }
          // her pen, tapping
          if (!flash) { const k = 1 - st.t / PEN; g.fillStyle = 'rgba(140,43,37,.75)'; for (let j = 0; j < 10; j++) if (j / 10 < k) g.fillRect(1010 + j * 7, 640, 4, 14); ui.text(g, 'her pen', 1045, 632, { font: ui.hand(18), color: '#8c2b25', align: 'center' }); }
          if (flash) ui.text(g, flash.note, 640, it.kind === 'line' ? 640 : 610, { font: ui.hand(32), color: flash.ok ? '#2f6b3a' : ui.RED, align: 'center' });
          if (st.askT > 0) ui.text(g, 'MISS SINCLAIR: ' + st.askLine, 640, 175, { size: 20, italic: true, color: ui.RED, align: 'center' });
          g.restore();
          const p = ui.pad();
          if (!st.asked && it.kind !== 'cut') { ui.key(g, p ? 'B' : 'Shift', 40, 700, { size: 16 }); ui.text(g, 'Ask her', p ? 84 : 112, 700, { size: 16, color: '#eadfc4' }); }
          function cards(g, ui, words, y) {
            words.forEach((w, j) => {
              const x = [265, 520, 775, 1030][j], sel = j === st.sel, ruled = j === st.ruled, picked = flash && flash.k === j, isR = st.opts[j][0] === 'right';
              g.save(); g.translate(x, y); g.rotate((j - 1.5) * .02);
              g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 10; g.shadowOffsetY = sel ? 8 : 3;
              g.fillStyle = ruled ? '#d8cfb8' : '#fbf6e8'; g.fillRect(-115, sel && !flash ? -70 : -60, 230, 110); g.shadowColor = 'transparent';
              if (flash && isR) { g.strokeStyle = '#2f6b3a'; g.lineWidth = 4; g.strokeRect(-115, -60, 230, 110); }
              if ((picked && !isR) || ruled) { g.strokeStyle = ui.RED; g.lineWidth = 3; g.beginPath(); g.moveTo(-95, -5); g.lineTo(95, -5); g.stroke(); }
              const fs = w.length > 18 ? 19 : 26; g.font = ui.font(fs); let ly = -2; const ls = ui.wrap(g, w, 200); ly -= (ls.length - 1) * 12; for (const l of ls) { ui.text(g, l, 0, ly + (sel && !flash ? -10 : 0), { size: fs, align: 'center', color: ruled ? '#9a8f7a' : '#2c2118' }); ly += 26; }
              g.restore();
            });
          }
          function sentence(g, ui, parts, y, col) {
            g.font = ui.font(32); const w0 = g.measureText(parts[0]).width, w1 = g.measureText(parts[1]).width, w2 = g.measureText(parts[2]).width, tot = w0 + w1 + w2;
            if (tot <= 860) { let x = 640 - tot / 2; ui.text(g, parts[0], x, y, { size: 32 }); x += w0; ui.text(g, parts[1], x, y, { size: 32, color: col }); g.fillStyle = col; g.fillRect(x, y + 6, w1, 2); x += w1; ui.text(g, parts[2], x, y, { size: 32 }); return; }
            const L = ui.wrap(g, parts[0] + '\u2009' + parts[1] + '\u2009' + parts[2], 860); L.forEach((l, j) => ui.text(g, l, 640, y + j * 44, { size: 32, align: 'center', color: l.includes(parts[1]) ? col : '#1f1a14' }));
          }
        }
      };
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
