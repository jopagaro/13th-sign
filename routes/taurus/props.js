// ---------- TAURUS: the party and the props (owner: vineyard-table; started by w4-vineyard 23 Dec and handed over).
// Everything that is set dressing at Sterling Vineyard:
//  - the long table under the two oaks (prTable, called from places.js yard()): a plank top on trestles, mismatched wooden chairs, and a twelfth and an end chair;
//  - the party on it and round it (stParty, called from sterling() and stShared()): the cloth with its drop and folds, the runner, a place laid at every chair,
//    glasses, bottles with the bull, a decanter, bread, cheese, the ham at Grant's end, peaches, grapes, hurricane lamps, jars of flowers, the strings of lights,
//    Coralie's lemon cake (from her call on the radio), the canopy with the serving table, the barrel bar and the barrel tables, hay bales, the band's corner
//    with nobody in it, the dog asleep on the house's loggia;
//  - Taurus only (stStart): the start line, the working props round the estate (picking lugs and bins at the rows, the orchard ladder, the hose reel, crates,
//    the hand-painted sign at the drive), Hank's grape trailer (prTrailer, from places.js hankTractor()), the carburettor in Miss Sinclair's box (a piece).
// All placed by hand or from hsh(); nothing here calls the page's rnd(), so nothing else on the page moves. Shared helpers and ST are in sterling.js.
// Solid things go in YCLUT (people.js keeps the walkers out of them).

const PRC={
 LINEN:[.99,.975,.93],DROP:[.95,.93,.88],RUNNER:[.84,.77,.62],
 OAK:[.86,.66,.44],WALNUT:[.52,.37,.25],SAGE:[.64,.72,.60],CREAM:[.93,.90,.80],BLACK:[.22,.21,.20],TEAK:[.72,.65,.56],BLUE:[.46,.56,.66],RUSH:[.82,.68,.42],
 GLASS:[.78,.86,.88],WINE:[.36,.05,.10],BOTTLE:[.16,.24,.16],PLATE:[.99,.98,.95],RIM:[.86,.88,.90],CHARGER:[.72,.56,.36],SILVER:[.82,.83,.86],
 CRUST:[.84,.56,.30],CRUMB:[.98,.90,.72],CHEESE:[1.0,.88,.52],GRAPE:[.40,.16,.32],GREEN:[.76,.82,.40],FLAME:[1.9,1.5,.75],WAX:[.98,.95,.86],
 BULB:[1.3,1.0,.62],CANVAS:[.98,.95,.88],HAY:[.86,.70,.40],DOG:[.90,.66,.38]};
const prPal=[PRC.OAK,PRC.WALNUT,PRC.SAGE,PRC.CREAM,PRC.BLACK,PRC.TEAK,PRC.BLUE];
// ---- small shapes ----
// a flat disc facing up (or down), centre c
function prCap(c,r,col,k=5,n=14,down=false){for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,A=add(c,[cos(a)*r,sin(a)*r,0]),B=add(c,[cos(b)*r,sin(b)*r,0]);down?K.tri(c,A,B,[.5,.5],[1,0],[0,1],col,k,[0,0,-1]):K.tri(c,B,A,[.5,.5],[1,0],[0,1],col,k,[0,0,1])}}
// a flat ring (annulus) facing up
function prRing(c,r0,r1,col,k=5,n=18){for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU;K.q(add(c,[cos(a)*r0,sin(a)*r0,0]),add(c,[cos(b)*r0,sin(b)*r0,0]),add(c,[cos(b)*r1,sin(b)*r1,0]),add(c,[cos(a)*r1,sin(a)*r1,0]),col,k,[0,0,1,1],[0,0,1])}}
// a turned profile: [[z, r], ...] from the bottom up, round a vertical axis at p; capped at the top if cap is a colour
function prLathe(p,prof,col,k=5,n=12,cap){for(let i=0;i<prof.length-1;i++){const [z0,r0]=prof[i],[z1,r1]=prof[i+1];if(r0<.0005&&r1<.0005)continue;K.post(add(p,[0,0,z0]),add(p,[0,0,z1]),max(r0,.0005),col,n,max(r1,.0005),k)}
 if(cap){const [z,r]=prof[prof.length-1];if(r>.001)prCap(add(p,[0,0,z]),r,cap,k,n)}}
// a little ball (grapes, olives, figs, bulbs)
function prBall(c,r,col,k=5,n=6){K.post(add(c,[0,0,-r]),add(c,[0,0,-r*.45]),r*.12,col,n,r*.9,k);K.post(add(c,[0,0,-r*.45]),add(c,[0,0,r*.45]),r*.9,col,n,r*.9,k);K.post(add(c,[0,0,r*.45]),add(c,[0,0,r]),r*.9,col,n,r*.12,k)}
// a bunch of grapes lying on its side from c along direction a, about L long
function prBunch(c,a,L,col,k=16,r=.0115){const d=[cos(a),sin(a)],n=max(8,round(L*150));for(let i=0;i<n;i++){const t=hsh(i,c[0]*7.1),w=(1-t*.75)*L*.32,o=(hsh(c[1],i*3.3)-.5)*2*w,
 z=r+(1-abs(o)/(w+.001))*r*1.3*hsh(i,2.2),p=add(c,[d[0]*t*L-d[1]*o,d[1]*t*L+d[0]*o,z]);prBall(p,r*(.9+.25*hsh(i,5.5)),mulc(col,.82+.3*hsh(i,9.1)),k,5)}
 K.post(add(c,[-d[0]*.01,-d[1]*.01,r*1.6]),add(c,[-d[0]*.05,-d[1]*.05,r*2.4]),.0035,[.42,.36,.22],4)}
// a box turned by a about its own middle, standing at p
function prBoxAt(p,a,hu,hv,z0,z1,col,k=5,um=0){K.box(K.frameAt(p,a),-hu,-hv,z0,hu,hv,z1,col,k,um)}
// ---- chairs: four kinds and Grant's carver, all with the seat's top at .47 (the people's sit pose). F: u right, v the way the sitter faces, z up ----
function prChair(F,kind,c){const {box,post}=K,leg=(u,v,z1,r=.017)=>post(F(u,v,0),F(u,v,z1),r,c,5,r*.9,kind===2?5:11);
 if(kind===0){ // ladder-back with a rush seat
  for(const u of [-.19,.19]){leg(u,.18,.45);post(F(u,-.19,0),F(u,-.24,1.03),.019,c,6,.016,11);post(F(u,-.24,1.03),F(u,-.24,1.06),.016,c,6,.004,11)}
  for(const z of [.62,.77,.92])box(F,-.19,-.235+(z-.6)*.05,z,.19,-.215+(z-.6)*.05,z+.07,c,11,.5);
  box(F,-.21,-.20,.425,.21,.21,.47,PRC.RUSH,13,0);for(const [a,b] of [[[-.19,.18],[.19,.18]],[[-.19,-.19],[.19,-.19]],[[-.19,.18],[-.19,-.19]],[[.19,.18],[.19,-.19]]])post(F(a[0],a[1],.16),F(b[0],b[1],.16),.011,c,4,.011,11)}
 else if(kind===1){ // cross-back bistro chair, dark wood
  for(const [u,v] of [[-.19,.19],[.19,.19],[-.19,-.18],[.19,-.18]])box(F,u-.018,v-.018,0,u+.018,v+.018,.43,c,11,.5);
  for(const u of [-.19,.19])box(F,u-.018,-.198,.43,u+.018,-.162,.88,c,11,.5);box(F,-.2,-.2,.80,.2,-.16,.88,c,11,.5);box(F,-.2,-.2,.50,.2,-.16,.55,c,11,.5);
  post(F(-.17,-.18,.55),F(.17,-.18,.80),.011,c,4,.011,11);post(F(.17,-.18,.55),F(-.17,-.18,.80),.011,c,4,.011,11);
  box(F,-.215,-.205,.43,.215,.215,.47,mulc(c,1.12),11,.4);box(F,-.19,.17,.10,.19,.19,.14,c,11);box(F,-.19,-.19,.10,.19,-.17,.14,c,11)}
 else if(kind===2){ // a Windsor: saddle seat, splayed legs, a fan of spindles to a bowed crest rail; painted
  for(const [u,v] of [[-.16,.14],[.16,.14],[-.15,-.13],[.15,-.13]])post(F(u*1.3,v*1.4,0),F(u,v,.43),.018,c,6,.02,5);
  box(F,-.215,-.20,.43,.215,.20,.47,c,5);box(F,-.2,.20,.435,.2,.215,.465,mulc(c,.92),5);
  const crest=t=>F(-.25+.5*t,-.25-.05*sin(t*PI),.95+.04*sin(t*PI));let pr=crest(0);for(let i=1;i<=8;i++){const p=crest(i/8);post(pr,p,.018,c,5,.018,5);pr=p}
  for(let i=0;i<7;i++){const t=(i+.5)/7;post(F(-.17+.34*t,-.17,.47),crest(t),.009,c,4,.008,5)}
  post(F(-.18,.12,.17),F(.18,.12,.17),.012,c,4,.012,5)}
 else if(kind===3){ // a farmhouse chair: square legs, two wide slats, painted and worn
  for(const [u,v] of [[-.19,.19],[.19,.19]])box(F,u-.02,v-.02,0,u+.02,v+.02,.43,c,5);
  for(const u of [-.19,.19])box(F,u-.02,-.21,0,u+.02,-.17,.93,c,5);for(const z of [.66,.84])box(F,-.2,-.205,z,.2,-.175,z+.09,c,5);
  box(F,-.22,-.21,.43,.22,.22,.47,mulc(c,1.06),5);box(F,-.2,-.19,.12,.2,-.17,.16,c,5);box(F,-.2,.17,.12,.2,.19,.16,c,5)}
 else{ // Grant's carver at the head: a ladder-back with arms, oak
  for(const u of [-.24,.24]){leg(u,.2,.66,.02);post(F(u,-.21,0),F(u,-.26,1.12),.022,c,6,.018,11);post(F(u,-.26,1.12),F(u,-.26,1.16),.018,c,6,.004,11);
   box(F,u-.035,-.25,.64,u+.035,.25,.68,c,11,.5)}
  for(const z of [.64,.80,.96])box(F,-.24,-.255+(z-.6)*.05,z,.24,-.235+(z-.6)*.05,z+.08,c,11,.5);
  box(F,-.25,-.22,.425,.25,.23,.47,PRC.RUSH,13);post(F(-.24,.2,.16),F(.24,.2,.16),.012,c,4,.012,11);post(F(-.24,-.21,.16),F(.24,-.21,.16),.012,c,4,.012,11)}}
