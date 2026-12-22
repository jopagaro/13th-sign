// ---------- CANCER: the places along the way ----------
// The Solarium is one deck by the sea: the parking at the level of the road, steps up, the pool, the grill, loungers, umbrellas, tables in white linen.
// Everything there is laid out in metres along the road (s) and across it (x, the sea on the left), the road being straight from -230 to 170.
const WHITE=[1.0,.985,.94],TIMBER=[.98,.88,.76],DARKWOOD=[.66,.52,.42],IRON=[.24,.25,.26],SLATE=[.62,.66,.74],STONE=[1.02,.95,.83];
const mulc=(c,k)=>c.map(v=>v*k);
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
 if(u>-59.3)h=mix(z-.05,z-3.4,clamp(sm(-58,-76,s)+sm(26,44,s)));   // the deck and the parking stand on level ground; it falls away at either end
 else h=mix(z-3.3,-1.2,sm(-59.3,-104,u));                           // the beach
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
  for(let s=S0;s<S1;s+=3){const t=s+3;if(t<=SOL.steps[0]||s>=SOL.steps[1]){q(P(s,L[0]+.02,D),P(t,L[0]+.02,D),P(t,L[0]+.02,-.1),P(s,L[0]+.02,-.1),STONE,8,[s/1.5,-D/1.5,t/1.5,.07])}
   for(let x=L[0];x>L[1];x-=3){const y=max(x-3,L[1]);const inPool=s>=SOL.pool.s[0]&&t<=SOL.pool.s[1]&&x<=SOL.pool.x[0]&&y>=SOL.pool.x[1];if(inPool)continue;
    q4(P(s,x,D),P(s,y,D),P(t,y,D),P(t,x,D),[x/1.2,s/1.2],[y/1.2,s/1.2],[y/1.2,t/1.2],[x/1.2,t/1.2],TEAK,11,[0,0,1])}}
  // the pool: water, a white stone edge, a ladder
  {const [a,b]=SOL.pool.s,[c,d]=SOL.pool.x;for(let s=a;s<b;s+=3)for(let x=c;x>d;x-=3){const t=min(s+3,b),y=max(x-3,d),dep=(x,s)=>.9+.5*sm(a+4,b-4,s);q4(P(s,x,D-.16),P(s,y,D-.16),P(t,y,D-.16),P(t,x,D-.16),[0,0],[0,0],[0,0],[0,0],[[dep(x,s),1,1,1],[dep(y,s),1,1,1],[dep(y,t),1,1,1],[dep(x,t),1,1,1]],22,[0,0,1])}
   const e=.42;for(const [s0,x0,s1,x1] of [[a-e,c+e,b+e,c],[a-e,d,b+e,d-e],[a-e,c,a,d],[b,c,b+e,d]])q(P(s0,x0,D+.04),P(s1,x0,D+.04),P(s1,x1,D+.04),P(s0,x1,D+.04),[1.05,1.03,.98],8,[s0/1.5,x0/1.5,s1/1.5,x1/1.5],[0,0,1]);
   for(const [s0,x0,s1,x1] of [[a,c,b,c],[a,d,b,d],[a,c,a,d],[b,c,b,d]]){const p=[P(s0,x0,D-.16),P(s1,x1,D-.16),P(s1,x1,D+.04),P(s0,x0,D+.04)];q(p[3],p[2],p[1],p[0],[1.05,1.03,.98],8)}
   for(const u of [-.3,.3]){post(P(b-1.2+u,c-.05,D-.5),P(b-1.2+u,c-.05,D+.9),.025,CHROME,6);post(P(b-1.2+u,c-.05,D+.9),P(b-1.2+u,c+.35,D+.9),.025,CHROME,6);post(P(b-1.2+u,c+.35,D+.9),P(b-1.2+u,c+.35,D+.02),.025,CHROME,6)}}
  // the steps up from the parking, and the planters along the wall
  {const [a,b]=SOL.steps;for(let i=0;i<6;i++){const z=D*(i+1)/6,x0=L[0]+2.1-i*.33,x1=x0-.33;q4(P(a,x0,z),P(a,x1+.0,z),P(b,x1,z),P(b,x0,z),[0,0],[1,0],[1,1],[0,1],STONE,8,[0,0,1]);q(P(a,x0,z),P(b,x0,z),P(b,x0,z-D/6),P(a,x0,z-D/6),mulc(STONE,.92),8)}
   for(const s of [a,b]){post(P(s,L[0]+2.1,1.0),P(s,L[0]-.1,D+1.0),.03,CHROME,6);for(let i=0;i<=2;i++){const x=L[0]+2.1-i*1.1;post(P(s,x,D*i/2),P(s,x,D*i/2+1.0),.025,CHROME,6)}}
   for(let s=S0+.5;s<S1-1;s+=6.2){if(s>a-3&&s<b+.5)continue;const F=G(s,L[0]+.55);box(F,-.45,-2.2,D,.45,2.2,D+.42,[.92,.88,.80],8,1);for(let i=0;i<5;i++){const p=P(s-1.8+i*.9,L[0]+.55,D+.4);shrub(p[0],p[1],p[2],.55,[.62,.78,.48],2,8)}}}
  // the rail along the sea: steel posts, glass, a teak cap
  for(let s=S0;s<S1;s+=2){const t=s+2,x=L[1]+.08;post(P(s,x,D),P(s,x,D+1.05),.035,CHROME,6);q(P(s,x,D+1.0),P(t,x,D+1.0),P(t,x,D+.1),P(s,x,D+.1),[.6,.7,.72],7);q(P(s,x+.06,D+1.08),P(t,x+.06,D+1.08),P(t,x-.06,D+1.08),P(s,x-.06,D+1.08),TEAK,11)}
  // the deck's edge over the beach: a stone wall down to the sand
  for(let s=S0;s<S1;s+=3)q(P(s,L[1]-.05,D),P(s+3,L[1]-.05,D),P(s+3,L[1]-.05,D-4.8),P(s,L[1]-.05,D-4.8),STONE,8,[s/1.5,0,(s+3)/1.5,2.8]);
  // the north end: a low white wall with a gate
  for(const s of [S1]){q(P(s,L[0],D+.9),P(s,L[1],D+.9),P(s,L[1],D-4),P(s,L[0],D-4),WHITE,13,[L[0],D+.9,L[1],D-4]);q(P(s+.3,L[1],D+.9),P(s+.3,L[0],D+.9),P(s+.3,L[0],D-4),P(s+.3,L[1],D-4),WHITE,13);q(P(s,L[0],D+.92),P(s,L[1],D+.92),P(s+.3,L[1],D+.92),P(s+.3,L[0],D+.92),[.95,.93,.9],5)}
  K.put();
  // the pool house at the south end: white, a flat roof, a counter with the ice under an orange awning, the name on it
  {const [a,b]=SOL.house.s,[c,d]=SOL.house.x,F=G(a,0,D),H=3.4;
   box(F,c,0,-4.5,d,b-a,H,WHITE,13);
   // its end towards the parking stands on the same stone as the deck's walls, and has windows over the bluff
   for(let x=c;x>d;x-=3){const x1=max(d,x-3);q(F(x1,-.03,-.05),F(x,-.03,-.05),F(x,-.03,-4.5),F(x1,-.03,-4.5),STONE,8,[x/1.5,0,x1/1.5,3])}
   // framed sash windows on the end the road sees and on the side over the parking, a band of trim, and a shingled roof over it all
   {const E=(x,z,n=0)=>F(x,-n-.03,z),S=(x,z,n=0)=>F(c+n+.03,x,z);for(let x=c-3.5;x>d+3;x-=4.6)for(const o of [-.85,.85])sash(E,x+o,.85,1.2,1.75);for(const v of [3,6,9])sash(S,v,.85,1.2,1.75);
    q(E(c,H-.35,.05),E(d,H-.35,.05),E(d,H-.55,.05),E(c,H-.55,.05),[.95,.93,.9],5);
    gable(F,d,0,c,b-a,H+.35,2.3,.45,[.50,.55,.60],12,WHITE,13,'u')}
   box(F,c+.3,-.2,H,d-.3,b-a+.2,H+.35,[.95,.93,.9],5);
   for(let x=c-3;x>d+3;x-=5.5){q(F(x,b-a+.02,2.6),F(x-3.6,b-a+.02,2.6),F(x-3.6,b-a+.02,.4),F(x,b-a+.02,.4),[.3,.34,.36],7);for(const u of [x,x-3.6])q(F(u+.06,b-a+.05,2.66),F(u-.06,b-a+.05,2.66),F(u-.06,b-a+.05,.35),F(u+.06,b-a+.05,.35),WHITE,5)}
   box(F,c-1.5,b-a,0,c-9,b-a+.8,1.05,[.96,.94,.9],5);box(F,c-1.4,b-a-.05,1.05,c-9.1,b-a+.95,1.12,TEAK,11,1);
   for(let i=0;i<10;i++){const x0=c-1+i*-.85,x1=x0-.85;q(F(x0,b-a,3.0),F(x1,b-a,3.0),F(x1,b-a+2.2,2.35),F(x0,b-a+2.2,2.35),i%2?WHITE:ORANGE,23);q(F(x0,b-a+2.2,2.35),F(x1,b-a+2.2,2.35),F(x1,b-a+2.2,2.1),F(x0,b-a+2.2,2.1),i%2?WHITE:ORANGE,23)}
   q(F(c-11,b-a+.12,3.3),F(d+3,b-a+.12,3.3),F(d+3,b-a+.12,2.75),F(c-11,b-a+.12,2.75),[1,1,1],6,rowUV(0));
   // ice: two steel bins on the counter
   for(const x of [c-3,c-6])box(F,x,b-a+.1,1.12,x-1.6,b-a+.7,1.42,CHROME,16)}
  // the grill, Kevin's bucket, a cooler and the side table with the butter
  {const [gs,gx]=SOL.grill,F=G(gs,gx,D);box(F,-.6,-1.1,.0,.6,1.1,.85,BLACKM,16);box(F,-.65,-1.15,.85,.65,1.15,.92,[.2,.2,.21],16);for(let i=0;i<9;i++)post(F(-.55,-1+i*.25,.95),F(.55,-1+i*.25,.95),.012,[.15,.15,.15],4);
   for(const [u,v] of [[-.25,-.5],[.2,0],[-.1,.5],[.25,.7]])post(F(u,v,.95),F(u,v,1.0),.09,[.85,.35,.18],8,.08);
   const B=G(SOL.bucket[0],SOL.bucket[1],D);post(B(0,0,0),B(0,0,.36),.17,[.34,.52,.72],10,.21,16);post(B(0,0,.36),B(0,0,.37),.215,[.30,.30,.32],10,.215,16);post(B(0,0,.08),B(0,0,.09),.17,[.25,.42,.52],10,.20,17);
   // Kevin: small, orange, in the bucket
   {const k=B(0,0,.12);post(k,add(k,[0,0,.045]),.055,[1.0,.38,.18],8,.04);for(const e of [-1,1]){post(add(k,[e*.04,.03,.03]),add(k,[e*.085,.075,.05]),.012,[1.0,.38,.18],4,.008)}}
   const T=G(SOL.cooler[0],SOL.cooler[1],D);box(T,-.9,-.45,0,.9,.45,.76,LINEN,23);box(T,-.92,-.47,.76,.92,.47,.80,LINEN,23);for(let i=0;i<4;i++)post(T(-.6+i*.4,0,.8),T(-.6+i*.4,0,.84),.12,[1.05,.95,.75],10,.11);
   box(G(SOL.cooler[0]-1.8,SOL.cooler[1]+.6,D),-.4,-.3,0,.4,.3,.45,[.25,.45,.7],16)}
  K.put();
  // tables in white linen, each under an orange umbrella, four chairs round
  for(const [s,x] of SOL.tables){const F=G(s,x,D);post(F(0,0,0),F(0,0,.72),.05,CHROME,6);post(F(0,0,.72),F(0,0,.75),.62,LINEN,14,.62,23);post(F(0,0,.5),F(0,0,.74),.66,LINEN,14,.62,23);
   for(let i=0;i<4;i++){const a=i*PI/2+.4,C=K.frameAt(F(cos(a)*1.0,sin(a)*1.0,0),a);box(C,-.24,-.22,.44,.24,.22,.49,TEAK,11,.6);box(C,-.24,.16,.49,.24,.22,.95,TEAK,11,.6);for(const [u,v] of [[-.2,-.18],[.2,-.18],[-.2,.18],[.2,.18]])post(C(u,v,0),C(u,v,.44),.02,TEAK,4)}
   umbrella(F(0,0,0),2.0,2.45)}
  for(const [s,x] of SOL.brellas)umbrella(P(s,x,D),1.6,2.3);
  for(const [s,x,who] of SOL.loungers)lounger(s,x,who);
  K.put()});
 // the sheet over Coralie's mother's car: drawn until it comes off
 group({far:300,hide:()=>SHEET.off},()=>{const [s,x]=SOL.bay.cream,F=G(s,x,0,-PI/2);
  const W=1.02,Lh=2.3,R=(v,u)=>{const t=abs(u)/W,f=abs(v)/Lh;return .32+.86*(1-t*t)**.5*(1-.55*f**3)+(v<-.3&&v>-1.6?.35*sm(-1.6,-.9,v)*(1-sm(-.6,-.3,v))*(1-t*t)**.5:0)+.04*sin(u*9+v*5)};
  for(let i=0;i<10;i++)for(let j=0;j<16;j++){const u0=-W+2*W*i/10,u1=u0+2*W/10,v0=-Lh+2*Lh*j/16,v1=v0+2*Lh/16,c=mulc(LINEN,.92+.06*hsh(i,j));q(F(u0,v0,R(v0,u0)),F(u1,v0,R(v0,u1)),F(u1,v1,R(v1,u1)),F(u0,v1,R(v1,u0)),c,23)}
  for(const e of [-1,1])for(let j=0;j<16;j++){const v0=-Lh+2*Lh*j/16,v1=v0+2*Lh/16;q(F(e*W,v0,R(v0,e*W)),F(e*W,v1,R(v1,e*W)),F(e*(W+.08),v1,.04),F(e*(W+.08),v0,.04),LINEN,23)}
  for(const e of [-1,1])for(let i=0;i<10;i++){const u0=-W+2*W*i/10,u1=u0+2*W/10;q(F(u0,e*Lh,R(e*Lh,u0)),F(u1,e*Lh,R(e*Lh,u1)),F(u1,e*(Lh+.1),.04),F(u0,e*(Lh+.1),.04),LINEN,23)}});
}
const SHEET={off:0};
// an umbrella: a pole and eight panels of orange canvas, with a white edge
function umbrella(o,r,h){const {post,tri,q}=K;post(o,add(o,[0,0,h+.25]),.025,WHITE,6);
 for(let i=0;i<8;i++){const a=i*PI/4+.2,b=a+PI/4,top=add(o,[0,0,h+.22]),A=add(o,[cos(a)*r,sin(a)*r,h-.28]),B=add(o,[cos(b)*r,sin(b)*r,h-.28]);tri(top,A,B,[0,0],[1,0],[0,1],ORANGE,23);tri(top,B,A,[0,0],[1,0],[0,1],mulc(ORANGE,.9),23);
  q(A,B,add(B,[0,0,-.16]),add(A,[0,0,-.16]),WHITE,23);q(B,A,add(A,[0,0,-.16]),add(B,[0,0,-.16]),WHITE,23)}}
