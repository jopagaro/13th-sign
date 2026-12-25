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
// North Hall's own colours and clutter (see 'North Hall's own' below). On the school page the same rooms are also Carrow House: there ../opening/lobby.js sets
// NH_ON to the shader's test for North Hall and marks the triangles listed in NH_ONLY, and CARROW (../opening/carrow/house.js) says which house it is.
let NH_ON='true';const NH_ONLY=[],NH_BOX=[],NH_PROPS=[],NHC={},ONPAGE=typeof ENV!=='undefined',carrowNow=()=>typeof CARROW!=='undefined'&&CARROW>.5;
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
function box(xa,ya,za,xb,yb,zb,m,uv){const x0=min(xa,xb),x1=max(xa,xb),y0=min(ya,yb),y1=max(ya,yb),z0=min(za,zb),z1=max(za,zb),p=(x,y,z)=>[x,y,z];
 quad(p(x0,y0,z0),p(x1,y0,z0),p(x1,y0,z1),p(x0,y0,z1),m,uv);quad(p(x1,y1,z0),p(x0,y1,z0),p(x0,y1,z1),p(x1,y1,z1),m,uv);
 quad(p(x0,y1,z0),p(x0,y0,z0),p(x0,y0,z1),p(x0,y1,z1),m,uv);quad(p(x1,y0,z0),p(x1,y1,z0),p(x1,y1,z1),p(x1,y0,z1),m,uv);
 quad(p(x0,y0,z1),p(x1,y0,z1),p(x1,y1,z1),p(x0,y1,z1),m,uv);quad(p(x0,y1,z0),p(x1,y1,z0),p(x1,y0,z0),p(x0,y0,z0),m,uv)}
// a curved sheet: f(u,v) gives the point, nu by nv pieces, smooth normals; t(u,v) the picture coordinates
function sheet(nu,nv,f,m,t=(u,v)=>[u,v]){const e=1e-3,P=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,u0=max(0,u-e),u1=min(1,u+e),v0=max(0,v-e),v1=min(1,v+e);let n=cross(sub(f(u1,v),f(u0,v)),sub(f(u,v1),f(u,v0)));if(hypot(...n)<1e-12){const w=v<.5?v+.02:v-.02;n=cross(sub(f(u1,w),f(u0,w)),sub(f(u,min(1,w+e)),f(u,max(0,w-e))))}P.push([...f(u,v),...norm(n),...t(u,v),m])}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=b+nu+1,d=a+nu+1;for(const k of [a,b,c,a,c,d])GT.push(...P[k])}}
const lerpAt=(A,t)=>{const s=t*(A.length-1),i=min(A.length-2,floor(s)),f=s-i;return A[i].map((v,k)=>v+(A[i+1][k]-v)*f)};
// turned work: profile [[radius,height]...] spun about an axis; T places (across, across, along) in the room. Corners sharper than about 40 degrees stay crisp.
function lathe(prof,T,m,seg=12,tx){let run=[prof[0]];const flush=()=>{if(run.length>1){const r=run;sheet(seg,r.length-1,(u,v)=>{const [a,h]=lerpAt(r,v),q=u*2*PI;return T(a*cos(q),a*sin(q),h)},m,tx)}};
 for(let k=1;k<prof.length;k++){run.push(prof[k]);if(k<prof.length-1){const a=atan2(prof[k][1]-prof[k-1][1],prof[k][0]-prof[k-1][0]),b=atan2(prof[k+1][1]-prof[k][1],prof[k+1][0]-prof[k][0]);let d=abs(a-b);if(d>PI)d=2*PI-d;if(d>.7){flush();run=[prof[k]]}}}flush()}
const up=(x,y,z=0)=>(a,b,h)=>[x+a,y+b,z+h];
// a round bar along a path of points; r may be a list
function tube(path,r,m,seg=8,tx){const R=i=>r.length?r[i]:r,fr=path.map((p,i)=>{const d=norm(sub(path[min(i+1,path.length-1)],path[max(i-1,0)])),x=norm(cross(d,abs(d[2])>.9?[1,0,0]:[0,0,1]));return [x,cross(x,d)]});
 sheet(seg,path.length-1,(u,v)=>{const s=v*(path.length-1),i=min(path.length-2,floor(s)),f=s-i,q=u*2*PI,c=cos(q),n=sin(q);return [0,1,2].map(k=>{const A=path[i][k]+(fr[i][0][k]*c+fr[i][1][k]*n)*R(i),B=path[i+1][k]+(fr[i+1][0][k]*c+fr[i+1][1][k]*n)*R(i+1);return A+(B-A)*f})},m,tx)}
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
for(const [id,w,y] of [['D-04','R',12.25],['D-05','R',13.75],['D-07','R',16.25],['D-08','R',17.75],['D-20','R',33.75],['D-21','R',35.25],['B-21','L',12.68],['B-22','L',15.35],['D-14','L',19.1],['D-15','L',20.9],['C-14','L',24.07],['C-11','L',25.93]])hang(id,w,y,1.72);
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
{const y=LY1,c=props.put('commode',4.4,y-.35,0,PI);if(ONPAGE)props.on(c,'candelabra',.0,-.1,0,{lift:100,solid:false,shadow:false});NHC.commode=c;props.on(c,'obj_G-12',.4,-.02,.12,{s:.68});props.on(c,'obj_G-11',-.315,.07,0,{s:.8});props.on(c,'obj_G-13',-.49,-.11,-.2,{s:.88});
 lamp([4.4,y-.62,2.0],.75,FIRE,null,.08);for(const d of [[0,0],[-.165,-.06],[.165,-.06],[-.09,.14],[.09,.14]])glows.push({p:[4.4-d[0],y-.35+.1-d[1],c.hi[2]+.84],r:.1,c:FIRE,carrow:1});
 props.put('hall_chair',3.3,y-.37,0,PI);props.put('hall_chair',5.5,y-.37,0,PI);props.put('green_chair',6.1,27.72,0,-2.15);props.put('obj_G-07',6.5,y-.42,0,2.6,{s:1.08,round:1});
 {const st=props.put('plant_stand',2.24,y-.4,0,PI);props.on(st,'lion_bust',0,0,.5)}
 if(ONPAGE)props.put('pic_C-01',4.42,LY1,1.98+100,PI,{solid:false,shadow:false});hang('C-04','C',6.1,1.82)}      // North Hall has posters and a dartboard where Carrow hangs its pictures
// seating round the fire: two leather sofas facing each other over a low table with the chess set, an armchair each side of the hearth
const sofaA=props.put('sofa',4.35,23.2,0,0,{s:1.12}),sofaB=props.put('sofa',4.35,26.8,0,PI,{s:1.12});
{const t=props.put('coffee_table',4.35,25,0,0,{s:.72});props.on(t,'chess',.02,0,PI/2+.12,{s:.9});NHC.table=t}
const chairA=props.put('armchair',6.05,23.36,0,-.72,{s:.92}),chairB=props.put('armchair',6.05,26.6,0,-2.42,{s:.92});
// the light over the table (North Hall's white globe is made below; the chandelier is Carrow's) and a reading lamp
if(ONPAGE)props.put('chandelier',4.35,25,HT-.16+100,.3,{s:1.15,solid:false,shadow:false});lamp([4.35,25,2.25],2.0,WARM,{p:[4.35,25,2.5],r:1.0});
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
// ---------- North Hall's own: a boys' house, lived in ----------
// Lighter, plainer and untidier than Carrow House: painted plaster, navy doors and curtains and old-gold walls in the school's colours (the shader, NH),
// sticks, balls, boots and kit bags by the walls, coats on pegs, socks drying on the radiators, a laundry basket, the boys' names on their doors, team
// photographs and posters, and a common room with a television, a dartboard, a pizza box and throws over the sofas. Everything made in nh() is North
// Hall's alone (NH_ONLY: on the school page Carrow House does not show it), and NH_BOX keeps people out of it in North Hall only. Its colours are flat
// swatches and small pictures that nhArt paints into the decor sheet: NHW(name) is a swatch, NHP(name) a picture.
const NHMATTE=['navy','gold','white','black','grey','alu','mud','dust','red','kit','leather','card','cream','rubber','felt','sock','heather','honey','tape','orange','denim','maroon','bright','green','khaki','paper','ash'],
 NHGLOSS=['glass','gloss','chrome','paintR','paintN','glaze','glazeN','glazeG','led'],
 NHCOL={navy:'#1b2752',gold:'#c29637',white:'#e6e2d8',black:'#1b1b1d',grey:'#2c2d30',alu:'#a7abb0',mud:'#3e2c1b',dust:'#7d6a4f',red:'#8a1d22',kit:'#d4d3c2',leather:'#5a3521',card:'#b8915f',
  cream:'#ece4d2',rubber:'#111112',felt:'#235c36',sock:'#8f8c86',heather:'#6d6e72',honey:'#9c6b37',tape:'#f3f0e8',orange:'#c9601d',denim:'#3f5274',maroon:'#5a1a22',bright:'#e0b548',green:'#2f4a2a',
  khaki:'#8a7b58',paper:'#efe8d6',ash:'#a59e92',glass:'#0b1013',gloss:'#18181a',chrome:'#c9ccd0',paintR:'#9a1f1c',paintN:'#1c2a5a',glaze:'#efe9dc',glazeN:'#20305e',glazeG:'#c79a3a',led:'#ff3a1a'},
 NHW=n=>{let i=NHMATTE.indexOf(n);if(i<0)i=32+NHGLOSS.indexOf(n);const u=(512+64*(i%8)+32)/2048,v=(512+64*floor(i/8)+32)/2048;return [u,v,u,v]},
 NHART={car:[8,8,248,344],surf:[264,8,504,344],band:[8,356,168,504],fixtures:[176,356,336,504],chalk:[344,356,504,504],xv:[520,8,1016,248],hockey:[520,264,1016,504],
  dart:[1024,0,1408,384],scarf:[1416,0,1536,384],game:[1024,392,1272,512],mag:[1280,392,1408,512],strip:[1416,392,1536,512],
  tartan:[1024,512,1280,768],wicker:[1280,512,1536,768],lid:[1024,768,1280,1024],pizza:[1280,768,1536,1024],
  bag:[1536,512,1792,640],ball:[1792,512,2048,640],laundry:[1536,640,1792,832],phone:[1792,640,2048,832],lost:[1536,832,1792,1024],numbers:[1792,832,2048,1024],
  signup:[1032,1478,1272,1784],menu:[1280,1478,1480,1784],chess:[1488,1478,1688,1628],photo:[1488,1636,1688,1784],lostbox:[1696,1478,2040,1598],radio:[1696,1606,2040,1784]},
 NHP=n=>NHART[n].map(v=>v/2048),NHCARD=i=>[1040+(i%3)*330,1040+floor(i/3)*110,1040+(i%3)*330+300,1040+floor(i/3)*110+96].map(v=>v/2048);
