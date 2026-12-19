// Tests for stealth.js and friday.js.   Run:  node test.mjs
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const S = require('./stealth.js');
const F = require('./friday.js');
const { hypot, PI, sin, cos } = Math, DEG = PI / 180, DT = 1 / 60;

let passed = 0, failed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('  ok   ' + name); }
  catch (e) { failed++; console.log('  FAIL ' + name + '\n       ' + String(e.message).split('\n').slice(0, 6).join('\n       ')); }
}
const section = s => console.log('\n' + s);

// Two rooms joined by a short passage; a tall crate and a low bench; one hiding place.
//   room 1: x 0..10, y 0..6      passage: x 10..14, y 2..4      room 2: x 14..24, y 0..6
const TWO_ROOMS = {
  areas: [[0, 0, 10, 6], [10, 2, 14, 4], [14, 0, 24, 6]], sightPad: 0,
  boxes: [[4, 2, 5, 4], [17, 2, 19, 3]], sightBoxShrink: 0, boxHeights: [Infinity, 0.8],
  hides: [{ id: 'corner', rect: [22, 4.5, 24, 6], reveal: 1 }],
};
const OPEN = { areas: [[-40, -40, 40, 40]], sightPad: 0 };
const still = (x, y, h, extra) => Object.assign({ who: 'caldwell', id: 'g', x, y, h }, extra);
// Hold a player at a spot (with a pretended speed) for a while and report what the guard made of it.
function hold(sim, p, secs) { let out; for (let i = 0; i < secs / DT; i++) out = sim.update(DT, p); return out; }
const polar = (deg, d) => ({ x: sin(deg * DEG) * d, y: cos(deg * DEG) * d });

// ---------------------------------------------------------------- line of sight
section('Line of sight');
{
  const w = new S.World(TWO_ROOMS);
  test('clear across an open room', () => assert.equal(w.los(1, 1, 1.6, 9, 1.5, 1.45), true));
  test('blocked by the wall between the two rooms', () => assert.equal(w.los(9, 5.5, 1.6, 15, 5.5, 1.45), false));
  test('clear through the passage', () => assert.equal(w.los(9, 3, 1.6, 15, 3.5, 1.45), true));
  test('blocked when the line clips the passage corner', () => assert.equal(w.los(9, 1, 1.6, 15, 5, 1.45), false));
  test('blocked by a tall box', () => assert.equal(w.los(3, 3, 1.6, 6, 3, 1.45), false));
  test('clear round the side of the box', () => assert.equal(w.los(3, 1, 1.6, 6, 1, 1.45), true));
  test('a box corner grazed is enough to block', () => assert.equal(w.los(3, 1.5, 1.6, 6, 3, 1.45), false));
  test('a standing player is seen over a low bench', () => assert.equal(w.los(18, 0.5, 1.6, 18, 5, 1.45), true));
  test('a crouched player right behind the bench is not', () => assert.equal(w.los(18, 0.5, 1.6, 18, 3.3, 0.6), false));
  test('but a crouched player well back from it is', () => assert.equal(w.los(18, 1.8, 1.6, 18, 5.9, 0.6), true));
  test('walls muffle, furniture does not', () => { assert.equal(w.wallBetween(9, 5.5, 15, 5.5), true); assert.equal(w.wallBetween(3, 3, 6, 3), false); });
  const d = new S.World(Object.assign({}, TWO_ROOMS, { doors: [{ id: 'd', a: [12, 2], b: [12, 4] }] }));
  test('a closed door blocks sight, an open one does not', () => { assert.equal(d.los(9, 3, 1.6, 15, 3, 1.45), false); d.door('d').open = true; assert.equal(d.los(9, 3, 1.6, 15, 3, 1.45), true); });
  const fw = new S.World(F.sneakOut);
  test('Friday: hall to common room is open between the columns', () => assert.equal(fw.los(0, 25, 1.6, 6, 25.6, 1.45), true));
  test('Friday: a free-standing column hides what is straight behind it', () => assert.equal(fw.los(0, 23.67, 1.6, 2.6, 23.67, 1.45), false));
  test('Friday: the hall wall hides the common room from further down the hall', () => assert.equal(fw.los(0, 15, 1.6, 4.4, 22.2, 1.45), false));
  test('Friday: the landing cannot be seen from up the hall on the far side', () => assert.equal(fw.los(1, 12, 1.6, -4.4, 5, 1.45), false));
  test('Friday: crouched behind the sofa back, unseen from the middle of the room', () => assert.equal(fw.los(4.3, 24.3, 1.6, 4.3, 22.75, 0.6), false));
}

