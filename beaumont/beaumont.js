'use strict';
// The 13th Sign: the Beaumont Residence, Saturday 8 PM. One file of WebGL 2, no libraries.
// The engine is the dorm demo's; the scene section is new, and every engine change is listed in README.md.
const DATA=window.DATA,testing=location.search.includes('test');
const cv=document.getElementById('scene'),gl=cv.getContext('webgl2',{antialias:true,alpha:false,stencil:true,preserveDrawingBuffer:testing});
// "flat" values taken from a triangle's first corner: with the usual last corner WebKit on a Mac rewrites and keeps every index list it draws (the school took 8 GB instead of 2.4)
{const e=gl&&gl.getExtension('WEBGL_provoking_vertex');if(e)e.provokingVertexWEBGL(e.FIRST_VERTEX_CONVENTION_WEBGL)}
const {sin,cos,min,max,abs,PI,hypot,atan2,exp,floor,sqrt,random}=Math;
const SC=1.088,NL=20,ND=14;                                                 // lamps and downlights that can reach one room
const clamp=(x,a,b)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
function mmul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o}
function persp(fov,asp,n,f){const t=1/Math.tan(fov/2);return new Float32Array([t/asp,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0])}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=a=>{const l=hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]};
function look(e,c){const z=norm(sub(e,c)),x=norm(cross([0,0,1],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])}
function program(v,f){const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const sh=gl.createShader(t);gl.shaderSource(sh,'#version 300 es\nprecision highp float;precision highp int;\n#define NL '+NL+'\n#define ND '+ND+'\n#define NM '+moons.length+'\n'+s);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));gl.attachShader(p,sh)}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const k=gl.getActiveUniform(p,i).name.replace('[0]','');u[k]=gl.getUniformLocation(p,k)}return {p,u}}

// ---------- layout ----------
// The Beaumont Residence. x runs east, y north (into the house), z up, metres.
// Entrance hall (y 0 to 8) with the curved brass stair on its west side, climbing clockwise round the point (SCX,SCY) to a landing that
// looks into the salon; the double-height salon (y 8.3 to 19.5) with the skyline windows on its north wall; a mirrored passage east off
// the hall to the sitting room; the dining room two steps up off the salon's east wall.
const D2R=PI/180,HC=3.0,UZ=3.3,SH=6.4,WH=3.25;
const SCX=-1.6,SCY=4.4,R0=2.2,R1=3.5,RW=3.56,RD=2.1,F0=262*D2R,F1=142*D2R,FL=250*D2R,NR=20,RISE=UZ/NR,DPH=(F0-F1)/(NR-1);
const START=[0,1.0],GOAL=[3.85,18.15];
// rooms: each is drawn on its own with the lamps that reach it, and only when it can be seen from the room the camera is in.
// b: its plan (for choosing lamps); from: whose lamps shine into it; see: what is drawn from here; amb: light from below and from above; key: the lamp people and furniture throw shadows from
const ZONES=[{n:'hall',b:[-2.3,0,4.5,8.3],from:[0,1,4],see:[0,1,2,3,4],amb:[.10,.16]},{n:'stair',b:[-5.2,.8,.6,8.3],from:[1,0,4],see:[0,1,2,4,5],amb:[.10,.16]},{n:'passage',b:[4.5,4.6,7,6.4],from:[2,0,3],see:[0,1,2,3],amb:[.10,.14]},
 {n:'sitting',b:[7,2.6,12,8.2],from:[3,2],see:[3,2,0,1],amb:[.12,.17]},{n:'salon',b:[-6.5,8.3,6.5,19.5],from:[4,1,0,5],see:[4,0,1,2,5],amb:[.115,.17]},{n:'dining',b:[6.2,9.6,11.3,14.8],from:[5,4],see:[5,4,0],amb:[.12,.17]}];
const HALL=0,STAIR=1,PASS=2,SIT=3,SALON=4,DINE=5;
const lamps=[],glows=[],moons=[],downs=[],BOXES=[],mirrors=[];
// things drawn on their own, when on() says so: the scales as the pan goes down, the photograph turned to the wall, the courses on the plates
let CAKE=0;const XR=[];const xr=(z,on,f,hg)=>{const g=[];into(g,f);XR.push({g,z,on,hg});return XR[XR.length-1]};
const WARM=[1,.80,.56],AMBER=[1,.58,.26],CANDLE=[1,.76,.49],DUSK=[.40,.42,1];
const lamp=(p,i,c,g,fl=0,r=8)=>{lamps.push({p,i,c,fl,r,z:ZONE});if(g)glows.push({p:g.p,r:g.r,c:g.c||c})};
const glow=(p,r,c=WARM)=>glows.push({p,r,c});
// a patch of window light on the floor: corner, the edge along the window, and the direction it is thrown
function moon(x,y,ux,uy,vx,vy){const d=ux*vy-vx*uy;moons.push({o:[x,y,0,0],a:[vy/d,-vx/d,-uy/d,ux/d]})}
let sd=20061;const rnd=()=>(sd=sd*16807%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd();
const LIT=6,ART=8,PAR=31,GLD=32,MIR=33,MIRF=34,MAR=35,SILK=36,CRP=37,BRS=38,LAQ=39,ONX=40,CRY=41,LEAF=42,SKY=43,PET=44,CER=45,BRZ=46,GLS=47,SHEER=48,SHADE=49,PAN=50,PARU=51,FLAME=52,PLAS=53,TRAV=54,PIC=55,SILV=56,FUR=57;

/*#props13.js*/
const props=Props13(gl,DATA.props,{radius:.27,zone:()=>ZONE});
// ---------- geometry helpers ----------
// G is the list being filled (9 numbers a vertex: position, normal, uv, material). XF is the current placement: everything built inside place() is turned and moved.
let G=[],XF=null,FLOORZ=0,ZONE=0;const ZG=ZONES.map(()=>[]),GF=ZONES.map(()=>[]),zone=i=>{ZONE=i;G=ZG[i]};zone(HALL);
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
 if(!walk)BOXES.push([a[0]-.2,a[1]-.2,a[2]+.2,a[3]+.2])}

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
 mirrors.push({g,z:ZONE,n:ax==='x'?[dir,0,0]:[0,dir,0],d:-dir*w,zone,pts})}
// a recessed ceiling downlight: brass ring, glowing disc, and a cone of light straight down
function down(x,y,z,i=2.2){lathe(x,y,[[.05,z-.004],[.085,z-.014],[.1,z-.001]],BRS,{seg:12});lathe(x,y,[[0,z-.006],[.055,z-.006]],LIT,{seg:10});downs.push([x,y,z-.03,i,ZONE]);glow([x,y,z-.03],.16)}
// a framed picture with its own brass picture light
function painting(ax,pos,dir,c,z,id,sc=1,i=.9){const h=ax==='x'?(dir>0?PI/2:-PI/2):(dir>0?0:PI),e=props.index['pic_'+id],top=e.max[2]*sc,p=out(ax,pos,dir,c,.012,z);props.put('pic_'+id,...p,h,{s:sc});
 const B=onWall(ax,pos,dir,c),w=min(.28,e.max[0]*sc*.5);B(0,.16,-.008,.008,z+top+.06,z+top+.076,BRS);B(.12,.19,-w,w,z+top+.04,z+top+.08,BRS);glow(out(ax,pos,dir,c,.17,z+top+.02),.2);lamp(out(ax,pos,dir,c,.5,z+top*.55),i,WARM,null,0,2.6)}
// a wall lamp: a brass arm with two candle bulbs under small silk shades
function sconce(ax,pos,dir,c,z,i=1.1,rr_=4.2){const o=(d,t,zz)=>ax==='x'?[pos+dir*d,c+t,zz]:[c+t,pos+dir*d,zz],P=o(.02,0,z);blob(...P,ax==='x'?.02:.05,ax==='x'?.05:.02,.1,BRS,{nu:10,nv:6});
 for(const s of [-1,1]){tube([o(.02,0,z-.02),o(.1,s*.07,z-.07),o(.14,s*.13,z-.02),o(.14,s*.13,z+.03)],.008,BRS,{sides:5});const q=o(.14,s*.13,z);lathe(q[0],q[1],[[.07,z+.04],[.045,z+.16]],SHADE,{seg:10})}const g=o(.2,0,z+.1);lamp(o(.34,0,z+.12),i,WARM,{p:g,r:.42},0,rr_)}

// ---------- furniture ----------
// everything here is built round the origin facing +y and put in the room with place(x,y,turn,...). Silk colours: 0 peach 1 cream 2 blush 3 espresso 4 gold 5 ivory 6 black 7 champagne
function cushion(x,y,z,s,col,rz=0,rx=.3){blob(x,y,z,s,s*.34,s,SILK,{e1:.62,e2:.5,rz,rx,u:col,nu:10,nv:6})}
// Tufted sofas and tub chairs: the seats made for the Altair, in silk and on brass. f builds them where the club has them; here they are brought to the origin and turned to face +y
const PZ=0;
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
 box(cx-1.4,21.172,z+.02,cx+1.4,21.2,z+.055,LAQ)}

// lounge chair at x: a tub with a channelled inside on a steel swivel foot, facing +y
function seatChair(x){const y=19.24,z=PZ,pl=(p,q)=>[x+p,y+q],U=seat_u(.283,.53,.282,0,(p,q)=>[x+p,18.992+q]),T=U.T,H=t=>z+.73-.16*seat_ease(.16,T-.08,abs(t)),zb=z+.262;
 seat_turn(x,y,z,[[.225,0],[.227,.005],[.223,.011],[.17,.017],[.085,.028],[.042,.05],[.03,.09],[.03,.14],[.06,.158],[.13,.162]],22,38);
 seat_pad(pl,-.372,.372,-.339,.305,[.08,.355],[[.17,z+.155],[.09,z+.162],[.035,z+.182],[.008,z+.212],[0,z+.24],[.005,z+.256],[.014,zb],[.13,zb+.002]],65,{nc:7,pipe:[.006,z+.259,.0045,38]});
 seat_pad(pl,-.277,.277,-.25,.335,[.05,.25],seat_edge(zb,z+.446),65,{nc:5,close:.018,pipe:[.0055,z+.428,.0072],sink:(p,q)=>.015*exp(-((p/.15)**2)-((q-.02)/.15)**2)});
 const R=.05;seat_wrap(U,.088,zb,H,R,U.steps(-T+R,T-R,9,1));
 const N=15,E=T-.06,S=[];for(let i=0;i<N;i++)for(const f of [0,.08,.28,.5,.72,.92])S.push([(-1+2*(i+f)/N)*E,sqrt(1-(2*f-1)**2)]);S.push([E,0]);
 const zt=t=>H(t)-.05;seat_grid([[0,.6],[.35,1],[.75,1],[1,.4]].map(([f,k])=>S.map(([t,b])=>[...U(t,.003-.026*b*k),z+.38+(zt(t)-z-.38)*f])),65,0,{to:[x,y+.1,z+.9]});
 seat_tube(U.steps(-E,E,9,1).map(t=>[...U(t,-.003),zt(t)+.002]),.007,65,4)}

function seatHere(f,ox,oy,turn,col,sx=1){const T=[],o=XF;XF=null;into(T,f);XF=o;const g=turn?-1:1;for(let i=0;i<T.length;i+=9){const p=tp([(T[i]-ox)*g*sx,(T[i+1]-oy)*g,T[i+2]]),n=tn(norm([T[i+3]*g/sx,T[i+4]*g,T[i+5]])),m=T[i+8];G.push(...p,...n,m===65?col+(T[i+6]>4.6?.2:0):0,m===65?.2:0,m===65?SILK:m===38?BRS:LAQ)}}
const SEATS=[];                                                              // where someone sitting has their root: x, y, z, heading
const seatPt=(x,y,z)=>{const p=tp([x,y,z]);return {x:p[0],y:p[1],z:p[2],h:XF?atan2(-XF.s,XF.c):0}};
function tufted(col,sx=1){seatHere(()=>seatSofa(0),0,21.517,1,col,sx);solid(-1.5*sx,-.44,1.5*sx,.44);return [-.75,0,.75].map(x=>seatPt(x*sx,.26,.035))}
function tub(col){seatHere(()=>seatChair(0),0,19.24,0,col);solid(-.38,-.36,.38,.32);return [seatPt(0,.2,.0)]}
// a French armchair from the prop pack, covered in silk
const COV={peach:[.95,.56,.40],cream:[.93,.85,.70],blush:[.92,.62,.58],ivory:[.96,.92,.84],gold:[.80,.58,.28],black:[.10,.09,.10],plum:[.36,.12,.20]};
function bergere(x,y,h,c='cream',arm=0){const it=arm?props.put('armchair',x,y,0,h,{s:1.02,tint:[...COV[c],1]}):props.put('green_chair',x,y,0,h,{s:1.06,tint:[...COV[c],2]}),q=props.seat(it);return {x:q.x,y:q.y,z:q.z,h:q.h}}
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
function stand(){for(let i=0;i<3;i++){const a=i/3*2*PI+.5;tube([[0,0,.3],[cos(a)*.24,sin(a)*.24,.01]],.007,LAQ,{sides:4})}tube([[0,0,.3],[0,0,.92]],.008,LAQ,{sides:5});
 const D=(y0,z0,y1,z1,w,m,uv)=>quad([-w,y0,z0],[w,y0,z0],[w,y1,z1],[-w,y1,z1],m,uv);D(.05,.80,-.09,1.01,.17,LAQ);D(.07,.805,.05,.80,.17,LAQ);D(.053,.812,-.08,1.0,.145,PIC,cell(4));solid(-.2,-.2,.2,.2)}   // (fix-clipping) the tripod and desk block him (was walk-through)

// ---------- plants ----------
function leaf(a,b,wd,u=rnd(),m=LEAF){const d=sub(b,a);let s=cross(d,[0,0,1]);if(hypot(...s)<1e-5)s=[1,0,0];s=norm(s);const q=[a[0]+d[0]*.4,a[1]+d[1]*.4,a[2]+d[2]*.4];quad(a,[q[0]+s[0]*wd,q[1]+s[1]*wd,q[2]+wd*.25],b,[q[0]-s[0]*wd,q[1]-s[1]*wd,q[2]+wd*.25],m,[u,0,u,0])}
// one arching palm frond: a stalk with leaflets down both sides that lean toward the tip and droop
function frond(b,az,len,up,droop,o={}){const n=o.n||20,wl=o.wl||.3,dx=cos(az),dy=sin(az),P=t=>[b[0]+dx*len*t*(1-.12*t),b[1]+dy*len*t*(1-.12*t),b[2]+up*t-droop*t*t],pts=[];for(let i=0;i<=8;i++)pts.push(P(i/8));tube(pts,t=>.009*(1-.7*t),LEAF,{sides:4,u:.2});
 for(let i=0;i<n;i++){const t=.2+.8*i/(n-1),p=P(t),l=wl*(.45+.75*sin(PI*min(1,t*1.1)))*rr(.85,1.1),fw=.5-.1*t;
  for(const s of [-1,1]){const lx=-dy*s*(1-fw*.3)+dx*fw,ly=dx*s*(1-fw*.3)+dy*fw;leaf(p,[p[0]+lx*l,p[1]+ly*l,p[2]-l*(.22+.4*t)],.024+.02*(1-t),.25+.6*t+rr(-.2,.2))}}
 const e=P(1);leaf(e,[e[0]+dx*wl*.6,e[1]+dy*wl*.6,e[2]-wl*.4],.018)}
function pot(r,h,m=BRS,o={}){lathe(0,0,[[0,0],[r*.72,0],[r,h*.86],[r*1.05,h],[r*.9,h],[r*.9,h-.03]],m,{seg:16,...o});lathe(0,0,[[0,h-.04],[r*.9,h-.04]],CER,{seg:12,u:1,v:0});solid(-r,-r,r,r)}
function palm(h,n=9,o={}){const ph=o.ph||.42;pot(o.pr||.24,ph,o.pm||LAQ,o.po||{});for(let i=0;i<n;i++){const az=i/n*2*PI+rr(-.3,.3),lean=rr(.06,.3),hh=h*rr(.45,.72)*(i%3?1:.7),top=[cos(az)*lean*hh*.5,sin(az)*lean*hh*.5,ph+hh];
  tube([[cos(az)*.05,sin(az)*.05,ph-.03],[top[0]*.4,top[1]*.4,ph+hh*.5],top],.011,LEAF,{sides:4,u:.1});frond(top,az+rr(-.25,.25),h*rr(.36,.52),h*rr(.1,.2),h*rr(.2,.36),{n:o.nl||20,wl:h*.135})}}
// lady palm (ref 2): canes with fans of fingers
function fanpalm(h,n=7){pot(.25,.40,LAQ);for(let i=0;i<n;i++){const az=rr(0,2*PI),r0=rr(.03,.12),hh=h*rr(.5,1),bx_=cos(az)*r0,by=sin(az)*r0;tube([[bx_,by,.35],[bx_*1.6,by*1.6,hh]],.011,LEAF,{sides:4,u:0});
  const nf=3+floor(rnd()*3);for(let f=0;f<nf;f++){const fa=rr(0,2*PI),fz=hh*rr(.5,1),c=[bx_*1.5+cos(fa)*.24,by*1.5+sin(fa)*.24,fz+.1];tube([[bx_*1.5,by*1.5,fz],c],.005,LEAF,{sides:3,u:.2});
   for(let j=0;j<8;j++){const t=(j/7-.5)*2.5,d=fa+t,l=rr(.24,.36);leaf(c,[c[0]+cos(d)*l,c[1]+sin(d)*l,c[2]+.02-.16*abs(t)*l],.03)}}}}
// an indoor tree: trunk, a few limbs and a cloud of small leaves (ref 4, top right)
function ficus(h,R){pot(.32,.5,LAQ);tube([[0,0,.45],[.05,.02,h*.3],[-.04,.06,h*.52]],t=>.04-.015*t,CER,{sides:6,u:2,v:.1});const tips=[];
 for(let i=0;i<6;i++){const a=i/6*2*PI+rr(-.4,.4),r=R*rr(.35,.75),e=[cos(a)*r,sin(a)*r,h*rr(.62,.9)];tips.push(e);tube([[-.04,.06,h*.5],[e[0]*.5,e[1]*.5,h*.6],e],t=>.02-.014*t,CER,{sides:4,u:2,v:.1})}
 for(let i=0;i<520;i++){const c=tips[i%6],a=rr(0,2*PI),e=rr(-1,1),r=R*.5*rnd()**.5,p=[c[0]+cos(a)*r*sqrt(1-e*e),c[1]+sin(a)*r*sqrt(1-e*e),c[2]+e*r*.75],d=rr(0,2*PI),l=rr(.1,.17);leaf(p,[p[0]+cos(d)*l,p[1]+sin(d)*l,p[2]-l*rr(.2,.9)],.035)}}
function bush(r=.34){pot(.24,.34,LAQ);for(let i=0;i<260;i++){const a=rr(0,2*PI),e=rr(-.5,1),q=r*rr(.55,1),p=[cos(a)*q*sqrt(1-e*e),sin(a)*q*sqrt(1-e*e),.42+r*.6+e*q*.7],l=rr(.06,.1);leaf(p,[p[0]+cos(a+rr(-1,1))*l,p[1]+sin(a+rr(-1,1))*l,p[2]+rr(-.04,.05)],.022)}}
// flowers: 0 pink, 1 white, 2 yellow, 3 magenta
function flower(p,s,col,az){const e=[-sin(az),cos(az)];for(let k=0;k<5;k++){const t=k/5*2*PI+.3;leaf(p,[p[0]+e[0]*cos(t)*s+cos(az)*s*.25,p[1]+e[1]*cos(t)*s+sin(az)*s*.25,p[2]+sin(t)*s],s*.42,col,PET)}}
function orchid(col=0,n=2){lathe(0,0,[[0,0],[.06,0],[.075,.1],[0,.1]],CER,{seg:10,u:0,v:.8});for(let i=0;i<5;i++){const a=rr(0,6.28),l=rr(.16,.26);leaf([0,0,.1],[cos(a)*l,sin(a)*l,.14],.04)}
 for(let s=0;s<n;s++){const a=rr(0,6.28),hg=rr(.42,.62),P=t=>[cos(a)*.34*t*t,sin(a)*.34*t*t,.1+hg*sin(t*PI*.6)],pts=[];for(let i=0;i<=8;i++)pts.push(P(i/8));tube(pts,.004,LEAF,{sides:3,u:.3});for(let j=0;j<7;j++)flower(P(.45+.55*j/6),.036,col,a+(j%2?1.3:-1.3))}}
