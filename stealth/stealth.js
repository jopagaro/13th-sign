// The 13th Sign: sneaking and faculty detection.
// Plain ES2020, no dependencies. In a page it defines window.Stealth; in node, require() returns the same object.
// Conventions are the on-foot engine's: metres, Z up, a character is {x,y,h,v}, heading h has sin(h) = +x and cos(h) = +y,
// AREAS are rectangles [x0,y0,x1,y1] a character's centre may occupy, BOXES are furniture blockers of the same shape.
(function (root) {
'use strict';
const { sin, cos, atan2, hypot, min, max, abs, PI, floor, sqrt } = Math;
const TAU = PI * 2, DEG = PI / 180;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const angd = (a, b) => { let d = (a - b) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
const wrap = a => angd(a, 0);
const heading = (ax, ay, bx, by) => atan2(bx - ax, by - ay);
const inRect = (r, x, y) => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3];
const rect4 = r => Array.isArray(r) ? [r[0], r[1], r[2], r[3]] : [r.x0, r.y0, r.x1, r.y1];

// ---------------------------------------------------------------- geometry

// Clip the segment a->b against a rectangle. Returns the entry parameter t0 in [0,1], or -1 for a miss; the exit is left in clipT1.
let clipT1 = 0;
function clip(ax, ay, bx, by, x0, y0, x1, y1) {
  let t0 = 0, t1 = 1;
  const dx = bx - ax, dy = by - ay;
  if (abs(dx) < 1e-12) { if (ax < x0 || ax > x1) return -1; }
  else { let a = (x0 - ax) / dx, b = (x1 - ax) / dx; if (a > b) { const s = a; a = b; b = s; } if (a > t0) t0 = a; if (b < t1) t1 = b; if (t0 > t1) return -1; }
  if (abs(dy) < 1e-12) { if (ay < y0 || ay > y1) return -1; }
  else { let a = (y0 - ay) / dy, b = (y1 - ay) / dy; if (a > b) { const s = a; a = b; b = s; } if (a > t0) t0 = a; if (b < t1) t1 = b; if (t0 > t1) return -1; }
  clipT1 = t1; return t0;
}

// True when every point of the segment lies inside the union of the rectangles (so it never crosses a wall).
const spans = [];
function segInUnion(rects, ax, ay, bx, by) {
  let n = 0;
  for (let i = 0; i < rects.length; i++) {
    const r = rects[i], t0 = clip(ax, ay, bx, by, r[0], r[1], r[2], r[3]);
    if (t0 >= 0) { spans[n++] = t0; spans[n++] = clipT1; }
  }
  let cover = 0;
  for (;;) {                       // sweep: keep extending the covered stretch from 0 until nothing reaches further
    let best = cover, hit = false;
    for (let i = 0; i < n; i += 2) if (spans[i] <= cover + 1e-7 && spans[i + 1] > best) { best = spans[i + 1]; hit = true; }
    if (best >= 1 - 1e-7) return true;
    if (!hit) return n > 0 && cover >= 1 - 1e-7;
    cover = best;
  }
}

function segSeg(ax, ay, bx, by, cx, cy, dx, dy) {
  const rx = bx - ax, ry = by - ay, sx = dx - cx, sy = dy - cy, den = rx * sy - ry * sx;
  if (abs(den) < 1e-12) return false;
  const t = ((cx - ax) * sy - (cy - ay) * sx) / den, u = ((cx - ax) * ry - (cy - ay) * rx) / den;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1;
}

// A small repeatable random source, so a run with the same inputs always plays out the same way.
function rng(seed) { let s = (seed >>> 0) || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }

// ---------------------------------------------------------------- world

// cfg.areas / cfg.boxes   the engine's AREAS and BOXES, unchanged
// cfg.sight               optional: the real room volumes as rectangles (sight passes anywhere inside their union).
//                         Without it the areas are used, grown by cfg.sightPad (the gap the engine keeps between a centre and a wall).
// cfg.sightBoxes          optional: what blocks sight, [x0,y0,x1,y1,height]; no height means floor to ceiling.
//                         Without it the BOXES are used, shrunk by cfg.sightBoxShrink, with heights from cfg.boxHeights[i].
// cfg.hides               [{id,rect,reveal}] a crouched player inside rect is unseen unless a guard is within reveal metres
// cfg.lights              [{rect,level}] light level 0..1 over a rectangle (later entries win); cfg.ambient elsewhere
// cfg.doors               [{id,a:[x,y],b:[x,y],open}] a closed door blocks sight and muffles sound
// cfg.safe                rectangles where the player is allowed to be (guards who are not already chasing ignore him there)
function World(cfg) {
  const pad = cfg.sightPad ?? 0.3, shrink = cfg.sightBoxShrink ?? 0.25;
  this.areas = (cfg.areas || []).map(rect4);
  this.boxes = (cfg.boxes || []).map(rect4);
  this.sight = cfg.sight ? cfg.sight.map(rect4) : this.areas.map(r => [r[0] - pad, r[1] - pad, r[2] + pad, r[3] + pad]);
  this.sightBoxes = cfg.sightBoxes
    ? cfg.sightBoxes.map(b => ({ r: rect4(b), h: (Array.isArray(b) ? b[4] : b.h) ?? Infinity }))
    : (cfg.boxes || []).map((b, i) => {
        const r = rect4(b), sx = min(shrink, (r[2] - r[0]) * 0.3), sy = min(shrink, (r[3] - r[1]) * 0.3);
        return { r: [r[0] + sx, r[1] + sy, r[2] - sx, r[3] - sy], h: (cfg.boxHeights && cfg.boxHeights[i]) ?? (Array.isArray(b) ? b[4] : b.h) ?? Infinity };
      });
  this.hides = (cfg.hides || []).map((h, i) => ({ id: h.id ?? 'hide' + i, rect: rect4(h.rect || h), reveal: h.reveal ?? 1.1, name: h.name || '' }));
  this.lights = (cfg.lights || []).map(l => ({ rect: rect4(l.rect || l), level: l.level ?? (Array.isArray(l) ? l[4] : 1) }));
  this.ambient = cfg.ambient ?? 1;
  this.doors = (cfg.doors || []).map((d, i) => ({ id: d.id ?? 'door' + i, a: d.a.slice(), b: d.b.slice(), open: !!d.open }));
  this.safe = (cfg.safe || []).map(rect4);
  this.cell = cfg.cell || 0.25;
  this.clear = cfg.clearance ?? 0.12;       // how far a guard's centre keeps from furniture
  this.buildGrid();
}
const W = World.prototype;
W.inAreas = function (x, y) { for (const r of this.areas) if (inRect(r, x, y)) return true; return false; };
W.inBoxes = function (x, y, c) { for (const b of this.boxes) if (x > b[0] - c && x < b[2] + c && y > b[1] - c && y < b[3] + c) return true; return false; };
W.free = function (x, y) { return this.inAreas(x, y) && !this.inBoxes(x, y, this.clear); };
W.lightAt = function (x, y) { for (let i = this.lights.length - 1; i >= 0; i--) if (inRect(this.lights[i].rect, x, y)) return this.lights[i].level; return this.ambient; };
W.hideAt = function (x, y) { for (const h of this.hides) if (inRect(h.rect, x, y)) return h; return null; };
W.inSafe = function (x, y) { for (const r of this.safe) if (inRect(r, x, y)) return true; return false; };
W.door = function (id) { return this.doors.find(d => d.id === id) || null; };

// Is there a wall or a closed door between two points? (Furniture does not count: this is what muffles sound.)
W.wallBetween = function (ax, ay, bx, by) {
  if (!segInUnion(this.sight, ax, ay, bx, by)) return true;
  for (const d of this.doors) if (!d.open && segSeg(ax, ay, bx, by, d.a[0], d.a[1], d.b[0], d.b[1])) return true;
  return false;
};
// Line of sight from an eye at height az to a point at height bz. Low furniture hides only what is below the sight line.
W.los = function (ax, ay, az, bx, by, bz) {
  if (this.wallBetween(ax, ay, bx, by)) return false;
  for (const b of this.sightBoxes) {
    const r = b.r, t0 = clip(ax, ay, bx, by, r[0], r[1], r[2], r[3]);
    if (t0 < 0) continue;
    if (b.h === Infinity) return false;
    const t1 = clipT1;
    if (min(az + (bz - az) * t0, az + (bz - az) * t1) < b.h) return false;
  }
  return true;
};
// Can a guard's centre travel the straight line a->b?
W.walkSeg = function (ax, ay, bx, by) {
  if (!segInUnion(this.areas, ax, ay, bx, by)) return false;
  const c = this.clear * 0.8;
  for (const b of this.boxes) { const t0 = clip(ax, ay, bx, by, b[0] - c, b[1] - c, b[2] + c, b[3] + c); if (t0 >= 0 && clipT1 - t0 > 1e-6) return false; }
  return true;
};

// ---- grid for pathfinding
W.buildGrid = function () {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const r of this.areas) { x0 = min(x0, r[0]); y0 = min(y0, r[1]); x1 = max(x1, r[2]); y1 = max(y1, r[3]); }
  if (!isFinite(x0)) { x0 = y0 = 0; x1 = y1 = 1; }
  const c = this.cell;
  this.gx = x0; this.gy = y0; this.nx = max(1, Math.ceil((x1 - x0) / c)); this.ny = max(1, Math.ceil((y1 - y0) / c));
  const n = this.nx * this.ny;
  this.ok = new Uint8Array(n);
  for (let j = 0; j < this.ny; j++) for (let i = 0; i < this.nx; i++) this.ok[j * this.nx + i] = this.free(x0 + (i + 0.5) * c, y0 + (j + 0.5) * c) ? 1 : 0;
  this.gG = new Float32Array(n); this.gP = new Int32Array(n); this.gS = new Uint32Array(n); this.gen = 0; this.heap = [];
};
W.cx = function (k) { return this.gx + ((k % this.nx) + 0.5) * this.cell; };
W.cy = function (k) { return this.gy + (floor(k / this.nx) + 0.5) * this.cell; };
// Index of the walkable cell nearest a point, or -1.
W.nearestCell = function (x, y) {
  const c = this.cell, nx = this.nx, ny = this.ny;
  const i0 = clamp(floor((x - this.gx) / c), 0, nx - 1), j0 = clamp(floor((y - this.gy) / c), 0, ny - 1);
  if (this.ok[j0 * nx + i0]) return j0 * nx + i0;
  let best = -1, bd = Infinity;
  for (let R = 1; R < 40; R++) {
    for (let j = j0 - R; j <= j0 + R; j++) {
      if (j < 0 || j >= ny) continue;
      const edge = j === j0 - R || j === j0 + R;
      for (let i = i0 - R; i <= i0 + R; i += edge ? 1 : 2 * R) {
        if (i < 0 || i >= nx || !this.ok[j * nx + i]) continue;
        const d = hypot(this.gx + (i + 0.5) * c - x, this.gy + (j + 0.5) * c - y);
        if (d < bd) { bd = d; best = j * nx + i; }
      }
    }
    if (best >= 0 && bd <= R * c) break;
  }
  return best;
};
// Nearest point a guard can stand on.
W.snap = function (x, y) { if (this.free(x, y)) return [x, y]; const k = this.nearestCell(x, y); return k < 0 ? [x, y] : [this.cx(k), this.cy(k)]; };

// A* over the grid, then the corners are pulled tight. Returns the list of points to walk to (the start is not included).
W.path = function (ax, ay, bx, by) {
  if (this.walkSeg(ax, ay, bx, by)) return [[bx, by]];
  const s = this.nearestCell(ax, ay), t = this.nearestCell(bx, by);
  if (s < 0 || t < 0) return [];
  const nx = this.nx, ny = this.ny, ok = this.ok, G = this.gG, P = this.gP, S = this.gS, heap = this.heap;
  const gen = (this.gen += 2), open = gen, closed = gen + 1;       // S[k] holds open or closed for this search
  const ti = t % nx, tj = floor(t / nx);
  const hfun = k => { const dx = abs(k % nx - ti), dy = abs(floor(k / nx) - tj); return max(dx, dy) + 0.41421356 * min(dx, dy); };
  heap.length = 0;                                                    // entries are [f, cell] pairs, flattened
  const push = (f, k) => { let i = heap.length; heap.push(f, k); while (i > 0) { const p = ((i / 2 - 1) >> 1) * 2; if (heap[p] <= f) break; heap[i] = heap[p]; heap[i + 1] = heap[p + 1]; i = p; } heap[i] = f; heap[i + 1] = k; };
  const pop = () => {
    const top = heap[1], k = heap.pop(), f = heap.pop(), n = heap.length;
    if (n) { let i = 0; for (;;) { let c = 2 * i + 2; if (c >= n) break; if (c + 2 < n && heap[c + 2] < heap[c]) c += 2; if (heap[c] >= f) break; heap[i] = heap[c]; heap[i + 1] = heap[c + 1]; i = c; } heap[i] = f; heap[i + 1] = k; }
    return top;
  };
  G[s] = 0; P[s] = -1; S[s] = open; push(hfun(s), s);
  let best = s, bestH = hfun(s), found = false;
  while (heap.length) {
    const k = pop();
    if (S[k] === closed) continue;
    S[k] = closed;
    if (k === t) { found = true; break; }
    const i = k % nx, j = floor(k / nx);
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue;
      const ii = i + di, jj = j + dj;
      if (ii < 0 || jj < 0 || ii >= nx || jj >= ny) continue;
      const m = jj * nx + ii;
      if (!ok[m] || S[m] === closed) continue;
      if (di && dj && (!ok[j * nx + ii] || !ok[jj * nx + i])) continue;      // no cutting across a blocked corner
      const g = G[k] + (di && dj ? 1.41421356 : 1);
      if (S[m] === open && g >= G[m]) continue;
      const h = hfun(m);
      G[m] = g; P[m] = k; S[m] = open; push(g + h, m);
      if (h < bestH) { bestH = h; best = m; }
    }
  }
  const pts = [];
  for (let k = found ? t : best; k !== -1; k = P[k]) pts.push([this.cx(k), this.cy(k)]);
  pts.push([ax, ay]); pts.reverse();
  if (found && this.free(bx, by) && this.walkSeg(pts[pts.length - 1][0], pts[pts.length - 1][1], bx, by)) pts.push([bx, by]);
  const out = [];
  for (let i = 0; i < pts.length - 1;) {
    let j = pts.length - 1;
    while (j > i + 1 && !this.walkSeg(pts[i][0], pts[i][1], pts[j][0], pts[j][1])) j--;
    out.push(pts[j]); i = j;
  }
  return out;
};
W.pathLength = function (ax, ay, bx, by) { let d = 0, x = ax, y = ay; for (const p of this.path(ax, ay, bx, by)) { d += hypot(p[0] - x, p[1] - y); x = p[0]; y = p[1]; } return d; };

