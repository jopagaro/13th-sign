// ---------- Redwood Academy's Front Gates: one builder for every page that shows them (fix-approaches, 23 Dec 2026) ----------
// The Front Gates stand at the end of the maple avenue, where it meets the bay road (docs/CAMPUS.md, "The two ways out"): the Regents leave by them on Saturday
// morning, Sagittarius comes up to them that evening, the Rivalry finishes inside them on Sunday and Capricorn goes out through them a minute later. Before
// this file each of those pages drew its own pair (three designs, piers 3.3 m apart along the road from one page to the next). Now they all call GATES.front().
// The design is the Regents' (the first the player sees, by day): two dressed-stone piers 2.2 m square and 4.3 m to the cap, an iron lantern on each to 7 m,
// a name board on both faces, a stone wing wall with iron railings curving back from each pier, and the iron leaves standing open, folded back along the avenue.
// Keep Up's lane gates (routes/keep-up/pass.js, its s 392, the other end of the estate) are the same design in that page's own copy.
// Below front(): the fork about 250 m outside (GATES.line, pave, gore, sign) and the words of its fingerpost (GATES.paint).
//
// GATES.front(F, m): F(u, v, z) is the gate's frame: the middle of the gate line at the road's level, u across (+ to the right going out), v along (+ out of the
// grounds, - up the avenue), z up. m: materials in the page's kit, all optional
//   stone: [colour, k, metres per texture tile (0: uv 0..1)]   cap: colour of the caps and copings   iron: [colour, k]   gilt: [colour, k]   glass: [colour, k]
//   sign: [k, uv] the name board's picture (REDWOOD ACADEMY), or none for a plain dark board   light(p, e): a lit page's lamp and glow at lantern p, side e
//   foot: z of the wall and pier footings (default -.8: into the verge)
// It writes through K.q and K.post as they are when it is called, so a page that has taken them over (schoolByDay's campus transform) gets the gates in its frame.
const GATES=(()=>{
 const D={half:8.1,pier:1.1,cap:1.35,h:4.3,wall0:9.2,seg:2.6,segs:9,hinge:6.7,leaf:4.2,lantern:6.95};
 function front(F,m={}){
  const q=(...a)=>K.q(...a),post=(...a)=>K.post(...a);
  const [SC,SK,SU]=m.stone||[[.86,.80,.70],5,0],CAP=m.cap||SC,[IC,IK]=m.iron||[[.11,.115,.12],5],[GC,GK]=m.gilt||[[.78,.60,.30],5],[LC,LK]=m.glass||[[.9,.86,.7],7],foot=m.foot??-.8;
  const uv=(a,b,c,d)=>SU?[a/SU,b/SU,c/SU,d/SU]:[0,0,1,1];
  // a box of stone in the gate's frame: four sides and a lid, uv in metres
  const box=(u0,v0,z0,u1,v1,z1,c)=>{
   q(F(u0,v0,z1),F(u1,v0,z1),F(u1,v0,z0),F(u0,v0,z0),c,SK,uv(u0,z1,u1,z0));q(F(u1,v1,z1),F(u0,v1,z1),F(u0,v1,z0),F(u1,v1,z0),c,SK,uv(u0,z1,u1,z0));
   q(F(u1,v0,z1),F(u1,v1,z1),F(u1,v1,z0),F(u1,v0,z0),c,SK,uv(v0,z1,v1,z0));q(F(u0,v1,z1),F(u0,v0,z1),F(u0,v0,z0),F(u0,v1,z0),c,SK,uv(v0,z1,v1,z0));
   q(F(u0,v1,z1),F(u1,v1,z1),F(u1,v0,z1),F(u0,v0,z1),c,SK,uv(u0,v0,u1,v1))};
  for(const e of [-1,1]){const P=(u,v,z)=>F(e*D.half+u,v,z),r=D.pier,R=D.cap;
   // the pier: shaft, a moulded cap, a plinth for the lantern
   {const bx=(u0,v0,z0,u1,v1,z1,c)=>{const a=e*D.half;box(a+u0,v0,z0,a+u1,v1,z1,c)};bx(-r,-r,foot+.4,r,r,D.h,SC);bx(-R,-R,D.h,R,R,D.h+.32,CAP);bx(-.9,-.9,D.h+.32,.9,.9,D.h+.65,SC)}
   const z=D.h+.65;post(P(0,0,z),P(0,0,z+.47),.5,IC,8,.4,IK);post(P(0,0,z+.47),P(0,0,z+1.4),.34,LC,8,.46,LK);post(P(0,0,z+1.4),P(0,0,D.lantern),.62,IC,8,.03,IK);
   if(m.light)m.light(P(0,0,z+.95),e);
   // the name board on both faces: REDWOOD ACADEMY going in and coming out
   for(const s of [-1,1]){const v=s*(r+.03),a=.98*s,b=-.98*s;
    if(m.sign)q(P(a,v,3.0),P(b,v,3.0),P(b,v,2.55),P(a,v,2.55),[1,1,1],m.sign[0],m.sign[1]);
    else{q(P(a,v,3.0),P(b,v,3.0),P(b,v,2.55),P(a,v,2.55),[.07,.10,.085],SK);q(P(a*.92,v+s*.005,2.97),P(b*.92,v+s*.005,2.97),P(b*.92,v+s*.005,2.93),P(a*.92,v+s*.005,2.93),GC,GK)}}
   // the wing wall: stone, a coping, iron railings with gilt tips, curving back towards the school
   for(let i=0;i<D.segs;i++){const U=j=>e*(D.wall0+j*D.seg),V=j=>-.045*j*j,a=[U(i),V(i)],b=[U(i+1),V(i+1)],zt=.95,L=D.seg*i;
    for(const o of [-.22,.22]){const A=F(a[0],a[1]+o,zt),B=F(b[0],b[1]+o,zt);q(A,B,F(b[0],b[1]+o,foot),F(a[0],a[1]+o,foot),SC,SK,uv(L,zt,L+D.seg,foot))}
    q(F(a[0],a[1]-.3,zt+.1),F(b[0],b[1]-.3,zt+.1),F(b[0],b[1]+.3,zt+.1),F(a[0],a[1]+.3,zt+.1),CAP,SK,uv(L,0,L+D.seg,.6));
    for(const o of [-.3,.3])q(F(a[0],a[1]+o,zt+.1),F(b[0],b[1]+o,zt+.1),F(b[0],b[1]+o,zt-.03),F(a[0],a[1]+o,zt-.03),CAP,SK,uv(L,.13,L+D.seg,0));
    for(let j=0;j<9;j++){const f=j/9,p=[mix(a[0],b[0],f),mix(a[1],b[1],f)];post(F(p[0],p[1],zt+.1),F(p[0],p[1],2.35),.022,IC,4,.022,IK);post(F(p[0],p[1],2.35),F(p[0],p[1],2.6),.05,GC,4,.005,GK)}
    for(const h of [1.2,2.2])post(F(a[0],a[1],h),F(b[0],b[1],h),.025,IC,4,.025,IK)}
   // the iron leaf, open: hinged inside the pier, folded back along the avenue
   const L=j=>F(e*(D.hinge+j*.16),-1.2-j,0),up=(p,h)=>[p[0],p[1],p[2]+h];
   for(let j=0;j<=D.leaf;j+=.3){const h=3.0+.9*sin(j/D.leaf*PI*.5),p=L(j);post(up(p,.15),up(p,h),.025,IC,4,.025,IK);post(up(p,h),up(p,h+.25),.055,GC,4,.005,GK);
    if(j)for(const zz of [.3,1.5,2.7])post(up(L(j-.3),zz),up(p,zz),.028,IC,4,.028,IK)}}}
 // ----- the fork outside the Front Gates: about 250 m out the bay road (down to Ellery Cove) and School Hill (down to the North Bay) part -----
 // Every page that shows the fork draws the road it does not take as a stub, and a fingerpost in the gore (docs/CAMPUS.md, "The two ways out").
 // GATES.line(P, h, turn, len): the stub's centre line from P (a point on the page's road) heading h (compass radians), turning by turn[2] radians between
 // d = turn[0] and turn[1] metres; [[x, y, h], ...] every 2 m. It is kept (GATES.near) so a page's planting can keep trees and rails off it.
 const STUBS=[];
 function line(P,h0,turn,len){const L=[];let p=[P[0],P[1]],h=h0;
  for(let d=0;d<=len;d+=2){L.push([p[0],p[1],h]);const hn=h0+turn[2]*sm(turn[0],turn[1],d+2),hm=(h+hn)/2;p=[p[0]+sin(hm)*2,p[1]+cos(hm)*2];h=hn}
  STUBS.push(L);return L}
 // is (x, y) within r metres of a stub's centre line
 function near(x,y,r){for(const L of STUBS){const a=L[0];if(abs(x-a[0])>r+L.length*2||abs(y-a[1])>r+L.length*2)continue;for(const q of L)if((x-q[0])**2+(y-q[1])**2<r*r)return true}return false}
 // GATES.pave(L, z0, w, ground, wm): two lanes of the page's asphalt (k 1, co.b the marked lanes as the road shader reads them), half width w, along L.
 // On the page's own road (gNear < wm, its paved half width) it is not drawn, or lies 15 cm under that road's surface (zNear); beyond, a little over the page's verge (level
 // with the road to 1.2 m past its edge, then down to the ground by 11.5 m, as the day pages draw it) and the ground. ground() sets gNear and zNear
 function pave(L,z0,w,ground,wm=4){const C=[0,0,(w-.32)/4,1],Z=(x,y)=>{const g=ground(x,y),d=gNear,zn=zNear;Z.d=d;if(d<wm-.8)return zn-.15;   // the terrain's own mesh can bulge over ground() between its vertices: the highest of five
   const G=max(g,ground(x+3,y),ground(x-3,y),ground(x,y+3),ground(x,y-3));return max(G,mix(zn,g,clamp((d-wm-1.2)/(11.5-wm-1.2))))+.08};
  for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1],X=(q,x)=>{const u=q[0]+cos(q[2])*x,v=q[1]-sin(q[2])*x;return [u,v,Z(u,v)]},d=i*2;
   for(let j=0;j<4;j++){const f=-1+j/2,e=-1+(j+1)/2,P=[X(a,f*w)],o=[Z.d];for(const [q,x] of [[a,e*w],[b,e*w],[b,f*w]]){P.push(X(q,x));o.push(Z.d)}
    if(max(...o)<wm-.8)continue;   // wholly on the page's road: not drawn (its paint would show through)
    K.q4(...P,[f*w,d],[e*w,d],[e*w,d+2],[f*w,d+2],C,1,[0,0,1])}}}
 // where to stand the fingerpost: the first point of the stub at least `gap` metres from the page's road (main(i): the page's road at the same distance on)
 function gore(L,main,gap=15){for(let i=4;i<L.length;i++){const m=main(i*2);if(hypot(L[i][0]-m[0],L[i][1]-m[1])>=gap)return [(L[i][0]+m[0])/2,(L[i][1]+m[1])/2,i]}const q=L[L.length-1],m=main(L.length*2-2);return [(q[0]+m[0])/2,(q[1]+m[1])/2,L.length-1]}
 // GATES.finger(p, arms, m): a white fingerpost at p (its foot on the ground), its arms from the top down, each [compass heading it points, uv of its
 // words on the page's sign picture (GATES.paint), or null]. m: wood [c, k], board [c, k] (the dark green of the gate boards), sk: the signs' k (6)
 function finger(p,arms,m={}){const [WC,WK]=m.wood||[[.92,.90,.84],5],[BC,BK]=m.board||[[.07,.10,.085],5],SK=m.sk??6,F=(u,v,z)=>[p[0]+u,p[1]+v,p[2]+z];
  K.post(F(0,0,-.5),F(0,0,3.05),.075,WC,6,.065,WK);K.post(F(0,0,3.05),F(0,0,3.22),.1,WC,6,.02,WK);
  arms.forEach(([a,uv],i)=>{const z=2.62-i*.38,h=.3,t=.035,r0=.09,r1=1.55,r2=1.78,d=[sin(a),cos(a)],n=[d[1],-d[0]],P=(r,s,zz)=>F(d[0]*r+n[0]*s,d[1]*r+n[1]*s,zz);
   for(const s of [1,-1]){const A=s>0?r0:r1,B=s>0?r1:r0;   // each face reads left to right: on the +n face the arm points right, on the other left
    if(uv)K.q(P(A,s*t,z+h),P(B,s*t,z+h),P(B,s*t,z),P(A,s*t,z),[1,1,1],SK,uv);else K.q(P(A,s*t,z+h),P(B,s*t,z+h),P(B,s*t,z),P(A,s*t,z),BC,BK);
    if(s>0)K.q(P(r1,t,z+h),P(r2,t,z+h/2),P(r2,t,z+h/2),P(r1,t,z),BC,BK);else K.q(P(r2,-t,z+h/2),P(r1,-t,z+h),P(r1,-t,z),P(r2,-t,z+h/2),BC,BK)}
   K.q(P(r0,-t,z+h),P(r1,-t,z+h),P(r1,t,z+h),P(r0,t,z+h),BC,BK);K.q(P(r1,-t,z+h),P(r2,-t,z+h/2),P(r2,t,z+h/2),P(r1,t,z+h),BC,BK)})}
 // GATES.paint(g, y, H): the arms' words on a page's sign canvas (2d context g), two rows of H from y, each row two halves:
 // [0] ELLERY COVE / the bay road, [1] NORTH BAY / School Hill, [2] REDWOOD ACADEMY / the Front Gates, [3] plain. GATES.half(rowUV(i), j): the half j of a row
 const WORDS=[['ELLERY  COVE','THE  BAY  ROAD'],['NORTH  BAY','SCHOOL  HILL  \u00b7  HIGHWAY  1'],['REDWOOD  ACADEMY','THE  FRONT  GATES'],['','']];
 function paint(g,y,H){g.save();g.textAlign='center';g.textBaseline='middle';
  WORDS.forEach(([a,b],i)=>{const x=(i%2)*512,yy=y+floor(i/2)*H;g.fillStyle='#16201b';g.fillRect(x,yy,512,H);g.strokeStyle='#d9b26a';g.lineWidth=5;g.strokeRect(x+9,yy+9,494,H-18);g.fillStyle='#d9b26a';
   if(a){g.font='bold 50px Georgia';g.fillText(a,x+256,yy+52,460);g.font='bold 22px Arial';g.fillText(b,x+256,yy+96,460)}});g.restore()}
 const half=(r,j)=>j?[.504,r[1],r[2],r[3]]:[r[0],r[1],.496,r[3]];
 // the fingerpost at a fork: arms to the gates, the bay road and School Hill (uvs: rowUV of GATES.paint's first row and the next)
 function sign(p,hGates,hBay,hHill,r0,r1,m){finger(p,[[hGates,half(r1,0)],[hBay,half(r0,0)],[hHill,half(r0,1)]],m)}
 return {D,front,line,near,pave,gore,finger,paint,half,sign}})();
