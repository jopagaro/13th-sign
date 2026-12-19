'use strict';
// The 13th Sign: getting into and out of the 911, on wet tarmac at night. A small test scene for entercar.js.
// The engine part is the on-foot engine (wt-game/onfoot); the wet ground and the car's shading come from wt-game/altair-street. Lines marked ENTERCAR are the only ones the feature adds.
const DATA=window.DATA,testing=location.search.includes('test');
const cv=document.getElementById('scene'),gl=cv.getContext('webgl2',{antialias:true,alpha:false,preserveDrawingBuffer:testing});
const {sin,cos,min,max,abs,PI,hypot,atan2,exp,floor,sqrt,random}=Math;
const HT=60,SC=1.088,NL=10,NC=12;
const clamp=(x,a,b)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
function mmul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o}
function persp(fov,asp,n,f){const t=1/Math.tan(fov/2);return new Float32Array([t/asp,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0])}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=a=>{const l=hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]};
function look(e,c){const z=norm(sub(e,c)),x=norm(cross([0,0,1],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])}
function program(v,f){const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const sh=gl.createShader(t);gl.shaderSource(sh,'#version 300 es\nprecision highp float;precision highp int;\n#define NL '+NL+'\n#define NM '+moons.length+'\n#define NC '+NC+'\n'+s);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));gl.attachShader(p,sh)}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const k=gl.getActiveUniform(p,i).name.replace('[0]','');u[k]=gl.getUniformLocation(p,k)}return {p,u}}
// ---------- engine: interact spots, movable parts and doors (the scene section calls spot(), part() and door()) ----------
// INTERACT holds the places the player can use: {x,y,r,label,face,action}, action being 'use', 'pickup', 'sit', 'door' or a function(spot,player).
const INTERACT=[],DOORS=[],PARTS=[],spot=s=>(INTERACT.push(s),s);
// whatever f builds is kept out of the fixed hall mesh, so it can be moved (.move(4x4 matrix)) or hidden (.hide=1)
function part(f){const n=G.length;f();const p={v:G.splice(n),m:null,hide:0,dirty:0,move(m){this.m=m;this.dirty=1}};PARTS.push(p);return p}
// A hinged door. x,y: the middle of the doorway on the wall line. side: '+x','-x','+y' or '-y', the way through the door from where the player stands.
// It cuts the opening out of the wall, lines it, hangs a leaf that swings when used, and puts a dark room behind. Give the wall's run() a gap for it.
function door(o){
 const sd=typeof o.side==='string'?o.side:(o.side<0?'-':'+')+(o.ax||'x'),ax=sd[1],s=sd[0]==='-'?-1:1,hw=(o.width||.92)/2,top=o.height||2.1,c=ax==='x'?o.y:o.x,pos=ax==='x'?o.x:o.y;
 const P=(u,n,z)=>ax==='x'?[pos+s*n,c+u,z]:[c+u,pos+s*n,z],V=(u,n)=>ax==='x'?[s*n,u]:[u,s*n];
 const B=(n0,n1,u0,u1,z0,z1,m)=>box(...P(u0,n0,z0),...P(u1,n1,z1),m),Q=(a,b,cc,d,m,uv)=>quad(P(...a),P(...b),P(...cc),P(...d),m,uv);
 const rs=ax==='x'?-s:s,hs=(o.hinge==='right'?1:-1)*rs,lw=hw-.006,inw=o.opensIn!==false;   // rs: which way along the wall is the player's right; hs: the side the hinges are on
 if(o.frame!==false){B(-.085,0,-hw-.1,-hw,0,top+.1,13);B(-.085,0,hw,hw+.1,0,top+.1,13);B(-.085,0,-hw-.1,hw+.1,top,top+.1,13)}
 B(0,.14,-hw-.03,-hw,0,top,13);B(0,.14,hw,hw+.03,0,top,13);B(0,.14,-hw-.03,hw+.03,top,top+.03,13);B(-.03,.14,-hw,hw,0,.012,13);
 if(o.room!==false){const D=o.depth||3.4,ro=o.roomShift||0,rw=(o.roomWidth||2.9)/2,u0=ro-rw,u1=ro+rw,RH=o.roomHeight||2.75,e=-hs;
  // the shell fades to black with depth (uv.y is 1 at the door and 0 at the back); a night window and its patch of moonlight give it a far wall
  Q([u0,0,0],[u1,0,0],[u1,D,0],[u0,D,0],61,[1,0,1,1]);Q([u0,0,RH],[u1,0,RH],[u1,D,RH],[u0,D,RH],61,[0,0,0,1]);
  for(const u of [u0,u1])Q([u,0,0],[u,0,RH],[u,D,RH],[u,D,0],61,[0,0,0,1]);Q([u0,D,0],[u1,D,0],[u1,D,RH],[u0,D,RH],61,[0,0,0,0]);
  if(o.window!==false){Q([-.45*rs,D-.012,1.0],[.45*rs,D-.012,1.0],[.45*rs,D-.012,2.25],[-.45*rs,D-.012,2.25],9,[0,0,1,1]);B(D-.07,D,-.53,.53,.94,1.0,16);
   const m0=P(-.45,D-.2,0),mu=V(.9,0),mv=V(.25*hs,-2.2);moon(m0[0],m0[1],mu[0],mu[1],mv[0],mv[1])}
  if(o.furnish!==false){const g0=G.length;B(1.2,3.2,e*(rw-.03),e*(rw-.98),.16,.4,13);B(1.22,3.18,e*(rw-.05),e*(rw-.96),.4,.55,14);B(2.72,3.14,e*(rw-.12),e*(rw-.88),.55,.64,16);B(3.2,3.26,e*(rw-.03),e*(rw-.98),.16,.9,13);
   B(D-.62,D-.03,hs*.62,hs*(rw-.04),.72,.76,13);B(D-.6,D-.56,hs*.64,hs*.68,0,.72,13);B(D-.6,D-.56,hs*(rw-.1),hs*(rw-.06),0,.72,13);B(D-1.05,D-.62,hs*.8,hs*1.2,.42,.46,13);B(D-1.05,D-1.01,hs*.8,hs*1.2,.46,.92,13);
   // the furniture takes the room's darkness too: its materials become the room versions and each corner carries how deep in it is
   for(let i=g0;i<G.length;i+=9){G[i+7]=1-clamp(((ax==='x'?G[i]:G[i+1])-pos)*s/D,0,1);G[i+8]={13:62,14:63,16:64}[G[i+8]]}}}
 const kn=-hs*(hw-.1),leaf=part(()=>{B(-.04,.004,-lw,lw,.012,top-.008,13);
  for(const n of [-.042,.006]){const k2=n<0?n-.002:n+.002;Q([-lw*rs,n,.012],[lw*rs,n,.012],[lw*rs,n,top-.008],[-lw*rs,n,top-.008],4,[0,0,1,1]);Q([-.42,k2,.05],[.42,k2,.05],[.42,k2,.25],[-.42,k2,.25],5)}
  B(-.1,-.04,kn-.03,kn+.03,1.0,1.06,5);B(.004,.064,kn-.03,kn+.03,1.0,1.06,5);
  if(o.plate)Q([-.1*rs,-.045,1.61],[.1*rs,-.045,1.61],[.1*rs,-.045,1.71],[-.1*rs,-.045,1.71],8,o.plate)});
 const fv=V(-hs,0),nv=V(0,1),sg=(fv[0]*nv[1]-fv[1]*nv[0]>0?1:-1)*(inw?1:-1),st=P(-hs*.22,inw?-.66:-1.2,0),a0=P(-.2,-.5,0),a1=P(.2,o.room===false?.35:1.15,0);
 const d={x:o.x,y:o.y,ax,s,c,pos,hw,top,open:o.open?1:0,to:o.open?1:0,locked:!!o.locked,name:o.label||'door',leaf,pivot:P(hs*hw,-.018,0),sg,max:o.angle||1.75,on:o.on,
  area:[min(a0[0],a1[0]),min(a0[1],a1[1]),max(a0[0],a1[0]),max(a0[1],a1[1])]};
 d.spot=spot({x:st[0],y:st[1],r:o.r||1.25,look:[o.x,o.y],arc:1.35,face:ax==='x'?s*PI/2:s>0?0:PI,action:'door',door:d,get label(){return d.locked?d.name+' · locked':(d.to?'Close ':'Open ')+d.name}});DOORS.push(d);return d}
