// ---------- the ground floor of North Hall: the way up from the classroom and the way out to the quad ----------
// Part of the hall's own scene, made with the hall's own pieces, so there is no join on the stairs at all. The stairs he knows go down to a half landing; there they turn
// and go on down, northwards (y<0), to a corridor with the English room's door in its right-hand wall and the house's front doors at its end.
const FL=-2*NSTEP*RISE,SX2=-7.5,EX=-5.2,YS=-NSTEP*STEP,CX0=-8.15,CX1=-4.55,YE=-12,ENG=-8.2,OUTX=-6.35,OUTW=.95,OUTH=2.35;      // floor, well's outer wall, flight's inner wall, foot of the stairs, corridor walls and end, doors
const SIDEY=-5.9,SIDEW=.6,SIDEH=2.13,LEAFS=[];
const LEAFE=[],LEAFL=[],LEAFR=[],LOW0=lamps.length;
function lower(f){const A=[G,GN,LEAFS,LEAFE,LEAFL,LEAFR].map(a=>[a,a.length]),l=lamps.length,g=glows.length;f();for(const [a,n] of A)for(let i=n+2;i<a.length;i+=9)a[i]+=FL;for(let i=l;i<lamps.length;i++)lamps[i].p[2]+=FL;for(let i=g;i<glows.length;i++)glows[i].p[2]+=FL}
// the well is drawn back to make room for the turn: its outer wall with the tall window, and the side wall between it and the landing
run('x',SX2,1,0,WELL,[[.43,1.77]]);win('x',SX2,1,1.1,1.2,.6,2.9,0);py(WELL,-1,SX2,SX,-NSTEP*RISE,HT,0);box(SX-.05,WELL-.05,-NSTEP*RISE,SX+.07,WELL+.05,HT,13);box(SX2,WELL-.03,0,SX,WELL,.13,13);box(SX2,WELL-.05,1.0,SX,WELL,1.06,13);box(SX2,WELL-.045,2.62,SX,WELL,2.66,13);
pz(HT,SX2,0,SX,WELL,7);px(SX2,1,0,WELL,-NSTEP*RISE,0,0);box(SX2,0,-.22,SX2+.04,WELL,0,13);box(SX2,0,-NSTEP*RISE,SX2+.04,WELL,-NSTEP*RISE+.14,13);box(SX2,WELL-.04,-NSTEP*RISE,TOP-NSTEP*STEP,WELL,-NSTEP*RISE+.14,13);
// the wall over the lower flight, an oak architrave round the opening
py(0,1,SX2,EX,.75,HT,0);box(SX2,-.1,.68,EX,.06,.8,13);box(EX-.09,-.1,-NSTEP*RISE,EX+.02,.06,.8,13);box(SX2,0,1.0,EX,.065,1.06,13);box(SX2,0,2.62,EX,.045,2.66,13);py(0,1,EX,TOP,-2.4,0,0);
// nine more steps, the runner going on down
for(let i=0;i<NSTEP;i++){const y1=-i*STEP,zt=-(NSTEP+i+1)*RISE;box(SX2,y1-STEP-.02,zt-RISE,EX,y1,zt-.03,13);box(SX2,y1-STEP-.035,zt-.03,EX,y1,zt,13);const xa=-6.95,xb=-5.75;
 quad([xb,y1-STEP-.037,zt+.005],[xb,y1,zt+.005],[xa,y1,zt+.005],[xa,y1-STEP-.037,zt+.005],39,[0,i,1,i+1]);quad([xa,y1-STEP-.037,zt-RISE],[xb,y1-STEP-.037,zt-RISE],[xb,y1-STEP-.037,zt+.005],[xa,y1-STEP-.037,zt+.005],39,[0,i,1,i+1]);tube([[xa-.04,y1-.012,zt+.014],[xb+.04,y1-.012,zt+.014]],.0065,5,6)}
{const xa=-6.95,xb=-5.75;pz(-NSTEP*RISE+.005,xa,-.0,xb,1.7,39,[0,0,1,6]);pz(-NSTEP*RISE+.006,xb,.5,TOP-NSTEP*STEP,1.7,39,[0,0,1,2])}
px(SX2,1,YS,0,FL,.75,0);px(EX,-1,YS,0,FL,.75,0);pz(.75,SX2,YS,EX,0,7);
box(SX2,-.02,-(NSTEP+1)*RISE,EX,0,-NSTEP*RISE-.03,13);box(SX2,-.035,-NSTEP*RISE-.03,EX,.02,-NSTEP*RISE+.001,13);
// its rails: oak on brass brackets, one each side
for(const [x,d] of [[SX2,1],[EX,-1]]){const R=[];for(let k=0;k<=10;k++){const t=k/10;R.push([x+d*.075,-.02+YS*t,.95-NSTEP*RISE*(1+t)])}tube(R,.026,13,9);for(let i=0;i<=3;i++){const y=YS*i/3,z=.91-NSTEP*RISE*(1+i/3);tube([[x,y,z-.05],[x+d*.05,y,z-.05],[x+d*.075,y,z-.02]],.008,5,6)}
 // a raking skirting
 quad([x+d*.03,0,-NSTEP*RISE-.2],[x+d*.03,YS,FL-.2],[x+d*.03,YS,FL+.34],[x+d*.03,0,-NSTEP*RISE+.34],13);quad([x,0,-NSTEP*RISE+.34],[x,YS,FL+.34],[x+d*.03,YS,FL+.34],[x+d*.03,0,-NSTEP*RISE+.34],13)}
