// ---------- AQUARIUS: the rest of the road. The Boatyards (the shore road along the bay, the old boatyard, the boat basin), the turnout with the view, ----------
// the summit, and the signs on the way up. The garage is in garage.js, the Cove in cove.js, the woods and the edges in land.js. The water's level and edge: land.js (WZ, waterD).
// The Boatyards are an old wooden-boat yard of the 1940s on the bay below Blackwood Pass (Sausalito's, renamed): sheds with slipways, a travel-lift, hulls on
// stands, houseboats, a basin of moored boats; Naomi's shop is its old machine shop. Bay Area colours: faded barn red, white-wash, weathered grey timber, rust.
function signBoard(s,x,row,w=1.6,h=.62,z=1.6){const F=K.frame(s,x);for(const u of [-w*.7,w*.7])K.post(F(u,.06,-.6),F(u,.06,z+h),.05,ASH,5);K.q(F(-w,-.04,z+h),F(w,-.04,z+h),F(w,-.04,z),F(-w,-.04,z),[1,1,1],6,rowUV(row));K.q(F(-w,.02,z+h),F(w,.02,z+h),F(w,.02,z),F(-w,.02,z),ASH,16)}
const BOATC=[[.92,.90,.84],[.16,.26,.42],[.86,.82,.70],[.62,.14,.11],[.30,.44,.38],[.95,.93,.88],[.20,.22,.26]],ANTI=[[.42,.14,.12],[.14,.18,.30],[.18,.20,.22]];
const SHEDC=[[.54,.25,.20],[.72,.70,.64],[.44,.48,.45],[.56,.44,.32],[.48,.50,.52]]   // w3-coast: weathered (was [.62,.27,.21],[.80,.78,.72],[.52,.58,.56],[.70,.52,.36],[.58,.62,.66])
,RUST=[.52,.40,.33],PILE=[.36,.31,.27];
// a frame at road point (s, x) standing on the ground (or at z), turned rot from the road's heading; u across, v along
const onG=(s,x,rot=0,z)=>{const o=at(s,x);o[2]=z??ground(o[0],o[1]);return K.frameAt(o,heading(s)+rot)};
// a hull: F has u across, v along (bow at +v), z up from the keel's foot. L long, B beam, D from the keel's foot to the sheer amidships. o.kind: 'sail' (fin keel,
// rudder, maybe a mast), 'work' (a wheelhouse forward of the middle), 'launch' (low cabin aft). Colours: o.top the topsides, o.anti the bottom, a stripe between.
function hull(F,L,B,D,o={}){const {q4,post,box}=K,N=10,M=6,top=o.top||BOATC[0],anti=o.anti||ANTI[0],wl=o.wl??D*.42,str=o.stripe||[.86,.84,.80];
 const half=t=>B/2*max(.02,1-((t-.42)/(t<.42?.70:.58))**2)**.6,keel=t=>D*(o.kind==='sail'?.32:.10)+D*.55*sm(.66,1,t)**1.6,sheer=t=>D*(1+.22*(t-.45)**2*4*(t>.45?1.4:.5)),P=(t,f,e)=>{const b=half(t),k=keel(t),h=sheer(t);return F(e*b*sin(f*PI/2)**.55,(t-.5)*L,k+(h-k)*(1-cos(f*PI/2))**.9)};
 const col=z=>z<wl-.04?anti:z<wl+.03?[.16,.17,.10]:z<wl+.12?str:z<wl+.2?mulc(top,.82):top;   // w3-coast: a band of weed at the waterline, the topsides grubby just above it
 for(let i=0;i<N;i++)for(let j=0;j<M;j++)for(const e of [-1,1]){const t0=i/N,t1=(i+1)/N,f0=j/M,f1=(j+1)/M,a=P(t0,f0,e),b=P(t1,f0,e),c=P(t1,f1,e),d=P(t0,f1,e),cz=F(0,0,0)[2],zc=(a[2]+c[2])/2-cz;
  if(e>0)q4(a,b,c,d,[0,0],[0,0],[0,0],[0,0],col(zc),16);else q4(b,a,d,c,[0,0],[0,0],[0,0],[0,0],col(zc),16)}
 // the transom and the deck
 for(let j=0;j<M;j++){const a=P(0,j/M,-1),b=P(0,j/M,1),c=P(0,(j+1)/M,1),d=P(0,(j+1)/M,-1);K.q(d,c,b,a,col((a[2]+d[2])/2-F(0,0,0)[2]),16)}
 for(let i=0;i<N;i++){const t0=i/N,t1=(i+1)/N;K.q(P(t0,1,-1),P(t1,1,-1),P(t1,1,1),P(t0,1,1),o.deck||[.78,.70,.58],11,[0,0,1,1],[0,0,1]);
  post(P(t0,1,1),P(t1,1,1),.04,[.32,.24,.18],4,.04,11);post(P(t0,1,-1),P(t1,1,-1),.04,[.32,.24,.18],4,.04,11)}
 const zs=sheer(.45);
 if(o.kind==='sail'){box(F,-.08,-L*.12,-D*.55,.08,L*.12,D*.36,anti,16);box(F,-.05,-L*.47,D*.05,.05,-L*.40,D*.62,anti,16);box(F,-B*.24,-L*.18,zs,B*.24,L*.16,zs+.55,o.cabin||[.94,.92,.86],16);
  for(const e of [-1,1])box(F,e*B*.24-.01,-L*.12,zs+.25,e*B*.24+.01,L*.1,zs+.42,[.16,.2,.24],7);
  if(o.mast){post(F(0,L*.12,zs),F(0,L*.12,zs+L*1.25),.07,[.82,.83,.84],6,.05,16);post(F(0,L*.12,zs+1.1),F(0,-L*.3,zs+1.2),.05,[.82,.83,.84],5,.05,16);box(F,-.16,-L*.3,zs+1.1,.16,L*.1,zs+1.42,o.sail||[.16,.26,.42],16)}}
 else if(o.kind==='work'){box(F,-B*.32,L*.02,zs,B*.32,L*.28,zs+2.1,o.cabin||[.94,.93,.88],13,1.2);for(const e of [-1,1])for(let k=0;k<3;k++){const v=L*.05+k*L*.075;box(F,e*B*.32-.02,v,zs+1.2,e*B*.32+.02,v+L*.055,zs+1.8,[.14,.17,.2],7)}
  box(F,-B*.34,L*.01,zs+2.1,B*.34,L*.29,zs+2.22,[.3,.3,.32],16);post(F(0,L*.16,zs+2.2),F(0,L*.16,zs+6),.07,[.86,.86,.84],6,.05,16);post(F(0,L*.16,zs+4.6),F(0,-L*.3,zs+1.6),.05,[.86,.86,.84],5,.05,16)}
 else if(o.kind==='launch'){box(F,-B*.3,-L*.3,zs,B*.3,L*.05,zs+1.3,o.cabin||[.70,.54,.36],11,1);box(F,-B*.33,-L*.32,zs+1.3,B*.33,L*.07,zs+1.4,[.92,.9,.86],16)}}