function nh(f){const L=[G,GN],s=L.map(a=>a.length);f();L.forEach((a,i)=>{if(a.length>s[i])NH_ONLY.push([a,s[i],a.length])})}
const flat=n=>{const w=NHW(n);return ()=>[w[0],w[1]]},onPic=(r,fu=u=>u,fv=v=>v)=>(u,v)=>[r[0]+(r[2]-r[0])*fu(u),r[1]+(r[3]-r[1])*fv(v)];
const nbx=(x0,y0,z0,x1,y1,z1,n)=>box(x0,y0,z0,x1,y1,z1,8,NHW(n)),ntb=(path,r,n,seg=6)=>tube(path,r,8,seg,flat(n)),nlt=(prof,T,n,seg=12)=>lathe(prof,T,8,seg,flat(n));
const nwall=(ax,pos,dir,c)=>(d0,d1,t0,t1,z0,z1,n)=>{const a=pos+dir*d0,b=pos+dir*d1;ax==='x'?nbx(a,c+t0,z0,b,c+t1,z1,n):nbx(c+t0,a,z0,c+t1,b,z1,n)};
// which way 'left to right' runs along a wall, for whoever faces it (as px and py lay pictures)
const lr=(ax,dir)=>ax==='x'?(dir>0?1:-1):(dir<0?1:-1);
// a box turned by a about the vertical: centre (x,y), half length along a and half width across, from z0 to z1
function obox(x,y,z0,z1,hl,hw,a,n){const c=cos(a),s=sin(a),P=(i,j,z)=>[x+c*i*hl-s*j*hw,y+s*i*hl+c*j*hw,z],uv=NHW(n);
 for(const [p,q] of [[[1,-1],[1,1]],[[1,1],[-1,1]],[[-1,1],[-1,-1]],[[-1,-1],[1,-1]]])quad(P(...p,z0),P(...q,z0),P(...q,z1),P(...p,z1),8,uv);
 quad(P(-1,-1,z1),P(1,-1,z1),P(1,1,z1),P(-1,1,z1),8,uv);quad(P(-1,1,z0),P(1,1,z0),P(1,-1,z0),P(-1,-1,z0),8,uv)}
// a football boot with its toe along a, studs caked with mud
function boot(x,y,a,up='black',mud=1,z=0){const c=cos(a),s=sin(a),at=(l,w=0)=>[x+c*l-s*w,y+s*l+c*w];
 obox(x,y,z,z+.022,.145,.048,a,'rubber');obox(...at(-.02),z+.022,z+.078,.112,.044,a,up);obox(...at(.095),z+.02,z+.056,.05,.04,a,up);obox(...at(-.105),z+.06,z+.125,.034,.042,a,up);
 obox(...at(.0),z+.077,z+.084,.065,.017,a,'white');obox(...at(-.06),z+.04,z+.05,.06,.046,a,'gold');
 if(mud)for(let i=0;i<6;i++)obox(...at(-.12+i*.048,(i%2?.032:-.03)),z,z+.03+.016*(i%3),.026,.022,a+i*.7,i%3?'mud':'dust')}
// a stick leaning on a wall: foot f on the floor, top t against the wall; e is the way along the wall that a hockey stick's hook turns
function hockey(f,t,e){const d=norm(sub(t,f)),L=hypot(...sub(t,f)),P=k=>f.map((v,i)=>v+d[i]*k);
 tube([P(.09),P(L)],.015,13,6);ntb([P(L-.26),P(L+.006)],.018,'black');
 ntb([P(.12),P(.02),[f[0]+e[0]*.05,f[1]+e[1]*.05,.022],[f[0]+e[0]*.1,f[1]+e[1]*.1,.04],[f[0]+e[0]*.112,f[1]+e[1]*.112,.085]],[.016,.019,.021,.019,.015],'tape')}
function lacrosse(f,t,e,head='white'){const d=norm(sub(t,f)),L=hypot(...sub(t,f)),P=k=>f.map((v,i)=>v+d[i]*k),q=norm(cross(d,e));
 ntb([f,P(L-.25)],.0125,'alu');ntb([P(.0),P(.05)],.015,'black');ntb([P(L-.31),P(L-.25)],.015,'black');
 const c=P(L-.12),H=(a,b,o=0)=>[0,1,2].map(i=>c[i]+d[i]*a+e[i]*b+q[i]*o),R=g=>[.13*cos(g),(.088-.03*max(0,-cos(g)))*sin(g)];
 const loop=[];for(let i=0;i<=18;i++){const [a,b]=R(i/18*2*PI);loop.push(H(a,b))}ntb(loop,.008,head,5);
 sheet(12,4,(u,v)=>{const [a,b]=R(u*2*PI);return H(a*(1-v),b*(1-v),.045*sin(v*PI*.5)*(1-v*.4))},8,flat('black'))}
// a hockey stick standing in a stand, grip down: b its foot in the stand, t the heel of its hook, which turns towards e
function hookUp(b,t,e){const d=norm(sub(t,b)),L=hypot(...sub(t,b)),P=k=>b.map((v,i)=>v+d[i]*k),Q=(p,q)=>t.map((v,i)=>v+e[i]*p+d[i]*q);
 ntb([P(0),P(.3)],.017,'black');tube([P(.28),P(L-.04)],.015,13,6);
 ntb([P(L-.14),P(L-.02),Q(.04,.02),Q(.09,0),Q(.105,-.05)],[.016,.019,.021,.019,.015],'tape')}
// a ball on the floor: a football painted with its patches, or a plain one
function ball(x,y,r=.11,pic='ball',z=0){const P=[];for(let i=0;i<=8;i++){const a=-PI/2+PI*i/8;P.push([max(.001,r*cos(a)),r*sin(a)])}
 lathe(P,(a,b,h)=>[x+a,y+b,z+r+h],8,14,pic?onPic(NHP(pic)):flat('white'))}
function rugby(x,y,a,z=0,col='kit'){const ex=cos(a),ey=sin(a);nlt([[.001,-.145],[.05,-.12],[.08,-.07],[.092,0],[.08,.07],[.05,.12],[.001,.145]],(p,q,h)=>[x+h*ex-p*ey,y+h*ey+p*ex,z+.09+q],col,12);
 ntb([[x-.06*ex,y-.06*ey,z+.183],[x,y,z+.186],[x+.06*ex,y+.06*ey,z+.183]],.006,'navy',4)}
// a kit bag lying on the floor along a: navy canvas with the school's gold band, sagging flat underneath, two handles over the top
function kitbag(x,y,a,len=.64,r=.15,z=0){const ex=cos(a),ey=sin(a),R=NHP('bag');
 lathe([[.001,-len/2],[r*.75,-len/2],[r,-len/2+.06],[r,len/2-.06],[r*.75,len/2],[.001,len/2]],(p,q,h)=>[x+h*ex-p*ey,y+h*ey+p*ex,z+max(.015,r*.78+q*.8)],8,14,onPic(R));
 for(const s of [-.045,.045])ntb([[x-.12*ex-s*ey,y-.12*ey+s*ex,z+r*1.5],[x-.06*ex-s*ey,y-.06*ey+s*ex,z+r*1.62+.06],[x+.06*ex-s*ey,y+.06*ey+s*ex,z+r*1.62+.06],[x+.12*ex-s*ey,y+.12*ey+s*ex,z+r*1.5]],.009,'black',5)}
// pegs on a board: a row of brass hooks
function pegs(ax,pos,dir,c,w,z,n){const B=onWall(ax,pos,dir,c);B(0,.024,-w/2,w/2,z-.055,z+.055,13);B(.024,.03,-w/2,w/2,z+.04,z+.055,13);
 for(let i=0;i<n;i++){const t=c-w/2+(i+.5)*w/n;tube([out(ax,pos,dir,t,.024,z),out(ax,pos,dir,t,.08,z+.005),out(ax,pos,dir,t,.1,z+.045)],.008,5,5)}}
// a coat hung from a peg at t: it narrows to the collar and bulges out from the wall
function coat(ax,pos,dir,t,zt,n,w=.46,L=.82){const s=lr(ax,dir);sheet(10,12,(u,v)=>{const sp=.3+.7*min(1,v/.16),x=t+s*(u-.5)*w*sp*(1+.14*v),z=zt-.02-v*L-.07*Math.pow(abs(u-.5)*2,2)*min(1,v/.16)*0,
  d=.03+(.09+.03*v)*Math.pow(sin(u*PI),.65)*min(1,.4+v*3)+.012*sin(u*19+v*7)*v;return out(ax,pos,dir,x,d,z)},8,flat(n));
 const B=nwall(ax,pos,dir,t);B(.03,.15,-.012,.012,zt-.02-L*.95,zt-.07,n==='navy'?'gold':'black')}
// a scarf over a peg: two tails, the school's stripes
function scarf(ax,pos,dir,t,zt,l1=.72,l2=.56){const s=lr(ax,dir),R=NHP('scarf');for(const [o,len,k] of [[-.045,l1,0],[.05,l2,1]])
 sheet(2,10,(u,v)=>out(ax,pos,dir,t+s*(o+(u-.5)*.15+.012*sin(v*5+k)),.06+.03*v+.012*k+.02*(1-v)*(1-v),zt+.02-v*len),8,onPic(R,u=>u,v=>v*len/.8))}
// a sheet of paper taped up, one bottom corner curling off the wall (curl 1 the right one, -1 the left)
function paperUp(ax,pos,dir,c,z,w,h,uv,curl=1,d=.006){const s=lr(ax,dir);
 sheet(6,6,(u,v)=>{const k=max(0,(curl>0?u-.7:.3-u)/.3)*max(0,(v-.72)/.28);return out(ax,pos,dir,c+s*(u-.5)*w,d+.06*k*k,z+h/2-v*h+.02*k*k)},8,onPic(uv));
 for(const [a,b] of [[-.5,-.5],[.5,-.5]]){const B=nwall(ax,pos,dir,c+s*a*w*.92);B(d,d+.002,-.025,.025,z-b*h-.04,z-b*h+.01,'tape')}}
// a photograph in a black frame with a white mount
function photo(ax,pos,dir,c,z,w,h,uv){const B=onWall(ax,pos,dir,c);for(const t of [-1,1]){B(0,.026,t*(w/2+.03),t*(w/2+.065),z-h/2-.065,z+h/2+.065,29);B(0,.026,-w/2-.065,w/2+.065,z+t*(h/2+.03),z+t*(h/2+.065),29)}
 panel(ax,pos,dir,.01,c-w/2-.03,c+w/2+.03,z-h/2-.03,z+h/2+.03,16);panel(ax,pos,dir,.014,c-w/2,c+w/2,z-h/2,z+h/2,8,uv)}
// a sock drying over the top of a radiator (as radiator() makes them: top rail at .645, columns out to .135)
function sock(ax,pos,dir,c,n,lean=0){const P=[[.165,.43],[.158,.6],[.14,.69],[.11,.735],[.07,.738],[.04,.71],[.025,.62]];
 sheet(1,P.length-1,(u,v)=>{const s=v*(P.length-1),i=min(P.length-2,floor(s)),f=s-i,d=P[i][0]+(P[i+1][0]-P[i][0])*f,z=P[i][1]+(P[i+1][1]-P[i][1])*f;return out(ax,pos,dir,c+(u-.5)*.085+lean*(.74-z),d,z)},8,flat(n));
 {const B=nwall(ax,pos,dir,c+lean*.3);B(.15,.185,-.045,.045,.4,.47,n)}}

