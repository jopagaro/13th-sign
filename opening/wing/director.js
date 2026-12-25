// The school walk starts with the same English class. Its door joins the
// teaching corridor at the correct floor height.
async function installSchoolwalk(hero, pack, zip) {
  const { light, pics } = pack.wing;
  const rgb = await unzip(zip.wingLight);
  const cells = light.n.reduce((count, size) => count * size, 1);
  if (rgb.length !== cells * 6) throw Error('Teaching wing light volume does not match its dimensions');
  function rgba(offset) {
    const output = new Uint8Array(cells * 4);
    for (let i = 0; i < cells; i++) {
      output.set(rgb.subarray(offset + i * 3, offset + i * 3 + 3), i * 4);
      output[i * 4 + 3] = 255;
    }
    return output;
  }
  makeScene('wing', {...hero(), ...(window.People?.cast||{}), atlas: pack.atlas, props: pack.hall.props,
    pics, light: {...light, a:rgba(0), b:rgba(cells * 3)}}, {Props13:window.Props13});
}

function connectClassroom(classroom, leaf) {
  const wing = scenes.wing.scene;
  const classroomSide = {env:scenes.classroom, x:classroom.DOORX, y:-.2, h:PI};
  const wingSide = {env:scenes.wing, x:wing.DOOR12, y:wing.CY1, z:wing.Z3, h:PI};
  D.en = door(doorway('en', classroomSide, wingSide, {top:2.15}),
    leaf(scenes.classroom, classroom.LEAF, [classroom.DOORX + classroom.DOORW, 0], -PI/2),
    leaf(scenes.wing, wing.LEAF, [wing.DOOR12 + .455, wing.CY1 + .2], -PI/2));
}

// The tower and North Hall sit on opposite sides of the actual courtyard.
function connectSchoolCampus(leaf) {
  const wing = scenes.wing.scene;
  const yard = scenes.yard;
  const exterior = yard.scene;
  yard.schoolDay = true;
  exterior.setHour(15.5);
  exterior.$('place').innerHTML = '<b>Redwood Academy</b>Main quad · Friday 3:30 PM';
  exterior.seeThrough.tower = exterior.seeThrough.porch = true;
  const north = leaf(scenes.wing, wing.LEAFN, [20.73, 1.2], -PI/2);
  const south = leaf(scenes.wing, wing.LEAFS, [20.73, -1.2], PI/2);
  const proxy = {
    set a(angle) {
      north.a = south.a = angle;
      exterior.swing.tower = angle;
      scenes.wing.doorK = angle;
    }
  };
  D.west = door(doorway('school-west',
    {env:scenes.wing,x:20.72,y:0,z:wing.Z0,h:-PI/2},
    {env:yard,x:20.40,y:0,z:.3,h:-PI/2},
    {half:1.18,top:4.2}),proxy,proxy,{time:.9});
  D.west.d.reach=1.7;
  D.west.d.lean=.34;                                    // the tower wall is thick: while the camera stands in it the picture is still the stair hall's
  connectGreatHall(leaf);
  connectClockRoom(leaf);          // ---- clock room (fix-school-2) ----
  connectRoom10(leaf);          // ---- lab-room (25 Dec) ----
}

// ---- great hall (fix-school-2) ----
// The Great Hall's doors in the stair hall's north wall (wing/greathall.js): two oak leaves that swing into the hall as he comes to them on the
// ground floor, and shut when he has gone (not while the camera still stands on the other side). The library's do the same (afternoon.js).
let greatHall = null;
function connectGreatHall(leaf) {
  const G = scenes.wing.scene.GH;
  if (!G) return;
  const a = leaf(scenes.wing, G.leafA, G.hingeA, G.openA), b = leaf(scenes.wing, G.leafB, G.hingeB, G.openB);
  greatHall = {env:scenes.wing, G, a:0, to:0, walk:false, set(v) { const k = v * v * (3 - 2 * v); a.a = b.a = k; }};
  G.ghDoor(false);
  if (!connectGreatHall.hooked) { connectGreatHall.hooked = true; HOOKS.step.push(greatHallStep); }
}
function greatHallStep(dt, env, p) {
  const d = greatHall;
  if (!d || env !== d.env || scenes.wing !== d.env) return;
  const G = d.G, r = Math.hypot(p.x - G.door.x, p.y - G.door.y), low = Math.abs(p.z - G.Z0) < .6;
  const cam = env.scene.free ? null : env.scene.camera().eye, side = v => v[1] < G.door.y ? -1 : 1;
  let to = d.to;
  if (low && r < 2.3) to = 1;
  else if (r > 3.0 && (!cam || side(cam) === side([p.x, p.y]) || r > 4.5)) to = 0;
  if (to !== d.to) { d.to = to; doorSound(to ? 'open' : 'close', {heavy:true, gain:to ? .4 : .32}); }
  if (d.a !== d.to) { d.a = Math.max(0, Math.min(1, d.a + Math.sign(d.to - d.a) * dt / .8)); d.set(d.a); }
  const w = d.a > .55;
  if (w !== d.walk) { d.walk = w; if (w || active !== env) G.ghDoor(w); else glide(() => G.ghDoor(false)); }
}

