'use strict';
// The 13th Sign: Altair lounge walking demo. One file of WebGL 2, no libraries.
const DATA=window.DATA,testing=location.search.includes('test');
const cv=document.getElementById('scene'),gl=cv.getContext('webgl2',{antialias:true,alpha:false,preserveDrawingBuffer:testing});
// "flat" values taken from a triangle's first corner: with the usual last corner WebKit on a Mac rewrites and keeps every index list it draws (the school took 8 GB instead of 2.4, and was shut down at 8)
{const e=gl&&gl.getExtension('WEBGL_provoking_vertex');if(e)e.provokingVertexWEBGL(e.FIRST_VERTEX_CONVENTION_WEBGL)}
const {sin,cos,min,max,abs,PI,hypot,atan2,exp,floor,sqrt,random}=Math;
const W=3.6,HW=W/2,LEN=40,HT=2.75,SC=1.088,NL=13;
const clamp=(x,a,b)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
function mmul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o}
function persp(fov,asp,n,f){const t=1/Math.tan(fov/2);return new Float32Array([t/asp,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0])}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=a=>{const l=hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]};
function look(e,c){const z=norm(sub(e,c)),x=norm(cross([0,0,1],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])}
function program(v,f){const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const sh=gl.createShader(t);gl.shaderSource(sh,'#version 300 es\nprecision highp float;precision highp int;\n#define NL '+NL+'\n'+SCENE_GLSL+s);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));gl.attachShader(p,sh)}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const k=gl.getActiveUniform(p,i).name.replace('[0]','');u[k]=gl.getUniformLocation(p,k)}return {p,u}}

// ---------- layout ----------
// ALTAIR, a lounge in Port Aurelia. A dark vestibule (y<0, heavy doors at its far end) opens into one long room (y 0 to 22).
// Right of the walkway: the bar, a glass-topped case of lit glass-plate stacks standing on a black mirror, and behind it the back bar,
// two cobalt-washed recesses in a black wall. Left: four booths. Far end (y>17.5): a raised lounge in front of a wall of smoked mirror.
const RX=4.5,RY=22,VX=1.4,VY=-4.6,VH=2.6,ML=-2.6,MR=3.6,LY=17.5,PZ=.3;   // half width, length, vestibule, main-room side planes, lounge
const BF=1.75,BK=2.7,B0=2.95,B1=14.55,ZB=.8,ZT=1.09;                         // counter: front, back, ends, mirror base, glass top
const CF=3.45,SF=3.72,SBK=4.15,RW=4.4,RZ0=.95,RZ1=2.35,ZS=1.3,RECS=[[3.3,8.3],[9.2,14.2]];   // back bar: cabinet front, shelf, rear wall, recess
const BOOTHS=[3.35,6.95,10.55,14.15],BHW=1.4,BH=2.25,WIN=[17.95,21.86,PZ+.14,2.5];
const START={x:0,y:-3.3,h:0},GOALS=[{x:.72,y:6.0,r:.95,text:"Find Vera's friends at the bar"},{x:.74,y:11.3,r:.65,text:'Meet Aria'},{...START,r:1.05,text:'Leave with Aria'}];let GOAL=GOALS[0],stage=0;
const NS=12,NC=33,PO=[-4.6,-4.7],PS=[9.2,26.8];
const doors=[],lamps=[],glows=[],moons=[],segs=[],pins=[];
const WARM=[1,.78,.5],COOL=[.42,.55,1],COBALT=[.09,.22,1],ICE=[.55,.7,1];
const lamp=(p,i,c,g,fl=.03)=>{const l={p,i,c,fl};lamps.push(l);if(g)glows.push({p:g.p,r:g.r,c:g.c||c});return l};
function moon(x,y,ux,uy,vx,vy){const d=ux*vy-vx*uy;moons.push({o:[x,y,0,0],a:[vy/d,-vx/d,-uy/d,ux/d]})}
moon(900,900,1,0,0,1);   // the engine wants at least one moonlight patch; this one is far outside
// a strip light from a to b: strength, colour, how fast it fades, and optionally a knife edge [x,z,side] that shadows it
const seg=(a,b,i,c,k=.5,occ)=>segs.push({a,b,i,c,k,occ:occ?[...occ,1]:[0,0,0,0]});
let seed=1306;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},rr=(a,b)=>a+(b-a)*rnd();
const fx=v=>v.toFixed(3);
const SCENE_GLSL=`#define NM ${moons.length}\n#define NS ${NS}\n#define NC ${NC}\n#define HT ${fx(HT)}\n#define WF ${fx(MR)}\n#define CF ${fx(CF)}\n#define SF ${fx(SF)}\n#define RZ0 ${fx(RZ0)}\n#define RZ1 ${fx(RZ1)}\n#define ZS ${fx(ZS)}
#define R0A ${fx(RECS[0][0])}\n#define R0B ${fx(RECS[0][1])}\n#define R1A ${fx(RECS[1][0])}\n#define R1B ${fx(RECS[1][1])}\nconst vec2 PO=vec2(${PO}),PS=vec2(${PS});uniform vec3 MD;\n#define COB (vec3(.07,.2,1.)+MD.x*vec3(.04,-.075,0.))\nconst vec3 AMB=vec3(.010,.014,.030);\n`;

// ---------- geometry ----------
// three lists: solid things, the polished floor (drawn apart so it can show the room upside down), and glass (drawn last, blended)
const GO=[],GM=[],GF=[],GG=[];let G=GO;const into=(a,f)=>{const o=G;G=a;f();G=o};
function quad(a,b,c,d,m,uv){const n=norm(cross(sub(b,a),sub(d,a)));uv=uv||[0,0,1,1];const U=[[uv[0],uv[3]],[uv[2],uv[3]],[uv[2],uv[1]],[uv[0],uv[1]]],P=[a,b,c,d];for(const i of [0,1,2,0,2,3])G.push(...P[i],...n,...U[i],m)}
function box(xa,ya,za,xb,yb,zb,m){const x0=min(xa,xb),x1=max(xa,xb),y0=min(ya,yb),y1=max(ya,yb),z0=min(za,zb),z1=max(za,zb),p=(x,y,z)=>[x,y,z];
 quad(p(x0,y0,z0),p(x1,y0,z0),p(x1,y0,z1),p(x0,y0,z1),m);quad(p(x1,y1,z0),p(x0,y1,z0),p(x0,y1,z1),p(x1,y1,z1),m);
 quad(p(x0,y1,z0),p(x0,y0,z0),p(x0,y0,z1),p(x0,y1,z1),m);quad(p(x1,y0,z0),p(x1,y1,z0),p(x1,y1,z1),p(x1,y0,z1),m);
 quad(p(x0,y0,z1),p(x1,y0,z1),p(x1,y1,z1),p(x0,y1,z1),m);quad(p(x0,y1,z0),p(x1,y1,z0),p(x1,y0,z0),p(x0,y0,z0),m)}
const cell=i=>[(i%4)/4,floor(i/4)/4,(i%4+1)/4,floor(i/4)/4+.25];
function px(x,dir,y0,y1,z0,z1,m,uv){const [a,b]=dir>0?[min(y0,y1),max(y0,y1)]:[max(y0,y1),min(y0,y1)];quad([x,a,z0],[x,b,z0],[x,b,z1],[x,a,z1],m,uv)}
function py(y,dir,x0,x1,z0,z1,m,uv){const [a,b]=dir<0?[min(x0,x1),max(x0,x1)]:[max(x0,x1),min(x0,x1)];quad([a,y,z0],[b,y,z0],[b,y,z1],[a,y,z1],m,uv)}
function pz(z,x0,y0,x1,y1,m,uv){quad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],m,uv)}
// faces that carry their own 0..1 coordinates (from a, the bottom left) plus two small whole numbers s and t for the shader
function fquad(a,b,c,d,m,s=0,t=0){const n=norm(cross(sub(b,a),sub(d,a))),U=[[0,0],[1,0],[1,1],[0,1]],P=[a,b,c,d];for(const i of [0,1,2,0,2,3])G.push(...P[i],...n,U[i][0]+4*s+1,U[i][1]+4*t+1,m)}
const fpz=(z,x0,y0,x1,y1,m,s,t)=>fquad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],m,s,t);
const fpx=(x,y0,y1,z0,z1,m,s,t)=>fquad([x,y0,z0],[x,y1,z0],[x,y1,z1],[x,y0,z1],m,s,t);
const fpy=(y,x0,x1,z0,z1,m,s,t)=>fquad([x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],m,s,t);
// a box turned by ang about the vertical: centre, bottom, top, half sizes
function obox(cx,cy,z0,z1,hx,hy,ang,m,s,t,under=1){const ca=cos(ang),sa=sin(ang),P=(u,v,z)=>[cx+u*ca-v*sa,cy+u*sa+v*ca,z];
 const c=[P(-hx,-hy,z0),P(hx,-hy,z0),P(hx,hy,z0),P(-hx,hy,z0),P(-hx,-hy,z1),P(hx,-hy,z1),P(hx,hy,z1),P(-hx,hy,z1)];
 for(const [i,j] of [[0,1],[1,2],[2,3],[3,0]])fquad(c[i],c[j],c[j+4],c[i+4],m,s,t);fquad(c[4],c[5],c[6],c[7],m,s,t);if(under)fquad(c[3],c[2],c[1],c[0],m,s,t)}
const fbox=(x0,y0,z0,x1,y1,z1,m,s,t)=>obox((x0+x1)/2,(y0+y1)/2,z0,z1,(x1-x0)/2,(y1-y0)/2,0,m,s,t);
// a turned shape (bottle, glass, stool post): the profile is a list of [radius, height]; smooth all round
function lathe(cx,cy,z0,prof,n,m,s=0,t=0){const h0=prof[0][1],tot=prof[prof.length-1][1]-h0||1;
 for(let i=0;i<prof.length-1;i++){const [ra,ha]=prof[i],[rb,hb]=prof[i+1],l=hypot(rb-ra,hb-ha)||1,nr=(hb-ha)/l,nz=-(rb-ra)/l;
  const V=(j,r,hh)=>{const a=j/n*2*PI;G.push(cx+cos(a)*r,cy+sin(a)*r,z0+hh,cos(a)*nr,sin(a)*nr,nz,4*s+1+j/n,4*t+1+(hh-h0)/tot,m)};
  for(let j=0;j<n;j++){V(j,ra,ha);V(j+1,ra,ha);V(j+1,rb,hb);V(j,ra,ha);V(j+1,rb,hb);V(j,rb,hb)}}}
// a thin square bar from a to b lying in a plane of constant x
function beam(a,b,w,m,s,t){const d=norm(sub(b,a)),v=cross(d,[1,0,0]),o=(p,i,j)=>[p[0]+i*w,p[1]+v[1]*j*w,p[2]+v[2]*j*w];
 for(const [i0,j0,i1,j1] of [[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]])fquad(o(a,i0,j0),o(a,i1,j1),o(b,i1,j1),o(b,i0,j0),m,s,t)}

// a cushion: a box with every edge and corner rounded off (radius r), smooth all round, the top a little crowned
function rbox(x0,y0,z0,x1,y1,z1,r,m,q={}){const hx=(x1-x0)/2,hy=(y1-y0)/2,hz=(z1-z0)/2,cx=(x0+x1)/2,cy=(y0+y1)/2,cz=(z0+z1)/2,H=[hx,hy,hz],cr=q.crown||0,s=q.s||0;r=min(r,hx,hy,hz);
 const ax=h=>{const a=[-h,-h+.3*r,-h+r];if(cr&&h-r>.02)a.push(0);a.push(h-r,h-.3*r,h);return a.filter((v,i)=>!i||v>a[i-1]+1e-5)};
 const V=p=>{const c=p.map((v,i)=>clamp(v,-(H[i]-r),H[i]-r)),d=norm(sub(p,c)),o=[c[0]+d[0]*r,c[1]+d[1]*r,c[2]+d[2]*r];if(cr&&d[2]>.05)o[2]+=cr*d[2]*(1-(c[0]/hx)**2)*(1-(c[1]/hy)**2);return [cx+o[0],cy+o[1],cz+o[2],...d]};
 for(let k=0;k<3;k++)for(const sg of [-1,1]){if(k===2&&sg<0&&!q.bottom)continue;const i=(k+1)%3,j=(k+2)%3,A=ax(H[i]),B=ax(H[j]);
  for(let a=0;a<A.length-1;a++)for(let b=0;b<B.length-1;b++){const P=[[A[a],B[b]],[A[a+1],B[b]],[A[a+1],B[b+1]],[A[a],B[b+1]]].map(([u,v])=>{const p=[0,0,0];p[k]=sg*H[k];p[i]=u;p[j]=v;return V(p)});
   for(const t of [0,1,2,0,2,3])G.push(...P[t],4*s+1.5,1.5,m)}}}
// a round rod from a to b, and a bead of piping run round a cushion just under its top edge
function rod(a,b,w,m,n=5,s=0){const d=norm(sub(b,a)),u=norm(cross(d,abs(d[2])<.9?[0,0,1]:[1,0,0])),v=cross(d,u),o=(p,an)=>{const c=cos(an),sn=sin(an),e=[u[0]*c+v[0]*sn,u[1]*c+v[1]*sn,u[2]*c+v[2]*sn];return [p[0]+e[0]*w,p[1]+e[1]*w,p[2]+e[2]*w,...e]};
 for(let j=0;j<n;j++){const a0=j/n*2*PI,a1=(j+1)/n*2*PI,P=[o(a,a0),o(a,a1),o(b,a1),o(b,a0)];for(const t of [0,1,2,0,2,3])G.push(...P[t],4*s+1.5,1.5,m)}}
function piping(x0,y0,x1,y1,z,r,m){const hx=(x1-x0)/2,hy=(y1-y0)/2,cx=(x0+x1)/2,cy=(y0+y1)/2,pts=[];r=min(r,hx,hy);for(let c=0;c<4;c++)for(let i=0;i<=3;i++){const a=(c+i/3)*PI/2;pts.push([cx+[1,-1,-1,1][c]*(hx-r)+cos(a)*r,cy+[1,1,-1,-1][c]*(hy-r)+sin(a)*r,z])}
 pts.forEach((p,i)=>rod(p,pts[(i+1)%pts.length],.0045,m,4,1))}
// one upholstered cushion with its piping
function cushion(x0,y0,z0,x1,y1,z1,r=.05,crown=.012){rbox(x0,y0,z0,x1,y1,z1,r,65,{crown});const rr_=min(r,(z1-z0)/2);piping(x0+.29*rr_,y0+.29*rr_,x1-.29*rr_,y1-.29*rr_,z1-.29*rr_,max(.01,min(r,(x1-x0)/2,(y1-y0)/2)-.29*rr_),65)}
// a steel leg
const leg=(x,y,z,hh=.1,r=.016)=>lathe(x,y,z,[[r*1.5,0],[r*1.5,.006],[r,.012],[r,hh]],8,38);
// ---------- seating ----------
// Upholstery is built from smooth grids: positions first, then normals averaged over every face that meets at a point.
// a grid of points -> triangles. q.closed joins each row end to start; q.split(i,j) picks the diagonal; q.to is a point the surface faces
// (without it the surface is taken as a closed body and faces away from its inside)
function seat_grid(P,m,s=0,q={}){const R=P.length,C=P[0].length,T=[],N=new Map,key=p=>Math.round(p[0]*2e4)+','+Math.round(p[1]*2e4)+','+Math.round(p[2]*2e4);
 let sg=0,cx=0,cy=0,cz=1e9;for(const r of P)for(const p of r){cx+=p[0]/R/C;cy+=p[1]/R/C;cz=min(cz,p[2])}
 const tri=(a,b,c)=>{const n=cross(sub(b,a),sub(c,a)),l=hypot(...n);if(l<1e-9)return;T.push([a,b,c]);const o=q.to||[cx,cy,cz],w=q.to?1:-1;sg+=w*(n[0]*(o[0]-a[0])+n[1]*(o[1]-a[1])+n[2]*(o[2]-a[2]));
  const V=[a,b,c];for(let i=0;i<3;i++){const e=sub(V[(i+1)%3],V[i]),f=sub(V[(i+2)%3],V[i]),g=Math.acos(clamp((e[0]*f[0]+e[1]*f[1]+e[2]*f[2])/(hypot(...e)*hypot(...f)),-1,1))/l,k=key(V[i]),t=N.get(k);if(t){t[0]+=n[0]*g;t[1]+=n[1]*g;t[2]+=n[2]*g}else N.set(k,[n[0]*g,n[1]*g,n[2]*g])}};
 for(let i=0;i<R-1;i++)for(let j=0;j<(q.closed?C:C-1);j++){const a=P[i][j],b=P[i][(j+1)%C],c=P[i+1][(j+1)%C],d=P[i+1][j];if(q.split&&q.split(i,j)){tri(a,b,d);tri(b,c,d)}else{tri(a,b,c);tri(a,c,d)}}
 const f=sg<0?-1:1;for(const t of T)for(const p of f<0?[t[0],t[2],t[1]]:t){const n=N.get(key(p)),l=f/(hypot(...n)||1);G.push(p[0],p[1],p[2],n[0]*l,n[1]*l,n[2]*l,4*s+1.5,1.5,m)}}
// a tube of radius r through a list of points; loop joins the ends, otherwise they are closed
function seat_tube(pts,r,m,n=5,s=0,loop=0){const L=pts.length,rows=[];let u=null;
 for(let i=0;i<L;i++){const a=pts[loop?(i+L-1)%L:max(0,i-1)],b=pts[loop?(i+1)%L:min(L-1,i+1)],d=norm(sub(b,a)),e=u||(abs(d[2])<.8?[0,0,1]:[1,0,0]),k=e[0]*d[0]+e[1]*d[1]+e[2]*d[2];u=norm([e[0]-d[0]*k,e[1]-d[1]*k,e[2]-d[2]*k]);const v=cross(d,u),row=[];
  for(let j=0;j<n;j++){const t=(j+.5)/n*2*PI,c=cos(t)*r,w=sin(t)*r;row.push([pts[i][0]+u[0]*c+v[0]*w,pts[i][1]+u[1]*c+v[1]*w,pts[i][2]+u[2]*c+v[2]*w])}rows.push(row)}
 if(loop)rows.push(rows[0]);else{rows.unshift(rows[0].map(()=>pts[0]));rows.push(rows[1].map(()=>pts[L-1]))}seat_grid(rows,m,s,{closed:1})}
// a turned shape, smooth along the profile as well as round it
function seat_turn(cx,cy,z0,prof,n,m){seat_grid(prof.map(([r,z])=>Array.from({length:n},(_,j)=>[cx+cos(j/n*2*PI)*r,cy+sin(j/n*2*PI)*r,z0+z])),m,0,{closed:1})}
// a pad with rounded corners (radius rc, nc steps) on the plan s0..s1 by d0..d1, carried into the room by map(s,d)->[x,y].
// rc may be [radius at d1, radius at d0]. prof is a list of [inset from the edge, height] from the bottom up; q.close carries the top on to its middle, q.sink(s,d) lowers it there,
// q.pipe=[inset,height,radius] lays a bead of piping round it; q.open leaves out the edge at d1 (against a wall); ns,nd: steps along the edges
function seat_pad(map,s0,s1,d0,d1,rc,prof,m,q={}){const cs=(s0+s1)/2,cd=(d0+d1)/2,hs=(s1-s0)/2,hd=(d1-d0)/2,C2=Array.isArray(rc)?rc:[rc,rc],nc=q.nc||3,ns=q.ns||1,nd=q.nd||1;
 const ring=i=>{const a=max(0,hs-i),b=max(0,hd-i),rs=C2.map(c=>min(max(c-i,0),a,b)),o=[],K=[[-1,1,PI/2],[-1,-1,PI],[1,-1,1.5*PI],[1,1,0]];
  K.forEach(([u,v,t0],k)=>{const r=rs[v>0?0:1];for(let j=0;j<=nc;j++){const t=t0+j/nc*PI/2;o.push([cs+u*(a-r)+cos(t)*r,cd+v*(b-r)+sin(t)*r])}
   if(k===3&&q.open)return;const n=k%2?ns:nd,e=K[(k+1)%4],r2=rs[e[1]>0?0:1],A=o[o.length-1],B=[cs+e[0]*(a-r2)+cos(e[2])*r2,cd+e[1]*(b-r2)+sin(e[2])*r2];for(let j=1;j<n;j++)o.push([A[0]+(B[0]-A[0])*j/n,A[1]+(B[1]-A[1])*j/n])});return o};
 const pr=prof.slice(),e=pr[pr.length-1];if(q.close){const w=min(hs,hd),c=q.close;for(const t of [.3,.65,1])pr.push([e[0]+(w-e[0])*t,e[1]+c*(1-(1-t)**2)])}
 const put=(i,z,k)=>ring(i).map(([s,d])=>[...map(s,d),z-(q.sink&&k?k*q.sink(s,d):0)]);
 seat_grid(pr.map(([i,z],k)=>put(i,z,k<prof.length-2?0:k<prof.length?.35:1)),m,q.s||0,{closed:!q.open});
 if(q.pipe){const [i,z,r,pm]=q.pipe;seat_tube(put(i,z,0),r,pm||65,4,0,!q.open)}}
// the plan of a U: the back runs along p, the sides along q, with corners of radius rc. (s,d) -> (p,q): s runs round the U from its middle,
// true to length at distance D from the inner line, d is the distance out from that line. T is half the whole length
function seat_u(hw,depth,rc,D,place){const a=hw-rc,A=PI/2*(rc+D),L=depth-rc,T=a+A+L,f=(s,d)=>{const g=s<0?-1:1,t=abs(s);let p,q;if(t<=a){p=t;q=-d}else if(t<a+A){const h=(t-a)/(rc+D);p=a+(rc+d)*sin(h);q=rc-(rc+d)*cos(h)}else{p=hw+d;q=rc+t-a-A}return place(g*p,q)};
 f.T=T;f.a=a;f.b=a+A;
 f.steps=(s0,s1,n,c=1)=>{const o=[s0];for(const [x,y,k] of [[-T,-a-A,1],[-a-A,-a,n],[-a,a,c],[a,a+A,n],[a+A,T,1]]){const u=max(x,s0),v=min(y,s1);if(v-u>1e-4)for(let i=1;i<=k;i++)o.push(u+(v-u)*i/k)}return o};return f}
