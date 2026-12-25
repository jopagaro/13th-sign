// ---------- the clock room (fix-school-2, 23 Dec 2026) ----------
// The clock stage of the tower (../../docs/CAMPUS.md, "The clock tower"): brick, 6.3 m square outside (x 20.4..26.7, y -3.15..3.15, as the quad sees it), z 13.0 to 18.3, a dial
// on every side, 3.9 m across, centre z 15.7. Inside: x 20.85..26.25, y -2.7..2.7, a boarded floor at z 13.3 laid on the stair hall's ceiling (12.9), a boarded ceiling at 17.95.
// The way up: from the third-floor landing (z 8.1) a narrow iron gate in the corner by the great window, and behind it an iron spiral stair with oak treads (centre
// SPX, SPY, one turn, 22 risers, steep) that comes up through the floor in the room's north-west corner. Its gate is a leaf (CKGATE; wing.js exports it as CK,
// wing/director.js hangs and swings it). In the room: the backs of the four dials in milky glass, lit by the day outside (the numerals and the hands show through, at the
// story's time: ckH), their iron frames and motion works; the clock on its oak stand in the middle, its going and striking trains, the seconds pendulum beating in a slot in
// the floor (it and the escape wheel move: CKPEND, CKESC); the leading-off rods overhead to the four dials; the weights on their chains, dropping into boarded trunks; the
// ladder to the shut hatch of the lantern; dust, pigeons and their feathers, names cut in the limewash; the winder's chair, his lantern, an old trunk. The segment of the
// west dial with VII on it stands open on its stay: through it the quad, North Hall and the redwoods (ckOut, below, drawn by light.glsl.js).
// Its light is measured on its own grid (clock-bake.mjs, light-clock.bin), stacked by parts.py in space the chapel's layers leave free.
const CKX0=20.85,CKX1=26.25,CKY=2.7,CKZ=13.3,CKZC=17.95,CKC=23.55,CKDZ=15.7,CKDR=1.95,CKWT=.4,
 SPX=21.9,SPY=2.05,SPR=1.0,SPN=22,SPA=PI/4,SPT=2*PI/22,SPH=(13.3-Z3)/22,CKH0=PI/4+2*PI/22,CKH1=PI/4+PI,
 CKGH=[SPX+1.03*cos(75*PI/180),SPY+1.03*sin(75*PI/180)],CKGL=[SPX+1.03*cos(22*PI/180),SPY+1.03*sin(22*PI/180)],CKGN=48.5*PI/180,
 CKPX=22.98,CKPZ=14.22,CKEZ=14.98,
 CKA={maker:[940,812,230,44],gate:[940,858,230,30],names:[1016,1988,332,58]};
// round the stair: the angle of a point (0..2PI), how far round the stair it is from its foot (it climbs clockwise), the tread under it, and the hole it comes up through
const ckAng=(dx,dy)=>{const a=atan2(dy,dx);return a<0?a+2*PI:a},ckSw=f=>((SPA-f)%(2*PI)+2*PI)%(2*PI),
 ckTreadZ=sw=>{const k=floor(sw/SPT);return k>=SPN-1?CKZ:Z3+(k+1)*SPH},ckInHole=f=>f>CKH0&&f<CKH1,ckRho=f=>sin(f)>1e-6?min(SPR,(CKY-SPY)/sin(f)):SPR;
const ckTri=(a,b,c,m,u=0)=>{const n=norm(cross(sub(b,a),sub(c,a)));for(const p of [a,b,c])G.push(p[0],p[1],p[2],n[0],n[1],n[2],u,0,m)};
const ckP=(r,a,z)=>[SPX+r*cos(a),SPY+r*sin(a),z];

// ---------- the floor of the room and the ceiling of the stair hall under it, round the hole ----------
// a level surface over the box x0..x1, y0..y1 (the stair's centre inside it), less the hole: facing up (a floor) or down (a ceiling)
function ckFan(x0,y0,x1,y1,z,m,up){const A=[];for(let i=0;i<96;i++)A.push(i/96*2*PI);for(const [x,y] of [[x0,y0],[x1,y0],[x1,y1],[x0,y1]])A.push(ckAng(x-SPX,y-SPY));A.push(CKH0,CKH1);A.sort((a,b)=>a-b);
 const Q=a=>{const c=cos(a),s=sin(a);let t=1e9;if(c>1e-9)t=min(t,(x1-SPX)/c);if(c<-1e-9)t=min(t,(x0-SPX)/c);if(s>1e-9)t=min(t,(y1-SPY)/s);if(s<-1e-9)t=min(t,(y0-SPY)/s);return t},
  T3=(a,b,c)=>up?ckTri(a,b,c,m):ckTri(a,c,b,m);
 for(let i=0;i<A.length;i++){const a=A[i],b=i+1<A.length?A[i+1]:A[0]+2*PI;if(b-a<1e-6)continue;const qa=Q(a),qb=Q(b),hole=ckInHole(((a+b)/2)%(2*PI));
  if(!hole){T3(ckP(0,0,z),ckP(qa,a,z),ckP(qb,b,z));continue}
  const ra=min(ckRho(a%(2*PI)),qa),rb=min(ckRho(b%(2*PI)),qb);if(ra>qa-1e-4&&rb>qb-1e-4)continue;T3(ckP(ra,a,z),ckP(qa,a,z),ckP(qb,b,z));T3(ckP(ra,a,z),ckP(qb,b,z),ckP(rb,b,z))}}
// the stair hall's ceiling (plan.js leaves it to this file): plaster, with the hole
down(ZT,22.9,-TY,TX1,TY,7);down(ZT,TX0,-TY,22.9,1.05,7);ckFan(TX0,1.05,22.9,TY,ZT,7,false);
// the room's floor: worn boards, with the hole and the slot the pendulum swings in
{const S0=22.75,S1=23.21,SY=.13,F=(x0,y0,x1,y1)=>pz(CKZ,x0,y0,x1,y1,72);
 F(S1,-CKY,CKX1,CKY);F(22.9,-CKY,S1,-SY);F(22.9,SY,S1,CKY);F(CKX0,-CKY,S0,1.05);F(S0,-CKY,22.9,-SY);F(S0,SY,22.9,1.05);ckFan(CKX0,1.05,22.9,CKY,CKZ,72,true);
 // the pendulum's pit under the slot
 box(S0,-SY,12.95,S1,SY,12.96,72);px(S0,1,-SY,SY,12.95,CKZ,72);px(S1,-1,-SY,SY,12.95,CKZ,72);py(-SY,1,S0,S1,12.95,CKZ,72);py(SY,-1,S0,S1,12.95,CKZ,72);
 // the hole's edges: oak nosing where the stair arrives, the boards' ends elsewhere
 const E=(p,q,m)=>quad([p[0],p[1],12.9],[q[0],q[1],12.9],[q[0],q[1],CKZ],[p[0],p[1],CKZ],m);
 E(ckP(.07,CKH0,0),ckP(ckRho(CKH0),CKH0,0),13);E(ckP(SPR,CKH1,0),ckP(.07,CKH1,0),72);
 const fe=PI-Math.asin((CKY-SPY)/SPR);for(let i=0;i<10;i++){const a=mix(CKH1,fe,i/10),b=mix(CKH1,fe,(i+1)/10);E(ckP(SPR,b,0),ckP(SPR,a,0),72)}}

// ---------- the spiral stair: 21 oak treads on iron brackets round an iron newel, a rail on iron balusters; the 22nd step is the room's floor ----------
// a piece between two arcs round the newel (a tread); near the top its outer edge is kept out of the north wall
function ckSector(r0,r1,a0,a1,z0,z1,m,n=3,clip=false){const P=(r,a,z)=>{let rr=r;if(clip&&sin(a)>0)rr=min(rr,(CKY-.02-SPY)/sin(a));return ckP(rr,a,z)};
 for(let i=0;i<n;i++){const a=mix(a0,a1,i/n),b=mix(a0,a1,(i+1)/n);
  quad(P(r0,a,z1),P(r1,a,z1),P(r1,b,z1),P(r0,b,z1),m);quad(P(r0,b,z0),P(r1,b,z0),P(r1,a,z0),P(r0,a,z0),m);quad(P(r1,a,z0),P(r1,b,z0),P(r1,b,z1),P(r1,a,z1),m)}
 quad(P(r0,a0,z0),P(r1,a0,z0),P(r1,a0,z1),P(r0,a0,z1),m);quad(P(r1,a1,z0),P(r0,a1,z0),P(r0,a1,z1),P(r1,a1,z1),m)}
{const tops=[];
 for(let k=0;k<SPN-1;k++){const a1=SPA-k*SPT,a0=a1-SPT-.012,z=Z3+(k+1)*SPH,am=a1-SPT/2,clip=z>12.5;
  ckSector(.07,.97,a0,a1,z-.05,z,13,3,clip);ckSector(.07,.95,a0,a1,z-.075,z-.05,29,2,clip);               // the tread and the iron plate it is bolted to
  rod(ckP(.06,am,z-.075),ckP(.82,am,z-.08),.016,29,null,4);rod(ckP(.06,am,z-.32),ckP(.5,am,z-.08),.011,29,null,4);
  lathe(SPX,SPY,[[z-.09,.0],[z-.09,.075],[z-.02,.075],[z-.02,.0]],29,null,10);
  const y=SPY+.93*sin(am);if(y<CKY-.06){const b=ckP(.93,am,z);rod(b,[b[0],b[1],z+.92],.011,29,null,4);if(k%2===0)lathe(b[0],b[1],[[z+.38,.011],[z+.43,.024],[z+.48,.011]],29,null,6);tops.push([b[0],b[1],z+.92])}}
 for(let i=0;i+1<tops.length;i++)rod(tops[i],tops[i+1],.026,13,null,6);
 {const t=tops[tops.length-1];rod(t,[t[0]-.06,t[1]+.25,t[2]+.03],.026,13,null,6)}
 // the newel, from the landing up through the floor, a brass ball on it
 rod([SPX,SPY,Z3],[SPX,SPY,CKZ+1.0],.055,29,null,10);lathe(SPX,SPY,[[Z3,.0],[Z3,.13],[Z3+.06,.11],[Z3+.1,.06]],29,null,12);ball([SPX,SPY,CKZ+1.08],.075,5)}
