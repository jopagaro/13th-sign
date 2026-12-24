// ---------- siberia-walkin (23 Dec): out of the 911 across from Siberia, over Kessler Street on foot, and in at the open steel door ----------
// The user: "can we make it so you actually walk inside instead of jump cut?". Friday run only (the story is on, #m=): the drive parks as before
// (ROUTE.park, the kit's swing round to the door); then, instead of the join from the kerb, Eli gets out of the car (its door opens: the cut of
// ../libra/people.js and ../virgo/people.js), walks across the street under the player's keys past the head of the queue, up to the lit door, and
// in over the threshold. The man on the door steps back to the top of the steps as he comes. The game's join (Sign13.join) is made just inside the
// door, on the picture siberia/ opens with (its door check, "Full."): Eli 1.4 m in, the doorman 1.1 m beyond him at the top of the steps, the camera
// over his right shoulder (siberia/siberia.js doorTalk: T.frame(doorman, player) at START). Opened alone, with ?test or in the road-story test
// (no RIDER there), none of this runs and the drive ends as it did.
// The people code is Libra's and Virgo's on this road: s along the road, x to the right of it, a the way somebody faces (0 along the road,
// PI/2 towards +x). Siberia is on the left (x < 0): its brick front at x = -(kerb + walk) = -12.5, the door at s = DOOR.
// Needs (files.txt, before this): ../shared/npcwalk ../shared/walker ../../opening/people/motion/motion ../shared/elimotion-data ../shared/elimotion
// ../../people/acting ../shared/npcbody. Nothing in them is changed.
const WK={
 front:-12.5,                                   // Siberia's brick front (landmarks.js siberiaDoor: lineX(DOOR,-1))
 hole:.85,                                      // half the door's width less a shoulder (the opening is 2.4 m)
 steps:-15.1,                                   // where the landing ends and the steps go down (2.6 m in)
 eli:[0,-13.9],                                 // where he stands for the join: 1.4 m in (siberia/scene.js START is 1.4 m inside its door, y -10.6 against CY -12)
 dm:[0,-15.0],                                  // the doorman at the top of the steps, 1.1 m beyond him (siberia: y -9.5), facing out
 dm0:[-.45,-13.0],                              // where the drive has him until then (landmarks.js: man('idle', D-.45, X-.5))
 // siberia/'s first picture (its T.cam at the door check), in his own metres: right, ahead, up from his feet. fov in degrees (0.82 rad)
 cam:{eye:[.6,-.8,1.743],at:[.2005,.1095,1.628],f:.82*180/PI},
 take:1.2,                                      // the drive's park runs this long (r.end) before the walk takes over
 walkSp:[1.35,3.2]                              // his walk and run on the pavement
};
// what is happening: drive (the kit's), out (getting out), walk (his), in (over the threshold), done (the join)
const W={ph:'drive',t:0,eli:null,dm:null,talking:false,busy:false,camA:0,camFrom:null,blend:1,lastCam:null,E:0,outT:0,car:null,args:null,act:null};
const WALKIN=()=>!testing&&typeof RIDER==='object'&&RIDER.who&&RIDER.who.w_elinight&&window.Sign13&&Sign13.mission&&Sign13.mission.here&&STORY;
const wkD=u=>DOOR+u;
// ----- time, as Libra's story: until() polls once per game step, on the game clock W.t -----
const WKQ=[];
function wkTick(){for(let i=0;i<WKQ.length;i++){const q=WKQ[i];let ok=false;try{ok=q.f()||W.t-q.t0>q.ms}catch(e){ok=true}if(ok){WKQ.splice(i--,1);q.res()}}}
const until=(f,ms)=>new Promise(res=>WKQ.push({f,ms:ms/1000,t0:W.t,res}));
const wait=ms=>until(()=>false,ms);
// ----- the ground and what stands on it -----
const wrap=a=>atan2(sin(a),cos(a));
// the pavement stands .16 over the road (world.js roadside: K); the landing inside the door is level with it
function zAt(s,x){const k=kerbE(s,x<0?-1:1),d=abs(x);return d<k-.02?0:d<k+.02?.16*sm(k-.02,k+.02,d):.16}
const BLOCK=[];                                       // [s0,s1,x0,x1] (x0 > x1): things that stand in the way
const lateral=(s,p)=>{const o=at(s,0),q=at(s,1);return (p[0]-o[0])*(q[0]-o[0])+(p[1]-o[1])*(q[1]-o[1])};
function blocks(){
 BLOCK.length=0;const b=(s,x,ds,dx)=>BLOCK.push([s-ds,s+ds,x+dx,x-dx]),D=DOOR,X=WK.front;
 // the rope: along the queue from u 1.4 to 11.9 at the front + 1.35, and the short one out from it at u -1.5 (landmarks.js siberiaDoor); the queue behind it
 BLOCK.push([D+1.25,D+12.7,X+1.45,X-.1]);b(D-1.5,X+1.78,.12,.5);
 // everyone who stands about (life.js man(): folk without a walk), but the man on the door, who is ours now
 for(const f of folk)if(!f.walk&&f.who!=='door'&&abs(f.s-D)<45)b(f.s,f.x,.26,.26);
 // what is parked (world.js parked(): props), his car and hers
 for(const p of props){if(abs(p.s-D)>45)continue;const x=lateral(p.s,[p.m[12],p.m[13]]);if(p.kind==='996')b(p.s,x,1.05,.42);else b(p.s,x,2.42,1)}
 if(r){b(r.s,r.x,2.3,.95);const o=r.o&&r.o[0];if(o)b(o.s,o.x,2.4,1)}}
