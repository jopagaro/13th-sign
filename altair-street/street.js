'use strict';
// The 13th Sign: the street outside Altair, 11:20 PM. One file of WebGL 2, no libraries. Engine from the North Hall demo; the scene, sky, wet road and vehicles are new.
const DATA=window.DATA,testing=location.search.includes('test');
const cv=document.getElementById('scene'),gl=cv.getContext('webgl2',{antialias:true,alpha:false,preserveDrawingBuffer:testing});
// "flat" values taken from a triangle's first corner: with the usual last corner WebKit on a Mac rewrites and keeps every index list it draws (the school took 8 GB instead of 2.4, and was shut down at 8)
{const e=gl&&gl.getExtension('WEBGL_provoking_vertex');if(e)e.provokingVertexWEBGL(e.FIRST_VERTEX_CONVENTION_WEBGL)}
const {sin,cos,min,max,abs,PI,hypot,atan2,exp,floor,sqrt,random}=Math;
const HT=60,SC=1.088;let NL=20;
const clamp=(x,a,b)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
function mmul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o}
function persp(fov,asp,n,f){const t=1/Math.tan(fov/2);return new Float32Array([t/asp,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0])}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=a=>{const l=hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]};
function look(e,c){const z=norm(sub(e,c)),x=norm(cross([0,0,1],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])}
function program(v,f){const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const sh=gl.createShader(t);gl.shaderSource(sh,'#version 300 es\nprecision highp float;precision highp int;\n#define NL '+NL+'\n#define NV '+VEH.length+'\n'+s);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));gl.attachShader(p,sh)}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const k=gl.getActiveUniform(p,i).name.replace('[0]','');u[k]=gl.getUniformLocation(p,k)}return {p,u}}

// ---------- layout ----------
// Marlowe Street, downtown Port Aurelia. The street runs along y toward the bridge (+y). Altair's side is +x.
// Road x -5.5 to 5.5 at z 0; pavements stand one kerb (0.15) higher; Altair's frontage is the plane x = FA, the far side x = FB.
const RW=5.5,KH=.15,FA=10.5,FB=-9.5,DY=25.5,REC=1.6,DOOR=[FA+REC-.55,DY];
const lamps=[],glows=[],VEH=[],BOXES=[];
// the valets' ramp in the bank's side wall (activities-away, the valet run): new geography, off until the user says yes (Sign13Data.playFlags.valetRamp; #valetRamp=1 for pictures)
const RAMP=(typeof Sign13Data==='object'&&!!Sign13Data&&!!Sign13Data.playFlags&&Sign13Data.playFlags.valetRamp===true)||/[#&?]valetRamp=1/.test(location.href);
const SOD=[1,.6,.26],COOL=[.62,.76,1],BLUE=[.10,.28,1],WHITE=[1,.86,.66],NEON=[1,.13,.3],REDL=[1,.3,.12];
const lamp=(p,i,c,g,sp=0,fl=0)=>{lamps.push({p,i,c:[...c],fl,sp});if(g)glows.push({p:g.p,r:g.r,c:(g.c||c).map(v=>v*(g.k||1))})};
const glow=(p,r,c,k=1)=>glows.push({p,r,c:c.map(v=>v*k)});
const block=(x0,y0,x1,y1)=>BOXES.push([x0,y0,x1,y1]);

// ---------- geometry helpers ----------
const G=[];
function quad(a,b,c,d,m,uv){const n=norm(cross(sub(b,a),sub(d,a)));uv=uv||[0,0,1,1];const U=[[uv[0],uv[3]],[uv[2],uv[3]],[uv[2],uv[1]],[uv[0],uv[1]]],P=[a,b,c,d];for(const i of [0,1,2,0,2,3])G.push(...P[i],...n,...U[i],m)}
function box(xa,ya,za,xb,yb,zb,m,uv){const x0=min(xa,xb),x1=max(xa,xb),y0=min(ya,yb),y1=max(ya,yb),z0=min(za,zb),z1=max(za,zb),p=(x,y,z)=>[x,y,z];
 quad(p(x0,y0,z0),p(x1,y0,z0),p(x1,y0,z1),p(x0,y0,z1),m,uv);quad(p(x1,y1,z0),p(x0,y1,z0),p(x0,y1,z1),p(x1,y1,z1),m,uv);
 quad(p(x0,y1,z0),p(x0,y0,z0),p(x0,y0,z1),p(x0,y1,z1),m,uv);quad(p(x1,y0,z0),p(x1,y1,z0),p(x1,y1,z1),p(x1,y0,z1),m,uv);
 quad(p(x0,y0,z1),p(x1,y0,z1),p(x1,y1,z1),p(x0,y1,z1),m,uv);quad(p(x0,y1,z0),p(x1,y1,z0),p(x1,y0,z0),p(x0,y0,z0),m,uv)}
// upright panels: px lies in a plane of constant x and faces dir along x, py likewise for y; lettering on them reads left to right for whoever faces them
function px(x,dir,y0,y1,z0,z1,m,uv){const [a,b]=dir>0?[min(y0,y1),max(y0,y1)]:[max(y0,y1),min(y0,y1)];quad([x,a,z0],[x,b,z0],[x,b,z1],[x,a,z1],m,uv)}
function py(y,dir,x0,x1,z0,z1,m,uv){const [a,b]=dir<0?[min(x0,x1),max(x0,x1)]:[max(x0,x1),min(x0,x1)];quad([a,y,z0],[b,y,z0],[b,y,z1],[a,y,z1],m,uv)}
function pz(z,x0,y0,x1,y1,m,uv){quad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],m,uv)}
const panel=(ax,pos,dir,d,a0,a1,z0,z1,m,uv)=>ax==='x'?px(pos+dir*d,dir,a0,a1,z0,z1,m,uv):py(pos+dir*d,dir,a0,a1,z0,z1,m,uv);
// boxes placed against a wall: d is the distance out from it, t the position along it
const onWall=(ax,pos,dir)=>(d0,d1,t0,t1,z0,z1,m,uv)=>{const a=pos+dir*d0,b=pos+dir*d1;ax==='x'?box(a,t0,z0,b,t1,z1,m,uv):box(t0,a,z0,t1,b,z1,m,uv)};
// a wall face with rectangular openings [a0,a1,z0,z1] left out
function pierced(ax,pos,dir,a0,a1,z0,z1,hs,m,uv){const A=[...new Set([a0,a1,...hs.flatMap(h=>[h[0],h[1]])])].filter(v=>v>=a0&&v<=a1).sort((p,q)=>p-q),Z=[...new Set([z0,z1,...hs.flatMap(h=>[h[2],h[3]])])].filter(v=>v>=z0&&v<=z1).sort((p,q)=>p-q);
 for(let i=0;i<A.length-1;i++)for(let j=0;j<Z.length-1;j++){const am=(A[i]+A[i+1])/2,zm=(Z[j]+Z[j+1])/2;if(!hs.some(h=>am>h[0]&&am<h[1]&&zm>h[2]&&zm<h[3]))panel(ax,pos,dir,0,A[i],A[i+1],Z[j],Z[j+1],m,uv)}}
// round things with smooth sides: an upright cylinder or cone, a tube between two points, a ball
function cyl(x,y,z0,z1,r0,r1,m,n=8,uv=[0,0]){for(let i=0;i<n;i++){const a0=i/n*2*PI,a1=(i+1)/n*2*PI,n0=[cos(a0),sin(a0),0],n1=[cos(a1),sin(a1),0];
 const P=[[x+r0*n0[0],y+r0*n0[1],z0],[x+r0*n1[0],y+r0*n1[1],z0],[x+r1*n1[0],y+r1*n1[1],z1],[x+r1*n0[0],y+r1*n0[1],z1]],N=[n0,n1,n1,n0];
 for(const j of [0,1,2,0,2,3])G.push(...P[j],...N[j],...uv,m);if(r1>.002)for(const q of [[x,y,z1],P[3],P[2]])G.push(...q,0,0,1,...uv,m)}}
function tube(a,b,r,m,n=6,uv=[0,0]){const d=norm(sub(b,a)),u=norm(cross(d,abs(d[2])>.9?[1,0,0]:[0,0,1])),v=cross(d,u);
 for(let i=0;i<n;i++){const N=[0,1].map(k=>{const t=(i+k)/n*2*PI;return [0,1,2].map(j=>u[j]*cos(t)+v[j]*sin(t))}),P=[[a,N[0]],[a,N[1]],[b,N[1]],[b,N[0]]];
  for(const j of [0,1,2,0,2,3]){const [c,nn]=P[j];G.push(c[0]+nn[0]*r,c[1]+nn[1]*r,c[2]+nn[2]*r,...nn,...uv,m)}}}
function ball(c,r,m,n=8,uv=[0,0]){const f=(i,j)=>{const a=i/n*2*PI,b=j/(n/2)*PI;return [sin(b)*cos(a),sin(b)*sin(a),cos(b)]};
 for(let i=0;i<n;i++)for(let j=0;j<n/2;j++){const Q=[f(i,j),f(i+1,j),f(i+1,j+1),f(i,j+1)];for(const k of [0,1,2,0,2,3])G.push(c[0]+Q[k][0]*r,c[1]+Q[k][1]*r,c[2]+Q[k][2]*r,...Q[k],...uv,m)}}
// regions of the painted 2048 texture
const T=(x,y,w,h)=>[x/2048,y/2048,(x+w)/2048,(y+h)/2048];
const TX={sign:T(0,0,1024,176),fascia:T(0,192,1024,128),window:T(0,336,1024,480),hotel:T(1040,0,224,1024),cassian:T(1280,0,640,96),marlowe:T(1280,112,512,96),front:T(1280,224,512,96),
 plaque:T(1280,336,512,128),exchange:T(0,832,1024,112),savings:T(0,960,1024,112),painting:T(1280,480,384,384),posters:T(1280,880,512,384),closed:T(1680,480,192,128),valet:T(1680,624,192,240),
 lobby:T(0,1088,512,512),nopark:T(528,1088,192,256),gallery:T(528,1360,480,96),tailor:T(528,1472,480,96),suit:T(1024,1088,256,512),num:T(1808,336,128,128)};
const E=(i,k)=>[i,k,i,k];   // material 37: a colour from the light palette (0 cobalt, 1 neon rose, 2 warm white, 3 cool white, 4 amber, 5 red, 6 green) at brightness k
const F=(seed,style)=>[seed,style,seed,style];   // material 38: windowed upper wall, style 0 brick, 1 curtain wall, 2 concrete, 3 limestone

// ---------- ground ----------
pz(0,-RW,-70,RW,64,31);pz(0,-240,64,240,76,31);pz(0,-RW,76,RW,262,31);pz(-.02,-1900,-1900,1900,1900,29);
// pavements with a granite kerb, both sides, each side of the cross street
for(const [y0,y1] of [[-70,64],[76,470]])for(const s of [1,-1]){const f=s>0?FA:FB;pz(KH,s*(RW+.3),y0,f,y1,32);pz(KH,s*RW,y0,s*(RW+.3),y1,33);px(s*RW,-s,y0,y1,0,KH,33);
 py(y0>0?y0:y1,y0>0?-1:1,s*RW,f,0,KH,33);
 // the cross street's own pavements running off to each side
 const e=y0>0?76:64,o=y0>0?4.5:-4.5;pz(KH,f,e,s*240,e+o,32);py(e,y0>0?-1:1,f,s*240,0,KH,33)}
// big sky box
{const R=1800;px(R,-1,-R,R,-60,R,39);px(-R,1,-R,R,-60,R,39);py(R,-1,-R,R,-60,R,39);py(-R,1,-R,R,-60,R,39);pz(R,-R,-R,R,R,39)}

// ---------- street furniture ----------
// (fix-clipping) every furniture block is the piece's footprint grown by .15 m (they were flush, so his shoulder went into posts and boxes)
function streetLamp(x,y,side,lit=1,I=34){const z=KH;cyl(x,y,z,z+.9,.13,.11,42,8);cyl(x,y,z+.9,z+.97,.15,.14,42,8);cyl(x,y,z+.97,7.3,.085,.06,42,8);
 let p0=[x,y,7.3];for(let i=1;i<=5;i++){const t=i/5,p1=[x-side*1.85*t,y,7.3+.5*sin(t*PI/2)];tube(p0,p1,.045,42,6);p0=p1}
 const hx=x-side*2.0;box(hx-.4,y-.16,7.76,hx+.4,y+.16,7.9,42);box(hx-.3,y-.12,7.72,hx+.3,y+.12,7.76,43);
 if(lit)lamp([hx,y,7.55],I,SOD,{p:[hx,y,7.7],r:1.6,k:1.25},1);else glow([hx,y,7.7],1.6,SOD,1.25);if(y>0&&y<64)block(x-.35,y-.35,x+.35,y+.35)}
function meter(x,y){cyl(x,y,KH,KH+1.04,.028,.028,42,6);box(x-.06,y-.2,KH+1.04,x+.06,y+.2,KH+1.1,42);for(const s of [-1,1]){box(x-.055,y+s*.115-.07,KH+1.1,x+.055,y+s*.115+.07,KH+1.36,54);cyl(x,y+s*.115,KH+1.36,KH+1.41,.07,.03,54,8)}block(x-.27,y-.4,x+.27,y+.4)}
function stanchion(x,y){cyl(x,y,KH,KH+.025,.17,.17,54,12);cyl(x,y,KH+.025,KH+.07,.16,.04,54,12);cyl(x,y,KH+.07,KH+.93,.024,.024,54,8);cyl(x,y,KH+.93,KH+.95,.045,.045,54,8);ball([x,y,KH+.99],.05,54,8);block(x-.29,y-.29,x+.29,y+.29)}
function rope(a,b,sag=.17){let p0=null;for(let i=0;i<=8;i++){const t=i/8,p=[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)-sag*4*t*(1-t)];if(p0)tube(p0,p,.022,48,6);p0=p}}
function planter(x,y){box(x-.32,y-.32,KH,x+.32,y+.32,KH+.72,34);box(x-.35,y-.35,KH+.72,x+.35,y+.35,KH+.76,42);cyl(x,y,KH+.76,KH+.95,.03,.03,13,6);cyl(x,y,KH+.9,KH+2.25,.34,.02,52,12);cyl(x,y,KH+.82,KH+.9,.2,.34,52,12);block(x-.55,y-.55,x+.55,y+.55)}
function hydrant(x,y){cyl(x,y,KH,KH+.06,.14,.14,55,10);cyl(x,y,KH+.06,KH+.55,.095,.095,55,10);cyl(x,y,KH+.55,KH+.6,.12,.12,55,10);cyl(x,y,KH+.6,KH+.7,.1,.03,55,10);box(x-.17,y-.05,KH+.36,x+.17,y+.05,KH+.46,55);box(x-.05,y-.15,KH+.33,x+.05,y,KH+.47,55);block(x-.35,y-.35,x+.35,y+.35)}
function litter(x,y){cyl(x,y,KH,KH+.86,.25,.28,42,12);cyl(x,y,KH+.86,KH+.9,.3,.3,54,12);cyl(x,y,KH+.9,KH+.92,.2,.2,29,12);block(x-.49,y-.49,x+.49,y+.49)}
// a signal head: three lenses in a black housing with visors, facing dir along y (axis 0, the main street) or along x (axis 1, the cross street)
function signal(x,y,z,dir,axis){const w=.19,d=.2;if(!axis){box(x-w,y-d*.5,z,x+w,y+d*.5,z+1.08,42);for(let i=0;i<3;i++){const zc=z+.9-i*.36;py(y+dir*(d*.5+.004),dir,x-.115,x+.115,zc-.115,zc+.115,50,[i,0,i,0]);box(x-.14,y+dir*d*.5,zc+.12,x+.14,y+dir*(d*.5+.16),zc+.14,42)}}
 else{box(x-d*.5,y-w,z,x+d*.5,y+w,z+1.08,42);for(let i=0;i<3;i++){const zc=z+.9-i*.36;px(x+dir*(d*.5+.004),dir,y-.115,y+.115,zc-.115,zc+.115,50,[i,1,i,1]);box(x+dir*d*.5,y-.14,zc+.12,x+dir*(d*.5+.16),y+.14,zc+.14,42)}}}

