// ---------- Room 10, Chemistry, and Mr. Thackeray's prep room (lab-room, 25 Dec 2026; first built by visual-places, 24 Dec) ----------
// Main's third floor, south of the corridor's bay: its door is the one at x 30.3 in the bay's south wall (BY). The lab has the whole of its own footprint, x 29.2..33.8,
// y -8.0..0.28 (floor Z3, ceiling ZC). Two rooms are carved out of the unused third floor over the library, inside Main's walls: the prep room behind the board wall
// (x 29.2..33.8, y -11.4..-8.12) and the chemical store west of the lab's front half (x 27.5..29.08, y -9.6..-3.95). Nothing in the corridor moved; Room 9's door (32.7)
// stays shut. Doors: lab→prep in the board wall (x 29.4..30.3, Thackeray's key), lab→store in the lab's west wall behind the fume cupboards (y -4.92..-4.02), and
// store→prep in the prep room's west wall (y -9.35..-8.45). Their leaves are separate triangles (R10LEAF), hung and swung by director.js (connectRoom10).
// A 2006 prep-school lab: two long peninsula benches off the window wall (black resin tops, a reagent shelf down the spine, gas taps, cup sinks, Bunsens, stools),
// the demonstration bench and the chalked board at the front, Thackeray's desk under the south window, two fume cupboards and the glass cabinets on the west wall,
// the periodic table, safety posters, the pH chart; the back bench with its Belfast sinks, the drying pegs and the eyewash. The prep room: steel shelving of labelled
// bottles, the gas cylinders chained to the wall (the blue 10 lb N2O among them, its own triangles: R10N2O), the stock ledger on a desk under its window, the prep bench
// and kettle, Thackeray's locked cupboard. The store: slatted shelves of jars, boxes and carboys under a bare bulb. Everything that stands on a floor stops him (BOXES)
// and is in ROOM10 for the heist (../chemheist.js): doors, hides, shelves, seats, Thackeray's places, sight boxes with heights.
const R10={x0:29.2,x1:33.8,y0:-8.0,y1:.28,door:[29.84,30.76],P:[29.2,-11.4,33.8,-8.12],S:[27.5,-9.6,29.08,-3.95],prepD:[29.4,30.3],storeD:[-4.92,-4.02],altD:[-9.35,-8.45],
 bench:[30.85,33.8],benchY:[-4.25,-1.85],demo:[30.85,32.65,-6.6,-5.95],desk:[33.0,33.75,-7.95,-6.85],fume:[-6.85,-4.95],cab:[-3.85,-1.45],back:[31.0,-.32]};
// its painted things (room10_art.js), in the band under the old sheet (plan.js: AH 2560)
Object.assign(A,{r10board:[0,2048,1000,500],r10ptable:[1004,2048,640,360],r10safe1:[1648,2048,130,184],r10safe2:[1782,2048,130,184],r10safe3:[1916,2048,130,184],r10labels:[1648,2236,400,128],
 r10prep:[1648,2368,180,92],r10store:[1832,2368,180,92],r10ph:[1004,2412,360,140],r10bunsen:[1368,2412,100,140],r10ledger:[1472,2412,172,120],r10n2o:[1648,2464,120,30],r10n2:[1648,2498,120,30],
 r10co2:[1648,2530,120,28],r10cup:[1772,2464,140,90],r10sheet:[1916,2464,130,96]});
const ZP=Z3+3.1,R10SIGHT=[],R10LEAF={},R10N2O=[],R10KEY=[],ROOM10_SH=[],ROOM10_SEATS=[];
// where he may walk: the lab, the prep room, the store; the corridor doorway always, the three inner doorways only while their door stands open (ROOM10.walk)
const R10AREAS=[[R10.x0+.32,R10.y0+.32,R10.x1-.32,R10.y1-.32,Z3,Z3],[R10.P[0]+.32,R10.P[1]+.32,R10.P[2]-.32,R10.P[3]-.32,Z3,Z3],[R10.S[0]+.32,R10.S[1]+.32,R10.S[2]-.32,R10.S[3]-.32,Z3,Z3],
  [R10.door[0]+.33,R10.y1-.6,R10.door[1]-.33,BY+.5,Z3,Z3]],
 R10DOORWAY={prep:[R10.prepD[0]+.31,R10.P[3]-.38,R10.prepD[1]-.31,R10.y0+.4,Z3,Z3],store:[R10.S[2]-.38,R10.storeD[0]+.31,R10.x0+.4,R10.storeD[1]-.31,Z3,Z3],alt:[R10.S[2]-.38,R10.altD[0]+.31,R10.x0+.4,R10.altD[1]-.31,Z3,Z3]},
 R10CAM=[];          // the camera in these rooms is r10Cam (asked before the library's, whose footprint they stand over)