// where one can walk: the street and both pavements outside Siberia, and in at its door
function free(s,x,who){
 if(abs(s-DOOR)>40||x>kerbE(s,1)+walk(s)-.3)return false;
 if(x<WK.front+.3){if(abs(s-DOOR)>WK.hole||x<WK.steps+.05)return false}
 for(const [s0,s1,x0,x1] of BLOCK)if(s>s0-.28&&s<s1+.28&&x<x0+.28&&x>x1-.28&&!(who&&who.s>s0-.28&&who.s<s1+.28&&who.x<x0+.28&&who.x>x1-.28))return false;
 for(const p of PEOPLE_ON)if(p!==who&&!p.hide&&!p.ghost&&!(who&&who.ghost)&&hypot(p.s-s,p.x-x)<(who&&who.player?.48:.62)&&hypot(p.s-s,p.x-x)<hypot(p.s-who.s,p.x-who.x))return false;
 return true}
// ----- the people (../virgo/people.js) -----
const PEOPLE_ON=[];
const hsh=(i,j=0)=>{const v=sin(i*127.1+j*311.7)*43758.5453;return v-floor(v)};   // ../shared/npcwalk.js asks for the page's hsh
function person(model,s,x,a,o={}){const p=Object.assign({model,s,x,a,z:0,v:0,ph:{},w:{stand:1},want:'stand',face:[0,0],faceTo:[0,0],jaw:0,blink:0,next:2+hsh(s,x)*3,look:null,talk:0,go:null,speed:0,hide:false,lift:0},o);
 for(const k in RIDER.who[model]?RIDER.who[model].I.clips:{stand:1})p.ph[k]=hsh(s+k.length,x);PEOPLE_ON.push(p);return p}
const posOf=p=>at(p.s,p.x,zAt(p.s,p.x)+(p.lift||0));
const headPos=p=>add(posOf(p),[0,0,1.6]);
function walkTo(p,pts,face,run=false){p.go={pts:pts.map(q=>q.slice()),face,run}}
function clips(p,h,I){npcLegs(p,h,I,p.talk&&I.clips.talk&&p.want==='stand'?'talk':p.want,7);for(const k of ['stand','talk','sit'])if(I.clips[k])p.ph[k]=(p.ph[k]||0)+h/I.clips[k][2]}
function stepPerson(p,h,t){
 const I=RIDER.who[p.model]?RIDER.who[p.model].I:null;if(!I)return;let move=0;
 if(p.go&&p.go.pts.length)move=npcGo(p,h,I);
 else if(p.aim!=null){const tg=typeof p.aim==='object'?atan2(p.aim.x-p.x,p.aim.s-p.s):p.aim;npcTurn(p,tg,h,NPCW.turn)}
 else npcCoast(p,h);
 p.v=move;clips(p,h,I);faceStep(p,h,t)}
