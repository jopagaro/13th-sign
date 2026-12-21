 // the back stair's door (../backstair): plain green boards in a stone frame, set back in the wall. It is a leaf of its own, swing.back, and the wall has a real opening behind it
 {const B=onWall(...W,-17.6),c=-17.6;for(const t of [-1,1])B(0,.12,t*.46,t*.66,0,2.1,32);B(0,.14,-.72,.72,2.1,2.36,32);B(0,.18,-.78,.78,2.36,2.44,32);B(-.2,.26,-.62,.62,-.02,.012,32);
  for(const s of [-1,1])py(c+s*.46,-s,-QX-.22,-QX,0,2.1,32);pz(2.1,-QX-.22,c-.46,-QX,c+.46,32);
  // the house is hollow: this screen, which nobody can see, keeps the low sun behind it from shining out through the opening
  box(-23.4,c-1.25,-.1,-23.3,c+.95,3.2,44);
  const V=[],keep=TG;TG=V;const o=-QX-.165,i=-QX-.21;box(i,c-.455,.012,o,c+.455,2.092,64);for(let k=0;k<6;k++)for(const x of [o,i-.006])box(x,c-.455+k*.1517+.004,.02,x+.006,c-.455+(k+1)*.1517-.004,2.085,64);
  for(const z of [.3,1.02,1.74])box(i-.028,c-.41,z,i-.006,c+.41,z+.13,64);box(o+.006,c+.375,1.0,o+.009,c+.42,1.09,44);
  TG=keep;LEAVES.push({name:'back',V,hinge:[i,c-.455],turn:1.62})}
