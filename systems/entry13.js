// ---------- fun-entry (24 Dec): the ways into Siberia on Friday night, and a small reply choice ----------
// Two ways in from Kessler Street (routes/altair-to-siberia/walkin.js): the front door, where the doorman says "Full." and Eli picks his reply
// (siberia/entry.js), or Siberia's bike door down the street, past the bouncer on his smoke break, down the ramp and in through the strip curtain
// by the bikes. Every way ends in the same place in the story: inside, "Find Aria and Gemma, by the bikes". What changes is a line or two.
//   window.Entry13.ask({ who, options: [{ id, text }], def })  → Promise<id>   a reply choice in the dialogue box's style (1 2 3, W/S + E, pad, click)
//   Entry13.way(S) / Entry13.setWay(S, way)                                   the flag 'entry.siberia': 'front' | 'side'
//   Entry13.reply(S)                                                          'aria' | 'gemma' | 'jacket' (choice.siberia-door, or entry.reply without fun-choices)
// The lines are added to Sign13Data.dialogue here (new ids only; the user's own 'siberia-door' is left as it is and replayed word for word).
// With fun-choices' systems/choices.js loaded (siberia/), the door's reply is one of its moments, in its box; Entry13.ask is the stand-in without it.
(function (root) {
  'use strict';
  const D = root.Sign13Data = root.Sign13Data || {};
  D.dialogue = D.dialogue || {};
  D.speakers = D.speakers || {};
  const add = (id, lines) => { if (!D.dialogue[id]) D.dialogue[id] = lines; };
  // the front door, the other name: Aria said in the car that Gemma has the bikes and has his number
  add('siberia-door-gemma', [
    { who: 'ELI', text: "Gemma's expecting me." },
    { who: 'DOORMAN', text: 'What does she ride?' },
    { who: 'ELI', text: 'Something loud.' },
    { cue: 'doorman-thinks', note: 'He thinks about it. It is true of every bike inside.', pause: 900 },
    { who: 'DOORMAN', text: 'Go on.' }
  ]);
  // by the bikes, before Aria introduces him: the doorman has said something on his radio
  add('siberia-gemma-expecting', [
    { who: 'GEMMA', text: "The door says I'm expecting you." },
    { who: 'ELI', text: 'Are you?' },
    { who: 'GEMMA', text: 'I am now.' }
  ]);
  // the bike door: the bouncer on his smoke break sees him (first time, second time, after that)
  add('siberia-bikedoor-1', [
    { who: 'BOUNCER', text: 'Bikes only.' },
    { who: 'ELI', text: "I'm looking for the bikes." },
    { who: 'BOUNCER', text: 'Front door.' }
  ]);
  add('siberia-bikedoor-2', [
    { who: 'BOUNCER', text: "You're still not a bike." },
    { who: 'ELI', text: 'No.' },
    { who: 'BOUNCER', text: 'Front door.' }
  ]);
  add('siberia-bikedoor-3', [
    { who: 'BOUNCER', text: 'Front door. Where the line is.' }
  ]);
  // through the strip curtain into the bike bay: Marcus, by his red bike
  add('siberia-sidedoor', [
    { who: 'MARCUS', text: "That door's for bikes." },
    { who: 'ELI', text: 'The front one was full.' },
    { who: 'MARCUS', text: 'Fair.' }
  ]);
  // inside, E on the doorman after coming in by the bike door
  add('siberia-door-side', [
    { who: 'DOORMAN', text: "I didn't let you in." },
    { who: 'ELI', text: "I'm with Aria." },
    { who: 'DOORMAN', text: "Everybody's with Aria." }
  ]);
  for (const [who, color] of [['BOUNCER', '#8f8a7e'], ['DOORMAN', '#8b97a8'], ['MARCUS', '#b5524a']]) D.speakers[who] = D.speakers[who] || { color };

  // ---------------------------------------------------------------- the reply at the door, in fun-choices' box (systems/choices.js) when it is loaded
  // After "Full." Eli picks: "I'm with Aria." is the script as written (the user's own lines, word for word); "Gemma's expecting me." puts
  // 'siberia-door-gemma' in place of the rest; while he has the Altair doorman's jacket (fun-favours) he can give it instead, and then
  // siberia/entry.js plays fun-favours' 'siberia-door-jacket'. The pick is the flag choice.siberia-door. Not asked again in the same run.
  const REST = [{ who: 'ELI', text: "I'm with Aria." }, { who: 'DOORMAN', text: "Everybody's with Aria." }, { cue: 'doorman-looks-at-car' }, { who: 'DOORMAN', text: 'Go on.' }];
  const jacket = () => { const F = root.Sign13Favours; try { return F && F.doorOption ? F.doorOption() : null; } catch (e) { return null; } };
  const C = root.Sign13Choices;
  if (C && C.moment) {
    C.moment({
      id: 'siberia-door', in: 'siberia-door', after: { who: 'DOORMAN', text: 'Full.' }, replace: REST,
      get options() {
        const o = [
          { key: 'aria', tone: 'Her name', label: "I'm with Aria.", main: true },
          { key: 'gemma', tone: 'Another name', say: D.dialogue['siberia-door-gemma'][0].text, then: D.dialogue['siberia-door-gemma'].slice(1), set: { gemma: 1 } }
        ];
        const j = jacket(); if (j) o.push({ key: 'jacket', tone: 'The favour', label: j.text });
        return o;
      }
    });
    // inside, after the bike door, the doorman has a word; with the jacket Eli can give it to him then
    C.moment({
      id: 'siberia-door-side', in: 'siberia-door-side', after: { who: 'DOORMAN', text: "I didn't let you in." },
      replace: [{ who: 'ELI', text: "I'm with Aria." }, { who: 'DOORMAN', text: "Everybody's with Aria." }], when: () => !!jacket(),
      get options() { const j = jacket(); return [{ key: 'aria', tone: 'Her name', label: "I'm with Aria.", main: true }].concat(j ? [{ key: 'jacket', tone: 'The favour', label: j.text }] : []); }
    });
  }

  // ---------------------------------------------------------------- the reply choice
  const CSS = '.e13-ch{position:absolute;left:50%;bottom:4.2U;width:68U;margin-left:-34U;opacity:0;transform:translateY(1.2U);transition:opacity .16s ease,transform .16s ease;pointer-events:auto;filter:drop-shadow(0 .8U 1.6U rgba(0,0,0,.75));font-family:inherit;z-index:5}' +
    '.e13-ch.on{opacity:1;transform:none}' +
    '.e13-ch-edge,.e13-ch-panel{position:absolute;inset:0;clip-path:polygon(1.6U 0,100% 0,100% calc(100% - 1.6U),calc(100% - 1.6U) 100%,0 100%,0 1.6U)}' +
    '.e13-ch-edge{background:linear-gradient(135deg,#f3d98a,#c9a24a 18%,#7a5f24 50%,#c9a24a 82%,#f3d98a)}' +
    '.e13-ch-panel{inset:.16U;background:linear-gradient(180deg,rgba(22,34,78,.94) 0%,rgba(9,14,36,.95) 45%,rgba(4,6,16,.97) 100%)}' +
    '.e13-ch-name{position:absolute;left:3.2U;top:-1.5U;height:3U;padding:0 2.4U 0 2U;display:flex;align-items:center;transform:skewX(-14deg);background:#c9a24a;box-shadow:0 0 0 .14U #05070f,0 0 0 .26U #c9a24a}' +
    '.e13-ch-name span{transform:skewX(14deg);font-size:1.5U;letter-spacing:.3em;text-transform:uppercase;color:#fff;font-weight:bold}' +
    '.e13-ch ol{position:relative;list-style:none;margin:0;padding:2.6U 4.2U 1.2U 4.2U}' +
    '.e13-ch li{display:flex;align-items:baseline;gap:1.4U;padding:.45U 1.2U;margin:0 0 .3U;font-size:2.15U;line-height:1.3;color:rgba(244,236,216,.62);cursor:pointer;border-left:.28U solid transparent}' +
    '.e13-ch li b{font-size:1.4U;color:#c9a24a;min-width:1.6U;font-weight:bold}' +
    '.e13-ch li.sel{color:#f4ecd8;background:linear-gradient(90deg,rgba(201,162,74,.22),rgba(201,162,74,0));border-left-color:#c9a24a}' +
    '.e13-ch-foot{position:relative;padding:0 4.2U 1.3U;font-size:1.3U;letter-spacing:.12em;color:rgba(201,162,74,.75);text-transform:uppercase}';
  let styled = false;
  function style(doc) { if (styled) return; styled = true; const s = doc.createElement('style'); s.textContent = CSS.replace(/(\d*\.?\d+)U/g, 'calc($1 * var(--s13u, 1vw))'); doc.head.appendChild(s); }
  function ask(o) {
    o = o || {};
    const C = root.Choices13 || root.Choices;
    if (C && typeof C.ask === 'function') { try { return Promise.resolve(C.ask(o)).then(r => (r && r.id) || r || o.def || (o.options[0] && o.options[0].id)); } catch (e) { /* fall through to ours */ } }
    const doc = root.document, S = root.Sign13, opts = o.options || [];
    if (!doc || !opts.length) return Promise.resolve(o.def || (opts[0] && opts[0].id));
    style(doc);
    const host = doc.querySelector('.s13') || doc.body;
    const el = doc.createElement('div'); el.className = 'e13-ch';
    const pad = S && S.input && S.input.device === 'pad';
    el.innerHTML = '<div class="e13-ch-edge"></div><div class="e13-ch-panel"></div><div class="e13-ch-name"><span>' + (o.who || 'ELI') + '</span></div><ol>' +
      opts.map((c, i) => '<li data-i="' + i + '"><b>' + (i + 1) + '</b><span></span></li>').join('') + '</ol><div class="e13-ch-foot">' + (pad ? 'D-pad choose \u00b7 A say it' : (opts.length > 1 ? '1\u2013' + opts.length + ' or W S \u00b7 E say it' : 'E say it')) + '</div>';
    opts.forEach((c, i) => { el.querySelectorAll('li span')[i].textContent = c.text; });
    host.appendChild(el);
    let sel = 0, done = false;
    const viaS = !!(S && S.input && S.input.on);
    const items = el.querySelectorAll('li');
    const show = () => items.forEach((li, i) => li.classList.toggle('sel', i === sel));
    show(); root.requestAnimationFrame(() => el.classList.add('on'));
    return new Promise(res => {
      const fin = i => {
        if (done) return; done = true;
        root.removeEventListener('keydown', onKey, true); off.forEach(f => f());
        items.forEach((li, j) => li.classList.toggle('sel', j === i));
        el.classList.remove('on'); root.setTimeout(() => el.remove(), 220);
        res(opts[i] ? opts[i].id : o.def);
      };
      const move = d => { sel = (sel + d + opts.length) % opts.length; show(); };
      function onKey(e) {
        if (e.repeat) return;
        const n = /^(Digit|Numpad)([1-9])$/.exec(e.code);
        if (n && +n[2] <= opts.length) { e.preventDefault(); e.stopImmediatePropagation(); fin(+n[2] - 1); return; }
        if (viaS) return;   // with Sign13 the arrows, W S and E come through its input (below), once
        if (e.code === 'ArrowUp' || e.code === 'KeyW') { e.preventDefault(); e.stopImmediatePropagation(); move(-1); return; }
        if (e.code === 'ArrowDown' || e.code === 'KeyS') { e.preventDefault(); e.stopImmediatePropagation(); move(1); return; }
        if (e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space' || e.code === 'NumpadEnter') { e.preventDefault(); e.stopImmediatePropagation(); fin(sel); }
      }
      // the number keys (Sign13's own window listener runs first and lets them by)
      root.addEventListener('keydown', onKey, true);
      // the pad, and a skip of the cutscene round it, go through Sign13
      const off = [];
      if (viaS) {
        const hook = (a, f) => S.input.on(a, () => { if (!done) f(); });   // Sign13 keeps its listeners; these do nothing once the choice is made
        hook('up', () => move(-1)); hook('down', () => move(1)); hook('advance', () => fin(sel));
      }
      if (S && S.on) S.on('cutscene:skip', () => fin(Math.max(0, opts.findIndex(c => c.id === o.def))));
      items.forEach((li, i) => li.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); fin(i); }));
    });
  }
  const Entry13 = root.Entry13 = {
    ask,
    way(S) { S = S || root.Sign13; return (S && S.flag && S.flag('entry.siberia')) || ''; },
    setWay(S, w) { S = S || root.Sign13; if (S && S.flag) S.flag('entry.siberia', w); },
    reply(S) { S = S || root.Sign13; return (S && S.flag && (S.flag('choice.siberia-door') || S.flag('entry.reply'))) || ''; },
    jacket
  };
})(typeof window !== 'undefined' ? window : globalThis);