// ---------------------------------------------------------------- who the guards are

const BARKS = {
  pembroke: {
    notice: ['Hm? Who is out of bed?', 'Is someone there? Speak up.', 'I saw that. I see everything.'],
    heard: ['Footsteps. After curfew.', 'That had better be the plumbing.', 'I heard that. Come here.'],
    backup: ['What is all that shouting?', 'Who has you running, Caldwell?'],
    seen: ['Mr. Ophiuchus! Stand exactly where you are!', 'You, boy! Stop!', 'Not one more step, young man!'],
    search: ['Come out. This is beneath both of us.', 'I have all night, and a watch to prove it.', 'I will check every alcove in this building.'],
    lost: ['Hm. The Academy has ghosts, apparently.', 'He will keep. They always keep.', 'I shall be reviewing the sign-out book.'],
    dismiss: ['Old buildings. Old pipes.', 'Nothing. Hm.', 'A draught, then.'],
    caught: ['It is ten forty-seven, Mr. Ophiuchus. I am writing that down.', 'One hundred and forty years of reputation, and then there is you.', 'My office. Eight o\'clock. Bring a better excuse.'],
  },
  caldwell: {
    notice: ['Is somebody up?', 'Hello? Lights out was at ten.', 'Who is that down there?'],
    heard: ['I heard that, whoever you are.', 'Those are not slippers I am hearing.', 'Somebody is out of bed.'],
    backup: ['What on earth is that racket?', 'Who is shouting at this hour?'],
    seen: ['You there! Back to your room, this instant!', 'Stop right there, young man!', 'I can see you! Do not dare run!'],
    search: ['I know every squeaky board on this floor.', 'Come out now and it is only a demerit.', 'You are only making it worse, dear.'],
    lost: ['Hmph. I will be counting heads at breakfast.', 'Fine. Inspection at six, then. Everyone.', 'I will find out who. I always do.'],
    dismiss: ['Hm. Must be the radiators.', 'This old building.', 'Nothing. Good.'],
    caught: ['Mr. Ophiuchus. Shoes on, at this hour? Back to bed.', 'That is a demerit, and the Headmaster will hear of it.', 'Nice try, dear. Room. Now.'],
  },
  briggs: {
    notice: ['Who\'s that, then?', 'Somethin\' movin\' over there.', 'Hold on. What was that?'],
    heard: ['That weren\'t no raccoon.', 'I heard ya. Gravel don\'t lie.', 'Somebody\'s creepin\' about.'],
    backup: ['Somebody hollerin\'?', 'Aw, what now.'],
    seen: ['Hey! You! Get back here!', 'Got you in the light, son!', 'Hey! That gate\'s locked for a reason!'],
    search: ['I got keys to every door you\'re hidin\' behind.', 'Thirty years I been catchin\' kids in these hedges.', 'Come on out. My knees ain\'t gettin\' younger.'],
    lost: ['Ah, go on then. I\'ll find the footprints come mornin\'.', 'Kids. Worse than the gophers.', 'Gone. Figures.'],
    dismiss: ['Raccoons again.', 'Wind, most like.', 'Nothin\'.'],
    caught: ['End of the line, son. Headmaster\'ll want a word.', 'Every year one of you tries the service gate.', 'You\'re walkin\' back. I\'m holdin\' the flashlight.'],
  },
  donnelly: {
    notice: ['Hey. Who is that?', 'Somebody out of bounds over there?', 'I see movement.'],
    heard: ['I know sneakers when I hear them.', 'Somebody is running in my hallway.', 'That is not a walk. That is a jog.'],
    backup: ['Was that a whistle? Nobody whistles but me.', 'Who needs backup?'],
    seen: ['HEY! Freeze, hotshot!', 'You want to run? Let\'s run!', 'That is a foul! Get back here!'],
    search: ['You cannot hide from cardio, kid.', 'I ran the four hundred at State. Think about that.', 'Catch your breath. I will wait.'],
    lost: ['Huh. Kid has wheels. Try out for track!', 'All right. Laps for everybody Monday.', 'Lost him. Good first step, though.'],
    dismiss: ['Nothing. Shake it off, Donnelly.', 'False start.', 'Must be the wind.'],
    caught: ['Slow off the line, kid. Twenty laps, Monday.', 'And that is why you do not skip leg day.', 'Good hustle. Bad decision.'],
  },
  finch: {
    notice: ['Shh. Who is there?', 'I can hear you breathing.'],
    heard: ['Shhh!', 'That was a page turning. Or a shoe.', 'Quiet. Someone is not being quiet.'],
    backup: ['Who is shouting in a library?'],
    seen: ['You! The library is closed!', 'Stop! Indoor voice, but stop!'],
    search: ['I catalogued every book. I can catalogue you.', 'You are overdue, young man.'],
    lost: ['Hm. Misfiled.', 'Gone. And he left a draught.'],
    dismiss: ['Mice. I will tell Mr. Briggs.', 'Silence. Good.'],
    caught: ['That is a fine. And not the small kind.', 'Sit. You are shelving returns until dawn.'],
  },
  hargreaves: {
    notice: ['Hm. That is one student too many.', 'Who is there?'],
    heard: ['The probability of that being a pipe is low.', 'I heard that. Show your working.'],
    backup: ['A disturbance. Statistically, it is Ophiuchus.'],
    seen: ['You! Stop! That is not a request!', 'Halt! I can count, and you are one too many!'],
    search: ['There are a finite number of places to hide.', 'I shall proceed by elimination.'],
    lost: ['A remainder. How untidy.', 'Unsolved. For now.'],
    dismiss: ['A rounding error.', 'Nothing. Zero.'],
    caught: ['Q.E.D., Mr. Ophiuchus.', 'Detention. The answer is always detention.'],
  },
  prefect: {
    notice: ['Hello? Somebody there?', 'Is that you, Charlie?', 'Hang on. Who is that?'],
    heard: ['I heard that. I am on duty, you know.', 'Who is walking about?', 'Lights out means feet up.'],
    backup: ['Mrs. Caldwell? Where is he?', 'I am coming!'],
    seen: ['Hey! Curfew! I am reporting this!', 'Stop! I am a prefect!', 'New boy! I see you!'],
    search: ['I will find you. It is literally my job.', 'This is going on my college application.', 'Come out. Do not make me fetch a teacher.'],
    lost: ['Whatever. I did not see anything.', 'Fine. But I am writing it down.', 'He is gone. Typical.'],
    dismiss: ['Probably nothing.', 'This building creaks.', 'Never mind.'],
    caught: ['Name and house. Actually, I know your name.', 'This is going in the book, new boy.', 'Mrs. Caldwell! I got him!'],
  },
};

