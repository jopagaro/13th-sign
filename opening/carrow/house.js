// ---------- Carrow House: what makes North Hall's rooms another house (../blacktie.js turns it on with ENV.house('Carrow House')) ----------
// patch.py puts this text into the hall's own scene, after the ground floor (lobby.js) and before the hall's buffers are made, so it can use the hall's pieces.
// Three kinds of change, all switched by one number, CARROW (0 North Hall, 1 Carrow House), which nothing but ENV.house sets:
//  - colour: the hall's shader paints the same walls, wood, doors, curtains and rugs in Carrow's own colours (CARROW_GLSL, below);
//  - furniture of the hall's own pack (props): Carrow's pieces are put 100 m up and come down only in Carrow, and some of North Hall's go away there (carrowVS);
//  - pieces made here (CARROW_G): a trophy case, the house crest, rowing oars, the captains' board, crew photographs, a glass over the fire. ../blacktie.js
//    hangs them in the hall as one leaf that it shows only in Carrow. Their pictures are painted into the hall's decor sheet by carrowArt, in Carrow only.
let CARROW=0;
const CARROW_UP=100,CARROW_ART={board:[1028,1028,2044,1360],blade:[1028,1376,1532,1528],ph1:[1548,1376,1788,1528],ph2:[1804,1376,2044,1528],team:[1028,1540,1532,1780],crest:[1540,1540,2044,2044]},
 carrowUV=n=>CARROW_ART[n].map(v=>v/2048);
// ---------- North Hall's pieces that Carrow has not got: name and where it stands (each is found among the placed pieces, with whatever stands on it) ----------
const CARROW_OFF=[['trunk',CX0+.42,-7.95],['pic_B-21',CX0,-7.6],['pic_B-22',CX0,-8.3],['pic_B-18',CX1,-10.95],
 ...[['A-01',1.28],['A-07',2.36],['A-03',3.42],['A-05',4.43],['A-02',5.52],['A-06',6.62],['A-08',7.63],['A-15',8.62],['A-16',9.6]].map(([id,y])=>['pic_'+id,HW,y]),
 ['pic_D-01',6.62,25],['hutch',HW-.40,38.45],
 // North Hall's moon, tarot and flower prints and the memento mori over the console: Carrow hangs its old men there instead (CARROW_PORT)
 ['pic_D-04',HW,12.25],['pic_D-05',HW,13.75],['pic_D-07',HW,16.25],['pic_D-08',HW,17.75],['pic_D-20',HW,33.75],['pic_D-21',HW,35.25],['pic_E-02',-HW,25],
 // the Yosemite photographs and the Magdalen print on the left wall: the hunt hangs there (CARROW_PRINTS); the bronze on the console and the lion on the common
 // room's stand make room for the tray of drinks and the gramophone
 ['pic_B-21',-HW,12.68],['pic_B-22',-HW,15.35],['pic_D-15',-HW,20.9],['bust',-HW+.36,24.5],['lion_bust',2.24,LY1-.4]];
// ---------- Carrow's own pieces from the pack ----------
const carrowPut=(n,x,y,z,h,q={})=>props.put(n,x,y,z+CARROW_UP,h,{solid:false,shadow:false,...q});
// at the far end, where North Hall has its china cabinet: a chest of drawers with a clock and books on it (and the reading lamp, below)
{const c=carrowPut('commode',HW-.31,38.45,0,-PI/2);props.on(c,'obj_G-04',0,-.06,0,{solid:false,shadow:false});props.on(c,'books',-.36,-.05,.1,{solid:false,shadow:false,s:.8})}
// the cups in the trophy case (the case itself is made below): the big two-handled cup in the middle, two more upstairs
const CASE={y:-7.95,w:1.42,d:.42,x:CX0},caseZ=z=>FL+z;
carrowPut('obj_G-12',CX0+.2,CASE.y,caseZ(.92),PI/2,{s:.95});carrowPut('obj_G-11',CX0+.2,CASE.y-.36,caseZ(1.56),PI/2,{s:.95});carrowPut('obj_G-13',CX0+.2,CASE.y+.38,caseZ(1.56),PI/2+.3);
carrowPut('brass_urn',CX0+.2,CASE.y+.05,caseZ(1.56),0,{s:1.1});carrowPut('horse_figurine',CX0+.22,CASE.y+.5,caseZ(.92),PI/2-.5,{s:.95});
// ---------- the old Carrow men: oil portraits in gilt down the corridor, each under its own brass picture light (the pack's nine sitters; in North Hall they are the
// headmasters by the stairs, which Carrow has not got). [picture, wall x, facing, along y, height of its middle, floor z]
const CARROW_PORT=[['A-01',HW,-PI/2,12.25,1.74],['A-07',HW,-PI/2,13.75,1.74],['A-03',HW,-PI/2,16.25,1.74],['A-08',HW,-PI/2,17.75,1.74],['A-15',HW,-PI/2,33.75,1.74],['A-16',HW,-PI/2,35.25,1.74],
 ['A-06',-HW,PI/2,25,1.86],['A-05',CX1,-PI/2,-6.7,1.74,FL],['A-02',6.62,-PI/2,25,2.2]].map(([id,x,h,y,z,f=0])=>{const p=carrowPut('pic_'+id,x,y,f+z,h);
  return {x,y,dir:h<0?-1:1,top:p.hi[2]-CARROW_UP,w:abs(p.hi[1]-p.lo[1]),low:f!==0,lamp:!(x===HW&&abs(y-13)<1.1||x===HW&&abs(y-17)<1.1||x===HW&&abs(y-34.5)<1.1),cord:x!==6.62}});
// Fox Hunting, Nos. 1 to 3 (Henry Alken's set; the pack's C-06..C-08) down the left wall, each a hair off true on its two cords from the picture rail
const CARROW_PRINTS=[['C-06',12.68,.012],['C-07',15.35,-.009],['C-08',21.2,.015]].map(([id,y,r])=>{const p=carrowPut('pic_'+id,-HW,y,1.8,PI/2,{roll:r});
  return {x:-HW,y,dir:1,top:p.hi[2]-CARROW_UP,w:abs(p.hi[1]-p.lo[1])}});
// brass picture lights over the big landscapes North Hall already hangs (Merced River, Twilight in the Wilderness, Nevada Falls): found where they hang
const CARROW_BIG=[['pic_B-01',-HW,8.62],['pic_B-06',-HW,30.12],['pic_B-02',HW,30.72]].map(([n,x,y])=>{const p=props.placed.find(q=>q.name===n&&q.z<50&&abs(q.y-y)<.3);
  return p&&{x,y,dir:x>0?-1:1,top:p.hi[2],w:abs(p.hi[1]-p.lo[1]),lamp:true,big:true}}).filter(Boolean);
const CARROW_LIT=[...CARROW_PORT,...CARROW_BIG];