nh(()=>{
 // --- the near end: the kit nobody has taken back to the boot room, by the bench under the plaque
 hockey([-1.66,.24,.02],[-1.7,.04,.96],[1,0,0]);hockey([-1.5,.26,.02],[-1.47,.04,.93],[1,0,0]);lacrosse([-1.2,.25,.02],[-1.28,.04,1.06],[1,0,0]);
 kitbag(-1.3,.42,.12);ball(-1.0,.52,.11);boot(-1.68,.56,.4);boot(-1.6,.66,.1,'black');
 // between 201 and 202: the house's stick stand, an old brass-bound oak tub with hockey sticks (hooks up) and lacrosse sticks in it, and a rugby ball
 {const x=1.59,y=12.16;lathe([[.001,.0],[.15,.0],[.165,.02],[.172,.3],[.165,.54],[.172,.56],[.16,.565],[.152,.52],[.001,.5]],(a,b,h)=>[x+a,y+b,h],13,18);
  for(const z of [.07,.44])lathe([[.168,z],[.178,z+.006],[.178,z+.03],[.168,z+.036]],(a,b,h)=>[x+a,y+b,h],5,18);
  hookUp([x-.04,y-.07,.06],[1.73,y-.2,1.02],[0,-1,0]);hookUp([x+.05,y+.02,.06],[1.75,y+.1,.99],[0,1,0]);hookUp([x-.07,y+.07,.06],[1.7,y+.02,1.05],[0,1,0]);
  lacrosse([x+.02,y-.1,.06],[1.74,y-.06,1.16],[0,1,0]);lacrosse([x-.02,y+.11,.06],[1.73,y+.25,1.13],[0,1,0],'gold');
  ntb([[x+.06,y-.02,.06],[1.68,y-.03,.6],[1.73,y-.04,.86]],[.011,.034,.012],'navy',8);ntb([[1.73,y-.04,.86],[1.745,y-.04,.95],[1.73,y-.04,1.0],[1.7,y-.04,.98]],.011,'black',5)}
 rugby(1.56,12.62,.4);
 // by 203: the laundry basket, full, a jumper over the side
 {const x=1.54,y=20.22,R=NHP('wicker');lathe([[.001,.012],[.165,.0],[.2,.46],[.212,.47],[.212,.49],[.19,.49],[.182,.44]],(a,b,h)=>[x+a,y+b,h],8,18,onPic(R,u=>u*3,v=>v));
  nlt([[.19,.43],[.175,.5],[.14,.55],[.07,.575],[.001,.58]],(a,b,h)=>[x+a*(1+.12*sin(atan2(b,a)*3)),y+b,h+.025*sin(a*40)],'kit',14);
  sheet(4,8,(u,v)=>[x-.21-.025*sin(v*PI)-.02*v,y-.1+u*.2+.03*sin(v*4),.5-v*.32],8,flat('navy'));obox(x-.06,y+.05,.55,.6,.09,.07,.5,'grey')}
 // muddy boots on a newspaper by 207, trainers by 209
 nbx(1.38,33.12,0,1.74,33.55,.003,'paper');boot(1.52,33.25,1.9);boot(1.6,33.42,1.6);
 boot(1.6,35.66,1.45,'white',0);boot(1.5,35.78,1.7,'white',0);
 // socks drying: on the radiator under the far window, and the landing's
 sock('y',LEN,-1,-.46,'white',.05);sock('y',LEN,-1,-.3,'sock');sock('y',LEN,-1,.12,'navy',-.04);sock('y',LEN,-1,.4,'white');
 sock('x',SX,1,4.1,'sock');sock('x',SX,1,4.25,'navy',.05);sock('x',SX,1,5.05,'white');
 // the boys' names on their doors, under the numbers (207's is on its own leaf, which the school page swings: it has none)
 doors.forEach((d,i)=>{if(d.n===207)return;const s=d.s,x=s*(HW-.04),B=nwall('x',x,-s,d.y);panel('x',x,-s,.008,d.y-.085,d.y+.085,1.43,1.505,8,NHCARD(i));
  B(.004,.012,-.095,.095,1.42,1.43,'glazeG');B(.004,.012,-.095,.095,1.505,1.515,'glazeG')});
 // the house's first fifteen and the hockey eleven where the left wall had two prints, by 208 and 210
 photo('x',-HW,1,33.75,1.72,.58,.29,NHP('xv'));photo('x',-HW,1,35.25,1.72,.58,.29,NHP('hockey'));
 // the common room: posters over the television, a band and the fixtures by the windows, the dartboard where the hunting prints were
 paperUp('y',LY1,-1,4.05,2.12,.38,.53,NHP('car'),1);paperUp('y',LY1,-1,4.78,2.1,.38,.53,NHP('surf'),-1);
 paperUp('x',LX,-1,23.56,1.72,.3,.42,NHP('band'),1);paperUp('x',LX,-1,26.44,1.66,.3,.28,NHP('fixtures'),-1);
 {const c=2.75,z=1.73,B=onWall('y',LY1,-1,c),N=nwall('y',LY1,-1,c);B(0,.02,-.31,.31,z-.31,z+.31,13);for(const t of [-1,1]){B(.02,.1,t*.29,t*.31,z-.31,z+.31,13);B(.02,.1,-.31,.31,z+t*.29,z+t*.31,13)}
  panel('y',LY1,-1,.021,c-.29,c+.29,z-.29,z+.29,29);N(.021,.05,-.2,.2,z-.2,z+.2,'black');panel('y',LY1,-1,.051,c-.215,c+.215,z-.215,z+.215,8,NHP('dart'));
  // its doors stand open flat to the wall, the scores chalked inside
  for(const t of [-1,1]){B(.02,.045,t*.32,t*.62,z-.31,z+.31,13);panel('y',LY1,-1,.046,c+t*.34,c+t*.6,z-.27,z+.27,8,t<0?NHP('chalk'):NHP('strip'))}
  // three darts in the board
  for(const [a,b] of [[.02,.13],[-.05,.1],[.06,-.02]]){const p=out('y',LY1,-1,c+a,.052,z+b),q=out('y',LY1,-1,c+a+.012,.15,z+b+.03);ntb([p,q],.0035,'chrome',4);const f=out('y',LY1,-1,c+a+.015,.16,z+b+.035);
   quad([f[0]-.018,f[1],f[2]],[f[0]+.018,f[1],f[2]],[f[0]+.018,f[1]-.05,f[2]+.01],[f[0]-.018,f[1]-.05,f[2]+.01],8,NHW('red'));quad([f[0],f[1],f[2]-.018],[f[0],f[1],f[2]+.018],[f[0],f[1]-.05,f[2]+.028],[f[0],f[1]-.05,f[2]-.008],8,NHW('red'))}}
 // the television on the chest of drawers, off (lights out was at ten); a games console and its pads on the table
 {const c=NHC.commode,x=4.36,y=LY1-.33,z=c.hi[2];nbx(x-.26,y-.2,z,x+.26,y+.12,z+.43,'grey');nbx(x-.19,y+.12,z+.04,x+.19,y+.3,z+.37,'grey');nbx(x-.22,y-.205,z+.075,x+.17,y-.2,z+.37,'black');
  py(y-.208,-1,x-.205,x+.155,z+.09,z+.355,8,NHW('glass'));nbx(x+.185,y-.21,z+.1,x+.235,y-.2,z+.35,'black');nbx(x+.2,y-.212,z+.05,x+.214,y-.205,z+.062,'led');
  for(const s of [-1,1])ntb([[x,y+.05,z+.43],[x+s*.13,y+.08,z+.7]],.004,'chrome',4);nlt([[.03,0],[.03,.02],[.001,.025]],(a,b,h)=>[x+a,y+.05+b,z+.43+h],'black',10)}
 {const t=NHC.table,z=t.hi[2];
  // the pizza box, open, two slices left
  {const x=3.98,y=24.86,a=.25,c=cos(a),s=sin(a),w=.32,P=(i,j,k)=>[x+c*i-s*j,y+s*i+c*j,z+k];obox(x,y,z,z+.012,w/2,w/2,a,'card');
   quad(P(-w/2+.01,-w/2+.01,.0125),P(w/2-.01,-w/2+.01,.0125),P(w/2-.01,w/2-.01,.0125),P(-w/2+.01,w/2-.01,.0125),8,NHP('pizza'));
   for(const [i0,i1] of [[-w/2,w/2]]){quad(P(i0,-w/2,.012),P(i1,-w/2,.012),P(i1,-w/2-.05,.32),P(i0,-w/2-.05,.32),8,NHP('lid'))}
   for(const i of [-w/2,w/2])quad(P(i,-w/2,.0),P(i,w/2,.0),P(i,w/2,.04),P(i,-w/2,.04),8,NHW('card'))}
  // mugs, one of them the house's
  for(const [x,y,n] of [[4.72,24.66,'glazeN'],[4.8,25.36,'glaze']]){nlt([[.001,0],[.04,0],[.042,.1],[.036,.1],[.034,.012]],(a,b,h)=>[x+a,y+b,z+h],n,12);ntb([[x+.04,y,z+.08],[x+.065,y,z+.07],[x+.065,y,z+.035],[x+.04,y,z+.025]],.007,n,4)}
  // two pads and their leads, a magazine and a board game's box
  // (visual-places: one pad and the magazine are down on the rug by the sofa, so that the corner is clear for Adrian's pizza when it comes, opening/pizza.js)
  for(const [x,y,a,z] of [[4.66,25.06,1.2,t.hi[2]],[3.84,25.78,-.4,.0095]]){obox(x,y,z,z+.025,.05,.03,a,'black');for(const s of [-1,1])obox(x+cos(a)*.05*s,y+sin(a)*.05*s,z,z+.03,.025,.03,a+s*.5,'black')}
  {const x=3.66,y=25.42,a=.55,z=.0095,c=cos(a),s=sin(a),P=(i,j,k)=>[x+c*i-s*j,y+s*i+c*j,z+k];obox(x,y,z,z+.004,.1,.135,a,'paper');quad(P(-.1,-.135,.0045),P(.1,-.135,.0045),P(.1,.135,.0045),P(-.1,.135,.0045),8,NHP('mag'))}
  // visual-places (24 Dec), 2006 on the table: a leaning stack of CDs in their cases, somebody's flip phone shut, a white iPod with its earphones in a tangle
  {const L=t.lo,H=t.hi,X=f=>L[0]+(H[0]-L[0])*f,Y=f=>L[1]+(H[1]-L[1])*f;
   for(let i=0;i<6;i++)obox(X(.6)+.006*sin(i*2.3),Y(.16)+.005*cos(i*1.9),z+i*.0105,z+i*.0105+.0098,.071,.0625,.35+.09*sin(i*3.1),['black','denim','maroon','paper','grey','orange'][i]);
   {const x=X(.72),y=Y(.8),a=.55;obox(x,y,z,z+.021,.026,.049,a,'alu');obox(x+cos(a+PI/2)*.012,y+sin(a+PI/2)*.012,z+.021,z+.0215,.012,.014,a,'glass')}
   {const x=X(.52),y=Y(.87),a=-.35,c=cos(a),s=sin(a);obox(x,y,z,z+.011,.031,.052,a,'white');obox(x-s*.022,y+c*.022,z+.011,z+.0115,.024,.018,a,'glass');
    nlt([[.001,.011],[.018,.011],[.018,.0118],[.001,.0118]],(i,j,h)=>[x+s*.017+i,y-c*.017+j,z+h],'heather',12);
    ntb([[x+s*.05,y-c*.05,z+.005],[x+s*.08+.03,y-c*.08,z+.003],[x+s*.06+.08,y-c*.03,z+.003],[x+.11,y+.03,z+.003],[x+.07,y+.06,z+.003]],.0018,'white',3)}}}
 // a tartan throw over the back of one sofa, its end on the seat; another folded on the other sofa's seat
 {const Y=[[22.70,.42],[22.71,.66],[22.75,.80],[22.86,.835],[22.98,.79],[23.03,.64],[23.07,.5],[23.2,.488],[23.36,.483],[23.42,.45]],R=NHP('tartan');
  sheet(8,Y.length-1,(u,v)=>{const s=v*(Y.length-1),i=min(Y.length-2,floor(s)),f=s-i,y=Y[i][0]+(Y[i+1][0]-Y[i][0])*f,z=Y[i][1]+(Y[i+1][1]-Y[i][1])*f,k=sin(v*PI*3+u*2)*.012;
   return [4.5+u*.62+.03*sin(v*5),y+(Y[i][0]>23.1?.01*sin(u*9):0),z+k*(z>.6?.4:1)+.012]},8,onPic(R,u=>u,v=>v*.9));
  const sb=sofaB;{const x=4.98,y=sb.y-.12,a=PI/2+.15,c=cos(a),s=sin(a),P=(i,j)=>[x+c*i-s*j,y+s*i+c*j,.531];obox(x,y,.455,.53,.22,.18,a,'navy');quad(P(-.22,-.18),P(.22,-.18),P(.22,.18),P(-.22,.18),8,NHP('tartan'))}
  puff((a,b,h)=>[3.7+a,23.05+b*.5,.6+h+b*.3],.17,.17,.07,20,.7,.4)}
 // the light over the table: a white glass globe on a brass rod (into GN: a light fitting must not shade its own lamp)
 into(GN,()=>{const x=4.35,y=25;lathe([[.001,HT-.002],[.07,HT-.006],[.08,HT-.03],[.02,HT-.04]],(a,b,h)=>[x+a,y+b,h],5,14);tube([[x,y,HT-.04],[x,y,2.68]],.009,5,6);
  lathe([[.035,2.68],[.055,2.66],[.055,2.63],[.04,2.62]],(a,b,h)=>[x+a,y+b,h],5,14);lathe([[.04,2.625],[.09,2.61],[.15,2.56],[.175,2.47],[.15,2.38],[.09,2.33],[.001,2.31]],(a,b,h)=>[x+a,y+b,h],32,20)});
});
// kit by the walls keeps people out (North Hall only; the boxes take a body's width into account)
NH_BOX.push([-1.8,0,-.92,.95],[1.35,11.75,1.8,12.85],[1.22,19.92,1.8,20.52],[1.3,33.05,1.8,33.62],[1.32,35.5,1.8,35.95]);
// a picture of the pack's that is North Hall's alone, slightly out of true, on two cords from the picture rail (zo: how far the floor it hangs over is lowered;
// the cords are the hall's own triangles, so call it inside nh())
const nhPut=(n,x,y,z,h,q)=>{NH_PROPS.push([n,x,y]);return props.put(n,x,y,z,h,q)};
function nhHang(id,ax,pos,dir,c,z,roll=0,zo=0){const v=ax==='x',p=nhPut('pic_'+id,v?pos:c,v?c:pos,z+zo,v?dir*PI/2:dir>0?0:PI,{roll}),hw=(v?p.hi[1]-p.lo[1]:p.hi[0]-p.lo[0])/2,top=p.hi[2]-zo;
 for(const t of [-1,1]){const q=c+t*hw*.55,a=(d,zz)=>out(ax,pos,dir,q,d,zz);tube([a(.02,top-.06-t*roll*hw*.55),a(.03,2.64)],.0035,36,5);
  lathe([[.001,.012],[.012,.006],[.013,-.004],[.001,-.008]],(k,b,g)=>{const s=a(.05+g,2.645);return v?[s[0],s[1]+k,s[2]+b]:[s[0]+k,s[1],s[2]+b]},5,8)}return p}
