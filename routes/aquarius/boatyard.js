// ---------- AQUARIUS: the Boatyards, third pass (w4-boatyards, polish wave 4, 23 Dec 2026) ----------
// mountain.js, garage.js and yard.js build the bones of the place. This makes it a working wooden-boat yard you could smell: Sausalito's Marinship
// shrunk to a rural cove at the foot of Blackwood Pass. Kept rural (docs/polish/done-aquarius.md): timber, rust, tarps and boats, no cranes or containers.
//  - the hard south of Naomi's yard (s -246..-166) and behind her fence (x -48..-58): boats up on stands in rows, antifouling red and blue, two of them
//    under scaffolding and tarps, a boat on a road trailer, a stack of dinghies, a rack of masts, gravel with concrete pads and puddles, weeds
//  - the marine railway: the big shed's rails run across the lane (flush, as old yards have them) and down a slip into the basin, a cradle on them
//  - the basin: the quay's top in timber planks, ladders down its face, cleats, tyre fenders, a foam line along the faces and round the piles, the mud
//    and rock at its head at low tide with a derelict hull lying over on it, a skiff pulled up; the moored boats bob (pieces, day.js); gulls circle and
//    stand on the piles
//  - Naomi's frontage: a bench by the door with a radio on it, her dog asleep in the sun, a stack of tyres, an A-board, a project car under a cover
//  - people at work (the Cove's strangers, people.js ONLOOKERS with yard:1): sanding a hull, two by the travel-lift, one on the float
//  - the slope behind: redwood, Douglas-fir and bay laurel up the hill, so the pass rises forested over the yard
// Its own hash (never the page's rnd()), called last in buildRoad, so nothing else on the page moves. Coordinates are the road's (s, x): x < 0 the yard side.
const BYH=(a,b)=>hsh(a*1.913+37.1,b*.737+19.3);
// the moored boats and the gulls in the air: pieces with a matrix of their own (garage.js PIECES, day.js pieces())
const FLOATS=[
 // [s, x, heading against the road, L, kind, top, anti, extra]: along the float's fingers (as mountain.js had them), at the quay, out on moorings, at the far bank
 [-244,32.9,0,8.5,'sail',0,1,{mast:1,sail:[.16,.26,.42]}],[-206,26.1,PI,9.5,'work',4,0,{}],[-182,32.9,0,7.5,'launch',2,1,{}],[-134,26.1,PI,10,'sail',5,0,{mast:1,sail:[.62,.14,.11]}],
 [-94,32.9,0,8,'sail',1,2,{mast:1,sail:[.30,.44,.38]}],[-54,26.1,PI,8.5,'launch',6,0,{}],
 [-118,16.4,PI,11.5,'work',3,0,{}],[-62,16.6,0,9,'work',0,2,{}],
 [-230,52,.6,9,'sail',0,1,{mast:1}],[-170,58,2.2,10,'sail',2,0,{mast:1,sail:[.20,.22,.26]}],[-110,50,-.4,7.5,'launch',4,1,{}],
 [-196,69.6,PI/2,8,'work',5,0,{}],[-150,69.8,-PI/2,9,'sail',6,1,{mast:1}]];
const GULLS=[[-150,40,14,22,.31],[-60,30,19,30,-.23],[-240,20,24,26,.27]];   // [s, x, height over the water, radius, turn rate]
FLOATS.forEach((b,i)=>PIECES['float'+i]={on:1,M:I});GULLS.forEach((g,i)=>PIECES['gull'+i]={on:1,M:I});
// what stands in the way of somebody on foot outside the shop (people.js blocks(): [s0, s1, x0, x1], x0 > x1)
GA.props.push([-70.5,-68.3,-13.3,-14.0],[-72.0,-70.7,-12.8,-13.9],[-79.4,-77.8,-12.4,-13.6],[-53.0,-52.0,-8.0,-9.0]);
// the boats' and the gulls' places now: called after piecesPlace (story.js) and from the race (world.js has no hook, so drawEnvironment's own clock)
function floatsPlace(t){const on=curS<520;
 FLOATS.forEach((b,i)=>{const P=PIECES['float'+i];P.on=on;if(!on)return;const [s,x,a,L]=b,ph=BYH(i,3)*TAU,w=.9+.35*BYH(i,4),k=8/L;
  P.M=mm(mm(tr(add(at(s,x),[0,0,WZ-height(s)+.05*sin(t*w*.8+ph)*k])),rz(-(heading(s)+a+.03*sin(t*.11+ph)))),mm(rx(.010*k*sin(t*w*.6+ph*1.7)),ry(.028*k*sin(t*w+ph))))});
 GULLS.forEach(([s,x,z,R,om],i)=>{const P=PIECES['gull'+i];P.on=on;if(!on)return;const c=at(s,x),a=t*om+i*2.1,o=[c[0]+R*cos(a),c[1]+R*sin(a),WZ+z+1.5*sin(t*.4+i)];
  P.M=mm(mm(tr(o),rz(a+(om>0?0:-PI))),ry((om>0?-1:1)*.32))})}
