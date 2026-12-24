// ---------- CAPRICORN: the mountain road's own sides (w3-mountain, wave 3, 23 Dec) ----------
// Everything from the road out to a few hundred metres; the far view is the shared far world's (w3-farworld).
//  - cutFaces()   where the road is benched into the hill (land.js ground(): gBank), the cut is faced with broken rock (k 33, day.js), a gravel ditch
//                 at its foot, stones fallen out of it
//  - outWalls()   dressed-stone retaining walls under the road on the outside of the hairpins, where it is built out over the fall
//  - turnouts()   gravel turnouts on the downhill side of the longer straights, where the view opens (LEVEL and CLEAR: run before the land is built)
//  - chaparral()  manzanita, coyote brush and toyon close along the verges of the climb and the far side; live oaks leaning over the road from the
//                 bank; redwood pockets with bay and fern in the gullies of the face
//  - poles()      the county's telephone line along the hills road and the lane: cedar poles, a crossarm, glass insulators, three sagging wires
//  - understory() School Hill: sword fern, redwood sorrel, fallen logs, stumps and young bay under the redwoods
// Random numbers come from where a thing stands (R), so the page's other draws (rnd) do not move.
const R=(a,b=0)=>hsh(a*.731+b*1.37,b*.913-a*.27);
const onClimb=s=>s>6&&s<M.top-6||s>M.upper+6&&s<M.city-12;
const hairpins=()=>MTN.corners.filter(c=>c.kind!=='bend');

// the rock face of a cut: rows across the road every 2.5 m, joined into a faceted strip while the bank goes on. Profile (out from the road, up):
// the ditch's floor, a steep broken face in three steps, its crest, then the land behind
function cutFaces(){
 // where the cuts are: lengths of 18 to 80 m of rock, then 8 to 38 m where the bank has grassed over; at each end the face tapers into the grass bank
 const CUTS={},cutT=(s,e)=>{const L=CUTS[e];for(const [a,b] of L)if(s>a-6&&s<b+6)return sm(a-6,a+2,s)*(1-sm(b-2,b+6,s));return 0};
 for(const e of [-1,1]){const L=CUTS[e]=[];let s=0;while(s<M.city){const len=18+R(s,e*3)**1.3*62;L.push([s,s+len]);s+=len+8+R(s,e*5)*30}}
 // a smooth-ish random along the road: big blocks (7.5 m) with a little row-to-row jitter
 const cj=(s,e,i)=>{const a=floor(s/7.5),f=sm(0,1,s/7.5-a);return mix(R(a*5+i,e*7+3),R(a*5+5+i,e*7+3),f)*.72+R(floor(s/2.5)*3+i,e*7+11)*.28};
 const rowAt=(s,e)=>{const w=pavedAt(s),z=height(s),p=at(s,e*(w+7.2));const zt=ground(p[0],p[1])-z;if(gBank<.12||zt<1.6)return null;
  const j=i=>cj(s,e,i),q=at(s,e*(w+9.5)),zb=ground(q[0],q[1])-z,t=cutT(s,e)*sm(1.6,2.6,zt);
  // the rock: an upright foot, an undercut where a shale bed weathers back under a sandstone one (some rows), a ledge part way up, the upper face, a crest
  const und=j(10)<.3?1:0;
  const XR=[w+.80,w+.95+.25*j(1)+.35*und,w+.85+.35*j(2),w+1.55+.8*j(3),w+1.75+1.0*j(4),w+2.7+1.0*j(8),w+9.5],ZR=[-.36,zt*(.26+.10*j(5)),zt*(.40+.08*j(6)),zt*(.52+.08*j(9)),zt*(.82+.12*(j(7)-.5)),zt*.99,zb-.12];
  // the grassed bank: the same seven points along a smooth curve back from the ditch
  const XG=[w+.80,w+1.3,w+1.9,w+2.6,w+3.6,w+5.2,w+9.5],ZG=[-.36,zt*.10,zt*.22,zt*.36,zt*.58,zt*.84,zb-.12];
  const X=XR.map((x,i)=>mix(XG[i],x,t)),Z=ZR.map((z,i)=>mix(ZG[i],z,t));
  const row=X.map((x,i)=>at(s,e*x,Z[i])).map((P,i)=>(P.v=Z[i]+.36,P));row.t=t;row.zt=zt;row.X=X;row.Z=Z;return row};
 const runs=[[8,M.top-6],[M.upper+8,M.city-14]];
 // a fractured block standing out of the face: eight corners jittered, its uv from where it is (k 33 reads metres along and up)
 const block=(c,h,a,b,cz,id,z0,col)=>{const F=K.frameAt(c,h),J=i=>(R(id,i)-.5)*.3,P=[];for(let i=0;i<8;i++){const u=(i&1?a:-a)*(1+J(i)),v=(i&2?b:-b)*(1+J(i+8)),z=(i&4?cz:-cz)*(1+J(i+16));P.push(F(u,v,z))}
  const uv=p=>[(p[0]+p[1])*.7,p[2]-z0];for(const f of [[4,5,7,6],[1,0,2,3],[0,1,5,4],[3,2,6,7],[2,0,4,6],[1,3,7,5]]){const [A,B,C,D]=f.map(i=>P[i]);K.q4(A,B,C,D,uv(A),uv(B),uv(C),uv(D),col,33)}};
 K.group({far:1200},()=>{let n=0;
  for(const [a,b] of runs)for(const e of [-1,1]){let prev=null,ps=0;
   for(let s=a;s<=b;s+=2.5){const row=rowAt(s,e);
    if(row&&prev){const rock=(row.t+prev.t)/2>.5,tint=[.92+.16*R(s,e),.92+.12*R(e,s),.90+.12*R(s+3,e)],z0=height(s);
     for(let i=0;i<row.length-1;i++){const A=prev[i],B=row[i],C=row[i+1],D=prev[i+1],up=i<row.length-2&&rock;
      const c=up?tint:[.92,.30,.94,0];
      if(e>0)K.q4(A,B,C,D,[ps,A.v],[s,B.v],[s,C.v],[ps,D.v],c,up?33:10,undefined);else K.q4(B,A,D,C,[s,B.v],[ps,A.v],[ps,D.v],[s,C.v],c,up?33:10,undefined)}
     // the ditch at its foot: gravel from the paving's edge down to the face
     const w0=pavedAt(ps),w1=pavedAt(s),G=[.60,.56,.50],g=(m,x,z)=>at(m,e*x,z);
     if(e>0)K.q4(g(ps,w0,-.03),g(s,w1,-.03),g(s,w1+.80,-.36),g(ps,w0+.80,-.36),[0,ps],[0,s],[.8,s],[.8,ps],G,21);else K.q4(g(s,w1,-.03),g(ps,w0,-.03),g(ps,w0+.80,-.36),g(s,w1+.80,-.36),[0,s],[0,ps],[.8,ps],[.8,s],G,21);
     if(rock){const zt=row.zt,hd=heading(s);
      // talus: a wedge of broken stone against the foot of the face
      const tz=.25+.35*R(s,e*13),T=[g(ps,w0+.62,-.33),g(s,w1+.62,-.33),g(s,row.X[1]+.05,row.Z[1]*tz),g(ps,prev.X[1]+.05,prev.Z[1]*tz)];
      if(e>0)K.q4(T[0],T[1],T[2],T[3],[ps*.7,0],[s*.7,0],[s*.7,.6],[ps*.7,.6],[.30,.28,.25],21);else K.q4(T[1],T[0],T[3],T[2],[s*.7,0],[ps*.7,0],[ps*.7,.6],[s*.7,.6],[.30,.28,.25],21);
      // fractured blocks standing out of the face, sandstone beds broken along their joints
      if(R(s*1.3,e*5)<.42){const zz=zt*(.15+.6*R(s,e*17)),xb=mix(row.X[1],row.X[4],zz/zt)-.1,p=at(s+R(e,s*3)*2,e*xb,zz);block(p,hd+(R(s,e*19)-.5)*.5,.35+.5*R(s,21),.5+.9*R(s,23),.25+.35*R(s,25),floor(s*7+e*3),z0,tint)}
      // stones fallen out of it, and the rubble at its foot
      for(let k=0;k<3;k++)if(R(s*.7+k,e*3)<.45-k*.1){const r=.12+.32*R(s+k,e*5)**2,p=at(s+R(s,9+k)*2.5,e*(w1+.7+.35*R(e+k,s)));boulder(p[0],p[1],p[2]-.32-r*.2,r,floor(s*13+e*7+k),[.52,.48,.42])}
      // something growing in the cracks: on the ledge, and along the crest
      if(typeof TREES!=='undefined'){if(R(s,e*29)<.22){const p=at(s,e*(row.X[3]-.1),row.Z[3]);TREES.shrub(p[0],p[1],p[2]-.05,.3+.35*R(s,31),R(s,33)<.5?'coyote':'manzanita')}
       if(R(s,e*37)<.35){const p=at(s,e*(row.X[5]+.4),row.Z[5]);TREES.shrub(p[0],p[1],p[2]-.1,.5+.6*R(s,39),R(s,41)<.6?'manzanita':'coyote')}}}
     if(++n%40===0)K.put()}
    prev=row;ps=s}}
  K.put()});
}