// ---------- North Hall's own, second pass: the notice board under a term's paper, lost property, the kettle corner, boots drying at the fire ----------
nh(()=>{
 // the notice board by the common room: everything pinned up since September, over the house's own notices
 for(const [c,z,w,h,p,k,d] of [[29.34,1.93,.2,.26,'signup',1,.036],[29.64,1.96,.17,.25,'menu',-1,.038],[29.87,1.85,.15,.12,'chess',1,.037],[29.47,1.6,.22,.17,'fixtures',-1,.04],
  [29.8,1.58,.15,.11,'photo',1,.039],[29.2,1.56,.12,.15,'lost',-1,.048]])paperUp('x',HW,-1,c,z,w,h,NHP(p),k,d);
 // lost property: a slatted crate under the waterfall, a card tied on, a term's leavings heaped in it
 {const x0=1.36,x1=1.78,y0=30.1,y1=30.7,H=.36;
  for(const [a,b] of [[0,.1],[.13,.23],[.26,H]]){box(x0,y0,a,x0+.02,y1,b,13);box(x1-.02,y0,a,x1,y1,b,13);box(x0,y0,a,x1,y0+.02,b,13);box(x0,y1-.02,a,x1,y1,b,13)}
  for(const [x,y] of [[x0,y0],[x0,y1-.04],[x1-.04,y0],[x1-.04,y1-.04]])box(x,y,0,x+.04,y+.04,H,13);nbx(x0+.02,y0+.02,.01,x1-.02,y1-.02,.02,'card');
  px(x0-.003,-1,y0+.24,y1-.03,.135,.255,8,NHP('lostbox'));for(const y of [y0+.26,y1-.05])nbx(x0-.006,y-.004,.25,x0-.002,y+.004,.27,'white');
  nlt([[.001,.02],[.15,.02],[.17,.16],[.14,.3],[.08,.36],[.001,.37]],(a,b,h)=>[1.57+a*1.1,30.4+b*1.6,h+.012*sin(a*30+b*20)],'heather',14);
  puff((a,b,h)=>[1.52+a,30.25+b,.36+h],.15,.12,.06,14,.8,.4);ball(1.6,30.56,.11,'ball',.27);boot(1.64,30.3,2.3,'white',0,.36);
  {const b=[1.55,30.58,.14],d=norm([.2,.03,.62]),e=[0,1,0],c=b.map((v,i)=>v+d[i]*.56),L=[];ntb([b,c.map((v,i)=>v-d[i]*.13)],.012,'black',5);
   for(let i=0;i<=20;i++){const g=i/20*2*PI;L.push(c.map((v,j)=>v+d[j]*.13*cos(g)+e[j]*.1*sin(g)))}ntb(L,.011,'black',5);
   sheet(10,3,(u,v)=>c.map((w,j)=>w+d[j]*.122*v*cos(u*2*PI)+e[j]*.092*v*sin(u*2*PI)),8,flat('ash'))}
  sheet(2,9,(u,v)=>[x0-.012-.02*sin(v*PI*.5),30.2+(u-.5)*.14+.01*sin(v*5),H+.02-v*.34],8,onPic(NHP('scarf'),u=>u,v=>v*.45))}
 // the kettle corner, out of the way by the bookcase: a jug kettle, mugs and a radio on a small table, the coffee and the biscuits under it
 {const x0=2.01,x1=2.46,y0=21.03,y1=21.5,z=.72;box(x0,y0,z-.03,x1,y1,z,13);box(x0+.03,y0+.03,.2,x1-.03,y1-.03,.22,13);
  for(const [x,y] of [[x0+.02,y0+.02],[x1-.05,y0+.02],[x0+.02,y1-.05],[x1-.05,y1-.05]])box(x,y,0,x+.03,y+.03,z-.03,13);
  {const x=2.13,y=21.17;nlt([[.001,0],[.085,0],[.085,.016],[.001,.016]],(a,b,h)=>[x+a,y+b,z+h],'grey',16);nlt([[.001,.016],[.075,.016],[.08,.04],[.072,.2],[.052,.23],[.001,.235]],(a,b,h)=>[x+a,y+b,z+h],'glaze',16);
   ntb([[x+.07,y,z+.2],[x+.12,y,z+.19],[x+.13,y,z+.1],[x+.075,y,z+.05]],.012,'glaze',5);obox(x-.09,y,z+.17,z+.2,.03,.02,0,'glaze');nbx(x+.115,y-.012,z+.15,x+.13,y+.012,z+.165,'paintN');
   ntb([[x-.05,y-.07,z+.01],[x-.08,21.045,z+.005],[x-.09,21.04,z-.1],[x-.06,21.035,.36]],.005,'grey',4);nbx(x-.1,21.0,.3,x-.02,21.012,.4,'white')}
  {const x=2.3,y=21.38;nbx(x-.15,y-.055,z,x+.15,y+.055,z+.15,'grey');py(y+.056,1,x-.145,x+.145,z+.005,z+.145,8,NHP('radio'));
   ntb([[x-.11,y,z+.15],[x-.1,y,z+.2],[x+.1,y,z+.2],[x+.11,y,z+.15]],.008,'chrome',4);ntb([[x+.12,y-.03,z+.15],[x+.06,y-.07,z+.52]],.003,'chrome',3)}
  for(const [x,y,n] of [[2.37,21.13,'glazeN'],[2.29,21.2,'glazeG']]){nlt([[.001,0],[.04,0],[.042,.1],[.036,.1],[.034,.012]],(a,b,h)=>[x+a,y+b,z+h],n,12);ntb([[x+.04,y,z+.08],[x+.065,y,z+.07],[x+.065,y,z+.035],[x+.04,y,z+.025]],.007,n,4)}
  nlt([[.001,0],[.045,0],[.045,.12],[.001,.12]],(a,b,h)=>[2.12+a,21.3+b,.22+h],'mud',12);nlt([[.047,.115],[.047,.14],[.001,.14]],(a,b,h)=>[2.12+a,21.3+b,.22+h],'red',12);
  obox(2.32,21.27,.22,.29,.11,.035,.15,'navy');obox(2.3,21.16,.22,.25,.11,.04,-.1,'paper')}
 // boots drying on newspaper on the hearth, a rugby ball on a sofa
 nbx(6.12,24.14,.037,6.46,24.53,.04,'paper');boot(6.3,24.27,.15,'black',1,.04);boot(6.27,24.42,-.1,'black',1,.04);
 rugby(3.78,26.74,.35,.43,'leather');
});
NH_BOX.push([1.3,30.0,1.8,30.8]);
// ---------- North Hall's pictures, painted into the decor sheet with the rest (art) ----------
function nhArt(x,heroImg){let sd=29;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647,F=(px,w='bold',f='Georgia,"Times New Roman",serif')=>{x.font=w+' '+px+'px '+f};
 const area=(r,f)=>{const [x0,y0,x1,y1]=r;x.save();x.translate(x0,y0);x.beginPath();x.rect(0,0,x1-x0,y1-y0);x.clip();f(x1-x0,y1-y0);x.restore()};
 const grain=(w,h,n,a)=>{for(let i=0;i<n;i++){x.fillStyle=`rgba(${rnd()<.5?'0,0,0':'255,245,225'},${a*rnd()})`;x.fillRect(rnd()*w,rnd()*h,1+rnd()*2,1+rnd()*2)}};
 const hand=(s,px,cx,cy,col='#222',rot=0)=>{x.save();x.translate(cx,cy);x.rotate(rot);x.fillStyle=col;F(px,'italic','"Comic Sans MS","Bradley Hand","Marker Felt",cursive');x.fillText(s,0,0);x.restore()};
 x.save();x.textAlign='center';x.textBaseline='middle';
 // the swatches: flat colours with a little tooth
 [...NHMATTE,...Array(32-NHMATTE.length).fill(null),...NHGLOSS].forEach((n,i)=>{if(!n)return;area([512+64*(i%8),512+64*floor(i/8),576+64*(i%8),576+64*floor(i/8)],(w,h)=>{x.fillStyle=NHCOL[n];x.fillRect(0,0,w,h);grain(w,h,60,.06)})});
 // posters: a car at dusk on a mountain road, the winter swell at Ellery Cove, a band, the house's fixtures
 area(NHART.car,(w,h)=>{let g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1a1440');g.addColorStop(.45,'#c4503a');g.addColorStop(.62,'#f0a25a');g.addColorStop(.63,'#2a2030');g.addColorStop(1,'#120e16');x.fillStyle=g;x.fillRect(0,0,w,h);
  x.fillStyle='#2b2238';x.beginPath();x.moveTo(0,h*.6);for(let i=0;i<=12;i++)x.lineTo(i*w/12,h*(.5-.08*Math.sin(i*1.3)-.05*rnd()));x.lineTo(w,h*.63);x.lineTo(0,h*.63);x.fill();
  x.fillStyle='#e8e2d4';x.beginPath();x.arc(w*.72,h*.3,16,0,7);x.fill();
  const cy=h*.74;x.fillStyle='#d8d4cc';x.beginPath();x.moveTo(w*.08,cy);x.lineTo(w*.2,cy-26);x.lineTo(w*.42,cy-40);x.lineTo(w*.66,cy-40);x.lineTo(w*.84,cy-22);x.lineTo(w*.94,cy-14);x.lineTo(w*.95,cy+6);x.lineTo(w*.06,cy+8);x.fill();
  x.fillStyle='#1b2233';x.beginPath();x.moveTo(w*.45,cy-36);x.lineTo(w*.64,cy-36);x.lineTo(w*.76,cy-22);x.lineTo(w*.4,cy-22);x.fill();x.fillStyle='#111';for(const c of [.24,.78]){x.beginPath();x.arc(w*c,cy+6,17,0,7);x.fill()}
  x.fillStyle='#ffdca0';x.fillRect(w*.9,cy-12,10,5);x.fillStyle='#e8e2d4';F(30,'bold','Impact,"Arial Black",sans-serif');x.fillText('MIDNIGHT RUN',w/2,h*.88);F(12,'normal','Arial,sans-serif');x.fillText('THE ROAD GOES ON',w/2,h*.94);grain(w,h,500,.12)});
 area(NHART.surf,(w,h)=>{let g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#9cc3cf');g.addColorStop(.5,'#3a7486');g.addColorStop(1,'#123c4a');x.fillStyle=g;x.fillRect(0,0,w,h);
  x.fillStyle='#e9f2f0';x.beginPath();x.moveTo(0,h*.62);x.quadraticCurveTo(w*.25,h*.2,w*.75,h*.28);x.quadraticCurveTo(w*.6,h*.4,w*.62,h*.55);x.quadraticCurveTo(w*.9,h*.5,w,h*.6);x.lineTo(w,h);x.lineTo(0,h);x.fill();
  x.fillStyle='#1f5c6c';x.beginPath();x.moveTo(0,h*.7);x.quadraticCurveTo(w*.5,h*.55,w,h*.72);x.lineTo(w,h);x.lineTo(0,h);x.fill();x.fillStyle='#16212a';x.save();x.translate(w*.42,h*.6);x.rotate(-.3);x.fillRect(-26,-3,52,6);x.fillRect(-4,-26,8,24);x.beginPath();x.arc(0,-30,6,0,7);x.fill();x.restore();
  x.fillStyle='#fff6dc';F(24,'bold','Impact,"Arial Black",sans-serif');x.fillText('ELLERY COVE',w/2,h*.08+8);F(13,'normal','Arial,sans-serif');x.fillText('WINTER SWELL · 2006',w/2,h*.15+6);grain(w,h,500,.12)});
 area(NHART.band,(w,h)=>{x.fillStyle='#e8d84a';x.fillRect(0,0,w,h);x.fillStyle='#111';F(22,'bold','Impact,"Arial Black",sans-serif');x.fillText('THE STATIC',w/2,26);x.fillText('KINGS',w/2,52);x.fillRect(16,64,w-32,58);
  x.fillStyle='#e8d84a';for(let i=0;i<4;i++){x.beginPath();x.arc(36+i*30,100,10,0,7);x.fill();x.fillRect(28+i*30,108,16,14)}x.fillStyle='#111';F(12,'bold','Arial,sans-serif');x.fillText('LIVE · NOV 3 · S.F.',w/2,h-12);grain(w,h,300,.12)});
 area(NHART.fixtures,(w,h)=>{x.fillStyle='#f1ead8';x.fillRect(0,0,w,h);x.fillStyle='#1b2752';x.fillRect(0,0,w,26);x.fillStyle='#c29637';F(12);x.fillText('NORTH HALL XV · 2006',w/2,14);x.textAlign='left';
  ['Sep 16  v Carrow    W 21-7','Sep 30  v Eastgate  L 10-12','Oct 14  v Hollis    ——','Oct 28  v Carrow','Nov 11  House Cup'].forEach((s,i)=>{x.fillStyle='#222';F(11,'normal','"Courier New",monospace');x.fillText(s,8,44+i*20)});x.textAlign='center';hand('beat Carrow!',14,w*.6,h-14,'#8a1d22',-.08)});
 area(NHART.chalk,(w,h)=>{x.fillStyle='#1d2621';x.fillRect(0,0,w,h);grain(w,h,500,.08);hand('301',26,w/2,24,'#e6e4da');x.fillStyle='rgba(230,228,218,.8)';x.fillRect(w/2-2,40,3,h-50);
  [['THEO','DARIUS'],['140','85'],['60','100'],['41','45'],['','60']].forEach(([a,b],i)=>{hand(a,i?16:13,w*.27,56+i*20,'#e6e4da');hand(b,i?16:13,w*.73,56+i*20,'#e6e4da')});x.fillStyle='rgba(230,228,218,.7)';x.fillRect(14,92,w*.4,2)});
 // the house's teams, in colour, the year on a board in front
 const team=(r,top,bot,ttl)=>area(r,(w,h)=>{let g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#8fa0a6');g.addColorStop(.5,'#b9b8a6');g.addColorStop(.55,'#5d7a46');g.addColorStop(1,'#46613a');x.fillStyle=g;x.fillRect(0,0,w,h);
  x.fillStyle='#7d6b55';x.fillRect(0,h*.18,w,h*.08);
  const boy=(cx,y,s,shirt,shorts)=>{x.fillStyle=shorts;x.fillRect(cx-11*s,y+34*s,22*s,14*s);x.fillStyle=shirt;x.beginPath();x.moveTo(cx-15*s,y+36*s);x.lineTo(cx-14*s,y+6*s);x.quadraticCurveTo(cx,y,cx+14*s,y+6*s);x.lineTo(cx+15*s,y+36*s);x.fill();
   if(shirt===top){x.fillStyle='#c29637';x.fillRect(cx-15*s,y+16*s,30*s,5*s);x.fillRect(cx-15*s,y+27*s,30*s,4*s)}x.fillStyle=['#e2c3a6','#c49272','#8a5d42','#ecd0b5'][floor(rnd()*4)];x.beginPath();x.ellipse(cx,y-7*s,7*s,8*s,0,0,7);x.fill();
   x.fillStyle=['#2b2119','#5a3a22','#151210','#b08a4a'][floor(rnd()*4)];x.beginPath();x.ellipse(cx,y-12*s,7.5*s,4.5*s,0,PI,2*PI);x.fill();x.fillStyle='#eee';x.fillRect(cx-9*s,y+48*s,6*s,10*s);x.fillRect(cx+3*s,y+48*s,6*s,10*s)};
  for(let i=0;i<8;i++)boy(w*(.1+i*.114),h*.25,1.55,top,bot);for(let i=0;i<7;i++)boy(w*(.155+i*.114),h*.5,1.6,top,bot);
  x.fillStyle='#1b2752';x.fillRect(w*.39,h*.78,w*.22,h*.12);x.fillStyle='#e6ddc4';F(14);x.fillText(ttl,w/2,h*.84);grain(w,h,900,.1)});
 team(NHART.xv,'#1b2752','#f0eee6','XV · 2005');team(NHART.hockey,'#c29637','#1b2752','HOCKEY · 2004');
 // the dartboard
 area(NHART.dart,(w,h)=>{x.fillStyle='#0d0d0d';x.fillRect(0,0,w,h);const c=w/2,R=w*.46,rr=[1,.94,.62,.57,.36,.31,.095,.045];
  for(let i=0;i<20;i++){const a0=(i-.5)*PI/10-PI/2,a1=a0+PI/10,seg=(r0,r1,col)=>{x.fillStyle=col;x.beginPath();x.arc(c,c,R*r0,a0,a1);x.arc(c,c,R*r1,a1,a0,true);x.fill()};
   const dark=i%2===0;seg(.94,.86,dark?'#b3202a':'#1c7a3e');seg(.86,.6,dark?'#151515':'#e7dcc1');seg(.6,.55,dark?'#b3202a':'#1c7a3e');seg(.55,.1,dark?'#151515':'#e7dcc1')}
  x.fillStyle='#1c7a3e';x.beginPath();x.arc(c,c,R*.1,0,7);x.fill();x.fillStyle='#b3202a';x.beginPath();x.arc(c,c,R*.045,0,7);x.fill();
  x.strokeStyle='#c8c8c8';x.lineWidth=1.2;for(const r of [.94,.86,.6,.55,.1,.045]){x.beginPath();x.arc(c,c,R*r,0,7);x.stroke()}
  x.fillStyle='#ddd';F(17,'bold','Arial,sans-serif');[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5].forEach((n,i)=>{const a=i*PI/10-PI/2;x.fillText(n,c+Math.cos(a)*R*1.04,c+Math.sin(a)*R*1.04)});grain(w,h,700,.1)});
 // a scarf's stripes, navy and gold
 area(NHART.scarf,(w,h)=>{for(let i=0;i<12;i++){x.fillStyle=i%2?'#c29637':'#1b2752';x.fillRect(0,i*h/12,w,h/12)}for(let i=0;i<1600;i++){x.fillStyle=`rgba(0,0,0,${.12*rnd()})`;x.fillRect(rnd()*w,rnd()*h,1,3)}
  x.fillStyle='#1b2752';for(let i=0;i<10;i++)x.fillRect(i*w/10+2,h-10,4,10)});
 // the scores of the right-hand door, a magazine, a games box, the tartan throw, wicker, the pizza
 area(NHART.strip,(w,h)=>{x.fillStyle='#1d2621';x.fillRect(0,0,w,h);hand('NO DARTS',13,w/2,22,'#e6e4da');hand('AFTER',13,w/2,42,'#e6e4da');hand('LIGHTS OUT',13,w/2,62,'#e6e4da');hand('— Ashby',12,w/2,90,'#d8d0b8',-.05)});
 area(NHART.mag,(w,h)=>{x.fillStyle='#c9301e';x.fillRect(0,0,w,h);x.fillStyle='#fff';F(20,'bold','Impact,"Arial Black",sans-serif');x.fillText('TORQUE',w/2,18);x.fillStyle='#d8d4cc';x.fillRect(10,40,w-20,50);x.fillStyle='#111';x.fillRect(22,72,w-44,12);F(9,'bold','Arial,sans-serif');x.fillStyle='#fff';x.fillText('TOP 10 TRACK CARS',w/2,104)});
 area(NHART.game,(w,h)=>{x.fillStyle='#2a5a2c';x.fillRect(0,0,w,h)});
 area(NHART.tartan,(w,h)=>{x.fillStyle='#1b2752';x.fillRect(0,0,w,h);for(const [c,a,s] of [['#2f4a2a',.55,64],['#c29637',.75,8],['#8a1d22',.5,4]])for(let i=0;i<4;i++){x.fillStyle=c;x.globalAlpha=a;x.fillRect(i*64+20,0,s,h);x.fillRect(0,i*64+20,w,s)}
  x.globalAlpha=1;for(let i=0;i<2400;i++){x.fillStyle=`rgba(0,0,0,${.14*rnd()})`;x.fillRect(rnd()*w,rnd()*h,1,2)}});
 area(NHART.wicker,(w,h)=>{x.fillStyle='#8a6a3a';x.fillRect(0,0,w,h);for(let j=0;j<16;j++)for(let i=0;i<24;i++){const o=(i+j)%2;x.fillStyle=o?'#c4a066':'#a5824e';x.fillRect(i*w/24+1,j*h/16+1,w/24-2,h/16-2);x.fillStyle='rgba(60,40,15,.5)';x.fillRect(i*w/24,j*h/16+(o?h/32:0),w/24,1.5)}});
 area(NHART.lid,(w,h)=>{x.fillStyle='#c9a46e';x.fillRect(0,0,w,h);grain(w,h,400,.1);x.strokeStyle='#8a1d22';x.lineWidth=6;x.beginPath();x.arc(w/2,h*.45,72,0,7);x.stroke();x.fillStyle='#8a1d22';F(30,'bold','Georgia,serif');x.fillText("TONY'S",w/2,h*.42);F(16,'italic');x.fillText('Hot · Fresh · Fast',w/2,h*.56);x.fillStyle='rgba(120,80,20,.35)';x.beginPath();x.ellipse(w*.7,h*.82,30,18,.4,0,7);x.fill()});
 area(NHART.pizza,(w,h)=>{x.fillStyle='#c9a46e';x.fillRect(0,0,w,h);x.fillStyle='rgba(140,90,30,.35)';for(let i=0;i<12;i++){x.beginPath();x.arc(rnd()*w,rnd()*h,6+rnd()*20,0,7);x.fill()}
  const c=w/2,R=w*.44;for(const [a0,a1] of [[-.3,.75],[.75,1.8]]){x.fillStyle='#c8873a';x.beginPath();x.moveTo(c,c);x.arc(c,c,R,a0,a1);x.fill();x.fillStyle='#d9a64a';x.beginPath();x.moveTo(c,c);x.arc(c,c,R*.86,a0+.03,a1-.03);x.fill();
   x.fillStyle='#b8322a';for(let i=0;i<5;i++){const a=a0+.15+rnd()*(a1-a0-.3),r=R*(.25+.5*rnd());x.beginPath();x.arc(c+Math.cos(a)*r,c+Math.sin(a)*r,9,0,7);x.fill()}}});
 area(NHART.bag,(w,h)=>{x.fillStyle='#1b2752';x.fillRect(0,0,w,h);x.fillStyle='#c29637';x.fillRect(0,h*.42,w,h*.16);x.fillStyle='#8a1d22';x.fillRect(0,h*.47,w,h*.06);for(let i=0;i<1500;i++){x.fillStyle=`rgba(0,0,0,${.15*rnd()})`;x.fillRect(rnd()*w,rnd()*h,2,1)}});
 area(NHART.ball,(w,h)=>{x.fillStyle='#ecebe4';x.fillRect(0,0,w,h);x.fillStyle='#1a1a1a';for(let j=0;j<3;j++)for(let i=0;i<6;i++){const cx=(i+(j%2)*.5)*w/6,cy=(j+.5)*h/3;x.beginPath();for(let k=0;k<5;k++){const a=k*PI*.4-PI/2;x.lineTo(cx+12*Math.cos(a),cy+12*Math.sin(a))}x.fill()}x.fillStyle='rgba(90,70,40,.25)';x.fillRect(0,h*.7,w,h*.3)});
 // notices: the laundry, the telephone, a lost boot, the numbers by the phone
 const notice=(r,col,head,lines,ink='#1b2752')=>area(r,(w,h)=>{x.fillStyle=col;x.fillRect(0,0,w,h);grain(w,h,300,.08);x.fillStyle=ink;F(20);x.fillText(head,w/2,26);x.fillStyle='rgba(30,30,40,.75)';F(13,'normal');lines.forEach((s,i)=>x.fillText(s,w/2,54+i*20))});
 notice(NHART.laundry,'#f2ecdc','LAUNDRY',['Bags by the front door','by 8 AM, Tuesday & Friday.','Name tapes in EVERYTHING.','— Mrs. Caldwell']);
 notice(NHART.phone,'#e9d36b','HOUSE TELEPHONE',['Ten minutes a call.','No calls after ten.','Incoming: ring twice,','shout the name.'],'#3a2a00');
 area(NHART.lost,(w,h)=>{x.fillStyle='#f7f3ea';x.fillRect(0,0,w,h);hand('LOST:',26,w/2,32,'#8a1d22',-.04);hand('one football boot',17,w/2,74,'#222');hand('(left). Size 10.',17,w/2,100,'#222');hand('Room 210 — Theo',15,w/2,140,'#222',.03);hand('Not funny, Emmett.',14,w/2,172,'#555',-.05)});
 area(NHART.numbers,(w,h)=>{x.fillStyle='#fbf8f0';x.fillRect(0,0,w,h);x.fillStyle='rgba(80,110,170,.35)';for(let i=0;i<9;i++)x.fillRect(0,26+i*19,w,1);
  [['Tony\'s Pizza','555-0142'],['Taxi','555-0190'],['Ashby (rm 201)','ext 21'],['Mom','—'],['Darius\'s cousin??','555-0117'],['Library','ext 40']].forEach(([a,b],i)=>{hand(a,14,w*.36,20+i*24,'#223',(rnd()-.5)*.05);hand(b,14,w*.8,20+i*24,'#223')})});
 // the notice board's paper: the house five-a-side list, the pizza menu, the chess ladder, a photograph from the beach; the label on the lost-property crate; the radio's face
 area(NHART.signup,(w,h)=>{x.fillStyle='#f6f2e6';x.fillRect(0,0,w,h);grain(w,h,300,.07);x.fillStyle='#1b2752';x.fillRect(0,0,w,40);x.fillStyle='#c29637';F(17);x.fillText('HOUSE CUP · 5-A-SIDE',w/2,20);
  x.fillStyle='#222';F(12,'normal');x.fillText('Sign up by Friday. Teams of five.',w/2,56);x.fillStyle='rgba(80,110,170,.35)';for(let i=0;i<11;i++)x.fillRect(10,82+i*20,w-20,1);
  ['Theo P.','Darius B.','J. Reyes','Seb W.','Emmett','Charlie W.','H. Okafor','Fenwick','Moore (sub)'].forEach((s,i)=>hand(s,15,w*.32+(rnd()-.5)*8,74+i*20,i%3?'#1b2752':'#222',(rnd()-.5)*.08));hand('no Carrow boys',13,w*.62,h-18,'#8a1d22',-.12)});
 area(NHART.menu,(w,h)=>{x.fillStyle='#fbf3df';x.fillRect(0,0,w,h);x.fillStyle='#b3261e';x.fillRect(0,0,w,70);for(let i=0;i<10;i++){x.fillStyle=i%2?'#b3261e':'#f4ead2';x.fillRect(i*w/10,70,w/10,10)}
  x.fillStyle='#fbf3df';F(26,'bold','Impact,"Arial Black",sans-serif');x.fillText("TONY'S",w/2,30);F(11,'normal','Arial,sans-serif');x.fillText('PIZZA · BEAUMONT',w/2,56);x.textAlign='left';x.fillStyle='#2a2018';
  [['Margherita','8.50'],['Pepperoni','9.75'],['The Works','12.00'],['Garlic knots','3.25'],['2-liter soda','2.50']].forEach(([a,b],i)=>{F(12,'normal','Georgia,serif');x.fillText(a,12,106+i*22);x.textAlign='right';x.fillText(b,w-12,106+i*22);x.textAlign='left'});
  x.textAlign='center';F(11,'bold','Arial,sans-serif');x.fillText('WE DELIVER TO THE ACADEMY',w/2,232);x.fillText('UNTIL 11 PM',w/2,248);hand('555-0142',16,w/2,h-22,'#1b2752',.05);grain(w,h,300,.08)});
 area(NHART.chess,(w,h)=>{x.fillStyle='#eef1f4';x.fillRect(0,0,w,h);x.fillStyle='#222';F(15);x.fillText('CHESS LADDER',w/2,18);x.fillStyle='rgba(0,0,0,.4)';x.fillRect(16,30,w-32,1);
  ['1. J. Nakamura','2. C. Ashby','3. D. Bennett','4. O. Brandt','5. T. Lathrop'].forEach((s,i)=>hand(s,13,w/2,46+i*20,'#222',(rnd()-.5)*.05));hand('challenge me →',12,w*.7,h-8,'#8a1d22',-.06)});
 area(NHART.photo,(w,h)=>{x.fillStyle='#f4f2ec';x.fillRect(0,0,w,h);const g=x.createLinearGradient(0,10,0,h-36);g.addColorStop(0,'#9cc4d6');g.addColorStop(.45,'#d9e0d6');g.addColorStop(.5,'#3f6f80');g.addColorStop(.75,'#c7b089');g.addColorStop(1,'#b59a72');x.fillStyle=g;x.fillRect(10,10,w-20,h-46);
  for(let i=0;i<4;i++){const cx=50+i*34,cy=h-64;x.fillStyle=['#1b2752','#8a1d22','#e6e2d8','#c29637'][i];x.fillRect(cx-10,cy-22,20,30);x.fillStyle=['#e2c3a6','#c49272','#8a5d42','#ecd0b5'][i];x.beginPath();x.arc(cx,cy-30,8,0,7);x.fill()}
  hand('Ellery Cove, Sept.',13,w/2,h-16,'#333',-.03)});
 area(NHART.lostbox,(w,h)=>{x.fillStyle='#d8c49a';x.fillRect(0,0,w,h);grain(w,h,400,.1);x.fillStyle='#1b2752';F(30,'bold','Impact,"Arial Black",sans-serif');x.fillText('LOST PROPERTY',w/2,40);
  x.fillStyle='#3a2a10';F(13,'italic');x.fillText('Claim by Friday or it goes to the jumble sale.',w/2,78);hand('— Mrs. Caldwell',14,w*.7,104,'#3a2a10')});
 area(NHART.radio,(w,h)=>{x.fillStyle='#2d2f33';x.fillRect(0,0,w,h);for(const cx of [62,w-62]){x.fillStyle='#16171a';x.beginPath();x.arc(cx,h/2+8,52,0,7);x.fill();x.fillStyle='#3a3c41';
   for(let i=0;i<120;i++){const a=rnd()*7,r=48*Math.sqrt(rnd());x.fillRect(cx+r*Math.cos(a),h/2+8+r*Math.sin(a),2,2)}x.fillStyle='#111';x.beginPath();x.arc(cx,h/2+8,14,0,7);x.fill()}
  x.fillStyle='#14161a';x.fillRect(128,40,88,62);x.fillStyle='#4b5058';x.fillRect(134,46,76,50);x.fillStyle='#222';x.beginPath();x.arc(156,71,9,0,7);x.arc(188,71,9,0,7);x.fill();
  x.fillStyle='#c9a85a';x.fillRect(128,112,88,22);x.fillStyle='#222';for(let i=0;i<9;i++)x.fillRect(132+i*9,114,1,18);x.fillStyle='#e33';x.fillRect(170,113,2,20);
  x.fillStyle='#bfc3c8';for(let i=0;i<5;i++)x.fillRect(130+i*18,148,14,10);F(10,'bold','Arial,sans-serif');x.fillStyle='#d8dadd';x.fillText('STEREO RADIO CASSETTE',w/2,18)});
 // the names on the doors
 const NAMES={201:['C. ASHBY','House Prefect'],202:['T. LATHROP','T. VANCE'],203:['H. OKAFOR','B. PRICE'],204:['M. DELGADO','R. FENWICK'],205:['J. NAKAMURA','O. BRANDT'],206:['S. HALE','P. MOORE'],
  208:['J. REYES','S. WALSH'],209:['D. BENNETT',''],210:['T. PARK','E. ROURKE']};
 doors.forEach((d,i)=>{const nm=NAMES[d.n];if(!nm)return;area(NHCARD(i).map(v=>v*2048),(w,h)=>{x.fillStyle='#f4efe2';x.fillRect(0,0,w,h);x.fillStyle='rgba(27,39,82,.85)';x.fillRect(0,0,w,8);
  hand(nm[0],34,w/2,nm[1]?36:52,'#1b2752',(rnd()-.5)*.04);if(nm[1])hand(nm[1],34,w/2,74,'#1b2752',(rnd()-.5)*.04);grain(w,h,200,.08)})});
 x.restore()}
