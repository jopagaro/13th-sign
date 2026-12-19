'use strict';
// The 13th Sign: the Beaumont Residence, Saturday 8 PM. One file of WebGL 2, no libraries.
// The engine is the dorm demo's; the scene section is new, and every engine change is listed in README.md.
const DATA=window.DATA,testing=location.search.includes('test');
const cv=document.getElementById('scene'),gl=cv.getContext('webgl2',{antialias:true,alpha:false,stencil:true,preserveDrawingBuffer:testing});
const {sin,cos,min,max,abs,PI,hypot,atan2,exp,floor,sqrt,random}=Math;
const SC=1.088,NL=24,ND=24,NS=56,NC=16;
const clamp=(x,a,b)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
function mmul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o}
function persp(fov,asp,n,f){const t=1/Math.tan(fov/2);return new Float32Array([t/asp,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0])}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=a=>{const l=hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]};
function look(e,c){const z=norm(sub(e,c)),x=norm(cross([0,0,1],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])}
function program(v,f){const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const sh=gl.createShader(t);gl.shaderSource(sh,'#version 300 es\nprecision highp float;precision highp int;\n#define NL '+NL+'\n#define ND '+ND+'\n#define NS '+NS+'\n#define NC '+NC+'\n#define NM '+moons.length+'\n'+s);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));gl.attachShader(p,sh)}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const k=gl.getActiveUniform(p,i).name.replace('[0]','');u[k]=gl.getUniformLocation(p,k)}return {p,u}}

// ---------- layout ----------
// The Beaumont Residence. x runs east, y north (into the house), z up, metres.
// Entrance hall (y 0 to 8) with the curved brass stair on its west side, climbing clockwise round the point (SCX,SCY) to a landing that
// looks into the salon; the double-height salon (y 8.3 to 19.5) with the skyline windows on its north wall; a mirrored passage east off
// the hall to the sitting room; the dining room two steps up off the salon's east wall.
const D2R=PI/180,HC=3.0,UZ=3.3,SH=6.4,WH=3.25;
const SCX=-1.6,SCY=4.4,R0=2.2,R1=3.5,RW=3.56,RD=2.1,F0=262*D2R,F1=142*D2R,FL=250*D2R,NR=20,RISE=UZ/NR,DPH=(F0-F1)/(NR-1);
const START=[0,1.0],GOAL=[3.85,18.15];
const lamps=[],glows=[],moons=[],downs=[],shades=[],BOXES=[],mirrors=[];
const WARM=[1,.72,.42],AMBER=[1,.58,.26],CANDLE=[1,.68,.36],DUSK=[.40,.42,1];
const lamp=(p,i,c,g,fl=0,r=8)=>{lamps.push({p,i,c,fl,r});if(g)glows.push({p:g.p,r:g.r,c:g.c||c})};
const glow=(p,r,c=WARM)=>glows.push({p,r,c});
// a patch of window light on the floor: corner, the edge along the window, and the direction it is thrown
function moon(x,y,ux,uy,vx,vy){const d=ux*vy-vx*uy;moons.push({o:[x,y,0,0],a:[vy/d,-vx/d,-uy/d,ux/d]})}
let sd=20061;const rnd=()=>(sd=sd*16807%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd();
const LIT=6,ART=8,PAR=31,GLD=32,MIR=33,MIRF=34,MAR=35,SILK=36,CRP=37,BRS=38,LAQ=39,ONX=40,CRY=41,LEAF=42,SKY=43,PET=44,CER=45,BRZ=46,GLS=47,SHEER=48,SHADE=49,PAN=50,PARU=51,FLAME=52,PLAS=53,TRAV=54,PIC=55;

// ---------- geometry helpers ----------
// G is the list being filled (9 numbers a vertex: position, normal, uv, material). XF is the current placement: everything built inside place() is turned and moved.
let G=[],XF=null,FLOORZ=0;const GM=G,GF=[];
const tp=p=>XF?[XF.x+p[0]*XF.c-p[1]*XF.s,XF.y+p[0]*XF.s+p[1]*XF.c,XF.z+p[2]]:p,tn=n=>XF?[n[0]*XF.c-n[1]*XF.s,n[0]*XF.s+n[1]*XF.c,n[2]]:n;
function place(x,y,r,f,z=0){const o=XF,c=cos(r),s=sin(r);XF=o?{x:o.x+x*o.c-y*o.s,y:o.y+x*o.s+y*o.c,z:o.z+z,c:o.c*c-o.s*s,s:o.s*c+o.c*s}:{x,y,z,c,s};f();XF=o}
const into=(g,f)=>{const o=G;G=g;f();G=o};
function quad(a,b,c,d,m,uv){a=tp(a);b=tp(b);c=tp(c);d=tp(d);const n=norm(cross(sub(b,a),sub(d,a)));uv=uv||[0,0,1,1];const U=[[uv[0],uv[3]],[uv[2],uv[3]],[uv[2],uv[1]],[uv[0],uv[1]]],P=[a,b,c,d];for(const i of [0,1,2,0,2,3])G.push(...P[i],...n,...U[i],m)}
function box(xa,ya,za,xb,yb,zb,m,uv){const x0=min(xa,xb),x1=max(xa,xb),y0=min(ya,yb),y1=max(ya,yb),z0=min(za,zb),z1=max(za,zb),p=(x,y,z)=>[x,y,z];
 quad(p(x0,y0,z0),p(x1,y0,z0),p(x1,y0,z1),p(x0,y0,z1),m,uv);quad(p(x1,y1,z0),p(x0,y1,z0),p(x0,y1,z1),p(x1,y1,z1),m,uv);
 quad(p(x0,y1,z0),p(x0,y0,z0),p(x0,y0,z1),p(x0,y1,z1),m,uv);quad(p(x1,y0,z0),p(x1,y1,z0),p(x1,y1,z1),p(x1,y0,z1),m,uv);
 quad(p(x0,y0,z1),p(x1,y0,z1),p(x1,y1,z1),p(x0,y1,z1),m,uv);quad(p(x0,y1,z0),p(x1,y1,z0),p(x1,y0,z0),p(x0,y0,z0),m,uv)}
// a box in a palette material: u picks the colour, v the finish
const bx=(a,b,c,d,e,f,m,u,v=0)=>box(a,b,c,d,e,f,m,[u,v,u,v]);
const cell=i=>[(i%4)/4+.004,floor(i/4)/4+.004,(i%4+1)/4-.004,floor(i/4)/4+.246];
// upright panels: px lies in a plane of constant x and faces dir along x, py likewise for y; pictures on them read left to right for whoever faces them
function px(x,dir,y0,y1,z0,z1,m,uv){const [a,b]=dir>0?[min(y0,y1),max(y0,y1)]:[max(y0,y1),min(y0,y1)];quad([x,a,z0],[x,b,z0],[x,b,z1],[x,a,z1],m,uv)}
function py(y,dir,x0,x1,z0,z1,m,uv){const [a,b]=dir<0?[min(x0,x1),max(x0,x1)]:[max(x0,x1),min(x0,x1)];quad([a,y,z0],[b,y,z0],[b,y,z1],[a,y,z1],m,uv)}
function pz(z,x0,y0,x1,y1,m,uv){quad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],m,uv)}
// boxes placed against a wall: d is the distance out from it, t the position along it from the centre c
const onWall=(ax,pos,dir,c)=>(d0,d1,t0,t1,z0,z1,m,uv)=>{const a=pos+dir*d0,b=pos+dir*d1;ax==='x'?box(a,c+t0,z0,b,c+t1,z1,m,uv):box(c+t0,a,z0,c+t1,b,z1,m,uv)};
const out=(ax,pos,dir,c,d,z)=>ax==='x'?[pos+dir*d,c,z]:[c,pos+dir*d,z];
const panel=(ax,pos,dir,d,a0,a1,z0,z1,m,uv)=>ax==='x'?px(pos+dir*d,dir,a0,a1,z0,z1,m,uv):py(pos+dir*d,dir,a0,a1,z0,z1,m,uv);
// a smooth surface: f(u,v) gives [x,y,z,nx,ny,nz] and optionally its own uv
function grid(nu,nv,f,m,tu=0,tv=0){const P=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const q=f(i/nu,j/nv),p=tp(q);let n=tn([q[3],q[4],q[5]]);if(hypot(...n)<1e-9)n=[0,0,1];P.push([p[0],p[1],p[2],n[0],n[1],n[2],q[6]??tu,q[7]??tv,m])}
 const at=(i,j)=>P[i*(nv+1)+j];for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)for(const [a,b] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])G.push(...at(i+a,j+b))}
// a turned shape round a vertical axis: the profile is [radius,height] pairs from the bottom up
function lathe(cx,cy,pr,m,o={}){const seg=o.seg||14,a0=o.a0||0,a1=o.a1??2*PI,sn=[];for(let i=0;i<pr.length-1;i++){const dr=pr[i+1][0]-pr[i][0],dz=pr[i+1][1]-pr[i][1],l=hypot(dr,dz)||1;sn.push([dz/l,-dr/l])}
 for(let i=0;i<pr.length-1;i++){const nA=o.smooth&&i>0?[sn[i][0]+sn[i-1][0],sn[i][1]+sn[i-1][1]]:sn[i],nB=o.smooth&&i<sn.length-1?[sn[i][0]+sn[i+1][0],sn[i][1]+sn[i+1][1]]:sn[i];
  grid(seg,1,(u,v)=>{const a=a0+(a1-a0)*u,r=mix(pr[i][0],pr[i+1][0],v),z=mix(pr[i][1],pr[i+1][1],v),n=v?nB:nA;return [cx+r*cos(a),cy+r*sin(a),z,n[0]*cos(a),n[0]*sin(a),n[1]]},m,o.u||0,o.v||0)}}
// a rounded solid (superellipsoid): e near 0 is a box with soft edges, 1 an ellipsoid. rx, ry, rz tilt it.
const spw=(x,e)=>Math.sign(x)*abs(x)**e;
function blob(cx,cy,cz,sx,sy,sz,m,o={}){const e1=o.e1??1,e2=o.e2??e1,cr=cos(o.rz||0),sr=sin(o.rz||0),cxr=cos(o.rx||0),sxr=sin(o.rx||0),cyr=cos(o.ry||0),syr=sin(o.ry||0);
 const R=v=>{let [x,y,z]=v;[y,z]=[y*cxr-z*sxr,y*sxr+z*cxr];[x,z]=[x*cyr+z*syr,-x*syr+z*cyr];[x,y]=[x*cr-y*sr,x*sr+y*cr];return [x,y,z]};
 grid(o.nu||12,o.nv||8,(u,v)=>{const a=u*2*PI,b=(v-.5)*PI,ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b),p=R([sx*spw(cb,e1)*spw(ca,e2),sy*spw(cb,e1)*spw(sa,e2),sz*spw(sb,e1)]),n=R([spw(cb,2-e1)*spw(ca,2-e2)/sx,spw(cb,2-e1)*spw(sa,2-e2)/sy,spw(sb,2-e1)/sz]);return [cx+p[0],cy+p[1],cz+p[2],...n]},m,o.u||0,o.v||0)}
// a round bar along a path; r may be a function of the distance along it (0 to 1)
function tube(pts,r,m,o={}){const sides=o.sides||8,n=pts.length,fr=[];let pa=null;for(let i=0;i<n;i++){const t=norm(sub(pts[min(n-1,i+1)],pts[max(0,i-1)]));let a=pa?sub(pa,t.map(x=>x*dot(pa,t))):cross(t,abs(t[2])>.9?[1,0,0]:[0,0,1]);a=norm(a);pa=a;fr.push([a,cross(t,a)])}
 grid(n-1,sides,(u,v)=>{const i=Math.round(u*(n-1)),[a,b]=fr[i],th=v*2*PI,c=cos(th),s=sin(th),q=pts[i],R=typeof r==='function'?r(i/(n-1)):r,nn=[a[0]*c+b[0]*s,a[1]*c+b[1]*s,a[2]*c+b[2]*s];return [q[0]+nn[0]*R,q[1]+nn[1]*R,q[2]+nn[2]*R,...nn]},m,o.u||0,o.v||0)}
// curved walls and floors round the stair centre
const pol=(r,p,z)=>[SCX+r*cos(p),SCY+r*sin(p),z];
function arcwall(r,p0,p1,z0,z1,m,o={}){const seg=o.seg||max(3,Math.ceil(abs(p1-p0)/(4*D2R)));grid(seg,1,(u,v)=>{const p=mix(p0,p1,u);return [...pol(r,p,mix(z0,z1,v)),-cos(p),-sin(p),0,r*p,mix(z0,z1,v)]},m)}
function annulus(ra,rb,p0,p1,z,m){const seg=max(3,Math.ceil(abs(p1-p0)/(4*D2R)));for(let i=0;i<seg;i++){const a=mix(p0,p1,i/seg),b=mix(p0,p1,(i+1)/seg);quad(pol(ra,a,z),pol(rb,a,z),pol(rb,b,z),pol(ra,b,z),m)}}
// what a piece of furniture does to the floor: blocks the player (with a margin for his width) and darkens the floor under it
function solid(x0,y0,x1,y1,walk=0){const c=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]].map(p=>tp([p[0],p[1],0])),X=c.map(p=>p[0]),Y=c.map(p=>p[1]),a=[min(...X),min(...Y),max(...X),max(...Y)];const z=XF?XF.z:0;if(abs(z-FLOORZ)>.02&&abs(z-UZ)>.02)return;
 shades.push(a);if(!walk)BOXES.push([a[0]-.2,a[1]-.2,a[2]+.2,a[3]+.2])}

// ---------- walls, openings, mirrors, lights ----------
// a finished stretch of wall from z0 up to h: the surface, a lacquer skirting with a brass line, and a lacquer band with a brass strip under the ceiling.
// gaps are openings [from,to,height]; the wall carries on above them.
function run(ax,pos,dir,a0,a1,h,m=PAR,gaps=[],o={}){const B=onWall(ax,pos,dir,0),z0=o.z0||0;let t=a0;const segs=[];
 for(const [g0,g1,gh] of [...gaps].sort((p,q)=>p[0]-q[0])){if(g0>t)segs.push([t,g0]);if(gh<h)panel(ax,pos,dir,0,g0,g1,gh,h,m);t=g1}if(t<a1)segs.push([t,a1]);
 for(const [u,v] of segs){panel(ax,pos,dir,0,u,v,z0,h,m);if(!o.plain){B(0,.022,u,v,z0,z0+.15,LAQ);B(0,.028,u,v,z0+.15,z0+.165,BRS)}}
 if(!o.noband){B(0,.03,a0,a1,h-.24,h,LAQ);B(0,.038,a0,a1,h-.262,h-.24,BRS)}}
// the lining of an opening through a wall: lacquer jambs and head with brass edges. c0..c1 along the wall, the wall is t thick starting at pos.
function portal(ax,pos,t,c0,c1,h){const P=(u0,u1,d0,d1,z0,z1,m)=>ax==='y'?box(u0,pos+d0,z0,u1,pos+d1,z1,m):box(pos+d0,u0,z0,pos+d1,u1,z1,m);
 P(c0-.1,c0,-.05,t+.05,0,h,LAQ);P(c1,c1+.1,-.05,t+.05,0,h,LAQ);P(c0-.1,c1+.1,-.05,t+.05,h,h+.14,LAQ);
 for(const d of [-.062,t+.05]){P(c0-.012,c0+.002,d,d+.012,0,h,BRS);P(c1-.002,c1+.012,d,d+.012,0,h,BRS);P(c0,c1,d,d+.012,h-.002,h+.012,BRS)}}
