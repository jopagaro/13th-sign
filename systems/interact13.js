/* The 13th Sign · E on things and people for a short reaction (fun-reactions, 24 Dec 2026). window.Interact13
 *
 * Walk up to a spot, the prompt says "E  <label>", press E: one line comes up in a small box above the prompt (Eli's thought, or the
 * person's own line) and goes by itself. It never blocks: Sign13.busy stays false, the player keeps walking, a dialogue or cutscene
 * hides it at once. Press E again on the same spot for its next line. The lines are data (systems/reactions-friday.js).
 *
 * A page (or a glue file packed after it) does three things:
 *   Interact13.mount(stageEl, { accent: '#c9a24a', who: name => person|null, onBark: (who, ms) => {}, ctx: c => {} })   once, after its HUD exists
 *   Interact13.load(Interact13Data.friday.<page>)       the spots for this page (or Interact13.add([...]) for your own)
 *   Interact13.tick({ scene, x, y, z, h, free })        every frame. free: false whenever the page has its own E action showing or
 *                                                       is in a talk / car / cutscene; then no prompt is shown and E is left alone.
 *   Optional: Interact13.canUse = () => bool, checked at the key press as well.
 *
 * A spot: { id, scene, at: [x, y] | person: 'NAME' (resolved by mount's who()), z, r (1.6), label, steps: ['hall', ...],
 *           when: ctx => bool (whole spot), lines: [ variant, ... ], use: ctx => void (called after the line, e.g. for a collectable) }
 * A variant: 'text' (Eli thinks it) | { who: 'DOORMAN', text: 'line' | ['line one', 'line two'], when: ctx => bool }
 *   Variants with a `when` that holds replace the plain ones (lines that change after a race won, after Siberia, at night...).
 *   Presses go round the chosen variants in order.
 * ctx: { step, scene, flag(name), won(id) (true/false/undefined for 'race'|'aries'|'gemini'|'home'), night, count (presses on this spot) }
 *   plus whatever mount's ctx(c) adds (page facts, e.g. c.veraGone on Altair One).
 */