function faceStep(p,h,t){
 let f=[.06*sin(t*.4+p.s),.04+.03*sin(t*.31+p.x)];const L=p.look;
 if(L&&L!==p&&!L.hide){const a=L.pos?L.pos:headPos(L),b=headPos(p),d=sub(a,b);let y=atan2(d[0],d[1])-(heading(p.s)+p.a);y=atan2(sin(y),cos(y));f=[clamp(y,-1.1,1.1),clamp(-atan2(d[2],hypot(d[0],d[1])),-.4,.5)]}
 p.face=p.face.map((v,i)=>ease(v,f[i],3.4,h));
 p.next-=h;if(p.next<0)p.next=2+hsh(floor(t*3),p.s)*4;p.blink=max(pulse((p.next-.1)/.07),0);
 p.jaw=ease(p.jaw,p.talk?.05+.13*abs(sin(t*9.7)*.6+sin(t*14.3+1)*.4):0,16,h)}
// out of the car he may still stand inside its outline: the nearest free spot (a few centimetres, never through the car)
function clear_(p){if(free(p.s,p.x,p))return;for(let d=.2;d<=1.5;d+=.1)for(let i=0;i<12;i++){const a=i*PI/6,s=p.s+cos(a)*d,x=p.x+sin(a)*d;if(free(s,x,p)){p.s=s;p.x=x;return}}}
// drawn with the pavement folk (life.js drawFolk, from drawEnvironment): lit from six sides by the street's own lights (life.js sixSides)
const NONE={I:{neck:[0,0,0]}};
function wkDraw(t){
 if(W.ph==='drive'||!PEOPLE_ON.length)return;const air=[fogNow.far,...fogNow.c],feet=[];
 for(const p of PEOPLE_ON){if(p.hide||!RIDER.who[p.model])continue;const o=posOf(p),e=sub(o,eye),d=hypot(...e);if(d>120||dot(e,fwd)<-2)continue;
  const k=floor(p.s*2)+','+floor(p.x*2);if(p.lk!==k){p.lk=k;p.L=sixSides(add(o,[0,0,1.1])).map(v=>.9*litKnee(v*1.1+.03))}   // walkin-cast: rolled off as the folk are (life.js litKnee), not clipped at 2.6; a shade under them, as his khaki is the palest thing on the street
  const kin=sm(WK.front+.4,WK.front-1.1,p.x),six=p.L.map((v,i)=>v*mix(1,[.72,.64,.54][i%3],kin));   // walkin-cast: in at the door the light on them goes down and warm, to the dim of siberia/'s first picture
  const M=mm(tr(o),rz(-(heading(p.s)+p.a))),mv=[];for(const c in p.w)if(p.w[c]>.01)mv.push([c,p.ph[c]||0,p.w[c]]);if(!mv.length)mv.push(['stand',0,1]);
  ACT.stand(p,M,air,{d,near:7,six,beam:[0,0,0,0],moves:mv,head:p.face,jaw:p.jaw,blink:p.blink});
  if(d<70&&!(p.lift>.05))feet.push([[o[0],o[1],o[2]+.013,0],[.44,0,0,.44]])}
 gl.bindVertexArray(null);if(feet.length)footShade(feet)}

