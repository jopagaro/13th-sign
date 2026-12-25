// ---------- the car park's side doors, the paths outside them, the Athletic Building and its playing field (../opening/athletic, fix-school-2) ----------
// Pasted into the yard's scene by patch.py ahead of the car park's walls. Nothing here calls rnd(): the forest and the grass keep the places they had.
// The doors: two oak leaves in a stone surround in each side wall at y -42.1 (docs/CAMPUS.md), swing.parkW / swing.parkE (join.js opens them as he comes; parkWay lets
// him through while they stand open). Monday's west opening is the service gate (../monday/patch.py): there is no west door then.
// West of the car park the gravel track runs on to a forecourt and the front door of the Athletic Building (x -70..-40, y -66..-40); its inside is the wing's (../wing/athletic.js).
// East, a short path between tall hedges to a pair of iron gates, shut, on the drive to the faculty car park.
const ATH_AREAS=[[-29.0,-44.35,-15.65,-40.65],[-39.75,-49.6,-29.0,-40.65],[15.65,-43.45,27.0,-40.75]],ATH_CAM=[[-29.2,-44.4,-15.6,-40.6],[-39.85,-49.8,-29.0,-40.55],[15.6,-43.5,27.1,-40.7]];
const PARKWAY={parkW:[[-16.0,-42.85,-14.2,-41.35],[-15.85,-42.7,-14.35,-41.5]],parkE:[[14.2,-42.85,16.0,-41.35],[14.35,-42.7,15.85,-41.5]]};   // weekend-fixes: the walkable way through 1.5 m across (was 1.3; the piers stand at ±0.9, the wall's blocks at ±0.88) and 0.3 m further into the car park and the track
function parkWay(k,on){const [a,c]=PARKWAY[k];for(const [L,r] of [[AREAS,a],[CAM,c]]){const i=L.indexOf(r);if(on&&i<0)L.push(r);if(!on&&i>=0)L.splice(i,1)}}
// where the trees are not: round the building and its forecourt, along the east path, over the playing field (a running track round a pitch)
const athOval=(x,y)=>{const qx=abs(x+105)-25,qy=y+100;return (qx>0?hypot(qx,qy):abs(qy))-31.3};
const athClear=(x,y)=>x>-82&&x<-29&&y>-76&&y<-33||x>-29&&x<-15&&y>-48&&y<-37||x>15&&x<37&&y>-49&&y<-35||athOval(x,y)<6;
// two oak leaves with a square head, each in a list of its own (as doorLeaves, without the arch)
function plankLeaves(name,ax,pos,dir,c,W,z0,top,d){const keep=TG,P=P3(ax,pos,dir);for(const s of [-1,1]){const V=[];TG=V;PAR=[W,top-z0+.4,0];const a=c+min(0,s*W/2),b=c+max(0,s*W/2),u=dir*(ax==='x'?1:-1);
  for(const [dd,f] of [[d+.03,1],[d-.03,-1]]){const [p,q]=(ax==='x')===(dir*f>0)?[a,b]:[b,a];quad(P(p,dd,z0),P(q,dd,z0),P(q,dd,top),P(p,dd,top),49,[u*(p-c),top-z0,u*(q-c),0])}
  PAR=[0,0,0];quad(P(c,d-.03,z0),P(c,d+.03,z0),P(c,d+.03,top),P(c,d-.03,top),13);quad(P(a,d-.03,top),P(b,d-.03,top),P(b,d+.03,top),P(a,d+.03,top),13);
  const h=P(c+s*W/2,d,0);LEAVES.push({name,V,hinge:[h[0],h[1]],turn:(ax==='x'?1:-1)*dir*s*1.5})}TG=keep}
// a side door: the wall stops at piers each side (wall() is called short of it), the gap between them dressed in pale stone, a lintel and keystone, the cap carried over
function parkDoor(s){const pos=s*CX,dir=-s,c=-42.1,B=onWall('x',pos,dir,c);
 B(-.46,.06,-1.2,-.9,0,2.5,55);B(-.46,.06,.9,1.2,0,2.5,55);B(-.46,.06,-.9,.9,2.24,2.5,55);B(-.5,.1,-.15,.15,2.18,2.62,55);
 B(-.5,.1,-1.25,1.25,2.5,2.62,32);B(-.44,.04,-1.25,1.25,2.62,2.74,32);B(-.46,.06,-.9,.9,0,.025,32);
 plankLeaves(s<0?'parkW':'parkE','x',pos,dir,c,1.8,.025,2.23,-.2)}