// a bronze mirror on a wall. The reflecting sheet goes in its own vertex range so the scene can be drawn again in it; frame and trims are ordinary brass.
function mirror(ax,pos,dir,a0,a1,z0,z1,zone,step=.62){const g=[],off=.014;into(g,()=>panel(ax,pos,dir,off,a0,a1,z0,z1,MIR));
 const B=onWall(ax,pos,dir,0);B(0,.03,a0-.03,a1+.03,z1,z1+.03,BRS);B(0,.03,a0-.03,a1+.03,z0-.03,z0,BRS);B(0,.03,a0-.03,a0,z0,z1,BRS);B(0,.03,a1,a1+.03,z0,z1,BRS);
 const ns=max(1,Math.round((a1-a0)/step));for(let i=1;i<ns;i++){const t=a0+(a1-a0)*i/ns;B(off,.022,t-.005,t+.005,z0,z1,BRS)}
 const w=pos+dir*off,pts=[];for(let i=0;i<=4;i++)for(let j=0;j<=3;j++){const a=mix(a0,a1,i/4),z=mix(z0,z1,j/3);pts.push(ax==='x'?[w,a,z]:[a,w,z])}
 mirrors.push({g,n:ax==='x'?[dir,0,0]:[0,dir,0],d:-dir*w,zone,pts})}
// a recessed ceiling downlight: brass ring, glowing disc, and a cone of light straight down
function down(x,y,z,i=2.2){lathe(x,y,[[.05,z-.004],[.085,z-.014],[.1,z-.001]],BRS,{seg:12});lathe(x,y,[[0,z-.006],[.055,z-.006]],LIT,{seg:10});downs.push([x,y,z-.03,i]);glow([x,y,z-.03],.16)}
// a framed picture with its own brass picture light
function painting(ax,pos,dir,c,z,w,h,ci,gilt=1){const B=onWall(ax,pos,dir,c),f=.07,m=gilt?BRS:LAQ;panel(ax,pos,dir,.035,c-w/2,c+w/2,z-h/2,z+h/2,PIC,cell(ci));
 B(0,.05,-w/2-f,w/2+f,z+h/2,z+h/2+f,m);B(0,.05,-w/2-f,w/2+f,z-h/2-f,z-h/2,m);B(0,.05,-w/2-f,-w/2,z-h/2,z+h/2,m);B(0,.05,w/2,w/2+f,z-h/2,z+h/2,m);
 B(0,.16,-.008,.008,z+h/2+f+.05,z+h/2+f+.066,BRS);B(.13,.19,-w*.28,w*.28,z+h/2+f+.03,z+h/2+f+.07,BRS);glow(out(ax,pos,dir,c,.17,z+h/2+f),.22)}

// ---------- furniture ----------
// everything here is built round the origin facing +y and put in the room with place(x,y,turn,...). Silk colours: 0 peach 1 cream 2 blush 3 espresso 4 gold 5 ivory 6 black 7 champagne
function cushion(x,y,z,s,col,rz=0,rx=.3){blob(x,y,z,s,s*.34,s,SILK,{e1:.62,e2:.5,rz,rx,u:col,nu:10,nv:6})}
function sofa(len,col,cush=[],o={}){const D=o.d||.98,hl=len/2,n=max(2,Math.round((len-.44)/.78)),cw=(len-.44)/n;
 blob(0,0,.2,hl,D/2,.18,SILK,{e1:.28,e2:.22,u:col,nu:16});blob(0,-D/2+.15,.55,hl-.01,.155,.27,SILK,{e1:.42,e2:.25,u:col,nu:16});
 for(const s of [-1,1])blob(s*(hl-.12),.02,.4,.125,D/2-.02,.2,SILK,{e1:.5,e2:.3,u:col});
 for(let i=0;i<n;i++){const x=-hl+.22+cw*(i+.5);blob(x,.1,.41,cw/2-.008,D/2-.2,.075,SILK,{e1:.45,e2:.3,u:col});blob(x,-D/2+.34,.63,cw/2-.02,.105,.19,SILK,{e1:.55,e2:.4,rx:.2,u:col})}
 for(const [x,c,rz,s] of cush)cushion(x,-.04,.68,s||.22,c,rz||0);
 for(const sx of [-1,1])for(const sy of [-1,1])box(sx*(hl-.1)-.03,sy*(D/2-.1)-.03,0,sx*(hl-.1)+.03,sy*(D/2-.1)+.03,.03,BRS);solid(-hl,-D/2,hl,D/2)}
function slipper(col,cu){blob(0,0,.19,.36,.4,.18,SILK,{e1:.35,e2:.3,u:col});blob(0,.04,.4,.34,.35,.065,SILK,{e1:.5,e2:.35,u:col});blob(0,-.31,.58,.35,.12,.3,SILK,{e1:.5,e2:.35,rx:.18,u:col});if(cu!==undefined)cushion(.02,-.13,.63,.19,cu,.12);solid(-.36,-.42,.36,.4)}
// a barrel-backed club chair on tapered legs (ref 2)
function club(col){const a0=152*D2R,a1=388*D2R;lathe(0,0,[[.31,.42],[.31,.6],[.33,.76],[.37,.8],[.43,.77],[.455,.5],[.43,.2],[.34,.16]],SILK,{a0,a1,smooth:1,seg:18,u:col});
 for(const a of [a0,a1])blob(.38*cos(a),.38*sin(a),.47,.075,.075,.31,SILK,{e1:.7,u:col});blob(0,0,.25,.37,.37,.1,SILK,{e1:.5,e2:.8,u:col});blob(0,.03,.4,.31,.33,.07,SILK,{e1:.55,e2:.8,u:col});
 for(const a of [45,135,225,315]){const c=cos(a*D2R),s=sin(a*D2R);tube([[c*.27,s*.27,.17],[c*.33,s*.33,0]],t=>.024-.012*t,LAQ,{sides:5})}solid(-.44,-.44,.44,.44)}
function ottoman(col,r=.5,tuft=0){blob(0,0,.2,r,r,.19,SILK,{e1:.35,e2:.85,u:col,v:tuft,nu:16});solid(-r,-r,r,r)}
// a tufted day bed with a bolster (ref 1, foreground)
function daybed(col){blob(0,0,.15,1.0,.52,.14,SILK,{e1:.25,e2:.2,u:col,nu:16});blob(0,0,.34,.98,.5,.095,SILK,{e1:.4,e2:.22,u:col,v:1,nu:20,nv:10});blob(-.8,0,.5,.13,.44,.12,SILK,{e1:.8,e2:.5,u:col});solid(-1,-.52,1,.52)}
// the black stepped table (ref 2) and the glass table on brass-banded legs (ref 4)
function stepTable(s=.7){box(-s,-s,.37,s,s,.43,LAQ);box(-s*.8,-s*.8,.29,s*.8,s*.8,.37,LAQ);box(-s*.6,-s*.6,.21,s*.6,s*.6,.29,LAQ);box(-s*.42,-s*.42,0,s*.42,s*.42,.21,LAQ);solid(-s,-s,s,s)}
function glassTable(w,d){for(const sx of [-1,1])for(const sy of [-1,1]){const x=sx*(w/2-.04),y=sy*(d/2-.04);box(x-.028,y-.028,0,x+.028,y+.028,.4,LAQ);box(x-.033,y-.033,.1,x+.033,y+.033,.19,BRS);box(x-.033,y-.033,.35,x+.033,y+.033,.4,BRS)}
 box(-w/2,-d/2,.4,w/2,d/2,.418,GLS);box(-w/2+.05,-d/2+.05,.13,w/2-.05,d/2-.05,.142,GLS);solid(-w/2,-d/2,w/2,d/2)}
function whiteTable(w=1.3,d=.9){bx(-w/2,-d/2,.2,w/2,d/2,.3,CER,3,.9);bx(-w/2+.12,-d/2+.12,0,w/2-.12,d/2-.12,.2,CER,3,.9);solid(-w/2,-d/2,w/2,d/2)}
// a round drum (brass by default): side table, plinth, planter
function drum(r,h,m=BRS,o={}){lathe(0,0,[[0,0],[r,0],[r,h],[0,h]],m,{seg:20,...o});solid(-r,-r,r,r)}
function roundTable(r=.3,h=.52){lathe(0,0,[[0,0],[r*.55,0],[r*.55,.015],[.02,.03],[.018,h-.03],[.05,h-.012]],BRS,{seg:12});lathe(0,0,[[0,h-.012],[r,h-.012],[r,h],[0,h]],GLS,{seg:20});solid(-r,-r,r,r)}
function console_(len=2,d=.42,h=.86){box(-len/2,-d/2,h-.06,len/2,d/2,h,LAQ);box(-len/2+.02,-d/2+.02,h-.075,len/2-.02,d/2-.02,h-.06,BRS);for(const s of [-1,1]){const x=s*(len/2-.14);box(x-.03,-d/2+.04,0,x+.03,-d/2+.1,h-.075,BRS);box(x-.03,d/2-.1,0,x+.03,d/2-.04,h-.075,BRS);box(x-.03,-d/2+.04,.12,x+.03,d/2-.04,.15,BRS)}solid(-len/2,-d/2,len/2,d/2)}
// lamps
function tlamp(h=.62,i=1.5,bm=BRS,o={}){lathe(0,0,[[0,0],[.085,0],[.085,.018],[.03,.035],[.065,.12],[.08,.21],[.05,.29],[.016,.33],[.016,h*.6]],bm,{smooth:1,seg:12,u:o.u||0,v:o.v??.9});
 lathe(0,0,[[.2,h*.52],[.14,h]],SHADE,{seg:16});const p=tp([0,0,h*.8]);lamp(p,i,WARM,{p,r:.6},0,o.r||7)}
function pharm(i=1.3){lathe(0,0,[[0,0],[.13,0],[.13,.014],[.02,.03]],BRS,{seg:14});tube([[0,0,.03],[0,0,1.19]],.011,BRS,{sides:6});tube([[0,0,1.17],[0,.2,1.215],[0,.3,1.2]],.009,BRS,{sides:6});
 lathe(0,.36,[[.105,1.125],[.09,1.19],[.02,1.215],[0,1.215]],BRS,{seg:12});lathe(0,.36,[[0,1.13],[.095,1.13]],LIT,{seg:10});lamp(tp([0,.38,1.06]),i,WARM,{p:tp([0,.36,1.12]),r:.34},0,5.5);solid(-.13,-.13,.13,.13)}
function candle(h=.26,holder=1){if(holder)lathe(0,0,[[0,0],[.035,0],[.012,.02],[.02,.05],[.012,.07]],CRY,{seg:8,u:rnd()});lathe(0,0,[[.011,.06],[.011,.06+h],[0,.06+h]],CER,{seg:6,u:10,v:.2});blob(0,0,.085+h,.011,.011,.026,FLAME,{nu:6,nv:4});glow(tp([0,0,.09+h]),.15,CANDLE)}
// small things for table tops
function books(n=3){for(let i=0;i<n;i++)place(rr(-.02,.02),rr(-.02,.02),rr(-.25,.25),()=>bx(-.15,-.11,i*.032,.15,.11,i*.032+.028,CER,6+floor(rnd()*3),.3))}
function coupe(){lathe(0,0,[[0,0],[.03,0],[.004,.008],[.004,.08],[.042,.11],[.046,.125]],CRY,{seg:8,u:rnd()})}
function tray(n=5){lathe(0,0,[[0,0],[.19,0],[.2,.012],[.19,.012],[0,.008]],BRS,{seg:16});for(let i=0;i<n;i++){const a=i/n*2*PI+.3;place(cos(a)*.11,sin(a)*.11,0,coupe,.008)}}
function totem(h=.2){const pr=[[0,0],[.035,0],[.035,.01]];for(let z=.01;z<h;z+=.045){pr.push([.012,z+.004],[.03,z+.02],[.012,z+.04])}lathe(0,0,pr,BRS,{seg:10,smooth:1})}
function bowl(r=.12,u=0){lathe(0,0,[[0,0],[r*.4,0],[r,r*.5],[r*.92,r*.5],[r*.36,.012],[0,.012]],CER,{seg:14,u,v:.9})}
// dining chair with an oval back (ref 3), a gilt party chair and a music stand
function dchair(){for(const sx of [-1,1])for(const sy of [-1,1])tube([[sx*.19,sy*.19,.42],[sx*.17,sy*.17,0]],t=>.022-.011*t,CER,{sides:5,u:9,v:.4});
 blob(0,0,.44,.25,.25,.045,CER,{e1:.4,e2:.85,u:9,v:.4});blob(0,.005,.485,.225,.225,.045,SILK,{e1:.7,e2:.9,u:1});for(const s of [-1,1])tube([[s*.16,-.22,.44],[s*.15,-.27,.6]],.014,CER,{sides:5,u:9,v:.4});
 blob(0,-.29,.8,.22,.035,.255,CER,{u:9,v:.4,rx:.12,nu:16});blob(0,-.272,.8,.18,.04,.215,SILK,{u:1,rx:.12,nu:16});solid(-.25,-.3,.25,.25)}
function gilt(){for(const sx of [-1,1])for(const sy of [-1,1])tube([[sx*.18,sy*.18,sy<0?.9:.44],[sx*.19,sy*.2,0]],.012,BRS,{sides:5});box(-.2,-.2,.42,.2,.2,.45,BRS);blob(0,0,.47,.19,.19,.03,SILK,{e1:.5,u:3});
 for(const z of [.6,.75,.89])box(-.18,-.19,z,.18,-.17,z+.025,BRS);for(const x of [-.09,0,.09])box(x-.008,-.188,.6,x+.008,-.172,.9,BRS);solid(-.2,-.2,.2,.2)}
function stand(){for(let i=0;i<3;i++){const a=i/3*2*PI+.5;tube([[0,0,.3],[cos(a)*.24,sin(a)*.24,.01]],.007,LAQ,{sides:4})}tube([[0,0,.3],[0,0,1.02]],.008,LAQ,{sides:5});
 quad([-.24,.03,.98],[.24,.03,.98],[.24,-.12,1.3],[-.24,-.12,1.3],LAQ);quad([-.24,.06,.985],[.24,.06,.985],[.24,.03,.98],[-.24,.03,.98],LAQ);quad([-.21,.036,.995],[.21,.036,.995],[.21,-.108,1.285],[-.21,-.108,1.285],PIC,cell(4));solid(-.1,-.1,.1,.1,1)}

// ---------- plants ----------
function leaf(a,b,wd,u=rnd(),m=LEAF){const d=sub(b,a);let s=cross(d,[0,0,1]);if(hypot(...s)<1e-5)s=[1,0,0];s=norm(s);const q=[a[0]+d[0]*.4,a[1]+d[1]*.4,a[2]+d[2]*.4];quad(a,[q[0]+s[0]*wd,q[1]+s[1]*wd,q[2]+wd*.25],b,[q[0]-s[0]*wd,q[1]-s[1]*wd,q[2]+wd*.25],m,[u,0,u,0])}
// one arching palm frond: a stalk with leaflets down both sides that lean toward the tip and droop
function frond(b,az,len,up,droop,o={}){const n=o.n||14,wl=o.wl||.3,dx=cos(az),dy=sin(az),P=t=>[b[0]+dx*len*t*(1-.12*t),b[1]+dy*len*t*(1-.12*t),b[2]+up*t-droop*t*t],pts=[];for(let i=0;i<=8;i++)pts.push(P(i/8));tube(pts,t=>.009*(1-.7*t),LEAF,{sides:4,u:.2});
 for(let i=0;i<n;i++){const t=.2+.8*i/(n-1),p=P(t),l=wl*(.45+.75*sin(PI*min(1,t*1.1)))*rr(.85,1.1),fw=.5-.1*t;
  for(const s of [-1,1]){const lx=-dy*s*(1-fw*.3)+dx*fw,ly=dx*s*(1-fw*.3)+dy*fw;leaf(p,[p[0]+lx*l,p[1]+ly*l,p[2]-l*(.22+.4*t)],.016+.014*(1-t))}}
 const e=P(1);leaf(e,[e[0]+dx*wl*.6,e[1]+dy*wl*.6,e[2]-wl*.4],.018)}
