// ---------- CANCER: the people on foot, the cars standing about, and the cream car without its roof ----------
// Everybody is from the game's cast (racekit/media/cast, made by castkit/race.py): Eli, Charlie, Coralie and Tess as walkers (w_*: stand, talk,
// walk, run, sit, and some a pose of their own: carry, lie, hug), the guests on the deck from the day folk (d_*), and the drivers (eliday,
// charlieday, coralie) in the cars. RIDER.stand() in racekit/rider.js draws them.
const NOAIR=[0,0,0,0];
const H0=heading(0);                                   // the road's heading at the Solarium; it is straight there
// the walkable deck and parking, in the road's metres. zAt: how high the floor is over the road
const zAt=(s,x)=>x<=SOL.deck[0]?SOL.z:x<SOL.lot[1]?SOL.z*clamp((SOL.lot[1]+.1-x)/1.98):0;
const inRect=(s,x,[s0,s1],[x0,x1],m=0)=>s>s0-m&&s<s1+m&&x<x0+m&&x>x1-m;
const BLOCK=[];                                        // [s0,s1,x0,x1] (x0 > x1): things that stand in the way
function blocks(){
 BLOCK.length=0;const b=(s,x,ds,dx)=>BLOCK.push([s-ds,s+ds,x+dx,x-dx]);
 const [ps,px]=[SOL.pool.s,SOL.pool.x];BLOCK.push([ps[0]-.2,ps[1]+.2,px[0]+.2,px[1]-.2]);
 b(...SOL.grill,1.25,.75);b(...SOL.bucket,.3,.3);b(...SOL.cooler,1.0,.55);b(SOL.cooler[0]-1.8,SOL.cooler[1]+.6,.45,.35);
 for(const [s,x] of SOL.tables)b(s,x,1.25,1.25);
 if(typeof VSSS==='object')for(const [s,x,ds,dx] of VSSS.box)b(s,x,ds,dx);   // visual-sat-sun: the car park's new things (vss-sol.js)
 for(const [s,x] of SOL.loungers)b(s,x,.42,.98);
 for(const [s,x] of SOL.brellas)b(s,x,.15,.15);
 // the planters along the wall to the parking, the pool house and its counter
 BLOCK.push([SOL.s0,SOL.steps[0]-.3,SOL.deck[0],SOL.deck[0]-1.05],[SOL.steps[1]+.3,SOL.s1,SOL.deck[0],SOL.deck[0]-1.05]);
 BLOCK.push([SOL.house.s[0],SOL.house.s[1]+1,SOL.house.x[0]+1,SOL.house.x[1]]);
 // the sunroom, the olive trees, the side tables (places.js solDress)
 {const g=SOLDRESS.glass;BLOCK.push([g.s[0],g.s[1]+.1,g.x[0]+.1,g.x[1]-.1]);for(const [s,x] of SOLDRESS.olives)b(s,x,.65,.65);for(const [s,x] of SOLDRESS.sides)b(s,x,.3,.3)}
 for(const k in CARS){const c=CARS[k];if(c.show&&c.lot)b(c.s,c.x,.95,2.3)}
 if(typeof r!=='undefined'&&r&&r.v<.5&&inRect(r.s,r.x,[-55,24],[-6.9,-25.5]))b(r.s,r.x,.95,2.3);     // the player's car, standing
}
// can somebody stand here? who: the walker asking (the others are in the way of each other)
function free(s,x,who){
 const lot=inRect(s,x,[-55,24],[-6.9,-25.5]),steps=inRect(s,x,[SOL.steps[0]+.35,SOL.steps[1]-.35],[-25.4,-27.9]),deck=inRect(s,x,[SOL.s0+.4,SOL.s1-.4],[-27.7,-59]);
 if(!lot&&!steps&&!deck)return false;
 if(lot&&!steps&&!deck&&x<-25.3&&!(s>SOL.steps[0]&&s<SOL.steps[1]))return false;
 for(const [s0,s1,x0,x1] of BLOCK)if(s>s0-.3&&s<s1+.3&&x<x0+.3&&x>x1-.3)return false;
 for(const p of PEOPLE_ON)if(p!==who&&!p.hide&&!p.ghost&&hypot(p.s-s,p.x-x)<(who&&who.player?.42:.62)&&hypot(p.s-s,p.x-x)<hypot(p.s-who.s,p.x-who.x))return false;   // only stepping closer to somebody is stopped
 return true}
