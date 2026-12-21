// ---------- the back stair: from the plain green door in the quad's south-west corner straight up to the far end of the second floor ----------
// Part of North Hall's own scene. The quad has the door at (-22, -17.6), in North Hall's own front, and he climbs away from it: here from x -9.15 (door) up to x -2.0 (corridor).
// Painted brick, bare boards, two bulkhead lamps. LEAFG is the green door as it is seen from inside, LEAFC the door to the corridor; join.js hangs and moves them.
const BY=38.2,BY0=37.5,BY1=38.9,BXT=-2.95,BXF=BXT-18*STEP,BXS=-9.15,LEAFG=[],LEAFC=[],BULB=[1,.82,.58],BACK0=lamps.length;
{const wallEnd=(x,dir,z0,h)=>{px(x,dir,BY0,BY-.46,z0,z0+h,51);px(x,dir,BY+.46,BY1,z0,z0+h,51);px(x,dir,BY-.46,BY+.46,z0+2.1,z0+h,51)};
 const lining=(xa,xb,z,m,top)=>{pz(z+.001,xa,BY-.46,xb,BY+.46,52);pz(z+top,xa,BY-.46,xb,BY+.46,m);for(const t of [-1,1])py(BY+t*.46,-t,xa,xb,z,z+top,m)};
 // the corridor's side: the same oak frame and fanlight as the bedroom doors have, but no number
 const X=-HW;box(X,BY-.56,0,X+.085,BY-.46,2.2,13);box(X,BY+.46,0,X+.085,BY+.56,2.2,13);box(X,BY-.56,2.1,X+.085,BY+.56,2.2,13);box(X,BY-.56,2.56,X+.085,BY+.56,2.66,13);box(X,BY-.56,2.2,X+.085,BY-.5,2.56,13);box(X,BY+.5,2.2,X+.085,BY+.56,2.56,13);
 for(const t of [-1,1]){box(X,BY+t*.56,0,X+.1,BY+t*.535,2.2,13);box(X,BY+t*.57,0,X+.1,BY+t*.45,.2,13)}box(X,BY-.6,2.66,X+.125,BY+.6,2.7,13);px(X+.04,1,BY-.5,BY+.5,2.2,2.56,17,[0,0,1,1]);
 lining(X-.2,X,0,13,2.1);wallEnd(X-.2,-1,0,2.97);
 // its door: framed oak, a brass kicking plate and a knob; hung on the stair's side, so that it opens into the stair
 into(LEAFC,()=>{const x=X-.2,a=BY-.455,b=BY+.455;box(x,a,.012,x+.045,b,2.092,13);
  for(const [s,x0] of [[1,x+.045],[-1,x]])for(const [z0,z1] of [[.32,.95],[1.12,1.98]])for(const [p,q] of [[a+.09,BY-.035],[BY+.035,b-.09]]){box(x0,p,z0,x0+s*.008,q,z1,13);box(x0+s*.008,p+.045,z0+.045,x0+s*.014,q-.045,z1-.045,13)}
  box(x+.045,a+.04,.05,x+.05,b-.04,.25,5);for(const [s,x0] of [[1,x+.045],[-1,x]])lathe([[.03,0],[.03,.004],[.011,.01],[.01,.03],[.027,.044],[.021,.065],[.001,.07]],(p,q,h)=>[x0+s*h,b-.07+p,1.04+q],5,14)});
 // the shaft: walls, landings, a ceiling that slopes with the steps
 for(const [y,d] of [[BY0,1],[BY1,-1]])py(y,d,BXS,X-.2,FL,2.97,51);
 pz(0,BXT,BY0,X-.2,BY1,52);pz(FL,BXS,BY0,BXF,BY1,52);pz(2.95,BXT,BY0,X-.2,BY1,7);pz(FL+3.05,BXS,BY0,BXF,BY1,7);quad([BXF,BY0,FL+3.05],[BXT,BY0,2.95],[BXT,BY1,2.95],[BXF,BY1,FL+3.05],7);
 for(let i=0;i<18;i++){const x1=BXT-i*STEP,zt=-(i+1)*RISE;box(x1-STEP-.02,BY0,zt-RISE,x1,BY1,zt-.03,52);box(x1-STEP-.035,BY0,zt-.03,x1,BY1,zt,52);box(x1-STEP-.037,BY-.42,zt-.012,x1-STEP+.012,BY+.42,zt+.003,10)}
 box(BXT-.02,BY0,-RISE,BXT,BY1,-.03,52);box(BXT-.035,BY0,-.03,BXT+.02,BY1,.001,52);
 // an iron handrail on brackets
 {const R=[];for(let k=0;k<=12;k++){const t=k/12;R.push([BXT+.1+(BXF-BXT-.1)*t,BY1-.075,.95+FL*t])}tube(R,.02,10,8);for(let i=0;i<=4;i++){const t=.03+i*.235,x=BXT+.1+(BXF-BXT-.1)*t,z=.91+FL*t;tube([[x,BY1,z-.05],[x,BY1-.05,z-.05],[x,BY1-.075,z-.02]],.008,10,6)}}
 for(const [y,d] of [[BY0,1],[BY1,-1]]){const a=y,b=y+d*.025;quad([BXF,b,FL-.1],[BXT,b,-.1],[BXT,b,.3],[BXF,b,FL+.3],13);quad([BXF,a,FL+.3],[BXT,a,.3],[BXT,b,.3],[BXF,b,FL+.3],13);box(BXS,a,FL,BXF,b,FL+.17,13);box(BXT,a,0,X-.2,b,.17,13)}
 // the outer wall, and the green door that gives on the quad: six boards and three ledges, a bolt, no handle to speak of
 wallEnd(BXS,1,FL,3.07);lining(BXS-.22,BXS,FL,50,2.1);
 into(LEAFG,()=>{const u=BXS-.01,o=u-.045;box(o,BY-.455,FL+.012,u,BY+.455,FL+2.092,50);for(let k=0;k<6;k++)for(const x of [u,o-.006])box(x,BY-.455+k*.1517+.004,FL+.02,x+.006,BY-.455+(k+1)*.1517-.004,FL+2.085,50);
  for(const z of [.3,1.02,1.74])box(u+.006,BY-.41,FL+z,u+.028,BY+.41,FL+z+.13,50);
  box(u+.028,BY-.45,FL+1.06,u+.05,BY-.3,FL+1.1,10);box(o-.009,BY-.42,FL+1.0,o-.006,BY-.375,FL+1.09,10);for(const z of [.33,1.77])tube([[u+.012,BY+.462,FL+z-.05],[u+.012,BY+.462,FL+z+.1]],.012,10,8)});
 // two bulkhead lamps in wire guards, the lower one tired; coat pegs; a mop and bucket that nobody has ever moved
 const bulk=(x,z,i,fl)=>{into(GN,()=>{lathe([[.085,0],[.085,.02],[.07,.03]],(p,q,h)=>[x+p,BY0+h,z+q],10,16);lathe([[.066,.02],[.066,.05],[.045,.085],[.001,.1]],(p,q,h)=>[x+p,BY0+h,z+q],32,16);for(const a of [0,PI/2])tube([-1,-.6,0,.6,1].map(k=>[x+cos(a)*k*.075,BY0+.03+.085*sqrt(max(0,1-k*k)),z+sin(a)*k*.075]),.005,10,5)});lamp([x,BY0+.34,z],i,BULB,{p:[x,BY0+.12,z],r:.42},fl)};
 bulk(-3.55,1.95,1.25,.03);bulk(-8.0,FL+2.2,1.1,.09);
 // the daylight that comes in with the green door (join.js turns it up as the door opens)
 lamp([BXS-1.5,BY-.35,FL+2.2],2.5,COOL,null,0);
 box(-2.75,BY1-.03,1.62,-2.15,BY1,1.7,13);for(const x of [-2.65,-2.45,-2.25])lathe([[.012,0],[.012,.07],[.022,.075],[.001,.09]],(p,q,h)=>[x+p,BY1-.03-h,1.66+q],5,8);
 lathe([[.001,0],[.12,0],[.15,.27],[.155,.275],[.14,.26],[.112,.02],[.001,.02]],up(-8.88,BY0+.19,FL),10,18);tube([[-8.88,BY0+.19,FL+.06],[-8.72,BY0+.05,FL+1.4]],.013,13,7);
 lathe([[.03,1.0],[.034,1.02],[.05,1.1],[.07,1.2],[.06,1.21],[.001,1.2]].map(([r,h])=>[r,h-1]),(p,q,h)=>[-8.88+p,BY0+.19+q,FL+.02+h],16,12)}
