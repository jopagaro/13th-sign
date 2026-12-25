// ---------- the place ----------
// A concrete basement. You come in by a service corridor (y < 0) and step down into it, push through a plastic strip curtain and pass
// under a steel mezzanine into the hall (x -7..7, y 0..20, 6.2 m high). Lit glass dance floor in the middle, DJ platform and a wall of
// tubes at the far end, raw steel bar on the right under a projection, booths on the left under the walkway, the bikes in the far left
// corner by the roller door, a caged machine room in the far right corner. Stairs by the bar go up to the walkway.
const HX=7,HY=20,HH=6.2,MZ=3,MT=.24,MW=2.6,MY=13.4,CX=1.3,CY=-12,CH=2.8,CH2=3.45,LZ=.85,DX=3,DY0=5.2,DY1=13.2,DZ=.14,SXa=5.65,SXb=6.95,RUNS=.27,RISE=MZ/18,YB=MW+17*RUNS,PX=2.4,PY0=16.7,PZ=1.1,NC=29,BPS=140/60;
const START={x:0,y:-10.6,h:0},GOAL={x:-3.75,y:15.35,r:1.25,label:'Gemma · by the bikes'};
const em=(i,s)=>[i,s,i,s];let _s=13;const rnd=()=>(_s=(_s*16807)%2147483647)/2147483647;
// an upholstered pad: a rounded section in x and z run along y, closed at both ends
function cushion(x0,x1,y0,y1,z0,z1,m,r=.06){const S=[],cx=[x1-r,x0+r,x0+r,x1-r],cz=[z1-r,z1-r,z0+r,z0+r];for(let c=0;c<4;c++)for(let i=0;i<=4;i++){const a=(c+i/4)*PI/2;S.push([cx[c]+cos(a)*r,cz[c]+sin(a)*r])}
 const e=.035,rows=[[y0,.82],[y0+e*.4,.95],[y0+e,1],[y1-e,1],[y1-e*.4,.95],[y1,.82]],mx=(x0+x1)/2,mz=(z0+z1)/2;grid(rows.map(([y,k])=>S.map(([x,z])=>[mx+(x-mx)*k,y,mz+(z-mz)*k])),m,{wrapJ:1});
 for(const [y,k] of [rows[0],rows[5]])for(let i=0;i<S.length;i++){const a=S[i],b=S[(i+1)%S.length];tri([mx,y,mz],[mx+(a[0]-mx)*k,y,mz+(a[1]-mz)*k],[mx+(b[0]-mx)*k,y,mz+(b[1]-mz)*k],m)}}
// a rectangular bar between two points (hh is its depth in the "up" direction)
function bar(a,b,w,hh,m,up){const [f]=frames([a,b],up),u=mul(f.u,hh/2),v=mul(f.v,w/2),c=(p,s,t)=>add(p,add(mul(u,s),mul(v,t)));
 const A=[c(a,-1,-1),c(a,-1,1),c(a,1,1),c(a,1,-1)],B=[c(b,-1,-1),c(b,-1,1),c(b,1,1),c(b,1,-1)];for(let i=0;i<4;i++){const j=(i+1)%4;quad(A[i],A[j],B[j],B[i],m)}quad(A[0],A[3],A[2],A[1],m);quad(B[0],B[1],B[2],B[3],m)}
// a steel H column on a bolted base plate
function hcol(x,y,z0,z1){box(x-.1,y-.11,z0,x+.1,y-.094,z1,45);box(x-.1,y+.094,z0,x+.1,y+.11,z1,45);box(x-.008,y-.1,z0,x+.008,y+.1,z1,45);box(x-.17,y-.18,z0,x+.17,y+.18,z0+.02,61);
 for(const [a,b] of [[-.13,-.14],[.13,-.14],[-.13,.14],[.13,.14]])cbox(x+a,y+b,z0+.03,.035,.035,.03,62)}
// a chrome rail on posts along a line of floor points, black mesh between the posts
function railing(pts,o={}){const hh=o.h||1.05,up=(p,d)=>[p[0],p[1],p[2]+d];tube(pts.map(p=>up(p,hh)),.026,34,8);tube(pts.map(p=>up(p,.55)),.013,34,5);tube(pts.map(p=>up(p,.1)),.013,34,5);
 for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],n=max(1,Math.ceil(hypot(b[0]-a[0],b[1]-a[1])/1.35));for(let j=i?1:0;j<=n;j++){const p=lerp3(a,b,j/n);cyl(p,up(p,hh),.021,34,7);cyl(p,up(p,.012),.05,34,8)}
  if(o.mesh!==0)trans(()=>quad(up(a,.1),up(b,.1),up(b,hh-.02),up(a,hh-.02),35))}}
// round galvanised duct between two points with joint flanges and strap hangers up to zc
function duct(a,b,r,zc){const len=hypot(...sub(b,a));tube([a,b],r,33,16,{us:len,caps:1});const n=max(1,round(len/1.5));
 for(let i=0;i<=n;i++){const p=lerp3(a,b,i/n),t=norm(sub(b,a));cyl(sub(p,mul(t,.025)),add(p,mul(t,.025)),r+.03,33,16);
  if(zc&&i<n){const q=lerp3(a,b,(i+.5)/n);for(const s of [-1,1]){const o=mul(norm(cross(t,[0,0,1])),s*(r+.012));box(q[0]+o[0]-.012,q[1]+o[1]-.012,q[2],q[0]+o[0]+.012,q[1]+o[1]+.012,zc,62)}cyl(sub(q,mul(t,.02)),add(q,mul(t,.02)),r+.012,62,16)}}}
// a fluorescent tube on a batten; i picks the colour
function ftube(a,b,i,s,back){const t=norm(sub(b,a));tube([a,b],.019,40,6,{us:0,vs:0,u0:i,v0:s,caps:1});for(const p of [a,b])cyl(sub(p,mul(t,.03)),add(p,mul(t,.03)),.026,62,6);
 const o=mul(back,.045),m=lerp3(a,b,.5),l=hypot(...sub(b,a))+.1,w=.07;bar(add(sub(a,mul(t,.05)),o),add(add(b,mul(t,.05)),o),w,.04,60,back)}
// a caged bulkhead lamp on a wall; n is the outward direction
function bulkhead(p,n,i,s){const u=abs(n[2])>.5?[1,0,0]:[0,0,1],v=cross(n,u),P=(a,b,c)=>add(p,add(mul(n,a),add(mul(u,b),mul(v,c))));
 const bx=(a0,a1,b0,b1,c0,c1,m,uv)=>{const q=[P(a0,b0,c0),P(a1,b1,c1)];box(q[0][0],q[0][1],q[0][2],q[1][0],q[1][1],q[1][2],m,uv)};
 bx(0,.04,-.11,.11,-.16,.16,61);bx(.04,.1,-.075,.075,-.125,.125,40,em(i,s));for(const c of [-.08,0,.08])bx(.03,.125,-.09,.09,c-.006,c+.006,60);bx(.115,.127,-.008,.008,-.14,.14,60);glow(P(.12,0,0),.45,EMC[i],.5)}
const EMC=[BLUE,CYAN,ICE,WHITE,VIOLET,GREEN,AMBER,RED,SODIUM];
// one cathode-ray set, built facing -y and then turned (yaw) and tipped (tilt > 0 looks down). w is the width over the case.
function crt(x,y,z,yaw,w,vr,o={}){const hg=w*.84,d=w*.9,b=w*.065,bb=w*.13,cm=o.case??44,sd=o.seed??floor(rnd()*40),f=.07;
 group(()=>{box(-w/2,0,0,-w/2+b,f,hg,cm);box(w/2-b,0,0,w/2,f,hg,cm);box(-w/2+b,0,hg-b,w/2-b,f,hg,cm);box(-w/2+b,0,0,w/2-b,f,bb,cm);
  uq([-w/2+b,.03,bb],[w/2-b,.03,bb],[w/2-b,.03,hg-b],[-w/2+b,.03,hg-b],37,2*vr,4*sd,2*vr+1,4*sd+1);
  box(-w/2,f,0,w/2,d*.34,hg,cm);const y0=d*.34,y1=d,a=[[-w/2,0],[w/2,0],[w/2,hg],[-w/2,hg]],k=[[-w*.3,hg*.12],[w*.3,hg*.12],[w*.3,hg*.72],[-w*.3,hg*.72]];
  for(let i=0;i<4;i++){const j=(i+1)%4;quad([a[i][0],y0,a[i][1]],[a[j][0],y0,a[j][1]],[k[j][0],y1,k[j][1]],[k[i][0],y1,k[i][1]],cm)}quad([k[0][0],y1,k[0][1]],[k[1][0],y1,k[1][1]],[k[2][0],y1,k[2][1]],[k[3][0],y1,k[3][1]],60);
  box(w*.34,-.004,bb*.36,w*.34+.014,.002,bb*.36+.014,40,em(vr===8?6:5,1.6));for(let i=0;i<3;i++)box(w*.1+i*.04,-.004,bb*.3,w*.1+i*.04+.022,.002,bb*.3+.022,60);
  if(o.base){box(-w*.22,d*.12,-.035,w*.22,d*.62,0,cm);box(-w*.3,d*.05,-.06,w*.3,d*.7,-.035,cm)}},m3(rotZ(yaw),rotX(o.tilt||0)),[x,y,z+(o.base?.06:0)])}
