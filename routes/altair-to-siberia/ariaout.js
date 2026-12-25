// ---------- visual-places (24 Dec): Aria gets out of her car at Siberia and goes in ahead of Eli ----------
// The user's note: Aria stayed sitting in her parked car while Eli walked in. In the story she has led him here, she is inside by the bikes with
// Gemma when he gets in (siberia/), and the doorman's "Full." to him (and "I'm with Aria.") means she went in first. Friday run only (walkin.js
// WALKIN(), needs the l_aria walker: world.js walkers). Once the kit has his 911 in its park, her driver's door opens (cut out of the berlinetta
// along its shut lines, as ../leo/doors.js cuts it), she stands up out of the seat, the door shuts, and she crosses Kessler Street to the open door,
// in past the man on it and down the steps. He steps back to the top of the steps once she is by (walkin.js wkOut: ARIAOUT.past), and Eli's
// last steps in at the door wait until she is down them (goIn below). Loaded after walkin.js; its wrappers sit inside walkin's (setupRoute
// takes raceStep, parkedInView and drawFolk as they are when it runs). In the drive she is stepped and drawn here, after it by walkin's people.
const AO={on:false,p:null,c:null,D:{L:0,toL:0,max:1.0},cut:null,inside:false,past:false,q:[],t:0};
window.ARIAOUT={past:()=>AO.on?until(()=>AO.past,14000):Promise.resolve(),get inside(){return !AO.on||AO.inside}};
INOUT.aria={stand:[-1.3,-.22],seat:[-.39,.13,-.3]};
// the berlinetta's driver's door, its shut lines (../leo/doors.js DOORCUT.aria): back edge, front edge, foot, the top of the bodywork's part, the door card
const AOCUT={front:.615,lo:.205,top:1.04,card:.6,hx:.95,rear:z=>-.405};
// one part [v, n, t] of the raw bytes cut along the door's lines (../leo/doors.js clipPart, word for word but the names)
function aoClip(D,b,[v,n,t],pick){
 const V=new DataView(b.buffer,b.byteOffset+v,18*n),ix=new Uint16Array(b.buffer.slice(b.byteOffset+v+18*n,b.byteOffset+v+18*n+2*t)),NV=[];
 const rec=i=>i<n?[V.getInt16(i*18,true),V.getInt16(i*18+2,true),V.getInt16(i*18+4,true),V.getInt8(i*18+6),V.getInt8(i*18+7),V.getInt8(i*18+8),
  V.getUint16(i*18+10,true),V.getUint16(i*18+12,true),V.getUint8(i*18+14),V.getUint8(i*18+15),V.getUint8(i*18+16),V.getUint8(i*18+17)]:NV[i-n];
 const pos=i=>{const q=rec(i);return [q[0]/9000,q[1]/9000,q[2]/9000]};
 const F=[p=>D.front-p[1],p=>p[1]-D.rear(p[2]),p=>p[2]-D.lo],inside=(p,m=0)=>F.every(f=>f(p)>m);
 const up=new Int32Array(n).map((_,i)=>i),root=i=>{while(up[i]!==i){up[i]=up[up[i]];i=up[i]}return i},join=(a,c)=>{a=root(a);c=root(c);if(a!==c)up[c]=a};
 {const same=new Map();for(let i=0;i<n;i++){const k=(V.getInt16(i*18,true)+32768)*4294967296+(V.getInt16(i*18+2,true)+32768)*65536+(V.getInt16(i*18+4,true)+32768);
  const o=same.get(k);if(o===undefined)same.set(k,i);else join(o,i)}}
 for(let i=0;i<t;i+=3){join(ix[i],ix[i+1]);join(ix[i],ix[i+2])}
 const bits=new Map();for(let i=0;i<t;i+=3){const r_=root(ix[i]);let B=bits.get(r_);if(!B)bits.set(r_,B={lo:[9,9,9],hi:[-9,-9,-9],tris:0});B.tris++;
  for(let j=0;j<3;j++){const p=pos(ix[i+j]);for(let e=0;e<3;e++){B.lo[e]=min(B.lo[e],p[e]);B.hi[e]=max(B.hi[e],p[e])}}}
 for(const B of bits.values()){B.one=B.lo[0]>.3||B.hi[0]<-.3;B.mid=B.lo.map((a,e)=>(a+B.hi[e])/2);B.ext=B.hi.map((a,e)=>a-B.lo[e])}
 const cut=new Map();
 function cross(a,c,f){const k=a<c?a+'_'+c+'_'+f:c+'_'+a+'_'+f;if(cut.has(k))return cut.get(k);if(a>c)[a,c]=[c,a];
  const A=rec(a),C=rec(c),pa=pos(a),pc=pos(c),fa=F[f](pa);let l=0,h=1;
  for(let j=0;j<24;j++){const m=(l+h)/2,p=pa.map((x,e)=>x+(pc[e]-x)*m);if((F[f](p)>0)===(fa>0))l=m;else h=m}
  const q=(l+h)/2,o=A.map((x,e)=>x+(C[e]-x)*q),nl=hypot(o[3],o[4],o[5])||1;
  for(const e of [0,1,2,6,7,8,9,10])o[e]=round(o[e]);for(const e of [3,4,5])o[e]=round(o[e]/nl*127);o[11]=A[11];
  const id=n+NV.length;NV.push(o);cut.set(k,id);return id}
 function halve(P,f){const I_=[],O=[];for(let i=0;i<P.length;i++){const a=P[i],c=P[(i+1)%P.length],ia=F[f](pos(a))>0,ic=F[f](pos(c))>0;
  (ia?I_:O).push(a);if(ia!==ic){const m=cross(a,c,f);I_.push(m);O.push(m)}}return [I_,O]}
 const L=[[],[],[]],fan=(P,l)=>{for(let i=1;i+1<P.length;i++)l.push(P[0],P[i],P[i+1])},T={};
 for(let i=0;i<t;i+=3){const A=ix[i],B_=ix[i+1],C=ix[i+2],pa=pos(A),pb=pos(B_),pc=pos(C),B=bits.get(root(A));
  T.x=(pa[0]+pb[0]+pc[0])/3;T.y=(pa[1]+pb[1]+pc[1])/3;T.z=(pa[2]+pb[2]+pc[2])/3;T.k=V.getUint8(A*18+17);
  T.nx=(V.getInt8(A*18+6)+V.getInt8(B_*18+6)+V.getInt8(C*18+6))/381;
  const how=pick(B,T),sd=T.x<0?1:2;
  if(how===2){fan([A,B_,C],abs(B.mid[0])>.3&&inside(B.mid,.004)?L[sd]:L[0]);continue}
  if(how!==1){L[0].push(A,B_,C);continue}
  let ins=[[A,B_,C]];for(let f=0;f<3;f++){const next=[];for(const P of ins){const [I_,O]=halve(P,f);if(I_.length>2)next.push(I_);if(O.length>2)fan(O,L[0])}ins=next}
  for(const P of ins)fan(P,L[sd])}
 const nv=n+NV.length,bytes=new Uint8Array(18*nv),Wd=new DataView(bytes.buffer);bytes.set(b.subarray(v,v+18*n));
 NV.forEach((o,j)=>{const a=(n+j)*18;for(let e=0;e<3;e++){Wd.setInt16(a+2*e,o[e],true);Wd.setInt8(a+6+e,o[3+e])}Wd.setUint16(a+10,o[6],true);Wd.setUint16(a+12,o[7],true);
  for(let e=0;e<4;e++)Wd.setUint8(a+14+e,o[8+e])});
 const buf=l=>l.length?{vao:meshVao(bytes,0,nv,new Uint16Array(l)),t:l.length}:null;
 return {body:buf(L[0]),L:buf(L[1])}}
