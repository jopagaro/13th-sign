// Geometry helpers: everything the grounds are built from. Included by courtyard.js ahead of scene.js.
// ---------- geometry helpers ----------
// a vertex is 13 numbers: position, normal, uv, material, ambient shade, three free parameters for the material
// G is solid, GD holds panels that cut their own outline in the shader (doors, windows, dials), GC holds leaves and other see-through sheets
const G=[],GC=[],GD=[],CUTS=new Set([37,38,39,40,49,53]);let TG=G,AO=1,PAR=[0,0,0];
const late=f=>{TG=GC;f();TG=G};   // cut-out surfaces (trees, ironwork) are kept apart so they cast no solid shadows
function quad(a,b,c,d,m,uv,nn){const n=nn||norm(cross(sub(b,a),sub(d,a)));uv=uv||[0,0,1,1];const U=[[uv[0],uv[3]],[uv[2],uv[3]],[uv[2],uv[1]],[uv[0],uv[1]]],P=[a,b,c,d];const T=TG===G&&CUTS.has(m)?GD:TG;for(const i of [0,1,2,0,2,3])T.push(...P[i],...n,...U[i],m,AO,...PAR)}
const tri=(a,b,c,m)=>quad(a,b,c,c,m);
function box(xa,ya,za,xb,yb,zb,m){const x0=min(xa,xb),x1=max(xa,xb),y0=min(ya,yb),y1=max(ya,yb),z0=min(za,zb),z1=max(za,zb),p=(x,y,z)=>[x,y,z];
 quad(p(x0,y0,z0),p(x1,y0,z0),p(x1,y0,z1),p(x0,y0,z1),m);quad(p(x1,y1,z0),p(x0,y1,z0),p(x0,y1,z1),p(x1,y1,z1),m);
 quad(p(x0,y1,z0),p(x0,y0,z0),p(x0,y0,z1),p(x0,y1,z1),m);quad(p(x1,y0,z0),p(x1,y1,z0),p(x1,y1,z1),p(x1,y0,z1),m);
 quad(p(x0,y0,z1),p(x1,y0,z1),p(x1,y1,z1),p(x0,y1,z1),m);quad(p(x0,y1,z0),p(x1,y1,z0),p(x1,y0,z0),p(x0,y0,z0),m)}
const cell=(i,a=0,b=0,c=1,d=1)=>[(i%4+a)/4,(floor(i/4)+b)/4,(i%4+c)/4,(floor(i/4)+d)/4];
// upright panels: px lies in a plane of constant x and faces dir along x, py likewise for y; pictures on them read left to right for whoever faces them
function px(x,dir,y0,y1,z0,z1,m,uv){const [a,b]=dir>0?[min(y0,y1),max(y0,y1)]:[max(y0,y1),min(y0,y1)];quad([x,a,z0],[x,b,z0],[x,b,z1],[x,a,z1],m,uv)}
function py(y,dir,x0,x1,z0,z1,m,uv){const [a,b]=dir<0?[min(x0,x1),max(x0,x1)]:[max(x0,x1),min(x0,x1)];quad([a,y,z0],[b,y,z0],[b,y,z1],[a,y,z1],m,uv)}
function pz(z,x0,y0,x1,y1,m,uv){quad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],m,uv)}
// things placed against a wall: the wall is the plane ax = pos, dir points out of it; t runs along it, d is the distance out
const onWall=(ax,pos,dir,c)=>(d0,d1,t0,t1,z0,z1,m)=>{const a=pos+dir*d0,b=pos+dir*d1;ax==='x'?box(a,c+t0,z0,b,c+t1,z1,m):box(c+t0,a,z0,c+t1,b,z1,m)};
const P3=(ax,pos,dir)=>(t,d,z)=>ax==='x'?[pos+dir*d,t,z]:[t,pos+dir*d,z];
const panel=(ax,pos,dir,d,a0,a1,z0,z1,m,uv)=>ax==='x'?px(pos+dir*d,dir,a0,a1,z0,z1,m,uv):py(pos+dir*d,dir,a0,a1,z0,z1,m,uv);
// the stone sides of an arched doorway, th deep, from z0 to the springing
function reveal(ax,pos,dir,c,W,z0,zs,th){const P=P3(ax,pos,dir);for(const s of [-1,1]){const t=c+s*W/2;quad(P(t,0,z0),P(t,-th,z0),P(t,-th,zs),P(t,0,zs),32,0,ax==='x'?[0,-s,0]:[-s,0,0])}}
// two oak leaves filling a pointed opening, each in a list of its own so that it can swing about its jamb. d is how far out of the wall they hang
const LEAVES=[];
function doorLeaves(name,ax,pos,dir,c,W,z0,zs,top,d){const keep=TG,P=P3(ax,pos,dir);for(const s of [-1,1]){const V=[];TG=V;PAR=[W,zs-z0,0];const a=c+min(0,s*W/2),b=c+max(0,s*W/2),u=dir*(ax==='x'?1:-1);
  for(const [dd,f] of [[d,1],[d-.06,-1]]){const [p,q]=(ax==='x')===(dir*f>0)?[a,b]:[b,a];quad(P(p,dd,z0),P(q,dd,z0),P(q,dd,top),P(p,dd,top),49,[u*(p-c),top-z0,u*(q-c),0])}
  PAR=[0,0,0];const zt=zs+rise(W)-.03;quad(P(c,d-.06,z0),P(c,d,z0),P(c,d,zt),P(c,d-.06,zt),13,0,ax==='x'?[0,-s,0]:[-s,0,0]);
  const h=P(c+s*W/2,d-.03,0);LEAVES.push({name,V,hinge:[h[0],h[1]],turn:(ax==='x'?1:-1)*dir*s*1.62})}TG=keep}
