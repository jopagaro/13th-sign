// ---------- CANCER: the places along the way ----------
// The Solarium is one deck by the sea: the parking at the level of the road, steps up, the pool, the grill, loungers, umbrellas, tables in white linen.
// Everything there is laid out in metres along the road (s) and across it (x, the sea on the left), the road being straight from -230 to 170.
const WHITE=[1.0,.985,.94],TIMBER=[.98,.88,.76],DARKWOOD=[.66,.52,.42],IRON=[.24,.25,.26],SLATE=[.62,.66,.74],STONE=[1.02,.95,.83];
const mulc=(c,k)=>c.map(v=>v*k),DECKC=[.74,.70,.66];
const ORANGE=[.95,.27,.06],LINEN=[.96,.95,.92],TEAK=[.80,.72,.62],CHROME=[.70,.72,.74],BLACKM=[.10,.10,.11];
// the Solarium: s from..to, x of the deck's edges, how high the deck stands over the parking; places of things on it
const SOL={s0:-40,s1:20,lot:[-6.6,-25.6],deck:[-27.6,-59.4],z:1.2,steps:[-3,3],
 pool:{s:[-32,-14],x:[-40,-49]},house:{s:[-52,-40],x:[-29,-58]},grill:[9.4,-30.4],bucket:[7.9,-30.5],ice:[-38.6,-35],cooler:[5.6,-33],
 // bays: [s, x, the car's heading against the road (−π/2: nose to the sea)]. The sheet lies over the cream car until Coralie pulls it off
 bay:{red:[-8.2,-22.9],charlie:[-11.4,-22.9],turbo:[-17.6,-22.9],cream:[-20.8,-22.9]},
 tables:[[6,-40],[13.4,-46],[5,-52],[14.2,-54.5]],
 loungers:[[-30.6,-52.6],[-27.4,-52.6],[-23.6,-52.6,'tess'],[-19.8,-52.6],[-16.6,-52.6],[-30.6,-37.2],[-27.2,-37.2],[-20.2,-37.2],[-16.8,-37.2],[-9.4,-31.6,'charlie']],
 brellas:[[-25.6,-54.0],[-18.2,-54.0],[-24,-35.8],[-18.5,-35.8],[-8.2,-33.3]]};
SOL.flat=s=>s;
// world point to the road's own s and x near the Solarium (the road is straight there)
const SOLF=(()=>{const o=at(0),h=heading(0),sh=sin(h),ch=cos(h);return {to:(x,y)=>{const dx=x-o[0],dy=y-o[1];return [dx*sh+dy*ch,dx*ch-dy*sh]},z0:o[2]}})();
// the ground of the Solarium and the beach under it: [height, how much it holds] or null
function SOLAREA(x,y){
 const [s,u]=SOLF.to(x,y);if(s<-130||s>90||u>-4||u<-130)return null;
 const w=sm(-130,-95,s)*sm(90,55,s)*sm(-4,-7,u);if(w<=0)return null;
 const z=SOLF.z0;let h;
 if(u>-59.3){h=mix(z-.05,z-3.4,clamp(sm(-58,-76,s)+sm(26,44,s)));   // the deck and the parking stand on level ground; it falls away at either end
  h=mix(h,z-3.3,sm(-38.5,-35,s)*sm(18.5,15,s)*sm(-31,-35,u))}       // under the deck it is the beach's own level, so nothing shows in front of its wall
 else h=mix(z-3.3,-1.2,sm(-59.3,-104,u+(vn(s*.03,2.)-.5)*16+(vn(s*.11,5.)-.5)*4));                           // the beach
 return [h,w]}
// a frame on the road near the Solarium: F(across, along, up) from its own origin; level with the road there
const G=(s,x,z=0,turn=0)=>{const o=at(s,x,z);return K.frameAt(o,heading(s)+turn)};
const P=(s,x,z=0)=>at(s,x,z);