// ---------------------------------------------------------------- the cone
section('Vision cone');
{
  const sees = (p, opts, guard) => { const sim = S.create(Object.assign({}, OPEN, opts, { guards: [still(0, 0, 0, guard)] })); sim.update(DT, Object.assign({ v: 0 }, p)); return sim.guards[0].sees; };
  test('inside the half angle (54 of 55 degrees)', () => assert.equal(sees(polar(54, 5)), true));
  test('outside the half angle (56 degrees)', () => assert.equal(sees(polar(56, 5)), false));
  test('same on the other side', () => { assert.equal(sees(polar(-54, 5)), true); assert.equal(sees(polar(-56, 5)), false); });
  test('inside the range (10.9 of 11 m)', () => assert.equal(sees(polar(0, 10.9)), true));
  test('outside the range (11.1 m)', () => assert.equal(sees(polar(0, 11.1)), false));
  test('crouching shortens the range to 60%', () => { assert.equal(sees(Object.assign(polar(0, 6.5), { crouch: true })), true); assert.equal(sees(Object.assign(polar(0, 6.7), { crouch: true })), false); });
  test('darkness shortens it too (half at light 0)', () => { assert.equal(sees(polar(0, 5.4), { ambient: 0 }), true); assert.equal(sees(polar(0, 5.6), { ambient: 0 }), false); });
  test('a light level over one area applies there', () => assert.equal(sees(polar(0, 9), { ambient: 0, lights: [{ rect: [-2, 8, 2, 10], level: 1 }] }), true));
  test('a flashlight ignores the dark inside its beam only', () => {
    assert.equal(sees(polar(10, 9), { ambient: 0 }, { who: 'briggs' }), true);
    assert.equal(sees(polar(40, 9), { ambient: 0 }, { who: 'briggs' }), false);
  });
  test('standing right behind a guard is noticed, crouching there is not', () => { assert.equal(sees(polar(180, 1.0)), true); assert.equal(sees(Object.assign(polar(180, 1.0), { crouch: true })), false); });
  test('a hiding place hides a crouched player, not a standing one', () => {
    const o = { hides: [{ id: 'h', rect: [-1, 4, 1, 6], reveal: 1 }] };
    assert.equal(sees({ x: 0, y: 5, crouch: true }, o), false);
    assert.equal(sees({ x: 0, y: 5 }, o), true);
  });
  test('a hiding place stops working inside its reveal distance', () => assert.equal(sees({ x: 0, y: 0.8, crouch: true }, { hides: [{ id: 'h', rect: [-1, 0.5, 1, 6], reveal: 1 }] }), true));
  test('a permitted area is ignored', () => assert.equal(sees(polar(0, 4), { safe: [[-2, 3, 2, 5]] }), false));
  test('the meter fills faster up close', () => {
    const fill = d => { const sim = S.create(Object.assign({}, OPEN, { guards: [still(0, 0, 0)] })); let t = 0; while (sim.guards[0].s < 1 && t < 10) { sim.update(DT, Object.assign({ v: 0 }, polar(0, d))); t += DT; } return t; };
    const near = fill(2), mid = fill(6), far = fill(10.5);
    assert.ok(near < 0.8 && mid > near * 1.5 && far > mid * 1.5 && far < 5, `near ${near.toFixed(2)} mid ${mid.toFixed(2)} far ${far.toFixed(2)}`);
  });
}

