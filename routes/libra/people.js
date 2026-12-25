// ---------- LIBRA: the people on foot, the cars at the kerb, and the Porsche's door ----------
// From the game's cast (racekit/media/cast, made by castkit/race.py): Eli in black tie at the wheel (elitux) and on foot (x_eli), and the
// valet (valet: the Siberia's doorman's dark coat with Marcus's head, white gloves). RIDER.stand() in racekit/rider.js draws them.
// Positions are this road's metres (s along Beaumont Street, eastward; x to the right of it, south, towards the house and the bay). a: the way
// somebody faces, 0 along the street (east), π/2 into the house.
const H0=headingL(ML,A.kerb);
const inRect=(s,x,[s0,s1],[x0,x1],m=0)=>s>s0-m&&s<s1+m&&x<x0+m&&x>x1-m;
// how high the ground is over the road: the pavement, the four steps up to the porch, the landing, the hall floor
function zAt(s,x){if(x<ST.kerb-.06)return 0;if(x<ST.kerb+.06)return ST.kz*sm(ST.kerb-.06,ST.kerb+.06,x);
 if(abs(s-A.house)<1.62||x>8.6){const k=(x-6.97)/.32;if(k<=0)return ST.kz;const n=min(4,floor(k)+1),f=k-floor(k);return min(ST.floor,ST.kz+.17*(n-1+(n<4?sm(.82,1,f):1)))}
 return ST.kz}
const BLOCK=[];                                        // [s0,s1,x0,x1] (x0 > x1): things that stand in the way
function blocks(){
 BLOCK.length=0;const b=(s,x,ds,dx)=>BLOCK.push([s-ds,s+ds,x+dx,x-dx]),m=A.house;
 for(const e of [-1,1]){b(m+e*1.98,8.3,.34,.34);b(m+e*1.98,6.65,.27,.27);b(m+e*3.1,8.18,.33,.33);b(m+e*1.38,5.35,.08,.08)}
 // the street lanterns and the plane trees at the kerbs (../shared/heights.js)
 for(let s=A.street+6,i=0;s<A.turn+HTS.BEL.m-HTS.BEL.R;s+=17,i++){const e=i%2?1:-1;if(e>0&&abs(s-A.house)<9)continue;b(s,e*5.55,.2,.2)}
 for(let s=A.street+8;s<A.turn+HTS.BEL.m-HTS.BEL.R-3;s+=15.2)for(const e of [-1,1]){if(abs(s-A.house)<10)continue;b(s+(e>0?7.6:0),e*6.05,.55,.55)}
 for(const k in CARS){const c=CARS[k];if(c.show)b(c.s,c.x,2.45,.98)}
 for(const c of PARKED)if(c.s>A.house-78&&c.s<A.house+102)b(c.s,c.x,2.45,.98);
 if(typeof r!=='undefined'&&r&&r.v<.5&&r.s>A.house-78)b(r.s,r.x,2.3,.95)}
// where one can walk: the street between the cross street and the corner, the pavements, the steps; past the house fronts only in at number 13's door
function free(s,x,who){
 if(s<A.house-38||s>A.house+52||x<-8.6)return false;
 const m=A.house;
 if(x>8.55){if(abs(s-m)>1.3)return false;if(x>9.45&&(abs(s-m)>.8||DOOR.q<.85))return false;if(x>12.2)return false}
 else if(x>8.0&&abs(s-m)>1.55&&abs(s-m)<1.62)return false;
 for(const [s0,s1,x0,x1] of BLOCK)if(s>s0-.28&&s<s1+.28&&x<x0+.28&&x>x1-.28&&!(who&&who.s>s0-.28&&who.s<s1+.28&&who.x<x0+.28&&who.x>x1-.28))return false;
 for(const p of PEOPLE_ON)if(p!==who&&!p.hide&&!p.ghost&&hypot(p.s-s,p.x-x)<(who&&who.player?.48:.62)&&hypot(p.s-s,p.x-x)<hypot(p.s-who.s,p.x-who.x))return false;
 return true}