// ----- the Porsche's driver's door (../virgo/people.js: the rig's door cut out along its shut lines and swung about its front edge) -----
const DOORCUT={e911:{rear:z=>-.475,front:.605,lo:.27,card:.64,panel:t=>t.y>-.475&&t.y<.605&&t.My-t.my<.6&&t.z>.27&&t.z<1.0,pane:t=>abs(t.nx)>.5&&t.y>-.42&&t.y<.62,seal:[-.38,.56,.86],hx:.87}};
const RAWDOOR=typeof pts!=='undefined'?{p10:pts[10]&&Array.isArray(pts[10].s)?pts[10].s.slice():null,p12:pts[12]&&Array.isArray(pts[12].s)?pts[12].s.slice():null}:{};
function wkSplit(b,[v,n,t],which,keep){const V=new DataView(b.buffer,b.byteOffset+v,18*n),ix=new Uint16Array(b.buffer.slice(b.byteOffset+v+18*n,b.byteOffset+v+18*n+2*t)),L=[[],[],[],[]];
 const g=(i,o)=>V.getInt16(i*18+o,true)/9000,T={};
 for(let i=0;i<t;i+=3){const A_=ix[i],B=ix[i+1],C=ix[i+2];T.x=(g(A_,0)+g(B,0)+g(C,0))/3;T.y=(g(A_,2)+g(B,2)+g(C,2))/3;T.z=(g(A_,4)+g(B,4)+g(C,4))/3;T.my=min(g(A_,2),g(B,2),g(C,2));T.My=max(g(A_,2),g(B,2),g(C,2));T.mz=max(g(A_,4),g(B,4),g(C,4));T.lz=min(g(A_,4),g(B,4),g(C,4));
  T.nx=(V.getInt8(A_*18+6)+V.getInt8(B*18+6)+V.getInt8(C*18+6))/381;if(keep&&!keep(T))continue;const k=which(T);L[0].push(A_,B,C);if(k!==2)L[k<0?2:k>0?3:1].push(A_,B,C)}
 const buf=l=>l.length?{vao:meshVao(b,v,n,new Uint16Array(l)),t:l.length}:null;return {all:buf(L[0]),body:buf(L[1]),L:buf(L[2]),R:buf(L[3])}}
function wkDoorCut(k,b,p10,p12,p11){const D=DOORCUT[k],sd=(t,ok)=>ok?(t.x<0?-1:1):0;
 return {b10:wkSplit(b,p10,t=>sd(t,abs(t.x)>.5&&D.panel(t))),b12:wkSplit(b,p12,t=>abs(t.x)>D.card&&t.z>D.lo&&t.y>D.rear(t.z)&&t.y<D.front?t.my>D.rear(t.z)-.03&&t.My<D.front+.03?sd(t,1):2:0),
  s11:wkSplit(b,p11.s,t=>sd(t,abs(t.x)>.55&&t.y>D.seal[0]&&t.y<D.seal[1]&&t.z<D.seal[2])),g11:wkSplit(b,p11.g,t=>sd(t,D.pane(t)))}}
const wkDoorMesh=(C,sd)=>({parts:[{p:-1,m:I,s:C.b10[sd]},{p:0,m:I,s:C.b12[sd]},{p:0,m:I,s:C.s11[sd],g:C.g11[sd]}].filter(q=>q.s||q.g).map(q=>({...q,s:q.s||null}))});
const DOOR3D={};let WKRAW=null,PARTS11=null,ROOFED=null;
function cabParts(){
 const o=data.parts?pts[11]:null;if(!WKRAW||!o)return;ROOFED={s:o.s,g:o.g};
 const P=JSON.parse(JSON.stringify(PARTS11)),red=RAWDOOR.p10&&RAWDOOR.p12?wkDoorCut('e911',WKRAW,RAWDOOR.p10,RAWDOOR.p12,P):null;WKRAW=null;
 if(red)DOOR3D.red={C:red,L:wkDoorMesh(red,'L'),R:wkDoorMesh(red,'R')}}