// a lounger, the head end towards the land: white frame, a striped cushion, the back raised
function lounger(s,x,who){const {box,q}=K,F=G(s,x,SOL.z,x>-45?-PI/2:PI/2),D=0;   // F: v from the head towards the feet (to the sea), u across
 for(const u of [-.33,.33]){box(F,u-.03,-.95,.08,u+.03,1.0,.36,WHITE,5);for(const v of [-.85,.9])box(F,u-.03,v-.03,0,u+.03,v+.03,.36,WHITE,5)}
 const c=who==='charlie'?[.95,.92,.86]:[.96,.95,.92],c2=[.95,.70,.48];
 box(F,-.34,-.35,.36,.34,1.0,.44,c,23);for(let i=0;i<4;i++)q(F(-.34,-.2+i*.35,.441),F(.34,-.2+i*.35,.441),F(.34,-.06+i*.35,.441),F(-.34,-.06+i*.35,.441),c2,23,[0,0,1,1],[0,0,1]);
 const back=who==='tess'||who==='charlie'?.55:.9;q(F(-.34,-.35,.44),F(.34,-.35,.44),F(.34,-.35-.75*cos(back),.44+.75*sin(back)),F(-.34,-.35-.75*cos(back),.44+.75*sin(back)),c,23);
 if(who==='tess'){box(F,.5,-.3,0,.9,.1,.42,TEAK,11,.5);K.post(F(.7,-.1,.42),F(.7,-.1,.56),.035,[.5,.7,.8],8,.03,7)}}
