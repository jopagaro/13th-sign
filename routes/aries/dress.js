// ---------- night-streets (23 Dec): Aries' roadside, dressed for 12:10 AM ----------
// The shore road from under the bridge to the Long Pier is the drive's too (it runs it the other way at 12:40), so its set pieces are
// nightdress.js's (NSD), laid by NSD_SHORE below in Keep Up's world and drawn here with Aries' kit (landmarks.js scenery K). Aries' own:
// the Long Pier's finish (the bay round it, lit sheds, strings of lights, the crowd's barriers) and the bluff's foot.
// docs/polish/done-night-streets.md lists it all.
const NS_MESH=m=>['saloon','offroad','taxi'].includes(m)?m:m==='tourer'?'offroad':'saloon';   // the cars this page packs (world.js ROUTE.parked)
function nsAriesApi(K){
 const MAT={conc:14,wood:19,metal:8,plain:8};let near=0;
 const api={
  box:(L,a0,a1,v0,v1,w0,w1,c,m='plain')=>K.box(L,min(a0,a1),max(a0,a1),min(v0,v1),max(v0,v1),w0,w1,c,MAT[m]||8,{cut:9}),
  q:(A,B,C,D,c,m='plain')=>K.q(A,B,C,D,c,MAT[m]||8),
  em:(A,B,C,D,c)=>K.em(A,B,C,D,c),
  post:(A,B,r,c)=>K.post(A,B,r,c,r<.03?3:6),
  lamp:(p,c,reach,size=0)=>{if(reach>0)K.light(p,c,reach/3,{size:0});if(size>0)K.halo(p,mul(c,.22),size)},
  car:(p,h,mesh,paint)=>{if(K.pass)parkedCars.push({s:near,M:mm(tr(p),rz(-h)),mesh:NS_MESH(mesh),paint})},
  leaf:(A,B,C,D,c)=>K.q(A,B,C,D,c,8),
  water:(A,B,C,D)=>K.ground(A,B,C,D,12,[[0,0],[1,0],[1,1],[0,1]]),
  // the shore road's world x to this road's metre (s = 4174.6 - x along it), for the chunk a piece goes in
  at:p=>{near=clamp(4174.6-p[0],3540,4270);K.setS(near)},
  far:(p0,p1)=>{const a=4174.6-p0[0],b=4174.6-p1[0],c={lo:min(a,b)-300,hi:max(a,b)+900,g:new Bag,o:new Bag,d:new Bag,h:new Bag,far:1};farChunks.push(c);K.setFar(c);near=(a+b)/2}};
 return api}