// a full-face helmet: turned shell, dark visor band across the front (the front is -y before it is turned)
function helmet(x,y,z,yaw,m){group(()=>{lathe([0,0,0],[0,0,1],[[.085,0],[.118,.03],[.132,.09],[.134,.15],[.122,.21],[.09,.25],[.04,.268],[0,.27]],m,14);
  const P=[];for(let i=0;i<=8;i++){const a=-PI/2-1.1+2.2*i/8;P.push([[cos(a)*.134,sin(a)*.134,.1],[cos(a)*.137,sin(a)*.137,.14],[cos(a)*.131,sin(a)*.131,.185]])}grid(P,12)},rotZ(yaw),[x,y,z])}
// a loudspeaker cabinet facing -y before it is turned: tolex box, steel grille, corner caps
function speaker(x,y,z,yaw,w,hg,d,cones=1){group(()=>{box(-w/2,0,0,w/2,d,hg,42);uq([-w/2+.04,-.006,.04],[w/2-.04,-.006,.04],[w/2-.04,-.006,hg-.04],[-w/2+.04,-.006,hg-.04],43,0,0,1,cones);
  for(const sx of [-1,1])box(sx*(w/2-.012)-.012,-.012,0,sx*(w/2-.012)+.012,d,.024,75),box(sx*(w/2-.012)-.012,-.012,hg-.024,sx*(w/2-.012)+.012,d,hg,75),box(sx*(w/2-.012)-.012,-.012,0,sx*(w/2-.012)+.012,.012,hg,75);box(-w/2,-.012,0,w/2,.012,.024,75);box(-w/2,-.012,hg-.024,w/2,.012,hg,75);
  for(const sx of [-1,1])for(const sz of [0,1])cbox(sx*(w/2-.02),0,sz?hg-.02:.02,.07,.05,.07,62);for(const sx of [-1,1])box(sx*w/2-.006,d*.4,hg*.45,sx*w/2+.006,d*.6,hg*.55,60)},rotZ(yaw),[x,y,z])}
// a parcan on a yoke under a truss, throwing a beam down to a point on the floor
function parcan(p,to,i){const t=norm(sub(to,p)),e=add(p,mul(t,.34));tube([p,e],[.085,.12],60,10,{caps:1});cyl(add(e,mul(t,.001)),add(e,mul(t,.006)),.105,40,10,{us:0,vs:0,u0:i,v0:2.2});
 box(p[0]-.14,p[1]-.012,p[2]+.02,p[0]+.14,p[1]+.012,p[2]+.2,60);glow(e,.42,EMC[i],.55);
 trans(()=>{const far=sub(to,[0,0,to[2]-.02]),L=hypot(...sub(far,e)),P=[];for(let s=0;s<=4;s++){const c=add(e,mul(t,L*s/4)),r=.1+.95*s/4,[f]=frames([e,far]),row=[];for(let j=0;j<14;j++){const a=j/14*2*PI;row.push(add(c,add(mul(f.u,cos(a)*r),mul(f.v,sin(a)*r))))}P.push(row)}
  grid(P,41,{wrapJ:1,us:0,vs:0,u0:i,v0:1});for(let k=G.length-9*6*14*4;k<G.length;k+=9){const zz=G[k+2];G[k+7]=clamp((zz-.3)/(e[2]-.3),0,1)**1.3}},2)}
// a square lighting truss between two points: four chords and a zigzag on every face
function truss(a,b,s=.15){const [f]=frames([a,b]),o=(p,i)=>add(p,add(mul(f.u,[1,1,-1,-1][i]*s),mul(f.v,[1,-1,-1,1][i]*s))),len=hypot(...sub(b,a)),n=round(len/.5);
 for(let i=0;i<4;i++)tube([o(a,i),o(b,i)],.022,75,6);for(let k=0;k<n;k++){const p=lerp3(a,b,k/n),q=lerp3(a,b,(k+1)/n);for(let i=0;i<4;i++)tube([o(p,k%2?i:(i+1)%4),o(q,k%2?(i+1)%4:i)],.011,75,4)}}

// ----- shell: floor, walls, ceiling with downstand beams -----
pz(0,-HX,0,HX,HY,32);pz(HH,-HX,0,HX,HY,31);px(-HX,1,0,HY,0,HH,31);px(HX,-1,0,HY,0,HH,31);py(HY,-1,-HX,-6.55,0,HH,31);py(HY,-1,-4.15,HX,0,HH,31);py(HY,-1,-6.55,-4.15,3.3,HH,31);   // fun-entry: the end wall has a hole behind the roller panel (sidedoor.js, the bikes' ramp beyond it)
py(0,1,-HX,-CX,0,HH,31);py(0,1,CX,HX,0,HH,31);py(0,1,-CX,CX,2.5,HH,31);px(-CX,1,-.3,0,0,2.5,31);px(CX,-1,-.3,0,0,2.5,31);pz(2.5,-CX,-.3,CX,0,31);
for(const y of [4.2,8.2,12.2,16.2])box(-HX,y-.2,HH-.5,HX,y+.2,HH,31);for(const x of [-3.5,3.5])box(x-.15,0,HH-.32,x+.15,HY,HH,31);
// ----- the way in: door, landing, five steps down, corridor -----
pz(0,-CX,-7.5,CX,0,32);pz(CH,-CX,-7.5,CX,-.3,31);pz(CH2,-CX,CY,CX,-7.5,31);py(-7.5,-1,-CX,CX,CH,CH2,31);px(-CX,1,CY,-.3,0,CH,31);px(CX,-1,CY,-.3,0,CH,31);px(-CX,1,CY,-7.5,CH,CH2,31);px(CX,-1,CY,-7.5,CH,CH2,31);py(CY,1,-CX,-.52,0,CH2,31);py(CY,1,.52,CX,0,CH2,31);py(CY,1,-.52,.52,LZ+2.06,CH2,31);py(CY,1,-.52,.52,0,LZ,31);py(-.3,-1,-CX,CX,2.5,CH,31);
box(-CX,CY,0,CX,-9,LZ,32);for(let i=0;i<4;i++){const z=LZ-(i+1)*.17,y=-9+i*.3;box(-CX,y,0,CX,y+.3,z,32);box(-CX,y,z-.03,CX,y+.035,z+.002,47)}box(-CX,-9.035,LZ-.03,CX,-9,LZ+.002,47);
{const y=CY,z=LZ; // steel door with a wired window, push bar and kick plate; way-out sign over it
 box(-.62,y,z,-.52,y+.1,z+2.16,61);box(.52,y,z,.62,y+.1,z+2.16,61);box(-.62,y,z+2.06,.62,y+.1,z+2.16,61);py(y+.045,1,-.52,.52,z,z+2.06,67);py(y+.05,1,-.5,.5,z,z+.28,46);
 py(y+.052,1,-.16,.16,z+1.42,z+1.76,40,em(8,.5));trans(()=>py(y+.058,1,-.17,.17,z+1.41,z+1.77,35));for(const s of [-1,1])box(s*.17-.012,y+.045,z+1.4,s*.17+.012,y+.066,z+1.78,61);box(-.18,y+.045,z+1.76,.18,y+.066,z+1.79,61);box(-.18,y+.045,z+1.39,.18,y+.066,z+1.42,61);
 tube([[-.44,y+.13,z+1.02],[.44,y+.13,z+1.02]],.018,34,7);for(const s of [-.42,.42])box(s-.02,y+.05,z+.99,s+.02,y+.13,z+1.05,61);
 box(-.3,y,z+2.22,.3,y+.07,z+2.42,60);py(y+.075,1,-.28,.28,z+2.24,z+2.4,11,[.75,.25,1,.375]);glow([0,y+.12,z+2.32],.5,GREEN,.35)}