function lilies(col=0,sc=1){lathe(0,0,[[0,0],[.06,0],[.07,.03],[.1,.26],[.115,.34],[.085,.38],[.08,.42]],CER,{seg:12,smooth:1,u:0,v:.8});
 for(let i=0;i<8;i++){const a=rr(0,6.28),l=rr(.2,.5)*sc,h=rr(.75,1.1)*sc,P=t=>[cos(a)*l*t,sin(a)*l*t,.4+(h-.4)*t**.8];tube([P(0),P(.5),P(1)],.005,LEAF,{sides:3,u:.3});const e=P(1);for(let k=0;k<3;k++)flower([e[0]+rr(-.05,.05),e[1]+rr(-.05,.05),e[2]+rr(-.04,.04)],.065*sc,col,rr(0,6.28))}
 for(let i=0;i<7;i++){const a=rr(0,6.28),l=rr(.5,.95)*sc,m=[cos(a)*l*.5,sin(a)*l*.5,.42+l*.6],e=[cos(a)*l,sin(a)*l,.42+l*.4];leaf([0,0,.4],m,.03);leaf(m,e,.028)}}
// sculpture: polished bronze forms on a lacquer plinth (ref 2 and 3), and black plates on a brass drum (ref 1)
function bronze(x,y,h,ph=1.0,s=2.1,name='horse_bust',tint=[1.5,.86,.42,4]){place(x,y,-h,()=>{box(-.3,-.36,0,.3,.36,ph,LAQ);box(-.31,-.37,ph-.02,.31,.37,ph,BRS);box(-.31,-.37,.05,.31,.37,.065,BRS);solid(-.3,-.36,.3,.36)});props.put(name,x,y,ph,h,{s,tint,solid:false})}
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
into(GF[HALL],()=>pz(0,-5.4,0,4.5,8.3,MAR));into(GF[PASS],()=>pz(0,4.5,4.6,7,6.4,MAR));into(GF[SALON],()=>pz(0,-6.5,8.3,6.5,19.5,MAR));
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
// front door: a lacquer frame, and two leaves (drawn on their own, see DOORS) with brass plates and pulls
const DOOR={x:0,y:0,z:0,hw:.9,h:2.5};box(-1.06,-.1,0,-.9,.1,2.62,LAQ);box(.9,-.1,0,1.06,.1,2.62,LAQ);box(-1.06,-.1,2.5,1.06,.1,2.62,LAQ);
const DOORS=[-1,1].map(sd=>{const g=[];into(g,()=>{const s=-sd;place(sd*.9,0,0,()=>{box(0,0,.006,s*.895,.05,2.494,LAQ);for(const [y0,y1] of [[.05,.058],[-.008,0]]){box(s*.04,y0,.03,s*.855,y1,.32,BRS);box(s*.70,y0,.9,s*.84,y1,1.5,BRS);
  for(const [z0,z1] of [[.42,.82],[1.6,2.4]]){box(s*.08,y0,z0,s*.60,y1,z0+.012,BRS);box(s*.08,y0,z1,s*.60,y1,z1+.012,BRS);box(s*.08,y0,z0,s*.092,y1,z1,BRS);box(s*.588,y0,z0,s*.60,y1,z1+.012,BRS)}}
  for(const y of [.09,-.04])tube([[s*.77,y,.95],[s*.77,y+(y>0?.03:-.03),1.0],[s*.77,y+(y>0?.03:-.03),1.4],[s*.77,y,1.45]],.014,BRS,{sides:6})})});return {g,x:sd*.9,y:0,dir:-sd,a:0}});
// east wall: the black carved console under a tall bronze mirror, candles and white lilies on it
mirror('x',4.5,-1,1.3,3.7,1.02,2.55,[-4,0,4.5,10],.6);
{const t=props.put('console',4.5-.32,2.5,0,-PI/2);props.on(t,'candelabra',-.52,0,0,{s:.8});props.on(t,'candelabra',.52,0,0,{s:.8});glow([4.2,1.98,1.6],.4,CANDLE);glow([4.2,3.02,1.6],.4,CANDLE);lamp([4.0,2.5,1.75],1.5,CANDLE,null,.03,4.2);place(4.2,2.5,0,()=>lilies(1,.9),.95)}
// a car key of 2006: a fob (black plastic, dark leather, now and then a colour) with a little silver badge on it, a steel blade out of one end with its cuts,
// a ring through the other. Along +x to the blade's tip, flat in x-y, thin in z; k scales it (1: 0.105 m from the ring to the tip). Used in the pans and in hands.
function carKey(fob=1,ring=1,k=1,badge=1){const S=v=>v*k;blob(S(-.006),0,0,S(.024),S(.0135),S(.0072),CER,{e1:.45,e2:.55,nu:10,nv:6,u:fob,v:.75});
 if(badge)lathe(S(-.004),0,[[0,S(.0071)],[S(.006),S(.0071)],[S(.006),S(.0077)],[0,S(.0077)]],SILV,{seg:10});
 box(S(.016),S(-.0042),S(-.0013),S(.072),S(.0042),S(.0013),SILV);box(S(.072),S(-.0042),S(-.0013),S(.079),S(.0018),S(.0013),SILV);
 for(const x of [.026,.038,.05,.062])box(S(x),S(.0042),S(-.0014),S(x+.006),S(.0062),S(.0014),SILV);
 if(ring){const C=[...Array(11)].map((_,i)=>{const a=i/10*2*PI;return [S(-.04+.011*cos(a)),S(.011*sin(a)),0]});tube(C,S(.0016),SILV,{sides:4})}}
// the round table in the middle, and on it Mrs. Beaumont's scales, with everybody's keys in the pans
const SCALES=[1.5,4.1];props.put('round_table',...SCALES,0,0,{s:.84,round:true,tint:[.42,.30,.26,3]});
const scales=(tilt,extra=0)=>place(SCALES[0],SCALES[1],.0,()=>{const t=o=>o;lathe(0,0,[[0,0],[.17,0],[.175,.012],[.16,.022],[.13,.028],[.06,.045],[.03,.075],[.022,.12],[.032,.15],[.020,.18],[.018,.40],[.030,.42],[.018,.44],[.016,.66],[.034,.685],[.026,.71],[.012,.73],[.02,.75],[0,.775]],BRS,{seg:20,smooth:1});
 const c=cos(tilt),s=sin(tilt),B=u=>[u*c,0,.69+u*s+.03*(1-(u/.36)**2)];tube([-.36,-.27,-.15,-.05,0,.05,.15,.27,.36].map(B),u=>.006+.008*sin(u*PI),BRS,{sides:8});
 for(const g of [-1,1]){const e=B(g*.36),pz_=e[2]-.40;blob(...e,.014,.014,.02,BRS,{nu:8,nv:6});for(let i=0;i<3;i++){const a=i/3*2*PI+.5;tube([e,[e[0]+cos(a)*.155,sin(a)*.155,pz_+.03]],.0022,BRS,{sides:4})}
  lathe(e[0],0,[[0,pz_-.012],[.07,pz_-.008],[.13,pz_+.008],[.165,pz_+.032],[.16,pz_+.034],[.125,pz_+.014],[0,pz_]],BRS,{seg:24,smooth:1});let q=g>0?11:5;const R=()=>(q=q*16807%2147483647)/2147483647;
  for(let i=0;i<13;i++){const a=R()*6.28,r=.105*sqrt(R()),x=e[0]+cos(a)*r,y=sin(a)*r,z=pz_+.016+.026*R()*(1-r/.13),d=R()*6.28,f=[1,1,2,1,7,1,2,1,6,1,1,2,9][i];place(x,y,d,()=>carKey(f,i%3!==1,.82,0),z)}
  // his own, once it is in: black, no tag, lying on top in the middle of the pan
  if(g>0&&extra)place(e[0]-.01,.012,.5,()=>carKey(9,0,1,1),pz_+.064);
  // the three tags he has seen today, lying on top: two curls (the cream car at the Solarium), a bull's head (Grant's), an arrow (Alexander's)
  for(const [kind,tx,ty,ta] of g<0?[[0,-.035,.04,.4],[1,.045,-.03,-1.1]]:[[2,.02,.05,2.2]])place(e[0]+tx,ty,ta,()=>{
   lathe(0,0,[[0,0],[.034,0],[.036,.002],[.034,.0045],[0,.0045]],SILV,{seg:18});box(.034,-.0045,0,.07,.0045,.003,SILV);box(.06,.0045,0,.07,.01,.003,SILV);
   const G=(pts,r=.0027)=>tube(pts.map(([x,y])=>[x*1.35,y*1.35,.006]),r,LAQ,{sides:4}),arc=(cx,cy,r,a0,a1,n=8)=>[...Array(n+1)].map((_,k)=>{const a=a0+(a1-a0)*k/n;return [cx+cos(a)*r,cy+sin(a)*r]});
   if(kind===0){G(arc(-.006,.006,.0055,0,2*PI));G(arc(.006,-.006,.0055,0,2*PI));G(arc(-.006,.006,.012,PI*1.0,PI*.05,7));G(arc(.006,-.006,.012,0,-PI*.95,7))}
   else if(kind===1){G(arc(0,-.004,.0075,0,2*PI));G(arc(0,.009,.011,PI*1.05,PI*-.05,8))}
   else{G([[-.014,-.014],[.014,.014]]);G([[.014,.014],[.004,.012]]);G([[.014,.014],[.012,.004]]);G([[-.006,-.010],[-.010,-.006]])}},pz_+.058)}},.84);
const SCALEV=[xr(HALL,()=>scaleAt()===0,()=>scales(0,0)),...[0,1,2,3,4,5].map(i=>xr(HALL,()=>scaleAt()===i+1,()=>scales(-.024*i,1)))];
// south wall, right of the door: a silk bench under the valley; a brass stand for umbrellas
place(2.95,.42,0,()=>{blob(0,0,.36,.85,.24,.09,SILK,{e1:.4,e2:.25,u:2,v:1,nu:20,nv:10});for(const sx of [-1,1])for(const sy of [-1,1])tube([[sx*.74,sy*.17,0],[sx*.72,sy*.16,.3]],.018,BRS,{sides:8});box(-.76,-.19,.26,.76,.19,.29,BRS);solid(-.85,-.24,.85,.24)});painting('y',0,1,2.95,1.72,'B-01',.95);
painting('y',8,-1,3.72,1.68,'A-02',.95);sconce('x',4.5,-1,4.22,1.95,1.3);
// in the curve of the stair: the bronze horse on its plinth, and a tall palm lit from below
bronze(-2.35,4.2,2.5,.95,2.1);place(-3.0,5.2,0,()=>palm(2.5,12,{pr:.27,ph:.46}));lamp([-2.6,5.0,.25],1.3,AMBER,null,0,4.4);props.put('plant_tree',3.95,7.35,0,.6,{s:1.25});
chandelier(1.5,4.1,2.46,.42,HC,0,4.2);
down(-2.45,4.25,HC,3.6);down(0,.6,2.76,2.6);down(2.95,.5,2.76,3.0);down(-.4,6.0,HC,2.2);down(.8,7.7,2.76,2.2);down(4.1,7.2,2.76,2.4);down(-.5,2.6,HC,2.2);

zone(STAIR);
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
 tube(rail,.052,BRS,{sides:14});for(let i=3;i<90;i+=6)tube([rail[i],rail[i].map((v,k)=>mix(v,rail[i+1][k],.32)),rail[i].map((v,k)=>mix(v,rail[i+1][k],.64))],.060,BRZ,{sides:14});   // a heavy brass rail with dark bands (the third reference)
 lathe(rail[rail.length-1][0],rail[rail.length-1][1],[[0,.865],[.075,.872],[.09,.905],[.075,.94],[0,.95]],BRS,{seg:16,smooth:1});
 lathe(O[0],O[1],[[0,0],[.1,0],[.1,.025],[.06,.045],[.04,.1],[.04,.76],[.065,.8],[.065,.83],[.045,.86],[.07,.895],[0,.9]],BRS,{seg:14});BOXES.push([O[0]-.3,O[1]-.3,O[0]+.3,O[1]+.3]);
 for(let i=0;i<7;i++){const t=p0+i/7*2*PI,q=[O[0]+.2*cos(t),O[1]+.2*sin(t)];if(hypot(q[0]-SCX,q[1]-SCY)<R0+.03)tube([[q[0],q[1],0],[q[0],q[1],.9]],.009,BRS,{sides:5})}
 // balusters, three to a tread, and a thin lower rail
 for(let k=1;k<NR;k++)for(const f of [.1,.37,.63,.9]){const p=F0-(k-1+f)*DPH;tube([pol(R0+.04,p,k*RISE),pol(R0+.04,p,zs(p)+.93)],.0075,BRS,{sides:5})}
 // between them, one upright strip of polished bronze to each tread
 for(let k=1;k<NR;k++){const a=F0-(k-.58)*DPH,b=F0-(k-.42)*DPH;quad(pol(R0+.036,a,zs(a)+.16),pol(R0+.036,b,zs(b)+.16),pol(R0+.036,b,zs(b)+.90),pol(R0+.036,a,zs(a)+.90),MIRF);quad(pol(R0+.046,b,zs(b)+.16),pol(R0+.046,a,zs(a)+.16),pol(R0+.046,a,zs(a)+.90),pol(R0+.046,b,zs(b)+.90),MIRF)}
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
for(const pd of [236,203,170]){const p=pd*D2R,z=zs(p)+2.05,q=pol(RW-.1,p,z);lathe(q[0],q[1],[[.0,z-.2],[.025,z-.18],[.05,z-.05],[.11,z+.02]],BRS,{seg:10,smooth:1});lathe(q[0],q[1],[[0,z+.012],[.1,z+.016]],LIT,{seg:10});lamp(pol(RW-.3,p,z+.22),1.7,WARM,{p:pol(RW-.12,p,z+.1),r:.5},0,5)}
// ---- landing: carpet, the carved console with a lamp, a silver frame, and room for a helmet; the rail looks down into the salon
{const Pi=pol(R0-.035,F1,UZ),Po=pol(RW,F1,UZ),L=[[-2.3,5.754,UZ],[-2.3,8.3,UZ],[Po[0],8.3,UZ]];quad(Pi,L[0],L[1],L[1],CRP);quad(Pi,L[1],L[2],L[2],CRP);quad(Pi,L[2],Po,Po,CRP);
 px(Po[0],1,Po[1],8.3,UZ,6.3,PAR);run('x',-2.3,-1,5.754,8.3,6.3,PAR,[],{z0:UZ});run('y',5.754,1,-3.3,-2.3,6.3,PAR,[],{z0:UZ});
 quad([Pi[0],Pi[1],6.3],[-2.3,5.754,6.3],[-2.3,8.3,6.3],[Po[0],8.3,6.3],GLD);quad([Pi[0],Pi[1],6.3],[Po[0],8.3,6.3],[Po[0],Po[1],6.3],[Po[0],Po[1],6.3],GLD);
 // balustrade: brass rail on posts with smoked glass between
 const x0=Po[0],x1=-2.3,y=8.26;tube([[x0,y,UZ+.98],[x1,y,UZ+.98]],.04,BRS,{sides:10});for(let i=0;i<=3;i++){const x=mix(x0+.04,x1-.04,i/3);box(x-.018,y-.018,UZ,x+.018,y+.018,UZ+.96,BRS)}py(y,1,x0,x1,UZ+.08,UZ+.86,GLS);box(x0,y-.03,UZ,x1,y+.03,UZ+.06,BRS);
 {const t=props.put('console',-2.3-.32,7.0,UZ,-PI/2,{solid:true});const top=UZ+.93*1;place(-2.6,7.45,0,()=>tlamp(.6,2.2,BRS,{r:6.5}),top);
  // a photograph in a silver frame: a night, a row of cars and motorcycles, twelve people
  xr(STAIR,()=>1,()=>place(-2.62,6.95,PI/2+.25,()=>{const a=.2;quad([-.15,0,.0],[.15,0,0],[.15,-.21*sin(a),.21*cos(a)],[-.15,-.21*sin(a),.21*cos(a)],SILV);quad([-.13,.004,.018],[.13,.004,.018],[.13,.004-.17*sin(a),.018+.175*cos(a)],[-.13,.004-.17*sin(a),.018+.175*cos(a)],PIC,cell(6));quad([.15,-.012,0],[-.15,-.012,0],[-.15,-.012-.21*sin(a),.21*cos(a)],[.15,-.012-.21*sin(a),.21*cos(a)],LAQ);quad([.04,-.10,0],[-.04,-.10,0],[0,-.03,.14],[0,-.03,.14],LAQ)},top),()=>({x:-2.62,y:6.95,a:frameAt()}))}
 // Bianca's cake, put down on the rail between them (CAKE 1), and the plate left there once Vera has eaten it (CAKE 2)
 for(const full of [1,0])xr(STAIR,()=>CAKE===(full?1:2),()=>place(-3.12,8.26,.35,()=>{box(-.09,-.035,-.004,.09,.035,.0,BRS);lathe(0,0,[[0,0],[.088,0],[.092,.006],[.084,.007],[0,.004]],CER,{seg:20,u:0,v:.8});lathe(0,0,[[.084,.006],[.092,.0075],[.0925,.009],[.083,.0078]],BRS,{seg:20});
  if(full){const W=(a,b,z0,z1,m,u,v)=>{quad([0,0,z0],[cos(a)*.065,sin(a)*.065,z0],[cos(a)*.065,sin(a)*.065,z1],[0,0,z1],m,[u,v,u,v]);quad([cos(b)*.065,sin(b)*.065,z0],[0,0,z0],[0,0,z1],[cos(b)*.065,sin(b)*.065,z1],m,[u,v,u,v]);
    for(let i=0;i<6;i++){const p=mix(a,b,i/6),q=mix(a,b,(i+1)/6);quad([cos(p)*.065,sin(p)*.065,z0],[cos(q)*.065,sin(q)*.065,z0],[cos(q)*.065,sin(q)*.065,z1],[cos(p)*.065,sin(p)*.065,z1],m,[u,v,u,v]);quad([0,0,z1],[cos(p)*.065,sin(p)*.065,z1],[cos(q)*.065,sin(q)*.065,z1],[0,0,z1],m,[u,v,u,v])}};
   place(-.02,-.01,0,()=>{W(-.45,.45,.006,.024,CER,5,.3);W(-.45,.45,.024,.028,CER,0,.5);W(-.45,.45,.028,.046,CER,5,.3);W(-.45,.45,.046,.052,CER,3,.6)});tube([[.03,.045,.009],[-.06,.06,.009]],.002,SILV,{sides:4})}
  else{tube([[.05,.03,.009],[-.05,.05,.009]],.002,SILV,{sides:4});for(let i=0;i<5;i++)blob(rr(-.04,.04),rr(-.04,.04),.008,.004,.004,.002,CER,{u:5,v:.3,nu:5,nv:3})}},UZ+1.016));
 painting('x',-2.3,-1,6.75,UZ+1.72,'D-30',1.0,1.1);down(-3.3,7.3,6.3,3.4);lamp([-3.4,7.2,5.6],1.2,WARM,null,0,4)}