// one person on foot. a: the way they face, against the road (0 along it, -π/2 to the sea). w: the share of each move, eased
const PEOPLE_ON=[];
function person(model,s,x,a,o={}){const p=Object.assign({model,s,x,a,z:0,v:0,ph:{},w:{stand:1},want:'stand',face:[0,0],faceTo:[0,0],jaw:0,blink:0,next:2+hsh(s,x)*3,look:null,talk:0,go:null,speed:1.35,hide:false,lift:0},o);
 for(const k in RIDER.who[model]?RIDER.who[model].I.clips:{stand:1})p.ph[k]=hsh(s+k.length,x);PEOPLE_ON.push(p);return p}
const posOf=p=>at(p.s,p.x,(p.z0??zAt(p.s,p.x))+p.lift);
const headPos=p=>add(posOf(p),[0,0,p.w.lie>.5?.6:1.55]);
// to a place, along a list of points; then turn to face `face` (a direction) or a person
function walkTo(p,pts,face,run=false){p.go={pts:pts.map(q=>q.slice()),face,run};}
function stepPerson(p,h,t){
 const I=RIDER.who[p.model]?RIDER.who[p.model].I:null;if(!I)return;
 let move=0;
 if(p.go&&p.go.pts.length){const [ts,tx]=p.go.pts[0],ds=ts-p.s,dx=tx-p.x,d=hypot(ds,dx),sp=p.go.run?3.4:p.speed;
  if(d<.12){p.go.pts.shift();if(!p.go.pts.length){const f=p.go.face;p.go=null;if(f!=null)p.aim=typeof f==='number'?f:f}}
  else{const want=atan2(dx,ds);p.a+=wrap(want-p.a)*min(1,h*7);const k=clamp(cos(wrap(want-p.a))*1.2,0,1),st=min(d,sp*h*k);if(p.ghost||free(p.s+ds/d*st,p.x+dx/d*st,p)){p.s+=ds/d*st;p.x+=dx/d*st;move=st/h}else{p.wait=(p.wait||0)+h;if(p.wait>1.2){p.s+=ds/d*st;p.x+=dx/d*st;move=st/h}}}}
 else if(p.aim!=null){const tgt=typeof p.aim==='object'?atan2(p.aim.x-p.x,p.aim.s-p.s):p.aim;p.a+=wrap(tgt-p.a)*min(1,h*4)}
 p.v=ease(p.v,move,10,h);
 const run=p.go&&p.go.run,clip=p.v>.25?(run?'run':p.carry&&I.clips.carry?'carry':'walk'):p.want;
 for(const k in I.clips){const on=k===clip?1:0;p.w[k]=ease(p.w[k]||0,on,clip==='lie'||k==='lie'?3:7,h)}
 for(const k of ['walk','run','carry'])if(I.clips[k])p.ph[k]=(p.ph[k]||0)+h*(p.v>.25?p.v/(k==='run'?I.runstride||1.8:I.stride||1.05):0);
 for(const k of ['stand','talk','hug','sit','lie'])if(I.clips[k])p.ph[k]=(p.ph[k]||0)+h/I.clips[k][2];
 // the head: to whoever speaks, else to whoever they talk to, else a little about
 let f=[.06*sin(t*.4+p.s),.04+.03*sin(t*.31+p.x)];const L=p.look;
 if(L&&L!==p&&!L.hide){const a=headPos(L),b=headPos(p),d=sub(a,b);let y=atan2(d[0],d[1])-(H0+p.a);y=atan2(sin(y),cos(y));f=[clamp(y,-1.1,1.1),clamp(-atan2(d[2],hypot(d[0],d[1])),-.4,.5)]}
 if(p.faceTo)f=[f[0]+(p.faceTo[0]||0),f[1]+(p.faceTo[1]||0)];
 p.face=p.face.map((v,i)=>ease(v,f[i],3.4,h));
 p.next-=h;if(p.next<0)p.next=2+hsh(floor(t*3),p.s)*4;p.blink=p.sleep?1:max(pulse((p.next-.1)/.07),0);
 p.jaw=ease(p.jaw,p.talk?.05+.13*abs(sin(t*9.7)*.6+sin(t*14.3+1)*.4):0,16,h)}