// dressed-stone retaining walls under the road round the outside of the hairpins, where it is built out over the fall: battered face, a coping
// flush with the verge. The rail (places.js) stands on top of it
function outWalls(){
 K.group({far:1400},()=>{
  for(const c of hairpins()){const e=c.deg>0?-1:1,a=c.from-14,b=c.to+14;
   for(let s=a;s<b;s+=2){const t=s+2,w0=pavedAt(s)+.95,w1=pavedAt(t)+.95,z0=height(s),z1=height(t),p0=at(s,e*(w0+1.5)),p1=at(t,e*(w1+1.5));
    const g0=ground(p0[0],p0[1])-z0-.4,g1=ground(p1[0],p1[1])-z1-.4;if(g0>-1.2&&g1>-1.2)continue;
    const F=(m,x,z)=>at(m,e*x,z),d0=min(g0,-.6),d1=min(g1,-.6),b0=w0-d0*.12,b1=w1-d1*.12;   // battered: it leans back into the fill
    const C=[.86,.80,.70];
    if(e>0){K.q4(F(s,w0,-.06),F(t,w1,-.06),F(t,b1,d1),F(s,b0,d0),[s/1.4,0],[t/1.4,0],[t/1.4,-d1/1.4],[s/1.4,-d0/1.4],C,8);K.q4(F(s,w0-.45,.02),F(t,w1-.45,.02),F(t,w1+.05,.02),F(s,w0+.05,.02),[s/1.4,0],[t/1.4,0],[t/1.4,.35],[s/1.4,.35],mul(C,1.12),8);K.q4(F(s,w0+.05,.02),F(t,w1+.05,.02),F(t,w1+.05,-.10),F(s,w0+.05,-.10),[s/1.4,0],[t/1.4,0],[t/1.4,.1],[s/1.4,.1],mul(C,1.05),8)}
    else{K.q4(F(t,w1,-.06),F(s,w0,-.06),F(s,b0,d0),F(t,b1,d1),[t/1.4,0],[s/1.4,0],[s/1.4,-d0/1.4],[t/1.4,-d1/1.4],C,8);K.q4(F(t,w1-.45,.02),F(s,w0-.45,.02),F(s,w0+.05,.02),F(t,w1+.05,.02),[t/1.4,0],[s/1.4,0],[s/1.4,.35],[t/1.4,.35],mul(C,1.12),8);K.q4(F(t,w1+.05,.02),F(s,w0+.05,.02),F(s,w0+.05,-.10),F(t,w1+.05,-.10),[t/1.4,0],[s/1.4,0],[s/1.4,.1],[t/1.4,.1],mul(C,1.05),8)}}
   K.put()}});
}

// gravel turnouts with a view, on the downhill side of the longer straights where there is no rail: an apron of gravel flared at both ends, a pair of
// whitewashed stones at its mouth, nothing growing on it. Run before the land: its LEVEL holds the land up to it
const TURNOUTS=[];
function turnouts(){
 const C=MTN.corners;let last=-1e9;
 for(let i=0;i<C.length-1;i++){const a=C[i].to,b=C[i+1].from;if(b-a<86)continue;const s=round((a+b)/2);if(s-last<520)continue;
  for(const e of [-1,1]){const w=pavedAt(s),o=at(s,e*(w+8)),dz=ground(o[0],o[1])-height(s);if(dz<-3||dz>-.4)continue;
   TURNOUTS.push({s,e,len:min(46,b-a-30)});last=s;break}}
 for(const T of TURNOUTS){const h=T.len/2;for(let m=T.s-h;m<=T.s+h;m+=6){const p=at(m,T.e*(pavedAt(m)+2.6));LEVEL.push([p[0],p[1],3.4,height(m)-.06,7]);CLEAR.push([p[0],p[1],7])}}
}
function turnoutsBuild(){
 K.group({far:900},()=>{for(const T of TURNOUTS){const {s,e}=T,h=T.len/2,W=m=>{const t=abs(m-s)/h;return 3.6*(1-sm(.62,1,t))};
  for(let m=s-h;m<s+h;m+=2){const n=m+2,w0=pavedAt(m),w1=pavedAt(n),G=[.78,.72,.62],P=(mm,x,z)=>at(mm,e*x,z);
   if(e>0)K.q4(P(m,w0-.1,.008),P(n,w1-.1,.008),P(n,w1+W(n),-.04),P(m,w0+W(m),-.04),[0,m],[0,n],[W(n),n],[W(m),m],G,21);else K.q4(P(n,w1-.1,.008),P(m,w0-.1,.008),P(m,w0+W(m),-.04),P(n,w1+W(n),-.04),[0,n],[0,m],[W(m),m],[W(n),n],G,21)}
  for(const d of [-1,1]){const m=s+d*(h-4),p=at(m,e*(pavedAt(m)+W(m)+.4));boulder(p[0],p[1],p[2]-.15,.45,floor(m*7),[1.25,1.22,1.15])}
  for(let k=0;k<3;k++){const m=s-h*.5+k*h*.5,p=at(m,e*(pavedAt(m)+W(m)+.9));boulder(p[0],p[1],p[2]-.2,.38+.25*R(m,k),floor(m*3+k),[.72,.68,.6])}
  // w3-mountain: the view's furniture: a bench of two planks on stone feet, looking out, and the county's VISTA POINT board at the mouth
  {const p=at(s,e*(pavedAt(s)+W(s)-.2)),B=K.frameAt(p,heading(s)+(e>0?PI/2:-PI/2));K.box(B,-1,-.2,.42,1,.2,.5,[.46,.36,.27],5);for(const u of [-.8,.8])K.box(B,u-.15,-.18,-.2,u+.15,.18,.42,[.66,.62,.55],8,.9)}
  {const m=s-h+2,F=K.frame(m,e*(pavedAt(m)+1.5));for(const u of [-.9,.9])K.post(F(u,.05,-.4),F(u,.05,1.6),.06,[.36,.28,.22],6,.05);K.q(F(-1.2,-.01,1.75),F(1.2,-.01,1.75),F(1.2,-.01,1.45),F(-1.2,-.01,1.45),[1,1,1],6,rowUV(18));K.q(F(1.2,.03,1.75),F(-1.2,.03,1.75),F(-1.2,.03,1.45),F(1.2,.03,1.45),[.36,.28,.22],5)}
  K.put()}});
}

// near the road on the climb and the far side: chaparral along the verges, oaks over the road from the bank, redwood pockets in the gullies
function chaparral(){
 if(typeof TREES==='undefined')return;
 const ok=(x,y,m)=>{if(keepOff(x,y))return false;ground(x,y);return gNear>m};
 // shrubs: two in three metres of verge, clumped; manzanita (red stems) on the dry faces, coyote brush and toyon where it is greener
 K.group({far:520},()=>{let n=0;for(let s=8;s<M.city-14;s+=3){if(!onClimb(s))continue;
  for(const e of [-1,1]){if(R(s,e)>.62)continue;const w=pavedAt(s),d=w+1.6+R(e,s*1.3)**1.3*14,p=at(s+R(s,e+4)*3,e*d);if(!ok(p[0],p[1],w+1.3))continue;
   const z=ground(p[0],p[1]),r=.7+R(s,e+9)*1.5,kind=R(s+5,e)<.55?'manzanita':'coyote';TREES.shrub(p[0],p[1],z-.12,r,kind);
   if(R(s,e+2)<.45){const q=[p[0]+(R(s,7)-.5)*3,p[1]+(R(7,s)-.5)*3];ground(q[0],q[1]);if(gNear>w+1.3)TREES.shrub(q[0],q[1],ground(q[0],q[1])-.12,r*.7,kind==='manzanita'?'coyote':'manzanita')}
   if(++n%30===0)K.put()}}K.put()});
 // live oaks on the bank, leaning over the road: one every sixty metres or so on the uphill side, where the bank is
 K.group({far:1300},()=>{let n=0;for(let s=20;s<M.city-20;s+=34){if(!onClimb(s)||R(s,1)<.4)continue;
  for(const e of [-1,1]){const w=pavedAt(s),p=at(s,e*(w+7+R(s,e)*4));const z=ground(p[0],p[1]);if(gBank<.2||z<height(s)+.8||keepOff(p[0],p[1]))continue;
   TREES.liveOak(p[0],p[1],z-.2,4.8+R(e,s)*3.2);if(++n%4===0)K.put();break}}K.put()});
 // redwood pockets: in the gullies of the face, where it folds in (the land's curvature), close enough to see from the road: six to ten redwoods,
 // bay under them, fern at their feet; the grass gives way to duff (CLEAR keeps the hill's own tufts and oaks out)
 const cand=[];for(let i=0;i<900;i++){const s=10+R(i,3)*(M.city-30);if(!onClimb(s))continue;const e=R(i,5)<.5?-1:1,d=pavedAt(s)+14+R(i,7)*70,p=at(s,e*d),x=p[0],y=p[1];
  const c=(base(x+20,y)+base(x-20,y)+base(x,y+20)+base(x,y-20))/4-base(x,y);if(c<1.2)continue;ground(x,y);if(gNear<pavedAt(s)+10)continue;cand.push([c,x,y,s])}
 cand.sort((a,b)=>b[0]-a[0]);const pk=[];for(const c of cand){if(pk.length>=9)break;if(pk.some(q=>hypot(q[1]-c[1],q[2]-c[2])<260))continue;pk.push(c)}
 K.group({far:2200},()=>{for(const [,x,y,s] of pk){const n=6+floor(R(x,y)*5);
  for(let i=0;i<n;i++){const a=i*2.4+R(i,x),r=4+R(y,i)*13,u=x+cos(a)*r,v=y+sin(a)*r;ground(u,v);if(gNear<pavedAt(s)+6)continue;TREES.redwood(u,v,ground(u,v)-.3,32+R(u,v)*20,{lod:gNear<110?1:2})}
  for(let i=0;i<4;i++){const a=i*1.7+R(x,i),r=6+R(i,y)*16,u=x+cos(a)*r,v=y+sin(a)*r;ground(u,v);if(gNear<pavedAt(s)+4)continue;TREES.bay(u,v,ground(u,v)-.2,7+R(u,i)*5)}
  for(let i=0;i<16;i++){const a=i*.9+R(i,x+1),r=2+R(i,y+1)*16,u=x+cos(a)*r,v=y+sin(a)*r;ground(u,v);if(gNear<pavedAt(s)+2)continue;TREES.fern(u,v,ground(u,v)-.05,.7+R(u,v)*.6)}
  CLEAR.push([x,y,26]);K.put()}});
 chaparral.pockets=pk.length;
}

