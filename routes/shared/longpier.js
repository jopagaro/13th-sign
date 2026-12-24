// ---------- LONGPIER: the Long Pier's end, one piece for every page that shows it (continuity-joins, 23 Dec) ----------
// Aries ends here and the drive to Siberia starts here, so both pages build the place from this file: the round plaza at the pier's end with its
// ring of lamps and swagged bulbs, the copper-domed pavilion and THE LONG PIER over it, the palms, the old globe standards where the causeway
// widens, the bulb strings over the causeway, the meet's cars and tent by the finish, the boats along the water side, and (for the drive, which
// leaves along it) the causeway's railing, edge and standards. No shed or second road: both were taken out on the user's word, 23 Dec.
// The code is Aries' own (../aries/landmarks.js plaza, freightShed; ../aries/dress.js nsLongPier), moved here unchanged, so Aries draws exactly
// what it drew before. It draws through a kit K with Aries' primitives (../aries/world.js KIT13) and a page frame P:
//   P.at(s,x,z), P.heading(s)  Aries' straight road out along the pier (before its story turn), its metres; x to the right going out
//   P.SEA                      the sea's height
//   P.sg(name)                 a rectangle on the page's sign sheet: 'longpier', 'fan', 'frond' (LONGPIER.cells paints them, and 'finish')
//   P.Z(s,x,z), P.finish, P.finishSign(s,x,z,w,h)   for deck(): height above the sea-front datum, the finish line and its banner
//   P.car(s,M,kind,paint)      a parked car
// LONGPIER.frame(dx,{dy}) gives a page that is not Aries the same P in Keep Up's world coordinates, moved dx metres east and dy north.
const LONGPIER=(()=>{
 const {sin,cos,abs,sqrt,floor,max,min,hypot,PI}=Math,TAU=2*PI;
 const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,b)=>a.map(v=>v*b),mix=(a,b,t)=>a+(b-a)*t,lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t)),
  cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u],unit=a=>mul(a,1/(hypot(...a)||1)),up=[0,0,1],UV4=[0,0,1,1];
 const iron=[.055,.062,.06],steel=[.3,.32,.35],conc=[.36,.35,.33],pale=[.56,.52,.45],wood=[.25,.19,.14],green=[.05,.12,.095];
 const SOD=[1.9,1.0,.38],WARM=[1.85,1.22,.68];
 // Aries' numbers, measured on the page (23 Dec): its road from the last bend (4271) runs straight out along the pier, due south.
 const PIER={x:-72.72326479894382,y:4881.664110276356,s:4271,h:3.1415987755982986};
 function frame(dx=0,o={}){
  const h=PIER.h,f=[sin(h),cos(h),0],r=[cos(h),-sin(h),0];
  const dy=o.dy||0,at=(s,x=0,z=0)=>{const d=s-PIER.s;return [PIER.x+dx+f[0]*d+r[0]*x,PIER.y+dy+f[1]*d+r[1]*x,z]};
  return Object.assign({at,heading:()=>h,SEA:-4.2,floor:false},o)}
 // a local frame as KIT13's frame(): a runs left to right as seen from the road, v away from the road, w up
 function lframe(P,s,x,e,yaw=0){const o=P.at(s,x),h=P.heading(s)+yaw,t=[sin(h),cos(h),0],out=mul([cos(h),-sin(h),0],e),a=mul(t,-e);
  const L=(i,j,l)=>[o[0]+a[0]*i+out[0]*j,o[1]+a[1]*i+out[1]*j,o[2]+l];L.a=a;L.out=out;L.o=o;L.s=s;L.e=e;return L}
 function kbox(K,L,a0,a1,v0,v1,w0,w1,alb,k=8,o={}){
  if(!K.pass)return;const u=o.uv||UV4,f=o.no||'',cut=o.cut||1e9,ceil=Math.ceil,n=max(1,ceil((a1-a0)/cut)),m=max(1,ceil((v1-v0)/cut)),h=max(1,ceil((w1-w0)/cut));
  const g=(A,B,C,D,nu,nv,c=alb,kk=k)=>nu*nv>1?K.qs(A,B,C,D,c,kk,u,nu,nv):K.q(A,B,C,D,c,kk,u);
  if(!f.includes('f'))g(L(a0,v0,w1),L(a1,v0,w1),L(a1,v0,w0),L(a0,v0,w0),n,h);
  if(!f.includes('b'))g(L(a1,v1,w1),L(a0,v1,w1),L(a0,v1,w0),L(a1,v1,w0),n,h);
  if(!f.includes('l'))g(L(a0,v1,w1),L(a0,v0,w1),L(a0,v0,w0),L(a0,v1,w0),m,h);
  if(!f.includes('r'))g(L(a1,v0,w1),L(a1,v1,w1),L(a1,v1,w0),L(a1,v0,w0),m,h);
  if(!f.includes('t'))g(L(a0,v1,w1),L(a1,v1,w1),L(a1,v0,w1),L(a0,v0,w1),n,m,o.top||alb,o.tk??k);
  if(!f.includes('u')&&w0>.6)g(L(a0,v0,w0),L(a1,v0,w0),L(a1,v1,w0),L(a0,v1,w0),n,m)}
 // ---------- the old waterfront standard: one tall globe over two low ones ----------
 function globes(K,P,s,x,h=6.2){const {post,light}=K,at=P.at;
  K.shadow(lframe(P,s,x,1),-.4,.4,-.4,.4,.5,.165);
  post(at(s,x,.15),at(s,x,.75),.34,iron,8,.24);post(at(s,x,.75),at(s,x,1.0),.28,iron,8,.15);post(at(s,x,1.0),at(s,x,h-.9),.12,iron,8,.075);
  post(at(s,x,h-.9),at(s,x,h),.06,iron,6);
  for(const [o,z] of [[-.7,h-.75],[.7,h-.75],[0,h]]){if(o){post(at(s,x,h-1.35),at(s,x+o,h-1.05),.035,iron,4);post(at(s,x+o,h-1.05),at(s,x+o,z),.05,iron,5,.1)}
   post(at(s,x+o,z),at(s,x+o,z+.16),.12,[2,1.6,1.0],8,.23,7,true);post(at(s,x+o,z+.16),at(s,x+o,z+.34),.23,[2.1,1.7,1.1],8,.21,7,true);post(at(s,x+o,z+.34),at(s,x+o,z+.48),.21,[1.9,1.45,.9],8,.06,7,true);post(at(s,x+o,z+.48),at(s,x+o,z+.62),.05,iron,5,.01)}
  light(at(s,x,h-.2),mul(WARM,1.5),8.5,{size:2.3,hc:[.95,.60,.29]})
 }
 function palm(K,P,s,x,h=8.5,lit=true){const {post,light,rnd,shade}=K,at=P.at;
  const b=at(s,x,.14),lean=[(rnd()-.5)*.5,(rnd()-.5)*.5,0],top=add(b,[lean[0],lean[1],h]),ph=rnd()*TAU;
  K.shadow(lframe(P,s,x,1),-.7,.7,-.7,.7,.75,.165);
  const pts=[0,.3,.65,.88,1].map(t=>add(lerp(b,top,t),mul(lean,-.5*sin(t*PI)))),R=[.44,.33,.31,.36,.6];
  for(let i=0;i<4;i++)post(pts[i],pts[i+1],R[i],[.42,.33,.25],8,R[i+1],16);
  if(lit)light(at(s,x+(x>0?-.9:.9),.5),[.75,.52,.24],4.5,{size:0});
  if(!K.pass){for(let i=0;i<38*2;i++)rnd();return}
  const L0=shade(add(top,[0,0,-1.2]),null),uv=P.sg('frond'),um=(uv[0]+uv[2])/2;
  for(let i=0;i<38;i++){
   const ring=i/38,az=ph+i*2.39996+rnd()*.3,el=1.35-2.0*ring,len=3.1+rnd()*.7;let p=top.slice(),a=el;const dir=[sin(az),cos(az),0],side=[cos(az),-sin(az),0],seg=5;
   const droop=.28+.26*(1-ring);let prev=null;
   for(let j=0;j<=seg;j++){
    const t=j/seg,w=.16+.52*sin(min(1,t*1.2+.1)*2.7),n=[-dir[0]*sin(a),-dir[1]*sin(a),cos(a)];
    const l=add(add(p,mul(side,-w)),mul(n,-w*.45)),r=add(add(p,mul(side,w)),mul(n,-w*.45));
    const g=(.75+.45*max(0,-n[2]*.2+.5))*(.8+.35*t);const c=[L0[0]*2.1*g+.018,L0[1]*2.2*g+.03,L0[2]*1.7*g+.03],cur={p:p.slice(),l,r,c,v:mix(uv[3],uv[1],t)};
    if(prev){K.leaf(cur.l,cur.p,prev.p,prev.l,3,[uv[0],cur.v,um,prev.v],[cur.c,cur.c,prev.c,prev.c]);K.leaf(cur.p,cur.r,prev.r,prev.p,3,[um,cur.v,uv[2],prev.v],[cur.c,cur.c,prev.c,prev.c])}
    prev=cur;const st=len/seg;p=add(p,[dir[0]*cos(a)*st,dir[1]*cos(a)*st,sin(a)*st]);a-=droop*(.6+t)
   }}
 }
 // ---------- the plaza at the end of the Long Pier ----------
 function plaza(K,P){
  const {q,em,post,light,halo,ground,setS,rnd}=K,at=P.at,SEA=P.SEA;
  const c0=4681,R=62;setS(c0);const C=at(c0);const Pp=(t,r,z=0)=>[C[0]+r*sin(t),C[1]+r*cos(t),z];
  const h=P.heading(c0),N=48;
  for(let i=0;i<N;i++){const a=h+i/N*TAU,b=h+(i+1)/N*TAU;for(let j=0;j<9;j++){const r0=R*j/9,r1=R*(j+1)/9,X=[Pp(a,r1),Pp(b,r1),Pp(b,r0),Pp(a,r0)];setS(c0-140+((i+N/2)%N)*0);ground(...X,10,X.map(p=>[p[0]-C[0],p[1]-C[1]]))}
   q(Pp(b,R,0),Pp(a,R,0),Pp(a,R,SEA-1),Pp(b,R,SEA-1),conc,14);
   // the railing stops at the causeway and at the mouth of the freight shed (shed), on the left as you drive out
   const open=k=>{const rel=(k+.5)/N*TAU-PI;return abs(rel)<.2||rel>.24&&rel<.57};if(!open(i)){post(Pp(a,R-.5),Pp(a,R-.5,1.3),.06,green,5);if(open(i+1))post(Pp(b,R-.5),Pp(b,R-.5,1.3),.06,green,5);for(const z of [1.25,.85,.5])post(Pp(a,R-.5,z),Pp(b,R-.5,z),z>1?.04:.02,green,4)}}
  // the causeway widens into the round, lit by the same old standards as the boulevard
  for(const s of [4527,4553,4579,4605])for(const e of [-1,1]){setS(s);globes(K,P,s,e*9.1,5.6)}
  for(let s=4519;s<4625;s+=3){setS(s);for(const e of [-1,1]){const r=x=>{const d=c0-x;return abs(d)<R?sqrt(R*R-d*d):10.4},a=max(10.4,r(s)),b=max(10.4,r(s+3));if(s<4621)ground(...(e>0?[at(s+3,7,.15),at(s+3,10.4,.15),at(s,10.4,.15),at(s,7,.15)]:[at(s+3,-10.4,.15),at(s+3,-7,.15),at(s,-7,.15),at(s,-10.4,.15)]),10,[[7,s],[10.4,s],[10.4,s],[7,s]]);}}
  // ring of lamps with strings of bulbs swagged between them
  // (the second on the left would stand in the way out to the shed: there is none, and no string to it)
  const M=16;for(let i=0;i<M;i++){if(i===1)continue;const a=h+PI+(i+.5)/M*TAU,b=h+PI+(i+1.5)/M*TAU,r=46,p=Pp(a,r),t=Pp(a,r,7.4),u=Pp(b,r,7.4);post(p,Pp(a,r,1),.3,iron,8,.16);post(Pp(a,r,1),t,.1,iron,7,.07);post(t,add(t,[0,0,.5]),.2,[2.3,1.8,1.1],8,.28,7,true);post(add(t,[0,0,.5]),add(t,[0,0,.8]),.28,iron,8,.02);light(add(t,[0,0,.2]),mul(WARM,1.6),10,{size:2.6,hc:[1,.64,.3]});
   if(i<M-1&&i!==0){let q0=add(t,[0,0,-.3]);for(let j=1;j<=12;j++){const f=j/12,m=add(lerp(t,u,f),[0,0,-.3-2*4*f*(1-f)*.8]);post(q0,m,.012,iron,3);if(j<12){post(m,add(m,[0,0,-.16]),.05,[2.6,1.9,1],5,.06,7,true);halo(add(m,[0,0,-.1]),[.45,.3,.13],.6)}q0=m}}}
  // pavilion: glass drum, ribs, copper dome, gilded finial
  const G=16,rr=15,V=at(c0+14),D=(i,r,z)=>[V[0]+r*sin(i/G*TAU),V[1]+r*cos(i/G*TAU),z];
  for(let i=0;i<G;i++){
   for(const [z,r] of [[.15,17.6],[.45,17],[.75,16.4]]){q(D(i+1,r,z+.3),D(i,r,z+.3),D(i,r,z),D(i+1,r,z),pale,5);q(D(i,r-.9,z+.3),D(i+1,r-.9,z+.3),D(i+1,r,z+.3),D(i,r,z+.3),pale,5,UV4,up)}
   em(D(i+1,rr,7.2),D(i,rr,7.2),D(i,rr,1.05),D(i+1,rr,1.05),[1.25,1.2,1.1],20,P.sg('fan'));em(D(i+1,rr,9),D(i,rr,9),D(i,rr,7.5),D(i+1,rr,7.5),[1.5,1.0,.5]);
   post(D(i,rr+.15,1.05),D(i,rr+.15,9.2),.26,pale,7);post(D(i,rr+1.8,1.05),D(i,rr+1.8,7.3),.2,pale,7,.17);light(D(i,rr+4,3.2),[1,.7,.36],7,{size:0});
   q(D(i+1,rr+2.4,7.9),D(i,rr+2.4,7.9),D(i,rr+2.4,7.3),D(i+1,rr+2.4,7.3),pale,8);q(D(i,rr,7.9),D(i+1,rr,7.9),D(i+1,rr+2.4,7.9),D(i,rr+2.4,7.9),pale,8,UV4,up);q(D(i,rr,7.3),D(i+1,rr,7.3),D(i+1,rr+2.4,7.3),D(i,rr+2.4,7.3),pale,8,UV4,[0,0,-1]);
   em(D(i+1,rr+2.45,7.25),D(i,rr+2.45,7.25),D(i,rr+2.45,7.12),D(i+1,rr+2.45,7.12),[2.4,1.6,.7]);halo(D(i+.5,rr+2.5,7.2),[.5,.32,.13],1.2);halo(D(i,rr+2.5,7.2),[.5,.32,.13],1.2);
   const dome=t=>[rr*cos(t)*1.02,9+9.2*sin(t)];for(let j=0;j<6;j++){const [r0,z0]=dome(j/6*PI/2),[r1,z1]=dome((j+1)/6*PI/2);q(D(i+1,r1,z1),D(i,r1,z1),D(i,r0,z0),D(i+1,r0,z0),[.16,.40,.34],8);post(D(i,r0+.05,z0),D(i,r1+.05,z1),.13,[.62,.5,.26],4);if(j<5)halo(D(i,r0+.2,z0+.2),[.40,.27,.12],.7)}
   if(i%4===0)for(let j=0;j<1;j++)light(D(i,rr+6,11),mul(WARM,1.1),11,{size:0})}
  post(add(V,[0,0,18]),add(V,[0,0,20.4]),1.6,pale,8,1.4);post(add(V,[0,0,20.4]),add(V,[0,0,22]),1.5,[.7,.55,.25],8,.2);post(add(V,[0,0,22]),add(V,[0,0,27]),.1,[.8,.65,.3],5,.03);light(add(V,[0,0,21]),mul(WARM,1.6),6,{size:4,hc:[.8,.52,.24]});
  const S=lframe(P,c0+14,0,1,-PI/2);{const name=P.sg('longpier'),a=0,v=-19.2,w=8.6,ww=17,hh=2.9;em(S(a-ww/2,v,w+hh),S(a+ww/2,v,w+hh),S(a+ww/2,v,w),S(a-ww/2,v,w),mul([1,1,1],1.35),9,name)}
  halo(S(0,-19,10),[.24,.15,.06],9);for(const a of [-8,-2.7,2.7,8])post(S(a,-18.8,7.8),S(a,-18.8,8.8),.06,iron,4);
  for(let i=0;i<10;i++){const a=h+PI+(i<5?-1:1)*(.55+.22*(i%5)),p=Pp(a,31);post(p,add(p,[0,0,.75]),1.5,conc,10,1.6);const sw=c0+31*cos(a-h),xw=31*sin(a-h);palm(K,P,sw,xw,8+rnd()*1.5)}
 }
 // ---------- (no quay road) ----------
 // (continuity-joins, 23 Dec, night) There is no second road off the pier any more: after the talk the cars turn round on the plaza and leave
 // along the causeway they came in on (../aries/world.js TURNS), so nothing is built beside it. shed() is kept so both pages' calls still stand.
 function shed(){}
 // ---------- the Long Pier, the finish: the shed's pier face lit, strings of lights over the deck, the meet's cars, the boats ----------
 // (night-streets' nsLongPier, ../aries/dress.js)
 function life(K,P){
  const {q,em,post,light,halo,setS}=K,at=P.at,SEA=P.SEA,frame=(s,x,e,y)=>lframe(P,s,x,e,y);
  // strings of warm bulbs zig-zagging over the deck from slim poles, from the corner to the finish
  for(let s=4284,i=0;s<4486;s+=14,i++){setS(s);for(const e of [-1,1]){const x=e*9.7;post(at(s,x,.15),at(s,x,6.4),.07,iron,5,.05);post(at(s,x,6.4),at(s,x,6.7),.1,iron,5,.02)}
   const A=at(s,i%2?9.7:-9.7,6.2),B=at(s+14,i%2?-9.7:9.7,6.2);let p=A;const N=16;
   for(let k=1;k<=N;k++){const t=k/N,m=[mix(A[0],B[0],t),mix(A[1],B[1],t),A[2]-1.1*4*t*(1-t)];post(p,m,.012,iron,3);if(k<N){post(m,add(m,[0,0,-.15]),.05,[2.7,1.9,.9],5,.07,7,true);halo(add(m,[0,0,-.1]),[.42,.27,.11],.55)}p=m}
   light(at(s+7,0,5),mul(WARM,.7),7,{size:0})}
  // (the freight shed and its lit face to the pier are gone, 23 Dec: the causeway looks across open water at the quay road's lamps)
  // the meet at the finish: barriers along both walks, cars nosed in with their lamps on, a lit tent and a speaker stack by the gantry
  for(const e of [-1,1])for(let s=4410;s<4532;s+=2.5){setS(s);const x=e*7.3;post(at(s,x,.15),at(s,x,1.1),.025,steel,4);post(at(s,x,1.05),at(s+2.4,x,1.05),.03,steel,4);post(at(s,x,.4),at(s+2.4,x,.4),.02,steel,4);for(let k=1;k<6;k++)post(at(s+k*.4,x,.4),at(s+k*.4,x,1.05),.01,steel,3)}
  const PC=[[.02,.02,.025],[.6,.6,.62],[.05,.08,.2],[.4,.03,.04],[.12,.12,.13],[.7,.55,.1]],KN=['saloon','offroad','tourer','saloon','v10','saloon'];
  [[4420,-1],[4436,1],[4452,-1],[4470,1],[4500,-1],[4512,1]].forEach(([s,e],i)=>{setS(s);const x=e*9.2,h=P.heading(s)+e*(PI/2+.5),p=at(s,x,0);if(K.pass)P.car(s,p,h,KN[i],PC[i]);
   const f=[sin(h),cos(h),0],r=[cos(h),-sin(h),0],c=add(at(s,x,.72),mul(f,2.2));for(const d of [-.62,.62]){const p=add(c,mul(r,d));em(add(p,[0,0,.08]),add(add(p,mul(r,.24)),[0,0,.08]),add(add(p,mul(r,.24)),[0,0,-.06]),add(p,[0,0,-.06]),[2.6,2.6,2.3])}
   light(add(c,mul(f,4)),[1.3,1.3,1.2],7,{size:2,hc:[.35,.35,.33]})});
  {const s=4520,L=frame(s,-9.2,-1);setS(s);for(const a of [-2,2])for(const v of [-.9,1.9])post(L(a,v,.15),L(a,v,2.6),.04,[.8,.8,.8],4);q(L(-2.3,-1.2,2.6),L(2.3,-1.2,2.6),L(2.3,.5,3.3),L(-2.3,.5,3.3),[.75,.75,.78],8);q(L(-2.3,.5,3.3),L(2.3,.5,3.3),L(2.3,2.2,2.6),L(-2.3,2.2,2.6),[.75,.75,.78],8);
   em(L(-1.8,-1,2.4),L(1.8,-1,2.4),L(1.8,-1,1.1),L(-1.8,-1,1.1),[1.2,1.05,.8]);K.box(L,-1.6,-.6,1.4,2.2,.15,1.9,[.04,.04,.045],8);K.box(L,.6,1.6,1.4,2.2,.15,1.9,[.04,.04,.045],8);light(L(0,-2,2),[1.2,1,.7],6,{size:0})}
  // boats along the pier's water side, wheelhouses lit, an anchor light at each masthead (z from the sea)
  for(const [s,x] of [[4318,17],[4352,19.5],[4392,17.5],[4300,-18],[4375,-17]]){setS(s);const L=frame(s,x,1),hull=[.6,.6,.58],cab=[.75,.73,.68],Z=SEA;
   K.box(L,-6,6,-1.8,1.8,Z-.4,Z+.5,[.1,.12,.16],8);K.box(L,-5.5,5.5,-1.7,1.7,Z+.5,Z+1.3,hull,8);K.box(L,-1,2.5,-1.1,1.1,Z+1.3,Z+3.1,cab,8);
   em(L(-1,-1.12,Z+2.8),L(2.5,-1.12,Z+2.8),L(2.5,-1.12,Z+2.1),L(-1,-1.12,Z+2.1),[1.5,1.1,.6]);em(L(2.5,1.12,Z+2.8),L(-1,1.12,Z+2.8),L(-1,1.12,Z+2.1),L(2.5,1.12,Z+2.1),[1.5,1.1,.6]);
   post(L(0,0,Z+3.1),L(0,0,Z+10),.06,[.8,.8,.8],4);post(L(0,0,Z+8.5),L(-4.8,0,Z+1.3),.012,[.5,.5,.5],3);post(L(0,0,Z+10),L(5,0,Z+1.3),.012,[.5,.5,.5],3);light(L(0,0,Z+10.1),[1.4,1.4,1.3],4,{size:.9,hc:[.5,.5,.48]});light(L(.7,-2.5,Z+2.2),[1.2,.85,.45],4.5,{size:0})}
 }
 // ---------- the causeway: Aries' seawall() and the paved approach, for both pages (the drive to Siberia leaves along it) ----------
 // From the corner of the shore road at 4271 to the finish and the round: twin lamps, bollards and benches, the parapets with their reflectors,
 // the edge falling to the water, the piles, the anglers' shelters, the finish gantry. Aries' code (../aries/landmarks.js seawall), moved here
 // unchanged. approach(): the pavers from 4519 to 4625 between the walks (Aries' roadbed2 lays its own), for a page whose road is not Aries'.
 const COOL=[1.15,1.42,1.72],UV=[0,0,1,1];
 function deck(K,P){
  const {q,em,post,light,setS}=K,at=P.at,Z=P.Z||P.at,SEA=P.SEA,finish=P.finish,frame=(s,x,e,y)=>lframe(P,s,x,e,y),box=(...a)=>K.box(...a);
  const nrm=(s,e)=>mul(unit(sub(at(s,1),at(s,0))),e);
  const twin=(s,x,h=8.2)=>{post(at(s,x,.1),at(s,x,h),.10,steel,6,.06);for(const d of [-1,1]){post(at(s,x,h-.3),at(s,x+d*1.7,h+.2),.035,steel,4);em(at(s+.16,x+d*1.2-.35,h+.12),at(s+.16,x+d*1.2+.5,h+.2),at(s-.16,x+d*1.2+.5,h+.2),at(s-.16,x+d*1.2-.35,h+.12),[2.2,2.4,2.6])}
   light(at(s,x,h+.1),mul(COOL,2.5),13,{size:2.3,hc:[.62,.76,.92]})};
  const parapet=(s,b,x,e)=>{const c=[.42,.40,.37],o=e*.38;
   q(at(s,x,.95),at(b,x,.95),at(b,x,.15),at(s,x,.15),c,14,UV,nrm(s,-e));q(at(b,x,.95),at(b,x+o,.95),at(s,x+o,.95),at(s,x,.95),mul(c,1.2),5,UV,up);
   q(at(s,x+o,.95),at(b,x+o,.95),at(b,x+o,.1),at(s,x+o,.1),c,14,UV,nrm(s,e));
   if(Math.round(s)%9===0){const a=at(s,x-e*.04,.5);q(add(a,[0,0,.09]),add(at(s+.35,x-e*.04,.5),[0,0,.09]),at(s+.35,x-e*.04,.41),at(s,x-e*.04,.41),e<0?[2.2,1.4,.3]:[1.9,1.9,1.8],8)}};
  const bench=(s,x,e)=>{const L=frame(s,x,e);K.shadow(L,-.9,.9,-.2,.4,.5,.165);for(const v of [0,.16,.32])box(L,-.9,.9,v,v+.12,.55,.6,wood,19);for(const z of [.75,.95])box(L,-.9,.9,.45,.5,z,z+.13,wood,19);for(const a of [-.75,.75]){box(L,a-.04,a+.04,0,.46,.15,.56,iron);box(L,a-.04,a+.04,.42,.5,.15,1.08,iron)}};
  for(let s=4276,i=0;s<4511;s+=31,i++){setS(s);twin(s,i%2?-8.6:8.6);if(s>4251&&s<4481){post(at(s+15,-8.5,.15),at(s+15,-8.5,1),.2,iron,7,.16)}else if(i%3===1)bench(s+12,9.4,1)}
  for(let s=4271;s<4519;s+=3){setS(s);const b=s+3;for(const e of [-1,1]){const x=e*10.1;parapet(s,b,x,e);const W=e*10.4;q(at(s,W,.15),at(b,W,.15),Z(b,W,SEA-.6),Z(s,W,SEA-.6),[.30,.29,.27],14,UV,nrm(s,e))}}
  for(let s=4275;s<4519;s+=9){setS(s);for(const x of [-10.3,10.3])post(Z(s,x,SEA-1),Z(s,x,-.1),.32,wood,7,.3,16)}
  for(const [s,e] of [[4321,1],[4396,-1]]){setS(s);const L=frame(s,e*8.4,e);for(const a of [-2.6,2.6])for(const v of [.1,1.5])post(L(a,v,.15),L(a,v,2.7),.06,green,5);q(L(-3,-.2,2.75),L(3,-.2,2.75),L(3,.8,3.3),L(-3,.8,3.3),[.12,.2,.17],21,[0,0,14,1],up);q(L(-3,.8,3.3),L(3,.8,3.3),L(3,1.8,2.75),L(-3,1.8,2.75),[.12,.2,.17],21,[0,0,14,1],up);box(L,-2.2,2.2,.9,1.35,.5,.6,wood,19);light(L(0,.6,2.5),mul(WARM,.8),4.5,{size:1,hc:[.5,.35,.18]})}
  if(!finish)return;
  const s=finish;setS(s-1);for(const e of [-1,1])for(const d of [-.75,.75])for(const x of [7.5,8.5]){post(at(s+d,e*x,.1),at(s+d,e*x,8.4),.07,steel,5);if(x<8)for(let z=.2;z<8;z+=1.6){post(at(s+d,e*7.5,z),at(s+d,e*8.5,z+1.6),.03,steel,3);post(at(s-.75,e*x,z+(d>0?1.6:0)),at(s+.75,e*x,z+(d>0?0:1.6)),.03,steel,3)}}
  for(const d of [-.75,.75])for(const z of [6.2,8.4])post(at(s+d,-8.5,z),at(s+d,8.5,z),.07,steel,5);for(let i=0;i<12;i++){const a=-8.5+i*17/12,b=a+17/12;post(at(s+.75,i%2?b:a,6.2),at(s+.75,i%2?a:b,8.4),.03,steel,3);post(at(s-.75,a,8.4),at(s+.75,b,8.4),.03,steel,3)}
  P.finishSign(s-.86,0,6.1,17,2.2);for(const x of [-6,-2,2,6]){post(at(s-.75,x,8.5),at(s-2,x,8.9),.04,iron,4);post(at(s-2,x,8.9),at(s-2.1,x,8.7),.1,[2.4,2.4,2.2],6,.22,7,true);light(at(s-2.3,x,8.4),[1.1,1.1,1],6.5,{size:1.5,hc:[.6,.62,.6]})}
 }
 function approach(K,P){
  const {ground,q,setS}=K,at=P.at;
  for(let s=4519;s<4625;s+=3){const b=s+3;setS(s);
   for(let i=0;i<4;i++){const p=-7+i*3.5,r=p+3.5;ground(at(b,p,0),at(b,r,0),at(s,r,0),at(s,p,0),10,[[p,b],[r,b],[r,s],[p,s]])}
   for(const e of [-1,1])q(at(s,e*7,.15),at(b,e*7,.15),at(b,e*7,-.01),at(s,e*7,-.01),[.30,.30,.29],5,[0,s*.4,.1,b*.4],mul(unit(sub(at(s,1),at(s,0))),-e))}
 }
 // ---------- the sign sheet's pictures, for a page whose sheet does not have Aries' (cell(name, w, h, draw(g, w, h, rnd))) ----------
 function cells(cell){
  const neon=(g,fn,col,core='#fff',w=7)=>{g.lineJoin=g.lineCap='round';g.strokeStyle=col;g.shadowColor=col;for(const b of [34,16,6]){g.shadowBlur=b;g.lineWidth=w;fn()}g.shadowBlur=0;g.strokeStyle=core;g.lineWidth=w*.38;fn()};
  const T=(g,s,x,y,f,c,al='center',sp=0,mw)=>{g.font=f;g.fillStyle=c;g.textAlign=al;g.textBaseline='middle';g.letterSpacing=sp+'px';mw?g.fillText(s,x,y,mw):g.fillText(s,x,y);g.letterSpacing='0px'};
  const nt=(g,s,x,y,f,col,w=6,sp=2,mw)=>{g.font=f;g.textAlign='center';g.textBaseline='middle';g.letterSpacing=sp+'px';neon(g,()=>g.strokeText(s,x,y,mw),col,'#fffdf4',w);g.letterSpacing='0px'};
  cell('lpLongpier',700,120,(g,w,h)=>{nt(g,'THE LONG PIER',w/2,58,'bold 68px Georgia','#ff9a2a',5,8,630)});
  cell('lpFan',256,256,(g,w,h,rn)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#c98a3c');q.addColorStop(.5,'#f2bd62');q.addColorStop(1,'#8a5524');g.fillStyle=q;g.fillRect(0,0,w,h);g.strokeStyle='#17191b';g.lineWidth=5;for(let i=1;i<8;i++){g.beginPath();g.moveTo(i*32,0);g.lineTo(i*32,h);g.stroke()}for(let i=1;i<9;i++){g.beginPath();g.moveTo(0,i*30);g.lineTo(w,i*30);g.stroke()}g.fillStyle='#1c1712cc';for(let i=0;i<9;i++)g.fillRect(rn()*230,150+rn()*60,20+rn()*40,120)});
  cell('lpFinish',1020,120,(g,w,h)=>{g.fillStyle='#101114';g.fillRect(0,0,w,h);const c=15;for(let i=0;i<68;i++)for(let j=0;j<8;j++)if((i+j)%2){g.fillStyle='#eeeae0';g.fillRect(i*c,j*c,c,c)}g.fillStyle='#a51a22';g.fillRect(270,0,480,120);T(g,'FINISH',515,64,'italic bold 92px Arial','#fff7ea','center',10)});   // Aries' own finish banner (../aries/landmarks.js cell 'finish')
  cell('lpFrond',160,500,(g,w,h,rn)=>{for(let i=0;i<120;i++){const f=i/120,y=h-8-f*(h-14),L=(26+50*sin(min(1,f*1.25)*2.5))*(1-.35*f);for(const e of [-1,1]){const j=rn()*8-4,v=52+rn()*52;g.strokeStyle='rgb('+(v*.82|0)+','+v+','+(v*.46|0)+')';g.lineWidth=4.1-f*1.2;g.beginPath();g.moveTo(80,y);g.quadraticCurveTo(80+e*L*.6,y-12,80+e*(L+j),y-30-rn()*16);g.stroke()}}g.strokeStyle='#8c8452';g.lineWidth=5;g.beginPath();g.moveTo(80,h);g.lineTo(80,10);g.stroke()});
 }
 return {plaza,shed,life,deck,approach,cells,frame,lframe,box:kbox,PIER}
})();