// Speeds are metres a second. The player walks at 1.35 and runs at 4.0. Most chasers are between the two, so a sprint
// gets away from them; Coach Donnelly is faster than a sprint, so he has to be lost round a corner, not outrun.
// A chase is short: past `leash` metres from where it began, or `chaseTime` seconds, the guard gives up and walks back.
const BASE = {
  walkSpeed: 1.1, investigateSpeed: 1.5, chaseSpeed: 3.1, turn: 3.0, accel: 4.5, decel: 6.0,
  range: 11, half: 55 * DEG, crouchRange: 0.6, closeRange: 1.3, touchRange: 0.5, eye: 1.6,
  hearing: 1.0, keen: 1.0, tFar: 3.5, tNear: 0.35,
  noticeAt: 0.3, investigateAt: 0.6, drain: 0.25, drainDelay: 0.8, suspectHold: 1.1,
  react: 0.7, lookTime: 3.6, intuition: 0.7, loseAfter: 5, chaseTime: 12, leash: 24,
  searchLook: 2.6, searchPoints: 2, maxSearch: 14, catchDist: 0.85, burst: null, torch: null,
};
const PRESETS = {
  pembroke: { name: 'Headmaster Pembroke', role: 'Headmaster', walkSpeed: 0.95, investigateSpeed: 1.3, chaseSpeed: 2.6, turn: 2.4, range: 13, half: 50 * DEG, hearing: 1.0, keen: 1.3, chaseTime: 8, leash: 12, searchPoints: 3, maxSearch: 18 },
  caldwell: { name: 'Mrs. Caldwell', role: 'Dormitory supervisor', walkSpeed: 1.1, investigateSpeed: 1.5, chaseSpeed: 3.1, turn: 3.0, range: 11, half: 55 * DEG, hearing: 1.1, chaseTime: 9, leash: 18 },
  briggs: { name: 'Mr. Briggs', role: 'Groundskeeper', walkSpeed: 1.15, investigateSpeed: 1.55, chaseSpeed: 3.3, turn: 2.8, range: 10, half: 50 * DEG, hearing: 1.1, torch: { range: 10, half: 24 * DEG }, chaseTime: 10, leash: 22 },
  donnelly: { name: 'Coach Donnelly', role: 'Athletics director', walkSpeed: 1.5, investigateSpeed: 2.1, chaseSpeed: 4.6, turn: 4.2, accel: 7, range: 12, half: 60 * DEG, hearing: 0.8, burst: { speed: 5.2, time: 5 }, chaseTime: 20, leash: 70, loseAfter: 4 },
  finch: { name: 'Mrs. Finch', role: 'Librarian', walkSpeed: 0.9, investigateSpeed: 1.25, chaseSpeed: 2.4, turn: 2.6, range: 8, half: 45 * DEG, hearing: 2.2, chaseTime: 6, leash: 10 },
  hargreaves: { name: 'Mr. Hargreaves', role: 'Mathematics teacher', walkSpeed: 1.05, investigateSpeed: 1.4, chaseSpeed: 2.9, turn: 2.8, range: 11, half: 50 * DEG, hearing: 1.0, chaseTime: 8, leash: 16 },
  prefect: { name: 'Prefect', role: 'Prefect', walkSpeed: 1.25, investigateSpeed: 1.7, chaseSpeed: 3.6, turn: 3.6, range: 9, half: 50 * DEG, hearing: 1.0, keen: 0.85, chaseTime: 9, leash: 20, loseAfter: 3.5, maxSearch: 9, searchPoints: 1 },
};