// the telephone line along the hills road and the lane: cedar poles every 46 m on the right, crossarm with three glass insulators, a fourth wire low
// down (the phone), the wires sagging between them
function poles(){
 const s0=WOODS_END+60,s1=M.fc-70,X=11.5,POLE=[.36,.30,.25],ARM=[.42,.36,.29];
 const top=s=>{const p=at(s,X);p[2]=ground(p[0],p[1]);return p};
 K.group({far:1600},()=>{const tips=[];let n=0;
  for(let s=s0;s<s1;s+=46){const p=top(s),h=heading(s),U=[cos(h),-sin(h),0],z=p[2],H=9.6+R(s,2)*.8;
   K.post([p[0],p[1],z-.6],[p[0],p[1],z+H],.15,mul(POLE,.9+.2*R(s,3)),7,.11);
   const F=K.frameAt([p[0],p[1],z],h);K.box(F,-1.25,-.06,H-.75,1.25,.06,H-.6,ARM,5);
   for(const u of [-1.05,0,1.05])K.post(F(u,0,H-.6),F(u,0,H-.42),.045,[.58,.78,.74],6,.03,7);
   K.post(F(0,-.1,H-2.4),F(0,-.25,H-2.25),.05,[.2,.2,.2],5);
   tips.push([F(-1.05,0,H-.44),F(0,0,H-.44),F(1.05,0,H-.44),F(0,-.25,H-2.26)]);if(++n%6===0)K.put()}
  // the wires: thin dark tubes, each span in six pieces along its sag
  for(let i=0;i+1<tips.length;i++)for(let k=0;k<4;k++){const A=tips[i][k],B=tips[i+1][k],sag=k===3?.55:.75;let P=A;
   for(let j=1;j<=6;j++){const t=j/6,Q=[mix(A[0],B[0],t),mix(A[1],B[1],t),mix(A[2],B[2],t)-sag*4*t*(1-t)];K.post(P,Q,.012,[.08,.08,.08],3);P=Q}}
  K.put()});
 // a mailbox or two on a post where a track comes down to the road, and a tube gate across a field track
 K.group({far:700},()=>{for(const [s,e] of [[-2100,1],[-1240,-1],[-900,1]]){if(s<s0||s>s1)continue;const F=K.frame(s,e*(pavedAt(s)+1.7));
   K.post(F(0,0,-.4),F(0,0,1.05),.05,[.42,.36,.3],5);K.box(F,-.12,-.26,1.05,.12,.26,1.32,[.30,.33,.36],16);K.box(F,-.13,-.27,1.27,.13,.27,1.34,[.32,.35,.38],16);K.box(F,.12,.1,1.2,.13,.14,1.45,[.75,.12,.08],16);
   // the track and its gate, set back from the road
   const G=K.frame(s+6,e*(pavedAt(s)+7.5));for(const u of [-2.2,2.2])K.post(G(u,0,-.3),G(u,0,1.3),.07,[.62,.62,.6],6);for(const z of [.25,.6,.95,1.25])K.post(G(-2.1,0,z),G(2.1,0,z),.025,[.70,.70,.68],5);
   for(let u=-2;u<=2;u+=.5)K.post(G(u,0,.25),G(u,0,1.25),.012,[.70,.70,.68],3)}K.put()});
}

// School Hill: the floor of the redwood forest close to the road: sword fern in drifts, redwood sorrel, fallen logs with their root plates,
// the odd stump with a fairy ring of young trees round it, young bay
function understory(){
 if(typeof TREES==='undefined')return;
 K.group({far:420},()=>{let n=0;for(let s=M.fork+25;s<WOODS_END-20;s+=2.2){
  for(const e of [-1,1]){const w=pavedAt(s);for(let k=0;k<2;k++){if(R(s+k*.3,e)>.72)continue;const d=w+1.8+R(e+k,s)**1.4*26,p=at(s+R(k,s)*2,e*d);ground(p[0],p[1]);if(gNear<w+1.5)continue;
    if(woodsAt(p[0],p[1])<.5)continue;TREES.fern(p[0],p[1],ground(p[0],p[1])-.06,.75+R(p[0],p[1])*.75)}}
  if(++n%40===0)K.put()}K.put()});
 K.group({far:900},()=>{let n=0;for(let s=M.fork+40;s<WOODS_END-30;s+=9){
  for(const e of [-1,1]){const r=R(s,e*3);const w=pavedAt(s),d=w+6+R(s,e*7)*30,p=at(s,e*d);if(woodsAt(p[0],p[1])<.5)continue;const z=ground(p[0],p[1]);if(gNear<w+4)continue;
   if(r<.12){// a fallen redwood: a long bole lying across the slope, its root plate up-ended, moss along its top
    const a=heading(s)+(R(e,s)-.5)*1.6,L=9+R(s,11)*12,rad=.45+R(s,12)*.45,B=[p[0]+sin(a)*L,p[1]+cos(a)*L];const zb=ground(B[0],B[1]);
    K.post([p[0],p[1],z+rad*.6],[B[0],B[1],zb+rad*.5],rad,[.47,.36,.33,.99],9,rad*.8,3);
    K.post([p[0],p[1],z+rad*.6],[p[0]-sin(a)*.35,p[1]-cos(a)*.35,z+rad*.6],rad*2.6,[.30,.24,.18],9,rad*2.2,10)}
   else if(r<.17){K.post([p[0],p[1],z-.3],[p[0],p[1],z+.9+R(s,13)*1.4],1.1+R(s,14)*.6,[.47,.36,.33,.99],10,.95,3);for(let i=0;i<4;i++){const a=i*1.6+R(i,s),q=[p[0]+cos(a)*2.4,p[1]+sin(a)*2.4];TREES.redwood(q[0],q[1],ground(q[0],q[1])-.2,14+R(q[0],i)*10,{lod:1})}}
   else if(r<.34)TREES.bay(p[0],p[1],z-.2,5+R(s,15)*5)}
  if(++n%10===0)K.put()}K.put()});
}