// ---- clock room (fix-school-2) ----
// The clock stair's gate on the third-floor landing (wing/clockroom.js): a narrow iron leaf that swings in over the stair's foot as he comes to it on the landing
// or on the stair, and shuts behind him when he has gone on along the landing, or is up in the clock room.
let clockGate = null;
function connectClockRoom(leaf) {
  const C = scenes.wing.scene.CK;
  if (!C) return;
  const l = leaf(scenes.wing, C.leaf, C.hinge, C.openA);
  clockGate = {env:scenes.wing, C, a:0, to:0, walk:false, set(v) { l.a = v * v * (3 - 2 * v); }};
  C.ckGate(false);
  if (!connectClockRoom.hooked) { connectClockRoom.hooked = true; HOOKS.step.push(clockGateStep); }
}
function clockGateStep(dt, env, p) {
  const d = clockGate;
  if (!d || env !== d.env || scenes.wing !== d.env) return;
  const C = d.C, r = Math.hypot(p.x - C.gate.x, p.y - C.gate.y), stair = C.onStair(p.x, p.y, p.z);
  let to = d.to;
  if (p.z > C.Z3 - .4 && p.z < C.Z3 + 1.6 && (r < 2.0 || stair)) to = 1;
  else if (!stair && (r > 2.6 || p.z > C.Z3 + 2.2) && !C.inRoom(p.x, p.y, p.z) || p.z > C.CKZ - .2) to = 0;
  if (to !== d.to) { d.to = to; doorSound(to ? 'open' : 'close', {gain:.22}); }
  if (d.a !== d.to) { d.a = Math.max(0, Math.min(1, d.a + Math.sign(d.to - d.a) * dt / .6)); d.set(d.a); }
  const w = d.a > .5;
  if (w !== d.walk) { d.walk = w; C.ckGate(w); }
}

// ---- lab-room (25 Dec) ----
// Room 10's inner doors (wing/room10.js): the prep room's (Thackeray's key), the chemical store's, and the store's back door into the prep room. Their leaves hang here;
// ROOM10.step swings them (an unlocked one opens as he comes, a locked one waits for ROOM10.open) and lets him through once one stands open. The N2O bottle and the
// prep-room key are leaves that never turn, so ROOM10.take()/put() can hide and show them.
let room10 = null;
function connectRoom10(leaf) {
  const R = scenes.wing.scene.ROOM10;
  if (!R) return;
  for (const n in R.doors) { const d = R.doors[n]; if (d.verts && d.verts.length) d.leaf = leaf(scenes.wing, d.verts, d.hinge, d.openA); }
  for (const k of ['n2o', 'key']) { const t = R[k]; if (t && t.verts && t.verts.length) { t.leaf = leaf(scenes.wing, t.verts, [0, 0], 0); t.leaf.n0 = t.leaf.n; if (t.gone) t.leaf.n = 0; } }
  room10 = {env:scenes.wing, R};
  if (!connectRoom10.hooked) { connectRoom10.hooked = true; HOOKS.step.push(room10Step); }
}
function room10Step(dt, env, p) {
  const d = room10;
  if (!d || env !== d.env || scenes.wing !== d.env) return;
  d.R.step(dt, p, (n, to) => doorSound(to ? 'open' : 'close', {gain:n === 'alt' ? .2 : .28}));
}

function schoolwalkCrossed(doorway, from, to) {
  if (!director.day) return false;
  if (doorway.name === 'en' && to.name === 'wing') {
    if (stp() === 'classroom') $S.goal();
    $S.mission.objective('Head downstairs to the quad');
    scene13('dorm-hall', {fade:2});
    return true;
  }
  if (doorway.name !== 'school-west' && doorway.name !== 'out') return false;
  if (!scenes.yard?.schoolDay) return false;
  if (to.name === 'yard') {
    $S.mission.objective('Cross the quad to North Hall');
    scene13('dorm-hall',{fade:2});
  } else if (to.name === 'hall') {
    $S.mission.objective('Go upstairs to Room 207');
    scene13('dorm-hall',{fade:2});
  } else if (to.name === 'wing') {
    $S.mission.objective('Head downstairs to the quad');
  }
  return true;
}