// ---------- the pieces made here, into CARROW_G ----------
const CARROW_G=[];
into(CARROW_G,()=>{
 const oW=(ax,pos,dir,c)=>onWall(ax,pos,dir,c),U=carrowUV,ow=(ax,pos,dir,c,d,z)=>out(ax,pos,dir,c,d,z);
 // a picture panel on a wall, d out from it
 const pic=(ax,pos,dir,d,c,z,w,h,m,uv)=>panel(ax,pos,dir,d,c-w/2,c+w/2,z-h/2,z+h/2,m,uv);
 // a crew photograph: black frame, white mount, the print
 const photo=(ax,pos,dir,c,z,w,h,uv)=>{const B=oW(ax,pos,dir,c);for(const t of [-1,1]){B(0,.028,t*(w/2+.035),t*(w/2+.085),z-h/2-.085,z+h/2+.085,29);B(0,.028,-w/2-.085,w/2+.085,z+t*(h/2+.035),z+t*(h/2+.085),29)}
  pic(ax,pos,dir,.012,c,z,w+.07,h+.07,16);pic(ax,pos,dir,.016,c,z,w,h,8,uv)};
 // a board with gold letters, or the crest, in an oak frame
 const board=(ax,pos,dir,c,z,w,h,uv,f=.06)=>{const B=oW(ax,pos,dir,c);B(0,.03,-w/2,w/2,z-h/2,z+h/2,13);pic(ax,pos,dir,.031,c,z,w,h,8,uv);
  for(const t of [-1,1]){B(0,.055,t*w/2,t*(w/2+f),z-h/2-f,z+h/2+f,13);B(0,.055,-w/2-f,w/2+f,z+t*h/2,z+t*(h/2+f),13);B(.0,.045,t*(w/2-.012),t*w/2,z-h/2,z+h/2,5);B(0,.045,-w/2,w/2,z+t*(h/2-.012),z+t*h/2,5)}};
 // a racing oar hung flat on a wall on two brass hooks: handle at a0, blade tip at a1, the blade in the house colours
 const oar=(ax,pos,dir,a0,a1,z)=>{const L=abs(a1-a0),P=(s,d=.075,dz=0)=>ow(ax,pos,dir,a0+(a1-a0)*s/L,d,z+dz),nb=L-.56;
  tube([P(-.01),P(.32)],[.012,.0175],29,10);tube([P(.32),P(nb)],.019,16,10);
  tube([P(.98),P(1.12)],.026,16,12);tube([P(1.12),P(1.22)],.03,29,12);
  // the blade: a tulip widening to the tip, a little spooned
  sheet(16,6,(u,v)=>{const s=nb+u*.56,w=.045+.165*Math.pow(min(1,u*1.15),.75)*(1-.55*Math.pow(max(0,u-.88)/.12,2)),q=(v-.5)*w;return P(s,.075+.012*(1-Math.pow(2*v-1,2)),q+.02*u*u)},8,(u,v)=>{const r=U('blade'),f=(a1<a0)===(dir<0)?u:1-u;return [r[0]+(r[2]-r[0])*f,r[3]+(r[1]-r[3])*v]});   // the letters read left to right from the corridor
  for(const s of [L*.22,L*.68]){const B=oW(ax,pos,dir,a0+(a1-a0)*s/L);B(0,.112,-.012,.012,z-.042,z-.022,5);B(.098,.112,-.012,.012,z-.042,z+.006,5)}};

 // --- the ground floor: the trophy case where North Hall keeps a trunk, the crest by the front doors ---
 {const x=CASE.x,y0=CASE.y-CASE.w/2,y1=CASE.y+CASE.w/2,D=CASE.d,Z=caseZ;
  box(x,y0,Z(0),x+D,y1,Z(.1),13);box(x,y0+.01,Z(.1),x+D-.02,y1-.01,Z(.84),13);box(x,y0-.02,Z(.84),x+D+.02,y1+.02,Z(.9),13);
  // two cupboard doors with raised panels and brass knobs
  for(const s of [-1,1]){const c=CASE.y+s*CASE.w/4;box(x+D-.02,c-.3,Z(.16),x+D-.005,c+.3,Z(.78),13);box(x+D-.005,c-.24,Z(.22),x+D+.006,c+.24,Z(.72),13);lathe([[.001,0],[.014,.004],[.016,.014],[.008,.022],[.001,.026]],(p,q,g)=>[x+D+.006+g,CASE.y+s*.05+p,Z(.5)+q],5,10)}
  box(x+D-.022,CASE.y-.004,Z(.14),x+D-.002,CASE.y+.004,Z(.8),29);
  // the glazed case: sides, a red velvet back, one shelf, top and cornice, the glazing bars
  for(const [a,b] of [[y0,y0+.045],[y1-.045,y1]])box(x,a,Z(.9),x+D-.03,b,Z(1.98),13);px(x+.012,1,y0,y1,Z(.9),Z(1.98),20);
  box(x,y0+.045,Z(1.52),x+D-.06,y1-.045,Z(1.545),13);box(x,y0-.02,Z(1.98),x+D,y1+.02,Z(2.07),13);box(x,y0-.045,Z(2.07),x+D+.03,y1+.045,Z(2.1),13);box(x,y0-.06,Z(2.1),x+D+.045,y1+.06,Z(2.125),13);
  for(const [a,b] of [[y0,y0+.05],[CASE.y-.016,CASE.y+.016],[y1-.05,y1]])box(x+D-.05,a,Z(.9),x+D-.03,b,Z(1.98),13);for(const [a,b] of [[.9,.95],[1.93,1.98]])box(x+D-.05,y0,Z(a),x+D-.03,y1,Z(b),13);
  // small cups of our own between the pack's, and two shields on the back
  const cup=(y,z,s,shape)=>lathe(shape.map(([r,h])=>[r*s,h*s]),(p,q,h)=>[x+.2+p,y+q,Z(z)+h],5,16);
  const goblet=[[.001,0],[.05,0],[.05,.012],[.016,.03],[.012,.09],[.022,.1],[.06,.14],[.068,.2],[.058,.205],[.001,.19]];
  cup(CASE.y-.55,.92,1,goblet);cup(CASE.y-.35,.92,.75,goblet);cup(CASE.y+.31,.92,.8,[[.001,0],[.04,0],[.04,.015],[.014,.04],[.014,.07],[.05,.09],[.058,.16],[.05,.17],[.001,.16]]);cup(CASE.y+.55,1.56,.7,goblet);cup(CASE.y-.58,1.56,.62,goblet);
  for(const c of [CASE.y-.4,CASE.y+.42]){box(x+.012,c-.08,Z(1.2),x+.03,c+.08,Z(1.4),13);lathe([[.001,0],[.05,0],[.05,.004],[.001,.006]],(p,q,h)=>[x+.03+h,c+p,Z(1.3)+q],5,16)}}
 board('x',CX1,-1,-10.95,FL+1.86,.92,.92,U('crest'),.07);
 // --- the second floor: the near end of the corridor, two oars over the captains' board and three crews; two more crews by Room 4 ---
 board('x',HW,-1,2.7,1.6,2.86,.93,U('board'));
 oar('x',HW,-1,4.75,.75,2.3);oar('x',HW,-1,5.95,9.95,2.3);
 photo('x',HW,-1,6.65,1.72,.48,.31,U('ph1'));photo('x',HW,-1,7.95,1.72,.66,.31,U('team'));photo('x',HW,-1,9.25,1.72,.48,.31,U('ph2'));
 photo('x',-HW,1,33.75,1.72,.46,.30,U('ph2'));photo('x',-HW,1,35.25,1.72,.46,.30,U('ph1'));
 // --- the common room: the crews stacked where North Hall hung hunting prints ---
 photo('y',LY1,-1,2.75,2.3,.6,.38,U('ph1'));photo('y',LY1,-1,2.75,1.84,.8,.39,U('team'));photo('y',LY1,-1,2.75,1.38,.6,.38,U('ph2'));
 // --- a brass picture light over each old Carrow man: a plate on the frame's top rail, two swan-neck arms, a long hood with the warm slit of the bulb under it ---
 for(const P_ of CARROW_LIT){const {x:pos,dir,y:c,top}=P_,w=P_.big?min(.95,P_.w*.6):min(.62,P_.w*.8),z=top+.08,B=oW('x',pos,dir,c),Q=(d,t,zz)=>ow('x',pos,dir,c+t,d,zz),X=d=>pos+dir*d;
  B(0,.014,-.05,.05,z-.075,z+.005,5);
  for(const t of [-w*.3,w*.3])tube([Q(.012,t,z-.03),Q(.05,t,z-.005),Q(.1,t,z+.03),Q(.15,t,z+.045),Q(.17,t,z+.04)],.0065,5,6);
  sheet(12,1,(u,v)=>{const q=-.25*PI+u*1.5*PI;return [X(.175+.034*cos(q)),c-w/2+w*v,z+.04+.03*sin(q)]},5);       // the hood, open underneath
  for(const s of [-1,1])lathe([[.001,0],[.036,0],[.036,.006],[.001,.006]],(a,b,h)=>[X(.175)+a,c+s*(w/2+h)-(s>0?0:0),z+.04+b],5,12);
  pz(z+.022,X(.152),c-w/2+.01,X(.198),c+w/2-.01,6)}
 // --- a green-shaded brass reading lamp on the chest of drawers at the far end, as in a club library ---
 {const x=HW-.31,y=38.45+.38,z0=1.215;lathe([[.001,0],[.075,0],[.08,.012],[.07,.022],[.03,.03],[.014,.045],[.012,.3],[.02,.31],[.02,.33],[.001,.33]],up(x,y,z0),5,16);
  tube([[x,y,z0+.32],[x-.03,y,z0+.36],[x-.1,y,z0+.37]],.008,5,6);sheet(16,1,(u,v)=>{const q=u*PI*2,r=.13-.04*v;return [x-.12+r*cos(q)*.65,y+r*sin(q)*1.25,z0+.33+.06*v]},61)}
 // --- every picture Carrow hangs hangs from the picture rail: two cords from the frame's top to brass hooks on the rail (the founder over the fire hangs on a hook) ---
 for(const P_ of [...CARROW_PORT.filter(q=>q.cord),...CARROW_PRINTS]){const {x:pos,dir,y:c,top}=P_,rail=(P_.low?FL:0)+2.645;
  for(const t of [-1,1]){const q=t*P_.w*.36;tube([ow('x',pos,dir,c+q,.014,top-.05),ow('x',pos,dir,c+q*.55,.028,rail-.01)],.0032,36,5);
   lathe([[.001,.012],[.012,.006],[.013,-.004],[.001,-.008]],(k,b,g)=>{const S=ow('x',pos,dir,c+q*.55+k,.05+g,rail+b);return S},5,8)}}
 // --- the window seats: their fronts in buttoned green hide, a row of brass studs along the top and the foot ---
 for(const c of BAYS){const x=-HW+.016;px(x,1,c-.87,c+.87,.11,.335,67);
  for(const z of [.325,.115])for(let y=c-.85;y<=c+.851;y+=.042)lathe([[.001,.0065],[.006,.0052],[.0072,.002],[.0074,0]],(a,b,h)=>[x+h,y+a,z+b],5,6)}
 // --- the console in the corridor: a silver tray with a decanter of whisky and two cut tumblers where North Hall keeps a bronze ---
 {const con=props.placed.find(q=>q.name==='console'&&q.z<50),zt=con?con.hi[2]:.95,x=-HW+.38,y=24.42;
  box(x-.13,y-.2,zt,x+.13,y+.2,zt+.008,64);for(const [a,b,c_,d] of [[-.13,-.2,.13,-.19],[-.13,.19,.13,.2],[-.13,-.2,-.12,.2],[.12,-.2,.13,.2]])box(x+a,y+b,zt+.008,x+c_,y+d,zt+.024,64);
  // the spirit shows through the cut body (drawn as the body), the glass above it
  lathe([[.001,0],[.046,0],[.052,.01],[.054,.05],[.0535,.105],[.001,.105]],up(x-.03,y-.07,zt+.008),63,8);
  lathe([[.0535,.105],[.052,.12],[.044,.15],[.02,.17],[.016,.2],[.019,.215],[.016,.22],[.001,.22]],up(x-.03,y-.07,zt+.008),62,8);
  lathe([[.001,0],[.016,0],[.024,.015],[.026,.03],[.02,.045],[.001,.05]],up(x-.03,y-.07,zt+.226),62,10);          // its stopper
  for(const [dx,dy,f] of [[.06,.06,.4],[.05,.14,.15]]){const hl=.012+.07*f;lathe([[.001,0],[.031,0],[.033,.012]],up(x+dx,y+dy,zt+.008),62,8);lathe([[.033,.012],[.0335,hl],[.001,hl]],up(x+dx,y+dy,zt+.008),63,12);
   lathe([[.0335,hl],[.036,.088],[.033,.09],[.031,.075]],up(x+dx,y+dy,zt+.008),62,8)}}
 // --- the common room: a game half played (three men already taken, by the board), a cut-glass ashtray, the evening paper folded on the table ---
 {const T=props.placed.find(q=>q.name==='coffee_table'&&q.z<50),zt=T?T.hi[2]-.005:.395,pawn=[[.001,0],[.013,0],[.013,.005],[.009,.009],[.0055,.024],[.0095,.028],[.0045,.032],[.0075,.038],[.001,.045]];
  lathe(pawn,up(3.98,24.66,zt),68,10);lathe(pawn,up(3.96,24.74,zt),68,10);lathe([[.001,0],[.015,0],[.015,.006],[.01,.01],[.007,.03],[.012,.036],[.012,.052],[.008,.058],[.001,.06]],up(4.74,25.38,zt),29,10);
  lathe([[.001,0],[.05,0],[.062,.006],[.066,.026],[.056,.03],[.05,.012],[.001,.012]],up(4.7,24.66,zt),62,8);box(4.66,24.655,zt+.024,4.74,24.665,zt+.03,35);
  const nx=3.92,ny=25.12,a=.34,cs=cos(a),sn=sin(a),P=(u,v,dz)=>[nx+cs*u*.3-sn*v*.22,ny+sn*u*.3+cs*v*.22,zt+dz];
  sheet(6,3,(u,v)=>P(u,v,.006+.007*Math.sin(u*PI)*(1-.6*v)),8,(u,v)=>[u*.25,v*.25*.73])}
 // the morning's paper, read and left on the window seat by Room 4
 {const nx=-2.08,ny=17.42,zt=.462,a=-.5,cs=cos(a),sn=sin(a),P=(u,v,dz)=>[nx+cs*u*.22-sn*v*.3,ny+sn*u*.22+cs*v*.3,zt+dz];sheet(5,4,(u,v)=>P(u,v,.008*Math.sin(v*PI)),8,(u,v)=>[.25+u*.25,v*.25])}
 // --- a wind-up gramophone where North Hall's stand has the lion: oak case, the black disc, a brass horn turned to the room ---
 {const st=props.placed.find(q=>q.name==='plant_stand'&&q.z<50&&abs(q.x-2.24)<.2&&abs(q.y-(LY1-.4))<.2),x=2.24,y=LY1-.4,z=st?st.hi[2]:.76;
  box(x-.16,y-.16,z,x+.16,y+.16,z+.12,13);box(x-.165,y-.165,z+.12,x+.165,y+.165,z+.135,13);lathe([[.001,0],[.13,0],[.13,.004],[.001,.006]],up(x,y,z+.135),29,24);
  lathe([[.001,0],[.02,0],[.02,.008],[.001,.01]],up(x,y,z+.139),20,8);tube([[x+.13,y+.1,z+.14],[x+.13,y+.1,z+.17],[x+.07,y+.04,z+.165],[x+.035,y+.01,z+.148]],.006,5,6);
  box(x+.165,y-.01,z+.05,x+.2,y+.01,z+.07,5);tube([[x+.2,y,z+.06],[x+.2,y+.05,z+.06]],.005,13,6);
  tube([[x+.1,y+.12,z+.135],[x+.1,y+.12,z+.2],[x+.08,y+.06,z+.33],[x+.04,y-.06,z+.43],[x,y-.2,z+.5],[x-.02,y-.33,z+.54]],[.011,.013,.024,.05,.095,.15],5,18)}
 // --- the brass inkwell and its pen on the chest of drawers between the cups ---
 {const x=4.38,y=LY1-.5,z=1.215;box(x-.11,y-.07,z,x+.11,y+.07,z+.012,5);lathe([[.001,0],[.032,0],[.034,.03],[.02,.045],[.012,.05],[.001,.052]],up(x-.04,y,z+.012),62,10);
  lathe([[.001,0],[.016,0],[.016,.012],[.001,.014]],up(x-.04,y,z+.05),5,10);tube([[x+.03,y-.04,z+.022],[x+.09,y+.03,z+.018]],.0045,29,6)}
 // --- a wooden racquet left against the wall by Fitz's door, its head in the press ---
 {const x0=-HW+.04,y=33.32,B=[x0+.1,y,.02],T=[x0+.012,y,.68],ax=norm(sub(T,B)),L=hypot(...sub(T,B)),at=s_=>B.map((v,i)=>v+ax[i]*s_),hc=at(L-.17),
   rim=[];for(let i=0;i<=24;i++){const q=i/24*2*PI;rim.push(hc.map((v,k)=>v+ax[k]*.165*cos(q)+(k===1?.118*sin(q):0)))}
  tube(rim,.009,65,6);tube([at(0),at(.3)],[.016,.014],29,8);tube([at(.3),at(L-.335)],.011,65,8);for(const t of [-1,1])tube([at(L-.43),hc.map((v,k)=>v+ax[k]*-.15+(k===1?t*.06:0))],.007,65,6);
  for(let i=-4;i<=4;i++){const d=i*.025,e=.118*Math.sqrt(max(0,1-(d/.165)**2)),f=.165*Math.sqrt(max(0,1-((i*.023)/.118)**2));tube([hc.map((v,k)=>v+ax[k]*d+(k===1?-e:0)),hc.map((v,k)=>v+ax[k]*d+(k===1?e:0))],.0015,66,3);
   tube([hc.map((v,k)=>v-ax[k]*f+(k===1?i*.023:0)),hc.map((v,k)=>v+ax[k]*f+(k===1?i*.023:0))],.0015,66,3)}
  // the press: a trapezoid of laminated wood clamped over the head with four brass wing nuts
  for(const d of [-.012,.012]){const o=[d,0,0],Q=(s_,t)=>at(s_).map((v,k)=>v+o[k]+(k===1?t:0));tube([Q(L-.36,-.06),Q(L-.36,.06),Q(L+.005,.13),Q(L+.005,-.13),Q(L-.36,-.06)],.008,13,4)}}
});
ENV.carrowGeo=CARROW_G;