// a steel window: one sheet of glass (dark, or lit from within), the bars over it, a concrete sill
function steelWin(ax,pos,dir,a,b,bot,top,lit,seed){const W=b-a,H=top-bot,B=onWall(ax,pos,dir,0);PAR=[W,H,-1-seed];panel(ax,pos,dir,.01,a,b,bot,top,lit?46:45,[0,H,W,0]);PAR=[0,0,0];
 const nv=max(1,round(W/.62)),nh=max(1,round(H/.8));for(let i=0;i<=nv;i++){const t=a+W*i/nv,w=i%nv?.018:.04;B(0,.06,t-w,t+w,bot,top,44)}for(let j=0;j<=nh;j++){const z=bot+H*j/nh,w=j%nh?.018:.04;B(0,.06,a,b,z-w,z+w,44)}
 B(0,.15,a-.06,b+.06,bot-.09,bot,57)}
// a face of the building, one-sided, with holes [from, to, top, bottom]
function athFace(ax,pos,dir,a0,a1,z0,z1,m,holes=[]){const T=[...new Set([a0,a1,...holes.flatMap(h=>[h[0],h[1]])])].filter(t=>t>=a0&&t<=a1).sort((p,q)=>p-q),P=(a,b,p,q)=>{if(q>p+.001&&b>a+.001)panel(ax,pos,dir,0,a,b,p,q,m)};
 for(let i=0;i+1<T.length;i++){const a=T[i],b=T[i+1],c=(a+b)/2;let z=z0;for(const [lo,hi] of holes.filter(h=>h[0]<c&&h[1]>c).map(h=>[h[3],h[2]]).sort((p,q)=>p[0]-q[0])){P(a,b,z,lo);z=max(z,hi)}P(a,b,z,z1)}}
const ATH_FONT={A:[' ### ','#   #','#   #','#####','#   #','#   #','#   #'],T:['#####','  #  ','  #  ','  #  ','  #  ','  #  ','  #  '],H:['#   #','#   #','#   #','#####','#   #','#   #','#   #'],
 L:['#    ','#    ','#    ','#    ','#    ','#    ','#####'],E:['#####','#    ','#    ','#### ','#    ','#    ','#####'],I:[' ### ','  #  ','  #  ','  #  ','  #  ','  #  ',' ### '],
 C:[' ####','#    ','#    ','#    ','#    ','#    ',' ####'],S:[' ####','#    ','#    ',' ### ','    #','    #','#### '],1:['  #  ',' ##  ','  #  ','  #  ','  #  ','  #  ',' ### '],
 9:[' ### ','#   #','#   #',' ####','    #','    #',' ### '],6:[' ### ','#    ','#    ','#### ','#   #','#   #',' ### '],4:['   # ','  ## ',' # # ','#  # ','#####','   # ','   # ']};