const MOv=new Float32Array(moons.flatMap(m=>m.o)),MAv=new Float32Array(moons.flatMap(m=>m.a));
if(typeof CARROW_OFF!=='undefined')CARROW_OFF.push(...NH_PROPS);      // North Hall's own pack pieces go away in Carrow House (../opening/carrow/house.js)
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
#define NH (${NH_ON})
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
const vec3 BA[10]=vec3[10](vec3(-65.,-2.,GR),vec3(-59.3,13.8,-90.),vec3(-52.5,-15.,GR),vec3(-52.5,38.,GR),vec3(30.,4.,GR),vec3(-35.1,37.3,GR),vec3(-23.6,14.6,GR),vec3(-47.9,20.75,GR),vec3(-45.4,69.6,GR),vec3(-15.5,46.,GR));
const vec3 BB[10]=vec3[10](vec3(-52.5,38.,8.9),vec3(-59.3,13.8,-90.),vec3(-8.5,-2.,7.3),vec3(-8.5,46.,4.3),vec3(46.,30.,3.),vec3(-25.9,46.7,8.7),vec3(-13.1,15.25,-3.48),vec3(-37.4,21.4,-3.48),vec3(-39.7,74.9,0.1),vec3(-15.1,75.,-1.7));
const vec4 TR[20]=vec4[20](vec4(-19.5,7.4,23.,3.9),vec4(-42.1,27.8,20.,3.5),vec4(-41.7,7.2,15.,3.1),vec4(-11.5,51.,36.,4.6),vec4(-10.5,59.,31.,4.4),vec4(-11.5,68.,38.,4.8),vec4(-22.5,82.,35.,4.6),vec4(-38.5,84.,24.,4.),vec4(13.,22.5,46.,5.),vec4(16.,28.5,52.,5.4),vec4(12.5,33.,40.,4.6),vec4(19.,18.,48.,5.),vec4(23.,25.,55.,5.6),vec4(15.,38.,44.,4.8),vec4(21.,33.,50.,5.2),vec4(27.,21.,42.,4.6),vec4(17.,12.,47.,5.),vec4(26.,36.,53.,5.4),vec4(-7.,56.,38.,4.4),vec4(11.,61.,45.,5.));
const vec3 LP[11]=vec3[11](vec3(-26.,13.5,3.2),vec3(-35.,13.5,3.2),vec3(-26.,22.5,3.2),vec3(-35.,22.5,3.2),vec3(-17.5,14.95,3.2),vec3(-43.5,21.05,3.2),vec3(-27.45,29.8,3.2),vec3(-33.55,6.2,3.2),vec3(-30.5,60.5,3.2),vec3(-16.3,62.9,3.2),vec3(-16.3,51.2,3.2));
vec3 facade(vec3 p,vec3 nn,int id){if(nn.z>.5)return vec3(.016,.02,.03);float u=abs(nn.x)>.5?p.y:p.x,v=p.z-GR,top=BB[id].z-GR,lit=.3+.7*max(dot(nn,MOON),0.);
 if(id==6||id==7)return vec3(.03,.05,.04)*lit;                                    // a clipped hedge
 vec3 c=vec3(.10,.046,.036)*(.75+.5*fbm(vec2(u,v)*2.3))*lit*1.25+vec3(.008,.012,.022);
 c=mix(c,vec3(.15,.145,.135)*lit,smoothstep(.12,.04,abs(fract(v/3.6)-.5+.47))+step(top-.5,v));     // stone string courses and parapet
 vec2 cp=vec2(u/2.8,v/3.6),ci=floor(cp),f=fract(cp);
 if(v<top-1.1&&!(id==1&&v>11.5)){float hw=.25,ay=f.y;
  if(abs(f.x-.5)<hw&&ay>.2&&ay<.82){float on=step(id==4?.86:.6,h(ci+float(id)*13.));vec3 warm=mix(vec3(1.,.62,.26),vec3(1.,.8,.5),h(ci*3.1))*(.5+.5*h(ci*7.3));
   vec3 wc=on>.5?warm*(.55+.6*smoothstep(.0,.22,abs(f.x-.5)))*(.8+.2*step(ay,.5)):vec3(.02,.03,.055)+vec3(.04,.055,.09)*max(dot(nn,MOON),0.);
   c=mix(wc,vec3(.02,.015,.012),clamp(step(abs(f.x-.5),.014)+step(abs(ay-.5),.012)+step(abs(ay-.66),.01),0.,1.));}
  else if(abs(f.x-.5)<hw+.045&&ay>.16&&ay<.86)c=vec3(.16,.155,.145)*lit;}
 if(id==1&&nn.x>.5){vec2 d=vec2(u-18.,v-16.2)*1.15;float r=length(d);if(r<2.25){float a=atan(d.x,d.y);c=vec3(1.,.86,.58)*.95;
   c*=1.-.8*step(.9,cos(a*12.))*step(1.55,r)*step(r,1.9);vec2 hh=vec2(sin(-.52),cos(-.52)),hm=vec2(sin(-1.05),cos(-1.05));
   float l1=length(d-hh*clamp(dot(d,hh),0.,1.05)),l2=length(d-hm*clamp(dot(d,hm),0.,1.6));c*=1.-.92*max(smoothstep(.1,.06,l1),smoothstep(.07,.04,l2));c=mix(c,vec3(.05,.04,.03),step(2.02,r));}}
 return c;}
