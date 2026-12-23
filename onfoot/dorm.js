'use strict';
// The 13th Sign: dorm hall walking demo. One file of WebGL 2, no libraries.
const DATA=window.DATA,testing=location.search.includes('test');
const cv=document.getElementById('scene'),gl=cv.getContext('webgl2',{antialias:true,alpha:false,preserveDrawingBuffer:testing});
const {sin,cos,min,max,abs,PI,hypot,atan2,exp,floor,sqrt,random}=Math;
const W=3.6,HW=W/2,LEN=40,HT=3.3,SC=1.088,NL=20,NC=12;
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
// North Hall, second floor. The corridor runs along y. A common room opens off its right side (y 21 to 29) and the stair landing off its left (y 0 to 7).
const LX=7.0,LY0=21,LY1=29,SX=-6.2,SY=7,WELL=2.2,TOP=-2.9,STEP=.26,RISE=.17,NSTEP=9,BAY=.55,BAYS=[11,17];
const doors=[],lamps=[],glows=[],moons=[];
[[1,11],[1,15],[1,19],[-1,14],[-1,23],[-1,27],[1,32.5],[-1,32.5],[1,36.5],[-1,36.5]].forEach(([s,y],i)=>doors.push({s,y,n:201+i,lit:[1,0,1,0,0,1,1,0,0,1][i],real:i===1||i===7}));   // two of them really open
const WARM=[1,.72,.42],COOL=[.42,.55,1],FIRE=[1,.48,.18];
const lamp=(p,i,c,g,fl=.03)=>{lamps.push({p,i,c,fl});if(g)glows.push({p:g.p,r:g.r,c})};
// a patch of moonlight on the floor: corner, the edge along the window, and the direction it is thrown
function moon(x,y,ux,uy,vx,vy){const d=ux*vy-vx*uy;moons.push({o:[x,y,0,0],a:[vy/d,-vx/d,-uy/d,ux/d]})}

// ---------- hall geometry ----------
const G=[];
function quad(a,b,c,d,m,uv){const n=norm(cross(sub(b,a),sub(d,a)));uv=uv||[0,0,1,1];const U=[[uv[0],uv[3]],[uv[2],uv[3]],[uv[2],uv[1]],[uv[0],uv[1]]],P=[a,b,c,d];for(const i of [0,1,2,0,2,3])G.push(...P[i],...n,...U[i],m)}
function box(xa,ya,za,xb,yb,zb,m){const x0=min(xa,xb),x1=max(xa,xb),y0=min(ya,yb),y1=max(ya,yb),z0=min(za,zb),z1=max(za,zb),p=(x,y,z)=>[x,y,z];
 quad(p(x0,y0,z0),p(x1,y0,z0),p(x1,y0,z1),p(x0,y0,z1),m);quad(p(x1,y1,z0),p(x0,y1,z0),p(x0,y1,z1),p(x1,y1,z1),m);
 quad(p(x0,y1,z0),p(x0,y0,z0),p(x0,y0,z1),p(x0,y1,z1),m);quad(p(x1,y0,z0),p(x1,y1,z0),p(x1,y1,z1),p(x1,y0,z1),m);
 quad(p(x0,y0,z1),p(x1,y0,z1),p(x1,y1,z1),p(x0,y1,z1),m);quad(p(x0,y1,z0),p(x1,y1,z0),p(x1,y0,z0),p(x0,y0,z0),m)}
const cell=i=>[(i%4)/4,floor(i/4)/4,(i%4+1)/4,floor(i/4)/4+.25];
// upright panels: px lies in a plane of constant x and faces dir along x, py likewise for y; pictures on them read left to right for whoever faces them
function px(x,dir,y0,y1,z0,z1,m,uv){const [a,b]=dir>0?[min(y0,y1),max(y0,y1)]:[max(y0,y1),min(y0,y1)];quad([x,a,z0],[x,b,z0],[x,b,z1],[x,a,z1],m,uv)}
function py(y,dir,x0,x1,z0,z1,m,uv){const [a,b]=dir<0?[min(x0,x1),max(x0,x1)]:[max(x0,x1),min(x0,x1)];quad([a,y,z0],[b,y,z0],[b,y,z1],[a,y,z1],m,uv)}
function pz(z,x0,y0,x1,y1,m,uv){quad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],m,uv)}
// boxes placed against a wall: d is the distance out from it, t the position along it from the centre c
const onWall=(ax,pos,dir,c)=>(d0,d1,t0,t1,z0,z1,m)=>{const a=pos+dir*d0,b=pos+dir*d1;ax==='x'?box(a,c+t0,z0,b,c+t1,z1,m):box(c+t0,a,z0,c+t1,b,z1,m)};
const out=(ax,pos,dir,c,d,z)=>ax==='x'?[pos+dir*d,c,z]:[c,pos+dir*d,z];
const panel=(ax,pos,dir,d,a0,a1,z0,z1,m,uv)=>ax==='x'?px(pos+dir*d,dir,a0,a1,z0,z1,m,uv):py(pos+dir*d,dir,a0,a1,z0,z1,m,uv);
// one stretch of wall: paper, cornice, and (outside the gaps left for doors and windows) skirting, panelling, chair rail and picture rail
function run(ax,pos,dir,a0,a1,gaps=[],paper=0){const B=onWall(ax,pos,dir,0);panel(ax,pos,dir,0,a0,a1,0,HT,paper);B(0,.09,a0,a1,HT-.16,HT,16);
 let t=a0;const segs=[];for(const [g0,g1] of [...gaps].sort((p,q)=>p[0]-q[0])){if(g0>t)segs.push([t,g0]);t=g1}if(t<a1)segs.push([t,a1]);
 for(const [u,v] of segs){B(0,.03,u,v,0,1.0,1);B(0,.055,u,v,0,.14,13);B(0,.06,u,v,1.0,1.07,13);B(0,.04,u,v,2.62,2.66,13)}}
