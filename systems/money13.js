/* The 13th Sign · money13.js · one wallet for the weekend (economy, 24 Dec 2026).
 *
 * Eli's cash lives in the Sign13 save, flag `money` (whole dollars, 2006). Every system earns and spends through here:
 * bets (systems/bets.js keeps its own `bets.net` as before; the wallet takes the difference), the barman's water at Siberia
 * (systems/favours.js; $9, nothing when Yuri's friend), errands and jobs (activities), race purses and rematches (races13.js),
 * stealing and bribes (mischief), Naomi's garage (garage13.js).
 *
 *   Money13.balance()                 dollars now (START until anything has happened)
 *   Money13.earn(n, why)              +n, returns the new balance
 *   Money13.spend(n, why, {debt})     -n if he has it (or `debt: true`), returns true; otherwise false and nothing changes
 *   Money13.add(n, why)               signed change (bets use it: a lost bet can take him below zero, he owes it)
 *   Money13.canAfford(n), Money13.fmt(n) ('$1,240', '−$14'), Money13.ledger() (the last 30: [{ n, why, at }], newest last)
 *   Money13.sync()                    catch up with bets.net and the water (on load, after a bet, after a favour); returns the change
 *   Money13.on(fn)                    fn({ n, why, balance }) after every change; window event 'money13' too
 *   Money13.toast(text, sub)          a small slip at the top right (used for purses, buys, a stolen fiver)
 *
 * Flags: money, money.log (array), money.bets (the part of bets.net already in the wallet), money.water (1 once settled),
 *        money.earned, money.spent (running totals, for the phone's Stats).
 * Writing does not save by itself (as Sign13.flag): the page's next save carries it. Pass { save: true } to save at once.
 */
(function (root) {
  'use strict';
  if (root.Money13) return;

  const START = 340;          // spec §8: Eli starts Friday with $340 in cash (the gas card is his father's, for gas)
  const LOGN = 30;
  const S = () => root.Sign13 && root.Sign13.flag ? root.Sign13 : null;
  const listeners = [];
  const num = v => (typeof v === 'number' && isFinite(v)) ? v : null;

  function balance() { const s = S(); if (!s) return START; const v = num(s.flag('money')); return v === null ? START : v; }
  function fmt(n) {
    n = Math.round(+n || 0); const a = Math.abs(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (n < 0 ? '\u2212$' : '$') + a;
  }
  function add(n, why, opts) {
    n = Math.round(+n || 0); const s = S(); if (!s || !n) return balance();
    const b = balance() + n;
    s.flag('money', b);
    if (n > 0) s.flag('money.earned', (num(s.flag('money.earned')) || 0) + n); else s.flag('money.spent', (num(s.flag('money.spent')) || 0) - n);
    const log = Array.isArray(s.flag('money.log')) ? s.flag('money.log').slice(-(LOGN - 1)) : [];
    log.push({ n, why: String(why || ''), at: s.state ? s.state.clock : 0 }); s.flag('money.log', log);
    const ev = { n, why: String(why || ''), balance: b };
    for (const fn of listeners) { try { fn(ev); } catch (e) { /* a listener's problem */ } }
    try { if (root.dispatchEvent && root.CustomEvent) root.dispatchEvent(new root.CustomEvent('money13', { detail: ev })); } catch (e) { /* node */ }
    if (opts && opts.save && s.save) s.save();
    if (opts && opts.toast) toast((n > 0 ? '+' : '') + fmt(n), opts.toast === true ? why : opts.toast);
    return b;
  }
  const earn = (n, why, opts) => add(Math.abs(+n || 0), why, opts);
  function spend(n, why, opts) {
    n = Math.abs(Math.round(+n || 0)); if (!n) return true;
    if (!(opts && opts.debt) && balance() < n) return false;
    add(-n, why, opts); return true;
  }

  // ------------------------------------------------------------------ catching up with systems that keep their own count
  function sync() {
    const s = S(); if (!s) return 0; let ch = 0;
    // bets: bets.js keeps `bets.net` (the night's total); the wallet holds what it has already been paid of it
    const net = num(s.flag('bets.net')) || 0, paid = num(s.flag('money.bets')) || 0;
    if (net !== paid) { add(net - paid, net - paid > 0 ? 'Bets' : 'Bets owed'); s.flag('money.bets', net); ch += net - paid; }
    // the water for Marcus at Siberia: nine dollars, unless the doorman put it on the house (the jacket favour came first)
    const w = s.flag('fav.water'), j = s.flag('fav.jacket');
    if (!s.flag('money.water') && (w === 'fetched' || w === 'done' || w === 'paid')) {
      s.flag('money.water', 1);
      if (!(j === 'done' || j === 'paid')) { add(-9, 'A water for Marcus'); ch -= 9; }
    }
    return ch;
  }

  // ------------------------------------------------------------------ a slip at the top right, in the game's own HUD style
  let slip = null, slipT = 0;
  function toast(text, sub) {
    const doc = root.document; if (!doc || !doc.createElement || !doc.body) return;
    if (!slip) {
      const css = doc.createElement('style');
      css.textContent = '.m13t{position:fixed;right:2.2vw;top:9vh;z-index:2147482000;font:bold 15px Arial,sans-serif;pointer-events:none;opacity:0;transform:translateX(14px);transition:opacity .25s,transform .25s;min-width:190px}' +
        '.m13t.on{opacity:1;transform:none}.m13t b{display:block;background:#05070fe6;color:#f3d98a;letter-spacing:.2em;padding:7px 14px;box-shadow:0 0 0 1px rgba(201,162,74,.75)}' +
        '.m13t span{display:block;margin-top:3px;background:#e0f1eae8;color:#10243c;padding:6px 14px;font-weight:bold;font-size:13px}.m13t span:empty{display:none}';
      doc.head.appendChild(css);
      slip = doc.createElement('div'); slip.className = 'm13t'; slip.innerHTML = '<b></b><span></span>';
      (doc.getElementById('stage') || doc.body).appendChild(slip);
    }
    slip.firstChild.textContent = text; slip.lastChild.textContent = sub || '';
    slip.classList.add('on'); clearTimeout(slipT); slipT = setTimeout(() => slip.classList.remove('on'), 3200);
  }

  const M = root.Money13 = {
    START, balance, earn, spend, add, fmt, sync, toast,
    canAfford: n => balance() >= Math.abs(+n || 0),
    ledger() { const s = S(); return s && Array.isArray(s.flag('money.log')) ? s.flag('money.log').slice() : []; },
    totals() { const s = S(); return { earned: (s && num(s.flag('money.earned'))) || 0, spent: (s && num(s.flag('money.spent'))) || 0 }; },
    on(fn) { listeners.push(fn); }
  };

  // ------------------------------------------------------------------ wiring: catch up on load, after a bet's settle, after the water
  let hooked = false;
  function hook() {
    const s = S(); if (!s || hooked || !s.on) return hooked;
    hooked = true; s.on('load', sync); sync();
    return true;
  }
  function hookFavours() {
    const F = root.Sign13Favours; if (!F || !F.on || F._money13) return;
    F._money13 = 1; F.on((id, v) => { if (id === 'water' || id === 'jacket') sync(); });
  }
  hook(); hookFavours();
  if (root.setTimeout) root.setTimeout(() => { hook(); hookFavours(); }, 0);
  if (root.addEventListener) root.addEventListener('DOMContentLoaded', () => { hook(); hookFavours(); });
})(typeof window !== 'undefined' ? window : globalThis);
