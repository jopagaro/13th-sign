'use strict';
// The 13th Sign: Miss Sinclair's English classroom, Friday 3:15 PM. One file of WebGL 2, no libraries.
// The engine (everything outside the layout, room and art sections) is the North Hall one, with the changes listed in README.md.
const DATA=window.DATA,testing=location.search.includes('test');
const cv=document.getElementById('scene'),gl=cv.getContext('webgl2',{antialias:true,alpha:false,preserveDrawingBuffer:testing});
const {sin,cos,min,max,abs,PI,hypot,atan2,exp,floor,sqrt,random}=Math;
const HT=3.9,SC=1.088,NL=8;
const clamp=(x,a,b)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
function mmul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o}
function persp(fov,asp,n,f){const t=1/Math.tan(fov/2);return new Float32Array([t/asp,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0])}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=a=>{const l=hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]};
function look(e,c){const z=norm(sub(e,c)),x=norm(cross([0,0,1],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])}
function program(v,f){const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const sh=gl.createShader(t);gl.shaderSource(sh,'#version 300 es\nprecision highp float;precision highp int;\n#define NL '+NL+'\n#define NO '+occ.length+'\n#define NC '+NCH+'\n'+s);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));gl.attachShader(p,sh)}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const k=gl.getActiveUniform(p,i).name.replace('[0]','');u[k]=gl.getUniformLocation(p,k)}return {p,u}}

// ---------- layout ----------
// Room 12, English, upstairs in the main school. x runs across the room with the windows on the -x wall;
// y runs from the back wall and the door (y=0) to the blackboard (y=RY). Friday 13 October 2006, 3:15 in the afternoon.
const RX=4,RY=10,XG=-RX-.26,WINS=[1.55,3.85,6.15,8.45],PITCH=2.3,WH=.7,WZ0=1.05,WZ1=3.3,BLIND=[3.3,2.72,3.3,3.02],COLS=3,ROWS=5,BAR=.02;
const DOORX=2.8,DOORW=.46,DOORH=2.15,PH=1.5;
const COLX=[-2.55,-.85,.85,2.55],ROWY=[2.75,4.2,5.65,7.1],ELI=[0,1],VERA=[2,1],SEATY=-.47,SEATZ=0;
// the view the scene opens on: from over his right shoulder, past Charlie in the seat behind him
const YAW0=-.42;
const SEAT=[COLX[ELI[0]],ROWY[ELI[1]]+SEATY],AISLE=[SEAT[0]+.64,SEAT[1]+.05];
// who is where: column, row, look, turn of the body, lean forward and lean aside for those at desks; x, y, heading, look and clip for those on their feet
const SEATED=[[0,0,3,.14,.12,.03],[1,1,4,-.45,.05,-.04],[0,2,9,.08,.06,-.02],[2,0,5,0,-.03,.04],[3,1,1,-.12,.1,-.02],[1,2,6,.2,.09,0],[3,2,7,-.1,-.02,-.03],[0,3,8,.3,.07,.02],[2,3,2,0,.11,.01]];
const STANDING=[[-3,.97,1.6,10,'talk'],[-2.16,.95,-1.5,11,'idle']],NCH=SEATED.length+STANDING.length+1;
const lamps=[],glows=[],occ=[];
const WARM=[1,.72,.42];
const lamp=(p,i,c,g,fl=.03)=>{lamps.push({p,i,c,fl});if(g)glows.push({p:g.p,r:g.r,c:g.c||c})};
// the sun: low, and a little off square to the window wall, so the patches of light slant toward the blackboard
const EL=25*PI/180,AZ=15*PI/180,SUN=[-cos(EL)*cos(AZ),-cos(EL)*sin(AZ),sin(EL)];
// does sunlight reach this point (furniture apart)? used to scatter the dust
function inBeam(x,y,z){const t=(XG-x)/SUN[0],hy=y+SUN[1]*t,hz=z+SUN[2]*t,i=Math.round((hy-WINS[0])/PITCH);return t>0&&i>=0&&i<WINS.length&&abs(hy-WINS[i])<WH-.04&&hz>WZ0+.04&&hz<min(BLIND[i],WZ1-.04)}
// things that throw a shadow in the sun: a box, and how much it darkens the floor under it
const shadow=(x0,y0,z0,x1,y1,z1,ao=0)=>occ.push([x0,y0,z0,ao,x1,y1,z1,0]);
let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
// where things are painted on the 2048 px sheet made in art()
const A={board:[0,0,2048,556],port:[[8,584,400,496],[416,584,400,496],[824,584,400,496]],land:[1232,584,808,496],clock:[8,1096,496,496],cal:[512,1096,360,496],cork:[880,1096,740,496],banner:[1628,1096,300,496],
 map:[8,1608,720,432],photo:[736,1608,520,432],essay:[1264,1608,290,400],note:[1562,1608,270,400],cover:[1840,1608,200,280],plate:[1840,1896,200,44],room:[1840,1948,200,90]};
const T=r=>[r[0]/2048,r[1]/2048,(r[0]+r[2])/2048,(r[1]+r[3])/2048],C=i=>[(i+.5)/16,0,(i+.5)/16,0];

// ---------- geometry helpers ----------
const G=[];let XF=null;
// place what f builds at x, y (and z), turned by a about the vertical; placements nest
function at(x,y,a,f,z=0){const o=XF,c=cos(a),s=sin(a);XF=o?[o[0]+x*o[2]-y*o[3],o[1]+x*o[3]+y*o[2],o[2]*c-o[3]*s,o[3]*c+o[2]*s,o[4]+z]:[x,y,c,s,z];f();XF=o}
const tp=p=>XF?[XF[0]+p[0]*XF[2]-p[1]*XF[3],XF[1]+p[0]*XF[3]+p[1]*XF[2],p[2]+XF[4]]:p,tn=n=>XF?[n[0]*XF[2]-n[1]*XF[3],n[0]*XF[3]+n[1]*XF[2],n[2]]:n;
function vtx(p,n,u,v,m){p=tp(p);n=tn(n);G.push(p[0],p[1],p[2],n[0],n[1],n[2],u,v,m)}
function quad(a,b,c,d,m,uv){a=tp(a);b=tp(b);c=tp(c);d=tp(d);const n=norm(cross(sub(b,a),sub(d,a)));uv=uv||[0,0,1,1];const U=[[uv[0],uv[3]],[uv[2],uv[3]],[uv[2],uv[1]],[uv[0],uv[1]]],P=[a,b,c,d];for(const i of [0,1,2,0,2,3])G.push(...P[i],...n,...U[i],m)}
function box(xa,ya,za,xb,yb,zb,m,uv){const x0=min(xa,xb),x1=max(xa,xb),y0=min(ya,yb),y1=max(ya,yb),z0=min(za,zb),z1=max(za,zb),p=(x,y,z)=>[x,y,z];
 quad(p(x0,y0,z0),p(x1,y0,z0),p(x1,y0,z1),p(x0,y0,z1),m,uv);quad(p(x1,y1,z0),p(x0,y1,z0),p(x0,y1,z1),p(x1,y1,z1),m,uv);
 quad(p(x0,y1,z0),p(x0,y0,z0),p(x0,y0,z1),p(x0,y1,z1),m,uv);quad(p(x1,y0,z0),p(x1,y1,z0),p(x1,y1,z1),p(x1,y0,z1),m,uv);
 quad(p(x0,y0,z1),p(x1,y0,z1),p(x1,y1,z1),p(x0,y1,z1),m,uv);quad(p(x0,y1,z0),p(x1,y1,z0),p(x1,y0,z0),p(x0,y0,z0),m,uv)}
// a box that tapers: w0 x d0 at z0, w1 x d1 at z1
function frust(cx,cy,z0,z1,w0,d0,w1,d1,m,uv){const r=(w,d,z)=>[[cx-w/2,cy-d/2,z],[cx+w/2,cy-d/2,z],[cx+w/2,cy+d/2,z],[cx-w/2,cy+d/2,z]],a=r(w0,d0,z0),b=r(w1,d1,z1);
 for(let i=0;i<4;i++){const j=(i+1)%4;quad(a[i],a[j],b[j],b[i],m,uv)}quad(a[0],a[1],a[2],a[3],m,uv);quad(b[0],b[1],b[2],b[3],m,uv)}
// turned shapes: rings [z, radius] about a vertical axis
function lathe(cx,cy,prof,m,uv,n=12){const U=uv||[0,0];for(let i=0;i<prof.length-1;i++){const [z0,r0]=prof[i],[z1,r1]=prof[i+1],l=hypot(z1-z0,r1-r0)||1,nr=(z1-z0)/l,nz=(r0-r1)/l;
 for(let j=0;j<n;j++){const a0=j/n*2*PI,a1=(j+1)/n*2*PI,q=[[a0,z0,r0],[a1,z0,r0],[a1,z1,r1],[a0,z1,r1]];for(const k of [0,1,2,0,2,3]){const [a,z,r]=q[k];vtx([cx+r*cos(a),cy+r*sin(a),z],[nr*cos(a),nr*sin(a),nz],U[0],U[1],m)}}}}
// a round bar from a to b
function rod(a,b,r,m,uv,n=8,r2=r){const d=norm(sub(b,a)),u=norm(abs(d[2])>.9?cross(d,[1,0,0]):cross(d,[0,0,1])),v=cross(d,u),U=uv||[0,0];
 for(let j=0;j<n;j++){const q=[];for(const [e,P,rr] of [[j,a,r],[j+1,a,r],[j+1,b,r2],[j,b,r2]]){const t=e/n*2*PI,nn=[u[0]*cos(t)+v[0]*sin(t),u[1]*cos(t)+v[1]*sin(t),u[2]*cos(t)+v[2]*sin(t)];q.push([[P[0]+nn[0]*rr,P[1]+nn[1]*rr,P[2]+nn[2]*rr],nn])}
  for(const k of [0,1,2,0,2,3])vtx(q[k][0],q[k][1],U[0],U[1],m)}}
// a ball or egg; with tex the picture in uv is wrapped round it
function ball(c,r,m,uv,tex,nla=8,nlo=14){const R=r.length?r:[r,r,r],U=uv||[0,0,0,0],P=(i,j)=>{const th=i/nla*PI,ph=j/nlo*2*PI,n=[sin(th)*cos(ph),sin(th)*sin(ph),cos(th)];
  return [[c[0]+R[0]*n[0],c[1]+R[1]*n[1],c[2]+R[2]*n[2]],norm([n[0]/R[0],n[1]/R[1],n[2]/R[2]]),tex?U[0]+(U[2]-U[0])*j/nlo:U[0],tex?U[1]+(U[3]-U[1])*i/nla:U[1]]};
 for(let i=0;i<nla;i++)for(let j=0;j<nlo;j++){const q=[P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)];for(const k of [0,1,2,0,2,3])vtx(...q[k],m)}}
// a round picture on a wall that faces -y (the clock)
function dial(cx,y,cz,r,m,uv,n=28){const P=k=>{const a=k/n*2*PI;return [[cx+r*cos(a),y,cz+r*sin(a)],[0,-1,0],uv[0]+(uv[2]-uv[0])*(.5+.5*cos(a)),uv[1]+(uv[3]-uv[1])*(.5-.5*sin(a))]},ce=[[cx,y,cz],[0,-1,0],(uv[0]+uv[2])/2,(uv[1]+uv[3])/2];
 for(let j=0;j<n;j++)for(const q of [ce,P(j),P(j+1)])vtx(...q,m)}
// upright panels: px lies in a plane of constant x and faces dir along x, py likewise for y; pictures on them read left to right for whoever faces them
function px(x,dir,y0,y1,z0,z1,m,uv){const [a,b]=dir>0?[min(y0,y1),max(y0,y1)]:[max(y0,y1),min(y0,y1)];quad([x,a,z0],[x,b,z0],[x,b,z1],[x,a,z1],m,uv)}
function py(y,dir,x0,x1,z0,z1,m,uv){const [a,b]=dir<0?[min(x0,x1),max(x0,x1)]:[max(x0,x1),min(x0,x1)];quad([a,y,z0],[b,y,z0],[b,y,z1],[a,y,z1],m,uv)}
function pz(z,x0,y0,x1,y1,m,uv){quad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],m,uv)}
// boxes placed against a wall: d is the distance out from it, t the position along it from the centre c
const onWall=(ax,pos,dir,c)=>(d0,d1,t0,t1,z0,z1,m,uv)=>{const a=pos+dir*d0,b=pos+dir*d1;ax==='x'?box(a,c+t0,z0,b,c+t1,z1,m,uv):box(c+t0,a,z0,c+t1,b,z1,m,uv)};
const out=(ax,pos,dir,c,d,z)=>ax==='x'?[pos+dir*d,c,z]:[c,pos+dir*d,z];
const panel=(ax,pos,dir,d,a0,a1,z0,z1,m,uv)=>ax==='x'?px(pos+dir*d,dir,a0,a1,z0,z1,m,uv):py(pos+dir*d,dir,a0,a1,z0,z1,m,uv);
// one wall: plaster over tall oak panelling, a picture rail and a cornice. A gap is [from, to, top, bottom]: the opening itself is left clear, the wall carries on above and below it
function run(ax,pos,dir,a0,a1,gaps=[]){const B=onWall(ax,pos,dir,0),P=(u,v,z0,z1,m)=>panel(ax,pos,dir,0,u,v,z0,z1,m);
 B(0,.16,a0,a1,HT-.07,HT,16);B(0,.1,a0,a1,HT-.19,HT-.07,16);B(0,.05,a0,a1,HT-.26,HT-.19,16);B(0,.04,a0,a1,3.44,3.49,13);
 let t=a0;const segs=[];for(const g of [...gaps].sort((p,q)=>p[0]-q[0])){if(g[0]>t)segs.push([t,g[0]]);t=g[1];if(g[2]<HT)P(g[0],g[1],g[2],HT,32);if(g[3]>0){B(0,.03,g[0],g[1],0,g[3],31);B(0,.055,g[0],g[1],0,.16,13)}}
 if(t<a1)segs.push([t,a1]);for(const [u,v] of segs){P(u,v,PH,HT,32);B(0,.03,u,v,0,PH,31);B(0,.055,u,v,0,.16,13);B(0,.07,u,v,PH,PH+.07,13)}}
// a framed picture: the canvas, then four lengths of moulding standing proud of the wall
function framed(ax,pos,dir,c,z,w,h,uv,fm=5,fw=.05){const B=onWall(ax,pos,dir,c);panel(ax,pos,dir,.022,c-w/2,c+w/2,z-h/2,z+h/2,8,uv);B(0,.02,-w/2,w/2,z-h/2,z+h/2,29);
 B(0,.045,-w/2-fw,-w/2,z-h/2-fw,z+h/2+fw,fm);B(0,.045,w/2,w/2+fw,z-h/2-fw,z+h/2+fw,fm);B(0,.045,-w/2,w/2,z+h/2,z+h/2+fw,fm);B(0,.045,-w/2,w/2,z-h/2-fw,z-h/2,fm)}
function sconce(ax,pos,dir,c,lit=1){const B=onWall(ax,pos,dir,c);B(0,.03,-.07,.07,1.8,2.16,5);B(.03,.2,-.015,.015,1.9,1.93,5);B(.13,.27,-.07,.07,1.93,1.96,5);B(.14,.26,-.06,.06,1.96,2.2,6);
 const g={p:out(ax,pos,dir,c,.2,2.1),r:.55};if(lit)lamp(out(ax,pos,dir,c,.34,2.12),1.5,WARM,g);else glows.push({...g,c:WARM})}
// a cloth-bound book lying flat, spine on its left, pages showing on the other three sides
function book(w,d,h,ci,cover){const U=C(ci);box(-w/2,-d/2,0,w/2,d/2,.004,34,U);box(-w/2,-d/2,h-.004,w/2,d/2,h,34,U);box(-w/2,-d/2,0,-w/2+.006,d/2,h,34,U);box(-w/2+.006,-d/2+.005,.004,w/2-.006,d/2-.005,h-.004,35,C(5));if(cover)pz(h+.0006,-w/2,-d/2,w/2,d/2,8,T(cover))}
const sheet=(x,y,z,a,r,w=.21,d=.28,t=.004)=>at(x,y,a,()=>{box(-w/2,-d/2,0,w/2,d/2,t,35,C(6));pz(t+.0006,-w/2,-d/2,w/2,d/2,8,T(r))},z);
const pen=(x,y,z,a,ci=11)=>at(x,y,a,()=>{rod([-.065,0,.005],[.055,0,.005],.0045,36,C(ci),5);rod([.055,0,.005],[.07,0,.005],.0045,36,C(8),5,.001)},z);

