// ---------- SAGITTARIUS: the land worked and lived in (w3-valley, 23 Dec). Called from buildRoad() after roadside(): on the coast highway the hill is
// ranch land (a barbed-wire fence along it, black cattle grazing in herds, coyote brush in drifts up the slope, sandstone breaking out of it, fennel and
// pampas between the rail and the cliff's edge); Arroyo Grade has culverts under the road with concrete headwalls and riprap, poison oak gone red in
// October, and rock where the road is cut into the canyon's side; the North Bay has a marsh of tules on its shore, old pilings and a fishing pier with its
// shed; School Hill has sword ferns under the redwoods. Only the land beside the road changes; the road, the race line and the drivers are as they were.
// Its own stream of rnd() (the page's seed is put back afterwards) and hsh(), so nothing else on the page moves.
const BLACKCOW=[.075,.068,.062],REDCOW=[.34,.17,.10],SANDROCK=[.58,.50,.40],POISON=[.98,.34,.16];
// a cow, grazing or looking up: body, neck and head, legs, tail; a white face now and then (Hereford in the red ones)
function cow(x,y,a,c,graze,id){const z=ground(x,y),F=K.frameAt([x,y,z-.04],a),{box,post}=K,h=hsh(id,3);
 box(F,-.36,-.95,.78,.36,.95,1.42,c,5);box(F,-.33,-.9,.68,.33,.75,.8,mul(c,.9),5);box(F,-.3,.95,.96,.3,1.15,1.40,c,5);
 if(graze){box(F,-.2,1.15,.35,.2,1.62,.75,c,5);if(c===REDCOW)box(F,-.205,1.4,.4,.205,1.63,.72,[.95,.93,.88],5)}else{box(F,-.2,1.12,1.12,.2,1.62,1.5,c,5);if(c===REDCOW)box(F,-.205,1.38,1.14,.205,1.63,1.46,[.95,.93,.88],5)}
 for(const [u,v] of [[-.24,-.72],[.24,-.72],[-.24,.72],[.24,.72]])post(F(u,v,-.05),F(u,v,.8),.075,mul(c,.85),5,.06);
 post(F(0,-.96,1.35),F(.05*(h-.5),-1.08,.55),.03,c,4,.02)}
function herd(s,d,n,id){const o=at(s,d),c=hsh(id,7)<.6?BLACKCOW:REDCOW;for(let i=0;i<n;i++){const x=o[0]+(hsh(id,i)-.5)*34,y=o[1]+(hsh(i,id)-.5)*34;ground(x,y);if(gNear<18||gCo)continue;cow(x,y,hsh(i*3,id)*TAU,c,hsh(id,i*5)<.7,id*31+i)}}
// a culvert under the road: a concrete headwall on the low side with the pipe's dark mouth, riprap below it; a drop inlet with a grate on the high side
function culvert(s){const z=height(s);let e=1;{const a=at(s,-14),b=at(s,14);if(ground(a[0],a[1])<ground(b[0],b[1]))e=-1}
 let d=pavedAt(s)+2;for(;d<26;d+=.5){const p=at(s,e*d);if(ground(p[0],p[1])<z-1.6)break}const p=at(s,e*d),g=ground(p[0],p[1]),F=K.frameAt([p[0],p[1],g],heading(s)+(e>0?PI/2:-PI/2)),{box,post}=K;
 // u along the road, v out from it
 box(F,-1.8,-.25,-.6,1.8,.05,z-g+.15,CONC,8,1);box(F,-1.9,-.3,z-g+.15,1.9,.1,z-g+.3,mul(CONC,1.08),8,1);for(const u of [-1.85,1.85])box(F,u-.15,-.25,-.6,u+.15,2.2,min(z-g+.1,1.4),CONC,8,1);
 post(F(0,-.2,.62),F(0,.3,.62),.55,[.42,.43,.44],12,.55,16);post(F(0,.3,.62),F(0,.31,.62),.47,[.02,.02,.02],12,.47,5);
 for(let i=0;i<9;i++){const v=.8+hsh(s,i)*3.2,u=(hsh(i,s)-.5)*3.2,q=F(u,v,0);boulder(q[0],q[1],ground(q[0],q[1])-.15,.25+.25*hsh(i,s+1),floor(s+i),[.70,.68,.64])}
 const f=K.frame(s,-e*(pavedAt(s)+1.6));box(f,-.5,-.5,-.3,.5,.5,.02,CONC,8,1);for(let i=0;i<5;i++)box(f,-.42,-.42+i*.2,.02,.42,-.38+i*.2,.04,[.22,.22,.23],16)}
