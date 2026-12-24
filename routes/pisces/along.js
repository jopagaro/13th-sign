// ---------- THE LONG WAY HOME: Going Home's road as this page has it, the people beside the road, and the riders who keep Eli company ----------
// Going Home's scenery (../going-home/landmarks.js) from the bridge approach on, without Kessler Street (this page's docks have it, legs.js); the
// Lodge Gate shut, as Pembroke shut it at ten (../../writing/sunday-CLARITY.md), with his chair and the Jaguar in front of it, as ../../opening/monday.js
// has them at 7:20; the tower clock at ten past seven (Theo moved it back ten minutes, long-5-bridge).
// w3-head: no toll plaza and no portal into the first tunnel (the shared head's 1911 portal is its way in)
function landmarksAlong(K){ramp(K);K.put(520);{const {board,post}=K,p=K.on(2790,7.6);board(p,0,0,2.6,5,1.22,'g-pass');for(const u of [-1.9,1.9])post(p(u,.08,-.5),p(u,.08,3.2),.06,STEELC,5)}   // the toll plaza's Blackwood Pass sign, now out of the first tunnel
 portal(K,M.tun1[1],1);portal(K,M.tun2[0],-1);portal(K,M.tun2[1],1);K.put(420);pass(K);K.put(900);academy(K);K.put(620);atTheGate(K);K.put(300)}
// the Lodge Gate's iron leaves, which Keep Up's schoolGrounds() hangs open into the car park, swung shut: every post of a leaf is turned about its hinge
{const SG0=schoolGrounds;schoolGrounds=function(o){const P0=K.post,T=.17,shut=A=>{const X=-1-A[0],Y=-65-A[1],s=sign(X)||1,rx=X-s*2.9,ry=Y+57.2;
  if(ry<-.01||ry>2.95||abs(X)<2.88||abs(X)>3.42||abs(rx-s*tan(T)*ry)>.012)return A;const L=hypot(rx,ry),nx=s*(2.9-L);return [-1-nx,-65+57.2,A[2]]};
 K.post=(A,B,...a)=>P0(shut(A),shut(B),...a);try{return SG0(o)}finally{K.post=P0}}}
// campus (X, Y) to this road and a campus heading (0 north, clockwise) to this world's
const campusH=H=>CAMPUS.h+H;
const CHAIR=[-.2,-58.55,PI],JAG=[4.3,-59.7,PI/2];
function atTheGate(K){
 const {q,post,fbox}=K,c=campusAt(CHAIR[0],CHAIR[1]),F=K.frame(c,campusH(CHAIR[2]));
 // his folding chair, facing down the lane, a blanket on it; he is in it (FOLK below)
 const fr=[.12,.12,.11],cl=[.12,.2,.14];for(const u of [-.25,.25]){post(F(u,-.22,0),F(u,.2,.44),.012,fr,4);post(F(u,.2,0),F(u,-.22,.44),.012,fr,4);post(F(u,-.22,.44),F(u,-.26,.86),.012,fr,4)}
 q(F(-.25,-.22,.44),F(.25,-.22,.44),F(.25,.2,.44),F(-.25,.2,.44),cl,5);q(F(-.25,-.26,.86),F(.25,-.26,.86),F(.25,-.22,.44),F(-.25,-.22,.44),cl,5);
 PARK_HERE.push({mesh:'tourer',paint:paintOf([.03,.11,.06]),p:campusAt(JAG[0],JAG[1]),M:mm(tr(campusAt(JAG[0],JAG[1])),rz(-campusH(JAG[2]))),s:M.lodge-2.7,zone:ZN.back});
 FOLK.push({who:'w_pemtux',p:campusAt(CHAIR[0]+sin(CHAIR[2])*.24,CHAIR[1]+cos(CHAIR[2])*.24),h:campusH(CHAIR[2]),clip:'sit',ph:.3,zone:ZN.back,blanket:1})}