// ---------- Carrow's light: pools of it, and dark between. The ceiling lanterns are turned well down; the wall lights, the table lamps and a picture light over every
// portrait carry the house. Carrow's own lamps are made here (dark in North Hall); ENV.house sets every lamp's strength for the house (carrowLight) ----------
const CARROW_LAMP=[],CARROW_GLOW=[],CAMB=.56;
const carrowLamp=(p,i,c=WARM,upstairs=1)=>{if(lamps.length>=NL){console.warn('carrow: no lamp left for',p);return}lamp(p,0,c);const l=lamps[lamps.length-1];if(upstairs)l.up=1;CARROW_LAMP.push([l,0,i])};
for(const l of lamps){const [x,y,z]=l.p;let k=1;
 if(abs(x)<.01&&abs(z-(HT-.92))<.02)k=.38;                                                              // the corridor's lanterns
 else if(abs(x+4)<.01&&abs(y-4.6)<.01&&abs(z-(HT-.78))<.02)k=.62;                                       // the landing's, less so: the way past Ashby must read
 else if(abs(x-4.35)<.01&&abs(y-25)<.01)k=.55;                                                          // the common room's chandelier
 if(k!==1)CARROW_LAMP.push([l,l.i,l.i*k])}
for(const g of glows)if(abs(g.p[0])<.01&&abs(g.p[2]-(HT-.64))<.02||abs(g.p[0]-4.35)<.01&&abs(g.p[1]-25)<.01&&g.r>.9)CARROW_GLOW.push([g,g.c,g.c.map(v=>v*.45)]);
for(const P_ of CARROW_LIT){const L=out('x',P_.x,P_.dir,P_.y,.34,P_.top-.06);if(P_.lamp)carrowLamp(L,P_.big?.5:.42,WARM,!P_.low);glows.push({p:out('x',P_.x,P_.dir,P_.y,.17,P_.top+.1),r:.22,c:[0,0,0]});CARROW_GLOW.push([glows[glows.length-1],[0,0,0],[.55,.4,.23]])}
carrowLamp([HW-.5,38.83,1.5],.8,[1,.8,.5]);
ENV.carrowNL=()=>[lamps.length,NL,CARROW_LAMP.length];
function carrowLight(){for(const [l,n,c] of CARROW_LAMP)l.i=CARROW?c:n;for(const [g,n,c] of CARROW_GLOW)g.c=CARROW?c:n}
// ---------- the leather: in Carrow the common room's chesterfields and armchairs are deep green hide (they are oxblood and cream in North Hall). The props' colour code
// (carrowFS) turns red or pale cloth inside these boxes green; everything the props draw gets Carrow's lower fill light ----------
const CARROW_LEATHER=props.placed.filter(p=>p.z<50&&/^(sofa|armchair|green_chair)$/.test(p.name)).map(p=>[p.lo.map(v=>v-.02),p.hi.map(v=>v+.02)]);
function carrowFS(f){const at='float gloss=m.r,metal=m.g,glow=m.b*3.;';if(!f.includes(at))return f;const N=max(1,CARROW_LEATHER.length),L=CARROW_LEATHER.length?CARROW_LEATHER:[[[0,0,-99],[0,0,-99]]],f3=p=>'vec3('+p.map(v=>v.toFixed(3)).join(',')+')';
 return f.replace('out vec4 frag;','out vec4 frag;uniform float carrow;\nconst vec3 LB0['+N+']=vec3['+N+']('+L.map(b=>f3(b[0])).join(',')+'),LB1['+N+']=vec3['+N+']('+L.map(b=>f3(b[1])).join(',')+');')
  .replace(at,at+`if(carrow>.5&&metal<.5){bool lea=false;for(int i=0;i<${N};i++)if(all(greaterThan(w,LB0[i]))&&all(lessThan(w,LB1[i])))lea=true;
   float l=dot(base,vec3(.3,.59,.11)),s=max(base.r,max(base.g,base.b))-min(base.r,min(base.g,base.b));
   if(lea&&(base.r>base.g*1.35||l>.28&&s<.18)){base=vec3(.05,.135,.08)*(.5+2.4*l);gloss=max(gloss,.5);}}`)
  .replace('vec3 col=base*(vec3(.17,.15,.15)+d)','vec3 col=base*(vec3(.17,.15,.15)*(carrow>.5?'+CAMB.toFixed(2)+':1.)+d)')}