// the yard's ground under (s, x): gravel and dirt beyond the slabs, level with the yard where it is flat
function byG(s,x,dz=.035){const p=wp(s,x);p[2]=ground(p[0],p[1])+dz;return p}
// a blue (or green, or grey) tarpaulin over a hull on stands: a ridge on a line of battens over the deck, tied down to the sheer, sagging between the ties
function tarp(F,L,zs,B,col){const n=8,R=zs+1.25,o=[];for(let i=0;i<=n;i++){const v=-L*.42+L*.84*i/n,b=B*.5*max(.25,1-((i/n-.45)/.62)**2)**.5;o.push([v,b])}
 for(let i=0;i<n;i++){const [v0,b0]=o[i],[v1,b1]=o[i+1],sag=-.12;for(const e of [-1,1]){const A=F(e*b0,v0,zs+.05),B_=F(e*b1,v1,zs+.05),C=F(0,v1,R),D=F(0,v0,R),m=F(e*(b0+b1)*.27,(v0+v1)/2,(zs+R)/2+sag);
   const c=mulc(col,.92+.16*BYH(i,e));if(e>0){K.tri(A,B_,m,[0,0],[1,0],[.5,.5],c,5);K.tri(B_,C,m,[0,0],[1,0],[.5,.5],mulc(c,1.04),5);K.tri(C,D,m,[0,0],[1,0],[.5,.5],c,5);K.tri(D,A,m,[0,0],[1,0],[.5,.5],mulc(c,.96),5)}
   else{K.tri(B_,A,m,[0,0],[1,0],[.5,.5],c,5);K.tri(C,B_,m,[0,0],[1,0],[.5,.5],mulc(c,1.04),5);K.tri(D,C,m,[0,0],[1,0],[.5,.5],c,5);K.tri(A,D,m,[0,0],[1,0],[.5,.5],mulc(c,.96),5)}}
  K.post(F(0,v0,R-.02),F(0,v1,R-.02),.03,[.55,.45,.32],4,.03,11)}
 for(let i=0;i<=n;i+=2){const [v,b]=o[i];for(const e of [-1,1])K.post(F(e*b,v,zs+.06),F(e*(b+.3),v,zs-1.1),.008,[.85,.8,.6],3)}}
// scaffolding round a hull: galvanised tubes, two lifts of planks along one side, ladders, braces
function scaffold(F,L,B,z1,side=1){const T=[.58,.60,.60],W=[.62,.50,.34],us=[B*.5+.45,B*.5+1.6],vs=[];for(let v=-L*.46;v<=L*.46+.01;v+=L*.92/3)vs.push(v);
 for(const v of vs)for(const u of us){K.post(F(side*u,v,0),F(side*u,v,z1+1.1),.024,T,5,.024,16);K.box(F,side*u-.12,v-.12,0,side*u+.12,v+.12,.03,[.3,.3,.3],16)}
 for(const z of [z1*.5,z1,z1+1.0])for(const u of us)K.post(F(side*u,vs[0],z),F(side*u,vs[vs.length-1],z),.022,T,5,.022,16);
 for(const z of [z1*.5,z1])for(const v of vs)K.post(F(side*us[0],v,z),F(side*us[1],v,z),.022,T,5,.022,16);
 for(let i=0;i<vs.length-1;i++)K.post(F(side*us[1],vs[i],.05),F(side*us[1],vs[i+1],z1*.5),.02,T,4,.02,16);
 for(const z of [z1*.5,z1])for(let k=0;k<4;k++){const u=us[0]+.05+k*.28;K.box(F,side*u-.12,vs[0]-.1,z+.03,side*u+.12,vs[vs.length-1]+.1,z+.08,mulc(W,.88+.2*BYH(k,z)),11,.5)}
 const lv=vs[0]+.6;for(const u of [us[1]+.05,us[1]+.5])K.post(F(side*u,lv,0),F(side*u,lv,z1+.9),.025,[.70,.62,.50],4,.025,11);for(let z=.3;z<z1+.8;z+=.3)K.post(F(side*(us[1]+.05),lv,z),F(side*(us[1]+.5),lv,z),.018,[.70,.62,.50],4,.018,11)}
// a boat up on stands, on the yard's ground: onStands (mountain.js) with the hull lifted to clear the stands, plus a tarp and scaffolding as asked
function standBoat(s,x,rot,L,o,extra={}){const B=L*.33,D=L*.19;onStands(s,x,rot,L,B,D,o);const g=onG(s,x,rot),lift=o.kind==='sail'?D*.55+.25:.55,zs=lift+D*1.02;
 if(extra.tarp)tarp(g,L,zs,B*1.05,extra.tarp);if(extra.scaf)scaffold(g,L,B,lift+D*.6,extra.scaf);
 if(extra.ladder){const u=B*.5+.6;for(const v of [-.25,.25])K.post(g(u,L*.1+v,0),g(u-.4,L*.1+v,zs+.4),.025,[.72,.70,.66],4,.025,16);for(let k=1;k<9;k++){const t=k/9;K.post(g(u-.4*t,L*.1-.25,(zs+.4)*t),g(u-.4*t,L*.1+.25,(zs+.4)*t),.016,[.72,.70,.66],4,.016,16)}}
 // what's under a boat laid up for the winter: a drip of antifouling, an upturned bucket, scraps of timber
 const P=g(B*.3,-L*.1,.02);stainW(P,.7+.4*BYH(s,x),[.28,.12,.10]);if(BYH(x,s)<.6){K.post(g(-B*.4,L*.2,0),g(-B*.4,L*.2,.32),.15,[.86,.86,.82],8,.12,16)}
 K.box(g,-.2,-L*.35,0,.2,-L*.35+1.4,.06,[.55,.45,.33],11,.5)}
