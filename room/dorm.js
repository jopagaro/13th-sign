'use strict';
// The 13th Sign: Room 207 (on-foot engine from the dorm hall demo). One file of WebGL 2, no libraries.
const DATA=window.DATA,testing=location.search.includes('test');
const cv=document.getElementById('scene'),gl=cv.getContext('webgl2',{antialias:true,alpha:false,preserveDrawingBuffer:testing});
const {sin,cos,min,max,abs,PI,hypot,atan2,exp,floor,sqrt,random}=Math;
const W=3.6,HW=W/2,LEN=40,HT=3.0,SC=1.088,NL=20;
const clamp=(x,a,b)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
function mmul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o}
function persp(fov,asp,n,f){const t=1/Math.tan(fov/2);return new Float32Array([t/asp,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0])}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=a=>{const l=hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]};
function look(e,c){const z=norm(sub(e,c)),x=norm(cross([0,0,1],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])}
function program(v,f){const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const sh=gl.createShader(t);gl.shaderSource(sh,'#version 300 es\nprecision highp float;precision highp int;\n#define NL '+NL+'\n#define NM '+moons.length+'\n#define NO '+NO+'\n#define NA '+NA+'\n#define NS '+NS+'\n#define AMB vec3('+AMB+')\n'+s);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));gl.attachShader(p,sh)}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const k=gl.getActiveUniform(p,i).name.replace('[0]','');u[k]=gl.getUniformLocation(p,k)}return {p,u}}

// ---------- layout ----------
// Room 207, North Hall: Eli and Charlie's room, Friday 10:38 PM. 4.2 m west to east (x), 5.5 m south to north (y), 3 m ceiling.
// The sash window is in the south wall, the door in the north wall. Everything is written in room coordinates measured from the
// south-west corner; OX slides the room along x in the world, clear of the corridor shading the floor shader keeps near x = 0.
const OX=2,RW=4.2,RD=5.5,DX=2.1,SEAT=[.86,1.5],STAND=[1.3,1.5],NCH=2;
const lamps=[],glows=[],moons=[{o:[90,90,0,0],a:[1,0,0,1]}],occ=[];
const WARM=[1,.72,.42],COOL=[.42,.55,1],MOONC=[.60,.74,1],SCREEN=[.5,.66,1],AMB=[.2,.27,.46];
const sst=(a,b,t)=>{t=clamp((t-a)/(b-a),0,1);return t*t*(3-2*t)};
// painted texture: named rectangles (in pixels of a 2048 square) and a strip of flat colours
const RECT={race:[0,0,384,512],band:[384,0,384,512],track:[768,0,384,512],cal:[1152,0,256,384],tartan:[1408,0,320,320],navy:[1728,0,320,320],
 linen:[1408,320,320,192],denim:[1728,320,160,192],rugby:[1888,320,160,192],cork:[0,512,640,448],pennant:[640,512,512,256],banner:[640,768,512,192],
 rug:[1152,512,448,640],laptop:[1600,512,320,208],lkb:[1600,720,320,208],kb:[1600,928,384,112],crt:[1600,1040,256,192],phone:[1920,512,128,192],led:[1920,704,128,64],
 mag:[1856,1040,192,256],wpanel:[1152,1280,192,384],photo1:[0,960,256,192],photo2:[256,960,256,192],notice:[512,960,128,192],spines:[640,960,512,256],papers:[0,1152,256,192],
 shade:[256,1152,128,64],marl:[384,1152,128,128],curtain:[512,1152,128,320],crest:[0,1344,384,384],check:[640,1216,320,320],cover:[960,1216,192,256],felt:[1152,1152,256,128]};
const ART={};for(const k in RECT){const [X,Y,w,h]=RECT[k];ART[k]=[(X+1)/2048,(Y+1)/2048,(X+w-1)/2048,(Y+h-1)/2048]}
const PAL=[['beige','#b8b09a'],['bezel','#8f8872'],['dgrey','#2a2b2e'],['silver','#9a9ca0'],['white','#e6e4dc'],['paper','#d8d4c4'],['navy','#15213f'],['burg','#5e1420'],
 ['forest','#16382a'],['tan','#8a623a'],['dtan','#4a3018'],['red','#a51d1d'],['gold','#c9a24a'],['sky','#7fa0c8'],['cream','#d2c8ac'],['black','#0c0c0d'],
 ['rubber','#d9d6cf'],['glass','#8fa3ad'],['ledg','#39ff6a'],['orange','#b85a1c'],['spruce','#c79a58'],['mahog','#4a2412'],['khaki','#8d7f5c'],['grey','#6c6e72'],
 ['bk0','#1b2a52'],['bk1','#5e1420'],['bk2','#17402e'],['bk3','#8a6a2a'],['bk4','#2a2a2e'],['bk5','#7a3a16'],['bk6','#c8c0a8'],['bk7','#3a4f6a']];
const C=n=>{const i=PAL.findIndex(p=>p[0]===n);if(i<0)throw Error('no colour '+n);const u=(i*64+32)/2048,v=2016/2048;return [u,v,u,v]};

// ---------- geometry helpers ----------
const G=[];let TM=null,seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const rotv=(T,p)=>[T[1][0]*p[0]+T[2][0]*p[1]+T[3][0]*p[2],T[1][1]*p[0]+T[2][1]*p[1]+T[3][1]*p[2],T[1][2]*p[0]+T[2][2]*p[1]+T[3][2]*p[2]];
const tp=p=>{if(TM){const r=rotv(TM,p);p=[TM[0][0]+r[0],TM[0][1]+r[1],TM[0][2]+r[2]]}return [p[0]+OX,p[1],p[2]]};
// build what f makes at o, turned by yaw about z and tipped by pitch about its own x; sx = -1 mirrors it. Calls nest.
function at(o,yaw,f,pitch=0,sx=1){const c=cos(yaw),s=sin(yaw),cp=cos(pitch),sp=sin(pitch),old=TM;let T=[o,[c*sx,s*sx,0],[-s*cp,c*cp,sp],[s*sp,-c*sp,cp]];
 if(old){const r=rotv(old,o);T=[[old[0][0]+r[0],old[0][1]+r[1],old[0][2]+r[2]],rotv(old,T[1]),rotv(old,T[2]),rotv(old,T[3])]}TM=T;f();TM=old}
// a light; cast = 1 makes it throw shadows from the boxes in occ. g adds a soft glow sprite.
const lamp=(p,i,c,g,fl=0,cast=0)=>{lamps.push({p:tp(p),i,c,fl,cast});if(g)glows.push({p:tp(g.p),r:g.r,c:g.c||c})};
// a box that casts shadows and darkens what it stands on (kept a little inside the furniture it stands for)
function solid(x0,y0,z0,x1,y1,z1){const P=[];for(const x of [x0,x1])for(const y of [y0,y1])for(const z of [z0,z1])P.push(tp([x,y,z]));occ.push([0,1,2].map(i=>min(...P.map(p=>p[i]))).concat([0,1,2].map(i=>max(...P.map(p=>p[i])))))}
function quad(a,b,c,d,m,uv){const P=[a,b,c,d].map(tp),n=norm(cross(sub(P[1],P[0]),sub(P[3],P[0])));uv=uv||[0,0,1,1];const U=[[uv[0],uv[3]],[uv[2],uv[3]],[uv[2],uv[1]],[uv[0],uv[1]]];for(const i of [0,1,2,0,2,3])G.push(...P[i],...n,...U[i],m)}
function box(xa,ya,za,xb,yb,zb,m,uv){const x0=min(xa,xb),x1=max(xa,xb),y0=min(ya,yb),y1=max(ya,yb),z0=min(za,zb),z1=max(za,zb),p=(x,y,z)=>[x,y,z];
 quad(p(x0,y0,z0),p(x1,y0,z0),p(x1,y0,z1),p(x0,y0,z1),m,uv);quad(p(x1,y1,z0),p(x0,y1,z0),p(x0,y1,z1),p(x1,y1,z1),m,uv);
 quad(p(x0,y1,z0),p(x0,y0,z0),p(x0,y0,z1),p(x0,y1,z1),m,uv);quad(p(x1,y0,z0),p(x1,y1,z0),p(x1,y1,z1),p(x1,y0,z1),m,uv);
 quad(p(x0,y0,z1),p(x1,y0,z1),p(x1,y1,z1),p(x0,y1,z1),m,uv);quad(p(x0,y1,z0),p(x1,y1,z0),p(x1,y0,z0),p(x0,y0,z0),m,uv)}
// a box of one flat colour from the palette
const cbox=(x0,y0,z0,x1,y1,z1,n)=>box(x0,y0,z0,x1,y1,z1,8,C(n));
// upright panels: px lies in a plane of constant x and faces dir along x, py likewise for y; pictures on them read left to right for whoever faces them
function px(x,dir,y0,y1,z0,z1,m,uv){const [a,b]=dir>0?[min(y0,y1),max(y0,y1)]:[max(y0,y1),min(y0,y1)];quad([x,a,z0],[x,b,z0],[x,b,z1],[x,a,z1],m,uv)}
function py(y,dir,x0,x1,z0,z1,m,uv){const [a,b]=dir<0?[min(x0,x1),max(x0,x1)]:[max(x0,x1),min(x0,x1)];quad([a,y,z0],[b,y,z0],[b,y,z1],[a,y,z1],m,uv)}
function pz(z,x0,y0,x1,y1,m,uv){quad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],m,uv)}
// a smooth surface through the points f(u,v); normals come from neighbouring points, so cloth, cushions and shades shade softly
function surf(nu,nv,f,m,uv,wrap=0){uv=uv||[0,0,1,1];const P=[],N=[],id=(i,j)=>j*(nu+1)+i;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)P.push(tp(f(i/nu,j/nv)));
 const g=(i,j)=>P[id(wrap?(i+nu)%nu:clamp(i,0,nu),clamp(j,0,nv))];
 for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){let n=cross(sub(g(i+1,j),g(i-1,j)),sub(g(i,j+1),g(i,j-1)));if(hypot(...n)<1e-12)n=[0,0,1];N.push(norm(n))}
 const V=(i,j)=>G.push(...P[id(i,j)],...N[id(i,j)],uv[0]+(uv[2]-uv[0])*i/nu,uv[3]+(uv[1]-uv[3])*j/nv,m);
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){V(i,j);V(i+1,j);V(i+1,j+1);V(i,j);V(i+1,j+1);V(i,j+1)}}
function cyl(x,y,z0,z1,r0,r1,m,uv,n=10){surf(n,1,(u,v)=>{const a=u*2*PI,r=mix(r0,r1,v);return [x+r*cos(a),y+r*sin(a),mix(z0,z1,v)]},m,uv,1);
 for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI,A=[x+r1*cos(a),y+r1*sin(a),z1],B=[x+r1*cos(b),y+r1*sin(b),z1];quad([x,y,z1],A,B,B,m,uv)}}
const nz=(x,y)=>sin(x*3.1+sin(y*2.3)*1.7)*.5+sin(y*4.7+sin(x*3.9)*1.3)*.3+sin((x+y)*7.3)*.2;
const ridge=t=>1-abs(sin(t));
// a rounded lump: e below 1 squares it off (pillows, bags), bump wrinkles it, fl flattens whatever would go below that height
function blob(c,r,m,uv,e=1,bump=0,fl=-9,nu=14,nv=9){const sp=(t,e)=>Math.sign(t)*abs(t)**e;surf(nu,nv,(u,v)=>{const a=u*2*PI,t=mix(.012,.988,v)*PI,st=sin(t)**e,k=1+bump*nz(u*9+c[0]*5,v*7+c[1]*3);
 return [c[0]+r[0]*sp(cos(a),e)*st*k,c[1]+r[1]*sp(sin(a),e)*st*k,max(fl,c[2]-r[2]*cos(t)*k)]},m,uv,1)}
// a flat outline (points in x and z) pushed out to a thickness t along y
function extrude(pts,t,m,uvF,uvS){let cx=0,cz=0;for(const p of pts){cx+=p[0]/pts.length;cz+=p[1]/pts.length}
 pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];for(const y of [0,t])quad([cx,y,cz],[p[0],y,p[1]],[q[0],y,q[1]],[q[0],y,q[1]],m,uvF);quad([p[0],0,p[1]],[q[0],0,q[1]],[q[0],t,q[1]],[p[0],t,p[1]],m,uvS)})}
// paper on a wall: it bows out a little and lifts at the lower corners, so it catches the light like paper and not like a transfer
function poster(ax,pos,dir,c,z,w,h,uv,curl=.014){surf(6,6,(u,v)=>{const d=.005+.004*sin(u*PI)+curl*(1-v)**3*(.3+abs(u-.5)*1.7),t=c+(u-.5)*w*(ax==='x'?dir:-dir),zz=z+(v-.5)*h;return ax==='x'?[pos+dir*d,t,zz]:[t,pos+dir*d,zz]},8,uv)}
const panel=(ax,pos,dir,d,a0,a1,z0,z1,m,uv)=>ax==='x'?px(pos+dir*d,dir,a0,a1,z0,z1,m,uv):py(pos+dir*d,dir,a0,a1,z0,z1,m,uv);
const onWall=(ax,pos,dir)=>(d0,d1,t0,t1,z0,z1,m,uv)=>{const a=pos+dir*d0,b=pos+dir*d1;ax==='x'?box(a,t0,z0,b,t1,z1,m,uv):box(t0,a,z0,t1,b,z1,m,uv)};
// a small framed picture on a wall
function framed(ax,pos,dir,c,z,w,h,uv){const B=onWall(ax,pos,dir);B(0,.018,c-w/2-.02,c+w/2+.02,z-h/2-.02,z+h/2+.02,13);panel(ax,pos,dir,.019,c-w/2,c+w/2,z-h/2,z+h/2,8,uv)}
// a wall L long: oak panelling to the chair rail as in the corridor, plaster above, picture rail and cornice; hole = [a0,a1,z0,z1] is left open, gap = [a0,a1] has no skirting
function wallrun(ax,pos,dir,L,hole,gap){const Q=(u0,u1,z0,z1)=>{const p=u=>ax==='x'?[pos,u]:[u,pos];quad([...p(u0),z0],[...p(u1),z0],[...p(u1),z1],[...p(u0),z1],60,[u0/L,z1/HT,u1/L,z0/HT])};
 if(hole){const [h0,h1,z0,z1]=hole;Q(0,h0,0,HT);Q(h1,L,0,HT);Q(h0,h1,0,z0);Q(h0,h1,z1,HT)}else Q(0,L,0,HT);
 const B=onWall(ax,pos,dir);B(0,.075,0,L,HT-.11,HT,16);B(0,.045,0,L,HT-.15,HT-.11,16);B(0,.032,0,L,2.7,2.745,13);
 for(const [u,v] of gap?[[0,gap[0]],[gap[1],L]]:[[0,L]]){B(0,.022,u,v,0,1.0,1);B(0,.04,u,v,0,.16,13);B(0,.045,u,v,1.0,1.055,13);B(0,.03,u,v,.975,1.0,13)}}
