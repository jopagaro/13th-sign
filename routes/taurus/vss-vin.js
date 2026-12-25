// ---------- TAURUS: the farm stand at the yard's mouth (visual-sat-sun, 24 Dec 2026) ----------
// The farm stand's board stood at the mouth of the yard selling nothing, and the gravel round it was bare. Now, beside the board (s -5.5, x -7.4),
// the stand itself: a trestle table under a canvas awning, crates of the estate's late grapes, Gravenstein apples, butternut squash and honey, a
// slate with the prices; three straw bales with pumpkins on them and more on the ground; and five of the estate's barrels stacked on a cradle,
// the way a winery shows its name to the road. All of it clear of where the cars come in (ARRIVE) and go out after the race (story.js way()).
const VSSV={stand:[-.6,-9.4],bales:[[1.9,-8.6,0],[2.9,-9.9,.4],[1.6,-10.6,-.3]],barrels:[-1.2,-14.2],box:[]};
function vssVin(){
 if(typeof location==='object'&&/novss/.test(location.hash))return;   // #novss: the page as it was, for before-and-now pictures

 const {q,post,box,group}=K,T=[.62,.48,.34],CAN=[.92,.88,.78],RED=[.62,.16,.12],SLATE=[.14,.15,.15],STRAW=[.74,.60,.36];
 const crate=(F,u,v,fill)=>{box(F,u-.24,v-.17,0,u+.24,v+.17,.02,T,11,.4);for(const [a,b,c,d] of [[-.24,-.17,.24,-.15],[-.24,.15,.24,.17],[-.24,-.17,-.22,.17],[.22,-.17,.24,.17]])for(const z of [.02,.12])box(F,u+a,v+b,z,u+c,v+d,z+.08,T,11,.4);
  for(let i=0;i<14;i++){const a=hsh(u*7+i,v*3)*TAU,r=.17*sqrt(hsh(i,u+v)),o=F(u+cos(a)*r*1.2,v+sin(a)*r*.8,.18+.03*hsh(i,2));fill(o,i)}};
 group({far:500},()=>{
  // the stand: trestle, top, awning on four poles, striped valance
  {const [s,x]=VSSV.stand,F=G(s,x,0,PI/2+.05);
   for(const e of [-1,1])for(const f of [-1,1])post(F(e*1.0,f*.32,0),F(e*.95,f*.28,.82),.03,T,5,.03,11);
   box(F,-1.15,-.42,.82,1.15,.42,.86,mul(T,1.1),11,.6);box(F,-1.15,-.43,.62,1.15,-.41,.82,mul(T,.9),11,.6);
   for(const e of [-1,1])for(const f of [-1,1])post(F(e*1.2,f*.55,0),F(e*1.2,f*.55,f<0?2.15:1.95),.03,[.35,.28,.2],5,.03,11);
   q(F(-1.3,-.65,2.18),F(1.3,-.65,2.18),F(1.3,.65,1.95),F(-1.3,.65,1.95),CAN,23);q(F(1.3,-.65,2.18),F(-1.3,-.65,2.18),F(-1.3,.65,1.95),F(1.3,.65,1.95),CAN,23);
   for(let i=0;i<10;i++){const a=-1.3+i*.26,c=a+.26,col=i%2?CAN:RED;q(F(a,-.66,2.18),F(c,-.66,2.18),F(c,-.66,1.98),F(a,-.66,1.98),col,23);q(F(c,-.64,2.18),F(a,-.64,2.18),F(a,-.64,1.98),F(c,-.64,1.98),col,23)}
   const top=(u,v,z=0)=>F(u,v,.86+z);
   crate(top,-.78,-.12,(o,i)=>post(o,add(o,[0,0,.05]),.035,[.30,.10,.22],5,.02,5));
   crate(top,-.26,-.12,(o,i)=>post(o,add(o,[0,0,.06]),.045,i%3?[.62,.82,.28]:[.95,.55,.22],6,.03,5));
   crate(top,.26,-.12,(o,i)=>{if(i%3)return;post(o,add(o,[.12,0,.03]),.05,[1.15,.80,.38],6,.07,5)});
   for(let i=0;i<6;i++){const o=top(.72+(i%3)*.11-.11,-.12+floor(i/3)*.13-.06,0);post(o,add(o,[0,0,.12]),.042,[1.25,.80,.22],8,.042,7);post(add(o,[0,0,.12]),add(o,[0,0,.14]),.044,[.95,.92,.85],8,.044,5)}
   // the slate on the table's front edge, leaning
   q(F(-.5,-.47,.82),F(.1,-.47,.82),F(.1,-.55,.42),F(-.5,-.55,.42),SLATE,5);for(let j=0;j<4;j++){const z=.75-j*.09;q(F(-.44,-.478-j*.02,z),F(-.1+.08*(j%2),-.478-j*.02,z),F(-.1+.08*(j%2),-.482-j*.02,z-.02),F(-.44,-.482-j*.02,z-.02),[1.25,1.22,1.15],5)}
   VSSV.box.push([s,x,1.35,.7])}
  // straw bales and pumpkins
  const pumpkin=(o,r,c=[1.35,.55,.12])=>{for(let k=0;k<8;k++){const a=k*PI/4;post(add(o,[cos(a)*r*.35,sin(a)*r*.35,0]),add(o,[cos(a)*r*.35,sin(a)*r*.35,r*1.25]),r*.55,mulc(c,.92+.12*(k%2)),7,r*.5,5)}post(add(o,[0,0,r*1.2]),add(o,[.02,.01,r*1.5]),.025,[.35,.40,.18],5,.018,5)};
  for(const [s,x,a] of VSSV.bales){const F=G(s,x,0,a);box(F,-.55,-.24,0,.55,.24,.42,STRAW,23,.5);for(const v of [-.12,.12])for(const z of [.0,.42])post(F(-.56,v,z),F(.56,v,z),.008,[.75,.6,.35],3);
   for(const v of [-.12,.12])post(F(-.56,v,0),F(-.56,v,.42),.008,[.75,.6,.35],3);for(let i=0;i<14;i++){const o=F(-.55+hsh(i,s)*1.1,(hsh(s,i)-.5)*.48,.42);post(o,add(o,[(hsh(i,3)-.5)*.1,(hsh(i,4)-.5)*.1,.05]),.006,STRAW,3)}
   pumpkin(F(-.22,0,.42),.16);pumpkin(F(.25,.05,.42),.12,[1.3,1.05,.55]);VSSV.box.push([s,x,.6,.6])}
  for(const [s,x,r] of [[.9,-11.4,.2],[2.4,-11.6,.14],[3.4,-8.3,.17],[.4,-7.9,.12]])pumpkin(P(s,x,0),r,r<.15?[1.25,1.2,1.0]:[1.35,.55,.12]);
  // five barrels on a timber cradle, the estate's brand on their heads
  {const [s,x]=VSSV.barrels,F=G(s,x,0,.25),OAK=[.66,.42,.26],HOOP=[.18,.17,.16],R=.33,L=.9;
   for(const v of [-.45,.45])box(F,-1.2,v-.06,0,1.2,v+.06,.14,[.45,.34,.24],11,.6);
   const barrel=(u,z)=>{const n=10;for(let k=0;k<n;k++){const t0=k/n,t1=(k+1)/n,r0=R*(1+.12*sin(t0*PI)),r1=R*(1+.12*sin(t1*PI));post(F(u,-L/2+t0*L,z),F(u,-L/2+t1*L,z),r0,OAK,12,r1,11)}
    for(const t of [.08,.3,.7,.92])post(F(u,-L/2+t*L-.02,z),F(u,-L/2+t*L+.02,z),R*(1+.12*sin(t*PI))+.008,HOOP,12,R*(1+.12*sin(t*PI))+.008,16);
    for(const e of [-1,1]){post(F(u,e*L/2,z),F(u,e*(L/2+.005),z),R*.97,mul(OAK,.85),12,R*.97,11);box(F,u-.11,e*(L/2+.006)-.002,z-.05,u+.11,e*(L/2+.006)+.002,z+.05,RED,5)}};
   for(const u of [-.74,0,.74])barrel(u,.14+R);barrel(-.37,.14+R*2.75);barrel(.37,.14+R*2.75);
   VSSV.box.push([s,x,.75,1.3])}
 })}