// ---------- the sign sheet: this page's own boards, and the tower clock ----------
{const T0=texture;texture=function(name,im,rep){if(name==='signs'&&im&&im.getContext)moreSigns(im);return T0(name,im,rep)}}
function moreSigns(img){
 const g=img.getContext('2d');let Y=0;for(const k in sgMap)Y=max(Y,sgMap[k][1]+sgMap[k][3]);Y+=8;let X=0;
 const cell=(n,w,h,f)=>{if(X+w>2048){X=0;Y+=h+4}sgMap[n]=[X,Y,w,h];g.save();g.translate(X,Y);g.beginPath();g.rect(0,0,w,h);g.clip();g.textAlign='center';g.textBaseline='middle';f(w,h);g.restore();X+=w+4};
 const T=(s,x,y,f,c,w)=>{g.font=f;g.fillStyle=c;g.fillText(s,x,y,w)};
 cell('pier',800,430,(w,h)=>{g.fillStyle='#1b2226';g.fillRect(0,0,w,h);g.fillStyle='#d8d2c0';g.fillRect(24,24,w-48,h-48);g.fillStyle='#1b2226';g.fillRect(36,36,w-72,h-72);T('PIER 9',w/2,h*.42,'bold 190px Arial','#e8dfc8',w-80);T('PORT AURELIA HARBOR COMMISSION',w/2,h*.8,'bold 34px Arial','#bdb5a0',w-100)});
 cell('altair',900,1200,(w,h)=>{g.fillStyle='#05060a';g.fillRect(0,0,w,h);g.shadowColor='#6fb4ff';g.shadowBlur=40;g.save();g.translate(w/2,h/2);g.rotate(-PI/2);T('ALTAIR',0,0,'bold 300px Georgia','#d6ecff',h-80);g.restore();g.shadowBlur=0});
 cell('grant',500,380,(w,h)=>{g.fillStyle='#3a2a1a';g.fillRect(0,0,w,h);g.strokeStyle='#d9c9a0';g.lineWidth=10;g.strokeRect(14,14,w-28,h-28);T('OCEAN BEACH',w/2,h*.3,'bold 74px Georgia','#efe2bf',w-60);T('DOGS OFF LEASH BELOW THE GATE',w/2,h*.55,'bold 30px Arial','#d9c9a0',w-60);T('PLEASE DRIVE SLOWLY',w/2,h*.75,'bold 36px Arial','#d9c9a0',w-60)});
 // the tower clock: ten past seven (the sheet's own cell, painted over)
 const r=sgMap.clock;if(r){g.save();g.translate(r[0]+256,r[1]+256);const G=g.createRadialGradient(0,0,20,0,0,250);G.addColorStop(0,'#fff0c0');G.addColorStop(.7,'#f2c878');G.addColorStop(1,'#b98339');g.fillStyle='#17110b';g.fillRect(-256,-256,512,512);g.fillStyle='#8a6a36';g.beginPath();g.arc(0,0,254,0,7);g.fill();g.fillStyle=G;g.beginPath();g.arc(0,0,236,0,7);g.fill();
  g.fillStyle=g.strokeStyle='#1c130b';for(let i=0;i<60;i++){g.save();g.rotate(i*PI/30);g.fillRect(-(i%5?2:4),-230,i%5?4:8,i%5?12:20);g.restore()}
  ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].forEach((n,i)=>{g.save();g.rotate(i*PI/6);g.textAlign='center';g.textBaseline='middle';T(n,0,-180,'bold 50px Georgia','#1c130b');g.restore()});
  for(const [a,l,b] of [[(7+10/60)*PI/6,128,15],[10*PI/30,204,10]]){g.save();g.rotate(a);g.beginPath();g.moveTo(-b,24);g.lineTo(-b*.5,-l*.7);g.lineTo(0,-l);g.lineTo(b*.5,-l*.7);g.lineTo(b,24);g.fill();g.restore()}g.beginPath();g.arc(0,0,20,0,7);g.fill();g.restore()}}
// ---------- the people beside the road ----------
// FOLK (legs.js and atTheGate): drawn by RIDER.stand() with the cast's own clips, lit by this place's light from six sides (moon and sky from above,
// the dawn from the side of the sun) and by the car's lamps when they are in its beam
function sixAt(p,L,o){const a=L.amb,s=L.sunc,d=L.sund,k=.22,f=o.fire||0;
 const six=new Float32Array(18),side=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
 side.forEach((n,i)=>{const sky=i===4?1:i===5?.3:.55,sun=max(0,n[0]*d[0]+n[1]*d[1]+n[2]*d[2]);for(let c=0;c<3;c++)six[i*3+c]=a[c]*k*sky+s[c]*sun*.35+(o.glow?o.glow[c]*(i===4?.6:1):0)});return six}
function folkInView(t){
 if(!FOLK.length||typeof RIDER==='undefined'||!RIDER.stand)return;
 const s=r.s,L=LIT||lightAt(s),air=[min(L.fd[1],400),...L.fogc];
 for(const f of FOLK){
  if(!shown(f,s))continue;const e=sub(f.p,eye),z=dot(e,fwd),d=hypot(...e);if(d>(f.far||190)||z<-1||abs(dot(e,right))>z*1.8/focus+3)continue;
  const I=RIDER.who[f.who];if(!I)continue;
  const H=at(s+1.9,r.x,.7),q=sub(f.p,H),hh=heading(s)+r.yaw,go=q[0]*sin(hh)+q[1]*cos(hh),off=q[0]*cos(hh)-q[1]*sin(hh),cone=go>1?sm(1,5,go)*(1-sm(18,60,go))*exp(-((off/(2.3+.2*go))**2)):0;
  const clips=I.I.clips,clip=clips[f.clip]?f.clip:'stand',n=clips[clip][2]||1;
  RIDER.stand(f.who,mm(tr(f.p),rz(-f.h)),air,{d,near:Math.max(8,L.fd[0]),six:sixAt(f.p,L,f),beam:[...H,.85*cone*lampsOn(s)],moves:[[clip,t/n*(f.speed||1)+f.ph,1]]})}
 gl.bindVertexArray(null)}