// the balustrade round the hole in the room, along its south-west edge and its arc
{const pts=[];for(let r=.14;r<.99;r+=.12)pts.push(ckP(r,CKH1,CKZ));const fe=PI-Math.asin((CKY-.08-SPY)/.98);for(let i=1;i<=9;i++)pts.push(ckP(.98,mix(CKH1,fe,i/9),CKZ));
 for(const p of pts)rod(p,[p[0],p[1],CKZ+.92],.011,29,null,4);for(let i=0;i+1<pts.length;i++){const a=pts[i],b=pts[i+1];rod([a[0],a[1],CKZ+.92],[b[0],b[1],CKZ+.92],.026,13,null,6);rod([a[0],a[1],CKZ+.1],[b[0],b[1],CKZ+.1],.012,29,null,4)}}
// its gate on the landing: two iron posts, and the narrow leaf between them (cut out: CKGATE), a plate on it
for(const [x,y] of [CKGH,CKGL]){box(x-.03,y-.03,Z3,x+.03,y+.03,Z3+1.24,29);ball([x,y,Z3+1.29],.045,5)}
const CKGATE=[];{const keep=G.length,[hx,hy]=CKGH,L0=hypot(CKGL[0]-hx,CKGL[1]-hy),L=L0-.05,ux=(CKGL[0]-hx)/L0,uy=(CKGL[1]-hy)/L0,P=(u,z)=>[hx+ux*u,hy+uy*u,z],bar=(u0,z0,u1,z1,r=.011)=>rod(P(u0,z0),P(u1,z1),r,29,null,4);
 bar(.04,Z3+.08,.04,Z3+1.12,.017);bar(L,Z3+.08,L,Z3+1.12,.017);for(const z of [.1,.6,1.1])bar(.04,Z3+z,L,Z3+z,.014);
 for(let i=1;i<7;i++){const u=.04+(L-.04)*i/7;bar(u,Z3+.1,u,Z3+1.1);rod(P(u,Z3+1.1),P(u,Z3+1.2),.02,29,null,4,.002)}
 // the plate, on the landing's side: CLOCK ROOM, KEEP OUT
 const n=[cos(CKGN),sin(CKGN)],rt=[-n[1],n[0]],c=P(L/2,Z3+.8),o=.022,w=.2,h=.026,Q=(s,t)=>[c[0]+n[0]*o+rt[0]*s,c[1]+n[1]*o+rt[1]*s,c[2]+t];
 quad(Q(-w,-h),Q(w,-h),Q(w,h),Q(-w,h),8,T(CKA.gate));
 CKGATE.push(...G.splice(keep))}

// ---------- the walls: limewash on brick, a round opening for each dial ----------
// the inner face of one wall, less its dial's opening (u along the wall, c the dial's centre on it)
function ckWall(ax,pos,c,u0,u1,z0,z1,m){const P=(u,z)=>ax==='x'?[pos,u,z]:[u,pos,z],A=[];for(let i=0;i<48;i++)A.push(i/48*2*PI);for(const [u,z] of [[u0,z0],[u1,z0],[u1,z1],[u0,z1]])A.push((atan2(u-c,z-CKDZ)+2*PI)%(2*PI));A.sort((a,b)=>a-b);
 const Q=a=>{const s=sin(a),k=cos(a);let t=1e9;if(s>1e-9)t=min(t,(u1-c)/s);if(s<-1e-9)t=min(t,(u0-c)/s);if(k>1e-9)t=min(t,(z1-CKDZ)/k);if(k<-1e-9)t=min(t,(z0-CKDZ)/k);return t},pt=(r,a)=>P(c+r*sin(a),CKDZ+r*cos(a));
 for(let i=0;i<A.length;i++){const a=A[i],b=i+1<A.length?A[i+1]:A[0]+2*PI;if(b-a<1e-6)continue;quad(pt(CKDR,a),pt(Q(a),a),pt(Q(b),b),pt(CKDR,b),m)}}
ckWall('x',CKX0,0,-CKY,CKY,12.9,CKZC,70);ckWall('x',CKX1,0,-CKY,CKY,CKZ,CKZC,70);ckWall('y',CKY,CKC,CKX0,CKX1,12.9,CKZC,70);ckWall('y',-CKY,CKC,CKX0,CKX1,CKZ,CKZC,70);
// a timber plate along the top of each wall, the ceiling's boards, two beams, the lantern's hatch (shut), the ladder up to it
{for(const [x0,y0,x1,y1] of [[CKX0,-CKY,CKX1,-CKY+.16],[CKX0,CKY-.16,CKX1,CKY],[CKX0,-CKY,CKX0+.16,CKY],[CKX1-.16,-CKY,CKX1,CKY]])box(x0,y0,CKZC-.22,x1,y1,CKZC,13);
 const HX0=25.5,HX1=26.12,HY0=.9,HY1=1.55,D=(x0,y0,x1,y1)=>down(CKZC,x0,y0,x1,y1,72);D(CKX0,-CKY,HX0,CKY);D(HX0,-CKY,CKX1,HY0);D(HX0,HY1,CKX1,CKY);D(HX1,HY0,CKX1,HY1);
 down(CKZC+.06,HX0,HY0,HX1,HY1,72);for(const [x0,y0,x1,y1] of [[HX0-.06,HY0-.06,HX1+.06,HY0],[HX0-.06,HY1,HX1+.06,HY1+.06],[HX0-.06,HY0,HX0,HY1],[HX1,HY0,HX1+.06,HY1]])box(x0,y0,CKZC-.1,x1,y1,CKZC+.06,13);
 for(const y of [HY0+.12,HY1-.12])box(HX0+.02,y-.025,CKZC+.045,HX1-.08,y+.025,CKZC+.06,29);ball([HX1-.14,(HY0+HY1)/2,CKZC+.02],.03,29);
 for(const x of [22.3,24.85])box(x-.12,-CKY,CKZC-.3,x+.12,CKY,CKZC,13);
 for(const y of [HY0+.04,HY1-.04])rod([25.12,y,CKZ],[25.78,y,CKZC-.02],.028,13,null,6);for(let z=CKZ+.3;z<CKZC-.1;z+=.3){const t=(z-CKZ)/(CKZC-.02-CKZ),x=mix(25.12,25.78,t);rod([x,HY0+.04,z],[x,HY1-.04,z],.017,13,null,5)}}

// ---------- the dials from behind: a reveal of dressed stone, milky glass (k 71, painted outside: the shader draws the numerals and the hands through it), an iron frame,
// the motion works and the arbor through the centre. On the west one the segment with VII stands open on its stay (k 37 behind it: the quad) ----------
const CKFACE=[{C:[CKX0,0],N:[1,0],U:[0,-1],open:1},{C:[CKX1,0],N:[-1,0],U:[0,1]},{C:[CKC,CKY],N:[0,-1],U:[-1,0]},{C:[CKC,-CKY],N:[0,1],U:[1,0]}];
const CKOPEN=[195*PI/180,225*PI/180,1.25,1.93];
for(const F of CKFACE){const pt=(a,r,d)=>[F.C[0]-F.N[0]*d+F.U[0]*r*sin(a),F.C[1]-F.N[1]*d+F.U[1]*r*sin(a),CKDZ+r*cos(a)],n=48,[o0,o1,or0,or1]=CKOPEN;
 for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI,op=F.open&&a>=o0-1e-6&&b<=o1+1e-6;
  quad(pt(a,CKDR,0),pt(b,CKDR,0),pt(b,CKDR,CKWT),pt(a,CKDR,CKWT),57);
  ckTri(pt(0,0,CKWT),pt(a,op?or0:CKDR,CKWT),pt(b,op?or0:CKDR,CKWT),71);
  if(op){quad(pt(a,or1,CKWT),pt(a,CKDR,CKWT),pt(b,CKDR,CKWT),pt(b,or1,CKWT),71);quad(pt(a,or0-.03,CKWT+.12),pt(a,or1+.03,CKWT+.12),pt(b,or1+.03,CKWT+.12),pt(b,or0-.03,CKWT+.12),37);
   for(const r of [or0,or1])quad(pt(a,r,CKWT),pt(b,r,CKWT),pt(b,r,CKWT+.12),pt(a,r,CKWT+.12),73)}}
 if(F.open)for(const a of [o0,o1])quad(pt(a,or0,CKWT),pt(a,or1,CKWT),pt(a,or1,CKWT+.12),pt(a,or0,CKWT+.12),73);
 // the iron frame on the inside of the glass: three rings, twelve bars between the numerals
 const d=CKWT-.025;for(const r of [.5,1.25,1.93])for(let i=0;i<36;i++)rod(pt(i/36*2*PI,r,d),pt((i+1)/36*2*PI,r,d),r>1.9?.022:.015,29,null,4);
 for(let h=0;h<12;h++){const a=(15+30*h)*PI/180;rod(pt(a,.5,d),pt(a,1.93,d),.015,29,null,4)}
 // the motion works on a bar across the opening, and the arbor out through the glass to the hands
 const c=pt(0,0,.22);rod(pt(PI/2,1.96,.2),pt(-PI/2,1.96,.2),.025,29,null,4);box(c[0]-.13,c[1]-.13,CKDZ-.13,c[0]+.13,c[1]+.13,CKDZ+.13,73);rod(pt(0,0,.34),pt(0,0,CKWT+.03),.028,5,null,8);
 for(const s of [-1,1])rod(pt(PI/2,s*.09,.08),pt(PI/2,s*.09,.095),.07,5,null,12)}