function seat_ease(a,b,x){const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
// the box edge of a seat cushion between heights a and b: soft corners, the side a little full
function seat_edge(a,b){const h=b-a;return [[.016,a],[.004,a+.1*h],[0,a+.32*h],[0,a+.62*h],[.006,a+.8*h],[.017,a+.9*h],[.034,a+.95*h]]}

// bar stool at (x,y), the guest facing +x
function seatStool(x,y){const at=(s,d)=>[x+s,y+d],n=24;
 seat_turn(x,y,0,[[.205,0],[.207,.005],[.203,.011],[.16,.017],[.09,.026],[.045,.045],[.027,.085],[.0215,.16],[.0215,.5],[.0215,.655],[.034,.685],[.06,.7]],n,38);
 {const P=[];for(let i=0;i<n;i++)P.push([x+cos(i/n*2*PI)*.163,y+sin(i/n*2*PI)*.163,.3]);seat_tube(P,.0085,38,5,0,1);for(const a of [PI/3,PI,-PI/3])rod([x+cos(a)*.018,y+sin(a)*.018,.3],[x+cos(a)*.16,y+sin(a)*.16,.3],.0055,38,5)}
 seat_turn(x,y,0,[[0,.694],[.15,.694],[.168,.7],[.17,.712]],n,64);
 seat_pad(at,-.192,.192,-.192,.192,.192,[[.02,.708],[.005,.714],[0,.73],[.001,.747],[.009,.763],[.024,.774],[.045,.78]],65,{nc:7,close:.012,pipe:[.004,.764,.0066],sink:(s,d)=>.008*exp(-(s*s+d*d)/.012)});
 // the back: a padded band bent round the rear of the seat, held by two flat steel arms
 const B=(t,r)=>[x-cos(t)*r,y+sin(t)*r],W=1.12,rows=[],top=t=>1.035-.05*(t/W)**2;
 for(const f of [-.99,-.95,-.82,-.6,-.35,-.1,.1,.35,.6,.82,.95,.99]){const t=f*W,k=sqrt(max(0,1-max(0,(abs(f)-.82)/.18)**2)),z1=top(t),z0=.865,zc=(z0+z1)/2,row=[];
  for(const [r,h] of [[.182,-.72],[.178,-.3],[.180,.25],[.186,.72],[.195,.93],[.207,1],[.219,.93],[.224,.7],[.224,0],[.222,-.72],[.216,-.94],[.203,-1],[.189,-.93]])row.push([...B(t,.203+(r-.203)*k),zc+h*(z1-zc)*(.55+.45*k)]);rows.push(row)}
 for(const e of [0,1]){const r=rows[e*(rows.length-1)],p=[0,1,2].map(i=>(min(...r.map(v=>v[i]))+max(...r.map(v=>v[i])))/2),o=r.map(()=>p);e?rows.push(o):rows.unshift(o)}
 seat_grid(rows,65,0,{closed:1});
 for(const g of [-1,1]){const t=g*.5,P=[[.1,.7],[.165,.7],[.192,.705],[.207,.722],[.211,.75],[.209,.82],[.205,.9]].map(([r,z])=>[...B(t,r),z]);seat_tube(P,.0075,38,6)}}

// booth: a U-shaped banquette in the recess round yc
function seatBooth(yc){const pl=(p,q)=>[-3.7+q,yc+p],M=seat_u(.62,.78,.42,.35,pl),K=seat_u(.62,.78,.42,.58,pl),T=M.T;
 // plinth set back in shadow, a steel hairline, the upholstered base
 seat_pad(M,-T+.07,T-.07,.09,.76,.04,[[0,0],[0,.088]],29,{open:1,ns:22,nc:2});
 seat_pad(M,-T+.012,T-.012,.04,.77,.06,[[.012,.077],[.002,.08],[.002,.095],[.012,.099]],38,{open:1,ns:22,nc:3});
 seat_pad(M,-T+.008,T-.008,.03,.77,.06,[[.02,.098],[.005,.104],[0,.125],[-.002,.2],[0,.27],[.012,.292],[.07,.295]],65,{open:1,ns:22,nc:3});
 // five seat cushions that follow the curve
 const c=[-T,-1.06,-.36,.36,1.06,T];for(let i=0;i<5;i++){const a=c[i]+(i?.002:0),b=c[i+1]-(i<4?.002:0),m=(a+b)/2;seat_pad(M,a,b,0,.61,.045,seat_edge(.297,.478),65,{ns:i===2?3:5,nd:2,close:.014,pipe:[.0055,.4575,.0075],sink:(s,d)=>.013*exp(-(((s-m)/.2)**2)-((d-.28)/.17)**2)})}
 // the back: upright channels, then a smooth roll along the top with piping in the seam
 const E=K.T-.085,n=27,S=[];for(let i=0;i<n;i++)for(const f of [0,.07,.24,.5,.76,.93])S.push([(-1+2*(i+f)/n)*E,sqrt(1-(2*f-1)**2)]);S.push([E,0]);
 seat_grid([[.43,.590,.6],[.5,.584,1],[.64,.584,1],[.8,.598,1],[.91,.612,.95],[.945,.63,.5]].map(([z,d,k])=>S.map(([s,b])=>[...K(s,d+.012-.034*b*k),z])),65,0,{to:[-3,yc,.9]});
 const St=K.steps(-E-.03,E+.03,13);
 seat_grid(St.map(s=>Array.from({length:10},(_,j)=>{const t=j/10*2*PI;return [...K(s,.69+cos(t)*.073),.985+sin(t)*.055]})),65,0,{closed:1});
 seat_tube(St.map(s=>[...K(s,.619),.944]),.0075,65,4);
 for(const g of [-1,1]){const u=g*K.T,v=g*(K.T-.1);seat_pad(K,min(u,v),max(u,v),.565,.772,.045,[[0,.28],[0,.6],[0,.985],[.005,1.01],[.016,1.03],[.032,1.039]],65,{close:.006,pipe:[.003,1.015,.007]})}
 // a dark ledge closes the corner between the round back and the square recess
 const L=K.steps(-K.T+.03,K.T-.03,8),out=s=>{const t=abs(s),g=s<0?-1:1;if(t<=K.a)return pl(s,-.798);if(t>=K.b)return pl(g*1.398,.42+t-K.b);const h=(t-K.a)/1,k=min(1.198/max(sin(h),1e-6),1.218/max(cos(h),1e-6));return pl(g*(.2+k*sin(h)),.42-k*cos(h))};
 seat_grid([L.map(s=>[...K(s,.7),.998]),L.map(s=>[...out(s),.998])],64,0,{to:[-3.7,yc,3]})}

// back and arms in one piece, w thick, standing on zb round the U: rolled over the top at height H(s), each arm closed in a round nose R long
function seat_wrap(U,w,zb,H,R,St){const T=U.T,c=w/2,ends=[.38,.7,.92,1],sec=(t,k,e)=>{const h=H(t)-(1-k)*.03,q=min(.055,w*.5),o=[[.016,zb],[.004,zb+.1*(h-q-zb)],[-.002,zb+.45*(h-q-zb)],[0,h-q]];
  for(const a of [.8,.55,.3]){o.push([c-c*cos((1-a)*PI/2)**.9,h-q+q*sin((1-a)*PI/2)])}o.push([c,h]);for(const a of [.3,.55,.8])o.push([c+c*cos((1-a)*PI/2)**.9,h-q+q*sin((1-a)*PI/2)]);
  o.push([w,h-q],[w+.002,zb+.45*(h-q-zb)],[w-.004,zb+.1*(h-q-zb)],[w-.016,zb]);return o.map(([d,y])=>[...U(t+e,c+(d-c)*k),y])},rows=[];
 for(const f of ends.slice().reverse())rows.push(sec(-T+R,sqrt(1-f*f),-f*R));for(const t of St)rows.push(sec(t,1,0));for(const f of ends)rows.push(sec(T-R,sqrt(1-f*f),f*R));seat_grid(rows,65,0,{closed:1})}

// lounge sofa: a button-tufted back that sweeps down into the arms, five cushions on a bowed front, steel sled legs
function seatSofa(s){const cx=s*2.35,z=PZ,yb=21.76,pl=(p,q)=>[cx+p,yb-q],U=seat_u(1.3,.61,.24,0,pl),T=U.T,F=(p,d)=>[cx+p,21.082+.034*(p/1.3)**2*(1-d/.87)+d];
 const H=t=>z+.84-.19*seat_ease(.45,T-.12,abs(t)),zb=z+.3;
 // the base carries everything: a full footprint with rounded ends
 seat_pad(F,-1.497,1.497,.012,.87,[.42,.09],[[.03,z+.125],[.008,z+.132],[0,z+.155],[-.002,z+.21],[.002,z+.262],[.012,z+.286],[.03,z+.297],[.27,z+.299]],65,{ns:8,nc:6,pipe:[.0045,z+.2945,.0068]});
 for(let i=-2;i<3;i++){const a=i===-2?-1.294:i*.5-.2485,b=i===2?1.294:i*.5+.2485,m=i*.5;seat_pad(F,a,b,0,.665,.045,seat_edge(zb,z+.482),65,{ns:2,nd:2,close:.016,pipe:[.0055,z+.461,.0075],sink:(p,d)=>.014*exp(-(((p-m)/.15)**2)-((d-.3)/.17)**2)})}
 const R=.085;seat_wrap(U,.195,zb,H,R,U.steps(-T+R,T-R,9,16));
 // the tufted inside: diamonds drawn in by two staggered rows of buttons
 const n=6,nw=15,E=T-.1,w=2*E/nw,J=9,zt=t=>H(t)-.062,at=(i,j,o)=>{const t=-E+i*w/n;return [...U(t,o),z+.43+(zt(t)-z-.43)*j/J]},A=[];
 for(let j=0;j<=J;j++){const r=[];for(let i=0;i<=nw*n;i++){const t=-E+i*w/n,f=(abs(sin(PI*(i+j)/n))*abs(sin(PI*(i-j)/n)))**.5*((zt(t)-z-.43)/.35)**1.5,e=min(i,nw*n-i)/9;r.push(at(i,j,j===J||!e?-.002:-.009-.033*f*min(1,e)))}A.push(r)}
 seat_grid(A,65,0,{to:[cx,20.5,z+1],split:(j,i)=>(i+j+1)%n===0});
 for(let j=3;j<J;j+=3)for(let i=0;i<=nw*n;i++)if((i+j)%n===0&&(i-j)%n===0&&i>5&&i<nw*n-5){const o=at(i,j,-.009),q=at(i,j,-.018),C=[[.011,0],[.0085,.6],[0,1]].map(([r,k])=>Array.from({length:6},(_,h)=>{const a=h/6*2*PI,t=-E+i*w/n,[x1,y1]=U(t+cos(a)*r,-.009-.01*k);return [x1,y1,o[2]+sin(a)*r]}));seat_grid(C,65,1,{closed:1,to:[2*q[0]-o[0],2*q[1]-o[1],o[2]]})}
 seat_tube(U.steps(-E,E,9,16).map(t=>[...U(t,-.004),zt(t)+.002]),.0075,65,4);
 // sled legs, and a dark rail behind the light line
 for(const p of [-1.12,0,1.12])seat_tube([[21.26,.15],[21.2,.03],[21.205,.016],[21.222,.011],[21.79,.011],[21.807,.016],[21.812,.03],[21.77,.15]].map(([y,h])=>[cx+p,y,z+h]),.011,38,6);
 box(cx-1.4,21.172,z+.02,cx+1.4,21.2,z+.055,29)}

// lounge chair at x: a tub with a channelled inside on a steel swivel foot, facing +y
function seatChair(x){const y=19.24,z=PZ,pl=(p,q)=>[x+p,y+q],U=seat_u(.283,.53,.282,0,(p,q)=>[x+p,18.992+q]),T=U.T,H=t=>z+.73-.16*seat_ease(.16,T-.08,abs(t)),zb=z+.262;
 seat_turn(x,y,z,[[.225,0],[.227,.005],[.223,.011],[.17,.017],[.085,.028],[.042,.05],[.03,.09],[.03,.14],[.06,.158],[.13,.162]],22,38);
 seat_pad(pl,-.372,.372,-.339,.305,[.08,.355],[[.17,z+.155],[.09,z+.162],[.035,z+.182],[.008,z+.212],[0,z+.24],[.005,z+.256],[.014,zb],[.13,zb+.002]],65,{nc:7,pipe:[.006,z+.259,.0045,38]});
 seat_pad(pl,-.277,.277,-.25,.335,[.05,.25],seat_edge(zb,z+.446),65,{nc:5,close:.018,pipe:[.0055,z+.428,.0072],sink:(p,q)=>.015*exp(-((p/.15)**2)-((q-.02)/.15)**2)});
 const R=.05;seat_wrap(U,.088,zb,H,R,U.steps(-T+R,T-R,9,1));
 const N=15,E=T-.06,S=[];for(let i=0;i<N;i++)for(const f of [0,.08,.28,.5,.72,.92])S.push([(-1+2*(i+f)/N)*E,sqrt(1-(2*f-1)**2)]);S.push([E,0]);
 const zt=t=>H(t)-.05;seat_grid([[0,.6],[.35,1],[.75,1],[1,.4]].map(([f,k])=>S.map(([t,b])=>[...U(t,.003-.026*b*k),z+.38+(zt(t)-z-.38)*f])),65,0,{to:[x,y+.1,z+.9]});
 seat_tube(U.steps(-E,E,9,1).map(t=>[...U(t,-.003),zt(t)+.002]),.007,65,4)}

// ---------- the shell ----------
pz(HT,ML,0,MR,LY,43);pz(HT,-RX,LY,RX,RY,43);pz(VH,-VX,VY,VX,0,43);
into(GF,()=>{pz(0,ML,0,MR,LY,41);pz(0,-VX,VY,VX,0,41);for(const yc of BOOTHS)pz(0,-RX,yc-BHW,ML,yc+BHW,41)});
// vestibule: lacquer walls, a line of light along the foot of each, the name on the left, and the doors behind you
px(-VX,1,VY,0,0,VH,31);px(VX,-1,VY,0,0,VH,31);py(VY,1,-VX,VX,0,VH,31);
for(const s of [-1,1]){px(s*(VX-.004),-s,VY+.2,-.3,.05,.066,39);seg([s*(VX-.05),VY+.3,.06],[s*(VX-.05),-.5,.06],1.0,[.16,.34,1],1.1);px(s*(VX-.006),-s,VY+.2,-.3,VH-.075,VH-.05,39);
 // the same doors as on the street side: light escaping round the two leaves, tinted panels at the top, kick plates, long round pulls
 box(s*.008,VY+.05,.012,s*1.065,VY+.09,2.46,59);box(s*.1,VY+.09,.02,s*1.0,VY+.096,.3,38);fpy(VY+.0935,s*.04,s*1.03,2.26,2.43,33);
 box(s*1.08,VY,0,s*1.19,VY+.12,2.58,38);rod([s*.13,VY+.17,.95],[s*.13,VY+.17,2.1],.02,38,12);for(const z of [1.05,2.0])rod([s*.13,VY+.09,z],[s*.13,VY+.17,z],.012,38,8)}
py(VY+.03,1,-1.08,1.08,.0,2.472,39);box(-1.19,VY,2.472,1.19,VY+.12,2.58,38);
px(-VX+.012,1,-2.9,-1.3,1.42,1.82,11,[.5,.5,1,.75]);px(VX-.012,-1,-3.3,-2.94,1.42,1.78,11,[.75,.75,1,1]);
pins.push([0,-3.7,1.5,VH],[0,-1.3,1.5,VH]);
lamp([0,-2.4,VH-.12],3.4,[.62,.72,1]);   // from the ceiling, for faces and for the lacquer
// the wall between vestibule and room, with the way through; high strip windows either side of it look onto the street
box(-VX,-.25,0,-1,-.002,VH,31);box(1,-.25,0,VX,-.002,VH,31);box(-1,-.25,2.3,1,-.002,VH,31);
py(0,1,ML,-1,0,HT,31);py(0,1,1,MR,0,HT,31);py(0,1,-1,1,2.3,HT,31);
for(const [a,b] of [[ML+.3,-1.3],[1.3,MR-.3]]){py(.012,1,a,b,2.26,2.5,47);box(a-.03,0,2.23,b+.03,.02,2.26,38);box(a-.03,0,2.5,b+.03,.02,2.53,38);box(a-.03,0,2.26,a,.02,2.5,38);box(b,0,2.26,b+.03,.02,2.5,38)}
// left side: piers and the fascia over the booths, one steel hairline the whole length
{let y=0;for(const yc of BOOTHS){px(ML,1,y,yc-BHW,0,HT,31);px(ML,1,yc-BHW,yc+BHW,BH,HT,31);y=yc+BHW}px(ML,1,y,LY,0,HT,31)}
box(ML,0,BH-.008,ML+.01,LY,BH+.008,38);
// right side: the wall the back bar is cut into
px(MR,-1,0,B0,0,HT,31);px(MR,-1,B0,RECS[0][0],RZ0,HT,31);px(MR,-1,RECS[0][1],RECS[1][0],RZ0,HT,31);px(MR,-1,RECS[1][1],B1,RZ0,HT,31);px(MR,-1,B1,LY,0,HT,31);
for(const [a,b] of RECS)px(MR,-1,a,b,RZ1,HT,31);
// far end: lounge walls, the step and the platform, the mirror wall
px(-RX,1,LY,RY,0,HT,31);px(RX,-1,LY,RY,0,HT,31);
// a long low window in the lounge's right wall: the harbour, the far shore and the bridge
{const a=WIN[0],b=WIN[1],za=WIN[2],zb=WIN[3],x=RX-.006;px(x,-1,a,b,za,zb,67);for(const [y0,y1,z0,z1] of [[a-.03,b+.03,za-.03,za],[a-.03,b+.03,zb,zb+.03],[a-.03,a,za,zb],[b,b+.03,za,zb]])box(x-.03,y0,z0,RX,y1,z1,38);for(let i=1;i<4;i++){const y=a+(b-a)*i/4;box(x-.02,y-.008,za,RX,y+.008,zb,29)}}py(LY,1,-RX,ML,0,HT,31);py(LY,1,MR,RX,0,HT,31);
box(-RX,LY,0,RX,LY+.3,.15,58);box(-RX,LY+.3,0,RX,RY,PZ,58);pz(PZ+.003,-RX+.02,LY+.52,RX-.02,RY-.02,42);
py(LY-.004,-1,ML,MR,.116,.134,39);py(LY+.296,-1,-RX,RX,.266,.284,39);seg([ML,LY-.05,.16],[MR,LY-.05,.16],.35,COBALT,1.1);
// (the wall itself is left out when the mirror's own view is drawn)
into(GM,()=>{py(RY,-1,-4.3,4.3,PZ+.12,2.5,48);py(RY,-1,-RX,-4.3,PZ,HT,31);py(RY,-1,4.3,RX,PZ,HT,31);py(RY,-1,-4.3,4.3,2.5,HT,31);py(RY,-1,-4.3,4.3,PZ,PZ+.12,29)});
for(let i=1;i<5;i++){const x=-4.3+i*1.72;box(x-.008,RY-.014,PZ+.12,x+.008,RY-.002,2.5,29)}
box(-4.3,RY-.022,2.5,4.3,RY-.002,2.512,39);seg([-4.2,RY-.1,2.46],[4.2,RY-.1,2.46],.42,COBALT,.9);seg([RX-.1,WIN[0]+.2,1.4],[RX-.1,WIN[1]-.2,1.4],.16,[.5,.45,.75],.5);   // the last is the city's own light coming in

// small glass blocks set proud of a wall in a loose grid; they catch the light like stars
function blocksX(x,dir,y0,y1,z0,z1,p,t,sy=.34,sz=.24){for(let y=y0;y<y1;y+=sy)for(let z=z0;z<z1;z+=sz)if(rnd()<p){const yy=y+rr(-.1,.1),zz=z+rr(-.07,.07),r=rr(.024,.033),d=rr(.035,.06);fbox(min(x,x+dir*d),yy-r*1.15,zz-r*.8,max(x,x+dir*d),yy+r*1.15,zz+r*.8,54,floor(rr(3,16)),t)}}
function blocksY(y,dir,x0,x1,z0,z1,p,t,sx=.34,sz=.24){for(let x=x0;x<x1;x+=sx)for(let z=z0;z<z1;z+=sz)if(rnd()<p){const xx=x+rr(-.1,.1),zz=z+rr(-.07,.07),r=rr(.024,.033),d=rr(.035,.06);fbox(xx-r*1.15,min(y,y+dir*d),zz-r*.8,xx+r*1.15,max(y,y+dir*d),zz+r*.8,54,floor(rr(3,16)),t)}}

// ---------- the bar ----------
const WINE=[[.031,0],[.031,.003],[.0035,.009],[.0035,.085],[.014,.093],[.036,.125],[.04,.16],[.033,.205]],MART=[[.034,0],[.034,.003],[.0035,.009],[.0035,.1],[.06,.168]],TUMB=[[.0,0],[.031,.002],[.036,.09]];
// body: a black glass shell, hollow under the mirror base so that copies of the stacks can stand upside down below it
box(BF,B0,.1,BF+.03,B1,ZB,33);box(BK-.03,B0,.1,BK,B1,ZB,33);box(BF,B0,.1,BK,B0+.03,ZB,33);box(BF,B1-.03,.1,BK,B1,ZB,33);box(BF+.07,B0+.07,0,BK-.07,B1-.07,.1,29);
pz(ZB-.3,BF,B0,BK,B1,29);for(const [a,b,c,d] of [[BF+.03,B0,BF+.031,B1],[BK-.031,B0,BK-.03,B1]])box(a,b,ZB-.3,c,d,ZB,29);
px(BF+.068,-1,B0+.1,B1-.1,.035,.055,39);   // (fix-clubs) a cobalt line along the dark plinth under the counter's overhang; the floor's mirror shows it
box(BF-.15,B0+.4,.2,BF-.11,B1-.4,.24,73);for(let y=B0+.6;y<B1-.4;y+=1.4)box(BF-.13,y-.015,.205,BF,y+.015,.235,64);   // foot rail (fix-clubs: brushed brass, on dark brackets)
// the edge of the glass top glows the pale green of float glass seen edge on
px(BF-.02,-1,B0-.02,B1+.02,ZT-.016,ZT,62);px(BK+.02,1,B0-.02,B1+.02,ZT-.016,ZT,62);py(B0-.02,-1,BF-.02,BK+.02,ZT-.016,ZT,62);py(B1+.02,1,BF-.02,BK+.02,ZT-.016,ZT,62);
for(const y of [B0,B1])for(const x of [BF,BK])box(x-.008,y-.008,ZB,x+.008,y+.008,ZT-.016,29);
// one stack of glass plates, and its copy below the mirror
const TH=.011;
function stack(cx,cy,sx,sy,n,ang,br,z0=ZB){const s=Math.round(clamp(br,0,1)*15);for(let i=0;i<n;i++){const a=ang+rr(-.1,.1),ox=rr(-.005,.005),oy=rr(-.005,.005),top=i===n-1?1:0,za=z0+i*TH,zb=za+TH-.0007;
 obox(cx+ox,cy+oy,za,zb,sx,sy,a,34,s,top,1);obox(cx+ox,cy+oy,2*ZB-zb,2*ZB-za,sx,sy,a,34,s,2+top,1)}
 if(br>.8&&n>2&&sx>.02)glows.push({p:[cx,cy,z0+n*TH],r:max(sx,sy)*2.2+.04,c:[.13,.17,.125]});return z0+n*TH}
// (fix-clubs) one building of the model city where a stack of plates stood: a block of smoked glass as tall as the stack, its floors lit, its edges and roof
// line catching the light, and its copy below the mirror. It draws from rnd() exactly as stack() did, so everything placed after the city stays where it was.
function tower(cx,cy,sx,sy,n,ang,br,z0=ZB){for(let i=0;i<3*n;i++)rnd();const s=Math.round(clamp(br,0,1)*15),z1=z0+n*TH;ang*=.3;
 obox(cx,cy,z0,z1,sx,sy,ang,72,s,0,0);obox(cx,cy,2*ZB-z1,2*ZB-z0,sx,sy,ang,72,s,2,1);
 if(br>.8&&n>2&&sx>.02)glows.push({p:[cx,cy,z1],r:max(sx,sy)*1.5+.03,c:[.08,.1,.15]});return z1}
// the little suspension bridge of Port Aurelia, in the same glass: two towers of tiny plates, a deck of strips, hair-thin cables
const BRX=2.26,BRA=10.95,BRB=11.85,BR0=10.45,BR1=12.35,BRD=ZB+.066,BRT=ZB+.2;
{for(const ty of [BRA,BRB]){for(const dx of [-.03,.03])stack(BRX+dx,ty,.008,.011,18,0,1);for(const z of [BRD-.022,ZB+.14,BRT-.012]){obox(BRX,ty,z,z+.01,.04,.007,0,34,15,1);obox(BRX,ty,2*ZB-z-.01,2*ZB-z,.04,.007,0,34,15,3)}}
 for(let k=0;k<8;k++){const ya=BR0+(BR1-BR0)*k/8,yb=BR0+(BR1-BR0)*(k+1)/8;obox(BRX,(ya+yb)/2,BRD,BRD+.009,.026,(yb-ya)/2-.0015,0,34,13,1);obox(BRX,(ya+yb)/2,2*ZB-BRD-.009,2*ZB-BRD,.026,(yb-ya)/2-.0015,0,34,13,3)}
 for(const y of [BR0+.03,BR0+.27,BR1-.27,BR1-.03])stack(BRX,y,.024,.014,6,0,.55);
 const cz=y=>y<BRA?mix(BRD+.012,BRT,(y-BR0)/(BRA-BR0)):y>BRB?mix(BRT,BRD+.012,(y-BRB)/(BR1-BRB)):BRD+.03+(BRT-BRD-.03)*((y-(BRA+BRB)/2)/((BRB-BRA)/2))**2;
 for(const dx of [-.024,.024]){const x=BRX+dx,N=40;for(let i=0;i<N;i++){const ya=BR0+(BR1-BR0)*i/N,yb=BR0+(BR1-BR0)*(i+1)/N;beam([x,ya,cz(ya)],[x,yb,cz(yb)],.0022,51,15,0);beam([x,ya,2*ZB-cz(ya)],[x,yb,2*ZB-cz(yb)],.0022,51,15,2)}
  for(let y=BR0+.06;y<BR1-.03;y+=.06)if(cz(y)-BRD>.02){beam([x,y,BRD+.009],[x,y,cz(y)],.0011,51,9,0);beam([x,y,2*ZB-BRD-.009],[x,y,2*ZB-cz(y)],.0011,51,9,2)}}}
// the city: stacks of different plates and heights, gathered in districts, thinning toward the ends and around the bridge
{const put=[];for(let i=0;i<6000&&put.length<128;i++){const y=rr(B0+.12,B1-.12),x=rr(BF+.09,BK-.09),dn=.5+.5*sin(y*1.9+.6)*sin(y*.61+1.1);if(rnd()>.1+.9*dn*dn)continue;
  const bridge=y>BR0-.1&&y<BR1+.1,d=abs(x-BRX);if(bridge&&d<.17)continue;
  const kind=rnd(),sx=kind<.14?rr(.075,.115):kind<.42?rr(.022,.034):rr(.036,.064),sy=sx*rr(.7,1.35),r=hypot(sx,sy)+.02;if(x-r<BF+.03||x+r>BK-.03)continue;
  if(put.some(p=>hypot(p[0]-x,p[1]-y)<p[2]+r))continue;put.push([x,y,r]);
  let n=kind<.14?floor(rr(2,7)):kind<.42?(rnd()<.3?floor(rr(10,20)):floor(rr(2,7))):floor(rr(3,12));if(bridge)n=min(n,6);const b=rnd(),br=b<.34?rr(.85,1):b<.66?rr(.5,.75):rr(.16,.36),ang=rr(-.7,.7);
  const zt=tower(x,y,sx,sy,n,ang,br);if(kind>.42&&rnd()<.25&&n<9)tower(x+rr(-.012,.012),y+rr(-.012,.012),sx*.55,sy*.55,floor(rr(2,6)),(rr(-.5,.5),ang),br,zt)}}
seg([2.22,B0+.3,.98],[2.22,B1-.3,.98],.3,[.62,1,.8],1.3);
// glass: the mirror base first, then the sides of the case, then the top
into(GG,()=>{fpz(ZB,BF+.03,B0+.03,BK-.03,B1-.03,32,0,1);fpx(BF,B1,B0,ZB,ZT-.016,32,0,2);fpx(BK,B0,B1,ZB,ZT-.016,32,0,2);fpy(B0,BF,BK,ZB,ZT-.016,32,0,2);fpy(B1,BK,BF,ZB,ZT-.016,32,0,2);fpz(ZT,BF-.02,B0-.02,BK+.02,B1+.02,32,0,0);
 for(let i=0;i<GOALS.length;i++)fpz(.006,GOALS[i].x-.5,GOALS[i].y-.5,GOALS[i].x+.5,GOALS[i].y+.5,49,i,0);});
// ---------- barware: everything that stands on the back bar and on the counter ----------
// Materials: 55 clear glass (blended list), 56 bottles and solid small things. For both, t says which part is being drawn and s picks a
// variant: 55: 0 a plain whole glass, 1 foot, 2 stem, 3 bowl, 4 drink, 5 its surface, 6 light thrown on the shelf, 7 clear bottle wall, 8 ice.
// 56: 1 liquid (f.y = height / .2 m), 2 label, 3 capsule, 4 cork and wood, 5 tinted empty neck, 6 liquid surface, 8 chrome, 9 peel (s 0 lemon, 1 lime),
// 11 cut fruit, 12 napkin, 13 black rubber, 14 cherry or olive.
let bw_seed=7121;const bw_rnd=()=>{bw_seed=bw_seed+0x6D2B79F5|0;let t=Math.imul(bw_seed^bw_seed>>>15,1|bw_seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},bw_rr=(a,b)=>a+(b-a)*bw_rnd();
// cross-sections, each a function of the angle giving a point on the unit outline and its outward direction
const bw_ROUND=a=>[cos(a),sin(a),cos(a),sin(a)];
const bw_oval=k=>a=>{const c=cos(a)*k,s=sin(a),nx=cos(a)/k,l=hypot(nx,s);return [c,s,nx/l,s/l]};   // k: depth over width
const bw_square=q=>a=>{const Q=PI/4,i=Math.round(a/(2*Q)),d=a-i*2*Q,F=.62*Q,sg=d<0?-1:1;let u,v,nu,nv;   // rounded square, q the corner radius
 if(abs(d)<=F){u=1;v=d/F*(1-q);nu=1;nv=0}else{const p=(abs(d)-F)/(Q-F)*Q;u=1-q+q*cos(p);v=sg*(1-q+q*sin(p));nu=cos(p);nv=sg*sin(p)}
 const c=cos(i*2*Q),s=sin(i*2*Q);return [u*c-v*s,u*s+v*c,nu*c-nv*s,nu*s+nv*c]};
// a turned shape with normals smoothed along the profile as well as round it. Profile: [radius, height, f.y (optional)];
// o: sec cross-section, ang turn, a0/a1 part of a turn, hu height unit for f.y
function bw_turn(x,y,z,prof,n,m,s=0,t=0,o={}){const sec=o.sec||bw_ROUND,ang=o.ang||0,a0=o.a0??0,a1=o.a1??2*PI,ca=cos(ang),sa=sin(ang),N=prof.length,h0=prof[0][1],tot=prof[N-1][1]-h0||1;
 const sn=[];for(let i=0;i<N-1;i++){const dr=prof[i+1][0]-prof[i][0],dh=prof[i+1][1]-prof[i][1],l=hypot(dr,dh)||1;sn.push([dh/l,-dr/l])}
 const vn=(i,k)=>{const a=sn[i],b=sn[k];if(!b||a[0]*b[0]+a[1]*b[1]<.6)return a;const c=[a[0]+b[0],a[1]+b[1]],l=hypot(c[0],c[1])||1;return [c[0]/l,c[1]/l]};
 const ring=[];for(let j=0;j<=n;j++){const p=sec(a0+(a1-a0)*j/n);ring.push([p[0]*ca-p[1]*sa,p[0]*sa+p[1]*ca,p[2]*ca-p[3]*sa,p[2]*sa+p[3]*ca])}
 const V=(j,p,q)=>{const r=ring[j];G.push(x+r[0]*p[0],y+r[1]*p[0],z+p[1],r[2]*q[0],r[3]*q[0],q[1],4*s+1+j/n,4*t+1+(p[2]??(o.hu?(p[1]+(o.h0||0))/o.hu:(p[1]-h0)/tot)),m)};
 for(let i=0;i<N-1;i++){const p=prof[i],q=prof[i+1],np=vn(i,i-1),nq=vn(i,i+1);for(let j=0;j<n;j++){if(p[0]>1e-6){V(j,p,np);V(j+1,p,np);V(j+1,q,nq)}if(q[0]>1e-6){V(j,p,np);V(j+1,q,nq);V(j,q,nq)}}}}
// a smooth curve through the given profile points
function bw_spl(P,k=3){const o=[];for(let i=0;i<P.length-1;i++){const a=P[max(0,i-1)],b=P[i],c=P[i+1],d=P[min(P.length-1,i+2)];for(let j=0;j<k;j++){const t=j/k,f=e=>.5*(2*b[e]+(c[e]-a[e])*t+(2*a[e]-5*b[e]+4*c[e]-d[e])*t*t+(3*b[e]-a[e]-3*c[e]+d[e])*t*t*t);o.push([f(0),f(1)])}}o.push(P[P.length-1]);return o}
// draw something, then lean it: turned by an about the axis k through the point p
function bw_lean(p,k,an,fn){const T=[],out=G;into(T,fn);k=norm(k);const c=cos(an),s=sin(an),R=v=>{const d=k[0]*v[0]+k[1]*v[1]+k[2]*v[2],x=cross(k,v);return v.map((e,i)=>e*c+x[i]*s+k[i]*d*(1-c))};
 for(let i=0;i<T.length;i+=9){const a=R([T[i]-p[0],T[i+1]-p[1],T[i+2]-p[2]]),n=R([T[i+3],T[i+4],T[i+5]]);out.push(a[0]+p[0],a[1]+p[1],a[2]+p[2],...n,T[i+6],T[i+7],T[i+8])}}
// a round rod through several points (a handle, a spout)
function bw_rod(P,w,m,n,s,t){const fr=P.map((p,i)=>{const d=norm(sub(P[min(i+1,P.length-1)],P[max(i-1,0)])),u=norm(cross(d,abs(d[2])<.9?[0,0,1]:[0,1,0]));return [p,u,cross(d,u)]}),o=([p,u,v],j)=>{const a=j/n*2*PI,c=cos(a),q=sin(a),e=[0,1,2].map(i=>u[i]*c+v[i]*q);return [p[0]+e[0]*w,p[1]+e[1]*w,p[2]+e[2]*w,...e,4*s+1+j/n]};
 let U=fr[0][1];for(const f of fr){const d=cross(f[1],f[2]),k=U[0]*d[0]+U[1]*d[1]+U[2]*d[2],u=norm([U[0]-k*d[0],U[1]-k*d[1],U[2]-k*d[2]]);f[1]=u;f[2]=cross(d,u);U=u}
 for(let i=0;i<fr.length-1;i++)for(let j=0;j<n;j++){const q=[o(fr[i],j),o(fr[i],j+1),o(fr[i+1],j+1),o(fr[i+1],j)];for(const e of [0,1,2,0,2,3])G.push(...q[e],4*t+1+(i+(e>1?1:0))/(fr.length-1),m)}
 for(const [f,g] of [[fr[0],-1],[fr[fr.length-1],1]]){const d=cross(f[1],f[2]).map(v=>v*g);for(let j=0;j<n;j++)for(const e of [null,j,j+1]){const q=e===null?[...f[0]]:o(f,e).slice(0,3);G.push(...q,...d,4*s+1.5,4*t+1.5,m)}}}

// ---- bottles ----
// R radius, h1 where the shoulder starts, h2 where the neck starts, H lip, rn neck radius, sh shoulder (0 sloped, 1 round), fl level of the spirit
const bw_B={
 fine:{R:.0365,h1:.172,h2:.232,H:.322,rn:.0135,sh:.35,fl:.226,lab:[.062,.128,1.25]},      // tall, soft shoulder, long neck
 wine:{R:.0375,h1:.186,h2:.216,H:.302,rn:.0138,sh:1,fl:.21,lab:[.058,.142,1.2]},          // high round shoulder
 burg:{R:.0415,h1:.128,h2:.226,H:.298,rn:.0142,sh:0,fl:.2,lab:[.04,.112,1.2]},            // long sloping shoulder
 whisky:{R:.0385,h1:.17,h2:.208,H:.286,rn:.0155,sh:.6,fl:.192,lab:[.044,.15,1.35]},       // tall, straight, broad cap
 cognac:{R:.051,h1:.088,h2:.156,H:.246,rn:.0145,sh:.45,fl:.128,lab:[.03,.08,1.0]},        // wide and low with a long neck
 flask:{R:.062,h1:.1,h2:.168,H:.25,rn:.0145,sh:.8,fl:.142,lab:[.03,.104,.95],k:.5},       // flat oval flask
 decant:{R:.043,h1:.13,h2:.158,H:.204,rn:.0165,sh:.9,fl:.106,lab:null,q:.3},              // squat square decanter
 vodka:{R:.0315,h1:.232,h2:.262,H:.318,rn:.0135,sh:.75,fl:.225,lab:[.07,.19,1.3]},        // slim straight cylinder
 gin:{R:.043,h1:.142,h2:.172,H:.222,rn:.0165,sh:1,fl:.15,lab:[.034,.116,1.25]}            // short, broad, big stopper
};
// liquid: 0 amber 1 honey 2 dark red 3 cognac brown 4 clear 5 orange 6 bottle green. cap: ['foil'|'cork'|'screw'|'ball'|'pour', colour]
function bw_bottle(kind,x,y,z,o={}){const b=bw_B[kind],n=o.n||20,liq=o.liq??0,ang=o.ang||0,clear=o.clear??(liq===4),sec=b.k?bw_oval(b.k):b.q?bw_square(b.q):bw_ROUND,S={sec,ang,hu:.2},nn=b.q?32:n;
 // oval and square bottles turn round at the neck, so the outline is blended from the body's to a circle over the shoulder
 const R=b.R,rn=b.rn,pr=[[.8*R,0],[.95*R,.0022],[R,.007],[R,.013],[R,b.h1-.012],[R,b.h1]],K=o.lo?5:7;for(let i=1;i<=K;i++){const u=i/K,a=.5+.5*cos(PI*u),c=sqrt(max(0,1-u*u)),q=a+(c-a)*b.sh;pr.push([rn+(R-rn)*q,b.h1+(b.h2-b.h1)*(b.sh>.5?1-(1-u)**(1+.35*b.sh):u)])}
 const cut=(P,h,up)=>{const r=[];for(let i=0;i<P.length;i++){const p=P[i],q=P[i-1];if(q&&(q[1]<h)!==(p[1]<h)&&p[1]>q[1]){const t=(h-q[1])/(p[1]-q[1]);r.push([q[0]+(p[0]-q[0])*t,h])}if(up?p[1]>=h:p[1]<h)r.push(p)}return r};
 pr.push([rn*.96,b.H-.016],[rn*.96,b.H-.014],[rn*1.16,b.H-.013],[rn*1.16,b.H-.002],[rn*1.05,b.H]);
 const blend=h=>b.k||b.q?clamp((h-b.h1)/(b.h2-b.h1),0,1):0;
 const turn=(P,m,s,t,hu)=>{if(!b.k&&!b.q)return bw_turn(x,y,z,P,nn,m,s,t,{ang,hu,h0:0});const full=P;
  for(let i=0;i<full.length-1;i++){const f=[blend(full[i][1]),blend(full[i+1][1])],lo=full[i],hi=full[i+1],mix2=(a,w)=>{const p=sec(a);return p.map((v,e)=>v+([cos(a),sin(a),cos(a),sin(a)][e]-v)*w)},l=hypot(hi[0]-lo[0],hi[1]-lo[1])||1;
   const nrm=j=>{const g=e=>{const p=full[e],q=full[e+1];if(!p||!q)return null;const L=hypot(q[0]-p[0],q[1]-p[1])||1;return [(q[1]-p[1])/L,-(q[0]-p[0])/L]},A=g(i),B=g(j);if(!B||A[0]*B[0]+A[1]*B[1]<.6)return A;const c=[A[0]+B[0],A[1]+B[1]],L=hypot(...c);return [c[0]/L,c[1]/L]},n0=nrm(i-1),n1=nrm(i+1),ca=cos(ang),sa=sin(ang);
   const V=(j,p,w,nq)=>{const r=mix2(j/nn*2*PI,w),L=hypot(r[2],r[3])||1;G.push(x+(r[0]*ca-r[1]*sa)*p[0],y+(r[0]*sa+r[1]*ca)*p[0],z+p[1],(r[2]*ca-r[3]*sa)/L*nq[0],(r[2]*sa+r[3]*ca)/L*nq[0],nq[1],4*s+1+j/nn,4*t+1+(hu?p[1]/hu:(p[1]-full[0][1])/(full[full.length-1][1]-full[0][1])),m)};
   for(let j=0;j<nn;j++){V(j,lo,f[0],n0);V(j+1,lo,f[0],n0);V(j+1,hi,f[1],n1);V(j,lo,f[0],n0);V(j+1,hi,f[1],n1);V(j,hi,f[1],n1)}}};
 const fl=o.fl??b.fl,below=cut(pr,fl,0),above=cut(pr,fl,1),rf=below.length?above[0][0]:R,id=floor(bw_rr(0,40));
 if(liq===4)into(GG,()=>turn(pr,55,id,7));
 else{turn(below.concat([above[0]]),56,liq,1,.2);if(clear){const w=blend(fl);bw_turn(x,y,z,[[rf,fl,1],[rf*.5,fl,.5],[0,fl,0]],nn,56,liq,6,{ang,sec:w>0&&(b.k||b.q)?a=>sec(a).map((v,e)=>v+([cos(a),sin(a),cos(a),sin(a)][e]-v)*w):sec});into(GG,()=>turn(above,55,id,7))}else turn(above,56,liq,5)}
 // the label, a separate skin half a millimetre proud of the glass, wrapped round the side that faces the room
 const L=o.lab===undefined?b.lab:o.lab;if(L){const e=.0005,w=L[2]*(b.k?.8:1);
  if(b.k){const P=L[0],Q=L[1];bw_turn(x,y,z,[[R+e,P],[R+e,Q]],12,56,o.st||0,2,{sec:a=>{const p=sec(a),g=e/R;return [p[0]+p[2]*g,p[1]+p[3]*g,p[2],p[3]]},ang,a0:PI-w,a1:PI+w})}
  else bw_turn(x,y,z,[[R+e,L[0]],[R+e,L[1]]],12,56,o.st||0,2,{ang,a0:PI-w,a1:PI+w})}
 if(o.band)bw_turn(x,y,z,[[rn+.0011,b.h2+.012],[rn+.0011,b.h2+.03]],n,56,o.band,2,{ang});
 const [ct,cc]=o.cap||['foil',0],H=b.H;
 if(ct==='foil')bw_turn(x,y,z,[[rn+.0009,H-.062],[rn+.0009,H-.016],[rn*1.16+.0009,H-.0145],[rn*1.16+.0009,H-.001],[rn*1.1,H+.0012],[0,H+.0014]],n,56,cc,3);
 if(ct==='screw')bw_turn(x,y,z,[[rn*1.16+.0012,H-.034],[rn*1.16+.0018,H-.033],[rn*1.16+.0018,H-.001],[rn*1.1,H+.0015],[0,H+.0016]],n,56,cc,3);
 if(ct==='cork')bw_turn(x,y,z,[[rn*.8,H-.001],[rn*.8,H+.004],[rn*1.45,H+.0045],[rn*1.5,H+.007],[rn*1.5,H+.02],[rn*1.4,H+.0225],[0,H+.023]],n,56,cc,4);
 if(ct==='ball')into(GG,()=>bw_turn(x,y,z+H,bw_spl([[rn*.85,-.004],[rn*.75,.004],[rn*1.05,.012],[rn*1.4,.024],[rn*1.1,.038],[0,.044]],2),n,55,id,7));
 if(ct==='pour'){bw_turn(x,y,z+H,[[rn*1.2,-.001],[rn*1.2,.004],[rn*.8,.0055],[rn*.6,.014],[0,.0145]],n,56,0,8);bw_rod([[x,y,z+H+.012],[x,y,z+H+.026],[x+(o.sp?.0:-.006),y+(o.sp||0)*.008,z+H+.042],[x-(o.sp?.0:.02),y+(o.sp||0)*.022,z+H+.062]],.0036,56,8,2,8)}
 return H}

// ---- stemware ----
// foot radius, stem radius, height of the bowl's bottom, the bowl's profile, whether the bowl's line is straight
const bw_S={
 martini:{f:.036,s:.0034,b:[[.0034,.088],[.0075,.0925],[.056,.158]],str:1},
 coupe:{f:.034,s:.0034,b:[[.0034,.086],[.02,.0905],[.04,.103],[.0485,.121],[.0475,.136]]},
 wine:{f:.033,s:.0034,b:[[.0034,.082],[.018,.088],[.0335,.11],[.0365,.134],[.0295,.183]]},
 flute:{f:.029,s:.0032,b:[[.0032,.078],[.011,.085],[.0205,.112],[.0235,.145],[.0195,.224]]},
 balloon:{f:.039,s:.0038,b:[[.0038,.08],[.026,.0865],[.049,.114],[.0545,.146],[.048,.183],[.0385,.212]]},
 cordial:{f:.026,s:.003,b:[[.003,.07],[.012,.075],[.0225,.095],[.0235,.11],[.0215,.128]]}
};
// one glass; drink: undefined empty, else [colour, how full 0..1]. Returns nothing; goes in the blended list
function bw_stem(kind,x,y,z,o={}){const g=bw_S[kind],n=o.n||18,id=floor(bw_rr(0,40)),zb=g.b[0][1],bowl=g.str?g.b:bw_spl(g.b,o.lo?2:3),top=bowl[bowl.length-1][1];
 into(GG,()=>{bw_turn(x,y,z,[[g.f,.0004,1],[g.f,.0016,1],[g.f*.5,.0032,.5],[g.s*2.2,.006,.15],[g.s,.0125,0]],n,55,id,1);
  bw_turn(x,y,z,[[g.s,.0125],[g.s*.86,zb*.55],[g.s,zb]],10,55,id,2);bw_turn(x,y,z,bowl,n,55,id,3);
  if(o.drink){const [c,q]=o.drink,h=zb+(top-zb)*q,P=[];for(let i=0;i<bowl.length;i++){const p=bowl[i];if(p[1]<h)P.push([max(.0012,p[0]-.0013),p[1]+.0012]);else{const a=bowl[i-1],t=(h-a[1])/(p[1]-a[1]);P.push([a[0]+(p[0]-a[0])*t-.0012,h]);break}}
   bw_turn(x,y,z,P,n,55,c,4);const r=P[P.length-1][0];bw_turn(x,y,z,[[r,h,1],[r*.5,h,.5],[0,h,0]],n,55,c,5)}});
 return z+(o.drink?zb+(top-zb)*o.drink[1]:top)}
// a straight-sided glass with a heavy bottom: lowball, highball, pint
function bw_tumbler(x,y,z,r0,r1,h,o={}){const n=o.n||24,id=floor(bw_rr(0,40));into(GG,()=>{bw_turn(x,y,z,[[0,.0005,0],[r0*.9,.0005,.9],[r0,.003,1]],n,55,id,1);bw_turn(x,y,z,[[r0,.003],[r0+(r1-r0)*.5,h*.5],[r1,h]],n,55,id,3);
  if(o.drink){const [c,q]=o.drink,b=.012,t=b+(h-b)*q,R=e=>r0+(r1-r0)*e/h-.0018;bw_turn(x,y,z,[[0,b],[R(b),b+.0004],[R(t),t]],n,55,c,4);bw_turn(x,y,z,[[R(t),t,1],[R(t)*.5,t,.5],[0,t,0]],n,55,c,5)}else bw_turn(x,y,z,[[0,.011,0],[r0*.93,.011,.93]],n,55,id,1)})}
// light gathered by a glass or a bottle and thrown on the shelf. c: 0 white, 1 amber, 2 red
// (drawn out toward the room, as its reflection in the glass would be, but never past the shelf's front edge)
const bw_pool=(x,y,z,r,c)=>{const k=clamp((x-SF+.026)/r,.6,2.3);into(GG,()=>bw_turn(x,y,z+.0009,[[r,0,1],[r*.5,0,.5],[0,0,0]],16,55,c,6,{sec:a=>[cos(a)*(cos(a)<0?k:1),sin(a),0,0]}))};
// ---- small things ----
const bw_ice=(x,y,z,s,a,b)=>into(GG,()=>bw_lean([x,y,z],[cos(a*3),sin(a*3),0],b,()=>obox(x,y,z-s,z+s,s,s*.92,a,55,floor(a*9)%30,8)));
// a slice of lemon (0) or lime (1) lying in the plane z, or leaned afterwards: peel round the edge, flesh either side
const bw_slice=(x,y,z,r,c,th=.004,a0=0,a1=2*PI,n=16)=>{bw_turn(x,y,z,[[r,0],[r,th]],n,56,c,9,{a0,a1});for(const h of [0,th])bw_turn(x,y,z,[[r,h,1],[0,h,0]],n,56,c,11,{a0,a1});if(a1-a0<6)for(const a of [a0,a1]){const p=[x+cos(a)*r,y+sin(a)*r];fquad([x,y,z],[...p,z],[...p,z+th],[x,y,z+th],56,c,11)}};
const bw_fruit=(x,y,z,r,c,a)=>bw_lean([x,y,z+r],[cos(a),sin(a),0],PI/2,()=>bw_turn(x,y,z+r,bw_spl([[.0,-1.28*r],[.2*r,-1.18*r],[.72*r,-.8*r],[r,0],[.72*r,.8*r],[.24*r,1.16*r],[.12*r,1.3*r],[0,1.34*r]],2),16,56,c,9));
// a half with its cut face up, resting on its back
const bw_half=(x,y,z,r,c)=>{bw_turn(x,y,z,bw_spl([[0,0],[.5*r,.12*r],[.9*r,.5*r],[r,.95*r]],2),16,56,c,9);bw_turn(x,y,z+.95*r,[[r,0,1],[0,0,0]],16,56,c,11)};
const bw_bead=(x,y,z,r,c)=>bw_turn(x,y,z,bw_spl([[0,-r],[.72*r,-.7*r],[r,0],[.72*r,.7*r],[0,r]],2),10,56,c,14);

// how many numbers the old shelf drew from the room's own random stream, so that everything laid out after it stays where it was
const bw_OLD=[372,356];
// ---- what stands on the shelf of recess ri ----
function barShelf(ri,a,b,m,L){
 const put=[],X0=3.78,X1=4.1,spot=(t,x)=>[clamp(x,X0+.03,X1-.03),m(t)];
 const g=(k,t,x,o={})=>{const [X,Y]=spot(t+bw_rr(-.004,.004),x+bw_rr(-.004,.004)),r=bw_S[k].f;put.push([X,Y,max(r,...bw_S[k].b.map(p=>p[0]))]);bw_stem(k,X,Y,ZS,o);bw_pool(X,Y,ZS,r*2.3,0);
  glows.push({p:[X-.012,Y,ZS+.012],r:bw_rr(.036,.052),c:[.6,.62,.66]});if(bw_rnd()<.45){const p=bw_S[k].b[bw_S[k].b.length-1];glows.push({p:[X-p[0]*.8,Y+p[0]*.55*(bw_rnd()<.5?-1:1),ZS+p[1]*bw_rr(.86,.99)],r:bw_rr(.013,.02),c:[.75,.77,.8]})}};
 const bt=(k,t,x,o)=>{const [X,Y]=spot(t,x),B=bw_B[k];put.push([X,Y,B.R]);bw_bottle(k,X,Y,ZS,{ang:bw_rr(-.22,.22),...o});const c=o.liq===4?0:o.liq===2?2:1;bw_pool(X,Y,ZS,B.R*2.1,c);glows.push({p:[X-B.R*(B.k||1)-.028,Y,ZS+.014],r:.06,c:c===0?[.2,.22,.26]:c===2?[.2,.03,.015]:[.26,.11,.025]})};
 if(!ri){   // nearest the door: balloons and tall wine glasses, the five brandies, cocktail glasses; then more bottles by the mirror
  g('balloon',.3,3.9);g('balloon',.48,3.97);g('wine',.66,3.87);g('martini',.79,3.98);g('flute',.88,3.86);g('wine',.99,3.95);g('wine',1.12,4.01);g('cordial',1.16,3.87);g('cordial',1.29,3.93);g('martini',1.5,3.9);
  bt('fine',2.0,4.02,{liq:0,st:1,cap:['foil',3]});bt('fine',2.12,3.87,{liq:1,st:0,cap:['foil',3]});bt('burg',2.28,4.04,{liq:2,st:3,cap:['foil',2]});bt('wine',2.4,3.88,{liq:2,st:4,cap:['foil',0]});bt('fine',2.58,4.02,{liq:5,st:1,cap:['foil',0]});bt('fine',2.73,3.87,{liq:0,st:2,cap:['foil',0],clear:1});
  g('martini',3.08,3.87);g('martini',3.24,3.95);g('martini',3.39,3.86);g('flute',3.36,4.04);g('flute',3.45,4.05);g('flute',3.49,3.95);g('wine',3.57,3.86);g('flute',3.56,4.03);
  bt('cognac',3.98,3.9,{liq:3,st:5,cap:['cork',0],clear:1});bt('whisky',4.11,4.01,{liq:1,st:6,cap:['screw',2]});bt('decant',4.27,3.9,{liq:0,cap:['ball',0],clear:1});
  g('coupe',4.6,3.88);g('coupe',4.72,3.97);g('coupe',4.84,3.87);
 }else{     // the far recess: a rank of flutes, coupes; bottles in a loose five and a pair; a long mixed run ending in balloons at the pier
  for(let r=0;r<2;r++)for(let i=0;i<6;i++)g('flute',.22+i*.08+r*.036+bw_rr(-.007,.007),4.03-r*.088+bw_rr(-.008,.008));g('coupe',.8,3.9);g('martini',.93,3.99);g('coupe',1.05,3.88);
  bt('whisky',1.56,3.95,{liq:0,st:6,cap:['screw',1]});bt('flask',1.72,3.97,{liq:3,st:0,cap:['cork',1],clear:1});bt('wine',1.86,3.9,{liq:2,st:4,cap:['foil',2]});bt('gin',1.97,4.01,{liq:1,st:5,cap:['cork',0],clear:1});bt('vodka',2.07,3.9,{liq:4,st:7,cap:['screw',4]});
  bt('cognac',2.62,3.99,{liq:5,st:1,cap:['foil',1],clear:1});bt('fine',2.75,3.89,{liq:0,st:2,cap:['foil',3]});
  g('cordial',3.22,3.88);g('cordial',3.29,3.97);g('wine',3.4,3.89);g('wine',3.5,3.98);g('martini',3.61,3.88);g('martini',3.74,3.97);g('wine',3.83,3.87);
  g('balloon',4.22,3.95);g('balloon',4.36,3.89);g('balloon',4.51,3.97);g('wine',4.63,3.88);g('wine',4.74,3.96);
 }
 for(let i=0;i<bw_OLD[ri];i++)rnd();
}

// ---- what stands on the counter ----
function barCounter(){const z=ZT;
 // guests' drinks along the front edge
 const X=1.94;bw_tumbler(X,4.2,z,.034,.037,.085,{drink:[0,.42]});bw_ice(X-.006,4.204,z+.045,.013,.5,.2);
 bw_stem('martini',X,6.87,z,{n:24,drink:[3,.8]});bw_stem('wine',X,9.08,z,{n:24,drink:[1,.42]});
 {const h=bw_stem('coupe',X,11.16,z,{n:24,drink:[2,.72]});bw_slice(X+.012,11.168,h+.0006,.015,1,.0022)}
 bw_tumbler(X,12.44,z,.028,.031,.135,{drink:[4,.82]});bw_ice(X,12.44,z+.098,.012,.9,.25);bw_ice(X+.003,12.437,z+.07,.0115,.3,.4);bw_stem('flute',X,13.48,z,{n:24,drink:[5,.75]});
 bucket(2.53,8.16,1);bucket(2.52,12.22,0);
 function bucket(x,y,bottle){bw_turn(x,y,z,[[.058,0],[.062,.002],[.064,.006],[.078,.12],[.084,.155],[.0875,.157],[.0875,.161],[.083,.162],[.0805,.155],[.074,.12],[.066,.06]],28,56,0,8);bw_turn(x,y,z,[[.0845,.118],[.0862,.121],[.0845,.124]],28,56,0,8);
  for(const s of [-1,1])bw_rod([[x-.014,y+s*.081,z+.135],[x-.014,y+s*.095,z+.137],[x-.008,y+s*.1,z+.137],[x+.008,y+s*.1,z+.137],[x+.014,y+s*.095,z+.137],[x+.014,y+s*.081,z+.135]],.0032,56,8,2,8);
  bw_turn(x,y,z+.1,[[.0715,0],[0,0]],16,56,0,13);
  const I=bottle?[[-.045,.02],[-.04,-.028],[-.008,-.05],[.034,-.04],[.05,.0],[.038,.04],[-.012,.052]]:[[-.044,.018],[-.04,-.026],[-.006,-.048],[.034,-.036],[.048,.006],[.03,.044],[-.012,.05],[0,0]];
  I.forEach(([u,v],i)=>bw_ice(x+u,y+v,z+.118+.011*(i%3),.0135,i*1.3+.2,.5+i*.4));
  if(bottle)bw_lean([x,y,z+.1],[.35,1,0],.2,()=>bw_bottle('burg',x+.006,y,z-.005,{liq:6,st:3,cap:['foil',1],lab:[.13,.131,.01],n:20}));
  else bw_lean([x+.02,y,z+.14],[0,1,0],.42,()=>{bw_rod([[x+.03,y-.011,z+.115],[x+.03,y-.015,z+.16],[x+.03,y-.0115,z+.225],[x+.03,y-.007,z+.2345],[x+.03,y,z+.238],[x+.03,y+.007,z+.2345],[x+.03,y+.0115,z+.225],[x+.03,y+.015,z+.16],[x+.03,y+.011,z+.115]],.0028,56,8,2,8)})}
 // cobbler shaker, and a boston shaker at the far station
 bw_turn(2.5,7.93,z,[[.033,0],[.035,.0015],[.036,.005],[.0435,.112],[.0445,.114],[.0445,.118],[.0425,.12],...bw_spl([[.0425,.12],[.038,.138],[.027,.152],[.0215,.157]],2).slice(1),[.0225,.158],[.0225,.161],[.021,.162],[.02,.186],[.016,.193],[0,.195]],28,56,0,8);
 bw_turn(2.5,12.53,z,[[.0295,0],[.031,.002],[.044,.165],[.0455,.1665],[.0455,.169],[.0435,.17]],28,56,0,8);bw_turn(2.5,12.53,z,[[.0432,.169],[0,.169]],20,56,0,13);
 bw_turn(2.6,12.6,z,[[.0295,0],[.031,.002],[.04,.135],[.0415,.1365],[.0415,.139],[.0395,.14],[.036,.1]],28,56,0,8);
 // strainers lying flat: a plate, its spring, a handle
 for(const [x,y,a] of [[2.49,7.14,.5],[2.5,13.28,-.6]]){bw_turn(x,y,z,[[.04,.008,1],[.0405,.0088,1],[.04,.0096,.98],[.02,.0102,.5],[0,.0102,0]],24,56,1,8);const ca=cos(a),sa=sin(a),P=[];for(let i=0;i<=66;i++){const t=i/66*1.5*PI+PI*.25+a,w=i*PI/2;P.push([x+cos(t)*(.0345+.0035*cos(w)),y+sin(t)*(.0345+.0035*cos(w)),z+.0046+.0035*sin(w)])}bw_rod(P,.0009,56,4,2,8);
  bw_lean([x,y,z],[0,0,1],a,()=>bw_rod([[x+.036,y,z+.009],[x+.06,y,z+.0075],[x+.14,y,z+.0062]],.0055,56,10,0,8))}
 // the beer tap: a slim column, a barrel head with the spout over a drip tray on the bartender's side, two black levers
 {const x=2.44,y=10.02;bw_turn(x,y,z,[[.042,0],[.042,.004],[.038,.008],[.024,.011],[.0205,.018],[.0205,.3],[.0225,.303],[.0225,.309],[.0205,.312]],24,56,0,8);
  for(const v of [0]){bw_rod([[x,y-.095,z+.332],[x,y+.095,z+.332]],.0225,56,20,0,8);for(const s of [-1,1]){const q=y+s*.06;bw_rod([[x+.018,q,z+.332],[x+.062,q,z+.332]],.0105,56,14,0,8);bw_rod([[x+.054,q,z+.33],[x+.07,q,z+.312],[x+.076,q,z+.285],[x+.077,q,z+.245]],.0062,56,12,0,8);bw_turn(x+.052,q,z+.341,[[.006,0],[.005,.012],[.0075,.02],[.0115,.085],[.0105,.098],[.006,.103],[0,.104]],14,56,0,13)}}
  fbox(x+.045,y-.12,z,x+.205,y+.12,z+.012,56,0,8);fbox(x+.053,y-.112,z+.012,x+.197,y+.112,z+.0126,56,0,13);for(let i=0;i<15;i++)fbox(x+.053,y-.1035+i*.0145,z+.0126,x+.197,y-.0995+i*.0145,z+.0152,56,0,8);
  bw_tumbler(x+.078,y-.06,z+.0152,.027,.036,.15,{drink:[6,.86]})}
 // garnish trays: three wells in steel, lemon, lime and cherries; a knife board's worth of fruit beside them
 for(const [x,y,f] of [[2.53,6.82,1],[2.53,13.62,-1]]){const A=y-.12,B=y+.12,xa=x-.052,xb=x+.052;fbox(xa,A,z,xb,B,z+.004,56,0,8);for(const [p,q,r,s] of [[xa,A,xb,A+.0022],[xa,B-.0022,xb,B],[xa,A,xa+.0022,B],[xb-.0022,A,xb,B],[xa,A+.079,xb,A+.0812],[xa,A+.158,xb,A+.1602]])fbox(p,q,z+.004,r,s,z+.036,56,0,8);
  const W=i=>y+f*(-.0795+i*.0795);
  for(let i=0;i<7;i++)for(const [w,c] of [[0,0],[1,1]]){const px_=x-.034+i*.0105,py_=W(w)+(i%2?.012:-.012);bw_lean([px_,py_,z+.006],[0,1,0],-1.15,()=>bw_slice(px_+.0205-c*.003,py_,z+.006,.0205-c*.003,c,.0036))}
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)bw_bead(x-.033+i*.021+(j%2)*.004,W(2)-.021+j*.0205,z+.0135,.0092,0);for(let i=0;i<3;i++)bw_bead(x-.022+i*.021,W(2)-.011+(i%2)*.02,z+.0275,.0092,0);
  const u=y+f*-.2;bw_fruit(x+.02,u,z,.029,0,.5);bw_fruit(x-.05,u-f*.045,z,.0235,1,1.9);bw_half(x+.035,u-f*.075,z,.0285,0);bw_half(x-.026,u-f*.1,z,.023,1)}
 // folded napkins
 for(const [x,y,n,a] of [[2.52,7.36,12,.08],[2.51,13.08,9,-.12]])for(let i=0;i<n;i++)obox(x+bw_rr(-.0012,.0012),y+bw_rr(-.0012,.0012),z+i*.0026,z+i*.0026+.0024,.048,.048,a+bw_rr(-.025,.025),56,i===n-1?1:0,12);
 // pouring bottles in a low steel rail
 for(const [y,S] of [[8.52,[['whisky',0,6],['gin',4,7],['wine',2,4],['whisky',1,2]]],[11.78,[['wine',3,0],['vodka',4,7],['whisky',5,1]]]]){const n=S.length,w=n*.1+.012,x=2.56,A=y-w/2,B=y+w/2;fbox(x-.055,A,z,x+.055,B,z+.003,56,0,8);for(const [p,q,r,s] of [[x-.055,A,x-.053,B],[x+.053,A,x+.055,B],[x-.055,A,x+.055,A+.002],[x-.055,B-.002,x+.055,B]])fbox(p,q,z+.003,r,s,z+.03,56,0,8);
  S.forEach(([k,l,s],i)=>bw_bottle(k,x,A+.056+i*.1,z+.003,{liq:l,st:s,cap:['pour',0],clear:1,fl:bw_B[k].fl*[.8,.6,.9,.7][i],sp:1,ang:bw_rr(-.2,.2),lo:1}))}
 // drinks made and waiting on a small black mat by each station
 {const mat=(y0,y1)=>fbox(2.405,y0,z,2.555,y1,z+.004,56,0,13);mat(7.46,7.76);const q=z+.004;let h=bw_stem('martini',2.48,7.53,q,{n:24,drink:[3,.82]});bw_rod([[2.445,7.515,h-.012],[2.535,7.548,h+.018]],.0009,56,6,2,8);bw_bead(2.471,7.5245,h-.0035,.0075,1);bw_bead(2.487,7.5304,h+.002,.0075,1);h=bw_stem('martini',2.485,7.68,q,{n:24,drink:[2,.8]});bw_bead(2.48,7.684,h-.005,.0085,0);
  mat(12.74,13.0);h=bw_stem('coupe',2.47,12.8,q,{n:24,drink:[6,.75]});bw_slice(2.478,12.806,h+.0006,.017,1,.0022);bw_tumbler(2.48,12.93,q,.036,.039,.088,{drink:[0,.5]});bw_ice(2.478,12.932,q+.05,.015,.7,.2)}
}
barCounter();
// stools: a round padded seat and a low back pad on two stems, a foot ring, a heavy disc base; seen mostly as silhouettes
const STOOLS=[3.5,4.5,7.7,8.7,9.7,13.0,13.9],SX=1.36;
for(const y of STOOLS)seatStool(SX,y);

// ---------- the back bar ----------
box(CF,B0,0,MR,B1,RZ0,61);
RECS.forEach(([a,b],ri)=>{const L=b-a,m=ri?(t=>b-t):(t=>a+t);
 px(RW,-1,a,b,ZS,RZ1,53);py(a,1,MR,RW,RZ0,RZ1,37);py(b,-1,MR,RW,RZ0,RZ1,37);pz(RZ1,MR,a,RW,b,71);pz(RZ0+.001,CF,a,SF,b,63);
 px(SF,-1,a,b,RZ0,ZS-.014,36);box(SF-.03,a,ZS-.014,SBK,b,ZS,52);pz(ZS-.002,SBK,a,RW,b,29);
 {const c=m(L-1.0);blocksX(RW,-1,min(m(.2),m(L-1.85)),max(m(.2),m(L-1.85)),1.5,2.22,.6,0,.27,.2);blocksX(RW,-1,c-.7,c+.7,2.12,2.2,.5,0,.27,.2)}
 // the mirror with a rim of blue light set into the rear wall, next to the pier
 {const c=m(L-1.0),w=.7;px(RW-.006,-1,c-w,c+w,1.5,2.02,70);for(const [y0,y1,z0,z1] of [[c-w,c+w,1.49,1.5],[c-w,c+w,2.02,2.03],[c-w-.01,c-w,1.49,2.03],[c+w,c+w+.01,1.49,2.03]])px(RW-.008,-1,y0,y1,z0,z1,39)}
 // on the shelf: stemware in ranks and two clusters of bottles, the only warm things in the room
 barShelf(ri,a,b,m,L);
 seg([4.0,a+.15,RZ1-.02],[4.0,b-.15,RZ1-.02],3.4,[.13,.28,1],.45,[MR,RZ1,-1]);seg([SF-.05,a+.15,1.14],[SF-.05,b-.15,1.14],1.5,[.2,.36,1],.7,[BF,ZT,1]);
 for(let i=0;i<4;i++)glows.push({p:[3.9,a+L*(i+.5)/4,2.15],r:1.1,c:[.004,.011,.06]})});

// ---------- booths ----------
// a U of upholstered benches round a small round table: seat cushions with piping on a low base, the backs in upright padded channels
BOOTHS.forEach((yc,bi)=>{const y0=yc-BHW,y1=yc+BHW,bx=-RX+.2,sf=bx+.6,xe=ML-.32;
 px(-RX,1,y0,y1,0,BH,31);py(y0,1,-RX,ML,0,BH,31);py(y1,-1,-RX,ML,0,BH,31);pz(BH,-RX,y0,ML,y1,43);
 seatBooth(yc);
 lathe(-3.23,yc,0,[[.21,0],[.21,.008],[.2,.016],[.05,.028],[.028,.06],[.028,.67],[.1,.695],[.3,.7]],16,64);lathe(-3.23,yc,0,[[0,.7],[.335,.7],[.342,.714],[.335,.728],[0,.728]],24,33);lathe(-3.23,yc,0,[[.335,.704],[.343,.714],[.335,.724]],24,62);   // table: pedestal, black glass top, its lit edge
 lathe(-3.23,yc,.728,[[.0,0],[.026,.002],[.03,.065]],8,35);lamp([-3.23,yc,.95],.6,WARM,{p:[-3.23,yc,.775],r:.13,c:[1,.7,.4]},.12);
 into(GG,()=>{lathe(-3.38,yc-.14,.728,TUMB,8,55);lathe(-3.1,yc+.17,.728,WINE,8,55);if(bi%2)lathe(-3.3,yc+.2,.728,MART,8,55)});
 pins.push([-3.23,yc,.35,BH]);blocksX(-RX,1,y0+.25,y1-.15,1.3,2.05,.42,1)});
// glowing blocks on the piers between the booths and round the lounge
{let y=0;for(const yc of BOOTHS){blocksX(ML,1,y+.2,yc-BHW-.1,1.15,2.1,.5,1,.3,.22);y=yc+BHW}blocksX(ML,1,y+.2,LY-.1,1.15,2.1,.5,1,.3,.22)}
blocksX(-RX,1,LY+.3,RY-.2,1.2,2.3,.4,1);blocksY(LY,1,-RX+.2,ML-.1,1.2,2.3,.45,1);blocksY(LY,1,MR+.15,RX-.15,1.2,2.3,.45,1);

// ---------- the lounge ----------
// two long low sofas against the mirror, club chairs facing them across glass tables, the DJ between the sofas
const CHAIRS=[-2.97,-1.73,1.73,2.97],DJ={x0:-.72,x1:.72,y0:20.98,y1:21.36,z1:PZ+.96};
for(const s of [-1,1]){const cx=s*2.35,h=1.5,z=PZ,yf=RY-.92,yb=RY-.03;seatSofa(s);
 py(21.165,-1,cx-h+.1,cx+h-.1,z+.03,z+.045,39);seg([cx-h+.1,RY-.96,z+.04],[cx+h-.1,RY-.96,z+.04],.45,COBALT,1.3);
 // the table: black glass on a steel frame, a shelf of smoked glass below
 {const x0=cx-.52,x1=cx+.52,y0=19.98,y1=20.64;for(const x of [x0+.03,x1-.03])for(const y of [y0+.03,y1-.03]){box(x-.011,y-.011,z,x+.011,y+.011,z+.31,38)}
  for(const y of [y0+.03,y1-.03])box(x0+.03,y-.008,z+.292,x1-.03,y+.008,z+.31,38);for(const x of [x0+.03,x1-.03])box(x-.008,y0+.03,z+.292,x+.008,y1-.03,z+.31,38);
  box(x0,y0,z+.31,x1,y1,z+.328,33);for(const [a,b,c,d] of [[x0,y0-.001,x1,y0],[x0,y1,x1,y1+.001]])box(a,b,z+.313,c,d,z+.325,62);box(x0+.05,y0+.05,z+.11,x1-.05,y1-.05,z+.12,33)}
 lathe(cx,20.31,z+.328,[[.0,0],[.026,.002],[.03,.065]],8,35);lamp([cx,20.31,z+.52],.75,WARM,{p:[cx,20.31,z+.375],r:.13,c:[1,.7,.4]},.12);
 into(GG,()=>{lathe(cx-.25,20.2,z+.328,MART,8,55);lathe(cx+.28,20.42,z+.328,TUMB,8,55);lathe(cx+.1,20.14,z+.328,WINE,8,55)})}
// club chairs: square, low, a seat cushion inside a wrap of back and arms, on four steel feet
for(const x of CHAIRS)seatChair(x);
// the DJ: a black lacquer console with a wall of small lights in its face, two decks and a mixer on top
{const {x0,x1,y0,y1,z1}=DJ,z=PZ;box(x0,y0,z,x1,y1,z1,31);fpy(y0-.004,x0+.05,x1-.05,z+.1,z1-.1,66);for(const [a,b,c,d] of [[x0+.04,z+.09,x1-.04,z+.1],[x0+.04,z1-.1,x1-.04,z1-.09]])box(a,y0-.008,b,c,y0,d,38);
 box(x0-.03,y0-.03,z1,x1+.03,y1+.03,z1+.02,33);
 for(const dx of [-.42,.42]){const yc=(y0+y1)/2-.02;box(dx-.2,y0+.02,z1+.02,dx+.2,y1-.07,z1+.07,64);lathe(dx,yc,z1+.07,[[0,.012],[.132,.012],[.137,.006],[.137,0]],20,64);lathe(dx,yc,z1+.07,[[.13,.0125],[.139,.008],[.139,.004]],20,39);lathe(dx,yc,z1+.082,[[0,.004],[.045,.004],[.045,0]],12,38)}
 box(-.15,y0+.03,z1+.02,.15,y1-.07,z1+.075,64);for(let i=0;i<4;i++)for(let j=0;j<3;j++)lathe(-.105+i*.07,y0+.07+j*.085,z1+.075,[[.012,0],[.012,.018],[0,.018]],6,(i+j)%3?38:39);
 box(x1-.52,y1-.05,z1+.02,x1-.12,y1-.035,z1+.27,64);fpy(y1-.0345,x1-.14,x1-.5,z1+.04,z1+.255,66,1)}
const djLamp=lamp([0,20.5,PZ+.5],.6,[.25,.4,1],null,0),djFace=lamp([.3,21.5,PZ+1.3],.35,[.5,.65,1],null,0);
for(const [x,y,zz] of [[0,20.6,PZ+.6]])glows.push({p:[x,y,zz],r:1.1,c:[.006,.014,.06]});

// ---------- pinlights ----------
// loose rows over the walkway and the stools, one over each table; kept sparse
for(let y=1.2;y<17;y+=2.3){if(rnd()<.8)pins.push([-1.75+rr(-.25,.25),y+rr(-.5,.5),.75,HT]);if(rnd()<.75)pins.push([-.1+rr(-.3,.3),y+1.1+rr(-.5,.5),.6,HT])}
for(let y=3.6;y<14.4;y+=2.6)pins.push([1.15+rr(-.06,.06),y+rr(-.2,.2),1,HT]);
pins.push([-2.35,18.9,.5,HT],[2.35,19.0,.5,HT],[0,21.3,.55,HT],[-3.6,20.9,.4,HT],[3.5,20.6,.4,HT],[0,18.2,.5,HT]);
// slow moving heads: small cans on the ceiling whose beams swing and change colour; the beams themselves are drawn in the haze
const SPOTS=[[-1.1,17.0],[1.5,17.0],[-1.5,8.75],[-.9,13.3]],SPp=new Float32Array(16),SPd=new Float32Array(16),SPc=new Float32Array(12);
for(const [x,y] of SPOTS){lathe(x,y,HT-.16,[[0,0],[.05,.004],[.062,.03],[.062,.11],[.02,.13],[.02,.16]],12,64);glows.push({p:[x,y,HT-.17],r:.12,c:[.12,.14,.4]})}
into(GG,()=>{for(let i=0;i<4;i++)for(let j=0;j<20;j++){const a0=j/20*2*PI,a1=(j+1)/20*2*PI;for(let l=0;l<4;l++){const t0=l/4,t1=(l+1)/4;for(const [a,t] of [[a0,t0],[a1,t0],[a1,t1],[a0,t0],[a1,t1],[a0,t1]])G.push(cos(a),sin(a),t,0,0,1,4*i+1,1+t,69)}}
 for(const [x,y,i,z] of pins)if(i>.5&&z>2.2&&y>0&&i!==.55){const n=14,zb=z-1.55,r=.3;for(let j=0;j<n;j++){const a0=j/n*2*PI,a1=(j+1)/n*2*PI;for(const [a,t] of [[a0,0],[a1,0],[a1,1],[a0,0],[a1,1],[a0,1]])G.push(x+cos(a)*(.02+r*t),y+sin(a)*(.02+r*t),z+(zb-z)*t,cos(a),sin(a),.18,1+i,1+t,68)}}});
// a slot of ventilation grille and a smoke detector, so the ceiling is a ceiling
for(const [x,y] of [[-.9,5.2],[-.9,11.6]]){box(x-.5,y-.09,HT-.012,x+.5,y+.09,HT,64);for(let i=0;i<7;i++)box(x-.47,y-.075+i*.022,HT-.016,x+.47,y-.066+i*.022,HT-.011,29)}
lathe(-1.9,7.0,HT-.035,[[0,0],[.035,.002],[.055,.02],[.06,.035]],14,38);
for(const [x,y,i,z] of pins)glows.push({p:[x,y,z-.015],r:.1+.06*i,c:[1,.86,.64]});
// lights that move: a soft fill that travels with the player so that people come out of the dark as he nears them, passing headlights,
// the DJ's wall of lights on the beat, and a slow drift of the blue between violet and azure
const fill=lamp([0,0,1.9],.8,[.5,.6,.95],null,0),head=lamp([0,1.4,2.45],0,[.8,.86,1],null,0),HL=[0,0,.3],MD=[0,0,0],BPM=174;let BEAT=0,HAZE=0;
// sound, if the sound layer was packed in: the club's music (the 'altair' scene of Sound13), heard through the wall in the vestibule and
// opening up as you come onto the floor; the heavy door falling shut behind you
// the mission layer (../systems), when the page is played as a step of the run; every use of it is behind inRun()
const S13=()=>testing?null:window.Sign13,inRun=()=>{const S=S13();return !!S&&S.mission.here};
const SND=()=>testing?null:window.Sound13;let sndOn=false,sndOp=0;
function sceneSound(dt){const S=SND();if(!S||state==='intro'||state==='done')return;const p=player;
 if(!sndOn){sndOn=true;try{const bar=inRun()&&S13().flag('music.bar');if(bar)S.music.play('altair',{from:bar,intro:false,fade:.6});S.scene('altair-corridor',{intro:false,fade:.6});S.music.openness(.16,.05);S.door&&S.door('close',{heavy:true,gain:.8})}catch(e){console.warn(e)}}
 try{const op=.16+.84*smoothstep(-2.2,2.8,p.y);S.music.openness(op,.25);if(abs(op-sndOp)>.04){sndOp=op;S.ambience&&S.ambience({club:.15+.85*op},.4)}}catch(e){}}
const smoothstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
function sceneTick(dt){fill.p[0]=player.x;fill.p[1]=player.y;fill.p[2]=player.z+1.95;
 // while they talk it becomes a warm light from the side, on whoever the camera is looking at
 const key=state==='meet'&&free&&KEYS.get(free);if(key){fill.p=key.slice(0,3);fill.c=[1,.78,.56];fill.i=key[3]}else{fill.c=FC;fill.i=.8}
 const cyc=clock%14,t=cyc<3.4?cyc/3.4:(cyc>7.5&&cyc<10.1)?1-(cyc-7.5)/2.6:-1;HL[1]=t<0?0:sin(PI*t)**1.5;HL[0]=mix(-4.5,5.5,max(t,0));HL[2]=cyc<5?.32:-.28;head.p[0]=HL[0]*.6;head.i=HL[1]*.5;
 const S=SND(),st=S&&S.music&&S.music.state?S.music.state():null,ph=st&&st.cue&&st.bpm?st.phase:(clock*BPM/60)%1,pulse=exp(-ph*3.2);
 BEAT=ph+(st&&st.cue&&st.bpm?st.bar*4+st.beat:floor(clock*BPM/60));HAZE=clock;
 for(let i=0;i<4;i++){const q=SPOTS[i],a=clock*(.19+.035*i)+i*1.9,w=i<2?.62:.5,d=norm([sin(a)*w,(i<2?.35:0)+cos(a*.77+i)*w,-1]),c=.5+.5*sin(clock*.11+i*2.1),A=[.1,.2,1],B=i%2?[.5,.1,.95]:[.06,.5,.95],o=i<2?1.5:.7;
  SPp.set([q[0],q[1],HT-.16,.968],i*4);SPd.set([...d,3.4],i*4);SPc.set([0,1,2].map(j=>mix(A[j],B[j],c)*o),i*3)}
 MD[0]=sin(clock*2*PI/52);MD[1]=pulse;MD[2]=stage;djLamp.i=.35+.55*pulse;sceneSound(dt);talkTick(dt)}
// the goal moves on: first Vera's friends, then Aria further down the bar
// ---------- people talking ----------
// First Vera's friends (he can keep walking while they talk), then Aria further down the bar: he stops beside her, she turns round, the
// camera cuts between them, and they leave together. Lines go by themselves; Space, E, Enter, a click or the pad's A button hurries them.
const who=n=>npcs.find(c=>c.who===n);
const FRIENDS=[['FRIEND','You\u2019re the Porsche.',1],['ELI','Eli.'],['FRIEND','We\u2019re Vera\u2019s friends. She said you kept up.',1],['HER FRIEND','She said almost.',2],['FRIEND','Aria\u2019s down the bar. She wants to see the car.',1]];
const ARIA=[['ARIA','I\u2019m Aria. You\u2019re Vera\u2019s.','her'],['ELI','No.','him'],['ARIA','Does she know?','her'],['ELI','Ask her.','him'],['','','vera',1.4],['ARIA','She can come over here.','two'],['ARIA','What color\u2019s the Porsche?','her'],['ELI','Red.','him'],
 ['ARIA','Mine\u2019s red.','her'],['ARIA','A Ferrari. Three-fifty-five.','her'],['ELI','Nice.','him'],['ARIA','\u201cNice.\u201d','her'],['ARIA','Faster than yours.','her'],['ARIA','Bring your keys.','two']];
// where the camera stands for each of them: eye, what it looks at, how wide
const SHOTS={her:{eye:[-.5,11.28,1.6],at:[1.22,11.5,1.47],fov:.5},him:{eye:[.74,12.42,1.62],at:[.78,11.14,1.5],fov:.48},two:{eye:[-.75,12.6,1.5],at:[1.15,11.25,1.28],fov:.74},vera:{eye:[-.35,11.75,1.5],at:[-2.16,12.35,1.42],fov:.6}};
const KEYS=new Map([[SHOTS.her,[.55,12.5,1.95,1.5]],[SHOTS.two,[.3,12.5,2.0,1.5]],[SHOTS.him,[.15,12.2,1.95,1.0]],[SHOTS.vera,[-1.3,11.5,2.05,1.5]]]),FC=[.5,.6,.95];
const friends=()=>inRun()&&S13().flag('race.won')===1?FRIENDS.filter(l=>l[0]!=='HER FRIEND'):FRIENDS;
let talk=null;
function say(list,o){talk={list,i:-1,t:0,len:0,...o};nextLine()}
function nextLine(){const T=talk;if(!T)return;T.i++;T.t=0;const L=T.list[T.i],S=SND();if(!L){talk=null;$('sub').style.opacity=0;if(S&&S.duck)S.duck(false);for(const n of npcs)if(n.home)play(n,n.home);T.done&&T.done();return}
 T.len=L[3]&&!L[1]?L[3]:1.15+L[1].length*.055+(L[1].length<6?.25:.45);$('sub').innerHTML=L[1]?'<small>'+L[0]+'</small>'+L[1]:'';$('sub').style.opacity=L[1]?1:0;if(S&&S.duck)S.duck(!!L[1]&&.5);
 const sp=L[0]==='ARIA'?who('Aria'):L[0]==='FRIEND'?npcs[2]:L[0]==='HER FRIEND'?npcs[3]:null;for(const n of npcs){if(n!==sp&&n.home)play(n,n.home)}if(sp){sp.home=sp.home||'idle';play(sp,'talk')}play(player,L[0]==='ELI'&&T.cams?'talk':'idle');
 if(T.cams){
  free=SHOTS[L[2]];
  if(inRun()&&L[1].startsWith('What color'))who('Vera').leaving=true;
 }}
function hurry(){if(talk&&talk.t>.35)nextLine()}
addEventListener('keydown',e=>{if(['Space','KeyE','Enter'].includes(e.code)&&!e.repeat)hurry()});addEventListener('pointerdown',hurry);
let padA=false;
function talkTick(dt){const g=!testing&&navigator.getGamepads&&[...navigator.getGamepads()].find(p=>p&&p.connected),a=!!(g&&g.buttons[0]&&g.buttons[0].pressed);if(a&&!padA)hurry();padA=a;
 if(state==='meet'){const p=player,ar=who('Aria'),d=hypot(p.x-.66,p.y-11.12);if(sim&&sim.to&&(d<.12||(meetT+=dt)>3))sim=null;if(!sim){STEER.face(p,atan2(ar.x-p.x,ar.y-p.y),dt,6);/* motion-player: turns to her at his standing rate, stepping */if(!talk&&!met){met=true;say(ARIA,{cams:true,done:()=>{if(!inRun())return finish();S13().mission.task('aria');walkOut()}})}}
  ar.h+=angd(atan2(p.x-ar.x,p.y-ar.y)+.12,ar.h)*ease(2.2,dt)}
 else if(state==='play'&&stage===1){const ar=who('Aria'),p=player;if(hypot(p.x-ar.x,p.y-ar.y)<2.6)ar.h+=angd(atan2(p.x-ar.x,p.y-ar.y)+.5,ar.h)*ease(1.2,dt)}   // she has seen him coming
 if(stage>0&&state==='play'&&talk)for(const i of [2,3]){const n=npcs[i];n.h+=angd(atan2(player.x-n.x,player.y-n.y)+(i===2?.35:-.35),n.h)*ease(2,dt)}
 if(talk&&!(S13()&&S13().busy)){talk.t+=dt;if(talk.t>talk.len)nextLine()}}
let met=false,meetT=0;
// The middle aisle leads through a narrow opening. Aria waits just
// inside the door if Eli falls behind. Vera leaves during the bar talk.
function aisle(n,dt,side){
 if(n.y<-5)return;
 const last=n.y<=1,tx=last?side*.5:side,ty=last?-3.45:Math.max(.8,n.y-1);
 const dx=tx-n.x,dy=ty-n.y,d=hypot(dx,dy);
 if(d<.12&&last){
  n.v=0;
  if(n.who==='Vera')n.y=-8;
  else n.h+=angd(0,n.h)*ease(4,dt);
  return;
 }
 n.v=n.who==='Aria'&&player.y-n.y>2?0:WALK;
 n.h+=angd(atan2(dx,dy),n.h)*ease(8,dt);
 n.x+=dx*n.v*dt/d;n.y+=dy*n.v*dt/d;
}
function walkOut(){meetEnd();
 stage=2;GOAL=GOALS[2];state='play';free=null;sim=null;
 camYaw=PI+.06;player.h=PI;play(player,'idle');
}
// the walk up to Aria and her lines are one cutscene: Esc, X or the pad's B skips to its end (Sign13.cutscene): he stands by her, the talk is over, Vera has gone, the next goal is up
let meetCS=null;
function meetEnd(){if(meetCS){const c=meetCS;meetCS=null;c.end()}}
function meetBegin(){const S=S13();if(!S||!S.cutscene)return;meetEnd();meetCS=S.cutscene.begin({label:'Aria',skip(){if(state!=='meet')return;sim=null;Object.assign(player,{x:.66,y:11.12,vx:0,vy:0});camX=player.x;camY=player.y;
  if(talk){talk=null;$('sub').style.opacity=0;const A=SND();if(A&&A.duck)A.duck(false)}for(const n of npcs)if(n.home)play(n,n.home);met=true;free=null;if(!inRun())return finish();who('Vera').leaving=true;S.mission.task('aria');walkOut()}})}
function veraTalk(){
 if(state!=='play'||stage!==1||talk)return;
 const S=S13(),v=who('Vera');
 if(hypot(player.x-v.x,player.y-v.y)>1.5)return;
 const id='altair-vera-'+(S.flag('race.won')===1?'won':'lost');
 S.dialogue.play(S.flag('dlg.'+id)?id+'.repeat':id,{
  onLine(speaker){play(v,speaker==='VERA'?'talk':'stand');play(player,speaker==='ELI'?'talk':'idle')},
  onEnd(){play(v,'stand');play(player,'idle')}
 });
}
function goalReached(){
 if(stage===2){
  state='door';S13().dialogue.play('altair-out').then(finish);return;
 }
 if(stage===0){stage=1;GOAL=GOALS[1];say(friends(),{});if(inRun())S13().mission.task('friends');return}
 if(talk){talk=null;$('sub').style.opacity=0}state='meet';meetT=0;met=false;$('goal').textContent='';sim={f:0,r:0,run:0,to:[.66,11.12]};free=null;meetBegin()}
function sceneReset(){stage=inRun()?2-S13().mission.tasksLeft():0;GOAL=GOALS[stage];talk=null;met=false;sim=null;free=null;$('sub').style.opacity=0;for(const n of npcs){n.h=n.h0;if(n.home)play(n,n.home)}if(stage===2){who('Vera').y=-8;Object.assign(who('Aria'),{x:.5,y:-3.45});camYaw=PI}}
// the name in the vestibule, drawn into two spare cells of the picture sheet
function sceneArt(x){x.save();x.translate(1024,1024);x.fillStyle='#000';x.fillRect(0,0,1024,512);x.fillStyle='#98a4ba';x.font='200 150px "Helvetica Neue",Helvetica,Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';
 'ALTAIR'.split('').forEach((ch,i)=>x.fillText(ch,512+(i-2.5)*150,236));x.fillStyle='#4662ba';x.fillRect(137,356,750,3);x.font='300 34px "Helvetica Neue",Helvetica,Arial,sans-serif';x.fillStyle='#697baa';'PORT AURELIA'.split('').forEach((ch,i)=>x.fillText(ch,512+(i-5.5)*44,410));x.restore();
 // and the number, as on the pier outside
 x.save();x.translate(1536,1536);x.fillStyle='#000';x.fillRect(0,0,512,512);x.fillStyle='#8f97ac';x.font='330px Georgia,serif';x.textAlign='center';x.textBaseline='middle';x.fillText('13',256,262);x.restore()}
// the view from the lounge windows, painted once: 240 degrees round, 60 up and down, 17 pixels to the degree. Night sky lit from below,
// the far shore's towers in four ranks, the suspension bridge, the water with the city in it, the quay, and a few towers close by
// (fix-clubs) painted at 1.5 times the size (SS) in the same units, so the bay is sharp at a normal field of view
function paintCity(){const W=4096,H=1024,P=W/240,SS=1.5,c=document.createElement('canvas');c.width=W*SS;c.height=H*SS;const x=c.getContext('2d');x.scale(SS,SS);const X=az=>(az+75)*P,Y=el=>(34-el)*P,HZ=Y(-1);
 let sd=77;const r=()=>{sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},R=(a,b)=>a+(b-a)*r(),pick=a=>a[floor(r()*a.length)];
 const LIT=['255,206,138','255,224,176','255,188,110','214,228,255','176,204,255'],blob=(px,py,rx,ry,col,a)=>{x.save();x.translate(px,py);x.scale(1,ry/rx);const g=x.createRadialGradient(0,0,0,0,0,rx);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(.4,`rgba(${col},${a*.45})`);g.addColorStop(1,`rgba(${col},0)`);x.fillStyle=g;x.fillRect(-rx,-rx,2*rx,2*rx);x.restore()};
 let g=x.createLinearGradient(0,0,0,HZ);for(const [o,k] of [[0,'#070a1c'],[.45,'#0c1230'],[.78,'#1a1d46'],[.94,'#33294f'],[1,'#4d3a52']])g.addColorStop(o,k);x.fillStyle=g;x.fillRect(0,0,W,HZ+2);
 for(let i=0;i<46;i++){const py=R(Y(26),Y(3)),k=(py-Y(26))/(Y(3)-Y(26));blob(R(0,W),py,R(160,460),R(8,26)*(1+k),k>.55?'150,104,120':'62,70,128',R(.05,.15))}   // low cloud with the city under it
 blob(X(84),HZ,900,170,'226,150,92',.3);blob(X(20),HZ,700,130,'170,120,130',.22);blob(X(140),HZ,600,130,'190,130,110',.2);
 x.fillStyle='#0a0d20';x.beginPath();x.moveTo(0,HZ);for(let px=0;px<=W;px+=8)x.lineTo(px,HZ-14-20*(.5+.5*sin(px*.0031))*(.6+.4*sin(px*.011+2))-5*sin(px*.037));x.lineTo(W,HZ);x.fill();
 for(let i=0;i<900;i++){x.fillStyle=`rgba(${pick(LIT)},${R(.15,.7)})`;x.fillRect(R(0,W),HZ-R(1,26),1.4,1.4)}
 // a building: body, its own faint light from below, lit windows
 const tower=(px,pb,w,hh,body,cw,ch,p,al,hue)=>{g=x.createLinearGradient(0,pb-hh,0,pb);g.addColorStop(0,body);g.addColorStop(1,hue||body);x.fillStyle=g;x.fillRect(px,pb-hh,w,hh);const warm=r()<.7;for(let wy=pb-hh+ch*.8;wy<pb-ch*.3;wy+=ch){const floor_=r()<.08?1.7:1,dark=r()<.12;if(dark)continue;for(let wx=px+cw*.45;wx<px+w-cw*.7;wx+=cw)if(r()<p*floor_){x.fillStyle=`rgba(${warm?LIT[floor(r()*3)]:LIT[2+floor(r()*3)]},${al*R(.25,1)})`;x.fillRect(wx,wy,cw*.58,ch*.5)}}};
 for(let k=0;k<4;k++){const sc=[.6,.8,1,1.15][k];for(let az=-75;az<165;){const w=R(.5,1.7)*sc,core=exp(-(((az-66)/17)**2))+.8*exp(-(((az-118)/13)**2))+.7*exp(-(((az-8)/20)**2)),hh=(R(.5,1.5)+core*R(1,6.4)*(r()<.25?1.35:1))*(k===3?.62:1),px=X(az);
   tower(px,HZ,w*P,hh*P,['#10132c','#0d1026','#0a0d1f','#070a18'][k],3.1,3.6,[.34,.34,.32,.3][k],[.5,.65,.85,.9][k],['#2a2038','#231b33','#1a162a','#14111f'][k]);
   if(hh>4.4&&r()<.5){x.fillStyle='#0b0e20';x.fillRect(px+w*P*.45,HZ-hh*P-R(8,22),1.6,22);if(r()<.6){x.fillStyle=pick(['rgba(120,170,255,.8)','rgba(255,214,150,.85)','rgba(190,120,255,.6)']);x.fillRect(px,HZ-hh*P,w*P,2.4)}}az+=w*R(.75,1.5)}}
 // water: the skyline turned over, pulled long and broken by ripples
 const copy=document.createElement('canvas');copy.width=c.width;copy.height=c.height;copy.getContext('2d').drawImage(c,0,0);x.fillStyle='#04071a';x.fillRect(0,HZ,W,H-HZ);x.save();x.translate(0,HZ);x.scale(1,-1.5);for(const [dx,a] of [[0,.34],[-2,.2],[2,.2],[5,.12],[-5,.12]]){x.globalAlpha=a;x.drawImage(copy,0,(HZ-150)*SS,W*SS,150*SS,dx,-150,W,150)}x.restore();x.globalAlpha=1;
 for(let i=0;i<5200;i++){const t=r()**1.5,py=HZ+1+t*150,l=R(6,40)*(.4+t);x.fillStyle=r()<.72?`rgba(3,6,20,${R(.11,.45)})`:`rgba(120,130,190,${R(.02,.1)})`;x.fillRect(R(0,W),py,l,1+1.6*t)}
 for(let i=0;i<90;i++){const px=X(R(-75,165)),col=pick(LIT),n=R(40,130);for(let j=0;j<n;j+=3){x.fillStyle=`rgba(${col},${.34*(1-j/n)*R(.2,1)})`;x.fillRect(px-R(1,4)-j*.02,HZ+j,R(3,9),1.8)}}
 // the bridge: two towers, main cable, hangers, the deck with its traffic
 {const a=79,b=101,dk=1.15,tp=8.2,E=14,cab=az=>az<a?mix(dk+.1,tp,((az-a+E)/E)**1.25):az>b?mix(dk+.1,tp,((b+E-az)/E)**1.25):dk+.7+(tp-dk-.7)*((az-90)/11)**2;
  for(let az=a-E+.01;az<b+E;az+=.42){x.lineWidth=1;x.strokeStyle='rgba(150,165,215,.22)';x.beginPath();x.moveTo(X(az),Y(cab(az)));x.lineTo(X(az),Y(dk));x.stroke()}
  x.fillStyle='#070a1a';x.fillRect(X(a-E-40),Y(dk)-1,X(b+E+40)-X(a-E-40),6);for(let az=a-E-38;az<b+E+40;az+=5)x.fillRect(X(az),Y(dk),3,HZ-Y(dk)+3);
  for(const t of [a,b]){x.fillStyle='#10142c';for(const dx of [-.42,.28])x.fillRect(X(t+dx),Y(tp+.15),.2*P,HZ+5-Y(tp+.15));for(const e of [tp,tp-2.2,tp-4.6])x.fillRect(X(t-.42),Y(e),.9*P,4);blob(X(t),Y(dk+1.2),16,62,'255,196,120',.55);blob(X(t),Y(tp),22,22,'255,90,60',.4);blob(X(t),HZ+40,10,60,'255,180,110',.35)}
  for(let az=a-E+.02;az<b+E;az+=.36){blob(X(az),Y(cab(az)),3.6,3.6,'255,238,206',1);x.fillStyle='rgba(255,244,220,.95)';x.fillRect(X(az)-.8,Y(cab(az))-.8,1.7,1.7)}
  for(let az=a-E-38;az<b+E+40;az+=.62)blob(X(az),Y(dk+.22),4.2,4.2,'255,176,92',.9);for(let i=0;i<150;i++){x.fillStyle=r()<.5?'rgba(255,250,236,.95)':'rgba(255,60,40,.9)';x.fillRect(X(R(a-E-38,b+E+40)),Y(dk)-2.2,2.6,1.7)}
  for(let i=0;i<44;i++){const px=X(R(a-E,b+E));for(let j=0;j<110;j+=3){x.fillStyle=`rgba(255,200,130,${.3*(1-j/110)*R(.2,1)})`;x.fillRect(px+R(-4,3),HZ+6+j,R(3,8),1.7)}}}
 // boats at anchor, then the near shore: the quay with its lamps, wet streets, dark roofs
 for(let i=0;i<16;i++){const px=X(R(-60,160)),py=Y(R(-7,-3));blob(px,py,6,6,pick(LIT),.9);blob(px,py+14,4,20,pick(LIT),.3)}
 const Q=Y(-9.6);x.fillStyle='#060817';x.fillRect(0,Q,W,H-Q);x.fillStyle='#11142a';x.fillRect(0,Q,W,3);for(let az=-75;az<165;az+=1.45){const px=X(az+R(-.1,.1));blob(px,Q-7,15,15,'255,184,104',.75);x.fillStyle='rgba(255,236,200,1)';x.fillRect(px-1.2,Q-8,2.6,2.6);blob(px,Q-26,5,26,'255,184,104',.22);blob(px,Q+9,22,7,'255,170,96',.28)}
 for(let i=0;i<120;i++){const px=R(0,W),k=r()<.5;blob(px,Q+R(13,17),7,4,k?'255,246,226':'255,54,36',.8)}
 for(let k=0;k<3;k++)for(let az=-76;az<165;){const w=R(2.4,6)*(1+.4*k),el=-11.4-k*3.4-R(0,1.8),px=X(az);tower(px,H+4,w*P,H+4-Y(el),['#0a0c1c','#080a18','#060813'][k],9+3*k,12+4*k,.14,.62,'#0d0c18');x.fillStyle='rgba(90,104,160,.28)';x.fillRect(px,Y(el),w*P,1.5);
   if(r()<.5){x.fillStyle='#0b0d1c';x.fillRect(px+w*P*R(.1,.6),Y(el)-R(7,15),R(12,30),16)}az+=w*R(1,1.12)}
 // towers close by, standing up past the top of the glass
 for(const [az,w,el,p,bd] of [[-58,13,30,.2,'#0a0d20'],[-34,9,17,.26,'#0b0e22'],[12.5,8.5,24,.2,'#090c1e'],[21,6,16.2,.3,'#0c1026'],[34,5,11,.24,'#0a0d20'],[124,6,21.2,.24,'#0a0d20'],[133,10,30,.18,'#080b1c'],[149,7,15,.26,'#0b0e22']]){const px=X(az),ww=w*P;tower(px,H,ww,H-Y(el),bd,10.5,14.5,p,.95,'#121128');
  x.fillStyle='rgba(120,140,210,.16)';for(let wx=px;wx<px+ww;wx+=10.5*4)x.fillRect(wx,Y(el),1.2,H);g=x.createLinearGradient(px,0,px+ww,0);g.addColorStop(0,'rgba(90,110,190,.2)');g.addColorStop(.12,'rgba(0,0,0,0)');g.addColorStop(.88,'rgba(0,0,0,.25)');g.addColorStop(1,'rgba(0,0,0,.6)');x.fillStyle=g;x.fillRect(px,Y(el),ww,H);
  x.fillStyle=pick(['rgba(110,160,255,.7)','rgba(255,206,140,.7)','rgba(170,120,255,.6)']);x.fillRect(px,Y(el)-1,ww,2.6);blob(px+ww/2,Y(el),ww*.7,16,'110,130,220',.22)}
 return c}
// the pinlights as two pictures seen from above: sharp dots (the ceiling, and its reflection in glass and lacquer) and soft pools (the light they throw down)
let poolTex,dotsTex,cityTex;
function sceneInit(){try{window.Sound13&&!testing&&Sound13.preload(['club'])}catch(e){}cityTex=tex(paintCity());const mk=(w,hh,r,stops)=>{const c=document.createElement('canvas');c.width=w;c.height=hh;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,w,hh);x.globalCompositeOperation='lighter';
  for(const [X,Y,I] of pins){const u=(X-PO[0])/PS[0]*w,v=(Y-PO[1])/PS[1]*hh,R=r*w/PS[0],g=x.createRadialGradient(u,v,0,u,v,R);for(const [o,a] of stops)g.addColorStop(o,`rgba(255,${o<.2?236:214},${o<.2?205:160},${a*min(1,I)})`);x.fillStyle=g;x.fillRect(u-R,v-R,2*R,2*R)}return tex(c)};
 poolTex=mk(128,384,1.3,[[0,.8],[.35,.36],[.7,.08],[1,0]]);dotsTex=mk(512,1536,.075,[[0,1],[.3,1],[.5,.22],[1,0]])}