const PEOPLE_ON=[];
function person(model,s,x,a,o={}){const p=Object.assign({model,s,x,a,z:0,v:0,ph:{},w:{stand:1},want:'stand',face:[0,0],faceTo:[0,0],jaw:0,blink:0,next:2+hsh(s,x)*3,look:null,talk:0,go:null,speed:0,hide:false,lift:0},o);   // motion-npc: speed 0 = their own pace (npcPace)
 for(const k in RIDER.who[model]?RIDER.who[model].I.clips:{stand:1})p.ph[k]=hsh(s+k.length,x);PEOPLE_ON.push(p);return p}
const posOf=p=>at(p.s,p.x,zAt(p.s,p.x)+p.lift);
const headPos=p=>add(posOf(p),[0,0,1.6]);
function walkTo(p,pts,face,run=false){p.go={pts:pts.map(q=>q.slice()),face,run}}
const wrap=a=>atan2(sin(a),cos(a));
// motion-npc: the legs (walk and run weights, phase by distance, stepping turns, the stop) are npcLegs in ../shared/npcwalk.js
function clips(p,h,I){
 npcLegs(p,h,I,p.talk&&I.clips.talk?'talk':p.want,7);
 for(const k of ['stand','talk','sit'])if(I.clips[k])p.ph[k]=(p.ph[k]||0)+h/I.clips[k][2]}
function stepPerson(p,h,t){
 const I=RIDER.who[p.model]?RIDER.who[p.model].I:null;if(!I)return;
 let move=0;
 // motion-npc: a real speed (it speeds up, brakes, stops on the mark), eased and capped turns, a side step when blocked (../shared/npcwalk.js)
 if(p.go&&p.go.pts.length)move=npcGo(p,h,I);
 else if(p.aim!=null){const tg=typeof p.aim==='object'?atan2(p.aim.x-p.x,p.aim.s-p.s):p.aim;npcTurn(p,tg,h,NPCW.turn)}
 else npcCoast(p,h);
 p.v=move;clips(p,h,I);faceStep(p,h,t)}
// the head: to whoever speaks, else to whoever they talk to, else a little about
function faceStep(p,h,t){
 let f=[.06*sin(t*.4+p.s),.04+.03*sin(t*.31+p.x)];const L=p.look||(W.talking&&W.speaker!==p?W.speaker:null);
 if(L&&L!==p&&!L.hide){const a=L.pos?L.pos:headPos(L),b=headPos(p),d=sub(a,b);let y=atan2(d[0],d[1])-(H0+p.a);y=atan2(sin(y),cos(y));f=[clamp(y,-1.1,1.1),clamp(-atan2(d[2],hypot(d[0],d[1])),-.4,.5)]}
 if(p.faceTo)f=[f[0]+(p.faceTo[0]||0),f[1]+(p.faceTo[1]||0)];
 p.face=p.face.map((v,i)=>ease(v,f[i],3.4,h));
 p.next-=h;if(p.next<0)p.next=2+hsh(floor(t*3),p.s)*4;p.blink=max(pulse((p.next-.1)/.07),0);
 p.jaw=ease(p.jaw,p.talk?.05+.13*abs(sin(t*9.7)*.6+sin(t*14.3+1)*.4):0,16,h)}
// draws everyone on foot (called from folkInView in world.js, with the night's air): lit by the lamps they stand among, and by the Porsche's headlights
const NONE={I:{neck:[0,0,0]}};
function drawPeople(t,air){
 const H=at(r.s+1.9,r.x,.7),hh=heading(r.s)+r.yaw,lamps=r.v>.3||W.ph==='drive'||W.ph==='park'||W.ph==='out';
 for(const p of PEOPLE_ON){if(p.hide||!RIDER.who[p.model])continue;const o=posOf(p),e=sub(o,eye),d=hypot(...e);if(d>120||dot(e,fwd)<-2||abs(dot(e,right))>dot(e,fwd)*16/9/focus+2)continue;
  const k=floor(o[0]*2)+','+floor(o[1]*2);if(p.lk!==k){p.lk=k;p.L=sceneInfo.lightAt(add(o,[0,0,1.1])).map(v=>min(2.6,v*1.5+.04))}   // (a little more than the stone gets: faces read at night)
  const q=sub(o,H),go=q[0]*sin(hh)+q[1]*cos(hh),off=q[0]*cos(hh)-q[1]*sin(hh),cone=lamps&&go>1?sm(1,5,go)*(1-sm(18,46,go))*exp(-((off/(2.3+.2*go))**2)):0;
  const M=mm(tr(o),rz(-(H0+p.a))),mv=[];for(const k in p.w)if(p.w[k]>.01)mv.push([k,p.ph[k]||0,p.w[k]]);if(!mv.length)mv.push(['stand',0,1]);
  ACT.stand(p,M,air,{d,near:7,six:p.L,beam:[...H,.85*cone],moves:mv,head:p.face,jaw:p.jaw,blink:p.blink})}   // motion-acting: gestures, nods, glances, weight shift, reach (people/acting.js)
 gl.bindVertexArray(null)}

