// ---------- THE LONG WAY HOME: what stands along the four new legs, the air on each, and the clock ----------
// world.js lays out the line (LEGS: the metres of each leg; JB, where Going Home's road takes over) and draws it; this file builds what is beside it.
// Each leg is built in its own zone (ZN in world.js), so it is only drawn while the car is on it: the joins (a fog bank, the pier shed, a tunnel,
// a bank of sea fog) are where one world is put away and the next brought out, with nothing to see but the inside of the thing the car is in.
const PARK_HERE=[];                 // cars standing on these legs: {mesh, paint, p, M, s}
const FOLK=[];                      // people standing or sitting on these legs and at the gate: {who, p, h, clip, ph, zone, scale}
const shedAt=s=>sm(LEGS.shed.a+8,LEGS.shed.a+30,s)*(1-sm(LEGS.shed.b-30,LEGS.shed.b-8,s));
// ---------- the clock ----------
// Minutes after midnight at each metre: 2:00 at the observatory's gate; the joins are where most of the night goes (a fog bank: five minutes; the pier
// shed: twelve; the tunnel through the headland: an hour and a half; the sea fog: an hour and ten). writing/sunday/SCRIPT.md has the times the lines say:
// twenty to five on the beach, Ashby's four fifty-one, Owen's texts at five past six, 6:20 on the bridge, 7:02 in the last tunnel, the sun at 7:18.
const CLOCK=[[-1e9,120],[0,120],[1,139],[2,140],[3,145],[4,158],[5,158],[6,170],[7,184],[8,185],[9,280],[10,294],[11,296],[12,365],[13,380],[14,400],[15,422],[16,438],[17,439],[18,440],[1e9,440]];
{const P=[S0,LEGS.fog.a,M.j1-30,M.j1+30,LEGS.docks.b,M.j2-20,M.j2+20,LEGS.water.b,M.j3-70,M.j3+70,LEGS.coast.b,LEGS.sea.a+30,JB-40,JB+150,M.tun1[0],M.tun2[0],4822,FINISH,STOPS];
 P.forEach((s,i)=>CLOCK[i+1][0]=s)}
function clockAt(s){for(let i=1;i<CLOCK.length;i++)if(s<=CLOCK[i][0]){const [a,p]=CLOCK[i-1],[b,q]=CLOCK[i];return b>a?mix(p,q,clamp((s-a)/(b-a))):q}return CLOCK[CLOCK.length-1][1]}
// ---------- the air on each leg at night (the dawn is laid over it by lightAt in world.js) ----------
// fogc: colour of the haze; fd: where it begins and where it is whole; amb: moon and sky; far: how far the big things are drawn; mist: [how thick, metres]
// for the joins; ground: mist lying in the hollows
const AIR={
 top:  {fogc:[.035,.045,.075],fd:[60,1500],amb:[.62,.68,.9],far:4200},
 mtn:  {fogc:[.05,.06,.09],fd:[30,700],amb:[.55,.6,.82],far:3000},
 fog:  {fogc:[.13,.14,.17],fd:[4,60],amb:[.7,.72,.8],far:300},
 docks:{fogc:[.1,.08,.07],fd:[12,330],amb:[.55,.52,.58],far:1600},
 shed: {fogc:[.04,.035,.03],fd:[8,160],amb:[.25,.22,.2],far:300},
 water:{fogc:[.075,.08,.115],fd:[18,560],amb:[.62,.64,.8],far:2400},
 tunnel:{fogc:[.09,.06,.032],fd:[10,230],amb:[.42,.34,.24],far:2600},
 coast:{fogc:[.05,.06,.09],fd:[30,1100],amb:[.5,.55,.72],far:4200},
 sea:  {fogc:[.15,.16,.18],fd:[4,70],amb:[.8,.82,.9],far:400}};
function legAir(s){
 const L=LEGS,ease=(A,B,t)=>({fogc:lerp(A.fogc,B.fogc,t),fd:lerp(A.fd,B.fd,t),amb:lerp(A.amb,B.amb,t),far:mix(A.far,B.far,t)});
 let a,mist=[0,10],ground=0;
 if(s<L.mtn.a+600)a=ease(AIR.top,AIR.mtn,sm(L.mtn.a,L.mtn.a+600,s));
 else if(s<L.fog.a){a=ease(AIR.mtn,AIR.fog,sm(L.fog.a-420,L.fog.a+30,s));ground=.8*sm(L.mtn.b-1600,L.mtn.b-300,s)}
 else if(s<M.j1)a=AIR.fog;
 else if(s<L.docks.a+140)a=ease(AIR.fog,AIR.docks,sm(M.j1,L.docks.a+140,s));
 else if(s<L.shed.a)a=ease(AIR.docks,AIR.shed,sm(L.shed.a-30,L.shed.a+20,s));
 else if(s<L.water.a)a=ease(AIR.shed,AIR.water,sm(L.shed.b-30,L.water.a+30,s));
 else if(s<L.tunnel.a+60)a=ease(AIR.water,AIR.tunnel,sm(L.tunnel.a,L.tunnel.a+40,s));
 else if(s<L.coast.a+60)a=ease(AIR.tunnel,AIR.coast,sm(L.tunnel.b-60,L.coast.a+40,s));
 else if(s<L.sea.a)a=ease(AIR.coast,AIR.sea,sm(L.coast.b-260,L.sea.a+20,s));
 else a=AIR.sea;
 // the joins themselves: a fog bank, the sea fog; the pier shed and the tunnel are dark enough inside
 const j1=sm(L.fog.a-120,L.fog.a+40,s)*(1-sm(M.j1+40,L.fog.b+60,s)),j4=sm(L.sea.a-160,L.sea.a+30,s);
 const m=max(j1,j4);if(m>0)mist=[m,mix(260,18,m)];
 return {...a,mist,ground}}
