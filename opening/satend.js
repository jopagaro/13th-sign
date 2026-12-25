// ---------- Saturday night, 2:06 to 2:20 AM: home from Virgo, up to Room 207 and to bed (writing/saturday/SCRIPT.md, the end of "1:00 AM · Virgo") ----------
// The steps sat-home and sat-bed (satend-steps.js until ../systems/saturday.js has them; SAT-END-WIRING.md). The same walk as Friday's way home (service-entrance and bed,
// main.js and return.js), with director.satEnd set and nobody about: no Theo in the car park, no Mrs. Caldwell doing the rooms. Charlie's eleven texts have said it all.
//  - The first picture is Virgo's last one (ARRIVE in ../routes/virgo/world.js): the Porsche in its bay. He stands where Virgo left him, by the turning circle, out of that
//    picture; the camera comes round behind him and he walks: through the arch, in at the service door on the quad's west wall, up the stairs, 207.
//  - 207: one lamp left on, Charlie asleep in his bed under the duvet, his head on the pillow, still exactly half red (Black Tie's halfRed). E: into bed (main.js, the bed as on Friday). The camera is
//    his, from the pillow: Charlie; the lamp goes out; the moonlight; his phone lights the dark with Vera's "night" at 2:20 (vera-night), and the day's card follows.
// Nothing here goes to black; the only black is the day's own end card (Sign13's closing).
const SatEnd=(()=>{
 const K=Afternoon.kit,{far2,ease}=K,mix=(a,b,k)=>a+(b-a)*k,wait=ms=>$S.cutscene.wait(ms),FF=()=>$S.cutscene.skipping;   // skip-onfoot: lights out is a cutscene (Esc fast-forwards it)
 const on=()=>!!director.satEnd;
 let R=null,H=null,Y=null,busy=false,lamp=0,lampTo=0,ended=false;
 // Virgo's last picture: eye, the point looked at, and its field of view (37.8 degrees, top to bottom)
 const LAST={eye:[-12.75,-46.15,1.3],at:[-10.95,-48.12,.78],fov:37.8*PI/180};
 // where Virgo leaves him: between the turning circle and his bay, turned toward the Lodge Gate, where she went (CP(-7.4,-45.3) in ../routes/virgo/story.js)
 const START={x:-7.4,y:-45.3,h:Math.atan2(0+7.4,-57.5+45.3)};
 // Room 207 at night, seen from his pillow (return.js's VIEW): Charlie's bed across the room; the window and the ceiling; the dark
 const V={charlie:{eye:[2.62,.66,.92],at:[5.35,1.0,.8],fov:.52},moon:{eye:[2.62,.64,.88],at:[4.0,2.2,2.15],fov:.92},dark:{eye:[2.62,.66,.88],at:[4.6,2.6,1.45],fov:.86}};

 // ---------- a camera that travels (as in saturday.js) ----------
 let shot=null,lock=null,stall=0;
 const cam=(v,dur=1.6)=>{if(FF())dur=1e-3;const s=active.scene,c=s.free||s.camera();shot={s,a:{eye:c.eye.slice(),at:c.at.slice(),fov:c.fov||.95},b:v,t:0,dur}},camBack=(dur=1.2)=>{if(FF())dur=1e-3;shot={s:active.scene,a:active.scene.free,b:null,t:0,dur}};
 function stepCam(dt){if(!shot)return;const c=shot,s=c.s,m=(u,v,k)=>u.map((x,i)=>x+(v[i]-x)*k);if(!c.a||s!==active.scene){shot=null;return}c.t+=dt;if(FF())c.t=Math.max(c.t,c.dur);const k=smooth(0,1,c.t/c.dur);let b=c.b;if(!b){const f=s.free;s.free=null;b=s.camera();s.free=f}
  s.free={eye:m(c.a.eye,b.eye,k),at:m(c.a.at,b.at,k),fov:mix(c.a.fov,b.fov||.95,k)};if(c.t>=c.dur){shot=null;if(!c.b)s.free=null}}

 // ---------- never boxed in: a place he may not stand (inside a car's outline, a wall) is moved to the nearest free one ----------
 const solid=(S,x,y)=>!S.AREAS.some(a=>x>=a[0]&&x<=a[2]&&y>=a[1]&&y<=a[3])||S.BOXES.some(b=>x>b[0]&&x<b[2]&&y>b[1]&&y<b[3]);
 function freeSpot(S,x,y){if(!solid(S,x,y))return [x,y];for(let r=.1;r<3;r+=.1)for(let i=0;i<24;i++){const a=i/24*2*PI,q=[x+Math.sin(a)*r,y+Math.cos(a)*r];if(!solid(S,...q))return q}return [x,y]}

 // ---------- North Hall at two in the morning: nobody about, the lamps low; up the stairs to 207 ----------
 const MODE={stairs:false,held:0,day:false,dusk:false,setup(){},start(){},hint:()=>'',update(){},
  hud(){const p=H.player,$=H.$,low=p.z<-1.6;$('clock').textContent=' \u00b7 '+$S.time.label();$('eye').style.opacity=0;
   $('goal').textContent=low?'Up the stairs to Room 207':H.ENV.is207()?'':'Room 207 \u00b7 '+far2(p,H.DW,32.5).toFixed(0)+' m'}};
 function hallQuiet(){H.hush();H.cast([]);H.SPOTS.length=0;H.SPOTS.push({x:H.DW-.3,y:32.5,r:1.3,arc:4,label:'Open your door \u00b7 207',on:()=>H.ENV.open207(),off:()=>H.ENV.is207()});
  H.MODE=MODE;H.$('place').innerHTML='<b>North Hall</b><span id="floor">ground floor</span><span id="clock"></span>';director.low=undefined}

 // ---------- Room 207: Charlie asleep, half red ----------
 // lying on his back under his duvet, his head on the pillow turned toward Eli's bed, so the line down the middle of his face shows. There is no lying clip:
 // the idle clip's one frame laid down on the mattress (people.py lieW: the head turned, the upper body raised onto the pillow, the legs level, the arms at
 // his sides), and on these two steps his duvet is made over a body (people.py, the room's ASLEEP). He breathes: the chest and head rise and fall (step hook)
 const ASLEEP={turn:.9,lift:.2,feet:.7,splay:.05,tuck:.12,back:.15,side:'R',legs:[0,.14]};
 function charlie(){if(!R)return;const c=R.npcs[0];if(!c)return;Object.assign(c,{x:5.66,y:1.08,z:-.3,h:0,home:0,clip:'idle',idle:.25,v:0,gone:0,led:1,halfRed:1,nod:0,loll:0,lie:{...ASLEEP}});
  // eyes shut (crowd.js blinkOf: a blink that never ends)
  Object.defineProperty(c,'bk',{configurable:true,get:()=>[.185-R.clock,1e6]});
  const she=R.npcs[1];if(she)she.gone=1}
 // into bed: the camera is his from the pillow. Then the lamp, the moon, and her text
 async function lightsOut(){if(ended)return;const cs=$S.cutscene.begin({label:'sat-lights-out'});ended=true;busy=true;director.hushed=true;$S.mission.objective(null);const p=R.player;
  cam(V.charlie,2.2);await wait(1500);p.gone=1;await wait(2300);
  lampTo=1;const s=window.Sound13;s&&s.step&&s.step('wood',.5,0);await wait(1500);
  cam(V.moon,3.4);await wait(3600);
  cam(V.dark,2.4);$S.time.advanceTo('02:20');await wait(1200);
  $S.phone.enabled=true;await cs.guard($S.phone.receiveScript('vera-night'));await wait(4200);
  if(cs.skipped){lamp=lampTo=1;p.gone=1}cs.end();busy=false;$S.goal()}

 // ---------- what he is after, and the words at the top ----------
 let shown='';
 function aim(a,p){const n=a.name,st=$S.mission.step()&&$S.mission.step().id;if(busy||director.hushed||lock)return null;
  if(st==='sat-home'){const O='In by the service door, up to Room 207';
   if(n==='yard')return p.y<-21.5?[O,[0,-20,3.2],'The arch']:[O,[-22,-13.3,2.9],'Service door'];
   if(n==='hall')return p.z<-1.6?[O,[-6.35,-2.2,H.FL+2.4],'Stairs']:[O,H.ENV.is207()?null:[H.DW,32.5,2.2],'207'];
   return [O,null]}
  if(st==='sat-bed')return ['Get into bed',null];
  return null}

 // ================= hooks =================
 HOOKS.crossed.push((d,from,to)=>{if(!on())return false;const n=to.name;
  scene13(n==='yard'?'campus-night':n==='room'?'dorm-night':'dorm-hall',{fade:2});
  if(n==='room'&&$S.mission.step()&&$S.mission.step().id==='sat-home'){$S.goal();charlie()}
  return true});
 HOOKS.step.push((dt,a,p)=>{if(!on())return;const s=a.scene,n=a.name;K.pads();K.stepBark(dt);
  stepCam(dt);
  if(lock){p.x=lock[0];p.y=lock[1];p.v=p.vx=p.vy=0}
  // a safety net: held with nothing going on (no camera move, no bedtime) for four seconds, he is given back
  if((lock||director.hushed)&&!shot&&!busy){stall+=dt;if(stall>4){stall=0;lock=null;director.hushed=false;s.free=null;console.warn('satend: gave Eli back after a stall')}}else stall=0;
  // Charlie breathing in his sleep: one held frame of the idle clip, the upper body rising and falling every 4.6 s
  if(R){const c=R.npcs[0];if(c&&c.lie){c.idle=.25;c.lie.lift=ASLEEP.lift+.014*Math.sin(R.clock*2*PI/4.6)}}
  // the lamp in 207
  if(R){lamp+=(lampTo-lamp)*ease(lampTo>lamp?7:2,dt);scenes.room.dark=mix(.62,1,lamp)}
  // the doors: the car park's two into North Hall open as he comes up to them, 207's as he comes up the hall
  if(n==='yard')for(const o of [D.service,D.out]){if(!o)continue;const r=far2(p,o.d.b.x,o.d.b.y);if(r>4&&o.to)o.swing(0);if(r<3.2&&!o.to&&!a.open.length){o.swing(1);doorSound('open',{heavy:o===D.out,gain:.6})}}
  if(n==='hall'&&H&&p.z>-.4&&!H.ENV.is207()&&far2(p,H.DW,32.5)<1.6)H.ENV.open207();
  const g=aim(a,p),[m0,m1]=K.marks;K.mark(m1);if(g){if(g[0]!==shown||$S.mission._obj!==g[0]){shown=g[0];$S.mission.objective(g[0])}K.mark(m0,g[1],g[2])}else K.mark(m0);
  if(n==='room')s.$('now').textContent=$S.time.label()});

 // ---------- where the page begins (main.js) ----------
 function begin(id){director.day=false;director.tux=3;   // black tie, the bow tie off and the collar open, as Virgo leaves him (people.js: clothes 3)
 director.satEnd=true;
  R=at('room');H=at('hall');Y=at('yard');
  if(R){scenes.room.hour=22.6334;scenes.room.mate=1;scenes.room.dark=.62;charlie()}
  if(H)hallQuiet();
  if(id==='sat-bed'){R.reset();R.rise=1;Object.assign(R.player,{x:4.1,y:4.4,h:PI,mixk:1});R.cam={camX:4.1,camY:4.4,camZ:0,camYaw:PI,camPitch:.1};scene13('dorm-night',{fade:2});return scenes.room}
  // the car park, as Virgo leaves it: Y.ENV.home makes the service door (adapt2.py); his lamps are out
  Y.ENV.home=true;Y.reset();
  const [x,y]=freeSpot(Y,START.x,START.y);Object.assign(Y.player,{x,y,z:0,h:START.h,v:0,vx:0,vy:0});Y.cam={camX:x,camY:y,camYaw:START.h,camPitch:.05};
  if(Y.CAR){const C=Y.CAR;C.reset&&C.reset(Y.player);C.lit.head=C.lit.tail=0;for(const l of C.lights)if(l.k!=='dome')l.i=0;for(const g of C.glows)g.c.fill(0)}
  Y.$('place').innerHTML='<b>Redwood Academy</b>Student car park \u00b7 '+$S.time.label();
  // Virgo's last picture holds a moment, then the camera comes round behind him
  Y.free={eye:LAST.eye.slice(),at:LAST.at.slice(),fov:LAST.fov};lock=[x,y];
  const cs=$S.cutscene.begin({label:'sat-home-arrive',skip(h){lock=null;shot=null;Y.free=null;h.end()}});$S.after(1700,()=>{if(!cs.skipped){lock=null;camBack(2.6)}$S.after(2700,()=>cs.end())});
  scene13('campus-night',{fade:2});return scenes.yard}
 return {begin,lightsOut,charlie,LAST,V,get busy(){return busy},get lamp(){return lamp},get shot(){return shot},get locked(){return !!lock}}})();
window.SatEnd=SatEnd;
