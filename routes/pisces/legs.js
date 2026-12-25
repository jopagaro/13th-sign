// ---------- THE LONG WAY HOME: what stands along this page's own stretches of the road, the air on each leg, and the clock ----------
// line.js lays out the line (LEGS: the metres of each leg, TAGS: whose road each metre is) and world.js draws it; Keep Up's world is Keep Up's own
// (pku.js). This file builds what the world has nowhere else: the old state road's mountain, Kessler Street's docks (Going Home's street, Siberia's
// door), the 3 AM crowd at Altair's door, the harbour front (../shared/harbourfront.js), this page's headland and shore, and the fog on the strait.
const PARK_HERE=[];                 // cars standing on these legs: {mesh, paint, p, M, s}
const FOLK=[];                      // people standing or sitting on these legs and at the gate: {who, p, h, clip, ph, zone, scale}
// ---------- the clock ----------
// Minutes after midnight along the road: 2:00 at the observatory's gate; then by the distance driven, at about a quarter of an hour a kilometre, as
// far as the beach, where Coralie's fire is at twenty to five (writing/sunday/road.json long-4-coast); Ashby's four fifty-one further along the shore;
// five past six at Bridge Plaza (Owen's texts) and twenty past on the bridge; 6:45 at the first tunnel, 7:02 into the last one (Vera), the sun at 7:18
// on the pass and the flag a minute later. No jumps: between these it runs evenly with the metres, through the tunnels too.
const CORALIE_S=()=>LEGS.coast.a+(LEGS.coast.b-LEGS.coast.a)*.1,ASHBY_S=()=>LEGS.coast.a+(LEGS.coast.b-LEGS.coast.a)*.81;
const SUN_S=()=>sOfKu(1050,-1);     // where the road comes out of the trees at the top of the pass and looks into the sun (Going Home's 4822)
const CLOCK=[[-1e9,120],[S0,120],[CORALIE_S()+40,278],[ASHBY_S()+60,291],[sOfKu(6210,-1),365],[M.towerA,380],[M.land,400],[M.tun1[0],405],[M.tun2[0],422],[SUN_S(),438],[FINISH,439],[STOPS,440],[1e9,440]];
function clockAt(s){for(let i=1;i<CLOCK.length;i++)if(s<=CLOCK[i][0]){const [a,p]=CLOCK[i-1],[b,q]=CLOCK[i];return b>a?mix(p,q,clamp((s-a)/(b-a))):q}return CLOCK[CLOCK.length-1][1]}
// ---------- the air on each leg at night (the dawn is laid over it by lightAt in world.js) ----------
// fogc: colour of the haze; fd: where it begins and where it is whole; amb: moon and sky; far: how far the big things are drawn; mist: [how thick,
// metres] for the fog banks; ground: mist lying in the hollows. On Keep Up's road, Keep Up's own air (Friday's), with this page's moon.
const AIR={
 top:  {fogc:[.06,.075,.12],fd:[60,1600],amb:[.76,.83,1.06],far:4200},     // moonlight: blue-grey, so the forms read (Friday's night is the measure)
 old:  {fogc:[.075,.09,.135],fd:[40,1100],amb:[.72,.8,1.02],far:3400},
 kess: {fogc:[.1,.08,.07],fd:[12,330],amb:[.55,.52,.58],far:1600},
 harb: {fogc:[.075,.08,.115],fd:[18,560],amb:[.62,.64,.8],far:2400},
 tunnel:{fogc:[.09,.06,.032],fd:[10,230],amb:[.42,.34,.24],far:2600},
 coast:{fogc:[.075,.09,.14],fd:[40,1300],amb:[.72,.78,.98],far:4200},
 emb:  {fogc:[.12,.13,.155],fd:[10,240],amb:[.72,.75,.86],far:1400}};       // the sea fog on the Embarcadero
const LEG_ORDER=['pre','old','bridge','town','kess','harb','tunnel','coast','emb','back'];
const easeAir=(A,B,t)=>({fogc:lerp(A.fogc,B.fogc,t),fd:lerp(A.fd,B.fd,t),amb:lerp(A.amb,B.amb,t),far:mix(A.far,B.far,t)});
function airOf(L,s){const G=LEGS[L];s=clamp(s,G.a,G.b-1);
 if(L==='pre')return AIR.top;if(L==='old')return easeAir(AIR.top,AIR.old,sm(G.a,G.a+700,s));
 if(L==='bridge'||L==='town'||L==='back'){const t=tagAt(s),a=KROAD.airAt(t.ku??6000);return {fogc:[a[2],a[3],a[4]],fd:[max(10,a[1]*.05),a[1]],amb:L==='back'&&t.ku<4300?[.6,.7,.92]:[.62,.66,.86],far:L==='bridge'||t.ku>4700&&t.ku<6300?3400:2600}}
 return AIR[L]}