const wrap=a=>atan2(sin(a),cos(a));
// ----- in and out of the cars -----
// By the driver's door: it opens; they turn their back to the seat and sit down into it, swing round to face ahead (the stand blends into the
// sit); it shuts, and the driver the kit draws at the wheel takes their place. Out is the same the other way round. getIn() and getOut() in story.js.
// the car: CARS[k], or 'me', the player's (the kit's r). ah: the way it faces in the walkers' own reckoning (drawPeople turns them by H0)
function carOf(k){if(k==='me')return {s:r.s,x:r.x,a:r.yaw,ah:r.yaw+heading(r.s)-H0,D:RDOOR,kind:'e911'};
 const c=CARS[k];c.doors=c.doors||doorState(k==='turbo'?.72:.95);return {s:c.s,x:c.x,a:c.a,ah:c.a+heading(c.s)-H0,D:c.doors,kind:c.mesh==='coupe'?'coupe':'e911'}}
// a point of the car in its own metres (x to its right, y ahead) as the road's s and x
const carPt=(c,lx,ly)=>[c.s+ly*cos(c.a)-lx*sin(c.a),c.x+ly*sin(c.a)+lx*cos(c.a)];
// where somebody stands to get in (behind the open door, by the gap), and where the walker's sit (castkit's Seated) puts them in the driver's seat: x, y, how high
const INOUT={e911:{stand:[-1.2,-.25],seat:[-.338,.167,-.125]},coupe:{stand:[-1.3,-.5],seat:[-.39,-.12,-.21]}};
// p.ride: {c: the car, t, dur, out}. k: 0 standing by the door, 1 in the seat
function rideStep(p,h){const R=p.ride;R.t+=h;const q=sm(0,1,R.t/R.dur),k=R.out?1-q:q,c=R.c,S=INOUT[c.kind],[s0,x0]=carPt(c,...S.stand),[s1,x1]=carPt(c,S.seat[0],S.seat[1]);
 const m=sm(.08,.8,k),sit=sm(.05,.5,k);
 p.s=mix(s0,s1,m);p.x=mix(x0,x1,m);p.a=c.ah-PI*.5*sin(PI*clamp(k/.9));p.lift=S.seat[2]*sm(.25,.85,k);
 p.w={stand:1-sit,sit};p.v=0;p.go=null;p.jaw=0;p.blink=0;p.face=p.face.map(v=>v*.9)}
// the guests on the deck: who, where, which way, what they do (stand or talk)
const GUESTS=[['d_w2',7.2,-41.6,-2.2,'talk'],['d_m2',5.0,-42.4,.9,'talk'],['d_w4',13.9,-47.3,-.6,'stand'],['d_m3',15.0,-44.8,2.5,'talk'],['d_w5',-27.1,-55.5,-1.6,'stand'],['d_m1',-6,-56.2,-1.57,'stand'],['d_m4',-13.3,-36.8,1.4,'talk'],['d_w1',-12.2,-38.6,-1.8,'talk'],['d_m5',2.4,-52.6,.3,'stand'],['d_w3',4.0,-51.5,-2.6,'talk']];
function guests(){for(const [m,s,x,a,c] of GUESTS)person(m,s,x,a,{want:c,guest:1})}
// draws everyone: on foot, and, for a shadow map S, as shadows only
function drawPeople(t,S){
 const see=(p,far)=>{const e=sub(p,eye),d=hypot(...e);if(d>far||!S&&(dot(e,fwd)<-2||abs(dot(e,right))>dot(e,fwd)*16/9/focus+2))return 0;return d||.01};
 for(const p of PEOPLE_ON){if(p.hide||!RIDER.who[p.model])continue;const o=posOf(p),d=see(o,S?min(70,S.half+14):170);if(!d)continue;
  const M=mm(tr(o),mm(rz(-(H0+p.a)),p.tilt?ry(p.tilt):I)),mv=[];for(const k in p.w)if(p.w[k]>.01)mv.push([k,p.ph[k]||0,p.w[k]]);if(!mv.length)mv.push(['stand',0,1]);
  ACT.stand(p,M,NOAIR,{d:S?99:max(d,p.guest?13:0),shade:S&&S.p,moves:mv,head:p.face,jaw:p.jaw,blink:p.blink})}   // motion-acting: gestures, nods, glances, weight shift, reach (people/acting.js)
 gl.bindVertexArray(null)}