// ----- the Porsche's driver's door -----
// The 911 has no doors of its own: the bodywork is one piece and a door is only a shut line in it. The door is cut out along its lines here
// (the panel and the mirror from the bodywork, the door card from the interior, the side glass and its seal from the roof part) and, while it
// is open, drawn by itself, swung about its front edge. The same as ../cancer/people.js, for the red car only.
const DOORCUT={e911:{rear:z=>-.475,front:.605,lo:.27,card:.64,panel:t=>t.y>-.475&&t.y<.605&&t.My-t.my<.6&&t.z>.27&&t.z<1.0,pane:t=>abs(t.nx)>.5&&t.y>-.42&&t.y<.62,seal:[-.38,.56,.86],hx:.87}};
const RAWDOOR={p10:pts[10]&&Array.isArray(pts[10].s)?pts[10].s.slice():null,p12:pts[12]&&Array.isArray(pts[12].s)?pts[12].s.slice():null};
function split(b,[v,n,t],which,keep){const V=new DataView(b.buffer,b.byteOffset+v,18*n),ix=new Uint16Array(b.buffer.slice(b.byteOffset+v+18*n,b.byteOffset+v+18*n+2*t)),L=[[],[],[],[]];
 const g=(i,o)=>V.getInt16(i*18+o,true)/9000,T={};
 for(let i=0;i<t;i+=3){const A_=ix[i],B=ix[i+1],C=ix[i+2];T.x=(g(A_,0)+g(B,0)+g(C,0))/3;T.y=(g(A_,2)+g(B,2)+g(C,2))/3;T.z=(g(A_,4)+g(B,4)+g(C,4))/3;T.my=min(g(A_,2),g(B,2),g(C,2));T.My=max(g(A_,2),g(B,2),g(C,2));T.mz=max(g(A_,4),g(B,4),g(C,4));T.lz=min(g(A_,4),g(B,4),g(C,4));
  T.nx=(V.getInt8(A_*18+6)+V.getInt8(B*18+6)+V.getInt8(C*18+6))/381;if(keep&&!keep(T))continue;const k=which(T);L[0].push(A_,B,C);if(k!==2)L[k<0?2:k>0?3:1].push(A_,B,C)}
 const buf=l=>l.length?{vao:meshVao(b,v,n,new Uint16Array(l)),t:l.length}:null;return {all:buf(L[0]),body:buf(L[1]),L:buf(L[2]),R:buf(L[3])}}
function doorCut(k,b,p10,p12,p11){const D=DOORCUT[k],sd=(t,ok)=>ok?(t.x<0?-1:1):0;
 return {b10:split(b,p10,t=>sd(t,abs(t.x)>.5&&D.panel(t))),b12:split(b,p12,t=>abs(t.x)>D.card&&t.z>D.lo&&t.y>D.rear(t.z)&&t.y<D.front?t.my>D.rear(t.z)-.03&&t.My<D.front+.03?sd(t,1):2:0),
  s11:split(b,p11.s,t=>sd(t,abs(t.x)>.55&&t.y>D.seal[0]&&t.y<D.seal[1]&&t.z<D.seal[2])),g11:split(b,p11.g,t=>sd(t,D.pane(t)))}}
