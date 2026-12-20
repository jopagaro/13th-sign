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
  makeScene('wing', {...hero(), atlas: pack.atlas, props: pack.hall.props,
    pics, light: {...light, a:rgba(0), b:rgba(cells * 3)}}, {Props13:window.Props13});
}

function connectClassroom(classroom, leaf) {
  const wing = scenes.wing.scene;
  const classroomSide = {env:scenes.classroom, x:classroom.DOORX, y:-.2, h:PI};
  const wingSide = {env:scenes.wing, x:wing.DOOR12, y:wing.CY1, z:wing.Z3, h:PI};
  D.en = door(doorway('en', classroomSide, wingSide, {top:2.15}),
    leaf(scenes.classroom, classroom.LEAF, [classroom.DOORX + classroom.DOORW, 0], -PI/2),
    leaf(scenes.wing, wing.LEAF, [wing.DOOR12 + .455, wing.CY1 + .2], -PI/2));
  leaf(scenes.wing, wing.LEAFN, [20.73, 1.2], PI/2);
  leaf(scenes.wing, wing.LEAFS, [20.73, -1.2], -PI/2);
}

function schoolwalkCrossed(doorway, from, to) {
  if (doorway.name !== 'en' || to.name !== 'wing') return false;
  if (stp() === 'classroom') $S.goal();
  $S.mission.objective('Head downstairs to the quad');
  scene13('dorm-hall', {fade:2});
  return true;
}

function schoolwalkStep(env, player) {
  if (env.name !== 'wing') return false;
  const wing = env.scene;
  const door = D.en;
  if (door && player.y < 5.3 && door.to) door.swing(0);
  const floor = player.z > 7.9 ? 'Third floor' : player.z < .55 ? 'Ground floor' : 'Tower stairs';
  wing.$('floor').textContent = floor;
  wing.$('goal').textContent = player.z < .55 ? 'West doors' : 'Head downstairs';
  return true;
}