// where the player's centre may be, what blocks him, where the camera may be, and the height of the floor
const AREAS=[[-1.02,-4.1,1.02,-.25],[-.66,-.6,.66,.6],[ML+.36,.36,BF-.34,LY+.4],[BF-.34,.36,MR-.36,B0-.36],[BF-.34,B1+.36,MR-.36,LY+.4],[-RX+.4,LY+.25,RX-.4,RY-.4],...BOOTHS.map(yc=>[-2.72,yc-.42,ML+.4,yc+.42])];   // (fix-clipping) -2.72: his thighs stay out of the drum table
const BOXES=[...STOOLS.map(y=>[SX-.42,y-.4,BF,y+.4]),[-4.1,RY-1.2,-.6,RY],[.6,RY-1.2,4.1,RY],[-1.0,20.7,1.0,RY],[-3.15,19.7,-1.55,20.92],[1.55,19.7,3.15,20.92],
 ...CHAIRS.map(x=>[x-.62,18.66,x+.62,19.82])];
const floorZ=(x,y)=>y>LY+.3?PZ:y>LY?.15:0;
const CAM=[[-1.06,VY+.34,1.06,-.6],[-.65,-.6,.65,.6],   // (fix-clipping) the vestibule to .35 short of the door's wall stubs (y -.25), then only the doorway's own width less .35 (the eye was inside the stubs)
 [ML+.32,.3,BF-.14,LY],[BF-.14,.3,MR-.34,B0-.3],[-RX+.34,LY,RX-.34,RY-.3]];
