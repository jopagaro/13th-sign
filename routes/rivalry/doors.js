// ---------- THE RIVALRY: the doors of the cars (../leo/doors.js, with Charlie's coupe added as ../cancer/people.js cuts it, along its own lines here) ----------
// As on the Solarium's lot (../cancer/people.js): none of the cars has doors of its own. The bodywork is one piece and a door is only a shut
// line in it, so each driver's door is cut out along its lines here (the panel and the mirror from the bodywork, the door card from the interior,
// the side glass and its seal from the roof part) and, while it is open, drawn by itself, swung about its front edge. With its doors shut a car is
// drawn whole, as before. getIn() and getOut() in story.js; the walkers sit down into the seat in rideStep(), onto a motorcycle in mountStep().
// In a car's own metres: x to the right, y ahead, z up. The driver sits on the left (x < 0). rear, front: the back and front edges of the door
// (it hinges at the front, hx out from the middle); lo: its foot; panel: which of the bodywork is the door; card: how far out the door card in the
// interior is; pane: which glass is the door's; seal: its sill (y from, y to, below z). The 911 is cancer's and is cut as cancer cuts it.
// The three others are cut along their own shut lines (clipCut below). seam: the door's back edge as [y, z] from its foot up, read off the shut
// line drawn in each model's bodywork (cars/src/gt.py, aria.py) and carried on straight up through the glass to the roof; front: its front edge,
// straight up; lo: just above the line along its foot; top: how high the bodywork's part of the door goes (the mirror). A triangle that crosses
// one of these lines is cut in two along it, so the panel, the window, the trim along it and the door card come away together, and the opening
// left in the car has the same edge
const DOORCUT={
 e911:{rear:z=>-.475,front:.605,lo:.27,card:.64,panel:t=>t.y>-.475&&t.y<.605&&t.My-t.my<.6&&t.z>.27&&t.z<1.0,pane:t=>abs(t.nx)>.5&&t.y>-.42&&t.y<.62,seal:[-.38,.56,.86],hx:.87},
 v10:{seam:[[-.521,.22],[-.538,.5],[-.56,.7],[-.58,.9]],front:.84,lo:.226,top:1.1,card:.6,hx:.94},
 tourer:{seam:[[-.5625,.25],[-.578,.5],[-.608,.7],[-.62,.78]],front:.70,lo:.224,top:1.0,card:.6,hx:.92},
 aria:{seam:[[-.405,.2],[-.405,.84]],front:.615,lo:.205,top:1.04,card:.6,hx:.95},
 coupe:{seam:[[-.8,.31],[-.8,1.0]],front:.54,lo:.31,top:1.06,card:.62,hx:.93},
 // cars-models (23 Dec): the rivals' own bodies (cars/src/murci, fordgt, carreragt, slr, vanquish .py), seams read off their shut lines as above.
 // up: a door that lifts instead (the wedge's scissor doors, the SLR's wings): it turns up by up radians about a line across the car at its
 // front edge, hz high, and out by out
 murci:{seam:[[-.40,.215],[-.405,.78],[-.44,1.2]],front:.79,lo:.215,top:1.0,card:.6,hx:.97,up:1.25,hz:.62,out:.10},
 fordgt:{seam:[[-.40,.215],[-.40,.80],[-.43,1.2]],front:.81,lo:.215,top:1.0,card:.6,hx:.94},
 carreragt:{seam:[[-.40,.215],[-.40,.80],[-.43,1.2]],front:.81,lo:.215,top:1.0,card:.6,hx:.94},
 slr:{seam:[[-1.081,.22],[-1.098,.5],[-1.125,.7],[-1.14,.9]],front:.05,lo:.226,top:1.1,card:.6,hx:.93,up:1.05,hz:.95,out:.20},
 vanquish:{seam:[[-.761,.22],[-.778,.5],[-.805,.7],[-.82,.9]],front:.44,lo:.222,top:1.0,card:.6,hx:.93}};