function pot(r,h,m=BRS,o={}){lathe(0,0,[[0,0],[r*.72,0],[r,h*.86],[r*1.05,h],[r*.9,h],[r*.9,h-.03]],m,{seg:16,...o});lathe(0,0,[[0,h-.04],[r*.9,h-.04]],CER,{seg:12,u:1,v:0});solid(-r,-r,r,r)}
function palm(h,n=9,o={}){const ph=o.ph||.42;pot(o.pr||.24,ph,o.pm||BRS,o.po||{});for(let i=0;i<n;i++){const az=i/n*2*PI+rr(-.3,.3),lean=rr(.06,.3),hh=h*rr(.45,.72)*(i%3?1:.7),top=[cos(az)*lean*hh*.5,sin(az)*lean*hh*.5,ph+hh];
  tube([[cos(az)*.05,sin(az)*.05,ph-.03],[top[0]*.4,top[1]*.4,ph+hh*.5],top],.011,LEAF,{sides:4,u:.1});frond(top,az+rr(-.25,.25),h*rr(.36,.52),h*rr(.1,.2),h*rr(.2,.36),{n:o.nl||14,wl:h*.12})}}
// lady palm (ref 2): canes with fans of fingers
function fanpalm(h,n=7){pot(.23,.38,CER,{u:2,v:.6});for(let i=0;i<n;i++){const az=rr(0,2*PI),r0=rr(.03,.12),hh=h*rr(.5,1),bx_=cos(az)*r0,by=sin(az)*r0;tube([[bx_,by,.35],[bx_*1.6,by*1.6,hh]],.011,LEAF,{sides:4,u:0});
  const nf=3+floor(rnd()*3);for(let f=0;f<nf;f++){const fa=rr(0,2*PI),fz=hh*rr(.5,1),c=[bx_*1.5+cos(fa)*.24,by*1.5+sin(fa)*.24,fz+.1];tube([[bx_*1.5,by*1.5,fz],c],.005,LEAF,{sides:3,u:.2});
   for(let j=0;j<8;j++){const t=(j/7-.5)*2.5,d=fa+t,l=rr(.24,.36);leaf(c,[c[0]+cos(d)*l,c[1]+sin(d)*l,c[2]+.02-.16*abs(t)*l],.03)}}}}
// an indoor tree: trunk, a few limbs and a cloud of small leaves (ref 4, top right)
function ficus(h,R){pot(.32,.5,BRS);tube([[0,0,.45],[.05,.02,h*.3],[-.04,.06,h*.52]],t=>.04-.015*t,CER,{sides:6,u:2,v:.1});const tips=[];
 for(let i=0;i<6;i++){const a=i/6*2*PI+rr(-.4,.4),r=R*rr(.35,.75),e=[cos(a)*r,sin(a)*r,h*rr(.62,.9)];tips.push(e);tube([[-.04,.06,h*.5],[e[0]*.5,e[1]*.5,h*.6],e],t=>.02-.014*t,CER,{sides:4,u:2,v:.1})}
 for(let i=0;i<520;i++){const c=tips[i%6],a=rr(0,2*PI),e=rr(-1,1),r=R*.5*rnd()**.5,p=[c[0]+cos(a)*r*sqrt(1-e*e),c[1]+sin(a)*r*sqrt(1-e*e),c[2]+e*r*.75],d=rr(0,2*PI),l=rr(.1,.17);leaf(p,[p[0]+cos(d)*l,p[1]+sin(d)*l,p[2]-l*rr(.2,.9)],.035)}}
function bush(r=.34){pot(.24,.34,CER,{u:1,v:.6});for(let i=0;i<260;i++){const a=rr(0,2*PI),e=rr(-.5,1),q=r*rr(.55,1),p=[cos(a)*q*sqrt(1-e*e),sin(a)*q*sqrt(1-e*e),.42+r*.6+e*q*.7],l=rr(.06,.1);leaf(p,[p[0]+cos(a+rr(-1,1))*l,p[1]+sin(a+rr(-1,1))*l,p[2]+rr(-.04,.05)],.022)}}
// flowers: 0 pink, 1 white, 2 yellow, 3 magenta
function flower(p,s,col,az){const e=[-sin(az),cos(az)];for(let k=0;k<5;k++){const t=k/5*2*PI+.3;leaf(p,[p[0]+e[0]*cos(t)*s+cos(az)*s*.25,p[1]+e[1]*cos(t)*s+sin(az)*s*.25,p[2]+sin(t)*s],s*.42,col,PET)}}
function orchid(col=0,n=2){lathe(0,0,[[0,0],[.06,0],[.075,.1],[0,.1]],CER,{seg:10,u:0,v:.8});for(let i=0;i<5;i++){const a=rr(0,6.28),l=rr(.16,.26);leaf([0,0,.1],[cos(a)*l,sin(a)*l,.14],.04)}
 for(let s=0;s<n;s++){const a=rr(0,6.28),hg=rr(.42,.62),P=t=>[cos(a)*.34*t*t,sin(a)*.34*t*t,.1+hg*sin(t*PI*.6)],pts=[];for(let i=0;i<=8;i++)pts.push(P(i/8));tube(pts,.004,LEAF,{sides:3,u:.3});for(let j=0;j<7;j++)flower(P(.45+.55*j/6),.036,col,a+(j%2?1.3:-1.3))}}
function lilies(col=0,sc=1){lathe(0,0,[[0,0],[.06,0],[.07,.03],[.1,.26],[.115,.34],[.085,.38],[.08,.42]],CER,{seg:12,smooth:1,u:0,v:.8});
 for(let i=0;i<8;i++){const a=rr(0,6.28),l=rr(.2,.5)*sc,h=rr(.75,1.1)*sc,P=t=>[cos(a)*l*t,sin(a)*l*t,.4+(h-.4)*t**.8];tube([P(0),P(.5),P(1)],.005,LEAF,{sides:3,u:.3});const e=P(1);for(let k=0;k<3;k++)flower([e[0]+rr(-.05,.05),e[1]+rr(-.05,.05),e[2]+rr(-.04,.04)],.065*sc,col,rr(0,6.28))}
 for(let i=0;i<7;i++){const a=rr(0,6.28),l=rr(.5,.95)*sc,m=[cos(a)*l*.5,sin(a)*l*.5,.42+l*.6],e=[cos(a)*l,sin(a)*l,.42+l*.4];leaf([0,0,.4],m,.03);leaf(m,e,.028)}}
// sculpture: polished bronze forms on a lacquer plinth (ref 2 and 3), and black plates on a brass drum (ref 1)
function bronze(h=1.3,ph=1.0){box(-.3,-.3,0,.3,.3,ph,LAQ);box(-.31,-.31,ph-.02,.31,.31,ph,BRS);solid(-.3,-.3,.3,.3);place(0,0,0,()=>{blob(0,0,h*.2,.25,.2,h*.2,BRZ,{e1:.9,nu:16});blob(.03,.02,h*.5,.21,.17,h*.18,BRZ,{rx:.2,ry:.28,nu:16});blob(-.03,0,h*.77,.15,.14,h*.13,BRZ,{ry:-.35,nu:14});blob(.06,-.02,h*.94,.09,.085,h*.075,BRZ,{ry:.2})},ph)}
function blades(){lathe(0,0,[[0,0],[.21,0],[.21,.5],[0,.5]],BRS,{seg:22});solid(-.21,-.21,.21,.21);box(-.1,-.1,.5,.1,.1,.525,LAQ);const T=(a,b,c)=>{quad(a,b,c,c,LAQ);quad(a.map((v,i)=>v+(i==1?.012:0)),c.map((v,i)=>v+(i==1?.012:0)),b.map((v,i)=>v+(i==1?.012:0)),b.map((v,i)=>v+(i==1?.012:0)),LAQ)};
 T([-.06,0,.525],[.1,.02,.6],[-.34,.04,1.18]);T([0,0,.55],[.3,-.03,.98],[.04,.04,1.06]);T([-.1,.02,.7],[.05,0,.76],[.36,.05,1.14]);T([-.32,0,.8],[-.02,.03,.82],[-.3,-.02,1.08])}
// a crystal chandelier: brass arms with candle lamps, strings and swags of beads, and one strong warm light
function gem(p,s,ax=1.6){const [x,y,z]=p,u=rnd(),T=[x,y,z+s*ax],B=[x,y,z-s*ax],E=[[x+s,y,z],[x,y+s,z],[x-s,y,z],[x,y-s,z]];for(let i=0;i<4;i++){const a=E[i],b=E[(i+1)%4];quad(a,b,T,T,CRY,[u,0,u,0]);quad(b,a,B,B,CRY,[u,0,u,0])}}
function chandelier(x,y,zc,R,zt,big=1,I=5){tube([[x,y,zt],[x,y,zc+R*1.25]],.012,BRS,{sides:6});lathe(x,y,[[0,zt-.07],[.1,zt-.07],[.13,zt]],BRS,{seg:12});
 lathe(x,y,[[0,zc-R*.55],[.03,zc-R*.5],[.07,zc-R*.36],[.035,zc-R*.22],[.06,zc-.02],[.03,zc+R*.25],[.075,zc+R*.5],[.03,zc+R*.8],[.055,zc+R*1.05],[.02,zc+R*1.25]],CRY,{smooth:1,seg:10,u:.37});
 for(const [r,n,z,ph] of big?[[R,10,zc,0],[R*.62,6,zc+R*.5,.3]]:[[R,6,zc,0]]){const ring=[];for(let i=0;i<n;i++){const a=i/n*2*PI+ph,dx=cos(a),dy=sin(a),P=t=>[x+dx*r*t,y+dy*r*t,z-.02-R*.2*sin(t*PI)+(t>.8?(t-.8)*.25:0)];
   tube([.08,.25,.45,.65,.82,.93,1].map(P),.009,BRS,{sides:5});const c=[x+dx*r,y+dy*r,z+.03];ring.push(c);
   lathe(c[0],c[1],[[0,c[2]],[.035,c[2]+.005],[.04,c[2]+.02],[.012,c[2]+.03]],BRS,{seg:8});lathe(c[0],c[1],[[.011,c[2]+.03],[.011,c[2]+.13],[0,c[2]+.13]],CER,{seg:6,u:10,v:.2});
   blob(c[0],c[1],c[2]+.158,.013,.013,.03,FLAME,{nu:6,nv:4});glow([c[0],c[1],c[2]+.16],.15,CANDLE);gem([c[0],c[1],c[2]-.07],.024);gem([c[0],c[1],c[2]-.16],.017)}
  for(let i=0;i<n;i++){const a=ring[i],b=ring[(i+1)%n],top=[x,y,z+R*.95];for(let j=1;j<8;j++){const t=j/8;gem([mix(a[0],b[0],t),mix(a[1],b[1],t),a[2]-.03-R*.2*sin(t*PI)],.013,1.2)}
   for(let j=1;j<10;j++){const t=j/10;gem([mix(a[0],top[0],t**1.5),mix(a[1],top[1],t**1.5),mix(a[2]+.02,top[2],t)],.012,1.3)}}}
 gem([x,y,zc-R*.68],.045,1.5);for(let i=0;i<6;i++){const a=i/6*2*PI;gem([x+cos(a)*.09,y+sin(a)*.09,zc-R*.46],.02)}
 lamp([x,y,zc+.1],I,CANDLE,{p:[x,y,zc+R*.3],r:R*2.7},.015,big?14:7.5)}

// ================= ENTRANCE HALL =================
into(GF,()=>{pz(0,-5.4,0,4.5,8.3,MAR);pz(0,4.5,4.6,7,6.4,MAR);pz(0,-6.5,8.3,6.5,19.5,MAR)});
run('y',0,1,-2.1,4.5,HC,PAR,[[-.98,.98,2.62]]);run('x',4.5,-1,0,8,HC,PAR,[[4.6,6.4,2.5]]);run('y',8,-1,-2.3,4.5,HC,PAR,[[-1.3,2.9,2.8]]);
run('y',5.754,-1,-3.334,-2.3,HC,PAR);run('x',-2.1,1,0,.875,HC,PAR);box(-2.2,.8,0,-2.02,.96,HC,LAQ);
// the block under the landing: its east face is a wall of bronze mirror
px(-2.3,1,5.754,8,0,HC,LAQ);mirror('x',-2.3,1,5.9,7.86,.2,2.66,[-2.4,0,7.2,12],.49);box(-2.3,5.72,0,-2.26,5.79,HC,BRS);
portal('y',8,.3,-1.3,2.9,2.8);portal('x',4.5,0,4.6,6.4,2.5);
// ceiling: gold leaf, with a dark dropped border carrying the downlights; it stops at the stair, whose well is open above
{const HB=[[-2.1,.875,-2.1,0],[-2.1,0,4.5,0],[4.5,0,4.5,8],[4.5,8,-2.3,8],[-2.3,8,-2.3,5.754],[-2.3,5.754,-3.334,5.754]];
 const hr=a=>{const m=((a%(2*PI))+2*PI)%(2*PI);if(m>F1+1e-4&&m<FL)return RD;const dx=cos(a),dy=sin(a);let best=RW;for(const [x0,y0,x1,y1] of HB){const ex=x1-x0,ey=y1-y0,den=dx*ey-dy*ex;if(abs(den)<1e-9)continue;const t=((x0-SCX)*ey-(y0-SCY)*ex)/den,s=((x0-SCX)*dy-(y0-SCY)*dx)/den;if(t>0&&s>=-1e-6&&s<=1+1e-6)best=min(best,t)}return best};
 const A=[];for(let a=0;a<360;a+=1.5)A.push(a*D2R);for(const [x,y] of [[-2.1,0],[4.5,0],[4.5,8],[-2.3,8],[-2.3,5.754],[-2.1,.875]]){const a=(atan2(y-SCY,x-SCX)+2*PI)%(2*PI);A.push(a-2e-4,a+2e-4)}A.push(F1,F1+2e-4,FL-2e-4,FL);A.sort((p,q)=>p-q);
 for(let i=0;i<A.length;i++){const a=A[i],b=i+1<A.length?A[i+1]:A[0]+2*PI,ra=hr(a+1e-5),rb=hr(b-1e-5);quad([SCX,SCY,HC],pol(ra,a,HC),pol(rb,b,HC),pol(rb,b,HC),GLD)}}
box(3.9,.0,2.76,4.5,8,HC,LAQ);box(-2.1,0,2.76,3.9,.6,HC,LAQ);box(-2.3,7.4,2.76,3.9,8,HC,LAQ);box(3.88,.6,2.75,3.9,7.4,2.765,BRS);box(-2.1,.6,2.75,3.9,.62,2.765,BRS);box(-2.3,7.38,2.75,3.9,7.4,2.765,BRS);
// front door: two lacquer leaves with brass plates and pulls
box(-1.06,-.04,0,-.92,.1,2.62,LAQ);box(.92,-.04,0,1.06,.1,2.62,LAQ);box(-1.06,-.04,2.5,1.06,.1,2.62,LAQ);
for(const s of [-1,1]){box(s*.008,.0,0,s*.92,.05,2.5,LAQ);box(s*.06,.05,.03,s*.86,.058,.32,BRS);box(s*.06,.05,.9,s*.2,.058,1.5,BRS);tube([[s*.13,.09,.95],[s*.13,.12,1.0],[s*.13,.12,1.4],[s*.13,.09,1.45]],.014,BRS,{sides:6});
 for(const [z0,z1] of [[.42,.82],[1.6,2.4]]){box(s*.3,.05,z0,s*.82,.056,z0+.012,BRS);box(s*.3,.05,z1,s*.82,.056,z1+.012,BRS);box(s*.3,.05,z0,s*.312,.056,z1,BRS);box(s*.808,.05,z0,s*.82,.056,z1+.012,BRS)}}