const RDOOR={L:0,R:0,toL:0,toR:0,max:.95};
const anyOpen=D=>D&&(D.L>.002||D.R>.002);
function doorsStep(h){for(const k of ['L','R'])RDOOR[k]=clamp(RDOOR[k]+clamp(RDOOR['to'+k]-RDOOR[k],-h/.55,h/.55))}
function wkHinge(sd,q,max){const D=DOORCUT.e911,x=(sd==='L'?-1:1)*D.hx;return mm(tr([x,D.front,0]),mm(rz((sd==='L'?-1:1)*max*sm(0,1,q)),tr([-x,-D.front,0])))}
function doorsOf(out,B,s,d){const M3=DOOR3D.red;if(!M3)return;for(const sd of ['L','R'])out.push({m:M3[sd],k:'car',s,M:mm(B,wkHinge(sd,RDOOR[sd],RDOOR.max)),d,vis:1,paint:null,brake:0,steer:0,lean:0})}
function rigDoors(){if(!ROOFED||!DOOR3D.red)return;const o=pts[11],C=anyOpen(RDOOR)?DOOR3D.red.C:null;o.s=C?C.s11.body:ROOFED.s;o.g=C?C.g11.body:ROOFED.g;pts[10].s=C?C.b10.body:DOOR3D.red.C.b10.all;pts[12].s=C?C.b12.body:DOOR3D.red.C.b12.all}
function carOf(){return {s:r.s,x:r.x,a:r.yaw||0,D:RDOOR,kind:'e911'}}
const carPt=(c,lx,ly)=>[c.s+ly*cos(c.a)-lx*sin(c.a),c.x+ly*sin(c.a)+lx*cos(c.a)];
const INOUT={e911:{stand:[-1.2,-.25],seat:[-.338,.167,-.125]}};
// out of the seat (../virgo/story.js rideStepPerson): legs out, up, left standing in the gap facing out; R.until holds it until the door is open
const seatK=(k,out)=>{const turn=out?1:sm(0,.28,k),swing=sm(.7,1,k);return {m:sm(.25,.72,k),sit:sm(.22,.62,k),lift:sm(.32,.78,k),turn:turn-swing,feet:!out&&k<.3}};
function rideStepPerson(p,h){const R=p.ride;if(R.until&&!R.until())h=0;R.t+=h;const q=sm(0,1,R.t/R.dur),k=R.out?1-.75*q:q,c=R.c,S_=INOUT[c.kind],[s0,x0]=carPt(c,...S_.stand),[s1,x1]=carPt(c,S_.seat[0],S_.seat[1]);
 const g=seatK(k,R.out),a=c.a-PI*.5*g.turn,I_=RIDER.who[p.model]&&RIDER.who[p.model].I;p.s=mix(s0,s1,g.m);p.x=mix(x0,x1,g.m);p.lift=S_.seat[2]*g.lift;p.v=0;p.go=null;p.jaw=0;
 if(g.feet&&I_&&h>0){p.om=wrap(a-p.a)/h;p.da=0;p.a=a;p.want='stand';clips(p,h,I_)}else{p.a=a;p.om=0;p.w={stand:1-g.sit,sit:g.sit}}}

// ----- the story -----
function wkBegin(){
 const S=Sign13;W.ph='out';W.outT=0;W.blend=1;W.car={s:r.s,x:r.x,yaw:r.yaw||0};FEAT.recover=false;
 if(!DOOR3D.red)cabParts();
 W.eli=person('w_elinight',r.s,r.x,r.yaw||0,{player:1,hide:1});
 // the man on the door: the drive's own stands at dm0 (life.js folk, who 'door'); he is taken over where he stands, in the same stand
 const f=folk.find(q=>q.who==='door');W.dm=person('f_door',wkD(WK.dm0[0]),WK.dm0[1],f?f.yaw:PI/2-.25,{speed:0});
 if(f){const I_=RIDER.who.f_door&&RIDER.who.f_door.I;if(I_)W.dm.ph.stand=clockNow/I_.clips.stand[2]+f.ph;f.s=-1e6}
 blocks();
 if(S.mission&&S.mission.objective)S.mission.objective('Go into Siberia');
 wkOut()}