// a boat on the hard: on blocks under the keel and four steel stands with pads
function onStands(s,x,rot,L,B,D,o){const g=onG(s,x,rot),lift=o.kind==='sail'?D*.55+.25:.55;const F=(u,v,z)=>g(u,v,z+lift);hull(F,L,B,D,o);
 for(const v of [-L*.18,L*.18])K.box(g,-.3,v-.4,0,.3,v+.4,lift+.05,[.52,.42,.30],11,.5);
 for(const v of [-L*.22,L*.2])for(const e of [-1,1]){const w=B*.5*.95,pz=lift+D*.42;K.post(g(e*(w+.5),v,0),g(e*(w+.08),v,pz),.05,[.62,.30,.18],5,.04,16);K.post(g(e*(w+.5)-.3*e,v-.3,0),g(e*(w+.5),v,.05),.03,[.62,.30,.18],4,.03,16);K.post(g(e*(w+.5)-.3*e,v+.3,0),g(e*(w+.5),v,.05),.03,[.62,.30,.18],4,.03,16)}}
// a boat afloat at (world point p), facing h
function afloat(p,h,L,B,D,o){const g=K.frameAt([p[0],p[1],WZ-D*(o.kind==='sail'?.72:.48)],h);hull(g,L,B,D,o)}
// a timber boat shed: gable end to the water, ridge across the road. u0..u1 across (x), v0..v1 along (s), from a frame on the road's s at x=0
function boatShed(s0,s1,x0,x1,H,c,o={}){if(typeof bldShed==='function')return bldShed(s0,s1,x0,x1,H,c,o);   // boatyard-buildings: buildings.js
 const {q,post,box}=K,sm_=(s0+s1)/2,F=onG(sm_,0,0,o.z??height(sm_)-.02),w=(s1-s0)/2,R=o.rise??(x1-x0)*0+w*.55,roof=o.roof||RUST,wall=(P,L,h,dark)=>q(P(0,h),P(L,h),P(L,0),P(0,0),dark?mulc(c,.9):c,13,[0,h,L,0]);
 // the long sides (along x), the gable ends (along s), the roof; the water end open when o.open
 const Q=(e,A_,B_,C_,D_,...r)=>e>0?q(A_,B_,C_,D_,...r):q(B_,A_,D_,C_,...r);
 for(const e of [-1,1]){const v=e*w;Q(e,F(x0,v,H),F(x1,v,H),F(x1,v,o.z0??-3),F(x0,v,o.z0??-3),mulc(c,e>0?1:.92),13,[x0,H,x1,o.z0??-3]);
  for(let x=x0+2;x<x1-1;x+=3.2)box(F,x,v-e*.04,H-2.3,x+1.6,v+e*.06,H-1.1,[.18,.2,.22],7);
  Q(-e,F(x0-.4,v+e*.5,H-.1),F(x1+.4,v+e*.5,H-.1),F(x1+.4,0,H+R),F(x0-.4,0,H+R),roof,26,[x0,0,x1,10])}
 for(const [x,isOpen,e] of [[x0,o.openRoad,-1],[x1,o.open,1]]){const P=(v,z)=>F(x,v,z);if(isOpen){Q(e,P(w,H),P(-w,H),P(-w,H-1.2),P(w,H-1.2),c,13,[0,H,2*w,H-1.2]);{const P2=(v,z)=>F(x-e*2.6,v,z);Q(e,P2(w*.98,H-1.2),P2(-w*.98,H-1.2),P2(-w*.98,o.z0??-3),P2(w*.98,o.z0??-3),[.15,.12,.10],5);q(P(w*.98,H-1.2),P2(w*.98,H-1.2),P2(-w*.98,H-1.2),P(-w*.98,H-1.2),[.2,.16,.13],5)}
   for(const k of [-1,1])Q(e,P(k*w,H-1.2),P(k*(w-1.2),H-1.2),P(k*(w-1.2),o.z0??-3),P(k*w,o.z0??-3),c,13)}
  else Q(e,P(w,H),P(-w,H),P(-w,o.z0??-3),P(w,o.z0??-3),c,13,[0,H,2*w,o.z0??-3]);if(e>0)K.tri(P(w,H),P(-w,H),P(0,H+R),[0,H],[2*w,H],[w,H+R],c,13);else K.tri(P(-w,H),P(w,H),P(0,H+R),[0,H],[2*w,H],[w,H+R],c,13)}
 if(o.ghost){const [a,b,cc,d]=shopUV('ghost'),N=unit(sub(F(x0-1,0,0),F(x0,0,0)));q(F(x0-.06,w*.92,H-.5),F(x0-.06,-w*.92,H-.5),F(x0-.06,-w*.92,H-3.4),F(x0-.06,w*.92,H-3.4),[1,1,1],25,[a,b,cc,d],N)}
 return F}
