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
 top:  {fogc:[.06,.075,.12],fd:[60,1600],amb:[.76,.83,1.06],far:4200},     // moonlight: blue-grey, so the forms read (Friday's night is the measure)
 mtn:  {fogc:[.075,.09,.135],fd:[40,900],amb:[.72,.8,1.02],far:3000},
 fog:  {fogc:[.13,.14,.17],fd:[4,60],amb:[.7,.72,.8],far:300},
 docks:{fogc:[.1,.08,.07],fd:[12,330],amb:[.55,.52,.58],far:1600},
 shed: {fogc:[.04,.035,.03],fd:[8,160],amb:[.25,.22,.2],far:300},
 water:{fogc:[.075,.08,.115],fd:[18,560],amb:[.62,.64,.8],far:2400},
 tunnel:{fogc:[.09,.06,.032],fd:[10,230],amb:[.42,.34,.24],far:2600},
 coast:{fogc:[.075,.09,.14],fd:[40,1300],amb:[.72,.78,.98],far:4200},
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
  const A=ring(s),B=ring(b);for(let i=0;i<D.length-1;i++)q(A[i],B[i],B[i+1],A[i+1],i===0?[.33,.32,.3]:[.9+.1*i/D.length,.55,0],i===0?16:52);   // gravel, then grass (world.js k 52)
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
   const P=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b],n)=>[x0+a*g,y0+b*g,Z[ks[n]]]);q(...P,[1,.55,0],52)}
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
 // fix-clipping: the row is laid outward from 12 m off the kerb (containers() stacks toward +u, which is toward the road on the left)
 for(let s=u0;s<b;s+=46){const p=K.on(s,-(roadWide(s)+12)),n=3+floor(hsh(s,5)*4);containers(K,p,-n*2.7,0,n,s);fence(K,s,s+46,-(roadWide(s)+7),2.4)}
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
function tunnelSide(K,s){const L=LEGS,a=L.tunnel.a+20,b=L.tunnel.b-30;if(s>=a&&s<b)boreRing(K,s);else{const {q}=K;for(const e of [-1,1]){const W=roadWide(s);q(at(s,e*W),at(s+2,e*W),at(s+2,e*(W+3),.1),at(s,e*(W+3),.1),[.28,.27,.26],16)}}}
// The headland: one height field in road metres (s along, x across, z over the road) with the bore through its foot. Over the bore it climbs to a
// rounded crest some fifty metres up; outside each portal the road runs in a cut between rock walls standing just behind the portal's stepped wing
// walls; toward the sea it falls in cliffs to the water, inland it runs down into the hills. Where the field stops (the waterfront side and the coast
// side) a skirt drops it to the ground, so it reads as a rock face with the portal set into it. Ground kind 52 (world.js): grass on top, rock where steep.
function headlandZ(s,x){const L=LEGS,a=L.tunnel.a+20,b=L.tunnel.b-30,into=min(s-a,b-s),ax=abs(x),sea=x*SEA>0,d=max(0,-into);
 const crest=into>0?13+38*sm(0,110,into)+(vn(s*.013,4)-.5)*14*sm(20,90,into):15*(1-sm(0,80,d))+4*(1-sm(30,140,d))+(vn(x*.05,s*.05+2)-.5)*7*sm(12,30,abs(x));
 const wide=((sea?66:100)+(vn(s*.011,sea?1:2)-.5)*30)*(1-.45*sm(0,26,d));
 let h=crest*(1-sm(14,wide,ax)**1.3);
 if(sea)h=mix(h,seaZ-height(s)-1.5,sm(wide*.8,wide+30,ax));else h=max(h,(ax-wide)*.12);
 h+=((vn(s*.07,x*.07)-.5)*5+(vn(s*.21+3,x*.21)-.5)*1.6)*sm(9.5,16,ax);
 if(into<=.5){const cx=9+d*.46;h*=sm(cx,cx+3+d*.05,ax)}
 return h}