// who is here: her names one of the women's looks (../altair-one/cast/f.*), man one of the men's (m.*); castkit/cast.py says who they are. LOOKS: the player, and
// the old hero in two tints for a page without them (then clip is what he does and z lifts him onto a seat). wc is what she or he does, wz (wx, wy) where
const LOOKS=[{sweater:[.035,.05,.115],hair:[1,1,1],skin:[1,1,1],trousers:[.60,.52,.37],shirt:[.50,.62,.86],model:'eli'},
 {sweater:[.6,.6,.64],hair:[.42,.42,.5],skin:[.72,.66,.62],trousers:[.025,.025,.03],shirt:[.8,.8,.84],model:'eli'},
 {sweater:[.03,.03,.036],hair:[.45,.42,.45],skin:[.95,.9,.88],trousers:[.02,.02,.024],shirt:[.05,.05,.06],model:'eli'}];
const CAST=[{who:'bartender',x:3.08,y:7.5,h:-PI/2-.2,her:'bartender'},{who:'second bartender',x:3.08,y:12.9,h:-PI/2+.35,man:'barman',wc:'idle'},
 {who:'Vera\u2019s friend',x:1.3,y:5.52,h:.3,her:'friend',clip:'talk'},{who:'Vera\u2019s friend',x:1.27,y:6.46,h:PI-.25,her:'friend2',wc:'stand'},   // the pair talking
 {who:'Aria',x:1.31,y:11.55,h:PI/2+.55,her:'aria',wc:'stand'},                      // alone at the bar, in the blue of the back bar, the only one in champagne silk
 {who:'guest',x:SX+.04,y:8.7,h:PI/2,her:'ivory',clip:'sit',z:.28,wc:'stool',wz:0},{who:'Leonardo',x:SX+.2,y:13.9,h:PI/2,clip:'sit',z:.31,man:'leonardo',wc:'stool',wz:0,wx:SX+.04},   // on stools
 {who:'guest',x:-3.6,y:3.35,h:PI/2,her:'wine',clip:'sit',wc:'sitglass',wz:-.035},{who:'guest',x:-3.42,y:3.35+.5,h:PI,her:'slate',clip:'sit',wc:'sittalk',wz:-.035},              // booths
 {who:'Grant',x:-3.6,y:6.95,h:PI/2,clip:'sit',man:'grant',wc:'sit',wz:-.035,wx:-3.8},{who:'Coralie',x:-3.42,y:6.95-.5,h:0,her:'coralie',clip:'sit',wc:'sitx',wz:-.035},
 {who:'guest',x:-3.42,y:10.55-.5,h:0,her:'gold',clip:'sit',wc:'sittalk',wz:-.035},{who:'guest',x:-3.42,y:10.55+.5,h:PI,clip:'sit',man:'white_shirt',wc:'sitglass',wz:-.035,wy:11.25},
 {who:'guest',x:-3.6,y:14.15,h:PI/2,her:'black',clip:'sit',wc:'sitx',wz:-.035},
 {who:'guest',x:-2.86,y:20.97,h:PI,her:'silver',clip:'sit',z:PZ,wc:'sitglass',wz:PZ-.035},{who:'guest',x:-1.86,y:20.97,h:PI,her:'cobalt',clip:'sit',z:PZ,wc:'sittalk',wz:PZ-.035},{who:'guest',x:2.35,y:20.97,h:PI,clip:'sit',z:PZ,man:'wine_shirt',wc:'sittalk',wz:PZ-.035,wy:21.17},   // the sofas
 {who:'guest',x:1.73,y:19.6,h:0,her:'umber',clip:'sit',z:PZ,wc:'sitx',wz:PZ-.065},                                                                   // a club chair, back to the room
 {who:'DJ',x:0,y:21.68,h:PI,clip:'talk',z:PZ,man:'dj',wc:'dj'},
 {who:'Vera',x:-2.16,y:12.35,h:PI/2-.1,her:'vera',wc:'stand'},                                                                                // watching, across the room
 {who:'dancer',x:-1.05,y:19.75,h:.5,her:'red',dance:0,wc:'dance'},{who:'dancer',x:.42,y:20.12,h:-.5,her:'plum',dance:.5,wc:'sway'},{who:'dancer',x:-.75,y:18.8,h:.5,her:'rose',dance:1.1,wc:'sway'},{who:'dancer',x:.98,y:18.95,h:-.6,her:'ink',dance:1.7,wc:'dance'},
 {who:'guest',x:4.0,y:18.45,h:PI/2+.2,her:'emerald',wc:'glass'},{who:'guest',x:3.98,y:20.4,h:PI/2-.25,her:'dove',clip:'talk',wc:'stand'},                          // at the window, dark against the harbour
 {who:'guest',x:-3.95,y:19.0,h:.4,her:'noir',clip:'talk'},{who:'guest',x:-3.55,y:19.8,h:PI+.35,her:'scarlet',wc:'glass'},
 {who:'guest',x:2.25,y:15.15,h:.75,her:'teal',clip:'talk'},{who:'Bianca',x:2.85,y:15.75,h:PI+.75,her:'bianca',wc:'glass'},                              // round the end of the bar
 {who:'guest',x:-2.12,y:16.45,h:.9,her:'copper',clip:'talk'},{who:'Conrad',x:-1.62,y:16.98,h:.9+PI,man:'conrad',wc:'glass'}];                          // a pair standing by the step
