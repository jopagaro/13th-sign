// The grounds themselves. Material numbers are explained in shaders.js.
const BR=30,pow=Math.pow;
// what is seen through a doorway while its doors stand open and no other scene is drawn behind it: a bare dim hall. Set seeThrough[name] and it is left out
const FILL={porch:[],tower:[]};
function vestibule(xa,xb,hw,z0,z1){const d=sign(xa-xb);pz(z0+.002,min(xa,xb),-hw,max(xa,xb),hw,58);quad([xa,-hw,z1],[xa,hw,z1],[xb,hw,z1],[xb,-hw,z1],58,0,[0,0,-1]);px(xb,d,-hw,hw,z0,z1,58);for(const s of [-1,1])py(s*hw,-s,min(xa,xb),max(xa,xb),z0,z1,58)}
// the carved stone that fills the head of an arched doorway above square doors: without it the open porch showed the sky over the lobby
function tympanum(x,c,W,zs,z0){const p=archPts(W),pts=p.map(([t,h])=>[t,zs+h]);
 for(const s of [-1,1])for(let i=0;i<pts.length-1;i++){let [a,b]=[pts[i],pts[i+1]];if(b[1]<=z0)continue;if(a[1]<z0){const k=(z0-a[1])/(b[1]-a[1]);a=[a[0]+(b[0]-a[0])*k,z0]}
  for(const [d,n] of [[0,1],[-.05,-1]])quad([x+d,c+s*b[0],z0],[x+d,c+s*a[0],z0],[x+d,c+s*a[0],a[1]],[x+d,c+s*b[0],b[1]],32,0,[n,0,0])}
 box(x-.05,c-W/2,z0-.02,x+.05,c+W/2,z0+.13,32);ringFrame('x',x,1,c,z0+.5,.2,.05,.05,32,24)}
// a range of brick building seen from one side: wall, stone plinth and string courses, rows of mullioned windows, and a battlemented parapet
function range(ax,pos,dir,a0,a1,H,o={}){const B=onWall(ax,pos,dir,0);const wp=(p,q)=>panel(ax,pos,dir,0,p,q,o.z0||0,H,o.mat||BR,[0,H,q-p,o.z0||0]);if(o.door){const q=o.door;wp(a0,q.c-q.W/2);wp(q.c+q.W/2,a1);archWall(ax,pos,dir,q.c,q.W,q.zs,H,q.th,o.mat||BR,32);reveal(ax,pos,dir,q.c,q.W,0,q.zs,q.th)}else wp(a0,a1);
 if(!o.z0){let t=a0;for(const [g0,g1] of [...(o.gaps||[]),[a1,a1]]){if(g0>t+.01){B(0,.1,t,g0,0,.62,32);const P=P3(ax,pos,dir);quad(P(t,.1,.62),P(g0,.1,.62),P(g0,0,.74),P(t,0,.74),32)}t=g1}}
 for(const z of o.strings||[])B(0,.07,a0,a1,z,z+.16,32);
 (o.bays||[]).forEach((c,i)=>(o.floors||[]).forEach((f,j)=>{mwin(ax,pos,dir,c,f.z,f.w,f.h,(f.lit||[]).includes(i),i*3.1+j*7.7+abs(pos)+abs(a0)*.1,f.tr)}));
 if(!o.noparapet)battle(ax,pos,dir,a0,a1,H);}
// a slate roof behind the parapet, ridge along the wall
function roof(ax,pos,dir,a0,a1,z,depth,up,ends=1){const P=P3(ax,pos,dir),L=hypot(depth/2,up),w=a1-a0;quad(P(a0,-.45,z),P(a1,-.45,z),P(a1,-depth/2,z+up),P(a0,-depth/2,z+up),36,[0,L,w,0]);
 quad(P(a1,-depth+.45,z),P(a0,-depth+.45,z),P(a0,-depth/2,z+up),P(a1,-depth/2,z+up),36,[0,L,w,0]);rod(P(a0,-depth/2,z+up+.04),P(a1,-depth/2,z+up+.04),.09,32);
 if(ends)for(const a of [a0,a1]){tri(P(a,-.2,z),P(a,-depth+.2,z),P(a,-depth/2,z+up+.1),BR);rod(P(a,-.2,z),P(a,-depth/2,z+up+.18),.15,32);rod(P(a,-depth+.2,z),P(a,-depth/2,z+up+.18),.15,32)}}
// a steep coped gable rising out of a wall, with a finial
function gable(ax,pos,dir,c,w,z,up,d=.14){const P=P3(ax,pos,dir),B=onWall(ax,pos,dir,c),h=w/2;quad(P(c-h,d,z),P(c+h,d,z),P(c,d,z+up),P(c,d,z+up),BR,[0,up,w,0]);tri(P(c-h,-.5,z),P(c+h,-.5,z),P(c,-.5,z+up),BR);
 for(const s of [-1,1]){const a=P(c+s*(h+.1),d-.2,z-.1),b=P(c,d-.2,z+up+.12);rod(a,b,.2,32);B(-.45,d+.2,s*h-.26,s*h+.26,z-.5,z+.16,32);
  quad(P(c+s*h,d-.2,z),P(c+s*h,-3.4,z),P(c,-3.4,z+up),P(c,d-.2,z+up),36,[0,hypot(h,up),3.4,0])}
 const q=P(c,d-.1,z+up);prism(q[0],q[1],.16,.1,z+up+.1,z+up+.5,6,32);prism(q[0],q[1],.2,.02,z+up+.5,z+up+1.15,6,32)}
function chimney(x,y,z,h,n=3){box(x-.5,y-.28-n*.22,z,x+.5,y+.28+n*.22,z+.5,32);for(let i=0;i<n;i++){const yy=y+(i-(n-1)/2)*.5;prism(x,yy,.24,.24,z+.5,z+h,8,BR);prism(x,yy,.32,.32,z+h,z+h+.16,8,32);prism(x,yy,.14,.12,z+h+.16,z+h+.55,8,44)}}
// an octagonal turret with a moulded cap and a spirelet
function turret(x,y,r,z0,z1,cap=2.2,m=32){prism(x,y,r,r,z0,z1,8,m,PI/8);for(const z of [z1-3.2,z1-.5])if(z>z0)prism(x,y,r+.1,r+.1,z,z+.16,8,32,PI/8);
 prism(x,y,r+.14,r+.14,z1,z1+.2,8,32,PI/8);for(let i=0;i<8;i++){const a=PI/8+(i+.5)/8*2*PI,c=cos(a)*r,s=sin(a)*r;box(x+c-.12,y+s-.12,z1+.2,x+c+.12,y+s+.12,z1+.55,32)}
 prism(x,y,r*.8,.05,z1+.2,z1+.2+cap,8,36,PI/8);prism(x,y,.09,.02,z1+.1+cap,z1+.75+cap,6,44)}