const PLAYER = {
  walk: 1.35, run: 4.0, crouch: 0.8,          // top speeds; the engine should use speed() for its own cap
  standHeight: 1.45, crouchHeight: 0.6,        // the height a guard must have a clear line to (about the shoulders)
  runNoise: 9, walkNoise: 3.2, crouchNoise: 0, // how far footsteps carry, metres
  runAbove: 2.1, moveAbove: 0.25,              // speeds that count as running / moving at all
};
const OPTIONS = {
  lightMin: 0.5,     // share of a guard's sight range left in complete darkness
  muffle: 0.6,       // share of a noise's radius left through a wall or a closed door
  shoutRadius: 14,   // a guard who spots the player calls out; others inside this radius come to look
  seed: 13,
};
const CALLBACKS = ['onSeen', 'onLost', 'onHeard', 'onCaught', 'onNotice', 'onBark', 'onState', 'onWaypoint', 'onRouteEnd'];

// ---------------------------------------------------------------- guard

// def: {who:'caldwell', id, x, y, h, route:[{x,y,wait,face,faceTo:[x,y],look,speed,tag}], loop:'loop'|'pingpong'|'once', ...overrides of BASE}
// A guard with no route stands at x,y facing h (and looks from side to side by def.look radians).
function Guard(sim, def, index) {
  const pre = PRESETS[def.who] || {};
  Object.assign(this, BASE, pre, def);
  this.sim = sim;
  this.who = def.who || 'guard';
  this.id = def.id || this.who + (index || '');
  this.name = def.name || pre.name || this.id;
  this.barks = def.barks || BARKS[def.voice || this.who] || BARKS.prefect;
  this.route = (def.route && def.route.length ? def.route : [{ x: def.x, y: def.y, face: def.h || 0, look: def.look || 0, wait: Infinity }]).map(w => Object.assign({}, w));
  this.loop = def.loop || 'loop';
  this.x = def.x ?? this.route[0].x; this.y = def.y ?? this.route[0].y; this.h = def.h ?? 0; this.z = 0;
  this.v = 0; this.clip = 'idle';
  this.state = 'patrol'; this.stateT = 0;
  this.s = 0;                       // suspicion 0..1
  this.sees = false; this.dist = Infinity; this.unseenT = 9; this.lastSawT = -9; this.peak = 0;
  this.hearAcc = 0; this.heardT = -9;
  this.wp = def.start ?? 0; this.wpDir = 1; this.waiting = false; this.waitT = 0; this.routeDone = false;
  this.path = null; this.pi = 0; this.stopAtEnd = true;
  this.lookBase = this.h; this.lookT = 0; this.lookAmp = 0;
  this.phase = ''; this.phaseT = 0;
  this.target = { x: this.x, y: this.y }; this.lastSeen = { x: this.x, y: this.y }; this.lastKnown = { x: this.x, y: this.y }; this.lastVel = { x: 0, y: 0 };
  this.lostT = 0; this.chaseT = 0; this.repathT = 0; this.searchT = 0; this.pts = [];
  this.blown = null;                // id of a hiding place this guard watched the player get into
  this.bark = null; this.barkT = 0; this.barkN = {}; this.lastBarkT = -9;
  this.stuckT = 0; this.stuckX = this.x; this.stuckY = this.y;
  this.char = null;
  if (!sim.world.free(this.x, this.y)) { const p = sim.world.snap(this.x, this.y); this.x = p[0]; this.y = p[1]; }
  if (this.route.length > 1 || hypot(this.route[0].x - this.x, this.route[0].y - this.y) > 0.1) this.goTo(this.route[this.wp]);
  else this.arrive();
}
const GP = Guard.prototype;