// ----- the cars -----
// the 911 rig's part 11 is the roof, the glass, the seals and the wipers. Without the roof: the windscreen and its frame stay, the rest goes
let RAW=null,ROOFED=null,ROOFLESS=null;
// ----- the doors -----
// None of the cars has doors of its own: the bodywork is one piece and a door is only a shut line in it. So each door is cut out along its lines
// here (the panel and the mirror from the bodywork, the door card from the interior, the side glass and its seal from the roof part) and, while it
// is open, drawn by itself, swung about its front edge (doorsOf() below). With all its doors shut a car is drawn whole, as before.
// In a rig's own metres: x to the right, y ahead, z up. The driver sits on the left (x < 0). rear: the back edge of the door at a height z; front: its
// front edge, where it hinges (hx out from the middle); lo: its foot; panel: which of the bodywork is the door (on the coupe, cut on the lines
// of its even mesh, so that the edge is straight); card: how far out the door card in the interior is; pane: which glass is the door's; seal: its sill
const DOORCUT={
 e911:{rear:z=>-.475,front:.605,lo:.27,card:.64,panel:t=>t.y>-.475&&t.y<.605&&t.My-t.my<.6&&t.z>.27&&t.z<1.0,pane:t=>abs(t.nx)>.5&&t.y>-.42&&t.y<.62,seal:[-.38,.56,.86],hx:.87},
 coupe:{rear:z=>-.8,front:.54,lo:.31,card:.62,panel:t=>t.y>-.8&&t.y<.58&&t.My-t.my<.6&&t.z>.31&&t.z<1.06,pane:t=>abs(t.x)>.6&&t.y>-.56&&t.y<.64,seal:[-.53,.55,.95],hx:.93}};
// the parts as packed, kept before the kit turns them into buffers: the 911's bodywork (10) and interior (12), and Charlie's coupe whole
const RAWDOOR={p10:pts[10]&&Array.isArray(pts[10].s)?pts[10].s.slice():null,p12:pts[12]&&Array.isArray(pts[12].s)?pts[12].s.slice():null,coupe:data.models&&data.models.coupe&&data.models.coupe.bin||null};
// a part's triangles sorted by which(t): 0 the body, -1 the left door, 1 the right door (t: the middle x, y, z of the triangle, its lowest and highest y, highest and lowest z,
// the mean of its normals' x; 2: neither, it is left out while a door is open). keep(t) false leaves a triangle out altogether. Returns the whole, the body and each door as buffers
function split(b,[v,n,t],which,keep){const V=new DataView(b.buffer,b.byteOffset+v,18*n),ix=new Uint16Array(b.buffer.slice(b.byteOffset+v+18*n,b.byteOffset+v+18*n+2*t)),L=[[],[],[],[]];
 const g=(i,o)=>V.getInt16(i*18+o,true)/9000,T={};
 for(let i=0;i<t;i+=3){const A=ix[i],B=ix[i+1],C=ix[i+2];T.x=(g(A,0)+g(B,0)+g(C,0))/3;T.y=(g(A,2)+g(B,2)+g(C,2))/3;T.z=(g(A,4)+g(B,4)+g(C,4))/3;T.my=min(g(A,2),g(B,2),g(C,2));T.My=max(g(A,2),g(B,2),g(C,2));T.mz=max(g(A,4),g(B,4),g(C,4));T.lz=min(g(A,4),g(B,4),g(C,4));
  T.nx=(V.getInt8(A*18+6)+V.getInt8(B*18+6)+V.getInt8(C*18+6))/381;if(keep&&!keep(T))continue;const k=which(T);L[0].push(A,B,C);if(k!==2)L[k<0?2:k>0?3:1].push(A,B,C)}
 const buf=l=>l.length?{vao:meshVao(b,v,n,new Uint16Array(l)),t:l.length}:null;return {all:buf(L[0]),body:buf(L[1]),L:buf(L[2]),R:buf(L[3])}}
