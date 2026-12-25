// node systems/interact13.test.mjs : the E-reaction spots (interact13.js + reactions-friday.js): data rules and line choice
import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url'; import path from 'node:path';
const here = path.dirname(fileURLToPath(import.meta.url)), require = createRequire(import.meta.url);
let flags = {}, step = 'hall';
globalThis.window = globalThis;
globalThis.Sign13 = { busy: false, flag: n => flags[n], mission: { step: () => ({ id: step }) }, time: { isNight: () => step !== 'hall' }, input: { device: 'keys', on() {} }, dialogue: { active: false }, cutscene: { active: false } };
const el = () => ({ style: {}, dataset: {}, classList: { toggle() {} }, textContent: '', innerHTML: '', querySelector: () => box, appendChild() {} });
const box = el(); let shown = '';
box.querySelector = sel => sel === 'span' ? { set textContent(v) { shown = v; } } : { textContent: '' };
globalThis.document = { createElement: () => ({ style: {}, innerHTML: '', querySelector: () => box }), getElementById: () => el(), body: el() };
globalThis.addEventListener = () => {};
require(path.join(here, 'interact13.js')); require(path.join(here, 'reactions-friday.js'));
const I = globalThis.Interact13, D = globalThis.Interact13Data.friday;
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } };
// data: unique ids, every variant has words, short lines, the words nobody says (writing/VOICE.md)
const ids = new Set(); let n = 0;
for (const page in D) for (const s of D[page]) {
  n++; ok(!ids.has(s.id), 'unique id ' + s.id); ids.add(s.id);
  ok(s.scene && (s.at || s.person) && s.label, 'spot fields ' + s.id);
  ok(!/\b(zodiac|signs?|horoscope|club)\b/i.test(s.label), 'label words ' + s.id);
  for (const v of s.lines) {
    const t = typeof v === 'string' ? [v] : [].concat(v.text);
    for (const x of t) { ok(typeof x === 'string' && x.length <= 110, 'line length ' + s.id + ': ' + x); ok(!/\b(zodiac|signs?|horoscope|club|clubs)\b/i.test(x), 'banned word ' + s.id + ': ' + x); }
  }
}
ok(n >= 30, 'at least 30 spots (' + n + ')');
// choice: in reach and in front only; a `when` variant replaces the plain ones; presses go round
I.mount(null, { who: k => k === 'ink_shirt' ? { x: -1.35, y: 15.75 } : null }); I.load(D.siberia);
step = 'siberia';
ok(I.tick({ scene: 'siberia', x: -1.35, y: 14.6, h: 0, free: true }) && I.target().id === 'sb-ink', 'person in reach is the target');
ok(I.tick({ scene: 'siberia', x: -1.35, y: 14.6, h: Math.PI, free: true }) === null, 'behind him: no target');
ok(I.tick({ scene: 'siberia', x: -1.35, y: 14.6, h: 0, free: false }) === null && !I.use(), 'not free: no target, E left alone');
I.tick({ scene: 'siberia', x: -1.35, y: 14.6, h: 0, free: true }); ok(I.use() && /front/.test(shown), 'plain line before Gemma'); flags['dlg.siberia-gemma'] = 1;
 I.tick({ scene: 'siberia', x: -1.35, y: 14.6, h: 0, free: true }); ok(I.use() && /Marcus/.test(shown), 'after Gemma, before the docks');
step = 'going-home'; flags['gemini.won'] = 1;
I.tick({ scene: 'siberia', x: -1.35, y: 14.6, h: 0, free: true }); ok(I.use() && /beat Aria/.test(shown), 'won line after the docks');
Sign13.busy = true; ok(!I.use(), 'busy: E is the dialogue\'s'); Sign13.busy = false;
I.add([{ id: 'extra', scene: 'siberia', at: [0, 0], r: 1, label: 'x', lines: ['a'] }]); I.load(D.siberia);
ok(I.spots.some(s => s.id === 'extra'), 'load() keeps spots another file added');
console.log(fails ? fails + ' failed' : 'interact13: all passed (' + n + ' spots)'); process.exit(fails ? 1 : 0);