// the seats beyond the ten in YD.seat, so the table is laid for twelve: the far end, and a sixth down the west side
const PRSEAT={s6:[16.65,-30.68,PI/2],foot:[15.94,-30,0]};
// who has eaten (their plates used; Vera's with the peach stone), who hasn't come (napkin folded on the plate)
const PRUSED={grant:1,eli:1,vera:1,coralie:1,alex:1,s1:1,s3:1,s4:1};
// ---- the table and the chairs (from places.js yard(), inside its group): replaces the old boards, trestles and the food (now in stParty) ----
function prTable(){const T=YD.table,{box,post}=K,cs=(T.s[0]+T.s[1])/2,F=G(cs,(T.x[0]+T.x[1])/2),L=(T.s[1]-T.s[0])/2,W=(T.x[0]-T.x[1])/2;
 // five planks with hairline gaps, on three trestles joined by a stretcher
 for(let i=0;i<5;i++){const u0=-W+i*W*2/5+.003,u1=u0+W*2/5-.006;box(F,u0,-L,T.top-.055,u1,L,T.top,mulc(PRC.WALNUT,.92+.16*hsh(i,4)),11,1.4)}
 for(const v of [-L+.45,0,L-.45]){for(const e of [-1,1]){post(F(e*W*.55,v-.32,0),F(e*W*.55,v,T.top-.12),.035,PRC.WALNUT,5,.03,11);post(F(e*W*.55,v+.32,0),F(e*W*.55,v,T.top-.12),.035,PRC.WALNUT,5,.03,11);
   box(F,e*W*.55-.04,v-.38,0,e*W*.55+.04,v+.38,.06,mulc(PRC.WALNUT,.8),11)}box(F,-W+.08,v-.05,T.top-.12,W-.08,v+.05,T.top-.055,PRC.WALNUT,11)}
 box(F,-.05,-L+.45,.34,.05,L-.45,.44,PRC.WALNUT,11,1);
 // the chairs, no two alike next to each other
 const all={...YD.seat,...PRSEAT};let i=0;for(const k in all){const [s,x,a]=all[k];const kind=k==='grant'?4:[0,1,2,3,1,0,3,2,0,2,1,3][i%12],c=k==='grant'?PRC.OAK:prPal[(i*3+1)%prPal.length];
  prChair(G(s,x,0,a+(k==='grant'?0:(hsh(i,7)-.5)*.10)),kind,kind===1?PRC.WALNUT:kind===0?(i%2?PRC.OAK:PRC.TEAK):c);i++}
 if(typeof YCLUT!=='undefined')for(const k in PRSEAT){const [s,x]=PRSEAT[k];YCLUT.push([s,x,.24,.24])}}

// ---- a place laid: charger, plate, napkin, knife and fork, wine glass and water glass. F: the seat's frame; d: how far in the plate is ----
const PRZ=()=>YD.table.top;
function prGlass(p,wine=.5,col=PRC.WINE){const g=PRC.GLASS;prCap(add(p,[0,0,.003]),.034,g,7,10);K.post(p,add(p,[0,0,.003]),.034,g,10,.034,7);K.post(add(p,[0,0,.003]),add(p,[0,0,.012]),.012,g,6,.004,7);
 K.post(add(p,[0,0,.012]),add(p,[0,0,.092]),.0038,g,5,.0038,7);prLathe(p,[[.092,.004],[.10,.026],[.125,.042],[.155,.043],[.19,.034]],g,7,12);
 if(wine>0){const z=.10+.055*wine,rr=wine>.4?.042:.035;prCap(add(p,[0,0,z]),rr,col,5,12);prLathe(p,[[.098,.012],[.105,.024],[z,rr]],col,5,10)}}
function prTumbler(p,water=.7){prLathe(p,[[0,.029],[.004,.03],[.10,.035]],PRC.GLASS,7,12);prCap(add(p,[0,0,.004]),.029,PRC.GLASS,7,10);if(water>0)prCap(add(p,[0,0,.004+.09*water]),.033,[.60,.70,.74],7,12)}
function prFork(F,u,v,z,a=0){const R=K.frameAt(F(u,v,z),0),c=PRC.SILVER,{box}=K,Rr=(du,dv)=>[cos(a)*du+sin(a)*dv,-sin(a)*du+cos(a)*dv],B=(u0,v0,u1,v1,h)=>{const P0=Rr((u0+u1)/2,(v0+v1)/2),q=F(u+P0[0],v+P0[1],z);prBoxAt(q,prAng(F)+a,(u1-u0)/2,(v1-v0)/2,0,h,c,16)};
 B(-.006,-.11,.006,.02,.004);B(-.012,.02,.012,.06,.003);for(let i=0;i<4;i++)B(-.011+i*.0073-.0018,.06,-.011+i*.0073+.0018,.10,.003)}
function prKnife(F,u,v,z,a=0){const Rr=(du,dv)=>[cos(a)*du+sin(a)*dv,-sin(a)*du+cos(a)*dv],B=(u0,v0,u1,v1,h,c)=>{const P0=Rr((u0+u1)/2,(v0+v1)/2),q=F(u+P0[0],v+P0[1],z);prBoxAt(q,prAng(F)+a,(u1-u0)/2,(v1-v0)/2,0,h,c,16)};
 B(-.007,-.11,.007,-.01,.006,[.96,.94,.88]);B(-.008,-.01,.006,.11,.0025,PRC.SILVER)}
// the heading of a frame (so a little box can be turned with it)
function prAng(F){const o=F(0,0,0),v=F(0,1,0);return atan2(v[0]-o[0],v[1]-o[1])}
function prPlace(k,s,x,a,used){const F=G(s,x,0,a),z=PRZ(),d=.38,c=F(0,d,z),{box}=K;
 prCap(add(c,[0,0,.006]),.152,PRC.CHARGER,11,20);K.post(add(c,[0,0,.001]),add(c,[0,0,.006]),.150,PRC.CHARGER,20,.152,11);
 K.post(add(c,[0,0,.007]),add(c,[0,0,.018]),.112,PRC.PLATE,20,.128,16);prRing(add(c,[0,0,.018]),.098,.128,PRC.PLATE,16,20);prRing(add(c,[0,0,.0185]),.123,.127,[.40,.52,.68],16,20);
 prLathe(c,[[.018,.098],[.012,.09]],PRC.RIM,16,20);prCap(add(c,[0,0,.012]),.09,[.97,.96,.93],16,18);
 const nap=k.length%3===0?[.74,.80,.70]:k.length%3===1?[.92,.88,.80]:[.84,.80,.88];
 if(used){
  // finished: the knife and fork together across the plate, a crumpled napkin to the left, crumbs
  prFork(F,.02,d+.01,z+.014,-.75);prKnife(F,.045,d-.01,z+.014,-.75);
  for(let i=0;i<3;i++){const p=F(-.21+.03*i,d-.05+.035*hsh(i,s),z+.002);prBoxAt(p,hsh(i,x)*3,.045-.01*i,.035,0,.028-.006*i,mulc(nap,.92+.1*i),23)}
  for(let i=0;i<6;i++){const p=F(-.05+.1*hsh(i,s*2),d-.05+.1*hsh(s,i),z+.012);prBoxAt(p,i,.004,.003,0,.004,PRC.CRUST,5)}
  if(k!=='eli'){const p=F(.2,d+.13,z);prGlass(p,k==='vera'?0:.25+.4*hsh(s,x))}
  const t=F(.27,d+.02,z);prTumbler(t,.3+.5*hsh(x,s))}
 else{
  // not come yet: the napkin folded on the plate, the knife and fork laid either side
  const p=F(0,d,z+.019);box(F,-.065,d-.10,z+.019,.065,d+.10,z+.034,nap,23);box(F,-.04,d-.1,z+.034,.04,d+.1,z+.037,mulc(nap,1.05),23);
  prFork(F,-.18,d,z+.001);prKnife(F,.18,d,z+.001);prGlass(F(.2,d+.15,z),0);prTumbler(F(.28,d+.04,z),0)}}

// ---- on the table: bottles with the bull on the front, a decanter, a carafe, the food, lamps, flowers ----
// a wine bottle; a: the way its label faces
function prBottle(p,a,col=PRC.BOTTLE,foil=[.42,.08,.10],label=true){prLathe(p,[[0,.036],[.006,.037],[.19,.037],[.215,.03],[.235,.016],[.30,.0145]],col,7,12);prLathe(p,[[.262,.0158],[.305,.0158]],foil,16,10,foil);prCap(add(p,[0,0,.003]),.036,col,7,10);
 if(label){const n=5;for(let i=0;i<n;i++){const t0=a+.62-i/n*1.24,t1=a+.62-(i+1)/n*1.24,r=.0385,A=add(p,[sin(t0)*r,cos(t0)*r,.155]),B=add(p,[sin(t1)*r,cos(t1)*r,.155]),C=add(p,[sin(t1)*r,cos(t1)*r,.05]),D=add(p,[sin(t0)*r,cos(t0)*r,.05]);
  K.q(A,B,C,D,[1,1,1],6,[mix(.004,.123,i/n),1*.0625+.002,mix(.004,.123,(i+1)/n),2*.0625-.002],[[sin(t0),cos(t0),0],[sin(t1),cos(t1),0],[sin(t1),cos(t1),0],[sin(t0),cos(t0),0]])}}}
function prDecanter(p){prLathe(p,[[0,.07],[.012,.095],[.04,.098],[.075,.075],[.12,.036],[.16,.022],[.24,.024],[.25,.03]],PRC.GLASS,7,16);prLathe(p,[[.003,.065],[.012,.09],[.038,.094],[.05,.088]],PRC.WINE,5,16,PRC.WINE);prCap(add(p,[0,0,.002]),.07,PRC.GLASS,7,14)}
function prCarafe(p){prLathe(p,[[0,.045],[.005,.05],[.10,.055],[.16,.04],[.22,.028],[.235,.032]],PRC.GLASS,7,14);prCap(add(p,[0,0,.15]),.045,[.62,.72,.76],7,12);prCap(add(p,[0,0,.003]),.045,PRC.GLASS,7,12);
 for(let i=0;i<3;i++)prBall(add(p,[.01*i-.01,.012*(i%2),.155]),.012,[1.6,1.5,.4],5)}