// a thing on the floor: it stops him (BOXES, grown by his shoulder) and blocks sight up to its height (R10SIGHT)
const r10Solid=(x0,y0,x1,y1,h,grow=.3)=>{BOXES.push([x0-grow,y0-grow,x1+grow,y1+grow,Z3]);R10SIGHT.push([x0,y0,x1,y1,h])};
const r10Lathe=lathe,r10Rod=rod,r10Ball=ball;
{const {x0,x1,y0,y1}=R10,[d0,d1]=R10.door,TOP=Z3+.92,BLACK=C(11),GL=C(14),GRY=C(9),CREAM=C(5),TRI0=G.length;
 // frame rate (25 Dec): small things cost more pixels than they show, so glassware, legs, taps and knobs get fewer sides than the big turned things
 const lathe=(cx,cy,p,m,uv,n=12)=>{let r=0;for(const q of p)r=Math.max(r,q[1]);if(r<.07&&p.length>2&&p[0][1]===0&&p[1][0]===p[0][0]&&p[2][0]>=p[1][0])p=p.slice(1);          // a small thing standing on something: no underside (not the flasks hung upside down)
  return r10Lathe(cx,cy,p,m,uv,r<.045?Math.min(n,5):r<.07?Math.min(n,6):n)},
  rod=(a,b,r,m,uv,n=8,r2=r)=>r10Rod(a,b,r,m,uv,Math.max(r,r2)<.02?Math.min(n,4):Math.max(r,r2)<.05?Math.min(n,6):n,r2),
  ball=(c,r,m,uv,tex,nla=8,nlo=14)=>{const q=r.length?Math.max(...r):r;return q<.06?r10Ball(c,r,m,uv,tex,Math.min(nla,4),Math.min(nlo,7)):r10Ball(c,r,m,uv,tex,nla,nlo)};
 const r10Tri=()=>(G.length-TRI0)/27;
 // ---------- helpers: a doorway's lining and architraves, a plain wall (plaster on a skirting), the labelled bottle, the glassware ----------
 const frameOn=(ax,pos,dir,c,w,h)=>{const B=onWall(ax,pos,dir,c),k=w/2;B(0,.06,-k-.1,-k,Z3,Z3+h+.1,13);B(0,.06,k,k+.1,Z3,Z3+h+.1,13);B(0,.06,-k-.1,k+.1,Z3+h,Z3+h+.1,13);B(0,.075,-k-.13,k+.13,Z3+h+.1,Z3+h+.14,13)};
 const lining=(ax,p0,p1,a0,a1,h)=>{if(ax==='y'){px(a0,1,p0,p1,Z3,Z3+h,13);px(a1,-1,p0,p1,Z3,Z3+h,13);down(Z3+h,a0,p0,a1,p1,13);pz(Z3+.004,a0,p0,a1,p1,13)}
   else{py(a0,1,p0,p1,Z3,Z3+h,13);py(a1,-1,p0,p1,Z3,Z3+h,13);down(Z3+h,p0,a0,p1,a1,13);pz(Z3+.004,p0,a0,p1,a1,13)}};
 function pwall(ax,pos,dir,a0,a1,top,gaps=[]){const B=onWall(ax,pos,dir,0),P=(u,v,p,q)=>q>p+.002&&v>u+.002&&panel(ax,pos,dir,0,u,v,p,q,32);let t=a0;
  for(const g of [...gaps].sort((p,q)=>p[0]-q[0])){if(g[0]>t){P(t,g[0],Z3,top);B(0,.04,t,g[0],Z3,Z3+.14,13)}P(g[0],g[1],Z3+g[2],top);if(g[3]>0){P(g[0],g[1],Z3,Z3+g[3]);B(0,.04,g[0],g[1],Z3,Z3+.14,13)}t=g[1]}
  if(t<a1){P(t,a1,Z3,top);B(0,.04,t,a1,Z3,Z3+.14,13)}B(0,.05,a0,a1,top-.08,top,16)}
 const LB=(i)=>{const c=i%8,r=(i>>3)%4,q=A.r10labels,w=q[2]/8,h=q[3]/4;return T([q[0]+c*w+1,q[1]+r*h+1,w-2,h-2])};
 // a bottle standing at x,y on z: k its glass colour, h its height, a label (index into the labels' sheet) on the side that faces f (+1: +y, -1: -y, 2: +x, -2: -x)
 const bottle=(x,y,z,k=10,h=.16,lab=-1,f=-1,r=.035,n=8)=>{lathe(x,y,[[z,0],[z,r],[z+h*.68,r],[z+h*.8,r*.42],[z+h*.94,r*.4],[z+h,r*.46],[z+h,0]],36,C(k),n);
   if(lab>=0){const a=z+h*.22,b=z+h*.58,s=r*.82,o=r+.002;abs(f)===1?py(y+f*o,f,x-s,x+s,a,b,8,LB(lab)):px(x+Math.sign(f)*o,Math.sign(f),y-s,y+s,a,b,8,LB(lab))}};
 const flask=(x,y,z,liq,s=1)=>{lathe(x,y,[[z,0],[z,.05*s],[z+.02*s,.055*s],[z+.09*s,.018*s],[z+.15*s,.014*s],[z+.16*s,.016*s]],36,GL,10);if(liq!==undefined)lathe(x,y,[[z+.003,0],[z+.003,.051*s],[z+.032*s,.044*s],[z+.032*s,0]],36,C(liq),10)};
 const beaker=(x,y,z,h=.1,r=.04,liq)=>{lathe(x,y,[[z,0],[z,r],[z+h,r],[z+h,r+.004]],36,GL,10);if(liq!==undefined)lathe(x,y,[[z+.003,0],[z+.003,r*.96],[z+h*.45,r*.96],[z+h*.45,0]],36,C(liq),10)};
 const bunsen=(x,y,z,a=0)=>{lathe(x,y,[[z,0],[z,.045],[z+.012,.045],[z+.016,.012],[z+.15,.011],[z+.15,0]],59,null,8);rod([x+.03*cos(a),y+.03*sin(a),z+.008],[x+.16*cos(a),y+.16*sin(a),z+.006],.005,34,C(7),4)};
 const tripod=(x,y,z)=>{for(let i=0;i<3;i++){const t=i/3*2*PI;rod([x+.07*cos(t),y+.07*sin(t),z],[x+.05*cos(t),y+.05*sin(t),z+.2],.004,59,null,4)}box(x-.065,y-.065,z+.2,x+.065,y+.065,z+.203,59);box(x-.04,y-.04,z+.203,x+.04,y+.04,z+.205,35,CREAM)};
 const rack=(x,y,z,a=0)=>at(x,y,a,()=>{box(-.14,-.04,0,.14,.04,.012,13);box(-.14,-.04,.07,.14,.04,.08,13);for(const s of [-1,1])box(s*.14-.008,-.04,0,s*.14+.008,.04,.08,13);for(let k=0;k<6;k++)lathe(-.115+k*.046,0,[[.012,0],[.012,.009],[.13,.009],[.13,0]],36,k%3?GL:C(k===3?7:12),6)},z);
 const goggles=(x,y,z,a=0)=>at(x,y,a,()=>{box(-.08,-.03,0,.08,.03,.04,36,C(14));box(-.075,-.032,.012,.075,-.03,.034,36,C(12));rod([-.08,0,.02],[.08,0,.02],.004,34,C(11),4)},z);
 const exbook=(x,y,z,a,ci)=>at(x,y,a,()=>book(.17,.23,.008,ci),z);
 const stool=(x,y,a=0)=>{for(let k=0;k<4;k++){const t=k/4*2*PI+.78+a;rod([x+.17*cos(t),y+.17*sin(t),Z3],[x+.11*cos(t),y+.11*sin(t),Z3+.63],.011,59,null,5)}
   for(let k=0;k<4;k++){const t=k/4*2*PI+.78+a,u=t+PI/2;rod([x+.15*cos(t),y+.15*sin(t),Z3+.22],[x+.15*cos(u),y+.15*sin(u),Z3+.22],.008,59,null,4)}lathe(x,y,[[Z3+.63,0],[Z3+.63,.15],[Z3+.655,.16],[Z3+.67,.155],[Z3+.67,0]],67,OAK,12)};
 const ballstick=(x,y,z,atoms,bonds,s=1)=>{for(const [b0,b1] of bonds)rod(atoms[b0].slice(0,3).map((v,i)=>i<2?(i?y:x)+v*s:z+v*s),atoms[b1].slice(0,3).map((v,i)=>i<2?(i?y:x)+v*s:z+v*s),.006,59,null,4);
   for(const a of atoms)ball([x+a[0]*s,y+a[1]*s,z+a[2]*s],a[3]*s,36,C(a[4]),0,4,7)};
 const methane=(x,y,z,s=1)=>{const d=.09,A=[[0,0,.1,.032,11],[d,0,.1+d*.35,.022,14],[-d*.5,d*.85,.1+d*.35,.022,14],[-d*.5,-d*.85,.1+d*.35,.022,14],[0,0,.1-d,.022,14]];ballstick(x,y,z,A,[[0,1],[0,2],[0,3],[0,4]],s);rod([x,y,z],[x,y,z+.1*s-.09*s],.004,59,null,4)};
 const benzene=(x,y,z,s=1)=>{const A=[];for(let i=0;i<6;i++){const t=i/6*2*PI;A.push([.08*cos(t),.08*sin(t),.0,.026,11]);A.push([.14*cos(t),.14*sin(t),.0,.017,14])}const B=[];for(let i=0;i<6;i++){B.push([i*2,((i+1)%6)*2]);B.push([i*2,i*2+1])}
   at(x,y,0,()=>{},0);ballstick(x,y,z+.14*s,A.map(a=>[a[0],0,a[1],a[3],a[4]]),B,s);box(x-.03,y-.03,z,x+.03,y+.03,z+.01,13);rod([x,y,z+.01],[x,y,z+.06*s],.004,59,null,4)};

 const SHELL0=G.length;
 // ---------- the shell: an oak strip floor, the plaster ceiling, oak dado and plaster walls; the corridor door's lining; the windows on the forecourt ----------
 pz(Z3,x0,y0,x1,y1,61);down(ZC,x0,y0,x1,y1,7);
 const WIN=[-1.35,-4.05,-6.75],WW=1.3,WZ0=1.05,WZ1=3.35;
 wall('y',y1,-1,x0,x1,Z3,ZC,[[d0,d1,2.15,0]]);wall('x',x0,1,y0,y1,Z3,ZC,[[R10.storeD[0],R10.storeD[1],2.1,0]]);wall('y',y0,1,x0,x1,Z3,ZC,[[R10.prepD[0],R10.prepD[1],2.1,0]]);
 wall('x',x1,-1,y0,y1,Z3,ZC,WIN.map(c=>[c-WW/2,c+WW/2,WZ1,WZ0]));for(const c of WIN)window4('x',x1,-1,c,WW,Z3+WZ0,Z3+WZ1,.4);
 // a deep plaster cornice and three beams across, as in the corridor, and the ceiling roses the globes hang from
 for(const y of [-2.75,-5.0])box(x0,y-.11,ZC-.24,x1,y+.11,ZC,16);
 px(d0,1,y1,BY,Z3,Z3+2.15,13);px(d1,-1,y1,BY,Z3,Z3+2.15,13);down(Z3+2.15,d0,y1,d1,BY,13);pz(Z3+.004,d0,y1,d1,BY,13);frameOn('y',y1,-1,30.3,d1-d0,2.15);
 // the corridor door stands open into the room, back against the west side of the doorway (no cut: he walks in)
 box(d0+.02,y1-.94,Z3+.01,d0+.065,y1-.02,Z3+2.14,44,[0,0,1,1]);ball([d0+.1,y1-.84,Z3+1.02],.028,5,null,0,4,8);BOXES.push([d0-.1,y1-.98,d0+.2,y1,Z3]);
 // the corridor's side of the doorway: Room 10's frame, the light over it, the number
 {const x=30.3,B=onWall('y',BY,1,x);for(const s of [-1,1])B(0,.07,s*.46,s*.58,Z3,Z3+2.65,13);B(0,.07,-.46,.46,Z3+2.15,Z3+2.22,13);B(0,.07,-.58,.58,Z3+2.57,Z3+2.69,13);B(0,.1,-.61,.61,Z3+2.69,Z3+2.73,13);
  panel('y',BY,1,.015,x-.46,x+.46,Z3+2.22,Z3+2.57,18,[0,0,1,1]);panel('y',BY,1,.036,x+.62,x+.82,Z3+1.55,Z3+1.64,8,T(A.p10))}

 const SHELL1=G.length;
 // ---------- the board wall: the chalkboard (painted: the titration, Period 7), its chalk tray and duster; the clock; the prep room's door in its frame ----------
 // the board light: a long brass-capped strip lamp on two arms above the board, the kind every classroom had, lit
 {const y=y0+.32,a=30.75,b=32.55,z=Z3+2.32;for(const x of [a+.2,b-.2])rod([x,y0+.02,z+.04],[x,y,z+.04],.012,5,null,5);box(a,y-.07,z,b,y+.05,z+.08,35,C(12));box(a+.02,y-.05,z-.01,b-.02,y+.03,z,64);
  for(const x of [a,b])box(x-.03,y-.08,z-.01,x+.01,y+.06,z+.09,5);glows.push({p:[(a+b)/2,y,z-.02],s:.45});for(const x of [a+.45,b-.45])lamp([x,y-.1,z-.06],.1,[1,.9,.72])}
 {const y=y0+.035,a=30.55,b=32.75,z0=Z3+.92,z1=Z3+2.02;box(a-.07,y0,z0-.07,b+.07,y0+.035,z1+.07,67,OAK);py(y+.002,1,a,b,z0,z1,8,T(A.r10board));
  box(a-.04,y0,z0-.09,b+.04,y0+.1,z0-.05,67,OAK);box(a+.3,y0+.03,z0-.05,a+.44,y0+.08,z0-.02,35,C(3));box(a+.32,y0+.031,z0-.02,a+.42,y0+.079,z0-.008,35,C(6));for(const [u,k] of [[.7,14],[.78,14],[.9,8],[1.5,12]])rod([a+u,y0+.06,z0-.044],[a+u+.07,y0+.065,z0-.044],.0055,35,C(k),5);
  // the clock over it: the corridor's face, half past three
  {const x=31.65,z=Z3+2.55,uv=T(A.clock),n=24,r=.21;rod([x,y0,z],[x,y0+.06,z],r+.02,67,OAK,24);const P=k=>{const t=k/n*2*PI;return [[x+r*cos(t),y0+.061,z+r*sin(t)],[0,1,0],uv[0]+(uv[2]-uv[0])*(.5+.5*cos(t)),uv[1]+(uv[3]-uv[1])*(.5-.5*sin(t))]},o=[[x,y0+.061,z],[0,1,0],(uv[0]+uv[2])/2,(uv[1]+uv[3])/2];
   for(let j=0;j<n;j++)for(const q of [o,P(j+1),P(j)])vtx(...q,8)}
  // the prep room's door: lining through the wall, the frames, the sign; the key hooks by the desk
  lining('y',R10.P[3],y0,R10.prepD[0],R10.prepD[1],2.1);frameOn('y',y0,1,29.85,.9,2.1);frameOn('y',R10.P[3],-1,29.85,.9,2.1);panel('y',y0,1,.065,29.85-.17,29.85+.17,Z3+1.42,Z3+1.6,8,T(A.r10prep));
  {const x=32.93;box(x-.1,y0,Z3+1.3,x+.1,y0+.02,Z3+1.46,67,OAK);for(const u of [-.06,0,.06])rod([x+u,y0+.02,Z3+1.42],[x+u,y0+.045,Z3+1.42],.003,5,null,4);
   for(const u of [-.06,.06]){box(x+u-.008,y0+.04,Z3+1.33,x+u+.008,y0+.044,Z3+1.41,5);box(x+u-.02,y0+.04,Z3+1.27,x+u+.02,y0+.046,Z3+1.33,35,C(u<0?12:8))}}}
 // the prep-room key on the middle hook, a red tag: its own triangles (ROOM10.key.verts), so the heist can take it
 {const keep=G.length,x=32.93,y=y0+.042,z=Z3+1.41;box(x-.004,y,z-.07,x+.004,y+.004,z,5);box(x-.012,y,z-.02,x+.012,y+.005,z+.004,5);box(x-.002,y,z-.07,x+.01,y+.004,z-.06,5);box(x-.022,y+.001,z-.14,x+.022,y+.007,z-.08,35,C(7));R10KEY.push(...G.splice(keep))}

 // ---------- the demonstration bench: oak, a black top, a kneehole on his side; the titration set up for period 7, reagent bottles, a Bunsen, a sink; his register ----------
 {const [a,b,c0,c1]=R10.demo,yc=(c0+c1)/2,k0=31.3,k1=32.2;
  box(a+.04,c0+.04,Z3,b-.04,c1-.04,Z3+.1,29);box(a,c0,Z3+.1,k0,c1,TOP-.04,67,OAK);box(k1,c0,Z3+.1,b,c1,TOP-.04,67,OAK);box(k0,c1-.04,Z3+.1,k1,c1,TOP-.04,67,OAK);box(k0,c0,TOP-.17,k1,c1,TOP-.04,67,OAK);
  for(const [u,v] of [[a,k0],[k1,b]])for(const s of [-1,1]){const yy=s<0?c0-.002:c1+.002;py(yy,s,u+.05,v-.05,Z3+.16,TOP-.1,44,[0,0,1,1]);ball([(u+v)/2,yy+s*.012,TOP-.2],.012,5,null,0,3,6)}
  py(c0-.002,-1,k0+.05,k1-.05,TOP-.15,TOP-.06,44,[0,0,1,.3]);
  box(a-.02,c0-.02,TOP-.04,b+.02,c1+.02,TOP,36,BLACK);
  // sink with a swan-neck tap at the west end, gas taps on the class side
  box(a+.12,yc-.2,TOP-.001,a+.5,yc+.2,TOP+.002,36,C(3));box(a+.15,yc-.17,TOP-.17,a+.47,yc+.17,TOP-.16,29);rod([a+.31,yc-.24,TOP],[a+.31,yc-.24,TOP+.32],.012,59,null,6);rod([a+.31,yc-.24,TOP+.32],[a+.31,yc-.08,TOP+.32],.01,59,null,6);rod([a+.31,yc-.08,TOP+.32],[a+.31,yc-.08,TOP+.24],.009,59,null,6);
  for(const x of [a+.75,b-.3])rod([x,c1-.06,TOP],[x,c1-.06,TOP+.08],.009,5,null,5);
  // the titration: a burette on its stand over a conical flask on a white tile (gone faintly pink), the bottles, a flask of the alkali
  const sx=a+1.05,sy=yc-.05;box(sx-.1,sy-.08,TOP,sx+.1,sy+.08,TOP+.012,11);rod([sx-.06,sy,TOP+.012],[sx-.06,sy,TOP+.78],.007,59,null,6);rod([sx-.06,sy,TOP+.58],[sx+.03,sy,TOP+.58],.006,59,null,5);
  lathe(sx+.03,sy,[[TOP+.22,0],[TOP+.22,.002],[TOP+.26,.005],[TOP+.26,.006],[TOP+.8,.006],[TOP+.8,0]],36,GL,8);box(sx-.05,sy-.04,TOP+.012,sx+.11,sy+.06,TOP+.017,36,C(14));flask(sx+.03,sy,TOP+.017,15);
  {const x=sx+.03;lathe(x,sy,[[TOP+.02,0],[TOP+.02,.051],[TOP+.045,.045],[TOP+.045,0]],36,C(1),10)}
  for(const [i,k,l] of [[0,10,4],[1,10,2],[2,14,3],[3,10,0]])bottle(a+1.45+i*.1,yc+.12,TOP,k,.17,l,1);beaker(a+1.45,yc-.15,TOP,.12,.05,12);flask(b-.25,yc-.12,TOP,12);bunsen(b-.4,yc+.12,TOP,PI/2);
  at(a+.75,yc-.12,-.1,()=>book(.2,.28,.02,1),TOP);box(b-.22,yc+.15,TOP,b-.1,yc+.21,TOP+.03,35,C(6));
  r10Solid(a,c0,k0,c1,.96);r10Solid(k1,c0,b,c1,.96);r10Solid(k0,c0+.15,k1,c1,.96)}
 // an overhead projector on its trolley beside his desk (2006), its arm folded
 {const x=33.12,y=-6.45;box(x-.22,y-.2,Z3+.12,x+.22,y+.2,Z3+.14,59);box(x-.2,y-.18,Z3+.62,x+.2,y+.18,Z3+.65,59);for(const [u,v] of [[-.2,-.18],[.2,-.18],[-.2,.18],[.2,.18]]){rod([x+u,y+v,Z3+.05],[x+u,y+v,Z3+.65],.01,59,null,4);ball([x+u,y+v,Z3+.03],.03,29,null,0,3,6)}
  box(x-.16,y-.16,Z3+.65,x+.16,y+.16,Z3+.79,35,C(9));box(x-.14,y-.14,Z3+.79,x+.14,y+.14,Z3+.795,36,C(3));rod([x-.12,y,Z3+.79],[x-.12,y,Z3+1.15],.012,35,C(3),5);box(x-.14,y-.06,Z3+1.12,x+.02,y+.06,Z3+1.2,35,C(3));r10Solid(x-.24,y-.22,x+.24,y+.22,1.2,.26)}
 // ---------- Mr. Thackeray's desk under the south window: oak, a pedestal of drawers; the beige computer and its screen, the register, the marking, a mug; his chair (props) ----------
 {const [a,b,c0,c1]=R10.desk,zt=Z3+.76;box(a,c0,zt-.04,b,c1,zt,67,OAK);box(a+.04,c1-.42,Z3,b-.02,c1-.02,zt-.04,67,OAK);for(let i=0;i<3;i++)px(a+.038,-1,c1-.4,c1-.04,Z3+.06+i*.21,Z3+.24+i*.21,44,[0,0,1,.3]);
  for(const y of [c0+.04])for(const x of [a+.04,b-.04])box(x-.025,y-.025,Z3,x+.025,y+.025,zt-.04,67,OAK);box(a+.04,c0+.02,zt-.18,a+.06,c1-.44,zt-.04,67,OAK);
  // the computer: a beige tower on the floor, a beige CRT on the desk facing him, its keyboard
  box(b-.3,c0+.06,Z3,b-.1,c0+.5,Z3+.44,35,CREAM);px(b-.301,-1,c0+.1,c0+.46,Z3+.3,Z3+.36,35,C(9));
  const my=(c0+c1)/2-.05,mx=b-.2;box(mx-.15,my-.19,zt,mx+.18,my+.19,zt+.34,35,CREAM);frust(mx+.22,my,zt+.03,zt+.31,.26,.3,.02,.26,35,CREAM);px(mx-.152,-1,my-.15,my+.15,zt+.05,zt+.3,29);
  box(a+.08,my-.21,zt,a+.22,my+.21,zt+.025,35,CREAM);box(a+.09,my+.26,zt,a+.15,my+.32,zt+.02,35,CREAM);
  for(let i=0;i<5;i++)box(a+.1,c0+.08+i*.002,zt+i*.004,a+.32,c0+.38,zt+i*.004+.003,35,C(6));pz(zt+.021,a+.11,c0+.09,a+.31,c0+.37,8,T(A.r10sheet));
  lathe(b-.12,c1-.12,[[zt,0],[zt,.04],[zt+.1,.042],[zt+.1,.036],[zt+.012,.034]],36,C(1),10);at(a+.15,c1-.2,.2,()=>book(.2,.28,.02,13),zt);methane(a+.2,c0+.5,zt,.8);
  r10Solid(a,c0,b,c1,.8)}

 // ---------- the west wall: the eyewash and the fire blanket by the prep door, two fume cupboards, the store's door, two glass-fronted cabinets, the lab coats ----------
 // eyewash station and the fire blanket, on the wall (shallow; above his shoulder where they stand out)
 {const x=x0;box(x,-7.62,Z3+1.5,x+.05,-7.3,Z3+1.95,35,C(13));box(x+.05,-7.58,Z3+1.6,x+.13,-7.34,Z3+1.86,36,C(13));box(x+.13,-7.56,Z3+1.62,x+.134,-7.36,Z3+1.84,35,C(14));
  lathe(x+.07,-7.12,[[Z3+1.6,0],[Z3+1.6,.06],[Z3+1.92,.06],[Z3+1.92,0]],36,C(7),10);box(x+.012,-7.16,Z3+1.62,x+.06,-7.08,Z3+1.66,35,C(14));
  pic('x',x0,1,-7.3,Z3+2.35,.36,.5,T(A.r10safe3),13,.02)}
 // fume cupboards: oak bases, black worktops, an open sash raised behind the fascia, the hood and its duct to the ceiling; a retort stand and a bottle inside
 for(const [i,c] of [[0,-6.46],[1,-5.5]]){const a=x0,b=x0+.75,h=.465,q0=c-h,q1=c+h,yA=q0,yB=q1;box(a,yA,Z3,b,yB,Z3+.1,29);box(a,yA+.02,Z3+.1,b-.03,yB-.02,TOP-.04,67,OAK);py(yA+.02-.001,-1,a+.05,b-.08,Z3+.16,TOP-.1,44,[0,0,1,1]);
  px(b-.032,1,yA+.06,yB-.06,Z3+.16,TOP-.1,44,[0,0,1,1]);box(a,yA,TOP-.04,b,yB,TOP,36,BLACK);
  box(a,yA,TOP,b,yA+.05,Z3+2.32,67,OAK);box(a,yB-.05,TOP,b,yB,Z3+2.32,67,OAK);px(a+.012,1,yA,yB,TOP,Z3+2.2,35,C(6));box(a,yA,Z3+2.2,b,yB,Z3+2.32,67,OAK);
  box(b-.06,yA,Z3+1.62,b,yB,Z3+2.2,67,OAK);px(b+.001,1,yA+.06,yB-.06,Z3+2.0,Z3+2.12,35,C(14));box(b-.002,c+.3,Z3+2.04,b+.004,c+.34,Z3+2.08,35,C(2));glows.push({p:[b+.01,c+.32,Z3+2.06],s:.05});
  for(const z of [Z3+1.55,Z3+1.62])box(b-.1,yA+.05,z,b-.06,yB-.05,z+.02,59);box(b-.11,c-.06,Z3+1.53,b-.09,c+.06,Z3+1.55,59);
  rod([a+.3,c,Z3+2.32],[a+.3,c,ZC],.1,59,null,8);box(a,yA,Z3+2.32,b+.03,yB,Z3+2.36,67,OAK);
  if(i===0){rod([a+.25,c-.1,TOP],[a+.25,c-.1,TOP+.6],.006,59,null,4);box(a+.15,c-.2,TOP,a+.35,c,TOP+.01,59);bottle(a+.4,c+.15,TOP,15,.2,8,2,.04)}else{beaker(a+.3,c,TOP,.12,.05,8);flask(a+.45,c-.2,TOP,2)}
  r10Solid(a,yA,b,yB,2.35)}
 // the store's door in the west wall: lining, frames, its sign
 lining('x',R10.S[2],x0,R10.storeD[0],R10.storeD[1],2.1);frameOn('x',x0,1,-4.47,.9,2.1);frameOn('x',R10.S[2],-1,-4.47,.9,2.1);panel('x',x0,1,.065,-4.47-.17,-4.47+.17,Z3+1.45,Z3+1.62,8,T(A.r10store));
 // the glass-fronted cabinets: oak, a cupboard below, glazing bars over three shelves of bottles, flasks and a measuring cylinder; molecules on top
 for(const c0 of [-3.85,-2.65]){const a=x0,b=x0+.42,c1=c0+1.2,zm=Z3+.85,zt=Z3+2.1;box(a,c0,Z3,b,c1,zm,67,OAK);for(const [u,v] of [[c0+.03,c0+.59],[c0+.61,c1-.03]]){px(b+.001,1,u,v,Z3+.1,zm-.06,44,[0,0,1,1]);ball([b+.012,(u+v)/2+(u<c0+.5?.2:-.2),zm-.2],.011,5,null,0,3,6)}
  box(a,c0,zm,b+.02,c1,zm+.03,67,OAK);box(a,c0,zm,b,c0+.04,zt,67,OAK);box(a,c1-.04,zm,b,c1,zt,67,OAK);box(a,c0,zt,b+.03,c1,zt+.08,67,OAK);px(a+.01,1,c0,c1,zm,zt,35,C(6));
  for(const z of [1.22,1.58,1.92]){box(a,c0+.04,Z3+z,b-.04,c1-.04,Z3+z+.015,67,OAK);const n=7;for(let i=0;i<n;i++){const y=c0+.14+i*(1.2-.28)/(n-1),k=(i+z*10|0)%4;if(k===3)flask(a+.2,y,Z3+z+.015,undefined,.85);else bottle(a+.2,y,Z3+z+.015,k===1?14:10,.14+.03*(i%2),(i*3+z*10|0)%32,2,.032)}}
  for(const y of [c0+.6])box(b-.03,y-.02,zm+.03,b,y+.02,zt,67,OAK);for(const y of [c0+.04,c0+.6,c1-.04])for(const z of [zm+.03,zt])box(b-.03,y-.02,z-.015,b,y+.02,z+.015,67,OAK);
  for(const [u,v] of [[c0+.04,c0+.58],[c0+.62,c1-.04]])for(let k=1;k<3;k++){const z=zm+.03+(zt-zm-.03)*k/3;box(b-.025,u,z-.008,b-.005,v,z+.008,67,OAK)}
  r10Solid(a,c0,b,c1,2.2)}
 benzene(x0+.21,-3.4,Z3+2.18,1);methane(x0+.2,-2.05,Z3+2.18,1.2);
 // the periodic table over the cabinets, framed; the Bunsen chart beside it
 pic('x',x0,1,-2.65,Z3+2.82,1.9,1.07,T(A.r10ptable),13,.03);
 // lab coats on pegs by the corridor door
 {const x=x0;box(x,-1.32,Z3+1.62,x+.035,-.72,Z3+1.72,67,OAK);for(const y of [-1.2,-1.0,-.82]){box(x+.03,y-.01,Z3+1.66,x+.08,y+.01,Z3+1.68,5);frust(x+.11,y,Z3+.88,Z3+1.62,.11,.3,.09,.26,34,C(14));frust(x+.11,y,Z3+1.55,Z3+1.66,.09,.26,.06,.12,34,C(14))}
  r10Solid(x,-1.32,x+.17,-.72,1.7,.22)}

 // ---------- the benches: two double-sided peninsulas off the window wall. Oak cupboards down the spine, the black top, a reagent shelf on uprights with dropper bottles,
 // gas taps both sides, a cup sink at the west end; each place a Bunsen on its mat, and the things of a Friday afternoon; stools pulled out a little ----------
 const SEATS=[];
 for(const [j,yc] of R10.benchY.entries()){const [a,b]=R10.bench;box(a+.06,yc-.2,Z3,b,yc+.2,Z3+.1,29);box(a+.04,yc-.27,Z3+.1,b,yc+.27,TOP-.04,67,OAK);box(a,yc-.5,Z3+.1,a+.05,yc+.5,TOP-.04,67,OAK);
  for(let x=a+.12;x<b-.1;x+=.6)for(const s of [-1,1]){py(yc+s*.271,s,x,x+.55,Z3+.16,TOP-.1,44,[0,0,1,1]);ball([x+.47,yc+s*.285,TOP-.18],.011,5,null,0,3,6)}
  box(a-.02,yc-.5,TOP-.04,b,yc+.5,TOP,36,BLACK);
  // the reagent shelf: oak uprights, one shelf, dropper bottles; gas taps in pairs along the spine
  for(const x of [a+.4,(a+b)/2+.2,b-.2])box(x-.02,yc-.02,TOP,x+.02,yc+.02,TOP+.42,67,OAK);box(a+.38,yc-.11,TOP+.38,b-.18,yc+.11,TOP+.405,67,OAK);
  for(let i=0;i<11;i++){const x=a+.5+i*.22,k=[10,14,10,12,10,15,14,10,1,10,14][i];lathe(x,yc+(i%2?.04:-.04),[[TOP+.405,0],[TOP+.405,.022],[TOP+.47,.022],[TOP+.49,.01],[TOP+.53,.006],[TOP+.53,0]],36,C(k),6)}
  for(let x=a+.75;x<b-.2;x+=.65)for(const s of [-1,1]){rod([x,yc+s*.03,TOP],[x,yc+s*.03,TOP+.1],.009,5,null,5);rod([x,yc+s*.03,TOP+.08],[x,yc+s*.09,TOP+.08],.006,5,null,4);box(x-.005,yc+s*.03-.025,TOP+.09,x+.005,yc+s*.03+.025,TOP+.1,35,C(8))}
  box(a+.08,yc-.13,TOP-.001,a+.32,yc+.13,TOP+.002,36,C(3));box(a+.1,yc-.11,TOP-.14,a+.3,yc+.11,TOP-.13,29);rod([a+.2,yc,TOP],[a+.2,yc,TOP+.34],.01,59,null,6);rod([a+.2,yc,TOP+.34],[a+.2,yc+.13,TOP+.34],.009,59,null,6);rod([a+.2,yc+.13,TOP+.34],[a+.2,yc+.13,TOP+.27],.008,59,null,6);
  for(const s of [-1,1])beaker(a+.12,yc+s*.4,TOP,.1,.04,s>0?12:undefined);          // a beaker at each end, for knocking off (ROOM10.knock)
  // the places: four a side
  for(const [i,x] of [31.25,31.9,32.55,33.2].entries())for(const s of [-1,1]){const y=yc+s*.33,k=i*2+(s>0)+j*8;box(x-.11,y-.1,TOP,x+.11,y+.1,TOP+.006,35,C(9));
   if(k%3!==1)bunsen(x-.02,y,TOP+.006,s>0?-PI/2:PI/2);if(k%4===0)tripod(x+.02,y,TOP+.006);
   if(k%5===1)flask(x+.2,y+s*.02,TOP,[1,12,15,undefined][k%4]);else if(k%5===3)beaker(x+.18,y,TOP,.09,.035,k%2?15:undefined);if(k%6===2&&i>0)rack(x-.2,y+s*.06,TOP,0);if(k%4===1)goggles(x+.12,y+s*.1,TOP,.2*s);if(k%7===4)exbook(x-.12,y+s*.08,TOP,.3*s,[0,2,12][k%3]);
   SEATS.push([x,yc+s*.62,s>0?PI:0]);stool(x+.03*(k%3-1),yc+s*(.62+.04*(k%2)),.2*k)}
  r10Solid(a,yc-.5,b,yc+.5,TOP+.5-Z3)}
 // 2006: a flip phone shut on the front bench, a white iPod and its earphones on the back one, somebody's Snapple hidden by a stool, a navy blazer over another
 {const yf=R10.benchY[0],yb=R10.benchY[1];at(33.0,yf-.4,.3,()=>{box(-.026,-.05,0,.026,.05,.019,36,C(3));box(-.012,.005,.019,.012,.03,.0195,36,C(0))},TOP);
  at(31.6,yb+.4,-.4,()=>{box(-.031,-.052,0,.031,.052,.011,36,C(14));box(-.024,.006,.011,.024,.036,.0115,36,C(3));lathe(0,-.018,[[.011,0],[.011,.018],[.0118,.018],[.0118,0]],36,C(9),10)},TOP);
  rod([31.63,yb+.33,TOP+.004],[31.78,yb+.28,TOP+.004],.0018,36,C(14),3);rod([31.78,yb+.28,TOP+.004],[31.86,yb+.37,TOP+.004],.0018,36,C(14),3);
  lathe(33.5,yf+.4,[[Z3,0],[Z3,.03],[Z3+.14,.03],[Z3+.17,.015],[Z3+.2,.016],[Z3+.2,0]],36,C(8),8);
  {const x=32.58,y=yb+.66;box(x-.2,y-.06,Z3+.67,x+.2,y+.09,Z3+.69,34,C(0));box(x-.2,y+.07,Z3+.3,x+.2,y+.09,Z3+.69,34,C(0));box(x-.06,y+.091,Z3+.5,x+.02,y+.093,Z3+.58,35,C(8))}}

 // ---------- the back bench along the corridor wall: cupboards, black top, two Belfast sinks with swan-neck taps, the eyewash on the east one; the drying pegs with
 // flasks upside down, the safety posters; the fire blanket by the door, the extinguisher in the corner ----------
 {const [a,c0]=R10.back,b=x1,c1=y1,zt=Z3+.9;box(a+.04,c0+.05,Z3,b,c1,Z3+.1,29);box(a,c0+.03,Z3+.1,b,c1,zt-.04,67,OAK);for(let x=a+.05;x<b-.1;x+=.55)py(c0+.029,-1,x,x+.5,Z3+.16,zt-.1,44,[0,0,1,1]);box(a-.02,c0,zt-.04,b,c1,zt,36,BLACK);
  box(a,c1-.02,zt,b,c1,zt+.25,36,C(6));
  for(const [x,eye] of [[31.75,0],[33.05,1]]){box(x-.3,c0+.06,zt-.2,x+.3,c1-.06,zt+.005,35,C(14));box(x-.26,c0+.1,zt-.19,x+.26,c1-.1,zt-.185,35,C(9));rod([x,c1-.05,zt],[x,c1-.05,zt+.42],.013,59,null,6);rod([x,c1-.05,zt+.42],[x,c1-.2,zt+.42],.011,59,null,6);rod([x,c1-.2,zt+.42],[x,c1-.2,zt+.33],.01,59,null,6);
   for(const s of [-1,1])rod([x+s*.08,c1-.05,zt+.2],[x+s*.08,c1-.1,zt+.2],.008,5,null,4);
   if(eye){for(const s of [-1,1]){rod([x+.22,c1-.06,zt],[x+.22+s*.05,c1-.14,zt+.12],.008,35,C(13),5);lathe(x+.22+s*.05,c1-.14,[[zt+.12,.0],[zt+.12,.025],[zt+.15,.03],[zt+.15,0]],36,C(13),8)}
    panel('y',c1,-1,.006,x+.05,x+.4,Z3+1.25,Z3+1.45,35,C(2));panel('y',c1,-1,.008,x+.08,x+.37,Z3+1.32,Z3+1.38,35,C(14))}}
  // the drying pegs over the west sink, flasks upside down on them
  {const x=31.75;box(x-.35,c1-.025,Z3+1.25,x+.35,c1,Z3+1.95,67,OAK);for(let r=0;r<4;r++)for(let k=0;k<6;k++){const px_=x-.28+k*.112,pz_=Z3+1.36+r*.17;rod([px_,c1-.025,pz_],[px_,c1-.12,pz_+.03],.004,67,OAK,4);
   if((r+k)%3!==1)lathe(px_,c1-.11,[[pz_+.12,0],[pz_+.12,.04],[pz_+.07,.045],[pz_+.035,.014],[pz_+.0,.012]],36,GL,8)}}
  for(const [i,x] of [[0,32.35],[1,32.82],[2,33.4]])pic('y',c1,-1,x,Z3+1.78,.36,.51,T([A.r10safe1,A.r10safe2,A.r10safe1][i]),13,.02);
  r10Solid(a,c0,b,c1,.95)}
 {const y=y1;lathe(30.98,y-.09,[[Z3+1.5,0],[Z3+1.5,.065],[Z3+1.86,.065],[Z3+1.86,0]],36,C(7),10);box(30.92,y-.06,Z3+1.62,31.04,y-.02,Z3+1.7,35,C(14));
  rod([29.46,y-.12,Z3+.45],[29.46,y-.12,Z3+.98],.075,36,C(7),10);rod([29.46,y-.12,Z3+.98],[29.46,y-.12,Z3+1.06],.03,29,null,6);rod([29.46,y-.12,Z3+1.06],[29.53,y-.2,Z3+1.02],.012,29,null,4);box(29.4,y-.03,Z3+.9,29.52,y,Z3+1.0,29);r10Solid(29.35,y-.22,29.57,y,1.1,.25)}
 // the east wall: the pH chart over a radiator on the pier, the Bunsen chart on the next
 ghRadi('x',x1,-1,-5.4,Z3);pic('x',x1,-1,-5.4,Z3+1.62,.95,.37,T(A.r10ph),13,.025);pic('x',x1,-1,-2.7,Z3+1.75,.42,.6,T(A.r10bunsen),13,.02);
 // a spider plant on the sill of the north window, the teacher's
 {const x=x1-.22,y=-1.0,z=Z3+WZ0;lathe(x,y,[[z,0],[z,.07],[z+.12,.09],[z+.12,0]],35,C(4),8);for(let i=0;i<9;i++){const t=i/9*2*PI;rod([x,y,z+.11],[x+.16*cos(t),y+.16*sin(t),z+.06+.08*(i%2)],.008,35,C(13),3)}}

 // ---------- the light: six school globes on rods, over the benches and the front; their light is in the measurement (lamp) ----------
 for(const [x,y] of [[30.6,-6.3],[32.4,-6.3],[31.2,-4.25],[32.9,-4.25],[31.2,-1.85],[32.9,-1.85]]){rod([x,y,ZC],[x,y,ZC-1.15],.01,5,null,5);lathe(x,y,[[ZC-.02,0],[ZC-.02,.06],[ZC,.07]],5,null,8);
  lathe(x,y,[[ZC-1.15,.012],[ZC-1.18,.045],[ZC-1.2,.05],[ZC-1.2,0]],5,null,10);ball([x,y,ZC-1.37],[.16,.16,.17],64,null,0,6,12);glows.push({p:[x,y,ZC-1.37],s:.5});lamp([x,y,ZC-1.37],.2,[1,.8,.55])}

 // ---------- the prep room: painted plaster, a deal floor, a lower ceiling; the door from the lab, the store's door, one sash on the forecourt ----------
 {const [a,c0,b,c1]=R10.P,WY=-9.45;pz(Z3,a,c0,b,c1,61);down(ZP,a,c0,b,c1,7);
  pwall('y',c1,-1,a,b,ZP,[[R10.prepD[0],R10.prepD[1],2.1,0]]);pwall('x',a,1,c0,c1,ZP,[[R10.altD[0],R10.altD[1],2.1,0]]);pwall('y',c0,1,a,b,ZP);pwall('x',b,-1,c0,c1,ZP,[[WY-.5,WY+.5,2.6,1.15]]);window4('x',b,-1,WY,1.0,Z3+1.15,Z3+2.6,.4);
  frameOn('x',a,1,-8.9,.9,2.1);
  // steel shelving on the south wall: five shelves of labelled bottles, jars and boxes
  const SH=[];for(const [u,v] of [[29.35,31.15],[31.35,33.15]]){const y0s=c0,y1s=c0+.45;for(const x of [u,v])for(const y of [y0s+.02,y1s-.02])box(x-.018,y-.018,Z3,x+.018,y+.018,Z3+2.0,35,GRY);
   for(const [si,z] of [.12,.52,.92,1.32,1.72].entries()){box(u,y0s,Z3+z,v,y1s,Z3+z+.025,35,GRY);py(y1s,1,u,v,Z3+z-.02,Z3+z+.025,35,C(9));
    if(si===0){for(let i=0;i<3;i++)box(u+.1+i*.58,y0s+.05,Z3+z+.025,u+.5+i*.58,y1s-.05,Z3+z+.31,35,C(4));continue}
    const n=9;for(let i=0;i<n;i++){const x=u+.12+i*(v-u-.24)/(n-1),k=[10,14,10,12,10,15,6,10,14][(i+si)%9],lab=(i*5+si*3+(u>30?7:0))%32;if((i+si*2)%7===5)box(x-.06,y0s+.08,Z3+z+.025,x+.06,y1s-.1,Z3+z+.2,35,C(4));else bottle(x,y1s-.12,Z3+z+.025,k,.17+.05*((i+si)%3),lab,1,.04+.008*((i+si)%2))}
    SH.push({id:'shelf-'+(u<30?'w':'e')+si,rect:[u,y0s,v,y1s],z:Z3+z+.025})}
   r10Solid(u-.03,y0s,v+.03,y1s,2.0)}
  // the gas cylinders chained in the corner: nitrogen and carbon dioxide, tall; the blue 10 lb nitrous bottle beside them on its own strap (R10N2O, below)
  {const x=b-.17;for(const [y,k,lab,h] of [[-11.17,3,A.r10n2,1.35],[-10.88,9,A.r10co2,1.22]]){lathe(x,y,[[Z3,0],[Z3,.1],[Z3+h-.18,.1],[Z3+h-.08,.06],[Z3+h-.06,.025],[Z3+h,.025],[Z3+h,0]],36,C(k),12);rod([x,y,Z3+h],[x,y,Z3+h+.08],.02,5,null,6);rod([x-.05,y,Z3+h+.06],[x+.05,y,Z3+h+.06],.012,5,null,5);
    lathe(x,y,[[Z3+h-.32,.101],[Z3+h-.2,.101]],8,T(lab),12)}
   box(b-.04,-11.3,Z3+.85,b,-10.3,Z3+.95,59);box(b-.04,-11.3,Z3+1.1,b,-10.3,Z3+1.2,59);for(const z of [Z3+.9,Z3+1.15])for(let i=0;i<14;i++){const y=-11.3+i*.07;box(b-.29,y,z-.012,b-.27,y+.05,z+.012,59)}
   r10Solid(b-.3,c0,b,-10.3,1.45)}
  // the stock ledger desk under the window: the ledger open, a pen, an anglepoise lamp, the beige telephone, a mug; a stool under it
  {const a2=b-.65,y0d=-10.2,y1d=-9.0,zt=Z3+.76;box(a2,y0d,zt-.04,b,y1d,zt,67,OAK);for(const [x,y] of [[a2+.04,y0d+.04],[a2+.04,y1d-.04],[b-.04,y0d+.04],[b-.04,y1d-.04]])box(x-.025,y-.025,Z3,x+.025,y+.025,zt-.04,67,OAK);
   at(a2+.3,-9.6,PI/2,()=>{box(-.2,-.15,0,.2,.15,.02,34,C(1));pz(.021,-.19,-.14,.19,.14,8,T(A.r10ledger))},zt);pen(a2+.16,-9.38,zt,.6);
   {const lx=b-.12,ly=-10.05;lathe(lx,ly,[[zt,0],[zt,.07],[zt+.02,.07],[zt+.02,0]],35,C(11),10);rod([lx,ly,zt+.02],[lx-.1,ly+.05,zt+.38],.009,35,C(11),4);rod([lx-.1,ly+.05,zt+.38],[lx-.3,ly+.15,zt+.32],.009,35,C(11),4);
    lathe(lx-.32,ly+.16,[[zt+.22,.07],[zt+.3,.03],[zt+.33,0]],35,C(11),10);lamp([lx-.32,ly+.16,zt+.18],.1,[1,.78,.5])}
   box(a2+.1,-9.15,zt,a2+.3,-9.02,zt+.07,35,CREAM);box(a2+.1,-9.15,zt+.07,a2+.3,-9.08,zt+.09,35,CREAM);lathe(a2+.45,-9.25,[[zt,0],[zt,.04],[zt+.1,.042],[zt+.1,.036],[zt+.012,.034]],36,C(12),10);
   lathe(a2+.28,-9.6,[[Z3+.5,0],[Z3+.5,.15],[Z3+.53,.15],[Z3+.53,0]],67,OAK,10);for(let k=0;k<3;k++){const t=k/3*2*PI;rod([a2+.28+.12*cos(t),-9.6+.12*sin(t),Z3],[a2+.28+.08*cos(t),-9.6+.08*sin(t),Z3+.5],.011,59,null,4)}
   r10Solid(a2,y0d,b,y1d,.85)}
  // Thackeray's cupboard in the north-east corner: grey steel, two doors, a padlock, his label and Theo's
  {const a3=32.75,b3=b-.05,y0c=c1-.5,y1c=c1,zt=Z3+1.95;box(a3,y0c,Z3,b3,y1c,zt,35,GRY);py(y0c-.001,-1,a3+.02,(a3+b3)/2-.005,Z3+.06,zt-.04,35,C(9));py(y0c-.001,-1,(a3+b3)/2+.005,b3-.02,Z3+.06,zt-.04,35,C(9));
   for(const s of [-1,1])box((a3+b3)/2+s*.04-.01,y0c-.03,Z3+.95,(a3+b3)/2+s*.04+.01,y0c,Z3+1.15,59);box((a3+b3)/2-.03,y0c-.04,Z3+1.0,(a3+b3)/2+.03,y0c-.025,Z3+1.06,5);rod([(a3+b3)/2-.02,y0c-.032,Z3+1.06],[(a3+b3)/2+.02,y0c-.032,Z3+1.06],.006,59,null,4);
   py(y0c-.003,-1,a3+.08,a3+.38,Z3+1.45,Z3+1.63,8,T(A.r10cup));r10Solid(a3,y0c,b3,y1c,1.95)}
  // the prep bench on the north wall, east of the door: cupboards, a kneehole, a black top; a sink, the kettle and mugs, a tray of test tubes, the box of goggles
  {const a4=30.55,b4=32.6,y0b=c1-.6,zt=Z3+.9,k0=31.3,k1=32.1;box(a4,y0b,Z3+.08,k0,c1,zt-.04,67,OAK);box(k1,y0b,Z3+.08,b4,c1,zt-.04,67,OAK);box(k0,c1-.06,Z3+.08,k1,c1,zt-.04,67,OAK);box(k0,y0b,zt-.14,k1,c1,zt-.04,67,OAK);
   for(const [u,v] of [[a4,k0],[k1,b4]])py(y0b-.001,-1,u+.04,v-.04,Z3+.14,zt-.1,44,[0,0,1,1]);box(a4-.02,y0b-.02,zt-.04,b4+.02,c1,zt,36,BLACK);box(a4,c1-.02,zt,b4,c1,zt+.2,35,C(6));
   box(k1+.05,y0b+.08,zt-.001,b4-.05,c1-.08,zt+.002,35,C(14));rod([(k1+b4)/2,c1-.04,zt],[(k1+b4)/2,c1-.04,zt+.36],.012,59,null,6);rod([(k1+b4)/2,c1-.04,zt+.36],[(k1+b4)/2,c1-.2,zt+.36],.01,59,null,6);
   lathe(a4+.22,c1-.25,[[zt,0],[zt,.085],[zt+.2,.075],[zt+.22,.04],[zt+.22,0]],36,C(14),10);rod([a4+.3,c1-.25,zt+.05],[a4+.31,c1-.25,zt+.17],.012,36,C(14),4);
   for(const [i,k] of [[0,7],[1,12],[2,6]])lathe(a4+.45+i*.12,c1-.3,[[zt,0],[zt,.038],[zt+.095,.04],[zt+.095,.034],[zt+.01,.032]],36,C(k),10);
   box(a4+.85,c1-.5,zt,a4+1.25,c1-.2,zt+.015,35,C(9));for(let i=0;i<3;i++)rack(a4+1.05,c1-.43+i*.11,zt+.015,0);box(k0+.1,c1-.4,zt,k0+.45,c1-.15,zt+.12,35,C(4));
   r10Solid(a4,y0b,k0,c1,.95);r10Solid(k1,y0b,b4,c1,.95);r10Solid(k0,c1-.25,k1,c1,.95)}
  // a steel trolley of clean glassware by the store's door
  {const x=29.6,y=-10.1;for(const z of [Z3+.18,Z3+.82])box(x-.3,y-.4,z,x+.3,y+.4,z+.025,59);for(const [u,v] of [[-.28,-.38],[.28,-.38],[-.28,.38],[.28,.38]]){rod([x+u,y+v,Z3+.06],[x+u,y+v,Z3+.88],.011,59,null,4);ball([x+u,y+v,Z3+.035],.035,29,null,0,3,6)}
   for(let i=0;i<4;i++){beaker(x-.18+i*.12,y-.22,Z3+.845,.1,.04);flask(x-.18+i*.12,y+.15,Z3+.845)}for(let i=0;i<3;i++)beaker(x-.15+i*.15,y,Z3+.205,.14,.06);r10Solid(x-.32,y-.42,x+.32,y+.42,.95,.28)}
  // light: a fluorescent batten over the middle (cool), the desk lamp (above)
  {const x=31.5,y=-9.75;box(x-.62,y-.08,ZP-.08,x+.62,y+.08,ZP,35,C(6));box(x-.6,y-.06,ZP-.1,x+.6,y+.06,ZP-.08,64);lamp([x,y,ZP-.3],.24,[.92,.96,1]);glows.push({p:[x,y,ZP-.12],s:.4})}
  ROOM10_SH.push(...SH)}

 // ---------- the chemical store: limewashed, a bare bulb; slatted shelves of jars, boxes and carboys down its west wall; a mop and bucket ----------
 {const [a,c0,b,c1]=R10.S;pz(Z3,a,c0,b,c1,61);down(ZP,a,c0,b,c1,7);pwall('x',a,1,c0,c1,ZP);pwall('y',c0,1,a,b,ZP);pwall('y',c1,-1,a,b,ZP);pwall('x',b,-1,c0,c1,ZP,[[R10.altD[0],R10.altD[1],2.1,0],[R10.storeD[0],R10.storeD[1],2.1,0]]);
  lining('x',R10.S[2],x0,R10.altD[0],R10.altD[1],2.1);frameOn('x',b,-1,-8.9,.9,2.1);
  const u=c0+.2,v=c1-.2,d=.4;for(const y of [u,(u+v)/2,v])for(const x of [a+.02,a+d-.02])box(x-.02,y-.02,Z3,x+.02,y+.02,Z3+2.2,67,OAK);
  for(const [si,z] of [.1,.55,1.0,1.45,1.9].entries()){box(a,u,Z3+z,a+d,v,Z3+z+.02,67,OAK);
   const n=14;for(let i=0;i<n;i++){const y=u+.12+i*(v-u-.24)/(n-1),q=(i*7+si*3)%5;if(si===0){if(i%3===0)lathe(a+.2,y,[[Z3+z+.02,0],[Z3+z+.02,.12],[Z3+z+.3,.13],[Z3+z+.38,.05],[Z3+z+.44,.03],[Z3+z+.44,0]],36,C(i%2?14:10),10);continue}
    if(q<2)box(a+.06,y-.12,Z3+z+.02,a+.34,y+.12,Z3+z+.18+.06*q,35,C(4));else if(q===2)bottle(a+.25,y,Z3+z+.02,10,.2,(i+si*5)%32,2,.05);else lathe(a+.2,y,[[Z3+z+.02,0],[Z3+z+.02,.05],[Z3+z+.15,.05],[Z3+z+.16,.045],[Z3+z+.18,.045],[Z3+z+.18,0]],36,C(q===3?14:6),8)}}
  r10Solid(a,u-.05,a+d,v+.05,2.2);
  {const x=b-.18,y=-6.2;frust(x,y,Z3,Z3+.28,.13,.13,.15,.15,35,C(8));rod([x,y,Z3+.1],[x+.1,y+.3,Z3+1.3],.014,67,OAK,4);r10Solid(x-.16,y-.16,x+.16,y+.16,.4,.27)}
  for(const y of [-5.6,-8.0]){rod([(a+b)/2,y,ZP],[(a+b)/2,y,ZP-.45],.006,29,null,4);ball([(a+b)/2,y,ZP-.5],.04,64,null,0,4,8);glows.push({p:[(a+b)/2,y,ZP-.5],s:.22});lamp([(a+b)/2,y,ZP-.5],.12,[1,.78,.5])}}

 // ---------- the leaves: the prep door (oak, a wired-glass light, its sign), the store's door (oak, its sign), the store's back door into the prep room (painted) ----------
 const leafOf=(name,mk)=>{const keep=G.length;mk();R10LEAF[name]=G.splice(keep)};
 leafOf('prep',()=>{const a=R10.prepD[0]+.02,b=R10.prepD[1]-.02,y=-8.06,t=.022;box(a,y-t,Z3+.01,b,y+t,Z3+2.08,44,[0,0,1,1]);for(const s of [-1,1]){py(y+s*(t+.001),s,a+.25,b-.25,Z3+1.35,Z3+1.75,35,C(9));box(a+.24,y+s*t,Z3+1.34,b-.24,y+s*(t+.006),Z3+1.36,13);box(a+.24,y+s*t,Z3+1.74,b-.24,y+s*(t+.006),Z3+1.76,13)}
  panel('y',y+t,1,.002,(a+b)/2-.17,(a+b)/2+.17,Z3+1.06,Z3+1.24,8,T(A.r10prep));for(const s of [-1,1]){ball([a+.08,y+s*(t+.04),Z3+1.02],.028,5,null,0,4,8);box(a+.04,y+s*t,Z3+.96,a+.12,y+s*(t+.008),Z3+1.1,5)}});
 leafOf('store',()=>{const x=29.14,a=R10.storeD[0]+.02,b=R10.storeD[1]-.02,t=.022;box(x-t,a,Z3+.01,x+t,b,Z3+2.08,44,[0,0,1,1]);for(const s of [-1,1]){ball([x+s*(t+.04),a+.08,Z3+1.02],.028,5,null,0,4,8);box(x+s*t,a+.04,Z3+.96,x+s*(t+.008),a+.12,Z3+1.1,5)}});
 leafOf('alt',()=>{const x=29.14,a=R10.altD[0]+.02,b=R10.altD[1]-.02,t=.02;box(x-t,a,Z3+.01,x+t,b,Z3+2.08,35,CREAM);for(const s of [-1,1]){for(const [p,q] of [[.25,1.0],[1.15,1.95]])box(x+s*t,a+.1,Z3+p,x+s*(t+.008),b-.1,Z3+q,35,C(6));ball([x+s*(t+.04),b-.08,Z3+1.02],.026,5,null,0,4,8)}});
 // the nitrous bottle: blue, a 10 lb bottle with its valve and collar, standing in its strap (its own triangles)
 {const keep=G.length,x=R10.P[2]-.17,y=-10.55,h=.56;lathe(x,y,[[Z3,0],[Z3,.075],[Z3+h-.12,.075],[Z3+h-.05,.045],[Z3+h-.04,.02],[Z3+h,.02],[Z3+h,0]],36,C(12),12);lathe(x,y,[[Z3+h-.3,.0765],[Z3+h-.2,.0765]],8,T(A.r10n2o),12);
  box(x-.015,y-.015,Z3+h,x+.015,y+.015,Z3+h+.05,5);rod([x,y,Z3+h+.04],[x+.06,y,Z3+h+.04],.008,5,null,5);lathe(x,y,[[Z3+h+.05,.03],[Z3+h+.06,.03],[Z3+h+.06,0]],29,null,8);R10N2O.push(...G.splice(keep));
  box(R10.P[2]-.04,y-.12,Z3+.35,R10.P[2],y+.12,Z3+.42,59);for(let i=0;i<5;i++)box(x+.06,y-.09+i*.04,Z3+.37,x+.075,y-.06+i*.04,Z3+.40,59)}
 // the shell (floor, ceiling, walls) is drawn after everything standing in front of it, so what the benches hide is never shaded (early depth test)
 {const sh=G.splice(SHELL0,SHELL1-SHELL0);for(const v of sh)G.push(v)}
 globalThis.R10TRI=r10Tri();
 ROOM10_SEATS.push(...SEATS)}