function solarium(){
 const {q,q4,post,box,tri,group}=K,D=SOL.z;
 group({far:900},()=>{
  // the parking: asphalt level with the road, a kerb, white lines for the bays
  for(let s=-56;s<26;s+=4){const t=s+4;q4(P(s,-5.9,.01),P(s,SOL.lot[1],.01),P(t,SOL.lot[1],.01),P(t,-5.9,.01),[-5.9,s],[SOL.lot[1],s],[SOL.lot[1],t],[-5.9,t],[0,.04,0,1],1,[0,0,1])}
  for(const b of [-28.2,-25.0,-21.8,-18.6,-15.4,-12.2,-9.8,-6.6])q(P(b,-20.3,.025),P(b+.12,-20.3,.025),P(b+.12,-25.4,.025),P(b,-25.4,.025),[.98,.97,.92],5,[0,0,1,1],[0,0,1]);
  for(let s=-56;s<26;s+=2)q(P(s,-6.0,.13),P(s+2,-6.0,.13),P(s+2,-6.25,.13),P(s,-6.25,.13),[.9,.88,.84],5);
  K.put();
  // the deck: a stone wall to the parking with planters on it, the steps, teak boards, a glass rail to the sea
  const L=SOL.deck,S0=SOL.s0,S1=SOL.s1;
  for(let s=S0;s<S1;s+=3){const t=s+3;   // road-props: the wall runs right up to the steps on both sides (it used to stop short and leave a dark gap)
   for(const [u0,u1] of [[s,min(t,SOL.steps[0]-.3)],[max(s,SOL.steps[1]+.3),t]])if(u1-u0>.01)q(P(u0,L[0]+.02,D),P(u1,L[0]+.02,D),P(u1,L[0]+.02,-.1),P(u0,L[0]+.02,-.1),STONE,8,[u0/1.5,-D/1.5,u1/1.5,.07]);
   for(let x=L[0];x>L[1];x-=3){const y=max(x-3,L[1]);const inPool=s>=SOL.pool.s[0]&&t<=SOL.pool.s[1]&&x<=SOL.pool.x[0]&&y>=SOL.pool.x[1];if(inPool)continue;
    q4(P(s,x,D),P(s,y,D),P(t,y,D),P(t,x,D),[x/1.2,s/1.2],[y/1.2,s/1.2],[y/1.2,t/1.2],[x/1.2,t/1.2],mulc(DECKC,.94+.1*hsh(s,x)),11,[0,0,1])}}
  // the pool: water, a white stone edge, a ladder
  {const [a,b]=SOL.pool.s,[c,d]=SOL.pool.x;for(let s=a;s<b;s+=3)for(let x=c;x>d;x-=3){const t=min(s+3,b),y=max(x-3,d),dep=(x,s)=>.9+.5*sm(a+4,b-4,s);q4(P(s,x,D-.16),P(s,y,D-.16),P(t,y,D-.16),P(t,x,D-.16),[0,0],[0,0],[0,0],[0,0],[[dep(x,s),1,1,1],[dep(y,s),1,1,1],[dep(y,t),1,1,1],[dep(x,t),1,1,1]],22,[0,0,1])}
   const e=.42;for(const [s0,x0,s1,x1] of [[a-e,c+e,b+e,c],[a-e,d,b+e,d-e],[a-e,c,a,d],[b,c,b+e,d]])q(P(s0,x0,D+.04),P(s1,x0,D+.04),P(s1,x1,D+.04),P(s0,x1,D+.04),[1.05,1.03,.98],8,[s0/1.5,x0/1.5,s1/1.5,x1/1.5],[0,0,1]);
   for(const [s0,x0,s1,x1] of [[a,c,b,c],[a,d,b,d],[a,c,a,d],[b,c,b,d]]){const p=[P(s0,x0,D-.16),P(s1,x1,D-.16),P(s1,x1,D+.04),P(s0,x0,D+.04)];q(p[3],p[2],p[1],p[0],[1.05,1.03,.98],8)}
   for(const u of [-.3,.3]){post(P(b-1.2+u,c-.05,D-.5),P(b-1.2+u,c-.05,D+.9),.025,CHROME,6);post(P(b-1.2+u,c-.05,D+.9),P(b-1.2+u,c+.35,D+.9),.025,CHROME,6);post(P(b-1.2+u,c+.35,D+.9),P(b-1.2+u,c+.35,D+.02),.025,CHROME,6)}}
  // the steps up from the parking, and the planters along the wall
  {const [a,b]=SOL.steps;for(let i=0;i<6;i++){const z=D*(i+1)/6,x0=L[0]+2.1-i*.33,x1=x0-.33;q4(P(a,x0,z),P(a,x1+.0,z),P(b,x1,z),P(b,x0,z),[0,0],[1,0],[1,1],[0,1],STONE,8,[0,0,1]);q(P(a,x0,z),P(b,x0,z),P(b,x0,z-D/6),P(a,x0,z-D/6),mulc(STONE,.92),8)}
   // road-props: a stone cheek wall each side of the flight, stepped with it, from the foot of the steps back to the deck; the rails stand on the cheeks,
   // a post at the foot, one halfway and one at the top, and the rail turns down at both ends to meet them (it used to start and stop in the air)
   for(const [c0,c1] of [[a-.3,a],[b,b+.3]]){for(let i=0;i<6;i++){const z=D*(i+1)/6+.06,x0=L[0]+2.1-i*.33;box(G(c0,0),x0-.34,0,-.1,x0,c1-c0,z,mulc(STONE,.96),8,1)}
    box(G(c0,0),L[0]-.02,0,-.1,L[0]+.13,c1-c0,D+.06,mulc(STONE,.96),8,1)}
   for(const s of [a-.15,b+.15]){const nose=x=>D*clamp((L[0]+2.1-x)/(6*.33),0,1)+.06,xs=[L[0]+1.95,L[0]+1.05,L[0]+.15];
    for(const x of xs)post(P(s,x,nose(x)-.02),P(s,x,nose(x)+.92),.025,CHROME,6);
    post(P(s,xs[0],nose(xs[0])+.92),P(s,xs[2],nose(xs[2])+.92),.03,CHROME,6);post(P(s,xs[2],nose(xs[2])+.92),P(s,L[0]-.35,D+.98),.03,CHROME,6);post(P(s,L[0]-.35,D+.98),P(s,L[0]-.35,D+.02),.025,CHROME,6)}
   for(let s=S0+.5;s<S1-1;s+=6.2){let v0=-2.2,v1=2.2;if(s+v1>a-.3&&s+v0<b+.3){if(s<a)v1=min(v1,a-.3-s);else v0=max(v0,b+.3-s)}if(v1-v0<1)continue;   // road-props: cut back clear of the steps (one stood over the flight)
    const F=G(s,L[0]+.55);box(F,-.45,v0,D,.45,v1,D+.42,[.92,.88,.80],8,1);for(let i=0;i<5;i++){const v=-1.8+i*.9,w=-1.6+i*.8;if(v>v0+.2&&v<v1-.2){const p=P(s+v,L[0]+.55,D+.4);shrub(p[0],p[1],p[2],.55,[.42,.55,.36],2,8)}if(w>v0+.2&&w<v1-.2)hydrangea(P(s+w,L[0]+.55+(hsh(s,i)-.5)*.4,D+.62),hsh(i,s)<.6?[.46,.58,1.0]:[1.05,1.05,1.08])}}}
  // the rail along the sea: steel posts, glass, a teak cap
  // the rail along the sea: a white balustrade, square posts, turned balusters, a teak cap; pots of geraniums and grasses along it
  {const x=L[1]+.12,TR=[1.05,1.04,1.0];for(let s=S0;s<S1;s+=2.4){const F=G(s,x,D);box(F,-.08,-.08,0,.08,.08,1.08,TR,5);box(F,-.1,-.1,1.08,.1,.1,1.14,TR,5)}
   for(let s=S0+.1;s<S1;s+=.19){const a=P(s,x,D+.12),b=P(s,x,D+.95);post(a,lerp(a,b,.18),.035,TR,4,.025);post(lerp(a,b,.18),lerp(a,b,.82),.025,TR,4,.025);post(lerp(a,b,.82),b,.025,TR,4,.035)}
   for(let s=S0;s<S1;s+=4){const F=G(s,x,D);box(F,-.05,0,.02,.05,4,.12,TR,5);box(F,-.09,0,.95,.09,4,1.04,TR,5);box(F,-.12,0,1.04,.12,4,1.09,DECKC,11,1)}
   for(let s=S0+3.2;s<S1-1;s+=4.8){const p=P(s,x+.75,D);post(p,add(p,[0,0,.55]),.26,[.86,.50,.36],8,.32,5);post(add(p,[0,0,.5]),add(p,[0,0,.56]),.3,[.18,.14,.10],8,.3,5);
    if(hsh(s,2)<.5)shrub(p[0],p[1],p[2]+.55,.45,[.42,.55,.36],2,7);else for(let i=0;i<6;i++)tuft(p[0]+(hsh(s,i)-.5)*.3,p[1]+(hsh(i,s)-.5)*.3,p[2]+.55,.7+.4*hsh(i,i+s),[1.0,.95,.80]);
    for(let i=0;i<5;i++)post(add(p,[(hsh(s,i+9)-.5)*.4,(hsh(i+9,s)-.5)*.4,.6]),add(p,[(hsh(s,i+9)-.5)*.4,(hsh(i+9,s)-.5)*.4,.72]),.06,[1.2,.16,.12],6,.03,23)}}
  // the deck's edge over the beach: a stone wall down to the sand
  // weathered: each stone a little different, streaks run down from the top, wet and green-black low down where the sand and the spray reach
  {const wc=(s,z)=>{const f=D-z,st=pow(vn(s*1.9,0),3.)*.35+vn(s*.45,3)*.15,base=[.66,.64,.60].map(v=>v*(.84+.24*vn(s*.31,z*.6))*(1-st*sm(0,3.5,f)));
     const wet=sm(3.0,4.6,f)*(.75+.25*vn(s*.6,9));return base.map((v,i)=>mix(v,[.20,.22,.17][i],wet*.85))},N=unit(sub(P(0,L[1]-1),P(0,L[1])));
   for(let s=S0;s<S1;s+=.75)for(let z=D;z>D-4.8+.01;z-=.6){const t=min(s+.75,S1),z1=z-.6;K.q4(P(s,L[1]-.05,z),P(t,L[1]-.05,z),P(t,L[1]-.05,z1),P(s,L[1]-.05,z1),[s/1.5,(D-z)/1.7],[t/1.5,(D-z)/1.7],[t/1.5,(D-z1)/1.7],[s/1.5,(D-z1)/1.7],[wc(s,z),wc(t,z),wc(t,z1),wc(s,z1)],8,N)}}
  // the north end: a low white wall with a gate
  // road-props: stone below the deck like its sea wall, and the sea rail's white balustrade turned along the end (it was one flat white slab 5 m high)
  for(const s of [S1]){q(P(s,L[0],D),P(s,L[1],D),P(s,L[1],D-4),P(s,L[0],D-4),STONE,8,[L[0]/1.5,D/1.5,L[1]/1.5,(D-4)/1.5]);q(P(s+.3,L[1],D),P(s+.3,L[0],D),P(s+.3,L[0],D-4),P(s+.3,L[1],D-4),STONE,8,[L[1]/1.5,D/1.5,L[0]/1.5,(D-4)/1.5]);
   q(P(s-.05,L[0],D+.06),P(s-.05,L[1],D+.06),P(s+.35,L[1],D+.06),P(s+.35,L[0],D+.06),mulc(STONE,1.08),8);q(P(s+.35,L[1],D+.06),P(s+.35,L[0],D+.06),P(s+.35,L[0],D-.05),P(s+.35,L[1],D-.05),mulc(STONE,.9),8);
   const TR=[1.05,1.04,1.0],sb=s+.15,n=Math.round((L[0]-L[1])/2.4);for(let i=0;i<=n;i++){const F=G(sb,L[0]-(L[0]-L[1])*i/n,D);box(F,-.08,-.08,0,.08,.08,1.08,TR,5);box(F,-.1,-.1,1.08,.1,.1,1.14,TR,5);
    if(i<n){const w=(L[0]-L[1])/n;box(F,-w,-.05,.02,0,.05,.12,TR,5);box(F,-w,-.09,.95,0,.09,1.04,TR,5);box(F,-w,-.12,1.04,0,.12,1.09,DECKC,11,1)}}
   for(let x=L[0]-.1;x>L[1]+.05;x-=.19){const A_=P(sb,x,D+.12),B_=P(sb,x,D+.95);post(A_,lerp(A_,B_,.18),.035,TR,4,.025);post(lerp(A_,B_,.18),lerp(A_,B_,.82),.025,TR,4,.025);post(lerp(A_,B_,.82),B_,.025,TR,4,.035)}}
  K.put();
  // the clubhouse at the south end: two floors of white clapboard on a stone base, a roof of grey cedar shingles with dormers, a chimney and a cupola
  // (a crab on the vane). On the deck side: the bar under its orange awning, the two changing cabins (doors drawn by cabinDoors()), French doors
  {const [a,b]=SOL.house.s,[c,d]=SOL.house.x,F=G(a,0,D),H=6.0,Lv=b-a,RF=[.70,.68,.66],SH=[.16,.27,.25],TR=[1.06,1.05,1.01];
   box(F,c,0,-4.5,d,Lv,H,WHITE,13,1);
   // its end towards the parking stands on the same stone as the deck's walls
   for(let x=c;x>d;x-=3){const x1=max(d,x-3);q(F(x1,-.03,-.05),F(x,-.03,-.05),F(x,-.03,-4.5),F(x1,-.03,-4.5),STONE,8,[x/1.5,0,x1/1.5,3])}
   // trim: corner boards, the band between the floors, the cornice
   for(const [u,v] of [[c,0],[d,0],[c,Lv],[d,Lv]])box(F,u-.13,v-.13,-.05,u+.13,v+.13,H,TR,5);
   box(F,c+.06,-.06,3.15,d-.06,Lv+.06,3.32,TR,5);box(F,c+.16,-.16,H-.32,d-.16,Lv+.16,H,TR,5);
   const shut=(P,x,z,w,h)=>{for(const e of [-1,1]){const u=x+e*(w/2+.38);q(P(u-.28,z+h+.05,.06),P(u+.28,z+h+.05,.06),P(u+.28,z-.05,.06),P(u-.28,z-.05,.06),SH,13,[0,z+h,.56,z])}};
   const win=(P,x,z,w,h)=>{sash(P,x,z,w,h,TR);shut(P,x,z,w,h);q(P(x-w/2-.18,z-.10,.10),P(x+w/2+.18,z-.10,.10),P(x+w/2+.18,z-.20,.10),P(x-w/2-.18,z-.20,.10),TR,5)};
   // the long side the coast road sees, and the end over the sea
   {const E=(x,z,n=0)=>F(x,-n-.03,z),Z=(x,z,n=0)=>F(d-n-.03,Lv-x,z);for(let x=c-2.6;x>d+2;x-=3.3){win(E,x,.85,1.05,1.85);win(E,x,3.75,1.0,1.45)}
    for(const v of [2.4,6,9.6]){win(Z,v,.85,1.05,1.85);win(Z,v,3.75,1.0,1.45)}}
   // the end the road sees: the name between the floors, a door, windows, a round-headed window in the gable
   {const S=(x,z,n=0)=>F(c+n+.03,x,z);for(const v of [2.2,9.8]){win(S,v,.85,1.05,1.85);win(S,v,3.75,1.0,1.45)}
    q(S(3.6,3.82,.08),S(8.4,3.82,.08),S(8.4,2.86,.08),S(3.6,2.86,.08),[1,1,1],6,rowUV(0));q(S(3.5,3.9,.04),S(8.5,3.9,.04),S(8.5,2.78,.04),S(3.5,2.78,.04),TR,5);
    sash(S,6,H+.55,.9,1.3,TR);q(S(6-.55,H+1.95,.05),S(6+.55,H+1.95,.05),S(6+.55,H+1.85,.05),S(6-.55,H+1.85,.05),TR,5)}
   // the deck side: the bar, the cabins, French doors, windows above
   {const Dk=(x,z,n=0)=>F(x,Lv+n+.03,z);
    q(Dk(c-1.8,2.35,.01),Dk(c-8.8,2.35,.01),Dk(c-8.8,1.12,.01),Dk(c-1.8,1.12,.01),[.07,.07,.075],5);for(const x of [c-1.7,c-5.3,c-8.9])box(F,x-.08,Lv,1.05,x+.08,Lv+.12,2.45,TR,5);
    for(const k of ['eli','charlie']){const u=CABINS[k].door[1];q(Dk(u+.5,2.12,.01),Dk(u-.5,2.12,.01),Dk(u-.5,0,.01),Dk(u+.5,0,.01),[.035,.035,.04],5);
     for(const [u0,u1,z0,z1] of [[u+.48,u+.62,0,2.25],[u-.62,u-.48,0,2.25],[u-.62,u+.62,2.12,2.27]])box(F,u0,Lv,z0,u1,Lv+.09,z1,TR,5)}
    {const u=(CABINS.eli.door[1]+CABINS.charlie.door[1])/2;q(Dk(u+1.7,2.85,.06),Dk(u-1.7,2.85,.06),Dk(u-1.7,2.42,.06),Dk(u+1.7,2.42,.06),[1,1,1],6,rowUV(4))}
    for(const x of [-47.6,-51.8]){q(Dk(x+1.2,2.5,.02),Dk(x-1.2,2.5,.02),Dk(x-1.2,0,.02),Dk(x+1.2,0,.02),[.22,.26,.30],7);for(const u of [x+1.2,x,x-1.2])box(F,u-.06,Lv,0,u+.06,Lv+.08,2.55,TR,5);for(const z of [.85,1.7,2.5])box(F,x-1.25,Lv,z-.04,x+1.25,Lv+.07,z+.04,TR,5)}
    for(let x=c-2.6;x>d+2;x-=3.3)win(Dk,x,3.75,1.0,1.45);
    for(const x of [-39.6,-45.2])post(Dk(x,2.0,.18),Dk(x,2.42,.18),.07,[.20,.20,.20],4,.09,16)}
   // the roof: shingles with an overhang, three dormers on each side, the chimney, the cupola
   gable(F,d,0,c,Lv,H,3.4,.5,RF,12,WHITE,13,'u');
   for(const u of [-36.2,-43.5,-50.8])for(const side of [0,1]){const v0=side?Lv-4.4:1.3,v1=side?Lv-1.3:4.4,fv=side?v1:v0,zb=H+3.4*(side?(Lv-v1):v0)/(Lv/2)-.3;
    box(F,u-.95,v0,zb,u+.95,v1,H+2.35,WHITE,13,1);gable(F,u-.95,v0,u+.95,v1,H+2.35,.75,.18,RF,12,WHITE,13,'v');
    sash((x,z,n=0)=>F(x,side?fv+n+.03:fv-n-.03,z),u,H+.95,.85,1.05,TR)}
   box(F,-55.6,2.6,H+.5,-54.4,3.8,H+4.5,[.78,.58,.48],20,1);box(F,-55.75,2.45,H+4.5,-54.25,3.95,H+4.7,[.6,.58,.55],5);
   {const u=-43.5,v=Lv/2,z=H+3.4;box(F,u-.95,v-.95,z-.6,u+.95,v+.95,z+1.15,WHITE,13,1);
    for(const [P,o] of [[(x,zz,n=0)=>F(u+x,v-.95-n-.02,zz),0],[(x,zz,n=0)=>F(u-x,v+.95+n+.02,zz),0],[(x,zz,n=0)=>F(u+.95+n+.02,v+x,zz),0],[(x,zz,n=0)=>F(u-.95-n-.02,v-x,zz),0]])
     {q(P(-.55,z+.95),P(.55,z+.95),P(.55,z+.05),P(-.55,z+.05),[.10,.11,.12],5);for(let i=1;i<6;i++)q(P(-.55,z+.05+i*.15,.02),P(.55,z+.05+i*.15,.02),P(.55,z+i*.15-.02,.04),P(-.55,z+i*.15-.02,.04),TR,5)}
    const ap=F(u,v,z+2.1),CU=[.40,.60,.52];for(const [x0,y0,x1,y1] of [[-1.1,-1.1,1.1,-1.1],[1.1,-1.1,1.1,1.1],[1.1,1.1,-1.1,1.1],[-1.1,1.1,-1.1,-1.1]])K.tri(F(u+x0,v+y0,z+1.15),F(u+x1,v+y1,z+1.15),ap,[0,0],[1,0],[.5,1],CU,16);
    post(ap,add(ap,[0,0,1.3]),.025,IRON,4);const vc=add(ap,[0,0,1.0]),hd=heading(a);const dx=[cos(hd),-sin(hd),0];post(sub(vc,mul(dx,.55)),add(vc,mul(dx,.45)),.015,IRON,4);
    post(add(vc,mul(dx,.45)),add(vc,mul(dx,.62)),.07,IRON,6,.005);const cb=sub(vc,mul(dx,.5));post(add(cb,[0,0,-.08]),add(cb,[0,0,.1]),.16,IRON,8,.16,16);
    for(const e of [-1,1])post(add(cb,[0,0,.1]),add(add(cb,mul(dx,-.22)),[0,0,.32+.03*e]),.03,IRON,4,.06)}
   box(F,c-1.5,Lv,0,c-9,Lv+.8,1.05,[.96,.94,.9],5);box(F,c-1.4,Lv-.05,1.05,c-9.1,Lv+.95,1.12,TEAK,11,1);
   for(let i=0;i<10;i++){const x0=c-1+i*-.85,x1=x0-.85;q(F(x0,Lv,3.0),F(x1,Lv,3.0),F(x1,Lv+2.2,2.35),F(x0,Lv+2.2,2.35),i%2?WHITE:ORANGE,23);q(F(x0,Lv+2.2,2.35),F(x1,Lv+2.2,2.35),F(x1,Lv+2.2,2.1),F(x0,Lv+2.2,2.1),i%2?WHITE:ORANGE,23)}
   q(F(c-1.6,Lv+.12,3.62),F(c-8.9,Lv+.12,3.62),F(c-8.9,Lv+.12,3.08),F(c-1.6,Lv+.12,3.08),[1,1,1],6,rowUV(5));
   // ice: two steel bins on the counter; glasses and bottles behind
   for(const x of [c-3,c-6])box(F,x,Lv+.1,1.12,x-1.6,Lv+.7,1.42,CHROME,16);
   for(let i=0;i<14;i++){const p=F(c-2.2-i*.45,Lv+.25,1.12);post(p,add(p,[0,0,i%3?.14:.3]),i%3?.035:.04,i%3?[.75,.85,.85]:[.12,.30,.16],6,i%3?.04:.02,7)}}
  // the grill, Kevin's bucket, a cooler and the side table with the butter
  {const [gs,gx]=SOL.grill,F=G(gs,gx,D);
   // a big steel grill on its cart: the cabinet, side shelves, the lid open, knobs; smoke going up off the sea wind
   box(F,-.5,-.75,.12,.5,.75,.82,[.62,.63,.64],16);for(const [u,v] of [[-.45,-.7],[.45,-.7],[-.45,.7],[.45,.7]])post(F(u,v,0),F(u,v,.14),.05,BLACKM,8,.05,16);
   q(F(.505,-.7,.78),F(.505,.7,.78),F(.505,.7,.2),F(.505,-.7,.2),[.48,.49,.5],16);post(F(.53,-.5,.7),F(.53,.5,.7),.015,CHROME,6);
   box(F,-.6,-1.1,.82,.6,1.1,.92,[.22,.22,.23],16);box(F,-.45,-1.6,.82,.45,-1.1,.86,[.62,.63,.64],16);box(F,-.45,1.1,.82,.45,1.6,.86,[.62,.63,.64],16);
   for(let i=0;i<5;i++)post(F(.6,-.6+i*.3,.87),F(.66,-.6+i*.3,.87),.03,BLACKM,8,.03,16);
   {const hz=.92,lid=(t,v)=>F(-.6-sin(1.25)*.05+(t*-.55)*cos(1.25)*0,v,hz);q(F(-.6,-1.1,hz),F(-.6,1.1,hz),F(-.6-.12,1.1,hz+.58),F(-.6-.12,-1.1,hz+.58),[.20,.20,.21],16);
    for(const v of [-1.1,1.1])K.tri(F(-.6,v,hz),F(-.6-.12,v,hz+.58),F(-.6+.25,v,hz+.5),[0,0],[1,0],[0,1],[.20,.20,.21],16);q(F(-.6-.12,-1.1,hz+.58),F(-.6-.12,1.1,hz+.58),F(-.6+.25,1.1,hz+.5),F(-.6+.25,-1.1,hz+.5),[.24,.24,.25],16);
    post(F(-.85,-.6,hz+.45),F(-.85,.6,hz+.45),.018,CHROME,6)}
   for(let i=0;i<9;i++)post(F(-.55,-1+i*.25,.95),F(.55,-1+i*.25,.95),.012,[.15,.15,.15],4);
   K.group({blend:1,flat:1,far:120},()=>{for(let i=0;i<3;i++){const b=F(-.1+i*.08,-.3+i*.3,1.0),t=add(F(-.5-i*.25,-.2+i*.2,2.1+i*.25),[0,0,0]);for(const a of [i*.6,i*.6+PI/2]){const d=[cos(a)*.16,sin(a)*.16,0];   // road-props: thin wisps that fade out as they rise (was a tall pale sheet that read as a beam of light)
     K.q4(add(t,mul(d,-3.2)),add(t,mul(d,3.2)),add(b,d),sub(b,d),[0,1],[1,1],[1,0],[0,0],[[.55,.55,.53,0],[.55,.55,.53,0],[.5,.5,.48,.22],[.5,.5,.48,.22]],2)}}});
   for(const [u,v] of [[-.25,-.5],[.2,0],[-.1,.5],[.25,.7]])post(F(u,v,.95),F(u,v,1.0),.09,[.85,.35,.18],8,.08);
   const B=G(SOL.bucket[0],SOL.bucket[1],D);post(B(0,0,0),B(0,0,.36),.17,[.34,.52,.72],10,.21,16);post(B(0,0,.36),B(0,0,.37),.215,[.30,.30,.32],10,.215,16);post(B(0,0,.08),B(0,0,.09),.17,[.25,.42,.52],10,.20,17);
   // Kevin: small, orange, in the bucket
   {const k=B(0,0,.12);post(k,add(k,[0,0,.045]),.055,[1.0,.38,.18],8,.04);for(const e of [-1,1]){post(add(k,[e*.04,.03,.03]),add(k,[e*.085,.075,.05]),.012,[1.0,.38,.18],4,.008)}}
   // the side table: linen to the floor, platters, the bread, the butter, lemonade, plates and glasses
   const T=G(SOL.cooler[0],SOL.cooler[1],D);box(T,-.9,-.45,0,.9,.45,.76,LINEN,23);box(T,-.97,-.52,.74,.97,.52,.79,mulc(LINEN,1.02),23);
   {const pl=(u0,v0,u1,v1,n)=>{for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,m=(a+b)/2,P0=[mix(u0,u1,a),mix(v0,v1,a)],P1=[mix(u0,u1,b),mix(v0,v1,b)],Pm=[mix(u0,u1,m),mix(v0,v1,m)],o=[(v1-v0)*.03/hypot(u1-u0,v1-v0),-(u1-u0)*.03/hypot(u1-u0,v1-v0)];
     q(T(P0[0],P0[1],.75),T(Pm[0]+o[0],Pm[1]+o[1],.75),T(Pm[0]+o[0]*1.6,Pm[1]+o[1]*1.6,.01),T(P0[0],P0[1],.01),mulc(LINEN,.97),23);q(T(Pm[0]+o[0],Pm[1]+o[1],.75),T(P1[0],P1[1],.75),T(P1[0],P1[1],.01),T(Pm[0]+o[0]*1.6,Pm[1]+o[1]*1.6,.01),mulc(LINEN,.90),23)}};
    pl(-.97,-.53,.97,-.53,14);pl(.97,.53,-.97,.53,14);pl(.98,-.53,.98,.53,5);pl(-.98,.53,-.98,-.53,5)}
   // four platters on a runner: sourdough, grilled prawns, corn, a salad of tomatoes and greens
   q(T(-.97,-.3,.792),T(.97,-.3,.792),T(.97,.06,.792),T(-.97,.06,.792),[.40,.55,.70],23);
   for(let i=0;i<4;i++){const c=T(-.66+i*.44,-.12,.795);post(c,add(c,[0,0,.012]),.17,[1.08,1.07,1.04],16,.195,8);post(add(c,[0,0,.012]),add(c,[0,0,.022]),.195,[1.0,.99,.96],16,.205,8);const b=add(c,[0,0,.02]),r=(j)=>[(hsh(i,j)-.5)*.2,(hsh(j,i)-.5)*.2,0];
    if(i===0)for(let j=0;j<3;j++){const o=add(b,[(j-1)*.09,(hsh(j,7)-.5)*.06,0]);post(o,add(o,[0,0,.06]),.05,[.62,.40,.20],8,.035,5)}
    if(i===1)for(let j=0;j<9;j++){const o=add(b,r(j));post(o,add(o,[.03,.02,.015]),.016,[1.15,.48,.30],6,.01,5)}
    if(i===1)for(let j=0;j<2;j++){const o=add(b,[.08-j*.16,.07,0]);post(o,add(o,[0,0,.012]),.025,[1.2,1.15,.35],8,.025,5)}
    if(i===2)for(let j=0;j<4;j++){const o=add(b,[-.1+j*.065,-.08,.02]);post(o,add(o,[0,.16,0]),.022,[1.15,.92,.30],8,.02,5)}
    if(i===3){for(let j=0;j<10;j++){const o=add(b,r(j+20));post(o,add(o,[0,0,.03]),.04,[.30,.55,.20],6,.02,4)}for(let j=0;j<5;j++){const o=add(b,add(r(j+40),[0,0,.025]));post(o,add(o,[0,0,.02]),.016,[1.1,.22,.15],8,.012,5)}}}
   // a cheese board and a chafing dish of steel
   {const c=T(.25,.24,.795),Fb=K.frameAt(c,heading(SOL.cooler[0]));box(Fb,-.16,-.1,0,.16,.1,.02,[.70,.52,.36],11,1);for(let j=0;j<3;j++){const o=Fb(-.09+j*.08,0,.02);post(o,add(o,[0,0,.035]),.03,[1.15,1.0,.62],3,.03,5)}}
   {const c=T(-.75,.25,.795);post(c,add(c,[0,0,.12]),.13,CHROME,14,.14,16);post(add(c,[0,0,.12]),add(c,[0,0,.18]),.14,CHROME,14,.04,16)}
   {const c=T(.55,.22,.79);post(c,add(c,[0,0,.05]),.08,[1.08,1.06,1.0],10,.08,8);post(add(c,[0,0,.05]),add(c,[0,0,.08]),.05,[1.15,1.0,.55],8,.04,5)}
   {const c=T(-.5,.22,.79);post(c,add(c,[0,0,.26]),.07,[.85,.92,.85],10,.06,7);post(add(c,[0,0,.02]),add(c,[0,0,.2]),.065,[1.2,1.05,.45],10,.055,23)}
   for(let i=0;i<6;i++){const c=T(-.15+i*.07,.28,.79);post(c,add(c,[0,0,.12]),.035,[.8,.9,.9],6,.04,7)}
   {const c=T(.1,.2,.79);post(c,add(c,[0,0,.12]),.12,[1.08,1.08,1.05],12,.12,8)}
   // road-props: the cooler by the table (was one bright blue box): a blue tub on a dark plinth, a white lid with a rim, side handles, a bottle on top
   {const C=G(SOL.cooler[0]-1.8,SOL.cooler[1]+.6,D,.25),CB=[.16,.32,.55];box(C,-.33,-.21,0,.33,.21,.03,[.14,.15,.17],16);box(C,-.32,-.2,.03,.32,.2,.33,CB,16);
    box(C,-.335,-.215,.33,.335,.215,.4,[1.0,.99,.96],16);box(C,-.3,-.18,.4,.3,.18,.43,[.96,.95,.92],16);box(C,-.33,-.205,.3,.33,.205,.33,mulc(CB,.7),16);
    for(const e of [-1,1]){post(C(e*.335,-.08,.26),C(e*.37,-.08,.26),.015,[.9,.9,.88],4);post(C(e*.37,-.08,.26),C(e*.37,.08,.26),.015,[.9,.9,.88],4);post(C(e*.37,.08,.26),C(e*.335,.08,.26),.015,[.9,.9,.88],4)}
    post(C(.12,.04,.43),C(.12,.04,.62),.035,[.30,.45,.22],6,.015,7)}}
  K.put();
  // tables in white linen, each under an orange umbrella, four chairs round
  for(const [s,x] of SOL.tables){const F=G(s,x,D);post(F(0,0,0),F(0,0,.72),.05,CHROME,6);post(F(0,0,.72),F(0,0,.755),.64,LINEN,20,.64,23);{const n=36;for(let i=0;i<n;i++){const a0=i/n*TAU,a1=(i+1)/n*TAU,r0=i%2?.655:.69,r1=i%2?.69:.655,top=.745,bot=.30+.04*hsh(s,i);
     K.q(F(cos(a0)*.645,sin(a0)*.645,top),F(cos(a1)*.645,sin(a1)*.645,top),F(cos(a1)*r1,sin(a1)*r1,bot),F(cos(a0)*r0,sin(a0)*r0,bot),mulc(LINEN,i%2?.90:1.0),23)}}
   for(let i=0;i<4;i++){const a=i*PI/2+.4,C=K.frameAt(F(cos(a)*1.0,sin(a)*1.0,0),a);box(C,-.24,-.22,.44,.24,.22,.49,TEAK,11,.6);box(C,-.24,.16,.49,.24,.22,.95,TEAK,11,.6);for(const [u,v] of [[-.2,-.18],[.2,-.18],[-.2,.18],[.2,.18]])post(C(u,v,0),C(u,v,.44),.02,TEAK,4)}
   for(let i=0;i<4;i++){const a=i*PI/2+.4,o=F(cos(a)*.42,sin(a)*.42,.755);post(o,add(o,[0,0,.012]),.14,[1.10,1.09,1.06],12,.14,8);const g=add(o,[cos(a+.7)*.18,sin(a+.7)*.18,0]);post(g,add(g,[0,0,.15]),.035,[.82,.9,.92],6,.045,7)}
   {const o=F(0,0,.755);post(o,add(o,[0,0,.18]),.05,[.8,.9,.9],8,.04,7);for(let i=0;i<5;i++)post(add(o,[(hsh(s,i)-.5)*.1,(hsh(i,s)-.5)*.1,.17]),add(o,[(hsh(s,i)-.5)*.16,(hsh(i,s)-.5)*.16,.27]),.035,i%2?[1.15,1.1,1.0]:[1.2,.55,.25],6,.02,23)}
   umbrella(F(0,0,0),2.0,2.45)}
  for(const [s,x] of SOL.brellas)umbrella(P(s,x,D),1.6,2.3);
  for(const [s,x,who] of SOL.loungers)lounger(s,x,who);
  K.put()});
 // the sheet over Coralie's mother's car: drawn until it comes off (dustSheet(), at the end of this file)
 dustSheet();
}
// the club's beach under the deck: the stair down from the deck, umbrellas and towels on the sand, the lifeguard's chair, a dinghy drawn up
function solBeach(){const {post,box,q}=K,D=SOL.z,L=SOL.deck,TR=[1.05,1.04,1.0],gz=(s,u)=>{const p=at(s,u);p[2]=ground(p[0],p[1]);return p};
 K.group({far:700},()=>{
  // the stair: from a gate in the rail down along the wall to the sand
  {const x0=L[1]-.25,x1=L[1]-1.55,top=at(5.6,0)[2]+D,bot=gz(10.5,-60.9)[2],n=14,rise=(top-bot)/n;
   for(let i=0;i<n;i++){const s=5.8+i*.33,z=top-rise*(i+1),F=G(s,0);q(F(x0,0,z-at(s,0)[2]+rise),F(x1,0,z-at(s,0)[2]+rise),F(x1,.33,z-at(s,0)[2]+rise),F(x0,.33,z-at(s,0)[2]+rise),DECKC,11,[0,0,1.3,.33]);
    const zz=z-at(s,0)[2];box(F,x1,0,zz-.05,x0,.33,zz+rise,mulc(DECKC,.8),11,1)}
   for(let i=0;i<=n;i+=2){const s=5.8+i*.33,z=top-rise*i-at(s,0)[2];post(P(s,x1-.05,z),P(s,x1-.05,z+1.0),.04,TR,4);if(i<n){const s2=s+.66,z2=z-2*rise;post(P(s,x1-.05,z+1.0),P(s2,x1-.05,z2+1.0),.03,TR,4)}}
   const g=G(5.2,L[1]+.12,D);q(g(-.05,-.1,1.32),g(-.05,1.1,1.32),g(-.05,1.1,1.05),g(-.05,-.1,1.05),[1,1,1],6,rowUV(7))}
  // umbrellas, towels, two chairs; the lifeguard's tall white chair with its little roof; a dinghy
  for(const [s,u,tw] of [[-26,-70,[.95,.40,.16]],[-14,-74,[.18,.27,.48]],[-2,-69,[.95,.40,.16]],[9,-72,[.85,.82,.30]]]){const o=gz(s,u);umbrella(add(o,[0,0,-.3]),1.4,2.4);
   for(const e of [-1,1]){const F=G(s+e*1.4,u-1.2,o[2]-at(s,0)[2]+.03,.3*e);for(let i=0;i<5;i++)q(F(-.45,-.9+i*.36,0),F(.45,-.9+i*.36,0),F(.45,-.54+i*.36,0),F(-.45,-.54+i*.36,0),i%2?[1.05,1.04,1.0]:tw,23,[0,0,1,1],[0,0,1])}}
  {const o=gz(-8,-80),F=K.frameAt(o,heading(0)+PI/2);for(const [u,v] of [[-.7,-.6],[.7,-.6],[-.7,.6],[.7,.6]])post(F(u,v,-.3),F(u*.55,v*.55,2.4),.06,TR,4);
   box(F,-.55,-.45,2.3,.55,.45,2.4,TR,5);box(F,-.5,.25,2.4,.5,.35,3.1,TR,5);for(let i=0;i<6;i++)box(F,-.5,-.62,i*.4,.5,-.5,i*.4+.06,TR,5);
   for(const [u,v] of [[-.65,-.6],[.65,-.6],[-.65,.6],[.65,.6]])post(F(u,v,2.4),F(u,v,3.6),.03,TR,4);box(F,-.85,-.8,3.6,.85,.8,3.68,[.95,.40,.16],23);
   post(F(.9,0,0),F(.9,0,4.2),.025,TR,4);q(F(.9,0,4.2),F(.9,.8,4.0),F(.9,.8,3.6),F(.9,0,3.6),[1.2,.2,.15],23)}
  {const o=gz(14,-79),F=K.frameAt(add(o,[0,0,.05]),heading(0)+2.2),hl=(v,t)=>{const w=.62*(1-pow(abs(v)/2.1,2.2))*(.55+.45*t);return w};
   for(let i=0;i<10;i++){const v0=-2.1+i*.42,v1=v0+.42;for(const e of [-1,1]){q(F(e*hl(v0,1),v0,.55),F(e*hl(v1,1),v1,.55),F(e*hl(v1,0)*.6,v1,.02),F(e*hl(v0,0)*.6,v0,.02),e>0?[.22,.34,.58]:[.22,.34,.58],13,[0,.55,.42,0]);
    q(F(e*hl(v0,1),v0,.57),F(e*hl(v1,1),v1,.57),F(e*hl(v1,1)*.9,v1,.53),F(e*hl(v0,1)*.9,v0,.53),TR,5)}}
   for(const v of [-.5,.5])box(F,-.55,v-.1,.3,.55,v+.1,.36,DECKC,11,1);post(F(.25,-.6,.4),F(1.1,-1.9,.1),.025,DECKC,4);post(F(-.25,-.6,.4),F(-1.0,-1.9,.1),.025,DECKC,4)}
  {const a=gz(-30,-84),b=gz(-25.5,-86.5);a[2]+=.1;b[2]+=.12;post(a,b,.22,[.62,.58,.52],7,.16,5)}})}