// the open segment, swung in about its upper edge and laid back on its stay
{const F=CKFACE[0],[o0,o1,r0,r1]=CKOPEN,gx=F.C[0]-CKWT,pt=(a,r)=>[gx,F.U[1]*r*sin(a),CKDZ+r*cos(a)],ax0=pt(o1,r0),u=norm(sub(pt(o1,r1),ax0));
 const R=(p,th)=>{const v=sub(p,ax0),c=cos(th),s=sin(th),d=dot(u,v),x=cross(u,v);return [ax0[0]+v[0]*c+x[0]*s+u[0]*d*(1-c),ax0[1]+v[1]*c+x[1]*s+u[1]*d*(1-c),ax0[2]+v[2]*c+x[2]*s+u[2]*d*(1-c)]};
 const th=R(pt((o0+o1)/2,(r0+r1)/2),1.2)[0]>gx?2.5:-2.5,keep=G.length;          // swung right back against the glass beside it, out of the way of the view
 for(let i=0;i<6;i++){const a=mix(o0,o1,i/6),b=mix(o0,o1,(i+1)/6);quad(pt(a,r0),pt(a,r1),pt(b,r1),pt(b,r0),71,[-1,0,-1,0])}
 for(let i=0;i<6;i++){const a=mix(o0,o1,i/6),b=mix(o0,o1,(i+1)/6);for(const r of [r0,r1])rod(pt(a,r),pt(b,r),.016,29,null,4)}for(const a of [o0,o1])rod(pt(a,r0),pt(a,r1),.016,29,null,4);
 const S=G.splice(keep);for(let i=0;i<S.length;i+=9){const p=R([S[i],S[i+1],S[i+2]],th),q=R([S[i]+S[i+3],S[i+1]+S[i+4],S[i+2]+S[i+5]],th);S[i]=p[0];S[i+1]=p[1];S[i+2]=p[2];S[i+3]=q[0]-p[0];S[i+4]=q[1]-p[1];S[i+5]=q[2]-p[2]}
 for(const v of S)G.push(v);
 const m=pt((o0+o1)/2,r1);rod([m[0]+.01,m[1],m[2]],R(m,th),.009,29,null,4)}

// ---------- the leading-off work: a box of bevel gears over the clock, four rods to the four dials, a rod down to the clock ----------
{box(CKC-.15,-.15,CKDZ-.15,CKC+.15,.15,CKDZ+.15,73);for(const s of [-.1,.1])rod([CKC+s,0,CKDZ+.15],[CKC+s,0,CKZC-.3],.018,29,null,4);
 rod([CKC,0,15.12],[CKC,0,CKDZ-.15],.026,29,null,6);ball([CKC,0,15.4],.04,5);
 for(const F of CKFACE){const e=[F.C[0]-F.N[0]*.09,F.C[1]-F.N[1]*.09,CKDZ],s=[CKC-F.N[0]*.15,-F.N[1]*.15,CKDZ];rod(s,e,.026,29,null,6);
  ball([mix(s[0],e[0],.5),mix(s[1],e[1],.5),CKDZ],.038,5);rod([CKC-F.N[0]*.15,-F.N[1]*.15,CKDZ],[CKC-F.N[0]*.17,-F.N[1]*.17,CKDZ],.08,5,null,12)}}

// ---------- the clock: an oak stand, a cast-iron bed painted green, the going train and the striking train in brass, the barrels, the fly, the hammer's wire up to the bell ----------
// a wheel standing on an arbor along y: a toothed rim, spokes, a hub
function ckWheel(x,y,z,R,n,t,m=5,spokes=5,saw=0){const ri=spokes?R*.8:0,td=min(.014,R*.1),N=n*4,P=(r,a,yy)=>[x+r*cos(a),yy,z+r*sin(a)],y0=y-t/2,y1=y+t/2,rr=i=>{const s=i%4;return saw?(s===1?R+td:s===2?R+td*.25:R):(s===1||s===2?R+td:R)};
 for(let i=0;i<N;i++){const a=i/N*2*PI,b=(i+1)/N*2*PI,ra=rr(i),rb=rr(i+1);quad(P(ri,a,y1),P(ra,a,y1),P(rb,b,y1),P(ri,b,y1),m);quad(P(ri,b,y0),P(rb,b,y0),P(ra,a,y0),P(ri,a,y0),m);quad(P(ra,a,y0),P(rb,b,y0),P(rb,b,y1),P(ra,a,y1),m)}
 for(let s=0;s<spokes;s++){const a=s/spokes*2*PI+.3;rod(P(R*.12,a,y),P(ri+.004,a,y),R*.05,m,null,4)}rod([x,y0-.012,z],[x,y1+.012,z],R*.14+.01,m,null,8)}
{// the stand
 for(const x of [22.82,24.28])for(const y of [-.36,.36])box(x-.05,y-.05,CKZ,x+.05,y+.05,CKPZ+.06,13);
 for(const y of [-.36,.36]){box(22.77,y-.04,13.42,24.33,y+.04,13.52,13);box(22.72,y-.06,CKPZ-.04,24.38,y+.06,CKPZ+.06,13)}for(const x of [22.82,24.28])box(x-.04,-.36,13.42,x+.04,.36,13.52,13);
 box(24.33,-.42,CKPZ-.04,24.38,.42,CKPZ+.06,13);
 // the bed and its uprights
 for(const y of [-.24,.24])box(22.74,y-.04,CKPZ+.06,24.36,y+.04,CKPZ+.17,73);for(const x of [22.8,23.55,24.3])box(x-.04,-.24,CKPZ+.06,x+.04,.24,CKPZ+.14,73);
 const W=[[23.78,14.72,.26,40,-.08],[23.36,14.74,.17,32,-.08],[23.17,14.98,.1,24,-.08],[23.98,14.76,.3,44,.1],[24.24,14.9,.12,24,.1]];
 for(const [x,z,R,n,y] of W){ckWheel(x,y,z,R,n,.016);rod([x,-.27,z],[x,.27,z],.012,29,null,6);for(const s of [-.24,.24])box(x-.03,s-.02,CKPZ+.17,x+.03,s+.02,z+.05,73);rod([x,y+.03,z],[x,y+.07,z],.032,29,null,8)}
 for(const s of [-.24,.24])box(CKPX-.03,s-.02,CKPZ+.17,CKPX+.03,s+.02,CKEZ+.06,73);rod([CKPX,-.27,CKEZ],[CKPX,.27,CKEZ],.011,29,null,6);
 // the anchor over the escape wheel, its arbor; the barrels with their winding squares
 rod([CKPX,-.27,CKEZ+.17],[CKPX,.27,CKEZ+.17],.01,29,null,6);rod([CKPX-.13,-.08,CKEZ+.06],[CKPX,-.08,CKEZ+.17],.012,29,null,4);rod([CKPX,-.08,CKEZ+.17],[CKPX+.13,-.08,CKEZ+.06],.012,29,null,4);
 rod([23.78,-.22,14.72],[23.78,-.12,14.72],.085,5,null,14);rod([23.98,.14,14.76],[23.98,.23,14.76],.09,5,null,14);for(const [x,z] of [[23.78,14.72],[23.98,14.76]])box(x-.02,.27,z-.02,x+.02,.32,z+.02,29);
 // the fly, the locking plate, the hammer and its wire
 rod([24.3,.0,15.18],[24.3,.27,15.18],.01,29,null,6);box(24.296,.04,15.06,24.304,.24,15.3,73);for(const s of [-.24,.24])box(24.27,s-.02,CKPZ+.17,24.33,s+.02,15.2,73);
 ckWheel(23.95,.3,14.76,.17,11,.008,73,0,1);rod([24.36,.1,14.55],[24.36,.1,CKZC-.3],.005,29,null,4);rod([24.36,.1,14.55],[24.2,.1,14.62],.014,29,null,4);
 // the suspension cock under the bed's west end, the beat plate
 box(CKPX-.05,-.24,CKPZ-.02,CKPX+.05,.24,CKPZ+.06,73);box(CKPX-.2,.11,13.42,CKPX+.2,.13,13.5,5);
 // the maker's plate on the north side of the bed
 {const x0=23.75,x1=23.39,y=.29,z0=CKPZ+.08,z1=CKPZ+.152;quad([x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],8,T(CKA.maker))}}