// the door's back edge at a height z: along the seam, and past its ends on the way its end stretch goes
function seamY(S,z){let i=0;while(i<S.length-2&&z>S[i+1][1])i++;const [y0,z0]=S[i],[y1,z1]=S[i+1];return y0+(y1-y0)*(z-z0)/(z1-z0)}
for(const k in DOORCUT){const D=DOORCUT[k];if(D.seam)D.rear=z=>seamY(D.seam,z)}
// which cut each car's mesh takes ('red' is the 911 made from the rig's own parts below: the player's Porsche and Coralie's)
const KIND={red:'e911',e911:'e911',v10:'v10',tourer:'tourer',aria:'aria',coupe:'coupe',murci:'murci',fordgt:'fordgt',carreragt:'carreragt',slr:'slr',vanquish:'vanquish'};
// where somebody stands to get in (behind the open door, by the gap), and where the walker's sit puts them in the driver's seat: x, y, how high.
// The 911's is cancer's; the others are the 911's seat moved by each model's own `seat` (where the kit puts its driver)
const INOUT={e911:{stand:[-1.2,-.25],seat:[-.338,.167,-.125]},v10:{stand:[-1.32,-.3],seat:[-.39,.15,-.19]},tourer:{stand:[-1.3,-.3],seat:[-.39,.04,-.29]},aria:{stand:[-1.3,-.22],seat:[-.39,.13,-.3]},coupe:{stand:[-1.3,-.5],seat:[-.39,-.12,-.21]},
 murci:{stand:[-1.25,-.2],seat:[-.403,-.101,-.307]},fordgt:{stand:[-1.28,-.2],seat:[-.403,-.081,-.317]},carreragt:{stand:[-1.28,-.2],seat:[-.403,-.081,-.317]},slr:{stand:[-1.3,-.88],seat:[-.393,-.571,-.252]},vanquish:{stand:[-1.3,-.56],seat:[-.393,-.291,-.261]},
 // a motorcycle: from beside it on the left, a leg over, and sitting on its seat
 bike:{stand:[-.72,-.12],seat:[0,-.22,.36]}};
// the packed parts, kept before the kit turns them into buffers (setupRoute in build.js calls doorsRaw()): the 911's bodywork (10), interior (12),
// roof and glass (11), and each model's whole file
let RAWRIG=null,RAWP=null,RAWM={};
function doorsRaw(){
 if(Array.isArray(pts[10].s)&&Array.isArray(pts[12].s)&&pts[11].s){RAWRIG=decode(data.bin);RAWP={p10:pts[10].s.slice(),p12:pts[12].s.slice(),p11:{s:pts[11].s.slice(),g:pts[11].g.slice()}}}
 for(const k of ['v10','tourer','aria','coupe','murci','fordgt','carreragt','slr','vanquish']){const m=data.models&&data.models[k];if(m&&m.bin)RAWM[k]=decode(m.bin)}}
// a part's triangles sorted by which(t): 0 the body, -1 the left door, 1 the right door (t: the middle x, y, z of the triangle, its lowest and highest y, highest and lowest z,
// the mean of its normals' x; 2: neither, it is left out while a door is open). keep(t) false leaves a triangle out altogether. Returns the whole, the body and each door as buffers
function split(b,[v,n,t],which,keep){const V=new DataView(b.buffer,b.byteOffset+v,18*n),ix=new Uint16Array(b.buffer.slice(b.byteOffset+v+18*n,b.byteOffset+v+18*n+2*t)),L=[[],[],[],[]];
 const g=(i,o)=>V.getInt16(i*18+o,true)/9000,T={};
 for(let i=0;i<t;i+=3){const A=ix[i],B=ix[i+1],C=ix[i+2];T.x=(g(A,0)+g(B,0)+g(C,0))/3;T.y=(g(A,2)+g(B,2)+g(C,2))/3;T.z=(g(A,4)+g(B,4)+g(C,4))/3;T.my=min(g(A,2),g(B,2),g(C,2));T.My=max(g(A,2),g(B,2),g(C,2));T.mz=max(g(A,4),g(B,4),g(C,4));T.lz=min(g(A,4),g(B,4),g(C,4));
  T.nx=(V.getInt8(A*18+6)+V.getInt8(B*18+6)+V.getInt8(C*18+6))/381;if(keep&&!keep(T))continue;const k=which(T);L[0].push(A,B,C);if(k!==2)L[k<0?2:k>0?3:1].push(A,B,C)}
 const buf=l=>l.length?{vao:meshVao(b,v,n,new Uint16Array(l)),t:l.length}:null;return {all:buf(L[0]),body:buf(L[1]),L:buf(L[2]),R:buf(L[3])}}
