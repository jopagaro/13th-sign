// ---------- CAPRICORN: Conrad's gatehouse, dressed (visual-sat-sun, 24 Dec 2026) ----------
// The lodge (places.js) was a stone box with a dark square for a window and nothing round it. Now, nothing moved:
//   - the window to the barrier is a painted sash in a stone surround, lit from inside as the evening comes (material 32), a window box of red
//     geraniums under it
//   - the door between two clipped bays in lead planters; a slatted teak bench on the road wall; a bed of lavender along its foot
//   - a call post with a brass grille and buttons before the barrier, where a driver's window stops
const VSSG={pots:[[-30.45,4.15],[-27.55,4.15]],bench:[-34.4,4.25],call:[-17.6,3.55],box:[]};
function vssCap(){
 if(typeof location==='object'&&/novss/.test(location.hash))return;   // #novss: the page as it was, for before-and-now pictures

 const {q,post,box,group}=K,L=LODGE,[s0,s1]=L.s,[x0,x1]=L.x,TR=[1.0,.97,.90],STN=[.86,.80,.70],LEAD=[.36,.38,.40],BAY=[.22,.34,.18];
 group({far:420},()=>{
  // the north window: x0+.9 .. x0+2.5, z 1.0 .. 2.2 in the wall at s1 (facing +s)
  {const W=(x,z,d=0)=>P(s1+d,x,z),a=x0+.9,b=x0+2.5;
   q(W(b,2.17,.025),W(a,2.17,.025),W(a,1.03,.025),W(b,1.03,.025),[1.3,1.0,.6,1],32,[0,0,0,0]);q(W(a,2.17,.025),W(b,2.17,.025),W(b,1.03,.025),W(a,1.03,.025),[1.3,1.0,.6,1],32,[0,0,0,0]);
   const bar=(xa,xb,za,zb)=>{q(W(xb,zb,.06),W(xa,zb,.06),W(xa,za,.06),W(xb,za,.06),TR,5);q(W(xa,zb,.06),W(xb,zb,.06),W(xb,za,.06),W(xa,za,.06),TR,5);q(W(xa,zb,.03),W(xb,zb,.03),W(xb,zb,.06),W(xa,zb,.06),TR,5);q(W(xa,za,.06),W(xb,za,.06),W(xb,za,.03),W(xa,za,.03),TR,5)};
   bar(a-.08,b+.08,2.2,2.3);bar(a-.08,b+.08,.92,1.02);bar(a-.08,a+.02,1.0,2.2);bar(b-.02,b+.08,1.0,2.2);bar(a-.02+(b-a)/2-.03,a+(b-a)/2+.03,1.0,2.2);bar(a,b,1.58,1.64);
   // stone surround: a sill and a lintel standing proud
   const SB=(xa,xb,za,zb,d)=>{q(W(xb,zb,d),W(xa,zb,d),W(xa,za,d),W(xb,za,d),STN,8);q(W(xa,zb,0),W(xb,zb,0),W(xb,zb,d),W(xa,zb,d),STN,8);q(W(xb,za,0),W(xa,za,0),W(xa,za,d),W(xb,za,d),STN,8);
    for(const x of [xa,xb])q(W(x,zb,0),W(x,zb,d),W(x,za,d),W(x,za,0),STN,8)};
   SB(a-.25,b+.25,.78,.92,.14);SB(a-.2,b+.2,2.3,2.5,.1);
   // the window box: timber, soil, geraniums
   const bx=(xa,xb,za,zb,d0,d1,c,k)=>{q(W(xb,zb,d1),W(xa,zb,d1),W(xa,za,d1),W(xb,za,d1),c,k);q(W(xa,zb,d0),W(xb,zb,d0),W(xb,zb,d1),W(xa,zb,d1),c,k);for(const x of [xa,xb])q(W(x,zb,d0),W(x,zb,d1),W(x,za,d1),W(x,za,d0),c,k)};
   bx(a-.05,b+.05,.55,.78,.14,.42,[.30,.36,.30],11);
   for(let i=0;i<16;i++){const x=a+.05+(b-a-.1)*(i+.5)/16,d=.2+.15*hsh(i,7),o=W(x,.8+.1*hsh(i,3),d);post(add(o,[0,0,-.08]),o,.06,[.22,.38,.16],5,.03,4);if(i%2)post(o,add(o,[0,0,.08]),.075,[1.25,.18,.14],6,.05,5)}}
  // the planters at the door: lead boxes, a clipped bay ball on a stem
  for(const [s,x] of VSSG.pots){const F=G(s,x);box(F,-.28,-.28,0,.28,.28,.55,LEAD,16);box(F,-.31,-.31,.55,.31,.31,.6,mul(LEAD,1.1),16);post(F(0,0,.6),F(0,0,1.25),.03,[.36,.28,.2],5,.025,3);
   for(const [z0,z1,r0,r1] of [[1.12,1.3,.08,.27],[1.3,1.52,.27,.28],[1.52,1.72,.28,.05]])post(F(0,0,z0),F(0,0,z1),r0,BAY,10,r1,5);for(let i=0;i<10;i++){const a=i*2.4,z=1.25+.4*hsh(i,s),o=F(cos(a)*.24,sin(a)*.24,z);post(o,add(o,[cos(a)*.06,sin(a)*.06,.04]),.07,mul(BAY,.85+.3*hsh(i,2)),5,.02,5)}VSSG.box.push([s,x,.32,.32])}
  // the bench on the road wall
  {const [s,x]=VSSG.bench,F=G(s,x,0,PI/2),TK=[.66,.52,.38];for(const u of [-.75,.75])for(const v of [-.18,.18])post(F(u,v,0),F(u,v,.44),.025,TK,4,.025,11);
   for(let i=0;i<4;i++)box(F,-.85,-.2+i*.1,.44,.85,-.13+i*.1,.47,TK,11,.6);for(let i=0;i<3;i++)box(F,-.85,.2,.55+i*.12,.85,.23,.63+i*.12,TK,11,.6);VSSG.box.push([s,x,.9,.3])}
  // lavender along the road wall, either side of the door
  for(const [a,b] of [[s0+.5,-35.4],[-33.2,L.door-1.1],[L.door+1.1,s1-.6]])for(let s=a;s<b;s+=.42){const o=P(s,x0-.32,0);post(o,add(o,[0,0,.28]),.2,[.52,.58,.50],6,.12,4);if(hsh(s,3)<.6)for(let k=0;k<3;k++){const p=add(o,[(hsh(s,k)-.5)*.25,(hsh(k,s)-.5)*.25,.3+.08*hsh(s+k,1)]);post(p,add(p,[0,0,.1]),.02,[.62,.48,.85],4,.01,5)}}
  // the call post before the barrier: a steel post, a brushed box, a brass grille and three buttons, a hood over it
  {const [s,x]=VSSG.call,F=G(s,x,0,-PI/2),SS=[.70,.72,.74];post(F(0,0,0),F(0,0,1.05),.05,[.28,.29,.30],8,.05,16);box(F,-.14,-.08,1.0,.14,.08,1.42,SS,16);box(F,-.16,-.12,1.42,.16,.1,1.46,[.25,.26,.27],16);
   for(let i=0;i<5;i++)box(F,-.07,-.085,1.28+i*.022,.07,-.08,1.29+i*.022,[1.05,.80,.36],16);for(let i=0;i<3;i++)post(F(-.06+i*.06,-.08,1.12),F(-.06+i*.06,-.095,1.12),.014,[1.05,.80,.36],6,.014,16);
   VSSG.box.push([s,x,.15,.15])}
 })}
