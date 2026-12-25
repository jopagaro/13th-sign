/* The 13th Sign · garage13.js · Naomi's garage: parts, prices, the car's looks (economy, 24 Dec 2026).
 *
 * The Boatyards machine shop (routes/aquarius) sells what makes the 911 drive differently, and a few things that only change how it looks.
 * Bought with the wallet (systems/money13.js), kept in the Sign13 save, and carried into every race page: this file, loaded on a race page
 * before race.js, sets window.RACE_TUNE (handling) and window.RACE_LOOKS (paint, wheels, plate, tape) from the save. racing applies them
 * (docs/polish/CROSS-EDITS.md, "racing: TUNING API").
 *
 *   Garage13.lines              the shop: tuning (tyres, brakes, gearing, suspension) and looks (wheels, paint, plates, tapes)
 *   Garage13.state()            { own: { line: [ids] }, fit: { line: id } }
 *   Garage13.buy(line, id)      pays and fits it: true, or false with Garage13.why ('money', 'owned', 'unknown')
 *   Garage13.fit(line, id)      fits something already owned (Naomi swaps it for nothing)
 *   Garage13.tune()             { grip, brake, gear, turn, v:1, lv } (stock: grip 1, brake 1, gear 0, turn 1)
 *   Garage13.looks()            { paint:{id,name,rgb}, wheels:{id,name}, plate:'TEXT', tape:{id,name,cue} }
 *   Garage13.open(opts)         the shop on screen (keys, pad, mouse); resolves when it is closed. opts: { who:'naomi', title }
 *   Garage13.stats(tune?)       the five bars the shop shows: grip, braking, pull, top speed, turn-in (0..1)
 *   Garage13.n2o()              { charges, kit, max }: nitrous (25 Dec): the refill line (two shots, $120) shows once he has had nitrous
 *
 * The story's own bench (sun-upgrades, two of brakes / tires / springs, free: flags upgrade.<id>) counts as stage one of that line.
 * Saved flags: garage (state), tune (the handling, for racing), looks (for racing). Prices in 2006 dollars: TODO play-design §8.
 * Words: Naomi's lines come from play-design (systems/dialogue-play.js, ids play-garage-*); the placeholders here are marked TODO.
 */
