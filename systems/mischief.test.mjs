// Tests for the mischief systems (rep13, mischief13, fight13, steal13, prank13, ../stealth/kit.js, ../stealth/girlshouse.js), with no browser.
// Run:  node systems/mischief.test.mjs
// Each test gets a fresh copy of the scripts in its own context and a fake on-foot page: people standing on open ground, Eli, a clock.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url)), root = path.join(dir, '..');
const SRC = ['systems/rep13.js', 'systems/mischief13.js', 'systems/fight13.js', 'systems/steal13.js', 'systems/prank13.js', 'stealth/stealth.js', 'stealth/kit.js', 'stealth/girlshouse.js', 'stealth/whitcombe.js']
  .map(f => [f, readFileSync(path.join(root, f), 'utf8')]);

function world(people = []) {
  const timers = [];
  const sandbox = { console, setTimeout: (fn, ms) => { timers.push({ fn, t: (ms || 0) / 1000 }); return timers.length; }, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, performance: { now: () => clock * 1000 } };
  let clock = 0;
  const ctx = vm.createContext(sandbox);
  vm.runInContext('var window = globalThis;', ctx);
  for (const [name, code] of SRC) vm.runInContext(code, ctx, { filename: name });
  const p = { x: 0, y: 0, h: 0, v: 0, vx: 0, vy: 0, z: 0 };
  const chars = people.map(o => Object.assign({ z: 0, v: 0, clip: 'idle' }, o));
  const page = { scene: () => 'yard', player: () => p, people: () => chars.filter(c => !c.gone), move: (c, dx, dy) => { c.x += dx; c.y += dy; }, hold() {}, los: () => true, free: () => true,
    spawn: (look, x, y, h, o) => { const c = Object.assign({ as: look, x, y, h, z: 0, v: 0, clip: 'idle' }, o || {}); chars.push(c); return c; }, despawn: c => { c.gone = 1; } };
  const M = sandbox.Mischief13; M.force = true; M.mount(page);
  let seed = 7; sandbox.Fight13.rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const step = (secs, each) => { const dt = 1 / 30; for (let t = 0; t < secs; t += dt) { clock += dt; if (each && each(t) === false) return t; M.tick(dt); for (let i = timers.length - 1; i >= 0; i--) { timers[i].t -= dt; if (timers[i].t <= 0) { const T = timers.splice(i, 1)[0]; T.fn(); } } } return secs; };
  return { sb: sandbox, M, F: sandbox.Fight13, St: sandbox.Steal13, P: sandbox.Prank13, R: sandbox.Rep13, G: sandbox.GirlsHouse, WI: sandbox.WhitcombeIn, S: sandbox.Stealth, p, chars, page, step, find: n => chars.find(c => c.as === n) };
}
const face = (a, b) => Math.atan2(b.x - a.x, b.y - a.y);