if(ENV.home)HOLES.push([SIDEY-SIDEW,SIDEY+SIDEW,SIDEH,'x'+CX0]);
HOLES.push([ENG-.46,ENG+.46,2.15,'x'+CX1],[OUTX-OUTW,OUTX+OUTW,OUTH,'y'+YE]);
lower(()=>{
 pz(0,CX0,YE,CX1,YS,2);pz(HT,CX0,YE,CX1,YS,7);py(YS,-1,CX0,SX2,0,HT,0);py(YS,-1,EX,CX1,0,HT,0);for(const x of [SX2,EX])box(x-.1,YS-.07,0,x+.1,YS+.1,HT,13);box(SX2,YS-.07,HT-.22,EX,YS+.1,HT,13);py(YS+.1,1,SX2,EX,HT-.1,HT+.6,0);
 for(const [a,b] of [[CX0,SX2-.1],[EX+.1,CX1]]){box(a,YS-.03,0,b,YS,1,1);box(a,YS-.055,0,b,YS,.13,13);box(a,YS-.065,1.01,b,YS,1.05,13)}
 run('x',CX0,1,YE,YS,[[-10.62,-9.28],[-6.57,-5.23]]);run('x',CX1,-1,YE,YS,[[ENG-.56,ENG+.56]]);run('y',YE,1,CX0,CX1,[[OUTX-OUTW-.12,OUTX+OUTW+.12]]);
 for(let k=0;k<2;k++)box(CX0,-9.6+3.9*k,HT-.2,CX1,-9.38+3.9*k,HT,13);
 // windows on the quad side, with the light they throw on the boards
 for(const c of ENV.home?[-9.95]:[-9.95,-5.9]){win('x',CX0,1,c,1.2,.8,2.6);radiator('x',CX0,1,c,.96);moon(CX0+.1,c-.55,0,1.1,2.5,.5);lamp([CX0+.7,c,1.8],1.0,COOL,null,0)}
 // The delivery door replaces the last window on the way back. The hinge
 // sits on the hall side so the leaf clears the stone reveal as it opens.
 if(ENV.home){
  const x=CX0,a=SIDEY-SIDEW,b=SIDEY+SIDEW;
  for(const s of [-1,1]){
   const y=SIDEY+s*SIDEW;
   py(y,-s,x-.2,x,0,SIDEH,13);
   box(x,y,0,x+.07,y+s*.09,SIDEH,13);
  }
  pz(.001,x-.2,a,x,b,2);pz(SIDEH,x-.2,a,x,b,13);
  box(x,a-.09,SIDEH,x+.07,b+.09,SIDEH+.1,13);
  const old=GT;GT=LEAFS;
  box(x+.015,a+.005,.01,x+.065,b-.005,SIDEH-.005,13);
  for(const side of [x+.012,x+.068]){
   px(side,side<x+.05?-1:1,a+.03,b-.03,.03,SIDEH-.03,4,[0,0,1,1]);
   box(side-.004,a+.025,.03,side+.004,b-.025,.24,5);
  }
  tube([[x-.05,b-.13,1],[x+.14,b-.13,1]],.025,5,10);
  for(const u of [x-.05,x+.14])tube([[u,b-.13,1],[u,b-.29,1]],.021,5,10);
  GT=old;
  lamp([x+.7,SIDEY,2.2],.65,WARM,null,0);
 }
 // the English room's door: frame, fanlight, number
 {const x=CX1,y=ENG,X=(a)=>x-a;for(const t of [-1,1])py(y+t*.46,-t,x,x+.2,0,2.15,13);pz(2.15,x,y-.46,x+.2,y+.46,13);pz(.001,x,y-.46,x+.2,y+.46,2);box(X(.085),y-.56,0,x,y-.46,2.2,13);box(X(.085),y+.46,0,x,y+.56,2.2,13);box(X(.085),y-.56,2.15,x,y+.56,2.25,13);box(X(.1),y-.58,2.25,x,y+.58,2.29,13);
  const t=GT;GT=LEAFE;const u=x+.16;px(u,-1,y-.455,y+.455,.012,2.14,4,[0,0,1,1]);px(u+.04,1,y-.455,y+.455,.012,2.14,4,[0,0,1,1]);for(const t of [-1,1])py(y+t*.455,t,u,u+.04,.012,2.14,13);box(u-.006,y-.42,.05,u,y+.42,.25,5);lathe([[.03,0],[.03,.004],[.024,.008],[.011,.01],[.01,.03],[.018,.034],[.027,.044],[.028,.054],[.021,.065],[.001,.07]],(p,q,h)=>[u-h,y+.36+p,1.02+q],5,14);GT=t}
 // the front doors: a heavy oak frame and two leaves
 {const y=YE,a=OUTX-OUTW,b=OUTX+OUTW;box(a-.14,y,0,a,y+.1,OUTH+.14,13);box(b,y,0,b+.14,y+.1,OUTH+.14,13);box(a-.14,y,OUTH,b+.14,y+.1,OUTH+.14,13);box(a-.17,y,OUTH+.14,b+.17,y+.13,OUTH+.19,13);
  pz(.001,a,y-.3,b,y,2);pz(OUTH,a,y-.3,b,y,13);px(a,1,y-.3,y,0,OUTH,13);px(b,-1,y-.3,y,0,OUTH,13);
  for(const [L,s,x0] of [[LEAFL,1,a],[LEAFR,-1,b]]){const t=GT;GT=L;const P=(p,q,r,w,zz,m,d0=0,d1=.05)=>box(x0+s*p,y-.2+d0,q,x0+s*r,y-.2+d1,zz,m);P(.004,.012,OUTW-.003,0,OUTH-.008,13);for(const [z0,z1] of [[.2,.95],[1.15,2.15]])for(const [p,r] of [[.1,.43],[.52,.85]]){P(p,z0,r,0,z1,13,.05,.062);P(p+.05,z0+.05,r-.05,0,z1-.05,13,.062,.072)}
   P(.06,.05,OUTW-.06,0,.17,5,.05,.056);lathe([[.034,0],[.034,.005],[.012,.012],[.011,.045],[.028,.055],[.031,.07],[.02,.085],[.001,.09]],(p,q,h)=>[x0+s*(OUTW-.07)+p,y-.15+h,1.06+q],5,14);GT=t}}
 sconce('x',CX1,-1,-9.9);sconce('x',CX1,-1,-5.6);
 carpet(OUTX-.79,YE+.75,OUTX+.79,-3.0,31);
 // the house's plaque at the foot of the stairs
 picture('x',CX1,-1,-3.55,1.75,1.3,.94,[0,.5,.5,.86]);{const B=onWall('x',CX1,-1,-3.55);for(const t of [-1,1]){B(0,.055,t*.65,t*.71,1.22,2.28,13);B(0,.055,-.65,.65,1.75+t*.47,1.75+t*.53,13)}}});
pendant(OUTX,-4.6,1.7,FL+HT-.14);pendant(OUTX,-10.4,1.6,FL+HT-.14);lamp([-6.35,1.0,1.5],1.1,WARM,null,.02);
props.put('bench',-6.35+1.46,-11.1,FL,-PI/2);props.put('trunk',CX0+.42,-7.95,FL,PI/2);{const st=props.put('plant_stand',CX0+.3,-3.0,FL,PI/2);props.on(st,'bust',0,0,.2)}
props.put('pic_B-18',CX1,-10.95,FL+1.9,-PI/2);props.put('pic_B-21',CX0,-7.6,FL+1.75,PI/2);props.put('pic_B-22',CX0,-8.3,FL+1.75,PI/2);
// where the shader measures the height of panelling and skirting from: the floor you stand on