// timber piles: a post driven into the bay with a dark tide line
function pile(p,h=2.2,r=.18){K.post([p[0],p[1],WZ-3],[p[0],p[1],WZ+.4],r,[.20,.22,.18],6,r,5);K.post([p[0],p[1],WZ+.4],[p[0],p[1],WZ+h],r,PILE,6,r*.92,11)}
// the bay's water, as far as it reaches round the Boatyards: big quads over everything within reach of it; the land stands above it
// w4-boatyards: the foam is no longer laid on 20 m of water off every shore (co.r over .41 foamed, so the basin was white-blotched); it lines the quays and
// the piles as strips of their own (boatyard.js). Near the yard the water is drawn in 5 m cells, so the basin can be murky (co.g) and dark where the sheds,
// the boats and the trees stand over it (co.b): basinTone()
function basinTone(x,y){const dx=x-BASF.o[0],dy=y-BASF.o[1],a=A.door+dx*BASF.u[0]+dy*BASF.u[1],b=dx*BASF.r[0]+dy*BASF.r[1],[s0,s1]=BASIN.s,[x0,x1]=BASIN.x;
 const inB=sm(s1+140,s1+20,a)*sm(s0-30,s0+4,a)*sm(x1+40,x1+6,b)*sm(x0-30,x0+2,b),shore=sm(140,30,x-bayX(y))*sm(-900,-760,a)*.55;
 const mk=max(inB,shore),wd=waterD(x,y);let rb=sm(-14,-1,wd)*.9;if(inB>.5)rb=max(rb,sm(x1-16,x1-1,b)*.95,sm(s0+12,s0,a)*.8);return [mk,rb]}
