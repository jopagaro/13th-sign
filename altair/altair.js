'use strict';
// The 13th Sign: Altair lounge walking demo. One file of WebGL 2, no libraries.
const DATA=window.DATA,testing=location.search.includes('test');
const cv=document.getElementById('scene'),gl=cv.getContext('webgl2',{antialias:true,alpha:false,preserveDrawingBuffer:testing});
const {sin,cos,min,max,abs,PI,hypot,atan2,exp,floor,sqrt,random}=Math;
const W=3.6,HW=W/2,LEN=40,HT=2.75,SC=1.088,NL=12;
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
const BOOTHS=[3.35,6.95,10.55,14.15],BHW=1.4,BH=2.25;
const START={x:0,y:-3.3,h:0},GOAL={x:.62,y:11.4,r:.7,text:"Find Vera's friends at the bar"};
const NS=11,NC=9,PO=[-4.6,-4.7],PS=[9.2,26.8];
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
#define R0A ${fx(RECS[0][0])}\n#define R0B ${fx(RECS[0][1])}\n#define R1A ${fx(RECS[1][0])}\n#define R1B ${fx(RECS[1][1])}\nconst vec2 PO=vec2(${PO}),PS=vec2(${PS});const vec3 COB=vec3(.07,.2,1.),AMB=vec3(.010,.014,.030);\n`;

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

// ---------- the shell ----------
pz(HT,ML,0,MR,LY,43);pz(HT,-RX,LY,RX,RY,43);pz(VH,-VX,VY,VX,0,43);
into(GF,()=>{pz(0,ML,0,MR,LY,41);pz(0,-VX,VY,VX,0,41);for(const yc of BOOTHS)pz(0,-RX,yc-BHW,ML,yc+BHW,41)});
// vestibule: lacquer walls, a line of light along the foot of each, the name on the left, and the doors behind you
px(-VX,1,VY,0,0,VH,31);px(VX,-1,VY,0,0,VH,31);py(VY,1,-VX,VX,0,VH,31);
for(const s of [-1,1]){px(s*(VX-.004),-s,VY+.2,-.3,.05,.066,39);seg([s*(VX-.05),VY+.3,.06],[s*(VX-.05),-.5,.06],.22,COBALT,1.6);
 box(s*.012,VY+.004,0,s*.9,VY+.075,2.32,59);for(const z of [.62,1.2,1.78])box(s*.03,VY+.075,z-.004,s*.88,VY+.079,z+.004,38);box(s*.9,VY,0,s*.95,VY+.1,2.37,38);                                   // leaf, steel jamb
 box(s*.11,VY+.14,.72,s*.15,VY+.18,1.78,38);for(const z of [.86,1.64])box(s*.12,VY+.075,z-.015,s*.14,VY+.14,z+.015,38)}   // long pull handle
box(-.95,VY,2.32,.95,VY+.1,2.37,38);px(-VX+.012,1,-2.9,-1.3,1.42,1.82,11,[.5,.5,1,.75]);
pins.push([0,-3.7,.8,VH],[0,-1.3,.6,VH]);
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
px(-RX,1,LY,RY,0,HT,31);px(RX,-1,LY,RY,0,HT,31);py(LY,1,-RX,ML,0,HT,31);py(LY,1,MR,RX,0,HT,31);
box(-RX,LY,0,RX,LY+.3,.15,58);box(-RX,LY+.3,0,RX,RY,PZ,58);pz(PZ+.003,-RX+.02,LY+.52,RX-.02,RY-.02,42);
py(LY-.004,-1,ML,MR,.116,.134,39);py(LY+.296,-1,-RX,RX,.266,.284,39);seg([ML,LY-.05,.16],[MR,LY-.05,.16],.35,COBALT,1.1);
// (the wall itself is left out when the mirror's own view is drawn)
into(GM,()=>{py(RY,-1,-4.3,4.3,PZ+.12,2.5,48);py(RY,-1,-RX,-4.3,PZ,HT,31);py(RY,-1,4.3,RX,PZ,HT,31);py(RY,-1,-4.3,4.3,2.5,HT,31);py(RY,-1,-4.3,4.3,PZ,PZ+.12,29)});
for(let i=1;i<5;i++){const x=-4.3+i*1.72;box(x-.008,RY-.014,PZ+.12,x+.008,RY-.002,2.5,29)}
box(-4.3,RY-.022,2.5,4.3,RY-.002,2.512,39);seg([-4.2,RY-.1,2.46],[4.2,RY-.1,2.46],.55,COBALT,.9);

// small glass blocks set proud of a wall in a loose grid; they catch the light like stars
function blocksX(x,dir,y0,y1,z0,z1,p,t,sy=.34,sz=.24){for(let y=y0;y<y1;y+=sy)for(let z=z0;z<z1;z+=sz)if(rnd()<p){const yy=y+rr(-.1,.1),zz=z+rr(-.07,.07),r=rr(.028,.04),d=rr(.035,.06);fbox(min(x,x+dir*d),yy-r,zz-r,max(x,x+dir*d),yy+r,zz+r,54,floor(rr(3,16)),t)}}
function blocksY(y,dir,x0,x1,z0,z1,p,t,sx=.34,sz=.24){for(let x=x0;x<x1;x+=sx)for(let z=z0;z<z1;z+=sz)if(rnd()<p){const xx=x+rr(-.1,.1),zz=z+rr(-.07,.07),r=rr(.028,.04),d=rr(.035,.06);fbox(xx-r,min(y,y+dir*d),zz-r,xx+r,max(y,y+dir*d),zz+r,54,floor(rr(3,16)),t)}}

// ---------- the bar ----------
const WINE=[[.031,0],[.031,.003],[.0035,.009],[.0035,.085],[.014,.093],[.036,.125],[.04,.16],[.033,.205]],MART=[[.034,0],[.034,.003],[.0035,.009],[.0035,.1],[.06,.168]],TUMB=[[.0,0],[.031,.002],[.036,.09]],
 BOTTLE=(r,hh)=>[[.9*r,0],[r,.012*hh],[r,.56*hh],[.82*r,.66*hh],[.36*r,.78*hh],[.33*r,.95*hh],[.42*r,.955*hh],[.42*r,hh]];
// body: a black glass shell, hollow under the mirror base so that copies of the stacks can stand upside down below it
box(BF,B0,.1,BF+.03,B1,ZB,33);box(BK-.03,B0,.1,BK,B1,ZB,33);box(BF,B0,.1,BK,B0+.03,ZB,33);box(BF,B1-.03,.1,BK,B1,ZB,33);box(BF+.07,B0+.07,0,BK-.07,B1-.07,.1,29);
pz(ZB-.3,BF,B0,BK,B1,29);for(const [a,b,c,d] of [[BF+.03,B0,BF+.031,B1],[BK-.031,B0,BK-.03,B1]])box(a,b,ZB-.3,c,d,ZB,29);
box(BF-.15,B0+.4,.2,BF-.11,B1-.4,.24,64);for(let y=B0+.6;y<B1-.4;y+=1.4)box(BF-.13,y-.015,.205,BF,y+.015,.235,64);   // foot rail
// the edge of the glass top glows the pale green of float glass seen edge on
px(BF-.02,-1,B0-.02,B1+.02,ZT-.016,ZT,62);px(BK+.02,1,B0-.02,B1+.02,ZT-.016,ZT,62);py(B0-.02,-1,BF-.02,BK+.02,ZT-.016,ZT,62);py(B1+.02,1,BF-.02,BK+.02,ZT-.016,ZT,62);
for(const y of [B0,B1])for(const x of [BF,BK])box(x-.008,y-.008,ZB,x+.008,y+.008,ZT-.016,29);
// one stack of glass plates, and its copy below the mirror
const TH=.011;
function stack(cx,cy,sx,sy,n,ang,br,z0=ZB){const s=Math.round(clamp(br,0,1)*15);for(let i=0;i<n;i++){const a=ang+rr(-.1,.1),ox=rr(-.005,.005),oy=rr(-.005,.005),top=i===n-1?1:0,za=z0+i*TH,zb=za+TH-.0007;
 obox(cx+ox,cy+oy,za,zb,sx,sy,a,34,s,top,1);obox(cx+ox,cy+oy,2*ZB-zb,2*ZB-za,sx,sy,a,34,s,2+top,1)}
 if(br>.8&&n>2&&sx>.02)glows.push({p:[cx,cy,z0+n*TH],r:max(sx,sy)*3+.05,c:[.2,.33,.27]});return z0+n*TH}