GP.setState = function (st) { const from = this.state; if (from === st) return; this.state = st; this.stateT = 0; this.sim.emit('onState', this, from, st); };
GP.say = function (kind, force) {
  const t = this.sim.time;
  if (!force && t - this.lastBarkT < 2.5) return;
  const list = this.barks[kind]; if (!list || !list.length) return;
  const n = this.barkN[kind] = (this.barkN[kind] ?? floor(this.sim.rand() * list.length) - 1) + 1;
  this.bark = { text: list[n % list.length], kind }; this.barkT = 3.2; this.lastBarkT = t;
  this.sim.emit('onBark', this, this.bark.text, kind);
};
GP.setPath = function (x, y) { this.path = this.sim.world.path(this.x, this.y, x, y); this.pi = 0; this.stuckT = 0; };
GP.goTo = function (wp) { this.waiting = false; this.stopAtEnd = (wp.wait || 0) > 0 || this.route.length < 2; this.setPath(wp.x, wp.y); };
GP.stop = function (dt) { this.v = max(0, this.v - this.decel * dt); };
GP.face = function (dt, want, rate) { const e = angd(want, this.h), m = (rate || this.turn) * dt; this.h = wrap(this.h + clamp(e, -m, m)); return abs(e); };
// Stand and look from side to side about lookBase.
GP.sweep = function (dt, amp, period) {
  if (!amp) { this.face(dt, this.lookBase, this.turn); return; }
  if (this.lookT === 0 && this.face(dt, this.lookBase, this.turn) > 0.12) return;       // first square up, then start looking about
  this.lookT += dt;
  this.face(dt, this.lookBase + amp * sin(this.lookT * TAU / period), max(1.2, amp * TAU / period * 1.15));
};
// Walk the current path. True once the end is reached.
GP.follow = function (dt, speed, turnRate) {
  const P = this.path;
  if (!P || this.pi >= P.length) { if (this.stopAtEnd) this.stop(dt); return true; }
  let t = P[this.pi], dx = t[0] - this.x, dy = t[1] - this.y, d = hypot(dx, dy), last = this.pi === P.length - 1;
  // a corner counts as reached a little early, as long as the way on from here is clear, so he rounds it instead of pivoting on it
  while (d < 0.03 || (last ? d < 0.06 : d < 0.2 && this.sim.world.walkSeg(this.x, this.y, P[this.pi + 1][0], P[this.pi + 1][1]))) {
    if (++this.pi >= P.length) { if (this.stopAtEnd) this.stop(dt); return true; }
    t = P[this.pi]; dx = t[0] - this.x; dy = t[1] - this.y; d = hypot(dx, dy); last = this.pi === P.length - 1;
  }
  const a = this.face(dt, atan2(dx, dy), turnRate || this.turn);
  let tv = speed * (a < 0.5 ? 1 : a > 1.7 ? 0 : (1.7 - a) / 1.2);          // turn first, then go
  if (last && this.stopAtEnd) tv = min(tv, sqrt(2 * this.decel * 0.5 * d) + 0.12);
  this.v += clamp(tv - this.v, -this.decel * dt, this.accel * dt);
  const step = min(this.v * dt, d);
  this.x += dx / d * step; this.y += dy / d * step;
  // safety net: if he is supposed to be moving and has not, plan again
  this.stuckT += dt;
  if (this.stuckT > 1.5) { if (hypot(this.x - this.stuckX, this.y - this.stuckY) < 0.08) { const e = P[P.length - 1]; this.setPath(e[0], e[1]); } this.stuckT = 0; this.stuckX = this.x; this.stuckY = this.y; }
  return false;
};

// ---- senses
GP.sense = function (dt, p) {
  const sim = this.sim, w = sim.world;
  const dx = p.x - this.x, dy = p.y - this.y, d = hypot(dx, dy);
  this.dist = d;
  const alert = this.state === 'chase' ? 2 : (this.state === 'patrol' || this.state === 'return') ? 0 : 1;
  const half = this.half + (alert === 2 ? 25 * DEG : alert === 1 ? 8 * DEG : 0);
  const ang = d > 1e-4 ? abs(angd(atan2(dx, dy), this.h)) : 0;
  let light = p.light;
  if (this.torch && d < this.torch.range && ang < this.torch.half) light = 1;
  const range = this.range * (sim.opt.lightMin + (1 - sim.opt.lightMin) * light) * (p.crouch ? this.crouchRange : 1) * (alert === 2 ? 1.2 : 1);
  this.viewRange = range; this.viewHalf = half;
  let seen = false;
  if (d < max(range, this.closeRange * 2) + 0.01 && w.los(this.x, this.y, this.eye, p.x, p.y, p.height)) {
    if (p.hidden && this.blown !== p.hideId) seen = d < p.hideReveal && ang <= half;
    else if (p.safe && alert < 2) seen = false;
    else if (d <= range && ang <= half) seen = true;
    else if (!p.crouch && d <= this.closeRange) seen = true;                 // someone standing right behind you
    else if (alert === 2 && d <= this.closeRange * 2) seen = true;
    else if (d <= this.touchRange) seen = true;                                     // he has walked into her
  }
  this.sees = seen;
  if (seen) {
    this.lastSeen.x = p.x; this.lastSeen.y = p.y; this.lastSawT = sim.time; this.unseenT = 0;
    if (p.hidden) this.blown = p.hideId;
    const k = clamp(1 - d / max(range, 0.01), 0, 1), edge = min(1, ang / half);
    const rate = (1 / this.tFar + (1 / this.tNear - 1 / this.tFar) * k * k) * (1 - 0.4 * edge * edge) * p.conspicuous * (alert ? 1.5 : 1) * this.keen;
    this.s = min(1, this.s + rate * dt);
  } else {
    this.unseenT += dt;
    if (this.unseenT > this.drainDelay && this.state !== 'chase') this.s = max(0, this.s - this.drain * (this.state === 'search' ? 0.4 : 1) * dt);
  }
  // footsteps
  const nr = p.noise * this.hearing;
  let hearing = false;
  if (nr > 0) {
    const r = nr * (w.wallBetween(this.x, this.y, p.x, p.y) ? sim.opt.muffle : 1);
    if (d < r) { hearing = true; this.hearAcc += dt * (0.5 + 2.5 * (1 - d / r)) * (p.running ? 3 : 1); if (this.hearAcc >= 1) { this.hearAcc = 0; this.hear(p.x, p.y, 'steps'); } }
  }
  if (!hearing) this.hearAcc = max(0, this.hearAcc - dt * 0.6);
};
GP.hear = function (x, y, kind) {
  const sim = this.sim;
  if (this.state === 'caught') return;
  if (this.state === 'chase') { if (!this.sees) { this.lastKnown.x = x; this.lastKnown.y = y; this.lostT = min(this.lostT, this.intuition); this.repathT = 0; } return; }
  if (this.sees) return;                                    // already looking straight at him
  if (sim.time - this.heardT < 1.5 && hypot(x - this.target.x, y - this.target.y) < 2) return;
  this.heardT = sim.time;
  sim.emit('onHeard', this, { x, y, kind });
  this.say(kind === 'shout' ? 'backup' : 'heard');
  this.investigate(x, y, kind);
};

