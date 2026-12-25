// ---------- transitions (24 Dec): out of Siberia's steel door, over Kessler Street on foot, and into the Porsche ----------
// The user: "prioritizing the seamless transitions getting rid of chop ... leaving car etc."; the lead named leaving Siberia at 3:15.
// siberia/ ends that step on Eli at the shut street door, the man on the door beside him, the camera over his right shoulder (siberia.js OUT).
// This page opens on the same picture: the landing inside the door is built to siberia/'s metres (landmarks.js LAND, siberiaLanding), the door
// leaf is drawn here so it can swing (WO.leaf). Then the door opens onto the street, he walks out, across to his car, opens its door and gets
// in (the cut and the seat of ../altair-to-siberia/walkin.js, the other way), Theo rides up out of the bike door, and the camera rises from
// behind him to the kit's own first picture of the grid; only then does the kit start (the fly-by, the talk on the grid, the lights).
// Friday run only (the story is on, #m=, this step): opened alone, with ?test or in the road-story test, the page starts as it always did.
// ESC (or X, Space, Enter) skips the walk: he is in the car, the door shut, and the fly-by starts.
// Needs (files.txt, before this): ../shared/npcwalk ../shared/walker ../../opening/people/motion/motion ../shared/elimotion-data ../shared/elimotion
// ../../people/acting ../shared/npcbody; ROUTE.walkers so pack.py packs Eli on foot (w_elinight) and the man on the door (f_door).
// Metres are the road's: s along it, x to its right; somebody's a is the way they face (0 along the road, PI/2 towards +x). Siberia is on the left.
const WO={on:false,state:'off',t:0,prev:0,direct:false,kit:null,cam:null,camYaw:PI/2,blend:0,from:null,last:null,open:0,theo0:0,seat:0,bars:0};
// siberia/'s metres (x across its corridor, y in from the street, z up from its basement floor) to this road's: its door is SIB_DOOR on Siberia's front
const sibAt=(x,y,z)=>at(SIB_DOOR+x,-(11.8+y+12),z-.85+LAND.z0);
// siberia.js OUT: Eli at the door, his metres x 0, y -11.15, facing out; its last picture; the man on the door where it has him at 3:15 (ASIDE, h -1.9)
const WOK={eli:[SIB_DOOR,-11.8-.85],dm:[SIB_DOOR+.93,-11.8-2.28],dmA:2.81,
 cam:{eye:[-.318,-8.264,2.779],at:[-.318,-12.145,2.37],f:.95*180/PI},
 hold:.35,swing:1.05,shut:2.4,open:1.75,                                          // a moment at the door, then it swings open (siberia.js DOOR: on its hinge at x -.52, out, to 1.75 rad)
 path:[[SIB_DOOR,-11.2],[SIB_DOOR-.4,-9.2],[-.45,3.8]],     // out over the threshold, onto the pavement, over the street to the gap by his door
 theo:[[-25.5,-11.4],[-25.2,-8.6],[-22.5,-5.6],[-14,-.6],[-5,2.6],[THEO.s,THEO.x]],theoT:7.2,
 rise:2.2};                                                // the camera's way up from behind him to the kit's first picture of the grid
const WOGO=()=>!testing&&/[#&]m=/.test(location.hash)&&typeof RIDER==='object'&&RIDER.who&&window.Sign13&&Sign13.mission&&Sign13.mission.here&&Sign13.mission.step()&&Sign13.mission.step().id==='race-home';

// ----- people (as ../altair-to-siberia/walkin.js; ../shared/npcwalk.js reads W, PEOPLE_ON, BLOCK, free, wrap) -----
const W={t:0,eli:null,dm:null};
const PEOPLE_ON=[],BLOCK=[];
const wrap=a=>atan2(sin(a),cos(a));
const free=()=>true;                                       // the way out is scripted and clear (npcwalk keeps him off the car and Theo)
function zAt(s,x){const k=roadWide(s),d=abs(x);return d<k-.02?0:d<k+.02?LAND.z0*sm(k-.02,k+.02,d):LAND.z0}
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
 p.jaw=ease(p.jaw,0,16,h)}