function legAir(s){
 const t=tagAt(s),L=t.leg,i=LEG_ORDER.indexOf(L),G=LEGS[L],w=140;let a=airOf(L,s);
 if(i>0&&s<G.a+w)a=easeAir(airOf(LEG_ORDER[i-1],s),a,sm(G.a-w,G.a+w,s));
 else if(i<LEG_ORDER.length-1&&s>G.b-w)a=easeAir(a,airOf(LEG_ORDER[i+1],s),sm(G.b-w,G.b+w,s));
 // the fog bank lying on the strait, which the bridge goes through southbound; the sea fog on the Embarcadero, thinning up the ramp to the plaza
 const bank=.86*sm(M.deckS+60,M.deckS+330,s)*(1-sm(M.plaza-520,M.plaza-160,s)),sea=.5*sm(LEGS.coast.b-260,LEGS.emb.a+120,s)*(1-sm(LEGS.back.a+200,M.ramp+40,s));
 const m=max(bank,sea);const mist=m>0?[m,mix(320,30,m)]:[0,10];if(m>0)a={...a,fogc:lerp(a.fogc,bank>=sea?[.30,.31,.35]:[.42,.44,.48],m*.85)};   // fog lit by the bridge's lamps (a grey glow), the sea fog by the first light
 const ground=L==='old'?.6*sm(LEGS.old.b-1400,LEGS.old.b-300,s):0;
 return {...a,mist,ground}}
const legStars=s=>s<LEGS.bridge.a?1-sm(LEGS.bridge.a-900,LEGS.bridge.a,s):s>LEGS.coast.a&&s<LEGS.emb.a?.55:0;
const legClouds=s=>s<LEGS.bridge.a?.35:1;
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
 // a card is as wide as it is tall: none reaches over the road (they stood across the old road's lane)
 for(let i=0;i<=two;i++)for(let f=-1;f<=1;f+=.25)if(!clearOfRoad(p[0]+cos(a+i*1.57)*w*f,p[1]+sin(a+i*1.57)*w*f,1.5))return;
 for(let i=0;i<=two;i++){const u=[cos(a+i*1.57)*w,sin(a+i*1.57)*w,0];q(add(sub(p,u),v),add(add(p,u),v),add(p,u),sub(p,u),c,k,t)}}
function legSide(K,s){
 const k=tagAt(s).leg;
 if(k==='pre'||k==='old')mtnSide(K,s);
 else if(k==='kess')docksSide(K,s);
 else if(k==='harb')HARBOURFRONT.side(K,HF,s);
 else if(k==='tunnel')tunnelSide(K,s);
 else if(k==='coast')coastSide(K,s);
 else if(k==='emb')embSide(K,s)}
function buildLegs(K){
 dots.push([0,0,-99,0,0,0,1,0]);                 // dots[0]: Briggs's torch on North Hall (../going-home/landmarks.js torch), moved along at run time
 zoneRun(K,ZN.old,2600,()=>mountainLeg(K));
 zoneRun(K,[LEGS.bridge.a-1500,LEGS.town.a+600],1600,()=>strait(K,LEGS.bridge));
 zoneRun(K,[M.deck-900,M.land+900],1600,()=>strait(K,{a:M.deck,b:M.land}));
 zoneRun(K,[LEGS.town.b-800,LEGS.kess.a+700],400,()=>altairCrowd(K));
 zoneRun(K,ZN.kess,1400,()=>docksLeg(K));
 zoneRun(K,ZN.all,4000,()=>harbourLand(K));
 zoneRun(K,ZN.harb,1800,()=>HARBOURFRONT.build(K,HF));
 zoneRun(K,ZN.tunnel,700,()=>tunnelLeg(K));
 zoneRun(K,[LEGS.harb.a-1500,LEGS.emb.b+1500],3600,()=>coastLeg(K));
 zoneRun(K,ZN.emb,600,()=>embLeg(K))}
// the side of the road a thing faces: +1 right, -1 left; which side of the shore road the sea is on (away from the Presidio and the harbour front)
const SEA=(()=>{let r=0;for(let s=LEGS.coast.a+200;s<LEGS.coast.b-300;s+=60){const p=at(s),h=heading(s);let b=1e18,q=null;for(let t=LEGS.harb.a;t<LEGS.harb.b;t+=20){const c=at(t),d=(c[0]-p[0])**2+(c[1]-p[1])**2;if(d<b){b=d;q=c}}
 r+=(q[0]-p[0])*cos(h)-(q[1]-p[1])*sin(h)}return r>0?-1:1})();