// ivy, grass tufts and branches come out of one painted sheet; the numbers are u0,v0,u1,v1
const LEAF={branch:[0,0,.5,.5],branch2:[0,.5,.5,1],grass:[.5,0,1,.25],fallen:[.5,.25,1,.5],ivy:[.5,.5,1,1]};
const ivy=(ax,pos,dir,a0,a1,z0,z1,d=.06)=>late(()=>{AO=.9;const L=LEAF.ivy,w=a1-a0,n=max(1,round(w/2.6)),M=[L[2],L[1],L[0],L[3]];for(let i=0;i<n;i++){const p=a0+w*i/n-.2,q=a0+w*(i+1)/n+.2,t=z1-(i%2)*.7;panel(ax,pos,dir,d+.06+i*.004,p,q,z0,t,47,i%2?M:L);panel(ax,pos,dir,d+.13+i*.004,p+.2,q-.35,z0,t*.86,47,i%2?L:M);panel(ax,pos,dir,d+.20+i*.004,p+.45,q-.1,z0,t*.55,47,i%2?M:L)}AO=1});
// an arched oak door set in a wall
function mdoor(ax,pos,dir,c,W=1.5,zs=1.7){PAR=[W,zs,0];panel(ax,pos,dir,.03,c-W/2-.01,c+W/2+.01,0,zs+rise(W),49,[-W/2-.01,zs+rise(W),W/2+.01,0]);PAR=[0,0,0];archRing(ax,pos,dir,c,W,0,zs,.2,.14,32)}
// a stone tablet on a wall, with a cell of the picture sheet inside a moulded frame
function framed(ax,pos,dir,c,z,w,h,k){const B=onWall(ax,pos,dir,c);B(0,.06,-w/2-.06,w/2+.06,z-h/2-.06,z+h/2+.06,32);panel(ax,pos,dir,.07,c-w/2,c+w/2,z-h/2,z+h/2,8,cell(k))}
// the big lantern on top of a gate pier
function lanternBig(x,y,z){box(x-.16,y-.16,z,x+.16,y+.16,z+.08,44);const q=(r,zz,k)=>[x+r*[1,-1,-1,1][k&3],y+r*[1,1,-1,-1][k&3],zz];for(let k=0;k<4;k++){quad(q(.14,z+.08,k),q(.14,z+.08,k+1),q(.21,z+.56,k+1),q(.21,z+.56,k),6);rod(q(.14,z+.08,k),q(.21,z+.56,k),.014,44)}
 prism(x,y,.34,.34,z+.56,z+.6,4,44,PI/4);prism(x,y,.34,.06,z+.6,z+.86,4,44,PI/4);prism(x,y,.04,0,z+.86,z+1.1,4,44);lamp([x,y+.45,z+.3],2.0,WARM,{p:[x,y,z+.32],r:1.6},[-60,-110,60,SB])}

// ---------- the ground ----------
pz(0,-QX,-QY,QX,QY,31);pz(0,-QX,QY,QX,QY+3.6,54);pz(0,-2,SB-.8,2,-QY,35);pz(0,-CX,GY-.5,CX,SB,34);pz(-.03,-300,-340,300,280,51);
// outside the Lodge Gate (CAMPUS "The two ways out"): the redwood lane south to the city, 6.6 m with pale kerbs; the drive east along the car park wall to faculty
// parking and the front (Marina and the Jaguar leave by it on Monday, monday.js); and the gravel track round the west wall to the service gate (the 911's way in)
pz(0,-3.3,-250,3.3,GY-.5,34);pz(0,3.3,-66.2,66,-59.3,34);pz(0,49.6,-66.2,56.2,-16,34);pz(0,-29.2,-64.4,-3.3,-59.6,34);pz(0,-29.2,-64.4,-24.8,-40.4,34);pz(0,-29.2,-44.6,-15.2,-40.4,34);
for(const s of [-1,1]){for(const [a,b] of s<0?[[-250,-64.4],[-59.6,GY-.6]]:[[-250,-66.2],[-59.3,GY-.6]])box(s*3.3,a,0,s*3.56,b,.13,32);}box(3.3,-59.3,0,66,-59.05,.13,32);box(3.56,-66.45,0,49.6,-66.2,.13,32);

// ---------- west: North Hall ----------
{const bays=[-17.6,-13.3,-9,-4.7,4.7,9,13.3,17.6],W=['x',-QX,1];
 range(...W,-QY,QY,11.4,{gaps:[[-2.25,2.25]],door:{c:0,W:2,zs:2,th:.35},strings:[3.75,7.3],bays,floors:[{z:1.05,w:1.9,h:1.95,lit:[1,6]},{z:4.5,w:1.9,h:2.0,tr:1,lit:[2,5]},{z:8.0,w:1.9,h:1.9,lit:[0,3,4,6]}]});
 mwin(...W,0,5.5,2.5,2.1,1,3.3,1);mwin(...W,0,8.9,1.9,1.9,0,5.2);
 for(const y of [-19.5,-15.45,-11.15,-6.85,6.85,11.15,15.45,19.5]){buttress(...W,y,.62,[[.85,3.4],[.6,7.0],[.36,9.9]]);block(-22,y-.31,-21.15,y+.31,.2,3.4)}
 gable(...W,0,5.6,11.4,4.6);gable(...W,-13.3,4.6,11.4,3.8);gable(...W,13.3,4.6,11.4,3.8);for(const y of [-13.3,13.3])awin('x',-QX+.14,1,y,.9,12.0,13.2,y<0?38:39,y);awin('x',-QX+.14,1,0,1.1,12.1,13.5,38,2);
 roof(...W,-QY,QY,11.9,16,5.7);   // 16 m deep, as CAMPUS.md and the dorm's west rooms have it; its back wall is in ../opening/outbuildings/yard.js
 chimney(-28,-8.7,15.6,3.4,4);chimney(-28,7.6,15.6,3.4,4);chimney(-26,17,14.2,3.2,2);
 for(const y of [-10.45,-7.4,10.45])pipe(...W,y,0,10.5);
 ivy(...W,-19.2,-15.8,.1,8.4);ivy(...W,15.8,19.2,.1,6.6);ivy(...W,6.9,8.1,.1,4.4);
 // the porch: an arch at the front, the oak doors at the back, a lantern under the ceiling
 const F=-19.5,ZP=4.5;for(const s of [-1,1]){box(-22,s*1.75,0,F,s*2.25,ZP,32);box(-22,s*2.25,0,F,s*2.33,.6,32);block(-22,s*1.75,F,s*2.3,.22,4.5);
  box(F-.02,s*1.1,0,F-.5,s*1.8,ZP,32);block(F-.5,s*1.1,F,s*1.8,.2,4.5);buttress('x',F,1,s*1.98,.5,[[.55,2.4],[.3,3.5]]);block(F,s*1.98-.25,F+.55,s*1.98+.25,.16,3)}
 archWall('x',F,1,0,2.2,2.0,ZP,.5,32,32);archRing('x',F,1,0,2.2,0,2.0,.2,.14,32);archRing('x',F,1,0,2.62,0,2.0,.14,.07,32);archRing('x',F-.5,-1,0,2.2,0,2.0,.12,.08,32);
 pz(3.95,-22,-1.8,F-.5,1.8,52);for(const x of [-21.2,-20.5])box(x-.08,-1.75,3.7,x+.08,1.75,3.95,32);battle('x',F,1,-2.25,2.25,ZP,32,.5,.4,.4);box(-22,-2.25,ZP-.05,F-.3,2.25,ZP,32);for(const s of [-1,1])battle('y',s*2.25,s,-22,F,ZP,32,.5,.4,.4);
 doorLeaves('porch',...W,0,2,0,2,3.45,-.14);TG=FILL.porch;vestibule(-22.35,-25,1.6,0,3.5);TG=G;tympanum(-22.07,0,2.0,2.0,2.33);archRing('x',-QX,1,0,2.0,0,2.0,.18,.16,32);
 ZONE=[-22.2,-1.9,-17,1.9];hangLantern(-20.6,0,3.1,3.95,1.6,1.0);ZONE=Z_QUAD;
 for(const s of [-1,1])wallLantern(...W,s*2.95,2.7);lamp([-18.7,0,3.0],1.6,WARM);framed('y',1.75,-1,-20.7,1.6,.9,.65,9);}