// ---------- Altair ----------
{const A0=17.5,A1=33.5,B=onWall('x',FA,-1),GZ0=.95,GZ1=3.95,wins=[[19.0,22.4],[28.6,32.0]];
 // ground floor: polished black stone with the entrance recess and two tall dark windows cut out of it
 pierced('x',FA,-1,A0,A1,0,5.0,[[DY-1.5,DY+1.5,0,3.5],...wins.map(w=>[w[0],w[1],GZ0,GZ1])],34);
 B(0,.05,A0,DY-1.5,KH,.62,56);B(0,.05,DY+1.5,A1,KH,.62,56);B(.05,.06,A0,DY-1.5,.6,.62,54);B(.05,.06,DY+1.5,A1,.6,.62,54);
 for(const [a,b] of wins){const x=FA+.28;px(x,-1,a,b,GZ0,GZ1,35);py(a,1,FA,x,GZ0,GZ1,34);py(b,-1,FA,x,GZ0,GZ1,34);pz(GZ1,FA,a,x,b,34);pz(GZ0,FA,a,x,b,34);
  for(const t of [a+.03,b-.03,(a+b)/2])box(x-.05,t-.025,GZ0,x,t+.025,GZ1,57);box(x-.05,a,GZ0,x,b,GZ0+.05,57);box(x-.05,a,GZ1-.05,x,b,GZ1,57);
  px(x-.012,-1,a+.06,b-.06,GZ1-.11,GZ1-.06,37,E(0,2.6))}
 // steel band, a thin line of cobalt under it, then the dark upper floors with fins and slit windows
 B(0,.2,A0,A1,5.0,5.22,42);B(.02,.16,A0+.1,A1-.1,4.955,5.0,37,E(0,1.5));
 px(FA,-1,A0,A1,5.22,15.4,34);for(let y=A0+.12;y<A1;y+=1.975)B(0,.32,y-.12,y+.12,5.22,15.4,34);
 for(let i=0;i<8;i++)for(let f=0;f<3;f++){const y=A0+1.11+i*1.975,z=6.2+f*3.1,lit=(i*7+f*5)%11===0;px(FA-.01,-1,y-.3,y+.3,z,z+2.3,lit?37:35,lit?E(0,.22):undefined)}
 B(0,.4,A0-.02,A1+.02,15.4,16.1,42);pz(16.1,FA,A0,FA+22,A1,29);py(A0,1,FA,FA+22,0,16.1,44,F(3,0));py(A1,-1,FA,FA+22,7.8,16.1,44);
 // the recess: stone reveals, a black floor with a line of blue set into the threshold, a low soffit with a cobalt cove
 const y0=DY-1.5,y1=DY+1.5,xr=FA+REC;py(y0,1,FA,xr,0,3.5,34);py(y1,-1,FA,xr,0,3.5,34);pz(3.5,FA,y0,xr,y1,29);pz(KH+.001,FA-.02,y0,xr,y1,56);
 pz(KH+.004,FA+.03,y0+.04,FA+.1,y1-.04,37,E(0,3.2));pz(KH+.004,xr-.12,DY-1.12,xr-.07,DY+1.12,37,E(0,1.6));
 for(const y of [y0+.02,y1-.07])pz(3.495,FA+.1,y,xr-.05,y+.05,37,E(0,2.2));for(const y of [DY-.75,DY+.75])pz(3.494,FA+.75,y-.045,FA+.84,y+.045,37,E(2,3.5));
 // back wall, frame and the two heavy doors; a thin blue line of light escapes round the leaves
 px(xr,-1,y0,y1,0,3.5,34);box(xr-.07,DY-1.2,KH,xr,DY-1.08,3.22,57);box(xr-.07,DY+1.08,KH,xr,DY+1.2,3.22,57);box(xr-.07,DY-1.2,3.1,xr,DY+1.2,3.22,57);
 px(xr-.012,-1,DY-1.08,DY+1.08,KH,3.1,37,E(0,2.6));
 px(xr-.05,-1,DY-1.065,DY-.008,KH+.012,3.088,36,[0,0,1,1]);px(xr-.05,-1,DY+.008,DY+1.065,KH+.012,3.088,36,[1,0,0,1]);
 for(const s of [-1,1]){const y=DY+s*.13;tube([xr-.13,y,.95],[xr-.13,y,2.25],.02,57,8);for(const z of [1.05,2.15])tube([xr-.05,y,z],[xr-.13,y,z],.012,57,6);box(xr-.06,DY+s*1.0-.09,KH+.02,xr-.052,DY+s*1.0+.09*0-s*.9,KH+.3,57)}
 // the sign above the door, a plaque and a number on the piers
 px(FA-.03,-1,DY-1.45,DY+1.45,4.02,4.52,11,TX.sign);px(FA-.012,-1,DY+1.85,DY+2.45,1.5,1.65,8,TX.plaque);px(FA-.012,-1,DY-2.3,DY-1.98,1.42,1.74,8,TX.num);
 lamp([FA-.9,DY,4.2],5.5,BLUE,{p:[FA-.1,DY,4.27],r:1.9,c:BLUE,k:.55});lamp([xr-.75,DY,.55],1.5,BLUE);
 // a slim black canopy with three pin lights, and the light they throw on the doorman
 B(0,1.5,y0-.35,y1+.35,3.56,3.64,42);B(1.48,1.5,y0-.35,y1+.35,3.5,3.56,42);B(1.44,1.48,y0-.3,y1+.3,3.545,3.56,37,E(0,2.));
 for(const y of [DY-1.2,DY,DY+1.2]){pz(3.555,FA-.95,y-.04,FA-.87,y+.04,37,E(2,4.));glow([FA-.91,y,3.54],.22,WHITE,.8)}lamp([FA-.9,DY+1.0,3.3],2.2,WHITE,null,1);
 // carpet, rope line, planters, the valet stand
 pz(KH+.006,8.3,DY-1.0,FA+.02,DY+1.0,51);
 const ps=[[10.05,DY-1.25],[8.5,DY-1.25],[10.05,DY+1.25],[8.5,DY+1.25],[8.5,DY-3.4]];ps.forEach(p=>stanchion(...p));const top=p=>[p[0],p[1],KH+.93];
 rope(top(ps[0]),top(ps[1]));rope(top(ps[2]),top(ps[3]));rope(top(ps[1]),top(ps[4]),.2);
 // nobody walks through the ropes or into the line behind them: the people in it, the rope along the kerb side and the one by the door are one block
 block(8.36,DY-3.54,FA+.02,DY-1.11);block(8.36,DY+1.11,10.19,DY+1.39);   // flush with the posts, so that nothing catches him
 // the rope that closes the way is unhooked and hangs from its post
 {const a=top(ps[3]);let p0=a;for(const p of [[8.47,DY+1.22,KH+.5],[8.46,DY+1.18,KH+.1],[8.56,DY+1.02,KH+.03],[8.8,DY+.92,KH+.025]]){tube(p0,p,.022,48,6);p0=p}ball([8.82,DY+.91,KH+.03],.03,54,6)}
 planter(10.08,DY-2.35);planter(10.08,DY+2.35);
 box(6.25,28.0,KH,6.75,28.5,KH+1.1,42);box(6.2,27.95,KH+1.1,6.8,28.55,KH+1.14,54);px(6.24,-1,28.03,28.47,KH+.35,KH+.9,8,TX.valet);py(28.51,1,6.28,6.72,KH+.35,KH+.9,8,TX.valet);block(5.95,27.7,7.05,28.8);
 block(FA-.05,A0,FA+3,y0);block(FA-.05,y1,FA+3,A1)}

// ---------- the boutique and the alley ----------
{const B0=2,B1=14.5,B=onWall('x',FA,-1),wz0=.75,wz1=3.35;
 pierced('x',FA,-1,B0,B1,0,4.7,[[3.5,9.9,wz0,wz1],[10.9,12.5,KH,2.75]],40);B(0,.07,B0,3.5,KH,.5,21);B(0,.07,9.9,10.9,KH,.5,21);B(0,.07,12.5,B1,KH,.5,21);
 // the display window: a lit box with a painted backdrop, two plinths in front of it, bronze frame
 const xb=FA+1.0;px(xb,-1,3.5,9.9,wz0,wz1,11,TX.window);py(3.5,1,FA,xb,wz0,wz1,45,E(1,.5));py(9.9,-1,FA,xb,wz0,wz1,45,E(1,.5));pz(wz0,FA,3.5,xb,9.9,45,E(0,.55));pz(wz1,FA,3.5,xb,9.9,45,E(2,.9));
 box(FA+.3,4.6,wz0,FA+.65,4.95,wz0+.5,45,E(0,.7));box(FA+.38,4.68,wz0+.5,FA+.57,4.87,wz0+.72,45,E(3,.5));box(FA+.3,8.5,wz0,FA+.65,8.85,wz0+.32,45,E(0,.7));box(FA+.36,8.57,wz0+.32,FA+.6,8.78,wz0+.5,45,E(3,.6));
 for(const y of [3.5,5.63,7.77,9.84])B(-.04,.03,y,y+.06,wz0,wz1,57);B(-.04,.03,3.5,9.9,wz0,wz0+.06,57);B(-.04,.03,3.5,9.9,wz1-.06,wz1,57);B(0,.14,3.4,10.0,wz0-.08,wz0,21);
 lamp([FA-.9,6.7,2.3],4.2,WHITE,{p:[FA+.3,6.7,2.2],r:2.6,c:WHITE,k:.22});
 // fascia with gilt lettering under two brass lamps, the door, a card in its glass
 B(0,.1,2.5,14.0,3.62,4.3,53);px(FA-.105,-1,3.9,12.7,3.7,4.22,8,TX.fascia);
 for(const y of [5.4,11.2]){tube([FA-.1,y,4.5],[FA-.45,y,4.62],.014,5,6);tube([FA-.45,y,4.62],[FA-.52,y,4.48],.014,5,6);cyl(FA-.54,y,4.36,4.48,.1,.03,5,8);glow([FA-.54,y,4.33],.5,WHITE,.7)}
 const xd=FA+.3;px(xd,-1,10.9,12.5,KH,2.75,4,[0,0,1,1]);py(10.9,1,FA,xd,KH,2.75,40);py(12.5,-1,FA,xd,KH,2.75,40);pz(2.75,FA,10.9,xd,12.5,40);pz(KH+.002,FA,10.9,xd,12.5,21);px(xd-.012,-1,11.5,11.8,1.5,1.7,8,TX.closed);
 box(xd-.09,12.22,1.02,xd,12.28,1.14,5);
 // upper floors, string course and cornice
 px(FA,-1,B0,B1,4.7,15.2,38,F(1,3));B(0,.16,B0,B1,4.6,4.78,21);B(0,.35,B0-.05,B1+.05,15.2,15.75,21);pz(15.75,FA,B0,FA+20,B1,29);
 // the alley between the boutique and Altair: brick, a skip, pipes, a caged lamp deep inside, posters
 const xe=FA+15;py(B1,-1,FA,xe,0,15.2,44,F(1,0));px(xe,-1,B1,17.5,0,16,44,F(2,0));pz(KH,FA,B1,xe,17.5,32);
 box(FA+2.3,B1+.08,KH,FA+4.2,B1+1.15,KH+1.2,58);quad([FA+2.25,B1+.05,KH+1.2],[FA+4.25,B1+.05,KH+1.2],[FA+4.25,B1+1.2,KH+1.38],[FA+2.25,B1+1.2,KH+1.38],58);
 box(FA+5.0,B1+.1,KH,FA+5.6,B1+.6,KH+.45,13);box(FA+5.05,B1+.12,KH+.45,FA+5.55,B1+.58,KH+.85,13);box(FA+6.2,17.5-.7,KH,FA+6.9,17.5-.1,KH+.5,13);
 tube([FA+1.2,B1+.09,KH],[FA+1.2,B1+.09,15],.06,42,6);tube([FA+7.5,17.41,KH],[FA+7.5,17.41,9],.05,42,6);tube([FA+7.5,17.41,9],[FA+12,17.41,9.4],.05,42,6);
 for(const z of [4.6,8.2]){box(FA+3,17.5-1.0,z,FA+9,17.5,z+.06,42);for(let x=FA+3;x<=FA+9;x+=.5)box(x-.015,17.5-1.0,z+.06,x+.015,17.5-.97,z+1.0,42);box(FA+3,17.5-1.0,z+1.0,FA+9,17.5-.96,z+1.04,42)}
 for(let z=KH;z<8.2;z+=.3)box(FA+8.2,17.5-.9,z,FA+8.7,17.5-.86,z+.03,42);
 box(FA+6.9,B1,2.75,FA+7.1,B1+.14,2.95,42);box(FA+6.92,B1+.14,2.72,FA+7.08,B1+.3,2.92,37,E(5,1.6));lamp([FA+7,B1+.7,2.6],2.6,REDL,{p:[FA+7,B1+.3,2.82],r:.8,c:REDL,k:.9});
 py(B1+.012,1,FA+.5,FA+2.1,1.0,2.2,8,TX.posters);
 // steel door at the back of the alley, with a little light over it
 px(xe-.01,-1,15.3,16.5,KH,2.4,54);box(xe-.2,15.75,2.6,xe,16.05,2.72,43);glow([xe-.25,15.9,2.6],.8,SOD,.5);
 block(FA-.05,B0-3,FA+3,B1)}

// ---------- the office lobby (Marlowe Exchange) and the corner bank ----------
{const L0=33.5,L1=50,B=onWall('x',FA,-1),xl=FA+9.5,top=7.2;
 // stone piers and a deep lintel carrying the name; the glass is only mullions, the room behind is modelled
 for(const [a,b] of [[L0,L0+.9],[41.3,42.2],[L1-.9,L1]]){box(FA-.12,a,KH,FA+.5,b,top,21);box(FA-.16,a-.03,KH,FA+.54,b+.03,.9,56)}
 box(FA-.12,L0,top,FA+.5,L1,top+1.0,21);px(FA-.13,-1,37.2,46.3,top+.24,top+.76,8,TX.exchange);B(.12,.3,L0,L1,top+1.0,top+1.12,42);
 for(const [a,b] of [[L0+.9,41.3],[42.2,L1-.9]]){const n=4;for(let i=1;i<n;i++){const y=a+(b-a)*i/n;box(FA,y-.03,KH,FA+.1,y+.03,top,42)}box(FA,a,3.1,FA+.1,b,3.18,42);box(FA,a,KH,FA+.1,b,KH+.12,42);box(FA,a,top-.1,FA+.1,b,top,42)}
 // doors in the nearer bay: brushed frames and long pulls
 for(const y of [36.45,38.05]){box(FA-.02,y-.04,KH,FA+.12,y+.04,3.1,54);tube([FA-.08,y+(y<37?.2:-.2),1.0],[FA-.08,y+(y<37?.2:-.2),1.9],.018,54,6)}
 pz(KH+.002,FA,L0,xl,L1,45,E(0,.5));pz(top,FA,L0,xl,L1,45,E(2,.62));px(xl,-1,L0,L1,KH,top,45,E(1,.62));py(L0+.01,1,FA+.5,xl,KH,top,45,E(4,.4));py(L1-.01,-1,FA+.5,xl,KH,top,45,E(4,.4));
 // reception desk with a lit front, the wall behind it, lifts, two plants, ceiling lights
 box(xl-3.6,39.4,KH,xl-2.9,44.0,KH+1.08,45,E(3,.5));px(xl-3.61,-1,39.6,43.8,KH+.2,KH+.3,37,E(3,2.4));box(xl-3.7,39.3,KH+1.08,xl-2.8,44.1,KH+1.12,54);
 px(xl-.02,-1,40.2,43.2,2.2,4.6,45,E(5,.9));px(xl-.03,-1,40.9,42.5,3.0,3.8,37,E(3,1.3));
 for(const y of [35.2,36.9,46.3,48.0]){px(xl-.02,-1,y-.6,y+.6,KH,2.5,54);px(xl-.025,-1,y-.03,y+.03,KH,2.5,42);px(xl-.02,-1,y-.15,y+.15,2.6,2.72,37,E(4,1.4))}
 for(const y of [38.6,44.8]){cyl(FA+2.2,y,KH,KH+.6,.28,.33,34,10);cyl(FA+2.2,y,KH+.6,KH+1.5,.035,.03,13,6);ball([FA+2.2,y,KH+1.25],.3,52,12);ball([FA+2.2,y,KH+1.85],.4,52,12)}
 for(let i=0;i<4;i++)for(let j=0;j<6;j++)pz(top-.01,FA+1.2+i*2.2,L0+1.6+j*2.7,FA+1.5+i*2.2,L0+1.9+j*2.7,37,E(3,3.));
 lamp([FA-1.0,41.7,3.4],6.5,COOL,{p:[FA+1.5,41.7,3.6],r:4.2,c:COOL,k:.13});
 // the tower over it, stepping back
 px(FA,-1,L0,L1,top+1.12,46,38,F(2,1));py(L0,1,FA,FA+26,16.1,46,38,F(5,1));py(L1,-1,FA,FA+26,22,46,38,F(6,1));pz(46,FA,L0,FA+26,L1,29);box(FA+2.5,L0+2,46,FA+24,L1-2,71,38,F(7,1));box(FA+9,L0+5,71,FA+15,L1-6,76,42);
 block(FA-.3,L0,FA+3,L1);
 // corner: Port Aurelia Savings, rusticated base, tall dark windows behind bronze grilles, clock over the corner door
 const C0=50,C1=64,hs=[[51.3,53.3,1.1,4.3],[54.6,56.6,1.1,4.3],[57.9,59.9,1.1,4.3],[61.3,62.9,KH,3.4]];
 pierced('x',FA,-1,C0,C1,0,6.0,hs,40);for(const [a,b,z0,z1] of hs){const x=FA+.3;px(x,-1,a,b,z0,z1,46);py(a,1,FA,x,z0,z1,40);py(b,-1,FA,x,z0,z1,40);pz(z1,FA,a,x,b,40);if(z0>1)for(let y=a+.25;y<b;y+=.25)box(FA+.12,y-.012,z0,FA+.15,y+.012,z1,57);if(z0>1)B(0,.12,a-.1,b+.1,z0-.1,z0,21)}
 B(0,.1,C0,C1,KH,.8,21);B(0,.2,C0,C1,6.0,6.35,21);px(FA-.21,-1,52.6,61.4,6.02,6.33,8,TX.savings);px(FA,-1,C0,C1,6.35,24,38,F(3,3));B(0,.4,C0,C1+.4,24,24.7,21);
 pierced('y',C1,1,FA,FA+30,0,6.0,[[FA+2,FA+4,1.1,4.3],[FA+5.5,FA+7.5,1.1,4.3],[FA+9,FA+11,1.1,4.3],...(RAMP?[[FA+12.4,FA+17.2,0,3.2]]:[])],40);
 // (activities-away, 24 Dec) the garage under the block, off the cross street: the valets' ramp (systems/minigames/away-altair.js, the valet run). A level apron, then down
 if(RAMP){const g0=FA+12.4,g1=FA+17.2,yA=57,yB=50.4,zB=-1.5,top=3.2;quad([g0,C1,KH],[g0,yA,KH],[g1,yA,KH],[g1,C1,KH],21);quad([g0,yA,KH],[g0,yB,zB],[g1,yB,zB],[g1,yA,KH],21);
  px(g0,1,yB,C1,zB,top,40);px(g1,-1,yB,C1,zB,top,40);py(yB,1,g0,g1,zB,top,42);pz(top,g0,C1,g1,yB,42);box(g0-.12,C1-.12,top,g1+.12,C1+.06,top+.34,21);
  for(const y of [C1-1.6,C1-5.2,C1-8.8])box(g0+2.1,y-.35,top-.07,g0+2.7,y+.35,top-.01,37,E(4,.75));box(g0+1.5,C1,top+.46,g0+3.3,C1+.1,top+.78,37,E(0,.85));glow([g0+2.2,C1-2.5,top-.25],2.2,SOD,.5);glow([g0+2.2,C1+.2,top+.66],1.1,BLUE,.55);
  for(const x of [g0,g1-.18])box(x,C1-.02,KH,x+.18,C1+.16,1.0,33)}for(const a of [FA+2,FA+5.5,FA+9])py(C1-.3,1,a,a+2,1.1,4.3,46);py(C1,1,FA,FA+30,6.0,24,38,F(4,3));pz(24.7,FA,C0,FA+30,C1,29);
 cyl(FA-.35,C1-.6,5.0,5.06,.42,.42,42,16);py(C1-.6-.001,-1,FA-.7,FA,4.7,5.4,42);box(FA-.6,C1-.66,4.9,FA,C1-.54,5.2,42);
 block(FA-.3,C0,FA+3,C1)}