// a hurricane lamp: a turned wooden foot, a pillar candle lit, a tall glass chimney drawn as its rims and the light on its edges
function prHurricane(p,h=.36){prLathe(p,[[0,.075],[.012,.078],[.03,.07],[.036,.062]],PRC.WALNUT,11,14,PRC.WALNUT);const c=add(p,[0,0,.036]);prLathe(c,[[0,.034],[.13,.034]],PRC.WAX,5,10,PRC.WAX);
 K.post(add(c,[0,0,.13]),add(c,[0,0,.135]),.002,[.1,.1,.1],3,.002,5);K.post(add(c,[0,0,.138]),add(c,[0,0,.175]),.008,PRC.FLAME,5,.001,19);K.post(add(c,[0,0,.135]),add(c,[0,0,.148]),.004,[1.4,1.2,1.4],4,.007,19);
 const prof=z=>.058+.022*sin(clamp(z/h)*PI*.9);for(const z of [.002,h])K.post(add(c,[0,0,z-.004]),add(c,[0,0,z+.004]),prof(z)+.002,[.82,.90,.92],16,prof(z)+.002,7);
 for(let i=0;i<3;i++){const a=i/3*TAU+.9;let prv=null;for(let j=0;j<=6;j++){const z=j/6*h,r=prof(z)+.001,P_=add(c,[cos(a)*r,sin(a)*r,z]);if(prv){const w=[-sin(a)*.0035,cos(a)*.0035,0];K.q(sub(prv,mul(w,.6)),add(prv,mul(w,.6)),add(P_,mul(w,.6)),sub(P_,mul(w,.6)),[.92,.96,.98],7)}prv=P_}}}
// a little glass votive with a tea light
function prVotive(p){prLathe(p,[[0,.03],[.065,.032]],[.95,.72,.40],7,10);prCap(add(p,[0,0,.003]),.03,[.95,.72,.40],7,10);prCap(add(p,[0,0,.02]),.025,PRC.WAX,5,10);K.post(add(p,[0,0,.02]),add(p,[0,0,.045]),.006,PRC.FLAME,5,.001,19)}
// a jar of garden flowers: roses, dahlias, a little green, n heads
const PRBLOOM=[[1.75,.82,.84],[1.55,1.45,1.15],[1.25,.22,.26],[1.75,.78,.36],[1.65,1.05,1.2],[1.6,1.5,1.3]];
function prFlowers(p,n=7,tall=1,jar=[.70,.80,.78]){prLathe(p,[[0,.042],[.09,.045],[.1,.035],[.115,.038]],jar,7,10);prCap(add(p,[0,0,.003]),.042,jar,7,10);prCap(add(p,[0,0,.07]),.04,[.48,.58,.46],7,10);
 for(let i=0;i<n;i++){const a=i*2.39+p[0]*3,r=i?.03+.035*hsh(i,p[1]):0,h=(.13+.07*hsh(p[0],i))*tall,q=add(p,[cos(a)*r,sin(a)*r,.11+h]);K.post(add(p,[cos(a)*r*.3,sin(a)*r*.3,.07]),add(q,[0,0,-.02]),.003,[.30,.42,.22],3,.003,5);
  const col=PRBLOOM[floor(hsh(i,p[0]+p[1])*PRBLOOM.length)];prBall(q,.022+.008*hsh(i,3),col,5,7);prBall(add(q,[0,0,.012]),.015,mulc(col,1.08),5,6)}
 for(let i=0;i<5;i++){const a=i*1.3+p[1],r=.05,q=add(p,[cos(a)*r,sin(a)*r,.07]),t=add(q,[cos(a)*.08,sin(a)*.08,.10*tall]),w=[-sin(a)*.03,cos(a)*.03,0];K.q(sub(q,mul(w,.3)),add(q,mul(w,.3)),add(t,w),sub(t,w),[.46,.60,.34],5)}}
// bread: a round loaf (scored), a torn baguette
function prLoaf(p,r=.085){prLathe(p,[[0,r*.9],[.02,r],[.05,r*.88],[.075,r*.55],[.085,0]],PRC.CRUST,5,12);for(const e of [-1,0,1]){const q=add(p,[e*r*.38,0,.072-abs(e)*.012]);K.post(add(q,[0,-r*.55,-.012]),add(q,[0,r*.55,-.012]),.006,[1.0,.86,.62],4,.006,5)}}
function prBaguette(p,a,L=.42){const d=[cos(a),sin(a),0];K.post(add(p,mul(d,-L/2)),add(p,mul(d,-L/2+.05)),.008,PRC.CRUST,8,.03,5);K.post(add(p,mul(d,-L/2+.05)),add(p,mul(d,L/2)),.03,PRC.CRUST,8,.03,5);
 K.post(add(p,mul(d,L/2)),add(p,mul(d,L/2+.004)),.03,PRC.CRUMB,8,.002,5);for(let i=0;i<4;i++){const q=add(p,mul(d,-L/2+.09+i*.08));K.post(add(q,[0,0,.022]),add(add(q,mul(d,.05)),[0,0,.03]),.006,[1.0,.80,.52],4,.006,5)}}
// a board: a rounded rectangle of oak with a handle hole end
function prBoard(p,a,hu,hv,col=[.74,.54,.34]){prBoxAt(p,a,hu,hv,0,.022,col,11,.4)}
// a cheese wedge: a triangular prism, rind on the curve
function prWedge(p,a,r=.07,h=.05){const F=K.frameAt(p,a),A=F(0,0,0),B=F(r,-r*.32,0),C=F(r,r*.32,0),A2=F(0,0,h),B2=F(r,-r*.32,h),C2=F(r,r*.32,h);K.tri(A2,C2,B2,[0,0],[1,0],[0,1],PRC.CHEESE,5,[0,0,1]);K.q(B2,C2,C,B,[.96,.80,.40],5);K.q(A2,B2,B,A,PRC.CHEESE,5);K.q(C2,A2,A,C,PRC.CHEESE,5)}
// the ham at Grant's end: a glazed leg on its board, carved back to the bone at one end, a carving knife and fork
function prHam(){const z=PRZ(),c=P(23.45,-30.02,z),{post}=K;prBoxAt(c,0,.30,.22,0,.035,[.66,.46,.28],11,.5);K.post(add(c,[0,0,0]),add(c,[0,0,.035]),.001,[.5,.35,.2]);
 const b=add(c,[0,0,.035]),d=[.25,-.9,.36];const ax=unit(d),ham=(t,r)=>add(b,add(mul(ax,t),[0,0,r*.72]));
 for(let i=0;i<6;i++){const t0=i*.045-.06,t1=t0+.045,r0=[.08,.135,.155,.15,.13,.10][i],r1=[.135,.155,.15,.13,.10,.07][i];post(ham(t0,r0),ham(t1,r1),r0,[.70,.36,.22],12,r1,16)}
 post(ham(-.06,.08),ham(-.0605,.08),.079,[.98,.90,.80],12,.066,5);post(ham(-.0605,.08),ham(-.061,.08),.066,[1.0,.60,.55],12,.001,5);
 post(ham(.21,.07),add(ham(.32,.03),[0,0,.03]),.022,[.98,.95,.88],6,.02,5);prBall(add(ham(.33,.03),[0,0,.03]),.03,[.98,.95,.88],5);
 for(let i=0;i<3;i++){const p=P(23.18+.05*i,-30.2-.03*i,z+.04+.006*i);prBoxAt(p,.4+.2*i,.06,.045,0,.006,[1.0,.66,.62],5)}
 prBoxAt(P(23.1,-29.72,z),0,.012,.13,.004,.014,[.82,.84,.87],16);prBoxAt(P(23.27,-29.72,z),0,.016,.05,.004,.03,[.22,.15,.10],11);
 const fk=P(23.2,-29.62,z+.01);K.post(fk,add(fk,[0,.22,0]),.006,PRC.SILVER,5,.006,16)}
// a bowl of peaches, figs on a plate, grapes on a stand
function prPeaches(p){prLathe(p,[[0,.05],[.02,.09],[.06,.13],[.075,.14]],[.70,.52,.34],11,16);prCap(add(p,[0,0,.04]),.11,[.48,.34,.22],11,14);
 for(let i=0;i<8;i++){const a=i/7*TAU,r=i<7?.075:0,q=add(p,[cos(a)*r,sin(a)*r,.075+(i<7?0:.035)]);prBall(q,.036,[1.15,.66+.1*hsh(i,3),.36],5,10);prBall(add(q,[.012,-.012,.008]),.024,[1.2,.46,.26],5,8)}}
function prGrapeStand(p){prLathe(p,[[0,.06],[.008,.06],[.012,.012],[.09,.012],[.1,.13],[.11,.135]],[.92,.92,.88],16,16,[.92,.92,.88]);
 prBunch(add(p,[-.08,-.02,.11]),.3,.17,PRC.GRAPE);prBunch(add(p,[.06,.05,.11]),3.6,.13,PRC.GREEN);prBunch(add(p,[0,-.06,.13]),1.9,.12,[.55,.22,.36])}
function prCheese(p,a){prBoard(p,a,.22,.13);const F=K.frameAt(add(p,[0,0,.022]),a);prWedge(F(-.08,.03,0),a+.4);prWedge(F(-.12,-.05,0),a-2.5,.06,.045);
 prLathe(F(.06,.02,0),[[0,.055],[.032,.055]],[1.0,.98,.92],5,14,[1.0,.98,.92]);prBunch(F(.1,-.08,0),a+2.8,.12,PRC.GRAPE);
 for(let i=0;i<5;i++)prLathe(F(-.02+.025*i,-.09,.0),[[0,.022],[.006,.022]],[.96,.84,.60],5,8,[.96,.84,.60]);K.post(F(.15,.1,.025),F(.05,.12,.03),.005,PRC.SILVER,4,.005,16)}
function prCharcuterie(p,a){prLathe(p,[[0,.11],[.012,.15],[.016,.152]],[.96,.95,.92],16,18,[.96,.95,.92]);const c=add(p,[0,0,.016]);
 for(let i=0;i<9;i++){const t=i/9*TAU,q=add(c,[cos(t)*.1,sin(t)*.1,.004+.002*i]);prLathe(q,[[0,.03],[.004,.03]],[.86,.30,.28],5,10,[.86,.30,.28])}
 for(let i=0;i<5;i++){const t=i*1.4,q=add(c,[cos(t)*.045,sin(t)*.045,.02]);prBall(q,.022,[.42,.20,.32],5,7);prCap(add(q,[0,0,.022]),.012,[1.2,.55,.55],5,6)}
 prLathe(add(c,[0,0,0]),[[0,.028],[.03,.04],[.032,.04]],[.70,.56,.40],11,10,[.70,.56,.40]);for(let i=0;i<5;i++)prBall(add(c,[.012*cos(i*1.3),.012*sin(i*1.3),.034]),.009,[.36,.42,.18],5,5)}