// what lights somebody, from six sides: the street's air and the lamps near them, as this road's walls are lit (world.js envPr), rolled off at the top
const woKnee=v=>v<=.7?v:.7+.35*(1-exp(-(v-.7)/.35));
function woSix(P,inside=woInside(P)){const amb=inside?WOAIR:AMBC[0],o=[];
 for(const n of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){const moon=inside?.8+.2*n[2]:.62+.3*n[2]+.3*max(0,-.44*n[0]+.35*n[1]+.82*n[2]);let L=[amb[0]*moon,amb[1]*moon,amb[2]*moon];
  for(const b of beacons){if(!b.l)continue;const D=sub(b.p,P),r2=dot(D,D);if(r2>3600)continue;const l=mul(D,1/sqrt(r2)),a=b.l/(r2+9)*max(.06,dot(n,l)*.9+.1)*(inside&&!woInside(b.p)?sm(.2,WOK.open,WO.open)*.2:1);L=add(L,mul(b.c,a))}
  L=L.map(v=>woKnee(v*(inside?1.8:.62)));if(!inside){const y=.3*L[0]+.55*L[1]+.15*L[2];L=L.map(v=>mix(y,v,WOOUT[1])*WOOUT[0])}
  o.push(...L.map((v,i)=>v*(inside?WOPPL[i]:1)))}
 return o}
// continuity (24 Dec): behind the door people are lit as siberia/ lights them at 3:15 (its last picture: Eli's sweater reads black, his chinos a dim warm
// stone, the man on the door's face in shadow); this page had them about three times as bright, so the sweater read navy. Measured on the join's pair.
// On the street a little less and less blue (WOOUT: strength, colour kept), so the sweater stays the near-black it was inside; and over the threshold
// the two lights are blended across a metre (woSix2), not switched, so he doesn't brighten in one step as he goes out
const WOPPL=[.42,.32,.27],WOOUT=[.62,.45];
function woSix2(P){const F=woFront(),d=sub(P,F.o),dep=dot(d,F.n),k=abs(dot(d,F.u))<LAND.w+.1?sm(-.6,.5,dep):0;
 if(k>=1)return woSix(P,true);if(k<=0)return woSix(P,false);const a=woSix(P,true),b=woSix(P,false);return a.map((v,i)=>mix(b[i],v,k))}
const NONE={I:{neck:[0,0,0]}};
// inside Siberia's front (behind the steel door): its plane and its opening, in the world's metres; a lamp's halo is seen through the opening only
const WOF={};function woFront(){if(!WOF.o){const o=at(SIB_DOOR,-11.8,0),i=at(SIB_DOOR,-12.8,0);WOF.o=o;WOF.n=unit(sub(i,o));WOF.u=unit(sub(at(SIB_DOOR+1,-11.8,0),o))}return WOF}
function woInside(P){const F=woFront(),d=sub(P,F.o);return dot(d,F.n)>.03&&abs(dot(d,F.u))<LAND.w+.1}
const woEye=()=>WO.last?WO.last.pos:eye;
function woSeen(p){if(!woLive())return true;const E=woEye(),a=woInside(E),b=woInside(p);if(a===b)return true;const F=woFront(),da=dot(sub(E,F.o),F.n),db=dot(sub(p,F.o),F.n);if(da*db>=0)return true;
 const k=da/(da-db),c=lerp(E,p,k),u=dot(sub(c,F.o),F.u),z=c[2]-F.o[2]-LAND.z0;return WO.open>.25&&u>-LAND.door.w&&u<LAND.door.w&&z>0&&z<LAND.door.h}