const SEA_D=-1;                     // the harbour is on the left on the docks and the harbour front
// ---------- 1. the old state road, down from the observatory's gate to Ascension Head ----------
// The ground: the road runs down the mountain in long traverses and hairpins; the hill is the shape the road gives it. Between the traverses it is
// a smooth height field: the road's own height, carried off it with the fall of the face (away from the top), and blended between roads. Where
// Keep Up's head is (its headland's land, KROAD.headLand), this ground goes under it and meets it at its edges, as Capricorn's does.
const MTNG=(()=>{const P=[];for(let s=LEGS.pre.a;s<HEADIN;s+=6){const p=at(s);P.push([p[0],p[1],p[2],s])}
 const top=at(S0),fall=(x,y)=>-.42*hypot(x-top[0],y-top[1]);
 for(const p of P)p.r=p[2]-fall(p[0],p[1]);
 let lo=[1e9,1e9],hi=[-1e9,-1e9];for(const p of P){lo=[min(lo[0],p[0]),min(lo[1],p[1])];hi=[max(hi[0],p[0]),max(hi[1],p[1])]}
 const C=24,G=new Map();P.forEach((p,i)=>{const k=floor(p[0]/C)*8192+floor(p[1]/C);(G.get(k)||G.set(k,[]).get(k)).push(i)});
 const near=(x,y)=>{let b=1e18,k=-1;const i=floor(x/C),j=floor(y/C);for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++){const l=G.get((i+a)*8192+j+c);if(l)for(const n of l){const d=(P[n][0]-x)**2+(P[n][1]-y)**2;if(d<b){b=d;k=n}}}
  if(k<0)for(let n=0;n<P.length;n+=4){const d=(P[n][0]-x)**2+(P[n][1]-y)**2;if(d<b){b=d;k=n}}return [sqrt(b),P[k][3],k]};
 const z=(x,y)=>{let r=0,w=0;for(let i=0;i<P.length;i+=3){const p=P[i],q=1/((p[0]-x)**2+(p[1]-y)**2+60)**1.7;r+=p.r*q;w+=q}return fall(x,y)+r/w};
 return {P,top,lo,hi,near,z}})();
// the head's land under a point (this page's world): this ground goes below it there and meets it at its edges (../capricorn/head.js headGround)
function underHead(x,y,h){const L=KROAD.headLand([x,y,0]);if(!L)return h;if(L.d<=0)return min(h,L.z-3.5);return mix(min(h,L.z-1),h,sm(0,120,L.d))}
// the land beside the road: the far world's (hlandZ: the map's land, which the road was carved into), met at the verge by the road's own height
function mtnGround(x,y,D){const [d,s]=D||MTNG.near(x,y),c=at(s),W=roadWide(s),zl=hlandZ(x,y)+(vn(x*.03,y*.03)-.5)*4*sm(20,80,d);return d<W+1?c[2]-.12:mix(c[2]-.12,zl,sm(W+1,W+70,d))}
// the corners of the old state road (line.js LINE.cap.corners: [from, to, degrees + right]) in this road's metres
const C0=LINE.cap.gate;          // the old road's metre (from the top) at the start line
const OLDC=LINE.cap.corners.map(([a,b,d],n)=>({n:n+1,from:a-C0,to:b-C0,deg:d,apex:(a+b)/2-C0,kind:abs(d)>=60?'hairpin':'bend'}));
const cornerAt=s=>OLDC.find(c=>s>=c.from-20&&s<c.to+20)||null;
function mtnSide(K,s){
 const {q,post}=K,b=s+2,W=roadWide(s),cn=cornerAt(s),inHill=s>=HEADIN-4;
 if(inHill)return;   // the head's piece is Keep Up's
 for(const e of [-1,1]){
  const E=(t,x,z=0)=>at(t,e*x,z);
  // verge: gravel shoulder, then the ground
  const D=[0,.7,2.2,5,9,15];const ring=t=>{const w=roadWide(t);return D.map((d,i)=>{const p=at(t,e*(w-.05+d));if(i===0)p[2]-=.02;else if(i===1)p[2]-=.1;else p[2]=underHead(p[0],p[1],mtnGround(p[0],p[1]));return p})};
  const A=ring(s),B=ring(b);for(let i=0;i<D.length-1;i++)q(A[i],B[i],B[i+1],A[i+1],i===0?[.33,.32,.3]:[.9+.1*i/D.length,.55,0],i===0?16:52);   // gravel, then grass (world.js k 52)
  // the drop side has a rail
  const drop=mtnGround(...E(s,W+9).slice(0,2))<height(s)-1.5;
  if(s>=S0&&s%4===0&&drop)K.rail(s,e,W-.57);
  // reflector posts every 24 m, white on the right and amber on the left as on Friday's pass
  if(s%24===0){const p=E(s,W+.55);post(p,add(p,[0,0,1.05]),.05,[.85,.85,.8],4);const r=add(p,[0,0,.92]);q(r,add(r,[.07,0,0]),add(r,[.07,0,.1]),add(r,[0,0,.1]),e>0?[.95,.95,1]:[1,.6,.1],7)}
 }
 // chevron boards on the outside of the hairpins
 if(cn&&cn.kind==='hairpin'&&s%8===0){const e=cn.deg>0?1:-1;if(abs(s-cn.apex)<26){const p=K.on(s,-e*(W+1.2));post(p(0,0,0),p(0,0,1.2),.05,[.3,.3,.3],4);K.board(p,0,0,1.6,.9,.6,'chev',6)}}
}
// the 1911 bore under the head's hill, from its north portal (HEADIN) to where Keep Up's piece has it (its own last 46 m, the arm): dressed stone,
// a round-headed vault, a few old lamps (../capricorn/head.js builds the same portal for a road that does not drive through)
const OB={W:4.4,AZ:4.6};
function oldBore(K,s){const {q,post,glow}=K,b=s+2,{W,AZ}=OB,N=10,S=[.4,.37,.33];
 for(let i=0;i<N;i++){const a0=PI*i/N,a1=PI*(i+1)/N,P=(t,a)=>at(t,-cos(a)*W,AZ+sin(a)*W);q(P(s,a0),P(b,a0),P(b,a1),P(s,a1),mul(S,.75+.25*sin(a0+.2)),23,[s,a0*3,b,a1*3])}
 for(const e of [-1,1])q(at(s,e*W,AZ),at(b,e*W,AZ),at(b,e*W,-.1),at(s,e*W,-.1),S,23,[s,AZ,b,0]);
 if(s%30===0){const p=at(s,0,AZ+W-.35);post(add(p,[0,0,.3]),p,.02,[.1,.1,.1],3);post(p,add(p,[0,0,-.22]),.16,[1.2,.85,.45],6,.1,7);glow(s,add(p,[0,0,-.3]),[1,.7,.35],1.2,16)}}