// ---------------------------------------------------------------- hearing
section('Hearing');
{
  // The guard faces away, so anything he learns here he learns by ear.
  const run = (p, secs, opts, guard) => { let heard = null; const sim = S.create(Object.assign({}, OPEN, opts, { onHeard: (g, at) => { heard = at; }, guards: [still(0, 0, PI, Object.assign({ hearing: 1 }, guard))] })); hold(sim, p, secs || 3); return { heard, sim, g: sim.guards[0] }; };
  test('running is heard at 8.5 m', () => assert.ok(run({ x: 0, y: 8.5, v: 4 }).heard));
  test('running is not heard at 9.5 m', () => assert.equal(run({ x: 0, y: 9.5, v: 4 }).heard, null));
  test('walking is heard at 2.8 m', () => assert.ok(run({ x: 0, y: 2.8, v: 1.35 }).heard));
  test('walking is not heard at 3.6 m', () => assert.equal(run({ x: 0, y: 3.6, v: 1.35 }).heard, null));
  test('crouch-walking is silent even at 1.2 m', () => { const r = run({ x: 0, y: 1.2, v: 0.8, crouch: true }); assert.equal(r.heard, null); assert.equal(r.g.state, 'patrol'); });
  test('standing still is silent', () => assert.equal(run({ x: 0, y: 2, v: 0 }).heard, null));
  test('sharper ears hear further (Mrs. Finch)', () => assert.ok(run({ x: 0, y: 6, v: 1.35 }, 3, {}, { who: 'finch', hearing: S.PRESETS.finch.hearing }).heard));
  const walled = { areas: [[-10, -10, 10, 1], [-10, 2, 10, 20]], sightPad: 0 };
  test('a wall muffles: running heard at 5 m through it, not at 6 m', () => { assert.ok(run({ x: 0, y: 5, v: 4 }, 3, walled).heard); assert.equal(run({ x: 0, y: 6, v: 4 }, 3, walled).heard, null); });
  test('what is heard is where the noise was, and the guard goes to look', () => {
    const r = run({ x: 3, y: 7, v: 4 }, 0.6); assert.ok(r.heard && hypot(r.heard.x - 3, r.heard.y - 7) < 0.01); assert.equal(r.g.state, 'investigate');
  });
  test('a thrown coin draws the guard, who looks round and then goes back to his post', () => {
    const states = []; const sim = S.create(Object.assign({}, OPEN, { onState: (g, a, b) => states.push(b), guards: [still(0, 0, 0)] }));
    const far = { x: 30, y: 30, v: 0 }; hold(sim, far, 0.5); sim.noise(4, -5, 6); let reached = false;
    for (let i = 0; i < 25 / DT; i++) { sim.update(DT, far); const g = sim.guards[0]; if (hypot(g.x - 4, g.y + 5) < 0.3) reached = true; }
    const g = sim.guards[0];
    assert.ok(reached, 'never got to the sound'); assert.deepEqual(states, ['investigate', 'return', 'patrol']); assert.ok(hypot(g.x, g.y) < 0.15, 'not back at his post');
  });
  test('a noise out of earshot is ignored', () => { const sim = S.create(Object.assign({}, OPEN, { guards: [still(0, 0, 0)] })); sim.noise(20, 0, 6); assert.equal(sim.guards[0].state, 'patrol'); });
  test('a guard who spots the player brings the others running', () => {
    const sim = S.create(Object.assign({}, OPEN, { guards: [still(0, 0, 0), still(-8, -3, PI, { id: 'far' })] }));
    hold(sim, { x: 0, y: 2, v: 0 }, 1); assert.equal(sim.guard('g').state, 'chase'); assert.equal(sim.guard('far').state, 'investigate');
  });
}