// cut the doorways out of every flat piece of wall lying in a door's wall plane (wallpaper and the like), keeping its pattern
function cutDoors(){for(const d of DOORS){const i0=d.ax==='x'?0:1,i1=1-i0,h0=d.c-d.hw,h1=d.c+d.hw;
 for(let q=G.length-54;q>=0;q-=54){const v=[0,1,2,5].map(k=>G.slice(q+k*9,q+k*9+9));if(v.some(a=>abs(a[i0]-d.pos)>.02))continue;
  const us=v.map(a=>a[i1]),zs=v.map(a=>a[2]),ua=min(...us),ub=max(...us),za=min(...zs),zb=max(...zs);if(ua>h1-1e-4||ub<h0+1e-4||za>d.top-1e-4||zb<1e-4)continue;
  // texture coordinates are affine across the piece: solve them from three of its corners
  const e1=[us[1]-us[0],zs[1]-zs[0]],e2=[us[3]-us[0],zs[3]-zs[0]],det=e1[0]*e2[1]-e1[1]*e2[0],out=[];
  const vert=(u,z)=>{const du=u-us[0],dz=z-zs[0],a=(du*e2[1]-dz*e2[0])/det,b=(dz*e1[0]-du*e1[1])/det,r=v[0].slice();r[i1]=u;r[2]=z;r[6]=v[0][6]+a*(v[1][6]-v[0][6])+b*(v[3][6]-v[0][6]);r[7]=v[0][7]+a*(v[1][7]-v[0][7])+b*(v[3][7]-v[0][7]);return r};
  for(const [x0,z0,x1,z1] of [[ua,za,min(ub,h0),zb],[max(ua,h1),za,ub,zb],[max(ua,h0),max(za,d.top),min(ub,h1),zb]])if(x1-x0>1e-4&&z1-z0>1e-4)for(const [u,z] of [[x0,z0],[x1,z0],[x1,z1],[x0,z0],[x1,z1],[x0,z1]])out.push(...vert(u,z));
  G.splice(q,54,...out)}}}
// called where the hall mesh is uploaded: cuts the doorways, then puts the movable parts after the fixed mesh in the same buffer
function sealScene(){cutDoors();const n=G.length/9;for(const p of PARTS){p.o=G.length/9;p.n=p.v.length/9;for(const x of p.v)G.push(x)}return n}

// ---------- layout ----------
// A quiet service road beside the Academy wall. y runs along the wall; the car stands at the kerb, its left side to the open tarmac.
const doors=[],lamps=[],glows=[],moons=[],KX=1.42,KH=.13,WX=4.3;
const SOD=[1,.66,.34],COOL=[.60,.74,1];
const lamp=(p,i,c,g,sp=0,fl=0)=>{const l={p,i,c:[...c],fl,sp};lamps.push(l);if(g)glows.push({p:g.p,r:g.r,c:(g.c||c).map(v=>v*(g.k||1))});return l};
const START={x:-4.6,y:-5.2,h:.62},BOXES=[];
const hashArg=(()=>{const o={};for(const kv of location.hash.slice(1).split('&')){const i=kv.indexOf('=');if(i>0)try{o[kv.slice(0,i)]=decodeURIComponent(kv.slice(i+1))}catch(e){}}return o})();
// ENTERCAR: where the car stands; its paint is the race car's own
const CARPOS={x:0,y:0,z:0,h:0};
let CAR=null;

// ---------- geometry ----------
const G=[];
function quad(a,b,c,d,m,uv){const n=norm(cross(sub(b,a),sub(d,a)));uv=uv||[0,0,1,1];const U=[[uv[0],uv[3]],[uv[2],uv[3]],[uv[2],uv[1]],[uv[0],uv[1]]],P=[a,b,c,d];for(const i of [0,1,2,0,2,3])G.push(...P[i],...n,...U[i],m)}
function box(xa,ya,za,xb,yb,zb,m){const x0=min(xa,xb),x1=max(xa,xb),y0=min(ya,yb),y1=max(ya,yb),z0=min(za,zb),z1=max(za,zb),p=(x,y,z)=>[x,y,z];
 quad(p(x0,y0,z0),p(x1,y0,z0),p(x1,y0,z1),p(x0,y0,z1),m);quad(p(x1,y1,z0),p(x0,y1,z0),p(x0,y1,z1),p(x1,y1,z1),m);
 quad(p(x0,y1,z0),p(x0,y0,z0),p(x0,y0,z1),p(x0,y1,z1),m);quad(p(x1,y0,z0),p(x1,y1,z0),p(x1,y1,z1),p(x1,y0,z1),m);
 quad(p(x0,y0,z1),p(x1,y0,z1),p(x1,y1,z1),p(x0,y1,z1),m);quad(p(x0,y1,z0),p(x1,y1,z0),p(x1,y0,z0),p(x0,y0,z0),m)}
// upright panels: px lies in a plane of constant x and faces dir along x, py likewise for y; pictures on them read left to right for whoever faces them
function px(x,dir,y0,y1,z0,z1,m,uv){const [a,b]=dir>0?[min(y0,y1),max(y0,y1)]:[max(y0,y1),min(y0,y1)];quad([x,a,z0],[x,b,z0],[x,b,z1],[x,a,z1],m,uv)}
function py(y,dir,x0,x1,z0,z1,m,uv){const [a,b]=dir<0?[min(x0,x1),max(x0,x1)]:[max(x0,x1),min(x0,x1)];quad([a,y,z0],[b,y,z0],[b,y,z1],[a,y,z1],m,uv)}
function pz(z,x0,y0,x1,y1,m,uv){quad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],m,uv)}

pz(0,-40,-60,KX,60,31);pz(KH,KX,-60,WX,60,32);px(KX,-1,-60,60,0,KH,34);box(KX-.001,-60,0,KX+.14,60,KH+.004,34);
// the wall: brick between stone piers, on a plinth, under a coping
px(WX,-1,-60,60,KH,2.5,33);box(WX-.05,-60,KH,WX+.2,60,.42,34);box(WX-.09,-60,2.5,WX+.35,60,2.62,34);box(WX-.05,-60,2.62,WX+.3,60,2.68,34);
for(let y=-57;y<60;y+=6){box(WX-.16,y-.28,KH,WX+.3,y+.28,2.72,33);box(WX-.2,y-.33,KH,WX+.3,y+.33,.46,34);box(WX-.24,y-.36,2.72,WX+.38,y+.36,2.84,34);box(WX-.14,y-.25,2.84,WX+.28,y+.25,2.94,34)}
// trees and the dark bulk of a hall beyond it, and the sky
px(WX+9,-1,-70,70,0,17,38,[0,0,1,1]);py(44,-1,-60,WX+9,0,12,38,[2,0,3,1]);py(-44,1,-60,WX+9,0,12,38,[4,0,5,1]);px(-38,1,-60,60,0,9,38,[6,0,7,1]);
// lamp posts: fluted iron, a lantern with a peaked cap
function post(x,y,on=1,z=KH){box(x-.15,y-.15,z,x+.15,y+.15,z+.22,35);box(x-.1,y-.1,z+.22,x+.1,y+.1,z+.75,35);box(x-.045,y-.045,z+.75,x+.045,y+.045,3.3,35);box(x-.28,y-.015,3.02,x+.28,y+.015,3.05,35);box(x-.1,y-.1,3.3,x+.1,y+.1,3.38,35);
 box(x-.13,y-.13,3.38,x+.13,y+.13,3.78,36);for(const a of [-.14,.12])for(const b of [-.14,.12])box(x+a,y+b,3.38,x+a+.02,y+b+.02,3.78,35);box(x-.19,y-.19,3.78,x+.19,y+.19,3.83,35);box(x-.11,y-.11,3.83,x+.11,y+.11,3.94,35);box(x-.025,y-.025,3.94,x+.025,y+.025,4.1,35);
 if(on)lamp([x,y,3.5],11,SOD,{p:[x,y,3.58],r:1.15,k:.9})}