function oldPortal(K,s){const {q,fbox}=K,F=K.frame(at(s),heading(s)),{W,AZ}=OB,ST=[.62,.58,.52],top=12;
 for(const e of [-1,1]){fbox(F,e>0?W:-W-16,e>0?W+16:-W,-.6,.4,-.4,top,ST,8)}
 const N=12;for(let i=0;i<N;i++){const a0=PI*i/N,a1=PI*(i+1)/N,P=(a,r)=>[-cos(a)*r,sin(a)*r+AZ];const [x0,z0]=P(a0,W),[x1,z1]=P(a1,W);q(F(x0,-.6,z0),F(x1,-.6,z1),F(x1,-.6,top),F(x0,-.6,top),ST,8)}
 fbox(F,-.55,.55,-.9,-.5,AZ+W-.3,AZ+W+1.1,mul(ST,1.15),8)}
function mountainLeg(K){
 const {q,post,fbox,glow,dot}=K,L=LEGS;
 // the ground, a 12 m grid round the road, in tiles; under the head's own land where that is
 const g=14,[x0,y0]=[MTNG.lo[0]-500,MTNG.lo[1]-500],nx=ceil((MTNG.hi[0]-MTNG.lo[0]+1000)/g),ny=ceil((MTNG.hi[1]-MTNG.lo[1]+1000)/g),Z=new Float32Array((nx+1)*(ny+1)),N=new Float32Array((nx+1)*(ny+1));
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=x0+i*g,y=y0+j*g,D=MTNG.near(x,y),[d,s]=D,I=j*(nx+1)+i;N[I]=d;let z=mtnGround(x,y,D);if(d<roadWide(s)+6)z=min(z,height(s))-2.5;else if(d<roadLimit(s)+g*1.45+.5)z=min(z,height(s)-.3);
  if(s>=HEADIN-2)N[I]=1e9;   // Keep Up's head has its own land
  Z[I]=underHead(x,y,z)}
 for(let J=0;J<ny;J+=16)for(let I=0;I<nx;I+=16){
  for(let j=J;j<min(J+16,ny);j++)for(let i=I;i<min(I+16,nx);i++){const k=j*(nx+1)+i,ks=[k,k+1,k+nx+2,k+nx+1];if(ks.some(k=>N[k]>480)||ks.every(k=>Z[k]<seaZ+.3))continue;
   const P=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b],n)=>[x0+a*g,y0+b*g,Z[ks[n]]]);q(...P,[1,.55,0],52)}
  K.put(1600)}
 // the forest: pines on the face, thinner toward the top; none on the road or the verge, nor on the head's land
 for(let J=0;J<ny*g;J+=192)for(let I=0;I<nx*g;I+=192){
  for(let y=J;y<J+192;y+=11)for(let x=I;x<I+192;x+=11){const X=x0+x+hsh(x,y)*9,Y=y0+y+hsh(y,x+7)*9,[d,s]=MTNG.near(X,Y);if(d>330||d<roadWide(s)+6)continue;
   const up=1-sm(L.old.a+200,L.old.a+900,s);if(vn(X*.014,Y*.014)<.3+.3*up||hsh(X,Y)<.15)continue;
   const hl=KROAD.headLand([X,Y,0]);if(hl&&hl.d<20)continue;
   const z=mtnGround(X,Y),tall=hsh(X+1,Y)<.6,h=(tall?20:11)+hsh(X,Y+2)*(tall?16:8);card(K,[X,Y,z-1.2],h,tall,d<90?2:15,.6+.5*hsh(X,Y+5),d<200?1:0)}
  K.put(1500)}
 // the top: the observatory's gate in front of the grid, the dome over the wall, the low wall along the terrace road
 {const p=K.on(S0+4.2,0);                  // the gate: Eli's car stands nose to it (S0), Marina is just through (S0 + 9), as the observatory's last picture has them
  const st=[.42,.41,.4],dk=[.16,.16,.17];
  for(const e of [-1,1]){fbox(p,e*4.6-.45,e*4.6+.45,-.45,.45,0,2.6,st,16);fbox(p,e*4.6-.55,e*4.6+.55,-.55,.55,2.6,2.78,st,16);glow(S0+4,p(e*4.6,0,3.1),[1,.8,.55],1.1,8);dot(p(e*4.6,0,3.1),[1,.8,.55],.7);
   fbox(p,e*5.05,e*28,-.3,.3,0,1.3,st,16)}
  // the dome: a drum and a half sphere over the wall, slit shut
  const c=K.on(S0-16,-24);const R=9;for(let i=0;i<24;i++){const a=i/24*TAU,b=(i+1)/24*TAU;q(c(R*cos(a),R*sin(a),0),c(R*cos(b),R*sin(b),0),c(R*cos(b),R*sin(b),7),c(R*cos(a),R*sin(a),7),[.5,.5,.52],16,[i,7,i+1,0]);
   for(let j=0;j<8;j++){const u=j/8*PI/2,v=(j+1)/8*PI/2;q(c(R*cos(u)*cos(a),R*cos(u)*sin(a),7+R*sin(u)),c(R*cos(u)*cos(b),R*cos(u)*sin(b),7+R*sin(u)),c(R*cos(v)*cos(b),R*cos(v)*sin(b),7+R*sin(v)),c(R*cos(v)*cos(a),R*cos(v)*sin(a),7+R*sin(v)),[.62,.63,.66],5)}}
  fbox(c,-14,14,-14,14,-6,0,dk,16);dot(c(0,-9.2,3),[1,.75,.45],.9);
 }
 K.put(1600);
}
// ---------- 2 and 8. the fog on the strait: sheets lying on the water round the bridge, veils across the deck ----------
function strait(K,G){const a=min(G.a,G.b),b=max(G.a,G.b),zs=seaZ;
 for(let s=a+80;s<b-80;s+=14)for(const e of [-1,1])veil(s,e*(3+hsh(s,e)*7),12+hsh(e,s)*8,8+hsh(s,3)*5,.75);
 for(let s=a;s<b;s+=180)for(const u of [-1400,-900,-450,0,450,900]){const p=at(s,u),z=zs+6+hsh(s,u)*16,w=420;banks.push([[[p[0]-w,p[1]-w,z],[p[0]+w,p[1]-w,z],[p[0]+w,p[1]+w,z],[p[0]-w,p[1]+w,z]],[[0,0],[1,0],[1,1],[0,1]],.9,0])}}