// ---------- the pack's pieces: where each goes in either house (put into the props' vertex shader by carrowVS) ----------
// North Hall's pieces in CARROW_OFF are found now, after everything has been put, as boxes round each with whatever stands on it; no other piece may cross a box
function carrowBoxes(){const P=props.placed,B=[];
 for(const [n,x,y] of CARROW_OFF){const it=P.filter(p=>p.name===n&&p.z<50).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];if(!it||Math.hypot(it.x-x,it.y-y)>.6){console.warn('carrow: no '+n+' near',x,y);continue}
  const lo=it.lo.slice(),hi=it.hi.slice();for(const q of P)if(q!==it&&q.z<50&&q.lo[2]>=it.hi[2]-.05&&q.lo[2]<it.hi[2]+.05&&q.x>it.lo[0]&&q.x<it.hi[0]&&q.y>it.lo[1]&&q.y<it.hi[1])for(let k=0;k<3;k++){lo[k]=min(lo[k],q.lo[k]);hi[k]=max(hi[k],q.hi[k])}
  B.push([lo.map(v=>v-.012),hi.map(v=>v+.012)])}
 for(const q of P)if(q.z<50)for(const [lo,hi] of B){const inside=[0,1,2].every(k=>q.lo[k]>=lo[k]&&q.hi[k]<=hi[k]),apart=[0,1,2].some(k=>q.hi[k]<=lo[k]||q.lo[k]>=hi[k]);if(!inside&&!apart)console.warn('carrow: '+q.name+' crosses a box')}
 return B}
