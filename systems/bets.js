/* The 13th Sign · optional bets on the line before Friday's races (fun-bets, 24 Dec 2026).
 *
 * At the end of the fly-by, with the cars on the grid and before the countdown, the rival offers a small bet. The player takes it or
 * passes (one key). The countdown waits for the answer. At the line the result is settled: a few spoken lines after the finish talk
 * (Aries, Gemini, through Sign13Data.road[id].after, which ../routes/road-story.js plays), or a text from the rival (Keep Up, Going Home),
 * and a running money count, "BETS TONIGHT", shown on the prompt and on the slip after the race. Nothing about the race or the story
 * changes: won or lost, the night goes on exactly as before.
 *
 * Saved in Sign13 flags:   bet.<step>       'take' | 'pass'     (asked once per run; a reload of the page does not ask again)
 *                          bet.<step>.won   1 | 0               (taken bets only; the last finish on the page counts)
 *                          bet.<step>.net   dollars won or lost on that bet
 *                          bets.net         the night's total
 * window.Sign13Bets: { data, net(), status(id), result(id), prompt(bet) }  (prompt can be swapped for a shared choice box)
 *
 * Loaded last in the race page's files.txt (after ../routes/road-story.js). It touches the race kit only by wrapping four of its global
 * functions when the page is a step of the run that has a bet: advance (to hold the clock on the grid while the bet is offered), command
 * (the kit hears no keys meanwhile), raceStep (the settle, inside road-story's own wrapper so its finish talk hears the lines) and nothing
 * else. Opened alone, with ?test, or in node (routes/road-story.test.cjs), it does nothing.
 */