// ---------- east: the main building and the clock tower ----------
// The back of the building whose Georgian front the roads see (docs/CAMPUS.md). Great halls below, classrooms on the third floor: Room 12 is behind the four windows north of the
// tower, and the window next to the tower ends its corridor.
{const E=['x',QX,-1],T=['x',20.4,-1],tw=4.2,TZ=13,CT=18.3,ct=3.15;
 for(const [a0,a1,lit] of [[-QY,-tw,1],[tw,QY,0]]){range(...E,a0,a1,12.2,{strings:[1.5,8.5]});const n=3,st=(a1-a0)/n;
  for(let i=0;i<n;i++)awin(...E,a0+st*(i+.5),2.7,2.2,6.0,(lit?[1,1,0]:[0,1,0])[i]?38:39,i+lit*3+1);
  [5.7,8.55,10.85,13.15,15.45].forEach((y,i)=>swin(...E,lit?-y:y,9.15,1.4,2.25,lit&&i===3,i+lit*5));
  for(let i=0;i<=n;i++){const c=clamp(a0+st*i,a0+(lit?.4:1.5),a1-(lit?1.5:.4));buttress(...E,c,.75,[[1.15,4.4],[.8,7.25]]);block(QX-1.15,c-.38,QX,c+.38,.2,4.4);prism(QX-.2,c,.3,.3,12.2,13.6,4,32,PI/4);prism(QX-.2,c,.34,.02,13.6,15.2,4,32,PI/4)}
  roof(...E,a0,a1,12.5,12.5,2.8);chimney(28.2,lit?-10.8:10.8,14.2,2.7,4)}
 for(const y of [-14.17,14.17])pipe(...E,y,0,11.2);
 ivy(...E,15.6,19.4,.1,7.2);ivy(...E,-19.4,-16.8,.1,5.2);
 // the foot of the tower: stone corner turrets, the west door with its steps, a great window over it
 const x1=20.4+2*tw,wt=.5,DW=2.4,DZ=2.8;for(const s of [-1,1]){panel(...T,0,s*DW/2,s*tw,0,TZ,BR);py(s*tw,s,20.4,x1,0,TZ,BR);quad([20.4,s*DW/2,.3],[20.4+wt,s*DW/2,.3],[20.4+wt,s*DW/2,DZ],[20.4,s*DW/2,DZ],32,0,[0,-s,0])}px(x1,1,-tw,tw,0,TZ,BR);
 archWall(...T,0,DW,DZ,TZ,wt,BR,32);box(20.4,-DW/2,0,20.4+wt,DW/2,.3,32);doorLeaves('tower',...T,0,DW,.3,DZ,4.62,-.3);TG=FILL.tower;vestibule(20.4+wt,28.4,3.6,.3,4.9);TG=G;
 block(20.4,-tw,QX,tw,.25,12);
 for(const [x,y] of [[20.4,-tw],[20.4,tw],[x1,-tw],[x1,tw]]){prism(x,y,.95,.95,0,TZ,8,32,PI/8);for(const z of [6.0,9.6])prism(x,y,1.05,1.05,z,z+.2,8,32,PI/8);prism(x,y,1.1,1.1,TZ,TZ+.3,8,32,PI/8);prism(x,y,.98,.06,TZ+.3,TZ+1.5,8,36,PI/8)}for(const y of [-tw,tw])block(19.5,y-.9,21.3,y+.9,.16,12);
 for(const w of [T,['y',-tw,-1],['y',tw,1]]){const B=onWall(...w,w[0]==='x'?0:24.6);B(0,.14,-tw,tw,6.0,6.26,32);B(0,.1,-tw,w===T?-1.9:tw,0,.8,32);if(w===T)B(0,.1,1.9,tw,0,.8,32);B(0,.2,-tw,tw,TZ-.3,TZ-.1,32);B(-.3,.34,-tw,tw,TZ-.1,TZ+.16,32)}
 // the weathered shoulder between the foot and the clock stage
 for(const s of [-1,1])quad([20.5,s*(tw+.3),TZ+.16],[x1,s*(tw+.3),TZ+.16],[x1,s*ct,TZ+.85],[20.5,s*ct,TZ+.85],36,[0,1.3,8.3,0],[0,s*.5,.86]);
 // the clock stage: brick with stone quoins, a gilt-rimmed dial on every side, a cornice, a low slate roof, a brick lantern with a pyramid cap and a gilt finial. The same from every road and window
 const cx=20.4+ct,faces=h=>[['x',cx-h,-1,0],['x',cx+h,1,0],['y',-h,-1,cx],['y',h,1,cx]],hip=(r0,z0,r1,z1,m)=>{const q=(r,z,k)=>[cx+r*[1,-1,-1,1][k&3],r*[1,1,-1,-1][k&3],z],L=hypot(r0-r1,z1-z0);for(let k=0;k<4;k++)quad(q(r0,z0,k),q(r0,z0,k+1),q(r1,z1,k+1),q(r1,z1,k),m,[0,L,2*r0,0])};
 box(cx-ct,-ct,TZ-.1,cx+ct,ct,CT,BR);
 for(const [ax,pos,dir,c] of faces(ct)){const B=onWall(ax,pos,dir,c);for(let i=0,z=TZ+.2;z<CT-.3;i++,z+=.46){const w=i%2?.42:.68;for(const s of [-1,1])B(0,.05,s*(ct+.05),s*(ct-w),z,min(z+.43,CT-.1),32)}
  panel(ax,pos,dir,.10,c-1.96,c+1.96,15.7-1.96,15.7+1.96,37,[0,0,1,1]);ringFrame(ax,pos,dir,c,15.7,1.94,.31,.2,59,40);ringFrame(ax,pos,dir,c,15.7,1.94,.10,.27,59,40);for(const [a,b] of [[0,1],[1,0],[0,-1],[-1,0]])B(0,.3,a*2.1-.1,a*2.1+.1,15.7+b*2.1-.1,15.7+b*2.1+.1,59);
  B(0,.14,-ct-.14,ct+.14,CT-.12,CT+.04,32);for(let i=0;i<13;i++)B(0,.28,-ct+.08+i*.5,-ct+.22+i*.5,CT+.04,CT+.2,32);B(0,.42,-ct-.42,ct+.42,CT+.2,CT+.42,32)}
 hip(ct+.42,CT+.42,1.62,20.45,36);box(cx-1.62,-1.62,20.42,cx+1.62,1.62,20.66,32);box(cx-1.3,-1.3,20.66,cx+1.3,1.3,22.8,BR);
 for(const [ax,pos,dir,c] of faces(1.3)){const B=onWall(ax,pos,dir,c);for(const s of [-1,1])B(0,.07,s*1.37,s*1.02,20.66,22.8,32);swin(ax,pos,dir,c,21.0,.95,1.45,1,3,2,3)}
 box(cx-1.48,-1.48,22.72,cx+1.48,1.48,22.86,32);box(cx-1.75,-1.75,22.86,cx+1.75,1.75,23.06,32);hip(1.72,23.06,.07,25.9,36);prism(cx,0,.13,.13,25.75,25.95,8,59);prism(cx,0,.05,.26,25.95,26.2,10,59);prism(cx,0,.26,.05,26.2,26.45,10,59);prism(cx,0,.045,.012,26.45,27.5,6,59);
 awin(...T,0,3.4,6.9,10.2,38,9);
 for(const s of [-1,1]){const B=onWall(...T,s*2.75);B(0,.22,-.28,.28,7.6,7.9,32);prism(20.22,s*2.75,.17,.13,7.9,9.3,8,32);prism(20.22,s*2.75,.1,.09,9.3,9.62,8,32);B(0,.3,-.3,.3,9.85,10.1,32);prism(20.2,s*2.75,.3,.02,10.1,11.4,4,32,PI/4)}
 archRing(...T,0,DW,.3,DZ,.2,.5,32);archRing(...T,0,DW+.4,.3,DZ,.2,.34,32);archRing(...T,0,DW+.8,.3,DZ,.16,.18,32);
 for(let i=0;i<2;i++)box(20.4,-2.3-.35*(1-i),i*.15,18.95+.4*i,2.3+.35*(1-i),.15+i*.15,32);block(18.95,-2.65,20.4,2.65,.2,.3);
 for(const s of [-1,1]){wallLantern(...T,s*2.4,3.1);box(19.75,s*2.95-.12,6.26,19.98,s*2.95+.12,6.44,44);lamp([18.9,s*2.3,6.9],3.2,[1,.80,.55],null,[12,-9,40,9])}lamp([19.3,0,3.2],1.9,WARM);
 // two small floods on the shoulders light the clock stage at night
 for(const s of [-1,1])lamp([18.3,s*2.6,13.9],2.5,[1,.80,.55],null,[20.6,-3.4,27,3.4]);
 // floodlights in the paving at its foot
 for(const s of [-1,1]){box(17.95,s*3.5-.14,0,18.25,s*3.5+.14,.2,44);lamp([17.9,s*2.9,.5],3.4,[1,.78,.52],null,[18.4,-14,40,14]);block(17.95,s*3.5-.14,18.25,s*3.5+.14,.15,0)}}