// a row of books standing on a shelf between a and b; front is where the spines are and dir the way they face
function books(ax,front,dir,a,b,z,hmax,depth,lean=0){let t=a;while(t<b-.02){const w=.02+rnd()*.03,h=hmax*(.7+.3*rnd()),d=depth*(.78+.22*rnd()),i=floor(rnd()*8),f=front-dir*rnd()*.025;if(t+w>b)break;
  if(rnd()<.07){t+=.03+rnd()*.06;continue}const s=ART.spines,u0=s[0]+(s[2]-s[0])*i/8,uv=[u0+.002,s[1],u0+(s[2]-s[0])/8-.002,s[3]],B=onWall(ax,f,-dir);
  B(0,d,t,t+w,z,z+h,8,C('bk'+i));panel(ax,f,dir,.0015,t+.0015,t+w-.0015,z,z+h,8,uv);t+=w+.002}}

// ---------- the shell ----------
const WX0=1.35,WX1=2.85,WZ0=.8,WZ1=2.55,WY=-.13;
pz(0,0,0,RW,RD,2);pz(HT,0,0,RW,RD,7);
wallrun('y',0,1,RW,[WX0,WX1,WZ0,WZ1]);wallrun('y',RD,-1,RW,null,[DX-.56,DX+.56]);wallrun('x',0,1,RD);wallrun('x',RW,-1,RD);
// the sash window: night sky behind the glazing bars, a deep reveal, painted sashes, a sill wide enough to put things on
py(WY,1,WX0,WX1,WZ0,WZ1,9,[0,0,1,1]);px(WX0,1,WY,0,WZ0,WZ1,16);px(WX1,-1,WY,0,WZ0,WZ1,16);pz(WZ1,WX0,WY,WX1,0,16);pz(WZ0,WX0,WY,WX1,0,16);
for(const x of [WX0,WX1-.05])box(x,WY,WZ0,x+.05,WY+.045,WZ1,16);box(WX0,WY,WZ0,WX1,WY+.045,WZ0+.07,16);box(WX0,WY,WZ1-.05,WX1,WY+.045,WZ1,16);
{const zm=(WZ0+WZ1)/2;box(WX0,WY,zm-.035,WX1,WY+.07,zm+.035,16);for(const x of [1.72,2.42])box(x,WY+.07,zm-.05,x+.06,WY+.085,zm-.035,5)}
box(WX0-.1,-.02,WZ0-.045,WX1+.1,.11,WZ0,16);box(WX0-.08,0,WZ0-.13,WX1+.08,.025,WZ0-.045,13);
box(WX0-.095,0,WZ0,WX0,.03,WZ1+.095,13);box(WX1,0,WZ0,WX1+.095,.03,WZ1+.095,13);box(WX0-.095,0,WZ1,WX1+.095,.03,WZ1+.095,13);box(WX0-.12,0,WZ1+.095,WX1+.12,.045,WZ1+.125,13);
solid(-3,-.4,-1,WX0,-.02,6);solid(WX1,-.4,-1,8,-.02,6);solid(WX0,-.4,-1,WX1,-.02,WZ0);solid(WX0,-.4,WZ1,WX1,-.02,6);
for(const x of [WX0+.5,WX0+1])solid(x-.022,WY-.03,WZ0,x+.022,WY+.04,WZ1);for(let k=1;k<4;k++){const z=WZ0+k*(WZ1-WZ0)/4,t=k===2?.04:.022;solid(WX0,WY-.03,z-t,WX1,WY+.05,z+t)}
// moonlight: a far, strong, cold light that only gets in through the window opening
{const d=norm([-.3,.78,-.55]),c=[DX,WY,(WZ0+WZ1)/2],r=15;lamp([c[0]-d[0]*r,c[1]-d[1]*r,c[2]-d[2]*r],3.3*(1+r*r*.5),MOONC,null,0,1)}
lamp([1.5,2.2,.5],.2,COOL,null,0);
// a die-cast car, a few centimetres long
function toycar(o,yaw,col){at(o,yaw,()=>{blob([0,0,.022],[.028,.07,.016],8,C(col),.8,0,.012,10,5);blob([0,-.008,.036],[.022,.032,.014],8,C('dgrey'),.8,0,-9,8,5);for(const [x,y] of [[-.027,.04],[.027,.04],[-.027,-.04],[.027,-.04]])box(x-.006,y-.012,0,x+.006,y+.012,.024,29)})}
// on the sill: a cactus that has survived two terms, and the car he keeps where he can see it
cyl(1.6,.03,WZ0,WZ0+.07,.04,.05,8,C('tan'),10);blob([1.6,.03,WZ0+.13],[.032,.032,.07],8,C('forest'),.9,.08,-9,10,7);toycar([2.5,.035,WZ0],1.2,'red');
// curtains drawn back on a brass pole
function curtain(x0,x1,sd){surf(30,8,(u,v)=>{const z=mix(.05,2.63,v),k=.55+.45*(1-v);return [mix(x0,x1,u)+.012*sin(v*4+sd)*(1-v),.095+.034*sin(u*PI*11+sd+v*.9)*k+.01*sin(u*37+v*5+sd),z]},8,ART.curtain)}
curtain(.93,1.43,0);curtain(2.77,3.27,2.2);solid(.96,.07,.05,1.4,.13,2.63);solid(2.8,.07,.05,3.24,.13,2.63);
box(.82,.08,2.655,3.38,.11,2.685,5);for(const x of [.82,3.38])blob([x,.095,2.67],[.035,.035,.035],5,null,1,0,-9,8,6);for(const x of [.9,3.3])box(x-.012,0,2.65,x+.012,.095,2.69,5);
for(let i=0;i<7;i++)for(const x0 of [.95,2.79]){const x=x0+i*.075;box(x-.006,.075,2.63,x+.006,.115,2.70,5)}
// cast-iron radiator under the window, with its feed pipe and valve
for(let i=0;i<16;i++){const x=1.52+i*.0735;box(x,.045,.15,x+.05,.185,.67,10);box(x+.012,.03,.19,x+.038,.2,.63,10)}
box(1.52,.07,.11,2.67,.16,.15,10);box(1.52,.07,.67,2.67,.16,.7,10);for(const x of [1.56,2.6])box(x,.07,0,x+.04,.16,.11,10);
box(2.69,.1,.2,2.74,.13,.23,5);box(2.72,.1,0,2.75,.13,.23,5);blob([2.705,.115,.26],[.028,.028,.035],5,null,1,0,-9,8,6);solid(1.53,.05,.1,2.66,.18,.68);
// ceiling rose and the big light, switched off
box(DX-.07,2.68,HT-.03,DX+.07,2.82,HT,16);box(DX-.006,2.744,2.66,DX+.006,2.756,HT,29);cyl(DX,2.75,2.44,2.66,.2,.07,16,null,14);blob([DX,2.75,2.55],[.045,.045,.06],8,C('glass'),1,0,-9,8,6);
cbox(.6,4.3,HT-.035,.72,4.42,HT,'white');

// ---------- the door, in the north wall ----------
{const y=RD,a=DX-.56,b=DX+.56;box(a,y-.085,0,a+.1,y,2.2,13);box(b-.1,y-.085,0,b,y,2.2,13);box(a,y-.085,2.1,b,y,2.2,13);box(a,y-.085,2.56,b,y,2.66,13);box(a,y-.085,2.2,a+.06,y,2.56,13);box(b-.06,y-.085,2.2,b,y,2.56,13);
 py(y-.04,-1,DX-.46,DX+.46,.02,2.1,4,[0,0,1,1]);py(y-.04,-1,DX-.5,DX+.5,2.2,2.56,18,[0,0,1,1]);py(y-.046,-1,DX-.42,DX+.42,.05,.25,5);
 box(DX+.33,y-.1,1.0,DX+.39,y-.04,1.06,5);box(DX+.345,y-.07,.86,DX+.375,y-.045,.95,5);
 py(y-.048,-1,DX-.13,DX+.13,1.42,1.8,8,ART.notice);for(const z of [.25,1.05,1.85])box(DX-.475,y-.052,z,DX-.455,y-.04,z+.1,5);box(DX-.02,y-.075,1.86,DX+.02,y-.04,1.9,5);
 // light from the hall: over the transom, and a line of it under the door
 quad([DX-.44,y-.05,.004],[DX+.44,y-.05,.004],[DX+.5,y-.85,.004],[DX-.5,y-.85,.004],15,[0,0,1,1]);
 lamp([DX,y-.35,2.36],.38,WARM,{p:[DX,y-.1,2.38],r:.5});lamp([DX,y-.25,.12],.28,WARM,null);
 // switch, hooks with a blazer and the house scarf, trainers kicked off underneath
 cbox(2.76,y-.012,1.18,2.84,y,1.3,'white');cbox(2.79,y-.02,1.22,2.81,y-.012,1.26,'cream');
 box(2.72,y-.022,1.74,3.1,y,1.8,13);for(const x of [2.78,2.91,3.04]){box(x-.008,y-.06,1.75,x+.008,y-.022,1.765,5);box(x-.008,y-.07,1.75,x+.008,y-.058,1.8,5)}}
surf(8,10,(u,v)=>{const z=mix(.95,1.76,v),w=.2+.03*sin(v*3),b=.035+.03*sin(u*PI)*(1-.5*v);return [2.94+(u-.5)*w*2*(1-.35*v*v)+.01*sin(v*9),RD-.03-b-.012*sin(u*19+v*4),z]},8,C('navy'));
surf(3,10,(u,v)=>[3.045+(u-.5)*.1+.02*sin(v*5),RD-.05-.02*sin(v*7+u),mix(.75,1.77,v)],8,ART.rugby);
function shoe(o,yaw,col,sole='rubber'){at(o,yaw,()=>{cbox(-.046,-.14,0,.046,.145,.024,sole);blob([0,.06,.026],[.044,.092,.036],8,C(col),.8,0,.02,10,6);blob([0,-.068,.04],[.042,.07,.062],8,C(col),.7,0,.02,10,6);
 pz(.1,-.026,-.115,.026,-.03,29);for(const s of [-1,1])px(s*.0465,s,-.05,.05,.036,.062,8,C('navy'))})}
shoe([2.78,5.22,0],.25,'white');shoe([2.93,5.16,0],-.5,'white');shoe([1.42,5.3,0],.1,'dtan','dtan');shoe([1.55,5.27,0],-.15,'dtan','dtan');

// ---------- beds ----------
// a wooden bed against the wall at x = 0: head at y = 0, open side at x = 1
function bed(o,sx,f){at(o,0,()=>{for(const x of [0,.94]){box(x,0,0,x+.06,.06,1.04,13);box(x-.008,-.008,1.04,x+.068,.068,1.07,13);box(x,2.0,0,x+.06,2.06,.66,13);box(x-.008,1.992,.66,x+.068,2.068,.69,13)}
  box(.06,.014,.26,.94,.046,.9,13);box(.06,.004,.88,.94,.056,.97,13);box(.06,.046,.3,.94,.056,.37,13);for(const x of [.06,.5-.03,.88])box(x,.046,.37,x+.06,.056,.88,13);
  box(.06,2.012,.22,.94,2.048,.58,13);box(.06,2.004,.56,.94,2.056,.62,13);
  box(0,.06,.2,.028,2.0,.38,13);box(.972,.06,.2,1,2.0,.38,13);box(.03,.06,.3,.97,2.0,.5,8,ART.linen);f();
  solid(.04,.05,.19,.97,2.01,.49);solid(.03,.01,.2,.97,.05,.94);solid(.03,2.01,.2,.97,2.05,.6)},0,sx)}
// a duvet on the bed from y0 to y1, hanging drop over the open side; it is puffed in the middle, creased, rolled at its top edge,
// and pressed flat round dent = [x, y, rx, ry] where someone is sitting on it
function duvet(y0,y1,drop,uv,sd,amp=.02,roll=.05,skew=0,dent=null){surf(24,32,(u,v)=>{const L=.93+drop,s=u*L,R=.06;let y=mix(y0,y1,v)+skew*(u-.5),X,Z,top=1;
  if(s<.93){X=.03+s;Z=.56+.035*sqrt(sin(PI*s/.93))}else{const t=s-.93;top=0;if(t<R*PI/2){const a=t/R;X=.96+R*sin(a);Z=.56-R+R*cos(a)}else{X=.96+R;Z=.56-R-(t-R*PI/2)}}
  const e=sst(0,.08,v)*sst(0,.06,1-v),cr=amp*(ridge(3.4*X+2.2*y+sd)+.7*ridge(-2.6*X+4.1*y+1.7*sd)+.5*nz(X*5+sd,y*4));
  if(top){Z=.505+(Z-.505+cr+roll*exp(-(((v-.1)/.055)**2)))*sqrt(e);if(dent)Z=mix(Z,.512,exp(-(((X-dent[0])/dent[2])**2+((y-dent[1])/dent[3])**2)))}else{X+=.6*cr+.012*sin(y*13+sd)*sst(0,.2,.56-Z);Z-=.02*(1-e)}return [X,y,Z]},8,uv)}
function pillow(c,yaw,m=ART.linen){at(c,yaw,()=>blob([0,0,0],[.33,.21,.085],8,m,.55,.035,-9,16,10),0)}
// Eli's bed, west wall: duvet shoved down where he has been sitting on it, a book left open
bed([.04,.16,0],1,()=>{pillow([.48,.34,.585],.12);duvet(.62,1.99,.26,ART.navy,1.3,.034,.06,.1,[.84,1.34,.26,.3]);
 at([.5,1.72,.615],.5,()=>blob([0,0,0],[.26,.19,.045],8,ART.tartan,.5,.05,-9,14,8));
 at([.34,.82,.6],-.4,()=>{cbox(-.1,-.07,0,.1,.07,.012,'bk1');pz(.0125,-.095,-.065,.095,.065,8,C('paper'))})});
// Charlie's bed, east wall: not made since Tuesday
bed([RW-.04,.16,0],-1,()=>{pillow([.5,.3,.585],-.3);duvet(.5,1.96,.34,ART.check,4.1,.042,.05,-.22);
 blob([.42,1.5,.62],[.22,.17,.06],8,ART.marl,.8,.12,-9,12,8);at([.6,.95,.63],.7,()=>pz(0,-.105,-.14,.105,.14,8,ART.mag));
 blob([.3,.62,.6],[.2,.13,.05],8,ART.denim,.7,.15,-9,12,8)});
// things kept under the beds
cbox(.2,.7,0,.85,1.5,.17,'dtan');box(.2,.9,.17,.85,.93,.175,5);cbox(3.4,1.1,0,4.0,1.9,.15,'navy');shoe([3.3,.9,0],1.9,'dgrey','black');

// a wire bin between the foot of Eli's bed and his desk
cyl(.3,2.42,0,.3,.11,.135,8,C('dgrey'),10);blob([.3,2.42,.27],[.07,.07,.05],8,C('paper'),.9,.25,-9,8,6);blob([.5,2.36,.035],[.045,.04,.035],8,C('paper'),.9,.3,-9,8,6);
// ---------- nightstands ----------
function nightstand(x,y,f){for(const dx of [0,.38])for(const dy of [0,.34])box(x+dx,y+dy,0,x+dx+.04,y+dy+.04,.08,13);box(x,y,.08,x+.42,y+.38,.54,13);box(x-.015,y-.015,.54,x+.435,y+.395,.565,13);
 box(x+.03,y+.38,.36,x+.39,y+.392,.51,13);box(x+.19,y+.392,.42,x+.23,y+.408,.45,5);py(y+.381,1,x+.03,x+.39,.11,.33,29);box(x+.03,y+.3,.1,x+.39,y+.38,.11,13);solid(x+.02,y+.02,.07,x+.4,y+.36,.55);at([x,y,.565],0,f)}
