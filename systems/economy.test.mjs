// node systems/economy.test.mjs : the wallet (money13.js), Naomi's garage (garage13.js), The Book and the race menu (races13.js), the phone rows
// (phone13.js), and that the save carries all of it from page to page. No browser.
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import assert from 'node:assert/strict'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), read = f => fs.readFileSync(path.join(here, f), 'utf8');
const BASE = ['sign13.js', 'friday.js', 'dialogue-friday.js', 'dialogue-friday-two.js', 'saturday.js', 'sunday.js'];
const MINE = ['money13.js', 'races13.js', 'garage13.js', 'phone13.js'];
let clock = 1160780000000;
function world({ hash = '', page = '/game/opening/The-13th-Sign-Opening.html', store = new Map(), withBets = false } = {}) {
  const ls = { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) };
  const sb = { console, btoa, atob, setTimeout: fn => { queueMicrotask(fn); return 0; }, clearTimeout() {}, localStorage: ls, location: { hash, pathname: page, href: 'file://' + page + hash } };
  const ctx = vm.createContext(sb); vm.runInContext('var window = globalThis;', ctx);
  for (const f of [...BASE, ...(withBets ? ['bets.js'] : []), ...MINE]) vm.runInContext(read(f), ctx, { filename: f });
  const S = sb.Sign13;
  Object.assign(S._env, { storage: () => ls, hash: () => sb.location.hash, setHash: h => { sb.location.hash = h; }, page: () => page, go: u => { sb.went = u; }, reload() {}, now: () => ++clock });
  return { S, g: sb, store };
}
let pass = 0; const tests = [];
const ok = (name, fn) => tests.push([name, fn]);
const same = (a, b) => assert.deepEqual(JSON.parse(JSON.stringify(a)), b);