// ---------- the room ----------
pz(0,-RX,0,RX,RY,2);pz(HT,-RX,0,RX,RY,7);
for(const y of [2,4,6,8])box(-RX,y-.11,HT-.22,RX,y+.11,HT,13);box(-.1,0,HT-.15,.1,RY,HT,13);
run('x',-RX,1,0,RY,WINS.map(c=>[c-WH,c+WH,WZ1,WZ0-.07]));run('x',RX,-1,0,RY);run('y',RY,-1,-RX,RX,[[-2.52,2.52,2.38,.875]]);run('y',0,1,-RX,RX,[[DOORX-DOORW,DOORX+DOORW,DOORH,0]]);
// the windows: a deep reveal, a sill board, twelve-over-three glazing, a roller blind, a radiator under each
function radiator(c){const x0=-RX+.045,U=C(9);for(let i=0;i<14;i++){const y=c-.52+i*.08;box(x0,y-.027,.15,x0+.15,y+.027,.8,36,U);box(x0+.03,y-.034,.12,x0+.12,y+.034,.83,36,U)}
 box(x0+.05,c-.55,.2,x0+.1,c+.55,.26,36,U);box(x0+.05,c-.55,.7,x0+.1,c+.55,.76,36,U);for(const s of [-1,1])box(x0+.02,c+s*.5-.03,0,x0+.13,c+s*.5+.03,.15,36,U);
 rod([x0+.075,c+.56,.23],[x0+.075,c+.66,.23],.016,5);ball([x0+.075,c+.67,.25],.03,5);rod([x0+.075,c+.67,0],[x0+.075,c+.67,.23],.014,5)}
function win(i){const c=WINS[i],x=-RX,y0=c-WH,y1=c+WH,bl=BLIND[i],gx=XG,f0=gx+.004,f1=gx+.05,pw=2*WH/COLS,ph=(WZ1-WZ0)/ROWS;
 py(y0,1,gx,x,WZ0,WZ1,32);py(y1,-1,gx,x,WZ0,WZ1,32);pz(WZ1,gx,y0,x,y1,32);
 box(gx,y0-.07,WZ0-.07,x+.13,y1+.07,WZ0,13);box(x,y0-.07,WZ0-.13,x+.05,y1+.07,WZ0-.07,13);
 box(x,y0-.1,WZ0,x+.04,y0,WZ1+.1,13);box(x,y1,WZ0,x+.04,y1+.1,WZ1+.1,13);box(x,y0-.1,WZ1,x+.04,y1+.1,WZ1+.1,13);
 px(gx,1,y0,y1,WZ0,WZ1,37);
 box(f0,y0,WZ0,f1,y0+.045,WZ1,13);box(f0,y1-.045,WZ0,f1,y1,WZ1,13);box(f0,y0,WZ0,f1,y1,WZ0+.045,13);box(f0,y0,WZ1-.045,f1,y1,WZ1,13);
 for(let k=1;k<COLS;k++)box(f0,y0+k*pw-BAR,WZ0,f1-.01,y0+k*pw+BAR,WZ1,13);for(let k=1;k<ROWS;k++)box(f0,y0,WZ0+k*ph-BAR,f1-.01,y1,WZ0+k*ph+BAR,13);
 rod([gx+.09,y0+.02,WZ1-.045],[gx+.09,y1-.02,WZ1-.045],.03,35,C(5));
 if(bl<WZ1-.06){px(gx+.075,1,y0+.03,y1-.03,bl,WZ1-.04,38);box(gx+.066,y0+.03,bl-.03,gx+.086,y1-.03,bl,13);box(gx+.074,c-.003,bl-.2,gx+.08,c+.003,bl-.03,35,C(5));ball([gx+.077,c,bl-.215],.016,5)}
 shadow(gx,y0-.07,WZ0-.07,x+.13,y1+.07,WZ0);radiator(c)}
WINS.forEach((c,i)=>win(i));
// on the sills: a few books, a row of dictionaries between brass ends, a hand bell
at(-RX-.05,WINS[0]+.1,.2,()=>{book(.2,.27,.035,1);at(.01,.01,.25,()=>book(.18,.25,.03,2),.035);at(0,0,-.2,()=>book(.12,.18,.014,5,A.cover),.065)},WZ0);
{const x=-RX-.06,c=WINS[3];let y=c-.3;box(x-.07,y-.012,WZ0,x+.07,y,WZ0+.16,5);for(const [t,hh,ci] of [[.05,.24,0],[.045,.22,0],[.06,.25,1],[.035,.2,2],[.05,.23,15],[.04,.21,4],[.055,.24,0]]){box(x-.085,y,WZ0,x+.085,y+t,WZ0+hh,34,C(ci));box(x+.086,y+.004,WZ0+hh*.72,x+.087,y+t-.004,WZ0+hh*.8,36,C(8));y+=t+.002}box(x-.07,y,WZ0,x+.07,y+.012,WZ0+.16,5)}
lathe(-RX-.04,WINS[2]-.25,[[WZ0,0],[WZ0,.045],[WZ0+.02,.04],[WZ0+.07,.022],[WZ0+.08,.012],[WZ0+.14,.01],[WZ0+.15,.016],[WZ0+.16,0]],5,null,10);
// small frames on the piers between the windows
framed('x',-RX,1,2.7,2.15,.42,.52,T(A.photo),13,.04);framed('x',-RX,1,5.0,2.15,.4,.5,T(A.port[2]));framed('x',-RX,1,7.3,2.15,.42,.52,T(A.photo),13,.04);
// six schoolhouse globes on brass rods, unlit at this hour
for(const x of [-2,2])for(const y of [3,5,7]){rod([x,y,3.3],[x,y,HT],.011,5,null,6);lathe(x,y,[[HT-.03,.07],[HT,.07]],5);lathe(x,y,[[3.2,.075],[3.25,.065],[3.29,.028],[3.31,.011]],5);ball([x,y,3.1],.165,39,null,0,10,16)}

// ---------- the front: blackboard, clock, banner, calendar ----------
{const y=RY,B=onWall('y',y,-1,0);
 B(0,.035,-2.52,2.52,.9,2.38,13);py(y-.037,-1,-2.42,2.42,.98,2.28,40,T(A.board));
 B(.03,.065,-2.52,-2.42,.9,2.38,13);B(.03,.065,2.42,2.52,.9,2.38,13);B(.03,.065,-2.42,2.42,2.28,2.38,13);B(.03,.065,-2.42,2.42,.9,.98,13);
 B(.03,.13,-2.5,2.5,.875,.9,13);B(.115,.13,-2.5,2.5,.9,.92,13);B(.03,.045,-2.5,2.5,.9,.92,13);
 for(const [x,l,a] of [[-1.6,.075,.1],[-1.35,.05,-.3],[.1,.08,.05],[.42,.035,.5],[1.55,.07,-.1],[1.9,.06,.2]])at(x,y-.08,a,()=>box(-l/2,-.006,0,l/2,.006,.012,35,C(14)),.9);
 at(-.55,y-.08,.04,()=>{box(-.07,-.025,0,.07,.025,.028,34,C(3));box(-.07,-.025,.028,.07,.025,.04,13)},.9);at(1.1,y-.08,-.06,()=>box(-.06,-.02,0,.06,.02,.012,34,C(5)),.9);
 // the roller for the wall maps, on two brackets, with its pull
 rod([-1.5,y-.1,2.52],[1.5,y-.1,2.52],.045,13,null,10);for(const x of [-1.5,1.5]){box(x-.02,y-.15,2.46,x+.02,y,2.58,5);ball([x+(x<0?-.03:.03),y-.1,2.52],.05,5)}
 box(.6,y-.106,2.36,.606,y-.1,2.48,35,C(5));ball([.603,y-.103,2.345],.018,5);
 // the clock, at a quarter past three
 rod([0,y,3.05],[0,y-.065,3.05],.275,13,null,28);dial(0,y-.066,3.05,.275,8,T(A.clock));
 framed('y',y,-1,-3.22,2.25,.62,1.03,T(A.banner),13,.035);framed('y',y,-1,3.22,2.2,.5,.69,T(A.cal),13,.03)}

// ---------- the teacher's desk and chair; nobody at it, her things where she left them ----------
const TD=[-1.15,8.62];
at(TD[0],TD[1],0,()=>{const Z=.79;
 box(-.88,-.38,.745,.88,.38,Z,13);box(-.84,-.34,.68,.84,.34,.745,13);box(-.84,-.34,.06,-.36,.34,.68,13);box(.36,-.34,.06,.84,.34,.68,13);box(-.36,-.34,.14,.36,-.31,.68,13);
 box(-.86,-.36,0,-.34,.36,.06,13);box(.34,-.36,0,.86,.36,.06,13);
 for(const [a,b] of [[-.8,-.42],[-.3,.3],[.42,.8]])box(a,-.352,.2,b,-.34,.62,1);
 for(const s of [-1,1])for(let i=0;i<3;i++){const z0=.1+i*.195;box(s*.6-.2,.34,z0,s*.6+.2,.352,z0+.175,33);box(s*.6-.05,.352,z0+.08,s*.6+.05,.366,z0+.098,5)}
 box(-.14,.34,.6,.14,.352,.73,33);ball([0,.36,.665],.014,5);
 box(-.42,-.22,Z,.42,.24,Z+.004,34,C(2));box(-.44,-.24,Z,.44,.26,Z+.002,5);
 // banker's lamp with an apple-green glass shade
 at(-.62,.04,.12,()=>{frust(0,0,Z,Z+.022,.2,.11,.16,.08,5);rod([0,.02,Z+.02],[0,.02,Z+.27],.011,5,null,6);rod([0,.02,Z+.27],[0,-.03,Z+.3],.011,5,null,6);
  frust(0,-.03,Z+.255,Z+.325,.3,.15,.26,.07,41);pz(Z+.2545,-.14,-.095,.14,.035,6);for(const s of [-1,1])box(s*.15-.006,-.1,Z+.25,s*.15+.006,.04,Z+.33,5);box(.105,-.03,Z+.15,.108,-.027,Z+.255,5);ball([.1065,-.0285,Z+.145],.008,5)});
 // a stack of marked essays and her red pen, an open book, the term's reading, a cup of tea, an apple
 at(.02,.0,.06,()=>{box(-.108,-.143,0,.108,.143,.03,35,C(6));at(.004,.003,.03,()=>box(-.105,-.14,.03,.105,.14,.036,35,C(6)));pz(.0366,-.105,-.14,.105,.14,8,T(A.essay))},Z+.004);pen(.11,-.02,Z+.04,.9,7);
 at(.58,.08,-.1,()=>{book(.2,.27,.04,1);at(.01,0,.12,()=>book(.19,.26,.035,0),.04);at(0,.01,-.2,()=>book(.17,.24,.03,2),.075);at(.01,0,.35,()=>book(.12,.18,.014,5,A.cover),.105)},Z);
 at(-.25,.14,.3,()=>{lathe(0,0,[[0,0],[0,.065],[.008,.07],[.012,0]],36,C(6),12);lathe(0,0,[[.012,.022],[.02,.036],[.06,.042],[.06,.037],[.052,0]],36,C(6),12);rod([.04,0,.04],[.062,0,.04],.005,36,C(6),5)},Z);
 ball([.28,-.2,Z+.036],[.037,.037,.034],36,C(7),0,8,12);rod([.28,-.2,Z+.065],[.284,-.198,Z+.085],.003,13,null,4);
 at(.33,.2,0,()=>{lathe(0,0,[[0,0],[0,.035],[.1,.04],[.1,.034],[.01,.03]],42,null,10);for(const [dx,dy,hh,ci] of [[.012,.01,.16,8],[-.015,.008,.17,7],[.0,-.016,.15,0],[-.008,-.006,.18,11]])rod([dx,dy,.01],[dx*1.8,dy*1.8,hh],.004,36,C(ci),5)},Z);
 // her name on a brass plate facing the class
 at(-.2,-.3,0,()=>{box(-.15,-.02,0,.15,.02,.012,13);quad([-.14,-.016,.012],[.14,-.016,.012],[.14,.008,.066],[-.14,.008,.066],8,T(A.plate));quad([-.14,.012,.012],[.14,.012,.012],[.14,.008,.066],[-.14,.008,.066],5)},Z)});
shadow(TD[0]-.88,TD[1]-.38,0,TD[0]+.88,TD[1]+.38,.79,.4);
// her chair pushed back and turned, her coat over it, her bag beside it
at(-.92,9.47,.55,()=>{for(const sx of [-1,1])for(const sy of [-1,1])box(sx*.2-.02,sy*.19-.02,0,sx*.2+.02,sy*.19+.02,.45,13);box(-.24,-.23,.45,.24,.23,.49,13);box(-.2,-.19,.49,.2,.19,.51,20);
 for(const s of [-1,1]){box(s*.22-.02,.2,.49,s*.22+.02,.235,1.0,13);box(s*.24-.02,-.2,.66,s*.24+.02,.22,.69,13);box(s*.24-.015,-.19,.49,s*.24+.015,-.16,.66,13)}
 box(-.24,.2,.93,.24,.24,1.02,13);for(const x of [-.12,0,.12])box(x-.02,.21,.51,x+.02,.23,.93,13);
 rod([-.26,.22,1.03],[.26,.22,1.03],.05,45,C(3),8);frust(0,.275,.46,1.03,.56,.035,.5,.03,45,C(3));frust(0,.175,.72,1.03,.46,.03,.5,.03,45,C(3));for(const s of [-1,1])frust(s*.21,.3,.4,.98,.085,.035,.11,.035,45,C(3));frust(0,.22,1.06,1.1,.2,.1,.16,.07,45,C(3))});
at(-.38,9.5,-.3,()=>{frust(0,0,0,.24,.34,.14,.3,.08,34,C(10));box(-.15,-.045,.2,.15,.045,.245,34,C(15));for(const s of [-1,1])box(s*.09-.008,-.01,.24,s*.09+.008,.01,.36,34,C(15));box(-.09,-.01,.35,.09,.01,.365,34,C(15));box(-.02,-.075,.14,.02,-.068,.18,5)});
// the set on its cart, wheeled into the corner by the board
at(-3.2,9.22,.5,()=>{for(const sx of [-1,1])for(const sy of [-1,1]){rod([sx*.33,sy*.24,.06],[sx*.33,sy*.24,1.2],.014,42,null,6);ball([sx*.33,sy*.24,.035],.035,36,C(11),0,5,8)}
 box(-.36,-.27,.2,.36,.27,.225,42);box(-.36,-.27,.7,.36,.27,.725,42);box(-.36,-.27,1.18,.36,.27,1.205,42);
 box(-.33,-.22,1.205,.33,-.1,1.72,35,C(3));frust(0,.06,1.205,1.72,.62,.4,.5,.3,35,C(3));box(-.285,-.228,1.3,.285,-.22,1.69,36,C(11));for(const [a,b,c,d] of [[-.295,1.29,.295,1.3],[-.295,1.69,.295,1.7],[-.295,1.3,-.285,1.69],[.285,1.3,.295,1.69]])box(a,-.23,b,c,-.22,d,36,C(9));for(let i=0;i<7;i++)box(-.27+i*.03,-.224,1.225,-.255+i*.03,-.22,1.27,35,C(11));box(.2,-.226,1.235,.26,-.22,1.255,36,C(9));
 box(-.22,-.2,.725,.22,.14,.79,36,C(11));box(-.19,-.203,.745,.03,-.2,.765,35,C(3));at(-.08,-.02,.25,()=>{box(-.1,-.065,0,.1,.065,.027,35,C(11));box(-.1,-.065,.027,.1,.065,.054,35,C(1));box(-.1,-.065,.054,.1,.065,.081,35,C(12))},.225)});
shadow(-3.55,8.95,1.2,-2.88,9.5,1.72);
{const B=onWall('y',0,1,2.12);B(0,.012,-.04,.04,1.24,1.38,5);B(.012,.03,-.022,-.01,1.3,1.335,36,C(6));B(.012,.03,.01,.022,1.285,1.32,36,C(6))}
// a wastepaper basket
at(.02,8.95,0,()=>{lathe(0,0,[[0,0],[0,.1],[.3,.13],[.3,.12],[.02,.095]],36,C(2),12);ball([.03,.02,.21],.045,35,C(6),0,5,7);ball([-.04,-.02,.2],.04,35,C(6),0,5,7)});

// ---------- sixteen desks ----------
// one desk with its seat: iron runners along the floor carry both; the book box under the top opens toward the sitter
function desk(cx,cy,a,kit){at(cx,cy,a,()=>{
 for(const s of [-1,1]){const x=s*.28;box(x-.02,-.8,0,x+.02,.24,.03,42);box(x-.02,.06,.03,x+.02,.1,.66,42);box(x-.02,-.58,.03,x+.02,-.54,.44,42);box(x-.017,-.8,.03,x+.017,-.765,.9,42)}
 box(-.28,.065,.1,.28,.095,.125,42);box(-.28,-.575,.2,.28,-.545,.225,42);
 box(-.3,-.16,.64,.3,.24,.66,33);box(-.3,.22,.66,.3,.24,.76,33);box(-.3,-.16,.66,-.285,.22,.76,33);box(.285,-.16,.66,.3,.22,.76,33);
 box(-.33,-.2,.76,.33,.27,.795,33);box(-.22,.21,.7955,.22,.222,.797,13);
 box(-.21,-.76,.44,.21,-.36,.475,33);box(-.22,-.8,.68,.22,-.772,.9,33);kit&&kit()});
 shadow(cx-.33,cy-.2,.64,cx+.33,cy+.27,.795,.42);shadow(cx-.21,cy-.76,.44,cx+.21,cy-.36,.475,.25);shadow(cx-.22,cy-.8,.68,cx+.22,cy-.77,.9)}