// corridor-only helpers kept for the doors and the far window
function wall(s,y,z,w,h,m,uv,off=.02){px(s*(HW-off),-s,y-w/2,y+w/2,z-h/2,z+h/2,m,uv)}
function endwall(far,x,z,w,h,m,uv,off=.02){py(far?LEN-off:off,far?-1:1,x-w/2,x+w/2,z-h/2,z+h/2,m,uv)}
function sconce(ax,pos,dir,c,lit=1){const B=onWall(ax,pos,dir,c);B(0,.03,-.07,.07,1.8,2.16,5);B(.03,.2,-.015,.015,1.9,1.93,5);B(.13,.27,-.07,.07,1.93,1.96,5);B(.14,.26,-.06,.06,1.96,2.2,6);
 const g={p:out(ax,pos,dir,c,.2,2.1),r:.55};if(lit)lamp(out(ax,pos,dir,c,.34,2.12),1.5,WARM,g);else glows.push({...g,c:WARM})}
function pendant(x,y,i=1.7){box(x-.012,y-.012,2.86,x+.012,y+.012,HT-.14,5);box(x-.13,y-.13,2.8,x+.13,y+.13,2.86,5);box(x-.11,y-.11,2.46,x+.11,y+.11,2.8,6);box(x-.13,y-.13,2.42,x+.13,y+.13,2.46,5);lamp([x,y,2.5],i,WARM,{p:[x,y,2.62],r:.7})}
const picture=(ax,pos,dir,c,z,w,h,uv)=>panel(ax,pos,dir,.035,c-w/2,c+w/2,z-h/2,z+h/2,8,uv);
// a window: night sky behind glazing bars, frame and sill, panelling below, and optionally a curtain each side under a pelmet
function win(ax,pos,dir,c,w,z0,z1,drapes=1){const B=onWall(ax,pos,dir,c),P=(d,t0,t1,a,b,m,uv)=>panel(ax,pos,dir,d,c+t0,c+t1,a,b,m,uv);
 P(.03,-w/2,w/2,z0,z1,9,[0,0,1,1]);B(0,.07,-w/2-.07,-w/2,z0-.07,z1+.07,13);B(0,.07,w/2,w/2+.07,z0-.07,z1+.07,13);B(0,.07,-w/2,w/2,z1,z1+.07,13);B(0,.12,-w/2-.1,w/2+.1,z0-.07,z0,16);
 B(0,.03,-w/2-.07,w/2+.07,0,z0-.07,1);B(0,.055,-w/2-.07,w/2+.07,0,.14,13);
 if(drapes){P(.11,-w/2-.42,-w/2+.08,.1,z1+.16,28);P(.11,w/2-.08,w/2+.42,.1,z1+.16,28);B(0,.17,-w/2-.48,w/2+.48,z1+.14,z1+.3,13)}}
function column(x,y){box(x-.14,y-.14,0,x+.14,y+.14,2.8,13);box(x-.18,y-.18,0,x+.18,y+.18,.16,13);box(x-.18,y-.18,2.64,x+.18,y+.18,2.8,13)}
// a three-seat leather sofa centred at cx, cy, facing dir along y
function sofa(cx,cy,len,dir){const h=len/2,b=(t0,t1,z0,z1,x0=-h,x1=h,m=20)=>box(cx+x0,cy+dir*t0,z0,cx+x1,cy+dir*t1,z1,m);
 b(-.45,-.22,.1,.9);b(-.22,.43,.1,.42);b(-.45,.43,.1,.64,-h,-h+.2);b(-.45,.43,.1,.64,h-.2,h);
 const cw=(len-.4)/3;for(let i=0;i<3;i++){b(-.2,.45,.42,.5,-h+.2+i*cw+.012,-h+.2+(i+1)*cw-.012);b(-.24,-.12,.5,.86,-h+.2+i*cw+.02,-h+.2+(i+1)*cw-.02)}
 for(const x of [-h+.04,h-.1])for(const t of [-.43,.37])b(t,t+.06,0,.1,x,x+.06,13)}
// a handrail that slopes with the stairs (runs in x and z, w thick along y)
function rail(a,b,y,w,h,m){const y0=y-w/2,y1=y+w/2;for(const dz of [0,h])quad([a[0],y0,a[1]+dz],[b[0],y0,b[1]+dz],[b[0],y1,b[1]+dz],[a[0],y1,a[1]+dz],m);for(const yy of [y0,y1])quad([a[0],yy,a[1]],[b[0],yy,b[1]],[b[0],yy,b[1]+h],[a[0],yy,a[1]+h],m)}

