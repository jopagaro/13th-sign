'use strict';
// The 13th Sign: North Hall, second floor. The floor, the people, the camera and the controls. What happens on it is in night.js. WebGL 2, no libraries.
const DATA=window.DATA,testing=location.search.includes('test');
const cv=document.getElementById('scene'),gl=cv.getContext('webgl2',{antialias:true,alpha:false,preserveDrawingBuffer:testing});
const {sin,cos,min,max,abs,PI,hypot,atan2,exp,floor,sqrt,random}=Math;
const W=3.6,HW=W/2,LEN=40,HT=3.3,SC=1.088,NL=23,NC=8;
// shadow maps: every lamp sees the room in six square pictures of SRES pixels, from SN to SF metres; SK widens each a touch so their edges overlap
const SRES=512,SK=1+8/SRES,SN=.12,SF=32;
const clamp=(x,a,b)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
function mmul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o}
function persp(fov,asp,n,f){const t=1/Math.tan(fov/2);return new Float32Array([t/asp,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0])}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=a=>{const l=hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]};
function look(e,c){const z=norm(sub(e,c)),x=norm(cross([0,0,1],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])}
function program(v,f){const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const sh=gl.createShader(t);gl.shaderSource(sh,'#version 300 es\nprecision highp float;precision highp int;\n#define NL '+NL+'\n#define NM '+moons.length+'\n#define NC '+NC+'\n#define SK '+SK.toFixed(5)+'\n#define SN '+SN.toFixed(3)+'\n#define SF '+SF.toFixed(1)+'\n#define STX '+(1.5/SRES).toFixed(6)+'\n'+s);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));gl.attachShader(p,sh)}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const k=gl.getActiveUniform(p,i).name.replace('[0]','');u[k]=gl.getUniformLocation(p,k)}return {p,u}}

// ---------- layout ----------
// North Hall, second floor. The corridor runs along y. A common room opens off its right side (y 21 to 29) and the stair landing off its left (y 0 to 7).
const LX=7.0,LY0=21,LY1=29,SX=-6.2,SY=7,WELL=2.2,TOP=-2.9,STEP=.26,RISE=.17,NSTEP=9,BAY=.55,BAYS=[11,17];
const doors=[],lamps=[],glows=[],moons=[];
const props=Props13(gl,DATA.props);      // the furniture (../pack) and the museum art (media/art), see ../props13.js
[[1,11],[1,15],[1,19],[-1,14],[-1,23],[-1,27],[1,32.5],[-1,32.5],[1,36.5],[-1,36.5]].forEach(([s,y],i)=>doors.push({s,y,n:201+i,lit:[1,0,1,0,0,1,1,0,0,1][i]}));
const WARM=[1,.72,.42],COOL=[.42,.55,1],FIRE=[1,.48,.18];
const lamp=(p,i,c,g,fl=.03)=>{lamps.push({p,i,c,fl});if(g)glows.push({p:g.p,r:g.r,c})};
// a patch of moonlight on the floor: corner, the edge along the window, and the direction it is thrown
function moon(x,y,ux,uy,vx,vy){const d=ux*vy-vx*uy;moons.push({o:[x,y,0,0],a:[vy/d,-vx/d,-uy/d,ux/d]})}

// ---------- hall geometry ----------
// Three lists: G throws shadows; GN is solid but throws none (lamp fittings, which would shade their own walls); GF is the fire, whose flames have holes.
const G=[],GN=[],GF=[];let GT=G;
const into=(list,f)=>{const o=GT;GT=list;f();GT=o};
function quad(a,b,c,d,m,uv){const n=norm(cross(sub(b,a),sub(d,a)));uv=uv||[0,0,1,1];const U=[[uv[0],uv[3]],[uv[2],uv[3]],[uv[2],uv[1]],[uv[0],uv[1]]],P=[a,b,c,d];for(const i of [0,1,2,0,2,3])GT.push(...P[i],...n,...U[i],m)}
function box(xa,ya,za,xb,yb,zb,m){const x0=min(xa,xb),x1=max(xa,xb),y0=min(ya,yb),y1=max(ya,yb),z0=min(za,zb),z1=max(za,zb),p=(x,y,z)=>[x,y,z];
 quad(p(x0,y0,z0),p(x1,y0,z0),p(x1,y0,z1),p(x0,y0,z1),m);quad(p(x1,y1,z0),p(x0,y1,z0),p(x0,y1,z1),p(x1,y1,z1),m);
 quad(p(x0,y1,z0),p(x0,y0,z0),p(x0,y0,z1),p(x0,y1,z1),m);quad(p(x1,y0,z0),p(x1,y1,z0),p(x1,y1,z1),p(x1,y0,z1),m);
 quad(p(x0,y0,z1),p(x1,y0,z1),p(x1,y1,z1),p(x0,y1,z1),m);quad(p(x0,y1,z0),p(x1,y1,z0),p(x1,y0,z0),p(x0,y0,z0),m)}
// a curved sheet: f(u,v) gives the point, nu by nv pieces, smooth normals; t(u,v) the picture coordinates
function sheet(nu,nv,f,m,t=(u,v)=>[u,v]){const e=1e-3,P=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,u0=max(0,u-e),u1=min(1,u+e),v0=max(0,v-e),v1=min(1,v+e);let n=cross(sub(f(u1,v),f(u0,v)),sub(f(u,v1),f(u,v0)));if(hypot(...n)<1e-12){const w=v<.5?v+.02:v-.02;n=cross(sub(f(u1,w),f(u0,w)),sub(f(u,min(1,w+e)),f(u,max(0,w-e))))}P.push([...f(u,v),...norm(n),...t(u,v),m])}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=b+nu+1,d=a+nu+1;for(const k of [a,b,c,a,c,d])GT.push(...P[k])}}
const lerpAt=(A,t)=>{const s=t*(A.length-1),i=min(A.length-2,floor(s)),f=s-i;return A[i].map((v,k)=>v+(A[i+1][k]-v)*f)};
// turned work: profile [[radius,height]...] spun about an axis; T places (across, across, along) in the room. Corners sharper than about 40 degrees stay crisp.
function lathe(prof,T,m,seg=12){let run=[prof[0]];const flush=()=>{if(run.length>1){const r=run;sheet(seg,r.length-1,(u,v)=>{const [a,h]=lerpAt(r,v),q=u*2*PI;return T(a*cos(q),a*sin(q),h)},m)}};
 for(let k=1;k<prof.length;k++){run.push(prof[k]);if(k<prof.length-1){const a=atan2(prof[k][1]-prof[k-1][1],prof[k][0]-prof[k-1][0]),b=atan2(prof[k+1][1]-prof[k][1],prof[k+1][0]-prof[k][0]);let d=abs(a-b);if(d>PI)d=2*PI-d;if(d>.7){flush();run=[prof[k]]}}}flush()}
const up=(x,y,z=0)=>(a,b,h)=>[x+a,y+b,z+h];
// a round bar along a path of points; r may be a list
function tube(path,r,m,seg=8){const R=i=>r.length?r[i]:r,fr=path.map((p,i)=>{const d=norm(sub(path[min(i+1,path.length-1)],path[max(i-1,0)])),x=norm(cross(d,abs(d[2])>.9?[1,0,0]:[0,0,1]));return [x,cross(x,d)]});
 sheet(seg,path.length-1,(u,v)=>{const s=v*(path.length-1),i=min(path.length-2,floor(s)),f=s-i,q=u*2*PI,c=cos(q),n=sin(q);return [0,1,2].map(k=>{const A=path[i][k]+(fr[i][0][k]*c+fr[i][1][k]*n)*R(i),B=path[i+1][k]+(fr[i+1][0][k]*c+fr[i+1][1][k]*n)*R(i+1);return A+(B-A)*f})},m)}
// a moulding: profile [[out,up]...] run straight from a to b along y (or x), ends closed
function strip(P,m){for(let k=0;k<P.length-1;k++)quad(P[k][0],P[k][1],P[k+1][1],P[k+1][0],m)}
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
function run(ax,pos,dir,a0,a1,gaps=[],paper=0){const B=onWall(ax,pos,dir,0);panel(ax,pos,dir,0,a0,a1,0,HT,paper);
 B(0,.05,a0,a1,HT-.2,HT-.13,16);B(0,.085,a0,a1,HT-.13,HT-.1,16);sheet(1,6,(u,v)=>{const q=v*PI/2;return out(ax,pos,dir,a0+(a1-a0)*u,.06+.1*(1-cos(q)),HT-.1+.1*sin(q))},16);
 let t=a0;const segs=[];for(const [g0,g1] of [...gaps].sort((p,q)=>p[0]-q[0])){if(g0>t)segs.push([t,g0]);t=g1}if(t<a1)segs.push([t,a1]);
 for(const [u,v] of segs){B(0,.03,u,v,0,1.0,1);B(0,.055,u,v,0,.13,13);B(0,.042,u,v,.13,.15,13);B(0,.045,u,v,.985,1.01,13);B(0,.065,u,v,1.01,1.05,13);B(0,.05,u,v,1.05,1.07,13);B(0,.03,u,v,2.615,2.63,13);B(0,.045,u,v,2.63,2.66,13)}}
// corridor-only helpers kept for the doors
function wall(s,y,z,w,h,m,uv,off=.02){px(s*(HW-off),-s,y-w/2,y+w/2,z-h/2,z+h/2,m,uv)}
// a wall light: oval brass rose, a curved arm, a cup and a frosted glass shade
function sconce(ax,pos,dir,c,lit=1){into(GN,()=>{const o=(d,t,z)=>ax==='x'?[pos+dir*d,c+t,z]:[c+t,pos+dir*d,z];
  lathe([[.001,.026],[.03,.024],[.045,.016],[.058,.013],[.06,0]],(a,b,h)=>o(h,a,1.94+b*1.75),5,18);lathe([[.001,.05],[.014,.045],[.018,.03],[.018,.02]],(a,b,h)=>o(h,a,1.94+b),5,10);
  tube([[.03,1.93],[.075,1.885],[.125,1.875],[.168,1.9],[.18,1.945]].map(([d,z])=>o(d,0,z)),.0085,5,8);
  lathe([[.004,1.925],[.016,1.932],[.02,1.944],[.012,1.952],[.03,1.962],[.046,1.975],[.048,1.985]],(a,b,h)=>o(.18+a,b,h),5,14);
  lathe([[.034,1.98],[.052,1.995],[.064,2.025],[.064,2.06],[.058,2.095],[.062,2.13],[.078,2.165]],(a,b,h)=>o(.18+a,b,h),32,18)});
 const g={p:out(ax,pos,dir,c,.2,2.09),r:.5};if(lit)lamp(out(ax,pos,dir,c,.34,2.12),1.6,WARM,g);else glows.push({...g,c:WARM})}
function pendant(x,y,i=1.7,z=HT-.14){props.put('lantern',x,y,z,0,{s:.8});lamp([x,y,z-.78],i,WARM,{p:[x,y,z-.5],r:.75})}      // a hanging lantern
const picture=(ax,pos,dir,c,z,w,h,uv)=>panel(ax,pos,dir,.035,c-w/2,c+w/2,z-h/2,z+h/2,8,uv);
// a framed museum picture (props 'pic_...'): wall 'R' and 'L' are the corridor's right and left; big gilt ones hang from the picture rail on two cords
const WALLS={R:[HW,0,-PI/2],L:[-HW,0,PI/2],C:[0,LY1,PI],S:[0,SY,PI],T:[0,0,0],W:[SX,0,PI/2]};
function hang(id,w,c,z,cord=0){const [X,Y,h]=WALLS[w],v=X!==0,p=props.put('pic_'+id,v?X:c,v?c:Y,z,h),n=v?[Math.sign(-X),0]:[0,Math.sign(1-Y)];
 if(cord)for(const t of [-1,1]){const q=t*(p.e.max[0]*.55),a=(d,zz)=>v?[X+n[0]*d,c+q,zz]:[c+q,Y+n[1]*d,zz];tube([a(.02,p.hi[2]-.06),a(.03,2.64)],.0035,36,5);lathe([[.001,.012],[.012,.006],[.013,-.004],[.001,-.008]],(k,b,g)=>{const s=a(.05+g,2.645);return v?[s[0],s[1]+k,s[2]+b]:[s[0]+k,s[1],s[2]+b]},5,8)}return p}
// a velvet curtain that hangs in real folds, between a0 and a1 along the wall; d = how far out it hangs
function curtain(ax,pos,dir,a0,a1,z0,z1,d=.155){const w=abs(a1-a0),n=max(3,Math.round(w/.085)),ph=a0*7.3;
 sheet(n*7,5,(u,v)=>{const q=u*n*2*PI+ph,k=.55+.45*v,f=sin(q)+.28*sin(2*q+1.3)+.35*sin(q*.5+ph);return out(ax,pos,dir,a0+(a1-a0)*u+.012*cos(q)*k,d+.032*k*f,z1+(z0-z1)*v)},28,(u,v)=>[u,(1-v)*(z1-z0)])}
// a cast-iron column radiator under a window
function radiator(ax,pos,dir,c,w,z0=.12,z1=.7){const n=Math.round(w/.066),s=w/n;for(let i=0;i<n;i++){const t=c-w/2+(i+.5)*s;for(const d of [.055,.115])tube([[.004,z0+.02],[.022,z0+.035],[.024,z0+.07],[.0195,z0+.1],[.0195,z1-.1],[.024,z1-.07],[.022,z1-.03],[.004,z1-.012]].map(q=>out(ax,pos,dir,t,d,q[1])),[.004,.022,.026,.02,.02,.026,.022,.004],10,7)}
 for(const z of [z0+.055,z1-.055])tube([out(ax,pos,dir,c-w/2,.085,z),out(ax,pos,dir,c+w/2,.085,z)],.03,10,8);for(const t of [c-w/2+s*.5,c+w/2-s*.5])for(const d of [.055,.115])tube([out(ax,pos,dir,t,d,0),out(ax,pos,dir,t,d,z0+.05)],[.02,.013],10,6);
 tube([out(ax,pos,dir,c+w/2,.085,z0+.055),out(ax,pos,dir,c+w/2+.06,.085,z0+.055),out(ax,pos,dir,c+w/2+.075,.085,z0+.03),out(ax,pos,dir,c+w/2+.075,.085,0)],.012,5,7);lathe([[.001,.05],[.02,.045],[.024,.03],[.012,.02],[.012,0]],up(...out(ax,pos,dir,c+w/2+.06,.085,z0+.06)),5,10)}
// a stuffed cushion
const se=(t,e)=>Math.sign(t)*Math.pow(abs(t),e);
function puff(T,a,b,h,m,k=.65,c=.28){sheet(36,12,(u,v)=>{const q=u*2*PI,p=(v-.5)*PI,r=se(cos(p),.32);return T(a*r*se(cos(q),c),b*r*se(sin(q),c),h*se(sin(p),k))},m)}
const pillow=(x0,y0,z0,x1,y1,z1,m)=>puff((a,b,c)=>[(x0+x1)/2+a,(y0+y1)/2+b,(z0+z1)/2+c],(x1-x0)/2,(y1-y0)/2,(z1-z0)/2,m,.55);
// a window: night sky behind glazing bars, frame and sill, panelling below, and optionally a curtain each side under a pelmet
function win(ax,pos,dir,c,w,z0,z1,drapes=1){const B=onWall(ax,pos,dir,c),P=(d,t0,t1,a,b,m,uv)=>panel(ax,pos,dir,d,c+t0,c+t1,a,b,m,uv);
 P(.03,-w/2,w/2,z0,z1,9,[0,0,1,1]);for(const k of [1,2]){const t=-w/2+w*k/3;B(.03,.05,t-.011,t+.011,z0,z1,13)}for(const k of [1,2,3]){const z=z0+(z1-z0)*k/4,q=k===2?.026:.011;B(.03,k===2?.06:.05,-w/2,w/2,z-q,z+q,13)}
 B(0,.07,-w/2-.07,-w/2,z0-.07,z1+.07,13);B(0,.07,w/2,w/2+.07,z0-.07,z1+.07,13);B(0,.07,-w/2,w/2,z1,z1+.07,13);B(0,.105,-w/2-.075,w/2+.075,z0-.035,z0,16);B(0,.085,-w/2-.07,w/2+.07,z0-.07,z0-.035,16);
 B(0,.03,-w/2-.07,w/2+.07,0,z0-.07,1);B(0,.055,-w/2-.07,w/2+.07,0,.14,13);
 if(drapes){curtain(ax,pos,dir,c-w/2-.42,c-w/2+.08,.03,z1+.18);curtain(ax,pos,dir,c+w/2-.08,c+w/2+.42,.03,z1+.18);B(0,.23,-w/2-.48,w/2+.48,z1+.14,z1+.27,13);B(0,.25,-w/2-.5,w/2+.5,z1+.27,z1+.3,13);B(0,.245,-w/2-.495,w/2+.495,z1+.12,z1+.14,13)}}