function bayWater(){K.group({far:4000,flat:1},()=>{const G=40,S=5;for(let x=2200;x<4600;x+=G)for(let y=-1000;y<3200;y+=G){const c=[[x,y],[x+G,y],[x+G,y+G],[x,y+G]],d=c.map(([a,b])=>waterD(a,b));if(min(...d)>18)continue;
  const near=c.some(([a,b])=>basinTone(a,b)[0]>.02)||hypot(x+G/2-BASF.o[0],y+G/2-BASF.o[1])<260;
  if(!near){const sh=d.map(v=>[.45*clamp(1-max(0,-v)/60),1,1,1]);K.q4(...c.map(([a,b])=>[a,b,WZ]),[0,0],[0,0],[0,0],[0,0],sh,14,[0,0,1]);continue}
  const T=(a,b)=>{const v=waterD(a,b),[mk,rb]=basinTone(a,b);return [.45*clamp(1-max(0,-v)/60),1-mk,1-rb,1]};
  for(let i=0;i<G;i+=S)for(let j=0;j<G;j+=S){const cc=[[x+i,y+j],[x+i+S,y+j],[x+i+S,y+j+S],[x+i,y+j+S]];if(min(...cc.map(([a,b])=>waterD(a,b)))>6)continue;
   K.q4(...cc.map(([a,b])=>[a,b,WZ]),[0,0],[0,0],[0,0],[0,0],cc.map(([a,b])=>T(a,b)),14,[0,0,1])}}K.put()})}