// the water's edge on the sea side at s, metres from the middle of the road (or null)
function waterAt(s){const o=at(s),h=heading(s),L=[-cos(h),sin(h)],g=e=>ground(o[0]+L[0]*e,o[1]+L[1]*e);let prev=g(6);for(let e=7;e<320;e+=1.5){const z=g(e);if(z<0&&prev>=0)return e;prev=z}return null}
// an old piling: a weathered post leaning a little, a band of weed at the water
function piling(x,y,h,id){const l=[(hsh(id,1)-.5)*.3,(hsh(1,id)-.5)*.3];K.post([x,y,-3],[x+l[0],y+l[1],h],.16,[.40,.34,.28],6,.14,11);K.post([x+l[0]*.2,y+l[1]*.2,-.1],[x+l[0]*.25,y+l[1]*.25,.35],.175,[.14,.16,.10],6,.17,5)}
// the fishing pier: from the foot of the bluff a hundred metres out on timber piles to a T at its head, lamps along it, a shed with a red roof at the end,
// boats tied up; a timber stair comes down the bluff to it from the turnout, so from the road the lamps, the shed and the stair say what it is
function pier(s){const wE=waterAt(s);if(wE===null)return;const h=heading(s),L=[-cos(h),sin(h)],o=at(s),P=(d,u,z)=>[o[0]+L[0]*d+L[1]*u,o[1]+L[1]*d-L[0]*u,z],dk=2.7,W=1.6,{q,post,box}=K,d0=wE-8,d1=wE+96,PILE=[.36,.31,.26];
 const deck=(da,db,ua,ub)=>{for(let d=da;d<db;d+=.5){const c=[.80,.76,.70].map(v=>v*(.85+.25*hsh(d,s+ua)));q(P(d,ua,dk),P(d,ub,dk),P(d+.46,ub,dk),P(d+.46,ua,dk),c,11,[0,0,1.3,.23]);q(P(d,ub,dk-.25),P(d,ua,dk-.25),P(d+.46,ua,dk-.25),P(d+.46,ub,dk-.25),mul(c,.5),11)}
  for(const u of [ua,ub])q(P(da,u,dk),P(db,u,dk),P(db,u,dk-.3),P(da,u,dk-.3),[.40,.34,.28],11)};
 deck(d0,d1,-W,W);deck(d1,d1+9,-9,9);
 for(let d=d0+1;d<d1+9;d+=3.5)for(const u of d<d1?[-W+.1,W-.1]:[-8.8,-4.4,0,4.4,8.8]){const p=P(d,u,dk);post([p[0],p[1],-3],[p[0],p[1],dk-.2],.16,PILE,6,.15,11);post([p[0],p[1],-.2],[p[0],p[1],.45],.18,[.14,.16,.10],6,.17,5)}
 // the rail along both sides and round the T
 const RW=[.94,.93,.90],rail=(A,B)=>{const n=max(1,round(hypot(B[0]-A[0],B[1]-A[1])/3));for(let i=0;i<=n;i++){const p=lerp(A,B,i/n);post(p,add(p,[0,0,1.1]),.08,RW,4,.07,16)}post(add(A,[0,0,1.1]),add(B,[0,0,1.1]),.08,RW,4,.08,16);post(add(A,[0,0,.6]),add(B,[0,0,.6]),.05,RW,4,.05,16)};
 rail(P(d0+1,-W+.05,dk),P(d1,-W+.05,dk));rail(P(d0+1,W-.05,dk),P(d1,W-.05,dk));rail(P(d1,-8.95,dk),P(d1+8.95,-8.95,dk));rail(P(d1+8.95,-8.95,dk),P(d1+8.95,8.95,dk));rail(P(d1+8.95,8.95,dk),P(d1,8.95,dk));
 // lamps every eighteen metres, alternate sides: a tall post, an arm, a lit globe
 for(let d=d0+10,i=0;d<d1+9;d+=18,i++){const u=(i%2?1:-1)*(W-.05),b=P(d,u,dk),t=add(b,[0,0,5.6]),a=P(d,u*.2,dk+5.6);post(b,t,.11,[.16,.30,.26],6,.08,16);post(t,a,.05,[.16,.30,.26],4,.05,16);post(add(a,[0,0,-.1]),add(a,[0,0,-.6]),.22,[1.9,1.55,1.0],8,.22,19)}
 // the shed on the T: weatherboard, a red roof, its door and a window, a flag on a pole
 {const e=P(d1+4.5,-4.5,dk),F=K.frameAt(e,h-PI/2);box(F,-3.6,-3,0,3.6,3,3.6,[.92,.90,.84],13,1);const R=[.66,.16,.10];
  q(F(-4,-3.5,3.5),F(4,-3.5,3.5),F(4,0,5.2),F(-4,0,5.2),R,12);q(F(4,3.5,3.5),F(-4,3.5,3.5),F(-4,0,5.2),F(4,0,5.2),R,12);for(const v of [-3,3])K.tri(F(-3.6,v,3.6),F(3.6,v,3.6),F(0,v,5.15),[0,0],[1,0],[0,1],[.92,.90,.84],13);
  {const G=K.frameAt(P(d1+3,4.6,dk),h-PI/2);box(G,-2.2,-1.8,0,2.2,1.8,2.8,[.34,.52,.60],13,1);q(G(-2.5,-2.1,2.9),G(2.5,-2.1,2.9),G(2.5,2.1,3.3),G(-2.5,2.1,3.3),[.86,.86,.84],16)}
  box(F,-.6,-3.03,0,.6,-3,2.3,[.22,.36,.44],11);box(F,1.4,-3.03,1.3,2.8,-3,2.4,[.10,.13,.16],7);box(F,-2.8,-3.03,1.3,-1.4,-3,2.4,[.10,.13,.16],7);const fp=P(d1+8,6,dk);post(fp,add(fp,[0,0,8.5]),.06,[.85,.85,.85],6,.04,16);
  const fF=K.frameAt(add(fp,[0,0,7.2]),h);q(fF(0,0,1.2),fF(0,1.8,1.15),fF(0,1.8,.1),fF(0,0,0),[.9,.15,.12],5)}
 // boats tied up at the T, and a skiff along the pier
 for(const [d,u,a,c] of [[d1+4,11.5,0,[.90,.90,.88]],[d1+12.5,3,PI/2,[.22,.40,.58]],[d0+40,W+1.8,.06,[.86,.84,.80]]]){const p=P(d,u,.12),F=K.frameAt(p,h+a);const l=c===undefined?4:(d>d1?6:4.4);
  box(F,-.9,-l/2,0,.9,l/2,.75,c,16);box(F,-.8,-l/2+.2,.5,.8,l/2-.2,.76,[.44,.36,.28],11);K.q(F(-.9,l/2,.75),F(.9,l/2,.75),F(0,l/2+1.4,.85),F(0,l/2+1.4,.85),c,16);if(l>5){box(F,-.7,-.6,.75,.7,1.0,2.0,[.92,.92,.9],16);box(F,-.71,-.4,1.3,.71,.9,1.8,[.12,.15,.18],7)}}
 // the stair down the bluff, from the turnout's edge to the head of the pier: flights on timber legs, a handrail
 {const top=min(cliffRoom(s),wE-12),g0=(()=>{const p=P(top,0,0);return ground(p[0],p[1])})(),z0=g0+.05,run=d0+1-top,n=max(4,Math.ceil((z0-dk)/.19));
  for(let i=0;i<n;i++){const t=i/n,d=top+run*t,zz=mix(z0,dk,t),a=P(d,-.7,zz),b=P(d,.7,zz),c=P(d+run/n,.7,zz),e=P(d+run/n,-.7,zz);q(a,b,c,e,[.60,.50,.40],11);
   if(i%4===0)for(const u of [-.75,.75]){const p=P(d,u,zz),gg=ground(p[0],p[1]);post([p[0],p[1],min(gg,zz)-.5],[p[0],p[1],zz+1],.07,[.46,.40,.34],5,.07,11)}}
  for(const u of [-.75,.75])post(P(top,u,z0+1),P(d0+1,u,dk+1),.06,RW,4,.06,16);
  // the landing at the top, white-railed, and the pier's board on two posts facing the turnout (row 7, its last three quarters)
  for(let d=top-4;d<top;d+=.5)q(P(d,-1.6,z0),P(d,1.6,z0),P(d+.46,1.6,z0),P(d+.46,-1.6,z0),[.74,.70,.64],11);rail(P(top-4,-1.6,z0),P(top,-1.6,z0));rail(P(top-4,1.6,z0),P(top,1.6,z0));
  {const g=P(top-5.5,0,0),gz=ground(g[0],g[1]),B=K.frameAt([g[0],g[1],gz],h);for(const u of [-1.6,1.6])post(B(u,0,-.4),B(u,0,2.4),.07,[.36,.26,.18],5,.07,11);q(B(-1.9,-.04,2.5),B(1.9,-.04,2.5),B(1.9,-.04,1.55),B(-1.9,-.04,1.55),[1,1,1],6,[.252,7*.0625+.002,.998,8*.0625-.002]);q(B(1.9,.04,2.5),B(-1.9,.04,2.5),B(-1.9,.04,1.55),B(1.9,.04,1.55),[1,1,1],6,[.252,7*.0625+.002,.998,8*.0625-.002])}}
}
// ---- set pieces on the coast highway's hill side (each on its pad, road.js PADS) ----
// a frame on the hill side at (s, d): u back along the road, v up the hill away from it, z from the level given
const hillF=(s,d,z)=>{const p=at(s,d);return K.frameAt([p[0],p[1],z],heading(s)+PI/2)};
function gravelPad(P,c0=.2){const z=padLevel(P)+.035,{q4}=K;for(let s=P[0];s<P[1];s+=3)for(let d=P[2];d<P[3];d+=3){const s2=min(P[1],s+3),d2=min(P[3],d+3),A=at(s,d),B=at(s2,d),C=at(s2,d2),D=at(s,d2);
 const col=(a,b)=>[1,clamp(c0+.3*vn(a*.2,b*.2)),.2,1];q4([A[0],A[1],z],[B[0],B[1],z],[C[0],C[1],z],[D[0],D[1],z],[A[0],A[1]],[B[0],B[1]],[C[0],C[1]],[D[0],D[1]],[col(...A),col(...B),col(...C),col(...D)],26,[0,0,1])}}