// the door cuts of one kind of car: k the shapes above, p10, p12, p11 the raw parts (bodywork, interior, roof and glass)
function doorCut(k,b,p10,p12,p11){const D=DOORCUT[k],sd=(t,ok)=>ok?(t.x<0?-1:1):0;
 return {b10:split(b,p10,t=>sd(t,abs(t.x)>.5&&D.panel(t))),b12:split(b,p12,t=>abs(t.x)>D.card&&t.z>D.lo&&t.y>D.rear(t.z)&&t.y<D.front?t.my>D.rear(t.z)-.03&&t.My<D.front+.03?sd(t,1):2:0),
  s11:split(b,p11.s,t=>sd(t,abs(t.x)>.55&&t.y>D.seal[0]&&t.y<D.seal[1]&&t.z<D.seal[2])),g11:split(b,p11.g,t=>sd(t,D.pane(t)))}}
// ----- the cut along the shut lines (v10, tourer, aria) -----
// One part [v, n, t] of the raw bytes b, cut along the door's lines: its vertices are copied, and where a triangle crosses a line it is cut in two
// there, with new vertices on its edges (position, normal, texture, colour all taken between the two ends). The bits of the part that hang
// together (touching corners) are judged as a whole by pick(B, T): B is the bit (its box lo, hi, how many triangles, whether it lies on one side
// only), T the triangle (middle x, y, z, mean normal x, kind of material). It answers 0: with the body; 1: cut along the lines, the inside with
// the door; 2: the whole bit with the door if its middle is inside the lines (small things a line would cut through: a seam, the handle, a post).
// Returns the whole, the body and each door as buffers, as split() does
function clipPart(D,b,[v,n,t],pick){
 const V=new DataView(b.buffer,b.byteOffset+v,18*n),ix=new Uint16Array(b.buffer.slice(b.byteOffset+v+18*n,b.byteOffset+v+18*n+2*t)),NV=[];
 const rec=i=>i<n?[V.getInt16(i*18,true),V.getInt16(i*18+2,true),V.getInt16(i*18+4,true),V.getInt8(i*18+6),V.getInt8(i*18+7),V.getInt8(i*18+8),
  V.getUint16(i*18+10,true),V.getUint16(i*18+12,true),V.getUint8(i*18+14),V.getUint8(i*18+15),V.getUint8(i*18+16),V.getUint8(i*18+17)]:NV[i-n];
 const pos=i=>{const q=rec(i);return [q[0]/9000,q[1]/9000,q[2]/9000]};
 // inside the door's lines: ahead of its back edge, behind its front edge, above its foot (each > 0 inside)
 const F=[p=>D.front-p[1],p=>p[1]-D.rear(p[2]),p=>p[2]-D.lo],inside=(p,m=0)=>F.every(f=>f(p)>m);
 // the bits that hang together: corners at the same place are one, and so are a triangle's three
 const up=new Int32Array(n).map((_,i)=>i),root=i=>{while(up[i]!==i){up[i]=up[up[i]];i=up[i]}return i},join=(a,c)=>{a=root(a);c=root(c);if(a!==c)up[c]=a};
 {const same=new Map();for(let i=0;i<n;i++){const k=(V.getInt16(i*18,true)+32768)*4294967296+(V.getInt16(i*18+2,true)+32768)*65536+(V.getInt16(i*18+4,true)+32768);
  const o=same.get(k);if(o===undefined)same.set(k,i);else join(o,i)}}
 for(let i=0;i<t;i+=3){join(ix[i],ix[i+1]);join(ix[i],ix[i+2])}
 const bits=new Map();for(let i=0;i<t;i+=3){const r=root(ix[i]);let B=bits.get(r);if(!B)bits.set(r,B={lo:[9,9,9],hi:[-9,-9,-9],tris:0});B.tris++;
  for(let j=0;j<3;j++){const p=pos(ix[i+j]);for(let e=0;e<3;e++){B.lo[e]=min(B.lo[e],p[e]);B.hi[e]=max(B.hi[e],p[e])}}}
 for(const B of bits.values()){B.one=B.lo[0]>.3||B.hi[0]<-.3;B.mid=B.lo.map((a,e)=>(a+B.hi[e])/2);B.ext=B.hi.map((a,e)=>a-B.lo[e])}
 // a new vertex where the edge a-c crosses line f (found by halving, as the back edge bends), once for each edge
 const cut=new Map();
 function cross(a,c,f){const k=a<c?a+'_'+c+'_'+f:c+'_'+a+'_'+f;if(cut.has(k))return cut.get(k);if(a>c)[a,c]=[c,a];
  const A=rec(a),C=rec(c),pa=pos(a),pc=pos(c),fa=F[f](pa);let l=0,h=1;
  for(let j=0;j<24;j++){const m=(l+h)/2,p=pa.map((x,e)=>x+(pc[e]-x)*m);if((F[f](p)>0)===(fa>0))l=m;else h=m}
  const q=(l+h)/2,o=A.map((x,e)=>x+(C[e]-x)*q),nl=hypot(o[3],o[4],o[5])||1;
  for(const e of [0,1,2,6,7,8,9,10])o[e]=round(o[e]);for(const e of [3,4,5])o[e]=round(o[e]/nl*127);o[11]=A[11];
  const id=n+NV.length;NV.push(o);cut.set(k,id);return id}
 // a polygon cut in two by line f: the part inside and the part outside
 function halve(P,f){const I=[],O=[];for(let i=0;i<P.length;i++){const a=P[i],c=P[(i+1)%P.length],ia=F[f](pos(a))>0,ic=F[f](pos(c))>0;
  (ia?I:O).push(a);if(ia!==ic){const m=cross(a,c,f);I.push(m);O.push(m)}}return [I,O]}
 const L=[[],[],[]],fan=(P,l)=>{for(let i=1;i+1<P.length;i++)l.push(P[0],P[i],P[i+1])},T={};
 for(let i=0;i<t;i+=3){const A=ix[i],B_=ix[i+1],C=ix[i+2],pa=pos(A),pb=pos(B_),pc=pos(C),B=bits.get(root(A));
  T.x=(pa[0]+pb[0]+pc[0])/3;T.y=(pa[1]+pb[1]+pc[1])/3;T.z=(pa[2]+pb[2]+pc[2])/3;T.k=V.getUint8(A*18+17);
  T.nx=(V.getInt8(A*18+6)+V.getInt8(B_*18+6)+V.getInt8(C*18+6))/381;
  const how=pick(B,T),sd=T.x<0?1:2;
  if(how===2){fan([A,B_,C],abs(B.mid[0])>.3&&inside(B.mid,.004)?L[sd]:L[0]);continue}
  if(how!==1){L[0].push(A,B_,C);continue}
  let ins=[[A,B_,C]];for(let f=0;f<3;f++){const next=[];for(const P of ins){const [I,O]=halve(P,f);if(I.length>2)next.push(I);if(O.length>2)fan(O,L[0])}ins=next}
  for(const P of ins)fan(P,L[sd])}
 const nv=n+NV.length,bytes=new Uint8Array(18*nv),W=new DataView(bytes.buffer);bytes.set(b.subarray(v,v+18*n));
 NV.forEach((o,j)=>{const at=(n+j)*18;for(let e=0;e<3;e++){W.setInt16(at+2*e,o[e],true);W.setInt8(at+6+e,o[3+e])}W.setUint16(at+10,o[6],true);W.setUint16(at+12,o[7],true);
  for(let e=0;e<4;e++)W.setUint8(at+14+e,o[8+e])});
 const buf=l=>l.length?{vao:meshVao(bytes,0,nv,new Uint16Array(l)),t:l.length}:null;
 return {all:buf(Array.from(ix)),body:buf(L[0]),L:buf(L[1]),R:buf(L[2]),added:NV.length}}
