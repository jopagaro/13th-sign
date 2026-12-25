'use strict';
// The 13th Sign: Beaumont Street, the arrival at the townhouse party. One file of WebGL 2, no libraries.
// Built on the on-foot engine of the North Hall demo; the scene section and the outdoor lighting are new.
// (The design study for number 13's front, its awning and its porch; the street in the game is now in Harbour Heights, on the city side of
// Ascension Bridge: ../routes/shared/heights.js builds the street and its painted row houses, ../routes/libra/street.js number 13 itself.)
const DATA=window.DATA,testing=location.search.includes('test');
const cv=document.getElementById('scene'),gl=cv.getContext('webgl2',{antialias:true,alpha:false,preserveDrawingBuffer:testing});
const {sin,cos,min,max,abs,PI,hypot,atan2,exp,floor,sqrt,random}=Math;
const HT=60,SC=1.088,NL=24;
const clamp=(x,a,b)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
function mmul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o}
function persp(fov,asp,n,f){const t=1/Math.tan(fov/2);return new Float32Array([t/asp,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0])}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=a=>{const l=hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]};
function look(e,c){const z=norm(sub(e,c)),x=norm(cross([0,0,1],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])}
function program(v,f){const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const sh=gl.createShader(t);gl.shaderSource(sh,'#version 300 es\nprecision highp float;precision highp int;\n#define NL '+NL+'\n#define NM '+moons.length+'\n#define NC '+CARS.length+'\n#define NP '+PAL.length+'\n'+s);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));gl.attachShader(p,sh)}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const k=gl.getActiveUniform(p,i).name.replace('[0]','');u[k]=gl.getUniformLocation(p,k)}return {p,u}}

// ---------- layout ----------
// Beaumont Street in the old European quarter, Saturday at blue hour after rain. The street runs along y (north is +y) between
// facades on x = -FX and x = +FX; a cross street closes it at the north end. The Beaumont house is the seven-bay front on the west side.
const FX=8.6,RW=5,KZ=.14,YS=-16,YN=70,CS=72.5,CN=79.5,YC=82,XC=40,KR=2,DOORY=30.5,STEPS=4,RISE=.15,TREAD=.32,LAND=.35,PORCH=.9;
const CARX=-3.9,CARY=27.3,START=[-2.2,27.9,-PI/2];
const doors=[],lamps=[],glows=[],moons=[],CARS=[];
const WARM=[1,.72,.42],COOL=[.42,.55,1],SODIUM=[1,.64,.32],SHOP=[1,.78,.52];
const lamp=(p,i,c,g,fl=.03)=>{lamps.push({p,i,c,fl});if(g)glows.push({p:g.p,r:g.r,c:g.c||c})};
// a patch of moonlight on the floor (an interior effect; one far-off patch keeps the shader's arrays in use)
function moon(x,y,ux,uy,vx,vy){const d=ux*vy-vx*uy;moons.push({o:[x,y,0,0],a:[vy/d,-vx/d,-uy/d,ux/d]})}
moon(900,900,1,0,0,1);
const rng=s=>()=>((s=Math.imul(s,1103515245)+12345&0x7fffffff)/0x7fffffff);
// colours for the cars and the signal lamps: [r,g,b,kind] with kind 0 matt, 1-3 satin to chrome, 4 paint, 5 glass, 6 tail lamp, 7 lit lamp
const PAL=DATA.car.pal.map(c=>[c[0]/255,c[1]/255,c[2]/255,c[3]]),pal=(r,g,b,k)=>PAL.push([r,g,b,k])+99;

// shop fasciae: name, small line, paint colour. All invented.
const SIGNS=[['ALDINE & FOLIO','RARE BOOKS \u00b7 PRINTS \u00b7 MAPS',1],['MAISON VAUR\u00c9AL','TAILLEUR \u00b7 SUR MESURE',2],['ORRIN & VALE','JEWELLERS',0],['GALERIE SOL\u00c8NE','',2,'italic'],['LARK & THISTLE','WINE MERCHANTS',3],
 ['CAF\u00c9 VESPER','',3,'italic bold'],['P\u00c2TISSERIE CL\u00c9MENCE','',4,'italic'],['ORRIN & VALE','FINE JEWELLERY \u00b7 WATCHES \u00b7 SILVER',0],['FLEURISTE AMARANTE','',4,'italic'],['CASSARD','HORLOGER \u00b7 EST. 1911',2]];

// ---------- geometry helpers ----------
const G=[];
const V9=(p,n,u,v,m)=>G.push(p[0],p[1],p[2],n[0],n[1],n[2],u,v,m);
function quad(a,b,c,d,m,uv){const n=norm(cross(sub(b,a),sub(d,a)));uv=uv||[0,0,1,1];const U=[[uv[0],uv[3]],[uv[2],uv[3]],[uv[2],uv[1]],[uv[0],uv[1]]],P=[a,b,c,d];for(const i of [0,1,2,0,2,3])G.push(...P[i],...n,...U[i],m)}
function box(xa,ya,za,xb,yb,zb,m){const x0=min(xa,xb),x1=max(xa,xb),y0=min(ya,yb),y1=max(ya,yb),z0=min(za,zb),z1=max(za,zb),p=(x,y,z)=>[x,y,z];
 quad(p(x0,y0,z0),p(x1,y0,z0),p(x1,y0,z1),p(x0,y0,z1),m);quad(p(x1,y1,z0),p(x0,y1,z0),p(x0,y1,z1),p(x1,y1,z1),m);
 quad(p(x0,y1,z0),p(x0,y0,z0),p(x0,y0,z1),p(x0,y1,z1),m);quad(p(x1,y0,z0),p(x1,y1,z0),p(x1,y1,z1),p(x1,y0,z1),m);
 quad(p(x0,y0,z1),p(x1,y0,z1),p(x1,y1,z1),p(x0,y1,z1),m);quad(p(x0,y1,z0),p(x1,y1,z0),p(x1,y0,z0),p(x0,y0,z0),m)}
function pz(z,x0,y0,x1,y1,m,uv){quad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],m,uv)}
// a quad with its own texture coordinates and, optionally, a darkness (0 to .9) at each corner: baked shade under ledges and inside recesses.
// The darkness travels in the fraction of the material number.
function Qd(P,m,UV,dk){const n=norm(cross(sub(P[1],P[0]),sub(P[3],P[0]))),mi=floor(m),mf=m-mi;for(const i of [0,1,2,0,2,3])V9(P[i],n,UV[i][0],UV[i][1],mi+min(.92,mf+(dk?dk[i]:0)))}
function tri(P,m,UV,dk){const n=norm(cross(sub(P[1],P[0]),sub(P[2],P[0]))),mi=floor(m),mf=m-mi;for(let i=0;i<3;i++)V9(P[i],n,UV?UV[i][0]:0,UV?UV[i][1]:0,mi+min(.92,mf+(dk?dk[i]:0)))}
// round things: a tapered post, a ball, a wheel lying on its axle (along x)
function cyl(x,y,z0,z1,r0,r1,m,n=10,v0=0){for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI,A=[cos(a),sin(a),0],B=[cos(b),sin(b),0];
 const p=[[x+A[0]*r0,y+A[1]*r0,z0],[x+B[0]*r0,y+B[1]*r0,z0],[x+B[0]*r1,y+B[1]*r1,z1],[x+A[0]*r1,y+A[1]*r1,z1]],N=[A,B,B,A];
 for(const j of [0,1,2,0,2,3])V9(p[j],N[j],(j===1||j===2?i+1:i)/n*r0*6.3,(j>1?z1:z0)+v0,m);
 for(const j of [3,2])V9(p[j],[0,0,1],0,v0,m);V9([x,y,z1],[0,0,1],0,v0,m)}}
function ball(x,y,z,r,m,rz=r,n=10,k=6){const P=(i,j)=>{const a=i/n*2*PI,b=j/k*PI,s=sin(b);return [[x+cos(a)*s*r,y+sin(a)*s*r,z-cos(b)*rz],[cos(a)*s,sin(a)*s,-cos(b)]]};
 for(let i=0;i<n;i++)for(let j=0;j<k;j++){const q=[P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)];for(const t of [0,1,2,0,2,3])V9(q[t][0],q[t][1],q[t][0][0]+q[t][0][1],q[t][0][2],m)}}
function wheel(x,y,z,r,w,side,tyre,rim){const n=14;for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI,A=[0,cos(a),sin(a)],B=[0,cos(b),sin(b)],x0=x-w/2,x1=x+w/2,xo=side>0?x1:x0;
 const p=[[x0,y+A[1]*r,z+A[2]*r],[x0,y+B[1]*r,z+B[2]*r],[x1,y+B[1]*r,z+B[2]*r],[x1,y+A[1]*r,z+A[2]*r]],N=[A,B,B,A];for(const j of [0,1,2,0,2,3])V9(p[j],N[j],0,0,tyre);
 for(const [ra,rb,mm,dx] of [[r,r*.64,tyre,0],[r*.64,r*.2,rim,-.02*side],[r*.2,0,rim,.01*side]]){const q=[[xo,y+A[1]*ra,z+A[2]*ra],[xo,y+B[1]*ra,z+B[2]*ra],[xo+dx,y+B[1]*rb,z+B[2]*rb],[xo+dx,y+A[1]*rb,z+A[2]*rb]];for(const j of [0,1,2,0,2,3])V9(q[j],[side,0,0],0,0,mm)}}}

// A facade is built in its own coordinates: u along the wall (left to right for someone facing it), d out from the wall, z up.
// A path is a run of straight stretches and left-hand arcs, so one building can wrap a rounded street corner.
function path(ox,oy,ang,segs){const P=[];let x=ox,y=oy,a=ang,u=0;
 for(const s of segs){if(s.length===1){P.push({u,l:s[0],x,y,a});x+=cos(a)*s[0];y+=sin(a)*s[0];u+=s[0]}
  else{const [R,th]=s,l=R*th,nx=sin(a),ny=-cos(a),cx=x-nx*R,cy=y-ny*R;P.push({u,l,x,y,a,R});a+=th;x=cx+sin(a)*R;y=cy-cos(a)*R;u+=l}}
 return {len:u,P,map(u,d,z){let s=P[0];for(const q of P)if(u>=q.u-1e-9)s=q;const t=u-s.u;if(!s.R)return [s.x+cos(s.a)*t+sin(s.a)*d,s.y+sin(s.a)*t-cos(s.a)*d,z];
   const a=s.a+t/s.R,nx=sin(s.a),ny=-cos(s.a);return [s.x-nx*s.R+sin(a)*(s.R+d),s.y-ny*s.R-cos(a)*(s.R+d),z]},
  cuts(u0,u1){const c=[u0];for(const s of P){const n=s.R?Math.ceil(s.l/.42):1;for(let i=0;i<=n;i++){const v=s.u+s.l*i/n;if(v>u0+.02&&v<u1-.02)c.push(v)}}c.push(u1);return c.sort((p,q)=>p-q)}}}
let F,TV=0;const M=(u,d,z)=>F.map(u,d,z);
// a box on the wall, cut where the wall bends. Faces: f front, k back, t top, b underside, l and r ends
function LB(u0,u1,d0,d1,z0,z1,m,fc='ftblr'){const c=F.cuts(u0,u1),t=TV;
 for(let i=0;i<c.length-1;i++){const a=c[i],b=c[i+1];
  if(fc.includes('f'))Qd([M(a,d1,z0),M(b,d1,z0),M(b,d1,z1),M(a,d1,z1)],m,[[a,z0+t],[b,z0+t],[b,z1+t],[a,z1+t]]);
  if(fc.includes('k'))Qd([M(b,d0,z0),M(a,d0,z0),M(a,d0,z1),M(b,d0,z1)],m,[[b,z0+t],[a,z0+t],[a,z1+t],[b,z1+t]]);
  if(fc.includes('t'))Qd([M(a,d1,z1),M(b,d1,z1),M(b,d0,z1),M(a,d0,z1)],m,[[a,d1+t],[b,d1+t],[b,d0+t],[a,d0+t]]);
  if(fc.includes('b'))Qd([M(a,d0,z0),M(b,d0,z0),M(b,d1,z0),M(a,d1,z0)],m,[[a,d0+t],[b,d0+t],[b,d1+t],[a,d1+t]],[.34,.34,.1,.1])}
 if(fc.includes('l'))Qd([M(u0,d0,z0),M(u0,d1,z0),M(u0,d1,z1),M(u0,d0,z1)],m,[[d0,z0+t],[d1,z0+t],[d1,z1+t],[d0,z1+t]]);
 if(fc.includes('r'))Qd([M(u1,d1,z0),M(u1,d0,z0),M(u1,d0,z1),M(u1,d1,z1)],m,[[d1,z0+t],[d0,z0+t],[d0,z1+t],[d1,z1+t]])}
// a stretch of wall face at depth d, shaded darker toward the top (under a balcony or cornice) and the bottom
function LW(u0,u1,z0,z1,m,d=0,top=0,bot=0){if(u1-u0<.01||z1-z0<.01)return;const c=F.cuts(u0,u1),zs=[[z0,bot]],t=TV;if(bot>0&&z1-z0>1)zs.push([z0+.5,0]);if(top>0&&z1-z0>1.1)zs.push([z1-.75,0]);zs.push([z1,top]);
 for(let i=0;i<c.length-1;i++)for(let j=0;j<zs.length-1;j++){const a=c[i],b=c[i+1],[za,da]=zs[j],[zb,db]=zs[j+1];Qd([M(a,d,za),M(b,d,za),M(b,d,zb),M(a,d,zb)],m,[[a,za+t],[b,za+t],[b,zb+t],[a,zb+t]],[da,da,db,db])}}
// a sloping face between (d0,z0) and (d1,z1): roofs and awnings
function LS(u0,u1,d0,z0,d1,z1,m,dk){const c=F.cuts(u0,u1),l=hypot(d1-d0,z1-z0),t=TV;for(let i=0;i<c.length-1;i++){const a=c[i],b=c[i+1];Qd([M(a,d0,z0),M(b,d0,z0),M(b,d1,z1),M(a,d1,z1)],m,[[a,t],[b,t],[b,l+t],[a,l+t]],dk)}}
// a sloping bar across the wall from (ua,za) to (ub,zb): the raking sides of a pediment
function rake(ua,za,ub,zb,dep,th,m){Qd([M(ua,dep,za),M(ub,dep,zb),M(ub,dep,zb+th),M(ua,dep,za+th)],m,[[ua,za+TV],[ub,zb+TV],[ub,zb+th+TV],[ua,za+th+TV]]);
 Qd([M(ua,dep,za+th),M(ub,dep,zb+th),M(ub,0,zb+th),M(ua,0,za+th)],m,[[ua,dep+TV],[ub,dep+TV],[ub,TV],[ua,TV]]);Qd([M(ua,0,za),M(ub,0,zb),M(ub,dep,zb),M(ua,dep,za)],m,[[ua,TV],[ub,TV],[ub,dep+TV],[ua,dep+TV]],[.4,.4,.15,.15])}
const paint=(col,f)=>{const t=TV;TV=200*col;f();TV=t};
let WSEED=3;
// a window: stone reveals, the glazing set back in them, a painted timber frame. kind 39 lit, 40 dark, 51 closed shutters
function opening(c,ww,zs,zh,kind,st,o={}){const u0=c-ww/2,u1=c+ww/2,R=o.R||.3,g=R-.05,S=o.seed??(WSEED=WSEED%397+1),cs=F.cuts(u0,u1),t=TV;
 Qd([M(u0,0,zs),M(u0,-R,zs),M(u0,-R,zh),M(u0,0,zh)],st,[[0,zs+t],[R,zs+t],[R,zh+t],[0,zh+t]],[.1,.42,.42,.1]);
 Qd([M(u1,-R,zs),M(u1,0,zs),M(u1,0,zh),M(u1,-R,zh)],st,[[R,zs+t],[0,zs+t],[0,zh+t],[R,zh+t]],[.42,.1,.1,.42]);
 for(let i=0;i<cs.length-1;i++){const a=cs[i],b=cs[i+1],ta=S+.02+.96*(a-u0)/ww,tb=S+.02+.96*(b-u0)/ww;
  Qd([M(a,-R,zh),M(b,-R,zh),M(b,0,zh),M(a,0,zh)],st,[[a,R+t],[b,R+t],[b,t],[a,t]],[.6,.6,.32,.32]);
  Qd([M(a,0,zs),M(b,0,zs),M(b,-R,zs),M(a,-R,zs)],st,[[a,t],[b,t],[b,R+t],[a,R+t]],[0,0,.3,.3]);
  Qd([M(a,-g,zs),M(b,-g,zs),M(b,-g,zh),M(a,-g,zh)],kind,[[ta,0],[tb,0],[tb,1],[ta,1]])}
 if(kind!==51&&!o.bare){const f=.055;LB(u0,u0+f,-g,-g+.05,zs,zh,49,'fr');LB(u1-f,u1,-g,-g+.05,zs,zh,49,'fl');LB(u0,u1,-g,-g+.05,zh-f,zh,49,'fb');LB(u0,u1,-g,-g+.05,zs,zs+.09,49,'ft');LB(c-.04,c+.04,-g,-g+.065,zs,zh,49,'flr')}}