// a square block narrowing from half width a at z0 to b at z1 (a frustum, or a box when a==b), centred on campus (X, 0) and in this room's frame: the ray's
// way in through its six planes. Returns the distance (1e9 for a miss) and the face's normal
float hull(vec3 ro,vec3 rd,float X,float a,float z0,float b,float z1,out vec3 nn){vec2 c=vec2(-30.5-X,18.);float tn=-1e9,tf=1e9;nn=vec3(0.);float k=(a-b)/(z1-z0);
 for(int i=0;i<6;i++){vec3 n;float d;if(i<4){vec2 e=i==0?vec2(1.,0.):i==1?vec2(-1.,0.):i==2?vec2(0.,1.):vec2(0.,-1.);n=normalize(vec3(e,k));d=dot(n,vec3(c+e*a,z0-4.3));}
  else if(i==4){n=vec3(0.,0.,1.);d=z1-4.3;}else{n=vec3(0.,0.,-1.);d=-(z0-4.3);}
  float dn=dot(n,rd),o=d-dot(n,ro);if(abs(dn)<1e-6){if(o<0.)return 1e9;continue;}float t=o/dn;if(dn<0.){if(t>tn){tn=t;nn=n;}}else tf=min(tf,t);}
 return tn<tf&&tn>0.?tn:1e9;}