function woPeople(){
 if(!PEOPLE_ON.length)return;const air=[FOGD[0][1],...FOGC[0]];
 for(const p of PEOPLE_ON){if(p.hide||!RIDER.who[p.model])continue;const o=posOf(p),e=sub(o,eye),d=hypot(...e);if(d>120||dot(e,fwd)<-2)continue;
  const k=floor(p.s*4)+','+floor(p.x*4)+','+floor((p.lift||0)*4)+','+round(WO.open*4);if(p.lk!==k){p.lk=k;p.L0=woSix2(add(o,[0,0,1.1]))}p.L=p.L?p.L.map((v,i)=>mix(v,p.L0[i],.12)):p.L0.slice();   // continuity: eased, not stepped every half metre
  const M=mm(tr(o),rz(-(heading(p.s)+p.a))),mvs=[];for(const c in p.w)if(p.w[c]>.01)mvs.push([c,p.ph[c]||0,p.w[c]]);if(!mvs.length)mvs.push(['stand',0,1]);
  (typeof ACT==='object'&&ACT?ACT:RIDER).stand(p,M,air,{d,near:7,six:p.L,beam:[0,0,0,0],moves:mvs,head:p.face,jaw:p.jaw,blink:p.blink})}
 gl.bindVertexArray(null)}

// ----- the Porsche's driver's door (../altair-to-siberia/walkin.js, from ../virgo/people.js: the rig's door cut out along its shut lines and swung about its front edge) -----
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
const carOf=()=>({s:r.s,x:RT.startX,a:0,D:RDOOR,kind:'e911'});
const carPt=(c,lx,ly)=>[c.s+ly*cos(c.a)-lx*sin(c.a),c.x+ly*sin(c.a)+lx*cos(c.a)];
const INOUT={e911:{stand:[-1.2,-.25],seat:[-.338,.167,-.125]}};
// into the seat (walkin.js rideStepPerson, the other way): his back to the seat, down into it, the legs swung in; R.until holds it until the door is open
const seatK=(k,out)=>{const turn=out?1:sm(0,.28,k),swing=sm(.7,1,k);return {m:sm(.25,.72,k),sit:sm(.22,.62,k),lift:sm(.32,.78,k),turn:turn-swing,feet:!out&&k<.3}};
function rideStepPerson(p,h){const R=p.ride;if(R.until&&!R.until())h=0;R.t+=h;const q=sm(0,1,R.t/R.dur),k=R.out?1-.75*q:q,c=R.c,S_=INOUT[c.kind],[s0,x0]=carPt(c,...S_.stand),[s1,x1]=carPt(c,S_.seat[0],S_.seat[1]);
 const g=seatK(k,R.out),a=c.a-PI*.5*g.turn,I_=RIDER.who[p.model]&&RIDER.who[p.model].I;p.s=mix(s0,s1,g.m);p.x=mix(x0,x1,g.m);p.lift=S_.seat[2]*g.lift;p.v=0;p.go=null;p.jaw=0;
 if(g.feet&&I_&&h>0){p.om=wrap(a-p.a)/h;p.da=0;p.a=a;p.want='stand';clips(p,h,I_)}else{p.a=a;p.om=0;p.w={stand:1-g.sit,sit:g.sit}}}