// the little suspension bridge of Port Aurelia, in the same glass: two towers of tiny plates, a deck of strips, hair-thin cables
const BRX=2.26,BRA=10.95,BRB=11.85,BR0=10.45,BR1=12.35,BRD=ZB+.066,BRT=ZB+.2;
{for(const ty of [BRA,BRB]){for(const dx of [-.03,.03])stack(BRX+dx,ty,.008,.011,18,0,1);for(const z of [BRD-.022,ZB+.14,BRT-.012]){obox(BRX,ty,z,z+.01,.04,.007,0,34,15,1);obox(BRX,ty,2*ZB-z-.01,2*ZB-z,.04,.007,0,34,15,3)}}
 for(let k=0;k<8;k++){const ya=BR0+(BR1-BR0)*k/8,yb=BR0+(BR1-BR0)*(k+1)/8;obox(BRX,(ya+yb)/2,BRD,BRD+.009,.026,(yb-ya)/2-.0015,0,34,13,1);obox(BRX,(ya+yb)/2,2*ZB-BRD-.009,2*ZB-BRD,.026,(yb-ya)/2-.0015,0,34,13,3)}
 for(const y of [BR0+.03,BR0+.27,BR1-.27,BR1-.03])stack(BRX,y,.024,.014,6,0,.55);
 const cz=y=>y<BRA?mix(BRD+.012,BRT,(y-BR0)/(BRA-BR0)):y>BRB?mix(BRT,BRD+.012,(y-BRB)/(BR1-BRB)):BRD+.03+(BRT-BRD-.03)*((y-(BRA+BRB)/2)/((BRB-BRA)/2))**2;
 for(const dx of [-.024,.024]){const x=BRX+dx,N=40;for(let i=0;i<N;i++){const ya=BR0+(BR1-BR0)*i/N,yb=BR0+(BR1-BR0)*(i+1)/N;beam([x,ya,cz(ya)],[x,yb,cz(yb)],.0022,51,15,0);beam([x,ya,2*ZB-cz(ya)],[x,yb,2*ZB-cz(yb)],.0022,51,15,2)}
  for(let y=BR0+.06;y<BR1-.03;y+=.06)if(cz(y)-BRD>.02){beam([x,y,BRD+.009],[x,y,cz(y)],.0011,51,9,0);beam([x,y,2*ZB-BRD-.009],[x,y,2*ZB-cz(y)],.0011,51,9,2)}}}
// the city: stacks of different plates and heights, gathered in districts, thinning toward the ends and around the bridge
{const put=[];for(let i=0;i<6000&&put.length<175;i++){const y=rr(B0+.12,B1-.12),x=rr(BF+.09,BK-.09),dn=.5+.5*sin(y*1.9+.6)*sin(y*.61+1.1);if(rnd()>.1+.9*dn*dn)continue;
  const bridge=y>BR0-.1&&y<BR1+.1,d=abs(x-BRX);if(bridge&&d<.17)continue;
  const kind=rnd(),sx=kind<.14?rr(.075,.115):kind<.42?rr(.022,.034):rr(.036,.064),sy=sx*rr(.7,1.35),r=hypot(sx,sy)+.02;if(x-r<BF+.03||x+r>BK-.03)continue;
  if(put.some(p=>hypot(p[0]-x,p[1]-y)<p[2]+r))continue;put.push([x,y,r]);
  let n=kind<.14?floor(rr(2,7)):kind<.42?(rnd()<.3?floor(rr(10,20)):floor(rr(2,7))):floor(rr(3,12));if(bridge)n=min(n,6);const b=rnd(),br=b<.3?rr(.85,1):b<.75?rr(.55,.8):rr(.28,.45),ang=rr(-.7,.7);
  const zt=stack(x,y,sx,sy,n,ang,br);if(kind>.42&&rnd()<.25&&n<9)stack(x+rr(-.012,.012),y+rr(-.012,.012),sx*.55,sy*.55,floor(rr(2,6)),ang+rr(-.5,.5),br,zt)}}
seg([2.22,B0+.3,.98],[2.22,B1-.3,.98],.3,[.62,1,.8],1.3);
// glass: the mirror base first, then the sides of the case, then the top
into(GG,()=>{fpz(ZB,BF+.03,B0+.03,BK-.03,B1-.03,32,0,1);fpx(BF,B1,B0,ZB,ZT-.016,32,0,2);fpx(BK,B0,B1,ZB,ZT-.016,32,0,2);fpy(B0,BF,BK,ZB,ZT-.016,32,0,2);fpy(B1,BK,BF,ZB,ZT-.016,32,0,2);fpz(ZT,BF-.02,B0-.02,BK+.02,B1+.02,32,0,0);
 for(const [x,y,pr] of [[1.95,4.42,TUMB],[1.93,6.78,MART],[1.96,11.12,WINE],[1.92,11.7,TUMB],[2.5,7.0,TUMB]])lathe(x,y,ZT,pr,10,55)});
// stools: dark leather with a low back, seen as silhouettes
const STOOLS=[3.6,4.6,5.6,7.6,8.6,9.6,12.8,13.8],SX=1.36;
for(const y of STOOLS){lathe(SX,y,0,[[.19,0],[.19,.012],[.035,.028],[.02,.06],[.02,.7]],12,64);for(const [a,b,c,d] of [[-.15,-.15,.15,-.135],[-.15,.135,.15,.15],[-.15,-.15,-.135,.15],[.135,-.15,.15,.15]])box(SX+a,y+b,.3,SX+c,y+d,.315,64);
 box(SX-.19,y-.19,.7,SX+.19,y+.19,.775,40);box(SX-.21,y-.19,.775,SX-.16,y+.19,1.03,40)}