// the door cuts of the v10, the tourer and the berlinetta: the bodywork (10) out to the skin, the mirror on the door; the door card and the arm
// rest (12: bits on one side, further out than card); the trim along the window and its frame, the post in it (11: not painted, nor the roof's
// rail or the pillars); the side glass (11)
function clipCut(k,b,P){const D=DOORCUT[k],small=B=>B.tris<=600&&B.ext[1]<.35;
 return {b10:clipPart(D,b,P[10].s,(B,T)=>B.one&&small(B)?(B.mid[2]<D.top?2:0):abs(T.x)>.5&&T.z<D.top?1:0),
  b12:clipPart(D,b,P[12].s,B=>B.one&&min(abs(B.lo[0]),abs(B.hi[0]))>D.card?1:0),
  s11:clipPart(D,b,P[11].s,(B,T)=>!B.one||(T.k!==0&&T.k!==2)?0:small(B)&&B.tris<=60?2:abs(T.x)>.5?1:0),
  g11:clipPart(D,b,P[11].g,(B,T)=>abs(T.nx)>.5&&abs(T.x)>.5?1:0)}}
// a door to draw by itself: its panel, its card, its glass. Placed by the matrix of the car's bodywork with the hinge's turn in it
const doorMesh=(C,sd)=>({parts:[{p:-1,m:I,s:C.b10[sd]},{p:0,m:I,s:C.b12[sd]},{p:0,m:I,s:C.s11[sd],g:C.g11[sd]}].filter(q=>q.s||q.g).map(q=>({...q,s:q.s||null}))});
const DOOR3D={};let ROOFED=null;
// after the kit has made its buffers (buildRoad): the 911 as a car of its own ('red', from the rig's parts, so the player's doors can open without
// Coralie's), and each mesh with its door cut out (name_open) and the doors by themselves (DOOR3D)
function cutDoors(){
 if(RAWRIG&&RAWP){const C=doorCut('e911',RAWRIG,RAWP.p10,RAWP.p12,RAWP.p11);ROOFED={s:pts[11].s,g:pts[11].g};
  const make=(roof,C)=>({parts:pts.slice(0,16).map((q,i)=>({p:q.p,m:i===0?I:q.rest,steer:i===4||i===8,spin:i===3||i===5||i===7||i===9,s:i===11?roof.s:C&&i===10?C.b10.body:C&&i===12?C.b12.body:q.s,g:i===11?roof.g:q.g})),
   wheelR:.318,seat:[0,0,0],head:CARMESH.e911.head,tail:CARMESH.e911.tail,len:0});
  CARMESH.red=make(ROOFED);CARMESH.red_open=make({s:C.s11.body,g:C.g11.body},C);DOOR3D.red={C,L:doorMesh(C,'L'),R:doorMesh(C,'R')}}
 for(const k in RAWM){const m=data.models[k],cm=CARMESH[k];if(!m||!cm||!cm.parts)continue;const C=clipCut(k,RAWM[k],m.parts);
  CARMESH[k+'_open']={...cm,parts:cm.parts.map((q,i)=>i===10?{...q,s:C.b10.body}:i===12?{...q,s:C.b12.body}:i===11?{...q,s:C.s11.body,g:C.g11.body}:q)};DOOR3D[k]={C,L:doorMesh(C,'L'),R:doorMesh(C,'R')}}
 RAWRIG=null;RAWP=null;RAWM={}}