zone(PASS);
mirror('y',4.6,1,4.62,6.9,.2,2.26,[1.5,3.4,12.2,8.4],.57);mirror('y',6.4,-1,4.62,6.9,.2,2.26,[1.5,3.4,12.2,8.4],.57);
for(const y of [4.6,6.4]){const d=y<5?1:-1;py(y,d,4.5,7,0,2.5,LAQ);py(y+d*.02,d,4.5,7,2.3,2.5,LAQ);py(y+d*.02,d,4.5,7,0,.17,LAQ)}
pz(2.5,4.5,4.6,7,6.4,GLD);portal('x',7,0,4.6,6.4,2.5);down(5.2,5.5,2.5,2.6);down(6.4,5.5,2.5,2.6);lamp([5.75,5.5,2.2],1.0,WARM,null,0,3.4);

// ================= SITTING ROOM (ref 1) =================
zone(SIT);pz(0,7,2.6,12,8.2,CRP);pz(2.75,7,2.6,12,8.2,PLAS);props.rug('kashan',9.8,5.35,2.7,3.9,.008,PI/2);
run('x',7,1,2.6,8.2,2.75,PAR,[[4.6,6.4,2.5]]);run('y',8.2,-1,7,12,2.75,PAR);run('y',2.6,1,7,12,2.75,PAR);run('x',12,-1,2.6,8.2,2.75,PAR,[[4.5,6.5,2.5]]);
px(11.97,-1,4.5,6.5,0,2.5,SHEER);for(const y of [4.42,6.58])for(let i=0;i<5;i++)blob(11.9,y+(i-2)*.075,1.25,.055,.05,1.25,SILK,{e1:.5,e2:.9,u:3});box(11.84,4.1,2.44,12,6.9,2.52,LAQ);box(11.83,4.1,2.425,12,6.9,2.44,BRS);lamp([11.1,5.5,1.4],1.2,WARM,null,0,4.5);
mirror('y',2.6,1,8.3,11.4,.2,2.3,[4.4,2.6,12,8.2],.62);
place(9.85,3.2,0,()=>{SEATS.push(...tufted(1,.82));cushion(-.85,-.02,.64,.2,5,.2);cushion(.88,-.02,.64,.2,4,-.15)});
SEATS.push(bergere(8.25,6.7,2.4,'blush'),bergere(11.25,6.75,-2.35,'blush'),bergere(11.2,4.15,-1.2,'ivory'));
place(9.85,5.2,0,()=>{whiteTable(1.4,.85);place(-.36,.1,0,()=>totem(.24),.3);place(-.22,-.12,0,()=>totem(.17),.3);place(.12,-.06,.3,()=>books(2),.3);place(.46,.1,0,()=>orchid(1,3),.3)});
place(8.3,3.02,0,()=>pharm(1.9));place(11.45,3.05,0,()=>{roundTable(.3,.55);place(0,0,0,()=>tlamp(.5,1.7,CER,{u:0,r:5.5}),.55)});place(7.55,7.6,.4,blades);
props.put('screen',11.15,7.75,0,PI+.12,{s:1.15});painting('y',8.2,-1,9.55,1.62,'B-06',.92);place(10.4,7.55,0,()=>fanpalm(1.5,5));
down(9.85,5.2,2.75,3.0);down(9.4,7.6,2.75,2.6);down(11.4,3.6,2.75,2.0);down(7.8,7.5,2.75,2.8);down(7.8,4.0,2.75,2.0);

// ================= SALON =================
zone(SALON);
// lower walls in parchment, a lacquer band at mezzanine level, dark lacquer panelling above
run('y',8.3,1,-6.5,6.5,WH,PAR,[[-1.3,2.9,2.8]]);run('x',6.5,-1,8.3,19.5,WH,PAR,[[10.6,13.8,2.8]]);run('x',-6.5,1,8.3,19.5,WH,PAR,[],{noband:1});
{const Po=pol(RW,F1,UZ);py(8.3,1,-6.5,Po[0],WH,SH,PAN);py(8.3,1,-2.3,6.5,WH,SH,PAN);py(8.3,1,Po[0],-2.3,5.9,SH,PAN);box(Po[0]-.06,8.24,UZ,Po[0],8.36,5.9,BRS);box(-2.3,8.24,UZ,-2.24,8.36,5.9,BRS);box(Po[0]-.06,8.24,5.9,-2.24,8.36,5.96,BRS)}
px(6.5,-1,8.3,19.5,WH,SH,PAN);px(-6.5,1,8.3,19.5,WH,SH,PAN);
pz(SH,-6.5,8.3,6.5,19.5,PAN);pz(SH-.001,-2.6,9.7,3.8,16.5,GLD);for(const [a,b,c,d] of [[-2.75,9.55,3.95,9.7],[-2.75,16.5,3.95,16.65],[-2.75,9.7,-2.6,16.5],[3.8,9.7,3.95,16.5]])box(a,b,SH-.1,c,d,SH,BRS);
// the window wall: two tiers of glass between dark mullions, the city beyond
py(19.47,-1,-6.5,6.5,.1,SH,SKY);box(-6.5,19.2,0,6.5,19.5,.14,LAQ);box(-6.5,19.32,2.96,6.5,19.5,3.26,LAQ);box(-6.5,19.3,6.12,6.5,19.5,SH,LAQ);box(-6.5,19.3,2.945,6.5,19.32,2.96,BRS);box(-6.5,19.18,.14,6.5,19.2,.155,BRS);
for(let i=0;i<=5;i++){const x=-6.1+2.44*i;box(x-.055,19.33,.14,x+.055,19.5,6.12,LAQ)}box(-6.5,19.33,.14,-6.1,19.5,6.12,LAQ);box(6.1,19.33,.14,6.5,19.5,6.12,LAQ);
for(let i=0;i<5;i++){const x=-4.88+2.44*i;box(x-.02,19.38,3.26,x+.02,19.5,6.12,LAQ)}
moon(-3.6,19.1,2.2,0,-.9,-3.4);moon(1.3,19.1,2.2,0,-.5,-3.2);
// mezzanine along the west side: lacquer fascia with a line of small lights under it, glass balustrade, gold leaf underneath
box(-6.5,8.3,2.95,-4.3,19.5,WH,LAQ);pz(2.945,-6.5,8.3,-4.3,19.5,GLD);box(-4.3,8.3,2.94,-4.28,19.5,2.96,BRS);box(-4.3,8.3,WH-.012,-4.27,19.5,WH+.01,BRS);pz(WH+.002,-6.5,8.3,-4.3,19.5,CRP);
for(let y=8.9;y<19.2;y+=.42){lathe(-4.42,y,[[0,2.938],[.022,2.938]],LIT,{seg:6})}for(let y=9.5;y<19;y+=1.9)glow([-4.42,y,2.92],.2);
px(-4.31,1,8.3,19.5,WH+.06,WH+.92,GLS);tube([[-4.31,8.34,WH+.95],[-4.31,19.3,WH+.95]],.03,BRS,{sides:8});for(let y=8.4;y<19.4;y+=1.83)box(-4.33,y-.015,WH,-4.29,y+.015,WH+.94,BRS);
mirror('x',-6.5,1,9.6,17.0,.2,2.7,[-6.5,5.5,6.5,19.5],.74);
portal('x',6.5,.3,10.6,13.8,2.8);
painting('y',8.3,1,-3.05,1.72,'B-10',1.0);painting('x',6.5,-1,16.4,4.75,'C-01',1.5,1.5);painting('x',6.5,-1,11.4,4.75,'B-02',1.25,1.5);painting('x',-6.5,1,12.2,4.75,'A-06',1.15);painting('x',-6.5,1,14.6,4.75,'A-08',1.15);painting('y',8.3,1,4.7,4.7,'A-07',1.35,1.4);painting('x',6.5,-1,15.3,1.72,'A-03',.95);
for(const y of [13.9,18.5])sconce('x',6.5,-1,y,4.5,1.7,5.5);for(const x of [-.6,2.3,6.0])sconce('y',8.3,1,x,4.5,1.7,5.5);sconce('y',8.3,1,-1.75,1.95,1.2);sconce('y',8.3,1,3.25,1.95,1.2);
// the floor in the middle stays bare marble, for dancing; a silk carpet under each group of seats
props.rug('kashan',-4.55,13.3,2.9,4.27,.006);props.rug('kashan',2.3,16.9,2.9,4.5,.006,PI/2);
// west group under the mezzanine (ref 4): one long peach sofa against the mirror, a glass table with orchids, two French chairs
place(-5.95,13.3,-PI/2,()=>{SEATS.push(...tufted(0,1.28));cushion(-1.5,-.02,.64,.21,4,.2);cushion(-1.18,0,.60,.18,1,-.1);cushion(1.5,-.02,.64,.21,5,-.2)});
place(-4.55,13.3,PI/2,()=>{glassTable(1.6,.74);place(-.5,0,.3,()=>books(3),.418);place(.05,.02,0,()=>orchid(2,4),.418);place(.48,-.12,0,()=>candle(.2),.418);place(.58,.10,0,()=>candle(.14),.418);place(-.14,-.22,0,coupe,.418);place(.3,.24,0,coupe,.418)});
SEATS.push(bergere(-3.3,12.55,-PI/2-.15,'cream'),bergere(-3.3,14.1,-PI/2+.15,'cream'));
for(const y of [10.85,15.75])place(-5.95,y,0,()=>{drum(.28,.56,LAQ);place(0,0,0,()=>tlamp(.70,2.4,BRS,{r:7.5}),.56)});
for(const y of [9.4,11.9,14.7,17.6])down(-5.2,y,2.945,2.6);bronze(-5.85,18.35,2.2,.9,1.9,'lion_bust');
// east group by the windows (ref 2): the dark tufted sofa, the stepped black table with pink lilies, two cream tub chairs
place(2.3,17.75,PI,()=>{SEATS.push(...tufted(3,1));cushion(-1.1,0,.64,.21,1,.15);cushion(1.1,0,.64,.21,0,-.15)});
place(2.3,16.35,0,()=>{stepTable(.6);place(-.22,.2,0,()=>lilies(0,1.05),.43);place(.28,-.25,.3,()=>books(3),.43);place(.32,.25,0,()=>tray(5),.43)});
place(4.25,16.45,PI/2+.2,()=>SEATS.push(...tub(5)));place(.35,16.45,-PI/2-.2,()=>SEATS.push(...tub(5)));
place(4.2,17.85,0,()=>{roundTable(.3,.56);place(0,0,0,()=>tlamp(.6,2.2,CER,{u:0,r:7}),.56)});place(.4,17.85,0,()=>{roundTable(.27,.56);place(0,.02,0,()=>orchid(0,4),.56)});
// plants along the glass, a tree in the corner
place(5.75,18.7,0,()=>ficus(5.0,1.5));BOXES.push([5.1,18.1,6.5,19.5]);place(-3.4,18.7,.7,()=>palm(3.4,13,{pr:.3,ph:.5}));place(-1.5,18.85,2,()=>fanpalm(1.7,6));
lamp([-3.2,18.4,.3],1.2,AMBER,null,0,4.5);
// the chandelier over the dancing, and the dusk coming through the glass
chandelier(.6,13.0,4.2,.86,SH,1,11);lamp([-2.4,17.6,3.2],2.0,DUSK,null,0,9);lamp([3.2,17.6,3.4],2.0,DUSK,null,0,9);
down(2.3,16.3,SH,7);down(.6,13.0,SH,5);down(-1.6,11.2,SH,4);down(3.2,11.4,SH,4);down(-1.2,16.8,SH,4.5);
// the quartet's corner by the dining room: four gilt chairs, four stands, a lamp
const QUART=[[3.75,9.25,-.25],[4.65,9.05,-.5],[5.5,9.4,-.85],[5.8,10.2,-1.3]];
for(const [x,y,h] of QUART)place(x,y,-h,()=>{place(0,-.22,0,gilt);place(0,.92,PI,stand)});down(4.8,9.8,SH,5.5);
// the drinks, under the moonlit sea
{const t=props.put('console',-3.05,8.3+.32,0,0);props.on(t,'candelabra',-.58,0,0,{s:.78});glow([-3.6,8.6,1.55],.4,CANDLE);place(-2.95,8.62,0,()=>tray(6),.95);place(-2.55,8.6,0,()=>{for(let i=0;i<3;i++)place(i*.1,rr(-.06,.06),0,coupe)},.95)}
place(-5.8,9.1,0,()=>fanpalm(1.9,7));
// upstairs: a small chandelier over the mezzanine
chandelier(-5.4,11.3,4.9,.42,SH,0,3.2);

// ================= DINING ROOM (two steps up) =================
zone(DINE);const TABLE=[9.05,12.2],PLACES=[];
{const Z=.3;FLOORZ=Z;box(6.2,10.6,0,6.5,13.8,.15,TRAV);box(6.5,10.6,0,6.8,13.8,Z,TRAV);box(6.8,9.6,Z-.05,11.3,14.8,Z,TRAV);pz(3.3,6.8,9.6,11.3,14.8,GLD);
 run('x',6.8,1,9.6,14.8,3.3,PAR,[[10.6,13.8,2.8]],{z0:Z});run('y',9.6,1,6.8,11.3,3.3,PAR,[],{z0:Z});run('y',14.8,-1,6.8,11.3,3.3,PAR,[],{z0:Z});run('x',11.3,-1,9.6,14.8,3.3,PAR,[],{z0:Z});
 mirror('x',11.3,-1,11.2,13.2,1.25,2.75,[6.2,9.6,11.3,14.8],.5);painting('y',9.6,1,9.05,Z+1.72,'E-01',1.05);painting('y',14.8,-1,9.05,Z+1.72,'B-18',1.15);
 // fourteen places: the cloth falls in folds, a gilt plate and china at each, three glasses, candles and low flowers down the middle
 place(...TABLE,0,()=>{const hx=.56,hy=1.78,n=160,rc=.12,E=[];for(let i=0;i<n;i++){const t=i/n*(4*(hx+hy));let x,y,nx=0,ny=0;if(t<2*hx){x=-hx+t;y=-hy;ny=-1}else if(t<2*hx+2*hy){x=hx;y=-hy+t-2*hx;nx=1}else if(t<4*hx+2*hy){x=hx-(t-2*hx-2*hy);y=hy;ny=1}else{x=-hx;y=hy-(t-4*hx-2*hy);nx=-1}const cx=clamp(x,-hx+rc,hx-rc),cy=clamp(y,-hy+rc,hy-rc),d=hypot(x-cx,y-cy)||1;nx=(x-cx)/d;ny=(y-cy)/d;E.push([cx+nx*min(d,rc),cy+ny*min(d,rc),nx,ny])}
  const P=[[0,.735],[.004,.728],[.008,.66],[.015,.56],[.025,.44]].map(([o,z],k)=>E.map(([x,y,nx,ny],i)=>{const w=k*.005*(1.2+sin(i*.79)+.7*sin(i*1.7+2));return [x+nx*(o+w),y+ny*(o+w),z-(k===4?.01*sin(i*.39):0)]}));
  const T=[];into(T,()=>{const o=XF;XF=null;seat_grid(P,CER,0,{closed:1});XF=o});for(let i=0;i<T.length;i+=9)G.push(...tp([T[i],T[i+1],T[i+2]]),...tn([T[i+3],T[i+4],T[i+5]]),0,.04,CER);
  for(let i=0;i<n;i++){const a=E[i],b=E[(i+1)%n];quad([a[0],a[1],.735],[b[0],b[1],.735],[0,b[1]*.9,.735],[0,a[1]*.9,.735],CER,[0,.04,0,.04])}
  for(const y of [-1.1,1.1])lathe(0,y,[[0,0],[.28,0],[.28,.03],[.08,.07],[.07,.68]],BRS,{seg:12});solid(-hx-.02,-hy-.02,hx+.02,hy+.02);
  const seat=(x,y,r,d)=>{place(x,y,r,()=>{place(0,0,0,dchair);PLACES.push(seatPt(0,.17,.03))});place(x+d[0],y+d[1],r,()=>{lathe(0,0,[[0,0],[.145,0],[.15,.006],[.13,.005],[0,.004]],BRS,{seg:24});lathe(0,0,[[0,.006],[.09,.006],[.128,.016],[.125,.018],[.088,.010],[0,.010]],CER,{seg:24,u:0,v:.8});for(const s of [-.185,-.205,.185])box(s-.004,-.1,.001,s+.004,.09,.004,SILV);place(.12,.18,0,coupe);place(.05,.21,0,()=>{lathe(0,0,[[0,0],[.028,0],[.004,.008],[.0035,.075],[.028,.10],[.034,.14],[.029,.175]],CRY,{seg:10,u:rnd()})})},.737)};
  for(let i=0;i<6;i++)seat(hx+.27,-1.4+.56*i,PI/2,[-.44,0]);for(let i=0;i<6;i++)seat(-hx-.27,-1.4+.56*i,-PI/2,[.44,0]);seat(0,-hy-.27,0,[0,.44]);seat(0,hy+.27,PI,[0,-.44]);
  for(const y of [-1.05,0,1.05])place(0,y,0,()=>{lathe(0,0,[[0,0],[.07,0],[.11,.07],[.10,.07],[0,.03]],SILV,{seg:16});for(let i=0;i<30;i++){const a=rr(0,6.28),q=.14*sqrt(rnd());flower([cos(a)*q,sin(a)*q,.09+.06*(1-q/.14)+rr(0,.03)],.042,i%3?1:0,rr(0,6.28))}for(let i=0;i<14;i++){const a=rr(0,6.28);leaf([cos(a)*.06,sin(a)*.06,.06],[cos(a)*.2,sin(a)*.2,.07],.03)}},.735)},Z);
 for(const y of [-.52,.52]){props.put('candelabra',TABLE[0],TABLE[1]+y,Z+.737,y,{s:.72,solid:false});glow([TABLE[0],TABLE[1]+y,Z+1.28],.5,CANDLE)}lamp([TABLE[0],TABLE[1]-.5,Z+1.45],1.6,CANDLE,null,.05,4.5);lamp([TABLE[0],TABLE[1]+.5,Z+1.45],1.6,CANDLE,null,.05,4.5);
 props.put('commode',7.6,14.45,Z,PI,{s:.8});props.put('china_vase',7.6,14.45,Z+.97,0,{s:.9});chandelier(TABLE[0],TABLE[1],Z+2.32,.40,3.3,0,3.0);down(7.4,12.2,3.3,3);down(10.7,10.4,3.3,2.4);down(10.7,14.1,3.3,2.4);FLOORZ=0}
// the courses: soup, fish, the main course, at every place but the bear's
const PLATE=i=>i<6?[TABLE[0]+.39,TABLE[1]-1.4+.56*i]:i<12?[TABLE[0]-.39,TABLE[1]-1.4+.56*(i-6)]:i===12?[TABLE[0],TABLE[1]-1.61]:[TABLE[0],TABLE[1]+1.61],PZT=.3+.737+.012;
const COURSES=[0,1,2].map(c=>xr(DINE,()=>COURSE===c,()=>{for(let i=0;i<14;i++){if(i===1)continue;const [x,y]=PLATE(i),z=PZT;
 if(c===0){lathe(x,y,[[0,z],[.055,z],[.095,z+.04],[.1,z+.046],[.088,z+.046],[0,z+.034]],CER,{seg:18,u:0,v:.8});lathe(x,y,[[0,z+.036],[.088,z+.036]],CER,{seg:18,u:9,v:.25})}
 else if(c===1){const a=i<6?0:i<12?PI:PI/2;blob(x,y,z+.012,.08,.032,.014,CER,{u:8,v:.35,rz:a});blob(x+.03,y+.04,z+.012,.022,.016,.01,CER,{u:9,v:.4});blob(x-.04,y-.035,z+.01,.03,.02,.008,CER,{u:4,v:.2})}
 else{blob(x-.025,y+.01,z+.02,.05,.04,.022,CER,{u:5,v:.45});for(const [dx,dy] of [[.045,-.03],[.04,.03]])blob(x+dx,y+dy,z+.016,.022,.02,.018,CER,{u:9,v:.3});blob(x-.01,y-.055,z+.008,.045,.018,.01,CER,{u:4,v:.2})}}}));