function wheel(F,u,v,r=.48,w=.3){const e=v>0?1:-1;K.post(F(u,v-e*w,r),F(u,v,r),r,[.06,.06,.06],10,r,5);K.post(F(u,v,r),F(u,v+e*.01,r),r*.55,[.55,.55,.56],8,r*.55,16)}
// a truck seen side on: frame u along its length, v across; cab, bed, wheels. kind 'dump' (orange, the State's) or 'pickup'
function truck(F,c,kind){const {box}=K,L=kind==='dump'?7.4:5.2,W=kind==='dump'?1.25:1.0,cl=kind==='dump'?2.2:1.9;
 box(F,-L/2,-W,.55,L/2,W,.95,[.12,.12,.13],16);box(F,L/2-cl,-W,.95,L/2,W,kind==='dump'?2.9:1.85,c,16);box(F,L/2-cl+.05,-W-.01,1.85,L/2-.15,W+.01,kind==='dump'?2.6:1.75,[.10,.13,.16],7);
 box(F,L/2-.02,-W+.1,1.75,L/2+.01,W-.1,kind==='dump'?2.65:1.75,[.10,.13,.16],7);
 if(kind==='dump'){box(F,-L/2,-W,.95,L/2-cl-.15,W,2.25,c,16);box(F,-L/2+.1,-W+.1,1.9,L/2-cl-.25,W-.1,2.26,[.18,.16,.14],5);box(F,L/2-cl+.3,-.6,2.9,L/2-cl+.7,.6,3.05,[1.6,.7,.1],19)}
 else{box(F,-L/2,-W,.95,L/2-cl,-W+.08,1.35,c,16);box(F,-L/2,W-.08,.95,L/2-cl,W,1.35,c,16);box(F,-L/2,-W,.95,-L/2+.08,W,1.35,c,16);box(F,L/2-cl-.08,-W,.95,L/2-cl,W,1.65,c,16)}
 for(const u of kind==='dump'?[L/2-1.1,-L/2+1.0,-L/2+2.3]:[L/2-.9,-L/2+.95])for(const v of [-W,W])wheel(F,u,v+(v>0?.04:-.04),kind==='dump'?.52:.4,.32)}