if(CAST.length+1!==NC)throw Error('NC should be '+(CAST.length+1));
const MOv=new Float32Array(moons.flatMap(m=>m.o)),MAv=new Float32Array(moons.flatMap(m=>m.a));
G=GO.concat(GM,GF,GG);const nSolid=GO.length/9,nWall=GM.length/9,nFloor=GF.length/9,nGlass=GG.length/9;
const hallCount=G.length/9,hallVao=gl.createVertexArray();gl.bindVertexArray(hallVao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(G),gl.STATIC_DRAW);
[[0,3,0],[1,3,12],[2,2,24],[3,1,32]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,36,o)});

// ---------- shaders ----------
// point lights, strip lights (with the highlight taken from the point of the strip nearest the mirror direction), and the pinlight pools from above
const LIGHTS=`uniform vec4 L[NL];uniform vec3 LC[NL];uniform vec4 SA[NS],SB[NS],SO[NS];uniform vec3 SK[NS];uniform sampler2D pool;uniform vec4 SPp[4],SPd[4];uniform vec3 SPc[4];uniform float hz;
vec3 lights(vec3 w,vec3 N,vec3 V,float sh,out vec3 sp){vec3 d=vec3(0.);sp=vec3(0.);vec3 R=reflect(-V,N);
 for(int i=0;i<NL;i++){vec3 l=L[i].xyz-w;float r2=dot(l,l);if(r2>16.)continue;l*=inversesqrt(r2);float cu=1.-r2*.0625,a=L[i].w/(1.+r2*.9)*cu*cu;d+=LC[i]*a*max(dot(N,l)*.78+.22,0.);sp+=LC[i]*a*pow(max(dot(N,normalize(l+V)),0.),sh);}
 for(int i=0;i<NS;i++){vec3 a=SA[i].xyz,ab=SB[i].xyz-a,wa=w-a;float aa=dot(ab,ab),t=clamp(dot(wa,ab)/aa,0.,1.);vec3 l=a+ab*t-w;float r2=dot(l,l),r=sqrt(r2);l/=r;float at=SA[i].w/(1.+r*SB[i].w+r2*.22);
  if(SO[i].w>.5){float tt=(SO[i].x-a.x)/(w.x-a.x);if(tt>0.&&tt<1.)at*=smoothstep(-.09,.09,(mix(a.z,w.z,tt)-SO[i].y)*SO[i].z);}
  d+=SK[i]*at*max(dot(N,l)*.75+.25,0.);
  if(at<.012)continue;float rb=dot(R,ab),ts=clamp((dot(wa,ab)-rb*dot(wa,R))/max(aa-rb*rb,1e-4),0.,1.);sp+=SK[i]*at*pow(max(dot(normalize(a+ab*ts-w),R),0.),sh*.35);}
 for(int i=0;i<4;i++){vec3 l=SPp[i].xyz-w;float r=length(l);l/=r;float c=dot(-l,SPd[i].xyz);if(c<SPp[i].w)continue;float a=smoothstep(SPp[i].w,.995,c)*1.5/(1.+.12*r*r);d+=SPc[i]*a*max(dot(N,l)*.85+.15,0.);sp+=SPc[i]*a*pow(max(dot(N,normalize(l+V)),0.),sh);}
 d+=texture(pool,(w.xy-PO)/PS).rgb*1.5*max(N.z*.85+.15,0.);return d;}
// the air is a little hazy: far things sink toward black, and near the back bar the haze itself is lit blue, so people stand out against it
vec3 grade(vec3 c,vec3 w,vec3 eye){float dd=length(eye-w),f=1.-exp(-dd*.022);vec3 m=mix(eye,w,.6);
 float nb=exp(-max(WF-m.x,0.)*.45)*smoothstep(R0A-3.,R0A+.5,m.y)*smoothstep(R1B+3.,R1B-.5,m.y)*smoothstep(HT+.4,HT-.8,m.z);
 float sw=.72+.34*sin(m.y*.9+hz*.16+1.3*sin(m.x*1.1-hz*.11))*sin(m.z*2.1+m.y*.5-hz*.13);
 c=mix(c,vec3(.0,.003,.012),f)+COB*nb*(1.-exp(-dd*.07))*.08*sw+vec3(.05,.035,.14)*smoothstep(15.5,18.5,m.y)*(1.-exp(-dd*.05))*.2*sw;c=1.-exp(-c*1.5);return pow(c,vec3(.95));}`;
const hallPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec2 c;layout(location=3) in float d;
uniform mat4 vp;uniform vec4 SPp[4],SPd[4];out vec3 w,n;out vec2 uv;flat out int k;invariant gl_Position;void main(){w=a;n=b;uv=c;k=int(d+.5);
 if(k==69){int i=int(c.x/4.);vec3 D=SPd[i].xyz,U=normalize(cross(D,vec3(0.,1.,.01))),Q=cross(U,D);vec3 rd=U*a.x+Q*a.y;w=SPp[i].xyz+D*a.z*SPd[i].w+rd*(.03+a.z*SPd[i].w*.17);n=rd;}   // a moving beam is turned into place here
 gl_Position=vp*vec4(w,1.);}`,`
in vec3 w,n;in vec2 uv;flat in int k;uniform vec3 eye;uniform vec3 chars[NC];uniform sampler2D decor,dots,refl,mirr,city;uniform float tm,pass_;uniform vec2 res;uniform vec3 HL;uniform vec4 MO[NM],MA[NM];out vec4 frag;
${LIGHTS}
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return .5*vn(p)+.25*vn(p*2.1)+.125*vn(p*4.3)+.0625*vn(p*8.7);}
float moon(vec2 p){float m=0.;for(int i=0;i<NM;i++){vec2 d=p-MO[i].xy,st=vec2(dot(d,MA[i].xy),dot(d,MA[i].zw));if(st.x>0.&&st.x<1.&&st.y>0.&&st.y<1.){vec2 g=abs(fract(st*vec2(3.,4.))-.5);m+=(1.-.75*step(.44,max(g.x,g.y)))*smoothstep(1.,.3,st.y)*smoothstep(0.,.05,st.y);}}return m;}
vec3 wood(vec2 p,vec3 c){float g=fbm(vec2(p.x*2.,p.y*36.));return c*(.6+.55*g+.09*sin(p.y*95.+g*9.));}
float panel(vec2 q,vec2 s){vec2 d=min(q-.075,s-.075-q);float e=min(d.x,d.y),bev=smoothstep(0.,.045,e);
 float tilt=d.x<d.y?(q.x<s.x*.5?.9:-.9):(q.y<s.y*.5?-1.:1.);return (1.-.55*smoothstep(.011,0.,abs(e)))*(1.+.17*step(0.,e)*(1.-bev)*tilt+.05*bev);}
// what the back bar looks like from the room: two recesses in a black wall, bright under the hidden strip, bright again at the lit shelf
vec3 recess(float y,float z,float b){float m=max(smoothstep(R0A-b,R0A+b,y)*smoothstep(R0B+b,R0B-b,y),smoothstep(R1A-b,R1A+b,y)*smoothstep(R1B+b,R1B-b,y))*smoothstep(RZ0-b,RZ0+b,z)*smoothstep(RZ1+b,RZ1-b,z);
 float t=clamp((z-RZ0)/(RZ1-RZ0),0.,1.);return (vec3(.5,.66,1.)*1.5*smoothstep(.8,1.,t)+COB*(.1+.45*t*t)+vec3(.35,.5,1.)*.9*smoothstep(.32,.2,t))*m;}
// what the lounge windows show, looked up by direction only, so it sits far away and slides as you move; the water moves, beacons blink
vec3 harbour(vec3 d){float az=degrees(atan(d.y,d.x)),el=degrees(atan(d.z,length(d.xy)));if(el<-1.&&el>-9.3&&(az>39.5&&az<123.5||az>-24.&&az<12.))az+=.16*sin(el*23.+tm*1.1)*sin(el*9.-tm*.7+az*.8)*smoothstep(-1.,-3.,el);
 vec3 c=texture(city,vec2((az+75.)/240.,(34.-el)/60.)).rgb;c=c*c*1.9+c*.17;c*=.94+.06*sin(tm*3.+az*9.+el*31.)*step(.4,max(c.r,c.b));
 for(int i=0;i<4;i++){float f=float(i);vec2 p=i==0?vec2(79.,8.4):i==1?vec2(101.,8.4):i==2?vec2(127.,21.6):vec2(21.,16.6);c+=vec3(1.,.08,.04)*1.4*smoothstep(.34,.05,length(vec2(az,el)-p))*smoothstep(.2,.9,sin(tm*(i<2?1.6:2.2)+f*1.7));}return c;}
// a cheap mirror image for glass and lacquer: the ray is followed to the back bar wall or to the ceiling with its pinlights
vec3 env(vec3 p,vec3 R,float b){float tc=R.z>.02?(HT-p.z)/R.z:1e9,tw=(R.x>.02&&p.x<WF-.01&&p.y>.02)?(WF-p.x)/R.x:1e9;
 if(tw<tc){vec3 q=p+R*tw;return recess(q.y,q.z,b+.025*tw);}
 if(tc<1e8){vec2 q=p.xy+R.xy*tc;return texture(dots,(q-PO)/PS).rgb*2.5;}return vec3(0.);}