// the dust sheet (dustSheet()): off, gone altogether; k, which stage of it is drawn (0 as it lies, 1 to N-1 coming off, N in a heap at Coralie's feet).
// x0: the road's x where she stands behind the car to pull it (at the car's s), back: how far she steps back as she pulls. pullSheet() in story.js
const SHEET={off:0,k:0,N:18,x0:-19.3,back:.7};
// the changing cabins in the clubhouse's wall to the deck: where the door is and where somebody stands in front of it (road metres s, x, like SOL)
// DOORS: how far each door is open, 0 shut to 1 open; story.js eases it. Each door is drawn in eight positions, the one nearest is shown
const CABINS={eli:{door:[-40,-41.2],stand:[-38.5,-41.2]},charlie:{door:[-40,-43.6],stand:[-38.5,-43.6]}},DOORS={eli:0,charlie:0};
function cabinDoors(){const [a]=SOL.house.s,F=G(a,0,SOL.z),Lv=SOL.house.s[1]-a;
 for(const k of ['eli','charlie'])for(let i=0;i<8;i++)K.group({far:200,hide:()=>round(clamp(DOORS[k])*7)!==i},()=>{const th=i/7*1.75,uh=CABINS[k].door[1]+.47,cs=cos(th),sn=sin(th);
  const Fd=(t,n,z)=>F(uh-t*cs+n*sn,Lv+.03+t*sn+n*cs,z);K.box(Fd,0,0,0,.94,.05,2.1,[.15,.30,.27],13,1);
  for(const [t0,t1,z0,z1] of [[.12,.82,1.2,1.9],[.12,.82,.2,1.0]])K.q(Fd(t0,.06,z1),Fd(t1,.06,z1),Fd(t1,.06,z0),Fd(t0,.06,z0),[.19,.36,.32],13,[0,z1,1,z0]);
  K.post(Fd(.84,.05,1.0),Fd(.84,.12,1.0),.025,[1.0,.80,.42],6,.03,16)})}