// ---------------------------------------------------------------- finding the way
section('Pathfinding');
{
  const w = new S.World(F.sneakOut);
  const check = (ax, ay, bx, by) => {
    const p = w.path(ax, ay, bx, by); assert.ok(p.length > 0, 'no path');
    let x = ax, y = ay, len = 0;
    for (const q of p) { assert.ok(w.walkSeg(x, y, q[0], q[1]), `leg ${x.toFixed(2)},${y.toFixed(2)} -> ${q[0].toFixed(2)},${q[1].toFixed(2)} crosses something`); len += hypot(q[0] - x, q[1] - y); x = q[0]; y = q[1]; }
    return { p, len, end: [x, y] };
  };
  test('a straight walk is one leg', () => assert.equal(w.path(0, 10, 0, 30).length, 1));
  test('round a common-room column to the spot behind it', () => {
    const r = check(0.3, 23.67, 2.6, 23.67);
    assert.ok(r.len > 2.9 && r.len < 6, 'length ' + r.len.toFixed(2)); assert.ok(hypot(r.end[0] - 2.6, r.end[1] - 23.67) < 0.01);
  });
  test('from the hall to behind the far sofa, round the furniture', () => { const r = check(0, 30, 4.4, 22.2); assert.ok(r.len < 16, 'length ' + r.len.toFixed(2)); assert.ok(hypot(r.end[0] - 4.4, r.end[1] - 22.2) < 0.01); });
  test('between the two sofas, past the low table', () => { const r = check(4.3, 22.3, 4.3, 27.8); assert.ok(r.len > 6 && r.len < 11, 'length ' + r.len.toFixed(2)); });
  test('landing window to the common-room fireplace corner', () => { const r = check(-4.4, 5, 6, 28); assert.ok(r.len < 40, 'length ' + r.len.toFixed(2)); });
  test('stairs to the far end of the hall', () => check(-4.5, 1.3, 0, 38.5));
  test('a target inside furniture ends beside it', () => { const r = check(0, 25, 4.35, 23.4); assert.ok(hypot(r.end[0] - 4.35, r.end[1] - 23.4) < 1.3); assert.equal(w.inBoxes(r.end[0], r.end[1], 0), false); });
  test('a target through a wall ends at the nearest floor', () => { const r = check(0, 15, 4, 15); assert.ok(r.end[0] <= 1.42 + 1e-9); });
  test('a guard walks such a path without sticking or clipping', () => {
    for (const [a, b] of [[[0.3, 23.67], [2.6, 23.67]], [[-4.4, 5], [6, 28]], [[5.9, 22.3], [2.6, 27.7]], [[5.9, 27.8], [-4.5, 1.3]]]) {
      const sim = S.create(Object.assign({}, F.make('sneakOut'), { guards: [still(a[0], a[1], 0)] })), g = sim.guards[0], far = { x: 100, y: 100, v: 0 };
      const len = w.pathLength(a[0], a[1], b[0], b[1]); g.stopAtEnd = true; g.setPath(b[0], b[1]);
      let t = 0, done = false;
      while (!done && t < 90) { done = g.follow(DT, g.walkSpeed); t += DT; assert.ok(w.inAreas(g.x, g.y), 'left the floor at ' + g.x.toFixed(2) + ',' + g.y.toFixed(2)); assert.ok(!w.inBoxes(g.x, g.y, -0.01), 'inside furniture at ' + g.x.toFixed(2) + ',' + g.y.toFixed(2)); }
      assert.ok(done, 'never arrived'); assert.ok(t < len / g.walkSpeed + 6, `took ${t.toFixed(1)} s for ${len.toFixed(1)} m`);
      assert.ok(hypot(g.x - b[0], g.y - b[1]) < 0.1);
    }
  });
}