// ---------- Room 10 for the rest of the game (../chemheist.js and director.js): its places, doors, hides and sight, in the wing's frame (metres, z up) ----------
// open(name,on): 'prep' (lab→prep, the key), 'store' (lab→store), 'alt' (store→prep). on true/false holds the door open/shut; null gives it back to itself, when an
// unlocked door swings open as he comes and shuts when he has gone (locked[name] false). take('n2o'|'key') hides that thing, put() puts it back.
const ROOM10=(()=>{const TOP=Z3+.92,R=R10,box4=r=>r.slice(0,4);
 const doors={prep:{hinge:[30.26,-8.06],openA:PI/2*.97,verts:R10LEAF.prep,at:[29.85,-8.06],box:[30.0,-9.15,30.52,-7.8]},store:{hinge:[29.14,-4.06],openA:-PI/2*.97,verts:R10LEAF.store,at:[29.14,-4.47],box:[28.08,-4.3,29.36,-3.82]},
  alt:{hinge:[29.14,-9.31],openA:PI/2*.97,verts:R10LEAF.alt,at:[29.14,-8.9],box:[28.08,-9.55,29.36,-9.07]}};
 for(const n in doors)Object.assign(doors[n],{leaf:null,a:0,to:0,force:null,walk:false,bx:null});
 const locked={prep:true,store:false,alt:true};
 const walk=(n,on)=>{const d=doors[n],w=R10DOORWAY[n];on=!!on;if(on===d.walk)return;d.walk=on;const i=AREAS.indexOf(w);if(on&&i<0)AREAS.push(w);if(!on&&i>=0)AREAS.splice(i,1);
   if(on){d.bx=[...d.box,Z3];BOXES.push(d.bx)}else if(d.bx){const j=BOXES.indexOf(d.bx);if(j>=0)BOXES.splice(j,1);d.bx=null}};
 const things={n2o:{at:[R.P[2]-.17,-10.55,Z3+.3],stand:[32.95,-10.58],verts:R10N2O,leaf:null,gone:false},key:{at:[32.93,R.y0+.04,Z3+1.34],stand:[32.35,-7.5],verts:R10KEY,leaf:null,gone:false}};
 const show=(k,on)=>{const t=things[k];if(!t)return;t.gone=!on;if(t.leaf){if(t.leaf.n0===undefined)t.leaf.n0=t.leaf.n;t.leaf.n=on?t.leaf.n0:0}};
 const seatIds={'31.25,-1.23':'eli','31.9,-1.23':'theo','32.55,-1.23':'hugo','31.25,-3.63':'ashby','31.9,-3.63':'paige','32.55,-3.63':'wes'};          // the back bench is the one by the corridor wall; all six face the board
 const seats=ROOM10_SEATS.map(([x,y,h],i)=>{const id=seatIds[x.toFixed(2).replace(/0$/,'')+','+y.toFixed(2)]||'s'+i;return Object.assign([x,y,h,id],{id,x,y,h})});
 const pt=(x,y,h)=>({x,y,h});
 const O={z:Z3,rect:[R.x0,R.y0,R.x1,R.y1],lab:[R.x0,R.y0,R.x1,R.y1],door:{x:30.3,y:.34},
  prep:R.P.slice(),store:R.S.slice(),
  prepDoor:{x:29.85,y:-8.06},storeDoor:{x:29.14,y:-4.47},altDoor:{x:29.14,y:-8.9},doors,locked,
  open(n,on){const d=doors[n];if(!d)return;d.force=on===null||on===undefined?null:on?1:0;if(!d.leaf){d.a=d.to=d.force??0;walk(n,d.a>.55)}},
  isOpen:n=>!!(doors[n]&&doors[n].walk),walk,
  // where Thackeray stands: at the board writing (facing it), lecturing behind the demonstration bench, at his desk (the chair faces the window), in the prep room
  board:pt(31.65,-7.45,PI),front:pt(31.05,-6.95,0),demo:pt(31.05,-6.95,0),desk:{...pt(32.62,-7.6,PI/2),key:things.key.at,sheet:[33.21,-7.72,Z3+.78],stand:[32.35,-7.5]},
  thackeray:{board:[31.65,-7.45,PI],demo:[31.05,-6.95,0],desk:[32.62,-7.6,PI/2],prep:[31.5,-9.7,PI],door:[30.3,-.8,PI]},
  // his walk: up the west aisle, along between the benches, round the back, and down again
  // the lanes: behind the front bench's places y -3.05, behind the back bench's y -.83, in front of the front bench y -5.35
  aisles:[[30.4,-6.6],[30.4,-5.35],[30.4,-3.05],[30.4,-.83]],lanes:{front:-5.35,between:-3.05,back:-.83},
  seats,benches:[[30.85,-4.75,33.8,-3.75,TOP],[30.85,-2.35,33.8,-1.35,TOP],[30.85,-6.6,32.65,-5.95,TOP]],
  knock:[{at:[30.97,-4.65,TOP]},{at:[30.97,-3.85,TOP]},{at:[30.97,-2.25,TOP]},{at:[30.97,-1.45,TOP]}],
  hides:[{id:'fume',name:'beside the fume cupboard',rect:[29.45,-4.75,29.95,-4.15],reveal:1.0},{id:'demo',name:'under the demonstration bench',rect:[31.55,-7.05,31.95,-6.72],reveal:.9},
   {id:'prep-bench',name:'under the prep bench',rect:[31.5,-9.05,31.9,-8.6],reveal:.9},{id:'store',name:'the far end of the store',rect:[27.82,-9.28,28.76,-8.4],reveal:1.2}],
  shelves:[...ROOM10_SH,{id:'donot',at:[33.25,-8.64,Z3+1.0],stand:[32.66,-9.28],label:'DO NOT / DO.'},{id:'n2o',at:things.n2o.at,stand:things.n2o.stand,label:'Nitrous oxide, 10 lb'}],
  cupboard:{at:[33.25,-8.64,Z3+1.0],stand:[32.66,-9.28]},ledger:{at:[33.21,-7.72,Z3+.78],stand:[32.35,-7.5],what:'Monday\u2019s quiz, the key (on his desk)'},stock:{at:[33.45,-9.6,Z3+.78],stand:[32.65,-9.6],what:'the stock ledger (prep room)'},n2o:things.n2o,key:things.key,
  take:k=>show(k,false),put:k=>show(k,true),
  areas:[...R10AREAS,...Object.values(R10DOORWAY)],doorways:R10DOORWAY,sight:[box4([R.x0,R.y0,R.x1,R.y1]),R.P.slice(),R.S.slice(),[R.door[0],R.y1-.1,R.door[1],BY+.1]],sightBoxes:R10SIGHT,
  lights:[{rect:[R.x0,R.y0,R.x1,R.y1],level:.85},{rect:R.P.slice(),level:.6},{rect:R.S.slice(),level:.3}],
  // the director's step (director.js): swing each door toward where it should be, and let him walk through once it stands open
  step(dt,p,sound){for(const n in doors){const d=doors[n],r=Math.hypot(p.x-d.at[0],p.y-d.at[1]),low=Math.abs(p.z-Z3)<.6;let to=d.to;
    if(d.force!==null)to=d.force;else if(locked[n])to=0;else if(low&&r<1.8)to=1;else if(r>2.6||!low)to=0;
    if(to!==d.to){d.to=to;sound&&sound(n,to)}if(d.a!==d.to){d.a=Math.max(0,Math.min(1,d.a+Math.sign(d.to-d.a)*dt/.7));if(d.leaf)d.leaf.a=d.a*d.a*(3-2*d.a)}walk(n,d.a>.55)}}};
 return O})();
