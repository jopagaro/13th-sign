// ---------- AQUARIUS: the Boatyards' lane and quay, a fifth pass (visual-sat-sun, weekend game wave, 24 Dec 2026) ----------
// The user found the garages "horrible" against Friday: from the lane, the shop's apron, the lane and the quay read as one bare pale floor with
// nothing standing on it between Naomi's door and the sheds across the basin. This puts up what a working waterfront has standing along it:
//  - the quay (x 7.6..13.4, planked by boatyard.js): cast-iron harbour lamps every 24 m, and between them the gear of the boats: crab pots stacked
//    with their buoys, fish totes, coils of line, a dock cart, benches facing the water, life rings on posts, a kayak rack, nets on a pallet
//  - the lane's other side (x -7.8): the old wooden poles of the yard's power, their wires, cobra-head lamps over the lane's edge
// Nothing on the race's road (drivable to |x| 6.2, paved to 7.2): the quay's things keep to x >= 9, the poles to x <= -7.8, the lamps' heads
// overhead. Nothing in the cones' yard (s -140..-92, x -14..-37) or at the roll-up door. `#novss` in the address leaves it all out (the before pictures).
const VSSY={box:[],
 // [s, x] of the harbour lamps on the quay
 lamps:[-284,-260,-236,-212,-188,-164,-140,-116,-92,-68,-44,-20,4].map(s=>[s,11.4]),
 // the poles on the lane's yard side
 poles:[-262,-226,-190,-154,-118,-82,-40,-4,30].map(s=>[s,-7.9]),
 IRONG:[.10,.15,.12],WOODP:[.40,.33,.26]};