const doorMesh=(C,sd)=>({parts:[{p:-1,m:I,s:C.b10[sd]},{p:0,m:I,s:C.b12[sd]},{p:0,m:I,s:C.s11[sd],g:C.g11[sd]}].filter(q=>q.s||q.g).map(q=>({...q,s:q.s||null}))});
const DOOR3D={};let RAW=null,PARTS11=null,ROOFED=null;
function cabParts(){
 const o=data.parts?pts[11]:null;if(!RAW||!o)return;ROOFED={s:o.s,g:o.g};
 const P=JSON.parse(JSON.stringify(PARTS11)),red=RAWDOOR.p10&&RAWDOOR.p12?doorCut('e911',RAW,RAWDOOR.p10,RAWDOOR.p12,P):null;RAW=null;
 if(red)DOOR3D.red={C:red,L:doorMesh(red,'L'),R:doorMesh(red,'R')}}
const doorState=(max=.95)=>({L:0,R:0,toL:0,toR:0,max});
const RDOOR=doorState();
const anyOpen=D=>D&&(D.L>.002||D.R>.002);
function doorsStep(h){for(const k of ['L','R'])RDOOR[k]=clamp(RDOOR[k]+clamp(RDOOR['to'+k]-RDOOR[k],-h/.55,h/.55))}
function hinge(kind,sd,q,max){const D=DOORCUT[kind],x=(sd==='L'?-1:1)*D.hx;return mm(tr([x,D.front,0]),mm(rz((sd==='L'?-1:1)*max*sm(0,1,q)),tr([-x,-D.front,0])))}
function doorsOf(out,D,B,s,d){const M3=DOOR3D.red;if(!M3)return;for(const sd of ['L','R'])out.push({m:M3[sd],k:'car',s,M:mm(B,hinge('e911',sd,D[sd],D.max)),d,vis:1,paint:null,brake:0,steer:0,lean:0})}
// the rig while its door is open: the bodywork, the interior and the roof without the doors (doorsOf draws them)
function rigDoors(){if(!ROOFED||!DOOR3D.red)return;const o=pts[11],C=anyOpen(RDOOR)?DOOR3D.red.C:null;o.s=C?C.s11.body:ROOFED.s;o.g=C?C.g11.body:ROOFED.g;pts[10].s=C?C.b10.body:DOOR3D.red.C.b10.all;pts[12].s=C?C.b12.body:DOOR3D.red.C.b12.all}
// in and out: the player's car as the walkers reckon it
function carOf(){return {s:r.s,x:r.x,a:r.yaw,ah:r.yaw+heading(r.s)-H0,D:RDOOR,kind:'e911'}}
const carPt=(c,lx,ly)=>[c.s+ly*cos(c.a)-lx*sin(c.a),c.x+ly*sin(c.a)+lx*cos(c.a)];
const INOUT={e911:{stand:[-1.2,-.25],seat:[-.338,.167,-.125]}};
// motion-entry: one thing after another instead of a spin while sliding (as ../leo/doors.js): in, the back turned to the seat on the feet (the
// turn steps: npcLegs), back and down into it, the legs swung in; out (k 1 to .25): legs out, up, left in the gap facing out. R.until holds the
// ride at its start until the door is far enough open. doorWait: where to stand while a door swings (behind its sweep), doorHandle: its handle
const seatK=(k,out)=>{const turn=out?1:sm(0,.28,k),swing=sm(.7,1,k);return {m:sm(.25,.72,k),sit:sm(.22,.62,k),lift:sm(.32,.78,k),turn:turn-swing,feet:!out&&k<.3}};
const doorRear=D=>D.rear?D.rear(.6):D.seam?D.seam[Math.min(1,D.seam.length-1)][0]:-.475;
const doorWait=c=>{const D=DOORCUT[c.kind],S=INOUT[c.kind]||INOUT.e911;return carPt(c,S.stand[0]-.05,(D?doorRear(D):-.475)-.58)};
const doorHandle=c=>{const D=DOORCUT[c.kind];return carPt(c,-(D?D.hx:.9)-.05,(D?doorRear(D):-.475)+.07)};
const doorOpen=c=>!c.D||c.D.L>.75;
function rideStep(p,h){const R=p.ride;if(R.until&&!R.until())h=0;R.t+=h;const q=sm(0,1,R.t/R.dur),k=R.out?1-.75*q:q,c=R.c,S=INOUT[c.kind],[s0,x0]=carPt(c,...S.stand),[s1,x1]=carPt(c,S.seat[0],S.seat[1]);
 const g=seatK(k,R.out),a=c.ah-PI*.5*g.turn,I=RIDER.who[p.model]&&RIDER.who[p.model].I;
 p.s=mix(s0,s1,g.m);p.x=mix(x0,x1,g.m);p.lift=S.seat[2]*g.lift;p.v=0;p.go=null;p.jaw=0;p.blink=0;p.face=p.face.map(v=>v*.9);
 if(g.feet&&I&&h>0){p.om=wrap(a-p.a)/h;p.da=0;p.a=a;p.want='stand';clips(p,h,I)}else{p.a=a;p.om=0;p.w={stand:1-g.sit,sit:g.sit}}}