// what stands before the boutique: the block the street came down
px(FA,-1,-70,2,0,26,38,F(8,0));px(FA,-1,-70,2,0,4.2,46);pz(26,FA,-70,FA+20,2,29);py(2,1,FA,FA+20,15.2,26,44,F(8,0));

// ---------- far side of the street ----------
{const B=onWall('x',FB,1);
 // Hotel Cassian, y 6 to 26: dark stone base, a marquee of small bulbs over glass doors, a rose neon blade, brick above
 const H0=6,H1=26,hc=16;pierced('x',FB,1,H0,H1,0,5.2,[[hc-1.6,hc+1.6,KH,3.1],[7.2,12.6,1.0,3.6],[19.4,24.8,1.0,3.6]],56);
 {const xi=FB-3.4;px(xi,1,hc-2.6,hc+2.6,KH,3.3,11,TX.lobby);py(hc-2.6,1,xi,FB,KH,3.3,45,E(1,.45));py(hc+2.6,-1,xi,FB,KH,3.3,45,E(1,.3));pz(KH+.002,xi,hc-2.6,FB,hc+2.6,45,E(0,.35));pz(3.3,xi,hc-2.6,FB,hc+2.6,45,E(2,.28));
  for(const y of [hc-1.1,hc,hc+1.1])pz(3.295,xi+1.2,y-.12,xi+1.45,y+.12,37,E(2,2.6));px(FB-.04,1,hc-1.6,hc+1.6,2.5,2.56,5)}for(const y of [hc-1.6,hc,hc+1.55])box(FB-.08,y,KH,FB,y+.05,3.1,5);
 for(const [a,b] of [[7.2,12.6],[19.4,24.8]]){px(FB-.25,1,a,b,1.0,3.6,46);for(const y of [a,(a+b)/2,b-.05])box(FB-.25,y,1.0,FB,y+.05,3.6,57);B(0,.1,a-.1,b+.1,.9,1.0,21);}
 box(FB,hc-2.4,3.3,FB+2.3,hc+2.4,3.62,42);px(FB+2.31,1,hc-1.9,hc+1.9,3.34,3.6,11,TX.cassian);for(let i=0;i<5;i++)for(let j=0;j<9;j++){const x=FB+.35+i*.42,y=hc-2.0+j*.5;pz(3.295,x-.04,y-.04,x+.04,y+.04,37,E(2,3.2))}
 for(const y of [hc-2.2,hc+2.2])tube([FB+2.2,y,3.62],[FB,y,5.0],.02,42,6);lamp([FB+1.4,hc,2.9],5.2,WHITE,{p:[FB+1.2,hc,3.2],r:2.4,c:WHITE,k:.3});
 // the blade sign, lit both sides
 const by=24.4;box(FB,by-.09,6.4,FB+1.25,by+.09,13.2,42);py(by-.092,-1,FB+.06,FB+1.2,6.5,13.1,11,TX.hotel);py(by+.092,1,FB+.06,FB+1.2,6.5,13.1,11,TX.hotel);for(const z of [7,12.6])tube([FB,by,z],[FB+1.2,by,z],.03,42,6);
 lamp([FB+2.2,by,9],8.5,NEON,{p:[FB+.7,by,9.8],r:4.5,c:NEON,k:.22});
 px(FB,1,H0,H1,5.2,38,38,F(11,0));B(0,.25,H0,H1,5.0,5.3,21);B(0,.5,H0-.1,H1+.1,38,38.9,21);pz(38.9,FB-24,H0,FB,H1,29);py(H0,-1,FB-24,FB,26,38.9,44,F(1,0));py(H1,1,FB-24,FB,19.5,38.9,44,F(2,0));
 block(FB-3,H0,FB+.3,H1);
 // y 26 to 44: a low stone building, a gallery with one lit canvas and a tailor, dark; a taller slab stands behind it
 const g0=26,g1=44;pierced('x',FB,1,g0,g1,0,4.4,[[27.2,33.6,.6,3.4],[35.2,36.6,KH,2.7],[38.0,42.8,.6,3.4]],40);
 px(FB-.6,1,27.2,33.6,.6,3.4,46);px(FB-.58,1,29.4,31.4,1.3,2.9,11,TX.painting);glow([FB-.4,30.4,3.2],.9,WHITE,.35);py(27.2,-1,FB-.6,FB,.6,3.4,40);py(33.6,1,FB-.6,FB,.6,3.4,40);
 px(FB-.3,1,35.2,36.6,KH,2.7,4,[0,0,1,1]);px(FB-.5,1,38.0,42.8,.6,3.4,46);px(FB-.48,1,39.2,40.2,.9,2.9,11,TX.suit);py(38,-1,FB-.5,FB,.6,3.4,40);py(42.8,1,FB-.5,FB,.6,3.4,40);
 for(const [a,b] of [[27.2,33.6],[38.0,42.8]]){for(const y of [a,b-.05])box(FB-.06,y,.6,FB+.02,y+.05,3.4,57);box(FB-.06,a,3.35,FB+.02,b,3.4,57);B(0,.12,a-.1,b+.1,.5,.6,21)}
 px(FB+.02,1,28.0,32.8,3.6,4.1,8,TX.gallery);px(FB+.02,1,38.4,42.4,3.6,4.1,8,TX.tailor);
 // a dark awning over the tailor's window
 quad([FB,37.9,3.5],[FB,42.9,3.5],[FB+1.1,42.9,3.0],[FB+1.1,37.9,3.0],53);px(FB+1.1,1,37.9,42.9,2.82,3.0,53);
 lamp([FB+.9,30.4,2.6],2.2,WHITE,null);
 px(FB,1,g0,g1,4.4,19.5,38,F(12,3));B(0,.18,g0,g1,4.3,4.5,21);B(0,.4,g0,g1,19.5,20.1,21);pz(20.1,FB-8,g0,FB,g1,29);box(FB-30,g0+1,0,FB-8,g1+6,52,38,F(13,2));
 block(FB-3,g0,FB+.3,g1);
 // y 44 to 64: a glass tower with a dim lobby
 const t0=44,t1=64;for(let y=t0;y<=t1;y+=2.5)box(FB-.1,y-.06,KH,FB+.06,y+.06,6.2,42);px(FB-.4,1,t0,t1,KH,6.2,46);px(FB-.38,1,50,58,KH,5.6,37,E(3,.10));px(FB-.37,1,53,55,2.2,3.4,37,E(3,.5));
 B(0,.25,t0,t1,6.2,6.6,42);px(FB,1,t0,t1,6.6,84,38,F(14,1));py(t0,-1,FB-28,FB,20.1,84,38,F(15,1));py(t1,1,FB-28,FB,0,84,38,F(16,1));pz(84,FB-28,t0,FB,t1,29);box(FB-20,t0+6,84,FB-8,t1-6,90,42);
 lamp([FB+1.2,54,3.2],3.2,COOL,null);block(FB-3,t0,FB+.3,t1);
 // behind the start
 px(FB,1,-70,6,0,24,38,F(17,0));px(FB,1,-70,6,0,4,46);pz(24,FB-20,-70,FB,6,29);py(6,1,FB-20,FB,0,24,44,F(3,0))}
// the street closes behind with a T-junction: a long building with lit windows and one green sign
box(-60,-92,0,60,-74,30,38,F(21,0));py(-73.9,1,-60,60,0,4.5,46);py(-73.85,1,-3,3,5,6.2,37,E(6,.8));pz(0,-240,-74,240,-70,31);

// ---------- beyond the cross street: two more blocks, then the waterfront ----------
{const blocks=[[1,76,104,44,22,0],[1,104,132,30,23,3],[1,132,156,58,24,1],[-1,76,98,34,25,2],[-1,98,128,66,26,1],[-1,128,156,26,27,0]];
 for(const [s,a,b,hh,seed,sty] of blocks){const f=s>0?FA:FB;box(f,a,5,f+s*34,b,hh,38,F(seed,sty));box(f,a,0,f+s*34,b,5,46);box(f-s*.2*-1*0,a,4.8,f+s*34,b,5.1,21);box(f+s*4,a+4,hh,f+s*12,b-4,hh+3,42)}
 // lit signs far down the street, so the wet road has colour all the way
 px(FA-.05,-1,84,90,5.3,6.3,37,E(4,1.6));px(FB+.05,1,106,111,5.2,6.4,37,E(0,1.4));px(FA-.05,-1,118,121,3,5,37,E(1,1.3));px(FB+.05,1,82,85,2.4,3.4,37,E(2,1.2));px(FA-.05,-1,140,146,6,7,37,E(6,1.0));px(FB+.05,1,134,138,4,5.5,37,E(5,1.1));
 // cross street: buildings down both arms
 for(const s of [1,-1]){const f=s>0?FA:FB;box(f+s*34,80.5,0,f+s*230,110,36,38,F(30+s,2));box(f+s*30,40,0,f+s*230,59.5,48,38,F(33+s,1));
  for(let i=0;i<4;i++){const x=f+s*(46+i*44);streetLamp(x,62.9,0,0);glow([x,70,3+i],1.2,i%2?NEON:COOL,.3)}}
 // the waterfront (docs/polish/WORLD-ATLAS.md row 11): two blocks on, the street meets the quay of the inner harbour. Across it a stone promenade, a
 // railing and the black water (w3-links: no Ascension Bridge here; it is behind Altair, see below)
 pz(0,-240,262,240,290,31);pz(.15,-240,290,240,302,21);box(-240,301.6,-2.2,240,302.4,.15,21);pz(-2.2,-1900,302.4,1900,2900,46);
 for(let x=-238;x<=238;x+=3){cyl(x,301.2,.15,1.15,.05,.05,42,5)}box(-240,301.1,1.1,240,301.3,1.2,42);
 for(let x=-228;x<=228;x+=26){streetLamp(x,298,1,0,20);glow([x,296.5,6.6],.9,SOD,.5)}
 for(let y=88,i=0;y<250;y+=24,i++){if(i!==0)streetLamp(5.95,y,1,0);if(i!==1)streetLamp(-5.95,y+12,-1,0)}
 // w3-links (23 Dec, one world): the water at the street's end is the inner harbour, south-west of downtown (map v2b). Ascension Bridge is behind
 // Altair, 2 km back up Keep Up's road, so it is not drawn here (it stood off to the left, running on ahead). Across the basin, ahead and to the
 // right, the container quay of the docks: its cranes are the ones Keep Up shows over the street's far end (../routes/keep-up/city.js).
 {const QY=650,ST=42;box(-60,QY,-2.2,260,QY+200,.6,ST);
  const crane=(x,y)=>{for(const dx of [-7,7])for(const dy of [-9,9])box(x+dx-.6,y+dy-.6,.6,x+dx+.6,y+dy+.6,44,ST);
   for(const dy of [-9,9])box(x-7.6,y+dy-.6,43.4,x+7.6,y+dy+.6,44.6,ST);box(x-30,y-3.4,48.4,x+64,y+3.4,50,ST);box(x-1,y-2.5,44,x+1,y+2.5,70,ST);
   for(let k=0;k<6;k++)glow([x-24+k*17,y,47.6],2.4,SOD,.9);glow([x,y,72],7,[1,.08,.04],1.2);glow([x+64,y,50.5],5,[1,.08,.04],1.2)};
  for(let i=0;i<3;i++)crane(30,QY+40+i*58);
  for(let i=0;i<10;i++){const x=-40+i*9,y=QY+60+(i%3)*40;box(x,y,.6,x+2.4,y+12,.6+2.6*(2+i%3),ST)}
  for(const x of [-50,60,170])glow([x,QY+8,12],5,SOD,.7)}}

// ---------- lamps, signals, meters and the rest of the kerbside ----------
streetLamp(-5.95,4,-1);streetLamp(-5.95,28,-1);streetLamp(-5.95,52,-1);streetLamp(5.95,15.6,1);streetLamp(5.95,40,1);streetLamp(5.95,60.6,1);
streetLamp(5.95,88,1,1,30);streetLamp(-5.95,100,-1,1,30);streetLamp(5.95,-10,1,1,30);streetLamp(-5.95,-22,-1,0);streetLamp(5.95,-36,1,0);
// signals on the far side of the junction: a mast arm over the lane with two heads, one on the post; a second post this side with the street names
{const x=6.3,y=76.9;cyl(x,y,KH,KH+1.0,.16,.13,42,8);cyl(x,y,KH+1.0,6.6,.1,.08,42,8);tube([x,y,6.3],[x-5.6,y,6.75],.06,42,6);signal(x-5.2,y-.05,5.55,-1,0);signal(x-2.6,y-.05,5.4,-1,0);signal(x+.0,y-.2,2.6,-1,0);
 lamp([2.6,74.5,5.4],9,[.1,1,.45],{p:[x-5.2,y-.2,6.1],r:1.5,c:[.1,1,.45],k:.8});glows[glows.length-1].sig=1;glow([x-2.6,y-.2,5.95],1.5,[.1,1,.45],.8);glows[glows.length-1].sig=1;
 const x2=6.25,y2=63.4;cyl(x2,y2,KH,KH+1.0,.15,.12,42,8);cyl(x2,y2,KH+1.0,5.2,.09,.075,42,8);signal(x2-.32,y2,3.6,-1,1);
 py(y2-.03,-1,x2-.75,x2+.75,4.55,4.83,11,TX.marlowe);py(y2+.03,1,x2-.75,x2+.75,4.55,4.83,11,TX.marlowe);px(x2-.03,-1,y2-.7,y2+.7,4.86,5.14,11,TX.front);px(x2+.03,1,y2-.7,y2+.7,4.86,5.14,11,TX.front);block(x2-.4,y2-.4,x2+.4,y2+.4);
 const x3=-6.25,y3=63.4;cyl(x3,y3,KH,KH+1.0,.15,.12,42,8);cyl(x3,y3,KH+1.0,6.6,.1,.08,42,8);tube([x3,y3,6.3],[x3+5.4,y3,6.7],.06,42,6);signal(x3+5.0,y3+.05,5.5,1,0);signal(x3+2.4,y3+.05,5.35,1,0);signal(x3+.32,y3,2.6,1,1)}
