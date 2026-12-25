// ---------- Room 10, Chemistry (visual-places, 24 Dec 2026) ----------
// Main's third floor, south of the corridor's bay: its door is the one at x 30.3 in the bay's south wall (BY), Room 9's at 32.7 beside it is the prep room's
// (shut: Mr. Thackeray's key, docs/design/WEEKEND-PLAY.md 3.2). Over the entrance hall and the library's north end: x 29.2..33.8, y -8.0..0.28, floor Z3, ceiling ZC.
// Part of the plan (plan.js includes it last), so bake.mjs lights it too: two sashes in the east front (the forecourt side), four school globes on rods.
// A 2006 prep-school lab: two long benches with black resin tops, gas taps and Bunsen burners, sinks at their ends, stools; the demonstration bench at the front
// with the titration set up for period 7; the board behind it, chalked; the periodic table and a glass-fronted cabinet of brown bottles on the west wall; the fume
// cupboard in the corner; Mr. Thackeray's desk with a beige computer and its monitor; lab coats on the pegs by the door, a fire blanket; somebody's flip phone
// and somebody's iPod left on the benches.
const R10={x0:29.2,x1:33.8,y0:-8.0,y1:.28,door:[29.84,30.76],prep:[31.9,-1.6],benchY:[-4.9,-2.95],bx:[30.0,33.3],demo:[30.35,32.75,-6.95,-6.35],desk:[32.85,33.62,-7.88,-7.05]};
const R10AREAS=[[R10.x0+.32,R10.y0+.32,R10.x1-.34,R10.prep[1]-.3,Z3,Z3],[R10.x0+.32,R10.prep[1]-.5,R10.prep[0]-.3,R10.y1-.3,Z3,Z3],[R10.door[0]+.33,R10.y1-.6,R10.door[1]-.33,BY+.5,Z3,Z3]],
 R10CAM=[[R10.x0+.3,R10.y0+.3,R10.x1-.3,R10.prep[1]-.28,Z3+.25,ZC-.4],[R10.x0+.3,R10.prep[1]-.5,R10.prep[0]-.28,R10.y1-.28,Z3+.25,ZC-.4],[R10.door[0]+.25,R10.y1-.5,R10.door[1]-.25,BY+.4,Z3+.25,Z3+2.0]];
{const {x0,x1,y0,y1}=R10,[d0,d1]=R10.door,[px_,py_]=R10.prep,TOP=Z3+.92,BLACK=C(11),GL=C(14),BROWN=C(10);
 // ---- the shell: boards underfoot, the plaster ceiling, oak dado and plaster walls; the door's lining through the wall; the prep room's partition
 pz(Z3,x0,y0,x1,y1,13);down(ZC,x0,y0,x1,y1,7);
 wall('y',y1,-1,x0,px_,Z3,ZC,[[d0,d1,2.15,0]]);wall('x',x0,1,y0,y1,Z3,ZC);wall('y',y0,1,x0,x1,Z3,ZC);
 wall('x',x1,-1,y0,py_,Z3,ZC,[[-4.75,-3.65,3.3,1.05],[-7.15,-6.05,3.3,1.05]]);for(const c of [-4.2,-6.6])window4('x',x1,-1,c,1.1,Z3+1.05,Z3+3.3,.4);
 wall('x',px_,-1,py_,y1,Z3,ZC);wall('y',py_,-1,px_,x1,Z3,ZC,[[32.4,33.32,2.15,0]]);shutDoor('y',py_,-1,32.86,Z3,null);
 px(d0,1,y1,BY,Z3,Z3+2.15,13);px(d1,-1,y1,BY,Z3,Z3+2.15,13);down(Z3+2.15,d0,y1,d1,BY,13);pz(Z3+.004,d0,y1,d1,BY,13);
 // the door stands open into the room, back against the west side of the doorway (no cut: he walks in)
 box(d0+.02,y1-.94,Z3+.01,d0+.065,y1-.02,Z3+2.14,44,[0,0,1,1]);ball([d0+.1,y1-.84,Z3+1.02],.028,5);
 // the corridor's side of the doorway: Room 12's frame, the lit light over it, the number
 {const x=30.3,B=onWall('y',BY,1,x);for(const s of [-1,1])B(0,.07,s*.46,s*.58,Z3,Z3+2.65,13);B(0,.07,-.46,.46,Z3+2.15,Z3+2.22,13);B(0,.07,-.58,.58,Z3+2.57,Z3+2.69,13);B(0,.1,-.61,.61,Z3+2.69,Z3+2.73,13);
  panel('y',BY,1,.015,x-.46,x+.46,Z3+2.22,Z3+2.57,18,[0,0,1,1]);panel('y',BY,1,.036,x+.62,x+.82,Z3+1.55,Z3+1.64,8,T(A.p10))}
 // ---- the board, chalked: the titration's sum and a flask, the date, "Period 7"; the chalk tray; over it a clock
 {const y=y0+.035,a=29.95,b=32.65,z0=Z3+.95,z1=Z3+2.2;box(a-.06,y0,z0-.06,b+.06,y0+.03,z1+.06,13);py(y,1,a,b,z0,z1,58);box(a-.04,y0,z0-.08,b+.04,y0+.09,z0-.04,13);
  const ch=(u0,v0,u1,v1)=>py(y+.002,1,a+u0,a+u1,z0+v0,z0+v1,16);
  for(const [u,v,l] of [[.15,1.08,.62],[.15,.96,.9],[.2,.84,.45],[.85,.84,.35],[.15,.66,.7],[.15,.54,.52],[.15,.42,.8],[1.95,1.08,.5],[1.95,.96,.3]])ch(u,v,u+l,v+.018);
  {const cx=a+1.75,cz=z0+.35;for(let i=0;i<10;i++){const t0=i/10*PI,t1=(i+1)/10*PI;const p=(t)=>[cx+.16*cos(t),cz-.02+.1*sin(t)];const [p0,p1]=[p(t0),p(t1)];quad([p0[0],y+.003,p0[1]],[p1[0],y+.003,p1[1]],[p1[0],y+.003,p1[1]-.012],[p0[0],y+.003,p0[1]-.012],16)}
   ch(1.7,.33,1.72,.62);ch(1.78,.33,1.8,.62);ch(1.55,.22,1.95,.236)}
  for(let i=0;i<16;i++){const t0=i/16*2*PI,t1=(i+1)/16*2*PI;quad([31.3+.17*cos(t0),y0+.04,Z3+2.6+.17*sin(t0)],[31.3+.17*cos(t1),y0+.04,Z3+2.6+.17*sin(t1)],[31.3,y0+.04,Z3+2.6],[31.3,y0+.04,Z3+2.6],16)}
  box(31.29,y0+.042,Z3+2.6,31.31,y0+.046,Z3+2.73,11);box(31.3,y0+.042,Z3+2.59,31.4,y0+.046,Z3+2.61,11)}
 // ---- the periodic table on the west wall: the elements in their blocks, coloured by family (a printed chart in a black frame)
 {const x=x0+.03,c=-4.35,zt=Z3+2.62,s=.074,W=18*s+.08,H=10*s+.18;box(x0,c-W/2-.03,zt-H-.03,x0+.025,c+W/2+.03,zt+.03,29);px(x,1,c-W/2,c+W/2,zt-H,zt,16);px(x+.002,1,c-W/2+.04,c+W/2-.04,zt-.09,zt-.04,35,C(0));
  const fam=(r,g)=>g===1?(r===1?13:7):g===2?8:g===18?10:g===17?4:g>=3&&g<=12?12:(r+g>=21?13:9);
  const cell=(r,g,k)=>{const y=c-W/2+.04+(g-1)*s,z=zt-.12-r*s;px(x+.004,1,y+.006,y+s-.006,z+.006,z+s-.006,35,C(k))};
  for(let r=1;r<=7;r++)for(let g=1;g<=18;g++){if(r===1&&g>1&&g<18)continue;if(r<=3&&g>2&&g<13)continue;cell(r,g,fam(r,g))}
  for(let r=8;r<=9;r++)for(let g=3;g<=17;g++)cell(r+.35,g,r===8?5:15)}
 // a safety notice beside it (yellow, a black triangle)
 {const x=x0+.03,c=-5.85,z=Z3+1.95;px(x,1,c-.2,c+.2,z-.28,z+.28,35,C(8));for(let i=0;i<3;i++){const t=(i/3)*2*PI+PI/2,t2=((i+1)/3)*2*PI+PI/2;quad([x+.002,c+.12*cos(t),z+.03+.12*sin(t)],[x+.002,c+.12*cos(t2),z+.03+.12*sin(t2)],[x+.002,c,z+.03],[x+.002,c,z+.03],35,C(11))}px(x+.002,1,c-.15,c+.15,z-.22,z-.18,35,C(11))}
 // ---- benches: oak cupboards, a black resin top, a gas spine down the middle with brass taps; Bunsen burners, tripods, flasks; a sink at the east end
 const bunsen=(x,y)=>{lathe(x,y,[[TOP,0],[TOP,.045],[TOP+.012,.045],[TOP+.016,.012],[TOP+.15,.011],[TOP+.15,.0]],59,null,10);rod([x+.03,y,TOP+.008],[x+.13,y+.04,TOP+.006],.005,34,C(7),5)};
 const tripod=(x,y)=>{for(let i=0;i<3;i++){const a=i/3*2*PI;rod([x+.07*cos(a),y+.07*sin(a),TOP],[x+.05*cos(a),y+.05*sin(a),TOP+.2],.004,59,null,4)}box(x-.06,y-.06,TOP+.2,x+.06,y+.06,TOP+.204,59)};
 const flask=(x,y,liq)=>{lathe(x,y,[[TOP,0],[TOP,.05],[TOP+.02,.055],[TOP+.09,.018],[TOP+.15,.014],[TOP+.16,.016]],36,GL,12);if(liq!==undefined)lathe(x,y,[[TOP+.003,0],[TOP+.003,.051],[TOP+.03,.046],[TOP+.03,0]],36,C(liq),12)};
 const beaker=(x,y,h=.1,r=.04)=>lathe(x,y,[[TOP,0],[TOP,r],[TOP+h,r],[TOP+h,r+.004]],36,GL,12);
 const bottle=(x,y,z,k=10,h=.16)=>{lathe(x,y,[[z,0],[z,.035],[z+h*.7,.035],[z+h*.82,.014],[z+h,.014],[z+h,.0]],36,C(k),10);box(x-.022,y-.036,z+h*.3,x+.022,y-.034,z+h*.55,35,C(14))};
 const sink=(x,y)=>{box(x-.24,y-.2,TOP-.002,x+.24,y+.2,TOP+.003,59);box(x-.2,y-.16,TOP-.17,x+.2,y+.16,TOP-.16,29);rod([x+.15,y+.12,TOP],[x+.15,y+.12,TOP+.3],.012,5,null,6);rod([x+.15,y+.12,TOP+.3],[x+.02,y+.12,TOP+.3],.01,5,null,6);rod([x+.02,y+.12,TOP+.3],[x+.02,y+.12,TOP+.22],.009,5,null,6)};
 const bench=(a,b,yc,dp,spine)=>{const h=dp/2;box(a,yc-h+.05,Z3,b,yc+h-.05,Z3+.1,29);box(a,yc-h+.03,Z3+.1,b,yc+h-.03,TOP-.04,13);
  for(let x=a+.05;x<b-.1;x+=.55)for(const s of [-1,1])py(yc+s*(h-.03),s,x,x+.5,Z3+.14,TOP-.08,44,[0,0,1,1]);
  box(a-.02,yc-h,TOP-.04,b+.02,yc+h,TOP,36,BLACK);if(spine){box(a+.1,yc-.04,TOP,b-.6,yc+.04,TOP+.09,36,BLACK);for(let x=a+.35;x<b-.6;x+=.55)for(const s of [-1,1]){rod([x,yc+s*.04,TOP+.06],[x,yc+s*.085,TOP+.06],.008,5,null,5);box(x-.006,yc+s*.085-.006,TOP+.06,x+.006,yc+s*.085+.006,TOP+.1,5)}}
  BOXES.push([a-.3,yc-h-.3,b+.3,yc+h+.3,Z3])};
 for(const [j,yc] of R10.benchY.entries()){const [a,b]=R10.bx;bench(a,b,yc,.78,1);sink(b-.32,yc);
  for(const [i,x] of [a+.4,a+1.25,a+2.1].entries()){bunsen(x,yc+.22);if((i+j)%2===0)tripod(x+.22,yc+.2);flask(x+.12,yc-.2,(i+j)%3===0?1:(i+j)%3===1?12:undefined);beaker(x-.12,yc-.22)}
  // goggles left on the bench, an exercise book, a test-tube rack
  for(const x of [a+.75,a+1.75]){box(x-.08,yc+.27,TOP,x+.08,yc+.33,TOP+.04,36,C(3));box(x-.075,yc+.272,TOP+.012,x+.075,yc+.274,TOP+.034,36,C(12))}
  at(a+1.55,yc-.24,.15,()=>book(.17,.23,.012,j?0:2),TOP);
  {const x=a+2.55,y=yc-.22;box(x-.14,y-.04,TOP,x+.14,y+.04,TOP+.012,13);box(x-.14,y-.04,TOP+.07,x+.14,y+.04,TOP+.08,13);for(let k=0;k<6;k++)lathe(x-.115+k*.046,y,[[TOP+.012,0],[TOP+.012,.009],[TOP+.13,.009],[TOP+.13,.0]],36,k%2?GL:C(k===2?7:12),8)}
  // stools on the north side, toward the board's opposite: they sit facing south
  for(const x of [a+.45,a+1.3,a+2.15,a+3.0]){const y=yc+.62;for(let k=0;k<4;k++){const t=k/4*2*PI+.78;rod([x+.15*cos(t),y+.15*sin(t),Z3],[x+.1*cos(t),y+.1*sin(t),Z3+.62],.012,13,null,5)}lathe(x,y,[[Z3+.62,0],[Z3+.62,.16],[Z3+.66,.165],[Z3+.67,.0]],13,null,14);for(let k=0;k<4;k++){const t=k/4*2*PI+.78;rod([x+.13*cos(t),y+.13*sin(t),Z3+.22],[x+.13*cos(t+PI/2),y+.13*sin(t+PI/2),Z3+.22],.008,13,null,4)}}}
 // 2006: a flip phone shut on the front bench, a white iPod and its earphones on the back one, a navy school blazer over a stool
 {const [a]=R10.bx,yf=R10.benchY[0],yb=R10.benchY[1];at(a+2.75,yf+.27,.3,()=>{box(-.026,-.05,0,.026,.05,.019,36,C(3));box(-.012,.005,.019,.012,.03,.0195,36,C(0))},TOP);
  at(a+.95,yb-.3,-.4,()=>{box(-.031,-.052,0,.031,.052,.011,36,C(14));box(-.024,.006,.011,.024,.036,.0115,36,C(3));lathe(0,-.018,[[.011,0],[.011,.018],[.0118,.018],[.0118,0]],36,C(9),12)},TOP);
  rod([a+.95+.03,yb-.37,TOP+.004],[a+1.1,yb-.42,TOP+.004],.0018,36,C(14),3);rod([a+1.1,yb-.42,TOP+.004],[a+1.18,yb-.33,TOP+.004],.0018,36,C(14),3);
  {const x=a+1.3,y=yb+.62;box(x-.2,y-.06,Z3+.66,x+.2,y+.08,Z3+.68,34,C(0));box(x-.2,y+.06,Z3+.3,x+.2,y+.08,Z3+.68,34,C(0));box(x-.06,y+.081,Z3+.5,x+.02,y+.083,Z3+.58,35,C(8))}}
 // ---- the demonstration bench: the titration set up (a burette on its stand over a conical flask on a white tile), reagent bottles, a Bunsen, a sink
 {const [a,b,c0,c1]=R10.demo,yc=(c0+c1)/2;bench(a,b,yc,c1-c0,0);sink(a+.35,yc);bunsen(b-.4,yc+.05);
  const sx=a+1.15,sy=yc+.05;box(sx-.1,sy-.08,TOP,sx+.1,sy+.08,TOP+.012,11);rod([sx-.06,sy,TOP+.012],[sx-.06,sy,TOP+.75],.007,59,null,6);rod([sx-.06,sy,TOP+.55],[sx+.02,sy,TOP+.55],.006,59,null,5);
  lathe(sx+.03,sy,[[TOP+.2,0],[TOP+.2,.002],[TOP+.24,.005],[TOP+.24,.006],[TOP+.78,.006],[TOP+.78,0]],36,GL,8);box(sx-.05,sy-.04,TOP+.012,sx+.11,sy+.06,TOP+.017,36,C(14));
  {const x=sx+.03,y=sy;lathe(x,y,[[TOP+.017,0],[TOP+.017,.05],[TOP+.037,.055],[TOP+.107,.018],[TOP+.167,.014],[TOP+.177,.016]],36,GL,12);lathe(x,y,[[TOP+.02,0],[TOP+.02,.051],[TOP+.045,.045],[TOP+.045,0]],36,C(14),12)}
  for(const [i,k] of [10,10,15,10].entries())bottle(a+1.65+i*.1,yc-.12,TOP,k);beaker(a+1.6,yc+.15,.12,.05);flask(a+2.0,yc+.15,12);
  // his register and a pen, a box of chalk
  at(a+.9,yc-.15,-.1,()=>book(.2,.28,.02,1),TOP);box(b-.25,yc-.2,TOP,b-.13,yc-.14,TOP+.03,35,C(6))}
 // ---- Mr. Thackeray's desk in the corner by the window: a beige computer and its monitor (2006), the keyboard, a mug, marking
 {const [a,b,c0,c1]=R10.desk,zt=Z3+.76;box(a,c0,zt-.04,b,c1,zt,13);for(const [x,y] of [[a+.04,c0+.04],[b-.04,c0+.04],[a+.04,c1-.04],[b-.04,c1-.04]])box(x-.025,y-.025,Z3,x+.025,y+.025,zt-.04,13);box(a+.04,c0+.05,zt-.2,b-.04,c0+.07,zt-.04,13);
  const mx_=(a+b)/2,my=c0+.3;box(mx_-.19,my-.17,zt,mx_+.19,my+.2,zt+.34,35,C(5));frust(mx_,my-.25,zt+.03,zt+.31,.3,.02,.26,.02,35,C(5));box(mx_-.15,my+.2,zt,mx_+.15,my+.23,zt+.02,35,C(5));
  py(my+.202,1,mx_-.15,mx_+.15,zt+.05,zt+.3,29);box(mx_-.2,my+.33,zt,mx_+.2,my+.47,zt+.025,35,C(5));lathe(b-.1,c1-.12,[[zt,0],[zt,.04],[zt+.1,.042],[zt+.1,.036],[zt+.012,.034]],36,C(1),12);
  for(let i=0;i<5;i++)box(a+.06,c1-.32+i*.002,zt+i*.004,a+.27,c1-.04,zt+i*.004+.003,35,C(6));
  box(a-.45,c0+.35,Z3,a-.05,c0+.75,Z3+.45,13);lathe(a-.25,c0+.55,[[Z3+.45,0],[Z3+.45,.2],[Z3+.5,.2],[Z3+.5,0]],13,null,12);BOXES.push([a-.75,c0-.3,b+.3,c1+.3,Z3])}
 // ---- the fume cupboard in the south-west corner: a cupboard, a black top, a glass sash, the hood and its duct to the ceiling
 {const a=x0,b=x0+.78,c0=y0+.05,c1=y0+1.2;box(a,c0,Z3,b,c1,TOP-.04,13);box(a,c0,TOP-.04,b,c1,TOP,36,BLACK);box(a,c0,TOP,a+.04,c1,Z3+2.25,16);box(a,c0,TOP,b,c0+.04,Z3+2.25,16);box(a,c1-.04,TOP,b,c1,Z3+2.25,16);
  box(a,c0,Z3+2.25,b+.03,c1,Z3+2.5,16);box(b-.03,(c0+c1)/2-.012,TOP+.05,b-.01,(c0+c1)/2+.012,Z3+1.9,59);box(b-.03,c0+.04,Z3+1.9,b,c1-.04,Z3+1.95,59);box(b-.04,c0+.3,Z3+1.86,b,c1-.3,Z3+1.89,59);
  rod([a+.35,(c0+c1)/2,Z3+2.5],[a+.35,(c0+c1)/2,ZC],.12,59,null,10);bottle(a+.4,c0+.4,TOP,15,.2);beaker(a+.45,c0+.75,.1,.04);BOXES.push([a,c0,b+.3,c1+.3,Z3])}
 // ---- the chemicals cabinet on the west wall: glass doors (dark), shelves of brown bottles, labelled
 {const a=x0,b=x0+.38,c0=-3.65,c1=-2.25;box(a,c0,Z3,b,c1,Z3+.85,13);box(a,c0,Z3+.85,b,c0+.03,Z3+2.1,13);box(a,c1-.03,Z3+.85,b,c1,Z3+2.1,13);box(a,c0,Z3+2.1,b+.02,c1,Z3+2.16,13);
  for(const z of [1.2,1.55,1.85]){box(a,c0,Z3+z,b-.03,c1,Z3+z+.015,13);for(let i=0;i<7;i++)bottle(a+.18,c0+.15+i*.18,Z3+z+.015,i%3?10:15,.15+.03*(i%2))}
  for(const z of [1.2,1.55,1.85])box(b-.012,c0,Z3+z-.012,b,c1,Z3+z+.012,13);box(b-.015,(c0+c1)/2-.015,Z3+.85,b,(c0+c1)/2+.015,Z3+2.1,13);BOXES.push([a,c0-.25,b+.3,c1+.25,Z3])}
 // ---- by the door: pegs with white lab coats, the fire blanket; a radiator under each window
 {const y=y1-.02;box(30.95,y-.04,Z3+1.62,31.75,y,Z3+1.72,13);for(const x of [31.1,31.35,31.6]){box(x-.01,y-.09,Z3+1.66,x+.01,y-.04,Z3+1.68,5);frust(x,y-.12,Z3+.85,Z3+1.62,.36,.12,.3,.1,34,C(14));frust(x,y-.12,Z3+1.55,Z3+1.66,.3,.1,.12,.06,34,C(14))}
  box(31.85,y-.08,Z3+1.25,32.05,y-.02,Z3+1.55,35,C(7));box(31.9,y-.083,Z3+1.27,32.0,y-.081,Z3+1.31,35,C(14))}
 for(const c of [-4.2,-6.6])ghRadi('x',x1,-1,c,Z3);
 // ---- the light: four school globes on rods over the benches and the front; their light is in the measurement (lamp)
 for(const [x,y] of [[30.85,-6.2],[32.35,-6.2],[30.85,-3.95],[32.35,-3.95]]){rod([x,y,ZC],[x,y,ZC-1.05],.01,5,null,5);lathe(x,y,[[ZC-.02,0],[ZC-.02,.06],[ZC,.07]],5,null,10);
  lathe(x,y,[[ZC-1.05,.012],[ZC-1.08,.045],[ZC-1.1,.05],[ZC-1.1,.0]],5,null,12);ball([x,y,ZC-1.27],[.16,.16,.17],64,null,0,7,14);glows.push({p:[x,y,ZC-1.27],s:.5});lamp([x,y,ZC-1.27],.55,[1,.82,.58])}}
