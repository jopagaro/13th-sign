// ---------- night-streets (23 Dec): set pieces for the Friday night roadside, shared by Aries and the drive to Siberia ----------
// The shore road from the Long Pier to Keep Up's ramp is one street on both roads (Aries runs it west at 12:10, the drive east at 12:40), so
// what stands beside it is laid here once, in Keep Up's world, and each road draws it with its own kit through an adapter `api`:
//   api.box(L,a0,a1,v0,v1,w0,w1,colour,mat)   a lit box in frame L (L(a,v,w): a along, v away from the road, w up); mat 'conc' 'metal' 'wood' 'plain'
//   api.q(A,B,C,D,colour,mat)                  a lit quad (A B C D clockwise as seen)
//   api.em(A,B,C,D,colour)                     a lit-from-within quad: signs, glass, bulbs
//   api.post(A,B,r,colour)                     a round bar
//   api.lamp(p,colour,reach,size)              a light that falls on what is near, size > 0 also draws its glow
//   api.car(p,heading,kind,paint)              a parked car (heading as the road's at() uses it: 0 is +y)
//   api.leaf(A,B,C,D,colour)                   a card of leaves (ivy, shrubs)
// Every piece takes a frame L and its own sizes; NSD.shore lays them out (docs/polish/done-night-streets.md).
const NSD=(()=>{
 const S=(a,b,t)=>a+(b-a)*t,hs=(i,j)=>{const x=Math.sin(i*12.9898+j*78.233)*43758.5453;return x-Math.floor(x)};
 const IRON=[.06,.062,.07],CONC=[.42,.41,.39],SOD=[1.9,1.0,.38],WHITE=[1.5,1.55,1.6],WARM=[1.8,1.2,.65];
 // a world frame: origin o (on the building line), along t (unit, xy), the side e (+1: v runs to the right of t, -1 to its left)
 function frame(o,t,e){const n=[t[1]*e,-t[0]*e];const L=(a,v,w)=>[o[0]+t[0]*a+n[0]*v,o[1]+t[1]*a+n[1]*v,(o[2]||0)+w];L.t=t;L.n=n;L.o=o;L.e=e;return L}
 const glowV=(api,L,a0,a1,w0,w1,v,c)=>api.em(L(a0,v,w1),L(a1,v,w1),L(a1,v,w0),L(a0,v,w0),c);   // facing the road
 const glowDown=(api,L,a0,a1,v0,v1,w,c)=>api.em(L(a0,v0,w),L(a1,v0,w),L(a1,v1,w),L(a0,v1,w),c);
 const flat=(api,L,a0,a1,v0,v1,w,c,mat='conc')=>api.q(L(a0,v1,w),L(a1,v1,w),L(a1,v0,w),L(a0,v0,w),c,mat);
 const heading=L=>Math.atan2(L.t[0],L.t[1]);
 // ---- an all-night gas station: forecourt, a canopy lit white from below, two pump islands, the kiosk, the price pylon at the corner
 function gas(api,L,w=34,d=26,o={}){
  const red=o.c||[.75,.08,.06];flat(api,L,0,w,0,d,.03,[.3,.3,.31]);
  const c0=4,c1=w-6,v0=3,v1=14;
  for(const a of [c0+3,c1-3])for(const v of [v0+2.5,v1-2.5])api.box(L,a-.25,a+.25,v-.25,v+.25,0,4.9,[.75,.75,.76],'metal');
  api.box(L,c0,c1,v0,v1,4.9,5.6,[.82,.82,.84],'metal');api.box(L,c0-.05,c1+.05,v0-.05,v1+.05,5.25,5.45,red,'plain');
  glowV(api,L,c0,c1,5.27,5.43,v0-.07,mul(red,2.4));
  for(let i=0;i<4;i++){const a=S(c0+1,c1-1,i/4),b=S(c0+1,c1-1,(i+1)/4);glowDown(api,L,a+.4,b-.4,v0+1,v1-1,4.88,[2.2,2.25,2.3])}
  for(let i=0;i<4;i++)api.lamp(L(S(c0+2,c1-2,i/3),(v0+v1)/2,4.2),[1.1,1.15,1.2],13,0);
  for(const a of [S(c0,c1,.3),S(c0,c1,.7)]){api.box(L,a-3,a+3,(v0+v1)/2-.6,(v0+v1)/2+.6,0,.2,[.5,.5,.5],'conc');
   for(const b of [a-1.6,a+1.6]){api.box(L,b-.4,b+.4,(v0+v1)/2-.3,(v0+v1)/2+.3,.2,1.9,[.85,.85,.86],'metal');api.box(L,b-.42,b+.42,(v0+v1)/2-.32,(v0+v1)/2+.32,1.5,1.9,red,'plain');
    glowV(api,L,b-.25,b+.25,1.05,1.4,(v0+v1)/2-.33,[1.2,1.6,1.3])}}
  // the kiosk: glass front lit, shelves, a band sign, an ice chest and a newspaper rack by the door
  const k0=w*.25,k1=w*.82,kv=d-7;api.box(L,k0,k1,kv,d,0,3.8,[.75,.74,.7],'plain');api.box(L,k0-.1,k1+.1,kv-.15,d,3.8,4.4,red,'plain');
  glowV(api,L,k0+.4,k1-.4,.25,3.1,kv-.02,[1.6,1.58,1.45]);for(const z of [1.1,1.8,2.5])api.box(L,k0+.6,k1-.6,kv+.1,kv+.3,z,z+.06,[.12,.1,.1],'plain');
  glowV(api,L,k0+1,k1-1,3.9,4.3,kv-.17,[2.2,2.1,1.7]);api.box(L,k1-2.5,k1-1.3,kv-1,kv-.1,0,.95,[.75,.8,.85],'metal');glowV(api,L,k1-2.4,k1-1.4,.6,.9,kv-1.02,[.8,1.2,1.7]);
  api.lamp(L((k0+k1)/2,kv-2,2.5),[1.2,1.15,1],10,0);
  // price pylon: a tall box at the corner by the road with its lit panels
  const pa=o.pylon??1.5;api.box(L,pa-.3,pa+.3,1.4,1.7,0,6.5,[.3,.3,.32],'metal');api.box(L,pa-1.3,pa+1.3,1.2,1.9,6.5,9.2,[.15,.15,.16],'metal');
  for(const vv of [1.18,1.92]){const s=vv<1.5?1:-1;const g=(a0,a1,z0,z1,c)=>s>0?glowV(api,L,a0,a1,z0,z1,vv,c):api.em(L(a1,vv,z1),L(a0,vv,z1),L(a0,vv,z0),L(a1,vv,z0),c);
   g(pa-1.2,pa+1.2,8.1,9.1,mul(red,2.6));for(let i=0;i<3;i++)g(pa-1.1,pa+1.1,6.65+i*.48,7.05+i*.48,[1.9,1.6,.3])}
  api.lamp(L(pa,0,8),[1.2,.4,.3],9,0);
  for(let a=0;a<w;a+=2.2)api.box(L,a,a+.3,.1,.4,0,.45,[.85,.7,.1],'plain');   // the kerb's painted bollards
 }
 // ---- a chrome diner: long low car, a band of warm windows, a neon line on the roof, a pylon sign, a gravel lot
 function diner(api,L,w=20,d=9,o={}){
  const v0=o.v??4,ch=[.62,.63,.66],red=[.55,.06,.07];
  api.box(L,0,w,v0,v0+d,0,.9,ch,'metal');api.box(L,0,w,v0,v0+d,.9,1.1,red,'plain');api.box(L,0,w,v0,v0+d,2.6,3.1,ch,'metal');
  for(const [i,z] of [[0,3.1],[1,3.3],[2,3.45]])api.box(L,.3+i*.2,w-.3-i*.2,v0+.3+i*.6,v0+d-.3-i*.6,z,z+.2,[.5,.51,.53],'metal');
  glowV(api,L,.4,w-.4,1.15,2.5,v0-.02,[1.75,1.3,.75]);for(let a=1.4;a<w-.5;a+=1.25)api.box(L,a,a+.08,v0-.05,v0,1.1,2.6,ch,'metal');
  for(const a of [w*.2,w*.5,w*.8])api.lamp(L(a,v0-1.6,1.8),[1.2,.82,.45],8,0);
  glowV(api,L,0,w,3.06,3.14,v0-.06,[.6,1.8,1.7]);glowV(api,L,0,w,.95,1.05,v0-.04,[2,.4,.9]);
  // door with a canopy, the pylon
  api.box(L,w*.45,w*.55,v0-1.2,v0,2.6,2.75,red,'plain');
  const pa=o.pylon??-3;api.post(L(pa,1.6,0),L(pa,1.6,6),.18,[.3,.3,.32]);api.box(L,pa-1.6,pa+1.6,1.4,1.8,6,8.2,[.1,.1,.12],'metal');
  for(const vv of [1.38,1.82]){const f=vv<1.6;const a0=pa-1.45,a1=pa+1.45;const g=(z0,z1,c)=>f?glowV(api,L,a0,a1,z0,z1,vv,c):api.em(L(a1,vv,z1),L(a0,vv,z1),L(a0,vv,z0),L(a1,vv,z0),c);g(7.15,8.05,[2.1,.35,.8]);g(6.2,7,[.4,1.7,1.6])}
  api.lamp(L(pa,0,7),[1.1,.5,.8],10,0);
 }
 // ---- a used-car lot: chain-link with razor wire, sodium masts, bunting, the sales hut, cars in rows
 function carLot(api,L,w=40,d=26,o={}){
  flat(api,L,0,w,0,d,.025,[.2,.2,.21]);
  fence(api,L,[[0,d],[0,.4],[w,.4],[w,d]],{gate:[w*.45,w*.45+7]});
  for(const [a,v] of [[w*.2,d*.5],[w*.75,d*.5]]){api.post(L(a,v,0),L(a,v,9),.12,[.3,.31,.32]);api.box(L,a-1.4,a+1.4,v-.15,v+.15,9,9.2,[.2,.2,.21],'metal');
   for(const x of [-1,-.35,.35,1])api.em(L(a+x-.2,v-.2,8.98),L(a+x+.2,v-.2,8.98),L(a+x+.2,v+.2,8.98),L(a+x-.2,v+.2,8.98),[2.4,1.4,.5]);api.lamp(L(a,v,8.5),SOD,22,2)}
  // bunting from mast to mast and out to the corners
  const strand=(A,B)=>{const n=16;let p=A;for(let i=1;i<=n;i++){const t=i/n,m=[S(A[0],B[0],t),S(A[1],B[1],t),S(A[2],B[2],t)-2.2*4*t*(1-t)];api.post(p,m,.015,[.2,.2,.2]);
   const c=[[.8,.1,.08],[.9,.75,.1],[.1,.3,.8],[.85,.85,.85]][i%4];api.q(m,add(m,[.12,.12,0]),add(m,[0,0,-.35]),add(m,[0,0,-.35]),c,'plain');p=m}};
  strand(L(w*.2,d*.5,8.6),L(w*.75,d*.5,8.6));strand(L(w*.2,d*.5,8.6),L(.2,.4,2.4));strand(L(w*.75,d*.5,8.6),L(w-.2,.4,2.4));
  const hu=o.hut??w*.85;api.box(L,hu-2.5,hu+2.5,d-5,d-1,0,2.8,[.82,.8,.72],'plain');glowV(api,L,hu-2,hu+2,.9,2.2,d-5.02,[1.5,1.35,1]);api.box(L,hu-3,hu+3,d-5.4,d-.6,2.8,3.05,[.1,.3,.6],'plain');
  glowV(api,L,hu-2.6,hu+2.6,3.1,3.8,d-5.45,[2.2,1.9,.4]);api.lamp(L(hu,d-6,2.4),[1.2,1.1,.85],8,0);
  const K=['saloon','offroad','saloon','tourer','saloon','offroad','v10','saloon'],P=[[.55,.08,.07],[.85,.85,.82],[.05,.05,.06],[.1,.2,.45],[.6,.6,.62],[.2,.3,.2],[.7,.5,.1],[.3,.05,.1]],h=heading(L);
  let n=0;for(const v of [d*.3,d*.72])for(let a=3.2;a<w-3;a+=3.3){if((o.skip||[]).some(([x0,x1,y0,y1])=>a>x0&&a<x1&&v>y0&&v<y1)||hs(a,v)<.15)continue;
   api.car(L(a,v,0),h+Math.PI/2*(v<d*.5?1:-1)*L.e,K[n%K.length],P[(n*3)%P.length]);n++}
  // price cards on the windscreens are too small to see: a line of pennant poles along the road instead
  for(let a=4;a<w;a+=9)api.post(L(a,.6,0),L(a,.6,3.4),.05,[.6,.6,.6]);
 }
 // chain-link: posts every 3 m, top and middle rails, three strands of razor wire, a gate left open
 function fence(api,L,pts,o={}){const g=o.gate||[-1,-1],F=[.42,.44,.46];
  for(let i=0;i<pts.length-1;i++){const [a0,v0]=pts[i],[a1,v1]=pts[i+1],len=Math.hypot(a1-a0,v1-v0),n=Math.max(1,Math.round(len/3));
   for(let j=0;j<n;j++){const t0=j/n,t1=(j+1)/n,A=[S(a0,a1,t0),S(v0,v1,t0)],B=[S(a0,a1,t1),S(v0,v1,t1)],mid=(A[0]+B[0])/2;if(v0===v1&&mid>g[0]&&mid<g[1])continue;
    api.post(L(A[0],A[1],0),L(A[0],A[1],2.5),.04,F);for(const z of [2.45,1.2])api.post(L(A[0],A[1],z),L(B[0],B[1],z),.025,F);
    // the mesh: a dark see-through look is beyond the kits, so a fine lattice of wires
    for(let k=1;k<6;k++){const t=k/6,p=[S(A[0],B[0],t),S(A[1],B[1],t)];api.post(L(p[0],p[1],.05),L(p[0],p[1],2.45),.008,F)}
    for(const z of [2.75,2.95,3.15]){api.post(L(A[0],A[1],2.5),L(A[0],A[1],3.2),.02,F);const m=6;let p=L(A[0],A[1],z);for(let k=1;k<=m;k++){const t=k/m,q=L(S(A[0],B[0],t),S(A[1],B[1],t),z+.09*Math.sin(k*2.2+z*9));api.post(p,q,.012,[.55,.57,.6]);p=q}}}}}
 // ---- a parking garage: open decks on columns, lit from under each deck, a ramp, cars on the decks, the blue P sign
 function garage(api,L,w=48,d=30,o={}){
  const fl=o.fl??4,fh=3.1,c=[.46,.45,.43];
  for(let f=1;f<=fl;f++){const z=f*fh;api.box(L,0,w,0,d,z-.35,z,c,'conc');api.box(L,0,w,-.05,.25,z,z+1.05,c,'conc');
   for(let a=1;a<w-1;a+=6)api.em(L(a,1.5,z-.37),L(a+3.5,1.5,z-.37),L(a+3.5,1.9,z-.37),L(a,1.9,z-.37),[2,2.05,2.1]);
   if(f<fl)api.lamp(L(w*.5,3,z-.6),[.95,1,1.05],18,0);
   if(f>1)for(let a=2;a<w-3;a+=4.4)if(hs(a,f)<.45)api.car(L(a,5.5,z),heading(L)+Math.PI/2*L.e,hs(f,a)<.5?'saloon':'offroad',[[.5,.5,.52],[.05,.05,.06],[.4,.05,.05],[.1,.15,.35]][Math.floor(hs(a,f*3)*4)])}
  for(let a=0;a<=w+.1;a+=8)for(const v of [.4,d-.5])api.box(L,a-.3,a+.3,v-.3,v+.3,0,fl*fh,c,'conc');
  api.box(L,0,w,d-.2,d,0,fl*fh+1,mul(c,.8),'conc');api.box(L,-.2,0,0,d,0,fl*fh+1,mul(c,.85),'conc');api.box(L,w,w+.2,0,d,0,fl*fh+1,mul(c,.85),'conc');
  glowV(api,L,1,w-1,.3,2.4,d-.25,[.5,.52,.55]);api.lamp(L(w*.3,4,1.6),[.9,.95,1],14,0);api.lamp(L(w*.75,4,1.6),[.9,.95,1],14,0);
  const sa=o.sign??w-3;api.box(L,sa-1.1,sa+1.1,-.55,-.25,fl*fh-1.5,fl*fh+2.2,[.05,.12,.4],'plain');glowV(api,L,sa-.95,sa+.95,fl*fh-1.3,fl*fh+2,-.57,[.5,.85,2.4]);
  glowV(api,L,2,w*.4,fl*fh+.15,fl*fh+.9,-.07,[2,1.85,1.4]);
 }
 // ---- a building going up: plywood hoarding with posted bills and warning lamps, a concrete frame, a tower crane with its lamps
 function works(api,L,w=46,d=30,o={}){
  const ply=[.45,.36,.24],bills=[[.75,.15,.1],[.9,.82,.4],[.15,.3,.6],[.92,.9,.85],[.2,.5,.3],[.6,.15,.5],[.1,.1,.12]];
  for(let a=0;a<w;a+=2.44){api.box(L,a,Math.min(w,a+2.42),0,.12,0,2.6,ply,'wood');if(hs(a,1)<.55){const c=bills[Math.floor(hs(a,2)*7)];api.box(L,a+.2,a+2.2,-.04,0,.7,2.1,c,'plain');if(hs(a,3)<.6)api.box(L,a+.4,a+1.6,-.06,-.04,1.0,1.8,bills[Math.floor(hs(a,4)*7)],'plain')}
   if(Math.round(a/2.44)%4===0){api.box(L,a-.1,a+.1,-.15,0,2.6,2.85,[.2,.2,.2],'metal');api.em(L(a-.09,-.16,2.9),L(a+.09,-.16,2.9),L(a+.09,-.16,2.72),L(a-.09,-.16,2.72),[2.6,1.2,.15])}}
  api.box(L,0,w,-.02,.1,2.6,2.7,[.9,.75,.1],'plain');
  // the frame: five floors of slab on columns, the top two without walls, a lamp on each floor
  const f0=5,f1=w-5,g0=6,g1=d-3,fh=3.4,n=o.fl??6;
  for(let f=1;f<=n;f++){const z=f*fh;api.box(L,f0,f1,g0,g1,z-.3,z,[.5,.49,.46],'conc');if(f<n-1)api.box(L,f0,f1,g1-.25,g1,z,z+fh-.3,[.36,.35,.33],'conc');if(f>1&&hs(f,9)<.7)api.lamp(L(S(f0,f1,hs(f,5)),S(g0,g1,.4),z+1.5),[1.3,1.2,1],10,0)}
  for(let a=f0;a<=f1+.1;a+=(f1-f0)/5)for(const v of [g0+.3,g1-.4])api.box(L,a-.25,a+.25,v-.25,v+.25,0,n*fh,[.52,.5,.47],'conc');
  for(let f=2;f<n;f+=2)api.em(L(f0+2,g0-.02,f*fh+1.2),L(f0+3.2,g0-.02,f*fh+1.2),L(f0+3.2,g0-.02,f*fh+.6),L(f0+2,g0-.02,f*fh+.6),[2.4,2.3,2]);
  // the crane: a lattice mast (four legs, cross bracing), cab, jib and counter-jib, the hook, red lamps on top and at the jib's end
  const ca=o.crane??w*.7,cv=d*.55,H=o.H??44,jl=o.jib??38,yel=[.85,.65,.08],dir=o.jibDir??-1;
  for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]])api.post(L(ca+i*.9,cv+j*.9,0),L(ca+i*.9,cv+j*.9,H),.07,yel);
  for(let z=0;z<H;z+=1.8)for(const [p,q] of [[[-1,-1],[1,-1]],[[1,-1],[1,1]],[[1,1],[-1,1]],[[-1,1],[-1,-1]]])api.post(L(ca+p[0]*.9,cv+p[1]*.9,z),L(ca+q[0]*.9,cv+q[1]*.9,z+1.8),.03,yel);
  api.box(L,ca-1.2,ca+1.2,cv-1.2,cv+1.2,H,H+2.4,[.8,.8,.78],'metal');api.em(L(ca-1.1,cv-1.22,H+2),L(ca+1.1,cv-1.22,H+2),L(ca+1.1,cv-1.22,H+.8),L(ca-1.1,cv-1.22,H+.8),[1.3,1.2,.9]);
  const J=(t,z)=>L(ca+dir*t,cv,z);api.post(J(-12,H+2.6),J(jl,H+2.6),.08,yel);api.post(J(-12,H+3.8),J(jl,H+3.8),.08,yel);for(let t=-12;t<jl;t+=2)api.post(J(t,H+2.6),J(t+2,H+3.8),.035,yel);
  api.post(J(0,H+2.4),J(0,H+9),.09,yel);api.post(J(0,H+9),J(jl*.7,H+3.8),.03,[.5,.5,.5]);api.post(J(0,H+9),J(-11,H+3.8),.03,[.5,.5,.5]);api.box(L,ca-dir*12-1.2,ca-dir*12+1.2,cv-1,cv+1,H+1,H+3.2,[.4,.4,.42],'conc');
  api.post(J(jl*.55,H+2.5),J(jl*.55,H*.45),.015,[.3,.3,.3]);api.box(L,ca+dir*jl*.55-.4,ca+dir*jl*.55+.4,cv-.4,cv+.4,H*.45-.8,H*.45,[.85,.65,.1],'metal');
  for(const p of [J(0,H+9.3),J(jl,H+4.1),J(-12,H+4.1)])api.lamp(p,[1.6,.12,.06],6,1.1);
  api.lamp(J(jl*.3,H+2.2),[1.3,1.25,1.1],30,1.4);
  // site lamps over the hoarding
  for(const a of [w*.15,w*.55])api.lamp(L(a,1.5,6),[1.4,1.3,1.1],14,0);
 }
 // ---- a retaining wall: board-formed concrete, a coping, rows of weep holes with rust streaks under them, tags at hand height, ivy down
 // from the top, wall-pack lamps
 function wall(api,L,w,h,o={}){
  const c=o.c||[.38,.37,.35];api.box(L,0,w,0,.6,0,h,c,'conc');api.box(L,-.1,w+.1,-.12,.7,h,h+.35,mul(c,1.15),'conc');
  for(let a=1;a<w-1;a+=2.6){for(const z of [.9,h*.5]){api.box(L,a-.06,a+.06,-.05,0,z-.06,z+.06,[.02,.02,.02],'plain');api.box(L,a-.05,a+.05,-.03,-.01,z-1.1*hs(a,z),z-.08,[.16,.11,.07],'plain')}}
  for(let a=0;a<w;a+=4.7){const k=Math.floor(hs(a,7)*5);if(hs(a,3)<.5){const C=[[.95,.25,.6],[.3,.95,.4],[.25,.75,1],[1,.85,.2],[.95,.95,.95]],c1=C[k],c2=C[(k+2)%5];
    for(let i=0;i<4;i++){const u=a+.3+i*.75,hh=.7+.3*hs(i,a);api.box(L,u-.04,u+.62,-.06,-.04,.5,.5+hh+.08,[.03,.03,.035],'plain');api.box(L,u,u+.09,-.08,-.06,.54,.54+hh,c1,'plain');api.box(L,u,u+.58,-.08,-.06,.54+hh-.1,.54+hh,c1,'plain');api.box(L,u,u+.58,-.08,-.06,.54+hh*.45,.54+hh*.55,c2,'plain')}}}
  for(let a=0;a<w;a+=1.1){const dn=h*(.25+.6*hs(a,11)),g=[.08+.06*hs(a,2),.16+.08*hs(a,5),.07];api.leaf(L(a-.2,-.08,h+.3),L(a+1.3,-.08,h+.3),L(a+1.3,-.08,h-dn),L(a-.2,-.08,h-dn),g)}
  for(let a=o.lamp0??6;a<w;a+=o.lampStep??14){api.box(L,a-.2,a+.2,-.3,0,h*.55,h*.55+.3,[.15,.15,.16],'metal');api.em(L(a-.16,-.32,h*.55+.05),L(a+.16,-.32,h*.55+.05),L(a+.16,-.12,h*.55-.02),L(a-.16,-.12,h*.55-.02),[2.4,1.5,.65]);api.lamp(L(a,-1,h*.55-.2),SOD,9,.6)}
 }
 // ---- a waterfront bar on piles: a long shed with lit windows, a deck with string lights, a neon name
 function bar(api,L,w=22,d=12,o={}){
  const wood=[.32,.24,.17];api.box(L,0,w,0,d,0,4.2,wood,'wood');api.box(L,-.3,w+.3,-.3,d+.3,4.2,4.5,[.12,.12,.13],'plain');
  for(let a=1;a<w-1;a+=2.4)glowV(api,L,a,a+1.6,1.2,2.9,-.02,hs(a,1)<.8?[1.7,1.15,.6]:[.05,.05,.06]);
  glowV(api,L,w*.2,w*.8,3.3,3.95,-.05,o.neon||[2.2,.45,.4]);api.lamp(L(w*.5,-2,2.5),[1.2,.7,.4],11,0);
  for(let i=0;i<3;i++){const A=L(i*w/3,-3,3.4),B=L((i+1)*w/3,-3,3.4);let p=A;for(let k=1;k<=10;k++){const t=k/10,m=[S(A[0],B[0],t),S(A[1],B[1],t),A[2]-.5*4*t*(1-t)];api.post(p,m,.01,[.1,.1,.1]);if(k<10)api.lamp(m,[2.4,1.7,.9],0,.18);p=m}}
  for(let a=0;a<=w;a+=w/3)api.post(L(a,-3,0),L(a,-3,3.5),.06,IRON);
 }
 return {frame,gas,diner,carLot,fence,garage,works,wall,bar,glowV,glowDown,flat,hs}})();