// ---------- the back bar ----------
box(CF,B0,0,MR,B1,RZ0,61);
RECS.forEach(([a,b],ri)=>{const L=b-a,m=ri?(t=>b-t):(t=>a+t);
 px(RW,-1,a,b,ZS,RZ1,53);py(a,1,MR,RW,RZ0,RZ1,37);py(b,-1,MR,RW,RZ0,RZ1,37);pz(RZ1,MR,a,RW,b,38);pz(RZ0+.001,CF,a,SF,b,63);
 px(SF,-1,a,b,RZ0,ZS-.014,36);box(SF-.03,a,ZS-.014,SBK,b,ZS,52);pz(ZS-.002,SBK,a,RW,b,29);
 {const c=m(L-1.0);blocksX(RW,-1,min(m(.2),m(L-1.85)),max(m(.2),m(L-1.85)),1.5,2.22,.6,0,.27,.2);blocksX(RW,-1,c-.7,c+.7,2.12,2.2,.5,0,.27,.2)}
 // the mirror with a rim of blue light set into the rear wall, next to the pier
 {const c=m(L-1.0),w=.7;px(RW-.006,-1,c-w,c+w,1.5,2.02,33);for(const [y0,y1,z0,z1] of [[c-w,c+w,1.49,1.5],[c-w,c+w,2.02,2.03],[c-w-.01,c-w,1.49,2.03],[c+w,c+w+.01,1.49,2.03]])px(RW-.008,-1,y0,y1,z0,z1,39)}
 // on the shelf: stemware in ranks and two clusters of bottles, the only warm things in the room
 const glasses=(t0,t1,prof,rows)=>into(GG,()=>{for(let r=0;r<rows;r++)for(let t=t0+(r%2)*.045;t<t1;t+=.092)lathe(SBK-.1-r*.1+rr(-.006,.006),m(t)+rr(-.006,.006),ZS,prof,10,55)});
 const bottles=(t0,n)=>{for(let i=0;i<n;i++){const r=rr(.033,.04),hh=rr(.27,.33);lathe(SBK-.16+rr(-.03,.03),m(t0+i*.115+rr(-.012,.012)),ZS,BOTTLE(r,hh),12,56,floor(rr(0,16)))}glows.push({p:[SBK-.18,m(t0+(n-1)*.0575),ZS+.13],r:.4,c:[.15,.065,.018]})};
 glasses(.2,.8,MART,2);glasses(.95,1.5,WINE,3);bottles(1.85,5);glasses(2.75,3.4,WINE,2);bottles(3.75,4);glasses(4.4,4.85,MART,2);
 seg([4.0,a+.15,RZ1-.02],[4.0,b-.15,RZ1-.02],3.4,[.13,.28,1],.45,[MR,RZ1,-1]);seg([SF-.05,a+.15,1.14],[SF-.05,b-.15,1.14],1.5,[.2,.36,1],.7,[BF,ZT,1]);
 for(let i=0;i<4;i++)glows.push({p:[3.9,a+L*(i+.5)/4,2.15],r:1.1,c:[.004,.011,.06]})});

// ---------- booths ----------
BOOTHS.forEach((yc,bi)=>{const y0=yc-BHW,y1=yc+BHW,bx=-RX+.18,sf=bx+.62;
 px(-RX,1,y0,y1,0,BH,31);py(y0,1,-RX,ML,0,BH,31);py(y1,-1,-RX,ML,0,BH,31);pz(BH,-RX,y0,ML,y1,43);
 box(-RX,y0,.08,sf,y1,.47,40);box(-RX,y0,.47,bx,y1,1.02,40);box(-RX,y0,0,sf-.05,y1,.08,29);                                 // back bench
 for(const [ya,yb,yw] of [[y0,y0+.8,y0+.18],[y1,y1-.8,y1-.18]]){box(sf,ya,.08,ML-.3,yb,.47,40);box(sf,ya,.47,ML-.3,yw,1.02,40);box(sf,ya,0,ML-.35,yb+(ya<yb?-.05:.05),.08,29)}   // side benches
 box(-3.5,yc-.36,.7,-2.95,yc+.36,.73,33);box(-3.27,yc-.04,.02,-3.19,yc+.04,.7,29);box(-3.42,yc-.22,0,-3.04,yc+.22,.02,29);   // table
 lathe(-3.23,yc,.73,[[.0,0],[.026,.002],[.03,.065]],8,35);lamp([-3.23,yc,.9],.42,WARM,{p:[-3.23,yc,.775],r:.13,c:[1,.7,.4]},.12);
 into(GG,()=>{lathe(-3.38,yc-.14,.73,TUMB,8,55);lathe(-3.1,yc+.17,.73,WINE,8,55)});
 pins.push([-3.23,yc,.35,BH]);blocksX(-RX,1,y0+.25,y1-.15,1.3,2.05,.42,1)});
// glowing blocks on the piers between the booths and round the lounge
{let y=0;for(const yc of BOOTHS){blocksX(ML,1,y+.2,yc-BHW-.1,1.15,2.1,.5,1,.3,.22);y=yc+BHW}blocksX(ML,1,y+.2,LY-.1,1.15,2.1,.5,1,.3,.22)}
blocksX(-RX,1,LY+.3,RY-.2,1.2,2.3,.4,1);blocksX(RX,-1,LY+.3,RY-.2,1.2,2.3,.4,1);blocksY(LY,1,-RX+.2,ML-.1,1.2,2.3,.45,1);blocksY(LY,1,MR+.15,RX-.15,1.2,2.3,.45,1);

// ---------- the lounge ----------
for(const s of [-1,1]){const cx=s*2.35,h=1.5,z=PZ;
 box(cx-h,RY-.22,z,cx+h,RY-.02,z+.8,40);box(cx-h,RY-.9,z+.08,cx+h,RY-.22,z+.46,40);box(cx-h+.02,RY-.86,z,cx+h-.02,RY-.22,z+.08,29);py(RY-.862,-1,cx-h+.06,cx+h-.06,z+.022,z+.042,39);seg([cx-h+.1,RY-.96,z+.04],[cx+h-.1,RY-.96,z+.04],.45,COBALT,1.3);for(const e of [-1,1])box(cx+e*h,RY-.9,z+.08,cx+e*(h-.18),RY-.22,z+.62,40);
 box(cx-.5,20.0,z+.05,cx+.5,20.62,z+.33,33);box(cx-.44,20.06,z,cx+.44,20.56,z+.05,29);
 lathe(cx,20.31,z+.33,[[.0,0],[.026,.002],[.03,.065]],8,35);lamp([cx,20.31,z+.52],.75,WARM,{p:[cx,20.31,z+.375],r:.13,c:[1,.7,.4]},.12);
 into(GG,()=>{lathe(cx-.25,20.2,z+.33,MART,8,55);lathe(cx+.28,20.42,z+.33,TUMB,8,55)});
 for(const dx of [-.62,.62]){box(cx+dx-.27,18.95,z+.04,cx+dx+.27,19.49,z+.43,40);box(cx+dx-.24,18.98,z,cx+dx+.24,19.46,z+.04,29)}}

// ---------- pinlights ----------
// loose rows over the walkway and the stools, one over each table; kept sparse
for(let y=1.2;y<17;y+=2.3){if(rnd()<.8)pins.push([-1.75+rr(-.25,.25),y+rr(-.5,.5),.75,HT]);if(rnd()<.75)pins.push([-.1+rr(-.3,.3),y+1.1+rr(-.5,.5),.6,HT])}
for(let y=3.6;y<14.4;y+=2.6)pins.push([1.15+rr(-.06,.06),y+rr(-.2,.2),1,HT]);
pins.push([-2.35,18.9,.5,HT],[2.35,19.0,.5,HT],[0,20.4,.7,HT],[-3.6,20.9,.4,HT],[3.5,20.6,.4,HT],[0,18.2,.5,HT]);
for(const [x,y,i,z] of pins)glows.push({p:[x,y,z-.015],r:.1+.06*i,c:[1,.86,.64]});
// two lights that move: a soft fill that travels with the player so that people come out of the dark as he nears them, and passing headlights
const fill=lamp([0,0,1.9],.5,[.5,.6,.95],null,0),head=lamp([0,1.4,2.45],0,[.8,.86,1],null,0),HL=[0,0,.3];
function sceneTick(){fill.p[0]=player.x;fill.p[1]=player.y;fill.p[2]=player.z+1.95;
 const cyc=clock%14,t=cyc<3.4?cyc/3.4:(cyc>7.5&&cyc<10.1)?1-(cyc-7.5)/2.6:-1;HL[1]=t<0?0:sin(PI*t)**1.5;HL[0]=mix(-4.5,5.5,max(t,0));HL[2]=cyc<5?.32:-.28;head.p[0]=HL[0]*.6;head.i=HL[1]*.5}