// salt and the pepper mill, the oil
function prCruet(p){prLathe(p,[[0,.018],[.10,.016],[.12,.012]],[.32,.18,.10],11,8,[.32,.18,.10]);const q=add(p,[.05,0,0]);prLathe(q,[[0,.025],[.03,.025],[.035,.018]],[.96,.96,.94],16,10,[.96,.96,.94]);
 const o=add(p,[.02,.06,0]);prLathe(o,[[0,.03],[.12,.03],[.15,.012],[.2,.01]],[.74,.72,.26],7,10,[.20,.12,.06])}
// ---- the strings of lights: globe bulbs on a black flex with a drop to each socket ----
function prStrand(A_,B_,sag,n,step=2){let prev=A_;for(let i=1;i<=n;i++){const t=i/n,p=add(lerp(A_,B_,t),[0,0,-sag*4*t*(1-t)]);K.post(prev,p,.006,[.06,.06,.06],3,.006,5);
 if(i<n&&i%step===0){K.post(p,add(p,[0,0,-.05]),.004,[.06,.06,.06],3,.004,5);K.post(add(p,[0,0,-.05]),add(p,[0,0,-.075]),.011,[.12,.12,.12],6,.011,16);prBall(add(p,[0,0,-.105]),.032,PRC.BULB,19,7)}prev=p}}

// ===== the party at the long table, and round it =====
function stParty(){const T=YD.table,{box,post,q}=K,cs=(T.s[0]+T.s[1])/2,cx=(T.x[0]+T.x[1])/2,L=(T.s[1]-T.s[0])/2+.06,Wd=(T.x[0]-T.x[1])/2+.06,F=G(cs,cx),zt=T.top+.001,DROP=.50;
 // ---- the cloth: over the top, down the sides with soft folds to a hem a little above the ground; the runner down the middle
 K.group({far:700},()=>{
  q(F(-Wd,-L,zt),F(Wd,-L,zt),F(Wd,L,zt),F(-Wd,L,zt),PRC.LINEN,23,[0,0,1,1],[0,0,1]);
  const fold=(t,i)=>.022*sin(t*37+i)+.014*sin(t*91+2*i);
  const side=(A0,A1,out,len,i0)=>{const n=max(6,round(len/.11));for(let j=0;j<n;j++){const t0=j/n,t1=(j+1)/n,P0=lerp(A0,A1,t0),P1=lerp(A0,A1,t1),o0=fold(t0*len,i0),o1=fold(t1*len,i0),
    B0=add(P0,[out[0]*(.03+o0),out[1]*(.03+o0),-DROP+.02*sin(t0*23+i0)]),B1=add(P1,[out[0]*(.03+o1),out[1]*(.03+o1),-DROP+.02*sin(t1*23+i0)]),c=mulc(PRC.DROP,.95+.06*sin(t0*len*37+i0));
   q(P0,P1,B1,B0,c,23)}};
  const C=[F(-Wd,-L,zt),F(Wd,-L,zt),F(Wd,L,zt),F(-Wd,L,zt)],dir=(a,b)=>{const d=sub(b,a),l=hypot(d[0],d[1]);return [d[1]/l,-d[0]/l]};
  for(let i=0;i<4;i++){const a=C[i],b=C[(i+1)%4],o=dir(a,b),len=hypot(b[0]-a[0],b[1]-a[1]);side(a,b,o,len,i*3.1)}
  // the corners: the cloth falls in a cone at each
  for(let i=0;i<4;i++){const c=C[i],o1=dir(C[(i+3)%4],c),o2=dir(c,C[(i+1)%4]),m=unit([o1[0]+o2[0],o1[1]+o2[1],0]),A=add(c,[o1[0]*.034,o1[1]*.034,-DROP+.02]),B=add(c,[o2[0]*.034,o2[1]*.034,-DROP+.02]),M=add(c,[m[0]*.075,m[1]*.075,-DROP-.03]);
   K.tri(c,A,M,[0,0],[1,0],[0,1],PRC.DROP,23);K.tri(c,M,B,[0,0],[1,0],[0,1],PRC.DROP,23)}
  // the runner: unbleached linen, its ends hanging over
  const RW=.15;q(F(-RW,-L-.005,zt+.002),F(RW,-L-.005,zt+.002),F(RW,L+.005,zt+.002),F(-RW,L+.005,zt+.002),PRC.RUNNER,23,[0,0,1,1],[0,0,1]);
  for(const e of [-1,1]){q(F(e*RW,e*(L+.005),zt+.002),F(-e*RW,e*(L+.005),zt+.002),F(-e*RW,e*(L+.03),zt-.26),F(e*RW,e*(L+.03),zt-.26),PRC.RUNNER,23);
   
   for(let i=0;i<9;i++){const u=-RW+.01+i*(2*RW-.02)/8;post(F(u,e*(L+.03),zt-.26),F(u,e*(L+.035),zt-.30),.003,PRC.RUNNER,3,.002,5)}}
  // fallen vine and oak leaves scattered along the runner (the litter picture, k 31)
  K.put()});
 // ---- the places, the food, the bottles, the lamps and the flowers
 K.group({far:260},()=>{
  const all={...YD.seat,...PRSEAT};for(const k in all){if(k==='grant')continue;const [s,x,a]=all[k];prPlace(k,s,x,a,!!PRUSED[k])}
  {const [s,x,a]=YD.seat.vera,p=P(s,x+sin(a)*.38,T.top+.03);post(p,add(p,[.005,.004,.022]),.016,[.55,.30,.18],6,.012,5);prBall(add(p,[.003,.002,.012]),.016,[.62,.34,.20],5,6)}
  // Grant's place at the head: his glass, his napkin to fold, the ham in front of him on its board
  {const z=T.top;prGlass(P(23.66,-29.62,z),.35);prBoxAt(P(23.62,-30.38,z),.3,.07,.10,0,.022,[.74,.80,.70],23);prBoxAt(P(23.6,-30.4,z+.02),.5,.05,.07,0,.012,[.80,.86,.76],23);prHam()}
  const z=T.top,PZ=(s,x)=>P(s,x,z);
  // down the middle, end to end (the cake's place, s 19.03-19.37 on the middle line, is kept clear for it)
  prHurricane(PZ(16.45,-30.0),.30);prVotive(PZ(16.55,-29.82));prVotive(PZ(16.5,-30.2));
  prGrapeStand(PZ(16.95,-30.0));
  prCarafe(PZ(17.42,-30.1));prCruet(PZ(17.35,-29.86));
  prBoard(PZ(17.82,-30.0),PI/2+.1,.24,.12);prLoaf(add(PZ(17.76,-30.0),[0,0,.022]));prBaguette(add(PZ(17.92,-30.02),[0,0,.052]),.25,.36);
  prHurricane(PZ(18.33,-30.0),.27);
  prPeaches(PZ(18.72,-30.0));
  prFlowers(PZ(19.62,-29.9),7,1.0);prBottle(PZ(19.7,-30.14),PI/2+.3);prVotive(PZ(19.92,-30.05));
  prBoard(PZ(20.25,-30.0),PI/2-.08,.26,.15);prLoaf(add(PZ(20.18,-30.03),[0,0,.022]),.078);prBaguette(add(PZ(20.33,-29.98),[0,0,.052]),-.2,.4);
  prCheese(PZ(20.72,-30.0),PI/2+.15);
  prHurricane(PZ(21.15,-30.0),.29);prVotive(PZ(21.0,-30.18));
  prCharcuterie(PZ(21.72,-30.0),0);
  prDecanter(PZ(22.12,-30.08));prFlowers(PZ(22.42,-29.95),6,.9,[.82,.62,.42]);
  prBottle(PZ(22.88,-29.72),-PI/2+.4);prBottle(PZ(22.7,-30.24),PI/2-.2);prCruet(PZ(22.95,-30.15));
  // corks and a corkscrew left by Grant
  for(let i=0;i<2;i++){const p=PZ(22.6+.05*i,-29.86+.03*i);K.post(add(p,[0,0,.012]),add(p,[.04,.012,.012]),.011,[.86,.70,.48],8,.011,5)}
  {const p=PZ(22.55,-30.02);K.post(add(p,[0,0,.006]),add(p,[.09,.02,.006]),.006,PRC.SILVER,4,.006,16);K.post(add(p,[.045,.01,.006]),add(p,[.045,.01,.05]),.004,PRC.SILVER,4,.004,16)}
  K.put()});
 // ---- the lights: two tall posts at the ends of the table, strings zig-zag from the oaks over it
 K.group({far:700},()=>{
  const tops=[P(T.s[0]-1.6,-30,4.4),P(T.s[1]+1.6,-30,4.4)];if(typeof YCLUT!=='undefined')YCLUT.push([T.s[0]-1.6,-30,.18,.18],[T.s[1]+1.6,-30,.18,.18]);
  for(const t of tops){post([t[0],t[1],YZ-.3],t,.075,PRC.WALNUT,6,.065,11);post(add(t,[-.45,0,-.25]),add(t,[.45,0,-.25]),.028,PRC.WALNUT,4,.028,11);post(add(t,[0,0,-.25]),add(t,[0,0,.05]),.015,[.2,.2,.2],4,.01,16)}
  const [o1,o2]=YD.oaks,pa=P(o1[0],o1[1],4.2),pb=P(o2[0],o2[1],4.4);
  prStrand(tops[0],tops[1],.85,40);for(const [a_,b_] of [[pa,tops[1]],[tops[0],pb],[pa,tops[0]],[pb,tops[1]],[P(20,-24,3.9),P(20,-36,3.9)]])prStrand(a_,b_,.65,26);
  // and on to the canopy
  prStrand(tops[0],P(PRP.tent[0]+2.4,PRP.tent[1]+2.1,2.55),.6,30);
  K.put()});
 prParty();prLoggia();
 // Coralie's lemon cake: on its stand on the table from the moment she calls it on the radio, a slice gone; it is still there at five on the next page
 if(typeof TAURUS_LAND!=='undefined')K.group({far:300,hide:()=>!(typeof W!=='undefined'&&(W.ph==='home'||W.ph==='after'||W.ph==='race'&&typeof r!=='undefined'&&r.cakeAt!==undefined&&clock>r.cakeAt))},()=>prCake());
}
// the lemon cake on a milk-glass stand: two layers, a white glaze running down the sides, lemon wheels and leaves on top, a slice out of it, the slice on a plate beside
function prCake(){const T=YD.table,C=P(ST.cake[1],ST.cake[0],T.top),Fc=K.frameAt(C,0),{post,q,tri}=K,SP=[1.18,1.04,.62],GL=[1.5,1.47,1.35],LEM=[1.6,1.35,.32];
 prLathe(C,[[0,.07],[.008,.07],[.02,.025],[.09,.022],[.10,.17],[.112,.172]],[.95,.95,.92],16,18,[.95,.95,.92]);
 const z0=.112,R=.13,gap=.75,ring=(r_,a0,b0,c,k=5)=>{const n=24;for(let i=0;i<n;i++){const a=gap+i/n*(TAU-gap),b=gap+(i+1)/n*(TAU-gap);q(Fc(cos(a)*r_,sin(a)*r_,b0),Fc(cos(b)*r_,sin(b)*r_,b0),Fc(cos(b)*r_,sin(b)*r_,a0),Fc(cos(a)*r_,sin(a)*r_,a0),c,k)}};
 const lid=(r_,z,c)=>{const n=24;for(let i=0;i<n;i++){const a=gap+i/n*(TAU-gap),b=gap+(i+1)/n*(TAU-gap);tri(Fc(0,0,z),Fc(cos(b)*r_,sin(b)*r_,z),Fc(cos(a)*r_,sin(a)*r_,z),[0,0],[0,0],[0,0],c,5,[0,0,1])}};
 ring(R,z0,z0+.045,[1.2,1.05,.62]);ring(R+.001,z0+.044,z0+.052,[1.55,1.5,1.3]);ring(R,z0+.052,z0+.10,[1.2,1.05,.62]);ring(R+.002,z0+.09,z0+.108,GL,16);lid(R+.002,z0+.108,GL);
 for(const a of [0,gap]){const e=[cos(a),sin(a)];q(Fc(0,0,z0+.108),Fc(e[0]*R,e[1]*R,z0+.108),Fc(e[0]*R,e[1]*R,z0),Fc(0,0,z0),SP,5);q(Fc(0,0,z0+.052),Fc(e[0]*R,e[1]*R,z0+.052),Fc(e[0]*R,e[1]*R,z0+.044),Fc(0,0,z0+.044),[1.55,1.5,1.3],5)}
 for(let i=0;i<14;i++){const a=gap+.1+i/14*(TAU-gap-.2),l=.02+.035*hsh(i,7);post(Fc(cos(a)*(R+.003),sin(a)*(R+.003),z0+.105),Fc(cos(a)*(R+.004),sin(a)*(R+.004),z0+.105-l),.008,GL,4,.006,16)}
 for(let i=0;i<5;i++){const a=gap+.5+i/5*(TAU-gap-.6),p=Fc(cos(a)*.075,sin(a)*.075,z0+.112);post(p,add(p,[0,0,.006]),.022,LEM,8,.022,5);prCap(add(p,[0,0,.006]),.019,[1.7,1.6,.9],5,8)}
 for(let i=0;i<3;i++){const a=i*2.1+.4,p=Fc(cos(a)*.03,sin(a)*.03,z0+.112),t=add(p,[cos(a)*.05,sin(a)*.05,.01]),w=[-sin(a)*.012,cos(a)*.012,0];q(sub(p,w),add(p,w),add(t,w),sub(t,w),[.40,.55,.28],5,[0,0,1,1],[0,0,1])}
 // the slice, on a little plate beside the stand, a fork on it
 const sp=Fc(.25,-.06,0);prLathe(sp,[[0,.06],[.01,.085],[.012,.085]],PRC.PLATE,16,14,PRC.PLATE);const S=K.frameAt(add(sp,[0,0,.012]),.6),A=S(-.04,-.03,0),B=S(.06,-.008,0),Cc=S(.06,.028,0);
 for(const [z1,z2,c] of [[0,.045,[1.2,1.05,.62]],[.045,.052,[1.55,1.5,1.3]],[.052,.1,[1.2,1.05,.62]],[.1,.108,GL]]){const a=add(A,[0,0,z1]),b=add(B,[0,0,z1]),cc=add(Cc,[0,0,z1]),a2=add(A,[0,0,z2]),b2=add(B,[0,0,z2]),c2=add(Cc,[0,0,z2]);q(a2,b2,b,a,SP,5);q(c2,a2,a,cc,SP,5);q(b2,c2,cc,b,c,5)}
 tri(add(A,[0,0,.108]),add(Cc,[0,0,.108]),add(B,[0,0,.108]),[0,0],[0,0],[0,0],GL,5,[0,0,1]);K.post(S(-.03,.05,.004),S(.07,.06,.004),.005,PRC.SILVER,4,.005,16)}

