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
    return false;
  }
  if (env.name === 'wing') {
    const entry = D.en;
    if (entry && entry.to && Math.hypot(player.x - entry.d.b.x, player.y - entry.d.b.y) > 2.1) entry.swing(0);
    if (entry && !entry.d.isOpen && scenes.classroom && !director.mon) {      // on Monday Room 12 is where he is going (monday.js)
      freeScene(scenes.classroom);
      delete D.en;
    }
    const floor = player.z > 7.9 ? 'Third floor' : player.z < .55 ? 'Ground floor' : 'Tower stairs';
    const words = window.Afternoon && Afternoon.wing(player);          // the library and the errand have their own
    if (!director.sat && !director.mon) env.scene.$('floor').textContent = words?.[0] ?? floor;
    if (!director.sat && !director.mon) env.scene.$('goal').textContent = words?.[1] ?? (player.z < .55 ? 'Exit through the west doors' : 'Head downstairs');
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