// fix-props: Mrs. Thayer's clutch on the cloth by her plate until she takes it up for the list; the headmaster's coupe once he has put it down
let CLUTCH=0,PGLASS=0;
xr(DINE,()=>CLUTCH===1,()=>{const [x,y]=PLATE(4);place(x+.02,y-.29,0,()=>{blob(0,0,.02,.088,.052,.019,CER,{e1:.3,e2:.35,u:1,v:.55,nu:14,nv:8});box(-.08,.046,.006,.08,.054,.034,BRS);for(const s of [-1,1])blob(0,.06,.02+s*.0045,.0055,.0065,.0045,BRS,{nu:6,nv:4})},PZT-.012)});
xr(DINE,()=>PGLASS===1,()=>{const [x,y]=PLATE(5);place(x-.1,y+.25,0,()=>lathe(0,0,[[0,0],[.03,0],[.004,.008],[.004,.08],[.042,.11],[.046,.125]],CRY,{seg:10,u:.5}),PZT-.012)});
// the bear: large, old, brown, and dressed for dinner. Third from the end, at Eli's left
const BEAR=1;{const q=PLACES[BEAR];place(q.x,q.y,-q.h,()=>{const f=(x,y,z,a,b,c,o={})=>blob(x,y,z,a,b,c,FUR,{nu:20,nv:14,...o}),z=.44;f(0,-.05,z+.22,.17,.14,.22);f(0,-.03,z+.53,.135,.125,.125);f(0,.085,z+.49,.065,.065,.05,{u:1});for(const s of [-1,1]){f(s*.105,-.04,z+.645,.05,.025,.05);f(s*.105,-.018,z+.645,.030,.012,.030,{u:1});f(s*.175,.04,z+.28,.055,.15,.055,{rx:.55,rz:-s*.25});f(s*.10,.17,z+.07,.07,.18,.07);f(s*.10,.35,z+.09,.062,.035,.075,{u:1});blob(s*.045,.085,z+.565,.011,.008,.012,CER,{u:1,v:1,nu:8,nv:6})}blob(0,.148,z+.51,.018,.012,.013,CER,{u:1,v:.7,nu:10,nv:6});
 // a white napkin round his neck
 grid(10,6,(u,v)=>{const a=(u-.5)*1.9,x=sin(a)*(.125+.03*v)*(1-.55*v),y=.065+cos(a)*.085+.02*v,zz=z+.41-.20*v;return [x,y,zz,sin(a),cos(a),.15]},CER,0,.05);for(const s of [-1,1])blob(s*.05,-.16,z+.42,.05,.015,.028,CER,{u:0,v:.05,nu:10,nv:6})},q.z)}

// ---------- where the player may go ----------
const inStair=(x,y,m=0)=>{const r=hypot(x-SCX,y-SCY),p=(atan2(y-SCY,x-SCX)+2*PI)%(2*PI);return r>R0+.28-m&&r<R1-.22+m&&p>F1-.02&&p<F0+7*D2R};
// (fix-clipping) the fronds of the palms at body height (the probe's clip cells round each palm, +.1)
BOXES.push([-2.55,4.8,-1.45,5.8],[-3.45,3.6,-2.95,4.8],[-3.55,17.0,-.65,19.1],[-5.25,17.7,-3.85,19.1],[-6.15,8.6,-4.95,10.0],[9.55,6.9,10.65,7.9]);   // (the end chair stays open on purpose: story.js 'Mr. Beaumont's chair')
const AREAS=[[-1.85,.45,4.1,7.6],[-1.0,7.3,2.6,8.9],[-6.1,8.7,6.1,19.0],[4.0,4.95,7.5,6.05],[7.4,3.0,11.6,7.8],[6.0,10.95,7.3,13.45],[7.2,10.0,10.9,14.4],[-4.0,6.05,-2.7,7.8]];
const inA=(x,y)=>inStair(x,y)||hypot(x-SCX,y-SCY)<R0-.4||AREAS.some(a=>x>=a[0]&&x<=a[2]&&y>=a[1]&&y<=a[3]);
BOXES.push([-4.6,5.5,-2.05,8.25]);
function floorZ(x,y){const r=hypot(x-SCX,y-SCY),p=(atan2(y-SCY,x-SCX)+2*PI)%(2*PI);if(r>R0-.05&&r<RW&&p<=F0&&p>F1-.03)return p<=F1?UZ:min(NR,floor((F0-p)/DPH)+1)*RISE;
 if(x>-4.5&&x<-2.3&&y>5.75&&y<8.3&&p<F1)return UZ;if(x>6.5&&y>9.5&&y<14.9)return .3;if(x>6.2&&y>10.6&&y<13.8)return .15;return 0}
// where the camera may be: [x0,y0,z0,x1,y1,z1] boxes, plus the stair well above the flight
const CAM=[[-2.0,.3,0,4.25,7.75,2.6],[-3.2,3.1,0,-1.9,5.4,2.6],[-1.1,7.6,0,2.7,8.7,2.6],[-4.1,8.6,0,6.25,19.1,6.0],[-6.2,8.6,0,-4.0,19.1,2.75],[4.2,4.9,0,7.3,6.1,2.25],[7.3,2.9,0,11.7,7.9,2.55],[6.2,10.9,.3,7.2,13.5,2.6],[6.95,9.9,.5,11.0,14.5,3.05],[-4.2,5.95,UZ+.3,-2.5,8.1,6.0]];
// (fix-clipping) headroom over the stair for the camera: the open well (F1..FL) goes up to the 6.3 m ceiling; the foot of the flight is under the hall ceiling (3.0) and the lintel at FL
const stairTop=(x,y)=>{const p=(atan2(y-SCY,x-SCX)+2*PI)%(2*PI);return p>F1-.05&&p<FL-.12?6.0:HC-.32};
const inC=(x,y,z)=>!(z<2.3&&(props.blocks(x,y,z,.12)||z<1.05&&BOXES.some(b=>x>b[0]+.2&&x<b[2]-.2&&y>b[1]+.2&&y<b[3]-.2)))&&(CAM.some(a=>x>=a[0]&&x<=a[3]&&y>=a[1]&&y<=a[4]&&z>=a[2]&&z<=a[5])||DOORS[0].a>.6&&x>-.85&&x<.85&&y>-3.2&&y<.2&&z>.3&&z<2.6)||(inStair(x,y,.12)&&z>floorZ(x,y)+.3&&z<stairTop(x,y));
// ---------- vertex ranges: room by room, then the floors, the mirrors and the door leaves, so that each can be drawn on its own ----------
const reflect=(n,d)=>{const [a,b,c]=n;return new Float32Array([1-2*a*a,-2*a*b,-2*a*c,0,-2*a*b,1-2*b*b,-2*b*c,0,-2*a*c,-2*b*c,1-2*c*c,0,-2*d*a,-2*d*b,-2*d*c,1])};
const planes=[{floor:1,n:[0,0,1],d:0,parts:[]},...mirrors];const ZR=[];let hallCount=0;
{const L=[];let at=0;const add=g=>{const q=[at,g.length/9];at+=q[1];L.push(g);return q};ZG.forEach((g,i)=>ZR[i]=add(g));GF.forEach((g,i)=>{if(g.length)planes[0].parts.push([i,...add(g)])});for(const m of mirrors)m.parts=[[m.z,...add(m.g)]];for(const d of DOORS)d.r=add(d.g);for(const x of XR)x.r=add(x.g);
 for(const p of planes)p.R=reflect(p.n,p.d);const A=new Float32Array(at*9);let k=0;for(const g of L){A.set(g,k);k+=g.length}hallCount=at;
 var hallVao=gl.createVertexArray();gl.bindVertexArray(hallVao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,A,gl.STATIC_DRAW);[[0,3,0],[1,3,12],[2,2,24],[3,1,32]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,36,o)})}
if(moons.length<1)moon(99,99,1,0,0,1);const MOv=new Float32Array(moons.flatMap(m=>m.o)),MAv=new Float32Array(moons.flatMap(m=>m.a));
// which lamps a room gets: its own first, then those of the rooms open to it, by how strongly they reach its plan
ZONES.forEach((Z,zi)=>{const [x0,y0,x1,y1]=Z.b,sc=(p,i,rr_,z)=>{if(!Z.from.includes(z))return 0;const d=hypot(max(x0-p[0],0,p[0]-x1),max(y0-p[1],0,p[1]-y1));return d>=rr_?0:i/(1+.5*d*d)*(1-d/rr_)*(z===zi?4:1)};
 const pick=(a,f,n)=>a.map(l=>[f(l),l]).filter(q=>q[0]>0).sort((a,b)=>b[0]-a[0]).slice(0,n).map(q=>q[1]);Z.L=pick(lamps,l=>sc(l.p,l.i,l.r,l.z),NL);Z.D=pick(downs,d=>sc(d,d[3],d[2]>4?3:1.6,d[4]),ND);Z.nL=lamps.filter(l=>l.z===zi).length;
 const own=lamps.filter(l=>l.z===zi&&l.c===CANDLE).sort((a,b)=>b.i-a.i)[0];Z.key=own?[...own.p,1]:[0,0,0,0];Z.DV=new Float32Array(ND*4);Z.D.forEach((d,i)=>Z.DV.set(d.slice(0,4),i*4));Z.LV=new Float32Array(NL*4);Z.LCV=new Float32Array(NL*4);Z.L.forEach((l,i)=>Z.LCV.set([...l.c,l.r],i*4))});
const zoneOf=(x,y,z=0)=>y>8.15&&y<19.6&&x>-6.6&&x<6.4?SALON:x>=6.2&&y>9?DINE:x>6.95?SIT:x>4.4?PASS:z>1.2||x<-2.25||hypot(x-SCX,y-SCY)>R0&&x<-1.3&&y<4.4&&z>.1?STAIR:HALL;

// ---------- shaders ----------
// L: point lights (xyz, strength), LC: their colour and reach. DL: ceiling downlights (xyz, strength), each a soft cone straight down.
const HM=[-7,-.5,19.5,20.5];                                                // the plan covered by the height picture: everything up to 2.3 m, seen from above
const LIGHTS=`#ifndef SELF
#define SELF 0.
#endif
uniform vec4 L[NL];uniform vec4 LC[NL];uniform vec4 DL[ND];uniform ivec2 cnt;uniform vec4 clip,KEY;uniform vec2 AMBI;uniform highp sampler2D hm;
float flz(vec3 w){return w.z>3.2?3.3:w.x>6.5&&w.y>9.5?.3:0.;}
float hmz(vec2 p){return 2.3-2.4*textureLod(hm,(p-vec2(${HM[0].toFixed(2)},${HM[1].toFixed(2)}))/vec2(${HM[2].toFixed(2)},${HM[3].toFixed(2)}),0.).r;}
vec3 amb(vec3 N){return mix(vec3(.92,.76,.62)*AMBI.x,vec3(.86,.82,.80)*AMBI.y,.5+.5*N.z)*.60;}
// shade in corners and under things: how much stands higher than this point close round it
float occ(vec3 w,vec3 N){if(w.z>2.2)return 1.;vec2 p=w.xy+N.xy*.07;float a=0.;for(int i=0;i<8;i++){float t=float(i)*2.399,q=i<4?.09:.26;a+=smoothstep(.03,.30,hmz(p+vec2(cos(t),sin(t))*q)-w.z)*(i<4?.15:.10);}return 1.-a*mix(.55,.95,max(N.z,0.));}
// the big lamp's shadows: a walk from here towards it over the height picture
float keysh(vec3 w,vec3 N){if(KEY.w<.5||w.z>2.1)return 1.;vec3 p=w+N*.06,d=KEY.xyz-p;p+=d*SELF/length(d);float top=min(1.,(2.25-p.z)/max(d.z,.05)),s=0.,j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 for(int i=0;i<14;i++){float t=(float(i)+j)/14.;t=t*t*(top-.004)+.004;vec3 q=p+d*t;s=max(s,smoothstep(0.,.03+.35*t,hmz(q.xy)-q.z));}return 1.-.88*s;}
vec3 lights(vec3 w,vec3 N,vec3 V,float sh,out vec3 sp){vec3 d=vec3(0.);sp=vec3(0.);float ks=-1.;
 for(int i=0;i<cnt.x;i++){vec3 l=L[i].xyz-w;float r2=dot(l,l),q=r2/(LC[i].w*LC[i].w);if(q>=1.)continue;l*=inversesqrt(r2);float a=L[i].w/(1.+r2*.5)*(1.-q)*(1.-q);if(a<.002)continue;if(distance(L[i].xyz,KEY.xyz)<.02){if(ks<0.)ks=keysh(w,N);a*=ks;}
  d+=LC[i].rgb*a*max(dot(N,l)*.78+.22,0.);sp+=LC[i].rgb*a*pow(max(dot(N,normalize(l+V)),0.),sh);}
 float ds=-1.;
 for(int i=0;i<cnt.y;i++){vec3 l=DL[i].xyz-w;if(l.z<=0.)continue;float r2=dot(l,l);l*=inversesqrt(r2);bool hi=DL[i].z>4.;float a=DL[i].w*smoothstep(hi?.925:.74,hi?.985:.95,l.z)/(1.+r2*(hi?.1:.24));if(a<.004)continue;
  if(ds<0.){ds=1.;if(w.z<2.){vec2 p=w.xy+N.xy*(.08+SELF*.6);ds-=.22*(smoothstep(.04,.2,hmz(p)-w.z)+smoothstep(.04,.2,hmz(p+vec2(.06,.02))-w.z)+smoothstep(.04,.2,hmz(p-vec2(.06,.02))-w.z)+smoothstep(.04,.2,hmz(p+vec2(-.02,.06))-w.z));}}a*=ds;
  vec3 c=vec3(1.,.83,.61);d+=c*a*max(dot(N,l)*.8+.2,0.);sp+=c*a*pow(max(dot(N,normalize(l+V)),0.),sh);}
 return d;}
vec3 grade(vec3 c,vec3 w,vec3 eye){float f=1.-exp(-length(eye-w)*.010);c=mix(c,vec3(.06,.036,.022),f);c=1.-exp(-c*1.38);c=pow(c,vec3(1.02,1.06,1.12));c=mix(vec3(dot(c,vec3(.3,.55,.15))),c,.84);return mix(c,c*c*(3.-2.*c),.36);}`;
const hallPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec2 c;layout(location=3) in float d;
uniform mat4 vp;uniform vec4 hg;out vec3 w,n;out vec2 uv;flat out int k;invariant gl_Position;   // hg: a door leaf turned about its hinge
void main(){w=vec3(hg.x+(a.x-hg.x)*hg.z-(a.y-hg.y)*hg.w,hg.y+(a.x-hg.x)*hg.w+(a.y-hg.y)*hg.z,a.z);n=vec3(b.x*hg.z-b.y*hg.w,b.x*hg.w+b.y*hg.z,b.z);uv=c;k=int(d+.5);gl_Position=vp*vec4(w,1.);}`,`
in vec3 w,n;in vec2 uv;flat in int k;uniform vec3 eye;uniform sampler2D decor,city;uniform float tm;uniform int mode;uniform vec4 MO[NM],MA[NM];out vec4 frag;
${LIGHTS}
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return .5*vn(p)+.25*vn(p*2.1)+.125*vn(p*4.3)+.0625*vn(p*8.7);}
float moon(vec2 p){float m=0.;for(int i=0;i<NM;i++){vec2 d=p-MO[i].xy,st=vec2(dot(d,MA[i].xy),dot(d,MA[i].zw));if(st.x>0.&&st.x<1.&&st.y>0.&&st.y<1.){m+=smoothstep(0.,.08,st.x)*smoothstep(1.,.92,st.x)*smoothstep(1.,.2,st.y)*smoothstep(0.,.06,st.y);}}return m;}
// what a polished surface sees of the room: dark floor, a band of lamplight at eye level, warm ceiling
vec3 env(vec3 R){float u=R.z,az=atan(R.y,R.x);vec3 c=mix(vec3(.05,.028,.014),vec3(.30,.19,.08),smoothstep(-.7,.02,u));c=mix(c,vec3(.34,.23,.10),smoothstep(.05,.8,u));
 c+=vec3(1.,.70,.36)*(.55*pow(max(0.,1.-abs(u-.06)*2.6),5.)*(.45+.55*sin(az*3.+1.)*sin(az*5.+2.))+.5*pow(max(0.,1.-abs(u-.75)*4.),4.)*(.5+.5*sin(az*4.)));return c;}
const vec3 SP[8]=vec3[8](vec3(.86,.55,.38),vec3(.84,.75,.60),vec3(.84,.58,.54),vec3(.16,.085,.06),vec3(.72,.50,.20),vec3(.90,.86,.78),vec3(.03,.03,.035),vec3(.76,.62,.44));
const vec3 CP[11]=vec3[11](vec3(.86,.83,.77),vec3(.02,.018,.018),vec3(.13,.08,.05),vec3(.90,.87,.80),vec3(.45,.55,.48),vec3(.5,.24,.12),vec3(.42,.07,.06),vec3(.07,.09,.2),vec3(.8,.74,.6),vec3(.78,.66,.42),vec3(.92,.88,.78));
const vec3 FP[4]=vec3[4](vec3(.95,.45,.55),vec3(.96,.93,.86),vec3(.92,.66,.22),vec3(.75,.16,.42));
float rc(vec2 p,vec4 r){vec2 d=min(p-r.xy,r.zw-p);return min(d.x,d.y);}
// distance in from the nearest wall of whichever room the point is in (for darkening floors and ceilings toward the walls)
float edge(vec2 p){float e=max(max(rc(p,vec4(-6.5,8.3,6.5,19.5)),rc(p,vec4(-1.3,6.4,2.9,10.))),max(rc(p,vec4(3.,4.6,8.5,6.4)),rc(p,vec4(7.,2.6,12.,8.2))));
 e=max(e,max(rc(p,vec4(6.8,9.6,11.3,14.8)),rc(p,vec4(5.,10.6,8.,13.8))));return max(e,max(rc(p,vec4(-2.1,0.,4.5,8.)),3.56-length(p-vec2(-1.6,4.4))));}