function boatyards(){
 bayWater();
 const {q,post,box}=K,E=BAYEDGE;
 K.group({to:700,far:1400},()=>{
  // ---- along the shore road: rock on the bank, old piles in the water, a low timber rail and bollards on the bay side, poles and wires on the hill side
  for(let s=roadStart+6;s<-735;s+=2.6){const p=at(s,E-4+rnd()*6);boulder(p[0],p[1],WZ-.6+rnd()*1.6,.6+rnd()*1.1,floor(s*7),[.70,.68,.62]);if(s%26<2.6)K.put()}
  for(let s=roadStart+10;s<-740;s+=3){const t=min(s+3,-740);post(at(s,8.6,-.3),at(s,8.6,.7),.09,[.56,.48,.40],5,.09,11);post(at(s,8.6,.62),at(t,8.6,.62),.05,[.62,.54,.46],4,.05,11)}
  for(let i=0;i<46;i++){const s=roadStart+20+rnd()*(-760-roadStart),p=at(s,E+10+rnd()**1.6*90);for(let k=0;k<1+floor(rnd()*4);k++)pile([p[0]+(rnd()-.5)*1.4,p[1]+(rnd()-.5)*1.4],.6+rnd()*2.2,.14+rnd()*.08)}
  K.put();
  for(let s=roadStart+30;s<A.corner-20;s+=42){const b=at(s,-8.8,-.4),t=at(s,-8.8,9.2),F=K.frame(s,-8.8);post(b,t,.13,[.42,.34,.27],6,.11,11);box(F,-1.4,-.08,8.4,1.4,.08,8.6,[.40,.32,.26],11);for(const u of [-1.2,0,1.2])post(F(u,0,8.6),F(u,0,8.85),.04,[.9,.9,.86],5);
   const n=at(s+42,-8.8);for(const u of [-1.2,1.2]){const a=F(u,0,8.82),bb=K.frame(s+42,-8.8)(u,0,8.82),m=mul(add(a,bb),.5);m[2]-=.55;post(a,m,.012,[.08,.08,.08],3);post(m,bb,.012,[.08,.08,.08],3)}}
  K.put();
  // ---- the houseboats: a pier out into the bay with five of them along it, gay colours, pots on the decks
  {const s0=-1150,F=onG(s0,E-2,0,WZ+1.1);for(let u=0;u<66;u+=2){box(F,u,-1.3,0,u+2,1.3,.18,mulc([.62,.54,.46],.85+.3*hsh(u,1)),11,.5);if(u%6===0)for(const e of [-1.3,1.3])post(F(u,e,-3),F(u,e,1.0),.13,PILE,6,.12,11)}
   for(const [u,e,c,w,d] of [[10,1,[.95,.78,.36],6,9],[22,1,[.52,.72,.80],5.5,8],[36,1,[.86,.42,.36],6.5,10],[16,-1,[.66,.78,.58],6,9],[34,-1,[.96,.94,.88],7,10],[50,-1,[.48,.56,.74],5.5,8]]){
    const G=K.frameAt(F(u,e*(1.3+d/2+.3),-.75),heading(s0)+(e>0?0:PI));box(G,-w/2-.3,-d/2-.3,-1.2,w/2+.3,d/2+.3,.35,[.30,.30,.30],5);const H_=K.frameAt(G(0,-d/2+.4,.35),heading(s0)+(e>0?0:PI));house(H_,w,d-.8,{floors:1,col:c,roof:[.42,.40,.38],rise:1.6,bay:2.2,trimc:WHITE});
    for(let k=0;k<3;k++)post(G(-w/2+.6+k*.5,-d/2-.1,.35),G(-w/2+.6+k*.5,-d/2-.1,.62),.16,[.62,.30,.20],6,.2,5)}}
  K.put();
  // ---- boats lying at moorings out in the bay
  for(let i=0;i<14;i++){const s=roadStart+60+i*(A.corner-roadStart)/14+rnd()*20,p=at(s,E+50+rnd()**1.3*260);const k=rnd();afloat(p,rnd()*TAU,k<.6?8+rnd()*4:9,k<.6?2.9:3.2,1.6,{kind:k<.6?'sail':k<.85?'work':'launch',mast:1,top:BOATC[floor(rnd()*BOATC.length)],anti:ANTI[floor(rnd()*3)],sail:[[.16,.26,.42],[.62,.14,.11],[.30,.44,.38]][i%3]});if(i%4===3)K.put()}
  K.put();
  // ---- the hill side of the shore road: cottages on the slope, a chandlery at the yard
  for(const [s,x,w,d,c,o] of [[-1210,-15,7,8,[.86,.80,.62],{}],[-1030,-17,8,9,[.62,.70,.66],{porch:1}],[-880,-16,7,8,[.95,.93,.88],{}],[-560,-12.5,11,8,[.80,.42,.34],{trade:1,floors:2}]]){
   if(s===-560&&typeof bldChandlery==='function')continue;   // boatyard-buildings: buildings.js builds the chandlery
   const F=onG(s,x,-PI/2);house(F,w,d,{floors:o.floors||2,col:c,roof:[.46,.44,.42],trimc:WHITE,...o});K.put()}
  if(typeof bldChandlery!=='function'){const F=onG(-560,-12.5,-PI/2),[a,b,c,d]=shopUV('chand'),N=unit(sub(F(0,-1,0),F(0,0,0)));q(F(-4.6,-.25,4.35),F(4.6,-.25,4.35),F(4.6,-.25,3.5),F(-4.6,-.25,3.5),[1,1,1],25,[a,b,c,d],N)}
  // ---- the boatyard on the shore road: the hardstand (concrete, stained), the bulkhead along its edge, the big shed, the small shed, the travel-lift
  for(let s=-720;s<-336;s+=6)for(let x=7.4;x<E;x+=6){const a=min(s+6,-336),b=min(x+6,E),g=.44+.06*hsh(s,x);q(at(s,b,.03),at(a,b,.03),at(a,x,.03),at(s,x,.03),[g*1.1,g*1.04,g*.92],5,[0,0,1,1],[0,0,1])}
  for(let s=-720;s<-336;s+=2.5){const t=min(s+2.5,-336);q(at(s,E,.05),at(t,E,.05),at(t,E,WZ-height(s)-1.5),at(s,E,WZ-height(s)-1.5),mulc([.50,.42,.34],.85+.3*hsh(s,2)),11,[s,0,t,2]);post(at(s,E+.2,-4.5),at(s,E+.2,.35),.17,PILE,6,.17,11);post(at(s,E-.1,.12),at(t,E-.1,.12),.13,[.48,.40,.32],4,.13,11)}
  K.put();
  boatShed(-662,-638,9,42,8.2,SHEDC[0],{open:1,ghost:1,z0:-5.5});
  // its slipway: two rails and sleepers from inside the shed down into the water, a cradle on it with a hull
  {const F=onG(-650,0,0,height(-650)-.02);for(let x=12;x<60;x+=.8){const z=-.02-max(0,x-24)*.16;box(F,x,-2.2,z-.2,x+.25,2.2,z,[.30,.24,.18],11)}for(const e of [-1.2,1.2])post(F(12,e,.05),F(60,e,.05-36*.16),.06,[.36,.32,.30],4,.06,16);
   const G=(u,v,z)=>F(v+19,-u,z+.2);hull(G,11,3.4,2.0,{kind:'work',top:BOATC[4],anti:ANTI[0],cabin:[.92,.88,.78]})}
  boatShed(-602,-586,10,26,6.2,SHEDC[2],{openRoad:1});
  {const F=onG(-594,0,0,height(-594)-.02);const G=(u,v,z)=>F(v+18,-u,z+1.2);hull(G,9,2.8,1.7,{kind:'sail',top:BOATC[5],anti:ANTI[1]});for(let k=0;k<5;k++)box(F,12+k*.9,-4.8,0,12.6+k*.9,-4.2,.25+k*.12,[.55,.45,.33],11,.5)}
  // the travel-lift well: two concrete piers into the bay and the lift straddling it, a boat in its slings coming out
  {const F=onG(-532,0,0,height(-532)-.02);for(const v of [-7.6,7.6]){box(F,E-1,v-1.5,-4.5,E+22,v+1.5,0,[.62,.61,.58],8,2);for(let x=E;x<E+22;x+=4)post(F(x,v+1.6*Math.sign(v),-.1),F(x,v+1.6*Math.sign(v),.5),.12,[.9,.86,.2],6,.12,16)}
   const B=[.16,.34,.62],lx=E+9;for(const v of [-7.6,7.6])for(const x of [lx-4.5,lx+4.5]){box(F,x-.3,v-.3,1.0,x+.3,v+.3,10.5,B,16);post(F(x,v-.55,.55),F(x,v+.55,.55),.55,[.08,.08,.09],12,.55,16)}
   for(const x of [lx-4.5,lx+4.5])box(F,x-.4,-8,10.5,x+.4,8,11.6,B,16);for(const v of [-7.6,7.6])box(F,lx-4.8,v-.35,10.5,lx+4.8,v+.35,11.4,B,16);box(F,lx+4.9,-7.4,5.5,lx+6.2,-5.6,7.2,[.95,.86,.2],16);
   const G=(u,v,z)=>F(lx+v*.0+u*0+v,-u,z);for(const x of [lx-2.6,lx+2.6])for(const e of [-1,1])post(F(x,e*1.7,10.5),F(x,e*1.25,1.9),.03,[.12,.12,.12],3);
   {const H=(u,v,z)=>F(lx+v,-u,z+1.0);hull(H,10.5,3.3,1.9,{kind:'sail',mast:0,top:BOATC[1],anti:ANTI[0]})}}
  K.put();
  // hulls on stands along the hardstand
  for(const [s,x,L,B,D,o] of [[-500,16,10,3.2,1.9,{kind:'sail',top:BOATC[0],anti:ANTI[1],mast:1}],[-472,15,12,3.8,2.2,{kind:'work',top:BOATC[3],anti:ANTI[2],cabin:WHITE}],[-444,16,9,3.0,1.8,{kind:'sail',top:BOATC[4],anti:ANTI[0]}],
   [-416,15.5,8,2.7,1.4,{kind:'launch',top:BOATC[5],anti:ANTI[0]}],[-390,16,11,3.4,2.0,{kind:'sail',top:BOATC[2],anti:ANTI[1],mast:1,sail:[.62,.14,.11]}],[-362,15,9.5,3.1,1.8,{kind:'work',top:BOATC[6],anti:ANTI[0],cabin:[.88,.84,.72]}]]){onStands(s,x,PI/2*0+.08*(hsh(s,1)-.5),L,B,D,o);K.put()}
  // the yard's sign at the corner, a skip, timber, drums
  signBoard(-352,-9.6,5,2.4,.66,2.0);
  {const F=onG(-470,10.4,.4);box(F,-1.1,-2,0,1.1,2,1.4,[.22,.38,.30],16);box(F,-1.15,-2.05,1.3,1.15,2.05,1.45,[.18,.30,.24],16)}
  for(let k=0;k<6;k++){const F=onG(-430+k*.1,9.8+k*.0,0,height(-430)+k*.22);box(F,-.6,-3,0,.6,3,.2,[.60,.50,.38],11,.5)}
  for(const [s,x,c] of [[-404,9.4,[.18,.30,.52]],[-403,10.3,[.70,.20,.14]],[-402.2,9.6,[.20,.22,.24]]]){const p=at(s,x);p[2]=height(s);post(p,add(p,[0,0,.9]),.29,c,12,.29,16)}
  K.put();
  // ---- up the lane: the quay along the boat basin on the right, a float with boats on it, the basin's far bank with its sheds; hulls on the hard on the left
  for(let s=-296;s<16;s+=2.5){const t=min(s+2.5,16);if(s>-275&&s<-266){q(at(s,13.6,.04),at(t,13.6,.04),at(t,13.6,-1.2),at(s,13.6,-1.2),[.40,.36,.30],11,[s,0,t,1]);continue}q(at(s,13.6,.04),at(t,13.6,.04),at(t,13.6,WZ-height(s)-1.4),at(s,13.6,WZ-height(s)-1.4),mulc([.50,.42,.34],.85+.3*hsh(s,4)),11,[s,0,t,2]);post(at(s,13.8,-4.4),at(s,13.8,.32),.17,PILE,6,.17,11);post(at(s,13.5,.1),at(t,13.5,.1),.13,[.48,.40,.32],4,.13,11)}
  for(let s=-296;s<16;s+=6)for(let x=7.3;x<13.6;x+=6.3){const a=min(s+6,16),g=.46+.05*hsh(s,x+3);q(at(s,13.6,.03),at(a,13.6,.03),at(a,x,.03),at(s,x,.03),[g*1.08,g*1.03,g*.93],5,[0,0,1,1],[0,0,1])}
  for(let s=-286;s<10;s+=11){const F=K.frame(s,12.6);post(F(0,0,0),F(0,0,.55),.16,[.12,.13,.14],8,.13,16);post(F(0,0,.55),F(0,0,.62),.2,[.12,.13,.14],8,.2,16)}
  K.put();
  {const z=WZ+.45;for(let s=-262;s<-30;s+=2){const F=onG(s,0,0,z);box(F,20,0,-.5,23,2,0,mulc([.66,.58,.48],.88+.24*hsh(s,7)),11,.5)}
   for(const s of [-240,-200,-160,-120,-80]){const F=onG(s,0,0,z);box(F,23,-.6,-.5,36,.6,0,[.64,.56,.46],11,.5);for(const x of [23,29.5,36])post(F(x,-.7,-3),F(x,-.7,1.1),.13,PILE,6,.12,11)}
   {const F=onG(-150,0,0,0);const a=F(13.4,0,height(-150)+.05),b=F(20,0,z);for(const e of [-.6,.6]){const A_=add(a,[0,e,0]),B_=add(b,[0,e,0]);post(A_,B_,.05,[.6,.6,.6],4);post(add(A_,[0,0,.9]),add(B_,[0,0,.9]),.03,[.6,.6,.6],4)}K.q(add(a,[0,-.6,0]),add(a,[0,.6,0]),add(b,[0,.6,0]),add(b,[0,-.6,0]),[.5,.5,.5],16)}
   for(const [s,side,L,o] of [[-250,1,8.5,{kind:'sail',mast:1,top:BOATC[0],anti:ANTI[1],sail:[.16,.26,.42]}],[-212,-1,9.5,{kind:'work',top:BOATC[4],anti:ANTI[0]}],[-188,1,7.5,{kind:'launch',top:BOATC[2],anti:ANTI[1]}],[-140,-1,10,{kind:'sail',mast:1,top:BOATC[5],anti:ANTI[0],sail:[.62,.14,.11]}],[-100,1,8,{kind:'sail',mast:1,top:BOATC[1],anti:ANTI[2],sail:[.30,.44,.38]}],[-60,-1,8.5,{kind:'launch',top:BOATC[6],anti:ANTI[0]}]]){
    if(0){const p=at(s+side*6,29.5+side*3.4);afloat(p,heading(s)+(side>0?0:PI),L,L*.34,1.6,o)}}}   // w4-boatyards: these six bob now (boatyard.js FLOATS, pieces)
  K.put();
  {let i=0;for(const s of [-272,-246,-220,-194,-168,-142,-116]){const c=SHEDC[i++%5];boatShed(s-11,s+11,78,96,5.2+hsh(s,2)*1.4,c,{openRoad:i%3===0,z:height(s)-.02,rise:2.6});K.put()}
   for(let s=-280;s<-100;s+=2.5){const t=s+2.5;q(at(s,74,.05),at(t,74,.05),at(t,74,WZ-height(s)-1.2),at(s,74,WZ-height(s)-1.2),mulc([.50,.42,.34],.85+.3*hsh(s,9)),11,[s,0,t,2])}}
  for(const [s,x,L,o] of [[-276,-24,10,{kind:'sail',mast:1,top:BOATC[2],anti:ANTI[0]}],[-250,-30,12,{kind:'work',top:BOATC[3],anti:ANTI[2],cabin:WHITE}],[-222,-22,8.5,{kind:'launch',top:BOATC[0],anti:ANTI[1]}],[-196,-34,9,{kind:'sail',top:BOATC[1],anti:ANTI[0]}]])onStands(s,x,PI/2+.1*(hsh(s,3)-.5),L,L*.33,L*.19,o);
  K.put();
 })}