function carrowVS(v){const from='uniform mat4 vp;out vec3 w,n,uv;invariant gl_Position;void main(){w=a;n=b;uv=c;gl_Position=vp*vec4(a,1.);}';if(!v.includes(from))return v;
 const B=carrowBoxes(),f3=p=>'vec3('+p.map(v=>v.toFixed(3)).join(',')+')',N=max(1,B.length),L=B.length?B:[[[0,0,-99],[0,0,-99]]];
 return v.replace(from,`uniform mat4 vp;uniform float carrow;out vec3 w,n,uv;invariant gl_Position;
const vec3 HB0[${N}]=vec3[${N}](${L.map(b=>f3(b[0])).join(',')}),HB1[${N}]=vec3[${N}](${L.map(b=>f3(b[1])).join(',')});
vec3 carrowAt(vec3 a){if(a.z>${CARROW_UP/2}.)return carrow>.5?a-vec3(0.,0.,${CARROW_UP}.):vec3(0.,0.,-1e4);if(carrow>.5)for(int i=0;i<${N};i++)if(all(greaterThan(a,HB0[i]))&&all(lessThan(a,HB1[i])))return vec3(0.,0.,-1e4);return a;}
void main(){vec3 A=carrowAt(a);w=A;n=b;uv=c;gl_Position=vp*vec4(A,1.);}`)}

// ---------- the cords and rail hooks of the pictures Carrow has not got. They are in the hall's own buffer, so every triangle of theirs (a cord or a hook wholly inside
// a box from the frame up to the picture rail and out past the hooks) is marked here by adding 100 to its material, and the hall's vertex shaders (the colour pass,
// the depth pass and the lamps' shadow pictures) drop marked triangles in Carrow and take the 100 off again in North Hall ----------
const CARROW_CUT=(()=>{const P=props.placed,B=[];let n=0;
 for(const [nm,x,y] of CARROW_OFF){if(!nm.startsWith('pic_'))continue;const it=P.filter(p=>p.name===nm&&p.z<50).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];if(!it||Math.hypot(it.x-x,it.y-y)>.6)continue;
  const lo=it.lo.map(v=>v-.03),hi=it.hi.map(v=>v+.03);hi[2]=2.72;const ax=abs(it.hi[0]-it.lo[0])<abs(it.hi[1]-it.lo[1])?0:1,side=Math.sign(ax?LY1/2-it.y:-it.x);
  if(side>0)hi[ax]=max(hi[ax],(ax?it.hi[1]:it.hi[0])+.1);else lo[ax]=min(lo[ax],(ax?it.lo[1]:it.lo[0])-.1);B.push([lo,hi])}
 const inB=(A,o,b)=>{for(let v=0;v<3;v++)for(let c=0;c<3;c++){const q=A[o+v*9+c];if(q<=b[0][c]||q>=b[1][c])return false}return true};
 for(const A of [G,GN,GF])for(let o=0;o+27<=A.length;o+=27){const k=A[o+8];if((k===36||k===5)&&A[o+17]===k&&A[o+26]===k&&B.some(b=>inB(A,o,b))){A[o+8]+=100;A[o+17]+=100;A[o+26]+=100;n++}}
 if(!n)console.warn('carrow: no picture cords found');
 return 'uniform float carrow;'})();