// siberia-exits: what the street door shows when it opens at 3:15 (DOOR in siberia.js swings the leaf out on its hinge at x -.52; the end wall above has a
// doorway behind the leaf). A short porch, then the lamplit street: the wet kerb, the far side's lit shopfronts low down and the night over them, and the
// street lamp's glow. Seen only through the open door; with the door shut none of it shows.
{const y=CY,z=LZ,o=y-2.4;pz(z,-1.3,o,1.3,y,32);pz(z+2.7,-1.3,o,1.3,y,31);px(-1.3,1,o,y,z,z+2.7,31);px(1.3,-1,o,y,z,z+2.7,31);
 py(o,1,-1.3,1.3,z,z+1.15,40,[8,.12,8,.26]);py(o,1,-1.3,1.3,z+1.15,z+2.7,40,[0,.02,0,.1]);pz(z+.004,-1.3,o,1.3,o+.5,40,[8,.16,8,.16]);glow([.42,o+.2,z+1.62],.75,SODIUM,.6);glow([-.3,o+.15,z+.55],1.0,SODIUM,.2)}
// pipes along the left wall, with brackets, a hand wheel and a drop to the floor
{const x=-CX;tube([[x+.09,-7.0,CH],[x+.09,-7.0,2.42],[x+.09,-6.88,2.3],[x+.09,-.3,2.3]],.05,61,8);tube([[x+.08,-7.2,CH],[x+.08,-7.2,2.24],[x+.08,-7.08,2.12],[x+.08,-3.1,2.12],[x+.08,-3.0,2.02],[x+.08,-3.0,0]],.034,70,7);tube([[x+.07,-7.36,CH],[x+.07,-7.36,2.1],[x+.07,-7.24,1.98],[x+.07,-.3,1.98]],.022,62,6);
 for(let y=-6.3;y<-.5;y+=1.45){box(x,y-.02,1.93,x+.16,y+.02,2.38,62);cyl([x+.09,y-.035,2.3],[x+.09,y+.035,2.3],.062,62,8)}
 torus([x+.19,-6.4,2.12],[1,0,0],.085,.012,.012,66,14,5);cyl([x+.08,-6.4,2.12],[x+.2,-6.4,2.12],.014,62,6);for(let i=0;i<3;i++){const a=i*PI/3;bar([x+.19,-6.4-cos(a)*.085,2.12-sin(a)*.085],[x+.19,-6.4+cos(a)*.085,2.12+sin(a)*.085],.012,.012,66)}
 cyl([x+.08,-6.47,2.12],[x+.08,-6.33,2.12],.05,62,8)}
// conduit, switchgear and a handrail on the right wall
{const x=CX;tube([[x-.04,CY+.2,1.55],[x-.04,-8.9,1.55],[x-.04,-8.9,1.2],[x-.04,-5.6,1.2],[x-.04,-5.6,2.2],[x-.04,-.3,2.2]],.016,33,6,{us:12});
 box(x-.16,-8.2,1.05,x,-7.6,1.95,63);box(x-.166,-8.16,1.09,x-.16,-7.64,1.91,62);box(x-.18,-7.72,1.45,x-.16,-7.68,1.6,60);px(x-.168,-1,-8.05,-7.75,1.58,1.88,8,[.758,.508,.867,.617]);
 box(x-.1,-5.7,1.1,x,-5.5,1.35,62);box(x-.115,-5.63,1.2,x-.1,-5.57,1.27,66);
 tube([[x-.09,-9.3,LZ+.95],[x-.09,-9.0,LZ+.95],[x-.09,-7.6,.95],[x-.09,-7.2,.95]],.02,34,7);for(const [y,z] of [[-9.2,LZ+.95],[-8.3,.95+.17*2.33],[-7.4,.95]])box(x-.09,y-.012,z-.03,x,y+.012,z-.01,62)}
// overhead: a round duct, a ladder tray of cables, one cold tube, two bulkheads
duct([.78,-6.9,2.5],[.78,-.25,2.5],.19,CH);cyl([.78,-6.9,2.4],[.78,-6.9,CH],.19,33,16);cyl([.78,-6.9,2.72],[.78,-6.9,2.76],.22,33,16);
{const x=-.45,z=2.62,ya=-7.3;for(const s of [-.16,.16])box(x+s-.012,ya,z-.03,x+s+.012,-.3,z+.02,62);for(let y=ya+.1;y<-.4;y+=.45)box(x-.16,y-.012,z-.03,x+.16,y+.012,z-.015,62);for(let y=ya+.5;y<-.5;y+=2.2)for(const s of [-.16,.16])box(x+s-.008,y-.008,z,x+s+.008,y+.008,CH,62);
 [[-.11,60,.016],[-.06,72,.012],[-.02,60,.02],[.04,71,.011],[.09,60,.015],[.13,74,.01]].forEach(([d,m,r],i)=>{const P=[[x+d,-7.44,CH],[x+d,-7.42,z+.1]];for(let y=-7.3;y<=-.3;y+=.875)P.push([x+d+.012*sin(y*3+i),y,z+r-.01+.006*sin(y*5+i*2)]);tube(P,r,m,5)})}
ftube([-.1,-5.9,CH-.06],[-.1,-4.7,CH-.06],2,1.7,[0,0,1]);lamp([-.1,-5.3,2.45],1.7,ICE,{p:[-.1,-5.3,CH-.1],r:.75},.09);
bulkhead([-CX,-10.4,2.85],[1,0,0],8,1.5);lamp([-.7,-10.4,2.7],2.1,SODIUM,null,.03);
bulkhead([CX,-2.4,2.3],[-1,0,0],0,1.6);
// what is on the walls and the floor of the corridor
px(-CX+.012,1,-5.3,-3.9,.8,2.1,30,cell(0));px(-CX+.012,1,-8.9,-7.9,1.0,1.9,30,cell(1));px(CX-.012,-1,-4.9,-2.9,.85,2.05,8,cell(2));
box(-.25,-4.4,0,.25,-3.9,.012,46);
crt(-.8,-1.95,0,-2.2,.46,3,{base:1,case:44,seed:3});cable([-.95,-1.75,.12],[-1.25,-1.3,.02],.05,.012,60);crt(-.86,-2.5,0,-1.9,.38,8,{case:60});
// the strip curtain: a galvanised rail and two layers of overlapping PVC strips
tube([[-CX,-1.2,2.56],[CX,-1.2,2.56]],.03,33,8,{us:2.6});for(const x of [-1.0,0,1.0])box(x-.015,-1.215,2.56,x+.015,-1.185,CH,62);
trans(()=>{for(let i=0;i<26;i++){const x0=-CX+i*.1-.02,x1=x0+.2,y=-1.2+(i%2?.014:-.014),n=10;for(let j=0;j<n;j++){const z0=2.53-(2.49)*j/n,z1=2.53-(2.49)*(j+1)/n;uq([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],36,0,(j+1)/n,1,j/n)}}});