post(3.4,-5.4);post(3.4,7.2);post(-9.5,1.5,1,0);post(3.4,20,0);post(3.4,-18,0);
glows.push({p:[3.4,20,3.58],r:1.1,c:[.7,.45,.22]},{p:[3.4,-18,3.58],r:1.1,c:[.7,.45,.22]});
lamp([-5,-6,6.5],9,COOL,null);lamp([-3.5,6,5],4.5,COOL,null);
const AREAS=[[-12,-11,WX-.45,12]],inA=(x,y)=>AREAS.some(a=>x>=a[0]&&x<=a[2]&&y>=a[1]&&y<=a[3]),floorZ=(x,y)=>x>KX?KH:0;
const CAM=[[-15,-15,WX-.4,16]],inC=(x,y)=>CAM.some(a=>x>=a[0]&&x<=a[2]&&y>=a[1]&&y<=a[3])&&!(abs(x-CARPOS.x)<.95&&abs(y-CARPOS.y)<2.25);
BOXES.push([CARPOS.x-1.1,CARPOS.y-2.5,CARPOS.x+1.1,CARPOS.y+2.45],[3.0,-5.8,3.8,-5.0],[3.0,6.8,3.8,7.6],[-9.9,1.1,-9.1,1.9]);
const hallCount=sealScene(),hallVao=gl.createVertexArray();gl.bindVertexArray(hallVao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(G),gl.STATIC_DRAW);
[[0,3,0],[1,3,12],[2,2,24],[3,1,32]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,36,o)});
const hallBuf=gl.getParameter(gl.ARRAY_BUFFER_BINDING);

// ---------- shaders ----------
const LIGHTS=`uniform vec4 L[NL];uniform vec4 LC[NL];
vec3 lights(vec3 w,vec3 N,vec3 V,float sh,out vec3 sp){vec3 d=vec3(0.);sp=vec3(0.);
 for(int i=0;i<NL;i++){vec3 l=L[i].xyz-w;float r2=dot(l,l);l*=inversesqrt(r2);float a=L[i].w/(1.+r2*.5)*mix(1.,smoothstep(.2,.8,l.z),LC[i].w);d+=LC[i].rgb*a*max(dot(N,l)*.78+.22,0.);sp+=LC[i].rgb*a*pow(max(dot(N,normalize(l+V)),0.),sh);}return d;}
const vec3 FOGC=vec3(.020,.028,.055);
vec3 grade(vec3 c,vec3 w,vec3 eye){float f=1.-exp(-length(eye-w)*.0034);c=mix(c,FOGC,f);c=1.-exp(-c*1.5);return pow(c,vec3(.95));}
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
// what a polished surface sees: a low orange-grey sky, the dark tree line, a warm band where the lamps stand
vec3 envc(vec3 R){float e=R.z;vec3 c=mix(vec3(.095,.078,.085),vec3(.014,.020,.045),smoothstep(0.,.5,e));float a=atan(R.x,R.y);c*=.35+.65*smoothstep(.06,.16,e+.05*sin(a*9.)+.03*sin(a*23.));
 c+=vec3(.42,.27,.13)*smoothstep(.10,.0,abs(e-.28))*smoothstep(.985,1.,cos(a*2.5+.6));return e>0.?c:vec3(.014,.016,.022)+vec3(.04,.03,.02)*smoothstep(-.5,0.,e);}`;
const hallPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec2 c;layout(location=3) in float d;
uniform mat4 vp;out vec3 w,n;out vec2 uv;flat out int k;void main(){w=a;n=b;uv=c;k=int(d+.5);gl_Position=vp*vec4(a,1.);}`,`
in vec3 w,n;in vec2 uv;flat in int k;uniform vec3 eye;uniform vec3 chars[NC];uniform vec4 VB;uniform sampler2D refl;uniform float tm,mir;uniform vec2 res;out vec4 frag;
${LIGHTS}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return .5*vn(p)+.25*vn(p*2.1)+.125*vn(p*4.3)+.0625*vn(p*8.7);}
void main(){
 if(mir>.5&&(w.z<.004||k==31||k==32))discard;
 vec3 V=normalize(eye-w),N=normalize(n);if(dot(V,N)<0.)N=-N;
 float al=abs(N.x)>.5?w.y:w.x;vec3 base=vec3(.5),emit=vec3(0.);float gloss=0.,sh=24.,wet=0.,rough=1.;
 if(k==31){vec2 p=w.xy;float g1=vn(p*70.),g2=fbm(p*1.3),pud=smoothstep(.43,.55,fbm(p*.42+3.)+.05*g2);
  base=vec3(.046,.047,.052)*(.55+.6*g1)*(.72+.56*g2);base*=1.-.5*smoothstep(.012,0.,abs(fbm(p*.55+9.)-.5));
  base=mix(base,vec3(.5,.5,.48)*(.6+.4*g1),smoothstep(.055,.04,abs(p.x+1.95))*(.25+.6*smoothstep(.25,.65,fbm(p*3.+5.)))*step(abs(p.y),40.)*step(.35,fract(p.y/4.6+.2)));
  base*=mix(1.,.55,pud);wet=pud;rough=mix(1.5,.22,pud);gloss=.15;sh=30.;}
 else if(k==32){vec2 q=w.xy/vec2(.92,.62);q.y+=.5*mod(floor(q.x),2.);vec2 f=min(fract(q),1.-fract(q))*vec2(.92,.62);base=vec3(.15,.148,.142)*(.7+.35*h(floor(q)))*(.75+.4*fbm(w.xy*5.))*(.45+.55*smoothstep(0.,.012,min(f.x,f.y)));wet=.35*smoothstep(.45,.6,fbm(w.xy*.8+20.));rough=1.2;gloss=.15;}
 else if(k==33){vec2 q=vec2(al/.215,w.z/.075);q.x+=.5*mod(floor(q.y),2.);vec2 f=min(fract(q),1.-fract(q))*vec2(.215,.075);float id=h(floor(q));base=mix(vec3(.20,.075,.050),vec3(.28,.125,.085),id)*(.65+.5*fbm(vec2(al,w.z)*9.));base=mix(vec3(.16,.145,.125),base,smoothstep(.003,.007,min(f.x,f.y)));
  base*=.5+.5*smoothstep(.2,.6,fbm(vec2(al*1.2,w.z*.25+4.)));gloss=.06;}
 else if(k==34){base=vec3(.30,.285,.25)*(.65+.5*fbm(vec2(al,w.z)*4.+w.xy*2.));gloss=.12;}
 else if(k==35){base=vec3(.018,.020,.021);gloss=.7;sh=34.;}
 else if(k==36){emit=vec3(1.,.70,.38)*(1.5+.5*smoothstep(.18,0.,abs(w.z-3.56)));base=vec3(0.);if(abs(w.y)>15.)emit*=.7;}
 else if(k==38){float x=abs(N.x)>.5?w.y:w.x,z=w.z,H=abs(N.x)>.5&&w.x>0.?11.:7.;float t=H*(.55+.5*fbm(vec2(x*.16+floor(uv.x)*7.,1.))+.22*fbm(vec2(x*.9,3.)))+.5*vn(vec2(x*5.,z*3.));if(z>t)discard;
  base=vec3(.010,.013,.012)*(.6+.8*fbm(vec2(x,z)*1.4));emit=vec3(.010,.012,.018)*smoothstep(2.,9.,z);}
 float ao=abs(N.z)<.5?.5+.5*smoothstep(0.,.9,w.z):1.;
 if(k==31||k==32){for(int i=0;i<NC;i++){float d=length(w.xy-chars[i].xy);ao*=1.-.62*smoothstep(.5,.08,d);}vec2 d=abs(w.xy-VB.xy)-VB.zw;float e=length(max(d,0.))+min(max(d.x,d.y),0.);ao*=1.-.92*smoothstep(.30,-.28,e);ao*=.6+.4*smoothstep(0.,.25,abs(w.x-1.42));}
 vec3 sp;vec3 d=lights(w,N,V,sh,sp);vec3 amb=mix(vec3(.020,.018,.020),vec3(.030,.036,.055),N.z*.5+.5);
 vec3 col=base*(amb+d)*ao+sp*gloss*ao+emit;
 if(k==31||k==32){
  // wet ground: the mirrored scene, smeared toward the eye, sharp where water stands; then long streaks under each lamp
  vec2 sc=gl_FragCoord.xy/res,p=w.xy,rip=vec2(vn(p*11.)-.5,vn(p*11.+17.3)-.5)+.6*vec2(vn(p*43.)-.5,vn(p*43.+5.)-.5);vec3 rf=vec3(0.);float tw=0.;
  for(int i=0;i<7;i++){float t=(float(i)-3.)/3.,wg=1.-.55*abs(t);rf+=texture(refl,sc+rip*vec2(.010,.028)*rough+vec2(0.,t*.05*rough)).rgb*wg;tw+=wg;}
  rf/=tw;rf*=1.+1.8*dot(rf,rf);float fr=mix(.08,1.,pow(1.-max(dot(V,N),0.),2.6))*mix(.40,1.,wet)*(k==32?.4:1.);col+=rf*fr*(.35+.65*ao);
  vec3 T=normalize(vec3(V.xy,0.)+1e-5),Bt=vec3(-T.y,T.x,0.),Np=normalize(vec3(rip*.10*rough,1.));vec3 st=vec3(0.);
  for(int i=0;i<NL;i++){vec3 l=L[i].xyz-w;float r2=dot(l,l);l*=inversesqrt(r2);float a=L[i].w/(1.+r2*.5);vec3 H=normalize(l+V);float hn=max(dot(H,Np),1e-3),ht=dot(H,T),hb=dot(H,Bt);
   st+=LC[i].rgb*a*exp(-(ht*ht/.05+hb*hb/mix(.0035,.0009,wet))/(hn*hn));}
  col+=st*mix(.40,.85,wet)*(k==32?.4:1.)*ao;}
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
 vec3 col=base*(vec3(.075,.085,.125)+d*.95)+sp*gloss+base*rim*(.25*d+vec3(.03,.04,.07));frag=vec4(grade(col,w,eye),1.);}`);
const carPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=3) in vec4 mat;uniform mat4 vp,model;out vec3 w,n,c;flat out int k;
void main(){vec4 p=model*vec4(a/9000.,1.);w=p.xyz;n=mat3(model)*b;c=mat.rgb/255.;k=int(mat.a+.5);gl_Position=vp*p;}`,`
in vec3 w,n,c;flat in int k;uniform vec3 eye,tint;uniform float mir;uniform vec2 lit;   // ENTERCAR: lit = (head, tail)
out vec4 frag;
${LIGHTS}
void main(){if(mir>.5&&w.z<.004)discard;vec3 V=normalize(eye-w),N=normalize(n+vec3(1e-6));if(dot(V,N)<0.)N=-N;vec3 R=reflect(-V,N);float fres=pow(1.-max(dot(N,V),0.),4.);
 vec3 base=c,emit=vec3(0.);float gloss=.05,sh=30.,env=0.,alpha=1.;
 if(k==1){gloss=.3;env=.08;}else if(k==2){gloss=1.2;sh=60.;env=.55;}else if(k==3){gloss=.5;sh=40.;env=.2;}
 else if(k==4){base=c*tint;gloss=1.5;sh=110.;env=.5;}
 else if(k==5){base=vec3(.006,.009,.014);gloss=1.8;sh=160.;env=1.;alpha=.30+.64*fres;}
 else if(k==6){base=c*.5;gloss=1.2;sh=70.;env=.5;emit=vec3(1.,.06,.03)*lit.y*1.5;}
 else if(k==7){base=c*.16;gloss=1.5;sh=90.;env=.7;emit=c.b>.5?vec3(1.,.93,.78)*(lit.x*3.2):vec3(1.,.42,.06)*lit.x*.35;}   // ENTERCAR: the lamps glow
 else if(k==8||k==9||k==15){gloss=.12;base=c*.8;}else if(k>9)base=c*.4;
 vec3 sp;vec3 d=lights(w,N,V,sh,sp);vec3 amb=mix(vec3(.028,.026,.03),vec3(.04,.05,.085),N.z*.5+.5);
 float under=.35+.65*smoothstep(.02,.4,w.z);
 vec3 col=base*(amb+d)*under+sp*gloss+envc(R)*env*(.10+.9*fres)*under+emit;
 frag=vec4(grade(col,w,eye),alpha);}`);