// wrought iron: a handrail and bottom rail as real bars, the ornament between them as a cut-out panel. v picks the pattern
function railing(u0,u1,d,z,h,v=0,ret=1){const c=F.cuts(u0,u1),n=max(1,Math.round((u1-u0)/.98)),s=n/(u1-u0),z0=z+.07,z1=z+h-.04,o=v*64;
 LB(u0-.02,u1+.02,d-.03,d+.03,z1,z1+.045,37,'ftbk'+(ret?'':'lr'));LB(u0,u1,d-.015,d+.015,z+.035,z0,37,'ftk');
 for(let i=0;i<c.length-1;i++){const a=c[i],b=c[i+1];Qd([M(a,d,z0),M(b,d,z0),M(b,d,z1),M(a,d,z1)],38,[[(a-u0)*s+o,0],[(b-u0)*s+o,0],[(b-u0)*s+o,1],[(a-u0)*s+o,1]])}
 for(let i=0;i<=n;i++){const u=u0+(u1-u0)*i/n;LB(u-.018,u+.018,d-.018,d+.018,z,z1,37,'fklr')}
 if(ret)for(const u of [u0,u1]){Qd([M(u,0,z0),M(u,d,z0),M(u,d,z1),M(u,0,z1)],38,[[192,0],[192+d,0],[192+d,1],[192,1]]);LB(u-.03,u+.03,0,d,z1,z1+.045,37,'ftblr');LB(u-.025,u+.025,d-.025,d+.025,z,z1+.09,37,'fklrt')}}
// a scroll bracket under a balcony or hood
function consol(u,zt,h,dep,w=.2,m=32){const a=u-w/2,b=u+w/2,t=TV;LB(a,b,0,dep,zt-.09,zt,m,'fblr');
 Qd([M(a,dep*.9,zt-.09),M(b,dep*.9,zt-.09),M(b,.05,zt-h),M(a,.05,zt-h)],34,[[a,zt+t],[b,zt+t],[b,zt-h+t],[a,zt-h+t]],[.1,.1,.3,.3]);
 for(const [uu,s] of [[a,1],[b,-1]])tri([M(uu,0,zt-.09),M(uu,dep*.9,zt-.09),M(uu,.05,zt-h)],34,[[0,zt+t],[dep,zt+t],[0,zt-h+t]],[.2,0,.25]);LB(a,b,0,.05,zt-h-.06,zt-h,m,'fblr')}
// a pediment over a window hood: 1 none, 2 triangular, 3 segmental
function pediment(c,hw,z,kind,dep,m){const t=TV;if(kind===2){const h=hw*.42;tri([M(c-hw,.07,z),M(c+hw,.07,z),M(c,.07,z+h)],m,[[c-hw,z+t],[c+hw,z+t],[c,z+h+t]],[.3,.3,.2]);rake(c-hw-.06,z,c,z+h,dep,.09,m);rake(c,z+h,c+hw+.06,z,dep,.09,m)}
 if(kind===3){const n=6,h=hw*.36,R=(hw*hw+h*h)/(2*h),P=i=>{const x=-hw+2*hw*i/n;return [c+x,z+sqrt(R*R-x*x)-(R-h)]};
  for(let i=0;i<n;i++){const A=P(i),B=P(i+1);rake(A[0],A[1],B[0],B[1],dep,.09,m);Qd([M(A[0],.07,z),M(B[0],.07,z),M(B[0],.07,B[1]),M(A[0],.07,A[1])],m,[[A[0],z+t],[B[0],z+t],[B[0],B[1]+t],[A[0],A[1]+t]],[.3,.3,.2,.2])}}}
// a dormer in the mansard
function dormer(c,zb,ww,hh,kind,cap){const hw=ww/2+.16,zs=zb+.42,zh=zs+hh,zt=zh+.2,db=-2,df=-.34,m=32;
 LB(c-hw,c-ww/2,db,df,zb,zt,m,'flr');LB(c+ww/2,c+hw,db,df,zb,zt,m,'flr');LB(c-ww/2,c+ww/2,db,df,zh,zt,m,'fb');LB(c-ww/2,c+ww/2,db,df,zb,zs,m,'ft');
 const S=WSEED=WSEED%397+1,g=df-.2;Qd([M(c-ww/2,g,zs),M(c+ww/2,g,zs),M(c+ww/2,g,zh),M(c-ww/2,g,zh)],kind,[[S+.02,0],[S+.98,0],[S+.98,1],[S+.02,1]]);
 LB(c-.03,c+.03,g,g+.05,zs,zh,49,'flr');LB(c-ww/2,c+ww/2,g,g+.05,zs,zs+.07,49,'ft');
 LB(c-hw-.08,c+hw+.08,db,df+.1,zt,zt+.08,36,'ftblr');if(cap===2)pediment(c,hw+.02,zt+.08,2,.12,36);else if(cap===3)pediment(c,hw+.02,zt+.08,3,.12,36);else LB(c-hw,c+hw,db,df+.04,zt+.08,zt+.16,36,'ftlr')}
// fabric awning over a shopfront
function awning(u0,u1,zt,dep,drop,col){paint(col,()=>{LS(u0,u1,.04,zt,dep,zt-drop,42);LB(u0,u1,dep-.01,dep,zt-drop-.24,zt-drop,42,'fk');
 for(const u of [u0,u1]){tri([M(u,.04,zt),M(u,dep,zt-drop),M(u,.04,zt-drop)],42,[[0,TV],[1,TV],[0,TV]]);LB(u-.015,u+.015,.04,dep,zt-drop-.03,zt-drop,37,'fblr')}})}

// ---------- the facade kit ----------
// One call builds a whole front: a rusticated ground floor with shopfronts or doors, four floors of tall windows with surrounds,
// balconies and railings, the main cornice, and a slate mansard with dormers and chimney stacks. Everything stands out from or
// sinks into the wall as real geometry. Options vary the bay count, heights, stone, balcony floors, pediments and which windows are lit.
function building(fr,o){F=fr;TV=200*(o.tint||0);const U0=o.u0||0,W=o.w||F.len-U0,n=o.bays,e=o.e||.55,bw=(W-2*e)/n,ST=31,TR=32,RU=33,g=o.g||4.5,fh=o.fh||[3.5,3.3,3.2,3.0],ww=o.ww||1.25,r=rng(o.seed||1);
 const zf=[g];for(const h of fh)zf.push(zf[zf.length-1]+h);const zc=zf[4],U1=U0+W,uc=i=>U0+e+bw*(i+.5),balc=o.balc||'cjjc',iron=o.iron||0,gf=o.gf||[],zo=g-1.25;
 const lit=o.lit||((i,f)=>{const v=r();return v<.2?39:v<.4?51:40}),ped=o.ped||((i,f)=>f===0?1:0),top0=balc[0]==='c'?.5:.25;
 // ground floor
 LW(U0,U0+e,KZ,g,RU,0,top0,.25);LW(U1-e,U1,KZ,g,RU,0,top0,.25);LB(U0,U0+e,0,.06,KZ,KZ+.55,45,'ftr');LB(U1-e,U1,0,.06,KZ,KZ+.55,45,'ftl');
 for(let i=0;i<n;i++){const c=uc(i),a=c-bw/2,b=c+bw/2,s=gf[i]||{t:'wall'};
  if(s.t==='wall'){LW(a,b,KZ,g,RU,0,top0,.25);LB(a,b,0,.06,KZ,KZ+.55,45,'ft')}
  else if(s.t==='grand')grand(c,a,b,g,top0);
  else if(s.t==='shop'){const p=.3,u0=a+p,u1=b-p,D=.42,zr=KZ+(s.door?.02:.55),cs=F.cuts(u0,u1),v=s.v||0;
   LW(a,u0,KZ,g,RU,0,top0,.25);LW(u1,b,KZ,g,RU,0,top0,.25);LW(u0,u1,zo,g,RU,0,top0);LB(a,u0,0,.06,KZ,KZ+.55,45,'ftr');LB(u1,b,0,.06,KZ,KZ+.55,45,'ftl');
   Qd([M(u0,0,KZ),M(u0,-D,KZ),M(u0,-D,zo),M(u0,0,zo)],RU,[[0,KZ+TV],[D,KZ+TV],[D,zo+TV],[0,zo+TV]],[.1,.3,.3,.1]);Qd([M(u1,-D,KZ),M(u1,0,KZ),M(u1,0,zo),M(u1,-D,zo)],RU,[[D,KZ+TV],[0,KZ+TV],[0,zo+TV],[D,zo+TV]],[.3,.1,.1,.3]);
   LB(u0,u1,-D,0,zo,zo+.02,RU,'b');
   for(let j=0;j<cs.length-1;j++){const ta=v+.02+.96*(cs[j]-u0)/(u1-u0),tb=v+.02+.96*(cs[j+1]-u0)/(u1-u0);Qd([M(cs[j],-D+.05,zr),M(cs[j+1],-D+.05,zr),M(cs[j+1],-D+.05,zo),M(cs[j],-D+.05,zo)],41,[[ta,zr-KZ],[tb,zr-KZ],[tb,zo-KZ],[ta,zo-KZ]])}
   paint(s.col||0,()=>{if(!s.door)LB(u0,u1,-D,-D+.13,KZ,zr,46,'ft');LB(u0,u0+.08,-D,-D+.13,zr,zo,46,'fr');LB(u1-.08,u1,-D,-D+.13,zr,zo,46,'fl');LB(u0,u1,-D,-D+.13,zo-.09,zo,46,'fb');LB(u0,u1,-D,-D+.11,zo-.66,zo-.6,46,'ftb');
    if(s.door){for(const q of [-.52,.46])LB(c+q,c+q+.06,-D,-D+.12,zr,zo-.66,46,'flr');LB(c-.46,c+.46,-D,-D+.1,zr,zr+.24,46,'ft')}else if(s.bars)for(let q=1;q<s.bars;q++){const u=u0+(u1-u0)*q/s.bars;LB(u-.025,u+.025,-D,-D+.11,zr,zo-.66,46,'flr')}});
   if(s.door)LB(c+.3,c+.34,-D+.1,-D+.16,KZ+.95,KZ+1.4,5,'ftblr')}
  else if(s.t==='door'){const hw=.9,u0=c-hw,u1=c+hw,D=.5,zd=zo-.1,zl=KZ+.1;
   LW(a,u0,KZ,g,RU,0,top0,.25);LW(u1,b,KZ,g,RU,0,top0,.25);LW(u0,u1,zd,g,RU,0,top0);LB(a,u0,0,.06,KZ,KZ+.55,45,'ftr');LB(u1,b,0,.06,KZ,KZ+.55,45,'ftl');
   Qd([M(u0,0,KZ),M(u0,-D,KZ),M(u0,-D,zd),M(u0,0,zd)],TR,[[0,KZ+TV],[D,KZ+TV],[D,zd+TV],[0,zd+TV]],[.1,.4,.4,.1]);Qd([M(u1,-D,KZ),M(u1,0,KZ),M(u1,0,zd),M(u1,-D,zd)],TR,[[D,KZ+TV],[0,KZ+TV],[0,zd+TV],[D,zd+TV]],[.4,.1,.1,.4]);
   LB(u0,u1,-D,0,zd,zd+.02,TR,'b');LB(u0,u1,-D,.1,KZ,zl,45,'ft');
   const zt=zd-.62;paint(s.col||1,()=>{for(const q of [0,1])Qd([M(u0+hw*q,-D+.03,zl),M(u0+hw*(q+1),-D+.03,zl),M(u0+hw*(q+1),-D+.03,zt),M(u0+hw*q,-D+.03,zt)],60,[[0,TV],[1,TV],[1,3+TV],[0,3+TV]]);LB(u0,u1,-D,-D+.1,zt,zt+.07,46,'ftb')});
   Qd([M(u0,-D+.03,zt+.07),M(u1,-D+.03,zt+.07),M(u1,-D+.03,zd),M(u0,-D+.03,zd)],61,[[s.lit?1:0,0],[(s.lit?1:0)+1,0],[(s.lit?1:0)+1,1],[s.lit?1:0,1]]);
   for(const q of [-.07,.07])LB(c+q-.025,c+q+.025,-D+.03,-D+.09,zl+1.05,zl+1.1,5,'ftblr');
   LB(u0-.2,u0,0,.08,KZ+.55,zd,TR,'flr');LB(u1,u1+.2,0,.08,KZ+.55,zd,TR,'flr');LB(u0-.2,u1+.2,0,.1,zd,zd+.26,TR,'ftblr');LB(c-.13,c+.13,0,.17,zd-.04,zd+.36,TR,'ftblr');LB(u0-.3,u1+.3,0,.24,zd+.36,zd+.47,TR,'ftblr')}
  else if(s.t==='win'){const hw=ww/2,u0=c-hw,u1=c+hw,zs=KZ+1.15,zh=zo+.25;
   LW(a,u0,KZ,g,RU,0,top0,.25);LW(u1,b,KZ,g,RU,0,top0,.25);LW(u0,u1,zh,g,RU,0,top0);LW(u0,u1,KZ,zs,RU,0,0,.25);LB(a,b,0,.06,KZ,KZ+.55,45,'ft');
   opening(c,ww,zs,zh,s.k||40,RU,{seed:s.seed});LB(u0-.12,u1+.12,0,.12,zs-.1,zs,TR,'ftblr');LB(c-.12,c+.12,0,.1,zh-.02,zh+.3,TR,'ftblr');
   Qd([M(u0,.02,zs),M(u1,.02,zs),M(u1,.02,zs+1.3),M(u0,.02,zs+1.3)],38,[[64,0],[64+ww*.8,0],[64+ww*.8,1],[64,1]]);LB(u0,u1,0,.05,zs+1.3,zs+1.34,37,'ftb')}}
 if(balc[0]!=='c')LB(U0,U1,0,.12,g-.16,g,TR,'ftblr');
 // shop fasciae with their lettering, and awnings
 for(const s of o.signs||[]){const ua=uc(s.a)-bw/2+.22,ub=uc(s.b)+bw/2-.22,z0=zo+.14,z1=zo+.82,mid=(ua+ub)/2,sh=z1-z0-.12,sw=min(ub-ua-.3,sh*6.4),k=s.cell,x0=(k%2)*.5,y0=floor(k/2)*160/2048,cs=F.cuts(mid-sw/2,mid+sw/2);
  paint(s.col||0,()=>{LB(ua,ub,0,.1,z0,z1,46,'ftblr');LB(ua-.06,ub+.06,0,.22,z1,z1+.08,46,'ftblr')});
  for(let j=0;j<cs.length-1;j++){const ta=x0+.5*(cs[j]-mid+sw/2)/sw,tb=x0+.5*(cs[j+1]-mid+sw/2)/sw;Qd([M(cs[j],.105,z0+.06),M(cs[j+1],.105,z0+.06),M(cs[j+1],.105,z1-.06),M(cs[j],.105,z1-.06)],47,[[ta,y0+160/2048],[tb,y0+160/2048],[tb,y0],[ta,y0]])}
  for(let u=ua+.6;u<ub-.3;u+=1.5){LB(u-.012,u+.012,.1,.36,z1+.1,z1+.125,37,'ftblr');LB(u-.07,u+.07,.3,.42,z1+.02,z1+.1,37,'ftblr');glows.push({p:M(u,.38,z1-.05),r:.34,c:[.5,.38,.22]})}
  if(s.awn!==undefined)awning(ua+.1,ub-.1,zo+.08,s.dep||1.3,s.drop||.55,s.awn);
  if(s.light)lamp(M(mid,1.5,2.3),s.light,SHOP,null,0)}
 // upper floors
 for(let f=0;f<4;f++){const z0=zf[f],z1=zf[f+1],b=balc[f],top=f===3?.5:balc[f+1]==='c'?.45:balc[f+1]==='i'?.12:.06,zs=z0+.1,zh=z1-(f===3?.62:.82);
  LW(U0,U0+e,z0,z1,ST,0,top);LW(U1-e,U1,z0,z1,ST,0,top);
  if(o.quoin){LB(U0,U0+e-.12,0,.05,z0,z1,RU,'fr');LB(U1-e+.12,U1,0,.05,z0,z1,RU,'fl')}
  for(let i=0;i<n;i++){const c=uc(i),u0=c-ww/2,u1=c+ww/2,k=lit(i,f),kind=Array.isArray(k)?k[0]:k,pd=ped(i,f);
   LW(c-bw/2,u0,z0,z1,ST,0,top);LW(u1,c+bw/2,z0,z1,ST,0,top);LW(u0,u1,zh,z1,ST,0,top);LW(u0,u1,z0,zs,ST);
   opening(c,ww,zs,zh,kind,TR,{seed:Array.isArray(k)?k[1]:undefined});
   // surround: jambs, lintel, and according to rank a keystone, a hood on brackets, a pediment and a carved cartouche
   LB(u0-.16,u0,0,.06,zs,zh,TR,'flr');LB(u1,u1+.16,0,.06,zs,zh,TR,'flr');LB(u0-.16,u1+.16,0,.07,zh,zh+.19,TR,'ftblr');
   if(pd>=1){LB(u0-.2,u1+.2,0,.16,zh+.3,zh+.37,TR,'fblr');LB(u0-.27,u1+.27,0,.3,zh+.37,zh+.47,TR,'ftblr');consol(u0-.1,zh+.3,.42,.16,.13);consol(u1+.1,zh+.3,.42,.16,.13);LW(u0-.02,u1+.02,zh+.19,zh+.3,34,.025);if(pd>=2)pediment(c,ww/2+.27,zh+.47,pd,.26,TR)}
   else if(o.key!==0)LB(c-.1,c+.1,0,.11,zh-.03,zh+.25,TR,'ftblr');
   if(o.cart&&o.cart(i,f)){const zq=zh+(pd>=2?.52:pd?.02:.28);LB(c-.2,c+.2,.02,.2,zq,zq+.34,34,'ftblr');LB(c-.36,c-.2,.02,.12,zq+.04,zq+.24,34,'ftblr');LB(c+.2,c+.36,.02,.12,zq+.04,zq+.24,34,'ftblr')}
   if(b==='i'){const p=o.ip||.46;LB(u0-.32,u1+.32,0,p,z0-.13,z0,TR,'ftblr');LB(u0-.28,u1+.28,0,p-.05,z0-.2,z0-.13,TR,'fblr');consol(u0-.16,z0-.2,.46,p-.1,.15);consol(u1+.16,z0-.2,.46,p-.1,.15);railing(u0-.27,u1+.27,p-.06,z0,1.0,iron)}
   else if(b==='j'){LB(u0-.2,u1+.2,0,.13,z0-.02,zs,TR,'ftblr');LB(u0-.14,u0-.02,0,.1,z0-.2,z0-.02,TR,'fblr');LB(u1+.02,u1+.14,0,.1,z0-.2,z0-.02,TR,'fblr');railing(u0,u1,.03,zs,.95,iron,0)}
   else if(b==='n')LB(u0-.2,u1+.2,0,.13,z0-.02,zs,TR,'ftblr')}
  if(b==='c'){const b0=U0+.16,b1=U1-.16,p=o.bp||.82;LB(b0,b1,0,p,z0-.16,z0,TR,'ftblr');LB(b0+.04,b1-.04,0,p-.06,z0-.25,z0-.16,TR,'fblr');
   for(let i=0;i<=n;i++){const u=clamp(U0+e+bw*i,b0+.2,b1-.2);consol(u,z0-.25,f===3?.42:.62,p-.14,f===3?.16:.22)}
   if(f===3)for(let u=b0+.3;u<b1-.2;u+=.62)LB(u,u+.13,0,p-.2,z0-.36,z0-.25,TR,'fblr');
   railing(b0+.05,b1-.05,p-.07,z0,1.02,iron)}
  else if(f>0&&o.string!==0)LB(U0,U1,0,.07,z0-.14,z0-.02,TR,'ftb')}
 // main cornice
 LB(U0,U1,0,.1,zc-.56,zc-.44,TR,'ftb');for(let u=U0+.1;u<U1-.2;u+=.34)LB(u,u+.17,0,.26,zc-.36,zc-.2,TR,'fblr');LB(U0,U1,0,.14,zc-.4,zc-.2,TR,'fb');
 LB(U0-.04,U1+.04,0,.5,zc-.2,zc-.05,TR,'ftblr');LB(U0-.04,U1+.04,0,.58,zc-.05,zc+.06,TR,'ftblr');
 // mansard: lead gutter, slate slope with a dormer to each bay, zinc flat, party walls and chimney stacks
 const mh=o.mh||3.3,md=1.45;LB(U0,U1,-.3,.36,zc+.06,zc+.2,36,'ftlr');LS(U0,U1,-.2,zc+.2,-.2-md,zc+.2+mh,35);LB(U0,U1,-.32-md,-.12-md,zc+.16+mh,zc+.26+mh,36,'ftb');LS(U0,U1,-.2-md,zc+.24+mh,-7,zc+mh+1.1,36);
 for(let i=0;i<n;i++)if(!o.dorm||o.dorm(i))dormer(uc(i),zc+.2,ww*.82,o.dh||1.5,r()<(o.dlit??.18)?39:40,o.dcap||1);
 for(const u of [U0,U1]){LB(u-.14,u+.14,-7,-.1,zc+.06,zc+mh+.7,ST,'ftklr');LB(u-.17,u+.17,-7,-.06,zc+mh+.7,zc+mh+.78,TR,'ftbklr')}
 for(const [u,d0] of o.chim||[[U0+.55,-3.6],[U1-.55,-4.4]]){const zt=zc+mh+2.1+r()*.8;LB(u-.42,u+.42,d0,d0+2.3,zc+.2,zt,55,'ftklr');LB(u-.47,u+.47,d0-.05,d0+2.35,zt,zt+.1,TR,'ftbklr');
  for(let q=0;q<5;q++){const P=M(u,d0+.3+q*.42,0);cyl(P[0],P[1],zt+.1,zt+.5+.12*(q%2),.11,.085,52,7)}}
 // rainwater pipe down the party line
 if(o.pipe!==0){LB(U1-.2,U1-.09,0,.11,KZ+.2,zc-.6,36,'flr');LB(U1-.26,U1-.03,0,.2,zc-.75,zc-.56,36,'ftblr');for(let z=2.5;z<zc-1;z+=3)LB(U1-.23,U1-.06,0,.13,z,z+.05,37,'ftblr')}
 return {uc,bw,g,zf,zc,zo}}