const DT=.796;
// a school bag stood on the floor
function pack(x,y,a,ci){at(x,y,a,()=>{const U=C(ci);frust(0,0,0,.4,.3,.19,.25,.14,34,U);frust(0,-.1,.03,.22,.22,.05,.19,.04,34,U);box(-.13,-.075,.3,.13,-.068,.4,34,U);box(-.04,-.012,.4,.04,.012,.43,34,C(11));for(const s of [-1,1])box(s*.09-.012,.095,.06,s*.09+.012,.105,.36,34,C(11))})}
COLX.forEach((cx,i)=>ROWY.forEach((cy,j)=>{const eli=i===ELI[0]&&j===ELI[1],vera=i===VERA[0]&&j===VERA[1],sat=SEATED.some(s=>s[0]===i&&s[1]===j),a=eli?0:(rnd()-.5)*.07,x=eli?cx:cx+(rnd()-.5)*.05,y=eli?cy:cy+(rnd()-.5)*.05;
 desk(x,y,a,()=>{
  if(vera){ // her crash helmet and gloves, a closed notebook
   at(.12,.05,-1.95,()=>{ball([0,0,.13],[.122,.145,.128],36,C(7),0,10,16);ball([0,.06,.132],[.117,.1,.07],36,C(11),0,7,14);ball([0,0,.132],[.028,.149,.132],36,C(6),0,8,14);ball([0,.05,.05],[.1,.11,.05],36,C(11),0,6,12);lathe(0,0,[[0,.085],[.015,.1],[.03,.105]],36,C(11),12)},DT);
   at(-.17,-.04,.4,()=>{box(-.045,-.08,0,.045,.08,.028,34,C(11));at(.03,.03,.5,()=>box(-.045,-.08,.02,.045,.08,.048,34,C(11)))},DT);at(-.14,.16,.1,()=>book(.16,.21,.014,1),DT)}
  else if(eli||sat){sheet(-.1,-.04,DT,.04,A.note,.19,.26);sheet(.095,-.04,DT,.04,A.note,.19,.26);pen(.02,-.06+.1*rnd(),DT+.004,rnd()*3);at(.2,.17,(rnd()-.5)*1.2,()=>book(.12,.18,.014,5,A.cover),DT)}
  else{at((rnd()-.5)*.2,.03,(rnd()-.5)*.6,()=>{book(.19,.25,.03,floor(rnd()*3));if(rnd()>.5)at(.01,0,rnd()-.5,()=>book(.12,.18,.014,5,A.cover),.03)},DT)}
  for(let k=0;k<2;k++)if(rnd()>.3)box(-.27+k*.28,-.12,.66,-.27+k*.28+.19+.05*rnd(),.16,.69+.05*rnd(),34,C(floor(rnd()*5)))
  // visual-places (24 Dec), 2006: a flip phone shut by the edge of some desks, a white iPod on others (no random draws: the room is otherwise as it was)
  if(!vera&&(i*7+j*3)%5===1){box(.24,-.17,DT,.29,-.07,DT+.017,36,C(3));box(.255,-.15,DT+.017,.275,-.125,DT+.0175,36,C(0))}
  if(!vera&&(i*5+j*2)%7===3){box(-.3,-.17,DT,-.24,-.07,DT+.011,36,C(6));box(-.292,-.095,DT+.011,-.248,-.078,DT+.0115,36,C(3))}});
 // bags are stowed under the seats, between the iron runners, so nobody walks into one
 if(vera)pack(x+.02,y-.44,.05,3);else if(eli)pack(x,y-.44,-.04,0);else if(rnd()>.4)pack(x+(rnd()>.5?.03:-.03),y-.44+.01*rnd(),(rnd()-.5)*.14,[0,1,2,3,12,13,4][floor(rnd()*7)])}));

// ---------- the right-hand wall: bookcases over cupboards, portraits, the noticeboard, a map and the globe ----------
{const x=RX,y0=3.0,y1=8.4,D=.36;
 box(x-D-.02,y0,0,x,y1,.1,13);box(x-D,y0,.1,x,y1,.74,13);box(x-D-.05,y0-.03,.74,x,y1+.03,.78,13);
 for(let i=0;i<9;i++){const a=y0+i*.6;px(x-D-.004,-1,a+.02,a+.58,.12,.72,44,[0,0,.5,.3333]);ball([x-D-.02,a+(i%2?.09:.51),.5],.014,5)}
 px(x-D+.1,-1,y0+.03,y1-.03,.78,2.25,23);for(let k=3;k<=6;k++)box(x-D+.02,y0,k*.37,x,y1,k*.37+.03,13);
 for(const y of [y0,y0+1.8,y0+3.6,y1])box(x-D,y-.03,.78,x,y+.03,2.28,13);box(x-D-.05,y0-.04,2.25,x,y1+.04,2.36,13);box(x-D-.08,y0-.06,2.34,x,y1+.06,2.38,13);
 // on top: a plaster bust, a cup, a few stray volumes
 at(x-.2,3.45,-.5,()=>{box(-.09,-.09,0,.09,.09,.08,35,C(6));lathe(0,0,[[.08,.07],[.1,.13],[.17,.12],[.2,.05],[.26,.045]],35,C(6),10);ball([0,-.005,.33],[.075,.085,.095],35,C(6),0,8,12)},2.38);
 lathe(x-.2,7.95,[[2.38,0],[2.38,.06],[2.4,.06],[2.41,.015],[2.48,.015],[2.5,.05],[2.6,.085],[2.6,.078],[2.5,.04]],5,null,12);
 at(x-.2,6.3,.3,()=>{book(.2,.27,.04,2);at(0,0,.3,()=>book(.19,.25,.035,1),.04)},2.38);at(x-.2,5.1,1.5,()=>book(.2,.28,.05,0),2.38);
 framed('x',x,-1,4.4,2.98,.52,.64,T(A.port[0]));framed('x',x,-1,5.7,2.98,.9,.55,T(A.land));framed('x',x,-1,7.0,2.98,.52,.64,T(A.port[1]));
 framed('x',x,-1,1.9,2.2,1.5,1.0,T(A.cork),13,.045);framed('x',x,-1,9.2,2.2,1.0,.6,T(A.map),13,.04);
 // the globe on its turned stand, in a brass meridian
 const gx=3.25,gy=9.3;lathe(gx,gy,[[0,0],[0,.22],[.03,.22],[.05,.06],[.1,.04],[.45,.03],[.56,.05],[.6,.03],[.7,.025],[.76,.02]],13,null,12);
 for(let i=0;i<24;i++){const a0=i/24*2*PI,a1=(i+1)/24*2*PI;rod([gx,gy+.212*cos(a0),.99+.212*sin(a0)],[gx,gy+.212*cos(a1),.99+.212*sin(a1)],.008,5,null,5)}
 ball([gx,gy,.99],.195,8,T(A.map),1,12,22)}

// ---------- the back wall: the door, coats and bags on the hooks, pictures over them ----------
{const B=onWall('y',0,1,DOORX);
 B(0,.045,-DOORW-.1,-DOORW,0,DOORH+.1,13);B(0,.045,DOORW,DOORW+.1,0,DOORH+.1,13);B(0,.045,-DOORW,DOORW,DOORH,DOORH+.1,13);B(.0,.06,-DOORW-.12,DOORW+.12,DOORH+.1,DOORH+.14,13);
 // the door stands open against the room, its number toward us
 const hx=DOORX+DOORW;box(hx-.045,.01,.01,hx-.005,.9,2.13,13);px(hx-.046,-1,.03,.88,.03,2.11,44);px(hx-.004,1,.03,.88,.03,2.11,44);for(const s of [-.07,.02])ball([hx+s,.82,1.02],.028,5);
 px(hx-.048,-1,.33,.57,1.5,1.608,8,T(A.room));
 const hooks=[[-3.45,'c',0],[-2.95,'s',10],[-2.45,'c',0],[-1.95,'l',4],[-1.45,'c',3],[-.95,'s',13],[-.45,'c',0],[.05,0],[.55,'f',1],[1.05,'c',0],[1.55,0]];
 for(const [x,kind,ci] of hooks){const y=.04,U=C(ci||0);box(x-.03,y-.01,1.52,x+.03,y,1.6,5);box(x-.008,y,1.55,x+.008,y+.07,1.565,5);ball([x,y+.075,1.57],.013,5);
  if(kind==='c'||kind==='l'){const len=kind==='l'?.98:.74,w=kind==='l'?.42:.38,zs=1.43,zb=1.56-len,f=y+.15;
   ball([x,y+.085,zs-.03],[w*.5,.062,.13],45,U,0,6,12);frust(x,y+.08,zs+.05,1.56,.2,.08,.1,.05,45,U);frust(x,y+.085,zs-.3,zs-.02,w*.9,.125,w*.84,.11,45,U);frust(x,y+.09,zb,zs-.3,w*(.96+.08*rnd()),.15,w*.9,.125,45,U);
   for(const s of [-1,1]){const lean=.02+.03*rnd();rod([x+s*(w*.44),y+.085,zs-.05],[x+s*(w*.47+lean),y+.095,zs-.6],.052,45,U,8,.042);ball([x+s*(w*.47+lean),y+.095,zs-.6],[.042,.042,.02],45,U,0,4,8)}
   quad([x-.06,f,zs-.02],[x+.06,f,zs-.02],[x+.005,f,zs-.3],[x-.005,f,zs-.3],35,C(ci===0?15:ci===4?10:11));box(x-.003,f,zb+.01,x+.003,f+.003,zs-.3,35,C(11));
   frust(x,y+.1,zs+.09,zs+.13,.17,.09,.14,.07,45,U);
   if(ci===0){box(x+.07,f,1.15,x+.115,f+.004,1.2,36,C(8));for(const z of [1.0,.92])ball([x-.022,f+.003,z],.008,5,null,0,4,6)}}
  if(kind==='s'){box(x-.012,y+.05,1.12,x+.012,y+.07,1.56,34,C(15));frust(x,y+.1,.78,1.12,.36,.14,.34,.11,34,U);box(x-.185,y+.165,.94,x+.185,y+.178,1.12,34,U);for(const s of [-1,1])box(x+s*.1-.012,y+.178,.9,x+s*.1+.012,y+.184,1.0,5)}
  if(kind==='f'){box(x-.05,y+.06,.75,x+.03,y+.075,1.56,34,U);box(x-.02,y+.075,.9,x+.06,y+.09,1.56,34,U);for(const z of [.78,.94])box(x-.05,y+.076,z,x+.06,y+.092,z+.03,34,C(8))}}
 // an umbrella stand in the corner
 at(-3.62,.36,0,()=>{lathe(0,0,[[0,0],[0,.13],[.52,.14],[.52,.13],[.03,.12]],5,null,12);for(const [dx,dy,ci] of [[.05,.02,11],[-.04,.05,0],[.0,-.05,1]]){rod([dx*.5,dy*.5,.04],[dx*1.6,dy*1.6,.86],.022,34,C(ci),6,.014);rod([dx*1.6,dy*1.6,.86],[dx*1.9,dy*1.9,.98],.011,13,null,5);ball([dx*1.9,dy*1.9,.99],.018,13,null,0,5,7)}});
 framed('y',0,1,-1.0,2.42,1.7,1.04,T(A.land),5,.07);framed('y',0,1,-2.95,2.35,.62,.52,T(A.photo),13,.04);framed('y',0,1,.85,2.35,.62,.52,T(A.photo),13,.04);framed('y',0,1,1.7,2.35,.44,.55,T(A.port[2]))}
// ---------- the corridor outside: enough of it to see through the doorway ----------
{const y0=-2.4,ya=-.2,xa=-3.5,xb=8,d0=DOORX-DOORW,d1=DOORX+DOORW;
 pz(0,xa,y0,xb,0,2);pz(.004,xa,-1.95,xb,-.65,14);pz(3.3,xa,y0,xb,ya,7);py(y0,1,xa,xb,0,3.3,0);box(xa,y0,0,xb,y0+.03,1.0,1);box(xa,y0,0,xb,y0+.055,.14,13);box(xa,y0,1.0,xb,y0+.06,1.07,13);
 px(xa,1,y0,ya,0,3.3,29);px(xb,-1,y0,ya,0,3.3,29);py(ya,-1,xa,d0,0,3.3,0);py(ya,-1,d1,xb,0,3.3,0);py(ya,-1,d0,d1,DOORH,3.3,0);
 px(d0,1,ya,0,0,DOORH,13);px(d1,-1,ya,0,0,DOORH,13);pz(DOORH,d0,ya,d1,0,13);pz(.003,d0,ya,d1,.02,13);
 sconce('y',y0,1,DOORX+.85);sconce('y',y0,1,DOORX-3.6,0);framed('y',y0,1,DOORX-.35,1.78,.9,.62,T(A.land));framed('y',y0,1,DOORX-1.7,1.8,.5,.62,T(A.port[1]));framed('y',y0,1,DOORX+2.3,1.8,.62,.52,T(A.photo),13,.04)}

// ---------- light ----------
// the lamp on her desk, and the warm light the sunlit floor throws back up
lamp([TD[0]-.62,TD[1]+.01,.99],.5,[1,.9,.6],{p:[TD[0]-.62,TD[1]+.01,1.09],r:.32,c:[.16,.42,.1]},0);
for(const y of [3.9,6.2,8.4])lamp([-.5,y,.3],.75,[1,.72,.42],null,0);
// a haze of brightness in front of each window
for(const c of WINS)glows.push({p:[-RX+.3,c,2.3],r:1.5,c:[.2,.18,.14]});
// dust in the beams
const motes=[];while(motes.length<170){const p=[-3.7+6.6*rnd(),.6+9.2*rnd(),.25+2.6*rnd()];if(inBeam(...p))motes.push({p,f:rnd(),s:.006+.008*rnd()})}
// everything the shaders need to know about the day
const LIGHT={sunD:SUN,sunC:[3.6,2.75,1.65],ambC:[.2,.185,.17],skyC:[.36,.39,.44],SW:[XG,WINS[0],PITCH,WH],SZ:[WZ0,WZ1,WINS.length,.022],WB:[COLS,ROWS,BAR,.04],fogC:[.62,.56,.45,.009],RM:[-RX,0,RX,RY]},EXPO=1.5;
const BLv=new Float32Array(8);BLv.set(BLIND);const OB0v=new Float32Array(occ.flatMap(o=>o.slice(0,4))),OB1v=new Float32Array(occ.flatMap(o=>o.slice(4,8)));
// hooks for whoever stages the dialogue: where the speakers sit and stand
window.SCENE={name:'classroom',spots:{eliDesk:[COLX[ELI[0]],ROWY[ELI[1]]],eliSeat:[...SEAT],veraDesk:[COLX[VERA[0]],ROWY[VERA[1]]],veraSeat:[COLX[VERA[0]],ROWY[VERA[1]]+SEATY],charlieDesk:[COLX[0],ROWY[0]],julianDesk:[COLX[1],ROWY[1]],dariusDesk:[COLX[0],ROWY[2]],
 door:[DOORX,.3],board:[.9,9.25],teacherDesk:[...TD],sinclair:[.9,9.25]}};
const hallCount=G.length/9,hallVao=gl.createVertexArray();gl.bindVertexArray(hallVao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(G),gl.STATIC_DRAW);
[[0,3,0],[1,3,12],[2,2,24],[3,1,32]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,36,o)});