for(const y of [8.6,14.2,20.1,29.6,35.2,43.8,49.4,55.0])meter(6.02,y);for(const y of [10.5,21,34,46,57])meter(-6.02,y);
hydrant(6.25,51.6);litter(6.45,12.6);litter(-6.45,24.6);litter(6.5,58.2);
// a kerbside sign for the valet bay
cyl(6.02,29.0,KH,KH+2.5,.025,.025,54,6);px(5.99,-1,28.78,29.22,KH+1.9,KH+2.5,8,TX.nopark);px(6.05,1,28.78,29.22,KH+1.9,KH+2.5,54);block(5.8,28.8,6.25,29.2);
// newspaper boxes by the lobby
[[36.6,55],[37.2,58],[37.8,61]].forEach(([y,m])=>{box(6.15,y-.24,KH+.1,6.65,y+.24,KH+1.05,m);box(6.13,y-.2,KH+.6,6.15,y+.2,KH+.98,46);for(const dx of [.04,.4])for(const dy of [-.2,.16])box(6.15+dx,y+dy,KH,6.21+dx,y+dy+.05,KH+.1,42)});block(5.85,36.15,6.9,38.25);
// a grate in the pavement by the alley mouth, steam rising from it
const STEAM=[7.6,16.2];pz(KH+.003,STEAM[0]-.45,STEAM[1]-.3,STEAM[0]+.45,STEAM[1]+.3,61);for(let i=0;i<7;i++)glows.push({p:[STEAM[0],STEAM[1],1],r:.5,c:[0,0,0],steam:i/7,soft:1});

// ---------- vehicles ----------
// the 911 at the kerb outside the door, Vera's Ducati on its stand behind it, and the rest of the street parked up
const car=(mesh,x,y,h,tint,L=4.9,W=1.9,lean=0)=>{VEH.push({mesh,x,y,h,tint,lean,sx:W/2,sy:L/2});if(y>0&&y<64)block(x-W/2-.22,y-L/2-.22,x+W/2+.22,y+L/2+.22)};
const params=new URLSearchParams(location.hash.slice(1));
const outbound=params.get('m')==='friday'&&params.get('s')==='leaving';
const PX=4.52;
car('911',PX,21.5,0,[1.1,.80,.55],4.35,1.7);const PORSCHE=VEH[0];
if(outbound)car('aria',PX,16.45,0,[1,.045,.025],4.3,1.95);
else {VEH.push({mesh:'ducati',x:4.72,y:17.05,h:-.62,tint:[1,1,1],lean:.197,sx:.5,sy:.8});block(4.0,16.2,5.5,17.9)}
car('sedan',PX,11.3,0,[.36,.38,.42]);car('suv',PX+.02,4.9,0,[.03,.07,.05],4.85,1.95);car('towncar',PX,31.6,0,[.012,.012,.016],5.55,1.95);car('suv',PX,38.9,0,[.2,.21,.23],4.85,1.95);car('sedan',PX-.03,45.4,0,[.02,.035,.1]);car('911',PX,55.6,0,[.25,.26,.3],4.35,1.7);
car('sedan',-PX,8.4,PI,[.018,.018,.022]);car('suv',-PX,15.0,PI,[.3,.3,.32],4.85,1.95);car('towncar',-PX+.03,33.6,PI,[.22,.2,.17],5.55,1.95);car('sedan',-PX,40.6,PI,[.16,.02,.03]);car('suv',-PX,47.2,PI,[.015,.016,.02],4.85,1.95);car('911',-PX,56.2,PI,[.02,.02,.026],4.35,1.7);
car('sedan',PX,84,0,[.2,.2,.22]);car('suv',-PX,92,PI,[.05,.05,.06],4.85,1.95);car('towncar',PX,97,0,[.02,.02,.03],5.55,1.95);car('sedan',-PX,-8,PI,[.25,.25,.27]);car('suv',PX,-4,0,[.02,.02,.03],4.85,1.95);

// ---------- where the player and the camera may be ----------
// the whole street between the two frontages, kerb to kerb and both pavements, and the recess in front of Altair's doors
const AREAS=[[FB+.5,3,FA-.45,61],[FA-.6,DY-1.05,FA+REC-.5,DY+1.05]],inA=(x,y)=>AREAS.some(a=>x>=a[0]&&x<=a[2]&&y>=a[1]&&y<=a[3]);
const floorZ=(x,y)=>abs(x)>RW&&(y<64||y>76)?KH:0;
const CARH={aria:1.21,'911':1.35,ducati:1.25,sedan:1.5,suv:1.9,towncar:1.55};
const POSTS=[...[-2.35,2.35].map(d=>[9.7,DY+d-.38,0,10.46,DY+d+.38,2.5]),[6.05,27.8,0,6.95,28.7,1.5],[FB,13.6,3.2,FB+2.45,18.4,5],[FB,37.8,2.7,FB+1.25,43,3.7]];
const CAM=[[FB+.35,-20,FA-.35,63.5],[FA-.5,DY-1.3,FA+REC-.35,DY+1.3],[-30,64.5,30,75.5]],inC=(x,y,z)=>CAM.some(a=>x>=a[0]&&x<=a[2]&&y>=a[1]&&y<=a[3])&&!VEH.some(v=>z<CARH[v.mesh]+.2&&abs(x-v.x)<v.sx+.12&&abs(y-v.y)<v.sy+.12)&&!POSTS.some(b=>x>b[0]&&x<b[3]&&y>b[1]&&y<b[4]&&z>b[2]&&z<b[5]);
const CARPOS={x:PX,y:21.5,z:0,h:0},OUT=DATA.ecar?DATA.ecar.out.mark:[-1.24,-1,.96],START={x:PX+OUT[0],y:21.5+OUT[1],h:OUT[2]};   // where he stands once he has shut the car door
// the light at the junction: green, amber, red, and the cross street's turn in between
const sigAt=t=>{const p=t%26;return p<10?[.1,1,.45]:p<13?[1,.6,.08]:[1,.07,.04]};
function tick(clock){const c=sigAt(clock),L=lamps[SIGL];L.c=c;for(const g of glows){if(g.sig)g.c=c.map(v=>v*.8);
 if(g.steam!==undefined){const t=(clock*.16+g.steam)%1,a=sin(t*PI)*(.5+.5*sin(g.steam*40+clock*.7));g.p=[STEAM[0]+.5*t*sin(g.steam*17+clock*.3)-.25*t,STEAM[1]+.35*t*cos(g.steam*29)+.5*t*t,KH+.15+3.4*t];g.r=.3+1.0*t;const k=.085*a;g.c=[k*1.0,k*.85,k*.7]}}}
// four more light slots for the 911's own lamps (see ../entercar)
NL=lamps.length+4;
const SIGL=lamps.findIndex(l=>l.c[1]===1&&l.c[0]===.1);
const hallCount=G.length/9,hallVao=gl.createVertexArray();gl.bindVertexArray(hallVao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(G),gl.STATIC_DRAW);
[[0,3,0],[1,3,12],[2,2,24],[3,1,32]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,36,o)});

// ---------- shaders ----------
const LIGHTS=`uniform vec4 L[NL];uniform vec4 LC[NL];
vec3 lights(vec3 w,vec3 N,vec3 V,float sh,out vec3 sp){vec3 d=vec3(0.);sp=vec3(0.);
 for(int i=0;i<NL;i++){vec3 l=L[i].xyz-w;float r2=dot(l,l);l*=inversesqrt(r2);float a=L[i].w/(1.+r2*.5)*mix(1.,smoothstep(.2,.8,l.z),LC[i].w);d+=LC[i].rgb*a*max(dot(N,l)*.78+.22,0.);sp+=LC[i].rgb*a*pow(max(dot(N,normalize(l+V)),0.),sh);}return d;}
const vec3 FOGC=vec3(.020,.028,.055);
vec3 grade(vec3 c,vec3 w,vec3 eye){float f=1.-exp(-length(eye-w)*.0034);c=mix(c,FOGC,f);c=1.-exp(-c*1.5);return pow(c,vec3(.95));}
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
// what a polished surface sees of the street: sky glow, a band of far windows, Altair's blue to the +x side
vec3 envc(vec3 R,float wn){float e=R.z;vec3 c=mix(vec3(.10,.075,.085),vec3(.012,.018,.045),smoothstep(0.,.45,e));
 vec2 q=vec2(atan(R.x,R.y)*16.,e*26.);vec2 fq=fract(q);c+=vec3(.5,.36,.2)*wn*step(.86,h(floor(q)))*smoothstep(.2,.4,fq.x)*smoothstep(1.,.85,fq.x)*smoothstep(.25,.45,fq.y)*smoothstep(1.,.85,fq.y)*smoothstep(.02,.1,e)*smoothstep(.6,.3,e);
 c+=vec3(.02,.06,.26)*smoothstep(.3,1.,R.x)*smoothstep(.45,0.,abs(e-.12));
 return e>0.?c:vec3(.014,.016,.022)+vec3(.05,.034,.02)*smoothstep(-.5,0.,e);}`;
const hallPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec2 c;layout(location=3) in float d;
uniform mat4 vp;out vec3 w,n;out vec2 uv;flat out int k;void main(){w=a;n=b;uv=c;k=int(d+.5);gl_Position=vp*vec4(a,1.);}`,`
in vec3 w,n;in vec2 uv;flat in int k;uniform vec3 eye;uniform vec3 chars[7];uniform vec4 VB[NV];uniform sampler2D decor,refl;uniform float tm,mir;uniform vec2 res;out vec4 frag;
${LIGHTS}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return .5*vn(p)+.25*vn(p*2.1)+.125*vn(p*4.3)+.0625*vn(p*8.7);}
vec3 wood(vec2 p,vec3 c){float g=fbm(vec2(p.x*2.,p.y*36.));return c*(.6+.55*g+.09*sin(p.y*95.+g*9.));}
float panel(vec2 q,vec2 s){vec2 d=min(q-.075,s-.075-q);float e=min(d.x,d.y),bev=smoothstep(0.,.045,e);
 float tilt=d.x<d.y?(q.x<s.x*.5?.9:-.9):(q.y<s.y*.5?-1.:1.);return (1.-.55*smoothstep(.011,0.,abs(e)))*(1.+.17*step(0.,e)*(1.-bev)*tilt+.05*bev);}