// The bay from the back windows, over the Heights' roofs and the ferry hall (the house is in Harbour Heights, its back to the south): painted once
// (paintCity), looked up by direction. The windows face +y (south); Ascension Bridge lies close on the left, the mountain across the water
vec3 sky(vec3 D){if(D.y<.02)return vec3(.03,.03,.08);float az=atan(D.x,D.y)*57.29578+83.,el=atan(D.z,length(D.xy))*57.29578-1.5;vec3 c=texture(city,vec2((az+75.)/240.,(34.-el)*(1024./240.*4.)/1024.)).rgb;return c*c*1.25+c*.10;}
void main(){
 if(dot(vec4(w,1.),clip)<0.)discard;if(mode==3){frag=vec4(0.,0.,0.,1.);return;}
 vec3 V=normalize(eye-w),N=normalize(n);if(dot(V,N)<0.)N=-N;
 float al=abs(N.x)>.5?w.y:w.x,nv=max(dot(V,N),0.),fr=pow(1.-nv,4.);vec2 q=vec2(al,w.z);vec3 base=vec3(.5),emit=vec3(0.),refl=vec3(0.),sc=vec3(1.);float gloss=0.,sh=24.,sheen=0.,alpha=1.;
 if(k==31||k==51){vec2 p=k==51?uv:q;const float S=.62;vec2 c=floor(p/S),f=fract(p/S);float t=h(c),t2=h(c+7.3),m1=fbm(p*2.3+t*17.),m2=fbm(p*9.+t2*31.),m3=vn(p*64.);   // squares of parchment, each skin its own tone, clouded, laid edge to edge
  vec3 a=mix(vec3(.44,.31,.20),vec3(.56,.42,.29),.25+.5*t+.5*(m1-.45));a*=.90+.22*(m2-.4)+.05*(m3-.5);a=mix(a,vec3(.48,.33,.21),.30*smoothstep(.55,.80,fbm(p*1.1+5.)));float j=min(min(f.x,1.-f.x),min(f.y,1.-f.y))*S;a*=1.-.20*smoothstep(.0035,.0,j)-.05*smoothstep(.03,.0,j);base=a;gloss=.30;sh=26.;refl=env(reflect(-V,N))*(.02+.10*fr);}
 else if(k==32){vec2 p=abs(N.z)>.5?w.xy:q;vec2 g=p/.115;g.x+=.12*sin(floor(g.y)*2.7);vec2 c=floor(g),f=fract(g);float t=h(c),t2=h(c+3.1),cr=fbm(p*38.+t*9.);base=mix(vec3(.60,.38,.12),vec3(.92,.68,.28),.25+.55*t+.3*(cr-.45));base*=.86+.2*t2;   // gold leaf: thin overlapping squares, slightly creased
  float lap=smoothstep(.07,.0,min(f.x,f.y));base*=1.+.18*lap*step(.4,t2);gloss=.95;sh=9.;N=normalize(N+vec3(t-.5,t2-.5,0.)*.10+vec3(cr-.45)*.08);sc=vec3(1.,.80,.44);refl=env(reflect(-V,N))*vec3(1.,.76,.36)*(.20+.18*cr);}
 else if(k==33||k==34){if(mode==1){frag=vec4(vec3(.74,.55,.36)*(.93+.07*vn(w.yz*3.+w.x)),1.);return;}base=vec3(.012,.008,.005);refl=env(reflect(-V,N))*vec3(.66,.47,.30)*.8;gloss=1.6;sh=500.;sc=vec3(1.,.8,.55);}
 else if(k==35){vec2 id=floor(w.xy/.9+.001),tf=fract(w.xy/.9+.001);float hs=h(id);vec2 p=w.xy+vec2(hs,h(id+9.))*23.;if(hs>.5)p=p.yx*vec2(-1.,1.);   // dark brown marble in polished slabs, every slab cut from another part of the block: clouds, a few wide cream veins, many hair veins
  vec2 wp=p+.55*vec2(fbm(p*1.3+1.),fbm(p*1.3+7.))+.10*vec2(fbm(p*6.+3.),fbm(p*6.+9.));float cl=fbm(wp*1.9),r1=abs(fbm(wp*1.15+vec2(4.,1.))-.47),r2=abs(fbm(wp*2.6+11.)-.47),r3=abs(fbm(wp*6.5+21.)-.47),mk=smoothstep(.35,.62,fbm(p*.9+31.));
  base=mix(vec3(.060,.038,.026),vec3(.165,.105,.066),cl*1.15);base=mix(base,vec3(.24,.16,.10),.45*smoothstep(.52,.75,fbm(wp*4.+40.)));float ve=smoothstep(.016,.0,r1)*mk+.45*smoothstep(.075,.0,r1)*mk*.5;base=mix(base,vec3(.46,.37,.27),clamp(ve,0.,1.)*.62);base=mix(base,vec3(.36,.28,.20),smoothstep(.010,.0,r2)*.38);base=mix(base,vec3(.28,.20,.14),smoothstep(.013,.0,r3)*.28);
  vec2 t=min(tf,1.-tf)*.9;base*=1.-.35*smoothstep(.0035,.001,min(t.x,t.y));gloss=1.2;sh=240.;
  if(mode==2)alpha=.06+.50*pow(1.-nv,2.4);else refl=env(reflect(-V,N))*(.04+.5*fr);}
 else if(k==36){base=SP[int(uv.x+.25)];vec3 wn=vec3(vn(w.xy*9.+w.z*5.),vn(w.yz*9.+3.),vn(w.zx*9.+7.))-.5;float tf=1.-.3*step(.1,fract(uv.x)),wv=sin(dot(w,vec3(.8,.6,.2))*1400.)*smoothstep(.9,.2,fwidth(dot(w,vec3(.8,.6,.2))*1400.));tf*=1.+.05*wv;
  if(uv.y>.5&&N.z>.3){vec2 g=w.xy/.21;g.x+=.5*floor(g.y);vec2 f=fract(g)-.5;float d=length(f);tf=.62+.38*smoothstep(0.,.36,d);wn+=vec3(f*smoothstep(.5,.04,d)*5.,0.);}
  N=normalize(N+wn*.14);nv=max(dot(V,N),0.);base*=tf;gloss=.55;sh=18.;sheen=.75;sc=mix(vec3(1.),base,.5);}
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
 else if(k==49){emit=vec3(1.,.80,.50)*1.7*(.86+.14*vn(w.xy*50.+w.z*20.));base=vec3(0.);}
 else if(k==50){float x=fract(al/1.22),l=smoothstep(.006,.003,abs(x-.5));float pid=floor(al/1.22),sd=abs(x-.5),fg=fbm(vec2(sd*9.+pid*3.,w.z*2.2)+.6*fbm(vec2(sd*5.,w.z*5.+pid)));base=mix(vec3(.088,.046,.026),vec3(.185,.100,.052),smoothstep(.2,.8,fg+.07*sin(fg*38.)));base=mix(base,vec3(.6,.42,.14),l);if(abs(N.z)>.5)base=vec3(.07,.042,.024);refl=env(reflect(-V,N))*(.03+.4*fr);gloss=.9;sh=120.;}
 else if(k==52){emit=vec3(1.,.80,.42)*3.2;base=vec3(0.);}
 else if(k==53){base=vec3(.80,.68,.50)*(.94+.08*fbm(w.xy*2.));}
 else if(k==54){vec2 p=w.xy;base=vec3(.74,.62,.46)*(.82+.22*fbm(vec2(p.x*1.5,p.y*9.)))*(1.-.3*smoothstep(.005,.002,.3-max(abs(fract(p.x/.6)-.5),abs(fract(p.y/.6)-.5))*.6));gloss=.8;sh=120.;refl=env(reflect(-V,N))*(.03+.3*fr);}
 else if(k==55){vec3 t=texture(decor,uv).rgb;base=t;emit=t*.16;gloss=.12;sh=40.;}
 else if(k==56){base=vec3(.30,.30,.31);refl=env(reflect(-V,N))*vec3(1.35,1.4,1.5)*1.2;gloss=2.4;sh=120.;}
 else if(k==57){float f=vn(w.xy*95.+w.z*60.)*.6+vn(w.yz*210.)*.4;base=mix(vec3(.22,.115,.05),vec3(.46,.28,.14),f)*(uv.x>.5?1.55:1.);N=normalize(N+(vec3(vn(w.xy*120.),vn(w.yz*120.),vn(w.zx*120.))-.5)*.9);sheen=.9;}
 else if(k==6){emit=vec3(1.,.76,.44)*1.9;base=vec3(0.);}
 else if(k==8){base=texture(decor,uv).rgb;gloss=.08;}
 float fz=flz(w),ao=1.;bool flr=k==35||k==37||k==54;
 if(abs(N.z)<.5)ao=.72+.28*smoothstep(0.,.5,w.z-fz);else if(k!=36&&k!=42&&k!=44&&k!=45)ao=.62+.38*smoothstep(0.,.6,edge(w.xy));if(k!=43&&k!=49&&k!=6)ao*=occ(w,N);
 if(flr)emit+=base*vec3(.42,.40,1.)*.45*moon(w.xy)*step(w.z,.1);
 vec3 sp;vec3 d=lights(w,N,V,sh,sp);vec3 col=base*(amb(N)+d)*ao+sp*sc*gloss*ao+emit+refl*ao+base*d*sheen*pow(1.-nv,2.)*ao;
 frag=vec4(grade(col,w,eye),alpha);}`);
// depth only: the rooms and the furniture first, so that the shaders above run once for each pixel; and the same into the height picture
const depthPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec3 b;uniform mat4 vp;uniform vec4 hg;out vec3 w;invariant gl_Position;void main(){w=vec3(hg.x+(a.x-hg.x)*hg.z-(a.y-hg.y)*hg.w,hg.y+(a.x-hg.x)*hg.w+(a.y-hg.y)*hg.z,a.z);gl_Position=vp*vec4(w,1.);}`,`in vec3 w;uniform vec4 clip;out vec4 frag;void main(){if(dot(vec4(w,1.),clip)<0.)discard;frag=vec4(0.);}`);
/*#crowd.glsl.js*/
const CHVS=`layout(location=0) in vec3 a;layout(location=1) in vec4 b;layout(location=2) in vec2 c;layout(location=3) in uvec4 bi;layout(location=4) in vec4 bw;layout(location=5) in vec4 mt;${W_VDECL}
uniform mat4 vp,model;uniform vec4 B[126];out vec4 vk;out vec3 w,n,rest;out vec2 uv;flat out int k;
void main(){${W_VPOS}vec4 r0=vec4(0.),r1=vec4(0.),r2=vec4(0.);for(int i=0;i<4;i++){int j=int(bi[i])*3;r0+=bw[i]*B[j];r1+=bw[i]*B[j+1];r2+=bw[i]*B[j+2];}
 vec4 P=vec4(ap,1.);vec3 p=vec3(dot(r0,P),dot(r1,P),dot(r2,P)),q=vec3(dot(r0.xyz,b.xyz),dot(r1.xyz,b.xyz),dot(r2.xyz,b.xyz));vec4 W=model*vec4(p,1.);w=W.xyz;n=mat3(model)*q;rest=a;uv=c;k=int(mt.x+.5);vk=mt/255.;gl_Position=vp*W;}`;
const charPr=program(CHVS,`
in vec3 w,n,rest;in vec2 uv;flat in int k;uniform vec3 eye,sweater,hair,skin,trousers,shirt;uniform sampler2D atlas;out vec4 frag;${W_DECL}
#define SELF .34
${LIGHTS}
void main(){if(dot(vec4(w,1.),clip)<0.)discard;vec3 V=normalize(eye-w),N=normalize(n);if(dot(V,N)<0.)N=-N;vec3 base=vec3(.5);float gloss=.04,sh=20.;
 if(k<=4){vec4 q=texture(atlas,uv);if(q.a<.4)discard;base=q.rgb;if(k==1){base*=skin;gloss=.16;sh=16.;}if(k==2){base*=hair;gloss=.13;sh=12.;}if(k==3){base*=.78;gloss=.25;}}
 ${W_MAT}if(fem>2.5&&k==2){N=normalize(N+V*.9);gloss=.07;}   // Eli's hair is many small cards: light them together, not one by one
 vec3 sp;vec3 d=lights(w,N,V,sh,sp);${W_SPEC}float rim=pow(1.-max(dot(N,V),0.),3.),ao=.66+.34*smoothstep(0.,.8,w.z-flz(w));
 // faces and clothes must be readable: people get a little more of the room's soft light than the furniture does
 vec3 col=base*(amb(N)*2.5+d*1.05+vec3(.16,.12,.085)*max(dot(N,V),0.))*ao+sp*gloss+(base*.6+.035)*rim*(amb(N)*1.6+d)*.9;frag=vec4(grade(col,w,eye),1.);}`);
const charDepth=program(CHVS,`in vec3 w;out vec4 frag;void main(){frag=vec4(0.);}`);
const glowPr=program(`layout(location=0) in vec2 a;uniform mat4 vp;uniform vec3 pos,rt,upv;uniform float size;out vec2 q;void main(){q=a;gl_Position=vp*vec4(pos+(rt*a.x+upv*a.y)*size,1.);}`,
`in vec2 q;uniform vec3 colr;out vec4 frag;void main(){float d=length(q);frag=vec4(colr*(.5*exp(-d*d*5.)+.16*exp(-d*2.2))*smoothstep(1.,.6,d),1.);}`);
const glowVao=gl.createVertexArray();gl.bindVertexArray(glowVao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);

// ---------- people ----------
const b64=s=>{if(typeof s!=='string')return s;const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return a},info={dur:{}};
const WALK=1.35,RUN=4.0,ease=(k,dt)=>1-exp(-k*dt);let clock=0;
/*#crowd.js*/
/*#npcstep.js*/
/*#steer.js*/
const dress=(m,n)=>womanLook({model:m,...CROWD[m].info.looks[n]});
function makeChar(x,y,h,l){return {x,y,z:0,h,v:0,vx:0,vy:0,roll:0,pit:0,w:[1,0,0],ph:random(),idle:random(),clip:'idle',...l}}
// idle, walk and jog are mixed by speed; the stride is tied to the distance covered, so feet do not slide
// motion-npc-clubs: everyone's step is NPC.step (../people/npcstep.js): phase by distance only, shorter steps when slow, clip fades on any clip change, own idle rates, heads turned to c.heed
function animate(c,dt){NPC.step(c,dt)}
// change what someone is doing without a jump
function play(c,clip){if(c.clip===clip)return;c.clip0=c.clip;c.idle0=c.idle;c.clip=clip;c.idle=0;c.mixT=0}
/*#cast.js*/
const chars=[player,...npcs];
// ---------- worn over a look, and held in a hand ----------
// A coat: a second skin made from the wearer's own outfit where it covers the shoulders, back, arms and hips, set a little out from it and drawn in one colour.
// It keeps the bones and weights of the mesh it is made from, so it moves with her. Left open down the front, to the knee. k.coat=makeCoat(set,outfit,colour)
function makeCoat(set,outfit,col,o={}){const S=CROWD[set],I=S.info,D=set==='f'?DATA.women:set==='m'?DATA.men:DATA.eli,b=b64(D.bin),V=I.verts,dv=new DataView(b.buffer,b.byteOffset,b.byteLength),idx=new Uint32Array(b.slice(V*32).buffer),N=I.bone_names;
 const ok=new Set(['Hips','Spine','Chest','Clavicle.L','Clavicle.R','UpperArm.L','UpperArm.R','Forearm.L','Forearm.R','Thigh.L','Thigh.R'].map(n=>N.indexOf(n))),arm=new Set(['UpperArm.L','UpperArm.R','Forearm.L','Forearm.R'].map(n=>N.indexOf(n)));
 const [f0,cnt]=I.outfits[outfit],seen=new Map,keep=v=>{let r=seen.get(v);if(r!==undefined)return r;const q=v*32;let bb=0,bw=-1;for(let j=0;j<4;j++){const w=b[q+24+j];if(w>bw){bw=w;bb=b[q+20+j]}}
   const x=dv.getFloat32(q,true),y=dv.getFloat32(q+4,true),z=dv.getFloat32(q+8,true);r=ok.has(bb)&&z>(o.hem??.24)&&!(y<-.04&&abs(x-1.25)<(o.open??.055)&&z>.4&&z<1.13)?(arm.has(bb)?2:1):0;seen.set(v,r);return r};
 const tri=[];for(let i=f0;i<f0+cnt;i+=3){const a=idx[i],c=idx[i+1],e=idx[i+2];if(keep(a)&&keep(c)&&keep(e))tri.push(a,c,e)}
 // the colour: one flat cell of her own atlas (the skirt's), tinted
 let uv=null;for(let i=f0;i<f0+cnt&&!uv;i++){const q=idx[i]*32;if(b[q+28]===3)uv=[dv.getUint16(q+16,true),dv.getUint16(q+18,true)]}
 const map=new Map,vs=[];for(const v of tri)if(!map.has(v)){map.set(v,vs.length);vs.push(v)}
 const vb=new Uint8Array(vs.length*32),w=new DataView(vb.buffer);vs.forEach((v,i)=>{const q=v*32,t=i*32;vb.set(b.subarray(q,q+32),t);const d=seen.get(v)===2?(o.sleeve??.016):(o.off??.024);
  for(let j=0;j<3;j++)w.setFloat32(t+j*4,dv.getFloat32(q+j*4,true)+dv.getInt8(q+12+j)/127*d,true);if(uv){w.setUint16(t+16,uv[0],true);w.setUint16(t+18,uv[1],true)}vb[t+28]=3;vb[t+30]=34;vb[t+31]=0});
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,vb,gl.STATIC_DRAW);
 [[0,3,gl.FLOAT,0],[1,4,gl.BYTE,12,1],[2,2,gl.UNSIGNED_SHORT,16,1],[3,4,gl.UNSIGNED_BYTE,20,2],[4,4,gl.UNSIGNED_BYTE,24,1],[5,4,gl.UNSIGNED_BYTE,28]].forEach(([i,c,t,o,m])=>{gl.enableVertexAttribArray(i);m===2?gl.vertexAttribIPointer(i,c,t,32,o):gl.vertexAttribPointer(i,c,t,!!m,32,o)});
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(tri.map(v=>map.get(v))),gl.STATIC_DRAW);gl.bindVertexArray(null);
 return {vao,count:tri.length,col}}
// after the look itself, with its pose and placing still set
function drawCoat(k,u){const C=k.coat,S=CROWD[k.model];gl.bindVertexArray(C.vao);gl.uniform1f(u.fem,S.fem);if(u.trousers)gl.uniform3fv(u.trousers,C.col);gl.drawElements(gl.TRIANGLES,C.count,gl.UNSIGNED_INT,0);gl.uniform1f(u.fem,0)}
// the pose someone is drawn in: their clip, and on top of it an arm put somewhere: for someone eating (k.eat), the fork from the plate to the mouth and
// back; for someone reaching (k.reach), a hand to a point in the room (a pan of the scales, somebody's hand) and back
function poseOf(k){NPC.pose(k);if(k.eat)eatArm(k);   // motion-npc-clubs: clips blended as rotations, head turned to k.heed
if(k.reach&&k.reach.length)reachArms(k)}
// An arm is reached, not aimed: the wrist is put where the hand's working point must be (two bones, shoulder to elbow to wrist, the elbow kept out and
// down where it hangs), then the hand is turned so that point is on the goal. The working point is the middle of the grip, or the tines of a fork held
// the way heldBuild() draws FORKG (turn .3: out of the fist, .105 beyond the grip). Everything is in the model's own space (it faces -y, its right is -x).
const ARMB={};
function armBones(k,side){const S=CROWD[k.model],I=S.info,key=k.model+side;return ARMB[key]??=(()=>{const N=I.bone_names,i=n=>N.indexOf(n),kids=b=>{const o=[b];for(let j=0;j<N.length;j++){let p=I.parents[j];while(p>=0&&p!==b)p=I.parents[p];if(p===b&&j!==b)o.push(j)}return o};
  const ha=i('Hand.'+side),hb=I.bind[ha],ax=norm(sub(I.bind[i('Middle.'+side)],hb)),t0=sub(I.bind[i('Thumb.'+side)],hb),az=norm(cross(ax,t0)),ay=cross(az,ax),c=cos(.3),s=sin(.3),ux=ay.map((v,j)=>v*c+az[j]*s),
   grip=hb.map((v,j)=>v+ax[j]*.055+t0[j]*.25),fork=grip.map((v,j)=>v+ux[j]*.105),hd=i('Head'),hh=I.bind[hd];
  return {ua:i('UpperArm.'+side),fa:i('Forearm.'+side),ha,hd,grip,fork,mid:I.bind[i('Middle.'+side)],lips:[hh[0],hh[1]-.088,hh[2]+.004],head:kids(hd),hand:kids(ha),fore:kids(i('Forearm.'+side)),upper:kids(i('UpperArm.'+side)),out:side==='R'?-1:1}})()}