// a hydrangea's flowers: a few round heads over the leaves
function hydrangea(o,c){for(let i=0;i<4;i++){const p=add(o,[(hsh(o[0]+i,1)-.5)*.5,(hsh(o[1],i)-.5)*.5,(hsh(i,o[2])-.5)*.12]),cc=mulc(c,.85+.25*hsh(i,o[0])),r=.10+.03*hsh(o[0],i);   // road-props: a round mophead (a cone read as a white lampshade)
 K.post(add(p,[0,0,-.07]),add(p,[0,0,-.01]),r*.45,mulc(cc,.85),7,r,23);K.post(add(p,[0,0,-.01]),add(p,[0,0,.05]),r,cc,7,r*.45,23);K.post(add(p,[0,0,.05]),add(p,[0,0,.07]),r*.45,cc,7,.01,23)}}
// an umbrella: a pole and eight panels of orange canvas, with a white edge
function umbrella(o,r,h){const {post,tri,q}=K;post(o,add(o,[0,0,h+.25]),.025,WHITE,6);
 for(let i=0;i<8;i++){const a=i*PI/4+.2,b=a+PI/4,top=add(o,[0,0,h+.22]),A=add(o,[cos(a)*r,sin(a)*r,h-.28]),B=add(o,[cos(b)*r,sin(b)*r,h-.28]);tri(top,A,B,[0,0],[1,0],[0,1],ORANGE,23);tri(top,B,A,[0,0],[1,0],[0,1],mulc(ORANGE,.9),23);
  q(A,B,add(B,[0,0,-.16]),add(A,[0,0,-.16]),WHITE,23);q(B,A,add(A,[0,0,-.16]),add(B,[0,0,-.16]),WHITE,23)}}