void main(){
 vec3 V=normalize(eye-w),N=normalize(n);if(dot(V,N)<0.)N=-N;
 float al=abs(N.x)>.5?w.y:w.x;vec3 base=vec3(.5);float gloss=0.,sh=24.,alpha=1.,rf=0.,bl=.06;vec3 emit=vec3(0.),Nr=N;
 float us=floor(uv.x/4.),ut=floor(uv.y/4.);vec2 f=uv-4.*vec2(us,ut)-1.;
 if(k==0){float st=smoothstep(.46,.5,abs(fract(al/.16)-.5));base=mix(vec3(.80,.74,.58),vec3(.74,.69,.52),st)*(.93+.1*fbm(vec2(al,w.z)*3.));}
 else if(k==1){vec2 q=vec2(mod(al,.8),w.z-.16);base=wood(vec2(w.z,al),vec3(.40,.215,.105))*(w.z>.16?panel(q,vec2(.8,.84)):1.);gloss=.22;sh=40.;}
 else if(k==2||k==15){float id=floor(w.x/.115),o=h(vec2(id,3.))*3.,sg=floor((w.y+o)/1.3);float e=min(fract(w.x/.115),1.-fract(w.x/.115))*.115,e2=min(fract((w.y+o)/1.3),1.-fract((w.y+o)/1.3))*1.3;
  base=wood(vec2(w.y+id*7.3,w.x),vec3(.36,.2,.10))*(.78+.4*h(vec2(id,sg)))*(.55+.45*smoothstep(0.,.004,min(e,e2)));gloss=.5;sh=70.;if(k==15)emit=vec3(1.,.66,.30)*.42*pow(uv.y,1.6)*smoothstep(0.,.3,uv.x)*smoothstep(1.,.7,uv.x);}
 else if(k==3){float x=abs(w.x);vec2 q=fract(w.xy/.26)-.5;float dm=abs(q.x)+abs(q.y);base=vec3(.045,.07,.16)*(.8+.4*vn(w.xy*90.))*(1.+.55*smoothstep(.34,.3,dm));
  base=mix(base,vec3(.55,.40,.14),smoothstep(.02,.012,abs(x-.64))+smoothstep(.008,.004,abs(x-.70))+.6*smoothstep(.05,.04,dm));base=mix(base,vec3(.30,.05,.07),smoothstep(.02,.015,abs(x-.745)));}
 else if(k==4){vec2 s=vec2(.46,.693),q=mod(vec2(uv.x*.92,(1.-uv.y)*2.08),s);base=vec3(.055,.15,.105)*(.9+.2*fbm(vec2(uv.y*3.,uv.x*30.)))*panel(q,s);gloss=.3;sh=50.;}
 else if(k==5){base=vec3(.62,.44,.16);gloss=1.1;sh=30.;}
 else if(k==6){emit=vec3(1.,.74,.40)*(1.5+.4*sin(w.z*40.));base=vec3(0.);}
 else if(k==7){base=vec3(.78,.74,.66)*(.95+.07*fbm(w.xy*2.));}
 else if(k==8){base=texture(decor,uv).rgb;gloss=.08;}
 else if(k==9){vec2 p=vec2(uv.x,1.-uv.y);vec3 sky=mix(vec3(.05,.09,.20),vec3(.015,.03,.09),p.y);float mo=length((p-vec2(.68,.74))*vec2(1.7,2.1)/2.1);sky+=vec3(.9,.95,1.)*smoothstep(.07,.062,mo)+vec3(.25,.33,.5)*exp(-mo*9.);
  sky=mix(sky,vec3(.01,.02,.03),smoothstep(.02,0.,p.y-.22-.16*fbm(vec2(p.x*7.,1.))));vec2 g=abs(fract(p*vec2(3.,4.))-.5);float bar=step(.46,max(g.x,g.y*1.0));emit=mix(sky*1.25,vec3(.06,.035,.02),bar);base=vec3(0.);}
 else if(k==10){base=vec3(.11,.10,.10)*(.6+.4*smoothstep(.2,.5,abs(fract(w.x/.07)-.5)*2.));gloss=.35;}
 else if(k==11){emit=texture(decor,uv).rgb*1.5;base=vec3(0.);}
 else if(k==13){base=wood(abs(N.z)>.5?w.xy:vec2(w.z,al),vec3(.37,.20,.10));gloss=.22;sh=40.;}
 else if(k==14){base=vec3(.05,.08,.19)*(.8+.4*vn(w.xy*60.));gloss=.12;}
 else if(k==16){base=vec3(.80,.77,.70);}
 else if(k==17||k==18){vec2 g=abs(fract(vec2(uv.x*3.,uv.y))-.5);float bar=step(.45,g.x);vec3 gls=k==18?vec3(1.,.72,.36)*(.55+.25*vn(uv*vec2(5.,2.))):vec3(.03,.035,.05);emit=mix(gls,vec3(.05,.03,.02),bar);base=vec3(0.);gloss=k==17?.5:0.;}
 else if(k==19){vec2 p=(w.xy-vec2(4.35,25.))/vec2(1.6,2.4);float e=max(abs(p.x),abs(p.y));vec2 q=fract(w.xy/.3)-.5;float dm=abs(q.x)+abs(q.y),md=length(p*vec2(1.,1.5));
  base=vec3(.25,.04,.05)*(.8+.4*vn(w.xy*80.))*(1.+.5*smoothstep(.3,.26,dm));base=mix(base,vec3(.05,.07,.16),smoothstep(.8,.82,e));
  base=mix(base,vec3(.55,.42,.16),clamp(smoothstep(.015,.008,abs(e-.81))+smoothstep(.012,.006,abs(e-.95))+.7*smoothstep(.06,.045,dm),0.,1.));base=mix(base,vec3(.05,.07,.16),smoothstep(.42,.4,md));base=mix(base,vec3(.55,.42,.16),smoothstep(.015,.006,abs(md-.41)));}
 else if(k==20){vec2 q=abs(N.z)>.5?w.xy:vec2(al,w.z);vec2 g=q/.17;g.x+=.5*floor(g.y);float tuft=smoothstep(0.,.22,length(fract(g)-.5));base=vec3(.21,.05,.045)*(.55+.45*tuft)*(.85+.3*fbm(q*9.));gloss=.55;sh=28.;}
 else if(k==21){base=vec3(.66,.63,.58)*(.8+.3*fbm(vec2(al,w.z)*5.+w.xy*3.));gloss=.25;sh=50.;}
 else if(k==22){float hh=1.-uv.y,f=fbm(vec2(uv.x*5.,hh*3.2-tm*2.2))+.5*vn(vec2(uv.x*11.+tm,hh*7.-tm*4.)),fl=smoothstep(0.,.55,f*1.25-hh*1.45+.3)*(1.-pow(abs(uv.x-.5)*2.,3.));
  emit=mix(vec3(1.,.22,.03),vec3(1.,.82,.35),fl)*fl*2.4+vec3(.5,.08,.01)*smoothstep(.25,0.,hh);base=vec3(.02);}
 else if(k==23){float r=floor(w.z/.37),fz=fract(w.z/.37),x=al*24.+h(vec2(r,1.))*9.,id=floor(x),fx=fract(x),hh=.6+.3*h(vec2(id,r)),pick=h(vec2(id,r+7.));
  vec3 c=pick<.3?vec3(.06,.09,.2):pick<.55?vec3(.3,.05,.06):pick<.75?vec3(.07,.18,.11):pick<.9?vec3(.5,.38,.2):vec3(.08,.07,.07);
  base=c*(.65+.35*smoothstep(0.,.14,fx)*smoothstep(1.,.86,fx));base=mix(base,vec3(.7,.55,.2),step(.5,h(vec2(id,r+3.)))*smoothstep(.02,.008,abs(fz-.08-hh*.6)));
  if(fz>.08+hh)base=vec3(.03,.02,.015);if(fz<.08)base=wood(vec2(w.z,al),vec3(.37,.20,.10));gloss=.15;}
 else if(k==24){float row=floor(w.z/.42);vec2 q=fract(vec2(al/.3+.5*row,w.z/.42))-.5;float dm=abs(q.x)*1.4+abs(q.y);base=vec3(.06,.15,.105)*(.9+.12*fbm(vec2(al,w.z)*4.))*(1.+.28*smoothstep(.34,.3,dm)-.18*smoothstep(.12,.1,dm));}
 else if(k==28){float f=sin(al*42.+2.*sin(w.z*1.3));base=vec3(.30,.045,.06)*(.45+.4*f*f+.15*fbm(vec2(al*3.,w.z)));base=mix(base,vec3(.6,.45,.16),step(w.z,.2)*step(.15,w.z));gloss=.12;}
 else if(k==29){base=vec3(.025,.02,.02);}
 // ---- Altair ----
 else if(k==31||k==53||k==59||k==61){base=vec3(.013,.014,.019);gloss=.45;sh=200.;rf=.6;if(w.y<-.2)base=vec3(.055,.066,.105);   // black lacquer; the back bar's rear wall; the doors; cabinets
  if(k==53){float t=clamp((w.z-ZS)/(RZ1-ZS),0.,1.);emit=COB*(1.1*pow(t,11.)+.012*t+.16*exp(-(w.z-ZS)*11.));vec2 g=vec2((w.y-eye.y*.12)/.15,(w.z-eye.z*.1)/.085),c=floor(g),q=fract(g);emit+=vec3(.06,.2,.8)*.42*step(.86,h(c+40.))*smoothstep(0.,.12,q.x)*smoothstep(.62,.5,q.x)*step(.3,q.y)*step(q.y,.72)*(1.-.55*step(abs(q.x-.3),.03))*smoothstep(1.36,1.5,w.z)*smoothstep(2.15,1.9,w.z);rf=0.;gloss=.03;base=vec3(.003,.004,.008);}
  if(k==59){vec2 g=abs(vec2(abs(w.x)-.54,w.z-1.28))-vec2(.44,.94);base*=.35+.65*smoothstep(.002,.008,abs(max(g.x,g.y)));}
  if(k==61){float g=min(min(abs(w.z-.33),abs(w.z-.64)),abs(fract(al/.62)-.5)*.62);base*=.2+.8*smoothstep(.002,.006,g);emit=COB*.05*smoothstep(.5,RZ0,w.z)*step(abs(N.z),.5);}}
 else if(k==33){base=vec3(.006,.007,.01);gloss=2.2;sh=320.;rf=1.7;bl=.03;}                 // black glass
 else if(k==34){float lv=us/15.,br=(.07+1.2*lv*lv+.2*lv)*1.75;bool mir=ut>1.5,top=mod(ut,2.)>.5;vec3 tn=mix(vec3(.36,.5,.72),vec3(.68,.82,1.),smoothstep(.15,.9,lv));   // (fix-clubs) ice, as the city's buildings
    // a plate of glass in a stack (polish: green glass, not white)
  if(abs(n.z)>.5){float e=min(min(f.x,1.-f.x),min(f.y,1.-f.y)),rim=smoothstep(.12,0.,e),in2=.22*smoothstep(.035,0.,abs(e-.17)),sheen=pow(1.-abs(dot(V,N)),2.);
   emit=top?mix(tn,vec3(.9,1.,.92),.25)*br*(.16+.95*rim+in2*.8+.3*sheen+.06*smoothstep(.3,.9,f.x+f.y-.4)):tn*br*(.1+.45*rim);}   // edge-lit glass: bright rim, dark tinted face
  else{float bnd=sin(f.y*3.14159);bnd*=bnd;emit=mix(tn*vec3(.3,.66,.5),mix(tn,vec3(1.),.12),bnd)*br*(.16+.8*bnd)*(.75+.25*sin(f.x*3.14159));}
  if(mir)emit*=.55;base=vec3(0.);}
 else if(k==72){float lv=us/15.,br=.35+.85*lv,nv=abs(dot(V,N));bool mir=ut>1.5;vec3 ice=vec3(.66,.8,1.);   // (fix-clubs) a building of the model city: smoked glass, lit floors, bright edges and roof line
  if(abs(n.z)>.5){float e=min(min(f.x,1.-f.x),min(f.y,1.-f.y));emit=mir?vec3(0.):ice*br*(.05+.85*smoothstep(.16,0.,e))+vec3(.015,.022,.04);}
  else{vec2 nh=normalize(n.xy+1e-5);float u=dot(w.xy,vec2(-nh.y,nh.x)),z=abs(w.z-${fx(ZB)}),top=mir?f.y:1.-f.y;
   vec2 g=vec2(u/.0052,z/.0072),c=floor(g),q=fract(g);float fw=fwidth(g.x)+fwidth(g.y),win=step(.22,q.x)*step(q.x,.78)*step(.28,q.y)*step(q.y,.78),on=step(.62-.3*lv,h(c+floor(w.xy*9.)*7.31));
   vec3 wc=h(c+vec2(3.,9.))<.72?vec3(.78,.88,1.):vec3(1.,.74,.42);float wl=mix(win*on,.3*(.38+.3*lv),smoothstep(.8,1.6,fw));
   float ed=smoothstep(.07,0.,min(f.x,1.-f.x)),te=smoothstep(.05,0.,top);
   emit=vec3(.006,.012,.035)*(.4+.6*top)+wc*wl*br*.85+ice*br*(1.05*ed+1.25*te)+vec3(.25,.45,1.)*br*.22*exp(-z/.018)+ice*.09*pow(1.-nv,2.);}
  if(mir)emit*=.5;base=vec3(0.);}
 else if(k==73){base=vec3(.5,.36,.15)*(.8+.35*vn(vec2(al*300.,w.z*4.)));gloss=1.3;sh=70.;}   // (fix-clubs) brushed brass: the foot rail
 else if(k==35){emit=vec3(1.,.66,.3)*(.7+1.4*f.y);base=vec3(0.);}                           // candle glass
 else if(k==36){float vz=(w.z-RZ0)/(ZS-RZ0),glow=0.;for(int i=-1;i<2;i++){float c=floor(al/.43)+float(i),o=h(vec2(c,3.));vec2 q=vec2(al-(c+.5+(o-.5)*.7)*.43,(vz-.24-.1*h(vec2(c,8.)))*.34);float s=h(vec2(c,5.));glow+=(.1+s*s)*(.8*exp(-dot(q,q)*230.)+.75*exp(-dot(q,q)*38.));}   // frosted glass over a row of lamps: bright pools low down, grey-violet haze above
  float body=mix(1.05,.22,smoothstep(.25,.95,vz))*(.55+.6*vn(vec2(al*1.4,2.)))+.5*smoothstep(.12,.0,vz);vec3 bl_=mix(vec3(.06,.17,1.)+MD.x*vec3(.04,-.07,0.),vec3(.34,.37,.6),smoothstep(.3,.9,vz)*.9);emit=bl_*body+vec3(.7,.8,1.)*glow;
  float ln=0.,sh_=1.;for(int i=0;i<3;i++){float s=i==0?.71:i==1?1.13:.53,q=al/s+float(i)*.37,c=floor(q),d=min(fract(q),1.-fract(q))*s;sh_*=.76+.5*h(vec2(c,float(i)+20.));ln+=smoothstep(.0035,.0012,d)*(i==1?1.:.45);}   // sheets set one over another, their edges catching the light
  emit=(emit*sh_+mix(vec3(.2,.3,.6),vec3(.45,.8,.75),.5)*ln*.38+vec3(.4,1.,.85)*.35*smoothstep(.965,.985,vz))*(1.+.06*MD.y);base=vec3(0.);}
 else if(k==37){float t=clamp((w.z-RZ0)/(RZ1-RZ0),0.,1.);emit=COB*(.2+.95*t*t)+vec3(.4,.56,1.)*.6*pow(t,9.)+vec3(.2,.35,1.)*.35*exp(-abs(w.z-1.12)*6.);base=vec3(0.);}   // side wall of a recess
 else if(k==38){base=vec3(.15,.16,.18)*(.85+.3*vn(vec2(al*3.,w.z*160.)));gloss=1.1;sh=50.;rf=.5;}   // brushed steel
 else if(k==39){emit=COB*1.5+vec3(.1,.16,.2);base=vec3(0.);}                                 // a line of cobalt light
 else if(k==40){vec2 q=abs(N.z)>.5?w.xy:vec2(al,w.z);float ch=abs(N.z)>.5?1.:.5+.5*smoothstep(0.,.012,abs(fract(w.z/.11)-.5)*.11);base=vec3(.018,.018,.022)*ch*(.8+.4*fbm(q*14.));gloss=.22*ch;sh=26.;}   // black leather, channelled
 else if(k==41||k==58){vec2 e=abs(fract(w.xy/1.2)-.5);float joint=smoothstep(.4975,.4995,max(e.x,e.y)),v=fbm(w.xy*1.3+7.);                // polished black stone
  base=(vec3(.04,.043,.052)*(.7+.6*v)+vec3(.05,.055,.06)*.5*smoothstep(.62,.66,fbm(w.xy*vec2(2.,7.)+v*3.)))*(1.-.6*joint);gloss=.22;sh=140.;if(k==58){rf=1.;bl=.1;}}
 else if(k==42){base=vec3(.03,.04,.09)*(.55+.9*vn(w.xy*120.));}                              // midnight carpet
 else if(k==43){base=vec3(.014,.015,.019);{vec2 q=w.xy*vec2(1.15,2.6);q+=1.1*vec2(vn(w.xy*.8+tm*.03),vn(w.xy*.7+9.-tm*.025));float r=1.-abs(2.*vn(q)-1.),r2=1.-abs(2.*vn(q*1.7+5.)-1.);emit=vec3(.1,.2,.95)*(pow(r,14.)*.34+pow(r2,18.)*.16)*smoothstep(.42,.8,vn(w.xy*vec2(1.3,.9)+31.))*exp(-abs(w.x-1.9)*1.1)*smoothstep(R0A-1.5,R0A+1.,w.y)*smoothstep(R1B+1.5,R1B-1.,w.y);}   // ceiling: black, a little sheen, pinlights
  emit+=texture(dots,(w.xy-PO)/PS).rgb*3.5+COB*.085*exp(-max(WF-w.x,0.)*.5)*smoothstep(R0A-2.5,R0A+1.5,w.y)*smoothstep(R1B+2.5,R1B-1.5,w.y)*(.8+.4*fbm(w.xy*.9))+vec3(.7,.8,1.)*.2*HL.y*exp(-pow((w.x-HL.x-w.y*HL.z)/.5,2.))*smoothstep(6.,.6,w.y)*smoothstep(-.1,.5,w.y)*step(abs(w.x-HL.x*.15),3.2);}
 else if(k==47){vec2 g=vec2(al*11.,w.z*11.),gc=floor(g);float on=step(.74,h(gc))*smoothstep(.34,.1,length(fract(g)-.5-.3*(vec2(h(gc+3.),h(gc+7.))-.5)));   // street window: lamps and lit windows across the road, out of focus
  emit=vec3(.012,.018,.035)+mix(vec3(1.,.7,.36),vec3(.6,.76,1.),step(.6,h(gc+11.)))*on*.3+vec3(.8,.87,1.)*1.2*HL.y*exp(-pow((w.x-HL.x)/1.1,2.));base=vec3(0.);}
 else if(k==48){base=vec3(0.);gloss=1.;sh=300.;emit=harbour(normalize(w-eye));}                                             // the window wall at the far end (and the room reflected in it)
 else if(k==51){emit=vec3(.85,.93,1.)*(.25+.9*us/15.)*(ut>1.5?.45:1.);base=vec3(0.);}           // bridge cable
 else if(k==52){if(n.z>.5)emit=(vec3(.3,.46,1.)*.5*(.4+.8*vn(w.xy*vec2(9.,1.3)))+vec3(.7,.85,1.)*.55*pow(vn(w.xy*vec2(16.,5.)+3.),4.))*smoothstep(4.25,3.72,w.x);else emit=vec3(.72,1.,.9)*.95;base=vec3(0.);gloss=2.;sh=200.;}   // glass shelf over its light box
 else if(k==54){float e=min(min(f.x,1.-f.x),min(f.y,1.-f.y)),rim=smoothstep(.2,.03,e),br=.25+.75*us/15.;bool face=abs(n.x)>.5&&abs(w.x)>2.||abs(n.y)>.5&&w.y>17.;      // glass block on a wall
  vec3 tint=ut<.5?vec3(.66,.8,1.):mix(vec3(.2,.4,1.),vec3(.7,.85,1.),fract(br*7.3));
  vec2 cq=(f-.5)*vec2(1.,1.4);float core=face?exp(-dot(cq,cq)*7.):0.,g=face?.06+.42*rim+.5*smoothstep(.8,.98,f.y)+.06*f.y:.65+.25*rim;   // (fix-clubs) a softer rim and a blue core: frosted, lit from inside
 if(ut<.5)g*=(n.z>.5?2.4:1.)*(.45+.55*smoothstep(1.4,2.3,w.z));
  emit=tint*br*g*(ut<.5?1.05:1.25)+vec3(.22,.42,1.)*br*.3*core;base=vec3(.01);gloss=1.;sh=120.;}
 else if(k==56){int pt=int(ut+.5),ty=int(us+.5);float nv=abs(dot(V,N)),sd=dot(normalize(vec3(N.xy,0.)+1e-5),normalize(vec3(V.y,-V.x,0.)+1e-5));   // bottles and the small solid things of the bar; ut is the part
  vec3 T=ty==0?vec3(.98,.47,.06):ty==1?vec3(1.,.66,.2):ty==2?vec3(.47,.03,.025):ty==3?vec3(.78,.26,.035):ty==4?vec3(.8,.88,.95):ty==5?vec3(.97,.31,.04):vec3(.16,.26,.05);
  float ver=smoothstep(.75,.35,abs(N.z)),s1=smoothstep(.075,.03,abs(sd+.56))*ver,s2=smoothstep(.04,.012,abs(sd-.7))*ver;
  if(pt<=1){float hh=f.y*.2,lit=(ty==2?.7:1.)*(2.8*exp(-hh/.014)+1.*exp(-hh/.06)+.24+.55*smoothstep(.3,.0,abs(sd-.38))*exp(-hh/.13));   // spirit: lit from the box below, deepest through the middle
   emit=pow(T,vec3(.35+1.25*nv))*lit*(.3+.7*smoothstep(.04,.3,nv))+T*.45*smoothstep(.12,.0,abs(nv-.36))*exp(-hh/.2)+vec3(1.,.86,.6)*.9*smoothstep(.006,.001,abs(hh-.0065))*nv;
   emit+=vec3(1.,.97,.9)*(1.15*s1*smoothstep(.012,.03,hh)+.4*s2)+vec3(.2,.34,1.)*.16*pow(1.-nv,3.);emit+=vec3(1.,.97,.9)*2.*pow(max(dot(N,normalize(normalize(vec3(-.5,.35,.6))+V)),0.),260.);base=T*.03;gloss=0.;}
  else if(pt==2){float lx=f.x-.5,ly=f.y,sty=us,asp=1.35;vec3 pap=vec3(.93,.87,.72),ink=vec3(.2,.1,.06),sec=vec3(.55,.08,.05);float fw=fwidth(f.y),frame=1.;                       // label: lx across, ly up
   if(ty==1){pap=vec3(.95,.42,.1);ink=vec3(.22,.05,.02);sec=vec3(.98,.88,.66);}else if(ty==2){sec=vec3(.62,.12,.06);}else if(ty==3){pap=vec3(.9,.84,.7);ink=vec3(.3,.05,.06);}
   else if(ty==4){pap=vec3(.95,.92,.85);ink=vec3(.14,.12,.14);sec=vec3(.6,.06,.08);}else if(ty==5){pap=vec3(.05,.045,.05);ink=vec3(.85,.62,.26);sec=vec3(.85,.62,.26);}
   else if(ty==6){pap=vec3(.94,.82,.55);ink=vec3(.12,.07,.05);sec=vec3(.1,.07,.06);}else if(ty==7){pap=vec3(.9,.94,.97);ink=vec3(.06,.16,.45);sec=vec3(.1,.3,.8);frame=0.;}
   vec3 c=pap*(.94+.1*vn(f*vec2(160.,120.)));float ed=min(min(f.x,1.-f.x)*asp,min(ly,1.-ly));
   c=mix(c,ink,frame*.85*(smoothstep(.012,.006,abs(ed-.045))+.7*smoothstep(.007,.003,abs(ed-.068))));
   if(ty==1)c=mix(c,sec,smoothstep(.01,.0,abs(ly-.5)-.17));if(ty==2||ty==6)c=mix(c,sec,smoothstep(.01,.0,abs(ly-(ty==2?.5:.56))-.12)*step(.07,ed));
   if(ty==4){vec2 q=vec2(lx*asp,ly-.76);float a=atan(q.y,q.x),r=length(q);c=mix(c,sec,smoothstep(.1,.094,r+.006*sin(a*18.)));c=mix(c,pap,smoothstep(.062,.056,abs(r-.0)-.0)*step(.35,fract(a*.955+.2))*step(.025,r));}
   else if(ty==7){vec2 q=vec2(lx*asp,ly-.66);float r=length(q);c=mix(c,sec,smoothstep(.17,.163,r)*(.35+.65*step(0.,sin(q.y*85.+3.*sin(q.x*14.)))));}
   else{vec2 q=vec2(abs(lx)*asp,ly-.8);float cr=step(q.y,.075)*step(-.085+.9*q.x*q.x*8.,q.y)*step(q.x,.07);c=mix(c,ty==2?sec:ink,cr*(.55+.45*step(.5,fract((q.x+q.y)*26.))));}   // a small shield, or a seal, or a sun on water
   for(int i=0;i<5;i++){float fi=float(i),y0=i==0?(ty==6?.56:ty==7?.36:.5):.33-.055*fi,sz=i==0?.12:.024,w=i==0?.36:(.34-.07*h(vec2(fi,us)));if(ty==7&&i>0&&i<3)continue;                   // lettering: a name, then small print; strokes only, no words
    vec2 q=vec2(lx/(sz*.62)*asp,(ly-y0)/sz+.5);float id=floor(q.x);if(q.y<0.||q.y>1.||abs((id+.5)*sz*.62/asp)>w)continue;float r1=h(vec2(id,us*7.+fi)),r2=h(vec2(id,us*3.+fi+9.));vec2 g=vec2(fract(q.x),q.y);if(r1>.9)continue;
    float on=step(abs(g.x-.2),.09)+step(abs(g.x-.68),.07)*step(.5,r2)+(step(.88,g.y)*step(.35,r1)+step(g.y,.12)*step(r2,.6)+step(abs(g.y-.5),.06)*step(.3,fract(r1*7.)))*step(.11,g.x)*step(g.x,.75);
    vec3 ic=i==0&&(ty==2||ty==6)?pap:ink;c=mix(c,ic,mix(i==0?.45:.28,clamp(on,0.,1.)*(i==0?.95:.75),smoothstep(sz*.3,sz*.12,fw)));}
   float lit=.2+.8*pow(nv,.8);c*=c*.25+.75;base=c*.07;emit=c*vec3(1.04,1.,.92)*(.95*lit+.3*lit*smoothstep(.7,.0,ly))*(.93+.07*sd)+vec3(.12,.2,.5)*c*.12*pow(1.-nv,2.);gloss=.08;sh=20.;if(ty==5)emit+=ink*.6*smoothstep(.4,.9,c.r)*s1;}
  else if(pt==3){vec3 c=ty==0?vec3(.62,.03,.03):ty==1?vec3(.95,.62,.2):ty==2?vec3(.07,.065,.075):ty==3?vec3(.85,.17,.05):vec3(.7,.75,.82);                                // foil capsule
   float rd=step(.5,fract(f.y*9.))*step(f.y,.2);base=c*.35;emit=c*(.07+.42*nv*nv)*(1.-.35*rd)+mix(c,vec3(1.),.3)*(.9*s1+.35*s2)+c*.25*smoothstep(.06,.0,abs(sd-.15))*ver;gloss=.15;sh=70.;}
  else if(pt==4){vec3 c=ty==0?vec3(.52,.33,.17):vec3(.11,.065,.04);c*=.75+.5*fbm(vec2(f.x*9.,w.z*260.));base=c*.7;emit=c*(.16+.35*nv)+vec3(1.,.95,.85)*.35*s1;gloss=.35;sh=40.;}                     // cork and turned wood
  else if(pt==5){emit=pow(T,vec3(.7+1.6*nv))*(.1+.28*smoothstep(.5,.0,f.y))+T*.55*smoothstep(.16,.0,abs(nv-.3))*(1.-.5*f.y)+vec3(1.,.97,.9)*(1.1*s1+.4*s2)+vec3(.2,.34,1.)*.14*pow(1.-nv,3.);base=T*.02;gloss=.06;sh=260.;}   // tinted glass above the spirit
  else if(pt==6){emit=T*(.3+.9*smoothstep(.8,1.,f.y));base=vec3(0.);gloss=1.;sh=200.;}
  else if(pt==8){vec3 R=reflect(-V,N);float st=vn(vec2(sd*3.+1.7,w.z*2.));if(ty==2){emit=mix(vec3(.05,.07,.12),vec3(.95,.97,1.)*.75,pow(nv,5.))+COB*.25*(1.-nv);base=vec3(.05);gloss=.3;sh=60.;}else{emit=vec3(.035,.045,.065)+env(w,R,.05)*.8+vec3(.75,1.,.88)*.28*smoothstep(-.1,-.75,R.z)*(.4+.9*st)+COB*.3*smoothstep(.15,.8,R.x)                 // chrome: the room in bands
    +vec3(1.,.97,.92)*(1.35*s1+.8*s2+.22*smoothstep(.22,.0,abs(sd-.2))*ver)+vec3(.85,.9,1.)*.35*smoothstep(.6,.95,abs(N.z))*pow(vn(w.xy*9.+N.xy*3.),2.);emit*=.55+.45*smoothstep(.0,.35,nv);base=vec3(.05);gloss=1.1;sh=160.;}if(ty==1){float r=f.y*4.,q=abs(fract(r)-.5),hn=max(4.,floor(r)*6.+6.),ho=smoothstep(.3,.22,length(vec2((fract(f.x*hn)-.5)*r*6.28/hn,q)))*step(.6,r)*step(r,3.3);emit=mix(emit*.7+vec3(.1,.11,.13),vec3(.004,.006,.015),ho);gloss=.3*(1.-ho);base*=1.-ho;}}
  else if(pt==9){vec3 c=ty==0?vec3(.95,.74,.06):vec3(.2,.45,.04);c*=.85+.3*vn(w.xy*420.+w.z*300.);base=c*.8;emit=c*(.12+.34*nv)+vec3(1.,.98,.9)*.35*pow(max(dot(N,normalize(normalize(vec3(-.4,.3,.8))+V)),0.),40.);gloss=.08;sh=45.;}                          // peel
  else if(pt==11){vec3 c=ty==0?vec3(1.,.84,.24):vec3(.6,.82,.22),pith=ty==0?vec3(.98,.94,.74):vec3(.86,.94,.66);float a=abs(fract(f.x*9.)-.5),r=f.y,sg=smoothstep(.44,.49,a+.02/(r+.05)*.5);                              // cut fruit: segments, pith, peel
   c*=.8+.35*vn(vec2(f.x*90.,r*7.));c=mix(c,pith,max(sg,max(smoothstep(.8,.86,r),smoothstep(.13,.07,r))));c=mix(c,ty==0?vec3(.95,.7,.05):vec3(.2,.45,.04),smoothstep(.93,.96,r));base=c*.45;emit=c*.42;gloss=.1;sh=60.;}
  else if(pt==12){vec3 c=vec3(.84,.85,.88)*(.97+.05*vn(w.xy*300.));if(abs(n.z)>.5&&ty==1){c*=1.-.25*smoothstep(.008,.0,abs(f.x-.5))-.16*smoothstep(.008,.0,abs(f.y-.5));c=mix(c,vec3(.1,.2,.6),.8*smoothstep(.004,.001,abs(max(abs(f.x-.5),abs(f.y-.5))-.44)));}else if(abs(n.z)<.5)c*=.55+.45*f.y;base=c*.14;emit=c*.55;}   // paper napkin
  else if(pt==13){base=vec3(.008);emit=vec3(.006,.008,.014)+vec3(.9,.95,1.)*.25*s1;gloss=.02;sh=40.;}
  else{vec3 c=ty==0?vec3(.55,.02,.03):vec3(.42,.46,.08);base=c*.6;emit=c*(.12+.3*nv)+vec3(1.)*.9*pow(max(dot(N,normalize(vec3(-.4,.3,.8)+V)),0.),60.);gloss=1.;sh=120.;}}   // cherry, olive
 else if(k==64){base=vec3(.012,.013,.016);gloss=.3;sh=40.;}                                       // dark metal
 else if(k==62){emit=vec3(.6,1.,.82)*.5;base=vec3(0.);}                                      // the lit edge of a sheet of glass
 else if(k==63){emit=COB*(.25+.95*smoothstep(CF,SF,w.x))+vec3(.2,.3,.5)*.3*smoothstep(SF-.1,SF,w.x);base=vec3(0.);gloss=1.;sh=80.;}   // the ledge under the shelf, drenched in blue
 else if(k==65){const vec3 A_=vec3(.84,.5,.2),B_=vec3(-.36,.44,.83);vec2 q=vec2(dot(w,A_),dot(w,B_));float e=.0035,p0=vn(q*210.),c0=fbm(q*vec2(7.,9.)+3.);vec2 g=vec2(vn((q+vec2(e,0.))*210.)-p0,vn((q+vec2(0.,e))*210.)-p0)*.09+vec2(fbm((q+vec2(.02,0.))*vec2(7.,9.)+3.)-c0,fbm((q+vec2(0.,.02))*vec2(7.,9.)+3.)-c0)*.3;
  N=normalize(N+A_*g.x+B_*g.y);float nv=max(dot(V,N),0.);base=vec3(.014,.0145,.018)*(.8+.4*p0);gloss=.85;sh=22.;emit=COB*.028*pow(1.-nv,3.);   // soft black leather, grained and creased; (us 1) its piping
  if(us>.5){base*=1.8;gloss=1.6;sh=60.;}}
 else if(k==66){if(us<.5){vec2 g=f*vec2(36.,14.),c=floor(g),q=abs(fract(g)-.5);float lv=(.12+.88*pow(vn(vec2(c.x*.41+3.,tm*1.9)),1.6))*(.55+.45*MD.y),y=(c.y+.5)/14.,dot_=smoothstep(.4,.26,max(q.x,q.y));   // the DJ's wall of lights: columns that rise and fall with the beat
   emit=(y<lv?mix(COB*1.5,vec3(.7,.86,1.)*1.7,smoothstep(lv-.22,lv,y)):COB*.035)*dot_;}
  else emit=vec3(.2,.34,.9)*(.25+.75*step(abs(f.y-.5),.06+.36*vn(vec2(f.x*22.-tm*1.4,3.))*step(.04,f.x)*step(f.x,.96)));base=vec3(0.);}
 else if(k==67){emit=harbour(normalize(w-eye));base=vec3(0.);gloss=1.;sh=200.;rf=.35;bl=.05;}   // the window onto the harbour
 else if(k==70){vec2 q=vec2(w.y-eye.y*.5,w.z-(eye.z-1.5)*.5);base=vec3(0.);emit=vec3(.002,.004,.012);   // the mirror in the rear wall: the room again, small and far off
  emit+=vec3(.2,.42,.9)*.35*smoothstep(.006,.0,abs(q.y-1.66))+vec3(.85,.92,1.)*.8*pow(vn(vec2(q.x*70.,q.y*55.)),9.)*smoothstep(1.66,1.67,q.y)*smoothstep(1.77,1.68,q.y)+vec3(1.,.45,.12)*.32*step(.9,h(vec2(floor(q.x*95.),2.)))*step(.2,fract(q.x*95.))*step(fract(q.x*95.),.75)*smoothstep(1.66,1.67,q.y)*smoothstep(1.75,1.74,q.y);
  vec2 g=vec2(q.x/.11,q.y/.07),c=floor(g);g=fract(g);emit+=vec3(.14,.36,1.)*.5*step(.87,h(c+7.))*step(.2,g.x)*step(g.x,.75)*step(.3,g.y)*step(g.y,.7)*smoothstep(1.76,1.8,q.y);}
 else if(k==71){float v=(w.x-WF)/(4.4-WF),cl=.55+.75*vn(vec2(w.y*1.5,v*2.2))*(.6+.6*vn(vec2(w.y*6.,v*3.+4.)));base=vec3(0.);emit=COB*(.75+.4*cl)*smoothstep(-.1,.25,v)+vec3(.62,.75,1.)*1.5*exp(-pow((v-.5)/.2,2.))*cl;}   // soffit of a recess, washed by the hidden strip
 // ---- blended glass ----
 else if(k==68){float t=uv.y-1.,nv=abs(dot(normalize(V.xy+1e-4),normalize(n.xy)));base=vec3(0.);emit=vec3(1.,.8,.55)*.06*smoothstep(.3,1.6,length(eye-w))*(uv.x-1.)*pow(nv,2.5)*pow(1.-t,1.7)*smoothstep(0.,.04,t)*(.7+.5*vn(w.xz*3.+tm*.12));}   // a pinlight's cone in the haze
 else if(k==69){int i=int(uv.x/4.);float t=uv.y-1.;vec3 D=SPd[i].xyz,Vp=normalize(V-D*dot(V,D)+1e-4);float nv=abs(dot(Vp,normalize(n)));base=vec3(0.);emit=SPc[i]*.41*smoothstep(.4,2.6,length(eye-w))*pow(nv,2.2)*pow(1.-t,1.5)*smoothstep(0.,.03,t)*(.45+.9*fbm(w.xy*2.2+vec2(w.z*1.7-tm*.14,tm*.09)));}   // a moving beam in the haze
 else if(k==32){float nv=max(dot(V,N),0.),F=.03+.97*pow(1.-nv,5.);base=vec3(0.);sh=500.;                                              // top of the case, its mirror base, its sides
  if(ut<.5){gloss=.05;emit=env(w,reflect(-V,N),.05)*F*.45;alpha=.96-.4*F;}else if(ut<1.5){gloss=0.;emit=env(w,reflect(-V,N),.03)*(.012+F*.5)*.5;alpha=.72;}else{gloss=.5;alpha=.95;}}
 else if(k==49){float r=length(f-.5)*2.;emit=vec3(.7,1.,.86)*(.5*smoothstep(.07,0.,abs(r-.82))+.1*smoothstep(1.,.2,r))*(.6+.4*sin(tm*2.6));base=vec3(0.);if(abs(us-MD.z)>.5||r>1.)emit=vec3(0.);}   // where to stand: only the current goal's ring shows
 else if(k==55){int pt=int(ut+.5);float nv=abs(dot(V,N)),o=h(vec2(us,5.)),o2=h(vec2(us,8.)),bk=dot(V,normalize(n))<0.?.4:1.,sd=dot(normalize(vec3(N.xy,0.)+1e-5),normalize(vec3(V.y,-V.x,0.)+1e-5));vec3 W=vec3(1.,.985,.97);   // clear glass; ut is the part
  base=vec3(0.);gloss=.05*bk;sh=260.;float ed=smoothstep(.4,.14,nv),gl1=pow(max(dot(N,normalize(normalize(vec3(-.45,.25,.85))+V)),0.),140.),gl2=pow(max(dot(N,normalize(normalize(vec3(-.5,-.5,.5))+V)),0.),220.);
  float a1=smoothstep(.1,.05,abs(sd+.5+.18*(o-.5))),a2=smoothstep(.035,.01,abs(sd-.66+.14*(o2-.5)));
  if(pt==0){float bw=step(.62,f.y);emit=W*(.7*ed+1.1*smoothstep(.965,.99,f.y)+.7*smoothstep(.04,0.,f.y)+.5*a1*bw*smoothstep(.97,.85,f.y)+.35*smoothstep(.8,1.,nv)*(1.-bw)*step(.05,f.y))*bk+W*2.5*(gl1+gl2)*bk;alpha=1.-.25*ed;}       // a whole glass in one piece
  else if(pt==1){float an=f.x*6.2832;emit=W*(.07+1.15*smoothstep(.88,.97,f.y)*(.3+.7*pow(.5+.5*sin(an*2.+o*6.),2.))+1.1*exp(-f.y*f.y*16.)+.3*pow(vn(vec2(f.x*13.,o*9.)),3.));alpha=.85;}                    // foot
  else if(pt==2){emit=W*(1.15*smoothstep(.72,.95,nv)+.8*ed)*(.4+.9*exp(-f.y*5.)+.6*smoothstep(.7,1.,f.y))*bk;alpha=.8;}                                                                                   // stem
  else if(pt==3){float hi=smoothstep(.1,.28,f.y)*smoothstep(.97,.82,f.y);                                                                                                                             // bowl
   emit=W*(1.05*ed*(.55+.45*f.y)+1.25*a1*hi*(.6+.4*smoothstep(.45,.6,abs(f.y-.35)))+.6*a2*hi+1.35*smoothstep(.972,.985,f.y)*(.55+.45*abs(sd))+.75*smoothstep(.2,.0,f.y)*(.4+.6*nv)+.4*smoothstep(.16,.04,abs(sd-.12-.2*o))*smoothstep(.5,.12,f.y)+.026)*bk+W*3.*(gl1+gl2)*bk;
   emit+=W*.16*smoothstep(.12,.0,abs(nv-.5))*hi*bk;alpha=1.-.3*smoothstep(.75,.35,nv)*bk;}
  else if(pt==4||pt==5){int ty=int(us+.5);vec3 T=ty==0?vec3(.95,.45,.07):ty==1?vec3(.42,.02,.04):ty==2?vec3(.95,.2,.2):ty==3?vec3(.8,.88,.86):ty==4?vec3(.75,.85,.8):ty==5?vec3(.98,.82,.42):vec3(.95,.62,.14);   // the drink, and its surface
   float d=ty==1?1.:ty==3||ty==4?.16:ty==0||ty==6?.85:.6;if(pt==4){emit=T*d*(.16+.5*smoothstep(.45,.0,f.y)+.3*ed)*bk;alpha=ty==1?.35:1.-.35*d;if(ty==5||ty==6){vec2 q=vec2(f.x*70.,f.y*34.);q.y-=tm*(1.5+h(vec2(floor(q.x),2.)));emit+=T*.8*step(.88,h(floor(q)))*step(.05,f.y)*step(abs(N.z),.6)*smoothstep(.32,.1,length(fract(q)-.5))*bk;}if(ty==6){float fo=smoothstep(.87,.885,f.y+.01*vn(vec2(f.x*30.,1.)));emit=mix(emit*1.6,vec3(.95,.9,.8)*(.25+.5*nv)*bk,fo);alpha=mix(alpha,.1,fo);}}
   else{emit=T*d*(.25+1.1*smoothstep(.82,.98,f.y))+W*.35*smoothstep(.93,.99,f.y);if(ty==6)emit=vec3(.95,.9,.78)*.6;alpha=1.-.6*d;}}
  else if(pt==6){float r=f.y;vec3 T=us<.5?vec3(.8,.84,.9):us<1.5?vec3(1.,.5,.1):vec3(.8,.06,.03);emit=T*(1.1*exp(-r*r*9.)+.9*pow(vn(vec2(f.x*11.,3.+o)),4.)*exp(-r*2.6))*smoothstep(1.,.5,r)*(us>1.5?.6:1.);base=vec3(0.);gloss=0.;}                     // light thrown on the shelf
  else if(pt==7){emit=W*(.85*ed+1.2*a1*smoothstep(.7,.3,abs(N.z))+.5*a2+.35*smoothstep(.06,.0,f.y)+.015)*bk+vec3(.6,.75,1.)*.3*exp(-f.y*9.)*bk+W*2.*gl1*bk;alpha=1.-.35*smoothstep(.8,.3,nv)*bk;}                           // wall of a clear bottle
  else{vec2 q=abs(f-.5);float e=max(q.x,q.y);emit=W*(.05+.55*smoothstep(.36,.5,e)+.35*pow(vn(f*5.+us),3.))*bk+W*1.5*gl1;alpha=.82;}}                                                                  // ice
 float ao=1.;if(k==41||k==42||k==58)for(int i=0;i<NC;i++){float d=length(w.xy-chars[i].xy);ao*=1.-.55*smoothstep(.45,.06,d)*step(abs(w.z-chars[i].z),.12);}
 vec3 sp=vec3(0.),d=vec3(0.);if(gloss+base.x+base.y+base.z>.004)d=lights(w,N,V,sh,sp);
 if(rf>0.){float nv=max(dot(V,N),0.);emit+=env(w,reflect(-V,Nr),bl)*(.04+.96*pow(1.-nv,5.))*rf;}
 float lift=1.+2.6*max(smoothstep(1.2,-1.6,w.x),smoothstep(15.,18.,w.y));   // a touch more light away from the bar, so booths and lounge read
 if(k==73){sp*=vec3(1.,.7,.36)*1.5;emit+=vec3(1.,.72,.38)*.35*env(w,reflect(-V,N),.05)*(.3+.7*pow(1.-max(dot(V,N),0.),2.));}   // (fix-clubs) brass tints what it reflects
 vec3 col=base*(AMB*lift+d)*ao+sp*gloss*ao+emit;vec3 o=grade(col,w,eye);
 if(k==41){float nv=max(dot(V,N),0.),F=.3+.7*pow(1.-nv,2.6);vec3 r;                          // the floor shows the room upside down, a little smeared
  if(pass_<.5){vec2 sc=gl_FragCoord.xy/res+(vec2(vn(w.xy*19.),vn(w.xy*19.+9.))-.5)*.0028;float bz=.004;
   r=texture(refl,sc).rgb*.36+(texture(refl,sc+vec2(0.,bz)).rgb+texture(refl,sc-vec2(0.,bz)).rgb+texture(refl,sc+vec2(bz*.6,0.)).rgb+texture(refl,sc-vec2(bz*.6,0.)).rgb)*.16;}
  else r=env(w,reflect(-V,N),.2)*.4;
  o+=r*F*ao*(1.-.4*smoothstep(.4975,.4995,max(abs(fract(w.x/1.2)-.5),abs(fract(w.y/1.2)-.5))));}
 if(k==48){vec3 m=pass_<.2?texture(mirr,gl_FragCoord.xy/res).rgb:vec3(.003,.006,.016);float nv=max(dot(V,N),0.);o+=m*vec3(.55,.6,.75)*(.2+.8*pow(1.-nv,3.));}
 frag=vec4(o,alpha);}`);
// depth only: drawn first, so that the costly shader above runs once for each pixel of the room
const depthPr=program(`layout(location=0) in vec3 a;uniform mat4 vp;invariant gl_Position;void main(){gl_Position=vp*vec4(a,1.);}`,`out vec4 frag;void main(){frag=vec4(0.);}`);
/*#crowd.glsl.js*/
const charPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec4 b;layout(location=2) in vec2 c;layout(location=3) in uvec4 bi;layout(location=4) in vec4 bw;layout(location=5) in vec4 mt;
uniform mat4 vp,model;uniform float fem;uniform vec4 B[126];out vec4 vk;out vec3 w,n,rest;out vec2 uv;flat out int k;
void main(){vec4 r0=vec4(0.),r1=vec4(0.),r2=vec4(0.);for(int i=0;i<4;i++){int j=int(bi[i])*3;r0+=bw[i]*B[j];r1+=bw[i]*B[j+1];r2+=bw[i]*B[j+2];}
 // the hero's hair is hundreds of little cards that all face differently: light it as one rounded head of hair, or it breaks up into blocks
 vec3 bn=fem<.5&&int(mt.x+.5)==2?normalize(mix(b.xyz,normalize(a-vec3(1.25,.01,1.35)),.8)):b.xyz;
 vec4 P=vec4(a,1.);vec3 p=vec3(dot(r0,P),dot(r1,P),dot(r2,P)),q=vec3(dot(r0.xyz,bn),dot(r1.xyz,bn),dot(r2.xyz,bn));
 vec4 W=model*vec4(p,1.);w=W.xyz;n=mat3(model)*q;rest=a;uv=c;k=int(mt.x+.5);vk=mt/255.;gl_Position=vp*W;}`,`
in vec3 w,n,rest;in vec2 uv;flat in int k;uniform float rib;uniform vec3 eye,sweater,hair,skin,trousers,shirt;uniform sampler2D atlas;out vec4 frag;${W_DECL}
${LIGHTS.replace('max(N.z*.85+.15,0.)','max(N.z*.42+.26,0.)')}
void main(){vec3 V=normalize(eye-w),N=normalize(n);if(dot(V,N)<0.)N=-N;vec3 base;float gloss=.04,sh=20.;
 if(k<=4){vec4 q=texture(atlas,uv);if(q.a<.4)discard;base=q.rgb;if(k==1){base*=skin;gloss=.16;sh=16.;}if(k==2){base*=hair;gloss=.13;sh=12.;}if(k==3){base*=.78;gloss=.25;}}
 else if(k==5){base=vec3(.62,.385,.25)*skin;gloss=.16;sh=16.;}
 else if(k==6)base=sweater*(1.-rib*.14*(1.-sin(rest.x*820.))*smoothstep(2.2,.6,fwidth(rest.x)*820.));
 else if(k==7)base=shirt;else if(k==8)base=trousers;else if(k==9){base=vec3(.27,.14,.07);gloss=.35;sh=30.;}else if(k==10)base=vec3(.04,.035,.03);else {base=vec3(.6,.6,.62);gloss=.8;}
 ${W_MAT}vec3 sp;vec3 d=lights(w,N,V,sh,sp);${W_SPEC}float rim=pow(1.-max(dot(N,V),0.),3.);
 vec3 col=base*(AMB*(2.6+3.5*max(smoothstep(1.,-2.,w.x),smoothstep(15.,18.,w.y)))+d*1.15)+sp*gloss+(base*.5+.05)*rim*d*1.5+(COB*.055+vec3(.03,.035,.06))*pow(1.-max(dot(N,V),0.),2.5)*(.35+.65*smoothstep(-.4,.7,N.z+N.x*.6));frag=vec4(grade(col,w,eye),1.)*min(1.,see+dot(sp,vec3(gloss*.33)));}`);