// the name in the vestibule, drawn into two spare cells of the picture sheet
function sceneArt(x){x.save();x.translate(1024,1024);x.fillStyle='#000';x.fillRect(0,0,1024,512);x.fillStyle='#98a4ba';x.font='200 150px "Helvetica Neue",Helvetica,Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';
 'ALTAIR'.split('').forEach((ch,i)=>x.fillText(ch,512+(i-2.5)*150,236));x.fillStyle='#4662ba';x.fillRect(137,356,750,3);x.font='300 34px "Helvetica Neue",Helvetica,Arial,sans-serif';x.fillStyle='#697baa';'PORT AURELIA'.split('').forEach((ch,i)=>x.fillText(ch,512+(i-5.5)*44,410));x.restore()}
// the pinlights as two pictures seen from above: sharp dots (the ceiling, and its reflection in glass and lacquer) and soft pools (the light they throw down)
let poolTex,dotsTex;
function sceneInit(){const mk=(w,hh,r,stops)=>{const c=document.createElement('canvas');c.width=w;c.height=hh;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,w,hh);x.globalCompositeOperation='lighter';
  for(const [X,Y,I] of pins){const u=(X-PO[0])/PS[0]*w,v=(Y-PO[1])/PS[1]*hh,R=r*w/PS[0],g=x.createRadialGradient(u,v,0,u,v,R);for(const [o,a] of stops)g.addColorStop(o,`rgba(255,${o<.2?236:214},${o<.2?205:160},${a*min(1,I)})`);x.fillStyle=g;x.fillRect(u-R,v-R,2*R,2*R)}return tex(c)};
 poolTex=mk(128,384,1.3,[[0,.8],[.35,.36],[.7,.08],[1,0]]);dotsTex=mk(512,1536,.075,[[0,1],[.3,1],[.5,.22],[1,0]])}
// where the player's centre may be, what blocks him, where the camera may be, and the height of the floor
const AREAS=[[-1.02,-4.1,1.02,-.25],[-.66,-.6,.66,.6],[ML+.36,.36,BF-.34,LY+.4],[BF-.34,.36,MR-.36,B0-.36],[BF-.34,B1+.36,MR-.36,LY+.4],[-RX+.4,LY+.25,RX-.4,RY-.4],...BOOTHS.map(yc=>[-2.88,yc-.42,ML+.4,yc+.42])];
const BOXES=[...STOOLS.map(y=>[SX-.42,y-.4,BF,y+.4]),[-4.1,RY-1.2,-.6,RY],[.6,RY-1.2,4.1,RY],[-3.1,19.75,-1.6,20.9],[1.6,19.75,3.1,20.9],
 ...[-2.97,-1.73,1.73,2.97].map(x=>[x-.5,18.72,x+.5,19.72])];
const floorZ=(x,y)=>y>LY+.3?PZ:y>LY?.15:0;
const CAM=[[-1.06,VY+.34,1.06,.6],[ML+.32,.3,BF-.14,LY],[BF-.14,.3,MR-.34,B0-.3],[-RX+.34,LY,RX-.34,RY-.3]];
// who is here. Everyone is the hero model in other clothes for now, so they are dressed dark and stood where the blue light finds only their edges.
const LOOKS=[{sweater:[.035,.05,.115],hair:[1,1,1],skin:[1,1,1],trousers:[.60,.52,.37],shirt:[.50,.62,.86]},
 {sweater:[.66,.66,.7],hair:[.45,.42,.45],skin:[1,.97,.97],trousers:[.02,.02,.024],shirt:[.8,.8,.84]},      // bartender: white
 {sweater:[.018,.018,.022],hair:[2.0,1.6,1.1],skin:[1.05,1.0,1.0],trousers:[.02,.02,.024],shirt:[.04,.04,.05]},   // black
 {sweater:[.075,.075,.085],hair:[.5,.46,.46],skin:[.84,.78,.74],trousers:[.03,.03,.035],shirt:[.78,.78,.8]},    // charcoal
 {sweater:[.02,.035,.1],hair:[1.5,1.0,.7],skin:[1.04,1.0,1.0],trousers:[.045,.045,.055],shirt:[.72,.76,.86]},      // navy
 {sweater:[.6,.6,.64],hair:[.42,.42,.5],skin:[.72,.66,.62],trousers:[.025,.025,.03],shirt:[.8,.8,.84]}];      // white shirt
const CAST=[{x:3.08,y:7.2,h:-PI/2-.2,look:1},                         // bartender
 {x:1.36,y:6.6,h:PI/2,look:2},                                      // alone at the bar, in the blue of the back bar
 {x:1.3,y:10.92,h:.25,look:3,clip:'talk'},{x:1.27,y:11.86,h:PI-.2,look:4},   // Vera's friends
 {x:SX+.02,y:4.6,h:PI/2,look:4,clip:'sit',z:.27},                   // on a stool
 {x:-3.93,y:6.95,h:PI/2,look:3,clip:'sit'},                          // booths
 {x:-3.5,y:10.55-BHW+.55,h:0,look:2,clip:'sit'},{x:-3.35,y:10.55+BHW-.55,h:PI,look:5,clip:'sit'},
 {x:-2.35,y:RY-.59,h:PI,look:4,clip:'sit',z:PZ-.02}];              // the lounge, back to the mirror
const MOv=new Float32Array(moons.flatMap(m=>m.o)),MAv=new Float32Array(moons.flatMap(m=>m.a));
G=GO.concat(GM,GF,GG);const nSolid=GO.length/9,nWall=GM.length/9,nFloor=GF.length/9,nGlass=GG.length/9;
const hallCount=G.length/9,hallVao=gl.createVertexArray();gl.bindVertexArray(hallVao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(G),gl.STATIC_DRAW);
[[0,3,0],[1,3,12],[2,2,24],[3,1,32]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,36,o)});