// ===== round the table: the canopy and the serving table, the barrel bar and barrel tables, hay bales, the band's corner =====
const PRP={tent:[6.0,-45.0],bar:[11.4,-41.6],barrels:[[11.2,-35.8],[2.6,-39.2],[9.6,-50.6]],band:[31.5,-14.5]};
// a hay bale: string-tied, the straw's ends ragged at the top edges
function prBale(F,u,v,z,a=0,c=PRC.HAY){const B=K.frameAt(F(u,v,z),prAng(F)+a);K.box(B,-.5,-.24,0,.5,.24,.40,c,5,.5);for(const e of [-.25,.25])K.box(B,e-.01,-.245,.005,e+.01,.245,.405,[.55,.44,.24],5);
 for(let i=0;i<10;i++){const uu=-.48+i*.107;K.post(B(uu,-.24,.39),B(uu+.03,-.27,.44),.012,mulc(c,1.1),3,.002,5);K.post(B(uu,.24,.39),B(uu-.02,.27,.43),.012,mulc(c,1.05),3,.002,5)}}
// a wine barrel stood on end, a lid of boards on it
function prBarrelUp(p,r=.31,h=.92){const {post}=K,b=r*1.12;post(p,add(p,[0,0,h*.28]),r,OAKWOOD,14,b,11);post(add(p,[0,0,h*.28]),add(p,[0,0,h*.72]),b,OAKWOOD,14,b,11);post(add(p,[0,0,h*.72]),add(p,[0,0,h]),b,OAKWOOD,14,r,11);
 for(const t of [.1,.33,.67,.9])post(add(p,[0,0,t*h-.018]),add(p,[0,0,t*h+.018]),(t<.2||t>.8?r*1.06:b)+.006,[.22,.22,.23],14,(t<.2||t>.8?r*1.06:b)+.006,16);prCap(add(p,[0,0,h-.012]),r*.97,mulc(OAKWOOD,.8),11,14)}
// a fiddle-shaped body (upright bass, guitar) in frame F: u across, v up the body, w = thickness; outline from bottom to top
function prFiddle(F,len,wid,th,body,top,k=16){const N=14;
 const half=t=>{const lower=.5*sin(clamp(t/.55)*PI)*(t<.55?1:0),upper=.38*sin(clamp((t-.45)/.55)*PI)*(t>.45?1:0),waist=t>.4&&t<.62?.30:0;return max(lower,upper,waist,t<.02||t>.98?.12:0)*wid};
 const ring=[];for(let i=0;i<=N;i++){const t=i/N;ring.push([half(t),t*len])}const outline=[...ring.map(p=>[p[0],p[1]]),...ring.slice().reverse().map(p=>[-p[0],p[1]])];
 for(let i=0;i<outline.length-1;i++){const [u0,v0]=outline[i],[u1,v1]=outline[i+1];
  K.tri(F(0,len*.45,th),F(u1,v1,th),F(u0,v0,th),[0,0],[0,0],[0,0],top,k);K.tri(F(0,len*.45,0),F(u0,v0,0),F(u1,v1,0),[0,0],[0,0],[0,0],body,k);K.q(F(u0,v0,th),F(u1,v1,th),F(u1,v1,0),F(u0,v0,0),mulc(body,.8),k)}}