async function wkOut(){
 const e=W.eli,c=carOf();W.busy=true;
 await wait(600);
 // he gets out: the door opens, he stands up out of the seat into the gap, steps clear, and the door is shut behind him
 Object.assign(e,{auto:1,ghost:1,aim:null,look:null,go:null,talk:0});e.ride={c,t:0,dur:1.9,out:1,until:()=>RDOOR.L>.75};rideStepPerson(e,0);e.ride.t=0;
 RDOOR.toL=1;await wait(250);RIDER.who.eli=NONE;e.hide=0;
 await until(()=>!e.ride||e.ride.t>=e.ride.dur,4500);e.ride=null;e.lift=0;e.w={stand:1};e.aim=null;
 walkTo(e,[carPt(c,INOUT.e911.stand[0]-.6,INOUT.e911.stand[1]-.2)],null);await until(()=>!e.go,2500);e.go=null;
 // the doorman steps back into the doorway, to the top of the steps, and faces the street
 walkTo(W.dm,[[wkD(WK.dm[0]+.15),WK.dm[1]+.6],[wkD(WK.dm[0]),WK.dm[1]]],PI/2);
 await wait(250);RDOOR.toL=0;e.ghost=0;blocks();clear_(e);e.auto=0;
 await until(()=>W.E+W.outT>=4.85,3000);   // the park's caption has gone
 // the keys are his: the camera comes round behind him, looking across the street at the door
 W.camA=atan2(WK.eli[1]-e.x,wkD(WK.eli[0])-e.s);W.camFrom={...W.lastCam};W.blend=0;W.ph='walk';W.busy=false;W.hintT=W.t;
 await wait(700);RDOOR.toL=0}
function walkIn(h){
 const p=W.eli,a=action;if(!p.go&&!p.auto)p.want='stand';
 return eliWalk(p,h,{f:(+a.gas||0)-(+a.brake||0),sd:(+a.right||0)-(+a.left||0),camA:W.camA,run:!!a.boost,hold:W.busy,sp:WK.walkSp})}
// at the door: over the threshold he is walked the last steps in, to where siberia/ has him, and the camera comes to its first picture
function doorWatch(){const e=W.eli;if(W.ph!=='walk'||W.busy)return;if(e.x<WK.front+.6&&abs(e.s-DOOR)<1.1)goIn()}
async function goIn(){
 const e=W.eli,S=Sign13;W.ph='in';W.busy=true;W.blend=0;W.inA=W.camA;W.inD=W.lastCam?hypot(W.lastCam.pos[0]-posOf(e)[0],W.lastCam.pos[1]-posOf(e)[1]):3.9;W.inF=W.lastCam?W.lastCam.f:44;
 const s=wkD(WK.eli[0]),x=WK.eli[1];e.speed=0;e.ghost=1;e.look=W.dm;W.dm.look=e;W.dm.aim=e;
 walkTo(e,[[mix(e.s,s,.6),WK.front-.2],[s,x]],-PI/2);
 await until(()=>!e.go,7000);e.s=s;e.x=x;e.aim=-PI/2;await until(()=>abs(wrap(e.a+PI/2))<.04&&W.blend>=1&&e.v<.05,4000);e.a=-PI/2;
 W.ph='done';await wait(200);
 const J=S.join;J.focus=[.42,.46];J.push=1.012;J.secs=1.2;
 depart()}   // road-story.js: the step's flags, then Sign13.goal() and the join to siberia/ (its door check)
function peopleStep(h){for(const p of PEOPLE_ON){if(p.hide)continue;if(p.ride){rideStepPerson(p,h);faceStep(p,h,W.t);continue}
 if(p===W.eli&&W.ph==='walk'&&!p.go&&!p.auto){const I_=RIDER.who[p.model].I;npcCoast(p,h);clips(p,h,I_);faceStep(p,h,W.t);continue}
 stepPerson(p,h,W.t)}}

// ----- the cameras -----
// the end of the kit's park (life.js: back along the kerb, turning across the street to Siberia), carried on by its own clock while he gets out
function outCam(){const A=W.args||[at(DOOR-12,4,2),at(DOOR,0,1),46],e=W.E+W.outT,q=sm(.25,3.4,e),k=.4*sin(q*PI);
 return {pos:add(lerp(A[0],at(DOOR-25,4.2,2.3),q),mul(acrossOf(DOOR-14),k)),look:lerp(A[1],at(DOOR+8,-8,1.8),q),f:mix(A[2],46,q)}}