function tunnelLeg(K){
 const {q}=K,L=LEGS,a=L.tunnel.a+20,b=L.tunnel.b-30;
 portal(K,a,-1);portal(K,b,1);
 const S=[a-24,a-20,a-15,a-11,a-7,a-4,a-2,a-.6,a+.45,a+3,a+7,a+12,a+18];for(let s=a+26;s<b-20;s+=8)S.push(s);S.push(b-18,b-12,b-7,b-3,b-.45,b+.6,b+2,b+4,b+7,b+11,b+15,b+20,b+25,b+30);
 const OFF=[0,1.5,3.5,6,9.5,14,20,28,38,50,64,80,98,120,145,175];
 const cols=s=>{const W=roadWide(s)+3,X=[];for(let i=OFF.length-1;i>=0;i--)X.push(-(W+OFF[i]));X.push(-W/2,0,W/2);for(const o of OFF)X.push(W+o);return X};
 const roof=s=>s>a&&s<b,C=OFF.length;    // columns C-1 .. C+3 are the middle (over the road): only over the bore
 const col=(s,h)=>[.95,.45,0];
 let prev=null;
 for(const s of S){const X=cols(s),P=X.map(x=>{const h=headlandZ(s,x);return at(s,x,h)});P.s=s;P.h=X.map(x=>headlandZ(s,x));
  if(prev){for(let i=0;i<X.length-1;i++){const mid=i>=C-1&&i<C+3;if(mid&&!(roof(s)&&roof(prev.s)))continue;if(max(P.h[i],P.h[i+1],prev.h[i],prev.h[i+1])<.2)continue;
    q(prev[i],P[i],P[i+1],prev[i+1],col(s,i),52)}}
  // the face over each portal, from the top of its stonework up to the rock
  if(s===a+.45||s===b-.45)for(let i=C-1;i<C+3;i++)q(at(s,X[i],10.2),at(s,X[i+1],10.2),P[i+1],P[i],col(s,i),52);
  prev=P}
 // the skirts where the field stops: a rock face down to the ground
 for(const s of [S[0],S[S.length-1]]){const X=cols(s);for(let i=0;i<X.length-1;i++){if(i>=C-1&&i<C+3)continue;const h0=headlandZ(s,X[i]),h1=headlandZ(s,X[i+1]);if(max(h0,h1)<.2)continue;
   const z0=X[i]*SEA>0?seaZ-height(s)-2:-1.5;q(at(s,X[i],h0),at(s,X[i+1],h1),at(s,X[i+1],z0),at(s,X[i],z0),col(s,i),52)}}
 // a few dark cypress and scrub on the top, leaning away from the sea
 for(let s=a+10;s<b-10;s+=9)for(let i=0;i<2;i++){if(hsh(s,i+40)<.5)continue;const x=(hsh(s,i+41)-.5)*150;if(abs(x)<14)continue;const z=headlandZ(s,x);if(z<4)continue;bush(K,at(s,x,z-.3),2+hsh(s,i+42)*3,1.6+hsh(s,i+43)*2.4)}
}
// a low bush or a wind-cut cypress: three crossed cards of the fir picture, squashed wide (coyote brush, a cypress clump)
function bush(K,p,w,h,c=[.42,.52,.45]){const {q}=K,a0=hsh(p[0],p[1])*3,t=[.57,.12,.92,.609];for(let i=0;i<3;i++){const a=a0+i*1.05,u=[cos(a)*w,sin(a)*w,0];q(add(sub(p,u),[0,0,h]),add(add(p,u),[0,0,h]),add(p,u),sub(p,u),mul(c,.8+.4*hsh(i,p[0])),2,t)}}
// ---------- 4. the coast road ----------
// No town, no lamps. The sea on one side under the cliffs, the hills on the other, toward the light coming up behind them.
// The coast's own ground across the road: x metres off the road (+ toward the hills), z metres above or below it
function coastZ(s,x){const L=LEGS,c=s-L.coast.a,beach=1-sm(380,700,c),cliff=sm(380,800,c);
 const side=x*SEA>0?-1:1,d=abs(x)-roadWide(s);if(d<=0)return 0;   // SEA is the sea's side of the road (x * SEA > 0)
 if(side>0)return d<1?-.05:mix((d-1)*(.32+.2*vn(s*.01,3))+(vn(s*.02,d*.04)-.5)*6*sm(4,30,d),hillZ(s,x),sm(10,24,d));     // up into the hills
 // the beach: a short bluff under the road, then a flat of sand out to the water; the cliffs: straight down
 const zr=height(s),fl=min(9.5,zr-seaZ-1.6),gt=sm(30,20,abs(s-GRANT()))*sm(11,8.5,d);return mix(max(seaZ+.3-zr-1.1*sm(24,44,d),-(beach*(.08*min(d,4)+(fl-.32)*sm(4,14,d)+(d-14)*.03*sm(14,20,d))+cliff*d*(1.6+.8*vn(s*.013,1)))*sm(0,3,d)),-.04,gt)}   // gt: Grant's turnout, a shelf on the cliff top