const glowPr=program(`layout(location=0) in vec3 pos;layout(location=1) in vec3 a;layout(location=2) in vec3 c;uniform mat4 vp;uniform vec3 rt,upv;out vec2 q;out vec3 colr;void main(){q=a.xy;colr=c;gl_Position=vp*vec4(pos+(rt*a.x+upv*a.y)*a.z,1.);}`,
`in vec2 q;in vec3 colr;out vec4 frag;void main(){float d=length(q);frag=vec4(colr*(.5*exp(-d*d*5.)+.16*exp(-d*2.2))*smoothstep(1.,.6,d),1.);}`);
// every glow in the room in one buffer: centre, corner and size, colour
const glowVao=gl.createVertexArray();gl.bindVertexArray(glowVao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(glows.flatMap(g=>[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]].flatMap(([x,y])=>[...g.p,x,y,g.r,...g.c]))),gl.STATIC_DRAW);
[[0,0],[1,12],[2,24]].forEach(([i,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,o)});

// ---------- hero mesh and animation ----------
const b64=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return a};
const MODELS={};
function addModel(key,D,o){const info=D.info,bin=b64(D.bin),ANIM=new Float32Array(b64(D.anim).buffer),vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,bin.subarray(0,info.verts*32),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,32,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.BYTE,true,32,12);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,2,gl.UNSIGNED_SHORT,true,32,16);
 gl.enableVertexAttribArray(3);gl.vertexAttribIPointer(3,4,gl.UNSIGNED_BYTE,32,20);gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,4,gl.UNSIGNED_BYTE,true,32,24);gl.enableVertexAttribArray(5);gl.vertexAttribPointer(5,4,gl.UNSIGNED_BYTE,false,32,28);
 // three levels of detail in one index list: the full mesh, then two lighter ones made by welding nearby vertices of the same surface
 const dv=new DataView(bin.buffer,bin.byteOffset);let full=new Uint32Array(bin.slice(info.verts*32).buffer).subarray(0,info.indices);
 // two loose strands of the hero's hair hang across his left eye and read as a scar: leave them out, whole
 if(key==='eli'){const id=new Uint32Array(info.verts),at=new Map,up=[],root=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i},P=(v,k)=>dv.getFloat32(v*32+k*4,true),hairAt=i=>bin[full[i]*32+28]===2;
  for(let v=0;v<info.verts;v++){const q=Math.round(P(v,0)*1e5)+','+Math.round(P(v,1)*1e5)+','+Math.round(P(v,2)*1e5);if(!at.has(q)){at.set(q,up.length);up.push(up.length)}id[v]=at.get(q)}
  for(let i=0;i<full.length;i+=3)if(hairAt(i)){const r=root(id[full[i]]);up[root(id[full[i+1]])]=r;up[root(id[full[i+2]])]=root(r)}
  const cut=new Set;for(let i=0;i<full.length;i++)if(hairAt(i)){const v=full[i];if(P(v,1)<-.06&&P(v,2)<1.342&&P(v,0)>1.265&&P(v,0)<1.3)cut.add(root(id[v]))}
  const keep=[];for(let i=0;i<full.length;i+=3)if(!(hairAt(i)&&cut.has(root(id[full[i]]))))keep.push(full[i],full[i+1],full[i+2]);full=new Uint32Array(keep)}
 const lods=[[0,full.length]],parts=[full];let n=full.length;
 for(const cell_ of [.014,.034]){const seen=new Map,map=new Uint32Array(info.verts);for(let i=0;i<info.verts;i++){const o=i*32,q=k=>Math.round(dv.getFloat32(o+k*4,true)/cell_)+200,key=((q(0)*512+q(1))*512+q(2))*8192+bin[o+28]*256+(dv.getUint16(o+16,true)>>12)*16+(dv.getUint16(o+18,true)>>12);// (only vertices that face the same way are welded, or the lining of a jacket would come through its outside)
   const nx=dv.getInt8(o+12),ny=dv.getInt8(o+13),nz=dv.getInt8(o+14);let l=seen.get(key),g=-1;if(!l)seen.set(key,l=[]);for(const j of l){const p=j*32;if(nx*dv.getInt8(p+12)+ny*dv.getInt8(p+13)+nz*dv.getInt8(p+14)>5600){g=j;break}}if(g<0){l.push(i);g=i}map[i]=g}
  const out=[];for(let i=0;i<full.length;i+=3){const a=map[full[i]],b=map[full[i+1]],c=map[full[i+2]];if(a!==b&&b!==c&&c!==a)out.push(a,b,c)}parts.push(new Uint32Array(out));lods.push([n*4,out.length]);n+=out.length}
 const ix=new Uint32Array(n);let at_=0;for(const p of parts){ix.set(p,at_);at_+=p.length}
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);gl.bindVertexArray(null);
 return MODELS[key]={key,info,ANIM,vao,lods,src:D.atlas,cx:info.cx??o.cx,oz:info.oz??o.oz}}
const {info}=addModel('eli',DATA,{cx:1.25,oz:.238});
const FS=info.bones*12,pose=new Float32Array(FS);
function sample(M,name,ph,wt){if(wt<=0)return;const [s,N]=M.info.clips[name]||M.info.clips.idle,A=M.ANIM,f=(ph%1+1)%1*N,i=floor(f)%N,j=(i+1)%N,t=f-floor(f),a=(s+i)*FS,b=(s+j)*FS;for(let k=0;k<FS;k++)pose[k]+=wt*(A[a+k]*(1-t)+A[b+k]*t)}
// The library's idle is a fighter's crouch. People in a lounge stand up straight: trunk and legs as the model was built, arms hanging as they do in the
// middle of the walk cycle (taken relative to the chest, bone 2; the arms are bones 5 to 12). A little of the idle is mixed in so that they breathe.
{const M=MODELS.eli,[s,N]=M.info.clips.walk,m=new Float32Array(FS),o=new Float32Array(FS);for(let i=0;i<N;i++)for(let k=0;k<FS;k++)m[k]+=M.ANIM[(s+i)*FS+k]/N;
 for(let b=0;b<M.info.bones;b++){if(b<5||b>12){o[b*12]=o[b*12+5]=o[b*12+10]=1;continue}
  const C=m.subarray(24,36),A=m.subarray(b*12,b*12+12);for(let r=0;r<3;r++){const q=[C[r],C[4+r],C[8+r]];for(let c=0;c<4;c++)o[b*12+r*4+c]=q[0]*(A[c]-(c===3?C[3]:0))+q[1]*(A[4+c]-(c===3?C[7]:0))+q[2]*(A[8+c]-(c===3?C[11]:0))}}M.stand=o}
function still(M,clip,ph,wt){if(wt<=0)return;const st=M.stand?clip==='idle'?.86:clip==='talk'?.6:0:0;sample(M,clip,ph,wt*(1-st));if(st)for(let k=0;k<FS;k++)pose[k]+=wt*st*M.stand[k]}
const WALK=1.35,RUN=4.0,DW=info.dist.walk*SC,DR=info.dist.run*SC,ease=(k,dt)=>1-exp(-k*dt);
/*#crowd.js*/
/*#npcstep.js*/
/*#steer.js*/
Object.assign(MODELS,CROWD);   // f the women, m the men; eli is the hero
function makeChar(x,y,h,look_){return {x,y,z:0,h,v:0,vx:0,vy:0,roll:0,pit:0,w:[1,0,0],ph:random(),idle:random(),clip:'idle',...womanLook(look_),M:MODELS[look_.model]||MODELS.eli}}
// idle, walk and jog are mixed by speed; the stride is tied to the distance covered, so feet do not slide
// motion-npc-clubs: the crowd (not Eli) steps with NPC.step (../people/npcstep.js): phase by distance only, fades on every clip change, own rates, heads to c.heed
function animate(c,dt){if(isW(c)&&c!==player)return NPC.step(c,dt);const v=c.v,wr=clamp((v-WALK)/(RUN-WALK),0,1),ww=v<WALK?clamp(v/(WALK*.55),0,1):1-wr,T=[1-ww-wr,ww,wr],e=ease(10,dt);
 c.ph+=dt*max(v,.35)/(isW(c)?strideW(wr,c):mix(DW,DR,wr));c.idle+=dt/(c.M.info.dur[c.clip]||2.5);c.mixT=min(1,(c.mixT??1)+dt*4);for(let i=0;i<3;i++)c.w[i]+=(T[i]-c.w[i])*e}
function setPose(c){if(isW(c))return c===player?setPoseW(c):NPC.pose(c);pose.fill(0);const s=c.w[0]+c.w[1]+c.w[2],m=c.mixT??1;still(c.M,c.clip,c.idle,c.w[0]/s*m);if(m<1)still(c.M,c.clip0,c.idle0,c.w[0]/s*(1-m));sample(c.M,'walk',c.ph,c.w[1]/s);sample(c.M,'run',c.ph,c.w[2]/s)}
// change what someone is doing without a jump
function play(c,clip){if(c.clip===clip)return;c.clip0=c.clip;c.idle0=c.idle;c.clip=clip;c.idle=0;c.mixT=0}
const player=makeChar(START.x,START.y,START.h,LOOKS[0]),lookOf=c=>M_M&&c.man?M_INFO.looks[c.man]:W_M&&c.her?W_INFO.looks[c.her]:LOOKS[c.man?2:1],npcs=CAST.map(c=>[c,lookOf(c)]).map(([c,l])=>({...makeChar(c.x,c.y,c.h,l),...c,...(c.wc&&CROWD[l.model]?{clip:c.wc,z:c.wz??c.z,x:c.wx??c.x,y:c.wy??c.y}:{}),h0:c.h,still:1})).map(n=>({...n,clip:n.clip||'idle',z:n.z||0,z0:n.z||0}));
const chars=[player,...npcs];

// ---------- painted wall art, signs and door numbers ----------
function art(heroImg){const c=document.createElement('canvas');c.width=c.height=2048;const x=c.getContext('2d'),S=512;
 const at=(i,f)=>{x.save();x.translate((i%4)*S,floor(i/4)*S);x.beginPath();x.rect(0,0,S,S);x.clip();f();x.restore()};
 const frame=(a='#7a5a22',b='#c9a24a')=>{x.fillStyle='#2a1708';x.fillRect(0,0,S,S);const g=x.createLinearGradient(0,0,S,S);g.addColorStop(0,b);g.addColorStop(.5,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(8,8,S-16,S-16);x.fillStyle='#3a260d';x.fillRect(34,34,S-68,S-68);x.fillStyle='#e9dfc6';x.fillRect(40,40,S-80,S-80)};
 const serif=(px,w='bold')=>x.font=w+' '+px+'px Georgia,"Times New Roman",serif';x.textAlign='center';x.textBaseline='middle';
 const crest=(cx,cy,s)=>x.drawImage(heroImg,1792,0,256,256,cx-s/2,cy-s/2,s,s);
 at(0,()=>{frame();x.fillStyle='#0d1836';x.fillRect(40,40,S-80,S-80);x.strokeStyle='#c9a24a';x.lineWidth=5;x.beginPath();x.moveTo(140,90);x.lineTo(372,90);x.lineTo(372,260);x.quadraticCurveTo(372,370,256,420);x.quadraticCurveTo(140,370,140,260);x.closePath();x.stroke();x.fillStyle='#152552';x.fill();
  crest(256,215,170);serif(44);x.fillStyle='#c9a24a';x.fillText('XIII',256,340);serif(20,'italic');x.fillText('ad astra per ardua',256,448)});
 at(1,()=>{frame('#5b4318','#b08a3c');let g=x.createLinearGradient(0,40,0,300);g.addColorStop(0,'#2d4466');g.addColorStop(.6,'#c99766');g.addColorStop(1,'#e8c48a');x.fillStyle=g;x.fillRect(40,40,S-80,S-80);
  x.fillStyle='#f3e2b0';x.beginPath();x.arc(350,250,26,0,7);x.fill();[['#33485a',290,60],['#243a44',320,90],['#16282b',360,130]].forEach(([col,y0,a],i)=>{x.fillStyle=col;x.beginPath();x.moveTo(40,472);for(let px=40;px<=472;px+=8)x.lineTo(px,y0-a*.3*Math.sin(px*.012+i*2)-a*.2*Math.sin(px*.031+i));x.lineTo(472,472);x.fill()});
  x.fillStyle='#b98a52';x.fillRect(40,400,432,6);x.fillStyle='#31505c';x.fillRect(40,406,432,66);x.fillStyle='#0d1a1c';for(let i=0;i<9;i++){x.beginPath();x.moveTo(70+i*48,410);x.lineTo(84+i*48,300+((i*37)%50));x.lineTo(98+i*48,410);x.fill()}});
 at(2,()=>{frame('#1d1d1d','#444');x.fillStyle='#d8cdb4';x.fillRect(40,40,S-80,S-80);x.fillStyle='#b9ab8c';x.fillRect(70,70,S-140,300);x.fillStyle='#8d7f66';x.fillRect(70,250,S-140,120);
  for(let r=0;r<2;r++)for(let i=0;i<8;i++){const px=108+i*42+r*10,py=250-r*46;x.fillStyle=r?'#4b4234':'#3a3226';x.beginPath();x.arc(px,py-48,12,0,7);x.fill();x.fillRect(px-15,py-36,30,60);x.fillStyle='#e5dcc6';x.fillRect(px-4,py-34,8,14)}
  x.strokeStyle='#5a4c36';x.lineWidth=4;for(let i=0;i<4;i++){x.beginPath();x.moveTo(90+i*100,360);x.lineTo(150+i*100,285);x.stroke()}serif(22);x.fillStyle='#3a3226';x.fillText('FIRST EIGHT  ·  HEAD OF THE BAY',256,405);serif(16,'italic');x.fillText('Academy Boat Club',256,436)});
 at(3,()=>{x.fillStyle='#3a220f';x.fillRect(0,0,S,S);x.fillStyle='#b88d5a';x.fillRect(16,16,S-32,S-32);for(let i=0;i<2600;i++){x.fillStyle=i%2?'rgba(80,50,20,.22)':'rgba(240,210,160,.16)';x.fillRect(16+(i*7919)%480,16+(i*104729)%480,2,2)}
  const paper=(px,py,w,h,col,rot,f)=>{x.save();x.translate(px,py);x.rotate(rot);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(4,5,w,h);x.fillStyle=col;x.fillRect(0,0,w,h);f&&f(w,h);x.fillStyle='#b3261e';x.beginPath();x.arc(w/2,10,6,0,7);x.fill();x.restore()};
  const lines=(w,h,n=7)=>{x.fillStyle='rgba(40,40,60,.55)';for(let i=0;i<n;i++)x.fillRect(12,44+i*15,(w-24)*(.6+.4*((i*37)%10)/10),3)};
  paper(40,44,150,190,'#f2ead6',-.04,(w,h)=>{serif(15);x.fillStyle='#12224a';x.fillText('QUIET HOURS',w/2,26);lines(w,h,9)});paper(214,36,130,150,'#e9d36b',.05,(w,h)=>{serif(14);x.fillStyle='#3a2a00';x.fillText('CREW TRYOUTS',w/2,26);lines(w,h,5)});
  paper(360,52,112,150,'#f3f1ea',-.02,(w,h)=>{serif(13);x.fillStyle='#7a1420';x.fillText('LOST: KEYS',w/2,26);lines(w,h,6)});paper(60,260,170,120,'#d9e6f0',.03,(w,h)=>{serif(15);x.fillStyle='#12224a';x.fillText('WINTER FORMAL',w/2,26);lines(w,h,4)});
  paper(252,214,200,150,'#0d1836',-.03,(w,h)=>{crest(w/2,62,70);serif(15);x.fillStyle='#c9a24a';x.fillText('NORTH HALL',w/2,112);x.fillText('HOUSE MEETING · SUN',w/2,132)});paper(110,392,150,84,'#f2ead6',.06,(w,h)=>lines(w,h,2));paper(300,384,150,96,'#f7c9c9',-.05,(w,h)=>{serif(13);x.fillStyle='#5a0d16';x.fillText('RIDE BOARD',w/2,26);lines(w,h,3)})});
 at(4,()=>{x.fillStyle='#0d1836';x.fillRect(0,0,S,S);x.fillStyle='#c9a24a';x.fillRect(0,0,S,26);x.fillRect(0,S-26,S,26);x.fillRect(96,26,20,S);x.fillRect(396,26,20,S);x.fillStyle='#7a1420';x.fillRect(116,26,14,S);x.fillRect(382,26,14,S);crest(256,150,210);serif(54);x.fillStyle='#c9a24a';x.fillText('XIII',256,330);serif(22);x.fillText('NORTH',256,400);x.fillText('HALL',256,430)});
 at(5,()=>{frame();let g=x.createRadialGradient(256,200,30,256,256,300);g.addColorStop(0,'#5c4630');g.addColorStop(1,'#17100a');x.fillStyle=g;x.fillRect(40,40,S-80,S-80);x.fillStyle='#16110d';x.beginPath();x.moveTo(110,472);x.quadraticCurveTo(130,330,256,318);x.quadraticCurveTo(382,330,402,472);x.fill();
  x.fillStyle='#b58a66';x.beginPath();x.ellipse(256,220,62,80,0,0,7);x.fill();x.fillStyle='#8f6a4c';x.beginPath();x.ellipse(276,230,44,70,0,0,7);x.fill();x.fillStyle='#d9d4c8';x.beginPath();x.ellipse(256,160,66,34,0,PI,0);x.fill();x.fillStyle='#e9e4d8';x.beginPath();x.moveTo(232,312);x.lineTo(256,360);x.lineTo(280,312);x.fill();
  x.fillStyle='#7a1420';x.fillRect(250,330,12,70);x.fillStyle='#c9a24a';x.fillRect(156,440,200,24);serif(14);x.fillStyle='#2a1708';x.fillText('FOUNDER · MDCCCLXXXVII',256,453)});
 at(6,()=>{frame('#3b2a10','#b08a3c');x.fillStyle='#0a1024';x.fillRect(40,40,S-80,S-80);x.strokeStyle='#c9a24a';x.fillStyle='#c9a24a';for(const [r,lw] of [[190,3],[150,2],[60,2]]){x.lineWidth=lw;x.beginPath();x.arc(256,256,r,0,7);x.stroke()}
  for(let i=0;i<13;i++){const a=i/13*2*PI-PI/2;x.lineWidth=2;x.beginPath();x.moveTo(256+60*cos(a),256+60*sin(a));x.lineTo(256+190*cos(a),256+190*sin(a));x.stroke();const m=a+PI/13,px=256+170*cos(m),py=256+170*sin(m);serif(i==12?26:17);x.fillStyle=i==12?'#e9544a':'#c9a24a';x.fillText(['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII'][i],px,py);
   x.fillStyle=i==12?'#e9544a':'#e9dfc6';for(let s=0;s<3+i%3;s++){const rr=85+((i*31+s*47)%50),aa=a+.08+(s*.13)%.36;x.beginPath();x.arc(256+rr*cos(aa),256+rr*sin(aa),s?2:3.4,0,7);x.fill()}}
  serif(18,'italic');x.fillStyle='#c9a24a';x.fillText('the thirteenth',256,248);x.fillText('sign',256,270)});
 at(7,()=>{x.fillStyle='#2a1708';x.fillRect(0,0,S,S);x.fillStyle='#b08a3c';x.beginPath();x.arc(256,256,240,0,7);x.fill();x.fillStyle='#efe8d4';x.beginPath();x.arc(256,256,214,0,7);x.fill();x.fillStyle='#1a1a22';serif(40);
  for(let i=1;i<=12;i++){const a=i/12*2*PI-PI/2;x.fillText(['I','II','III','IIII','V','VI','VII','VIII','IX','X','XI','XII'][i-1],256+172*cos(a),256+172*sin(a))}
  const hand=(a,l,w)=>{x.save();x.translate(256,256);x.rotate(a);x.fillRect(-w/2,-l,w,l+18);x.restore()};hand((11+41/60)/12*2*PI,110,12);hand(41/60*2*PI,165,7);x.beginPath();x.arc(256,256,12,0,7);x.fill()});
 // plaque (two cells wide), exit sign, door numbers
 x.save();x.translate(0,1024);let g=x.createLinearGradient(0,0,0,360);g.addColorStop(0,'#3d2410');g.addColorStop(1,'#22130a');x.fillStyle=g;x.fillRect(0,0,1024,740);x.strokeStyle='#c9a24a';x.lineWidth=8;x.strokeRect(28,28,968,680);x.fillStyle='#c9a24a';serif(110);x.fillText('NORTH HALL',512,210);serif(60,'normal');x.fillText('Second Floor',512,360);x.fillText('Rooms 201 – 210',512,470);serif(44,'italic');x.fillText('Lights out at eleven',512,610);x.restore();

 doors.forEach((d,i)=>{x.save();x.translate(i*128,1536);x.fillStyle='#3a260d';x.fillRect(0,0,128,64);const gg=x.createLinearGradient(0,0,0,64);gg.addColorStop(0,'#d9b862');gg.addColorStop(1,'#8f6d28');x.fillStyle=gg;x.beginPath();x.ellipse(64,32,58,27,0,0,7);x.fill();x.fillStyle='#2a1a06';serif(34);x.fillText(d.n,64,34);x.restore()});
 sceneArt(x);return c}
const tex=(im,rep)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,8);return t};
let atlasTex,decorTex;