// east wall: console under a tall bronze mirror, two lamps, lilies
mirror('x',4.5,-1,1.3,3.7,1.0,2.55,[-4,0,4.5,10],.6);
place(4.5-.25,2.5,PI/2,()=>{console_(2.0);place(-.74,0,0,()=>tlamp(.6,1.5,CER,{u:1,r:6.5}),.86);place(.74,0,0,()=>tlamp(.6,1.5,CER,{u:1,r:6.5}),.86);place(0,0,0,()=>lilies(1),.86);place(.36,.05,.4,()=>bowl(.09,3),.86)});
// south wall east of the door: a silk bench under a landscape; west of it an umbrella stand
place(2.7,.42,0,()=>{blob(0,0,.36,.85,.24,.09,SILK,{e1:.4,e2:.25,u:2,v:1,nu:16});for(const sx of [-1,1])for(const sy of [-1,1])box(sx*.74-.02,sy*.17-.02,0,sx*.74+.02,sy*.17+.02,.3,BRS);box(-.76,-.19,.26,.76,.19,.29,BRS);solid(-.85,-.24,.85,.24)});
painting('y',0,1,2.7,1.7,1.5,1.0,2);
place(-1.5,.3,0,()=>{lathe(0,0,[[0,0],[.13,0],[.13,.55],[.14,.56],[.12,.56]],BRS,{seg:14});for(let i=0;i<3;i++){const a=i*2.1;tube([[cos(a)*.04,sin(a)*.04,.03],[cos(a)*.09,sin(a)*.09,.9]],.011,LAQ,{sides:5});tube([[cos(a)*.09,sin(a)*.09,.9],[cos(a)*.1,sin(a)*.1,.98],[cos(a)*.15,sin(a)*.15,1.0]],.011,CER,{sides:5,u:9,v:.5})}solid(-.13,-.13,.13,.13)});
// inside the curve of the stair: the bronze on its plinth and a big palm lit from below
place(-2.45,4.25,.5,()=>bronze(1.25,1.0));place(-2.95,5.25,0,()=>palm(2.5,10,{pr:.27,ph:.46}));lamp([-2.6,5.0,.25],.9,AMBER,null,0,4.2);
place(3.85,7.25,1,()=>palm(2.3,8));painting('y',8,-1,3.75,1.7,.9,1.1,0,0);
down(-2.45,4.25,HC,3.2);down(0,.42,2.76,2.2);down(2.7,.38,2.76,2.6);down(.8,4.2,HC,1.5);down(.8,7.7,2.76,1.6);down(4.2,7.2,2.76,2.0);

// ================= THE STAIR =================
const zs=p=>(F0-p)/DPH*RISE;                                   // pitch line: height of the nosings at angle p
for(let k=1;k<=NR;k++){const a=F0-(k-1)*DPH,b=F0-k*DPH,z=k*RISE;quad(pol(R0-.03,a,z-RISE),pol(R1+.06,a,z-RISE),pol(R1+.06,a,z),pol(R0-.03,a,z),CRP);
 if(k<NR){quad(pol(R0-.03,a+.01,z),pol(R1+.06,a+.01,z),pol(R1+.06,b,z),pol(R0-.03,b,z),CRP);quad(pol(R0-.03,a+.01,z-.02),pol(R1+.06,a+.01,z-.02),pol(R1+.06,a+.01,z),pol(R0-.03,a+.01,z),CRP)}}
// the inner string: a band of onyx that follows the pitch, edged in brass, and the dark soffit under the flight
grid(64,1,(u,v)=>{const p=mix(F0+.012,F1,u),z=v?min(zs(p)+.11,UZ+.11):max(0,zs(p)-.36);return [...pol(R0-.035,p,z),-cos(p),-sin(p),0]},ONX);
for(const dz of [.11,-.36]){const pts=[];for(let i=0;i<=64;i++){const p=mix(F0+.012,F1,i/64);pts.push(pol(R0-.04,p,max(.012,zs(p)+dz)))}tube(pts,.013,BRS,{sides:6})}
{const ps=F0-.36/RISE*DPH,zp=-RISE/DPH;grid(48,3,(u,v)=>{const p=mix(ps,F1,u),r=mix(R0-.035,RW,v);return [...pol(r,p,zs(p)-.36),sin(p)*zp,-cos(p)*zp,r]},LAQ)}
quad(pol(R0-.035,F1,0),pol(RW,F1,0),pol(RW,F1,zs(F1)-.36),pol(R0-.035,F1,zs(F1)-.36),LAQ);
// the handrail: a heavy brass tube that follows the pitch, levels at the foot and curls into a volute over a newel
{const rail=[];for(let i=0;i<=90;i++){const p=mix(F1-.06,F0,i/90);rail.push(pol(R0+.04,p,clamp(zs(p),0,UZ)+.96))}
 const p0=F0+.1;for(let i=1;i<=6;i++)rail.push(pol(R0+.04,F0+.1*i/6,.96-.02*i/6));
 const O=pol(R0+.04-.21,p0,.94);for(let i=1;i<=44;i++){const t=i/44*2.2*PI,ro=.21*(1-i/44*.8);rail.push([O[0]+ro*cos(p0+t),O[1]+ro*sin(p0+t),.94-.03*i/44])}
 tube(rail,.047,BRS,{sides:12});blob(...rail[rail.length-1],.06,.06,.035,BRS);
 lathe(O[0],O[1],[[0,0],[.1,0],[.1,.025],[.06,.045],[.04,.1],[.04,.76],[.065,.8],[.065,.83],[.045,.86],[.07,.895],[0,.9]],BRS,{seg:14});BOXES.push([O[0]-.3,O[1]-.3,O[0]+.3,O[1]+.3]);shades.push([O[0]-.1,O[1]-.1,O[0]+.1,O[1]+.1]);
 for(let i=0;i<7;i++){const t=p0+i/7*2*PI,q=[O[0]+.2*cos(t),O[1]+.2*sin(t)];if(hypot(q[0]-SCX,q[1]-SCY)<R0+.03)tube([[q[0],q[1],0],[q[0],q[1],.9]],.009,BRS,{sides:5})}
 // balusters, three to a tread, and a thin lower rail
 for(let k=1;k<NR;k++)for(const f of [.17,.5,.83]){const p=F0-(k-1+f)*DPH;tube([pol(R0+.04,p,k*RISE),pol(R0+.04,p,zs(p)+.93)],.009,BRS,{sides:5})}
 const low=[];for(let i=0;i<=64;i++){const p=mix(F1,F0,i/64);low.push(pol(R0+.04,p,zs(p)+.3))}tube(low,.011,BRS,{sides:5});
 // wall rail on the outer side
 const wr=[];for(let i=0;i<=64;i++){const p=mix(F1,F0,i/64);wr.push(pol(RW-.09,p,zs(p)+.98))}tube(wr,.024,BRS,{sides:8});for(let i=4;i<=60;i+=8)tube([wr[i],pol(RW,mix(F1,F0,i/64),wr[i][2]-.05)],.01,BRS,{sides:5})}
// the stair well: the curved outer wall in parchment, the drum that carries the upper floor (onyx fascia, bronze glass above), a lintel over the foot
arcwall(RW,F1,F0,0,6.3,PARU);{const sk=[],sb=[];for(let i=0;i<=64;i++){const p=mix(F1,F0,i/64);sk.push(pol(RW-.012,p,zs(p)+.2));sb.push(pol(RW-.012,p,5.9))}tube(sk,.012,BRS,{sides:5});tube(sb,.014,BRS,{sides:5})}
arcwall(RD,F1,FL,2.72,3.32,ONX);arcwall(RD,F1,FL,3.32,6.3,MIRF);for(const z of [2.72,3.32]){const pts=[];for(let i=0;i<=48;i++)pts.push(pol(RD+.004,mix(F1,FL,i/48),z));tube(pts,.014,BRS,{sides:6})}
for(let p=F1+.04;p<FL;p+=6*D2R)tube([pol(RD+.02,p,3.34),pol(RD+.02,p,6.3)],.01,BRS,{sides:5});
quad(pol(RD,FL,2.72),pol(RW,FL,2.72),pol(RW,FL,6.3),pol(RD,FL,6.3),LAQ);quad(pol(RD,FL,2.72),pol(RW,FL,2.72),pol(RW,FL+.02,2.72),pol(RD,FL+.02,2.72),BRS);
annulus(RD,RW,F1,FL,6.3,GLD);
// brass uplights on the curved wall
for(const pd of [236,203,170]){const p=pd*D2R,z=zs(p)+2.05,q=pol(RW-.1,p,z);lathe(q[0],q[1],[[.0,z-.2],[.025,z-.18],[.05,z-.05],[.11,z+.02]],BRS,{seg:10,smooth:1});lathe(q[0],q[1],[[0,z+.012],[.1,z+.016]],LIT,{seg:10});lamp(pol(RW-.3,p,z+.22),1.25,WARM,{p:pol(RW-.12,p,z+.1),r:.5},0,5)}
// ---- landing: carpet, a console with a lamp, and the balcony that looks into the salon
{const Pi=pol(R0-.035,F1,UZ),Po=pol(RW,F1,UZ),L=[[-2.3,5.754,UZ],[-2.3,8.3,UZ],[Po[0],8.3,UZ]];quad(Pi,L[0],L[1],L[1],CRP);quad(Pi,L[1],L[2],L[2],CRP);quad(Pi,L[2],Po,Po,CRP);
 px(Po[0],1,Po[1],8.3,UZ,6.3,PAR);run('x',-2.3,-1,5.754,8.3,6.3,PAR,[],{z0:UZ});run('y',5.754,1,-3.3,-2.3,6.3,PAR,[],{z0:UZ});
 quad([Pi[0],Pi[1],6.3],[-2.3,5.754,6.3],[-2.3,8.3,6.3],[Po[0],8.3,6.3],GLD);quad([Pi[0],Pi[1],6.3],[Po[0],8.3,6.3],[Po[0],Po[1],6.3],[Po[0],Po[1],6.3],GLD);
 // balustrade: brass rail on posts with smoked glass between
 const x0=Po[0],x1=-2.3,y=8.26;tube([[x0,y,UZ+.98],[x1,y,UZ+.98]],.04,BRS,{sides:10});for(let i=0;i<=3;i++){const x=mix(x0+.04,x1-.04,i/3);box(x-.018,y-.018,UZ,x+.018,y+.018,UZ+.96,BRS)}py(y,1,x0,x1,UZ+.08,UZ+.86,GLS);box(x0,y-.03,UZ,x1,y+.03,UZ+.06,BRS);
 place(-2.3-.2,6.9,PI/2,()=>{console_(1.1,.34,.84);place(0,0,0,()=>tlamp(.56,1.3,BRS,{r:6}),.84)},UZ);painting('x',-2.3,-1,6.9,UZ+1.75,.8,.6,7);down(-3.3,7.5,6.3,2.6)}

// ================= MIRRORED PASSAGE =================
mirror('y',4.6,1,4.62,6.9,.2,2.26,[1.5,3.4,12.2,8.4],.57);mirror('y',6.4,-1,4.62,6.9,.2,2.26,[1.5,3.4,12.2,8.4],.57);
for(const y of [4.6,6.4]){const d=y<5?1:-1;py(y,d,4.5,7,0,2.5,LAQ);py(y+d*.02,d,4.5,7,2.3,2.5,LAQ);py(y+d*.02,d,4.5,7,0,.17,LAQ)}
pz(2.5,4.5,4.6,7,6.4,GLD);portal('x',7,0,4.6,6.4,2.5);down(5.2,5.5,2.5,1.7);down(6.4,5.5,2.5,1.7);

// ================= SITTING ROOM (ref 1) =================
pz(0,7,2.6,12,8.2,CRP);pz(2.75,7,2.6,12,8.2,PLAS);
run('x',7,1,2.6,8.2,2.75,PAR,[[4.6,6.4,2.5]]);run('y',8.2,-1,7,12,2.75,PAR);run('y',2.6,1,7,12,2.75,PAR);run('x',12,-1,2.6,8.2,2.75,PAR,[[4.5,6.5,2.5]]);
// the far wall: lit sheer curtains between dark drapes
px(11.97,-1,4.5,6.5,0,2.5,SHEER);for(const y of [4.42,6.58])blob(11.9,y,1.25,.07,.17,1.25,SILK,{e1:.6,e2:.9,u:3});box(11.84,4.2,2.44,12,6.8,2.52,LAQ);box(11.83,4.2,2.425,12,6.8,2.44,BRS);lamp([11.2,5.5,1.3],.9,WARM,null,0,4.5);
mirror('y',2.6,1,8.3,11.4,.2,2.3,[4.4,2.6,12,8.2],.62);
// seating: chaise and lamp on the north wall with the black sculpture, sofa on the mirror wall, white table between, the tufted day bed nearest the door
place(9.35,7.6,PI,()=>{slipper(0,5);place(0,.62,0,()=>{blob(0,0,.19,.36,.3,.18,SILK,{e1:.35,e2:.3,u:0});blob(0,0,.4,.34,.28,.065,SILK,{e1:.5,e2:.35,u:0});solid(-.36,-.3,.36,.3)})});
place(10.2,7.86,PI,()=>pharm(1.5));place(7.85,7.6,.4,blades);
place(9.9,3.2,0,()=>sofa(2.3,1,[[-.75,5,.15,.25],[.2,0,-.1],[.8,4,.1]]));place(8.4,2.95,0,()=>pharm(1.3));
place(11.35,3.15,0,()=>{roundTable(.3,.55);place(0,0,0,()=>tlamp(.5,1.1,CER,{u:0,r:5}),.55)});
place(10.0,5.3,0,()=>{whiteTable();place(-.3,.1,0,()=>totem(.24),.3);place(-.18,-.12,0,()=>totem(.17),.3);place(.3,-.1,.3,()=>books(2),.3);place(.32,.2,0,()=>bowl(.1,0),.3)});
place(8.3,4.45,.06,()=>daybed(0));place(7.75,3.3,0,()=>{roundTable(.34,.5);place(.05,0,.5,()=>books(2),.5);place(-.14,.12,0,coupe,.5)});
place(11.4,7.55,2,()=>palm(2.1,8));place(7.5,7.0,0,()=>orchid(0,2),0);
down(10.0,5.3,2.75,2.0);down(9.35,7.8,2.75,2.2);down(11.4,3.6,2.75,1.4);down(7.9,7.75,2.75,2.4);