// the hills across the road from the sea, as far as they are drawn (coastLeg); coastZ meets them 24 m out
function hillZ(t,x){const d=abs(x)-roadWide(t);return min(40,max(0,d-1)*(.32+.2*vn(t*.01,3)))+(vn(t*.006,d*.01)-.5)*30*sm(40,150,d)+(d>150?(d-150)*.35:0)+(vn(t*.011,7.3)-.5)*46*sm(160,310,d)}   // the far crest broken, not a ruled edge
const beachAt=s=>1-sm(380,700,s-LEGS.coast.a);
// the coast road's points, for the nearest metre to a world point: [distance, s, side (+1 right)]
const CST=(()=>{const L=LEGS,P=[];for(let s=L.coast.a-40;s<=L.coast.b+190;s+=4){const p=at(s);P.push([p[0],p[1],s])}
 let lo=[1e9,1e9],hi=[-1e9,-1e9];for(const p of P){lo=[min(lo[0],p[0]),min(lo[1],p[1])];hi=[max(hi[0],p[0]),max(hi[1],p[1])]}
 const near=(x,y)=>{let b=1e9,k=0;for(let i=0;i<P.length;i++){const d=(P[i][0]-x)**2+(P[i][1]-y)**2;if(d<b)b=d,k=i}const s=P[k][2],h=heading(s),dx=x-P[k][0],dy=y-P[k][1];return [sqrt(b),s,dx*cos(h)-dy*sin(h)<0?-1:1]};
 return {P,lo,hi,near}})();
// the ground of the hills at a world point: [height, 1 if it is land to draw]. Under the verge near the road, under the water on the sea's side
function coastG(x,y){const [d,s,e]=CST.near(x,y),zr=height(s),L=LEGS;
 if(e*SEA>0||d>335||s<L.coast.a+2&&d>20)return [seaZ-3,0];
 const t=sm(L.coast.b+190,L.coast.b+40,s),z=d<30?coastZ(s,e*d)-mix(1.5,.15,sm(18,28,d)):hillZ(s,e*d);return [zr+z*t-(1-t)*2,1]}