const glowPr=program(`layout(location=0) in vec2 a;uniform mat4 vp;uniform vec3 pos,rt,upv;uniform float size;out vec2 q;void main(){q=a;gl_Position=vp*vec4(pos+(rt*a.x+upv*a.y)*size,1.);}`,
`in vec2 q;uniform vec3 colr;uniform float soft;out vec4 frag;void main(){float d=length(q),s=smoothstep(1.,0.,d);frag=vec4(colr*mix((.5*exp(-d*d*5.)+.16*exp(-d*2.2))*smoothstep(1.,.6,d),s*s,soft),1.);}`);
const glowVao=gl.createVertexArray();gl.bindVertexArray(glowVao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
// ---------- hero mesh and animation ----------
const b64=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return a};
const info=DATA.info,bin=b64(DATA.bin),ANIM=new Float32Array(b64(DATA.anim).buffer),NB=info.bones,FS=NB*12;
const heroVao=gl.createVertexArray();gl.bindVertexArray(heroVao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,bin.subarray(0,info.verts*32),gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,32,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.BYTE,true,32,12);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,2,gl.UNSIGNED_SHORT,true,32,16);
gl.enableVertexAttribArray(3);gl.vertexAttribIPointer(3,4,gl.UNSIGNED_BYTE,32,20);gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,4,gl.UNSIGNED_BYTE,true,32,24);gl.enableVertexAttribArray(5);gl.vertexAttribPointer(5,4,gl.UNSIGNED_BYTE,false,32,28);
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(bin.slice(info.verts*32).buffer),gl.STATIC_DRAW);gl.bindVertexArray(null);
const pose=new Float32Array(FS);
// adds one clip to the pose at a weight; loops wrap round, one-shots (once) stop on their last frame
function sample(name,ph,wt,once){if(wt<=0)return;const [s,N]=info.clips[name],f=once?clamp(ph,0,1)*(N-1):(ph%1+1)%1*N,i=min(floor(f),N-1),j=once?min(i+1,N-1):(i+1)%N,t=f-floor(f),a=(s+i)*FS,b=(s+j)*FS;for(let k=0;k<FS;k++)pose[k]+=wt*(ANIM[a+k]*(1-t)+ANIM[b+k]*t)}
const WALK=1.35,RUN=4.0,CROUCH=.85,SPRINT=6.2,DW=info.dist.walk*SC,DR=info.dist.run*SC,DC=info.dist.crouchw*SC,DS=info.dist.sprint*SC,ease=(k,dt)=>1-exp(-k*dt);
// w: weights of idle, walk, jog and sprint. cr: how far into the crouch. tr: stepping round on the spot. st: on stairs. lay: clips played over the top (actions, sitting).
function makeChar(x,y,h,look_){return {x,y,z:0,h,v:0,vx:0,vy:0,roll:0,pit:0,w:[1,0,0,0],ph:random(),idle:random(),ci:random(),clip:'idle',crouch:false,cr:0,tr:0,st:0,hp:h,lay:[],...look_}}
// play a clip over the walking pose: fades in and out, loops or runs once (optionally only from second `from` of the clip)
function layer(c,clip,o={}){const l={clip,t:o.from||0,w:0,to:1,in:o.in??.18,out:o.out??.22,loop:!!o.loop,rate:o.rate||1};c.lay.push(l);return l}
// idle, walk, jog and sprint are mixed by speed, standing and crouched versions by the crouch; the stride is tied to the distance covered, so feet do not slide
function animate(c,dt){const v=c.v,e=ease(10,dt);c.cr+=((c.crouch?1:0)-c.cr)*ease(7,dt);
 const ws=mix(WALK,CROUCH,c.cr),wr=clamp((v-ws)/(RUN-ws),0,1),wsp=clamp((v-RUN)/(SPRINT-RUN),0,1),om=abs(angd(c.h,c.hp))/max(dt,1e-4);c.hp=c.h;
 c.tr+=((v<.6?clamp((om-.7)/2.2,0,1):0)-c.tr)*ease(9,dt);   // no turning clip in the library: he steps on the spot while he turns
 const ww=max(v<ws?clamp(v/(ws*.55),0,1):1-wr,.75*c.tr*(1-wr)),T=[1-ww-wr,ww,wr*(1-wsp),wr*wsp];
 c.ph+=(c.rev?-1:1)*dt*(max(v,.35)/(mix(mix(mix(DW,DC,c.cr),DR,wr),DS,wsp)*(1-.45*c.st))+c.tr*1.2);c.idle+=dt/info.dur[c.clip];c.ci+=dt/info.dur.crouch;for(let i=0;i<4;i++)c.w[i]+=(T[i]-c.w[i])*e;
 for(const l of c.lay){l.t+=dt*l.rate;l.w=l.to>l.w?min(l.to,l.w+dt/l.in):max(l.to,l.w-dt/l.out)}if(c.lay.length)c.lay=c.lay.filter(l=>l.to>0||l.w>0)}