// the lighthouse on its point, in the middle of the loop: tower, gallery, lantern, the keeper's cottage. Its horn answers
function lighthouse(){
 const {post,box,q}=K;K.group({far:6000},()=>{const b=[LIGHT[0],LIGHT[1],ground(LIGHT[0],LIGHT[1])-.3];
  post(add(b,[0,0,-1]),add(b,[0,0,.8]),3.4,[.9,.86,.8],16,3.3,8);
  post(add(b,[0,0,.8]),add(b,[0,0,17]),2.6,[1.22,1.2,1.15],18,1.8,13);post(add(b,[0,0,9]),add(b,[0,0,12.5]),2.24,[1.0,.26,.22],18,2.0,13);
  post(add(b,[0,0,17]),add(b,[0,0,17.4]),2.6,IRON,16,2.6,16);for(let i=0;i<16;i++){const a=i*TAU/16;post(add(b,[cos(a)*2.5,sin(a)*2.5,17.4]),add(b,[cos(a)*2.5,sin(a)*2.5,18.4]),.03,IRON,4)}
  post(add(b,[0,0,18.35]),add(b,[0,0,18.45]),2.55,IRON,16,2.55,16);
  post(add(b,[0,0,17.4]),add(b,[0,0,20]),1.3,[.40,.46,.50],12,1.3,7);post(add(b,[0,0,20]),add(b,[0,0,21.4]),1.45,[1.0,.26,.22],12,.15,16);post(add(b,[0,0,21.4]),add(b,[0,0,22.4]),.08,IRON,4);
  // the horn, on the gallery to the sea
  post(add(b,[-2.3,1.2,17.6]),add(b,[-3.0,1.6,17.9]),.12,BLACKM,8,.38,16);
  const F=K.frameAt(add(b,[-9,6,0]),heading(A.j)+2.6);box(F,-3.6,-2.6,-1,3.6,2.6,2.9,WHITE,13);gable(F,-3.6,-2.6,3.6,2.6,2.9,1.8,.4,[1,.42,.36],12,WHITE,13);
  sash((x,z,n=0)=>F(x,-2.6-n,z),-1.6,.9,.9,1.3);sash((x,z,n=0)=>F(x,-2.6-n,z),1.6,.9,.9,1.3);q(F(-.5,-2.66,2.3),F(.5,-2.66,2.3),F(.5,-2.66,0),F(-.5,-2.66,0),[.25,.38,.42],5);
  // a white fence round the lawn, and a flagpole
  for(let i=0;i<48;i++){const a=i*TAU/48,R=LR0-7.5,p=[LIGHT[0]+cos(a)*R,LIGHT[1]+sin(a)*R,0];p[2]=ground(p[0],p[1]);post(p,add(p,[0,0,.9]),.04,WHITE,4)}
  const fp=add(b,[6,-5,0]);post(fp,add(fp,[0,0,9]),.05,WHITE,6);q(add(fp,[0,0,8.9]),add(fp,[1.6,.5,8.9]),add(fp,[1.6,.5,8]),add(fp,[0,0,8]),[.3,.4,.85],5)})}