function coastSide(K,s){
 const {q,post}=K,b=s+2,W=roadWide(s),W2=roadWide(b),L=LEGS;
 for(const e of [-1,1]){const sea=e*SEA>0,D=sea?[0,.6,3,8,16,30,48]:[0,.6,2,5,9,14,30];
  const ring=t=>{const w=roadWide(t);return D.map((d,i)=>{const x=e*(i===D.length-1&&!sea?30:w+d),z=coastZ(t,x);return at(t,x,d<.1?-.02:z)})};
  // gravel, then grass and coyote brush; on the sea's side sand where the road runs along the top of the beach, rock down the cliffs
  const A=ring(s),B=ring(b),sd=sea?beachAt(s):0;for(let i=0;i<D.length-1;i++)q(A[i],B[i],B[i+1],A[i+1],i===0?[.3,.29,.27]:[.92,.5+.25*(1-sd),sd*sm(1,3,i)],i===0?16:52);
  // a rail on the cliff side, posts on the hill side
  if(sea&&s%4===0&&s>L.coast.a+600&&abs(s-GRANT())>28)K.rail(s,e,W-.57);
  if(s%24===0){const p=at(s,e*(W+.55));post(p,add(p,[0,0,1.05]),.05,[.85,.85,.8],4);const r=add(p,[0,0,.92]);q(r,add(r,[.07,0,0]),add(r,[.07,0,.1]),add(r,[0,0,.1]),e>0?[.95,.95,1]:[1,.6,.1],7)}}
}
const GRANT=()=>LEGS.coast.a+(LEGS.coast.b-LEGS.coast.a)*.355,ALEX=()=>LEGS.coast.a+(LEGS.coast.b-LEGS.coast.a)*.64,BEACH=()=>LEGS.coast.a+(LEGS.coast.b-LEGS.coast.a)*.12;
function coastLeg(K){
 const {q,post,fbox,glow,dot,board}=K,L=LEGS,a=L.coast.a,b=L.coast.b;
 // the hills: one height field on a square grid in the world (rows laid along the road folded over themselves inside the tight bends and stood up
 // as dark slabs on the skyline). Near the road it lies just under the verge (coastSide), from 30 m out it is the hills themselves
 {const g=8,[x0,y0]=[CST.lo[0]-340,CST.lo[1]-340],nx=ceil((CST.hi[0]-CST.lo[0]+680)/g),ny=ceil((CST.hi[1]-CST.lo[1]+680)/g),Z=new Float32Array((nx+1)*(ny+1)),U=new Uint8Array((nx+1)*(ny+1));
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const I=j*(nx+1)+i,x=x0+i*g,y=y0+j*g,c=coastG(x,y);Z[I]=c[0];U[I]=c[1]}
  for(let J=0;J<ny;J+=16)for(let I=0;I<nx;I+=16){
   for(let j=J;j<min(J+16,ny);j++)for(let i=I;i<min(I+16,nx);i++){const k=j*(nx+1)+i,ks=[k,k+1,k+nx+2,k+nx+1];if(!ks.some(k=>U[k]))continue;
    q(...[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b],n)=>[x0+a*g,y0+b*g,Z[ks[n]]]),[1,.35+.3*vn(x0*.002+i*.016,y0*.002+j*.016),0],52)}
   K.put(2400)}}
 // the sea: from the foot of the cliffs to the horizon, and the surf along the foot
 for(let s=a-400;s<b+400;s+=80){const A=at(s,SEA*20,0),B=at(s+80,SEA*20,0);A[2]=B[2]=seaZ;q(A,B,[...at(s+80,SEA*2600).slice(0,2),seaZ],[...at(s,SEA*2600).slice(0,2),seaZ],[.1,.14,.2],19)}
 K.put(4000);
 for(let s=a;s<b;s+=6){const d=(()=>{for(let d=3;d<80;d+=1)if(coastZ(s,SEA*(roadWide(s)+d))+height(s)<=seaZ+.5)return roadWide(s)+d;return 80})();
  // the surf: the line breaking at the foot, and two more coming in behind it
  for(const [o,k,hh] of [[1,.5,.9],[7+3*vn(s*.02,1),.42,.7],[17+6*vn(s*.013,2),.3,.6]]){const p=at(s,SEA*(d+o)),n=at(s+6,SEA*(d+o));p[2]=n[2]=seaZ+.08;banks.push([[p,n,add(n,[0,0,hh]),add(p,[0,0,hh])],[[0,0],[1,0],[1,1],[0,1]],k,1])}}
 // the open Pacific: no shore across it, only a few boats' lights far out, and to the north, across the strait, the lighthouse on the far point
 for(let i=0;i<9;i++){const t=a+(b-a)*hsh(i,71),p=at(t,SEA*(1800+hsh(i,72)*1600),0);p[2]=seaZ+1.5;dot(p,hsh(i,73)<.3?[.5,1,.6]:[1,.85,.6],1.1+hsh(i,74),hsh(i,75)<.3?hsh(i,76):0)}
 {const p=at(b,SEA*2600-400);p[2]=seaZ+60;dot(p,[1,.95,.8],5,.37)}
 // coyote brush, cypress clumps and a Monterey pine now and then on the hills, fewer near the road; ice plant along the top of the beach
 for(let s=a;s<b;s+=7)for(let i=0;i<2;i++){if(hsh(s,i)<.45)continue;const x=-SEA*(roadWide(s)+6+hsh(s,i+3)**1.5*120),r=hsh(s,i+9);if(abs(x)>320)continue;
  const t=at(s,x,0);if(abs(x)>=30){const c=coastG(t[0],t[1]);if(!c[1])continue;t[2]=c[0]-.4}else t[2]+=coastZ(s,x)-.3;
  if(abs(x)<30)bush(K,t,.9+hsh(s,i+7)*1.2,.8+hsh(s,i+8)*.9);
  else if(r<.5)bush(K,t,2.5+hsh(s,i+7)*3.5,3+hsh(s,i+8)*4,[.36,.46,.42]);
  else if(r<.9)bush(K,t,1.2+hsh(s,i+7)*1.5,1+hsh(s,i+8));
  else card(K,add(t,[0,0,-.6]),8+hsh(s,i+7)*10,true,abs(x)<80?2:15,.5+.35*hsh(s,i))}
 // ice plant mats along the top of the beach: low dark clumps on the sand
 for(let s=a+6;s<a+640;s+=4){if(hsh(s,61)<.35)continue;const x=SEA*(roadWide(s)+1.5+hsh(s,62)*7);bush(K,at(s,x,coastZ(s,x)-.05),.5+hsh(s,63)*.9,.3+hsh(s,64)*.25,hsh(s,65)<.3?[.5,.34,.34]:[.3,.42,.26])}
 // the beach: Coralie by a driftwood fire, her soup pot on it
 {const s=BEACH(),x=SEA*(roadWide(s)+24),z=max(seaZ+1.2,height(s)+coastZ(s,x)),p=[...at(s,x).slice(0,2),z],f=add(p,[SEA*1.5,1.2,0]);
  for(let i=0;i<5;i++){const a=i*1.3;post(add(f,[cos(a)*.5,sin(a)*.5,0]),add(f,[-cos(a)*.5,-sin(a)*.5,.25]),.06,[.25,.18,.12],4)}
  post(add(f,[0,0,.35]),add(f,[0,0,.6]),.22,[.2,.2,.22],8);
  // a proper bonfire: a stack of driftwood and the flames on it, its light on the sand and on them, seen from the road above
  for(let i=0;i<9;i++){const a=i*.7,r=.9+.3*hsh(i,5);post(add(f,[cos(a)*r,sin(a)*r,0]),add(f,[0,0,1.3+.3*hsh(i,6)]),.07,[.22,.15,.1],4)}
  for(const [h,w,c] of [[1.9,1.5,[1.7,.62,.16]],[1.3,1.0,[2,1.05,.3]],[.8,.7,[2.2,1.5,.6]]])for(const a of [0,PI/3,2*PI/3]){const u=[cos(a)*w/2,sin(a)*w/2,0];q(add(f,[-u[0],-u[1],.1]),add(f,[u[0],u[1],.1]),add(f,[u[0],u[1],h]),add(f,[-u[0],-u[1],h]),c,17)}
  glow(s,add(f,[0,0,1.1]),[1,.55,.2],4.2,60);dot(add(f,[0,0,1]),[1,.55,.18],3.5,.35);FIRE_AT=add(f,[0,0,1]);
  // the others round it: two standing, one sitting with her
  person('f_m2',s,0,0,'talk',{p:add(f,[1.9*SEA,-1.1,0]),H:atan2(-1.9*SEA,1.1)});person('f_w2',s,0,0,'stand',{p:add(f,[-.6*SEA,2.1,0]),H:atan2(.6*SEA,-2.1)});person('f_m1',s,0,0,'stand',{p:add(f,[2.4*SEA,1.3,0]),H:atan2(-2.4*SEA,-1.3)});
  person('w_coralie',s,0,0,'sit',{p:add(p,[0,0,0]),H:atan2(f[0]-p[0],f[1]-p[1]),wave:1})}
 // Grant's gate (the city's ocean beach, west of the Presidio; ../../docs/polish/WORLD-ATLAS.md, page 10): a gravel turnout on the cliff top on the sea's
 // side, a post-and-rail fence along the edge, the dog walkers' timber gate onto the path down to the sand, the beach board; nine dogs sitting in a row
 // along the turnout's edge by the road, and Grant at the gate. Not a farm: nothing on the hill side
 {const s=GRANT(),e=SEA,W=roadWide(s),wood=[.42,.34,.25],TW=7.5;
  for(let t=s-26;t<s+26;t+=2){const w=t<s-18?TW*sm(s-26,s-18,t):t>s+18?TW*(1-sm(s+18,s+26,t)):TW,w2=t+2<s-18?TW*sm(s-26,s-18,t+2):t+2>s+18?TW*(1-sm(s+18,s+26,t+2)):TW;
   q(at(t,e*(W+.6),.07),at(t+2,e*(roadWide(t+2)+.6),.07),at(t+2,e*(roadWide(t+2)+.6+w2),.07),at(t,e*(W+.6+w),.07),[.36,.34,.31],16)}
  const rail=(t0,t1)=>{for(let t=t0;t<t1;t+=2.4){const a=at(t,e*(W+.6+TW-.3)),b=at(t+2.4,e*(W+.6+TW-.3));post(a,add(a,[0,0,1.1]),.07,wood,5);for(const z of [.45,.95])post(add(a,[0,0,z]),add(b,[0,0,z]),.045,wood,4)}};
  rail(s-18,s-1.8);rail(s+1.8,s+18);
  // the gate in the gap: two taller posts and a swing bar, half open, and the path going over the edge
  const g0=at(s-1.8,e*(W+.6+TW-.3)),g1=at(s+1.8,e*(W+.6+TW-.3));post(g0,add(g0,[0,0,1.4]),.1,wood,6);post(g1,add(g1,[0,0,1.4]),.1,wood,6);
  {const h=at(s+1.2,e*(W+.6+TW+1.2));post(add(g0,[0,0,.9]),add(h,[0,0,.9]),.05,wood,4);post(add(g0,[0,0,.5]),add(h,[0,0,.5]),.05,wood,4);post(h,add(h,[0,0,1]),.06,wood,4)}
  q(at(s-1.2,e*(W+.6+TW-.3),.04),at(s+1.2,e*(W+.6+TW-.3),.04),at(s+1.6,e*(W+.6+TW+3.2),-3.9),at(s-1.6,e*(W+.6+TW+3.2),-3.9),[.95,.2,.9],52);
  // the beach board beside the gate, a bin, and a light-coloured bag dispenser post
  {const B=K.on(s-3.6,e*(W+.6+TW-.9));board(B,0,0,1.7,2.2,1.5,'grant',6);for(const u of [-.95,.95])post(B(u,.1,0),B(u,.1,2.45),.06,wood,4)}
  fbox(K.on(s+3.4,e*(W+.6+TW-.9)),-.3,.3,-.3,.3,0,.95,[.16,.24,.2],5);post(at(s+4.6,e*(W+.6+TW-.9)),at(s+4.6,e*(W+.6+TW-.9),1.3),.05,[.7,.7,.66],4);
  for(let i=0;i<9;i++)dog(K,s-10+i*1.35+hsh(i,1)*.3,e*(W+1.1+hsh(i,2)*.4),i);
  person('v_grant',s+.5,e*(W+.6+TW-1.6),-e*PI/2,'stand')}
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