// an oak post with a stepped base and capital
function column(x,y){const b=(r,z0,z1)=>box(x-r,y-r,z0,x+r,y+r,z1,13);b(.13,0,2.8);b(.19,0,.14);b(.172,.14,.18);b(.15,.18,.2);b(.15,2.58,2.6);b(.145,1.0,1.07);b(.16,2.64,2.68);b(.178,2.68,2.74);b(.19,2.74,2.8)}
// a handrail that slopes with the stairs (runs in x and z, w thick along y)
function rail(a,b,y,w,h,m){const y0=y-w/2,y1=y+w/2;for(const dz of [0,h])quad([a[0],y0,a[1]+dz],[b[0],y0,b[1]+dz],[b[0],y1,b[1]+dz],[a[0],y1,a[1]+dz],m);for(const yy of [y0,y1])quad([a[0],yy,a[1]],[b[0],yy,b[1]],[b[0],yy,b[1]+h],[a[0],yy,a[1]+h],m)}
// a house banner: cloth with a slow ripple, hung from a brass pole
function banner(ax,pos,dir,c,zt,w,h,uv){const s=ax==='x'?dir:-dir;sheet(14,10,(u,v)=>out(ax,pos,dir,c+s*(u-.5)*w,.05+.010*sin(u*9+v*2.2)*(.2+.8*v)+.006*sin(u*21),zt-h*v),8,(u,v)=>[uv[0]+(uv[2]-uv[0])*u,uv[1]+(uv[3]-uv[1])*v]);
 tube([out(ax,pos,dir,c-w/2-.05,.05,zt+.008),out(ax,pos,dir,c+w/2+.05,.05,zt+.008)],.011,5,8);for(const k of [-1,1]){const t=c+k*(w/2+.05);lathe([[.001,-.03],[.016,-.022],[.021,0],[.016,.02],[.001,.028]],(a,b,g)=>{const p=out(ax,pos,dir,t+k*g,.05+a,zt+.008+b);return p},5,10);
  tube([out(ax,pos,dir,t-k*.03,.05,zt+.016),out(ax,pos,dir,c,.035,zt+.15)],.003,36,5)}lathe([[.001,.03],[.012,.02],[.008,0]],(a,b,g)=>{const p=out(ax,pos,dir,c+a,g+.01,zt+.15+b);return p},5,8)}

// floors, carpets and ceilings
pz(0,-HW,0,HW,LEN,2);pz(HT,-HW,0,HW,LEN,7);
pz(0,HW,LY0,LX,LY1,2);pz(HT,HW,LY0,LX,LY1,7);
pz(0,SX,WELL,-HW,SY,2);pz(0,TOP,0,-HW,WELL,2);pz(HT,SX,0,-HW,SY,7);
// six long Mamluk carpets laid end to end down the corridor, and the big Kashan in the common room (both from media/art)
function carpet(x0,y0,x1,y1,m,z=.009){box(x0,y0,0,x1,y1,z-.001,36);pz(z,x0+.004,y0+.004,x1-.004,y1-.004,m,[0,0,1,1])}
for(let k=0;k<6;k++)carpet(-.79,1.15+k*6.22,.79,1.15+k*6.22+6.14,31);
carpet(2.72,22.62,5.96,27.38,33);
// corridor walls, with the common room opening on the right and the landing and two window bays on the left
const gap=(s,a,b)=>doors.filter(d=>d.s===s&&d.y>a&&d.y<b).map(d=>[d.y-.56,d.y+.56]);
run('x',HW,-1,0,LY0,gap(1,0,LY0));run('x',HW,-1,LY1,LEN,gap(1,LY1,LEN));
{let y0=SY;for(const c of BAYS){run('x',-HW,1,y0,c-.9,gap(-1,y0,c-.9));y0=c+.9}run('x',-HW,1,y0,LEN,gap(-1,y0,LEN))}
run('y',LEN,-1,-HW,HW,[[-.92,.92]]);run('y',0,1,SX,HW);
for(let k=0;k<8;k++){box(-HW,1.4+5*k,HT-.2,HW,1.62+5*k,HT,13);box(-HW,1.38+5*k,HT-.03,HW,1.64+5*k,HT,13)}
box(-.11,0,HT-.14,.11,LEN,HT,13);
// doors
doors.forEach((d,i)=>{const s=d.s,x=s*HW,y=d.y,xi=a=>[min(x,x-s*a),max(x,x-s*a)];let [a,b]=xi(.085);
 box(a,y-.56,0,b,y-.46,2.2,13);box(a,y+.46,0,b,y+.56,2.2,13);box(a,y-.56,2.1,b,y+.56,2.2,13);box(a,y-.56,2.56,b,y+.56,2.66,13);box(a,y-.56,2.2,b,y-.5,2.56,13);box(a,y+.5,2.2,b,y+.56,2.56,13);
 {const [u,v]=xi(.1);for(const t of [-1,1]){box(u,y+t*.56,0,v,y+t*.535,2.2,13);box(u,y+t*.57,0,v,y+t*.45,.2,13)}const [p,q]=xi(.125);box(p,y-.6,2.66,q,y+.6,2.7,13)}
 wall(s,y,1.06,.92,2.08,4,[0,0,1,1],.04);wall(s,y,2.38,1.0,.36,d.lit?18:17,[0,0,1,1],.04);{const [u,v]=xi(.046);box(u,y-.42,.05,v,y+.42,.25,5)}
 const ky=y+(s<0?.36:-.36),K=(p,q,h)=>[x-s*(.04+h),ky+p,1.02+q];lathe([[.03,0],[.03,.004],[.024,.008],[.011,.01],[.01,.03],[.018,.034],[.027,.044],[.028,.054],[.021,.065],[.001,.07]],K,5,16);{const [u,v]=xi(.044);box(u,ky-.024,.86,v,ky+.024,1.1,5);box(v-(s>0?.004:0)-(s>0?0:.004)*0,ky-.004,.9,v+.0005,ky+.004,.93,29)}
 for(const z of [.3,1.1,1.9]){const hy=y-(s<0?.46:-.46);tube([[x-s*.048,hy,z-.045],[x-s*.048,hy,z+.045]],.008,5,6)}
 {const [u,v]=xi(.052);box(u,y-.1,1.61,v,y+.1,1.71,5)}wall(s,y,1.66,.196,.096,8,[i/16,.875,(i+1)/16,.90625],.0525);
 if(d.lit){const x0=s*(HW-.04),x1=s*(HW-.75);quad([x0,y-.42,.004],[x0,y+.42,.004],[x1,y+.42,.004],[x1,y-.42,.004],15,[0,0,1,1])}});
// far end: a tall curtained window over a radiator
win('y',LEN,-1,0,1.7,.95,2.86);radiator('y',LEN,-1,0,1.4);
moon(-.8,LEN-.4,1.6,0,.7,-6.5);lamp([0,LEN-1.2,2.2],2.4,COOL,null,0);
// window bays: a recess with a cushioned seat under a tall window, moonlight across the corridor floor
for(const c of BAYS){const xb=-HW-BAY;px(xb,1,c-.9,c+.9,0,HT,0);py(c-.9,1,xb,-HW,0,HT,13);py(c+.9,-1,xb,-HW,0,HT,13);pz(HT-.3,xb,c-.9,-HW,c+.9,13);pz(0,xb,c-.9,-HW,c+.9,2);
 box(-HW-.06,c-.9,HT-.3,-HW+.03,c+.9,HT,13);box(xb,c-.9,0,-HW+.01,c+.9,.36,1);box(xb,c-.9,0,-HW+.03,c+.9,.1,13);box(xb,c-.9,.36,-HW+.04,c+.9,.4,13);for(const t of [-.88,.02])pillow(xb+.06,c+t,.385,-HW+.035,c+t+.86,.455,14);
 for(const t of [-.97,.9])box(-HW,c+t,0,-HW+.05,c+t+.07,HT-.3,13);
 win('x',xb,1,c,1.3,.86,2.8,0);curtain('x',xb,1,c-.89,c-.6,.5,HT-.32,.155);curtain('x',xb,1,c+.6,c+.89,.5,HT-.32,.155);
 moon(-HW-.3,c-.6,0,1.2,2.9,.7);lamp([-1.45,c,1.7],1.1,COOL,null,0)}
// loose cushions, propped up against the ends of two bays
for(const [c,t,m] of [[17,-1,20],[17,1,14],[11,1,20]])puff((a,b,h)=>{const q=.32,y=h*cos(q)-b*sin(q),z=h*sin(q)+b*cos(q);return [-HW-.26+a,c+t*(.72-y),.455+.18+z]},.2,.2,.056,m,.8,.4);
// corridor lights
sconce('x',HW,-1,13);sconce('x',HW,-1,17);sconce('x',HW,-1,34.5);sconce('x',-HW,1,34.5);sconce('x',-HW,1,20);
pendant(0,3.7,2.0);pendant(0,9);pendant(0,30.5);pendant(0,37.5);
// ---------- pictures ----------
// nine benefactors and headmasters in a line down the right-hand wall, the founder in the middle
for(const [id,y,z,k] of [['A-01',1.28,1.77,1],['A-07',2.36,1.76,1],['A-03',3.42,1.75,1],['A-05',4.43,1.76,0],['A-02',5.52,1.83,1],['A-06',6.62,1.77,1],['A-08',7.63,1.76,1],['A-15',8.62,1.76,0],['A-16',9.6,1.76,0]])hang(id,'R',y,z,k);
hang('B-01','L',8.62,1.84,1);hang('B-02','R',30.72,1.86);hang('B-06','L',30.12,1.84,1);hang('B-10','L',38.5,1.84,1);hang('E-01','R',20.18,1.8);
for(const [id,w,y] of [['D-04','R',12.25],['D-05','R',13.75],['D-07','R',16.25],['D-08','R',17.75],['D-09','L',33.75],['D-10','L',35.25],['D-20','R',33.75],['D-21','R',35.25],['B-21','L',12.68],['B-22','L',15.35],['D-14','L',19.1],['D-15','L',20.9],['C-14','L',24.07],['C-11','L',25.93]])hang(id,w,y,1.72);
// the notice board, in a wooden frame
{const c=29.6,w=.8,h=.62;wall(1,c,1.75,w,h,8,cell(3),.03);const B=onWall('x',HW,-1,c);for(const t of [-1,1]){B(0,.045,t*w/2,t*(w/2+.04),1.75-h/2-.04,1.75+h/2+.04,13);B(0,.045,-w/2,w/2,1.75+t*h/2,1.75+t*(h/2+.04),13)}}
// near end wall: the house plaque between two banners over a long bench
picture('y',0,1,0,1.95,1.5,1.08,[0,.5,.5,.86]);{const B=onWall('y',0,1,0);for(const t of [-1,1]){B(0,.055,t*.75,t*.81,1.35,2.55,13);B(0,.055,-.75,.75,1.95+t*.54,1.95+t*.6,13);B(.0,.045,t*.735,t*.75,1.41,2.49,5);B(0,.045,-.75,.75,1.95+t*.525,1.95+t*.54,5)}}
lamp([0,.55,2.5],1.5,WARM,{p:[0,.3,2.66],r:.5});into(GN,()=>{tube([[0,.0,2.62],[0,.1,2.7],[0,.22,2.7],[0,.27,2.66]],.009,5,7);lathe([[.018,-.34],[.034,-.33],[.034,.33],[.018,.34]],(a,b,h)=>[h,.27+a,2.64+b],5,12);box(-.3,.262,2.604,.3,.278,2.609,6)});      // a brass picture light over the plaque
banner('y',0,1,-1.32,2.5,.5,1.2,cell(4));banner('y',0,1,1.32,2.5,.5,1.2,cell(4));
// corridor furniture: the bench under the plaque, a bronze on a stand, the console opposite the common room, the tall clock, a china cabinet by the far window
props.put('bench',0,.40,0,0);{const st=props.put('plant_stand',1.4,.42,0,0);props.on(st,'horse_bust',0,0,-.5)}
{const c=props.put('console',-HW+.36,25,0,PI/2);props.on(c,'oil_lamp',-.52,-.02);props.on(c,'books',-.02,-.1,0,{s:.9});props.on(c,'bust',.5,-.03,.25);
 lamp([-1.2,25.52,1.3],1.5,WARM,{p:[-1.44,25.52,1.27],r:.42});hang('E-02','L',25,1.9)}
props.put('obj_G-03',-HW+.21,28.42,0,PI/2);{const st=props.put('plant_stand',-HW+.28,21.85,0,PI/2);props.on(st,'china_vase',0,0,.4)}
{const h=props.put('hutch',HW-.40,38.45,0,-PI/2);props.put('plant_leafy',-1.38,39.33,0,.6)}

// ---------- common room ----------
run('y',LY0,1,HW,LX,[[2.44,6.36]],24);run('y',LY1,-1,HW,LX,[],24);run('x',LX,-1,LY0,LY1,[[21.78,23.12],[24,26],[26.88,28.22]],24);
column(HW,23.67);column(HW,26.33);column(HW,LY0);column(HW,LY1);box(HW-.14,LY0,2.8,HW+.14,LY1,HT,13);box(HW-.17,LY0,2.8,HW+.17,LY1,2.85,13);
for(const y of [23,25,27])box(HW+.14,y-.09,HT-.2,LX,y+.09,HT,13);box(4.26,LY0,HT-.16,4.44,LY1,HT,13);
// chimney breast with a real opening: brick inside, a basket grate with logs, three layers of flame
box(6.62,24,0,LX,24.56,HT,24);box(6.62,25.44,0,LX,26,HT,24);box(6.62,24.56,.86,LX,25.44,HT,24);box(6.53,23.91,HT-.16,LX,26.09,HT,16);
quad([6.62,24.565,0],[6.96,24.68,0],[6.96,24.68,.9],[6.62,24.565,.9],37);quad([6.96,25.32,0],[6.62,25.435,0],[6.62,25.435,.9],[6.96,25.32,.9],37);px(6.96,-1,24.66,25.34,0,.9,37);pz(.856,6.6,24.56,6.97,25.44,29);pz(.036,6.6,24.56,6.97,25.44,37);
for(const z of [.12,.17,.22])tube([[6.67,24.74,z],[6.645,24.8,z],[6.64,25,z],[6.645,25.2,z],[6.67,25.26,z]],.0075,29,6);for(const y of [24.8,24.9,25,25.1,25.2])tube([[6.645,y,.1],[6.645,y,.25]],.006,29,6);
for(const y of [24.74,25.26]){tube([[6.67,y,.036],[6.67,y,.3]],.011,29,7);lathe([[.011,0],[.02,.012],[.024,.03],[.016,.05],[.001,.056]],up(6.67,y,.3),5,10)}for(const x of [6.7,6.78,6.86])tube([[x,24.74,.1],[x,25.26,.1]],.008,29,5);
tube([[6.72,24.72,.15],[6.72,25,.155],[6.73,25.28,.15]],[.045,.05,.046],38,9);tube([[6.82,24.75,.155],[6.83,25.27,.16]],[.05,.044],38,9);tube([[6.71,24.83,.235],[6.8,25.0,.245],[6.85,25.2,.24]],[.04,.043,.036],38,9);
into(GF,()=>{px(6.83,-1,24.72,25.28,.14,.8,22,[0,0,1,1]);px(6.765,-1,24.7,25.2,.14,.68,22,[0,0,1,1]);px(6.7,-1,24.8,25.3,.13,.55,22,[0,0,1,1])});
// the marble surround: plinths, panelled jambs, a frieze with a tablet, and a moulded shelf
for(const s of [-1,1]){const y=a=>25+s*a;box(6.47,y(.44),0,6.62,y(.76),.16,21);box(6.5,y(.44),.16,6.62,y(.745),.93,21);box(6.485,y(.44),.16,6.62,y(.76),.185,21);box(6.488,y(.5),.22,6.5,y(.52),.88,21);box(6.488,y(.68),.22,6.5,y(.7),.88,21);box(6.488,y(.5),.22,6.5,y(.7),.24,21);box(6.488,y(.5),.86,6.5,y(.7),.88,21);box(6.48,y(.44),.91,6.62,y(.76),.95,21);
 lathe([[.001,.012],[.03,.01],[.052,.006],[.06,0]],(a,b,h)=>[6.49-h,y(.6)+a,1.03+b],21,16)}