const legStars=s=>s<LEGS.fog.a?1-sm(LEGS.fog.a-900,LEGS.fog.a,s):s>LEGS.coast.a&&s<LEGS.sea.a?.55:0;
const legClouds=s=>s<LEGS.fog.a?.35:s<JB?1:1;
// ---------- building ----------
// zoneRun: build fn's things in a zone; everything put, every lamp, bank, dot and parked car made inside is drawn only while the car is in it
function zoneRun(K,zone,view,fn){const z0=ZONE;ZONE=zone;const d=dots.length,b=beacons.length,k=banks.length,p=PARK_HERE.length;K.put(view);fn();K.put(view);
 for(let i=b;i<beacons.length;i++)beacons[i].zone??=zone;for(let i=k;i<banks.length;i++)banks[i].zone??=zone;for(let i=p;i<PARK_HERE.length;i++)PARK_HERE[i].zone??=zone;
 if(dots.length>d)DOTZ.push([d,dots.length,zone]);ZONE=z0}
// a car standing at road (s, x), turned h from the road's heading
function standCar(mesh,s,x,h,paint,z=0){const p=at(s,x,z);PARK_HERE.push({mesh,paint:paintOf(paint),p,M:mm(tr(p),rz(-heading(s)-h)),s})}
// one person standing (clip 'stand', 'talk', 'sit'), at road (s, x), facing h from the road's heading (0: along the road)
function person(who,s,x,h,clip,o={}){FOLK.push({who,p:o.p||at(s,x,o.z||0),h:(o.H??heading(s)+h),clip,ph:hsh(s,x),s,zone:ZONE,...o})}
// a tree card cross (k 2 lit, k 15 the far forest), and a pine or a cypress
function card(K,p,h,tall,k=2,sh=1,two=1){const {q}=K,w=h*(tall?.33:.41),a=hsh(p[0],p[1])*3,c=mul(tall?[.5,.62,.62]:[.5,.66,.62],sh),t=tall?[.01,0,.46,1]:[.57,0,.92,.609],v=[0,0,h];
 for(let i=0;i<=two;i++){const u=[cos(a+i*1.57)*w,sin(a+i*1.57)*w,0];q(add(sub(p,u),v),add(add(p,u),v),add(p,u),sub(p,u),c,k,t)}}
function legSide(K,s){
 const k=legOf(s);
 if(k==='pre'||k==='top'||k==='mtn')mtnSide(K,s);
 else if(k==='fog')fogSide(K,s);
 else if(k==='docks')docksSide(K,s);
 else if(k==='shed')shedSide(K,s);
 else if(k==='water')waterSide(K,s);
 else if(k==='tunnel')tunnelSide(K,s);
 else coastSide(K,s)}
function buildLegs(K){
 dots.push([0,0,-99,0,0,0,1,0]);                 // dots[0]: Briggs's torch on North Hall (../going-home/landmarks.js torch), moved along at run time
 zoneRun(K,ZN.mtn,2600,()=>mountainLeg(K));
 zoneRun(K,ZN.fog,400,()=>fogLeg(K));
 zoneRun(K,ZN.docks,1400,()=>docksLeg(K));
 zoneRun(K,ZN.shed,500,()=>shedLeg(K));
 zoneRun(K,ZN.water,1800,()=>waterLeg(K));
 zoneRun(K,ZN.tunnel,700,()=>tunnelLeg(K));
 zoneRun(K,ZN.coast,3600,()=>coastLeg(K));
 zoneRun(K,ZN.sea,500,()=>seaLeg(K))}
// the side of the road a thing faces: +1 right, -1 left; which side of the coast the sea is on, so that the hills are toward the sunrise
const SEA=(()=>{let r=0;for(let s=LEGS.coast.a;s<LEGS.coast.b;s+=40){const h=heading(s);r+=cos(h)*SUNXY[0]-sin(h)*SUNXY[1]}return r>0?-1:1})();
// ---------- 1. Conrad's mountain, the other way: down from the top into the fog ----------
// The ground: Conrad's road climbs the mountain's south-west face in long traverses; the hill is the shape the road gives it. Between the traverses it is
// a smooth height field: the road's own height, carried off it with the fall of the face (toward the far side from the top), and blended between roads.
const MTNG=(()=>{const P=[];for(let s=LEGS.pre.a;s<LEGS.mtn.b;s+=6){const p=at(s);P.push([p[0],p[1],p[2],s])}
 const top=at(LEGS.top.b),fall=(x,y)=>-.42*hypot(x-top[0],y-top[1]);
 for(const p of P)p.r=p[2]-fall(p[0],p[1]);
 let lo=[1e9,1e9],hi=[-1e9,-1e9];for(const p of P){lo=[min(lo[0],p[0]),min(lo[1],p[1])];hi=[max(hi[0],p[0]),max(hi[1],p[1])]}
 const near=(x,y)=>{let b=1e9,k=0;for(let i=0;i<P.length;i++){const d=(P[i][0]-x)**2+(P[i][1]-y)**2;if(d<b)b=d,k=i}return [sqrt(b),P[k][3],k]};
 const z=(x,y)=>{let r=0,w=0;for(let i=0;i<P.length;i+=3){const p=P[i],q=1/((p[0]-x)**2+(p[1]-y)**2+60)**1.7;r+=p.r*q;w+=q}return fall(x,y)+r/w};
 return {P,top,lo,hi,near,z}})();