// one wooden house, the others' kind: a frame at the road's side with v pointing away from it
const HOUSECOL=[[.98,.965,.92],[.80,.89,.95],[.97,.86,.62],[.62,.78,.80],[.95,.70,.62],[.78,.85,.70]];
function gable(F,u0,v0,u1,v1,z,rise,over,c,k=12,wall=null,wk=13,along='u'){
 const G=along==='u'?(a,b,h)=>F(a,b,h):(a,b,h)=>F(b,a,h),[a0,b0,a1,b1]=along==='u'?[u0,v0,u1,v1]:[v0,u0,v1,u1],m=(b0+b1)/2,L=a1-a0+2*over,S=hypot(m-b0+over,rise),zo=z-over*rise/(m-b0);
 for(const e of [b0-over,b1+over]){K.q(G(a0-over,m,z+rise),G(a1+over,m,z+rise),G(a1+over,e,zo),G(a0-over,e,zo),c,k,[0,0,L/3,S/3]);K.q(G(a0-over,m,z+rise-.14),G(a1+over,m,z+rise-.14),G(a1+over,e,zo-.14),G(a0-over,e,zo-.14),[.5,.47,.42],5);
  K.q(G(a0-over,e,zo),G(a1+over,e,zo),G(a1+over,e,zo-.18),G(a0-over,e,zo-.18),WHITE,5)}
 if(wall)for(const a of [a0,a1])K.tri(G(a,b0,z),G(a,b1,z),G(a,m,z+rise),[0,z],[b1-b0,z],[(b1-b0)/2,z+rise],wall,wk)}