// its south end stands behind the car park's east wall: the Georgian side of the building, sashes with dark shutters
{const x0=22,x1=34.5,y0=-35.1,H=12.1,sash=(ax,pos,dir,c,z,lit,sd)=>{swin(ax,pos,dir,c,z,1.15,2.0,lit,sd,3,4);const B=onWall(ax,pos,dir,c);for(const s of [-1,1]){B(0,.07,s*.74,s*1.24,z-.02,z+2.02,44);for(let i=0;i<7;i++)B(.07,.085,s*.80,s*1.18,z+.1+i*.27,z+.27+i*.27,44)}B(0,.14,-.13,.13,z+2.0,z+2.36,32)};
 px(x0,-1,y0,-QY,0,H,BR);py(y0,-1,x0,x1,0,H,BR);const W=onWall('x',x0,-1,0),S=onWall('y',y0,-1,0);for(const z of [4.0,7.8]){W(0,.08,y0,SB,z,z+.2,32);S(0,.08,x0,x1,z,z+.2,32)}W(0,.35,y0-.35,-QY,H-.05,H+.3,32);S(0,.35,x0-.35,x1,H-.05,H+.3,32);
 for(let i=0,z=.1;z<H-.5;i++,z+=.46){const w=i%2?.4:.66;W(0,.05,y0-.05,y0+w,z,z+.43,32);S(0,.05,x0-.05,x0+w,z,z+.43,32)}
 for(const [j,z] of [1.25,5.1,8.9].entries()){for(const y of [-33.3,-30.2])sash('x',x0,-1,y,z,j===1&&y<-33,j+20);for(const [i,x] of [24.1,26.9,29.7,32.5].entries())sash('y',y0,-1,x,z,0,j*4+i)}
 roof('x',x0,-1,y0,-QY,H+.3,x1-x0,2.9);chimney(28.2,-32.4,14.4,2.5,4);pipe('x',x0,-1,-28.5,2.6,11.3)}

// ---------- north: the cloister, with the chapel gable over its east end ----------
{const A=['y',QY,-1],n=10,st=2*QX/n,W=3.3,D=3.6;
 for(let i=0;i<n;i++){const c=-QX+st*(i+.5);archWall(...A,c,W,1.95,4.75,.55,32,32);archRing(...A,c,W,0,1.95,.17,.1,32);archRing('y',QY+.55,1,c,W,0,1.95,.12,.06,32)}
 for(let i=0;i<=n;i++){const c=-QX+st*i,w=(st-W)/2,x0=max(-QX,c-w),x1=min(QX,c+w);box(x0,QY,0,x1,QY+.55,4.75,32);block(x0,QY,x1,QY+.55,.2,4.6);
  if(i>0&&i<n){buttress(...A,c,.6,[[.75,3.0],[.45,4.4]]);block(c-.3,QY-.75,c+.3,QY,.16,3);box(c-.2,QY+D-.16,0,c+.2,QY+D,4.5,32);
   // a pointed rib across the walk at every pier
   const R=archPts(D-.7,CR),yc=QY+.55+(D-.7)/2,zz=2.05;for(const s of [-1,1])for(let k=0;k<R.length-1;k++){const q=(m,dx,r)=>[c+dx,yc+s*(R[m][0]-r),zz+R[m][1]-r*.6];quad(q(k,-.11,.13),q(k+1,-.11,.13),q(k+1,.11,.13),q(k,.11,.13),32);for(const e of [-.11,.11])quad(q(k,e,-.5),q(k+1,e,-.5),q(k+1,e,.13),q(k,e,.13),32)}}}
 pz(4.4,-QX,QY+.5,QX,QY+D,52);panel('y',QY+D,-1,0,-QX,QX,0,4.6,55,[0,4.6,44,0]);panel('x',-QX,1,0,QY,QY+D,0,4.6,55,[0,4.6,D,0]);panel('x',QX,-1,0,QY,QY+D,0,4.6,55,[0,4.6,D,0]);onWall('y',QY+D,-1,0)(0,.1,-QX,QX,0,.4,32);
 range(...A,-QX,QX,11,{z0:4.75,strings:[4.75],bays:Array.from({length:7},(_,i)=>-QX+st*(i+.5)),floors:[{z:6.3,w:2.1,h:2.4,tr:1,lit:[1,2,5]}]});roof(...A,-QX,8.8,11.5,10.9,5);
 // its back over the Kitchen Court (y 30.5, docs/CAMPUS.md): the Dean's row's windows below, Pembroke's at x -6.6 lit, the Long Room's above, a parapet, a staff door
 {const BK=['y',30.5,1];range(...BK,-QX,8.8,11,{strings:[4.2,10.3],bays:[-19.8,-15.4,-11,-6.6,-2.2,2.2,6.6],floors:[{z:1.15,w:1.6,h:2.1,tr:1,lit:[3,5]},{z:6.0,w:1.9,h:2.6,tr:1,lit:[0,4]}]});
  for(const x of [-17.6,-13.2,-8.8,-4.4,4.4])buttress(...BK,x,.5,[[.45,3.6],[.28,9.6]]);mdoor(...BK,0,1.25,1.95);onWall(...BK,0)(0,.6,-.95,.95,0,.14,32);onWall(...BK,0)(0,.24,-1.2,1.2,3.0,3.16,32);wallLantern(...BK,-1.2,2.9);pipe(...BK,-21.4,0,10.4);pipe(...BK,8.2,0,10.4)}
 for(let i=1;i<7;i++)buttress(...A,-QX+st*i,.5,[[.3,9.6]]);for(const i of [2,5])pipe(...A,-QX+st*i+.5,4.95,10.1);chimney(-9,26.4,14.4,3,3);
 // chapel gable with the rose window
 const cc=15.4,CB=onWall('y',QY,-1,cc);box(cc-6.6,QY-.1,4.9,cc+6.6,QY+.3,11.6,BR);for(const s of [-1,1])turret(cc+s*6.0,QY,.72,4.7,14.5,3);gable('y',QY,-1,cc,12,11.6,8.2,.12);
 PAR=[2.1,0,0];panel('y',QY,-1,.2,cc-2.15,cc+2.15,10.9-2.15,10.9+2.15,40,[-1,1,1,-1]);PAR=[0,0,0];ringFrame('y',QY,-1,cc,10.9,2.1,.34,.36,32,40);
 for(const s of [-1,0,1])awin('y',QY-.1,-1,cc+s*1.9,1.05,5.6,6.7,38,s+21);CB(.1,.22,-5.4,5.4,13.6,13.78,32);awin('y',QY-.14,-1,cc,.9,15.0,16.2,53,4);
 for(const s of [-1,1])quad([cc,QY-.1,19.8],[cc,QY+22,19.8],[cc+s*6.2,QY+22,11.6],[cc+s*6.2,QY-.1,11.6],36,[0,10,22,0]);
 ZONE=[-22.5,17.2,22.5,23.8];for(const x of [-15.4,-4.4,6.6,15.4])hangLantern(x,QY+2.05,2.95,4.4,3.4,1.0);ZONE=Z_QUAD;
 for(const x of [-11,4.4,17.6])bench('y',QY+D,-1,x,1.8);for(const x of [-6.6,11])mdoor('y',QY+D,-1,x);for(const [x,c] of [[-15.4,2],[-2.2,3],[6.6,5]])framed('y',QY+D,-1,x,1.75,1.2,.9,c);}