function mtnGround(x,y){const [d,s]=MTNG.near(x,y),c=at(s);let z=MTNG.z(x,y)+(vn(x*.03,y*.03)-.5)*6*sm(14,60,d);const W=roadWide(s);return d<W+1?c[2]-.12:mix(c[2]-.12,z,sm(W+1,W+16,d))}
function mtnSide(K,s){
 const {q,post}=K,b=s+2,W=roadWide(s),W2=roadWide(b),m=MTN.len-(s-LEGS.mtn.a),cn=s>=LEGS.mtn.a&&s<LEGS.mtn.b?MTN.cornerAt?MTN.cornerAt(m):null:null;
 for(const e of [-1,1]){
  const E=(t,x,z=0)=>at(t,e*x,z);
  // verge: gravel shoulder, then the ground
  const D=[0,.7,2.2,5,9,15];const ring=t=>{const w=roadWide(t);return D.map((d,i)=>{const p=at(t,e*(w-.05+d));if(i===0)p[2]-=.02;else if(i===1)p[2]-=.1;else p[2]=mtnGround(p[0],p[1]);return p})};
  const A=ring(s),B=ring(b);for(let i=0;i<D.length-1;i++)q(A[i],B[i],B[i+1],A[i+1],i===0?[.33,.32,.3]:[.95,.97,1],i===0?16:14);
  // the drop side has a rail, except at the corner he waived; his mother's wall round the outside of twelve
  const drop=mtnGround(...E(s,W+9).slice(0,2))<height(s)-1.5,kind=cn?cn.kind:'';
  if(s>=LEGS.mtn.a&&s%4===0&&drop&&kind!=='drop'&&kind!=='wall')K.rail(s,e,W-.57);
  if(kind==='wall'&&drop&&s%2===0)stoneWall(K,s,s+2,e,.1,.95);
  // reflector posts every 24 m, white on the right and amber on the left as on Friday's pass
  if(s%24===0){const p=E(s,W+.55);post(p,add(p,[0,0,1.05]),.05,[.85,.85,.8],4);const r=add(p,[0,0,.92]);q(r,add(r,[.07,0,0]),add(r,[.07,0,.1]),add(r,[0,0,.1]),e>0?[.95,.95,1]:[1,.6,.1],7)}
 }
 // the centre line: none on Conrad's road (a private road); the shader leaves it off
 // chevron boards on the outside of the hairpins
 if(cn&&cn.kind==='hairpin'&&s%8===0){const e=cn.deg>0?1:-1,mid=LEGS.mtn.a+MTN.len-cn.apex;if(abs(s-mid)<26){const p=K.on(s,-e*(W+1.2));post(p(0,0,0),p(0,0,1.2),.05,[.3,.3,.3],4);K.board(p,0,0,1.6,.9,.6,'chev',6)}}
}
function mountainLeg(K){
 const {q,post,fbox,glow,dot}=K,L=LEGS;
 // the ground, a 12 m grid round the road, in tiles
 const g=12,[x0,y0]=[MTNG.lo[0]-260,MTNG.lo[1]-260],nx=ceil((MTNG.hi[0]-MTNG.lo[0]+520)/g),ny=ceil((MTNG.hi[1]-MTNG.lo[1]+520)/g),Z=new Float32Array((nx+1)*(ny+1)),N=new Float32Array((nx+1)*(ny+1));
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=x0+i*g,y=y0+j*g,[d,s]=MTNG.near(x,y),I=j*(nx+1)+i;N[I]=d;let z=MTNG.z(x,y)+(vn(x*.012,y*.012)-.5)*22*sm(40,160,d)+(vn(x*.05,y*.05)-.5)*5*sm(16,50,d);if(d<roadWide(s)+12)z=min(z,height(s))-3;Z[I]=z}
 for(let J=0;J<ny;J+=16)for(let I=0;I<nx;I+=16){
  for(let j=J;j<min(J+16,ny);j++)for(let i=I;i<min(I+16,nx);i++){const k=j*(nx+1)+i,ks=[k,k+1,k+nx+2,k+nx+1];if(ks.every(k=>N[k]>360))continue;
   const P=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b],n)=>[x0+a*g,y0+b*g,Z[ks[n]]]);q(...P,mul([.95,.97,1],.85+.3*hsh(i,j)),14)}
  K.put(1600)}
 // the forest: pines on the face, thinner toward the top; none on the road or the verge
 for(let J=0;J<ny*g;J+=192)for(let I=0;I<nx*g;I+=192){
  for(let y=J;y<J+192;y+=11)for(let x=I;x<I+192;x+=11){const X=x0+x+hsh(x,y)*9,Y=y0+y+hsh(y,x+7)*9,[d,s]=MTNG.near(X,Y);if(d>330||d<roadWide(s)+6)continue;
   const up=1-sm(L.mtn.a+200,L.mtn.a+900,s);if(vn(X*.014,Y*.014)<.3+.3*up||hsh(X,Y)<.15)continue;
   const z=MTNG.z(X,Y)+(vn(X*.012,Y*.012)-.5)*22*sm(40,160,d),tall=hsh(X+1,Y)<.6,h=(tall?20:11)+hsh(X,Y+2)*(tall?16:8);card(K,[X,Y,z-1.2],h,tall,d<90?2:15,.6+.5*hsh(X,Y+5),d<200?1:0)}
  K.put(1500)}
 // the top: the observatory's gate behind the grid, the dome over the wall, the low wall along the terrace road
 {const p=K.on(S0+4.2,0);                  // the gate: Eli's car stands nose to it (S0), Marina is just through (S0 + 9), as the observatory's last picture has them
  const st=[.42,.41,.4],dk=[.16,.16,.17];
  for(const e of [-1,1]){fbox(p,e*4.6-.45,e*4.6+.45,-.45,.45,0,2.6,st,16);fbox(p,e*4.6-.55,e*4.6+.55,-.55,.55,2.6,2.78,st,16);glow(S0+4,p(e*4.6,0,3.1),[1,.8,.55],1.1,8);dot(p(e*4.6,0,3.1),[1,.8,.55],.7);
   fbox(p,e*5.05,e*28,-.3,.3,0,1.3,st,16)}
  // the dome: a drum and a half sphere over the wall, slit shut
  const c=K.on(S0-16,-24);const R=9;for(let i=0;i<24;i++){const a=i/24*TAU,b=(i+1)/24*TAU;q(c(R*cos(a),R*sin(a),0),c(R*cos(b),R*sin(b),0),c(R*cos(b),R*sin(b),7),c(R*cos(a),R*sin(a),7),[.5,.5,.52],16,[i,7,i+1,0]);
   for(let j=0;j<8;j++){const u=j/8*PI/2,v=(j+1)/8*PI/2;q(c(R*cos(u)*cos(a),R*cos(u)*sin(a),7+R*sin(u)),c(R*cos(u)*cos(b),R*cos(u)*sin(b),7+R*sin(u)),c(R*cos(v)*cos(b),R*cos(v)*sin(b),7+R*sin(v)),c(R*cos(v)*cos(a),R*cos(v)*sin(a),7+R*sin(v)),[.62,.63,.66],5)}}
  fbox(c,-14,14,-14,14,-6,0,dk,16);dot(c(0,-9.2,3),[1,.75,.45],.9);
 }
 // the city far below to the east, under the fog: a glow of lamps through it, and the sea of fog itself, from just under the top to the bottom
 {const t=MTNG.top,far=[];for(let i=0;i<900;i++){const a=hsh(i,3)*TAU,r=1800+hsh(i,7)**.6*5200,p=[t[0]+cos(a)*r,t[1]+sin(a)*r,-30+hsh(i,9)*10];if(MTNG.near(p[0],p[1])[0]<500)continue;dot(p,mul([1,.62,.3],.25+.5*hsh(i,11)),1.4+2*hsh(i,13))}
  const fz=height(L.fog.a)+12;for(let i=-8;i<8;i++)for(let j=-8;j<8;j++){const x=t[0]+i*700,y=t[1]+j*700;banks.push([[[x,y,fz],[x+700,y,fz],[x+700,y+700,fz],[x,y+700,fz]],[[0,0],[1,0],[1,1],[0,1]],.95,0])}}
}
// ---------- the fog bank: Conrad's road runs down into the fog and out of it at the docks ----------
function fogSide(K,s){const {q}=K;for(const e of [-1,1]){const W=roadWide(s),A=at(s,e*W),B=at(s+2,e*roadWide(s+2));q(A,B,add(at(s+2,e*(W+6)),[0,0,-.6]),add(at(s,e*(W+6)),[0,0,-.6]),[.3,.3,.3],16);
 if(s%30===0){const p=at(s,e*(W+.55));K.post(p,add(p,[0,0,1.05]),.05,[.85,.85,.8],4);const r=add(p,[0,0,.92]);q(r,add(r,[.07,0,0]),add(r,[.07,0,.1]),add(r,[0,0,.1]),e>0?[.95,.95,1]:[1,.6,.1],7)}}}