(function (root) {
  'use strict';

  // ------------------------------------------------------------------ the bets
  // who: the speaker label (caption colour); vs: the opponent the bet is against (its name in ROUTE.opponents), or none for a time
  // trial; terms: what is at stake, as the prompt shows it; take/pass: Eli's reply and the answer; won/lost: what changes.
  // say: spoken after the race's own finish talk, before its `after` lines. texts: from a contact, on the slip and in the phone.
  const BETS = {
    'keep-up': {
      step: 'keep-up', rel: 'vera',
      who: 'VERA', vs: 'Vera', from: 'vera',
      offer: 'Lose me and you fill my tank.',
      terms: [['Lose', 'you fill Vera\u2019s tank \u00b7 about $14'], ['Win', 'you don\u2019t']],
      take: [['ELI', 'Deal.'], ['VERA', 'It\u2019s a small tank.']],
      pass: [['ELI', 'I don\u2019t know where we\u2019re going.'], ['VERA', 'Then keep up.']],
      won: { net: 0, note: 'You kept up. Vera fills her own tank.', texts: [['vera', 'lucky']] },
      lost: { net: -14, note: 'You owe Vera a tank of premium.', texts: [['vera', 'premium']] }
    },
    'aries': {
      step: 'aries', rel: 'aria',
      who: 'ARIA', vs: 'Aria', from: 'aria',
      offer: 'Fifty says you lift.',
      terms: [['Win', 'Aria pays you $50'], ['Lose', 'you pay her $50']],
      take: [['ELI', 'Fifty.'], ['ARIA', '\u2018Fifty.\u2019 Okay.']],
      pass: [['ELI', 'Keep your fifty.'], ['ARIA', 'I will.']],
      won: { net: 50, note: 'Aria pays up. In cash.', say: [['ARIA', 'Your fifty.'], ['ELI', 'Thanks.'], ['ARIA', 'That\u2019s five waters.']] },
      lost: { net: -50, note: 'You owe Aria fifty.', say: [['ARIA', 'Fifty.'], ['ELI', 'Do you take checks?'], ['ARIA', '\u2018Checks.\u2019']] }
    },
    'gemini': {
      step: 'gemini', rel: 'gemma',
      who: 'GEMMA', vs: 'Gemma', from: 'gemma',
      offer: 'Loser tells Marcus we borrowed his bike.',
      terms: [['Beat Gemma', 'she tells Marcus'], ['Lose to her', 'you tell him']],
      take: [['ELI', 'Deal.'], ['GEMMA', 'He cries.']],
      pass: [['ELI', 'You lent it. You tell him.'], ['GEMMA', 'Fair.']],
      won: { net: 0, note: 'Gemma has to tell Marcus.', say: [['GEMMA', 'Fine. I\u2019ll tell Marcus.'], ['THEO', 'Can I watch?']] },
      lost: { net: 0, note: 'You have to tell Marcus.', say: [['GEMMA', 'Marcus is at the bar.'], ['ELI', 'I\u2019ll tell him I\u2019m sorry.'], ['GEMMA', 'You\u2019re good at sorry.']] }
    },
    'race-home': {
      step: 'race-home', rel: 'theo',
      who: 'THEO', vs: null, from: 'theo',
      offer: 'Twenty says you don\u2019t beat the room check.',
      terms: [['In time', 'Theo pays you $20'], ['Late', 'you pay him $20']],
      take: [['ELI', 'You\u2019re on.'], ['THEO', 'You should take my shortcut.']],
      pass: [['ELI', 'I\u2019m not betting against Caldwell.'], ['THEO', 'Smart. She\u2019s undefeated.']],
      won: { net: 20, note: 'Theo owes you twenty.', texts: [['theo', 'twenty is yours'], ['theo', 'bit wet']] },
      lost: { net: -20, note: 'You owe Theo twenty.', texts: [['theo', 'you owe me twenty'], ['theo', 'breakfast is fine']] }
    }
  };

  const TINT = { ELI: '#ffb3a3', VERA: '#e58aa2', ARIA: '#ff9d8c', GEMMA: '#8fdcec', THEO: '#f0b483' };
  const PLATE = { ELI: '#c9a24a', VERA: '#b8405e', ARIA: '#c8382e', GEMMA: '#3aa3c2', THEO: '#d07a3a' };
  const S13 = () => root.Sign13;
  const money = n => (n < 0 ? '\u2212$' : n > 0 ? '+$' : '$') + Math.abs(n);
  const long = t => Math.max(1.5, .75 + t.length * .052) * 1000;          // as long as ../routes/road-story.js holds a caption

  const API = root.Sign13Bets = {
    data: BETS,
    net() { const S = S13(); return (S && +S.flag('bets.net')) || 0; },
    status(id) { const S = S13(); return S ? S.flag('bet.' + id) || null : null; },
    result(id) { const S = S13(); if (!S || S.flag('bet.' + id) !== 'take') return null; const w = S.flag('bet.' + id + '.won'); return w === undefined || w === null ? null : !!w; },
    prompt: null      // (bet) => Promise<'take'|'pass'>; set below to the built-in box
  };

  // ------------------------------------------------------------------ the box (DOM, in the 16:9 stage, sized like Sign13's own UI)
  let ui = null;
  function mount() {
    if (ui) return ui;
    const doc = root.document;
    const host = doc.getElementById('stage') || doc.querySelector('body > main') || doc.body;
    const css = doc.createElement('style');
    css.textContent = `
.s13b{position:absolute;inset:0;pointer-events:none;z-index:41;font-family:Georgia,"Times New Roman",serif;color:#eadfc4;--u:12.8px;-webkit-user-select:none;user-select:none}
.s13b *{box-sizing:border-box}
.s13b.hold{pointer-events:auto}
.s13b-box{position:absolute;left:50%;bottom:calc(var(--u)*4.2);width:calc(var(--u)*60);transform:translateX(-50%) translateY(calc(var(--u)*1));opacity:0;transition:opacity .25s ease,transform .25s ease;
 background:repeating-linear-gradient(180deg,rgba(255,255,255,.028) 0,rgba(255,255,255,.028) 1px,transparent 1px,transparent 3px),linear-gradient(180deg,#16224e 0%,#090e24 45%,#040610 100%);
 box-shadow:0 0 0 calc(var(--u)*.14) #05070f,0 0 0 calc(var(--u)*.26) rgba(201,162,74,.7),calc(var(--u)*.5) calc(var(--u)*.5) 0 rgba(0,0,0,.5);padding:calc(var(--u)*2.3) calc(var(--u)*3) calc(var(--u)*1.5)}
.s13b-box.on{opacity:1;transform:translateX(-50%)}
.s13b-name{position:absolute;left:calc(var(--u)*3);top:calc(var(--u)*-1.5);height:calc(var(--u)*3);padding:0 calc(var(--u)*2.2) 0 calc(var(--u)*1.8);display:flex;align-items:center;transform:skewX(-14deg);background:linear-gradient(180deg,rgba(255,255,255,.35),rgba(255,255,255,0) 45%,rgba(0,0,0,.28)),var(--c);box-shadow:0 0 0 calc(var(--u)*.14) #05070f,0 0 0 calc(var(--u)*.26) #c9a24a}
.s13b-name span{transform:skewX(14deg);font:bold calc(var(--u)*1.4) Georgia,serif;letter-spacing:.3em;color:#fff;text-shadow:0 1px 0 rgba(0,0,0,.6)}
.s13b-bet{position:absolute;right:calc(var(--u)*2.4);top:calc(var(--u)*-1.05);font:bold calc(var(--u)*.9) Arial,sans-serif;letter-spacing:.32em;color:#f3d98a;background:#05070f;padding:calc(var(--u)*.35) calc(var(--u)*.9);box-shadow:0 0 0 1px rgba(201,162,74,.75)}
.s13b-line{font-size:calc(var(--u)*2.15);line-height:1.3;color:#f4ecd8;text-shadow:.1em .12em 0 #000;margin:0 0 calc(var(--u)*1.1)}
.s13b-terms{display:flex;gap:calc(var(--u)*2.2);font:calc(var(--u)*1.02) Arial,sans-serif;letter-spacing:.06em;color:#cfc6ad;margin-bottom:calc(var(--u)*1.3);padding-top:calc(var(--u)*.8);border-top:1px solid rgba(201,162,74,.28)}
.s13b-terms b{color:#f3d98a;font-weight:bold;letter-spacing:.24em;text-transform:uppercase;margin-right:calc(var(--u)*.7);font-size:calc(var(--u)*.86)}
.s13b-opts{display:flex;gap:calc(var(--u)*1.4)}
.s13b-opt{flex:1;cursor:pointer;padding:calc(var(--u)*.9) calc(var(--u)*1.3);border:1px solid rgba(201,162,74,.35);background:rgba(0,0,0,.25);transition:background .12s,border-color .12s}
.s13b-opt small{display:block;font:bold calc(var(--u)*.82) Arial,sans-serif;letter-spacing:.3em;text-transform:uppercase;color:#a99f86;margin-bottom:calc(var(--u)*.35)}
.s13b-opt span{font-size:calc(var(--u)*1.6);color:#efe6cf}
.s13b-opt.sel{border-color:#f3d98a;background:linear-gradient(90deg,rgba(201,162,74,.28),rgba(201,162,74,.08))}
.s13b-opt.sel small{color:#f3d98a}
.s13b-foot{display:flex;justify-content:space-between;margin-top:calc(var(--u)*1.1);font:calc(var(--u)*.84) Arial,sans-serif;letter-spacing:.22em;text-transform:uppercase;color:#a99f86}
.s13b-foot i{font-style:normal;color:#f3d98a}
.s13b-say{position:absolute;left:50%;bottom:calc(var(--u)*10.6);transform:translateX(-50%);text-align:center;opacity:0;transition:opacity .16s ease;background:#060a12b0;padding:calc(var(--u)*.7) calc(var(--u)*2.2) calc(var(--u)*.9);white-space:nowrap}
.s13b-say.on{opacity:1}
.s13b-say small{display:block;font:bold calc(var(--u)*.95) Arial,sans-serif;letter-spacing:.2em}
.s13b-say span{font:500 calc(var(--u)*1.8) Arial,sans-serif;color:#fffaf0}
.s13b-stakes{position:absolute;left:50%;transform:translateX(-50%);display:flex;gap:calc(var(--u)*1.8);align-items:center;white-space:nowrap;background:#05070fe0;box-shadow:0 0 0 1px rgba(201,162,74,.7);padding:calc(var(--u)*.55) calc(var(--u)*1.4);font:calc(var(--u)*1.02) Arial,sans-serif;color:#e6dcc2;opacity:0;transition:opacity .2s ease}
.s13b-stakes.on{opacity:1}
.s13b-stakes b{font-size:calc(var(--u)*.86);letter-spacing:.3em;text-transform:uppercase;color:#05070f;background:#f3d98a;padding:calc(var(--u)*.2) calc(var(--u)*.6)}
.s13b-stakes i{font-style:normal;font-weight:bold;font-size:calc(var(--u)*.84);letter-spacing:.24em;text-transform:uppercase;color:#f3d98a;margin-right:calc(var(--u)*.6)}
.s13b-stakes .n{padding-left:calc(var(--u)*1.6);border-left:1px solid rgba(201,162,74,.4)}
.s13b-chip{position:absolute;left:calc(var(--u)*2.6);top:calc(var(--u)*9.2);font:bold calc(var(--u)*.9) Arial,sans-serif;letter-spacing:.24em;text-transform:uppercase;color:#f3d98a;background:#05070fc8;padding:calc(var(--u)*.5) calc(var(--u)*1);box-shadow:0 0 0 1px rgba(201,162,74,.6);opacity:0;transition:opacity .4s ease}
.s13b-chip.on{opacity:1}
.s13b-slip{position:absolute;right:calc(var(--u)*2.7);top:calc(var(--u)*10.4);width:calc(var(--u)*30);opacity:0;transform:translateX(calc(var(--u)*1.4));transition:opacity .3s ease,transform .3s ease;font-family:Arial,sans-serif}
.s13b-slip.on{opacity:1;transform:none}
.s13b-slip header{display:flex;justify-content:space-between;align-items:center;background:#0d2c46ee;border-bottom:2px solid #8fd0ff;padding:calc(var(--u)*.6) calc(var(--u)*1.25);font:bold calc(var(--u)*1.05) Arial,sans-serif;letter-spacing:.14em;color:#e7f4ff}
.s13b-slip header b{color:#f3d98a;letter-spacing:.24em}
.s13b-slip header b.lost{color:#ff9d8c}
.s13b-slip p{margin:calc(var(--u)*.35) 0 0;background:#e0f1eae8;color:#10243c;font:bold calc(var(--u)*1.2) Arial,sans-serif;padding:calc(var(--u)*.75) calc(var(--u)*1.25)}
.s13b-slip p em{font-style:normal;color:#5a6b80;margin-right:calc(var(--u)*.8);letter-spacing:.08em}
.s13b-slip footer{margin-top:calc(var(--u)*.35);display:flex;justify-content:space-between;background:#05070fd8;padding:calc(var(--u)*.55) calc(var(--u)*1.25);font:bold calc(var(--u)*.9) Arial,sans-serif;letter-spacing:.24em;text-transform:uppercase;color:#cfc6ad}
.s13b-slip footer b{color:#f3d98a}`;
    doc.head.appendChild(css);
    const el = doc.createElement('div'); el.className = 's13b';
    el.innerHTML = '<div class="s13b-box"><div class="s13b-name"><span></span></div><div class="s13b-bet">A BET</div><p class="s13b-line"></p><div class="s13b-terms"></div>' +
      '<div class="s13b-opts"><div class="s13b-opt" data-k="take"><small>Take the bet</small><span></span></div><div class="s13b-opt" data-k="pass"><small>Pass</small><span></span></div></div>' +
      '<div class="s13b-foot"><span><i>\u25c0 \u25b6</i> Choose \u00a0\u00a0 <i>E</i> Answer \u00a0\u00a0 <i>Esc</i> Pass</span><span>Bets tonight \u00a0<i class="net"></i></span></div></div>' +
      '<div class="s13b-say"><small></small><span></span></div><div class="s13b-stakes"></div><div class="s13b-chip"></div><div class="s13b-slip"></div>';
    host.appendChild(el);
    const size = () => { const w = host === doc.body ? Math.min(root.innerWidth, root.innerHeight * 16 / 9) : host.clientWidth; el.style.setProperty('--u', (w / 100) + 'px'); };
    size(); root.addEventListener('resize', size); if (root.ResizeObserver && host !== doc.body) new root.ResizeObserver(size).observe(host);
    const q = s => el.querySelector(s);
    ui = { el, box: q('.s13b-box'), name: q('.s13b-name'), nameText: q('.s13b-name span'), line: q('.s13b-line'), terms: q('.s13b-terms'), opts: [...el.querySelectorAll('.s13b-opt')],
      net: q('.s13b-foot .net'), say: q('.s13b-say'), sayWho: q('.s13b-say small'), sayText: q('.s13b-say span'), chip: q('.s13b-chip'), slip: q('.s13b-slip'), stakes: q('.s13b-stakes') };
    return ui;
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // The built-in two-way choice: resolves 'take' or 'pass'. Keys: arrows / A D / W S choose, E Enter Space answer, 1 takes, 2 or Esc passes;
  // a click on either; a pad's d-pad or stick, A answers, B passes. Key repeats are ignored (a key held through the fly-by answers nothing).
  function builtInPrompt(bet) {
    const u = mount();
    u.name.style.setProperty('--c', PLATE[bet.who] || '#556'); u.nameText.textContent = bet.who;
    u.line.textContent = '\u201c' + bet.offer + '\u201d';
    u.terms.innerHTML = bet.terms.map(([k, v]) => '<span><b>' + esc(k) + '</b>' + esc(v) + '</span>').join('');
    u.opts[0].querySelector('span').textContent = bet.take[0][1]; u.opts[1].querySelector('span').textContent = bet.pass[0][1];
    u.net.textContent = money(API.net());
    let sel = 0, done = null, padWas = {};
    const show = () => u.opts.forEach((o, i) => o.classList.toggle('sel', i === sel));
    show(); u.el.classList.add('hold'); requestAnimationFrame(() => u.box.classList.add('on'));
    return new Promise(resolve => {
      const finish = k => { if (done) return; done = k; root.removeEventListener('keydown', key, true); u.opts.forEach(o => o.onclick = null);
        u.box.classList.remove('on'); resolve(k); };
      const key = e => {
        if (e.code === 'KeyM' || e.code === 'Tab') return;
        e.preventDefault(); e.stopImmediatePropagation();
        if (e.repeat) return;
        const k = e.code;
        if (k === 'ArrowLeft' || k === 'KeyA' || k === 'ArrowUp' || k === 'KeyW') { sel = 0; show(); }
        else if (k === 'ArrowRight' || k === 'KeyD' || k === 'ArrowDown' || k === 'KeyS') { sel = 1; show(); }
        else if (k === 'Digit1' || k === 'Numpad1') finish('take');
        else if (k === 'Digit2' || k === 'Numpad2' || k === 'Escape' || k === 'KeyX' || k === 'Backspace') finish('pass');
        else if (k === 'Enter' || k === 'NumpadEnter' || k === 'Space' || k === 'KeyE') finish(sel ? 'pass' : 'take');
      };
      root.addEventListener('keydown', key, true);
      u.opts.forEach((o, i) => { o.onmouseenter = () => { sel = i; show(); }; o.onclick = e => { e.stopPropagation(); finish(i ? 'pass' : 'take'); }; });
      const pad = () => {
        if (done) return;
        const g = [...((root.navigator.getGamepads && root.navigator.getGamepads()) || [])].find(p => p && p.connected);
        if (g) {
          const b = i => !!(g.buttons[i] && g.buttons[i].pressed), x = g.axes[0] || 0, now = { l: b(14) || x < -.6, r: b(15) || x > .6, a: b(0), b: b(1) };
          if (now.l && !padWas.l) { sel = 0; show(); } if (now.r && !padWas.r) { sel = 1; show(); }
          if (now.a && !padWas.a && padWas.seen) finish(sel ? 'pass' : 'take'); if (now.b && !padWas.b && padWas.seen) finish('pass');
          padWas = Object.assign(now, { seen: true });
        }
        requestAnimationFrame(pad);
      };
      requestAnimationFrame(pad);
    });
  }
  API.prompt = builtInPrompt;

  // The shared choice box (fun-choices, systems/choices.js) when the page has it: the offer is a one-line Sign13 conversation
  // ('bet-<step>') with a choice moment after it, so the bet looks and answers like every other choice on Friday (arrows or W/S,
  // E answers, Esc only shakes the box: a skip never picks). Taking a bet also warms that person to Eli a little (rel.<who> +1).
  // The stakes stand in a strip just above the box while it is open. Without choices.js the built-in box above is used.
  const useChoices = () => !!(root.Sign13Choices && Sign13Choices._installed && Sign13Choices.moment && root.Sign13 && Sign13.dialogue && root.Sign13Data && Sign13Data.dialogue);
  function viaChoices(bet) {
    const C = root.Sign13Choices, did = 'bet-' + bet.step, line = { who: bet.who, text: bet.offer, auto: 450 };   // the box comes up by itself once the offer is said
    Sign13Data.dialogue[did] = [line];
    if (!C.moments.some(m => m.id === did)) C.moment({ id: did, in: did, after: line, options: [
      { key: 'take', tone: 'Take the bet', say: bet.take[0][1], then: [{ who: bet.take[1][0], text: bet.take[1][1], auto: 900 }], set: bet.rel ? { [bet.rel]: 1 } : undefined },
      { key: 'pass', tone: 'Pass', say: bet.pass[0][1], then: [{ who: bet.pass[1][0], text: bet.pass[1][1], auto: 900 }] }] });
    const u = mount(), strip = u.stakes;
    strip.innerHTML = '<b>A bet</b>' + bet.terms.map(([k, v]) => '<span><i>' + esc(k) + '</i>' + esc(v) + '</span>').join('') + '<span class="n"><i>Bets tonight</i>' + money(API.net()) + '</span>';
    let on = true;
    const place = () => { if (!on) return; const box = root.document.querySelector('.s13c.on'), host = u.el.getBoundingClientRect();
      if (box) { const b = box.getBoundingClientRect(); strip.style.bottom = (host.bottom - b.top + host.width * .044) + 'px'; strip.classList.add('on'); }
      requestAnimationFrame(place); };
    requestAnimationFrame(place);
    return Promise.resolve(Sign13.dialogue.play(did)).then(() => C.pick(did), () => C.pick(did)).finally(() => { on = false; strip.classList.remove('on'); });
  }

  // Two captions, one after the other (Eli's reply and the answer). E / Space / Enter moves on, Esc ends them.
  function captions(lines) {
    const u = mount();
    return new Promise(resolve => {
      let i = -1, timer = 0, over = false;
      const end = () => { if (over) return; over = true; clearTimeout(timer); root.removeEventListener('keydown', key, true); u.say.classList.remove('on'); u.el.classList.remove('hold'); resolve(); };
      const next = () => {
        clearTimeout(timer); i++;
        if (i >= lines.length) { end(); return; }
        const [who, text] = lines[i];
        u.sayWho.textContent = who; u.sayWho.style.color = TINT[who] || '#cfe6f5'; u.sayText.textContent = text; u.say.classList.add('on');
        timer = setTimeout(next, long(text));
      };
      const key = e => {
        if (e.code === 'KeyM' || e.code === 'Tab') return;
        e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return;
        if (e.code === 'Escape' || e.code === 'KeyX') end(); else if (['KeyE', 'Space', 'Enter', 'NumpadEnter'].includes(e.code)) next();
      };
      root.addEventListener('keydown', key, true);
      setTimeout(next, 120);
    });
  }

  // ------------------------------------------------------------------ the race page
  const kitHere = typeof advance === 'function' && typeof command === 'function' && typeof raceStep === 'function' &&
    typeof testing !== 'undefined' && !testing && !!root.document && typeof root.document.createElement === 'function';
  const S = S13();
  const step = kitHere && S && S.mission && S.mission.here && S.mission.step();
  const id = step && step.id, bet = id && BETS[id];
  if (!bet) return;

  const flag = (k, v) => v === undefined ? S.flag('bet.' + id + (k ? '.' + k : '')) : S.flag('bet.' + id + (k ? '.' + k : ''), v);
  let asked = !!flag(), hold = false, last = null;

  // the kit hears no keys or pad buttons while the bet is open (M still mutes)
  const command0 = command;
  command = function (k) { if (hold && k !== 'KeyM') return; return command0.apply(this, arguments); };

  // the clock stands still on the grid until the bet is answered; the music and the countdown wait with it
  const advance0 = advance;
  advance = function (dt) {
    if (hold) return;
    advance0(dt);
    try { if (!asked && phase === 'play' && !paused && clock >= RT.t0 && clock < 21 && !r.end && !(typeof WARP === 'object' && WARP.on)) offer(); } catch (e) { console.error(e); }
  };
  async function offer() {
    asked = true; hold = true;
    let quiet = false;
    try { if (typeof audio === 'object' && audio && audio.state === 'running') { audio.suspend().catch(() => {}); quiet = true; } } catch (e) {}
    let k = 'pass';
    const shared = API.prompt === builtInPrompt && useChoices();
    try { k = (await (shared ? viaChoices(bet) : API.prompt(bet))) === 'take' ? 'take' : 'pass'; } catch (e) { console.error(e); }
    flag('', k); S.save();
    if (!shared) try { await captions(k === 'take' ? bet.take : bet.pass); } catch (e) { console.error(e); }
    hold = false;
    // back to the countdown where it stood: the score is laid again from this clock (in case a click woke the sound meanwhile)
    try { if (typeof audio === 'object' && audio && !paused && (quiet || audio.state === 'running')) audio.resume().then(() => { if (phase === 'play' && !paused && clock < 21) score(); }).catch(() => {}); } catch (e) {}
    if (k === 'take') chip(bet.terms.map(t => t[0] + ' \u00b7 ' + t[1]).join('   /   '));
  }
  function chip(text) { const u = mount(); u.chip.textContent = 'Bet on \u00a0\u00b7\u00a0 ' + text; u.chip.classList.add('on'); setTimeout(() => u.chip.classList.remove('on'), 6500); }

  // at the line: settled inside road-story's wrapper (it wraps raceStep at ready, after this), so its finish talk hears the lines.
  // A restart (R) and a second finish settle again; the last finish counts, as it does for the race's own flags.
  const T = root.Sign13Data && Sign13Data.road && typeof ROUTE === 'object' && Sign13Data.road[ROUTE.id];
  const after0 = T ? (T.after || []).slice() : [];
  const step0 = raceStep;
  raceStep = function (q, h, a) {
    step0.apply(this, arguments);
    if (q && q.end && !q.betDone && flag() === 'take') { q.betDone = 1; if (ui) ui.chip.classList.remove('on'); try { settle(q); } catch (e) { console.error(e); } }
  };
  function settle(q) {
    let won = !!q.won;
    if (bet.vs && !won) { const o = (q.o || []).find(o => o.d && o.d.name === bet.vs); if (o) won = q.s > o.s; }
    const out = won ? bet.won : bet.lost, before = +flag('net') || 0;
    flag('won', won ? 1 : 0); flag('net', out.net);
    S.flag('bets.net', API.net() - before + out.net);
    if (root.Money13) root.Money13.sync();      // economy (24 Dec): the wallet (systems/money13.js) takes the change

    if (T) T.after = (out.say || []).map(([who, text]) => ({ who, text })).concat(after0);
    last = { won, out };
    setTimeout(() => slip(won, out), 1100);
  }
  // the slip after the race: the result, the texts, the night's money
  function slip(won, out) {
    const u = mount();
    const rows = (out.texts || []).map(([from, text]) => '<p><em>' + esc(S.phone.contact(from).name.toUpperCase()) + '</em>' + esc(text) + '</p>').join('');
    u.slip.innerHTML = '<header><span>BET \u00b7 ' + esc(bet.who) + '</span><b class="' + (won ? '' : 'lost') + '">' + (won ? 'WON' : 'LOST') + '</b></header>' +
      '<p><em>' + (out.net ? money(out.net) : '\u2014') + '</em>' + esc(out.note) + '</p>' + rows +
      '<footer><span>Bets tonight</span><b>' + money(API.net()) + '</b></footer>';
    u.slip.classList.add('on');
    const t0 = performance.now();
    const watch = () => { const skipping = typeof WARP === 'object' && WARP.on; u.slip.style.visibility = skipping ? 'hidden' : '';
      if (performance.now() - t0 > 8000) { u.slip.classList.remove('on'); return; } requestAnimationFrame(watch); };
    requestAnimationFrame(watch);
  }
  // when the step ends (won or lost, the night goes on): the texts go into the phone, once, from the last finish
  S.on('complete', s => {
    if (!s || s.id !== id || !last || !last.out.texts || flag('texted')) return;
    for (const [from, text] of last.out.texts) S.phone.receive(from, text, { silent: true, nosave: true });
    flag('texted', 1);
  });
})(typeof window !== 'undefined' ? window : globalThis);