// Eli's: the phone, lit, with Vera's text on it; an alarm clock; a glass of water
nightstand(1.08,.15,()=>{at([.17,.25,0],.55,()=>{cbox(-.024,-.052,0,.024,.052,.014,'silver');quad([-.019,-.012,.0145],[.019,-.012,.0145],[.019,.044,.0145],[-.019,.044,.0145],11,ART.phone);
   cbox(-.018,-.046,.0142,.018,-.018,.0146,'dgrey');lamp([0,.02,.1],.3,SCREEN,{p:[0,.015,.03],r:.2,c:[.3,.42,.7]})});
  cbox(.25,.05,0,.39,.12,.065,'dgrey');py(.121,1,.26,.38,.012,.055,11,ART.led);glows.push({p:tp([.32,.14,.035]),r:.1,c:[.5,.06,.03]});
  cyl(.08,.1,0,.1,.03,.033,8,C('glass'),8);at([.26,.25,0],-.2,()=>{cbox(-.07,-.05,0,.07,.05,.022,'bk0');cbox(-.066,-.047,.022,.066,.047,.04,'bk6')})});
// Charlie's: a lamp he never uses, a stack of magazines
nightstand(2.7,.15,()=>{cyl(.3,.12,0,.02,.06,.055,5,null,10);cyl(.3,.12,.02,.26,.012,.012,5,null,6);cyl(.3,.12,.24,.42,.11,.07,8,C('cream'),12);
  at([.13,.22,0],.3,()=>{pz(.031,-.1,-.135,.1,.135,8,ART.cover);cbox(-.1,-.135,0,.1,.135,.03,'paper')});cyl(.12,.06,0,.115,.032,.032,8,C('red'),8)});

// ---------- desks ----------
// a desk against the wall at x = 0 running 0 to 1.3 along y; whoever sits at it faces the wall
function desk(o,sx,f){at(o,0,()=>{box(0,-.01,.735,.66,1.31,.77,13);box(.02,0,0,.64,.03,.735,13);box(.05,.86,.08,.63,1.29,.735,13);box(.07,.88,0,.61,1.27,.08,29);
  for(const [z0,z1] of [[.1,.3],[.32,.52],[.54,.715]]){box(.63,.88,z0,.642,1.27,z1,13);box(.642,1.055,(z0+z1)/2-.012,.658,1.095,(z0+z1)/2+.012,5)}
  box(.02,.03,.28,.04,.86,.735,13);box(.3,.03,.63,.62,.86,.735,13);box(.62,.25,.645,.632,.65,.72,13);box(.632,.43,.675,.646,.47,.695,5);f();
  solid(.02,.01,.7,.64,1.29,.75);solid(.06,.87,.03,.61,1.28,.7);solid(.02,0,0,.63,.03,.7);solid(.02,.03,.28,.04,.86,.7)},0,sx)}
// a wooden chair whose seat is centred on o; it faces local +y
function chair(o,yaw,f){at(o,yaw,()=>{for(const [x,y] of [[-.2,-.2],[.165,-.2],[-.2,.17],[.165,.17]])box(x,y,0,x+.035,y+.035,y<0?.93:.44,13);
  box(-.21,-.21,.43,.21,.22,.462,13);box(-.2,-.196,.84,.2,-.17,.93,13);box(-.2,-.19,.6,.2,-.172,.67,13);for(const x of [-.2,.165]){box(x,-.17,.2,x+.03,.17,.225,13)}box(-.17,.175,.26,.17,.2,.285,13);
  f&&f();solid(-.19,-.19,.4,.19,.2,.45);solid(-.19,-.195,.45,.19,-.17,.92)})}
// a beige CRT monitor facing local +y, standing on z = 0
function crt(o,yaw){at(o,yaw,()=>{cbox(-.13,-.24,0,.13,-.02,.03,'bezel');cbox(-.06,-.18,.03,.06,-.06,.07,'bezel');cbox(-.205,-.09,.06,.205,0,.42,'beige');
  for(const [a,b,c,d] of [[-.205,.06,-.15,.1],[.205,.06,.15,.1]])quad([a,-.09,b],[c,-.4,d],[c,-.4,.36],[a,-.09,.42],8,C('beige'));
  quad([-.205,-.09,.42],[.205,-.09,.42],[.15,-.4,.36],[-.15,-.4,.36],8,C('beige'));quad([-.205,-.09,.06],[.205,-.09,.06],[.15,-.4,.1],[-.15,-.4,.1],8,C('bezel'));quad([-.15,-.4,.1],[.15,-.4,.1],[.15,-.4,.36],[-.15,-.4,.36],8,C('bezel'));
  py(.001,1,-.17,.17,.115,.395,8,ART.crt);cbox(-.19,0,.065,.19,.006,.1,'bezel');box(.14,.006,.075,.155,.008,.088,11,C('ledg'));glows.push({p:tp([.147,.02,.082]),r:.05,c:[.1,.5,.2]})})}
// Eli's desk, west wall: the family's old monitor, keyboard, books, an anglepoise that is off
desk([.02,2.62,0],1,()=>{crt([.27,.42,.77],-PI/2+.22);
 at([.47,.5,.77],-PI/2+.1,()=>{cbox(-.22,-.075,0,.22,.075,.02,'beige');quad([-.21,-.065,.0205],[.21,-.065,.0205],[.21,.068,.03],[-.21,.068,.03],8,ART.kb);cbox(-.22,.06,0,.22,.075,.032,'beige')});
 at([.5,.9,.77],.3,()=>{blob([0,0,.012],[.03,.05,.02],8,C('beige'),.9,0,-9,8,5)});pz(.7715,.38,.78,.62,1.0,8,C('dgrey'));
 at([.2,1.05,.77],.15,()=>{cbox(-.11,-.14,0,.11,.14,.035,'bk2');cbox(-.1,-.13,.035,.1,.13,.07,'bk5');at([0,0,.07],.3,()=>{cbox(-.09,-.12,0,.09,.12,.025,'bk0');pz(.0255,-.085,-.115,.085,.115,8,ART.papers)})});
 cyl(.12,.82,.77,.87,.036,.04,8,C('navy'),8);for(const [dx,dy,h,c] of [[.01,0,.16,'red'],[-.012,.01,.18,'bk3'],[0,-.014,.15,'black']])cbox(.12+dx-.004,.82+dy-.004,.86,.12+dx+.004,.82+dy+.004,.86+h*.5,c);
 // anglepoise
 cyl(.1,1.22,.77,.79,.07,.065,29,null,10);at([.1,1.22,.79],-.7,()=>{at([0,0,0],0,()=>box(-.008,-.008,0,.008,.008,.34,29),-.35);at([0,.115,.32],0,()=>box(-.008,-.008,0,.008,.008,.3,29),-1.35);
   at([0,.41,.385],0,()=>{cyl(0,0,-.07,.04,.07,.028,29,null,10);cyl(0,0,.04,.06,.028,.02,29,null,8)},.6)});
 // tower under the desk with its one green light
 cbox(.12,.12,0,.56,.32,.42,'beige');cbox(.56,.12,0,.572,.32,.42,'bezel');box(.572,.2,.33,.574,.215,.345,11,C('ledg'));glows.push({p:tp([.6,.207,.337]),r:.06,c:[.1,.5,.2]})});
chair([1.06,3.36,0],PI/2+.45,()=>{
 // his blazer over the back, jeans thrown on the seat
 surf(14,14,(u,v)=>{const s=v*.9,top=.94,x=(u-.5)*.5*(1+.1*sin(v*5))+.02*sin(v*9+u*4);let y,z;if(s<.4){const k=1-s/.4;y=-.215-.025*sin(u*PI)-.05*k*k-.014*sin(u*17)*k;z=top-.4+s}else if(s<.48){const a=(s-.4)/.08*PI;y=-.183-.032*cos(a);z=top+.03*sin(a)}else{y=-.15+.016*sin(u*13)*(s-.48)*3+(s-.48)*.12;z=top-(s-.48)}return [x,y,z+.014*sin(u*9+v*3)]},8,ART.marl);
 for(const sx of [-1,1])surf(4,8,(u,v)=>{const a=u*2*PI;return [sx*(.25+.02*v)+.035*cos(a),-.21+.03*sin(a)-.03*v*v,mix(.9,.42,v)+.01*sin(v*9)]},8,ART.marl,1);
 blob([.02,.03,.5],[.2,.17,.055],8,ART.denim,.7,.14,-9,12,8)});
// Charlie's desk, east wall: laptop open, the lamp on
desk([RW-.02,2.62,0],-1,()=>{
 at([.4,.62,.77],PI/2,()=>{cbox(-.165,-.24,0,.165,0,.02,'silver');quad([-.155,-.225,.0205],[.155,-.225,.0205],[.155,-.01,.0205],[-.155,-.01,.0205],8,ART.lkb);
   at([0,0,.02],0,()=>{cbox(-.165,0,0,.165,.012,.225,'silver');py(-.001,-1,-.15,.15,.015,.21,11,ART.laptop)},-.3);lamp([0,-.16,.2],.3,SCREEN,{p:[0,-.02,.15],r:.3,c:[.16,.22,.36]})},0,-1);
 // banker's lamp: brass foot and stem, green glass shade, lit
 at([.2,1.08,.77],0,()=>{cyl(0,0,0,.018,.085,.075,5,null,12);cyl(0,0,.018,.3,.011,.011,5,null,6);box(-.005,-.005,.3,.09,.005,.31,5);
   surf(12,4,(u,v)=>{const a=mix(-.2,PI+.2,u);return [.11-.075*cos(a),mix(-.15,.15,v),.275+.062*sin(a)]},11,ART.shade);
   for(const y of [-.15,.15])for(let i=0;i<8;i++){const a=mix(-.2,PI+.2,i/8),b=mix(-.2,PI+.2,(i+1)/8),P=t=>[.11-.075*cos(t),y,.275+.062*sin(t)];quad([.11,y,.275],P(a),P(b),P(b),5)}
   for(const x of [.036,.184])box(x-.004,-.153,.258,x+.004,.153,.266,5);
   box(.095,-.09,.27,.125,.09,.295,6);lamp([.12,0,.25],1.6,WARM,{p:[.11,0,.27],r:.42},.012,1);solid(.02,-.16,.325,.2,.16,.36)});
 cyl(.16,.25,.77,.89,.032,.032,8,C('red'),8);cyl(.16,.25,.89,.892,.028,.028,8,C('silver'),8);
 at([.3,.2,.77],.5,()=>{for(let i=0;i<6;i++)cbox(-.07+i*.002,-.062,i*.011,.07+i*.002,.062,i*.011+.009,i%2?'glass':'dgrey')});
 at([.22,.9,.77],-.2,()=>{cbox(-.1,-.13,0,.1,.13,.04,'bk7');cbox(-.095,-.125,.04,.095,.125,.07,'bk3')});
 // headphones left on the desk
 at([.48,1.12,.77],.4,()=>{for(const s of [-1,1])blob([s*.075,0,.04],[.02,.04,.04],29,null,.8,0,-9,8,6);surf(8,1,(u,v)=>{const a=u*PI;return [.08*cos(a),(v-.5)*.025,.04+.085*sin(a)]},29)})});
chair([3.16,3.25,0],-PI/2);

// ---------- wardrobe, north-west corner ----------
{const x0=.03,x1=1.18,y0=4.9,y1=5.47;box(x0,y0+.03,0,x1,y1,.08,13);box(x0,y0+.02,.08,x1,y1,2.0,13);box(x0-.02,y0-.01,2.0,x1+.03,y1,2.06,13);py(y0+.021,-1,x0+.03,x1-.03,.1,1.98,29);
 const door=(w)=>{box(0,-.022,0,w,0,1.88,13);for(const [a,b] of [[0,.07],[w-.07,w]])box(a,-.034,0,b,-.022,1.88,13);for(const [a,b] of [[0,.09],[.9,.99],[1.79,1.88]])box(.07,-.034,a,w-.07,-.022,b,13);py(-.0225,-1,.07,w-.07,.09,.9,8,ART.wpanel);py(-.0225,-1,.07,w-.07,.99,1.79,8,ART.wpanel)};
 at([x0+.02,y0+.02,.1],0,()=>{door(.555);box(.5,-.06,.9,.525,-.034,.93,5)});at([x1-.02,y0+.02,.1],-.42,()=>{door(.555);box(.5,-.06,.9,.525,-.034,.93,5)},0,-1);
 for(let i=0;i<5;i++)py(y0+.1+i*.02,-1,x0+.62+i*.09,x0+.7+i*.09,.75,1.8,8,C(['white','sky','navy','burg','khaki'][i]));
 // a trunk, a shoebox and a rolled poster on top
 cbox(.12,5.0,2.06,.95,5.42,2.36,'dtan');for(const x of [.3,.74])cbox(x,4.995,2.06,x+.05,5.425,2.365,'tan');box(.5,4.99,2.2,.57,5.0,2.25,5);for(const x of [.12,.92])for(const z of [2.06,2.33])box(x-.004,4.996,z,x+.034,5.03,z+.034,5);
 cbox(.98,5.05,2.06,1.16,5.38,2.18,'grey');
 solid(x0+.02,y0+.03,0,x1-.02,y1,2.04);solid(.14,5.02,2.04,.93,5.4,2.34)}
py(RD-.012,-1,1.24,1.5,1.3,1.69,8,ART.cal);

// ---------- bookcase, north-east corner ----------
{const x0=3.12,x1=4.17,y0=5.14,y1=5.47;box(x0,y0,0,x0+.03,y1,1.95,13);box(x1-.03,y0,0,x1,y1,1.95,13);box(x0-.015,y0-.015,1.95,x1+.015,y1,1.985,13);py(y1-.012,-1,x0,x1,0,1.95,13);box(x0,y0+.01,0,x1,y1,.07,13);
 const Z=[.07,.45,.83,1.21,1.59];Z.forEach((z,i)=>{box(x0+.03,y0,z,x1-.03,y1,z+.025,13);const mid=x0+.3+rnd()*.5;
   if(i===3){books('y',y0+.03,-1,x0+.04,x0+.5,z+.025,.3,.22);books('y',y0+.03,-1,x0+.78,x1-.04,z+.025,.3,.22)}
   else if(i===4){books('y',y0+.03,-1,x0+.04,x0+.42,z+.025,.28,.22)}else books('y',y0+.03,-1,x0+.04,x1-.04,z+.025,i?.31:.34,.24)});
 // a framed photograph and a small cup between the books; his helmet on the top shelf
 at([x0+.64,y0+.1,1.235],.2,()=>{box(-.1,0,0,.1,.015,.15,13);py(-.001,-1,-.085,.085,.015,.135,8,ART.photo1)},-.2);
 at([x0+.62,y0+.16,1.615],0,()=>{cyl(0,0,0,.02,.04,.035,5,null,8);cyl(0,0,.02,.08,.008,.008,5,null,6);cyl(0,0,.08,.17,.02,.05,5,null,10)});
 at([x0+.84,y0+.17,1.615+.125],-.5,()=>{blob([0,0,0],[.12,.14,.125],8,C('red'),1,0,-.125,14,9);surf(8,3,(u,v)=>{const a=mix(-1.0,1.0,u)-PI/2,t=mix(1.25,1.75,v);return [.123*cos(a)*sin(t),.143*sin(a)*sin(t),-.128*cos(t)]},29);
   surf(8,1,(u,v)=>{const a=mix(-1.3,1.3,u)-PI/2,t=mix(2.2,2.35,v);return [.122*cos(a)*sin(t),.142*sin(a)*sin(t),-.127*cos(t)]},8,C('white'))});
 // on top: a globe and a box of records
 cbox(x0+.1,y0+.04,1.985,x0+.5,y1-.03,2.2,'bk4');at([x0+.8,y0+.17,1.985],0,()=>{cyl(0,0,0,.02,.07,.06,13,null,10);cyl(0,0,.02,.07,.01,.01,5,null,6);blob([0,0,.19],[.12,.12,.12],8,C('bk7'),1,0,-9,14,9)});
 solid(x0+.01,y0+.02,0,x1-.01,y1,1.97)}