// the Beaumont doorway: stone steps up to black double doors with brass, deep in a porch between columns, lanterns either side
function grand(c,a,b,g,top){const RU=33,TR=32,hw=1.25,D=PORCH,zl=KZ+STEPS*RISE,zo=4.3,dw=.98,zd=zl+3.02,t=TV;
 LW(a,c-hw,KZ,g,RU,0,top,.25);LW(c+hw,b,KZ,g,RU,0,top,.25);LW(c-hw,c+hw,zo,g,RU,0,top);
 Qd([M(c-hw,0,KZ),M(c-hw,-D,KZ),M(c-hw,-D,zo),M(c-hw,0,zo)],TR,[[0,KZ+t],[D,KZ+t],[D,zo+t],[0,zo+t]],[.08,.3,.4,.15]);Qd([M(c+hw,-D,KZ),M(c+hw,0,KZ),M(c+hw,0,zo),M(c+hw,-D,zo)],TR,[[D,KZ+t],[0,KZ+t],[0,zo+t],[D,zo+t]],[.3,.08,.15,.4]);
 Qd([M(c-hw,-D,zo),M(c+hw,-D,zo),M(c+hw,0,zo),M(c-hw,0,zo)],TR,[[c-hw,D+t],[c+hw,D+t],[c+hw,t],[c-hw,t]],[.5,.5,.3,.3]);
 LW(c-hw,c-dw-.1,zl,zo,TR,-D,.3);LW(c+dw+.1,c+hw,zl,zo,TR,-D,.3);
 paint(0,()=>{for(const q of [0,1])Qd([M(c-dw+dw*q,-D+.03,zl),M(c-dw+dw*(q+1),-D+.03,zl),M(c-dw+dw*(q+1),-D+.03,zd),M(c-dw+dw*q,-D+.03,zd)],60,[[0,TV],[1,TV],[1,3+TV],[0,3+TV]]);
  LB(c-dw-.1,c-dw,-D,-D+.12,zl,zo,46,'fr');LB(c+dw,c+dw+.1,-D,-D+.12,zl,zo,46,'fl');LB(c-dw,c+dw,-D,-D+.14,zd,zd+.09,46,'ftb');LB(c-.03,c+.03,-D+.03,-D+.07,zl,zd,46,'flr')});
 Qd([M(c-dw,-D+.03,zd+.09),M(c+dw,-D+.03,zd+.09),M(c+dw,-D+.03,zo),M(c-dw,-D+.03,zo)],61,[[2,0],[3,0],[3,1],[2,1]]);
 // brass: knobs, knockers, letter plate, kick plates
 for(const s of [-1,1]){const P=M(c+s*.1,-D+.1,zl+1.06);ball(P[0],P[1],P[2],.045,5,.045,8,5);LB(c+s*.1-.012,c+s*.1+.012,-D+.03,-D+.1,zl+1.048,zl+1.072,5,'ftblr');
  LB(c+s*.5-.05,c+s*.5+.05,-D+.03,-D+.075,zl+1.6,zl+1.74,5,'ftblr');LB(c+s*.5-.065,c+s*.5+.065,-D+.05,-D+.085,zl+1.5,zl+1.53,5,'ftblr');LB(c+s*.5-.38,c+s*.5+.38,-D+.03,-D+.045,zl+.04,zl+.24,5,'ftblr')}
 LB(c+.5-.13,c+.5+.13,-D+.03,-D+.045,zl+1.12,zl+1.19,5,'ftblr');
 // steps, the landing running back into the porch
 for(let k=1;k<=STEPS;k++)LB(c-1.48,c+1.48,-D,LAND+TREAD*(STEPS-k),KZ+RISE*(k-1),KZ+RISE*k,TR,'ftlr');
 // pedestals with clipped box in black planters, columns, entablature
 for(const s of [-1,1]){const u=c+s*1.76,P=M(u,.32,0);LB(u-.28,u+.28,0,1.46,KZ,KZ+1.0,TR,'ftlr');LB(u-.31,u+.31,0,1.5,KZ+1.0,KZ+1.08,TR,'ftblr');
  LB(u-.24,u+.24,.08,.56,KZ+1.08,KZ+1.2,TR,'ftblrk');cyl(P[0],P[1],KZ+1.2,3.92,.2,.17,32,12,t);LB(u-.23,u+.23,.09,.55,3.92,4.06,TR,'ftblrk');
  // a lantern on an iron standard at the head of each pedestal, and a clipped box ball in a planter beside it
  const L=M(u,1.14,0);cyl(L[0],L[1],KZ+1.08,KZ+1.2,.09,.05,37,8);cyl(L[0],L[1],KZ+1.2,2.62,.035,.028,37,6);cyl(L[0],L[1],2.62,2.7,.03,.13,37,4);cyl(L[0],L[1],2.7,3.06,.1,.15,6,4);cyl(L[0],L[1],3.06,3.13,.19,.05,37,4);cyl(L[0],L[1],3.13,3.24,.025,.02,37,4);
  lamp([L[0]+.3,L[1],2.85],2.5,WARM,{p:[L[0],L[1],2.88],r:.85});
  const up=c+s*2.6,Q=M(up,.52,0);paint(0,()=>LB(up-.25,up+.25,.27,.77,KZ,KZ+.52,46,'ftblrk'));ball(Q[0],Q[1],KZ+.52+.3,.35,50,.35)}
 LB(c-2.08,c+2.08,0,.62,4.06,4.44,TR,'ftblr');for(let u=c-2.02;u<c+1.95;u+=.3)LB(u,u+.14,0,.7,4.44,4.54,TR,'fblr');LB(c-2.18,c+2.18,0,.76,4.54,4.66,TR,'ftblr');LW(c-1.5,c+1.5,4.12,4.38,34,.625);
 const Lp=M(c,-.25,3.75);box(Lp[0]-.09,Lp[1]-.09,3.6,Lp[0]+.09,Lp[1]+.09,3.9,6);box(Lp[0]-.012,Lp[1]-.012,3.9,Lp[0]+.012,Lp[1]+.012,zo,37);box(Lp[0]-.11,Lp[1]-.11,3.9,Lp[0]+.11,Lp[1]+.11,3.93,37);lamp([Lp[0]+.35,Lp[1],3.5],2.3,WARM,{p:[Lp[0],Lp[1],3.75],r:.6});
 // the house number in brass
 Qd([M(c+2.44,.012,1.62),M(c+2.8,.012,1.62),M(c+2.8,.012,1.98),M(c+2.44,.012,1.98)],8,[[0,.75],[.125,.75],[.125,.625],[0,.625]])}

// ---------- ground ----------
box(-500,-500,-80,500,500,400,48);
pz(0,-XC-2,YS-2,XC+2,YC+2,43);
// raised pavements with a granite kerb; the street corners are rounded
function kerb(x0,y0,x1,y1){const dx=x1-x0,dy=y1-y0,l=hypot(dx,dy),nx=dy/l,ny=-dx/l;quad([x0,y0,0],[x1,y1,0],[x1,y1,KZ],[x0,y0,KZ],45);quad([x0,y0,KZ+.002],[x1,y1,KZ+.002],[x1-nx*.3,y1-ny*.3,KZ+.002],[x0-nx*.3,y0-ny*.3,KZ+.002],45)}
for(const s of [-1,1]){const x0=s*RW,x1=s*(FX+1.5);pz(KZ,min(x0,x1),YS,max(x0,x1),CS-KR,44);pz(KZ,min(s*(RW+KR),s*XC),YN-1.5,max(s*(RW+KR),s*XC),CS,44);
 s<0?kerb(x0,YS,x0,CS-KR):kerb(x0,CS-KR,x0,YS);s<0?kerb(-RW-KR,CS,-XC,CS):kerb(XC,CS,RW+KR,CS);
 const cx=s*(RW+KR),cy=CS-KR;for(let i=0;i<8;i++){const a=i/8*PI/2,b=(i+1)/8*PI/2,A=[cx-s*cos(a)*KR,cy+sin(a)*KR],B=[cx-s*cos(b)*KR,cy+sin(b)*KR];
  tri([[cx,cy,KZ],[A[0],A[1],KZ],[B[0],B[1],KZ]],44);s<0?kerb(A[0],A[1],B[0],B[1]):kerb(B[0],B[1],A[0],A[1])}}
pz(KZ,-XC,CN,XC,YC+1.5,44);kerb(-XC,CN,XC,CN);
const onRoad=(x,y)=>{const ax=abs(x);if(y>CS&&y<CN)return true;if(y>=CN||ax>RW+KR)return false;if(ax<RW)return true;return y>CS-KR&&hypot(ax-RW-KR,y-CS+KR)>KR};
// the far ends of the cross street: dark blocks with a scatter of lit windows, lost in the haze
for(const s of [-1,1]){quad([s*XC,YN-3,0],[s*XC,YC+3,0],[s*XC,YC+3,25],[s*XC,YN-3,25],62,[0,0,1,1])}