function setPose(c){pose.fill(0);let L=0;for(const l of c.lay)L+=l.w;const n=L>1?1/L:1,b=(1-min(1,L))/(c.w[0]+c.w[1]+c.w[2]+c.w[3]),cr=c.cr;
 if(b>0){sample(c.clip,c.idle,b*c.w[0]*(1-cr));sample('crouch',c.ci,b*c.w[0]*cr);sample('walk',c.ph,b*c.w[1]*(1-cr));sample('crouchw',c.ph,b*c.w[1]*cr);sample('run',c.ph,b*c.w[2]);sample('sprint',c.ph,b*c.w[3])}
 for(const l of c.lay)sample(l.clip,l.t/info.dur[l.clip],l.w*n,!l.loop);
 if(c===player)CAR.pose(pose,ANIM)}   // ENTERCAR: the clip goes over whatever the engine has put there
const LOOKS=[{sweater:[.035,.05,.115],hair:[1,1,1],skin:[1,1,1],trousers:[.60,.52,.37],shirt:[.50,.62,.86]},
 {sweater:[.26,.035,.05],hair:[2.3,1.9,1.25],skin:[1.06,1.03,1.02],trousers:[.13,.14,.19],shirt:[.86,.86,.84]},
 {sweater:[.035,.14,.09],hair:[.42,.42,.5],skin:[.70,.64,.60],trousers:[.55,.50,.42],shirt:[.84,.80,.66]},
 {sweater:[.36,.37,.40],hair:[1.7,.85,.55],skin:[1.1,1.06,1.08],trousers:[.10,.12,.2],shirt:[.55,.25,.28]},
 {sweater:[.62,.56,.40],hair:[.7,.62,.55],skin:[.9,.86,.84],trousers:[.14,.13,.13],shirt:[.9,.9,.92]}];
const player=makeChar(START.x,START.y,START.h,LOOKS[0]);
const npcs=[],chars=[player];

// ENTERCAR: set up. The four lamps are the headlight pools, the red behind and the light in the roof; the halos are drawn with the scene's own
CAR=EnterCar({...CARPOS,data:DATA.ecar,clips:info.clips,stay:1,
 onSeated:()=>{$('toast').style.opacity=1},onOut:p=>{camX=p.x;camY=p.y;camYaw=p.h;camPitch=.1;lastLook=-9;camD=2.2;$('toast').style.opacity=0}});