// ---------- walls: what the two of them have put up ----------
// Eli's side (west): a night-race poster over the bed, the academy pennant, shelf, corkboard, a circuit map
poster('x',0,1,1.42,1.72,.62,.83,ART.race);
{const z=2.02,y0=.3,y1=1.08,h=.15,P=[[.012,y0,z-h],[.012,y0,z+h],[.014,y1,z]].map(tp),n=norm(cross(sub(P[1],P[0]),sub(P[2],P[0]))),a=ART.pennant,U=[[a[0],a[3]],[a[0],a[1]],[a[2],(a[1]+a[3])/2]];for(let i=0;i<3;i++)G.push(...P[i],...n,...U[i],8)}
{const B=onWall('x',0,1);B(0,.24,2.72,3.9,1.8,1.83,13);for(const y of [2.8,3.82]){B(0,.2,y-.012,y+.012,1.775,1.8,13);B(0,.025,y-.012,y+.012,1.62,1.8,13)}
 books('x',.22,1,2.76,3.3,1.83,.25,.19);at([.13,3.5,1.83],.9,()=>{cyl(0,0,0,.02,.04,.035,5,null,8);cyl(0,0,.02,.07,.008,.008,5,null,6);cyl(0,0,.07,.15,.018,.045,5,null,10)});
 toycar([.12,3.72,1.83],.35,'silver');
 solid(.01,2.73,1.79,.23,3.89,1.82);solid(.02,2.77,1.82,.2,3.3,2.02);
 B(0,.022,3.2,4.02,1.08,1.66,13);panel('x',0,1,.023,3.23,3.99,1.11,1.63,8,ART.cork)}
poster('x',0,1,4.42,1.62,.56,.75,ART.track,.02);
framed('y',0,1,.5,1.6,.34,.34,ART.crest);
// Charlie's side (east): a gig poster, the crew banner, a shelf with his speakers
poster('x',RW,-1,1.3,1.7,.62,.83,ART.band,.018);
panel('x',RW,-1,.012,.2,.86,2.05,2.3,8,ART.banner);
{const B=onWall('x',RW,-1);B(0,.24,2.72,3.9,1.8,1.83,13);for(const y of [2.8,3.82]){B(0,.2,y-.012,y+.012,1.775,1.8,13);B(0,.025,y-.012,y+.012,1.62,1.8,13)}
 for(const y of [2.82,3.62]){cbox(RW-.2,y,1.83,RW-.04,y+.16,2.1,'dgrey');px(RW-.201,-1,y+.02,y+.14,1.86,2.07,29)}
 books('x',RW-.22,-1,3.05,3.56,1.83,.24,.18);solid(RW-.23,2.73,1.79,RW-.01,3.89,1.82);solid(RW-.2,2.82,1.82,RW-.04,3.78,2.08);
 framed('x',RW,-1,4.5,1.62,.42,.31,ART.photo2);framed('x',RW,-1,4.05,1.3,.2,.26,ART.photo1);
 // things taped up over his desk
 const tape=(c,z,w,h,uv,m=8)=>{panel('x',RW,-1,.006,c-w/2-.012,c+w/2+.012,z-h/2-.012,z+h/2+.03,8,C('white'));panel('x',RW,-1,.008,c-w/2,c+w/2,z-h/2,z+h/2,m,uv)};
 tape(3.02,1.46,.17,.13,ART.photo2);tape(3.3,1.36,.13,.17,ART.cover);tape(3.52,1.52,.16,.12,ART.photo1);panel('x',RW,-1,.006,3.4,3.48,1.2,1.28,8,C('gold'));panel('x',RW,-1,.006,3.1,3.19,1.22,1.3,8,C('sky'))}
framed('y',0,1,3.72,1.55,.3,.4,ART.cover);

// ---------- the floor: rug, bags, a guitar ----------
pz(.006,1.28,1.3,2.9,3.66,61,ART.rug);
// Eli's duffel by the wardrobe and his rucksack against the desk
at([.42,4.42,0],.25,()=>{blob([0,0,.17],[.19,.36,.17],8,C('navy'),.6,.03,.01,14,9);for(const y of [-.12,.12])surf(6,1,(u,v)=>{const a=u*PI;return [.09*cos(a)*1.0,y+(v-.5)*.03,.33+.08*sin(a)]},8,C('dgrey'));box(-.006,-.3,.335,.006,.3,.342,5)});
at([.86,4.06,0],-.5,()=>{blob([0,0,.21],[.16,.1,.22],8,C('forest'),.5,.03,.005,12,8);blob([0,.09,.15],[.12,.04,.11],8,C('dgrey'),.5,.02,.01,10,6);box(-.03,.128,.15,.03,.134,.17,5);surf(6,1,(u,v)=>{const a=u*PI;return [.05*cos(a),-.02+(v-.5)*.025,.42+.05*sin(a)]},8,C('dgrey'))});
// Charlie's guitar leaning in the corner by the bookcase, and a practice amp
{const half=[[0,0],[.02,.09],[.06,.15],[.13,.185],[.2,.19],[.27,.175],[.33,.15],[.38,.135],[.43,.14],[.47,.148],[.5,.135],[.525,.1],[.535,0]],pts=[...half.map(([z,w])=>[w,z]),...half.slice(1,-1).reverse().map(([z,w])=>[-w,z])];
 at([4.04,4.72,.02],PI/2+.25,()=>{extrude(pts,.1,8,C('spruce'),C('mahog'));cbox(-.025,-.022,.5,.025,.012,1.02,'mahog');cbox(-.02,-.03,.5,.02,-.022,1.02,'black');cbox(-.035,-.02,1.02,.035,.008,1.17,'mahog');
   for(let i=0;i<8;i++){const a=i/8*2*PI,b=(i+1)/8*2*PI;quad([0,-.001,.34],[.045*cos(a),-.001,.34+.045*sin(a)],[.045*cos(b),-.001,.34+.045*sin(b)],[.045*cos(b),-.001,.34+.045*sin(b)],29)}
   cbox(-.07,-.012,.14,.07,0,.165,'black');for(const s of [-1,1])for(let i=0;i<3;i++)box(s*.035-.006,-.012,1.05+i*.04,s*.035+.006,-.002,1.062+i*.04,5)},-.2);
 cbox(3.72,4.1,0,4.14,4.38,.4,'black');px(3.719,-1,4.12,4.36,.03,.3,8,C('dgrey'));cbox(3.74,4.12,.4,4.12,4.36,.41,'dgrey');for(let i=0;i<4;i++)box(3.716,4.15+i*.055,.33,3.72,4.17+i*.055,.35,5);solid(3.74,4.12,0,4.13,4.37,.39)}
// laundry that missed the basket, a ball, textbooks on the floor
blob([2.95,2.25,.05],[.2,.16,.06],8,ART.marl,.8,.16,.004,12,7);blob([3.05,2.42,.04],[.12,.1,.05],8,C('white'),.8,.2,.004,10,6);
at([1.3,2.52,0],.6,()=>{cbox(-.11,-.14,0,.11,.14,.04,'bk1');cbox(-.105,-.135,.04,.105,.135,.075,'bk6')});
blob([3.52,4.72,.11],[.11,.11,.11],8,C('orange'),1,0,-9,14,9);
lamps.sort((a,b)=>b.cast-a.cast);
// occluder boxes: NA fixed ones from the scene, then two for each of the first NCH people (body, head), refreshed every frame
const NS=lamps.filter(l=>l.cast).length,NA=occ.length,NO=NA+2*NCH,OBv=new Float32Array(NO*6);occ.forEach((b,i)=>OBv.set(b,i*6));
const MOv=new Float32Array(moons.flatMap(m=>m.o)),MAv=new Float32Array(moons.flatMap(m=>m.a));
const hallCount=G.length/9,hallVao=gl.createVertexArray();gl.bindVertexArray(hallVao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(G),gl.STATIC_DRAW);
[[0,3,0],[1,3,12],[2,2,24],[3,1,32]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,36,o)});

// ---------- shaders ----------
const LIGHTS=`uniform vec4 L[NL];uniform vec3 LC[NL];uniform vec3 OB[NO*2];uniform int me;
// shadow of the occluder boxes on the way to a light: the longer the ray runs inside a box the darker, and softer the further the box is
float shd(vec3 w,vec3 lp){vec3 d=lp-w;float len=length(d);d/=len;vec3 iv=1./(d+vec3(1e-5,2e-5,3e-5));float s=1.;
 for(int i=0;i<NO;i++){if(i==me||i==me+1)continue;vec3 a=(OB[2*i]-w)*iv,b=(OB[2*i+1]-w)*iv,lo=min(a,b),hi=max(a,b);float tn=max(max(lo.x,lo.y),max(lo.z,.02)),tf=min(min(hi.x,hi.y),min(hi.z,len));s*=1.-smoothstep(0.,.03+.04*tn,tf-tn);}return s;}
vec3 lights(vec3 w,vec3 N,vec3 V,float sh,out vec3 sp){vec3 d=vec3(0.);sp=vec3(0.);
 for(int i=0;i<NL;i++){vec3 l=L[i].xyz-w;float r2=dot(l,l);l*=inversesqrt(r2);float a=L[i].w/(1.+r2*.5);if(i<NS&&a>.004&&dot(N,l)>-.28)a*=shd(w,L[i].xyz);d+=LC[i]*a*max(dot(N,l)*.78+.22,0.);sp+=LC[i]*a*pow(max(dot(N,normalize(l+V)),0.),sh);}return d;}
vec3 grade(vec3 c,vec3 w,vec3 eye){float f=1.-exp(-length(eye-w)*.03);c=mix(c,vec3(.035,.03,.04),f);c=1.-exp(-c*1.5);return pow(c,vec3(.95));}`;
const hallPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec2 c;layout(location=3) in float d;
uniform mat4 vp;out vec3 w,n;out vec2 uv;flat out int k;invariant gl_Position;void main(){w=a;n=b;uv=c;k=int(d+.5);gl_Position=vp*vec4(a,1.);}`,`
in vec3 w,n;in vec2 uv;flat in int k;uniform vec3 eye;uniform vec3 chars[7];uniform sampler2D decor;uniform float tm;uniform vec4 MO[NM],MA[NM];out vec4 frag;
${LIGHTS}
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return .5*vn(p)+.25*vn(p*2.1)+.125*vn(p*4.3)+.0625*vn(p*8.7);}
float moon(vec2 p){float m=0.;for(int i=0;i<NM;i++){vec2 d=p-MO[i].xy,st=vec2(dot(d,MA[i].xy),dot(d,MA[i].zw));if(st.x>0.&&st.x<1.&&st.y>0.&&st.y<1.){vec2 g=abs(fract(st*vec2(3.,4.))-.5);m+=(1.-.75*step(.44,max(g.x,g.y)))*smoothstep(1.,.3,st.y)*smoothstep(0.,.05,st.y);}}return m;}
// what the window shows (../docs/CAMPUS.md: Room 207 looks west over the lawn): p is on the glass, 0 to 1 left to right and up, hc the hour's light on the land
// (near black at night). The lawn, Whitcombe House's long front low on the right 26 m off, and the redwoods behind it: trunks out of the top of the frame,
// narrow ragged crowns from half way up, three ranks fading into the haze. No hills: the school is in the woods
float rwRank(vec2 p,float sp,float H,float Hv,float sd,out float tr){float m=0.;tr=0.;float i0=floor(p.x/sp);
 for(float j=-1.;j<=1.;j++){float i=i0+j,a=h(vec2(i,sd)),top=H+Hv*a,xc=(i+.2+.6*h(vec2(i,sd+3.)))*sp,dx=abs(p.x-xc),u=p.y/top;if(u>1.||p.y<0.)continue;
  float tw=(.55+.45*a)*(1.-.8*u)+.12,cb=.40+.14*h(vec2(i,sd+7.)),v=(u-cb)/(1.-cb),cw=-1.;
  if(v>0.){float tier=.5+.5*sin(p.y*.42+h(vec2(i,sd+5.))*6.3);cw=(3.6*pow(1.-v,.75)+.35)*(.85+.25*tier)*(.8+.4*a)+1.3*(vn(vec2(p.y*.9+i*7.,sd))-.5)+.6*(vn(vec2(p.y*3.1+i*3.,sd+2.))-.5);}
  float f=1.-smoothstep(cw-.35,cw,dx),t_=1.-smoothstep(tw-.06,tw,dx);m=max(m,max(f,t_));tr=max(tr,t_*(1.-.85*f));}return m;}
vec3 westView(vec2 p,vec3 sky,vec3 hc){float lit=clamp(dot(hc,vec3(1.))/.85,0.,1.3),el=(p.y-.42)*1.05,az=(p.x-.5)*.95,ca=cos(az);vec3 hz=mix(sky,vec3(dot(sky,vec3(.33))),.3)*.82,c=sky;
 // the lawn, and Whitcombe House on it
 if(el<0.){float g=5.9/max(tan(-el),.01);vec2 q=vec2(tan(az)*g,g);vec3 l=mix(vec3(.20,.30,.11),vec3(.16,.09,.05),smoothstep(40.,60.,g))*(.75+.5*fbm(q*.35))*(.93+.14*step(.5,fract(q.y/3.)));c=mix(l*lit,hz,1.-exp(-g*.006));}
 // three ranks of redwoods, far to near (metres out from the window, eye 5.9 m up)
 for(int i=0;i<3;i++){float D=i==0?150.:i==1?95.:60.,tr;vec2 q=vec2(tan(az)*D,5.9+tan(el)*D/ca);float m=rwRank(q,i==0?5.:i==1?6.5:8.5,i==2?48.:54.,22.,float(i)*4.+2.,tr);
  vec3 fol=vec3(.10,.17,.125)*(.75+.5*vn(q*vec2(.6,1.1)+float(i)*7.)),bark=vec3(.36,.16,.10)*(.8+.4*vn(vec2(q.x*2.5,q.y*.15)));vec3 col=mix(fol,bark,tr)*lit;
  col=mix(col,hz,clamp(1.-exp(-D*.0052),0.,1.)*(.35+.65*lit));c=mix(c,col,m);}
 float d=25.5/ca,y=-14.5+tan(az)*25.5;
 if(y>-12.&&y<14.){float wt=atan(1.4/d),rd=atan(5.1/(d+8./ca))*(1.-.35*smoothstep(10.,14.,y))*(1.-.35*smoothstep(-8.,-12.,y));
  if(el<rd&&el>-atan(5.9/d)){vec3 col,em=vec3(0.);if(el>wt+.004)col=vec3(.22,.25,.30)*(.8+.3*vn(vec2(y*3.,el*90.)));
   else{float u=el/max(wt,.001);col=vec3(.42,.15,.10)*(.8+.3*fbm(vec2(y*2.,el*80.)));float zz=5.9+tan(el)*d,fx=fract(y/3.2),wn=step(.3,fx)*step(fx,.7)*(step(.9,zz)*step(zz,2.3)+step(4.1,zz)*step(zz,5.5));
    if(wn>.5){col=vec3(.05,.06,.08);em=vec3(1.,.66,.32)*.9*step(.6,h(vec2(floor(y/3.2),floor(zz/3.))))*clamp(1.-lit*1.5,0.,1.);}}
   c=mix(col*lit,hz,.12)+em;}}
 return c;}