// ---------------------------------------------------------------- what a guard does about it
section('States');
{
  const mk = (extra, guard) => { const ev = []; const sim = S.create(Object.assign({}, TWO_ROOMS, extra, {
    onState: (g, a, b) => ev.push(a + '>' + b), onSeen: () => ev.push('SEEN'), onLost: () => ev.push('LOST'), onCaught: () => ev.push('CAUGHT'), onNotice: () => ev.push('NOTICE'), onHeard: () => ev.push('HEARD'),
    guards: [Object.assign({ who: 'caldwell', id: 'g', x: 2, y: 1, h: PI / 2, route: [{ x: 2, y: 1, wait: 1, face: PI / 2 }, { x: 8, y: 1, wait: 1, face: PI / 2 }], loop: 'pingpong' }, guard)] })); return { sim, ev, g: sim.guards[0] }; };
  const away = { x: 23, y: 0.5, v: 0 };
  test('patrol: walks the route, waits at each end, turns back', () => {
    const { sim, g } = mk(); let minX = 9, maxX = 0, waited = 0;
    for (let i = 0; i < 40 / DT; i++) { sim.update(DT, away); minX = Math.min(minX, g.x); maxX = Math.max(maxX, g.x); if (g.waiting) waited += DT; }
    assert.ok(minX < 2.1 && maxX > 7.9, `range ${minX.toFixed(2)}..${maxX.toFixed(2)}`); assert.ok(waited > 4, 'waited ' + waited.toFixed(1)); assert.equal(g.state, 'patrol');
  });
  test('a glimpse: suspicious, then back to the patrol', () => {
    const { sim, ev, g } = mk({}, { route: null, h: PI / 2 });
    hold(sim, { x: 9.5, y: 1, v: 0 }, 0.75); assert.equal(g.state, 'suspicious'); assert.ok(g.s < 0.6, 's ' + g.s);
    hold(sim, away, 6); assert.deepEqual(ev, ['patrol>suspicious', 'NOTICE', 'suspicious>return', 'return>patrol']);
  });
  test('a good look: goes over to where he was seen, looks about, comes back', () => {
    const { sim, ev, g } = mk({}, { route: null, h: PI / 2 });
    let p = { x: 9.5, y: 1, v: 0 }; while (g.s < 0.8) sim.update(DT, p);
    let near = false; for (let i = 0; i < 20 / DT; i++) { sim.update(DT, away); if (hypot(g.x - 9.5, g.y - 1) < 0.3) near = true; }
    assert.ok(near, 'did not go and look'); assert.deepEqual(ev, ['patrol>suspicious', 'NOTICE', 'suspicious>investigate', 'investigate>return', 'return>patrol']);
  });
  test('full meter: chase, and caught at arm\'s length', () => {
    const { sim, ev, g } = mk({}, { route: null, h: PI / 2 });
    const out = hold(sim, { x: 8, y: 1, v: 0 }, 6);
    assert.deepEqual(ev.filter(e => !e.includes('>')), ['NOTICE', 'SEEN', 'CAUGHT']); assert.ok(out.caught === g, 'not caught by the guard'); assert.equal(g.state, 'caught'); assert.ok(g.dist < g.catchDist + 0.1);
    assert.equal(out.detect.level, 'hunted'); assert.equal(out.detect.value, 1); assert.equal(g.bark.kind, 'caught');
  });
  test('chase, lose him round a corner, search, give up, go back', () => {
    // the far room gets an annex round a corner, with the hiding place at its far end
    const { sim, ev, g } = mk({ areas: TWO_ROOMS.areas.concat([[20, 6, 24, 16]]), hides: [{ id: 'annex', rect: [20, 13, 24, 16], reveal: 1 }] }, { route: null, h: PI / 2, leash: 60, chaseTime: 30 });
    const p = { x: 9, y: 3, v: 0 }; while (g.state !== 'chase') sim.update(DT, p);
    // he bolts through the passage, across the far room, round the corner, and crouches at the end of the annex
    const r = new S.Runner(sim, p, [{ to: [15, 3], mode: 'run' }, { to: [22, 5], mode: 'run' }, { to: [23.5, 15.5], mode: 'run' }, { wait: 60, crouch: true }]);
    let out; for (let i = 0; i < 60 / DT && g.state !== 'patrol'; i++) out = sim.update(DT, r.update(DT));
    assert.ok(out.caught === null, 'caught');
    assert.deepEqual(ev.filter(e => e.includes('>')).slice(-4), ['suspicious>chase', 'chase>search', 'search>return', 'return>patrol'], ev.join(' '));
    assert.ok(ev.includes('LOST')); assert.ok(hypot(g.x - 2, g.y - 1) < 0.2, 'not back at post');
  });
  test('ducking into a hiding place in plain view does not work', () => {
    const { sim, g } = mk({ areas: [[14, 0, 24, 6]], boxes: [], boxHeights: [] }, { route: null, x: 15, y: 3, h: PI / 2 });
    const p = { x: 21, y: 4, v: 0 }; while (g.state !== 'chase') sim.update(DT, p);
    const r = new S.Runner(sim, p, [{ to: [23, 5.2], mode: 'walk' }, { wait: 30, crouch: true }]);
    let out; for (let i = 0; i < 20 / DT && !(out && out.caught); i++) out = sim.update(DT, r.update(DT));
    assert.ok(out.caught === g, 'not caught by the guard');
  });
  test('the same hiding place works if nobody saw him get in', () => {
    const { sim, g } = mk({ areas: [[14, 0, 24, 6]], boxes: [], boxHeights: [] }, { x: 15, y: 3, h: -PI / 2, route: [{ x: 15, y: 3, wait: 2, face: -PI / 2 }, { x: 21, y: 3, wait: 3, face: PI / 2, look: 60 * DEG }], loop: 'pingpong' });
    const out = hold(sim, { x: 23, y: 5.2, v: 0, crouch: true }, 30);
    assert.ok(out.caught === null, 'caught'); assert.equal(g.state, 'patrol'); assert.equal(out.player.hidden, true); assert.equal(out.detect.level, 'hidden');
  });
  test('restore() puts the guards back to the checkpoint after a catch', () => {
    const { sim, g } = mk({}, { route: null, h: PI / 2 });
    hold(sim, away, 2); assert.equal(sim.checkpoint(), true); const t = sim.time;
    const out = hold(sim, { x: 8, y: 1, v: 0 }, 6); assert.ok(out.caught);
    assert.equal(sim.checkpoint(), false, 'must not save a checkpoint mid-alarm');
    sim.restore(); assert.equal(sim.caught, null); assert.equal(g.state, 'patrol'); assert.equal(g.s, 0); assert.equal(sim.time, t); assert.ok(hypot(g.x - 2, g.y - 1) < 0.05);
    assert.equal(hold(sim, away, 1).caught, null);
  });
  test('bind() drives an engine character object', () => {
    const { sim, g } = mk(); const ch = { x: 0, y: 0, h: 0, v: 0, clip: 'idle' }; sim.bind('g', ch); hold(sim, away, 3);
    assert.equal(ch.x, g.x); assert.equal(ch.y, g.y); assert.equal(ch.h, g.h); assert.equal(ch.v, g.v); assert.ok(ch.v > 0.5); assert.equal(g.clip, 'walk');
  });
  test('the HUD value points at the guard who is looking', () => {
    const { sim } = mk({}, { route: null, h: PI / 2 });
    const out = hold(sim, { x: 9.5, y: 1, v: 0 }, 0.3);
    assert.ok(out.detect.value > 0.05 && out.detect.value < 1); assert.equal(out.detect.guard, 'g'); assert.ok(Math.abs(S.util.angd(out.detect.dir, -PI / 2)) < 0.01, 'dir ' + out.detect.dir);
  });
  test('crouch helpers', () => {
    const { sim } = mk(); assert.equal(sim.speed(false), 1.35); assert.equal(sim.speed(true), 4); sim.setCrouch(true); assert.equal(sim.speed(true), 0.8); assert.equal(sim.toggleCrouch(), false);
    S.init(Object.assign({}, OPEN, { guards: [] })); assert.equal(S.crouch, false); S.toggleCrouch(); assert.equal(S.crouch, true); assert.equal(S.update(DT, { x: 0, y: 0, v: 0 }).player.crouch, true);
  });
}

