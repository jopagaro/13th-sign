// ---------- AQUARIUS: the Boatyards lived in (w3-coast, polish wave 3, 23 Dec 2026) ----------
// What garage.js and mountain.js build is the bones of the place; this is what years of a working wooden-boat yard leave on it:
//  - the yard round Naomi's shop: tarmac patches let into the old concrete, cracks, oil, weeds in the seams, a gravel margin, a drain, a rusty chain,
//    a stack of tyres, pallets, drums; the rack of masts and spars on trestles at the boatyard end (where a shipping container stood), a hull on a cradle
//  - up the lane, on the hard left of the basin: the big shed, galvanised and rust-streaked, its two sliding doors on their track, one run half open on a hull
//  - on the basin: a fuel dock off the end of the float (two pumps, the hose, a hut with its sign, piles), a jib crane on the quay, chain between the bollards
//  - blue gums behind the yard and along the lane, Monterey cypress at the corner and by the basin's mouth
// It is called last in buildRoad (after aqDress), so its own rnd() draws move nothing else. Coordinates are the road's (s, x): x < 0 the yard side.
function yardDress(){
 const {q,post,box}=K,h=(a,b)=>hsh(a*1.37+11,b*.91+5),Y=(s,x,z)=>wp(s,x,z);
 const gz=(s,x)=>{const p=wp(s,x);return ground(p[0],p[1])-p[2]};   // the ground under (s, x), from the road's height there
 const slab=(s,x)=>max(.024,gz(s,x)+.022);                           // the top of garage.js's slabs, near enough
 K.group({to:400,far:800},()=>{
  // ---- the yard's surface: patches of tarmac, then cracks, then oil; the cone course (s -150..-86, x -10..-40) gets only the oil and a few cracks
  for(let i=0;i<64;i++){const s=-158+h(i,1)*176,x=-42+h(i,2)*33,w=1.4+h(i,3)*4.4,l=2+h(i,4)*7,a=(h(i,5)-.5)*.5,z=slab(s,x)+.008;
   if(s>GA.s[0]-1&&s<GA.s[1]+1&&x<GA.x[0]+1&&x>GA.x[1]-1)continue;
   const P=(u,v)=>Y(s+u*cos(a)-v*sin(a),x+u*sin(a)+v*cos(a),z),g=.165+.04*h(i,7);q(P(-l/2,w/2),P(l/2,w/2),P(l/2,-w/2),P(-l/2,-w/2),[g*.98,g,g*1.03],5,[0,0,1,1],[0,0,1]);
   // its edge: a seam of black sealant
   for(const [u0,v0,u1,v1] of [[-l/2,w/2,l/2,w/2],[-l/2,-w/2,l/2,-w/2]])q(P(u0,v0+.04),P(u1,v1+.04),P(u1,v1-.04),P(u0,v0-.04),[.16,.16,.16],5,[0,0,1,1],[0,0,1])}
  K.put();
  for(let i=0;i<40;i++){let s=-156+h(i,11)*172,x=-42+h(i,12)*34,a=h(i,13)*TAU,z=slab(s,x)+.012;if(s>GA.s[0]-1&&s<GA.s[1]+1&&x<GA.x[0]+1&&x>GA.x[1]-1)continue;
   for(let k=0;k<4+floor(h(i,14)*5);k++){const L=.5+h(i,k+20)*1.3,a2=a+(h(i,k+30)-.5)*1.4,s2=s+cos(a2)*L,x2=x+sin(a2)*L,n=[-sin(a2)*.025,cos(a2)*.025];
    q(Y(s+n[0],x-n[1],z),Y(s2+n[0],x2-n[1],z),Y(s2-n[0],x2+n[1],z),Y(s-n[0],x+n[1],z),[.10,.10,.10],5,[0,0,1,1],[0,0,1]);s=s2;x=x2;a=a2}}
  for(let i=0;i<22;i++){const s=-150+h(i,41)*168,x=-41+h(i,42)*31;if(s>GA.s[0]-1&&s<GA.s[1]+1&&x<GA.x[0]+1&&x>GA.x[1]-1)continue;const r=.4+h(i,43)**2*1.6,z=slab(s,x)+.016;
   stain(s,x,r,[.30,.29,.27],5,z);stain(s+.12*r,x-.08*r,r*.55,[.17,.16,.15],5,z+.002)}
  // weeds in the seams along the back of the yard and round the edges of the slabs
  for(let i=0;i<70;i++){const s=-160+h(i,51)*180,x=h(i,52)<.6?-43.4+h(i,53)*1.2:-44+h(i,54)*36,p=wp(s,x);if(x>-43&&h(i,55)<.7)continue;tuft(p[0],p[1],ground(p[0],p[1])+.06,.35+h(i,56)*.5,mul(GOLD[i%4],.75+.3*h(i,57)))}
  K.put();
  // ---- the gravel margin behind the yard, out to the trees, and a drain grate where the yard falls
  for(let s=-166;s<26;s+=4)for(const [a,b] of [[-44,-47.5],[-47.5,-51]]){const P=(ss,xx)=>{const p=wp(ss,xx);p[2]=max(ground(p[0],p[1])+.035,p[2]+slab(ss,-44)-.03);return p};
   q(P(s,b),P(s+4,b),P(s+4,a),P(s,a),[.82,.78,.70].map(c=>c*(.88+.2*h(s,a))),21,[s*.3,a*.3,(s+4)*.3,b*.3],[0,0,1])}
  {const s=-40,x=-24,z=slab(s,x)+.012;q(Y(s-.5,x+.35,z),Y(s+.5,x+.35,z),Y(s+.5,x-.35,z),Y(s-.5,x-.35,z),[.12,.12,.12],16,[0,0,1,1],[0,0,1]);for(let k=0;k<7;k++){const u=s-.45+k*.15;q(Y(u,x+.3,z+.004),Y(u+.06,x+.3,z+.004),Y(u+.06,x-.3,z+.004),Y(u,x-.3,z+.004),[.32,.30,.28],16,[0,0,1,1],[0,0,1])}}
  K.put();
  // ---- the boatyard end (past the van): the rack of masts and spars on three trestles, where the container stood; a hull on its cradle; tyres, pallets, drums
  {const F=Fr(10,-41,0),z0=slab(10,-41);for(const v of [-5,0,5]){for(const e of [-1,1])post(F(e*1.2,v,z0-.2),F(e*.2,v,z0+2.6),.07,[.44,.36,.28],5,.06,11);box(F,-1.5,v-.08,z0+1.15,1.5,v+.08,z0+1.3,[.44,.36,.28],11,.5);box(F,-1.0,v-.08,z0+2.0,1.0,v+.08,z0+2.15,[.44,.36,.28],11,.5)}
   for(const [u,z,L,r,c] of [[-1.1,1.4,14,.09,[.80,.81,.82]],[-.7,1.42,12,.08,[.74,.75,.76]],[-.3,1.4,13,.1,[.62,.50,.36]],[.15,1.4,9,.07,[.66,.52,.36]],[.6,1.41,11,.08,[.82,.83,.84]],[1.05,1.4,8,.06,[.58,.46,.32]],
     [-.55,2.25,12,.08,[.80,.81,.82]],[-.1,2.24,10,.07,[.64,.50,.36]],[.4,2.25,9,.06,[.78,.79,.80]]]){const o=(h(u*9,z)-.5)*2;post(F(u,-L/2+o,z0+z+r),F(u,L/2+o,z0+z+r),r,c,6,r*.8,16)}
   // shrouds and halyards coiled on the rack
   for(const v of [-2.5,2.5])post(F(-.2,v,z0+1.52),F(-.2,v+.01,z0+1.62),.32,[.20,.20,.22],10,.32,16)}
  {const F=Fr(28,-30,.25),z0=gz(28,-30)-.05;for(const v of [-2.6,2.6]){box(F,-1.9,v-.25,z0,1.9,v+.25,z0+.35,[.40,.32,.24],11,.5);for(const e of [-1,1])post(F(e*1.7,v,z0+.3),F(e*1.0,v,z0+1.5),.12,[.40,.32,.24],5,.1,11)}
   const G=(u,v,z)=>F(u,v,z+z0+.55);hull(G,11,3.5,2.0,{kind:'work',top:[.86,.84,.78],anti:ANTI[0],cabin:[.90,.88,.80]});
   // a ladder up her side and a tarpaulin over the wheelhouse
   post(F(2.4,-1.2,z0),F(1.8,-1.2,z0+2.9),.04,[.70,.62,.50],4,.04,11);post(F(2.4,-.6,z0),F(1.8,-.6,z0+2.9),.04,[.70,.62,.50],4,.04,11);for(let k=0;k<6;k++){const t=k/6+.08;post(F(2.4-.6*t,-1.2,z0+2.9*t),F(2.4-.6*t,-.6,z0+2.9*t),.02,[.70,.62,.50],4,.02,11)}}
  for(const [s,x,n] of [[-46,-42,6],[-44.6,-42.4,4],[18,-36,5]]){const p=wp(s,x),z=ground(p[0],p[1]);for(let k=0;k<n;k++)post([p[0]+(h(s,k)-.5)*.08,p[1],z+k*.24+.01],[p[0],p[1],z+k*.24+.23],.33,[.08,.08,.09],12,.33,16)}
  for(const [s,x,a] of [[-12,-43,.2],[-10.6,-43.2,-.1]]){const F=Fr(s,x,a),z0=gz(s,x)+.02;for(let k=0;k<3;k++){box(F,-.6,-.5,z0+k*.15,.6,.5,z0+k*.15+.03,[.62,.52,.38],11,.5);for(const u of [-.5,0,.5])box(F,u-.05,-.5,z0+k*.15+.03,u+.05,.5,z0+k*.15+.13,[.56,.46,.33],11,.5)}}
  for(const [s,x,c] of [[24,-41,[.18,.30,.52]],[24.8,-41.6,[.62,.18,.12]],[25.3,-40.6,[.22,.24,.26]],[-20,-43.4,[.24,.40,.30]]]){const p=wp(s,x);p[2]=ground(p[0],p[1]);post(p,add(p,[0,0,.88]),.29,c,12,.29,16);post(add(p,[0,0,.88]),add(p,[0,0,.9]),.27,mulc(c,.8),12,.27,16)}
  K.put();
 });
 // ---- up the lane: the big shed on the hard (s -292..-248, x -40..-64), corrugated and galvanised, a band of rust along its foot, two doors on a track
 K.group({to:400,far:1400},()=>{
  const sc=-270,xc=-52,W=22,D=44,H=8.5,R=3.4,F=Fr(sc,xc,0),z0=gz(sc,xc)+.02,zb=z0-2.5,GALV=[.66,.67,.66],GRUST=[.52,.40,.30];
  // u across the road (x), v along it (s); the gable end faces the lane (u = +W/2)
  const wall=(A,B,C,D_,c,uv)=>q(A,B,C,D_,c,26,uv);
  for(const e of [-1,1]){const u=e*W/2;   // the gable ends
   e>0?wall(F(u,-D/2,z0+H),F(u,D/2,z0+H),F(u,D/2,zb),F(u,-D/2,zb),GALV,[0,H,D,zb-z0]):wall(F(u,D/2,z0+H),F(u,-D/2,z0+H),F(u,-D/2,zb),F(u,D/2,zb),mulc(GALV,.9),[0,H,D,zb-z0])}
  // w4-boatyards: a monitor roof, as the old shipyard sheds have: low slopes from the eaves, then a clerestory of steel windows the length of the shed, then the
  // upper roof to the ridge; the gables follow the stepped profile; rows of multi-pane windows along the long walls (a few panes out)
  const two=(A,B,C,D_,c,k,uv)=>{q(A,B,C,D_,c,k,uv);q(B,A,D_,C,c,k,uv)},u1=W*.22,zA=z0+H-.2,zB=z0+H+R*.62,zC=zB+1.7,zD=zC+R*.45;
  for(const e of [-1,1]){const v=e*D/2,c=mulc(GALV,e>0?.9:.84);   // the gables' stepped tops
   two(F(W/2+.3,v,z0+H),F(u1,v,zB),F(-u1,v,zB),F(-W/2-.3,v,z0+H),c,26,[0,0,W,R]);two(F(u1,v,zB),F(u1,v,zC),F(-u1,v,zC),F(-u1,v,zB),c,26,[0,0,2*u1,1.7]);K.tri(F(u1,v,zC),F(0,v,zD),F(-u1,v,zC),[0,0],[0,0],[0,0],c,26);K.tri(F(-u1,v,zC),F(0,v,zD),F(u1,v,zC),[0,0],[0,0],[0,0],c,26)}
  for(const e of [-1,1]){
   two(F(e*(W/2+.5),-D/2-.4,zA),F(e*(W/2+.5),D/2+.4,zA),F(e*u1,D/2+.4,zB),F(e*u1,-D/2-.4,zB),mulc(GRUST,e>0?1:.9),26,[0,0,D,8]);   // the low roofs
   two(F(e*(u1+.45),-D/2-.5,zC-.12),F(e*(u1+.45),D/2+.5,zC-.12),F(0,D/2+.5,zD),F(0,-D/2-.5,zD),mulc(GRUST,e>0?.96:.86),26,[0,0,D,5]);   // the upper roof
   two(F(e*u1,-D/2,zC),F(e*u1,D/2,zC),F(e*u1,D/2,zB),F(e*u1,-D/2,zB),mulc(GALV,.9),26,[0,1.7,D,0]);   // the clerestory's wall, and its windows
   for(let v=-D/2+1.2;v<D/2-1.4;v+=2.25){const dark=h(v,e*3)<.1?[.30,.30,.28]:[.10,.12,.13];box(F,e*u1-.06,v,zB+.3,e*u1+.06,v+1.8,zC-.25,dark,7);
    for(const vv of [v,v+.9,v+1.8])box(F,e*u1-.08,vv-.04,zB+.28,e*u1+.08,vv+.04,zC-.23,[.24,.26,.27],16);box(F,e*u1-.08,v,(zB+zC)/2-.03,e*u1+.08,v+1.8,(zB+zC)/2+.03,[.24,.26,.27],16)}}
  for(const e of [-1,1]){const v=e*D/2;e>0?wall(F(W/2,v,z0+H),F(-W/2,v,z0+H),F(-W/2,v,zb),F(W/2,v,zb),mulc(GALV,.94),[0,H,W,zb-z0]):wall(F(-W/2,v,z0+H),F(W/2,v,z0+H),F(W/2,v,zb),F(-W/2,v,zb),mulc(GALV,.86),[0,H,W,zb-z0])}
  for(const e of [-1,1])for(let v=-D/2+2;v<D/2-3;v+=4.2){if(e>0&&v>-11&&v<14)continue;const u=e*(W/2+.03),bad=h(v,e+5);box(F,u-.05,v,z0+3.4,u+.05,v+3,z0+5.6,bad<.12?[.26,.25,.22]:[.12,.14,.15],7);
   for(let k=0;k<=4;k++)box(F,u-.07,v+k*.75-.03,z0+3.36,u+.07,v+k*.75+.03,z0+5.64,[.30,.31,.31],16);for(const z of [3.36,4.5,5.6])box(F,u-.07,v,z0+z-.03,u+.07,v+3,z0+z+.03,[.30,.31,.31],16)}
  // rust along the foot and in streaks down from the eaves on the lane end
  q(F(W/2+.02,-D/2,z0+.9),F(W/2+.02,D/2,z0+.9),F(W/2+.02,D/2,z0-.1),F(W/2+.02,-D/2,z0-.1),[.44,.28,.18],26,[0,1,D,0]);
  for(let i=0;i<9;i++){const v=-D/2+2+i*4.6+h(i,61)*2,l=1.5+h(i,62)*3.5;q(F(W/2+.03,v,z0+H),F(W/2+.03,v+.35,z0+H),F(W/2+.03,v+.25,z0+H-l),F(W/2+.03,v+.05,z0+H-l),[.46,.30,.20],26,[0,0,1,1])}
  // the doors' opening (dark inside), the track over it, the two leaves: one shut, one run back along the wall; a hull's bow in the opening
  const ow=13,oh=7;q(F(W/2-1.2,-ow/2,z0+oh),F(W/2-1.2,ow/2,z0+oh),F(W/2-1.2,ow/2,z0),F(W/2-1.2,-ow/2,z0),[.07,.06,.055],5);
  for(const e of [-1,1]){q(F(W/2-.01,e*ow/2,z0+oh),F(W/2-1.2,e*ow/2,z0+oh),F(W/2-1.2,e*ow/2,z0),F(W/2-.01,e*ow/2,z0),[.30,.30,.30],5)}
  q(F(W/2-.01,-ow/2,z0+oh),F(W/2-.01,ow/2,z0+oh),F(W/2-1.2,ow/2,z0+oh),F(W/2-1.2,-ow/2,z0+oh),[.30,.30,.30],5);
  box(F,W/2+.05,-ow/2-6.6,z0+oh+.05,W/2+.35,ow/2+6.6,z0+oh+.4,[.30,.31,.32],16);
  for(const [v0,v1] of [[-ow/2-.3,.3],[ow/2+.1,ow/2+6.6]]){box(F,W/2+.38,v0,z0+.05,W/2+.52,v1,z0+oh,[.62,.63,.62],26,1);box(F,W/2+.52,v0,z0+.05,W/2+.56,v1,z0+.9,[.44,.30,.20],16);
   for(const vv of [v0+.6,v1-.6])post(F(W/2+.45,vv,z0+oh),F(W/2+.45,vv,z0+oh+.35),.12,[.15,.15,.16],8,.12,16)}
  {const G=(u,v,z)=>F(W/2-7+v,-u,z+z0+.9);hull(G,13,3.8,2.1,{kind:'sail',top:[.92,.90,.84],anti:ANTI[1]});box(F,W/2-12,-.4,z0,W/2-4,.4,z0+.9,[.40,.32,.24],11,.5)}
  // the sign over the doors: THE BOATYARDS (atlas row 5)
  {const [a,b,c,d]=rowUV(5);q(F(W/2+.08,-6.2,z0+oh+1.95),F(W/2+.08,6.2,z0+oh+1.95),F(W/2+.08,6.2,z0+oh+.45),F(W/2+.08,-6.2,z0+oh+.45),[1,1,1],6,[a,b,c,d])}
  K.put();
  // its apron: gravel and old tarmac, a travel trolley's rails running out of it toward the basin
  for(let s=-296;s<-244;s+=4){const P=(ss,xx)=>{const p=wp(ss,xx);p[2]=ground(p[0],p[1])+.04;return p};q(P(s,-40),P(s+4,-40),P(s+4,-14),P(s,-14),[.78,.74,.66].map(c=>c*(.85+.25*h(s,9))),21,[s*.3,0,(s+4)*.3,8],[0,0,1])}
  for(const v of [-1.6,1.6]){const a=wp(-270+v,-40),b=wp(-270+v,-8);a[2]=ground(a[0],a[1])+.07;b[2]=ground(b[0],b[1])+.07;post(a,b,.06,[.34,.28,.24],4,.06,16)}
  K.put();
 });
 // ---- on the basin: the fuel dock off the float's end, a jib crane on the quay, chain between the bollards
 K.group({to:400,far:900},()=>{
  const z=WZ+.45;
  {const F=Fr(-22,24,0,z-height(-22));box(F,-4,-7,-.5,4,7,0,[.60,.53,.44],11,.5);for(const [u,v] of [[-4,-7],[4,-7],[-4,7],[4,7],[4,0]])pile(add(F(u,v,0),[0,0,0]),2.4,.17);
   for(const v of [-2,2]){box(F,2.6,v-.35,0,3.2,v+.35,1.45,[.86,.16,.12],16);box(F,2.55,v-.3,.6,2.58,v+.3,1.2,[.95,.95,.92],5);post(F(2.9,v+.36,1.1),F(3.6,v+.5,.05),.03,[.08,.08,.08],4)}
   if(typeof bldHuts!=='function'){box(F,-3.6,-6,0,-1.2,-3.4,2.4,[.86,.84,.78],13,1);box(F,-3.8,-6.2,2.4,-1.0,-3.2,2.55,[.42,.30,.22],16);   // boatyard-buildings: buildings.js builds the hut
   q(F(-1.18,-6.1,2.34),F(-1.18,-3.3,2.34),F(-1.18,-3.3,1.99),F(-1.18,-6.1,1.99),[1,1,1],6,rowUV(13))}
   for(const v of [-6.8,6.8])for(const u of [-3.5,3.5])post(F(u,v,0),F(u,v,.35),.1,[.12,.12,.13],6,.1,16)}
  {const F=Fr(-10,12.4,0),z0=.05;box(F,-.6,-.6,z0,.6,.6,z0+.12,[.30,.30,.31],16);post(F(0,0,z0),F(0,0,z0+6.2),.18,[.86,.66,.12],8,.15,16);post(F(0,0,z0+5.8),F(6.5,0,z0+5.8),.12,[.86,.66,.12],6,.09,16);post(F(0,0,z0+3.6),F(4.2,0,z0+5.7),.06,[.86,.66,.12],5,.05,16);
   for(let k=0;k<14;k++)post(F(5.8,0,z0+5.7-k*.24),F(5.8,0,z0+5.7-(k+1)*.24),.025,[.36,.22,.14],4,.025,16);box(F,5.6,-.15,z0+2.1,6.0,.15,z0+2.45,[.86,.66,.12],16);post(F(5.8,0,z0+2.1),F(5.8,0,z0+1.7),.03,[.25,.25,.25],4)}
  for(let s=-286;s<-1;s+=11){const a=K.frame(s,12.6)(0,0,.5),b=K.frame(s+11,12.6)(0,0,.5);let p=a;for(let k=1;k<=10;k++){const t=k/10,n=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t-.42*sin(PI*t)];post(p,n,.035,[.38,.22,.13],4,.035,16);p=n}}
  K.put();
 });
 // ---- trees: blue gums along the back of the yard and the lane, cypress at the corner and on the basin's far side
 if(typeof TREES!=='undefined')K.group({to:500,far:1600},()=>{let n=0;
  for(let s=-172;s<40;s+=13){const x=-56-h(s,71)*14,p=wp(s+h(s,72)*6,x);if(h(s,73)<.25)continue;TREES.eucalyptus(p[0],p[1],ground(p[0],p[1])-.2,24+h(s,74)*12);if(++n%3===0)K.put()}
  for(let s=-330;s<-180;s+=17){if(s>-300&&s<-240)continue;const x=-26-h(s,75)*22,p=wp(s,x);TREES.eucalyptus(p[0],p[1],ground(p[0],p[1])-.2,20+h(s,76)*12);if(++n%3===0)K.put()}
  for(const [s,x,ht] of [[-338,-16,13],[-326,-20,10],[-312,-14,11],[-60,82,12],[-30,80,9],[-90,100,14]]){const p=wp(s,x);TREES.cypress(p[0],p[1],ground(p[0],p[1])-.2,ht,[1,0]);if(++n%3===0)K.put()}
  K.put()});
}