// floors, runner, rug and ceilings
pz(0,-HW,0,HW,LEN,2);pz(.006,-.78,1.2,.78,LEN-1.6,3);pz(HT,-HW,0,HW,LEN,7);
pz(0,HW,LY0,LX,LY1,2);pz(HT,HW,LY0,LX,LY1,7);pz(.005,2.75,22.6,5.95,27.4,19);
pz(0,SX,WELL,-HW,SY,2);pz(0,TOP,0,-HW,WELL,2);pz(HT,SX,0,-HW,SY,7);
// corridor walls, with the common room opening on the right and the landing and two window bays on the left
const gap=(s,a,b)=>doors.filter(d=>d.s===s&&d.y>a&&d.y<b).map(d=>[d.y-.56,d.y+.56]);
run('x',HW,-1,0,LY0,gap(1,0,LY0));run('x',HW,-1,LY1,LEN,gap(1,LY1,LEN));
{let y0=SY;for(const c of BAYS){run('x',-HW,1,y0,c-.9,gap(-1,y0,c-.9));y0=c+.9}run('x',-HW,1,y0,LEN,gap(-1,y0,LEN))}
run('y',LEN,-1,-HW,HW,[[-1.02,1.02]]);run('y',0,1,SX,HW);
for(let k=0;k<8;k++)box(-HW,1.4+5*k,HT-.2,HW,1.62+5*k,HT,13);
box(-.11,0,HT-.14,.11,LEN,HT,13);
// doors
doors.forEach((d,i)=>{const s=d.s,x=s*HW,y=d.y,xi=a=>[min(x,x-s*a),max(x,x-s*a)];let [a,b]=xi(.085);
 box(a,y-.56,0,b,y-.46,2.2,13);box(a,y+.46,0,b,y+.56,2.2,13);box(a,y-.56,2.1,b,y+.56,2.2,13);box(a,y-.56,2.56,b,y+.56,2.66,13);box(a,y-.56,2.2,b,y-.5,2.56,13);box(a,y+.5,2.2,b,y+.56,2.56,13);
 wall(s,y,2.38,1.0,.36,d.lit?18:17,[0,0,1,1],.04);
 if(d.real){door({x,y,side:s>0?'+x':'-x',frame:false,plate:[i/16,.75,(i+1)/16,.78125],label:'room '+d.n});return}
 wall(s,y,1.06,.92,2.08,4,[0,0,1,1],.04);wall(s,y,.15,.84,.2,5,null,.046);
 const ky=y+(s<0?.36:-.36);[a,b]=xi(.1);box(a,ky-.03,1.0,b,ky+.03,1.06,5);
 wall(s,y,1.66,.2,.1,8,[i/16,.75,(i+1)/16,.78125],.046);
 if(d.lit){const x0=s*(HW-.04),x1=s*(HW-.75);quad([x0,y-.42,.004],[x0,y+.42,.004],[x1,y+.42,.004],[x1,y-.42,.004],15,[0,0,1,1])}});
// far end: tall window over a radiator, a house banner each side
endwall(1,0,2.0,1.7,2.1,9,[0,0,1,1],.05);box(-.95,LEN-.09,.9,.95,LEN,.96,16);box(-.95,LEN-.07,3.05,.95,LEN,3.11,13);box(-.95,LEN-.07,.9,-.89,LEN,3.11,13);box(.89,LEN-.07,.9,.95,LEN,3.11,13);
moon(-.8,LEN-.4,1.6,0,.7,-6.5);lamp([0,LEN-1.2,2.2],2.4,COOL,null,0);
// window bays: a recess with a cushioned seat under a tall window, moonlight across the corridor floor
for(const c of BAYS){const xb=-HW-BAY;px(xb,1,c-.9,c+.9,0,HT,0);py(c-.9,1,xb,-HW,0,HT,13);py(c+.9,-1,xb,-HW,0,HT,13);pz(HT-.3,xb,c-.9,-HW,c+.9,13);pz(0,xb,c-.9,-HW,c+.9,2);
 box(-HW-.06,c-.9,HT-.3,-HW+.03,c+.9,HT,13);box(xb,c-.9,0,-HW+.03,c+.9,.48,1);box(xb,c-.9,.44,-HW+.05,c+.9,.48,13);box(xb,c-.86,.48,-HW,c+.86,.56,14);
 win('x',xb,1,c,1.3,.86,2.8,0);px(-HW-.07,1,c-.9,c-.62,.56,HT-.3,28);px(-HW-.07,1,c+.62,c+.9,.56,HT-.3,28);
 moon(-HW-.3,c-.6,0,1.2,2.9,.7);lamp([-1.45,c,1.7],1.1,COOL,null,0)}
// corridor lights and pictures
sconce('x',HW,-1,13);sconce('x',HW,-1,17);sconce('x',-HW,1,25);sconce('x',HW,-1,34.5);sconce('x',-HW,1,34.5);sconce('x',-HW,1,20);
pendant(0,9);pendant(0,30.5);pendant(0,37.5);
for(const [s,y,z,w,h,c] of [[1,8.2,1.75,1.5,1.0,1],[-1,8.6,1.72,1.6,1.1,3],[-1,29.75,1.75,1.4,1.1,0],[1,30.75,1.82,1.0,1.3,5],[-1,38.5,1.75,1.4,1.0,1],[1,38.6,1.8,1.0,1.0,2],
 [1,12.25,1.72,.5,.5,2],[1,13.75,1.72,.5,.5,6],[1,16.25,1.72,.5,.5,0],[1,17.75,1.72,.5,.5,5],[-1,19.1,1.72,.5,.5,6],[-1,20.9,1.72,.5,.5,1],[-1,24.2,1.72,.5,.5,5],[-1,25.8,1.72,.5,.5,2],
 [1,33.75,1.72,.5,.5,1],[1,35.25,1.72,.5,.5,0],[-1,33.75,1.72,.5,.5,2],[-1,35.25,1.72,.5,.5,6],[-1,12.68,1.72,.5,.6,5],[-1,15.35,1.72,.5,.6,0]])picture('x',s*HW,-s,y,z,w,h,cell(c));
// near end wall: the house plaque between two banners over a long bench
picture('y',0,1,0,1.95,1.5,1.08,[0,.5,.5,.86]);picture('y',0,1,-1.32,2.0,.5,1.3,cell(4));picture('y',0,1,1.32,2.0,.5,1.3,cell(4));
box(-.9,.03,.4,.9,.46,.46,13);box(-.86,.06,.46,.86,.44,.53,14);for(const xx of [-.86,.8])for(const yy of [.06,.38])box(xx,yy,0,xx+.06,yy+.06,.4,13);