// ---- decisions
GP.arrive = function () {
  const wp = this.route[this.wp];
  this.waiting = true; this.waitT = wp.wait || 0; this.lookT = 0; this.lookAmp = wp.look || 0;
  this.lookBase = wp.face != null ? wp.face : wp.faceTo ? heading(this.x, this.y, wp.faceTo[0], wp.faceTo[1]) : this.h;
  this.sim.emit('onWaypoint', this, wp, this.wp);
  if (this.loop === 'once' && this.wp === this.route.length - 1 && !this.routeDone) { this.routeDone = true; this.sim.emit('onRouteEnd', this); }
};
GP.nextWp = function () {
  const n = this.route.length;
  if (this.loop === 'pingpong') { if (this.wp + this.wpDir < 0 || this.wp + this.wpDir >= n) this.wpDir = -this.wpDir; this.wp += this.wpDir; }
  else if (this.loop === 'once') { if (this.wp >= n - 1) return; this.wp++; }
  else this.wp = (this.wp + 1) % n;
  this.goTo(this.route[this.wp]);
};
GP.patrol = function (dt) {
  const wp = this.route[this.wp];
  if (this.waiting) {
    this.stop(dt);
    if (wp.face != null || wp.faceTo || this.lookAmp) this.sweep(dt, this.lookAmp, wp.lookPeriod || 3.4);
    this.waitT -= dt;
    if (this.waitT <= 0 && this.route.length > 1 && !(this.loop === 'once' && this.wp === this.route.length - 1)) this.nextWp();
  } else if (this.follow(dt, wp.speed || this.walkSpeed)) {
    this.arrive();
    if (this.waitT <= 0 && this.route.length > 1 && !(this.loop === 'once' && this.wp === this.route.length - 1)) this.nextWp();
  }
};
GP.notice = function () { this.setState('suspicious'); this.peak = this.s; this.say('notice'); this.sim.emit('onNotice', this); };
GP.investigate = function (x, y, why) {
  const c = this.sim.world.snap(x, y);
  this.target.x = c[0]; this.target.y = c[1]; this.why = why;
  if (this.state === 'investigate') { if (this.phase !== 'react') { this.phase = 'go'; this.stopAtEnd = true; this.setPath(c[0], c[1]); } return; }
  this.setState('investigate'); this.phase = 'react'; this.phaseT = 0;
};
GP.goReturn = function () { this.setState('return'); this.stopAtEnd = true; const wp = this.route[this.wp]; this.setPath(wp.x, wp.y); };
GP.startChase = function (p) {
  this.setState('chase'); this.chaseT = 0; this.lostT = 0; this.repathT = 0; this.s = 1;
  this.chaseFrom = { x: this.x, y: this.y };
  this.lastKnown.x = p.x; this.lastKnown.y = p.y; this.lastVel.x = p.vx; this.lastVel.y = p.vy;
  this.say('seen', true);
  this.sim.emit('onSeen', this);
  this.sim.noise(this.x, this.y, this.sim.opt.shoutRadius, { source: this, at: { x: p.x, y: p.y }, kind: 'shout' });
};
GP.startSearch = function () {
  this.setState('search'); this.s = 0.7; this.searchT = 0; this.phase = 'look'; this.phaseT = 0; this.lookT = 0;
  const sp = hypot(this.lastVel.x, this.lastVel.y), dir = sp > 0.3 ? atan2(this.lastVel.x, this.lastVel.y) : this.h;
  this.lookBase = dir;
  // a couple of places to try, further along the way he was last heading
  const w = this.sim.world, base = this.lastKnown; this.pts = [];
  for (let i = 0; i < 12 && this.pts.length < this.searchPoints; i++) {
    const a = dir + (this.sim.rand() - 0.5) * 2.4, r = 3 + this.sim.rand() * 4.5;
    const c = w.snap(base.x + sin(a) * r, base.y + cos(a) * r);
    if (hypot(c[0] - this.x, c[1] - this.y) < 2) continue;
    if (this.pts.some(q => hypot(q[0] - c[0], q[1] - c[1]) < 2.5)) continue;
    if (w.pathLength(this.x, this.y, c[0], c[1]) > 14) continue;
    this.pts.push(c);
  }
  this.say('search', true);
};
GP.giveUp = function () { this.say('lost', true); this.sim.emit('onLost', this); this.s = min(this.s, 0.25); this.blown = null; this.goReturn(); };

GP.think = function (dt, p) {
  this.stateT += dt;
  if (this.state !== 'chase' && this.state !== 'caught' && this.s >= 1) this.startChase(p);
  switch (this.state) {
    case 'patrol':
      if (this.s >= this.noticeAt) this.notice(); else this.patrol(dt);
      break;
    case 'return':
      if (this.s >= this.noticeAt) this.notice();
      else if (this.follow(dt, this.walkSpeed)) { this.setState('patrol'); this.arrive(); }
      break;
    case 'suspicious':
      this.stop(dt); this.face(dt, heading(this.x, this.y, this.lastSeen.x, this.lastSeen.y), this.turn * 1.2);
      this.peak = max(this.peak, this.s);
      if (!this.sees && this.unseenT > this.suspectHold) {
        if (this.peak >= this.investigateAt) this.investigate(this.lastSeen.x, this.lastSeen.y, 'sight');
        else if (this.s <= this.noticeAt * 0.5) { this.say('dismiss'); this.goReturn(); }
      }
      break;
    case 'investigate':
      this.phaseT += dt;
      if (this.sees && this.phase !== 'react' && hypot(this.lastSeen.x - this.target.x, this.lastSeen.y - this.target.y) > 0.8) {     // walk straight at what he is looking at
        this.target.x = this.lastSeen.x; this.target.y = this.lastSeen.y; this.phase = 'go'; this.setPath(this.target.x, this.target.y);
      }
      if (this.phase === 'react') {
        this.stop(dt); this.face(dt, heading(this.x, this.y, this.target.x, this.target.y), this.turn * 1.2);
        if (this.phaseT > this.react) { this.phase = 'go'; this.stopAtEnd = true; this.setPath(this.target.x, this.target.y); }
      } else if (this.phase === 'go') {
        if (this.follow(dt, this.investigateSpeed)) { this.phase = 'look'; this.phaseT = 0; this.lookT = 0; this.lookBase = this.h; }
      } else {
        this.stop(dt); this.sweep(dt, 75 * DEG, 3.2);
        if (this.phaseT > this.lookTime && !this.sees) { this.say('dismiss'); this.goReturn(); }
      }
      break;
    case 'chase': {
      this.chaseT += dt; this.s = 1;
      if (this.sees) { this.lostT = 0; this.lastKnown.x = p.x; this.lastKnown.y = p.y; this.lastVel.x = p.vx; this.lastVel.y = p.vy; }
      else { this.lostT += dt; if (this.lostT < this.intuition) { this.lastKnown.x = p.x; this.lastKnown.y = p.y; this.lastVel.x = p.vx; this.lastVel.y = p.vy; } }
      const speed = this.burst && this.chaseT < this.burst.time ? this.burst.speed : this.chaseSpeed;
      this.repathT -= dt;
      if (this.repathT <= 0) { this.setPath(this.lastKnown.x, this.lastKnown.y); this.repathT = 0.25; }
      this.stopAtEnd = false;
      const there = this.follow(dt, speed, this.turn * 2.2);
      if (!this.sees && this.lostT >= this.intuition && (there || this.lostT > this.loseAfter)) this.startSearch();
      else if (this.chaseT > this.chaseTime || hypot(this.x - this.chaseFrom.x, this.y - this.chaseFrom.y) > this.leash) this.giveUp();
      break;
    }
    case 'search':
      this.searchT += dt; this.phaseT += dt;
      if (this.phase === 'look') {
        this.stop(dt); this.sweep(dt, 80 * DEG, 2.6);
        if (this.phaseT > this.searchLook) {
          if (this.pts.length && this.searchT < this.maxSearch) { const c = this.pts.shift(); this.phase = 'go'; this.stopAtEnd = true; this.setPath(c[0], c[1]); }
          else this.giveUp();
        }
      } else if (this.follow(dt, this.investigateSpeed)) { this.phase = 'look'; this.phaseT = 0; this.lookT = 0; this.lookBase = this.h; }
      break;
    case 'caught':
      this.stop(dt); this.face(dt, heading(this.x, this.y, p.x, p.y), this.turn * 2);
      break;
  }
  this.clip = this.v < 0.12 ? 'idle' : this.v < 2.2 ? 'walk' : 'run';
  if (this.barkT > 0 && (this.barkT -= dt) <= 0) this.bark = null;
  if (this.char) { const c = this.char; c.x = this.x; c.y = this.y; c.h = this.h; c.v = this.v; c.vx = sin(this.h) * this.v; c.vy = cos(this.h) * this.v; }
};