const poseAt=(P,b,r)=>{const o=b*12;return [0,4,8].map(q=>P[o+q]*r[0]+P[o+q+1]*r[1]+P[o+q+2]*r[2]+P[o+q+3])};
// turn a chain of bones about a pivot: about an axis by an angle, or so that the direction from the pivot to one point swings onto another
function poseTurn(P,bones,pv,n,an){const c=cos(an),sv=sin(an),C=1-c,Q=[c+n[0]*n[0]*C,n[0]*n[1]*C-n[2]*sv,n[0]*n[2]*C+n[1]*sv,n[1]*n[0]*C+n[2]*sv,c+n[1]*n[1]*C,n[1]*n[2]*C-n[0]*sv,n[2]*n[0]*C-n[1]*sv,n[2]*n[1]*C+n[0]*sv,c+n[2]*n[2]*C];
 for(const b of bones){const o=b*12,M=P.slice(o,o+12),t3=[M[3]-pv[0],M[7]-pv[1],M[11]-pv[2]];for(let r=0;r<3;r++){for(let j=0;j<3;j++)P[o+r*4+j]=Q[r*3]*M[j]+Q[r*3+1]*M[4+j]+Q[r*3+2]*M[8+j];P[o+r*4+3]=Q[r*3]*t3[0]+Q[r*3+1]*t3[1]+Q[r*3+2]*t3[2]+pv[r]}}}
function poseSwing(P,bones,pv,from,to){const v=norm(sub(from,pv)),w=norm(sub(to,pv)),ax=cross(v,w),sn=hypot(...ax);if(sn<1e-5)return;poseTurn(P,bones,pv,ax.map(q=>q/sn),atan2(sn,dot(v,w)))}
// a point in the room, in someone's model space (before they are turned and scaled into the room)
function toModel(k,p){const S=CROWD[k.model],a=PI-k.h,ca=cos(a),sa=sin(a),s=SC*(k.tall||1),dx=(p[0]-k.x)/s,dy=(p[1]-k.y)/s;return [ca*dx+sa*dy+S.cx,-sa*dx+ca*dy,(p[2]-k.z)/s-S.oz]}
// the arm: the end point (B.grip or B.fork) onto goal, the wrist off it along wv (the hand's length away)
function armTo(k,B,goal,wv,end,fd){const P=CROWD[k.model].pose,I=CROWD[k.model].info,at=(b,r)=>poseAt(P,b,r),add3=(a,b,f=1)=>a.map((q,i)=>q+b[i]*f);
 const S0=at(B.ua,I.bind[B.ua]),E0=at(B.fa,I.bind[B.fa]),W0=at(B.ha,I.bind[B.ha]),la=hypot(...sub(E0,S0)),lb=hypot(...sub(W0,E0)),Tw=add3(goal,wv);
 const D=sub(Tw,S0),dd=hypot(...D)||1,n=D.map(q=>q/dd),d=clamp(dd,abs(la-lb)+.01,la+lb-.004);
 let pole=add3(sub(E0,S0),[B.out*.3,-.05,-.6]);pole=norm(add3(pole,n,-dot(pole,n)));
 const x=(la*la-lb*lb+d*d)/(2*d),hh=sqrt(max(0,la*la-x*x)),E1=add3(add3(S0,n,x),pole,hh);
 poseSwing(P,B.upper,S0,E0,E1);poseSwing(P,B.fore,at(B.fa,I.bind[B.fa]),at(B.ha,I.bind[B.ha]),Tw);poseSwing(P,B.hand,at(B.ha,I.bind[B.ha]),at(B.ha,end),goal);
 // and rolled about the line from the wrist to that point so the fingers go the way asked (fd), not up across the face
 if(fd){const W=at(B.ha,I.bind[B.ha]),a=norm(sub(goal,W)),f=sub(at(B.ha,B.mid),W),pr=v=>{const q=sub(v,a.map(x=>x*dot(v,a)));return norm(q)},f1=pr(f),d1=pr(fd),an=atan2(dot(cross(f1,d1),a),dot(f1,d1));poseTurn(P,B.hand,W,a,an)}}
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
function eatArm(k){const S=CROWD[k.model],I=S.info,P=S.pose,B=armBones(k,'R'),at=(b,r)=>poseAt(P,b,r);
 // a mouthful every few seconds: down at the plate, up, a moment there, down; not while he is speaking
 const t=(clock+k.eat.ph)%k.eat.every,u=k.says!==undefined&&performance.now()-k.says<2600?0:t<1.6?0:t<2.25?smooth((t-1.6)/.65):t<2.8?1:t<3.5?1-smooth((t-2.8)/.7):0;
 // the head comes down to the fork as it rises (a turn about the model's +x puts the face down)
 if(u>0)poseTurn(P,B.head,at(B.hd,I.bind[B.hd]),[1,0,0],.16*u);
 const mouth=at(B.hd,B.lips),pm=toModel(k,k.eat.plate);
 // where the tines go, and the wrist then: over and behind the plate, the fork pointing down into it; at the top below the lips, in front and a little
 // out to his right, so the fork comes up at a shallow slope from the front (the elbow kept down under the shoulder, the forearm clear of the face)
 const goal=pm.map((q,i)=>q+(mouth[i]-q)*u),vp=norm([-.25,.45,.85]),vm=norm([-.5,-.8,-.3]),v=norm(vp.map((q,i)=>q+(vm[i]-q)*u)),lw=hypot(...sub(B.fork,I.bind[B.ha]));
 armTo(k,B,goal,v.map(q=>q*lw),B.fork,norm([-B.out*.45,-.25*u,-.85]))}
// k.reach: [{side:'R'|'L', at:[x,y,z] or a function giving it, t0 (clock), up, hold, down (seconds; hold null: until let go)}]. On the way the hand moves
// from where the clip has it to the goal; the wrist stays on the line back toward the shoulder, so the arm goes out straight-ish and the elbow bends down
function reachArms(k){const S=CROWD[k.model],I=S.info,P=S.pose;for(const r of k.reach){const e=clock-r.t0,u=e<0?0:e<r.up?smooth(e/r.up):r.hold==null||e<r.up+r.hold?1:1-smooth((e-r.up-r.hold)/r.down);if(u<=0)continue;
  const B=armBones(k,r.side),at=(b,q)=>poseAt(P,b,q),g0=at(B.ha,B.grip),W0=at(B.ha,I.bind[B.ha]),tg=toModel(k,typeof r.at==='function'?r.at():r.at),S0=at(B.ua,I.bind[B.ua]),lw=hypot(...sub(B.grip,I.bind[B.ha]));
  const goal=g0.map((q,i)=>q+(tg[i]-q)*u),wv1=norm(sub(S0,tg)).map((q,i)=>q*lw*.9+[0,0,.35*lw][i]),wv0=sub(W0,g0),wv=wv0.map((q,i)=>q+(wv1[i]-q)*u);armTo(k,B,goal,wv,B.grip,r.fingers||[0,-.5,-.85])}
 k.reach=k.reach.filter(r=>r.hold==null||clock-r.t0<r.up+r.hold+r.down)}
// where a point given in a person's rest pose is now, bent by one bone: the same sums the character shader does, for one bone
function boneTo(k,bone){const S=CROWD[k.model],I=S.info,b=I.bone_names.indexOf(bone);poseOf(k);const P=S.pose.slice(b*12,b*12+12),a=PI-k.h,ca=cos(a),sa=sin(a),cr=cos(k.roll||0),sr=sin(k.roll||0),cp=cos(k.pit||0),sp=sin(k.pit||0),
  R=[ca*cr,sa*cr,-sr,ca*sr*sp-sa*cp,sa*sr*sp+ca*cp,cr*sp,ca*sr*cp+sa*sp,sa*sr*cp-ca*sp,cr*cp].map(v=>v*SC*(k.tall||1));
 const pt=r=>{const x=P[0]*r[0]+P[1]*r[1]+P[2]*r[2]+P[3]-S.cx,y=P[4]*r[0]+P[5]*r[1]+P[6]*r[2]+P[7],z=P[8]*r[0]+P[9]*r[1]+P[10]*r[2]+P[11]+S.oz;return [k.x+R[0]*x+R[3]*y+R[6]*z,k.y+R[1]*x+R[4]*y+R[7]*z,k.z+R[2]*x+R[5]*y+R[8]*z]},
  dir=n=>{const x=P[0]*n[0]+P[1]*n[1]+P[2]*n[2],y=P[4]*n[0]+P[5]*n[1]+P[6]*n[2],z=P[8]*n[0]+P[9]*n[1]+P[10]*n[2];return norm([R[0]*x+R[3]*y+R[6]*z,R[1]*x+R[4]*y+R[7]*z,R[2]*x+R[5]*y+R[8]*z])};
 return {pt,dir,bind:n=>I.bind[I.bone_names.indexOf(n)]}}
// small things held in a hand (a key, a fork): made once round the origin (x out of the fist, z along the fingers), placed in the grip each frame and drawn with the rooms' materials
const HELD=[];
function holdable(f){const g=[],o=XF;XF=null;into(g,f);XF=o;return new Float32Array(g)}
const KEYG=holdable(()=>carKey(9,1,1.0,1));   // his: tan leather, so it reads against black cloth and the brass
// hers: dark leather, and a silver tag on the ring
const KEYT=holdable(()=>{carKey(2,1,1.0,1);lathe(-.058,0,[[0,-.0012],[.014,-.0012],[.014,.0012],[0,.0012]],SILV,{seg:14})});
const FORKG=holdable(()=>{tube([[-.09,0,0],[.04,0,0],[.075,0,.006]],t=>.0045-.0015*t,SILV,{sides:6});for(const y of [-.008,-.003,.003,.008])tube([[.072,y*.8,.005],[.11,y,.004]],.0013,SILV,{sides:4})});
// fix-props: what the dinner talks about. (Here x is out of the fist, y through the palm, z along the fingers.)
// Mrs. Thayer's four pages: folded once, fanned a little, her list of colours down the outer sheet in blue-black ink
const PAGESG=holdable(()=>{for(let i=0;i<4;i++){const o=i*.0018,f=i*.005;bx(-.03+f,-.0035+o,-.07+f*.4,.15+f*.5,-.0027+o,.06-f*.3,CER,10,.12)}
 for(const s of [-1,1]){const y=s<0?-.0038:.0038+.0054;for(let j=0;j<10;j++){const z=.045-j*.0105,L=.025+((j*37+(s>0?11:0))%5)*.011;bx(-.012,y-.0002,z,-.012+L,y+.0002,z+.0032,CER,7,.1);if(j%3!==1)bx(L-.004,y-.0002,z,L+.022,y+.0002,z+.0032,CER,7,.1)}}});
// her very small handbag: black satin, a gilt frame with a kiss-lock, held by its body
const clutchBody=()=>{blob(.06,0,0,.088,.019,.052,CER,{e1:.3,e2:.35,u:1,v:.55,nu:14,nv:8});box(-.028,-.008,.046,.148,.008,.054,BRS);for(const s of [-1,1])blob(.06,s*.0045,.06,.0055,.0045,.0065,BRS,{nu:6,nv:4})};
const CLUTCHG=holdable(clutchBody);
// Mrs. Beaumont's scarf out of his jacket: navy silk with a gold border, gathered in the hand
const SCARFG=holdable(()=>{for(const [x,z,r] of [[.01,0,.034],[.05,-.012,.03],[.085,.01,.026],[-.02,.012,.024]])blob(x,0,z,r,.022,r*.8,CER,{u:7,v:.5,nu:10,nv:6});tube([[-.03,-.018,.02],[.02,-.024,-.018],[.07,-.02,.02],[.11,-.012,-.004]],.0045,BRS,{sides:4});
 tube([[.1,.004,.0],[.13,.01,-.04],[.15,.006,-.1]],t=>.016-.006*t,CER,{sides:6,u:7,v:.5})});
// the headmaster's champagne: a coupe, held by the stem (its foot toward the little finger, the bowl up out of the fist)
const COUPEG=(()=>{const g=holdable(()=>lathe(0,0,[[0,0],[.03,0],[.004,.008],[.004,.08],[.042,.11],[.046,.125]].map(([r,z])=>[r,z-.045]),CRY,{seg:10,u:.5}));for(let i=0;i<g.length;i+=9){const x=g[i],z=g[i+2],nx=g[i+3],nz=g[i+5];g[i]=z;g[i+2]=-x;g[i+3]=nz;g[i+5]=-nx}return g})();
// hand: which hand, at: [out of the fist, along the fingers, through the palm] from the middle of the grip, turn: about the fingers
function grip(k,g,o={}){const h={k,g,hand:o.hand||'R',at:o.at||[0,0,0],turn:o.turn||0,tilt:o.tilt||0,s:o.size||1,pinch:o.pinch||0};HELD.push(h);return h}
const ungrip=h=>{const i=HELD.indexOf(h);if(i>=0)HELD.splice(i,1)};
let heldVao=null,heldBuf=null,heldN=0;
function heldBuild(){heldN=0;if(!HELD.length)return;const parts=[];for(const h of HELD){const k=h.k;if(k.off)continue;const B=boneTo(k,'Hand.'+h.hand),hb=B.bind('Hand.'+h.hand),mb=B.bind('Middle.'+h.hand),tb=B.bind('Thumb.'+h.hand);
  const ax=norm(sub(mb,hb)),t0=sub(tb,hb),az=norm(cross(ax,t0)),ay=cross(az,ax),c=cos(h.turn),s=sin(h.turn),ux=ay.map((v,i)=>v*c+az[i]*s),uz=az.map((v,i)=>v*c-ay[i]*s),grip=hb.map((v,i)=>v+ax[i]*(.055+h.at[1])+ux[i]*h.at[0]+uz[i]*h.at[2]+t0[i]*.25);
  let ct=cos(h.tilt),st=sin(h.tilt),X=ux.map((v,i)=>v*ct+ax[i]*st),Y=ax.map((v,i)=>v*ct-ux[i]*st),Z=uz;const G=h.g,out=new Float32Array(G.length);
  // pinched (a key): between the thumb and the side of the forefinger, the bow in the pinch and the blade out past the forefinger, away from the hand,
  // its flat to the thumb; nothing of it inside the fingers
  if(h.pinch){const ib=B.bind('Index.'+h.hand),ds=norm(sub(ib,mb));X=norm(ds.map((v,i)=>v*.8+ax[i]*.6));Z=az;Y=norm(cross(X,az));const P0=ib.map((v,i)=>v+ax[i]*.026+ds[i]*.012);for(let i=0;i<3;i++)grip[i]=P0[i]}
  for(let i=0;i<G.length;i+=9){const q=h.s,p=[0,1,2].map(j=>grip[j]+(X[j]*G[i]+Z[j]*G[i+1]+Y[j]*G[i+2])*q),n=[0,1,2].map(j=>X[j]*G[i+3]+Z[j]*G[i+4]+Y[j]*G[i+5]),w=B.pt(p),wn=B.dir(n);out.set(w,i);out.set(wn,i+3);out[i+6]=G[i+6];out[i+7]=G[i+7];out[i+8]=G[i+8]}
  parts.push([out,zoneOf(k.x,k.y,k.z)])}
 const all=new Float32Array(parts.reduce((a,p)=>a+p[0].length,0));let o=0;for(const [p] of parts){all.set(p,o);o+=p.length}
 if(!heldVao){heldVao=gl.createVertexArray();gl.bindVertexArray(heldVao);heldBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,heldBuf);[[0,3,0],[1,3,12],[2,2,24],[3,1,32]].forEach(([i,n,q])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,36,q)});gl.bindVertexArray(null)}
 gl.bindBuffer(gl.ARRAY_BUFFER,heldBuf);gl.bufferData(gl.ARRAY_BUFFER,all,gl.DYNAMIC_DRAW);heldN=all.length/9;heldBuild.parts=parts}
function heldDraw(vp,eye,clip,see){if(!heldN)return;common(hallPr,vp,eye,clip);gl.uniform1i(hallPr.u.mode,0);hinge(hallPr);gl.bindVertexArray(heldVao);let f=0;for(const [p,z] of heldBuild.parts){const n=p.length/9;if(see.includes(z)){zoneLight(hallPr,z);gl.drawArrays(gl.TRIANGLES,f,n)}f+=n}}
/*#frame.js*/
/*#story.js*/
/*#street.js*/