// a lounger, the head end towards the land: white frame, a striped cushion, the back raised
function lounger(s,x,who){const {box,q}=K,F=G(s,x,SOL.z,x>-45?-PI/2:PI/2),D=0;   // F: v from the head towards the feet (to the sea), u across
 for(const u of [-.33,.33]){box(F,u-.03,-.95,.08,u+.03,1.0,.36,WHITE,5);for(const v of [-.85,.9])box(F,u-.03,v-.03,0,u+.03,v+.03,.36,WHITE,5)}
 const c=who==='charlie'?[.95,.92,.86]:[.96,.95,.92],c2=[.95,.70,.48];
 box(F,-.34,-.35,.36,.34,1.0,.44,c,23);for(let i=0;i<4;i++)q(F(-.34,-.2+i*.35,.441),F(.34,-.2+i*.35,.441),F(.34,-.06+i*.35,.441),F(-.34,-.06+i*.35,.441),c2,23,[0,0,1,1],[0,0,1]);
 const tw=hsh(s,x),tc=tw<.4?[.95,.40,.16]:tw<.75?[.18,.27,.48]:null;if(tc&&who!=='charlie')for(let i=0;i<6;i++){const v0=-.3+i*.22,v1=v0+.22;q(F(-.30,v0,.446),F(.30,v0,.446),F(.30,v1,.446),F(-.30,v1,.446),i%2?[1.05,1.04,1.0]:tc,23,[0,0,1,1],[0,0,1])}
 if(!tc&&!who){box(F,-.22,.62,.44,.22,.92,.56,[1.05,1.03,1.0],23);box(F,-.22,.62,.56,.22,.92,.60,[.95,.40,.16],23)}
 const back=who==='tess'||who==='charlie'?.55:.9;q(F(-.34,-.35,.44),F(.34,-.35,.44),F(.34,-.35-.75*cos(back),.44+.75*sin(back)),F(-.34,-.35-.75*cos(back),.44+.75*sin(back)),c,23);
 if(who==='tess'){box(F,.5,-.3,0,.9,.1,.42,TEAK,11,.5);K.post(F(.7,-.1,.42),F(.7,-.1,.56),.035,[.5,.7,.8],8,.03,7)}}
// the lighthouse on its point, in the middle of the loop: tower, gallery, lantern, the keeper's cottage. Its horn answers
function lighthouse(){
 const {post,box,q}=K,W2=[1.10,1.09,1.05],BLK=[.07,.075,.08],RED=[.86,.20,.16];
 K.group({far:6000},()=>{const b=[LIGHT[0],LIGHT[1],ground(LIGHT[0],LIGHT[1])-.3],at3=(r,a,z)=>add(b,[cos(a)*r,sin(a)*r,z]);
  // an octagonal plinth of dressed stone, then the conical tower of whitewashed brick
  post(add(b,[0,0,-1]),add(b,[0,0,1.3]),3.9,[.92,.88,.80],8,3.7,8);post(add(b,[0,0,1.3]),add(b,[0,0,1.45]),3.85,[.85,.82,.76],8,3.85,8);
  post(add(b,[0,0,1.45]),add(b,[0,0,18.2]),3.0,W2,24,2.05,5);
  // the door with its little porch, and the windows going up the stair
  {const a=heading(A.j)+PI*.5+1.4,F=K.frameAt(at3(3.05,a,0),-a+PI/2);box(F,-.85,0,1.45,.85,1.6,3.9,W2,5);K.tri(F(-1,1.6,3.9),F(1,1.6,3.9),F(0,1.6,4.6),[0,0],[1,0],[.5,1],W2,5);
   q(F(-.95,1.65,4.6),F(.95,1.65,4.6),F(.95,-.1,4.0),F(-.95,-.1,4.0),RED,12);q(F(-.95,1.65,4.6),F(-.95,-.1,4.0),F(-.95,-.1,3.85),F(-.95,1.65,4.45),RED,12);
   q(F(-.5,1.62,3.5),F(.5,1.62,3.5),F(.5,1.62,1.45),F(-.5,1.62,1.45),[.12,.18,.16],13,[0,3.5,1,1.45])}
  for(let i=0;i<4;i++){const z=5.5+i*3.2,a=i*1.9+.5,r=3.0-(2.05-3.0)*-(z-1.45)/16.75*1+0,rr=mix(3.0,2.05,(z-1.45)/16.75)+.02,c=at3(rr,a,z),t=[-sin(a),cos(a),0];
   q(add(c,add(mul(t,-.28),[0,0,.55])),add(c,add(mul(t,.28),[0,0,.55])),add(c,add(mul(t,.28),[0,0,-.55])),add(c,add(mul(t,-.28),[0,0,-.55])),[.08,.10,.12],7)}
  // the gallery on its corbels, its railing; the watch room; the lantern of glass with the lens alight; the dome and its ball
  for(let i=0;i<20;i++){const a=i/20*TAU;post(at3(2.0,a,17.2),at3(2.75,a,18.25),.07,W2,4,.05,5)}
  post(add(b,[0,0,18.2]),add(b,[0,0,18.45]),2.95,[.20,.21,.22],20,2.95,16);
  for(let i=0;i<24;i++){const a=i/24*TAU;post(at3(2.85,a,18.45),at3(2.85,a,19.45),.022,BLK,4)}
  for(const z of [19.0,19.45])for(let i=0;i<24;i++){const a=i/24*TAU,a2=(i+1)/24*TAU;post(at3(2.85,a,z),at3(2.85,a2,z),.02,BLK,4)}
  post(add(b,[0,0,18.45]),add(b,[0,0,19.6]),1.85,BLK,16,1.85,16);
  post(add(b,[0,0,19.6]),add(b,[0,0,21.5]),1.62,[.30,.36,.38],12,1.62,7);for(let i=0;i<12;i++){const a=(i+.5)/12*TAU;post(at3(1.64,a,19.6),at3(1.64,a,21.5),.035,BLK,4)}
  post(at3(0,0,19.5),at3(0,0,19.62),1.66,BLK,12,1.66,16);post(at3(0,0,20.5),at3(0,0,20.56),1.66,BLK,12,1.66,16);
  post(add(b,[0,0,19.75]),add(b,[0,0,21.2]),.62,[2.0,1.85,1.45],12,.5,19);
  post(add(b,[0,0,21.5]),add(b,[0,0,22.7]),1.9,BLK,16,.22,16);post(add(b,[0,0,22.7]),add(b,[0,0,23.05]),.24,BLK,8,.05,16);post(add(b,[0,0,23.05]),add(b,[0,0,24.1]),.025,BLK,4);
  // the horn, on the gallery to the sea
  post(at3(2.4,heading(A.j)-1.2,18.8),at3(3.4,heading(A.j)-1.2,19.0),.12,BLK,8,.42,16);
  // the keeper's house: two floors, white, a red roof, a porch; the fog signal building by the water; the oil house; a washing line
  const Hf=K.frameAt(add(b,[-13,9,0]),heading(A.j)+2.6);const GR=[.10,.22,.17];house(Hf,9,7.5,{floors:2,porch:1,col:W2,roof:[.80,.26,.22],frame:[.95,.94,.90],shut:GR,trim:[.92,.91,.88],door:GR});
  {const c=Hf(3.2,3.5,0),Fc=K.frameAt(c,heading(A.j)+2.6);box(Fc,-.4,-.4,6,.4,.4,9.2,[.50,.36,.30],20,1);box(Fc,-.48,-.48,9.2,.48,.48,9.35,[.40,.40,.40],8,1)}
  // a picket fence and a gate in front of the keeper's porch, a bench, a rain barrel
  {const pf=(u,v,z=0)=>Hf(u,v,z);for(let u=-4.8;u<=4.8;u+=.16){if(abs(u)<.6)continue;q(pf(u-.04,-3.2,.85),pf(u+.04,-3.2,.85),pf(u+.04,-3.2,-.3),pf(u-.04,-3.2,-.3),W2,5)}
   for(const z of [.3,.65])q(pf(-4.8,-3.17,z+.06),pf(4.8,-3.17,z+.06),pf(4.8,-3.17,z),pf(-4.8,-3.17,z),W2,5);
   box(Hf,2.2,-1.6,.45,3.6,-1.2,.9,[.55,.45,.36],11,1);post(Hf(4.9,.3,-.2),Hf(4.9,.3,.75),.3,[.36,.27,.20],10,.3,11)}
  const Fs=K.frameAt(add(b,[12,-12,0]),heading(A.j)+.9);house(Fs,10,5.5,{col:W2,roof:[.80,.26,.22],rise:1.6,frame:[.95,.94,.90],shut:[.10,.22,.17],trim:[.92,.91,.88],door:[.10,.22,.17]});
  {const z=.45+3.25+1.6;post(Fs(0,2.75,z-.1),Fs(0,2.75,z+.9),.32,[.80,.26,.22],8,.28,16);post(Fs(0,2.75,z+.9),Fs(0,2.75,z+1.25),.45,[.80,.26,.22],8,.05,16)}
  for(const u of [-2.4,2.4]){const o=Fs(u,-.2,2.2);post(o,Fs(u,-1.6,2.2),.12,BLK,10,.5,16)}
  const Fo=K.frameAt(add(b,[-8,-13,ground(b[0]-8,b[1]-13)-b[2]]),heading(A.j)+1.4);box(Fo,-1.6,-1.6,-.3,1.6,1.6,2.6,[.98,.96,.90],20,1);gable(Fo,-1.6,-1.6,1.6,1.6,2.6,1.0,.2,[.80,.26,.22],12,[.98,.96,.90],20,'u');
  q(Fo(-.5,-1.63,2.1),Fo(.5,-1.63,2.1),Fo(.5,-1.63,-.05),Fo(-.5,-1.63,-.05),[.12,.13,.14],16);box(Fo,-.62,-1.7,2.1,.62,-1.6,2.2,[.98,.96,.90],8,1);
  {const p0=add(b,[-20,3,0]),p1=add(b,[-20,11,0]);for(const p of [p0,p1]){p[2]=ground(p[0],p[1]);post(p,add(p,[0,0,2.1]),.05,[.6,.55,.5],6)}
   for(let i=0;i<5;i++){const t=.12+i*.18,p=add(lerp(p0,p1,t),[0,0,2.05]);const C=[[1.1,1.1,1.08],[.35,.5,.85],[1.1,1.1,1.08],[.95,.45,.25],[1.05,1.0,.85]][i];q(add(p,[0,-.35,0]),add(p,[0,.35,0]),add(p,[.02,.35,-.75]),add(p,[.02,-.35,-.75]),C,23)}}
  // gravel from the door out to the gate in the fence (the fence edges the road round the loop: pointFence()), and a flagpole
  // continuity (24 Dec): the straight line from the door to the gate ran under the keeper's house (in at its back wall, out by the end of its fence); the
  // path now bends round the house's west end, 1.4 m clear of the wall and the fence, and is straight again from 24 m out to the gate. Same door, same gate
  {const a0=heading(A.j)+PI*.5+1.4,ra=r=>at3(r,a0,0);let P=[ra(4),Hf(-3,10.2,0),Hf(-6.1,8.6,0),Hf(-6.6,5,0),Hf(-6.6,-1,0),Hf(-6.8,-4.4,0),ra(24),ra(28),ra(32),ra(36),ra(40),ra(GATE.r)].map(p=>p.slice(0,2));
   for(let k=0;k<3;k++){const o=[P[0]];for(let i=0;i<P.length-1;i++){const A_=P[i],B_=P[i+1];o.push([A_[0]*.75+B_[0]*.25,A_[1]*.75+B_[1]*.25],[A_[0]*.25+B_[0]*.75,A_[1]*.25+B_[1]*.75])}o.push(P[P.length-1]);P=o}   // corners rounded (Chaikin)
   const tg=i=>{const A_=P[max(0,i-1)],B_=P[min(P.length-1,i+1)],l=hypot(B_[0]-A_[0],B_[1]-A_[1]);return [(B_[0]-A_[0])/l,(B_[1]-A_[1])/l]},Z=p=>[p[0],p[1],ground(p[0],p[1])+.03];
   const side=P.map((p,i)=>{const d=tg(i);return [-d[1]*.8,d[0]*.8,0]});let dist=4;
   for(let i=0;i<P.length-1;i++){const p=Z(P[i]),p2=Z(P[i+1]),L=hypot(p2[0]-p[0],p2[1]-p[1]);if(L<1e-3)continue;q(add(p,side[i]),add(p2,side[i+1]),sub(p2,side[i+1]),sub(p,side[i]),[.78,.74,.66],21,[0,dist,1.6,dist+L],[0,0,1]);dist+=L}}
  const fp=add(b,[7,-6,0]);post(fp,add(fp,[0,0,11]),.07,W2,6,.04);post(add(fp,[0,0,8.5]),add(fp,[1.8,0,8.5]),.03,W2,4);
  q(add(fp,[0,0,10.9]),add(fp,[1.9,.4,10.8]),add(fp,[1.9,.4,9.8]),add(fp,[0,0,9.9]),[.25,.32,.75],23);
  board(A.j-120,8.6,2)})}