// ----- the top (w3-mountain): the observatory as the walked page builds it (../../observatory/place.js): beside the small dome, Lick's long stucco hall
// on a stone base (pilasters, tall arched windows, a pedimented porch toward the parking, its far end window lit), the great dome on its drum at the
// hall's far end; lamp standards in the parking. Same plan as the walked page: the hall leaves the dome 105 degrees round from the way to the parking -----
const OBSV={};
function summitHall(){
 const [ds,dx,dz]=TOP.dome,o=at(ds,dx),O=[o[0],o[1],TZ+dz],lm=(TOP.lot[0]+TOP.lot[1])/2,lc=at(lm,(TOP.x[0]+TOP.x[1])/2),phi=atan2(lc[1]-O[1],lc[0]-O[0]);
 const HL={r0:11.2,L:24,W:9.4,H:7.4,DR:7.6,DH:6.6},Z0=O[2]-1.5;
 // the hall goes 105 degrees round from the parking, whichever way keeps it furthest from the road
 let best=null;for(const sg of [1,-1]){const a=phi+sg*105*PI/180,c=[cos(a),sin(a)];let m=1e9;for(let u=0;u<=HL.r0+HL.L+2*HL.DR;u+=4){const p=[O[0]+c[0]*u,O[1]+c[1]*u],[dn]=nearest(p[0],p[1]);m=min(m,dn)}if(!best||m>best.m)best={a,c,m}}
 const {a,c}=best,n=[-c[1],c[0]],F=(u,v,z)=>[O[0]+c[0]*(HL.r0+u)+n[0]*v,O[1]+c[1]*(HL.r0+u)+n[1]*v,Z0+z],G=[O[0]+c[0]*(HL.r0+HL.L+HL.DR-1.2),O[1]+c[1]*(HL.r0+HL.L+HL.DR-1.2)];
 // which side of the hall faces the parking
 const side=sign((lc[0]-O[0])*n[0]+(lc[1]-O[1])*n[1])||1;Object.assign(OBSV,{O,G,a,side,F,HL});
 for(let u=-2;u<=HL.L+2;u+=4){const p=F(u,0,0);LEVEL.push([p[0],p[1],HL.W/2+2.5,Z0,12]);CLEAR.push([p[0],p[1],HL.W/2+9])}
 LEVEL.push([G[0],G[1],HL.DR+3,Z0,14]);CLEAR.push([G[0],G[1],HL.DR+10]);
}
function summitHallBuild(){
 const {O,G,side,F,HL}=OBSV;if(!F)return;const {q,tri,box,post}=K,{L,W,H,DR,DH}=HL,w=W/2,Z0=O[2]-1.5;
 // (second pass) Lick's way, at golden hour: warm lime stucco (k 34) on a dressed-stone base, pilasters with caps and bases, a frieze and a stepped
 // cornice, a hipped standing-seam roof, deep-set arched windows in moulded surrounds with keystones, sills and glazing bars, lit (k 32), a panelled
 // door under a fanlight in the porch; the great dome's painted plates (k 35) with ribs, its shutter and rails, drum windows, a catwalk round it
 const STONE=[.86,.80,.70],STUC=[.92,.86,.76],TRIM=[.98,.94,.86],ROOF=[.36,.40,.39],RIB=[.46,.50,.49],DARK=[.20,.18,.16],IRONC=[.12,.12,.13],LIT=[1.7,1.12,.58],LIT2=[1.3,.86,.46];
 K.group({far:2600},()=>{
  box(F,0,-w,-1.6,L,w,1.15,STONE,8,1.4);box(F,-.1,-w-.1,1.05,L+.1,w+.1,1.32,mul(STONE,1.06),8,1.4);
  box(F,0,-w+.12,1.32,L,w-.12,H,STUC,34);
  box(F,-.06,-w-.02,H-.95,L+.06,w+.02,H-.8,TRIM,34);box(F,-.04,-w,H-.8,L+.04,w,H,mul(STUC,.97),34);
  box(F,-.12,-w-.12,H,L+.12,w+.12,H+.16,TRIM,34);box(F,-.26,-w-.26,H+.16,L+.26,w+.26,H+.34,TRIM,34);box(F,-.42,-w-.42,H+.34,L+.42,w+.42,H+.52,TRIM,34);
  for(let u=-.2;u<L+.3;u+=.42)for(const e of [-1,1])box(F,u,e*(w+.12)-.06,H+.04,u+.18,e*(w+.12)+.06,H+.16,TRIM,34);
  // the roof: hipped, standing seams running up it
  const ew=w+.42,ez=H+.52,rz=H+2.4;q(F(-.42,-ew,ez),F(L+.42,-ew,ez),F(L-3,0,rz),F(3,0,rz),ROOF,16);q(F(L+.42,ew,ez),F(-.42,ew,ez),F(3,0,rz),F(L-3,0,rz),ROOF,16);
  tri(F(-.42,-ew,ez),F(3,0,rz),F(-.42,ew,ez),[0,0],[1,0],[1,1],ROOF,16);tri(F(L+.42,ew,ez),F(L-3,0,rz),F(L+.42,-ew,ez),[0,0],[1,0],[1,1],ROOF,16);
  for(let u=.3;u<L;u+=.72)for(const e of [-1,1])post(F(u,e*ew,ez+.03),F(clamp(u,3,L-3),0,rz+.03),.025,RIB,4,.025,16);
  post(F(3,0,rz+.05),F(L-3,0,rz+.05),.08,RIB,6,.08,16);
  // pilasters with base and cap, between the windows
  for(const e of [-1,1])for(let u=0;u<=L+.01;u+=3){box(F,u-.3,e*(w-.12),1.32,u+.3,e*(w+.15),H-.95,TRIM,34);box(F,u-.38,e*(w-.12),1.32,u+.38,e*(w+.22),1.62,TRIM,34);box(F,u-.4,e*(w-.12),H-1.2,u+.4,e*(w+.24),H-.95,TRIM,34)}
  // the windows: glass a hand in front of the wall's face, the surround standing out a hand and a half, so they read deep; the arch's head in
  // seven voussoirs and a keystone; a sill; glazing bars. Most are lit, a few dark
  const arch=(u,e,z0,z1,hw,lit,col)=>{const v=e*(w-.115),vo=e*(w+.10),k=lit?38:7,gc=lit?col:[.14,.16,.19],hr=hw/(z1-z0);   // lit: the room behind the glass (k 38)
   q(F(u-hw,v,z1),F(u+hw,v,z1),F(u+hw,v,z0),F(u-hw,v,z0),gc,k,[0,0,1,1]);for(let j=0;j<8;j++){const t0=j/8*PI,t1=(j+1)/8*PI;tri(F(u,v,z1),F(u+cos(t0)*hw,v,z1+sin(t0)*hw),F(u+cos(t1)*hw,v,z1+sin(t1)*hw),[.5,0],[.5+.5*cos(t0),-sin(t0)*hr],[.5+.5*cos(t1),-sin(t1)*hr],gc,k)}
   for(const d of [-1,1])box(F,u+d*hw-.14,Math.min(v,vo),z0,u+d*hw+.14,Math.max(v,vo),z1,TRIM,34);
   {let pv=null;for(let j=0;j<=8;j++){const t=j/8*PI,P=F(u+cos(t)*(hw+.07),e*(w-.02),z1+sin(t)*(hw+.07));if(pv)post(pv,P,.13,TRIM,4,.13,34);pv=P}}   // the arch's moulding round the head
   box(F,u-.18,Math.min(v,vo+e*.04),z1+hw-.05,u+.18,Math.max(v,vo+e*.04),z1+hw+.32,mul(TRIM,1.04),34);
   box(F,u-hw-.25,Math.min(v,vo+e*.08),z0-.16,u+hw+.25,Math.max(v,vo+e*.08),z0,TRIM,34);
   const vb=e*(w-.09);box(F,u-.03,Math.min(v,vb),z0,u+.03,Math.max(v,vb),z1+hw*.95,DARK,5);for(const zz of [z0+(z1-z0)/3,z0+2*(z1-z0)/3,z1])box(F,u-hw,Math.min(v,vb),zz-.025,u+hw,Math.max(v,vb),zz+.025,DARK,5)};
  for(const e of [-1,1])for(let u=1.5;u<L;u+=3){if(e===side&&abs(u-L/2)<2)continue;const r_=R(u,e),lit=r_<.7||u>L-3&&e===side;arch(u,e,2.25,5.2,.66,lit,r_<.35?LIT:LIT2)}
  // the porch toward the parking: four columns, an architrave, a pediment, steps; the door in it panelled, a fanlight over it, its lamp
  {const e=side,u0=L/2-2.6,u1=L/2+2.6,v0=e*w,v1=e*(w+2.6);for(const u of [u0,u0+1.73,u0+3.47,u1]){post(F(u,v1-e*.25,1.32),F(u,v1-e*.25,H-.5),.24,TRIM,12,.2,34);box(F,u-.32,v1-e*.25-.32,1.2,u+.32,v1-e*.25+.32,1.42,TRIM,34);box(F,u-.3,v1-e*.25-.3,H-.55,u+.3,v1-e*.25+.3,H-.35,TRIM,34)}
   box(F,u0-.3,Math.min(v0,v1),H-.4,u1+.3,Math.max(v0,v1),H+.3,TRIM,34);tri(F(u0-.4,v1,H+.3),F(L/2,v1,H+2.1),F(u1+.4,v1,H+.3),[0,0],[1,0],[1,1],TRIM,34);
   q(F(u0-.4,v1,H+.3),F(L/2,v1,H+2.1),F(L/2,v0,H+2.1),F(u0-.4,v0,H+.3),ROOF,16);q(F(L/2,v1,H+2.1),F(u1+.4,v1,H+.3),F(u1+.4,v0,H+.3),F(L/2,v0,H+2.1),ROOF,16);
   const dv=v0+e*.01;q(F(L/2-.85,dv,3.9),F(L/2+.85,dv,3.9),F(L/2+.85,dv,1.32),F(L/2-.85,dv,1.32),[.34,.22,.13],5);
   for(const [a,b,c,d] of [[-.75,-.08,1.5,2.6],[.08,.75,1.5,2.6],[-.75,-.08,2.75,3.8],[.08,.75,2.75,3.8]])box(F,L/2+a,Math.min(dv,dv+e*.04),c,L/2+b,Math.max(dv,dv+e*.04),d,[.28,.18,.11],5);
   for(let j=0;j<8;j++){const t0=j/8*PI,t1=(j+1)/8*PI;tri(F(L/2,dv,3.95),F(L/2+cos(t0)*.85,dv,3.95+sin(t0)*.85),F(L/2+cos(t1)*.85,dv,3.95+sin(t1)*.85),[0,0],[1,0],[1,1],LIT2,32)}
   for(const d of [-1,1])box(F,L/2+d*.98-.13,Math.min(v0,v0+e*.18),1.32,L/2+d*.98+.13,Math.max(v0,v0+e*.18),4.0,TRIM,34);
   for(let i=0;i<5;i++)box(F,u0-.2,Math.min(v1,v1+e*(.4*(5-i))),1.2-.3*(i+1),u1+.2,Math.max(v1,v1+e*(.4*(5-i))),1.2-.3*i,STONE,8,1.4);
   const lp=F(L/2,v1-e*1.2,H-.75);post(F(L/2,v1-e*1.2,H-.4),lp,.015,IRONC,3);post(lp,F(L/2,v1-e*1.2,H-1.05),.13,LIT,6,.1,32);LAMPS.push({s:M.top+40,p:lp})}
  // the great dome: a stone plinth, a stuccoed drum with small arched windows in frames, a cornice, a catwalk with its rail; the dome in plates with
  // twenty-four ribs, the shutter's two rails either side of the slit
  {const N=48,P=(r,t,z)=>[G[0]+cos(t)*r,G[1]+sin(t)*r,Z0+z],sa=OBSV.a+PI*.4;
   for(let i=0;i<N;i++){const t0=i/N*TAU,t1=(i+1)/N*TAU,nm=[cos((t0+t1)/2),sin((t0+t1)/2),0];
    q(P(DR+.25,t0,1.0),P(DR+.25,t1,1.0),P(DR+.25,t1,-1.6),P(DR+.25,t0,-1.6),STONE,8,[t0*DR/1.4,1.6/1.4,t1*DR/1.4,0],nm);
    q(P(DR,t0,DH),P(DR,t1,DH),P(DR,t1,1.0),P(DR,t0,1.0),STUC,34,[0,0,1,1],nm);q(P(DR+.3,t0,DH+.45),P(DR+.3,t1,DH+.45),P(DR+.3,t1,DH),P(DR+.3,t0,DH),TRIM,34,[0,0,1,1],nm);
    q(P(DR+.3,t0,DH+.45),P(DR+.3,t1,DH+.45),P(DR+1.15,t1,DH+.45),P(DR+1.15,t0,DH+.45),[.30,.30,.31],16,[0,0,1,1],[0,0,1]);
    post(P(DR+1.1,t0,DH+.45),P(DR+1.1,t0,DH+1.5),.025,IRONC,4);post(P(DR+1.1,t0,DH+1.5),P(DR+1.1,t1,DH+1.5),.03,IRONC,4);post(P(DR+1.1,t0,DH+1.0),P(DR+1.1,t1,DH+1.0),.018,IRONC,4);
    const slit=abs(atan2(sin((t0+t1)/2-sa),cos((t0+t1)/2-sa)))<.07;
    for(let j=0;j<9;j++){const u0=j/9*PI/2,u1=(j+1)/9*PI/2,r0=(DR+.2)*cos(u0),r1=(DR+.2)*cos(u1),z0=DH+.45+(DR+.2)*.95*sin(u0),z1=DH+.45+(DR+.2)*.95*sin(u1);
     const A=P(r0,t0,z0),B=P(r0,t1,z0),C=P(r1,t1,z1),D=P(r1,t0,z1),N0=[cos(t0)*cos(u0),sin(t0)*cos(u0),sin(u0)],N1=[cos(t1)*cos(u0),sin(t1)*cos(u0),sin(u0)],N2=[cos(t1)*cos(u1),sin(t1)*cos(u1),sin(u1)],N3=[cos(t0)*cos(u1),sin(t0)*cos(u1),sin(u1)];
     K.q4(A,B,C,D,[0,0],[1,0],[1,1],[0,1],slit?[.10,.10,.11]:[.88,.86,.81],slit?16:35,[N0,N1,N2,N3])}}
   const mer=(t,r,c)=>{let pv=null;for(let j=0;j<=9;j++){const u=j/9*PI/2,p=P((DR+.2)*cos(u)+.04,t,DH+.45+(DR+.2)*.95*sin(u)+.02);if(pv)post(pv,p,r,c,4,r,35);pv=p}};
   for(let i=0;i<24;i++)mer(i/24*TAU,.022,[.84,.83,.78]);for(const d of [-1,1])mer(sa+d*.085,.09,[.30,.31,.32]);
   for(let i=0;i<12;i++){const t=OBSV.a+PI+.3+i*.42,p=P(DR+.02,t,3.4),tt=[-sin(t),cos(t)],nm=[cos(t),sin(t),0],A_=(a,z)=>[p[0]+tt[0]*a+nm[0]*.02,p[1]+tt[1]*a+nm[1]*.02,p[2]+z];
    q(A_(-.4,.7),A_(.4,.7),A_(.4,-.8),A_(-.4,-.8),i%3?LIT2:[.14,.16,.19],i%3?32:7,[0,0,1,1],nm);for(let j=0;j<6;j++){const t0=j/6*PI,t1=(j+1)/6*PI;tri(A_(0,.7),A_(cos(t0)*.4,.7+sin(t0)*.4),A_(cos(t1)*.4,.7+sin(t1)*.4),[0,0],[1,0],[1,1],i%3?LIT2:[.14,.16,.19],i%3?32:7)}
    const Q=(a,z)=>[p[0]+tt[0]*a+nm[0]*.12,p[1]+tt[1]*a+nm[1]*.12,p[2]+z];for(const d of [-1,1])post(Q(d*.5,-.9),Q(d*.5,.7),.08,TRIM,4,.08,34);post(Q(-.6,-.95),Q(.6,-.95),.08,TRIM,4,.08,34)}}
  K.put()});
}

