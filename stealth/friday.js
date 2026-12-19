// The 13th Sign: Friday night on the North Hall floor, as data for stealth.js.
//   Stealth.FRIDAY.sneakOut   10:47 PM  from Eli's door to the stairs, past Mrs. Caldwell and the hall prefect
//   Stealth.FRIDAY.goingHome   3:15 AM  from the stairs back to Eli's door before Mr. Briggs' room checks get there
// Use:  Stealth.init(Stealth.FRIDAY.make('sneakOut', {onCaught(g){...}}))
(function (root) {
'use strict';
const S = root.Stealth || (typeof require === 'function' ? require('./stealth.js') : null);
const PI = Math.PI, N = 0, E = PI / 2, SO = PI, W_ = -PI / 2, DEG = PI / 180;

// The floor, with the same numbers as dorm.js: corridor 3.6 wide and 40 long, common room off +x, stair landing off -x.
const HW = 1.8, LEN = 40, LX = 7, LY0 = 21, LY1 = 29, SX = -6.2, SY = 7, WELL = 2.2, TOP = -2.9;

// Where a character's centre may be. The first five are dorm.js' AREAS; the last two let the player press into the window bays.
const engineAreas = [
  [-1.42, 0.75, 1.42, LEN - 1],                          // corridor
  [-1.42, LY0 + 0.75, LX - 0.45, LY1 - 0.75],            // common room
  [SX + 0.45, WELL + 0.5, 1.42, SY - 0.45],              // landing
  [TOP + 0.35, 0.6, 1.42, WELL + 0.5],                   // strip to the stair head
  [SX + 1.2, 0.5, TOP + 0.36, WELL - 0.32],              // the stairs
];
const bayAreas = [[-1.62, 10.3, -1.42, 11.7], [-1.62, 16.3, -1.42, 17.7]];
// dorm.js' BOXES: two columns, two sofas, the low table, the chimney breast, the corner by the bookcase.
const boxes = [
  [HW - 0.44, 23.23, HW + 0.44, 24.11], [HW - 0.44, 25.89, HW + 0.44, 26.77],
  [2.95, 22.65, 5.75, 24.13], [2.95, 25.87, 5.75, 27.35], [3.55, 24.47, 5.15, 25.53],
  [6.15, 23.85, LX, 26.15], [6.1, 21.4, LX, 22.15],
];
// The real rooms, wall to wall: sight passes anywhere inside these.
const sight = [
  [-HW, 0, HW, LEN], [HW, LY0, LX, LY1], [SX, 0, -HW, SY],
  [-2.35, 10.1, -HW, 11.9], [-2.35, 16.1, -HW, 17.9],
];
// What blocks sight, at its true size, with its height. No height = floor to ceiling.
const sightBoxes = [
  [1.66, 23.53, 1.94, 23.81], [1.66, 26.19, 1.94, 26.47],            // free-standing columns
  [1.66, 20.86, 1.94, 21.14], [1.66, 28.86, 1.94, 29.14], [-1.94, 6.86, -1.66, 7.14],   // corner columns
  [6.62, 24, LX, 26],                                                // chimney breast
  [2.5, LY0, 6.3, LY0 + 0.36],                                       // bookcase
  [3.25, 22.95, 5.45, 23.18, 0.9], [3.25, 23.18, 5.45, 23.85, 0.55], // south sofa: back, seat
  [3.25, 26.82, 5.45, 27.05, 0.9], [3.25, 26.15, 5.45, 26.82, 0.55], // north sofa: back, seat
  [3.8, 24.72, 4.9, 25.28, 0.42],                                    // low table
  [3.4, 28.56, 5.8, 28.97, 0.86],                                    // sideboard
  [SX, 2.23, TOP, 2.33, 0.99],                                       // balustrade round the stair well
];
// Hiding places. Crouched inside one, the player is unseen unless a guard comes within `reveal` metres with a clear view.
const hides = [
  { id: 'bay-south', name: 'window bay', rect: [-2.35, 10.15, -1.36, 11.85], reveal: 1.0 },
  { id: 'bay-north', name: 'window bay', rect: [-2.35, 16.15, -1.36, 17.85], reveal: 1.0 },
  { id: 'column-south', name: 'behind the column', rect: [2.2, 23.1, 2.96, 24.25], reveal: 2.4 },
  { id: 'column-north', name: 'behind the column', rect: [2.2, 25.75, 2.96, 26.9], reveal: 2.4 },
  { id: 'sofa-south', name: 'behind the sofa', rect: [2.9, 21.7, 5.85, 22.7], reveal: 2.6 },
  { id: 'sofa-north', name: 'behind the sofa', rect: [2.9, 27.3, 5.85, 28.3], reveal: 2.6 },
];
// Lights out. The hall is dim, moonlight lies across the floor at the bays and the end window, the fire and lamps are still on.
const lightsNight = [
  { rect: [-HW, 0, HW, LEN], level: 0.45 },
  { rect: [-HW, 10.3, 1.0, 12.1], level: 0.7 }, { rect: [-HW, 16.3, 1.0, 18.1], level: 0.7 },   // moonlight from the bays
  { rect: [-HW, 37.2, HW, LEN], level: 0.75 },                                                    // end window
  { rect: [HW, LY0, LX, LY1], level: 0.8 },                                                       // common room: fire and chandelier
  { rect: [2.2, 21.5, 6, 22.8], level: 0.45 }, { rect: [2.2, 27.2, 6, 28.5], level: 0.45 },      // shadow behind the sofas
  { rect: [SX, 0, -HW, SY], level: 0.75 },                                                        // landing lantern
  { rect: [-HW, 2.5, HW, SY], level: 0.6 },
];
const lightsLate = lightsNight.map(l => ({ rect: l.rect, level: Math.max(0.25, l.level - 0.2) }));   // 3 AM: the fire is embers
// The ten room doors (side: +1 = the +x wall). Eli's room is 209.
const rooms = [[1, 11], [1, 15], [1, 19], [-1, 14], [-1, 23], [-1, 27], [1, 32.5], [-1, 32.5], [1, 36.5], [-1, 36.5]].map(([side, y], i) => ({ n: 201 + i, side, x: side * HW, y }));
const eliDoor = rooms[8];
const stairs = [SX, 0, TOP - 1.2, WELL];          // dorm.js ends the scene when the player is in here
const bedroom = [0.85, 35.9, 1.42, 37.1];         // standing at Eli's door

const world = () => ({ areas: engineAreas.concat(bayAreas), boxes, sight, sightBoxes, hides });

// ---- 10:47 PM. Sneak out.
// Mrs. Caldwell walks the whole corridor, turns in to check the common room, and looks over the landing at the south end.
// A prefect on hall duty idles at the landing window and every so often comes to the corridor mouth to look up the hall.
const sneakOut = {
  title: 'Front Gates', time: '10:47 PM',
  ...world(), lights: lightsNight, ambient: 0.45,
  start: { x: 1.15, y: 36.5, h: W_ },
  goal: stairs,
  hint: 'Reach the stairs. Crouch in the window bays or behind the common-room furniture to let Mrs. Caldwell pass.',
  guards: [
    { who: 'caldwell', id: 'caldwell', x: 0.3, y: 15, h: SO, start: 0, loop: 'loop', route: [
      { x: 0.2, y: 7.9, wait: 3.2, face: SO - 0.35, look: 50 * DEG, tag: 'landing' },     // looks over the landing and the stair head
      { x: 0.35, y: 23.9 },
      { x: 0.9, y: 25.0 },                                                                // in between the two columns
      { x: 2.75, y: 25.0, wait: 4.2, face: E, look: 75 * DEG, tag: 'common' },            // steps into the common room and looks round
      { x: 0.9, y: 25.1 },
      { x: 0.3, y: 26.4 },
      { x: 0, y: 37.3, wait: 3.0, face: N, look: 35 * DEG, tag: 'window' },               // the far end, by Eli's door
      { x: 0, y: 14 },
    ] },
    { who: 'prefect', id: 'prefect', name: 'Ashby, hall prefect', x: -4.4, y: 5.0, h: W_, loop: 'loop', route: [
      { x: -4.4, y: 5.0, wait: 11, face: W_, look: 12 * DEG, lookPeriod: 6, tag: 'window' },   // bored, watching the drive
      { x: 0.1, y: 7.4, wait: 4.0, face: N, look: 22 * DEG, tag: 'hall' },                      // a look up the corridor
    ] },
  ],
};

// ---- 3:15 AM. Going home.
// Mr. Briggs is doing room checks, door by door, working north. When his route ends he is at Eli's door: be inside first.
// The engine should treat onRouteEnd as failure unless the player has already reached `goal`.
const knock = (r, wait) => ({ x: r.side * 1.0, y: r.y, wait: wait ?? 3.2, face: r.side > 0 ? E : W_, tag: 'room' + r.n });
const lookBack = (x, y) => ({ x, y, wait: 2.6, face: SO, look: 20 * DEG, tag: 'lookback' });      // he stops and shines the flashlight back down the hall
const briggsRoute = [knock(rooms[0]), knock(rooms[3]), knock(rooms[1]), lookBack(0.2, 16.4), knock(rooms[2]), knock(rooms[4]), knock(rooms[5]), lookBack(0, 28.8),
  knock(rooms[6]), knock(rooms[7]), knock(rooms[9]), knock(rooms[8], 0)];
const goingHome = {
  title: 'Going Home', time: '3:15 AM',
  ...world(), lights: lightsLate, ambient: 0.25,
  start: { x: -2.6, y: 1.3, h: E },
  goal: bedroom,
  hint: 'Reach your door before Mr. Briggs does. He checks every room in turn and now and then looks back; slip past while he faces a door.',
  guards: [
    { who: 'briggs', id: 'briggs', x: 0.9, y: 9.5, h: N, loop: 'once', route: briggsRoute },
  ],
};

// ---- scripted players for Stealth.Runner: one that gets through and one that is caught, per set-up.
// They are used by test.mjs and by the debug view (press V), and they document the intended way through.
const G = (sim, id) => sim.guard(id);
const demos = {
  // Run while she is far off, tuck in behind the south sofa while she checks the common room, then walk the hall while
  // the prefect is at his window and take the stairs behind his back.
  sneakOut: () => [
    { to: [1.1, 30], mode: 'run' }, { to: [1.1, 22.3], mode: 'walk' }, { to: [2.6, 22.2], mode: 'walk' }, { to: [4.4, 22.2], mode: 'crouch' },
    { until: s => G(s, 'caldwell').wp >= 5 && G(s, 'caldwell').y > 26.3, crouch: true },
    { to: [2.6, 22.2], mode: 'crouch' }, { to: [1.0, 21.9], mode: 'crouch' }, { to: [1.0, 2.0], mode: 'walk' }, { to: [-2.4, 1.3], mode: 'walk' }, { to: [-4.5, 1.3], mode: 'walk' },
  ],
  // The patient way: the same start, then sit in the south window bay while Mrs. Caldwell walks past twice, and go
  // when she is back up the hall and the prefect has just had his look.
  sneakOutBay: () => [
    { to: [1.1, 30], mode: 'run' }, { to: [1.1, 22.3], mode: 'walk' }, { to: [2.6, 22.2], mode: 'walk' }, { to: [4.4, 22.2], mode: 'crouch' },
    { until: s => G(s, 'caldwell').wp >= 6 && G(s, 'caldwell').y > 31, crouch: true },
    { to: [2.6, 22.2], mode: 'crouch' }, { to: [1.0, 21.9], mode: 'crouch' }, { to: [-1.2, 13], mode: 'walk' }, { to: [-1.5, 11], mode: 'crouch' },
    { until: s => G(s, 'prefect').wp === 0 && !G(s, 'prefect').waiting && G(s, 'caldwell').y > 15 && G(s, 'caldwell').wp >= 1 && G(s, 'caldwell').wp <= 3, crouch: true, max: 150 },
    { to: [0.9, 9], mode: 'walk' }, { to: [1.0, 2.0], mode: 'walk' }, { to: [-2.4, 1.3], mode: 'walk' }, { to: [-4.5, 1.3], mode: 'walk' },
  ],
  // Strolling straight down the middle of the hall.
  sneakOutCaught: () => [{ to: [0, 30], mode: 'walk' }, { to: [0, 2], mode: 'walk' }, { to: [-4.5, 1.3], mode: 'walk' }],
  // Shadow Briggs up the hall: in the south bay for his first look back, behind the sofa for his second, then crouch past
  // behind him while he faces the doors opposite.
  goingHome: () => [
    { to: [-1.2, 1.5], mode: 'walk' }, { to: [-1.2, 9.4], mode: 'walk' }, { to: [-1.3, 10.5], mode: 'crouch' }, { to: [-1.5, 11], mode: 'crouch' },
    { until: s => G(s, 'briggs').wp >= 4, crouch: true },
    { to: [1.2, 13.5], mode: 'walk' }, { to: [1.2, 15.4], mode: 'walk' },
    { until: s => G(s, 'briggs').wp >= 5 && G(s, 'briggs').y > 20.2, crouch: false },
    { to: [1.2, 19.4], mode: 'walk' }, { to: [1.3, 21.9], mode: 'crouch' }, { to: [2.6, 22.2], mode: 'crouch' }, { to: [4.4, 22.2], mode: 'crouch' },
    { until: s => G(s, 'briggs').wp >= 8, crouch: true },
    { to: [2.6, 22.2], mode: 'crouch' }, { to: [2.6, 27.6], mode: 'walk' }, { to: [1.3, 27.9], mode: 'walk' }, { to: [1.3, 28.8], mode: 'walk' },
    { until: s => G(s, 'briggs').wp >= 9 && G(s, 'briggs').x < -0.6, crouch: true },
    { to: [1.3, 32.2], mode: 'crouch' },
    { until: s => G(s, 'briggs').wp >= 10 && G(s, 'briggs').y > 33.4, crouch: true },
    { to: [1.2, 36.3], mode: 'crouch' },
  ],
  // Walking straight up the hall behind him.
  goingHomeCaught: () => [{ to: [0, 2], mode: 'walk' }, { to: [0, 36], mode: 'walk' }, { to: [1.2, 36.5], mode: 'walk' }],
  // Hiding in the bay until it is too late.
  goingHomeLate: () => [{ to: [-1.2, 1.5], mode: 'walk' }, { to: [-1.2, 9.4], mode: 'walk' }, { to: [-1.3, 10.5], mode: 'crouch' }, { to: [-1.5, 11], mode: 'crouch' }, { wait: 90, crouch: true }],
};

const FRIDAY = {
  HW, LEN, LX, LY0, LY1, SX, SY, WELL, TOP,
  engineAreas, bayAreas, boxes, sight, sightBoxes, hides, rooms, eliDoor, stairs, bedroom,
  sneakOut, goingHome, demos,
  // A fresh config for Stealth.init / Stealth.create, with the caller's callbacks and overrides merged in.
  make(which, extra) { const c = FRIDAY[which || 'sneakOut']; return Object.assign({}, c, { guards: c.guards.map(g => Object.assign({}, g, { route: g.route.map(w => Object.assign({}, w)) })) }, extra); },
};
if (S) S.FRIDAY = FRIDAY;
root.StealthFriday = FRIDAY;
if (typeof module !== 'undefined' && module.exports) module.exports = FRIDAY;
})(typeof window !== 'undefined' ? window : globalThis);
