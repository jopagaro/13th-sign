// ---------- VIRGO: the people on foot outside Altair, the Porsche's door, Vera's Ducati at the kerb ----------
// From the game's cast (racekit/media/cast, made by castkit/race.py): Eli in black tie with the bow tie off (w_eliopen), Vera in her riding jacket (w_vera),
// Alexander at the door (w_alexnight); at the wheel Eli is eliopen (elitux with the tie off). RIDER.stand() in racekit/rider.js draws them. The people code is Libra's
// (../libra/people.js) on this road: s along Marlowe Street, x to the right of it (Altair's side), a: the way somebody faces, 0 up the street, π/2 towards Altair.
const KZ=.16;                                       // the pavement over the road (roadside() in world.js)
// how high the ground is over the road: the kerb at 7.4 m each side, then the pavement; Altair's doorway is level with it
function zAt(s,x){const W=roadWide(s);return abs(x)<W-.02?0:abs(x)<W+.02?KZ*sm(W-.02,W+.02,abs(x)):KZ}
const BLOCK=[];                                     // [s0,s1,x0,x1] (x0 > x1): things that stand in the way
function blocks(){
 BLOCK.length=0;const b=(s,x,ds,dx)=>BLOCK.push([s-ds,s+ds,x+dx,x-dx]);
 for(const [s,x,m,c,t] of KERB)if(abs(s)<60){const a=(x<0?PI:0)+(t||0);if(m==='996')carBlock(b,s,x,a,1.05,.4);else carBlock(b,s,x,a,2.4,.98)}   // fix-clipping: the 996s stand turned on the pavement
 if(VB.parked)carBlock(b,VB.s,VB.x,VB.a||0,1.05,.4);
 // the kerb clutter (street.js): the hydrant, the two newspaper boxes, the bins; Altair's rope line (posts at .45 and 2 m off the face, 1.25 m either side of the door, the queue's rope to 3.4)
 b(-16,8.1,.22,.22);b(-23.7,8.3,.55,.25);b(40,-8.3,.25,.22);b(-30,-8.4,.38,.38);
 b(ALT.door+1.25,ALT.face-1.225,.06,.82);b(ALT.door-1.25,ALT.face-1.225,.06,.82);b(ALT.door+2.325,ALT.face-2,1.1,.06);
 for(let s=-144;s<60;s+=36)for(const e of [-1,1])b(s,e*8.15,.2,.2);        // the street lamps
 for(const v of [-2.35,2.35])b(ALT.door+v,ALT.face-.42,.34,.34);           // the cone trees at Altair's door
 if(typeof r!=='undefined'&&r)b(r.s,r.x,2.3,.95)}
// where one can walk: the street outside Altair, both pavements, Altair's doorway when its door is open
function free(s,x,who){
 if(s<-40||s>40||x<-11.5)return false;
 if(x>ALT.face-.1){if(abs(s-ALT.door)>1.4||x>ALT.face+1.2)return false}
 for(const [s0,s1,x0,x1] of BLOCK)if(s>s0-.28&&s<s1+.28&&x<x0+.28&&x>x1-.28&&!(who&&who.s>s0-.28&&who.s<s1+.28&&who.x<x0+.28&&who.x>x1-.28))return false;
 for(const p of PEOPLE_ON)if(p!==who&&!p.hide&&!p.ghost&&!(who&&who.ghost)&&hypot(p.s-s,p.x-x)<(who&&who.player?.48:.62)&&hypot(p.s-s,p.x-x)<hypot(p.s-who.s,p.x-who.x))return false;
 return true}
const PEOPLE_ON=[];
function person(model,s,x,a,o={}){const p=Object.assign({model,s,x,a,z:0,v:0,ph:{},w:{stand:1},want:'stand',face:[0,0],faceTo:[0,0],jaw:0,blink:0,next:2+hsh(s,x)*3,look:null,talk:0,go:null,speed:0,hide:false,lift:0},o);   // motion-npc: speed 0 = their own pace (npcPace)
 for(const k in RIDER.who[model]?RIDER.who[model].I.clips:{stand:1})p.ph[k]=hsh(s+k.length,x);PEOPLE_ON.push(p);return p}