// the parts that move: the pendulum (a seconds pendulum, 0.92 m, beating once a second) and the escape wheel
const CKPEND=[],CKESC=[];
{let keep=G.length;rod([CKPX,0,CKPZ-.02],[CKPX,0,CKZ+.12],.01,29,null,6);box(CKPX-.02,-.006,CKPZ-.08,CKPX+.02,.006,CKPZ-.01,29);ball([CKPX,0,CKZ],[.14,.03,.14],5,null,null,8,18);rod([CKPX,0,CKZ-.16],[CKPX,0,CKZ-.1],.02,29,null,6);CKPEND.push(...G.splice(keep));
 keep=G.length;ckWheel(CKPX,-.08,CKEZ,.09,30,.012,5,4,1);CKESC.push(...G.splice(keep))}

// ---------- the weights: iron, on chains from the barrels up over pulleys under the ceiling, down into two boarded trunks by the south wall ----------
function ckChain(a,b){const d=sub(b,a),L=hypot(d[0],d[1],d[2]),u=norm(d),n=max(2,floor(L/.06)),v=norm(abs(u[2])>.9?cross(u,[1,0,0]):cross(u,[0,0,1])),w=cross(u,v);
 for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n,s=i%2?w:v;for(const o of [-.009,.009]){const p=k=>[a[0]+d[0]*k+s[0]*o,a[1]+d[1]*k+s[1]*o,a[2]+d[2]*k+s[2]*o];rod(p(t0),p(t1+.15/n),.0055,29,null,3)}}}
{const top=CKZC-.32;
 for(const [tx,bx,by,bz] of [[25.25,23.78,-.17,14.82],[25.9,23.98,.19,14.87]]){const ty=-2.42;
  // the trunk: four boarded sides, open at the top
  const x0=tx-.3,x1=tx+.3;box(x0,-CKY+.02,CKZ,x1,-CKY+.05,14.3,72);box(x0,-2.17,CKZ,x1,-2.14,14.3,72);box(x0,-CKY+.05,CKZ,x0+.03,-2.17,14.3,72);box(x1-.03,-CKY+.05,CKZ,x1,-2.17,14.3,72);
  rod([tx,ty,14.05],[tx,ty,14.6],.15,29,null,14);lathe(tx,ty,[[14.6,.0],[14.6,.15],[14.64,.0]],29,null,14);rod([tx,ty,14.64],[tx,ty,14.72],.012,29,null,4);
  ckChain([tx,ty,14.72],[tx,ty,top-.1]);rod([tx,ty-.03,top],[tx,ty+.03,top],.1,29,null,12);rod([tx,ty,top+.1],[tx,ty,CKZC-.02],.012,29,null,4);
  rod([tx,ty,top+.08],[bx,by,top+.08],.007,29,null,4);rod([bx,by-.03,top],[bx,by+.03,top],.09,29,null,12);rod([bx,by,top+.09],[bx,by,CKZC-.02],.012,29,null,4);ckChain([bx,by,top-.09],[bx,by,bz])}}

// ---------- the limewash's names, the pigeons and their feathers ----------
{const N=CKA.names,Q=i=>T([N[0]+(i%2)*166,N[1]+(i>>1)*29,166,29]);
 // four patches of names: on the north wall by the stair, the south wall by the trunks, the west wall high up, the east wall by the ladder
 const P=[[['y',CKY,-1],21.55,14.5],[['y',-CKY,1],25.85,15.2],[['x',CKX0,1],-2.35,16.9],[['x',CKX1,-1],2.25,14.05]];
 P.forEach(([[ax,pos,dir],c,z],i)=>{const w=.28,h=.05,o=dir*.004,q=(s,t)=>ax==='x'?[pos+o,c+dir*s,z+t]:[c-dir*s,pos+o,z+t];quad(q(-w,-h),q(w,-h),q(w,h),q(-w,h),77,Q(i))})}
// feathers: grey, along the walls and under the dials
{let s=11;const r=()=>(s=s*16807%2147483647)/2147483647;
 for(let i=0;i<34;i++){let x,y;do{const e=r()*4|0,t=r();x=e<2?mix(CKX0+.15,CKX1-.15,t):e===2?CKX0+.12+r()*.5:CKX1-.12-r()*.5;y=e===0?-CKY+.12+r()*.5:e===1?CKY-.12-r()*.5:mix(-CKY+.15,CKY-.15,t)}while(hypot(x-SPX,y-SPY)<1.15||x>22.6&&x<24.5&&abs(y)<.6);
  const a=r()*2*PI,l=.07+.08*r(),wd=l*.22,c=cos(a),sn=sin(a),z=CKZ+.004+.0005*i,p=(u,v)=>[x+c*u-sn*v,y+sn*u+c*v,z],V=(q,u,v)=>G.push(q[0],q[1],q[2],0,0,1,u,v,75);
  V(p(-l/2,0),0,.5);V(p(0,-wd),.5,0);V(p(l/2,0),1,.5);V(p(-l/2,0),0,.5);V(p(l/2,0),1,.5);V(p(0,wd),.5,1)}}
// two pigeons: one on the rod to the north dial, one on the boards by the east wall
function ckPigeon(x,y,z,s){ball([x,y,z+.07],[.105,.06,.06],76,[0,0,0,0]);ball([x+s*.085,y,z+.13],[.04,.036,.04],76,[1,0,1,0]);rod([x+s*.12,y,z+.135],[x+s*.15,y,z+.13],.009,76,[2,0],4,.002);
 for(const d of [-1,1])ball([x+s*.13,y+d*.022,z+.145],.008,29);box(x-s*.2,y-.035,z+.05,x-s*.08,y+.035,z+.075,76,[3,0,3,0]);for(const d of [-1,1])ball([x-s*.01,y+d*.045,z+.08],[.07,.012,.035],76,[3,0,3,0]);
 for(const d of [-1,1])rod([x,y+d*.02,z+.03],[x+s*.02,y+d*.02,z],.006,76,[2,0],3)}
ckPigeon(CKC,1.62,CKDZ+.025,1);ckPigeon(25.75,-.55,CKZ,-1);

// ---------- where one may stand, and the floors here (wing.js: floors, inA, inC0 ask these first) ----------
const CKAREAS=[[CKX0+.3,-CKY+.3,CKX1-.3,CKY-.3,CKZ,CKZ]];
const CKBOXES=[[22.62,-.52,24.48,.52,CKZ],[24.85,-CKY,CKX1,-2.02,CKZ],[24.98,.72,25.95,1.72,CKZ]];
let ckOpen=false;const ckGate=on=>{ckOpen=!!on};
// the floors at a point: the room's (not over the hole), the stair's tread; under the stair the landing is not a floor, except where one comes in at the gate
function ckFloors(x,y,o){const dx=x-SPX,dy=y-SPY,r=hypot(dx,dy),inR=x>=CKX0&&x<=CKX1&&abs(y)<=CKY;if(r>SPR+.02&&!inR)return o;const f=ckAng(dx,dy),sw=ckSw(f);
 if(r<=SPR+.02){if(!(sw>2*PI-32*PI/180))o=o.filter(z=>z!==Z3);o.push(ckTreadZ(sw))}
 if(inR&&!(r<ckRho(f)+.02&&ckInHole(f)))o.push(CKZ);return o}
// may he stand here: true, false, or null where this is not the stair, its gate or the room round its hole
const ckA=(x,y,z)=>{if(z<7.4||z>14.4)return null;const dx=x-SPX,dy=y-SPY,r=hypot(dx,dy),nook=x<22.68&&y>WELL&&z<9.4;if(r>1.3&&!nook)return null;
 const f=ckAng(dx,dy),sw=ckSw(f);
 if(r>.3&&r<.68&&abs(z-ckTreadZ(sw))<.45)return true;                                                    // on the stair, between the newel and the rail
 if(z>12.8){if(x<CKX0+.3||abs(y)>CKY-(x<23.3&&y>0?.18:.3)||r<.32)return false;if(ckInHole(f))return r>ckRho(f)+.3;     // the room: not over the hole
  const e=f-CKH1;return !(e>0&&e<PI/2&&r*sin(e)<.28)}                                                     // nor against its balustrade
 if(abs(z-Z3)<.5){if(f>18*PI/180&&f<77*PI/180){if(dx*cos(CKGN)+dy*sin(CKGN)>1.22)return true;             // the landing, before the gate
   return ckOpen&&r>.3&&f>=SPA&&f<70*PI/180}                                                                           // through it, under the top of the stair
  return false}                                                                                           // the nook behind the stair
 return false};
