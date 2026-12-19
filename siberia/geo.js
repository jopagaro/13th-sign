// ---------- layout ----------
// SIBERIA, the underground electronic club. Geometry helpers first; the place itself is in scene.js, the motorcycles in bikes.js.
const lamps=[],glows=[],moons=[],round=Math.round;
const BLUE=[.10,.32,1],CYAN=[.35,.80,1],ICE=[.78,.90,1],WHITE=[1,.97,.92],VIOLET=[.45,.25,1],GREEN=[.25,1,.45],AMBER=[1,.62,.18],RED=[1,.1,.06],SODIUM=[1,.55,.22];
// a point light: position, strength, colour, optional halo {p,r}, flicker, and how much it throbs with the beat
const lamp=(p,i,c,g,fl=0,bt=0)=>{lamps.push({p,i,c,fl,bt});if(g)glows.push({p:g.p,r:g.r,c:g.c||c})};
const glow=(p,r,c,k=1)=>glows.push({p,r,c:c.map(v=>v*k)});
const G=[],TR=[];
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],lerp3=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
function quad(a,b,c,d,m,uv){const n=norm(cross(sub(b,a),sub(d,a)));uv=uv||[0,0,1,1];const U=[[uv[0],uv[3]],[uv[2],uv[3]],[uv[2],uv[1]],[uv[0],uv[1]]],P=[a,b,c,d];for(const i of [0,1,2,0,2,3])G.push(...P[i],...n,...U[i],m)}
function tri(a,b,c,m,uv){const n=norm(cross(sub(b,a),sub(c,a)));uv=uv||[0,0,1,0,.5,1];[a,b,c].forEach((p,i)=>G.push(...p,...n,uv[i*2],uv[i*2+1],m))}
function box(xa,ya,za,xb,yb,zb,m,uv){const x0=min(xa,xb),x1=max(xa,xb),y0=min(ya,yb),y1=max(ya,yb),z0=min(za,zb),z1=max(za,zb),p=(x,y,z)=>[x,y,z];
 quad(p(x0,y0,z0),p(x1,y0,z0),p(x1,y0,z1),p(x0,y0,z1),m,uv);quad(p(x1,y1,z0),p(x0,y1,z0),p(x0,y1,z1),p(x1,y1,z1),m,uv);
 quad(p(x0,y1,z0),p(x0,y0,z0),p(x0,y0,z1),p(x0,y1,z1),m,uv);quad(p(x1,y0,z0),p(x1,y1,z0),p(x1,y1,z1),p(x1,y0,z1),m,uv);
 quad(p(x0,y0,z1),p(x1,y0,z1),p(x1,y1,z1),p(x0,y1,z1),m,uv);quad(p(x0,y1,z0),p(x1,y1,z0),p(x1,y0,z0),p(x0,y0,z0),m,uv)}
// a box given by centre and size
const cbox=(x,y,z,sx,sy,sz,m,uv)=>box(x-sx/2,y-sy/2,z-sz/2,x+sx/2,y+sy/2,z+sz/2,m,uv);
const cell=i=>[(i%4)/4,floor(i/4)/4,(i%4+1)/4,floor(i/4)/4+.25];
// upright panels: px lies in a plane of constant x and faces dir along x, py likewise for y; pictures on them read left to right for whoever faces them
function px(x,dir,y0,y1,z0,z1,m,uv){const [a,b]=dir>0?[min(y0,y1),max(y0,y1)]:[max(y0,y1),min(y0,y1)];quad([x,a,z0],[x,b,z0],[x,b,z1],[x,a,z1],m,uv)}
function py(y,dir,x0,x1,z0,z1,m,uv){const [a,b]=dir<0?[min(x0,x1),max(x0,x1)]:[max(x0,x1),min(x0,x1)];quad([a,y,z0],[b,y,z0],[b,y,z1],[a,y,z1],m,uv)}
function pz(z,x0,y0,x1,y1,m,uv){quad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],m,uv)}
// a grid of points becomes a smooth-shaded skin; wrapI / wrapJ close it on itself. The shader lights both faces, so winding does not matter.
function grid(P,m,o={}){const ni=P.length,nj=P[0].length,I=o.wrapI?ni:ni-1,J=o.wrapJ?nj:nj-1,N=P.map(r=>r.map(()=>[0,0,0])),us=o.us??1,vs=o.vs??1,u0=o.u0||0,v0=o.v0||0;
 const F=[];for(let i=0;i<I;i++)for(let j=0;j<J;j++){const i1=(i+1)%ni,j1=(j+1)%nj,n=norm(cross(sub(P[i1][j1],P[i][j]),sub(P[i][j1],P[i1][j])));F.push(n);for(const [x,y] of [[i,j],[i1,j],[i1,j1],[i,j1]])for(let q=0;q<3;q++)N[x][y][q]+=n[q]}
 let f=0;for(let i=0;i<I;i++)for(let j=0;j<J;j++){const i1=(i+1)%ni,j1=(j+1)%nj,fn=F[f++],c=[[i,j,i,j],[i1,j,i+1,j],[i1,j1,i+1,j+1],[i,j1,i,j+1]];
  for(const q of [0,1,2,0,2,3]){const [x,y,a,b]=c[q];let n=o.flat?fn:N[x][y];n=hypot(...n)<1e-6?fn:norm(n);G.push(...P[x][y],...n,u0+us*a/I,v0+vs*b/J,m)}}}