// the door cuts of one kind of car: k the shapes above, p10, p12, p11 the raw parts (bodywork, interior, roof and glass); keepS, keepG what of the roof stays
function doorCut(k,b,p10,p12,p11,keepS,keepG,same){const D=DOORCUT[k],sd=(t,ok)=>ok?(t.x<0?-1:1):0;
 return {b10:same?same.b10:split(b,p10,t=>sd(t,abs(t.x)>.5&&D.panel(t))),b12:same?same.b12:split(b,p12,t=>abs(t.x)>D.card&&t.z>D.lo&&t.y>D.rear(t.z)&&t.y<D.front?t.my>D.rear(t.z)-.03&&t.My<D.front+.03?sd(t,1):2:0),
  s11:split(b,p11.s,t=>sd(t,abs(t.x)>.55&&t.y>D.seal[0]&&t.y<D.seal[1]&&t.z<D.seal[2]),keepS),g11:split(b,p11.g,t=>sd(t,D.pane(t)),keepG)}}
// a door to draw by itself: its panel, its card, its glass. Placed by the matrix of the car's bodywork with the hinge's turn in it
const doorMesh=(C,sd)=>({parts:[{p:-1,m:I,s:C.b10[sd]},{p:0,m:I,s:C.b12[sd]},{p:0,m:I,s:C.s11[sd],g:C.g11[sd]}].filter(q=>q.s||q.g).map(q=>({...q,s:q.s||null}))});
const DOOR3D={};
function cabParts(){
 const o=data.parts?pts[11]:null;if(!RAW||!o)return;ROOFED={s:o.s,g:o.g};
 const P=JSON.parse(JSON.stringify(PARTS11));
 // without the roof: the windscreen and its frame stay, the roof, the rear window and the side glass go
 const keepS=t=>!(t.my<-.06||t.my<.1&&t.mz>1.0),keepG=t=>!(t.my<.02||abs(t.nx)>.55);
 const red=RAWDOOR.p10&&RAWDOOR.p12?doorCut('e911',RAW,RAWDOOR.p10,RAWDOOR.p12,P):null,cab=red?doorCut('e911',RAW,RAWDOOR.p10,RAWDOOR.p12,P,keepS,keepG,red):null;
 ROOFLESS=cab?{s:cab.s11.all,g:cab.g11.all}:(()=>{const c=split(RAW,P.s,()=>0,keepS),g=split(RAW,P.g,()=>0,keepG);return {s:c.all,g:g.all}})();RAW=null;
 const make=(roof,C)=>({parts:pts.slice(0,16).map((q,i)=>({p:q.p,m:i===0?I:q.rest,steer:i===4||i===8,spin:i===3||i===5||i===7||i===9,s:i===11?roof.s:C&&i===10?C.b10.body:C&&i===12?C.b12.body:q.s,g:i===11?roof.g:q.g})),wheelR:.318,seat:[0,0,0],head:CARMESH.e911.head,tail:CARMESH.e911.tail,len:0});
 CARMESH.red=make(ROOFED);CARMESH.cab=make(ROOFLESS);
 if(red){CARMESH.red_open=make({s:red.s11.body,g:red.g11.body},red);CARMESH.cab_open=make({s:cab.s11.body,g:cab.g11.body},cab);
  DOOR3D.red={C:red,L:doorMesh(red,'L'),R:doorMesh(red,'R')};DOOR3D.cab={C:cab,L:doorMesh(cab,'L'),R:doorMesh(cab,'R')}}
 // Charlie's coupe, from its own packed data
 const m=data.models&&data.models.coupe,cm=CARMESH.coupe;
 if(RAWDOOR.coupe&&m&&cm&&cm.parts&&m.parts[10]&&m.parts[12]&&m.parts[11]){const b=decode(RAWDOOR.coupe),C=doorCut('coupe',b,m.parts[10].s,m.parts[12].s,m.parts[11]);
  CARMESH.coupe_open={...cm,parts:cm.parts.map((q,i)=>i===10?{...q,s:C.b10.body}:i===12?{...q,s:C.b12.body}:i===11?{...q,s:C.s11.body,g:C.g11.body}:q)};DOOR3D.coupe={C,L:doorMesh(C,'L'),R:doorMesh(C,'R')}}
 RAWDOOR.coupe=null;KEYMESH=keyMesh()}