// the farm stand, on a gravel lay-by: a timber stand under a tin roof, crates of apples, pumpkins in heaps on straw, its board by the road
function farmStand(){const P=PADS[0],z=padLevel(P),{box,post,q}=K,s=(P[0]+P[1])/2;gravelPad(P,.35);
 const F=hillF(s,P[2]+5.5,z),wood=[.56,.42,.30],tin=[.66,.62,.56];
 box(F,-3,0,0,3,2.6,.18,wood,11,1);box(F,-3,2.4,0,3,2.6,2.5,mul(wood,.9),13,1);for(const u of [-3,3])box(F,u-.1,0,0,u+.1,2.6,2.5,mul(wood,.85),11,1);
 box(F,-2.9,-.1,.18,2.9,.6,.95,wood,11,1);box(F,-3.1,-.15,.95,3.1,.65,1.02,mul(wood,1.1),11,1);for(const u of [-2.9,2.9])post(F(u,-.15,0),F(u,-.15,2.75),.07,mul(wood,.8),6,.07,11);
 q(F(-3.4,-.9,2.85),F(3.4,-.9,2.85),F(3.4,2.8,2.5),F(-3.4,2.8,2.5),tin,16);q(F(3.4,-.9,2.84),F(-3.4,-.9,2.84),F(-3.4,2.8,2.49),F(3.4,2.8,2.49),mul(tin,.6),16);
 // the fascia board: the stand's name painted on it (row 13)
 q(F(-2.6,-.92,2.82),F(2.6,-.92,2.82),F(2.6,-.92,2.2),F(-2.6,-.92,2.2),[1,1,1],6,rowUV(13));
 const APPLE=[[.72,.10,.07],[.80,.62,.14],[.55,.70,.18]];for(let i=0;i<6;i++){const u=-2.5+i*.98;box(F,u,0,1.02,u+.8,.55,1.3,[.70,.58,.40],11,1);box(F,u+.05,.05,1.3,u+.75,.5,1.36,APPLE[i%3],5)}
 for(let i=0;i<4;i++){const u=-2.4+i*1.3;box(F,u,1.6,.18,u+1,2.3,.7,[.70,.58,.40],11,1);box(F,u+.05,1.65,.7,u+.95,2.25,.76,[.95,.45,.08],5)}
 const PUMP=[[.96,.46,.08],[.92,.38,.06],[.98,.56,.12],[.86,.82,.66]];
 for(const [u0,v0,n] of [[-5.2,-1.6,14],[4.8,-1.4,12],[0,-3.2,10],[6.4,1.6,8]]){const b=F(u0,v0,0);box(hillF(s,P[2]+5.5,z),u0-1.4,v0-1,0,u0+1.4,v0+1,.1,[.50,.42,.24],5);
  for(let i=0;i<n;i++){const a=i*2.4,r=.18+.2*hsh(i,u0),e=(i/n)**.6*1.1,c=F(u0+cos(a)*e,v0+sin(a)*e,0);boulder(c[0],c[1],z+.05+r*.7+(i<4&&n>9?.25:0),r,floor(s+i*7+u0*13),PUMP[floor(hsh(i,v0)*4)],5)}}
 for(const [u,v,t] of [[-4.6,1.6,0],[-4.6,1.6,1],[5.6,-.2,0]]){box(F,u-.55,v-.9,t*.5,u+.55,v+.9,t*.5+.5,[.62,.52,.30],5)}
 truck(hillF(s-14,P[2]+6.4,z+.0),[.40,.52,.62],'pickup');
 {const w=pavedAt(P[0]-30);board(P[0]-30,w+2.6,13,3.4,.42,1.5);post(at(P[0]-30,w+2.6-1.5),add(at(P[0]-30,w+2.6-1.5),[0,0,1.5]),.05,TIMB,4,.05,11);post(at(P[0]-30,w+2.6+1.5),add(at(P[0]-30,w+2.6+1.5),[0,0,1.5]),.05,TIMB,4,.05,11)}}