// ----- the mezzanine: steel deck on H columns, chrome rail with mesh, a blue line under its edge -----
const deck=(x0,y0,x1,y1)=>{pz(MZ,x0,y0,x1,y1,46);pz(MZ-MT,x0,y0,x1,y1,33,[0,60,1,60])};deck(-HX,0,HX,MW);deck(-HX,MW,-HX+MW,MY);
const EX=-HX+MW; // inner edge of the west walkway
box(EX,MW-.07,MZ-.36,HX,MW+.02,MZ+.012,45);box(EX-.02,MW,MZ-.36,EX+.07,MY,MZ+.012,45);box(-HX,MY-.07,MZ-.36,EX+.07,MY+.02,MZ+.012,45);
box(EX+.1,MW+.02,MZ-.3,SXa-.1,MW+.035,MZ-.27,40,em(0,1.9));box(EX+.07,MW+.1,MZ-.3,EX+.085,MY-.1,MZ-.27,40,em(0,1.9));box(-HX+.1,MY+.02,MZ-.3,EX,MY+.035,MZ-.27,40,em(0,1.9));
for(let x=-6.35;x<HX;x+=1.3)box(x-.05,0,MZ-MT-.17,x+.05,MW-.07,MZ-MT,45);for(let y=MW+1.3;y<MY;y+=1.3)box(-HX,y-.05,MZ-MT-.17,EX,y+.05,MZ-MT,45);
const COLS=[[EX+.02,MW-.03],[EX+.02,6.2],[EX+.02,9.8],[EX+.02,MY-.03],[-1.75,MW-.03],[1.75,MW-.03],[5.45,MW-.03]];for(const [x,y] of COLS)hcol(x,y,0,MZ-.36);
railing([[EX+.04,MY-.03,MZ],[EX+.04,MW-.03,MZ],[SXa-.02,MW-.03,MZ]]);railing([[-HX+.05,MY-.03,MZ],[EX+.04,MY-.03,MZ]]);
// stairs: two steel strings, seventeen chequer-plate treads, chrome rails
for(let i=0;i<17;i++){const y1=YB-i*RUNS,z=(i+1)*RISE;box(SXa+.03,y1-RUNS-.02,z-.035,SXb-.02,y1,z,46);box(SXa+.03,y1-.03,z-.036,SXb-.02,y1+.002,z+.002,47)}
for(const x of [SXa+.02,SXb-.015])bar([x,YB+.12,.02],[x,MW,MZ-.2],.035,.26,45);
railing([[SXa+.02,YB+.1,.03],[SXa+.02,MW,MZ]],{h:1.0});tube([[SXb-.07,YB,.95],[SXb-.07,MW,MZ+.9]],.02,34,7);for(let i=0;i<4;i++){const t=i/3,y=mix(YB-.2,MW+.2,t),z=mix(.95,MZ+.9,(YB-y)/(YB-MW));box(SXb-.07,y-.012,z-.04,HX,y+.012,z-.02,62)}
// under the stairs: a mesh-fronted store with kegs, crates and dead sets
trans(()=>{const x=SXa-.02;quad([x,MW+.1,0],[x,YB-.9,0],[x,YB-.9,.75],[x,MW+.1,MZ-.45],35);quad([x,MW+.05,0],[HX,MW+.05,0],[HX,MW+.05,MZ-.4],[x,MW+.05,MZ-.4],35)});
bar([SXa-.02,MW+.08,0],[SXa-.02,MW+.08,MZ-.4],.04,.04,61,[0,1,0]);bar([SXa-.02,YB-.9,0],[SXa-.02,YB-.9,.78],.04,.04,61,[0,1,0]);
const keg=(x,y,z=0)=>{lathe([x,y,z],[0,0,1],[[.0,0],[.19,0],[.2,.03],[.2,.14],[.215,.16],[.2,.18],[.2,.4],[.215,.42],[.2,.44],[.2,.55],[.17,.58],[.17,.6],[.05,.6]],33,12)};
keg(6.5,3.2);keg(6.05,3.25);keg(6.3,3.7);keg(6.32,3.4,.6);box(5.9,4.3,0,6.6,4.9,.42,69);box(5.95,4.35,.42,6.5,4.8,.8,69);crt(6.3,5.6,0,2.6,.5,8,{case:44});crt(6.35,5.55,.42,2.9,.42,8,{case:60});

// ----- the dance floor: a low steel frame holding 6 x 8 lit glass panels -----
box(-DX-.08,DY0-.08,0,DX+.08,DY1+.08,DZ-.004,61);pz(DZ,-DX,DY0,DX,DY1,38,[0,8,6,0]);
for(const [a,b,c,d] of [[-DX-.08,DY0-.08,DX+.08,DY0],[-DX-.08,DY1,DX+.08,DY1+.08],[-DX-.08,DY0,-DX,DY1],[DX,DY0,DX+.08,DY1]])box(a,b,DZ-.004,c,d,DZ+.004,34);
lamp([0,DY0+2.2,.55],1.5,CYAN,null,0,.7);lamp([0,DY1-2.2,.55],1.5,BLUE,null,0,.7);
// the rig over it: a truss rectangle on chains, eight cans, and the cluster of sets hanging in the middle
{const z=4.9,x=3.3,y0=DY0-.1,y1=DY1+.1,cy=(DY0+DY1)/2;truss([-x,y0,z],[x,y0,z]);truss([-x,y1,z],[x,y1,z]);truss([-x,y0,z],[-x,y1,z]);truss([x,y0,z],[x,y1,z]);
 for(const sx of [-x,x])for(const yy of [y0,y1]){cyl([sx,yy,z+.15],[sx,yy,HH-.5],.008,62,4);cbox(sx,yy,HH-.52,.1,.1,.04,62)}
 [[-x,y0+1.6,-1.6,cy-2.4,0],[-x,cy,-1.3,cy,1],[-x,y1-1.6,-1.6,cy+2.4,0],[x,y0+1.6,1.6,cy-2.4,0],[x,cy,1.3,cy,1],[x,y1-1.6,1.6,cy+2.4,0],[-1.2,y0,-.6,cy-3,2],[1.2,y0,.6,cy-3,2],[-1.2,y1,-.6,cy+3,2],[1.2,y1,.6,cy+3,2]].forEach(([a,b,c,d,i])=>parcan([a,b,z-.2],[c,d,DZ],i));
 lamp([0,cy,4.5],4.6,BLUE,null,0,.3);
 // the cluster: a steel cage with eight sets looking outward and down, cables up to the slab
 const cz=3.55;for(const [sx,sy] of [[-1,-1],[1,-1],[1,1],[-1,1]])cyl([sx*.92,cy+sy*.92,cz+.66],[sx*.92,cy+sy*.92,HH-.5],.009,62,4);
 for(const zz of [cz-.02,cz+.66]){const e=.92;bar([-e,cy-e,zz],[e,cy-e,zz],.03,.03,61);bar([-e,cy+e,zz],[e,cy+e,zz],.03,.03,61);bar([-e,cy-e,zz],[-e,cy+e,zz],.03,.03,61);bar([e,cy-e,zz],[e,cy+e,zz],.03,.03,61)}for(const [sx,sy] of [[-1,-1],[1,-1],[1,1],[-1,1]])bar([sx*.92,cy+sy*.92,cz-.02],[sx*.92,cy+sy*.92,cz+.66],.03,.03,61,[0,1,0]);
 [[0,0],[PI/2,6],[PI,0],[-PI/2,5]].forEach(([a,v],i)=>crt(sin(a)*.9,cy-cos(a)*.9,cz,a,.74,v,{tilt:.22,case:60,seed:i}));
 [[PI/4,1],[3*PI/4,9],[-3*PI/4,4],[-PI/4,1]].forEach(([a,v],i)=>crt(sin(a)*.62,cy-cos(a)*.62,cz+.74,a,.5,v,{tilt:.3,case:60,seed:i+4}));
 for(let i=0;i<5;i++){const a=i*1.3;cable([cos(a)*.3,cy+sin(a)*.3,cz+1.22],[cos(a)*.9,cy+sin(a)*.9+.4*i-1,HH-.52],.5,.012,[60,72,60,71,60][i])}
 glow([0,cy,cz+.4],1.5,CYAN,.3)}