// ---------- south: the gatehouse and its wings ----------
{for(const [a0,a1,k] of [[-QX,-4.4,0],[4.4,QX,1]]){const n=4,st=(a1-a0)/n,bays=Array.from({length:n},(_,i)=>a0+st*(i+.5));
  range('y',-QY,1,a0,a1,7.9,{strings:[3.9],bays,floors:[{z:1.1,w:1.9,h:1.9,lit:k?[2]:[1]},{z:4.75,w:1.9,h:1.9,lit:k?[0,3]:[0,2]}]});
  range('y',SB,-1,a0,a1,7.9,{strings:[3.9],bays,floors:[{z:1.1,w:1.9,h:1.9,lit:k?[]:[2]},{z:4.75,w:1.9,h:1.9,lit:k?[1,2]:[0,3]}]});
  for(let i=1;i<n;i++)for(const [p,d] of [[-QY,1],[SB,-1]]){buttress('y',p,d,a0+st*i,.6,[[.75,3.4],[.45,6.6]]);block(a0+st*i-.3,p,a0+st*i+.3,p+d*.75,.18,3.4);if(i===2)pipe('y',p,d,a0+st*i+(k?.52:-.52),0,7.0)}
  roof('y',-QY,1,a0,a1,8.4,8,4);chimney(k?13:-13,-24,11.4,2.6,2);
  if(!k){range('x',-QX,-1,SB,-QY,7.9,{strings:[3.9],bays:[-24],floors:[{z:1.1,w:1.6,h:1.9},{z:4.75,w:1.6,h:1.9,tr:1,lit:[0]}]});pipe('x',-QX,-1,-27.4,0,7.6)}}   // the Masters' wing's west end, seen from the west walk (fix-school-2)
 ivy('y',-QY,1,17.9,21.6,.1,6.4);ivy('y',SB,-1,6.2,8.4,.1,5);ivy('y',SB,-1,-12.9,-9.2,.1,3.8);
 const F0=-19.3,F1=-28.7,W=4,zs=2.5,H=12.2,R=archPts(W);
 for(const s of [-1,1]){box(s*2,F0,0,s*4.4,F1,H,BR);block(s*2,F0,s*4.4,F1,.22,8);for(const y of [F0,F1]){turret(s*4.4,y,.82,0,H+2.0,2.6);block(s*4.4-.75,y-.75,s*4.4+.75,y+.75,.14,8)}box(s*2,F0-.06,0,s*1.94,F1+.06,.5,32)}
 for(const [p,d] of [[F0,1],[F1,-1]]){archWall('y',p,d,0,W,zs,H,.01,BR,32);archRing('y',p,d,0,W,0,zs,.3,.24,32);archRing('y',p,d,0,W+.6,0,zs,.18,.12,32);const B=onWall('y',p,d,0);B(0,.1,-3.7,3.7,6.1,6.3,32);B(0,.1,-3.7,3.7,10.9,11.1,32);battle('y',p,d,-3.7,3.7,H,32,.6,.45,.5);
  for(const s of [-1,1]){mwin('y',p,d,s*2.65,7.2,1.2,2.3,s<0,s*5+p);wallLantern('y',p,d,s*2.95,3.2)}B(0,.12,-1.05,1.05,6.9,9.4,32);B(0,.2,-1.1,1.1,9.4,9.55,32);panel('y',p,d,.13,-.95,.95,7.2,9.1,8,cell(0))}
 // the passage: a pointed vault all the way through, with ribs
 for(const s of [-1,1]){for(let i=0;i<R.length-1;i++)quad([s*R[i][0],F0,zs+R[i][1]],[s*R[i+1][0],F0,zs+R[i+1][1]],[s*R[i+1][0],F1,zs+R[i+1][1]],[s*R[i][0],F1,zs+R[i][1]],32);
  for(const y of [-21.6,-24,-26.4]){box(s*2,y-.14,0,s*1.86,y+.14,zs,32);for(let i=0;i<R.length-1;i++){const q=(k,dy,r)=>[s*(R[k][0]-r*.9),y+dy,zs+R[k][1]-r];quad(q(i,-.14,.14),q(i+1,-.14,.14),q(i+1,.14,.14),q(i,.14,.14),32);for(const e of [-.14,.14])quad(q(i,e,0),q(i+1,e,0),q(i+1,e,.14),q(i,e,.14),32)}}}
 framed('y',F0,1,3.08,1.62,.66,.84,9);
 ZONE=[-2.1,-31,2.1,-17.5];hangLantern(0,-24,3.5,5.2,2.6,1.3);lamp([0,-18.3,3.6],1.6,WARM,null,[-22,-22.5,22,-10]);lamp([0,-29.8,3.6],1.8,WARM,null,[-15,-45,15,-25.5]);ZONE=Z_QUAD}

// ---------- the quad: hedges, lamps, the armillary sphere, trees ----------
{for(const sx of [-1,1])for(const sy of [-1,1]){hedge(sx*6.9,sy*2.75,sx*11.8,sy*3.4,.82);hedge(sx*14.2,sy*2.75,sx*17.4,sy*3.4,.82);hedge(sx*2.75,sy*6.9,sx*3.4,sy*10.6,.82);hedge(sx*2.75,sy*13,sx*3.4,sy*15.4,.82);
  yew(sx*17.6,sy*15.8,1.8);yew(sx*6.2,sy*3.1,1.5);yew(sx*3.1,sy*6.2,1.5)}
 for(const sx of [-1,1])for(const sy of [-1,1])lampPost(sx*4.5,sy*4.5,3.6);for(const [x,y] of [[-13,3.05],[13,-3.05],[-3.05,-11.8],[3.05,11.8]])lampPost(x,y,3.6);
 bench('y',3.35,-1,13,1.7);bench('y',-3.35,1,-13,1.7);bench('x',3.35,-1,-11.8,1.7);bench('x',-3.35,1,11.8,1.7);
 // the centre: octagonal steps, a pedestal, and a bronze armillary whose broad band carries the thirteen signs
 prism(0,0,2.1,2.1,0,.16,8,32,PI/8);prism(0,0,1.65,1.65,.16,.32,8,32,PI/8);prism(0,0,.62,.55,.32,.5,8,32,PI/8);prism(0,0,.42,.36,.5,1.25,8,32,PI/8);prism(0,0,.58,.58,1.25,1.4,8,32,PI/8);prism(0,0,.1,.07,1.4,1.62,8,50);
 const c=[0,0,2.5],ax=norm([0,.62,.78]),e=ax.map(v=>v*1.25);hoop(c,.95,ax,.1,50,40);hoop(c,.9,[1,0,0],.028,50,40);hoop(c,.9,norm([.15,1,.1]),.028,50,40);hoop(c,.86,norm([-.5,.35,.8]),.05,50,40);
 rod([-e[0],-e[1],2.5-e[2]],[e[0],e[1],2.5+e[2]],.022,50);rod([e[0],e[1],2.5+e[2]],[e[0]*1.2,e[1]*1.2,2.5+e[2]*1.2],.05,50);prism(0,0,.06,.16,2.36,2.5,8,50);prism(0,0,.16,.06,2.5,2.64,8,50);
 for(const t of [0,PI/2,PI,1.5*PI])rod([.05*cos(t),.05*sin(t),1.6],[.62*cos(t),.62*sin(t),1.85],.022,50);block(-1.8,-1.8,1.8,1.8,.2,.32);OCC.push([-.4,-.4,.4,.4,0,1.5])}