// ----- round the point: what tells a driver at speed where the loop goes -----
// The lawn of the light station is the island the road goes round, clockwise: in on the left, the light on the right, out on the other arm.
// Its picket fence follows the inside edge of the road PF m from the middle (it used to be a circle round the light, which crossed the road
// four times and stood across the way in like the end of the road). The way in (A.j + t) and the way out (A.k - t) mirror each other;
// they part where the fence's two ends meet, on the nose between them: NOSE metres into the loop
const PF=7.6,KB=5.65,meet=x=>{let b=0,m=1e9;for(let t=5;t<70;t+=.05){const p=at(A.j+t,x),q=at(A.k-t,x),d=hypot(p[0]-q[0],p[1]-q[1]);if(d<m){m=d;b=t}}return b},NOSE=meet(PF),KNOSE=meet(KB);
// the gravel path from the light's door meets the fence here (r from the light; s on the road beside it): a gate
const GATE=(()=>{const a=heading(A.j)+PI*.5+1.4,dr=r=>{const x=LIGHT[0]+cos(a)*r,y=LIGHT[1]+sin(a)*r;let m=1e9,ms=A.j;for(let s=A.j;s<=A.k;s+=.5){const p=at(s),d=hypot(x-p[0],y-p[1]);if(d<m){m=d;ms=s}}return [m,ms]};
 let r=4;while(r<60&&dr(r)[0]>PF+.5)r+=.25;return {r,s:dr(r+.5)[1]}})();
function pointFence(){const {q,post,tri}=K,W2=[1.10,1.09,1.05];
 K.group({far:900},()=>{const P=(s,z=0)=>{const p=at(s,PF);p[2]=ground(p[0],p[1])-.05+z;return p},s0=A.j+NOSE,s1=A.k-NOSE;let n=0;
  // pickets with pointed tops, a gap for the gate
  for(let s=s0+.15;s<s1;s+=.3){if(abs(s-GATE.s)<.8)continue;const p=P(s),h=heading(s),t=[sin(h)*.045,cos(h)*.045,0];
   q(add(p,add(t,[0,0,.98])),add(p,sub([0,0,.98],t)),sub(p,t),add(p,t),W2,5);tri(add(p,add(t,[0,0,.98])),add(p,[0,0,1.08]),add(p,sub([0,0,.98],t)),[0,0],[.5,1],[1,0],W2,5);
   if(++n%160===0)K.put()}
  // two rails behind them, posts every 2.4 m, a stout post at the nose and the gate
  for(let s=s0;s<s1;s+=2.4){const s2=min(s+2.4,s1);for(const z of [.35,.75])if(!(s<GATE.s+.8&&s2>GATE.s-.8))q(P(s,z+.06),P(s2,z+.06),P(s2,z),P(s,z),W2,5);post(P(s,-.2),P(s,1.0),.05,W2,4)}
  for(const s of [s0,s1])post(P(s,-.2),P(s,1.18),.09,W2,4,.07);
  for(const s of [GATE.s-.8,GATE.s+.8])post(P(s,-.2),P(s,1.25),.07,W2,4,.05)});
}
// the kerb round the inside edge, from the nose; the board on the nose (three chevrons, ONE WAY: keep left); big chevrons round the outside; a diamond before it all
function pointSigns(){const {q,post}=K,KC=[.92,.92,.88],BACK=[.55,.56,.57];
 K.group({far:700},()=>{
  // kerb: 14 cm up, 22 cm wide, light concrete, along the inside edge from where the two arms part
  for(let s=A.j+KNOSE;s<A.k-KNOSE;s+=2){const b=min(s+2,A.k-KNOSE),i0=at(s,KB),i1=at(b,KB),o0=at(s,KB+.22),o1=at(b,KB+.22),u=[0,0,.14],d=[0,0,-.06];
   q(add(i0,u),add(i1,u),add(o1,u),add(o0,u),KC,5,[0,0,1,1],[0,0,1]);q(add(i0,d),add(i1,d),add(i1,u),add(i0,u),mul(KC,.92),5)}
  K.put();
  // facing a driver at `from`: a frame at o whose v points from the driver to the board (the face is drawn at v = -0.04, looking back at him)
  const facing=(o,from)=>K.frameAt(o,atan2(o[0]-from[0],o[1]-from[1]));
  // the nose: a board 3.2 by 0.8 of three black chevrons on yellow pointing left, and ONE WAY over it, on two posts, standing where the arms are far enough apart
  {const t=NOSE+3.2,a=at(A.j+t),c=at(A.k-t),o=mul(add(a,c),.5);o[2]=ground(o[0],o[1]);const F=facing(o,at(A.j-60)),zb=1.25,zt=zb+.8,y=8*.0625;
   for(const u of [-1.15,1.15])post(F(u,.06,-.3),F(u,.06,zt+.7),.07,BACK,6);
   q(F(-1.6,-.04,zt),F(1.6,-.04,zt),F(1.6,-.04,zb),F(-1.6,-.04,zb),[1,1,1],6,[.004,y+.002,.496,y+.0605]);q(F(1.6,.08,zt),F(-1.6,.08,zt),F(-1.6,.08,zb),F(1.6,.08,zb),BACK,16);
   q(F(-1.1,-.04,zt+.66),F(1.1,-.04,zt+.66),F(1.1,-.04,zt+.1),F(-1.1,-.04,zt+.1),[1,1,1],6,[.504,y+.002,.996,y+.0605]);q(F(1.1,.08,zt+.66),F(-1.1,.08,zt+.66),F(-1.1,.08,zt+.1),F(1.1,.08,zt+.1),BACK,16)}
  // round the outside of the loop: chevrons 1.2 m square on posts behind the rail, every 16 m, each turned to the driver coming up to it
  for(let s=A.j+34;s<A.k-30;s+=16){const o=at(s,-7.2),F=facing(o,at(s-26,0)),z0=.9,z1=2.1;
   post(F(0,.07,-1.2),F(0,.07,z1-.05),.05,BACK,5);q(F(-.6,-.04,z1),F(.6,-.04,z1),F(.6,-.04,z0),F(-.6,-.04,z0),[1,1,1],6,tileUV(6,1));q(F(.6,.03,z1),F(-.6,.03,z1),F(-.6,.03,z0),F(.6,.03,z0),BACK,16)}
  // before the point, on the right going out: a yellow diamond, the road going once round to the right and back
  {const F=K.frame(A.j-170,6.9),zc=1.9,r=.78;post(F(0,.07,-1.2),F(0,.07,zc+r-.1),.05,BACK,5);
   q(F(0,-.04,zc+r),F(r,-.04,zc),F(0,-.04,zc-r),F(-r,-.04,zc),[1,1,1],6,tileUV(6,2));q(F(r,.03,zc),F(0,.03,zc+r),F(-r,.03,zc),F(0,.03,zc-r),BACK,16)}
 })}
// one wooden house, the others' kind: a frame at the road's side with v pointing away from it
const HOUSECOL=[[.98,.965,.92],[.80,.89,.95],[.97,.86,.62],[.62,.78,.80],[.95,.70,.62],[.78,.85,.70]];
function gable(F,u0,v0,u1,v1,z,rise,over,c,k=12,wall=null,wk=13,along='u'){
 const G=along==='u'?(a,b,h)=>F(a,b,h):(a,b,h)=>F(b,a,h),[a0,b0,a1,b1]=along==='u'?[u0,v0,u1,v1]:[v0,u0,v1,u1],m=(b0+b1)/2,L=a1-a0+2*over,S=hypot(m-b0+over,rise),zo=z-over*rise/(m-b0);
 for(const e of [b0-over,b1+over]){K.q(G(a0-over,m,z+rise),G(a1+over,m,z+rise),G(a1+over,e,zo),G(a0-over,e,zo),c,k,[0,0,L/3,S/3]);K.q(G(a0-over,m,z+rise-.14),G(a1+over,m,z+rise-.14),G(a1+over,e,zo-.14),G(a0-over,e,zo-.14),[.5,.47,.42],5);
  K.q(G(a0-over,e,zo),G(a1+over,e,zo),G(a1+over,e,zo-.18),G(a0-over,e,zo-.18),WHITE,5)}
 if(wall)for(const a of [a0,a1])K.tri(G(a,b0,z),G(a,b1,z),G(a,m,z+rise),[0,z],[b1-b0,z],[(b1-b0)/2,z+rise],wall,wk)}