// ---------- shaders ----------
// point lights, strip lights (with the highlight taken from the point of the strip nearest the mirror direction), and the pinlight pools from above
const LIGHTS=`uniform vec4 L[NL];uniform vec3 LC[NL];uniform vec4 SA[NS],SB[NS],SO[NS];uniform vec3 SK[NS];uniform sampler2D pool;
vec3 lights(vec3 w,vec3 N,vec3 V,float sh,out vec3 sp){vec3 d=vec3(0.);sp=vec3(0.);vec3 R=reflect(-V,N);
 for(int i=0;i<NL;i++){vec3 l=L[i].xyz-w;float r2=dot(l,l);l*=inversesqrt(r2);float a=L[i].w/(1.+r2*.9);d+=LC[i]*a*max(dot(N,l)*.78+.22,0.);sp+=LC[i]*a*pow(max(dot(N,normalize(l+V)),0.),sh);}
 for(int i=0;i<NS;i++){vec3 a=SA[i].xyz,ab=SB[i].xyz-a,wa=w-a;float aa=dot(ab,ab),t=clamp(dot(wa,ab)/aa,0.,1.);vec3 l=a+ab*t-w;float r2=dot(l,l),r=sqrt(r2);l/=r;float at=SA[i].w/(1.+r*SB[i].w+r2*.22);
  if(SO[i].w>.5){float tt=(SO[i].x-a.x)/(w.x-a.x);if(tt>0.&&tt<1.)at*=smoothstep(-.09,.09,(mix(a.z,w.z,tt)-SO[i].y)*SO[i].z);}
  d+=SK[i]*at*max(dot(N,l)*.75+.25,0.);
  float rb=dot(R,ab),ts=clamp((dot(wa,ab)-rb*dot(wa,R))/max(aa-rb*rb,1e-4),0.,1.);sp+=SK[i]*at*pow(max(dot(normalize(a+ab*ts-w),R),0.),sh*.35);}
 d+=texture(pool,(w.xy-PO)/PS).rgb*1.5*max(N.z*.85+.15,0.);return d;}
vec3 grade(vec3 c,vec3 w,vec3 eye){float f=1.-exp(-length(eye-w)*.022);c=mix(c,vec3(.0,.003,.012),f);c=1.-exp(-c*1.5);return pow(c,vec3(.95));}`;
const hallPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec2 c;layout(location=3) in float d;
uniform mat4 vp;out vec3 w,n;out vec2 uv;flat out int k;void main(){w=a;n=b;uv=c;k=int(d+.5);gl_Position=vp*vec4(a,1.);}`,`
in vec3 w,n;in vec2 uv;flat in int k;uniform vec3 eye;uniform vec3 chars[NC];uniform sampler2D decor,dots,refl,mirr;uniform float tm,pass_;uniform vec2 res;uniform vec3 HL;uniform vec4 MO[NM],MA[NM];out vec4 frag;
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
 else if(k==31||k==53||k==59||k==61){base=vec3(.013,.014,.019);gloss=.45;sh=200.;rf=.6;   // black lacquer; the back bar's rear wall; the doors; cabinets
  if(k==53){float t=clamp((w.z-ZS)/(RZ1-ZS),0.,1.);emit=COB*(1.1*pow(t,11.)+.012*t+.16*exp(-(w.z-ZS)*11.));rf=0.;gloss=.03;base=vec3(.003,.004,.008);}
  if(k==59){float g=abs(fract(w.z/.58+.5)-.5)*.58;base*=.3+.7*smoothstep(.003,.009,g);if(w.z<.2){base=vec3(.2,.21,.24);gloss=1.4;sh=40.;}}
  if(k==61){float g=min(min(abs(w.z-.33),abs(w.z-.64)),abs(fract(al/.62)-.5)*.62);base*=.2+.8*smoothstep(.002,.006,g);emit=COB*.05*smoothstep(.5,RZ0,w.z)*step(abs(N.z),.5);}}
 else if(k==33){base=vec3(.006,.007,.01);gloss=2.2;sh=320.;rf=1.7;bl=.03;}                 // black glass
 else if(k==34){float lv=us/15.,br=(.1+1.3*lv)*1.6;bool mir=ut>1.5,top=mod(ut,2.)>.5;vec3 tn=mix(vec3(.34,.8,.6),vec3(.86,1.,.94),smoothstep(.15,.9,lv));   // a plate of glass in a stack
  if(abs(n.z)>.5){float e=min(min(f.x,1.-f.x),min(f.y,1.-f.y)),rim=smoothstep(.12,0.,e),in2=.22*smoothstep(.035,0.,abs(e-.17)),sheen=pow(1.-abs(dot(V,N)),2.);
   emit=top?mix(tn,vec3(1.),.35)*br*(.32+.55*rim+in2+.5*sheen+.14*smoothstep(.3,.9,f.x+f.y-.4)):tn*br*(.1+.45*rim);}
  else{float bnd=sin(f.y*3.14159);bnd*=bnd;emit=mix(tn*vec3(.36,.66,.56),mix(tn,vec3(1.),.3),bnd)*br*(.16+.8*bnd)*(.75+.25*sin(f.x*3.14159));}
  if(mir)emit*=.55;base=vec3(0.);}
 else if(k==35){emit=vec3(1.,.66,.3)*(.7+1.4*f.y);base=vec3(0.);}                           // candle glass
 else if(k==36){float c1=floor(al/.62),q=fract(al/.62),e=min(q,1.-q)*.62;if(h(vec2(c1,5.))>.5)e=min(e,abs(q-(.3+.4*h(vec2(c1,9.))))*.62);   // frosted glass front of the lit shelf
  float joint=smoothstep(.006,.002,e),vz=(w.z-RZ0)/(ZS-RZ0),p=1.3*pow(vn(vec2(al*1.7,2.)),2.)+.7*pow(vn(vec2(al*4.6,7.)),3.)*smoothstep(.9,.2,vz),br=(.42+p)*(.6+.4*sin(vz*3.1416));
  emit=mix(vec3(.05,.17,1.),vec3(.72,.84,1.),clamp(br-.5,0.,1.))*br*1.2*(1.-.7*joint)+vec3(.4,.6,1.)*.2*smoothstep(.03,.008,e)*(1.-joint);base=vec3(0.);}
 else if(k==37){float t=clamp((w.z-RZ0)/(RZ1-RZ0),0.,1.);emit=COB*(.2+.95*t*t)+vec3(.4,.56,1.)*.6*pow(t,9.)+vec3(.2,.35,1.)*.35*exp(-abs(w.z-1.12)*6.);base=vec3(0.);}   // side wall of a recess
 else if(k==38){base=vec3(.30,.32,.36)*(.85+.3*vn(vec2(al*3.,w.z*160.)));gloss=1.5;sh=50.;rf=.5;}   // brushed steel
 else if(k==39){emit=COB*1.5+vec3(.1,.16,.2);base=vec3(0.);}                                 // a line of cobalt light
 else if(k==40){vec2 q=abs(N.z)>.5?w.xy:vec2(al,w.z);float ch=abs(N.z)>.5?1.:.5+.5*smoothstep(0.,.012,abs(fract(w.z/.11)-.5)*.11);base=vec3(.018,.018,.022)*ch*(.8+.4*fbm(q*14.));gloss=.22*ch;sh=26.;}   // black leather, channelled
 else if(k==41||k==58){vec2 e=abs(fract(w.xy/1.2)-.5);float joint=smoothstep(.4975,.4995,max(e.x,e.y)),v=fbm(w.xy*1.3+7.);                // polished black stone
  base=(vec3(.04,.043,.052)*(.7+.6*v)+vec3(.05,.055,.06)*.5*smoothstep(.62,.66,fbm(w.xy*vec2(2.,7.)+v*3.)))*(1.-.6*joint);gloss=.22;sh=140.;if(k==58){rf=1.;bl=.1;}}
 else if(k==42){base=vec3(.03,.04,.09)*(.55+.9*vn(w.xy*120.));}                              // midnight carpet
 else if(k==43){base=vec3(.014,.015,.019);                 // ceiling: black, a little sheen, pinlights
  emit=texture(dots,(w.xy-PO)/PS).rgb*3.5+COB*.085*exp(-max(WF-w.x,0.)*.5)*smoothstep(R0A-2.5,R0A+1.5,w.y)*smoothstep(R1B+2.5,R1B-1.5,w.y)*(.8+.4*fbm(w.xy*.9))+vec3(.7,.8,1.)*.2*HL.y*exp(-pow((w.x-HL.x-w.y*HL.z)/.5,2.))*smoothstep(6.,.6,w.y)*smoothstep(-.1,.5,w.y)*step(abs(w.x-HL.x*.15),3.2);}
 else if(k==47){emit=vec3(.012,.018,.035)+vec3(.8,.87,1.)*1.2*HL.y*exp(-pow((w.x-HL.x)/1.1,2.));base=vec3(0.);}   // street window
 else if(k==48){base=vec3(0.);gloss=1.;sh=300.;}                                             // smoked mirror
 else if(k==51){emit=vec3(.8,1.,.9)*(.25+.9*us/15.)*(ut>1.5?.45:1.);base=vec3(0.);}           // bridge cable
 else if(k==52){if(n.z>.5)emit=vec3(.3,.46,1.)*.42*(.55+.7*vn(w.xy*vec2(9.,1.3)))*smoothstep(4.2,3.72,w.x);else emit=vec3(.72,1.,.9)*.95;base=vec3(0.);gloss=2.;sh=200.;}   // glass shelf over its light box
 else if(k==54){float e=min(min(f.x,1.-f.x),min(f.y,1.-f.y)),rim=smoothstep(.2,.03,e),br=.25+.75*us/15.;bool face=abs(n.x)>.5&&abs(w.x)>2.||abs(n.y)>.5&&w.y>17.;      // glass block on a wall
  vec3 tint=ut<.5?vec3(.66,.8,1.):mix(vec3(.2,.4,1.),vec3(.7,.85,1.),fract(br*7.3));
  float g=face?.22+.85*rim+.3*smoothstep(.3,1.,f.y):.8+.3*rim;if(ut<.5)g*=(n.z>.5?2.4:1.)*(.45+.55*smoothstep(1.4,2.3,w.z));
  emit=tint*br*g*(ut<.5?1.05:1.25);base=vec3(.01);gloss=1.;sh=120.;}
 else if(k==56){int ty=int(mod(us,4.));vec3 liq=ty==0?vec3(.9,.4,.06):ty==1?vec3(.6,.07,.03):ty==2?vec3(.95,.6,.14):vec3(.34,.11,.03);float nv=abs(dot(V,N));   // bottle
  base=liq*.1;gloss=1.2;sh=90.;emit=liq*(.2+.75*exp(-f.y*4.))*(.3+.7*nv);
  if(f.y>.2&&f.y<.48&&n.x<-.3){base=vec3(.3,.27,.2);emit=vec3(.62,.5,.33)*.42;gloss=.1;}
  if(f.y>.8){base=ty==1?vec3(.3,.02,.02):vec3(.26,.19,.05);emit*=.12;gloss=1.2;}
  emit+=vec3(1.,.9,.72)*1.3*pow(max(dot(N,normalize(vec3(-.5,.3,.55)+V)),0.),80.);}
 else if(k==64){base=vec3(.012,.013,.016);gloss=.3;sh=40.;}                                       // dark metal
 else if(k==62){emit=vec3(.6,1.,.82)*.5;base=vec3(0.);}                                      // the lit edge of a sheet of glass
 else if(k==63){emit=COB*(.25+.95*smoothstep(CF,SF,w.x))+vec3(.2,.3,.5)*.3*smoothstep(SF-.1,SF,w.x);base=vec3(0.);gloss=1.;sh=80.;}   // the ledge under the shelf, drenched in blue
 // ---- blended glass ----
 else if(k==32){float nv=max(dot(V,N),0.),F=.03+.97*pow(1.-nv,5.);base=vec3(0.);sh=500.;                                              // top of the case, its mirror base, its sides
  if(ut<.5){gloss=.4;emit=env(w,reflect(-V,N),.05)*F*.3;alpha=.95-.3*F;}else if(ut<1.5){gloss=0.;emit=env(w,reflect(-V,N),.03)*(.012+F*.5)*.5;alpha=.72;}else{gloss=.5;alpha=.95;}}
 else if(k==49){float r=length(f-.5)*2.;emit=vec3(.7,1.,.86)*(.5*smoothstep(.07,0.,abs(r-.82))+.1*smoothstep(1.,.2,r))*(.6+.4*sin(tm*2.6));base=vec3(0.);}   // where to stand
 else if(k==55){float nv=abs(dot(V,N)),fr=pow(1.-nv,2.2);base=vec3(0.);gloss=.25;sh=160.;                                             // stemware: only its rims and glints show
  emit=vec3(.5,.62,.95)*.06*fr+vec3(.85,.92,1.)*(.3*smoothstep(.975,1.,f.y)+.35*smoothstep(.03,0.,f.y))+vec3(1.)*2.4*pow(max(dot(N,normalize(vec3(-.45,.25,.85)+V)),0.),120.)+vec3(1.,.95,.9)*1.2*pow(max(dot(N,normalize(vec3(-.3,-.5,.6)+V)),0.),200.);}
 float ao=1.;if(k==41||k==42||k==58)for(int i=0;i<NC;i++){float d=length(w.xy-chars[i].xy);ao*=1.-.55*smoothstep(.45,.06,d)*step(abs(w.z-chars[i].z),.12);}
 vec3 sp;vec3 d=lights(w,N,V,sh,sp);
 if(rf>0.){float nv=max(dot(V,N),0.);emit+=env(w,reflect(-V,Nr),bl)*(.04+.96*pow(1.-nv,5.))*rf;}
 vec3 col=base*(AMB+d)*ao+sp*gloss*ao+emit;vec3 o=grade(col,w,eye);
 if(k==41){float nv=max(dot(V,N),0.),F=.1+.9*pow(1.-nv,3.5);vec3 r;                          // the floor shows the room upside down, a little smeared
  if(pass_<.5){vec2 sc=gl_FragCoord.xy/res+(vec2(vn(w.xy*19.),vn(w.xy*19.+9.))-.5)*.0035;float bz=.0055;
   r=texture(refl,sc).rgb*.36+(texture(refl,sc+vec2(0.,bz)).rgb+texture(refl,sc-vec2(0.,bz)).rgb+texture(refl,sc+vec2(bz*.6,0.)).rgb+texture(refl,sc-vec2(bz*.6,0.)).rgb)*.16;}
  else r=env(w,reflect(-V,N),.2)*.4;
  o+=r*F*ao*(1.-.4*smoothstep(.4975,.4995,max(abs(fract(w.x/1.2)-.5),abs(fract(w.y/1.2)-.5))));}
 if(k==48){vec3 m=pass_<.2?texture(mirr,gl_FragCoord.xy/res).rgb:vec3(.003,.006,.016);o+=m*vec3(.5,.56,.7)*(.72+.2*smoothstep(.4,2.5,w.z));}
 frag=vec4(o,alpha);}`);
const charPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec4 b;layout(location=2) in vec2 c;layout(location=3) in uvec4 bi;layout(location=4) in vec4 bw;layout(location=5) in vec4 mt;
uniform mat4 vp,model;uniform vec4 B[57];out vec3 w,n,rest;out vec2 uv;flat out int k;
void main(){vec4 r0=vec4(0.),r1=vec4(0.),r2=vec4(0.);for(int i=0;i<4;i++){int j=int(bi[i])*3;r0+=bw[i]*B[j];r1+=bw[i]*B[j+1];r2+=bw[i]*B[j+2];}
 vec4 P=vec4(a,1.);vec3 p=vec3(dot(r0,P),dot(r1,P),dot(r2,P)),q=vec3(dot(r0.xyz,b.xyz),dot(r1.xyz,b.xyz),dot(r2.xyz,b.xyz));
 vec4 W=model*vec4(p,1.);w=W.xyz;n=mat3(model)*q;rest=a;uv=c;k=int(mt.x+.5);gl_Position=vp*W;}`,`
in vec3 w,n,rest;in vec2 uv;flat in int k;uniform vec3 eye,sweater,hair,skin,trousers,shirt;uniform sampler2D atlas;out vec4 frag;
${LIGHTS}
void main(){vec3 V=normalize(eye-w),N=normalize(n);if(dot(V,N)<0.)N=-N;vec3 base;float gloss=.04,sh=20.;
 if(k<=4){vec4 q=texture(atlas,uv);if(q.a<.4)discard;base=q.rgb;if(k==1){base*=skin;gloss=.16;sh=16.;}if(k==2){base*=hair;gloss=.3;sh=18.;}if(k==3){base*=.78;gloss=.25;}}
 else if(k==5){base=vec3(.62,.385,.25)*skin;gloss=.16;sh=16.;}
 else if(k==6)base=sweater*(.86+.14*sin(rest.x*820.));
 else if(k==7)base=shirt;else if(k==8)base=trousers;else if(k==9){base=vec3(.27,.14,.07);gloss=.35;sh=30.;}else if(k==10)base=vec3(.04,.035,.03);else {base=vec3(.6,.6,.62);gloss=.8;}
 vec3 sp;vec3 d=lights(w,N,V,sh,sp);float rim=pow(1.-max(dot(N,V),0.),3.);
 vec3 col=base*(AMB*1.6+d*.95)+sp*gloss+(base*.5+.035)*rim*d;frag=vec4(grade(col,w,eye),1.);}`);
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
const player=makeChar(START.x,START.y,START.h,LOOKS[0]),npcs=CAST.map(c=>({...makeChar(c.x,c.y,c.h,LOOKS[c.look]),still:1,clip:c.clip||'idle',z:c.z||0}));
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

