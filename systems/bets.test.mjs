// node systems/bets.test.mjs : the Friday race bets (bets.js) as data, and that it stays out of the way where it should.
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import assert from 'node:assert/strict'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), read = f => fs.readFileSync(path.join(here, f), 'utf8');
let pass = 0; const ok = (name, fn) => { fn(); pass++; console.log('ok  ', name); };

const ctx = vm.createContext({ console }); ctx.window = ctx;
vm.runInContext(read('sign13.js') + read('friday.js') + read('dialogue-friday.js') + read('dialogue-friday-two.js') + read('bets.js'), ctx);
const B = ctx.Sign13Bets, D = ctx.Sign13Data;

ok('one bet for each of Friday\'s four races, on its race step', () => {
  assert.deepEqual(Object.keys(B.data).sort(), ['aries', 'gemini', 'keep-up', 'race-home']);
  for (const id of Object.keys(B.data)) { const s = D.missions.friday.find(s => s.id === id); assert(s && s.mode === 'race', id); }
});
ok('every bet says its stakes, both replies and both outcomes', () => {
  for (const [id, b] of Object.entries(B.data)) {
    assert(b.offer && b.who, id); assert.equal(b.terms.length, 2, id);
    for (const k of ['take', 'pass']) { assert.equal(b[k].length, 2, id + k); assert.equal(b[k][0][0], 'ELI', id + k); }
    for (const k of ['won', 'lost']) { const o = b[k]; assert(o.note && typeof o.net === 'number', id + k); assert(o.say || o.texts, id + k + ' changes nothing'); }
  }
});
ok('the house rules: short lines, no forbidden words, known speakers and contacts', () => {
  const lines = [];
  for (const b of Object.values(B.data)) {
    lines.push(b.offer, ...b.take.map(l => l[1]), ...b.pass.map(l => l[1]));
    for (const k of ['won', 'lost']) { lines.push(...(b[k].say || []).map(l => l[1]), ...(b[k].texts || []).map(l => l[1])); }
    for (const k of ['won', 'lost']) for (const [from] of b[k].texts || []) assert(D.contacts.some(c => c.id === from), from);
  }
  for (const l of lines) { assert(l.length <= 90, l); assert(!/\b(zodiac|sign|horoscope|club|aries|gemini|virgo)\b/i.test(l), l); }
});
ok('the outcome lines use only people already in that race\'s talk (no new speaker)', () => {
  const ids = { aries: 'aries', gemini: 'gemini' };
  for (const [step, road] of Object.entries(ids)) {
    const T = D.road[road], who = new Set([...(T.grid || []), ...(T.won || []), ...(T.lost || []), ...(T.after || [])].map(l => l.who));
    for (const k of ['won', 'lost']) for (const [w] of B.data[step][k].say || []) assert(who.has(w), step + ': ' + w);
  }
});
ok('opened outside a race page (or in node) it hooks nothing', () => {
  assert.equal(typeof ctx.advance, 'undefined'); assert.equal(B.status('aries'), null); assert.equal(B.net(), 0);
});
console.log('\nall ' + pass + ' passed');