// the turnout on the open ridge, with the whole bay to the right, and the summit
function heights(){
 K.group({from:1800,to:6000,far:900},()=>{
  // gravel lies on whichever is higher, the road's edge or the ground, so no grass comes up through it
  const gq=(s,x,z)=>{const p=at(s,x,z),g=ground(p[0],p[1])+.03;if(g>p[2])p[2]=g;return p};
  // the turnout: gravel beside the road, a low wall at its edge (land.js WALLS), a sign before it
  for(let s=A.view-60;s<A.view+60;s+=4){const w=s<A.view-40||s>A.view+40?sm(A.view-60,A.view-40,s)*(1-sm(A.view+40,A.view+60,s)):1;K.q(gq(s,5.4,-.02),gq(s+4,5.4,-.02),gq(s+4,5.4+w*4.6,-.04),gq(s,5.4+w*4.6,-.04),[.48,.45,.40],21,[s/4,0,(s+4)/4,1],[0,0,1])}
  signBoard(A.view-120,7.4,3);
  // the summit: a lay-by on the right, a gravel turning place, the sign with the height, and the radio mast on the knoll
  for(let s=A.fin+10;s<A.fin+120;s+=4){const w=sm(A.fin+10,A.fin+30,s)*(1-sm(A.fin+95,A.fin+120,s));K.q(gq(s,5.4,-.02),gq(s+4,5.4,-.02),gq(s+4,5.4+w*9,-.05),gq(s,5.4+w*9,-.05),[.48,.45,.40],21,[s/4,0,(s+4)/4,2],[0,0,1])}
  signBoard(A.fin-6,7.6,4,1.9,.62,1.7);
  {const p=at(A.fin+70,46);p[2]=ground(p[0],p[1])-.5;const F=K.frameAt(p,.3);for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])K.post(F(a*2.2,b*2.2,0),F(a*.25,b*.25,38),.09,ASH,4,.06,16);
   for(let h=4;h<38;h+=4){const k=2.2*(1-h/40);for(const [a,b,c,d] of [[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]])K.post(F(a*k,b*k,h),F(c*k,d*k,h),.04,h%8?ASH:[1.2,.3,.25],4,.04,16)}
   K.box(F,-1.6,-1.2,-.3,1.6,1.2,2.4,[.82,.82,.80],13,1);K.post(F(0,0,38),F(0,0,41),.08,[1.2,.3,.25],6,.04,16)}
  // a cattle grid and a gate post at the top, the road beyond going down among oaks
  for(let i=0;i<14;i++){const x=-4.4+i*.68;K.q(at(A.fin+140,x,.03),at(A.fin+140,x+.08,.03),at(A.fin+142.4,x+.08,.03),at(A.fin+142.4,x,.03),[.4,.4,.42],16,[0,0,1,1],[0,0,1])}
  for(const e of [-1,1])K.post(at(A.fin+141,e*6,-.4),at(A.fin+141,e*6,1.3),.12,[.85,.72,.56],6)
 })}