function reset(){Object.assign(player,{x:START.x,y:START.y,z:0,h:START.h,v:0,vx:0,vy:0});camZ=0;camYaw=START.h;camX=player.x;camY=player.y;state='play';clock=0;lastLook=-9;$('end').style.opacity=0;$('toast').style.opacity=1;setTimeout(()=>$('toast').style.opacity=0,7000)}
const angd=(a,b)=>{let d=(a-b)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};
const inA=(x,y)=>AREAS.some(a=>x>=a[0]&&x<=a[2]&&y>=a[1]&&y<=a[3]);
// walls stop only the part of a step that goes into them, so he slides along; furniture and people push him out the nearest side
function collide(c,ox,oy){if(!inA(c.x,c.y)){if(inA(c.x,oy)){c.y=oy;c.vy=0}else if(inA(ox,c.y)){c.x=ox;c.vx=0}else{c.x=ox;c.y=oy;c.vx=c.vy=0}}
 for(const [x0,y0,x1,y1] of BOXES)if(c.x>x0&&c.x<x1&&c.y>y0&&c.y<y1){const e=[c.x-x0,x1-c.x,c.y-y0,y1-c.y],i=e.indexOf(min(...e));if(i===0){c.x=x0;c.vx=min(c.vx,0)}else if(i===1){c.x=x1;c.vx=max(c.vx,0)}else if(i===2){c.y=y0;c.vy=min(c.vy,0)}else{c.y=y1;c.vy=max(c.vy,0)}}
 for(const n of npcs){const dx=c.x-n.x,dy=c.y-n.y,d=hypot(dx,dy);if(d<.5&&d>1e-4){const k=(.5-d)/d;c.x+=dx*k;c.y+=dy*k;const vn=(c.vx*dx+c.vy*dy)/d;if(vn<0){c.vx-=vn*dx/d;c.vy-=vn*dy/d}}}}