(function (root) {
  'use strict';
  if (root.Garage13) return;

  // ------------------------------------------------------------------ the shop (TODO play-design §8: prices and names)
  // tuning: each line has stock (free, fitted at first) and stages; `v` is what it does to the line's parameter.
  const LINES = [
    { id: 'tyres', name: 'Tires', kind: 'tune', param: 'grip', items: [
      { id: 'stock', name: 'Stock tires', price: 0, v: 1, note: 'What the car came on.' },
      { id: 's1', name: 'Road-sport tires', price: 650, v: 1.035, story: 'tires', note: 'Softer. Holds a corner.' },
      { id: 's2', name: 'Track-day tires', price: 1100, v: 1.065, note: 'Grip like an argument.' },
      { id: 's3', name: 'Semi-slicks', price: 1600, v: 1.10, note: 'Legal, in a sense.' }] },
    { id: 'brakes', name: 'Brakes', kind: 'tune', param: 'brake', items: [
      { id: 'stock', name: 'Stock brakes', price: 0, v: 1, note: 'They stop it. Eventually.' },
      { id: 's1', name: 'Pads and steel lines', price: 480, v: 1.08, story: 'brakes', note: 'Stops shorter.' },
      { id: 's2', name: 'Drilled discs', price: 900, v: 1.16, note: 'Later on the brakes.' },
      { id: 's3', name: 'Big brake kit', price: 1500, v: 1.25, note: 'Six pistons a corner.' }] },
    { id: 'gearing', name: 'Gearing', kind: 'tune', param: 'gear', items: [
      { id: 'stock', name: 'Stock ratios', price: 0, v: 0, note: 'Porsche thought about it.' },
      { id: 'short', name: 'Short ratios', price: 1200, v: -1, note: 'Quicker off every corner, less at the top.' },
      { id: 'long', name: 'Long ratios', price: 1200, v: 1, note: 'More at the top, slower to get there.' }] },
    { id: 'suspension', name: 'Suspension', kind: 'tune', param: 'turn', items: [
      { id: 'stock', name: 'Stock springs', price: 0, v: 1, note: 'Comfortable. For a 911.' },
      { id: 's1', name: 'Sport springs', price: 750, v: 1.04, story: 'springs', note: 'Turns in quicker.' },
      { id: 's2', name: 'Coilovers', price: 1400, v: 1.08, note: 'Lower, and it means it.' },
      { id: 's3', name: 'Coilovers and bars', price: 2200, v: 1.12, note: 'Flat through anything.' }] },
    { id: 'wheels', name: 'Wheels', kind: 'look', items: [
      { id: 'stock', name: 'Factory wheels', price: 0, note: 'Silver. Correct.' },
      { id: 'classic', name: 'Polished classics', price: 1800, note: 'Five petals, like the old ones.' },
      { id: 'black', name: 'Black nineteens', price: 2100, note: 'For people who park in the shade.' },
      { id: 'gold', name: 'Gold split-rims', price: 2400, note: 'Somebody will say something.' }] },
    // paint: the approved red stays the default; the others are there if he asks (he said "Keep it red")
    { id: 'paint', name: 'Paint', kind: 'look', items: [
      { id: 'guards', name: 'Guards red', price: 0, rgb: null, note: 'Keep it red.' },
      { id: 'silver', name: 'Arctic silver', price: 2600, rgb: [.43, .43, .42], note: 'Every dentist in the North Bay.' },
      { id: 'black', name: 'Basalt black', price: 2600, rgb: [.03, .03, .035], note: 'Shows everything.' },
      { id: 'blue', name: 'Midnight blue', price: 2800, rgb: [.02, .04, .16], note: 'Old money. Older.' },
      { id: 'green', name: 'Racing green', price: 3000, rgb: [.02, .12, .06], note: 'For a car that is English in spirit.' }] },
    // plates: California, seven characters. TODO play-design: the vanity plates' words
    { id: 'plates', name: 'Plates', kind: 'look', items: [
      { id: 'stock', name: 'The plate it came with', price: 0, plate: '5TRK207', note: 'Issued by the state.' },
      { id: 'newboy', name: 'NEWBOY', price: 45, plate: 'NEWBOY', note: 'The DMV charges for wit.' },
      { id: 'room207', name: 'RM 207', price: 45, plate: 'RM 207', note: 'In case he forgets.' },
      { id: 'keepup', name: 'KEEP UP', price: 45, plate: 'KEEP UP', note: 'Vera will see it.' },
      { id: 'thirteen', name: 'XIII', price: 45, plate: 'XIII', note: 'Roman. Expensive.' }] },
    // tapes: the deck plays the game's own music (audio/sound13.js cues); nothing is downloaded. TODO play-design: the labels
    { id: 'tapes', name: 'Tapes', kind: 'look', items: [
      { id: 'came', name: 'Came with the car', price: 0, cue: null, note: 'Nobody knows who is singing.' },
      { id: 'night', name: 'Night drive, C90', price: 8, cue: 'city', note: 'Labelled in pen. Rain on side A.' },
      { id: 'fast', name: 'Mixtape: FAST', price: 8, cue: 'race', note: 'Somebody\u2019s brother made it.' },
      { id: 'jungle', name: 'Jungle, side B', price: 10, cue: 'siberia', note: 'Recorded at a party. You can hear the party.' },
      { id: 'lounge', name: 'Altair, off the radio', price: 10, cue: 'altair', note: 'The DJ talks over the end.' },
      { id: 'house', name: 'Deep house, 122', price: 10, cue: 'altairHouse', note: 'For the coast road.' },
      { id: 'dorm', name: 'Rain, for sleeping', price: 6, cue: 'dorm', note: 'Theo\u2019s. He wants it back.' }] },
    // nitrous (25 Dec): refills for the bottle he took from the chemistry prep room on Friday (racekit/race.js N2O reads flag inv.nitrous).
    // Shown only once he has had nitrous (flag n2o.got, or charges in his pockets). Not owned or fitted: each one adds two shots, up to the
    // bottle's six. $120 sits between a vanity plate and the cheapest part. TODO play-design: the name, the note, Naomi's lines
    { id: 'nitrous', name: 'Nitrous', kind: 'refill', items: [
      { id: 'refill', name: 'Nitrous refill', price: 120, n2o: 2, note: 'Two shots for the bottle. Not from a classroom this time.' }] }
  ];
  const N2O_MAX = 6;
  const BY = {}; LINES.forEach(l => { BY[l.id] = l; l.by = {}; l.items.forEach(i => { l.by[i.id] = i; }); });
  // play-design's names, notes and plates (Sign13Data.playWords['play-garage-items'], systems/dialogue-play.js) over the placeholders, once loaded
  let dressed = false;
  function dress() { if (dressed) return; const D = root.Sign13Data, w = D && D.playWords && D.playWords['play-garage-items']; if (!w) return; dressed = true;
    for (const id in w) { const l = BY[id]; if (!l) continue; if (w[id].name) l.name = w[id].name; const its = w[id].items || {}; for (const k in its) if (l.by[k]) Object.assign(l.by[k], its[k]); } }
  // TODO(play-design: systems/dialogue-play.js, ids play-garage-*): Naomi at the bench. Placeholders.
  const WORDS = {
    open: 'Parts are on the board. Prices are prices.',
    buy: ['Done by two.', 'I\u2019ll put it on. Don\u2019t watch.', 'Good. Now drive it like you paid for it.', 'Fitted.'],
    fit: 'Swapped. No charge. Don\u2019t tell anyone.',
    broke: 'That\u2019s more than you have. I checked.',
    owned: 'It\u2019s on the car.',
    paint: 'It\u2019s red. People ask.',
    'n2o-buy': 'Two shots. Use them on a straight, not on a person.',
    'n2o-full': 'The bottle\u2019s full. I\u2019m not a gas station.'
  };
  const naomi = (k, i) => { const D = root.Sign13Data, d = D && D.playWords; const v = d && d['play-garage-' + k]; if (v) return Array.isArray(v) ? v[(i || 0) % v.length] : v; const w = WORDS[k]; return Array.isArray(w) ? w[(i || 0) % w.length] : w; };

  const S = () => root.Sign13 && root.Sign13.flag ? root.Sign13 : null;
  const clone = o => JSON.parse(JSON.stringify(o));
  function fresh() { const own = {}, fit = {}; LINES.forEach(l => { if (l.kind === 'refill') return; own[l.id] = [l.items[0].id]; fit[l.id] = l.items[0].id; }); return { own, fit }; }
  // nitrous: the charges in his pockets (flag inv, as Mischief13 keeps it), and whether he has ever had any (the refill line shows then)
  const n2oNow = () => { const s = S(); const v = s && s.flag('inv'); return Math.max(0, Math.floor(+(v && v.nitrous) || 0)); };
  const n2oKit = () => { const s = S(); return !!(s && (s.flag('n2o.got') || n2oNow() > 0)); };
  function n2oAdd(n) {
    const s = S(); if (!s) return 0; const M = root.Mischief13;
    if (M && typeof M.give === 'function') M.give('nitrous', n);
    else { const v = Object.assign({}, s.flag('inv') || {}); v.nitrous = (Math.floor(+v.nitrous) || 0) + n; s.flag('inv', v); }
    s.flag('n2o.got', 1); return n2oNow();
  }
  // the state, with the story's bench (flags upgrade.<id>) folded in as stage one of its line
  function state() {
    dress(); const s = S(); const raw = s && s.flag('garage'); const g = raw && raw.own ? clone(raw) : fresh();
    const base = fresh(); for (const k in base.own) { if (!g.own[k]) g.own[k] = base.own[k]; if (!g.fit[k]) g.fit[k] = base.fit[k]; }
    if (s) for (const l of LINES) for (const it of l.items) if (it.story && s.flag('upgrade.' + it.story) && g.own[l.id].indexOf(it.id) < 0) {
      g.own[l.id].push(it.id); if (g.fit[l.id] === 'stock') g.fit[l.id] = it.id;
    }
    return g;
  }
  function write(g) { const s = S(); if (!s) return; s.flag('garage', g); s.flag('tune', tuneOf(g)); s.flag('looks', looksOf(g)); }
  function tuneOf(g) {
    const t = { v: 1, lv: {} };
    for (const l of LINES) if (l.kind === 'tune') { const it = l.by[g.fit[l.id]] || l.items[0]; t[l.param] = it.v; t.lv[l.id] = it.id; }
    return t;
  }
  function looksOf(g) {
    const p = BY.paint.by[g.fit.paint] || BY.paint.items[0], w = BY.wheels.by[g.fit.wheels] || BY.wheels.items[0];
    const pl = BY.plates.by[g.fit.plates] || BY.plates.items[0], tp = BY.tapes.by[g.fit.tapes] || BY.tapes.items[0];
    return { paint: { id: p.id, name: p.name, rgb: p.rgb }, wheels: { id: w.id, name: w.name }, plate: pl.plate, tape: { id: tp.id, name: tp.name, cue: tp.cue } };
  }
  const isStock = t => t.grip === 1 && t.brake === 1 && t.gear === 0 && t.turn === 1;
  // a nitrous refill: paid like a part (shop credit first), then two more shots in his pockets; refused when the bottle has no room for them
  function refill(it) {
    const s = S(), M = root.Money13; if (!s) { G.why = 'unknown'; return false; }
    if (n2oNow() + it.n2o > N2O_MAX) { G.why = 'full'; return false; }
    const cr = Math.max(0, +s.flag('garage.credit') || 0), use = Math.min(cr, it.price), rest = it.price - use;
    if (rest && !(M && M.spend(rest, 'Naomi \u00b7 ' + it.name + (use ? ' (after shop credit)' : '')))) { G.why = 'money'; return false; }
    if (use) s.flag('garage.credit', cr - use);
    n2oAdd(it.n2o); s.flag('garage.spent', (+s.flag('garage.spent') || 0) + it.price); s.save(); return true;
  }

  const G = root.Garage13 = {
    lines: LINES, by: BY, words: WORDS, why: '',
    state, tune: () => tuneOf(state()), looks: () => looksOf(state()),
    owns(line, id) { const o = state().own[line]; return !!o && o.indexOf(id) >= 0; },
    fitted(line) { return state().fit[line]; },
    credit() { const s = S(); return Math.max(0, +(s && s.flag('garage.credit')) || 0); },
    buy(line, id) {
      const l = BY[line], it = l && l.by[id]; G.why = ''; if (!it) { G.why = 'unknown'; return false; }
      if (l.kind === 'refill') return refill(it);
      const g = state(); if (g.own[line].indexOf(id) >= 0) { G.why = 'owned'; return G.fit(line, id); }
      const M = root.Money13, s = S();
      // shop credit first (Naomi's jobs taken in parts, flag garage.credit: activities-away), then cash for the rest
      const cr = Math.max(0, +(s && s.flag('garage.credit')) || 0), use = Math.min(cr, it.price || 0), rest = (it.price || 0) - use;
      if (rest && !(M && M.spend(rest, 'Naomi \u00b7 ' + it.name + (use ? ' (after shop credit)' : '')))) { G.why = 'money'; return false; }
      if (use && s) s.flag('garage.credit', cr - use);
      g.own[line].push(id); g.fit[line] = id; write(g);
      if (s) { s.flag('garage.spent', (+s.flag('garage.spent') || 0) + it.price); s.save(); }
      G.applyHere(); return true;
    },
    n2o: () => ({ charges: n2oNow(), kit: n2oKit(), max: N2O_MAX }),
    fit(line, id) {
      const g = state(); if (!BY[line] || !g.own[line] || g.own[line].indexOf(id) < 0) return false;
      g.fit[line] = id; write(g); const s = S(); if (s) s.save(); G.applyHere(); return true;
    },
    /** the five bars, 0..1: what the shop shows for a set of parameters */
    stats(t) {
      t = t || G.tune(); const c = x => Math.max(0, Math.min(1, x));
      return [['Grip', c(.5 + (t.grip - 1) * 5)], ['Braking', c(.5 + (t.brake - 1) * 2)], ['Pull', c(.5 - t.gear * .3)], ['Top speed', c(.5 + t.gear * .3)], ['Turn-in', c(.5 + (t.turn - 1) * 4)]];
    },
    /** what the race page reads: the tuning (null when stock) and the looks */
    applyHere() { const t = G.tune(); root.RACE_TUNE = isStock(t) ? null : t; root.RACE_LOOKS = G.looks(); return root.RACE_TUNE; },
    open: shop,
    fresh
  };

  // ------------------------------------------------------------------ at load on any page: the save's tuning for race.js (it runs after this)
  // Read straight from the address (sv=) or localStorage, newest wins, as Sign13.load does; a page opened #alone keeps the stock car.
  function readSave() {
    try {
      const h = (root.location && root.location.hash) || ''; if (/[#&]alone(&|$)/.test(h)) return null;
      let a = null, b = null;
      try { const ls = root.localStorage && root.localStorage.getItem('sign13.save'); a = ls ? JSON.parse(ls) : null; } catch (e) { a = null; }
      const m = /[#&]sv=([^&]*)/.exec(h);
      if (m) { let str = m[1].replace(/-/g, '+').replace(/_/g, '/'); while (str.length % 4) str += '='; const bin = root.atob(str); b = JSON.parse(decodeURIComponent(bin.replace(/[^]/g, c => '%' + ('0' + c.charCodeAt(0).toString(16)).slice(-2)))); }
      return b && (!a || b.t > a.t || (b.t === a.t && b.rev > a.rev)) ? b : a;
    } catch (e) { return null; }
  }
  (function early() {
    if (!root.location || !root.document) return;
    const sv = readSave(); const fl = sv && sv.flags;
    const t = fl && fl.tune && typeof fl.tune.grip === 'number' ? fl.tune : null;
    root.RACE_TUNE = t && !isStock(t) ? t : null; root.RACE_LOOKS = fl && fl.looks || null;
  })();

  // ------------------------------------------------------------------ the shop on screen
  let ui = null;
  function mountShop() {
    if (ui) return ui;
    const doc = root.document;
    const css = doc.createElement('style');
    css.textContent = `
.g13{position:fixed;inset:0;z-index:2147480000;display:flex;align-items:center;justify-content:center;background:rgba(3,4,8,.55);font-family:Georgia,"Times New Roman",serif;color:#eadfc4;opacity:0;transition:opacity .25s;-webkit-user-select:none;user-select:none}
.g13.on{opacity:1}.g13 *{box-sizing:border-box}
.g13-box{width:min(1100px,92vw);aspect-ratio:16/9;max-height:88vh;display:grid;grid-template-columns:23% 41% 36%;grid-template-rows:auto 1fr auto;position:relative;
 background:repeating-linear-gradient(180deg,rgba(255,255,255,.025) 0,rgba(255,255,255,.025) 1px,transparent 1px,transparent 3px),linear-gradient(180deg,#16224e 0%,#090e24 45%,#040610 100%);
 box-shadow:0 0 0 2px #05070f,0 0 0 4px rgba(201,162,74,.75),10px 10px 0 rgba(0,0,0,.5)}
.g13-top{grid-column:1/4;display:flex;align-items:center;justify-content:space-between;padding:1.6% 2.4% 1.2%;border-bottom:1px solid rgba(201,162,74,.35)}
.g13-top h1{margin:0;font-weight:400;font-size:clamp(18px,2.3vw,30px);letter-spacing:.14em}
.g13-top h1 small{display:block;font:bold clamp(9px,.8vw,11px) Arial,sans-serif;letter-spacing:.32em;color:#c9a24a;margin-top:2px}
.g13-cash{font:bold clamp(13px,1.3vw,18px) Arial,sans-serif;letter-spacing:.18em;color:#f3d98a;background:#05070f;padding:6px 14px;box-shadow:0 0 0 1px rgba(201,162,74,.75)}
.g13-cash i{font-style:normal;color:#a99f86;font-size:.7em;letter-spacing:.3em;margin-right:10px}
.g13-tabs{padding:4% 0;border-right:1px solid rgba(201,162,74,.22)}
.g13-tabs h2{font:bold clamp(9px,.75vw,11px) Arial,sans-serif;letter-spacing:.34em;color:#8f8670;margin:6% 0 3% 12%}
.g13-tab{padding:3.2% 12%;font-size:clamp(13px,1.35vw,19px);cursor:pointer;color:#cfc6ad;position:relative}
.g13-tab.sel{color:#05070f;background:linear-gradient(90deg,#f3d98a,#c9a24a)}
.g13-tab b{position:absolute;right:9%;font:bold .62em Arial,sans-serif;letter-spacing:.2em;opacity:.7;top:50%;transform:translateY(-50%)}
.g13-list{padding:2.4% 2.6%;overflow:hidden}
.g13-item{display:flex;justify-content:space-between;align-items:baseline;padding:2.2% 3%;margin-bottom:1.2%;border:1px solid rgba(201,162,74,.22);background:rgba(0,0,0,.22);cursor:pointer}
.g13-item span{font-size:clamp(12px,1.25vw,18px)}
.g13-item em{font:bold clamp(10px,.95vw,13px) Arial,sans-serif;font-style:normal;letter-spacing:.14em;color:#f3d98a}
.g13-item em.own{color:#8fdcec}.g13-item em.fit{color:#05070f;background:#8fdcec;padding:1px 6px}.g13-item em.no{color:#ff9d8c}
.g13-item.sel{border-color:#f3d98a;background:linear-gradient(90deg,rgba(201,162,74,.3),rgba(201,162,74,.06))}
.g13-side{padding:3% 4% 2%;border-left:1px solid rgba(201,162,74,.22);display:flex;flex-direction:column}
.g13-side h3{margin:0 0 2%;font-weight:400;font-size:clamp(15px,1.6vw,22px)}
.g13-side p{margin:0 0 4%;font:clamp(11px,1vw,14px)/1.45 Arial,sans-serif;color:#cfc6ad}
.g13-bar{display:grid;grid-template-columns:34% 1fr;align-items:center;gap:4%;margin:1.6% 0;font:bold clamp(9px,.8vw,11px) Arial,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#a99f86}
.g13-bar div{height:9px;background:#05070f;box-shadow:0 0 0 1px rgba(201,162,74,.4);position:relative}
.g13-bar div i{position:absolute;left:0;top:0;bottom:0;background:#c9a24a}.g13-bar div u{position:absolute;top:0;bottom:0;background:#8fdcec;text-decoration:none}.g13-bar div u.down{background:#ff9d8c}
.g13-say{margin-top:auto;position:relative;padding:4% 5% 4%;background:#05070fcc;box-shadow:0 0 0 1px rgba(201,162,74,.5)}
.g13-say small{position:absolute;top:-9px;left:6%;font:bold 10px Arial,sans-serif;letter-spacing:.3em;color:#fff;background:#b8405e;padding:2px 8px}
.g13-say span{font-size:clamp(13px,1.3vw,18px);line-height:1.35}
.g13-foot{grid-column:1/4;display:flex;justify-content:space-between;padding:1% 2.4% 1.4%;border-top:1px solid rgba(201,162,74,.3);font:clamp(9px,.8vw,11px) Arial,sans-serif;letter-spacing:.22em;text-transform:uppercase;color:#a99f86}
.g13-foot i{font-style:normal;color:#f3d98a}
.g13-plate{display:inline-block;margin:2% 0 4%;padding:4px 14px;background:#f4f2ea;color:#1b2a6b;font:bold clamp(14px,1.4vw,20px) "Courier New",monospace;letter-spacing:.14em;border:2px solid #9aa0aa;border-radius:4px}
.g13-plate:before{content:"California";display:block;font:italic 9px Georgia,serif;color:#b8262e;letter-spacing:.05em;text-align:center}`;
    doc.head.appendChild(css);
    const el = doc.createElement('div'); el.className = 'g13';
    el.innerHTML = '<div class="g13-box"><div class="g13-top"><h1></h1><div class="g13-cash"><i>WALLET</i><b></b></div></div><div class="g13-tabs"></div><div class="g13-list"></div><div class="g13-side"></div>' +
      '<div class="g13-foot"><span><i>\u25b2 \u25bc</i> Part \u00a0 <i>\u25c0 \u25b6</i> Section \u00a0 <i>E</i> Buy / fit \u00a0 <i>Esc</i> Done</span><span class="g13-spent"></span></div></div>';
    doc.body.appendChild(el);
    const q = s => el.querySelector(s);
    ui = { el, title: q('h1'), cash: q('.g13-cash b'), tabs: q('.g13-tabs'), list: q('.g13-list'), side: q('.g13-side'), spent: q('.g13-spent') };
    return ui;
  }
  const shown = l => l.kind !== 'refill' || n2oKit();
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let openNow = null;
  function shop(opts) {
    opts = opts || {};
    if (openNow) return openNow;
    if (!root.document || !root.document.body) return Promise.resolve();
    const u = mountShop(), M = root.Money13;
    let tab = 0, sel = 0, line = 'open', said = 0, padWas = {};
    const fmt = n => M ? M.fmt(n) : '$' + n;
    function draw() {
      const L = LINES[tab], g = state(), fitted = g.fit[L.id];
      u.title.innerHTML = esc(opts.title || 'Naomi\u2019s') + '<small>AKIYAMA MOTO \u00b7 THE BOATYARDS</small>';
      u.cash.textContent = fmt(M ? M.balance() : 0) + (G.credit() ? ' + ' + fmt(G.credit()) + ' credit' : '');
      let h = '<h2>THE CAR</h2>';
      LINES.forEach((l, i) => { if (!shown(l)) return; if (i === 4) h += '<h2>THE LOOK</h2>'; if (l.kind === 'refill') h += '<h2>THE BOTTLE</h2>'; const st = l.by[g.fit[l.id]]; h += '<div class="g13-tab' + (i === tab ? ' sel' : '') + '" data-t="' + i + '">' + esc(l.name) + (l.kind === 'refill' ? '<b>\u00d7' + n2oNow() + '</b>' : st && st.id !== l.items[0].id ? '<b>\u25cf</b>' : '') + '</div>'; });
      u.tabs.innerHTML = h;
      u.list.innerHTML = L.items.map((it, i) => {
        const own = L.kind !== 'refill' && g.own[L.id].indexOf(it.id) >= 0, fit = L.kind !== 'refill' && fitted === it.id;
        const tag = fit ? '<em class="fit">ON</em>' : own ? '<em class="own">OWNED</em>' : '<em class="' + (M && M.balance() + G.credit() < it.price ? 'no' : '') + '">' + fmt(it.price) + '</em>';
        return '<div class="g13-item' + (i === sel ? ' sel' : '') + '" data-i="' + i + '"><span>' + esc(it.name) + '</span>' + tag + '</div>';
      }).join('');
      const it = L.items[sel]; let side = '<h3>' + esc(it.name) + '</h3><p>' + esc(it.note) + '</p>';
      if (L.kind === 'tune') {
        const now = G.tune(), next = Object.assign({}, now, { [L.param]: it.v }), a = G.stats(now), b = G.stats(next);
        side += a.map(([n, v], i) => { const w = b[i][1], lo = Math.min(v, w), d = Math.abs(w - v);
          return '<div class="g13-bar"><span>' + n + '</span><div><i style="width:' + (lo * 100) + '%"></i>' + (d > .001 ? '<u class="' + (w < v ? 'down' : '') + '" style="left:' + (lo * 100) + '%;width:' + (d * 100) + '%"></u>' : '') + '</div></div>'; }).join('');
      } else if (L.id === 'plates') side += '<div class="g13-plate">' + esc(it.plate) + '</div>';
      else if (L.id === 'paint') side += '<div style="height:28px;margin:2% 0 4%;box-shadow:0 0 0 1px #c9a24a;background:' + (it.rgb ? 'rgb(' + it.rgb.map(c => Math.round(255 * Math.pow(c, 1 / 2.2))).join(',') + ')' : '#b3141a') + '"></div>';
      else if (L.kind === 'refill') side += '<div class="g13-bar"><span>Shots</span><div><i style="width:' + (n2oNow() / N2O_MAX * 100) + '%;background:#8fdcec"></i></div></div><p style="color:#8f8670">' + n2oNow() + ' of ' + N2O_MAX + ' in the bottle. Two a race, N to fire.</p>';
      else if (L.id === 'tapes' && it.cue) side += '<p style="color:#8f8670">' + (root.Sound13 ? 'E on a tape you own plays it.' : 'Plays in the car.') + '</p>';
      side += '<div class="g13-say"><small>NAOMI</small><span>' + esc(line === 'open' ? naomi('open') : line) + '</span></div>';
      u.side.innerHTML = side;
      const sp = S() && +S().flag('garage.spent'); u.spent.textContent = sp ? 'Spent here \u00a0' + fmt(sp) : '';
    }
    function act() {
      const L = LINES[tab], it = L.items[sel];
      if (L.kind === 'refill') { line = G.buy(L.id, it.id) ? naomi('n2o-buy') : G.why === 'full' ? naomi('n2o-full') : naomi('broke'); draw(); return; }
      if (G.owns(L.id, it.id)) {
        if (G.fitted(L.id) === it.id) line = L.id === 'paint' && it.id === 'guards' ? naomi('paint') : naomi('owned');
        else { G.fit(L.id, it.id); line = naomi('fit'); }
        if (L.id === 'tapes' && it.cue && root.Sound13 && root.Sound13.music) try { root.Sound13.music.play(it.cue, { fade: 1.5 }); } catch (e) { /* no sound yet */ }
      } else if (G.buy(L.id, it.id)) line = naomi('buy-' + L.id + '-' + it.id) || naomi('buy', said++);
      else line = G.why === 'money' ? naomi('broke') : naomi('owned');
      draw();
    }
    const s13 = S(), phoneWas = s13 && s13.phone ? s13.phone.enabled : null;
    if (s13 && s13.phone) { if (s13.phone.isOpen) s13.phone.close(); s13.phone.enabled = false; }   // Sign13 hears keys first: keep Tab from raising the phone over the shop
    return (openNow = new Promise(resolve => {
      const close = () => { if (s13 && s13.phone && phoneWas !== null) s13.phone.enabled = phoneWas; root.removeEventListener('keydown', key, true); u.el.classList.remove('on'); setTimeout(() => { u.el.style.display = 'none'; }, 260); openNow = null; resolve(); };
      const move = (dt, ds) => {
        if (dt) { tab = (tab + dt + LINES.length) % LINES.length; if (!shown(LINES[tab])) tab = (tab + dt + LINES.length) % LINES.length; sel = Math.max(0, LINES[tab].items.findIndex(i => i.id === G.fitted(LINES[tab].id))); }
        if (ds) sel = (sel + ds + LINES[tab].items.length) % LINES[tab].items.length;
        draw();
      };
      const key = e => {
        e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat && !/Arrow|Key[WASD]/.test(e.code)) return;
        const k = e.code;
        if (k === 'ArrowUp' || k === 'KeyW') move(0, -1); else if (k === 'ArrowDown' || k === 'KeyS') move(0, 1);
        else if (k === 'ArrowLeft' || k === 'KeyA') move(-1, 0); else if (k === 'ArrowRight' || k === 'KeyD') move(1, 0);
        else if (k === 'KeyE' || k === 'Enter' || k === 'NumpadEnter' || k === 'Space') act();
        else if (k === 'Escape' || k === 'Backspace' || k === 'KeyQ' || k === 'Tab') close();
      };
      root.addEventListener('keydown', key, true);
      u.el.onclick = e => { const t = e.target.closest('[data-t]'), i = e.target.closest('[data-i]'); if (t) { tab = +t.dataset.t; sel = 0; draw(); } else if (i) { if (+i.dataset.i === sel) act(); else { sel = +i.dataset.i; draw(); } } else if (e.target === u.el) close(); };
      const pad = () => {
        if (!openNow) return;
        const gp = [...((root.navigator.getGamepads && root.navigator.getGamepads()) || [])].find(p => p && p.connected);
        if (gp) { const b = i => !!(gp.buttons[i] && gp.buttons[i].pressed), now = { u: b(12), d: b(13), l: b(14), r: b(15), a: b(0), b: b(1) };
          if (padWas.seen) { if (now.u && !padWas.u) move(0, -1); if (now.d && !padWas.d) move(0, 1); if (now.l && !padWas.l) move(-1, 0); if (now.r && !padWas.r) move(1, 0); if (now.a && !padWas.a) act(); if (now.b && !padWas.b) { close(); return; } }
          padWas = Object.assign(now, { seen: true }); }
        requestAnimationFrame(pad);
      };
      requestAnimationFrame(pad);
      sel = Math.max(0, LINES[0].items.findIndex(i => i.id === G.fitted('tyres')));
      u.el.style.display = ''; draw(); requestAnimationFrame(() => u.el.classList.add('on'));
    }));
  }
})(typeof window !== 'undefined' ? window : globalThis);