// the ranch on its terrace up the hill: a white farmhouse with its porch, a red barn end-on to the road, a wooden water tank, a windmill, hay
function ranch(){const P=PADS[1],z=padLevel(P),{box,post,q,tri}=K;gravelPad(P,.15);
 // the house: two storeys of white weatherboard, a grey roof, porch on the road side, a brick chimney, windows dark
 {const F=hillF(3872,41,z),W=[.90,.88,.82],R=[.30,.31,.33];box(F,-5,0,-1,5,7.5,6,W,13,1);
  q(F(-5.4,-.5,6),F(5.4,-.5,6),F(5.4,3.75,8.4),F(-5.4,3.75,8.4),R,12);q(F(5.4,8,6),F(-5.4,8,6),F(-5.4,3.75,8.4),F(5.4,3.75,8.4),R,12);
  for(const u of [-5,5])tri(F(u,0,6),F(u,7.5,6),F(u,3.75,8.3),[0,0],[1,0],[0,1],W,13);
  box(F,2.2,4.6,6,3.1,5.5,9.4,[.55,.28,.20],20);
  for(const u of [-3.6,-1.2,1.6,3.8])for(const zz of [1.1,4.0]){if(u===-1.2&&zz===1.1)continue;box(F,u-.55,-.04,zz,u+.55,0,zz+1.45,[.06,.08,.10],7);box(F,u-.65,-.06,zz-.1,u+.65,-.02,zz,[.96,.95,.92],13)}
  box(F,-1.75,-.04,0,-.65,0,2.2,[.30,.18,.12],11);
  box(F,-5,-2.6,-1,5,0,.4,[.62,.58,.52],11,1);for(const u of [-4.8,-2.4,0,2.4,4.8])post(F(u,-2.4,.4),F(u,-2.4,3.1),.08,W,6,.08,13);q(F(-5.2,-2.8,3.1),F(5.2,-2.8,3.1),F(5.2,0,3.6),F(-5.2,0,3.6),R,12);
  post(F(-5.6,-6,0),F(-5.6,-6,4),.15,[.42,.36,.30],6,.12,11)}
 // the barn: end-on to the road, red board and batten, the roof in two pitches, the big doors white-trimmed; hay in the loft door
 {const F=hillF(3906,46,z),B=[.52,.14,.10],T=[.92,.90,.86],R=[.40,.40,.42],w=5.5,L=13;box(F,-w,0,-1,w,L,5,B,13,1);
  const pr=[[-w-.4,4.8],[-w*.55,7.4],[0,8.9],[w*.55,7.4],[w+.4,4.8]];for(let i=0;i<4;i++){const [a,za]=pr[i],[b,zb]=pr[i+1];q(F(a,-.4,za),F(b,-.4,zb),F(b,L+.4,zb),F(a,L+.4,za),R,16)}
  for(const v of [0,L])for(let i=0;i<4;i++){const [a,za]=pr[i],[b,zb]=pr[i+1];const A=[max(-w,min(w,a)),5],Bp=[max(-w,min(w,b)),5];q(F(A[0],v,A[1]),F(Bp[0],v,Bp[1]),F(max(-w,min(w,b)),v,zb-.35),F(max(-w,min(w,a)),v,za-.35),B,13)}
  box(F,-2.2,-.05,0,2.2,0,4.2,mul(B,.8),13);for(const [u0,u1,z0,z1] of [[-2.3,-2.1,0,4.3],[2.1,2.3,0,4.3],[-2.3,2.3,4.1,4.3]])box(F,u0,-.08,z0,u1,-.03,z1,T,5);
  K.post(F(-2.1,-.06,.1),F(2.1,-.06,4.1),.05,T,4,.05,5);K.post(F(2.1,-.06,.1),F(-2.1,-.06,4.1),.05,T,4,.05,5);
  box(F,-1,-.05,5.4,1,0,6.8,[.10,.08,.06],5);box(F,-.9,-.3,5.4,.9,.2,5.9,[.86,.74,.46],5);
  for(let i=0;i<10;i++){const u=w+1.2+(i%3)*1.25,v=1+floor(i/3)*1.0,h=(i>=6?.5:0);box(F,u,v,h,u+1.15,v+.9,h+.5,[.84,.72,.44],5)}}
 // the water tank on its stand, and the windmill that fills it
 {const c=hillF(3860,57,z),b=c(0,0,0);for(const [u,v] of [[-1.2,-1.2],[1.2,-1.2],[1.2,1.2],[-1.2,1.2]])post(c(u,v,0),c(u*.8,v*.8,5.2),.12,[.42,.36,.30],6,.1,11);
  post(c(0,0,5.2),c(0,0,8.2),1.8,[.50,.40,.30],14,1.8,11);post(c(0,0,8.2),c(0,0,9.3),1.9,[.36,.34,.32],14,.1,16)}
 {const c=hillF(3857,47,z);for(const [u,v] of [[-1.3,-1.3],[1.3,-1.3],[1.3,1.3],[-1.3,1.3]])post(c(u,v,0),c(u*.1,v*.1,11),.06,[.72,.72,.70],4,.05,16);
  for(let h=2;h<11;h+=2.5){const r=1.3*(1-h/12.2);for(const [a,b] of [[[-r,-r],[r,-r]],[[r,-r],[r,r]],[[r,r],[-r,r]],[[-r,r],[-r,-r]]])post(c(...a,h),c(...b,h),.03,[.72,.72,.70],4,.03,16)}
  const hub=c(0,-.4,11.2);for(let i=0;i<14;i++){const a=i/14*TAU+.1,o=c(sin(a)*.4,-.45,11.2+cos(a)*.4),e=c(sin(a)*2.1,-.5,11.2+cos(a)*2.1),e2=c(sin(a+.18)*2.1,-.5,11.2+cos(a+.18)*2.1);q(o,e,e2,c(sin(a+.2)*.4,-.45,11.2+cos(a+.2)*.4),[.82,.82,.80],16)}
  K.q(c(0,.3,11.4),c(0,2.6,11.6),c(0,2.6,10.6),c(0,.3,10.9),[.80,.20,.14],16)}
 truck(hillF(3890,35.5,z),[.62,.12,.10],'pickup');
 // the ranch's name over its drive, on a beam between two tall posts (row 14)
 {const s=clearSpot(3880),w=pavedAt(s),F=K.frame(s,w+7.2),Z=sideZ(s,w+7.2,1);const G=(u,v,h)=>{const p=F(u,v);return [p[0],p[1],Z+h]};
  for(const v of [-2.9,2.9])post(G(0,v,-.5),G(0,v,5.2),.13,[.40,.33,.26],6,.12,11);post(G(0,-3.3,4.8),G(0,3.3,4.8),.11,[.40,.33,.26],6,.1,11);
  for(const v of [-1.2,1.2])post(G(0,v,4.75),G(0,v,4.25),.01,[.2,.2,.2],3,.01,16);
  q(G(-.02,2.0,4.25),G(-.02,-2.0,4.25),G(-.02,-2.0,3.75),G(-.02,2.0,3.75),[1,1,1],6,rowUV(14));q(G(.02,-2.0,4.25),G(.02,2.0,4.25),G(.02,2.0,3.75),G(.02,-2.0,3.75),[1,1,1],6,rowUV(14))}}
