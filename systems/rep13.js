/* rep13.js · The 13th Sign · reputation by group (mischief, 24 Dec 2026; groups and words from docs/design/WEEKEND-PLAY.md §7). window.Rep13
 *
 * Six groups, each a level from -2 to +3 kept as a Sign13 flag (`rep.<group>`, as the spec names it), moved in points underneath
 * (`rep.pts.<group>`, ten points to a level, so a small thing counts for a little), plus demerits (`play.demerits`, §5.1) and the last few
 * reasons (`rep.log`). Reputation never changes the story: it changes greetings, prices, doors and offers (§7.2; those belong to the pages).
 *
 *   Rep13.get(group) → level -2..3 · Rep13.points(group) · Rep13.add(group, points, why) · Rep13.set(group, level)
 *   Rep13.tier(group) → { level, label (the spec's word for it), value (points) } · Rep13.word(group)
 *   Rep13.groupOf(name) → 'tripp' → 'carrow', 'donnelly' → 'staff' (null for people in no group) · old names: 'regents' → 'carrow'
 *   Rep13.mood(name | group) → 'warm' (+2 and up) | 'easy' | 'cool' (-1) | 'cold' (-2)
 *   Rep13.bark(group | 'play-greet-…', who?) → a line from Sign13Data.barks['play-greet-<group>'] that fits the level (min/max), or null
 *   Rep13.greet(name) → that line's text for whoever he is passing, else a fallback draft (GREET), or ''
 *   Rep13.price(base, name | group) → base by mood (warm -10 %, cool +10 %, cold +25 %), rounded to a dollar
 *   Rep13.demerit(n, why) · Rep13.demerits() · Rep13.clearDemerits() (Ashby's notebook) · Rep13.on(fn) (fn(group, level, delta, why)) · Rep13.log() · Rep13.label() (phone13's Records row)
 * Phone: Menu → "Standing" (Sign13.phone.screens.rep): one word per group, never a number (§7); up/down picks one and shows who they are
 *   and the last reason; one more down is "Pockets" (Mischief13.pockets()) and the cash. One menu row for both.
 * Works in node with no Sign13 (its own store), for the tests.
 */