vec3 wood(vec2 p,vec3 c){float g=fbm(vec2(p.x*2.,p.y*36.));return c*(.6+.55*g+.09*sin(p.y*95.+g*9.));}
float panel(vec2 q,vec2 s){vec2 d=min(q-.075,s-.075-q);float e=min(d.x,d.y),bev=smoothstep(0.,.045,e);
 float tilt=d.x<d.y?(q.x<s.x*.5?.9:-.9):(q.y<s.y*.5?-1.:1.);return (1.-.55*smoothstep(.011,0.,abs(e)))*(1.+.17*step(0.,e)*(1.-bev)*tilt+.05*bev);}
float boxao(vec3 w,vec3 N){float o=1.;for(int i=0;i<NA;i++){vec3 c=clamp(w,OB[2*i],OB[2*i+1])-w;float d=length(c);o*=1.-.6*max(dot(N,c)/max(d,1e-4),0.)*smoothstep(.4,0.,d);}return o;}
void main(){
 vec3 V=normalize(eye-w),N=normalize(n);if(dot(V,N)<0.)N=-N;
 float al=abs(N.x)>.5?w.y:w.x;vec3 base=vec3(.5);float gloss=0.,sh=24.;vec3 emit=vec3(0.);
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
 else if(k==9){vec2 p=vec2(uv.x,1.-uv.y);vec3 sky=mix(vec3(.05,.09,.20),vec3(.015,.03,.09),p.y);float mo=length((p-vec2(.68,.74))*vec2(1.7,2.1)/2.1);sky+=vec3(.9,.95,1.)*smoothstep(.035,.031,mo)+vec3(.25,.33,.5)*exp(-mo*16.);
  vec3 HC=vec3(.01,.02,.03);sky=westView(p,sky,HC);vec2 g=abs(fract(p*vec2(3.,4.))-.5);float bar=step(.46,max(g.x,g.y*1.0));emit=mix(sky*1.25,vec3(.06,.035,.02),bar);base=vec3(0.);}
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
 else if(k==60){base=vec3(.57,.55,.48)*(.88+.16*fbm(vec2(al,w.z)*2.5))*(.7+.3*smoothstep(0.,.1,min(uv.x,1.-uv.x)));}
 else if(k==61){base=texture(decor,uv).rgb*(.85+.3*vn(w.xy*70.));for(int i=0;i<7;i++)base*=1.-.6*smoothstep(.5,.08,length(w.xy-chars[i].xy));}
 float ao=(.5+.5*smoothstep(0.,.5,w.z))*(.62+.38*smoothstep(0.,.45,3.3-w.z));bool open=(w.x>0.&&w.y>21.&&w.y<29.)||(w.x<0.&&w.y<7.);if(abs(N.z)>.5&&abs(w.x)<1.8&&!open)ao*=.62+.38*smoothstep(0.,.5,1.8-abs(w.x));ao*=boxao(w,N);
 if(k==2||k==3||k==15||k==19){for(int i=0;i<7;i++){float d=length(w.xy-chars[i].xy);ao*=1.-.6*smoothstep(.5,.08,d);}
  emit+=base*vec3(.5,.62,1.)*.6*moon(w.xy)*step(-.05,w.z);}
 vec3 sp;vec3 d=lights(w,N,V,sh,sp);vec3 col=base*(vec3(.17,.15,.15)*AMB+d)*ao+sp*gloss*ao+emit;
 if(k==2){col+=vec3(.035,.03,.028)*pow(1.-max(dot(V,N),0.),3.)*ao;}
 frag=vec4(grade(col,w,eye),1.);}`);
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
 vec3 col=base*(vec3(.16,.15,.18)*AMB+d*.95)+sp*gloss+base*rim*.25*d;frag=vec4(grade(col,w,eye),1.);}`);
const glowPr=program(`layout(location=0) in vec2 a;uniform mat4 vp;uniform vec3 pos,rt,upv;uniform float size;out vec2 q;void main(){q=a;gl_Position=vp*vec4(pos+(rt*a.x+upv*a.y)*size,1.);}`,
`in vec2 q;uniform vec3 colr;out vec4 frag;void main(){float d=length(q);frag=vec4(colr*(.5*exp(-d*d*5.)+.16*exp(-d*2.2))*smoothstep(1.,.6,d),1.);}`);
const zPr=program('layout(location=0) in vec3 a;uniform mat4 vp;invariant gl_Position;void main(){gl_Position=vp*vec4(a,1.);}','out vec4 frag;void main(){frag=vec4(0.);}');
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
function setPose(c){pose.fill(0);const s=c.w[0]+c.w[1]+c.w[2],k=c.clip0?c.mixk:1;if(k<1)sample(c.clip0,c.idle,c.w[0]/s*(1-k));sample(c.clip,c.idle,c.w[0]/s*k);sample('walk',c.ph,c.w[1]/s);sample('run',c.ph,c.w[2]/s)}
const LOOKS=[{sweater:[.035,.05,.115],hair:[1,1,1],skin:[1,1,1],trousers:[.60,.52,.37],shirt:[.50,.62,.86]},
 {sweater:[.26,.035,.05],hair:[2.3,1.9,1.25],skin:[1.06,1.03,1.02],trousers:[.13,.14,.19],shirt:[.86,.86,.84]},
 {sweater:[.035,.14,.09],hair:[.42,.42,.5],skin:[.70,.64,.60],trousers:[.55,.50,.42],shirt:[.84,.80,.66]},
 {sweater:[.36,.37,.40],hair:[1.7,.85,.55],skin:[1.1,1.06,1.08],trousers:[.10,.12,.2],shirt:[.55,.25,.28]},
 {sweater:[.62,.56,.40],hair:[.7,.62,.55],skin:[.9,.86,.84],trousers:[.14,.13,.13],shirt:[.9,.9,.92]}];