vec3 pal(float i){int c=int(i+.5);return c==0?vec3(.07,.24,1.):c==1?vec3(1.,.1,.28):c==2?vec3(1.,.8,.52):c==3?vec3(.72,.86,1.):c==4?vec3(1.,.56,.14):c==5?vec3(1.,.09,.04):vec3(.1,1.,.45);}
void main(){
 if(mir>.5&&w.z<.004)discard;
 vec3 V=normalize(eye-w),N=normalize(n);if(dot(V,N)<0.)N=-N;
 float al=abs(N.x)>.5?w.y:w.x;vec3 base=vec3(.5);float gloss=0.,sh=24.,env=0.,wet=0.,rough=1.;vec3 emit=vec3(0.);
 if(k==39){vec3 d=normalize(w-eye);float e=d.z,az=atan(d.x,d.y);
  vec3 sky=mix(vec3(.105,.078,.088),vec3(.010,.016,.042),smoothstep(-.02,.42,e));sky+=vec3(.10,.06,.03)*exp(-max(e,0.)*9.);
  float cl=fbm(d.xy/(abs(e)+.18)*1.4+vec2(tm*.004,0.));sky+=vec3(.06,.042,.05)*smoothstep(.42,.8,cl)*smoothstep(.02,.3,e);
  sky+=vec3(.5,.55,.7)*step(.9985,h(floor(d.xy/(abs(e)+.4)*220.)))*smoothstep(.25,.6,e)*(1.-smoothstep(.4,.6,cl));
  float bx=az*40.,bid=floor(bx),bh=.012+.085*h(vec2(bid,7.))*h(vec2(floor(bx/5.),3.));
  if(e<bh&&e>-.02){vec2 wq=vec2(fract(bx)*5.,e*460.);float lit=step(.8,h(floor(wq)+bid*13.))*step(.3,fract(wq.x))*step(.35,fract(wq.y));sky=vec3(.012,.015,.024)+lit*vec3(.5,.36,.18)*.8;}
  frag=vec4(pow(1.-exp(-sky*1.5),vec3(.95)),1.);return;}
 if(k==31){vec2 p=w.xy;float g1=vn(p*70.),g2=fbm(p*1.3),g3=fbm(p*.21+3.);
  base=vec3(.050,.052,.058)*(.6+.55*g1)*(.72+.56*g2);base*=1.-.55*smoothstep(.014,0.,abs(fbm(p*.55+9.)-.5));
  float wear=.3+.7*smoothstep(.25,.65,fbm(p*3.+5.));bool mainst=abs(w.x)<5.5&&(w.y<59.||w.y>80.);vec3 white=vec3(.62,.62,.6)*(.6+.4*g1),yel=vec3(.62,.45,.06)*(.6+.4*g1);
  if(mainst){base=mix(base,yel,smoothstep(.065,.05,abs(abs(w.x)-.14))*wear);base=mix(base,white,smoothstep(.055,.04,abs(abs(w.x)-3.35))*wear*.85);
   base=mix(base,white,smoothstep(.05,.035,abs(fract(w.y/6.4+.42)-.5)*6.4)*step(3.35,abs(w.x))*step(abs(w.x),4.2)*wear*.85);}
  if(abs(w.x)>9.&&abs(w.y-70.)<1.)base=mix(base,yel,smoothstep(.065,.05,abs(abs(w.y-70.)-.14))*wear);
  if(abs(w.x)<5.3){float cw=max(step(60.3,w.y)*step(w.y,63.3),step(76.7,w.y)*step(w.y,79.7));base=mix(base,white,cw*step(.5,fract(w.x/1.2+.25))*wear);
   base=mix(base,white,step(58.9,w.y)*step(w.y,59.3)*step(0.,w.x)*wear);}
  // the valet bay outside the door: a white box on the road
  {vec2 b=abs(p-vec2(4.4,26.4))-vec2(1.02,2.05);float e=max(b.x,b.y);base=mix(base,white,smoothstep(.06,.045,abs(e))*wear*.8);}
  for(int i=0;i<3;i++){vec2 c=i==0?vec2(1.7,18.3):i==1?vec2(-2.2,37.):vec2(1.2,52.5);float d=length(p-c);if(d<.44){base=vec3(.05,.047,.045)*(.6+.5*step(.5,fract(d*11.)))*(.7+.3*step(.5,fract(atan(p.y-c.y,p.x-c.x)*2.546)));g3=.2;}
   base*=1.-.4*smoothstep(.06,0.,abs(d-.47));}
  float gut=smoothstep(3.7,5.3,abs(w.x))*step(abs(w.x),5.5);wet=smoothstep(.40,.56,g3*.95+.2*gut+.08*g2);rough=mix(1.,.1,wet);base*=mix(1.,.72,wet);gloss=1.;sh=90.;}
 else if(k==32){vec2 p=w.xy,q=p/vec2(.6,.9);q.x+=.5*floor(q.y);vec2 id=floor(q),f=fract(q);float e=min(min(f.x,1.-f.x)*.6,min(f.y,1.-f.y)*.9);
  base=vec3(.105,.105,.112)*(.78+.3*h(id))*(.72+.45*vn(p*55.))*(.5+.5*smoothstep(0.,.009,e));wet=smoothstep(.46,.66,fbm(p*.45+11.))*.8;rough=mix(1.6,.5,wet);base*=mix(1.,.7,wet);gloss=.7;sh=50.;}
 else if(k==33){base=vec3(.19,.19,.195)*(.7+.5*vn(vec2(w.y,w.x+w.z)*40.))*(.55+.45*smoothstep(0.,.012,abs(fract(w.y/1.4)-.5)*1.4));gloss=.35;sh=40.;}
 else if(k==34||k==56){vec2 q=abs(N.z)>.5?w.xy:vec2(al,w.z),cs=vec2(1.6,1.07),g=q/cs,id=floor(g),f=fract(g);float e=min(min(f.x,1.-f.x)*cs.x,min(f.y,1.-f.y)*cs.y);
  float vein=smoothstep(.035,0.,abs(fbm(q*1.2+id*3.7)-.5));base=vec3(.024,.025,.030)*(.75+.5*h(id))+vec3(.045,.046,.052)*vein*.6;
  if(k==34)base*=.3+.7*smoothstep(0.,.007,e);else base=vec3(.018,.018,.021)*(.8+.4*vn(q*30.));gloss=k==34?1.2:.5;sh=k==34?140.:40.;env=k==34?.9:.35;}
 else if(k==35||k==46){vec2 q=vec2(al,w.z);base=vec3(.008,.010,.016);gloss=1.3;sh=160.;env=1.;
  if(k==35){float gl=fbm(q*vec2(.9,.5)+3.);emit=vec3(.006,.022,.10)*smoothstep(.35,.75,gl)*(.6+.4*sin(tm*.7+q.x));
   vec2 c=fract(q*vec2(1.3,1.1))-.5;emit+=vec3(.9,.6,.3)*.5*smoothstep(.03,.0,length(c))*step(.72,h(floor(q*vec2(1.3,1.1))));}
  else emit=vec3(.012,.011,.01)*fbm(q*1.5);}
 else if(k==36){vec2 q=vec2(uv.x*1.06,(1.-uv.y)*2.92);float pn=panel(vec2(q.x,mod(q.y,1.46)),vec2(1.06,1.46));base=vec3(.016,.016,.019)*pn;
  vec2 st=fract(q/vec2(.265,.2433))-.5;float stud=smoothstep(.07,.05,length(st*vec2(.265,.2433))*10.)*step(.2,q.x)*step(q.x,.86);base=mix(base,vec3(.10,.085,.06),stud*.0);
  base=mix(base,vec3(.30,.22,.12),step(2.72,q.y)*step(q.y,2.9)*step(.03,q.x)*step(q.x,1.03));gloss=.22;sh=40.;env=.6;}
 else if(k==37){emit=pal(uv.x)*uv.y;base=vec3(0.);}
 else if(k==38||k==44){float seed=uv.x,sty=k==44?0.:uv.y;vec2 q=vec2(al,w.z);
  vec3 wallc=sty<.5?vec3(.15,.085,.065)*(.6+.6*fbm(q*vec2(1.5,7.)))*(.72+.28*step(.14,fract(w.z/.075)))*(.8+.2*step(.06,fract(al/.215+.5*floor(w.z/.075))))
   :sty<1.5?vec3(.022,.028,.04):sty<2.5?vec3(.15,.15,.16)*(.7+.45*fbm(q*.6)):vec3(.30,.27,.22)*(.7+.4*fbm(q*vec2(.8,2.5)))*(.8+.2*smoothstep(0.,.02,abs(fract(w.z/.52)-.5)*.52));
  wallc*=.55+.45*smoothstep(-.6,.2,fbm(vec2(al*.9,w.z*.12+seed))-.35);
  base=wallc;if(abs(N.z)>.5||k==44){if(k!=44)base=vec3(.02);}
  else{vec2 cs=sty<.5?vec2(3.1,3.5):sty<1.5?vec2(1.55,3.8):sty<2.5?vec2(4.4,3.4):vec2(2.9,3.6),ws=sty<.5?vec2(.46,.56):sty<1.5?vec2(.9,.7):sty<2.5?vec2(.86,.46):vec2(.42,.6);
   vec2 g=q/cs,id=floor(g),f=fract(g),c=(f-vec2(.5,.5))/ws;if(abs(c.x)<.5&&abs(c.y)<.5){vec2 u=c+.5;float r=h(id+seed*17.3),r2=h(id*1.7+seed*5.1+3.),fl=h(vec2(id.y,seed));
    float lit=step(r,sty>.5&&sty<1.5?(fl<.25?.6:.1):.2);vec3 tint=r2<.45?vec3(1.,.7,.36):r2<.8?vec3(1.,.88,.7):vec3(.62,.78,1.);
    float blind=smoothstep(.02,0.,u.y-(.45+.5*h(id+9.))),room=.5+.5*vn(vec2(u.x*3.+r*9.,u.y*2.5+r2*5.));
    emit=lit*tint*mix(room*.75,.95,blind)*(.55+.5*r2);float bar=sty<.5||sty>2.5?step(abs(u.x-.5),.025)+step(abs(u.y-.5),.02):0.;emit*=1.-.8*min(bar,1.);
    base=vec3(.012,.015,.022);gloss=1.;sh=90.;env=.8;}
   else if(sty<.5||sty>2.5){vec2 d2=abs(c)-.5;base*=.7+.3*smoothstep(0.,.08,max(d2.x*ws.x*cs.x,d2.y*ws.y*cs.y));}}}
 else if(k==40){vec2 q=vec2(al,w.z)/vec2(1.1,.42);q.x+=.5*floor(q.y);vec2 f=fract(q);float e=min(min(f.x,1.-f.x)*1.1,min(f.y,1.-f.y)*.42);
  base=vec3(.36,.325,.265)*(.74+.3*h(floor(q)))*(.8+.3*fbm(vec2(al,w.z)*4.))*(.45+.55*smoothstep(0.,.018,e));base*=.6+.4*smoothstep(0.,1.2,w.z);gloss=.1;}
 else if(k==42){base=vec3(.028,.030,.034);gloss=.7;sh=40.;env=.25;}
 else if(k==43){emit=vec3(1.,.64,.28)*3.2;base=vec3(0.);}
 else if(k==45){int c=int(uv.x+.5);vec2 q=abs(N.z)>.5?w.xy:vec2(al,w.z);
  vec3 b=c==0?vec3(.62,.6,.56)*(.85+.15*step(.02,min(fract(q.x/1.2),fract(q.y/1.2)))):c==1?wood(vec2(q.y,q.x*.4),vec3(.55,.33,.17))*(.8+.2*step(.012,fract(q.x/.9))):c==2?vec3(.75,.74,.72):c==3?vec3(.06,.06,.07):c==4?vec3(.42,.41,.4)*(.9+.1*step(.02,fract(q.y/1.4))):vec3(.5,.52,.56)*(.8+.3*fbm(q*2.));
  base=b;emit=b*uv.y*vec3(1.,.96,.9);gloss=c==0?.5:.1;}
 else if(k==48){base=vec3(.035,.05,.17)*(.7+.5*vn(vec2(al,w.z)*160.));gloss=.25;sh=12.;}
 else if(k==50){float i=uv.x,ph=mod(tm,26.);float on=uv.y<.5?(i<.5?step(13.,ph):i<1.5?step(10.,ph)*step(ph,13.):step(ph,10.)):(i<.5?step(ph,13.):i<1.5?step(23.,ph):step(13.,ph)*step(ph,23.));
  vec3 c=i<.5?vec3(1.,.07,.04):i<1.5?vec3(1.,.6,.08):vec3(.1,1.,.45);vec2 q=fract(uv*0.+vec2(al,w.z)*24.)-.5;emit=c*mix(.035,3.4,on)*(.75+.25*step(length(q),.4));base=vec3(0.);}
 else if(k==51){vec2 p=w.xy;float e=min(min(p.x-8.3,10.52-p.x),1.-abs(p.y-25.5));base=vec3(.014,.02,.06)*(.7+.6*vn(p*120.));base=mix(base,vec3(.16,.17,.2),smoothstep(.012,.004,abs(e-.08)));gloss=.05;}
 else if(k==52){vec3 q=w*9.;base=vec3(.02,.06,.028)*(.4+1.1*vn(q.xy+q.z*1.7)*vn(q.yz*1.3+3.));gloss=.12;}
 else if(k==53){base=vec3(.018,.04,.032)*(.85+.3*vn(vec2(al,w.z)*60.));gloss=.25;}
 else if(k==54){base=vec3(.2,.21,.23)*(.85+.3*vn(vec2(al*3.,w.z*90.)));gloss=1.1;sh=60.;env=.6;}
 else if(k==55){base=vec3(.5,.42,.1)*(.7+.4*vn(w.xy*30.+w.z*20.));gloss=.3;}
 else if(k==57){base=vec3(.20,.135,.07);gloss=1.2;sh=40.;env=.5;}
 else if(k==58||k==61){base=vec3(.03,.065,.05)*(.6+.5*fbm(vec2(al,w.z)*5.))*(.8+.2*step(.08,fract(al/.5)));gloss=.3;sh=30.;}
 else if(k==59){float hh=clamp(w.z/max(uv.y,1.),0.,1.);vec2 q=vec2(al,w.z);emit=vec3(1.,.27,.115)*mix(vec3(1.22,.95,.62),vec3(1.1,1.,.86),hh)*(.20+.95*exp(-w.z/26.)+.62*exp(-abs(w.z-uv.y*.45-5.)/17.)+.60*exp(-abs(w.z-uv.y*.8-4.)/13.))*(.86+.14*step(.1,fract(w.z/9.)))*(.9+.2*vn(q*.4));base=vec3(0.);}
 else if(k==60){emit=vec3(1.,.86,.62)*7.*step(.62,fract(uv.x*3.))*step(abs(uv.y-.5),.42);base=vec3(.01);if(emit.r<.1)discard;}
 else if(k==4){vec2 s=vec2(.46,.693),q=mod(vec2(uv.x*.92,(1.-uv.y)*2.08),s);base=vec3(.03,.075,.055)*(.9+.2*fbm(vec2(uv.y*3.,uv.x*30.)))*panel(q,s);gloss=.4;sh=50.;}
 else if(k==5){base=vec3(.62,.44,.16);gloss=1.1;sh=30.;env=.5;}
 else if(k==8){base=texture(decor,uv).rgb;gloss=.08;}
 else if(k==11){emit=texture(decor,uv).rgb*1.6;base=vec3(0.);}
 else if(k==13){base=wood(abs(N.z)>.5?w.xy:vec2(w.z,al),vec3(.3,.2,.11));gloss=.1;}
 else if(k==21){base=vec3(.40,.385,.36)*(.78+.3*fbm(vec2(al,w.z)*5.+w.xy*3.));gloss=.3;sh=50.;env=.12;}
 else if(k==29){base=vec3(.012,.012,.014);}
 else if(k==55||k==58){}
 if(k==61){float gr=step(.35,fract(w.x/.07))*step(.12,fract(w.y/.3));base=mix(vec3(.004),vec3(.05,.05,.055),gr);gloss=.6;}
 // grime where walls meet the ground; blob shadows under people and vehicles
 float ao=abs(N.z)<.5?.55+.45*smoothstep(0.,.9,w.z):1.;
 if(k==31||k==32||k==33||k==51||k==56){for(int i=0;i<7;i++){float d=length(w.xy-chars[i].xy);ao*=1.-.62*smoothstep(.5,.08,d)*step(abs(w.z-chars[i].z),.2);}
  for(int i=0;i<NV;i++){vec2 d=abs(w.xy-VB[i].xy)-VB[i].zw;float e=max(d.x,d.y);ao*=1.-.9*smoothstep(.28,-.3,e);}}
 vec3 sp;vec3 d=lights(w,N,V,sh,sp);vec3 amb=mix(vec3(.030,.028,.032),vec3(.040,.050,.085),N.z*.5+.5);
 vec3 col=base*(amb+d)*ao+sp*gloss*ao+emit;float fres=pow(1.-max(dot(V,N),0.),4.);
 if(env>0.)col+=envc(reflect(-V,N),k==35||k==46?.45:k==38?.6:0.)*env*(.06+.9*fres)*ao;
 if(k==31||k==32){
  // wet ground: the mirrored street, smeared toward the eye, sharp where water stands; then long streaks under each lamp
  vec2 sc=gl_FragCoord.xy/res,p=w.xy,rip=vec2(vn(p*11.)-.5,vn(p*11.+17.3)-.5)+.6*vec2(vn(p*43.)-.5,vn(p*43.+5.)-.5);vec3 rf=vec3(0.);float tw=0.;
  for(int i=0;i<7;i++){float t=(float(i)-3.)/3.,wg=1.-.55*abs(t);rf+=texture(refl,sc+rip*vec2(.010,.028)*rough+vec2(0.,t*.05*rough)).rgb*wg;tw+=wg;}
  rf/=tw;rf*=1.+2.2*dot(rf,rf);float fr=mix(.10,1.,pow(1.-max(dot(V,N),0.),2.6))*mix(.42,1.,wet)*(k==32?.45:1.);col+=rf*fr*(.4+.6*ao);
  vec3 T=normalize(vec3(V.xy,0.)+1e-5),Bt=vec3(-T.y,T.x,0.),Np=normalize(vec3(rip*.10*rough,1.));vec3 st=vec3(0.);
  for(int i=0;i<NL;i++){vec3 l=L[i].xyz-w;float r2=dot(l,l);l*=inversesqrt(r2);float a=L[i].w/(1.+r2*.5);vec3 H=normalize(l+V);float hn=max(dot(H,Np),1e-3),ht=dot(H,T),hb=dot(H,Bt);
   st+=LC[i].rgb*a*exp(-(ht*ht/.05+hb*hb/mix(.0035,.0009,wet))/(hn*hn));}
  col+=st*mix(.55,1.1,wet)*(k==32?.5:1.)*ao;}
 vec3 ge=k==59||k==60?mix(w,eye,.72):w;frag=vec4(grade(col,ge,eye),1.);}`);
/*#crowd.glsl.js*/
const charPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec4 b;layout(location=2) in vec2 c;layout(location=3) in uvec4 bi;layout(location=4) in vec4 bw;layout(location=5) in vec4 mt;
uniform mat4 vp,model;uniform vec4 B[126];out vec4 vk;out vec3 w,n,rest;out vec2 uv;flat out int k;
void main(){vec4 r0=vec4(0.),r1=vec4(0.),r2=vec4(0.);for(int i=0;i<4;i++){int j=int(bi[i])*3;r0+=bw[i]*B[j];r1+=bw[i]*B[j+1];r2+=bw[i]*B[j+2];}
 vec4 P=vec4(a,1.);vec3 p=vec3(dot(r0,P),dot(r1,P),dot(r2,P)),q=vec3(dot(r0.xyz,b.xyz),dot(r1.xyz,b.xyz),dot(r2.xyz,b.xyz));
 vec4 W=model*vec4(p,1.);w=W.xyz;n=mat3(model)*q;rest=a;uv=c;k=int(mt.x+.5);vk=mt/255.;gl_Position=vp*W;}`,`
in vec3 w,n,rest;in vec2 uv;flat in int k;uniform vec3 eye,sweater,hair,skin,trousers,shirt;uniform sampler2D atlas;out vec4 frag;${W_DECL}
${LIGHTS}
void main(){vec3 V=normalize(eye-w),N=normalize(n);if(dot(V,N)<0.)N=-N;vec3 base;float gloss=.04,sh=20.;
 if(k<=4){vec4 q=texture(atlas,uv);if(q.a<.4)discard;base=q.rgb;if(k==1)base*=skin;if(k==2){base*=hair;gloss=.22;sh=18.;}if(k==3){base*=.78;gloss=.25;}}
 else if(k==5)base=vec3(.62,.385,.25)*skin;
 else if(k==6)base=sweater*(.86+.14*sin(rest.x*820.));
 else if(k==7)base=shirt;else if(k==8)base=trousers;else if(k==9){base=mix(vec3(.018,.016,.016),vec3(.15,.08,.045),smoothstep(.15,.4,trousers.r));gloss=.14;sh=24.;}else if(k==10)base=vec3(.04,.035,.03);else {base=vec3(.6,.6,.62);gloss=.8;}
 ${W_MAT}vec3 sp;vec3 d=lights(w,N,V,sh,sp);${W_SPEC}float rim=pow(1.-max(dot(N,V),0.),3.);
 vec3 col=base*(vec3(.075,.085,.125)+d*.95)+sp*gloss+base*rim*(.25*d+vec3(.03,.04,.07));frag=vec4(grade(col,w,eye),1.);}`);