let PARTS11=null;
// how far each door is open (0 to 1; to: where it is going) and how far it goes (radians). The player's car is the kit's own rig: RDOOR
const doorState=(max=.95)=>({L:0,R:0,toL:0,toR:0,max});
const RDOOR=doorState();
const anyOpen=D=>D&&(D.L>.002||D.R>.002);
function doorsStep(h){for(const D of [RDOOR,...Object.values(CARS).map(c=>c.doors)])if(D)for(const k of ['L','R'])D[k]=clamp(D[k]+clamp(D['to'+k]-D[k],-h/.55,h/.55))}
// the hinge: about the door's front edge, the back of the door out from the car
function hinge(kind,sd,q,max){const D=DOORCUT[kind],x=(sd==='L'?-1:1)*D.hx;return mm(tr([x,D.front,0]),mm(rz((sd==='L'?-1:1)*max*sm(0,1,q)),tr([-x,-D.front,0])))}
// both doors of a car with one of them open (its body is drawn without either), as more cars for the kit to draw. B: the matrix of its bodywork
function doorsOf(out,mesh,D,B,paint,s,d){const kind=mesh==='coupe'?'coupe':'e911',M3=DOOR3D[mesh];if(!M3)return;
 for(const sd of ['L','R'])out.push({m:M3[sd],k:'car',s,M:mm(B,hinge(kind,sd,D[sd],D.max)),d,vis:1,paint,brake:0,steer:0,lean:0})}
// the player's rig while one of its doors is open: the bodywork, the interior and the roof without the doors (they are drawn by doorsOf)
function rigDoors(){if(!ROOFLESS)return;const o=pts[11],open=anyOpen(RDOOR)&&DOOR3D.red,C=open?DOOR3D[MINE==='cream'?'cab':'red'].C:null;
 const r=MINE==='cream'?ROOFLESS:ROOFED;o.s=C?C.s11.body:r.s;o.g=C?C.g11.body:r.g;
 if(DOOR3D.red){pts[10].s=C?C.b10.body:DOOR3D.red.C.b10.all;pts[12].s=C?C.b12.body:DOOR3D.red.C.b12.all}}