// ---------- 3. Altair at three in the morning: the crowd on the pavement outside Keep Up's own Altair (its door at Keep Up's 8904, on the right) ----------
function altairCrowd(K){
 const door=sOfKu(8904,1)??(sOfAs(1)+3),face=13.5,crowd=['f_m1','f_w1','f_m2','f_w2','f_m3','f_w3','f_m1','f_w2','f_m2','f_w1','f_m3','f_w3'];
 crowd.forEach((w,i)=>{const s=door-13+i*2.2+hsh(i,1)*1.2,x=8.8+hsh(i,2)*3.8;person(w,s,x,-PI/2+(hsh(i,3)-.5)*1.4,i%3?'talk':'stand',{wave:1})});
 person('f_altairdoor',door+1.6,face-.9,-PI/2,'stand');
 // the night's cars at the kerb, a town car waiting
 for(const [ds,m,c] of [[-30,'towncar',[.02,.02,.025]],[-23,'sedan',[.1,.1,.11]],[-16,'towncar',[.02,.02,.025]],[18,'sedan',[.3,.3,.32]],[26,'suv',[.03,.04,.05]]])standCar(m,door+ds,6.9,0,c)}
// ---------- 4. Kessler Street and the docks, past Siberia ----------
// Kessler Street as Gemini rides it and the drive from Altair parks on it (../going-home/landmarks.js street(): the brick works, the sheds, Siberia's
// front and its neighbours, ../kessler-street.js), laid along Aries' own line from Altair's kerb: the line is moved to where street() builds (its
// metres -160 to 690) for as long as street() takes, then put back (transplant). Siberia's steel door is Aries' metre 110 (street() has it at 3).
// What street() would put on Keep Up's own block (behind Altair) or across this road (its cross street at 262 is where Aries turns right) is left
// out. Then the docks: works and sheds on the right, the container yards, the quay and the cranes on the left, down Slip Road to Orpheus.
function transplant(from,to,len,fn){
 // the line from metres [from, from + len] is copied over [to, to + len]; fn builds there; then everything is put back as it was
 const i0=to-roadStart,j0=from-roadStart,n=len+8,saveT=track.slice(i0-4,i0+n),saveH=hd.slice(i0-4,i0+n),saveZ=hz.slice(i0-4,i0+n);
 for(let k=-4;k<n;k++){track[i0+k]=track[j0+k];hd[i0+k]=hd[j0+k];hz[i0+k]=hz[j0+k]}
 try{fn()}finally{for(let k=-4;k<n;k++){track[i0+k]=saveT[k+4];hd[i0+k]=saveH[k+4];hz[i0+k]=saveZ[k+4]}}}