// ----- Siberia's street door: the leaf, drawn every frame with this road's own surfaces (world.js envPr) so it can swing -----
// siberia/scene.js: 1.04 by 2.06, on its hinge at x -.52, painted steel, a wired window lit from inside, a kick plate, the push bar on the inside
let woLeafVao=null,woLeafBuf=null,woLeafN=0;
// continuity (24 Dec): its paint as siberia/'s last picture shows it, a dark grey-blue (LAND.leaf, [.08,.13,.42], was twice as bright and far bluer)
const WOLEAF=[.055,.065,.14];
function woLeaf(){
 const a=WO.open,P0=at(SIB_DOOR,-11.8,0),hd=heading(SIB_DOOR),D=LAND.door,z0=LAND.z0,f=[],ho=.045,hu=-D.w;
 const p=(o,u,z)=>{const du=u-hu,dO=o-ho,o2=ho+dO*cos(a)-du*sin(a),u2=hu+du*cos(a)+dO*sin(a),R=-o2;return [P0[0]+R*cos(hd)+u2*sin(hd),P0[1]-R*sin(hd)+u2*cos(hd),P0[2]+z]};
 const q=(A,B,C,E,c,k=5)=>{for(const [w,u,v] of [[A,0,0],[B,1,0],[C,1,1],[A,0,0],[C,1,1],[E,0,1]])f.push(w[0],w[1],w[2],u,v,c[0],c[1],c[2],k)};
 const box=(o0,o1,u0,u1,za,zb,c,k=5)=>{for(const o of [o0,o1])q(p(o,u0,zb),p(o,u1,zb),p(o,u1,za),p(o,u0,za),c,k);for(const u of [u0,u1])q(p(o0,u,zb),p(o1,u,zb),p(o1,u,za),p(o0,u,za),c,k);q(p(o0,u0,zb),p(o1,u0,zb),p(o1,u1,zb),p(o0,u1,zb),c,k);q(p(o0,u0,za),p(o1,u0,za),p(o1,u1,za),p(o0,u1,za),c,k)};
 // its inside face blue (siberia/'s), seen from the street darker (the street's lamps light it as they would never light it)
 const G_=[.17,.18,.19],F_=woFront(),oc=WO.last?dot(sub(WO.last.pos,F_.o),F_.n):1,BL=lerp(WOLEAF,[.02,.023,.034],sm(.5,.03,oc));   // continuity: done by the time the street's lamps light it (woInside, .03 in); from the street a dark grey steel (was [.03,.04,.09], which the lamp beside it lit a bright blue)
 box(.02,.07,-D.w,D.w,z0,z0+D.h,G_);q(p(.0705,-D.w,z0+D.h),p(.0705,D.w,z0+D.h),p(.0705,D.w,z0),p(.0705,-D.w,z0),BL);
 for(const o of [.0195,.0705])q(p(o,-.16,z0+1.76),p(o,.16,z0+1.76),p(o,.16,z0+1.42),p(o,-.16,z0+1.42),lerp([.95,.58,.26],[.035,.038,.045],sm(.1,.9,a)),7);   // continuity: the wired window's glow goes as the leaf swings out (it hung on the open leaf in the street as an orange block)
 for(const o of [.018,.072])q(p(o,-.5,z0+.28),p(o,.5,z0+.28),p(o,.5,z0),p(o,-.5,z0),[.2,.21,.23],5);
 box(.07,.13,-.44,.44,z0+1.0,z0+1.04,[.32,.33,.35]);box(-.06,.02,.34,.42,z0+.98,z0+1.06,[.3,.31,.33]);
 if(!woLeafVao){woLeafVao=gl.createVertexArray();gl.bindVertexArray(woLeafVao);woLeafBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,woLeafBuf);gl.bufferData(gl.ARRAY_BUFFER,f.length*4,gl.DYNAMIC_DRAW);
  attr(0,3,gl.FLOAT,36,0);attr(1,2,gl.FLOAT,36,12);attr(2,4,gl.FLOAT,36,20)}
 gl.bindVertexArray(woLeafVao);gl.bindBuffer(gl.ARRAY_BUFFER,woLeafBuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,new Float32Array(f));woLeafN=f.length/9;
 use(envPr,['road','forest','bark','signs','hall']);gl.drawArrays(gl.TRIANGLES,0,woLeafN);gl.bindVertexArray(null)}