function sash(P,x,z,w,h,frame=WHITE){const {q}=K,f=.11;q(P(x-w/2-f,z+h+f,.05),P(x+w/2+f,z+h+f,.05),P(x+w/2+f,z-f,.05),P(x-w/2-f,z-f,.05),frame,5);q(P(x-w/2,z+h,.07),P(x+w/2,z+h,.07),P(x+w/2,z,.07),P(x-w/2,z,.07),[.2,.23,.27],7);
 q(P(x-w/2,z+h*.5+.03,.09),P(x+w/2,z+h*.5+.03,.09),P(x+w/2,z+h*.5-.03,.09),P(x-w/2,z+h*.5-.03,.09),frame,5)}
function house(F,w,d,o={}){
 const {q,box}=K,fl=o.floors??1,H=3.0*fl+.25,c=o.col||WHITE,base=.45,k=o.k??13;
 box(F,-w/2-.08,-.08,-3,w/2+.08,d+.08,base,STONE,8,1.5);
 const walls=[[(x,z,n=0)=>F(x,-n,z),w],[(x,z,n=0)=>F(-x,d+n,z),w],[(x,z,n=0)=>F(-w/2-n,-x+d/2,z),d],[(x,z,n=0)=>F(w/2+n,x+d/2,z),d]];
 walls.forEach(([P,L],i)=>{q(P(-L/2,base+H),P(L/2,base+H),P(L/2,base),P(-L/2,base),c,k,[0,base+H,L,base]);for(let f=0;f<fl;f++){const n=max(1,round(L/2.7));for(let j=0;j<n;j++){const x=(j+.5-n/2)*L/n;if(i===0&&f===0&&abs(x)<.8)continue;sash(P,x,base+.85+f*3.0,.95,1.55)}}});
 const P=walls[0][0];q(P(-.62,base+2.35,.05),P(.62,base+2.35,.05),P(.62,base,.05),P(-.62,base,.05),WHITE,5);q(P(-.48,base+2.2,.08),P(.48,base+2.2,.08),P(.48,base,.08),P(-.48,base,.08),o.door||[.36,.2,.18],5);
 if(o.porch){const pv=-2.0;box(F,-w/2,pv,-.4,w/2,0,base,[.85,.8,.74],11,1);for(let i=0;i<=4;i++){const u=-w/2+.15+(w-.3)*i/4;K.post(F(u,pv+.12,base),F(u,pv+.12,base+2.5),.07,WHITE,6)}q(F(-w/2-.25,0,base+3.0),F(w/2+.25,0,base+3.0),F(w/2+.25,pv-.3,base+2.5),F(-w/2-.25,pv-.3,base+2.5),o.roof||[.95,.92,.9],12,[0,0,w/3,.8])}
 gable(F,-w/2,0,w/2,d,base+H,o.rise??d*.36,.38,o.roof||[.95,.92,.9],12,c,k,o.along||'u')}