// ---------- the visitors' lot (visual-sat-sun, round 2): the car park Eli walks out of read as a bare pale field. Now it has edges and wear:
// timber wheel stops at the bays' heads, a split-rail fence along its west side with lavender behind it, two young live oaks and three iron lamp posts at
// the fence, and the aisle's gravel darker in two worn wheel tracks. Nothing where the cars come in (story.js ARRIVE: from the south end up the
// aisle at x -14..-18) or in the bays themselves. ----------
const VSSL={lot:[-50,-3],stops:[],box:[]};
function vssLot(){if(typeof location==='object'&&/novss/.test(location.hash))return;
 const {q,post,box,group}=K,TIE=[.34,.27,.21],RAIL=[.58,.52,.44],LAV=[[.46,.44,.54],[.50,.47,.58],[.40,.44,.34]],IRONL=[.12,.12,.13],H=(a,b)=>hsh(a*.37+1.9,b*.91+5.3);
 group({far:520},()=>{
  // wheel stops: old ties, one to a bay, at the noses of the parked cars (x -24.3)
  for(let s=-47.4;s<-4;s+=3.4){const F=G(s,-24.4,0,H(s,1)*.06-.03);box(F,-.11,-.9,0,.11,.9,.14,mulc(TIE,.85+.3*H(s,2)),11,.5);VSSL.stops.push(s)}
  // the aisle's two wheel tracks: darker, smoother gravel
  for(let s=-49;s<-4;s+=2){for(const [x0,x1] of [[-13.0,-13.9],[-15.6,-16.5]]){const g=.82+.12*H(s,x0);q(P(s,x0,.025),P(s+2,x0,.025),P(s+2,x1,.025),P(s,x1,.025),[.46*g,.40*g,.31*g],21,[x0*.5,s*.5,x1*.5,(s+2)*.5])}}
  K.put();
  // the split-rail fence along the west edge, posts every 2.6 m, two rails mortised through
  for(let s=-50;s<-3.1;s+=2.6){const t=min(s+2.6,-3),A_=P(s,-27.2),B_=P(t,-27.2);post(A_,add(A_,[0,0,1.05]),.07,RAIL,5,.06,11);
   for(const z of [.42,.86])post(add(A_,[0,0,z]),add(B_,[0,0,z+(H(s,z)-.5)*.06]),.045,mulc(RAIL,.92),4,.045,11)}
  {const A_=P(-3,-27.2);post(A_,add(A_,[0,0,1.05]),.07,RAIL,5,.06,11)}
  VSSL.box.push([-26.5,-27.2,23.6,.15]);
  K.put();
  // lavender behind the fence, mounds in a row, grey-green with the last of the flower
  for(let s=-49;s<-4;s+=1.15){const x=-28.1-H(s,3)*.4,p=P(s,x,0),r=.36+.16*H(s,4),c=LAV[floor(H(s,5)*LAV.length)];post(add(p,[0,0,-.05]),add(p,[0,0,r*.9]),r,mulc(c,.9+.2*H(s,6)),7,r*.55,5);
   post(add(p,[0,0,r*.6]),add(p,[0,0,r*1.25]),r*.55,mulc(c,1.08),6,r*.1,5)}
  K.put();
  // iron lamp posts at the fence, a lantern on each (unlit by day)
  for(const s of [-43.5,-26.8,-9.6]){const F=G(s,-26.6,0,0);post(F(0,0,0),F(0,0,.5),.13,IRONL,8,.09,16);post(F(0,0,.5),F(0,0,3.3),.055,IRONL,8,.045,16);
   box(F,-.15,-.15,3.3,.15,.15,3.36,IRONL,16);q(F(-.13,-.13,3.75),F(.13,-.13,3.75),F(.13,-.13,3.38),F(-.13,-.13,3.38),[.92,.9,.84],7);q(F(.13,.13,3.75),F(-.13,.13,3.75),F(-.13,.13,3.38),F(.13,.13,3.38),[.92,.9,.84],7);
   q(F(-.13,.13,3.75),F(-.13,-.13,3.75),F(-.13,-.13,3.38),F(-.13,.13,3.38),[.92,.9,.84],7);q(F(.13,-.13,3.75),F(.13,.13,3.75),F(.13,.13,3.38),F(.13,-.13,3.38),[.92,.9,.84],7);post(F(0,0,3.75),F(0,0,3.98),.21,IRONL,8,.03,16);
   VSSL.box.push([s,-26.6,.2,.2])}
  // two young live oaks at the lot's corners by the fence, on a ring of stone
  if(typeof TREES!=='undefined')for(const [s,x] of [[-51.5,-25.2],[-1.6,-25.2]]){const p=P(s,x,0);for(let i=0;i<10;i++){const a=i/10*TAU,b=(i+1)/10*TAU;post(add(p,[cos(a)*1.1,sin(a)*1.1,0]),add(p,[cos(b)*1.1,sin(b)*1.1,0]),.14,[.62,.58,.50],5,.14,8)}
   TREES.liveOak(p[0],p[1],p[2]-.05,3.2);VSSL.box.push([s,x,1.2,1.2])}
 })}