// ---------- common room ----------
run('y',LY0,1,HW,LX,[],24);run('y',LY1,-1,HW,LX,[],24);run('x',LX,-1,LY0,LY1,[[21.78,23.12],[24,26],[26.88,28.22]],24);
column(HW,23.67);column(HW,26.33);column(HW,LY0);column(HW,LY1);box(HW-.14,LY0,2.8,HW+.14,LY1,HT,13);
for(const y of [23,25,27])box(HW+.14,y-.09,HT-.2,LX,y+.09,HT,13);box(4.26,LY0,HT-.16,4.44,LY1,HT,13);
// chimney breast, stone surround, fire, mantel and the chart of signs above it
box(6.62,24,0,LX,26,HT,24);box(6.53,23.91,HT-.16,LX,26.09,HT,16);box(6.59,24,0,6.62,26,.14,13);
px(6.612,-1,24.55,25.45,0,.9,29);px(6.6,-1,24.6,25.4,.03,.84,22,[0,0,1,1]);box(6.48,24.72,.03,6.6,25.28,.11,29);box(6.5,24.8,.11,6.58,25.2,.17,29);
for(const y of [24.66,25.34])box(6.44,y-.015,.03,6.47,y+.015,.3,5);
box(6.5,24.25,0,6.62,24.55,1.05,21);box(6.5,25.45,0,6.62,25.75,1.05,21);box(6.5,24.25,.9,6.62,25.75,1.15,21);box(6.36,24.13,1.15,6.64,25.87,1.22,13);box(6.1,24.15,0,6.62,25.85,.035,21);
picture('x',6.62,-1,25,2.05,1.25,1.25,cell(6));
for(const [y,hh] of [[24.35,.3],[24.6,.2],[25.5,.24],[25.68,.34]]){box(6.47,y-.035,1.22,6.54,y+.035,1.24,5);box(6.495,y-.01,1.24,6.515,y+.01,1.22+hh*.6,5);box(6.47,y-.035,1.22+hh*.6,6.54,y+.035,1.22+hh,5)}
lamp([6.15,25,.55],2.6,FIRE,{p:[6.5,25,.4],r:1.0},.14);
// tall windows either side of the fire
for(const c of [22.45,27.55]){win('x',LX,-1,c,1.2,.86,2.86);box(6.87,c-.5,.12,LX-.03,c+.5,.72,10);moon(LX-.1,c-.55,0,1.1,-2.5,c<25?.5:-.5);lamp([6.3,c,1.8],1.0,COOL,null,0)}
// bookcase wall
box(2.5,LY0,0,6.3,LY0+.36,2.62,13);py(LY0+.365,1,2.58,6.22,.1,2.5,23);box(2.44,LY0,2.62,6.36,LY0+.42,2.7,13);for(const x of [3.8,5.0])box(x-.03,LY0+.36,.1,x+.03,LY0+.38,2.5,13);
// opposite wall: sideboard with the cups, the crew photograph, banners
{const y=LY1;box(3.4,y-.44,.8,5.8,y-.03,.86,13);box(3.44,y-.4,.3,5.76,y-.06,.34,13);for(const xx of [3.44,5.7])for(const yy of [y-.42,y-.1])box(xx,yy,0,xx+.06,yy+.06,.8,13);
 [[-.7,.3],[-.25,.24],[.2,.44],[.75,.28]].forEach(([dx,hh])=>{const x=4.6+dx,yy=y-.24;box(x-.05,yy-.05,.86,x+.05,yy+.05,.89,5);box(x-.015,yy-.015,.89,x+.015,yy+.015,.86+hh*.45,5);box(x-.06,yy-.06,.86+hh*.45,x+.06,yy+.06,.86+hh,5)});
 picture('y',y,-1,4.6,1.85,1.7,1.15,cell(2));picture('y',y,-1,2.75,2.0,.5,1.3,cell(4));picture('y',y,-1,6.3,1.75,.62,.62,cell(7))}
picture('y',LY0,1,2.15,1.78,.5,.6,cell(5));
// seating round the fire
sofa(4.35,23.4,2.2,1);sofa(4.35,26.6,2.2,-1);
box(3.8,24.72,.36,4.9,25.28,.41,13);box(3.86,24.78,.16,4.84,25.22,.19,13);for(const xx of [3.83,4.81])for(const yy of [24.75,25.19])box(xx,yy,0,xx+.06,yy+.06,.36,13);
box(4.0,24.84,.41,4.3,25.04,.45,14);box(4.02,24.86,.45,4.28,25.02,.48,29);box(4.48,24.93,.41,4.72,25.13,.422,20);
// things to use: the car keys on the coffee table, seats on both sofas, the bench and a window seat
const carKeys=part(()=>{box(4.55,24.99,.422,4.6,25.07,.437,29);box(4.6,25.02,.422,4.66,25.04,.43,5);box(4.57,25.07,.422,4.585,25.1,.428,5);box(4.59,24.985,.437,4.6,24.995,.44,11)});
spot({x:4.6,y:25.03,r:1.05,label:'Take the car keys',action:'pickup',item:carKeys,low:1});
spot({x:4.95,y:23.8,r:1.1,face:0,label:'Sit',action:'sit'});spot({x:4.35,y:26.2,r:1.1,face:PI,label:'Sit',action:'sit'});spot({x:.5,y:.52,r:1.1,face:0,label:'Sit',action:'sit'});spot({x:-1.78,y:17,r:1.1,face:PI/2,label:'Sit',action:'sit'});
// chandelier and a reading lamp
box(4.34,24.99,2.66,4.36,25.01,HT-.16,5);box(4.0,24.97,2.6,4.7,25.03,2.64,5);box(4.32,24.65,2.6,4.38,25.35,2.64,5);
for(const [dx,dy] of [[-.35,0],[.35,0],[0,-.35],[0,.35]])box(4.35+dx-.05,25+dy-.05,2.64,4.35+dx+.05,25+dy+.05,2.82,6);lamp([4.35,25,2.5],2.0,WARM,{p:[4.35,25,2.72],r:.9});
box(6.42,21.72,0,6.58,21.88,.04,5);box(6.49,21.79,.04,6.51,21.81,1.4,5);box(6.36,21.66,1.4,6.64,21.94,1.7,6);lamp([6.3,22,1.5],1.2,WARM,{p:[6.5,21.8,1.55],r:.6});