CAR.mesh(gl,b64(DATA.car));INTERACT.push(CAR.spot);glows.push(...CAR.glows);for(const l of CAR.lights){l.sp=0;lamps.push(l)}
const tex=(im,rep)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,8);return t};
let atlasTex;
// the mirrored street is drawn into this at half size and read back by the wet ground
let rfb=null,rtex=null,rw=0,rh=0;
function mirrorTarget(w,h){if(rw===w&&rh===h)return;rw=w;rh=h;if(!rfb){rfb=gl.createFramebuffer();rtex=gl.createTexture();rfb.depth=gl.createRenderbuffer()}
 gl.bindTexture(gl.TEXTURE_2D,rtex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
 gl.bindRenderbuffer(gl.RENDERBUFFER,rfb.depth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);gl.bindFramebuffer(gl.FRAMEBUFFER,rfb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,rtex,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rfb.depth);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
// ---------- camera, input, game ----------
const keys={};let camYaw=START.h,camPitch=.1,dragging=false,state='intro',clock=0,free=null,sim=null,lastLook=-9,camD=2.9,camX=START.x,camY=START.y,camZ=0,fovK=0;
addEventListener('keydown',e=>{keys[e.code]=1;if(e.code==='KeyR'&&state==='done')reset();if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault()});addEventListener('keyup',e=>keys[e.code]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
// engine: E uses, C crouches (taps, read once by update)
const tap={use:0,crouch:0};let padWas={},camDrop=0,tipText='',clockWas=0;addEventListener('keydown',e=>{if(e.repeat)return;if(e.code==='KeyE')tap.use=1;if(e.code==='KeyC')tap.crouch=1});
const lookBy=(dx,dy,s)=>{camYaw+=dx*s;camPitch=clamp(camPitch+dy*s*.8,-.3,.65);lastLook=clock};
cv.addEventListener('pointerdown',e=>{dragging=true;if(state==='play'&&e.pointerType==='mouse'&&cv.requestPointerLock){const p=cv.requestPointerLock();p&&p.catch&&p.catch(()=>{})}});addEventListener('pointerup',()=>dragging=false);
addEventListener('pointermove',e=>{const lock=document.pointerLockElement===cv;if(lock||dragging)lookBy(e.movementX,e.movementY,lock?.0026:.005)});
const $=id=>document.getElementById(id);
function reset(){CAR.reset(player);Object.assign(player,{x:START.x,y:START.y,z:0,h:START.h,v:0,vx:0,vy:0});camZ=0;camYaw=START.h;camX=player.x;camY=player.y;state='play';clock=clockWas=0;lastLook=-9;$('toast').style.opacity=0;if(hashArg.from==='car'){CAR.sit(player);CAR.getOut(player)}}
const angd=(a,b)=>{let d=(a-b)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};
// walls stop only the part of a step that goes into them, so he slides along; furniture and people push him out the nearest side
const inDoor=(x,y,k)=>DOORS.some(d=>d.open>.6&&x>=d.area[0]-k&&x<=d.area[2]+k&&y>=d.area[1]-k&&y<=d.area[3]+k),okA=(x,y)=>inA(x,y)||inDoor(x,y,0),okC=(x,y)=>inC(x,y)||inDoor(x,y,.12);
function collide(c,ox,oy){if(!okA(c.x,c.y)){if(okA(c.x,oy)){c.y=oy;c.vy=0}else if(okA(ox,c.y)){c.x=ox;c.vx=0}else{c.x=ox;c.y=oy;c.vx=c.vy=0}}
 for(const [x0,y0,x1,y1] of BOXES)if(c.x>x0&&c.x<x1&&c.y>y0&&c.y<y1){const e=[c.x-x0,x1-c.x,c.y-y0,y1-c.y],i=e.indexOf(min(...e));if(i===0){c.x=x0;c.vx=min(c.vx,0)}else if(i===1){c.x=x1;c.vx=max(c.vx,0)}else if(i===2){c.y=y0;c.vy=min(c.vy,0)}else{c.y=y1;c.vy=max(c.vy,0)}}
 for(const n of npcs){const dx=c.x-n.x,dy=c.y-n.y,d=hypot(dx,dy);if(d<.5&&d>1e-4){const k=(.5-d)/d;c.x+=dx*k;c.y+=dy*k;const vn=(c.vx*dx+c.vy*dy)/d;if(vn<0){c.vx-=vn*dx/d;c.vy-=vn*dy/d}}}}
// the floor under a point, with steps eased by distance: he keeps a tread's height until its edge, then comes down (or up) across the next tread instead of popping.
// Finds the nearest riser up the slope and down it; works for any floorZ made of flat levels.
function ground(x,y){const z0=floorZ(x,y),e=.3,gx=floorZ(x+e,y)-floorZ(x-e,y),gy=floorZ(x,y+e)-floorZ(x,y-e),g=hypot(gx,gy);if(g<.02)return [z0,0];
 const ux=gx/g,uy=gy/g,far=.6,edge=sg=>{for(let t=.02;t<far;t+=.02){const z=floorZ(x+sg*ux*t,y+sg*uy*t);if(z!==z0){let lo=t-.02,hi=t;for(let i=0;i<6;i++){const m=(lo+hi)/2;floorZ(x+sg*ux*m,y+sg*uy*m)===z0?lo=m:hi=m}return [hi,z]}}return [far,z0]};
 const [b,zb]=edge(1),[a]=edge(-1),T=a<far&&b<far?a+b:.28;return [z0+max(0,zb-z0)*max(0,1-b/T-.25),a<far||b<far?1:0]}

// ---------- interaction: spots, one-shot actions, sitting, doors ----------
const tip=document.createElement('div');tip.style.cssText='position:absolute;left:0;right:0;bottom:15%;text-align:center;pointer-events:none;font:clamp(11px,1.2vw,17px) Georgia,serif;letter-spacing:.18em;text-transform:uppercase;color:#eadfc4;text-shadow:0 1px 3px #000;opacity:0;transition:opacity .15s';cv.parentNode.appendChild(tip);
function showTip(key,text){const t=text?key+'  '+text:'';if(t!==tipText){tipText=t;if(t)tip.innerHTML='<b style="display:inline-block;min-width:1.5em;margin-right:.7em;padding:.15em .35em;border:1px solid #c9a24a;border-radius:.3em;color:#c9a24a;letter-spacing:0">'+key+'</b>'+text;tip.style.opacity=t?1:0}}
// the spot in reach that he is roughly facing (standing right on it counts whichever way he faces)
function nearSpot(p){let best=null,bd=1e9;for(const s of INTERACT){if(s.off)continue;const d=hypot(s.x-p.x,s.y-p.y);if(d>(s.r||1)||d>bd||abs((s.z||0)-p.z)>1.2)continue;
  const l=s.look||[s.x,s.y];if(d>.4&&abs(angd(atan2(l[0]-p.x,l[1]-p.y),p.h))>(s.arc||1.25))continue;bd=d;best=s}return best}
const ACTS={use:{clip:'interact',hit:.42},pickup:{clip:'pickup',hit:.5},door:{clip:'interact',hit:.36,rate:1.25}};
// start using a spot: he walks to where he should stand, turns to face, then plays the action (or sits)
function useSpot(s){const p=player;if(p.job)return;if(typeof s.action==='function'){s.action(s,p);return}
 const kind=s.action||'use',dx=s.x-p.x,dy=s.y-p.y,d=hypot(dx,dy)||1e-4;let at=s.stand,face=s.face;
 if(kind==='sit'){face=face??p.h;at=at||[s.x+sin(face)*.34,s.y+cos(face)*.34]}
 else if(kind==='door'){at=at||[s.x,s.y];const dd=s.door;if(dd.to&&!dd.locked&&inDoor(p.x,p.y,0)&&!inA(p.x,p.y))return}   // not while he stands in the doorway
 else{const reach=s.reach??.6;at=at||(d>reach+.08?[s.x-dx/d*reach,s.y-dy/d*reach]:[p.x,p.y]);face=face??atan2(s.x-at[0],s.y-at[1])}
 p.crouch=false;p.job={s,kind,ph:'go',t:0,at,face}}
// play a one-shot on the player from scene code: act('interact',{face,hit,on(){...}})
function act(clip,o={}){const p=player;if(p.job)return;p.job={s:{on:o.on,clip,hit:o.hit,rate:o.rate},kind:'use',ph:'turn',t:0,at:[p.x,p.y],face:o.face??p.h}}
function clearMoves(){const p=player;p.job=null;p.lay=[];p.crouch=false;p.sitting=0;p.seat=null;p.lock=p.ghost=p.rev=0;p.go=null;for(const d of DOORS)d.to=d.open0||0;for(const s of INTERACT)if(s.item){s.off=0;s.item.hide=0}}
function stepJob(dt,inp,used){const p=player,j=p.job;p.go=null;p.lock=p.ghost=p.rev=0;if(!j)return;j.t+=dt;p.lock=1;
 const s=j.s,d=hypot(j.at[0]-p.x,j.at[1]-p.y),next=ph=>{j.ph=ph;j.t=0},slide=(x,y,sp)=>{const dx=x-p.x,dy=y-p.y,l=hypot(dx,dy),st=min(l,sp*dt);p.ghost=1;if(l<.012){p.vx=p.vy=0;return 1}p.x+=dx/l*st;p.y+=dy/l*st;p.vx=dx/l*sp;p.vy=dy/l*sp;return 0};
 if(j.ph==='go'){if(d<.1||j.t>4||(j.t>.5&&p.v<.06))next('turn');else p.go=j.at}
 else if(j.ph==='turn'){p.h+=clamp(angd(j.face,p.h)*ease(9,dt),-5.5*dt,5.5*dt);
  if((abs(angd(j.face,p.h))<.05&&p.v<.2)||j.t>1.5){p.h=j.face;if(j.kind==='sit')next('back');else{const a={...ACTS[j.kind]||ACTS.use};for(const k of ['clip','hit','rate','from','len'])if(s[k]!==undefined)a[k]=s[k];
    j.dur=(a.len??info.dur[a.clip]-(a.from||0))/(a.rate||1);j.hit=(a.hit??.5)*j.dur;j.l=layer(p,a.clip,{rate:a.rate,from:a.from});if(s.low)j.l2=layer(p,'crouch',{loop:1,in:.3,out:.3});next('act')}}}
 else if(j.ph==='act'){if(j.l2)j.l2.to=j.t<j.dur-.4?.5:0;
  if(!j.done&&j.t>=j.hit){j.done=1;if(j.kind==='door'){const dd=s.door;if(dd.locked)dd.rattle=.45;else{dd.to=dd.to?0:1;dd.on&&dd.on(dd,p)}}else{if(s.item)s.item.hide=1;if(s.item||s.once)s.off=1}s.on&&s.on(s,p)}
  if(j.t>=j.dur-.2){j.l.to=0;if(j.l2)j.l2.to=0;p.job=null}}
 else if(j.ph==='back'){p.rev=1;if(slide(s.x,s.y,.55)||j.t>2){j.l=layer(p,'sitin',{in:.12});next('sitin')}}   // a step back to the seat, then down
 else if(j.ph==='sitin'){p.ghost=1;p.vx=p.vy=0;p.sitting=1;if(j.t>=info.dur.sitin-.25){j.l.out=.25;j.l.to=0;j.l=layer(p,s.talk?'sittalk':'sit',{loop:1,in:.25});p.seat=s;s.on&&s.on(s,p,'down');next('sit')}}
 else if(j.ph==='sit'){p.ghost=1;if(j.t>.5&&(inp>.3||used)){j.l.out=.15;j.l.to=0;j.l=layer(p,'sitout',{in:.15,out:.25});p.seat=null;s.on&&s.on(s,p,'up');next('sitout')}}
 else if(j.ph==='sitout'){p.ghost=1;if(j.t>=info.dur.sitout-.25){j.l.to=0;p.idle=0;p.sitting=0;next('leave')}}
 else if(j.ph==='leave'){if(slide(j.at[0],j.at[1],.9)||j.t>2)p.job=null}}
function stepDoors(dt){for(const d of DOORS){if(d.open0===undefined)d.open0=d.to;if(d.open===d.to&&d.leaf.m&&!(d.rattle>0))continue;d.open+=clamp(d.to-d.open,-dt/.9,dt/.8);d.rattle=max(0,(d.rattle||0)-dt);   // a locked door rattles in its frame when tried
  const t=d.open,a=d.sg*(d.max*t*t*(3-2*t)+.012*sin(d.rattle*60)*min(1,d.rattle*6)),ca=cos(a),sa=sin(a),[hx,hy]=d.pivot;d.leaf.move([ca,sa,0,0,-sa,ca,0,0,0,0,1,0,hx-ca*hx+sa*hy,hy-sa*hx-ca*hy,0,1])}}
function putPart(p){const o=new Float32Array(p.v),m=p.m;if(m)for(let i=0;i<o.length;i+=9){const x=o[i],y=o[i+1],z=o[i+2],a=o[i+3],b=o[i+4],c=o[i+5];
  o[i]=m[0]*x+m[4]*y+m[8]*z+m[12];o[i+1]=m[1]*x+m[5]*y+m[9]*z+m[13];o[i+2]=m[2]*x+m[6]*y+m[10]*z+m[14];o[i+3]=m[0]*a+m[4]*b+m[8]*c;o[i+4]=m[1]*a+m[5]*b+m[9]*c;o[i+5]=m[2]*a+m[6]*b+m[10]*c}
 gl.bindBuffer(gl.ARRAY_BUFFER,hallBuf);gl.bufferSubData(gl.ARRAY_BUFFER,p.o*36,o);p.dirty=0}
// people drawn besides the scene's own: a stealth module's guards, given the fields a character needs the first time they are seen
function guards(){const G2=window.Stealth&&window.Stealth.guards||[];for(const g of G2)if(!g.lay){const ev=typeof g.v!=='number';Object.assign(g,{...makeChar(g.x,g.y,g.h||0,LOOKS[2]),...g});g.v=g.v||0;g._ev=ev;g._x=g.x;g._y=g.y}return G2}
function pad(){const g=navigator.getGamepads&&[...navigator.getGamepads()].find(p=>p&&p.connected);if(!g)return null;const dz=v=>abs(v||0)<.15?0:v,b=i=>g.buttons[i]&&g.buttons[i].pressed;
 return {f:-dz(g.axes[1]),r:dz(g.axes[0]),lx:dz(g.axes[2]),ly:dz(g.axes[3]),run:!!(b(2)||b(7)||b(10)),use:!!b(0),crouch:!!b(1)}}
function update(dt){if(clock<clockWas)clearMoves();clock+=dt;clockWas=clock;const p=player;   // the scene's reset() winds the clock back: put doors, items and the player's moves back too
 let f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),r=(keys.KeyD?1:0)-(keys.KeyA?1:0),run=keys.ShiftLeft||keys.ShiftRight;
 const turn=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0);if(turn){camYaw+=turn*2.1*dt;lastLook=clock}
 const g=pad();if(g){f+=g.f;r+=g.r;run=run||g.run;if(g.lx||g.ly)lookBy(g.lx*dt*60,g.ly*dt*60,.045);if(g.use&&!padWas.use)tap.use=1;if(g.crouch&&!padWas.crouch)tap.crouch=1}padWas=g||{};
 if(sim){f=sim.f;r=sim.r;run=sim.run}if(state!=='play'){f=r=0;tap.use=tap.crouch=0}
 // crouch toggles; running stands him up; E uses the spot in reach
 const inp=min(1,hypot(f,r)),near=p.job||state!=='play'?null:nearSpot(p),used=tap.use;if(tap.crouch&&!p.job)p.crouch=!p.crouch;if(run&&inp)p.crouch=false;if(used&&near)useSpot(near);tap.use=tap.crouch=0;stepJob(dt,inp,used);
 // the velocity eases toward where the stick or keys point, so starts, stops and changes of direction carry momentum
 const to=p.go||(!p.lock&&sim&&sim.to),m=p.lock&&!p.go?0:to?1:inp,want=to?atan2(to[0]-p.x,to[1]-p.y):camYaw+atan2(r,f),v0=hypot(p.vx,p.vy),k=ease(m?(run?4.5:6.5):9,dt);
 // from a standstill he turns on the spot before stepping off; on stairs and crouched he is slower
 const diff=m?abs(angd(want,p.h)):0,piv=v0<.7&&diff>.8?clamp(1-(diff-.8)/.8,0,1):1,top=(p.go?min(WALK,.25+3*hypot(to[0]-p.x,to[1]-p.y)):p.crouch?CROUCH:run?mix(RUN,2.3,p.st):mix(WALK,.95,p.st))*m*piv;
 if(!p.ghost){p.vx+=((m?sin(want)*top:0)-p.vx)*k;p.vy+=((m?cos(want)*top:0)-p.vy)*k;const ox=p.x,oy=p.y;p.x+=p.vx*dt;p.y+=p.vy*dt;collide(p,ox,oy)}
 p.v=hypot(p.vx,p.vy);const [gz,gs]=ground(p.x,p.y);p.st+=(gs-p.st)*ease(8,dt);p.z+=(gz-p.z)*ease(14,dt);camZ+=(p.z-camZ)*ease(6,dt);
 const h0=p.h;if(!p.lock||p.go){if(p.v>.25)p.h+=angd(atan2(p.vx,p.vy),p.h)*ease(11,dt);else if(m)p.h+=clamp(angd(want,p.h)*ease(8,dt),-5.5*dt,5.5*dt)}
 const om=angd(p.h,h0)/max(dt,1e-4),acc=(p.v-v0)/max(dt,1e-4);p.roll+=(clamp(-om*p.v*.028,-.16,.16)-p.roll)*ease(7,dt);p.pit+=(clamp(acc*.012,-.05,.07)+.006*p.v-p.pit)*ease(6,dt);
 camX+=(p.x-camX)*ease(12,dt);camY+=(p.y-camY)*ease(12,dt);fovK+=((p.v>WALK+.4?1:0)-fovK)*ease(3,dt);camDrop+=(p.cr*.5+(p.sitting?.36:0)-camDrop)*ease(5,dt);
 if(m&&!p.ghost&&clock-lastLook>1.1)camYaw+=angd(p.h,camYaw)*ease(1.6,dt)*(.5+.5*cos(angd(p.h,camYaw)));
 if(p.sitting&&p.job&&clock-lastLook>1.1)camYaw+=angd(p.job.face+PI-.5,camYaw)*ease(2.2,dt);   // seated, the camera comes round to his front, where the room is
 const ct=camTarget();camD=ct.dist<camD?ct.dist:camD+(ct.dist-camD)*ease(4,dt);
 // what other systems read: busy (in an action or seated), noise (0 still or crouched, 1 walking, 2 running), height for line of sight
 p.busy=!!p.job;p.mode=p.job?p.job.ph:'';p.noise=p.v<.3||p.cr>.5?0:p.v>WALK+.6?2:1;p.height=mix(1.86,1.25,p.cr);
 const sp=p.job?null:state==='play'?nearSpot(p):null;showTip(p.job?'W A S D':g?'A':'E',p.job?(p.job.ph==='sit'?'Stand up':''):sp?sp.label:'');
 if(window.Stealth&&window.Stealth.update)window.Stealth.update(dt,p);for(const q of guards())if(q._ev){q.v+=(hypot(q.x-q._x,q.y-q._y)/max(dt,1e-4)-q.v)*ease(8,dt);q._x=q.x;q._y=q.y}
 stepDoors(dt);
 CAR.update(dt,p,used);if(CAR.prompt())showTip(g?'A':'E',CAR.prompt());else if(CAR.busy)showTip('','');   // ENTERCAR: walks him in, plays the clips, moves the door
 for(const c of chars)animate(c,dt);for(const c of guards())animate(c,dt);
 $('goal').textContent=CAR.state==='idle'?'The car':CAR.state==='seated'?'Engine running':''}
function camTarget(){const t=[camX,camY,1.52+camZ-camDrop],d=[sin(camYaw)*cos(camPitch),cos(camYaw)*cos(camPitch),-sin(camPitch)];let dist=3.0;
 for(let s=.15;s<=3.01;s+=.15)if(!okC(t[0]-d[0]*s,t[1]-d[1]*s)){let a=s-.15,b=s;for(let i=0;i<5;i++){const m=(a+b)/2;okC(t[0]-d[0]*m,t[1]-d[1]*m)?a=m:b=m}dist=a;break}
 if(d[2]<-1e-4)dist=min(dist,(HT-.3-t[2])/-d[2]);if(d[2]>1e-4)dist=min(dist,(t[2]-.25-min(0,camZ))/d[2]);return {t,d,dist:max(dist,.6)}}
function camera(){if(free)return free;const cc=CAR.camera();if(cc)return cc;   // ENTERCAR: its own shots while he is busy with it
 const {t,d,dist:far}=camTarget(),dist=min(camD,far);let o=.32*min(1,dist/2);if(!okC(t[0]-d[0]*dist+d[1]*o,t[1]-d[1]*dist-d[0]*o))o=0;const sx=d[1]*o,sy=-d[0]*o;
 return {eye:[t[0]-d[0]*dist+sx,t[1]-d[1]*dist+sy,t[2]-d[2]*dist+.12],at:[t[0]+sx,t[1]+sy,t[2]+.1],fov:.95+.07*fovK}}
// everything once: ground and walls, the car, the player, glass, halos. mir = 1 draws it upside down for the wet ground
function pass(vp,eye,view,mir,L,LC){
 const common=pr=>{gl.useProgram(pr.p);gl.uniformMatrix4fv(pr.u.vp,false,vp);gl.uniform3fv(pr.u.eye,eye);gl.uniform4fv(pr.u.L,L);gl.uniform4fv(pr.u.LC,LC);if(pr.u.mir)gl.uniform1f(pr.u.mir,mir)};
 const cs=new Float32Array(NC*3).fill(1e6),at=CAR.at(player);cs.set([at[0],at[1],player.z]);
 common(hallPr);gl.uniform3fv(hallPr.u.chars,cs);gl.uniform4f(hallPr.u.VB,CARPOS.x,CARPOS.y,.84,2.08);gl.uniform2f(hallPr.u.res,cv.width,cv.height);
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,mir?atlasTex:rtex);gl.uniform1i(hallPr.u.refl,1);gl.activeTexture(gl.TEXTURE0);
 gl.bindVertexArray(hallVao);gl.drawArrays(gl.TRIANGLES,0,hallCount);
 common(carPr);gl.uniform3f(carPr.u.tint,1.1,.80,.55);gl.uniform2f(carPr.u.lit,CAR.lit.head,CAR.lit.tail);CAR.draw(gl,carPr.u.model,'opaque');   // ENTERCAR
 common(charPr);gl.bindTexture(gl.TEXTURE_2D,atlasTex);gl.uniform1i(charPr.u.atlas,0);gl.bindVertexArray(heroVao);
 for(const k of chars){if(!CAR.busy&&hypot(k.x-eye[0],k.y-eye[1])<.45)continue;setPose(k);const a=PI-k.h,ca=cos(a),sa=sin(a),cr=cos(k.roll),sr=sin(k.roll),cp=cos(k.pit),sp=sin(k.pit);
  const R=[ca*cr,sa*cr,-sr, ca*sr*sp-sa*cp,sa*sr*sp+ca*cp,cr*sp, ca*sr*cp+sa*sp,sa*sr*cp-ca*sp,cr*cp].map(v=>v*SC),ox=-1.25,oz=.238;
  gl.uniformMatrix4fv(charPr.u.model,false,new Float32Array([R[0],R[1],R[2],0,R[3],R[4],R[5],0,R[6],R[7],R[8],0,k.x+R[0]*ox+R[6]*oz,k.y+R[1]*ox+R[7]*oz,k.z+R[2]*ox+R[8]*oz,1]));gl.uniform4fv(charPr.u.B,pose);
  for(const nm of ['sweater','hair','skin','trousers','shirt'])gl.uniform3fv(charPr.u[nm],k[nm]);gl.drawElements(gl.TRIANGLES,info.indices,gl.UNSIGNED_INT,0)}
 gl.enable(gl.BLEND);gl.depthMask(false);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);common(carPr);if(!window.NOGLASS)CAR.draw(gl,carPr.u.model,'glass');   // ENTERCAR
 gl.useProgram(glowPr.p);gl.uniformMatrix4fv(glowPr.u.vp,false,vp);gl.uniform3f(glowPr.u.rt,view[0],view[4],view[8]);gl.uniform3f(glowPr.u.upv,view[1],view[5],view[9]);
 gl.blendFunc(gl.ONE,gl.ONE);gl.bindVertexArray(glowVao);
 for(const g of glows){gl.uniform3fv(glowPr.u.pos,g.p);gl.uniform1f(glowPr.u.size,g.r);gl.uniform3fv(glowPr.u.colr,g.c);gl.uniform1f(glowPr.u.soft,0);gl.drawArrays(gl.TRIANGLES,0,6)}
 gl.disable(gl.BLEND);gl.depthMask(true);gl.bindVertexArray(null)}