function nsAriesDress(K){
 const api=nsAriesApi(K);
 NSD_SHORE.lay(api,'aries');
}
// ---------- the Long Pier, the finish: the bay round it, the freight shed's pier face lit, strings of lights over the deck, the meet's cars ----------
// The bay round the pier is NSD_SHORE's (nightdress.js), laid over Keep Up's, which showed flat and brown from the street.
function nsLongPier(K){
 const {box,q,em,post,light,halo,ground,setS,setFar,frame,shadow}=K,iron=[.055,.062,.06],steel=[.3,.32,.35],wood=[.25,.19,.14];
 const WARM=[1.85,1.22,.68],SOD=[1.9,1.0,.38];
 // strings of warm bulbs zig-zagging over the deck from slim poles, from the corner to the finish
 for(let s=4284,i=0;s<4486;s+=14,i++){setS(s);for(const e of [-1,1]){const x=e*9.7;post(at(s,x,.15),at(s,x,6.4),.07,iron,5,.05);post(at(s,x,6.4),at(s,x,6.7),.1,iron,5,.02)}
  const A=at(s,i%2?9.7:-9.7,6.2),B=at(s+14,i%2?-9.7:9.7,6.2);let p=A;const N=16;
  for(let k=1;k<=N;k++){const t=k/N,m=[mix(A[0],B[0],t),mix(A[1],B[1],t),A[2]-1.1*4*t*(1-t)];post(p,m,.012,iron,3);if(k<N){post(m,add(m,[0,0,-.15]),.05,[2.7,1.9,.9],5,.07,7,true);halo(add(m,[0,0,-.1]),[.42,.27,.11],.55)}p=m}
  light(at(s+7,0,5),mul(WARM,.7),7,{size:0})}
 // the freight shed's face to the pier (landmarks.js freightShed; its wall is at B(t, -(W+.36))): lit bays, roller doors open on a lit floor,
 // wall lamps with their pools, the pier's number painted large
 {const B=backAt,o=-7.76,t0=SHED.from,t1=SHED.to;
  for(let t=t0+14,i=0;t<t1-10;t+=12,i++){setS(9314-t);const k=i%4,P=(a,z)=>B(a,o-.03,z);
   if(k===1){em(P(t,4.2),P(t+4.4,4.2),P(t+4.4,.05),P(t,.05),[1.05,.75,.42]);for(const a of [t-.2,t+4.4])q(P(a,4.4),P(a+.2,4.4),P(a+.2,0),P(a,0),[.12,.12,.13],8);q(P(t-.3,4.75),P(t+4.7,4.75),P(t+4.7,4.2),P(t-.3,4.2),[.16,.16,.17],8);
    for(const [a,h] of [[.4,1.3],[1.9,.8],[2.6,1.7]])q(P(t+a,h),P(t+a+1.1,h),P(t+a+1.1,.05),P(t+a,.05),[.03,.025,.02],8);light(B(t+2.2,o-3,1.4),[1.3,.85,.45],5,{size:0})}
   else if(k!==3){for(const a of [0,2.6])em(P(t+a,3.3),P(t+a+1.8,3.3),P(t+a+1.8,1.7),P(t+a,1.7),[1.5,1.05,.55]);light(B(t+2.2,o-2,2.4),[1.1,.75,.4],4.5,{size:0})}
   const wp=B(t+6,o-.35,5.3);em(add(wp,[0,0,.12]),add(wp,[.01,.01,.12]),add(wp,[.01,.01,-.05]),add(wp,[0,0,-.05]),[2,1.2,.5]);post(B(t+6,o,5.45),B(t+6,o-.4,5.45),.08,[.12,.12,.13],5);light(B(t+6,o-1.6,4.6),SOD,6.5,{size:1.1,hc:[.5,.27,.1]})}
  for(const t of [t0+40,t0+150]){setS(9314-t);const P=(a,z)=>B(a,o-.06,z);em(P(t,9.9),P(t+16,9.9),P(t+16,6.2),P(t,6.2),[1.05,1.05,1.05],3,(u=>[u[2],u[1],u[0],u[3]])(SG.nsPier7||SG.pier7))}}
 // the meet at the finish: barriers along both walks, cars nosed in with their lamps on, a lit tent and a speaker stack by the gantry
 for(const e of [-1,1])for(let s=4410;s<4532;s+=2.5){setS(s);const x=e*7.3;post(at(s,x,.15),at(s,x,1.1),.025,steel,4);post(at(s,x,1.05),at(s+2.4,x,1.05),.03,steel,4);post(at(s,x,.4),at(s+2.4,x,.4),.02,steel,4);for(let k=1;k<6;k++)post(at(s+k*.4,x,.4),at(s+k*.4,x,1.05),.01,steel,3)}
 const PC=[[.02,.02,.025],[.6,.6,.62],[.05,.08,.2],[.4,.03,.04],[.12,.12,.13],[.7,.55,.1]],KN=['saloon','offroad','tourer','saloon','v10','saloon'];
 [[4420,-1],[4436,1],[4452,-1],[4470,1],[4500,-1],[4512,1]].forEach(([s,e],i)=>{setS(s);const x=e*9.2,h=heading(s)+e*(PI/2+.5),M=mm(tr(at(s,x,0)),rz(-h));if(K.pass)parkedCars.push({s,M,mesh:NS_MESH(KN[i]),paint:PC[i]});
  const f=[sin(h),cos(h),0],r=[cos(h),-sin(h),0],c=add(at(s,x,.72),mul(f,2.2));for(const d of [-.62,.62]){const p=add(c,mul(r,d));em(add(p,[0,0,.08]),add(add(p,mul(r,.24)),[0,0,.08]),add(add(p,mul(r,.24)),[0,0,-.06]),add(p,[0,0,-.06]),[2.6,2.6,2.3])}
  light(add(c,mul(f,4)),[1.3,1.3,1.2],7,{size:2,hc:[.35,.35,.33]})});
 {const s=4520,L=frame(s,-9.2,-1);setS(s);for(const a of [-2,2])for(const v of [-.9,1.9])post(L(a,v,.15),L(a,v,2.6),.04,[.8,.8,.8],4);q(L(-2.3,-1.2,2.6),L(2.3,-1.2,2.6),L(2.3,.5,3.3),L(-2.3,.5,3.3),[.75,.75,.78],8);q(L(-2.3,.5,3.3),L(2.3,.5,3.3),L(2.3,2.2,2.6),L(-2.3,2.2,2.6),[.75,.75,.78],8);
  em(L(-1.8,-1,2.4),L(1.8,-1,2.4),L(1.8,-1,1.1),L(-1.8,-1,1.1),[1.2,1.05,.8]);box(L,-1.6,-.6,1.4,2.2,.15,1.9,[.04,.04,.045],8);box(L,.6,1.6,1.4,2.2,.15,1.9,[.04,.04,.045],8);light(L(0,-2,2),[1.2,1,.7],6,{size:0})}
 // boats along the pier's water side, wheelhouses lit, an anchor light at each masthead (z from the sea: SEA, world.js)
 for(const [s,x] of [[4318,17],[4352,19.5],[4392,17.5],[4300,-18],[4375,-17]]){setS(s);const L=frame(s,x,1),hull=[.6,.6,.58],cab=[.75,.73,.68],Z=SEA;
  box(L,-6,6,-1.8,1.8,Z-.4,Z+.5,[.1,.12,.16],8);box(L,-5.5,5.5,-1.7,1.7,Z+.5,Z+1.3,hull,8);box(L,-1,2.5,-1.1,1.1,Z+1.3,Z+3.1,cab,8);
  em(L(-1,-1.12,Z+2.8),L(2.5,-1.12,Z+2.8),L(2.5,-1.12,Z+2.1),L(-1,-1.12,Z+2.1),[1.5,1.1,.6]);em(L(2.5,1.12,Z+2.8),L(-1,1.12,Z+2.8),L(-1,1.12,Z+2.1),L(2.5,1.12,Z+2.1),[1.5,1.1,.6]);
  post(L(0,0,Z+3.1),L(0,0,Z+10),.06,[.8,.8,.8],4);post(L(0,0,Z+8.5),L(-4.8,0,Z+1.3),.012,[.5,.5,.5],3);post(L(0,0,Z+10),L(5,0,Z+1.3),.012,[.5,.5,.5],3);light(L(0,0,Z+10.1),[1.4,1.4,1.3],4,{size:.9,hc:[.5,.5,.48]});light(L(.7,-2.5,Z+2.2),[1.2,.85,.45],4.5,{size:0})}
}