function prParty(){const {box,post,q,tri}=K,O=G(0,0);
 K.group({far:700},()=>{
  // ---- the canopy: a white sailcloth top on four poles, a peak, a scalloped valance; guy ropes to stakes
  {const [s,x]=PRP.tent,hs=2.6,hx=2.2,E=2.45,PK=3.55,c=PRC.CANVAS,Cn=[[-hx,-hs],[hx,-hs],[hx,hs],[-hx,hs]],TP=(u,v,z)=>P(s+v,x+u,z);
   for(const [u,v] of Cn){post(TP(u,v,-.1),TP(u,v,E+.05),.035,[.86,.86,.84],6,.03,16);const o=TP(u*1.6,v*1.35,0);post(TP(u,v,E-.05),o,.005,[.80,.76,.66],3,.005,5);post(o,add(o,[0,0,.22]),.02,[.50,.40,.28],4,.012,11)}
   post(TP(0,0,-.1),TP(0,0,PK+.12),.045,[.86,.86,.84],6,.035,16);
   for(let i=0;i<4;i++){const [u0,v0]=Cn[i],[u1,v1]=Cn[(i+1)%4];tri(TP(u0,v0,E),TP(u1,v1,E),TP(0,0,PK),[0,0],[1,0],[.5,1],c,23);tri(TP(u1,v1,E),TP(u0,v0,E),TP(0,0,PK),[0,0],[1,0],[.5,1],mulc(c,.8),23);
    const n=8;for(let j=0;j<n;j++){const t0=j/n,t1=(j+1)/n,a=[mix(u0,u1,t0),mix(v0,v1,t0)],b=[mix(u0,u1,t1),mix(v0,v1,t1)],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];
     q(TP(a[0],a[1],E),TP(b[0],b[1],E),TP(b[0],b[1],E-.22),TP(a[0],a[1],E-.22),c,23);q(TP(b[0],b[1],E),TP(a[0],a[1],E),TP(a[0],a[1],E-.22),TP(b[0],b[1],E-.22),mulc(c,.8),23);
     tri(TP(a[0],a[1],E-.22),TP(b[0],b[1],E-.22),TP(m[0],m[1],E-.33),[0,0],[1,0],[.5,1],c,23);tri(TP(b[0],b[1],E-.22),TP(a[0],a[1],E-.22),TP(m[0],m[1],E-.33),[0,0],[1,0],[.5,1],mulc(c,.8),23)}}
   // the serving table under it, along its east side: a cloth to the ground, stacked plates, glasses upside down in rows, a tub of ice and bottles, bread, a big salad, a pitcher, a crate of lemons
   const SF=G(s,x+1.15),zt=.76;box(SF,-.42,-1.3,zt-.04,.42,1.3,zt,PRC.WALNUT,11);for(const e of [-1,1]){q(SF(e*.44,e*-1.32,zt),SF(e*.44,e*1.32,zt),SF(e*.46,e*1.32,.04),SF(e*.46,e*-1.32,.04),PRC.DROP,23);q(SF(e*-.44,e*1.32,zt),SF(e*.44,e*1.32,zt),SF(e*.46,e*1.34,.04),SF(e*-.46,e*1.34,.04),PRC.DROP,23)}
   q(SF(-.44,-1.32,zt+.001),SF(.44,-1.32,zt+.001),SF(.44,1.32,zt+.001),SF(-.44,1.32,zt+.001),PRC.LINEN,23,[0,0,1,1],[0,0,1]);
   for(let i=0;i<2;i++){const p=SF(-.15+.3*i,-1.05,zt);for(let j=0;j<6+i*3;j++)K.post(add(p,[0,0,j*.012]),add(p,[0,0,j*.012+.011]),.12,PRC.PLATE,16,.13,16);prCap(add(p,[0,0,(6+i*3)*.012]),.13,PRC.PLATE,16,16)}
   for(let i=0;i<4;i++)for(let j=0;j<3;j++){const p=SF(-.3+.09*j,-.62+.09*i,zt);prLathe(p,[[0,.04],[.06,.035],[.075,.004],[.155,.004],[.165,.032]],PRC.GLASS,7,8,PRC.GLASS)}
   {const p=SF(.12,-.2,zt);prLathe(p,[[0,.18],[.02,.2],[.20,.22],[.21,.225]],[.70,.72,.72],16,18);prCap(add(p,[0,0,.17]),.215,[1.05,1.08,1.12],16,16);for(let i=0;i<7;i++){const a=i*.9,b=add(p,[cos(a)*.11,sin(a)*.11,.17]);prBottle(add(b,[0,0,-.12]),a,i%2?PRC.BOTTLE:[.55,.30,.20],i%2?[.42,.08,.10]:[.85,.70,.30],!(i%3))}}
   {const p=SF(-.12,.25,zt);prLathe(p,[[0,.08],[.03,.16],[.11,.21],[.12,.215]],[.62,.46,.30],11,18);prCap(add(p,[0,0,.1]),.2,[.36,.52,.22],5,14);for(let i=0;i<14;i++){const a=i*2.4,rr=.04+.13*hsh(i,2);prBall(add(p,[cos(a)*rr,sin(a)*rr,.115]),.025,i%4?[.42,.62,.26]:[1.1,.36,.24],5,5)}}
   {const p=SF(.18,.55,zt);prLathe(p,[[0,.06],[.05,.1],[.15,.12],[.16,.12]],[.70,.55,.34],11,12);for(let i=0;i<4;i++)prLoaf(add(p,[(i%2-.5)*.08,(floor(i/2)-.5)*.08,.08]),.055)}
   {const p=SF(-.22,.75,zt);prLathe(p,[[0,.05],[.18,.06],[.21,.045],[.235,.05]],[.84,.92,.94],7,12);prCap(add(p,[0,0,.14]),.055,[1.5,1.38,.6],7,12)}
   {const B=K.frameAt(SF(.1,1.0,zt),.2);box(B,-.2,-.15,0,.2,.15,.16,[.80,.64,.44],11,.4);box(B,-.18,-.13,.02,.18,.13,.161,[.55,.40,.26],11);for(let i=0;i<16;i++)prBall(B(-.14+.09*(i%4),-.1+.068*floor(i/4),.15),.036,[1.6,1.4,.35],5,6)}
   if(typeof YCLUT!=='undefined')YCLUT.push([s,x+1.15,1.4,.5],[s,x,.12,.12])}
  // ---- the bar: a plank on two barrels, bottles and glasses on it, a chalkboard
  {const [s,x]=PRP.bar,BF=G(s,x,0,PI/2-.15);for(const u of [-.8,.8])prBarrelUp(BF(u,0,0));box(BF,-1.25,-.28,.92,1.25,.28,.98,PRC.WALNUT,11,.8);
   for(let i=0;i<5;i++)prBottle(BF(-.95+.12*i,.05,.98),PI*.5+i,[PRC.BOTTLE,[.20,.16,.10],PRC.BOTTLE,[.62,.40,.22],PRC.BOTTLE][i]);for(let i=0;i<6;i++)prGlass(BF(.2+.14*(i%3),-.08+.15*floor(i/3),.98),i%2?.3:0);
   prDecanter(BF(.85,.05,.98));const cb=K.frameAt(BF(-1.4,.0,0),prAng(BF)+.3);for(const e of [-1,1])post(cb(e*.3,-.1,0),cb(e*.3,.12,1.2),.02,PRC.WALNUT,4,.02,11);box(cb,-.36,.06,.55,.36,.1,1.08,[.16,.18,.16],5);for(let i=0;i<5;i++)box(cb,-.26+.05*(i%2),.101,.98-i*.09,.2-.1*hsh(i,5),.104,.995-i*.09,[1.6,1.55,1.4],5);
   if(typeof YCLUT!=='undefined')YCLUT.push([s,x,1.35,.45])}
  // ---- barrels stood on end as tables, a hurricane and glasses on each, hay bales to sit on
  for(let i=0;i<PRP.barrels.length;i++){const [s,x]=PRP.barrels[i],F=G(s,x,0,i*1.3);prBarrelUp(F(0,0,0));prVotive(F(-.08,.05,.92));prGlass(F(.1,-.06,.92),.4);prGlass(F(.02,.14,.92),.15);if(i!==1)prBottle(F(-.12,-.12,.92),i);
   prBale(F,0,-.95,0,0);prBale(F,.95,.15,0,PI/2+.15);if(typeof YCLUT!=='undefined')YCLUT.push([s,x,.4,.4])}
  // ---- the band's corner, the band on its break: a rug on a low stage of pallets, a stool, the bass on its side, a guitar on its stand, a small amp, a microphone, a fiddle case, hay to sit on
  {const [s,x]=PRP.band,BF=G(s,x,0,-PI*.62);
   for(let i=0;i<2;i++)for(let j=0;j<2;j++){const pf=K.frameAt(BF(-.6+1.2*i,-.5+1.0*j,0),prAng(BF));for(const v of [-.45,0,.45])box(pf,-.6,v-.05,0,.6,v+.05,.09,[.62,.52,.40],11,.6);for(let k=0;k<6;k++)box(pf,-.6+k*.22,-.5,.09,-.5+k*.22,.5,.14,mulc([.66,.56,.44],.9+.2*hsh(i+k,j)),11,.6)}
   q(BF(-1.0,-.8,.142),BF(1.0,-.8,.142),BF(1.0,.8,.142),BF(-1.0,.8,.142),[.86,.38,.26],23,[0,0,1,1],[0,0,1]);for(const e of [-1,1])q(BF(-1.0,e*.62,.143),BF(1.0,e*.62,.143),BF(1.0,e*.7,.143),BF(-1.0,e*.7,.143),[1.05,.86,.50],23,[0,0,1,1],[0,0,1]);
   for(const [u,v] of [[-.35,.2],[.5,.25]]){const p=BF(u,v,.14);post(add(p,[0,0,.58]),add(p,[0,0,.62]),.17,[.30,.22,.16],10,.17,11);prCap(add(p,[0,0,.62]),.17,[.30,.22,.16],11,10);for(let k=0;k<3;k++){const a=k/3*TAU;post(add(p,[cos(a)*.12,sin(a)*.12,0]),add(p,[cos(a)*.08,sin(a)*.08,.6]),.014,[.1,.1,.1],4,.014,16)}}
   // the bass lying on its side on the stage, the bow across it
   {const bf=(u,v,z)=>BF(-.95+v*.98,-.45+u,.145+z);prFiddle(bf,1.15,.66,.2,[.56,.26,.10],[.70,.36,.14]);post(bf(0,1.15,.1),bf(0,1.75,.1),.025,[.10,.08,.07],5,.022,16);post(bf(0,1.75,.1),bf(0,1.86,.1),.03,[.30,.16,.08],6,.02,11);
    post(bf(.12,.2,.21),bf(-.18,.9,.22),.006,[.30,.18,.10],4,.006,11)}
   // the guitar on its stand, the amp, the microphone, the case
   {const gp=BF(.7,-.45,.14),gf=K.frameAt(gp,prAng(BF)+PI*.1),gd=(u,v,z)=>gf(u,-.12+z*.25,.05+v*.93-z*.0);for(const e of [-1,1])post(gf(e*.18,-.18,0),gf(0,.1,.6),.01,[.1,.1,.1],4,.01,16);post(gf(-.2,-.2,.01),gf(.2,-.2,.01),.01,[.1,.1,.1],4,.01,16);
    const G2=(u,v,z)=>gf(u,-.1-z+v*.18,.08+v*.95);prFiddle(G2,.5,.38,.1,[.72,.40,.16],[1.0,.66,.30]);post(G2(0,.5,.05),G2(0,1.05,.05),.022,[.22,.14,.08],5,.02,11);
    for(let i=0;i<10;i++){const a=i/10*TAU,b=(i+1)/10*TAU;K.tri(G2(0,.33,.102),G2(cos(a)*.045,.33+sin(a)*.045,.102),G2(cos(b)*.045,.33+sin(b)*.045,.102),[0,0],[0,0],[0,0],[.08,.06,.05],5)}}
   {const A=K.frameAt(BF(-.6,.55,.14),prAng(BF)+.2);box(A,-.22,-.13,0,.22,.13,.42,[.14,.13,.12],16);box(A,-.2,.131,.06,.2,.135,.38,[.40,.36,.30],13);box(A,-.2,.1,.36,.2,.135,.41,[.75,.62,.40],16)}
   {const m=BF(.0,.62,.14);post(m,add(m,[0,0,1.45]),.012,[.12,.12,.12],5,.012,16);for(let k=0;k<3;k++){const a=k/3*TAU+.3;post(add(m,[0,0,.15]),add(m,[cos(a)*.25,sin(a)*.25,0]),.01,[.12,.12,.12],4,.01,16)}prBall(add(m,[0,0,1.5]),.032,[.55,.56,.58],16,7)}
   {const C=K.frameAt(BF(.9,.55,.14),prAng(BF)-.5);box(C,-.12,-.36,0,.12,.36,.11,[.14,.12,.10],16);box(C,-.08,-.38,0,.08,-.36,.08,[.14,.12,.10],16)}
   for(const [u,v,a] of [[-1.0,2.1,0],[.3,2.3,.2],[1.5,1.9,1.1]])prBale(BF,u,v,0,a);
   if(typeof YCLUT!=='undefined')YCLUT.push([s,x,1.3,1.3])}
  K.put()})}