// a stain on the ground at a world point (garage.js stain() takes road metres)
function stainW(o,r,c,k=5){const n=12,P=i=>{const a=TAU*i/n,q=r*(.6+.5*BYH(i,o[0]*3));return [o[0]+cos(a)*q,o[1]+sin(a)*q*.8,o[2]]};for(let i=0;i<n;i++)K.tri(o,P(i),P(i+1),[0,0],[1,0],[1,1],c,k,[0,0,1])}
// a puddle: the basin's water material in a ragged dark pool on the slabs (co.g, co.b low: murky, the yard and the sheds mirrored in it)
function puddle(o,r,el=.6,a=0){const n=14,P=i=>{const t=TAU*i/n,q=r*(.7+.4*BYH(i,o[1]));return [o[0]+cos(t+a)*q,o[1]+sin(t+a)*q*el,o[2]]};for(let i=0;i<n;i++)K.tri(o,P(i),P(i+1),[0,0],[0,0],[0,0],[.05,.25,.45,1],14,[0,0,1])}
// a road trailer with a boat on it, its tongue on a block
function trailerBoat(F,L,o){const G=[.42,.44,.46];for(const e of [-1,1]){K.post(F(e*.7,-L*.45,.55),F(e*.7,L*.5,.55),.06,G,4,.06,16);for(const v of [-.6,.4]){const c=F(e*1.05,v,.36);K.post(add(c,mul(sub(F(e*1.25,v,.36),c),1)),c,.34,[.08,.08,.09],10,.34,16);K.post(F(e*1.0,v,.36),F(e*1.3,v,.36),.18,[.75,.75,.76],8,.18,16)}}
 K.post(F(0,L*.5,.55),F(0,L*.5+1.8,.45),.06,G,4,.06,16);K.box(F,-.25,L*.5+1.5,0,.25,L*.5+2.0,.42,[.55,.45,.33],11,.5);for(const v of [-L*.3,0,L*.3])K.box(F,-.75,v-.1,.5,.75,v+.1,.62,[.20,.20,.22],5);
 const H=(u,v,z)=>F(u,v,z+.58);hull(H,L,L*.36,L*.2,o)}
// a dinghy upside down: a shallow hull, its bottom up
function dinghy(F,L,c){const n=6,B=L*.38;for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n,w=t=>B/2*max(.15,1-((t-.45)/.6)**2)**.5,z=t=>.38+.06*(t-.5)**2;
  for(const e of [-1,1]){const a=F(e*w(t0),(t0-.5)*L,0),b=F(e*w(t1),(t1-.5)*L,0),c2=F(e*w(t1)*.55,(t1-.5)*L,z(t1)),d=F(e*w(t0)*.55,(t0-.5)*L,z(t0));e>0?K.q(a,b,c2,d,c,16):K.q(b,a,d,c2,c,16)}
  K.q(F(-w(t0)*.55,(t0-.5)*L,z(t0)),F(w(t0)*.55,(t0-.5)*L,z(t0)),F(w(t1)*.55,(t1-.5)*L,z(t1)),F(-w(t1)*.55,(t1-.5)*L,z(t1)),mulc(c,.85),16)}}
// a ladder down a quay's face, from its top to below the water
function quayLadder(s,x,zt){const F=K.frameAt(at(s,x),heading(s));for(const v of [-.22,.22])K.post(F(.06,v,WZ-height(s)-1),F(.06,v,zt+.9),.025,[.62,.62,.6],5,.025,16);for(let z=WZ-height(s)-.8;z<zt;z+=.3)K.post(F(.06,-.22,z),F(.06,.22,z),.018,[.6,.6,.58],4,.018,16);
 for(const v of [-.22,.22])K.post(F(.06,v,zt+.9),F(-.5,v,zt+.9),.025,[.62,.62,.6],5,.025,16)}
// a cleat: two horns on a foot; and a tyre hung on a rope as a fender
function cleat(F,u,v,z){K.box(F,u-.06,v-.1,z,u+.06,v+.1,z+.05,[.22,.22,.24],16);K.post(F(u,v-.2,z+.08),F(u,v+.2,z+.08),.025,[.24,.24,.26],5,.025,16)}
function fender(p,n){const t=[p[0],p[1],p[2]-.8];K.post(p,t,.012,[.75,.68,.5],3);const a=add(t,[0,0,-.02]);K.post(add(a,mul(n,.05)),add(a,mul(n,.32)),.33,[.08,.08,.09],10,.33,16)}
// a gull standing: white body, grey back, yellow bill
function gullStand(p,h){const F=K.frameAt(p,h);K.post(F(0,-.16,.16),F(0,.14,.2),.07,[1.25,1.24,1.2],6,.05,5);K.box(F,-.075,-.14,.2,.075,.1,.25,[.55,.58,.62],5);K.post(F(0,.14,.2),F(0,.2,.3),.04,[1.25,1.24,1.2],6,.035,5);K.post(F(0,.22,.3),F(0,.28,.29),.012,[1.4,1.0,.2],4,.006,5);
 for(const u of [-.03,.03])K.post(F(u,0,0),F(u,0,.16),.008,[1.0,.75,.5],3)}
// a dog asleep in the sun, curled on its side (a heeler: blue-grey speckle, tan legs)
function dogAsleep(F){const c=[.34,.36,.40],t=[.62,.42,.24];K.post(F(0,-.32,.16),F(0,.24,.17),.17,c,8,.16,5);K.post(F(.02,.24,.17),F(.12,.46,.12),.1,c,7,.08,5);K.post(F(.12,.46,.12),F(.16,.56,.1),.06,t,6,.035,5);
 for(const [u,v] of [[-.08,.46],[.12,.36]])K.post(F(u+.06,v,.21),F(u+.08,v+.02,.27),.035,c,4,.01,5);for(const [v,u] of [[-.2,.16],[.12,.18]])K.post(F(u-.06,v,.08),F(u+.26,v+.05,.04),.045,t,5,.035,5);K.post(F(-.05,-.42,.1),F(-.3,-.5,.05),.035,c,5,.02,5)}