function pad(){const g=navigator.getGamepads&&[...navigator.getGamepads()].find(p=>p&&p.connected);if(!g)return null;const dz=v=>abs(v||0)<.15?0:v,b=i=>g.buttons[i]&&g.buttons[i].pressed;
 return {f:-dz(g.axes[1]),r:dz(g.axes[0]),lx:dz(g.axes[2]),ly:dz(g.axes[3]),run:!!(b(0)||b(7)||b(10))}}
function update(dt){clock+=dt;sceneTick(dt);const p=player;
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
 for(const n of npcs){if(n.still){n.v=0;continue}const goal=n.dir>0?n.b:n.a,th=n.dir>0?0:PI;
  if(n.wait>0){n.wait-=dt;n.v+=(0-n.v)*min(1,dt*6);if(n.wait<1.2)n.h+=angd(th,n.h)*min(1,dt*4)}
  else{n.h+=angd(th,n.h)*min(1,dt*5);n.v+=(1.15-n.v)*min(1,dt*3);let lane=n.lane;if(abs(n.y-player.y)<2.2&&abs(lane-player.x)<.7)lane+=lane>player.x?.35:-.35;n.x+=(clamp(lane,-1.35,1.35)-n.x)*min(1,dt*2);n.y+=cos(n.h)*n.v*dt;if((n.dir>0&&n.y>goal)||(n.dir<0&&n.y<goal)){n.dir*=-1;n.wait=2.5}}}
 for(const c of chars)animate(c,dt);
 if(state==='play'){const d=hypot(p.x-GOAL.x,p.y-GOAL.y);$('goal').textContent=GOAL.text+' · '+d.toFixed(0)+' m';
  if(d<GOAL.r){state='done';if(nextUrl){$('fade').style.opacity=1;setTimeout(()=>{location.href=nextUrl},1900)}else $('end').style.opacity=1}}}
const inC=(x,y)=>CAM.some(a=>x>=a[0]&&x<=a[2]&&y>=a[1]&&y<=a[3]);
function camTarget(){const t=[camX,camY,1.52+camZ],d=[sin(camYaw)*cos(camPitch),cos(camYaw)*cos(camPitch),-sin(camPitch)];let dist=3.0;
 for(let s=.15;s<=3.01;s+=.15)if(!inC(t[0]-d[0]*s,t[1]-d[1]*s)){let a=s-.15,b=s;for(let i=0;i<5;i++){const m=(a+b)/2;inC(t[0]-d[0]*m,t[1]-d[1]*m)?a=m:b=m}dist=a;break}
 if(d[2]<-1e-4)dist=min(dist,(HT-.3-t[2])/-d[2]);if(d[2]>1e-4)dist=min(dist,(t[2]-.25-min(0,camZ))/d[2]);return {t,d,dist:max(dist,.6)}}
function camera(){if(free)return free;const {t,d,dist:far}=camTarget(),dist=min(camD,far);let o=.32*min(1,dist/2);if(!inC(t[0]-d[0]*dist+d[1]*o,t[1]-d[1]*dist-d[0]*o))o=0;const sx=d[1]*o,sy=-d[0]*o;
 return {eye:[t[0]-d[0]*dist+sx,t[1]-d[1]*dist+sy,t[2]-d[2]*dist+.12],at:[t[0]+sx,t[1]+sy,t[2]+.1],fov:.95+.07*fovK}}
// The picture is drawn three times: upside down into a small texture (what the polished floor shows), mirrored in the far wall into
// another (the smoked mirror), then for real. which: 0 the real view, 1 the floor's, 2 the mirror's.
const MIRZ=new Float32Array([1,0,0,0,0,1,0,0,0,0,-1,0,0,0,0,1]),MIRY=new Float32Array([1,0,0,0,0,-1,0,0,0,0,1,0,0,2*RY,0,1]),targets=[];
function target(i,w,hh){let f=targets[i];if(!f||f.w!==w||f.h!==hh){if(f){gl.deleteTexture(f.t);gl.deleteRenderbuffer(f.rb);gl.deleteFramebuffer(f.fb)}
  const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,hh,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  const rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,hh);const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);f=targets[i]={t,rb,fb,w,h:hh}}return f}