// frames along a polyline, carried forward without twisting
function frames(pts,up){const T=pts.map((p,i)=>norm(sub(pts[min(i+1,pts.length-1)],pts[max(i-1,0)])));let u=up||(abs(T[0][2])<.9?[0,0,1]:[1,0,0]);
 return T.map(t=>{u=norm(sub(u,mul(t,dot(u,t))));return {t,u,v:cross(t,u)}})}
// a round tube along a polyline; r is one radius or one for each point. caps: 1 closes the ends.
function tube(pts,r,m,seg=6,o={}){const F=frames(pts,o.up),R=i=>Array.isArray(r)?r[i]:r,ring=(i)=>{const f=F[i],a=[];for(let j=0;j<seg;j++){const t=j/seg*2*PI;a.push(add(pts[i],add(mul(f.u,cos(t)*R(i)*(o.su||1)),mul(f.v,sin(t)*R(i)))))}return a};
 const P=pts.map((p,i)=>ring(i));grid(P,m,{wrapJ:1,us:o.us??1,vs:o.vs??1,u0:o.u0,v0:o.v0});
 const cu=o.us===0&&o.vs===0?[o.u0||0,o.v0||0]:null;if(o.caps)for(const i of [0,pts.length-1]){const c=pts[i];for(let j=0;j<seg;j++)tri(c,P[i][j],P[i][(j+1)%seg],o.capm??m,cu?[...cu,...cu,...cu]:[.5,.5,.5+.5*cos(j/seg*2*PI),.5+.5*sin(j/seg*2*PI),.5+.5*cos((j+1)/seg*2*PI),.5+.5*sin((j+1)/seg*2*PI)])}return P}
const cyl=(a,b,r,m,seg=12,o={})=>tube([a,b],r,m,seg,{caps:1,...o});
// a ring (tyre, hoop): centre, axis, ring radius, section half-height (radial) and half-width (along the axis)
function torus(c,ax,R,rr,ra,m,sR=24,sr=8,o={}){ax=norm(ax);const u=norm(cross(ax,abs(ax[2])<.9?[0,0,1]:[1,0,0])),v=cross(ax,u),P=[];
 for(let i=0;i<sR;i++){const t=i/sR*2*PI,d=add(mul(u,cos(t)),mul(v,sin(t))),row=[];for(let j=0;j<sr;j++){const s=j/sr*2*PI;row.push(add(c,add(mul(d,R+rr*cos(s)),mul(ax,ra*sin(s)))))}P.push(row)}
 grid(P,m,{wrapI:1,wrapJ:1,us:o.us??1,vs:o.vs??1})}
// a turned shape: profile of [radius,height] pairs spun about an axis through c
function lathe(c,ax,prof,m,seg=12,o={}){ax=norm(ax);const u=norm(cross(ax,abs(ax[2])<.9?[0,0,1]:[1,0,0])),v=cross(ax,u);
 grid(prof.map(([r,hh])=>{const row=[];for(let j=0;j<seg;j++){const t=j/seg*2*PI;row.push(add(c,add(mul(ax,hh),add(mul(u,cos(t)*r),mul(v,sin(t)*r)))))}return row}),m,{wrapJ:1,us:o.us??1,vs:o.vs??1,flat:o.flat})}
// rotations and placing: build something about the origin, then turn and move everything added since `start`
const rotZ=a=>[cos(a),-sin(a),0,sin(a),cos(a),0,0,0,1],rotX=a=>[1,0,0,0,cos(a),-sin(a),0,sin(a),cos(a)],rotY=a=>[cos(a),0,sin(a),0,1,0,-sin(a),0,cos(a)];
const m3=(A,B)=>{const o=[];for(let r=0;r<3;r++)for(let c=0;c<3;c++)o.push(A[r*3]*B[c]+A[r*3+1]*B[3+c]+A[r*3+2]*B[6+c]);return o},mv=(M,p)=>[M[0]*p[0]+M[1]*p[1]+M[2]*p[2],M[3]*p[0]+M[4]*p[1]+M[5]*p[2],M[6]*p[0]+M[7]*p[1]+M[8]*p[2]];
function xf(start,R,t=[0,0,0],piv=[0,0,0]){for(let i=start;i<G.length;i+=9){const p=add(add(mv(R,[G[i]-piv[0],G[i+1]-piv[1],G[i+2]-piv[2]]),piv),t),n=mv(R,[G[i+3],G[i+4],G[i+5]]);G[i]=p[0];G[i+1]=p[1];G[i+2]=p[2];G[i+3]=n[0];G[i+4]=n[1];G[i+5]=n[2]}}
const group=(f,R,t,piv)=>{const s=G.length;f();xf(s,R||rotZ(0),t,piv)};
// see-through things (kind 1: glass, mesh, plastic; kind 2: light beams, added on top) are drawn after everything solid
const trans=(f,kind=1)=>{const s=G.length;f();TR.push([s,G.length,kind])};
// a slack cable between two points
function cable(a,b,sag,r,m,seg=8,sides=5){const P=[];for(let i=0;i<=seg;i++){const t=i/seg,p=lerp3(a,b,t);p[2]-=sag*4*t*(1-t);P.push(p)}tube(P,r,m,sides)}
// a quad showing part of something emissive or pictured, with explicit corners: bottom-left, bottom-right, top-right, top-left and their uv
function uq(a,b,c,d,m,u0,v0,u1,v1){const n=norm(cross(sub(b,a),sub(d,a))),P=[a,b,c,d],U=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];for(const i of [0,1,2,0,2,3])G.push(...P[i],...n,...U[i],m)}