// ---------- stair landing ----------
run('y',SY,-1,SX,-HW);run('x',SX,1,0,SY,[[.43,1.77],[3.63,5.57]]);column(-HW,SY);box(-HW-.14,0,2.8,-HW+.14,SY,HT,13);
win('x',SX,1,1.1,1.2,.6,2.9,0);win('x',SX,1,4.6,1.8,.86,2.9);box(SX+.03,3.9,.12,SX+.16,5.3,.72,10);moon(SX+.1,3.75,0,1.7,2.8,.8);lamp([SX+.7,4.6,1.9],1.5,COOL,null,0);
// the well: walls going down, nine steps with a runner, a half landing below
px(SX,1,0,WELL,-2.4,0,0);py(0,1,SX,TOP,-2.4,0,0);py(WELL,-1,SX,TOP,-2.4,0,13);pz(-NSTEP*RISE,SX,0,TOP-NSTEP*STEP,WELL,2);box(TOP-.02,0,-RISE,TOP+.03,WELL,0,13);box(SX,WELL-.03,-.22,TOP,WELL+.02,0,13);
for(let i=0;i<NSTEP;i++){const x1=TOP-i*STEP,zt=-(i+1)*RISE;box(x1-STEP-.02,0,zt-RISE,x1,WELL,zt,13);box(x1-STEP-.022,.5,zt-RISE+.01,x1+.002,1.7,zt+.006,14)}
rail([TOP+.1,.94],[TOP-NSTEP*STEP,.94-NSTEP*RISE],.07,.06,.07,13);for(let i=0;i<=3;i++){const x=TOP-i*NSTEP*STEP/3;box(x-.015,0,.94-i*NSTEP*RISE/3-.02,x+.015,.07,.94-i*NSTEP*RISE/3+.02,5)}
// balustrade round the well
box(SX,WELL+.04,0,TOP,WELL+.12,.08,13);box(SX,WELL+.03,.92,TOP+.04,WELL+.13,.99,13);for(let x=SX+.1;x<TOP-.1;x+=.135)box(x-.018,WELL+.062,.08,x+.018,WELL+.098,.92,16);
box(TOP-.08,WELL,0,TOP+.08,WELL+.16,1.12,13);box(TOP-.1,WELL-.02,1.12,TOP+.1,WELL+.18,1.17,13);box(TOP-.05,WELL+.03,1.17,TOP+.05,WELL+.13,1.25,5);
// long-case clock, lantern, light coming up the stairs
box(-4.85,SY-.32,0,-4.35,SY,.2,13);box(-4.8,SY-.28,.2,-4.4,SY,1.6,13);box(-4.87,SY-.34,1.6,-4.33,SY,2.2,13);box(-4.9,SY-.36,2.2,-4.3,SY,2.27,13);py(SY-.345,-1,-4.8,-4.4,1.7,2.1,8,cell(7));py(SY-.285,-1,-4.68,-4.52,.5,1.4,29);box(-4.61,SY-.3,.6,-4.59,SY-.29,1.3,5);box(-4.65,SY-.31,.55,-4.55,SY-.29,.65,5);
picture('y',SY,-1,-2.9,1.8,1.3,.95,cell(1));
box(-4.012,4.588,2.9,-3.988,4.612,HT,5);box(-4.14,4.46,2.84,-3.86,4.74,2.9,5);box(-4.12,4.48,2.44,-3.88,4.72,2.84,6);box(-4.14,4.46,2.4,-3.86,4.74,2.44,5);lamp([-4,4.6,2.45],1.9,WARM,{p:[-4,4.6,2.62],r:.75});
lamp([-5.3,1.1,-.9],1.3,WARM,null,.02);
const MOv=new Float32Array(moons.flatMap(m=>m.o)),MAv=new Float32Array(moons.flatMap(m=>m.a));
const hallCount=sealScene(),hallVao=gl.createVertexArray();gl.bindVertexArray(hallVao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(G),gl.STATIC_DRAW);
[[0,3,0],[1,3,12],[2,2,24],[3,1,32]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,36,o)});
const hallBuf=gl.getParameter(gl.ARRAY_BUFFER_BINDING);