// ---------- student parking and the Lodge Gate ----------
{ZONE=Z_PARK;const wall=(ax,pos,dir,a0,a1,h)=>{const B=onWall(ax,pos,dir,0);B(-.4,0,a0,a1,0,h,BR);B(-.5,.1,a0,a1,h,h+.12,32);B(-.44,.04,a0,a1,h+.12,h+.24,32);B(0,.06,a0,a1,0,.4,32);const n=round((a1-a0)/4.6);for(let i=0;i<=n;i++){const t=a0+(a1-a0)*i/n;B(-.55,.14,t-.3,t+.3,0,h+.34,32);B(-.62,.2,t-.36,t+.36,h+.34,h+.46,32)}};
 wall('x',-CX,1,GY,SB,2.5);wall('x',CX,-1,GY,SB,2.5);for(const s of [-1,1])wall('y',GY,1,s<0?-CX:3.75,s<0?-3.75:CX,2.1);
 for(const s of [-1,1]){if(s<0)hedge(s*(CX-.16),-31.2,s*(CX-.85),-41,1.15);else{const n=BOXES.length;hedge(CX-.16,-35.6,CX-.85,-41,1.15);BOXES.length=n;OCC.pop();block(CX-.16,-31.2,CX-.85,-41,.22,1.15);PAR=[0,0,0];bicycle('x',CX,-1,-32.5);PAR=[1,0,0];bicycle('x',CX,-1,-34.4,-1);PAR=[0,0,0]}hedge(s*(CX-.16),-43.2,s*(CX-.85),s<0?-55.6:-49.6,1.15)}
 for(const [x,y] of [[-14.2,-33.2],[14.2,-38.2],[-14.2,-44.9],[-13.9,-52.6],[6.2,-55.6]])lampPost(x,y,5.6);
 // a turning circle in the middle: a kerbed bed of box with a lamp standing in it
 prism(0,-42.5,1.75,1.75,0,.17,28,32);prism(0,-42.5,1.6,1.6,.17,.2,28,51);for(let i=0;i<20;i++){const a=i/20*2*PI;prism(1.3*cos(a),-42.5+1.3*sin(a),.25,.2,.15,.52,7,43,a)}prism(0,-42.5,.75,.6,.17,.42,14,43);
 lampPost(0,-42.5,6.4);block(-1.3,-43.8,1.3,-41.2,.45,.5);
 for(const c of CARS){const s=sign(c.x);box(s*13.75,c.y-.8,0,s*13.92,c.y+.8,.12,32)}
 for(const x of [5.0,6.2])prism(x,-30.4,.035,.035,0,2.25,8,44);box(4.95,-30.42,1.35,6.25,-30.38,2.15,44);py(-30.425,-1,4.99,6.21,1.39,2.11,8,cell(8));py(-30.375,1,4.99,6.21,1.39,2.11,8,cell(8));block(4.95,-30.48,6.25,-30.32,.15,0);
 // the porter's lodge beside the gates
 const L={x0:9.2,x1:14.9,y0:-56.9,y1:-51.6},xm=(L.x0+L.x1)/2;box(L.x0,L.y0,0,L.x1,L.y1,3.2,BR);block(L.x0,L.y0,L.x1,L.y1,.25,3.2);onWall('x',L.x0,-1,-54.25)(0,.08,-2.65,2.65,0,.4,32);onWall('y',L.y1,1,xm)(0,.08,-2.85,2.85,0,.4,32);
 mwin('x',L.x0,-1,-55.4,1.1,1.2,1.3,1,41);mdoor('x',L.x0,-1,-53.1,1.1,1.7);mwin('y',L.y1,1,12.05,1.1,2.2,1.3,1,43);
 for(const s of [-1,1]){quad([xm+s*3.2,L.y0-.3,3.05],[xm+s*3.2,L.y1+.35,3.05],[xm,L.y1+.35,5.9],[xm,L.y0-.3,5.9],36,[0,4.3,5.6,0]);rod([xm+s*3.2,L.y1+.3,3.0],[xm,L.y1+.3,5.88],.1,13)}tri([L.x0,L.y1,3.2],[L.x1,L.y1,3.2],[xm,L.y1,5.75],BR);
 for(const s of [-1,1])rod([xm+s*3.24,L.y0-.3,3.0],[xm+s*3.24,L.y1+.35,3.0],.05,44);pipe('y',L.y1,1,L.x0+.2,0,2.6);
 prism(xm+1.2,-54.6,.3,.3,4.2,6.6,4,BR,PI/4);prism(xm+1.2,-54.6,.4,.4,6.6,6.76,4,32,PI/4);wallLantern('x',L.x0,-1,-52.1,2.35);lamp([8.6,-52.6,2.4],1.4,WARM);
 // gate piers, and a pair of iron gates under an overthrow that carries the crest
 for(const s of [-1,1]){const x=s*3.3;box(x-.48,GY-.68,0,x+.48,GY+.28,.5,32);box(x-.4,GY-.6,.5,x+.4,GY+.2,3.5,32);box(x-.52,GY-.72,3.5,x+.52,GY+.32,3.66,32);box(x-.45,GY-.65,3.66,x+.45,GY+.25,3.78,32);block(x-.5,GY-.7,x+.5,GY+.3,.2,3.8);
  lanternBig(x,GY-.2,3.78);panel('y',GY+.2,1,.02,x-.32,x+.32,1.75,2.39,8,cell(s<0?10:11))}
 // the two leaves stand open, swung into the car park a little past square, as Keep Up and Going Home draw them (../routes/keep-up/academy.js): Vera
 // has them open at eleven on Friday, Eli comes back through them at half past three, and by day the school keeps them open. M() takes a point of the
 // shut pair (x across the gateway) to where it stands on its open leaf, hinged at the pier
 const gx=2.9,gy=GY-.2,top=x=>2.55+.75*cos(x/gx*PI/2),SW=.17,M=(x,z)=>{const s=x<0?-1:1,u=gx-abs(x);return [s*gx+s*sin(SW)*u,gy+cos(SW)*u,z]},LN=s=>[cos(SW),-s*sin(SW),0];
 for(let x=-gx+.1;x<gx-.05;x+=.145){if(abs(x)<.06)continue;const t=top(x),p=M(x,0);rod(M(x,.08),M(x,t),.012,44);prism(p[0],p[1],.028,.002,t,t+.16,4,44)}for(const z of [.12,.9,1.04,2.3])for(const [a,b] of [[-gx,-.04],[.04,gx]])rod(M(a,z),M(b,z),.022,44);
 for(const x of [-gx,-.04,.04,gx])rod(M(x,.05),M(x,abs(x)<1?3.35:2.75),.032,44);for(let i=0;i<16;i++){const a=-gx+2*gx*i/16,b=-gx+2*gx*(i+1)/16;if(i===8)continue;rod(M(a,top(a)-.1),M(b,top(b)-.1),.02,44)}
 for(let x=-gx+.36;x<gx;x+=.36)if(abs(x)>.2)hoop(M(x,.97),.066,LN(x<0?-1:1),.01,44,10);
 for(const s of [-1,1]){const a=M(s*gx,0),b=M(s*.04,0);block(a[0],a[1],b[0],b[1],.06,2.4)}
 for(let i=0;i<20;i++){const f=i/20,g=(i+1)/20,z=t=>3.75+1.05*sin(t*PI),X=t=>-3.0+6*t;rod([X(f),gy,z(f)],[X(g),gy,z(g)],.03,44);rod([X(f),gy,z(f)-.28*sin(f*PI)-.05],[X(g),gy,z(g)-.28*sin(g*PI)-.05],.018,44)}hoop([0,gy,5.2],.36,[0,1,0],.03,44,26);late(()=>{py(gy+.02,1,-.35,.35,4.85,5.55,9,cell(12));py(gy-.02,-1,-.35,.35,4.85,5.55,9,cell(12))});
 for(const s of [-1,1]){const a=s<0?-CX:3.85,b=s<0?-3.85:CX;for(let x=a+.1;x<b;x+=.17){rod([x,gy,2.33],[x,gy,3.2],.011,44);prism(x,gy,.024,.002,3.2,3.34,4,44)}for(const z of [2.5,3.08])rod([a,gy,z],[b,gy,z],.016,44)}
 ZONE=Z_QUAD}