// ---------- shaders ----------
// Shared by walls and people: the point lights, the sun through one row of windows (wall of constant x), the shadows of furniture, daylight from the sky, shafts in the air, and the grade.
const LIGHTS=`uniform vec4 L[NL];uniform vec3 LC[NL];uniform vec3 sunD,sunC,ambC,skyC,chars[NC];uniform vec4 SW,SZ,WB,fogC,RM,OB0[NO],OB1[NO],eveC;uniform float BL[8],expo;
vec3 lights(vec3 w,vec3 N,vec3 V,float sh,out vec3 sp){vec3 d=vec3(0.);sp=vec3(0.);
 for(int i=0;i<NL;i++){vec3 l=L[i].xyz-w;float r2=dot(l,l);l*=inversesqrt(r2);float a=L[i].w/(1.+r2*.5);d+=LC[i]*a*max(dot(N,l)*.78+.22,0.);sp+=LC[i]*a*pow(max(dot(N,normalize(l+V)),0.),sh);}return d;}
// glazing bars: q is measured from the corner of the glass, b is the blur; 1 in a pane, 0 behind a bar
float bars(vec2 q,float b){vec2 s=vec2(2.*SW.w/WB.x,(SZ.y-SZ.x)/WB.y),e=(.5-abs(fract(q/s)-.5))*s;return smoothstep(WB.z-b,WB.z+b,e.x)*smoothstep(WB.z-b,WB.z+b,e.y);}
// how open the window wall is at (y,z) in the plane of the glass: 1 in a pane, 0 on wall, frame, bar or blind
float wins(vec2 p,float b){float i=floor((p.x-SW.y)/SW.z+.5);if(i<0.||i>=SZ.z)return 0.;float y=p.x-SW.y-i*SW.z,top=min(BL[int(i)],SZ.y-WB.w);
 return (1.-smoothstep(SW.w-WB.w-b,SW.w-WB.w+b,abs(y)))*smoothstep(SZ.x+WB.w-b,SZ.x+WB.w+b,p.y)*(1.-smoothstep(top-b,top+b,p.y))*bars(vec2(y+SW.w,p.y-SZ.x),b);}
float sunAt(vec3 w){if(w.y<RM.y-.1)return 0.;float t=(SW.x-w.x)/sunD.x;if(t<0.)return 0.;vec3 h=w+sunD*t;return wins(h.yz,.004+t*.0065);}
float shade(vec3 w){float s=1.;for(int i=0;i<NO;i++){vec3 a=(OB0[i].xyz-w)/sunD,c=(OB1[i].xyz-w)/sunD,lo=min(a,c),hi=max(a,c);float tn=max(max(lo.x,lo.y),max(lo.z,.012)),tf=min(min(hi.x,hi.y),hi.z);s*=1.-smoothstep(0.,.035,tf-tn);}return s;}
#ifdef PEOPLE_SHADE
float pshade(vec3 w){float s=1.;for(int i=0;i<NC;i++){vec3 r=vec3(.22,.22,chars[i].z),p=(w-vec3(chars[i].xy,chars[i].z))/r,d=sunD/r;float a=dot(d,d),b=dot(p,d),c=dot(p,p)-1.,q=b*b/a-c;if(q>0.&&(b<0.||c<0.))s*=1.-.85*smoothstep(0.,.45,q);}return s;}
#endif
vec3 amb(vec3 w,vec3 N){float s=clamp(1.-(w.x-SW.x)/11.,0.,1.),q=smoothstep(RM.y-1.,RM.y+.4,w.y);return ambC*(.72+.28*N.z)*(.45+.55*q)+skyC*(.5+.5*dot(N,vec3(-.94,0.,.34)))*(.38+.62*s*s)*q;}
// light in the dusty air: each window throws a slanted prism of sun, and in coordinates sheared along the sun a view ray crosses it between two slabs, so the lit length is exact
vec3 shaft(vec3 e,vec3 w){vec2 kk=sunD.yz/sunD.x;vec3 d=w-e;vec2 h0=e.yz-kk*(e.x-SW.x),hd=d.yz-kk*d.x;hd=mix(hd,vec2(1e-5),lessThan(abs(hd),vec2(1e-5)));float acc=0.;
 for(int i=0;i<8;i++){if(float(i)>=SZ.z)break;float c=SW.y+float(i)*SW.z;vec2 lo=vec2(c-SW.w+WB.w,SZ.x+WB.w),hi=vec2(c+SW.w-WB.w,min(BL[i],SZ.y-WB.w)),a=(lo-h0)/hd,b=(hi-h0)/hd,tn=min(a,b),tf=max(a,b);acc+=max(min(min(tf.x,tf.y),1.)-max(max(tn.x,tn.y),0.),0.);}
 return sunC*acc*length(d)*SZ.w;}
vec3 grade(vec3 c,vec3 w,vec3 eye){float f=1.-exp(-length(eye-w)*fogC.w);c=mix(c,fogC.rgb,f);c=1.-exp(-c*expo);return pow(c,vec3(.95));}`;
const hallPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec2 c;layout(location=3) in float d;
uniform mat4 vp;invariant gl_Position;out vec3 w,n;out vec2 uv;flat out int k;void main(){w=a;n=b;uv=c;k=int(d+.5);gl_Position=vp*vec4(a,1.);}`,`
#define PEOPLE_SHADE
in vec3 w,n;in vec2 uv;flat in int k;uniform vec3 eye;uniform sampler2D decor;uniform float tm,RH;out vec4 frag;
${LIGHTS}
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return .5*vn(p)+.25*vn(p*2.1)+.125*vn(p*4.3)+.0625*vn(p*8.7);}
vec3 wood(vec2 p,vec3 c){float g=fbm(vec2(p.x*2.,p.y*36.));return c*(.6+.55*g+.09*sin(p.y*95.+g*9.));}
float panel(vec2 q,vec2 s){vec2 d=min(q-.075,s-.075-q);float e=min(d.x,d.y),bev=smoothstep(0.,.045,e);
 float tilt=d.x<d.y?(q.x<s.x*.5?.9:-.9):(q.y<s.y*.5?-1.:1.);return (1.-.55*smoothstep(.011,0.,abs(e)))*(1.+.17*step(0.,e)*(1.-bev)*tilt+.05*bev);}
// flat colours for cloth, paint and enamel, picked by uv.x
const vec3 PAL[16]=vec3[16](vec3(.04,.06,.14),vec3(.33,.05,.07),vec3(.05,.17,.11),vec3(.085,.085,.095),vec3(.58,.43,.24),vec3(.84,.79,.66),vec3(.9,.89,.85),vec3(.66,.07,.05),
 vec3(.72,.54,.17),vec3(.66,.64,.57),vec3(.40,.23,.11),vec3(.025,.025,.03),vec3(.22,.32,.46),vec3(.27,.29,.15),vec3(.95,.95,.9),vec3(.22,.08,.055));
// one rank of redwoods seen in silhouette: p is along the rank and up, sp the spacing, H and Hv the height of the tops
float trees(vec2 p,float sp,float H,float Hv,float sd){float m=0.,i0=floor(p.x/sp);for(float j=-1.;j<=1.;j++){float i=i0+j,top=H+Hv*h(vec2(i,sd)),xc=(i+.25+.5*h(vec2(i,sd+3.)))*sp,dz=top-p.y;
  if(dz>0.){float tier=fract(dz*.62+h(vec2(i,sd+5.))),wd=(dz*.17+.1)*(.6+.4*tier)+.3*vn(vec2(p.y*3.1+i*7.,sd))-.15;m=max(m,1.-smoothstep(wd-.16,wd,abs(p.x-xc)));}}return m;}
// what is outside the glass, by the direction of the ray. Room 12 is on Main's third floor (../docs/CAMPUS.md "The teaching floor"), so it looks down over the
// quad at North Hall's front: the lawns and the armillary below, the quad's redwoods, the chapel gable and the north range to the right, the south range to the
// left, and the redwood forest standing over the roofs, ranks fading into the haze, a far ridge. Worked in campus metres: campus = classroom + (26.26, 7, 8.1)
const vec3 QTREE[3]=vec3[3](vec3(-11.,10.6,23.),vec3(11.6,-9.8,20.),vec3(11.2,10.8,15.));
// a rank of redwoods side on: p is along the rank and up from the ground; trunk to the top, a narrow ragged crown from about half way. tr is how much is trunk
float rwRank(vec2 p,float sp,float H,float Hv,float sd,out float tr){float m=0.;tr=0.;float i0=floor(p.x/sp);
 for(float j=-1.;j<=1.;j++){float i=i0+j,a=h(vec2(i,sd)),top=H+Hv*a,xc=(i+.2+.6*h(vec2(i,sd+3.)))*sp,dx=abs(p.x-xc),u=p.y/top;if(u>1.||p.y<0.)continue;
  float tw=(.55+.45*a)*(1.-.8*u)+.12,cb=.40+.14*h(vec2(i,sd+7.)),v=(u-cb)/(1.-cb),cw=-1.;
  if(v>0.){float tier=.5+.5*sin(p.y*.42+h(vec2(i,sd+5.))*6.3);cw=(3.6*pow(1.-v,.75)+.35)*(.85+.25*tier)*(.8+.4*a)+1.3*(vn(vec2(p.y*.9+i*7.,sd))-.5)+.6*(vn(vec2(p.y*3.1+i*3.,sd+2.))-.5);}
  float f=1.-smoothstep(cw-.35,cw,dx),t_=1.-smoothstep(tw-.06,tw,dx);m=max(m,max(f,t_));tr=max(tr,t_*(1.-.85*f));}return m;}
// a stone-framed window of lights: q along the wall and up; 0 wall, 1 glass, 2 stone
float swin(vec2 q,float c,float z0,float w,float hh){vec2 d=vec2(abs(q.x-c)-w*.5,max(z0-q.y,q.y-z0-hh));float e=max(d.x,d.y);if(e>.15)return 0.;if(e>0.)return 2.;
 float n=max(1.,floor(w/.6+.5)),f=fract((q.x-c+w*.5)/w*n);return min(f,1.-f)*w/n<.045||abs(q.y-z0-hh*.62)<.04?2.:1.;}
vec3 brickC(vec2 q){return vec3(.15,.062,.046)*(.78+.42*fbm(q*vec2(.9,1.7)))*(1.-.25*smoothstep(1.2,0.,q.y));}
vec3 outside(vec3 o,vec3 r){vec3 O=o+vec3(26.26,7.,8.1);float rx=min(r.x,-1e-3),sd=max(dot(r,sunD),0.);bool morn=sunD.x>0.;
 // daylight: blue sky over the haze; in the afternoon the sun is low ahead (glare), in the morning it is behind the building and the quad is lit
 vec3 c=mix(morn?vec3(1.15,1.18,1.2):vec3(1.55,1.42,1.14),morn?vec3(.42,.62,1.05):vec3(.6,.78,1.15),smoothstep(-.05,.55,r.z));c+=vec3(1.9,1.4,.8)*pow(sd,14.)+vec3(5.)*pow(sd,500.);
 vec3 hz=morn?vec3(.86,.92,1.0):vec3(1.25,1.15,.95),AMB=morn?vec3(1.05,1.12,1.25):vec3(1.15,1.08,.98),SUNC=morn?vec3(2.9,2.45,1.85):vec3(2.6,2.0,1.3);
 {float t=(-560.-O.x)/rx;vec2 p=O.yz+r.yz*t;float rid=28.+55.*fbm(vec2(p.x*.003,3.));c=mix(c,hz*vec3(.62,.70,.76),.85*(1.-smoothstep(rid-4.,rid+4.,p.y)));}
 for(int i=0;i<3;i++){float X=i==0?-135.:i==1?-80.:-46.,t=(X-O.x)/rx,tr;vec2 p=O.yz+r.yz*t;float m=rwRank(p,i==0?5.5:i==1?7.:9.,i==2?44.:50.,i==0?24.:20.,float(i)*3.+1.,tr);
  vec3 fol=vec3(.055,.10,.075)*(.7+.6*vn(p*vec2(.7,1.2)+float(i)*9.)),bark=vec3(.30,.13,.08)*(.8+.4*vn(vec2(p.x*3.,p.y*.2)));
  vec3 col=mix(fol,bark,tr)*(AMB+SUNC*(morn?.35:.06))+vec3(.4,.28,.1)*pow(sd,5.)*(1.-tr);col=mix(col,hz*vec3(.66,.74,.78),1.-exp(-t*.0062));c=mix(c,col,m);}
 // the ranges: nearest hit wins. alb is the colour by daylight, nf the face's normal, gl 1 where it is glass
 float tb=1e9,gl=0.;vec3 alb=vec3(0.),nf=vec3(0.,0.,1.);
 {float t=(-22.-O.x)/rx;vec3 p=O+r*t;float Y=p.y,z=p.z,top=11.4+(fract(Y/1.4)<.5?.75:.3);top=max(top,11.4+5.6*(1.-abs(Y)/2.8));top=max(top,11.4+4.6*(1.-abs(abs(Y)-13.3)/2.3));
  if(t>0.&&abs(Y)<20.&&z>0.&&z<top){tb=t;nf=vec3(1.,0.,0.);vec2 q=vec2(Y,z);alb=brickC(q);float w=0.;
   for(int b=0;b<4;b++){float c0=b==0?4.7:b==1?9.:b==2?13.3:17.6;for(int f=0;f<3;f++){float z0=f==0?1.05:f==1?4.5:8.,hh=f==2?1.9:1.95;w=max(w,swin(vec2(abs(Y),z),c0,z0,1.9,hh));}}
   w=max(w,swin(q,0.,5.5,2.5,2.1));w=max(w,swin(q,0.,8.9,1.9,1.9));
   float bu=min(min(abs(abs(Y)-19.5),abs(abs(Y)-15.45)),min(abs(abs(Y)-11.15),abs(abs(Y)-6.85)));if(bu<.31&&z<9.9)w=2.;
   if(abs(z-3.83)<.08||abs(z-7.38)<.08||z<.62||z>11.4&&z<11.6)w=max(w,2.);
   if(abs(Y)<2.25&&z<4.5){w=2.;if(abs(Y)<1.1&&z<2.+1.1*sqrt(max(0.,1.-Y*Y/1.21))+1.)w=3.;}
   if(w>2.5)alb=vec3(.035,.025,.02);else if(w>1.5)alb=vec3(.34,.31,.25)*(.8+.3*fbm(q*3.));else if(w>.5)gl=1.;}}
 if(tb>1e8){for(int i=0;i<2;i++){float t=(-28.-O.x)/rx;vec3 p=O+r*t;float cy=i==0?-8.7:7.6;if(t>0.&&abs(p.y-cy)<1.05&&p.z>16.4&&p.z<19.2){tb=t;nf=vec3(1.,0.,0.);alb=p.z>18.9?vec3(.45,.39,.28):brickC(p.yz*2.);}}}
 if(tb>1e8){float dn=r.z+.832*rx,t=(11.9+(-22.-O.x)*.832-O.z)/dn;vec3 p=O+r*t;if(t>0.&&p.x<-22.&&p.x>-28.25&&abs(p.y)<20.){tb=t;nf=normalize(vec3(.832,0.,1.));alb=vec3(.115,.133,.162)*(.8+.35*vn(vec2(p.y*4.,p.x*5.)));}}
 if(r.y>0.){float t=(20.-O.y)/r.y;vec3 p=O+r*t;float X=p.x,z=p.z,ch=X>8.8?1.:0.,top=ch>.5?11.6+8.2*max(0.,1.-abs(X-15.4)/6.6):11.+(fract(X/1.4)<.5?.7:.3);
  if(t>0.&&t<tb&&X>-22.&&X<22.&&z>0.&&z<top){tb=t;nf=vec3(0.,-1.,0.);vec2 q=vec2(X,z);alb=brickC(q);float w=0.;
   if(ch<.5){float a=mod(X+22.,4.4)-2.2;if(z<4.4&&abs(a)<1.6&&z<3.+sqrt(max(0.,2.56-a*a))*.9)w=3.;else if(abs(a)<.35&&z<5.)w=2.;w=max(w,swin(vec2(a,z),0.,6.3,2.2,3.));}
   else{float rr=length(q-vec2(15.4,10.9));if(rr<2.1)w=rr>1.95?2.:4.;else if(rr<2.4)w=2.;if(abs(abs(X-15.4)-6.)<.6)w=2.;}
   if(w>3.5){gl=1.;alb=vec3(0.);}else if(w>2.5)alb=vec3(.03,.025,.02);else if(w>1.5)alb=vec3(.34,.31,.25)*(.8+.3*fbm(q*3.));else if(w>.5)gl=1.;}
  if(tb>1e8||t>tb){float dn=r.z-.74*r.y,t2=(11.4-.74*20.-O.z+.74*O.y)/dn;vec3 p2=O+r*t2;if(t2>0.&&t2<tb&&p2.y>20.&&p2.y<26.5&&p2.x>-22.&&p2.x<8.8){tb=t2;nf=normalize(vec3(0.,-.74,1.));alb=vec3(.115,.133,.162)*(.8+.35*vn(p2.xy*4.));}}}
 if(r.y<0.){float t=(-20.-O.y)/r.y;vec3 p=O+r*t;float X=p.x,z=p.z,top=abs(X)<5.2?12.2+(abs(abs(X)-4.6)<.7?4.6:0.):7.9+(fract(X/1.4)<.5?.6:.25);
  if(t>0.&&t<tb&&abs(X)<22.&&z>0.&&z<top){tb=t;nf=vec3(0.,1.,0.);vec2 q=vec2(X,z);alb=brickC(q);float w=0.;
   if(abs(X)<2.&&z<2.5+2.*sqrt(max(0.,1.-X*X/4.)))w=3.;else if(abs(X)>5.2){float a=mod(abs(X)-5.2,4.2)-2.1;w=max(swin(vec2(a,z),0.,1.1,1.6,1.8),swin(vec2(a,z),0.,4.6,1.6,1.8));}else w=swin(q,0.,7.,2.,2.2);
   if(w>2.5)alb=vec3(.03,.025,.02);else if(w>1.5)alb=vec3(.34,.31,.25)*(.8+.3*fbm(q*3.));else if(w>.5)gl=1.;}}
 // the quad's own redwoods, in front of everything
 float tt=1e9,ttr=0.;vec3 tn=vec3(0.);
 for(int i=0;i<3;i++){vec3 T=QTREE[i];vec2 rxy=r.xy;float L=dot(rxy,rxy),t=dot(T.xy-O.xy,rxy)/L;if(t<0.||t>tb)continue;vec2 d=O.xy+rxy*t-T.xy;float dp=length(d),z=O.z+r.z*t,u=z/T.z;if(u<0.||u>1.)continue;
  float cw=u>.28?(.15*T.z+.8)*pow(1.-(u-.28)/.72,.75)*(.75+.45*smoothstep(.2,.8,fract(z*.35+float(i))))+.9*(vn(vec2(z*1.3,float(i)*5.+atan(d.y,d.x)))-.5):-1.,tw=.12+T.z*.022*(1.-.7*u);
  if(dp<max(cw,tw)&&t<tt){tt=t;ttr=dp<tw&&dp>cw*.85?1.:0.;tn=normalize(vec3(d,.4));}}
 vec3 I;
 if(tt<1e8){vec3 fol=vec3(.05,.085,.062)*(.7+.6*vn(vec2(tt,r.z*40.))),bark=vec3(.30,.13,.08);float l=max(dot(tn,sunD),0.);vec3 col=mix(fol,bark,ttr)*(AMB*.8+SUNC*l*(morn?1.:.5));c=mix(col,hz,1.-exp(-tt*.004));}
 else if(tb<1e8){float l=max(dot(nf,sunD),0.);vec3 col=gl>.5?mix(vec3(.05,.055,.07),c,.18)+vec3(.04)*l:alb*(AMB*.75+SUNC*l);c=mix(col,hz,1.-exp(-tb*.004));}
 else if(r.z<0.){float t=-O.z/r.z;vec2 g=O.xy+r.xy*t;vec2 q=abs(g);float rr=length(q),lw=min(min(q.x-2.4,18.2-q.x),min(q.y-2.4,16.4-q.y));lw=min(lw,rr-5.5);
  vec3 a;if(lw>.16){a=vec3(.085,.13,.045)*(.75+.5*fbm(g*1.3))*(.92+.16*step(.5,fract(g.x/2.2)));}else a=vec3(.36,.34,.30)*(.75+.4*fbm(g*2.));
  bool hd=(q.y>2.75&&q.y<3.4&&(q.x>6.9&&q.x<11.8||q.x>14.2&&q.x<17.4))||(q.x>2.75&&q.x<3.4&&(q.y>6.9&&q.y<10.6||q.y>13.&&q.y<15.4));if(hd)a=vec3(.05,.10,.04);
  if(rr<.6)a=vec3(.12,.09,.05);else if(rr<2.1&&rr>.6)a=vec3(.42,.39,.33);if(q.y>20.||q.x>22.)a=vec3(.30,.28,.25);
  float sh=1.;if(!morn){float zw=(g.x+22.)*sunD.z/max(-sunD.x,.05);if(zw<11.4)sh=0.;}else{float zw=(22.-g.x)*sunD.z/max(sunD.x,.05);if(zw<13.)sh=0.;}
  for(int i=0;i<3;i++){vec2 sp=QTREE[i].xy+sunD.xy/max(sunD.z,.2)*QTREE[i].z*.55;sh*=1.-.75*smoothstep(QTREE[i].z*.2,QTREE[i].z*.1,length(g-sp));}
  c=mix(a*(AMB*.8+SUNC*sunD.z*sh),hz,1.-exp(-t*.004));}
 return c;}
