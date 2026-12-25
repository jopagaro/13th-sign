// ---------- the night: Sunday 11 PM to 2 AM, the observatory (../systems/sunday.js, steps observatory, essay; the words: ../writing/sunday/SCRIPT.md) ----------
// One continuous night on the top of the mountain: out of the cars, up the steps, the red room, her hook, half a sandwich, the old chart, the terrace and
// the sky; ten past twelve and the essay; the keys, the stars going by in the slit, the fog coming up; two o'clock, the fog has filled everything below,
// and the map. Then the cars. The camera never cuts. The words are played by id (never copied here): Sign13.dialogue.play('sun-sandwich') and so on.
if(!/[#&]s=/.test(location.hash))history.replaceState(null,'',location.pathname+location.search+'#alone&m=sunday&s=observatory');   // opened by itself: from the parking
const S=window.Sign13;
const T=TalkCam({clear:(x,y,z)=>inC(x,y,z),people:()=>chars.filter(c=>!c.off)});
const busy=()=>!!(ring||cine||S&&S.busy);
let ring=null,cine=false,step='',tip='',hold=0;
const say=n=>SAY[n];
const follow=()=>walkCam();
const M_=who.marina;
// where someone's eyes are this frame (the Head bone, a little above it): the cameras aim there
const HEADB={};
function headOf(k){const S=CROWD[k.model],I=S.info,b=HEADB[k.model]??=I.bone_names.indexOf('Head');poseOf(k);const P=S.pose,o=b*12,q=I.bind[b],r=[q[0],q[1],q[2]+.085];
 const px=P[o]*r[0]+P[o+1]*r[1]+P[o+2]*r[2]+P[o+3]-S.cx,py=P[o+4]*r[0]+P[o+5]*r[1]+P[o+6]*r[2]+P[o+7],pz=P[o+8]*r[0]+P[o+9]*r[1]+P[o+10]*r[2]+P[o+11]+S.oz;
 const a=PI-k.h,ca=cos(a),sa=sin(a),cr=cos(k.roll||0),sr=sin(k.roll||0),cp=cos(k.pit||0),sp=sin(k.pit||0),R=[ca*cr,sa*cr,-sr,ca*sr*sp-sa*cp,sa*sr*sp+ca*cp,cr*sp,ca*sr*cp+sa*sp,sa*sr*cp-ca*sp,cr*cp].map(v=>v*SC*(k.tall||1));
 return [k.x+R[0]*px+R[3]*py+R[6]*pz,k.y+R[1]*px+R[4]*py+R[7]*pz,k.z+R[2]*px+R[5]*py+R[8]*pz]}
const eyeOf=c=>{if(c===player&&player.sitting){const h=[player.x,player.y,player.z+1.2];return {x:h[0],y:h[1],z:h[2]-1.57,h:c.h,is:c}}const h=headOf(c);return {x:h[0],y:h[1],z:h[2]-1.57*(c.tall||1),tall:c.tall,h:c.h,is:c}};
// ---------- talking (as at Elysium) ----------
function gather(list,shot){if(ring)return;ring={who:list.filter(Boolean),say:null,hear:null,shot,was:new Map(list.filter(Boolean).map(n=>[n,[n.clip,n.h]]))};if(!T.on)T.begin(follow());showTip('')}
function turnTo(s,h){ring.say=s;ring.hear=h;const q=ring.shot&&ring.shot(s,h);if(q)T.look(q,1.0);else T.frame(eyeOf(s),eyeOf(h))}
function converse(id,{cue,letterbox,keep}={}){
 let last=ring.who.find(n=>n!==player)||player;const rest=n=>ring.was.has(n)?ring.was.get(n)[0]:'idle';
 return S.dialogue.play(id,{letterbox,onLine(name,line,i,info){
  if(!name){if(cue)cue(line.cue,line,info&&info.skipped);return}
  if(info&&info.skipped)return;
  const s=name==='ELI'?player:say(name)||last,h=s===player?last:player;
  if(s!==player){last=s;s.says=performance.now()}
  for(const n of ring.who)if(n!==player&&!n.route&&!n.seated){const r=rest(n);n.clip=n===s?'talk':r==='talk'?'stand':r}
  if(hold>0){hold--;ring.say=s;ring.hear=h}else if(!keep)turnTo(s,h)}}).then(()=>{for(const n of ring?ring.who:[]){if(n===player)continue;n.says=undefined;if(!n.route&&!n.seated)n.clip=rest(n)==='talk'?'idle':rest(n)}});
}
function disperse(toward,yaw){hold=0;if(!ring)return;for(const c of ring.who||[])c.heed=null;ring=null;   // motion-player: heads come back (heed)
 if(yaw!==undefined)camYaw=yaw;else if(toward){const want=atan2(toward[0]-player.x,toward[1]-player.y);let best=null;for(let a=-1.5;a<=1.51;a+=.15){camYaw=want+a;const c=camTarget(),cost=abs(a)*.5+(3-c.dist);if(!best||cost<best[0])best=[cost,camYaw]}camYaw=best[1]}else camYaw=player.h;
 camPitch=.12;camD=camTarget().dist;lastLook=clock+1;T.end(follow)}
async function talk(id,list,o={}){gather(list,o.shot);await converse(id,o);if(!o.stay)disperse(o.toward);S.mission.objective(null)}
function showTip(t){if(t===tip)return;tip=t;const el=$('tip');el.textContent=t;el.style.opacity=t?1:0}
const near=(a,b,r)=>a&&!a.off&&hypot(a.x-b.x,a.y-b.y)<r&&abs((a.z||0)-(b.z||0))<1.2;
const said=id=>S.flag('dlg.'+id);
function walkTo(x,y,done,left=8){if(skipping()){sim=null;snapTo(x,y);if(done)done();return}sim={f:0,r:0,run:0,to:[x,y],done,left}}
// a walk of his own through points, one after the other (the play camera follows him)
function walkPath(pts,done){const p=pts.slice();const nx=()=>{const q=p.shift();if(!q){done&&done();return}walkTo(q[0],q[1],nx,12)};nx()}
const wait=s=>S.cutscene?S.cutscene.wait(s*1000):new Promise(r=>S.after(s*1000,r));   // over at once while a cutscene is skipped
// skip-onfoot: the stretches he only watches are cutscenes (../systems/sign13.js): one tap of Esc / X goes to where they end. While one is
// being skipped, walks arrive at once and waits are over at once, so each script runs straight to its own end
const CUT=(label,skip)=>S.cutscene?S.cutscene.begin({label,skip}):{end(){},skipped:false,guard:p=>p};
const skipping=()=>!!(S.cutscene&&S.cutscene.skipping);
function snapTo(x,y){Object.assign(player,{x,y,z:floorZ(x,y),vx:0,vy:0});camX=x;camY=y;camZ=player.z}
function walkNow(){if(!sim||!sim.to)return;const s=sim;sim=null;snapTo(s.to[0],s.to[1]);if(s.done)s.done()}
// a car door, skipped: out (standing clear of the door's swing, on their feet) or in (out of sight in the seat), the door shut
function rideNow(R_){const i=RIDES.indexOf(R_);if(i<0)return;RIDES.splice(i,1);const n=R_.n,c=R_.c,I=R_.I,me=n===player;c.doorTo=0;c.door=0;
 if(!R_.out){n.off=1;if(!me)n.clip='sit'}
 else{let k=.65;const inBox=q=>BOXES.some(([x0,y0,x1,y1])=>q[0]>x0&&q[0]<x1&&q[1]>y0&&q[1]<y1);while(k<1.4&&inBox(CARS.pt(c,I.stand[0]-k,I.stand[1])))k+=.05;const q=CARS.pt(c,I.stand[0]-k,I.stand[1]);
  if(me){Object.assign(player,{h:c.h-PI/2,sitting:false,sitZ:undefined});snapTo(q[0],q[1]);ELI.actor.stand('idle',.01)}else Object.assign(n,{x:q[0],y:q[1],z:floorZ(q[0],q[1]),h:c.h-PI/2,clip:'idle',route:null})}
 R_.then&&R_.then()}
const objective=t=>S.mission.objective(t);
// ---------- pictures ----------
// over the listener's shoulder at the speaker, from far enough back that the listener's head is at the edge of the picture, not in the middle of it
function overShoulder(s,h,o={}){const A=s===player?[player.x,player.y,player.z+1.6]:headOf(s),B=h===player?[player.x,player.y,player.z+1.6]:headOf(h),dx=A[0]-B[0],dy=A[1]-B[1],l=hypot(dx,dy)||1,ux=dx/l,uy=dy/l,bk=o.back??1.2,sd=o.side??.62;
 let eye=[B[0]-ux*bk+uy*sd,B[1]-uy*bk-ux*sd,B[2]+.04];if(!inC(...eye))eye=[B[0]-ux*bk-uy*sd,B[1]-uy*bk+ux*sd,B[2]+.04];const d=hypot(A[0]-eye[0],A[1]-eye[1]);return {eye,at:[(A[0]*2+B[0])/3,(A[1]*2+B[1])/3,A[2]-.2],fov:2*Math.atan((o.w??.85)/d)}}
const faceShot=(p,d=1.3)=>{const h=p.h,H=headOf(p);return {eye:[H[0]+sin(h)*d,H[1]+cos(h)*d,H[2]+.03],at:[H[0],H[1],H[2]-.07],fov:2*Math.atan(.42/d)}};
// the two of them at the rail, from behind and to one side, the sky over them (and later the fog under it)
function railShot(o={}){const a=angOf((M_.x+player.x)/2,(M_.y+player.y)/2),e=pol(o.r??7.3,a+(o.da??.5),o.z??2.15),t=pol(o.far??18,a-(o.turn??.12),o.tz??3.2);return {eye:e,at:t,fov:o.fov??1.05}}
// ---------- the light, the sky, the fog ----------
const LT={dim:1,fog:.18,screen:0,fill:.05};let FILLK=.05;
const SKYRATE=2*PI/86164;   // the stars turn once a sidereal day
function lights(dt){LIGHT.dim+=(LT.dim-LIGHT.dim)*ease(.8,dt);LIGHT.screen+=(LT.screen-LIGHT.screen)*ease(2,dt);LIGHT.screenOn=min(1,LIGHT.screen*2);
 if(!LAPSE)LIGHT.fog+=(LT.fog-LIGHT.fog)*ease(.25,dt);
 // the sky turns as it really does (a little faster while nobody looks), and fast while he types
 LIGHT.sky+=dt*SKYRATE*(LAPSE?0:8);
 // people are lit a little from where the camera is: more outside, where there is only starlight
 const out=zoneOf(...(T.on&&T.cam?T.cam.eye:[camX,camY,1]))===OUT;LT.fill=out?.42:.08;FILLK+=(LT.fill-FILLK)*ease(2,dt);LIGHT.fill=out?[FILLK*.85,FILLK*.92,FILLK*1.15]:[FILLK*1.1,FILLK*.8,FILLK*.75];
 // the door: opens when somebody comes to it, shuts again behind them (slowly, on its closer)
 const by=[player,M_].some(k=>!k.off&&hypot(k.x-DOORPT[0],k.y-DOORPT[1])<1.7);DOOR.open+=((by||DOOR.hold?1:0)-DOOR.open)*ease(by?3.5:1.2,dt)}
const DOORPT=pol(RD+WT/2,AD);
// a plane going over, west, low: its lamps (one steady, one that blinks)
const PLANE={t:0,on:false};
const planeAt=()=>{const a=(186+PLANE.t*.35)*D2R,el=(11+PLANE.t*.012)*D2R,R=240;return [R*cos(el)*cos(a),R*cos(el)*sin(a),1.6+R*sin(el)]};
glows.push({get p(){return planeAt()},r:.9,c:[.9,.95,1],on:()=>PLANE.on});
glows.push({get p(){const p=planeAt();return [p[0],p[1],p[2]-.6]},r:1.6,c:[1,.15,.08],on:()=>PLANE.on&&(clock*.9%1)<.14});
// ---------- in and out of a car through its door (as at Elysium: ../elysium/story.js ride) ----------
const RIDES=[];
// motion-entry: one thing after another, as people do it, and no spin into the seat (was: slid from the door to the seat on a straight line while
// turned through a quarter turn and back, the door opening round them where they stood). In (R_.ph): to the spot behind the door's sweep
// (doorWaitPt), a turn to the handle, the door opens; once it is well open a step into the gap, the back turned to the seat on the feet (motion.js
// steps the turn), back and down into it (sitdown), the legs swung in to face ahead, and only then does the door shut. Out: the door opens and they
// wait in the seat; legs out, up out of it (standup), facing out; a step out past the door's swing, and it shuts. Door speed and size are the car's.
const doorWaitPt=c=>{const I=CARS.INOUT[c.name];return CARS.pt(c,I.stand[0]-.05,I.stand[1]-.8)};
const seatK=(k,out)=>{const turn=out?1:sm_(0,.28,k),swing=sm_(.7,1,k);return {m:sm_(.25,.72,k),sit:sm_(.22,.62,k),lift:sm_(.32,.78,k),turn:turn-swing}};
function ride(n,c,out,then){const R_={n,c,out,t:0,dur:2.1,then,I:CARS.INOUT[c.name],ph:out?'open':'to'};RIDES.push(R_);n.off=0;n.route=null;n.ghost=1;
 if(out){c.doorTo=1;if(n===player){player.sitting=true;sim=null;ELI.actor.stand('sit',.01)}else n.clip='sit';rideAt(R_,1);return}
 if(n===player){sim=null;player.sitting=true;player.sitZ=undefined}else n.clip='idle';R_.walk=0}
const sm_=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const angW=a=>atan2(sin(a),cos(a));
function rideAt(R_,k){const c=R_.c,I=R_.I,[x0,y0]=R_.p0||CARS.pt(c,...I.stand),[x1,y1]=CARS.pt(c,I.seat[0],I.seat[1]),[sx,sy]=CARS.pt(c,...I.stand),g=seatK(k,R_.out);
 // the last few centimetres from where the step ended to the spot are taken up during the turn
 const b=R_.out?1:sm_(0,.2,k),bx=mix(x0,sx,b),by=mix(y0,sy,b),x=mix(bx,x1,g.m),y=mix(by,y1,g.m),h=c.h-PI/2*g.turn+(R_.out?0:angW((R_.h0??c.h)-c.h)*(1-sm_(0,.2,k))),z=LOTZ+I.seat[2]*g.lift;
 const n=R_.n;if(n===player){Object.assign(player,{x,y,h,vx:0,vy:0,sitZ:z})}else Object.assign(n,{x,y,z,h})}
// a few steps to a spot: the player by hand here (he is 'sitting' for the scene all through, so no keys and no push out of the car's box),
// at a walk that speeds up and brakes onto the spot, facing where he goes (motion.js puts the steps under him); anyone else by their own go()
function rideWalk(R_,to,next,dt){const n=R_.n;
 if(n!==player){if(R_.walk===to)return;R_.walk=to;if(hypot(n.x-to[0],n.y-to[1])<.08){R_.ph=next;return}go(n,[to],()=>{if(R_.walk===to)R_.ph=next},{pace:1});return}
 if(R_.walk!==to){R_.walk=to;R_.v=0}const dx=to[0]-n.x,dy=to[1]-n.y,d=hypot(dx,dy);
 if(d<.02){R_.ph=next;R_.v=0;return}
 R_.v=min(1.1,R_.v+1.6*dt,sqrt(2*1.4*d));const st=min(d,R_.v*dt);n.x+=dx/d*st;n.y+=dy/d*st;if(d>.15)n.h+=clamp(angW(atan2(dx,dy)-n.h),-5*dt,5*dt);player.vx=player.vy=0}
function rideStep(dt){for(let i=RIDES.length-1;i>=0;i--){const R_=RIDES[i],n=R_.n,c=R_.c,I=R_.I,me=n===player,pos=()=>[n.x,n.y];
 if(R_.ph==='to'){if(!R_.to)R_.to=doorWaitPt(c);rideWalk(R_,R_.to,'face',dt);continue}
 if(R_.ph==='face'){if(!R_.faceT){R_.faceT=1e-6;c.doorTo=1}R_.faceT+=dt;const [hx,hy]=CARS.pt(c,-.92,-.42),want=atan2(hx-n.x,hy-n.y),d=angW(want-n.h);n.h+=clamp(d,-5*dt,5*dt);if(me){player.vx=player.vy=0}
  if(c.door>.75&&R_.faceT>.35){R_.ph='step';R_.walk=0}continue}
 if(R_.ph==='step'){if(!R_.st)R_.st=CARS.pt(c,...I.stand);rideWalk(R_,R_.st,'seat',dt);if(R_.ph==='seat'){R_.p0=pos();R_.h0=n.h;R_.t=0}continue}
 if(R_.ph==='open'){rideAt(R_,1);if(c.door>.75){R_.ph='seat';R_.t=0}continue}
 if(R_.ph==='seat'){R_.t+=dt;const q=sm_(0,1,R_.t/R_.dur),k=R_.out?1-.75*q:q;
  // the clip that bends him into the seat (or up out of it) starts as the body goes down (or up)
  if(!R_.clip&&(R_.out?k<.66:k>.2)){R_.clip=1;if(me)ELI.actor.play(R_.out?'standup':'sitdown',{in:.2,then:R_.out?'idle':'sit'});else{n.clip=R_.out?'standup':'sitdown';n.idle=0}}
  rideAt(R_,k);
  if(R_.t>=R_.dur){if(R_.out){if(me){player.sitZ=undefined}else n.clip='idle';R_.ph='clear';R_.walk=0}
   else{if(!me)n.clip='sit';R_.ph='shut'}}continue}
 if(R_.ph==='clear'){if(!R_.cl){let k=.65;const inBox=q=>BOXES.some(([x0,y0,x1,y1])=>q[0]>x0&&q[0]<x1&&q[1]>y0&&q[1]<y1);while(k<1.4&&inBox(CARS.pt(c,I.stand[0]-k,I.stand[1])))k+=.05;R_.cl=CARS.pt(c,I.stand[0]-k,I.stand[1])}   // out past the door's swing, and past the car's blocking box (else the push out of it is a snap once he is on his feet)
 rideWalk(R_,R_.cl,'shut',dt);continue}
 if(R_.ph==='shut'){R_.ph='closing';c.doorTo=0;try{window.Sound13&&Sound13.door&&Sound13.door('close',{})}catch(e){}R_.close=R_.out?.5:.7;continue}
 if((R_.close-=dt)<=0){RIDES.splice(i,1);if(!R_.out)n.off=1;else if(me){player.sitting=false;player.sitZ=undefined;player.z=floorZ(player.x,player.y)}R_.then&&R_.then()}}}
// ---------- things in hands ----------
const SANDG=holdable(()=>{const t=(z,m,u)=>{const P=[[-.055,-.05],[.055,-.05],[-.055,.06]];quad([P[0][0],P[0][1],z],[P[1][0],P[1][1],z],[P[2][0],P[2][1],z],[P[2][0],P[2][1],z],m,u)};
 box(-.055,-.05,-.016,.055,-.045,.016,CER,[8,.05,8,.05]);for(const z of [-.016,.016])t(z,CER,[0,.05,0,.05]);box(-.052,-.046,-.008,.05,-.04,.008,CER,[5,.1,5,.1])});
const SHEETG=holdable(()=>{quad([-.0,-.15,.0],[.0,.15,.0],[.21,.15,.0],[.21,-.15,.0],DECOR,decUV(DEC.map));quad([.21,-.15,-.002],[.21,.15,-.002],[0,.15,-.002],[0,-.15,-.002],DECOR,decUV(DEC.paper))});
const ESSAYG=holdable(()=>{box(0,-.15,-.006,.21,.15,.006,DECOR,decUV(DEC.back));});
let SAND=null,MAPH=null,ESSAYH=null;
// ---------- the steps ----------
function enter(id,first){step=id;showTip('');if(first)where(id);
 if(id==='observatory')return arrive(first);
 if(id==='essay')return essay()}
function place_(x,y,h){Object.assign(player,{x,y,z:floorZ(x,y),h,vx:0,vy:0});camX=x;camY=y;camZ=player.z;camYaw=h;camPitch=.12}
const MSPOT=pol(8.35,236*D2R),ESPOT=pol(8.25,228*D2R);   // where they stand at the rail: south-west, the sea and the gas station across from them
// opened at the essay: everything as it would be at ten past twelve
function where(id){if(id!=='essay')return;M_.coat=null;COATHUNG=true;Object.assign(M_,{x:MSPOT[0],y:MSPOT[1],z:0,h:wallH(236*D2R),clip:'idle',route:null});
 place_(ESPOT[0],ESPOT[1],wallH(228*D2R));LIGHT.fog=LT.fog=.42;LIGHT.sky=.3}
// 11:00. Two cars nose to the gate; he gets out of his, she out of hers, coats on
let ARRIVED=false;
function arrive(first){const e=CARS.by.eli,c=CARS.by.marina;
 M_.coat=makeCoat('f','marina',[.16,.15,.17]);   // his coat is the dark jacket he has on (the men's skeleton has no makeCoat)
 if(!first&&ARRIVED)return;ARRIVED=true;cine=true;
 // the picture the road left: from in front of the two cars, the dome on its rise beyond them
 T.begin({eye:[e.x+2.6,e.y-6.2,1.25],at:[4,-6,2.6],fov:.95});T.look({eye:[e.x+2.6,e.y-6.2,1.25],at:[4,-6,2.6],fov:.95},.01);
 const q=CARS.pt(e,...CARS.INOUT.porsche.stand);place_(q[0],q[1],e.h+PI/2);
 // skip-onfoot: getting out is a cutscene; skipped, both are out of their cars on their feet, the doors shut, and she sets off up the steps
 const cs=CUT('arrive',()=>{for(const R_ of RIDES.slice())rideNow(R_)});
 ride(M_,c,true,()=>{M_.h=face(M_.x,M_.y,player.x,player.y)});
 wait(.7).then(()=>{ride(player,e,true,()=>{T.look({eye:[e.x+3.2,e.y+3.6,1.7],at:[e.x-2,e.y-1,1.2],fov:.95},2.2);
  wait(1.6).then(()=>{cine=false;cs.end();T.end(follow);camYaw=face(player.x,player.y,0,0);upTheSteps()})});if(cs.skipped)for(const R_ of RIDES.slice())rideNow(R_)})}
// she goes ahead of him: past the cars, up the steps, opens the door, in; she keeps the door for him
const STEPPTS=()=>{const f=(u,v)=>{const p=pol(STEPR,AD),o=[cos(AD),sin(AD)],t=[-sin(AD),cos(AD)];return [p[0]+o[0]*u+t[0]*v,p[1]+o[1]*u+t[1]*v]};return [f(2.6,0),f(.9,0),f(-.6,0)]};
function upTheSteps(){objective('Marina \u00b7 the dome');const D=pol(RD+.9,AD),I=pol(RD-.9,AD);
 go(M_,[[M_.x+.2,M_.y+2.4],...STEPPTS(),D,I,pol(RD-1.1,AHOOK+.08).slice(0,2)],n=>{n.back=wallH(AHOOK);hangCoat()},{pace:1.05,wait:.4})}
// her coat on her hook: an arm up to it, and the coat stays there
function hangCoat(){const m=M_;m.reach=[{side:'R',at:[HOOK.x,HOOK.y,1.7],t0:clock,up:.7,hold:.5,down:.6}];S.after(900,()=>{m.coat=null;COATHUNG=true});
 S.after(2000,()=>go(m,[pol(RD-1.15,AKET).slice(0,2)],n=>{n.back=wallH(AKET);n.clip='idle'},{pace:.9}))}
// at the kettle: she unwraps a sandwich and holds out half
let SANDWICH_ON=false;
async function sandwich(){SANDWICH_ON=true;const m=M_;m.back=face(m.x,m.y,player.x,player.y);
 await talk('sun-sandwich',[m],{stay:1,cue(c,l,skipped){if(c!=='sandwich')return;if(!SAND)SAND=grip(m,SANDG,{});m.reach=[{side:'R',at:()=>{const H=headOf(player);return [(m.x+player.x)/2,(m.y+player.y)/2,H[2]-.42]},t0:clock,up:.6,hold:1.2,down:.5}];
  S.after(skipped?0:900,()=>{ungrip(SAND);SAND=grip(player,SANDG,{})});hold=1;T.look(overShoulder(m,player),1.0)}});
 disperse([0,0]);if(!SAND)SAND=grip(player,SANDG,{});
 // then she goes out to the terrace; the chart is on the wall behind him
 S.time.advanceTo('23:20');objective('The old chart, on the wall \u00b7 or the terrace');AFTER_SAND=clock}
// she stays by the kettle a while (the chart is his to look at, and she is there to answer); then, or when he goes for the door, she goes out ahead of him
let AFTER_SAND=null,OUTSIDE=false;
function sandWait(){if(AFTER_SAND===null||OUTSIDE||busy())return;const toDoor=hypot(player.x-DOORPT[0],player.y-DOORPT[1])<2.4;
 if(clock-AFTER_SAND>28||toDoor||said('sun-chart')&&clock-CHART_T>2){OUTSIDE=true;objective('Marina \u00b7 the terrace');toTerrace()}}
let CHART_T=0;
function toTerrace(){const D=pol(RD-.9,AD),O=pol(RD+.9,AD),P=[];for(let a=AD-.25;a>236*D2R;a-=.22)P.push(pol(7.7,a).slice(0,2));
 go(M_,[D,O,...P,MSPOT.slice(0,2)],n=>{n.back=wallH(236*D2R)-.25;n.clip='idle'},{pace:1.0})}
// the old chart on the wall: optional, his to look at (E)
// skip-onfoot: a cutscene; skipped, the chart has been looked at and talked about
async function chart(){cine=true;const m=M_;const cs=CUT('chart');m.back=face(m.x,m.y,player.x,player.y);const look={eye:pol(RD-1.75,ACHART-.06,1.55),at:pol(RD,ACHART,1.38),fov:.78};
 T.begin(follow());T.look(look,1.4);await wait(1.6);cine=false;
 gather([m],()=>look);hold=99;await converse('sun-chart',{});hold=0;cs.end();disperse([0,0]);CHART_T=clock}
// 11:35, the terrace: no moon; she points without looking
let TERRACE_ON=false;
async function terrace(){TERRACE_ON=true;cine=true;if(SAND){ungrip(SAND);SAND=null}S.time.advanceTo('23:35');
 // skip-onfoot: the terrace and the half hour at the rail are one cutscene; skipped, it is ten past twelve, the fog up, and the essay comes next
 const cs=CUT('terrace',()=>{walkNow()});
 walkTo(ESPOT[0],ESPOT[1],()=>{},4);await wait(1.0);sim=null;player.h=wallH(228*D2R);cine=false;PLANE.on=true;PLANE.t=0;
 const pointAt=(dir,el)=>{const a=dir*D2R;return ()=>{const H=headOf(M_);return [M_.x+cos(a)*1.2,M_.y+sin(a)*1.2,H[2]+sin(el*D2R)*1.2-.15]}};
 await talk('sun-terrace',[M_],{stay:1,shot:(s,h)=>overShoulder(s,h),cue(){}}).catch(()=>{});
 ring=null;PLANE.on=false;
 // time goes by at the rail: twenty to twelve to ten past; the sky turns over them, the fog thickens on the sea
 await atTheRail(9,'23:40','00:10',.42);disperse(null,face(player.x,player.y,MSPOT[0],MSPOT[1]));cs.end();S.goal()}
// her pointing hand, by line: the terrace talk gives the shots and the hand (as cues by line index, the words themselves untouched)
const TERRACE_LINES={1:{point:[196,-6]},3:{point:[196,-8],look:'west'},7:{point:[110,52],look:'up'},10:{look:'plane'},11:{point:'plane'}};
function terraceLine(i){const L=TERRACE_LINES[i];if(!L)return false;const m=M_;
 if(L.point){const p=L.point==='plane'?()=>{const q=planeAt(),d=norm(sub(q,[m.x,m.y,1.5]));return [m.x+d[0],m.y+d[1],1.5+d[2]]}:(()=>{const a=L.point[0]*D2R,el=L.point[1]*D2R;return ()=>[m.x+cos(a)*cos(el),m.y+sin(a)*cos(el),1.45+sin(el)]})();
  m.reach=[{side:'R',at:p,t0:clock,up:.5,hold:2.2,down:.6}]}
 if(L.look==='west'){T.look({eye:[player.x+.9,player.y+.6,1.75],at:[...pol(60,196*D2R,-8)],fov:.9},1.6);return true}
 if(L.look==='up'){const H=headOf(m);T.look({eye:[H[0]+.6,H[1]+1.1,H[2]-.25],at:[...pol(40,110*D2R,34)],fov:1.0},1.6);return true}
 if(L.look==='plane'){const q=planeAt(),e=[player.x+.5,player.y+.8,1.7];T.look({eye:e,at:q,fov:.75},1.4);return true}
 return false}
// a stretch of time passed at the rail, held from behind the two of them
let RAIL=null;
function atTheRail(secs,from,to,fog){objective('The terrace \u00b7 the sky');return new Promise(res=>{T.begin(follow());T.look(railShot({}),2.4);RAIL={t:0,secs,from:hm(from),to:hm(to),fog0:LIGHT.fog,fog,res,m:-1}})}
const hm=s=>{const [h,m]=s.split(':').map(Number);return h*60+m};
const hms=t=>{t=((t%1440)+1440)%1440;return String(t/60|0).padStart(2,'0')+':'+String(t%60|0).padStart(2,'0')};
function railStep(dt){if(!RAIL)return;const R=RAIL;R.t+=dt;if(skipping())R.t=R.secs;const u=min(1,R.t/R.secs),to=R.to<R.from?R.to+1440:R.to,now=Math.round(mix(R.from,to,u));
 if(now!==R.m){R.m=now;S.time.advanceTo(hms(now))}LIGHT.sky+=dt*.035;LIGHT.fog=mix(R.fog0,R.fog,u);LT.fog=LIGHT.fog;if(u>=1){RAIL=null;R.res()}}
// 12:10. "What time is it?" Then into the room, the sweater off the old terminal, the box of star charts; he sits down and types until five to two
let ESSAY_ON=false;
function essay(){LT.fog=max(LT.fog,.42);objective(null);if(!ESSAY_ON)S.after(600,essayTalk)}
async function essayTalk(){if(ESSAY_ON)return;ESSAY_ON=true;
 // skip-onfoot: the whole of it is one cutscene, from "What time is it?" to five to two; skipped, the essay is typed and in his hand, she is out at the rail
 const cs=ESSAYCS=CUT('essay',()=>{roomNow()});
 await talk('sun-essay',[M_],{stay:1,shot:(s,h)=>zoneOf(s.x,s.y)===OUT?overShoulder(s,h):null,cue(c,l,skipped){
  if(c==='the-terminal'){l.pause0??=l.pause;intoTheRoom(l,skipped)}
  if(c==='he-types'){l.pause0??=l.pause;LAPSE_L=l;l.pause=skipped?0:1e9;if(skipped)roomNow();startLapse()}}});
 await LAPSE_DONE;ring=null;
 await afterLapse();cs.end()}
let ESSAYCS=null,ROOMDONE=false;
// the walk in, skipped: she is at the desk with the sweater off the terminal, he beside his chair
function roomNow(){if(ROOMDONE)return;ROOMDONE=true;if(LAPSE||ESSAY_P||player.sitting)return;const desk=wallPt(ADESK,.42,.35,-.85),ch=[ECHAIR.x,ECHAIR.y];sim=null;Object.assign(M_,{x:desk[0],y:desk[1],z:0,route:null,then:null});SWEATER=1;snapTo(ch[0]-.4,ch[1]-.3)}
// the-terminal: both walk in (the play camera follows him); she takes the sweater off the terminal and puts it over her chair. The beat waits for them
function intoTheRoom(l,skipped){const D=pol(RD-.9,AD),O=pol(RD+.9,AD),P=[];for(let a=angOf(M_.x,M_.y)+.2;a<AD-.2;a+=.22)P.push(pol(7.7,a).slice(0,2));
 const desk=wallPt(ADESK,.42,.35,-.85),ch=[ECHAIR.x,ECHAIR.y];l.pause=skipped?0:1e9;hold=1;
 const there={m:false,e:false},ok=()=>{if(ROOMDONE)return;if(there.m&&there.e){l.pause=l.pause0;S.after(200,()=>{T.begin(follow());T.look({eye:wallPt(ADESK,.42,-1.3,-2.1,1.75),at:wallPt(ADESK,.42,0,-.1,1.0),fov:1.0},1.6)})}};
 if(skipped){roomNow();return}
 T.end(follow);
 go(M_,[...P,O,D,pol(4.6,262*D2R).slice(0,2),desk],n=>{n.back=wallH(ADESK)+.4;n.reach=[{side:'R',at:wallPt(ADESK,.42,-.22,.1,1.18),t0:clock,up:.6,hold:.4,down:.5},{side:'L',at:wallPt(ADESK,.42,-.3,.05,1.15),t0:clock,up:.6,hold:.4,down:.5}];
  S.after(1000,()=>{if(ROOMDONE)return;SWEATER=1;go(n,[wallPt(ADESK,.42,.75,-.9)],m=>{m.back=face(m.x,m.y,player.x,player.y);there.m=true;ok()},{pace:.8})})},{pace:1.15});
 const sp=pol(RD-1.6,ADESK-.18);
 S.after(2400,()=>!ROOMDONE&&walkPath([...P.map(p=>[p[0]+.4*cos(angOf(...p)),p[1]+.4*sin(angOf(...p))]),O,D,pol(4.4,258*D2R),sp],()=>{player.h=face(player.x,player.y,M_.x,M_.y);there.e=true;ok()}))}
// he-types: he sits; the keys; the dome turns; in the slit the stars go by and fog comes up its foot; she goes about him too fast to see; five to two
let LAPSE=null,LAPSE_L=null,LAPSE_RES=null;const LAPSE_DONE=new Promise(r=>LAPSE_RES=r);
const LAPSE_SECS=17,TFAST=34;
function startLapse(){if(LAPSE)return;hold=99;const q=ECHAIR;sim=null;{const bi=BOXES.indexOf(ECHAIR.box);if(bi>=0)BOXES.splice(bi,1)}
 // he sits down at the terminal
 player.slide={x0:player.x,y0:player.y,x1:q.x,y1:q.y,k:0};Object.assign(player,{h:q.h,vx:0,vy:0,sitZ:q.z});player.sitting=true;ELI.actor.play('sitdown',{in:.2,then:'sit'});
 LT.screen=1;LT.dim=.85;
 LAPSE={t:-2.2,m:-1,fog0:LIGHT.fog,typed:0,stops:0};
 const kb=(s,ph)=>()=>{const b=wallPt(ADESK,.42,-.27+s*.09,-.27,.82),j=.012*sin(clock*23*(LAPSE?TSCALE/TFAST*3+1:1)+ph);return [b[0],b[1],b[2]+abs(j)]};
 S.after(1600,()=>{if(!LAPSE)return;player.reach=[{side:'R',at:kb(-1,0),t0:clock,up:.6,hold:null},{side:'L',at:kb(1,1.7),t0:clock,up:.6,hold:null}]});
 // the camera: on him at the keys, up the tube to the slit, down to him again
 T.begin(follow());T.look(lapseCam(0),1.8)}
const lapseA=()=>({eye:wallPt(ADESK,.42,-1.55,-2.5,1.6),at:wallPt(ADESK,.42,-.15,-.5,1.0),fov:.95});
// the slit and him under it: from the kettle's side of the room, low, the telescope to one side of the slit, the desk at the foot of the picture
const lapseB=()=>({eye:[...pol(5.0,250*D2R,.95)],at:[-3.1,1.9,4.3],fov:1.25});
const lerpShot=(a,b,u)=>({eye:a.eye.map((v,i)=>mix(v,b.eye[i],u)),at:a.at.map((v,i)=>mix(v,b.at[i],u)),fov:mix(a.fov,b.fov,u)});
function lapseCam(u){const A=lapseA(),B=lapseB();const k=u<.08?0:u<.16?smooth((u-.08)/.08):u<.88?1:u<.96?1-smooth((u-.88)/.08):0;return lerpShot(A,B,k)}
// her rounds while he types, at TFAST times the speed: the kettle, tea by his elbow, the lamp, a look over his shoulder, her chair, the books, his shoulder again
function marinaRounds(){const m=M_;m.fast=true;const P=n=>pol(RD-1.15,n*D2R).slice(0,2),beside=wallPt(ADESK,.42,.6,-1.0),behind=wallPt(ADESK,.42,-.2,-1.35);
 const seq=[[P(243),()=>{}],[beside,()=>{TEA=1}],[P(160),()=>{LAMPOFF=1-LAMPOFF}],[behind,()=>{}],[[MCHAIR.x,MCHAIR.y],()=>{m.clip='sit'}],[P(172),()=>{}],[P(243),()=>{}],[behind,()=>{}],[P(112),()=>{}],[P(160),()=>{LAMPOFF=1-LAMPOFF}],[P(60),()=>{}],[[MCHAIR.x,MCHAIR.y],()=>{}],[behind,()=>{}],[beside,()=>{}]];
 // each stop is half a minute or so of hers (about a second of his); at her chair she sits
 let i=0;const next=()=>{if(!LAPSE||i>=seq.length)return;const [p,f]=seq[i++];if(m.seated){m.seated=null}go(m,[p],n=>{f();if(p[0]===MCHAIR.x)Object.assign(n,{z:MCHAIR.z||0,h:MCHAIR.h,clip:'sit'});next()},{pace:1.1,wait:24})};next()}
function lapseStep(dt){const L=LAPSE;if(!L)return;L.t+=dt;if(skipping())L.t=max(L.t,LAPSE_SECS);if(L.t<0){return}const u=min(1,L.t/LAPSE_SECS);
 if(!L.going&&L.t>.2){L.going=1;TSCALE=TFAST;marinaRounds()}
 // the minutes: 12:20 to 1:55
 const now=Math.round(mix(hm('00:20'),hm('01:55'),u));if(now!==L.m){L.m=now;S.time.advanceTo(hms(now))}
 LIGHT.sky+=dt*(.46/LAPSE_SECS)*2.2;LIGHT.fog=mix(L.fog0,1,smooth(u*1.15));LT.fog=LIGHT.fog;
 L.typed=min(1,L.typed+dt/LAPSE_SECS*1.05);const pg=(L.typed*7)%1;if(((clock*3)|0)%2!==L.bl||pg<L.pg){L.bl=((clock*3)|0)%2;liveTex&&(gl.bindTexture(gl.TEXTURE_2D,liveTex),gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,paintScreen(pg,L.bl)),gl.generateMipmap(gl.TEXTURE_2D))}L.pg=pg;
 // the red lamp by the books goes off and on as she passes it; the room a little lower as the night goes
 lamps[SCONCE160].i=LAMPOFF?.05:1.25;LT.dim=mix(.85,.72,u);
 if(!T.on)T.begin(follow());T.look(lapseCam(u),.0001);
 if(u>=1){LAPSE=null;TSCALE=1;M_.fast=false;M_.route=null;const b=wallPt(ADESK,.42,.6,-1.0);Object.assign(M_,{x:b[0],y:b[1],z:0,clip:'idle'});M_.back=face(M_.x,M_.y,player.x,player.y);ESSAY_P=1;
  if(LAPSE_L){LAPSE_L.pause=LAPSE_L.pause0}S.time.advanceTo('01:55');LAPSE_RES()}}
// five to two: the pages come out of the printer (typed, on the backs of star charts); he takes them; she goes out
// (skip-onfoot: its pauses are the cutscene's (wait); skipped, he is up with the pages and she is already out at the rail)
async function afterLapse(){player.reach=[];LT.screen=.35;
 T.look({eye:wallPt(ADESK,.42,1.2,-1.9,1.55),at:wallPt(ADESK,.42,.1,-.3,.95),fov:.9},1.6);
 await wait(1.8);ELI.actor.play('standup',{in:.2,then:'idle'});const q=ECHAIR,o=pol(RD-1.7,ADESK);player.slide={x0:player.x,y0:player.y,x1:o[0],y1:o[1],k:0,up:1};
 await wait(1.4);if(!skipping())player.reach=[{side:'R',at:wallPt(ADESK,.42,.28,-.28,.83),t0:clock,up:.6,hold:.3,down:.5}];
 wait(.7).then(()=>{ESSAY_P=2;if(ESSAYH)ungrip(ESSAYH);ESSAYH=grip(player,ESSAYG,{turn:.4})});
 await wait(1.8);ESSAY_P=2;T.end(follow);camYaw=face(player.x,player.y,DOORPT[0],DOORPT[1]);objective('Marina \u00b7 the terrace');
 if(skipping()){Object.assign(M_,{x:MSPOT[0],y:MSPOT[1],z:0,h:wallH(236*D2R),route:null,clip:'idle'});M_.back=wallH(236*D2R);return}
 const D=pol(RD-.9,AD),O=pol(RD+.9,AD),P=[];for(let a=AD-.25;a>236*D2R;a-=.22)P.push(pol(7.7,a).slice(0,2));
 go(M_,[pol(4.4,258*D2R).slice(0,2),D,O,...P,MSPOT.slice(0,2)],n=>{n.back=wallH(236*D2R);n.clip='idle'},{pace:1.0})}
// 2:00. The terrace again; the fog has filled everything below; the map
let MAP_ON=false,MAP_GO=false;
async function theMap(){MAP_ON=true;cine=true;S.time.advanceTo('02:00');
 // skip-onfoot: the map is a cutscene; skipped, the map is in his hand and she is in her car with its lamps on
 const c=CARS.by.marina,cs=CUT('map',()=>{walkNow();const R_=RIDES.find(r=>r.n===M_);if(R_)rideNow(R_);else if(MAP_GO&&!M_.off){Object.assign(M_,{route:null,then:null,off:1});c.tail=1;cs.end()}});walkTo(ESPOT[0],ESPOT[1],()=>{},4);await wait(1.0);sim=null;player.h=wallH(228*D2R);cine=false;
 await talk('sun-the-map',[M_],{stay:1,shot:(s,h)=>overShoulder(s,h),cue(c,l,skipped){if(c!=='the-map')return;const m=M_;MAPH=grip(m,SHEETG,{});
  m.reach=[{side:'R',at:()=>{const H=headOf(player);return [(m.x+player.x)/2,(m.y+player.y)/2,H[2]-.4]},t0:clock,up:.6,hold:1.2,down:.5}];
  S.after(skipped?0:1000,()=>{ungrip(MAPH);MAPH=grip(player,SHEETG,{hand:'L'})});hold=1;T.look(overShoulder(m,player),1.0)}});
 // "There. Now there's nobody.": the shot over the rail, down into the fog (played on her first line; see mapLine)
 disperse(null,face(player.x,player.y,CARS.by.eli.x,CARS.by.eli.y));
 objective('Your car \u00b7 the long way home');
 // she goes down to her car and gets in; her lamps come on
 const sp=doorWaitPt(c),st=STEPPTS().reverse();
 if(cs.skipped){Object.assign(M_,{route:null,then:null,off:1});c.tail=1;cs.end();return}MAP_GO=true;   // motion-entry: to behind her door's sweep (ride opens it, then she steps in)

 go(M_,[pol(7.7,AD-.3).slice(0,2),...st,[c.x+1.45,c.y+2.6],sp],n=>{ride(n,c,false,()=>{c.tail=1;CARS.by.marina.tail=1;cs.end()})},{pace:1.1})}
// her first line at two: the camera goes over the rail to the fog, the city's glow under it (south-east, across the strait)
function mapLine(i){if(i!==0)return false;T.look({eye:[...pol(8.7,252*D2R,2.0)],at:[...pol(90,270*D2R,-9)],fov:1.1},2.0);return true}   // over the rail on the south side, down into the fog; the bridge's towers and the city's glow under it to the left, across the strait
// he gets into his car; she pulls out first, through the gate; he follows: the road home (../routes/pisces, long-way-home)
let LEFT=false,OUT_=null;
function leave(){cine=true;LEFT=true;const e=CARS.by.eli,c=CARS.by.marina;if(ESSAYH){ungrip(ESSAYH);ESSAYH=null}if(MAPH){ungrip(MAPH);MAPH=null}
 // skip-onfoot: skipped, he is in his car and the road home comes at once (the same join)
 let gone=false;const next=()=>{if(gone)return;gone=true;cs.end();Object.assign(S.join,{focus:[.5,.56],push:1.25,secs:3});S.goal()};
 const cs=CUT('leave',()=>{const R_=RIDES.find(r=>r.n===player);if(R_)rideNow(R_);else next()});
 T.begin(follow());T.look({eye:[e.x+3.2,e.y+3.4,1.6],at:[e.x-.5,e.y-1,.9],fov:.85},1.6);
 ride(player,e,false,()=>{OUT_={t:0,x0:c.x,y0:c.y};T.look({eye:[e.x+1.4,e.y+5.5,1.45],at:[GATE[0],GATE[1]-6,.6],fov:.75},2.2);
  if(cs.skipped)next();else wait(5.2).then(next)})}
// she drives out ahead of him: forward to the gate and through it
// motion-cars: she drives it out as a car (../routes/shared/carpath.js, in a frame of y along and x across, so its heading is the lot's h) on the
// same curve to the same place past the gate (the Bezier's points), but off from its own heading (the curve's first direction is 20 degrees
// off the bay's, and the car used to turn that on the first frame), its heading only ever from where it rolls, no more than 4.6 m/s, braking
// gently to the stop; the body on its springs. One baked mesh, so no wheels turned or rolled
function driveStep(dt){if(!OUT_)return;const c=CARS.by.marina;OUT_.t+=dt;
 if(!OUT_.M){const P0=[OUT_.x0,OUT_.y0],P1=[OUT_.x0+2.5,OUT_.y0-7],P2=[GATE[0],GATE[1]+1],P3=[GATE[0]+1.2,GATE[1]-4],B=(t_)=>{const s=1-t_;return [0,1].map(i=>s*s*s*P0[i]+3*s*s*t_*P1[i]+3*s*t_*t_*P2[i]+t_*t_*t_*P3[i])};
  const pts=[0,.35,.6,.8,1].map(B).map(p=>[p[1],p[0]]),e=B(1),f=B(.98);
  OUT_.M=CARPATH.manoeuvre([{pts,top:4.6,acc:1.8,hard:2.2,lat:2.4,end:atan2(e[0]-f[0],e[1]-f[1])}],{s:P0[1],x:P0[0],a:c.h,v:0,odo:0},{wb:2.5});
  OUT_.B={py:-.2,pz:.32};const g0=Object.getOwnPropertyDescriptor(c,'M').get;Object.defineProperty(c,'M',{configurable:true,get(){const m=g0.call(this);return this.body?mmul(m,this.body):m}})}
 const Q=CARPATH.step(OUT_.M,dt);c.x=Q.x;c.y=Q.s;c.h=Q.a;c.v=Q.v;c.body=CARPATH.body(OUT_.B,dt,{acc:Q.acc,lat:Q.lat,idle:Q.done?1:0})}
// ---------- each frame ----------
const HIDE=new Set();
function occluders(){HIDE.clear();if(!T.on||!T.cam)return;const e=T.cam.eye;for(const c of chars){if(c.off)continue;if(hypot(c.x-e[0],c.y-e[1])<.6&&abs(c.z+1-e[2])<1.2)HIDE.add(c)}}
function story(dt){lights(dt);rideStep(dt);eliStep(dt);railStep(dt);lapseStep(dt);T.step(dt);driveStep(dt);CARS.step(dt);occluders();
 if(PLANE.on)PLANE.t+=dt;
 if(!S||!S.mission||!S.mission.here)return;
 const st=S.mission.step();if(st&&st.id!==step)enter(st.id);
 // motion-player (as Beaumont): she looks at whoever speaks with the head and a little of the chest (c.heed); her body turns only past that, capped and stepping.
 // Eli turns at his standing rate (STEER.face), stepping
 if(ring&&ring.say&&!sim){const face_=(c,q,k)=>{if(c===player||!q||q===c)return;c.heed=q;if(!c.route&&!c.seated)NPC.face(c,q,dt,{dead:k>5?.25:.45})};for(const c of ring.who)face_(c,c===ring.say?ring.hear:ring.say,c===ring.say?6:3.5);
  if(!player.sitting&&!player.route){const q=ring.say===player?ring.hear:ring.say;if(q&&q!==player)STEER.face(player,atan2(q.x-player.x,q.y-player.y),dt,5)}}
 if(busy()){showTip('');return}
 const inRoom=zoneOf(player.x,player.y)===ROOM;
 if(step==='observatory'){sandWait();
  if(!SANDWICH_ON&&COATHUNG&&inRoom&&near(M_,player,3.2)&&!M_.route){sandwich();return}
  if(said('sun-sandwich')&&!TERRACE_ON&&!M_.route&&near(M_,player,2.6)&&zoneOf(M_.x,M_.y)===OUT){terrace();return}}
 if(step==='essay'){
  if(said('sun-essay')&&ESSAY_P===2&&!MAP_ON&&!M_.route&&zoneOf(M_.x,M_.y)===OUT&&zoneOf(player.x,player.y)===OUT&&near(M_,player,2.8)){theMap();return}
  if(said('sun-the-map')&&!LEFT){const q=CARS.pt(CARS.by.eli,...CARS.INOUT.porsche.stand);if(hypot(player.x-q[0],player.y-q[1])<1.1&&M_.off){leave();return}}}
 const ch=nearChart();showTip(ch?'E \u00b7 look at the old chart':'')}
function nearChart(){if(said('sun-chart')||busy()||!S.mission.here)return false;if(step==='observatory'&&!said('sun-sandwich'))return false;if(zoneOf(M_.x,M_.y)!==ROOM||M_.route||M_.fast)return false;
 const d=hypot(player.x-CHARTAT[0],player.y-CHARTAT[1]);return d<1.9&&abs(angd(face(player.x,player.y,CHARTAT[0],CHARTAT[1]),player.h))<1.2}
function eliStep(dt){const p=player;
 if(p.slide){const s_=p.slide;s_.k=min(1,s_.k+dt/.7);const u=s_.k*s_.k*(3-2*s_.k);p.x=mix(s_.x0,s_.x1,u);p.y=mix(s_.y0,s_.y1,u);p.vx=p.vy=0;if(s_.k>=1){p.slide=null;if(s_.up){p.sitting=false;p.sitZ=undefined}}}
 if(p.sitting){const A=ELI.actor;p.z=p.sitZ??floorZ(p.x,p.y);A.update(dt,p.x,p.y,p.z,p.h);p.mouth=[0,0,0];return}
 ELI.step(dt,p)}
// ---------- boot ----------
function startStory(){if(!S)return;S.boot({manual:true,fadeIn:false});S.ui.fade(false,1);$('goal').textContent='';$('keys').textContent='';
 if(!S.mission.here){S.phone.enabled=false;return}
 $('title').style.display='none';state='play';clock=0;
 S.input.on('advance',()=>{if(nearChart())chart()});
 // the terrace's and the map's own pictures, by line (the words are the script's)
 const play0=S.dialogue.play.bind(S.dialogue);S.dialogue.play=(id,o={})=>{if(id==='sun-terrace'||id==='sun-the-map'){const f=o.onLine;o={...o,onLine(n,l,i,info){f&&f(n,l,i,info);if(info&&info.skipped)return;if(id==='sun-terrace'?terraceLine(i):mapLine(i))hold=0}}}return play0(id,o)};
 const day=()=>{$('place').lastChild.textContent=(/AM/.test(S.time.label())?'Monday':'Sunday')+' \u00b7 '+S.time.label()};
 const st=S.mission.step();day();if(st)enter(st.id,true);day();
 S.on&&S.on('time',day)}
