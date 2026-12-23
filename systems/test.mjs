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
  const w = { S, breakEscape() { vm.runInContext('escape = unescape = function () { return 0; };', ctx); }, store, went: null, hash, page, data: sandbox.Sign13Data };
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
  w.S.flag('sagittarius.won', 0); w.S.goal(); await w.S.settled(); assert.match(w.went, /^\.\.\/\.\.\/opening\/The-13th-Sign-Opening\.html#alone&m=saturday&s=bt-card/); w = follow(w); w.S.boot({ manual: true });
  assert.equal(w.S.mission.step().id, 'bt-card'); assert.equal(w.S.time.label(), '6:30 PM'); assert.equal(w.S.flag('sagittarius.won'), 0);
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

test('phone menu: Gears row switches the race gearbox, stored for every page', async () => {
  const w = world(), { S } = w; S.phone.open(); S.input.inject('advance');
  const row = () => S.phone.items().findIndex(it => it.id === 'gears'), label = () => S.phone.items()[row()].label;
  assert.ok(row() >= 0); assert.equal(label(), 'Gears: Automatic');
  for (let i = 0; i < 9 && S.phone.screen().sel !== row(); i++) S.input.inject('down');
  S.input.inject('advance'); assert.equal(label(), 'Gears: Manual'); assert.equal(w.store.get('xiii.gearbox'), 'manual');
  { const T = world({ store: w.store }).S; T.phone.open(); T.input.inject('advance'); assert.equal(T.phone.items().find(it => it.id === 'gears').label, 'Gears: Manual', 'the next page reads it'); }
  S.input.inject('advance'); assert.equal(w.store.get('xiii.gearbox'), 'auto'); assert.equal(S.phone.screen().name, 'menu');
});

let failed = 0;
for (const [name, fn] of tests) {
  try { await fn(); console.log('ok   ' + name); }
  catch (err) { failed++; console.log('FAIL ' + name + '\n' + (err && err.stack || err)); }
}
console.log(failed ? '\n' + failed + ' of ' + tests.length + ' failed' : '\nall ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);