// ---------------------------------------------------------------- the faculty
section('Faculty');
{
  const P = S.PRESETS, pl = S.PLAYER;
  test('everyone chases faster than the player walks', () => { for (const k in P) assert.ok(P[k].chaseSpeed > pl.walk, k); });
  test('nobody but Coach Donnelly outruns a sprint', () => { for (const k in P) if (k !== 'donnelly') assert.ok(P[k].chaseSpeed < pl.run && !P[k].burst, k); assert.ok(P.donnelly.chaseSpeed > pl.run && P.donnelly.burst.speed > P.donnelly.chaseSpeed); });
  test('each of the four has lines for every moment', () => { for (const k of ['pembroke', 'caldwell', 'briggs', 'donnelly']) for (const kind of ['notice', 'heard', 'backup', 'seen', 'search', 'lost', 'dismiss', 'caught']) assert.ok(S.BARKS[k][kind].length >= 2, k + ' ' + kind); });
  test('Donnelly runs a sprinting player down; Mrs. Caldwell does not', () => {
    const race = who => { const sim = S.create(Object.assign({}, { areas: [[-3, -5, 3, 200]], sightPad: 0 }, { guards: [{ who, id: 'g', x: 0, y: 0, h: 0 }] }));
      const p = { x: 0, y: 5, v: 0 }; while (sim.guards[0].state !== 'chase') sim.update(DT, p);
      const r = new S.Runner(sim, p, [{ to: [0, 190], mode: 'run' }]); let out; for (let i = 0; i < 12 / DT && !(out && out.caught); i++) out = sim.update(DT, r.update(DT)); return !!out.caught; };
    assert.equal(race('donnelly'), true); assert.equal(race('caldwell'), false);
  });
  test('barks come through the callback and sit on the guard for the HUD', () => {
    const lines = []; const sim = S.create(Object.assign({}, OPEN, { onBark: (g, text, kind) => lines.push(kind), guards: [{ who: 'pembroke', id: 'g', x: 0, y: 0, h: 0 }] }));
    hold(sim, { x: 0, y: 3, v: 0 }, 0.6); assert.ok(lines.includes('seen')); assert.ok(S.BARKS.pembroke.seen.includes(sim.guards[0].bark.text));
  });
}