// the clock tower as ../docs/CAMPUS.md has it: 8.4 m wide to 13 m, a brick clock stage 6.3 wide with stone quoins to 18.3, the dial centred at 15.7 facing the quad,
// a cornice and a low hipped slate roof, a small brick lantern with a lit window each side, a pyramid cap and a gilt finial, 27.5 m. Night colours, as facade()
vec3 tower(vec3 ro,vec3 rd,inout float tH){vec3 nn,best=vec3(0.),bn=vec3(0.);float bt=1e9;int part=-1;
 for(int i=0;i<6;i++){float t=i==0?hull(ro,rd,24.6,4.2,0.,4.2,13.,nn):i==1?hull(ro,rd,23.55,3.15,13.,3.15,18.3,nn):i==2?hull(ro,rd,23.55,3.4,18.3,1.6,20.6,nn):
   i==3?hull(ro,rd,23.55,1.35,20.6,1.35,22.8,nn):i==4?hull(ro,rd,23.55,1.85,22.8,.03,27.,nn):hull(ro,rd,23.55,.09,26.6,.02,27.5,nn);if(t<bt){bt=t;bn=nn;part=i;}}
 if(bt>=tH)return vec3(-1.);tH=bt;vec3 p=ro+rd*bt;float lit=.3+.7*max(dot(bn,MOON),0.),u=abs(bn.x)>.5?p.y:p.x,v=p.z+4.3;
 vec3 c=vec3(.10,.046,.036)*(.75+.5*fbm(vec2(u,v)*2.3))*lit*1.25+vec3(.008,.012,.022);
 if(part==2||part==4)c=vec3(.03,.034,.045)*(.7+.5*fbm(vec2(u*3.,v*6.)))*lit+vec3(.01,.012,.02);
 if(part==5)c=vec3(.55,.40,.16)*lit;
 float du=abs(u-18.);
 if(part==1){if(abs(du-3.0)<.35||v>18.)c=vec3(.15,.145,.135)*lit;
  if(bn.x>.5){vec2 d=vec2(u-18.,v-15.7)*1.08;float r=length(d);if(r<2.25){float a=atan(d.x,d.y);c=vec3(1.,.86,.58)*.95;
   c*=1.-.8*step(.9,cos(a*12.))*step(1.45,r)*step(r,1.8);vec2 hh=vec2(sin(-.52),cos(-.52)),hm=vec2(sin(-1.05),cos(-1.05));
   float l1=length(d-hh*clamp(dot(d,hh),0.,1.)),l2=length(d-hm*clamp(dot(d,hm),0.,1.5));c*=1.-.92*max(smoothstep(.1,.06,l1),smoothstep(.07,.04,l2));c=mix(c,vec3(.55,.40,.16)*lit,step(1.95,r));}}}
 if(part==0){if(abs(du-4.)<.3||abs(v-12.6)<.25)c=vec3(.15,.145,.135)*lit;
  if(bn.x>.5){if(du<1.7&&v>6.9&&v<10.2+.8*sqrt(max(0.,1.-du*du/2.9))){c=vec3(.02,.03,.055);if(fract(v/.8)<.08||abs(fract(u/.85)-.5)<.04)c=vec3(.15,.145,.135)*lit;}
   if(du<1.2&&v<2.8+1.7*sqrt(max(0.,1.-du*du/1.44)))c=vec3(.05,.03,.02)*lit;}}
 if(part==3&&du<.6&&v>21.2&&v<22.4&&abs(bn.z)<.5)c=vec3(1.,.72,.38)*.8;
 return mix(c,FOGC,1.-exp(-bt*.011));}