// ----- the walk -----
// the lamps that light a frame (world.js picks the nearest 12 to this): round the camera while he walks, so the landing's own lamp is among them
const woMid=()=>woLive()&&WO.last?lerp(WO.last.pos,WO.last.look,.12):null;
const woLive=()=>WO.on&&WO.state!=='off'&&WO.state!=='done';
function woBegin(){
 WO.on=true;WO.state='hold';WO.t=0;W.t=0;FEAT.recover=false;
 W.eli=person('w_elinight',WOK.eli[0],WOK.eli[1],PI/2,{player:1,speed:1.5});   // a brisk walk: home, at 3:15
 if(RIDER.who.f_door)W.dm=person('f_door',WOK.dm[0],WOK.dm[1],WOK.dmA,{speed:0});
 WO.drv=RIDER.who.eli;if(WO.drv)RIDER.who.eli=NONE;
 WO.cam=woCam0()}
// the first picture, siberia/'s last: over his right shoulder at the shut door
function woCam0(){const C=WOK.cam;return {pos:sibAt(...C.eye),look:sibAt(...C.at),f:C.f}}
// then siberia/'s walking camera: behind him and a little to his right, 2.9 m back, looking a little down, turning after him as he turns
function woFollow(h){const e=W.eli,g=posOf(e),A=heading(e.s)+e.a;if(e.v>.3)WO.camYaw+=wrap(A-WO.camYaw)*min(1,h*1.6);
 const y=WO.camYaw,d=[sin(y)*cos(.1),cos(y)*cos(.1),-sin(.1)],t=[g[0],g[1],g[2]+1.52],o=.32,sx=d[1]*o,sy=-d[0]*o;
 return {pos:[t[0]-d[0]*2.9+sx,t[1]-d[1]*2.9+sy,t[2]-d[2]*2.9+.12],look:[t[0]+d[0]+sx,t[1]+d[1]+sy,t[2]+d[2]+.1],f:WOK.cam.f+4*sm(.3,1.6,e.v)}}
const woMix=(a,b,q)=>{const A_=sub(a.look,a.pos),B=sub(b.look,b.pos),ang=v=>atan2(v[1],v[0]),l=v=>hypot(v[0],v[1]),pt=mix(atan2(A_[2],l(A_)),atan2(B[2],l(B)),q);let d=ang(B)-ang(A_);d=atan2(sin(d),cos(d));
 const y=ang(A_)+d*q,pos=lerp(a.pos,b.pos,q);return {pos,look:add(pos,[20*cos(y)*cos(pt),20*sin(y)*cos(pt),20*sin(pt)]),f:mix(a.f,b.f,q)}};
function woStep(h){
 W.t+=h;doorsStep(h);const e=W.eli,st=WO.state;
 if(st!=='hold')WO.t+=h;
 if(st==='open'){WO.open=WOK.open*sm(WOK.hold,WOK.hold+WOK.swing,WO.t);if(WO.t>WOK.hold+.5&&!e.go){walkTo(e,WOK.path,null);WO.state='walk';WO.theo0=WO.t+.6;if(W.dm)W.dm.look=e}}

 else if(st==='walk'){if(!DOOR3D.red&&WKRAW&&WO.t>1)cabParts();const F=woFront(),o=WO.last?dot(sub(WO.last.pos,F.o),F.n):1;if(o<-1.4&&!WO.out)WO.out=WO.t;WO.open=WO.out?WOK.open*(1-sm(0,WOK.shut,WO.t-WO.out)):WOK.open;   // the camera out on the pavement too: the door swings shut behind them (siberia/'s closes itself)
  if(!e.go){const c=carOf(),S_=INOUT.e911.stand;walkTo(e,[carPt(c,...S_)],0);WO.state='near'}}
 else if(st==='near'){if(!e.go&&abs(wrap(e.a))<.08){e.a=0;const c=carOf();e.ride={c,t:0,dur:1.9,out:0,until:()=>RDOOR.L>.75};RDOOR.toL=1;WO.state='in';WO.from=WO.last;WO.blend=0}}
 else if(st==='in'){WO.blend=min(1,WO.blend+h/WOK.rise);
  if(e.ride&&e.ride.t>=e.ride.dur&&!WO.seat){WO.seat=WO.t;RDOOR.toL=0}
  if(WO.seat&&RDOOR.L<.01&&WO.blend>=1)woDone()}
 for(const p of PEOPLE_ON){if(p.hide)continue;if(p.ride){rideStepPerson(p,h);faceStep(p,h,W.t);continue}stepPerson(p,h,W.t)}
 // the camera
 let v=st==='hold'||st==='open'?WO.cam:woFollow(h);
 if(st==='walk'||st==='near'){WO.blend=min(1,WO.blend+h/1.4);if(WO.blend<1)v=woMix(WO.cam,v,sm(0,1,WO.blend))}
 if(st==='in'&&WO.kit){const q=sm(0,1,WO.blend);v=woMix(WO.from||v,WO.kit,q*q*(3-2*q))}
 WO.last=v}