box(6.5,24.24,.86,6.62,25.76,1.12,21);box(6.485,24.78,.95,6.5,25.22,1.08,21);box(6.492,24.56,.86,6.62,25.44,.885,21);
{const pr=[[6.5,1.1],[6.47,1.105],[6.46,1.125],[6.43,1.145],[6.4,1.15],[6.385,1.165],[6.36,1.17],[6.35,1.18],[6.35,1.205],[6.356,1.22],[6.62,1.22]],a=24.12,b=25.88;for(let k=0;k<pr.length-1;k++){const [p,z]=pr[k],[q,y]=pr[k+1];quad([p,b-max(0,p-6.35)*.8,z],[p,a+max(0,p-6.35)*.8,z],[q,a+max(0,q-6.35)*.8*(k<9),y],[q,b-max(0,q-6.35)*.8*(k<9),y],21);for(const s of [0,1]){const e=s?b:a,g=s?-1:1,P=v=>e+g*max(0,v-6.35)*.8;if(k<9)quad([p,P(p),z],[6.62,P(p),z],[6.62,P(q),y],[q,P(q),y],21)}}}
box(6.08,24.1,0,6.62,25.9,.036,21);
// over the mantel: the northern sky, Durer's chart; on the shelf: an ebony bracket clock, two branches of candles, a china horse and a brass urn
{const p=props.put('pic_D-01',6.62,25,2.17,-PI/2)}
props.put('obj_G-04',6.5,25,1.22,-PI/2,{shadow:.3});props.put('horse_figurine',6.5,24.62,1.22,-PI/2-.4,{shadow:.3});props.put('brass_urn',6.5,25.38,1.22,0,{shadow:.3});
for(const y of [24.32,25.68]){props.put('candelabra_small',6.5,y,1.22,-PI/2,{shadow:.3});for(const d of [-.105,0,.105])glows.push({p:[6.5,y+d,1.22+.4],r:.1,c:FIRE})}
lamp([6.3,25,.5],2.7,FIRE,{p:[6.62,25,.4],r:.85},.14);
// tall windows either side of the fire
for(const c of [22.45,27.55]){win('x',LX,-1,c,1.2,.86,2.86);radiator('x',LX,-1,c,.96);moon(LX-.1,c-.55,0,1.1,-2.5,c<25?.5:-.5);lamp([6.3,c,1.8],1.0,COOL,null,0)}
// the bookcase wall: cupboards below, five shelves of real books above
{const y0=LY0,yb=LY0+.04,yf=LY0+.33,X0=2.5,X1=6.3,up_=[2.5,3.77,5.03,6.3];box(X0,y0,0,X1,LY0+.42,.1,13);box(X0+.01,y0,.1,X1-.01,LY0+.41,.74,13);box(X0-.02,y0,.74,X1+.02,LY0+.445,.775,13);
 for(let i=0;i<6;i++){const a=X0+.03+i*(X1-X0-.06)/6,b=a+(X1-X0-.06)/6,m=.018;box(a+m,LY0+.41,.13,b-m,LY0+.428,.71,13);box(a+m+.07,LY0+.428,.2,b-m-.07,LY0+.434,.64,13);box(a+m+.085,LY0+.434,.215,b-m-.085,LY0+.4345,.625,1);const k=i%2?a+m+.035:b-m-.035;lathe([[.006,0],[.006,.012],[.013,.018],[.014,.026],[.001,.032]],(p,q,h)=>[k+p,LY0+.428+h,.45+q],5,10)}
 box(X0,y0,.775,X1,yb-.02,2.62,13);for(const x of up_){const a=x===X0?x:x===X1?x-.05:x-.025;box(a,y0,.775,a+.05,yf+.02,2.6,13);box(a+.012,yf+.02,.8,a+.038,yf+.028,2.55,13)}
 box(X0-.02,y0,2.6,X1+.02,yf+.05,2.66,13);box(X0-.045,y0,2.66,X1+.045,yf+.08,2.69,13);box(X0-.06,y0,2.69,X1+.06,yf+.1,2.71,13);
 let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,SH=[.775,1.16,1.52,1.87,2.21],GAPS={'1,1':[.28,'obj_F-06'],'0,3':[.22,'obj_F-08'],'2,2':[.3,'brass_urn']};
 for(let b=0;b<3;b++)for(let s=0;s<5;s++){const x0=up_[b]+(b?.027:.052),x1=up_[b+1]-(b<2?.027:.052),z=SH[s]+(s?.022:0),H=(s<4?SH[s+1]:2.6)-z;if(s)box(x0-.003,yb-.02,SH[s],x1+.003,yf+.012,z,13);
  const gp=GAPS[b+','+s],gx=gp?x0+(x1-x0)*(.3+.4*rnd()):9,hole=gp?gp[0]:0;let x=x0+.004,left=0,h=0,w=0,dp=0,id=0;if(gp)props.put(gp[1],gx+hole/2,yf-.1,z,0,{s:gp[1]==='brass_urn'?1.2:1.25,solid:false,shadow:.4});
  while(x<x1-.02){if(x>gx-.02&&x<gx+hole){x=gx+hole;left=0;continue}
   if(!left){left=rnd()<.45?3+floor(rnd()*9):1;h=min(H-.035,.19+rnd()*.12);w=.022+rnd()*.026;dp=.15+rnd()*.07;id=1+floor(rnd()*900)}
   const last=x+w>x1-.06&&rnd()<.5,hh=h*(left>1?1:.97+.06*rnd()),ww=w,f=yf-.005-rnd()*.012,lean=last?.13:0;if(x+ww+(last?.045:0)>x1)break;if(x<gx&&x+ww>gx){x=gx+hole;left=0;continue}
   const q=(u,v)=>[x+u*cos(lean)+v*sin(lean)*1,v*cos(lean)+u*sin(lean)*0],P=(u,y,v)=>{const [a,c]=q(u,v);return [a,y,z+c]},e=ww*.22,r=.007,uv=(a,c)=>[id+a,0,id+c,1];
   quad(P(ww,f-r,0),P(ww-e,f,0),P(ww-e,f,hh),P(ww,f-r,hh),34,uv(.02,.2));quad(P(ww-e,f,0),P(e,f,0),P(e,f,hh),P(ww-e,f,hh),34,uv(.2,.8));quad(P(e,f,0),P(0,f-r,0),P(0,f-r,hh),P(e,f,hh),34,uv(.8,.98));
   quad(P(0,f-r-.002,hh-.004),P(ww,f-r-.002,hh-.004),P(ww,f-dp,hh-.004),P(0,f-dp,hh-.004),35);quad(P(ww,f-dp,0),P(ww,f-r,0),P(ww,f-r,hh),P(ww,f-dp,hh),34,uv(.5,.5));quad(P(0,f-r,0),P(0,f-dp,0),P(0,f-dp,hh),P(0,f-r,hh),34,uv(.5,.5));
   x+=ww+.0012+(last?.05:0);left--}}}
// three marble heads along the top of the bookcase
props.put('obj_F-05',3.14,LY0+.21,2.71,-.12,{s:.82,solid:false});props.put('obj_F-03',4.4,LY0+.21,2.71,0,{s:.96,solid:false});props.put('obj_F-01',5.66,LY0+.21,2.71,.12,{s:.72,solid:false});
// opposite wall: a chest of drawers with three gilt cups and a branch of candles under the sculler, a hall chair each side, the hunt in three prints
{const y=LY1,c=props.put('commode',4.4,y-.35,0,PI);props.on(c,'candelabra',.0,-.1);props.on(c,'obj_G-12',.4,-.02,.12,{s:.68});props.on(c,'obj_G-11',-.315,.07,0,{s:.8});props.on(c,'obj_G-13',-.49,-.11,-.2,{s:.88});
 lamp([4.4,y-.62,2.0],.75,FIRE,null,.08);for(const d of [[0,0],[-.165,-.06],[.165,-.06],[-.09,.14],[.09,.14]])glows.push({p:[4.4-d[0],y-.35+.1-d[1],c.hi[2]+.84],r:.1,c:FIRE});
 props.put('hall_chair',3.3,y-.37,0,PI);props.put('hall_chair',5.5,y-.37,0,PI);props.put('green_chair',6.1,27.72,0,-2.15);props.put('obj_G-07',6.5,y-.42,0,2.6,{s:1.08,round:1});
 {const st=props.put('plant_stand',2.24,y-.4,0,PI);props.on(st,'lion_bust',0,0,.5)}
 hang('C-01','C',4.42,1.98);for(const [id,z] of [['C-06',2.36],['C-07',1.86],['C-08',1.36]])hang(id,'C',2.75,z);hang('C-04','C',6.1,1.82)}
// seating round the fire: two leather sofas facing each other over a low table with the chess set, an armchair each side of the hearth
const sofaA=props.put('sofa',4.35,23.2,0,0,{s:1.12}),sofaB=props.put('sofa',4.35,26.8,0,PI,{s:1.12});
{const t=props.put('coffee_table',4.35,25,0,0,{s:.72});props.on(t,'chess',.02,0,PI/2+.12,{s:.9})}
const chairA=props.put('armchair',6.05,23.36,0,-.72,{s:.92}),chairB=props.put('armchair',6.05,26.6,0,-2.42,{s:.92});
// chandelier and a reading lamp
props.put('chandelier',4.35,25,HT-.16,.3,{s:1.15});lamp([4.35,25,2.25],2.0,WARM,{p:[4.35,25,2.5],r:1.0});
{const n=props.put('nightstand',6.68,21.26,0,0);props.on(n,'oil_lamp',0,0);lamp([6.45,21.6,1.15],1.2,WARM,{p:[6.68,21.26,n.hi[2]+.27],r:.42})}

// ---------- stair landing ----------
run('y',SY,-1,SX,-HW);run('x',SX,1,0,SY,[[.43,1.77],[3.63,5.57]]);column(-HW,SY);box(-HW-.14,0,2.8,-HW+.14,SY,HT,13);
win('x',SX,1,1.1,1.2,.6,2.9,0);win('x',SX,1,4.6,1.8,.86,2.86);radiator('x',SX,1,4.6,1.4);moon(SX+.1,3.75,0,1.7,2.8,.8);lamp([SX+.7,4.6,1.9],1.5,COOL,null,0);
// the well: walls going down, nine steps with a runner, a half landing below
px(SX,1,0,WELL,-2.4,0,0);py(0,1,SX,TOP,-2.4,0,0);py(WELL,-1,SX,TOP,-2.4,0,13);pz(-NSTEP*RISE,SX,0,TOP-NSTEP*STEP,WELL,2);box(TOP-.02,0,-RISE,TOP+.03,WELL,0,13);box(SX,WELL-.03,-.22,TOP,WELL+.02,0,13);
for(let i=0;i<NSTEP;i++){const x1=TOP-i*STEP,zt=-(i+1)*RISE;box(x1-STEP-.02,0,zt-RISE,x1,WELL,zt-.03,13);box(x1-STEP-.035,0,zt-.03,x1,WELL,zt,13);quad([x1-STEP-.037,.5,zt+.005],[x1-STEP-.037,1.7,zt+.005],[x1,1.7,zt+.005],[x1,.5,zt+.005],39,[0,i,1,i+1]);quad([x1-STEP-.037,.5,zt-RISE],[x1-STEP-.037,1.7,zt-RISE],[x1-STEP-.037,1.7,zt+.005],[x1-STEP-.037,.5,zt+.005],39,[0,i,1,i+1]);tube([[x1-.012,.46,zt+.014],[x1-.012,1.74,zt+.014]],.0065,5,6)}
{const R=[];for(let k=0;k<=12;k++){const t=k/12;R.push([TOP+.1+(TOP-NSTEP*STEP-TOP-.1)*t,.075,.965-NSTEP*RISE*t])}tube(R,.027,13,10)}for(let i=0;i<=3;i++){const x=TOP-i*NSTEP*STEP/3,z=.93-i*NSTEP*RISE/3;tube([[x,0,z-.05],[x,.05,z-.05],[x,.075,z-.02]],.008,5,6)}
// turned balusters round the well under a moulded rail, and the newel
box(SX,WELL+.02,0,TOP,WELL+.14,.05,13);box(SX,WELL+.035,.05,TOP,WELL+.125,.08,13);
box(SX,WELL+.045,.9,TOP,WELL+.115,.93,13);sheet(10,1,(u,v)=>{const q=PI*u;return [SX+(TOP-SX)*v,WELL+.08-.052*cos(q),.93+.055*Math.pow(sin(q),.6)]},13);
for(let x=SX+.1;x<TOP-.1;x+=.135){box(x-.018,WELL+.062,.08,x+.018,WELL+.098,.2,16);box(x-.018,WELL+.062,.8,x+.018,WELL+.098,.9,16);lathe([[.014,.2],[.02,.21],[.013,.225],[.011,.24],[.018,.29],[.021,.34],[.018,.42],[.0125,.52],[.0115,.6],[.018,.615],[.012,.63],[.0135,.7],[.016,.755],[.02,.775],[.013,.79],[.015,.8]],up(x,WELL+.08),16,9)}
{const y=WELL+.08;box(TOP-.075,y-.075,0,TOP+.075,y+.075,1.06,13);box(TOP-.09,y-.09,0,TOP+.09,y+.09,.14,13);box(TOP-.085,y-.085,.86,TOP+.085,y+.085,.89,13);box(TOP-.095,y-.095,1.06,TOP+.095,y+.095,1.09,13);box(TOP-.08,y-.08,1.09,TOP+.08,y+.08,1.11,13);lathe([[.045,0],[.03,.012],[.028,.02],[.05,.04],[.064,.07],[.06,.1],[.04,.125],[.015,.138],[.001,.14]],up(TOP,y,1.11),13,18)}
// the landing: long-case clock, a trunk and cases under the world map, the celestial globe on a round table under the lantern, a tree by the window; the zodiac and a moonlit shore over the stairs
props.put('longcase_clock',-4.62,SY-.28,0,PI);hang('D-11','S',-3.0,1.82);hang('D-30','W',2.5,1.86);hang('B-18','T',-4.1,1.78);
{const t=props.put('trunk',-3.23,SY-.35,0,PI);props.put('suitcase_a',-2.24,SY-.19,0,PI+.03);props.put('suitcase_b',-2.26,SY-.475,0,PI-.05)}
{const t=props.put('round_table',-4,4.6,0,0,{s:.75,round:1});props.on(t,'obj_G-08',0,0,-PI/2+.5,{s:1.05})}
props.put('plant_tree',-5.72,6.46,0,2.4);pendant(-4,4.6,1.9,HT);
lamp([-5.3,1.1,-.9],1.3,WARM,null,.02);
const MOv=new Float32Array(moons.flatMap(m=>m.o)),MAv=new Float32Array(moons.flatMap(m=>m.a));
const castCount=G.length/9,solidCount=castCount+GN.length/9;
const hallCount=solidCount+GF.length/9,hallVao=gl.createVertexArray();gl.bindVertexArray(hallVao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(G.concat(GN,GF)),gl.STATIC_DRAW);
[[0,3,0],[1,3,12],[2,2,24],[3,1,32]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,36,o)});