// houses by the road: the last ones of Ellery Cove where the drive begins, a few along the coast, the dentist's on the headland
function houses(){
 const on=(s,x,e,w,d,o)=>{const p=at(s,x);p[2]=max(ground(p[0],p[1]),height(s)-.4);CLEAR.push([p[0],p[1],max(w,d)]);house(K.frameAt(p,heading(s)+(e>0?PI/2:-PI/2)),w,d,o)};
 K.group({far:1600},()=>{
  [[-1070,16,1,8,8,{porch:1,col:HOUSECOL[1]}],[-1052,17,1,9,8,{col:HOUSECOL[4],along:'v',rise:3.2}],[-1033,15,1,8,8,{porch:1,col:HOUSECOL[0]}],[-1060,-15,-1,8,7,{col:HOUSECOL[3]}],[-1040,-16,-1,9,8,{porch:1,col:HOUSECOL[2]}],[-1012,18,1,8,8,{col:HOUSECOL[5],along:'v',rise:3.3}]].forEach(a=>on(...a));K.put();
  on(-560,26,1,10,8,{porch:1,col:HOUSECOL[0]});on(-300,34,1,9,8,{col:HOUSECOL[3],along:'v',rise:3.2});on(330,40,1,10,9,{porch:1,col:HOUSECOL[2]});K.put();
  // the dentist's: big, white, a porch all the way along, a flag
  on(A.dent,22,1,15,10,{floors:2,porch:1,col:WHITE,roof:[.62,.66,.74]});const f=at(A.dent-9,13);f[2]=ground(f[0],f[1]);K.post(f,add(f,[0,0,8]),.05,WHITE,6);K.q(add(f,[0,0,7.9]),add(f,[0,1.5,7.9]),add(f,[0,1.5,7.1]),add(f,[0,0,7.1]),[.3,.4,.85],5);
  board(A.dent-30,8.6,1);K.put();
  board(-930,8.6,3);board(-140,8.6,0);board(A.j-120,8.6,2);K.put()})}