// ================= SALON =================
// lower walls in parchment, a lacquer band at mezzanine level, dark lacquer panelling above
run('y',8.3,1,-6.5,6.5,WH,PAR,[[-1.3,2.9,2.8]]);run('x',6.5,-1,8.3,19.5,WH,PAR,[[10.6,13.8,2.8]]);run('x',-6.5,1,8.3,19.5,WH,PAR,[],{noband:1});
{const Po=pol(RW,F1,UZ);py(8.3,1,-6.5,Po[0],WH,SH,PAN);py(8.3,1,-2.3,6.5,WH,SH,PAN);py(8.3,1,Po[0],-2.3,5.9,SH,PAN);box(Po[0]-.06,8.24,UZ,Po[0],8.36,5.9,BRS);box(-2.3,8.24,UZ,-2.24,8.36,5.9,BRS);box(Po[0]-.06,8.24,5.9,-2.24,8.36,5.96,BRS)}
px(6.5,-1,8.3,19.5,WH,SH,PAN);px(-6.5,1,8.3,19.5,WH,SH,PAN);
pz(SH,-6.5,8.3,6.5,19.5,PAN);pz(SH-.001,-2.6,10.6,3.8,17.4,GLD);for(const [a,b,c,d] of [[-2.75,10.45,3.95,10.6],[-2.75,17.4,3.95,17.55],[-2.75,10.6,-2.6,17.4],[3.8,10.6,3.95,17.4]])box(a,b,SH-.1,c,d,SH,BRS);
// the window wall: two tiers of glass between dark mullions, the city beyond
py(19.47,-1,-6.5,6.5,.1,SH,SKY);box(-6.5,19.2,0,6.5,19.5,.14,LAQ);box(-6.5,19.32,2.96,6.5,19.5,3.26,LAQ);box(-6.5,19.3,6.12,6.5,19.5,SH,LAQ);box(-6.5,19.3,2.945,6.5,19.32,2.96,BRS);box(-6.5,19.18,.14,6.5,19.2,.155,BRS);
for(let i=0;i<=5;i++){const x=-6.1+2.44*i;box(x-.055,19.33,.14,x+.055,19.5,6.12,LAQ)}box(-6.5,19.33,.14,-6.1,19.5,6.12,LAQ);box(6.1,19.33,.14,6.5,19.5,6.12,LAQ);
for(let i=0;i<5;i++){const x=-4.88+2.44*i;box(x-.02,19.38,3.26,x+.02,19.5,6.12,LAQ)}
moon(-3.6,19.1,2.2,0,-.9,-3.4);moon(1.3,19.1,2.2,0,-.5,-3.2);
// mezzanine along the west side: lacquer fascia with a line of small lights under it, glass balustrade, gold leaf underneath
box(-6.5,8.3,2.95,-4.3,19.5,WH,LAQ);pz(2.945,-6.5,8.3,-4.3,19.5,GLD);box(-4.3,8.3,2.94,-4.28,19.5,2.96,BRS);box(-4.3,8.3,WH-.012,-4.27,19.5,WH+.01,BRS);pz(WH+.002,-6.5,8.3,-4.3,19.5,CRP);
for(let y=8.9;y<19.2;y+=.42){lathe(-4.42,y,[[0,2.938],[.022,2.938]],LIT,{seg:6})}for(let y=9.5;y<19;y+=1.9)glow([-4.42,y,2.92],.2);
px(-4.31,1,8.3,19.5,WH+.06,WH+.92,GLS);tube([[-4.31,8.34,WH+.95],[-4.31,19.3,WH+.95]],.03,BRS,{sides:8});for(let y=8.4;y<19.4;y+=1.83)box(-4.33,y-.015,WH,-4.29,y+.015,WH+.94,BRS);
painting('x',-6.5,1,13.3,4.75,2.4,1.5,5,0);painting('x',6.5,-1,16.3,4.6,2.0,1.6,1,0);painting('x',6.5,-1,9.45,1.75,1.0,1.2,3);painting('y',8.3,1,4.7,1.8,1.5,1.0,7);
mirror('x',-6.5,1,9.6,17.0,.2,2.7,[-6.5,5.5,6.5,19.5],.74);
portal('x',6.5,.3,10.6,13.8,2.8);
// carpet island on the marble
box(-4.75,10.3,0,5.5,18.45,.016,CRP);
// west group under the mezzanine: long peach sofa against the mirror, glass table, two slipper chairs, lamps at each end
place(-5.72,13.3,-PI/2,()=>sofa(4.3,0,[[-1.7,4,.1,.25],[-.9,1,-.1],[1.0,5,.1],[1.75,4,-.15,.24]]));
place(-3.95,13.3,PI/2,()=>{glassTable(1.5,.72);place(-.4,0,.3,()=>books(3),.418);place(.42,.08,0,()=>orchid(2,3),.418);place(.05,-.14,0,()=>candle(.2),.418);place(.14,.16,0,()=>candle(.14),.418)});
place(-2.6,12.35,PI/2-.12,()=>slipper(2,1));place(-2.6,14.3,PI/2+.12,()=>slipper(2));
for(const y of [10.72,15.88])place(-5.78,y,0,()=>{drum(.3,.56,LAQ);place(0,0,0,()=>tlamp(.66,1.7,BRS,{r:7}),.56)});
down(-5.3,11.9,2.945,1.8);down(-5.3,14.7,2.945,1.8);down(-5.3,17.9,2.945,2.2);place(-5.7,17.9,0,()=>bronze(.9,.8));
// east group by the windows (ref 2): dark sofa with its back to the glass, stepped black table with lilies, two club chairs, an ottoman
place(2.4,16.85,PI,()=>sofa(2.7,3,[[-.85,1,.1,.25],[-.3,0,-.12],[.9,7,.08,.25]]));
place(2.4,15.3,0,()=>{stepTable(.68);place(-.3,.25,0,()=>lilies(0,1.05),.43);place(.3,-.25,.3,()=>books(3),.43);place(.35,.3,0,()=>tray(5),.43)});
place(4.55,15.2,PI/2+.25,()=>club(5));place(.28,15.2,-PI/2-.2,()=>club(2));place(2.4,13.7,.2,()=>ottoman(1,.48));
place(4.35,16.95,0,()=>{roundTable(.3,.56);place(0,0,0,()=>tlamp(.6,1.6,CER,{u:0,r:6.5}),.56)});
place(.45,16.95,0,()=>{roundTable(.27,.56);place(0,.02,0,()=>orchid(0,3),.56)});
// plants along the glass, a tree in the corner
place(5.55,18.35,0,()=>ficus(5.3,1.9));BOXES.push([5.0,17.8,6.5,19.5]);place(-3.5,18.6,.7,()=>palm(3.4,11,{pr:.3,ph:.5}));place(.75,18.55,0,()=>fanpalm(2.3,8));place(4.3,18.7,0,()=>bush(.36));place(-1.6,18.75,2,()=>fanpalm(1.5,5));
lamp([-3.3,18.3,.3],.8,AMBER,null,0,4);lamp([5.3,18.0,.35],.9,AMBER,null,0,4.5);
// the chandelier, and the dusk coming through the glass
chandelier(.6,14.1,4.15,.78,SH,1,5.2);lamp([-2.4,17.6,3.2],1.5,DUSK,null,0,9);lamp([3.2,17.6,3.4],1.5,DUSK,null,0,9);
down(2.4,15.3,SH,5.5);down(-3.2,13.3,SH,4);down(2.4,18.5,SH,3.5);
// by the hall: a second bronze, the quartet's corner (four gilt chairs, four stands, a lamp), a console of champagne
place(-2.75,9.25,-.6,()=>bronze(1.45,.9));place(-3.55,9.0,0,()=>bush(.3));down(-2.75,9.4,SH,4.5);
for(const [x,y,r] of [[3.75,9.3,.3],[4.6,9.05,.55],[5.45,9.15,.85],[6.0,9.85,1.2]])place(x,y,r,()=>{gilt();place(0,.62,PI,stand)});
place(6.1,8.75,0,()=>pharm(1.4));down(4.8,9.6,SH,4.2);
// upstairs: a small chandelier over the mezzanine
chandelier(-5.4,11.3,4.9,.42,SH,0,1.8);

// ================= DINING ROOM (two steps up) =================
{const Z=.3;FLOORZ=Z;box(6.2,10.6,0,6.5,13.8,.15,TRAV);box(6.5,10.6,0,6.8,13.8,Z,TRAV);box(6.8,9.6,Z-.05,11.3,14.8,Z,TRAV);pz(3.3,6.8,9.6,11.3,14.8,GLD);
 run('x',6.8,1,9.6,14.8,3.3,PAR,[[10.6,13.8,2.8]],{z0:Z});run('y',9.6,1,6.8,11.3,3.3,PAR,[],{z0:Z});run('y',14.8,-1,6.8,11.3,3.3,PAR,[],{z0:Z});run('x',11.3,-1,9.6,14.8,3.3,PAR,[],{z0:Z});
 painting('x',11.3,-1,12.2,Z+1.75,2.0,1.3,5);painting('y',9.6,1,9.0,Z+1.7,1.1,.9,0,0);
 place(9.0,12.2,0,()=>{blob(0,0,.735,.62,1.5,.03,CER,{e1:.3,e2:.75,u:1,v:1,nu:28});lathe(0,-.7,[[0,0],[.26,0],[.26,.03],[.08,.07],[.07,.66],[.2,.71]],BRS,{seg:12});lathe(0,.7,[[0,0],[.26,0],[.26,.03],[.08,.07],[.07,.66],[.2,.71]],BRS,{seg:12});solid(-.62,-1.5,.62,1.5);
  for(const [x,y,r] of [[-.98,-.85,-PI/2],[-.98,0,-PI/2],[-.98,.85,-PI/2],[.98,-.85,PI/2],[.98,0,PI/2],[.98,.85,PI/2],[0,-1.85,0],[0,1.85,PI]])place(x,y,r,dchair);
  for(const [x,y] of [[-.4,-.85],[-.4,0],[-.4,.85],[.4,-.85],[.4,0],[.4,.85],[0,-1.25],[0,1.25]]){place(x,y,0,()=>{lathe(0,0,[[0,0],[.13,0],[.14,.012],[0,.01]],CER,{seg:14,u:0,v:.8});place(.16,.1,0,coupe)},.765)}
  place(0,0,0,()=>{lathe(0,0,[[0,0],[.09,0],[.16,.1],[.15,.1],[0,.04]],BRS,{seg:12});for(let i=0;i<26;i++){const a=rr(0,6.28),r=rr(0,.16);flower([cos(a)*r,sin(a)*r,.12+rr(0,.1)],.05,i%3?1:0,rr(0,6.28))}for(let i=0;i<10;i++){const a=rr(0,6.28);leaf([0,0,.1],[cos(a)*.26,sin(a)*.26,.12],.035)}},.765);
  for(const y of [-.52,.52])place(0,y,0,()=>candle(.3),.765)},Z);
 place(9.0,14.8-.24,PI,()=>{console_(1.9,.4,.9);for(const x of [-.7,.7])place(x,0,0,()=>candle(.24),.9);place(0,0,0,()=>bowl(.16,0),.9)},Z);
 chandelier(9.0,12.2,Z+2.05,.4,3.3,0,2.6);lamp([9.0,12.2,Z+1.0],.8,CANDLE,null,.05,4);down(7.5,12.2,3.3,2.2);down(10.6,12.2,3.3,2.0);FLOORZ=0}

// ---------- where the player may go ----------
const inStair=(x,y,m=0)=>{const r=hypot(x-SCX,y-SCY),p=(atan2(y-SCY,x-SCX)+2*PI)%(2*PI);return r>R0+.28-m&&r<R1-.22+m&&p>F1-.02&&p<F0+7*D2R};
const AREAS=[[-1.85,.45,4.1,7.6],[-1.0,7.3,2.6,8.9],[-6.1,8.7,6.1,19.0],[4.0,4.95,7.5,6.05],[7.4,3.0,11.6,7.8],[6.0,10.95,7.3,13.45],[7.2,10.0,10.9,14.4],[-4.0,6.05,-2.7,7.8]];
const inA=(x,y)=>inStair(x,y)||hypot(x-SCX,y-SCY)<R0-.4||AREAS.some(a=>x>=a[0]&&x<=a[2]&&y>=a[1]&&y<=a[3]);
BOXES.push([-4.6,5.5,-2.05,8.25]);
function floorZ(x,y){const r=hypot(x-SCX,y-SCY),p=(atan2(y-SCY,x-SCX)+2*PI)%(2*PI);if(r>R0-.05&&r<RW&&p<=F0&&p>F1-.03)return p<=F1?UZ:min(NR,floor((F0-p)/DPH)+1)*RISE;
 if(x>-4.5&&x<-2.3&&y>5.75&&y<8.3&&p<F1)return UZ;if(x>6.5&&y>9.5&&y<14.9)return .3;if(x>6.2&&y>10.6&&y<13.8)return .15;return 0}
// where the camera may be: [x0,y0,z0,x1,y1,z1] boxes, plus the stair well above the flight
const CAM=[[-2.0,.3,0,4.25,7.75,2.6],[-3.2,3.1,0,-1.9,5.4,2.6],[-1.1,7.6,0,2.7,8.7,2.6],[-4.1,8.6,0,6.25,19.1,6.0],[-6.2,8.6,0,-4.0,19.1,2.75],[4.2,4.9,0,7.3,6.1,2.25],[7.3,2.9,0,11.7,7.9,2.55],[6.2,10.9,.3,7.2,13.5,2.6],[6.95,9.9,.5,11.0,14.5,3.05],[-4.2,5.95,UZ+.3,-2.5,8.1,6.0]];
const inC=(x,y,z)=>CAM.some(a=>x>=a[0]&&x<=a[3]&&y>=a[1]&&y<=a[4]&&z>=a[2]&&z<=a[5])||(inStair(x,y,.12)&&z>floorZ(x,y)+.3&&z<6.1);
// ---------- vertex ranges: everything, then the marble floor, then each mirror, so that those can be drawn on their own ----------
const planes=[{g:GF,n:[0,0,1],d:0,floor:1},...mirrors];{let all=GM;for(const p of planes){p.first=all.length/9;p.count=p.g.length/9;all=all.concat(p.g);const [a,b,c]=p.n;p.R=new Float32Array([1-2*a*a,-2*a*b,-2*a*c,0,-2*a*b,1-2*b*b,-2*b*c,0,-2*a*c,-2*b*c,1-2*c*c,0,-2*p.d*a,-2*p.d*b,-2*p.d*c,1])}G=all}
if(moons.length<1)moon(99,99,1,0,0,1);while(shades.length<NS)shades.push([999,999,999,999]);
const MOv=new Float32Array(moons.flatMap(m=>m.o)),MAv=new Float32Array(moons.flatMap(m=>m.a)),SBv=new Float32Array(shades.slice(0,NS).flat()),DLv=new Float32Array(ND*4);downs.slice(0,ND).forEach((d,i)=>DLv.set(d,i*4));
if(lamps.length>NL||downs.length>ND||shades.length>NS)console.log('over budget: lamps '+lamps.length+'/'+NL+' downs '+downs.length+'/'+ND+' shades '+shades.length+'/'+NS);
const hallCount=G.length/9,hallVao=gl.createVertexArray();gl.bindVertexArray(hallVao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(G),gl.STATIC_DRAW);
[[0,3,0],[1,3,12],[2,2,24],[3,1,32]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,36,o)});

// ---------- shaders ----------
// L: point lights (xyz, strength), LC: their colour and reach. DL: ceiling downlights (xyz, strength), each a soft cone straight down.
const LIGHTS=`uniform vec4 L[NL];uniform vec4 LC[NL];uniform vec4 DL[ND];uniform vec4 clip;
vec3 lights(vec3 w,vec3 N,vec3 V,float sh,out vec3 sp){vec3 d=vec3(0.);sp=vec3(0.);
 for(int i=0;i<NL;i++){vec3 l=L[i].xyz-w;float r2=dot(l,l),q=r2/(LC[i].w*LC[i].w);if(q>=1.)continue;l*=inversesqrt(r2);float a=L[i].w/(1.+r2*.5)*(1.-q)*(1.-q);d+=LC[i].rgb*a*max(dot(N,l)*.78+.22,0.);sp+=LC[i].rgb*a*pow(max(dot(N,normalize(l+V)),0.),sh);}
 for(int i=0;i<ND;i++){vec3 l=DL[i].xyz-w;if(l.z<=0.)continue;float r2=dot(l,l);l*=inversesqrt(r2);bool hi=DL[i].z>4.;float a=DL[i].w*smoothstep(hi?.925:.74,hi?.985:.95,l.z)/(1.+r2*(hi?.1:.24));if(a<.001)continue;
  vec3 c=vec3(1.,.74,.42);d+=c*a*max(dot(N,l)*.8+.2,0.);sp+=c*a*pow(max(dot(N,normalize(l+V)),0.),sh);}
 return d;}
vec3 grade(vec3 c,vec3 w,vec3 eye){float f=1.-exp(-length(eye-w)*.012);c=mix(c,vec3(.03,.018,.012),f);c=1.-exp(-c*1.55);return pow(c,vec3(1.04,1.08,1.14));}`;
const hallPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec2 c;layout(location=3) in float d;
uniform mat4 vp;out vec3 w,n;out vec2 uv;flat out int k;void main(){w=a;n=b;uv=c;k=int(d+.5);gl_Position=vp*vec4(a,1.);}`,`
in vec3 w,n;in vec2 uv;flat in int k;uniform vec3 eye;uniform vec4 chars[NC];uniform sampler2D decor;uniform float tm;uniform int mode;uniform vec4 MO[NM],MA[NM],SB[NS];out vec4 frag;
${LIGHTS}
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return .5*vn(p)+.25*vn(p*2.1)+.125*vn(p*4.3)+.0625*vn(p*8.7);}
float moon(vec2 p){float m=0.;for(int i=0;i<NM;i++){vec2 d=p-MO[i].xy,st=vec2(dot(d,MA[i].xy),dot(d,MA[i].zw));if(st.x>0.&&st.x<1.&&st.y>0.&&st.y<1.){m+=smoothstep(0.,.08,st.x)*smoothstep(1.,.92,st.x)*smoothstep(1.,.2,st.y)*smoothstep(0.,.06,st.y);}}return m;}
// what a polished surface sees of the room: dark floor, a band of lamplight at eye level, warm ceiling
vec3 env(vec3 R){float u=R.z,az=atan(R.y,R.x);vec3 c=mix(vec3(.05,.028,.014),vec3(.30,.19,.08),smoothstep(-.7,.02,u));c=mix(c,vec3(.24,.16,.065),smoothstep(.05,.8,u));
 c+=vec3(1.,.70,.36)*(.55*pow(max(0.,1.-abs(u-.06)*2.6),5.)*(.45+.55*sin(az*3.+1.)*sin(az*5.+2.))+.5*pow(max(0.,1.-abs(u-.75)*4.),4.)*(.5+.5*sin(az*4.)));return c;}
