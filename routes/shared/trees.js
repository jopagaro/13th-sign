// ---------- SHARED TREES: one Northern California tree set for every road page (polish round, 23 Dec) ----------
// HOW TO USE IT
//  1. Put '../shared/trees' in the page's files.txt, anywhere (it only defines TREES; nothing is built until it is called).
//  2. Call the builders while the page builds its scenery, inside a K.group({far:..}) of your own:
//       TREES.redwood(x,y,z,h,{lod})   coast redwood, 55-90 m old growth or 30-50 m second growth. lod 0 near (<40 m), 1 (<250 m); TREES.farRedwood beyond
//       TREES.fir(x,y,z,h,{lod})        Douglas-fir: dark, ragged, branches nearly to the ground, drooping tips
//       TREES.pine(x,y,z,h)             Monterey pine: straight trunk, big upswept limbs, a broken dark dome
//       TREES.cypress(x,y,z,h,lean)     Monterey cypress: forked, wind-shorn flat pads, leaning inland (lean = unit vector on the ground)
//       TREES.eucalyptus(x,y,z,h)       blue gum: tall pale peeling bole, sparse silver-green hanging clumps (windbreaks, coast)
//       TREES.liveOak(x,y,z,r)          coast live oak: short twisted trunk, dark dense round crown lower than it is wide (r = crown radius)
//       TREES.valleyOak(x,y,z,r)        valley oak: taller trunk, high open crown with weeping outer edges, lighter
//       TREES.plane(x,y,z,h)            London plane / street tree, mottled trunk, oval crown going yellow in October
//       TREES.bay(x,y,z,h)              bay laurel / tanoak: several stems, dense dark ovoid (redwood understorey)
//       TREES.shrub(x,y,z,r,'coyote'|'manzanita')   TREES.fern(x,y,z,h)
//       TREES.grove({x0,y0,x1,y1,step,keep,pick,ground})  a jittered, noise-thinned planting over a box, one chunk per 4x4 cells
//  3. The school: ../keep-up/academy.js routes its tree(X,Y,h) through TREES.schoolTree and plants TREES.schoolWoods(P) round the campus when TREES
//     exists, so every page that shows the school shows it in the same redwoods. A page whose K is borrowed while the school builds (schoolByDay) sets
//     TREES.place (campus point to world) and TREES.defer=true, and calls TREES.flush() once its own K is back.
//  4. Optional per page: TREES.ground=(x,y)=>z (else the page's ground(), else the z given), TREES.clear=(x,y)=>true where nothing may grow
//     (roads, yards), TREES.tint=[r,g,b] for the page's foliage light.
// It writes through the page's own kit, whichever it is:
//  day kit (routes/regents/day.js and its copies: MATS defined): bark k 3 (alpha .99 = redwood bark), sprays k 4 from the flora picture, oak clumps k 28
//    where the page paints oakArt (Taurus, Capricorn), cards k 2 from the forest picture where the page has it.
//  night kit (routes/keep-up/world.js and its copies): bark k 3, sprays k 2 cut from the painted redwood and fir in the forest picture.
// Every tree takes its own random numbers from where it stands, so a page's other random draws do not move.
// The wind (sway in the vertex shader, weighted toward the spray tips) and the distance fade (dither out before a chunk's far, so nothing pops) are in
// each kit's env shader (patched by docs/polish/tools/trees/wind.py; see docs/polish/done-trees.md).
// TREES is built on first use (the kit's names, K and MATS, are only there once the page's own files have loaded)
const TREES=(()=>{let real=null;const make=()=>{
 const DAY=typeof MATS!=='undefined';
 const T={DAY,defer:false,place:null,ground:null,clear:null,tint:null,Q:[],stats:{trees:0}};
 const RNG=(x,y,k=0)=>{let s=(hsh(x*.37+k*1.3,y*.53-k*.7)*2147483647)|0;return ()=>((s=Math.imul(1664525,s)+1013904223|0)>>>0)/4294967296};
 const gz=(x,y,z)=>T.ground?T.ground(x,y):DAY&&typeof ground==='function'?ground(x,y):z;
 const tint=c=>T.tint?[c[0]*T.tint[0],c[1]*T.tint[1],c[2]*T.tint[2],...c.slice(3)]:c;
 // ----- the pictures: cells of the flora sheet (day) or pieces of the painted redwood and fir (night). x,y at the spray's foot, r,b at its tip -----
 const FLc=(i,j=0)=>[i*.25+.003,j*.5+.004,i*.25+.247,j*.5+.496];
 const SPR=DAY?{needle:[FLc(0),FLc(1),FLc(3)],sparse:[FLc(2)],leaf:[FLc(2,1)],turn:[FLc(1,1)],gold:[FLc(0,1)],grass:[FLc(3,1)],k:4}
  :{needle:[[.268,.37,.455,.50],[.268,.50,.44,.655],[.212,.42,.025,.585],[.268,.24,.41,.37]],sparse:[[.268,.24,.41,.37]],leaf:[[.757,.27,.915,.47],[.733,.30,.575,.50]],
    turn:[[.757,.27,.915,.47]],gold:[[.757,.27,.915,.47]],grass:[[.48,.61,.99,1]],k:2};
 const pick=(a,r)=>a[floor(r()*a.length)%a.length];
 // palettes per kit: the same tree reads the same by day and by night
 const P=DAY?{needle:[.56,.68,.60],fir:[.46,.58,.50],pine:[.50,.60,.46],cyp:[.50,.60,.44],euc:[.70,.58,.78],live:[.54,.60,.40],valley:[.66,.72,.50],plane:[.98,.96,.70],bay:[.50,.60,.44],
   rwbark:[.47,.37,.34,.99],bark:[.44,.41,.38],grey:[.50,.50,.49],pale:[.64,.64,.61],fern:[.70,.86,.58],coyote:[.62,.70,.50],manz:[.50,.58,.42]}
  :{needle:[.40,.52,.54],fir:[.34,.46,.46],pine:[.36,.48,.44],cyp:[.36,.48,.42],euc:[.52,.64,.62],live:[.36,.48,.40],valley:[.46,.56,.44],plane:[.58,.62,.42],bay:[.34,.46,.40],
   rwbark:[.31,.235,.215],bark:[.25,.22,.20],grey:[.30,.29,.28],pale:[.50,.48,.44],fern:[.43,.52,.53],coyote:[.38,.46,.40],manz:[.34,.42,.36]};
 T.P=P;
 const OAKA=DAY&&typeof OAKC!=='undefined';   // the page paints oakArt: clumps of real oak leaves (k 28)
 // ----- primitives -----
 // a spray: a square card from o reaching az (compass angle, radians from +x), len long, rising rise at the tip, turned roll about its own axis
 function spray(o,az,len,rise,roll,cell,col){const u=[cos(az),sin(az),rise],l=hypot(...u),U=mul(u,len/l),side=[-sin(az),cos(az),0],v=add(mul(cross(side,mul(U,1/len)),-cos(roll)),mul(side,sin(roll))),V=mul(v,len*.5),N=unit(add(cross(mul(U,1/len),v),[0,0,.7]));
  K.q(add(o,V),add(add(o,U),V),sub(add(o,U),V),sub(o,V),tint(col),SPR.k,cell,N)}
 // a clump of broad leaves centred at o (w across), its normal pointing out of the crown (N), sky = how much open sky it sees (day alpha)
 function clump(o,az,w,tilt,col,N,sky,r,kind='leaf'){
  if(OAKA){const cell=OAKC[floor(r()*2)],U=[cos(az)*w/2,sin(az)*w/2,0],V=[-sin(az)*sin(tilt)*w*.43,cos(az)*sin(tilt)*w*.43,cos(tilt)*w*.43],c=tint([col[0]*1.5,col[1]*1.42,col[2]*1.6,sky]);
   K.q4(add(sub(o,U),V),add(add(o,U),V),sub(add(o,U),V),sub(sub(o,U),V),[cell[0],cell[1]],[cell[2],cell[1]],[cell[2],cell[3]],[cell[0],cell[3]],c,28,N);return}
  const cell=pick(SPR[kind],r),c=[...col,sky];for(let i=0;i<2;i++)spray(sub(o,[cos(az+i*1.9)*w*.45,sin(az+i*1.9)*w*.45,w*.1]),az+i*1.9,w*.95,.25+(r()-.5)*.8+N[2]*.4,(r()-.5)*2.4,cell,c)}
 // the solid body of a broadleaf crown: each mass a lumpy low-poly dome wrapped in the densest middle of a leaf picture, darker underneath,
 // so the crown reads as one dark rounded mass from any distance and never thins to a flat top on a stick (the leaf clumps sit over it)
 const CORE=OAKA?OAKC.map(c=>[mix(c[0],c[2],.3),mix(c[1],c[3],.3),mix(c[0],c[2],.7),mix(c[1],c[3],.7)]):DAY?[[(2+.4)*.25,(1+.3)*.5,(2+.75)*.25,(1+.7)*.5]]:[[.80,.32,.87,.42]];
 const NCORE=DAY?[[(1+.15)*.25,.3*.5,(1+.5)*.25,.55*.5]]:[[.80,.32,.87,.42]];
 function core(C,RX,RZ,lumps,col,R,needle=0){const n=needle?7:8,lat=[-1.15,-.55,0,.5,.95,1.5708],oa=OAKA&&!needle,k=oa?28:SPR.k,cm=oa?[1.45,1.4,1.55]:[1,1,1];
  for(const S of lumps){const c=[C[0]+S[0]*RX,C[1]+S[1]*RX,C[2]+S[2]*RZ],a=S[3]*RX*.80,b=S[3]*RZ*.92,ph=R()*TAU,cell=needle?NCORE[0]:CORE[floor(R()*CORE.length)];
   const V=(i,j)=>{const t=ph+i/n*TAU,f=lat[j],g=1+.16*(hsh(i%n+S[0]*9,j+S[1]*9)-.5)*(j===lat.length-1?0:1);return [c[0]+cos(t)*cos(f)*a*g,c[1]+sin(t)*cos(f)*a*g,c[2]+sin(f)*b*g]};
   for(let j=0;j<lat.length-1;j++){const fm=(lat[j]+lat[j+1])/2,sh=.50+.34*(fm+1.15)/2.7,sky=clamp(.18+.5*(fm+1.15)/2.7+.12);
    for(let i=0;i<n;i++){const tm=ph+(i+.5)/n*TAU,N=unit([cos(tm)*cos(fm),sin(tm)*cos(fm),sin(fm)*1.3+.15]);
     K.q(V(i,j+1),V(i+1,j+1),V(i+1,j),V(i,j),tint([col[0]*cm[0]*sh,col[1]*cm[1]*sh,col[2]*cm[2]*sh,sky]),k,cell,N)}}}}
 // a fluted, flared trunk from below the ground to the top. o: {n sides, lobes, flare, sink, lean:[x,y], rw: redwood bark}
 function bole(x,y,z,h,r,c,o={}){
  const n=o.n||10,lobes=o.lobes||3,fl=o.flare||1,sink=o.sink??3.4,ph=hsh(x,y)*6,rep=max(1,round(r*(DAY?2.2:1.6))),vs=DAY?3.4:14,lx=o.lean?o.lean[0]:0,ly=o.lean?o.lean[1]:0;
  const R=[[-sink,2.0],[.05,1.62],[1.3*fl,1.28],[4.2*fl,1.06],[h*.5,.8],[h,o.top??.30]].map(([q,f])=>{const g0=[];const t=max(0,q)/h;for(let i=0;i<=n;i++){const a=TAU*i/n,g=r*f*(1+(lobes>4?.16:.11)*sin(a*lobes+ph)*sm(5*fl,0,q));
   g0.push({p:[x+cos(a)*g+lx*t*t*h,y+sin(a)*g+ly*t*t*h,z+q],N:[cos(a),sin(a),.06]})}g0.q=q;return g0});
  const bk=c.length>3?c:[...c];
  for(let j=0;j<5;j++)for(let i=0;i<n;i++){const a=R[j+1][i],b=R[j+1][i+1],d=R[j][i+1],e=R[j][i];
   K.q4(a.p,b.p,d.p,e.p,[rep*i/n,-R[j+1].q/vs],[rep*(i+1)/n,-R[j+1].q/vs],[rep*(i+1)/n,-R[j].q/vs],[rep*i/n,-R[j].q/vs],bk,o.k||3,[a.N,b.N,d.N,e.N])}}
 // a limb: a bent tube of a few pieces from P toward Q, sagging or climbing (bend), tapering r0 to r1; returns the points along it
 function limb(P0,Q,r0,r1,c,bend,n=3,sides=5,k=3){const pts=[P0];let p=P0;for(let j=1;j<=n;j++){const t=j/n,np=[mix(P0[0],Q[0],t),mix(P0[1],Q[1],t),mix(P0[2],Q[2],t)+bend*sin(PI*t)];
   K.post(p,np,mix(r0,r1,(j-1)/n),c,sides,mix(r0,r1,j/n),k);pts.push(np);p=np}return pts}

 // ===== coast redwood (from Sagittarius's redwood(): bare lower bole with dead stubs, uneven drooping tiers, a leader) =====
 function redwood(x,y,z,h,o={}){const r=RNG(x,y),lod=o.lod||0;if(lod>=2)return farRedwood(x,y,z,h);T.stats.trees++;
  const rad=o.r||(.55+h*.021)*(.85+.3*r()),c=mul(P.needle,.80+.34*r()),from=o.from??(h>45?.34+.14*r():.40+.18*r()),top=z+h*.97;
  bole(x,y,z,h*.97,rad,DAY?mul4(P.rwbark,.86+.28*r()):mul(P.rwbark,.86+.28*r()),{n:lod?8:12,lobes:3});
  for(let i=0;i<(lod?1:4);i++){const a=r()*TAU,zz=z+h*(.12+r()*(from-.16)),L=.8+1.6*r(),rz=rad*(1-.6*(zz-z)/h);K.post([x+cos(a)*rz*.7,y+sin(a)*rz*.7,zz],[x+cos(a)*(rz+L),y+sin(a)*(rz+L),zz-.25-.3*r()],.07,P.bark,3,.02,3)}
  const tiers=lod?11:15+floor(r()*5);let q=from;
  for(let t=0;t<tiers&&q<.965;t++){const m=lod?5:5+floor(r()*3),a0=r()*TAU,span=1-q;
   for(let i=0;i<m;i++){if(r()<.13)continue;const a=a0+i*TAU/m+(r()-.5)*.9,qq=q+(r()-.5)*.02,L=(1.8+h*.085)*(.30+.9*span**.8)*(.65+.7*r()),
    ox=x+cos(a)*rad*.3*(1-qq),oy=y+sin(a)*rad*.3*(1-qq),oz=z+h*qq,cell=pick(SPR.needle,r),col=[...mul(c,.72+.38*qq+.14*r()),.45+.55*qq];
    if(!lod&&L>3.2)K.post([ox,oy,oz],[ox+cos(a)*L*.75,oy+sin(a)*L*.75,oz-L*.14],.05+.012*L,P.bark,3,.02,3);
    for(const rl of [r()*.5-.25,1.05+r()*.45])spray([ox,oy,oz-.15],a,L,-.14-.24*r(),rl,cell,col);
    if(L>3&&(!lod||r()<.5))spray([ox+cos(a)*L*.45,oy+sin(a)*L*.45,oz-L*.1-.3],a+(r()-.5)*.8,L*.6,-.35,-1.1-r()*.3,cell,mul4(col,.9))}
   q+=(1-from)/tiers*(.6+.8*r())}
  for(let i=0;i<2;i++)spray([x,y,top-h*.06],r()*TAU,h*.07+1,2.4,i*1.57,SPR.needle[1],[...mul(c,1.1),1])}
 const mul4=(c,f)=>[c[0]*f,c[1]*f,c[2]*f,...c.slice(3)];
 // far off: a tapering post and a ragged column of sprays; enough from 250 m on
 function farRedwood(x,y,z,h){T.stats.trees++;const k=hsh(x,y),c=mul(P.needle,.78+.3*k),rad=.6+h*.02,bk=DAY?mul4(P.rwbark,.62):mul(P.rwbark,.7),from=.32+.1*hsh(y,x);
  K.post([x,y,z-1.5],[x,y,z+h*.55],rad,bk,5,rad*.6,3);K.post([x,y,z+h*.55],[x,y,z+h*.96],rad*.6,bk,4,.05,3);
  const n=15;for(let i=0;i<n;i++){const q=from+(.97-from)*i/n,L=(2.5+h*.115)*(.30+.9*(1-q)**.8)*(.75+.5*hsh(i,k));for(let j=0;j<3;j++){const a=k*20+i*2.4+j*2.09;spray([x,y,z+h*q],a,L*(j?.85:1),-.3,j*1.05+.3*hsh(k,i),SPR.needle[(i+j)%SPR.needle.length],[...mul(c,.74+.32*q+.06*j),.55+.45*q])}}
  spray([x,y,z+h*.93],k*9,h*.06+1,2.4,0,SPR.needle[1],[...mul(c,1.08),1])}

 // ===== Douglas-fir: denser, shorter tiers down near the ground, drooping tips, dark =====
 function fir(x,y,z,h,o={}){const r=RNG(x,y,3),lod=o.lod||0;T.stats.trees++;const rad=.3+h*.012,c=mul(P.fir,.8+.3*r()),from=.10+.12*r();
  bole(x,y,z,h*.98,rad,DAY?[...P.bark,1]:P.bark,{n:lod?6:9,lobes:4,top:.2});
  const tiers=lod?10:16+floor(r()*6);for(let t=0;t<tiers;t++){const q=from+(.97-from)*(t+r()*.6)/tiers,span=1-q,m=lod?3:4+floor(r()*3),a0=r()*TAU;
   for(let i=0;i<m;i++){if(r()<.18)continue;const a=a0+i*TAU/m+(r()-.5)*.8,L=(1.2+h*.11)*(.18+.85*span**.9)*(.7+.6*r()),col=[...mul(c,.66+.44*q+.12*r()),.35+.65*q];
    spray([x,y,z+h*q],a,L,-.25-.25*r(),(r()-.5)*.6,pick(SPR.needle,r),col);if(!lod&&L>2.4)spray([x+cos(a)*L*.5,y+sin(a)*L*.5,z+h*q-.4],a+(r()-.5),L*.55,-.5,1.3,pick(SPR.needle,r),mul4(col,.86))}}
  spray([x,y,z+h*.93],r()*TAU,h*.08+.6,2.6,0,SPR.needle[1],[...mul(c,1.05),1])}

 // ===== Monterey pine: straight trunk, a few big upswept limbs, pads of needles at their ends: a broken, dark, rounded top =====
 function pine(x,y,z,h){const r=RNG(x,y,5);T.stats.trees++;const rad=.28+h*.016,c=mul(P.pine,.8+.3*r()),B=DAY?[...P.grey,1]:P.grey;
  bole(x,y,z,h*.7,rad,B,{n:8,lobes:5,flare:.7,top:.5});const head=[x,y,z+h*.7],pads=[];
  // (w3-coast) more limbs, from lower, reaching wider: a full broken dome, not three balls on a pole
  const L=6+floor(r()*4);for(let i=0;i<L;i++){const a=i/L*TAU+r()*.7,w=h*(.17+.2*r()),e=[x+cos(a)*w,y+sin(a)*w,z+h*(.56+.34*r())];const s=[x,y,z+h*(.26+.22*r())];
   const pts=limb(s,e,rad*.55,rad*.18,B,h*.05,3,5);pads.push([e,h*(.17+.08*r())]);pads.push([pts[2],h*.14]);if(r()<.6)pads.push([pts[1],h*.11])}
  pads.push([[x,y,z+h*.96],h*.2]);for(let i=0;i<3;i++){const a=r()*TAU;pads.push([[x+cos(a)*h*.1,y+sin(a)*h*.1,z+h*(.8+.1*r())],h*.16])}
  for(const [o,R] of pads)core(o,R*.85,R*.55,[[0,0,0,1]],mul(c,.6),r,1);
  for(const [o,R] of pads){const n=11;for(let j=0;j<n;j++){const a=j*TAU/n+r()*.5;spray([o[0],o[1],o[2]+(r()-.35)*R*.3],a,R*(.6+.5*r()),.08+.25*r(),(r()<.5?1:-1)*(1+.5*r()),pick(SPR.needle,r),[...mul(c,.72+.4*r()),.5+.5*r()])}
   spray([o[0],o[1],o[2]+R*.25],r()*TAU,R*.7,.1,0,pick(SPR.needle,r),[...mul(c,1.05),1])}}

 // ===== Monterey cypress (from Cancer): forked, flat wind-shorn pads, leaning inland =====
 function cypress(x,y,z,h,lean=[1,0]){const r=RNG(x,y,7);T.stats.trees++;const L=[lean[0],lean[1]],side=[-L[1],L[0]],B=DAY?[...P.grey,1]:P.grey,c=mul(P.cyp,.8+.35*r()),pads=[];
  const tip=(f,u,zz)=>[x+L[0]*f+side[0]*u,y+L[1]*f+side[1]*u,z+zz];
  bole(x,y,z,h*.3,.16+h*.022,B,{n:8,lobes:5,flare:.6,lean:[L[0]*.4,L[1]*.4],top:.7});
  const nl=2+floor(r()*3),o0=tip(h*.04,0,h*.28);for(let i=0;i<nl;i++){const qq=nl>1?i/(nl-1)-.5:0,e=tip(h*(.30+.35*r()),qq*h*.6,h*(.52+.30*r()));const pts=limb(o0,e,.10+h*.012,.05+h*.006,B,h*.04,3,6);
   pads.push([e,h*(.30+.12*r())]);pads.push([pts[1],h*.18]);const e2=add(e,[L[0]*h*.18+side[0]*qq*h*.2,L[1]*h*.18+side[1]*qq*h*.2,h*.12]);K.post(e,e2,.05+h*.006,B,5,.03,3);pads.push([e2,h*.24])}
  pads.push([tip(h*.05,0,h*.64),h*.26]);
  for(const [o,R] of pads)core(o,R*.82,R*.36,[[0,0,0,1]],mul(c,.6),r,1);
  for(const [o,R] of pads){const n=16;for(let j=0;j<n;j++){const a=j*TAU/n+r()*.35,wind=cos(a)*L[0]+sin(a)*L[1],len=R*(.55+.45*r())*(wind<-.3?.5:1);
    spray([o[0],o[1],o[2]+(r()-.4)*R*.22],a,len,.02+.12*r(),(r()<.5?1:-1)*(1+.5*r()),pick(SPR.needle,r),[...mul(c,.72+.4*r()),.5+.4*r()])}
   for(let j=0;j<5;j++)spray([o[0],o[1],o[2]+R*.18],r()*TAU,R*(.5+.4*r()),0,(r()-.5)*.8,pick(SPR.needle,r),[...mul(c,.9+.3*r()),1])}}

 // ===== blue gum eucalyptus: tall, pale, peeling, a little bent; forks high; sparse long silver-green clumps hanging down =====
 function eucalyptus(x,y,z,h){const r=RNG(x,y,9);T.stats.trees++;const rad=.3+h*.012,c=mul(P.euc,.85+.25*r()),kb=DAY?5:3,B=DAY?mul([.36,.33,.27],.88+.2*(abs(sin(x*12.99+y*78.23))*437.5%1)):P.pale,/* (polish, fix-satday) by day a grey-tan bole: [.80,.78,.72] burnt to white in the sun */ln=[(r()-.5)*.1,(r()-.5)*.1],fk=.34+.1*r();
  // the bole is smooth and pale (a plain surface, not bark), ribbons of shed bark hang round its foot
  bole(x,y,z,h*fk,rad,B,{n:8,lobes:6,flare:.8,lean:ln,top:.7,k:kb});const fork=[x+ln[0]*h*fk,y+ln[1]*h*fk,z+h*fk];
  for(let i=0;i<5;i++){const a=r()*TAU;K.post([x+cos(a)*rad*1.1,y+sin(a)*rad*1.1,z+1.5+r()*3],[x+cos(a)*rad*1.35,y+sin(a)*rad*1.35,z+.2],.07,mul(P.bark,.9),3,.03,3)}
  const hang=(p,m,sc)=>{for(let j=0;j<m;j++){const b=r()*TAU,L=h*(.075+.06*r())*sc;spray(add(p,[cos(b)*h*.03,sin(b)*h*.03,-.2-r()*.6]),b,L,-1.0-.7*r(),(r()-.5)*1.6,pick(r()<.7?SPR.sparse:SPR.needle,r),[...mul(c,.78+.35*r()),.55+.45*r()])}};
  const n=3+floor(r()*2);for(let i=0;i<n;i++){const a=i/n*TAU+r(),e=[fork[0]+cos(a)*h*(.10+.14*r()),fork[1]+sin(a)*h*(.10+.14*r()),z+h*(.80+.18*r())];
   const pts=limb(fork,e,rad*.62,rad*.2,B,-h*.03,4,6,kb);
   for(const p of pts.slice(1))hang(p,5+floor(r()*3),1);
   // a side branch from the middle of the limb, out and up, with its own hanging leaves
   const m=pts[2],b=a+(r()<.5?1:-1)*(.6+.5*r()),e2=[m[0]+cos(b)*h*.12,m[1]+sin(b)*h*.12,m[2]+h*.1];const p2=limb(m,e2,rad*.26,rad*.1,B,0,2,5,kb);hang(p2[2],6,.85);hang(p2[1],3,.8)}}

 // ===== the oaks: limbs first, then clumps of leaves on the outside of the crown, attached to the limb ends =====
 function oakFrame(x,y,z,r,o){const R=RNG(x,y,11),B=DAY?[...P.bark,1]:P.bark,h1=o.trunk*(.85+.3*R()),tr=r*.055+.22,lean=[(R()-.5)*.6,(R()-.5)*.6];T.stats.trees++;
  const fork=[x+lean[0]*h1*.2,y+lean[1]*h1*.2,z+h1];bole(x,y,z,h1,tr,B,{n:9,lobes:5,flare:.45,sink:.8,lean:[lean[0]*.3,lean[1]*.3],top:.85});
  const L=o.limbs+floor(R()*2.99),tips=[];
  for(let i=0;i<L;i++){const a=i/L*TAU+R()*1.1,out=r*(o.out+.25*R()),up=r*o.up*(.8+.4*R());let p=fork,rad=tr*.68;
   for(let j=1;j<=4;j++){const q=j/4,b=a+.25*sin(j*1.7+i),d=out*q,np=[fork[0]+cos(b)*d,fork[1]+sin(b)*d,fork[2]+up*(1-(1-q)**2)+o.sag*r*q*q+(R()-.5)*.4];
    K.post(p,np,rad,B,j<3?7:5,rad*.74,3);if(j>=2){const cb=b+(R()-.5)*2,l=r*(.2+.12*R());K.post(np,[np[0]+cos(cb)*l,np[1]+sin(cb)*l,np[2]+l*o.twig],rad*.45,B,4,rad*.15,3);tips.push([np[0]+cos(cb)*l,np[1]+sin(cb)*l,np[2]+l*o.twig])}
    p=np;rad*=.74}tips.push(p)}
  // (w3-coast) the coast live oak's signature: one to three great low limbs from the foot of the trunk, sweeping out nearly level and
  // twisting, their ends dipping toward the grass with leaves on them; sometimes a second stem leaning away from the first
  if(o.low){const nl=1+floor(R()*2.6);for(let i=0;i<nl;i++){const a=R()*TAU,out=r*(.85+.35*R()),z0=z+h1*(.35+.4*R());let p=[x,y,z0],rad=tr*.62;
    for(let j=1;j<=5;j++){const q=j/5,b=a+.35*sin(j*1.3+i*2),d=out*q,np=[x+cos(b)*d,y+sin(b)*d,z0+r*.16*sin(PI*q*.8)-r*.22*q*q*q];K.post(p,np,rad,B,j<3?6:5,rad*.78,3);
     if(j>=3){const cb=b+(R()-.5)*1.6,l=r*(.16+.1*R()),e=[np[0]+cos(cb)*l,np[1]+sin(cb)*l,np[2]+l*.3];K.post(np,e,rad*.4,B,4,rad*.15,3);tips.push(e)}
     p=np;rad*=.8}tips.push(p)}
   if(R()<.4){const a=R()*TAU,e=[x+cos(a)*r*.32,y+sin(a)*r*.32,z+h1*1.6];K.post([x+cos(a)*tr*.5,y+sin(a)*tr*.5,z-.5],e,tr*.72,B,7,tr*.48,3);tips.push(e)}}
  return {R,fork,tips,h1}}
 // (w3-coast) under every oak, ground it: a pool of shade and leaf litter on the ground, following the slope, a little wider than the crown's foot
 function shadePool(x,y,z,r,R,cast=[.35,.25]){if(!DAY)return;const n=7,cx=x+cast[0]*r,cy=y+cast[1]*r;
  for(let i=0;i<n;i++){const a=i/n*TAU+R(),d=r*(i?.45+.25*R():0),s=r*(.42+.12*R()),px=cx+cos(a)*d,py=cy+sin(a)*d,t=R()*TAU,u=[cos(t)*s,sin(t)*s],v=[-u[1],u[0]];
   const P=(f,g)=>{const qx=px+u[0]*f+v[0]*g,qy=py+u[1]*f+v[1]*g;return [qx,qy,gz(qx,qy,z)+.05]},c=tint([.17,.16,.10,.02]);
   if(OAKA){const cell=OAKC[0];K.q4(P(-1,-1),P(1,-1),P(1,1),P(-1,1),[cell[0],cell[1]],[cell[2],cell[1]],[cell[2],cell[3]],[cell[0],cell[3]],c,28,[0,0,1])}
   else K.q(P(-1,-1),P(1,-1),P(1,1),P(-1,1),c,SPR.k,SPR.grass[0],[0,0,1])}}
 function oakCrown(x,y,z,r,o,F,col){const {R,tips}=F,C=[x,y,z+o.trunk+r*o.mid],RX=r,RZ=r*o.flat,n=round(o.dens*(r*r*.62+16));
  // lumps: the crown is a few big rounded masses, not one smooth dome
  // a full rounded crown of a few overlapping masses: one in the middle, the rest round it, leaning toward the limb tips
  const M=5+floor(r*.4),lump=[[0,0,.12,.66]];for(let i=1;i<M;i++){const t=tips[floor(R()*tips.length)],a=atan2(t[1]-C[1],t[0]-C[0])+(R()-.5)*1.2,e=.34+.18*R();lump.push([cos(a)*e,sin(a)*e,(R()-.55)*.55,.50+.16*R()])}
  // (w3-coast) the solid core is small now (sky shows between the masses, the limbs show in the gaps), lighter, and the clumps sit on each mass's skin
  const lv=o===LIVE,inner=lump.map(S=>[S[0],S[1],S[2]-.04,S[3]*(lv?.56:.66)]);core(C,RX,RZ,inner,mul(col,OAKA?.92:.74),R);
  if(lv)shadePool(x,y,z,r,R);const gapA=R()*TAU;
  for(let i=0;i<n;i++){const S=lump[i%M];let u,v,w;do{u=R()*2-1;v=R()*2-1;w=R()*2-1}while(u*u+v*v+w*w>1||u*u+v*v+w*w<.3);
   if(lv&&i>=M&&sin(atan2(v,u)*2.+gapA+i%M*1.7)*cos(w*2.4+i%M)>.8)continue;   // windows through the crown
   u=S[0]+u*S[3];v=S[1]+v*S[3];w=S[2]+w*S[3]*.8;
   const dd=hypot(u,v,w);if(dd>1.08){u/=dd;v/=dd;w/=dd}
   // the outer edge hangs (valley oak) or is clipped round (live oak)
   const rim=hypot(u,v),wz=w-o.weep*sm(.55,1,rim);const p=[C[0]+u*RX,C[1]+v*RX,C[2]+wz*RZ],sz=r*(.30+.15*R())*(o.clump||1),
    N=unit([u*.8+(u-S[0])*.7,v*.8+(v-S[1])*.7,(w*1.4+.3)*.8]),sky=clamp(.22+.48*hypot(u,v,w)+.3*w),cc=lv?mul([col[0]*(1+.16*sky),col[1]*(1+.08*sky),col[2]*(1-.1*sky)],(.86+.26*R())*(.86+.5*sky)):mul(col,(.78+.3*R())*(.8+.25*sky));
   clump(p,R()*PI,sz,(R()-.5)*.6,cc,N,sky,R)}
  for(const t of tips)for(let k=0;k<2;k++){const p=add(t,[(R()-.5)*r*.25,(R()-.5)*r*.25,.1+R()*.5]);clump(p,R()*PI,r*(.2+.08*R()),0,mul(col,.82),unit([p[0]-C[0],p[1]-C[1],(p[2]-C[2])*.6+.2]),.4,R)}}
 const LIVE={low:1,trunk:1.25,limbs:5,out:.72,up:.34,sag:-.05,twig:.45,mid:.40,flat:.64,weep:.12,dens:1.5,clump:.78};
 const VALLEY={trunk:2.8,limbs:4,out:.62,up:.58,sag:-.12,twig:.25,mid:.52,flat:.70,weep:.38,dens:1.0};
 function liveOak(x,y,z,r){const F=oakFrame(x,y,z,r,LIVE);oakCrown(x,y,z,r,LIVE,F,mul(P.live,.85+.25*hsh(x,y)))}
 function valleyOak(x,y,z,r){const F=oakFrame(x,y,z,r,VALLEY);oakCrown(x,y,z,r,VALLEY,F,mul(P.valley,.85+.25*hsh(x,y)))}
 // far oaks: a short trunk and two dozen clumps over a dome, no limbs
 function farOak(x,y,z,r,live=1){const R=RNG(x,y,13),o=live?LIVE:VALLEY,B=DAY?[...P.bark,1]:P.bark,col=mul(live?P.live:P.valley,.85+.25*R());T.stats.trees++;
  K.post([x,y,z-.4],[x,y,z+o.trunk+r*.3],r*.07+.2,B,5,r*.05+.12,3);const C=[x,y,z+o.trunk+r*o.mid];
  core(C,r,r*o.flat,[[0,0,.1,.66],[.4,.1,-.15,.42],[-.3,.35,-.1,.42],[-.1,-.4,-.05,.42]],mul(col,OAKA?.95:.74),R);   // (w3-coast) lighter, smaller core: the clumps make the edge
  for(let i=0;i<22;i++){let u,v,w;do{u=R()*2-1;v=R()*2-1;w=R()*2-1}while(u*u+v*v+w*w>1||u*u+v*v+w*w<.35);const p=[C[0]+u*r,C[1]+v*r,C[2]+(w-o.weep*sm(.55,1,hypot(u,v)))*r*o.flat];
   clump(p,R()*PI,r*.42,(R()-.5)*.5,mul(col,(.8+.3*R())*(.8+.3*clamp(.5+.5*w))),unit([u,v,w+.3]),clamp(.3+.5*w+.3),R)}}

 // ===== street tree (London plane): straight mottled trunk, a few limbs, an oval crown going yellow =====
 function plane(x,y,z,h){const R=RNG(x,y,15),B=DAY?[...P.grey,1]:P.grey,r=h*.34;T.stats.trees++;bole(x,y,z,h*.42,.12+h*.012,B,{n:7,lobes:2,flare:.3,sink:.5,top:.8});
  const tips=[],fork=[x,y,z+h*.42];for(let i=0;i<4;i++){const a=i*1.57+R(),e=[x+cos(a)*r*.5,y+sin(a)*r*.5,z+h*(.62+.15*R())];limb(fork,e,.1+h*.008,.04,B,.2,2,4);tips.push(e)}
  const C=[x,y,z+h*.66];for(let i=0;i<round(h*4+16);i++){let u,v,w;do{u=R()*2-1;v=R()*2-1;w=R()*2-1}while(u*u+v*v+w*w>1);const p=[C[0]+u*r,C[1]+v*r,C[2]+w*h*.3],
   sky=clamp(.3+.5*w+.3*hypot(u,v)),col=mul(P.plane,(.75+.35*R())*(.8+.25*sky));clump(p,R()*PI,r*(.42+.15*R()),(R()-.5)*.5,col,unit([u,v,w+.3]),sky,R,R()<.35?'turn':'leaf')}}
 // ===== bay laurel / tanoak: several stems from one foot, a dense dark ovoid; under redwoods =====
 function bay(x,y,z,h){const R=RNG(x,y,17),B=DAY?[...P.bark,1]:P.bark,col=mul(P.bay,.85+.25*R());T.stats.trees++;const C=[x,y,z+h*.6];
  for(let i=0;i<3;i++){const a=i*2.1+R();K.post([x,y,z-.3],[x+cos(a)*h*.15,y+sin(a)*h*.15,z+h*.55],.12+h*.01,B,5,.06,3)}
  for(let i=0;i<round(h*3+10);i++){let u,v,w;do{u=R()*2-1;v=R()*2-1;w=R()*2-1}while(u*u+v*v+w*w>1);const p=[C[0]+u*h*.28,C[1]+v*h*.28,C[2]+w*h*.38],sky=clamp(.3+.5*w+.2*hypot(u,v));
   clump(p,R()*PI,h*(.16+.06*R()),(R()-.5)*.5,mul(col,.8+.3*R()),unit([u,v,w+.2]),sky,R)}}
 // ===== shrubs: coyote brush (a dull green dome) and manzanita (red stems, olive leaves) =====
 function shrub(x,y,z,r,kind='coyote'){const R=RNG(x,y,19),man=kind==='manzanita',col=mul(man?P.manz:P.coyote,.8+.35*R());
  if(man)for(let i=0;i<4;i++){const a=R()*TAU;K.post([x,y,z-.1],[x+cos(a)*r*.6,y+sin(a)*r*.6,z+r*.8],.05,DAY?[.62,.24,.16,1]:[.32,.12,.08],3,.02,3)}
  const n=man?9:12;for(let i=0;i<n;i++){const a=i*2.4+R(),e=R();spray([x+cos(a)*r*.18*e,y+sin(a)*r*.18*e,z+r*.10],a,r*(.75+.5*R()),.15+1.5*e*e,(R()-.5)*2.2,pick(DAY?SPR.leaf:SPR.needle,R),[...mul(col,.62+.5*R()),.5+.5*e])}}
 // ===== sword fern: fronds springing from one crown =====
 function fern(x,y,z,h){const R=RNG(x,y,21),col=mul(P.fern,.75+.4*R());
  if(!DAY){const a=R()*PI;for(const b of [a,a+PI/2]){const u=[cos(b)*h*.55,sin(b)*h*.55,0];K.q([x-u[0],y-u[1],z+h],[x+u[0],y+u[1],z+h],[x+u[0],y+u[1],z-.05],[x-u[0],y-u[1],z-.05],tint(col),2,[.48,.61,.99,1])}return}
  const n=7+floor(R()*4);for(let i=0;i<n;i++){const a=i*TAU/n+R()*.4;spray([x,y,z+.05],a,h*(.8+.4*R()),.7+.5*R(),(R()-.5)*.6,SPR.needle[0],[...mul(col,.85+.3*R()),.7])}}

 // ===== planting =====
 // a jittered grid over a box, thinned by noise; keep(x,y) false = nothing here; pick(x,y,r) plants the tree. One chunk per blk x blk cells
 function grove(o){const step=o.step||10,blk=o.blk||4,x0=o.x0,y0=o.y0,nx=Math.ceil((o.x1-x0)/step),ny=Math.ceil((o.y1-y0)/step),th=o.thin??0;
  for(let bi=0;bi<nx;bi+=blk)for(let bj=0;bj<ny;bj+=blk){K.put();for(let i=bi;i<min(nx,bi+blk);i++)for(let j=bj;j<min(ny,bj+blk);j++){
   const r=RNG(x0+i*step,y0+j*step,23),x=x0+(i+.15+.7*r())*step,y=y0+(j+.15+.7*r())*step;if(th&&vn(x*.013,y*.013)<th*r())continue;
   if(o.keep&&!o.keep(x,y))continue;if(T.clear&&T.clear(x,y))continue;o.pick(x,y,r)}}K.put()}
 // ----- the school: Redwood Academy stands in old-growth redwoods (docs/CAMPUS.md). Called by ../keep-up/academy.js in Keep Up's coordinates -----
 const where=p=>T.place?T.place(p):p;
 function schoolTree(p,h){const w=where(p);const go=()=>redwood(w[0],w[1],w[2]-.2,h<24?h:h*1.35);if(T.defer)T.Q.push(go);else go()}
 // the woods round the campus: rings out to about 420 m, densest close in; clear of the buildings, the lane south, the avenue east, the forecourt and the
 // page's own roads (TREES.clear). P(X, Y, Z) is academy.js's campus-to-page transform
 function schoolWoods(P,o={}){
  const go=()=>{const Pw=(X,Y)=>where(P(X,Y,0));
   // the page's own road, wherever it passes within 700 m of the school, keeps 13 m clear (unless the page gave TREES.clear)
   let clear=T.clear;if(!clear){const c=Pw(10,-10),pts=[];for(let s=-600;s<9000;s+=5){const p=at(s,0);if(hypot(p[0]-c[0],p[1]-c[1])<700)pts.push(s)}
    const lo=pts.length?min(...pts):0,hi=pts.length?max(...pts):0;clear=pts.length?roadClear(lo-20,hi+20,13,4):null}
   const inside=(X,Y)=>X>-92&&X<112&&Y>-84&&Y<64,lane=(X,Y)=>abs(X)<(Y<-70?13.5:16)&&Y<-50,avenue=(X,Y)=>X>56&&abs(Y+5.8)<(X<130?24:19),front=(X,Y)=>X>50&&X<150&&Y>-70&&Y<40;
   const edge=(X,Y)=>max(-92-X,X-112,-84-Y,Y-64,0);
   const plant=(X,Y,r)=>{if(inside(X,Y)||lane(X,Y)||avenue(X,Y)||front(X,Y))return;const e=edge(X,Y),w=Pw(X,Y);if(clear&&clear(w[0],w[1]))return;
    const z=gz(w[0],w[1],w[2]),h=(e<40?40:46)+r()*(e<40?36:40);
    if(e<60)redwood(w[0],w[1],z,h,{lod:e<10?0:1});else if(e<120&&r()<.15)fir(w[0],w[1],z,h*.6,{lod:1});else farRedwood(w[0],w[1],z,h);
    if(e<60&&r()<.35){const a=r()*TAU,d=3+r()*4,f=Pw(X+cos(a)*d,Y+sin(a)*d);fern(f[0],f[1],gz(f[0],f[1],f[2]),.7+r()*.5)}};
   K.group({...(DAY?{far:o.far||1500,fade:[(o.far||1500)*.72,o.far||1500]}:{}),from:-1e9,to:1e9},()=>{
    // close in: every 7 m; the middle ring every 11; the outer every 17
    for(const [R0,R1,step] of [[0,26,7.5],[26,120,11],[120,o.reach||(DAY?420:230),22]]){
     grove({x0:-92-R1,y0:-84-R1,x1:112+R1,y1:64+R1,step,blk:R0?5:6,keep:(X,Y)=>{const e=edge(X,Y);return e>=R0&&e<R1},pick:plant})}})};
  if(T.defer)T.Q.push(go);else go()}
 // somewhere nothing grows: within m metres of the road's middle line from s0 to s1 (a 32 m hash of points every ds metres)
 function roadClear(s0,s1,m=12,ds=4){const cell=32,H=new Map();m=min(m,31);for(let s=s0;s<=s1;s+=ds){const p=at(s,0),k=floor(p[0]/cell)*65536+floor(p[1]/cell);H.has(k)||H.set(k,[]);H.get(k).push(p)}
  return (x,y)=>{const i=floor(x/cell),j=floor(y/cell);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L=H.get((i+a)*65536+j+b);if(L)for(const p of L)if((p[0]-x)**2+(p[1]-y)**2<m*m)return true}return false}}
 function flush(){const q=T.Q.splice(0);T.defer=false;K.group(DAY?{far:1500,fade:[1080,1500]}:{},()=>q.forEach((f,i)=>{f();if(i%10===9)K.put()}));T.place=null}
 Object.assign(T,{redwood,farRedwood,fir,pine,cypress,eucalyptus,liveOak,valleyOak,farOak,plane,bay,shrub,fern,grove,schoolTree,schoolWoods,flush,roadClear,spray,bole,RNG});
 return T};
 return new Proxy({},{get:(o,k)=>(real||(real=make()))[k],set:(o,k,v)=>{(real||(real=make()))[k]=v;return true}})})();