// ----- the far end: DJ platform, the wall of tubes, speaker stacks -----
{const y0=PY0,z=PZ;box(-PX,y0,0,PX,HY,z-.04,45);pz(z,-PX,y0,PX,HY,46);box(-PX,y0-.012,z-.1,PX,HY,z,47);
 // sets let into the front of the platform, grilles between
 [-1.8,-.6,.6,1.8].forEach((x,i)=>crt(x,y0-.075,.08,0,.86,[5,0,0,5][i],{case:60,seed:20+i}));for(const x of [-1.2,0,1.2])uq([x-.15,y0-.014,.08],[x+.15,y0-.014,.08],[x+.15,y0-.014,.84],[x-.15,y0-.014,.84],43,0,0,1,3);
 railing([[-PX+.04,y0+.06,z],[-PX+.04,HY-.7,z]],{h:.95});railing([[PX-.04,y0+.06,z],[PX-.04,HY-.7,z]],{h:.95});
 // the desk: steel frame, mesh front with the mark, decks and mixer on top, a small set and a goose-neck lamp
 const d0=17.35,d1=18.0,dz=z+.98;for(const x of [-1.25,1.25])for(const y of [d0+.03,d1-.03])bar([x,y,z],[x,y,dz],.05,.05,61,[0,1,0]);box(-1.3,d0,dz-.05,1.3,d1,dz,45);pz(dz+.002,-1.02,d0+.02,1.02,d1-.02,8,[0,.3125,.25,.4375]);
 py(d0-.004,-1,-1.28,1.28,z+.05,dz-.06,60);py(d0-.008,-1,-.38,.38,z+.12,z+.88,11,cell(9));trans(()=>py(d0-.012,-1,-1.28,1.28,z+.05,dz-.06,35));
 for(const x of [-.72,.72])box(x-.24,d0+.06,dz,x+.24,d1-.06,dz+.07,60);box(-.2,d0+.05,dz,.2,d1-.05,dz+.09,61);
 crt(1.02,17.9,dz,-.5,.34,4,{case:60,seed:9,base:1});tube([[-1.12,17.9,dz],[-1.12,17.9,dz+.3],[-1.05,17.82,dz+.42],[-.95,17.72,dz+.4]],.008,34,5);box(-.99,17.69,dz+.37,-.92,17.76,dz+.4,40,em(2,2.2));
 lamp([0,17.55,z+1.45],1.2,CYAN);
 // the wall: three rows of seven big sets and one row of five giants on steel racking, dead ones here and there
 const yw=HY-.86,rows=[[z+.06,.86,7],[z+.84,.86,7],[z+1.62,1.2,5],[z+2.69,.86,7]],VS=[0,0,1,0,5,0,0, 0,6,0,0,0,3,0, 0,0,7,0,0, 4,0,0,8,0,0,9];let n=0;
 for(const [rz,w,cnt] of rows){const pitch=w+.02;for(let i=0;i<cnt;i++)crt((i-(cnt-1)/2)*pitch,yw,rz,0,w,VS[n++],{case:n%5==2?44:60,seed:n});box(-3.12,yw+.02,rz-.045,3.12,HY-.02,rz-.005,61)}
 for(const x of [-3.12,-1.3,1.3,3.12])box(x-.03,yw+.1,z,x+.03,yw+.16,z+3.5,61);box(-3.15,yw+.1,z+3.46,3.15,yw+.16,z+3.52,61);
 for(let i=0;i<9;i++){const x=-2.9+i*.72+.2*sin(i*5);cable([x,HY-.06,z+3.5],[x+.5*sin(i*3),HY-.05,HH-.4],.02,.012,[60,60,72,60,71][i%5],4)}
 lamp([0,HY-2.1,z+2.3],2.6,[.45,.75,1]);glow([0,yw-.1,z+1.9],3.4,BLUE,.22);
 // stacks: two bass bins and a horn top each side, on the floor
 for(const s of [-1,1]){const x=s*(PX+.52);speaker(x,16.75,0,0,.94,1.0,.8,1);speaker(x,16.75,1.0,0,.94,1.0,.8,1);speaker(x+s*.02,16.8,2.0,s*-.12,.8,.78,.6,2);cable([x,17.5,.02],[s*PX,17.9,.02],0,.014,60,6)}
 // the DJ's cables run to the floor and off to the stacks
 for(const s of [-1,1])cable([s*1.1,d1,dz-.1],[s*(PX-.1),18.6,z+.01],.5,.012,s>0?72:60)}

// ----- the bar: raw steel counter, foot rail, stools, back bar with lit shelves, taps -----
{const y0=8.9,y1=15.0,x=5.25;box(x,y0,0,x+.05,y1,1.06,45);box(x,y0,0,HX-.5,y0+.05,1.06,45);box(x-.12,y0-.06,1.06,x+.52,y1+.05,1.11,45);box(x,y0-.06,1.06,HX-.5,y0+.4,1.11,45);
 box(x-.1,y0,1.02,x-.085,y1,1.05,40,em(0,1.8));tube([[x-.14,y0,.2],[x-.14,y1,.2]],.022,34,7);for(let y=y0+.3;y<y1;y+=1.4)bar([x,y,.2],[x-.14,y,.2],.02,.02,62);
 for(let i=0;i<5;i++){const y=y0+.75+i*1.2,sx=4.78;lathe([sx,y,0],[0,0,1],[[0,0],[.2,0],[.2,.02],[.03,.04],[.03,.72],[.05,.74]],34,10);torus([sx,y,.3],[0,0,1],.15,.011,.011,34,12,5);lathe([sx,y,.74],[0,0,1],[[.05,0],[.17,0],[.18,.03],[.18,.07],[.15,.09],[0,.09]],49,12)}
 // back bar against the wall: a frosted lit panel, steel shelves, bottles, coolers below
 const bx=HX-.36;box(bx,y0+.6,0,HX,y1,.92,61);box(bx-.02,y0+.6,.92,HX,y1,.96,45);px(HX-.03,-1,y0+.6,y1,.98,2.3,40,em(1,.42));for(const z of [1.38,1.8,2.22])box(bx+.05,y0+.6,z-.02,HX-.03,y1,z,45);
 for(let i=0;i<3;i++){const ya=y0+.75+i*1.9;px(bx-.005,-1,ya,ya+1.5,.1,.86,12);box(bx-.012,ya+.74,.1,bx,ya+.76,.86,62);px(bx-.004,-1,ya+.06,ya+1.44,.76,.8,40,em(1,.9))}
 for(const z of [.96,1.38,1.8])for(let y=y0+.75;y<y1-.1;y+=.115+.05*rnd()){if(rnd()<.22)continue;const hgt=.2+.1*rnd(),r=.028+.012*rnd(),xx=bx+.17+.06*rnd();lathe([xx,y,z],[0,0,1],[[r,0],[r,hgt*.62],[r*.4,hgt*.8],[r*.4,hgt],[0,hgt]],48,7,{us:0,vs:0});
   const ci=[1,2,0,5,2,4,6,2][floor(rnd()*8)];for(let k=G.length-9*6*7*4;k<G.length;k+=9){G[k+6]=ci;G[k+7]=1}}
 // taps, a till that is an old PC, a set showing levels, the price board
 for(const y of [11.2,11.34,11.48]){tube([[x+.2,y,1.11],[x+.2,y,1.4],[x+.12,y,1.44]],.014,34,6);box(x+.1,y-.012,1.44,x+.13,y+.012,1.52,60)}box(x+.12,11.1,1.11,x+.3,11.58,1.13,34);
 crt(x+.22,13.9,1.11,PI/2+2.6,.36,9,{case:44,base:1,seed:2});box(x+.06,13.3,1.11,x+.4,13.62,1.15,44);pz(1.151,x+.07,13.31,x+.39,13.61,8,[.75,.375,1,.5]);
 crt(x+.2,y0+.42,1.11,PI/2+.5,.42,5,{case:60,base:1,seed:5});px(HX-.02,-1,y0+1.2,y0+2.6,2.42,2.95,11,cell(10));
 lamp([6.1,10.6,1.75],1.25,[.2,.5,1]);lamp([6.1,13.6,1.75],1.25,[.2,.5,1]);glow([HX-.3,12,1.7],2.2,BLUE,.16)}
// the projection on the wall above the bar, and the projector that throws it
{const y0=8.7,y1=14.9,z0=3.15,z1=5.5,P=[2.6,11.8,5.25];px(HX-.006,-1,y0,y1,z0,z1,39,[1,0,0,1]);
 box(P[0]-.22,P[1]-.16,P[2]-.1,P[0]+.22,P[1]+.16,P[2]+.1,63);cyl([P[0]+.22,P[1],P[2]],[P[0]+.29,P[1],P[2]],.05,60,10,{capm:40,us:0,vs:0,u0:2,v0:2.5});bar([P[0],P[1],P[2]+.1],[P[0],P[1],HH-.5],.04,.04,61,[0,1,0]);glow([P[0]+.3,P[1],P[2]],.3,ICE,.7);
 trans(()=>{const a=[P[0]+.3,P[1],P[2]],c=[[HX-.02,y1,z0],[HX-.02,y0,z0],[HX-.02,y0,z1],[HX-.02,y1,z1]];for(let i=0;i<4;i++){const j=(i+1)%4,n=norm(cross(sub(c[i],a),sub(c[j],a)));for(const [p,v] of [[a,.9],[c[i],.12],[c[j],.12]])G.push(...p,...n,2,v,41)}},2);
 lamp([5.9,11.8,4.3],1.5,[.3,.5,1])}