// an n-sided post or cone, and a square rod between two points
function prism(cx,cy,r0,r1,z0,z1,n,m,rot=0){for(let i=0;i<n;i++){const a=rot+i/n*2*PI,b=rot+(i+1)/n*2*PI,p=(r,t,z)=>[cx+r*cos(t),cy+r*sin(t),z];
 quad(p(r0,a,z0),p(r0,b,z0),p(r1,b,z1),p(r1,a,z1),m);if(r1>0)tri(p(r1,a,z1),p(r1,b,z1),[cx,cy,z1],m)}}
function rod(a,b,t,m){const d=norm(sub(b,a)),u=norm(cross(d,abs(d[2])>.9?[1,0,0]:[0,0,1])),v=cross(d,u),c=(p,i)=>{const s=[[1,1],[-1,1],[-1,-1],[1,-1]][i&3];return [p[0]+(u[0]*s[0]+v[0]*s[1])*t,p[1]+(u[1]*s[0]+v[1]*s[1])*t,p[2]+(u[2]*s[0]+v[2]*s[1])*t]};
 for(let i=0;i<4;i++)quad(c(a,i),c(a,i+1),c(b,i+1),c(b,i),m)}
// pointed arches. archPts gives half the curve from the springing to the apex as [offset from the centre line, height above the springing]
const CR=.25,rise=(W,cr=CR)=>W*sqrt((.5+cr)**2-cr*cr);
function archPts(W,cr=CR,grow=0,n=7){const cc=cr*W,R=W/2+cc+grow,A=acos(cc/R),o=[];for(let i=0;i<=n;i++){const a=A*i/n;o.push([R*cos(a)-cc,R*sin(a)])}return o}
// the wall above an arched opening (both faces and the soffit), from the springing up to ztop; th is the wall thickness behind the face
function archWall(ax,pos,dir,c,W,zs,ztop,th,m,ms,cr=CR){const P=P3(ax,pos,dir),pts=archPts(W,cr);
 for(const s of [-1,1])for(let i=0;i<pts.length-1;i++){const [t0,h0]=pts[i],[t1,h1]=pts[i+1],a=c+s*t0,b=c+s*t1;
  for(const d of [0,-th])quad(P(a,d,zs+h0),P(b,d,zs+h1),P(b,d,ztop),P(a,d,ztop),m);quad(P(a,0,zs+h0),P(b,0,zs+h1),P(b,-th,zs+h1),P(a,-th,zs+h0),ms)}}
// a raised stone moulding round an arched opening: wd wide, standing dp proud of the wall
function archRing(ax,pos,dir,c,W,z0,zs,wd,dp,m,cr=CR){const P=P3(ax,pos,dir),a=archPts(W,cr),b=archPts(W,cr,wd),B=onWall(ax,pos,dir,c);
 for(const s of [-1,1]){if(zs>z0)B(0,dp,s*W/2,s*(W/2+wd),z0,zs,m);
  for(let i=0;i<7;i++){const q=(p,d)=>P(c+s*p[0],d,zs+p[1]);quad(q(a[i],dp),q(b[i],dp),q(b[i+1],dp),q(a[i+1],dp),m);quad(q(b[i],0),q(b[i],dp),q(b[i+1],dp),q(b[i+1],0),m);quad(q(a[i],0),q(a[i],dp),q(a[i+1],dp),q(a[i+1],0),m)}}}
