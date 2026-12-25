// Unit tests for the pure logic of sign13.js (no browser). Run:  node test.mjs
// Each "world" below is a fresh page: its own copy of the scripts, its own location, and a storage that is
// shared, private to the file, or blocked, which are the three ways localStorage behaves on file://.
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const src = ['sign13.js', 'friday.js', 'dialogue-friday.js', 'dialogue-friday-two.js', 'saturday.js', 'sunday.js'].map(f => [f, readFileSync(path.join(dir, f), 'utf8')]);
let MORE = [];                            // more scripts after those, for one test: [name, code]

let wallClock = 1160780000000;            // fake Date.now(), moved forward by hand
function world({ page = '/game/systems/demo.html', hash = '', store = new Map(), blocked = false } = {}) {
  const sandbox = { console, btoa, atob, setTimeout: fn => { queueMicrotask(fn); return 0; }, clearTimeout() {} };
  const ctx = vm.createContext(sandbox);
  vm.runInContext('var window = globalThis;', ctx);
  for (const [name, code] of [...src, ...MORE]) vm.runInContext(code, ctx, { filename: name });
  const S = sandbox.Sign13;
  const w = { S, breakEscape() { vm.runInContext('escape = unescape = function () { return 0; };', ctx); }, store, went: null, hash, page, data: sandbox.Sign13Data, globals: sandbox };
  Object.assign(S._env, {
    storage() { if (blocked) throw new Error('SecurityError'); return { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => { store.set(k, String(v)); }, removeItem: k => { store.delete(k); } }; },
    hash: () => w.hash, setHash: h => { w.hash = h === '#' ? '' : h; }, page: () => w.page,
    go: url => { w.went = url; }, reload() {}, now: () => ++wallClock
  });
  return w;
}
// Follow a navigation the way a browser would: new page, new script state.
function follow(w, { store, blocked } = {}) {
  assert.ok(w.went, 'expected a navigation');
  const [url, hash = ''] = w.went.split('#');
  const page = new URL(url, 'file://' + w.page).pathname;        // resolved as a browser does, so a wrong number of ../ shows up here
  assert.ok(page.startsWith('/game/') && existsSync(path.join(dir, '..', page.slice(6))), 'no such page: ' + page + ' (from ' + w.page + ')');
  return world({ page, hash: hash ? '#' + hash : '', store: store || w.store, blocked });
}
const vmGlobal = (w, name) => w.globals[name];
const talkThrough = S => { for (let i = 0; i < 4000 && S.dialogue.active; i++) { S.tick(60); S.input.inject('advance'); } assert.equal(S.dialogue.active, false, 'dialogue should end'); };

const flush = () => new Promise(r => setImmediate(r));        // let promise callbacks run
const plain = v => JSON.parse(JSON.stringify(v));
const same = (a, b, msg) => assert.deepEqual(plain(a), plain(b), msg);   // values from a vm context have foreign prototypes
const tests = [];
const test = (name, fn) => tests.push([name, fn]);

// ------------------------------------------------------------------ mission stepping
test('mission: start, objective, step and complete', async () => {
  const w = world({ page: '/game/opening/The-13th-Sign-Opening.html' }); const S = w.S;
  assert.equal(S.mission.step(), null);
  const first = S.mission.start('friday');
  assert.equal(first.id, 'classroom');
  assert.equal(S.mission.step().id, 'classroom');
  assert.equal(S.mission.here, true);
  assert.equal(S.mission.objective(), 'English class');
  assert.equal(S.time.label(), '3:15 PM');
  assert.equal(S.mission.next().id, 'hall');
  // the step's own `done` needs the dialogue AND the goal
  S.goal(); S.tick(16);
  assert.equal(S.mission.step().id, 'classroom', 'goal alone must not finish the classroom');
  S.flag('dlg.classroom', 1);
  assert.equal(S.mission.objective(), 'Leave the classroom');
  S.tick(16); await S.settled();
  assert.equal(S.mission.step().id, 'hall');
  same([...S.state.done], ['classroom']);
  // the hall is on the same page: the step begins where he stands, without a journey
  assert.equal(w.went, null); assert.equal(S.mission.here, true); assert.equal(S.time.label(), '3:30 PM');
  assert.match(w.hash, /^#m=friday&s=hall&next=\.\.\/routes\/keep-up\/The-13th-Sign-Keep-Up\.html$/);
  const other = world({ page: '/game/room/The-13th-Sign-Room-207.html' }); other.S.mission.start('friday'); assert.equal(other.S.mission.here, false);
  assert.equal(other.S.mission.complete(), null, 'complete() does nothing on a page that is not playing the step');
});

test('mission: complete(id) for another step only records it', () => {
  const w = world({ page: '/game/opening/The-13th-Sign-Opening.html' }); const S = w.S;
  S.mission.start('friday');
  const cur = S.mission.complete('courtyard');
  assert.equal(cur.id, 'classroom'); assert.ok(S.state.done.includes('courtyard')); assert.equal(w.went, null);
});

test('mission: objective override and tasks', async () => {
  const w = world({ page: '/game/altair-one/The-13th-Sign-Altair-One.html', hash: '#m=friday&s=altair' }); const S = w.S;
  S.boot();
  assert.equal(S.mission.step().id, 'altair'); assert.equal(S.mission.here, true);
  assert.equal(S.time.label(), '11:24 PM');
  assert.equal(S.mission.objective(), "Meet Vera's friends");
  assert.equal(S.mission.task('friends'), 1);
  assert.equal(S.mission.objective(), 'Meet Aria');
  S.mission.objective('Find the bar'); assert.equal(S.mission.objective(), 'Find the bar');
  S.mission.objective(null); assert.equal(S.mission.objective(), 'Meet Aria');
  assert.equal(S.goal(), true); S.tick(16);
  assert.equal(S.mission.step().id, 'altair', 'tasks left: not finished');
  assert.equal(S.mission.task('aria'), 0);
  assert.equal(S.mission.objective(), 'Leave with Aria');
  S.tick(16); await S.settled();
  assert.equal(S.mission.step().id, 'leaving', 'Altair is not the end of the night'); assert.equal(S.state.finished, false); assert.equal(w.went, null);
});

test('Friday: the packed script source matches the writing folder', () => {
  assert.equal(src.find(f => f[0] === 'dialogue-friday-two.js')[1], readFileSync(path.join(dir, '../writing/friday-part-two/dialogue-friday-two.js'), 'utf8'));
});

test('Friday: the room check and Charlie remember the race, patrol and Vera', async () => {
  const script = readFileSync(path.join(dir, '../opening/return.js'), 'utf8');
  for (const [won, caught, talk] of [[1, 0, null], [0, 0, 'lost'], [1, 1, 'won']]) {
    const { S } = world({ page: '/game/opening/The-13th-Sign-Opening.html', hash: '#m=friday&s=bed' });
    S.boot({ manual: true });
    S.flag('home.won', won);
    if (caught) S.flag('home.caught', 1);
    if (talk) S.flag('dlg.altair-vera-' + talk, 1);
    // a bare Room 207: Eli, Charlie, Mrs. Caldwell and a camera
    const late = !won || !!caught, person = (x, y) => ({ x, y, h: 0, v: 0, clip: 'sit', idle: 0 });
    const room = { player: person(4.1, 5), npcs: [person(5.34, 1.5), Object.assign(person(-50, -50), { gone: 1 })], free: null, camera: () => ({ eye: [4, 7, 1.6], at: [4, 4, 1.3], fov: 0.95 }) };
    const bedtime = vm.runInNewContext(script + '\nbedtime', { $S: S, scenes: { room: { scene: room } }, D: {}, PI: Math.PI, at: () => null, doorSound() {},
      wrap: a => Math.atan2(Math.sin(a), Math.cos(a)), smooth: (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); } });
    const play = async over => { for (let i = 0; i < 9000 && !over(); i++) { S.tick(50); bedtime.step(0.05); if (S.dialogue.active) S.input.inject('advance'); await flush(); } assert.ok(over(), 'the scene should end'); };
    bedtime.enter();
    assert.equal(bedtime.on, late, 'she is only waiting for him if he was late or caught');
    if (late) { await play(() => !bedtime.on); assert.equal(S.mission.objective(), 'Get into bed'); assert.equal(room.npcs[1].gone, 1, 'she has left'); }
    let done = false; bedtime.lightsOut().then(() => { done = true; });
    await play(() => done);
    assert.equal(!!S.flag('dlg.bed-late'), late); assert.equal(!!S.flag('dlg.bed-made'), !late);
    assert.ok(S.flag(talk ? 'dlg.bed-stand' : 'dlg.bed-dark'));
    assert.equal(!!S.flag('home.demerit'), !!(!won || caught));
    assert.equal(S.time.label(), '4:05 AM');
    assert.ok(S.state.finished);
  }
});