// ---------- the buildings ----------
const shops=(list,n)=>{const g=Array(n).fill(0).map(()=>({t:'wall'}));for(const [i,s] of list)g[i]=s;return g};
const S=(v,col,x={})=>({t:'shop',v,col,...x});
// west side, south to north
building(path(-FX,YS,PI/2,[[18]]),{bays:6,seed:11,tint:1,g:4.4,balc:'cjjc',iron:1,gf:shops([[0,S(4,3)],[1,S(4,3,{door:1})],[2,{t:'door',col:2}],[3,{t:'win'}],[4,S(3,4)],[5,S(3,4,{door:1})]],6),signs:[{a:0,b:1,cell:4,col:3},{a:4,b:5,cell:3,col:4}],ped:(i,f)=>f===0?1:0});
building(path(-FX,2,PI/2,[[18]]),{bays:6,seed:23,tint:0,g:4.7,fh:[3.4,3.3,3.1,3.0],balc:'cijc',iron:0,quoin:1,gf:shops([[0,S(0,1)],[1,S(0,1,{door:1})],[2,S(0,1)],[3,{t:'door',col:3,lit:1}],[4,S(2,0)],[5,S(2,0,{door:1})]],6),signs:[{a:0,b:2,cell:0,col:1,light:2.6},{a:4,b:5,cell:2,col:0,light:2.2}],ped:(i,f)=>f===0?(i===2||i===3?2:1):f===1?1:0,cart:(i,f)=>f===0&&(i===2||i===3)});
// the Beaumont house: taller floors, paler stone, every window of the piano nobile lit
const BM=building(path(-FX,20,PI/2,[[21]]),{bays:7,seed:5,tint:4,g:5,fh:[4.0,3.4,3.2,3.0],ww:1.32,balc:'cijc',iron:2,bp:.9,quoin:1,dcap:3,dh:1.6,dlit:.3,
 gf:[0,1,2].map(i=>({t:'win',k:39,seed:430+i})).concat([{t:'grand'}],[4,5,6].map(i=>({t:'win',k:39,seed:430+i}))),
 lit:(i,f)=>f===0?[39,500+i]:f===1?(i%2?[39,440+i]:40):f===2?(i===1||i===5?39:i===3?51:40):(i===2?39:40),ped:(i,f)=>f===0?(i===3?3:2):f===1?1:0,cart:(i,f)=>f===0||(f===1&&i===3)});
building(path(-FX,41,PI/2,[[13]]),{bays:4,seed:31,tint:3,g:4.5,balc:'cjjc',iron:1,gf:shops([[0,S(1,2)],[1,S(1,2,{door:1})],[2,{t:'door',col:0}],[3,{t:'win'}]],4),signs:[{a:0,b:1,cell:1,col:2,light:2.4}],ped:(i,f)=>f===0?1:0});
// the rounded corner house: one front that turns from Beaumont Street into the cross street
building(path(-FX,54,PI/2,[[YN-4.5-54],[4.5,PI/2],[XC-FX-4.5]]),{bays:15,seed:47,tint:2,g:4.6,fh:[3.5,3.3,3.2,3.0],balc:'cjjc',iron:0,
 gf:shops([[0,{t:'win'}],[1,{t:'door',col:1,lit:1}],[2,S(6,4)],[3,S(6,4,{door:1})],[4,S(2,0)],[5,S(2,0,{door:1})],[6,S(2,0)],[7,S(3,2)],[8,S(3,2,{door:1})],[9,{t:'door',col:2}],[10,S(4,3)],[11,S(4,3,{door:1})],[12,{t:'win'}],[13,S(0,1)],[14,S(0,1,{door:1})]],15),
 signs:[{a:2,b:3,cell:6,col:4,light:2.2},{a:4,b:6,cell:7,col:0,light:2.8},{a:7,b:8,cell:3,col:2},{a:10,b:11,cell:4,col:3},{a:13,b:14,cell:0,col:1}],ped:(i,f)=>f===0?(i>=4&&i<=6?3:1):f===1&&i>=4&&i<=6?1:0,cart:(i,f)=>f===0&&i===5});
// east side, north to south: the cafe corner first
const CF=building(path(XC,YN,PI,[[XC-FX-2],[2,PI/2],[YN-2-54]]),{bays:15,seed:59,tint:0,g:4.6,balc:'cjjc',iron:1,
 gf:shops([[1,S(3,2)],[2,S(3,2,{door:1})],[3,{t:'door',col:0}],[4,S(0,1)],[5,S(0,1,{door:1})],[7,S(5,3,{bars:3})],[8,S(5,3,{bars:3})],[9,S(5,3,{door:1})],[10,S(5,3,{bars:3})],[11,S(5,3,{bars:3})],[12,S(5,3,{bars:3})],[13,S(5,3,{door:1})],[14,S(5,3,{bars:3})]],15),
 signs:[{a:1,b:2,cell:3,col:2},{a:4,b:5,cell:0,col:1},{a:7,b:9,cell:5,col:3,awn:3,dep:2.3,drop:.75},{a:10,b:14,cell:5,col:3,awn:3,dep:2.5,drop:.8,light:3.2}],ped:(i,f)=>f===0?1:0});
building(path(FX,54,-PI/2,[[16]]),{bays:5,seed:67,tint:3,g:4.4,fh:[3.4,3.3,3.2,2.9],balc:'cjic',iron:0,gf:shops([[0,S(6,4)],[1,S(6,4,{door:1})],[2,{t:'door',col:2,lit:1}],[3,S(1,0)],[4,S(1,0,{door:1})]],5),signs:[{a:0,b:1,cell:8,col:4,light:2.4,awn:4,dep:1.1,drop:.5},{a:3,b:4,cell:1,col:0}],ped:(i,f)=>f===0?(i===2?2:1):0,cart:(i,f)=>f===0&&i===2});
building(path(FX,38,-PI/2,[[18]]),{bays:6,seed:71,tint:1,g:4.8,balc:'cjjc',iron:1,quoin:1,gf:shops([[0,{t:'win'}],[1,S(4,3)],[2,S(4,3,{door:1})],[3,{t:'door',col:1}],[4,S(2,2)],[5,S(2,2,{door:1})]],6),signs:[{a:1,b:2,cell:4,col:3,light:2.6},{a:4,b:5,cell:9,col:2,light:2.2}],ped:(i,f)=>f===0?(i%2?2:1):f===1?1:0});
building(path(FX,20,-PI/2,[[17]]),{bays:5,seed:83,tint:2,g:4.5,fh:[3.5,3.2,3.2,3.0],balc:'cijc',iron:0,gf:shops([[0,S(2,0)],[1,S(2,0,{door:1})],[2,{t:'door',col:3}],[3,{t:'win'}],[4,{t:'win'}]],5),signs:[{a:0,b:1,cell:2,col:0,light:2.2}],ped:(i,f)=>f===0?3:0,cart:(i,f)=>f===0&&i===2});
building(path(FX,3,-PI/2,[[19]]),{bays:6,seed:97,tint:0,g:4.6,balc:'cjjc',iron:1,gf:shops([[0,S(0,1)],[1,S(0,1,{door:1})],[2,{t:'door',col:0,lit:1}],[3,S(6,4)],[4,S(6,4,{door:1})],[5,{t:'win'}]],6),signs:[{a:0,b:1,cell:0,col:1,light:2.2},{a:3,b:4,cell:8,col:4}],ped:(i,f)=>f===0?1:0});
// the house that closes the street to the south, and the row across the cross street
building(path(FX,YS,PI,[[2*FX]]),{bays:5,seed:101,tint:3,g:4.7,balc:'cjjc',iron:0,gf:shops([[0,S(1,2)],[1,S(1,2,{door:1})],[2,{t:'door',col:1,lit:1}],[3,S(4,3)],[4,S(4,3,{door:1})]],5),signs:[{a:0,b:1,cell:1,col:2},{a:3,b:4,cell:4,col:3}],ped:(i,f)=>f===0?(i===2?3:1):0,cart:(i,f)=>f===0&&i===2});
building(path(-XC,YC,0,[[20]]),{bays:6,seed:103,tint:1,g:4.5,balc:'cjjc',iron:1,gf:shops([[1,S(2,2)],[2,S(2,2,{door:1})],[3,{t:'door',col:0}],[4,S(0,1)],[5,S(0,1,{door:1})]],6),signs:[{a:1,b:2,cell:9,col:2},{a:4,b:5,cell:0,col:1}]});
building(path(-20,YC,0,[[18]]),{bays:6,seed:107,tint:2,g:4.8,fh:[3.4,3.3,3.1,3.0],balc:'cijc',iron:0,quoin:1,gf:shops([[0,S(2,0)],[1,S(2,0,{door:1})],[2,{t:'door',col:2,lit:1}],[3,S(6,4)],[4,S(6,4)],[5,S(6,4,{door:1})]],6),signs:[{a:0,b:1,cell:7,col:0},{a:3,b:5,cell:6,col:4}],ped:(i,f)=>f===0?(i===2||i===3?2:1):f===1?1:0});
building(path(-2,YC,0,[[19]]),{bays:6,seed:109,tint:0,g:4.6,balc:'cjjc',iron:1,gf:shops([[0,S(1,2)],[1,S(1,2,{door:1})],[2,S(4,3)],[3,S(4,3,{door:1})],[4,{t:'door',col:3}],[5,{t:'win'}]],6),signs:[{a:0,b:1,cell:1,col:2,light:2.6},{a:2,b:3,cell:4,col:3}],ped:(i,f)=>f===0?1:0});
building(path(17,YC,0,[[23]]),{bays:7,seed:113,tint:3,g:4.5,balc:'cjic',iron:0,gf:shops([[0,S(3,2)],[1,S(3,2,{door:1})],[2,{t:'door',col:1}],[3,S(0,1)],[4,S(0,1,{door:1})],[5,S(2,0)],[6,S(2,0,{door:1})]],7),signs:[{a:0,b:1,cell:3,col:2},{a:3,b:4,cell:0,col:1},{a:5,b:6,cell:2,col:0}],ped:(i,f)=>f===0?(i===3?3:1):0});

// ---------- street furniture ----------
// cast-iron lamp standards with a four-sided lantern
function standard(x,y){box(x-.17,y-.17,KZ,x+.17,y+.17,KZ+.5,37);cyl(x,y,KZ+.5,KZ+.62,.15,.09,37,8);cyl(x,y,KZ+.62,4.5,.075,.05,37,8);cyl(x,y,4.5,4.62,.05,.16,37,8);
 cyl(x,y,4.62,5.12,.13,.2,6,4);cyl(x,y,5.12,5.2,.25,.06,37,4);cyl(x,y,5.2,5.34,.03,.03,37,4);box(x-.34,y-.02,4.2,x+.34,y+.02,4.24,37);
 lamp([x,y,4.75],7.5,SODIUM,{p:[x,y,4.87],r:1.25})}
for(const [x,y] of [[-5.55,5],[-5.55,22.3],[-5.55,46],[-5.55,64.5],[5.55,13],[5.55,33.5],[5.55,50.5]])standard(x,y);
// bollards at the corners and by the cafe
const bollard=(x,y)=>{cyl(x,y,KZ,KZ+.85,.07,.06,37,8);ball(x,y,KZ+.9,.075,37,.075,8,4)};
for(let i=0;i<5;i++){bollard(-5.35,66+i*1.1);bollard(5.35,55.5+i*2.4)}
// traffic signals: a post and a three-lamp head; the one facing the street shows red
const RED=pal(1,.12,.06,7),GRN=pal(.1,1,.55,7),OFF=pal(.03,.03,.035,3),BLK=pal(.02,.02,.022,1);
function signal(x,y,dy,on){cyl(x,y,KZ,3.1,.06,.05,BLK,8);box(x-.16,y-.11,3.1,x+.16,y+.11,4.05,BLK);
 [RED,OFF,GRN].forEach((m,i)=>{const z=3.86-i*.29,lit=i===on;quad([x-.1,y+dy*.115,z-.1],[x+.1,y+dy*.115,z-.1],[x+.1,y+dy*.115,z+.1],[x-.1,y+dy*.115,z+.1],lit?m:OFF);box(x-.12,y+dy*.11,z+.1,x+.12,y+dy*.3,z+.12,BLK);
  if(lit)glows.push({p:[x,y+dy*.2,z],r:.5,c:i?[.1,.8,.45]:[1,.14,.06]})})}
signal(5.5,65.2,-1,0);signal(-5.5,70.9,1,2);
// the cafe terrace: marble-topped tables and rattan chairs under the awning, a menu board, planters
function table(x,y){cyl(x,y,KZ,KZ+.03,.22,.2,37,10);cyl(x,y,KZ+.03,KZ+.7,.028,.028,37,6);cyl(x,y,KZ+.7,KZ+.73,.33,.34,59,14)}
function chair(x,y,h){const c=cos(h),s=sin(h),P=(a,b,z)=>[x+a*c+b*s,y-a*s+b*c,z],B=(a0,b0,z0,a1,b1,z1,m)=>{const p=[P(a0,b0,z0),P(a1,b0,z0),P(a1,b1,z0),P(a0,b1,z0),P(a0,b0,z1),P(a1,b0,z1),P(a1,b1,z1),P(a0,b1,z1)];for(const f of [[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]])quad(p[f[0]],p[f[1]],p[f[2]],p[f[3]],m)};
 B(-.2,-.2,KZ+.43,.2,.2,KZ+.47,58);B(-.2,-.22,KZ+.47,.2,-.18,KZ+.9,58);for(const a of [-.19,.16])for(const b of [-.2,.17])B(a,b,KZ,a+.03,b+.03,KZ+.43,37)}
for(const y of [57.2,60.3,63.4]){table(7.25,y);chair(7.25,y-.62,0);chair(7.25,y+.62,PI)}
for(const [x,y] of [[6.2,56.2],[6.2,66.4]]){box(x-.3,y-.3,KZ,x+.3,y+.3,KZ+.5,29);ball(x,y,KZ+.82,.38,50,.36)}
// string of bulbs under the awning edge
for(let y=55.6;y<67.6;y+=1.2)glows.push({p:[6.15,y,3.02],r:.26,c:[1,.75,.4]});

// ---------- cars ----------
// the 911 from the race, baked into one mesh (media/car.bin), standing at the kerb with its lamps on
{const b=Uint8Array.from(atob(DATA.car.bin),c=>c.charCodeAt(0)),nv=DATA.car.verts,ni=DATA.car.indices,p=new Int16Array(b.buffer,0,nv*3),q=new Int8Array(b.buffer,nv*6,nv*3),pl=b.subarray(nv*9,nv*10),ix=new Uint32Array(b.buffer,Math.ceil(nv*10/4)*4,ni);
 for(let i=0;i<ni;i++){const j=ix[i];G.push(CARX-p[j*3]/9000,CARY-p[j*3+1]/9000,p[j*3+2]/9000,-q[j*3]/127,-q[j*3+1]/127,q[j*3+2]/127,0,0,100+pl[j])}
 CARS.push([CARX,CARY,1.0,2.2]);lamp([CARX,CARY-3.6,.45],2.4,[1,.86,.62],null,0);
 for(const s of [-1,1]){glows.push({p:[CARX+s*.66,CARY-2.0,.66],r:.55,c:[1,.9,.7]});glows.push({p:[CARX+s*.7,CARY+2.16,.74],r:.3,c:[1,.1,.04]})}}
// other cars: lofted bodies with real wheel arches, glass and pillars. Keys run rear to front: [y, half width, belt height, roof height]
const SEDAN={k:[[-2.28,.6,.58,.58],[-2.22,.78,.86,.86],[-2.05,.86,.97,.97],[-1.45,.885,1,1],[-1.3,.885,1,1.02],[-.55,.885,.97,1.42],[0,.89,.95,1.45],[.45,.89,.94,1.41],[1.12,.88,.93,.95],[1.6,.87,.87,.87],[2.05,.84,.78,.78],[2.22,.76,.68,.68],[2.28,.58,.56,.56]],wb:1.35,ws:[.45,1.12],rs:[-1.3,-.55],bp:[-.05]},
 HATCH={k:[[-1.95,.6,.6,.6],[-1.9,.8,.9,1],[-1.82,.84,.95,1.25],[-1.5,.85,.95,1.44],[-.2,.86,.93,1.47],[.35,.86,.92,1.43],[.95,.85,.9,.93],[1.45,.83,.84,.84],[1.8,.78,.74,.74],[1.92,.7,.66,.66],[1.95,.56,.56,.56]],wb:1.22,ws:[.35,.95],rs:[-1.92,-1.5],bp:[-.3]},
 ESTATE={k:[[-2.35,.6,.6,.6],[-2.3,.82,.9,1.1],[-2.2,.86,.97,1.36],[-1.9,.88,.98,1.44],[0,.89,.95,1.46],[.5,.89,.94,1.42],[1.15,.88,.93,.95],[1.65,.87,.87,.87],[2.1,.84,.78,.78],[2.3,.74,.66,.66],[2.35,.58,.56,.56]],wb:1.38,ws:[.5,1.15],rs:[-2.32,-1.9],bp:[-.05,-1.0]};