const vec3 SP[8]=vec3[8](vec3(.86,.55,.38),vec3(.84,.75,.60),vec3(.84,.58,.54),vec3(.10,.06,.045),vec3(.72,.50,.20),vec3(.90,.86,.78),vec3(.03,.03,.035),vec3(.76,.62,.44));
const vec3 CP[11]=vec3[11](vec3(.86,.83,.77),vec3(.02,.018,.018),vec3(.13,.08,.05),vec3(.90,.87,.80),vec3(.45,.55,.48),vec3(.5,.24,.12),vec3(.42,.07,.06),vec3(.07,.09,.2),vec3(.8,.74,.6),vec3(.78,.66,.42),vec3(.92,.88,.78));
const vec3 FP[4]=vec3[4](vec3(.95,.45,.55),vec3(.96,.93,.86),vec3(.92,.66,.22),vec3(.75,.16,.42));
float rc(vec2 p,vec4 r){vec2 d=min(p-r.xy,r.zw-p);return min(d.x,d.y);}
// distance in from the nearest wall of whichever room the point is in (for darkening floors and ceilings toward the walls)
float edge(vec2 p){float e=max(max(rc(p,vec4(-6.5,8.3,6.5,19.5)),rc(p,vec4(-1.3,6.4,2.9,10.))),max(rc(p,vec4(3.,4.6,8.5,6.4)),rc(p,vec4(7.,2.6,12.,8.2))));
 e=max(e,max(rc(p,vec4(6.8,9.6,11.3,14.8)),rc(p,vec4(5.,10.6,8.,13.8))));return max(e,max(rc(p,vec4(-2.1,0.,4.5,8.)),3.56-length(p-vec2(-1.6,4.4))));}
// the city at dusk, seen along the direction D (the windows face +y)
vec3 sky(vec3 D){if(D.y<.03)return vec3(.03,.03,.08);float u=D.x/D.y,v=D.z/D.y;
 vec3 c=mix(vec3(.80,.42,.50),vec3(.30,.24,.66),smoothstep(-.03,.3,v));c=mix(c,vec3(.085,.085,.36),smoothstep(.2,1.1,v));
 float cl=fbm(vec2(u*1.3+3.,v*8.+u*.6));c=mix(c,vec3(.70,.30,.50),smoothstep(.45,.75,cl)*smoothstep(1.,.2,v)*smoothstep(.02,.25,v)*.55);c=mix(c,vec3(.06,.06,.22),smoothstep(.55,.3,cl)*smoothstep(.25,.9,v)*.5);
 for(int i=0;i<3;i++){float fl=float(i),s=i==0?24.:i==1?13.:7.5,x=u*s+fl*7.3,id=floor(x),fx=fract(x),r1=h(vec2(id,fl+1.)),r2=h(vec2(id+3.,fl+5.));
  float hg=(i==0?.035:i==1?.02:-.03)+(i==0?.11:i==1?.17:.2)*r1*r1,wd=.55+.4*r2;if(v<hg&&abs(fx-.5)<wd*.5){vec3 b=mix(vec3(.17,.14,.36),vec3(.03,.028,.075),fl*.5);
   vec2 g=vec2((fx-.5)/wd*(5.+floor(r2*5.)),v*(300.-70.*fl)),gi=floor(g);float lit=step(.74-.1*fl,h(gi+id*13.+fl))*step(.2,fract(g.x))*step(.35,fract(g.y));b+=vec3(1.,.70,.34)*lit*(.35+.65*h(gi+1.7))*(.55+.3*fl);c=b;}}
 // the one tall tower: stepped shaft, lit crown and a spire
 float du=abs(u-.19),tw=v<.20?.040:v<.27?.030:v<.325?.021:v<.36?.013:v<.40?.013*(1.-(v-.36)/.04)+.0022:v<.47?.0022:0.;
 if(du<tw&&v>-.6){vec3 b=vec3(.10,.085,.24)*(.7+.5*smoothstep(tw,0.,du));vec2 g=vec2(du*190.,v*210.),gi=floor(g);b+=vec3(1.,.74,.38)*step(.62,h(gi+3.))*step(.3,fract(g.x))*step(.4,fract(g.y))*.55*step(v,.325);
  b+=vec3(1.,.80,.46)*smoothstep(.31,.39,v)*step(v,.40)*.9+vec3(1.,.3,.2)*smoothstep(.006,0.,abs(v-.468))*2.;c=b;}
 return c;}
void main(){
 if(dot(vec4(w,1.),clip)<0.)discard;if(mode==3){frag=vec4(0.,0.,0.,1.);return;}
 vec3 V=normalize(eye-w),N=normalize(n);if(dot(V,N)<0.)N=-N;
 float al=abs(N.x)>.5?w.y:w.x,nv=max(dot(V,N),0.),fr=pow(1.-nv,4.);vec2 q=vec2(al,w.z);vec3 base=vec3(.5),emit=vec3(0.),refl=vec3(0.),sc=vec3(1.);float gloss=0.,sh=24.,sheen=0.,alpha=1.;
 if(k==31||k==51){vec2 p=k==51?uv:q;float S=.46;vec2 c=floor(p/S),f=fract(p/S);float t=h(c),t2=h(c+7.3);vec3 a=mix(vec3(.76,.50,.27),vec3(.90,.68,.40),t);a*=.80+.28*fbm(p*5.+t*20.)+.08*fbm(p*26.);
  a*=1.-.16*smoothstep(.2,.5,abs(f.x-.5))*t2-.10*smoothstep(.25,.5,abs(f.y-.5))*(1.-t2);float j=min(min(f.x,1.-f.x),min(f.y,1.-f.y))*S;a*=1.-.5*smoothstep(.005,.0015,j);base=a;gloss=.26;sh=22.;refl=env(reflect(-V,N))*.03;}
 else if(k==32){vec2 p=abs(N.z)>.5?w.xy:q;vec2 c=floor(p/.14),f=fract(p/.14);float t=h(c),st=fbm(vec2(p.x*3.,p.y*46.)+t*9.);base=vec3(.82,.56,.19)*(.5+.34*t+.3*st);base*=1.-.3*smoothstep(.05,0.,min(min(f.x,1.-f.x),min(f.y,1.-f.y)));
  gloss=.9;sh=10.;sc=vec3(1.,.78,.4);refl=env(reflect(-V,N))*vec3(1.,.72,.3)*.22*(.5+st);}
 else if(k==33||k==34){if(mode==1){frag=vec4(vec3(.74,.55,.36)*(.93+.07*vn(w.yz*3.+w.x)),1.);return;}base=vec3(.012,.008,.005);refl=env(reflect(-V,N))*vec3(.66,.47,.30)*.8;gloss=1.6;sh=500.;sc=vec3(1.,.8,.55);}
 else if(k==35){vec2 p=w.xy;float v1=fbm(p*1.1+2.6*vec2(fbm(p*.8+1.),fbm(p*.8+7.))),ve=smoothstep(.05,0.,abs(v1-.5)),v2=smoothstep(.03,0.,abs(fbm(p*2.7+11.)-.5));
  base=mix(vec3(.105,.052,.026),vec3(.26,.14,.07),fbm(p*2.2+v1*3.));base=mix(base,vec3(.60,.42,.24),ve*.65);base=mix(base,vec3(.80,.66,.48),v2*.35);
  vec2 t=abs(fract(p/.9)-.5)*.9;base*=1.-.4*smoothstep(.006,.002,.45-max(t.x,t.y));gloss=1.3;sh=220.;
  if(mode==2)alpha=.10+.62*pow(1.-nv,2.2);else refl=env(reflect(-V,N))*(.04+.5*fr);}
 else if(k==36){base=SP[int(uv.x+.5)];vec3 wn=vec3(vn(w.xy*8.+w.z*5.),vn(w.yz*8.+3.),vn(w.zx*8.+7.))-.5;float tf=1.;
  if(uv.y>.5&&N.z>.3){vec2 g=w.xy/.21;g.x+=.5*floor(g.y);vec2 f=fract(g)-.5;float d=length(f);tf=.62+.38*smoothstep(0.,.36,d);wn+=vec3(f*smoothstep(.5,.04,d)*5.,0.);}
  N=normalize(N+wn*.17);nv=max(dot(V,N),0.);base*=tf;gloss=.42;sh=14.;sheen=.55;sc=mix(vec3(1.),base,.5);}
 else if(k==37){base=vec3(.78,.71,.58)*(.88+.14*vn(w.xy*150.)+.07*fbm(w.xy*2.5));}
 else if(k==38){base=vec3(.30,.19,.05);refl=env(reflect(-V,N))*vec3(1.,.70,.28)*1.3;gloss=2.6;sh=140.;sc=vec3(1.,.82,.5);}
 else if(k==39){base=vec3(.020,.013,.010);refl=env(reflect(-V,N))*(.03+.55*fr);gloss=1.1;sh=200.;}
 else if(k==40){vec2 p=vec2(dot(w,vec3(.8,.6,.12)),dot(w,vec3(-.25,.3,.92)));float b=fbm(p*vec2(1.3,5.)+2.2*fbm(p*1.7));vec3 a=mix(vec3(.74,.50,.24),vec3(.96,.83,.58),smoothstep(.3,.62,b));a=mix(a,vec3(.40,.21,.09),smoothstep(.5,.3,b)*.8);
  a=mix(a,vec3(.98,.94,.84),smoothstep(.022,0.,abs(fbm(p*3.+5.)-.5))*.6);base=a;emit=a*.045;gloss=1.1;sh=110.;refl=env(reflect(-V,N))*(.03+.3*fr);}
 else if(k==41){float s=uv.x*61.7,tw=pow(.5+.5*sin(s+dot(V,vec3(31.,47.,23.))+tm*.6),10.),t2=pow(.5+.5*sin(s*1.7+dot(N,V)*9.),3.);emit=vec3(1.,.9,.74)*(.10+2.6*tw+.35*t2);base=vec3(.4,.38,.34);gloss=2.;sh=60.;}
 else if(k==42){base=mix(vec3(.028,.075,.026),vec3(.10,.19,.05),uv.x);gloss=.3;sh=18.;}
 else if(k==43){emit=sky(normalize(w-eye))*1.05;base=vec3(0.);refl=env(reflect(-V,N))*.035*(1.+6.*fr);gloss=.5;sh=700.;}
 else if(k==44){base=FP[int(uv.x+.5)];emit=base*.14;}
 else if(k==45){base=CP[int(uv.x+.5)];gloss=uv.y*1.1;sh=mix(16.,160.,uv.y);refl=env(reflect(-V,N))*uv.y*(.025+.35*fr);}
 else if(k==46){base=vec3(.17,.09,.04);refl=env(reflect(-V,N))*vec3(.95,.6,.3)*.6;gloss=1.5;sh=36.;sc=vec3(1.,.78,.5);}
 else if(k==47){base=vec3(.014,.018,.016);refl=env(reflect(-V,N))*(.07+.6*fr);gloss=1.8;sh=320.;}
 else if(k==48){float f=sin(al*36.+2.*sin(w.z*.9));emit=vec3(1.,.72,.40)*(.34+.3*f*f)*smoothstep(-.1,.7,w.z)*smoothstep(2.9,1.6,w.z);base=vec3(.5,.4,.28);}
 else if(k==49){emit=vec3(1.,.74,.42)*1.15*(.86+.14*vn(w.xy*50.+w.z*20.));base=vec3(0.);}
 else if(k==50){float x=fract(al/1.22),l=smoothstep(.006,.003,abs(x-.5));base=mix(vec3(.034,.020,.014)*(.8+.4*fbm(vec2(al*.7,w.z*9.))),vec3(.5,.34,.1),l);if(abs(N.z)>.5)base=vec3(.025,.016,.012);refl=env(reflect(-V,N))*(.02+.4*fr);gloss=.8;sh=160.;}
 else if(k==52){emit=vec3(1.,.80,.42)*3.2;base=vec3(0.);}
 else if(k==53){base=vec3(.80,.68,.50)*(.94+.08*fbm(w.xy*2.));}
 else if(k==54){vec2 p=w.xy;base=vec3(.74,.62,.46)*(.82+.22*fbm(vec2(p.x*1.5,p.y*9.)))*(1.-.3*smoothstep(.005,.002,.3-max(abs(fract(p.x/.6)-.5),abs(fract(p.y/.6)-.5))*.6));gloss=.8;sh=120.;refl=env(reflect(-V,N))*(.03+.3*fr);}
 else if(k==55){vec3 t=texture(decor,uv).rgb;base=t;emit=t*.16;gloss=.12;sh=40.;}
 else if(k==6){emit=vec3(1.,.76,.44)*1.9;base=vec3(0.);}
 else if(k==8){base=texture(decor,uv).rgb;gloss=.08;}
 float ao=1.;bool flr=k==35||k==37||k==54;
 if(abs(N.z)<.5)ao=.6+.4*smoothstep(0.,.5,w.z)*(k==31||k==51?1.:1.);else if(k!=36&&k!=42&&k!=44)ao=.5+.5*smoothstep(0.,.75,edge(w.xy));
 if(flr){for(int i=0;i<NC;i++){vec3 d=w-chars[i].xyz;ao*=1.-.55*smoothstep(.5,.08,length(d.xy))*step(abs(d.z),.3);}
  if(w.z<.4||w.z>3.2)for(int i=0;i<NS;i++){vec2 d=max(max(SB[i].xy-w.xy,w.xy-SB[i].zw),0.);ao*=1.-.5*smoothstep(.32,0.,length(d));}
  emit+=base*vec3(.42,.40,1.)*.5*moon(w.xy)*step(w.z,.1);}
 vec3 sp;vec3 d=lights(w,N,V,sh,sp);vec3 col=base*(vec3(.062,.043,.03)+d)*ao+sp*sc*gloss*ao+emit+refl*ao+base*d*sheen*pow(1.-nv,2.)*ao;
 frag=vec4(grade(col,w,eye),alpha);}`);
// people. Changes from the dorm: a clip plane for the mirrors, and evening dress: the sweater is drawn as a dinner jacket (shirt front, bow tie, satin lapels), shoes black.
const charPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec4 b;layout(location=2) in vec2 c;layout(location=3) in uvec4 bi;layout(location=4) in vec4 bw;layout(location=5) in vec4 mt;
uniform mat4 vp,model;uniform vec4 B[57];out vec3 w,n,rest;out vec2 uv;flat out int k;
void main(){vec4 r0=vec4(0.),r1=vec4(0.),r2=vec4(0.);for(int i=0;i<4;i++){int j=int(bi[i])*3;r0+=bw[i]*B[j];r1+=bw[i]*B[j+1];r2+=bw[i]*B[j+2];}
 vec4 P=vec4(a,1.);vec3 p=vec3(dot(r0,P),dot(r1,P),dot(r2,P)),q=vec3(dot(r0.xyz,b.xyz),dot(r1.xyz,b.xyz),dot(r2.xyz,b.xyz));
 vec4 W=model*vec4(p,1.);w=W.xyz;n=mat3(model)*q;rest=a;uv=c;k=int(mt.x+.5);gl_Position=vp*W;}`,`
in vec3 w,n,rest;in vec2 uv;flat in int k;uniform vec3 eye,sweater,hair,skin,trousers,shirt;uniform sampler2D atlas;out vec4 frag;
${LIGHTS}
void main(){if(dot(vec4(w,1.),clip)<0.)discard;vec3 V=normalize(eye-w),N=normalize(n);if(dot(V,N)<0.)N=-N;vec3 base;float gloss=.04,sh=20.;
 if(k<=4){vec4 q=texture(atlas,uv);if(q.a<.4)discard;base=q.rgb;if(k==1)base*=skin;if(k==2){base*=hair;gloss=.22;sh=18.;}if(k==3){base*=.78;gloss=.25;}}
 else if(k==5)base=vec3(.62,.385,.25)*skin;
 else if(k==6){base=sweater;gloss=.1;float dx=abs(rest.x-TUXX),z=rest.z;if(rest.y<TUXY){float vee=(TUXT-z)*TUXS;if(z>TUXB&&z<TUXT&&dx<vee){base=shirt;if(dx<.006&&z<TUXT-.07)base=shirt*.8;}else if(z>TUXB-.02&&z<TUXT+.02&&dx<vee+.035){gloss=.7;sh=30.;}
   if(z>TUXT-.065&&z<TUXT-.02&&dx<.055&&abs(z-(TUXT-.042))<.008+dx*.32)base=vec3(.012);}}
 else if(k==7)base=shirt;else if(k==8)base=trousers;else if(k==9){base=vec3(.016,.014,.014);gloss=.9;sh=50.;}else if(k==10)base=vec3(.04,.035,.03);else {base=vec3(.6,.6,.62);gloss=.8;}
 vec3 sp;vec3 d=lights(w,N,V,sh,sp);float rim=pow(1.-max(dot(N,V),0.),3.);
 vec3 col=base*(vec3(.062,.045,.034)+d*.95)+sp*gloss+base*rim*.25*d;frag=vec4(grade(col,w,eye),1.);}`.replace(/TUXX/g,'1.25').replace(/TUXY/g,'-.02').replace(/TUXT/g,'1.17').replace(/TUXB/g,'.86').replace(/TUXS/g,'.36'));