// the camera: in the room's air, in the hole's column, not in the clock, the stair, the ladder; null elsewhere (the stair hall's own test sees the treads through floors())
const ckCam=(x,y,z)=>{const dx=x-SPX,dy=y-SPY,r=hypot(dx,dy),f=ckAng(dx,dy),col=ckInHole(f)&&r<ckRho(f)-.06&&r>.13;
 if(r<.13&&z>Z3-.3&&z<CKZ+1.2)return false;                                                            // stairs (25 Dec): not in the newel
 if(x>CKX0-.05&&x<CKX1+.05&&abs(y)<CKY+.05&&z>12.95){
  if(x<CKX0+.2||x>CKX1-.2||abs(y)>CKY-.2||z>CKZC-.32)return false;
  if(z<CKZ+.3)return col&&abs(z-ckTreadZ(ckSw(f)))>.35;
  if(r<.14||r<1.02&&ckInHole(f)&&abs(z-ckTreadZ(ckSw(f))-.25)<.45)return false;
  if(x>22.6&&x<24.5&&abs(y)<.55&&z<15.3||abs(x-CKC)<.24&&abs(y)<.24&&z>15.05&&z<15.95||x>24.85&&y<-2.0&&z<14.85||x>24.95&&x<26.0&&y>.75&&y<1.75)return false;
  return !(props&&props.blocks(x,y,z,.12))}
 if(z>12.2&&z<=12.95&&col)return abs(z-ckTreadZ(ckSw(f)))>.35;
 return null};
// ---- wing rooms (fix-school-2): the clockkeeper's wall of the heavens, pinned up wherever the dials leave room: Dürer's star map, Baldung's zodiac, Mellan's two moons,
// in plain black frames, none quite straight
const CKHANG=[['D-01','y',-CKY,1,21.22,15.45,.57,0,-.035],['D-30','x',CKX1,-1,2.3,15.55,.6,0,.045],['D-04','y',CKY,-1,25.86,15.85,.7,0,.03],['D-05','x',CKX0,1,-2.3,15.3,.64,0,-.05]];
// the furniture from ../../props: the winder's chair before the open segment, his lantern, an old trunk with a case on it, books and a lamp on his shelf
function ckProps(props){if(props.maps&&props.maps.kashan&&props.maps.runner){const K=props.maps.kashan,Rn=props.maps.runner;LIGHT.rugK=new Float32Array(K.slice(1));LIGHT.rugR=new Float32Array(Rn.slice(1));LIGHT.rugL=new Float32Array([K[0],Rn[0],1,0])}
 const P=(n,...a)=>props.index[n]?props.put(n,...a):null,solid=(n,x,y,z,h,o={})=>{if(!props.index[n])return null;const k=props.boxes.length,it=props.put(n,x,y,z,h,{...o,solid:true});for(const b of props.boxes.slice(k))BOXES.push([...b,z]);return it};
 solid('hall_chair',21.55,.55,CKZ,-PI/2-.25,{s:.95});P('lantern',21.3,-.15,CKZ,.4,{s:.75});
 const t=solid('trunk',21.4,-2.12,CKZ,PI/2,{s:.95});if(t){props.on(t,'obj_G-08',0,.05,0,{s:.75});props.on(t,'books',.02,-.3,0,{s:.7})}hangPics(props,CKHANG);
 P('books',25.6,CKY-.15,14.6,PI,{s:.8});P('oil_lamp',25.98,CKY-.14,14.6,0,{s:.8})}
// his shelf, by the ladder
box(25.3,CKY-.3,14.55,26.15,CKY,14.6,13);for(const x of [25.4,26.05])box(x-.02,CKY-.28,14.35,x+.02,CKY-.02,14.55,13);

// ---------- at run time: the story's time on the dials, the pendulum and the escape wheel, and what is exported as CK ----------
function ckFrame(){const S=S13(),m=S&&S.time&&S.time.get?S.time.get():930,h=((m%1440)+1440)%1440/60;if(!LIGHT.ckH)LIGHT.ckH=new Float32Array(4);LIGHT.ckH[0]=(h%12)/12*2*PI;LIGHT.ckH[1]=(h%1)*2*PI}
let ckDyn=null;
function ckMesh(v0){const v=new Float32Array(v0),o=new Float32Array(v),vao=gl.createVertexArray(),buf=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,o,gl.DYNAMIC_DRAW);
 [[0,3,0],[1,3,12],[2,2,24],[3,1,32]].forEach(([i,n,off])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,36,off)});gl.bindVertexArray(null);return {v,o,vao,buf,n:v.length/9,a:null}}
// turned about the y axis through p
function ckTurn(M,a,p){if(M.a===a)return;M.a=a;const c=cos(a),s=sin(a),v=M.v,o=M.o;for(let i=0;i<v.length;i+=9){const x=v[i]-p[0],z=v[i+2]-p[2];o[i]=p[0]+x*c+z*s;o[i+2]=p[2]-x*s+z*c;const nx=v[i+3],nz=v[i+5];o[i+3]=nx*c+nz*s;o[i+5]=-nx*s+nz*c}
 gl.bindBuffer(gl.ARRAY_BUFFER,M.buf);gl.bufferSubData(gl.ARRAY_BUFFER,0,o)}
function ckDraw(eye){if(!eye||eye[2]<10.2||abs(eye[1])>5||eye[0]>29.5)return;
 if(!ckDyn){ckDyn=[ckMesh(CKPEND),ckMesh(CKESC)];if(ENV.leaves)for(const M of ckDyn)ENV.leaves.push({buf:M.buf,vao:M.vao,draw(){}})}
 const tk=floor(clock),f=min(1,(clock-tk)/.07);ckTurn(ckDyn[0],.07*sin(PI*clock),[CKPX,0,CKPZ]);ckTurn(ckDyn[1],-(tk+f*f*(3-2*f))*2*PI/30,[CKPX,0,CKEZ]);
 for(const M of ckDyn){gl.bindVertexArray(M.vao);gl.drawArrays(gl.TRIANGLES,0,M.n)}}

// ---------- stairs (25 Dec): walking the spiral ----------
// The stair is steep (22 risers of .236 m in one turn) and tight. Walking it was wonky: his height went up tread by tread in jerks (3 m/s, then nothing, seven times
// a second), he walked in straight lines and caught the rail, and the camera, standing behind him on a straight line, ended up inside his head, the walls or the
// clock room's floor. Now on the stair forward (or back) takes him round it on a line .6 from the newel, up or down as the stick points along the stair, a little
// slower than on the flat; his height follows a helix through the middle of each tread; and the camera trails him round inside the well, above and behind, looking
// along the curve, eased in at the gate and out at the top. Wing.js asks ckRampZ (his height), ckSteer (his way) and ckCamera (the picture).
const CKWR=.6,ckU=sw=>sw<SPT*.5?2*sw/SPT:min(SPN,sw/SPT+.5),                  // risers up at sw: through the middle of each tread, from the landing to the room's floor
 ckRiseZ=sw=>sw<=0?Z3:Z3+SPH*ckU(min(sw,SPT*(SPN-.5)));
// on the stair (between the landing and the room's floor, at a tread's height): where, or null
function ckStairAt(x,y,z){const dx=x-SPX,dy=y-SPY,r=hypot(dx,dy);if(r>1.0||z<Z3-.3||z>CKZ+.3)return null;const f=ckAng(dx,dy),sw=ckSw(f);if(sw>SPT*(SPN-.5))return null;
 const zr=ckRiseZ(sw);return abs(z-zr)<.5?{f,sw,r,zr}:null}
const ckRampZ=(x,y,z)=>{const s=ckStairAt(x,y,z);return s?s.zr:null};
// his way on the stair: up (clockwise round the newel) or down as the stick points along it, seen from the camera; while the same key is held he keeps going the
// way he chose, whatever the camera does as it comes round behind him (sideways keeps it too). He is drawn back to his line, and goes a little slower than on the
// flat. In the gate on the landing he is led onto the stair's foot, or out through the gate on the way down. Off the stair, forward is the way he faces
const ckGateAt=(x,y,z)=>{if(abs(z-Z3)>.3)return false;const dx=x-SPX,dy=y-SPY,r=hypot(dx,dy),f=ckAng(dx,dy);return ckOpen&&r>.3&&r<1.35&&f>38*PI/180&&f<80*PI/180};
let ckView=null;
function ckSteer(p,want,top,m,run){const s=ckStairAt(p.x,p.y,p.z),g=!s&&ckGateAt(p.x,p.y,p.z),was=p.ckMode;
 if(!s&&!g){if(was){p.ckMode=null;camYaw=p.h}return null}
 if(!m){p.ckKey=null;if(s)camYaw=p.h;return null}
 const loc=angd(want,camYaw),w=(ckK>.5&&ckView!==null?ckView:camYaw)+loc,fresh=p.ckKey==null||abs(angd(loc,p.ckKey))>.6;p.ckKey=loc;
 if(s){const hu=atan2(sin(s.f),-cos(s.f)),c=cos(angd(w,hu));
  if(was==='gate'&&!fresh)p.ckDir=p.ckOut?-1:1;else if(was!=='stair'||fresh&&abs(c)>.3)p.ckDir=c>=0?1:-1;p.ckMode='stair';camYaw=p.h;
  const ho=atan2(cos(s.f),sin(s.f)),e=clamp((CKWR-s.r)*4,-.7,.7),h=p.ckDir>0?hu:hu+PI,vx=sin(h)+sin(ho)*e,vy=cos(h)+cos(ho)*e;
  return [atan2(vx,vy),min(top,(p.ckDir>0?(run?1.0:.74):(run?.92:.66))*m)]}
 const n=[cos(CKGN),sin(CKGN)];if(was==='stair'&&!fresh)p.ckOut=p.ckDir<0;else if(was!=='gate'||fresh)p.ckOut=sin(w)*n[0]+cos(w)*n[1]>-.2;p.ckMode='gate';
 const T=p.ckOut?[(CKGH[0]+CKGL[0])/2+n[0]*.8,(CKGH[1]+CKGL[1])/2+n[1]*.8]:[SPX+CKWR*cos(36*PI/180),SPY+CKWR*sin(36*PI/180)];
 camYaw+=angd(p.h,camYaw)*ease(6,clamp(clock-(p.ckT||clock),0,.1));p.ckT=clock;
 return [atan2(T[0]-p.x,T[1]-p.y),min(top,1.1*m)]}