const GLASS=pal(.012,.016,.028,5),TYRE=pal(.03,.03,.034,0),RIM=pal(.5,.5,.52,2),TRIM=pal(.02,.02,.024,1),TAIL=pal(.35,.03,.02,3),HEAD=pal(.7,.72,.7,2),HEADON=pal(1,.93,.74,7),TAILON=pal(1,.16,.07,6),PLATE=pal(.7,.7,.66,0);
function car(cx,cy,dir,T,paintId,on){const K=T.k,y0=K[0][0],y1=K[K.length-1][0],N=Math.round((y1-y0)/.085);let St=[];
 for(let i=0;i<=N;i++){const y=y0+(y1-y0)*i/N;let k=0;while(k<K.length-2&&y>K[k+1][0])k++;const A=K[k],B=K[k+1],t=clamp((y-A[0])/(B[0]-A[0]),0,1);St.push([y,mix(A[1],B[1],t),mix(A[2],B[2],t),mix(A[3],B[3],t)])}
 for(let p=0;p<3;p++)St=St.map((s,i)=>i===0||i===N?s:[s[0],...[1,2,3].map(j=>.25*St[i-1][j]+.5*s[j]+.25*St[i+1][j])]);
 const W=(x,y,z)=>[cx+dir*x,cy+dir*y,z],R=[];
 for(const [y,w,zb,zr] of St){const gh=max(0,zr-zb),k=min(1,gh/.4),wr=w-.03-.2*k,ar=max(...[T.wb,-T.wb].map(q=>{const d=abs(y-q);return d<.39?.31+sqrt(.1521-d*d):0})),zs=max(.2,ar),z5=max(zs+.06,min(.5,zb-.2)),z4=max(zb-.15,z5+.04),z3=max(zb-.07*(1-k),z4+.03),z2=max(zr-.03-.03*(1-k),z3+.02),h=[[0,max(zr,z2)+.03],[wr*.7,max(zr,z2)+.016],[wr,z2],[w-.025,z3],[w,z4],[w+.012,z5],[w-.012,zs],[w-.22,max(zs-.04,.17)]];
  const ring=[];for(let j=7;j>0;j--)ring.push(W(-h[j][0],y,h[j][1]));for(let j=0;j<8;j++)ring.push(W(h[j][0],y,h[j][1]));R.push(ring)}
 const nrm=R.map(r=>r.map(()=>[0,0,0])),fn=(a,b,c)=>cross(sub(b,a),sub(c,a));
 for(let i=0;i<N;i++)for(let j=0;j<14;j++){const n=fn(R[i][j],R[i+1][j],R[i][j+1]);for(const [a,b] of [[i,j],[i+1,j],[i+1,j+1],[i,j+1]])for(let q=0;q<3;q++)nrm[a][b][q]+=n[q]}
 const inr=(y,r)=>y>r[0]&&y<r[1];
 for(let i=0;i<N;i++){const y=(St[i][0]+St[i+1][0])/2,scr=inr(y,T.ws)||inr(y,T.rs),cab=y>T.rs[1]&&y<T.ws[0],pil=T.bp.some(b=>abs(y-b)<.07);
  for(let j=0;j<14;j++){const s=j<7?6-j:j-7,m=s<2?(scr?GLASS:paintId):s===2?(cab&&!pil?GLASS:paintId):s===6?TRIM:paintId,q=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]];for(const t of [0,1,2,0,2,3]){const [a,b]=q[t];V9(R[a][b],norm(nrm[a][b]),0,0,m)}}}
 for(const [i,sg] of [[0,-1],[N,1]]){const c=[cx,cy+dir*St[i][0],.42];for(let j=0;j<14;j++)tri([c,R[i][j],R[i][j+1]],paintId)}
 const yb=y0+.02,yf=y1-.02,wt=St[2][1],wf=St[N-2][1];
 for(const s of [-1,1]){const B=(xa,ya,za,xb,yb_,zb,m)=>{const a=W(xa,ya,za),b=W(xb,yb_,zb);box(a[0],a[1],a[2],b[0],b[1],b[2],m)};
  B(s*(wt-.34),yb-.03,.62,s*(wt-.04),yb+.1,.78,on?TAILON:TAIL);B(s*(wf-.36),yf-.1,.56,s*(wf-.06),yf+.03,.7,on?HEADON:HEAD);
  for(const q of [T.wb,-T.wb]){const p=W(s*(St[10][1]-.11),q,.31);wheel(p[0],p[1],p[2],.31,.2,s*dir,TYRE,RIM)}}
 {const a=W(-.26,yb-.035,.42),b=W(.26,yb+.05,.54);box(a[0],a[1],a[2],b[0],b[1],b[2],PLATE);const c=W(-.72,y0+.5,.17),d=W(.72,y1-.5,.62);box(c[0],c[1],c[2],d[0],d[1],d[2],TRIM)}
 CARS.push([cx,cy,.95,(y1-y0)/2]);
 if(on){lamp([cx,cy+dir*(y1+1.6),.45],2.2,[1,.9,.68],null,0);for(const s of [-1,1]){glows.push({p:[cx+s*.62,cy+dir*(y1+.06),.63],r:.6,c:[1,.92,.74]});glows.push({p:[cx+s*.64,cy+dir*(y0-.06),.7],r:.28,c:[1,.1,.04]})}}}
const NAVY=pal(.03,.045,.1,4),BLACK=pal(.018,.018,.022,4),GREEN=pal(.03,.075,.05,4),SILVER=pal(.34,.36,.38,4),WINE=pal(.12,.02,.035,4),GREY=pal(.1,.105,.12,4);
car(-3.95,11.5,-1,SEDAN,BLACK);car(-3.95,40.2,-1,ESTATE,NAVY);car(-3.95,51.5,-1,HATCH,GREY);car(-3.95,-6,-1,SEDAN,SILVER);
car(3.95,7,1,HATCH,WINE);car(3.95,19.5,1,SEDAN,GREEN);car(3.95,38.5,1,ESTATE,BLACK);car(3.95,-8,1,SEDAN,NAVY);
car(1.75,62.2,1,HATCH,BLACK,1);
const MOv=new Float32Array(moons.flatMap(m=>m.o)),MAv=new Float32Array(moons.flatMap(m=>m.a)),CARv=new Float32Array(CARS.flat());
if(lamps.length>NL)throw Error('too many lamps: '+lamps.length);
const hallCount=G.length/9,hallVao=gl.createVertexArray();gl.bindVertexArray(hallVao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(G),gl.STATIC_DRAW);
[[0,3,0],[1,3,12],[2,2,24],[3,1,32]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,36,o)});

// ---------- shaders ----------
// Out of doors: light comes from the sky (blue from above, a little from the west where the sun went down), fog goes to blue,
// and "mir" marks the upside-down pass that paints the reflection for the wet ground.
const LIGHTS=`uniform vec4 L[NL];uniform vec3 LC[NL];uniform float mir;
vec3 lights(vec3 w,vec3 N,vec3 V,float sh,out vec3 sp){vec3 d=vec3(0.);sp=vec3(0.);
 for(int i=0;i<NL;i++){vec3 l=L[i].xyz-w;float r2=dot(l,l);l*=inversesqrt(r2);float a=L[i].w/(1.+r2*.5);d+=LC[i]*a*max(dot(N,l)*.78+.22,0.);sp+=LC[i]*a*pow(max(dot(N,normalize(l+V)),0.),sh);}return d;}
vec3 ambient(vec3 N){float u=N.z*.5+.5;return mix(vec3(.15,.155,.185),vec3(.60,.69,.93),u*u*(3.-2.*u))+vec3(.09,.08,.06)*max(dot(N,vec3(-.62,.5,.6)),0.);}
vec3 fin(vec3 c){if(mir>.5)return sqrt(min(c*.25,1.));c=1.-exp(-c*1.5);return pow(c,vec3(.95));}
vec3 grade(vec3 c,vec3 w,vec3 eye){float f=1.-exp(-length(eye-w)*.007);c=mix(c,vec3(.12,.18,.32),f*.85);return fin(c);}`;
const hallPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec2 c;layout(location=3) in float d;
uniform mat4 vp;out vec3 w,n;out vec2 uv;out float sd;flat out int k;void main(){w=a;n=b;uv=c;k=int(d+.001);sd=1.-fract(d+.001);gl_Position=vp*vec4(a,1.);}`,`
in vec3 w,n;in vec2 uv;in float sd;flat in int k;uniform vec3 eye;uniform vec3 chars[7];uniform vec4 CARS[NC];uniform sampler2D decor,refl;uniform float tm;uniform vec2 res;uniform vec4 MO[NM],MA[NM];out vec4 frag;
const vec4 CP[NP]=vec4[NP](${PAL.map(c=>'vec4('+c.map(v=>v.toFixed(4)).join(',')+')').join(',')});
${LIGHTS}
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return .5*vn(p)+.25*vn(p*2.1)+.125*vn(p*4.3)+.0625*vn(p*8.7);}
float moon(vec2 p){float m=0.;for(int i=0;i<NM;i++){vec2 d=p-MO[i].xy,st=vec2(dot(d,MA[i].xy),dot(d,MA[i].zw));if(st.x>0.&&st.x<1.&&st.y>0.&&st.y<1.){vec2 g=abs(fract(st*vec2(3.,4.))-.5);m+=(1.-.75*step(.44,max(g.x,g.y)))*smoothstep(1.,.3,st.y)*smoothstep(0.,.05,st.y);}}return m;}
vec3 wood(vec2 p,vec3 c){float g=fbm(vec2(p.x*2.,p.y*36.));return c*(.6+.55*g+.09*sin(p.y*95.+g*9.));}
float panel(vec2 q,vec2 s){vec2 d=min(q-.075,s-.075-q);float e=min(d.x,d.y),bev=smoothstep(0.,.045,e);
 float tilt=d.x<d.y?(q.x<s.x*.5?.9:-.9):(q.y<s.y*.5?-1.:1.);return (1.-.55*smoothstep(.011,0.,abs(e)))*(1.+.17*step(0.,e)*(1.-bev)*tilt+.05*bev);}
// the dusk sky: deep blue overhead, paler toward the roofs, a trace of afterglow in the west, thin cloud and the first stars
vec3 sky(vec3 d){float e=max(d.z,0.);vec3 c=mix(vec3(.36,.50,.76),vec3(.055,.105,.30),pow(e,.55));
 float az=dot(normalize(d.xy+vec2(1e-5)),vec2(-.78,.62));c+=vec3(.22,.19,.13)*pow(max(az,0.),4.)*exp(-e*5.);
 vec2 cp=d.xy/(e+.35);float cl=fbm(cp*1.3+vec2(tm*.003,0.));c=mix(c,c*.74+vec3(.04,.045,.06),smoothstep(.40,.72,cl)*.6);
 vec2 sp=d.xy/(e+.05)*30.,id=floor(sp);float st=step(.992,h(id))*smoothstep(.2,0.,length(fract(sp)-.5-(vec2(h(id+7.),h(id+3.))-.5)*.5))*smoothstep(.3,.65,e);
 return c+vec3(.75,.82,1.)*st*(.4+.6*h(id+11.));}
// what glossy things mirror: sky above, the pale fronts opposite with a few lit windows, the dark wet street below
vec3 env(vec3 R){vec3 s=sky(vec3(R.xy,max(R.z,.02)));float az=atan(R.y,R.x);
 vec3 b=vec3(.15,.17,.22)+vec3(1.,.6,.24)*step(.88,h(floor(vec2(az*9.,R.z*14.))))*.8;
 return mix(vec3(.03,.035,.05),mix(b,s,smoothstep(.2,.6,R.z)),smoothstep(-.22,0.,R.z));}
// distance to the nearest bar of a wrought-iron panel. q.x counts panels, q.y is height in metres; v picks the pattern
float iron(vec2 q,float H,float v){float d;
 if(v<.5||(v>1.5&&v<2.5)){vec2 c=vec2(fract(q.x)-.5,q.y-H*.5);float r=length(c),a=atan(c.y,c.x),np=v<.5?12.:16.;
  d=min(abs(abs(c.x)-.47),abs(abs(c.y)-H*.5+.075));d=min(d,min(abs(r-.30),abs(r-.08)));
  float pt=abs(fract(a/6.2832*np)-.5)*2.,pr=clamp((r-.08)/.22,0.,1.);if(r>.08&&r<.30)d=min(d,abs(pt-.1-.82*sin(pr*3.1416))*r*(3.1416/np));
  vec2 cc=abs(c)-vec2(.375,H*.5-.19);d=min(d,abs(length(cc)-.08));if(r>.31)d=min(d,abs(abs(c.x)-.40));
  if(v>1.5)d=min(d,abs(r-.355));}
 else if(v<1.5){float x=(fract(q.x*7.)-.5)/7.;d=abs(x);d=min(d,min(abs(q.y-H*.66),abs(q.y-H*.9)));
  vec2 s=vec2((fract(q.x*3.5)-.5)/3.5,q.y-H*.78);d=min(d,abs(length(s)-.075));
  vec2 t=vec2((fract(q.x*3.5+.5)-.5)/3.5,q.y-H*.33);d=min(d,max(abs(length(t*vec2(1.,.55))-.09),abs(t.y)-.26));}
 else{d=abs(fract(q.x*8.)-.5)/8.;d=min(d,abs(q.y-H*.5));}
 return d;}