const SIB=()=>sOfAs(110);           // Siberia's steel door on this road
const KESS=()=>SIB()-3-160;         // where street()'s metre -160 falls on this road
function docksSide(K,s){
 const {q}=K,b=s+2,W=roadWide(s),W2=roadWide(b),kz=.16,as=tagAt(s).as??0;
 for(const e of [-1,1]){const E=(t,x,z=0)=>at(t,e*x,z);
  q(E(s,W),E(b,W2),E(b,W2,kz),E(s,W,kz),[.34,.34,.35],16);q(E(s,W,kz),E(b,W2,kz),E(b,W2+.25,kz),E(s,W+.25,kz),[.4,.4,.41],16);
  const far=e===SEA_D&&as>600?6.5:14;q(E(s,W+.25,kz),E(b,W2+.25,kz),E(b,W+far,kz),E(s,W+far,kz),[.2,.2,.212],28,[W,s,W+far,b]);
  if(s%36===0&&as>330)K.lamp(s,e*(W+.75),7.6,-1.9*e,SODIUM,42)}
}
// a quad street() makes: kept unless Keep Up has its own there (its block behind Altair) or it stands across this road
function streetFilter(q0){const live=[];
 return (A,B,C,D,col,k,uv)=>{const cx=(A[0]+B[0]+C[0]+D[0])/4,cy=(A[1]+B[1]+C[1]+D[1])/4;
  if(KROAD.kept(cx,cy)&&!KMASK.harbour(cx,cy))return;
  const [d,s]=KMASK.near(cx,cy),ext=max(hypot(A[0]-C[0],A[1]-C[1]),hypot(B[0]-D[0],B[1]-D[1])),zr=height(s),zt=max(A[2],B[2],C[2],D[2])-zr;
  if(d<roadWide(s)+.4&&(zt>.25||ext>24))return;
  q0(A,B,C,D,col,k,uv)}}