// ===================== w3-mountain, second pass (the lead's notes, 23 Dec): the road's furniture, the hills, the far side at night, the summit =====================
// a curve warning: a yellow diamond (row 2 tiles 1 and 5, a hairpin arrow left or right) on a galvanised post, the advised speed under it; on the right,
// facing whoever comes up the road
function warnSign(s,x,dir,mph){const F=K.frame(s,x),z=1.85,h=.6,GREY=[.45,.46,.47];
 K.post(F(0,.05,-.5),F(0,.05,z+.05),.04,[.62,.63,.64],6,.04,16);
 K.q(F(0,-.005,z+h),F(h,-.005,z),F(0,-.005,z-h),F(-h,-.005,z),[1,1,1],6,tileUV(2,dir>0?5:1));K.q(F(h,.02,z),F(0,.02,z+h),F(-h,.02,z),F(0,.02,z-h),GREY,16);
 const t=mph<=15?2:mph<=20?3:mph<=25?6:7,zz=z-h-.1;K.q(F(-.3,-.005,zz),F(.3,-.005,zz),F(.3,-.005,zz-.6),F(-.3,-.005,zz-.6),[1,1,1],6,tileUV(2,t));K.q(F(.3,.02,zz),F(-.3,.02,zz),F(-.3,.02,zz-.6),F(.3,.02,zz-.6),GREY,16)}
const mphOf=d=>{d=abs(d);return d>=150?15:d>=100?20:d>=70?25:35};
// the far side's bends, found from the line itself (its corners are not in MTN): [middle, how far it turns in degrees, from, to]
function farBends(){if(farBends.L)return farBends.L;const L=[];let cur=null;
 for(let s=M.upper+30;s<M.city-30;s+=3){const d=atan2(sin(heading(s+25)-heading(s-25)),cos(heading(s+25)-heading(s-25)))*180/PI;
  if(abs(d)>24){if(!cur||sign(d)!==sign(cur.d)){if(cur)L.push(cur);cur={from:s,to:s,d,mid:s,peak:abs(d)}}else{cur.to=s;if(abs(d)>cur.peak){cur.peak=abs(d);cur.mid=s;cur.d=d}}}
  else if(cur){L.push(cur);cur=null}}
 if(cur)L.push(cur);for(const b of L){b.deg=sign(b.d)*(b.peak+(b.to-b.from)*.35)}return farBends.L=L}
