/* The 13th Sign · favours on Friday night (fun-favours, 24 Dec 2026).
 *
 * Small optional errands, Bully-style: somebody asks for something quick on a walk Eli is taking anyway, and it pays off later that night.
 * Nothing in the story depends on them and the timeline never moves. State is kept in Sign13 flags and saved with the run:
 *   fav.<id>  'taken' (asked, said yes) · 'declined' · 'fetched' (half way, the water) · 'done' (handed over) · 'paid' (the payoff was seen)
 *
 *   notebook  North Hall 10:40. Sebastian is lying on Toby's notebook (every one of Mrs. Caldwell's rounds since September); take it to Toby
 *             in the window seat by the stairs. 3:30 AM: at the room check Toby keeps Mrs. Caldwell at 204 longer (opening/return.js, cover()).
 *   note      North Hall 10:40. Julian gives Eli his number on a napkin for "Camille" at Altair; at Altair Vera's friends take it.
 *             1:00 AM at Siberia: Julian's texts.
 *   jacket    Marlowe Street 11:20. The doorman at Altair, Marco, gives Eli Yuri's jacket for the door at Siberia.
 *             1:00 AM: the door talk at Siberia changes and Yuri waves him in; his water is on Yuri.
 *   water     Siberia 1:00, after Gemma's talk. Marcus wants a water from the bar before Eli takes his bike.
 *             3:15 AM: Marcus lets the scratch go.
 *
 * The pages ask this file at their talk points (one guarded line each):
 *   Sign13Favours.lines(page, who, normal)  North Hall: the lines to play instead of `normal` (an ask added on, or a hand-over), with .done()
 *   Sign13Favours.near(page, p, actors, ctx) Altair One, Siberia: { label, who, actor, lines, done() } when a favour talk is in reach of p
 *   Sign13Favours.cover()                    the 3:30 room check: null or { room, hold, lines, tip } (and .pay() when it is used)
 * Payoff lines inside existing talks are put in at run time, found by their words (never by line number), only when the favour is done.
 * The phone: a "Favours" list (Sign13.phone.screens, systems/signs.js's hook, when the page has it; texts otherwise).
 */