function vssYard(){if(typeof location==='object'&&/novss/.test(location.hash))return;
 const {post,box,q}=K,Fq=(s,x,a=0)=>K.frameAt(at(s,x,.06),heading(s)+a),IG=VSSY.IRONG,H=(a,b)=>hsh(a*.731+11.3,b*1.37+4.1);
 const blk=(s,x,ds,dx)=>VSSY.box.push([s,x,ds,dx]);
 K.group({to:420,far:700},()=>{
  // ---- the harbour lamps: a fluted base, the shaft, a scrolled arm and the lantern (clear glass, a cap), painted harbour green
  for(const [s,x] of VSSY.lamps){if(s>-277&&s<-263)continue;const F=Fq(s,x);
   post(F(0,0,0),F(0,0,.62),.17,IG,8,.12,16);post(F(0,0,.62),F(0,0,.74),.13,mulc(IG,1.2),8,.1,16);post(F(0,0,.74),F(0,0,4.05),.075,IG,8,.055,16);
   post(F(0,0,3.6),F(-.55,0,4.0),.03,IG,4,.03,16);post(F(-.55,0,4.0),F(-.55,0,3.86),.03,IG,4,.03,16);
   const L=(u)=>{box(F,u-.17,-.17,3.42,u+.17,.17,3.48,IG,16);for(const [a,b] of [[-.15,-.15],[.15,-.15],[.15,.15],[-.15,.15]])post(F(u+a,b,3.48),F(u+a*1.2,b*1.2,3.9),.014,IG,3,.014,16);
    q(F(u-.15,-.15,3.88),F(u+.15,-.15,3.88),F(u+.15,-.15,3.5),F(u-.15,-.15,3.5),[.9,.92,.9],7);q(F(u+.15,.15,3.88),F(u-.15,.15,3.88),F(u-.15,.15,3.5),F(u+.15,.15,3.5),[.9,.92,.9],7);
    q(F(u-.15,.15,3.88),F(u-.15,-.15,3.88),F(u-.15,-.15,3.5),F(u-.15,.15,3.5),[.9,.92,.9],7);q(F(u+.15,-.15,3.88),F(u+.15,.15,3.88),F(u+.15,.15,3.5),F(u+.15,-.15,3.5),[.9,.92,.9],7);
    post(F(u,0,3.88),F(u,0,4.12),.24,IG,8,.03,16)};
   L(0);post(F(0,0,4.05),F(0,0,4.2),.04,IG,4,.01,16);
   // and the post's own lantern hangs over the quay's edge from the arm
   post(F(-.55,0,3.86),F(-.55,0,3.7),.012,IG,3,.012,16);box(F,-.67,-.12,3.4,-.43,.12,3.7,IG,16);
   blk(s,x,.3,.3)}
  K.put();
  // ---- the gear between the lamps (x 9.2..12.6, clear of the cleats at 12.9 and the bollards at 12.6 by the ladders)
  const ROPE=[.80,.72,.52],ROPEB=[.20,.34,.55],TOTE=[[.16,.36,.62],[.86,.44,.12],[.30,.32,.34]],WIRE=[.30,.33,.32],BUOY=[[.92,.36,.12],[.95,.92,.86],[.86,.80,.16]];
  const coil=(F,u,v,z,r,c)=>{for(let j=0;j<3;j++){const rr=r-j*.06,zz=z+j*.045,n=12;for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU;post(F(u+cos(a)*rr,v+sin(a)*rr,zz),F(u+cos(b)*rr,v+sin(b)*rr,zz),.03,c,4,.03,23)}}};
  const pot=(F,u,v,z,a,c)=>{const G=K.frameAt(F(u,v,z),0),w=.45,d=.45,h=.33;
   // the wire cage: posts on its edges, a floor, a tunnel's mouth
   for(const [x0,y0,x1,y1] of [[-w,-d,w,-d],[w,-d,w,d],[w,d,-w,d],[-w,d,-w,-d]]){post(F(u+x0,v+y0,z+h),F(u+x1,v+y1,z+h),.012,WIRE,3,.012,16);post(F(u+x0,v+y0,z),F(u+x1,v+y1,z),.012,WIRE,3,.012,16);post(F(u+x0,v+y0,z),F(u+x0,v+y0,z+h),.014,WIRE,3,.014,16)}
   q(F(u-w,v-d,z+.02),F(u+w,v-d,z+.02),F(u+w,v+d,z+.02),F(u-w,v+d,z+.02),[.22,.24,.22],16);
   for(let k=1;k<4;k++){const t=-w+k*w/2;post(F(u+t,v-d,z+h),F(u+t,v+d,z+h),.008,WIRE,3,.008,16);post(F(u+t,v-d,z),F(u+t,v-d,z+h),.008,WIRE,3,.008,16);post(F(u+t,v+d,z),F(u+t,v+d,z+h),.008,WIRE,3,.008,16)}
   post(F(u-w*.5,v-d,z+h*.55),F(u-w*.1,v-d*.3,z+h*.55),.09,[.24,.26,.24],6,.05,16)};
  const tote=(F,u,v,z,c)=>{box(F,u-.4,v-.3,z,u+.4,v+.3,z+.32,c,16);box(F,u-.43,v-.33,z+.28,u+.43,v+.33,z+.34,mulc(c,.85),16)};
  const lifeRing=(F,u,v)=>{post(F(u,v,0),F(u,v,1.7),.05,[.62,.56,.48],5,.05,11);box(F,u-.05,v-.3,1.15,u+.02,v+.3,1.75,[.92,.9,.84],13);const c=F(u+.07,v,1.45),n=12;
   for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,P=t=>F(u+.07,v+cos(t)*.27,1.45+sin(t)*.27);post(P(a),P(b),.055,i%3===0?[.95,.94,.9]:[.86,.18,.1],6,.055,16)}};
  const kayak=(F,u,v,z,c,a=0)=>{const P=t=>F(u,v+t,z);post(F(u,v,z),F(u,v+2.1,z+.05),.29,c,8,.05,16);post(F(u,v,z),F(u,v-2.1,z+.05),.29,c,8,.05,16);post(F(u,v-.35,z+.2),F(u,v+.45,z+.2),.2,[.1,.1,.11],8,.2,16)};
  const SETS=[
   // [s, kind]
   [-292,'pots'],[-248,'bench'],[-243,'ring'],[-224,'totes'],[-200,'cart'],[-176,'pots'],[-170,'coil'],[-152,'kayaks'],[-128,'nets'],[-104,'bench'],[-99,'ring'],
   [-80,'totes'],[-56,'pots'],[-32,'coil'],[-27,'totes'],[-8,'bench']];
  let n=0;for(const [s,kind] of SETS){const x=10.9,F=Fq(s,x);
   if(kind==='pots'){for(let i=0;i<3;i++)for(let j=0;j<(i<2?2:1);j++)pot(F,-.5+((i+j)%2)*.95,-.95+i*.95,j*.34,0,0);
    for(let i=0;i<4;i++){const c=BUOY[i%3],p=F(.95+(i%2)*.36,-.9+i*.55,.2);post(p,add(p,[0,0,.42]),.13,c,8,.13,16);post(add(p,[0,0,.42]),add(p,[0,0,.95]),.015,[.4,.4,.4],3,.015,16)}
    coil(F,.95,1.4,0,.38,ROPEB);blk(s,x,1.6,1.4)}
   else if(kind==='totes'){for(let i=0;i<3;i++){const c=TOTE[(i+n)%3];tote(F,0,-.7+i*.7,0,c);if(i!==1)tote(F,0,-.7+i*.7,.34,TOTE[(i+n+1)%3])}tote(F,.9,0,0,TOTE[n%3]);blk(s,x,1.2,1)}
   else if(kind==='bench'){benchOut(K.frameAt(at(s,12.1,.06),heading(s)+PI));blk(s,12.1,1.05,.35)}
   else if(kind==='ring'){lifeRing(Fq(s,12.3),0,0);blk(s,12.3,.35,.2)}
   else if(kind==='coil'){coil(F,0,0,0,.45,ROPE);coil(F,.2,.95,0,.36,ROPEB);box(F,-.6,-.9,0,.4,-.5,.3,[.42,.30,.18],11,.5);blk(s,x,1.3,.6)}
   else if(kind==='cart'){box(F,-.45,-.7,.42,.45,.7,.5,[.62,.62,.6],16);box(F,-.45,-.7,.5,.45,-.66,.8,[.58,.58,.56],16);box(F,-.45,.66,.5,.45,.7,.8,[.58,.58,.56],16);
    for(const u of [-.5,.5])post(F(u,0,.22),F(u*1.1,0,.22),.22,[.1,.1,.1],10,.22,16);post(F(0,.7,.5),F(0,1.5,.95),.025,[.5,.5,.5],4,.025,16);post(F(-.3,1.5,.95),F(.3,1.5,.95),.025,[.5,.5,.5],4,.025,16);
    tote(F,0,-.2,.5,TOTE[1]);coil(F,0,.35,.5,.25,ROPE);blk(s,x,1.2,.6)}
   else if(kind==='kayaks'){const W=[.52,.40,.28];for(const v of [-1.3,1.3]){post(F(-.6,v,0),F(0,v,1.5),.05,W,5,.05,11);post(F(.6,v,0),F(0,v,1.5),.05,W,5,.05,11);post(F(-.42,v,.5),F(.42,v,.5),.04,W,4,.04,11);post(F(-.24,v,1.0),F(.24,v,1.0),.04,W,4,.04,11)}
    kayak(F,-.3,0,.62,[.95,.62,.12]);kayak(F,.32,0,.62,[.14,.42,.62]);kayak(F,0,0,1.12,[.78,.16,.12]);blk(s,x,2.2,.8)}
   else if(kind==='nets'){box(F,-.6,-.6,0,.6,.6,.14,[.56,.46,.34],11,.5);for(let i=0;i<5;i++){const a=i*1.3,r=.45-i*.06;post(F(cos(a)*.1,sin(a)*.1,.14+i*.09),F(cos(a)*.1,sin(a)*.1,.24+i*.09),r+.12,[.14,.24,.18],8,r,23)}
    for(let i=0;i<5;i++){const a=i*1.26;post(F(cos(a)*.48,sin(a)*.48,.35),F(cos(a)*.5,sin(a)*.5,.5),.07,BUOY[0],6,.07,16)}blk(s,x,.7,.7)}
   if(++n%4===0)K.put()}
  K.put();
  // ---- the poles on the yard side: weathered fir, a crossarm and its insulators, a cobra-head lamp out over the lane's edge, the wires pole to pole
  let last=null;for(const [s,x] of VSSY.poles){const p=at(s,x),z=height(s)-.3;p[2]=z;const F=K.frameAt(p,heading(s));const top=9.4+H(s,1)*.6;
   post(F(0,0,0),F(0,0,top),.15,VSSY.WOODP,6,.11,11);box(F,-1.1,-.06,top-.55,1.1,.06,top-.42,mulc(VSSY.WOODP,.9),11,.5);
   for(const u of [-.95,-.3,.4,.95])post(F(u,0,top-.42),F(u,0,top-.22),.045,[.9,.9,.86],6,.035,5);
   // the lamp's arm reaches out over the paving, its head 7.6 m up, well over anything that drives under it
   post(F(.05,0,7.2),F(1.9,0,7.75),.045,[.62,.63,.64],5,.035,16);post(F(1.9,0,7.75),F(2.25,0,7.75),.035,[.62,.63,.64],5,.035,16);box(F,2.05,-.16,7.55,2.75,.16,7.72,[.58,.59,.6],16);q(F(2.1,.13,7.54),F(2.7,.13,7.54),F(2.7,-.13,7.54),F(2.1,-.13,7.54),[.95,.95,.9],7);
   // a transformer can on every third
   if(H(s,2)<.34){post(F(-.32,0,top-2.4),F(-.32,0,top-1.4),.26,[.52,.54,.55],10,.26,16);post(F(-.32,0,top-1.4),F(-.32,0,top-1.3),.2,[.48,.5,.51],10,.1,16)}
   const cur=[F(-.95,0,top-.2),F(.95,0,top-.2),F(-.3,0,top-.2),F(.4,0,top-.2)];
   if(last){for(let i=0;i<4;i++){const a=last[i],b=cur[i],m=mul(add(a,b),.5);m[2]-=.75;post(a,m,.011,[.07,.07,.07],3,.011,5);post(m,b,.011,[.07,.07,.07],3,.011,5)}}last=cur;
   blk(s,x,.25,.25)}
 })}