function roadDress(){
 K.group({far:700},()=>{let n=0;
  // the warnings before every corner of the climb, and before the far side's bends
  for(const c of MTN.corners){if(abs(c.deg)<55)continue;const s=c.from-62;warnSign(s,pavedAt(s)+1.7,c.deg,mphOf(c.deg));if(++n%8===0)K.put()}
  for(const b of farBends()){const s=b.from-55;if(abs(b.deg)>40)warnSign(s,pavedAt(s)+1.7,b.deg,mphOf(b.deg));const e=b.d>0?-1:1;if(abs(b.deg)>55)for(let m=b.from-4;m<b.to+6;m+=12)chevrons(m,e*(pavedAt(m)+1.3),b.d)}
  K.put()});
 // cat's eyes: white studs along both edges of the climb; on the far side an amber one in the middle of the double yellow and white at the edge lines.
 // k 32: dark glass by day, bright in the head lamps after dark
 K.group({far:420},()=>{let n=0;const stud=(s,x,c)=>K.box(K.frame(s,x),-.06,-.08,0,.06,.08,.024,c,32),W=[1.5,1.5,1.45],A=[1.8,1.1,.18];
  for(let s=24;s<M.top-10;s+=18){for(const e of [-1,1])stud(s,e*(pavedAt(s)-.55),W);if(++n%60===0)K.put()}
  for(let s=M.upper+12;s<M.city-20;s+=12){stud(s,0,A);if(s%24<12)for(const e of [-1,1])stud(s,e*(pavedAt(s)-.5),W);if(++n%60===0)K.put()}
  K.put()});
 // white guide posts on the far side every 24 m, both sides, their reflectors k 32 (places.js guide)
 K.group({far:600},()=>{for(let s=M.upper+20;s<M.city-30;s+=24)for(const e of [-1,1])guide(s,e*(pavedAt(s)+.95));K.put()});
}
// the hills: outcrops of grey sandstone on the spurs, single boulders in the grass, scree below them
function outcrops(){
 K.group({far:1500},()=>{let n=0;
  for(let s=-2300;s<M.city-30;s+=36){if(s>M.top-6&&s<M.upper+6)continue;for(const e of [-1,1]){if(R(s,e*43)>.5)continue;
   const d=pavedAt(s)+12+R(s,e*47)**1.2*105,p=at(s,e*d),x=p[0],y=p[1];if(keepOff(x,y))continue;const z=ground(x,y);if(gNear<pavedAt(s)+9||woodsAt(x,y)>.3||lawnAt(x,y)>.1)continue;
   const cu=(base(x+14,y)+base(x-14,y)+base(x,y+14)+base(x,y-14))/4-base(x,y),spur=cu<-.25,k=spur?4+floor(R(x,y)*5):1+floor(R(y,x)*2),col=[.64+.08*R(x,1),.60+.06*R(y,2),.54];
   for(let i=0;i<k;i++){const a=i*2.3+R(i,x)*2,r_=spur?(i?1.2+R(i,y)*4:0):R(i,y)*2,u=x+cos(a)*r_,v=y+sin(a)*r_,rr=spur?.6+R(u,v)**1.5*2.2:.3+R(u,v)*.7;ground(u,v);if(gNear<pavedAt(s)+7)continue;
    boulder(u,v,ground(u,v)-rr*.45,rr,floor(u*7+v*3),mul(col,.9+.2*R(v,u)))}
   if(spur&&typeof TREES!=='undefined')for(let i=0;i<3;i++){const a=i*2.1+R(x,i),u=x+cos(a)*4.5,v=y+sin(a)*4.5;ground(u,v);if(gNear>pavedAt(s)+7)TREES.shrub(u,v,ground(u,v)-.1,.6+R(u,i)*.8,R(i,v)<.5?'manzanita':'coyote')}
   if(++n%12===0)K.put()}}
  K.put()});
}
// the far side's farms: sites chosen before the land is built (LEVEL holds the yard flat); a white farmhouse with its windows lit, a porch lamp, a red
// barn, a yard light on a pole, oaks round it; the ranch's board and a mailbox where its track meets the road
const FARMS=[];
function farmSites(){
 const cand=[];for(let s=M.upper+260;s<M.city-160;s+=40)for(const e of [-1,1]){const d=70+R(s,e*51)*40,p=at(s,e*d),x=p[0],y=p[1];const z=ground(x,y);if(gNear<55)continue;
  let mx=-1e9,mn=1e9;for(const [a,b] of [[9,0],[-9,0],[0,9],[0,-9],[7,7],[-7,-7]]){const g=ground(x+a,y+b);mx=max(mx,g);mn=min(mn,g)}if(mx-mn>3.2)continue;cand.push({s,e,x,y,z,flat:mx-mn})}
 cand.sort((a,b)=>a.flat-b.flat);for(const c of cand){if(FARMS.length>=3)break;if(FARMS.some(f=>abs(f.s-c.s)<380))continue;FARMS.push(c)}
 for(const f of FARMS){f.h=heading(f.s)+(f.e>0?PI:0)+(R(f.s,3)-.5)*.5;LEVEL.push([f.x,f.y,13,f.z,10]);CLEAR.push([f.x,f.y,16])}
}
function farmBuild(){
 const WH=[1.0,.95,.86],RF=[.36,.30,.27],RED=[.62,.19,.13],TIN=[.62,.62,.6],LIT=[1.9,1.3,.62],DK=[.10,.11,.13];
 K.group({far:2400},()=>{for(const f of FARMS){const F=K.frameAt([f.x,f.y,f.z],f.h),{q,tri,box,post}=K;
  // the house: two storeys, a gable roof, a porch along the front; four windows lit, the rest dark
  box(F,-4.6,-3.6,-.8,4.6,3.6,5.6,WH,5);q(F(-4.9,-3.9,5.6),F(4.9,-3.9,5.6),F(4.9,0,7.6),F(-4.9,0,7.6),RF,5);q(F(4.9,3.9,5.6),F(-4.9,3.9,5.6),F(-4.9,0,7.6),F(4.9,0,7.6),RF,5);
  for(const u of [-4.6,4.6])tri(F(u,-3.6,5.6),F(u,0,7.6),F(u,3.6,5.6),[0,0],[1,0],[1,1],WH,5);
  for(const [u,z,on] of [[-2.8,1.1,1],[0,1.1,0],[2.8,1.1,1],[-2.8,3.7,0],[0,3.7,1],[2.8,3.7,R(f.s,7)<.5?1:0]]){q(F(u-.55,-3.61,z+1.3),F(u+.55,-3.61,z+1.3),F(u+.55,-3.61,z),F(u-.55,-3.61,z),on?LIT:DK,on?32:7);box(F,u-.7,-3.7,z-.08,u+.7,-3.6,z,WH,5)}
  q(F(-1.5,3.61,2.4),F(-.4,3.61,2.4),F(-.4,3.61,1.1),F(-1.5,3.61,1.1),LIT,32);
  box(F,-4.6,-6,2.8,4.6,-3.6,3.0,RF,5);for(const u of [-4.3,-1.5,1.5,4.3])post(F(u,-5.8,0),F(u,-5.8,2.8),.08,WH,6);box(F,-4.6,-6,-.1,4.6,-3.6,.25,[.42,.38,.34],5);
  box(F,-.25,-3.75,2.3,.25,-3.65,2.55,LIT,32);LAMPS.push({s:f.s,p:F(0,-3.9,2.4)});
  // the barn and the yard light
  const B=K.frameAt(F(9.5,6,0),f.h+.15);box(B,-4,-6,-.8,4,6,4.2,RED,5);q(B(-4.3,-6.2,4.2),B(-4.3,6.2,4.2),B(0,6.2,6.8),B(0,-6.2,6.8),TIN,16);q(B(4.3,6.2,4.2),B(4.3,-6.2,4.2),B(0,-6.2,6.8),B(0,6.2,6.8),TIN,16);
  for(const v of [-6,6])tri(B(-4,v,4.2),B(0,v,6.8),B(4,v,4.2),[0,0],[1,0],[1,1],RED,5);q(B(-1.8,-6.01,3.4),B(1.8,-6.01,3.4),B(1.8,-6.01,0),B(-1.8,-6.01,0),[.30,.10,.07],5);
  const Y=F(4,-9,0);post([Y[0],Y[1],Y[2]-.5],[Y[0],Y[1],Y[2]+7.5],.12,[.36,.30,.25],6,.09);box(K.frameAt(add(Y,[0,0,7.3]),f.h),-.3,-.5,0,.3,.1,.25,[.2,.2,.2],16);box(K.frameAt(add(Y,[0,0,7.3]),f.h),-.22,-.42,-.06,.22,.0,.02,LIT,32);LAMPS.push({s:f.s,p:add(Y,[0,0,7.2])});
  if(typeof TREES!=='undefined')for(let i=0;i<3;i++){const p=F(-10+i*7,9+R(i,f.s)*5,0);TREES.valleyOak(p[0],p[1],ground(p[0],p[1])-.2,5+R(f.s,i)*3)}
  // where its track meets the road: the ranch's board over the cattle grid, a mailbox
  const s=f.s-20,G=K.frame(s,f.e*(pavedAt(s)+3.2));for(const u of [-2.4,2.4])post(G(u,0,-.4),G(u,0,3.4),.12,[.36,.30,.25],6,.1);post(G(-2.6,0,3.3),G(2.6,0,3.3),.1,[.36,.30,.25],6,.1);
  q(G(-1.7,-.1,3.15),G(1.7,-.1,3.15),G(1.7,-.1,2.73),G(-1.7,-.1,2.73),[1,1,1],6,rowUV(19));q(G(1.7,.1,3.15),G(-1.7,.1,3.15),G(-1.7,.1,2.73),G(1.7,.1,2.73),[.36,.30,.25],5);
  {const Mb=K.frame(s-5,f.e*(pavedAt(s)+1.6));post(Mb(0,0,-.4),Mb(0,0,1.05),.05,[.42,.36,.3],5);box(Mb,-.12,-.26,1.05,.12,.26,1.32,[.30,.33,.36],16)}
  K.put()}});
}
// the far side's old state road: dry-stone walls along the field edges where the land lies level with the road, the turn-off board for Ascension Head
function farWalls(){
 K.group({far:900},()=>{let n=0;for(const e of [-1,1]){let run=null;
  for(let s=M.upper+40;s<M.city-60;s+=4){const o=at(s,e*(pavedAt(s)+3.4)),dz=ground(o[0],o[1])-height(s),ok=abs(dz)<1.1&&!keepOff(o[0],o[1])&&R(floor(s/120),e*61)<.65;
   if(ok&&!run)run=s;else if((!ok||s>=M.city-64)&&run!==null){if(s-run>24)stoneWall(run,s,e*(pavedAt(run)+3.4),.72);run=null;if(++n%6===0)K.put()}}}
  {const s=M.city-260,F=K.frame(s,pavedAt(s)+2.4);for(const u of [-1.6,1.6])K.post(F(u,.06,-.4),F(u,.06,2.75),.07,[.55,.56,.57],6,.07,16);
   K.q(F(-2.0,-.01,2.95),F(2.0,-.01,2.95),F(2.0,-.01,2.45),F(-2.0,-.01,2.45),[1,1,1],6,rowUV(17));K.q(F(2.0,.03,2.95),F(-2.0,.03,2.95),F(-2.0,.03,2.45),F(2.0,.03,2.45),[.30,.31,.32],16)}
  K.put()});
}
// the top: arriving is an occasion. The county's brown board at the parking's mouth; a flight of stone steps from the parking up to the dome's terrace
// (the wall opens for it), low lamps up its sides; benches at the terrace looking out; a stone kerb along the road side; cars parked in the bays
function summitGrounds(){
 const {q,box,post}=K,Pt=(s,x,z)=>{const o=at(s,x);o[2]=TZ+z;return o},STONE=[.86,.80,.70],[ds,dx,dz]=TOP.dome,O=Pt(ds,dx,dz),Rt=6.2+3;
 K.group({far:1600},()=>{
  // the board, on two timber posts with a little shingled roof, at the parking's mouth
  {const s=TOP.lot[0]+2,F=K.frame(s,-5.4);for(const u of [-1.9,1.9])post(F(u,.06,-.4),F(u,.06,2.5),.09,[.36,.28,.22],6,.08);q(F(-1.75,-.02,2.3),F(1.75,-.02,2.3),F(1.75,-.02,1.42),F(-1.75,-.02,1.42),[1,1,1],6,rowUV(16));
   q(F(1.75,.05,2.3),F(-1.75,.05,2.3),F(-1.75,.05,1.42),F(1.75,.05,1.42),[.36,.28,.22],5);q(F(-2.1,-.35,2.62),F(2.1,-.35,2.62),F(2.1,.12,2.86),F(-2.1,.12,2.86),[.30,.25,.22],5);q(F(2.1,.6,2.62),F(-2.1,.6,2.62),F(-2.1,.12,2.86),F(2.1,.12,2.86),[.30,.25,.22],5)}
  // the kerb along the road side of the parking, open where cars come in and go out
  for(let s=TOP.lot[0]+12;s<TOP.lot[1]-10;s+=2)box(K.frameAt(Pt(s+1,-4.0,0),heading(s+1)),-.15,-1,-.2,.15,1,.16,STONE,8,.9);
  // the steps: from the parking's far edge up to the terrace, the cheek walls either side, a lamp on each cheek at the top and the foot
  const A=Pt(ds,TOP.x[1]-.6,0),dir=unit([O[0]-A[0],O[1]-A[1],0]),L=max(2,hypot(O[0]-A[0],O[1]-A[1])-Rt+.4),hd=atan2(dir[0],dir[1]),F=K.frameAt(A,hd),N=max(3,round((O[2]-1.48-TZ)/.18)),rise=(O[2]-1.48-TZ)/N;
  for(let i=0;i<N;i++){const v0=i*L/N,v1=L;box(F,-1.3,v0,-1.2,1.3,v1+.3,rise*(i+1),STONE,8,1.2)}
  for(const u of [-1.6,1.6]){for(let i=0;i<N;i++){const v0=i*L/N;box(F,u-.3,v0,-1.2,u+.3,v0+L/N+.02,rise*(i+1)+.5,mul(STONE,.94),8,1.2)}
   for(const v of [0,L])post(F(u,v,rise*(v?N:1)+.5),F(u,v,rise*(v?N:1)+1.3),.1,[.10,.10,.11],6,.1);for(const v of [0,L]){const p=F(u,v,rise*(v?N:1)+1.42);post(F(u,v,rise*(v?N:1)+1.3),p,.16,[1.7,1.15,.62],8,.13,32);LAMPS.push({s:ds,p})}}
  // (second pass) the small dome dressed as the hall's: its plates ribbed, the shutter's rails either side of the slit, small round windows high in the drum,
  // a catwalk round the drum's head with its rail
  {const R0=6.2,HD=4.6,sa=heading(M.top)-PI*.25,Pd=(r,t,z)=>[O[0]+cos(t)*r,O[1]+sin(t)*r,O[2]+z],IR=[.12,.12,.13];
   const mer=(t,r,c)=>{let pv=null;for(let j=0;j<=8;j++){const u=j/8*PI/2,p=Pd(R0*cos(u)+.04,t,HD+R0*.92*sin(u)+.02);if(pv)post(pv,p,r,c,4,r,35);pv=p}};
   for(let i=0;i<20;i++)mer(i/20*TAU,.02,[.84,.83,.78]);for(const d of [-1,1])mer(sa+d*.1,.085,[.30,.31,.32]);
   for(let i=0;i<40;i++){const t0=i/40*TAU,t1=(i+1)/40*TAU;q(Pd(R0+.05,t0,HD+.02),Pd(R0+.05,t1,HD+.02),Pd(R0+.85,t1,HD+.02),Pd(R0+.85,t0,HD+.02),[.30,.30,.31],16,[0,0,1,1],[0,0,1]);
    post(Pd(R0+.8,t0,HD),Pd(R0+.8,t0,HD+1.0),.02,IR,4);post(Pd(R0+.8,t0,HD+1.0),Pd(R0+.8,t1,HD+1.0),.025,IR,4);post(Pd(R0+.8,t0,HD+.55),Pd(R0+.8,t1,HD+.55),.015,IR,4)}
   for(let i=0;i<8;i++){const t=i/8*TAU+.2,c=Pd(R0+.03,t,3.3),tt=[-sin(t),cos(t)],nm=[cos(t),sin(t),0],lit=i%2===0;let pv=null;
    for(let j=0;j<=10;j++){const a=j/10*TAU,p=[c[0]+tt[0]*cos(a)*.38,c[1]+tt[1]*cos(a)*.38,c[2]+sin(a)*.38];if(pv){K.tri(c,pv,p,[0,0],[1,0],[1,1],lit?[1.4,.92,.5]:[.14,.16,.19],lit?32:7,nm);post(add(pv,mul(nm,.06)),add(p,mul(nm,.06)),.07,[.98,.94,.86],4,.07,34)}pv=p}}}
  // the flagpole on the terrace, the flag out on the evening breeze off the sea; a bronze plaque on a stone block at the steps' foot; the small
  // visitors' board at their head
  {const t=hd+PI+1.25,b=[O[0]+sin(t)*(Rt-1.1),O[1]+cos(t)*(Rt-1.1),O[2]-1.48];post(b,add(b,[0,0,10]),.07,[.92,.92,.9],8,.04,16);post(add(b,[0,0,10]),add(b,[0,0,10.18]),.1,[1.5,1.2,.5],6,.02,16);
   const fd=unit([.8,-.6,0]),Fp=(a,z)=>[b[0]+fd[0]*a,b[1]+fd[1]*a,b[2]+z];for(let i=0;i<7;i++){const z1=9.85-i*.16,z0=z1-.16,wv=.06*sin(i*.7);q(Fp(.06,z1),Fp(2.3,z1+wv),Fp(2.3,z0+wv),Fp(.06,z0),i%2?[1.3,1.3,1.25]:[1.15,.22,.2],5)}
   q(Fp(.06,9.86),Fp(.95,9.86),Fp(.95,9.86-.16*4),Fp(.06,9.86-.16*4),[.22,.25,.55],5)}
  {const P_=F(-2.5,-.9,0);box(K.frameAt(P_,hd),-.5,-.35,-.3,.5,.35,1.0,STONE,8,.9);const Fp=K.frameAt(P_,hd);q(Fp(-.36,-.37,.92),Fp(.36,-.37,.92),Fp(.36,-.37,.42),Fp(-.36,-.37,.42),[.62,.44,.22],16);box(Fp,-.4,-.38,.38,.4,-.35,.96,[.40,.28,.14],16)}
  {const P_=F(2.3,L+.6,rise*N),Fp=K.frameAt(P_,hd+PI);for(const u of [-.6,.6])post(Fp(u,.04,-.2),Fp(u,.04,1.35),.04,[.36,.28,.22],6,.04);q(Fp(-.75,-.01,1.42),Fp(.75,-.01,1.42),Fp(.75,-.01,1.05),Fp(-.75,-.01,1.05),[1,1,1],6,rowUV(16));q(Fp(.75,.03,1.42),Fp(-.75,.03,1.42),Fp(-.75,.03,1.05),Fp(.75,.03,1.05),[.36,.28,.22],5)}
  // benches on the terrace, looking out
  for(const t of [-.9,-.5,.5,.9]){const a=hd+PI+t,c=[O[0]+sin(a)*(Rt-1.0),O[1]+cos(a)*(Rt-1.0),O[2]-1.48],B=K.frameAt(c,a);box(B,-.9,-.22,.42,.9,.22,.48,[.40,.30,.22],5);box(B,-.9,.2,.48,.9,.26,.9,[.40,.30,.22],5);for(const u of [-.75,.75])box(B,u-.05,-.2,0,u+.05,.2,.42,[.12,.12,.13],16)}
  K.put()});
 // cars in the bays: a couple of the staff's and a visitor's (the kit's saloon), noses to the wall
 if(typeof CARS!=='undefined'){const P=[[TOP.lot[0]+11,[.16,.24,.19]],[TOP.lot[0]+16.5,[.78,.74,.64]],[TOP.lot[0]+11+2.75*11,[.36,.08,.07]]];
  P.forEach(([s,c],i)=>{const p=Pt(s,TOP.x[1]+3.4,.02);CARS['obs'+i]={mesh:'saloon',paint:paintFinish(c,{flake:.3}),world:p,h:heading(s)-PI/2,s,x:TOP.x[1]+3.4,show:1}})}
}

