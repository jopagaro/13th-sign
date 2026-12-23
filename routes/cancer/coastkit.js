// ---------- THE COAST KIT: the built things along Northern California's coast and bay roads (w3-coast, polish wave 3, 23 Dec 2026) ----------
// One set of roadside pieces for the four day pages on the coast (Cancer, the Regents, the Rivalry, Aquarius), so the bay road and the coast road read
// as one county's roads: white delineator posts with their reflectors, the yellow call boxes and white post-mile paddles of the state highway, rural
// mailboxes on a plank, a ranch fence of grey posts and barbed wire along the grazing land, black and red cattle on the gold hills, the culvert's
// concrete headwall, gravel turnouts; and by the water: bleached driftwood thrown up on the beaches, kelp beds lying on the sea off the cliffs.
// It writes through the page's own day kit (K.q, K.post, K.box, K.frameAt; materials 5 painted/plain, 16 painted metal, 21 earth and gravel)
// and is told the page's road as R = {at(s,x,z), heading(s), ground(x,y)} so it works in the Rivalry's Saturday metres as well (at0, heading0).
// It never calls the page's rnd(): every piece takes its numbers from where it stands, so no other random draw on a page moves.
const CK=(()=>{
 const h1=(a,b)=>{let v=Math.sin(a*12.9898+b*78.233)*43758.5453;return v-Math.floor(v)};
 let sd=1;const r=()=>(sd=(Math.imul(sd,1664525)+1013904223)>>>0)/4294967296,seed=(a,b)=>{sd=(h1(a,b)*4294967296)>>>0||7};
 const WHITE=[1.06,1.05,1.0],AMBER=[1.9,1.05,.18],RED=[1.6,.18,.10],GREYWOOD=[.34,.31,.27],WIRE=[.16,.15,.14],CONC=[.52,.51,.48];
 const F=(R,s,x,turn=0)=>{const p=R.at(s,x);p[2]=R.ground(p[0],p[1]);return K.frameAt(p,R.heading(s)+turn)};
 // a delineator: a white post 1.15 m high with a reflector facing the traffic (amber on the left, white on the right, as the paint)
 function delineator(R,s,x,two=true){const G=F(R,s,x),e=x<0?-1:1;K.box(G,-.05,-.03,-.4,.05,.03,1.15,WHITE,5);
  const c=e<0?AMBER:[1.7,1.7,1.6];K.q(G(-.045,-.035,1.08),G(.045,-.035,1.08),G(.045,-.035,.86),G(-.045,-.035,.86),c,5,[0,0,1,1],[0,-1,0]);
  if(two)K.q(G(.045,.035,1.08),G(-.045,.035,1.08),G(-.045,.035,.86),G(.045,.035,.86),e<0?[1.7,1.7,1.6]:AMBER,5,[0,0,1,1],[0,1,0])}
 // a run of them on a stretch, every `every` metres, on one side, skipping what skip(s) says
 function delineators(R,s0,s1,x,every=40,skip=()=>false){for(let s=s0;s<s1;s+=every){if(skip(s))continue;delineator(R,s,x)}}
 // the state highway's post-mile paddle: a white plate on a post, a black band of figures
 function postmile(R,s,x){const G=F(R,s,x);K.box(G,-.035,-.035,-.4,.035,.035,.95,GREYWOOD,5);K.box(G,-.13,-.04,.95,.13,-.02,1.42,WHITE,5);
  for(const z of [1.30,1.18,1.06])K.q(G(-.09,-.045,z),G(.09,-.045,z),G(.09,-.045,z-.06),G(-.09,-.045,z-.06),[.08,.08,.08],5,[0,0,1,1],[0,-1,0])}
 // the yellow call box on its post, the blue CALL BOX plate above it
 function callbox(R,s,x){const G=F(R,s,x);K.post(G(0,0,-.5),G(0,0,2.5),.045,[.70,.71,.72],6,.045,16);K.box(G,-.20,-.16,.85,.20,.10,1.45,[1.55,1.18,.12],16);
  K.box(G,-.16,-.18,1.0,.16,-.16,1.30,[.18,.17,.15],5);K.box(G,-.24,-.05,2.0,.24,-.03,2.45,[.10,.22,.62],16);K.box(G,-.20,-.06,2.15,.20,-.05,2.30,WHITE,5)}
 // rural mailboxes on a plank on a post, the flags up or down
 function mailboxes(R,s,x,n=3){seed(s,x);const G=F(R,s,x),w=n*.32;K.post(G(0,0,-.5),G(0,0,1.02),.06,GREYWOOD,6,.06,5);K.box(G,-w/2-.08,-.12,1.0,w/2+.08,.14,1.05,GREYWOOD,5);
  const C=[[.10,.10,.10],[1.0,.99,.95],[.20,.36,.26],[.62,.62,.64],[.55,.14,.10]];
  for(let i=0;i<n;i++){const u=-w/2+.16+i*.32,c=C[(r()*C.length)|0];K.box(G,u-.11,-.22,1.05,u+.11,.24,1.25,c,16);K.post(G(u,-.22,1.25),G(u,.24,1.25),.11,c,8,.11,16);
   if(r()<.5){const f=G(u+.12,.05,1.2);K.box(K.frameAt(f,R.heading(s)),0,-.02,0,.02,.02,.26,RED,16)}}}
 // a ranch fence: grey posts every 3.3 m, four strands of barbed wire; along a stretch at a fixed distance from the road (the land under each post)
 function ranchFence(R,s0,s1,x,ok=()=>true){let last=null;for(let s=s0;s<=s1;s+=3.3){const p=R.at(s,x+(h1(s,x)-.5)*.3);p[2]=R.ground(p[0],p[1]);if(!ok(s,p)){last=null;continue}
  const lean=[(h1(s,1)-.5)*.05,(h1(s,2)-.5)*.05,0],top=[p[0]+lean[0],p[1]+lean[1],p[2]+1.25+(h1(s,3)-.5)*.1];K.post([p[0],p[1],p[2]-.4],top,.065,GREYWOOD.map(v=>v*(.85+.3*h1(s,4))),5,.055,5);
  if(last)for(const z of [.35,.62,.88,1.12]){const a=[last[0],last[1],last[2]+z],b=[p[0],p[1],p[2]+z],m=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2-.03];
   for(const [u,v] of [[a,m],[m,b]]){K.q([u[0],u[1],u[2]+.009],[v[0],v[1],v[2]+.009],[v[0],v[1],v[2]-.009],[u[0],u[1],u[2]-.009],WIRE,16)}}
  last=p;if(((s-s0)/3.3|0)%40===39)K.put()}}
 // a cow grazing: body, belly, neck down to the grass, the head, four legs, a tail. kind 0 black angus, 1 red, 2 hereford (red, white face)
 function cow(x,y,z,h,kind,graze=true){const c=kind===0?[.075,.068,.062]:[.42,.17,.08],fc=kind===2?[1.15,1.12,1.06]:c,G=K.frameAt([x,y,z],h);
  K.post(G(0,-.85,.98),G(0,.80,1.04),.36,c,8,.40,5);K.post(G(0,-.75,.78),G(0,.55,.80),.30,c,7,.30,5);K.post(G(0,-1.02,1.02),G(0,-.85,.98),.22,c,7,.36,5);
  const hz=graze?.38:1.15,hy=graze?1.32:1.28;K.post(G(0,.75,1.10),G(0,hy-.12,hz+.12),.20,c,7,.15,5);K.post(G(0,hy-.16,hz+.16),G(0,hy+.22,hz-.04),.13,fc,7,.09,5);
  for(const [u,v] of [[-.18,-.72],[.18,-.72],[-.18,.58],[.18,.58]])K.post(G(u,v,.78),G(u,v,0),.07,c,5,.05,5);
  K.post(G(0,-1.06,1.0),G(0,-1.12,.45),.03,c,4,.03,5);if(kind===2)K.post(G(0,-.5,.62),G(0,.45,.62),.22,[1.1,1.08,1.02],6,.22,5)}
 // a herd: n cows spread over a few tens of metres round (x, y), each on the ground
 function herd(R,x,y,n,spread=22){seed(x,y);const k0=r()<.5?0:1;for(let i=0;i<n;i++){const u=x+(r()-.5)*spread,v=y+(r()-.5)*spread,z=R.ground(u,v);cow(u,v,z-.04,r()*Math.PI*2,r()<.7?k0:r()<.5?2:1-k0,r()<.75)}}
 // driftwood: a bleached log, roots at one end, lying on the sand
 function driftwood(x,y,z,len,ang,rad){const c=[.58,.55,.50].map(v=>v*(.85+.3*h1(x,y))),d=[Math.cos(ang),Math.sin(ang)],a=[x-d[0]*len/2,y-d[1]*len/2,z+rad*.6],b=[x+d[0]*len/2,y+d[1]*len/2,z+rad*.5];
  K.post(a,b,rad,c,7,rad*.55,5);seed(x,y);for(let i=0;i<4;i++){const t=r()*Math.PI*2,L=rad*(2+r()*2.5);K.post(a,[a[0]-d[0]*rad+Math.cos(t)*L*.6,a[1]-d[1]*rad+Math.sin(t)*L*.6,a[2]+(r()-.3)*L*.6],rad*.35,c,5,rad*.08,5)}
  if(len>3){const m=[x+d[0]*len*.1,y+d[1]*len*.1,z+rad],t=ang+(r()<.5?1:-1)*(.5+r()*.6);K.post(m,[m[0]+Math.cos(t)*len*.25,m[1]+Math.sin(t)*len*.25,m[2]+.05],rad*.3,c,5,rad*.08,5)}}
 // a kelp bed on the sea: patches of floating fronds and bulbs in olive and brown, lying a hand over the water (z 0)
 function kelp(x,y,rad,ang=0){seed(x,y);const n=Math.round(rad*rad*.09)+6;for(let i=0;i<n;i++){const a=r()*Math.PI*2,q=Math.sqrt(r())*rad,cx=x+Math.cos(a)*q*1.6*Math.cos(ang)-Math.sin(a)*q*.7*Math.sin(ang),cy=y+Math.cos(a)*q*1.6*Math.sin(ang)+Math.sin(a)*q*.7*Math.cos(ang);
  const c=[.11,.09,.035].map(v=>v*(.7+.6*r())),m=5+((r()*4)|0);for(let j=0;j<m;j++){const t=r()*Math.PI*2,L=1.2+r()*2.6,w=.22+r()*.25,u=[Math.cos(t),Math.sin(t)],v=[-u[1],u[0]],z=.07+j*.002;
   K.q([cx+v[0]*w*.3,cy+v[1]*w*.3,z],[cx+u[0]*L+v[0]*w,cy+u[1]*L+v[1]*w,z],[cx+u[0]*L-v[0]*w,cy+u[1]*L-v[1]*w,z],[cx-v[0]*w*.3,cy-v[1]*w*.3,z],c,5,[0,0,1,1],[0,0,1])}
  K.post([cx,cy,.04],[cx,cy,.16],.16,[.14,.12,.05],6,.10,5)}}
 // the concrete headwall of a culvert under the road, its pipe's dark mouth, a fan of rock below
 function culvert(R,s,x){const G=F(R,s,x,x<0?Math.PI/2:-Math.PI/2);K.box(G,-1.2,-.2,-.8,1.2,.2,.55,CONC,5);K.post(G(0,-.22,-.05),G(0,-.24,-.05),.38,[.04,.04,.04],10,.38,5);
  K.post(G(0,-.18,-.05),G(0,-.28,-.05),.46,[.6,.6,.58],10,.40,5)}
 // a gravel turnout beside the road: a strip of gravel from the road's edge out to w metres, s0 to s1, tapered at the ends; z just over the verge
 function turnout(R,s0,s1,x0,w){const e=x0<0?-1:1;for(let s=s0;s<s1;s+=2){const t=Math.min(1,(s-s0)/14,(s1-s)/14),t2=Math.min(1,(s+2-s0)/14,(s1-s-2)/14),a=R.at(s,x0,-.03),b=R.at(s+2,x0,-.03),c=R.at(s+2,x0+e*w*t2,-.03),d=R.at(s,x0+e*w*t,-.03);
  for(const p of [c,d]){const g=R.ground(p[0],p[1])+.03;if(g>p[2])p[2]=g}K.q4(a,b,c,d,[a[0]*.3,a[1]*.3],[b[0]*.3,b[1]*.3],[c[0]*.3,c[1]*.3],[d[0]*.3,d[1]*.3],[.92,.88,.80],21,[0,0,1])}}
 // ----- Hale Farm (w3-coast, for w3-links): where Aquarius (Blackwood Pass, from the south) meets the Regents' bay road (from the east, out of the
 // hairpin at its 2830-2945), the bay road running on north to Ellery Cove. The two pages share one world (aquarius/route.js), so each draws the
 // other road as a stub: its centre line (from route.js, every 5 m: [x, y, z]), a bell-mouth flaring out to meet the page's road, a give-way line
 // and a YIELD sign across the stub's lane coming in, and a white fingerpost in the gore (the same point on both pages)
 const HALE={aq:[[-304.42,1418.6],[-304.42,1423.6],[-304.42,1428.6],[-304.44,1433.6],[-304.47,1438.6],[-304.51,1443.6],[-304.58,1448.6],[-304.66,1453.6],[-304.77,1458.59],[-304.91,1463.59],
   [-305.07,1468.59],[-305.26,1473.59],[-305.47,1478.58],[-305.71,1483.58],[-305.97,1488.57],[-306.26,1493.56],[-306.56,1498.55],[-306.88,1503.54],[-307.21,1508.53],[-307.56,1513.52],[-307.91,1518.51],
   [-308.25,1523.49],[-308.6,1528.48],[-308.95,1533.47]],
  rg:[[-216.16,1592.37],[-218.51,1587.95],[-220.86,1583.54],[-223.21,1579.12],[-225.55,1574.71],[-227.9,1570.29],[-230.25,1565.88],[-232.6,1561.46],[-234.94,1557.05],[-237.29,1552.63],
   [-239.64,1548.22],[-242.01,1543.82],[-244.5,1539.48],[-247.21,1535.28],[-250.24,1531.31],[-253.64,1527.64],[-257.43,1524.39],[-261.61,1521.65],[-266.14,1519.54],[-270.93,1518.14],[-275.89,1517.52],
   [-280.88,1517.73],[-285.77,1518.77],[-290.41,1520.61],[-294.69,1523.19],[-298.5,1526.42],[-301.77,1530.19],[-304.48,1534.39]],
  gore:[-300.9,1514.9],toCove:-.085,toSchool:2.46,toPass:Math.PI};
 // a 5 m centre line to one every 2 m: [x, y, h] with h the compass heading, as GATES.line makes them; kept for near()
 const STUBS=[];
 function line(P){const L=[];let d=0;const seg=[];for(let i=0;i<P.length-1;i++)seg.push(Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]));const tot=seg.reduce((a,b)=>a+b,0);
  for(let t=0;t<=tot;t+=2){let i=0,u=t;while(i<seg.length-1&&u>seg[i]){u-=seg[i];i++}const a=P[i],b=P[i+1],f=Math.min(1,u/seg[i]);L.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,Math.atan2(b[0]-a[0],b[1]-a[1])])}
  STUBS.push(L);return L}
 function near(x,y,rr){for(const L of STUBS){const a=L[0],m=L[L.length-1];if(x<Math.min(a[0],m[0])-rr-9||x>Math.max(a[0],m[0])+rr+9||y<Math.min(a[1],m[1])-rr-9||y>Math.max(a[1],m[1])+rr+9)continue;for(const q of L)if((x-q[0])**2+(y-q[1])**2<rr*rr)return true}return false}
 // the stub's asphalt (k 1, as GATES.pave lays it: under the page's road where they overlap, over its verge and the ground beyond); its half width w opens to
 // w+5 in the last metres before the page's road (the bell-mouth), the edge lines following it out. ground() sets gNear, zNear (the page's road)
 function stub(L,o){const {ground,w=3.6,wm=6.8}=o,Z=(x,y)=>{const g=ground(x,y),d=gNear,zn=zNear;Z.d=d;if(d<wm-.8)return zn-.15;
   const G=Math.max(g,ground(x+3,y),ground(x-3,y),ground(x,y+3),ground(x,y-3));return Math.max(G,zn+(g-zn)*Math.min(1,Math.max(0,(d-wm-1.2)/(11.5-wm-1.2))))+.08};
  const D=L.map(q=>{ground(q[0],q[1]);return gNear}),W=D.map(d=>w+5*Math.max(0,Math.min(1,(16-d)/(16-wm)))**1.6);
  for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1],X=(q,x)=>{const u=q[0]+Math.cos(q[2])*x,v=q[1]-Math.sin(q[2])*x;return [u,v,Z(u,v)]},dd=i*2;
   for(let j=0;j<4;j++){const f=-1+j/2,e=-1+(j+1)/2,P=[X(a,f*W[i])],od=[Z.d];for(const [q,x] of [[a,e*W[i]],[b,e*W[i+1]],[b,f*W[i+1]]]){P.push(X(q,x));od.push(Z.d)}
    if(Math.max(...od)<wm-.8)continue;const ca=[0,0,(W[i]-.32)/4,1],cb=[0,0,(W[i+1]-.32)/4,1];
    K.q4(...P,[f*W[i],dd],[e*W[i],dd],[e*W[i+1],dd+2],[f*W[i+1],dd+2],[ca,ca,cb,cb],1,[0,0,1])}}
  // the give-way line: two rows of short white dashes across the lane coming in (the right half, going toward the page's road), and the YIELD sign
  let g=-1;for(let i=0;i<L.length;i++)if(D[i]<wm+3.2){g=Math.max(0,i-1);break}
  if(g>=0){const q=L[g],c=Math.cos(q[2]),sn=Math.sin(q[2]),P=(x,v)=>{const u=q[0]+c*x+Math.sin(q[2])*v,y=q[1]-sn*x+Math.cos(q[2])*v;return [u,y,Z(u,y)+.025]};
   for(const v of [0,.55])for(let x=.35;x<W[g]-.4;x+=.9)K.q(P(x,v+.3),P(x+.55,v+.3),P(x+.55,v),P(x,v),[1.5,1.5,1.45],5,[0,0,1,1],[0,0,1]);
   const sx=W[g]+1.3,ux=q[0]+c*sx-Math.sin(q[2])*1.5,uy=q[1]-sn*sx-Math.cos(q[2])*1.5,z0=ground(ux,uy),dv=[-Math.sin(q[2]),-Math.cos(q[2])],nv=[Math.cos(q[2]),-Math.sin(q[2])];
   const S=(a2,b2,zz)=>[ux+nv[0]*a2+dv[0]*b2,uy+nv[1]*a2+dv[1]*b2,z0+zz];K.post(S(0,-.06,-.4),S(0,-.06,2.2),.04,[.62,.62,.6],5,.04,16);
   const o0=[0,0];K.tri(S(-.45,0,2.55),S(.45,0,2.55),S(0,0,1.78),o0,o0,o0,RED,5);K.tri(S(-.27,.012,2.47),S(.27,.012,2.47),S(0,.012,1.95),o0,o0,o0,WHITE,5);K.tri(S(.45,-.02,2.55),S(-.45,-.02,2.55),S(0,-.02,1.78),o0,o0,o0,[.6,.6,.58],16)}}
 // a white fingerpost in the gore (GATES.finger's shape, for pages without ../shared/gates): arms from the top down, [compass heading, uv on the signs' k 6]
 function finger(p,arms){const WC=[.92,.90,.84],BC=[.07,.10,.085],F=(u,v,z)=>[p[0]+u,p[1]+v,p[2]+z];
  K.post(F(0,0,-.5),F(0,0,3.05),.075,WC,6,.065,5);K.post(F(0,0,3.05),F(0,0,3.22),.1,WC,6,.02,5);
  arms.forEach(([a,uv],i)=>{const z=2.62-i*.38,h=.3,t=.035,r0=.09,r1=1.55,r2=1.78,d=[Math.sin(a),Math.cos(a)],n=[d[1],-d[0]],P=(rr,s2,zz)=>F(d[0]*rr+n[0]*s2,d[1]*rr+n[1]*s2,zz);
   for(const s2 of [1,-1]){const A=s2>0?r0:r1,B=s2>0?r1:r0;K.q(P(A,s2*t,z+h),P(B,s2*t,z+h),P(B,s2*t,z),P(A,s2*t,z),[1,1,1],6,uv);
    if(s2>0)K.q(P(r1,t,z+h),P(r2,t,z+h/2),P(r2,t,z+h/2),P(r1,t,z),BC,5);else K.q(P(r2,-t,z+h/2),P(r1,-t,z+h),P(r1,-t,z),P(r2,-t,z+h/2),BC,5)}
   K.q(P(r0,-t,z+h),P(r1,-t,z+h),P(r1,t,z+h),P(r0,t,z+h),BC,5);K.q(P(r1,-t,z+h),P(r2,-t,z+h/2),P(r2,t,z+h/2),P(r1,t,z+h),BC,5)})}
 // the arms' words, in the fingerpost style of ../shared/gates.js (GATES.paint): halves of rows y and y+H of a page's sign canvas, in order
 // [ELLERY COVE, (left as it is), REDWOOD ACADEMY, BLACKWOOD PASS]; only those given are painted (null: leave that half alone)
 function paint(g,y,H,which=[1,1,1,1]){const WD=[['ELLERY  COVE','THE  BAY  ROAD'],['NORTH  BAY','SCHOOL  HILL  \u00b7  HIGHWAY  1'],['REDWOOD  ACADEMY','THE  FRONT  GATES'],['BLACKWOOD  PASS','THE  BOATYARDS  \u00b7  HARBOR  GRADE']];
  g.save();g.textAlign='center';g.textBaseline='middle';
  WD.forEach(([a,b],i)=>{if(!which[i])return;const x=(i%2)*512,yy=y+Math.floor(i/2)*H;g.fillStyle='#16201b';g.fillRect(x,yy,512,H);g.strokeStyle='#d9b26a';g.lineWidth=5;g.strokeRect(x+9,yy+9,494,H-18);g.fillStyle='#d9b26a';
   g.font='bold 50px Georgia';g.fillText(a,x+256,yy+52,460);g.font='bold 22px Arial';g.fillText(b,x+256,yy+96,460)});g.restore()}
 const half=(rw,j)=>j?[.504,rw[1],rw[2],rw[3]]:[rw[0],rw[1],.496,rw[3]];
 // the whole junction on a page: other = 'aq' (the Regents and the Rivalry draw Aquarius's road) or 'rg' (Aquarius draws the bay road from the school)
 function hale(other,o){const L=o.L,p=[HALE.gore[0],HALE.gore[1]];p.push(o.ground(p[0],p[1]));stub(L,o);
  finger(p,[[HALE.toCove,half(o.row(16),0)],[HALE.toSchool,half(o.row(17),0)],[HALE.toPass,half(o.row(17),1)]])}
 return {delineator,delineators,postmile,callbox,mailboxes,ranchFence,cow,herd,driftwood,kelp,culvert,turnout,h1,HALE,line,near,stub,finger,paint,hale}
})();