// ---------- shaders ----------
const LIGHTS=`uniform vec4 L[NL];uniform vec3 LC[NL];uniform highp sampler2DArrayShadow shm;uniform vec4 CH[NC];uniform int me;
// is lamp i hidden from w by the room or the furniture (its six-sided shadow map, four soft taps)
float shd(int i,vec3 w,vec3 N){vec3 d=w-L[i].xyz;d+=N*(.02+.004*length(d));vec3 a=abs(d);float ma,f;vec2 st;
 if(a.x>=a.y&&a.x>=a.z){ma=a.x;st=d.yz;f=d.x>0.?0.:1.;}else if(a.y>=a.z){ma=a.y;st=d.xz;f=d.y>0.?2.:3.;}else{ma=a.z;st=d.xy;f=d.z>0.?4.:5.;}
 if(ma<SN)return 1.;float z=((SF+SN)/(SF-SN)-2.*SF*SN/((SF-SN)*(ma-.006)))*.5+.5,l=float(i*6)+f;vec2 u=.5+.5*st/(ma*SK);
 return .25*(texture(shm,vec4(u+vec2(STX,.4*STX),l,z))+texture(shm,vec4(u+vec2(-.4*STX,STX),l,z))+texture(shm,vec4(u+vec2(-STX,-.4*STX),l,z))+texture(shm,vec4(u+vec2(.4*STX,-STX),l,z)));}
// people move, so their shadows are worked out from a simple upright figure (legs, shoulders, head): CH = x, y, floor z, height
float body(vec3 w,vec3 l,vec4 c){vec2 p=c.xy-w.xy;float t=dot(p,l.xy)/max(dot(l.xy,l.xy),1e-4);if(t<=0.||t>=1.)return 1.;float z=(w.z+l.z*t-c.z)/c.w,r=z<.48?.13:z<.82?.21:.10;
 float d=length(p-l.xy*t);return 1.-.82*(1.-smoothstep(r*.6,r+.03+.10*t*length(l.xy),d))*smoothstep(1.03,.96,z);}
vec3 lights(vec3 w,vec3 N,vec3 V,float sh,out vec3 sp){vec3 d=vec3(0.);sp=vec3(0.);int nc=0;int ci[3];
 for(int j=0;j<NC;j++){vec2 e=w.xy-CH[j].xy;if(j!=me&&CH[j].w>0.&&nc<3&&dot(e,e)<14.){ci[nc]=j;nc++;}}
 for(int i=0;i<NL;i++){vec3 q=L[i].xyz-w;float r2=dot(q,q);vec3 l=q*inversesqrt(r2);float a=max(L[i].w/(1.+r2*.5)-.008,0.);if(a<=0.)continue;float s=shd(i,w,N);for(int j=0;j<nc;j++)s*=body(w,q,CH[ci[j]]);
  d+=LC[i]*a*max(dot(N,l)*.78+.22,0.)*mix(.10,1.,s);sp+=LC[i]*a*pow(max(dot(N,normalize(l+V)),0.),sh)*s;}return d;}
vec3 grade(vec3 c,vec3 w,vec3 eye){float f=1.-exp(-length(eye-w)*.03);c=mix(c,vec3(.035,.03,.04),f);c=1.-exp(-c*1.5);return pow(c,vec3(.95));}`;
const mapv=n=>{const m=props.maps[n];return 'vec4('+m.slice(1).map(v=>v.toFixed(6)).join(',')+')'};
const hallPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec2 c;layout(location=3) in float d;
uniform mat4 vp;out vec3 w,n;out vec2 uv;flat out int k;invariant gl_Position;void main(){w=a;n=b;uv=c;k=int(d+.5);gl_Position=vp*vec4(a,1.);}`,`
in vec3 w,n;in vec2 uv;flat in int k;uniform vec3 eye;uniform vec3 chars[NC];uniform sampler2D decor,damask;uniform highp sampler2DArray ptex;uniform float tm,day,dusk;uniform vec4 MO[NM],MA[NM];out vec4 frag;
${LIGHTS}
#define MAPR ${mapv('runner')}
#define LYR ${props.maps.runner[0].toFixed(1)}
#define MAPK ${mapv('kashan')}
#define LYK ${props.maps.kashan[0].toFixed(1)}
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return .5*vn(p)+.25*vn(p*2.1)+.125*vn(p*4.3)+.0625*vn(p*8.7);}
float moon(vec2 p){float m=0.;for(int i=0;i<NM;i++){vec2 d=p-MO[i].xy,st=vec2(dot(d,MA[i].xy),dot(d,MA[i].zw));if(st.x>0.&&st.x<1.&&st.y>0.&&st.y<1.){vec2 g=abs(fract(st*vec2(3.,4.))-.5);m+=(1.-.75*step(.44,max(g.x,g.y)))*smoothstep(1.,.3,st.y)*smoothstep(0.,.05,st.y);}}return m;}
// ---- the grounds seen through the windows: sky, lawns and paths, the other wings, the clock tower, redwoods and lamps, traced per pixel so the view shifts as you move ----
const float GR=-4.3;const vec3 MOON=vec3(-.575,.463,.674),FOGC=vec3(.02,.034,.068);
const vec3 BA[10]=vec3[10](vec3(-65.,-2.,GR),vec3(-59.3,13.8,GR),vec3(-52.5,-15.,GR),vec3(-52.5,38.,GR),vec3(30.,4.,GR),vec3(-35.1,37.3,GR),vec3(-23.6,14.6,GR),vec3(-47.9,20.75,GR),vec3(-45.4,69.6,GR),vec3(-15.5,46.,GR));
const vec3 BB[10]=vec3[10](vec3(-52.5,38.,8.9),vec3(-50.9,22.2,20.7),vec3(-8.5,-2.,7.3),vec3(-8.5,46.,4.3),vec3(46.,30.,3.),vec3(-25.9,46.7,8.7),vec3(-13.1,15.25,-3.48),vec3(-37.4,21.4,-3.48),vec3(-39.7,74.9,0.1),vec3(-15.1,75.,-1.7));
const vec4 TR[20]=vec4[20](vec4(-19.5,7.4,23.,3.9),vec4(-42.1,27.8,20.,3.5),vec4(-41.7,7.2,15.,3.1),vec4(-11.5,51.,36.,4.6),vec4(-10.5,59.,31.,4.4),vec4(-11.5,68.,38.,4.8),vec4(-22.5,82.,35.,4.6),vec4(-38.5,84.,24.,4.),vec4(13.,22.5,46.,5.),vec4(16.,28.5,52.,5.4),vec4(12.5,33.,40.,4.6),vec4(19.,18.,48.,5.),vec4(23.,25.,55.,5.6),vec4(15.,38.,44.,4.8),vec4(21.,33.,50.,5.2),vec4(27.,21.,42.,4.6),vec4(17.,12.,47.,5.),vec4(26.,36.,53.,5.4),vec4(-7.,56.,38.,4.4),vec4(11.,61.,45.,5.));
const vec3 LP[11]=vec3[11](vec3(-26.,13.5,3.2),vec3(-35.,13.5,3.2),vec3(-26.,22.5,3.2),vec3(-35.,22.5,3.2),vec3(-17.5,14.95,3.2),vec3(-43.5,21.05,3.2),vec3(-27.45,29.8,3.2),vec3(-33.55,6.2,3.2),vec3(-30.5,60.5,3.2),vec3(-16.3,62.9,3.2),vec3(-16.3,51.2,3.2));
vec3 facade(vec3 p,vec3 nn,int id){if(nn.z>.5)return vec3(.016,.02,.03);float u=abs(nn.x)>.5?p.y:p.x,v=p.z-GR,top=BB[id].z-GR,lit=.3+.7*max(dot(nn,MOON),0.);
 if(id==6||id==7)return vec3(.03,.05,.04)*lit;                                    // a clipped hedge
 vec3 c=vec3(.10,.046,.036)*(.75+.5*fbm(vec2(u,v)*2.3))*lit*1.25+vec3(.008,.012,.022);
 c=mix(c,vec3(.15,.145,.135)*lit,smoothstep(.12,.04,abs(fract(v/3.6)-.5+.47))+step(top-.5,v));     // stone string courses and parapet
 vec2 cp=vec2(u/2.8,v/3.6),ci=floor(cp),f=fract(cp);
 if(v<top-1.1&&!(id==1&&v>11.5)){float hw=.25,ay=f.y;if(ay>.62)hw*=sqrt(max(0.,1.-pow((ay-.62)/.2,2.)));
  if(abs(f.x-.5)<hw&&ay>.2&&ay<.82){float on=step(id==4?.86:.6,h(ci+float(id)*13.));vec3 warm=mix(vec3(1.,.62,.26),vec3(1.,.8,.5),h(ci*3.1))*(.5+.5*h(ci*7.3));
   vec3 wc=on>.5?warm*(.55+.6*smoothstep(.0,.22,abs(f.x-.5)))*(.8+.2*step(ay,.5)):vec3(.02,.03,.055)+vec3(.04,.055,.09)*max(dot(nn,MOON),0.);
   c=mix(wc,vec3(.02,.015,.012),clamp(step(abs(f.x-.5),.014)+step(abs(ay-.5),.012)+step(abs(ay-.66),.01),0.,1.));}
  else if(abs(f.x-.5)<hw+.045&&ay>.16&&ay<.86)c=vec3(.16,.155,.145)*lit;}
 if(id==1&&nn.x>.5){vec2 d=vec2(u-18.,v-16.2)*1.15;float r=length(d);if(r<2.25){float a=atan(d.x,d.y);c=vec3(1.,.86,.58)*.95;
   c*=1.-.8*step(.9,cos(a*12.))*step(1.55,r)*step(r,1.9);vec2 hh=vec2(sin(-.52),cos(-.52)),hm=vec2(sin(-1.05),cos(-1.05));
   float l1=length(d-hh*clamp(dot(d,hh),0.,1.05)),l2=length(d-hm*clamp(dot(d,hm),0.,1.6));c*=1.-.92*max(smoothstep(.1,.06,l1),smoothstep(.07,.04,l2));c=mix(c,vec3(.05,.04,.03),step(2.02,r));}}
 return c;}
