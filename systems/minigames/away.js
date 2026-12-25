/* The 13th Sign · errands away from school (activities-away, 24 Dec 2026; docs/design/WEEKEND-PLAY.md §4 #6-10, §1.6). window.Away13
 *
 * The five side jobs that sit inside approved on-foot steps away from Redwood: the valet run at Altair (Friday), the last record at
 * Siberia (Friday night), the lighthouse photo at the Solarium (Saturday, after Cancer), the last Cabernet at the vineyard (Saturday,
 * before Taurus) and Naomi's jobs in her garage (Sunday). None of them moves the clock or the step's end: each place is a Play13 *slack*
 * window (systems/play13.js), so the errand is asked, taken, done and paid through Errands13 (systems/minigames/errands.js) exactly as the
 * school's are (flags err.<id>, the phone's Errands page, Play13.finish → Money13 / Rep13), with mins 0.
 *
 * The page asks (auto: true): each page's glue (away-altair.js, away-siberia.js, away-cancer.js, away-taurus.js, away-garage.js) puts an
 * E prompt where the giver stands, plays the ask with the page's own talk so people turn and speak, and the reply is a yes/no choice
 * (systems/choices.js) after the ask's last line. Words: play-design's systems/dialogue-play.js (play-err-<id>-ask|give|pay|...).
 *
 *   Away13.ask(id, play)        → Promise<bool>: the ask (play(id) is the page's talk), then the choice; true if he took it
 *   Away13.can(id)              → he may be asked now (the step's slack window is open, not asked before)
 *   Away13.step(id) / .finish(id) one step on / all the way to paid (Play13.finish books the reward)
 *   Away13.state(id)            → undefined | 'taken' | 'declined' | 'done'
 *   Away13.ui                   a small DOM layer over any page: .hint(text), .timer(secs|null, label), .meter(o), .toast(text, sub), .clear()
 * Works with no page at all (node tests): Away13.ui is a no-op without document.
 */