function fogLeg(K){const L=LEGS;for(let s=L.fog.a-200;s<L.fog.b+200;s+=14)for(const e of [-1,1])veil(s,e*(4+hsh(s,e)*5),9+hsh(e,s)*6,6+hsh(s,3)*4,.8)}
// ---------- 2. the docks, past Siberia ----------
// Kessler Street as Gemini drives it (../going-home/landmarks.js street(): the brick works, the sheds, Siberia's front and its neighbours), laid along
// the first part of this leg: Going Home's road is moved here for as long as street() takes to build, then put back (transplant below).
// Then the container yards and the cranes, the water on the left.
function transplant(from,to,len,fn){
 // the line from metres [from, from + len] is copied over Going Home's [to, to + len]; fn builds there; then everything is put back as it was
 const i0=to-roadStart,j0=from-roadStart,n=len+8,saveT=track.slice(i0-4,i0+n),saveH=hd.slice(i0,i0+n+8),saveZ=hz.slice(i0,i0+n+8);
 for(let k=-4;k<n;k++)track[i0+k]=track[j0+k];for(let k=0;k<n+8;k++){hd[i0+k]=hd[j0+k];hz[i0+k]=hz[j0+k]}
 try{fn()}finally{for(let k=-4;k<n;k++)track[i0+k]=saveT[k+4];for(let k=0;k<n+8;k++){hd[i0+k]=saveH[k];hz[i0+k]=saveZ[k]}}}