// ---------- the city behind the glass ----------
function paintCity(){const W=4096,H=1024,P=W/240,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),X=az=>(az+75)*P,Y=el=>(34-el)*P,HZ=Y(-1);
 let sd=77;const r=()=>{sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},R=(a,b)=>a+(b-a)*r(),pick=a=>a[floor(r()*a.length)];
 const LIT=['255,206,138','255,224,176','255,188,110','214,228,255','176,204,255'],blob=(px,py,rx,ry,col,a)=>{x.save();x.translate(px,py);x.scale(1,ry/rx);const g=x.createRadialGradient(0,0,0,0,0,rx);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(.4,`rgba(${col},${a*.45})`);g.addColorStop(1,`rgba(${col},0)`);x.fillStyle=g;x.fillRect(-rx,-rx,2*rx,2*rx);x.restore()};
 let g=x.createLinearGradient(0,0,0,HZ);for(const [o,k] of [[0,'#04061a'],[.35,'#080c2a'],[.62,'#111638'],[.82,'#1c2046'],[.94,'#30294a'],[1,'#4a344a']])g.addColorStop(o,k);x.fillStyle=g;x.fillRect(0,0,W,HZ+2);
 for(let i=0;i<46;i++){const py=R(Y(26),Y(3)),k=(py-Y(26))/(Y(3)-Y(26));blob(R(0,W),py,R(160,460),R(8,26)*(1+k),k>.55?'72,58,84':'28,34,72',R(.05,.15))}   // low cloud with the city under it
 blob(X(84),HZ,900,170,'226,150,92',.16);blob(X(20),HZ,700,130,'170,120,130',.1);blob(X(140),HZ,600,130,'190,130,110',.1);
 x.fillStyle='#12132c';x.beginPath();x.moveTo(0,HZ);for(let px=0;px<=W;px+=8)x.lineTo(px,HZ-14-20*(.5+.5*sin(px*.0031))*(.6+.4*sin(px*.011+2))-5*sin(px*.037));x.lineTo(W,HZ);x.fill();
 for(let i=0;i<900;i++){x.fillStyle=`rgba(${pick(LIT)},${R(.15,.7)})`;x.fillRect(R(0,W),HZ-R(1,26),1.4,1.4)}
 // a building: body, its own faint light from below, lit windows
 const tower=(px,pb,w,hh,body,cw,ch,p,al,hue)=>{g=x.createLinearGradient(0,pb-hh,0,pb);g.addColorStop(0,body);g.addColorStop(1,hue||body);x.fillStyle=g;x.fillRect(px,pb-hh,w,hh);const warm=r()<.7;for(let wy=pb-hh+ch*.8;wy<pb-ch*.3;wy+=ch){const floor_=r()<.08?1.7:1,dark=r()<.12;if(dark)continue;for(let wx=px+cw*.45;wx<px+w-cw*.7;wx+=cw)if(r()<p*floor_){x.fillStyle=`rgba(${warm?LIT[floor(r()*3)]:LIT[2+floor(r()*3)]},${al*R(.25,1)})`;x.fillRect(wx,wy,cw*.58,ch*.5)}}};
 // the far shore across the bay: the mountain behind Ascension Head and Blackwood Pass, ridge over ridge, a few lights on the road down to the bridge
 for(const [k,base,amp,col,f] of [[0,9,6,'#0b0d22',.004],[1,6,4,'#090b1d',.007],[2,3.2,2.4,'#070918',.013]]){x.fillStyle=col;x.beginPath();x.moveTo(0,HZ+2);
  for(let px=0;px<=W;px+=6){const az=px/P-75,e=base+amp*(.55+.45*sin(px*f+k*2.1))*(.7+.3*sin(px*f*3.7+k))+(k===0?7*exp(-(((az-95)/30)**2)):0)-(az<30?(30-az)*.08:0);x.lineTo(px,Y(max(-.6,e)))}x.lineTo(W,HZ+2);x.fill()}
 for(let i=0;i<70;i++){const az=R(-40,150),e=R(-.4,5);blob(X(az),Y(e),2.2,2.2,pick(LIT),R(.2,.7))}
 {let az=30,e=.2;for(let i=0;i<60;i++){az+=R(.6,1.4);e+=R(-.05,.17)*(i%14<7?1:-1);blob(X(az),Y(max(.1,e)),2.6,2.6,'255,176,92',.8)}}
 // water: the skyline turned over, pulled long and broken by ripples
 const copy=document.createElement('canvas');copy.width=W;copy.height=H;copy.getContext('2d').drawImage(c,0,0);x.fillStyle='#0a0c22';x.fillRect(0,HZ,W,H-HZ);x.save();x.translate(0,HZ);x.scale(1,-1.5);for(const [dx,a] of [[0,.34],[-2,.2],[2,.2],[5,.12],[-5,.12]]){x.globalAlpha=a;x.drawImage(copy,0,HZ-150,W,150,dx,-150,W,150)}x.restore();x.globalAlpha=1;
 for(let i=0;i<5200;i++){const t=r()**1.5,py=HZ+1+t*150,l=R(6,40)*(.4+t);x.fillStyle=r()<.72?`rgba(3,6,20,${R(.15,.6)})`:`rgba(120,130,190,${R(.02,.1)})`;x.fillRect(R(0,W),py,l,1+1.6*t)}
 for(let i=0;i<90;i++){const px=X(R(-75,165)),col=pick(LIT),n=R(40,130);for(let j=0;j<n;j+=3){x.fillStyle=`rgba(${col},${.34*(1-j/n)*R(.2,1)})`;x.fillRect(px-R(1,4)-j*.02,HZ+j,R(3,9),1.8)}}
 // Ascension Bridge, close on the left: its north end below the window at 59 degrees left, the near tower at 34, the far one at 15, the deck on
 // to the far shore; the cables, the hangers, the lit deck and its traffic (canvas az = the window's angle + 83, left negative)
 {const N=24,T1=49,T2=68,S=72,dk=az=>az<T1?mix(-6.2,-2.6,(az-N)/(T1-N)):az<T2?mix(-2.6,-.9,(az-T1)/(T2-T1)):mix(-.9,-.45,(az-T2)/(S-T2)),top=[16,6.2],tw=[[T1,2.4],[T2,1.05]];
  const cab=az=>az<T1?mix(dk(N)+.6,top[0],((az-N)/(T1-N))**1.6):az<T2?mix(top[0],top[1],(az-T1)/(T2-T1))-7.5*sin(PI*(az-T1)/(T2-T1)):mix(top[1],dk(S)+.3,((az-T2)/(S-T2))**.7);
  for(let az=N+.01;az<S;az+=.3){x.lineWidth=az<T1?2:1;x.strokeStyle='rgba(190,90,70,.32)';x.beginPath();x.moveTo(X(az),Y(cab(az)));x.lineTo(X(az),Y(dk(az)));x.stroke()}
  x.fillStyle='#120a14';x.beginPath();x.moveTo(X(N),Y(dk(N)-1.1));for(let az=N;az<=S;az+=.5)x.lineTo(X(az),Y(dk(az)-.35*(1-(az-N)/(S-N))));for(let az=S;az>=N;az-=.5)x.lineTo(X(az),Y(dk(az)+.25));x.fill();
  for(const [t,wd] of tw){const tp=t===T1?top[0]:top[1];x.fillStyle='#2a1418';for(const dx of [-wd*.42,wd*.3])x.fillRect(X(t+dx),Y(tp+.4),wd*.14*P,Y(dk(t)-4)-Y(tp+.4));for(const e of [tp,tp*.72,tp*.42])x.fillRect(X(t-wd*.45),Y(e),wd*.9*P,3+wd*2);
   blob(X(t),Y((tp+dk(t))/2),wd*9,wd*40,'255,150,90',.32);blob(X(t),Y(tp+.3),10+wd*6,10+wd*6,'255,60,40',.9)}
  for(let az=N+.02;az<S;az+=.3){blob(X(az),Y(cab(az)),2.6,2.6,'255,226,190',.85)}
  for(let az=N;az<S;az+=az<T1?.45:.3)blob(X(az),Y(dk(az)+.25),az<T1?6:3.4,az<T1?6:3.4,'255,176,92',.9);
  for(let i=0;i<120;i++){const az=R(N,S);x.fillStyle=r()<.5?'rgba(255,250,236,.95)':'rgba(255,60,40,.9)';x.fillRect(X(az),Y(dk(az))-1.4,az<T1?4:2.2,1.6)}
  for(let i=0;i<40;i++){const px=X(R(N+4,S));for(let j=0;j<110;j+=3){x.fillStyle=`rgba(255,190,120,${.28*(1-j/110)*R(.2,1)})`;x.fillRect(px+R(-4,3),HZ+6+j,R(3,8),1.7)}}}
 // boats at anchor; the finger piers along the waterfront below, their lamps, the pleasure pier's wheel far down on the left
 for(let i=0;i<16;i++){const px=X(R(40,160)),py=Y(R(-7,-3));blob(px,py,6,6,pick(LIT),.9);blob(px,py+14,4,20,pick(LIT),.3)}
 for(let i=0;i<14;i++){const az=-30+i*10+R(-2,2),e0=-17-R(0,2),e1=e0+R(3,5);for(let t=0;t<1;t+=.12)blob(X(az+t*R(-3,3)),Y(mix(e0,e1,t)),3,3,'255,190,110',.7)}
 {const cx=X(7),cy=Y(-8.5),rr=3.2*P;x.strokeStyle='rgba(255,120,190,.6)';x.lineWidth=2;x.beginPath();x.arc(cx,cy,rr,0,2*PI);x.stroke();for(let i=0;i<24;i++){const t=i/24*2*PI;blob(cx+cos(t)*rr,cy+sin(t)*rr,4,4,i%3?'255,200,120':'255,90,170',.9)}}
 // the quay below: the promenade's twin lamps, the ferry hall's arcade with its clock tower (24 degrees left), cars on the waterfront
 const Q=Y(-19.5);x.fillStyle='#060817';x.fillRect(0,Q,W,H-Q);x.fillStyle='#11142a';x.fillRect(0,Q,W,3);for(let az=-75;az<165;az+=1.1){const px=X(az+R(-.1,.1));blob(px,Q-6,12,12,'255,184,104',.75);x.fillStyle='rgba(255,236,200,1)';x.fillRect(px-1,Q-7,2.2,2.2)}
 for(let i=0;i<90;i++){const px=R(0,W);blob(px,Q+R(10,14),6,3.4,r()<.5?'255,246,226':'255,54,36',.8)}
 {const t=59,F_=Y(-21.5);x.fillStyle='#3a2e24';x.fillRect(X(t-14),Y(-15),28*P,F_-Y(-15));for(let az=t-13;az<t+13;az+=1.2)blob(X(az),Y(-18.4),5,9,'255,200,120',.8);
  x.fillStyle='#4a4034';x.fillRect(X(t-1.1),Y(-4),2.2*P,Y(-15)-Y(-4));x.fillStyle='#0e2a24';x.beginPath();x.moveTo(X(t-1.25),Y(-4));x.lineTo(X(t+1.25),Y(-4));x.lineTo(X(t),Y(-1));x.fill();
  blob(X(t),Y(-6),1.3*P,1.3*P,'255,210,140',.9);x.fillStyle='rgba(30,20,10,.85)';x.fillRect(X(t)-1,Y(-6)-1.1*P*.8,2,1.1*P*.8);x.save();x.translate(X(t),Y(-6));x.rotate(1.1);x.fillRect(-1,-.8*P*.8,2,.8*P*.8);x.restore();
  blob(X(t),Y(-1.2),5,5,'255,40,20',.95);x.fillStyle='rgba(255,90,40,.9)';x.font='bold 22px Arial';x.textAlign='center';x.fillText('PORT AURELIA FERRY',X(t),Y(-14.2))}
 // the Heights' own roofs below the windows: Cliff Avenue's painted houses, their attic lights, the lanterns along the balustrade
 for(let k=0;k<2;k++)for(let az=-75;az<165;){const w=R(3,6)*(k?1.4:1),el=-12.5-k*4-R(0,1.4),px=X(az);x.fillStyle=['#0d0d1c','#0a0a16'][k];x.beginPath();x.moveTo(px,H+4);x.lineTo(px,Y(el));x.lineTo(px+w*P*.5,Y(el+R(.6,2.2)*(r()<.4?1:0)));x.lineTo(px+w*P,Y(el));x.lineTo(px+w*P,H+4);x.fill();
  for(let wy=Y(el)+10;wy<H;wy+=26)for(let wx=px+6;wx<px+w*P-8;wx+=22)if(r()<.3){x.fillStyle=`rgba(${pick(LIT)},${R(.5,.9)})`;x.fillRect(wx,wy,9,13)}az+=w*R(1,1.1)}
 for(let az=-75;az<165;az+=3.4)blob(X(az),Y(-11.6),5,5,'255,200,130',.75);
 return c}
// ---------- painted pictures ----------
function art(){const c=document.createElement('canvas');c.width=c.height=2048;const x=c.getContext('2d'),S=512;let s=7;const R=()=>(s=s*16807%2147483647)/2147483647;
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
 // 6: the photograph on the landing: a night, headlights, a row of cars and motorcycles, twelve people, and room at the end of the row
 at(6,()=>{const g=x.createLinearGradient(0,0,0,S);g.addColorStop(0,'#0b0d14');g.addColorStop(.55,'#1c1f2a');g.addColorStop(1,'#3a352e');x.fillStyle=g;x.fillRect(0,0,S,S);for(let i=0;i<30;i++){x.fillStyle='rgba(255,210,150,'+(.2+R()*.6)+')';x.fillRect(R()*S,150+R()*60,2,2)}
  const cs=['#7d1a18','#5b6067','#22262c','#8fb0bd','#c9a22a','#15161a','#1d2b55','#6d1f22','#d8d8d4','#2a2d30','#30343c','#a9adb2'];for(let i=0;i<12;i++){const px=22+i*36,m=i%3===2;x.fillStyle=cs[i];if(m){x.beginPath();x.ellipse(px+16,336,15,12,0,0,7);x.fill();x.fillStyle='#08090b';for(const d of [4,28]){x.beginPath();x.arc(px+d,350,9,0,7);x.fill()}}else{x.beginPath();x.moveTo(px,352);x.quadraticCurveTo(px+2,322,px+10,318);x.lineTo(px+26,318);x.quadraticCurveTo(px+34,322,px+36,352);x.fill();x.fillStyle='rgba(255,240,200,.9)';x.fillRect(px+2,334,5,4);x.fillRect(px+29,334,5,4)}
   x.fillStyle=['#2a2b31','#3c3026','#1a1b20'][i%3];x.fillRect(px+11,272+i%2*5,14,46);x.fillStyle='#c79a78';x.beginPath();x.arc(px+18,264+i%2*5,7,0,7);x.fill();x.fillStyle=['#1a120d','#6b4526','#0e0c0c','#c09458'][i%4];x.beginPath();x.arc(px+18,261+i%2*5,7.4,PI,0);x.fill()}x.fillStyle='rgba(255,235,190,.10)';x.fillRect(0,300,S,120);grain(700,.05)});
 // 7: a seascape at dusk (landing, salon)
 at(7,()=>{let g=x.createLinearGradient(0,0,0,S);g.addColorStop(0,'#27304f');g.addColorStop(.5,'#b06a5a');g.addColorStop(.58,'#e9b27c');g.addColorStop(.6,'#25344a');g.addColorStop(1,'#0c1420');x.fillStyle=g;x.fillRect(0,0,S,S);
  for(let i=0;i<70;i++){x.fillStyle='rgba(240,190,140,'+(.05+R()*.2)+')';const y=310+R()*190;x.fillRect(180+R()*150-(y-310)*.2,y,20+R()*70+(y-310)*.3,2)}x.fillStyle='#10131a';x.beginPath();x.moveTo(0,310);x.lineTo(90,290);x.lineTo(150,306);x.lineTo(0,330);x.fill();grain(900,.06)});
 return c}
const tex=(im,rep)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,8);return t};
let decorTex,cityTex;

// ---------- camera, input, game ----------
const keys={};let camYaw=0,camPitch=.1,dragging=false,state='intro',free=null,sim=null,lastLook=-9,camD=2.9,camX=START[0],camY=START[1],camZ=0,fovK=0;
addEventListener('keydown',e=>{keys[e.code]=1;if(e.code==='KeyR'&&state==='done')reset();if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault()});addEventListener('keyup',e=>keys[e.code]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
const lookBy=(dx,dy,s)=>{camYaw+=dx*s;camPitch=clamp(camPitch+dy*s*.8,-.45,.65);lastLook=clock};
cv.addEventListener('pointerdown',e=>{dragging=true;if(state==='play'&&e.pointerType==='mouse'&&cv.requestPointerLock){const p=cv.requestPointerLock();p&&p.catch&&p.catch(()=>{})}});addEventListener('pointerup',()=>dragging=false);
addEventListener('pointermove',e=>{const lock=document.pointerLockElement===cv;if(lock||dragging)lookBy(e.movementX,e.movementY,lock?.0026:.005)});
const $=id=>document.getElementById(id);
function reset(){Object.assign(player,{x:START[0],y:START[1],z:0,h:0,v:0,vx:0,vy:0});camZ=0;camYaw=0;camX=player.x;camY=player.y;state='play';clock=0;lastLook=-9;$('end').style.opacity=0;}
const angd=(a,b)=>{let d=(a-b)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};
// walls stop only the part of a step that goes into them, so he slides along; furniture and people push him out the nearest side
function collide(c,ox,oy){if(!inA(c.x,c.y)){if(inA(c.x,oy)){c.y=oy;c.vy=0}else if(inA(ox,c.y)){c.x=ox;c.vx=0}else{c.x=ox;c.y=oy;c.vx=c.vy=0}}
 if(c.z<1)for(const [x0,y0,x1,y1] of BOXES)if(c.x>x0&&c.x<x1&&c.y>y0&&c.y<y1){const e=[c.x-x0,x1-c.x,c.y-y0,y1-c.y],i=e.indexOf(min(...e));if(i===0){c.x=x0;c.vx=min(c.vx,0)}else if(i===1){c.x=x1;c.vx=max(c.vx,0)}else if(i===2){c.y=y0;c.vy=min(c.vy,0)}else{c.y=y1;c.vy=max(c.vy,0)}}
if(c.z<1||c.z>2.5)props.push(c,.26);
 // (fix-clipping) seated people block at the knees; a ghost (walking, riding, dancing) turns solid again once it has stopped and he has stepped clear
 for(const n of npcs){if(n.off)continue;let nx=n.x,ny=n.y,R=.5;if(n.seated){nx+=.28*sin(n.h);ny+=.28*cos(n.h);R=.42}else if(n.ghost){if(!n.route&&n.clip!=='slow'&&!(typeof RIDES!=='undefined'&&RIDES.some(q=>q.n===n))&&hypot(c.x-n.x,c.y-n.y)>.7)n.ghost=0;continue}const dx=c.x-nx,dy=c.y-ny,d=hypot(dx,dy);if(d<R&&d>1e-4&&abs(n.z-c.z)<1){const k=(R-d)/d;c.x+=dx*k;c.y+=dy*k;const vn=(c.vx*dx+c.vy*dy)/d;if(vn<0){c.vx-=vn*dx/d;c.vy-=vn*dy/d}}}}
function pad(){const g=navigator.getGamepads&&[...navigator.getGamepads()].find(p=>p&&p.connected);if(!g)return null;const dz=v=>abs(v||0)<.15?0:v,b=i=>g.buttons[i]&&g.buttons[i].pressed;
 return {f:-dz(g.axes[1]),r:dz(g.axes[0]),lx:dz(g.axes[2]),ly:dz(g.axes[3]),run:!!(b(0)||b(7)||b(10))}}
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
 run=gaitRun(run);if(sim){f=sim.f;r=sim.r;run=sim.run}if(state!=='play'||busy()&&!(hearing&&!ring&&!cine)||player.sitting||DANCE)f=r=0;
 // the velocity eases toward where the stick or keys point, so starts, stops and changes of direction carry momentum
 const to=sim&&sim.to,m=to?1:min(1,hypot(f,r)),top=(run?RUN:WALK)*m,want=to?atan2(to[0]-p.x,to[1]-p.y):camYaw+atan2(r,f),v0=hypot(p.vx,p.vy),k=ease(m?(run?4.5:6.5):9,dt);
 STEER.move(p,{m,top,want,k,dt,to,ground:floorZ});   /* motion-player: ../people/steer.js (was: velocity eased straight toward the stick; he now goes the way he faces, pivots from standing, brakes into a reversal, slows for stairs) */const ox=p.x,oy=p.y;p.x+=p.vx*dt;p.y+=p.vy*dt;if(player.sitting||DANCE){p.x=ox;p.y=oy;p.vx=p.vy=0}else collide(p,ox,oy);p.v=hypot(p.vx,p.vy);
 if(sim&&sim.done&&(hypot(sim.to[0]-p.x,sim.to[1]-p.y)<.12||(sim.left-=dt)<0)){const f_=sim.done;sim=null;p.vx*=.3;p.vy*=.3;f_()}
p.z+=(floorZ(p.x,p.y)-p.z)*ease(14,dt);camZ+=(p.z-camZ)*ease(6,dt);
 const h0=p.h;STEER.turn(p,dt);   /* motion-player: capped, eased turn rate (was: heading chased the velocity at 11/s with no limit, 20 rad/s reversals) */
 const om=angd(p.h,h0)/max(dt,1e-4),acc=(p.v-v0)/max(dt,1e-4);p.roll+=(clamp(-om*p.v*.028,-.16,.16)-p.roll)*ease(7,dt);p.pit+=(clamp(acc*.012,-.05,.07)+.006*p.v-p.pit)*ease(6,dt);
 camX+=(p.x-camX)*ease(12,dt);camY+=(p.y-camY)*ease(12,dt);fovK+=((p.v>WALK+.4?1:0)-fovK)*ease(3,dt);
 if(m&&clock-lastLook>1.1)camYaw+=angd(p.h,camYaw)*ease(1.6,dt)*(.5+.5*cos(angd(p.h,camYaw)));
 const ct=camTarget();camD=ct.dist<camD?ct.dist:camD+(ct.dist-camD)*ease(4,dt);
 party(dt);for(const c of chars)animate(c,dt);
 story(dt)}
function camTarget(){const t=[camX,camY,1.52+camZ],d=[sin(camYaw)*cos(camPitch),cos(camYaw)*cos(camPitch),-sin(camPitch)],ok=s=>inC(t[0]-d[0]*s,t[1]-d[1]*s,t[2]-d[2]*s+.12);let dist=3.0;
 // (fix-clipping, from Altair) if the point over his head is itself in a wall, move it a little into the room; the camera may then come all the way in (he fades), never through the wall
 if(!ok(0)){near:for(let r=.04;r<1;r+=.04)for(let i=0;i<24;i++){const x=t[0]+r*cos(i*PI/12),y=t[1]+r*sin(i*PI/12);if(inC(x,y,t[2]+.12)){t[0]=x;t[1]=y;break near}}}
 for(let s=.15;s<=3.01;s+=.15)if(!ok(s)){let a=s-.15,b=s;for(let i=0;i<5;i++){const m=(a+b)/2;ok(m)?a=m:b=m}dist=a;break}
 return {t,d,dist:max(dist,0)}}