vec3 outside(vec3 ro,vec3 rd){rd+=vec3(1e-5);float up=max(rd.z,0.),az=atan(rd.y,rd.x);
 vec3 col=mix(vec3(.06,.09,.175),vec3(.012,.022,.07),pow(up,.5));
 col+=dusk*(vec3(.62,.27,.15)*pow(1.-up,4.5)*(.35+.65*pow(max(dot(normalize(rd.xy+1e-5),vec2(.966,.258)),0.),2.))+vec3(.02,.05,.16)*pow(1.-up,1.5));   // Black Tie, 6:30 to 7:00 PM: the afterglow in the west, over the quad
 vec3 sd=floor(rd*190.);col+=(1.-dusk)*vec3(.8,.86,1.)*step(.997,h(sd.xy+sd.z*7.3))*smoothstep(.03,.25,rd.z)*.8;
 float md=dot(rd,MOON);col+=(1.-dusk)*vec3(.95,.97,1.)*smoothstep(.99905,.99935,md)*(.82+.18*fbm(rd.xy*60.))+vec3(.2,.27,.42)*pow(max(md,0.),70.)+vec3(.045,.06,.1)*pow(max(md,0.),6.);
 col+=vec3(.035,.045,.07)*smoothstep(.45,.8,fbm(rd.xy/(rd.z+.3)*1.6))*smoothstep(0.,.25,rd.z);
 float hill=.03+.045*fbm(vec2(az*2.5,2.))+.02*fbm(vec2(az*11.,5.));col=mix(vec3(.012,.02,.034),col,smoothstep(hill-.004,hill+.004,rd.z));
 float tH=1e5;
 if(rd.z<-1e-4){float t=(GR-ro.z)/rd.z;vec2 q=ro.xy+rd.xy*t;tH=t;vec3 g=vec3(.016,.036,.028)*(.65+.7*fbm(q*.55))*(1.+.25*fbm(q*4.));
  vec2 c=vec2(-30.5-q.x,18.-q.y),ac=abs(c);float lw=min(min(ac.x-2.4,18.2-ac.x),min(ac.y-2.4,16.4-ac.y));lw=min(lw,length(c)-5.5);if(ac.x<22.&&ac.y<20.)g=mix(vec3(.085,.08,.072)*(.8+.3*fbm(q*5.)),g,smoothstep(-.1,.1,lw));else if(ac.x<15.&&c.y<-28.&&c.y>-57.)g=vec3(.04,.041,.045)*(.8+.3*fbm(q*3.));
  for(int i=0;i<11;i++){float d=length(q-LP[i].xy);g+=(g*5.+vec3(.02,.012,.004))*vec3(1.,.66,.34)*1.5*exp(-d*d*.075);}
  col=mix(g,FOGC,1.-exp(-t*.011));}
 for(int i=0;i<10;i++){vec3 t0=(BA[i]-ro)/rd,t1=(BB[i]-ro)/rd,tn=min(t0,t1),tf=max(t0,t1);float a=max(max(tn.x,tn.y),tn.z),b=min(min(tf.x,tf.y),tf.z);
  if(a>0.&&a<b&&a<tH){tH=a;vec3 nn=vec3(0.);if(tn.x>=tn.y&&tn.x>=tn.z)nn.x=-sign(rd.x);else if(tn.y>=tn.z)nn.y=-sign(rd.y);else nn.z=1.;col=mix(facade(ro+rd*a,nn,i),FOGC,1.-exp(-a*.011));}}
 float rr=dot(rd.xy,rd.xy);
 for(int i=0;i<20;i++){vec4 T=TR[i];float t=dot(T.xy-ro.xy,rd.xy)/rr;if(t>0.&&t<tH){vec2 pp=ro.xy+rd.xy*t-T.xy;float d=length(pp),z=ro.z+rd.z*t-GR,hh=T.z,z0=hh*.24;
   float fz=clamp((z-z0)/(hh-z0),0.,1.),tw=T.w*.15*(1.-.5*z/hh),wd=z<0.||z>hh?0.:z<z0?tw:max(tw*.6,T.w*(1.-fz)*(.62+.75*fbm(vec2(z*1.1,float(i)*3.7))));
   if(d<wd){float rim=smoothstep(.35,1.,d/wd)*max(dot(pp/max(d,1e-3),vec2(-.78,.63)),0.);vec3 tc=(z<z0||d<tw*.6&&z<hh*.5)?vec3(.045,.027,.02)*(.7+.6*fbm(vec2(d*9.+float(i),z*.7)))+vec3(.1,.08,.07)*rim:vec3(.01,.026,.02)*(.6+.8*fbm(vec2(z*2.,d*3.+float(i))))+vec3(.03,.05,.06)*rim;
    col=mix(tc,FOGC,1.-exp(-t*.011));tH=t;}}}
 for(int i=0;i<11;i++){vec3 L=vec3(LP[i].xy,GR+LP[i].z);float t2=dot(L.xy-ro.xy,rd.xy)/rr;if(t2>0.&&t2<tH){float d2=length(ro.xy+rd.xy*t2-L.xy),z=ro.z+rd.z*t2;if(d2<.07&&z<L.z&&z>GR){col=vec3(.012,.012,.014);tH=t2;}}
  float t=dot(L-ro,rd);if(t>0.&&t<tH+.4){float d=length(ro+rd*t-L);col+=vec3(1.,.7,.38)*(1.5*exp(-d*d*10.)+.22*exp(-d*1.7))*exp(-t*.006)*(1.-day);}}
 // the afternoon: the same quad by daylight. Things keep their night colours, brought up to daylight, the lit windows go dull, and the sky is replaced
 if(day>.5){float y=dot(col,vec3(.3,.5,.2));if(tH>9e4)col=rd.z<hill?vec3(.20,.25,.22):mix(vec3(.86,.84,.76),vec3(.36,.52,.74),pow(up,.55))+vec3(.16)*smoothstep(.42,.75,fbm(rd.xy/(rd.z+.3)*1.6));
  else{vec3 q=mix(vec3(y),col,.42)*vec3(1.14,1.02,.84);q=q*12./(1.+q*13.)+.05;col=mix(q,vec3(.66,.64,.56),1.-exp(-tH*.004));}col*=1.9;}
 return col;}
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
 else if(k==4){vec2 s=vec2(.46,.693),q=mod(vec2(uv.x*.92,(1.-uv.y)*2.08),s);base=vec3(.055,.15,.105)*(.9+.2*fbm(vec2(uv.y*3.,uv.x*30.)))*panel(q,s);gloss=.3;sh=50.;}
 else if(k==5){base=vec3(.50,.34,.12);gloss=.95;sh=34.;emit=vec3(.10,.07,.026)*(.5+.5*N.z)+vec3(.2,.14,.06)*pow(1.-max(dot(N,V),0.),3.)*.5;}
 else if(k==6){emit=vec3(1.,.74,.40)*(1.5+.4*sin(w.z*40.));base=vec3(0.);}
 else if(k==7){base=vec3(.78,.74,.66)*(.95+.07*fbm(w.xy*2.));}
 else if(k==8){base=texture(decor,uv).rgb;gloss=.08;}
 else if(k==9){vec2 p=vec2(uv.x,1.-uv.y);vec3 sky=outside(w,normalize(w-eye));sky+=vec3(.022,.015,.008)*(.6+.4*fbm(p*3.));emit=sky;base=vec3(0.);}
 else if(k==10){base=vec3(.19,.165,.125)*(.85+.25*fbm(w.yz*30.+w.x*20.));gloss=.45;sh=26.;}
 else if(k==11){emit=texture(decor,uv).rgb*1.5;base=vec3(0.);}
 else if(k==13){base=wood(abs(N.z)>.5?w.xy:vec2(w.z,al),vec3(.37,.20,.10));gloss=.22;sh=40.;}
 else if(k==14){base=vec3(.035,.06,.15)*(.85+.3*vn(w.xy*90.+w.z*70.))+vec3(.03,.045,.09)*pow(1.-abs(dot(N,V)),2.);}
 else if(k==16){base=vec3(.80,.77,.70);}
 else if(k==17||k==18){vec2 g=abs(fract(vec2(uv.x*3.,uv.y))-.5);float bar=step(.45,g.x);vec3 gls=k==18?vec3(1.,.72,.36)*(.55+.25*vn(uv*vec2(5.,2.))):vec3(.03,.035,.05);emit=mix(gls,vec3(.05,.03,.02),bar);base=vec3(0.);gloss=k==17?.5:0.;}
 else if(k==31||k==33){vec4 R=k==31?MAPR:MAPK;base=texture(ptex,vec3(mix(R.xy,R.zw,uv),k==31?LYR:LYK)).rgb;base=pow(base,vec3(1.25))*(.82+.3*vn(w.xy*140.))*.95;}
 else if(k==39){vec4 R=MAPR;vec2 q=vec2(uv.x,.08+fract(uv.y*.085)*.84);base=pow(texture(ptex,vec3(mix(R.xy,R.zw,q),LYR)).rgb,vec3(1.25))*.95;}
 else if(k==32){float f=abs(dot(N,V));emit=vec3(1.,.76,.44)*(.75+.95*f)*(.82+.3*smoothstep(2.16,2.03,w.z));base=vec3(0.);}
 else if(k==34){float id=floor(uv.x),x=fract(uv.x),p=h(vec2(id,3.)),g=h(vec2(id,5.)),y=uv.y;
  vec3 c=p<.2?vec3(.30,.13,.055):p<.38?vec3(.23,.045,.035):p<.52?vec3(.05,.10,.07):p<.64?vec3(.045,.06,.12):p<.78?vec3(.36,.24,.12):p<.9?vec3(.13,.07,.045):vec3(.42,.34,.22);c*=.75+.5*h(vec2(id,8.));
  base=c*(.75+.4*fbm(vec2(x*3.+id,w.z*26.)))*(.72+.28*smoothstep(0.,.25,x)*smoothstep(1.,.75,x));vec3 au=vec3(.62,.44,.17);float gl=0.;
  if(g>.3){float b=min(min(abs(y-.12),abs(y-.28)),min(abs(y-.62),abs(y-.88)));gl=smoothstep(.009,.004,b);base*=1.-.25*smoothstep(.03,.012,b)*(1.-gl);}
  if(g>.45&&y>.65&&y<.80){vec3 lb=h(vec2(id,9.))<.5?vec3(.17,.025,.025):vec3(.03,.03,.035);base=lb;float tx=step(.45,h(floor(vec2(x*9.,y*70.))+id))*step(.16,x)*step(x,.84)*step(.35,fract(y*35.))*step(.67,y)*step(y,.785);gl=max(gl,tx*.8);}
  base=mix(base,au,gl);gloss=.16+.7*gl;sh=30.;base*=smoothstep(-.02,.1,y)*.35+.65;}
 else if(k==35){base=vec3(.46,.39,.28)*(.7+.4*h(floor(w.xy*400.)));}
 else if(k==36){base=vec3(.10,.07,.045);}
 else if(k==37){vec2 q=vec2(abs(N.x)>.5?w.y:w.x,abs(N.z)>.5?w.y:w.z)/vec2(.215,.072);q.x+=.5*floor(q.y);vec2 f=abs(fract(q)-.5);float mo=smoothstep(.45,.49,max(f.x,f.y*1.0-.02));base=mix(vec3(.17,.075,.05)*(.6+.7*h(floor(q))),vec3(.12,.10,.085),mo)*(.35+.65*smoothstep(1.1,.1,w.z));base*=.55+.45*fbm(w.yz*9.);
  emit=vec3(1.,.30,.06)*.16*smoothstep(.75,.05,w.z)*(.85+.15*sin(tm*9.+w.y*3.));}
 else if(k==38){float b=fbm(w.yz*vec2(14.,40.)+w.x*30.);base=vec3(.06,.045,.035)*(.5+b);emit=vec3(1.,.22,.03)*smoothstep(.46,.66,fbm(w.yz*vec2(22.,30.)+vec2(tm*.07,w.x*20.)))*(.9+.25*sin(tm*3.+w.y*20.))*1.5;}
 else if(k==20){base=vec3(.20,.035,.028)*(.8+.4*fbm(w.yz*14.+w.x*9.));gloss=.35;sh=22.;}
 else if(k==21){vec3 q=w*vec3(5.,5.,6.);float v=fbm(q.yz+q.x*1.7+2.*fbm(q.yz*.7+q.x));float vein=smoothstep(.055,.0,abs(v-.46))*.55+smoothstep(.02,0.,abs(fbm(q.yz*1.9+7.+q.x)-.5))*.3;base=mix(vec3(.60,.575,.53)*(.88+.22*v),vec3(.27,.26,.27),vein);gloss=.4;sh=60.;}
 else if(k==22){float hh=1.-uv.y,wx=w.x*37.,e=uv.x-.5;e+=.07*(fbm(vec2(hh*4.-tm*1.7,wx))-.45)*hh*2.;
  float f=fbm(vec2(e*7.+wx,hh*2.2-tm*1.7))+.35*fbm(vec2(e*17.+wx,hh*5.-tm*3.1)),fl=clamp(f*1.55-hh*1.25+.10-1.9*e*e*(1.+hh*2.),0.,1.);fl*=smoothstep(.5,.34,abs(uv.x-.5))*smoothstep(0.,.10,hh);
  vec3 c=vec3(1.,.30,.05)*fl*fl*1.9+vec3(1.,.62,.22)*pow(fl,3.5)*3.2;frag=vec4(1.-exp(-c*1.1),1.);return;}
 else if(k==24){base=pow(texture(damask,vec2(al,w.z)/1.1).rgb,vec3(1.35))*.92;gloss=.05;}
 else if(k==28){base=vec3(.22,.028,.038)*(.82+.3*fbm(vec2(al*9.,w.z*3.)));base+=vec3(.16,.03,.03)*pow(1.-abs(dot(N,V)),2.5);base=mix(base,vec3(.5,.36,.13),step(.05,uv.y)*step(uv.y,.085)+step(.11,uv.y)*step(uv.y,.118));}
 else if(k==29){base=vec3(.025,.02,.02);}
 float ao=(.5+.5*smoothstep(0.,.5,w.z))*(.62+.38*smoothstep(0.,.45,3.3-w.z));bool open=(w.x>0.&&w.y>21.&&w.y<29.)||(w.x<0.&&w.y<7.);if(abs(N.z)>.5&&abs(w.x)<1.8&&!open)ao*=.62+.38*smoothstep(0.,.5,1.8-abs(w.x));
 if(k==2||k==31||k==33||k==15){for(int i=0;i<NC;i++){float d=length(w.xy-chars[i].xy);ao*=1.-.5*smoothstep(.42,.06,d);}
  emit+=base*mix(vec3(.5,.62,1.)*.6,vec3(1.5,1.22,.82)*1.25,day)*moon(w.xy)*step(-.05,w.z);}
 vec3 sp;vec3 d=lights(w,N,V,sh,sp);vec3 col=base*(vec3(.17,.15,.15)+vec3(.20,.20,.19)*day+d)*ao+sp*gloss*ao+emit;
 if(k==2){col+=vec3(.035,.03,.028)*pow(1.-max(dot(V,N),0.),3.)*ao;}
 frag=vec4(grade(col,w,eye),1.);}`);
// shader text for the character program (fragment): declare W_DECL with the other uniforms, put W_MAT before the light call and W_SPEC after it
const W_DECL='in vec4 vk;uniform float fem;uniform vec3 fskin,shoe,metal,knit;',
W_MAT=`vec3 spt=vec3(1.);if(fem>.5){float sd=1.-vk.y,g=vk.z;gloss=g*.45;sh=mix(9.,30.,g);
  if(k==5){base=fskin*skin*pow(vec3(sd),vec3(.55,.85,.95));gloss=.07;sh=14.;
   if(knit.x>0.&&rest.z<1.16&&abs(rest.x-1.25)<.43){base=rest.z<.62?vec3(.035,.032,.04):knit*(.5+.5*sd)*(.9+.1*sin(rest.z*900.)*smoothstep(1.1,.45,fwidth(rest.z)*900.));gloss=.04;}}
  else if(k==1){vec4 q=texture(atlas,uv);float m=clamp(q.a*2.-1.,0.,1.);base=mix(vec3(.050,.034,.026)*hair,q.rgb*skin,m);gloss=.07*m;sh=14.;}
  else if(k==2){base*=.30+.70*sd;gloss=.30*sd;sh=20.;spt=hair*.45+.35;}
  else if(k==3){gloss=.45;sh=90.;}
  else if(k==6||k==8){vec3 c=k==6?sweater:trousers;float sat=smoothstep(.2,.5,g);base=c*(.45+.55*sd);gloss=mix(.05,.75,sat)*(.3+.7*sd);sh=mix(7.,20.,sat);spt=mix(vec3(1.),c*1.9+.06,sat*.85+.1);}
  else if(k==9){base=shoe*sd;gloss=.55;sh=34.;}
  else if(k==11){base=metal*.55;gloss=1.3;sh=44.;spt=metal*1.3;}
  else if(k==12){base=vk.w*255.>.5?vec3(.62,.42,.16):vec3(.16,.17,.19);gloss=1.5;sh=70.;}}`,
W_SPEC='sp*=spt;';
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
 else if(k==6)base=sweater*(.88+.08*sin(rest.x*820.)*smoothstep(1.1,.45,fwidth(rest.x)*820.));
 else if(k==7)base=shirt;else if(k==8)base=trousers;else if(k==9){base=vec3(.27,.14,.07);gloss=.35;sh=30.;}else if(k==10)base=vec3(.04,.035,.03);else {base=vec3(.6,.6,.62);gloss=.8;}
 ${W_MAT}vec3 sp;vec3 d=lights(w,N,V,sh,sp);${W_SPEC}float rim=pow(1.-max(dot(N,V),0.),3.);
 vec3 col=base*(vec3(.15,.14,.165)+d*.95)+sp*gloss+base*rim*.25*d;frag=vec4(grade(col,w,eye),1.);}`);
const glowPr=program(`layout(location=0) in vec2 a;uniform mat4 vp;uniform vec3 pos,rt,upv;uniform float size;out vec2 q;void main(){q=a;gl_Position=vp*vec4(pos+(rt*a.x+upv*a.y)*size,1.);}`,
`in vec2 q;uniform vec3 colr;out vec4 frag;void main(){float d=length(q);frag=vec4(colr*(.5*exp(-d*d*5.)+.16*exp(-d*2.2))*smoothstep(1.,.6,d),1.);}`);
props.build(program,LIGHTS);
// depth only: for the pass that runs before the room is shaded (so no wall behind a wall is ever lit), and for the shadow maps
const zPr=program('layout(location=0) in vec3 a;uniform mat4 vp;invariant gl_Position;void main(){gl_Position=vp*vec4(a,1.);}','out vec4 frag;void main(){frag=vec4(0.);}');
// The lamps and the furniture do not move, so every lamp's six shadow pictures are drawn once, at the start.
const shTex=gl.createTexture();
function bakeShadows(){gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D_ARRAY,shTex);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,1,gl.DEPTH_COMPONENT16,SRES,SRES,NL*6);
 for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D_ARRAY,k,v);
 const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.viewport(0,0,SRES,SRES);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,2);gl.useProgram(zPr.p);
 const A=(SF+SN)/(SF-SN),B=-2*SF*SN/(SF-SN),AX=[[0,1,2,1],[0,1,2,-1],[1,0,2,1],[1,0,2,-1],[2,0,1,1],[2,0,1,-1]];
 lamps.forEach((l,i)=>AX.forEach(([m,s,t,g],f)=>{gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,shTex,0,i*6+f);gl.clear(gl.DEPTH_BUFFER_BIT);
  const M=new Float32Array(16);M[s*4]=1/SK;M[t*4+1]=1/SK;M[m*4+2]=g*A;M[m*4+3]=g;M[12]=-l.p[s]/SK;M[13]=-l.p[t]/SK;M[14]=-g*A*l.p[m]+B;M[15]=-g*l.p[m];
  gl.uniformMatrix4fv(zPr.u.vp,false,M);gl.bindVertexArray(hallVao);gl.drawArrays(gl.TRIANGLES,0,castCount);props.depth()}));
 gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(fb);gl.activeTexture(gl.TEXTURE0)}