// ---------- the shore road, laid once in Keep Up's world (both roads run it on y 4918, x -25 to 622) ----------
// North of it the bluff under Harbour Heights (Keep Up's terraces), south of it the waterfront and the bay. The building line is 10.6 m out
// from the centre line, clear of both roads' walks (Aries 10.0, the drive 10.5). x runs east: Aries meets it from 4200 at x -25 to 3600 at
// x 575 (s = 4174.6 - x); the drive from 115 at x -22.6 to 760 at x 622 (s = x + 137.6).
const NSD_SHORE=(()=>{
 const Y=4918,BL=10.6,north=(x0)=>NSD.frame([x0,Y+BL,0],[1,0],-1),south=(x0)=>NSD.frame([x0,Y-BL,0],[-1,0],-1);
 const SEA_Z=-4.12;   // just over Keep Up's sea (seaZ - cityZ = -4.2): the bay its own sheet showed flat and brown from the street
 // Keep Up's bluff (its terraces under Harbour Heights) stands at the back of both roads' north walk, so what is built along it would be inside
 // it: CUT is where each road's CITYMASK leaves its first face out ([x0, x1, metres back from the building line]); the pieces stand in the notch.
 // The south side's are Keep Up's bare land between the shore road and its sea wall (y 4868): left out under the lots laid on it.
 const N=[['gas',-46,34,18],['diner',-8,20,9],['wall',16,78,7.4],['bar',94,24,12],['bar',120,22,12],['wall',142,72,7.4],['garage',214,48,16],['wall',262,70,7.4],
  ['bar',332,24,12],['wall',356,22,7.4],['diner',378,20,9],['wall',398,54,7.4],['carLot',452,62,26],['wall',514,30,7.4],['works',548,48,26]];
 // the bluff leans back, so its first face's triangles have their middles well behind its foot: cut 12 m behind the walls, 8 m behind a deep piece's back wall
 const CUT=N.map(([k,x,w,d])=>[x-.5,x+w+.5,(k==='wall'?12:d+9)]);
 const SCUT=[[-28,38],[560,640]];
 function cut(x,y){
  // Keep Up's flat green blades lying over the north walk, the length of the shore road: their triangles' middles sit over the walk itself
  if(y>Y+5.6&&y<Y+BL+2&&x>-50&&x<625)return true;
  if(y>Y+7.2&&y<Y+BL+40)for(const [a,b,d] of CUT)if(x>a&&x<b&&y<Y+BL+d)return true;
  if(y<Y-BL+.2&&y>Y-BL-20.5)for(const [a,b] of SCUT)if(x>a&&x<b)return true;
  return false}
 function lay(api,page){
  // the bay south of Keep Up's sea wall (y 4868), from the far side of the Long Pier to the ferry hall: water both roads light their own way
  api.far([-420,4600],[660,4600]);
  for(let x=-420;x<660;x+=60)for(let y=4180;y<4867;y+=60){const y1=Math.min(4867.5,y+60);api.water([x,y1,SEA_Z],[x+60,y1,SEA_Z],[x+60,y,SEA_Z],[x,y,SEA_Z])}
  // the crane over the works is seen from the whole shore road
  api.far([450,Y],[600,Y]);
  // ---- north side, west to east, along the foot of the bluff
  for(const [k,x,w,d] of N){if(page==='aries'&&x>575)continue;api.at([x+w/2,Y+12]);const L=north(x);
   if(k==='gas')NSD.gas(api,L,w,d,{pylon:2});
   else if(k==='diner')NSD.diner(api,L,w,d,{v:5,pylon:w+3});
   else if(k==='wall'){NSD.wall(api,L,w,7.4,{lamp0:5+(x%7)});api.box(L,-.1,w+.1,.7,12.5,7.2,7.5,[.07,.09,.06],'plain');for(let a=3;a<w;a+=7)api.leaf(L(a-1.6,4+(a%3),7.5),L(a+1.6,4+(a%3),7.5),L(a+1.6,4+(a%3),10.5),L(a-1.6,4+(a%3),10.5),[.05,.1,.05]);for(let a=0;a<=w;a+=2.4)api.post(L(a,.3,7.75),L(a,.3,8.8),.025,[.1,.1,.1]);api.post(L(0,.3,8.7),L(w,.3,8.7),.02,[.1,.1,.1])}
   else if(k==='bar')NSD.bar(api,L,w,d,{neon:[[2.2,.45,.4],[.4,1.6,2.2],[2.2,1.4,.3],[.5,2.2,.9]][Math.abs(x>>3)%4]});
   else if(k==='garage')NSD.garage(api,L,w,d,{fl:3});
   else if(k==='carLot')NSD.carLot(api,L,w,d,{hut:w-8});
   else if(k==='works')NSD.works(api,L,w,d,{fl:5,crane:w*.6,H:44,jib:34,jibDir:-1});
   // the bluff's cut face behind a deep piece: a board-formed retaining wall and its planting on top
   if(k!=='wall'){const B=NSD.frame([x,Y+BL+d+1,0],[1,0],-1);NSD.wall(api,B,w,9,{lamp0:7,lampStep:18});api.box(B,-.1,w+.1,.7,9,8.8,9.1,[.07,.09,.06],'plain')}
  }
  // ---- south side: a pay lot under sodium lights in front of the Long Pier's corner, both roads
  {api.at([5,Y-18]);const L=south(38);NSD.carLot(api,L,66,20,{hut:6})}
  // the drive's own: bars on piles where Aries has Cannery Market, and past where Aries comes in (x 575) a gas station on the bay side
  if(page==='drive'){api.at([100,Y-14]);for(const [x,w,c] of [[210,22,[2.2,.45,.4]],[186,20,[.4,1.6,2.2]],[164,18,[2.2,1.4,.3]],[140,22,[.5,2.2,.9]],[116,20,[2.2,.4,1.4]],[92,22,[2.2,.9,.3]],[68,20,[.5,.8,2.2]],[44,22,[2.2,.45,.4]]])NSD.bar(api,south(x),w,12,{neon:c});
   api.at([600,Y-14]);NSD.gas(api,south(636),36,20,{pylon:2});
   // west of the quay where it meets the shore road (Aries' bend crosses there, so the drive's only): a diner facing the quay
   api.at([-60,4886]);NSD.diner(api,NSD.frame([-51.8,4875,0],[0,1],-1),22,9,{v:5,pylon:25})}
 }
 return {lay,cut,Y,BL,north,south}})();