function sash(P,x,z,w,h,frame=WHITE,shut=null){const {q}=K,f=.11;
 q(P(x-w/2-f-.06,z-f,.16),P(x+w/2+f+.06,z-f,.16),P(x+w/2+f+.06,z-f-.07,.16),P(x-w/2-f-.06,z-f-.07,.16),frame,5);q(P(x-w/2-f-.06,z-f,.02),P(x+w/2+f+.06,z-f,.02),P(x+w/2+f+.06,z-f,.16),P(x-w/2-f-.06,z-f,.16),mulc(frame,1.05),5);
 if(shut)for(const e of [-1,1]){const a=x+e*(w/2+f+.02),b=a+e*w*.5;q(P(min(a,b),z+h+f,.06),P(max(a,b),z+h+f,.06),P(max(a,b),z-f,.06),P(min(a,b),z-f,.06),shut,13,[0,z+h,1,z]);for(let i=1;i<7;i++){const zz=z-f+(h+2*f)*i/7;q(P(min(a,b)+.04,zz+.02,.075),P(max(a,b)-.04,zz+.02,.075),P(max(a,b)-.04,zz-.03,.06),P(min(a,b)+.04,zz-.03,.06),mulc(shut,.7),13,[0,zz,1,zz])}}q(P(x-w/2-f,z+h+f,.05),P(x+w/2+f,z+h+f,.05),P(x+w/2+f,z-f,.05),P(x-w/2-f,z-f,.05),frame,5);q(P(x-w/2,z+h,.07),P(x+w/2,z+h,.07),P(x+w/2,z,.07),P(x-w/2,z,.07),[.2,.23,.27],7);
 q(P(x-w/2,z+h*.5+.03,.09),P(x+w/2,z+h*.5+.03,.09),P(x+w/2,z+h*.5-.03,.09),P(x-w/2,z+h*.5-.03,.09),frame,5)}
function house(F,w,d,o={}){
 const {q,box}=K,fl=o.floors??1,H=3.0*fl+.25,c=o.col||WHITE,base=.45,k=o.k??13;
 box(F,-w/2-.08,-.08,-3,w/2+.08,d+.08,base,STONE,8,1.5);
 const walls=[[(x,z,n=0)=>F(x,-n,z),w],[(x,z,n=0)=>F(-x,d+n,z),w],[(x,z,n=0)=>F(-w/2-n,-x+d/2,z),d],[(x,z,n=0)=>F(w/2+n,x+d/2,z),d]];
 walls.forEach(([P,L],i)=>{q(P(-L/2,base+H),P(L/2,base+H),P(L/2,base),P(-L/2,base),c,k,[0,base+H,L,base]);for(let f=0;f<fl;f++){const n=max(1,round(L/2.7));for(let j=0;j<n;j++){const x=(j+.5-n/2)*L/n;if(i===0&&f===0&&abs(x)<.8)continue;sash(P,x,base+.85+f*3.0,.95,1.55,o.frame||WHITE,o.shut)}}});
 if(o.trim){const T=o.trim;for(const [P,L] of walls){for(const e of [-1,1])q(P(e*L/2-.09*e,base+H,.03),P(e*L/2+.03*e,base+H,.03),P(e*L/2+.03*e,base,.03),P(e*L/2-.09*e,base,.03),T,5);
   q(P(-L/2,base+H,.04),P(L/2,base+H,.04),P(L/2,base+H-.22,.04),P(-L/2,base+H-.22,.04),T,5);if(fl>1)q(P(-L/2,base+3.05,.04),P(L/2,base+3.05,.04),P(L/2,base+2.92,.04),P(-L/2,base+2.92,.04),T,5)}}
 const P=walls[0][0];q(P(-.62,base+2.35,.05),P(.62,base+2.35,.05),P(.62,base,.05),P(-.62,base,.05),WHITE,5);q(P(-.48,base+2.2,.08),P(.48,base+2.2,.08),P(.48,base,.08),P(-.48,base,.08),o.door||[.36,.2,.18],5);
 if(o.porch){const pv=-2.0;box(F,-w/2,pv,-.4,w/2,0,base,[.85,.8,.74],11,1);for(let i=0;i<=4;i++){const u=-w/2+.15+(w-.3)*i/4;K.post(F(u,pv+.12,base),F(u,pv+.12,base+2.5),.07,WHITE,6)}q(F(-w/2-.25,0,base+3.0),F(w/2+.25,0,base+3.0),F(w/2+.25,pv-.3,base+2.5),F(-w/2-.25,pv-.3,base+2.5),o.roof||[.95,.92,.9],12,[0,0,w/3,.8])}
 gable(F,-w/2,0,w/2,d,base+H,o.rise??d*.36,.38,o.roof||[.95,.92,.9],12,c,k,o.along||'u')}
// houses by the road: the last ones of Ellery Cove where the drive begins, a few along the coast, the dentist's on the headland
function houses(){
 const on=(s,x,e,w,d,o)=>{const p=at(s,x);p[2]=max(ground(p[0],p[1]),height(s)-.4);CLEAR.push([p[0],p[1],max(w,d)]);house(K.frameAt(p,heading(s)+(e>0?PI/2:-PI/2)),w,d,o)};
 K.group({far:1600},()=>{
  [[-3370,16,1,8,8,{porch:1,col:HOUSECOL[1]}],[-3352,17,1,9,8,{col:HOUSECOL[4],along:'v',rise:3.2}],[-3333,15,1,8,8,{porch:1,col:HOUSECOL[0]}],[-3360,-15,-1,8,7,{col:HOUSECOL[3]}],[-3340,-16,-1,9,8,{porch:1,col:HOUSECOL[2]}],[-3312,18,1,8,8,{col:HOUSECOL[5],along:'v',rise:3.3}]].forEach(a=>on(...a));   // (polish v2: Ellery Cove moved back with A.eco, -2300 m);K.put();
  on(-560,26,1,10,8,{porch:1,col:HOUSECOL[0]});on(-300,34,1,9,8,{col:HOUSECOL[3],along:'v',rise:3.2});on(330,40,1,10,9,{porch:1,col:HOUSECOL[2]});K.put();
  // the dentist's: big, white, a porch all the way along, a flag
  on(A.dent,22,1,15,10,{floors:2,porch:1,col:WHITE,roof:[.62,.66,.74]});const f=at(A.dent-9,13);f[2]=ground(f[0],f[1]);K.post(f,add(f,[0,0,8]),.05,WHITE,6);K.q(add(f,[0,0,7.9]),add(f,[0,1.5,7.9]),add(f,[0,1.5,7.1]),add(f,[0,0,7.1]),[.3,.4,.85],5);
  board(A.dent-30,8.6,1);K.put();
  board(-3230,8.6,3);board(-140,8.6,0);K.put()})}
// a painted board on two posts at the road's side
const board=(s,x,row,w=2,h=.9,z=1.75)=>{const F=K.frame(s,x);for(const u of [-w*.75,w*.75])K.post(F(u,.06,-1.4),F(u,.06,z+h+.05),.07,DARKWOOD,6);K.q(F(-w,-.04,z+h),F(w,-.04,z+h),F(w,-.04,z),F(-w,-.04,z),[1,1,1],6,rowUV(row));K.q(F(w,.1,z+h),F(-w,.1,z+h),F(-w,.1,z),F(w,.1,z),[.5,.42,.34],5)};
// the beach under the deck and the line of the sea's edge along it; boats far out
function beach(){
 K.group({far:3000,flat:1},()=>{for(const [x,y,s,c] of [[-420,560,1,[1.2,1.18,1.14]],[-760,1300,1.3,[1.15,1.1,1.0]],[-300,-420,.8,[1.2,1.18,1.14]],[-1300,820,2,[1.2,1.18,1.14]]]){const B=K.frameAt([x,y,0],.6+x*.001);
   for(let j=0;j<8;j++)for(const e of [-1,1]){const w=v=>(1.3*sin(min(1,(v/8)*1.25+.14)*PI*.5)*(v>5?(8-v)/3*.9+.1:1))*s;K.q(B(e*w(j),(-3.4+6.8*j/8)*s,1.1*s),B(e*w(j+1),(-3.4+6.8*(j+1)/8)*s,1.1*s),B(e*w(j+1)*.55,(-3.4+6.8*(j+1)/8)*s,-.2),B(e*w(j)*.55,(-3.4+6.8*j/8)*s,-.2),c,5)}
   K.post(B(0,-.4*s,1),B(0,-.4*s,9*s),.06*s,WHITE,5);K.tri(B(0,-.2*s,8.6*s),B(0,-.2*s,1.8*s),B(0,2.8*s,1.8*s),[0,0],[1,0],[0,1],[1.2,1.18,1.12],23)}});
}
// ----- the dust sheet over the cream car (SHEET above) -----
// Stage 0 is the sheet as it lies. On the cue Coralie, behind the car, takes its back edge and pulls it towards herself over the boot: it slides
// along the car (stages 1 to 14), the part past the back edge hanging from the car to her hands, gathering in folds; then it is all in her
// arms (15 to 17); she drops it in a heap at her feet (18). Her hands follow the stage: she stands at SHEET.x0 and steps back by SHEET.back.
// The sheet in its own metres: u across the car (+u the road's +s), rho along it towards the boot (the road's +x), z up from the parking.
function dustSheet(){const [s,x]=SOL.bay.cream,F=G(s,x,0,-PI/2),q=K.q,W=1.02,Lh=2.3,lf=.38,lr=.38,N=SHEET.N;
 const R=(v,u)=>{const t=abs(u)/W,f=abs(v)/Lh;return .32+.86*(1-t*t)**.5*(1-.55*f**3)+(v<-.3&&v>-1.6?.35*sm(-1.6,-.9,v)*(1-sm(-.6,-.3,v))*(1-t*t)**.5:0)+.04*sin(u*9+v*5)};
 const top=(rho,u)=>abs(u)>W+.01?.04:R(-rho,u);                                    // v (the car's ahead) is -rho
 // stage 0: as it lies
 K.group({far:300,hide:()=>SHEET.off||SHEET.k!==0},()=>{
  for(let i=0;i<10;i++)for(let j=0;j<16;j++){const u0=-W+2*W*i/10,u1=u0+2*W/10,v0=-Lh+2*Lh*j/16,v1=v0+2*Lh/16,c=mulc(LINEN,.92+.06*hsh(i,j));q(F(u0,v0,R(v0,u0)),F(u1,v0,R(v0,u1)),F(u1,v1,R(v1,u1)),F(u0,v1,R(v1,u0)),c,23)}
  for(const e of [-1,1])for(let j=0;j<16;j++){const v0=-Lh+2*Lh*j/16,v1=v0+2*Lh/16;q(F(e*W,v0,R(v0,e*W)),F(e*W,v1,R(v1,e*W)),F(e*(W+.08),v1,.04),F(e*(W+.08),v0,.04),LINEN,23)}
  for(const e of [-1,1])for(let i=0;i<10;i++){const u0=-W+2*W*i/10,u1=u0+2*W/10;q(F(u0,e*Lh,R(e*Lh,u0)),F(u1,e*Lh,R(e*Lh,u1)),F(u1,e*(Lh+.1),.04),F(u0,e*(Lh+.1),.04),LINEN,23)}});
 // the cloth as a grid: columns across (the side hems, then the top), rows along it from the front hem (m: how far along the cloth)
 const U=[-W-.08];for(let i=0;i<=10;i++)U.push(-W+2*W*i/10);U.push(W+.08);
 const M=[0];for(let j=0;j<=24;j++)M.push(lf+2*Lh*j/24);M.push(lf+2*Lh+lr);
 const mTop=lf+2*Lh,hands=k=>[(x0=>x0-x)(SHEET.x0)+SHEET.back*sm(0,1,k/14)-.4,1.18];   // her hands: rho and height, at a stage of the pull
 // where a point of the cloth is at a stage of the pull (1..14)
 const pulled=(k,u,m)=>{const d=k/14*mTop,p=m+d,[hr,hz]=hands(k);
  if(p<lf){const f=p/lf;return [u,-(Lh+.1)+.1*f,mix(.04,top(-Lh,u),f)]}
  if(p<=mTop)return [u,-Lh+(p-lf),top(-Lh+(p-lf),u)+.012];
  // past the boot: spread evenly from the back edge to her hands; more cloth than room bunches into folds, and it sags between
  const Lm=lr+d,f=(p-mTop)/Lm,E=[u,Lh,top(Lh,u)],H=[u*.16,hr,hz],ch=hypot(H[1]-E[1],H[2]-E[2],H[0]-E[0]),slack=clamp(1-ch/Lm,0,1),P=lerp(E,H,f);
  P[2]-=sin(PI*f)*(.08+.22*slack)-.07*slack*sin(f*Lm*13+u*2.2)*sin(PI*f);P[1]+=.05*slack*sin(f*Lm*9+u*3.1);P[0]*=1-.12*slack*sin(PI*f);P[2]=max(P[2],.03);return P};
 const at14=(u,m)=>pulled(14,u,m),[hr,hz]=hands(14);
 const crumple=(i,j)=>[(hsh(i,j)-.5)*.34,(hsh(j+7,i)-.5)*.26,(hsh(i+3,j+5)-.5)*.22-.04];
 const where=(k,i,j)=>{const u=U[i],m=M[j];
  if(k<=14)return pulled(k,u,m);
  if(k<N){const g=sm(0,1,(k-14)/3),A=at14(u,m),c=crumple(i,j);return lerp(A,[c[0]*.7,hr+c[1],hz-.05+c[2]],g)}
  // the heap: the cloth wound round on itself, high in the middle
  const a=i/(U.length-1)*TAU*1.6+j*.33,rr=.08+.46*sqrt(j/(M.length-1)),hz2=.04+.3*(1-rr/.56)**1.4+.05*sin(a*3+j);return [cos(a)*rr*.9,hr-.15+sin(a)*rr*.7,hz2]};
 for(let k=1;k<=N;k++)K.group({far:300,hide:()=>SHEET.off||SHEET.k!==k},()=>{
  const P=U.map((u,i)=>M.map((m,j)=>{const p=where(k,i,j);return F(p[0],-p[1],p[2])}));
  for(let i=0;i<U.length-1;i++)for(let j=0;j<M.length-1;j++)q(P[i][j],P[i+1][j],P[i+1][j+1],P[i][j+1],mulc(LINEN,.9+.08*hsh(i,j)),23)})}