const glowPr=program(`layout(location=0) in vec2 a;uniform mat4 vp;uniform vec3 pos,rt,upv;uniform float size;out vec2 q;void main(){q=a;gl_Position=vp*vec4(pos+(rt*a.x+upv*a.y)*size,1.);}`,
`in vec2 q;uniform vec3 colr;out vec4 frag;void main(){float d=length(q);frag=vec4(colr*(.5*exp(-d*d*5.)+.16*exp(-d*2.2))*smoothstep(1.,.6,d),1.);}`);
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
function makeChar(x,y,h,look_){return {x,y,z:0,h,v:0,vx:0,vy:0,roll:0,pit:0,w:[1,0,0],ph:random(),idle:random(),clip:'idle',...look_}}
// idle, walk and jog are mixed by speed; the stride is tied to the distance covered, so feet do not slide
function animate(c,dt){const v=c.v,wr=clamp((v-WALK)/(RUN-WALK),0,1),ww=v<WALK?clamp(v/(WALK*.55),0,1):1-wr,T=[1-ww-wr,ww,wr],e=ease(10,dt);
 c.ph+=dt*max(v,.35)/mix(DW,DR,wr);c.idle+=dt/info.dur[c.clip];for(let i=0;i<3;i++)c.w[i]+=(T[i]-c.w[i])*e}
function setPose(c){pose.fill(0);const s=c.w[0]+c.w[1]+c.w[2];sample(c.clip,c.idle,c.w[0]/s);sample('walk',c.ph,c.w[1]/s);sample('run',c.ph,c.w[2]/s)}
// evening dress: "sweater" is the jacket, "shirt" the shirt front and collar
const TUX=(jacket,hair,skin,tr=[.022,.022,.026])=>({sweater:jacket,hair,skin,trousers:tr,shirt:[.92,.90,.86]});
const BLACK=[.022,.021,.024],MIDNIGHT=[.016,.024,.062],IVORY=[.80,.76,.66],BURG=[.11,.018,.026];
const LOOKS=[TUX(BLACK,[1,1,1],[1,1,1]),TUX(MIDNIGHT,[2.3,1.9,1.25],[1.06,1.03,1.02]),TUX(BLACK,[.42,.42,.5],[.70,.64,.60]),TUX(IVORY,[1.7,.85,.55],[1.1,1.06,1.08]),TUX(MIDNIGHT,[.7,.62,.55],[.9,.86,.84]),
 TUX(BLACK,[1.9,1.5,.9],[1.04,1,1]),TUX(BURG,[.5,.45,.45],[.8,.74,.7]),TUX(BLACK,[3.2,3.1,3.0],[1.02,.96,.94]),TUX(MIDNIGHT,[.3,.3,.34],[.62,.55,.5])];
const player=makeChar(START[0],START[1],0,LOOKS[0]);
const still=(x,y,h,l,clip='idle',z=0)=>({...makeChar(x,y,h,LOOKS[l]),still:1,clip,z});
const npcs=[still(3.2,3.9,PI-.5,1,'talk'),still(3.5,2.95,-.4,2),                                   // hall, by the console
 still(-5.6,12.2,PI/2,3,'sit'),still(-5.6,14.4,PI/2,7,'sit'),still(-2.0,10.9,.9,4,'talk'),still(-1.25,11.55,.9+PI,5),   // salon, west group and a pair near the hall
 still(2.9,16.75,PI,6,'sit'),still(-1.9,18.25,.35,2),still(4.9,11.6,-2.2,8,'talk'),still(4.25,10.95,.9,1),             // on the dark sofa, at the window, by the dining room
 still(10.3,3.3,0,5,'sit'),still(10.9,6.6,-2.4,4,'talk'),still(7.45,11.4,PI/2,7),still(-3.3,7.75,0,3,'idle',UZ)];   // sitting room, dining room, on the balcony
const chars=[player,...npcs];

// ---------- painted pictures ----------
function art(heroImg){const c=document.createElement('canvas');c.width=c.height=2048;const x=c.getContext('2d'),S=512;let s=7;const R=()=>(s=s*16807%2147483647)/2147483647;
 const at=(i,f)=>{x.save();x.translate((i%4)*S,floor(i/4)*S);x.beginPath();x.rect(0,0,S,S);x.clip();f();x.restore()};
 const grain=(n,a)=>{for(let i=0;i<n;i++){x.fillStyle=i%2?'rgba(0,0,0,'+a+')':'rgba(255,240,210,'+a+')';x.fillRect(R()*S,R()*S,2+R()*10,1+R()*3)}};
 // 0: an abstract in ochre, blue and rust (hall, dining room)
 at(0,()=>{x.fillStyle='#d9c9a3';x.fillRect(0,0,S,S);const cs=['#b4472a','#1f3a5f','#c8962e','#20201f','#e9dfc6','#6d7f5a','#8a2e2e'];for(let i=0;i<16;i++){x.save();x.translate(R()*S,R()*S);x.rotate((R()-.5)*1.6);x.fillStyle=cs[i%cs.length];const w=60+R()*190,h=40+R()*170;if(i%4==1){x.beginPath();x.arc(0,0,w*.4,0,7);x.fill()}else if(i%4==2){x.beginPath();x.moveTo(-w/2,h/2);x.lineTo(w/2,h/2);x.lineTo(0,-h/2);x.fill()}else x.fillRect(-w/2,-h/2,w,h);x.restore()}
  x.strokeStyle='#161514';x.lineWidth=7;for(let i=0;i<5;i++){x.beginPath();x.moveTo(R()*S,R()*S);x.quadraticCurveTo(R()*S,R()*S,R()*S,R()*S);x.stroke()}grain(900,.06)});
 // 1: black gesture on cream (salon, high)
 at(1,()=>{x.fillStyle='#e6dcc4';x.fillRect(0,0,S,S);x.strokeStyle='#17120f';x.lineCap='round';for(let i=0;i<7;i++){x.lineWidth=14+R()*46;x.beginPath();x.moveTo(60+R()*390,60+R()*390);x.bezierCurveTo(R()*S,R()*S,R()*S,R()*S,60+R()*390,60+R()*390);x.stroke()}x.fillStyle='#a8321f';x.fillRect(330,90,90,70);x.fillStyle='#c79a32';x.fillRect(70,360,130,50);grain(700,.05)});
 // 2: an old landscape in oils (hall)
 at(2,()=>{let g=x.createLinearGradient(0,0,0,S);g.addColorStop(0,'#3b4a55');g.addColorStop(.45,'#c9a66b');g.addColorStop(.62,'#e3c88a');g.addColorStop(1,'#2a2414');x.fillStyle=g;x.fillRect(0,0,S,S);
  [['#4b553f',300,60],['#2f3a28',345,80],['#1a2114',400,110]].forEach(([col,y0,a],i)=>{x.fillStyle=col;x.beginPath();x.moveTo(0,S);for(let p=0;p<=S;p+=8)x.lineTo(p,y0-a*.3*sin(p*.012+i*2)-a*.2*sin(p*.031+i));x.lineTo(S,S);x.fill()});
  x.fillStyle='#14190f';for(let i=0;i<7;i++){const px=30+i*70+R()*30,r=40+R()*50;x.beginPath();x.arc(px,330-R()*40,r,0,7);x.fill();x.fillRect(px-5,330,10,120)}x.fillStyle='rgba(255,225,160,.5)';x.beginPath();x.arc(360,210,30,0,7);x.fill();grain(1200,.07)});
 // 3: a still life: fruit and a decanter on a dark cloth (salon)
 at(3,()=>{let g=x.createRadialGradient(256,230,30,256,256,360);g.addColorStop(0,'#4a3320');g.addColorStop(1,'#0f0a07');x.fillStyle=g;x.fillRect(0,0,S,S);x.fillStyle='#2b130f';x.fillRect(0,360,S,152);
  [['#b5472b',170,350,48],['#c98a2c',250,360,42],['#7d2a1e',310,345,50],['#5e6b2c',215,318,30]].forEach(([c,px,py,r])=>{const gg=x.createRadialGradient(px-r*.3,py-r*.4,2,px,py,r);gg.addColorStop(0,'#f1d7a0');gg.addColorStop(.25,c);gg.addColorStop(1,'#120a06');x.fillStyle=gg;x.beginPath();x.arc(px,py,r,0,7);x.fill()});
  x.fillStyle='rgba(190,210,200,.35)';x.beginPath();x.moveTo(380,395);x.lineTo(372,250);x.quadraticCurveTo(360,200,392,180);x.lineTo(392,120);x.lineTo(412,120);x.lineTo(412,180);x.quadraticCurveTo(444,200,432,250);x.lineTo(424,395);x.fill();x.fillStyle='rgba(255,255,255,.5)';x.fillRect(384,200,5,120);grain(900,.06)});
 // 4: a page of music for the stands
 at(4,()=>{x.fillStyle='#efe8d6';x.fillRect(0,0,S,S);x.strokeStyle='#2a2622';x.fillStyle='#1a1715';for(let r=0;r<7;r++){const y0=46+r*66;x.lineWidth=1.5;for(let l=0;l<5;l++){x.beginPath();x.moveTo(34,y0+l*8);x.lineTo(478,y0+l*8);x.stroke()}
   for(let i=0;i<15;i++){const px=60+i*28+R()*8,py=y0+R()*36-2;x.beginPath();x.ellipse(px,py,5.5,4,-.4,0,7);x.fill();x.lineWidth=2;x.beginPath();x.moveTo(px+5,py);x.lineTo(px+5,py-24);x.stroke()}}x.fillRect(256-2,20,4,S-40)});
 // 5: bands of rust, gold and black (the large canvases)
 at(5,()=>{x.fillStyle='#14100d';x.fillRect(0,0,S,S);[['#8d3520',40,150],['#c49236',205,90],['#d9c7a0',305,40],['#5a1d16',360,110]].forEach(([c,y,h])=>{x.fillStyle=c;x.fillRect(26+R()*14,y,S-52-R()*20,h);for(let i=0;i<60;i++){x.fillStyle='rgba(0,0,0,.08)';x.fillRect(26+R()*450,y+R()*h,30+R()*90,2+R()*5)}});grain(1500,.05)});
 // 6: unused spare, 7: a seascape at dusk (landing, salon)
 at(7,()=>{let g=x.createLinearGradient(0,0,0,S);g.addColorStop(0,'#27304f');g.addColorStop(.5,'#b06a5a');g.addColorStop(.58,'#e9b27c');g.addColorStop(.6,'#25344a');g.addColorStop(1,'#0c1420');x.fillStyle=g;x.fillRect(0,0,S,S);
  for(let i=0;i<70;i++){x.fillStyle='rgba(240,190,140,'+(.05+R()*.2)+')';const y=310+R()*190;x.fillRect(180+R()*150-(y-310)*.2,y,20+R()*70+(y-310)*.3,2)}x.fillStyle='#10131a';x.beginPath();x.moveTo(0,310);x.lineTo(90,290);x.lineTo(150,306);x.lineTo(0,330);x.fill();grain(900,.06)});
 return c}
const tex=(im,rep)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,8);return t};
let atlasTex,decorTex;