const glowVao=gl.createVertexArray();gl.bindVertexArray(glowVao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);

// ---------- hero mesh and animation ----------
const b64=s=>{if(typeof s!=='string')return s.slice();const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return a};
const info=DATA.info,bin=b64(DATA.bin),ANIM=new Float32Array(b64(DATA.anim).buffer),NB=info.bones,FS=NB*12;
const heroVao=gl.createVertexArray();gl.bindVertexArray(heroVao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,bin.subarray(0,info.verts*32),gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,32,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.BYTE,true,32,12);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,2,gl.UNSIGNED_SHORT,true,32,16);
gl.enableVertexAttribArray(3);gl.vertexAttribIPointer(3,4,gl.UNSIGNED_BYTE,32,20);gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,4,gl.UNSIGNED_BYTE,true,32,24);gl.enableVertexAttribArray(5);gl.vertexAttribPointer(5,4,gl.UNSIGNED_BYTE,false,32,28);
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(bin.slice(info.verts*32).buffer),gl.STATIC_DRAW);gl.bindVertexArray(null);
const pose=new Float32Array(FS);
// adds one clip to the pose at a weight; loops wrap round, one-shots (once) stop on their last frame
function sample(name,ph,wt,once){if(wt<=0)return;const [s,N]=info.clips[name],f=once?clamp(ph,0,1)*(N-1):(ph%1+1)%1*N,i=min(floor(f),N-1),j=once?min(i+1,N-1):(i+1)%N,t=f-floor(f),a=(s+i)*FS,b=(s+j)*FS;for(let k=0;k<FS;k++)pose[k]+=wt*(ANIM[a+k]*(1-t)+ANIM[b+k]*t)}
const WALK=1.35,RUN=4.0,CROUCH=.85,DW=info.dist.walk*SC,DR=info.dist.run*SC,DC=info.dist.crouchw*SC,ease=(k,dt)=>1-exp(-k*dt);
// ---------- women: a second character model drawn by the same character shader ----------
// Needs DATA.women={info,bin,anim,atlas}. A look with model:'f' picks  outfit (lbd slip halter cami backless), face 0-3, hairdo (waves sleek sidepart bob updo pony curlbob swept),
// hair (tint; names in W_INFO.hairColours), sweater = dress or top, trousers = trousers or skirt, shoe, metal, skin (tint, 1 1 1), glass:1 to hold a flute.
// Ready-made looks: W_INFO.looks. womanLook(look) fills in whatever is missing. Without DATA.women everyone stays the hero.
const W_INFO=DATA.women&&DATA.women.info,W_M=W_INFO&&(()=>{const b=b64(DATA.women.bin),n=W_INFO.verts*32,vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,b.subarray(0,n),gl.STATIC_DRAW);
 [[0,3,gl.FLOAT,0],[1,4,gl.BYTE,12,1],[2,2,gl.UNSIGNED_SHORT,16,1],[3,4,gl.UNSIGNED_BYTE,20,2],[4,4,gl.UNSIGNED_BYTE,24,1],[5,4,gl.UNSIGNED_BYTE,28]].forEach(([i,c,t,o,m])=>{gl.enableVertexAttribArray(i);m===2?gl.vertexAttribIPointer(i,c,t,32,o):gl.vertexAttribPointer(i,c,t,!!m,32,o)});
 // each part (outfit, head, hair, glass) as first index and count, at three levels of detail; the lighter two weld nearby vertices that face the same way
 const full=new Uint32Array(b.slice(n).buffer),dv=new DataView(b.buffer,b.byteOffset),out=[full],part=new Map;let end=full.length;const ranges=[...Object.values(W_INFO.outfits),...W_INFO.faces.map(f=>f.range).filter(Boolean),...Object.values(W_INFO.hairdos),W_INFO.glass];
 for(const r of ranges)part.set(r[0],[r]);
 const of=new Uint8Array(W_INFO.verts),head=new Uint8Array(W_INFO.verts);ranges.forEach((r,q)=>{const h=W_INFO.faces.some(f=>f.range===r);for(let i=r[0];i<r[0]+r[1];i++){of[full[i]]=q;head[full[i]]=h}});
 for(const [cell0,face,same] of [[.007,.0035,13000],[.020,.011,6500]]){const seens=ranges.map(()=>new Map),map=new Uint32Array(W_INFO.verts);for(let i=0;i<W_INFO.verts;i++){const o=i*32,cell=head[i]?face:cell0,q=k=>Math.round(dv.getFloat32(o+k*4,true)/cell)+256,key=((q(0)*1024+q(1))*1024+q(2))*8192+b[o+28]*256+(dv.getUint16(o+16,true)>>12)*16+(dv.getUint16(o+18,true)>>12),x=dv.getInt8(o+12),y=dv.getInt8(o+13),z=dv.getInt8(o+14);
   const seen=seens[of[i]];let l=seen.get(key),g=-1;if(!l)seen.set(key,l=[]);for(const j of l){const p=j*32;if(x*dv.getInt8(p+12)+y*dv.getInt8(p+13)+z*dv.getInt8(p+14)>same){g=j;break}}if(g<0){l.push(i);g=i}map[i]=g}
  for(const [f,c] of ranges){const t=[];for(let i=f;i<f+c;i+=3){const p=map[full[i]],q=map[full[i+1]],r=map[full[i+2]];if(p!==q&&q!==r&&r!==p)t.push(p,q,r)}out.push(new Uint32Array(t));part.get(f).push([end,t.length]);end+=t.length}}
 const ix=new Uint32Array(end);let at=0;for(const p of out){ix.set(p,at);at+=p.length}gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);gl.bindVertexArray(null);
 return {key:'f',info:W_INFO,vao,part,ANIM:new Float32Array(b64(DATA.women.anim).buffer),FS:W_INFO.bones*12,pose:new Float32Array(W_INFO.bones*12),tex:null,src:DATA.women.atlas,cx:1.25,oz:.238,lods:[[0,0],[0,0],[0,0]]}})();
const isW=c=>!!W_M&&c.model==='f';
function womanLook(l){if(!W_INFO||l.model!=='f')return l;const L=Object.values(W_INFO.looks),b=L.find(d=>d.outfit===l.outfit)||L[0];return {shirt:[.5,.5,.5],...b,...l}}
function sampleW(name,ph,wt){if(!(wt>0))return;const {FS,ANIM,pose}=W_M,[s,N]=W_INFO.clips[name]||W_INFO.clips.idle,f=(ph%1+1)%1*N,i=floor(f)%N,j=(i+1)%N,t=f-floor(f),a=(s+i)*FS,b=(s+j)*FS;for(let k=0;k<FS;k++)pose[k]+=wt*(ANIM[a+k]*(1-t)+ANIM[b+k]*t)}
const durOf=c=>isW(c)?W_INFO.dur[c.clip]||4:info.dur[c.clip]||2.5;
// metres per stride cycle, walk to run
const strideW=wr=>(W_INFO.dist.walk*(1-wr)+W_INFO.dist.run*wr)*SC;
function setPoseW(c){W_M.pose.fill(0);const s=c.w[0]+c.w[1]+c.w[2],m=c.mixT??1;sampleW(c.clip,c.idle,c.w[0]/s*m);if(m<1)sampleW(c.clip0,c.idle0,c.w[0]/s*(1-m));sampleW('walk',c.ph,c.w[1]/s);sampleW('run',c.ph,c.w[2]/s)}
// draws her; the character program is bound and its model matrix and colours are set. lod 0, 1 or 2. Leaves her mesh and atlas bound.
function drawWoman(k,u,lod){if(!W_M.tex)return;const I=W_INFO,F=I.faces[k.face|0]&&I.faces[k.face|0].range?I.faces[k.face|0]:I.faces.find(f=>f.range),rs=[I.outfits[k.outfit]||Object.values(I.outfits)[0],F.range,I.hairdos[k.hairdo]||Object.values(I.hairdos)[0]];if(k.glass||/glass/.test(k.clip))rs.push(I.glass);
 gl.bindVertexArray(W_M.vao);gl.bindTexture(gl.TEXTURE_2D,W_M.tex);gl.uniform4fv(u.B,W_M.pose);gl.uniform1f(u.fem,1);gl.uniform3fv(u.fskin,F.skin);gl.uniform3fv(u.shoe,k.shoe||[.02,.02,.022]);gl.uniform3fv(u.metal,k.metal||[.7,.7,.7]);gl.uniform3fv(u.knit,k.knit||[0,0,0]);
 for(const r of rs){const [f,n]=W_M.part.get(r[0])[lod|0];gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_INT,f*4)}gl.uniform1f(u.fem,0)}
// w: weights of idle, walk and jog. cr: how far into the crouch. tr: stepping round on the spot. st: on stairs. lay: clips played over the top.
function makeChar(x,y,h,look_){return {x,y,z:0,h,v:0,vx:0,vy:0,roll:0,pit:0,w:[1,0,0],ph:random(),idle:random(),ci:random(),crouch:false,cr:0,tr:0,st:0,hp:h,lay:[],clip:'idle',...womanLook(look_)}}
// play a clip over the walking pose: fades in and out, loops or runs once
function layer(c,clip,o={}){const l={clip,t:o.from||0,w:0,to:1,in:o.in??.18,out:o.out??.22,loop:!!o.loop,rate:o.rate||1};c.lay.push(l);return l}
// idle, walk and jog are mixed by speed, standing and crouched versions by the crouch; the stride is tied to the distance covered, so feet do not slide
function animate(c,dt){const v=c.v,e=ease(10,dt);c.cr+=((c.crouch?1:0)-c.cr)*ease(7,dt);
 const ws=mix(WALK,CROUCH,c.cr),wr=clamp((v-ws)/(RUN-ws),0,1),om=abs(angd(c.h,c.hp))/max(dt,1e-4);c.hp=c.h;c.tr+=((v<.6?clamp((om-.7)/2.2,0,1):0)-c.tr)*ease(9,dt);   // no turning clip in the library: he steps on the spot while he turns
 const ww=max(v<ws?clamp(v/(ws*.55),0,1):1-wr,.75*c.tr*(1-wr)),T=[1-ww-wr,ww,wr];
 c.ph+=dt*(max(v,.35)/((isW(c)?strideW(wr):mix(mix(DW,DC,c.cr),DR,wr))*(1-.45*c.st))+c.tr*1.2);c.idle+=dt/durOf(c);c.ci+=dt/info.dur.crouch;for(let i=0;i<3;i++)c.w[i]+=(T[i]-c.w[i])*e;
 for(const l of c.lay){l.t+=dt*l.rate;l.w=l.to>l.w?min(l.to,l.w+dt/l.in):max(l.to,l.w-dt/l.out)}if(c.lay.length)c.lay=c.lay.filter(l=>l.to>0||l.w>0)}
// a natural upright stance: the model's own straight legs and back, with the arms hanging as they do on average over a walk (the library's
// standing clips crouch like a fencer). Same code as the street scene.
const STAND=(()=>{const [s,N]=info.clips.walk,m=new Float32Array(FS),o=new Float32Array(FS);for(let i=0;i<N;i++)for(let k=0;k<FS;k++)m[k]+=ANIM[(s+i)*FS+k]/N;
 for(let b=0;b<NB;b++){if(b<5||b>12){o[b*12]=o[b*12+5]=o[b*12+10]=1;continue}
  const C=m.subarray(24,36),A=m.subarray(b*12,b*12+12);for(let r=0;r<3;r++){const q=[C[r],C[4+r],C[8+r]];for(let c=0;c<4;c++)o[b*12+r*4+c]=q[0]*(A[c]-(c===3?C[3]:0))+q[1]*(A[4+c]-(c===3?C[7]:0))+q[2]*(A[8+c]-(c===3?C[11]:0))}}
 return o})();
function setPose(c){if(isW(c))return setPoseW(c);pose.fill(0);let L=0;for(const l of c.lay)L+=l.w;const n=L>1?1/L:1,b=(1-min(1,L))/(c.w[0]+c.w[1]+c.w[2]),cr=c.cr,up=1-cr,st=c.clip==='idle'?.86:c.clip==='talk'?.6:0,wi=b*c.w[0];
 if(b>0){sample(c.clip,c.idle,wi*(1-st)*up);if(st*up>0)for(let k=0;k<FS;k++)pose[k]+=wi*st*up*STAND[k];sample('crouch',c.ci,wi*cr);sample('walk',c.ph,b*c.w[1]*up);sample('crouchw',c.ph,b*c.w[1]*cr);sample('run',c.ph,b*c.w[2])}
 for(const l of c.lay)sample(l.clip,l.t/info.dur[l.clip],l.w*n,!l.loop)}
const LOOKS=[{sweater:[.035,.05,.115],hair:[1,1,1],skin:[1,1,1],trousers:[.60,.52,.37],shirt:[.50,.62,.86]},
 {sweater:[.26,.035,.05],hair:[2.3,1.9,1.25],skin:[1.06,1.03,1.02],trousers:[.13,.14,.19],shirt:[.86,.86,.84]},
 {sweater:[.035,.14,.09],hair:[.42,.42,.5],skin:[.70,.64,.60],trousers:[.55,.50,.42],shirt:[.84,.80,.66]},
 {sweater:[.36,.37,.40],hair:[1.7,.85,.55],skin:[1.1,1.06,1.08],trousers:[.10,.12,.2],shirt:[.55,.25,.28]},
 {sweater:[.62,.56,.40],hair:[.7,.62,.55],skin:[.9,.86,.84],trousers:[.14,.13,.13],shirt:[.9,.9,.92]}];
const player=makeChar(.2,35.5,PI,LOOKS[0]);
LOOKS.push({sweater:[.60,.57,.48],hair:[1.9,1.5,.9],skin:[1.04,1.0,1.0],trousers:[.09,.11,.18],shirt:[.2,.3,.6]},{sweater:[.05,.17,.11],hair:[.5,.45,.45],skin:[.8,.74,.7],trousers:[.5,.46,.38],shirt:[.9,.88,.84]});
const npcs=[],chars=[player];
// put these people on the floor (at most NC with the player: the shaders carry that many shadows)
function cast(list){npcs.length=0;npcs.push(...list);chars.length=1;chars.push(...npcs.slice(0,NC-1))}