if(typeof window!=='undefined')window.ROOM10=ROOM10;
// he stands on the third floor in all three rooms (the library's floors are under them: floorZ takes the nearest)
function r10Floors(x,y,o){const L=x>R10.x0-.15&&x<R10.x1&&y>R10.P[3]&&y<R10.y1+.02,P=x>R10.S[2]&&x<R10.P[2]&&y>R10.P[1]&&y<R10.y0,S=x>R10.S[0]&&x<R10.x0&&y>R10.S[1]&&y<R10.S[3];
 if((L||P||S)&&!o.includes(Z3))o.push(Z3);return o}
// the camera in the three rooms and their doorways: the air of the room, not within a wall, the tall furniture, or a bench below its top. null: not here
function r10Cam(x,y,z){if(z<Z3-.1||z>ZC+.1)return null;const IN=(r,m)=>x>r[0]+m&&x<r[2]-m&&y>r[1]+m&&y<r[3]-m,lab=[R10.x0,R10.y0,R10.x1,R10.y1];let top=0,room=null;
 if(IN(lab,0)){top=ZC;room=lab}else if(IN(R10.P,0)){top=ZP;room=R10.P}else if(IN(R10.S,0)){top=ZP;room=R10.S}
 else{if(x>R10.door[0]+.25&&x<R10.door[1]-.25&&y>=R10.y1&&y<BY+.4)return z>Z3+.25&&z<Z3+2.0;
  const D=ROOM10.doors;if(y>R10.P[3]-.01&&y<R10.y0+.01&&x>R10.prepD[0]+.1&&x<R10.prepD[1]-.1)return D.prep.walk&&z>Z3+.25&&z<Z3+1.95;
  if(x>R10.S[2]-.01&&x<R10.x0+.01){if(y>R10.storeD[0]+.1&&y<R10.storeD[1]-.1)return D.store.walk&&z>Z3+.25&&z<Z3+1.95;if(y>R10.altD[0]+.1&&y<R10.altD[1]-.1)return D.alt.walk&&z>Z3+.25&&z<Z3+1.95}
  return null}
 if(!IN(room,.2)||z<Z3+.25||z>top-.3)return false;
 for(const b of R10SIGHT)if(x>b[0]-.08&&x<b[2]+.08&&y>b[1]-.08&&y<b[3]+.08&&z<Z3+b[4]+.12)return false;
 return true}
// his chair at the desk (the props' school chair, pushed in under the desk's kneehole); a potted plant in the prep room's window
function r10Props(props){if(!props||!props.index)return;if(props.index.school_chair){props.put('school_chair',32.95,-7.62,Z3,PI/2,{s:.95});BOXES.push([32.42,-8.1,33.0,-7.14,Z3]);R10SIGHT.push([32.62,-7.9,33.0,-7.34,1.0])}
 if(props.index.plant_leafy)props.put('plant_leafy',29.55,-11.0,Z3,.6,{s:.6})}