// ---------- camera, input, game ----------
const keys={};let camYaw=0,camPitch=.1,dragging=false,state='intro',clock=0,free=null,sim=null,lastLook=-9,camD=2.9,camX=START[0],camY=START[1],camZ=0,fovK=0;
addEventListener('keydown',e=>{keys[e.code]=1;if(e.code==='KeyR'&&state==='done')reset();if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault()});addEventListener('keyup',e=>keys[e.code]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
const lookBy=(dx,dy,s)=>{camYaw+=dx*s;camPitch=clamp(camPitch+dy*s*.8,-.45,.65);lastLook=clock};
cv.addEventListener('pointerdown',e=>{dragging=true;if(state==='play'&&e.pointerType==='mouse'&&cv.requestPointerLock){const p=cv.requestPointerLock();p&&p.catch&&p.catch(()=>{})}});addEventListener('pointerup',()=>dragging=false);
addEventListener('pointermove',e=>{const lock=document.pointerLockElement===cv;if(lock||dragging)lookBy(e.movementX,e.movementY,lock?.0026:.005)});
const $=id=>document.getElementById(id);
function reset(){Object.assign(player,{x:START[0],y:START[1],z:0,h:0,v:0,vx:0,vy:0});camZ=0;camYaw=0;camX=player.x;camY=player.y;state='play';clock=0;lastLook=-9;$('end').style.opacity=0;$('toast').style.opacity=1;setTimeout(()=>$('toast').style.opacity=0,8000)}
const angd=(a,b)=>{let d=(a-b)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};
// walls stop only the part of a step that goes into them, so he slides along; furniture and people push him out the nearest side
function collide(c,ox,oy){if(!inA(c.x,c.y)){if(inA(c.x,oy)){c.y=oy;c.vy=0}else if(inA(ox,c.y)){c.x=ox;c.vx=0}else{c.x=ox;c.y=oy;c.vx=c.vy=0}}
 if(c.z<1)for(const [x0,y0,x1,y1] of BOXES)if(c.x>x0&&c.x<x1&&c.y>y0&&c.y<y1){const e=[c.x-x0,x1-c.x,c.y-y0,y1-c.y],i=e.indexOf(min(...e));if(i===0){c.x=x0;c.vx=min(c.vx,0)}else if(i===1){c.x=x1;c.vx=max(c.vx,0)}else if(i===2){c.y=y0;c.vy=min(c.vy,0)}else{c.y=y1;c.vy=max(c.vy,0)}}
 for(const n of npcs){const dx=c.x-n.x,dy=c.y-n.y,d=hypot(dx,dy);if(d<.5&&d>1e-4&&abs(n.z-c.z)<1){const k=(.5-d)/d;c.x+=dx*k;c.y+=dy*k;const vn=(c.vx*dx+c.vy*dy)/d;if(vn<0){c.vx-=vn*dx/d;c.vy-=vn*dy/d}}}}
function pad(){const g=navigator.getGamepads&&[...navigator.getGamepads()].find(p=>p&&p.connected);if(!g)return null;const dz=v=>abs(v||0)<.15?0:v,b=i=>g.buttons[i]&&g.buttons[i].pressed;
 return {f:-dz(g.axes[1]),r:dz(g.axes[0]),lx:dz(g.axes[2]),ly:dz(g.axes[3]),run:!!(b(0)||b(7)||b(10))}}
// scene hand-off: #next=<relative url> in the address sends the player on when he reaches Bianca; otherwise the end card shows
const NEXT=(/next=([^&]+)/.exec(location.hash)||[])[1];
function arrive(){state='done';$('end').style.opacity=1;if(NEXT){$('end').innerHTML='';setTimeout(()=>{location.href=decodeURIComponent(NEXT)},1700)}}
function update(dt){clock+=dt;const p=player;
 let f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),r=(keys.KeyD?1:0)-(keys.KeyA?1:0),run=keys.ShiftLeft||keys.ShiftRight;
 const turn=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0)+(keys.KeyE?1:0)-(keys.KeyQ?1:0);if(turn){camYaw+=turn*2.1*dt;lastLook=clock}
 const g=pad();if(g){f+=g.f;r+=g.r;run=run||g.run;if(g.lx||g.ly)lookBy(g.lx*dt*60,g.ly*dt*60,.045)}
 if(sim){f=sim.f;r=sim.r;run=sim.run}if(state!=='play')f=r=0;
 // the velocity eases toward where the stick or keys point, so starts, stops and changes of direction carry momentum
 const to=sim&&sim.to,m=to?1:min(1,hypot(f,r)),top=(run?RUN:WALK)*m,want=to?atan2(to[0]-p.x,to[1]-p.y):camYaw+atan2(r,f),v0=hypot(p.vx,p.vy),k=ease(m?(run?4.5:6.5):9,dt);
 p.vx+=((m?sin(want)*top:0)-p.vx)*k;p.vy+=((m?cos(want)*top:0)-p.vy)*k;const ox=p.x,oy=p.y;p.x+=p.vx*dt;p.y+=p.vy*dt;collide(p,ox,oy);p.v=hypot(p.vx,p.vy);p.z+=(floorZ(p.x,p.y)-p.z)*ease(14,dt);camZ+=(p.z-camZ)*ease(6,dt);
 const h0=p.h;if(p.v>.25)p.h+=angd(atan2(p.vx,p.vy),p.h)*ease(11,dt);else if(m)p.h+=angd(want,p.h)*ease(8,dt);
 const om=angd(p.h,h0)/max(dt,1e-4),acc=(p.v-v0)/max(dt,1e-4);p.roll+=(clamp(-om*p.v*.028,-.16,.16)-p.roll)*ease(7,dt);p.pit+=(clamp(acc*.012,-.05,.07)+.006*p.v-p.pit)*ease(6,dt);
 camX+=(p.x-camX)*ease(12,dt);camY+=(p.y-camY)*ease(12,dt);fovK+=((p.v>WALK+.4?1:0)-fovK)*ease(3,dt);
 if(m&&clock-lastLook>1.1)camYaw+=angd(p.h,camYaw)*ease(1.6,dt)*(.5+.5*cos(angd(p.h,camYaw)));
 const ct=camTarget();camD=ct.dist<camD?ct.dist:camD+(ct.dist-camD)*ease(4,dt);
 for(const n of npcs)n.v=0;
 for(const c of chars)animate(c,dt);
 if(state==='play'){const d=hypot(p.x-GOAL[0],p.y-GOAL[1]);$('goal').textContent='Find Bianca · '+d.toFixed(0)+' m';if(d<.8)arrive()}}
function camTarget(){const t=[camX,camY,1.52+camZ],d=[sin(camYaw)*cos(camPitch),cos(camYaw)*cos(camPitch),-sin(camPitch)],ok=s=>inC(t[0]-d[0]*s,t[1]-d[1]*s,t[2]-d[2]*s+.12);let dist=3.0;
 for(let s=.15;s<=3.01;s+=.15)if(!ok(s)){let a=s-.15,b=s;for(let i=0;i<5;i++){const m=(a+b)/2;ok(m)?a=m:b=m}dist=a;break}
 return {t,d,dist:max(dist,.6)}}
function camera(){if(free)return free;const {t,d,dist:far}=camTarget(),dist=min(camD,far);let o=.32*min(1,dist/2);if(!inC(t[0]-d[0]*dist+d[1]*o,t[1]-d[1]*dist-d[0]*o,t[2]-d[2]*dist+.12))o=0;const sx=d[1]*o,sy=-d[0]*o;
 return {eye:[t[0]-d[0]*dist+sx,t[1]-d[1]*dist+sy,t[2]-d[2]*dist+.12],at:[t[0]+sx,t[1]+sy,t[2]+.1],fov:.95+.07*fovK}}
// one pass over the whole scene from a given eye: rooms, people, then the lamp halos. clip is the half-space kept (mirror passes keep only what is in front of the glass).
function scene(vp,view,eye,clip,halos){
 gl.useProgram(hallPr.p);gl.uniformMatrix4fv(hallPr.u.vp,false,vp);gl.uniform3fv(hallPr.u.eye,eye);gl.uniform4fv(hallPr.u.clip,clip);gl.uniform1i(hallPr.u.mode,0);
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,decorTex);gl.bindVertexArray(hallVao);gl.drawArrays(gl.TRIANGLES,0,hallCount);
 gl.useProgram(charPr.p);gl.uniformMatrix4fv(charPr.u.vp,false,vp);gl.uniform3fv(charPr.u.eye,eye);gl.uniform4fv(charPr.u.clip,clip);gl.bindTexture(gl.TEXTURE_2D,atlasTex);gl.uniform1i(charPr.u.atlas,0);gl.bindVertexArray(heroVao);
 const fw=[-view[2],-view[6],-view[10]];
 for(const k of chars){const dx=k.x-eye[0],dy=k.y-eye[1],dz=k.z+.9-eye[2],dd=hypot(dx,dy);if(dd<(k===player?.45:.5)&&abs(dz)<1.6)continue;if(dd>26||dx*fw[0]+dy*fw[1]+dz*fw[2]<-1.2||clip[0]*k.x+clip[1]*k.y+clip[2]*(k.z+.9)+clip[3]<-.6)continue;
  setPose(k);const a=PI-k.h,ca=cos(a),sa=sin(a),cr=cos(k.roll),sr=sin(k.roll),cp=cos(k.pit),sp=sin(k.pit);
  // turn to the heading, then lean into corners and with acceleration, pivoting on the floor under him
  const R=[ca*cr,sa*cr,-sr, ca*sr*sp-sa*cp,sa*sr*sp+ca*cp,cr*sp, ca*sr*cp+sa*sp,sa*sr*cp-ca*sp,cr*cp].map(v=>v*SC),ox=-1.25,oz=.238;
  gl.uniformMatrix4fv(charPr.u.model,false,new Float32Array([R[0],R[1],R[2],0,R[3],R[4],R[5],0,R[6],R[7],R[8],0,k.x+R[0]*ox+R[6]*oz,k.y+R[1]*ox+R[7]*oz,k.z+R[2]*ox+R[8]*oz,1]));gl.uniform4fv(charPr.u.B,pose);
  for(const nm of ['sweater','hair','skin','trousers','shirt'])gl.uniform3fv(charPr.u[nm],k[nm]);gl.drawElements(gl.TRIANGLES,info.indices,gl.UNSIGNED_INT,0)}
 if(halos)glowsPass(vp,view,clip)}
function glowsPass(vp,view,clip){gl.useProgram(glowPr.p);gl.uniformMatrix4fv(glowPr.u.vp,false,vp);gl.uniform3f(glowPr.u.rt,view[0],view[4],view[8]);gl.uniform3f(glowPr.u.upv,view[1],view[5],view[9]);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);gl.bindVertexArray(glowVao);
 for(const g of glows){if(clip[0]*g.p[0]+clip[1]*g.p[1]+clip[2]*g.p[2]+clip[3]<0)continue;gl.uniform3fv(glowPr.u.pos,g.p);gl.uniform1f(glowPr.u.size,g.r);gl.uniform3fv(glowPr.u.colr,g.c);gl.drawArrays(gl.TRIANGLES,0,6)}
 gl.disable(gl.BLEND);gl.depthMask(true)}
// is any part of a mirror on screen, and is the eye on its bright side and in a room it can be seen from
function seen(m,vp,eye){if(m.n[0]*eye[0]+m.n[1]*eye[1]+m.n[2]*eye[2]+m.d<.02)return false;if(m.floor)return true;const z=m.zone;if(z&&(eye[0]<z[0]||eye[0]>z[2]||eye[1]<z[1]||eye[1]>z[3]))return false;
 let l=0,r=0,b=0,t=0,nr=0;for(const p of m.pts){const X=vp[0]*p[0]+vp[4]*p[1]+vp[8]*p[2]+vp[12],Y=vp[1]*p[0]+vp[5]*p[1]+vp[9]*p[2]+vp[13],W=vp[3]*p[0]+vp[7]*p[1]+vp[11]*p[2]+vp[15];if(W<.05){nr++;continue}if(X<-W)l++;else if(X>W)r++;if(Y<-W)b++;else if(Y>W)t++}
 const n=m.pts.length-nr;return n>0&&l<n&&r<n&&b<n&&t<n}
const NOCLIP=[0,0,0,1];
function draw(){const w=cv.clientWidth*min(devicePixelRatio||1,2)|0,hh=cv.clientHeight*min(devicePixelRatio||1,2)|0;if(testing){cv.width=1280;cv.height=720}else if(cv.width!==w||cv.height!==hh){cv.width=w;cv.height=hh}
 gl.viewport(0,0,cv.width,cv.height);gl.clearColor(.02,.015,.012,1);gl.stencilMask(255);gl.clearStencil(0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);
 const c=camera(),view=look(c.eye,c.at),vp=mmul(persp(c.fov,cv.width/cv.height,.12,90),view);
 const L=new Float32Array(NL*4),LC=new Float32Array(NL*4);lamps.slice(0,NL).forEach((l,i)=>{L.set([...l.p,l.i*(1+l.fl*(sin(clock*7+i*2.1)+.6*sin(clock*17.3+i)))],i*4);LC.set([...l.c,l.r],i*4)});for(let i=lamps.length;i<NL;i++)LC[i*4+3]=1;
 const CH=new Float32Array(NC*4);chars.slice(0,NC).forEach((k,i)=>CH.set([k.x,k.y,k.z,0],i*4));for(let i=chars.length;i<NC;i++)CH.set([999,999,0,0],i*4);
 for(const pr of [hallPr,charPr]){gl.useProgram(pr.p);gl.uniform4fv(pr.u.L,L);gl.uniform4fv(pr.u.LC,LC);gl.uniform4fv(pr.u.DL,DLv)}
 gl.useProgram(hallPr.p);gl.uniform4fv(hallPr.u.chars,CH);gl.uniform1f(hallPr.u.tm,clock);gl.uniform4fv(hallPr.u.MO,MOv);gl.uniform4fv(hallPr.u.MA,MAv);gl.uniform4fv(hallPr.u.SB,SBv);gl.uniform1i(hallPr.u.decor,0);
 scene(vp,view,c.eye,NOCLIP,false);
 // mirrors and the polished floor: mark the sheet in the stencil, clear it, draw the scene again as seen from behind the glass, then lay the tinted sheet over it
 const sheet=(m,mode)=>{gl.useProgram(hallPr.p);gl.uniformMatrix4fv(hallPr.u.vp,false,vp);gl.uniform3fv(hallPr.u.eye,c.eye);gl.uniform4fv(hallPr.u.clip,NOCLIP);gl.uniform1i(hallPr.u.mode,mode);gl.bindTexture(gl.TEXTURE_2D,decorTex);gl.bindVertexArray(hallVao);gl.drawArrays(gl.TRIANGLES,m.first,m.count)};
 gl.enable(gl.STENCIL_TEST);let id=0;
 for(const m of planes){if(!m.count||!seen(m,vp,c.eye))continue;id++;
  gl.colorMask(false,false,false,false);gl.depthMask(false);gl.depthFunc(gl.LEQUAL);gl.stencilFunc(gl.ALWAYS,id,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.REPLACE);sheet(m,0);
  gl.colorMask(true,true,true,true);gl.depthMask(true);gl.depthFunc(gl.ALWAYS);gl.depthRange(1,1);gl.stencilFunc(gl.EQUAL,id,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.KEEP);sheet(m,3);
  gl.depthRange(0,1);gl.depthFunc(gl.LESS);const e=c.eye,s=2*(m.n[0]*e[0]+m.n[1]*e[1]+m.n[2]*e[2]+m.d);
  scene(mmul(vp,m.R),mmul(view,m.R),[e[0]-s*m.n[0],e[1]-s*m.n[1],e[2]-s*m.n[2]],[m.n[0],m.n[1],m.n[2],m.d-.004],true);
  gl.enable(gl.BLEND);if(m.floor)gl.blendFunc(gl.ONE,gl.SRC_ALPHA);else gl.blendFunc(gl.ZERO,gl.SRC_COLOR);gl.depthFunc(gl.ALWAYS);sheet(m,m.floor?2:1);gl.disable(gl.BLEND);gl.depthFunc(gl.LESS)}
 gl.disable(gl.STENCIL_TEST);
 glowsPass(vp,view,NOCLIP);gl.bindVertexArray(null)}
let last=0;function loop(t){const dt=min(.05,(t-last)/1000||0);last=t;update(dt);draw();requestAnimationFrame(loop)}
(async()=>{const im=new Image;im.src=DATA.atlas;await im.decode();atlasTex=tex(im);decorTex=tex(art(im));
 $('start').onclick=()=>{$('title').style.display='none';reset()};addEventListener('keydown',e=>{if(e.code==='Enter'&&state==='intro')$('start').onclick()});
 // test hook: place the player, run the clock, optionally use a free camera, and return a picture
 window.demo={pos:()=>[player.x,player.y,state,player.z],info:()=>({verts:hallCount,lamps:lamps.length,downs:downs.length,shades:shades.length,glows:glows.length,mirrors:mirrors.length,boxes:BOXES.length}),
  shot(o){Object.assign(player,{x:o.x??player.x,y:o.y??player.y,h:o.h??player.h});if(o.v!==undefined){player.vx=sin(player.h)*o.v;player.vy=cos(player.h)*o.v}
  if(o.x!==undefined){player.z=floorZ(player.x,player.y);camX=player.x;camY=player.y;camZ=player.z}camYaw=o.yaw??(o.keep?camYaw:player.h);camPitch=o.pitch??(o.keep?camPitch:.1);free=o.cam||null;if(state!=='done'||o.x!==undefined)state='play';lastLook=o.auto?-9:1e9;$('title').style.display='none';
  sim={f:o.f??((o.v||0)>0?1:0),r:o.r??0,run:o.run??((o.v||0)>2),to:o.to};
  for(let i=0;i<(o.steps??60);i++){update(1/60);if(o.x!==undefined&&!o.move){player.x=o.x;player.y=o.y;camX=o.x;camY=o.y}}draw();return cv.toDataURL('image/jpeg',.93).split(',')[1]}};
 if(!testing)requestAnimationFrame(loop);else draw();window.ready=true})();