const player={...makeChar(OX+SEAT[0],SEAT[1],PI/2,LOOKS[0]),clip0:'sit',mixk:0};
LOOKS.push({sweater:[.60,.57,.48],hair:[1.9,1.5,.9],skin:[1.04,1.0,1.0],trousers:[.09,.11,.18],shirt:[.2,.3,.6]},{sweater:[.05,.17,.11],hair:[.5,.45,.45],skin:[.8,.74,.7],trousers:[.5,.46,.38],shirt:[.9,.88,.84]});
const npcs=[{...makeChar(OX+3.16,3.25,PI/2,LOOKS[1]),still:1,clip:'sit'}];
const chars=[player,...npcs];
// ---------- painted posters, fabrics, screens and small print (all original, drawn at load time onto one texture) ----------
function art(heroImg){const c=document.createElement('canvas');c.width=c.height=2048;const x=c.getContext('2d');let sd=5;const rn=()=>(sd=sd*16807%2147483647)/2147483647;
 const on=(k,f)=>{const [X,Y,w,h]=RECT[k];x.save();x.translate(X,Y);x.beginPath();x.rect(0,0,w,h);x.clip();x.textAlign='center';x.textBaseline='middle';f(w,h);x.restore()};
 const serif=(p,w='bold')=>x.font=w+' '+p+'px Georgia,"Times New Roman",serif',sans=(p,w='bold')=>x.font=w+' '+p+'px "Helvetica Neue",Helvetica,Arial,sans-serif',cond=p=>x.font=p+'px Impact,"Arial Narrow",Haettenschweiler,sans-serif';
 const fill=(col,a,b,w,h)=>{x.fillStyle=col;x.fillRect(a,b,w,h)},grad=(x0,y0,x1,y1,...st)=>{const g=x.createLinearGradient(x0,y0,x1,y1);st.forEach((s,i)=>g.addColorStop(i/(st.length-1),s));return g};
 const disc=(col,a,b,r,ry)=>{x.fillStyle=col;x.beginPath();x.ellipse(a,b,r,ry||r,0,0,7);x.fill()},text=(col,s,a,b)=>{x.fillStyle=col;x.fillText(s,a,b)};
 const shape=(col,pts)=>{x.fillStyle=col;x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.fill()};
 const grain=(w,h,n,cols)=>{for(let i=0;i<n;i++){x.fillStyle=cols[i%cols.length];x.fillRect(rn()*w,rn()*h,1+rn()*2,1+rn()*2)}};
 const creases=(w,h,n,dark='rgba(0,0,0,.10)',lite='rgba(255,255,255,.07)')=>{for(let i=0;i<n;i++){const a=rn()*w,b=rn()*h,l=40+rn()*160,t=rn()*3.14,dx=cos(t)*l,dy=sin(t)*l;for(const [o,col] of [[0,dark],[3,lite]]){x.strokeStyle=col;x.lineWidth=3+rn()*5;x.beginPath();x.moveTo(a+o,b+o);x.quadraticCurveTo(a+dx*.5+rn()*30,b+dy*.5+rn()*30,a+dx+o,b+dy+o);x.stroke()}}};
 const crest=(cx,cy,s)=>x.drawImage(heroImg,1792,0,256,256,cx-s/2,cy-s/2,s,s);
 const lines=(col,a,b,w,n,gap=10,t=3)=>{x.fillStyle=col;for(let i=0;i<n;i++)x.fillRect(a,b+i*gap,w*(.55+.45*rn()),t)};
 // a small car seen from the side: long nose, low roof, two wheels
 const car=(cx,cy,s,col)=>{x.save();x.translate(cx,cy);x.scale(s,s);x.fillStyle=col;x.beginPath();x.moveTo(-60,8);x.quadraticCurveTo(-62,-6,-44,-9);x.quadraticCurveTo(-20,-13,-8,-24);x.quadraticCurveTo(14,-28,30,-12);x.quadraticCurveTo(56,-9,60,2);x.lineTo(60,8);x.closePath();x.fill();
  x.fillStyle='#10131c';x.beginPath();x.moveTo(-14,-11);x.lineTo(-5,-21);x.quadraticCurveTo(10,-24,22,-11);x.closePath();x.fill();for(const wx of [-36,36]){disc('#0b0b0d',wx,8,11);disc('#8a8d92',wx,8,5)}x.restore()};

 // the night-race poster over Eli's bed (an invented race)
 on('race',(w,h)=>{fill('#e4d6b4',0,0,w,h);fill(grad(0,18,0,400,'#0b1433','#1d2760','#7a3550','#d9662c','#f0b24a'),18,18,w-36,392);
  disc('#f6dc8c',258,296,54);fill('rgba(246,220,140,.25)',18,286,w-36,5);fill('rgba(246,220,140,.18)',18,304,w-36,4);
  x.fillStyle='#0a0e20';x.beginPath();x.moveTo(18,338);x.quadraticCurveTo(110,280,208,326);x.quadraticCurveTo(300,356,366,300);x.lineTo(366,410);x.lineTo(18,410);x.fill();
  shape('#14182c',[[40,410],[228,322],[254,322],[366,392],[366,410]]);x.strokeStyle='#e4d6b4';x.lineWidth=3;x.setLineDash([14,12]);x.beginPath();x.moveTo(200,410);x.lineTo(240,326);x.stroke();x.setLineDash([]);
  const cx=160,cy=368;for(const s of [-1,1]){const g=x.createRadialGradient(cx+s*62,cy,2,cx+s*62,cy+10,120);g.addColorStop(0,'rgba(255,236,160,.75)');g.addColorStop(1,'rgba(255,236,160,0)');x.fillStyle=g;x.beginPath();x.moveTo(cx+s*62,cy);x.lineTo(cx+s*62-110,cy+60);x.lineTo(cx+s*62+110,cy+60);x.fill()}
  x.fillStyle='#b8161b';x.beginPath();x.moveTo(cx-94,cy+24);x.quadraticCurveTo(cx-100,cy-8,cx-72,cy-14);x.lineTo(cx-44,cy-42);x.quadraticCurveTo(cx,cy-52,cx+44,cy-42);x.lineTo(cx+72,cy-14);x.quadraticCurveTo(cx+100,cy-8,cx+94,cy+24);x.closePath();x.fill();
  x.fillStyle='#7c0d12';x.fillRect(cx-94,cy+8,188,16);x.fillStyle='#141a30';x.beginPath();x.moveTo(cx-56,cy-17);x.lineTo(cx-37,cy-37);x.quadraticCurveTo(cx,cy-45,cx+37,cy-37);x.lineTo(cx+56,cy-17);x.closePath();x.fill();
  for(const s of [-1,1]){disc('#fff6c8',cx+s*64,cy-1,13,10);fill('#07080c',cx+s*78-13,cy+18,26,16)}disc('#efe6cc',cx,cy+2,15);sans(17);text('#141a30','13',cx,cy+3);
  cond(22);text('#e4d6b4','24 ORE DI',w/2,52);cond(72);text('#f0b24a','SAN LAZARO',w/2,108);fill('#e4d6b4',60,150,w-120,3);
  serif(21);text('#141a30','GRAN PREMIO DELLA NOTTE',w/2,440);sans(15);text('#a8231c','12 · 13 OTTOBRE 1974  —  CIRCUITO DEL FARO',w/2,470);sans(10,'normal');text('#5a513c','AUTOMOBILE CLUB SAN LAZARO',w/2,492);
  grain(w,h,500,['rgba(0,0,0,.06)','rgba(255,255,255,.05)'])});
 // Charlie's gig poster (an invented band)
 on('band',(w,h)=>{fill('#0d0c10',0,0,w,h);disc('#c8501e',w/2,210,128);disc('#0d0c10',w/2+34,186,104);for(let i=0;i<22;i++){fill('rgba(13,12,16,.55)',40,96+i*11,w-80,3)}
  x.strokeStyle='#e9e2cf';x.lineWidth=4;x.beginPath();for(let i=0;i<=60;i++){const px_=30+i*5.4,py_=300-58*exp(-(((i-30)/9)**2))*abs(sin(i*1.3))-8*abs(sin(i*.7));i?x.lineTo(px_,py_):x.moveTo(px_,py_)}x.stroke();
  for(let i=0;i<4;i++){const fx=112+i*54;x.fillStyle='#e9e2cf';x.beginPath();x.ellipse(fx,338,9,11,0,0,7);x.fill();x.fillRect(fx-12,350,24,54);x.fillRect(fx-9,404,7,22);x.fillRect(fx+2,404,7,22);if(i%2){x.fillRect(fx+10,362,26,5)}}
  cond(74);text('#e9e2cf','VESPER LANE',w/2,58);sans(15);text('#c8501e','THE MOTEL STARS TOUR  ·  FALL 2006',w/2,104);
  sans(13);const d=['OCT 20  ·  HARBOUR HALL  ·  PORT ALDER','OCT 21  ·  THE LANTERN ROOM  ·  SAN CASTRO','OCT 27  ·  ORPHEUM ANNEX  ·  BELL CITY'];d.forEach((s,i)=>text(i===1?'#c8501e':'#e9e2cf',s,w/2,446+i*19));sans(10,'normal');text('#8a8474','WITH THE QUIET ARSON  ·  ALL AGES  ·  DOORS 8',w/2,500);
  grain(w,h,700,['rgba(255,255,255,.05)','rgba(0,0,0,.2)'])});
 // a circuit map (an invented track)
 on('track',(w,h)=>{fill('#0f2348',0,0,w,h);x.strokeStyle='rgba(160,190,240,.13)';x.lineWidth=1;for(let i=0;i<w;i+=24){x.beginPath();x.moveTo(i,0);x.lineTo(i,h);x.stroke()}for(let i=0;i<h;i+=24){x.beginPath();x.moveTo(0,i);x.lineTo(w,i);x.stroke()}
  const P=()=>{x.beginPath();x.moveTo(70,380);x.lineTo(70,210);x.quadraticCurveTo(70,140,130,150);x.quadraticCurveTo(190,160,180,220);x.quadraticCurveTo(170,270,230,262);x.quadraticCurveTo(290,250,270,190);x.quadraticCurveTo(258,130,310,128);x.quadraticCurveTo(350,130,330,220);x.lineTo(318,330);x.quadraticCurveTo(312,392,250,392);x.lineTo(120,402);x.quadraticCurveTo(70,404,70,380);x.closePath()};
  x.lineJoin='round';x.strokeStyle='#07142e';x.lineWidth=20;P();x.stroke();x.strokeStyle='#eef2f8';x.lineWidth=11;P();x.stroke();x.strokeStyle='#c8102e';x.lineWidth=11;x.beginPath();x.moveTo(70,330);x.lineTo(70,300);x.stroke();
  for(let i=0;i<4;i++)fill(i%2?'#0f2348':'#eef2f8',59+i*5.5,352,5.5,5);sans(11);[[52,200,'1'],[128,134,'2'],[196,214,'3'],[232,282,'4'],[292,196,'5'],[304,112,'6'],[348,214,'7'],[336,340,'8'],[256,410,'9'],[112,420,'10'],[50,392,'11']].forEach(([a,b,s])=>text('#f0b24a',s,a,b));
  cond(46);text('#eef2f8','SAN LAZARO',w/2,48);sans(13);text('#9fb6dc','INTERNATIONAL RACEWAY',w/2,84);sans(12);text('#eef2f8','LENGTH 3.61 KM   ·   11 TURNS   ·   LAP RECORD 1:19.4',w/2,468);sans(10,'normal');text('#9fb6dc','START / FINISH',112,316);fill('#eef2f8',0,0,w,6);fill('#eef2f8',0,h-6,w,6)});
 // calendar: Friday the thirteenth ringed
 on('cal',(w,h)=>{fill('#eeeadd',0,0,w,h);fill(grad(0,0,0,150,'#28417a','#d98a4a','#f0c070'),10,10,w-20,150);fill('#27466a',10,112,w-20,48);shape('#3a3326',[[10,160],[10,120],[90,96],[150,128],[256,150],[256,160]]);x.strokeStyle='#8d8676';x.lineWidth=7;x.beginPath();x.moveTo(20,160);x.quadraticCurveTo(110,120,150,134);x.stroke();car(128,134,.42,'#b8161b');
  serif(22);text('#1b2a52','OCTOBER 2006',w/2,186);sans(11);'SMTWTFS'.split('').forEach((s,i)=>text('#8a2a2a',s,30+i*33,212));sans(13,'normal');for(let d=1;d<=31;d++){const cx=30+((d-1)%7)*33,cy=236+floor((d-1)/7)*30;text(d<13?'#9a968a':'#22242c',d,cx,cy);if(d<13){x.strokeStyle='rgba(60,60,70,.5)';x.lineWidth=1.5;x.beginPath();x.moveTo(cx-8,cy+7);x.lineTo(cx+8,cy-7);x.stroke()}
   if(d===13){x.strokeStyle='#c8102e';x.lineWidth=3;x.beginPath();x.ellipse(cx,cy,14,12,-.2,0,7);x.stroke()}}fill('#b8b3a2',0,0,w,5);for(let i=0;i<9;i++)disc('#3a3a3e',20+i*27,5,3)});
 // fabrics
 on('tartan',(w,h)=>{fill('#6e1320',0,0,w,h);for(const v of [0,1]){x.save();if(v){x.translate(w,0);x.rotate(PI/2)}for(let i=-1;i<5;i++){const o=i*80;fill('rgba(12,24,60,.62)',0,o+10,w,26);fill('rgba(12,52,34,.5)',0,o+48,w,14);fill('rgba(214,176,80,.55)',0,o+40,w,2);fill('rgba(240,235,220,.4)',0,o+68,w,2)}x.restore()}
  x.strokeStyle='rgba(0,0,0,.10)';x.lineWidth=1;for(let i=-h;i<w;i+=4){x.beginPath();x.moveTo(i,0);x.lineTo(i+h,h);x.stroke()}creases(w,h,10)});
 on('navy',(w,h)=>{fill('#16254a',0,0,w,h);for(let i=0;i<w;i+=40){fill('rgba(180,196,230,.30)',i+6,0,2,h);fill('rgba(180,196,230,.18)',i+12,0,1,h)}grain(w,h,1500,['rgba(255,255,255,.035)','rgba(0,0,0,.08)']);creases(w,h,16,'rgba(0,0,0,.16)','rgba(160,180,230,.08)')});
 on('check',(w,h)=>{fill('#1d3b30',0,0,w,h);for(let i=0;i<w;i+=64){fill('rgba(220,214,190,.28)',i+30,0,3,h);fill('rgba(220,214,190,.28)',0,i+30,w,3);fill('rgba(8,20,16,.35)',i,0,22,h);fill('rgba(8,20,16,.35)',0,i,w,22)}grain(w,h,1500,['rgba(255,255,255,.03)','rgba(0,0,0,.08)']);creases(w,h,16,'rgba(0,0,0,.16)','rgba(200,230,210,.07)')});
 on('linen',(w,h)=>{fill('#d6d3c8',0,0,w,h);grain(w,h,900,['rgba(255,255,255,.12)','rgba(90,90,110,.06)']);creases(w,h,12,'rgba(70,74,96,.13)','rgba(255,255,255,.2)')});
 on('denim',(w,h)=>{fill('#2a3a5e',0,0,w,h);x.strokeStyle='rgba(150,170,210,.16)';x.lineWidth=1;for(let i=-h;i<w;i+=3){x.beginPath();x.moveTo(i,0);x.lineTo(i+h,h);x.stroke()}fill('rgba(200,160,80,.5)',0,h*.3,w,2);fill('rgba(200,160,80,.5)',0,h*.3+6,w,2);creases(w,h,8,'rgba(0,0,0,.2)','rgba(170,190,230,.12)')});
 on('rugby',(w,h)=>{for(let i=0;i<8;i++)fill(i%2?'#c9a24a':'#15213f',0,i*h/8,w,h/8+1);grain(w,h,300,['rgba(0,0,0,.08)'])});
 on('marl',(w,h)=>{fill('#76787d',0,0,w,h);grain(w,h,1400,['rgba(255,255,255,.07)','rgba(0,0,0,.08)']);creases(w,h,7)});
 on('curtain',(w,h)=>{fill(grad(0,0,w,0,'#4a0f1a','#5e1420','#4a0f1a'),0,0,w,h);grain(w,h,500,['rgba(255,255,255,.03)','rgba(0,0,0,.1)']);fill('#b08a3c',0,h-34,w,5);fill('#b08a3c',0,h-22,w,2)});
 on('felt',(w,h)=>{fill('#15213f',0,0,w,h);grain(w,h,600,['rgba(255,255,255,.04)','rgba(0,0,0,.1)'])});
 // corkboard over Eli's desk
 on('cork',(w,h)=>{fill('#b4895a',0,0,w,h);grain(w,h,5000,['rgba(80,50,20,.22)','rgba(240,210,160,.16)']);
  const pin=(a,b,w2,h2,col,rot,f,pc='#b3261e')=>{x.save();x.translate(a,b);x.rotate(rot);fill('rgba(0,0,0,.28)',5,6,w2,h2);fill(col,0,0,w2,h2);x.textAlign='center';x.textBaseline='middle';f&&f(w2,h2);disc(pc,w2/2,9,6);disc('rgba(255,255,255,.5)',w2/2-2,7,2);x.restore()};
  pin(24,26,210,150,'#f3efe2',-.03,(a,b)=>{sans(13);text('#12224a','TIMETABLE · MICHAELMAS',a/2,30);x.strokeStyle='#8a90a8';x.lineWidth=1;for(let i=0;i<6;i++){x.beginPath();x.moveTo(12+i*37,44);x.lineTo(12+i*37,b-10);x.stroke()}for(let i=0;i<6;i++){x.beginPath();x.moveTo(12,44+i*19);x.lineTo(a-13,44+i*19);x.stroke()}
   for(let i=0;i<14;i++)fill(['#c9d7ee','#f0d9a8','#e3c1c1','#cfe3cf'][i%4],14+floor(rn()*5)*37,46+floor(rn()*5)*19,34,16)});
  pin(258,20,150,178,'#f7f5ee',.05,(a,b)=>{fill(grad(0,10,0,120,'#3b5fa0','#e8a860'),10,22,a-20,104);fill('#2b3a30',10,96,a-20,30);car(a/2,100,.7,'#b8161b');serif(13,'italic');text('#33384a','first drive — Aug 06',a/2,150)});
  pin(430,34,180,120,'#e9d36b',-.05,(a,b)=>{serif(15);text('#3a2a00','ENGLISH — FRI',a/2,32);lines('rgba(60,45,0,.6)',14,50,a-28,5,13)},'#1b2a52');
  pin(40,214,170,110,'#0d1836',.04,(a,b)=>{crest(a/2,52,64);serif(13);text('#c9a24a','NORTH HALL · ROOM 207',a/2,94)},'#c9a24a');
  pin(236,226,128,190,'#f7f5ee',-.04,(a,b)=>{fill(grad(0,20,0,140,'#1a2140','#56306a','#d86a3c'),9,22,a-18,118);fill('#0b0d18',9,112,a-18,28);for(let i=0;i<5;i++)fill('rgba(255,220,150,.8)',16+i*22,100-(i*37%30),4,12+(i*37%30));serif(12,'italic');text('#33384a','the city, from the ridge',a/2,164)},'#17402e');
  pin(392,180,210,96,'#efe6d0',.02,(a,b)=>{fill('#a8231c',0,20,a,22);cond(18);text('#efe6d0','SAN LAZARO RACEWAY',a/2,32);sans(11);text('#30302c','GENERAL ADMISSION · PADDOCK',a/2,58);sans(10,'normal');text('#30302c','No. 001307   ADMIT ONE',a/2,78)});
  pin(400,300,150,120,'#d9e6f0',-.06,(a,b)=>{serif(14);text('#12224a','call Dad — Sunday',a/2,34);lines('rgba(30,40,80,.5)',14,52,a-28,4,14)},'#b3261e');pin(60,344,150,84,'#f7c9c9',.06,(a,b)=>{serif(13);text('#5a0d16','LAUNDRY: THURS',a/2,30);lines('rgba(90,20,30,.5)',14,46,a-28,2,13)},'#1b2a52');
  x.strokeStyle='#6b4a26';x.lineWidth=10;x.strokeRect(0,0,w,h)});
 // felt pennant and the crew banner
 on('pennant',(w,h)=>{fill('#15213f',0,0,w,h);grain(w,h,900,['rgba(255,255,255,.04)','rgba(0,0,0,.12)']);fill('#c9a24a',0,0,34,h);fill('#e9dfc6',34,0,6,h);crest(104,h/2,112);x.save();x.translate(170,h/2);cond(92);x.textAlign='left';x.transform(1,0,0,1,0,0);
  const s='REDWOOD';let xx=0;for(let i=0;i<s.length;i++){const k=1-i*.085;x.save();x.translate(xx,0);x.scale(.74,k);x.fillStyle='#c9a24a';x.fillText(s[i],0,4);x.restore();xx+=x.measureText(s[i]).width*.74+3}x.restore()});
 on('banner',(w,h)=>{fill('#5e1420',0,0,w,h);grain(w,h,700,['rgba(255,255,255,.04)','rgba(0,0,0,.12)']);x.strokeStyle='#c9a24a';x.lineWidth=5;x.strokeRect(10,10,w-20,h-20);
  for(const s of [-1,1]){x.save();x.translate(84,h/2);x.rotate(s*.6);fill('#c9a24a',-4,-62,8,124);x.beginPath();x.ellipse(0,-70,11,26,0,0,7);x.fillStyle='#e9dfc6';x.fill();x.restore()}
  serif(46);text('#c9a24a','REDWOOD CREW',w/2+62,72);serif(22,'italic');text('#e9dfc6','Head of the Bay · 2005 · First Eight',w/2+62,128)});
 // rug
 on('rug',(w,h)=>{fill('#34100f',0,0,w,h);fill('#141d3c',26,26,w-52,h-52);fill('#481315',52,52,w-104,h-104);x.strokeStyle='#b89648';x.lineWidth=3;x.strokeRect(26,26,w-52,h-52);x.strokeRect(52,52,w-104,h-104);x.strokeRect(12,12,w-24,h-24);
  for(let j=0;j<12;j++)for(let i=0;i<8;i++){const a=76+i*42+(j%2)*21,b=84+j*43;if(a>w-70)continue;shape(j%3?'#64201f':'#18244a',[[a,b-13],[a+10,b],[a,b+13],[a-10,b]]);disc('#b89648',a,b,2.5)}
  x.save();x.translate(w/2,h/2);shape('#16224a',[[0,-150],[104,0],[0,150],[-104,0]]);x.strokeStyle='#b89648';x.lineWidth=4;x.stroke();shape('#481315',[[0,-96],[66,0],[0,96],[-66,0]]);x.stroke();disc('#b89648',0,0,16);disc('#16224a',0,0,8);x.restore();
  for(let i=0;i<22;i++){shape('#b89648',[[38+i*17.4,32],[45+i*17.4,39],[38+i*17.4,46],[31+i*17.4,39]]);shape('#b89648',[[38+i*17.4,h-46],[45+i*17.4,h-39],[38+i*17.4,h-32],[31+i*17.4,h-39]])}
  for(let i=0;i<w;i+=5){fill('#c8bc9a',i,0,2,9);fill('#c8bc9a',i,h-9,2,9)}grain(w,h,5000,['rgba(255,255,255,.04)','rgba(0,0,0,.14)']);for(let i=0;i<6;i++){const g=x.createRadialGradient(rn()*w,rn()*h,5,rn()*w,rn()*h,150);g.addColorStop(0,'rgba(200,180,150,.10)');g.addColorStop(1,'rgba(200,180,150,0)');x.fillStyle=g;x.fillRect(0,0,w,h)}});
 // screens
 on('laptop',(w,h)=>{fill(grad(0,0,w,h,'#1c3f8c','#3f7fd0','#8fc0ea'),0,0,w,h);fill('#1d2f6a',0,h-18,w,18);fill('#3a9a4a',0,h-18,44,18);sans(9);text('#fff','10:38 PM',w-30,h-9);
  fill('#ece9d8',22,16,170,150);fill('#2a56c6',22,16,170,16);sans(9);x.textAlign='left';text('#fff','Chatter — julian_r',28,25);sans(9,'normal');['julian_r: is he going','julian_r: BRO','cwhit: he keeps checking it','julian_r: lol','cwhit: 20 bucks she texts'].forEach((s,i)=>text(i%2?'#1b2a52':'#8a1420',s,28,46+i*15));fill('#fff',26,132,162,26);x.strokeStyle='#7a8aa8';x.strokeRect(26,132,162,26);
  fill('#22252c',206,40,96,112);fill('#0f1014',206,40,96,14);fill('#c8501e',214,62,80,50);sans(8);x.textAlign='center';text('#e9e2cf','VESPER LANE',254,124);fill('#3f7fd0',214,136,48,4);fill('#555a66',262,136,32,4)});
 on('phone',(w,h)=>{fill('#dfe9f6',0,0,w,h);fill('#2a4a8c',0,0,w,30);sans(15);sans(24);text('#10131c','10:38',w/2,82);sans(12,'normal');text('#3a4a66','Fri 13 Oct',w/2,112);fill('#2a4a8c',0,h-22,w,22)});
 on('led',(w,h)=>{fill('#080304',0,0,w,h);const seg={0:'abcdef',1:'bc',3:'abcdg',8:'abcdefg'},dig=(d,ox)=>{const s=seg[d],L=16,T=4;x.fillStyle='#ff2a1a';const H=(a,b)=>x.fillRect(ox+a+T,b,L-T,T),V=(a,b)=>x.fillRect(ox+a,b+T,T,L-T);
   if(s.includes('a'))H(0,12);if(s.includes('g'))H(0,12+L);if(s.includes('d'))H(0,12+2*L);if(s.includes('f'))V(0,12);if(s.includes('e'))V(0,12+L);if(s.includes('b'))V(L,12);if(s.includes('c'))V(L,12+L)};
  dig(1,8);dig(0,34);fill('#ff2a1a',62,24,4,4);fill('#ff2a1a',62,38,4,4);dig(3,72);dig(8,98)});
 on('crt',(w,h)=>{fill('#0d1310',0,0,w,h);const g=x.createRadialGradient(w*.5,h*.5,10,w*.5,h*.5,170);g.addColorStop(0,'rgba(60,84,74,.55)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,w,h);
  x.save();x.transform(1,-.08,.12,1,0,0);fill('rgba(150,180,235,.28)',34,40,54,84);fill('#0d1310',59,40,3,84);fill('#0d1310',34,80,54,3);x.restore()});
 on('kb',(w,h)=>{fill('#b0a892',0,0,w,h);for(let r=0;r<5;r++)for(let i=0;i<19;i++){if(r===4&&i>3&&i<12){if(i===4)fill('#cfc8b4',14+i*19.5,10+r*19,8*19.5-3,16);continue}fill('#cfc8b4',14+i*19.5+(r%2)*4,10+r*19,16,16)}});
 on('lkb',(w,h)=>{fill('#85878c',0,0,w,h);fill('#1a1b1e',14,10,w-28,112);for(let r=0;r<5;r++)for(let i=0;i<14;i++)fill('#33353a',18+i*20.5,14+r*21,17,18);fill('#6c6e74',w/2-48,134,96,62);x.strokeStyle='#55575c';x.strokeRect(w/2-48,134,96,62)});
 // covers and photographs
 on('mag',(w,h)=>{fill('#e8e4d8',0,0,w,h);fill(grad(0,50,0,h,'#3a4a66','#9a8a78','#544a40'),0,48,w,h-48);car(w/2,150,1.25,'#b8161b');fill('rgba(0,0,0,.35)',0,166,w,8);cond(46);text('#b8161b','APEX',w/2,26);sans(11);x.textAlign='left';text('#fff','THE LAST AIR-COOLED',10,200);text('#f0b24a','NIGHT RUNS: 9 ROADS',10,218);sans(9,'normal');text('#fff','October 2006',10,238)});
 on('cover',(w,h)=>{fill('#101018',0,0,w,h);disc('#c8501e',w/2,104,64);fill('#101018',0,104,w,80);for(let i=0;i<7;i++)fill('rgba(200,80,30,.5)',26,112+i*9,w-52,3-i*.3);cond(34);text('#e9e2cf','VESPER LANE',w/2,196);sans(11);text('#c8501e','MOTEL STARS',w/2,226)});
 on('photo1',(w,h)=>{fill(grad(0,0,0,h,'#27386a','#b86a4a','#f0b860'),0,0,w,h);disc('#fbe6a8',180,104,20);fill('#2f4f6e',0,112,w,h);shape('#1c1a16',[[0,h],[0,120],[70,96],[130,126],[w,150],[w,h]]);car(96,150,.8,'#b8161b');fill('rgba(0,0,0,.25)',40,158,112,6)});
 on('photo2',(w,h)=>{fill(grad(0,0,0,h,'#8fb2d8','#d8d0b8'),0,0,w,h);fill('#3f6a8a',0,96,w,h);fill('#6a5a44',0,132,w,60);for(let i=0;i<5;i++){const fx=52+i*38,fy=92+(i%2)*6;disc('#2a241e',fx,fy,9,11);fill(['#15213f','#5e1420','#e6e4dc','#17402e','#15213f'][i],fx-12,fy+10,24,44);fill('#2a241e',fx-10,fy+54,8,26);fill('#2a241e',fx+2,fy+54,8,26)}
  x.strokeStyle='#e9e2cf';x.lineWidth=3;x.beginPath();x.moveTo(20,160);x.lineTo(236,132);x.stroke()});
 on('notice',(w,h)=>{fill('#f1efe6',0,0,w,h);fill('#b3261e',0,0,w,30);sans(12);text('#fff','FIRE PROCEDURE',w/2,16);lines('rgba(30,30,40,.6)',10,44,w-20,9,13);sans(9);text('#b3261e','ASSEMBLY: MAIN COURT',w/2,170)});
 on('papers',(w,h)=>{fill('#f1efe6',0,0,w,h);for(let i=0;i<10;i++)fill('rgba(120,150,200,.5)',0,28+i*16,w,1);fill('rgba(200,90,90,.5)',30,0,1,h);x.strokeStyle='rgba(20,30,70,.75)';x.lineWidth=1.6;for(let i=0;i<9;i++){x.beginPath();let a=36;x.moveTo(a,24+i*16);while(a<w*(.55+.4*rn())){a+=4+rn()*7;x.lineTo(a,24+i*16-rn()*7)}x.stroke()}
  x.strokeStyle='#c8102e';x.lineWidth=3;x.beginPath();x.ellipse(206,36,26,20,0,0,7);x.stroke();serif(22);text('#c8102e','B+',206,38)});
 on('crest',(w,h)=>{fill('#0d1836',0,0,w,h);x.strokeStyle='#c9a24a';x.lineWidth=5;x.beginPath();x.moveTo(96,50);x.lineTo(288,50);x.lineTo(288,200);x.quadraticCurveTo(288,290,192,330);x.quadraticCurveTo(96,290,96,200);x.closePath();x.stroke();x.fillStyle='#152552';x.fill();crest(192,160,150);serif(34);text('#c9a24a','XIII',192,268);serif(17,'italic');text('#c9a24a','ad astra per ardua',192,356)});
 on('shade',(w,h)=>{fill(grad(0,0,w,0,'#3fbf78','#128a4c','#0b6a3a','#128a4c','#3fbf78'),0,0,w,h);const g=x.createRadialGradient(w/2,h/2,2,w/2,h/2,46);g.addColorStop(0,'rgba(190,255,200,.8)');g.addColorStop(1,'rgba(190,255,200,0)');x.fillStyle=g;x.fillRect(0,0,w,h)});
 // a fielded wooden panel, its bevels painted in
 on('wpanel',(w,h)=>{fill('#4c2a15',0,0,w,h);for(let i=0;i<260;i++){x.fillStyle=i%2?'rgba(20,8,2,.16)':'rgba(140,84,40,.10)';const a=rn()*w;x.fillRect(a,rn()*h,1+rn()*2,30+rn()*120)}
  fill('rgba(0,0,0,.5)',0,0,w,7);fill('rgba(0,0,0,.4)',0,0,7,h);fill('rgba(190,130,70,.28)',0,h-7,w,7);fill('rgba(190,130,70,.22)',w-7,0,7,h);const m=26;fill('rgba(190,130,70,.2)',m,m,w-2*m,5);fill('rgba(190,130,70,.16)',m,m,5,h-2*m);fill('rgba(0,0,0,.38)',m,h-m-5,w-2*m,5);fill('rgba(0,0,0,.3)',w-m-5,m,5,h-2*m)});
 on('spines',(w,h)=>{const cols=PAL.filter(p=>p[0].startsWith('bk')).map(p=>p[1]);for(let i=0;i<8;i++){x.save();x.translate(i*64,0);fill(cols[i],0,0,64,h);fill('rgba(0,0,0,.25)',0,0,5,h);fill('rgba(255,255,255,.10)',8,0,4,h);const gold=i===6?'#3a2a1a':'#c9a24a';
   x.globalAlpha=.7;if(i%3!==1){fill(gold,6,26,52,2);fill(gold,6,32,52,1);fill(gold,6,h-34,52,2)}if(i%2){fill('rgba(0,0,0,.3)',12,64,40,54);x.fillStyle=gold;for(let k=0;k<3;k++)x.fillRect(18,74+k*14,28,4)}else for(let k=0;k<5;k++)fill(gold,28,60+k*20,7,14);x.globalAlpha=1;x.restore()}});
 PAL.forEach((p,i)=>fill(p[1],i*64,1984,64,64));
 return c}
const tex=(im,rep)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,8);return t};
let atlasTex,decorTex;