// the State's road-crew yard: gravel behind a wire fence, an open shed of three bays, the office trailer, orange trucks, the sand pile, K-rail and cones
function crewYard(){const P=PADS[2],z=padLevel(P),{box,post,q}=K,sm_=(P[0]+P[1])/2;gravelPad(P,.4);
 // the fence round it, open at the gate in the middle of the front
 {const ring=[];for(let s=P[0]+1;s<=P[1]-1;s+=3)ring.push([s,P[2]+1]);for(let d=P[2]+4;d<=P[3]-1;d+=3)ring.push([P[1]-1,d]);for(let s=P[1]-4;s>=P[0]+1;s-=3)ring.push([s,P[3]-1]);for(let d=P[3]-4;d>=P[2]+1;d-=3)ring.push([P[0]+1,d]);
  let last=null;for(const [s,d] of ring){const gate=d<P[2]+1.5&&abs(s-sm_)<5;const p=at(s,d);p[2]=z;if(gate){last=null;continue}post(p,add(p,[0,0,2.1]),.04,[.62,.63,.64],5,.04,16);
   if(last){for(const h of [.15,1.05,2.05])post(add(last,[0,0,h]),add(p,[0,0,h]),h>2?.03:.012,[.55,.56,.57],3,h>2?.03:.012,16);
    for(const t of [0,.5])post(add(lerp(last,p,t),[0,0,.15]),add(lerp(last,p,t+.5),[0,0,2.05]),.008,[.48,.50,.52],3,.008,16)}last=p}}
 // the shed at the back: three open bays under a mono-pitch roof of grey metal; a dark back wall, a grader's blade and drums in the bays
 {const F=hillF(sm_,P[3]-9,z),M=[.62,.64,.64];box(F,-15,6,0,15,6.4,5.6,M,16,1);for(const u of [-15,15])box(F,u-.2,0,0,u+.2,6.4,5.6,M,16,1);
  for(const u of [-15,-5,5,15])post(F(u,.1,0),F(u,.1,4.8),.12,[.48,.50,.52],6,.12,16);q(F(-15.5,-.8,4.9),F(15.5,-.8,4.9),F(15.5,6.6,5.8),F(-15.5,6.6,5.8),M,16);q(F(15.5,-.8,4.89),F(-15.5,-.8,4.89),F(-15.5,6.6,5.79),F(15.5,6.6,5.79),mul(M,.4),16);
  for(let i=0;i<6;i++)post(F(-13+i*.75,4.6,0),F(-13+i*.75,4.6,.9),.3,[.10,.28,.52],10,.3,16);truck(K.frameAt(F(0,3,0),heading(sm_)),[.95,.42,.06],'dump')}
 // the office trailer, by the gate
 {const F=hillF(sm_+19,P[2]+8,z+.5);box(F,-5,0,-.5,5,3.4,2.7,[.86,.82,.70],16,1);q(F(-5.1,-.1,2.75),F(5.1,-.1,2.75),F(5.1,3.5,2.75),F(-5.1,3.5,2.75),[.55,.55,.55],16);
  for(const u of [-3.4,-1,3])box(F,u-.6,-.03,1.1,u+.6,0,2.1,[.10,.13,.16],7);box(F,1,-.03,-.5,1.9,0,2.2,[.50,.50,.52],16);box(F,.8,-1.4,-.5,2.1,0,-.2,[.55,.55,.55],16)}
 // a second orange truck at the front; the sand pile; K-rail in stacks; cones
 truck(hillF(sm_-10,P[2]+9,z),[.95,.42,.06],'dump');truck(hillF(sm_+6,P[2]+15,z),[.94,.93,.90],'pickup');
 {const c=hillF(sm_-26,P[3]-10,z)(0,0,0);boulder(c[0],c[1],z-2.6,5.2,8812,[.80,.70,.54],21);const c2=hillF(sm_-26,P[3]-19,z)(0,0,0);boulder(c2[0],c2[1],z-1.6,3.4,8813,[.58,.56,.54],21)}
 {const F=hillF(sm_+22,P[3]-12,z);for(let r=0;r<5;r++)for(let t=0;t<2;t++){const v=r*.85;const Fk=(u,vv,h)=>F(u,v+vv,h+t*.82);box(F,-3,v-.3,t*.82,3,v+.3,t*.82+.25,CONC,8,1);box(F,-3,v-.12,t*.82+.25,3,v+.12,t*.82+.81,CONC,8,1)}}
 for(let i=0;i<9;i++){const c=hillF(sm_-6+i*.6,P[2]+3.2+(i%2)*.5,z)(0,0,0);post(c,add(c,[0,0,.72]),.2,[1.4,.42,.06],8,.025,16);post(add(c,[0,0,.4]),add(c,[0,0,.52]),.1,[.96,.96,.94],8,.08,16);box(K.frameAt(c,0),-.22,-.22,0,.22,.22,.04,[.10,.10,.10],16)}
 // the yard's lamp, and its board at the gate (row 15)
 {const c=hillF(sm_+4,P[2]+3,z)(0,0,0);post(c,add(c,[0,0,8]),.1,[.55,.56,.58],6,.07,16);box(K.frameAt(add(c,[0,0,8]),heading(sm_)),-.25,-1.2,-.15,.25,.1,.05,[.40,.40,.42],16)}
 {const s=sm_-8,d=P[2]+.6,F=hillF(s,d,z),uv=rowUV(15);for(const u of [-1.7,1.7])post(F(u,0,-.4),F(u,0,2.4),.05,[.62,.63,.64],5,.05,16);q(F(-1.9,-.03,2.4),F(1.9,-.03,2.4),F(1.9,-.03,1.5),F(-1.9,-.03,1.5),[1,1,1],6,uv);q(F(1.9,.03,2.4),F(-1.9,.03,2.4),F(-1.9,.03,1.5),F(1.9,.03,1.5),[.5,.5,.5],16)}}