const KESS=()=>LEGS.docks.a+20;     // where Kessler Street's s = -160 falls on this leg: its cross street (s 262), where Gemma comes out, at a quarter
function docksSide(K,s){
 const {q,post}=K,b=s+2,W=roadWide(s),W2=roadWide(b),kz=.16,u=s-KESS()-160;     // u: Kessler Street's own metres
 for(const e of [-1,1]){const E=(t,x,z=0)=>at(t,e*x,z);
  q(E(s,W),E(b,W2),E(b,W2,kz),E(s,W,kz),[.34,.34,.35],16);q(E(s,W,kz),E(b,W2,kz),E(b,W2+.25,kz),E(s,W+.25,kz),[.4,.4,.41],16);
  const far=e===SEA_D&&!(u>-170&&u<520)?6.5:14;q(E(s,W+.25,kz),E(b,W2+.25,kz),E(b,W+far,kz),E(s,W+far,kz),[.2,.2,.212],28,[W,s,W+far,b]);
  if(s%36===0&&!(u>-170&&u<520))K.lamp(s,e*(W+.75),7.6,-1.9*e,SODIUM,42)}
}
const SEA_D=-1;                     // the harbour is on the left on the docks and the waterfront
function docksLeg(K){
 const {q,post,fbox,glow,dot,board}=K,L=LEGS,a=L.docks.a,b=L.docks.b;
 // Kessler Street: the stretch Gemini starts on, Siberia on the right, the works and the sheds
 transplant(KESS(),-160,690,()=>{street(K)});K.put(700);
 // the cross street Gemma and the two come out of (Kessler Street's own T, on the right, at street() s 262: here)
 // beyond it: the container yards on the left to the quay, cranes over them, sheds and works on the right
 const u0=KESS()+690;
 for(let s=u0+30;s<b-40;s+=90){works(K,s,1,60+hsh(s,1)*30,24,2+floor(hsh(s,2)*3),{c:[.24+hsh(s,3)*.12,.17,.14],docks:[-12,8]});if(hsh(s,4)<.5)shed(K,s+45,1,40,28,8,[.18,.22,.24],{doors:[-6,8]})}
 for(let s=u0;s<b;s+=46){const p=K.on(s,-(roadWide(s)+12));containers(K,p,0,0,3+floor(hsh(s,5)*4),s);fence(K,s,s+46,-(roadWide(s)+7),2.4)}
 // the quay and the harbour water on the left; cranes standing over the yards, a red light on each
 for(let s=a-200;s<b+200;s+=40){const A=at(s,-60,-.2),B=at(s+40,-60,-.2),C=at(s+40,-480,seaZ),D=at(s,-480,seaZ);q(at(s,-7,-.18),at(s+40,-7,-.18),B,A,[.15,.15,.16],28,[0,0,1,1]);q(A,B,add(B,[0,0,-4]),add(A,[0,0,-4]),[.3,.3,.31],16);q(add(A,[0,0,-4.6]),add(B,[0,0,-4.6]),C,D,[.11,.165,.25],12)}
 for(const f of [.28,.46,.63,.8]){const s=a+(b-a)*f,p=K.on(s,-52),c=[.55,.22,.1];for(const [u,v] of [[-6,-6],[6,-6],[-6,6],[6,6]])post(p(u,v,0),p(u,v,34),.5,c,6);fbox(p,-7,7,-7,7,34,37,c,5);fbox(p,-3,3,-40,26,37,40,c,5);fbox(p,-4,4,-12,-4,40,44,mul(c,.8),5);dot(p(0,-40,41),[1,.12,.06],1.6,.4);dot(p(0,26,41),[1,.12,.06],1.6,.7)}
 // a ship at the quay, lit at the bridge
 {const s=a+(b-a)*.55,p=K.on(s,-95);fbox(p,-11,11,-90,90,-4,8,[.12,.13,.15],5);fbox(p,-9,9,40,70,8,22,[.6,.6,.58],16);for(let i=0;i<5;i++){dot(p(-9.1,44+i*5,18),[1,.85,.55],.9)}glow(s,p(0,55,24),[1,.85,.6],2,0)}
 // the far lights of the city across the water
 for(let i=0;i<500;i++){const s=a+(b-a)*hsh(i,1),p=at(s,-(600+hsh(i,2)*1400),2+hsh(i,3)*40);dot(p,mul([1,.66,.34],.4+.6*hsh(i,4)),1.2+hsh(i,5)*2)}
 // a garage open all night on the right at .60: Odell and Pru, and a car on the ramp (their lines are on the radio)
 {const s=a+(b-a)*.6,p=K.on(s,roadWide(s)+14);fbox(p,-8,8,-12,12,0,6,[.3,.3,.32],21,[.1,.1,.1],5);fbox(p,-8.2,-8,-6,6,0,4.4,[1,.85,.6],7);glow(s,p(-9,0,3.5),[1,.85,.6],2.4,26);standCar('sedan',s+2,roadWide(s)+9,PI/2,[.4,.08,.06])}
 // parked cars along the kerb on the right
 for(let s=u0+20;s<b-60;s+=70)if(hsh(s,8)<.6)standCar(['sedan','suv','towncar'][floor(hsh(s,9)*3)],s,roadWide(s)+2.4,0,[[.2,.22,.25],[.4,.4,.42],[.12,.06,.05],[.05,.08,.12]][floor(hsh(s,10)*4)])
}
// ---------- the pier shed: the docks go into it; the waterfront comes out ----------
function shedSide(K,s){const {q}=K;for(const e of [-1,1]){const W=roadWide(s);q(at(s,e*W),at(s+2,e*W),at(s+2,e*(W+3),.02),at(s,e*(W+3),.02),[.2,.2,.21],28,[0,s,1,s+2])}}
function shedLeg(K){
 const {q,post,fbox,glow}=K,L=LEGS,a=L.shed.a,b=L.shed.b,H=9,X=9;
 for(let s=a;s<b;s+=4){const n=s+4,c=[.2,.24,.26];
  for(const e of [-1,1])q(at(s,e*X,H),at(n,e*X,H),at(n,e*X,0),at(s,e*X,0),c,21,[s*.25,H,n*.25,0]);
  q(at(s,-X,H),at(n,-X,H),at(n,0,H+2.4),at(s,0,H+2.4),mul(c,.7),21,[s*.25,0,n*.25,1]);q(at(s,0,H+2.4),at(n,0,H+2.4),at(n,X,H),at(s,X,H),mul(c,.7),21,[s*.25,0,n*.25,1]);
  if(s%12===0){for(const e of [-1,1])post(at(s,e*(X-.3),0),at(s,e*(X-.3),H),.14,[.25,.22,.2],5);post(at(s,-X,H),at(s,X,H),.12,[.25,.22,.2],5)}
  if(s%24===8){post(at(s,0,H+1.6),at(s,0,H-.6),.02,DARK,3);post(at(s,0,H-.8),at(s,0,H-.55),.34,[1.2,.9,.55],8,.12,7);glow(s,at(s,0,H-1),[1,.78,.5],1.2,14)}
  // stacked nets and pallets along the walls
  if(hsh(s,1)<.3)for(const e of [-1,1]){const p=K.on(s,e*(X-1.6));fbox(p,-1,1,-1.2,1.2,0,.4+hsh(s,e)*1.6,[.32,.24,.16],22)}}
 // the two ends: an open door in a corrugated end wall, gable above
 for(const [s,d] of [[a,-1],[b,1]]){const p=K.on(s,0);fbox(p,-X,-5.2,-.15,.15,0,H,[.22,.26,.28],21);fbox(p,5.2,X,-.15,.15,0,H,[.22,.26,.28],21);fbox(p,-5.2,5.2,-.15,.15,6.4,H,[.22,.26,.28],21);
  q(p(-X,0,H),p(X,0,H),p(0,0,H+2.4),p(0,0,H+2.4),[.2,.23,.25],21);glow(s+d*2,p(0,d*.4,7),SODIUM,1.6,30)}
 // PIER 9 on the gable over the way in
 K.board(K.on(a-.3,0),0,0,7.8,4.2,.8,'pier',6)
}
// ---------- 3. the waterfront, past Altair ----------
function waterSide(K,s){
 const {q}=K,b=s+2,W=roadWide(s),W2=roadWide(b),kz=.16;
 for(const e of [-1,1]){const E=(t,x,z=0)=>at(t,e*x,z);
  q(E(s,W),E(b,W2),E(b,W2,kz),E(s,W,kz),[.34,.34,.35],16);q(E(s,W,kz),E(b,W2,kz),E(b,W2+.25,kz),E(s,W+.25,kz),[.4,.4,.41],16);
  const far=e===SEA_D?9:12;q(E(s,W+.25,kz),E(b,W2+.25,kz),E(b,W2+far,kz),E(s,W+far,kz),e===SEA_D?[.22,.2,.19]:[.2,.2,.212],28,[W,s,W+far,b]);
  // the promenade railing on the water side, lamp standards on both
  if(e===SEA_D&&s%3===0){const p=E(s,W+far-.3);K.post(p,add(p,[0,0,1.05]),.025,DARK,4);if(s%6===0)K.post(add(p,[0,0,1.05]),add(E(s+6,W+far-.3),[0,0,1.05]),.03,DARK,4)}
  if(s%30===0){const p=E(s,W+.8);K.lantern(p,s,4.2,e===SEA_D?18:0)}}
}
function waterLeg(K){
 const {q,post,fbox,glow,dot,board}=K,L=LEGS,a=L.water.a,b=L.water.b,alt=a+(b-a)*.05;
 // the water on the left, its far shore lights; the buildings on the right: hotels, a terrace of bars, all lit late
 for(let s=a-200;s<b+200;s+=40){const A=at(s,SEA_D*(roadWide(s)+9),-.5),B=at(s+40,SEA_D*(roadWide(s+40)+9),-.5);q(A,B,add(B,[0,0,-3.4]),add(A,[0,0,-3.4]),[.32,.31,.3],27,[s,0,s+40,3.4]);
  q(add(A,[0,0,-3.6]),add(B,[0,0,-3.6]),at(s+40,SEA_D*700,seaZ),at(s,SEA_D*700,seaZ),[.11,.165,.25],12)}
 for(let i=0;i<700;i++){const s=a-300+(b-a+600)*hsh(i,1),p=at(s,SEA_D*(500+hsh(i,2)*1500),2+hsh(i,3)*60);dot(p,mul(hsh(i,6)<.2?[.6,.75,1]:[1,.66,.34],.4+.6*hsh(i,4)),1.2+hsh(i,5)*2)}
 for(let s=a+30;s<b-30;s+=30+hsh(s,1)*20){const w=24+hsh(s,2)*20,h=10+hsh(s,3)*34,p=K.on(s,roadWide(s)+14+w/2);if(abs(s-alt)<60)continue;
  fbox(p,-w/2,w/2,-14,14,-.2,h,[.2+hsh(s,4)*.1,.18,.17],11,[.1,.1,.1],5);}
 // Altair: the club, its long canopy and its name in blue light; the sidewalk full of people in evening clothes
 {const p=K.on(alt,roadWide(alt)+20);fbox(p,-18,18,-30,30,-.2,16,[.12,.12,.14],5);fbox(p,-18.2,-18,-28,28,2,15.5,[.16,.17,.2],11,[.1,.1,.1],5);
  fbox(p,-18,-8,-10,10,3.3,3.7,[.06,.06,.07],5);for(const v of [-9.6,9.6])post(p(-17,v,0),p(-17,v,3.3),.05,[.7,.6,.4],5);for(let v=-9;v<=9;v+=1.5)post(p(-17.8,v,3.25),p(-17.8,v,3.3),.08,[1.2,1,.7],5,.08,7);
  board(K.on(alt,roadWide(alt)+1.7),0,0,6,8,1.6,'altair',9,[1.6,1.6,1.6]);glow(alt,p(-18.6,0,6),[.45,.7,1],2.4,30);glow(alt,p(-18.4,-6,2.8),[1,.8,.5],1.6,24);
  q(p(-17.9,-12,.17),p(-17.9,12,.17),p(-6.5,12,.17),p(-6.5,-12,.17),[.35,.06,.06],5);   // the carpet to the kerb
  const crowd=['f_m1','f_w1','f_m2','f_w2','f_m3','f_w3','f_m1','f_w2','f_m2','f_w1','f_m3','f_w3'];
  crowd.forEach((w,i)=>{const s=alt-11+i*2+hsh(i,1)*1.2,x=roadWide(s)+1.4+hsh(i,2)*4.2;person(w,s,x,-PI/2+(hsh(i,3)-.5)*1.4,i%3?'talk':'stand',{wave:1})});
  person('f_altairdoor',alt+10.5,roadWide(alt)+6.2,-PI/2,'stand');
  for(let i=0;i<3;i++)standCar(['towncar','sedan','towncar'][i],alt-30+i*7,roadWide(alt)-1.2,0,[[.02,.02,.025],[.1,.1,.11],[.02,.02,.025]][i])}
 // the waterfront's moorings: masts and a riding light each
 for(let s=a+40;s<b;s+=11){if(hsh(s,7)<.55)continue;const p=at(s,SEA_D*(roadWide(s)+20+hsh(s,8)*40),-3);post(p,add(p,[0,0,9+hsh(s,9)*8]),.06,[.6,.6,.62],4);dot(add(p,[0,0,10+hsh(s,9)*8]),[1,.95,.85],.6)}
}
// ---------- the tunnel through the headland: the waterfront goes in, the coast road comes out ----------
function tunnelSide(K,s){const L=LEGS,a=L.tunnel.a+20,b=L.tunnel.b-30;if(s>=a&&s<b)boreRing(K,s);else{const {q}=K;for(const e of [-1,1]){const W=roadWide(s);q(at(s,e*W),at(s+2,e*W),at(s+2,e*(W+4),.1),at(s,e*(W+4),.1),[.28,.27,.26],16)}}}
function tunnelLeg(K){
 const {q}=K,L=LEGS,a=L.tunnel.a+20,b=L.tunnel.b-30;
 portal(K,a,-1);portal(K,b,1);
 // the headland over it: rock faces from the portals up and away
 for(let s=a-30;s<b+30;s+=6){const into=min(s-a,b-s);for(const e of [-1,1]){let A=null;for(const x of [8.6,12,18,28,44,70]){const top=into>0?14+into*.4+x*.5:max(0,14+into*.9+x*.4);
   const p=at(s,e*x,top),n=at(s+6,e*x,top+(into>0?.4*sign(b-s-into):0));if(A){q(A[0],A[1],n,p,[.95,.97,1],14)}A=[p,n]}}
  if(s>a+2&&s<b-2){const t=at(s,0,14+min(s-a,b-s)*.4);q(at(s,-8.6,14+min(s-a,b-s)*.4),at(s+6,-8.6,14+min(s+6-a,b-s-6)*.4),at(s+6,8.6,14+min(s+6-a,b-s-6)*.4),at(s,8.6,14+min(s-a,b-s)*.4),[.95,.97,1],14)}}
}
// ---------- 4. the coast road ----------
// No town, no lamps. The sea on one side under the cliffs, the hills on the other, toward the light coming up behind them.
// The coast's own ground across the road: x metres off the road (+ toward the hills), z metres above or below it
function coastZ(s,x){const L=LEGS,c=s-L.coast.a,beach=1-sm(380,700,c),cliff=sm(380,800,c);
 const side=x*SEA>0?-1:1,d=abs(x)-roadWide(s);if(d<=0)return 0;   // SEA is the sea's side of the road (x * SEA > 0)
 if(side>0)return d<1?-.05:min(40,(d-1)*(.32+.2*vn(s*.01,3))+(vn(s*.02,d*.04)-.5)*6*sm(4,30,d));     // up into the hills
 const zr=height(s);return max(seaZ+.3-zr,-d*(beach*.08+cliff*(1.6+.8*vn(s*.013,1)))*sm(0,3,d))}