// ===== the loggia of the house: the old dog asleep at the top of the steps, his water bowl, two chairs and a low table, lemons in pots =====
function prLoggia(){if(typeof ST==='undefined')return;const [cx,cy]=ST.house.c,F0=K.frameAt([cx,cy,ground(cx,cy)+.15],ST.house.a),F=(u,v,z)=>F0(u,v,z+.57),{post,box}=K;
 K.group({far:500},()=>{
  // the dog: a big old golden dog on his side, his head on his paws, facing the yard
  {const D=K.frameAt(F(2.75,8.85,0),prAng(F0)-PI*.5+.35),c=PRC.DOG,dk=mulc(c,.8);
   post(D(0,-.38,.15),D(0,-.05,.17),.13,c,10,.17,5);post(D(0,-.05,.17),D(0,.22,.15),.17,c,10,.14,5);post(D(-.01,-.42,.16),D(0,-.38,.15),.06,c,8,.13,5);
   post(D(.06,-.3,.09),D(.12,-.05,.04),.09,dk,8,.07,5);post(D(.12,-.05,.04),D(.16,.18,.03),.05,dk,6,.035,5);post(D(-.05,.2,.05),D(.0,.48,.035),.04,c,6,.032,5);post(D(.09,.2,.05),D(.1,.48,.03),.04,c,6,.03,5);
   post(D(.03,.28,.12),D(.04,.42,.11),.085,c,10,.08,5);post(D(.04,.42,.11),D(.05,.56,.085),.07,c,8,.04,5);prBall(D(.05,.575,.09),.022,[.12,.09,.08],5,6);
   for(const e of [-1,1]){const a=D(.04+e*.065,.38,.16),b=D(.04+e*.1,.40,.06);post(a,b,.045,dk,5,.03,5)}
   post(D(0,-.44,.16),D(-.18,-.55,.05),.035,c,6,.02,5);post(D(-.18,-.55,.05),D(-.36,-.45,.03),.025,c,6,.01,5);
   const b=F(4.3,8.95,0);prLathe(b,[[0,.11],[.06,.13],[.065,.13]],[.60,.62,.64],16,14);prCap(add(b,[0,0,.05]),.12,[.55,.66,.70],7,12)}
  // two old teak chairs and a low table between, a newspaper and a mug; pots of lemons either side of the door
  for(const [u,a] of [[-4.6,.35],[-6.4,-.25]])prChair(K.frameAt(F(u,7.4,0),prAng(F0)+a),0,PRC.TEAK);
  {const t=F(-5.5,7.9,0),TF=K.frameAt(t,prAng(F0));box(TF,-.35,-.25,.4,.35,.25,.45,PRC.TEAK,11);for(const [u,v] of [[-.3,-.2],[.3,-.2],[.3,.2],[-.3,.2]])post(TF(u,v,0),TF(u,v,.4),.02,PRC.TEAK,4);
   box(TF,-.2,-.1,.45,.12,.12,.47,[.92,.90,.86],5);prLathe(TF(.2,.05,.45),[[0,.04],[.09,.042]],[.30,.42,.50],16,10,[.18,.10,.06])}
  for(const u of [-1.45,1.45]){const p=F(u,6.55,0);prLathe(p,[[0,.17],[.05,.21],[.42,.26],[.47,.28]],[1.05,.58,.40],12,14);prCap(add(p,[0,0,.44]),.25,[.25,.18,.12],5,12);post(add(p,[0,0,.44]),add(p,[0,0,.95]),.025,[.40,.32,.24],5,.02,11);
   if(typeof shrub==='function'){const sk=seed;seed=floor(hsh(u,3)*1e6);shrub(p[0],p[1],p[2]+.85,.42,[.32,.46,.24],2,10);seed=sk}
   for(let i=0;i<9;i++){const a=i*2.4,rr=.12+.2*hsh(i,u);prBall(add(p,[cos(a)*rr,sin(a)*rr,1.05+.3*hsh(u,i)]),.032,[1.6,1.4,.35],5,6)}}
  K.put()})}

// ===== Taurus only: the start line and the working props round the estate =====
function stStart(){K.group({far:500},()=>{const {post,box,q}=K;for(const e of [-1,1]){const F=K.frame(.4,e*5.6),z=0;post(F(0,0,-.05),F(0,0,.48),.31,OAKWOOD,12,.35,11);post(F(0,0,.48),F(0,0,.95),.35,OAKWOOD,12,.31,11);
  for(const zz of [.08,.3,.66,.88])post(F(0,0,zz),F(0,0,zz+.04),zz<.4?.34:.35,[.22,.22,.23],12,zz<.4?.35:.34,16);K.tri(F(0,0,.96),F(.3,0,.96),F(0,.3,.96),[0,0],[1,0],[0,1],mulc(OAKWOOD,.7),11);
  box(F,-.08,-.08,.96,.08,.08,1.0,IRON,16);for(const [u,v] of [[-.07,-.07],[.07,-.07],[.07,.07],[-.07,.07]])post(F(u,v,1.0),F(u,v,1.26),.008,IRON,4);
  q(F(-.065,-.07,1.24),F(.065,-.07,1.24),F(.065,-.07,1.02),F(-.065,-.07,1.02),ST.lamp,19);q(F(.065,.07,1.24),F(-.065,.07,1.24),F(-.065,.07,1.02),F(.065,.07,1.02),ST.lamp,19);
  if(e<0){const B=K.frameAt(F(-.1,0,0),heading(.4)-PI/2-.25);post(B(-.45,0,-.2),B(-.45,0,1.5),.035,DARKWOOD,5);post(B(.45,0,-.2),B(.45,0,1.5),.035,DARKWOOD,5);q(B(-.6,-.04,1.45),B(.6,-.04,1.45),B(.6,-.04,1.05),B(-.6,-.04,1.05),[1,1,1],6,[.25,10*.0625+.004,.75,11*.0625-.004])}}
  K.put()});
 prEstate();prBoxPiece()}
// picking lugs: yellow plastic, stacked; full ones heaped with grapes
function prLug(F,u,v,z,a,full,c=[1.25,.95,.22]){const B=K.frameAt(F(u,v,z),prAng(F)+a);K.box(B,-.28,-.18,0,.28,.18,.2,c,16);K.box(B,-.26,-.16,.02,.26,.16,.201,mulc(c,.6),16);for(const e of [-1,1])K.box(B,e*.282-.002,-.06,.13,e*.282+.002,.06,.17,[.12,.1,.05],5);
 if(full){K.box(B,-.25,-.15,.02,.25,.15,.2,PRC.GRAPE,16);for(let i=0;i<3;i++)prBunch(B(-.2+.07*i,-.08+.16*hsh(i,u),.19),hsh(i,v)*6,.1,PRC.GRAPE)}}
// a macro bin heaped with grapes (Hank's trailer, the rows)
// a harvest bin heaped with grapes (Hank's trailer, the rows). kind 'wood': an old slatted bin of weathered boards on skids; 'grey': a faded grey plastic macro bin with ribs
function prGrapeBin(F,u,v,z,a,kind='wood',full=1){const B=K.frameAt(F(u,v,z),prAng(F)+a),{box}=K,H=.72;
 if(kind==='wood'){const W=[.66,.58,.48];
  for(const e of [-1,1])for(const sk of [-.42,.42])box(B,sk-.05,-.6,0,sk+.05,.6,.1,mulc(W,.7),11,.5);
  for(let i=0;i<4;i++){const z0=.12+i*.155,z1=z0+.13,c=mulc(W,.82+.28*hsh(i,u+v));for(const e of [-1,1]){box(B,-.58,e*.58-.025,z0,.58,e*.58+.025,z1,c,11,.6);box(B,e*.58-.025,-.555,z0,e*.58+.025,.555,z1,mulc(c,.95),11,.6)}}
  for(const [cu,cv] of [[-1,-1],[1,-1],[1,1],[-1,1]])box(B,cu*.58-.045,cv*.58-.045,.1,cu*.58+.045,cv*.58+.045,H,mulc(W,.72),11,.5);
  box(B,-.55,-.55,.1,.55,.55,.13,mulc(W,.5),11,.5);for(const e of [-1,1])box(B,-.15,e*.6-.01,.5,.15,e*.6+.01,.6,[.30,.26,.20],6,0)}
 else{const P=[.60,.62,.60];box(B,-.56,-.56,0,.56,.56,H,P,5);box(B,-.6,-.6,H-.06,.6,.6,H,mulc(P,1.06),5);box(B,-.58,-.58,-.02,.58,.58,.12,mulc(P,.85),5);
  for(const e of [-1,1])for(let i=0;i<4;i++){const t=-.42+i*.28;box(B,t-.025,e*.56-.03,.12,t+.025,e*.56+.03,H-.06,mulc(P,.92),5);box(B,e*.56-.03,t-.025,.12,e*.56+.03,t+.025,H-.06,mulc(P,.92),5)}}
 if(!full){box(B,-.5,-.5,.1,.5,.5,.12,[.20,.18,.16],5);return}
 // the heap: a dark mound of fruit rising over the rim, clusters lying every way on it, a few vine leaves caught in it
 const n=8,h=(x,y)=>.66+.20*(1-1.9*x*x)*(1-1.9*y*y)+.02*hsh(x*9+u,y*7+v);for(let i=0;i<n;i++)for(let j=0;j<n;j++){const u0=-.53+1.06*i/n,v0=-.53+1.06*j/n,u1=u0+1.06/n,v1=v0+1.06/n;
  K.q4(B(u0,v1,h(u0,v1)),B(u1,v1,h(u1,v1)),B(u1,v0,h(u1,v0)),B(u0,v0,h(u0,v0)),[0,0],[1,0],[1,1],[0,1],mulc([.30,.12,.24],.75+.4*hsh(i,j+u)),5)}
 for(let i=0;i<16;i++){const x=-.4+.8*hsh(i,1+u),y=-.4+.8*hsh(i,2+v);prBunch(B(x,y,h(x,y)-.015),hsh(i,3)*6.3,.13+.06*hsh(i,4),mulc(PRC.GRAPE,.85+.3*hsh(i,5)),5,.013)}
 for(let i=0;i<6;i++){const x=-.42+.84*hsh(i,7+u),y=-.42+.84*hsh(i,8+v),z=h(x,y)+.03,t=hsh(i,9)*6.3,L=.11,c=i%3?[.46,.56,.24]:[.86,.70,.26],
  p=B(x,y,z),d=[cos(t)*L,sin(t)*L,.02],w=[-sin(t)*L*.55,cos(t)*L*.55,-.01];K.q(p,add(p,add(mul(d,.5),w)),add(p,d),add(p,sub(mul(d,.5),w)),c,5)}}