// ---------- camera, input, game ----------
const keys={};let camYaw=3.6,camPitch=.16,dragging=false,state='intro',clock=0,free=null,sim=null,lastLook=-9,camD=2.9,camX=OX+SEAT[0],camY=SEAT[1],camZ=0,fovK=0,rise=0;
addEventListener('keydown',e=>{keys[e.code]=1;if(e.code==='KeyE'&&!e.repeat)keys.use=1;if(e.code==='KeyR'&&state==='done'&&!handing)reset();if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault()});addEventListener('keyup',e=>keys[e.code]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
const lookBy=(dx,dy,s)=>{camYaw+=dx*s;camPitch=clamp(camPitch+dy*s*.8,-.3,.65);lastLook=clock};
cv.addEventListener('pointerdown',e=>{dragging=true;if(state==='play'&&e.pointerType==='mouse'&&cv.requestPointerLock){const p=cv.requestPointerLock();p&&p.catch&&p.catch(()=>{})}});addEventListener('pointerup',()=>dragging=false);
addEventListener('pointermove',e=>{const lock=document.pointerLockElement===cv;if(lock||dragging)lookBy(e.movementX,e.movementY,lock?.0026:.005)});
const $=id=>document.getElementById(id);
function reset(){Object.assign(player,{x:OX+SEAT[0],y:SEAT[1],z:0,h:PI/2,v:0,vx:0,vy:0,mixk:0});rise=0;camZ=0;camYaw=3.6;camPitch=.16;camX=player.x;camY=player.y;state='play';clock=0;lastLook=-9;$('end').style.opacity=0;handing=false;const s=snd();if(s){s.start&&s.start();s.scene('dorm-night',{fade:2})}
 if(onStep()==='bed'){rise=1;Object.assign(player,{x:OX+DX,y:RD-.6,h:PI,mixk:1});camX=player.x;camY=player.y;camYaw=PI}}
const angd=(a,b)=>{let d=(a-b)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};
// where the player's centre may be (the room, less a body's half-width), and the furniture that blocks him
const RB=(x0,y0,x1,y1)=>[x0+OX,y0,x1+OX,y1],AREAS=[RB(.26,.26,RW-.26,RD-.25)],inA=(x,y)=>AREAS.some(a=>x>=a[0]&&x<=a[2]&&y>=a[1]&&y<=a[3]);
const BOXES=[RB(-1,-1,1.28,2.46),RB(2.92,-1,6,2.46),RB(.9,-1,3.3,.78),RB(-1,2.38,.9,4.16),RB(.76,2.9,1.58,3.88),RB(3.3,2.38,6,4.16),RB(2.86,2.95,3.5,3.55),RB(-1,4.66,1.42,6),RB(2.88,4.9,6,6),RB(-1,4.02,.72,4.9),RB(.5,3.8,1.26,4.36),RB(3.2,4.0,6,5.0),RB(1.4,5.0,1.74,6),RB(2.56,4.95,2.9,6)];
const floorZ=()=>0;
// walls stop only the part of a step that goes into them, so he slides along; furniture and people push him out the nearest side
function collide(c,ox,oy){if(!inA(c.x,c.y)){if(inA(c.x,oy)){c.y=oy;c.vy=0}else if(inA(ox,c.y)){c.x=ox;c.vx=0}else{c.x=ox;c.y=oy;c.vx=c.vy=0}}
 for(let k=0;k<2;k++){for(const [x0,y0,x1,y1] of BOXES)if(c.x>x0&&c.x<x1&&c.y>y0&&c.y<y1){const e=[c.x-x0,x1-c.x,c.y-y0,y1-c.y],i=e.indexOf(min(...e));if(i===0){c.x=x0;c.vx=min(c.vx,0)}else if(i===1){c.x=x1;c.vx=max(c.vx,0)}else if(i===2){c.y=y0;c.vy=min(c.vy,0)}else{c.y=y1;c.vy=max(c.vy,0)}}
 for(const n of npcs){const dx=c.x-n.x,dy=c.y-n.y,d=hypot(dx,dy);if(d<.5&&d>1e-4){const k=(.5-d)/d;c.x+=dx*k;c.y+=dy*k;const vn=(c.vx*dx+c.vy*dy)/d;if(vn<0){c.vx-=vn*dx/d;c.vy-=vn*dy/d}}}}
 // people may have pushed him: if that put him past a wall, he stays where he was
 if(!inA(c.x,c.y)){c.x=ox;c.y=oy;c.vx=c.vy=0}}
function pad(){const g=navigator.getGamepads&&[...navigator.getGamepads()].find(p=>p&&p.connected);if(!g)return null;const dz=v=>abs(v||0)<.15?0:v,b=i=>g.buttons[i]&&g.buttons[i].pressed;
 return {f:-dz(g.axes[1]),r:dz(g.axes[0]),lx:dz(g.axes[2]),ly:dz(g.axes[3]),run:!!(b(2)||b(7)||b(10)),use:!!b(0)}}
// ---------- the mission layer (../systems), when it is packed in ----------
const S13=()=>testing?null:window.Sign13,onStep=()=>{const S=S13();return S&&S.mission.here&&S.mission.step()?S.mission.step().id:''};let handing=false,padUse=false,atDoor=false;
// the night begins: Vera has not texted yet, so there is no leaving until she has. Coming home, it is the bed he has to reach
const waiting=()=>onStep()==='room'&&!S13().phone.delivered('vera-gates');
const texting=()=>S13().phone.threads().some(t=>/vera/i.test(t.id||t.who||t.from||t.name||''));
// fun-walks: on foot he runs unless Shift (or the pad's run button) is held, which walks. The stealth steps (a sneak past faculty) keep walking as the
// default and Shift runs, as before; a section's own code may set Sign13.gait='run'|'walk' to choose (read every frame). The key hint follows.
let gaitWas=null;
function gaitRun(held){const S=typeof window!=='undefined'&&window.Sign13,g=S&&S.gait;let id='';if(!g)try{const s=S&&S.mission&&S.mission.here&&S.mission.step();id=s?s.id:''}catch(e){}
 const runs=g?g!=='walk':!/^(sneak|service-entrance|bed|sat-home|sat-bed)$/.test(id);
 if(runs!==gaitWas){gaitWas=runs;const el=document.getElementById('keys');if(el&&/Shift (run|walk)/.test(el.textContent))el.textContent=el.textContent.replace(/Shift (run|walk)/,runs?'Shift walk':'Shift run')}
 return runs?!held:!!held}
function update(dt){clock+=dt;const p=player;
 if(S13()&&S13().busy){p.vx=p.vy=p.v=0;keys.use=0;$('tip').style.opacity=0;for(const c of chars)animate(c,dt);camX+=(p.x-camX)*ease(12,dt);camY+=(p.y-camY)*ease(12,dt);const ct=camTarget();camD=ct.dist<camD?ct.dist:camD+(ct.dist-camD)*ease(4,dt);return}
 let f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),r=(keys.KeyD?1:0)-(keys.KeyA?1:0),run=keys.ShiftLeft||keys.ShiftRight;
 const turn=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0);if(turn){camYaw+=turn*2.1*dt;lastLook=clock}
 const g=pad();if(g){if(g.use&&!padUse)keys.use=1;padUse=g.use;f+=g.f;r+=g.r;run=run||g.run;if(g.lx||g.ly)lookBy(g.lx*dt*60,g.ly*dt*60,.045)}
 run=gaitRun(run);if(sim){f=sim.f;r=sim.r;run=sim.run}if(state!=='play')f=r=0;
 // the velocity eases toward where the stick or keys point, so starts, stops and changes of direction carry momentum
 // he starts sitting on the edge of his bed: the first push on the stick stands him up and off it before he can walk
 let to=sim&&sim.to;if(rise<1){if(rise>0||(state==='play'&&(f||r||to)))rise=min(1,rise+dt/.75);const k=sst(.1,1,rise);p.x=OX+mix(SEAT[0],STAND[0],k);p.y=mix(SEAT[1],STAND[1],k);p.mixk=sst(0,.85,rise);p.vx=p.vy=0;f=r=0;to=null}
 const m=to?1:min(1,hypot(f,r)),top=(run?RUN:WALK)*m,want=to?atan2(to[0]-p.x,to[1]-p.y):camYaw+atan2(r,f),v0=hypot(p.vx,p.vy),k=ease(m?(run?4.5:6.5):9,dt);
 p.vx+=((m?sin(want)*top:0)-p.vx)*k;p.vy+=((m?cos(want)*top:0)-p.vy)*k;const ox=p.x,oy=p.y;p.x+=p.vx*dt;p.y+=p.vy*dt;if(rise>=1)collide(p,ox,oy);p.v=hypot(p.vx,p.vy);p.z+=(floorZ(p.x,p.y)-p.z)*ease(14,dt);camZ+=(p.z-camZ)*ease(6,dt);
 const h0=p.h;if(p.v>.25)p.h+=angd(atan2(p.vx,p.vy),p.h)*ease(11,dt);else if(m)p.h+=angd(want,p.h)*ease(8,dt);
 const om=angd(p.h,h0)/max(dt,1e-4),acc=(p.v-v0)/max(dt,1e-4);p.roll+=(clamp(-om*p.v*.028,-.16,.16)-p.roll)*ease(7,dt);p.pit+=(clamp(acc*.012,-.05,.07)+.006*p.v-p.pit)*ease(6,dt);
 camX+=(p.x-camX)*ease(12,dt);camY+=(p.y-camY)*ease(12,dt);fovK+=((p.v>WALK+.4?1:0)-fovK)*ease(3,dt);
 if(m&&clock-lastLook>1.1)camYaw+=angd(p.h,camYaw)*ease(1.6,dt)*(.5+.5*cos(angd(p.h,camYaw)));
 const ct=camTarget();camD=ct.dist<camD?ct.dist:camD+(ct.dist-camD)*ease(4,dt);
 for(const n of npcs){if(n.still){n.v=0;continue}const goal=n.dir>0?n.b:n.a,th=n.dir>0?0:PI;
  if(n.wait>0){n.wait-=dt;n.v+=(0-n.v)*min(1,dt*6);if(n.wait<1.2)n.h+=angd(th,n.h)*min(1,dt*4)}
  else{n.h+=angd(th,n.h)*min(1,dt*5);n.v+=(1.15-n.v)*min(1,dt*3);let lane=n.lane;if(abs(n.y-player.y)<2.2&&abs(lane-player.x)<.7)lane+=lane>player.x?.35:-.35;n.x+=(clamp(lane,-1.35,1.35)-n.x)*min(1,dt*2);n.y+=cos(n.h)*n.v*dt;if((n.dir>0&&n.y>goal)||(n.dir<0&&n.y<goal)){n.dir*=-1;n.wait=2.5}}}
 for(const c of chars)animate(c,dt);
 if(state==='play'){const home=onStep()==='bed',d=hypot(p.x-OX-DX,p.y-RD+.3);atDoor=!home&&d<1.15;$('goal').textContent=onStep()?'':'Leave the room quietly';
  const el=$('tip'),tx=home?'':atDoor?waiting()?texting()?'Not yet. She is still texting':'Not yet. She has not texted':'Slip out':'';if(tx&&el.dataset.t!==tx+!!g){el.dataset.t=tx+!!g;el.innerHTML=waiting()?tx:'<b>'+(g?'A':'E')+'</b>'+tx}el.style.opacity=tx?1:0;
  if(home){if(hypot(p.x-OX-STAND[0],p.y-STAND[1])<.6&&clock>1)leave()}else if(atDoor&&!waiting()&&keys.use)leave()}keys.use=0}