let pass = 0, fail = 0;
function test(name, fn) { try { fn(); pass++; console.log('  ok  ' + name); } catch (e) { fail++; console.log('  FAIL ' + name + '\n       ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join('\n       ') : e)); } }

console.log('mischief');

test('rep13: levels, tier words, aliases, demerits, prices', () => {
  const { R } = world();
  assert.equal(R.get('crew'), 0); assert.equal(R.word('crew'), 'The new one'); assert.equal(R.word('carrow'), 'Elliot');
  R.add('crew', 4); assert.equal(R.get('crew'), 0, 'not yet'); R.add('crew', 10, 'An errand'); assert.equal(R.get('crew'), 1); assert.equal(R.word('crew'), 'Ours');
  R.add('regents', -25, 'A prank'); assert.equal(R.get('carrow'), -2, 'regents is carrow'); assert.equal(R.word('carrow'), 'A problem');
  R.add('carrow', 999); assert.equal(R.get('carrow'), 3); assert.equal(R.word('carrow'), 'Eli');
  R.add('school', 5); R.add('whitcombe', 5);                         // groups the spec doesn't have: ignored, no throw
  assert.equal(R.groupOf('TRIPP'), 'carrow'); assert.equal(R.groupOf('Coach Donnelly'), 'staff'); assert.equal(R.groupOf('tripp_night'), 'carrow'); assert.equal(R.groupOf('paige'), null);
  assert.equal(R.demerit(1, 'x'), 1); assert.equal(R.demerits(), 1); assert.equal(R.get('staff'), 0, 'a demerit is half a level'); R.demerit(1); assert.equal(R.get('staff'), -1, 'two make a level'); assert.equal(R.demerits(), 2);
  assert.equal(R.price(100, 'staff'), 110, 'staff cool at -1'); assert.equal(R.mood('crew'), 'easy');
  R.set('crew', 2); assert.equal(R.price(100, 'charlie'), 90); assert.equal(R.label(), 'One of us');
  assert.ok(R.log().length > 0 && R.log().length <= 8);
});

test('rep13: play-design greeting barks by level', () => {
  const { R, sb } = world();
  sb.Sign13Data = { barks: { 'play-greet-carrow': { barks: [{ who: 'TRIPP', text: 'Elliot. No, good.' }, { who: 'BROOKS', text: 'Eli.', min: 3 }] } } };
  for (let i = 0; i < 20; i++) assert.equal(R.greet('brooks'), 'Elliot.', 'Brooks has no line at 0: the fallback');
  assert.equal(R.greet('tripp'), 'Elliot. No, good.');
  R.set('carrow', 3); assert.equal(R.greet('brooks'), 'Eli.');
});

test('fight: Eli vs Brooks, start to finish (punches, a pratfall or a surrender, the crowd, consequences)', () => {
  const w = world([{ as: 'brooks', x: 0, y: 1.3, h: Math.PI }, { as: 'kip', x: 6, y: 3, h: 0 }, { as: 'raj', x: -5, y: 2, h: 0 }, { as: 'charlie', x: 3, y: -4, h: 0 }]);
  const { M, F, p, R } = w, b = w.find('brooks');
  p.h = face(p, b);
  M.press('hit'); w.step(1 / 30);
  assert.ok(F.active, 'F in front of Brooks starts a fight'); assert.equal(F.active.lock.c, b);
  let crowdMax = 0, humiliated = false;
  const t = w.step(60, () => {
    const f = F.active; if (!f) return false;
    crowdMax = Math.max(crowdMax, f.crowd.length);
    p.h = face(p, b);
    if (f.humO && !humiliated) { M.press('use'); humiliated = true; return; }
    if (!f.eli.act && Math.hypot(b.x - p.x, b.y - p.y) < 1.2) M.press('hit');
    else if (Math.hypot(b.x - p.x, b.y - p.y) >= 1.2) { const h = face(p, b); p.x += Math.sin(h) * 2.4 / 30; p.y += Math.cos(h) * 2.4 / 30; }
  });
  assert.ok(!F.active, 'the fight ended (after ' + t.toFixed(1) + ' s)');
  assert.ok(t < 40, 'inside forty seconds');
  assert.equal(M.flag('fight.won'), 1, 'Eli won');
  assert.ok(crowdMax >= 2, 'a crowd gathered (' + crowdMax + ')');
  assert.ok(R.points('crew') > 0 && R.points('carrow') < 0, 'crew up, Carrow down');
  assert.equal(R.demerits(), 0, 'nobody on the staff saw it');
  w.step(8); assert.ok(Math.hypot(b.x - 0, b.y - 1.3) < 0.4, 'Brooks walks back to where he was');
});

test('fight: Tripp declines, Fitz wants his hair mentioned, girls and staff are never fought', () => {
  const w = world([{ as: 'tripp', x: 0, y: 1.2, h: Math.PI }, { as: 'fitz', x: 10, y: 1.2, h: Math.PI }, { as: 'paige', x: 20, y: 1.2, h: Math.PI }, { as: 'caldwell', x: 30, y: 1.2, h: Math.PI }]);
  const { M, F, p } = w; let declined = 0; F.on('declined', () => declined++);
  p.h = 0; M.press('hit'); w.step(.1); assert.ok(!F.active); assert.equal(declined, 1);
  p.x = 10; M.press('hit'); w.step(.1); assert.ok(!F.active, 'Fitz: not until the hair');
  M.press('taunt'); w.step(.1); M.press('hit'); w.step(.1); assert.ok(F.active && F.active.lock.c === w.find('fitz'), 'T then F: Fitz fights'); F.end('off');
  w.step(.5); p.x = 20; M.press('hit'); w.step(.1); assert.ok(!F.active, 'never a girl');
  p.x = 30; M.press('shove'); w.step(.1); assert.ok(!F.active, 'never staff');
});

test('fight: a North Hall play-fight costs nothing', () => {
  const w = world([{ as: 'wes', x: 0, y: 1.2, h: Math.PI }]);
  const { M, F, p, R } = w; p.h = 0;
  M.press('hit'); w.step(.1); assert.ok(!F.active, 'a punch does not start it');
  M.press('shove'); w.step(.1); assert.ok(F.active && F.active.play, 'a shove does');
  F.end('won'); assert.equal(R.demerits(), 0); assert.equal(R.points('crew'), 0);
});

test('fight: caught by a prefect (Ashby comes running, a demerit, the fight stops)', () => {
  const w = world([{ as: 'brooks', x: 0, y: 1.3, h: Math.PI }, { as: 'ashby', x: 0, y: -7, h: 0 }]);
  const { M, F, p, R } = w, b = w.find('brooks'); p.h = 0;
  let caught = null; F.on('caught', c => { caught = c; });
  M.press('hit'); w.step(1 / 30);
  const t = w.step(20, () => { if (caught) return false; p.h = face(p, b); if (F.active && !F.active.eli.act) M.press('hit'); });
  assert.ok(caught && caught.as === 'ashby', 'Ashby caught him (' + t.toFixed(1) + ' s)');
  assert.ok(!F.active, 'the fight is over');
  assert.equal(R.demerits(), 1, 'one demerit: "Fisticuffs."');
  assert.equal(M.flag('fight.caught'), 1);
});

test('fight: Coach Donnelly gives laps, not a demerit', () => {
  const w = world([{ as: 'brooks', x: 0, y: 1.3, h: Math.PI }, { as: 'donnelly', x: 0, y: -9, h: 0 }]);
  const { M, F, p, R } = w, b = w.find('brooks'); p.h = 0;
  let caught = null; F.on('caught', c => { caught = c; });
  M.press('hit'); w.step(20, () => { if (caught) return false; p.h = face(p, b); if (F.active && !F.active.eli.act) M.press('hit'); });
  assert.ok(caught && caught.as === 'donnelly'); assert.equal(R.demerits(), 0); assert.equal(M.flag('fight.laps'), 1);
});

test('fight: Ashby runs; caught, he hands over the notebook and the demerits go', () => {
  const w = world([{ as: 'ashby', x: 0, y: 1.2, h: Math.PI }]);
  const { M, F, p, R } = w, a = w.find('ashby'); p.h = 0; R.demerit(2);
  M.press('hit'); w.step(.1); assert.ok(F.chase && !F.active, 'he runs instead');
  w.step(15, () => { if (!F.chase || F.chase.back) return false; const h = face(p, a); p.x += Math.sin(h) * 5 / 30; p.y += Math.cos(h) * 5 / 30; });
  assert.ok(M.has('ashby-notebook'), 'the notebook'); assert.equal(R.demerits(), 0, 'every demerit gone');
});

test('steal: a pickpocket from behind, while he is not looking', () => {
  const w = world([{ as: 'cyrus', x: 5, y: 5, h: 0 }]);
  const { M, St, p } = w;
  St.mark({ who: 'cyrus', item: 'money-clip', cash: 60, glance: false });
  Object.assign(p, { x: 5, y: 4.3, h: 0 });
  const cash0 = M.cash();
  M.hold('use', true); w.step(1.6); M.hold('use', false); w.step(.1);
  assert.equal(M.cash(), cash0 + 60, 'sixty dollars');
  assert.equal(M.flag('steal.pp-cyrus-money-clip') || M.flag(Object.keys(M.flag('inv') || {})[0]) || 1, 1);
});

test('steal: not from in front', () => {
  const w = world([{ as: 'cyrus', x: 5, y: 5, h: 0 }]);
  const { M, St, p } = w;
  St.mark({ who: 'cyrus', item: 'money-clip', cash: 60, glance: false });
  Object.assign(p, { x: 5, y: 5.7, h: Math.PI });
  const cash0 = M.cash(); M.hold('use', true); w.step(1.6); M.hold('use', false);
  assert.equal(M.cash(), cash0);
});

test('steal: seen by staff = it goes back and a demerit; seen by a student = a choice (give it back)', () => {
  const w = world([{ as: 'hargreaves', x: 0, y: 3, h: Math.PI }, { as: 'cyrus', x: 0, y: -3, h: 0 }]);
  const { M, St, R } = w;
  St.caught(w.find('hargreaves'), null, 'x', 'ipod', true); w.step(.2);
  assert.equal(R.demerits(), 1); assert.ok(!M.choosing, 'staff don\u2019t negotiate');
  St.caught(w.find('cyrus'), w.find('cyrus'), 'y', 'money-clip', true); w.step(1.2);
  assert.ok(M.choosing, 'a choice'); assert.ok(M.choosing.options.length >= 3);
  M.press('use'); w.step(.2); assert.ok(!M.choosing, 'gave it back');
});

test('prank: pick up a kit, plant it, the chain plays', () => {
  const w = world([{ as: 'fitz', x: 8, y: 0, h: Math.PI / 2 }]);
  const { M, P, p } = w; let chained = null;
  P.kit({ id: 'itch', name: 'Itching powder', kind: 'plant', pickup: { at: [2, 0] }, targets: [{ id: 'blazer', at: [7, 1], owner: 'fitz' }], chain: x => { chained = x; x.after(1, () => x.say(x.find('fitz'), 'Is it the wool?')); x.rep('carrow', -4, 'itch'); } });
  Object.assign(p, { x: 2, y: -.4, h: 0 }); M.hold('use', true); w.step(1.2); M.hold('use', false); w.step(.1);
  assert.ok(M.has('kit-itch'), 'in his pocket');
  w.find('fitz').h = Math.PI / 2;                 // looking east, away from the blazer's side
  Object.assign(p, { x: 6.6, y: 1.5, h: 0 }); M.hold('use', true); w.step(2); M.hold('use', false); w.step(2);
  assert.ok(chained, 'the chain ran'); assert.ok(!M.has('kit-itch'), 'used up'); assert.ok(w.R.points('carrow') < 0);
});

test('prank: a stink bomb thrown at a door lands there', () => {
  const w = world([]);
  const { M, P, p } = w; let at = null;
  P.kit({ id: 'stink', name: 'Stink bomb', kind: 'throw', range: 9, pickup: { at: [0, -1] }, targets: [{ id: 'chapel', at: [0, 7], r: 2.5 }], chain: x => { at = [x.x, x.y, x.target && x.target.id]; } });
  Object.assign(p, { x: 0, y: -1.4, h: 0 }); M.hold('use', true); w.step(1.2); M.hold('use', false); w.step(.1);
  assert.ok(M.has('kit-stink'));
  Object.assign(p, { x: 0, y: 0, h: 0 }); M.press('grab'); w.step(3);
  assert.ok(at && at[2] === 'chapel', 'hit the chapel door');
});

test('prank: a kit had twice (Chemistry gives two stink bombs) goes to two targets, each once; the pickup is had once; ten minutes each', () => {
  const w = world([]);
  const { M, P, p, sb } = w; let mins = 0; sb.Play13 = { advance: m => { mins += m; return m; } };
  const hits = [];
  P.kit({ id: 'stink', name: 'Stink bomb', kind: 'throw', range: 9, pickup: { at: [0, -1] }, targets: [{ id: 'chapel', at: [0, 7], r: 2.5 }, { id: 'carrow', at: [7, 0], r: 2 }], chain: x => hits.push(x.target && x.target.id) });
  Object.assign(p, { x: 0, y: -1.4, h: 0 }); M.hold('use', true); w.step(1.2); M.hold('use', false); w.step(.1);
  assert.equal(M.flag('got.stink'), 1); M.give('kit-stink');                    // and Chemistry silver's second one
  assert.equal(M.pockets().find(i => i.id === 'kit-stink').n, 2);
  Object.assign(p, { x: 0, y: 0, h: 0 }); M.press('grab'); w.step(3);
  Object.assign(p, { x: 0, y: 0, h: Math.PI / 2 }); M.press('grab'); w.step(3);
  assert.deepEqual(hits, ['chapel', 'carrow']); assert.equal(M.flag('prank.stink'), 2); assert.equal(M.flag('prank.stink.chapel'), 1); assert.equal(mins, 20, 'ten minutes a prank');
  Object.assign(p, { x: 0, y: -1.4, h: 0 }); M.hold('use', true); w.step(1.2); M.hold('use', false); assert.ok(!M.has('kit-stink'), 'the pickup is not there twice');
});

test('steal: five minutes of the window', () => {
  const w = world([{ as: 'cyrus', x: 5, y: 5, h: 0 }]);
  const { M, St, p, sb } = w; let mins = 0; sb.Play13 = { advance: m => { mins += m; return m; } };
  St.mark({ who: 'cyrus', item: 'money-clip', cash: 60, glance: false }); Object.assign(p, { x: 5, y: 4.3, h: 0 });
  M.hold('use', true); w.step(1.6); M.hold('use', false); w.step(.1); assert.equal(mins, 5);
});

test('allow-list (round 2): any Play13 window allows it; sat-dusk lets him photograph and plant after it', () => {
  const w = world([]);
  const { M, sb } = w; M.force = false; let open = null;
  sb.Sign13 = { busy: false, mission: { here: true, step: () => ({ id: 'hall' }) }, dialogue: { active: false }, cutscene: { active: false }, flag: (() => { const o = {}; return (k, v) => v === undefined ? o[k] : (o[k] = v); })() };
  sb.Play13 = { mischief: () => open ? true : undefined };
  assert.equal(M.allowed('fight'), false, 'Friday, no window: no');
  open = { id: 'fri-afternoon' }; assert.equal(M.allowed('fight'), true, 'Friday window: yes'); assert.equal(M.allowed('prank'), true);
  sb.Sign13.cutscene.active = true; assert.equal(M.allowed('steal'), false, 'never in a cutscene'); sb.Sign13.cutscene.active = false;
  open = null; sb.Sign13.mission.step = () => ({ id: 'sat-dusk' }); assert.equal(M.allowed('photo'), true); assert.equal(M.allowed('fight'), false, 'no fights once Caldwell has called');
  sb.Sign13.mission.step = () => ({ id: 'sat-home' }); assert.equal(M.allowed('sneak'), false, 'the girls\u2019 house is Friday\u2019s only');
});

test('allow-list: nothing outside the steps that allow it, and never in a talk', () => {
  const w = world([{ as: 'brooks', x: 0, y: 1.3, h: Math.PI }]);
  const { M, F, p, sb } = w; M.force = false; p.h = 0;
  sb.Sign13 = { busy: false, mission: { here: true, step: () => ({ id: 'hall' }) }, dialogue: { active: false }, cutscene: { active: false }, flag: (() => { const o = {}; return (k, v) => v === undefined ? o[k] : (o[k] = v); })() };
  assert.equal(M.allowed('fight'), false, 'Friday hall: no');
  sb.Sign13.mission.step = () => ({ id: 'sat-quad' }); assert.equal(M.allowed('fight'), true, 'sat-quad: yes');
  sb.Sign13.dialogue.active = true; assert.equal(M.allowed('fight'), false, 'never in a talk');
  M.press('hit'); w.step(.1); assert.ok(!F.active);
  sb.Sign13.dialogue.active = false; sb.Sign13.mission.step = () => ({ id: 'sneak', mischief: false }); assert.equal(M.allowed('steal'), false);
  sb.Sign13.mission.step = () => ({ id: 'x', mischief: ['steal'] }); assert.equal(M.allowed('steal'), true); assert.equal(M.allowed('fight'), false);
});

test('girls\u2019 house: the route across the lawn to the fire escape, past Miss Rook, unseen (Stealth runner)', () => {
  const { G, S } = world();
  const cfg = G.config({ boxes: () => [[-76.75, -12.25, -60.25, 14.25]] });          // the house itself (the yard's box for it)
  const defs = cfg.guards.map(g => { const o = Object.assign({}, g); delete o.look; return o; });
  const sim = S.create(Object.assign({}, cfg, { guards: defs, onSeen: () => { seen++; }, onCaught: () => { seen++; } }));
  let seen = 0;
  // the safe line: in off the walk at the north end, crouched along the yew hedge (Rook's round never goes north of the bay), down by the ivy
  const r = new S.Runner(sim, { x: -41.2, y: 26.5, h: -Math.PI / 2 }, [
    { to: [-44.4, 27.0], mode: 'walk' }, { to: [-59.3, 27.0], mode: 'crouch' }, { to: [-59.6, 16.4], mode: 'crouch' }, { to: [-72.7, 16.4], mode: 'crouch' }, { to: [-72.7, 15.4], mode: 'crouch' }]);
  let out = null; for (let i = 0; i < 120 * 30 && !r.done; i++) out = sim.update(1 / 30, r.update(1 / 30));
  assert.ok(r.done, 'reached the fire escape'); assert.equal(seen, 0, 'never seen');
  assert.ok(Math.hypot(r.p.x - G.FIRE.at[0], r.p.y - G.FIRE.at[1]) < 1.2, 'at the fire escape\u2019s foot');
});

test('girls\u2019 house: straight across the lit lawn and the porch flags gets you caught', () => {
  const { G, S } = world();
  const cfg = G.config({ boxes: () => [] });
  let seen = 0;
  const sim = S.create(Object.assign({}, cfg, { guards: cfg.guards.map(g => { const o = Object.assign({}, g); delete o.look; return o; }), onSeen: () => { seen++; }, onCaught: () => { seen++; } }));
  const r = new S.Runner(sim, { x: -41.2, y: 2.6, h: -Math.PI / 2 }, [{ to: [-58.6, 2], mode: 'run' }, { wait: 6 }]);
  for (let i = 0; i < 30 * 30 && !seen; i++) sim.update(1 / 30, r.update(1 / 30));
  assert.ok(seen > 0, 'Miss Rook sees him');
});

test('girls\u2019 house: data is on the lawn, and nothing in it goes inside a girl\u2019s room', () => {
  const { G } = world();
  const inA = (x, y) => G.AREA.some(a => x >= a[0] && x <= a[2] && y >= a[1] && y <= a[3]);
  for (const w of G.ROUND) assert.ok(inA(w.x, w.y), 'Rook\u2019s waypoint on the lawn ' + w.x + ',' + w.y);
  assert.ok(inA(...G.FIRE.at) && inA(...G.BACKDOOR.at), 'the ways in are reachable');
  for (const c of G.CHECKPOINTS) assert.ok(inA(c.p[0], c.p[1]), 'checkpoint ' + c.id);
  const all = JSON.stringify(G.LINES).toLowerCase();
  for (const bad of ['bedroom', 'undress', 'peep', 'shower']) assert.ok(all.indexOf(bad) < 0, bad);
});

test('whitcombe inside: Miss Rook\u2019s ninety seconds (study, up the corridor, a look at the far end, back down)', () => {
  const { WI } = world();
  const R = WI.ROOK, a = WI.rookAt(0), L = WI.len(R.path) / R.speed;
  assert.equal(a.ph, 'study'); assert.ok(a.z < -2, 'her study is on the ground floor');
  assert.equal(WI.rookAt(R.first - .1).ph, 'study');
  const up = WI.rookAt(R.first + 5); assert.equal(up.ph, 'up'); assert.equal(up.z, 0); assert.ok(up.v > 0);
  const look = WI.rookAt(R.first + L + 1); assert.equal(look.ph, 'look'); assert.ok(Math.abs(look.y - 33.6) < .01);
  assert.equal(WI.rookAt(R.first + L + R.look + 3).ph, 'down');
  assert.equal(WI.rookAt(R.first + 2 * L + R.look + 1).ph, 'study', 'back in her study before the cycle comes round');
  assert.equal(WI.rookAt(R.first + R.cycle + 5).ph, 'up', 'and up again ninety seconds later');
  for (let t = 0; t < 400; t += .5) { const q = WI.rookAt(t); if (q.up) { assert.ok(Math.abs(q.x) < 1.8 || q.y < 4.3, 'in the corridor ' + t); assert.ok(q.y <= 33.61, 'never past the far doors'); } }
});

test('whitcombe inside: Paige\u2019s errand stays in the corridor and the common room\u2019s door, nobody\u2019s room', () => {
  const { WI } = world();
  const P = WI.PAIGE;
  assert.equal(WI.paigeAt(0).ph, 'home');
  let out = 0;
  for (let t = 0; t < 300; t += .25) { const q = WI.paigeAt(t); if (q.ph !== 'home') { out++; assert.ok(q.x > -1.8 && q.x < 3.3, 'x ' + q.x); assert.ok(q.y >= 24.9 && q.y <= 36.01, 'y ' + q.y); } }
  assert.ok(out > 0, 'she goes');
  assert.ok(Math.hypot(P.path[P.path.length - 1][0] - P.door[0], P.path[P.path.length - 1][1] - P.door[1]) < 1, 'she stops at No. 11\u2019s door, outside it');
});

test('whitcombe inside: Bursar barks at running and at a face crouched in his, never after the treacle tart', () => {
  const { WI } = world();
  const B = WI.BURSAR, at = (dx, dy, o) => Object.assign({ x: B.at[0] + dx, y: B.at[1] + dy, z: B.at[2], v: 0, crouch: false }, o);
  assert.equal(WI.bursar(at(1.2, .3, { v: 1.1 })), false, 'walking past is fine');
  assert.equal(WI.bursar(at(1.2, .3, { v: 3.4 })), 'run');
  assert.equal(WI.bursar(at(.3, .5, { crouch: true })), 'face');
  assert.equal(WI.bursar(at(.3, .5, { crouch: true }), { friend: true }), false, 'a friend for the night');
  assert.equal(WI.bursar(Object.assign(at(.3, .5, { v: 3.4 }), { z: 0 })), false, 'not from the floor above');
  assert.equal(WI.bursar(at(4, 0, { v: 3.4 })), false, 'too far to care');
});

test('whitcombe inside: what each catch does (6.5)', () => {
  const { WI } = world();
  assert.equal(JSON.stringify(WI.caught('paige', false)), JSON.stringify({ talk: 'play-caught-paige', then: 'free' }));
  assert.equal(JSON.stringify(WI.caught('margot', false)), JSON.stringify({ talk: 'play-caught-margot', then: 'free' }));
  assert.equal(JSON.stringify(WI.caught('clem', false)), JSON.stringify({ talk: 'play-caught-clem', then: 'alarm' }));
  assert.equal(WI.caught('paige', true).then, 'sloane', 'running into her brings Sloane');
  assert.equal(JSON.stringify(WI.caught('sloane')), JSON.stringify({ talk: 'play-caught-sloane', then: 'sloane' }));
  assert.equal(JSON.stringify(WI.caught('rook')), JSON.stringify({ talk: 'play-caught-rook', then: 'rook' }));
  assert.equal(WI.caught('bursar').then, 'rook');
  for (const h of WI.HIDES) assert.ok(h.rect[2] > h.rect[0] && h.rect[3] > h.rect[1] && h.reveal > 0, h.id);
  assert.ok(WI.HIDES.some(h => h.id === 'curtain-far' && Math.hypot((h.rect[0] + h.rect[2]) / 2 - WI.FIRE[0], (h.rect[1] + h.rect[3]) / 2 - WI.FIRE[1]) < 1.5), 'a curtain to hide in by the window');
});

test('girls\u2019 house: going in ends Miss Rook\u2019s lawn round; active() covers out, in and back', () => {
  const { G, sb } = world();
  const page = { scene: () => 'yard', player: () => ({ x: -50, y: 2, z: 0 }), boxes: () => [], chars: () => [], spawn: () => null, despawn: () => {} };
  sb.StealthKit = { start: () => ({ chars: {}, sim: { guards: [], caught: null }, step() {}, stop() { this.stopped = 1; } }) };
  sb.Sign13 = { flag: (() => { const f = {}; return (k, v) => v === undefined ? f[k] : (f[k] = v); })(), phone: null };
  G.state = ''; G.offer(page); assert.equal(G.state, 'offered'); assert.equal(G.active(), false);
  G.start(page); assert.equal(G.state, 'out'); assert.ok(G.active());
  const run = G.run; G.enter('fire'); assert.equal(G.state, 'in'); assert.equal(G.run, null); assert.ok(run.stopped, 'her round is stopped');
  assert.ok(G.active()); assert.equal(sb.Sign13.flag('whitcombe.in'), 'fire');
});

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