// parked vehicles: the race demo's vertex layout (position in 1/9000 m, colour and a material kind per vertex), lit by the street
const carPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=3) in vec4 mat;uniform mat4 vp,model;out vec3 w,n,c,o;flat out int k;
void main(){o=a/9000.;vec4 p=model*vec4(o,1.);w=p.xyz;n=mat3(model)*b;c=mat.rgb/255.;k=int(mat.a+.5);gl_Position=vp*p;}`,`
in vec3 w,n,c,o;flat in int k;uniform vec3 eye,tint;uniform float mir;uniform vec2 lit;out vec4 frag;
${LIGHTS}
// cars-shade: what the one car material (racekit/carmat.js) needs from Marlowe Street: its lamps, its street in the polish, its night air
#define CMG 2.6
#define CM_NL NL
vec3 cEnv(vec3 R,float r){return envc(R,1.)*1.6;}
vec3 cIrr(vec3 N){return mix(vec3(.028,.026,.03),vec3(.04,.05,.085),N.z*.5+.5)*CMG;}
vec3 cKey(int i,vec3 w,vec3 N,out vec3 Ld){vec3 l=L[i].xyz-w;float r2=max(dot(l,l),1e-6);Ld=l*inversesqrt(r2);return LC[i].rgb*L[i].w/(1.+r2*.5)*mix(1.,smoothstep(.2,.8,Ld.z),LC[i].w)*CMG;}
${CARMAT_CORE}
void main(){if(mir>.5&&w.z<.004)discard;vec3 V=normalize(eye-w),N=normalize(n+vec3(1e-6));if(dot(V,N)<0.)N=-N;vec3 R=reflect(-V,N);float fres=pow(1.-max(dot(N,V),0.),4.);
 vec3 col;float alpha=1.;
 if(k<=7){if(k==5)alpha=.62+.36*fres;bool me=k==4&&c.r>2.5*c.g&&c.b>1.6*c.g&&c.r<.6;   // cars-shade: the one car material
  col=cmSurface(k,k==4&&!me?c*tint:c,N,V,w,o,me?1.:0.,k==7?lit.x:lit.y,0.,k==5?1.:cmAO(o,N.z,vec4(1.106,-1.165,.318,.7),k),alpha);}
 else{vec3 base=c;float gloss=.05,sh=30.;if(k==8||k==9||k==15){gloss=.12;base=c*.8;}else if(k>9)base=c*.4;
  vec3 sp;vec3 d=lights(w,N,V,sh,sp);vec3 amb=mix(vec3(.028,.026,.03),vec3(.04,.05,.085),N.z*.5+.5);float under=.35+.65*smoothstep(.02,.4,w.z);col=base*(amb+d)*under+sp*gloss;}
 frag=vec4(grade(col,w,eye),alpha);}`);
const glowPr=program(`layout(location=0) in vec2 a;uniform mat4 vp;uniform vec3 pos,rt,upv;uniform float size;out vec2 q;void main(){q=a;gl_Position=vp*vec4(pos+(rt*a.x+upv*a.y)*size,1.);}`,
`in vec2 q;uniform vec3 colr;uniform float soft;out vec4 frag;void main(){float d=length(q),s=smoothstep(1.,0.,d);frag=vec4(colr*mix((.5*exp(-d*d*5.)+.16*exp(-d*2.2))*smoothstep(1.,.6,d),s*s,soft),1.);}`);
const glowVao=gl.createVertexArray();gl.bindVertexArray(glowVao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);

// ---------- hero mesh and animation ----------
const b64=s=>{if(typeof s!=='string')return s;const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return a};
const info=DATA.info,bin=b64(DATA.bin),ANIM=new Float32Array(b64(DATA.anim).buffer),NB=info.bones,FS=NB*12;
const heroVao=gl.createVertexArray();gl.bindVertexArray(heroVao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,bin.subarray(0,info.verts*32),gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,32,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.BYTE,true,32,12);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,2,gl.UNSIGNED_SHORT,true,32,16);
gl.enableVertexAttribArray(3);gl.vertexAttribIPointer(3,4,gl.UNSIGNED_BYTE,32,20);gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,4,gl.UNSIGNED_BYTE,true,32,24);gl.enableVertexAttribArray(5);gl.vertexAttribPointer(5,4,gl.UNSIGNED_BYTE,false,32,28);
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(bin.slice(info.verts*32).buffer),gl.STATIC_DRAW);gl.bindVertexArray(null);
// vehicle meshes: one vertex array each, opaque triangles first and the glass after them
const vbin=b64(DATA.veh.bin),MESH={};
for(const [name,m] of Object.entries(DATA.veh.meshes)){const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,vbin.subarray(m.v[0],m.v[0]+18*m.v[1]),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.SHORT,false,18,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.BYTE,true,18,6);gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,4,gl.UNSIGNED_BYTE,false,18,14);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,vbin.subarray(m.i[0],m.i[0]+4*(m.i[1]+m.i[2])),gl.STATIC_DRAW);gl.bindVertexArray(null);MESH[name]={vao,n:m.i[1],g:m.i[2]}}
for(const v of VEH){const c=cos(v.h),s=sin(v.h),cl=cos(v.lean),sl=sin(v.lean);v.model=new Float32Array([c*cl,-s*cl,sl,0, s,c,0,0, -c*sl,s*sl,cl,0, v.x,v.y,0,1])}
const VBv=new Float32Array(VEH.flatMap(v=>[v.x,v.y,v.sx,v.sy]));
const pose=new Float32Array(FS);
function sample(name,ph,wt){if(wt<=0)return;const [s,N]=info.clips[name],f=(ph%1+1)%1*N,i=floor(f)%N,j=(i+1)%N,t=f-floor(f),a=(s+i)*FS,b=(s+j)*FS;for(let k=0;k<FS;k++)pose[k]+=wt*(ANIM[a+k]*(1-t)+ANIM[b+k]*t)}
const WALK=1.35,RUN=4.0,DW=info.dist.walk*SC,DR=info.dist.run*SC,ease=(k,dt)=>1-exp(-k*dt);
/*#crowd.js*/
/*#npcstep.js*/
/*#steer.js*/
function makeChar(x,y,h,look_){return {x,y,z:floorZ(x,y),h,v:0,vx:0,vy:0,roll:0,pit:0,w:[1,0,0],ph:random(),idle:random(),clip:'idle',...womanLook(look_)}}
// idle, walk and jog are mixed by speed; the stride is tied to the distance covered, so feet do not slide
// motion-npc-clubs: the crowd (not Eli) steps with NPC.step (../people/npcstep.js): phase by distance only, fades on every clip change, own rates, heads to c.heed
function animate(c,dt){if(isW(c)&&c!==player)return NPC.step(c,dt);const v=c.v,wr=clamp((v-WALK)/(RUN-WALK),0,1),ww=v<WALK?clamp(v/(WALK*.55),0,1):1-wr,T=[1-ww-wr,ww,wr],e=ease(10,dt);
 c.ph+=dt*max(v,.35)/(isW(c)?strideW(wr,c):mix(DW,DR,wr));c.idle+=dt/durOf(c);for(let i=0;i<3;i++)c.w[i]+=(T[i]-c.w[i])*e}
// The library's idle is a fighter's crouch. Someone waiting on a pavement stands up straight: trunk and legs as the model was built, arms hanging as they do
// in the middle of the walk cycle (taken relative to the chest, bone 2; the arms are bones 5 to 12). A little of the idle is mixed in so he breathes.
const STAND=(()=>{const [s,N]=info.clips.walk,m=new Float32Array(FS),o=new Float32Array(FS);for(let i=0;i<N;i++)for(let k=0;k<FS;k++)m[k]+=ANIM[(s+i)*FS+k]/N;
 for(let b=0;b<NB;b++){if(b<5||b>12){o[b*12]=o[b*12+5]=o[b*12+10]=1;continue}
  const C=m.subarray(24,36),A=m.subarray(b*12,b*12+12);for(let r=0;r<3;r++){const q=[C[r],C[4+r],C[8+r]];for(let c=0;c<4;c++)o[b*12+r*4+c]=q[0]*(A[c]-(c===3?C[3]:0))+q[1]*(A[4+c]-(c===3?C[7]:0))+q[2]*(A[8+c]-(c===3?C[11]:0))}}
 return o})();
function setPose(c){if(isW(c))return c===player?setPoseW(c):NPC.pose(c);pose.fill(0);const s=c.w[0]+c.w[1]+c.w[2],st=c.clip==='idle'?.86:c.clip==='talk'?.6:0,wi=c.w[0]/s;sample(c.clip,c.idle,wi*(1-st));if(st)for(let k=0;k<FS;k++)pose[k]+=wi*st*STAND[k];sample('walk',c.ph,c.w[1]/s);sample('run',c.ph,c.w[2]/s);if(CAR&&c===player)CAR.pose(pose,ANIM)}
// Eli as he left the dorm; the other men are the same model in a dark coat, the women are the second model (women.js, media/f.*)
const LOOKS=[{sweater:[.035,.05,.115],hair:[1,1,1],skin:[1,1,1],trousers:[.60,.52,.37],shirt:[.50,.62,.86]},
 {sweater:[.012,.012,.015],hair:[.35,.33,.36],skin:[.72,.66,.62],trousers:[.014,.014,.017],shirt:[.9,.9,.92]},
 {sweater:[.05,.045,.04],hair:[2.2,1.8,1.2],skin:[1.05,1.02,1.02],trousers:[.05,.05,.06],shirt:[.55,.1,.14]},
 {sweater:[.03,.04,.07],hair:[.5,.45,.45],skin:[.86,.8,.76],trousers:[.11,.12,.15],shirt:[.84,.84,.86]},
 {sweater:[.085,.07,.05],hair:[1.6,.9,.6],skin:[1.08,1.04,1.05],trousers:[.03,.03,.035],shirt:[.2,.22,.3]},
 {sweater:[.02,.03,.028],hair:[.7,.62,.55],skin:[.92,.88,.86],trousers:[.09,.085,.08],shirt:[.75,.7,.55]},
 {sweater:[.014,.014,.018],hair:[.4,.4,.44],skin:[.8,.74,.7],trousers:[.016,.016,.02],shirt:[.92,.92,.94]}];
const player=makeChar(START.x,START.y,START.h,LOOKS[0]);
// the doorman, two talking by the town car, its driver waiting, someone outside the hotel, and one walker on each pavement
// the men come from the crowd (crowd.js, media/m.*); the hero's tints only stand in if it is missing
const man=(name,l)=>M_INFO?M_INFO.looks[name]:LOOKS[l];
const npcs=[{...makeChar(9.55,DY+1.75,-1.9,man('doorman',1)),still:1,clip:'stand'},{...makeChar(8.25,29.75,.75,man('charcoal_blazer',2)),still:1,clip:'talk'},{...makeChar(8.85,30.5,.75+PI,man('slate_knit',3)),still:1},
 {...makeChar(6.55,33.2,-2.6,man('valet',6)),still:1,clip:'stand'},{...makeChar(-8.95,19.0,1.2,man('navy_blazer',5)),still:1},
 {...makeChar(7.35,44,PI,W_INFO?W_INFO.looks.halter_charcoal:LOOKS[4]),a:5,b:58,dir:-1,lane:7.35,lo:6.9,hi:7.9,wait:0},{...makeChar(-7.5,12,0,man('brown_blazer',3)),a:5,b:58,dir:1,lane:-7.5,lo:-8.4,hi:-6.9,wait:0}];
// the roped line: Marina first, looking toward the doorman, and someone she does not know talking behind her
if(W_INFO)npcs.push({...makeChar(9.08,23.62,.35,W_INFO.looks.marina),still:1,clip:'stand',who:'Marina'},{...makeChar(9.0,22.55,.12,W_INFO.looks.midnight),still:1,clip:'talk'});
const aria=outbound&&makeChar(6.85,18.08,.2,W_INFO.looks.aria);
if(aria){
 // Marina has got in by the time Aria comes out.
 npcs.splice(-2,1);
 npcs.push(Object.assign(aria,{still:1,clip:'stand'}));
}
const chars=[player,...npcs];
// getting out of the 911 is ../entercar's work: its mesh with a door that opens, its clip, its cameras. Without it the scene simply starts with him standing there
let CAR=null;
if(DATA.ecar&&window.EnterCar){CAR=EnterCar({...CARPOS,data:DATA.ecar,clips:info.clips,stay:1,missionHandoff:outbound,onSeated:()=>{if(outbound&&inRun())S13().goal()},on:n=>carSound(n),onOut:p=>{camX=p.x;camY=p.y;camYaw=p.h;camPitch=.1;camD=2.2;lastLook=-9;state='play'}});
 CAR.mesh(gl,b64(DATA.car));glows.push(...CAR.glows);for(const l of CAR.lights){l.sp=0;lamps.push(l)}}

// ---------- painted signs ----------
function art(){const c=document.createElement('canvas');c.width=c.height=2048;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,2048,2048);
 const at=(r,f)=>{const X=r[0]*2048,Y=r[1]*2048,w=(r[2]-r[0])*2048,h=(r[3]-r[1])*2048;x.save();x.translate(X,Y);x.beginPath();x.rect(0,0,w,h);x.clip();f(w,h);x.restore()};
 x.textAlign='center';x.textBaseline='middle';
 const sans=(px,w='300')=>x.font=w+' '+px+'px "Helvetica Neue",Helvetica,Arial,sans-serif',serif=(px,w='bold')=>x.font=w+' '+px+'px Georgia,"Times New Roman",serif';
 // letters set wide apart, centred on cx
 const spaced=(s,cx,cy,gap)=>{const ws=[...s].map(ch=>x.measureText(ch).width),tot=ws.reduce((a,b)=>a+b,0)+gap*(s.length-1);let px=cx-tot/2;[...s].forEach((ch,i)=>{x.fillText(ch,px+ws[i]/2,cy);px+=ws[i]+gap})};
 at(TX.sign,(w,h)=>{x.fillStyle='#010206';x.fillRect(0,0,w,h);sans(92,'200');for(const [b,col,a] of [[46,'#0a3cff',.9],[22,'#1f5bff',1],[8,'#5f8cff',1]]){x.shadowColor=col;x.shadowBlur=b;x.globalAlpha=a;x.fillStyle=col;spaced('ALTAIR',w/2+4,h/2+4,58)}
  x.shadowBlur=0;x.globalAlpha=1;x.fillStyle='#cfe0ff';spaced('ALTAIR',w/2+4,h/2+4,58);
  // the star the place is named for, a four-point glint before the name
  x.fillStyle='#9fc0ff';x.shadowColor='#1f5bff';x.shadowBlur=18;for(const cx of [92,w-84]){x.beginPath();x.moveTo(cx,h/2-30);x.quadraticCurveTo(cx+3,h/2-3,cx+22,h/2);x.quadraticCurveTo(cx+3,h/2+3,cx,h/2+30);x.quadraticCurveTo(cx-3,h/2+3,cx-22,h/2);x.quadraticCurveTo(cx-3,h/2-3,cx,h/2-30);x.fill()}x.shadowBlur=0});
 at(TX.fascia,(w,h)=>{x.fillStyle='#06140f';x.fillRect(0,0,w,h);x.strokeStyle='#8a6a2a';x.lineWidth=3;x.strokeRect(10,10,w-20,h-20);const g=x.createLinearGradient(0,30,0,100);g.addColorStop(0,'#e2c577');g.addColorStop(1,'#8f6d28');x.fillStyle=g;serif(64,'normal');spaced('ORIEL & VANE',w/2,h/2+4,14)});
 at(TX.window,(w,h)=>{let g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#fff1d2');g.addColorStop(.75,'#e6c796');g.addColorStop(1,'#b08a58');x.fillStyle=g;x.fillRect(0,0,w,h);
  g=x.createRadialGradient(w/2,h*.2,20,w/2,h*.4,w*.6);g.addColorStop(0,'rgba(255,250,235,.9)');g.addColorStop(1,'rgba(120,80,40,.55)');x.fillStyle=g;x.fillRect(0,0,w,h);
  // a draped backdrop, then three dressed forms on stands
  for(let i=0;i<26;i++){x.fillStyle=i%2?'rgba(90,60,30,.10)':'rgba(255,255,255,.10)';x.fillRect(i*w/26,0,w/52,h*.86)}x.fillStyle='#7c5a36';x.fillRect(0,h*.86,w,h*.14);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(0,h*.86,w,6);
  const form=(cx,col,dress)=>{x.fillStyle=col;x.beginPath();x.ellipse(cx,h*.17,17,23,0,0,7);x.fill();x.fillRect(cx-6,h*.2,12,22);x.beginPath();
   if(dress){x.moveTo(cx-50,h*.26);x.lineTo(cx+50,h*.26);x.lineTo(cx+34,h*.46);x.lineTo(cx+86,h*.84);x.lineTo(cx-86,h*.84);x.lineTo(cx-34,h*.46)}else{x.moveTo(cx-62,h*.26);x.lineTo(cx+62,h*.26);x.lineTo(cx+56,h*.6);x.lineTo(cx+44,h*.6);x.lineTo(cx+40,h*.84);x.lineTo(cx-40,h*.84);x.lineTo(cx-44,h*.6);x.lineTo(cx-56,h*.6)}
   x.closePath();x.fill();x.fillStyle='rgba(255,255,255,.12)';x.fillRect(cx-3,h*.26,6,h*.56);x.fillStyle='#3a2a18';x.fillRect(cx-4,h*.84,8,h*.05);x.fillRect(cx-40,h*.885,80,7)};
  form(w*.2,'#131a2e',1);form(w*.5,'#1c1c20',0);form(w*.8,'#5a1220',1);
  x.fillStyle='rgba(60,35,10,.35)';for(const cx of [w*.2,w*.5,w*.8]){x.beginPath();x.ellipse(cx,h*.9,95,12,0,0,7);x.fill()}});
 at(TX.hotel,(w,h)=>{x.fillStyle='#070308';x.fillRect(0,0,w,h);x.strokeStyle='#ff2a55';x.lineWidth=5;x.shadowColor='#ff1746';x.shadowBlur=22;x.strokeRect(16,16,w-32,h-32);sans(150,'bold');
  [...'HOTEL'].forEach((ch,i)=>{for(const col of ['#ff1746','#ff5a7a','#ffd0d8']){x.fillStyle=col;x.shadowBlur=col==='#ffd0d8'?4:30;x.fillText(ch,w/2,150+i*182)}});x.shadowBlur=0});
 at(TX.cassian,(w,h)=>{x.fillStyle='#0b0808';x.fillRect(0,0,w,h);serif(60,'normal');x.shadowColor='#ffb45a';x.shadowBlur=16;x.fillStyle='#ffd9a0';spaced('CASSIAN',w/2,h/2+3,34);x.shadowBlur=0});
 for(const [r,s] of [[TX.marlowe,'MARLOWE  ST'],[TX.front,'FRONT  ST']])at(r,(w,h)=>{x.fillStyle='#0c3b22';x.fillRect(0,0,w,h);x.strokeStyle='#cfd8cf';x.lineWidth=4;x.strokeRect(5,5,w-10,h-10);x.fillStyle='#dfe8df';sans(52,'bold');x.fillText(s,w/2,h/2+3)});
 at(TX.plaque,(w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#3a3d44');g.addColorStop(1,'#1c1e22');x.fillStyle=g;x.fillRect(0,0,w,h);x.strokeStyle='#8f96a3';x.lineWidth=3;x.strokeRect(6,6,w-12,h-12);x.fillStyle='#c5ccd8';sans(44,'300');spaced('ALTAIR',w/2,46,22);sans(21,'300');spaced('MEMBERS AND GUESTS',w/2,94,6)});
 at(TX.num,(w,h)=>{x.fillStyle='#07080a';x.fillRect(0,0,w,h);x.fillStyle='#aab2c0';serif(84,'normal');x.fillText('13',w/2,h/2+4)});
 for(const [r,s,sub] of [[TX.exchange,'MARLOWE EXCHANGE',''],[TX.savings,'PORT AURELIA SAVINGS','']])at(r,(w,h)=>{x.fillStyle=r===TX.exchange?'#5d5a55':'#57503f';x.fillRect(0,0,w,h);x.fillStyle='rgba(0,0,0,.5)';serif(62,'normal');spaced(s,w/2+3,h/2+7,r===TX.exchange?18:10);x.fillStyle=r===TX.exchange?'#d6d8dc':'#caa85a';spaced(s,w/2,h/2+3,r===TX.exchange?18:10)});
 at(TX.painting,(w,h)=>{x.fillStyle='#17110c';x.fillRect(0,0,w,h);x.fillStyle='#efe6d2';x.fillRect(22,22,w-44,h-44);const cols=['#12306a','#b3261e','#e0a020','#1b1b1b','#dcd2bc'];for(let i=0;i<9;i++){x.fillStyle=cols[i%5];x.globalAlpha=.9;x.beginPath();x.ellipse(60+(i*83)%(w-120),70+(i*131)%(h-140),30+(i*37)%70,20+(i*53)%60,i,0,7);x.fill()}x.globalAlpha=1;x.strokeStyle='#1b1b1b';x.lineWidth=7;x.beginPath();x.moveTo(40,h-70);x.bezierCurveTo(140,60,240,h-40,w-40,80);x.stroke()});
 at(TX.posters,(w,h)=>{x.fillStyle='#2a1c16';x.fillRect(0,0,w,h);const P=(px,py,pw,ph,bg,fg,t1,t2,rot)=>{x.save();x.translate(px,py);x.rotate(rot);x.fillStyle=bg;x.fillRect(0,0,pw,ph);x.fillStyle=fg;sans(pw*.17,'bold');x.fillText(t1,pw/2,ph*.3);sans(pw*.085,'bold');x.fillText(t2,pw/2,ph*.52);for(let i=0;i<4;i++)x.fillRect(pw*.15,ph*(.64+i*.07),pw*(.7-.1*i),4);x.restore()};
  P(14,20,230,330,'#d8cfae','#111','NOVA','THE VELVET HOUR · SAT',-.02);P(262,30,236,320,'#101a3a','#e9d36b','ECLIPSE','ALL NIGHT · PIER 9',.03);x.fillStyle='rgba(20,12,8,.35)';for(let i=0;i<500;i++)x.fillRect((i*7919)%w,(i*104729)%h,3+(i%5),2)});
 at(TX.closed,(w,h)=>{x.fillStyle='#efe8d6';x.fillRect(0,0,w,h);x.strokeStyle='#5a1220';x.lineWidth=6;x.strokeRect(8,8,w-16,h-16);x.fillStyle='#5a1220';serif(44);x.fillText('CLOSED',w/2,h/2+3)});
 at(TX.valet,(w,h)=>{x.fillStyle='#05060a';x.fillRect(0,0,w,h);x.strokeStyle='#8f96a3';x.lineWidth=3;x.strokeRect(8,8,w-16,h-16);x.fillStyle='#c5ccd8';sans(46,'300');spaced('VALET',w/2,h*.4,8);x.fillStyle='#5f8cff';x.fillRect(w*.3,h*.6,w*.4,3)});
 at(TX.lobby,(w,h)=>{let g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#ffcf8a');g.addColorStop(.6,'#c98a45');g.addColorStop(1,'#5a3418');x.fillStyle=g;x.fillRect(0,0,w,h);
  x.fillStyle='rgba(60,25,8,.6)';x.fillRect(0,h*.72,w,h*.28);x.fillStyle='#7a1420';x.fillRect(w*.3,h*.72,w*.4,h*.28);x.fillStyle='rgba(255,230,170,.9)';for(const cx of [w*.2,w*.5,w*.8]){x.beginPath();x.ellipse(cx,h*.16,26,34,0,0,7);x.fill()}
  x.fillStyle='rgba(50,22,8,.75)';x.fillRect(w*.08,h*.4,w*.2,h*.32);x.fillRect(w*.7,h*.46,w*.24,h*.26);x.fillStyle='rgba(12,5,2,.5)';x.fillRect(0,0,w,h);});
 at(TX.nopark,(w,h)=>{x.fillStyle='#e9e9e4';x.fillRect(0,0,w,h);x.strokeStyle='#a8201a';x.lineWidth=8;x.strokeRect(8,8,w-16,h-16);x.fillStyle='#a8201a';sans(40,'bold');x.fillText('NO',w/2,48);x.fillText('PARKING',w/2,92);x.fillStyle='#111';sans(26,'bold');x.fillText('VALET',w/2,150);x.fillText('ZONE',w/2,182);sans(20,'bold');x.fillText('9PM – 4AM',w/2,224)});
 for(const [r,s] of [[TX.gallery,'GALERIE NOCTURNE'],[TX.tailor,'H. ABELARD · TAILOR']])at(r,(w,h)=>{x.fillStyle='#4a4436';x.fillRect(0,0,w,h);x.fillStyle='#16130e';serif(40,'normal');spaced(s,w/2,h/2+3,r===TX.gallery?8:5)});
 at(TX.suit,(w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#3a3024');g.addColorStop(1,'#120e0a');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#0c0c10';x.beginPath();x.moveTo(w*.22,h*.2);x.lineTo(w*.78,h*.2);x.lineTo(w*.74,h*.62);x.lineTo(w*.62,h*.62);x.lineTo(w*.6,h*.95);x.lineTo(w*.4,h*.95);x.lineTo(w*.38,h*.62);x.lineTo(w*.26,h*.62);x.fill();x.fillStyle='#d8d2c4';x.beginPath();x.moveTo(w*.44,h*.2);x.lineTo(w*.56,h*.2);x.lineTo(w*.5,h*.38);x.fill();x.fillStyle='#5a1220';x.fillRect(w*.485,h*.24,w*.03,h*.14);x.fillStyle='#2a2118';x.beginPath();x.ellipse(w*.5,h*.12,22,28,0,0,7);x.fill()});
 return c}
const tex=(im,rep)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,8);return t};
let atlasTex,decorTex;
// the mirrored street is drawn into this at half size and read back by the wet ground
let rfb=null,rtex=null,rw=0,rh=0;
function mirrorTarget(w,h){if(rw===w&&rh===h)return;rw=w;rh=h;if(!rfb){rfb=gl.createFramebuffer();rtex=gl.createTexture();rfb.depth=gl.createRenderbuffer()}
 gl.bindTexture(gl.TEXTURE_2D,rtex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
 gl.bindRenderbuffer(gl.RENDERBUFFER,rfb.depth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);gl.bindFramebuffer(gl.FRAMEBUFFER,rfb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,rtex,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rfb.depth);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}

// ---------- camera, input, game ----------
// scene hand-off: #next=<relative url> fades out and goes there when the player enters; #from=<scene> skips the title card
const hashArg=(()=>{const o={};for(const kv of location.hash.slice(1).split('&')){const i=kv.indexOf('=');if(i>0)try{o[kv.slice(0,i)]=decodeURIComponent(kv.slice(i+1))}catch(e){}}return o})();
// a chain such as #next=b.html#next=c.html passes the rest on: everything after the first next= counts, up to an &
const nextUrl=hashArg.next&&!/^\s*([a-z][a-z0-9+.-]*:|[\\/]{2})/i.test(hashArg.next)?hashArg.next:'';
// the mission layer (../systems), when the page is played as a step of the run
const S13=()=>testing?null:window.Sign13,inRun=()=>{const S=S13();return !!S&&S.mission.here};let texted=false;
const keys={};let camYaw=START.h,camPitch=.1,dragging=false,state='intro',clock=0,free=null,sim=null,lastLook=-9,camD=2.9,camX=START.x,camY=START.y,camZ=0,fovK=0,used=0;
addEventListener('keydown',e=>{keys[e.code]=1;if(e.code==='KeyR'&&state==='done')opening();if(state==='opening'&&openT>.4&&['KeyE','Space','Enter'].includes(e.code)){skipOpening();used=1}if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault()});addEventListener('keyup',e=>keys[e.code]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
const lookBy=(dx,dy,s)=>{camYaw+=dx*s;camPitch=clamp(camPitch+dy*s*.8,-.45,.65);lastLook=clock};
cv.addEventListener('pointerdown',e=>{dragging=true;if(state==='play'&&e.pointerType==='mouse'&&cv.requestPointerLock){const p=cv.requestPointerLock();p&&p.catch&&p.catch(()=>{})}});addEventListener('pointerup',()=>dragging=false);
addEventListener('pointermove',e=>{const lock=document.pointerLockElement===cv;if(lock||dragging)lookBy(e.movementX,e.movementY,lock?.0026:.005)});
const $=id=>document.getElementById(id);
function reset(){Object.assign(player,{x:START.x,y:START.y,z:0,h:START.h,v:0,vx:0,vy:0});camZ=0;camYaw=START.h;camPitch=.1;camX=player.x;camY=player.y;state='play';lastLook=-9;used=0;$('end').style.opacity=0;$('fade').style.opacity=0}
// the opening: the car has just pulled in, engine idling and lamps on; he switches off and gets out. E, Space or Enter skips it
let openT=0;
function opening(){reset();
 if(outbound){
  camX=player.x=10.1;camY=player.y=DY;camYaw=player.h=-2.02;
  player.z=camZ=KH;camD=1.2;
  $('prompt').lastChild.textContent='Get in the Porsche';
  return;
 }
 if(!CAR)return;CAR.sit(player);state='opening';openT=0;$('prompt').style.opacity=0;$('goal').textContent='';
 const S=S13();if(S&&S.cutscene){csEnd('open');CS.open=S.cutscene.begin({label:'out of the 911',skip(){if(state==='opening')skipOpening()}})}}
function skipOpening(){CAR.reset(player);reset()}
// the car scenes are cutscenes (Sign13.cutscene): Esc, X or the pad's B skips getting out (he stands beside the car, free) and getting in (he sits, and the next step comes)
const CS={open:null,board:null},csEnd=k=>{const c=CS[k];if(c){CS[k]=null;c.end()}};
function csTick(){if(CS.open&&!(state==='opening'))csEnd('open');if(CS.board&&CAR&&CAR.prompt())csEnd('board')}
// through the doors: fade, then on to the next scene if one was named, otherwise this scene's own end card
function enter(){state='leaving';const S=snd();if(S){if(inRun()){const m=S.music.state();if(m.cue==='altair'&&m.section==='loop')S13().flag('music.bar',(m.bar+2)%64)}   // the club goes on from the same place in the tune
 S.door('open',{heavy:true});S.music.openness(.85,.5);S.vehicle.level(0,.2)}$('prompt').style.opacity=0;$('fade').style.opacity=1;if(document.exitPointerLock)document.exitPointerLock();setTimeout(()=>{if(inRun()&&S13().goal())return;if(nextUrl)location.href=nextUrl;else{state='done';$('end').style.opacity=1}},testing?0:inRun()?500:1300)}
// ---------- sound: ../audio/sound13.js, silent if it is not packed in ----------
// the lounge is heard through its wall: a low thump across the road that comes up and clears a little toward the doors
const snd=()=>testing?null:window.Sound13;let sndOn=0,eng=0,musL=-1;
function sound(p,dt){const S=snd();if(!S||state==='intro')return;if(!sndOn){sndOn=1;S.scene('altair-street',{fade:1.5})}
 if(state==='opening'&&openT<1.9){if(!eng){eng=1;S.vehicle.use('flat6')}S.vehicle.level(.7);S.vehicle.update({rpm:900+40*sin(clock*5),throttle:0,load:0,gear:0,speed:0,slip:0,wet:0})}else if(eng){eng=0;S.vehicle.update({rpm:0,throttle:0});S.vehicle.level(0,.12)}
 if(state==='leaving'||state==='done')return;
 const d=hypot(p.x-DOOR[0],p.y-DOOR[1]),near=clamp(1-d/11,0,1);S.music.openness(.34*near*near,.25);
 const lv=mix(.45,1,clamp(1-(d-5)/16,0,1)),I=S.instance;if(I&&I.musicIn&&abs(lv-musL)>.01){musL=lv;I.musicIn.gain.setTargetAtTime(lv,S.ctx.currentTime,.3)}}
function carSound(n){const S=snd();if(!S)return;if(n==='open')S.door('open',{gain:.8});else if(n==='slam')S.door('close',{gain:1})}
const angd=(a,b)=>{let d=(a-b)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};
// walls stop only the part of a step that goes into them, so he slides along; furniture and people push him out the nearest side
const clear=(x,y)=>inA(x,y)&&!BOXES.some(b=>x>b[0]&&x<b[2]&&y>b[1]&&y<b[3]);
function collide(c,ox,oy){if(!inA(c.x,c.y)){if(inA(c.x,oy)){c.y=oy;c.vy=0}else if(inA(ox,c.y)){c.x=ox;c.vx=0}else{c.x=ox;c.y=oy;c.vx=c.vy=0}}
 for(const [x0,y0,x1,y1] of BOXES)if(c.x>x0&&c.x<x1&&c.y>y0&&c.y<y1){const e=[c.x-x0,x1-c.x,c.y-y0,y1-c.y],i=e.indexOf(min(...e));if(i===0){c.x=x0;c.vx=min(c.vx,0)}else if(i===1){c.x=x1;c.vx=max(c.vx,0)}else if(i===2){c.y=y0;c.vy=min(c.vy,0)}else{c.y=y1;c.vy=max(c.vy,0)}}
 const bx=c.x,by=c.y,near=(x,y)=>min(...npcs.map(n=>hypot(x-n.x,y-n.y)));
 for(const n of npcs){const dx=c.x-n.x,dy=c.y-n.y,d=hypot(dx,dy);if(d<.5&&d>1e-4){const k=(.5-d)/d;c.x+=dx*k;c.y+=dy*k;const vn=(c.vx*dx+c.vy*dy)/d;if(vn<0){c.vx-=vn*dx/d;c.vy-=vn*dy/d}}}
 // a person may have pushed him through a wall or into a car: then he stays where he was (or goes on, if that takes him away from the person), and is never left outside
 if(!clear(c.x,c.y)){if(clear(bx,by)&&near(bx,by)>near(ox,oy)){c.x=bx;c.y=by;return}if(clear(ox,oy)){c.x=ox;c.y=oy}else if(!inA(c.x,c.y)){let q=null,l=99;for(const a of AREAS){const x=clamp(c.x,a[0],a[2]),y=clamp(c.y,a[1],a[3]),e=hypot(x-c.x,y-c.y);if(e<l){l=e;q=[x,y]}}[c.x,c.y]=q}c.vx=c.vy=0}}
function pad(){const g=navigator.getGamepads&&[...navigator.getGamepads()].find(p=>p&&p.connected);if(!g)return null;const dz=v=>abs(v||0)<.15?0:v,b=i=>g.buttons[i]&&g.buttons[i].pressed;
 return {f:-dz(g.axes[1]),r:dz(g.axes[0]),lx:dz(g.axes[2]),ly:dz(g.axes[3]),run:!!(b(1)||b(7)||b(10)),use:!!b(0)}}
// fun-walks: on foot he runs unless Shift (or the pad's run button) is held, which walks. The stealth steps (a sneak past faculty) keep walking as the
// default and Shift runs, as before; a section's own code may set Sign13.gait='run'|'walk' to choose (read every frame). The key hint follows.
let gaitWas=null;
function gaitRun(held){const S=typeof window!=='undefined'&&window.Sign13,g=S&&S.gait;let id='';if(!g)try{const s=S&&S.mission&&S.mission.here&&S.mission.step();id=s?s.id:''}catch(e){}
 const runs=g?g!=='walk':!/^(sneak|service-entrance|bed|sat-home|sat-bed)$/.test(id);
 if(runs!==gaitWas){gaitWas=runs;const el=document.getElementById('keys');if(el&&/Shift (run|walk)/.test(el.textContent))el.textContent=el.textContent.replace(/Shift (run|walk)/,runs?'Shift walk':'Shift run')}
 return runs?!held:!!held}
function update(dt){clock+=dt;const p=player;tick(clock);csTick();if(CAR){if(state==='opening'){const a=openT;if(!(inRun()&&S13().busy))openT+=dt;if(a<1.9&&openT>=1.9)CAR.getOut(p)}CAR.update(dt,p,false)}sound(p,dt);
 let f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),r=(keys.KeyD?1:0)-(keys.KeyA?1:0),run=keys.ShiftLeft||keys.ShiftRight,use=keys.KeyE||keys.KeyF;
 const turn=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0);if(turn){camYaw+=turn*2.1*dt;lastLook=clock}
 const g=pad();if(g){f+=g.f;r+=g.r;run=run||g.run;use=use||g.use;if(g.lx||g.ly)lookBy(g.lx*dt*60,g.ly*dt*60,.045)}
 run=gaitRun(run);if(sim){f=sim.f;r=sim.r;run=sim.run;use=sim.use}if(state!=='play')f=r=0;
 if(S13()&&S13().busy){f=r=0;use=0;keys.KeyE=keys.KeyF=0}   // the phone or a fade is up
 // out of the car: Vera texts
 if(!outbound&&state==='play'&&inRun()&&!texted&&clock>1){texted=true;S13().phone.receiveScript('vera-altair')}
 // the velocity eases toward where the stick or keys point, so starts, stops and changes of direction carry momentum
 const to=sim&&sim.to,m=state!=='play'?0:to?1:min(1,hypot(f,r)),top=(run?RUN:WALK)*m,want=to?atan2(to[0]-p.x,to[1]-p.y):camYaw+atan2(r,f),v0=hypot(p.vx,p.vy),k=ease(m?(run?4.5:6.5):9,dt);
 STEER.move(p,{m,top,want,k,dt,to,ground:floorZ});   /* motion-player: ../people/steer.js (was: velocity eased straight toward the stick; he now goes the way he faces, pivots from standing, brakes into a reversal, slows for stairs) */const ox=p.x,oy=p.y;if(state!=='opening'&&state!=='boarding'){p.x+=p.vx*dt;p.y+=p.vy*dt;collide(p,ox,oy)}p.v=hypot(p.vx,p.vy);p.z+=(floorZ(p.x,p.y)-p.z)*ease(14,dt);camZ+=(p.z-camZ)*ease(6,dt);
 const h0=p.h;STEER.turn(p,dt);   /* motion-player: capped, eased turn rate (was: heading chased the velocity at 11/s with no limit, 20 rad/s reversals) */
 const om=angd(p.h,h0)/max(dt,1e-4),acc=(p.v-v0)/max(dt,1e-4);p.roll+=(clamp(-om*p.v*.028,-.16,.16)-p.roll)*ease(7,dt);p.pit+=(clamp(acc*.012,-.05,.07)+.006*p.v-p.pit)*ease(6,dt);
 camX+=(p.x-camX)*ease(12,dt);camY+=(p.y-camY)*ease(12,dt);fovK+=((p.v>WALK+.4?1:0)-fovK)*ease(3,dt);
 if(m&&clock-lastLook>1.1)camYaw+=angd(p.h,camYaw)*ease(1.6,dt)*(.5+.5*cos(angd(p.h,camYaw)));
 const ct=camTarget();camD=ct.dist<camD?ct.dist:camD+(ct.dist-camD)*ease(4,dt);
 for(const n of npcs){if(n.still){n.v=0;continue}const goal=n.dir>0?n.b:n.a,th=n.dir>0?0:PI;
  // motion-npc-clubs: a walker keeps their own pace (NPC.pace), brakes to the end, turns round there by steps, and changes lane for Eli by steering along the heading, not sliding sideways
  if(n.wait>0){n.wait-=dt;n.v=0;if(n.wait<1.7)NPC.turn(n,th,dt,{cap:2.2})}
  else{const left=n.dir*(goal-n.y);n.v=max(0,n.v+clamp(min(n.sp||NPC.pace(n),sqrt(2*1.4*max(0,left)))-n.v,-2.2*dt,1.2*dt));let lane=n.lane;if(abs(n.y-player.y)<2.2&&abs(lane-player.x)<.7)lane+=lane>player.x?.35:-.35;NPC.turn(n,atan2(clamp(lane,n.lo,n.hi)-n.x,n.dir*1.6),dt,{cap:1.4,k:3});n.x+=sin(n.h)*n.v*dt;n.y+=cos(n.h)*n.v*dt;if(left<.02){n.dir*=-1;n.wait=2.5;n.v=0}}}
 for(const c of chars)animate(c,dt);
 if(outbound&&state==='play'){
  const S=S13(),d=hypot(p.x-CAR.spot.x,p.y-CAR.spot.y);
  aria.heed=p;NPC.face(aria,p,dt,{dead:.3});   // motion-npc-clubs: she looks at him, and turns to him by steps
  if(!S.busy&&!S.flag('dlg.leaving')&&(hypot(p.x-aria.x,p.y-aria.y)<3.7||d<1.65)){
   S.dialogue.play('leaving',{onLine:who=>aria.clip=who==='ARIA'?'talk':'stand'}).then(()=>aria.clip='stand');
  }
  // Ease away from Eli's center line so both speakers stay visible.
  if(S.dialogue.active){
   const toward=atan2(aria.x-p.x,aria.y-p.y);
   STEER.face(p,toward,dt,5);   // motion-player: at his standing rate, stepping (was eased with no cap)
   camYaw+=angd(toward-.48,camYaw)*ease(3,dt);
  }
  const near=!S.busy&&d<1.45&&p.x<PX;
  $('goal').textContent='Driver’s door'+(d>1.45?' · '+Math.ceil(d)+' m':'');
  $('prompt').style.opacity=near?1:0;
  if(!use)used=0;
  else if(near&&!used){used=1;state='boarding';$('prompt').style.opacity=0;$('goal').textContent='';CAR.getIn(p);
   if(S.cutscene)CS.board=S.cutscene.begin({label:'into the 911',skip(){for(let i=0;i<300&&CAR.state!=='seated';i++)CAR.update(1/20,player,false);for(let i=0;i<40&&!CAR.prompt();i++)CAR.update(1/20,player,false)}})}
  return;
 }
 if(state==='play'){const d=hypot(p.x-DOOR[0],p.y-DOOR[1]),near=d<1.25;$('goal').textContent='Go inside'+(d>3?' · '+d.toFixed(0)+' m':'');$('prompt').style.opacity=near?1:0;if(!use)used=0;else if(near&&!used){used=1;enter()}}}
// the point it looks from is over his head, moved a little if that is too near a wall; the camera may come all the way in to it, and he fades as it does
function camTarget(){const t=[camX,camY,1.52+camZ],d=[sin(camYaw)*cos(camPitch),cos(camYaw)*cos(camPitch),-sin(camPitch)],ok=s=>inC(t[0]-d[0]*s,t[1]-d[1]*s,t[2]-d[2]*s+.12);let dist=3.0;
 if(!ok(0)){near:for(let r=.04;r<1;r+=.04)for(let i=0;i<24;i++){const x=t[0]+r*cos(i*PI/12),y=t[1]+r*sin(i*PI/12);if(inC(x,y,t[2]+.12)){t[0]=x;t[1]=y;break near}}}
 for(let s=.15;s<=3.01;s+=.15)if(!ok(s)){let a=s-.15,b=s;for(let i=0;i<5;i++){const m=(a+b)/2;ok(m)?a=m:b=m}dist=a;break}
 if(d[2]<-1e-4)dist=min(dist,(HT-.3-t[2])/-d[2]);if(d[2]>1e-4)dist=min(dist,(t[2]-.3-camZ)/d[2]);return {t,d,dist:max(dist,0)}}
// how solid someone is drawn: they fade out as the camera gets within arm's length
const solid=(k,e)=>{const r=hypot(k.x-e[0],k.y-e[1]);return CAR&&CAR.busy&&k===player?1:free||CAR&&CAR.busy?+(r>.45):clamp((r-.38)/.5,0,1)};
function camera(){if(free)return free;const cc=CAR&&CAR.camera();if(cc)return cc;const {t,d,dist:far}=camTarget(),dist=min(camD,far);let o=.32*min(1,dist/2);if(!inC(t[0]-d[0]*dist+d[1]*o,t[1]-d[1]*dist-d[0]*o,t[2]-d[2]*dist+.12))o=0;const sx=d[1]*o,sy=-d[0]*o;
 return {eye:[t[0]-d[0]*dist+sx,t[1]-d[1]*dist+sy,t[2]-d[2]*dist+.12],at:[t[0]+d[0]+sx,t[1]+d[1]+sy,t[2]+d[2]+.1],fov:.95+.07*fovK}}
// everything in the street once: buildings and ground, vehicles, people, vehicle glass, light halos. mir = 1 draws it upside down for the wet road
function pass(vp,eye,view,mir,L,LC){
 const common=pr=>{gl.useProgram(pr.p);gl.uniformMatrix4fv(pr.u.vp,false,vp);gl.uniform3fv(pr.u.eye,eye);gl.uniform4fv(pr.u.L,L);gl.uniform4fv(pr.u.LC,LC);if(pr.u.mir)gl.uniform1f(pr.u.mir,mir)};
 common(hallPr);gl.uniform3fv(hallPr.u.chars,new Float32Array(chars.flatMap(k=>[...(CAR&&k===player?CAR.at(k).slice(0,2):[k.x,k.y]),k.z])));gl.uniform4fv(hallPr.u.VB,VBv);gl.uniform1f(hallPr.u.tm,clock);gl.uniform2f(hallPr.u.res,cv.width,cv.height);
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,mir?decorTex:rtex);gl.uniform1i(hallPr.u.refl,1);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,decorTex);gl.uniform1i(hallPr.u.decor,0);
 gl.bindVertexArray(hallVao);gl.drawArrays(gl.TRIANGLES,0,hallCount);
 common(carPr);const seen=VEH.filter(v=>(!mir||(v.y>-12&&v.y<70))&&!(CAR&&v===PORSCHE));gl.uniform2f(carPr.u.lit,0,0);
 const own=part=>{if(!CAR)return;gl.uniform3fv(carPr.u.tint,PORSCHE.tint);gl.uniform2f(carPr.u.lit,CAR.lit.head,CAR.lit.tail);CAR.draw(gl,carPr.u.model,part);gl.uniform2f(carPr.u.lit,0,0)};own('opaque');
 for(const v of seen){const m=MESH[v.mesh];gl.bindVertexArray(m.vao);gl.uniformMatrix4fv(carPr.u.model,false,v.model);gl.uniform3fv(carPr.u.tint,v.tint);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0)}
 common(charPr);gl.bindTexture(gl.TEXTURE_2D,atlasTex);gl.uniform1i(charPr.u.atlas,0);gl.bindVertexArray(heroVao);
 for(const k of [...chars].sort((a,b)=>solid(b,eye)-solid(a,eye))){const vis=solid(k,eye);if(vis<(mir?.5:.03))continue;setPose(k);const a=PI-k.h,ca=cos(a),sa=sin(a),cr=cos(k.roll),sr=sin(k.roll),cp=cos(k.pit),sp=sin(k.pit);
  // turn to the heading, then lean into corners and with acceleration, pivoting on the ground under him
  const R=[ca*cr,sa*cr,-sr, ca*sr*sp-sa*cp,sa*sr*sp+ca*cp,cr*sp, ca*sr*cp+sa*sp,sa*sr*cp-ca*sp,cr*cp].map(v=>v*SC*(k.tall||1)),ox=-1.25,oz=.238;
  gl.uniformMatrix4fv(charPr.u.model,false,new Float32Array([R[0],R[1],R[2],0,R[3],R[4],R[5],0,R[6],R[7],R[8],0,k.x+R[0]*ox+R[6]*oz,k.y+R[1]*ox+R[7]*oz,k.z+R[2]*ox+R[8]*oz,1]));isW(k)||gl.uniform4fv(charPr.u.B,pose);
  for(const nm of ['sweater','hair','skin','trousers','shirt'])gl.uniform3fv(charPr.u[nm],k[nm]);
  const body=()=>{if(isW(k)){const r=hypot(k.x-eye[0],k.y-eye[1]);drawWoman(k,charPr.u,mir?2:r<3.5?0:r<8?1:2);gl.bindVertexArray(heroVao);gl.bindTexture(gl.TEXTURE_2D,atlasTex)}else gl.drawElements(gl.TRIANGLES,info.indices,gl.UNSIGNED_INT,0)};
  // faded: lay down the nearest surface first, then blend only that, so no insides show through
  if(vis>.97||mir)body();else{gl.colorMask(false,false,false,false);body();gl.colorMask(true,true,true,true);gl.depthFunc(gl.LEQUAL);gl.enable(gl.BLEND);gl.blendColor(0,0,0,vis);gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA);body();gl.disable(gl.BLEND);gl.depthFunc(gl.LESS)}}
 gl.enable(gl.BLEND);gl.depthMask(false);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);common(carPr);own('glass');
 for(const v of seen){const m=MESH[v.mesh];if(!m.g)continue;gl.bindVertexArray(m.vao);gl.uniformMatrix4fv(carPr.u.model,false,v.model);gl.uniform3fv(carPr.u.tint,v.tint);gl.drawElements(gl.TRIANGLES,m.g,gl.UNSIGNED_INT,m.n*4)}
 gl.useProgram(glowPr.p);gl.uniformMatrix4fv(glowPr.u.vp,false,vp);gl.uniform3f(glowPr.u.rt,view[0],view[4],view[8]);gl.uniform3f(glowPr.u.upv,view[1],view[5],view[9]);
 gl.blendFunc(gl.ONE,gl.ONE);gl.bindVertexArray(glowVao);
 for(const g of glows){gl.uniform3fv(glowPr.u.pos,g.p);gl.uniform1f(glowPr.u.size,g.r);gl.uniform3fv(glowPr.u.colr,g.c);gl.uniform1f(glowPr.u.soft,g.soft||0);gl.drawArrays(gl.TRIANGLES,0,6)}
 gl.disable(gl.BLEND);gl.depthMask(true);gl.bindVertexArray(null)}
function draw(){const w=cv.clientWidth*min(devicePixelRatio||1,2)|0,hh=cv.clientHeight*min(devicePixelRatio||1,2)|0;if(testing){cv.width=1280;cv.height=720}else if(cv.width!==w||cv.height!==hh){cv.width=w;cv.height=hh}
 const c=camera(),view=look(c.eye,c.at),vp=mmul(persp(c.fov,cv.width/cv.height,.2,4200),view);
 const L=new Float32Array(NL*4),LC=new Float32Array(NL*4);lamps.forEach((l,i)=>{L.set([...l.p,l.i*(1+l.fl*(sin(clock*7+i*2.1)+.6*sin(clock*17.3+i)))],i*4);LC.set([...l.c,l.sp],i*4)});
 gl.enable(gl.DEPTH_TEST);gl.clearColor(.02,.03,.055,1);
 // first the street mirrored in the road (z to -z), seen from the same eye, into the half-size target
 mirrorTarget(cv.width>>1,cv.height>>1);gl.bindFramebuffer(gl.FRAMEBUFFER,rfb);gl.viewport(0,0,rw,rh);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 const flip=new Float32Array([1,0,0,0,0,1,0,0,0,0,-1,0,0,0,0,1]);pass(mmul(vp,flip),[c.eye[0],c.eye[1],-c.eye[2]],view,1,L,LC);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);pass(vp,c.eye,view,0,L,LC)}
let last=0;function loop(t){const dt=min(.05,(t-last)/1000||0);last=t;update(dt);draw();requestAnimationFrame(loop)}
(async()=>{const im=new Image;im.src=DATA.atlas;await im.decode();atlasTex=tex(im);await loadCrowd(tex);decorTex=tex(art());
 $('start').onclick=()=>{$('title').style.display='none';opening()};addEventListener('keydown',e=>{if(e.code==='Enter'&&state==='intro')$('start').onclick()});const S=S13();if(S){S.boot({manual:true});if(!inRun())S.phone.enabled=false}if(hashArg.from||hashArg.m||inRun()){$('start').onclick();if(inRun()){$('place').lastChild.textContent='Downtown Port Aurelia \u00b7 Friday \u00b7 '+S.time.label()}}
 // test hook: place the player, run the clock, optionally use a free camera, and return a picture
 window.demo={pos:()=>[player.x,player.y,state,player.h],shot(o){Object.assign(player,{x:o.x??player.x,y:o.y??player.y,h:o.h??player.h});if(o.v!==undefined){player.vx=sin(player.h)*o.v;player.vy=cos(player.h)*o.v}
  player.z=floorZ(player.x,player.y);if(o.x!==undefined){camX=player.x;camY=player.y;camZ=player.z}camYaw=o.yaw??(o.keep?camYaw:player.h);camPitch=o.pitch??(o.keep?camPitch:.1);free=o.cam||null;if(o.open!==undefined){if(o.open)opening()}else{if(CAR&&CAR.busy)CAR.reset(player);if(state!=='leaving'&&state!=='done')state='play'}lastLook=o.auto?-9:1e9;$('title').style.display='none';
  sim={f:o.f??((o.v||0)>0?1:0),r:o.r??0,run:o.run??((o.v||0)>2),to:o.to,use:o.use};if(o.t!==undefined)clock=o.t;
  for(let i=0;i<(o.steps??60);i++){update(1/60);if(o.x!==undefined&&!o.move){player.x=o.x;player.y=o.y;camX=o.x;camY=o.y}}draw();return cv.toDataURL('image/jpeg',.93).split(',')[1]}};
 if(!testing)requestAnimationFrame(loop);else draw();window.ready=true})();