// ---------- Carrow's colours, in the hall's own material code (put after the last material, before the light) ----------
const CARROW_GLSL=`
 if(carrow>.5){
  // the walls: dark mahogany, raised and fielded panels from the chair rail up to the picture rail, and over it a frieze of dark green flock up to the cornice
  if(k==0){float z=w.z;if(z<2.64){vec2 s=vec2(.62,1.54),q=vec2(mod(al+.07,.62),z-1.075);float pid=floor((al+.07)/.62);
    // each panel its own board, a shade lighter or darker, with a flame figure up its middle; the wood rubbed paler just over the chair rail by shoulders and hands
    vec3 C=vec3(.17,.054,.03)*(.86+.28*h(vec2(pid,floor(abs(N.x)>.5?w.x:w.y))));float fig=fbm(vec2((al-pid*.62)*3.4+z*.3+pid*1.7,z*.85));
    base=wood(vec2(z*.7,al*.42),C)*(.84+.34*fig)*(z>1.075?panel(q,s):1.);base*=1.+.3*smoothstep(.24,.0,abs(z-1.17))*fbm(vec2(al*5.,z*14.));
    // where pictures hung once and hang no longer: a paler, unfaded oblong with a line of dust round it (over the far chest of drawers; by the front doors)
    float fd=0.;if(abs(w_.x-1.8)<.02)fd=1.-smoothstep(-.015,.015,max(abs(w.y-38.45)-.31,abs(z-2.04)-.38));if(abs(w_.x+8.15)<.02)fd=max(fd,1.-smoothstep(-.015,.015,max(abs(w.y+11.3)-.25,abs(z-1.85)-.31)));
    base=mix(base,base*1.55+vec3(.01,.005,.002),fd*.75);base*=1.-.25*fd*(1.-smoothstep(.0,.012,abs(max(abs(w.y-38.45)-.31,abs(z-2.04)-.38))));gloss=.42;sh=44.;}
   else{base=vec3(.026,.058,.038)*(.75+.5*fbm(vec2(al,z)*7.));gloss=.04;}}
  // the dado, the mouldings, the beams: the same mahogany
  else if(k==1||k==13){base*=vec3(.5,.34,.32);gloss*=1.5;}
  else if(k==16&&w_.x>-6.3&&w_.x<-2.85&&w_.y>2.2&&w_.y<2.36&&w_.z>.06&&w_.z<.92){base=vec3(.028,.028,.032);gloss=.9;sh=70.;}
  else if(k==16){base=wood(vec2(w.z,al*.5),vec3(.17,.056,.03));gloss=.4;sh=40.;}
  // the ceiling: no white plaster, a coffered ceiling of dark stained wood between the beams
  else if(k==7){vec2 s=vec2(1.25,1.8),q=vec2(mod(w.y-.15,1.25),mod(w.x+1.8,1.8));base=wood(w.xy,vec3(.10,.046,.026))*panel(q,s);gloss=.18;sh=30.;}
  else if(k==2||k==15){base*=vec3(.6,.5,.44);}
  // the window at the corridor's west end is two metres from North Hall's wall: frosted glass, lit soft and warm by the hall's windows behind it
  else if(k==9&&w_.y>39.8){vec2 p=vec2(w_.x,w_.z);emit=vec3(.085,.07,.058)*(.75+.35*fbm(p*9.))+vec3(.2,.13,.06)*smoothstep(.9,.2,length((p-vec2(.25,2.05))*vec2(1.,.8)))*.55;base=vec3(.05);gloss=.3;}
  // the doors: mahogany, polished, the brass of the numbers and handles as they were
  else if(k==4){base=wood(vec2(uv.y*1.4,uv.x*.5),vec3(.2,.062,.032))*(base.g/.15);gloss=.55;sh=60.;}
  // the common room's damask: oxblood
  else if(k==24){float l=dot(base,vec3(.3,.59,.11));base=vec3(1.3,.30,.22)*l;}
  else if(k==28){base=vec3(.03,.095,.058)*(.82+.3*fbm(vec2(al*9.,w.z*3.)));base+=vec3(.02,.07,.045)*pow(1.-abs(dot(N,V)),2.5);base=mix(base,vec3(.5,.36,.13),step(.05,uv.y)*step(uv.y,.085)+step(.11,uv.y)*step(uv.y,.118));}
  // the runners in the corridor and on the stairs: oxblood, the pattern's light parts going to old gold
  else if(k==31||k==39){float l=dot(base,vec3(.3,.59,.11));base=vec3(1.45,.29,.21)*l*.92+vec3(.09,.06,.015)*smoothstep(.28,.5,l);
   // forty years of boys down the middle of it: the pile worn flat and paler where the feet go, the pattern going grey
   if(k==31&&w.z<.02){float wr=smoothstep(.5,.06,abs(w.x+.08*sin(w.y*.7)))*(.5+.5*fbm(w.xy*vec2(2.2,.3)));base=mix(base,vec3(l*1.2,l*.8,l*.66)+vec3(.025,.014,.008),wr*.5);}}
  // the brass kick plates at the foot of the doors: dulled and scored by forty years of shoes
  else if(k==5&&w.z<.27&&abs(abs(w_.x)-1.8)<.09&&w_.y>0.){float sc=fbm(vec2(w.y*70.,w.z*12.));base=vec3(.44,.30,.11)*(.5+.55*sc)*(1.-.4*step(.82,fract(w.y*41.+sc*4.+w.z*9.)));gloss=.45;sh=18.;emit=vec3(.03,.02,.008);}
  // the window seats: buttoned green leather
  else if(k==14||k==67){base=vec3(.032,.088,.052)*(.85+.3*vn(w.xy*40.+w.z*30.))+vec3(.03,.06,.04)*pow(1.-abs(dot(N,V)),2.);gloss=.6;sh=30.;}
  // the decanter's cut glass, the spirit in it and in the tumblers, the tray's silver, the racquet's ash and gut, the taken chessmen
  else if(k==62){float f=pow(1.-abs(dot(N,V)),2.5),cut=smoothstep(.82,.98,fract(atan(N.y,N.x)*1.273+w.z*9.));/* school-rooms: clear cut glass, the red room seen through it, bright edges and facets */base=vec3(.03,.028,.026);gloss=2.2;sh=160.;emit=vec3(.075,.032,.02)+vec3(.42,.39,.34)*f+vec3(.26,.24,.2)*cut;}
  else if(k==63){float f=pow(1.-abs(dot(N,V)),2.);/* school-rooms: the whisky lit through the glass, honey at the middle, darker at the edges */base=vec3(.22,.09,.016);gloss=1.6;sh=120.;emit=vec3(.34,.15,.03)*(1.-.55*f)+vec3(.16,.14,.12)*f;}
  else if(k==64){base=vec3(.66,.66,.68)*(.85+.15*fbm(w.xy*40.));gloss=1.8;sh=90.;/* school-rooms: polished silver */emit=vec3(.07,.06,.055)*(.5+.5*N.z)+vec3(.12,.1,.08)*pow(1.-abs(dot(N,V)),3.);}
  else if(k==65){base=wood(vec2(w.z*3.,al*2.),vec3(.5,.34,.19));gloss=.4;sh=40.;}
  else if(k==66){base=vec3(.62,.58,.45);}
  else if(k==68){base=vec3(.72,.66,.52)*(.9+.1*fbm(w.xy*60.));gloss=.6;sh=60.;}
  // the reading lamp's green glass shade, lit from inside
  else if(k==61){base=vec3(.02,.07,.035);gloss=1.2;sh=90.;emit=vec3(.04,.22,.09)*(.5+.6*pow(abs(dot(N,V)),2.));}
  else if(k==60){vec3 r=reflect(-V,N);float up=r.z;
   // an old glass: what it shows is made up from where it looks (the red room, the dark ceiling, the chandelier's lights), a little grey and soft
   vec3 room=mix(vec3(.17,.045,.035),vec3(.12,.07,.04),smoothstep(.3,.62,up));room=mix(vec3(.05,.03,.02),room,smoothstep(-.55,-.12,up));
   room*=.7+.55*fbm(vec2(atan(r.y,r.x)*4.,up*5.));vec3 cd=vec3(4.35,25.,2.6)-w_;float cl=length(cd);cd/=cl;float a=max(dot(r,cd),0.);
   base=vec3(.025,.026,.024);gloss=1.2;sh=200.;emit=room*.42+vec3(1.,.72,.38)*(1.3*pow(a,900.)+.22*pow(a,60.)+.05*pow(a,8.))+vec3(.03,.032,.03)*pow(1.-abs(dot(N,V)),3.);}
 }
`;