// ----- the cars at the kerb: the other guests' -----
// Tripp's car (the Regents' M6, the kit's silver V10 coupe as it is on the school page), Bianca's 2006 Maserati GranSport (the kit's front-engined
// grand tourer, oval mouth and tan hide, in Blu Mediterraneo: MASPAINT, the same on ../scorpio/story.js), the headmaster's Jaguar (the racing-green
// tourer). All at the north kerb, nose west on the map (a = 0, along Beaumont Street's metres). libra-build: the Porsche now stands nose east among
// them (it came up Lantern Street: drive.js), in the space between the M6 and the Jaguar
const MASPAINT=typeof paintFinish==='function'?paintFinish([.022,.042,.135],{flake:.55,size:1.6,pearl:[.07,.13,.34,.3],rims:'silver',chrome:true}):[.022,.042,.135];
const CARS={
 tripp:{mesh:'v10',s:A.kerb+7.4,x:3.95,a:0,show:1},
 bianca:{mesh:'gransport',paint:MASPAINT,s:A.kerb+13.9,x:3.95,a:0,show:1},
 pembroke:{mesh:'jaguar',paint:[.03,.11,.06],s:A.kerb-11,x:3.95,a:0,show:1}};   // libra-build: 11 m on (was 7.3): a space he can drive into nose first, and room for the turn at ten
// Bianca's car carries a badge and the other tourer does not (badge.js): the headmaster's Jaguar is CARMESH.jaguar, the same kit car without it.
function parkedInView(){const out=[],R=min(airAt(curS)[1],260);
 for(const k in CARS){const c=CARS[k];if(!c.show)continue;const m=CARMESH[c.mesh]||streetMesh(c.mesh);if(!m)continue;
  const q=at(c.s,c.x),M=mm(tr(q),rz(-heading(c.s)-c.a)),e=sub(q,eye),z=dot(e,fwd),d=hypot(...e);if(d>300||z<-6||abs(dot(e,right))>z*1.9/focus+7)continue;
  out.push({m,k:'car',s:c.s,M,d:max(z,1),vis:1,paint:c.paint||null,brake:0,steer:0,lean:0})}
 for(const c of PARKED){
  if(!c.M){const p=c.p||at(c.s,c.x),h=c.p?c.h:heading(c.s)+(c.turn||0);c.M=mm(tr(p),rz(-h));c.q=p}
  const e=sub(c.q,eye),z=dot(e,fwd);if(hypot(...e)>R||z<-4||abs(dot(e,right))>z*1.8/focus+6)continue;
  out.push({m:CARMESH[c.mesh],k:'car',s:c.s||0,M:c.M,d:z,vis:1,paint:c.paint===0?null:paintOf(c.paint||'black'),brake:0,steer:0,lean:0})}
 // the player's car, the kit's rig: its bodywork was placed just before (pose() in engine.js)
 if(anyOpen(RDOOR)&&pts[10].model)doorsOf(out,RDOOR,pts[10].model,r.s,3);
 return out}