function docksLeg(K){
 const {q,post,fbox,glow,dot,board}=K,a=LEGS.kess.a,b=LEGS.kess.b,A=t=>sOfAs(t);
 // Kessler Street, with Siberia's door on the left, as far as Aries' turn into the docks
 {const KF=kit(streetFilter(K.q)),ok=p=>!(KROAD.kept(p[0],p[1])&&!KMASK.harbour(p[0],p[1]));KF.put=K.put;KF.raw=K.raw;
  const g0=KF.glow,d0=KF.dot;KF.glow=(s,p,...o)=>{if(ok(p))g0(s,p,...o)};KF.dot=(p,...o)=>{if(ok(p))d0(p,...o)};
  transplant(KESS(),-160,690,()=>{street(KF)})}
 K.put(700);
 // past the turn: works and sheds on the right; the container yards and their fence on the left, the cranes over them; then down Slip Road the quay
 const u0=A(450),slip=A(640);
 for(let s=u0+30;s<b-60;s+=90){works(K,s,1,60+hsh(s,1)*30,24,2+floor(hsh(s,2)*3),{c:[.24+hsh(s,3)*.12,.17,.14],docks:[-12,8]});if(hsh(s,4)<.5)shed(K,s+45,1,40,28,8,[.18,.22,.24],{doors:[-6,8]})}
 // fix-clipping: the row is laid outward from 12 m off the kerb (containers() stacks toward +u, which is toward the road on the left)
 for(let s=u0;s<slip-40;s+=46){const p=K.on(s,-(roadWide(s)+12)),n=3+floor(hsh(s,5)*4);containers(K,p,-n*2.7,0,n,s);fence(K,s,s+46,-(roadWide(s)+7),2.4)}
 // Slip Road: the quay edge on the left, the cranes standing on it, a ship alongside, lit at the bridge
 for(let s=slip;s<b+40;s+=40){const A2=at(s,-24,-.2),B2=at(s+40,-24,-.2);q(at(s,-(roadWide(s)+6.5),.16),at(s+40,-(roadWide(s+40)+6.5),.16),B2,A2,[.15,.15,.16],28,[0,0,1,1]);q(A2,B2,add(B2,[0,0,-4]),add(A2,[0,0,-4]),[.3,.3,.31],16)}
 for(const f of [.2,.45,.7]){const s=slip+(b-slip)*f,p=K.on(s,-17),c=[.55,.22,.1];for(const [u,v] of [[-5,-6],[5,-6],[-5,6],[5,6]])post(p(u,v,0),p(u,v,34),.5,c,6);fbox(p,-6,6,-7,7,34,37,c,5);fbox(p,-40,26,-3,3,37,40,c,5);fbox(p,-12,-4,-4,4,40,44,mul(c,.8),5);dot(p(-40,0,41),[1,.12,.06],1.6,.4);dot(p(26,0,41),[1,.12,.06],1.6,.7)}
 {const s=slip+(b-slip)*.55,p=K.on(s,-44);fbox(p,-11,11,-90,90,-8,6,[.12,.13,.15],5);fbox(p,-9,9,40,70,6,20,[.6,.6,.58],16);for(let i=0;i<5;i++){dot(p(-9.1,44+i*5,16),[1,.85,.55],.9)}glow(s,p(0,55,22),[1,.85,.6],2,0)}
 // the yards behind the works on the right: the dock's own ground (Keep Up's town is not here; harbourLand lays the rest)
 // a garage open all night on the right at .60 of the docks' talk: Odell and Pru, and a car on the ramp (their lines are on the radio)
 {const s=a+(b-a)*.6,p=K.on(s,roadWide(s)+14);fbox(p,-8,8,-12,12,0,6,[.3,.3,.32],21,[.1,.1,.1],5);fbox(p,-8.2,-8,-6,6,0,4.4,[1,.85,.6],7);glow(s,p(-9,0,3.5),[1,.85,.6],2.4,26);standCar('sedan',s+2,roadWide(s)+9,PI/2,[.4,.08,.06])}
 // parked cars along the kerb on the right
 for(let s=u0+20;s<b-60;s+=70)if(hsh(s,8)<.6)standCar(['sedan','suv','towncar'][floor(hsh(s,9)*3)],s,roadWide(s)+2.4,0,[[.2,.22,.25],[.4,.4,.42],[.12,.06,.05],[.05,.08,.12]][floor(hsh(s,10)*4)])
}
// ---------- the harbour's land and water: the docks' yards, the Presidio, the inner harbour ----------
// Where Keep Up's town is left out (KMASK.harbour), this page lays the ground the map has (the far world's own heights, FARWORLD.hAt: the same land the
// approved map is drawn from), carved round this road and meeting it at its kerbs, and the harbour water under it all at sea level. The shore road's
// hills and the headland over the bore have their own ground (coastLeg, tunnelLeg): this ground keeps out from under them.
const HLAND={g:12};
function hlandZ(x,y){const c=toCampus(x,y),h=FARWORLD.hAt(c[0],c[1]);return h+seaZ}
function harbourLand(K){
 const {q}=K,g=HLAND.g;let lo=[1e9,1e9],hi=[-1e9,-1e9];
 for(let s=LEGS.kess.a;s<LEGS.emb.a+300;s+=10){const p=at(s);lo=[min(lo[0],p[0]),min(lo[1],p[1])];hi=[max(hi[0],p[0]),max(hi[1],p[1])]}
 lo=[lo[0]-700,lo[1]-700];hi=[hi[0]+700,hi[1]+700];
 // the harbour water: one sheet at sea level under everything, where the town is left out
 for(let x=lo[0];x<hi[0];x+=400)for(let y=lo[1];y<hi[1];y+=400){const any=[[0,0],[400,0],[0,400],[400,400],[200,200]].some(([u,v])=>KMASK.harbour(x+u,y+v));if(!any)continue;
  q([x,y,seaZ-.08],[x,y+400,seaZ-.08],[x+400,y+400,seaZ-.08],[x+400,y,seaZ-.08],[.1,.15,.22],12)}
 K.put(6000);
 const nx=ceil((hi[0]-lo[0])/g),ny=ceil((hi[1]-lo[1])/g),Z=new Float32Array((nx+1)*(ny+1)),U=new Uint8Array((nx+1)*(ny+1));
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=lo[0]+i*g,y=lo[1]+j*g,I=j*(nx+1)+i;if(!KMASK.harbour(x,y)&&!KMASK.harbour(x-g,y-g)&&!KMASK.harbour(x+g,y+g)){U[I]=0;continue}
  let z=hlandZ(x,y);const [d,s]=KMASK.near(x,y),t=tagAt(s);
  // under this road's own carriageway the ground is the road's; near it, it comes down (or up) to it
  if(d<400){const zr=height(s),W=roadWide(s);z=d<W+2?zr-.15:mix(zr-.15,max(z,zr-.15-(d-W)*.6),sm(W+2,W+40,d));if(t.leg==='tunnel'&&s>BORE[0]-10&&s<BORE[1]+10&&d<60)U[I]=2}
  // every corner of a cell that reaches the road lies under it (on the 24 m grid the cells rose through the road's edge as dark slabs)
  {const [da,sa]=NEARALL(x,y,32);if(da<roadLimit(sa)+g*1.45+.5)z=min(z,height(sa)-.15)}
  if(coastOwns(x,y))U[I]=2;
  Z[I]=z;if(U[I]!==2)U[I]=z>seaZ+.2?1:0}
 for(let J=0;J<ny;J+=16)for(let I=0;I<nx;I+=16){
  for(let j=J;j<min(J+16,ny);j++)for(let i=I;i<min(I+16,nx);i++){const k=j*(nx+1)+i,ks=[k,k+1,k+nx+2,k+nx+1];if(!ks.some(k=>U[k]===1)||ks.some(k=>U[k]===2))continue;
   const P=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b],n)=>[lo[0]+a*g,lo[1]+b*g,U[ks[n]]===1?Z[ks[n]]:seaZ-1]);const zc=(P[0][2]+P[2][2])/2,city=abs(zc-CITYZ)<1.5;
   q(...P,city?[.05,.055,.075]:[.95,.45+.4*vn(i*.05,j*.05),1],city?20:52)}
  K.put(3000)}
 // the Presidio's woods on the land above the harbour (cards, thick on the slopes, none on the roads)
 for(let j=0;j<ny;j+=2)for(let i=0;i<nx;i+=2){const k=j*(nx+1)+i;if(U[k]!==1)continue;const x=lo[0]+i*g+hsh(i,j)*g*2,y=lo[1]+j*g+hsh(j,i)*g*2,z=Z[k];if(z<CITYZ+3)continue;
  const [d,s]=KMASK.near(x,y);if(d<roadWide(s)+7)continue;for(let n=0;n<2;n++){if(hsh(x+n,y)<.25)continue;const X=x+hsh(n,x)*12-6,Y=y+hsh(y,n)*12-6;card(K,[X,Y,z-1.4],16+hsh(X,Y)*14,hsh(X+1,Y)<.7,d<120?2:15,.55+.4*hsh(Y,X),d<220?1:0)}
  if(k%400===0)K.put(2200)}
 K.put(2200)}