const SAVE = ['x', 'y', 'h', 'v', 'state', 'stateT', 's', 'sees', 'unseenT', 'lastSawT', 'peak', 'hearAcc', 'heardT', 'wp', 'wpDir', 'waiting', 'waitT', 'routeDone', 'pi', 'stopAtEnd',
  'lookBase', 'lookT', 'lookAmp', 'phase', 'phaseT', 'lostT', 'chaseT', 'repathT', 'searchT', 'blown', 'stuckT', 'stuckX', 'stuckY', 'lastBarkT'];
const SAVEOBJ = ['path', 'target', 'lastSeen', 'lastKnown', 'lastVel', 'pts', 'chaseFrom', 'barkN'];
GP.save = function () { const o = {}; for (const k of SAVE) o[k] = this[k]; for (const k of SAVEOBJ) o[k] = this[k] == null ? this[k] : JSON.parse(JSON.stringify(this[k])); return o; };
GP.load = function (o) { for (const k of SAVE) this[k] = o[k]; for (const k of SAVEOBJ) this[k] = o[k] == null ? o[k] : JSON.parse(JSON.stringify(o[k])); this.bark = null; this.barkT = 0; this.clip = 'idle'; };

// ---------------------------------------------------------------- the simulation

function Sim(cfg) {
  cfg = cfg || {};
  this.world = new World(cfg);
  this.opt = Object.assign({}, OPTIONS, cfg.options);
  this.pcfg = Object.assign({}, PLAYER, cfg.player);
  this.on = {};
  for (const k of CALLBACKS) if (typeof cfg[k] === 'function') this.on[k] = cfg[k];
  this.rand = rng(this.opt.seed);
  this.time = 0; this.crouch = false; this.caught = null; this.rings = []; this.stepT = 0;
  this.player = { x: 0, y: 0, h: 0, v: 0, vx: 0, vy: 0, crouch: false, moving: false, running: false, noise: 0, height: this.pcfg.standHeight, light: 1, hidden: false, hideId: null, hideReveal: 0, safe: false, conspicuous: 1, fresh: true };
  this.guards = (cfg.guards || []).map((d, i) => new Guard(this, d, i));
  this.out = { time: 0, caught: null, guards: this.guards, detect: { value: 0, dir: 0, dist: Infinity, guard: null, level: 'clear' }, player: { crouch: false, hidden: false, hide: null, noise: 0, light: 1, speed: this.pcfg.walk } };
  this.initial = this.snapshot(); this.saved = this.initial;
}
const SP = Sim.prototype;
SP.emit = function (name, a, b, c) { const f = this.on[name]; if (f) f(a, b, c); };
SP.guard = function (id) { return this.guards.find(g => g.id === id) || null; };
// Have the module write a guard's x, y, h, v straight into one of the engine's character objects every update.
SP.bind = function (id, char) { const g = this.guard(id); if (g) g.char = char; return g; };

// ---- the player's side
SP.setCrouch = function (on) { this.crouch = !!on; return this.crouch; };
SP.toggleCrouch = function () { return (this.crouch = !this.crouch); };
// Top speed the player should have right now.
SP.speed = function (run) { return this.crouch ? this.pcfg.crouch : run ? this.pcfg.run : this.pcfg.walk; };
// True when no guard is alarmed: a good moment for the engine to save a checkpoint.
SP.calm = function () { return !this.caught && this.guards.every(g => (g.state === 'patrol' || g.state === 'return') && g.s < g.noticeAt); };

// Any other noise the game makes: a door, a dropped book, a thrown coin. Guards in earshot walk over to look.
SP.noise = function (x, y, radius, o) {
  o = o || {};
  this.rings.push({ x, y, r: radius, t: this.time, kind: o.kind || 'noise' });
  const at = o.at || { x, y };
  for (const g of this.guards) {
    if (g === o.source) continue;
    const r = radius * g.hearing * (this.world.wallBetween(g.x, g.y, x, y) ? this.opt.muffle : 1);
    if (hypot(g.x - x, g.y - y) <= r) g.hear(at.x, at.y, o.kind || 'noise');
  }
};
SP.setDoor = function (id, open) { const d = this.world.door(id); if (d) d.open = !!open; return d; };

SP.snapshot = function () { return { time: this.time, crouch: this.crouch, guards: this.guards.map(g => g.save()) }; };
// Remember this moment as the place to restart from. Refuses (returns false) while any guard is alarmed, unless forced.
SP.checkpoint = function (force) { if (!force && !this.calm()) return false; this.saved = this.snapshot(); return true; };
SP.restore = function (snap) {
  snap = snap || this.saved;
  this.time = snap.time; this.crouch = snap.crouch; this.caught = null; this.rings.length = 0; this.player.fresh = true; this.player.hideId = null; this.player.hidden = false;
  this.guards.forEach((g, i) => g.load(snap.guards[i]));
  this.out.caught = null;
};
SP.reset = function () { this.rand = rng(this.opt.seed); this.restore(this.initial); this.saved = this.initial; };