// the redwoods standing behind the far ranges, side on, at a distance across the quad (campus X): trunk to the top, a narrow ragged crown from half way
float rwRank(vec2 p,float sp,float H,float Hv,float sd,out float tr){float m=0.;tr=0.;float i0=floor(p.x/sp);
 for(float j=-1.;j<=1.;j++){float i=i0+j,a=h(vec2(i,sd)),top=H+Hv*a,xc=(i+.2+.6*h(vec2(i,sd+3.)))*sp,dx=abs(p.x-xc),u=p.y/top;if(u>1.||p.y<0.)continue;
  float tw=(.55+.45*a)*(1.-.8*u)+.12,cb=.40+.14*h(vec2(i,sd+7.)),v=(u-cb)/(1.-cb),cw=-1.;
  if(v>0.){float tier=.5+.5*sin(p.y*.42+h(vec2(i,sd+5.))*6.3);cw=(3.6*pow(1.-v,.75)+.35)*(.85+.25*tier)*(.8+.4*a)+1.3*(vn(vec2(p.y*.9+i*7.,sd))-.5)+.6*(vn(vec2(p.y*3.1+i*3.,sd+2.))-.5);}
  float f=1.-smoothstep(cw-.35,cw,dx),t_=1.-smoothstep(tw-.06,tw,dx);m=max(m,max(f,t_));tr=max(tr,t_*(1.-.85*f));}return m;}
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
 if(rd.x<-1e-3)for(int i=0;i<2;i++){float t=((i==0?-125.5:-95.5)-ro.x)/rd.x;if(t>0.&&t<tH){float tr;vec2 q=vec2(ro.y+rd.y*t,ro.z+rd.z*t-GR);float m=rwRank(q,i==0?5.5:7.5,46.,20.,float(i)*5.+3.,tr);
   if(m>.01){vec3 tc=mix(vec3(.010,.024,.019)*(.6+.8*vn(q*vec2(.7,1.2))),vec3(.04,.025,.019),tr);col=mix(col,mix(tc,FOGC,1.-exp(-t*.011)),m);if(m>.5)tH=t;}}}
 for(int i=0;i<10;i++){vec3 t0=(BA[i]-ro)/rd,t1=(BB[i]-ro)/rd,tn=min(t0,t1),tf=max(t0,t1);float a=max(max(tn.x,tn.y),tn.z),b=min(min(tf.x,tf.y),tf.z);
  if(a>0.&&a<b&&a<tH){tH=a;vec3 nn=vec3(0.);if(tn.x>=tn.y&&tn.x>=tn.z)nn.x=-sign(rd.x);else if(tn.y>=tn.z)nn.y=-sign(rd.y);else nn.z=1.;col=mix(facade(ro+rd*a,nn,i),FOGC,1.-exp(-a*.011));}}
{vec3 tw=tower(ro,rd,tH);if(tw.x>=0.)col=tw;}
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
 // North Hall's own colours (NH is false when these rooms are Carrow House): distempered plaster, worn navy doors and curtains, the common room in old gold,
 // the runner worn pale down the middle, chipped skirting; glossy swatches for the clutter's plastic, glass and glaze
 if(NH){
  if(k==0){base=vec3(.80,.77,.67)*(.9+.13*fbm(vec2(al,w.z)*2.2));base*=1.-.12*smoothstep(.58,.82,fbm(vec2(al*.7,w.z*1.1)+3.))*smoothstep(2.3,1.2,w.z);base=mix(base,base*vec3(.84,.8,.72),.45*smoothstep(1.6,1.08,w.z));}
  else if(k==24){base=vec3(.43,.36,.22)*(.86+.2*fbm(vec2(al,w.z)*2.));base*=1.-.1*smoothstep(.6,.85,fbm(vec2(al*.8,w.z)+7.))*smoothstep(2.2,1.1,w.z);gloss=.04;}
  else if(k==4){vec2 s=vec2(.46,.693),q=mod(vec2(uv.x*.92,(1.-uv.y)*2.08),s);float hz=(1.-uv.y)*2.08;base=vec3(.062,.075,.13)*(.9+.2*fbm(vec2(uv.y*3.,uv.x*30.)))*panel(q,s);
   float kick=smoothstep(.42,.1,hz)*smoothstep(.5,.72,fbm(vec2(uv.x*14.,hz*9.))),edge=smoothstep(.05,.01,min(uv.x,1.-uv.x))*smoothstep(.45,.75,fbm(vec2(hz*7.,uv.x*3.)));
   base=mix(base,vec3(.2,.19,.18),kick*.7);base=mix(base,vec3(.42,.27,.13),edge*.85);gloss=.42;sh=60.;}
  else if(k==28){base=vec3(.035,.05,.115)*(.82+.3*fbm(vec2(al*9.,w.z*3.)));base+=vec3(.03,.04,.09)*pow(1.-abs(dot(N,V)),2.5);base=mix(base,vec3(.55,.40,.14),step(.05,uv.y)*step(uv.y,.085)+step(.11,uv.y)*step(uv.y,.118));}
  else if(k==20){base=vec3(.42,.30,.08)*(.8+.4*fbm(w.yz*14.+w.x*9.));gloss=.25;sh=20.;}
  else if(k==31){float wear=smoothstep(.36,.1,abs(uv.x-.5))*(.5+.5*fbm(vec2(uv.x*6.,w.y*1.3)));float l=dot(base,vec3(.3,.5,.2));base=mix(base,vec3(l)*vec3(1.1,1.,.88)+.03,wear*.6);base*=1.-.18*smoothstep(.6,.9,fbm(w.xy*7.));}
  else if(k==33){base=mix(base,vec3(dot(base,vec3(.33)))*1.05,.22);}
  else if(k==1&&w.z>-.01){float f=fbm(vec2(al*1.4,w.z*.7)+4.);base*=.9+.2*f;base=mix(base,base*vec3(1.12,1.06,.95),.5*smoothstep(1.,.8,w.z)*smoothstep(.55,.95,w.z)*smoothstep(.45,.7,fbm(vec2(al*3.,9.))));
   float sc=smoothstep(.6,.85,fbm(vec2(al*16.,w.z*7.)))*smoothstep(.5,.2,w.z);base=mix(base,vec3(.12,.08,.05),sc*.5);base=mix(base,base*1.25+.03,smoothstep(.82,.9,fbm(vec2(al*30.,w.z*3.)))*smoothstep(.45,.15,w.z)*.5);}
  else if(k==13&&w.z<.16&&w.z>-.01){float ch=smoothstep(.7,.77,fbm(vec2(al*11.,w.z*40.)));base=mix(base,vec3(.62,.47,.29),ch*.75);base*=1.-.22*smoothstep(.62,.9,fbm(vec2(al*2.3,5.)));}
  else if(k==8&&uv.x>.25&&uv.x<.5&&uv.y>.375&&uv.y<.5){gloss=.8;sh=70.;}
 }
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
 nhArt(x,heroImg);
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
 for(let k=0;k<2;k++){for(const [x0,y0,x1,y1] of carrowNow()?BOXES:BOXES.concat(NH_BOX))if(c.x>x0&&c.x<x1&&c.y>y0&&c.y<y1){const e=[c.x-x0,x1-c.x,c.y-y0,y1-c.y],i=e.indexOf(min(...e));if(i===0){c.x=x0;c.vx=min(c.vx,0)}else if(i===1){c.x=x1;c.vx=max(c.vx,0)}else if(i===2){c.y=y0;c.vy=min(c.vy,0)}else{c.y=y1;c.vy=max(c.vy,0)}}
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
// fun-walks: on foot he runs unless Shift (or the pad's run button) is held, which walks. The stealth steps (a sneak past faculty) keep walking as the
// default and Shift runs, as before; a section's own code may set Sign13.gait='run'|'walk' to choose (read every frame). The key hint follows.
let gaitWas=null;
function gaitRun(held){const S=typeof window!=='undefined'&&window.Sign13,g=S&&S.gait;let id='';if(!g)try{const s=S&&S.mission&&S.mission.here&&S.mission.step();id=s?s.id:''}catch(e){}
 const runs=g?g!=='walk':!/^(sneak|service-entrance|bed|sat-home|sat-bed)$/.test(id);
 if(runs!==gaitWas){gaitWas=runs;const el=document.getElementById('keys');if(el&&/Shift (run|walk)/.test(el.textContent))el.textContent=el.textContent.replace(/Shift (run|walk)/,runs?'Shift walk':'Shift run')}
 return runs?!held:!!held}
function update(dt){clock+=dt;const p=player;
 // a text box, the phone or a fade is up: everyone holds still, but goes on breathing
 if(busy()||MODE.held){p.vx=p.vy=0;tap.use=tap.crouch=0;showTip('','');for(const c of chars){const v=c.v;c.v=0;animate(c,dt);c.v=c===player?0:v}MODE.talking&&MODE.talking(dt);easeCam(dt);MODE.hud(dt);return}
 let f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),r=(keys.KeyD?1:0)-(keys.KeyA?1:0),run=keys.ShiftLeft||keys.ShiftRight;
 const turn=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0);if(turn){camYaw+=turn*2.1*dt;lastLook=clock}
 const g=pad();if(g){if(g.f||g.r||g.use||g.crouch||g.lx||g.ly)onPad=true;f+=g.f;r+=g.r;run=run||g.run;if(g.lx||g.ly)lookBy(g.lx*dt*60,g.ly*dt*60,.045);if(g.use&&!padWas.use)tap.use=1;if(g.crouch&&!padWas.crouch)tap.crouch=1}padWas=g||{};
 {const held=run;run=gaitRun(held);if(p.crouch&&!held)run=false}if(sim){f=sim.f;r=sim.r;run=sim.run}if(state!=='play'){f=r=0;tap.use=tap.crouch=0}
 // C toggles the crouch; running stands him up; E uses the spot in reach
 const inp=min(1,hypot(f,r)),near=p.job||state!=='play'?null:nearSpot(p),used=tap.use||tap.crouch;
 if(!p.job){if(tap.crouch)p.crouch=!p.crouch;if(run&&inp)p.crouch=false;if(tap.use&&near){if(near.seat)startHide(near);else near.on(near)}}
 tap.use=tap.crouch=0;stepJob(dt,inp,used);
 // the velocity eases toward where the stick or keys point, so starts, stops and changes of direction carry momentum
 if(!p.job){const to=sim&&sim.to,m=to?1:inp,want=to?atan2(to[0]-p.x,to[1]-p.y):camYaw+atan2(r,f),v0=hypot(p.vx,p.vy),k=ease(m?(run?4.5:6.5):9,dt);
  // from a standstill he turns on the spot before stepping off; on stairs and crouched he is slower
  const diff=m?abs(angd(want,p.h)):0,piv=v0<.7&&diff>.8?clamp(1-(diff-.8)/.8,0,1):1,top=(p.crouch?CROUCH:run?mix(RUN,2.3,p.st):mix(WALK,.95,p.st))*m*piv;
  p.vx+=((m?sin(want)*top:0)-p.vx)*k;p.vy+=((m?cos(want)*top:0)-p.vy)*k;const ox=p.x,oy=p.y;p.x+=p.vx*dt;p.y+=p.vy*dt;collide(p,ox,oy);
  p.v=hypot(p.vx,p.vy);const [gz,gs]=ground(p.x,p.y);p.st+=(gs-p.st)*ease(8,dt);p.z+=((()=>{const v=p.v,ux=v>.05?p.vx/v:sin(p.h),uy=v>.05?p.vy/v:cos(p.h);let s=0,n=0;for(let i=-3;i<=3;i++){const g=ground(p.x+ux*i*.04,p.y+uy*i*.04)[0];if(abs(g-gz)<.3){s+=g;n++}}return s/n})()-p.z)*ease(14,dt);          /* stairs (25 Dec): on a flight the floor averaged over a tread's going, a smooth ramp, not a jump at each riser */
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
 const L=new Float32Array(NL*4),LC=new Float32Array(NL*3);const day=MODE&&MODE.day?(ONPAGE&&ENV.dayK!=null?ENV.dayK:1):0,dusk=MODE&&MODE.dusk?1:0;lamps.forEach((l,i)=>{const k=1+((l.c===COOL?3:.6)-1)*day;L.set([...l.p,k*l.i*(1+l.fl*(sin(clock*7+i*2.1)+.6*sin(clock*17.3+i)))],i*4);LC.set(day>.5&&l.c===COOL?[1,.92,.78]:l.c,i*3)});   // visual-places (24 Dec): day 0..1 by the clock in the afternoon modes (ENV.dayK, ../opening/evening.js); 1 as before when nobody sets it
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
 for(const g of glows){if(g.carrow&&!carrowNow())continue;gl.uniform3fv(glowPr.u.pos,g.p);gl.uniform1f(glowPr.u.size,g.r);gl.uniform3fv(glowPr.u.colr,g.c);gl.drawArrays(gl.TRIANGLES,0,6)}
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