// ---------- the drive down to Ellery Cove (aquarius-after, Sunday's Highway 1): the bay side of the road between the rail and the ranch fence was
// bare grass. Ice plant in its low mats on the bank (green, red at the tips, a few magenta flowers left in October), Monterey cypresses past the
// fence, shorn flat and leaning inland, and Caltrans' postmile paddles. All on the bay side (x < 0), at least 2 m past the paving's edge; none where
// the bank falls away to the water or climbs more than a metre from the road. ----------
function vssCoast(){if(typeof location==='object'&&/novss/.test(location.hash))return;
 const R={at,heading,ground},H=(a,b)=>hsh(a*.913+3.7,b*1.71+9.2),near=(s,x,lim)=>{const p=at(s,x);return abs(ground(p[0],p[1])-height(s))<lim&&ground(p[0],p[1])>WZ+.5};
 const skip=s=>abs(s-A.view)<90||s>A.fin-60&&s<A.fin+140||abs(s-5700)<70;
 const ICE=[[.20,.27,.11],[.24,.29,.11],[.30,.25,.11],[.34,.19,.10]],BLOOM=[.62,.22,.40];
 const mat_=(c,r,col,id)=>{const n=7,z0=ground(c[0],c[1])+.05,P=i=>{const a=i/n*TAU+H(id,1),q=r*(.75+.45*H(id,i+2));const x=c[0]+cos(a)*q,y=c[1]+sin(a)*q*.8;return [x,y,ground(x,y)+.04]};
  const top=[c[0],c[1],z0+.3*r];for(let i=0;i<n;i++){const a=P(i),b=P(i+1);K.tri(top,b,a,[0,0],[1,0],[0,1],mulc(col,.9+.2*H(id,i)),5)}
  if(H(id,9)<.45)for(let j=0;j<3;j++){const a=H(id,j+20)*TAU,q=r*.45*H(id,j+30),p=[c[0]+cos(a)*q,c[1]+sin(a)*q,0];p[2]=ground(p[0],p[1])+.12*r+.06;K.post(p,add(p,[0,0,.03]),.09,BLOOM,5,.09,5)}};
 K.group({from:4300,far:520},()=>{let n=0;
  for(let s=4560;s<7300;s+=6.5){if(skip(s))continue;const x=-(paved(s)+1.9+H(s,1)*2.4);if(!near(s,x,2.6))continue;const c=at(s,x);mat_(c,.55+H(s,2)*.6,ICE[floor(H(s,3)*ICE.length)],s);
   if(H(s,4)<.5){const x2=x-1.4-H(s,5)*1.4;if(near(s+2,x2,3)){const c2=at(s+2,x2);mat_(c2,.6+H(s,6)*.7,ICE[floor(H(s,7)*ICE.length)],s+.5)}}
   if(++n%30===0)K.put()}});
 K.group({from:4200,far:1400},()=>{if(typeof TREES==='undefined')return;let n=0;
  for(let s=4620;s<7280;s+=95+H(s,8)*80){if(skip(s))continue;const k=1+floor(H(s,9)*3);for(let i=0;i<k;i++){const ss=s+i*(6+H(s,i+10)*5),x=-(14+H(ss,11)*7);if(!near(ss,x,2.5))continue;
    const p=at(ss,x),h=heading(ss),L=[cos(h),-sin(h)];TREES.cypress(p[0],p[1],ground(p[0],p[1])-.1,7+H(ss,12)*4,L);if(++n%3===0)K.put()}}
  // and on the land side, up the grass behind the fence: the ranchers' windbreaks, three to six cypresses in a ragged row, leaning inland with the wind
  for(let s=4700;s<7250;s+=150+H(s,13)*90){if(skip(s))continue;const k=3+floor(H(s,14)*4),x0=17+H(s,15)*9;for(let i=0;i<k;i++){const ss=s+i*(5.5+H(s,i+16)*3),x=x0+(H(ss,17)-.5)*3,p=at(ss,x);if(abs(ground(p[0],p[1])-height(ss))>9)continue;
    const h=heading(ss),L=[cos(h)*.8+sin(h)*.2,-sin(h)*.8+cos(h)*.2];TREES.cypress(p[0],p[1],ground(p[0],p[1])-.1,8+H(ss,18)*5,L);if(++n%3===0)K.put()}}});
 K.group({from:4300,far:360},()=>{for(let s=4700;s<7300;s+=402){if(skip(s))continue;const x=-(paved(s)+1.3);if(near(s,x,1))CK.postmile(R,s,x)}});
}
// ---------- the Boatyards' race road, a new face (visual-sat-sun, round 3: the user's "fix the race road if it sucks on the boatyard area") ----------
// The lane from the shore road's corner past Naomi's to the foot of the climb (s -160..52, where land.js lays it without lines) is drawn by the
// road's own material in a boatyard mode (day.js, k 1, flagged by a small co.b from land.js lanes()): darker old asphalt, cut-in patches with
// their sealer, crack sealer, tyre-dark tracks and oil down the middle of each side, sand drifted in at the edges, a faded yellow working line
// at |x| 5.7 and drain grates at the edges. Only its colour: the line, width, height, collision and grip are the road's as they were, so the
// AI and check.cjs see nothing new. It is damp too (puddles in the ruts, land.js damp), and the concrete apron by the shop gets its slab
// joints, cracks and rust, and a broken concrete edge where it meets the lane.
const vssRoadOn=()=>!(typeof location==='object'&&/novss/.test(location.hash));
function vssRoadB(){return vssRoadOn()?.2:0}   // land.js lanes() in the lane: c.b .05, the shader's boatyard flag
function vssRoadD(s){return vssRoadOn()?.16*sm(-176,-150,s)*sm(60,36,s):0}
function vssApron(){if(!vssRoadOn())return;const {q,box}=K,H=(a,b)=>hsh(a*.53+7.1,b*1.19+2.3),d=GA.door;
 const P=(s,x,dz=.013)=>{const p=wp(s,x);p[2]=max(ground(p[0],p[1])-p[2],.024)+p[2]+dz;return p},J=[.05,.048,.045],RUST=[.42,.20,.08];
 const strip=(a,b,c,e,col,dz)=>q(P(a,b,dz),P(c,b,dz),P(c,e,dz),P(a,e,dz),col,5,[0,0,1,1],[0,0,1]);
 const skip=s=>abs(s-d)<2.6||s>-53.2&&s<-42.7;   // the keep-clear box and the bike bays are painted there
 K.group({to:420,far:260,flat:1},()=>{
  // the apron's slabs, 4.2 m along, split down its middle: dark joints, a few cracked across, a corner broken out and patched
  for(let s=-160;s<50;s+=4.2){
   if(!skip(s))strip(s,-7.55,s+.06,-13.6,J,.013);
   if(H(s,1)<.4&&!skip(s+2)){let pv=[s+.6,-7.6];for(let i=1;i<=6;i++){const nx=-7.6-i*1.0,ns=s+.6+(H(s,i+2)-.5)*1.4+i*.3;const a=P(pv[0],pv[1],.014),b=P(ns,nx,.014),n=[(b[1]-a[1]),-(b[0]-a[0])],l=hypot(n[0],n[1])||1,w=.025;
     q([a[0]+n[0]/l*w,a[1]+n[1]/l*w,a[2]],[b[0]+n[0]/l*w,b[1]+n[1]/l*w,b[2]],[b[0]-n[0]/l*w,b[1]-n[1]/l*w,b[2]],[a[0]-n[0]/l*w,a[1]-n[1]/l*w,a[2]],J,5);pv=[ns,nx]}}
   if(H(s,9)<.22&&!skip(s+1.5))strip(s+1.0,-7.6,s+2.3,-9.1,[.13,.125,.12],.012)}
  for(let s=-160;s<50;s+=2.1)if(!skip(s))strip(s,-10.55,s+2.0,-10.6,J,.013);
  // rust weeping from the poles' bolts and round the old mooring rings let into the apron's edge
  for(const [s,x] of VSSY.poles.filter(p=>p[0]>-165&&p[0]<52)){const o=P(s,x+.25,.015);stainW(o,.5,RUST,5)}
  for(let s=-150;s<46;s+=19){if(skip(s)||s>-76&&s<-52)continue;const o=P(s,-8.2,.015);stainW(o,.32+.2*H(s,4),mulc(RUST,.9+.2*H(s,5)),5)}
  // the apron's edge on the lane: an old concrete kerb, broken, low, missing in places
  for(let s=-158;s<48;s+=1.2){if(skip(s)||s>-76&&s<-52||H(s,6)<.14)continue;const F=K.frameAt(wp(s,-7.38),heading(s)+(H(s,7)-.5)*.05),l=1.0+.18*H(s,8);
   box(F,-.12,-l/2,-.05,.12,l/2,.07+.04*H(s,10),mulc([.34,.33,.31],.85+.25*H(s,11)),5)}
 })}