function athBuilding(){const BRK=30;
 // ---- the gymnasium: brick plinth, five bays of steel windows to the south between brick piers, a concrete band, a low copper roof with brick gables ----
 {const e=i=>-69.65+5.86*i,S=[0,1,2,3,4].map(i=>[e(i)+.5,e(i+1)-.5,7.0,2.2]),B=onWall('y',-66,-1,0);athFace('y',-66,-1,-70,-40,0,8,BRK,S);S.forEach((q,i)=>steelWin('y',-66,-1,q[0],q[1],q[3],q[2],0,i+1));
  for(let i=1;i<5;i++)B(0,.12,e(i)-.35,e(i)+.35,1.35,7.0,BRK);B(0,.05,-70.05,-39.95,1.2,1.35,55);B(0,.04,-70.1,-39.9,7.0,8.0,57);B(-.05,.1,-70.15,-39.85,8.0,8.1,57)}
 {const W=[[-64.6,-58.6,7.0,4.2],[-57.2,-51.2,7.0,4.2]],E=[[-64.6,-58.6,7.0,2.2],[-57.2,-51.2,7.0,2.2]],front=[[-49.55,-46.4,2.6,.9],[-45.9,-44.1,2.4,0],[-43.6,-40.7,2.6,.9],[-49.55,-40.7,6.2,4.4]];
  athFace('x',-70,-1,-66,-40,0,8,BRK,[...W,[-47.4,-42.8,2.8,0],[-48.5,-41.5,6.4,4.3],[-49.5,-47.9,2.95,2.05],[-42.4,-41.4,2.95,2.05]]);steelWin('x',-70,-1,-49.5,-47.9,2.05,2.95,0,21);steelWin('x',-70,-1,-42.4,-41.4,2.05,2.95,0,22);W.forEach((q,i)=>steelWin('x',-70,-1,q[0],q[1],q[3],q[2],0,6+i));steelWin('x',-70,-1,-48.5,-41.5,4.3,6.4,0,8);
  athFace('x',-40,1,-66,-40,0,8,BRK,[...E,...front]);E.forEach((q,i)=>steelWin('x',-40,1,q[0],q[1],q[3],q[2],0,9+i));[front[0],front[2],front[3]].forEach((q,i)=>steelWin('x',-40,1,q[0],q[1],q[3],q[2],1,11+i));
  for(const [x,d] of [[-70,-1],[-40,1]]){const B=onWall('x',x,d,0);B(0,.05,-66.05,-49.6,1.2,1.35,55);B(0,.04,-66.1,-39.9,7.0,8.0,57);B(-.05,.1,-66.15,-39.85,8.0,8.1,57);
   quad([x,-66,8.1],[x,-50,8.1],[x,-58,11],[x,-58,11],BRK)}
  // the store's doors to the boat path: oak boards and iron straps, shut
  {const P=P3('x',-70,-1);PAR=[4.6,3.5,0];quad(P(-47.4,-.12,0),P(-42.8,-.12,0),P(-42.8,-.12,2.8),P(-47.4,-.12,2.8),49,[2.3,2.8,-2.3,0]);PAR=[0,0,0];
   quad(P(-47.4,0,0),P(-47.4,-.12,0),P(-47.4,-.12,2.8),P(-47.4,0,2.8),55);quad(P(-42.8,0,0),P(-42.8,-.12,0),P(-42.8,-.12,2.8),P(-42.8,0,2.8),55);quad(P(-47.4,0,2.8),P(-47.4,-.12,2.8),P(-42.8,-.12,2.8),P(-42.8,0,2.8),55);
   onWall('x',-70,-1,0)(0,.08,-47.6,-42.6,2.8,3.0,57)}
  // the front door's reveal and its leaves: teak round lit glass, swing.athletic (join.js); the canopy over it, a lantern under that
  {const P=P3('x',-40,1);for(const y of [-45.9,-44.1])quad(P(y,0,0),P(y,-.36,0),P(y,-.36,2.4),P(y,0,2.4),57);quad(P(-45.9,0,2.4),P(-45.9,-.36,2.4),P(-44.1,-.36,2.4),P(-44.1,0,2.4),57);
   for(const s of [1,-1]){const V=[],keep=TG;TG=V;const y0=-45+s*.9,y1=-45+s*.004,ya=min(y0,y1),yb=max(y0,y1),x0=-40.21,x1=-40.15;
    box(x0,ya,.01,x1,ya+.11,2.39,13);box(x0,yb-.11,.01,x1,yb,2.39,13);box(x0,ya,.01,x1,yb,.3,13);box(x0,ya,2.27,x1,yb,2.39,13);box(x0,ya,1.0,x1,yb,1.07,13);
    PAR=[yb-ya-.22,1.97,-4-(s>0?1:0)];px(x1+.002,1,ya+.11,yb-.11,.3,2.27,46,[0,1.97,yb-ya-.22,0]);PAR=[0,0,0];rod([-40.07,ya+.14,1.04],[-40.07,yb-.14,1.04],.016,59);
    TG=keep;LEAVES.push({name:'athletic',V,hinge:[-40.18,y0],turn:s>0?-1.45:1.45})}}
  box(-40,-47.3,2.8,-37.4,-42.7,3.05,57);for(const y of [-47.0,-43.0]){box(-37.72,y-.07,0,-37.58,y+.07,2.8,44);block(-37.72,y-.07,-37.58,y+.07,.2,2.8)}hangLantern(-38.7,-45,2.25,2.8,0,1.4);
  // ATHLETICS 1964 in brass letters on the brick between the canopy and the upper glass
  {const p=.08,txt='ATHLETICS 1964',B=onWall('x',-40,1,0);let y=-45-(txt.length*.5-.1)/2;for(const ch of txt){const g=ATH_FONT[ch];if(g)g.forEach((row,r)=>{let i=0;while(i<5){if(row[i]!=='#'){i++;continue}let j=i;while(j<5&&row[j]==='#')j++;
     B(0,.06,y+i*p,y+j*p,3.95-(r+1)*p,3.95-r*p,59);i=j}});y+=.5}}}
 // ---- the north range: two storeys under a flat roof; the changing room's high window, the store's, a row of windows upstairs ----
 {const up=[[-69,-64],[-63,-58],[-57,-52],[-51,-46],[-45,-41]].map(([a,b])=>[a,b,6.4,4.3]),lo=[[-56.4,-48.4,2.8,2.1],[-60.3,-58.6,2.8,1.2]];
  athFace('y',-40,1,-70,-40,0,8,BRK,[...up,...lo]);up.forEach((q,i)=>steelWin('y',-40,1,q[0],q[1],q[3],q[2],i%2,14+i));lo.forEach((q,i)=>steelWin('y',-40,1,q[0],q[1],q[3],q[2],0,19+i));
  const B=onWall('y',-40,1,0);B(0,.05,-70.05,-39.95,1.2,1.35,55);B(0,.04,-70.1,-39.9,7.0,8.0,57);B(-.05,.1,-70.15,-39.85,8.0,8.1,57);
  pz(8.0,-70,-50,-40,-40,34);for(const [x0,y0,x1,y1] of [[-70.1,-40.2,-39.9,-39.9],[-70.1,-50,-69.8,-39.9],[-40.2,-50,-39.9,-39.9]])box(x0,y0,8.0,x1,y1,8.35,57)}
 // the gym's roof: copper, standing seams down the slope, a little overhang to the south
 quad([-70.3,-66.45,7.92],[-39.7,-66.45,7.92],[-39.7,-58,11],[-70.3,-58,11],91);quad([-70.3,-58,11],[-39.7,-58,11],[-39.7,-50,8.1],[-70.3,-50,8.1],91);box(-70.3,-66.5,7.8,-39.7,-66.4,8.0,57);box(-70.3,-58.08,10.98,-39.7,-57.92,11.12,91);
 // ---- the forecourt: gravel, a cycle rack with three bicycles, a bench ----
 pz(0,-40,-50,-29.2,-40.4,34);for(let x=-37.2;x<=-32.6;x+=.92){rod([x,-40.6,0],[x,-40.6,.75],.025,44)}rod([-37.2,-40.6,.75],[-32.6,-40.6,.75],.025,44);
 bicycle('y',-40.6,-1,-36.4);bicycle('y',-40.6,-1,-34.9,-1);bicycle('y',-40.6,-1,-33.3);block(-37.3,-41.65,-32.5,-40.45,.15,1.0);
 bench('y',-49.85,1,-34.0,2.0);
 // ---- the east path: gravel between tall clipped hedges, to a pair of iron gates between brick piers, shut; the drive beyond ----
 pz(0,15.4,-43.65,27.3,-40.55,34);hedge(15.45,-40.55,27.3,-39.85,2.4);hedge(15.45,-44.35,27.3,-43.65,2.4);pz(0,27.3,-44.6,42,-39.4,34);
 for(const y of [-44.35,-40.45]){box(27.3,y,0,27.9,y+.6,2.7,BRK);box(27.25,y-.05,2.7,27.95,y+.65,2.82,32);prism(27.6,y+.3,.18,.02,2.82,3.05,4,32,PI/4);block(27.3,y,27.9,y+.6,.2,2.7)}
 for(let y=-43.68;y<-40.5;y+=.13){rod([27.6,y,.08],[27.6,y,1.95],.012,44);prism(27.6,y,.025,0,1.95,2.06,4,44)}for(const z of [.12,1.0,1.82])rod([27.6,-43.75,z],[27.6,-40.45,z],.02,44);block(27.45,-43.75,27.75,-40.45,.1,2.0);
 // ---- the playing field in its clearing to the south-west: a cinder track round a pitch, rugby posts ----
 pz(0,-168,-138,-42,-62,90);for(const x of [-137,-73]){for(const d of [-2.8,2.8])rod([x,-100+d,0],[x,-100+d,9.5],.07,92);rod([x,-102.8,3.0],[x,-97.2,3.0],.06,92)}}