// the drawing kit may be absent (routes/road-story.test.cjs runs the story without it): then nothing below is wrapped
const WO_KIT=typeof mist==='function'&&typeof fill==='function'&&typeof start==='function'&&typeof drawEnvironment==='function';
const WO_fill0=WO_KIT?fill:null;if(WO_KIT)fill=(x,y,w,h,c)=>{if(WO.state==='done'&&WO.walked&&x===0&&y===0&&w===1280&&h===720&&typeof c==='string'&&c.startsWith('rgba(0,0,0,')&&clock-RT.fly<.6)return;return WO_fill0(x,y,w,h,c)};
function woDone(){WO.walked=1;
 const e=W.eli;if(e){e.hide=1;e.ride=null}if(WO.drv)RIDER.who.eli=WO.drv;RDOOR.toL=0;RDOOR.L=0;WO.open=0;WO.state='done';FEAT.recover=true;
 WO_start0(WO.direct)}
function woSkip(){if(WO.state==='hold')return;WO.blend=1;woDone()}
// Theo: out of Siberia's bike door (KESSLER rollers[1]) and up beside the Porsche while Eli crosses; the kit then has him where it always does
function woTheo(){if(!woLive()||WO.state==='hold'||WO.state==='open')return WO.state==='hold'||WO.state==='open'?null:undefined;
 const L=WOK.theo,seg=[];let tot=0;for(let i=1;i<L.length;i++){const d=hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);seg.push(d);tot+=d}
 const u=clamp((WO.t-WO.theo0)/WOK.theoT),dd=tot*sm(0,1,u);
 let k=0,rest=dd;while(k<seg.length-1&&rest>seg[k]){rest-=seg[k];k++}const f_=seg[k]?rest/seg[k]:0,a=L[k],b=L[k+1],s=mix(a[0],b[0],f_),x=mix(a[1],b[1],f_),f=atan2(b[1]-a[1],b[0]-a[0])*(1-sm(.85,1,u)),v=u<1?tot/WOK.theoT*1.4*sm(0,.15,u)*(1-sm(.8,1,u)):0;
 return {d:dd,v,s,x,f,L:0,M:surface(s,x,f),brake:u>.8?.9:.12}}

// ----- the kit, told how this page starts (setupRoute runs before the kit makes its buffers; road-story.js wraps start over this) -----
const WO_mist0=WO_KIT?mist:null;if(WO_KIT)mist=(p,...a)=>woSeen(p)?WO_mist0(p,...a):undefined;
const [WO_start0,WO_loop0,WO_env0,WO_park0,WO_pose0,WO_theo0,WO_cam0]=WO_KIT?[start,loop,drawEnvironment,parkedInView,pose,theoAt,camera]:[];
// the car's door is cut from the bin the kit decodes for its meshes (engine.js meshes(), which then lets it go): kept from that one decode, not
// decoded twice while the page is built (in the app, out of sight, while the page before plays); cut 1 s into the walk (cabParts)
const setupRoute=()=>{if(WOGO()&&RIDER.who.w_elinight){if(data.parts&&pts[11]&&pts[11].s){PARTS11={s:pts[11].s.slice(),g:pts[11].g.slice()};const d0=decode,bin=data.bin;decode=x=>{const b=d0(x);if(x===bin){WKRAW=b;decode=d0}return b}}WO.go=true}};
if(WO_KIT)start=(d=false)=>{if(WO.go&&WO.state==='off')woBegin();if(woLive()){if(WO.state==='hold'){WO.state='open';WO.t=0;WO.direct=d}else woSkip();return}return WO_start0(d)};
if(WO_KIT)loop=ms=>{
 if(WO.go&&WO.state==='off')woBegin();
 if(!woLive())return WO_loop0(ms);
 const h=clamp((ms-(WO.prev||ms))*.001,0,.05);WO.prev=ms;woStep(h);
 const F=take(RT.fly,r,cam);ctx.clearRect(0,0,1280,720);lightFX(RT.fly,F);woHud();
 requestAnimationFrame(loop)};