(function (root) {
  'use strict';
  const A = root.Away13 = root.Away13 || {};
  if (A._installed) return; A._installed = true;
  const P = () => root.Play13, E = () => root.Errands13, S = () => root.Sign13;
  const D = root.Sign13Data = root.Sign13Data || {};
  for (const [who, color] of [['DJ', '#c79bff'], ['THE GUEST', '#d8c7a6'], ['NAOMI', '#e0a35c'], ['ODELL', '#9cb38a'], ['GRANT', '#b8a06a'], ['CORALIE', '#5fb7b0'], ['MR. BEAUMONT', '#a9a294']])
    (D.speakers = D.speakers || {})[who] = D.speakers[who] || { color };

  // ---------------------------------------------------------------- the places (slack windows: no clock, no last call)
  const WINS = [
    { id: 'fri-altair-street', mission: 'friday', step: 'altair-street' },
    { id: 'fri-altair', mission: 'friday', step: 'altair' },
    { id: 'fri-siberia', mission: 'friday', step: 'siberia' },
    { id: 'sat-solarium', mission: 'saturday', step: 'cancer-after' },
    { id: 'sat-vineyard', mission: 'saturday', step: 'vineyard' },
    { id: 'sun-garage', mission: 'sunday', step: 'garage' }
  ];
  // what the errands put in his pockets
  const ITEMS = {
    'sterling-03': { name: 'Sterling Cabernet, 2003', text: 'Not for drinking. For giving.', kind: 'gift' },
    'card-photo': { name: 'The card photo', text: 'The lighthouse, the house, mostly.', kind: 'photo' }
  };
  // ---------------------------------------------------------------- the five errands (spec §4)
  const DEFS = [
    { id: 'valet', windows: ['fri-altair-street', 'fri-altair'], title: 'The valet run', from: 'Marco, at Altair\u2019s door', where: 'Marlowe Street \u00b7 Altair\u2019s door',
      ask: 'play-err-valet-ask', todo: 'Her black town car, round the corner into the garage. Not a scratch, no wheelspin.', done: 'Twenty dollars. She thinks you work there.',
      steps: [{ kind: 'drive', short: 'her car, into the garage', where: 'Marlowe Street \u00b7 the garage at the corner', todo: 'Up to the corner, right, and down the ramp. Gently.' },
        { kind: 'give', short: 'back to the door', where: 'Altair\u2019s door', todo: 'Back to the door. She\u2019ll be out.' }],
      reward: { rep: 1, with: 'altair', why: 'The valet run' } },   // clean (no scratch, never over 20 mph), away-altair.js adds her $20 and +3
    { id: 'record', windows: ['fri-siberia'], title: 'The last record', from: 'The DJ', where: 'Siberia \u00b7 the platform',
      ask: 'play-err-record-ask', todo: 'His record bag is in the bike bay. Ninety seconds left on this side.', done: 'Water is on him, all night.',
      steps: [{ kind: 'get', short: 'the bike bay', where: 'Siberia \u00b7 the bike bay', todo: 'The black bag, in the bike bay.' },
        { kind: 'give', short: 'up to the platform', where: 'Siberia \u00b7 the platform', todo: 'Through the crowd, up to the platform.' }],
      reward: { rep: 2, with: 'riders', why: 'The last record' } },   // in time, away-siberia.js adds +3 and the water (siberia.water.free)
    { id: 'light', windows: ['sat-solarium'], title: 'The lighthouse', from: 'Coralie', where: 'The Solarium \u00b7 Coralie',
      ask: 'play-err-light-ask', todo: 'The card photo, from the top of the lighthouse, with the house in it.', done: 'Turkey and brie, crusts off.',
      steps: [{ kind: 'climb', short: 'the lighthouse, the top', where: 'The point \u00b7 the lighthouse', todo: 'Out to the point, up the keeper\u2019s stair.' },
        { kind: 'photo', short: 'the photo', where: 'The lighthouse gallery', todo: 'The house in the frame. Press E.' },
        { kind: 'give', short: 'back to Coralie', where: 'The Solarium \u00b7 Coralie', todo: 'Back to Coralie with the picture.' }],
      reward: { rep: 4, with: 'altair', give: { 'card-photo': 1 }, set: { 'photo.lighthouse': 1, 'coralie.fed': 1 }, why: 'Coralie\u2019s card photo' } },
    { id: 'grapes', windows: ['sat-vineyard'], title: 'The last Cabernet', from: 'Grant', where: 'Sterling Vineyard \u00b7 the row by the barn',
      ask: 'play-err-grapes-ask', todo: 'One crate before the race. The dark, dusty bunches, not the sour green ones.', done: 'A bottle of the \u201903. For giving.',
      steps: [{ kind: 'pick', short: 'one crate', where: 'The row by the barn', todo: 'The dark, dusty bunches. Leave the sour ones.' },
        { kind: 'give', short: 'the crate to Grant', where: 'The row by the barn \u00b7 Grant', todo: 'The crate to Grant.' }],
      reward: { rep: 4, with: 'altair', give: { 'sterling-03': 1 }, why: 'The last Cabernet' } },
    { id: 'naomi', windows: ['sun-garage'], title: 'Naomi\u2019s jobs', from: 'Naomi', where: 'Naomi\u2019s garage',
      ask: 'play-err-naomi-ask', todo: 'Three jobs: the CBR\u2019s front brake, the Porsche\u2019s rattle, the 10 mm socket.', done: 'Useful. Don\u2019t let it get round.',
      steps: [{ kind: 'brake', short: 'the CBR\u2019s brake', where: 'Naomi\u2019s garage \u00b7 the CBR', todo: 'Pump, hold, release, on her count.' },
        { kind: 'rattle', short: 'the rattle', where: 'Naomi\u2019s garage \u00b7 the Porsche', todo: 'Find the Porsche\u2019s rattle.' },
        { kind: 'socket', short: 'the 10 mm socket', where: 'Naomi\u2019s garage \u00b7 Odell', todo: 'Nobody can find the 10 mm socket.' }],
      reward: null }   // paid per job (away-garage.js): $25, or $40 as shop credit
  ];

  function install() {
    const PL = P(), EE = E(); if (!PL || !EE || A._defined) return !!A._defined;
    A._defined = true;
    for (const w of WINS) if (!PL.windows[w.id]) PL.window(Object.assign({ slack: true, warn: 0 }, w));
    PL.ITEMS = Object.assign(PL.ITEMS || {}, ITEMS);
    for (const d of DEFS) if (!EE.list.some(e => e.id === d.id)) EE.define(Object.assign({ auto: true, mins: 0 }, d));
    return true;
  }
  A.install = install;
  const st = id => { const e = E(); return e ? e.state(id) : undefined; };
  A.state = st;
  A.def = id => DEFS.find(d => d.id === id) || null;
  /** The slack window for the step on now, opened (pages without Play13's own tick call this). */
  A.tick = () => { install(); const PL = P(); if (PL) PL.tick(); };
  A.can = id => { A.tick(); const e = E(); return !!(e && e.canAsk(id)); };
  /** The ask, then yes or no. play(id) → Promise: the page's own talk. Resolves true if he took it. */
  A.ask = (id, play) => { A.tick(); const e = E(); if (!e || !e.canAsk(id)) return Promise.resolve(false); return e.ask(id, play).then(r => !!r && st(id) === 'taken'); };
  /** Take it without asking (tests, a page that has its own yes). */
  A.take = id => { A.tick(); const e = E(); return !!(e && e.take(id)); };
  A.step = id => { const e = E(); return e ? e.advance(id) : false; };
  A.k = id => { const s = S(); return (s && s.flag('err.' + id + '.k')) || 0; };
  A.finish = id => { const e = E(); let r = false; for (let i = 0; i < 9 && st(id) === 'taken'; i++) r = e.advance(id); return r; };
  /** Pay something by hand (Naomi's per job): goes through Play13.reward, so Money13 / Rep13 / flags as usual. */
  A.pay = (r) => { const PL = P(); return PL ? PL.reward(r) : null; };
  /** A line from dialogue-play.js by id (or null). */
  A.lines = id => (D.dialogue && D.dialogue[id]) || null;

  // ---------------------------------------------------------------- the DOM layer: a hint, a countdown, a meter, a toast
  const UI = A.ui = {};
  let box = null, els = {};
  function mount() {
    if (box || typeof document === 'undefined' || !document.body) return box;
    const st = document.createElement('style');
    st.textContent = '.a13{position:fixed;inset:0;pointer-events:none;z-index:60;font-family:Georgia,"Times New Roman",serif;color:#f4ecd8}'
      + '.a13 .h{position:absolute;left:50%;top:9%;transform:translateX(-50%);padding:7px 18px;background:#0a0d14c8;border-top:1px solid #c9a75a66;border-bottom:1px solid #c9a75a66;font-size:17px;letter-spacing:.02em;white-space:nowrap;opacity:0;transition:opacity .35s}'
      + '.a13 .t{position:absolute;right:3.2%;top:31%;text-align:right;opacity:0;transition:opacity .35s}.a13 .t b{display:block;font:700 34px Georgia,serif;color:#ffe2a0;text-shadow:0 2px 8px #000}.a13 .t i{font-style:normal;font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:#c9a75a}'
      + '.a13 .m{position:absolute;left:50%;bottom:17%;transform:translateX(-50%);width:440px;opacity:0;transition:opacity .3s;text-align:center}.a13 .m .bar{position:relative;height:16px;margin:8px 0 6px;background:#0a0d14d0;border:1px solid #c9a75a88}'
      + '.a13 .m .zone{position:absolute;top:0;bottom:0;background:#c9a75a55;border-left:1px solid #ffe2a0;border-right:1px solid #ffe2a0}.a13 .m .nib{position:absolute;top:-4px;bottom:-4px;width:4px;margin-left:-2px;background:#fff6e0;box-shadow:0 0 8px #ffe2a0}'
      + '.a13 .m .lab{font-size:15px;text-shadow:0 1px 4px #000}.a13 .m .sub{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#c9a75a}'
      + '.a13 .o{position:absolute;left:3%;top:15%;padding:8px 14px;background:#0a0d14d8;border-left:2px solid #c9a75a;font-size:15px;opacity:0;transform:translateY(-6px);transition:opacity .4s,transform .4s}.a13 .o small{display:block;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#c9a75a}'
      + '.a13 .v{position:absolute;inset:0;opacity:0;transition:opacity .25s;border:3px solid #fff8;box-shadow:inset 0 0 0 4000px #0000}.a13 .v .f{position:absolute;left:20%;right:20%;top:18%;bottom:18%;border:1px solid #ffffffb0}.a13 .v .r{position:absolute;left:21%;top:19%;font:700 12px Arial,sans-serif;color:#f44;letter-spacing:.1em}.a13 .v .q{position:absolute;left:50%;bottom:9%;transform:translateX(-50%);font-size:15px;text-shadow:0 1px 4px #000}';
    document.head.appendChild(st);
    box = document.createElement('div'); box.className = 'a13';
    box.innerHTML = '<div class="h"></div><div class="t"><b></b><i></i></div><div class="m"><div class="lab"></div><div class="bar"><div class="zone"></div><div class="nib"></div></div><div class="sub"></div></div><div class="o"></div><div class="v"><div class="f"></div><div class="r">\u25cf 640\u00d7480</div><div class="q"></div></div>';
    document.body.appendChild(box);
    for (const k of ['h', 't', 'm', 'o', 'v']) els[k] = box.querySelector('.' + k);
    return box;
  }
  UI.hint = (text) => { if (!mount()) return; els.h.textContent = text || ''; els.h.style.opacity = text ? 1 : 0; };
  UI.timer = (secs, label) => { if (!mount()) return; if (secs == null) { els.t.style.opacity = 0; return; } const s = Math.max(0, Math.ceil(secs)); els.t.querySelector('b').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); els.t.querySelector('i').textContent = label || ''; els.t.style.opacity = 1; };
  /** meter({ label, sub, at: 0..1 (the nib), zone: [a, b] }) or meter(null) to hide */
  UI.meter = (o) => { if (!mount()) return; if (!o) { els.m.style.opacity = 0; return; } els.m.querySelector('.lab').textContent = o.label || ''; els.m.querySelector('.sub').textContent = o.sub || '';
    const z = els.m.querySelector('.zone'); if (o.zone) { z.style.display = ''; z.style.left = (o.zone[0] * 100) + '%'; z.style.width = ((o.zone[1] - o.zone[0]) * 100) + '%'; } else z.style.display = 'none';
    els.m.querySelector('.nib').style.left = (Math.max(0, Math.min(1, o.at || 0)) * 100) + '%'; els.m.style.opacity = 1; };
  let toastT = 0;
  UI.toast = (text, sub) => { if (!mount()) return; els.o.innerHTML = (sub ? '<small></small>' : '') + '<span></span>'; if (sub) els.o.querySelector('small').textContent = sub; els.o.querySelector('span').textContent = text; els.o.style.opacity = 1; els.o.style.transform = 'none';
    clearTimeout(toastT); toastT = setTimeout(() => { els.o.style.opacity = 0; els.o.style.transform = 'translateY(-6px)'; }, 3600); };
  /** the phone camera's viewfinder over the picture (2006: 640×480, a red dot): viewfinder(text) / viewfinder(null) */
  UI.viewfinder = (text) => { if (!mount()) return; if (text == null) { els.v.style.opacity = 0; return; } els.v.querySelector('.q').textContent = text; els.v.style.opacity = 1; };
  UI.flash = () => { if (!mount()) return; els.v.style.transition = 'none'; els.v.style.boxShadow = 'inset 0 0 0 4000px #fff'; requestAnimationFrame(() => { els.v.style.transition = 'box-shadow .5s,opacity .25s'; els.v.style.boxShadow = 'inset 0 0 0 4000px #fff0'; }); };
  UI.clear = () => { UI.hint(''); UI.timer(null); UI.meter(null); UI.viewfinder(null); };
  /** what a job paid, at the top right (Money13's own slip when it is on the page) */
  A.paid = (text, sub) => { const M = root.Money13; if (M && M.toast) M.toast(text, sub); else UI.toast(text, sub); };

  if (!install() && root.setTimeout) root.setTimeout(install, 0);
})(typeof window !== 'undefined' ? window : globalThis);