ok('the wallet: starts with the pocket money, earns, spends only what he has, keeps a ledger', () => {
  const { g } = world(); const M = g.Money13;
  assert.equal(M.balance(), M.START);
  assert.equal(M.earn(400, 'Rematch'), M.START + 400);
  assert.equal(M.spend(1e6, 'A boat'), false); assert.equal(M.balance(), M.START + 400);
  assert.equal(M.spend(100, 'Tyres'), true); assert.equal(M.balance(), M.START + 300);
  assert.equal(M.spend(1e4, 'Owed', { debt: true }), true); assert(M.balance() < 0);
  same(M.ledger().map(l => l.n), [400, -100, -10000]);
  assert.equal(M.fmt(1240), '$1,240'); assert.equal(M.fmt(-14), '\u2212$14');
  same(M.totals(), { earned: 400, spent: 10100 });
});
ok('bets pay into the wallet: bets.net is caught up, both ways, once', () => {
  const { S, g } = world(); const M = g.Money13;
  S.flag('bets.net', 50); M.sync(); assert.equal(M.balance(), M.START + 50);
  M.sync(); assert.equal(M.balance(), M.START + 50);
  S.flag('bets.net', 30); M.sync(); assert.equal(M.balance(), M.START + 30);
  S.flag('bets.net', -34); M.sync(); assert.equal(M.balance(), M.START - 34);
});
ok('bets.js settles through the wallet (one line), and still keeps bets.net', () => {
  const src = read('bets.js'); assert(/root\.Money13\.sync\(\)/.test(src));
  const { g } = world({ withBets: true }); assert.equal(g.Sign13Bets.net(), 0); assert.equal(g.Money13.balance(), g.Money13.START);
});
ok('the barman\u2019s water costs nine dollars, once; nothing when the doorman put it on the house', () => {
  let w = world(); w.S.flag('fav.water', 'fetched'); w.g.Money13.sync(); w.g.Money13.sync(); assert.equal(w.g.Money13.balance(), w.g.Money13.START - 9);
  w = world(); w.S.flag('fav.jacket', 'paid'); w.S.flag('fav.water', 'done'); w.g.Money13.sync(); assert.equal(w.g.Money13.balance(), w.g.Money13.START);
});
ok('Naomi\u2019s garage: stock car is stock; buying tyres changes grip, costs the price, needs the money', () => {
  const { S, g } = world(); const G = g.Garage13, M = g.Money13;
  assert.deepEqual(JSON.parse(JSON.stringify(G.tune())), { v: 1, lv: { tyres: 'stock', brakes: 'stock', gearing: 'stock', suspension: 'stock' }, grip: 1, brake: 1, gear: 0, turn: 1 });
  assert.equal(G.buy('tyres', 's2'), false); assert.equal(G.why, 'money');
  M.earn(1700, 'test'); const before = M.balance();
  assert.equal(G.buy('tyres', 's2'), true); assert.equal(M.balance(), before - 1100);
  assert.equal(G.tune().grip, 1.065); assert.equal(S.flag('tune').grip, 1.065);
  assert.equal(G.fit('tyres', 'stock'), true); assert.equal(G.tune().grip, 1);     // swapping back is free
  assert.equal(M.balance(), before - 1100);
  assert.equal(G.buy('gearing', 'short'), false);                                    // 940 left, ratios are 1200
  M.earn(500, 'test'); assert.equal(G.buy('gearing', 'short'), true); assert.equal(G.tune().gear, -1);
  assert.equal(G.looks().paint.id, 'guards');                                       // the approved red stays the default
});
ok('the story\u2019s free bench (two of brakes / tires / springs) counts as stage one', () => {
  const { S, g } = world(); S.flag('upgrade.brakes', 1); S.flag('upgrade.tires', 1); S.flag('upgrade.springs', 0);
  const t = g.Garage13.tune(); assert.equal(t.brake, 1.08); assert.equal(t.grip, 1.035); assert.equal(t.turn, 1);
});
ok('the tuning rides in the save: next page (localStorage) and a race page from the address (RACE_TUNE before race.js)', () => {
  const store = new Map(); const a = world({ store }); a.g.Money13.earn(5000, 'test'); a.g.Garage13.buy('brakes', 's3'); a.S.save();
  const b = world({ store }); b.S.load(); assert.equal(b.g.Garage13.tune().brake, 1.25); assert.equal(b.g.Money13.balance(), a.g.Money13.balance());
  // a race page opened from the address alone (another browser store): garage13 reads sv= at load
  const sv = a.g.Races13._blob();
  const c = world({ page: '/game/routes/aries/The-13th-Sign-Aries.html', hash: '#from=menu&play=rematch&race=aries&sv=' + sv });
  // garage13's early read needs a document (a page); in node, apply it by hand from the loaded save
  c.S.load(); assert.equal(c.g.Garage13.applyHere().brake, 1.25); assert.equal(c.g.RACE_TUNE.brake, 1.25);
  const d = world({ hash: '#alone&m=friday&s=aries' }); d.S.load(); assert.equal(d.g.Garage13.applyHere(), null);
});
ok('The Book: a rival opens once raced in the story; a rematch win pays the purse and keeps the best time', () => {
  const { S, g } = world(); const R = g.Races13, M = g.Money13;
  assert.equal(R.unlocked().length, 0); assert(R.book().every(b => !b.open));
  S.flag('aries.won', 0); S.flag('aries.time', 201.4);
  same(R.unlocked().map(r => r.id), ['aries']); assert(R.book().find(b => b.id === 'aries').open);
  const out = R.finish({ race: 'aries', play: 'rematch', won: true, place: 1, time: 190.25 });
  assert.equal(out.purse, R.by.aries.purse); assert.equal(M.balance(), M.START + R.by.aries.purse); assert.equal(out.best, true);
  assert.equal(R.record('aries').wins, 1); assert.equal(R.record('aries').best, 190.25);
  const lost = R.finish({ race: 'aries', play: 'rematch', won: false, place: 2, time: 180 }); assert.equal(lost.purse, 0); assert.equal(R.record('aries').tries, 2);
  assert.equal(R.record('aries').best, 190.25);
});
ok('time trials: gold, silver, bronze from the road\u2019s clean time; the best medal stays', () => {
  const { S, g } = world(); const R = g.Races13; S.flag('regents.won', 1);
  const [gold, silver, bronze] = R.medals('regents'); assert(gold < silver && silver < bronze);
  assert.equal(R.finish({ race: 'regents', play: 'trial', won: true, time: silver - .1 }).medal, 2);
  assert.equal(R.finish({ race: 'regents', play: 'trial', won: true, time: bronze - .1 }).medal, 1);
  assert.equal(R.record('regents').medal, 2); assert.equal(R.record('regents').trial, Math.round((silver - .1) * 100) / 100);
  assert.equal(R.finish({ race: 'regents', play: 'trial', won: false, time: 999 }).medal, 0);
});
ok('a rematch launch: the race page, play and race named, the way back, the save in the address', () => {
  const { S, g } = world({ hash: '#m=saturday&s=sat-quad' }); S.flag('aries.won', 1);
  const url = g.Races13.launch('aries', 'rematch', { dry: true });
  assert(url.startsWith('../routes/aries/The-13th-Sign-Aries.html#'), url);
  for (const k of ['from=menu', 'play=rematch', 'race=aries', 'j=phone', 'sv=', 'back=opening%2FThe-13th-Sign-Opening.html']) assert(url.includes(k), k + ' in ' + url);
  assert.equal(g.Races13.withHash('a.html#m=x&next=b.html#c=1', { sv: 'Z' }), 'a.html#m=x&sv=Z&next=b.html#c=1');
});
ok('the phone: Camera, My Pictures, Map, The Book and Records rows; The Book and the race page list what they should', () => {
  const { S, g } = world(); assert(g.Phone13.register());
  const P = S.phone; P.isOpen = true; P.stack = [{ name: 'home', sel: 0 }]; P.push('menu');
  const ids = P.items().map(i => i.id);
  for (const k of ['p13camera', 'p13gallery', 'p13map', 'p13races', 'p13stats']) assert(ids.includes(k), k);
  assert(ids.indexOf('p13stats') < ids.indexOf('save'));
  S.flag('leo.won', 1); P.push('p13book'); assert(P.items().find(b => b.id === 'leo').open);
  P.push('p13race', 'leo'); same(P.items().map(o => o.id), ['rematch', 'trial']);
  P.push('p13race', 'race-home'); same(P.items().map(o => o.id), []);   // not raced yet
  P.push('p13stats'); assert(P.items().some(r => r.k === 'Races' && r.v === '1 of 1 won')); assert(P.items().find(r => r.k === 'Cash').go === 'p13wallet');
});
ok('where a rematch may start: in free time, outside on the quad; never in a race, a drive or the reveal\u2019s rooms; back to the same place and clock', () => {
  const { S, g } = world(); const R = g.Races13;
  S.mission.start('saturday'); S.state.step = 'sat-quad'; S.mission.here = true;
  assert.equal(R.canLaunch(), false); assert.equal(R.whyNot(), 'In free time.');           // no window open
  let open = true, busy = false; g.Play13 = { isOpen: () => open, ending: () => false, get busy() { return busy; } };
  g.Phone13 = { here: { scene: 'hall', x: 1, y: 2, z: 0, h: 0 }, backHook: true };
  assert.equal(R.whyNot(), 'Outside, on the quad.');
  g.Phone13.here = { scene: 'yard', x: 12.345, y: -3.2, z: 0, h: 1.5 }; assert.equal(R.canLaunch(), true);
  busy = true; assert.equal(R.canLaunch(), false); busy = false;
  S.time.set('10:05'); const t = S.time.get();
  S.flag('aries.won', 1); const url = R.launch('aries', 'rematch', { dry: true }); assert(/play=rematch/.test(url));
  same(S.flag('rm.back'), { m: 'saturday', step: 'sat-quad', clock: t, scene: 'yard', x: 12.35, y: -3.2, z: 0, h: 1.5 });
  S.time.set('10:30'); assert.equal(R.comeBack('sat-quad').x, 12.35); assert.equal(S.time.get(), t);
  assert.equal(R.comeBack('sat-quad'), null);                                            // read once
  R.launch('aries', 'rematch', { dry: true, back: 'PLAY.html#races' }); assert(!S.flag('rm.back'));   // the race menu keeps no place
  R.config.phoneLaunch = 'menu'; assert.equal(R.canLaunch(), false); R.config.phoneLaunch = 'window';
  S.state.step = 'regents'; assert.equal(R.canLaunch(), false);
  S.mission.start('sunday'); S.state.step = 'elysium'; S.mission.here = true; assert.equal(R.canLaunch(), false);
});