// ---------- trees and small planting ----------
let BACK0,BACK1;        // the woods behind the buildings, as a range of both lists: the low sun shines past them
// o (the forest round the school, 23 Dec polish): from, where the crown starts as a share of the height (old coast redwoods are bare for half their height);
// seg/sides, how fine the trunk is; flare, root buttresses at the foot; stubs, dead limbs on the bare bole. With o.from the crown is a narrow column that tapers
// to a leader, its sprays short and drooping, as a redwood's are, instead of a fir's cone from the ground
// 23 Dec, school-redwoods: with o.from the tree is drawn as a coast redwood, not a fir: a thicker column of a trunk that hardly tapers until the crown
// (r0 x1.25), and a crown of about half as many limbs, each bent in two (out level, then the sprays hanging down), set in ragged clumps with gaps, a column
// with a rounded top instead of a cone. The same number of quads, and the same number of rnd() calls as before (they are run and thrown away, the crown
// draws from its own generator seeded from where rnd() stood), so everything drawn after a tree is where it was.
function redwood(x,y,h,r,n=60,solid=0,o={}){const rw=!!o.from,r0=o.r0||(.16+h*.0155)*(rw?1.25:1),lean=(rnd()-.5)*.02*h,seg=o.seg||7,sides=solid?18:o.sides||9;for(let i=0;i<seg;i++){const f=i/seg,g=(i+1)/seg,R=t=>r0*(rw?1-.55*t-.37*t*t*t:1-t*.92)*(1+.9*exp(-t*h*1.1));prism(x+lean*f,y,R(f),R(g),h*f,h*g,sides,41)}
 if(o.flare)for(let i=0;i<5;i++){const a=i*1.257+rnd()*.6,c=cos(a),s=sin(a);prism(x+c*r0*.95,y+s*r0*.95,r0*.62,r0*.1,0,r0*2.4+rnd()*1.4,5,41,a)}
 if(o.stubs)for(let i=0;i<o.stubs;i++){const z=h*(.1+rnd()*((o.from||.3)-.1)),a=rnd()*6.3,R=r0*(rw?1-.55*z/h:1-z/h*.92)*.9,L=.7+rnd()*1.8,bx=x+lean*z/h;rod([bx+cos(a)*R,y+sin(a)*R,z],[bx+cos(a)*(R+L),y+sin(a)*(R+L),z-L*(.3+.4*rnd())],.045+.04*rnd(),41)}
 if(solid)block(x-r0*1.25,y-r0*1.25,x+r0*1.25,y+r0*1.25,.2,5);
 if(rw){late(()=>{const s0=seed;for(let k=1+5*n+Math.ceil(n/4);k>0;k--)rnd();const s1=seed;let q=s0*48271%2147483647||1;const R=()=>{q=q*16807%2147483647;return q/2147483647};
  const m=Math.ceil(n/2),z0=h*o.from,B=LEAF.branch,B2=LEAF.branch2;let a=R()*6.3,tier=1,gap=0;
  for(let i=0;i<m;i++){const f=min(1,pow((i+R()*.9)/m,.85)),z=z0+(h-z0)*f;a+=2.2+R()*1.1;if(i%3===0){tier=.6+.65*R();gap=R()<.12}if(gap&&R()<.7)continue;   // clumps, some left out, so the trunk shows through
   const env=(.7+.3*min(1,f*4))*(f>.72?.34+.66*sqrt(max(0,1-(f-.72)/.28)):1),len=r*env*(.58+.55*R())*tier,d=[cos(a),sin(a)],s=[-d[1],d[0]],bx=x+lean*f,uv=R()<.5?B:B2,um=(uv[0]+uv[2])/2,
    wd=len*.36+.5,up=(f-.45)*.35+.06*(R()-.5),dn=(-.55-.35*R())*(f>.86?.35:1),A=[bx,y,z],M=[bx+d[0]*len*.5,y+d[1]*len*.5,z+up*len*.5],E=[M[0]+d[0]*len*.5,M[1]+d[1]*len*.5,M[2]+dn*len*.5];
   AO=.45+.55*f;for(const k of [-1,1]){const t=.55*k,ov=[s[0]*cos(t),s[1]*cos(t),sin(t)],qq=(p,w,e)=>[p[0]+ov[0]*w*e,p[1]+ov[1]*w*e,p[2]+ov[2]*w*e-abs(e)*w*.12],w2=wd*1.15;
    quad(qq(A,wd*.8,-1),qq(M,wd,-1),qq(M,wd,1),qq(A,wd*.8,1),42,[uv[0],uv[1],um,uv[3]],norm([d[0]*.8,d[1]*.8,.8]));
    quad(qq(M,wd,-1),qq(E,w2,-1),qq(E,w2,1),qq(M,wd,1),42,[um,uv[1],uv[2],uv[3]],norm([d[0]*.8,d[1]*.8,.6]))}}
  AO=1;seed=s1});return}
 late(()=>{let a=rnd()*6,tier=1;const z0=h*(o.from||(solid?.2:.22));for(let i=0;i<n;i++){const f=pow((i+rnd()*.8)/n,.9),z=z0+(h-z0)*f;a+=2.4+rnd()*.5;if(i%4===0)tier=.5+.85*rnd();   // limbs in clumps, long and short, so the crown is ragged
  const len=o.from?r*(.42+.58*pow(1-f,1.3))*min(1,(1-f)*3.4+.14)*(.72+.5*rnd())*tier:r*(pow(max(0,1-f),.75)*.95+.06)*(.72+.5*rnd())*(f<.12?.6+3*f:1),wd=len*.34+.3,dr=-.22-.34*rnd()-(1-f)*.12-(o.from?.16:0),d=[cos(a),sin(a)],s=[-d[1],d[0]],bx=x+lean*f,L=rnd()<.5?LEAF.branch:LEAF.branch2;
  for(const k of [-1,1]){const tilt=.55*k,o=[s[0]*wd*cos(tilt),s[1]*wd*cos(tilt),wd*sin(tilt)],A=[bx,y,z],B=[bx+d[0]*len,y+d[1]*len,z+dr*len],q=(p,e)=>[p[0]+o[0]*e,p[1]+o[1]*e,p[2]+o[2]*e-abs(e)*wd*.12];AO=.45+.55*f;quad(q(A,-1),q(B,-1),q(B,1),q(A,1),42,L,norm([d[0]*.8,d[1]*.8,.75]))}}AO=1})}
// the quad's three trees: the avenue's redwood (bare bole, narrow drooping crown), not the old fir-like cones. The old three are still run and thrown away so the
// shared rnd() ends where it did and the forest keeps its places; the new ones grow from a seed of their own (fix-school-2, 23 Dec)
{const L=[G.length,GC.length,GD.length,BOXES.length,OCC.length,TALL.length];
 redwood(-11,10.6,28,3.5,96,1,{from:.3,stubs:5,flare:1});redwood(11.6,-9.8,25,3.3,86,1,{from:.3,stubs:4,flare:1});redwood(11.2,10.8,19,2.8,70,1,{from:.28,stubs:3,flare:1});
 G.length=L[0];GC.length=L[1];GD.length=L[2];BOXES.length=L[3];OCC.length=L[4];TALL.length=L[5];
 const sv=seed;seed=7717;for(const [x,y,h] of [[-11,10.6,36],[11.6,-9.8,33],[11.2,10.8,27]])redwood(x,y,h,h*.075+1.4,round(70+h*.8),1,{from:.5,seg:6,flare:1,stubs:3});seed=sv}   // taller, the crown above the roofs (school-redwoods)