// Hank's trailer behind his tractor (from places.js hankTractor()): a low steel deck on tandem wheels, the drawbar to the tractor's hitch, two bins heaped with fruit
function prTrailer(){const z=HANK.z,T=K.frameAt([HANK.x,HANK.y-3.9,z],HANK.a),{box,post}=K,STEEL=[.36,.38,.36];
 box(T,-.6,-1.35,.52,.6,1.35,.6,STEEL,16);box(T,-.62,-1.37,.6,-.57,1.37,.72,mulc(STEEL,.9),16);box(T,.57,-1.37,.6,.62,1.37,.72,mulc(STEEL,.9),16);
 for(const e of [-1,1])box(T,e*.32-.05,-1.3,.4,e*.32+.05,1.3,.52,[.12,.12,.12],16);
 post(T(0,1.35,.48),T(0,2.55,.62),.04,[.15,.15,.15],5,.035,16);post(T(-.4,1.3,.48),T(0,2.0,.55),.03,[.15,.15,.15],4,.03,16);post(T(.4,1.3,.48),T(0,2.0,.55),.03,[.15,.15,.15],4,.03,16);
 for(const v of [-.45,.45])for(const e of [-1,1]){post(T(e*.64,v,.3),T(e*.8,v,.3),.3,[.08,.08,.08],14,.3,5);post(T(e*.8,v,.3),T(e*.805,v,.3),.3,[.10,.10,.10],14,.001,5);post(T(e*.64,v,.3),T(e*.635,v,.3),.3,[.10,.10,.10],14,.001,5);post(T(e*.805,v,.3),T(e*.81,v,.3),.17,[.72,.70,.66],10,.001,16)}
 prGrapeBin(T,0,-.62,.6,0,'wood');prGrapeBin(T,0,.62,.6,.03,'grey')}
// the working estate: lugs and bins at the row ends near Hank, a lug stack and a wheelbarrow at the lanes, the orchard ladder at the barn,
// the hose reel by the trough, crates, the hand-painted sign at the drive
function prEstate(){const {box,post,q}=K;
 K.group({far:520},()=>{
  // at the rows near Hank: stacks of lugs, some full, a bin full on the headland, a lug-cart
  for(const [s,e,d,n,full] of [[A.hank-9,1,7.6,5,2],[A.hank+7,1,7.4,3,3],[A.hank-48,1,7.3,4,0],[A.hank+60,1,7.5,6,1],[1280,-1,7.4,4,2],[2480,1,7.4,5,0],[560,1,7.5,3,3]]){
   const o=at(s,e*d),F=K.frameAt([o[0],o[1],ground(o[0],o[1])],heading(s));for(let i=0;i<n;i++){const col=i%2,row=floor(i/6),lvl=floor(i/2)%3;prLug(F,-.3+.62*col,row*.42,lvl*.2,(hsh(s,i)-.5)*.2,i>=n-full)}
   if(s===A.hank-9){prGrapeBin(F,e*.2,-1.7,0,.1,'wood');prGrapeBin(F,e*.15,-3.0,0,-.05,'grey',0)}}
  // a wheelbarrow at a lane, tipped up on its nose by a lug stack
  {const s=A.hank+7,o=at(s+1.6,7.8),F=K.frameAt([o[0],o[1],ground(o[0],o[1])],heading(s)+.6);q(F(-.3,-.45,.62),F(.3,-.45,.62),F(.22,.25,.30),F(-.22,.25,.30),[.70,.22,.14],16);for(const e of [-1,1])q(F(e*.3,-.45,.62),F(e*.3,.45,.62),F(e*.22,.25,.30),F(e*.22,-.25,.30),[.62,.20,.12],16);
   for(const e of [-1,1]){post(F(e*.25,-.6,.28),F(e*.27,.95,.62),.022,DARKWOOD,5);post(F(e*.2,.4,.28),F(e*.2,.45,0),.02,IRON,4)}post(F(-.04,-.62,.18),F(.04,-.62,.18),.18,[.08,.08,.08],10)}
  // the orchard ladder against the barn's south gable, the hose reel by the trough, crates by the winery door
  {const F=G(39.75,-33.1,0,PI),{post}=K;for(const e of [-1,1])post(F(e*.28,1.0,0),F(e*.12,.05,3.1),.025,[.66,.52,.36],5,.022,11);for(let i=1;i<10;i++){const t=i/10;post(F(-.28+.16*t,1-.95*t,3.1*t),F(.28-.16*t,1-.95*t,3.1*t),.016,[.62,.48,.32],4,.016,11)}
   post(F(0,1.0,3.05),F(0,1.9,0),.022,[.66,.52,.36],5,.022,11);if(typeof YCLUT!=='undefined')YCLUT.push([39.0,-33.1,.9,.4])}
  {const F=G(61.15,-29.8,0,.2),{post,box}=K;for(const e of [-1,1]){post(F(e*.26,0,.3),F(e*.26,0,.31),.3,[.70,.16,.10],12,.3,16);post(F(e*.26,.0,.0),F(e*.32,-.35,.0),.02,[.70,.16,.10],4,.02,16)}
   post(F(-.25,0,.3),F(.25,0,.3),.17,[.20,.45,.18],12,.17,5);post(F(-.3,0,.3),F(-.3,.42,.95),.018,[.70,.16,.10],4,.018,16);post(F(.3,0,.3),F(.3,.42,.95),.018,[.70,.16,.10],4,.018,16);post(F(-.3,.42,.95),F(.3,.42,.95),.02,[.10,.10,.10],4,.02,16);
   post(F(.25,-.1,.2),F(.6,-.5,.02),.016,[.20,.45,.18],4,.016,5);post(F(.6,-.5,.02),F(1.3,-.3,.02),.016,[.20,.45,.18],4,.016,5);if(typeof YCLUT!=='undefined')YCLUT.push([61.15,-29.8,.4,.35])}
  for(let i=0;i<6;i++){const s=WIN.s[0]+2.0+(i%3)*.62,x=WIN.x[0]+1.1+(floor(i/3))*0,z=floor(i/3)*.32,F=G(s,x,0,(hsh(i,1)-.5)*.12);box(F,-.3,-.2,z,.3,.2,z+.31,mulc([.84,.68,.46],.85+.2*hsh(i,4)),11,.4);
   q(F(.301,-.15,z+.27),F(.301,.15,z+.27),F(.301,.15,z+.05),F(.301,-.15,z+.05),[1,1,1],6,[.25,12*.0625+.004,.75,13*.0625-.004])}
  if(typeof YCLUT!=='undefined')YCLUT.push([WIN.s[0]+2.62,WIN.x[0]+1.1,1.0,.3]);
  // the sign at the drive, hand-painted (signs row 11)
  {const s=-150,o=at(s,-6.2),F=K.frameAt([o[0],o[1],ground(o[0],o[1])],heading(s)-PI/2+.15);for(const u of [-.7,.7])post(F(u,0,-.3),F(u,0,1.25),.045,DARKWOOD,5);
   q(F(-.95,-.04,1.25),F(.95,-.04,1.25),F(.95,-.04,.72),F(-.95,-.04,.72),[1,1,1],6,[.25,11*.0625+.004,.75,12*.0625-.004]);q(F(.95,.04,1.25),F(-.95,.04,1.25),F(-.95,.04,.72),F(.95,.04,.72),[.5,.42,.34],5)}
  K.put()})}
// the carburettor in Miss Sinclair's box: its flaps up, the carburettor showing (drawn with the box's own piece matrix)
function prBoxPiece(){K.group({hide:()=>true,piece:'box',far:1e9},()=>{const F=K.frameAt([0,0,0],0),{box,post,q}=K,CB=[.74,.60,.42];
 for(const e of [-1,1]){q(F(e*.17,-.2,.13),F(e*.17,.2,.13),F(e*.25,.2,.26),F(e*.25,-.2,.26),CB,11);q(F(e*.25,-.2,.26),F(e*.25,.2,.26),F(e*.17,.2,.13),F(e*.17,-.2,.13),mulc(CB,.8),11)}
 box(F,-.07,-.06,.12,.07,.07,.2,[.70,.71,.70],16);post(F(0,0,.2),F(0,0,.25),.045,[.78,.79,.78],12,.05,16);post(F(.07,.0,.16),F(.12,.0,.16),.012,[.6,.6,.6],6,.012,16);box(F,-.09,-.08,.13,.09,.09,.145,[.55,.56,.55],16)})}
// the painted boards for the props (from build.js signs(), the rows 11 and 12 of the signs picture)
function prSigns(g,H,fit){
 const y=11*H;g.fillStyle='#2e2a22';g.fillRect(0,y,1024,H);g.fillStyle='#efe4c4';g.fillRect(262,y+6,500,H-12);g.strokeStyle='#2c4a30';g.lineWidth=5;g.strokeRect(272,y+14,480,H-28);
 g.fillStyle='#7a2a1c';fit('DRIVE  SLOW',512,y+48,'italic bold 44px Georgia',460);g.fillStyle='#2c4a30';fit('OLD DOG  \u00b7  OLD VINES',512,y+94,'bold 26px Georgia',460);
 const y2=12*H;g.fillStyle='#d9c19a';g.fillRect(0,y2,1024,H);g.fillStyle='#4a2f1c';fit('STERLING',512,y2+50,'bold 46px Georgia',440);fit('HARVEST  2006',512,y2+96,'bold 28px Arial',440)}