function camera(){if(T.on&&T.cam)return T.cam;return walkCam()}
function walkCam(){if(free)return free;const {t,d,dist:far}=camTarget(),dist=min(camD,far);let o=.32*min(1,dist/2);if(!inC(t[0]-d[0]*dist+d[1]*o,t[1]-d[1]*dist-d[0]*o,t[2]-d[2]*dist+.12))o=0;const sx=d[1]*o,sy=-d[0]*o;
 return {eye:[t[0]-d[0]*dist+sx,t[1]-d[1]*dist+sy,t[2]-d[2]*dist+.12],at:[t[0]+d[0]+sx,t[1]+d[1]+sy,t[2]+d[2]+.1],fov:.95+.07*fovK+.12*(1-clamp(dist/1.2,0,1))}}
// how solid someone is drawn: they fade out as the play camera gets within arm's length
// (a talking camera is placed clear of everyone's head, so there only someone the camera is actually inside fades)
const solidity=(k,r)=>free?+(r>=.5):T.on&&T.cam?clamp((r-.28)/.17,0,1):clamp((r-.38)/.5,0,1);
// the lamps of one room, for whatever is drawn next with this program
function zoneLight(pr,zi){const Z=ZONES[zi],u=pr.u;gl.uniform4fv(u.L,Z.LV);gl.uniform4fv(u.LC,Z.LCV);gl.uniform4fv(u.DL,Z.DV);gl.uniform2i(u.cnt,Z.L.length,Z.D.length);gl.uniform4fv(u.KEY,Z.key);gl.uniform2fv(u.AMBI,Z.amb)}
const common=(pr,vp,eye,clip)=>{gl.useProgram(pr.p);gl.uniformMatrix4fv(pr.u.vp,false,vp);gl.uniform3fv(pr.u.eye,eye);gl.uniform4fv(pr.u.clip,clip);gl.uniform1i(pr.u.hm,4)};
const hinge=(pr,d)=>{const a=d?-Math.sign(d.x)*d.a:0;gl.uniform4f(pr.u.hg,d?d.x:0,d?d.y:0,cos(a),sin(a))};
function rooms(pr,see,light){for(const z of see){if(!ZR[z][1])continue;if(light)zoneLight(pr,z);gl.drawArrays(gl.TRIANGLES,...ZR[z])}
 if(see.includes(HALL)){if(light)zoneLight(pr,HALL);for(const d of DOORS){hinge(pr,d);gl.drawArrays(gl.TRIANGLES,...d.r)}hinge(pr)}
 for(const x of XR){if(!x.r[1]||!see.includes(x.z)||!x.on())continue;if(light)zoneLight(pr,x.z);hinge(pr,x.hg&&x.hg());gl.drawArrays(gl.TRIANGLES,...x.r)}hinge(pr)}
// the picture seen from above: rooms and furniture once, people every frame. All soft shadows are read from it
const HMN=1536,topVp=new Float32Array([2/HM[2],0,0,0,0,2/HM[3],0,0,0,0,-2/2.4,0,-(2*HM[0]+HM[2])/HM[2],-(2*HM[1]+HM[3])/HM[3],4.6/2.4-1,1]);let hmS,hmD;
function heightInit(){const mk=()=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,HMN,HMN,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);for(const [p,v] of [[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,p,v);
  const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);return {t,fb}};
 hmS=mk();hmD=mk();gl.bindFramebuffer(gl.FRAMEBUFFER,hmS.fb);gl.viewport(0,0,HMN,HMN);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LESS);gl.clear(gl.DEPTH_BUFFER_BIT);
 gl.useProgram(depthPr.p);gl.uniformMatrix4fv(depthPr.u.vp,false,topVp);gl.uniform4fv(depthPr.u.clip,NOCLIP);hinge(depthPr);gl.bindVertexArray(hallVao);for(const q of ZR)if(q[1])gl.drawArrays(gl.TRIANGLES,...q);for(const p of planes)if(p.floor)for(const [,f,c] of p.parts)gl.drawArrays(gl.TRIANGLES,f,c);props.depth();gl.bindVertexArray(null);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
function heightFrame(see,eye){gl.bindFramebuffer(gl.READ_FRAMEBUFFER,hmS.fb);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,hmD.fb);gl.blitFramebuffer(0,0,HMN,HMN,0,0,HMN,HMN,gl.DEPTH_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.FRAMEBUFFER,hmD.fb);gl.viewport(0,0,HMN,HMN);gl.depthMask(true);gl.depthFunc(gl.LESS);
 gl.useProgram(charDepth.p);gl.uniformMatrix4fv(charDepth.u.vp,false,topVp);gl.activeTexture(gl.TEXTURE0);for(const k of chars)if(!k.off&&k.z<1.2&&see.includes(k.zn)&&hypot(k.x-eye[0],k.y-eye[1])<16)person(k,charDepth,2);
 if(see.includes(HALL)){gl.useProgram(depthPr.p);gl.bindVertexArray(hallVao);for(const d of DOORS){hinge(depthPr,d);gl.drawArrays(gl.TRIANGLES,...d.r)}hinge(depthPr)}
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,hmD.t);gl.activeTexture(gl.TEXTURE0)}
// one person: the pose, the turn to the heading, the lean into corners and with acceleration (pivoting on the floor under them)
function person(k,pr,lod,hl=lod){if(k.prop)return drawProp(k,pr);poseOf(k);const M=CROWD[k.model],a=PI-k.h,ca=cos(a),sa=sin(a),cr=cos(k.roll),sr=sin(k.roll),cp=cos(k.pit),sp=sin(k.pit),R=[ca*cr,sa*cr,-sr, ca*sr*sp-sa*cp,sa*sr*sp+ca*cp,cr*sp, ca*sr*cp+sa*sp,sa*sr*cp-ca*sp,cr*cp].map(v=>v*SC*(k.tall||1)),ox=-M.cx,oz=M.oz;
 gl.uniformMatrix4fv(pr.u.model,false,new Float32Array([R[0],R[1],R[2],0,R[3],R[4],R[5],0,R[6],R[7],R[8],0,k.x+R[0]*ox+R[6]*oz,k.y+R[1]*ox+R[7]*oz,k.z+R[2]*ox+R[8]*oz,1]));drawWoman(k,pr.u,lod,hl);if(k.coat&&pr===charPr)drawCoat(k,pr.u)}
const IDENT={};function drawProp(k,pr){const S_=CROWD[k.model],I=S_.info,r=I.extras&&I.extras[k.prop];if(!r||!S_.tex)return;const u=pr.u,a=PI-k.h,ca=cos(a),sa=sin(a),s=SC*(k.tall||1),ox=-S_.cx,oz=S_.oz;
 gl.uniformMatrix4fv(u.model,false,new Float32Array([ca*s,sa*s,0,0,-sa*s,ca*s,0,0,0,0,s,0,k.x+ca*s*ox,k.y+sa*s*ox,k.z+s*oz,1]));
 const B=IDENT[S_.key]||(IDENT[S_.key]=(()=>{const b=new Float32Array(I.bones*12);for(let i=0;i<I.bones;i++){b[i*12]=b[i*12+5]=b[i*12+10]=1}return b})());
 gl.bindVertexArray(S_.vao);gl.bindTexture(gl.TEXTURE_2D,S_.tex);gl.uniform4fv(u.B,B);gl.uniform1f(u.fem,S_.fem);if(u.fskin)gl.uniform3fv(u.fskin,[1,1,1]);if(u.blink)gl.uniform1f(u.blink,0);if(u.mv)gl.uniform4f(u.mv,0,0,0,0);if(u.gaze)gl.uniform2f(u.gaze,0,0);
 for(const nm of ['sweater','hair','skin','trousers','shirt'])if(u[nm])gl.uniform3fv(u[nm],[1,1,1]);const [f,n]=S_.part.get(r[0])[0];gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_INT,f*4);gl.uniform1f(u.fem,0)}
// one pass over the rooms that can be seen, from a given eye: rooms, furniture, people, then the lamp halos. clip is the half-space kept (mirror passes keep only what is in front of the glass).
function scene(vp,view,eye,clip,see,cam,mir){
 gl.useProgram(depthPr.p);gl.uniformMatrix4fv(depthPr.u.vp,false,vp);gl.uniform4fv(depthPr.u.clip,clip);gl.bindVertexArray(hallVao);gl.colorMask(false,false,false,false);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1,2);rooms(depthPr,see);gl.disable(gl.POLYGON_OFFSET_FILL);gl.colorMask(true,true,true,true);gl.depthFunc(gl.LEQUAL);
 common(hallPr,vp,eye,clip);gl.uniform1i(hallPr.u.mode,0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,decorTex);rooms(hallPr,see,1);
 common(props.pr,vp,eye,clip);props.bind();for(const z of see){zoneLight(props.pr,z);props.draw(z)}
 common(charPr,vp,eye,clip);gl.uniform1i(charPr.u.atlas,0);gl.activeTexture(gl.TEXTURE0);let lit=-1;const fw=[-view[2],-view[6],-view[10]];
 const L=[];for(const k of chars){if(k.off||!see.includes(k.zn))continue;const dx=k.x-eye[0],dy=k.y-eye[1],dz=k.z+.9-eye[2],dd=hypot(dx,dy);if(dx*fw[0]+dy*fw[1]+dz*fw[2]<-.9||clip[0]*k.x+clip[1]*k.y+clip[2]*(k.z+.9)+clip[3]<-.6||mir===1&&dd>11)continue;const vis=mir?1:abs(dz)<1.6?solidity(k,dd):1;if(vis>.03)L.push([k,dd,vis])}
 if(!HELMET.off&&see.includes(STAIR))L.push([HELMET,hypot(HELMET.x-eye[0],HELMET.y-eye[1]),1]);
 L.sort((a,b)=>b[2]-a[2]||a[0].zn-b[0].zn);
 for(const [k,dd,vis] of L){if(k.zn!==lit)zoneLight(charPr,lit=k.zn);if(!k.prop)for(const nm of ['sweater','hair','skin','trousers','shirt'])gl.uniform3fv(charPr.u[nm],k[nm]);const lod=mir?2:dd<2.8?0:dd<6.5?1:2,hl=mir?2:dd<8?0:1;
  // faded: lay down the nearest surface first, then blend only that, so no insides show through
  if(vis>.97)person(k,charPr,lod,hl);else{gl.colorMask(false,false,false,false);person(k,charPr,lod,hl);gl.colorMask(true,true,true,true);gl.enable(gl.BLEND);gl.blendColor(0,0,0,vis);gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA);person(k,charPr,lod,hl);gl.disable(gl.BLEND)}}
 if(see.includes(HALL))OUT.draw(vp,eye,clip);   // what the open front doors show (street.js)
 heldDraw(vp,eye,clip,see);gl.depthFunc(gl.LESS);if(mir)glowsPass(vp,view,clip)}
function glowsPass(vp,view,clip){gl.useProgram(glowPr.p);gl.uniformMatrix4fv(glowPr.u.vp,false,vp);gl.uniform3f(glowPr.u.rt,view[0],view[4],view[8]);gl.uniform3f(glowPr.u.upv,view[1],view[5],view[9]);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);gl.bindVertexArray(glowVao);
 for(const g of glows){if(clip[0]*g.p[0]+clip[1]*g.p[1]+clip[2]*g.p[2]+clip[3]<0)continue;gl.uniform3fv(glowPr.u.pos,g.p);gl.uniform1f(glowPr.u.size,g.r);gl.uniform3fv(glowPr.u.colr,g.c);gl.drawArrays(gl.TRIANGLES,0,6)}
 gl.disable(gl.BLEND);gl.depthMask(true)}
// is any part of a mirror on screen, and is the eye on its bright side and in a room it can be seen from
function seen(m,vp,eye){if(m.n[0]*eye[0]+m.n[1]*eye[1]+m.n[2]*eye[2]+m.d<.02)return false;if(m.floor)return true;const z=m.zone;if(z&&(eye[0]<z[0]||eye[0]>z[2]||eye[1]<z[1]||eye[1]>z[3]))return false;
 let l=0,r=0,b=0,t=0,nr=0;for(const p of m.pts){const X=vp[0]*p[0]+vp[4]*p[1]+vp[8]*p[2]+vp[12],Y=vp[1]*p[0]+vp[5]*p[1]+vp[9]*p[2]+vp[13],W=vp[3]*p[0]+vp[7]*p[1]+vp[11]*p[2]+vp[15];if(W<.05){nr++;continue}if(X<-W)l++;else if(X>W)r++;if(Y<-W)b++;else if(Y>W)t++}
 const n=m.pts.length-nr;return n>0&&l<n&&r<n&&b<n&&t<n}
const NOCLIP=[0,0,0,1];
// the picture gets smaller when the machine cannot keep up (and grows back if it can)
let quality=1,slow=0,stat={};function pace(ms){if(testing||ms>200)return;slow+=(ms-slow)*.03;if(slow>22&&quality>.55){quality*=.88;slow=17}else if(slow<13&&quality<1){quality=min(1,quality*1.06);slow=17}}
function draw(){const q=min(devicePixelRatio||1,2)*quality,w=cv.clientWidth*q|0,hh=cv.clientHeight*q|0;if(testing){const ts=window.demo&&demo.size||[1280,720];if(cv.width!==ts[0]||cv.height!==ts[1]){cv.width=ts[0];cv.height=ts[1]}}else if(cv.width!==w||cv.height!==hh){cv.width=w;cv.height=hh}
 const c=camera(),view=look(c.eye,c.at),vp=mmul(persp(c.fov,cv.width/cv.height,.12,90),view),cz=zoneOf(...c.eye),see=ZONES[cz].see;
 for(const k of chars)k.zn=zoneOf(k.x,k.y,k.z);
 for(const z of see){const Z=ZONES[z];Z.L.forEach((l,i)=>{const o=i*4;Z.LV[o]=l.p[0];Z.LV[o+1]=l.p[1];Z.LV[o+2]=l.p[2];Z.LV[o+3]=l.i*(1+l.fl*(sin(clock*7+i*2.1)+.6*sin(clock*17.3+i)))})}
 heldBuild();heightFrame(see,c.eye);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 gl.viewport(0,0,cv.width,cv.height);gl.clearColor(.02,.015,.012,1);gl.stencilMask(255);gl.clearStencil(0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);
 gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,cityTex);gl.activeTexture(gl.TEXTURE0);
 gl.useProgram(hallPr.p);hinge(hallPr);gl.uniform1f(hallPr.u.tm,clock);gl.uniform4fv(hallPr.u.MO,MOv);gl.uniform4fv(hallPr.u.MA,MAv);gl.uniform1i(hallPr.u.decor,0);gl.uniform1i(hallPr.u.city,5);
 scene(vp,view,c.eye,NOCLIP,see,c,0);
 // mirrors and the polished floor: mark the sheet in the stencil, clear it, draw the scene again as seen from behind the glass, then lay the tinted sheet over it
 const sheet=(m,mode)=>{common(hallPr,vp,c.eye,NOCLIP);gl.uniform1i(hallPr.u.mode,mode);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,decorTex);gl.bindVertexArray(hallVao);for(const [z,f,n] of m.parts)if(see.includes(z)){zoneLight(hallPr,z);gl.drawArrays(gl.TRIANGLES,f,n)}};
 gl.enable(gl.STENCIL_TEST);let id=0;
 // the floor, and the two nearest looking-glasses that can be seen; any others only get their tint
 const shown=planes.filter(m=>m.parts.length&&m.parts.some(p=>see.includes(p[0]))&&seen(m,vp,c.eye)),ds=m=>m.floor?-1:min(...m.pts.map(p=>hypot(p[0]-c.eye[0],p[1]-c.eye[1],p[2]-c.eye[2])));shown.sort((a,b)=>ds(a)-ds(b));
 stat.mirrors=shown.length;
 for(const m of shown){id++;if(id>3){gl.depthFunc(gl.LEQUAL);sheet(m,3);gl.depthFunc(gl.LESS);continue}
  gl.colorMask(false,false,false,false);gl.depthMask(false);gl.depthFunc(gl.LEQUAL);gl.stencilFunc(gl.ALWAYS,id,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.REPLACE);sheet(m,0);
  gl.colorMask(true,true,true,true);gl.depthMask(true);gl.depthFunc(gl.ALWAYS);gl.depthRange(1,1);gl.stencilFunc(gl.EQUAL,id,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.KEEP);sheet(m,3);
  gl.depthRange(0,1);gl.depthFunc(gl.LESS);const e=c.eye,s=2*(m.n[0]*e[0]+m.n[1]*e[1]+m.n[2]*e[2]+m.d);
  scene(mmul(vp,m.R),mmul(view,m.R),[e[0]-s*m.n[0],e[1]-s*m.n[1],e[2]-s*m.n[2]],[m.n[0],m.n[1],m.n[2],m.d-.004],see,c,m.floor?1:2);
  gl.enable(gl.BLEND);if(m.floor)gl.blendFunc(gl.ONE,gl.SRC_ALPHA);else gl.blendFunc(gl.ZERO,gl.SRC_COLOR);gl.depthFunc(gl.ALWAYS);sheet(m,m.floor?2:1);gl.disable(gl.BLEND);gl.depthFunc(gl.LESS)}
 gl.disable(gl.STENCIL_TEST);
 glowsPass(vp,view,NOCLIP);gl.bindVertexArray(null)}
let last=0;function loop(t){const dt=min(.05,(t-last)/1000||0);last=t;pace(dt*1000);update(dt);draw();requestAnimationFrame(loop)}
(async()=>{decorTex=tex(art());cityTex=tex(paintCity());props.build(program,LIGHTS);await props.load();await loadCrowd(tex);heightInit();
 $('start').onclick=()=>{$('title').style.display='none';reset()};addEventListener('keydown',e=>{if(e.code==='Enter'&&state==='intro')$('start').onclick()});
 // test hook: place the player, run the clock, optionally use a free camera, and return a picture
 window.demo={pos:()=>[player.x,player.y,state,player.z],info:()=>({verts:hallCount,lamps:lamps.length,downs:downs.length,people:chars.length,quality,stat,glows:glows.length,mirrors:mirrors.length,boxes:BOXES.length}),
  shot(o){Object.assign(player,{x:o.x??player.x,y:o.y??player.y,h:o.h??player.h});if(o.v!==undefined){player.vx=sin(player.h)*o.v;player.vy=cos(player.h)*o.v}
  if(o.x!==undefined){player.z=floorZ(player.x,player.y);camX=player.x;camY=player.y;camZ=player.z}camYaw=o.yaw??(o.keep?camYaw:player.h);camPitch=o.pitch??(o.keep?camPitch:.1);free=o.cam||null;if(state!=='done'||o.x!==undefined)state='play';lastLook=o.auto?-9:1e9;$('title').style.display='none';
  sim={f:o.f??((o.v||0)>0?1:0),r:o.r??0,run:o.run??((o.v||0)>2),to:o.to};
  for(let i=0;i<(o.steps??60);i++){update(1/60);if(o.x!==undefined&&!o.move){player.x=o.x;player.y=o.y;camX=o.x;camY=o.y}}draw();return cv.toDataURL('image/jpeg',.93).split(',')[1]}};
 if(!testing)requestAnimationFrame(loop);else draw();startStory();window.ready=true})();