// can the camera stand here
function open(s,x){if(abs(s-DOOR)>45||x>kerbE(s,1)+walk(s)-.2)return false;if(x<WK.front+.25&&(abs(s-DOOR)>1.05||x<WK.steps+.3))return false;
 for(const [s0,s1,x0,x1] of BLOCK)if(s>s0-.3&&s<s1+.3&&x<x0+.3&&x>x1-.3)return false;return true}
function walkCam(){
 const e=W.eli,run=action.boost&&e.v>2,gz=zAt(e.s,e.x);if(e.v>.3)W.camA+=wrap(e.a-W.camA)*camK(.97*(1+e.v*.6));
 const A_=W.camA,d=[cos(A_),sin(A_)];let D=run?4.4:3.9;for(;D>1.1;D-=.1){const cs=e.s-d[0]*D,cx=e.x-d[1]*D;if(open(cs,cx))break}D=camEase(e,d,D,open,{v:e.v});
 const cs=e.s-d[0]*D,cx=e.x-d[1]*D;return {pos:at(cs,cx,gz+1.85),look:at(e.s+d[0]*2.2,e.x+d[1]*2.2,gz+1.2),f:44}}
// siberia/'s first picture: over his right shoulder, the doorman beyond him (his metres: facing -x, his right is +s)
function lastCam(){const s=wkD(WK.eli[0]),x=WK.eli[1],z=zAt(s,x),C=WK.cam,P=v=>at(s+v[0],x-v[1],z+v[2]);return {pos:P(C.eye),look:P(C.at),f:C.f}}
// over the threshold: the camera stays at his back and closes in to siberia/'s offset as he goes, so it comes through the doorway behind him, never through the wall
function inCam(h){const e=W.eli,k=sm(0,1,W.blend),C=WK.cam;W.inA+=wrap(-PI/2-W.inA)*min(1,h*2.6);
 const f=[cos(W.inA),sin(W.inA)],rt=[-f[1],f[0]],z=zAt(e.s,e.x),P=v=>at(e.s+f[0]*v[1]+rt[0]*v[0],e.x+f[1]*v[1]+rt[1]*v[0],z+v[2]);
 return {pos:P(lerp([0,-W.inD,1.85],C.eye,k)),look:P(lerp([0,2.2,1.2],C.at,k)),f:mix(W.inF,C.f,k)}}
const posMix=(a,b,q)=>({pos:lerp(a.pos,b.pos,q),look:lerp(a.look,b.look,q),f:mix(a.f,b.f,q)});
const arcMix=(a,b,q)=>{const A_=sub(a.look,a.pos),B=sub(b.look,b.pos),ang=v=>atan2(v[1],v[0]),l=v=>hypot(v[0],v[1]),p=mix(atan2(A_[2],l(A_)),atan2(B[2],l(B)),q);let d=ang(B)-ang(A_);d=atan2(sin(d),cos(d));
 const y=ang(A_)+d*q,pos=lerp(a.pos,b.pos,q);return {pos,look:add(pos,[20*cos(y)*cos(p),20*sin(y)*cos(p),20*sin(p)]),f:mix(a.f,b.f,q)}};