// how far each door is open (0 to 1; to: where it is going) and how far it goes (radians). The player's car is the kit's own rig: RDOOR
const doorState=(max=.95)=>({L:0,R:0,toL:0,toR:0,max});
const RDOOR=doorState(.9);
const anyOpen=D=>D&&(D.L>.002||D.R>.002);
function doorsStep(h){for(const D of [RDOOR,...Object.values(CARS).map(c=>c.doors)])if(D)for(const k of ['L','R'])D[k]=clamp(D[k]+clamp(D['to'+k]-D[k],-h/.55,h/.55))}
// the hinge: about the door's front edge, the back of the door out from the car
function hinge(kind,sd,q,max){const D=DOORCUT[kind],x=(sd==='L'?-1:1)*D.hx;if(D.up){const k=sm(0,1,q);return mm(tr([x,D.front,D.hz]),mm(rz((sd==='L'?-1:1)*D.out*k),mm(rx(-D.up*k),tr([-x,-D.front,-D.hz]))))}return mm(tr([x,D.front,0]),mm(rz((sd==='L'?-1:1)*max*sm(0,1,q)),tr([-x,-D.front,0])))}
// both doors of a car with one of them open (its body is drawn without either), as more cars for the kit to draw. B: the matrix of its bodywork
function doorsOf(out,mesh,D,B,paint,s,d){const kind=KIND[mesh],M3=DOOR3D[mesh];if(!M3||!kind)return;
 for(const sd of ['L','R'])out.push({m:M3[sd],k:'car',s,M:mm(B,hinge(kind,sd,D[sd],D.max)),d,vis:1,paint,brake:0,steer:0,lean:0})}