// a car under a fitted cover: the shape of an old coupé, grey-blue canvas, the wheels showing under its hem
function coveredCar(F){const col=[.36,.42,.50],L=4.3,W=1.7,prof=t=>{const z=t<.12?.55+t*3.2:t<.3?.95:t<.42?.95+(t-.3)*3.6:t<.72?1.38-(t-.42)*.1:t<.9?1.35-(t-.72)*2.2:.96-(t-.9)*3.5;return z},n=12,m=4;
 for(let i=0;i<n;i++)for(let j=0;j<m;j++)for(const e of [-1,1]){const t0=i/n,t1=(i+1)/n,f0=j/m,f1=(j+1)/m,P=(t,f)=>{const z=prof(t)*(1-(1-cos(f*PI/2))*.0),wd=W/2*(.86+.14*sin(f*PI/2)),zz=mix(.2,prof(t),sin(f*PI/2)**.6),ww=wd*(1-.28*(1-cos((1-f)*PI/2))*(zz>1.05?1:0));return F(e*ww*(f<1?1:.94),(t-.5)*L,zz)};
  const a=P(t0,f0),b=P(t1,f0),c=P(t1,f1),d=P(t0,f1),cc=mulc(col,.88+.18*BYH(i,j)+(j===m-1?.06:0));e>0?K.q(a,b,c,d,cc,5):K.q(b,a,d,c,cc,5)}
 for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n;K.q(F(-W/2*.86,(t0-.5)*L,prof(t0)),F(W/2*.86,(t0-.5)*L,prof(t0)),F(W/2*.86,(t1-.5)*L,prof(t1)),F(-W/2*.86,(t1-.5)*L,prof(t1)),mulc(col,1.05+.06*BYH(i,7)),5)}
 for(const v of [-1.35,1.3])for(const e of [-1,1]){const c=F(e*.72,v,.31);K.post(c,F(e*.84,v,.31),.31,[.07,.07,.08],10,.31,16);K.post(F(e*.82,v,.31),F(e*.86,v,.31),.17,[.72,.70,.62],8,.17,16)}
 for(const v of [-1.6,1.6])K.post(F(-W/2-.02,v,.25),F(W/2+.02,v,.25),.01,[.2,.2,.2],3)}
// a bench of old planks on two drums' worth of legs, a radio on it, a coffee can, a crate beside it
function benchOut(F){const W_=[.52,.40,.28];for(const v of [-.8,.8])K.box(F,-.22,v-.05,0,.22,v+.05,.44,mulc(W_,.8),11,.5);K.box(F,-.25,-1.0,.44,.25,1.0,.5,W_,11,.5);for(const v of [-.8,.8])K.box(F,.2,v-.05,.44,.26,v+.05,.95,mulc(W_,.8),11,.5);K.box(F,.2,-1.0,.62,.25,1.0,.92,W_,11,.5);
 // the radio: a silver boom-box with two speakers and its handle, playing (people.js: a stranger's chatter is all it has, no sound)
 K.box(F,-.16,.1,.5,.06,.56,.72,[.62,.63,.66],16);for(const v of [.2,.46]){K.post(F(-.165,v,.6),F(-.17,v,.6),.07,[.12,.12,.13],10,.07,16)}K.post(F(-.04,.14,.76),F(-.04,.52,.76),.012,[.4,.4,.42],4,.012,16);
 K.post(F(-.08,-.6,.5),F(-.08,-.6,.64),.06,[.7,.12,.1],8,.06,16);K.box(F,-.3,1.15,0,.25,1.6,.36,[.6,.5,.36],11,.5)}