void main(){
 vec3 V=normalize(eye-w);if(k==48){frag=vec4(fin(sky(-V)),1.);return;}
 vec3 N=normalize(n);if(dot(V,N)<0.)N=-N;vec2 fw=fwidth(uv);
 float al=abs(N.x)>.5?w.y:w.x;vec3 base=vec3(.5);float gloss=0.,sh=24.,alpha=1.,envK=0.,envF=.2,wet=0.,rough=1.;vec3 emit=vec3(0.);
 // facade pieces carry metres along the wall and height (or depth) in uv, plus 200 x a variant (stone tint, paint colour)
 float tn=floor((uv.y+50.)/200.);vec2 q=vec2(uv.x,uv.y-200.*tn);
 if(k==2||k==15){float id=floor(w.x/.115),o=h(vec2(id,3.))*3.,sg=floor((w.y+o)/1.3);float e=min(fract(w.x/.115),1.-fract(w.x/.115))*.115,e2=min(fract((w.y+o)/1.3),1.-fract((w.y+o)/1.3))*1.3;
  base=wood(vec2(w.y+id*7.3,w.x),vec3(.36,.2,.10))*(.78+.4*h(vec2(id,sg)))*(.55+.45*smoothstep(0.,.004,min(e,e2)));gloss=.5;sh=70.;if(k==15)emit=vec3(1.,.66,.30)*.42*pow(uv.y,1.6)*smoothstep(0.,.3,uv.x)*smoothstep(1.,.7,uv.x);}
 else if(k==5){base=vec3(.62,.44,.16);gloss=1.1;sh=30.;envK=.25;}
 else if(k==6){emit=vec3(1.,.74,.40)*(1.5+.4*sin(w.z*40.));base=vec3(0.);}
 else if(k==8){base=texture(decor,uv).rgb;gloss=.5;sh=40.;}
 else if(k==11){emit=texture(decor,uv).rgb*1.5;base=vec3(0.);}
 else if(k==13){base=wood(abs(N.z)>.5?w.xy:vec2(w.z,al),vec3(.37,.20,.10));gloss=.22;sh=40.;}
 else if(k==16){base=vec3(.80,.77,.70);}
 else if(k==21){base=vec3(.66,.63,.58)*(.8+.3*fbm(vec2(al,w.z)*5.+w.xy*3.));gloss=.25;sh=50.;}
 else if(k==29){base=vec3(.025,.02,.02);gloss=.3;}
 else if(k>=31&&k<=34){
  // limestone: 31 coursed ashlar, 32 dressed trim, 33 banded rustication, 34 carving
  vec3 tint=tn<.5?vec3(.76,.72,.64):tn<1.5?vec3(.69,.68,.66):tn<2.5?vec3(.80,.74,.61):tn<3.5?vec3(.64,.61,.57):vec3(.86,.83,.76);
  float big=fbm(q*.33+tn*7.),fine=fbm(q*vec2(11.,15.));base=tint*(.84+.24*big)*(.93+.12*fine);
  // rain streaks and soot, heavier where the stone is sheltered
  float streak=fbm(vec2(q.x*4.,q.y*.45+tn*3.))*(.5+fbm(vec2(q.x*21.,q.y*1.1)));base*=1.-.42*smoothstep(.22,.6,streak)*(.35+1.3*(1.-sd));
  base=mix(base,base*vec3(.62,.66,.6),.5*smoothstep(.55,.75,fbm(q*vec2(1.7,.6)+31.))*smoothstep(.2,.7,1.-sd+.3*big));
  if(k==31){float cy=q.y/.43,row=floor(cy),xx=q.x/1.12+.5*mod(row,2.);float dj=min(fract(cy),1.-fract(cy))*.43,dx=min(fract(xx),1.-fract(xx))*1.12;
   base*=.93+.12*h(vec2(row,floor(xx)));base*=1.-.34*max(smoothstep(.014,.004,dj),.8*smoothstep(.011,.003,dx));base*=1.+.07*smoothstep(.03,.012,dj)*sign(fract(cy)-.5);}
  else if(k==33){float cy=q.y/.47,f=fract(cy),m=(f<.5?f:f-1.)*.47,row=floor(cy+.5),xx=q.x/1.3+.5*mod(row,2.),dx=min(fract(xx),1.-fract(xx))*1.3;
   float ch=smoothstep(.036,.026,abs(m));base*=mix(1.,m>0.?.42:1.2,ch)*(1.-.5*smoothstep(.009,.003,abs(m)));base*=1.-.25*smoothstep(.012,.004,dx);base*=.94+.1*h(vec2(row,floor(xx)));}
  else if(k==34){vec2 p=q*vec2(7.,7.);float c1=sin(p.x*2.+sin(p.y*3.)*1.5)*cos(p.y*2.2+cos(p.x*1.7)),c2=sin((p.x)*2.+sin((p.y+.3)*3.)*1.5)*cos((p.y+.3)*2.2+cos(p.x*1.7));base*=.86+.9*(c2-c1)+.12*c1;}
  gloss=.05;}
 else if(k==35){float r=floor(q.y/.2),fx=q.x/.25+.5*mod(r,2.),id=floor(fx),ey=fract(q.y/.2),ex=min(fract(fx),1.-fract(fx));
  base=vec3(.10,.115,.15)*(.7+.6*h(vec2(id,r)))*(.6+.4*smoothstep(0.,.14,ey))*(.7+.3*smoothstep(0.,.05,ex));gloss=.45;sh=50.;envK=.3;envF=.1;}
 else if(k==36){float sm=abs(fract(q.x/.6)-.5);base=vec3(.27,.31,.37)*(.82+.25*fbm(q*2.5))*(1.-.35*smoothstep(.03,.0,sm));gloss=.3;sh=30.;envK=.16;}
 else if(k==37){base=vec3(.022,.024,.028);gloss=.35;sh=30.;}
 else if(k==38){float v=floor(uv.x/64.);float d=iron(vec2(uv.x-64.*v,uv.y*.9),.9,v),aa=max(max(fw.x,fw.y*.9)*.7,1e-4),cv=smoothstep(.011+aa,.011-aa,d);
  cv=mix(cv,.4,smoothstep(.012,.05,aa));if(cv<.28)discard;alpha=cv;base=vec3(.022,.024,.028);gloss=.3;sh=30.;}
 else if(k==39){
  // a lit room behind curtains
  float s0=floor(uv.x),r1=h(vec2(s0,1.)),r2=h(vec2(s0,2.)),r3=h(vec2(s0,3.));vec2 p=vec2((fract(uv.x)-.02)/.96,uv.y);
  vec3 warm=mix(vec3(1.,.58,.19),vec3(1.,.76,.42),r1);
  vec3 room=warm*(1.05+.7*exp(-length((p-vec2(.3+.4*r2,.5))*vec2(1.8,1.3))*2.4))*(.7+.3*smoothstep(1.,.55,p.y));
  float cl=.14+.3*r2,cr=.14+.3*r3;if(r1>.7){cl=.53;cr=.53;}
  float sway=.035*(1.-p.y);float cur=max(smoothstep(cl+.015,cl-.015,p.x-sway*sin(p.y*5.+r1*9.)),smoothstep(1.-cr-.015,1.-cr+.015,p.x+sway*sin(p.y*4.+r2*9.)));
  float fold=.5+.5*sin(p.x*84.+3.*sin(p.y*2.2+r3*6.));vec3 c=mix(room,warm*vec3(1.,.80,.56)*(.46+.34*fold)*(.82+.18*p.y),cur);
  if(s0>=499.5){
   // the party: a chandelier's glitter through the gap and guests passing behind the curtains
   vec2 g=(p-vec2(.5,.84))*vec2(1.,2.);c+=vec3(1.,.9,.7)*(1.-cur)*(.9*exp(-dot(g,g)*26.)+step(.93,h(floor(p*vec2(22.,44.))))*smoothstep(.3,.05,length(g)));
   for(int i=0;i<2;i++){float fi=float(i),ph=fract(r1*7.+fi*.43+tm*(.012+.01*fi)*(fi<.5?1.:-1.)),x=ph*2.2-.6,d=length((p-vec2(x,.52+.03*fi))*vec2(1.,.42)),hd=length(p-vec2(x,.83+.03*fi));
    c*=1.-.55*max(smoothstep(.2,.13,d),smoothstep(.085,.05,hd));}}
  float bar=smoothstep(.465,.482,abs(fract(p.y*4.)-.5));c*=1.-.7*bar;emit=c*1.3;base=vec3(0.);}
 else if(k==40){
  // dark glass giving back the sky, sometimes a pale blind or sheers behind it
  float s0=floor(uv.x),r1=h(vec2(s0,1.)),r2=h(vec2(s0,5.));vec2 p=vec2((fract(uv.x)-.02)/.96,uv.y);
  vec3 R=reflect(-V,N);R.xy+=(vec2(vn(p*3.+s0),vn(p*3.+s0+9.))-.5)*.08;float fr=.25+.6*pow(1.-max(dot(V,N),0.),3.);
  vec3 inside=vec3(.018,.022,.03);
  if(r1>.5){float fold=.5+.5*sin(p.x*64.+2.*sin(p.y*3.+r2*5.)),cov=r1>.8?1.:step(.5-.34*r2,abs(p.x-.5));inside=mix(inside,vec3(.21,.24,.30)*(.72+.28*fold),cov);}
  float bar=smoothstep(.465,.482,abs(fract(p.y*4.)-.5));vec3 c=inside*(1.-fr)+env(R)*fr;emit=mix(c,vec3(.27,.30,.36),bar*.85);base=vec3(0.);gloss=.5;sh=90.;}
 else if(k==41){
  // a shop window: the room behind the glass is worked out from the view direction, so shelves and the window display shift as you pass
  float v=floor(uv.x),rv=h(vec2(v,9.));vec3 Ng=normalize(n),T=vec3(-Ng.y,Ng.x,0.),rd=-V,r=vec3(dot(rd,T),max(dot(rd,-Ng),.03),rd.z),p=vec3((fract(uv.x)-.02)/.96*3.,0.,uv.y);
  const vec3 RM=vec3(3.,4.,3.4);float tx=(r.x>0.?RM.x-p.x:-p.x)/r.x,tz=(r.z>0.?RM.z-p.z:-p.z)/r.z,ty=RM.y/r.y,t=min(min(tx,tz),ty);vec3 hp=p+r*t;
  vec3 ca=v<.5?vec3(.40,.23,.12):v<1.5?vec3(.11,.19,.15):v<2.5?vec3(.12,.07,.14):v<3.5?vec3(.80,.78,.74):v<4.5?vec3(.33,.15,.09):v<5.5?vec3(.60,.34,.14):vec3(.84,.66,.62),c;
  if(t==tz){if(r.z>0.){vec2 g=fract(hp.xy/vec2(1.,1.3))-.5;c=vec3(.8,.76,.68)*(.55+2.2*smoothstep(.17,.06,length(g)));}else c=mix(vec3(.30,.19,.11),vec3(.5,.45,.38),step(2.5,v)*step(v,3.5)+step(5.5,v))*(.7+.3*step(.5,fract(hp.x*1.5)+.0*hp.y));}
  else{vec2 s=t==ty?hp.xz:vec2(hp.y+1.7,hp.z);float row=floor(s.y/.44),fz=fract(s.y/.44),it=s.x*(v>1.5&&v<2.5?3.:v>3.5&&v<4.5?12.:8.)+h(vec2(row,v))*5.,id=floor(it),fx=fract(it),pk=h(vec2(id,row+v*3.)),hg=.5+.45*h(vec2(id,row+1.));
   vec3 item=v<.5?mix(vec3(.30,.08,.06),vec3(.08,.13,.28),pk)+vec3(.35,.28,.1)*step(.78,pk):v<1.5?vec3(.06,.07,.11)+.3*pk:v<2.5?vec3(1.5,1.3,.9)*step(.45,pk):v<4.5?vec3(.05,.13,.06)+vec3(.6,.45,.2)*smoothstep(.25,0.,abs(fx-.3))*.6:v<5.5?mix(vec3(.65,.3,.05),vec3(.16,.34,.13),pk)*1.2:mix(vec3(.95,.62,.68),vec3(.95,.9,.7),pk);
   c=mix(ca*.45,item,step(.12,fz)*step(fz,.12+.8*hg)*smoothstep(0.,.14,fx)*smoothstep(1.,.86,fx));if(fz<.1)c=ca;if(s.y>2.64)c=ca*.75;
   if(v>2.5&&v<3.5){vec2 gc=vec2(floor(s.x/1.1),floor((s.y-.9)/1.5)),gf=vec2(fract(s.x/1.1),(s.y-.9)/1.5)-.5;float pr=h(gc+v);c=ca;if(abs(gf.x)<.33&&abs(gf.y)<.36)c=(abs(gf.x)>.3||abs(gf.y)>.33)?vec3(.5,.38,.16):mix(vec3(.75,.2,.12),vec3(.1,.25,.5),pr)*(.6+.8*vn(s*5.+pr*9.));}
   if(v>4.5&&v<5.5&&t==ty&&abs(s.x-1.5)<.9&&s.y>1.2&&s.y<2.5)c=vec3(.5,.52,.5)*(.7+.5*vn(s*4.));}
  c*=(1.3-.16*hp.y)*(.7+.45*smoothstep(0.,2.6,hp.z));
  // things standing in the window half a metre in
  float t2=.5/r.y;if(t2<t){vec3 q2=p+r*t2;float cx=floor(q2.x/.75),fx2=(fract(q2.x/.75)-.5)*.75,hh=.35+.95*h(vec2(cx,v+2.)),wd=.1+.13*h(vec2(cx,v+5.));
   float m=max(step(abs(fx2),wd)*step(q2.z,.62+hh)*step(.6,q2.z),step(abs(fx2),.31)*step(q2.z,.62));if(v>.5&&v<1.5)m=max(m,step(length(vec2(fx2,q2.z-.62-hh-.12)),.1));
   c=mix(c,mix(ca*.3,vec3(.95,.82,.6),.2+.6*h(vec2(cx,v)))*(.45+.6*smoothstep(.3,1.7,q2.z)),m);}
  vec3 R=reflect(-V,N);float fr=.06+.5*pow(1.-max(dot(V,N),0.),4.);emit=c*mix(vec3(1.,.72,.40),vec3(1.,.86,.62),rv)*1.55*(1.-fr)+env(R)*fr;base=vec3(0.);gloss=.5;sh=120.;}
 else if(k==42){
  // awning canvas
  vec3 c=tn<2.5?vec3(.05,.09,.07):tn<3.5?vec3(.42,.045,.05):vec3(.62,.58,.46);if(tn>3.5)c=mix(c,vec3(.10,.2,.14),step(.5,fract(q.x*2.5)));
  base=c*(.8+.3*fbm(q*vec2(3.,9.)))*(.9+.1*sin(q.x*60.));gloss=.1;}
 else if(k==43||k==44||k==45){if(mir>.5)discard;
  if(k==43){float ag=vn(w.xy*60.),bg=fbm(w.xy*.55);base=vec3(.05,.052,.058)*(.65+.7*ag)*(.8+.4*bg);
   base*=1.-.3*smoothstep(.05,.02,abs(fract(w.y/7.3+.3*vn(w.xx*.3))-.5))-.25*smoothstep(.03,.01,abs(abs(w.x)-1.9+.3*vn(w.yy*.7)));
   float wear=.45+.55*smoothstep(.25,.65,fbm(w.xy*2.7));
   float zeb=step(66.2,w.y)*step(w.y,69.4)*step(abs(w.x),4.7)*step(.5,fract(w.x/1.1+.25))+step(abs(abs(w.x)-8.3),1.6)*step(${(CS+.5).toFixed(1)},w.y)*step(w.y,${(CN-.5).toFixed(1)})*step(.5,fract(w.y/1.1+.1));
   zeb+=step(64.9,w.y)*step(w.y,65.25)*step(.2,w.x)*step(w.x,4.7);
   base=mix(base,vec3(.50,.50,.47)*wear,min(zeb,1.)*(.55+.45*wear));
   float mh=length(w.xy-vec2(-1.3,36.5)),mh2=length(w.xy-vec2(2.1,17.2)),mm=min(mh,mh2);if(mm<.36)base=vec3(.06,.055,.05)*(.6+.8*step(.5,fract(mm*14.))*step(.4,fract(atan(w.y-36.5,w.x+1.3)*2.5)));
   float pud=smoothstep(.50,.60,fbm(w.xy*.42+3.7)+.22*smoothstep(${(RW-1.6).toFixed(1)},${(RW-.1).toFixed(1)},abs(w.x))*step(w.y,${(CS-KR).toFixed(1)}));rough=mix(.85,.06,pud);wet=1.;gloss=.25;sh=60.;}
  else if(k==44){vec2 s=w.y>${(CS-.05).toFixed(2)}?w.yx/vec2(.6,.9):w.xy/vec2(.6,.9);s.y+=.5*mod(floor(s.x),2.);vec2 id=floor(s),f=fract(s);float e=min(min(f.x,1.-f.x)*.6,min(f.y,1.-f.y)*.9);
   base=vec3(.27,.27,.285)*(.78+.34*h(id))*(.88+.2*fbm(w.xy*5.));base*=.5+.5*smoothstep(0.,.014,e);
   float pud=smoothstep(.48,.62,fbm(w.xy*.6+9.)+.2*h(id+3.)-.08);rough=mix(.7,.08,pud);wet=.8;gloss=.2;sh=50.;}
  else{base=vec3(.30,.30,.32)*(.75+.4*vn(w.xy*45.))*(1.-.4*smoothstep(.02,.006,abs(fract((w.x+w.y)/1.1)-.5)*1.1));rough=.6;wet=.5;gloss=.2;}}
 else if(k==46||k==60){
  // gloss paint on doors and shopfronts; 60 is a panelled door leaf
  base=tn<.5?vec3(.022,.022,.026):tn<1.5?vec3(.025,.085,.06):tn<2.5?vec3(.03,.05,.12):tn<3.5?vec3(.20,.03,.035):vec3(.10,.13,.14);
  if(k==60){vec2 s=vec2(1.,1.);base*=panel(fract(q),s)*(.92+.16*fbm(q*vec2(30.,3.)));}gloss=.7;sh=60.;envK=.22;envF=.15;}
 else if(k==47){vec3 t=texture(decor,uv).rgb;base=t;emit=t*.42*smoothstep(.25,.6,max(t.r,t.g));gloss=.15;}
 else if(k==49){base=vec3(.66,.67,.66);gloss=.2;}
 else if(k==50){float lf=vn(w.xy*26.+w.z*31.)*vn(w.xz*37.+w.y*17.);base=vec3(.035,.085,.04)*(.5+2.2*lf);}
 else if(k==51){vec2 p=vec2((fract(uv.x)-.02)/.96,uv.y);float lx=abs(fract(p.x*2.)-.5),sl=fract(p.y*30.);
  base=vec3(.60,.62,.62)*(.62+.38*smoothstep(0.,.55,sl))*(.75+.25*smoothstep(.43,.4,lx))*(1.-.5*smoothstep(.49,.5,lx));}
 else if(k==52){base=vec3(.42,.20,.12)*(.8+.3*vn(w.xy*30.+w.z*9.));}
 else if(k==55){float r=floor(q.y/.075),fx=q.x/.22+.5*mod(r,2.);base=vec3(.40,.36,.31)*(.8+.3*h(vec2(floor(fx),r)))*(.7+.3*smoothstep(0.,.1,min(fract(q.y/.075),fract(fx))));base*=.75+.3*fbm(q*.8);}
 else if(k==58){vec2 g=fract(vec2(al,w.z)*42.);base=vec3(.50,.36,.2)*(.6+.5*step(.5,g.x)*step(.5,g.y)+.3*step(g.x,.5)*step(g.y,.5));}
 else if(k==59){base=vec3(.72,.71,.68)*(.85+.2*fbm(w.xy*9.));gloss=.6;sh=80.;envK=.2;}
 else if(k==61){
  // fanlight over a door: 0 dark, 1 a hall light left on, 2 the Beaumont hall blazing
  float lv=floor(uv.x);vec2 p=vec2(fract(uv.x)-.5,uv.y);float a=atan(p.y,p.x),r=length(p*vec2(1.,.62)),bar=max(smoothstep(.035,.02,abs(fract(a/3.1416*7.)-.5)*r*.45),smoothstep(.02,.008,abs(r-.2)));
  vec3 lit=vec3(1.,.74,.40)*(lv>1.5?1.5:.75)*(1.1-r);emit=lv<.5?env(reflect(-V,N))*.5+vec3(.01):lit;emit*=1.-.85*bar;base=vec3(0.);gloss=.4;}
 else if(k==62){vec2 p=vec2(w.y,w.z);vec2 c=vec2(floor(p.x/3.),floor((p.y-4.6)/3.2)),f=vec2(fract(p.x/3.),fract((p.y-4.6)/3.2));
  base=vec3(.42,.42,.42)*(.8+.2*fbm(p*.3));float wn=step(.3,f.x)*step(f.x,.7)*step(.12,f.y)*step(f.y,.8)*step(4.6,p.y)*step(p.y,17.2);
  base=mix(base,vec3(.05,.06,.08),wn);emit=vec3(1.,.66,.28)*wn*step(.78,h(c))*1.1;if(p.y>17.6)base=vec3(.08,.09,.12);}
 else if(k>=100){vec4 cp=CP[k-100];int ck=int(cp.a+.5);base=cp.rgb;
  if(ck==4){gloss=.9;sh=140.;envK=.6;envF=.1;}else if(ck==5){gloss=1.;sh=200.;envK=.95;envF=.22;}else if(ck==2){gloss=.8;sh=60.;envK=.55;envF=.5;}else if(ck==3){gloss=.34;sh=30.;envK=.1;}else if(ck==1){gloss=.24;}
  else if(ck==6){emit=base*1.25+vec3(.12,.01,.01);base*=.2;}else if(ck==7){emit=base*2.4;base=vec3(0.);}}
 float ao=sd;
 if(k==43||k==44||k==45){for(int i=0;i<7;i++){float d=length(w.xy-chars[i].xy);ao*=1.-.55*smoothstep(.5,.08,d);}
  for(int i=0;i<NC;i++){vec2 dc=abs(w.xy-CARS[i].xy)-CARS[i].zw;ao*=1.-.8*smoothstep(.45,0.,length(max(dc,0.)));}}
 else if(k>=31&&k<100)ao*=.74+.26*smoothstep(0.,1.1,w.z);
 vec3 sp;vec3 d=lights(w,N,V,sh,sp);vec3 col=base*(ambient(N)+d)*ao+sp*gloss*ao+emit;
 if(envK>0.){vec3 R=reflect(-V,N);col+=env(R)*envK*(envF+(1.-envF)*pow(1.-max(dot(V,N),0.),4.))*ao;}
 if(wet>0.&&N.z>.5){
  // wet ground: mix in the upside-down picture of the street, smeared toward the viewer where the surface is rough, crisp in the puddles
  vec2 sv=gl_FragCoord.xy/res;float cz=max(V.z,0.),F=wet*mix(.07,1.,pow(1.-cz,4.))*(1.-.5*rough);
  sv+=(vec2(vn(w.xy*7.),vn(w.xy*7.+13.))-.5)*.008*(1.-cz);float jit=h(floor(w.xy*80.)+.5),len=rough*.2*(1.-cz);vec3 rc=vec3(0.);float ws=0.;
  for(int i=0;i<6;i++){float t=(float(i)+jit)/6.,wg=1.-.75*t;vec3 s=texture(refl,clamp(sv+vec2((h(w.xy*37.+float(i))-.5)*.014*rough,t*t*len),.002,.998)).rgb;rc+=s*s*4.*wg;ws+=wg;}
  col=col*(1.-.6*F)+rc/ws*F*ao;}
 frag=vec4(grade(col,w,eye),alpha);}`);
const charPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec4 b;layout(location=2) in vec2 c;layout(location=3) in uvec4 bi;layout(location=4) in vec4 bw;layout(location=5) in vec4 mt;
uniform mat4 vp,model;uniform vec4 B[57];out vec3 w,n,rest;out vec2 uv;flat out int k;
void main(){vec4 r0=vec4(0.),r1=vec4(0.),r2=vec4(0.);for(int i=0;i<4;i++){int j=int(bi[i])*3;r0+=bw[i]*B[j];r1+=bw[i]*B[j+1];r2+=bw[i]*B[j+2];}
 vec4 P=vec4(a,1.);vec3 p=vec3(dot(r0,P),dot(r1,P),dot(r2,P)),q=vec3(dot(r0.xyz,b.xyz),dot(r1.xyz,b.xyz),dot(r2.xyz,b.xyz));
 vec4 W=model*vec4(p,1.);w=W.xyz;n=mat3(model)*q;rest=a;uv=c;k=int(mt.x+.5);gl_Position=vp*W;}`,`
in vec3 w,n,rest;in vec2 uv;flat in int k;uniform vec3 eye,sweater,hair,skin,trousers,shirt;uniform sampler2D atlas;out vec4 frag;
${LIGHTS}
void main(){vec3 V=normalize(eye-w),N=normalize(n);if(dot(V,N)<0.)N=-N;vec3 base;float gloss=.04,sh=20.;
 if(k<=4){vec4 q=texture(atlas,uv);if(q.a<.4)discard;base=q.rgb;if(k==1)base*=skin;if(k==2){base*=hair;gloss=.22;sh=18.;}if(k==3){base*=.78;gloss=.25;}}
 else if(k==5)base=vec3(.62,.385,.25)*skin;
 else if(k==6)base=sweater*(.86+.14*sin(rest.x*820.));
 else if(k==7)base=shirt;else if(k==8)base=trousers;else if(k==9){base=vec3(.27,.14,.07);gloss=.35;sh=30.;}else if(k==10)base=vec3(.04,.035,.03);else {base=vec3(.6,.6,.62);gloss=.8;}
 vec3 sp;vec3 d=lights(w,N,V,sh,sp);float rim=pow(1.-max(dot(N,V),0.),3.);
 vec3 am=ambient(N);vec3 col=base*(am*.85+d*.95)+sp*gloss+base*rim*.25*(d+am*.7);frag=vec4(grade(col,w,eye),1.);}`);
