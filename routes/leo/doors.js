// ---------- LEO: the doors of the cars, and the seat of the motorcycles ----------
// As on the Solarium's lot (../cancer/people.js): none of the cars has doors of its own. The bodywork is one piece and a door is only a shut
// line in it, so each driver's door is cut out along its lines here (the panel and the mirror from the bodywork, the door card from the interior,
// the side glass and its seal from the roof part) and, while it is open, drawn by itself, swung about its front edge. With its doors shut a car is
// drawn whole, as before. getIn() and getOut() in story.js; the walkers sit down into the seat in rideStep(), onto a motorcycle in mountStep().
// In a car's own metres: x to the right, y ahead, z up. The driver sits on the left (x < 0). rear, front: the back and front edges of the door
// (it hinges at the front, hx out from the middle); lo: its foot; panel: which of the bodywork is the door; card: how far out the door card in the
// interior is; pane: which glass is the door's; seal: its sill (y from, y to, below z). The 911 is cancer's; the three others are measured off
// their meshes (cars/media/*.dat, the shut lines drawn in the bodywork)
const DOORCUT={
 e911:{rear:z=>-.475,front:.605,lo:.27,card:.64,panel:t=>t.y>-.475&&t.y<.605&&t.My-t.my<.6&&t.z>.27&&t.z<1.0,pane:t=>abs(t.nx)>.5&&t.y>-.42&&t.y<.62,seal:[-.38,.56,.86],hx:.87},
 v10:{rear:z=>-.57,front:.84,lo:.22,card:.62,panel:t=>t.y>-.57&&t.y<.84&&t.My-t.my<.6&&t.z>.22&&t.z<1.1,pane:t=>abs(t.nx)>.5&&t.y>-.42&&t.y<.88,seal:[-.42,.86,.97],hx:.94},
 tourer:{rear:z=>-.57,front:.82,lo:.22,card:.62,panel:t=>t.y>-.57&&t.y<.82&&t.My-t.my<.6&&t.z>.22&&t.z<1.0,pane:t=>abs(t.nx)>.5&&t.y>-.37&&t.y<.86,seal:[-.37,.84,.88],hx:.92},
 aria:{rear:z=>-.42,front:.77,lo:.22,card:.6,panel:t=>t.y>-.42&&t.y<.77&&t.My-t.my<.6&&t.z>.22&&t.z<1.04,pane:t=>abs(t.nx)>.5&&t.y>-.43&&t.y<.8,seal:[-.43,.78,.84],hx:.95}};
// which cut each car's mesh takes ('red' is the 911 made from the rig's own parts below: the player's Porsche and Coralie's)
const KIND={red:'e911',e911:'e911',v10:'v10',tourer:'tourer',aria:'aria'};
// where somebody stands to get in (behind the open door, by the gap), and where the walker's sit puts them in the driver's seat: x, y, how high.
// The 911's is cancer's; the others are the 911's seat moved by each model's own `seat` (where the kit puts its driver)
const INOUT={e911:{stand:[-1.2,-.25],seat:[-.36,.1,-.2]},v10:{stand:[-1.32,-.3],seat:[-.39,.15,-.19]},tourer:{stand:[-1.3,-.3],seat:[-.39,.04,-.29]},aria:{stand:[-1.3,-.22],seat:[-.39,.13,-.3]},
 // a motorcycle: from beside it on the left, a leg over, and sitting on its seat
 bike:{stand:[-.72,-.12],seat:[0,-.22,.36]}};
// the packed parts, kept before the kit turns them into buffers (setupRoute in build.js calls doorsRaw()): the 911's bodywork (10), interior (12),
// roof and glass (11), and each model's whole file
let RAWRIG=null,RAWP=null,RAWM={};
function doorsRaw(){
 if(Array.isArray(pts[10].s)&&Array.isArray(pts[12].s)&&pts[11].s){RAWRIG=decode(data.bin);RAWP={p10:pts[10].s.slice(),p12:pts[12].s.slice(),p11:{s:pts[11].s.slice(),g:pts[11].g.slice()}}}
 for(const k of ['v10','tourer','aria']){const m=data.models&&data.models[k];if(m&&m.bin)RAWM[k]=decode(m.bin)}}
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
 for(const k in RAWM){const m=data.models[k],cm=CARMESH[k];if(!m||!cm||!cm.parts)continue;const C=doorCut(k,RAWM[k],m.parts[10].s,m.parts[12].s,m.parts[11]);
  CARMESH[k+'_open']={...cm,parts:cm.parts.map((q,i)=>i===10?{...q,s:C.b10.body}:i===12?{...q,s:C.b12.body}:i===11?{...q,s:C.s11.body,g:C.g11.body}:q)};DOOR3D[k]={C,L:doorMesh(C,'L'),R:doorMesh(C,'R')}}
 RAWRIG=null;RAWP=null;RAWM={}}
// how far each door is open (0 to 1; to: where it is going) and how far it goes (radians). The player's car is the kit's own rig: RDOOR
const doorState=(max=.95)=>({L:0,R:0,toL:0,toR:0,max});
const RDOOR=doorState(.9);
const anyOpen=D=>D&&(D.L>.002||D.R>.002);
function doorsStep(h){for(const D of [RDOOR,...Object.values(CARS).map(c=>c.doors)])if(D)for(const k of ['L','R'])D[k]=clamp(D[k]+clamp(D['to'+k]-D[k],-h/.55,h/.55))}
// the hinge: about the door's front edge, the back of the door out from the car
function hinge(kind,sd,q,max){const D=DOORCUT[kind],x=(sd==='L'?-1:1)*D.hx;return mm(tr([x,D.front,0]),mm(rz((sd==='L'?-1:1)*max*sm(0,1,q)),tr([-x,-D.front,0])))}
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
function rideStep(p,h){const R=p.ride;R.t+=h;const q=sm(0,1,R.t/R.dur),k=R.out?1-q:q,c=R.c;if(c.bike)return mountStep(p,k,c);
 const S=INOUT[c.kind],[s0,x0]=carPt(c,...S.stand),[s1,x1]=carPt(c,S.seat[0],S.seat[1]);
 const m=sm(.08,.8,k),sit=sm(.05,.5,k);
 p.s=mix(s0,s1,m);p.x=mix(x0,x1,m);p.a=c.ah-PI*.5*sin(PI*clamp(k/.9));p.lift=S.seat[2]*sm(.25,.85,k);
 p.w={stand:1-sit,sit};p.v=0;p.go=null;p.jaw=0;p.blink=0;p.face=p.face.map(v=>v*.9)}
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