// ----- left side under the walkway: vinyl benches, drum tables, a totem of sets -----
for(const [y0,y1] of [[3.5,6.0],[6.9,9.6],[10.3,12.6]]){const n=round((y1-y0)/.85),w=(y1-y0-.1)/n;for(let i=0;i<n;i++){const a=y0+.05+i*w+.012,b=a+w-.024;cushion(-HX+.1,-HX+.64,a,b,.3,.47,49,.07);group(()=>cushion(-.07,.07,a,b,0,.52,49,.06),rotY(-.16),[-HX+.13,0,.5])}
 for(const y of [y0+.03,y1-.03]){bar([-HX+.6,y,0],[-HX+.6,y,.32],.035,.035,75,[0,1,0]);bar([-HX+.1,y,.3],[-HX+.62,y,.3],.035,.035,75);bar([-HX+.05,y,0],[-HX+.05,y,1.0],.035,.035,75,[0,1,0])}bar([-HX+.6,y0,.3],[-HX+.6,y1,.3],.03,.03,75);bar([-HX+.05,y0,.98],[-HX+.05,y1,.98],.03,.03,75);
 const ty=(y0+y1)/2;lathe([-5.72,ty,0],[0,0,1],[[0,0],[.26,0],[.27,.02],[.27,.2],[.285,.22],[.27,.24],[.27,.44],[.285,.46],[.27,.48],[.27,.6],[.3,.62],[.3,.64],[0,.64]],45,12);
 ftube([-HX+.06,y0+.2,1.5],[-HX+.06,y1-.2,1.5],0,1.5,[-1,0,0])}
lamp([-5.6,4.8,2.2],.85,BLUE);lamp([-5.6,10.6,2.2],.85,BLUE);
crt(-6.5,6.45,0,PI/2+.15,.6,1,{case:44,seed:1});crt(-6.52,6.45,.52,PI/2-.2,.52,6,{case:60,seed:8});crt(-6.5,6.45,.97,PI/2+.3,.44,9,{case:44,seed:4});
crt(-6.5,9.95,0,PI/2-.1,.56,8,{case:60});crt(-6.5,9.95,.49,PI/2+.25,.5,4,{case:44,seed:6});
// two totems framing the way in
for(const s of [-1,1]){const x=s*2.7,y=3.5,a=s*-.5;box(x-.34,y-.34,0,x+.34,y+.34,.1,61);crt(x,y-.02,.1,a,.66,[1,5][(s+1)/2],{case:60,seed:11+s});crt(x,y,.66,a+.3*s,.58,[6,0][(s+1)/2],{case:44,seed:12+s});crt(x,y,1.16,a-.2*s,.5,[9,3][(s+1)/2],{case:60,seed:13+s});crt(x,y,1.59,a+.1,.4,[4,1][(s+1)/2],{case:60,seed:14+s});
 cable([x,y+.3,1.2],[x+s*.4,MW,MZ-.4],.5,.012,60);cable([x+.1,y+.3,.6],[x+s*.4,MW,MZ-.42],.9,.01,72)}
lamp([0,3.6,1.3],.7,CYAN);

// ----- right far corner: the machine room, old computers behind mesh -----
{const x0=3.95,y0=16.35,zt=2.5;for(const [x,y] of [[x0,y0],[x0,HY-.03],[HX-.03,y0],[5.2,y0],[6.2,y0],[x0,17.6],[x0,18.8]])bar([x,y,0],[x,y,zt],.05,.05,61,[0,1,0]);bar([x0,y0,zt],[HX,y0,zt],.05,.05,61);bar([x0,y0,zt],[x0,HY,zt],.05,.05,61);bar([x0,y0,1.2],[5.2,y0,1.2],.03,.03,61);bar([6.2,y0,1.2],[HX,y0,1.2],.03,.03,61);bar([x0,y0,1.2],[x0,HY,1.2],.03,.03,61);
 trans(()=>{py(y0,-1,x0,5.2,.04,zt,35);py(y0,-1,6.2,HX,.04,zt,35);px(x0,-1,y0,HY,.04,zt,35);
  // the gate stands ajar
  const a=[5.2,y0,.04],b=[5.95,y0-.55,.04];quad(a,b,[b[0],b[1],zt-.3],[a[0],a[1],zt-.3],35)});bar([5.95,y0-.55,.04],[5.95,y0-.55,zt-.3],.03,.03,61,[0,1,0]);bar([5.2,y0,zt-.3],[5.95,y0-.55,zt-.3],.03,.03,61);
 // benches along the back and side walls with towers, sets and keyboards
 box(4.2,HY-.75,.72,HX-.05,HY-.05,.76,45);for(const x of [4.25,5.6,6.9])bar([x,HY-.7,0],[x,HY-.7,.72],.04,.04,61,[0,1,0]);box(HX-.75,16.6,.72,HX-.05,HY-.75,.76,45);bar([HX-.7,16.65,0],[HX-.7,16.65,.72],.04,.04,61,[0,1,0]);
 const tower=(x,y,z,yaw)=>group(()=>{box(-.1,0,0,.1,.44,.42,44);py(-.002,-1,-.1,.1,0,.42,8,cell(6))},rotZ(yaw),[x,y,z]);
 const kb=(x,y,z,yaw)=>group(()=>{box(-.22,0,0,.22,.16,.025,44);pz(.026,-.22,0,.22,.16,8,[.75,.375,1,.5])},rotZ(yaw),[x,y,z]);
 crt(4.75,HY-.62,.76,0,.46,1,{case:44,base:1,seed:0});kb(4.75,HY-.74,.76,0);tower(4.33,HY-.6,.76,0);crt(5.5,HY-.6,.76,.15,.5,7,{case:44,base:1,seed:1});kb(5.5,HY-.74,.76,.1);tower(5.95,HY-.6,.76,0);
 crt(6.35,HY-.62,.76,-.1,.42,9,{case:44,base:1,seed:7});crt(HX-.62,18.2,.76,-PI/2,.46,7,{case:44,base:1,seed:2});kb(HX-.72,18.2,.76,-PI/2);crt(HX-.6,17.3,.76,-PI/2+.2,.4,3,{case:60,base:1,seed:5});tower(HX-.55,16.75,.76,-PI/2);
 tower(4.5,HY-.55,0,.1);tower(4.75,HY-.5,0,-.05);box(6.0,HY-.7,0,6.6,HY-.1,.5,69);crt(6.3,HY-.62,.5,.2,.4,8,{case:44});
 // a rack cabinet with rows of lights, a stool, cables on the floor
 box(4.1,16.5,0,4.7,17.2,2.0,60);for(let r=0;r<9;r++){px(4.702,1,16.55,17.15,.2+r*.2,.36+r*.2,61);for(let i=0;i<6;i++)if(rnd()>.3)box(4.703,16.6+i*.09,.26+r*.2,4.708,16.625+i*.09,.285+r*.2,40,em([5,5,6,0,7][floor(rnd()*5)],1.6))}
 lathe([5.4,18.6,0],[0,0,1],[[0,0],[.2,0],[.2,.02],[.025,.04],[.025,.46],[.17,.47],[.18,.52],[0,.53]],60,10);
 for(let i=0;i<6;i++){const P=[];for(let t=0;t<=8;t++)P.push([4.7+t*.25+.1*sin(t*1.7+i),17.1+i*.16+.5*sin(t*.5+i*.9),.014]);tube(P,.012,[60,72,60,71,74,60][i],5)}
 for(let i=0;i<5;i++)cable([4.4+i*.5,HY-.1,.78],[4.6+i*.45,HY-.06,2.9+.3*sin(i)],.1,.01,[60,72,60,71,60][i],5);
 lamp([5.5,18.3,1.5],1.9,GREEN);glow([5.4,19.2,1.1],1.4,GREEN,.12)}