// The forest the school stands in (23 Dec polish; the user: "stuck up in the redwoods"). Old coast redwoods, 55 to 90 m, bare for half their height,
// three or four deep out to about 110 m, then the painted tree line in the sky (shaders.js). Kept off the buildings, the car park, the lane south, the drive east
// and north to the front, the track round the west wall to the service gate (Monday), the service lane and the yard. Ferns and fallen limbs on the duff near the walls.
{const keep=(x,y)=>!(x>-38&&x<38&&y>-31&&y<47.5||x>-17.5&&x<17.5&&y>-59&&y<-26||abs(x)<6.4&&y<-56||x>1&&x<68&&y>-69&&y<-56.5||x>46.5&&x<59.5&&y>-69&&y<-14||
   x>36&&x<76&&y>-47&&y<24||x>58&&abs(y+5.8)<10||x>-66&&x<68&&y>43&&y<53.5||x>-66&&x<-36&&y>29&&y<53.5||x>-33&&x<1&&y>-67&&y<-57||x>-32.5&&x<-21.5&&y>-67&&y<-37||x>-33&&x<-15&&y>-47.5&&y<-37.5),
  out=(x,y)=>hypot(max(-38-x,x-38,0),max(-60-y,y-47,0));
 const giant=(x,y,h,band)=>band===0?redwood(x,y,h,h*.072+1.3,round(40+h*.22),0,{from:.46+rnd()*.1,seg:6,sides:8,flare:1,stubs:3}):band===1?redwood(x,y,h,h*.085+1.6,30,0,{from:.5,seg:4,sides:7,stubs:1}):redwood(x,y,h,h*.1+2.2,16,0,{from:.52,seg:3,sides:6});
 BACK0=[G.length,GC.length];
 // the lane: a redwood each side every 5 to 8 m, 7.5 to 12 m off its middle, a pale bole between them, so it is a corridor into the trees as Ridge Gate's is
 for(const s of [-1,1]){for(let y=GY-7-rnd()*3;y>-245;y-=5+rnd()*3){if(s<0&&y>-66&&y<-58||s>0&&y>-68&&y<-57)continue;giant(s*(7.6+rnd()*4.2),y,52+rnd()*30,0);if(rnd()<.6){const yy=y-2.5,xx=s*(6.6+rnd()*1.4);prism(xx,yy,.42+rnd()*.3,.16,0,24+rnd()*14,7,41)}}}
 // three bands round the school, nearest first (they are drawn in that order, so the near trees hide the far ones)
 for(const [band,cell,d0,d1] of [[0,7.4,0,34],[1,11,34,70],[2,16,70,118]])for(let gx=-175;gx<175;gx+=cell)for(let gy=-215;gy<175;gy+=cell){const x=gx+rnd()*cell*.85,y=gy+rnd()*cell*.85,d=out(x,y);
   if(d<d0||d>=d1||!keep(x,y)||abs(x)<14&&y<-58)continue;giant(x,y,band===0?55+rnd()*30:65+rnd()*28,band)}
 // the forest floor near the walls and along the lane: sword ferns (redwood-branch cards, arched, a fresher green: par.x) and a few fallen limbs
 late(()=>{PAR=[1,0,0];let made=0;for(let t=0;t<9000&&made<760;t++){const x=-70+rnd()*140,y=-150+rnd()*230,d=out(x,y);if(d>26||!keep(x,y)||abs(x)<4.4&&y<-57)continue;made++;
   const n=5+(rnd()*3|0),L=.7+rnd()*.55,a0=rnd()*6.3;AO=.75;for(let i=0;i<n;i++){const a=a0+i/n*6.283+rnd()*.4,d2=[cos(a),sin(a)],sd=[-d2[1],d2[0]],w=L*.2,up=.35+rnd()*.25,
     A=[x,y,.04],B=[x+d2[0]*L,y+d2[1]*L,up*L*.6],q=(p,e)=>[p[0]+sd[0]*w*e,p[1]+sd[1]*w*e,p[2]];quad(q(A,-.35),q(B,-1),q(B,1),q(A,.35),42,rnd()<.5?LEAF.branch:LEAF.branch2,norm([d2[0]*.3,d2[1]*.3,1]))}}AO=1;PAR=[0,0,0]});
 for(let i=0;i<46;i++){const x=-80+rnd()*160,y=-160+rnd()*240;if(out(x,y)>40||!keep(x,y)||!keep(x+3,y+3)||abs(x)<5&&y<-57)continue;const a=rnd()*6.3,L=4+rnd()*9,r=.12+rnd()*.25;rod([x,y,r*.7],[x+cos(a)*L,y+sin(a)*L,r*.5],r,41)}
 BACK1=[G.length,GC.length]}
// two of the lane's iron lamps just outside the gate (pass.js draws them on the race's lane): lanterns only, their light is the lane's own glow
{const n=lamps.length;for(const [x,y] of [[-4.1,-66],[4.1,-79],[-4.1,-93]])lampPost(x,y,1);lamps.length=n}
// grass along the kerbs and at the foot of walls
late(()=>{const L=LEAF.grass,tuft=(x,y,s=1)=>{const a=rnd()*PI,w=(.12+.10*rnd())*s,h=(.05+.055*rnd())*s,c=cos(a)*w,d=sin(a)*w;quad([x-c,y-d,0],[x+c,y+d,0],[x+c,y+d,h*1.4],[x-c,y-d,h*1.4],48,L,[0,0,1])};
 for(const sx of [-1,1])for(const sy of [-1,1]){for(let i=0;i<260;i++){tuft(sx*(5.6+rnd()*12.4),sy*(2.58+rnd()*.14));tuft(sx*(2.58+rnd()*.14),sy*(5.6+rnd()*10.4));tuft(sx*(2.5+rnd()*15.4),sy*(16.22-rnd()*.14));tuft(sx*(18.02-rnd()*.14),sy*(2.5+rnd()*13.8))}
  for(let i=0;i<2600;i++){const e=rnd(),u=i%3?pow(rnd(),2.2)*4:rnd()*13.2,x=e<.5?2.6+u:2.6+rnd()*15.4,y=e<.5?2.6+rnd()*13.6:2.6+u;if(hypot(x,y)>5.75)tuft(sx*x,sy*y,1)}}
 {const F=LEAF.fallen,drop=(x,y,z=.012)=>{const a=rnd()*6.3,s=.045+.04*rnd(),c=cos(a)*s,d=sin(a)*s,k=rnd()*6|0,u=F[0]+(k%3)*.16602,v=F[1]+(k/3|0)*.125,l=rnd()*.035,m=rnd()*.03;PAR=[rnd(),0,0];quad([x-c+d,y-d-c,z],[x+c+d,y+d-c,z+m],[x+c-d,y+d+c,z+l+m],[x-c-d,y-d+c,z+l],60,[u,v,u+.16602,v+.125],[0,0,1]);PAR=[0,0,0]};
  for(const [tx,ty,R,n] of [[-11,10.6,5.5,260],[11.6,-9.8,5.2,240],[11.2,10.8,4.6,180]])for(let i=0;i<n;i++){const a=rnd()*6.3,r=1+R*pow(rnd(),.7);drop(tx+r*cos(a),ty+r*sin(a),.03)}
  for(let i=0;i<520;i++){const s=rnd()<.5?-1:1,t=rnd()<.5?-1:1,u=4.6+rnd()*16.5,e=2.28-pow(rnd(),2)*1.9;rnd()<.6?drop(s*u,t*e):drop(s*e,t*min(u,18.6))}
  for(let i=0;i<420;i++){const s=rnd()<.5?-1:1,e=pow(rnd(),2)*1.7,u=-19+38*rnd();rnd()<.5?drop(s*(21.8-e),u):drop(u,-19.8+e)}
  for(let i=0;i<60;i++)drop(-19.2+2.2*rnd(),(rnd()-.5)*3);for(let i=0;i<70;i++)drop((rnd()<.5?-1:1)*(1.8-pow(rnd(),2)*1.4),-18-11*rnd());
  for(let i=0;i<420;i++){const s=rnd()<.5?-1:1;rnd()<.6?drop(s*(CX-1.0-pow(rnd(),2)*3),-29-27*rnd()):drop(-13+26*rnd(),-28.8-pow(rnd(),2)*3)}}
 for(let i=0;i<260;i++)tuft((rnd()<.5?-1:1)*(CX-.95-rnd()*.15),GY+1+rnd()*27,1.2)});

// ---------- where the player and the camera may go ----------
const AREAS=[[-21.7,-1.5,-18,1.5],[-QX+.3,-QY+.35,QX-.3,QY+3.25],[-1.75,-29.5,1.75,-18],[-CX+.4,GY+.45,CX-.4,SB-.35]];
const CAM=[[-21.75,-1.45,-18,1.45],[-QX+.35,-QY+.4,QX-.35,QY+.1],[-QX+.35,QY-.1,QX-.35,QY+3.2],[-1.72,-29.5,1.72,-18],[-CX+.35,GY+.35,CX-.35,SB-.4]];
for(const c of CARS){const d=c.mesh==='suv'?1.85:1.3;block(c.x-2.2,c.y-.98,c.x+2.2,c.y+.98,.3,0);OCC.push([c.x-2.1,c.y-.86,c.x+2.1,c.y+.86,.22,.8],[c.x-1.1,c.y-.66,c.x+1.1,c.y+.66,.8,d])}