(function (root) {
  'use strict';
  const S = () => root.Sign13;
  const D = root.Sign13Data = root.Sign13Data || {};
  D.speakers = D.speakers || {};
  for (const [who, color] of [['TOBY', '#7d93b8'], ['DOORMAN', '#8b97a8'], ['FRIEND', '#b9c2d6'], ['HER FRIEND', '#b9c2d6'], ['MARCUS', '#b5524a'], ['BARMAN', '#9aa7b5']])
    D.speakers[who] = D.speakers[who] || { color };

  // ---------------------------------------------------------------- the words (writing/VOICE.md: short, named, the place said)
  const W = {
    // North Hall, 10:40 · put on after Sebastian's first lines ("This is what covering looks like.")
    notebookAsk: [
      { who: 'SEBASTIAN', text: 'Also. I\'m lying on Toby\'s notebook.' },
      { who: 'ELI', text: 'So get up.' },
      { who: 'SEBASTIAN', text: 'Take it to him? Window seat, by the stairs.' },
      { who: 'SEBASTIAN', text: 'It\'s every one of Caldwell\'s rounds since September.' }
    ],
    notebookYes: [{ who: 'ELI', text: 'Fine.' }, { who: 'SEBASTIAN', text: 'You\'re a good roommate.' }, { who: 'ELI', text: 'I\'m Charlie\'s roommate.' }],
    notebookNo: [{ who: 'ELI', text: 'I\'m sneaking out, Seb.' }, { who: 'SEBASTIAN', text: 'Fair. I\'ll do it. Later.' }],
    notebookGive: [
      { who: 'ELI', text: 'Sebastian had your notebook.' },
      { who: 'TOBY', text: 'He sleeps on it. It\'s the right height.' },
      { who: 'TOBY', text: 'Toby Vance. 204. I owe you one.' },
      { who: 'TOBY', text: 'If she ever does a late round, I\'ll keep her at my door.' }
    ],
    // 3:30 AM, Caldwell's room check, after her "Put the notebook down, Mr. Vance."
    notebookPay: [
      { who: 'TOBY', text: 'Is it four minutes a room, Mrs. Caldwell? Or five?' },
      { who: 'MRS. CALDWELL', text: 'Go to sleep, Mr. Vance.' },
      { who: 'TOBY', text: 'I\'ll put five.' }
    ],
    // North Hall, 10:40 · put on after Julian's first lines
    noteAsk: [
      { who: 'JULIAN', text: 'If you end up at Altair, there\'s a girl called Camille.' },
      { who: 'ELI', text: 'A Camille.' },
      { who: 'JULIAN', text: 'Give her this. My number. New phone.' }
    ],
    noteYes: [{ who: 'ELI', text: 'It\'s a napkin.' }, { who: 'JULIAN', text: 'She\'ll know.' }],
    noteNo: [{ who: 'ELI', text: 'Give it to her yourself.' }, { who: 'JULIAN', text: 'I would. I\'m busy.' }],
    // Altair, Vera's friends at the bar
    noteGive: [
      { who: 'ELI', text: 'Is either of you Camille?' },
      { who: 'FRIEND', text: 'No.' },
      { who: 'ELI', text: 'Julian Reyes said to give her this.' },
      { who: 'HER FRIEND', text: 'Who\'s Julian Reyes?' },
      { who: 'FRIEND', text: 'Give it here. I\'ll be Camille.' }
    ],
    // Siberia, 1:00 AM: Julian's texts (lower case, all untrue)
    notePay: [
      { from: 'julian', text: 'camille texted me', delay: 9000 },
      { from: 'julian', text: 'shes from madrid', delay: 3500 },
      { from: 'eli', to: 'julian', text: 'that was veras friend', delay: 5000 },
      { from: 'julian', text: 'different camille', delay: 4000 }
    ],
    // Marlowe Street, 11:20, the doorman outside Altair
    jacketAsk: [
      { who: 'DOORMAN', text: 'The Porsche. Going on after this?' },
      { who: 'ELI', text: 'I don\'t know.' },
      { who: 'DOORMAN', text: 'Everybody ends up at Siberia. By the docks.' },
      { who: 'DOORMAN', text: 'Yuri\'s on the door there. This is his jacket.' }
    ],
    jacketYes: [{ who: 'ELI', text: 'Okay.' }, { who: 'DOORMAN', text: 'Tell him Marco\'s sorry.' }],
    jacketNo: [{ who: 'ELI', text: 'I\'m not going to Siberia.' }, { who: 'DOORMAN', text: 'Everybody says that.' }],
    // Siberia, the door: in place of "I'm with Aria." / "Everybody's with Aria."
    jacketPay: [
      { who: 'ELI', text: 'Are you Yuri? Marco says sorry. Your jacket.' },
      { who: 'DOORMAN', text: 'Marco.' }
    ],
    jacketPayEnd: { who: 'DOORMAN', text: 'Go on. Your water\'s on me.' },
    // Siberia, the barman, once Yuri has his jacket: in place of "Nine dollars." onward
    barmanYuri: [
      { who: 'BARMAN', text: 'Yuri says it\'s on him.' },
      { who: 'ELI', text: 'Is it still imported?' },
      { who: 'BARMAN', text: 'Very.' }
    ],
    // Siberia, Marcus by the bikes, after Gemma has lent Eli his motorcycle
    waterAsk: [
      { who: 'MARCUS', text: 'Get me a water before you take my bike.' },
      { who: 'ELI', text: 'From the bar?' },
      { who: 'MARCUS', text: 'I\'ve had three beers.' },
      { who: 'ELI', text: 'Four.' },
      { who: 'MARCUS', text: 'Get me a water.' }
    ],
    waterYes: [{ who: 'ELI', text: 'Fine.' }],
    waterNo: [{ who: 'ELI', text: 'Gemma said take it.' }, { who: 'MARCUS', text: 'Gemma says a lot.' }],
    waterBuy: [
      { who: 'ELI', text: 'A water. It\'s for Marcus.' },
      { who: 'BARMAN', text: 'Nine dollars.' },
      { who: 'ELI', text: 'For Marcus.' },
      { who: 'BARMAN', text: 'Nine dollars for Marcus.' },
      { cue: 'barman-tap', pause: 500 }
    ],
    waterBuyYuri: [
      { who: 'ELI', text: 'A water. It\'s for Marcus.' },
      { who: 'BARMAN', text: 'Yuri\'s friend. On the house.' },
      { who: 'BARMAN', text: 'It\'s still imported.' },
      { cue: 'barman-tap', pause: 500 }
    ],
    waterGive: [
      { who: 'ELI', text: 'Your water.' },
      { who: 'MARCUS', text: 'Nine dollars?' },
      { who: 'ELI', text: 'Yeah.' },
      { who: 'MARCUS', text: 'Okay. Now I like you.' }
    ],
    waterGiveFree: [
      { who: 'ELI', text: 'Your water.' },
      { who: 'MARCUS', text: 'Nine dollars?' },
      { who: 'ELI', text: 'Yuri got it.' },
      { who: 'MARCUS', text: 'Okay. Now I like you.' }
    ],
    // 3:15 AM, the scratch: in place of Marcus's "That wasn't there."
    waterPay: { who: 'MARCUS', text: 'Fine. It was there. You got me a water.' }
  };

  // the jacket at Siberia's door, as one more reply in fun-entry's choice there (siberia/entry.js plays it by this id)
  D.dialogue = D.dialogue || {};
  D.dialogue['siberia-door-jacket'] = W.jacketPay.concat([{ cue: 'doorman-looks-at-car', pause: 700 }, W.jacketPayEnd]);

  // ---------------------------------------------------------------- the favours
  // ask/give: [page, who]; open: the steps in which it can still be handed over; title and the phone's lines
  const LIST = [
    { id: 'notebook', title: 'Toby\'s notebook', from: 'Sebastian', place: 'North Hall', ask: ['hall', 'sebastian'], give: ['hall', 'toby'], askIn: ['sneak'], open: ['sneak'],
      todo: 'Take it to Toby, in the window seat by the stairs', done: 'Toby owes you. Room 204.', paid: 'Toby kept Mrs. Caldwell at 204.', toast: 'Toby \u00b7 window seat, by the stairs' },
    { id: 'note', title: 'Julian\'s note', from: 'Julian', place: 'North Hall', ask: ['hall', 'julian'], give: ['altair', 'friends'], askIn: ['sneak'], open: ['sneak', 'courtyard', 'keep-up', 'altair-street', 'altair'],
      todo: 'Give Camille Julian\'s number, at Altair', done: 'Vera\'s friend took it. She says she\'s Camille.', paid: 'Camille texted Julian.', toast: 'Camille \u00b7 at Altair' },
    { id: 'jacket', title: 'Yuri\'s jacket', from: 'Marco at Altair', place: 'Marlowe Street', ask: ['altair', 'doorman'], give: ['siberia', 'door'], askIn: ['altair-street', 'altair'], open: ['altair-street', 'altair', 'leaving', 'aries', 'cruise', 'siberia'],
      todo: 'Give Yuri his jacket, on the door at Siberia', done: 'Yuri has his jacket.', paid: 'Yuri waved you in. Your water\'s on him.', toast: 'Yuri \u00b7 the door at Siberia' },
    { id: 'water', title: 'A water for Marcus', from: 'Marcus', place: 'Siberia', ask: ['siberia', 'marcus'], give: ['siberia', 'marcus'], askIn: ['siberia'], open: ['siberia'],
      todo: 'A water from the bar, back to Marcus by the bikes', fetched: 'Back to Marcus, by the bikes', done: 'Marcus likes you now.', paid: 'Marcus let the scratch go.', toast: 'The bar, then Marcus by the bikes' }
  ];
  const BY = {}; for (const f of LIST) BY[f.id] = f;

  // ---------------------------------------------------------------- state
  const st = id => { const s = S(); return s ? s.flag('fav.' + id) || null : null; };
  const set = (id, v) => { const s = S(); if (!s) return; s.flag('fav.' + id, v); patch(); s.save(); F.emit(id, v); };
  const stepId = () => { const s = S(); const t = s && s.mission && s.mission.here && s.mission.step(); return t ? t.id : ''; };
  const stepIndex = id => { const a = ((D.missions || {}).friday) || []; return a.findIndex(s => s.id === id); };
  // still possible to hand over: taken and the step is one of its open ones (or earlier)
  const live = f => { const here = stepIndex(stepId()); return here >= 0 && here <= Math.max(...f.open.map(stepIndex)); };
  const isDone = id => st(id) === 'done' || st(id) === 'paid';

  // ---------------------------------------------------------------- yes or no
  // fun-choices' systems/choices.js (Sign13Choices) when the page has it: a choice moment after the ask's last line, two replies, the pick in
  // choice.fav-<id>. Without it Eli says yes (declining is not doing it). The moments match only these lines (by speaker and text).
  const PICK = { notebook: ['Help', 'Toby\'s notebook', 'Pass', 'Not tonight'], note: ['Help', 'Take the napkin', 'Pass', 'Not tonight'],
    jacket: ['Help', 'Take the jacket', 'Pass', 'Not tonight'], water: ['Help', 'Get Marcus a water', 'Pass', 'Not tonight'] };
  const CH = () => { const C = root.Sign13Choices; return C && typeof C.moment === 'function' && C._installed ? C : null; };
  let momented = false;
  function moments() {
    const C = CH(); if (!C || momented) return !!C;
    momented = true;
    for (const id in PICK) {
      const ask = W[id + 'Ask'], yes = W[id + 'Yes'], no = W[id + 'No'], last = ask[ask.length - 1], [ty, ly, tn, ln] = PICK[id];
      C.moment({ id: 'fav-' + id, in: 'favours', after: { who: last.who, text: last.text },
        options: [{ key: 'yes', tone: ty, label: ly, say: yes[0].text, then: yes.slice(1) }, { key: 'no', tone: tn, label: ln, say: no[0].text, then: no.slice(1) }] });
    }
    return true;
  }

  // ---------------------------------------------------------------- a small note on screen when a favour is taken or done
  let toastEl = null, toastT = 0;
  function toast(head, body) {
    const doc = root.document; if (!doc) return;
    if (!toastEl) {
      toastEl = doc.createElement('div'); toastEl.className = 's13-fav-toast';
      toastEl.style.cssText = 'position:absolute;left:2.2%;top:15%;z-index:41;max-width:34%;padding:.55em .9em .6em;background:rgba(6,10,26,.84);border-left:3px solid #c9a24a;color:#eadfc4;font:600 13px/1.35 Georgia,"Times New Roman",serif;letter-spacing:.02em;opacity:0;transition:opacity .35s;pointer-events:none';
      (doc.getElementById('stage') || doc.body).appendChild(toastEl);
    }
    toastEl.innerHTML = '<div style="font:700 10px/1.2 Georgia,serif;letter-spacing:.16em;color:#c9a24a;text-transform:uppercase;margin-bottom:.25em"></div><div></div>';
    toastEl.firstChild.textContent = head; toastEl.lastChild.textContent = body;
    toastEl.style.opacity = 1; clearTimeout(toastT); toastT = setTimeout(() => { toastEl.style.opacity = 0; }, 4200);
  }

  // ---------------------------------------------------------------- talks
  // play the ask's last part once the yes or no is known: the page plays ask + reply as one talk when there is no choice to make,
  // otherwise it plays the ask, the choice comes up, then the reply
  function askThen(f, ask, yes, no, normal) {
    const C = moments() ? CH() : null;
    const lines = (normal || []).concat(ask, C ? [] : yes);
    return {
      lines,
      done() {
        const r = C ? C.pick('fav-' + f.id) : 'yes';
        if (r === 'no') set(f.id, 'declined');
        else if (r === 'yes') { set(f.id, 'taken'); toast('Favour \u00b7 ' + f.title, f.toast); }   // (skipped before the box: asked again next time)
        return Promise.resolve();
      }
    };
  }
  function hand(f, lines, then) {
    return { lines, replace: true, done() { set(f.id, then || 'done'); const s = S(); if ((then || 'done') === 'done') toast('Favour done \u00b7 ' + f.title, f.done); else toast('Favour \u00b7 ' + f.title, f.fetched || f.todo); return Promise.resolve(); } };
  }

  // North Hall (dorm/night.js NIGHT.talk): `normal` are the lines he would have said. Returns null to leave them as they are
  function lines(page, who, normal) {
    if (page !== 'hall' || stepId() !== 'sneak') return null;
    if (who === 'sebastian' && !st('notebook')) return askThen(BY.notebook, W.notebookAsk, W.notebookYes, W.notebookNo, normal);
    if (who === 'toby' && st('notebook') === 'taken') return hand(BY.notebook, W.notebookGive);
    if (who === 'julian' && !st('note')) return askThen(BY.note, W.noteAsk, W.noteYes, W.noteNo, normal);
    return null;
  }

  // Altair One and Siberia: what is in reach. actors: { name: person or null }, ctx: what the page knows (stage, met, outbound, where)
  const reach = (p, n, r) => !!n && !n.off && Math.hypot(p.x - n.x, p.y - n.y) < r && (n.z === undefined || p.z === undefined || Math.abs((n.z || 0) - (p.z || 0)) < .7);
  function near(page, p, actors, ctx) {
    ctx = ctx || {}; const step = stepId(); if (!p || !step) return null;
    if (root.WalkTalk && root.WalkTalk.active) return null;          // a walk-and-talk is going on (fun-walktalk): no second talk on top of it
    const s13 = S(); if (s13 && s13.dialogue && s13.dialogue.active) return null;
    const out = (label, who, actor, t) => Object.assign({ label, who, actor }, t);
    if (page === 'altair') {
      const dm = actors.DOORMAN;
      if (ctx.where === 'street' && !st('jacket') && BY.jacket.askIn.includes(step) && reach(p, dm, 1.55))
        return out('Talk to the doorman', { DOORMAN: dm }, dm, askThen(BY.jacket, W.jacketAsk, W.jacketYes, W.jacketNo));
      const a = actors.FRIEND, b = actors['HER FRIEND'];
      if (ctx.where === 'club' && st('note') === 'taken' && live(BY.note) && ctx.stage >= 1 && !ctx.met && (reach(p, a, 1.8) || reach(p, b, 1.8)))
        return out('Vera\'s friends \u00b7 Julian\'s note', { FRIEND: a, 'HER FRIEND': b }, a, hand(BY.note, W.noteGive));
      return null;
    }
    if (page === 'siberia') {
      if (step !== 'siberia') return null;
      const m = actors.MARCUS, bar = actors.BARMAN, s = st('water');
      if (ctx.outbound && !s && reach(p, m, 1.9)) return out('Marcus', { MARCUS: m }, m, askThen(BY.water, W.waterAsk, W.waterYes, W.waterNo));
      if (s === 'taken' && reach(p, bar, 2.25)) return out('The barman \u00b7 a water for Marcus', { BARMAN: bar }, bar, hand(BY.water, isDone('jacket') ? W.waterBuyYuri : W.waterBuy, 'fetched'));
      if (s === 'fetched' && reach(p, m, 1.9)) return out('Marcus \u00b7 his water', { MARCUS: m }, m, hand(BY.water, isDone('jacket') ? W.waterGiveFree : W.waterGive));
      return null;
    }
    return null;
  }
  // a quiet word on screen for a favour that has not been asked yet (Siberia: Marcus has something to say, once Gemma's talk is over)
  function hint(page, p, actors, ctx) {
    if (page === 'siberia' && stepId() === 'siberia' && ctx && ctx.outbound && !st('water') && actors.MARCUS && reach(p, actors.MARCUS, 4.5)) return 'Marcus wants a word';
    return '';
  }

  // ---------------------------------------------------------------- 3:30 AM: Toby at 204
  // fun-entry's reply choice at Siberia's front door (and E on the doorman inside after the bike door): one more reply while Eli has the jacket.
  // { id: 'jacket', text, script }: play Sign13Data.dialogue[script] (it begins with Eli's line); its end marks the favour paid
  function doorOption() {
    if (st('jacket') !== 'taken') return null;
    patch();
    return { id: 'jacket', text: W.jacketPay[0].text, script: 'siberia-door-jacket' };
  }

  function cover() {
    if (!isDone('notebook')) return null;
    return { room: 204, hold: 7, lines: W.notebookPay.slice(), tip: 'Toby is keeping her at 204', pay() { if (st('notebook') !== 'paid') set('notebook', 'paid'); } };
  }

  // ---------------------------------------------------------------- payoffs inside existing talks, by their words
  const ORIG = {};
  const orig = id => { const d = D.dialogue || {}; if (!(id in ORIG) && d[id]) ORIG[id] = d[id].slice(); return ORIG[id]; };
  const at = (L, text) => L.findIndex(l => l.text === text);
  function patch() {
    const d = D.dialogue; if (!d || !S()) return;
    // Siberia's door: Yuri gets his jacket (only while Eli has it: 'taken'; once given it is 'done' and the door has been passed)
    // With fun-entry's reply choice at the door (systems/entry13.js), the jacket is one more reply there: doorOption(), script
    // 'siberia-door-jacket', and the user's own 'siberia-door' is left word for word. Without it, the jacket goes into 'siberia-door' in place
    // of "I'm with Aria." / "Everybody's with Aria." (only while Eli has the jacket).
    if (!d['siberia-door-jacket']) d['siberia-door-jacket'] = W.jacketPay.concat([{ cue: 'doorman-looks-at-car', pause: 700 }, W.jacketPayEnd]);
    const door = orig('siberia-door');
    if (door) {
      const i = at(door, "I'm with Aria."), j = at(door, "Everybody's with Aria.");
      if (st('jacket') === 'taken' && !root.Entry13 && i >= 0 && j === i + 1) {
        const L = door.slice(0, i).concat(W.jacketPay, door.slice(j + 1)); const g = at(L, 'Go on.'); if (g >= 0) L[g] = W.jacketPayEnd;
        d['siberia-door'] = L;
      } else d['siberia-door'] = door;
    }
    // the barman, once Yuri has his jacket: the water is on Yuri
    const bar = orig('siberia-barman');
    if (bar) {
      const i = at(bar, 'Nine dollars.');
      if (isDone('jacket') && i >= 0) { const cue = bar.slice(i).filter(l => l.cue); d['siberia-barman'] = bar.slice(0, i).concat(W.barmanYuri, cue); } else d['siberia-barman'] = bar;
    }
    // 3:15, the scratch
    const aft = orig('siberia-after');
    if (aft) {
      const i = at(aft, 'That wasn\'t there.') >= 0 ? at(aft, 'That wasn\'t there.') : at(aft, "That wasn't there.");
      if (isDone('water') && i >= 0) { const L = aft.slice(); L[i] = W.waterPay; d['siberia-after'] = L; } else d['siberia-after'] = aft;
    }
  }

  // ---------------------------------------------------------------- the phone's list
  function rows() {
    return LIST.filter(f => st(f.id)).map(f => {
      const s = st(f.id), gone = (s === 'taken' || s === 'fetched') && !live(f);
      const state = s === 'paid' ? 'Paid off' : s === 'done' ? 'Done' : s === 'declined' ? 'Said no' : gone ? 'Missed' : s === 'fetched' ? 'Half done' : 'To do';
      const note = s === 'paid' ? f.paid : s === 'done' ? f.done : s === 'declined' ? 'You said no.' : gone ? 'Too late now.' : s === 'fetched' ? f.fetched : f.todo;
      return { id: f.id, title: f.title, from: f.from, place: f.place, state, note, done: s === 'done' || s === 'paid', open: !gone && (s === 'taken' || s === 'fetched') };
    });
  }
  // Menu → "Favours" (only once one has been asked): Sign13.phone.screens.favours, the menu row put in by wrapping P.items, as systems/signs.js does
  const TICK = ['.......##', '......##.', '#....##..', '##..##...', '.####....', '..##.....', '.........'];
  function registerPhone() {
    const s = S(); if (!s || !s.phone || !s.phone.screens || s.phone._favours) return;
    const P = s.phone; P._favours = 1; F._phone = true;
    const items = P.items;
    P.items = function () {
      const sc = P.screen(), r = items.apply(P, arguments);
      if (sc && sc.name === 'menu' && rows().length) {
        const open = rows().filter(x => x.open).length, i = Math.max(0, r.findIndex(x => x.id === 'save'));
        r.splice(i, 0, { id: 'favours', label: 'Favours', glyph: TICK, count: open || 0 });
      }
      if (sc && sc.name === 'favours') return rows();
      return r;
    };
    P.screens.favours = drawPhone;
  }
  function drawPhone(L, sc) {
    const { rect, text, titleBar, softKeys, wrap, clip, COL, LW } = L, list = rows(); sc.sel = Math.min(sc.sel || 0, Math.max(0, list.length - 1));
    titleBar('Favours');
    if (!list.length) { text('Nobody has asked yet', LW / 2, 60, COL.dim, { align: 'center' }); softKeys('', 'Back'); return; }
    const per = 4, top = Math.max(0, Math.min(sc.sel - 1, list.length - per));
    for (let k = top; k < Math.min(list.length, top + per); k++) {
      const r = list[k], y = 25 + (k - top) * 18, sel = k === sc.sel;
      if (sel) rect(2, y, LW - 4, 18, COL.gold);
      const ink = sel ? COL.ink : COL.text, dim = sel ? '#4a3a12' : r.done ? COL.gold : r.open ? COL.goldHi : COL.dim;
      text(clip(r.title, LW - 10, true), 5, y + 2, ink, { bold: true });
      text(clip(r.state + ', ' + r.from, LW - 10), 5, y + 10, dim);
      if (!sel && k !== sc.sel - 1 && k < top + per - 1) rect(4, y + 18, LW - 8, 1, '#16224f');
    }
    const r = list[sc.sel], y0 = 25 + per * 18 + 2;
    rect(0, y0, LW, 1, COL.line);
    text(r.place.toUpperCase(), 4, y0 + 3, COL.gold, { bold: true });
    wrap(r.note, LW - 8).slice(0, 2).forEach((l, i) => text(l, 4, y0 + 12 + i * 9, COL.text));
    softKeys('', 'Back');
  }

  // ---------------------------------------------------------------- payoffs that arrive by themselves
  function onStep(step) {
    patch(); registerPhone();
    if (!step) return;
    const s = S();
    // Siberia, 1:00: Julian has heard from "Camille"
    if (step.id === 'siberia' && isDone('note') && st('note') !== 'paid') {
      s.phone.receiveScript(W.notePay).then(() => { set('note', 'paid'); });
    }
  }
  // the door at Siberia: Yuri's talk has been played with the jacket in it
  function onDialogueEnd(id) {
    if ((id === 'siberia-door-jacket' || id === 'siberia-door' && !root.Entry13) && st('jacket') === 'taken') { set('jacket', 'paid'); toast('Favour done \u00b7 ' + BY.jacket.title, BY.jacket.paid); }
    if (id === 'siberia-after' && st('water') === 'done') set('water', 'paid');
  }

  // ---------------------------------------------------------------- wiring
  const listeners = [];
  const F = root.Sign13Favours = {
    list: LIST, words: W,
    state: st, done: isDone, rows, lines, near, hint, cover, doorOption, patch,
    on(fn) { listeners.push(fn); },
    emit(id, v) { for (const fn of listeners) { try { fn(id, v); } catch (e) { /* */ } } },
    /** for tests and the picture sheet: put a favour in a state */
    _set: set, _choices: () => CH()
  };
  function hook() {
    const s = S(); if (!s || !s.on || F._hooked) return !!F._hooked;
    F._hooked = true; s.favours = F;
    s.on('step', onStep); s.on('load', () => { patch(); registerPhone(); });
    s.on('dialogue:end', (id) => { if (typeof id === 'string') onDialogueEnd(id); else if (id && id.id) onDialogueEnd(id.id); });
    return true;
  }
  if (!hook() && root.addEventListener) root.addEventListener('DOMContentLoaded', hook);
  if (root.setTimeout) root.setTimeout(() => { hook(); registerPhone(); }, 0);
})(typeof window !== 'undefined' ? window : globalThis);