// ----- polish round (23 Dec 2026): the deck was a wide empty plane. The solarium itself (a glass sunroom off the clubhouse's sea end, which the
// place is named for), strings of lights over the deck, olive trees in pots, side tables and towels by the loungers, ribs under the umbrellas,
// timber wheel stops in the bays. Everything solid is in SOLDRESS, which people.js blocks() keeps people out of
const SOLDRESS={glass:{s:[-40,-34.8],x:[-51,-58.2]},olives:[[-36.8,-28.8],[-9.6,-58.2],[8.2,-58.2],[17.4,-28.8],[-24.2,-58.2]],sides:[[-29,-52.6],[-18.2,-52.6],[-29,-37.2],[-18.5,-37.2]]};
function olive(p,h=2.6){const B=[.42,.38,.32],C=[.56,.64,.50];let q0=p;
 for(let i=0;i<3;i++){const q1=add(q0,[(hsh(p[0],i)-.5)*.35,(hsh(i,p[1])-.5)*.35,h*.22]);K.post(q0,q1,.07-.012*i,B,6,.06-.012*i,3);q0=q1}
 for(let j=0;j<5;j++){const a=j*1.26+hsh(p[0],j),o=add(q0,[cos(a)*.35,sin(a)*.35,.25+.3*hsh(j,p[1])]);K.post(q0,o,.04,B,5,.025,3);
  for(let i=0;i<9;i++){const b=i*.7+a;bough(add(o,[0,0,.1]),b,.55+.3*hsh(i,j),.25+.4*hsh(j,i),(hsh(i+j,3)-.5)*2,FL(2,1),mul(C,.75+.4*hsh(i,j+p[0])))}}}
function solDress(){
 const {q,post,box,tri}=K,D=SOL.z,L=SOL.deck,TR=[1.06,1.05,1.01],GL=[.34,.42,.44];
 K.group({far:700},()=>{
  // the sunroom: a white timber frame on a panelled knee wall, tall panes, a hipped roof of glass, a cresting along the ridge; ferns and palms inside
  {const [s0,s1]=SOLDRESS.glass.s,[x0,x1]=SOLDRESS.glass.x,F=G(s0,0,D),V=s1-s0,H=3.3,R=5.1,mx=(x0+x1)/2;
   box(F,x1,.05,0,x0,V,.62,TR,13,1);box(F,x1-.05,0,.62,x0+.05,V+.05,.7,TR,5);
   const pane=(A,B,C,Dd)=>{q(A,B,C,Dd,GL,7);q(Dd,C,B,A,GL,7)};
   // the long side to the deck (v = V) and the end to the sea (u = x1); the side to the parking end (u = x0) half wall
   for(let x=x0;x>x1+.01;x-=1.2){const y=max(x-1.2,x1);pane(F(x,V,.7),F(y,V,.7),F(y,V,H),F(x,V,H));box(F,x-.06,V-.06,.62,x+.06,V+.06,H,TR,5)}
   for(const u of [x0,x1])for(let v=0;v<V-.01;v+=1.3){const w=min(v+1.3,V);pane(F(u,v,.7),F(u,w,.7),F(u,w,H),F(u,v,H));box(F,u-.06,v-.06,.62,u+.06,v+.06,H,TR,5)}
   box(F,x1-.08,V-.08,H-.1,x0+.08,V+.08,H+.12,TR,5);for(const u of [x0,x1])box(F,u-.08,-.08,H-.1,u+.08,V+.08,H+.12,TR,5);
   for(const z of [1.9])box(F,x1-.04,V-.04,z-.04,x0+.04,V+.04,z+.04,TR,5);
   // the roof: from the eaves to a ridge along u at mid depth; glazing bars down it
   const rz=H+(R-H),vm=V*.45;pane(F(x0,V,H+.12),F(x1,V,H+.12),F(x1+1.2,vm,rz),F(x0-1.2,vm,rz));
   pane(F(x1,V,H+.12),F(x1,0,H+.12),F(x1+1.2,vm,rz),F(x1+1.2,vm,rz));tri(F(x1,V,H+.12),F(x1,0,H+.12),F(x1+1.2,vm,rz),[0,0],[1,0],[.5,1],GL,7);tri(F(x1+1.2,vm,rz),F(x1,0,H+.12),F(x1,V,H+.12),[0,0],[1,0],[.5,1],GL,7);
   tri(F(x0,0,H+.12),F(x0,V,H+.12),F(x0-1.2,vm,rz),[0,0],[1,0],[.5,1],GL,7);tri(F(x0-1.2,vm,rz),F(x0,V,H+.12),F(x0,0,H+.12),[0,0],[1,0],[.5,1],GL,7);
   for(let x=x0;x>x1-.01;x-=1.2){const t=(x0-x)/(x0-x1),xr=mix(x0-1.2,x1+1.2,t);post(F(x,V,H+.12),F(xr,vm,rz),.05,TR,4)}
   post(F(x0-1.2,vm,rz),F(x1+1.2,vm,rz),.09,TR,4);for(let x=x0-1.6;x>x1+1.4;x-=.9)post(F(x,vm,rz),F(x,vm,rz+.35),.025,[.30,.32,.30],4);
   // inside: two palms in pots, wicker chairs, a table, a rug
   for(const [u,v] of [[x0-1.1,1.2],[x1+1.1,1.0]]){const p=F(u,v,0);post(p,add(p,[0,0,.6]),.32,[.82,.48,.34],8,.38,5);for(let i=0;i<12;i++){const a=i*.52;bough(add(p,[0,0,1.3+.4*hsh(i,u)]),a,1.0+.3*hsh(u,i),-.35+.5*hsh(i,v),(hsh(i,2)-.5)*1.5,FL(1,1),[.42,.58,.34])}post(add(p,[0,0,.6]),add(p,[0,0,1.5]),.06,[.45,.38,.28],5)}
   box(F,mx-1.6,1.6,.02,mx+1.6,4.0,.04,[.62,.22,.18],23);box(F,mx-.5,2.4,0,mx+.5,3.2,.72,[.88,.80,.66],11,.5);
   for(const [du,dv] of [[-1.2,2.8],[1.2,2.8]])box(F,mx+du-.35,dv-.35,0,mx+du+.35,dv+.35,.48,[.86,.74,.52],23)}
  K.put();
  // strings of lights: poles along the sea rail and the wall to the parking, the strings zig-zag across the deck between them
  {const rail=[],wall=[];for(const s of [-30,-17,-4,9,19]){rail.push(P(s,L[1]+.45,D));wall.push(P(min(SOL.s1-1.2,s+6.5>SOL.steps[0]-.6&&s+6.5<SOL.steps[1]+.6?s+8:s+6.5),L[0]-.4,D))}
   for(const p of rail.concat(wall)){post(p,add(p,[0,0,3.6]),.05,TR,6,.04);post(add(p,[0,0,3.5]),add(p,[0,0,3.62]),.07,TR,6,.05)}
   const str=(a,b)=>{const A=add(a,[0,0,3.55]),B=add(b,[0,0,3.55]),n=24,pt=t=>add(lerp(A,B,t),[0,0,-1.1*4*t*(1-t)]);for(let i=0;i<n;i++){const p0=pt(i/n),p1=pt((i+1)/n);post(p0,p1,.008,[.12,.12,.12],3);
     const b=add(p0,[0,0,-.12]);post(add(b,[0,0,.1]),b,.045,[1.6,1.4,1.0],5,.03,7)}};
   for(let i=0;i<rail.length;i++){str(rail[i],wall[i]);if(i+1<rail.length)str(wall[i],rail[i+1])}}
  // olive trees in big terracotta pots
  for(const [s,x] of SOLDRESS.olives){const p=P(s,x,D);post(p,add(p,[0,0,.75]),.5,[.82,.48,.34],10,.6,5);post(add(p,[0,0,.68]),add(p,[0,0,.74]),.55,[.22,.17,.12],10,.55,5);olive(add(p,[0,0,.7]),2.4+.5*hsh(s,x))}
  // side tables between the loungers, a folded towel and a glass on each
  for(const [s,x] of SOLDRESS.sides){const F=G(s,x,D);box(F,-.25,-.25,0,.25,.25,.42,TEAK,11,.5);box(F,-.18,-.15,.42,.12,.15,.5,hsh(s,x)<.5?[.95,.40,.16]:[.18,.27,.48],23);post(F(.16,.1,.42),F(.16,.1,.56),.035,[.6,.75,.8],8,.03,7)}
  // ribs under the umbrellas: they read from below now, and a little valance
  for(const [s,x] of SOL.brellas){const o=P(s,x,D),r=1.45,h=2.35;for(let i=0;i<8;i++){const a=i*PI/4+.2,A=add(o,[cos(a)*r*.98,sin(a)*r*.98,h-.31]);post(add(o,[0,0,h+.18]),A,.012,WHITE,3);post(add(o,[0,0,h-.6]),lerp(add(o,[0,0,h+.18]),A,.55),.01,WHITE,3)}}
  K.put();
  // the parking: timber wheel stops at the head of each bay
  for(const b of [-26.6,-23.4,-20.2,-17.0,-13.8,-11.0,-8.2])box(G(b,-25.2,0,0),-.85,-.12,0,.85,.12,.14,[.62,.50,.38],11,.5);
 })}