// ----- left far corner: the bike bay, by a roller door -----
{const x0=-6.55,x1=-4.15; // roller door in the end wall, in a steel frame, hazard posts either side
 py(HY-.04,-1,x0,x1,0,3.3,27);box(x0-.12,HY-.1,0,x0,HY,3.42,61);box(x1,HY-.1,0,x1+.12,HY,3.42,61);box(x0-.12,HY-.26,3.3,x1+.12,HY,3.62,61);box(x0,HY-.07,0,x1,HY-.03,.1,61);
 for(const x of [x0-.3,x1+.3])lathe([x,HY-.3,0],[0,0,1],[[.07,0],[.07,.9],[.05,.95],[0,.96]],65,8);
 px(-HX+.012,1,17.1,18.5,2.0,2.66,8,[.758,.633,.992,.742]);
 // floor: worn bay lines and a hazard line across the mouth of the bay
 for(const y of [15.1,16.4,17.7,19.0])quad([-6.9,y,.003],[-4.8,y+.25,.003],[-4.8,y+.33,.003],[-6.9,y+.08,.003],65);pz(.003,-6.9,14.35,-3.9,14.5,47);
 // tool chest on wheels, tyre stack, drum, jerry can, a stand lamp
 box(-6.92,13.55,.1,-6.4,14.25,.95,67);for(let i=0;i<5;i++){box(-6.4,13.57,.16+i*.16,-6.39,14.23,.29+i*.16,61);box(-6.39,13.75,.23+i*.16,-6.37,14.05,.25+i*.16,34)}for(const y of [13.62,14.18])for(const x of [-6.85,-6.47])cyl([x,y-.02,.05],[x,y+.02,.05],.05,68,8);
 for(let i=0;i<4;i++)torus([-6.45+.03*sin(i*2),19.35+.03*cos(i*3),.1+i*.2],[0,0,1],.22,.09,.1,51,18,8);
 lathe([-5.85,19.5,0],[0,0,1],[[0,0],[.28,0],[.29,.02],[.29,.3],[.3,.31],[.29,.32],[.29,.58],[.3,.59],[.29,.6],[.29,.86],[.3,.88],[.27,.88],[.27,.86],[0,.86]],67,14);
 box(-5.4,19.5,0,-5.15,19.85,.42,66);   // fun-entry: the crate and the work lamp were across the only way from the roller door to the bikes (was at x -4.2, and the lamp on a tripod at -4.2, 18.85)
 {const p=[-3.93,19.78,0];box(p[0]-.05,p[1],2.24,p[0]+.05,HY,2.32,62);box(p[0]-.08,HY-.03,2.1,p[0]+.08,HY,2.46,62);   // the work lamp on a bracket off the wall by the door frame
  group(()=>{box(-.17,-.05,-.11,.17,.05,.11,61);py(-.052,-1,-.15,.15,-.09,.09,40,em(3,2.6));for(const z of [-.05,0,.05])box(-.16,-.07,z-.004,.16,-.052,z+.004,60)},m3(rotZ(-1.15),rotX(.25)),[p[0],p[1],2.2]);glow([p[0]-.06,p[1]-.03,2.18],.8,WHITE,.6)}
 helmet(-6.66,13.9,.95,1.9,66);helmet(-5.85,19.5,.88,2.6,74);
 lamp([-4.5,17.5,2.2],3.0,[1,.96,.9]);lamp([-5.3,15.0,1.3],.9,[.5,.7,1]);
 // the bikes, nose out from the wall, leaning on their stands
 [[-5.85,15.55,-.14,0],[-5.8,16.9,.1,1],[-5.9,18.25,-.05,2]].forEach(([x,y,a,v])=>group(()=>bike(v),rotZ(a),[x,y,0]))}

// ----- services under the slab: ducts, pipes, tubes of blue light on the walls -----
duct([2.3,.05,5.5],[2.3,HY-.05,5.5],.36,HH);duct([2.3,15.2,5.5],[-6.6,15.2,5.5],.24,HH-.5);cyl([-6.6,15.2,5.5],[-6.6,15.2,4.9],.24,33,16);box(-6.9,14.9,4.82,-6.3,15.5,4.9,33);
for(const y of [5.2,9.6,13.2]){cyl([2.3,y,5.2],[2.3,y,4.86],.2,33,14);lathe([2.3,y,4.86],[0,0,-1],[[.2,0],[.36,.16],[.36,.2],[0,.2]],33,14)}
box(-6.98,MW+.4,5.2,-6.4,MY+3,5.75,33,[0,0,14,1]);for(const y of [4.5,7.5,10.5,13.5])box(-6.42,y-.3,5.3,-6.38,y+.3,5.65,60);
for(const x of [4.6,5.0])tube([[x,.02,5.92],[x,HY-.02,5.92]],.045,x>4.8?70:61,7);for(const x of [-.9,-.7,-.55])tube([[x,.02,5.95],[x,HY-.02,5.95]],.02,62,5);
for(const y of [5.2,7.4,9.6,11.8])ftube([-HX+.06,y,3.75],[-HX+.06,y,5.0],0,1.9,[-1,0,0]);lamp([-5.7,8.4,5.0],3.2,BLUE);
py(.012,1,-1.25,1.25,3.4,5.6,30,cell(0));for(const x of [-3.4,3.4,-4.9,4.9])ftube([x,.06,3.6],[x,.06,5.3],0,1.9,[0,-1,0]);lamp([0,1.5,5.0],3.0,BLUE);
for(const x of [-6.2,-5.0,-3.9,3.9,5.0,6.2])ftube([x,HY-.06,3.9],[x,HY-.06,5.5],x*x>30?0:1,1.8,[0,1,0]);
for(const y of [15.4,17.2,19.0])ftube([HX-.06,y,3.3],[HX-.06,y,4.9],0,1.8,[1,0,0]);
// under the south walkway: caged blue lamps, the lamp that back-lights the curtain
bulkhead([-3.2,1.3,MZ-MT-.02],[0,0,-1],0,1.6);bulkhead([3.2,1.3,MZ-MT-.02],[0,0,-1],0,1.6);lamp([0,1.2,2.3],2.0,BLUE);
bulkhead([HX,5.0,3.6],[-1,0,0],2,1.4);lamp([5.7,3.6,4.9],2.4,ICE);

// ----- small things -----
const extinguisher=(x,y,z)=>{lathe([x,y,z],[0,0,1],[[0,0],[.065,0],[.07,.02],[.07,.38],[.05,.44],[.022,.46],[.022,.5],[0,.5]],66,10);box(x-.03,y-.012,z+.5,x+.05,y+.012,z+.53,60);tube([[x+.02,y,z+.5],[x+.1,y,z+.42],[x+.09,y,z+.2]],.009,60,5)};
const glass=(x,y,z,i=2)=>{lathe([x,y,z],[0,0,1],[[.028,0],[.034,.1],[.03,.1],[.024,.012],[0,.012]],48,8,{us:0,vs:0});for(let k=G.length-9*6*8*4;k<G.length;k+=9){G[k+6]=i;G[k+7]=.6}};
const bottle=(x,y,z,i=1)=>{lathe([x,y,z],[0,0,1],[[.032,0],[.032,.15],[.013,.2],[.013,.25],[0,.25]],48,8,{us:0,vs:0});for(let k=G.length-9*6*8*4;k<G.length;k+=9){G[k+6]=i;G[k+7]=.8}};
py(.03,1,-.32,.32,2.54,2.72,11,[.75,.25,1,.375]);box(-.34,0,2.52,.34,.03,2.74,60);glow([0,.15,2.62],.45,GREEN,.3);
extinguisher(1.62,.14,.25);box(1.56,.02,.5,1.68,.06,.62,62);extinguisher(HX-.14,8.3,.25);box(HX-.06,8.24,.5,HX-.02,8.36,.62,62);
for(const [y,i] of [[9.7,2],[10.05,1],[11.9,2],[12.75,2],[12.9,0],[14.3,2]])glass(5.38+.1*sin(y*7),y,1.11,i);bottle(5.5,12.2,1.11,5);bottle(5.56,10.4,1.11,6);bottle(5.3,14.6,1.11,1);
glass(-5.78,4.68,.64,2);glass(-5.62,4.86,.64,1);bottle(-5.75,8.2,.64,5);glass(-5.6,8.35,.64,2);glass(-5.7,11.4,.64,2);bottle(-5.8,11.55,.64,6);
for(const [x,y] of [[HX-.04,7.95],[HX-.04,15.25]]){tube([[x,y,0],[x,y,HH-.5]],.018,33,6,{us:6});box(x-.08,y-.1,1.25,x+.04,y+.1,1.5,63)}
for(const x of [-3.62,3.62]){tube([[x,HY-.04,0],[x,HY-.04,HH]],.022,33,6,{us:6});tube([[x+.07,HY-.04,1.2],[x+.07,HY-.04,HH]],.014,61,5);box(x-.1,HY-.1,1.3,x+.14,HY,1.62,62)}
px(HX-.012,-1,.55,2.2,3.5,5.15,30,cell(1));
/*#sidedoor.js*/
// ----- where you can walk, what blocks you, how high the floor is, where the camera may go -----
const LV=()=>player.z>MZ/2?1:0;
// (fix-clipping) stair lane 6.62 (was 6.82: his shoulder in the rail); monitor stacks and the doorman's podium boxed to their feet
const AREAS=[[-.9,-11.5,.9,.6,0],[-6.6,.42,5.3,19.6,0],[5.3,7.62,6.6,8.55,0],[5.78,2.05,6.62,7.75,2],[-6.6,.42,6.6,2.2,1],[-6.6,.42,-4.82,13.0,1]],inA=(x,y)=>AREAS.some(a=>x>=a[0]&&x<=a[2]&&y>=a[1]&&y<=a[3]&&(a[4]===2||a[4]===LV()));
const BOXES=[[-PX-1.4,16.3,PX+1.4,HY,0],[4.5,8.55,HX,15.35,0],[3.6,16.0,HX,HY,0],[-HX,3.2,-5.3,12.9,0],[-HX,14.75,-4.75,19.1,0],[-HX,13.3,-6.1,14.75,0],[-HX,19.0,-5.1,HY,0],
 [-3.35,2.65,-2.05,4.36,0],[2.05,2.65,3.35,4.36,0],[-1.3,-2.9,-.22,-1.6,0],...COLS.map(([x,y])=>[x-.36,y-.36,x+.36,y+.36,0])];