// her car without its driver's door (drawn in the fleet's place while the door is open), and the door by itself
function aoCut(){const m=data.models&&data.models.aria,cm=CARMESH.aria;if(!m||!m.bin||!cm||!cm.parts||!m.parts[12])return null;
 const b=decode(m.bin),P=m.parts,D=AOCUT,small=B=>B.tris<=600&&B.ext[1]<.35;
 const C={b10:aoClip(D,b,P[10].s,(B,T)=>B.one&&small(B)?(B.mid[2]<D.top?2:0):abs(T.x)>.5&&T.z<D.top?1:0),
  b12:aoClip(D,b,P[12].s,B=>B.one&&min(abs(B.lo[0]),abs(B.hi[0]))>D.card?1:0),
  s11:aoClip(D,b,P[11].s,(B,T)=>!B.one||(T.k!==0&&T.k!==2)?0:small(B)&&B.tris<=60?2:abs(T.x)>.5?1:0),
  g11:P[11].g?aoClip(D,b,P[11].g,(B,T)=>abs(T.nx)>.5&&abs(T.x)>.5?1:0):{body:null,L:null}};
 const open={...cm,parts:cm.parts.map((q,i)=>i===10?{...q,s:C.b10.body}:i===12?{...q,s:C.b12.body}:i===11?{...q,s:C.s11.body,g:C.g11.body}:q)};
 const door={parts:[{p:-1,m:I,s:C.b10.L},{p:0,m:I,s:C.b12.L},{p:0,m:I,s:C.s11.L,g:C.g11.L}].filter(q=>q.s||q.g).map(q=>({...q,s:q.s||null}))};
 return {open,door}}
const aoHinge=q=>{const x=-AOCUT.hx;return mm(tr([x,AOCUT.front,0]),mm(rz(-AO.D.max*sm(0,1,q)),tr([-x,-AOCUT.front,0])))};
// her own clock (the drive does not tick walkin's)
const aoUntil=(f,ms)=>new Promise(res=>AO.q.push({f,ms:ms/1000,t0:AO.t,res})),aoWait=ms=>aoUntil(()=>false,ms);
function aoTick(h){AO.t+=h;for(let i=0;i<AO.q.length;i++){const q=AO.q[i];let ok=false;try{ok=q.f()||AO.t-q.t0>q.ms}catch(e){ok=true}if(ok){AO.q.splice(i--,1);q.res()}}
 AO.D.L=clamp(AO.D.L+clamp(AO.D.toL-AO.D.L,-h/.6,h/.6));
 const p=AO.p;if(p&&!p.ride)p.lift=p.x<WK.steps?-.72*min(3.6,WK.steps-p.x):0}   // down the steps: 0.36 m a 0.5 m tread (landmarks.js siberiaDoor)