function coastSide(K,s){
 const {q,post}=K,b=s+2,W=roadWide(s),W2=roadWide(b),L=LEGS;
 for(const e of [-1,1]){const D=e*SEA>0?[0,.6,3,8,16,30]:[0,.6,2,5,9,14];
  const ring=t=>{const w=roadWide(t);return D.map(d=>{const x=e*(w+d),z=coastZ(t,x);return at(t,x,d<.1?-.02:z)})};
  const A=ring(s),B=ring(b);for(let i=0;i<D.length-1;i++)q(A[i],B[i],B[i+1],A[i+1],i===0?[.3,.29,.27]:[.95,.97,1],i===0?16:14);
  // a rail on the cliff side, posts on the hill side
  if(e*SEA>0&&s%4===0&&s>L.coast.a+600)K.rail(s,e,W-.57);
  if(s%24===0){const p=at(s,e*(W+.55));post(p,add(p,[0,0,1.05]),.05,[.85,.85,.8],4);const r=add(p,[0,0,.92]);q(r,add(r,[.07,0,0]),add(r,[.07,0,.1]),add(r,[0,0,.1]),e>0?[.95,.95,1]:[1,.6,.1],7)}}
}
const GRANT=()=>LEGS.coast.a+(LEGS.coast.b-LEGS.coast.a)*.355,ALEX=()=>LEGS.coast.a+(LEGS.coast.b-LEGS.coast.a)*.64,BEACH=()=>LEGS.coast.a+(LEGS.coast.b-LEGS.coast.a)*.12;
function coastLeg(K){
 const {q,post,fbox,glow,dot,board}=K,L=LEGS,a=L.coast.a,b=L.coast.b;
 // the hills: rows of ground rising away from the road, in tiles
 for(let s0=a-200;s0<b+200;s0+=120){for(let s=s0;s<s0+120;s+=10){for(const [x0,x1] of [[30,60],[60,110],[110,190],[190,320]]){const X0=SEA*-1*x0,X1=SEA*-1*x1;
   const h=(t,x)=>{const d=abs(x)-roadWide(t);return min(40,max(0,d-1)*(.32+.2*vn(t*.01,3)))+(vn(t*.006,d*.01)-.5)*30*sm(40,150,d)+(d>150?(d-150)*.35:0)};
   q(at(s,X0,h(s,X0)),at(s+10,X0,h(s+10,X0)),at(s+10,X1,h(s+10,X1)),at(s,X1,h(s,X1)),[.95,.97,1],14)}}K.put(2400)}
 // the sea: from the foot of the cliffs to the horizon, and the surf along the foot
 for(let s=a-400;s<b+400;s+=80){const A=at(s,SEA*20,0),B=at(s+80,SEA*20,0);A[2]=B[2]=seaZ;q(A,B,[...at(s+80,SEA*2600).slice(0,2),seaZ],[...at(s,SEA*2600).slice(0,2),seaZ],[.1,.14,.2],19)}
 K.put(4000);
 for(let s=a;s<b;s+=6){const d=(()=>{for(let d=3;d<80;d+=1)if(coastZ(s,SEA*(roadWide(s)+d))+height(s)<=seaZ+.5)return roadWide(s)+d;return 80})();
  // the surf: the line breaking at the foot, and two more coming in behind it
  for(const [o,k,hh] of [[1,.5,.9],[7+3*vn(s*.02,1),.42,.7],[17+6*vn(s*.013,2),.3,.6]]){const p=at(s,SEA*(d+o)),n=at(s+6,SEA*(d+o));p[2]=n[2]=seaZ+.08;banks.push([[p,n,add(n,[0,0,hh]),add(p,[0,0,hh])],[[0,0],[1,0],[1,1],[0,1]],k,1])}}
 // the far shore across the bay: a town's lights low on the water, and a few strung along the shore road
 for(const [f,nn] of [[.25,60],[.7,45],[1.05,30]]){const s0=a+(b-a)*f;for(let i=0;i<nn;i++){const t=s0+(hsh(i,f*7)-.5)*260,p=at(t,SEA*(2150+hsh(i,f*3)*250),0);p[2]=seaZ+1+hsh(i,f*5)**2*28;dot(p,mul([1,.72,.4],.45+.55*hsh(i,f*9)),1.4+1.6*hsh(i,f*11),hsh(i,f*13)<.04?hsh(i,1):0)}}
 for(let t=a-300;t<b+300;t+=55){const p=at(t,SEA*(2280+60*vn(t*.003,4)),0);p[2]=seaZ+2;dot(p,[1,.7,.38],1.2)}
 // cypresses and scrub on the hills, fewer near the road
 for(let s=a;s<b;s+=7)for(let i=0;i<2;i++){if(hsh(s,i)<.45)continue;const x=-SEA*(roadWide(s)+6+hsh(s,i+3)**1.5*120),z=coastZ(s,x);if(abs(x)>30&&abs(x)<320){const d=abs(x)-roadWide(s),t=at(s,x,min(40,max(0,d-1)*(.32+.2*vn(s*.01,3)))+(vn(s*.006,d*.01)-.5)*30*sm(40,150,d)+(d>150?(d-150)*.35:0)-1);card(K,t,6+hsh(s,i+7)*12,hsh(s,i+9)<.5,abs(x)<80?2:15,.55+.4*hsh(s,i))}
  else card(K,at(s,x,z-.6),3+hsh(s,i+7)*5,false,2,.5+.4*hsh(s,i))}
 // the beach: Coralie by a driftwood fire, her soup pot on it
 {const s=BEACH(),x=SEA*(roadWide(s)+24),z=max(seaZ+1.2,height(s)+coastZ(s,x)),p=[...at(s,x).slice(0,2),z],f=add(p,[SEA*1.5,1.2,0]);
  q(add(p,[-30,-30,-.05]),add(p,[30,-30,-.05]),add(p,[30,30,-.05]),add(p,[-30,30,-.05]),[.42,.38,.32],28,[0,0,4,4]);
  for(let i=0;i<5;i++){const a=i*1.3;post(add(f,[cos(a)*.5,sin(a)*.5,0]),add(f,[-cos(a)*.5,-sin(a)*.5,.25]),.06,[.25,.18,.12],4)}
  post(add(f,[0,0,.35]),add(f,[0,0,.6]),.22,[.2,.2,.22],8);
  // a proper bonfire: a stack of driftwood and the flames on it, its light on the sand and on them, seen from the road above
  for(let i=0;i<9;i++){const a=i*.7,r=.9+.3*hsh(i,5);post(add(f,[cos(a)*r,sin(a)*r,0]),add(f,[0,0,1.3+.3*hsh(i,6)]),.07,[.22,.15,.1],4)}
  for(const [h,w,c] of [[1.9,1.5,[1.7,.62,.16]],[1.3,1.0,[2,1.05,.3]],[.8,.7,[2.2,1.5,.6]]])for(const a of [0,PI/3,2*PI/3]){const u=[cos(a)*w/2,sin(a)*w/2,0];q(add(f,[-u[0],-u[1],.1]),add(f,[u[0],u[1],.1]),add(f,[u[0],u[1],h]),add(f,[-u[0],-u[1],h]),c,17)}
  glow(s,add(f,[0,0,1.1]),[1,.55,.2],4.2,60);dot(add(f,[0,0,1]),[1,.55,.18],3.5,.35);FIRE_AT=add(f,[0,0,1]);
  // the others round it: two standing, one sitting with her
  person('f_m2',s,0,0,'talk',{p:add(f,[1.9*SEA,-1.1,0]),H:atan2(-1.9*SEA,1.1)});person('f_w2',s,0,0,'stand',{p:add(f,[-.6*SEA,2.1,0]),H:atan2(.6*SEA,-2.1)});person('f_m1',s,0,0,'stand',{p:add(f,[2.4*SEA,1.3,0]),H:atan2(-2.4*SEA,-1.3)});
  person('w_coralie',s,0,0,'sit',{p:add(p,[0,0,0]),H:atan2(f[0]-p[0],f[1]-p[1]),wave:1})}
 // Grant's gate: two stone posts and a five-bar gate on the hill side, a mailbox, the drive going up; nine dogs sitting in a row by the road
 {const s=GRANT(),e=-SEA,W=roadWide(s),p=K.on(s,e*(W+4));
  for(const v of [-3.2,3.2]){fbox(p,-.4,.4,v-.4,v+.4,0,1.6,[.45,.42,.38],27);fbox(p,-.5,.5,v-.5,v+.5,1.6,1.75,[.5,.47,.42],16)}
  for(const z of [.3,.6,.9,1.2])post(p(0,-2.8,z),p(0,2.8,z),.05,[.55,.5,.42],4);post(p(0,-2.8,.3),p(0,2.8,1.2),.05,[.55,.5,.42],4);
  fbox(p,-1.5,-1.3,4.4,4.6,0,1.1,[.3,.3,.3],5);fbox(p,-1.7,-1.1,4.2,4.8,1.1,1.45,[.15,.2,.4],5);
  q(at(s-3,e*W),at(s+3,e*W),at(s+3,e*(W+40),8),at(s-3,e*(W+40),8),[.33,.3,.26],28,[0,0,1,4]);
  board(K.on(s+5,e*(W+1.4)),0,0,1.6,1.2,.5,'grant',6);
  for(let i=0;i<9;i++)dog(K,s-10+i*1.35+hsh(i,1)*.3,e*(W+1.1+hsh(i,2)*.4),i);
  person('v_grant',s+.5,e*(W+3.2),-e*PI/2,'stand')}
 // Alexander's Ford GT on the shoulder, hazards on, and Alexander on its roof
 {const s=ALEX(),x=SEA*(roadWide(s)+2.3);standCar('aria',s,x,.05,GTSILVER_P);ALEX_AT={s,x};
  person('v_alexander',s,x,PI/2*SEA*-1,'talk',{z:1.2,wave:1})}
 // the far light behind the hills, toward the sunrise
}
let ALEX_AT=null,FIRE_AT=null;
const GTSILVER_P=paintFinish([.50,.505,.50],{flake:.6,rims:'silver'});
// a dog sitting, facing the road: haunches, chest, head, ears; nine of them, nine colours
function dog(K,s,x,i){const {fbox,post}=K,e=sign(x),c=[[.12,.09,.07],[.5,.36,.2],[.85,.8,.7],[.2,.2,.2],[.6,.45,.3],[.08,.07,.07],[.7,.55,.35],[.35,.25,.18],[.9,.88,.82]][i],sz=.75+hsh(i,3)*.5,p=K.frame(at(s,x),heading(s)-e*PI/2);
 const S=v=>v*sz;fbox(p,S(-.16),S(.16),S(-.3),S(.05),0,S(.32),c,5);post(p(0,S(-.08),S(.2)),p(0,S(.12),S(.62)),S(.13),c,6,S(.1));fbox(p,S(-.1),S(.1),S(.05),S(.33),S(.6),S(.8),c,5);
 fbox(p,S(-.06),S(.06),S(.3),S(.42),S(.62),S(.72),mul(c,.8),5);for(const u of [-1,1])post(p(u*S(.07),S(.12),S(.78)),p(u*S(.09),S(.1),S(.92)),S(.035),mul(c,.7),4,S(.01));
 for(const u of [-1,1])post(p(u*S(.07),S(.12),0),p(u*S(.07),S(.12),S(.35)),S(.03),c,4);post(p(0,S(-.3),S(.05)),p(e*S(.25),S(-.4),S(.02)),S(.03),c,4)}
// ---------- the sea fog: the coast goes into it; the bridge approach comes out ----------
function seaLeg(K){const L=LEGS;for(let s=L.sea.a-200;s<JB+180;s+=12)for(const e of [-1,1])veil(s,e*(4+hsh(s,e)*5),10+hsh(e,s)*6,7+hsh(s,3)*4,.9)}