function draw(){const w=cv.clientWidth*min(devicePixelRatio||1,2)|0,hh=cv.clientHeight*min(devicePixelRatio||1,2)|0;if(testing){const z=window.demo&&demo.size||[1280,720];if(cv.width!==z[0]||cv.height!==z[1]){cv.width=z[0];cv.height=z[1]}}else if(cv.width!==w||cv.height!==hh){cv.width=w;cv.height=hh}
 const c=camera(),view=look(c.eye,c.at),vp=mmul(persp(c.fov,cv.width/cv.height,.08,300),view);
 const L=new Float32Array(NL*4),LC=new Float32Array(NL*4);lamps.forEach((l,i)=>{L.set([...l.p,l.i],i*4);LC.set([...l.c,l.sp],i*4)});
 gl.enable(gl.DEPTH_TEST);gl.clearColor(.021,.024,.037,1);
 mirrorTarget(cv.width>>1,cv.height>>1);gl.bindFramebuffer(gl.FRAMEBUFFER,rfb);gl.viewport(0,0,rw,rh);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 const flip=new Float32Array([1,0,0,0,0,1,0,0,0,0,-1,0,0,0,0,1]);pass(mmul(vp,flip),[c.eye[0],c.eye[1],-c.eye[2]],view,1,L,LC);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);pass(vp,c.eye,view,0,L,LC)}