if(WO_KIT)camera=(p,l,f,b=0,n=.045)=>{if(!woLive()||!WO.last){return WO_cam0(p,l,f,b,n)}WO.kit={pos:p.slice(),look:l.slice(),f};const v=WO.last;return WO_cam0(v.pos,v.look,v.f,0,.03)};
// seen from inside, the landing is lit by its own lamp: the street's lamps and its blue air are shut out by the walls (this road lights without
// shadows), and come in as the door opens
const WOAIR=[.3,.27,.27];
function woIndoors(on){const k=sm(.2,WOK.open,WO.open)*.2;
 if(on){WO.amb=AMBC[0].slice();AMBC[0]=lerp(WOAIR,WO.amb,k);WO.dim=[];for(const b of beacons)if(b.l&&abs(b.s-SIB_DOOR)<90&&!woInside(b.p)){WO.dim.push([b,b.l]);b.l*=k}}
 else{AMBC[0]=WO.amb;for(const [b,l] of WO.dim)b.l=l;WO.dim=null}}
// continuity (24 Dec): the leaf is drawn while the landing is still shut off from the street (it was drawn after, under the street's lamps at full: its
// inside face flashed bright blue as it swung open towards them, about half a second, while siberia/'s stays the dark painted steel of its last picture)
if(WO_KIT)drawEnvironment=(...a)=>{const IN=woLive()&&woInside(woEye());if(IN)woIndoors(1);try{WO_env0(...a);try{woLeaf()}catch(e){if(!WO.err){WO.err=1;console.error('walkout',e)}}}finally{if(IN)woIndoors(0)}try{if(woLive())woPeople()}catch(e){if(!WO.err){WO.err=1;console.error('walkout',e)}}};
if(WO_KIT)parkedInView=()=>{const out=WO_park0();if(woLive()&&anyOpen(RDOOR)&&pts[10].model)doorsOf(out,pts[10].model,r.s,3);return out};
if(WO_KIT)pose=(...a)=>{if(woLive())rigDoors();return WO_pose0(...a)};
if(WO_KIT)theoAt=t=>{const o=woTheo();return o===undefined?WO_theo0(t):o};
addEventListener('keydown',e=>{if(woLive()&&WO.state!=='hold'&&['Escape','KeyX','Space','Enter','NumpadEnter','KeyR'].includes(e.code)){e.stopImmediatePropagation();e.preventDefault();woSkip()}},true);
// over the picture: nothing at the door (siberia/'s last picture has nothing on it); the kit's bars come in as the camera rises to its own
function woHud(){const q=WO.state==='in'?sm(.4,1,WO.blend):0;WO.bars=q;const b=round(32*q);if(b>0){fill(0,0,1280,b,'#020204');fill(0,720-b,1280,b,'#020204')}
 if(WO.state!=='hold'){ctx.save();ctx.globalAlpha=.75*sm(0,.6,WO.t);txt('ESC   Skip',1232,700,'bold 12px Arial',pearl,'right',2);ctx.restore()}}