// scene hand-off: opened with #next=<relative url>, fade out and go there; otherwise show this scene's own end card
function leave(){state='done';$('tip').style.opacity=0;const s=snd();s&&s.door&&onStep()!=='bed'&&s.door('open',{gain:.5});if(S13()&&S13().goal()){handing=true;return}$('end').style.opacity=1}
const snd=()=>testing?null:window.Sound13;
// where the camera may be: the room a little off the walls, less the wardrobe and bookcase corners and the air over Charlie's chair
const CAM=[RB(.3,.3,2.6,4.72),RB(2.6,.3,RW-.3,2.7),RB(2.6,3.8,RW-.3,4.72),RB(1.5,4.7,2.85,RD-.32)],inC=(x,y)=>CAM.some(a=>x>=a[0]&&x<=a[2]&&y>=a[1]&&y<=a[3]);
function camTarget(){const t=[camX,camY,1.52+camZ],d=[sin(camYaw)*cos(camPitch),cos(camYaw)*cos(camPitch),-sin(camPitch)];let dist=3.0;
 for(let s=.15;s<=3.01;s+=.15)if(!inC(t[0]-d[0]*s,t[1]-d[1]*s)){let a=s-.15,b=s;for(let i=0;i<5;i++){const m=(a+b)/2;inC(t[0]-d[0]*m,t[1]-d[1]*m)?a=m:b=m}dist=a;break}
 if(d[2]<-1e-4)dist=min(dist,(HT-.3-t[2])/-d[2]);if(d[2]>1e-4)dist=min(dist,(t[2]-.25-min(0,camZ))/d[2]);return {t,d,dist:max(dist,.05)}}
function camera(){if(free)return free;const {t,d,dist:far}=camTarget(),dist=min(camD,far);let o=.32*min(1,dist/2);for(let i=0;i<6&&!inC(t[0]-d[0]*dist+d[1]*o,t[1]-d[1]*dist-d[0]*o);i++)o=i<5?o*.7:0;const sx=d[1]*o,sy=-d[0]*o;
 // with his back to a wall there is no room behind him: the camera stays inside the room, rises and looks down past his shoulder
 const up=clamp(1.5-dist,0,1.2)*.62;let ex=t[0]-d[0]*dist+sx,ey=t[1]-d[1]*dist+sy;if(!inC(ex,ey)){let b=1e9,q=[ex,ey];for(const a of CAM){const x=clamp(ex,a[0],a[2]),y=clamp(ey,a[1],a[3]),k=hypot(x-ex,y-ey);if(k<b){b=k;q=[x,y]}}[ex,ey]=q}
 return {eye:[ex,ey,min(HT-.4,t[2]-d[2]*dist+.12+up)],at:[t[0]+sx+d[0]*up,t[1]+sy+d[1]*up,t[2]+.1-up*.25],fov:.95+.07*fovK+up*.16}}
function draw(){const w=cv.clientWidth*min(devicePixelRatio||1,2)|0,hh=cv.clientHeight*min(devicePixelRatio||1,2)|0;if(testing){cv.width=shotSize[0];cv.height=shotSize[1]}else if(cv.width!==w||cv.height!==hh){cv.width=w;cv.height=hh}
 gl.viewport(0,0,cv.width,cv.height);gl.clearColor(.02,.02,.03,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
 const c=camera(),view=look(c.eye,c.at),vp=mmul(persp(c.fov,cv.width/cv.height,.2,90),view);
 const L=new Float32Array(NL*4),LC=new Float32Array(NL*3);lamps.forEach((l,i)=>{L.set([...l.p,l.i*(1+l.fl*(sin(clock*7+i*2.1)+.6*sin(clock*17.3+i)))],i*4);LC.set(l.c,i*3)});
 chars.slice(0,NCH).forEach((k,j)=>{const t=k.clip0?mix(.95,1.45,k.mixk):k.clip==='sit'?.95:1.45;OBv.set([k.x-.15,k.y-.15,0,k.x+.15,k.y+.15,t,k.x-.09,k.y-.09,t,k.x+.09,k.y+.09,t+.28],(NA+2*j)*6)});
 const common=pr=>{gl.useProgram(pr.p);gl.uniform3fv(pr.u.OB,OBv);gl.uniform1i(pr.u.me,-9);gl.uniformMatrix4fv(pr.u.vp,false,vp);gl.uniform3fv(pr.u.eye,c.eye);gl.uniform4fv(pr.u.L,L);gl.uniform3fv(pr.u.LC,LC)};
 gl.useProgram(zPr.p);gl.uniformMatrix4fv(zPr.u.vp,false,vp);gl.bindVertexArray(hallVao);gl.colorMask(false,false,false,false);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1,4);gl.drawArrays(gl.TRIANGLES,0,hallCount);gl.disable(gl.POLYGON_OFFSET_FILL);gl.colorMask(true,true,true,true);gl.depthFunc(gl.LEQUAL);
 common(hallPr);gl.uniform3fv(hallPr.u.chars,new Float32Array(chars.flatMap(k=>[k.x,k.y,0])));gl.uniform1f(hallPr.u.tm,clock);gl.uniform4fv(hallPr.u.MO,MOv);gl.uniform4fv(hallPr.u.MA,MAv);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,decorTex);gl.uniform1i(hallPr.u.decor,0);
 gl.bindVertexArray(hallVao);gl.drawArrays(gl.TRIANGLES,0,hallCount);gl.depthFunc(gl.LESS);
 common(charPr);gl.bindTexture(gl.TEXTURE_2D,atlasTex);gl.uniform1i(charPr.u.atlas,0);gl.bindVertexArray(heroVao);
 for(const k of chars){if(hypot(k.x-c.eye[0],k.y-c.eye[1])<(k===player?.45:.5))continue;setPose(k);const a=PI-k.h,ca=cos(a),sa=sin(a),cr=cos(k.roll),sr=sin(k.roll),cp=cos(k.pit),sp=sin(k.pit);
  // turn to the heading, then lean into corners and with acceleration, pivoting on the floor under him
  const R=[ca*cr,sa*cr,-sr, ca*sr*sp-sa*cp,sa*sr*sp+ca*cp,cr*sp, ca*sr*cp+sa*sp,sa*sr*cp-ca*sp,cr*cp].map(v=>v*SC),ox=-1.25,oz=.238;
  gl.uniformMatrix4fv(charPr.u.model,false,new Float32Array([R[0],R[1],R[2],0,R[3],R[4],R[5],0,R[6],R[7],R[8],0,k.x+R[0]*ox+R[6]*oz,k.y+R[1]*ox+R[7]*oz,k.z+R[2]*ox+R[8]*oz,1]));gl.uniform4fv(charPr.u.B,pose);
  {const j=chars.indexOf(k);gl.uniform1i(charPr.u.me,j<NCH?NA+2*j:-9)}for(const nm of ['sweater','hair','skin','trousers','shirt'])gl.uniform3fv(charPr.u[nm],k[nm]);gl.drawElements(gl.TRIANGLES,info.indices,gl.UNSIGNED_INT,0)}
 gl.useProgram(glowPr.p);gl.uniformMatrix4fv(glowPr.u.vp,false,vp);gl.uniform3f(glowPr.u.rt,view[0],view[4],view[8]);gl.uniform3f(glowPr.u.upv,view[1],view[5],view[9]);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);gl.bindVertexArray(glowVao);
 for(const g of glows){gl.uniform3fv(glowPr.u.pos,g.p);gl.uniform1f(glowPr.u.size,g.r);gl.uniform3fv(glowPr.u.colr,g.c);gl.drawArrays(gl.TRIANGLES,0,6)}
 gl.disable(gl.BLEND);gl.depthMask(true);gl.bindVertexArray(null)}
let shotSize=[1280,720],last=0;function loop(t){const dt=min(.05,(t-last)/1000||0);last=t;update(dt);draw();requestAnimationFrame(loop)}
(async()=>{const im=new Image;im.src=DATA.atlas;await im.decode();atlasTex=tex(im);decorTex=tex(art(im));
 // opened by the mission: straight in. Opened by hand: this is the first page of Friday night, and the button begins it from here
 const S=S13(),go=()=>{$('title').style.display='none';reset()};const begin=s=>S.after(1500,()=>s.onEnter&&s.onEnter(S,{}));if(S){S.boot({manual:true});const cur=S.mission.step();if(S.mission.here){go();begin(cur)}else if(/[#&]next=/.test(location.hash))go();
  else if(cur&&!S.state.finished){const b=$('again');b.style.display='';b.onclick=()=>S.go()}}
 $('start').onclick=()=>{if(!S||state!=='intro'){go();return}state='begin';S.ui.fade(true,350).then(()=>{S.reset();S.time.set('22:38');$('title').style.display='none';return S.ui.card({date:S.time.dayLabel(),title:'Front Gates',sub:S.time.label()},1900)}).then(()=>{S.mission.start('friday','room');S.save();go();begin(S.mission.step());S.ui.fade(false)})};addEventListener('keydown',e=>{if(e.code==='Enter'&&state==='intro')$('start').onclick()});
 // test hook: place the player, run the clock, optionally use a free camera, and return a picture
 window.demo={pos:()=>[player.x,player.y,state],shot(o){if(o.size)shotSize=o.size;if(o.seat){reset();}else if(o.x!==undefined){rise=1;player.mixk=1}Object.assign(player,{x:o.x??player.x,y:o.y??player.y,h:o.h??player.h});if(o.v!==undefined){player.vx=sin(player.h)*o.v;player.vy=cos(player.h)*o.v}
  player.z=floorZ(player.x,player.y);if(o.x!==undefined){camX=player.x;camY=player.y;camZ=player.z}camYaw=o.yaw??(o.keep?camYaw:player.h);camPitch=o.pitch??.1;free=o.cam||null;state='play';lastLook=o.auto?-9:1e9;$('title').style.display='none';
  sim={f:o.f??((o.v||0)>0?1:0),r:o.r??0,run:o.run??((o.v||0)>2),to:o.to};
  for(let i=0;i<(o.steps??60);i++){update(1/60);if(o.x!==undefined&&!o.move){player.x=o.x;player.y=o.y;camX=o.x;camY=o.y}}draw();return cv.toDataURL('image/jpeg',.93).split(',')[1]}};
 if(!testing)requestAnimationFrame(loop);else draw();window.ready=true})();