const floorZ=(x,y)=>{if(y<.3)return y<-9?LZ:y<-7.5?LZ-min(5,floor((y+9)/.3)+1)*.17:0;
 if(x>SXa-.1&&y>2&&y<YB)return y<=MW?MZ:MZ-min(17,floor((y-MW)/RUNS)+1)*RISE;
 if(LV()&&(y<MW+.2||x<EX+.2))return MZ;return x>-DX&&x<DX&&y>DY0&&y<DY1?DZ:0};
const CAM=[[-CX+.3,-8.6,.3,CX-.3,.5,2.3],[-CX+.3,CY+.3,LZ+.3,CX-.3,-7.8,3.1],[-HX+.35,.3,.3,5.4,MW+.25,2.45],[-HX+.35,.3,.3,EX+.25,MY+.25,2.45],[EX+.2,MW+.2,.3,HX-.35,HY-.35,5.4],[-HX+.35,MY+.2,.3,EX+.25,HY-.35,5.4],
 [-HX+.35,.35,MZ+.3,HX-.35,MW+.25,5.4],[-HX+.35,.35,MZ+.3,EX+.25,MY+.25,5.4]];
const CAMX=[[-HX,14.9,0,-4.85,19.1,1.35],[-HX,13.4,0,-6.3,14.4,1.3],[-HX,3.3,0,-6.25,12.8,1.15],[-3.1,3.1,0,-2.3,3.9,2.15],[2.3,3.1,0,3.1,3.9,2.15],[4.1,19.2,0,HX,HY,1.4],[6.2,16.5,0,HX,HY,1.4],[4.05,16.45,0,4.75,17.25,2.05],[-PX-1.1,16.5,0,PX+1.1,HY,3.2],[-3.3,HY-1,0,3.3,HY,5],[5.1,8.8,0,HX,15.1,1.3],[SXa-.28,MW,0,HX,YB-1.5,2.4],
 [1.65,0,4.85,2.95,HY,6],[-HX,14.7,4.95,2.3,15.7,6],[-HX,14.65,4.5,-6.05,15.75,6]];
// columns: the camera stays on his side of them
const POSTS=COLS.map(([x,y])=>[x-.22,y-.22,0,x+.22,y+.22,MZ-.3]);
// ----- who is here -----
function PEOPLE(){const G=[[.85,8.0],[1.65,10.95],[-.95,10.75]],face=(x,y,g)=>atan2(G[g][0]-x,G[g][1]-y);
 // dancers stand round three points, turned to each other; ph is where in the dance each one starts (quarters of the clip, so everyone lands on a beat)
 const M=(x,y,g,name,ph,clip,o)=>{const hd=face(x,y,g);return {...him(x,y,hd,name,{clip,...o}),z:DZ,z0:DZ,h0:hd,dance:ph}},F=(x,y,g,name,ph,clip)=>{const hd=face(x,y,g);return {...her(x,y,hd,name,{clip}),z:DZ,z0:DZ,h0:hd,dance:ph}};
 return [him(0,18.2,PI,'dj',{z:PZ,z0:PZ,clip:'dj',dance:0,h0:PI}),him(0,-9.5,PI,'doorman',{clip:'stand',z:LZ,who:'DOORMAN'}),
  F(.15,7.55,0,'club_jeans',0,'dance'),F(1.6,7.6,0,'club_cobalt',.5,'sway'),M(.9,8.85,0,'white_shirt',0,'dance'),
  F(2.35,10.45,1,'club_umber',.25,'dance'),M(1.0,10.3,1,'black_shirt',.5,'dance'),F(1.65,11.8,1,'club_violet',0,'sway'),
  F(-.25,11.2,2,'club_red',.75,'dance'),F(-1.55,11.3,2,'slip_black',.25,'sway'),M(-.95,9.95,2,'plum_shirt',.25,'sway'),
  him(-4.72,5.4,PI/2,'charcoal_blazer',{z:MZ,clip:'glass'}),her(-4.74,8.4,PI/2+.2,'emerald',{z:MZ,clip:'talk'}),him(-4.85,9.5,2.55,'slate_knit',{z:MZ,clip:'talk'}),her(1.2,2.2,0,'girl',{z:MZ,clip:'glass',talkId:'siberia-line',who:'GIRL IN LINE'}),
  her(-6.52,5.45,PI/2,'naomi',{clip:'sitx',who:'NAOMI'}),him(-6.52,7.6,PI/2,'alexander',{clip:'sit',who:'ALEXANDER'}),her(-6.52,8.95,PI/2+.12,'scarlett',{clip:'sitglass',who:'SCARLETT'}),
  // by the bikes, in a loose ring with room for Eli on its open side (writing/friday-part-two/scenes.json: "Aria is already there with her drink, and Marcus")
  her(-3.3,15.5,2.5,'gemma',{clip:'stand',who:'GEMMA'}),him(-4.5,14.92,2.0,'marcus',{clip:'stand',who:'MARCUS'}),her(-2.62,15.2,-1.5,'aria',{clip:'stand',who:'ARIA'}),him(-1.35,15.75,2.7,'ink_shirt'),
  // Theo, looking into the caged machine room; he walks over to the bikes while Gemma is talking
  him(4.5,15.62,.15,'theo',{clip:'stand',who:'THEO',talkId:'siberia-theo'}),
  him(6.15,11.9,-PI/2,'barman2',{talkId:'siberia-barman',who:'BARMAN'}),her(4.74,10.85,PI/2-1.0,'prudence',{clip:'stool',z:.08,who:'PRUDENCE'}),him(4.1,11.78,2.45,'odell',{clip:'talk',who:'ODELL'}),
  {...her(3.3,6,0,'halter_charcoal'),still:0,a:3.4,b:15.4,dir:1,lane:3.3,wait:0,sp:1.05,ph:.2},{...him(-5.7,3,0,'olive_shirt'),still:0,z:MZ,a:1.2,b:12.6,dir:1,lane:-5.7,wait:0,sp:.92,ph:.5}]}

// see-through geometry goes to the end of the buffer: solid first, then blended, then added light
{const kind=new Uint8Array(G.length/9);for(const [s,e,k] of TR)kind.fill(k,s/9,e/9);const src=G.slice(),cnt=[0,0,0];let o=0;
 for(let k=0;k<3;k++)for(let i=0;i<kind.length;i++)if(kind[i]===k){for(let j=0;j<9;j++)G[o++]=src[i*9+j];cnt[k]++}
 var opaqueN=cnt[0]}