void main(){
 vec3 V=normalize(eye-w),N=normalize(n);if(dot(V,N)<0.)N=-N;
 float al=abs(N.x)>.5?w.y:w.x;vec3 base=vec3(.5);float gloss=0.,sh=24.,rf=0.,rr=.03;vec3 emit=vec3(0.);
 if(k==0){float st=smoothstep(.46,.5,abs(fract(al/.16)-.5));base=mix(vec3(.80,.74,.58),vec3(.74,.69,.52),st)*(.93+.1*fbm(vec2(al,w.z)*3.));}
 else if(k==1){vec2 q=vec2(mod(al,.8),w.z-.16);base=wood(vec2(w.z,al),vec3(.40,.215,.105))*(w.z>.16?panel(q,vec2(.8,.84)):1.);gloss=.22;sh=40.;}
 else if(k==2||k==15){float id=floor(w.x/.115),o=h(vec2(id,3.))*3.,sg=floor((w.y+o)/1.3);float e=min(fract(w.x/.115),1.-fract(w.x/.115))*.115,e2=min(fract((w.y+o)/1.3),1.-fract((w.y+o)/1.3))*1.3;
  base=wood(vec2(w.y+id*7.3,w.x),vec3(.43,.26,.135))*(.78+.4*h(vec2(id,sg)))*(.55+.45*smoothstep(0.,.004,min(e,e2)))*(.86+.28*fbm(w.xy*.9));gloss=.5;sh=70.;rf=.55;rr=.03;if(k==15)emit=vec3(1.,.66,.30)*.42*pow(uv.y,1.6)*smoothstep(0.,.3,uv.x)*smoothstep(1.,.7,uv.x);}
 else if(k==3){float x=abs(w.x);vec2 q=fract(w.xy/.26)-.5;float dm=abs(q.x)+abs(q.y);base=vec3(.045,.07,.16)*(.8+.4*vn(w.xy*90.))*(1.+.55*smoothstep(.34,.3,dm));
  base=mix(base,vec3(.55,.40,.14),smoothstep(.02,.012,abs(x-.64))+smoothstep(.008,.004,abs(x-.70))+.6*smoothstep(.05,.04,dm));base=mix(base,vec3(.30,.05,.07),smoothstep(.02,.015,abs(x-.745)));}
 else if(k==4||k==44){vec2 s=vec2(.46,.693),q=mod(vec2(uv.x*.92,(1.-uv.y)*2.08),s);base=(k==4?vec3(.055,.15,.105)*(.9+.2*fbm(vec2(uv.y*3.,uv.x*30.))):wood(vec2(w.z,al),vec3(.36,.19,.09)))*panel(q,s);gloss=.3;sh=50.;}
 else if(k==5){base=vec3(.62,.44,.16);gloss=1.1;sh=30.;}
 else if(k==6){emit=vec3(1.,.74,.40)*(1.5+.4*sin(w.z*40.));base=vec3(0.);}
 else if(k==7){base=vec3(.80,.77,.70)*(.95+.07*fbm(w.xy*2.));}
 else if(k==8){base=texture(decor,uv).rgb;gloss=.08;}
 else if(k==10){base=vec3(.11,.10,.10)*(.6+.4*smoothstep(.2,.5,abs(fract(w.x/.07)-.5)*2.));gloss=.35;}
 else if(k==11){emit=texture(decor,uv).rgb*1.5;base=vec3(0.);}
 else if(k==13){base=wood(abs(N.z)>.5?w.xy:vec2(w.z,al),vec3(.33,.17,.085));gloss=.22;sh=40.;rf=.12;rr=.06;}
 else if(k==14){base=vec3(.05,.08,.19)*(.8+.4*vn(w.xy*60.));gloss=.12;}
 else if(k==16){base=vec3(.82,.79,.72);}
 else if(k==17||k==18){vec2 g=abs(fract(vec2(uv.x*3.,uv.y))-.5);float bar=step(.45,g.x);vec3 gls=k==18?vec3(1.,.72,.36)*(.55+.25*vn(uv*vec2(5.,2.))):vec3(.03,.035,.05);emit=mix(gls,vec3(.05,.03,.02),bar);base=vec3(0.);gloss=k==17?.5:0.;}
 else if(k==20){vec2 q=abs(N.z)>.5?w.xy:vec2(al,w.z);vec2 g=q/.17;g.x+=.5*floor(g.y);float tuft=smoothstep(0.,.22,length(fract(g)-.5));base=vec3(.21,.05,.045)*(.55+.45*tuft)*(.85+.3*fbm(q*9.));gloss=.55;sh=28.;}
 else if(k==21){base=vec3(.66,.63,.58)*(.8+.3*fbm(vec2(al,w.z)*5.+w.xy*3.));gloss=.25;sh=50.;}
 else if(k==23){float r=floor(w.z/.37),fz=fract(w.z/.37),x=al*24.+h(vec2(r,1.))*9.,id=floor(x),fx=fract(x),hh=.6+.3*h(vec2(id,r)),pick=h(vec2(id,r+7.));
  vec3 c=pick<.3?vec3(.06,.09,.2):pick<.55?vec3(.3,.05,.06):pick<.75?vec3(.07,.18,.11):pick<.9?vec3(.5,.38,.2):vec3(.08,.07,.07);
  base=c*(.65+.35*smoothstep(0.,.14,fx)*smoothstep(1.,.86,fx));base=mix(base,vec3(.7,.55,.2),step(.5,h(vec2(id,r+3.)))*smoothstep(.02,.008,abs(fz-.08-hh*.6)));
  if(fz>.08+hh)base=vec3(.03,.02,.015);if(fz<.08)base=wood(vec2(w.z,al),vec3(.37,.20,.10));gloss=.15;}
 else if(k==24){float row=floor(w.z/.42);vec2 q=fract(vec2(al/.3+.5*row,w.z/.42))-.5;float dm=abs(q.x)*1.4+abs(q.y);base=vec3(.06,.15,.105)*(.9+.12*fbm(vec2(al,w.z)*4.))*(1.+.28*smoothstep(.34,.3,dm)-.18*smoothstep(.12,.1,dm));}
 else if(k==28){float f=sin(al*42.+2.*sin(w.z*1.3));base=vec3(.30,.045,.06)*(.45+.4*f*f+.15*fbm(vec2(al*3.,w.z)));base=mix(base,vec3(.6,.45,.16),step(w.z,.2)*step(.15,w.z));gloss=.12;}
 else if(k==29){base=vec3(.025,.02,.02);}
 // 31 tall oak panelling in two tiers
 else if(k==31){float x=mod(al,.64);base=wood(vec2(w.z,al),vec3(.30,.15,.07))*(w.z<.16?1.:w.z<1.06?panel(vec2(x,w.z-.16),vec2(.64,.9)):panel(vec2(x,w.z-1.06),vec2(.64,.44)));gloss=.25;sh=40.;rf=.1;rr=.07;}
 // 32 old plaster
 else if(k==32){base=vec3(.80,.75,.62)*(.9+.15*fbm(vec2(al,w.z)*1.7));}
 // 33 honey oak of the desks, a little scuffed
 else if(k==33){vec2 q=abs(N.z)>.5?w.xy:vec2(al,w.z);float g=fbm(vec2(q.x*3.,q.y*44.));base=vec3(.60,.38,.18)*(.76+.34*g+.05*sin(q.y*120.+g*8.))*(.92+.14*fbm(q*5.));gloss=.4;sh=60.;rf=.5;rr=.025;}
 // 34 cloth, 35 matt paint or paper, 36 enamel or glaze
 else if(k==34){vec2 q=abs(N.z)>.5?w.xy:vec2(al,w.z);base=PAL[int(uv.x*16.)]*(.82+.3*vn(q*vec2(260.,180.))*vn(q*40.)+.1*fbm(q*7.));gloss=.05;}
 else if(k==45){float f=sin(al*52.+2.6*sin(w.z*2.1+al*3.));base=PAL[int(uv.x*16.)]*(.6+.4*f*f)*(.9+.2*vn(vec2(al,w.z)*130.));gloss=.05;}
 else if(k==35){base=PAL[int(uv.x*16.)];}
 else if(k==36){base=PAL[int(uv.x*16.)];gloss=.9;sh=50.;rf=.35;rr=.08;}
 // 37 the view through old glass
 else if(k==37){vec3 r=normalize(w-eye);r.yz+=(vec2(vn(w.yz*8.),vn(w.yz*8.+7.))-.5)*.02;emit=outside(eye,normalize(r))*(.96+.04*vn(w.yz*3.))+vec3(.05,.045,.03)*smoothstep(.5,.0,uv.y)*fbm(w.yz*4.);emit=mix(emit,emit*eveC.rgb+vec3(.004,.006,.014),eveC.w);base=vec3(0.);}
 // 38 a holland blind with the sun behind it: the bars show through as shadows
 else if(k==38){float i=floor((w.y-SW.y)/SW.z+.5);vec2 q=vec2(w.y-SW.y-i*SW.z+SW.w,w.z-SZ.x);emit=mix(vec3(.72,.78,.86),vec3(1.25,1.,.62),clamp(sunC.r/3.,0.,1.))*(.5+.5*bars(q,.02)*step(.5,sunC.r))*(.92+.1*sin(w.z*130.))*(.9+.1*vn(w.yz*5.));base=vec3(.2,.17,.12);}
 // 39 opal glass
 else if(k==39){base=vec3(.82,.81,.76);gloss=.7;sh=40.;rf=.5;rr=.05;emit=vec3(.1,.095,.08);}
 // 40 slate, with the lesson chalked on it
 else if(k==40){base=texture(decor,uv).rgb*(.92+.12*vn(vec2(al,w.z)*3.));gloss=.1;sh=12.;rf=.22;rr=.09;}
 // 41 green glass of the desk lamp, lit from inside
 else if(k==41){float up=smoothstep(.2,1.,N.z);emit=mix(vec3(.30,.82,.20),vec3(.12,.50,.12),up)*(.85+.3*vn(w.xy*40.));base=vec3(.02,.1,.03);gloss=.9;sh=40.;rf=.3;}
 // 42 painted iron
 else if(k==42){base=vec3(.055,.065,.06);gloss=.45;sh=30.;}
 bool room=w.y>RM.y-.1&&w.y<RM.w+.1&&w.x>RM.x-.4&&w.x<RM.z+.1;
 float ao=(abs(N.z)>.5?1.:.6+.4*smoothstep(0.,.4,w.z))*(.68+.32*smoothstep(0.,.5,RH-w.z));
 if(room){float dx=min(w.x-RM.x,RM.z-w.x),dy=min(w.y-RM.y,RM.w-w.y);ao*=abs(N.z)>.5?.62+.38*smoothstep(0.,.7,min(dx,dy)):.74+.26*smoothstep(0.,.6,abs(N.x)>.5?dy:dx);}else ao*=.8;
 if(k==2||k==14){for(int i=0;i<NC;i++){float d=length(w.xy-chars[i].xy);ao*=1.-.5*smoothstep(.45,.08,d);}
  for(int i=0;i<NO;i++)if(OB0[i].w>0.){vec2 c=.5*(OB0[i].xy+OB1[i].xy),hf=.5*(OB1[i].xy-OB0[i].xy);ao*=1.-OB0[i].w*smoothstep(.2,0.,length(max(abs(w.xy-c)-hf,0.)));}}
 float sn=max(dot(N,sunD),0.)*sunAt(w);if(sn>.002)sn*=shade(w)*pshade(w);
 vec3 sp;vec3 d=lights(w,N,V,sh,sp);vec3 col=base*((amb(w,N)+d)*ao+sunC*sn)+sp*gloss*ao+emit+sunC*sn*gloss*.5*pow(max(dot(N,normalize(sunD+V)),0.),sh);
 // polished surfaces mirror the windows
 if(rf>0.&&room){vec3 R=reflect(-V,N);if(R.x<-.03){float t=(SW.x-w.x)/R.x;vec3 q=w+R*t;col+=vec3(1.5,1.4,1.2)*wins(q.yz,.02+t*rr)*rf*(.045+.955*pow(1.-max(dot(N,V),0.),4.))*ao;}}
 col+=shaft(eye,w);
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
 vec3 sp;vec3 d=lights(w,N,V,sh,sp);float rim=pow(1.-max(dot(N,V),0.),3.),su=sunAt(w);if(su>.002)su*=shade(w);vec3 am=amb(w,N);
 vec3 col=base*(am+d*.95+sunC*su*max(dot(N,sunD)*.85+.15,0.))+sp*gloss+base*rim*.25*(d+am)+base*rim*.45*sunC*su;col+=shaft(eye,w);frag=vec4(grade(col,w,eye),1.);}`);
// depth only: the room is drawn once with this, so the costly room shader then runs once a pixel instead of once a surface
const depthPr=program(`layout(location=0) in vec3 a;uniform mat4 vp;invariant gl_Position;void main(){gl_Position=vp*vec4(a,1.);}`,`out vec4 frag;void main(){frag=vec4(0.);}`);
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
const sm=t=>t*t*(3-2*t);
// a character with seat>0 is (partly) sitting: the sitting clip is mixed in by that much
function setPose(c){pose.fill(0);const s=c.w[0]+c.w[1]+c.w[2],k=sm(c.seat||0);sample(c.clip,c.idle,c.w[0]/s*(1-k));sample('sit',c.idle,c.w[0]/s*k);sample('walk',c.ph,c.w[1]/s);sample('run',c.ph,c.w[2]/s)}
const LOOKS=[{sweater:[.035,.05,.115],hair:[1,1,1],skin:[1,1,1],trousers:[.60,.52,.37],shirt:[.50,.62,.86]},
 {sweater:[.26,.035,.05],hair:[2.3,1.9,1.25],skin:[1.06,1.03,1.02],trousers:[.13,.14,.19],shirt:[.86,.86,.84]},
 {sweater:[.035,.14,.09],hair:[.42,.42,.5],skin:[.70,.64,.60],trousers:[.55,.50,.42],shirt:[.84,.80,.66]},
 {sweater:[.36,.37,.40],hair:[1.7,.85,.55],skin:[1.1,1.06,1.08],trousers:[.10,.12,.2],shirt:[.55,.25,.28]},
 {sweater:[.62,.56,.40],hair:[.7,.62,.55],skin:[.9,.86,.84],trousers:[.14,.13,.13],shirt:[.9,.9,.92]},
 {sweater:[.13,.13,.15],hair:[.35,.33,.36],skin:[.82,.76,.7],trousers:[.3,.3,.33],shirt:[.9,.9,.88]},
 {sweater:[.3,.04,.06],hair:[.5,.45,.45],skin:[.72,.64,.58],trousers:[.58,.5,.36],shirt:[.85,.85,.8]},
 {sweater:[.34,.35,.38],hair:[1.9,1.5,.9],skin:[1.04,1.0,1.0],trousers:[.09,.11,.18],shirt:[.5,.6,.84]},
 {sweater:[.04,.15,.1],hair:[1.6,.8,.5],skin:[1.08,1.04,1.04],trousers:[.56,.5,.38],shirt:[.9,.88,.84]},
 {sweater:[.6,.45,.15],hair:[.6,.52,.48],skin:[.62,.55,.5],trousers:[.16,.16,.18],shirt:[.9,.86,.6]},
 {sweater:[.55,.42,.24],hair:[.4,.4,.45],skin:[.9,.86,.84],trousers:[.09,.11,.18],shirt:[.86,.86,.9]},
 {sweater:[.26,.035,.05],hair:[2.1,1.7,1.1],skin:[1.02,1.0,.98],trousers:[.58,.5,.36],shirt:[.5,.62,.86]}];
// Eli starts in his seat; his classmates are the same model in other colours until the cast is made
const player=makeChar(SEAT[0],SEAT[1],0,LOOKS[0]);player.seat=1;player.z=SEATZ;
const npcs=[...SEATED.map(([i,j,l,t,pit,roll])=>({...makeChar(COLX[i],ROWY[j]+SEATY,t,LOOKS[l]),z:SEATZ,still:1,clip:'sit',pit,roll})),...STANDING.map(([x,y,h,l,clip])=>({...makeChar(x,y,h,LOOKS[l]),still:1,clip}))];
const chars=[player,...npcs];

// ---------- painted at load time: the blackboard, clock, calendar, noticeboard, pictures, papers and plates ----------
function art(heroImg){const c=document.createElement('canvas');c.width=c.height=2048;const x=c.getContext('2d');let sd=5;const r=()=>(sd=sd*16807%2147483647)/2147483647;
 const on=(q,f)=>{x.save();x.translate(q[0],q[1]);x.beginPath();x.rect(0,0,q[2],q[3]);x.clip();f(q[2],q[3]);x.restore()};
 const serif=(px,w='bold')=>x.font=w+' '+px+'px Georgia,"Times New Roman",serif',HAND='"Bradley Hand","Segoe Print","Comic Sans MS",cursive';x.textAlign='center';x.textBaseline='middle';
 const crest=(cx,cy,s)=>x.drawImage(heroImg,1792,0,256,256,cx-s/2,cy-s/2,s,s);
 x.fillStyle='#2a1a0c';x.fillRect(0,0,2048,2048);
 // ----- the blackboard: slate, the haze of old chalk, then today's lesson in Miss Sinclair's hand
 on(A.board,(W,H)=>{x.fillStyle='#1d2427';x.fillRect(0,0,W,H);x.lineCap='round';
  for(let i=0;i<300;i++){x.strokeStyle='rgba(215,222,212,'+(.012+.024*r())+')';x.lineWidth=26+70*r();const px=r()*W,py=r()*H,l=120+320*r(),a=(r()-.5)*.7;x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+l*.5,py+70*(r()-.5),px+l*cos(a),py+l*sin(a));x.stroke()}
  const g=x.createLinearGradient(0,H-90,0,H);g.addColorStop(0,'rgba(220,225,215,0)');g.addColorStop(1,'rgba(220,225,215,.10)');x.fillStyle=g;x.fillRect(0,H-90,W,90);
  const chalk=(t,px,py,size,o={})=>{x.save();x.translate(px,py);x.rotate(o.rot||0);x.font=(o.plain?'':'bold ')+size+'px '+HAND;x.textAlign=o.align||'left';x.textBaseline='alphabetic';x.fillStyle='rgba(240,238,226,'+(o.a??.93)+')';x.shadowColor='rgba(240,238,226,.3)';x.shadowBlur=size*.07;x.fillText(t,0,0);const w=x.measureText(t).width;x.restore();return w};
  const line=(pts,w=4,a=.9)=>{x.strokeStyle='rgba(240,238,226,'+a+')';x.lineWidth=w;x.beginPath();pts.forEach(([px,py],i)=>{const qx=px+(r()-.5)*3,qy=py+(r()-.5)*3;i?x.lineTo(qx,qy):x.moveTo(qx,qy)});x.stroke()};
  const under=(x0,x1,y,w=4)=>line([[x0,y],[(x0+x1)/2,y+3],[x1,y-2]],w),tick=(px,py)=>line([[px,py-12],[px+10,py],[px+30,py-34]],5);
  // what was there before, wiped but not washed
  chalk('iambic pentameter',700,505,40,{a:.09,rot:-.02});chalk('da-DUM  da-DUM  da-DUM',1050,95,34,{a:.07});chalk('Act I: the storm',120,520,34,{a:.08,rot:.02});
  // left: the term's reading
  chalk('English IV',52,62,40,{plain:1,a:.8});chalk('Fri. 13 Oct.',W-52,62,40,{plain:1,a:.8,align:'right'});
  let w0=chalk('READING · FALL TERM',52,150,46);under(52,52+w0,164);
  [['Hamlet',1],['Frankenstein',1],['Julius Caesar',2],['Wuthering Heights',0],['The Great Gatsby',0]].forEach(([t,s],i)=>{const y=226+i*58,w1=chalk(t,112,y,44,{a:s===1?.7:.93});if(s===1){tick(58,y);line([[106,y-13],[118+w1,y-16]],3,.6)}
   if(s===2){line([[62,y-14],[96,y-14]],5);line([[82,y-24],[98,y-14],[82,y-3]],5);x.strokeStyle='rgba(240,238,226,.85)';x.lineWidth=4;x.beginPath();x.ellipse(112+w1/2,y-13,w1/2+24,32,-.02,.3,6.6);x.stroke();chalk('Acts I–III for Mon.',150+w1,y-2,30,{plain:1,rot:-.03})}});
  chalk('quiz on Act I: Tues.',60,530,30,{plain:1,a:.75});
  // middle: the line the lesson hangs on
  chalk('“The fault, dear Brutus, is not in our stars,',1010,170,48,{align:'center'});chalk('But in ourselves, that we are underlings.”',1010,232,48,{align:'center'});chalk('Cassius, I.ii',1400,284,34,{plain:1,align:'right',a:.85});line([[1180,274],[1206,274]],4);
  const f1=chalk('FATE',760,392,76),v=chalk('vs.',760+f1+34,388,40,{plain:1}),f2=chalk('FREE WILL',760+f1+v+68,392,76);under(760,760+f1,408,5);under(760+f1+v+68,760+f1+v+68+f2,408,5);
  chalk('omens · dreams · the soothsayer',630,458,30,{plain:1,a:.85});chalk('ambition · persuasion · choice',1085,458,30,{plain:1,a:.85});
  for(const [sx,sy,s] of [[700,330,13],[738,304,9],[676,296,7],[1392,120,10],[640,366,6]]){for(let k=0;k<3;k++){const a=k*PI/3;line([[sx-s*cos(a),sy-s*sin(a)],[sx+s*cos(a),sy+s*sin(a)]],3,.85)}}
  // right: the essay
  x.strokeStyle='rgba(240,238,226,.9)';x.lineWidth=5;x.beginPath();x.moveTo(1492,108);x.quadraticCurveTo(1740,96,1992,110);x.quadraticCurveTo(2004,300,1994,512);x.quadraticCurveTo(1740,522,1488,510);x.quadraticCurveTo(1478,300,1492,104);x.stroke();
  chalk('ESSAY',1742,186,80,{align:'center'});chalk('due MONDAY',1742,256,58,{align:'center'});under(1570,1915,272,5);under(1580,1905,283,4);
  chalk('“Is character destiny?”',1742,340,44,{align:'center'});chalk('1,000 words · typed',1742,396,34,{plain:1,align:'center'});const ne=chalk('No extensions.',1742,462,46,{align:'center'});under(1742-ne/2,1742+ne/2,476,4);
  // grain: specks of bare slate through everything
  x.fillStyle='rgba(29,36,39,.6)';for(let i=0;i<26000;i++)x.fillRect(r()*W,r()*H,1+r()*2,1+r()*1.5)});
 // ----- portraits in oils: nobody in particular
 const portrait=(w,h,o)=>{x.filter='blur(7px)';let g=x.createRadialGradient(w*.42,h*.34,20,w*.5,h*.5,h*.8);g.addColorStop(0,o.bg[0]);g.addColorStop(1,o.bg[1]);x.fillStyle=g;x.fillRect(0,0,w,h);
  x.fillStyle=o.gown;x.beginPath();x.moveTo(w*.02,h);x.quadraticCurveTo(w*.08,h*.62,w*.38,h*.57);x.lineTo(w*.62,h*.57);x.quadraticCurveTo(w*.92,h*.62,w*.98,h);x.fill();
  x.fillStyle=o.trim;x.beginPath();x.moveTo(w*.40,h*.57);x.lineTo(w*.5,h*.8);x.lineTo(w*.60,h*.57);x.lineTo(w*.56,h*.53);x.lineTo(w*.44,h*.53);x.fill();if(o.tie){x.fillStyle=o.tie;x.fillRect(w*.485,h*.6,w*.03,h*.2)}
  x.fillStyle=o.skin2;x.fillRect(w*.44,h*.44,w*.12,h*.12);x.fillStyle=o.skin;x.beginPath();x.ellipse(w*.5,h*.34,w*.14,h*.15,0,0,7);x.fill();
  x.fillStyle=o.skin2;x.beginPath();x.ellipse(w*.55,h*.35,w*.09,h*.14,0,-1.3,1.6);x.fill();x.fillStyle=o.hair;o.hairf(w,h);x.filter='blur(2.5px)';
  x.fillStyle='rgba(30,18,10,.8)';x.fillRect(w*.43,h*.325,w*.045,h*.012);x.fillRect(w*.525,h*.325,w*.045,h*.012);x.fillStyle='rgba(70,35,22,.5)';x.fillRect(w*.492,h*.34,w*.014,h*.06);x.fillRect(w*.46,h*.418,w*.08,h*.01);
  g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'rgba(255,220,150,.12)');g.addColorStop(1,'rgba(0,0,0,.4)');x.fillStyle=g;x.fillRect(0,0,w,h);x.filter='none';x.fillStyle='#b99442';x.fillRect(w*.3,h*.93,w*.4,h*.045);x.fillStyle='#2a1708';serif(13);x.fillText(o.name,w*.5,h*.955)};
 on(A.port[0],(w,h)=>portrait(w,h,{bg:['#5c4630','#15100a'],gown:'#15110e',trim:'#e9e4d8',tie:'#7a1420',skin:'#b98d68',skin2:'#8f684a',hair:'#d9d4c8',name:'FOUNDER · 1887',hairf:(w,h)=>{x.beginPath();x.ellipse(w*.5,h*.26,w*.15,h*.085,0,PI,0);x.fill();x.fillRect(w*.35,h*.25,w*.035,h*.1);x.fillRect(w*.615,h*.25,w*.035,h*.1)}}));
 on(A.port[1],(w,h)=>portrait(w,h,{bg:['#3f4a44','#0d1210'],gown:'#1b2a4a',trim:'#d9cfb8',skin:'#c49a78',skin2:'#9a7255',hair:'#2a1c12',name:'HEADMISTRESS · 1931',hairf:(w,h)=>{x.beginPath();x.ellipse(w*.5,h*.27,w*.155,h*.1,0,PI,0);x.fill();x.beginPath();x.ellipse(w*.5,h*.17,w*.07,h*.045,0,0,7);x.fill();x.fillRect(w*.345,h*.26,w*.04,h*.13);x.fillRect(w*.615,h*.26,w*.04,h*.13)}}));
 on(A.port[2],(w,h)=>portrait(w,h,{bg:['#5a3a2a','#170d08'],gown:'#3a2a1c',trim:'#e4dccb',tie:'#1b2a4a',skin:'#a87c58',skin2:'#7c5a3e',hair:'#3a2a1e',name:'MASTER OF ENGLISH · 1904',hairf:(w,h)=>{x.beginPath();x.ellipse(w*.5,h*.255,w*.145,h*.075,0,PI,0);x.fill();x.beginPath();x.ellipse(w*.5,h*.45,w*.11,h*.07,0,0,PI);x.fill();x.fillRect(w*.36,h*.3,w*.03,h*.15);x.fillRect(w*.61,h*.3,w*.03,h*.15)}}));
 // ----- a landscape: the ridge and the redwoods toward evening
 on(A.land,(w,h)=>{let g=x.createLinearGradient(0,0,0,h*.7);g.addColorStop(0,'#33486a');g.addColorStop(.6,'#c99a6a');g.addColorStop(1,'#ecc98e');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#f6e6b6';x.beginPath();x.arc(w*.68,h*.5,24,0,7);x.fill();
  [['#4a5f70',.55,50],['#33505a',.63,70],['#22393c',.72,90]].forEach(([col,y0,a],i)=>{x.fillStyle=col;x.beginPath();x.moveTo(0,h);for(let px=0;px<=w;px+=8)x.lineTo(px,h*y0-a*.3*sin(px*.009+i*2)-a*.2*sin(px*.027+i));x.lineTo(w,h);x.fill()});
  x.fillStyle='#b98a52';x.fillRect(0,h*.82,w,5);x.fillStyle='#31505c';x.fillRect(0,h*.82+5,w,h);for(let i=0;i<15;i++){const px=20+i*56+((i*37)%30),top=h*(.3+((i*53)%40)/100);x.fillStyle=i%3?'#0e1b1c':'#14282a';x.beginPath();x.moveTo(px-26,h*.86);x.lineTo(px,top);x.lineTo(px+26,h*.86);x.fill()}
  g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'rgba(255,220,150,.1)');g.addColorStop(1,'rgba(0,0,0,.3)');x.fillStyle=g;x.fillRect(0,0,w,h)});
 // ----- the clock: a quarter past three
 on(A.clock,(w,h)=>{const m=w/2;x.fillStyle='#2e1a0b';x.beginPath();x.arc(m,m,m,0,7);x.fill();x.fillStyle='#4a2c12';x.beginPath();x.arc(m,m,m-12,0,7);x.fill();x.fillStyle='#a8842f';x.beginPath();x.arc(m,m,m-40,0,7);x.fill();x.fillStyle='#efe8d4';x.beginPath();x.arc(m,m,m-50,0,7);x.fill();
  x.fillStyle='#17171d';serif(46);for(let i=1;i<=12;i++){const a=i/12*2*PI-PI/2;x.fillText(''+i,m+148*cos(a),m+148*sin(a)+3)}for(let i=0;i<60;i++){const a=i/60*2*PI;x.save();x.translate(m,m);x.rotate(a);x.fillRect(-(i%5?1:3),-190,i%5?2:6,i%5?8:14);x.restore()}
  serif(15,'normal');x.fillText('REDWOOD ACADEMY',m,m+70);const hand=(a,l,t)=>{x.save();x.translate(m,m);x.rotate(a);x.beginPath();x.moveTo(-t,22);x.lineTo(-t*.4,-l);x.lineTo(t*.4,-l);x.lineTo(t,22);x.fill();x.restore()};hand((3+15/60)/12*2*PI,112,9);hand(15/60*2*PI,170,6);x.beginPath();x.arc(m,m,11,0,7);x.fill();
  x.fillStyle='#8a1a1a';x.save();x.translate(m,m);x.rotate(38/60*2*PI);x.fillRect(-1.5,-172,3,205);x.restore()});
 // ----- the calendar: October 2006, the thirteenth ringed
 on(A.cal,(w,h)=>{x.fillStyle='#f3efe4';x.fillRect(0,0,w,h);let g=x.createLinearGradient(0,0,0,170);g.addColorStop(0,'#5d7fa8');g.addColorStop(1,'#e2b98a');x.fillStyle=g;x.fillRect(14,18,w-28,160);x.fillStyle='#17302a';for(let i=0;i<9;i++){const px=30+i*40;x.beginPath();x.moveTo(px-22,178);x.lineTo(px,60+((i*47)%60));x.lineTo(px+22,178);x.fill()}
  x.fillStyle='#777';for(let i=0;i<12;i++){x.beginPath();x.arc(24+i*28.4,10,5,0,7);x.fill()}x.fillStyle='#12224a';serif(34);x.fillText('OCTOBER 2006',w/2,212);serif(17);'SMTWTFS'.split('').forEach((d,i)=>x.fillText(d,40+i*46.6,250));
  serif(22,'normal');for(let d=1;d<=31;d++){const col=(d-1)%7,row=floor((d-1)/7),px=40+col*46.6,py=290+row*42;x.fillStyle=col===0?'#8a1a1a':'#222';x.fillText(''+d,px,py)}
  x.strokeStyle='#b3261e';x.lineWidth=4;x.beginPath();x.ellipse(40+5*46.6,290+42,21,18,-.2,.2,6.8);x.stroke();x.strokeStyle='#1a3a8a';x.lineWidth=2.5;x.beginPath();x.moveTo(40+46.6-16,290+84+13);x.lineTo(40+46.6+16,290+84+13);x.stroke()});
 // ----- the noticeboard
 on(A.cork,(w,h)=>{x.fillStyle='#b88d5a';x.fillRect(0,0,w,h);for(let i=0;i<4200;i++){x.fillStyle=i%2?'rgba(80,50,20,.22)':'rgba(240,210,160,.16)';x.fillRect(r()*w,r()*h,2,2)}
  const paper=(px,py,pw,ph,col,rot,f)=>{x.save();x.translate(px,py);x.rotate(rot);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(4,5,pw,ph);x.fillStyle=col;x.fillRect(0,0,pw,ph);f&&f(pw,ph);x.fillStyle='#b3261e';x.beginPath();x.arc(pw/2,10,6,0,7);x.fill();x.restore()};
  const lines=(pw,ph,n=7)=>{x.fillStyle='rgba(40,40,60,.55)';for(let i=0;i<n;i++)x.fillRect(12,44+i*15,(pw-24)*(.6+.4*((i*37)%10)/10),3)},head=(t,pw,col,s=15)=>{serif(s);x.fillStyle=col;x.fillText(t,pw/2,27)};
  paper(24,30,160,200,'#f2ead6',-.03,(a,b)=>{head('THE REDWOOD REVIEW',a,'#12224a',13);lines(a,b,9)});paper(204,24,140,150,'#e9d36b',.04,(a,b)=>{head('DEBATE SOCIETY',a,'#3a2a00',14);lines(a,b,5)});
  paper(366,40,150,190,'#f3f1ea',-.02,(a,b)=>{head('ESSAY PRIZE',a,'#7a1420');lines(a,b,9)});paper(540,26,170,130,'#d9e6f0',.03,(a,b)=>{head('WINTER FORMAL',a,'#12224a');lines(a,b,4)});
  paper(40,262,190,150,'#0d1836',.02,(a,b)=>{crest(a/2,62,70);serif(15);x.fillStyle='#c9a24a';x.fillText('REDWOOD ACADEMY',a/2,112);x.fillText('HOUSE NOTICES',a/2,132)});paper(252,206,130,110,'#f7c9c9',-.05,(a,b)=>{head('RIDE BOARD',a,'#5a0d16',13);lines(a,b,3)});
  paper(262,340,180,120,'#f2ead6',.03,(a,b)=>{head('LIBRARY HOURS',a,'#222',14);lines(a,b,4)});paper(470,250,120,170,'#e6efe0',-.04,(a,b)=>{head('CREW',a,'#17402a');lines(a,b,7)});paper(604,190,116,150,'#f2ead6',.05,(a,b)=>lines(a,b,6));paper(600,366,120,100,'#e9d36b',-.03,(a,b)=>lines(a,b,3))});
 // ----- the school banner
 on(A.banner,(w,h)=>{x.fillStyle='#0d1836';x.fillRect(0,0,w,h);x.fillStyle='#c9a24a';x.fillRect(0,0,w,14);x.fillRect(0,h-14,w,14);x.fillRect(22,14,10,h);x.fillRect(w-32,14,10,h);x.fillStyle='#7a1420';x.fillRect(32,14,8,h);x.fillRect(w-40,14,8,h);crest(w/2,150,190);serif(30);x.fillStyle='#c9a24a';x.fillText('REDWOOD',w/2,300);x.fillText('ACADEMY',w/2,338);serif(40);x.fillText('1887',w/2,410);serif(15,'italic');x.fillText('ad astra per ardua',w/2,456)});
 // ----- an old map of the world, which also wraps the globe
 on(A.map,(w,h)=>{x.fillStyle='#9fb0a3';x.fillRect(0,0,w,h);let g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(240,225,180,.25)');g.addColorStop(.5,'rgba(240,225,180,0)');g.addColorStop(1,'rgba(240,225,180,.25)');x.fillStyle=g;x.fillRect(0,0,w,h);
  x.strokeStyle='rgba(60,50,30,.22)';x.lineWidth=1;for(let i=1;i<12;i++){x.beginPath();x.moveTo(i*w/12,0);x.lineTo(i*w/12,h);x.stroke()}for(let i=1;i<6;i++){x.beginPath();x.moveTo(0,i*h/6);x.lineTo(w,i*h/6);x.stroke()}
  const land=(pts,col)=>{x.beginPath();pts.forEach(([lo,la],i)=>{const px=(lo+180)/360*w,py=(90-la)/180*h;i?x.lineTo(px,py):x.moveTo(px,py)});x.closePath();x.fillStyle=col;x.fill();x.strokeStyle='#5a4326';x.lineWidth=1.5;x.stroke()};
  land([[-165,65],[-140,70],[-95,72],[-80,62],[-60,52],[-75,35],[-82,25],[-97,18],[-105,22],[-118,33],[-125,48],[-150,58]],'#cdb67e');land([[-97,18],[-88,15],[-78,8],[-82,8],[-92,14]],'#cdb67e');
  land([[-80,10],[-60,10],[-35,-7],[-40,-22],[-58,-38],[-70,-54],[-75,-30],[-80,-5]],'#c2a468');land([[-17,20],[-5,35],[10,36],[32,31],[43,11],[51,11],[40,-15],[32,-28],[20,-35],[12,-17],[9,4],[-10,5]],'#d2bd88');
  land([[-10,37],[-8,44],[0,50],[8,58],[20,70],[60,72],[100,77],[140,72],[170,66],[160,58],[142,47],[128,38],[121,30],[108,20],[104,10],[98,8],[92,22],[80,8],[72,20],[58,25],[48,30],[36,36],[27,37],[20,40],[10,44],[0,40]],'#c8ae72');
  land([[114,-22],[131,-12],[142,-11],[153,-27],[146,-39],[131,-32],[116,-34]],'#c2a468');land([[-55,60],[-22,70],[-30,82],[-60,80]],'#d8cfae');land([[-180,-72],[180,-72],[180,-90],[-180,-90]],'#d8cfae');
  x.strokeStyle='rgba(120,40,30,.5)';x.lineWidth=2;x.beginPath();x.moveTo(0,h/2);x.lineTo(w,h/2);x.stroke()});
 // ----- a class photograph gone brown
 on(A.photo,(w,h)=>{x.fillStyle='#e6dcc4';x.fillRect(0,0,w,h);x.fillStyle='#b9ab8c';x.fillRect(30,30,w-60,h-110);x.fillStyle='#8d7f66';x.fillRect(30,h*.52,w-60,h*.3-10);
  for(let k=0;k<3;k++)for(let i=0;i<9-k;i++){const px=70+i*48+k*24,py=h*.66-k*44;x.fillStyle=k%2?'#4b4234':'#3a3226';x.beginPath();x.arc(px,py-50,12,0,7);x.fill();x.fillRect(px-16,py-38,32,64);x.fillStyle='#e5dcc6';x.fillRect(px-4,py-36,8,14)}
  serif(22);x.fillStyle='#3a3226';x.fillText('THE SIXTH FORM · 1956',w/2,h-52);serif(15,'italic');x.fillText('Redwood Academy',w/2,h-26)});
 // ----- a marked essay, a page of notes, the set text, the plates
 on(A.essay,(w,h)=>{x.fillStyle='#f6f3ea';x.fillRect(0,0,w,h);x.fillStyle='rgba(30,30,40,.7)';x.fillRect(60,38,170,5);for(let i=0;i<19;i++)x.fillRect(34,74+i*16,(w-68)*(i%6===5?.5:.86+.14*((i*37)%10)/10),2.5);
  x.strokeStyle='#b3261e';x.lineWidth=4;x.beginPath();x.ellipse(232,56,34,26,-.2,0,7);x.stroke();x.fillStyle='#b3261e';x.font='bold 30px '+HAND;x.fillText('B–',232,58);x.font='bold 22px '+HAND;x.fillText('See me.',200,366);x.lineWidth=2.5;x.beginPath();x.moveTo(34,142);x.lineTo(200,144);x.moveTo(60,222);x.lineTo(250,220);x.stroke()});
 on(A.note,(w,h)=>{x.fillStyle='#f4f1e4';x.fillRect(0,0,w,h);x.strokeStyle='rgba(70,110,180,.45)';x.lineWidth=1.5;for(let i=0;i<22;i++){x.beginPath();x.moveTo(0,40+i*16.5);x.lineTo(w,40+i*16.5);x.stroke()}x.strokeStyle='rgba(190,50,50,.5)';x.beginPath();x.moveTo(40,0);x.lineTo(40,h);x.stroke();
  x.strokeStyle='rgba(20,25,60,.75)';x.lineWidth=2;for(let i=0;i<13;i++){const y=38+i*16.5+(i>8?33:0),l=(w-70)*(.5+.5*r());x.beginPath();x.moveTo(50,y);for(let px=50;px<50+l;px+=7)x.lineTo(px,y-2-4*r());x.stroke()}});
 on(A.cover,(w,h)=>{x.fillStyle='#e9dfc2';x.fillRect(0,0,w,h);x.fillStyle='#6a1220';x.fillRect(0,0,w,84);x.fillRect(0,h-22,w,22);x.fillStyle='#e9dfc2';serif(21);x.fillText('JULIUS',w/2,32);x.fillText('CAESAR',w/2,58);x.fillStyle='#3a2a1c';serif(13,'italic');x.fillText('William Shakespeare',w/2,112);
  x.strokeStyle='#6a1220';x.lineWidth=3;x.beginPath();x.arc(w/2,180,38,0,7);x.stroke();for(let i=0;i<8;i++){const a=i/8*2*PI;x.beginPath();x.moveTo(w/2+12*cos(a),180+12*sin(a));x.lineTo(w/2+30*cos(a),180+30*sin(a));x.stroke()}});
 const brass=(w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#dcc070');g.addColorStop(.5,'#b08a3c');g.addColorStop(1,'#8f6d28');x.fillStyle=g;x.fillRect(0,0,w,h);x.strokeStyle='#5a4012';x.lineWidth=2;x.strokeRect(3,3,w-6,h-6);x.fillStyle='#2a1a06'};
 on(A.plate,(w,h)=>{brass(w,h);serif(17);x.fillText('MISS V. SINCLAIR',w/2,h/2+1)});on(A.room,(w,h)=>{brass(w,h);serif(44);x.fillText('12',w/2,34);serif(17);x.fillText('ENGLISH',w/2,70)});
 return c}
const tex=(im,rep)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,8);return t};
let atlasTex,decorTex;

// ---------- the story: only when the page is played as a step of the run (#m=friday&s=classroom, see ../systems) ----------
const S13=()=>testing?null:window.Sign13,inRun=()=>{const S=S13();return !!S&&S.mission.here},snd=()=>testing?null:window.Sound13;
// Where the conversation is seen from. Vera has no model yet, so her half is seen through her eyes: she stands at his desk
const TALKCAM={vera:{eye:[-1.45,4.72,1.56],at:[-2.5,3.62,1.1],fov:.74},boys:{eye:[-1.66,5.5,1.6],at:[-1.7,3.0,.86],fov:.9}};
let talking=false;
function story(){const S=S13();if(!S)return;
 S.on('dialogue:start',id=>{if(id==='classroom'){talking=true;$('toast').style.opacity=0;free=TALKCAM.vera}});
 S.on('line',(who,l)=>{if(talking&&l.cue==='charlie-leans')free=TALKCAM.boys});
 S.on('dialogue:end',id=>{if(id==='classroom'){talking=false;free=null;camYaw=YAW0;lastLook=clock}});
 S.boot();if(!inRun()){S.phone.enabled=false;return}
 $('title').style.display='none';reset();$('place').lastChild.textContent='English \u00b7 Room 12 \u00b7 Friday '+S.time.label();
 if(S.flag('dlg.classroom'))$('toast').style.opacity=0;
 // after the opening clip he is already on his feet beside his desk, as in its last picture
 if(S.flag('clip.opening')){player.seat=0;player.x=camX=AISLE[0];player.y=camY=AISLE[1];player.z=0}
 const A=snd();if(A){A.defineScene('classroom',{music:'dorm',open:1,musicLevel:.45,room:.8,fire:0,space:'hall',send:.2,vehicle:0,tunnel:0});A.scene('classroom',{fade:2.5})}}

// ---------- camera, input, game ----------
const keys={};let camYaw=YAW0,camPitch=.12,dragging=false,state='intro',clock=0,free=null,sim=null,lastLook=-9,camD=2.9,camX=SEAT[0],camY=SEAT[1],camZ=0,fovK=0;
addEventListener('keydown',e=>{keys[e.code]=1;if(e.code==='KeyR'&&state==='done')reset();if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault()});addEventListener('keyup',e=>keys[e.code]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
const lookBy=(dx,dy,s)=>{camYaw+=dx*s;camPitch=clamp(camPitch+dy*s*.8,-.3,.65);lastLook=clock};
cv.addEventListener('pointerdown',e=>{dragging=true;if(state==='play'&&e.pointerType==='mouse'&&cv.requestPointerLock){const p=cv.requestPointerLock();p&&p.catch&&p.catch(()=>{})}});addEventListener('pointerup',()=>dragging=false);
addEventListener('pointermove',e=>{const lock=document.pointerLockElement===cv;if(lock||dragging)lookBy(e.movementX,e.movementY,lock?.0026:.005)});
const $=id=>document.getElementById(id);
function reset(){Object.assign(player,{x:SEAT[0],y:SEAT[1],z:SEATZ,h:0,v:0,vx:0,vy:0,seat:1,rise:0});camZ=0;camYaw=YAW0;camPitch=.12;camX=player.x;camY=player.y;state='play';clock=0;lastLook=-9;$('end').style.opacity=0;$('toast').style.opacity=1;setTimeout(()=>$('toast').style.opacity=0,7000)}
const angd=(a,b)=>{let d=(a-b)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};
// where the player's centre may be: the room, and the doorway out to the corridor
const AREAS=[[-3.55,.32,3.52,9.55],[DOORX-.3,-1.5,DOORX+.3,.5]],inA=(x,y)=>AREAS.some(a=>x>=a[0]&&x<=a[2]&&y>=a[1]&&y<=a[3]);
// furniture: each column of desks (the gaps between rows are too narrow to pass), the teacher's desk and chair, the basket, the bookcases, the globe, the open door, the TV cart, the coats and the umbrella stand
const BOXES=[...COLX.map(x=>[x-.5,ROWY[0]-.95,x+.5,ROWY[ROWY.length-1]+.42]),[TD[0]-1.08,TD[1]-.56,TD[0]+1.08,TD[1]+.56],[-1.45,9.15,-.1,9.8],[-.2,8.75,.25,9.15],[3.42,2.8,RX,8.6],[2.95,8.95,RX,9.7],[3.05,0,3.5,1.1],[-3.8,8.6,-2.56,9.8],[-3.9,-.5,1.42,.56],[-3.9,-.5,-3.2,.8]];
const floorZ=(x,y)=>0;
// how readily the camera comes round when he walks straight at it (0 = never, as in North Hall); the way out is behind the opening view
const CAMSWING=.16;
// leaving: hand on to the next scene if the address names one (#next=relative-url), otherwise this scene's own end card
function finish(){state='done';if(inRun()){const A=snd();if(A)A.door('open',{gain:.6});if(S13().goal())return}
 let u=null;const h=location.hash,i=h.indexOf('next=');if(i>=0)try{u=new URL(decodeURIComponent(h.slice(i+5)),location.href)}catch(e){}
 if(u&&u.protocol===location.protocol&&u.host===location.host){$('fade').style.opacity=1;setTimeout(()=>{location.href=u.href},1300)}else $('end').style.opacity=1}
// walls stop only the part of a step that goes into them, so he slides along; furniture and people push him out the nearest side
const clear=(x,y)=>inA(x,y)&&!BOXES.some(b=>x>b[0]&&x<b[2]&&y>b[1]&&y<b[3]);
function collide(c,ox,oy){if(!inA(c.x,c.y)){if(inA(c.x,oy)){c.y=oy;c.vy=0}else if(inA(ox,c.y)){c.x=ox;c.vx=0}else{c.x=ox;c.y=oy;c.vx=c.vy=0}}
 for(const [x0,y0,x1,y1] of BOXES)if(c.x>x0&&c.x<x1&&c.y>y0&&c.y<y1){const e=[c.x-x0,x1-c.x,c.y-y0,y1-c.y],i=e.indexOf(min(...e));if(i===0){c.x=x0;c.vx=min(c.vx,0)}else if(i===1){c.x=x1;c.vx=max(c.vx,0)}else if(i===2){c.y=y0;c.vy=min(c.vy,0)}else{c.y=y1;c.vy=max(c.vy,0)}}
 const bx=c.x,by=c.y,near=(x,y)=>min(...npcs.map(n=>hypot(x-n.x,y-n.y)));
 for(const n of npcs){const dx=c.x-n.x,dy=c.y-n.y,d=hypot(dx,dy);if(d<.5&&d>1e-4){const k=(.5-d)/d;c.x+=dx*k;c.y+=dy*k;const vn=(c.vx*dx+c.vy*dy)/d;if(vn<0){c.vx-=vn*dx/d;c.vy-=vn*dy/d}}}
 // furniture or a person may have pushed him through a wall or into the next thing: then he stays where he was (or goes on, if that takes him away from the person), and is never left outside
 if(!clear(c.x,c.y)){if(clear(bx,by)&&near(bx,by)>near(ox,oy)){c.x=bx;c.y=by;return}if(clear(ox,oy)){c.x=ox;c.y=oy}else if(!inA(c.x,c.y)){let q=null,l=9;for(const a of AREAS){const x=clamp(c.x,a[0],a[2]),y=clamp(c.y,a[1],a[3]),d=hypot(x-c.x,y-c.y);if(d<l){l=d;q=[x,y]}}[c.x,c.y]=q}c.vx=c.vy=0}}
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
 const turn=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0)+(keys.KeyE?1:0)-(keys.KeyQ?1:0);if(turn){camYaw+=turn*2.1*dt;lastLook=clock}
 // someone is talking to him: he looks up at her, then over at Charlie and Julian
 if(talking)p.h+=angd(free===TALKCAM.vera?.5:1.1,p.h)*ease(3,dt);else if(p.seat===1&&!p.rise)p.h+=angd(0,p.h)*ease(3,dt);
 const g=pad();if(g){f+=g.f;r+=g.r;run=run||g.run;if(g.lx||g.ly)lookBy(g.lx*dt*60,g.ly*dt*60,.045)}
 run=gaitRun(run);if(sim){f=sim.f;r=sim.r;run=sim.run}if(state!=='play'||S13()&&S13().busy||inRun()&&!S13().flag('dlg.classroom'))f=r=0;   // he stays in his seat until the talk is over
 // the velocity eases toward where the stick or keys point, so starts, stops and changes of direction carry momentum
 const to=sim&&sim.to,m0=to?1:min(1,hypot(f,r));
 // he starts in his seat: the first push on the stick stands him up and steps him out into the aisle
 if(p.seat>0){if(m0&&state==='play')p.rise=1;if(p.rise)p.seat=max(0,p.seat-dt/.7);const s=sm(p.seat);p.x=mix(AISLE[0],SEAT[0],s);p.y=mix(AISLE[1],SEAT[1],s);p.vx=p.vy=0;if(p.rise)p.h+=angd(.9,p.h)*ease(5,dt)*(1-s)}
 const m=p.seat>0?0:m0,top=(run?RUN:WALK)*m,want=to?atan2(to[0]-p.x,to[1]-p.y):camYaw+atan2(r,f),v0=hypot(p.vx,p.vy),k=ease(m?(run?4.5:6.5):9,dt);
 p.vx+=((m?sin(want)*top:0)-p.vx)*k;p.vy+=((m?cos(want)*top:0)-p.vy)*k;const ox=p.x,oy=p.y;p.x+=p.vx*dt;p.y+=p.vy*dt;if(!(p.seat>0))collide(p,ox,oy);p.v=hypot(p.vx,p.vy);p.z+=(floorZ(p.x,p.y)-p.z)*ease(14,dt);if(p.seat>0)p.z=SEATZ*sm(p.seat);camZ+=(p.z-camZ)*ease(6,dt);
 const h0=p.h;if(p.v>.25)p.h+=angd(atan2(p.vx,p.vy),p.h)*ease(11,dt);else if(m)p.h+=angd(want,p.h)*ease(8,dt);
 const om=angd(p.h,h0)/max(dt,1e-4),acc=(p.v-v0)/max(dt,1e-4);p.roll+=(clamp(-om*p.v*.028,-.16,.16)-p.roll)*ease(7,dt);p.pit+=(clamp(acc*.012,-.05,.07)+.006*p.v-p.pit)*ease(6,dt);
 camX+=(p.x-camX)*ease(12,dt);camY+=(p.y-camY)*ease(12,dt);fovK+=((p.v>WALK+.4?1:0)-fovK)*ease(3,dt);
 if(m&&clock-lastLook>1.1)camYaw+=angd(p.h,camYaw)*ease(1.6,dt)*max(CAMSWING,.5+.5*cos(angd(p.h,camYaw)));
 const ct=camTarget();camD=ct.dist<camD?ct.dist:camD+(ct.dist-camD)*ease(4,dt);
 for(const n of npcs){if(n.still){n.v=0;continue}const goal=n.dir>0?n.b:n.a,th=n.dir>0?0:PI;
  if(n.wait>0){n.wait-=dt;n.v+=(0-n.v)*min(1,dt*6);if(n.wait<1.2)n.h+=angd(th,n.h)*min(1,dt*4)}
  else{n.h+=angd(th,n.h)*min(1,dt*5);n.v+=(1.15-n.v)*min(1,dt*3);let lane=n.lane;if(abs(n.y-player.y)<2.2&&abs(lane-player.x)<.7)lane+=lane>player.x?.35:-.35;n.x+=(clamp(lane,-1.35,1.35)-n.x)*min(1,dt*2);n.y+=cos(n.h)*n.v*dt;if((n.dir>0&&n.y>goal)||(n.dir<0&&n.y<goal)){n.dir*=-1;n.wait=2.5}}}
 for(const c of chars)animate(c,dt);
 if(state==='play'){$('goal').textContent=inRun()?'':'Leave class · '+hypot(p.x-DOORX,p.y).toFixed(0)+' m';if(p.y<-.7)finish()}}
// where the camera may be: inside the room, off the walls, the open door, the bookcases and the TV cart, and under the hanging lamps; and the doorway, only while he stands in it
const CAM=[[-RX+.34,.34,2.94,8.6],[-2.45,.34,2.94,RY-.36],[2.9,1.2,3.34,RY-.36],[2.9,1.2,RX-.34,2.64],[2.9,8.76,RX-.34,RY-.36]],CAMD=[DOORX-.26,-1.6,DOORX+.26,.45],
 inR=(a,x,y)=>x>=a[0]&&x<=a[2]&&y>=a[1]&&y<=a[3],inC=(x,y)=>CAM.some(a=>inR(a,x,y))||camY<.45&&inR(CAMD,x,y);
// the point it looks from is over his head, moved off the wall if he is right against it; it may come all the way in to that point, and he fades as it does
function camTarget(){const t=[camX,camY,1.52+camZ-.3*sm(player.seat||0)],d=[sin(camYaw)*cos(camPitch),cos(camYaw)*cos(camPitch),-sin(camPitch)];let dist=3.0;
 if(!inC(t[0],t[1])){let q=null,l=9;for(const a of camY<.45?[...CAM,CAMD]:CAM){const x=clamp(t[0],a[0],a[2]),y=clamp(t[1],a[1],a[3]),e=hypot(x-t[0],y-t[1]);if(e<l){l=e;q=[x,y]}}[t[0],t[1]]=q}
 for(let s=.15;s<=3.01;s+=.15)if(!inC(t[0]-d[0]*s,t[1]-d[1]*s)){let a=s-.15,b=s;for(let i=0;i<5;i++){const m=(a+b)/2;inC(t[0]-d[0]*m,t[1]-d[1]*m)?a=m:b=m}dist=a;break}
 if(d[2]<-1e-4)dist=min(dist,(2.42-t[2])/-d[2]);if(d[2]>1e-4)dist=min(dist,(t[2]-.25-min(0,camZ))/d[2]);return {t,d,dist:max(dist,0)}}
// how solid someone is drawn: they fade out as the camera gets within arm's length
const solid=(k,e)=>{const d=hypot(k.x-e[0],k.y-e[1]);return clamp((d-.38)/.5,0,1)};
function camera(){if(free)return free;const {t,d,dist:far}=camTarget(),dist=min(camD,far);let o=.32*min(1,dist/2);if(!inC(t[0]-d[0]*dist+d[1]*o,t[1]-d[1]*dist-d[0]*o))o=0;const sx=d[1]*o,sy=-d[0]*o;
 return {eye:[t[0]-d[0]*dist+sx,t[1]-d[1]*dist+sy,t[2]-d[2]*dist+.12],at:[t[0]+d[0]+sx,t[1]+d[1]+sy,t[2]+d[2]+.1],fov:.95+.07*fovK}}
let TW=1280,TH=720;
function draw(){const w=cv.clientWidth*min(devicePixelRatio||1,2)|0,hh=cv.clientHeight*min(devicePixelRatio||1,2)|0;if(testing){cv.width=TW;cv.height=TH}else if(cv.width!==w||cv.height!==hh){cv.width=w;cv.height=hh}
 gl.viewport(0,0,cv.width,cv.height);gl.clearColor(.02,.02,.03,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
 const c=camera(),view=look(c.eye,c.at),vp=mmul(persp(c.fov,cv.width/cv.height,.2,90),view);
 const L=new Float32Array(NL*4),LC=new Float32Array(NL*3);lamps.forEach((l,i)=>{L.set([...l.p,l.i*(1+l.fl*(sin(clock*7+i*2.1)+.6*sin(clock*17.3+i)))],i*4);LC.set(l.c,i*3)});
 const CH=new Float32Array(chars.flatMap(k=>[k.x,k.y,k===player?mix(.9,.64,sm(k.seat||0)):k.clip==='sit'?.64:.9]));
 const common=pr=>{gl.useProgram(pr.p);gl.uniformMatrix4fv(pr.u.vp,false,vp);gl.uniform3fv(pr.u.eye,c.eye);gl.uniform4fv(pr.u.L,L);gl.uniform3fv(pr.u.LC,LC);
  for(const n in LIGHT){const v=LIGHT[n];v.length===3?gl.uniform3fv(pr.u[n],v):gl.uniform4fv(pr.u[n],v)}gl.uniform1fv(pr.u.BL,BLv);gl.uniform1f(pr.u.expo,EXPO);gl.uniform4fv(pr.u.OB0,OB0v);gl.uniform4fv(pr.u.OB1,OB1v);gl.uniform3fv(pr.u.chars,CH)};
 gl.useProgram(depthPr.p);gl.uniformMatrix4fv(depthPr.u.vp,false,vp);gl.bindVertexArray(hallVao);gl.colorMask(false,false,false,false);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1,4);gl.drawArrays(gl.TRIANGLES,0,hallCount);gl.disable(gl.POLYGON_OFFSET_FILL);gl.colorMask(true,true,true,true);gl.depthFunc(gl.LEQUAL);
 common(hallPr);gl.uniform1f(hallPr.u.tm,clock);gl.uniform1f(hallPr.u.RH,HT);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,decorTex);gl.uniform1i(hallPr.u.decor,0);
 gl.bindVertexArray(hallVao);gl.drawArrays(gl.TRIANGLES,0,hallCount);gl.depthFunc(gl.LESS);
 common(charPr);gl.bindTexture(gl.TEXTURE_2D,atlasTex);gl.uniform1i(charPr.u.atlas,0);gl.bindVertexArray(heroVao);
 for(const k of [...chars].sort((a,b)=>solid(b,c.eye)-solid(a,c.eye))){const vis=solid(k,c.eye);if(vis<.03)continue;setPose(k);const a=PI-k.h,ca=cos(a),sa=sin(a),cr=cos(k.roll),sr=sin(k.roll),cp=cos(k.pit),sp=sin(k.pit);
  // turn to the heading, then lean into corners and with acceleration, pivoting on the floor under him
  const R=[ca*cr,sa*cr,-sr, ca*sr*sp-sa*cp,sa*sr*sp+ca*cp,cr*sp, ca*sr*cp+sa*sp,sa*sr*cp-ca*sp,cr*cp].map(v=>v*SC),ox=-1.25,oz=.238;
  gl.uniformMatrix4fv(charPr.u.model,false,new Float32Array([R[0],R[1],R[2],0,R[3],R[4],R[5],0,R[6],R[7],R[8],0,k.x+R[0]*ox+R[6]*oz,k.y+R[1]*ox+R[7]*oz,k.z+R[2]*ox+R[8]*oz,1]));gl.uniform4fv(charPr.u.B,pose);
  for(const nm of ['sweater','hair','skin','trousers','shirt'])gl.uniform3fv(charPr.u[nm],k[nm]);
  // faded: lay down the nearest surface first, then blend only that, so no insides show through
  const tri=()=>gl.drawElements(gl.TRIANGLES,info.indices,gl.UNSIGNED_INT,0);if(vis>.97)tri();else{gl.colorMask(false,false,false,false);tri();gl.colorMask(true,true,true,true);gl.depthFunc(gl.LEQUAL);gl.enable(gl.BLEND);gl.blendColor(0,0,0,vis);gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA);tri();gl.disable(gl.BLEND);gl.depthFunc(gl.LESS)}}
 gl.useProgram(glowPr.p);gl.uniformMatrix4fv(glowPr.u.vp,false,vp);gl.uniform3f(glowPr.u.rt,view[0],view[4],view[8]);gl.uniform3f(glowPr.u.upv,view[1],view[5],view[9]);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);gl.bindVertexArray(glowVao);
 for(const g of glows){gl.uniform3fv(glowPr.u.pos,g.p);gl.uniform1f(glowPr.u.size,g.r);gl.uniform3fv(glowPr.u.colr,g.c);gl.drawArrays(gl.TRIANGLES,0,6)}
 // dust: specks that drift and catch the light only while they are in a beam
 for(const m of motes){const t=clock*.22+m.f*9,q=[m.p[0]+.14*sin(t*1.3+m.f*7),m.p[1]+.14*cos(t+m.f*3),m.p[2]+.09*sin(t*.7+m.f*5)];if(!inBeam(...q))continue;const tw=.3+.7*(.5+.5*sin(clock*1.6+m.f*40))**2;
  gl.uniform3fv(glowPr.u.pos,q);gl.uniform1f(glowPr.u.size,m.s);gl.uniform3f(glowPr.u.colr,1.5*tw,1.25*tw,.85*tw);gl.drawArrays(gl.TRIANGLES,0,6)}
 gl.disable(gl.BLEND);gl.depthMask(true);gl.bindVertexArray(null)}
let last=0;function loop(t){const dt=min(.05,(t-last)/1000||0);last=t;update(dt);draw();requestAnimationFrame(loop)}
(async()=>{const im=new Image;im.src=DATA.atlas;await im.decode();atlasTex=tex(im);decorTex=tex(art(im));
 $('start').onclick=()=>{$('title').style.display='none';reset()};addEventListener('keydown',e=>{if(e.code==='Enter'&&state==='intro')$('start').onclick()});
 if(!testing)story();
 // test hook: place the player, run the clock, optionally use a free camera, and return a picture
 window.demo={pos:()=>[player.x,player.y,state,player.seat],boxes:()=>BOXES,shot(o){Object.assign(player,{x:o.x??player.x,y:o.y??player.y,h:o.h??player.h});
  if(o.size)[TW,TH]=o.size;if(o.sit)Object.assign(player,{x:SEAT[0],y:SEAT[1],h:0,seat:1,rise:0,vx:0,vy:0});else if(o.x!==undefined){player.seat=0;player.rise=0}if(o.v!==undefined){player.vx=sin(player.h)*o.v;player.vy=cos(player.h)*o.v}
  player.z=floorZ(player.x,player.y);if(o.x!==undefined||o.sit){camX=player.x;camY=player.y;camZ=player.z}camYaw=o.yaw??(o.keep?camYaw:player.h);camPitch=o.pitch??.1;free=o.cam||null;state='play';lastLook=o.auto?-9:1e9;$('title').style.display='none';
  sim={f:o.f??((o.v||0)>0?1:0),r:o.r??0,run:o.run??((o.v||0)>2),to:o.to};
  for(let i=0;i<(o.steps??60);i++){update(1/60);if(o.x!==undefined&&!o.move){player.x=o.x;player.y=o.y;camX=o.x;camY=o.y}}draw();return cv.toDataURL('image/jpeg',.93).split(',')[1]}};
 if(!testing)requestAnimationFrame(loop);else draw();window.ready=true})();