// the player's rig while one of its doors is open: the bodywork, the interior and the roof without the doors (they are drawn by doorsOf)
function rigDoors(){const R=DOOR3D.red;if(!R||!ROOFED)return;const open=anyOpen(RDOOR),C=R.C;
 pts[11].s=open?C.s11.body:ROOFED.s;pts[11].g=open?C.g11.body:ROOFED.g;pts[10].s=open?C.b10.body:C.b10.all;pts[12].s=open?C.b12.body:C.b12.all}
// the car somebody gets in or out of: CARS[k], or 'me', the player's (the kit's r). ah: the way it faces, as the walkers reckon it (against the road at its s)
function carOf(k){if(k==='me')return {s:r.s,x:r.x,a:r.yaw,ah:r.yaw,D:RDOOR,kind:'e911',bike:0};
 const c=CARS[k];c.doors=c.doors||doorState(c.wide??.95);return {s:c.s,x:c.x,a:c.a,ah:c.a,D:c.doors,kind:c.k==='bike'?'bike':KIND[c.mesh]||'e911',bike:c.k==='bike'}}
// a point of the car in its own metres (x to its right, y ahead) as Leo's s and x
const carPt=(c,lx,ly)=>[c.s+ly*cos(c.a)-lx*sin(c.a),c.x+ly*sin(c.a)+lx*cos(c.a)];
// p.ride: {c: the car, t, dur, out}. k: 0 standing by the door, 1 in the seat. Into a car: turn the back to the seat, sit down into it, swing round to face ahead
// motion-entry: one thing after another instead of a spin while sliding (as ../leo/doors.js): in, the back turned to the seat on the feet (the
// turn steps: npcLegs, where the page has it), back and down into it, the legs swung in; out (k 1 to .25): legs out, up, left in the gap facing
// out. R.until holds the ride at its start until the door is far enough open. doorWait/doorHandle: where to wait clear of a swinging door's sweep
const seatK=(k,out)=>{const turn=out?1:sm(0,.28,k),swing=sm(.7,1,k);return {m:sm(.25,.72,k),sit:sm(.22,.62,k),lift:sm(.32,.78,k),turn:turn-swing,feet:!out&&k<.3}};
const doorWait=(c,e=1)=>{const D=DOORCUT[c.kind],S=INOUT[c.kind];return c.bike||!D||D.up?carPt(c,e*S.stand[0],S.stand[1]):carPt(c,e*(S.stand[0]-.05),D.rear(.6)-.58)};
const doorHandle=(c,e=1)=>{const D=DOORCUT[c.kind];return carPt(c,e*(-(D?D.hx:.9)-.05),(D?D.rear(.6):-.45)+.07)};
const doorOpen=(c,k='L')=>!c.D||c.D[k]>.75;
function rideStep(p,h){const R=p.ride;if(R.until&&!R.until())h=0;R.t+=h;const q=sm(0,1,R.t/R.dur),c=R.c,k=R.out&&!c.bike?1-.75*q:R.out?1-q:q;if(c.bike)return mountStep(p,k,c);
 // R.side 'R': the passenger's side, the same mirrored (Brooks beside Tripp, Charlie beside Sebastian)
 const S=INOUT[c.kind],e=R.side==='R'?-1:1,[s0,x0]=carPt(c,e*S.stand[0],S.stand[1]),[s1,x1]=carPt(c,e*S.seat[0],S.seat[1]);
 const g=seatK(k,R.out),a=c.ah-e*PI*.5*g.turn,I=RIDER.who[p.model]&&RIDER.who[p.model].I;
 p.s=mix(s0,s1,g.m);p.x=mix(x0,x1,g.m);p.lift=S.seat[2]*g.lift;p.v=0;p.go=null;p.jaw=0;p.blink=0;p.face=p.face.map(v=>v*.9);
 if(g.feet&&I&&h>0&&typeof npcLegs==='function'&&typeof clips==='function'){p.om=wrap(a-p.a)/h;p.da=0;p.a=a;p.want='stand';clips(p,h,I)}
 else{p.a=a;p.om=0;p.w={stand:1-g.sit,sit:g.sit}}}