// an A-board: chalk on black, in the sign atlas's row 18
function aBoard(F){for(const e of [-1,1]){const t=e*.28;K.q(F(-.32,0,.9),F(.32,0,.9),F(.32,t,0),F(-.32,t,0),[.14,.14,.15],5);const a=F(-.27,t*.06,.84),b=F(.27,t*.06,.84),c=F(.27,t*.85,.12),d=F(-.27,t*.85,.12);e>0?K.q(b,a,d,c,[1,1,1],6,tileUV(18,0)):K.q(a,b,c,d,[1,1,1],6,tileUV(18,0))}}
function boatyardLife(){
 const {q,post,box}=K;if(typeof shopLife==='function')shopLife();yardPaint();   // shopLife: garage-dress.js (the garage-interior specialist's)
 // ===== the hard south of the yard (s -246..-166): rows of boats on stands, a travel-lift's track, gravel and pads =====
 K.group({to:420,far:1300},()=>{
  // gravel over it all, darker in the wheel ruts; concrete pads under the two rows
  for(let s=-244;s<-162;s+=4)for(let x=-12;x>-46;x-=4){const P=(ss,xx)=>{const p=wp(ss,xx);p[2]=max(ground(p[0],p[1]),p[2]-.02)+.035;return p},rut=abs(x+28)<3?.82:1;
   q(P(s,x-4),P(s+4,x-4),P(s+4,x),P(s,x),[.74,.70,.62].map(c=>c*(.82+.24*BYH(s,x))*rut),21,[s*.3,x*.3,(s+4)*.3,(x-4)*.3],[0,0,1])}
  for(const xc of [-20,-36])for(let s=-244;s<-168;s+=6){const z=.045+.004*BYH(s,xc),g=.40+.05*BYH(s,xc+1);q(wp(s,xc+5,z),wp(s+5.8,xc+5,z),wp(s+5.8,xc-5,z),wp(s,xc-5,z),[g,g*.98,g*.93],5,[0,0,1,1],[0,0,1])}
  K.put();
  // the boats: across the road, bows to the lane; sail with masts stepped, work boats, a launch; two under tarps and scaffolding
  const R=[[-240,-20,10,{kind:'sail',top:BOATC[0],anti:ANTI[0],mast:1},{}],[-227,-20,12,{kind:'work',top:BOATC[3],anti:ANTI[2],cabin:WHITE},{scaf:1}],[-214,-20,9,{kind:'sail',top:BOATC[5],anti:ANTI[1],mast:1},{tarp:[.14,.30,.62]}],
   [-202,-20,8,{kind:'launch',top:BOATC[2],anti:ANTI[0]},{}],[-190,-20,11,{kind:'sail',top:BOATC[1],anti:ANTI[0],mast:1,sail:[.62,.14,.11]},{ladder:1}],[-177,-20,9.5,{kind:'work',top:BOATC[4],anti:ANTI[1],cabin:[.92,.88,.78]},{}],
   [-238,-36,11,{kind:'sail',top:BOATC[6],anti:ANTI[0],mast:1},{tarp:[.20,.36,.24]}],[-224,-36,8.5,{kind:'launch',top:BOATC[0],anti:ANTI[1]},{}],[-210,-36,12,{kind:'sail',top:BOATC[2],anti:ANTI[0],mast:1},{scaf:-1,ladder:1}],
   [-196,-36,9,{kind:'work',top:BOATC[5],anti:ANTI[0],cabin:[.86,.80,.66]},{tarp:[.52,.54,.56]}],[-182,-36,10,{kind:'sail',top:BOATC[3],anti:ANTI[1],mast:1},{}]];
  for(const [s,x,L,o,ex] of R){standBoat(s,x,PI/2+.05*(BYH(s,1)-.5),L,o,ex);K.put()}
  // puddles in the ruts, weeds round the pads and along the lane, an old tyre half sunk at the edge
  for(const [s,x,r] of [[-236,-28.4,1.4],[-221,-27.6,.9],[-205,-28.8,1.7],[-188,-28,1.1],[-171,-27.4,.8],[-243,-13.6,1.2]])puddle(byG(s,x,.05),r,.55,BYH(s,x)*3);
  for(let i=0;i<90;i++){const s=-248+BYH(i,1)*84,x=-12-BYH(i,2)*34;if(abs(x+20)<5.2||abs(x+36)<5.2?BYH(i,3)<.75:BYH(i,3)<.4)continue;const p=byG(s,x,0);tuft(p[0],p[1],p[2],.3+BYH(i,4)*.5,mul(GOLD[i%4],.7+.3*BYH(i,5)))}
  K.put();
 });
 // ===== behind Naomi's fence (x -48..-58, s -158..-88): more boats laid up, their masts over the planks; then the trees =====
 K.group({to:300,far:1300},()=>{
  for(let s=-160;s<-84;s+=4)for(let x=-45.2;x>-60;x-=3.7){const P=(ss,xx)=>byG(ss,xx,.035);q(P(s,x-3.7),P(s+4,x-3.7),P(s+4,x),P(s,x),[.72,.68,.60].map(c=>c*(.8+.26*BYH(s,x))),21,[s*.3,x*.3,(s+4)*.3,(x-3.7)*.3],[0,0,1])}
  for(const [s,L,o,ex] of [[-155,10,{kind:'sail',top:BOATC[5],anti:ANTI[1],mast:1},{}],[-142,11.5,{kind:'work',top:BOATC[4],anti:ANTI[0],cabin:WHITE},{tarp:[.14,.30,.62]}],[-130.5,9,{kind:'sail',top:BOATC[3],anti:ANTI[0],mast:1},{}],
   [-103,12,{kind:'sail',top:BOATC[0],anti:ANTI[1],mast:1,sail:[.16,.26,.42]},{scaf:1}],[-90,8,{kind:'launch',top:BOATC[6],anti:ANTI[2]},{}]]){standBoat(s,-52,PI/2+.06*(BYH(s,2)-.5),L,o,ex);K.put()}
  for(let i=0;i<40;i++){const s=-160+BYH(i,11)*76,x=-45.4-BYH(i,12)*13,p=byG(s,x,0);tuft(p[0],p[1],p[2],.35+BYH(i,13)*.6,mul(GOLD[i%4],.75+.3*BYH(i,14)))}
  K.put();
 });
 // ===== the north end of the yard, past the van (s -40..16, x -24..-44): a boat on a trailer, a stack of dinghies, the project car =====
 K.group({to:300,far:900},()=>{
  {const F=Fr(-37.5,-27.5,0,.03);coveredCar(F)}
  {const F=Fr(-25,-39.2,PI/2,.03);trailerBoat(F,7.5,{kind:'launch',top:BOATC[1],anti:ANTI[0],cabin:[.86,.82,.70]})}
  {const F=Fr(8.5,-30.2,PI/2+.1,.03);for(const v of [-1.3,1.3])for(const u of [-.9,.9])post(F(u,v,0),F(u,v,1.9),.05,[.44,.36,.28],5,.05,11);for(let k=0;k<4;k++){box(F,-1.0,-1.5,.3+k*.45,1.0,1.5,.36+k*.45,[.44,.36,.28],11,.5);
   const G=K.frameAt(F(0,0,.36+k*.45),heading(8.5)+PI/2+.1+(BYH(k,4)-.5)*.1);dinghy(G,3.1,[[.90,.88,.82],[.62,.14,.11],[.20,.36,.30],[.86,.80,.36]][k])}}
  K.put();
 });
 // ===== Naomi's frontage: the bench and the radio, the dog, a stack of tyres, the A-board =====
 K.group({to:300,far:500},()=>{
  benchOut(Fr(-69.4,-13.62,PI,.03));
  dogAsleep(Fr(-71.3,-13.3,1.9,.03));
  {const p=wp(-78.6,-13.0,.03);for(let k=0;k<5;k++)post([p[0]+(BYH(k,1)-.5)*.1,p[1]+(BYH(k,2)-.5)*.1,p[2]+k*.23],[p[0],p[1],p[2]+k*.23+.22],.32,[.08,.08,.09],12,.32,16);post(add(p,[0,0,1.16]),add(p,[0,0,1.18]),.2,[.09,.09,.10],10,.2,16)}
  aBoard(Fr(-52.5,-8.5,PI/2+.35,.03));
  // geraniums in a half barrel by the small door
  {const p=wp(-56.2,-13.2,.03);post(p,add(p,[0,0,.5]),.34,[.46,.32,.20],10,.38,11);for(let k=0;k<9;k++){const a=k*2.4,o=add(p,[cos(a)*.15,sin(a)*.15,.52]);bough(o,a,.35,.8,BYH(k,9),FL(k%2?1:0,1),k%3?[.55,.8,.42]:[1.4,.35,.32])}}
  K.put();
 });
 // ===== the marine railway: two rails out of the big shed, across the lane flush with it, over the quay and down the slip into the basin; a cradle on them =====
 K.group({to:420,far:900},()=>{
  const sR=-270,RL=[.30,.27,.25];
  for(const v of [-1.6,1.6]){for(let x=-8;x<13.4;x+=3){const a=wp(sR+v,x,.012),b=wp(sR+v,min(x+3,13.4),.012);post(a,b,.05,RL,4,.05,16)}
   const a=wp(sR+v,13.6,.04),b=wp(sR+v,42,WZ-height(sR)-2.6);post(a,b,.06,RL,4,.06,16)}
  for(let x=13.8;x<42;x+=1.2){const z=.04-(x-13.6)/28.4*(height(sR)-WZ+2.6);box(Fr(sR,x,0,z-.1),-.12,-2.3,-.1,.12,2.3,.02,[.26,.22,.18],11,.5)}
  // the cradle: a steel carriage on the rails just above the water, with a timber bed and side arms, empty, waiting
  {const x=22,z=.04-(x-13.6)/28.4*(height(sR)-WZ+2.6),F=Fr(sR,x,0,z),Gs=[.48,.30,.22];box(F,-2.6,-2.0,.05,2.6,2.0,.3,Gs,16);for(const e of [-1,1]){box(F,-2.4,e*1.6-.15,.3,2.4,e*1.6+.15,.6,[.44,.36,.28],11,.5);for(const u of [-1.6,1.6])post(F(u,e*1.9,.3),F(u,e*1.4,2.6),.09,Gs,5,.07,16)}
   for(const u of [-2.3,2.3])for(const v of [-1.6,1.6])post(F(u,v,.05),F(u,v,-.2),.2,[.2,.2,.2],8,.2,16)}
  K.put();
 });
 // ===== the basin: the quay's top in planks, ladders, cleats, fenders, the foam along its faces and round the piles; its head at low tide =====
 K.group({to:400,far:900},()=>{
  const zq=.05;
  // planking over the old concrete of the quay (x 7.3..13.6): grey weathered boards across it, a few replaced in yellower wood, and a kerb log along the edge
  for(let s=-296;s<16;s+=.9){if(s>-274&&s<-266)continue;const c=mulc([.56,.52,.46],.82+.3*BYH(s,1)),cc=BYH(s,2)<.07?[.74,.62,.42]:c;q(wp(s,13.4,zq),wp(s+.86,13.4,zq),wp(s+.86,7.6,zq),wp(s,7.6,zq),cc,11,[0,s,1,s+.86],[0,0,1])}
  for(let s=-296;s<16;s+=4){const t=min(s+4,16);if(s>-275&&s<-266)continue;post(wp(s,7.45,zq+.05),wp(t,7.45,zq+.05),.1,[.38,.32,.26],4,.1,11)}
  K.put();
  for(let s=-280;s<12;s+=34)quayLadder(s,13.62,zq);
  for(let s=-290;s<14;s+=7.5){if(s>-275&&s<-266)continue;const F=Fr(s,12.9,0,0);cleat(F,0,0,zq+.04)}
  for(let s=-288;s<12;s+=5.5){if(s>-276&&s<-265||BYH(s,5)<.3)continue;const p=wp(s,13.75,zq-.1);fender(p,unit(sub(wp(s,14.5),wp(s,13.6))))}
  K.put();
  // foam: a broken line of scum along the quay's face, the far bank's face and round the piles (the bay material near its edge: co.r high, foamy)
  const foam=(a,b)=>{const d=sub(b,a),l=hypot(d[0],d[1]),n=[-d[1]/l,d[0]/l,0];for(let k=0;k<l;k+=3){const p=add(a,mul(d,k/l)),r=add(a,mul(d,min(1,(k+3)/l)));const w=.45+.5*BYH(p[0],p[1]);
   K.q4(add(p,[0,0,.035]),add(r,[0,0,.035]),add(add(r,mul(n,w)),[0,0,.035]),add(add(p,mul(n,w)),[0,0,.035]),[0,0],[0,0],[0,0],[0,0],[[.5,.5,1,1],[.5,.5,1,1],[.46,.5,1,1],[.46,.5,1,1]],14,[0,0,1])}};
  const W0=(s,x)=>{const p=at(s,x);p[2]=WZ;return p};
  foam(W0(-292,13.65),W0(16,13.65));foam(W0(-100,73.9),W0(-282,73.9));foam(W0(-262,23.05),W0(-30,23.05));foam(W0(-30,19.95),W0(-262,19.95));
  for(const s of [-240,-200,-160,-120,-80])for(const x of [23,29.5,36]){const c=W0(s-.7,x);for(let k=0;k<8;k++){const a=k*TAU/8,b=(k+1)*TAU/8,r0=.2,r1=.55+.25*BYH(s+k,x);
   K.q4(add(c,[cos(a)*r0,sin(a)*r0,.035]),add(c,[cos(b)*r0,sin(b)*r0,.035]),add(c,[cos(b)*r1,sin(b)*r1,.035]),add(c,[cos(a)*r1,sin(a)*r1,.035]),[0,0],[0,0],[0,0],[0,0],[[.5,.5,1,1],[.5,.5,1,1],[.42,.5,1,1],[.42,.5,1,1]],14,[0,0,1])}}
  K.put();
  // the head of the basin at low tide: mud and shingle running down from the bank to the water, rocks with weed on them, a derelict hull on her side, a skiff
  {const s0=-292;for(let s=s0-5;s<s0+11;s+=2)for(let x=36;x<74;x+=3){const P=(ss,xx)=>{const p=at(ss,xx),g=ground(p[0],p[1]),t=sm(s0-5,s0+11,ss);p[2]=max(g+.04,WZ+.02+.7*(1-t)**1.6+.12*BYH(ss,xx));return p};
    q(P(s,x+3),P(s+2,x+3),P(s+2,x),P(s,x),mulc([.30,.27,.22],.8+.3*BYH(s,x)),21,[s*.4,x*.4,(s+2)*.4,(x+3)*.4],[0,0,1])}
   for(let i=0;i<26;i++){const s=s0-3+BYH(i,21)*13,x=38+BYH(i,22)*34,p=at(s,x),r=.25+BYH(i,23)**2*.8;boulder(p[0],p[1],WZ-.1+.25*BYH(i,24),r,i*31+7,BYH(i,25)<.5?[.36,.38,.30]:[.52,.50,.44])}
   // the derelict: a wooden launch lying over on the mud, her paint long gone, her ribs showing at the stern
   {const p=at(s0+4,58),G=K.frameAt([p[0],p[1],WZ+.35],heading(s0)+1.2),F=(u,v,z)=>{const c=cos(1.05),sn=sin(1.05);return G(u*c-z*sn,v,u*sn+z*c)};hull(F,8.5,2.7,1.5,{kind:'launch',top:[.46,.44,.40],anti:[.30,.24,.20],cabin:[.40,.34,.28]})
    for(let k=0;k<6;k++){const v=-3.6+k*.45;post(F(-1.2,v,.2),F(-1.4,v,1.4),.05,[.30,.24,.20],4,.04,11)}}
   {const p=at(s0+1,44),F=K.frameAt([p[0],p[1],WZ+.55],heading(s0)+.4);dinghy((u,v,z)=>F(u,v,.42-z),3.3,[.86,.84,.78])}}
  K.put();
  // gulls on the piles and the bollards; a life-ring on a post at the float's foot
  for(const [s,x,w] of [[-200,23,'p'],[-160,36,'p'],[-80,29.5,'p'],[-220,12.6,'q'],[-130,73.6,'b']]){const p=at(w==='p'?s-.7:s,x);p[2]=w==='p'?WZ+1.57:w==='q'?height(s)+.62:height(s)+.06;gullStand(p,BYH(s,x)*TAU)}
  {const F=Fr(-152,13.2,0,0);post(F(0,0,0),F(0,0,1.6),.05,[.86,.86,.84],6,.05,16);post(F(-.04,0,1.2),F(-.05,0,1.21),.34,[1.5,.35,.2],12,.34,16);post(F(-.06,0,1.2),F(-.07,0,1.21),.22,[.1,.1,.1],12,.22,16)}
  K.put();
 });
 // ===== the moored boats and the gulls in the air: pieces (they move) =====
 FLOATS.forEach(([s,x,a,L,kind,ti,ai,ex],i)=>K.group({hide:()=>true,piece:'float'+i,far:1e9},()=>{const D=1.6*L/9,F=K.frameAt([0,0,-D*(kind==='sail'?.72:.48)],0);
  hull(F,L,L*.34,D,{kind,top:BOATC[ti],anti:ANTI[ai],...ex});
  // her fenders over the side toward the float, a dinghy towed astern on the moorings
  if(abs(x-29.5)<4||x<20)for(const v of [-L*.25,0,L*.25]){const e=x<29.5?1:-1;K.post(F(e*L*.17,v,D*1.05),F(e*L*.175,v,D*.62),.09,[.9,.9,.88],8,.09,16)}}));
 GULLS.forEach((g,i)=>K.group({hide:()=>true,piece:'gull'+i,far:1e9},()=>{const F=K.frameAt([0,0,0],0),Wc=[.62,.64,.68];K.post(F(0,-.2,0),F(0,.22,.02),.06,[1.25,1.24,1.2],6,.04,5);
  for(const e of [-1,1]){K.q(F(0,-.05,.02),F(0,.12,.03),F(e*.42,.06,.12),F(e*.38,-.06,.1),Wc,5,[0,0,1,1],[0,0,1]);K.q(F(e*.42,.06,.12),F(e*.38,-.06,.1),F(e*.78,-.1,.06),F(e*.8,-.02,.07),Wc,5,[0,0,1,1],[0,0,1]);K.q(F(e*.78,-.1,.06),F(e*.8,-.02,.07),F(e*.86,-.08,.05),F(e*.85,-.12,.05),[.12,.12,.13],5,[0,0,1,1],[0,0,1])}}));
 // ===== the people at work (the Cove's strangers, drawn while the player is in the yard: people.js) =====
 for(const [s,x,turn,look,z] of [[-222.4,-18.5,0,2,0],[-221.6,-16.4,PI,4,0],[-207,-36,PI*.5,0,1.48],[-121,21.6,PI*.5,3,'f'],[-534,21.5,PI*.5,1,0],[-537,22.6,-PI*.3,5,0]])
  ONLOOKERS.push({p:at(s,x,z==='f'?WZ+.45-height(s):z),h:heading(s)+turn,who:FOLK[look%10],ph:BYH(s,7),clip:BYH(s,9)<.5?'talk':'stand',yard:1});
 // ===== the slope behind: the pass's forest coming down to the yard: redwoods, Douglas-firs, bay laurel; blue gums at the foot =====
 K.group({far:1500},()=>{let n=0;
  for(let s=-330;s<520;s+=9)for(const e of [-1,1]){const side=e<0;if(!side&&s<60)continue;const tries=side?3:2;
   for(let k=0;k<tries;k++){const x=e*(side&&s<40?66+BYH(s,k+1)**1.2*130:18+BYH(s,k+1)**1.3*110),u=s+BYH(s,k+3)*9,p=at(u,x),z=ground(p[0],p[1]);if(gNear<abs(x)*.75||gNear<14||gFlat<8||waterD(p[0],p[1])<10||kept(u,x))continue;
    const r=BYH(u,x),h=24+BYH(x,u)*26;if(s>40&&s<560&&z+h>height(u)+(topAt(u,e)<30?topAt(u,e):99))continue;
    if(r<.42)redwood(p[0],p[1],z-.3,h,.5+BYH(u,7)*.8,{lod:1});else if(r<.78&&typeof TREES!=='undefined')TREES.fir(p[0],p[1],z-.3,h*.7,{lod:1});else if(typeof TREES!=='undefined')TREES.bay(p[0],p[1],z-.2,7+BYH(u,8)*5);
    if(++n%6===0)K.put()}}
  K.put()});
}
// ===== paint and weeds on the yard (w4-boatyards): a yellow keep-clear hatch in front of the roll-up door, white bays for customers' bikes along the
// apron, and weeds where nothing drives: along the shop's wall, the fence, the shed's foot =====
function yardPaint(){const {q}=K,Y=[1.05,.80,.16],W=[.92,.92,.88],d=GA.door,x0=-7.9,x1=-13.5;
 K.group({to:500,far:300,flat:1},()=>{
  const P=(s,x)=>{const p=wp(s,x);p[2]=max(ground(p[0],p[1])-p[2],.024)+p[2]+.012;return p},strip=(a,b,c,e,col)=>q(P(a,b),P(c,b),P(c,e),P(a,e),col,5,[0,0,1,1],[0,0,1]);
  // the box's outline and its diagonals (worn: a few missing)
  for(const [a,b,c,e] of [[d-2.4,x0,d+2.4,x0-.12],[d-2.4,x1+.12,d+2.4,x1],[d-2.4,x0,d-2.28,x1],[d+2.28,x0,d+2.4,x1]])strip(a,b,c,e,Y);
  for(let i=0;i<9;i++){if(RURAL.h1(i,5)<.15)continue;const s=d-2.4+i*.6;for(let k=0;k<8;k++){const t0=k/8,t1=(k+1)/8,xa=mix(x0,x1,t0),xb=mix(x0,x1,t1),sa=s+t0*1.4,sb=s+t1*1.4;if(sb>d+2.4||RURAL.h1(i,k)<.12)continue;
   q(P(sa,xa),P(sa+.16,xa),P(sb+.16,xb),P(sb,xb),Y,5,[0,0,1,1],[0,0,1])}}
  // bays for bikes: white lines across the apron by the side door
  for(let s=-53;s<-42;s+=2.2)strip(s,-7.9,s+.1,-12.2,W);strip(-53,-12.1,-42.9,-12.2,W);
 });
 K.group({to:500,far:200},()=>{const weed=(s,x)=>{const p=wp(s,x),z=ground(p[0],p[1])+.03;tuft(p[0],p[1],z,.3+RURAL.h1(s,x)*.35,[.95+.2*RURAL.h1(x,s),1.0,.7])};
  for(let s=GA.s[0]+.3;s<GA.s[1];s+=.7){if(abs(s-GA.door)<2.6||abs(s-GA.pdoor)<.8||RURAL.h1(s,1)<.35)continue;weed(s,GA.x[0]+.25)}
  for(let s=-159;s<-4;s+=.9){if(s>-84&&s<-46||RURAL.h1(s,2)<.4)continue;weed(s,-44.2+RURAL.h1(s,3)*.3)}
  for(let s=-291;s<-249;s+=.8)if(RURAL.h1(s,4)>.45)weed(s,-39.6-RURAL.h1(s,5)*.4);
 })}