const aoFleet=()=>typeof fleetList!=='undefined'?fleetList.find(f=>f.rider==='Aria'&&f.k==='car'):null;
function aoBegin(){
 const e=aoFleet();if(!e||!RIDER.who.l_aria)return;AO.on=true;AO.cut=aoCut();
 const c=AO.c={s:e.s,x:e.x,a:e.yaw||0,D:AO.D,kind:'aria'};
 AO.p=person('l_aria',c.s,c.x,c.a,{hide:1,ghost:1,auto:1,speed:1.5});aoRun()}
async function aoRun(){
 const p=AO.p,c=AO.c,X=WK.front;
 await aoWait(400);
 // the door opens, she stands up out of the seat into the gap, steps clear, the door shuts behind her
 if(AO.cut)AO.D.toL=1;p.ride={c,t:0,dur:1.9,out:1,until:()=>!AO.cut||AO.D.L>.75};rideStepPerson(p,0);p.ride.t=0;
 await aoWait(250);RIDER.who.aria=NONE;p.hide=0;
 await aoUntil(()=>!p.ride||p.ride.t>=p.ride.dur,4500);p.ride=null;p.lift=0;p.w={stand:1};p.aim=null;
 walkTo(p,[carPt(c,INOUT.aria.stand[0]-.55,INOUT.aria.stand[1]-.25)],null);await aoUntil(()=>!p.go,2500);
 AO.D.toL=0;
 // across the street, through the gap in the rope at the head of the queue, in on the right of the man on the door, and down the steps
 const s=p.s;walkTo(p,[[mix(s,DOOR+.7,.5),mix(p.x,X+3,.6)],[DOOR+.7,X+2.2],[DOOR+.5,X+.4],[DOOR+.45,WK.steps+.15],[DOOR+.4,WK.steps-3.5]],-PI/2);
 await aoUntil(()=>p.x<WK.steps,20000);AO.past=true;
 await aoUntil(()=>p.x<WK.steps-2.6||!p.go,6000);p.hide=1;p.go=null;AO.inside=true}
// in the drive (before walkin's own people start) she is stepped and drawn here
function aoStepDrive(h){const p=AO.p;if(!p||p.hide&&!p.ride)return;if(p.ride){rideStepPerson(p,h);faceStep(p,h,AO.t)}else stepPerson(p,h,AO.t)}
function aoDrawDrive(){const p=AO.p;if(!p||p.hide||!RIDER.who[p.model])return;const air=[fogNow.far,...fogNow.c],o=posOf(p),e=sub(o,eye),d=hypot(...e);if(d>120||dot(e,fwd)<-2)return;
 const L=sixSides(add(o,[0,0,1.1])).map(v=>.9*litKnee(v*1.1+.03)),M=mm(tr(o),rz(-(heading(p.s)+p.a))),mv=[];for(const k in p.w)if(p.w[k]>.01)mv.push([k,p.ph[k]||0,p.w[k]]);if(!mv.length)mv.push(['stand',0,1]);
 ACT.stand(p,M,air,{d,near:7,six:L,beam:[0,0,0,0],moves:mv,head:p.face,jaw:p.jaw,blink:p.blink});gl.bindVertexArray(null)}
{const step1=raceStep,park1=parkedInView,folk1=drawFolk;
 raceStep=(r_,h,a)=>{step1(r_,h,a);
  if(!AO.on&&!AO.done&&STORY&&!testing&&W.ph==='drive'&&r.end>0&&WALKIN()){AO.done=1;try{aoBegin()}catch(e){console.warn('ariaout',e);AO.on=false}}
  if(!AO.on)return;aoTick(h);if(W.ph==='drive')aoStepDrive(h)};
 parkedInView=()=>{const out=park1();if(AO.on&&AO.cut&&AO.D.L>.002){const e=aoFleet();if(e){e.m=AO.cut.open;out.push({m:AO.cut.door,k:'car',s:e.s,M:mm(e.M,aoHinge(AO.D.L)),d:e.d,vis:1,paint:e.paint,brake:0,steer:0,lean:0})}}return out};
 drawFolk=(s,t)=>{folk1(s,t);if(AO.on&&W.ph==='drive')aoDrawDrive()}}
// his last steps in at the door wait for her to be down the steps and the man on the door back at the top of them
{const goIn1=goIn;goIn=async function(){if(AO.on&&!AO.inside){W.busy=true;await until(()=>AO.inside&&!(W.dm&&W.dm.go),9000);W.busy=false}return goIn1()}}