// the camera on the stair: a place relative to him, o round the newel from him (behind him the way he goes), rc from the newel, h above his feet. Of the places
// that see him, the best by a fixed order (about 2.3 m off, a metre above his eyes, behind him); it stays with one while it sees him unless a much better one
// does, and goes from one to the next round the newel, not through it. Inside the well when that is all there is; out over the stair hall, or up in the clock room
// looking down through the hole, where there is room
const ckEye=(s,ze,o,rc,h)=>{const fc=s.f+o,z=ze+h;return [SPX+rc*cos(fc),SPY+rc*sin(fc),rc<.98?max(z,ckRiseZ(s.sw-o)+1.05):z>CKZ+.3?clamp(z,CKZ+1.7,CKZC-.45):z]};   // out over the clock room's floor it keeps above head height
function ckSees(e,t){if(hypot(e[0]-t[0],e[1]-t[1])<.95||!inC(...e)||hypot(e[0]-SPX,e[1]-SPY)<.16)return false;          // nearer than .9 m across, he is drawn faded (solid())
 for(let i=1;i<9;i++){const u=i/10;if(!inC(e[0]+(t[0]-e[0])*u,e[1]+(t[1]-e[1])*u,e[2]+(t[2]-e[2])*u))return false}return true}
const CKCAMS=(()=>{const L=[];for(let o=-.3;o<=2.71;o+=.3)for(const rc of [.46,.8,1.25,1.7,2.2,2.7])for(const h of [1.35,1.85,2.35,2.85,3.35]){
  const ex=rc*cos(o)-CKWR,ey=rc*sin(o),dh=hypot(ex,ey),dv=h-1.45,dist=hypot(dh,dv),bk=dh>.05?ey/dh:0;               // seen from his place on the stair; going up, behind him is +o
  L.push({o,rc,h,sc:(dist-2.3)**2+.5*(dv-1.0)**2+1.6*(1-bk)+(rc<.5?.6:0)})}return L.sort((a,b)=>a.sc-b.sc)})();
let ckK=0,ckC=null,ckCP=null,ckT=0,ckS=0,ckLast=null,ckFrom=null,ckHold=0,ckOnS=false;
function ckCamera(c){if(free||c===free)return c;const p=player,s=ckStairAt(p.x,p.y,p.z),dt=clamp(clock-ckT,0,.1);ckT=clock;
 if(s&&ckK<.02||!ckFrom||!s&&ckOnS)ckFrom=c;ckOnS=!!s;if(s)c=ckFrom;          // stepping on, from the picture as it was (the ordinary camera can jump about in the well)
 ckK+=((s?1:0)-ckK)*ease(s?3:2.4,dt);if(ckK<.002&&!s){ckK=0;ckC=ckCP=ckLast=ckView=ckFrom=null;return c}
 let eye,at;
 if(s){const dir=p.ckDir||1,ze=camZ,head=[p.x,p.y,ze+1.45],a=s.f-dir*.5,ahead=[SPX+CKWR*cos(a),SPY+CKWR*sin(a),ze+dir*.41+1.0],
   E=q=>ckEye(s,ze,dir*q.o,q.rc,q.h),ok=q=>{const e=E(q);return ckSees(e,head)&&ckSees(e,[p.x,p.y,ze+.95])};          // his head and his middle
  // the best place that sees him, looked for five times a second, or at once when the one it has no longer sees him
  // the way there from where it is now (round the newel, in o, rc, h) must be air, or it would be a cut: one is made only when nothing else sees him
  ckS-=dt;const way=q=>{if(!ckCP)return true;for(let i=1;i<6;i++){const u=i/6,e=ckEye(s,ze,mix(ckCP.o,dir*q.o,u),mix(ckCP.rc,q.rc,u),mix(ckCP.h,q.h,u));if(!inC(...e)||hypot(e[0]-SPX,e[1]-SPY)<.16)return false}return true},
   now=ckLast?ckLast.eye:null,cost=q=>q.sc+(now?.5*hypot(...E(q).map((v,i)=>v-now[i])):0),keep=ckC&&ok(ckC);
  let hold=false;
  if(!keep||ckS<=0){ckS=keep?.2:0;let b=null,bc=1e9,cut=false;for(const q of CKCAMS){if(q.sc>bc)break;let c_=cost(q);if(c_>=bc||!ok(q))continue;const w_=way(q);if(!w_&&keep)continue;if(!w_)c_=q.sc+3;if(c_<bc){b=q;bc=c_;cut=!w_}}
   // a cut only to a good place: rather than to a poor one for a moment, it holds where it is (up to .7 s) until a good one sees him (through the hole, say)
   if(!keep&&cut&&b.sc>1.2&&ckLast&&ckHold<.7){hold=true;ckHold+=dt}else{ckHold=0;if(b&&(!keep||bc<cost(ckC)-.3))ckC=b}}else ckHold=0
  if(!ckC)ckC=CKCAMS.find(q=>q.rc<.5&&q.o>0)||CKCAMS[0];
  // eased to it round the newel (in o, rc, h), straight to it if the way between does not see him
  const t=ckC;if(!ckCP)ckCP={o:dir*t.o,rc:t.rc,h:t.h};const k=ease(2.6,dt);ckCP.o+=(dir*t.o-ckCP.o)*k;ckCP.rc+=(t.rc-ckCP.rc)*k;ckCP.h+=(t.h-ckCP.h)*k;
  const air=e=>inC(...e)&&hypot(e[0]-SPX,e[1]-SPY)>.16;
  if(hold)eye=ckLast.eye;else{eye=ckEye(s,ze,ckCP.o,ckCP.rc,ckCP.h);if(!ckSees(eye,head)){                // lost sight of him on the way: hurry on if the way is air, else go straight there
   if(air(eye)&&way(t)){const k2=ease(9,dt);ckCP.o+=(dir*t.o-ckCP.o)*k2;ckCP.rc+=(t.rc-ckCP.rc)*k2;ckCP.h+=(t.h-ckCP.h)*k2;eye=ckEye(s,ze,ckCP.o,ckCP.rc,ckCP.h)}else{ckCP={o:dir*t.o,rc:t.rc,h:t.h};eye=E(t)}}}
  at=[mix(head[0],ahead[0],.35),mix(head[1],ahead[1],.35),mix(ze+1.15,ahead[2],.35)];// and smoothed: a hop of less than a metre from one place to the next is eased out (a cut, through a floor, is left a cut)
  if(ckLast&&hypot(...eye.map((v,i)=>v-ckLast.eye[i]))<1.2){const k=ease(9,dt);eye=eye.map((v,i)=>mix(ckLast.eye[i],v,k));at=at.map((v,i)=>mix(ckLast.at[i],v,k))}
  ckLast={eye,at};ckView=atan2(at[0]-eye[0],at[1]-eye[1])}
 else{if(!ckLast)return c;eye=ckLast.eye;at=[p.x,p.y,camZ+1.2];                                   // off the stair: from where it was, back to the ordinary camera (smoothed: it hops about by the gate)
  ckFrom={eye:ckFrom.eye.map((v,i)=>mix(v,c.eye[i],ease(5,dt))),at:ckFrom.at.map((v,i)=>mix(v,c.at[i],ease(5,dt))),fov:c.fov};c=ckFrom}
 const k=ckK*ckK*(3-2*ckK);return {eye:c.eye.map((v,i)=>mix(v,eye[i],k)),at:c.at.map((v,i)=>mix(v,at[i],k)),fov:c.fov}}
const CK={gate:{x:(CKGH[0]+CKGL[0])/2,y:(CKGH[1]+CKGL[1])/2},leaf:CKGATE,hinge:CKGH,openA:-PI/2*.96,ckGate,get isOpen(){return ckOpen},Z3,CKZ,get stairCam(){return {k:ckK,c:ckC,p:ckCP}},          /* stairs (25 Dec): for the checks */
 
 inRoom:(x,y,z)=>z>12.6&&x>CKX0-.1&&x<CKX1+.1&&abs(y)<CKY+.1,onStair:(x,y,z)=>hypot(x-SPX,y-SPY)<1.1&&z>Z3+.15&&z<=12.6,
 where(p){return this.inRoom(p.x,p.y,p.z)?'Main \u00b7 the clock room':this.onStair(p.x,p.y,p.z)?'Main \u00b7 the clock stair':null}};