// ---------- the riders: Gemma and her two on the docks; Vera on the pass ----------
// They are drawn as Going Home draws Theo (the kit's motorcycle with its own rider, fleetList), and move by themselves, holding a place beside the car.
const ESC={list:[],t:0};
function escort(who,paint,s,x){const e={who,paint:paintOf(paint),s,x,v:0,d:0,lean:0,brake:0,on:1};ESC.list.push(e);return e}
const GEM={from:()=>KESS()+422,go:()=>LEGS.docks.a+(LEGS.docks.b-LEGS.docks.a)*.8};
// a rider's place: off metres ahead of the car (or behind), at road x; moves there smoothly, as fast as the car and a little more
// motion-cars: ridden, not slid: the speed changes no faster than a bike pulls (7 m/s^2) or brakes (9) (they used to be at his speed from a
// standstill in one frame), it moves across only while it rolls (at most 0.3 m for each metre on), its nose on the way it goes (e.y; it was
// drawn straight down the road while it moved across), the lean from that turn, the wheels rolled by the distance it really goes
function hold(e,r,h,off,x,k=1.2){const want=r.s+off,gap=want-e.s,v1=max(0,r.v+clamp(gap*k,-9,12));e.v=clamp(v1,e.v-9*h,e.v+7*h);const s0=e.s;e.s+=e.v*h;const ds=e.s-s0;
 const x0=e.x,dx=clamp((x-e.x)*min(1,h*1.4),-.3*ds,.3*ds);e.x+=dx;e.d+=hypot(ds,dx);const y0=e.y||0;e.y=ds>.002?ease(y0,atan2(dx,ds),10,h):y0;
 e.lean=clamp(-(e.y-y0)/max(.01,h)*e.v*.1+(heading(e.s+8)-heading(e.s-2))/10*e.v*.5,-.6,.6)}
function escortStep(r,h){
 ESC.t+=h;const L=LEGS;
 // Gemma and two: out of the cross street by Siberia, half a mile on the passenger side, then off to the right
 if(!ESC.gem&&r.s>GEM.from()-60&&r.s<GEM.go()){const s=GEM.from();ESC.gem=[escort('gemma','#2f5fd0',s+6,13),escort('theo','#1f4a2e',s+1,15),escort('theo','#c8a018',s-4,17)];ESC.gem.forEach((e,i)=>{e.v=0;e.t0=ESC.t+i*.5})}
 if(ESC.gem){const slots=[[5,3.4],[-6,4.2],[-14,3.0]];
  ESC.gem.forEach((e,i)=>{if(!e.on)return;const [o,x]=slots[i],lw=roadLimit(e.s)-.9;
   if(r.s>GEM.go()){hold(e,r,h,(o-30-i*6)-(r.s-GEM.go())*.6,lw+8,1);if(e.s<r.s-140)e.on=0;return}
   const q=sm(0,3.5,ESC.t-e.t0);hold(e,r,h,mix(e.s-r.s,o,q),mix(e.x,min(x,lw),q),1.2*q+.1)})}
 // Vera: a single head lamp in the mirror in the last tunnel; at his door; in front of the sun at the top; gone up the road ahead with 600 m to go
 if(!ESC.vera&&r.s>M.tun2[0]+30&&r.s<FINISH-700){ESC.vera=escort('vera','#b3121a',r.s-75,-2.3);ESC.vera.v=r.v+6}
 const V=ESC.vera;if(V&&V.on){const sun=4822,off=VERA_OFF();
  if(r.s<sun-70)hold(V,r,h,off,clamp(r.x-2.3,-roadLimit(V.s)+.8,roadLimit(V.s)-.8),.6);
  else if(r.s<VERA_TURN())hold(V,r,h,18,clamp(r.x*.3,-2,2),.8);
  // with 600 m to go she opens it up and is gone up the road ahead (the pass has no turning here that a bike could take without going through the rail)
  else{hold(V,r,h,18+(r.s-VERA_TURN())*1.6,clamp(r.x*.3,-2,2),.8);if(V.s>r.s+240)V.on=0}}}