function schoolwalkStep(env, player) {
  if (scenes.wing) scenes.wing.morning = (director.sat || director.mon) && $S.time.get() % 1440 < 720;   // Saturday morning's light in Main (wing.js, morning())
  if (!director.day) {
    if (scenes.yard?.schoolDay) {
      const yard = scenes.yard;
      yard.schoolDay = false;
      yard.scene.setHour(22.8);
      yard.scene.$('place').innerHTML = '<b>Redwood Academy</b>Main quad · ' + $S.time.label();
      yard.scene.swing.porch = 0;
      yard.scene.seeThrough.porch = false;
      if (D.west) D.west.swing(0);
    }
    scenes.yard?.scene?.holdPaths?.(false);
    return false;
  }
  scenes.yard?.scene?.holdPaths?.(!!scenes.yard?.schoolDay);   // weekend-fixes: the tower doorway stays walkable while the door is in use, at any hour (courtyard.js)
  if (env.name === 'wing') {
    const entry = D.en;
    if (entry && entry.to && Math.hypot(player.x - entry.d.b.x, player.y - entry.d.b.y) > 2.1) entry.swing(0);
    if (entry && !entry.d.isOpen && scenes.classroom && !director.mon) {      // on Monday Room 12 is where he is going (monday.js)
      freeScene(scenes.classroom);
      delete D.en;
    }
    const lroom = player.y > 20.0 && player.x < 8.9 && player.x > -22.5, chapel = !lroom && player.y > 23.3 && player.x < 22.2;                 // ---- chapel (fix-school-2) ---- the chapel (wing/chapel.js), off the quad's cloister; the Long Room over the cloister (wing/longroom.js)
    const floor = lroom ? (player.x > -17.2 ? 'The Long Room' : player.z > 4.6 ? 'The Long Room \u00b7 screens passage' : 'The Long Room \u00b7 west stair') : chapel ? (player.z > 2.5 ? 'The chapel \u00b7 organ loft' : 'The chapel') : player.z > 7.9 ? 'Third floor' : player.z < .55 ? 'Ground floor' : 'Tower stairs';
    const words = !chapel && !lroom && window.Afternoon && Afternoon.wing(player);          // the library and the errand have their own
    if (!director.sat && !director.mon) env.scene.$('floor').textContent = words?.[0] ?? floor;
    if (!director.sat && !director.mon) env.scene.$('goal').textContent = words?.[1] ?? (lroom ? 'Back to the quad: the west stair, or the chapel\u2019s loft' : chapel ? 'Back out to the quad by the cloister door' : player.z < .55 ? 'Exit through the west doors' : 'Head downstairs');
    {const CK = env.scene.CK, w = CK && CK.where(player);          // ---- clock room (fix-school-2) ---- (wing/clockroom.js)
     if (w && !director.sat && !director.mon) { env.scene.$('floor').textContent = CK.inRoom(player.x, player.y, player.z) ? 'Behind the dials' : 'The clock stair'; env.scene.$('goal').textContent = 'Back down the clock stair'; }}
    if (player.x < -39.9 && !director.sat && !director.mon) { env.scene.$('floor').textContent = player.z > 2.5 ? 'The Athletic Building \u00b7 gallery' : 'The Athletic Building'; env.scene.$('goal').textContent = 'Back out to the car park by the front door'; }          // ---- athletic (fix-school-2) ---- (wing/athletic.js)
  }
  if (!scenes.yard?.schoolDay || !D.west || !D.out) return env.name === 'wing';

  // Each room renderer draws through one portal at a time.
  for (const link of [D.west, D.out]) {
    const d = link.d;
    const side = d.a.env === env ? d.a : d.b.env === env ? d.b : null;
    if (!side) continue;
    const r = Math.hypot(player.x - side.x, player.y - side.y);
    const onFloor = Math.abs(player.z - (side.z || 0)) < .8;
    if (r > 3.9 || !onFloor) link.swing(0);
    else if (r < 2.4 && onFloor && !env.open.length && !d.other(env).open.length) {
      link.swing(1);
      doorSound('open', {heavy:true,gain:.6});
    }
  }
  scenes.yard.scene.swing.porch=D.out.la.a;
  if (env.name === 'hall' && player.z < -1.6 && !director.sat) {
    env.scene.$('goal').textContent='Take the stairs to Room 207';
    const floor=env.scene.$('floor');
    if(floor)floor.textContent='ground floor';
    return true;
  }
  return env.name === 'wing' || env.name === 'yard';
}