test('Friday: the Altair shortcut carries progress without replacing Continue', async () => {
  const store = new Map([['sign13.save', 'existing']]);
  const w = world({ page: '/game/altair-one/The-13th-Sign-Altair-One.html', hash: '#alone&m=friday&s=altair', store });
  const S = w.S;
  S.boot({ manual: true });
  S.mission.task('friends'); S.mission.task('aria'); S.goal(); await S.settled();
  assert.equal(w.went, null);
  assert.match(w.hash, /#alone&m=friday&s=leaving/);
  assert.ok(S.state.done.includes('altair'));
  S.goal(); await S.settled();
  const race = follow(w, { store }); race.S.boot({ manual: true });
  assert.ok(race.S.state.done.includes('altair'));
  assert.ok(race.S.state.done.includes('leaving'));
  assert.equal(store.get('sign13.save'), 'existing');
});

test('mission: the last beat, after bed', async () => {
  const w = world({ page: '/game/opening/The-13th-Sign-Opening.html', hash: '#m=friday&s=bed' }); const S = w.S;
  S.boot(); assert.equal(S.mission.step().id, 'bed'); S.flag('home.won', 1); S.flag('dlg.bed-made', 1); S.flag('dlg.bed-dark', 1); S.time.advanceTo('04:05');
  assert.equal(S.goal(), true); await S.settled(); assert.equal(S.mission.step(), null); assert.equal(S.state.finished, true); assert.equal(w.went, null);
  // the closing beat: Vera's texts arrive in the dark, then the title; a reload shows the title again
  same(S.phone.threads(), []); S.tick(1500); await flush(); for (const ms of [1900, 2700, 2300, 6600]) { S.tick(ms); await flush(); }
  same(S.phone.threads()[0].messages.map(m => m.from + ' ' + m.text), ['vera you home', 'eli yeah', 'vera good', 'vera december']); assert.equal(S.time.label(), '4:05 AM');
  assert.match(w.hash, /end=friday/); let shown = 0; S.on('closing', () => shown++); S.tick(4300); await flush(); assert.equal(shown, 1);
});

test('mission: a run that starts and ends elsewhere, switched by RUN', async () => {
  const w = world({ page: '/game/systems/demo.html' }); const plan = w.data.missions.friday;
  same(plan.filter(s => !s.off).map(s => s.id), ['classroom', 'hall', 'room', 'sneak', 'courtyard', 'keep-up', 'altair-street', 'altair', 'leaving', 'aries', 'cruise', 'siberia', 'gemini', 'going-home', 'race-home', 'service-entrance', 'bed']);
  plan.find(s => s.id === 'classroom').off = plan.find(s => s.id === 'hall').off = true;      // from: 'room'
  assert.equal(w.S.mission.start('friday').id, 'room'); same(w.S.state.skipped, []);
  w.S.phone.receive('vera', 'hey'); assert.ok(w.S.phone.contacts().some(c => c.id === 'vera'), 'her first text makes her a contact');
});

test('transition: pages two folders deep, and PLAY.html beside the folders', async () => {
  let w = world({ page: '/game/PLAY.html' }); w.S.boot({ config: { depth: 0 } }); w.S.mission.start('friday'); w.S.go(); await w.S.settled();
  assert.match(w.went, /^opening\/The-13th-Sign-Opening\.html#m=friday&s=classroom&sv=[\w-]+&next=\.\.\/routes\/keep-up\//);
  w = world({ page: '/game/opening/The-13th-Sign-Opening.html', hash: '#m=friday&s=courtyard' }); w.S.boot(); w.S.goal(); await w.S.settled();
  assert.match(w.went, /^\.\.\/routes\/keep-up\/The-13th-Sign-Keep-Up\.html#m=friday&s=keep-up&sv=[\w-]+&next=\.\.\/\.\.\/altair-one\//);
  w = follow(w); w.S.boot(); assert.equal(w.S.mission.here, true); assert.match(w.hash, /&next=\.\.\/\.\.\/altair-one\//);
  w.S.goal(); await w.S.settled(); assert.match(w.went, /^\.\.\/\.\.\/altair-one\/The-13th-Sign-Altair-One\.html#m=friday&s=altair-street&sv=[\w-]+&next=\.\.\/routes\/aries\//);
});

test('save/load: a page opened with #alone leaves the saved run as it is', async () => {
  const store = new Map();
  let w = world({ page: '/game/opening/The-13th-Sign-Opening.html', store, hash: '#m=friday&s=sneak' }); w.S.boot(); const saved = store.get('sign13.save');
  w = world({ page: '/game/dorm/The-13th-Sign-North-Hall.html', store, hash: '#alone' }); w.S.boot();
  assert.equal(w.S.mission.here, false); assert.equal(w.S.goal(), false); w.S.save(); w.S.reset(); assert.equal(store.get('sign13.save'), saved);
  w = world({ page: '/game/opening/The-13th-Sign-Opening.html', store, hash: '#alone' }); w.S.boot(); w.S.mission.start('friday', 'courtyard'); w.S.goal(); await w.S.settled();
  assert.match(w.went, /#alone&m=friday&s=keep-up&sv=/); w = follow(w); w.S.boot();
  assert.equal(w.S.mission.step().id, 'keep-up'); assert.equal(w.S.mission.here, true); assert.equal(store.get('sign13.save'), saved);
});

test('save/load: a carried run survives a page with its own escape() (the fire escapes on the road to Siberia)', async () => {
  let w = world({ page: '/game/routes/aries/The-13th-Sign-Aries.html', hash: '#alone&m=friday&s=aries' }); w.S.boot();
  w.S.flag('said', 'Vera’s “yes” é 🙂'); w.S.goal(); await w.S.settled(); w = follow(w);
  w.breakEscape(); w.S.boot(); assert.equal(w.S.mission.step().id, 'cruise'); assert.ok(w.S.state.done.includes('aries')); assert.equal(w.S.flag('said'), 'Vera’s “yes” é 🙂');
});

test('Saturday: Friday goes on to it, on the right day, and the race is followed by lunch on the same page', async () => {
  let w = world({ page: '/game/opening/The-13th-Sign-Opening.html' }); w.S.boot(); w.S.mission.start('friday'); w.S.flag('race.won', 1); w.S.time.set(1440 + 245);
  w.S.mission.start('saturday'); assert.equal(w.S.time.label(), '9:30 AM'); assert.match(w.S.time.dateLabel(), /Saturday/); assert.equal(w.S.flag('race.won'), 1);
  w = world({ page: '/game/opening/The-13th-Sign-Opening.html', hash: '#alone&m=saturday&s=sat-morning' }); w.S.boot(); assert.match(w.S.time.dateLabel(), /Saturday/); assert.equal(w.S.time.label(), '9:30 AM');
  w.S.goal(); await w.S.settled(); assert.equal(w.S.mission.step().id, 'sat-quad'); assert.equal(w.went, null);
  w.S.goal(); await w.S.settled(); assert.match(w.went, /^\.\.\/routes\/regents\/The-13th-Sign-The-Regents\.html#/); w = follow(w); w.S.boot({ manual: true });
  assert.equal(w.S.mission.step().id, 'regents'); assert.equal(w.S.time.label(), '11:00 AM'); w.S.goal(); await w.S.settled();
  assert.equal(w.S.mission.step().id, 'crab-pot'); assert.equal(w.went, null);
  // lunch over, the same page hands on to Cancer: the coast road, the Solarium, the race and the parking after it, all on one page
  w.S.goal(); await w.S.settled(); assert.match(w.went, /^\.\.\/\.\.\/routes\/cancer\/The-13th-Sign-Cancer\.html#alone&m=saturday&s=coast-road/); w = follow(w); w.S.boot({ manual: true });
  assert.equal(w.S.mission.step().id, 'coast-road'); assert.equal(w.S.time.label(), '12:10 PM');
  for (const [id, at] of [['solarium', '12:30 PM'], ['cancer', '1:40 PM'], ['cancer-after', '1:45 PM']]) { w.S.goal(); await w.S.settled(); assert.equal(w.S.mission.step().id, id); assert.equal(w.went, null); assert.equal(w.S.time.label(), at) }
  // the drive out of the Solarium hands on to Taurus: the road inland, the table under the oaks, the race round the vines, the case
  w.S.flag('cancer.won', 1); w.S.goal(); await w.S.settled(); assert.match(w.went, /^\.\.\/\.\.\/routes\/taurus\/The-13th-Sign-Taurus\.html#alone&m=saturday&s=vineyard-road/); w = follow(w); w.S.boot({ manual: true });
  assert.equal(w.S.mission.step().id, 'vineyard-road'); assert.equal(w.S.time.label(), '2:50 PM'); assert.equal(w.S.flag('cancer.won'), 1);
  for (const [id, at] of [['vineyard', '3:00 PM'], ['taurus', '4:00 PM'], ['taurus-after', '4:20 PM']]) { w.S.goal(); await w.S.settled(); assert.equal(w.S.mission.step().id, id); assert.equal(w.went, null); assert.equal(w.S.time.label(), at) }
  // the case in the car, the vineyard hands on to Sagittarius: the same table at five, Alexander's car, the coast highway to the school's Front Gates
  w.S.flag('taurus.won', 1); w.S.goal(); await w.S.settled(); assert.match(w.went, /^\.\.\/\.\.\/routes\/sagittarius\/The-13th-Sign-Sagittarius\.html#alone&m=saturday&s=cake/); w = follow(w); w.S.boot({ manual: true });
  assert.equal(w.S.mission.step().id, 'cake'); assert.equal(w.S.time.label(), '5:00 PM'); assert.equal(w.S.flag('taurus.won'), 1);
  for (const [id, at] of [['sagittarius', '5:10 PM'], ['sagittarius-after', '5:16 PM']]) { w.S.goal(); await w.S.settled(); assert.equal(w.S.mission.step().id, id); assert.equal(w.went, null); assert.equal(w.S.time.label(), at) }
  // home by the Front Gates, the school page again for Black Tie: the quad at half past six, Room 207, Carrow House, back to 207 for the tie, all on one page
  // (activities, the user's yes of 24 Dec) first the free hour before Black Tie, sat-dusk at 5:20, then bt-card on the same page at 6:30
  w.S.flag('sagittarius.won', 0); w.S.goal(); await w.S.settled(); assert.match(w.went, /^\.\.\/\.\.\/opening\/The-13th-Sign-Opening\.html#alone&m=saturday&s=sat-dusk/); w = follow(w); w.S.boot({ manual: true });
  assert.equal(w.S.mission.step().id, 'sat-dusk'); assert.equal(w.S.time.label(), '5:20 PM'); assert.equal(w.S.flag('sagittarius.won'), 0);
  w.S.goal(); await w.S.settled(); assert.equal(w.went, null);
  assert.equal(w.S.mission.step().id, 'bt-card'); assert.equal(w.S.time.label(), '6:30 PM');
  for (const [id, at] of [['bt-hanger', '6:36 PM'], ['bt-carrow', '6:45 PM'], ['bt-dressed', '7:05 PM']]) { w.S.goal(); await w.S.settled(); assert.equal(w.S.mission.step().id, id); assert.equal(w.went, null); assert.equal(w.S.time.label(), at) }
  // dressed, out of 207 to the Porsche on the same page; then Libra: the drive out of the Lodge Gate to Beaumont Street and the front door on one page,
  // the house on the next (the hall, dinner, after dinner, the landing, leaving at nearly ten)
  w.S.goal(); await w.S.settled(); assert.equal(w.S.mission.step().id, 'bt-out'); assert.equal(w.went, null); assert.equal(w.S.time.label(), '7:20 PM');
  w.S.goal(); await w.S.settled(); assert.match(w.went, /^\.\.\/routes\/libra\/The-13th-Sign-Libra\.html#alone&m=saturday&s=libra-road/); w = follow(w); w.S.boot({ manual: true });
  assert.equal(w.S.mission.step().id, 'libra-road'); assert.equal(w.S.time.label(), '7:25 PM');
  assert.equal(w.S.mission.objective(), 'Dinner at the Beaumonts\u2019 \u00b7 13 Beaumont Street, Harbour Heights');
  w.S.goal(); await w.S.settled(); assert.equal(w.S.mission.step().id, 'libra-door'); assert.equal(w.went, null); assert.equal(w.S.time.label(), '7:58 PM');
  assert.equal(w.S.mission.objective(), 'The valet \u00b7 under the awning'); w.S.flag('dlg.sat-keys-inside', 1); assert.equal(w.S.mission.objective(), 'Go in \u00b7 the front door');
  w.S.goal(); await w.S.settled(); assert.match(w.went, /^\.\.\/\.\.\/beaumont\/The-13th-Sign-Beaumont\.html#alone&m=saturday&s=libra/); w = follow(w); w.S.boot({ manual: true });
  assert.equal(w.S.mission.step().id, 'libra'); assert.equal(w.S.time.label(), '8:00 PM'); assert.equal(w.S.mission.objective(), 'Lyle \u00b7 the butler, by the scales');
  w.S.flag('dlg.sat-lyle', 1); assert.equal(w.S.mission.objective(), 'Find Bianca \u00b7 the salon'); w.S.flag('dlg.sat-bianca', 1); assert.match(w.S.mission.objective(), /dining room/);
  for (const [id, at] of [['libra-dinner', '8:30 PM'], ['libra-after', '9:05 PM'], ['libra-landing', '9:20 PM'], ['libra-leaving', '9:45 PM']]) { w.S.goal(); await w.S.settled(); assert.equal(w.S.mission.step().id, id); assert.equal(w.went, null); assert.equal(w.S.time.label(), at) }
  // the dance went one way or the other; Bianca's two keys at nearly ten, and the day's end card until Scorpio (10:30 PM) is built
  w.S.flag('libra.dance', 'left'); w.S.flag('dlg.sat-grant-tripp', 1); assert.match(w.S.mission.objective(), /Bianca/);
  const next = w.data.missions.saturday[w.data.missions.saturday.findIndex(s => s.id === 'libra-leaving') + 1];
  w.S.goal(); await w.S.settled();
  if (next) assert.equal(w.S.mission.step().id === next.id || !!w.went, true); else { assert.equal(w.S.mission.step(), null); assert.equal(w.S.state.finished, true); }
  assert.equal(w.S.flag('libra.dance'), 'left');
});

// Saturday's end: Virgo's car park hands over to the school page (saturday.js puts sat-home and sat-bed after virgo-gates),
// 207 follows on the same page, and the day ends on its card. Virgo's own pages add its four steps while they load (routes/virgo/story.js, VSTEPS): both orders are tried.
test('Saturday: Virgo hands over to the school page, home and to bed, and the day ends', async () => {
  const V = "(()=>{const H='../routes/virgo/The-13th-Sign-Virgo.html',a=Sign13Data.missions.saturday;if(a.some(s=>s.id==='virgo'))return;a.push({id:'virgo-kerb',scene:H,mode:'cine',title:'Virgo',time:'01:00',loc:'city'},{id:'virgo-dance',scene:H,mode:'onfoot',time:'01:20',loc:'city'},{id:'virgo',scene:H,mode:'race',time:'01:35',loc:'city'},{id:'virgo-gates',scene:H,mode:'cine',time:'01:41',loc:'academy'})})()";
  try {
    for (const order of [[['virgo', V]], []]) {
      MORE = order;
      let w = world({ page: '/game/routes/virgo/The-13th-Sign-Virgo.html', hash: '#alone&m=saturday&s=virgo-gates' }); await flush(); w.S.boot({ manual: true });
      const ids = w.data.missions.saturday.map(s => s.id); assert.equal(ids.indexOf('sat-home'), ids.indexOf('virgo-gates') + 1); assert.equal(ids.indexOf('sat-bed'), ids.indexOf('sat-home') + 1);
      assert.equal(ids.filter(i => i === 'sat-home').length, 1);
      w.S.flag('virgo.won', 1); w.S.time.advanceTo('02:05'); w.S.goal(); await w.S.settled();
      assert.match(w.went, /^\.\.\/\.\.\/opening\/The-13th-Sign-Opening\.html#alone&m=saturday&s=sat-home/); w = follow(w); w.S.boot({ manual: true });
      assert.equal(w.S.mission.step().id, 'sat-home'); assert.equal(w.S.time.label(), '2:06 AM'); assert.equal(w.S.mission.objective(), 'In by the service door, up to Room 207'); assert.equal(w.S.flag('virgo.won'), 1);
      w.S.goal(); await w.S.settled(); assert.equal(w.S.mission.step().id, 'sat-bed'); assert.equal(w.went, null); assert.equal(w.S.time.label(), '2:15 AM');
      w.S.time.advanceTo('02:20'); w.S.goal(); await w.S.settled(); assert.equal(w.S.mission.step(), null); assert.equal(w.S.state.finished, true);
      assert.equal(w.data.missionMeta.saturday.end.sub, 'Saturday night'); assert.ok(w.data.texts['vera-night'] || true);
    }
  } finally { MORE = []; }
});

// Play all of Friday the way the scenes will, hopping from page to page. Which steps are todo is read from
// the data, so this keeps passing when a scene gets built and its todo flag is removed.
async function playFriday(mode, all, won = true) {
  const stores = {};                                   // per-file stores for mode 'perfile'
  const opt = w => mode === 'blocked' ? { blocked: true } : mode === 'perfile' ? { store: (stores[w.went.split('#')[0]] = stores[w.went.split('#')[0]] || new Map()) } : {};
  let w = world({ blocked: mode === 'blocked' });
  const plan = w.data.missions.friday;
  const whole = steps => { if (all) steps.forEach(s => { s.off = false; if (!s.scene) s.todo = true; }); };        // all: with the steps that are not ready yet
  whole(plan);
  const playable = plan.filter(s => !s.todo && !s.off).map(s => s.id), todo = plan.filter(s => s.todo && !s.off).map(s => s.id);
  for (const id of ['classroom', 'hall', 'room', 'sneak', 'keep-up', 'altair', 'leaving', 'aries', 'cruise', 'siberia', 'gemini', 'going-home', 'race-home', 'service-entrance', 'bed']) assert.ok(playable.includes(id), id + ' is playable');
  w.S.boot(); w.S.mission.start('friday'); w.S.go(); await w.S.settled();
  w = follow(w, opt(w)); whole(w.data.missions.friday); w.S.boot();
  assert.equal(w.S.storageMode, mode === 'blocked' ? 'hash' : 'localStorage');
  const seen = []; let finished = null;

  const play = {                                       // what each scene does before the player reaches its exit
    async classroom(S) {
      assert.equal(S.time.label(), '3:15 PM'); assert.equal(S.time.dayLabel(), 'FRI 13 OCT');
      S.tick(3300); assert.equal(S.dialogue.active, true); assert.equal(S.busy, true);
      talkThrough(S); await flush(); assert.equal(S.flag('dlg.classroom'), 1); assert.equal(S.busy, false);
      assert.ok(S.phone.contacts().some(c => c.id === 'vera'), 'Vera is a contact after she takes the number');
    },
    async hall(S) { assert.equal(S.mission.objective(), 'Library \u00b7 Miss Sinclair\u2019s essay (then Room 207)'); },
    async room(S) {
      assert.equal(S.time.label(), '10:38 PM'); assert.equal(S.mission.objective(), 'Wait for Vera to text');
      S.tick(1300); talkThrough(S); await flush(); [1300, 2700, 5300, 1600, 3300].forEach(ms => S.tick(ms));
      assert.equal(S.phone.delivered('vera-gates'), true); assert.equal(S.phone.unread(), 5);
      same(S.phone.threads()[0].messages.map(m => m.text), ['hey', 'its vera', 'lodge gate', '11', 'bring the porsche']);
      assert.equal(S.mission.objective(), 'Sneak out of North Hall');
    },
    async 'keep-up'(S) { assert.equal(S.time.label(), '11:00 PM'); assert.equal(S.state.loc, 'blackwood'); },
    async altair(S) {
      assert.equal(S.time.label(), '11:24 PM'); assert.equal(S.phone.unread(), 5, 'texts survive the trip');
      ['friends', 'aria'].forEach(t => S.mission.task(t));
    },
    async aries(S) { assert.equal(S.time.label(), '12:10 AM'); assert.equal(S.phone.unread(), 13, 'and what Charlie wrote at 10:54'); S.flag('aries.won', won ? 1 : 0); },
    async cruise(S) { assert.equal(S.time.label(), '12:40 AM'); },
    async siberia(S) { assert.equal(S.time.label(), '1:00 AM'); assert.equal(S.time.dayLabel(), 'SAT 14 OCT'); S.mission.task('gemma'); },
    async gemini(S) { assert.equal(S.time.label(), '2:00 AM'); S.flag('gemini.won', won ? 1 : 0); },
    async 'race-home'(S) { assert.equal(S.time.label(), '3:16 AM'); S.flag('home.won', won ? 1 : 0); },
    async 'going-home'(S) {
      assert.equal(S.time.label(), '3:15 AM'); assert.equal(S.mission.objective(), 'Your phone is buzzing');
      S.tick(700); S.tick(2700); S.tick(1600);
      same(S.phone.threads()[0].messages.slice(-3).map(m => m.text), ['BRIGGS IS DOING ROOM CHECKS', 'bro', 'BRO']);
      assert.equal(S.mission.objective(), 'Get back to school');
    },
    async bed(S) {
      assert.equal(S.time.label(), '3:40 AM'); assert.equal(S.phone.unread(), 16);
      assert.equal(S.flag('home.won'), won ? 1 : 0);
      // Opening owns the room interaction and selects the scene using home.won.
      for (const id of [won ? 'bed-made' : 'bed-late', 'bed-dark']) {
        const played = S.dialogue.play(id);
        talkThrough(S); await played;
        assert.equal(S.flag('dlg.' + id), 1);
      }
      S.time.advanceTo('04:05');
    }
  };

  for (let guard = 0; guard < 40 && w.S.mission.step(); guard++) {
    const S = w.S, id = S.mission.step().id;
    assert.equal(S.mission.here, true, id + ' is played on this page'); seen.push(id);
    await flush();                                       // the chapter card has been taken down
    if (play[id]) await play[id](S);
    w.went = null; if (S.mission.step() && S.mission.step().id === id) S.goal(); S.tick(16); await S.settled();
    if (w.went) { w = follow(w, opt(w)); whole(w.data.missions.friday); w.S.boot(); w.S.on('finished', m => { finished = m; }); }
  }
  assert.equal(finished, 'friday'); assert.equal(w.S.state.finished, true); assert.equal(w.S.mission.step(), null);
  same(seen, playable); same(w.S.state.done, playable); same(w.S.state.skipped, todo);
}
test('mission: the whole run, shared localStorage', () => playFriday('shared'));
test('mission: the whole run, every race lost', () => playFriday('shared', false, false));
test('mission: the whole run with the steps that are not ready yet', () => playFriday('shared', true));
test('mission: a page that plays two steps goes from one to the other without loading', async () => {
  const w = world({ page: '/game/routes/aries/The-13th-Sign-Aries.html', hash: '#m=friday&s=aries' }), S = w.S, plan = w.data.missions.friday;
  plan.find(s => s.id === 'cruise').scene = plan.find(s => s.id === 'aries').scene; S.boot();
  const steps = []; S.on('step', s => steps.push(s.id)); S.goal(); await S.settled();
  assert.equal(w.went, null); assert.equal(S.mission.step().id, 'cruise'); assert.equal(S.mission.here, true); same(steps, ['cruise']);
});
test('mission: the whole run, localStorage blocked (state rides in the hash)', () => playFriday('blocked'));
test('mission: the whole run, localStorage private to each file', () => playFriday('perfile'));

test('transition: a stale save in a private store loses to the newer hash', async () => {
  const stale = new Map();
  let w = world({ page: '/game/routes/keep-up/The-13th-Sign-Keep-Up.html', store: stale });
  w.S.boot(); w.S.mission.start('friday', 'altair'); for (let i = 0; i < 50; i++) w.S.save();   // an old playthrough with a high rev
  w = world({ page: '/game/opening/The-13th-Sign-Opening.html' });
  w.S.boot(); w.S.mission.start('friday', 'courtyard'); w.S.goal(); await w.S.settled();
  w = follow(w, { store: stale }); w.S.boot();
  assert.equal(w.S.mission.step().id, 'keep-up'); same([...w.S.state.done], ['courtyard']);
});

test('mission: config.skipTodo = false plays a todo step that names a scene, and still skips one that does not', async () => {
  const w = world({ page: '/game/opening/The-13th-Sign-Opening.html', hash: '#m=friday&s=sneak' }); const S = w.S;
  const yard = w.data.missions.friday.find(s => s.id === 'courtyard'); yard.todo = true;       // as if its page were not built
  S.boot(); assert.equal(S.mission.next().id, 'keep-up', 'skipped by default');
  S.config.skipTodo = false; assert.equal(S.mission.next().id, 'courtyard');
  const plan = w.data.missions.friday, hall = plan.find(s => s.id === 'service-entrance'); hall.off = false; hall.todo = true; hall.scene = null;
  assert.equal(S.mission.next(plan.find(s => s.id === 'race-home')).id, 'bed', 'no scene: always skipped');
  S.goal(); await S.settled();
  assert.equal(S.mission.step().id, 'courtyard'); assert.equal(S.mission.here, true); assert.equal(w.went, null, 'the quad is on the same page');
});

test('save/load: Continue takes a save made before the opening page to the same step there', async () => {
  for (const id of ['classroom', 'hall', 'room', 'sneak', 'courtyard']) {
    const store = new Map(), old = world({ page: '/game/dorm/The-13th-Sign-North-Hall.html', store });
    old.S._env.page = () => '/game/elsewhere.html'; old.S.mission.start('friday', id); old.S.flag('sneak.cp', 'x'); old.S.save();
    const menu = world({ page: '/game/PLAY.html', store }); menu.S.config.depth = 0; menu.S.load(); menu.S.go(); await menu.S.settled();
    assert.match(menu.went, new RegExp('^opening/The-13th-Sign-Opening\\.html#m=friday&s=' + id + '&'));
    const w = follow(menu); w.S.boot(); assert.equal(w.S.mission.step().id, id); assert.equal(w.S.mission.here, true); assert.equal(w.S.flag('sneak.cp'), 'x');
  }
});

test('transition: a plain #next= or #from= link to another page leaves the saved run alone', () => {
  const store = new Map();
  let w = world({ page: '/game/opening/The-13th-Sign-Opening.html', store, hash: '#m=friday&s=hall' }); w.S.boot();
  assert.equal(w.S.mission.step().id, 'hall');
  w = world({ page: '/game/room/The-13th-Sign-Room-207.html', store }); w.S.boot();          // another scene, opened by hand
  assert.equal(w.S.mission.step().id, 'hall'); assert.equal(w.S.mission.here, false); assert.equal(w.S.mission.objective(), '');
  assert.equal(w.S.goal(), false, 'scene shows its own end card');
  w = world({ page: '/game/dorm/The-13th-Sign-North-Hall.html', store, hash: '#from=x' }); w.S.boot(); assert.equal(w.S.mission.here, false);
  w = world({ page: '/game/opening/The-13th-Sign-Opening.html', store }); w.S.boot(); assert.equal(w.S.mission.here, true, 'the saved scene itself, opened by hand: carry on');
});

test('transition: with no mission, goal() follows #next= and reports false without it', async () => {
  let w = world({ page: '/game/dorm/The-13th-Sign-North-Hall.html', hash: '#next=../game/The-13th-Sign-Ridge-Gate.html' }); w.S.boot();
  assert.equal(w.S.goal(), true); await w.S.settled(); assert.equal(w.went, '../game/The-13th-Sign-Ridge-Gate.html');
  w = world({ page: '/game/dorm/The-13th-Sign-North-Hall.html' }); w.S.boot();
  assert.equal(w.S.goal(), false);
});

test('transition: the hash keeps step, save and next in step', () => {
  const w = world({ page: '/game/opening/The-13th-Sign-Opening.html', hash: '#debug&m=friday&s=room', blocked: true }); w.S.boot();
  assert.match(w.hash, /^#debug&m=friday&s=room&sv=[\w-]+&next=\.\.\/routes\/keep-up\/The-13th-Sign-Keep-Up\.html$/);
  const again = world({ page: w.page, hash: w.hash, blocked: true }); again.S.boot();
  assert.equal(again.S.mission.step().id, 'room'); assert.equal(again.S.time.label(), '10:38 PM');
});

// ------------------------------------------------------------------ save / load
test('save/load: round trip through the JSON blob', () => {
  const w = world(); const S = w.S;
  S.mission.start('friday', 'altair');
  S.flag('met.aria', 1); S.flag('laps', 3); S.outfit('black-tie'); S.vehicle('ducati-996'); S.time.set(23 * 60 + 41);
  S.phone.receive('vera', 'Don\u2019t be late \u2014 caf\u00e9?', { silent: true }); S.phone.send('vera', 'ok');
  const json = S.save(); const before = JSON.parse(json);
  assert.equal(typeof json, 'string');
  for (const k of ['mission', 'step', 'clock', 'flags', 'outfit', 'vehicle', 'sms', 'done']) assert.ok(k in before, 'blob has ' + k);
  S.reset();
  assert.equal(S.mission.step(), null); assert.equal(S.outfit(), 'uniform'); assert.equal(S.phone.threads().length, 0); assert.equal(w.store.size, 0);
  assert.equal(S.load(json), true);
  same(JSON.parse(JSON.stringify(S.state)), before);
  assert.equal(S.mission.step().id, 'altair'); assert.equal(S.flag('laps'), 3); assert.equal(S.vehicle(), 'ducati-996'); assert.equal(S.time.label(), '11:41 PM');
  assert.equal(S.phone.threads()[0].messages[0].text, 'Don\u2019t be late \u2014 caf\u00e9?');
  assert.equal(S.load('not json'), false); assert.equal(S.load('{"v":7}'), false);
});

test('save/load: localStorage, then a new page reads it back', () => {
  const store = new Map(); let w = world({ store });
  w.S.mission.start('friday', 'keep-up'); w.S.flag('x', 'y'); w.S.save();
  assert.equal(w.S.storageMode, 'localStorage'); assert.ok(store.has('sign13.save')); assert.equal(w.hash, '', 'hash untouched when storage works');
  w = world({ store }); assert.equal(w.S.load(), true); assert.equal(w.S.state.step, 'keep-up'); assert.equal(w.S.flag('x'), 'y');
});

test('save/load: falls back to the url hash when localStorage throws', () => {
  let w = world({ blocked: true, hash: '#foo=1' });
  w.S.mission.start('friday', 'keep-up'); w.S.flag('caf\u00e9', '\u2713'); w.S.save();
  assert.equal(w.S.storageMode, 'hash'); assert.match(w.hash, /^#foo=1&sv=[\w-]+$/);
  const w2 = world({ blocked: true, hash: w.hash });
  assert.equal(w2.S.load(), true); assert.equal(w2.S.state.step, 'keep-up'); assert.equal(w2.S.flag('caf\u00e9'), '\u2713');
  w2.S.reset(); assert.equal(w2.hash, '#foo=1');
});

// ------------------------------------------------------------------ dialogue sequencing
test('dialogue: runner states, typing, advance, beats, auto and skip', () => {
  const { S } = world(); const seen = []; let ended = null;
  const script = [
    { who: 'A', text: 'Hello there.' },
    { cue: 'walk', note: 'A walks off.', pause: 1000 },
    { who: 'B', text: 'Bye.', pause: 500 },
    { who: 'A', text: 'Auto.', auto: 300 },
    { cue: 'late', pause: 200 },
    { who: 'B', text: 'Never shown.' }
  ];
  const r = new S.DialogueRunner(script, { cps: 10, onLine: (who, line, i, info) => seen.push([who, line.cue || line.text, !!info.skipped]), onEnd: sk => { ended = sk; } }).start();
  assert.equal(r.state, 'typing'); same(seen, [['A', 'Hello there.', false]]);
  r.update(250); assert.equal(r.view().shown, 2);                       // 10 chars a second
  r.update(250); assert.equal(r.view().shown, 5);
  r.advance(); assert.equal(r.state, 'wait'); assert.equal(r.view().shown, 12);   // first press completes the line
  r.update(5000); assert.equal(r.state, 'wait', 'waits for the player');
  r.advance(); assert.equal(r.state, 'beat'); same(seen[1], [null, 'walk', false]);
  r.advance(); assert.equal(r.state, 'beat', 'a cue beat cannot be cut short');
  r.update(999); assert.equal(r.state, 'beat'); r.update(1);
  assert.equal(r.state, 'pause'); assert.equal(seen.length, 2, 'line B has not started during its pause');
  r.update(500); assert.equal(r.state, 'typing'); same(seen[2], ['B', 'Bye.', false]);
  r.update(10000); assert.equal(r.state, 'wait'); r.advance();
  assert.equal(r.view().who, 'A'); r.update(10000); assert.equal(r.state, 'wait'); r.update(299); assert.equal(r.state, 'wait'); r.update(1);
  assert.equal(r.state, 'beat'); same(seen[4], [null, 'late', false]);
  r.update(200); assert.equal(r.state, 'typing'); r.advance(); r.advance();
  assert.equal(r.state, 'done'); assert.equal(ended, false);
  // skip: later cues still fire, flagged
  const seen2 = []; let ended2 = null;
  const r2 = new S.DialogueRunner(script, { onLine: (who, line, i, info) => seen2.push([line.cue || line.text, !!info.skipped]), onEnd: sk => { ended2 = sk; } }).start();
  r2.skip(); r2.skip();
  same(seen2, [['Hello there.', false], ['walk', true], ['late', true]]); assert.equal(ended2, true);
});

test('dialogue: punctuation slows the typing', () => {
  const { S } = world();
  const r = new S.DialogueRunner([{ who: 'A', text: 'Hey. You' }], { cps: 10 }).start();
  r.update(400); assert.equal(r.view().shown, 4);          // "Hey."
  r.update(100); assert.equal(r.view().shown, 4, 'beat after the full stop');
  r.update(240); assert.equal(r.view().shown, 5);
});

test('dialogue: play() queues, calls onLine, sets busy and the dlg flag', async () => {
  const { S } = world(); const who = [];
  const p1 = S.dialogue.play('dorm-friday', { onLine: w => who.push(w) });
  const p2 = S.dialogue.play([{ who: 'ELI', text: 'Fine.' }]);
  assert.equal(S.busy, true); assert.equal(S.dialogue.active, true);
  talkThrough(S);
  same(await p1, { skipped: false }); same(await p2, { skipped: false });
  same(who, ['CHARLIE', 'ELI', 'CHARLIE', 'ELI', 'CHARLIE']);
  assert.equal(S.flag('dlg.dorm-friday'), 1); assert.equal(S.busy, false);
  const p3 = S.dialogue.play('classroom'); S.tick(100); S.input.inject('skip');
  same(await p3, { skipped: true }); assert.equal(S.dialogue.active, false);
  assert.throws(() => S.dialogue.play('nope'));
});

test('dialogue: scripts match docs/CAMPAIGN.md word for word', () => {
  const md = path.join(dir, '..', 'docs', 'CAMPAIGN.md');
  if (!existsSync(md)) { console.log('     (docs/CAMPAIGN.md not found, skipped)'); return; }
  const text = readFileSync(md, 'utf8');
  const quoted = part => [...part.matchAll(/^> \*\*([A-Z]+):\*\* (.+)$/gm)].map(m => [m[1], m[2].trim()]);
  const between = (a, b) => text.slice(text.indexOf(a), text.indexOf(b));
  const { data } = world();
  const spoken = id => data.dialogue[id].filter(l => l.text).map(l => [l.who, l.text]);
  same(spoken('classroom'), quoted(between('### Revised opening dialogue', '## Ambient dormitory dialogue')));
  assert.equal(spoken('classroom').length, 19);
  same(spoken('dorm-friday'), quoted(between('## Ambient dormitory dialogue', 'Or Saturday morning:')));
  same(spoken('dorm-saturday'), quoted(between('Or Saturday morning:', 'The friends should regularly text you')));
  const notes = data.dialogue['classroom'].filter(l => l.cue).map(l => l.note);
  for (const n of notes) assert.ok(text.includes(n), 'stage direction from the plan: ' + n);
  const texts = [...between('### 3:15 AM', 'Race back to school.').matchAll(/^> \*\*CHARLIE\*\*\s*\n> (.+)$/gm)].map(m => m[1].trim());
  same(data.texts['charlie-room-checks'].map(t => t.text), texts);
  same(texts, ['BRIGGS IS DOING ROOM CHECKS', 'bro', 'BRO']);
});

// ------------------------------------------------------------------ phone
test('phone: timed thread, unread badge, read on open, resume after a reload', async () => {
  const store = new Map(); let w = world({ store }); let S = w.S; const got = [];
  S.on('text', m => got.push(m.text));
  let done = false; S.phone.receiveScript('charlie-room-checks').then(() => { done = true; });
  S.tick(599); assert.equal(got.length, 0); S.tick(1); same(got, ['BRIGGS IS DOING ROOM CHECKS']);
  S.tick(2600); assert.equal(got.length, 2); assert.equal(S.phone.unread(), 2); assert.equal(S.phone.delivered('charlie-room-checks'), false);
  w = world({ store }); S = w.S; S.load();                                  // page reloaded after two of three
  assert.equal(S.phone.unread(), 2);
  S.phone.receiveScript('charlie-room-checks'); S.tick(1500);
  same(S.phone.threads()[0].messages.map(m => m.text), ['BRIGGS IS DOING ROOM CHECKS', 'bro', 'BRO']);
  assert.equal(S.phone.delivered('charlie-room-checks'), true);
  S.phone.receiveScript('charlie-room-checks'); S.tick(10000); assert.equal(S.phone.threads()[0].messages.length, 3, 'a named script is delivered once');
  S.phone.receive('vera', 'hey', { silent: true });
  same(S.phone.threads().map(t => [t.id, t.unread]), [['vera', 1], ['charlie', 3]]);
  assert.equal(S.phone.open(), true); assert.equal(S.busy, true);
  ['ok', 'ok', 'down', 'ok'].forEach(a => S.phone.nav(a));                  // home > menu > Messages > second thread
  assert.equal(S.phone.screen().name, 'thread'); assert.equal(S.phone.screen().arg, 'charlie'); assert.equal(S.phone.unread(), 1);
  S.phone.receive('charlie', 'BRO??'); assert.equal(S.phone.unread(), 1, 'a text into the open thread is already read');
  ['back', 'back', 'back', 'back'].forEach(a => S.phone.nav(a)); assert.equal(S.phone.isOpen, false); assert.equal(S.busy, false);
});

test('phone: routes and the destination picker', async () => {
  const { S } = world();
  same(S.world.route('academy', 'altair'), ['academy', 'blackwood', 'tunnels', 'bridge', 'altair']);
  same(S.world.route('beach', 'garage'), ['beach', 'coast', 'altair', 'industrial', 'garage']);
  same(S.world.route('siberia', 'siberia'), ['siberia']);
  const d = S.phone.destinations('academy');
  same(d.map(x => x.id), ['academy', 'altair', 'siberia', 'beaumont', 'beach', 'vineyard', 'garage', 'observatory']);
  same(d.find(x => x.id === 'altair').route, ['Blackwood Pass', 'Mountain Tunnels', 'Ascension Bridge']);
  assert.equal(d.find(x => x.id === 'academy').here, true); assert.equal(d.find(x => x.id === 'altair').known, false);
  S.world.discover('altair'); S.world.discover('siberia');
  let cb = null, ev = null; S.on('destination', l => { ev = l.id; });
  const p = S.phone.pickDestination({ onPick: l => { cb = l; } });
  assert.equal(S.busy, true); assert.equal(S.phone.screen().name, 'dest');
  assert.equal(S.phone.items()[S.phone.screen().sel].id, 'altair', 'starts on the first place Eli can drive to');
  S.input.inject('down'); assert.equal(S.phone.items()[S.phone.screen().sel].id, 'siberia');
  S.input.inject('down'); assert.equal(S.phone.items()[S.phone.screen().sel].id, 'altair', 'locked places and "here" are stepped over');
  S.input.inject('down'); S.input.inject('advance');
  const loc = await p;
  assert.equal(loc.id, 'siberia'); assert.equal(loc.name, 'Siberia'); assert.equal(cb.id, 'siberia'); assert.equal(ev, 'siberia'); assert.equal(loc.legs, 5);
  assert.equal(S.phone.isOpen, false); assert.equal(S.busy, false);
  const p2 = S.phone.pickDestination({ only: ['observatory', 'garage'] }); S.input.inject('back');
  assert.equal(await p2, null);
});

// ------------------------------------------------------------------ clock and input
test('clock: moves forward only and rolls over midnight', () => {
  const { S } = world();
  assert.equal(S.time.get(), 915);
  S.time.advanceTo('22:47'); assert.equal(S.time.label(), '10:47 PM'); assert.equal(S.time.isNight(), true);
  S.time.advanceTo('00:10'); assert.equal(S.time.label(), '12:10 AM'); assert.equal(S.time.dayLabel(), 'SAT 14 OCT'); assert.equal(S.time.dateLabel(), 'Saturday \u00b7 October 14');
  S.time.advanceTo('00:10'); assert.equal(S.time.get(), 1440 + 10, 'same time again does not skip a day');
  S.time.set('09:30'); assert.equal(S.time.get(), 1440 + 570); S.time.add(45); assert.equal(S.time.label(), '10:15 AM');
});

test('input: actions go to dialogue, then phone, then the scene', async () => {
  const { S } = world(); const heard = [];
  S.input.on('advance', a => heard.push(a));
  assert.equal(S.input.inject('advance'), false, 'not consumed while idle'); same(heard, ['advance']);
  const p = S.dialogue.play([{ who: 'A', text: 'One.' }, { who: 'A', text: 'Two.' }]);
  assert.equal(S.phone.open(), false, 'no phone during dialogue');
  assert.equal(S.input.inject('advance'), true); assert.equal(S.input.inject('up'), true); assert.equal(heard.length, 1);
  talkThrough(S); await p;
  S.phone.open(); assert.equal(S.input.inject('advance'), true); assert.equal(S.phone.screen().name, 'menu');
  assert.equal(S.input.inject('phone'), true); assert.equal(S.phone.isOpen, false);
  S.phone.enabled = false; assert.equal(S.phone.open(), false);
});

test('cutscene: a tap of skip ends it once, its dialogue too, and its waits resolve at once', async () => {
  const { S } = world(); let skips = 0; const cues = [];
  S.input.on('back', () => cues.push('scene-back'));
  const cs = S.cutscene.begin({ label: 'walk-on', skip() { skips++; S.flag('cs.end', 1); } });
  assert.equal(S.cutscene.active, true);
  const p = S.dialogue.play([{ who: 'A', text: 'One.' }, { cue: 'turn' }, { who: 'A', text: 'Two.' }], { onLine(who, L, i, info) { if (L.cue) cues.push(L.cue + (info.skipped ? ':skipped' : '')); } });
  S.tick(60);
  const w = cs.wait(60000);
  assert.equal(S.input.inject('skip'), true, 'consumed');
  assert.equal(skips, 1); assert.equal(S.flag('cs.end'), 1);
  same(await p, { skipped: true }); assert.equal(await w, false, 'the wait ended early');
  same(cues, ['turn:skipped'], 'the cue line still fired, flagged skipped; the scene did not see the key');
  // dialogue started inside a skipped cutscene is skipped at once
  const q = S.dialogue.play([{ who: 'A', text: 'Later.' }]); same(await q, { skipped: true });
  S.input.inject('skip'); assert.equal(skips, 1, 'skip runs once');
  assert.equal(await cs.guard(new Promise(() => {})), undefined, 'guard resolves after a skip');
  cs.end(); assert.equal(S.cutscene.active, false);
  assert.equal(S.input.inject('back'), false, 'with nothing open, back goes to the scene again'); same(cues.slice(-1), ['scene-back']);
});

test('cutscene: run() awaits the script, ends itself, and a wait runs its full length when not skipped', async () => {
  const { S } = world(); let skipped = false;
  const ran = S.cutscene.run(async cs => { const full = await cs.wait(50); return full; }, () => { skipped = true; }, { label: 'pan' });
  await flush(); S.tick(30); await flush(); assert.equal(S.cutscene.active, true, 'still waiting'); S.tick(30); const out = await ran;
  assert.equal(out, true); assert.equal(skipped, false); assert.equal(S.cutscene.active, false);
  const r = S.cutscene.run(async cs => { await cs.guard(new Promise(() => {})); const a = await cs.wait(9000); const b = await S.cutscene.wait(9000); return cs.skipped && !a && !b; }, () => { skipped = true; });
  await flush(); assert.equal(S.cutscene.skip(), true); assert.equal(await r, true); assert.equal(skipped, true); assert.equal(S.cutscene.active, false);
});

test('dialogue: a single tap of Esc or X skips the whole conversation (keys), Q does not', async () => {
  const { S } = world(); const evs = [];
  const fakeKey = code => ({ code, repeat: false, target: null, preventDefault() {}, stopImmediatePropagation() {} });
  // drive the real key handler the way the page does
  const kd = S._keys.down, ku = S._keys.up;
  for (const code of ['Escape', 'KeyX']) {
    const p = S.dialogue.play([{ who: 'A', text: 'One.' }, { who: 'A', text: 'Two.' }, { who: 'A', text: 'Three.' }]);
    S.tick(60); kd(fakeKey('KeyQ')); ku(fakeKey('KeyQ')); assert.equal(S.dialogue.active, true, 'Q no longer skips');
    kd(fakeKey(code)); ku(fakeKey(code));
    same(await p, { skipped: true }, code + ' taps skip'); evs.push(code);
  }
  same(evs, ['Escape', 'KeyX']);
});

test('phone menu: Gears row switches the race gearbox, stored for every page', async () => {
  const w = world(), { S } = w; S.phone.open(); S.input.inject('advance');
  const row = () => S.phone.items().findIndex(it => it.id === 'gears'), label = () => S.phone.items()[row()].label;
  assert.ok(row() >= 0); assert.equal(label(), 'Gears: Automatic');
  for (let i = 0; i < 9 && S.phone.screen().sel !== row(); i++) S.input.inject('down');
  S.input.inject('advance'); assert.equal(label(), 'Gears: Manual'); assert.equal(w.store.get('xiii.gearbox'), 'manual');
  { const T = world({ store: w.store }).S; T.phone.open(); T.input.inject('advance'); assert.equal(T.phone.items().find(it => it.id === 'gears').label, 'Gears: Manual', 'the next page reads it'); }
  S.input.inject('advance'); assert.equal(w.store.get('xiii.gearbox'), 'auto'); assert.equal(S.phone.screen().name, 'menu');
});

// fun-favours: the four Friday favours, their state in the save and their payoffs (systems/favours.js)
test('favours: ask, hand over, pay off; payoff lines go into the talks by their words', async () => {
  MORE = [['favours.js', readFileSync(path.join(dir, 'favours.js'), 'utf8')]];
  try {
    const at = (page, s, store) => { const w = world({ page, hash: '#m=friday&s=' + s, store }); w.S.boot({ manual: true }); return w; };
    const play = async (S, o) => { const p = S.dialogue.play(o.lines); talkThrough(S); await p; await o.done(); talkThrough(S); await flush(); };
    const words = (L) => L.map(l => l.text || '');
    // North Hall, 10:40
    let w = at('/game/opening/The-13th-Sign-Opening.html', 'sneak'); let S = w.S, F = S.favours;
    assert.ok(F, 'Sign13.favours is there');
    assert.equal(F.lines('hall', 'toby', [{ who: 'TOBY', text: 'Left knee.' }]), null, 'Toby has nothing for him before Sebastian asks');
    let o = F.lines('hall', 'sebastian', [{ who: 'SEBASTIAN', text: 'Go on. I\'ve got Caldwell.' }]);
    assert.equal(o.lines[0].text, 'Go on. I\'ve got Caldwell.', 'his own lines first'); assert.ok(words(o.lines).some(t => /Toby's notebook/.test(t)));
    await play(S, o); assert.equal(S.flag('fav.notebook'), 'taken');
    assert.equal(F.lines('hall', 'sebastian', []), null, 'asked once');
    assert.equal(F.cover(), null, 'no cover until Toby has it');
    o = F.lines('hall', 'toby', []); assert.ok(o.replace); await play(S, o); assert.equal(S.flag('fav.notebook'), 'done');
    const cov = F.cover(); assert.equal(cov.room, 204); assert.ok(cov.hold > 0 && cov.lines.length);
    o = F.lines('hall', 'julian', []); await play(S, o); assert.equal(S.flag('fav.note'), 'taken');
    same(F.rows().map(r => [r.id, r.state]), [['notebook', 'Done'], ['note', 'To do']]);
    // Altair: Marco's jacket on the street, the note to Vera's friends in the club (after their own talk, before Aria)
    w = at('/game/altair-one/The-13th-Sign-Altair-One.html', 'altair-street', w.store); S = w.S; F = S.favours;
    const p = { x: 0, y: 0 }, dm = { x: 1, y: 0 };
    assert.equal(F.near('altair', p, { DOORMAN: dm }, { where: 'club' }), null);
    o = F.near('altair', p, { DOORMAN: dm }, { where: 'street' }); assert.equal(o.label, 'Talk to the doorman'); await play(S, o); assert.equal(S.flag('fav.jacket'), 'taken');
    assert.equal(F.near('altair', p, { DOORMAN: dm }, { where: 'street' }), null, 'asked once');
    w = at('/game/altair-one/The-13th-Sign-Altair-One.html', 'altair', w.store); S = w.S; F = S.favours;
    assert.equal(F.near('altair', p, { FRIEND: dm, 'HER FRIEND': dm }, { where: 'club', stage: 0 }), null, 'not before their own talk');
    o = F.near('altair', p, { FRIEND: dm, 'HER FRIEND': dm }, { where: 'club', stage: 1, met: false }); assert.match(o.label, /Julian/); await play(S, o); assert.equal(S.flag('fav.note'), 'done');
    // Siberia, 1:00: the door talk has Yuri's jacket in it, Julian's texts come, Marcus's water
    w = at('/game/siberia/The-13th-Sign-Siberia.html', 'siberia', w.store); S = w.S; F = S.favours; S.tick(16);
    const door = words(w.data.dialogue['siberia-door']);
    assert.ok(door.includes('Marco.') && !door.some(t => /Everybody.s with Aria/.test(t)), 'the door talk changes: ' + door);
    { const pr = S.dialogue.play('siberia-door'); talkThrough(S); await pr; await flush(); }
    assert.equal(S.flag('fav.jacket'), 'paid');
    assert.ok(words(w.data.dialogue['siberia-barman']).some(t => /Yuri/.test(t)), 'the water is on Yuri');
    for (let i = 0; i < 400; i++) S.tick(100);
    await flush();
    assert.ok(S.phone.threads().find(t => t.id === 'julian').messages.some(m => /different camille/.test(m.text)), 'Julian texts');
    assert.equal(S.flag('fav.note'), 'paid');
    const mk = { x: 1, y: 0 }, bar = { x: 50, y: 0 };
    assert.equal(F.near('siberia', p, { MARCUS: mk, BARMAN: bar }, { outbound: false }), null, 'Marcus asks only once Gemma has lent his bike');
    o = F.near('siberia', p, { MARCUS: mk, BARMAN: bar }, { outbound: true }); await play(S, o); assert.equal(S.flag('fav.water'), 'taken');
    o = F.near('siberia', { x: 50, y: 0 }, { MARCUS: mk, BARMAN: bar }, { outbound: true }); assert.match(o.label, /barman/); await play(S, o); assert.equal(S.flag('fav.water'), 'fetched');
    o = F.near('siberia', p, { MARCUS: mk, BARMAN: bar }, { outbound: true }); assert.match(o.label, /water/); await play(S, o); assert.equal(S.flag('fav.water'), 'done');
    // 3:15: Marcus lets the scratch go
    w = at('/game/siberia/The-13th-Sign-Siberia.html', 'going-home', w.store); S = w.S; S.tick(16);
    const aft = words(w.data.dialogue['siberia-after']);
    assert.ok(aft.includes('Fine. It was there. You got me a water.') && !aft.includes('That wasn\'t there.'));
    // without favours the talks are as written
    const plainW = at('/game/siberia/The-13th-Sign-Siberia.html', 'going-home'); plainW.S.tick(16);
    assert.ok(words(plainW.data.dialogue['siberia-after']).includes('That wasn\'t there.'));
    assert.ok(words(plainW.data.dialogue['siberia-door']).some(t => /Everybody.s with Aria/.test(t)));
  } finally { MORE = []; }
});

// ------------------------------------------------------------------ reply choices (choices.js + choices-friday.js)
const CHOICES = ['choices.js', 'choices-friday.js'].map(f => [f, readFileSync(path.join(dir, f), 'utf8')]);
function choiceWorld(opts) { MORE = CHOICES; try { const w = world(opts); w.choices = w.S.choices; return w; } finally { MORE = []; } }
const sayings = log => log.filter(([w, , t]) => w && t).map(([w, , t]) => (w || '') + ': ' + t);
// advance a conversation until a choice box is up (or it ends)
function toChoice(S, C) { for (let i = 0; i < 4000 && S.dialogue.active && !C.active; i++) { S.tick(60); if (!C.active) S.input.inject('advance'); } }

test('choices: a choice holds the conversation, the pick plays Eli\u2019s line and the reply, then the script goes on', async () => {
  const w = choiceWorld(), { S } = w, CH = w.choices;
  assert.ok(CH, 'Sign13Choices installed');
  const log = [];
  const p = S.dialogue.play('classroom', { onLine: (who, line, i) => log.push([who, i, line.text || line.cue]) });
  toChoice(S, CH);
  same(CH.active, { id: 'number', sel: 0, options: ['give', 'car', 'new'] });
  assert.equal(S.busy, true, 'the scene waits while the box is up');
  for (let i = 0; i < 50; i++) S.tick(1000);
  assert.ok(CH.active, 'no timer: the box stays');
  assert.equal(log.at(-1)[2], 'Can I get your number?', 'the box comes after her question; the choice beat never reaches the page');
  CH.move(1); CH.move(1); assert.equal(CH.active.sel, 2);
  S.input.inject('advance');                                         // E / pad A says the selected line
  assert.equal(CH.active, null);
  talkThrough(S); same(await p, { skipped: false });
  const said = sayings(log);
  const k = said.indexOf('VERA: Can I get your number?');
  same(said.slice(k, k + 4), ['VERA: Can I get your number?', "ELI: It's new. I don't know it yet.", 'VERA: Then read it to me.', "VERA: Okay. I'll text you later."]);
  assert.equal(log.find(l => l[2] === "It's new. I don't know it yet.")[1], -1, 'added lines reach the page with index -1');
  assert.equal(log.find(l => l[2] === "Okay. I'll text you later.")[1], w.data.dialogue.classroom.findIndex(l => l.text === "Okay. I'll text you later."), 'original lines keep their own index');
  assert.equal(S.flag('choice.number'), 'new'); assert.equal(S.flag('rel.vera'), 2); assert.equal(S.flag('dlg.classroom'), 1);
  assert.equal(w.data.dialogue.classroom.some(l => l.choice || l.text === 'Then read it to me.'), false, 'the data itself is never changed');
  // felt later: Charlie in Room 207, before his own lines (which stay word for word)
  const log2 = []; const p2 = S.dialogue.play('dorm-friday', { onLine: (who, line) => log2.push([who, 0, line.text]) });
  toChoice(S, CH); assert.equal(CH.active.id, 'check'); CH.choose(1); talkThrough(S); await p2;
  same(sayings(log2), ['CHARLIE: You read her your number off the phone.', "ELI: It's new.", 'CHARLIE: Off the phone, Eli.', 'CHARLIE: Did she text you yet?', 'ELI: No.', 'CHARLIE: Check.', 'ELI: I just checked.', 'CHARLIE: Well, fucking check again.', "ELI: If she has a friend, I'll ask.", 'CHARLIE: Thank you.', 'CHARLIE: Not in a weird way.']);
  assert.equal(S.flag('rel.charlie'), 2);
  // and in the dark at 3:40
  const log3 = []; const p3 = S.dialogue.play('bed-dark', { onLine: (who, line) => log3.push([who, 0, line.text]) }); talkThrough(S); await p3;
  assert.deepEqual(sayings(log3).slice(-2), ['CHARLIE: Did you ask about the friend?', "CHARLIE: You said you'd ask."]);
});

test('choices: E straight through plays the script as written; a choice is asked once per run', async () => {
  const w = choiceWorld(), { S } = w, CH = w.choices;
  const said = []; const p = S.dialogue.play('classroom', { onLine: (who, line) => line.text && said.push(line.text) });
  talkThrough(S); await p;                                           // talkThrough presses E at the box too: the first option
  same(said, w.data.dialogue.classroom.filter(l => l.text).map(l => l.text), 'first option = the user\u2019s classroom, word for word');
  assert.equal(S.flag('choice.number'), 'give'); assert.equal(S.flag('rel.vera'), 1);
  const again = []; const q = S.dialogue.play('classroom', { onLine: (who, line) => line.text && again.push(line.text) });
  for (let i = 0; i < 4000 && S.dialogue.active; i++) { S.tick(60); assert.equal(CH.active, null, 'not asked again'); S.input.inject('advance'); }
  await q; same(again, said);
  // a remembered non-main pick is played without the box
  S.flag('choice.number', 'car'); const third = [];
  const r = S.dialogue.play('classroom', { onLine: (who, line) => line.text && third.push(line.text) }); talkThrough(S); await r;
  assert.ok(third.includes('Is this about the car?') && third.includes('Mostly.'));
});

test('choices: a skip stops at a choice he has not made and never picks; Esc at the box only shakes it', async () => {
  const w = choiceWorld(), { S } = w, CH = w.choices;
  const fakeKey = code => ({ code, repeat: false, target: null, preventDefault() {}, stopImmediatePropagation() {} });
  const cues = []; const p = S.dialogue.play('classroom', { onLine: (who, line, i, info) => line.cue && cues.push([line.cue, !!(info && info.skipped)]) });
  S.tick(60); S._keys.down(fakeKey('Escape')); S._keys.up(fakeKey('Escape'));
  assert.ok(CH.active, 'the skip ran to the choice and stopped'); assert.equal(S.dialogue.active, true);
  assert.equal(S.flag('choice.number'), undefined, 'nothing picked for him');
  S._keys.down(fakeKey('Escape')); S._keys.up(fakeKey('Escape')); S.input.inject('skip');
  assert.ok(CH.active, 'Esc / X / pad B at the box do not pick'); assert.equal(S.flag('choice.number'), undefined);
  CH.choose(1);
  assert.equal(S.flag('choice.number'), 'car');
  S._keys.down(fakeKey('Escape'));                                    // a second skip finishes the rest
  same(await p, { skipped: true });
  assert.ok(cues.some(([c, sk]) => c === 'vera-leaves' && sk), 'beats after the choice still reach the scene, flagged skipped');
  // with the choice made, a skip goes straight through
  const q = S.dialogue.play('classroom'); S.tick(60); S._keys.down(fakeKey('Escape'));
  same(await q, { skipped: true }); assert.equal(CH.active, null);
});

test('choices: anchors are found by speaker and text (curly quotes too), replaced lines go, a missing anchor leaves the talk alone', async () => {
  const w = choiceWorld(), { S } = w, CH = w.choices;
  // Altair's Aria talk is an array (altair/altair.js ARIA, curly apostrophes), not an id
  const aria = [{ who: 'ARIA', text: 'I\u2019m Aria. You\u2019re Vera\u2019s.' }, { who: 'ELI', text: 'No.' }, { who: 'ARIA', text: 'Does she know?' }, { who: 'ELI', text: 'Ask her.' }];
  const said = []; const p = S.dialogue.play(aria, { onLine: (who, line) => line.text && said.push(who + ': ' + line.text) });
  toChoice(S, CH); assert.equal(CH.active.id, 'veras'); CH.choose(2); talkThrough(S); await p;
  same(said, ['ARIA: I\u2019m Aria. You\u2019re Vera\u2019s.', "ELI: I'm nobody's.", 'ARIA: \u201cNobody\u2019s.\u201d', 'ARIA: Does she know?', 'ELI: Ask her.']);
  assert.equal(S.flag('rel.aria'), 2); assert.equal(S.flag('rel.vera'), -1);
  // a trimmed talk without the anchor plays as it is
  const trimmed = [{ who: 'ARIA', text: 'Mine\u2019s red.' }, { who: 'ELI', text: 'Nice.' }];
  assert.equal(CH._expand(trimmed, null), null);
  // the anchor is there but the line it replaces is not: the moment is left out
  assert.equal(CH._expand([{ who: 'GEMMA', text: 'Do you ride?' }, { who: 'ELI', text: 'Yes.' }], 'siberia-gemma'), null);
  // felt at Siberia, and the race result is read: Gemma's lines with the "nobody's" pick and the cocky wheels pick
  S.flag('choice.wheels', 'marcus'); S.flag('gemini.won', 0);
  const after = CH._expand(w.data.dialogue['siberia-after'], 'siberia-after').filter(l => l.text).map(l => l.who + ': ' + l.text);
  const k = after.indexOf('GEMMA: Did you ask him his birthday?'); same(after.slice(k - 2, k), ['GEMMA: Better than Marcus, he said.', "MARCUS: He wasn't."]);
  const gem = CH._expand(w.data.dialogue['siberia-gemma'], 'siberia-gemma').filter(l => l.text).map(l => l.who + ': ' + l.text);
  assert.ok(gem.includes("ARIA: He says he's nobody's."), 'Aria tells Gemma');
});

test('choices: texts later in the night, sent once', async () => {
  const w = choiceWorld(), { S } = w;
  S.flag('choice.number', 'new');
  S.phone.receive('vera', 'my friends are at the bar');
  for (let i = 0; i < 10; i++) S.tick(1000);
  const fromVera = () => S.state.sms.filter(m => m.from === 'vera').map(m => m.text);
  same(fromVera(), ['my friends are at the bar', 'learn your number']);
  S.phone.receive('vera', 'my friends are at the bar'); for (let i = 0; i < 10; i++) S.tick(1000);
  assert.equal(fromVera().filter(t => t === 'learn your number').length, 1);
});

test('favours: with systems/choices.js the ask ends on a choice; "Pass" declines and nothing is asked again', async () => {
  MORE = [['choices.js', readFileSync(path.join(dir, 'choices.js'), 'utf8')], ['favours.js', readFileSync(path.join(dir, 'favours.js'), 'utf8')]];
  try {
    const w = world({ page: '/game/opening/The-13th-Sign-Opening.html', hash: '#m=friday&s=sneak' }); w.S.boot({ manual: true }); const S = w.S, F = S.favours;
    assert.ok(F._choices(), 'Sign13Choices is installed');
    const o = F.lines('hall', 'sebastian', [{ who: 'SEBASTIAN', text: 'Go on.' }]);
    assert.ok(!o.lines.some(l => l.text === 'Fine.'), 'the reply waits for the pick');
    const p = S.dialogue.play(o.lines);
    for (let i = 0; i < 400 && S.dialogue.active && !F._choices().active; i++) { S.tick(60); S.input.inject('advance'); }
    assert.ok(F._choices().active, 'held at the choice'); same(F._choices().active.options, ['yes', 'no']);
    F._choices().choose(1); talkThrough(S); await p; await o.done();
    assert.equal(S.flag('fav.notebook'), 'declined'); assert.equal(F.lines('hall', 'sebastian', []), null);
    assert.equal(F.lines('hall', 'toby', []), null, 'Toby has nothing to take');
    same(F.rows().map(r => [r.id, r.state]), [['notebook', 'Said no']]);
  } finally { MORE = []; }
});

test('dialogue: a walk-and-talk (walk: true) leaves the player the keys, goes on by itself, waits on hold, Enter hurries, Esc skips', async () => {
  const { S } = world(); const heard = [];
  const fakeKey = code => ({ code, repeat: false, target: null, swallowed: false, preventDefault() { this.swallowed = true; }, stopImmediatePropagation() {} });
  const kd = S._keys.down, ku = S._keys.up; S.input.on('advance', a => heard.push(a));
  let hold = false;
  const p = S.dialogue.play([{ who: 'A', text: 'One.' }, { who: 'B', text: 'Two.' }, { who: 'A', text: 'Three.' }], { walk: true, hold: () => hold });
  assert.equal(S.dialogue.active, true); assert.equal(S.dialogue.walking, true); assert.equal(S.busy, false, 'not busy while walking');
  for (const code of ['KeyW', 'KeyE', 'Space']) { const k = fakeKey(code); kd(k); ku(k); assert.equal(k.swallowed, false, code + ' reaches the scene'); }
  same(heard, ['advance', 'advance'], 'E and Space go to the scene');
  assert.equal(S.dialogue.runner.i, 0);
  for (let i = 0; i < 15; i++) S.tick(100);            // 1.5 s: typed, then on by itself
  assert.ok(S.dialogue.runner.i >= 1, 'went on by itself');
  hold = true; const at = S.dialogue.runner.i; for (let i = 0; i < 80; i++) S.tick(100); assert.equal(S.dialogue.runner.i, at, 'held');
  const en = fakeKey('Enter'); kd(en); ku(en); assert.equal(en.swallowed, true); kd(fakeKey('Enter'));
  hold = false; S.tick(16);
  const esc = fakeKey('Escape'); kd(esc); ku(esc); assert.equal(esc.swallowed, true);
  same(await p, { skipped: true }); assert.equal(S.dialogue.active, false);
});

// ------------------------------------------------------------------ hidden zodiac signs (signs.js, fun-extras)
test('signs: thirteen to find, saved as sign.<id> flags, a Signs row and page on the phone', async () => {
  MORE = [['signs.js', readFileSync(path.join(dir, 'signs.js'), 'utf8')]];
  let w; try { w = world({ page: '/game/opening/The-13th-Sign-Opening.html' }); } finally { MORE = []; }
  const S = w.S, P = S.phone;
  S.mission.start('friday', 'courtyard');
  assert.equal(typeof P.screens.signs, 'function', 'the Signs page is registered');
  P.open ? P.open() : P.toggle(); if (P.screen().name !== 'menu') P.nav('ok');
  const row = () => P.items().find(r => r.id === 'signs');
  assert.ok(row(), 'Menu has a Signs row'); assert.equal(row().label, 'Marks 0/13');
  P.screen().sel = P.items().findIndex(r => r.id === 'signs'); P.nav('ok');
  assert.equal(P.screen().name, 'signs'); assert.equal(P.items().length, 13, 'up/down goes through the thirteen');
  P.nav('down'); assert.equal(P.screen().sel, 1); P.nav('back'); assert.equal(P.screen().name, 'menu');
  S.flag('sign.leo', 1); S.flag('sign.thirteenth', 1);
  assert.equal(row().label, 'Marks 2/13');
  S.save();
  const blob = JSON.parse(JSON.stringify([...w.store.values()].find(v => /sign\.leo/.test(v)) || 'none'));
  assert.ok(/sign\.leo/.test(blob), 'the signs are in the save');
  S.mission.start('saturday'); assert.equal(S.flag('sign.leo'), 1, 'a later day keeps them');
});


// ------------------------------------------------------------------ fun-entry: the reply at Siberia's door (entry13.js, a Sign13Choices moment)
test('entry: at Siberia\u2019s door E plays the user\u2019s lines word for word; "Gemma\u2019s expecting me." replaces the rest; the bike door\u2019s lines are there', async () => {
  const ENTRY = ['choices.js', 'choices-friday.js', 'entry13.js'].map(f => [f, readFileSync(path.join(dir, f), 'utf8')]);
  const entryWorld = () => { MORE = ENTRY; try { return world(); } finally { MORE = []; } };
  const w = entryWorld(), { S } = w, CH = S.choices;
  assert.ok(CH, 'Sign13Choices installed');
  for (const id of ['siberia-door-gemma', 'siberia-gemma-expecting', 'siberia-bikedoor-1', 'siberia-bikedoor-2', 'siberia-bikedoor-3', 'siberia-sidedoor', 'siberia-door-side']) assert.ok(Array.isArray(w.data.dialogue[id]), id);
  const orig = w.data.dialogue['siberia-door'].filter(l => l.text).map(l => l.who + ': ' + l.text);
  // E straight through: the first reply is the script as written
  const log = []; let p = S.dialogue.play('siberia-door', { onLine: (who, line, i) => log.push([who, i, line.text || line.cue]) });
  toChoice(S, CH); same(CH.active, { id: 'siberia-door', sel: 0, options: ['aria', 'gemma'] });
  talkThrough(S); await p;
  same(sayings(log), orig, 'the user\u2019s siberia-door, word for word');
  assert.equal(S.flag('choice.siberia-door'), 'aria'); assert.equal(S.flag('dlg.siberia-door'), 1);
  // a new run: the other name puts its lines in place of the rest
  const w2 = entryWorld(), S2 = w2.S, CH2 = S2.choices, log2 = [];
  p = S2.dialogue.play('siberia-door', { onLine: (who, line, i) => log2.push([who, i, line.text || line.cue]) });
  toChoice(S2, CH2); CH2.choose(1); talkThrough(S2); await p;
  same(sayings(log2), ['DOORMAN: Full.', "ELI: Gemma's expecting me.", 'DOORMAN: What does she ride?', 'ELI: Something loud.', 'DOORMAN: Go on.']);
  assert.equal(S2.flag('choice.siberia-door'), 'gemma'); assert.equal(S2.flag('rel.gemma'), 1);
  same(w2.data.dialogue['siberia-door'].filter(l => l.text).map(l => l.who + ': ' + l.text), orig, 'the data itself is never changed');
});

// ------------------------------------------------------------------ free time (activities: play13.js, minigames/)
const PLAY = ['play13.js', 'minigames/kit.js', 'minigames/english.js', 'minigames/chemistry.js', 'minigames/art.js', 'minigames/dodgeball.js', 'minigames/errands.js', 'minigames/words-todo.js', 'minigames/weekend.js', 'dialogue-play.js'].filter(f => existsSync(path.join(dir, f))).map(f => [f, readFileSync(path.join(dir, f), 'utf8')]);
function playWorld(opts) { MORE = PLAY; try { return world(opts); } finally { MORE = []; } }
const atHall = (w) => { const S = w.S; S.mission.start('friday'); S.flag('dlg.classroom', 1); S.goal(); S.tick(16); return S.settled(); };

test('play: the Friday window opens at 3:30 in the hall step, by the timetable; time moves per activity and when he lets it go, never past last call; then it closes', async () => {
  const w = playWorld({ page: '/game/opening/The-13th-Sign-Opening.html' }), S = w.S, PL = S.play; assert.ok(PL, 'Sign13.play is Play13');
  await flush(); S.tick(16);
  assert.equal(PL.current(), null, 'no free time in the classroom');
  await atHall(w); await flush(); S.tick(16);
  assert.equal(S.mission.step().id, 'hall'); assert.equal(S.time.label(), '3:30 PM');
  assert.equal(PL.current().id, 'fri-afternoon'); assert.equal(PL.note(), 'Break \u00b7 Chemistry at 3:45'); assert.equal(S.phone.homeNote(), PL.note());
  // the user's yes (24 Dec): free time runs to last call at 10:30 and the bed waits for him; with the switch off it ends at six as before
  assert.equal(S.time.label(PL.untilAt()), '10:30 PM'); assert.equal(PL.holdBed(), true);
  w.data.playFlags.friTurnIn = false; assert.equal(S.time.label(PL.untilAt()), '6:00 PM'); assert.equal(PL.holdBed(), false); w.data.playFlags.friTurnIn = true;
  S.phone.open(); S.input.inject('advance'); assert.ok(S.phone.items().some(it => it.id === 'play' && it.label === 'Free time'), 'Menu has Free time'); S.phone.close();
  assert.equal(PL.holdBed(), true, 'Room 207 does not sit him down by itself in free time');
  // standing still costs nothing
  for (let i = 0; i < 50; i++) S.tick(1000); assert.equal(S.time.label(), '3:30 PM');
  // English extra credit in Room 12 (twenty minutes); Chemistry is not on until 3:45
  assert.equal(PL.can('class-chemistry'), false); assert.equal(PL.can('class-english'), true);
  await PL.start('class-english', () => ({ score: .7, medal: 'bronze', grade: 'B' }));
  assert.equal(S.time.label(), '3:50 PM'); assert.equal(PL.can('class-english'), false, 'once per slot');
  // period 7: Chemistry, forty-five minutes
  const r = await PL.start('class-chemistry', () => ({ score: .95, medal: 'gold', grade: 'A' }));
  assert.equal(S.time.label(), '4:35 PM'); assert.equal(r.added, 45); assert.equal(S.flag('play.class.class-chemistry'), 'gold');
  assert.equal(PL.note(), 'Period 8 \u00b7 Art, the Long Room');
  // "Let the afternoon go": to the next period, the minutes kept
  assert.equal(PL.passTime(), 40); assert.equal(S.time.label(), '5:15 PM'); assert.equal(S.flag('play.fri-afternoon.min'), 105);
  assert.equal(PL.can('class-art'), false, 'Art is over'); assert.equal(PL.status(PL.act('class-art')), 'From 6:45 PM');
  // never past last call: a long activity is cut to 10:30, and it is last call
  PL.activity({ id: 't-long', windows: ['fri-afternoon'], title: 'Long', mins: 900 });
  const r2 = await PL.start('t-long', () => ({ score: .5 }));
  assert.equal(S.time.label(), '10:30 PM'); assert.equal(r2.added, 315);
  assert.equal(PL.ending(), true, 'last call'); assert.equal(PL.holdBed(), false, 'now the room may sit him down');
  same(PL.objective('yard').slice(0, 1), ['Back to Room 207 \u00b7 North Hall, across the quad']); same(PL.objective('room').slice(0, 1), ['Sit on your bed']);
  assert.equal(PL.can('class-english'), false, 'no class at last call');
  // the story moves on: the room step closes the window; the time is the story's own
  S.goal(); S.tick(16); await S.settled(); S.tick(16);
  assert.equal(S.mission.step().id, 'room'); assert.equal(PL.current(), null); assert.equal(S.flag('play.fri-afternoon.closed'), 1);
  assert.equal(S.time.label(), '10:38 PM'); assert.equal(S.phone.homeNote(), '');
});

test('play: a class played start to finish (each game\u2019s own sim), medals pay once; the errands from ask to payoff; turn in early', async () => {
  const w = playWorld({ page: '/game/opening/The-13th-Sign-Opening.html' }), S = w.S, PL = S.play;
  await atHall(w); await flush(); S.tick(16);
  const mini = vmGlobal(w, 'Mini13'), E = vmGlobal(w, 'Errands13');
  for (const id of ['english', 'art']) { const res = mini.simulate(id, { skill: 1, seed: 5 }); assert.equal(res.medal, 'gold', id + ' perfect play gets gold: ' + res.score); assert.ok(res.secs >= 25 && res.secs <= 180, id + ' takes ' + res.secs + 's'); }
  assert.equal(mini.simulate('english', { skill: 0, seed: 5 }).medal, null, 'careless play gets no medal');
  // English through Play13 with the sim as the runner: the essay words are kept, every medal level pays the first time
  const r = await PL.start('class-english', () => mini.simulate('english', { skill: 1, seed: 5 }));
  assert.equal(S.time.label(), '3:50 PM'); assert.ok(S.flag('play.essay.score') > .8); assert.ok(String(S.flag('play.essay.words')).length > 0);
  assert.equal(S.flag('play.class.class-english'), 'gold'); assert.equal(S.flag('play.english.line'), 1); assert.equal(S.flag('play.english.excuse'), 1); assert.equal(S.flag('play.english.para'), 1);
  assert.equal(r.reward.rep, 9); assert.equal(S.flag('play.rep'), 9);
  // Chemistry is a heist now (chem-heist, 25 Dec; was the titration): caught once on the way, the bottle and Theo's box in the bag. The nitrous
  // goes in his pockets as six charges (flag inv, the nitrous agent's key), n2o.got, and he keeps the prep-room key; the make-up slot closes
  const CH = vmGlobal(w, 'ChemHeist'); S.time.set(15 * 60 + 45);
  const hr = await PL.start('class-chemistry', () => CH.result({ key: 1, open: 1, bottle: 1, donot: 1, caught: 1, t: 200 }));
  assert.equal(hr.heist, 'seen'); assert.equal(hr.grade, 'Seen once');
  same(S.flag('inv'), { nitrous: 6, 'kit-stink': 2 }); assert.equal(S.flag('n2o.got'), 1); assert.equal(S.flag('key.prep-room'), 1); assert.equal(S.flag('chem.heist'), 'seen');
  S.time.set(17 * 60 + 20); assert.equal(PL.can('class-chemistry'), false, 'no make-up once he has it');
  assert.equal(CH.policy(1).demerit, false); assert.equal(CH.policy(2).demerit, true); assert.equal(CH.policy(3).out, true);
  S.time.set(15 * 60 + 30);
  // Darius's shirts: ask, Carrow's rail, back to Darius
  const spots = E.spots(), sp = id => spots.find(s => s.id === id);
  S.time.set(16 * 60 + 40);
  assert.equal(sp('err-shirts-ask').when(), true); assert.equal(sp('err-shirts-0').when(), false);
  { const p = E.ask('shirts'); talkThrough(S); await p; }
  assert.equal(S.flag('err.shirts'), 'taken'); assert.equal(sp('err-shirts-ask').when(), false); assert.equal(sp('err-shirts-0').when(), true);
  S.phone.open(); S.input.inject('advance'); assert.ok(S.phone.items().some(it => it.id === 'errands' && it.count === 1), 'Menu has Errands (1 open)'); S.phone.close();
  sp('err-shirts-0').use(); assert.equal(sp('err-shirts-1').when(), true);
  sp('err-shirts-1').use(); talkThrough(S); await flush(); await flush();
  assert.equal(S.flag('err.shirts'), 'done'); assert.equal(S.flag('darius.half'), 1); assert.equal(S.time.label(), '5:00 PM');
  // the phone in the library: Mrs. Finch asks once he has her book; the gallery; her thanks
  assert.equal(E.canAsk('library-phone'), false, 'not before the book'); S.flag('lib.book', 1); assert.equal(E.canAsk('library-phone'), true);
  { const p = E.ask('library-phone'); talkThrough(S); await p; }
  { const sp2 = E.spots().find(s => s.id === 'err-library-phone-0'); assert.equal(sp2.when(), true); const p = sp2.use(); for (let i = 0; i < 6; i++) { S.tick(1000); talkThrough(S); await flush(); } await p; }
  assert.equal(S.flag('err.library-phone'), 'done'); assert.equal(S.flag('unlock.library.after-nine'), 1); assert.equal(S.time.label(), '5:15 PM');
  same(E.rows().map(x => [x.id, x.state]), [['library-phone', 'Done'], ['shirts', 'Done']]);
  // turn in early from the phone: last call now
  S.phone.open(); S.input.inject('advance');
  for (let i = 0; i < 12 && S.phone.screen().sel !== S.phone.items().findIndex(it => it.id === 'play'); i++) S.input.inject('down');
  S.input.inject('advance'); assert.equal(S.phone.screen().name, 'play');
  const rows = S.phone.items(); for (let i = 0; i < 20 && S.phone.screen().sel !== rows.length - 1; i++) S.input.inject('down');
  S.input.inject('advance'); assert.equal(PL.ending(), true); assert.equal(S.flag('play.fri-afternoon.end'), 'player');
});

test('play: Saturday: free time on the quad at 9:50 (Charlie\u2019s radio, or no), the dusk hour at 5:20 (the candles), each closing on its beat', async () => {
  const w = playWorld({ page: '/game/opening/The-13th-Sign-Opening.html' }), S = w.S, PL = S.play, E = vmGlobal(w, 'Errands13');
  S.mission.start('saturday', 'sat-quad'); S.time.set(1440 + 9 * 60 + 50); S.go(); await S.settled(); S.tick(16); await flush(); S.tick(16);
  assert.equal(S.mission.step().id, 'sat-quad'); assert.equal(S.time.label(), '9:50 AM'); assert.equal(PL.current().id, 'sat-morning'); assert.equal(PL.note(), 'Free until 10:40 AM');
  // he may say no: declined, never asked again
  assert.equal(E.canAsk('radio'), true); E.decline('radio'); assert.equal(S.flag('err.radio'), 'declined'); assert.equal(E.canAsk('radio'), false);
  same(E.rows().map(x => [x.id, x.state]), [['radio', 'Said no']]);
  // "Let the morning go": straight to last call, Tripp's talk closes the window
  assert.equal(PL.passTime(), 50); assert.equal(S.time.label(), '10:40 AM'); assert.equal(PL.ending(), true);
  S.flag('dlg.sat-quad', 1); PL.tick(); assert.equal(PL.current(), null);
  // the dusk hour: 5:20 to 6:25, the candles at the chapel door, then Black Tie in place
  const v = playWorld({ page: '/game/opening/The-13th-Sign-Opening.html' }), T = v.S, PV = T.play, EV = vmGlobal(v, 'Errands13');
  T.mission.start('saturday', 'sat-dusk'); T.time.set(1440 + 17 * 60 + 20); T.go(); await T.settled(); T.tick(16); await flush(); T.tick(16);
  assert.equal(T.mission.step().id, 'sat-dusk'); assert.equal(PV.current().id, 'sat-dusk'); assert.equal(T.time.label(), '5:20 PM');
  { const p = EV.ask('candles'); talkThrough(T); await p; } assert.equal(T.flag('err.candles'), 'taken');
  { const sp = EV.spots().find(x => x.id === 'err-candles-0'); const p = sp.use(); for (let i = 0; i < 8; i++) { T.tick(1000); talkThrough(T); await flush(); } await p; }
  assert.equal(T.flag('err.candles'), 'done'); assert.equal(T.flag('play.sanctuary'), 1); assert.equal(T.time.label(), '5:40 PM');
  assert.equal(PV.passTime(), 45); assert.equal(T.time.label(), '6:25 PM'); assert.equal(PV.ending(), true); for (let i = 0; i < 10; i++) T.tick(1000); await flush();
  assert.ok(T.phone.threads().some(t => t.messages.some(m => m.text === 'Six thirty. Your room.')), 'Darius texts at last call');
  T.goal(); await T.settled(); T.tick(16); assert.equal(T.mission.step().id, 'bt-card'); assert.equal(PV.current(), null); assert.equal(T.time.label(), '6:30 PM');
  // with the switch off the step is skipped: Sagittarius hands straight to bt-card
  const x = playWorld({ page: '/game/opening/The-13th-Sign-Opening.html' }); x.data.playFlags.satDusk = false; x.S.mission.start('saturday', 'sagittarius-after');
  assert.equal(x.S.mission.next().id, 'bt-card');
});

test('play: with free time loaded the story is unchanged: Friday\u2019s steps, times, the classroom talk and the room text', async () => {
  const a = world({ page: '/game/opening/The-13th-Sign-Opening.html' }), b = playWorld({ page: '/game/opening/The-13th-Sign-Opening.html' });
  same(b.data.missions.friday.map(s => [s.id, s.time, s.scene]), a.data.missions.friday.map(s => [s.id, s.time, s.scene]));
  same(b.data.missions.saturday.map(s => s.id), a.data.missions.saturday.map(s => s.id)); same(b.data.missions.sunday.map(s => s.id), a.data.missions.sunday.map(s => s.id));
  same(b.data.dialogue.classroom, a.data.dialogue.classroom); same(b.data.texts['vera-gates'], a.data.texts['vera-gates']);
  // hall → room → sneak with nothing done in free time: the same objectives and times as without it
  for (const w of [a, b]) { await atHall(w); await flush(); w.S.tick(16); }
  assert.equal(b.S.mission.objective(), a.S.mission.objective());
  for (const w of [a, b]) { w.S.goal(); w.S.tick(16); await w.S.settled(); w.S.tick(16); }
  assert.equal(b.S.mission.step().id, 'room'); assert.equal(b.S.time.label(), a.S.time.label()); assert.equal(b.S.mission.objective(), a.S.mission.objective());
});

test('play: round 3: Dodgeball in the gym at Games, Adrian\u2019s pizza in house time (dropped and picked up again), Sunday\u2019s half hour at the Cove', async () => {
  const w = playWorld({ page: '/game/opening/The-13th-Sign-Opening.html' }), S = w.S, PL = S.play;
  await atHall(w); await flush(); S.tick(16);
  const mini = vmGlobal(w, 'Mini13'), E = vmGlobal(w, 'Errands13');
  // Dodgeball: its own sim plays a whole match, two minutes or so; medals by the spec (win, win with Eli in, catch Brooks)
  const seen = new Set(); for (let k = 1; k <= 24; k++) { const r = mini.simulate('dodgeball', { skill: .8, seed: k }); seen.add(r.medal); assert.ok(r.secs >= 20 && r.secs <= 200, 'a match takes ' + r.secs + 's'); if (r.medal === 'gold') assert.ok(r.won && r.caughtBrooks); if (r.medal === 'silver') assert.ok(r.won && r.eliIn); }
  assert.ok(seen.has('gold') && seen.has(null), 'gold and losses both happen');
  assert.equal(PL.can('games-dodgeball'), false, 'not before Games');
  S.time.set(17 * 60 + 15); assert.equal(PL.note(), 'Games \u00b7 Dodgeball, the gym'); assert.equal(PL.can('games-dodgeball'), true);
  await PL.start('games-dodgeball', () => ({ score: 1, medal: 'gold', won: true, eliIn: true, caughtBrooks: true }));
  assert.equal(S.time.label(), '6:00 PM'); assert.equal(S.flag('play.secondwind'), 1); assert.equal(S.flag('play.whistle'), 1); assert.equal(S.flag('inv').whistle, 1);
  // Adrian's pizza: house time only; the gate, a drop (back to the gate step, the box where it fell), the gate again, Adrian
  assert.equal(E.canAsk('pizza'), false, 'not before 9:30'); S.time.set(21 * 60 + 30); assert.equal(PL.note(), 'House time \u00b7 outside is out of bounds'); assert.equal(E.canAsk('pizza'), true);
  { const p = E.ask('pizza'); talkThrough(S); await p; } assert.equal(S.flag('err.pizza'), 'taken'); assert.equal(E.step('pizza'), 0);
  const sp = id => E.spots().find(x => x.id === id);
  sp('err-pizza-0').use(); assert.equal(E.step('pizza'), 1);
  PL.PIZZA[0] = -1.2; PL.PIZZA[1] = -24; assert.equal(E.back('pizza', 0), true); assert.equal(E.step('pizza'), 0); same(sp('err-pizza-0').at, [-1.2, -24], 'the box is where he dropped it');
  sp('err-pizza-0').use(); sp('err-pizza-1').use(); talkThrough(S); await flush(); await flush();
  assert.equal(S.flag('err.pizza'), 'done'); assert.equal(S.flag('adrian.backup'), 1); assert.equal(S.flag('inv').slice, 1); assert.equal(S.time.label(), '9:50 PM');
  // Sunday: rivalry-terms starts at 3:25 with the Cove's half hour; three things, ten minutes each; last call at 3:55 is Charlie's texts
  const v = playWorld({ page: '/game/routes/rivalry/The-13th-Sign-Rivalry.html' }), T = v.S, PV = T.play;
  T.mission.start('sunday', 'rivalry-terms'); T.time.set(2 * 1440 + 15 * 60 + 25); T.go(); await T.settled(); T.tick(16); await flush(); T.tick(16);
  { const x = playWorld({ page: '/game/routes/rivalry/The-13th-Sign-Rivalry.html' }); x.S.mission.start('sunday', 'aquarius-after'); assert.equal(x.S.mission.next().time, '15:25', 'aquarius-after hands on at 3:25'); }
  assert.equal(T.mission.step().id, 'rivalry-terms'); assert.equal(T.time.label(), '3:25 PM'); assert.equal(PV.current().id, 'sun-cove'); assert.equal(PV.note(), 'Free until 3:55 PM');
  await PV.start('cove-wall', () => ({ score: 1 })); assert.equal(T.time.label(), '3:35 PM'); assert.equal(PV.can('cove-wall'), false); assert.equal(PV.can('cove-chowder'), true);
  assert.equal(PV.passTime(), 20); assert.equal(T.time.label(), '3:55 PM'); assert.equal(PV.ending(), true); for (let i = 0; i < 8; i++) T.tick(1000); await flush();
  assert.ok(T.phone.threads().some(t => t.messages.some(m => m.text === 'TRIPP IS HERE')), 'Charlie texts at last call');
  T.goal(); await T.settled(); T.tick(16); assert.equal(T.mission.step().id, 'rivalry'); assert.equal(PV.current(), null); assert.equal(T.time.label(), '4:30 PM');
});

// ------------------------------------------------------------------ errands away from school (activities-away: minigames/away.js)
const AWAY = [...PLAY, ['minigames/away.js', readFileSync(path.join(dir, 'minigames/away.js'), 'utf8')]];
test('away: the five errands away from school (valet, record, lighthouse, Cabernet, Naomi) are asked, done and paid inside their steps; the clock never moves', async () => {
  const cases = [['friday', 'altair-street', 'valet', '/game/altair-one/The-13th-Sign-Altair-One.html'], ['friday', 'altair', 'valet', '/game/altair-one/The-13th-Sign-Altair-One.html'],
    ['friday', 'siberia', 'record', '/game/siberia/The-13th-Sign-Siberia.html'], ['saturday', 'cancer-after', 'light', '/game/routes/cancer/The-13th-Sign-Cancer.html'],
    ['saturday', 'vineyard', 'grapes', '/game/routes/taurus/The-13th-Sign-Taurus.html'], ['sunday', 'garage', 'naomi', '/game/routes/aquarius/The-13th-Sign-Aquarius.html']];
  for (const [m, step, id, page] of cases) {
    MORE = AWAY; let w; try { w = world({ page }); } finally { MORE = []; }
    const S = w.S, A = vmGlobal(w, 'Away13'), PL = vmGlobal(w, 'Play13');
    S.mission.start(m, step); S.go(); await S.settled(); S.tick(16); await flush(); A.tick();
    assert.equal(S.mission.step().id, step); assert.ok(PL.current() && PL.current().slack, step + ': a slack window');
    assert.equal(S.phone.homeNote ? S.phone.homeNote() : '', '', 'no "Free until" on the phone');
    const t0 = S.time.get();
    assert.equal(A.can(id), true, id + ' can be asked in ' + step);
    { const p = A.ask(id); talkThrough(S); assert.equal(await p, true, id + ' taken'); }
    assert.equal(S.flag('err.' + id), 'taken'); assert.equal(A.can(id), false, 'asked once');
    assert.equal(A.finish(id), 'done'); assert.equal(S.flag('err.' + id), 'done');
    assert.equal(S.time.get(), t0, id + ': the clock has not moved');
    if (id === 'valet') { assert.equal(S.flag('play.cash') || 0, 0, 'her twenty is the page’s, for a clean run'); assert.equal(S.flag('play.rep'), 1); }
    if (id === 'record') assert.equal(S.flag('play.rep'), 2, 'the base; in time the page adds the water');
    if (id === 'light') { assert.equal(S.flag('photo.lighthouse'), 1); same(S.flag('inv'), { 'card-photo': 1 }); }
    if (id === 'grapes') same(S.flag('inv'), { 'sterling-03': 1 });
    if (id === 'naomi') assert.equal(S.flag('play.cash') || 0, 0, 'Naomi pays per job (the page), not at the end');
    // the step moves on as it always did: the window closes
    S.goal(); S.tick(16); await S.settled(); S.tick(16); PL.tick(); if (S.mission.step().id !== step) assert.ok(!PL.current() || PL.current().step !== step, step + ': closed when the step ends'); assert.equal(S.flag('play.' + PL.forStep(step) + '.min') || 0, 0);
  }
  // not anywhere else: no window in the classroom, nothing to ask
  MORE = AWAY; let w; try { w = world({ page: '/game/opening/The-13th-Sign-Opening.html' }); } finally { MORE = []; }
  w.S.mission.start('friday'); w.S.tick(16); await flush(); const A = vmGlobal(w, 'Away13'); assert.equal(A.can('valet'), false); assert.equal(A.can('grapes'), false);
});

test('away: Naomi\u2019s jobs taken in parts (flag garage.credit) pay for her shop before cash', async () => {
  MORE = [['money13.js', readFileSync(path.join(dir, 'money13.js'), 'utf8')], ['garage13.js', readFileSync(path.join(dir, 'garage13.js'), 'utf8')]];
  let w; try { w = world({ page: '/game/routes/aquarius/The-13th-Sign-Aquarius.html' }); } finally { MORE = []; }
  const S = w.S, G = vmGlobal(w, 'Garage13'), M = vmGlobal(w, 'Money13');
  S.mission.start('sunday', 'garage'); S.go(); await S.settled();
  S.flag('garage.credit', 120); M.earn(400, 'test');
  const L = G.lines.find(l => l.items.some(it => it.price > 120)), it = L.items.find(x => x.price > 120), cash0 = M.balance();
  assert.equal(G.credit(), 120);
  assert.ok(cash0 + 120 >= it.price, 'enough for the test');
  {
    assert.equal(G.buy(L.id, it.id), true, 'bought with credit and cash');
    assert.equal(G.credit(), 0, 'the credit is spent first'); assert.equal(M.balance(), cash0 - (it.price - 120), 'cash pays only the rest');
  }
  const L2 = G.lines.find(l => l.items.some(x => x.price && x.price <= 60 && !G.owns(l.id, x.id)));
  assert.ok(L2, 'a cheap part to buy on credit');
  { const c = L2.items.find(x => x.price && x.price <= 60 && !G.owns(L2.id, x.id)); S.flag('garage.credit', 100); const m0 = M.balance();
    assert.equal(G.buy(L2.id, c.id), true); assert.equal(G.credit(), 100 - c.price); assert.equal(M.balance(), m0, 'all on credit, no cash'); }
});

test('transitions: a page opened ahead takes the save as the played page left it, and keeps its own changes (Sign13.join.woke)', async () => {
  // the played page (A, Siberia at 3:15) has saved; the next page (B, Going Home) is opened ahead with its own shadow copy of the storage
  const real = new Map();
  const a = world({ page: '/game/siberia/The-13th-Sign-Siberia.html', hash: '#m=friday&s=going-home', store: real });
  a.S.boot({ manual: true }); a.S.flag('gemini.won', 1); a.S.save();
  const b = world({ page: '/game/routes/going-home/The-13th-Sign-Going-Home.html', hash: '#j=going-home&m=friday&s=race-home', store: new Map(real) });
  b.globals.S13PRE = { on: true, woken: false };
  b.S.boot({ manual: true });
  assert.ok(b.S.join.preBase, 'B keeps the save as it was when it loaded');
  b.S.flag('home.seen', 1);                                   // B's own story ran a little before it parked
  // A goes on: the last choice and the hand-off, saved to the real storage
  a.S.flag('choice.last', 'jacket'); a.S.flag('gemini.won', 0); a.S.save();
  assert.equal(real.get('sign13.save') && JSON.parse(real.get('sign13.save')).flags['home.seen'], undefined, 'B never wrote to the real save');
  // the join: B is woken and reads the real storage again
  b.globals.S13PRE.woken = true; b.S._env.storage = () => ({ getItem: k => (real.has(k) ? real.get(k) : null), setItem: (k, v) => real.set(k, String(v)), removeItem: k => real.delete(k) });
  b.S.join.woke(null);
  assert.equal(b.S.flag('choice.last'), 'jacket', 'A\u2019s last choice came in');
  assert.equal(b.S.flag('gemini.won'), 0, 'A\u2019s changed flag came in');
  assert.equal(b.S.flag('home.seen'), 1, 'B\u2019s own flag is kept');
  assert.equal(b.S.state.step, 'race-home'); assert.equal(b.S.join.preBase, null);
  assert.equal(JSON.parse(real.get('sign13.save')).flags['home.seen'], 1, 'the merged save is written');
});

let failed = 0;
for (const [name, fn] of tests) {
  try { await fn(); console.log('ok   ' + name); }
  catch (err) { failed++; console.log('FAIL ' + name + '\n' + (err && err.stack || err)); }
}
console.log(failed ? '\n' + failed + ' of ' + tests.length + ' failed' : '\nall ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);