function ringFrame(ax,pos,dir,c,zc,R,wd,dp,m,n=28){const P=P3(ax,pos,dir);for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI,q=(r,t,d)=>P(c+r*cos(t),d,zc+r*sin(t));
 quad(q(R,a,dp),q(R+wd,a,dp),q(R+wd,b,dp),q(R,b,dp),m);quad(q(R,a,0),q(R,a,dp),q(R,b,dp),q(R,b,0),m);quad(q(R+wd,a,0),q(R+wd,a,dp),q(R+wd,b,dp),q(R+wd,b,0),m)}}
// an arched window: the glazing is one panel whose material draws the tracery; the stone frame and sill are real
function awin(ax,pos,dir,c,W,z0,zs,k,seed=0,cr=CR){const H=zs-z0+rise(W,cr)+.03;PAR=[W,zs-z0,seed];panel(ax,pos,dir,.012,c-W/2-.02,c+W/2+.02,z0,z0+H,k,[-W/2-.02,H,W/2+.02,0]);PAR=[0,0,0];
 archRing(ax,pos,dir,c,W,z0,zs,.15,.1,32,cr);onWall(ax,pos,dir,c)(0,.17,-W/2-.22,W/2+.22,z0-.14,z0,32)}
// a square-headed window of n lights with stone mullions, sill and hood mould
function mwin(ax,pos,dir,c,z0,w,h,lit,seed=0,tr=0){const B=onWall(ax,pos,dir,c),n=max(1,round(w/.56));PAR=[w,h,seed];panel(ax,pos,dir,.015,c-w/2,c+w/2,z0,z0+h,lit?46:45,[0,h,w,0]);PAR=[0,0,0];
 B(0,.1,-w/2-.13,-w/2,z0,z0+h,32);B(0,.1,w/2,w/2+.13,z0,z0+h,32);B(0,.1,-w/2-.13,w/2+.13,z0+h,z0+h+.14,32);B(0,.17,-w/2-.2,w/2+.2,z0-.13,z0,32);
 for(let i=1;i<n;i++){const t=-w/2+w*i/n;B(0,.085,t-.04,t+.04,z0,z0+h,32)}if(tr)B(0,.085,-w/2,w/2,z0+h*.62-.04,z0+h*.62+.04,32);
 B(0,.16,-w/2-.26,w/2+.26,z0+h+.2,z0+h+.27,32);B(0,.16,-w/2-.26,-w/2-.19,z0+h-.12,z0+h+.2,32);B(0,.16,w/2+.19,w/2+.26,z0+h-.12,z0+h+.2,32)}
// a painted timber window in a stone frame: cols by rows of panes, as the classroom draws it from inside
function swin(ax,pos,dir,c,z0,w,h,lit,seed,cols=3,rows=5){const B=onWall(ax,pos,dir,c);PAR=[w,h,-1-seed];panel(ax,pos,dir,.012,c-w/2,c+w/2,z0,z0+h,lit?46:45,[0,h,w,0]);PAR=[0,0,0];
 for(const s of [-1,1]){B(0,.10,s*w/2,s*(w/2+.14),z0,z0+h,32);B(0,.05,s*w/2,s*(w/2-.05),z0,z0+h,57)}B(0,.10,-w/2-.14,w/2+.14,z0+h,z0+h+.16,32);B(0,.17,-w/2-.2,w/2+.2,z0-.14,z0,32);B(0,.05,-w/2,w/2,z0,z0+.06,57);B(0,.05,-w/2,w/2,z0+h-.05,z0+h,57);
 for(let i=1;i<cols;i++){const t=-w/2+w*i/cols;B(0,.035,t-.014,t+.014,z0,z0+h,57)}for(let j=1;j<rows;j++){const z=z0+h*j/rows,k=j===3?.026:.014;B(0,j===3?.05:.035,-w/2,w/2,z-k,z+k,57)}}
// a stepped buttress: stages are [depth, top], each finished with a sloping stone weathering
function buttress(ax,pos,dir,c,w,stages){const P=P3(ax,pos,dir),B=onWall(ax,pos,dir,c);let z=0;stages.forEach(([d,zt],i)=>{B(0,d,-w/2,w/2,z,zt,32);const dn=i+1<stages.length?stages[i+1][0]:0,zz=zt+(d-dn)*1.3;
  quad(P(c-w/2,d,zt),P(c+w/2,d,zt),P(c+w/2,dn,zz),P(c-w/2,dn,zz),32);for(const s of [-1,1])tri(P(c+s*w/2,d,zt),P(c+s*w/2,dn,zz),P(c+s*w/2,dn,zt),32);z=zt})}