// is (x, y) on one of the pads, or near it
function onPad(x,y,m=3){const [dm,p]=nearM(x,y);if(dm>90)return null;return padAt(p[5],(x-p[0])*p[3]+(y-p[1])*p[4],m)}
function valley(){const keep=seed;seed=19101014;
 try{
  // ---- the coast highway's hill: the fence, the cattle, the scrub, the rock
  K.group({far:520},()=>{const skip=[[5690,6000],[GAS.s-48,GAS.s+48],[PADS[2][0]-4,PADS[2][1]+4],...TURNOUTS.map(([a,b])=>[a-10,b+10])];for(const [s0,,,g] of DRIVES)skip.push(g?[s0-100,s0+100]:[s0-8,s0+8]);
   const runs=[];let a=null;for(let s=SG.hwy+60;s<SG.bay-40;s+=3){const off=skip.some(([p,q])=>s>p&&s<q);if(!off&&a===null)a=s;if((off||s+3>=SG.bay-40)&&a!==null){if(s-a>20)runs.push([a,s]);a=null}}
   for(const [p,q] of runs){fence(p,q,16.5);K.put()}});
  K.group({far:1600},()=>{let i=0;for(const [s,d,n] of [[3450,46,7],[3980,58,5],[4800,50,8],[5150,44,6],[5520,64,9],[6520,46,6],[7200,44,7]]){herd(s,d,n,++i);K.put()}});
  K.group({far:640},()=>{for(let s=SG.junc+60;s<SG.bay+120;s+=5){if(s%60===0)K.put();for(let i=0;i<3;i++){const d=13+rnd()**1.4*130,p=at(s+rnd()*5,d);if(vn(p[0]*.018+3,p[1]*.018)<.46)continue;const z=ground(p[0],p[1]);if(gNear<12||gCo||z<2||onPad(p[0],p[1],6))continue;
    if(rnd()<.85)TREES.shrub(p[0],p[1],z-.1,.8+rnd()**1.5*1.6,'coyote');else{const r=.8+rnd()*1.2;boulder(p[0],p[1],z-r*.45,r,floor(rnd()*9999),SANDROCK,29)}}}});
  // sandstone breaking out where the hill climbs steeply from the road: the cut's face
  K.group({far:1100},()=>{for(let s=SG.lane+40;s<SG.bay;s+=14){for(const e of (s<SG.junc?[-1,1]:[1])){const z=height(s),p=at(s,e*20);if(ground(p[0],p[1])-z<3.6)continue;if(hsh(s,e)<.55)continue;
    for(let k=0;k<4;k++){const d=pavedAt(s)+3.2+k*2.6+hsh(s,k)*2,q=at(s+(hsh(k,s)-.5)*10,e*d),g=ground(q[0],q[1]);if(g-z<1)continue;const r=.9+1.3*hsh(s+k,e);boulder(q[0],q[1],g-r*.5,r,floor(s*3+k),mul(SANDROCK,.8+.3*hsh(k,s)),29)}}if(s%140===0)K.put()}});
  // between the rail and the cliff's edge: fennel and pampas, ice plant's the ground's
  K.group({far:420},()=>{for(let s=SG.hwy;s<SG.bay;s+=7){if(s%70===0)K.put();const room=cliffRoom(s),w=pavedAt(s);if(room<w+3)continue;for(let i=0;i<2;i++){const d=w+1.4+rnd()*(room-w-1.4),p=at(s+rnd()*7,-d),z=ground(p[0],p[1]);if(z<1)continue;
    if(rnd()<.6){const n=3+floor(rnd()*4);for(let j=0;j<n;j++){const u=p[0]+(rnd()-.5)*1.4,v=p[1]+(rnd()-.5)*1.4;tuft(u,v,ground(u,v),1.0+rnd()*.9,rnd()<.5?[.78,.78,.46]:[.95,.82,.55])}}else tuft(p[0],p[1],z,1.6+rnd()*.8,[1.25,1.12,.86])}}});
  // blue gums in groves on the hill side, close to the road: the old windbreaks and ranch-yard trees of the coast highway; alders and willows up Salmon Creek
  K.group({far:1600},()=>{for(const [s0,s1,d0,d1] of [[2660,2760,16,40],[4090,4200,18,46],[4990,5080,16,30],[5590,5660,20,44],[6720,6820,17,36],[7180,7240,18,34]]){
    for(let s=s0;s<s1;s+=7+rnd()*5){const d=d0+rnd()*(d1-d0),p=at(s,d),z=ground(p[0],p[1]);if(gNear<14||gCo)continue;TREES.eucalyptus(p[0],p[1],z,26+rnd()*16)}K.put()}
   {const c=at(CREEK.s),h=heading(CREEK.s),L=[-cos(h),sin(h)],Fw=[sin(h),cos(h)];for(let e=-210;e<-18;e+=9)for(const side of [-1,1]){const o=side*(8+rnd()*7),x=c[0]+L[0]*e+Fw[0]*o,y=c[1]+L[1]*e+Fw[1]*o,z=ground(x,y);if(gNear<12)continue;TREES.bay(x,y,z,7+rnd()*6)}}
   // a lone cypress on the bluff now and then, between the rail and the edge, leaning inland
   for(const s of [3010,3870,4660,5420,6090,6880]){const room=cliffRoom(s),w=pavedAt(s);if(room<w+5)continue;const p=at(s,-(w+3+min(6,room-w-4)*.6)),z=ground(p[0],p[1]);const h=heading(s);TREES.cypress(p[0],p[1],z,9+4*hsh(s,2),[cos(h),-sin(h)])}
   K.put()});
  // the set pieces on the hill side: the farm stand, the ranch, the road-crew yard
  K.group({far:1500},()=>{ranch();K.put()});K.group({far:1100},()=>{farmStand();K.put();crewYard();K.put()});
  // ---- Arroyo Grade: culverts, poison oak
  K.group({far:900},()=>{for(const s of [640,980,1320,1660,1990,2260])culvert(s);K.put()});
  K.group({far:520},()=>{for(let s=SG.lane+20;s<SG.junc-20;s+=6){if(s%60===0)K.put();if(vn(s*.013,4)<.4)continue;for(const e of [-1,1]){if(rnd()<.45)continue;const d=pavedAt(s)+2.5+rnd()**1.6*30,p=at(s+rnd()*6,e*d),z=ground(p[0],p[1]);if(gNear<pavedAt(s)+2)continue;
    shrub(p[0],p[1],z-.08,.45+rnd()*.7,mul(POISON,.8+.4*rnd()),2,8)}}});
  // ---- the North Bay: tules on the shore, pilings, the pier
  K.group({far:900},()=>{for(let s=SG.bay+150;s<SG.fork-20;s+=4){const wE=waterAt(s);if(wE===null||wE>140)continue;if(s%80===0)K.put();
    for(let i=0;i<4;i++){const d=wE-5+rnd()*9,p=at(s+rnd()*4,-d),z=max(-.05,ground(p[0],p[1]));tuft(p[0],p[1],z,.9+rnd()*.9,rnd()<.4?[.80,.68,.44]:[.56,.62,.36])}}});
  K.group({far:1800},()=>{pier(7600);K.put();for(const [s,n] of [[7480,12],[7900,9]]){const wE=waterAt(s);if(wE===null)continue;for(let i=0;i<n;i++){const d=wE+14+i*3.1,o=at(s+(hsh(i,s)-.5)*2,-d);for(const u of [0,2.6])if(hsh(i,u+s)<.8){const p=at(s+u+(hsh(i,s)-.5)*2,-d);piling(p[0],p[1],.4+1.8*hsh(s,i+u),s+i*7+u)}}K.put()}});
  // ---- School Hill: sword ferns at the redwoods' feet
  K.group({far:300},()=>{for(let s=SG.fork+90;s<SG.gates-14;s+=4){if(s%60===0)K.put();for(const e of [-1,1])for(let i=0;i<2;i++){const d=pavedAt(s)+2.2+rnd()**1.3*26,p=at(s+rnd()*4,e*d);const [dc]=nearC(p[0],p[1]);if(dc<pavedAt(s)+1.8||GATES.near(p[0],p[1],8))continue;const z=ground(p[0],p[1]);if(z<28)continue;TREES.fern(p[0],p[1],z,.7+rnd()*.6)}}});
 }finally{seed=keep}}