(function (root) {
  'use strict';
  const I = root.Interact13 = root.Interact13 || {};
  const S = () => root.Sign13;
  const spots = [];
  const presses = {};
  let host = null, tipEl = null, boxEl = null, opts = {}, last = null, target = null, free = false;
  let bark = null;                 // { spot, parts: [[who, text]...], i, until }
  const now = () => (root.performance ? root.performance.now() : Date.now());

  I.spots = spots;
  I.canUse = null;

  I.ctx = function (spot) {
    const s = S(), step = s && s.mission && s.mission.step ? (s.mission.step() || {}).id || '' : '';
    const flag = n => (s && s.flag ? s.flag(n) : undefined);
    const W = { race: 'race.won', keepup: 'race.won', aries: 'aries.won', gemini: 'gemini.won', home: 'home.won' };
    const won = k => { const v = flag(W[k] || (k + '.won')); return v === undefined || v === null ? undefined : v === 1 || v === true; };
    let night = false; try { night = !!(s && s.time && s.time.isNight()); } catch (e) { /* no clock */ }
    const c = { step, scene: last && last.scene, flag, won, night, count: spot ? presses[spot.id] || 0 : 0, S: s };
    if (opts.ctx) { try { opts.ctx(c); } catch (e) { /* page facts are optional */ } }
    return c;
  };

  I.add = function (list, defaults) { for (const sp of list || []) spots.push(Object.assign({ r: 1.6 }, defaults || {}, sp)); return spots.length; };
  // a page's own list: replaces what an earlier load() put in, keeps spots other files add()ed (systems/signs.js)
  I.load = function (list) { for (let i = spots.length - 1; i >= 0; i--) if (spots[i]._page) spots.splice(i, 1); return I.add(list, { _page: 1 }); };
  I.remove = function (id) { for (let i = spots.length - 1; i >= 0; i--) if (spots[i].id === id) spots.splice(i, 1); };

  I.mount = function (el, o) {
    opts = o || {};
    if (host) return host;
    const doc = root.document; if (!doc) return null;
    el = el || doc.getElementById('stage') || doc.body;
    const a = opts.accent || '#c9a24a';
    host = doc.createElement('div'); host.id = 'interact13';
    host.innerHTML = '<style>#interact13{position:absolute;inset:0;pointer-events:none;z-index:38;font-family:Georgia,"Times New Roman",serif;color:#eadfc4;text-shadow:0 1px 3px #000}' +
      '#interact13>.t{position:absolute;left:0;right:0;bottom:15%;text-align:center;font-size:clamp(11px,1.2vw,17px);letter-spacing:.18em;text-transform:uppercase;opacity:0;transition:opacity .15s}' +
      '#interact13>.t b{display:inline-block;min-width:1.5em;margin-right:.7em;padding:.15em .35em;border:1px solid ' + a + ';border-radius:.3em;color:' + a + ';letter-spacing:0;font-family:Helvetica,Arial,sans-serif;font-weight:normal}' +
      '#interact13>.s{position:absolute;left:50%;bottom:21%;transform:translateX(-50%);max-width:62%;padding:.6em 1.3em .7em;background:rgba(8,12,26,.8);border:1px solid ' + a + '99;border-radius:.4em;text-align:center;opacity:0;transition:opacity .2s;font-size:clamp(12px,1.3vw,19px);line-height:1.35}' +
      '#interact13>.s b{display:block;font-size:.64em;letter-spacing:.2em;color:' + a + ';font-weight:normal;margin-bottom:.2em}' +
      '#interact13>.s.eli span{font-style:italic}</style><div class="t"></div><div class="s"><b></b><span></span></div>';
    el.appendChild(host);
    tipEl = host.querySelector('.t'); boxEl = host.querySelector('.s');
    root.addEventListener('keydown', e => { if (e.code === 'KeyE' && !e.repeat && I.use()) e.preventDefault(); });
    const s = S();
    if (s && s.input && s.input.on) s.input.on('advance', () => { if (s.input.device === 'pad') I.use(); });
    return host;
  };

  const where = sp => {
    if (sp.person) { const p = opts.who && opts.who(sp.person); if (!p || p.gone || p.off) return null; return [p.x, p.y, p.z || 0]; }
    if (typeof sp.at === 'function') return sp.at();
    return sp.at ? [sp.at[0], sp.at[1], sp.z === undefined ? null : sp.z] : null;
  };
  const wrap = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };

  function pick(p) {
    const c = I.ctx();
    let best = null, bs = 1e9;
    for (const sp of spots) {
      if (sp.scene && sp.scene !== p.scene) continue;
      if (sp.steps && sp.steps.indexOf(c.step) < 0) continue;
      if (sp.when) { try { if (!sp.when(c)) continue; } catch (e) { continue; } }
      const q = where(sp); if (!q) continue;
      const pz = p.z || 0;
      if (q[2] !== null && q[2] !== undefined && Math.abs(pz - q[2]) > (sp.dz || 1.3)) continue;
      const dx = q[0] - p.x, dy = q[1] - p.y, d = Math.hypot(dx, dy);
      if (d > sp.r) continue;
      const ang = p.h === undefined ? 0 : Math.abs(wrap(Math.atan2(dx, dy) - p.h));
      if (d > .8 && ang > (sp.cone || 1.35)) continue;          // roughly in front of him
      const sc = d * (1 + ang);
      if (sc < bs) { bs = sc; best = sp; }
    }
    return best;
  }

  function choose(sp) {
    const c = I.ctx(sp), all = sp.lines || [];
    const ok = v => { if (!v || typeof v !== 'object' || !v.when) return false; try { return !!v.when(c); } catch (e) { return false; } };
    let pool = all.filter(ok);
    if (!pool.length) pool = all.filter(v => typeof v === 'string' || !v.when);
    if (!pool.length) return null;
    const v = pool[(presses[sp.id] || 0) % pool.length];
    const who = typeof v === 'string' ? 'ELI' : (v.who || 'ELI');
    const text = typeof v === 'string' ? v : v.text;
    return (Array.isArray(text) ? text : [text]).map(t => [who, t]);
  }

  function show(part) {
    const [who, text] = part;
    boxEl.querySelector('b').textContent = who === 'ELI' ? 'ELI' : who;
    boxEl.querySelector('span').textContent = text;
    boxEl.classList.toggle('eli', who === 'ELI');
    boxEl.style.opacity = 1;
    const ms = Math.max(2100, 1100 + text.length * 62);
    bark.until = now() + ms;
    if (opts.onBark) { try { opts.onBark(who, ms); } catch (e) { /* page's business */ } }
    else if (root.People && root.People.say && who !== 'ELI') { try { root.People.say(who, ms); } catch (e) { /* no mouths here */ } }
  }

  I.bark = function (who, text, spot) { if (!host) return; bark = { spot: spot || null, parts: [[who, text]], i: 0, until: 0 }; show(bark.parts[0]); };

  I.use = function () {
    if (!host || !free || !target) return false;
    const s = S();
    if (s && (s.busy || (s.cutscene && s.cutscene.active) || (s.dialogue && s.dialogue.active))) return false;
    if (I.canUse && !I.canUse()) return false;
    const sp = target, parts = choose(sp);
    if (!parts) return false;
    bark = { spot: sp, parts, i: 0, until: 0 };
    show(parts[0]);
    presses[sp.id] = (presses[sp.id] || 0) + 1;
    I.count = (I.count || 0) + 1;
    if (sp.use) { try { sp.use(I.ctx(sp)); } catch (e) { /* keep going */ } }
    return true;
  };

  I.tick = function (p) {
    if (!host || !p) return null;
    last = p;
    const s = S(), hush = !!(s && (s.busy || (s.cutscene && s.cutscene.active) || (s.dialogue && s.dialogue.active)));   // walk-and-talks keep busy false
    free = !!p.free && !hush;
    // the line on screen
    if (bark) {
      if (hush) { bark = null; boxEl.style.opacity = 0; }
      else if (now() > bark.until) { bark.i++; if (bark.i < bark.parts.length) show(bark.parts[bark.i]); else { bark = null; boxEl.style.opacity = 0; } }
      else if (bark.spot) {   // walked well away: let it go
        const q = where(bark.spot);
        if (q && Math.hypot(q[0] - p.x, q[1] - p.y) > bark.spot.r + 4) { bark = null; boxEl.style.opacity = 0; }
      }
    }
    target = free ? pick(p) : null;
    const showTip = !!target && !(bark && bark.spot === target);
    if (showTip) {
      const key = (s && s.input && s.input.device === 'pad') ? 'A' : 'E';
      const h = '<b>' + key + '</b>' + (target.label || 'Look');
      if (tipEl.dataset.h !== h) { tipEl.dataset.h = h; tipEl.innerHTML = h; }
    }
    tipEl.style.opacity = showTip ? 1 : 0;
    return target;
  };

  I.hide = function () { free = false; target = null; if (tipEl) tipEl.style.opacity = 0; if (boxEl) boxEl.style.opacity = 0; bark = null; };
  I.target = () => target;
})(typeof window !== 'undefined' ? window : globalThis);