// ---------------------------------------------------------------- Friday
section('Friday night');
{
  // Play a scripted run. Also checks, every frame, that no guard leaves the floor, enters furniture or stalls.
  function play(which, demo, max) {
    let ended = 0; const ev = [];
    const sim = S.create(F.make(which, { onRouteEnd: () => { ended = sim.time; }, onCaught: g => ev.push('caught:' + g.id), onSeen: g => ev.push('seen:' + g.id), onNotice: g => ev.push('notice:' + g.id), onHeard: g => ev.push('heard:' + g.id) }));
    const r = new S.Runner(sim, F[which].start, F.demos[demo](sim)), w = sim.world, idle = sim.guards.map(() => 0);
    let res = 'timeout', peak = 0, bad = '';
    for (let i = 0; i < (max || 160) / DT; i++) {
      const p = r.update(DT); if (!w.inAreas(p.x, p.y)) bad = bad || 'player script leaves the floor at ' + p.x.toFixed(2) + ',' + p.y.toFixed(2);
      const out = sim.update(DT, p); peak = Math.max(peak, out.detect.value);
      sim.guards.forEach((g, k) => {
        if (!w.inAreas(g.x, g.y)) bad = bad || g.id + ' left the floor'; if (w.inBoxes(g.x, g.y, -0.01)) bad = bad || g.id + ' walked into furniture';
        const going = g.path && g.pi < g.path.length && !g.waiting && (g.state === 'patrol' || g.state === 'return' || g.state === 'chase');
        idle[k] = going && g.v < 0.05 ? idle[k] + DT : 0; if (idle[k] > 1.3) bad = bad || g.id + ' stalled at ' + sim.time.toFixed(1);
      });
      if (out.caught) { res = 'caught'; break; }
      if (S.util.inRect(F[which].goal, p.x, p.y)) { res = 'goal'; break; }
      if (ended) { res = 'late'; break; }
    }
    return { res, t: sim.time, peak, ev, bad, sim };
  }
  test('10:47 PM: the sneaking run reaches the stairs unseen', () => { const r = play('sneakOut', 'sneakOut'); assert.equal(r.bad, ''); assert.equal(r.res, 'goal', r.ev.join(' ')); assert.ok(r.peak < 0.3, 'peak ' + r.peak); assert.ok(r.t < 70); });
  test('10:47 PM: the patient run (window bay) also gets there', () => { const r = play('sneakOut', 'sneakOutBay'); assert.equal(r.bad, ''); assert.equal(r.res, 'goal', r.ev.join(' ')); assert.ok(!r.ev.some(e => e.startsWith('seen'))); });
  test('10:47 PM: walking down the middle of the hall gets caught by Mrs. Caldwell', () => { const r = play('sneakOut', 'sneakOutCaught'); assert.equal(r.bad, ''); assert.equal(r.res, 'caught'); assert.equal(r.ev[r.ev.length - 1], 'caught:caldwell'); assert.ok(r.t < 25); });
  test('10:47 PM: standing at the door all night gets caught too', () => {
    const sim = S.create(F.make('sneakOut')); const out = hold(sim, Object.assign({ v: 0 }, F.sneakOut.start), 60); assert.ok(out.caught && out.caught.id === 'caldwell');
  });
  test('10:47 PM: running the whole way is heard', () => {
    const sim = S.create(F.make('sneakOut', { onHeard: g => heard.push(g.id) })), heard = [];
    const r = new S.Runner(sim, F.sneakOut.start, [{ to: [1, 2], mode: 'run' }, { to: [-4.5, 1.3], mode: 'run' }]); let out;
    for (let i = 0; i < 30 / DT && !(out && out.caught); i++) { out = sim.update(DT, r.update(DT)); if (S.util.inRect(F.stairs, r.p.x, r.p.y)) break; }
    assert.ok(heard.length > 0, 'nobody heard'); assert.ok(out.caught || out.detect.value >= 1, 'got away with it');
  });
  test('10:47 PM: the bays and the sofa hide a crouched player from a passing Mrs. Caldwell for a whole lap', () => {
    for (const spot of [[-1.5, 11], [-1.5, 17], [4.4, 22.2], [4.4, 27.8]]) {
      const sim = S.create(F.make('sneakOut', {})); sim.guards.pop();          // Caldwell only
      let peak = 0; for (let i = 0; i < 75 / DT; i++) { const out = sim.update(DT, { x: spot[0], y: spot[1], v: 0, crouch: true }); peak = Math.max(peak, out.detect.value); assert.equal(out.player.hidden, true); }
      assert.ok(peak < 0.3, 'at ' + spot + ' peak ' + peak.toFixed(2));
    }
  });
  test('10:47 PM: standing in the same spots does not', () => {
    for (const spot of [[-1.5, 11], [4.4, 27.8]]) { const sim = S.create(F.make('sneakOut')); sim.guards.pop(); let seen = false; for (let i = 0; i < 75 / DT && !seen; i++) seen = sim.update(DT, { x: spot[0], y: spot[1], v: 0 }).detect.value >= 1; assert.ok(seen, 'unseen at ' + spot); }
  });
  test('3:15 AM: shadowing Mr. Briggs gets Eli to his door first', () => { const r = play('goingHome', 'goingHome'); assert.equal(r.bad, ''); assert.equal(r.res, 'goal', r.ev.join(' ')); assert.ok(r.peak < 0.3, 'peak ' + r.peak); });
  test('3:15 AM: walking up behind him gets caught', () => { const r = play('goingHome', 'goingHomeCaught'); assert.equal(r.res, 'caught'); assert.ok(r.ev.includes('heard:briggs')); });
  test('3:15 AM: hiding too long, the room check reaches the door (onRouteEnd)', () => { const r = play('goingHome', 'goingHomeLate'); assert.equal(r.res, 'late'); const g = r.sim.guard('briggs'); assert.ok(hypot(g.x - 1, g.y - 36.5) < 0.2); });
  test('the same run twice plays out identically', () => { const a = play('sneakOut', 'sneakOutCaught'), b = play('sneakOut', 'sneakOutCaught'); assert.equal(a.t, b.t); assert.deepEqual(a.ev, b.ev); assert.equal(a.sim.guards[0].x, b.sim.guards[0].x); });
  test('reset() replays from the start', () => { const a = play('sneakOut', 'sneakOutCaught'); a.sim.reset(); assert.equal(a.sim.time, 0); assert.equal(a.sim.caught, null); const g = a.sim.guard('caldwell'); assert.ok(hypot(g.x - 0.3, g.y - 15) < 0.01); assert.equal(g.state, 'patrol'); });
  test('a frame of the whole Friday floor is cheap', () => {
    const sim = S.create(F.make('sneakOut')); const p = { x: 1, y: 30, v: 4 }; const t0 = performance.now(); for (let i = 0; i < 3000; i++) sim.update(DT, p); const ms = (performance.now() - t0) / 3000;
    assert.ok(ms < 0.5, ms.toFixed(3) + ' ms a frame');
  });
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