// ---------- painted wall art, signs and door numbers ----------
function art(heroImg){const c=document.createElement('canvas');c.width=c.height=2048;const x=c.getContext('2d'),S=512;
 const at=(i,f)=>{x.save();x.translate((i%4)*S,floor(i/4)*S);x.beginPath();x.rect(0,0,S,S);x.clip();f();x.restore()};
 const frame=(a='#7a5a22',b='#c9a24a')=>{x.fillStyle='#2a1708';x.fillRect(0,0,S,S);const g=x.createLinearGradient(0,0,S,S);g.addColorStop(0,b);g.addColorStop(.5,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(8,8,S-16,S-16);x.fillStyle='#3a260d';x.fillRect(34,34,S-68,S-68);x.fillStyle='#e9dfc6';x.fillRect(40,40,S-80,S-80)};
 const serif=(px,w='bold')=>x.font=w+' '+px+'px Georgia,"Times New Roman",serif';x.textAlign='center';x.textBaseline='middle';
 const crest=(cx,cy,s)=>x.drawImage(heroImg,1792,0,256,256,cx-s/2,cy-s/2,s,s);
 at(3,()=>{x.fillStyle='#3a220f';x.fillRect(0,0,S,S);x.fillStyle='#b88d5a';x.fillRect(16,16,S-32,S-32);for(let i=0;i<2600;i++){x.fillStyle=i%2?'rgba(80,50,20,.22)':'rgba(240,210,160,.16)';x.fillRect(16+(i*7919)%480,16+(i*104729)%480,2,2)}
  const paper=(px,py,w,h,col,rot,f)=>{x.save();x.translate(px,py);x.rotate(rot);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(4,5,w,h);x.fillStyle=col;x.fillRect(0,0,w,h);f&&f(w,h);x.fillStyle='#b3261e';x.beginPath();x.arc(w/2,10,6,0,7);x.fill();x.restore()};
  const lines=(w,h,n=7)=>{x.fillStyle='rgba(40,40,60,.55)';for(let i=0;i<n;i++)x.fillRect(12,44+i*15,(w-24)*(.6+.4*((i*37)%10)/10),3)};
  paper(40,44,150,190,'#f2ead6',-.04,(w,h)=>{serif(15);x.fillStyle='#12224a';x.fillText('QUIET HOURS',w/2,26);lines(w,h,9)});paper(214,36,130,150,'#e9d36b',.05,(w,h)=>{serif(14);x.fillStyle='#3a2a00';x.fillText('CREW TRYOUTS',w/2,26);lines(w,h,5)});
  paper(360,52,112,150,'#f3f1ea',-.02,(w,h)=>{serif(13);x.fillStyle='#7a1420';x.fillText('LOST: KEYS',w/2,26);lines(w,h,6)});paper(60,260,170,120,'#d9e6f0',.03,(w,h)=>{serif(15);x.fillStyle='#12224a';x.fillText('WINTER FORMAL',w/2,26);lines(w,h,4)});
  paper(252,214,200,150,'#0d1836',-.03,(w,h)=>{crest(w/2,62,70);serif(15);x.fillStyle='#c9a24a';x.fillText('NORTH HALL',w/2,112);x.fillText('HOUSE MEETING · SUN',w/2,132)});paper(110,392,150,84,'#f2ead6',.06,(w,h)=>lines(w,h,2));paper(300,384,150,96,'#f7c9c9',-.05,(w,h)=>{serif(13);x.fillStyle='#5a0d16';x.fillText('RIDE BOARD',w/2,26);lines(w,h,3)})});
 at(4,()=>{x.fillStyle='#0d1836';x.fillRect(0,0,S,S);x.fillStyle='#c9a24a';x.fillRect(0,0,S,26);x.fillRect(0,S-26,S,26);x.fillRect(96,26,20,S);x.fillRect(396,26,20,S);x.fillStyle='#7a1420';x.fillRect(116,26,14,S);x.fillRect(382,26,14,S);crest(256,150,210);serif(54);x.fillStyle='#c9a24a';x.fillText('XIII',256,330);serif(22);x.fillText('NORTH',256,400);x.fillText('HALL',256,430)});
 // plaque (two cells wide), exit sign, door numbers
 x.save();x.translate(0,1024);let g=x.createLinearGradient(0,0,0,360);g.addColorStop(0,'#3d2410');g.addColorStop(1,'#22130a');x.fillStyle=g;x.fillRect(0,0,1024,740);x.strokeStyle='#c9a24a';x.lineWidth=8;x.strokeRect(28,28,968,680);x.fillStyle='#c9a24a';serif(110);x.fillText('NORTH HALL',512,210);serif(60,'normal');x.fillText('Second Floor',512,360);x.fillText('Rooms 201 – 210',512,470);serif(44,'italic');x.fillText('Lights out at ten',512,610);x.restore();

 doors.forEach((d,i)=>{x.save();x.translate(i*128,1792);x.fillStyle='#3a260d';x.fillRect(0,0,128,64);const gg=x.createLinearGradient(0,0,0,64);gg.addColorStop(0,'#d9b862');gg.addColorStop(1,'#8f6d28');x.fillStyle=gg;x.beginPath();x.ellipse(64,32,58,27,0,0,7);x.fill();x.fillStyle='#2a1a06';serif(34);x.fillText(d.n,64,34);x.restore()});
 return c}
const tex=(im,rep)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,8);return t};
let atlasTex,decorTex,damaskTex;

// ---------- camera, input ----------
const START={x:1.05,y:32.4,h:-PI/2-.5,yaw:PI+.12};
const keys={};let camYaw=START.yaw,camPitch=.1,dragging=false,state='intro',clock=0,free=null,sim=null,lastLook=-9,camD=2.9,camX=START.x,camY=START.y,camZ=0,camDrop=0,fovK=0;
const tap={use:0,crouch:0};let padWas={},onPad=false,tipText='';      // E uses, C crouches (taps, read once by update)
addEventListener('keydown',e=>{keys[e.code]=1;onPad=false;if(!e.repeat){if(e.code==='KeyE')tap.use=1;if(e.code==='KeyC')tap.crouch=1;if(e.code==='KeyR'&&state==='done'&&!handing)reset()}if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault()});
addEventListener('keyup',e=>keys[e.code]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
const lookBy=(dx,dy,s)=>{camYaw+=dx*s;camPitch=clamp(camPitch+dy*s*.8,-.3,.65);lastLook=clock};
cv.addEventListener('pointerdown',e=>{dragging=true;if(state==='play'&&e.pointerType==='mouse'&&cv.requestPointerLock){const p=cv.requestPointerLock();p&&p.catch&&p.catch(()=>{})}});addEventListener('pointerup',()=>dragging=false);
addEventListener('pointermove',e=>{const lock=document.pointerLockElement===cv;if(lock||dragging)lookBy(e.movementX,e.movementY,lock?.0026:.005)});
function pad(){const g=navigator.getGamepads&&[...navigator.getGamepads()].find(p=>p&&p.connected);if(!g)return null;const dz=v=>abs(v||0)<.15?0:v,b=i=>!!(g.buttons[i]&&g.buttons[i].pressed);
 return {f:-dz(g.axes[1]),r:dz(g.axes[0]),lx:dz(g.axes[2]),ly:dz(g.axes[3]),run:b(2)||b(7)||b(10),use:b(0),crouch:b(1)}}
const $=id=>document.getElementById(id),ease2=t=>t*t*(3-2*t);
const angd=(a,b)=>{let d=(a-b)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};

// ---------- where people can be ----------
// where the player's centre may be: corridor, common room, landing, the strip to the stair head, the stairs
const AREAS=[[-1.42,.75,1.42,LEN-1],[-1.42,LY0+.75,LX-.45,LY1-.75],[SX+.45,WELL+.5,1.42,SY-.45],[TOP+.35,.6,1.42,WELL+.5],[SX+1.2,.5,TOP+.36,WELL-.32]],inA=(x,y)=>AREAS.some(a=>x>=a[0]&&x<=a[2]&&y>=a[1]&&y<=a[3]);
const BOXES=[[6.15,23.85,LX,26.15],[-HW,9.7,-HW+.05,12.3],[-HW,15.7,-HW+.05,18.3]];      // the hearth; the furniture pushes people out by itself (props.push), and so do the oak posts
const POSTS=[[HW,23.67],[HW,26.33],[HW,LY0],[HW,LY1],[-HW,SY],[TOP,WELL+.08]].map(([x,y])=>({x,y,r:.19}));
const floorZ=(x,y)=>x<TOP&&y<WELL?-min(NSTEP,floor((TOP-x)/STEP)+1)*RISE:0;
// the floor under a point, with steps eased by distance: he keeps a tread's height until its edge, then comes down (or up) across the next tread instead of popping
function ground(x,y){const z0=floorZ(x,y),e=.3,gx=floorZ(x+e,y)-floorZ(x-e,y),gy=floorZ(x,y+e)-floorZ(x,y-e),g=hypot(gx,gy);if(g<.02)return [z0,0];
 const ux=gx/g,uy=gy/g,far=.6,edge=sg=>{for(let t=.02;t<far;t+=.02){const z=floorZ(x+sg*ux*t,y+sg*uy*t);if(z!==z0){let lo=t-.02,hi=t;for(let i=0;i<6;i++){const m=(lo+hi)/2;floorZ(x+sg*ux*m,y+sg*uy*m)===z0?lo=m:hi=m}return [hi,z]}}return [far,z0]};
 const [b,zb]=edge(1),[a]=edge(-1),T=a<far&&b<far?a+b:.28;return [z0+max(0,zb-z0)*max(0,1-b/T-.25),a<far||b<far?1:0]}
// walls stop only the part of a step that goes into them, so he slides along; furniture and people push him out the nearest side
function collide(c,ox,oy){if(!inA(c.x,c.y)){if(inA(c.x,oy)){c.y=oy;c.vy=0}else if(inA(ox,c.y)){c.x=ox;c.vx=0}else{c.x=ox;c.y=oy;c.vx=c.vy=0}}
 for(let k=0;k<2;k++){for(const [x0,y0,x1,y1] of BOXES)if(c.x>x0&&c.x<x1&&c.y>y0&&c.y<y1){const e=[c.x-x0,x1-c.x,c.y-y0,y1-c.y],i=e.indexOf(min(...e));if(i===0){c.x=x0;c.vx=min(c.vx,0)}else if(i===1){c.x=x1;c.vx=max(c.vx,0)}else if(i===2){c.y=y0;c.vy=min(c.vy,0)}else{c.y=y1;c.vy=max(c.vy,0)}}
 for(let i=0;i<2;i++){props.push(c);for(const o of POSTS){const qx=clamp(c.x,o.x-.18,o.x+.18),qy=clamp(c.y,o.y-.18,o.y+.18),dx=c.x-qx,dy=c.y-qy,d=hypot(dx,dy);if(d<.27&&d>1e-5){c.x=qx+dx/d*.27;c.y=qy+dy/d*.27;const v=(c.vx*dx+c.vy*dy)/d;if(v<0){c.vx-=v*dx/d;c.vy-=v*dy/d}}}}
 for(const n of npcs){const dx=c.x-n.x,dy=c.y-n.y,d=hypot(dx,dy);if(d<.5&&d>1e-4){const k=(.5-d)/d;c.x+=dx*k;c.y+=dy*k;const vn=(c.vx*dx+c.vy*dy)/d;if(vn<0){c.vx-=vn*dx/d;c.vy-=vn*dy/d}}}}
 // people may have pushed him: if that put him past a wall, he stays where he was
 if(!inA(c.x,c.y)){c.x=ox;c.y=oy;c.vx=c.vy=0}}

// ---------- using things ----------
// a spot he can use: {x,y,r,label (text or function),on(),job:'hide',off}. night.js fills the list.
const SPOTS=[];
const tipEl=$('tip');
function showTip(key,text){const t=text?key+'  '+text:'';if(t!==tipText){tipText=t;if(t)tipEl.innerHTML='<b>'+key+'</b>'+text;tipEl.style.opacity=t?1:0}}
function nearSpot(p){let best=null,bd=1e9;for(const s of SPOTS){if(s.off&&s.off())continue;const d=hypot(s.x-p.x,s.y-p.y);if(d>(s.r||1))continue;const a=atan2(s.x-p.x,s.y-p.y),o=min(abs(angd(a,p.h)),abs(angd(a,camYaw)));if(o>(s.arc||2.1))continue;const q=d+o*.9;if(q<bd){bd=q;best=s}}return best}
// a job moves him without the keys. `hide`: he climbs on to a window seat and crouches there until a move key, C or E brings him down
function startHide(s){const p=player;p.job={s,ph:'up',t:0,from:[p.x,p.y,p.z,p.h]};p.crouch=true;p.vx=p.vy=0}
function stepJob(dt,inp,used){const p=player,j=p.job;if(!j)return;j.t+=dt;const s=j.s,go=(A,B,d)=>{const u=ease2(min(1,j.t/d)),lift=sin(PI*u)*.06;p.x=mix(A[0],B[0],u);p.y=mix(A[1],B[1],u);p.z=mix(A[2],B[2],min(1,u*1.35))+lift;p.h=A[3]+angd(B[3],A[3])*u;p.v=j.t<d?.7:0;return j.t>=d};
 if(j.ph==='up'){if(go(j.from,s.seat,.75)){j.ph='in';j.t=0;p.v=0}}
 else if(j.ph==='in'){p.v=0;if(j.t>.25&&(inp>.3||used)){j.ph='down';j.t=0;j.from=[p.x,p.y,p.z,p.h]}}
 else if(go(j.from,s.out,.6)){p.job=null;p.z=0;p.v=0;if(!used)p.crouch=true}}

// ---------- every frame ----------
const busy=()=>!!(window.Sign13&&!testing&&window.Sign13.busy);
function update(dt){clock+=dt;const p=player;
 // a text box, the phone or a fade is up: everyone holds still, but goes on breathing
 if(busy()||MODE.held){p.vx=p.vy=0;tap.use=tap.crouch=0;showTip('','');for(const c of chars){const v=c.v;c.v=0;animate(c,dt);c.v=c===player?0:v}MODE.talking&&MODE.talking(dt);easeCam(dt);MODE.hud(dt);return}
 let f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),r=(keys.KeyD?1:0)-(keys.KeyA?1:0),run=keys.ShiftLeft||keys.ShiftRight;
 const turn=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0);if(turn){camYaw+=turn*2.1*dt;lastLook=clock}
 const g=pad();if(g){if(g.f||g.r||g.use||g.crouch||g.lx||g.ly)onPad=true;f+=g.f;r+=g.r;run=run||g.run;if(g.lx||g.ly)lookBy(g.lx*dt*60,g.ly*dt*60,.045);if(g.use&&!padWas.use)tap.use=1;if(g.crouch&&!padWas.crouch)tap.crouch=1}padWas=g||{};
 if(sim){f=sim.f;r=sim.r;run=sim.run}if(state!=='play'){f=r=0;tap.use=tap.crouch=0}
 // C toggles the crouch; running stands him up; E uses the spot in reach
 const inp=min(1,hypot(f,r)),near=p.job||state!=='play'?null:nearSpot(p),used=tap.use||tap.crouch;
 if(!p.job){if(tap.crouch)p.crouch=!p.crouch;if(run&&inp)p.crouch=false;if(tap.use&&near){if(near.seat)startHide(near);else near.on(near)}}
 tap.use=tap.crouch=0;stepJob(dt,inp,used);
 // the velocity eases toward where the stick or keys point, so starts, stops and changes of direction carry momentum
 if(!p.job){const to=sim&&sim.to,m=to?1:inp,want=to?atan2(to[0]-p.x,to[1]-p.y):camYaw+atan2(r,f),v0=hypot(p.vx,p.vy),k=ease(m?(run?4.5:6.5):9,dt);
  // from a standstill he turns on the spot before stepping off; on stairs and crouched he is slower
  const diff=m?abs(angd(want,p.h)):0,piv=v0<.7&&diff>.8?clamp(1-(diff-.8)/.8,0,1):1,top=(p.crouch?CROUCH:run?mix(RUN,2.3,p.st):mix(WALK,.95,p.st))*m*piv;
  p.vx+=((m?sin(want)*top:0)-p.vx)*k;p.vy+=((m?cos(want)*top:0)-p.vy)*k;const ox=p.x,oy=p.y;p.x+=p.vx*dt;p.y+=p.vy*dt;collide(p,ox,oy);
  p.v=hypot(p.vx,p.vy);const [gz,gs]=ground(p.x,p.y);p.st+=(gs-p.st)*ease(8,dt);p.z+=(gz-p.z)*ease(14,dt);
  const h0=p.h;if(p.v>.25)p.h+=angd(atan2(p.vx,p.vy),p.h)*ease(11,dt);else if(m)p.h+=clamp(angd(want,p.h)*ease(8,dt),-5.5*dt,5.5*dt);
  const om=angd(p.h,h0)/max(dt,1e-4),acc=(p.v-v0)/max(dt,1e-4);p.roll+=(clamp(-om*p.v*.028,-.16,.16)-p.roll)*ease(7,dt);p.pit+=(clamp(acc*.012,-.05,.07)+.006*p.v-p.pit)*ease(6,dt);
  if(m&&clock-lastLook>1.1)camYaw+=angd(p.h,camYaw)*ease(1.6,dt)*(.5+.5*cos(angd(p.h,camYaw)))}
 else p.roll=p.pit=0;
 easeCam(dt);
 const sp=p.job||state!=='play'?null:nearSpot(p),key=onPad?'A':'E';
 if(p.job)showTip(onPad?'B':'C',p.job.ph==='in'?'Climb down':'');else if(sp)showTip(key,typeof sp.label==='function'?sp.label():sp.label);else{const h=state==='play'&&MODE.hint&&MODE.hint();showTip(h?(onPad?'B':'C'):'',h||'')}
 for(const n of npcs){if(n.guard)continue;if(n.still){n.v=0;continue}const goal=n.dir>0?n.b:n.a,th=n.dir>0?0:PI;
  if(n.wait>0){n.wait-=dt;n.v+=(0-n.v)*min(1,dt*6);if(n.wait<1.2)n.h+=angd(th,n.h)*min(1,dt*4)}
  else{const ahead=(player.y-n.y)*n.dir,blocked=ahead>0&&ahead<1.3&&abs(player.x-n.x)<.6;n.h+=angd(th,n.h)*min(1,dt*5);n.v+=((blocked?0:1.15)-n.v)*min(1,dt*(blocked?8:3));let lane=n.lane;if(abs(n.y-player.y)<2.2&&abs(lane-player.x)<.7)lane+=lane>player.x?.35:-.35;for(const [x0,y0,x1,y1] of props.boxes)if(n.y>y0-.3&&n.y<y1+.3&&lane>x0&&lane<x1)lane=x0+x1<0?x1:x0;n.x+=(clamp(lane,-1.35,1.35)-n.x)*min(1,dt*2);n.y+=cos(n.h)*n.v*dt;if((n.dir>0&&n.y>goal)||(n.dir<0&&n.y<goal)){n.dir*=-1;n.wait=2.5}}}
 if(state==='play')MODE.update(dt);for(const c of chars)animate(c,dt);MODE.hud(dt);
 if(state==='play'&&p.x<TOP-1.2&&p.y<WELL&&!p.job&&MODE.stairs)leaveFloor()}