// ----- w3-mountain (land pass): the observatory's kept grounds and the viewpoint across the road. summitAt: how much a point is the terraces' tended
// grass (land.js terrain colours), 1 by the buildings, 0 some way out. summitGarden (before the land, so its LEVEL and CLEAR count): gravel walks
// along the hall's front and out to the great dome; bunchgrass in clumps and manzanita round the terraces' edges; coast live oaks framing the
// buildings; and over the road from the parking a path out to a walled viewpoint with its rail, a telescope on a post and a bench
function summitAt(x,y){if(!OBSV.F)return 0;const o=at(TOP.dome[0],TOP.dome[1]),G=OBSV.G,H=OBSV.F(OBSV.HL.L/2,0,0);return 1-sm(24,44,min(hypot(x-o[0],y-o[1]),hypot(x-G[0],y-G[1]),hypot(x-H[0],y-H[1])))}
const VIEWPT={};
function summitGarden(){
 if(!OBSV.F)return;const {q,q4,box,post}=K,{F,G,HL,side}=OBSV,{L,W}=HL,w=W/2,STONE=[.86,.80,.70],GRAV=[.52,.48,.42],IR=[.12,.12,.13];
 // a strip of gravel draped on the ground from P to Q, wide b
 const walk=(P,Q,b)=>{const d=hypot(Q[0]-P[0],Q[1]-P[1]),t=[(Q[0]-P[0])/d,(Q[1]-P[1])/d],n=[-t[1]*b/2,t[0]*b/2],m=max(1,Math.ceil(d/1.5));let pa=null,pb=null;
  for(let i=0;i<=m;i++){const c=[P[0]+(Q[0]-P[0])*i/m,P[1]+(Q[1]-P[1])*i/m],A=[c[0]-n[0],c[1]-n[1]],B=[c[0]+n[0],c[1]+n[1]];A[2]=ground(A[0],A[1])+.14;B[2]=ground(B[0],B[1])+.14;
   if(pa)q4(pa,pb,B,A,[0,i*1.5-1.5],[b,i*1.5-1.5],[b,i*1.5],[0,i*1.5],GRAV,21,[0,0,1]);pa=A;pb=B}};
 const O0=at(TOP.dome[0],TOP.dome[1]),F0=F(0,0,0),hc=unit([F(1,0,0)[0]-F0[0],F(1,0,0)[1]-F0[1],0]),hn=[-hc[1],hc[0]];
 const clearOf=(x,y,m)=>{const dx=x-F0[0],dy=y-F0[1],u=dx*hc[0]+dy*hc[1],v=dx*hn[0]+dy*hn[1];if(u>-2-m&&u<L+2+m&&abs(v)<w+(v*side>0?5.5:1)+m)return 0;return hypot(x-O0[0],y-O0[1])>6.2+3.5+m&&hypot(x-G[0],y-G[1])>HL.DR+1.4+m};
 const vp=(()=>{const s=M.top+30,h=heading(s),r=[cos(h),-sin(h)],c=at(s,27.5),z=ground(c[0],c[1]);return {s,h,r,c,z:max(z,TZ-2.2)}})();Object.assign(VIEWPT,vp);
 LEVEL.push([vp.c[0],vp.c[1],6.4,vp.z,8]);CLEAR.push([vp.c[0],vp.c[1],9]);
 K.group({far:1500},()=>{
  // the walks
  const fv=side*(w+6.2),A0=F(L+3,fv,0);walk(F(-5,fv,0),F(L+4,fv,0),2.2);walk(A0,[G[0]+(A0[0]-G[0])*.45,G[1]+(A0[1]-G[1])*.45],2.0);
  {const a=at(vp.s,4.6),b=[vp.c[0]-vp.r[0]*5.6,vp.c[1]-vp.r[1]*5.6];walk(a,b,1.8)}
  // bunchgrass in clumps over the terraces, thicker toward their edges; manzanita and coyote brush round the rim
  for(let i=0;i<1300;i++){const a=rnd()*TAU,R=7+rnd()*38,o=i%3===0?G:i%3===1?F(L/2,0,0):at(TOP.dome[0],TOP.dome[1]),x=o[0]+cos(a)*R,y=o[1]+sin(a)*R,sa=summitAt(x,y);
   if(sa<.05||rnd()>.55+.45*(1-sa)||!clearOf(x,y,1.2))continue;const [dn]=nearest(x,y);if(dn<6)continue;
   const inLot=(()=>{for(let s=TOP.lot[0]-2;s<TOP.lot[1]+2;s+=4){const p=at(s,(TOP.x[0]+TOP.x[1])/2);if(hypot(x-p[0],y-p[1])<12)return 1}return 0})();if(inLot)continue;
   const z=ground(x,y);if(sa>.6&&rnd()<.5){const n=4+floor(rnd()*5),c=mul([.86,.82,.56],.85+.3*rnd());for(let j=0;j<n;j++){const u=x+(rnd()-.5)*1.4,v=y+(rnd()-.5)*1.4;tuft(u,v,ground(u,v),.35+rnd()*.35,c)}}
   else if(typeof TREES!=='undefined')TREES.shrub(x,y,z-.08,.55+rnd()*.8,rnd()<.6?'manzanita':'coyote')}
  K.put();
  // (land pass 2) dry-stone walls holding the terraces: behind the hall, beyond the front walk, and round the far side of the great dome;
  // walks from the porch to the front walk and from the small dome's terrace to it; stepping stones out to the oaks behind
  {const wall=(P,Q)=>{const d=hypot(Q[0]-P[0],Q[1]-P[1]),m=max(1,Math.ceil(d/1.8));for(let i=0;i<m;i++){const a=[P[0]+(Q[0]-P[0])*i/m,P[1]+(Q[1]-P[1])*i/m],b=[P[0]+(Q[0]-P[0])*(i+1)/m,P[1]+(Q[1]-P[1])*(i+1)/m],c=[(a[0]+b[0])/2,(a[1]+b[1])/2],z=ground(c[0],c[1]),h=atan2(b[0]-a[0],b[1]-a[1]),Fw=K.frameAt([c[0],c[1],z],h),l=d/m/2+.03;
     box(Fw,-.32,-l,-.5,.32,l,.55+.08*hsh(c[0],c[1]),mul([.70,.66,.58],.9+.2*hsh(c[1],c[0])),8,.9);box(Fw,-.36,-l,.55,.36,l,.66,[.62,.60,.54],8,.9)}};
   wall(F(-3,-side*(w+5.5),0),F(L+2,-side*(w+5.5),0));wall(F(-4,side*(w+8.4),0),F(L+3,side*(w+8.4),0));
   {let pv=null;for(let i=0;i<=10;i++){const t=OBSV.a-PI*.45+i/10*PI*.9,p=[G[0]+cos(t)*(HL.DR+5),G[1]+sin(t)*(HL.DR+5)];if(pv&&clearOf((pv[0]+p[0])/2,(pv[1]+p[1])/2,.3))wall(pv,p);pv=p}}
   walk(F(L/2,side*(w+4.8),0),F(L/2,fv,0),2.6);
   {const T0=[O0[0]+(F0[0]-O0[0])*.62,O0[1]+(F0[1]-O0[1])*.62];walk(T0,F(-5,fv,0),1.8)}
   for(let i=0;i<7;i++){const p=F(L*.25+i*1.1,-side*(w+1.6+i*.75),0);const z=ground(p[0],p[1]);box(K.frameAt([p[0],p[1],z],hsh(i,3)*3),-.32,-.26,-.2,.32,.26,.07,[.66,.64,.58],8,.9)}}
  K.put();
  // coast live oaks framing the buildings: behind the hall, past the great dome, and two by the small dome away from the parking
  if(typeof TREES!=='undefined'){const spots=[F(1,-side*(w+11),0),F(L*.55,-side*(w+13),0),F(L+2,-side*(w+10),0),F(L+2*HL.DR+8,-side*4,0),F(L+2*HL.DR+6,side*8,0)];
   {const ph=atan2(at(TOP.lot[0]+26,-15)[1]-O0[1],at(TOP.lot[0]+26,-15)[0]-O0[0]);for(const da of [PI-.45,PI+.45,PI*.62,-PI*.62]){const p=[O0[0]+cos(ph+da)*17,O0[1]+sin(ph+da)*17,0];if(clearOf(p[0],p[1],4))spots.push(p)}}
   spots.forEach((p,i)=>{if(!clearOf(p[0],p[1],3))return;const z=ground(p[0],p[1]);TREES.liveOak(p[0],p[1],z-.1,4.2+1.6*hsh(p[0],p[1]))});
   // and one each side of the viewpoint's path
   for(const e of [-1,1]){const p=at(vp.s+e*9,15+3*e);TREES.liveOak(p[0],p[1],ground(p[0],p[1])-.1,3.6+e*.4)}}
  K.put();
  // the viewpoint: a paved half-round on a stone base, a low parapet with an iron rail on it, a telescope on a post, a bench, the board
  {const {c,r,z,h}=vp,t=[r[1],-r[0]],Pc=(a,R,dz)=>[c[0]+(r[0]*cos(a)+t[0]*sin(a))*R,c[1]+(r[1]*cos(a)+t[1]*sin(a))*R,z+dz];
   for(let i=0;i<16;i++){const a0=-PI/2-.3+i/16*(PI+.6),a1=-PI/2-.3+(i+1)/16*(PI+.6);
    q4(Pc(a0,0,.06),Pc(a0,5.2,.06),Pc(a1,5.2,.06),Pc(a0,0,.06),[0,0],[5.2,0],[5.2,1],[0,0],[.74,.70,.63],8,[0,0,1]);
    const A=Pc(a0,5.4,0),B=Pc(a1,5.4,0),An=[cos(a0)*r[0]+sin(a0)*t[0],cos(a0)*r[1]+sin(a0)*t[1],0];
    q4(Pc(a0,5.6,.7),Pc(a1,5.6,.7),Pc(a1,5.6,-1.6),Pc(a0,5.6,-1.6),[0,0],[1,0],[1,1],[0,1],STONE,8,[An,An,An,An]);q4(Pc(a0,5.0,.7),Pc(a1,5.0,.7),Pc(a1,5.6,.7),Pc(a0,5.6,.7),[0,0],[1,0],[1,1],[0,1],mul(STONE,1.05),8,[0,0,1]);
    q4(Pc(a1,5.0,.7),Pc(a0,5.0,.7),Pc(a0,5.0,.06),Pc(a1,5.0,.06),[0,0],[1,0],[1,1],[0,1],STONE,8,[-An[0],-An[1],0]);
    post(Pc(a0,5.3,.7),Pc(a0,5.3,1.15),.025,IR,4);post(Pc(a0,5.3,1.12),Pc(a1,5.3,1.12),.03,IR,5);post(Pc(a0,5.3,.92),Pc(a1,5.3,.92),.015,IR,4)}
   // the telescope on its post: a pillar, a head that turns, the barrel looking out, the eyepiece hood
   {const b=Pc(0,3.8,0);post(b,add(b,[0,0,1.05]),.07,[.20,.32,.26],8,.05,16);box(K.frameAt(add(b,[0,0,1.05]),h+PI/2),-.12,-.12,0,.12,.12,.16,[.20,.32,.26],16);
    const e0=add(b,[-r[0]*.32,-r[1]*.32,1.32]),e1=add(b,[r[0]*.38,r[1]*.38,1.40]);post(e0,e1,.13,[.22,.36,.30],10,.11,16);post(add(e0,[-r[0]*.06,-r[1]*.06,0]),e0,.15,[.08,.08,.08],10,.15,16);
    for(const d of [-1,1])post(add(e1,[t[0]*d*.07,t[1]*d*.07,0]),add(e1,[t[0]*d*.07+r[0]*.05,t[1]*d*.07+r[1]*.05,0]),.05,[.06,.06,.07],8,.05,16)}
   // a bench toward the view, and the board
   {const B=K.frameAt(Pc(-PI/2+.5,2.6,.06),h+PI/2-.5+PI/2);box(B,-.9,-.22,.42,.9,.22,.48,[.40,.30,.22],5);box(B,-.9,.2,.48,.9,.26,.9,[.40,.30,.22],5);for(const u of [-.75,.75])box(B,u-.05,-.2,0,u+.05,.2,.42,[.12,.12,.13],16)}
   {const P_=Pc(PI/2-.25,4.0,.06),Fp=K.frameAt(P_,h+PI/2);for(const u of [-.7,.7])post(Fp(u,0,-.3),Fp(u,0,1.0),.05,[.36,.28,.22],6,.05);q(Fp(.85,-.05,1.15),Fp(-.85,-.05,1.15),Fp(-.85,.25,.70),Fp(.85,.25,.70),[1,1,1],6,rowUV(18))}}
  K.put()});
}