// a painted board on two posts at the road's side
const board=(s,x,row,w=2,h=.9,z=1.75)=>{const F=K.frame(s,x);for(const u of [-w*.75,w*.75])K.post(F(u,.06,-1.4),F(u,.06,z+h+.05),.07,DARKWOOD,6);K.q(F(-w,-.04,z+h),F(w,-.04,z+h),F(w,-.04,z),F(-w,-.04,z),[1,1,1],6,rowUV(row));K.q(F(w,.1,z+h),F(-w,.1,z+h),F(-w,.1,z),F(w,.1,z),[.5,.42,.34],5)};
// the beach under the deck and the line of the sea's edge along it; boats far out
function beach(){
 K.group({far:3000,flat:1},()=>{for(const [x,y,s,c] of [[-420,560,1,[1.2,1.18,1.14]],[-760,1300,1.3,[1.15,1.1,1.0]],[-300,-420,.8,[1.2,1.18,1.14]],[-1300,820,2,[1.2,1.18,1.14]]]){const B=K.frameAt([x,y,0],.6+x*.001);
   for(let j=0;j<8;j++)for(const e of [-1,1]){const w=v=>(1.3*sin(min(1,(v/8)*1.25+.14)*PI*.5)*(v>5?(8-v)/3*.9+.1:1))*s;K.q(B(e*w(j),(-3.4+6.8*j/8)*s,1.1*s),B(e*w(j+1),(-3.4+6.8*(j+1)/8)*s,1.1*s),B(e*w(j+1)*.55,(-3.4+6.8*(j+1)/8)*s,-.2),B(e*w(j)*.55,(-3.4+6.8*j/8)*s,-.2),c,5)}
   K.post(B(0,-.4*s,1),B(0,-.4*s,9*s),.06*s,WHITE,5);K.tri(B(0,-.2*s,8.6*s),B(0,-.2*s,1.8*s),B(0,2.8*s,1.8*s),[0,0],[1,0],[0,1],[1.2,1.18,1.12],23)}});
}