// ---------- the shaders' part (light.glsl.js puts these in) ----------
// its measured light, stacked by parts.py at tex x tx, y ty, layer k (DATA.light.clock), and the dials' time
function ckGLSL0(){const L=DATA.light,c=L.clock,f=v=>(+v).toFixed(5),v3=a=>'vec3('+a.map(f).join(',')+')';
 return `
uniform vec4 ckH;
bool ckIn(vec3 w){return w.z>12.95&&w.x>20.3&&w.x<26.8&&abs(w.y)<3.2;}
vec3 clockGrid(vec3 q,vec3 p,inout float k){`+(c?`if(!(q.x>20.5&&q.x<26.6&&abs(q.y)<3.05&&q.z>12.92))return p;vec3 i=clamp((q-${v3(c.o)})/${f(c.step)},vec3(.5),${v3(c.n.map(v=>v-.5))});k=${f(c.max/L.max)};return (i+vec3(${f(c.tx)},${f(c.ty)},${f(c.k)}))/${v3(L.n)};`:`return p;`)+`}
`}
// the backs of the dials (k 71) and the view through the open segment (k 37 in the room)
const CK_FRAG=`
// ---- wing rooms (fix-school-2): figured oak (growth rings, open pores, the rays of quartered oak) for the Great Hall's panelling, floor and furniture; the museum pack's
// carpets, read from the props' own texture array (ptex, bound by wing.js draw(); rugK/rugR: where the Kashan and the runner lie on it, rugL: their layers, set by ckProps)
uniform highp sampler2DArray ptex;uniform vec4 rugK,rugR,rugL;
vec3 ghOak(vec2 p,vec3 c){float g=fbm(vec2(p.x*1.7,p.y*34.)),f=fbm(vec2(p.x*.35,p.y*5.)+3.),r=fract(p.y*5.+f*2.2+g*.35);
 float fig=smoothstep(.15,0.,abs(r-.5)-.32),pore=step(.86,vn(vec2(p.x*14.,p.y*260.))),fleck=smoothstep(.8,.95,vn(vec2(p.x*6.,p.y*60.)+7.))*smoothstep(.4,.7,f);
 return c*(.58+.5*g)*(1.-.22*fig)*(1.-.2*pore)+c*fleck*.45;}
// ---- clock room (fix-school-2): the dials from behind, and the quad, North Hall and the redwoods through the open segment of the west one ----
float ckSeg(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.));}
float ckGlyph(vec2 p,int c){if(c==1)return ckSeg(p,vec2(0.),vec2(0.,1.));if(c==2)return min(ckSeg(p,vec2(-.3,1.),vec2(0.)),ckSeg(p,vec2(.3,1.),vec2(0.)));return min(ckSeg(p,vec2(-.32,1.),vec2(.32,0.)),ckSeg(p,vec2(.32,1.),vec2(-.32,0.)));}
const int CKNUM[12]=int[12](1,5,21,85,2,6,22,86,13,3,7,23);
const int CKLEN[12]=int[12](1,2,3,4,1,2,3,4,2,1,2,3);
float ckNum(vec2 p,int h){int c=CKNUM[h-1],n=CKLEN[h-1];float W=0.;for(int i=0;i<4;i++){if(i<n)W+=((c>>(2*i))&3)==1?.42:.8;}
 float x=-W*.5,d=min(ckSeg(p,vec2(x-.05,0.),vec2(-x+.05,0.)),ckSeg(p,vec2(x-.05,1.),vec2(-x+.05,1.)))+.03;
 for(int i=0;i<4;i++){if(i>=n)break;int g=(c>>(2*i))&3;float a=g==1?.42:.8;d=min(d,ckGlyph(p-vec2(x+a*.5,0.),g));x+=a;}return d;}
float ckHand(vec2 q,float a,float l,float wd){vec2 d=vec2(sin(a),cos(a)),n=vec2(d.y,-d.x);float s=dot(q,d),t=abs(dot(q,n));return s<-.12||s>l?1.:t-wd*mix(1.,.4,clamp(s/l,0.,1.));}
// the light through a dial: the sky over its side of the tower and the sun on it, through milk glass; plain < 0: the open segment, swung in
vec3 ckDialC(vec3 w,vec3 N,float plain){vec3 c0=vec3(23.55,0.,15.7),no,U;
 if(abs(N.x)>abs(N.y)){if(w.x<23.55){no=vec3(-1.,0.,0.);U=vec3(0.,-1.,0.);}else{no=vec3(1.,0.,0.);U=vec3(0.,1.,0.);}}
 else if(w.y>0.){no=vec3(0.,1.,0.);U=vec3(-1.,0.,0.);}else{no=vec3(0.,-1.,0.);U=vec3(1.,0.,0.);}
 vec2 q=vec2(dot(w-c0,U),w.z-15.7)/1.95;float r=length(q),sn=max(dot(no,sunD),0.);
 vec3 L=(mix(vec3(.80,.77,.70),vec3(.76,.79,.84),morn.w)+sunC*sn*.30)*(.9+.14*fbm(q*7.+no.xy*3.))*(1.06-.14*r*r);
 if(plain<0.)return L*.92;
 float e=.006+fwidth(r)*1.5,ink=max(smoothstep(e,0.,abs(r-.93)-.005),smoothstep(e,0.,abs(r-.985)-.004));
 float a=atan(q.x,q.y);if(a<0.)a+=6.28318;float mt=a/6.28318*60.,fm=abs(fract(mt+.5)-.5)/60.*6.28318*r,five=step(abs(fract(mt/5.+.5)-.5),.01);
 if(r>.93&&r<.985)ink=max(ink,smoothstep(e,0.,fm-mix(.004,.01,five)));
 int h=int(floor(a/.5236+.5));if(h<1||h>12)h=12;float ha=float(h)*.5236;vec2 dd=vec2(sin(ha),cos(ha)),tt=vec2(dd.y,-dd.x),g=vec2(dot(q-dd*.73,tt),dot(q-dd*.73,dd))/.15;
 if(r>.6&&r<.92)ink=max(ink,smoothstep(.1,.055,ckNum(g,h)));
 float sh=min(min(ckHand(q,ckH.x,.55,.045),ckHand(q,ckH.y,.84,.028)),length(q)-.05);ink=max(ink,.82*smoothstep(.03,-.012,sh));
 return L*(1.-.86*ink);}
// the campus from the clock: its buildings as boxes with their roofs, the lawns and paths, the redwoods all round
bool ckRange(vec3 o,vec3 r,vec3 lo,vec3 hi,float rid,int ax,inout float T,inout vec3 Nr){float t0=0.,t1=1e9;vec3 n0=vec3(0.,0.,1.),h2=vec3(hi.xy,rid);
 for(int i=0;i<3;i++){if(abs(r[i])<1e-6){if(o[i]<lo[i]||o[i]>h2[i])return false;continue;}float a=(lo[i]-o[i])/r[i],b=(h2[i]-o[i])/r[i];vec3 na=vec3(0.);na[i]=r[i]>0.?-1.:1.;if(a>b){float x=a;a=b;b=x;}if(a>t0){t0=a;n0=na;}t1=min(t1,b);}
 if(rid>hi.z+.01){float hw=ax==0?(hi.y-lo.y)*.5:(hi.x-lo.x)*.5,s=(rid-hi.z)/hw;
  for(int k=0;k<2;k++){float sg=k==0?-1.:1.;vec3 n=ax==0?vec3(0.,sg*s,1.):vec3(sg*s,0.,1.);float d=hi.z+(k==0?-s*(ax==0?lo.y:lo.x):s*(ax==0?hi.y:hi.x)),dn=dot(n,r),num=d-dot(n,o);
   if(abs(dn)<1e-6){if(num<0.)return false;continue;}float t=num/dn;if(dn<0.){if(t>t0){t0=t;n0=normalize(n);}}else t1=min(t1,t);}}
 if(t0>t1||t0>=T)return false;T=t0;Nr=n0;return true;}
int ckHit(vec3 o,vec3 r,inout float T,inout vec3 Nr){int id=-1;
 if(ckRange(o,r,vec3(-38.,-20.,0.),vec3(-22.,20.,11.4),17.1,1,T,Nr))id=0;
 if(ckRange(o,r,vec3(-22.,20.,0.),vec3(8.8,30.5,11.),16.,0,T,Nr))id=1;
 if(ckRange(o,r,vec3(8.8,20.,0.),vec3(22.,42.,11.6),19.8,1,T,Nr))id=2;
 if(ckRange(o,r,vec3(-34.5,20.,0.),vec3(-22.,33.,8.),12.,0,T,Nr))id=3;
 if(ckRange(o,r,vec3(-22.,-28.,0.),vec3(-5.2,-20.,7.9),12.4,0,T,Nr))id=4;
 if(ckRange(o,r,vec3(5.2,-28.,0.),vec3(22.,-20.,7.9),12.4,0,T,Nr))id=5;
 if(ckRange(o,r,vec3(-5.2,-28.7,0.),vec3(5.2,-19.3,12.2),12.2,0,T,Nr))id=6;
 if(ckRange(o,r,vec3(-76.5,-12.,0.),vec3(-60.5,14.,7.3),11.,1,T,Nr))id=7;
 if(ckRange(o,r,vec3(22.,-20.,0.),vec3(34.5,-4.2,12.2),15.3,1,T,Nr))id=8;
 if(ckRange(o,r,vec3(22.,4.2,0.),vec3(34.5,20.,12.2),15.3,1,T,Nr))id=8;
 return id;}
vec3 ckLit(vec3 p,vec3 n){float s=max(dot(n,sunD),0.);if(s>0.){float T=1e9;vec3 q;if(ckHit(p+n*.05,sunD,T,q)>=0)s=0.;}return vec3(.30,.30,.33)+sunC*s*.42;}
vec3 ckFace(vec3 p,vec3 n,int id){if(n.z>.3)return vec3(.20,.22,.27)*(.85+.25*vn(p.xy*1.3))*(.8+.2*smoothstep(0.,.15,fract(p.z*3.3)));
 vec2 f=vec2(abs(n.x)>.5?p.y:p.x,p.z);vec3 b=id==2||id==6?vec3(.56,.51,.42):vec3(.42,.20,.14);b*=.85+.25*vn(f*vec2(4.,9.));
 float u=fract(f.x/4.3),v=fract(f.y/3.8);b=mix(b,vec3(.64,.59,.49),step(v,.05));
 if(u>.36&&u<.64&&v>.3&&v<.86&&f.y<(id==7?6.5:10.6)){b=vec3(.05,.06,.08)+vec3(.10,.10,.11)*smoothstep(.4,.9,v);b=mix(b,vec3(.62,.57,.47),max(step(abs(u-.5),.012),step(abs(v-.6),.012)));}
 return b;}
vec3 ckGround(vec3 p){vec2 q=abs(p.xy);if(p.x>-22.&&p.x<22.&&p.y>-20.&&p.y<20.){float r=length(p.xy);if(r<.75)return vec3(.2,.16,.1);
  if(q.x<2.4||q.y<2.4||q.x>18.2||q.y>16.4||r<5.5)return vec3(.55,.52,.45)*(.85+.25*vn(p.xy*3.))*(.9+.1*step(.06,fract(p.x*1.6))*step(.06,fract(p.y*1.6)));
  return mix(vec3(.10,.17,.07),vec3(.16,.22,.09),vn(p.xy*.4))*(.9+.14*step(.5,fract(p.x/2.2)));}
 return mix(vec3(.12,.11,.08),vec3(.08,.12,.06),vn(p.xy*.2));}
vec3 ckWood(vec3 o,vec3 r,out float t){t=1e9;vec2 c=o.xy-vec2(-12.,0.);float A=dot(r.xy,r.xy),B=dot(c,r.xy),C=dot(c,c)-78.*78.,D=B*B-A*C;if(D<0.||A<1e-6)return vec3(-1.);float tt=(-B+sqrt(D))/A;vec3 p=o+r*tt;
 float s=atan(p.y,p.x+12.)*78.,cell=floor(s/5.5),fx=fract(s/5.5),hh=55.+35.*h(vec2(cell,1.)),tc=.5+.3*(h(vec2(cell,2.))-.5),tr=.11+.07*h(vec2(cell,3.));
 if(p.z>hh+8.*vn(vec2(s*.2,1.)))return vec3(-1.);t=tt;float crown=smoothstep(hh*.42,hh*.55,p.z)*smoothstep(.3,.55,fbm(vec2(s*.25,p.z*.12)));
 vec3 col=abs(fx-tc)<tr?vec3(.32,.14,.08)*(.7+.4*vn(vec2(s*3.,p.z*.3))):vec3(.09,.11,.08)*(.8+.3*vn(vec2(s*.5,p.z*.1)));return mix(col,vec3(.06,.11,.06)*(.7+.5*fbm(vec2(s*.4,p.z*.2))),crown);}
vec3 ckOut(vec3 o,vec3 r){float T=1e9,tf;vec3 Nr=vec3(0.,0.,1.),c;int id=ckHit(o,r,T,Nr);float tg=r.z<-1e-4?-o.z/r.z:1e9,t;vec3 fc=ckWood(o,r,tf);
 vec3 sky=mix(vec3(.86,.83,.74),vec3(.45,.6,.82),smoothstep(-.02,.45,r.z));float sd=max(dot(r,sunD),0.);sky+=vec3(.9,.7,.4)*pow(sd,10.)*.5+vec3(1.)*pow(sd,300.);
 if(id>=0&&T<tg&&T<tf){vec3 p=o+r*T;c=ckFace(p,Nr,id)*ckLit(p,Nr);t=T;}
 else if(tg<1e8&&tg<tf){vec3 p=o+r*tg;c=ckGround(p)*ckLit(p,vec3(0.,0.,1.));t=tg;}
 else if(tf<1e8){c=fc*(vec3(.30,.30,.33)+sunC*.22);t=tf;}
 else{c=sky;t=1e4;}
 if(t<1e4)c=mix(c,vec3(.80,.74,.62),1.-exp(-t*.0045));return c*1.08+vec3(.03,.025,.015);}
`;
const CK_EARLY=`
 if(k==37&&ckIn(w)){frag=vec4(grade(ckOut(w,normalize(w-eye)),w,eye),1.);return;}                      // clock room (fix-school-2): the quad through the open segment
 if(k==71){frag=vec4(grade(ckDialC(w,N,uv.x),w,eye),1.);return;}                                         // clock room (fix-school-2): the dials from behind`;