// a battlemented parapet along the top of a wall
function battle(ax,pos,dir,a0,a1,z,m=32,mw=.8,gw=.55,hh=.6){const B=onWall(ax,pos,dir,0);B(-.4,.1,a0,a1,z,z+.45,m);B(-.44,.16,a0,a1,z+.45,z+.53,m);const n=max(1,round((a1-a0+gw)/(mw+gw))),st=(a1-a0+gw)/n;
 for(let i=0;i<n;i++){const t=a0+i*st;B(-.4,.1,t,t+st-gw,z+.53,z+.53+hh,m);B(-.44,.15,t-.03,t+st-gw+.03,z+.53+hh,z+.6+hh,m)}}
// a cast-iron rainwater pipe with a square head and wall brackets, from z1 down to z0 (with a shoe at the foot if it reaches the ground)
function pipe(ax,pos,dir,c,z0,z1){const P=P3(ax,pos,dir),B=onWall(ax,pos,dir,c),p=P(c,.10,0);prism(p[0],p[1],.048,.048,z0+(z0?0:.14),z1,8,44);B(0,.22,-.15,.15,z1,z1+.30,44);B(0,.25,-.18,.18,z1+.30,z1+.35,44);
 for(let z=z0+.5;z<z1-.2;z+=1.7){prism(p[0],p[1],.062,.062,z,z+.07,8,44);B(0,.12,-.11,.11,z+.01,z+.06,44)}if(!z0)rod(P(c,.10,.16),P(c,.22,.07),.045,44)}
// a bicycle leaning on a wall: wheels, diamond frame, saddle and bars. It stands along the wall, tipped toward it
function bicycle(ax,pos,dir,c,f=1){const P=P3(ax,pos,dir),q=(t,z,o=0)=>P(c+f*t,.40-z*.22+o,z),R=.335,bar=(a,b,t,m=44)=>rod(a,b,t,m),n=22;
 for(const w of [-.52,.52]){for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI,e=t=>q(w+R*cos(t),R+.005+R*sin(t)),g=t=>q(w+(R-.03)*cos(t),R+.005+(R-.03)*sin(t));bar(e(a),e(b),.016,62);bar(g(a),g(b),.007,61)}for(let i=0;i<9;i++){const a=i/9*2*PI;bar(q(w,R),q(w+.31*cos(a),R+.31*sin(a)),.0018,61)}bar(q(w,R,-.05),q(w,R,.05),.016,61)}
 const bb=q(-.06,.29),st=q(-.20,.80),ht=q(.34,.80),hb=q(.37,.68);bar(bb,st,.015,63);bar(st,ht,.015,63);bar(hb,bb,.017,63);bar(ht,hb,.018,63);for(const o of [-.045,.045]){bar(q(-.52,R,o),q(-.06,.29,o*.5),.009,63);bar(q(-.52,R,o),q(-.20,.78,o*.5),.008,63);bar(q(.52,R,o),q(.375,.69,o*.5),.011,63)}
 bar(st,q(-.225,.93),.012,61);bar(q(-.36,.955),q(-.08,.965),.045,13);bar(ht,q(.325,.93),.012,61);bar(q(.36,.93,-.24),q(.36,.93,.24),.012,61);for(const o of [-.24,.24])bar(q(.36,.93,o),q(.22,.90,o),.015,62);bar(q(-.06,.29,-.09),q(-.06,.29,.09),.012,61);for(const [t,z,o] of [[.03,.14,.11],[-.15,.44,-.11]]){bar(q(-.06,.29,o*.8),q(t,z,o*.8),.009,61);bar(q(t-.04,z,o),q(t+.04,z,o*1.4),.014,62)}for(let i=0;i<n/2;i++){const a=i/n*4*PI,b=(i+1)/n*4*PI;bar(q(-.06+.085*cos(a),.29+.085*sin(a),.05),q(-.06+.085*cos(b),.29+.085*sin(b),.05),.006,61)}}