const glowPr=program(`layout(location=0) in vec2 a;uniform mat4 vp;uniform vec3 pos,rt,upv;uniform float size;out vec2 q;void main(){q=a;gl_Position=vp*vec4(pos+(rt*a.x+upv*a.y)*size,1.);}`,
`in vec2 q;uniform vec3 colr;uniform float gain;out vec4 frag;void main(){float d=length(q);frag=vec4(colr*gain*(.5*exp(-d*d*5.)+.16*exp(-d*2.2))*smoothstep(1.,.6,d),1.);}`);
const glowVao=gl.createVertexArray();gl.bindVertexArray(glowVao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);

// ---------- hero mesh and animation ----------
const b64=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return a};
const info=DATA.info,bin=b64(DATA.bin),ANIM=new Float32Array(b64(DATA.anim).buffer),NB=info.bones,FS=NB*12;
const heroVao=gl.createVertexArray();gl.bindVertexArray(heroVao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,bin.subarray(0,info.verts*32),gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,32,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.BYTE,true,32,12);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,2,gl.UNSIGNED_SHORT,true,32,16);
gl.enableVertexAttribArray(3);gl.vertexAttribIPointer(3,4,gl.UNSIGNED_BYTE,32,20);gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,4,gl.UNSIGNED_BYTE,true,32,24);gl.enableVertexAttribArray(5);gl.vertexAttribPointer(5,4,gl.UNSIGNED_BYTE,false,32,28);
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(bin.slice(info.verts*32).buffer),gl.STATIC_DRAW);gl.bindVertexArray(null);
const pose=new Float32Array(FS);
function sample(name,ph,wt){if(wt<=0)return;const [s,N]=info.clips[name],f=(ph%1+1)%1*N,i=floor(f)%N,j=(i+1)%N,t=f-floor(f),a=(s+i)*FS,b=(s+j)*FS;for(let k=0;k<FS;k++)pose[k]+=wt*(ANIM[a+k]*(1-t)+ANIM[b+k]*t)}
const WALK=1.35,RUN=4.0,DW=info.dist.walk*SC,DR=info.dist.run*SC,ease=(k,dt)=>1-exp(-k*dt);
/*#npcstep.js*/
/*#steer.js*/
function makeChar(x,y,h,look_){return {x,y,z:0,h,v:0,vx:0,vy:0,roll:0,pit:0,w:[1,0,0],ph:random(),idle:random(),clip:'idle',...look_}}
// idle, walk and jog are mixed by speed; the stride is tied to the distance covered, so feet do not slide
// motion-npc-clubs: the walkers (not Eli) step with NPC.step (../people/npcstep.js) on the hero's clips: phase by distance only, fades on clip changes, own rates
function animate(c,dt){if(c!==player)return NPC.step(c,dt,{info});const v=c.v,wr=clamp((v-WALK)/(RUN-WALK),0,1),ww=v<WALK?clamp(v/(WALK*.55),0,1):1-wr,T=[1-ww-wr,ww,wr],e=ease(10,dt);
 c.ph+=dt*max(v,.35)/mix(DW,DR,wr);c.idle+=dt/info.dur[c.clip];for(let i=0;i<3;i++)c.w[i]+=(T[i]-c.w[i])*e}
function setPose(c){pose.fill(0);const s=c.w[0]+c.w[1]+c.w[2];sample(c.clip,c.idle,c.w[0]/s);sample('walk',c.ph,c.w[1]/s);sample('run',c.ph,c.w[2]/s)}
const LOOKS=[{sweater:[.022,.022,.028],hair:[1,1,1],skin:[1,1,1],trousers:[.02,.02,.025],shirt:[.92,.92,.9]},
 {sweater:[.10,.02,.03],hair:[.5,.45,.45],skin:[.8,.74,.7],trousers:[.03,.03,.035],shirt:[.9,.9,.88]},
 {sweater:[.03,.04,.09],hair:[2.3,1.9,1.25],skin:[1.06,1.03,1.02],trousers:[.03,.035,.07],shirt:[.92,.92,.9]},
 {sweater:[.05,.05,.055],hair:[.42,.42,.5],skin:[.70,.64,.60],trousers:[.04,.04,.045],shirt:[.9,.88,.84]},
 {sweater:[.07,.065,.06],hair:[1.7,.85,.55],skin:[1.1,1.06,1.08],trousers:[.05,.05,.06],shirt:[.6,.62,.7]},
 {sweater:[.04,.07,.06],hair:[.7,.62,.55],skin:[.9,.86,.84],trousers:[.06,.06,.065],shirt:[.85,.85,.82]},
 {sweater:[.09,.04,.045],hair:[1.9,1.5,.9],skin:[1.04,1,1],trousers:[.05,.05,.07],shirt:[.9,.9,.92]}];
// Eli in black tie; the doorman on the landing; two guests talking at the foot of the steps; a passer-by; two people at the cafe
const player=makeChar(START[0],START[1],START[2],LOOKS[0]);
const npcs=[{...makeChar(-FX+.12,DOORY-1.02,PI/2,LOOKS[1]),still:1,z:KZ+STEPS*RISE},
 {...makeChar(-6.5,33.4,.507,LOOKS[2]),still:1,clip:'talk',z:KZ},{...makeChar(-6.0,34.3,.507+PI,LOOKS[3]),still:1,clip:'talk',z:KZ},
 {...makeChar(6.7,22,0,LOOKS[4]),a:4,b:52,dir:1,lane:6.7,wait:0,z:KZ},
 {...makeChar(7.25,59.68,0,LOOKS[5]),still:1,clip:'sit',z:KZ},{...makeChar(7.25,60.92,PI,LOOKS[6]),still:1,clip:'sit',z:KZ}];
const chars=[player,...npcs];

// ---------- painted wall art, signs and door numbers ----------
// ---------- painted shop signs and the house number ----------
function art(heroImg){const c=document.createElement('canvas');c.width=c.height=2048;const x=c.getContext('2d');x.textAlign='center';x.textBaseline='middle';
 const serif=(px,w='bold')=>x.font=w+' '+px+'px Georgia,"Times New Roman",serif',PAINT=['#0b0b0d','#0d2a1e','#0f1a3a','#58101a','#30393c'];
 SIGNS.forEach(([big,small,col,style],i)=>{x.save();x.translate((i%2)*1024,floor(i/2)*160);x.beginPath();x.rect(0,0,1024,160);x.clip();x.fillStyle=PAINT[col];x.fillRect(0,0,1024,160);
  const g=x.createLinearGradient(0,30,0,130);g.addColorStop(0,'#f1dc9a');g.addColorStop(.5,'#c9a24a');g.addColorStop(1,'#8f6d28');x.strokeStyle='#8f6d28';x.lineWidth=3;x.strokeRect(14,14,996,132);x.fillStyle=g;
  if('letterSpacing' in x)x.letterSpacing=small?'10px':'16px';serif(small?68:82,style||'bold');x.fillText(big,512,small?64:84,930);if(small){if('letterSpacing' in x)x.letterSpacing='8px';serif(25,'normal');x.fillText(small,512,121,900)}x.restore()});
 x.save();x.translate(0,1280);const g=x.createLinearGradient(0,0,256,256);g.addColorStop(0,'#e3c66f');g.addColorStop(.5,'#a47f2e');g.addColorStop(1,'#d9b862');x.fillStyle=g;x.fillRect(0,0,256,256);x.strokeStyle='#5a3f10';x.lineWidth=6;x.strokeRect(16,16,224,224);
 if('letterSpacing' in x)x.letterSpacing='0px';x.fillStyle='#2a1a06';serif(150);x.fillText('13',128,138);x.restore();return c}
const tex=(im,rep)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,8);return t};
let atlasTex,decorTex;