(function (root) {
  'use strict';
  if (root.Rep13 && root.Rep13._v) return;
  // the spec's tier words, -2 .. +3
  const GROUPS = [
    { id: 'crew', name: 'The crew', who: 'Charlie, Julian, Sebastian, Darius, Theo, North Hall', words: ['That guy', 'Theo\u2019s roommate', 'The new one', 'Ours', 'One of us', 'The one with the 911'] },
    { id: 'carrow', name: 'Carrow', who: 'The Regents: Tripp, Brooks, Hollis, Fitz', words: ['A problem', 'Elliot', 'Elliot', 'Elliot, actually', 'Ophiuchus', 'Eli'] },
    { id: 'staff', name: 'The staff', who: 'Masters, prefects, Mr. Briggs', words: ['Known to us', 'Mr. Ophiuchus', 'The new boy', 'Mr. Ophiuchus', 'Promising', 'A credit to the house'] },
    { id: 'scholarship', name: 'Scholarship', who: 'Neil, Annie, Simon', words: ['One of them', 'Another one', 'New', 'All right', 'Decent', 'Not like them'] },
    { id: 'riders', name: 'Siberia riders', who: 'Gemma\u2019s crowd, Marcus, the door', words: ['Car guy', 'Aria\u2019s', 'Who?', 'Gemma\u2019s friend', 'Rides', 'Family'] },
    { id: 'altair', name: 'The Altair set', who: 'The door, the valets, the parents at Bianca\u2019s', words: ['Whose is he?', 'The tape deck', 'Vera\u2019s', 'Aria\u2019s', 'Fun', 'One of ours'] }
  ];
  const IDS = GROUPS.map(g => g.id);
  const ALIAS = { regents: 'carrow', regent: 'carrow', school: null, jocks: null, whitcombe: null, students: null };
  const PER = 10, LO = -2, HI = 3;
  // who belongs where (lower case, as the cast's look names: 'tripp_night' is Tripp). Girls, the twelve and the clubs are never fought (§5)
  const WHO = {
    charlie: 'crew', theo: 'crew', darius: 'crew', sebastian: 'crew', julian: 'crew', wes: 'crew', nico: 'crew', miles: 'crew',
    tripp: 'carrow', brooks: 'carrow', fitz: 'carrow', hollis: 'carrow',
    ashby: 'staff', sloane: 'staff', hattie: 'staff', pembroke: 'staff', caldwell: 'staff', briggs: 'staff', donnelly: 'staff', finch: 'staff', hargreaves: 'staff',
    sinclair: 'staff', benedict: 'staff', thackeray: 'staff', fennimore: 'staff', rook: 'staff', dobbs: 'staff',
    neil: 'scholarship', annie: 'scholarship', simon: 'scholarship',
    marcus: 'riders', gemma: 'riders', yuri: 'riders',
    doorman: 'altair', valet: 'altair', bianca: 'altair'
  };
  // fallback greetings when play-design's barks are not on the page (drafts; the real ones are Sign13Data.barks['play-greet-*'])
  const GREET = {
    crew: { warm: ['There he is.'], cool: ['Oh. You.'], cold: ['We\u2019re not doing this today.'] },
    carrow: { any: ['Elliot.'], cold: ['Not here, Elliot.'] },
    staff: { any: ['Mr. Ophiuchus.'], cold: ['Mr. Ophiuchus. I have a list.'] },
    scholarship: {}, riders: { warm: ['Porsche.'] }, altair: {}
  };
  const store = {};                                  // node, or a page with no Sign13
  const S13 = () => root.Sign13;
  const flag = (k, v) => { const S = S13(); if (S && S.flag) return v === undefined ? S.flag(k) : S.flag(k, v); if (v === undefined) return store[k]; store[k] = v; return v; };
  const ears = [];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const norm = n => String(n || '').toLowerCase().replace(/^(mr|mrs|miss|ms|coach|father)\.?\s+/, '').replace(/_(night|tux|shirt|day)$/, '').trim();
  const gid = g => { g = norm(g); if (IDS.indexOf(g) >= 0) return g; return g in ALIAS ? ALIAS[g] : null; };

  const points = g => { g = gid(g); if (!g) return 0; const p = flag('rep.pts.' + g); if (p !== undefined && p !== null) return +p || 0; return (+flag('rep.' + g) || 0) * PER; };
  const get = g => { g = gid(g); if (!g) return 0; return clamp(Math.trunc(points(g) / PER) || 0, LO, HI); };   // a whole level must be earned
  function setPts(g, p) { p = clamp(Math.round(p), LO * PER, HI * PER); flag('rep.pts.' + g, p); flag('rep.' + g, clamp(Math.trunc(p / PER) || 0, LO, HI)); return p; }
  function set(g, level) { g = gid(g); if (!g) return 0; setPts(g, level * PER); return get(g); }
  function add(g, n, why) {
    g = gid(g); if (!g || !n) return g ? get(g) : 0;
    const l0 = get(g); setPts(g, points(g) + n); const l = get(g);
    const L = (flag('rep.log') || []).slice(-7); L.push([g, n, why || '']); flag('rep.log', L);
    for (const f of ears) { try { f(g, l, l - l0, why || '', n); } catch (e) { /* a listener's business */ } }
    if (typeof root.dispatchEvent === 'function' && typeof CustomEvent === 'function') try { root.dispatchEvent(new CustomEvent('rep13', { detail: { group: g, level: l, points: n, why } })); } catch (e) { /* old engine */ }
    return l;
  }
  function tier(g) { g = gid(g) || 'crew'; const l = get(g), G = GROUPS[IDS.indexOf(g)]; return { level: l, label: G.words[l - LO], value: points(g) }; }
  const word = g => tier(g).label;
  const groupOf = name => { const n = norm(name); if (IDS.indexOf(n) >= 0) return n; if (n in ALIAS) return ALIAS[n]; return WHO[n] || null; };
  function mood(name) { const g = groupOf(name) || gid(name); if (!g) return 'easy'; const l = get(g); return l >= 2 ? 'warm' : l >= 0 ? 'easy' : l === -1 ? 'cool' : 'cold'; }
  // play-design's barks: Sign13Data.barks['play-greet-crew'] = [{ who, text, min, max }]
  function bark(g, who) {
    const key = /^play-/.test(g) ? g : 'play-greet-' + g, D = root.Sign13Data, B = D && D.barks && D.barks[key];
    const list = Array.isArray(B) ? B : B && B.barks; if (!list || !list.length) return null;
    const grp = key.replace('play-greet-', ''), l = IDS.indexOf(grp) >= 0 ? get(grp) : 0, w = who && norm(who);
    const fit = list.filter(b => (b.min === undefined || l >= b.min) && (b.max === undefined || l <= b.max) && (!w || !b.who || norm(b.who) === w));
    return fit.length ? fit[Math.floor(Math.random() * fit.length)] : null;
  }
  function greet(name, n) {
    const g = groupOf(name); if (!g) return '';
    const b = bark(g, name); if (b) return b.text;
    const pools = GREET[g] || {}, m = mood(g), list = pools[m] || pools.any || [];
    return list.length ? list[(n === undefined ? Math.floor(Math.random() * list.length) : n) % list.length] : '';
  }
  const pick = (name, pools, n) => { const m = mood(name), list = pools[m] || pools.any || pools.easy || []; return list.length ? list[(n === undefined ? Math.floor(Math.random() * list.length) : n) % list.length] : ''; };
  function price(base, name) { const m = mood(name), k = m === 'warm' ? .9 : m === 'cool' ? 1.1 : m === 'cold' ? 1.25 : 1; return Math.max(1, Math.round(base * k)); }
  // only staff and prefects give demerits (§5.1); each one costs the staff half a level
  function demerit(n, why) { n = n || 1; const d = (+flag('play.demerits') || 0) + n; flag('play.demerits', d); add('staff', -5 * n, why || 'A demerit'); return d; }
  const demerits = () => +flag('play.demerits') || 0;
  const clearDemerits = () => { flag('play.demerits', 0); };
  const label = () => word('crew');

  // ------------------------------------------------------------ the phone's page (as systems/signs.js does it)
  const BAR = ['..####..', '.#....#.', '#..##..#', '#.#..#.#', '#.#..#.#', '#..##..#', '.#....#.', '..####..'];
  function phone() {
    const S = S13(); if (!S || !S.phone || S.phone._rep) return; const P = S.phone; P._rep = 1;
    const items = P.items;
    P.items = function () {
      const sc = P.screen(), r = items.apply(P, arguments);
      if (sc && sc.name === 'menu' && !r.some(x => x.id === 'rep')) { const i = r.findIndex(x => x.id === 'save'); r.splice(i < 0 ? r.length : i, 0, { id: 'rep', label: 'Standing', glyph: BAR }); }
      if (sc && sc.name === 'rep') return GROUPS.concat([{ id: 'pockets', name: 'Pockets' }]);
      return r;
    };
    if (P.screens) P.screens.rep = draw;
  }
  const pockets = () => { const M = root.Mischief13; try { return M && M.pockets ? M.pockets() : []; } catch (e) { return []; } };
  function drawPockets(L) {
    const { text, titleBar, softKeys, wrap, COL, LW } = L, list = pockets();
    titleBar('Pockets');
    let y = 27;
    if (!list.length) text('Nothing worth mentioning.', LW / 2, 60, COL.dim, { align: 'center' });
    for (const it of list.slice(0, 5)) {
      text(it.name + (it.n > 1 ? ' \u00d7' + it.n : ''), 6, y, COL.goldHi, { bold: true }); y += 9;
      wrap(it.text || '', LW - 12).slice(0, 1).forEach(l => { text(l, 8, y, COL.dim); y += 10; });
    }
    const M = root.Mischief13, c = M && M.cash ? M.cash() : 0, F = root.Money13;
    text(F && F.fmt ? F.fmt(c) : '$' + c, LW / 2, 125, COL.dim, { align: 'center' });
    softKeys('', 'Back');
  }
  function draw(L, sc) {
    const { rect, text, titleBar, softKeys, wrap, COL, LW } = L; sc.sel = Math.max(0, Math.min(GROUPS.length, sc.sel || 0));
    if (sc.sel === GROUPS.length) return drawPockets(L);
    titleBar('Standing');
    let y = 27;
    GROUPS.forEach((g, i) => {
      const t = tier(g.id), sel = i === sc.sel;
      if (sel) rect(3, y - 2, LW - 6, 11, COL.bar);
      text(g.name, 6, y, sel ? COL.goldHi : COL.text, { bold: sel });
      text(t.label, LW - 6, y, t.level < 0 ? '#e07a5a' : t.level > 0 ? COL.gold : COL.dim, { align: 'right' });
      y += 11;
    });
    const g = GROUPS[sc.sel], last = (flag('rep.log') || []).filter(e => e[0] === g.id).pop();
    rect(4, y, LW - 8, 1, COL.line); y += 4;
    wrap(last && last[2] ? last[2] : g.who, LW - 10).slice(0, 2).forEach(l => { text(l, 5, y, COL.dim); y += 9; });
    text('Demerits ' + demerits(), LW / 2, 125, demerits() ? '#e07a5a' : COL.dim, { align: 'center' });
    softKeys('', 'Back');
  }
  function boot() { phone(); }
  if (typeof document !== 'undefined') {
    const wait = () => { if (root.Sign13 && root.Sign13.phone) boot(); else setTimeout(wait, 300); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wait); else wait();
  }

  const Rep13 = root.Rep13 = { _v: 2, GROUPS, IDS, WHO, ALIAS, GREET, PER, get, points, set, add, tier, word, groupOf, mood, bark, greet, pick, price, demerit, demerits, clearDemerits, label,
    on: fn => { ears.push(fn); }, log: () => (flag('rep.log') || []).slice(), boot, _store: store, norm };
  if (typeof module !== 'undefined' && module.exports) module.exports = Rep13;
})(typeof window !== 'undefined' ? window : globalThis);
