// ---------- the back stair (backstair/): the green door between the quad and North Hall, and the door at the top of the stair ----------
// (sat-dusk and the bt-* steps, director.bt: shut, North Hall is the end door then, spec §1.4.) By day, once it is unlocked (BACKSTAIR.unlock(), kept in the save as shortcut.back), both swing open as he comes near and shut behind him. At night the stair is shut to everybody.
const BACKSTAIR=(()=>{const FLAG='shortcut.back',top={a:0,to:0};let G=null,C=null,H=null,Y=null,using=false,way=false,hold=false;
 const alive=()=>!!(G&&scenes.hall&&scenes.yard&&!scenes.hall.gone&&!scenes.yard.gone),day=()=>director.day&&!director.home&&!director.carrow&&!director.bt,          // in Carrow House (blacktie.js) the corridor is not North Hall's: no green door
 isOpen=()=>G&&G.d.whit?G.d.whit():!!$S.flag(FLAG);          // turned round to Whitcombe's back door (whitcombe/join.js): its own lock
 const inStair=p=>p.x<H.BXT+.95-.05&&p.y>37;                                  // he, or the camera: a point in the hall that is past the corridor's wall
 const free_=(a,o)=>!a.open.length&&!o.open.length;
 function swingTop(on){if(top.to===on)return;top.to=on;doorSound(on?'open':'close',{gain:on?.45:.35})}
 function joinTop(on){if(on===way)return;way=on;if(on||active!==scenes.hall)H.backWay(on);else glide(()=>H.backWay(on))}
 HOOKS.connect.push(leaf=>{
  if(!scenes.hall||!scenes.yard)return;H=at('hall');Y=at('yard');
  C=leaf(scenes.hall,H.LEAFC,[-2,H.BY-.455],PI/2*.98);
  const g=leaf(scenes.hall,H.LEAFG,[H.BXS-.01,H.BY+.455],1.62);
  G=door(doorway('back',{env:scenes.hall,x:H.BXS-.22,y:H.BY,z:H.FL,h:-PI/2},{env:scenes.yard,x:-22,y:-17.6,z:0,h:PI/2}),g,{set a(v){Y.swing[G&&G.d.whit?'whitback':'back']=v}},{time:.95});G.d.noPeek=scenes.hall;          // inside, the camera stays inside: through this door the quad's North Hall (and Whitcombe) is a hollow shell (shell.js)
  // its lamps cost nothing while the stair cannot be seen; the daylight grows with the green door
  const lampK=H.ENV.lampK,is207=H.ENV.open207;
  H.ENV.lampK=(i,e)=>i<H.BACK0?lampK(i,e):!day()?0:i===H.BACK0+2?G.la.a:e[0]<-1.9&&e[1]>36?1.25:1.25*C.a;
  H.ENV.open207=()=>{if(!G.d.isOpen)is207()}});
 // a doorway is narrow: heading for it, he is eased to its middle instead of catching on the frame, and the camera swings in line behind him
 function ease(p,s,dt){const x=p.x+2+.1,t=p.y-H.BY;if(Math.abs(x)<1&&Math.abs(t)<.85&&Math.abs(p.vx)>.25){p.y-=Math.sign(t)*Math.max(0,Math.abs(t)-.05)*Math.min(1,3.2*p.v*dt);
   const c=s.cam;if(c.since>.5&&Math.abs(Math.sin(p.h))>.5)s.cam={camYaw:c.camYaw+wrap((p.vx>0?PI/2:-PI/2)-c.camYaw)*(1-Math.exp(-2.6*dt))}}}
 HOOKS.step.push((dt,a,p)=>{if(!alive())return;
  const on=day()&&!!scenes.yard.schoolDay,inHall=a.name==='hall',inYard=a.name==='yard',s=a.scene;
  if(on!==using){using=on;H.backUse(on);if(!on){way=false;top.to=top.a=C.a=0;G.swing(0)}}
  if(!on)return;
  const d=G.d,cam=s.free?null:s.camera().eye,stair=inHall&&inStair(p);
  // the green door
  if(inHall||inYard){const side=inHall?d.a:d.b,r=Math.hypot(p.x-side.x,p.y-side.y),level=Math.abs(p.z-(side.z||0))<1.3,[cs]=cam?d.local(a,cam[0],cam[1]):[-9];
   if(!d.isOpen){if((isOpen()||inHall&&stair)&&level&&r<(inHall?2.3:2.5)&&free_(scenes.hall,scenes.yard)){d.shut=false;G.swing(1);doorSound('open',{heavy:true,gain:.5})}}
   else{if(r>12)hold=false;let shut=!!(G.to&&r>1.75||d.shut&&r>1.15);if(shut&&!d.shut&&r<3.4){d.shut=true;const c=s.camera().eye;d.shut=false;if(Math.hypot(c[0]-p.x,c[1]-p.y)<1.5)shut=false}
    if(shut!==d.shut)glide(()=>d.shut=shut);
    if(G.to&&!hold&&(r>2.9||r>1.9&&p.v>.3&&stair)&&cs<-.25&&!drift){G.swing(0);doorSound('close',{gain:.4})}else if(!G.to&&r<1.15&&G.a>.15){d.shut=false;G.swing(1)}}}
  else if(d.isOpen&&G.to){hold=false;G.swing(0)}
  // the door at the top: it opens into the stair
  const r=inHall?Math.hypot(p.x+1.9,p.y-H.BY):99;
  if(inHall&&(isOpen()||stair)&&(stair?p.x>-6.2:r<2)&&!scenes.hall.open.some(o=>o.name!=='back'))swingTop(1);
  else if(top.to&&r>2.5&&!(cam&&!stair&&inStair({x:cam[0],y:cam[1]}))){swingTop(0)}
  if(top.a!==top.to){top.a=Math.max(0,Math.min(1,top.a+Math.sign(top.to-top.a)*dt/.7));C.a=top.a*top.a*(3-2*top.a)}
  joinTop(top.a>.55?1:0);
  if(way&&inHall)ease(p,s,dt)});
 // just inside the green door the camera may not look back out through it (G.d.noPeek, shell.js), and the stair is narrow: for the moment the camera
 // is at his head he is not drawn (it sees what he sees), and he is back as soon as it has room behind him
 let eliOff=false;
 HOOKS.step.push((dt,a,p)=>{if(!H||!H.ENV.drawEli)return;if(!H.ENV.drawEli.bs){const de=H.ENV.drawEli;H.ENV.drawEli=(...q)=>{if(!eliOff)de(...q)};H.ENV.drawEli.bs=1}
  eliOff=false;if(a!==scenes.hall||a.scene.free||!G)return;const dx=p.x-(H.BXS-.22);if(dx<-.2||dx>2.6||Math.abs(p.y-H.BY)>.8||Math.abs(p.z-H.FL)>1)return;
  const e=a.scene.camera().eye;eliOff=Math.hypot(e[0]-p.x,e[1]-p.y)<.62&&e[2]>p.z+.9});
 HOOKS.crossed.push((d,from,to)=>{if(d.name!=='back')return false;hold=false;if(d.whit||!director.day)return true;
  const sp=$S.mission.step&&$S.mission.step();if(sp&&sp.id==='hall')$S.mission.objective(to.name==='hall'?'Go upstairs to Room 207':'Cross the quad to North Hall');          // Friday's words only in Friday's step
  scene13('dorm-hall',{fade:2});return true});
 return {at:{yard:[-22,-17.6],hall:[-9.37,38.2,-3.06],top:[-1.8,38.2,0]},get open(){return isOpen()},get swung(){return G?G.a:0},get top(){return top.a},
  // Theo (or anybody) opens it from inside. If Eli is near, on either side, it swings open there and then
  unlock(){$S.flag(FLAG,1);$S.save();
   if(alive()&&day()&&(active.name==='yard'||active.name==='hall')&&free_(scenes.hall,scenes.yard)){const q=active.name==='yard'?G.d.b:G.d.a,p=active.scene.player;if(Math.hypot(p.x-q.x,p.y-q.y)<9&&Math.abs(p.z-(q.z||0))<1.5){G.d.shut=false;G.swing(1);hold=true;doorSound('open',{heavy:true,gain:.6})}}},
  lock(){$S.flag(FLAG,0);$S.save()}}})();
window.BACKSTAIR=BACKSTAIR;