let last=0;function loop(t){const dt=min(.05,(t-last)/1000||0);last=t;update(dt);draw();requestAnimationFrame(loop)}
(async()=>{const im=new Image;im.src=DATA.atlas;await im.decode();atlasTex=tex(im);
 $('start').onclick=()=>{$('title').style.display='none';reset()};addEventListener('keydown',e=>{if(e.code==='Enter'&&state==='intro')$('start').onclick()});if(hashArg.from)$('start').onclick();
 // test hook: place the player, run the clock, optionally use a free camera, and return a picture
 // key:'e'|'c' taps a key, crouch sets the crouch, clip+ph freezes one clip on him for inspection, hud draws the prompt into the picture
 window.SCENE={player,npcs,spots:INTERACT,doors:DOORS,parts:PARTS,AREAS,BOXES,CAM,floorZ,ground,act,layer,useSpot,clips:info.clips};
 window.demo={pos:()=>[player.x,player.y,state],info:()=>({car:CAR.state,t:CAR.t,door:CAR.door,x:player.x,y:player.y,z:player.z,h:player.h,v:player.v,crouch:player.crouch,noise:player.noise,busy:player.busy,mode:player.mode,tip:tipText,doors:DOORS.map(d=>+d.open.toFixed(2)),st:player.st,hidden:PARTS.filter(q=>q.hide).length,spots:INTERACT.filter(q=>!q.off).length,guards:guards().length}),
  shot(o){if(o.size)demo.size=o.size;Object.assign(player,{x:o.x??player.x,y:o.y??player.y,h:o.h??player.h});if(o.v!==undefined){player.vx=sin(player.h)*o.v;player.vy=cos(player.h)*o.v}
  if(o.x!==undefined){if(o.v===undefined)player.vx=player.vy=0;player.z=ground(player.x,player.y)[0];camX=player.x;camY=player.y;camZ=player.z;player.hp=player.h}camYaw=o.yaw??(o.keep?camYaw:player.h);camPitch=o.pitch??(o.keep?camPitch:.1);if(o.reset)reset();if(o.sit)CAR.sit(player);if(o.car)CAR.freeze(player,o.car[0],o.car[1]);free=o.cam||null;if(o.ccam){const M=o.ccam;free={eye:CAR.W(...M.eye),at:CAR.W(...M.at),fov:M.fov}}if(o.night!==undefined)lamps.slice(0,5).forEach((l,i)=>l.i=(l.i0??=l.i)*o.night);window.NOGLASS=o.noglass;state='play';lastLook=o.auto?-9:1e9;$('title').style.display='none';
  sim={f:o.f??((o.v||0)>0?1:0),r:o.r??0,run:o.run??((o.v||0)>2),to:o.to};if(o.job===0)clearMoves();if(o.crouch!==undefined)player.crouch=!!o.crouch;if(o.key==='e')tap.use=1;if(o.key==='c')tap.crouch=1;
  for(let i=0;i<(o.steps??60);i++){update(1/60);if(o.x!==undefined&&!o.move){player.x=o.x;player.y=o.y;camX=o.x;camY=o.y}}
  if(o.nodraw)return '';
  if(o.clip){player.lay=[{clip:o.clip,t:(o.ph||0)*info.dur[o.clip],w:1,to:1,in:1,out:1,loop:0,rate:0}]}draw();if(o.clip)player.lay=[];
  if(!o.hud)return cv.toDataURL('image/jpeg',.93).split(',')[1];
  const c2=demo.c2||(demo.c2=document.createElement('canvas')),x=c2.getContext('2d');c2.width=cv.width;c2.height=cv.height;x.drawImage(cv,0,0);
  if(tipText){const [key,text]=tipText.split('  ');const fs=c2.height/720;x.scale(fs,fs);x.font='22px Georgia';x.textBaseline='middle';const kw=max(34,x.measureText(key).width+18),tw=x.measureText(text.toUpperCase()).width+text.length*3.6,x0=(1280-kw-14-tw)/2,y0=720*.82;
   x.shadowColor='#000';x.shadowBlur=6;x.strokeStyle=x.fillStyle='#c9a24a';x.lineWidth=1.5;x.strokeRect(x0,y0-18,kw,36);x.textAlign='center';x.fillText(key,x0+kw/2,y0+1);x.textAlign='left';x.fillStyle='#eadfc4';try{x.letterSpacing='3.6px'}catch(e){}x.fillText(text.toUpperCase(),x0+kw+14,y0+1)}
  return c2.toDataURL('image/jpeg',.93).split(',')[1]}};
 if(!testing)requestAnimationFrame(loop);else draw();window.ready=true})();