// the player's own car is the red one, or, from the race on, the cream one: the rig's roof comes off with it
let MINE='red';
function mine(which){MINE=which;rigDoors()}
// Coralie's key, thrown to Eli: a blade, a black head, a ring and the little silver tag. KEY: where it is (on), and how it turns
let KEYMESH=null;const KEY={on:0,p:[0,0,0],a:0,b:0};
function keyMesh(){const V=[],X=[];
 const box=(x0,y0,z0,x1,y1,z1,c,k)=>{const P=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]];
  for(const [f,n] of [[[0,3,2,1],[0,0,-1]],[[4,5,6,7],[0,0,1]],[[0,1,5,4],[0,-1,0]],[[2,3,7,6],[0,1,0]],[[1,2,6,5],[1,0,0]],[[3,0,4,7],[-1,0,0]]]){const b=V.length;for(const i of f)V.push([P[i],n,c,k]);X.push(b,b+1,b+2,b,b+2,b+3)}};
 box(-.009,0,-.003,.009,.075,.003,[205,205,198],2);box(-.016,-.04,-.007,.016,0,.007,[22,22,24],1);box(-.004,-.07,-.002,.004,-.04,.002,[190,190,185],2);
 box(-.022,-.1,-.0015,.022,-.065,.0015,[225,225,220],2);
 // (drawn half as large again as life, so that it reads at the distance the camera stands)
 const B=new Uint8Array(V.length*18),W=new DataView(B.buffer);
 V.forEach(([p,n,c,k],i)=>{for(let j=0;j<3;j++){W.setInt16(i*18+j*2,round(p[j]*1.6*9000),true);W.setInt8(i*18+6+j,round(n[j]*127));W.setUint8(i*18+14+j,c[j])}W.setUint8(i*18+17,k)});
 return {parts:[{p:-1,m:I,s:{vao:meshVao(B,0,V.length,new Uint16Array(X)),t:X.length}}]}}
const CREAM=[.84,.79,.62],TURBO=[.22,.38,.46];
// cars standing about: where (s, x, a against the road), shown or not; Charlie's coupe moves and has him in it while it does
const CARS={
 red:{mesh:'red',s:SOL.bay.red[0],x:SOL.bay.red[1],a:-PI/2,show:0,lot:1},
 charlie:{mesh:'coupe',s:SOL.bay.charlie[0],x:SOL.bay.charlie[1],a:-PI/2,show:1,lot:1},
 turbo:{mesh:'cab',paint:TURBO,s:SOL.bay.turbo[0],x:SOL.bay.turbo[1],a:-PI/2,show:1,lot:1},
 cream:{mesh:'cab',paint:CREAM,s:SOL.bay.cream[0],x:SOL.bay.cream[1],a:-PI/2,show:1,lot:1},
 g1:{mesh:'saloon',paint:[.78,.78,.75],s:-27.0,x:-22.9,a:-PI/2,show:1,lot:1},g2:{mesh:'offroad',paint:[.03,.2,.11],s:13.8,x:-22.9,a:-PI/2,show:1,lot:1},
 g3:{mesh:'saloon',paint:[.43,.42,.4],s:17.0,x:-22.9,a:-PI/2,show:1,lot:1},g4:{mesh:'offroad',paint:[.03,.03,.04],s:7.4,x:-22.9,a:-PI/2,show:1,lot:1}};
function parkedInView(){const out=[];for(const k in CARS){const c=CARS[k];if(!c.show)continue;const open=anyOpen(c.doors)&&CARMESH[c.mesh+'_open'];let m=CARMESH[c.mesh]||streetMesh(c.mesh);if(!m)continue;if(open)m=CARMESH[c.mesh+'_open'];
 const q=at(c.s,c.x,c.z||0),M=mm(tr(q),rz(-heading(c.s)-c.a)),e=sub(q,eye),z=dot(e,fwd),d=hypot(...e);if(d>300||z<-6||abs(dot(e,right))>z*1.9/focus+7)continue;
 const o={m,k:'car',s:c.roll??c.s,M,d:max(z,1),vis:1,paint:c.paint,brake:c.brake||0,steer:c.steer||0,lean:0};if(c.who){o.ph=1;o.who=c.who}out.push(o);
 if(open){const P=m.parts;doorsOf(out,c.mesh,c.doors,mm(mm(mm(M,P[0].m),P[1].m),P[10].m),c.paint,o.s,o.d)}}
 // the player's car, the kit's rig: its bodywork was placed just before (pose() in engine.js)
 if(anyOpen(RDOOR)&&pts[10].model)doorsOf(out,MINE==='cream'?'cab':'red',RDOOR,pts[10].model,MINE==='cream'?CREAM:null,r.s,3);
 if(KEY.on&&KEYMESH)out.push({m:KEYMESH,k:'car',s:0,M:mm(tr(KEY.p),mm(rz(KEY.a),rx(KEY.b))),d:3,vis:1,paint:null,brake:0,steer:0,lean:0});
 return out}