// the shore road's own ground (coastLeg) is under a point: harbourLand keeps out
const coastOwns=(x,y)=>{const [d,s,e]=CST.near(x,y);return d<335&&e*SEA<0&&s>LEGS.coast.a+2};
// ---------- 5. the harbour front (../shared/harbourfront.js) ----------
const HF={get a(){return LEGS.harb.a},get b(){return LEGS.tunnel.a-150},side:SEA_D,seaZ,water:(x,y)=>KMASK.harbour(x,y),wide:s=>roadWide(s),
 bars:[['THE ANCHOR',.08],['BLUE MOON',.2],['MARCO\u2019S',.31],['HARBOUR LIGHTS',.44],['THE LANTERN',.56],['ROSA',.67]],woods:true};
// ---------- 7. the way down off the shore road to the Embarcadero, and its piers in the sea fog ----------
function embSide(K,s){const t=tagAt(s);if(t.as!=null&&t.as>=2345)return;const {q}=K,b=s+2;   // Libra's Embarcadero is Keep Up's own (Harbour Heights' ways)
 for(const e of [-1,1]){const W=roadWide(s),W2=roadWide(b);q(at(s,e*W),at(b,e*W2),at(b,e*W2,.16),at(s,e*W,.16),[.34,.34,.35],16);q(at(s,e*W,.16),at(b,e*W2,.16),at(b,e*(W2+4),.16),at(s,e*(W+4),.16),[.2,.2,.212],28,[W,s,W+4,b])}}
function embLeg(K){const a=LEGS.coast.b-300,b=sOfAs(2770);for(let s=a;s<b;s+=16)for(const e of [-1,1])veil(s,e*(4+hsh(s,e)*6),10+hsh(e,s)*6,6+hsh(s,3)*4,.55)}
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
// ---------- 6. the shore road, along the strait under the Presidio ----------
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
    q(...[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b],n)=>[x0+a*g,y0+b*g,Z[ks[n]]]),[.95,.7+.3*vn(x0*.002+i*.016,y0*.002+j*.016),0],52)}
   K.put(2400)}}
 // the sea: from the foot of the cliffs to the horizon, and the surf along the foot
 for(let s=a-400;s<b+400;s+=80){const A=at(s,SEA*20,0),B=at(s+80,SEA*20,0);A[2]=B[2]=seaZ-.3;q(A,B,[...at(s+80,SEA*900).slice(0,2),seaZ-.3],[...at(s,SEA*900).slice(0,2),seaZ-.3],[.1,.14,.2],19)}
 K.put(4000);
 for(let s=a;s<b;s+=6){const d=(()=>{for(let d=3;d<80;d+=1)if(coastZ(s,SEA*(roadWide(s)+d))+height(s)<=seaZ+.5)return roadWide(s)+d;return 80})();
  // the surf: the line breaking at the foot, and two more coming in behind it
  for(const [o,k,hh] of [[1,.5,.9],[7+3*vn(s*.02,1),.42,.7],[17+6*vn(s*.013,2),.3,.6]]){const p=at(s,SEA*(d+o)),n=at(s+6,SEA*(d+o));p[2]=n[2]=seaZ+.08;banks.push([[p,n,add(n,[0,0,hh]),add(p,[0,0,hh])],[[0,0],[1,0],[1,1],[0,1]],k,1])}}
 // the strait: a few boats' lights out on it (the far shore is the world's own)
 for(let i=0;i<9;i++){const t=a+(b-a)*hsh(i,71),p=at(t,SEA*(1800+hsh(i,72)*1600),0);p[2]=seaZ+1.5;dot(p,hsh(i,73)<.3?[.5,1,.6]:[1,.85,.6],1.1+hsh(i,74),hsh(i,75)<.3?hsh(i,76):0)}
 // coyote brush and cypress near the road; inland, up the hill, the Presidio's woods (pines and cypress, close together); ice plant along the top of the beach
 for(let s=a;s<b;s+=6)for(let i=0;i<3;i++){if(hsh(s,i)<.3)continue;const x=-SEA*(roadWide(s)+6+hsh(s,i+3)**1.5*120),r=hsh(s,i+9);if(abs(x)>320)continue;
  const t=at(s,x,0);if(abs(x)>=30){const c=coastG(t[0],t[1]);if(!c[1])continue;t[2]=c[0]-.4}else t[2]+=coastZ(s,x)-.3;
  if(abs(x)<30)bush(K,t,.9+hsh(s,i+7)*1.2,.8+hsh(s,i+8)*.9);
  else if(r<.2)bush(K,t,2.5+hsh(s,i+7)*3.5,3+hsh(s,i+8)*4,[.36,.46,.42]);
  else card(K,add(t,[0,0,-.9]),12+hsh(s,i+7)*16,r<.75,abs(x)<80?2:15,.5+.35*hsh(s,i))}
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
 // Grant's gate (Presidio Beach, on the strait under the Presidio's woods): a gravel turnout on the cliff top on the sea's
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