const posOf=p=>at(p.s,p.x,zAt(p.s,p.x)+p.lift);
const headPos=p=>add(posOf(p),[0,0,p.sitting?1.25:1.6]);
function walkTo(p,pts,face,run=false){p.go={pts:pts.map(q=>q.slice()),face,run}}
const wrap=a=>atan2(sin(a),cos(a));
// motion-npc: the legs (walk and run weights, phase by distance, stepping turns, the stop) are npcLegs in ../shared/npcwalk.js
function clips(p,h,I){
 npcLegs(p,h,I,p.talk&&I.clips.talk&&p.want==='stand'?'talk':p.want,p.slow?2.2:7);
 for(const k of ['stand','talk','sit','hug'])if(I.clips[k])p.ph[k]=(p.ph[k]||0)+h/I.clips[k][2]*(k==='hug'?p.hugRate??1:1)}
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
 if(L&&L!==p&&!L.hide){const a=L.pos?L.pos:headPos(L),b=headPos(p),d=sub(a,b);let y=atan2(d[0],d[1])-(heading(p.s)+p.a);y=atan2(sin(y),cos(y));f=[clamp(y,-1.1,1.1),clamp(-atan2(d[2],hypot(d[0],d[1])),-.4,.5)]}
 if(p.faceTo)f=[f[0]+(p.faceTo[0]||0),f[1]+(p.faceTo[1]||0)];
 p.face=p.face.map((v,i)=>ease(v,f[i],3.4,h));
 p.next-=h;if(p.next<0)p.next=2+hsh(floor(t*3),p.s)*4;p.blink=max(pulse((p.next-.1)/.07),0);
 p.jaw=ease(p.jaw,p.talk?.05+.13*abs(sin(t*9.7)*.6+sin(t*14.3+1)*.4):0,16,h)}
// the light somebody stands in: the street lamps, Altair's blue, the hotel's windows (the beacons world.js lights the road with), from six sides
function sixAt(o,amb){
 const A=[0,0,0,0,0,0].map(()=>[0,0,0]);
 for(const l of beacons){if(!l.l||abs(l.s-o.s)>70)continue;const D=sub(l.p,o.p),r2=dot(D,D);if(r2>3600)continue;const a=l.l/(r2+9),n=unit(D);
  for(let i=0;i<3;i++){const k=n[i]>0?2*i:2*i+1,w=abs(n[i])*a;for(let j=0;j<3;j++)A[k][j]+=l.c[j]*w}}
 const out=[];for(let k=0;k<6;k++)for(let j=0;j<3;j++)out.push(min(2.6,A[k][j]*1.5+amb[j]*(k===4?.34:.22)+.03));return out}
const NONE={I:{neck:[0,0,0]}};
function drawPeople(t,air,amb){
 if(typeof W==='undefined'||!PEOPLE_ON.length)return;
 for(const p of PEOPLE_ON){if(p.hide||!RIDER.who[p.model])continue;const o=posOf(p),e=sub(o,eye),d=hypot(...e);if(d>120||dot(e,fwd)<-2)continue;
  const k=floor(p.s*2)+','+floor(p.x*2);if(p.lk!==k){p.lk=k;p.L=sixAt({s:p.s,p:add(o,[0,0,1.1])},amb)}
  const M=mm(tr(o),rz(-(heading(p.s)+p.a))),mv=[];for(const k in p.w)if(p.w[k]>.01)mv.push([k,p.ph[k]||0,p.w[k]]);if(!mv.length)mv.push(['stand',0,1]);
  RIDER.stand(p.model,M,air,{d,near:7,six:p.L,beam:[0,0,0,0],moves:mv,head:p.face,jaw:p.jaw,blink:p.blink})}
 gl.bindVertexArray(null)}