const VERA_TURN=()=>4880;
function VERA_OFF(){const V=ESC.vera,r_=r;return V&&V.s<r_.s-8?.2:.2}
// in the picture: each rider with the kit's bike and its own rider, head and tail lamps as halos; Scarlett's lamp in the mirror; Alexander's hazards
let LAMP_AT=null;
function escortFleet(t,F){
 const m0=CARMESH['996'];
 for(const e of ESC.list){const m=CARMESH[{gemma:'r1',theo:'cbr'}[e.who]]||m0;if(!e.on||!m)continue;   // cars-models: Gemma's and Theo's own bikes
  const M=surface(e.s,e.x,e.y||0),w=[M[12],M[13],M[14]],q=sub(w,eye),D=hypot(...q);if(D>300)continue;   // motion-cars: its own heading (e.y, hold)
  fleetList.push({m,k:'bike',s:e.s,x:e.x,yaw:e.y||0,fxRoll:e.d,dir:1,M,d:D,vis:dot(q,fwd)>-4,lit:0,rider:e.who,paint:e.paint,lean:e.lean,brake:e.brake,steer:0,cool:1,P:BIKE.rival(t,e.d,e.v,e.lean,e.brake)});
  const nose=[M[4],M[5],M[6]];
  for(const [p,head] of [[m.head[0],1],[m.tail[0],0]]){if(!p)continue;const w2=mv(M,p).slice(0,3),to=sub(eye,w2),d=hypot(...to),k=dot(nose,to)/d*(head?1:-1);if(k<.03||d>330)continue;const a=sm(.03,.3,k);
   if(head)F.glow.push({p:w2,c:[.8,.9,1],r:1.5,a:.42*a,min:9,far:330},{p:w2,c:[1,.97,.88],r:.62,a,min:4,far:330});else F.glow.push({p:w2,c:[1,.096,.027],r:.85,a:.8*a,min:2.6,far:320})}}
 // Vera's lamp in the mirror before she is in the picture: seen from the car's own seat it is behind; seen from the chase camera it is on the road behind
 if(LAMP_AT&&t<LAMP_AT.until){const p=at(r.s-LAMP_AT.back,r.x,.95),a=sm(LAMP_AT.t0,LAMP_AT.t0+.15,t)*(1-sm(LAMP_AT.until-.3,LAMP_AT.until,t));F.glow.push({p,c:[1,.96,.86],r:1.6,a:.9*a,min:6,far:300},{p,c:[1,1,.95],r:.6,a,min:3,far:300})}
 // Vera coming up behind in the last tunnel, before she is in the picture: her lamp as the chase camera would catch it in the corner of its eye, low and close
 // behind the car on the driver's side, growing as she closes
 {const V=ESC.vera;if(V&&V.on&&V.s<r.s-6&&V.s>r.s-80){const k=sm(80,10,r.s-V.s),p=at(r.s-4.7,r.x-1.5,.9);F.glow.push({p,c:[1,.96,.86],r:1.2+1.2*k,a:.35+.6*k,min:6,far:300},{p,c:[1,1,.95],r:.5,a:.4+.6*k,min:3,far:300})}}
 // Coralie's bonfire on the beach below, flickering
 if(FIRE_AT&&abs(r.s-BEACH())<500){const k=.75+.25*sin(t*11.3)*sin(t*7.1+1);F.glow.push({p:FIRE_AT,c:[1,.5,.15],r:5.5,a:.7*k,min:7,far:700},{p:add(FIRE_AT,[0,0,.4]),c:[1,.8,.4],r:1.8,a:.9*k,min:3,far:700})}
 // Alexander's hazards, an amber blink at the four corners
 if(ALEX_AT&&abs(r.s-ALEX_AT.s)<320&&(t*1.6%1)<.5){const {s,x}=ALEX_AT;for(const [ds,dx] of [[2.05,-.8],[2.05,.8],[-2.15,-.8],[-2.15,.8]])F.glow.push({p:at(s+ds,x+dx,.72),c:[1,.55,.08],r:.7,a:.85,min:2.2,far:400})}}

// halos in daylight: street lamps, lamps and glows show less once the sun is up (the kit draws them all through mist(), ui.js)
{const m0=mist;mist=(p,c,size,a,...o)=>m0(p,c,size,a*(1-.7*sm(.72,1,LIT?LIT.day:0)),...o)}
// w3-head: the ridge over the first tunnel (mountain(), ../going-home/landmarks.js) begins where the line leaves the shared head's land, inside the
// bore (the head's own hill is over it before that), with no cutting there: ridge() below leaves the first tunnel's mouth out while it builds
{const MT0=mountain;mountain=function(K){const a=M.tun1[0];M.tun1[0]=LWH.out;LWH.ridge=1;try{return MT0(K)}finally{M.tun1[0]=a;LWH.ridge=0}}}