// onto a motorcycle: standing at its left, facing ahead as it does, a leg over (a half turn in towards it and back as the weight goes across),
// and sitting on the seat. They stay sat on it, bareheaded, until the camera is off them (unseen); only then does the kit's rider, helmet on,
// take their place (getIn in story.js). At Altair the other way round: helmet off while the camera is elsewhere (bareOnBike), then off the bike
function mountStep(p,k,c){const S=INOUT.bike,[s0,x0]=carPt(c,...S.stand),[s1,x1]=carPt(c,S.seat[0],S.seat[1]);
 const m=sm(.15,.75,k),sit=sm(.3,.85,k);
 p.s=mix(s0,s1,m);p.x=mix(x0,x1,m);p.a=c.ah+.55*sin(PI*sm(0,.9,k));p.lift=S.seat[2]*sm(.25,.8,k);
 p.w={stand:1-sit,sit};p.v=0;p.go=null;p.jaw=0;p.blink=0}
// whether the camera shows nothing of somebody on a motorcycle at s, x (Leo's metres): behind it, off the sides, top or bottom of the picture
// (with r metres to spare), or so far off they would be a few pixels tall. eye, fwd, right, topV and focus are the kit's camera (engine.js)
function unseen(s,x,r=1.5){const e=sub(at(s,x,.9),eye),z=dot(e,fwd),d=hypot(...e);if(z<-r||d>27*focus)return true;
 return abs(dot(e,right))-r>(z+r)*16/9/focus||abs(dot(e,topV))-r>(z+r)/focus}