// ---------- camera, input, game ----------
const keys={};let camYaw=START.h,camPitch=.1,dragging=false,state='intro',clock=0,free=null,sim=null,lastLook=-9,camD=2.9,camX=START.x,camY=START.y,camZ=0,fovK=0;
addEventListener('keydown',e=>{keys[e.code]=1;if(e.code==='KeyR'&&state==='done'&&!nextUrl)reset();if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault()});addEventListener('keyup',e=>keys[e.code]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
const lookBy=(dx,dy,s)=>{camYaw+=dx*s;camPitch=clamp(camPitch+dy*s*.8,-.3,.65);lastLook=clock};
cv.addEventListener('pointerdown',e=>{dragging=true;if(state==='play'&&e.pointerType==='mouse'&&cv.requestPointerLock){const p=cv.requestPointerLock();p&&p.catch&&p.catch(()=>{})}});addEventListener('pointerup',()=>dragging=false);
addEventListener('pointermove',e=>{const lock=document.pointerLockElement===cv;if(lock||dragging)lookBy(e.movementX,e.movementY,lock?.0026:.005)});
const $=id=>document.getElementById(id);
// scene hand-off: #next=<relative url> fades out and goes there when the goal is reached; #from=<scene> skips the title card
const hashArg=(()=>{const o={};for(const kv of location.hash.slice(1).split('&')){const i=kv.indexOf('=');if(i>0)try{o[kv.slice(0,i)]=decodeURIComponent(kv.slice(i+1))}catch(e){}}return o})();
const nextUrl=hashArg.next&&!/^\s*([a-z][a-z0-9+.-]*:|[\\/]{2})/i.test(hashArg.next)?hashArg.next:'';

function reset(){Object.assign(player,{x:START.x,y:START.y,z:0,h:START.h,v:0,vx:0,vy:0});camZ=0;camYaw=START.h;sceneReset();camX=player.x;camY=player.y;state='play';clock=0;lastLook=-9;$('end').style.opacity=0;if(!inRun())$('toast').style.opacity=1;setTimeout(()=>$('toast').style.opacity=0,7000)}
const angd=(a,b)=>{let d=(a-b)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};
const inA=(x,y)=>AREAS.some(a=>x>=a[0]&&x<=a[2]&&y>=a[1]&&y<=a[3]);
// walls stop only the part of a step that goes into them, so he slides along; furniture and people push him out the nearest side
function collide(c,ox,oy){if(!inA(c.x,c.y)){if(inA(c.x,oy)){c.y=oy;c.vy=0}else if(inA(ox,c.y)){c.x=ox;c.vx=0}else{c.x=ox;c.y=oy;c.vx=c.vy=0}}
 for(const [x0,y0,x1,y1] of BOXES)if(c.x>x0&&c.x<x1&&c.y>y0&&c.y<y1){const e=[c.x-x0,x1-c.x,c.y-y0,y1-c.y],i=e.indexOf(min(...e));if(i===0){c.x=x0;c.vx=min(c.vx,0)}else if(i===1){c.x=x1;c.vx=max(c.vx,0)}else if(i===2){c.y=y0;c.vy=min(c.vy,0)}else{c.y=y1;c.vy=max(c.vy,0)}}
 for(const n of npcs){const dx=c.x-n.x,dy=c.y-n.y,d=hypot(dx,dy);if(d<.5&&d>1e-4){const k=(.5-d)/d;c.x+=dx*k;c.y+=dy*k;const vn=(c.vx*dx+c.vy*dy)/d;if(vn<0){c.vx-=vn*dx/d;c.vy-=vn*dy/d}}}
 if(!inA(c.x,c.y)&&inA(ox,oy)){c.x=ox;c.y=oy}}
// whoever is dancing gives way to him: up to half a metre, and back to the old place when he has gone by
function aside(n,dt){n.x0??=n.x;n.y0??=n.y;const p=player,dx=n.x0-p.x,dy=n.y0-p.y,d=hypot(dx,dy)||1,k=.55*clamp((1.15-d)/.45,0,1);let x=n.x0+dx/d*k,y=n.y0+dy/d*k;if(!inA(x,y)||BOXES.some(b=>x>b[0]-.1&&x<b[2]+.1&&y>b[1]-.1&&y<b[3]+.1)){x=n.x0;y=n.y0}const ex=x-n.x,ey=y-n.y,ed=hypot(ex,ey),sp=n.asp=min(min(.3,ed*2.2),(n.asp||0)+dt*.9);if(ed>1e-4){n.x+=ex/ed*min(ed,sp*dt);n.y+=ey/ed*min(ed,sp*dt)}}   // motion-npc-clubs: a dancer makes room at a stroll (0.3 m/s at most, eased), not in a glide
function pad(){const g=navigator.getGamepads&&[...navigator.getGamepads()].find(p=>p&&p.connected);if(!g)return null;const dz=v=>abs(v||0)<.15?0:v,b=i=>g.buttons[i]&&g.buttons[i].pressed;
 return {f:-dz(g.axes[1]),r:dz(g.axes[0]),lx:dz(g.axes[2]),ly:dz(g.axes[3]),run:!!(b(0)||b(7)||b(10))}}
// fun-walks: on foot he runs unless Shift (or the pad's run button) is held, which walks. The stealth steps (a sneak past faculty) keep walking as the
// default and Shift runs, as before; a section's own code may set Sign13.gait='run'|'walk' to choose (read every frame). The key hint follows.
let gaitWas=null;
function gaitRun(held){const S=typeof window!=='undefined'&&window.Sign13,g=S&&S.gait;let id='';if(!g)try{const s=S&&S.mission&&S.mission.here&&S.mission.step();id=s?s.id:''}catch(e){}
 const runs=g?g!=='walk':!/^(sneak|service-entrance|bed|sat-home|sat-bed)$/.test(id);
 if(runs!==gaitWas){gaitWas=runs;const el=document.getElementById('keys');if(el&&/Shift (run|walk)/.test(el.textContent))el.textContent=el.textContent.replace(/Shift (run|walk)/,runs?'Shift walk':'Shift run')}
 return runs?!held:!!held}
function update(dt){clock+=dt;sceneTick(dt);const p=player;
 let f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),r=(keys.KeyD?1:0)-(keys.KeyA?1:0),run=keys.ShiftLeft||keys.ShiftRight;
 const turn=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0);if(turn){camYaw+=turn*2.1*dt;lastLook=clock}
 const g=pad();if(g){f+=g.f;r+=g.r;run=run||g.run;if(g.lx||g.ly)lookBy(g.lx*dt*60,g.ly*dt*60,.045)}
 run=gaitRun(run);if(sim){f=sim.f;r=sim.r;run=sim.run}if(state!=='play'||S13()&&S13().busy)f=r=0;
 // the velocity eases toward where the stick or keys point, so starts, stops and changes of direction carry momentum
 const to=sim&&sim.to,m=to?1:min(1,hypot(f,r)),top=(run?RUN:WALK)*m,want=to?atan2(to[0]-p.x,to[1]-p.y):camYaw+atan2(r,f),v0=hypot(p.vx,p.vy),k=ease(m?(run?4.5:6.5):9,dt);
 STEER.move(p,{m,top,want,k,dt,to,ground:floorZ});   /* motion-player: ../people/steer.js (was: velocity eased straight toward the stick; he now goes the way he faces, pivots from standing, brakes into a reversal, slows for stairs) */const ox=p.x,oy=p.y;p.x+=p.vx*dt;p.y+=p.vy*dt;collide(p,ox,oy);p.v=hypot(p.vx,p.vy);p.z+=(floorZ(p.x,p.y)-p.z)*ease(14,dt);camZ+=(p.z-camZ)*ease(6,dt);
 const h0=p.h;STEER.turn(p,dt);   /* motion-player: capped, eased turn rate (was: heading chased the velocity at 11/s with no limit, 20 rad/s reversals) */
 const om=angd(p.h,h0)/max(dt,1e-4),acc=(p.v-v0)/max(dt,1e-4);p.roll+=(clamp(-om*p.v*.028,-.16,.16)-p.roll)*ease(7,dt);p.pit+=(clamp(acc*.012,-.05,.07)+.006*p.v-p.pit)*ease(6,dt);
 camX+=(p.x-camX)*ease(12,dt);camY+=(p.y-camY)*ease(12,dt);fovK+=((p.v>WALK+.4?1:0)-fovK)*ease(3,dt);
 if(m&&clock-lastLook>1.1)camYaw+=angd(p.h,camYaw)*ease(1.6,dt)*(.5+.5*cos(angd(p.h,camYaw)));
 const ct=camTarget();camD=ct.dist<camD?ct.dist:camD+(ct.dist-camD)*ease(4,dt);
 for(const n of npcs){if(n.leaving||stage===2&&n.who==='Aria'){aisle(n,dt,n.who==='Aria'?.48:-.8);continue}if(n.still){n.v=0;if(n.dance!==undefined)aside(n,dt);if(n.clip==='dj')n.idle=BEAT/8;if(n.dance!==undefined&&isW(n)){n.idle=BEAT/NPC.beats(BPM,durOf(n),n.clip==='sway')+Math.round(n.dance*4)/4;n.z=n.z0+floorZ(n.x,n.y)}else if(n.dance!==undefined){const b=BEAT*PI/2+n.dance*2;n.z=n.z0+floorZ(n.x,n.y)+.014*abs(sin(b));n.h=n.h0+.2*sin(b*.25+n.dance*3);n.roll=.045*sin(b);n.pit=.018*sin(b*2)}else if(!n.z0)n.z=floorZ(n.x,n.y);continue}const goal=n.dir>0?n.b:n.a,th=n.dir>0?0:PI;   // motion-npc-clubs: dancers keep to the music by the loop length nearest their clip's own (NPC.beats), starting on a beat
  // motion-npc-clubs: a walker brakes to the end, turns round there by steps, and changes lane by steering along the heading (NPC.turn), not by sliding sideways
  if(n.wait>0){n.wait-=dt;n.v=0;if(n.wait<1.7)NPC.turn(n,th,dt,{cap:2.2})}
  else{const left=n.dir*(goal-n.y);n.v=max(0,n.v+clamp(min(n.sp||NPC.pace(n),sqrt(2*1.4*max(0,left)))-n.v,-2.2*dt,1.2*dt));let lane=n.lane;if(abs(n.y-player.y)<2.2&&abs(lane-player.x)<.7)lane+=lane>player.x?.35:-.35;NPC.turn(n,atan2(clamp(lane,-1.35,1.35)-n.x,n.dir*1.6),dt,{cap:1.4,k:3});n.x+=sin(n.h)*n.v*dt;n.y+=cos(n.h)*n.v*dt;if(left<.02){n.dir*=-1;n.wait=2.5;n.v=0}}}
 for(const c of chars)animate(c,dt);
 if(state==='play'){const d=hypot(p.x-GOAL.x,p.y-GOAL.y);$('goal').textContent=GOAL.text+' · '+d.toFixed(0)+' m';
  if(inRun()&&stage===1&&!talk&&hypot(p.x-who('Vera').x,p.y-who('Vera').y)<=1.5)$('goal').textContent='E · Talk to Vera';
  if(d<GOAL.r&&!S13()?.busy)goalReached()}}
function finish(){state='done';meetEnd();
 // Return to the street for Aria’s challenge.
 if(inRun()){const S=SND();if(S){S.door('open',{heavy:true});S.music.openness(.16,.7);S.ambience({club:.15},.8);S13().on('closing',()=>{S.music.stop({fade:7});S.ambience({club:0},4)})}if(S13().goal())return}
 if(nextUrl){$('fade').style.opacity=1;setTimeout(()=>{location.href=nextUrl},1900)}else $('end').style.opacity=1}
// where the camera may be: inside the rooms, and above the sofas, chairs and stools
const inC=(x,y,z)=>CAM.some(a=>x>=a[0]&&x<=a[2]&&y>=a[1]&&y<=a[3])&&!(z<floorZ(x,y)+1.15&&BOXES.some(b=>x>b[0]+.16&&x<b[2]-.16&&y>b[1]+.16&&y<b[3]-.16));
// the point it looks from is over his head, moved a little if that is too near a wall; the camera may come all the way in to it, and he fades as it does
function camTarget(){const t=[camX,camY,1.52+camZ],d=[sin(camYaw)*cos(camPitch),cos(camYaw)*cos(camPitch),-sin(camPitch)],ok=s=>inC(t[0]-d[0]*s,t[1]-d[1]*s,t[2]-d[2]*s+.12);let dist=3.0;
 if(!ok(0)){near:for(let r=.04;r<1;r+=.04)for(let i=0;i<24;i++){const x=t[0]+r*cos(i*PI/12),y=t[1]+r*sin(i*PI/12);if(inC(x,y,t[2]+.12)){t[0]=x;t[1]=y;break near}}}
 for(let s=.15;s<=3.01;s+=.15)if(!ok(s)){let a=s-.15,b=s;for(let i=0;i<5;i++){const m=(a+b)/2;ok(m)?a=m:b=m}dist=a;break}
 if(d[2]<-1e-4)dist=min(dist,(HT-.3-t[2])/-d[2]);if(d[2]>1e-4)dist=min(dist,(t[2]-.25-min(0,camZ))/d[2]);return {t,d,dist:max(dist,0)}}
// how solid someone is drawn: they fade out as the play camera gets within arm's length (the talking shots are framed by hand: there, only someone right in the lens is left out)
const solid=(k,r)=>free?+(r>=.5):clamp((r-.38)/.5,0,1);
function camera(){if(free)return free;const {t,d,dist:far}=camTarget(),dist=min(camD,far);let o=.32*min(1,dist/2);if(!inC(t[0]-d[0]*dist+d[1]*o,t[1]-d[1]*dist-d[0]*o,t[2]-d[2]*dist+.12))o=0;const sx=d[1]*o,sy=-d[0]*o;
 return {eye:[t[0]-d[0]*dist+sx,t[1]-d[1]*dist+sy,t[2]-d[2]*dist+.12],at:[t[0]+d[0]+sx,t[1]+d[1]+sy,t[2]+d[2]+.1],fov:.95+.07*fovK}}
// The picture is drawn three times: upside down into a small texture (what the polished floor shows), mirrored in the far wall into
// another (the smoked mirror), then for real. which: 0 the real view, 1 the floor's, 2 the mirror's.
const MIRZ=new Float32Array([1,0,0,0,0,1,0,0,0,0,-1,0,0,0,0,1]),MIRY=new Float32Array([1,0,0,0,0,-1,0,0,0,0,1,0,0,2*RY,0,1]),targets=[];
function target(i,w,hh){let f=targets[i];if(!f||f.w!==w||f.h!==hh){if(f){gl.deleteTexture(f.t);gl.deleteRenderbuffer(f.rb);gl.deleteFramebuffer(f.fb)}
  const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,hh,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  const rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,hh);const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);f=targets[i]={t,rb,fb,w,h:hh}}gl.bindFramebuffer(gl.FRAMEBUFFER,f.fb);return f}   // bound every time: the mirror pictures must be redrawn each frame, not only when they are made
const SAv=new Float32Array(segs.flatMap(s=>[...s.a,s.i])),SBv=new Float32Array(segs.flatMap(s=>[...s.b,s.k])),SKv=new Float32Array(segs.flatMap(s=>s.c)),SOv=new Float32Array(segs.flatMap(s=>s.occ)),texUnit=(i,t)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)};
function scenePass(which,vp,eye,view,L,LC,cam,fw){gl.clearColor(0,.002,.006,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
 const common=pr=>{gl.useProgram(pr.p);gl.uniformMatrix4fv(pr.u.vp,false,vp);gl.uniform3fv(pr.u.eye,eye);gl.uniform4fv(pr.u.L,L);gl.uniform3fv(pr.u.LC,LC);gl.uniform4fv(pr.u.SA,SAv);gl.uniform4fv(pr.u.SB,SBv);gl.uniform3fv(pr.u.SK,SKv);gl.uniform4fv(pr.u.SO,SOv);gl.uniform3fv(pr.u.MD,MD);gl.uniform1i(pr.u.pool,1);gl.uniform4fv(pr.u.SPp,SPp);gl.uniform4fv(pr.u.SPd,SPd);gl.uniform3fv(pr.u.SPc,SPc);gl.uniform1f(pr.u.hz,HAZE)};
 texUnit(1,poolTex);texUnit(2,dotsTex);texUnit(3,which?decorTex:targets[0].t);texUnit(4,which||!mirrorOn?decorTex:targets[1].t);texUnit(5,cityTex);texUnit(0,decorTex);
 const N1=which===2?nSolid:nSolid+nWall;gl.useProgram(depthPr.p);gl.uniformMatrix4fv(depthPr.u.vp,false,vp);gl.bindVertexArray(hallVao);gl.colorMask(false,false,false,false);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,4);gl.drawArrays(gl.TRIANGLES,0,N1);if(which!==1)gl.drawArrays(gl.TRIANGLES,nSolid+nWall,nFloor);gl.disable(gl.POLYGON_OFFSET_FILL);gl.colorMask(true,true,true,true);gl.depthFunc(gl.LEQUAL);
 common(hallPr);gl.uniform3fv(hallPr.u.chars,new Float32Array(chars.flatMap(k=>[k.x,k.y,k.z])));gl.uniform1f(hallPr.u.tm,clock);gl.uniform4fv(hallPr.u.MO,MOv);gl.uniform4fv(hallPr.u.MA,MAv);gl.uniform1i(hallPr.u.decor,0);gl.uniform1i(hallPr.u.dots,2);gl.uniform1i(hallPr.u.refl,3);gl.uniform1i(hallPr.u.mirr,4);gl.uniform1i(hallPr.u.city,5);
 gl.uniform1f(hallPr.u.pass_,which||(mirrorOn?0:.25));gl.uniform2f(hallPr.u.res,cv.width,cv.height);gl.uniform3fv(hallPr.u.HL,HL);
 gl.bindVertexArray(hallVao);gl.drawArrays(gl.TRIANGLES,0,N1);if(which!==1)gl.drawArrays(gl.TRIANGLES,nSolid+nWall,nFloor);
 common(charPr);gl.uniform1i(charPr.u.atlas,0);let bound=null;
 // puts somebody in place: turned to the heading, then leaning into corners and with acceleration, pivoting on the floor under him
 const place=k=>{const M=k.M;setPose(k);const a=PI-k.h,ca=cos(a),sa=sin(a),cr=cos(k.roll),sr=sin(k.roll),cp=cos(k.pit),sp=sin(k.pit),R=[ca*cr,sa*cr,-sr, ca*sr*sp-sa*cp,sa*sr*sp+ca*cp,cr*sp, ca*sr*cp+sa*sp,sa*sr*cp-ca*sp,cr*cp].map(v=>v*SC*(k.tall||1)),ox=-M.cx,oz=M.oz;
  gl.uniformMatrix4fv(charPr.u.model,false,new Float32Array([R[0],R[1],R[2],0,R[3],R[4],R[5],0,R[6],R[7],R[8],0,k.x+R[0]*ox+R[6]*oz,k.y+R[1]*ox+R[7]*oz,k.z+R[2]*ox+R[8]*oz,1]))},held=[];
 for(const k of testing&&window.demo&&demo.empty?[]:which?chars:[...chars].sort((a,b)=>solid(b,hypot(b.x-cam[0],b.y-cam[1]))-solid(a,hypot(a.x-cam[0],a.y-cam[1])))){const dx=k.x-cam[0],dy=(which===2?2*RY-k.y:k.y)-cam[1],dd=hypot(dx,dy),vis=which?1:solid(k,dd);if(vis<.03)continue;
  // people the camera cannot see are not drawn; the floor shows only those near, the mirror only those in the far half of the room
  if(fw&&dd>1.6&&dx*fw[0]+dy*fw[1]<dd*.3||which===1&&dd>9||which===2&&k.y<12)continue;const M=k.M;if(M!==bound){bound=M;gl.bindTexture(gl.TEXTURE_2D,M.tex);gl.bindVertexArray(M.vao)}place(k);isW(k)||gl.uniform4fv(charPr.u.B,pose);
  for(const nm of ['sweater','hair','skin','trousers','shirt'])gl.uniform3fv(charPr.u[nm],k[nm]);const lod=M.lods[which?2:dd<2.6?0:dd<6?1:2];gl.uniform1f(charPr.u.rib,k===player?1:0);const body=()=>{isW(k)?drawWoman(k,charPr.u,M.lods.indexOf(lod),which?2:dd<12?0:1):gl.drawElements(gl.TRIANGLES,lod[1],gl.UNSIGNED_INT,lod[0])};
  if(!which&&vis>.97&&dd<12&&(k.glass||/glass/.test(k.clip))&&isW(k)&&CROWD[k.model].info.glass)held.push(k);
  // faded: lay down the nearest surface first, then blend only that, so no insides show through (depthFunc is LEQUAL here)
  if(vis>.97)body();else{gl.colorMask(false,false,false,false);body();gl.colorMask(true,true,true,true);gl.enable(gl.BLEND);gl.blendColor(0,0,0,vis);gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA);body();gl.disable(gl.BLEND)}}
 gl.enable(gl.BLEND);gl.depthMask(false);
 // the glasses in their hands are clear: they come after everything solid
 if(held.length){gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);for(const k of held){const W=CROWD[k.model],r=W.part.get(W.info.glass[0])[0];place(k);gl.bindVertexArray(W.vao);gl.bindTexture(gl.TEXTURE_2D,W.tex);gl.uniform4fv(charPr.u.B,W.pose);gl.uniform1f(charPr.u.fem,W.fem);gl.drawElements(gl.TRIANGLES,r[1],gl.UNSIGNED_INT,r[0]*4)}gl.uniform1f(charPr.u.fem,0)}
 if(!which){gl.blendFunc(gl.ONE,gl.SRC_ALPHA);gl.useProgram(hallPr.p);gl.bindTexture(gl.TEXTURE_2D,decorTex);gl.bindVertexArray(hallVao);gl.drawArrays(gl.TRIANGLES,nSolid+nWall+nFloor,nGlass)}
 const fy=which===2?-1:1,fz=which===1?-1:1;gl.useProgram(glowPr.p);gl.uniformMatrix4fv(glowPr.u.vp,false,vp);gl.uniform3f(glowPr.u.rt,view[0],view[4]*fy,view[8]*fz);gl.uniform3f(glowPr.u.upv,view[1],view[5]*fy,view[9]*fz);
 gl.blendFunc(gl.ONE,gl.ONE);gl.bindVertexArray(glowVao);
 gl.drawArrays(gl.TRIANGLES,0,glows.length*6);
 gl.disable(gl.BLEND);gl.depthMask(true);gl.bindVertexArray(null)}
// the picture gets smaller when the machine cannot keep up (and grows back if it can)
let mirrorOn=true,quality=1,slow=0;function pace(ms){if(testing||ms>200)return;slow+=(ms-slow)*.03;if(slow>24&&quality>.55){quality*=.88;slow=17}else if(slow<13&&quality<1){quality=min(1,quality*1.06);slow=17}}
function draw(){const q=min(devicePixelRatio||1,2)*quality,w=cv.clientWidth*q|0,hh=cv.clientHeight*q|0;if(testing){const ts=window.demo&&demo.size||[1280,720];cv.width=ts[0];cv.height=ts[1]}else if(cv.width!==w||cv.height!==hh){cv.width=w;cv.height=hh}
 const c=camera(),view=look(c.eye,c.at),vp=mmul(persp(c.fov,cv.width/cv.height,.2,90),view),e=c.eye;
 const L=new Float32Array(NL*4),LC=new Float32Array(NL*3);lamps.forEach((l,i)=>{L.set([...l.p,l.i*(1+l.fl*(sin(clock*7+i*2.1)+.6*sin(clock*17.3+i)))],i*4);LC.set(l.c,i*3)});
 const A=target(0,cv.width>>1,cv.height>>1);gl.viewport(0,0,A.w,A.h);const fl=hypot(c.at[0]-e[0],c.at[1]-e[1]),fw=fl>.35*hypot(c.at[0]-e[0],c.at[1]-e[1],c.at[2]-e[2])?[(c.at[0]-e[0])/fl,(c.at[1]-e[1])/fl]:null;
 scenePass(1,mmul(vp,MIRZ),[e[0],e[1],-e[2]],view,L,LC,e,fw);
 // the mirror is only worth drawing when the camera looks toward the far wall
 mirrorOn=c.at[1]-e[1]>-.75*hypot(c.at[0]-e[0],c.at[1]-e[1],c.at[2]-e[2]);
 if(mirrorOn){const B=target(1,cv.width>>1,cv.height>>1);gl.viewport(0,0,B.w,B.h);scenePass(2,mmul(vp,MIRY),[e[0],2*RY-e[1],e[2]],view,L,LC,e,fw)}
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);scenePass(0,vp,e,view,L,LC,e,fw)}
let last=0;function loop(t){const dt=min(.05,(t-last)/1000||0);last=t;pace(dt*1000);update(dt);draw();requestAnimationFrame(loop)}
(async()=>{const im=new Image;im.src=DATA.atlas;await im.decode();atlasTex=tex(im);decorTex=tex(art(im));sceneInit();for(const k in MODELS){const M=MODELS[k];if(k==='eli')M.tex=atlasTex;else{const j=new Image;j.src=M.src;await j.decode();M.tex=tex(j)}}
 $('start').onclick=()=>{$('title').style.display='none';reset()};addEventListener('keydown',e=>{if(e.code==='Enter'&&state==='intro')$('start').onclick()});
 // test hook: place the player, run the clock, optionally use a free camera, and return a picture
 window.demo={pos:()=>[player.x,player.y,state],shot(o){Object.assign(player,{x:o.x??player.x,y:o.y??player.y,h:o.h??player.h});if(o.v!==undefined){player.vx=sin(player.h)*o.v;player.vy=cos(player.h)*o.v}
  player.z=floorZ(player.x,player.y);if(o.x!==undefined){camX=player.x;camY=player.y;camZ=player.z}camYaw=o.yaw??(o.keep?camYaw:player.h);camPitch=o.pitch??.1;free=o.cam||null;state='play';lastLook=o.auto?-9:1e9;$('title').style.display='none';
  sim={f:o.f??((o.v||0)>0?1:0),r:o.r??0,run:o.run??((o.v||0)>2),to:o.to};
  for(let i=0;i<(o.steps??60);i++){update(1/60);if(o.x!==undefined&&!o.move){player.x=o.x;player.y=o.y;camX=o.x;camY=o.y}}draw();return cv.toDataURL('image/jpeg',.93).split(',')[1]}};
 if(!testing)requestAnimationFrame(loop);else draw();if(!testing){const S=S13();if(S){S.boot({manual:true,fadeIn:false});S.ui.fade(false,1);if(inRun())S.input.on('advance',veraTalk);if(!inRun())S.phone.enabled=false}if(hashArg.from||hashArg.m||nextUrl||inRun())$('start').onclick();if(inRun())$('place').lastChild.textContent='Port Aurelia \u00b7 '+S.time.label()}window.ready=true})();