// ----- over the picture: the park's caption going, the bars, where he is going -----
function wkHud(t){
 const box=document.querySelector('.s13');if(box)box.classList.toggle('racing',W.ph==='walk');
 const e=W.E+W.outT;
 if(W.ph==='out'&&e<4.85){parkCard(Object.assign({},r,{end:e}));return}   // the kit's own: its caption and the credit fade, its bars stay (no black: the join is on)
 const bars=W.ph==='out'||W.ph==='in'||W.ph==='done'?1:0;W.bars=W.bars===undefined?1:ease(W.bars,bars,4,1/60);const b=round(32*W.bars);if(b>0){fill(0,0,1280,b,'#020204');fill(0,720-b,1280,b,'#020204')}
 if(W.ph==='walk'){const q=sm(0,.8,W.t-(W.hintT||0));ctx.save();ctx.globalAlpha=q;ctx.shadowColor='#000a';ctx.shadowBlur=6;const left=hypot(W.eli.s-DOOR,W.eli.x-WK.front);
  txt('SIBERIA',46,50,'italic bold 24px Arial',pearl,'left',1);txt(left<2?'THE DOOR':round(left)+' m',47,86,'italic bold 22px Arial',gold);ctx.restore();
  const hq=W.t-(W.hintT||0);if(hq<8){ctx.save();ctx.globalAlpha=sm(.4,1.2,hq)*(1-sm(6.5,8,hq));ctx.shadowColor='#000c';ctx.shadowBlur=8;txt('WASD / ARROWS   WALK        SHIFT   RUN',640,690,'bold 13px Arial',pearl,'center',2);ctx.restore()}}}

// ----- the kit, told how the end of this page goes (setupRoute runs before the kit makes its buffers; road-story.js wraps over this at ready) -----
const setupRoute=()=>{
 if(data.parts&&pts[11]&&pts[11].s&&STORY&&!testing){PARTS11={s:pts[11].s.slice(),g:pts[11].g.slice()};WKRAW=decode(data.bin)}
 if(!STORY||testing)return;
 const step0=raceStep,cam0=camera,paint0=paint,sound0=soundTick,park0=parkedInView,folk0=drawFolk,pose0=pose;
 pose=(...a)=>{rigDoors();return pose0(...a)};
 parkedInView=()=>{const out=park0();if(W.ph!=='drive'&&anyOpen(RDOOR)&&pts[10].model)doorsOf(out,pts[10].model,r.s,3);return out};
 drawFolk=(s,t)=>{folk0(s,t);wkDraw(t)};
 raceStep=(r,h,a)=>{
  if(W.ph==='drive'){step0(r,h,a);
   if(r.end>=WK.take&&(r.v<.12||r.end>2.6)&&WALKIN()){W.E=r.end;wkBegin()}return}
  // the kit goes on behind it as at the end of the drive (traffic, Aria into her bay, the lights), with its car held where it parked;
  // r.end is put back to 0 after its step, so the kit takes the keys and never leaves on its own (main.js: depart at PARK.go)
  W.t+=h;wkTick();
  const C=W.car;r.end=W.E;step0(r,h,{});Object.assign(r,{s:C.s,x:C.x,yaw:C.yaw,v:0,vel:0,turn:0,brake:0});r.end=0;
  doorsStep(h);
  W.outT+=h;
  if(W.ph==='out'){peopleStep(h);return}
  if(W.blend<1)W.blend=min(1,W.blend+h/(W.ph==='in'?2.0:2.2));
  if(W.ph==='walk')walkIn(h);
  peopleStep(h);doorWatch()};
 camera=(...args)=>{
  const ph=W.ph;let v=null;
  if(ph==='drive'){W.args=[args[0].slice(),args[1].slice(),args[2]];W.lastCam={pos:args[0],look:args[1],f:args[2]};return cam0(...args)}
  if(ph==='out')v=outCam();
  else if(ph==='walk')v=walkCam();
  else if(ph==='in')v=inCam(1/60);
  else v=lastCam();
  if(ph==='walk'&&W.blend<1&&W.camFrom){const q=sm(0,1,W.blend);v=posMix(W.camFrom,v,q*q*(3-2*q))}
  W.lastCam=v;return cam0(v.pos,v.look,v.f,0,.05)};
 paint=(t,S=r,view=cam,mode='play',video=false)=>{
  if(W.ph==='drive'||mode!=='play')return paint0(t,S,view,mode,video);
  const F=take(t,S,view);ctx.clearRect(0,0,1280,720);lightFX(t,F);wkHud(t);if(paused)paint0(t,S,view,mode,video)};
 // the sound as the park left it: the music down, the engine off
 soundTick=()=>{if(W.ph==='drive')return sound0();const e=r.end;r.end=W.E;try{sound0()}finally{r.end=e}};
};