// Advance the guards by dt seconds. player is the engine's character object {x,y,h,v}; an optional player.crouch overrides setCrouch.
SP.update = function (dt, pl) {
  dt = clamp(dt || 0, 0, 0.1);
  this.time += dt;
  const p = this.player, P = this.pcfg, w = this.world;
  const mx = pl.x - p.x, my = pl.y - p.y, jump = p.fresh || hypot(mx, my) > 2;            // a jump that big is a teleport, not a step
  p.vx = jump || dt <= 0 ? 0 : mx / dt; p.vy = jump || dt <= 0 ? 0 : my / dt;
  p.x = pl.x; p.y = pl.y; p.h = pl.h || 0; p.v = pl.v != null ? pl.v : hypot(p.vx, p.vy); p.fresh = false;
  if (pl.crouch !== undefined) this.crouch = !!pl.crouch;
  p.crouch = this.crouch;
  p.moving = p.v > P.moveAbove; p.running = p.v > P.runAbove;
  p.noise = p.running ? P.runNoise : !p.moving ? 0 : p.crouch ? P.crouchNoise : P.walkNoise;
  p.height = p.crouch ? P.crouchHeight : P.standHeight;
  p.conspicuous = p.running ? 1.3 : p.crouch ? (p.moving ? 0.8 : 0.6) : p.moving ? 1 : 0.85;
  p.light = w.lightAt(p.x, p.y);
  p.safe = w.inSafe(p.x, p.y);
  const hide = p.crouch && !p.running ? w.hideAt(p.x, p.y) : null, hid = hide ? hide.id : null;
  if (hid !== p.hideId) {
    // a guard who was watching when he ducked in knows exactly where he is
    for (const g of this.guards) g.blown = hid && (g.sees || this.time - g.lastSawT < 0.6) ? hid : null;
    p.hideId = hid;
  }
  p.hidden = !!hide; p.hideReveal = hide ? hide.reveal : 0;

  if (!this.caught) {
    for (const g of this.guards) { g.sense(dt, p); g.think(dt, p); }
    for (const g of this.guards) {
      if (g.state === 'chase' && g.dist < g.catchDist && !w.wallBetween(g.x, g.y, p.x, p.y)) {
        this.caught = g;
        for (const o of this.guards) if (o === g || (o.state !== 'patrol' && o.state !== 'return')) o.setState('caught');   // everyone who was after him stops and stares
        g.say('caught', true);
        this.emit('onCaught', g);
        break;
      }
    }
    if (p.noise > 0 && (this.stepT -= dt) <= 0) { this.rings.push({ x: p.x, y: p.y, r: p.noise, t: this.time, kind: 'steps' }); this.stepT = p.running ? 0.3 : 0.5; }
  } else for (const g of this.guards) g.think(dt, p);
  while (this.rings.length && this.time - this.rings[0].t > 1.2) this.rings.shift();

  // what the HUD needs: how close to being caught, and which way the danger is
  const o = this.out, det = o.detect;
  let top = null, val = 0;
  for (const g of this.guards) {
    const v = g.state === 'chase' || g.state === 'caught' ? 1 : g.state === 'search' ? max(g.s, 0.5) : g.s;
    if (v > val || (v === val && top && g.dist < top.dist)) { val = v; top = g; }
  }
  det.value = val; det.guard = top ? top.id : null; det.dist = top ? top.dist : Infinity;
  det.dir = top ? heading(p.x, p.y, top.x, top.y) : 0;
  det.level = !top || val <= 0 ? (p.hidden ? 'hidden' : 'clear') : top.state === 'chase' || top.state === 'caught' ? 'hunted' : top.state === 'search' ? 'searching' : val >= top.noticeAt ? 'suspicious' : 'noticed';
  o.time = this.time; o.caught = this.caught;
  o.player.crouch = p.crouch; o.player.hidden = p.hidden; o.player.hide = p.hideId; o.player.noise = p.noise; o.player.light = p.light; o.player.speed = this.speed(false);
  return o;
};

// The part of a guard's vision cone that is not blocked, as a fan of points round him (for a minimap or the debug view).
SP.cone = function (g, n, targetHeight) {
  n = n || 28;
  const w = this.world, R = g.viewRange || g.range, H = g.viewHalf || g.half, z = targetHeight ?? this.player.height, pts = [[g.x, g.y]];
  for (let i = 0; i <= n; i++) {
    const a = g.h - H + 2 * H * i / n, sx = sin(a), cy = cos(a);
    let lo = 0, hi = R;
    if (!w.los(g.x, g.y, g.eye, g.x + sx * R, g.y + cy * R, z)) {
      let d = 0.3; while (d < R && w.los(g.x, g.y, g.eye, g.x + sx * d, g.y + cy * d, z)) d += 0.3;
      lo = max(0, d - 0.3); hi = min(R, d);
      for (let k = 0; k < 5; k++) { const m = (lo + hi) / 2; if (w.los(g.x, g.y, g.eye, g.x + sx * m, g.y + cy * m, z)) lo = m; else hi = m; }
      hi = lo;
    }
    pts.push([g.x + sx * hi, g.y + cy * hi]);
  }
  return pts;
};

// ---------------------------------------------------------------- a scripted player, for tests and for tuning in the debug view

// steps: {to:[x,y], mode:'walk'|'run'|'crouch'}  go there in a straight line
//        {wait:seconds, crouch:true|false}       stand still
//        {until:(sim,player)=>bool, max:seconds, crouch}  stand still until something is true
function Runner(sim, start, steps) {
  this.sim = sim; this.steps = steps; this.i = 0; this.t = 0; this.done = false;
  this.p = { x: start.x, y: start.y, h: start.h || 0, v: 0, vx: 0, vy: 0, crouch: false };
}
Runner.prototype.update = function (dt) {
  const p = this.p, s = this.steps[this.i], P = this.sim.pcfg;
  let tx = 0, ty = 0, top = 0;
  if (!s) this.done = true;
  else if (s.to) {
    const dx = s.to[0] - p.x, dy = s.to[1] - p.y, d = hypot(dx, dy);
    p.crouch = s.mode === 'crouch'; top = s.mode === 'crouch' ? P.crouch : s.mode === 'run' ? P.run : P.walk;
    if (d < 0.12) { this.i++; this.t = 0; top = 0; } else { tx = dx / d; ty = dy / d; top = min(top, d * 6 + 0.3); }
  } else {
    if (s.crouch !== undefined) p.crouch = s.crouch;
    this.t += dt;
    if (s.until ? (s.until(this.sim, p) || this.t > (s.max || 60)) : this.t >= (s.wait || 0)) { this.i++; this.t = 0; }
  }
  const k = 1 - Math.exp(-7 * dt);
  p.vx += (tx * top - p.vx) * k; p.vy += (ty * top - p.vy) * k;
  p.x += p.vx * dt; p.y += p.vy * dt; p.v = hypot(p.vx, p.vy);
  if (p.v > 0.2) p.h = atan2(p.vx, p.vy);
  return p;
};

// ---------------------------------------------------------------- public face

const Stealth = {
  version: 1,
  World, Sim, Guard, Runner, PRESETS, BARKS, BASE, PLAYER, OPTIONS,
  util: { angd, heading, inRect, clip, segInUnion, clamp },
  sim: null,
  create(cfg) { return new Sim(cfg); },
  // The engine's usual way in: one live simulation.
  init(cfg) { this.sim = new Sim(cfg); return this.sim; },
  update(dt, player) { return this.sim.update(dt, player); },
  get crouch() { return !!(this.sim && this.sim.crouch); },
  setCrouch(on) { return this.sim.setCrouch(on); },
  toggleCrouch() { return this.sim.toggleCrouch(); },
  speed(run) { return this.sim.speed(run); },
  noise(x, y, r, o) { return this.sim.noise(x, y, r, o); },
  bind(id, char) { return this.sim.bind(id, char); },
  checkpoint(force) { return this.sim.checkpoint(force); },
  restore() { return this.sim.restore(); },
  reset() { return this.sim.reset(); },
  calm() { return this.sim.calm(); },
  setDoor(id, open) { return this.sim.setDoor(id, open); },
  cone(g, n, z) { return this.sim.cone(g, n, z); },
};
root.Stealth = Stealth;
if (typeof module !== 'undefined' && module.exports) module.exports = Stealth;
})(typeof window !== 'undefined' ? window : globalThis);