// ---------- Carrow's pictures, painted into the decor sheet (art(), when the house is Carrow) ----------
function carrowArt(x){const R=CARROW_ART,F=(px,w='bold',f='Georgia,"Times New Roman",serif')=>{x.font=w+' '+px+'px '+f},rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(11);
 x.save();x.textAlign='center';x.textBaseline='middle';
 const area=(r,f)=>{const [x0,y0,x1,y1]=r;x.save();x.translate(x0,y0);x.beginPath();x.rect(0,0,x1-x0,y1-y0);x.clip();f(x1-x0,y1-y0);x.restore()};
 const grain=(w,h,n,a)=>{for(let i=0;i<n;i++){x.fillStyle=`rgba(${rnd()<.5?'0,0,0':'255,240,210'},${a*rnd()})`;x.fillRect(rnd()*w,rnd()*h,1+rnd()*2,1+rnd()*2)}};
 // the captains' board: gold leaf on dark mahogany
 area(R.board,(w,h)=>{let g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2b1309');g.addColorStop(.5,'#3b1c0d');g.addColorStop(1,'#231008');x.fillStyle=g;x.fillRect(0,0,w,h);
  for(let i=0;i<260;i++){x.fillStyle=`rgba(0,0,0,${.05+.08*rnd()})`;x.fillRect(0,rnd()*h,w,1+rnd()*2)}
  x.strokeStyle='#c9a24a';x.lineWidth=5;x.strokeRect(12,12,w-24,h-24);x.lineWidth=1.5;x.strokeRect(22,22,w-44,h-44);
  x.fillStyle='#dcb55c';F(44);x.fillText('CARROW  HOUSE',w/2,60);F(20,'normal');x.fillText('C A P T A I N S   O F   B O A T S',w/2,96);x.fillRect(w/2-150,114,300,2);
  const N=['R. H. ASHWORTH','J. C. PEMBURY','A. W. KENDRICK','T. F. LOWELL','M. S. FAIRCHILD','E. J. WHITCOMBE','C. D. DANFORTH','H. P. HALE','G. R. MERRIWEATHER','W. A. OSGOOD','P. L. BRAMWELL','S. T. THAYER','N. C. VANCE','D. M. HOLLOWAY','J. K. STRAND','L. B. CHATWIN','F. E. PRESCOTT','T. W. DALTON'];
  F(19,'normal');N.forEach((n,i)=>{const col=i<9?0:1,row=i%9,cx=col?w*.74:w*.26,y=142+row*20;x.textAlign='right';x.fillText(String(1988+i),cx-120,y);x.textAlign='left';x.fillText(n,cx-100,y);x.textAlign='center';if(i===10){F(13,'italic');x.fillText('Head of the River',cx+175,y);F(19,'normal')}});
  grain(w,h,900,.12)});
 // the blade of an oar, house colours: oxblood, a gold band, the year
 area(R.blade,(w,h)=>{x.fillStyle='#5c1113';x.fillRect(0,0,w,h);let g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(0,0,0,.35)');g.addColorStop(.5,'rgba(255,255,255,.06)');g.addColorStop(1,'rgba(0,0,0,.35)');x.fillStyle=g;x.fillRect(0,0,w,h);
  x.fillStyle='#c9a24a';x.fillRect(w*.8,0,w*.06,h);x.fillStyle='#e8dfc8';x.fillRect(w*.87,0,w*.015,h);x.fillStyle='#d8b25a';F(30);x.fillText('CARROW',w*.42,h*.44);F(18,'normal');x.fillText('1998',w*.42,h*.7)});
 // the crews, in brown photographs
 const sepia=(w,h)=>{x.fillStyle='rgba(112,74,30,.22)';x.fillRect(0,0,w,h);const v=x.createRadialGradient(w/2,h/2,h*.2,w/2,h/2,w*.62);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(30,18,6,.55)');x.fillStyle=v;x.fillRect(0,0,w,h);grain(w,h,1600,.16)};
 const river=(w,h,seats,far)=>{let g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#cfc7b2');g.addColorStop(.42,'#b9b09a');g.addColorStop(.43,'#5d5546');g.addColorStop(.5,'#8e8674');g.addColorStop(1,'#a59d88');x.fillStyle=g;x.fillRect(0,0,w,h);
  x.fillStyle='#3b3529';x.beginPath();x.moveTo(0,h*.45);for(let i=0;i<=40;i++)x.lineTo(i*w/40,h*(.44-.06*rnd()-(far?.1*Math.sin(i/6):0)));x.lineTo(w,h*.47);x.lineTo(0,h*.47);x.fill();
  for(let i=0;i<70;i++){x.fillStyle=`rgba(${rnd()<.5?'60,55,45':'210,205,190'},.35)`;x.fillRect(rnd()*w,h*(.52+.45*rnd()),10+rnd()*40,1.5)}
  const y=h*.72,x0=w*.08,x1=w*.9;x.fillStyle='#1e1a14';x.beginPath();x.moveTo(x0,y);x.quadraticCurveTo(w/2,y+7,x1,y-2);x.quadraticCurveTo(w/2,y+2,x0,y);x.fill();
  for(let i=0;i<seats;i++){const px=x0+(x1-x0)*(.16+.68*i/(seats-1));x.strokeStyle='#2a251d';x.lineWidth=1.6;x.beginPath();x.moveTo(px,y-4);x.lineTo(px-26,y+h*.2);x.stroke();x.fillStyle='#24201a';x.fillRect(px-3,y-17,7,14);x.beginPath();x.arc(px+.5,y-20,3.4,0,7);x.fill()}
  x.fillStyle='#24201a';x.beginPath();x.arc(x1-12,y-10,3.4,0,7);x.fill();x.fillRect(x1-15,y-8,7,8)};
 area(R.ph1,(w,h)=>{river(w,h,8,0);sepia(w,h)});
 area(R.ph2,(w,h)=>{river(w,h,4,1);x.fillStyle='#2e281f';x.fillRect(w*.02,h*.2,w*.3,h*.26);x.beginPath();x.moveTo(0,h*.22);x.lineTo(w*.17,h*.06);x.lineTo(w*.34,h*.22);x.fill();x.fillStyle='#57503f';for(const d of [.06,.19])x.fillRect(w*d,h*.3,w*.09,h*.16);sepia(w,h)});
 // the eight and their cox on the boathouse steps, the oar across the back row, and the caption
 area(R.team,(w,h)=>{let g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#c9bfa8');g.addColorStop(1,'#9a917c');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#857c68';x.fillRect(0,h*.62,w,h*.38);
  for(let i=0;i<8;i++)x.fillRect(0,h*(.62+i*.05),w,1);
  const man=(cx,y,s,seat)=>{x.fillStyle='#1d1a16';x.beginPath();x.moveTo(cx-17*s,y+60*s);x.lineTo(cx-15*s,y+8*s);x.quadraticCurveTo(cx,y,cx+15*s,y+8*s);x.lineTo(cx+17*s,y+60*s);x.fill();x.fillStyle='#e9e2d2';x.beginPath();x.moveTo(cx-4*s,y+4*s);x.lineTo(cx,y+20*s);x.lineTo(cx+4*s,y+4*s);x.fill();
   x.fillStyle='#d9cdb4';x.beginPath();x.ellipse(cx,y-8*s,7*s,8.5*s,0,0,7);x.fill();x.fillStyle='#2b241b';x.beginPath();x.ellipse(cx,y-13*s,7.4*s,4.4*s,0,PI,2*PI);x.fill();if(seat){x.fillStyle='#cfc6b2';x.fillRect(cx-15*s,y+42*s,30*s,8*s)}};
  x.fillStyle='#e6ddc8';x.fillRect(w*.06,h*.16,w*.88,6);x.fillStyle='#5c1113';x.fillRect(w*.83,h*.13,w*.11,12);
  for(let i=0;i<5;i++)man(w*(.18+i*.16),h*.24,1.25,0);for(let i=0;i<4;i++)man(w*(.26+i*.16),h*.5,1.2,1);man(w*.5,h*.73,.9,0);
  x.fillStyle='#efe8d8';x.fillRect(0,h*.88,w,h*.12);x.fillStyle='#2c2418';F(17,'italic');x.fillText('Carrow House First Eight \u00b7 1998',w/2,h*.94);sepia(w,h)});
 // the crest: crossed oars behind a shield, the name over it and the motto under it, on a dark oak board
 area(R.crest,(w,h)=>{let g=x.createRadialGradient(w/2,h/2,40,w/2,h/2,w*.75);g.addColorStop(0,'#3a1d0d');g.addColorStop(1,'#1f0e06');x.fillStyle=g;x.fillRect(0,0,w,h);
  for(let i=0;i<180;i++){x.fillStyle=`rgba(0,0,0,${.06*rnd()})`;x.fillRect(0,rnd()*h,w,1+rnd()*2)}
  const oarL=(s)=>{x.save();x.translate(w/2,h*.5);x.rotate(s*.62);x.fillStyle='#e6dcc4';x.fillRect(-5,-205,10,330);x.fillStyle='#5c1113';x.beginPath();x.ellipse(0,-200,24,56,0,0,7);x.fill();x.fillStyle='#c9a24a';x.fillRect(-24,-170,48,7);x.restore()};oarL(1);oarL(-1);
  const sh=()=>{x.beginPath();x.moveTo(w*.29,h*.27);x.lineTo(w*.71,h*.27);x.lineTo(w*.71,h*.52);x.quadraticCurveTo(w*.7,h*.7,w*.5,h*.79);x.quadraticCurveTo(w*.3,h*.7,w*.29,h*.52);x.closePath()};
  sh();x.fillStyle='#6a1416';x.fill();x.lineWidth=9;x.strokeStyle='#c9a24a';x.stroke();x.save();sh();x.clip();x.fillStyle='#d4ae55';x.beginPath();x.moveTo(w*.27,h*.66);x.lineTo(w*.5,h*.43);x.lineTo(w*.73,h*.66);x.lineTo(w*.73,h*.74);x.lineTo(w*.5,h*.51);x.lineTo(w*.27,h*.74);x.fill();
  x.fillStyle='#1f4a30';x.fillRect(w*.29,h*.27,w*.42,h*.075);x.restore();
  const star=(cx,cy,r)=>{x.beginPath();for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,q=i%2?r*.42:r;x.lineTo(cx+q*Math.cos(a),cy+q*Math.sin(a))}x.fillStyle='#d4ae55';x.fill()};star(w*.4,h*.39,15);star(w*.6,h*.39,15);star(w*.5,h*.64,13);
  x.fillStyle='#d8b25a';F(44);x.fillText('CARROW',w/2,h*.15);
  x.fillStyle='#e9dfc6';x.beginPath();x.moveTo(w*.16,h*.83);x.quadraticCurveTo(w*.5,h*.9,w*.84,h*.83);x.lineTo(w*.86,h*.92);x.quadraticCurveTo(w*.5,h*.99,w*.14,h*.92);x.fill();x.fillStyle='#3a220f';F(22);x.fillText('REMIS  VELISQUE',w/2,h*.9)});
 // the house banners over the bench (North Hall's navy ones are cell 4)
 area([0,512,512,1024],(w,h)=>{x.fillStyle='#4e0f11';x.fillRect(0,0,w,h);x.fillStyle='#c9a24a';x.fillRect(0,0,w,26);x.fillRect(0,h-26,w,26);x.fillStyle='#1f4a30';x.fillRect(96,26,30,h);x.fillRect(386,26,30,h);
  const [a,b,c,d]=R.crest;x.drawImage(x.canvas,a+100,b+110,c-a-200,d-b-170,256-105,70,210,210*(d-b-170)/(c-a-200));x.fillStyle='#c9a24a';F(54);x.fillText('CARROW',256,360);F(30,'normal');x.fillText('HOUSE',256,420)});
 // the notice board: green baize in a mahogany frame, brass drawing pins, the house's own notices
 area([1536,0,2048,512],(w,h)=>{x.fillStyle='#2a1408';x.fillRect(0,0,w,h);x.fillStyle='#1d4a2c';x.fillRect(16,16,w-32,h-32);
  for(let i=0;i<5200;i++){x.fillStyle=rnd()<.5?'rgba(0,0,0,.16)':'rgba(120,190,130,.10)';x.fillRect(16+rnd()*(w-32),16+rnd()*(h-32),2,2)}
  const note=(px,py,nw,nh,col,rot,f)=>{x.save();x.translate(px,py);x.rotate(rot);x.fillStyle='rgba(0,0,0,.35)';x.fillRect(5,6,nw,nh);x.fillStyle=col;x.fillRect(0,0,nw,nh);f(nw,nh);
   x.fillStyle='#d8b25a';x.beginPath();x.arc(nw/2,10,6,0,7);x.fill();x.fillStyle='#7a5a1c';x.beginPath();x.arc(nw/2+1.5,11.5,2.5,0,7);x.fill();x.restore()};
  const lines=(nw,n,y0=50)=>{x.fillStyle='rgba(30,30,40,.5)';for(let i=0;i<n;i++)x.fillRect(12,y0+i*14,(nw-24)*(.55+.45*rnd()),3)};
  x.textAlign='center';
  note(36,40,170,210,'#f1ead6',-.03,(nw,nh)=>{x.fillStyle='#5c1113';F(15);x.fillText('CARROW HOUSE',nw/2,28);F(12,'normal');x.fillText('Prefects & Monitors',nw/2,44);lines(nw,10,62)});
  note(226,30,140,150,'#e8dfc4',.04,(nw,nh)=>{x.fillStyle='#1d2545';F(14);x.fillText('BOAT CLUB',nw/2,28);F(11,'normal');x.fillText('Outings 6 a.m.',nw/2,46);lines(nw,5,64)});
  note(378,48,104,140,'#f4f1ea',-.05,(nw,nh)=>{x.fillStyle='#5c1113';F(12);x.fillText('LOST',nw/2,30);F(10,'normal');x.fillText('silver cufflink',nw/2,46);lines(nw,4,62)});
  note(60,280,180,130,'#5c1113',.025,(nw,nh)=>{x.fillStyle='#d8b25a';F(14);x.fillText('HEAD OF THE RIVER',nw/2,30);F(11,'normal');x.fillText('Regatta · the boathouse',nw/2,50);x.fillRect(30,62,nw-60,2)});
  note(268,236,200,96,'#f1ead6',-.02,(nw,nh)=>{x.fillStyle='#1d2545';F(13);x.fillText('CHAPEL · SUNDAY 9',nw/2,30);lines(nw,3,46)});
  note(300,352,150,110,'#efe4b8',.05,(nw,nh)=>{x.fillStyle='#3a220f';F(12);x.fillText('SQUASH LADDER',nw/2,30);lines(nw,4,46)})});
 // two newspapers: Saturday's front page folded to the top half (cell 0, the table's) and the sports pages (cell 1, the window seat's)
 const paper=(r,f)=>area(r,(w,h)=>{x.fillStyle='#e4ddca';x.fillRect(0,0,w,h);for(let i=0;i<1400;i++){x.fillStyle=`rgba(${rnd()<.5?'60,50,40':'255,250,235'},${.07*rnd()})`;x.fillRect(rnd()*w,rnd()*h,2,2)}f(w,h);
  x.fillStyle='rgba(90,70,40,.12)';x.fillRect(0,h*.5-2,w,4)});
 const col=(x0,y0,cw,n,lh=9)=>{x.fillStyle='rgba(30,28,26,.62)';for(let i=0;i<n;i++)x.fillRect(x0,y0+i*lh,cw*(i%7===6?.55:.92+.08*rnd()),3)};
 paper([0,0,512,512],(w,h)=>{x.fillStyle='#16130f';x.textAlign='center';F(46,'bold','"Old English Text MT","Engravers MT",Georgia,serif');x.fillText('The Coast Chronicle',w/2,44);
  x.fillRect(20,72,w-40,2);F(12,'normal');x.fillText('SATURDAY, OCTOBER 14  ·  FIFTY CENTS',w/2,84);x.fillRect(20,92,w-40,1);
  F(30,'bold');x.fillText('FOG HOLDS ON THE COAST ROAD',w/2,126);F(15,'italic');x.fillText('Highway crews close two miles above the cove overnight',w/2,150);
  for(let c=0;c<4;c++)col(24+c*120,168,108,c===1?8:20);x.fillStyle='#5b564c';x.fillRect(144,168,228,96);x.fillStyle='#3a362f';x.fillRect(144,226,228,38);x.fillStyle='#7c776a';x.beginPath();x.moveTo(150,226);x.lineTo(220,190);x.lineTo(290,214);x.lineTo(370,180);x.lineTo(370,226);x.fill();
  col(24,360,230,12);col(268,360,220,12)});
 paper([512,0,1024,512],(w,h)=>{x.fillStyle='#16130f';x.textAlign='left';F(26,'bold');x.fillText('SPORTS',22,34);x.fillRect(20,46,w-40,3);F(22,'bold');x.fillText('Academy eight takes the cup',22,78);
  F(13,'italic');x.fillText('A length clear of St. Ignatius on a flat river',22,98);x.fillStyle='#55504a';x.fillRect(22,112,250,140);x.fillStyle='#2c2925';x.fillRect(22,200,250,4);for(let i=0;i<8;i++)x.fillRect(40+i*28,186,6,14);
  col(290,112,200,16);col(22,268,150,22);col(186,268,150,22);col(350,268,140,22)});
 x.restore()}