// the point the camera looks past: him, or the edge of the window seat he is hiding in
function easeCam(dt){const p=player,j=p.job,a=j&&j.ph!=='down'?j.s.view:[p.x,p.y];camX+=(a[0]-camX)*ease(j?5:12,dt);camY+=(a[1]-camY)*ease(j?5:12,dt);camZ+=((j?min(p.z,.1):p.z)-camZ)*ease(6,dt);camDrop+=(p.cr*.2-camDrop)*ease(5,dt);
 fovK+=((p.v>WALK+.4?1:0)-fovK)*ease(3,dt);const ct=camTarget();camD=ct.dist<camD?ct.dist:camD+(ct.dist-camD)*ease(4,dt)}
// where the camera may be: inside the three rooms, a little off the walls
const CAM=[[-HW+.34,.34,HW-.34,LEN-.36],[-HW+.34,LY0+.36,LX-.36,LY1-.36],[SX+.36,.34,HW-.34,SY-.36],[1.3,21.42,2.3,23.28],[1.3,24.06,2.3,25.94],[1.3,26.72,2.3,28.58]],inC=(x,y,z)=>CAM.some(a=>x>=a[0]&&x<=a[2]&&y>=a[1]&&y<=a[3])&&!props.blocks(x,y,z)&&!FIXED.some(b=>x>b[0]&&x<b[3]&&y>b[1]&&y<b[4]&&z>b[2]&&z<b[5]);
// built-in pieces the camera also keeps out of: bookcase, mantel, beams, the newel and rail
const FIXED=[[2.3,LY0,0,6.5,LY0+.6,2.9],[6.2,23.9,0,LX,26.1,1.4],[6.4,23.9,0,LX,26.1,HT],[SX,WELL-.1,0,TOP+.22,WELL+.28,1.4]];
function camTarget(){const t=[camX,camY,1.52+camZ-camDrop],d=[sin(camYaw)*cos(camPitch),cos(camYaw)*cos(camPitch),-sin(camPitch)];let dist=3.0;
 for(let s=.15;s<=3.01;s+=.15)if(!inC(t[0]-d[0]*s,t[1]-d[1]*s,t[2]-d[2]*s+.12)){let a=s-.15,b=s;for(let i=0;i<5;i++){const m=(a+b)/2;inC(t[0]-d[0]*m,t[1]-d[1]*m,t[2]-d[2]*m+.12)?a=m:b=m}dist=a;break}
 if(d[2]<-1e-4)dist=min(dist,(HT-.3-t[2])/-d[2]);if(d[2]>1e-4)dist=min(dist,(t[2]-.25-min(0,camZ))/d[2]);return {t,d,dist:max(dist,.2)}}
function camera(){if(free)return free;const {t,d,dist:far}=camTarget(),dist=min(camD,far);let o=.32*min(1,dist/2);for(let i=0;i<6&&!inC(t[0]-d[0]*dist+d[1]*o,t[1]-d[1]*dist-d[0]*o,t[2]-d[2]*dist+.12);i++)o=i<5?o*.7:0;const sx=d[1]*o,sy=-d[0]*o;
 const up=clamp(1.5-dist,0,1.2)*.62;   // in a tight corner it rises and looks down past his shoulder, not into his back
 return {eye:[t[0]-d[0]*dist+sx,t[1]-d[1]*dist+sy,min(HT-.45,t[2]-d[2]*dist+.12+up)],at:[t[0]+sx+d[0]*up,t[1]+sy+d[1]*up,t[2]+.1-up*.25],fov:.95+.07*fovK+up*.16}}
function draw(){const w=cv.clientWidth*min(devicePixelRatio||1,2)|0,hh=cv.clientHeight*min(devicePixelRatio||1,2)|0;if(testing){cv.width=1280;cv.height=720}else if(cv.width!==w||cv.height!==hh){cv.width=w;cv.height=hh}
 gl.viewport(0,0,cv.width,cv.height);gl.clearColor(.02,.02,.03,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
 const c=camera(),view=look(c.eye,c.at),vp=mmul(persp(c.fov,cv.width/cv.height,.2,90),view);
 const L=new Float32Array(NL*4),LC=new Float32Array(NL*3);const day=MODE&&MODE.day?1:0,dusk=MODE&&MODE.dusk?1:0;lamps.forEach((l,i)=>{const k=day?l.c===COOL?3:.6:1;L.set([...l.p,k*l.i*(1+l.fl*(sin(clock*7+i*2.1)+.6*sin(clock*17.3+i)))],i*4);LC.set(day&&l.c===COOL?[1,.92,.78]:l.c,i*3)});
 const CHv=new Float32Array(NC*4);chars.forEach((k,i)=>{const s=k.clip==='sit',b=s?.3:0;CHv.set([k.x-sin(k.h)*b,k.y-cos(k.h)*b,k.z,s?1.36:1.84],i*4)});
 const common=(pr,me=-1)=>{gl.useProgram(pr.p);gl.uniform4fv(pr.u.CH,CHv);gl.uniform1i(pr.u.me,me);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D_ARRAY,shTex);gl.uniform1i(pr.u.shm,4);gl.activeTexture(gl.TEXTURE0);gl.uniformMatrix4fv(pr.u.vp,false,vp);gl.uniform3fv(pr.u.eye,c.eye);gl.uniform4fv(pr.u.L,L);gl.uniform3fv(pr.u.LC,LC)};
 // nearest surfaces first, without colour; then only those are shaded
 // The small offset pushes this pass a hair away from the eye: on Metal the two programs' depths are not bit-equal even with `invariant`, which tore black holes in the walls.
 if(preOn){gl.useProgram(zPr.p);gl.uniformMatrix4fv(zPr.u.vp,false,vp);gl.colorMask(false,false,false,false);if(preOff){gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1,4)}gl.bindVertexArray(hallVao);gl.drawArrays(gl.TRIANGLES,0,solidCount);props.depth();gl.disable(gl.POLYGON_OFFSET_FILL);gl.colorMask(true,true,true,true)}gl.depthFunc(gl.LEQUAL);
 common(hallPr);{const a=new Float32Array(NC*3).fill(99);chars.forEach((k,i)=>a.set([k.x,k.y,0],i*3));gl.uniform3fv(hallPr.u.chars,a)}gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D_ARRAY,props.tex);gl.uniform1i(hallPr.u.ptex,1);gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,damaskTex);gl.uniform1i(hallPr.u.damask,5);gl.uniform1f(hallPr.u.tm,clock);gl.uniform1f(hallPr.u.day,day);gl.uniform1f(hallPr.u.dusk,dusk);lastVP=vp;gl.uniform4fv(hallPr.u.MO,MOv);gl.uniform4fv(hallPr.u.MA,MAv);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,decorTex);gl.uniform1i(hallPr.u.decor,0);
 gl.bindVertexArray(hallVao);gl.drawArrays(gl.TRIANGLES,0,solidCount);
 common(props.pr);props.draw();props.shadows(vp);
 // the flames are light, so they are added on top
 common(hallPr);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);gl.bindVertexArray(hallVao);gl.drawArrays(gl.TRIANGLES,solidCount,hallCount-solidCount);gl.depthMask(true);gl.disable(gl.BLEND);
 common(charPr);gl.bindTexture(gl.TEXTURE_2D,atlasTex);gl.uniform1i(charPr.u.atlas,0);gl.bindVertexArray(heroVao);
 for(const [ci,k] of chars.entries()){gl.uniform1i(charPr.u.me,ci);if(hypot(k.x-c.eye[0],k.y-c.eye[1])<(k===player?(c.eye[2]-k.z>1.75-.5*k.cr?.12:.45):.72))continue;setPose(k);const a=PI-k.h,ca=cos(a),sa=sin(a),cr=cos(k.roll),sr=sin(k.roll),cp=cos(k.pit),sp=sin(k.pit);
  // turn to the heading, then lean into corners and with acceleration, pivoting on the floor under him
  const R=[ca*cr,sa*cr,-sr, ca*sr*sp-sa*cp,sa*sr*sp+ca*cp,cr*sp, ca*sr*cp+sa*sp,sa*sr*cp-ca*sp,cr*cp].map(v=>v*SC),ox=-1.25,oz=.238;
  gl.uniformMatrix4fv(charPr.u.model,false,new Float32Array([R[0],R[1],R[2],0,R[3],R[4],R[5],0,R[6],R[7],R[8],0,k.x+R[0]*ox+R[6]*oz,k.y+R[1]*ox+R[7]*oz,k.z+R[2]*ox+R[8]*oz,1]));isW(k)||gl.uniform4fv(charPr.u.B,pose);
  for(const nm of ['sweater','hair','skin','trousers','shirt'])gl.uniform3fv(charPr.u[nm],k[nm]);if(isW(k)){const r=hypot(k.x-c.eye[0],k.y-c.eye[1]);drawWoman(k,charPr.u,r<3.5?0:r<8?1:2);gl.bindVertexArray(heroVao);gl.bindTexture(gl.TEXTURE_2D,atlasTex)}else gl.drawElements(gl.TRIANGLES,info.indices,gl.UNSIGNED_INT,0)}
 gl.useProgram(glowPr.p);gl.uniformMatrix4fv(glowPr.u.vp,false,vp);gl.uniform3f(glowPr.u.rt,view[0],view[4],view[8]);gl.uniform3f(glowPr.u.upv,view[1],view[5],view[9]);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);gl.bindVertexArray(glowVao);
 for(const g of glows){gl.uniform3fv(glowPr.u.pos,g.p);gl.uniform1f(glowPr.u.size,g.r);gl.uniform3fv(glowPr.u.colr,g.c);gl.drawArrays(gl.TRIANGLES,0,6)}
 gl.disable(gl.BLEND);gl.depthMask(true);gl.bindVertexArray(null)}
let preOn=1,preOff=1;      // test switches: the depth pass, and its small push away from the eye

// ---------- start, finish, loop ----------
// put him somewhere, standing still
function place(x,y,h,yaw,crouch=false){Object.assign(player,{x,y,z:ground(x,y)[0],h,hp:h,v:0,vx:0,vy:0,roll:0,pit:0,job:null,crouch,cr:crouch?1:0,lay:[]});camX=x;camY=y;camZ=player.z;camDrop=crouch?.2:0;camYaw=yaw??h;camPitch=.1;camD=2.9;lastLook=clock}
let handing=false;
function reset(){state='play';handing=false;$('end').style.opacity=0;$('title').style.display='none';MODE.start()}
// he is on the stairs (or at his door, in the afternoon): hand over to the next scene. Sign13 does it when it is there and knows what follows; otherwise this page's own end card
function leaveFloor(){if(state==='done')return;state='done';MODE.leave&&MODE.leave();if(window.Sign13&&!testing&&Sign13.goal()){handing=true;return}$('end').style.opacity=1}
let lastVP=null;let last=0;function loop(t){const dt=min(.05,(t-last)/1000||0);last=t;update(dt);draw();requestAnimationFrame(loop)}
(async()=>{const im=new Image;im.src=DATA.atlas;await im.decode();atlasTex=tex(im);if(W_M){const w=new Image;w.src=W_M.src;await w.decode();W_M.tex=tex(w)}decorTex=tex(art(im));await props.load();
 {const d=new Image;d.src=DATA.damask;await d.decode();damaskTex=tex(d);for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.MIRRORED_REPEAT)}bakeShadows();
 const S=window.Sign13;if(S&&!testing)S.boot({manual:true});
 const step=S&&!testing&&S.mission.here?S.mission.step():null;MODE=step&&step.id==='hall'?AFTERNOON:NIGHT;MODE.setup();place(START.x,START.y,START.h,START.yaw);
 $('start').onclick=reset;addEventListener('keydown',e=>{if(e.code==='Enter'&&state==='intro')reset()});
 if(!testing&&(step||/[#&]next=/.test(location.hash)))reset();
 // test hook: place the player, run the clock, optionally use a free camera, and return a picture
 window.demo={mode:()=>MODE,step(o){sim={f:0,r:0,run:o.run,to:o.to};state=state==='intro'?'play':state;lastLook=-9;update(o.dt||1/20)},props,npcs,camera,inC,collide,update,player,AREAS,BOXES,POSTS,SPOTS,startHide,place,camInfo:()=>{const c=camera();return c.eye},counts:()=>({hall:hallCount/3,props:props.triangles}),pos:()=>[player.x,player.y,state],shot(o){if(o.size)demo.size=o.size;Object.assign(player,{x:o.x??player.x,y:o.y??player.y,h:o.h??player.h});if(o.v!==undefined){player.vx=sin(player.h)*o.v;player.vy=cos(player.h)*o.v}
  if(o.crouch!==undefined)player.crouch=!!o.crouch;if(!player.job)player.z=ground(player.x,player.y)[0];if(o.x!==undefined){camX=player.x;camY=player.y;camZ=player.z;player.hp=player.h}camYaw=o.yaw??(o.keep?camYaw:player.h);camPitch=o.pitch??.1;free=o.cam||null;preOn=o.pre??1;preOff=o.off??1;state='play';lastLook=o.auto?-9:1e9;$('title').style.display='none';
  sim={f:o.f??((o.v||0)>0?1:0),r:o.r??0,run:o.run??((o.v||0)>2),to:o.to};if(o.key==='e')tap.use=1;if(o.key==='c')tap.crouch=1;
  for(let i=0;i<(o.steps??60);i++){update(1/60);if(o.x!==undefined&&!o.move){player.x=o.x;player.y=o.y;camX=o.x;camY=o.y}}draw();return cv.toDataURL('image/jpeg',.93).split(',')[1]}};
 if(!testing)requestAnimationFrame(loop);else draw();window.ready=true})().catch(e=>{console.error(e.stack||e);window.ready='failed '+e.message});