// ----- the Porsche's driver's door (../libra/people.js) -----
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
// the rig's door is cut before the kit turns the packed meshes into buffers (meshes() lets go of them)
const setupRoute=()=>{if(data.parts&&pts[11]&&pts[11].s){PARTS11={s:pts[11].s.slice(),g:pts[11].g.slice()};RAW=decode(data.bin)}};
function cabParts(){
 const o=data.parts?pts[11]:null;if(!RAW||!o)return;ROOFED={s:o.s,g:o.g};
 const P=JSON.parse(JSON.stringify(PARTS11)),red=RAWDOOR.p10&&RAWDOOR.p12?doorCut('e911',RAW,RAWDOOR.p10,RAWDOOR.p12,P):null;RAW=null;
 if(red)DOOR3D.red={C:red,L:doorMesh(red,'L'),R:doorMesh(red,'R')}}
const RDOOR={L:0,R:0,toL:0,toR:0,max:.95};
const anyOpen=D=>D&&(D.L>.002||D.R>.002);
function doorsStep(h){for(const k of ['L','R'])RDOOR[k]=clamp(RDOOR[k]+clamp(RDOOR['to'+k]-RDOOR[k],-h/.55,h/.55))}
function hinge(kind,sd,q,max){const D=DOORCUT[kind],x=(sd==='L'?-1:1)*D.hx;return mm(tr([x,D.front,0]),mm(rz((sd==='L'?-1:1)*max*sm(0,1,q)),tr([-x,-D.front,0])))}
function doorsOf(out,D,B,s,d){const M3=DOOR3D.red;if(!M3)return;for(const sd of ['L','R'])out.push({m:M3[sd],k:'car',s,M:mm(B,hinge('e911',sd,D[sd],D.max)),d,vis:1,paint:null,brake:0,steer:0,lean:0})}
function rigDoors(){if(!ROOFED||!DOOR3D.red)return;const o=pts[11],C=anyOpen(RDOOR)?DOOR3D.red.C:null;o.s=C?C.s11.body:ROOFED.s;o.g=C?C.g11.body:ROOFED.g;pts[10].s=C?C.b10.body:DOOR3D.red.C.b10.all;pts[12].s=C?C.b12.body:DOOR3D.red.C.b12.all}
function carOf(){return {s:r.s,x:r.x,a:r.yaw,D:RDOOR,kind:'e911'}}
const carPt=(c,lx,ly)=>[c.s+ly*cos(c.a)-lx*sin(c.a),c.x+ly*sin(c.a)+lx*cos(c.a)];
const INOUT={e911:{stand:[-1.2,-.25],seat:[-.36,.1,-.2]}};

// ----- Vera's Ducati at the kerb, and her helmet -----
// VB: the bike standing on its side stand behind the Porsche (her rider is then on foot). While she rides it the kit's opponent draws bike and rider.
const VB={parked:0,s:-4.45,x:5.85,a:0};
const HELMET={on:0,p:null,a:0};                      // her helmet: under her arm, on the hood, on the bike's seat (story.js rideStep)
function helmetQuads(Q){
 if(!HELMET.on||!HELMET.p)return;const [X,Y,Z]=HELMET.p,c=cos(HELMET.a),s=sin(HELMET.a),R=[.15,.17,.14];
 const P=(th,ph)=>{const x=R[0]*sin(th)*cos(ph),y=R[1]*sin(th)*sin(ph),z=R[2]*cos(th)*(cos(th)<0?.55:1);return [X+x*c+y*s,Y-x*s+y*c,Z+z]};
 const n=10,m=6;for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a0=i/n*TAU,a1=(i+1)/n*TAU,t0=j/m*PI*.82,t1=(j+1)/m*PI*.82,front=cos((a0+a1)/2-PI/2)>.45&&j>=2&&j<=3,band=j===4;
  Q(P(t0,a0),P(t0,a1),P(t1,a1),P(t1,a0),front?[.015,.017,.022]:band?[.55,.04,.03]:[.78,.74,.66],front?5:8)}}