// ---------- shaders ----------
const LIGHTS=`uniform vec4 L[NL];uniform vec3 LC[NL];
vec3 lights(vec3 w,vec3 N,vec3 V,float sh,out vec3 sp){vec3 d=vec3(0.);sp=vec3(0.);
 for(int i=0;i<NL;i++){vec3 l=L[i].xyz-w;float r2=dot(l,l);l*=inversesqrt(r2);float a=L[i].w/(1.+r2*.5);d+=LC[i]*a*max(dot(N,l)*.78+.22,0.);sp+=LC[i]*a*pow(max(dot(N,normalize(l+V)),0.),sh);}return d;}
vec3 grade(vec3 c,vec3 w,vec3 eye){float f=1.-exp(-length(eye-w)*.03);c=mix(c,vec3(.035,.03,.04),f);c=1.-exp(-c*1.5);return pow(c,vec3(.95));}`;
const hallPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec2 c;layout(location=3) in float d;
uniform mat4 vp;out vec3 w,n;out vec2 uv;flat out int k;void main(){w=a;n=b;uv=c;k=int(d+.5);gl_Position=vp*vec4(a,1.);}`,`
in vec3 w,n;in vec2 uv;flat in int k;uniform vec3 eye;uniform vec3 chars[NC];uniform sampler2D decor;uniform float tm;uniform vec4 MO[NM],MA[NM];out vec4 frag;
${LIGHTS}
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return .5*vn(p)+.25*vn(p*2.1)+.125*vn(p*4.3)+.0625*vn(p*8.7);}
float moon(vec2 p){float m=0.;for(int i=0;i<NM;i++){vec2 d=p-MO[i].xy,st=vec2(dot(d,MA[i].xy),dot(d,MA[i].zw));if(st.x>0.&&st.x<1.&&st.y>0.&&st.y<1.){vec2 g=abs(fract(st*vec2(3.,4.))-.5);m+=(1.-.75*step(.44,max(g.x,g.y)))*smoothstep(1.,.3,st.y)*smoothstep(0.,.05,st.y);}}return m;}
vec3 wood(vec2 p,vec3 c){float g=fbm(vec2(p.x*2.,p.y*36.));return c*(.6+.55*g+.09*sin(p.y*95.+g*9.));}
float panel(vec2 q,vec2 s){vec2 d=min(q-.075,s-.075-q);float e=min(d.x,d.y),bev=smoothstep(0.,.045,e);
 float tilt=d.x<d.y?(q.x<s.x*.5?.9:-.9):(q.y<s.y*.5?-1.:1.);return (1.-.55*smoothstep(.011,0.,abs(e)))*(1.+.17*step(0.,e)*(1.-bev)*tilt+.05*bev);}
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
 else if(k>=61&&k<=64){float dp=uv.y*uv.y;   // the unlit room behind a door: shell (floor where uv.x is 1), wood, cloth, linen, all fading to black with depth
  if(k==61&&uv.x>.5){base=wood(vec2(w.y,w.x),vec3(.36,.2,.10))*(.55+.45*smoothstep(0.,.004,min(fract(w.x/.115),1.-fract(w.x/.115))*.115));emit=base*vec3(.5,.62,1.)*.7*moon(w.xy);gloss=.4*dp;sh=70.;}
  else if(k==61)base=vec3(.40,.41,.47)*(.9+.2*fbm(vec2(al,w.z)*3.));
  else if(k==62){base=wood(abs(N.z)>.5?w.xy:vec2(w.z,al),vec3(.37,.20,.10));gloss=.2*dp;sh=40.;}
  else if(k==63)base=vec3(.05,.08,.19)*(.8+.4*vn(w.xy*60.));else base=vec3(.80,.77,.70);
  base*=.03+.5*dp;}
 float ao=(.5+.5*smoothstep(0.,.5,w.z))*(.62+.38*smoothstep(0.,.45,3.3-w.z));bool open=(w.x>0.&&w.y>21.&&w.y<29.)||(w.x<0.&&w.y<7.);if(abs(N.z)>.5&&abs(w.x)<1.8&&!open)ao*=.62+.38*smoothstep(0.,.5,1.8-abs(w.x));
 if(k==2||k==3||k==15||k==19){for(int i=0;i<NC;i++){float d=length(w.xy-chars[i].xy);ao*=1.-.6*smoothstep(.5,.08,d);}
  emit+=base*vec3(.5,.62,1.)*.6*moon(w.xy)*step(-.05,w.z);}
 vec3 sp;vec3 d=lights(w,N,V,sh,sp);vec3 col=base*(vec3(.17,.15,.15)+d)*ao+sp*gloss*ao+emit;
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
 vec3 col=base*(vec3(.16,.15,.18)+d*.95)+sp*gloss+base*rim*.25*d;frag=vec4(grade(col,w,eye),1.);}`);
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
 for(const l of c.lay)sample(l.clip,l.t/info.dur[l.clip],l.w*n,!l.loop)}
const LOOKS=[{sweater:[.035,.05,.115],hair:[1,1,1],skin:[1,1,1],trousers:[.60,.52,.37],shirt:[.50,.62,.86]},
 {sweater:[.26,.035,.05],hair:[2.3,1.9,1.25],skin:[1.06,1.03,1.02],trousers:[.13,.14,.19],shirt:[.86,.86,.84]},
 {sweater:[.035,.14,.09],hair:[.42,.42,.5],skin:[.70,.64,.60],trousers:[.55,.50,.42],shirt:[.84,.80,.66]},
 {sweater:[.36,.37,.40],hair:[1.7,.85,.55],skin:[1.1,1.06,1.08],trousers:[.10,.12,.2],shirt:[.55,.25,.28]},
 {sweater:[.62,.56,.40],hair:[.7,.62,.55],skin:[.9,.86,.84],trousers:[.14,.13,.13],shirt:[.9,.9,.92]}];
const player=makeChar(.2,35.5,PI,LOOKS[0]);
LOOKS.push({sweater:[.60,.57,.48],hair:[1.9,1.5,.9],skin:[1.04,1.0,1.0],trousers:[.09,.11,.18],shirt:[.2,.3,.6]},{sweater:[.05,.17,.11],hair:[.5,.45,.45],skin:[.8,.74,.7],trousers:[.5,.46,.38],shirt:[.9,.88,.84]});
const npcs=[{...makeChar(-.95,22,0,LOOKS[1]),a:9,b:33,dir:1,lane:-.95,wait:0},{...makeChar(.9,14,PI,LOOKS[2]),a:8.5,b:31,dir:-1,lane:.9,wait:0},
 {...makeChar(3.9,23.55,0,LOOKS[4]),still:1,clip:'sit'},{...makeChar(5.7,24.25,.14,LOOKS[3]),still:1,clip:'talk'},{...makeChar(5.9,25.7,PI+.14,LOOKS[5]),still:1},{...makeChar(-2.12,11,PI/2,LOOKS[6]),still:1,clip:'sit'}];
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
 return c}
const tex=(im,rep)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,8);return t};
let atlasTex,decorTex;

// ---------- camera, input, game ----------
const keys={};let camYaw=PI,camPitch=.1,dragging=false,state='intro',clock=0,free=null,sim=null,lastLook=-9,camD=2.9,camX=.2,camY=35.5,camZ=0,fovK=0;
addEventListener('keydown',e=>{keys[e.code]=1;if(e.code==='KeyR'&&state==='done')reset();if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault()});addEventListener('keyup',e=>keys[e.code]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
// engine: E uses, C crouches (taps, read once by update)
const tap={use:0,crouch:0};let padWas={},camDrop=0,tipText='',clockWas=0;addEventListener('keydown',e=>{if(e.repeat)return;if(e.code==='KeyE')tap.use=1;if(e.code==='KeyC')tap.crouch=1});
const lookBy=(dx,dy,s)=>{camYaw+=dx*s;camPitch=clamp(camPitch+dy*s*.8,-.3,.65);lastLook=clock};
cv.addEventListener('pointerdown',e=>{dragging=true;if(state==='play'&&e.pointerType==='mouse'&&cv.requestPointerLock){const p=cv.requestPointerLock();p&&p.catch&&p.catch(()=>{})}});addEventListener('pointerup',()=>dragging=false);
addEventListener('pointermove',e=>{const lock=document.pointerLockElement===cv;if(lock||dragging)lookBy(e.movementX,e.movementY,lock?.0026:.005)});
const $=id=>document.getElementById(id);
function reset(){Object.assign(player,{x:.2,y:35.5,z:0,h:PI,v:0,vx:0,vy:0});camZ=0;camYaw=PI;camX=player.x;camY=player.y;state='play';clock=0;lastLook=-9;$('end').style.opacity=0;$('toast').style.opacity=1;setTimeout(()=>$('toast').style.opacity=0,7000)}
const angd=(a,b)=>{let d=(a-b)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};
// where the player's centre may be: corridor, common room, landing, the strip to the stair head, the stairs
const AREAS=[[-1.42,.75,1.42,LEN-1],[-1.42,LY0+.75,LX-.45,LY1-.75],[SX+.45,WELL+.5,1.42,SY-.45],[TOP+.35,.6,1.42,WELL+.5],[SX+1.2,.5,TOP+.36,WELL-.32]],inA=(x,y)=>AREAS.some(a=>x>=a[0]&&x<=a[2]&&y>=a[1]&&y<=a[3]);
const BOXES=[[HW-.44,23.23,HW+.44,24.11],[HW-.44,25.89,HW+.44,26.77],[2.95,22.65,5.75,24.13],[2.95,25.87,5.75,27.35],[3.55,24.47,5.15,25.53],[6.15,23.85,LX,26.15],[6.1,21.4,LX,22.15]];
const floorZ=(x,y)=>x<TOP&&y<WELL?-min(NSTEP,floor((TOP-x)/STEP)+1)*RISE:0;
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
 if(!p.ghost){STEER.move(p,{m,top:top/max(piv,.05),want,k,dt,to,ground:(x,y)=>ground(x,y)[0]});/* motion-player: ../people/steer.js (its own pivot gate replaces piv; capped turn, stairs) */const ox=p.x,oy=p.y;p.x+=p.vx*dt;p.y+=p.vy*dt;collide(p,ox,oy)}
 p.v=hypot(p.vx,p.vy);const [gz,gs]=ground(p.x,p.y);p.st+=(gs-p.st)*ease(8,dt);p.z+=(gz-p.z)*ease(14,dt);camZ+=(p.z-camZ)*ease(6,dt);
 const h0=p.h;if(!p.lock||p.go)STEER.turn(p,dt);else STEER.reset(p);   // motion-player: capped, eased turn (was: chased the velocity at 11/s, 5.5 rad/s on the spot)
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
 for(const n of npcs){if(n.still){n.v=0;continue}const goal=n.dir>0?n.b:n.a,th=n.dir>0?0:PI;
  if(n.wait>0){n.wait-=dt;n.v+=(0-n.v)*min(1,dt*6);if(n.wait<1.2)n.h+=angd(th,n.h)*min(1,dt*4)}
  else{n.h+=angd(th,n.h)*min(1,dt*5);n.v+=(1.15-n.v)*min(1,dt*3);let lane=n.lane;if(abs(n.y-player.y)<2.2&&abs(lane-player.x)<.7)lane+=lane>player.x?.35:-.35;n.x+=(clamp(lane,-1.35,1.35)-n.x)*min(1,dt*2);n.y+=cos(n.h)*n.v*dt;if((n.dir>0&&n.y>goal)||(n.dir<0&&n.y<goal)){n.dir*=-1;n.wait=2.5}}}
 for(const c of chars)animate(c,dt);for(const c of guards())animate(c,dt);
 if(state==='play'){$('goal').textContent='Stairs · '+hypot(p.x-TOP,p.y-1.1).toFixed(0)+' m';if(p.x<TOP-1.2&&p.y<WELL){state='done';$('end').style.opacity=1}}}
// where the camera may be: inside the three rooms, a little off the walls
const CAM=[[-HW+.34,.34,HW-.34,LEN-.36],[-HW+.34,LY0+.36,LX-.36,LY1-.36],[SX+.36,.34,HW-.34,SY-.36]],inC=(x,y)=>CAM.some(a=>x>=a[0]&&x<=a[2]&&y>=a[1]&&y<=a[3]);
function camTarget(){const t=[camX,camY,1.52+camZ-camDrop],d=[sin(camYaw)*cos(camPitch),cos(camYaw)*cos(camPitch),-sin(camPitch)];let dist=3.0;
 for(let s=.15;s<=3.01;s+=.15)if(!okC(t[0]-d[0]*s,t[1]-d[1]*s)){let a=s-.15,b=s;for(let i=0;i<5;i++){const m=(a+b)/2;okC(t[0]-d[0]*m,t[1]-d[1]*m)?a=m:b=m}dist=a;break}
 if(d[2]<-1e-4)dist=min(dist,(HT-.3-t[2])/-d[2]);if(d[2]>1e-4)dist=min(dist,(t[2]-.25-min(0,camZ))/d[2]);return {t,d,dist:max(dist,.6)}}
function camera(){if(free)return free;const {t,d,dist:far}=camTarget(),dist=min(camD,far);let o=.32*min(1,dist/2);if(!okC(t[0]-d[0]*dist+d[1]*o,t[1]-d[1]*dist-d[0]*o))o=0;const sx=d[1]*o,sy=-d[0]*o;
 return {eye:[t[0]-d[0]*dist+sx,t[1]-d[1]*dist+sy,t[2]-d[2]*dist+.12],at:[t[0]+sx,t[1]+sy,t[2]+.1],fov:.95+.07*fovK}}
function draw(){const w=cv.clientWidth*min(devicePixelRatio||1,2)|0,hh=cv.clientHeight*min(devicePixelRatio||1,2)|0;if(testing){const z=window.demo&&demo.size||[1280,720];if(cv.width!==z[0]||cv.height!==z[1]){cv.width=z[0];cv.height=z[1]}}else if(cv.width!==w||cv.height!==hh){cv.width=w;cv.height=hh}
 gl.viewport(0,0,cv.width,cv.height);gl.clearColor(.02,.02,.03,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
 const c=camera(),view=look(c.eye,c.at),vp=mmul(persp(c.fov,cv.width/cv.height,.2,90),view);
 const L=new Float32Array(NL*4),LC=new Float32Array(NL*3);lamps.forEach((l,i)=>{L.set([...l.p,l.i*(1+l.fl*(sin(clock*7+i*2.1)+.6*sin(clock*17.3+i)))],i*4);LC.set(l.c,i*3)});
 const common=pr=>{gl.useProgram(pr.p);gl.uniformMatrix4fv(pr.u.vp,false,vp);gl.uniform3fv(pr.u.eye,c.eye);gl.uniform4fv(pr.u.L,L);gl.uniform3fv(pr.u.LC,LC)};
 common(hallPr);const people=[...chars,...guards()],cs=new Float32Array(NC*3).fill(1e6);people.slice(0,NC).forEach((k,i)=>cs.set([k.x,k.y,k.z],i*3));gl.uniform3fv(hallPr.u.chars,cs);gl.uniform1f(hallPr.u.tm,clock);gl.uniform4fv(hallPr.u.MO,MOv);gl.uniform4fv(hallPr.u.MA,MAv);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,decorTex);gl.uniform1i(hallPr.u.decor,0);
 for(const q of PARTS)if(q.dirty)putPart(q);
 gl.bindVertexArray(hallVao);gl.drawArrays(gl.TRIANGLES,0,hallCount);for(const q of PARTS)if(!q.hide)gl.drawArrays(gl.TRIANGLES,q.o,q.n);
 common(charPr);gl.bindTexture(gl.TEXTURE_2D,atlasTex);gl.uniform1i(charPr.u.atlas,0);gl.bindVertexArray(heroVao);
 for(const k of people){if(hypot(k.x-c.eye[0],k.y-c.eye[1])<(k===player?.45:.5))continue;setPose(k);const a=PI-k.h,ca=cos(a),sa=sin(a),cr=cos(k.roll),sr=sin(k.roll),cp=cos(k.pit),sp=sin(k.pit);
  // turn to the heading, then lean into corners and with acceleration, pivoting on the floor under him
  const R=[ca*cr,sa*cr,-sr, ca*sr*sp-sa*cp,sa*sr*sp+ca*cp,cr*sp, ca*sr*cp+sa*sp,sa*sr*cp-ca*sp,cr*cp].map(v=>v*SC),ox=-1.25,oz=.238;
  gl.uniformMatrix4fv(charPr.u.model,false,new Float32Array([R[0],R[1],R[2],0,R[3],R[4],R[5],0,R[6],R[7],R[8],0,k.x+R[0]*ox+R[6]*oz,k.y+R[1]*ox+R[7]*oz,k.z+R[2]*ox+R[8]*oz,1]));gl.uniform4fv(charPr.u.B,pose);
  for(const nm of ['sweater','hair','skin','trousers','shirt'])gl.uniform3fv(charPr.u[nm],k[nm]);gl.drawElements(gl.TRIANGLES,info.indices,gl.UNSIGNED_INT,0)}
 gl.useProgram(glowPr.p);gl.uniformMatrix4fv(glowPr.u.vp,false,vp);gl.uniform3f(glowPr.u.rt,view[0],view[4],view[8]);gl.uniform3f(glowPr.u.upv,view[1],view[5],view[9]);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);gl.bindVertexArray(glowVao);
 for(const g of glows){gl.uniform3fv(glowPr.u.pos,g.p);gl.uniform1f(glowPr.u.size,g.r);gl.uniform3fv(glowPr.u.colr,g.c);gl.drawArrays(gl.TRIANGLES,0,6)}
 gl.disable(gl.BLEND);gl.depthMask(true);gl.bindVertexArray(null)}
let last=0;function loop(t){const dt=min(.05,(t-last)/1000||0);last=t;update(dt);draw();requestAnimationFrame(loop)}
(async()=>{const im=new Image;im.src=DATA.atlas;await im.decode();atlasTex=tex(im);decorTex=tex(art(im));
 $('start').onclick=()=>{$('title').style.display='none';reset()};addEventListener('keydown',e=>{if(e.code==='Enter'&&state==='intro')$('start').onclick()});
 // test hook: place the player, run the clock, optionally use a free camera, and return a picture
 // key:'e'|'c' taps a key, crouch sets the crouch, clip+ph freezes one clip on him for inspection, hud draws the prompt into the picture
 window.SCENE={player,npcs,spots:INTERACT,doors:DOORS,parts:PARTS,AREAS,BOXES,CAM,floorZ,ground,act,layer,useSpot,clips:info.clips};
 window.demo={pos:()=>[player.x,player.y,state],info:()=>({x:player.x,y:player.y,z:player.z,h:player.h,v:player.v,crouch:player.crouch,noise:player.noise,busy:player.busy,mode:player.mode,tip:tipText,doors:DOORS.map(d=>+d.open.toFixed(2)),st:player.st,hidden:PARTS.filter(q=>q.hide).length,spots:INTERACT.filter(q=>!q.off).length,guards:guards().length}),
  shot(o){if(o.size)demo.size=o.size;Object.assign(player,{x:o.x??player.x,y:o.y??player.y,h:o.h??player.h});if(o.v!==undefined){player.vx=sin(player.h)*o.v;player.vy=cos(player.h)*o.v}
  if(o.x!==undefined){if(o.v===undefined)player.vx=player.vy=0;player.z=ground(player.x,player.y)[0];camX=player.x;camY=player.y;camZ=player.z;player.hp=player.h}camYaw=o.yaw??(o.keep?camYaw:player.h);camPitch=o.pitch??(o.keep?camPitch:.1);free=o.cam||null;state='play';lastLook=o.auto?-9:1e9;$('title').style.display='none';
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