// 70 limewash on brick (77 with names cut in it, from the sheet), 72 the boards, dusty, 73 cast iron painted green, 75 a feather, 76 a pigeon (uv.x: which part)
const CK_MAT=`
 else if(k==70||k==77){vec2 b=vec2(al,w.z);float row=floor(b.y/.076);b.x+=mod(row,2.)*.115;vec2 i=floor(b/vec2(.23,.076)),f=fract(b/vec2(.23,.076));float mort=smoothstep(0.,.06,min(min(f.x,1.-f.x)*3.3,min(f.y,1.-f.y)));
  vec3 brick=vec3(.42,.2,.13)*(.75+.4*h(i));float lw=smoothstep(.36,.52,fbm(b*1.7+3.)+.15*vn(b*9.));vec3 lime=vec3(.80,.77,.69)*(.88+.14*fbm(b*4.));
  base=mix(brick*mix(.55,1.,mort),lime*(.93+.07*mort),lw);base*=1.-.22*smoothstep(.6,0.,w.z-13.3)*smoothstep(.4,.7,fbm(b*3.1));base*=1.-.25*smoothstep(.55,.8,fbm(vec2(al*2.,w.z*.4)+7.));
  if(k==77){float m=1.-texture(decor,uv).r;base*=1.-.62*m;}gloss=.03;}
 else if(k==72){vec2 q=abs(N.z)>.5?w.xy:vec2(al,w.z);float wd=.19,r=floor(q.y/wd);q.x+=2.7*h(vec2(r,5.));float e=min(fract(q.y/wd),1.-fract(q.y/wd))*wd,t=h(vec2(floor(q.x/2.9),r));
  base=wood(vec2(q.x*.7+t*9.,q.y*1.3),vec3(.30,.22,.15))*(.75+.4*t)*(.5+.5*smoothstep(.001,.006,e));
  if(N.z>.5){base=mix(base,vec3(.42,.39,.34)*(.85+.3*vn(w.xy*40.)),(smoothstep(.35,.75,fbm(w.xy*1.3+4.))*.55+.25)*.7);base=mix(base,vec3(.78,.76,.7),step(.93,vn(w.xy*55.))*smoothstep(.5,.8,fbm(w.xy*.9+11.))*.8);}
  else if(N.z<-.5)base*=.7;gloss=.06;sh=20.;}
 else if(k==73){base=vec3(.06,.13,.08)*(.8+.3*fbm(w.xz*6.+w.y*3.));base=mix(base,vec3(.12,.11,.1),smoothstep(.7,.85,fbm(w.xy*12.+w.z*9.)));gloss=.5;sh=40.;}
 else if(k==75){base=mix(vec3(.5,.51,.55),vec3(.82,.82,.84),uv.x)*(1.-.35*smoothstep(.08,0.,abs(uv.y-.5)))*(.85+.2*vn(uv*vec2(40.,8.)));gloss=.05;}
 else if(k==78||k==79){vec4 M=k==78?rugK:rugR;vec2 q=k==78?uv:vec2(uv.y,.08+fract(uv.x/4.9)*.84);base=pow(texture(ptex,vec3(mix(M.xy,M.zw,q),k==78?rugL.x:rugL.y)).rgb,vec3(1.25))*(.82+.3*vn(w.xy*140.))*.95;
  if(rugL.z<.5)base=vec3(.3,.05,.06);gloss=.03;}          // wing rooms (fix-school-2): the carpets (until the pack is there: plain red)
 else if(k==76){int p=int(uv.x+.5);base=p==0?vec3(.42,.44,.5):p==1?mix(vec3(.18,.32,.25),vec3(.36,.2,.4),vn(w.xz*60.)):p==2?vec3(.55,.25,.22):vec3(.22,.23,.27);gloss=p==1?.6:.1;}`;