const SAv=new Float32Array(segs.flatMap(s=>[...s.a,s.i])),SBv=new Float32Array(segs.flatMap(s=>[...s.b,s.k])),SKv=new Float32Array(segs.flatMap(s=>s.c)),SOv=new Float32Array(segs.flatMap(s=>s.occ)),texUnit=(i,t)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)};
function scenePass(which,vp,eye,view,L,LC,cam){gl.clearColor(0,.002,.006,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
 const common=pr=>{gl.useProgram(pr.p);gl.uniformMatrix4fv(pr.u.vp,false,vp);gl.uniform3fv(pr.u.eye,eye);gl.uniform4fv(pr.u.L,L);gl.uniform3fv(pr.u.LC,LC);gl.uniform4fv(pr.u.SA,SAv);gl.uniform4fv(pr.u.SB,SBv);gl.uniform3fv(pr.u.SK,SKv);gl.uniform4fv(pr.u.SO,SOv);gl.uniform1i(pr.u.pool,1)};
 texUnit(1,poolTex);texUnit(2,dotsTex);texUnit(3,which?decorTex:targets[0].t);texUnit(4,which||!mirrorOn?decorTex:targets[1].t);texUnit(0,decorTex);
 common(hallPr);gl.uniform3fv(hallPr.u.chars,new Float32Array(chars.flatMap(k=>[k.x,k.y,k.z])));gl.uniform1f(hallPr.u.tm,clock);gl.uniform4fv(hallPr.u.MO,MOv);gl.uniform4fv(hallPr.u.MA,MAv);gl.uniform1i(hallPr.u.decor,0);gl.uniform1i(hallPr.u.dots,2);gl.uniform1i(hallPr.u.refl,3);gl.uniform1i(hallPr.u.mirr,4);
 gl.uniform1f(hallPr.u.pass_,which||(mirrorOn?0:.25));gl.uniform2f(hallPr.u.res,cv.width,cv.height);gl.uniform3fv(hallPr.u.HL,HL);
 gl.bindVertexArray(hallVao);gl.drawArrays(gl.TRIANGLES,0,which===2?nSolid:nSolid+nWall);if(which!==1)gl.drawArrays(gl.TRIANGLES,nSolid+nWall,nFloor);
 common(charPr);gl.bindTexture(gl.TEXTURE_2D,atlasTex);gl.uniform1i(charPr.u.atlas,0);gl.bindVertexArray(heroVao);
 for(const k of chars){if(!which&&hypot(k.x-cam[0],k.y-cam[1])<(k===player?.45:.5))continue;setPose(k);const a=PI-k.h,ca=cos(a),sa=sin(a),cr=cos(k.roll),sr=sin(k.roll),cp=cos(k.pit),sp=sin(k.pit);
  // turn to the heading, then lean into corners and with acceleration, pivoting on the floor under him
  const R=[ca*cr,sa*cr,-sr, ca*sr*sp-sa*cp,sa*sr*sp+ca*cp,cr*sp, ca*sr*cp+sa*sp,sa*sr*cp-ca*sp,cr*cp].map(v=>v*SC),ox=-1.25,oz=.238;
  gl.uniformMatrix4fv(charPr.u.model,false,new Float32Array([R[0],R[1],R[2],0,R[3],R[4],R[5],0,R[6],R[7],R[8],0,k.x+R[0]*ox+R[6]*oz,k.y+R[1]*ox+R[7]*oz,k.z+R[2]*ox+R[8]*oz,1]));gl.uniform4fv(charPr.u.B,pose);
  for(const nm of ['sweater','hair','skin','trousers','shirt'])gl.uniform3fv(charPr.u[nm],k[nm]);gl.drawElements(gl.TRIANGLES,info.indices,gl.UNSIGNED_INT,0)}
 gl.enable(gl.BLEND);gl.depthMask(false);
 if(!which){gl.blendFunc(gl.ONE,gl.SRC_ALPHA);gl.useProgram(hallPr.p);gl.bindTexture(gl.TEXTURE_2D,decorTex);gl.bindVertexArray(hallVao);gl.drawArrays(gl.TRIANGLES,nSolid+nWall+nFloor,nGlass)}
 const fy=which===2?-1:1,fz=which===1?-1:1;gl.useProgram(glowPr.p);gl.uniformMatrix4fv(glowPr.u.vp,false,vp);gl.uniform3f(glowPr.u.rt,view[0],view[4]*fy,view[8]*fz);gl.uniform3f(glowPr.u.upv,view[1],view[5]*fy,view[9]*fz);
 gl.blendFunc(gl.ONE,gl.ONE);gl.bindVertexArray(glowVao);
 for(const g of glows){gl.uniform3fv(glowPr.u.pos,g.p);gl.uniform1f(glowPr.u.size,g.r);gl.uniform3fv(glowPr.u.colr,g.c);gl.drawArrays(gl.TRIANGLES,0,6)}
 gl.disable(gl.BLEND);gl.depthMask(true);gl.bindVertexArray(null)}
let mirrorOn=true;
function draw(){const w=cv.clientWidth*min(devicePixelRatio||1,2)|0,hh=cv.clientHeight*min(devicePixelRatio||1,2)|0;if(testing){const ts=window.demo&&demo.size||[1280,720];cv.width=ts[0];cv.height=ts[1]}else if(cv.width!==w||cv.height!==hh){cv.width=w;cv.height=hh}
 const c=camera(),view=look(c.eye,c.at),vp=mmul(persp(c.fov,cv.width/cv.height,.2,90),view),e=c.eye;
 const L=new Float32Array(NL*4),LC=new Float32Array(NL*3);lamps.forEach((l,i)=>{L.set([...l.p,l.i*(1+l.fl*(sin(clock*7+i*2.1)+.6*sin(clock*17.3+i)))],i*4);LC.set(l.c,i*3)});
 const A=target(0,cv.width>>1,cv.height>>1);gl.viewport(0,0,A.w,A.h);scenePass(1,mmul(vp,MIRZ),[e[0],e[1],-e[2]],view,L,LC,e);
 // the mirror is only worth drawing when the camera looks toward the far wall
 mirrorOn=c.at[1]-e[1]>-.75*hypot(c.at[0]-e[0],c.at[1]-e[1],c.at[2]-e[2]);
 if(mirrorOn){const B=target(1,cv.width,cv.height);gl.viewport(0,0,B.w,B.h);scenePass(2,mmul(vp,MIRY),[e[0],2*RY-e[1],e[2]],view,L,LC,e)}
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);scenePass(0,vp,e,view,L,LC,e)}
let last=0;function loop(t){const dt=min(.05,(t-last)/1000||0);last=t;update(dt);draw();requestAnimationFrame(loop)}
(async()=>{const im=new Image;im.src=DATA.atlas;await im.decode();atlasTex=tex(im);decorTex=tex(art(im));sceneInit();
 $('start').onclick=()=>{$('title').style.display='none';reset()};addEventListener('keydown',e=>{if(e.code==='Enter'&&state==='intro')$('start').onclick()});
 // test hook: place the player, run the clock, optionally use a free camera, and return a picture
 window.demo={pos:()=>[player.x,player.y,state],shot(o){Object.assign(player,{x:o.x??player.x,y:o.y??player.y,h:o.h??player.h});if(o.v!==undefined){player.vx=sin(player.h)*o.v;player.vy=cos(player.h)*o.v}
  player.z=floorZ(player.x,player.y);if(o.x!==undefined){camX=player.x;camY=player.y;camZ=player.z}camYaw=o.yaw??(o.keep?camYaw:player.h);camPitch=o.pitch??.1;free=o.cam||null;state='play';lastLook=o.auto?-9:1e9;$('title').style.display='none';
  sim={f:o.f??((o.v||0)>0?1:0),r:o.r??0,run:o.run??((o.v||0)>2),to:o.to};
  for(let i=0;i<(o.steps??60);i++){update(1/60);if(o.x!==undefined&&!o.move){player.x=o.x;player.y=o.y;camX=o.x;camY=o.y}}draw();return cv.toDataURL('image/jpeg',.93).split(',')[1]}};
 if(!testing)requestAnimationFrame(loop);else draw();if(hashArg.from&&!testing)$('start').onclick();window.ready=true})();