// an iron lamp post with a four-sided lantern
function lampPost(x,y,i=7){box(x-.17,y-.17,0,x+.17,y+.17,.12,44);prism(x,y,.13,.09,.12,.9,8,44);prism(x,y,.115,.115,.9,.98,8,44);prism(x,y,.055,.045,.98,2.78,8,44);prism(x,y,.09,.09,2.78,2.85,8,44);
 box(x-.3,y-.018,2.6,x+.3,y+.018,2.64,44);prism(x,y,.05,.2,2.85,3.0,4,44,PI/4);
 const q=(r,z,k)=>[x+r*[1,-1,-1,1][k&3],y+r*[1,1,-1,-1][k&3],z];for(let k=0;k<4;k++){quad(q(.12,3.0,k),q(.12,3.0,k+1),q(.2,3.42,k+1),q(.2,3.42,k),6);rod(q(.12,3.0,k),q(.2,3.42,k),.013,44)}
 prism(x,y,.31,.31,3.42,3.45,4,44,PI/4);prism(x,y,.31,.06,3.45,3.66,4,44,PI/4);prism(x,y,.035,0,3.66,3.86,4,44,PI/4);
 lamp([x,y,3.2],i,WARM,{p:[x,y,3.22],r:1.7},ZONE);block(x-.17,y-.17,x+.17,y+.17,.2,0)}
// a lantern on a wall bracket, and one hanging from a ceiling; lit says whether it also gets a light of its own
function lantern(x,y,z,g=.9){box(x-.12,y-.12,z-.2,x+.12,y+.12,z-.17,44);box(x-.1,y-.1,z-.17,x+.1,y+.1,z+.16,6);box(x-.13,y-.13,z+.16,x+.13,y+.13,z+.19,44);prism(x,y,.18,.03,z+.19,z+.32,4,44,PI/4);
 for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])box(x+a*.1-.012,y+b*.1-.012,z-.17,x+a*.1+.012,y+b*.1+.012,z+.16,44);glows.push({p:[x,y,z],r:g,c:WARM})}
function wallLantern(ax,pos,dir,c,z){const P=P3(ax,pos,dir),B=onWall(ax,pos,dir,c);B(0,.03,-.06,.06,z-.25,z+.5,44);rod(P(c,0,z+.45),P(c,.36,z+.45),.016,44);rod(P(c,0,z+.1),P(c,.3,z+.45),.012,44);const p=P(c,.36,z);rod(P(c,.36,z+.45),P(c,.36,z+.32),.01,44);lantern(p[0],p[1],z)}
function hangLantern(x,y,z,top,i,r=1.1){rod([x,y,z+.32],[x,y,top],.012,44);lantern(x,y,z,r);if(i)lamp([x,y,z-.02],i,WARM,null,ZONE)}
// a slatted bench against a wall, a clipped hedge, a planter with a cone of yew
function bench(ax,pos,dir,c,L=1.9){const B=onWall(ax,pos,dir,c),h=L/2;for(const d of [.1,.24,.38])B(d,d+.11,-h,h,.43,.47,13);for(const z of [.6,.74,.88])B(.03,.065,-h,h,z,z+.1,13);
 for(const s of [-h+.02,h-.08]){B(.02,.08,s,s+.06,0,.98,44);B(.44,.5,s,s+.06,0,.43,44);B(.02,.5,s,s+.06,.39,.43,44);B(.02,.52,s,s+.06,.62,.66,44)}
 const b=pos+dir*.55;ax==='x'?block(pos,c-h,b,c+h,.2,.45):block(c-h,pos,c+h,b,.2,.45)}
function hedge(x0,y0,x1,y1,h=1){box(x0,y0,0,x1,y1,h-.08,43);box(x0+.07,y0+.07,h-.08,x1-.07,y1-.07,h,43);block(x0,y0,x1,y1,.22,h)}
function yew(x,y,h=1.9){box(x-.32,y-.32,0,x+.32,y+.32,.46,32);box(x-.36,y-.36,.46,x+.36,y+.36,.54,32);prism(x,y,.36,.3,.54,.9,10,43);prism(x,y,.3,.03,.9,.54+h,10,43);block(x-.32,y-.32,x+.32,y+.32,.2,1.4)}
// a band of bronze hoop about a centre, tilted so that its axis is ax
function hoop(c,R,ax,wd,m,n=32){const u=norm(cross(ax,abs(ax[2])>.9?[1,0,0]:[0,0,1])),v=cross(ax,u),p=(t,r,o)=>[0,1,2].map(i=>c[i]+(u[i]*cos(t)+v[i]*sin(t))*r+ax[i]*o);
 for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI;quad(p(a,R,-wd),p(b,R,-wd),p(b,R,wd),p(a,R,wd),m);quad(p(a,R-wd*.7,0),p(b,R-wd*.7,0),p(b,R+wd*.7,0),p(a,R+wd*.7,0),m)}}
let seed=11;const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647};