ok('the side bet is paid once (spec \u00a79.1); the twelve photo spots: a text back for each, $100 from Bram for all twelve; play-design\u2019s words win', () => {
  const { S, g } = world(); const R = g.Races13, M = g.Money13, P = g.Phone13;
  S.flag('aries.won', 0); const m0 = M.balance();
  assert.equal(R.finish({ race: 'aries', play: 'rematch', won: true, place: 1, time: 190 }).purse, 100);
  assert.equal(R.finish({ race: 'aries', play: 'rematch', won: true, place: 1, time: 189 }).purse, 0);
  assert.equal(M.balance(), m0 + 100); assert.equal(R.book().find(b => b.id === 'aries').purse, 0);
  assert(R.book().some(b => b.id === 'keep-up'));                                        // Vera bets nothing and is still in the book
  assert.equal(P.spots.length, 12); same(P.spots.map(o => o.n), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  const sent = []; S.phone.receiveScript = id => sent.push(id);
  g.Sign13Data.texts['play-photo-4'] = [{ from: 'julian', text: 'x' }];
  S.flag('photo.altair-doors', 1); P._spotTaken('altair-doors'); same(sent, ['play-photo-4']);
  const m1 = M.balance(); for (const o of P.spots) S.flag('photo.' + o.id, 1); P._spotTaken('cove'); assert.equal(M.balance(), m1 + 100);
  P._spotTaken('cove'); assert.equal(M.balance(), m1 + 100);                            // once
  g.Sign13Data.playWords = { 'play-phone13': { free: 'When you\u2019re free.' } };
  S.mission.start('saturday'); S.state.step = 'sat-quad'; S.mission.here = true; assert.equal(R.whyNot(), 'When you\u2019re free.');
});

for (const [name, fn] of tests) { try { await fn(); pass++; console.log('ok  ', name); } catch (e) { console.log('FAIL', name, '\n', e && e.stack || e); } }
console.log(pass === tests.length ? '\nall ' + pass + ' passed' : '\n' + (tests.length - pass) + ' of ' + tests.length + ' failed');
process.exit(pass === tests.length ? 0 : 1);