// ---------- camera, input, game ----------
const keys={};let camYaw=START[2],camPitch=.1,dragging=false,state='intro',clock=0,free=null,sim=null,lastLook=-9,camD=2.9,camX=START[0],camY=START[1],camZ=0,fovK=0;
addEventListener('keydown',e=>{keys[e.code]=1;if(e.code==='KeyR'&&state==='done')reset();if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault()});addEventListener('keyup',e=>keys[e.code]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
const lookBy=(dx,dy,s)=>{camYaw+=dx*s;camPitch=clamp(camPitch+dy*s*.8,-.8,.65);lastLook=clock};
cv.addEventListener('pointerdown',e=>{dragging=true;if(state==='play'&&e.pointerType==='mouse'&&cv.requestPointerLock){const p=cv.requestPointerLock();p&&p.catch&&p.catch(()=>{})}});addEventListener('pointerup',()=>dragging=false);
addEventListener('pointermove',e=>{const lock=document.pointerLockElement===cv;if(lock||dragging)lookBy(e.movementX,e.movementY,lock?.0026:.005)});
const $=id=>document.getElementById(id);
function reset(){Object.assign(player,{x:START[0],y:START[1],z:0,h:START[2],v:0,vx:0,vy:0});camZ=0;camYaw=START[2];camPitch=.1;camX=player.x;camY=player.y;state='play';clock=0;lastLook=-9;$('end').style.opacity=0;$('fade').style.opacity=0;$('toast').style.opacity=1;setTimeout(()=>$('toast').style.opacity=0,7000)}
const angd=(a,b)=>{let d=(a-b)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};
// where the player's centre may be: the street between the house fronts, the crossing at its north end, the Beaumont steps and porch
const AREAS=[[-FX+.45,1,FX-.45,YN+.5],[-12,YN+.45,12,YC-.45],[-FX-.55,DOORY-.95,-FX+.5,DOORY+.95]],inA=(x,y)=>AREAS.some(a=>x>=a[0]&&x<=a[2]&&y>=a[1]&&y<=a[3]);
// cars, the pedestals and planters by the steps, lamp standards, the cafe tables
const BOXES=[...CARS.map(([x,y,w,l])=>[x-w-.22,y-l-.15,x+w+.22,y+l+.15]),[-FX,DOORY-2.14,-FX+1.6,DOORY-1.42],[-FX,DOORY+1.42,-FX+1.6,DOORY+2.14],[-FX,DOORY-2.95,-FX+.9,DOORY-2.14],[-FX,DOORY+2.14,-FX+.9,DOORY+2.95],
 ...[[-5.55,5],[-5.55,22.3],[-5.55,46],[-5.55,64.5],[5.55,13],[5.55,33.5],[5.55,50.5],[5.5,65.2],[-5.5,70.9]].map(([x,y])=>[x-.28,y-.28,x+.28,y+.28]),[6.75,56.2,7.75,64.4],[5.85,55.85,6.55,56.55],[5.85,66.05,6.55,66.75]];
// the road lies a kerb's height below the pavements; four steps climb to the Beaumont door
const floorZ=(x,y)=>abs(y-DOORY)<1.5&&x<-FX+LAND+TREAD*(STEPS-1)?KZ+RISE*(x<-FX+LAND?STEPS:STEPS-Math.ceil((x+FX-LAND)/TREAD)):onRoad(x,y)?0:KZ;
// walls stop only the part of a step that goes into them, so he slides along; furniture and people push him out the nearest side
function collide(c,ox,oy){if(!inA(c.x,c.y)){if(inA(c.x,oy)){c.y=oy;c.vy=0}else if(inA(ox,c.y)){c.x=ox;c.vx=0}else{c.x=ox;c.y=oy;c.vx=c.vy=0}}
 for(const [x0,y0,x1,y1] of BOXES)if(c.x>x0&&c.x<x1&&c.y>y0&&c.y<y1){const e=[c.x-x0,x1-c.x,c.y-y0,y1-c.y],i=e.indexOf(min(...e));if(i===0){c.x=x0;c.vx=min(c.vx,0)}else if(i===1){c.x=x1;c.vx=max(c.vx,0)}else if(i===2){c.y=y0;c.vy=min(c.vy,0)}else{c.y=y1;c.vy=max(c.vy,0)}}
 for(const n of npcs){const dx=c.x-n.x,dy=c.y-n.y,d=hypot(dx,dy);if(d<.5&&d>1e-4){const k=(.5-d)/d;c.x+=dx*k;c.y+=dy*k;const vn=(c.vx*dx+c.vy*dy)/d;if(vn<0){c.vx-=vn*dx/d;c.vy-=vn*dy/d}}}}
function pad(){const g=navigator.getGamepads&&[...navigator.getGamepads()].find(p=>p&&p.connected);if(!g)return null;const dz=v=>abs(v||0)<.15?0:v,b=i=>g.buttons[i]&&g.buttons[i].pressed;
 return {f:-dz(g.axes[1]),r:dz(g.axes[0]),lx:dz(g.axes[2]),ly:dz(g.axes[3]),run:!!(b(0)||b(7)||b(10)),use:!!(b(2)||b(3))}}
// fun-walks: on foot he runs unless Shift (or the pad's run button) is held, which walks. The stealth steps (a sneak past faculty) keep walking as the
// default and Shift runs, as before; a section's own code may set Sign13.gait='run'|'walk' to choose (read every frame). The key hint follows.
let gaitWas=null;
function gaitRun(held){const S=typeof window!=='undefined'&&window.Sign13,g=S&&S.gait;let id='';if(!g)try{const s=S&&S.mission&&S.mission.here&&S.mission.step();id=s?s.id:''}catch(e){}
 const runs=g?g!=='walk':!/^(sneak|service-entrance|bed|sat-home|sat-bed)$/.test(id);
 if(runs!==gaitWas){gaitWas=runs;const el=document.getElementById('keys');if(el&&/Shift (run|walk)/.test(el.textContent))el.textContent=el.textContent.replace(/Shift (run|walk)/,runs?'Shift walk':'Shift run')}
 return runs?!held:!!held}
function update(dt){clock+=dt;const p=player;
 let f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),r=(keys.KeyD?1:0)-(keys.KeyA?1:0),run=keys.ShiftLeft||keys.ShiftRight;
 const turn=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0);if(turn){camYaw+=turn*2.1*dt;lastLook=clock}
 const g=pad();if(g){f+=g.f;r+=g.r;run=run||g.run;if(g.lx||g.ly)lookBy(g.lx*dt*60,g.ly*dt*60,.045)}
 run=gaitRun(run);if(sim){f=sim.f;r=sim.r;run=sim.run}if(state!=='play')f=r=0;
 // the velocity eases toward where the stick or keys point, so starts, stops and changes of direction carry momentum
 const to=sim&&sim.to,m=to?1:min(1,hypot(f,r)),top=(run?RUN:WALK)*m,want=to?atan2(to[0]-p.x,to[1]-p.y):camYaw+atan2(r,f),v0=hypot(p.vx,p.vy),k=ease(m?(run?4.5:6.5):9,dt);
 STEER.move(p,{m,top,want,k,dt,to,ground:floorZ});   /* motion-player: ../people/steer.js (was: velocity eased straight toward the stick; he now goes the way he faces, pivots from standing, brakes into a reversal, slows for stairs) */const ox=p.x,oy=p.y;p.x+=p.vx*dt;p.y+=p.vy*dt;collide(p,ox,oy);p.v=hypot(p.vx,p.vy);p.z+=(floorZ(p.x,p.y)-p.z)*ease(14,dt);camZ+=(p.z-camZ)*ease(6,dt);
 const h0=p.h;STEER.turn(p,dt);   /* motion-player: capped, eased turn rate (was: heading chased the velocity at 11/s with no limit, 20 rad/s reversals) */
 const om=angd(p.h,h0)/max(dt,1e-4),acc=(p.v-v0)/max(dt,1e-4);p.roll+=(clamp(-om*p.v*.028,-.16,.16)-p.roll)*ease(7,dt);p.pit+=(clamp(acc*.012,-.05,.07)+.006*p.v-p.pit)*ease(6,dt);
 camX+=(p.x-camX)*ease(12,dt);camY+=(p.y-camY)*ease(12,dt);fovK+=((p.v>WALK+.4?1:0)-fovK)*ease(3,dt);
 if(m&&clock-lastLook>1.1)camYaw+=angd(p.h,camYaw)*ease(1.6,dt)*(.5+.5*cos(angd(p.h,camYaw)));
 const ct=camTarget();camD=ct.dist<camD?ct.dist:camD+(ct.dist-camD)*ease(4,dt);
 for(const n of npcs){if(n.still){n.v=0;continue}const goal=n.dir>0?n.b:n.a,th=n.dir>0?0:PI;
  // motion-npc-clubs: a walker keeps the clip's own pace, brakes to the end, turns round there by steps, and changes lane for Eli by steering along the heading, not sliding sideways
  if(n.wait>0){n.wait-=dt;n.v=0;if(n.wait<1.7)NPC.turn(n,th,dt,{cap:2.2})}
  else{const left=n.dir*(goal-n.y);n.v=max(0,n.v+clamp(min(NPC.pace(n,1,info),sqrt(2*1.4*max(0,left)))-n.v,-2.2*dt,1.2*dt));let lane=n.lane;if(abs(n.y-player.y)<2.2&&abs(lane-player.x)<.7)lane+=lane>player.x?.35:-.35;NPC.turn(n,atan2(clamp(lane,n.lane-.6,n.lane+.6)-n.x,n.dir*1.6),dt,{cap:1.4,k:3});n.x+=sin(n.h)*n.v*dt;n.y+=cos(n.h)*n.v*dt;if(left<.02){n.dir*=-1;n.wait=2.5;n.v=0}}}
 for(const c of chars)animate(c,dt);
 if(state==='play'){const dd=hypot(p.x+FX+.35,p.y-DOORY),near=dd<1.35&&p.z>KZ+.4;$('goal').textContent=near?'':'Go up to the Beaumont house \u00b7 '+dd.toFixed(0)+' m';$('prompt').style.opacity=near?1:0;
  // at the door: E goes in. With "next=<url>" in the address the scene hands over to it; otherwise it shows its own end card
  if(near&&(keys.KeyE||(g&&g.use))){state='done';$('prompt').style.opacity=0;const m=location.hash.match(/next=([^&]+)/);if(m){$('fade').style.opacity=1;setTimeout(()=>{location.href=decodeURIComponent(m[1])},1300)}else $('end').style.opacity=1}}}
// where the camera may be: between the house fronts and along the cross street
const CAM=[[-FX+.35,YS+.4,FX-.35,YN+.6],[-XC+1,YN+.4,XC-1,YC-.4]],inC=(x,y)=>CAM.some(a=>x>=a[0]&&x<=a[2]&&y>=a[1]&&y<=a[3]);
function camTarget(){const t=[camX,camY,1.52+camZ],d=[sin(camYaw)*cos(camPitch),cos(camYaw)*cos(camPitch),-sin(camPitch)];let dist=3.0;
 for(let s=.15;s<=3.01;s+=.15)if(!inC(t[0]-d[0]*s,t[1]-d[1]*s)){let a=s-.15,b=s;for(let i=0;i<5;i++){const m=(a+b)/2;inC(t[0]-d[0]*m,t[1]-d[1]*m)?a=m:b=m}dist=a;break}
 if(d[2]<-1e-4)dist=min(dist,(HT-.3-t[2])/-d[2]);if(d[2]>1e-4)dist=min(dist,(t[2]-.25-min(0,camZ))/d[2]);return {t,d,dist:max(dist,.6)}}
function camera(){if(free)return free;const {t,d,dist:far}=camTarget(),dist=min(camD,far);let o=.32*min(1,dist/2);if(!inC(t[0]-d[0]*dist+d[1]*o,t[1]-d[1]*dist-d[0]*o))o=0;const sx=d[1]*o,sy=-d[0]*o;
 return {eye:[t[0]-d[0]*dist+sx,t[1]-d[1]*dist+sy,t[2]-d[2]*dist+.12],at:[t[0]+sx,t[1]+sy,t[2]+.1],fov:.95+.07*fovK}}
// the reflection for the wet ground: the whole scene is first drawn upside down (mirrored in the road) at half size into a texture
const FLIP=new Float32Array([1,0,0,0,0,1,0,0,0,0,-1,0,0,0,0,1]),Lv=new Float32Array(NL*4),LCv=new Float32Array(NL*3),charPos=new Float32Array(21).fill(1e4);let rfb=null,rtex,rdb,rw=0,rh=0;
function mirrorTarget(w,h){if(rw===w&&rh===h)return;rw=w;rh=h;if(!rfb){rfb=gl.createFramebuffer();rtex=gl.createTexture();rdb=gl.createRenderbuffer()}
 gl.bindTexture(gl.TEXTURE_2D,rtex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const [p,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,p,v);
 gl.bindRenderbuffer(gl.RENDERBUFFER,rdb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);gl.bindFramebuffer(gl.FRAMEBUFFER,rfb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,rtex,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rdb)}
function pass(vp,eye,view,mir){gl.clearColor(.02,.02,.03,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
 const common=pr=>{gl.useProgram(pr.p);gl.uniformMatrix4fv(pr.u.vp,false,vp);gl.uniform3fv(pr.u.eye,eye);gl.uniform4fv(pr.u.L,Lv);gl.uniform3fv(pr.u.LC,LCv);gl.uniform1f(pr.u.mir,mir)};
 common(hallPr);gl.uniform3fv(hallPr.u.chars,charPos);gl.uniform4fv(hallPr.u.CARS,CARv);gl.uniform1f(hallPr.u.tm,clock);gl.uniform2f(hallPr.u.res,cv.width,cv.height);gl.uniform4fv(hallPr.u.MO,MOv);gl.uniform4fv(hallPr.u.MA,MAv);
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,mir?decorTex:rtex);gl.uniform1i(hallPr.u.refl,1);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,decorTex);gl.uniform1i(hallPr.u.decor,0);
 // the cut-out ironwork is softened with alpha-to-coverage where the canvas is multisampled
 if(!mir)gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.bindVertexArray(hallVao);gl.drawArrays(gl.TRIANGLES,0,hallCount);gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
 common(charPr);gl.bindTexture(gl.TEXTURE_2D,atlasTex);gl.uniform1i(charPr.u.atlas,0);gl.bindVertexArray(heroVao);
 for(const k of chars){if(hypot(k.x-eye[0],k.y-eye[1])<(k===player?.45:.5))continue;setPose(k);const a=PI-k.h,ca=cos(a),sa=sin(a),cr=cos(k.roll),sr=sin(k.roll),cp=cos(k.pit),sp=sin(k.pit);
  // turn to the heading, then lean into corners and with acceleration, pivoting on the floor under him
  const R=[ca*cr,sa*cr,-sr, ca*sr*sp-sa*cp,sa*sr*sp+ca*cp,cr*sp, ca*sr*cp+sa*sp,sa*sr*cp-ca*sp,cr*cp].map(v=>v*SC),ox=-1.25,oz=.238;
  gl.uniformMatrix4fv(charPr.u.model,false,new Float32Array([R[0],R[1],R[2],0,R[3],R[4],R[5],0,R[6],R[7],R[8],0,k.x+R[0]*ox+R[6]*oz,k.y+R[1]*ox+R[7]*oz,k.z+R[2]*ox+R[8]*oz,1]));gl.uniform4fv(charPr.u.B,pose);
  for(const nm of ['sweater','hair','skin','trousers','shirt'])gl.uniform3fv(charPr.u[nm],k[nm]);gl.drawElements(gl.TRIANGLES,info.indices,gl.UNSIGNED_INT,0)}
 gl.useProgram(glowPr.p);gl.uniformMatrix4fv(glowPr.u.vp,false,vp);gl.uniform3f(glowPr.u.rt,view[0],view[4],view[8]);gl.uniform3f(glowPr.u.upv,view[1],view[5],view[9]);gl.uniform1f(glowPr.u.gain,mir?.55:1);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);gl.bindVertexArray(glowVao);
 for(const g of glows){gl.uniform3fv(glowPr.u.pos,g.p);gl.uniform1f(glowPr.u.size,g.r);gl.uniform3fv(glowPr.u.colr,g.c);gl.drawArrays(gl.TRIANGLES,0,6)}
 gl.disable(gl.BLEND);gl.depthMask(true);gl.bindVertexArray(null)}
function draw(){const w=cv.clientWidth*min(devicePixelRatio||1,2)|0,hh=cv.clientHeight*min(devicePixelRatio||1,2)|0;if(testing){cv.width=1280;cv.height=720}else if(cv.width!==w||cv.height!==hh){cv.width=w;cv.height=hh}
 const c=camera(),view=look(c.eye,c.at),P=persp(c.fov,cv.width/cv.height,.2,900);
 lamps.forEach((l,i)=>{Lv.set([...l.p,l.i*(1+l.fl*(sin(clock*7+i*2.1)+.6*sin(clock*17.3+i)))],i*4);LCv.set(l.c,i*3)});chars.forEach((k,i)=>charPos.set([k.x,k.y,0],i*3));
 mirrorTarget(max(2,cv.width>>1),max(2,cv.height>>1));gl.bindFramebuffer(gl.FRAMEBUFFER,rfb);gl.viewport(0,0,rw,rh);pass(mmul(P,mmul(view,FLIP)),[c.eye[0],c.eye[1],-c.eye[2]],view,1);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);pass(mmul(P,view),c.eye,view,0)}
let last=0;function loop(t){const dt=min(.05,(t-last)/1000||0);last=t;update(dt);draw();requestAnimationFrame(loop)}
(async()=>{const im=new Image;im.src=DATA.atlas;await im.decode();atlasTex=tex(im);decorTex=tex(art(im));
 $('start').onclick=()=>{$('title').style.display='none';reset()};addEventListener('keydown',e=>{if(e.code==='Enter'&&state==='intro')$('start').onclick()});
 // test hook: place the player, run the clock, optionally use a free camera, and return a picture
 window.demo={pos:()=>[player.x,player.y,state,player.z],shot(o){keys.KeyE=o.e?1:0;Object.assign(player,{x:o.x??player.x,y:o.y??player.y,h:o.h??player.h});if(o.v!==undefined){player.vx=sin(player.h)*o.v;player.vy=cos(player.h)*o.v}
  if(o.x!==undefined){player.z=floorZ(player.x,player.y);camX=player.x;camY=player.y;camZ=player.z}camYaw=o.yaw??(o.keep?camYaw:player.h);camPitch=o.pitch??.1;free=o.cam||null;if(state!=='done'||o.x!==undefined)state='play';lastLook=o.auto?-9:1e9;$('title').style.display='none';
  sim={f:o.f??((o.v||0)>0?1:0),r:o.r??0,run:o.run??((o.v||0)>2),to:o.to};
  for(let i=0;i<(o.steps??60);i++){update(1/60);if(o.x!==undefined&&!o.move){player.x=o.x;player.y=o.y;camX=o.x;camY=o.y}}draw();return cv.toDataURL('image/jpeg',.93).split(',')[1]}};
 if(!testing)requestAnimationFrame(loop);else draw();window.ready=true})();
