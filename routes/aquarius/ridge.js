// ---------- AQUARIUS: the farm country over the Ridge (w4-boatyards, polish wave 4, 23 Dec 2026) ----------
// Above the redwoods the road comes out on Blackwood Ranch's grass: an old rock wall along the left (the ranch fence stays on the bay side, so the
// look right at Vista Point is all bay), the ranch's gate with its name over it, field gates and mailboxes, rock breaking through the grass, live oaks
// gathered in the folds and a few valley oaks alone on the slopes, a row of blue gums the ranchers planted against the wind, hedges of coyote brush.
// Down the far side to the bay road the wall and the gates go on along the right. The pieces are ../shared/rural.js; the cattle are coastkit's (dress.js).
const RIDGE_GATES=[[3330,-1,'ranch'],[3712,-1],[4425,1,2],[5060,1,3],[5480,1]];
function ridgeDress(){const R={at,heading,ground};if(typeof RURAL==='undefined')return;
 const lvl=(s,x,lim)=>{const p=at(s,x);return abs(ground(p[0],p[1])-height(s))<lim};
 const skip=s=>abs(s-A.view)<95||s>A.fin-40&&s<A.fin+150||RIDGE_GATES.some(([g])=>abs(s-g)<3.2);
 // ----- the walls and the gates -----
 K.group({from:2300,to:6400,far:460},()=>{
  RURAL.wall(R,2985,3990,-10.4,{ok:(s,x)=>!skip(s)&&lvl(s,x,6)});K.put();
  RURAL.wall(R,4170,5660,10.4,{ok:(s,x)=>!skip(s)&&lvl(s,x,6)});K.put();
  for(const [s,e,m] of RIDGE_GATES){RURAL.gate(R,s,e*10.4,{open:m==='ranch',mail:typeof m==='number'?m:0});
   if(m==='ranch'){// the ranch gate: two tall posts and a beam, the name board hung from it on chains
    const F=(p=>(p[2]=ground(p[0],p[1]),K.frameAt(p,heading(s))))(at(s,e*10.4)),[u0,v0,u1,v1]=[.002,19/20+.002,.498,1-.002];for(const v of [-2.25,2.25])K.box(F,-.16,v-.16,-.5,.16,v+.16,4.6,[.52,.44,.36],5);
    K.box(F,-.14,-2.9,4.45,.14,2.9,4.75,[.48,.40,.33],5);for(const v of [-1.3,1.3])K.post(F(0,v,4.45),F(0,v,3.95),.01,[.2,.2,.2],3);
    K.q(F(-.03,-1.5,3.95),F(-.03,1.5,3.95),F(-.03,1.5,3.2),F(-.03,-1.5,3.2),[1,1,1],6,[u1,v0,u0,v1]);K.q(F(.03,1.5,3.95),F(.03,-1.5,3.95),F(.03,-1.5,3.2),F(.03,1.5,3.2),[1,1,1],6,[u1,v0,u0,v1]);
    K.box(F,-.05,-1.55,3.18,.05,1.55,3.2,[.3,.24,.2],5)}}
  // the OPEN RANGE board before the ranch, on the right
  RURAL.sign(R,2930,7.8,[.502,19/20+.002,.998,1-.002],2.2,.55,1.2);RURAL.sign(R,4120,-7.8,[.502,19/20+.002,.998,1-.002],2.2,.55,1.2,PI);
 });
 // ----- hedges along stretches of the wall, and where the far side's wall runs out -----
 K.group({from:2300,to:6400,far:520},()=>{
  for(const [a,b,x] of [[3020,3120,-12.4],[3440,3660,-12.4],[3800,3930,-12.6],[4600,4880,12.4],[5200,5420,12.6]]){RURAL.hedge(R,a,b,x,{ok:(s,x)=>!skip(s)&&lvl(s,x,7)});K.put()}});
 // ----- rock in the grass, oaks in the folds and alone, the blue gums -----
 K.group({from:2300,to:6400,far:1100},()=>{
  for(let i=0;i<34;i++){const h=RURAL.h1(i,71),s=2960+h*2760,e=RURAL.h1(i,72)<(s<4060?.75:.45)?-1:1,x=e*(18+RURAL.h1(i,73)**1.3*120);if(skip(s)||e>0&&s<4060&&abs(s-A.view)<260)continue;
   const p=at(s,x),z=ground(p[0],p[1]);if(e>0&&s<4060&&z>height(s)-6)continue;if(z<WZ+3)continue;RURAL.outcrop(R,p[0],p[1],1.0+RURAL.h1(i,74)*2.4);if(i%4===3)K.put()}
  K.put();
  RURAL.oaks(R,2960,4000,-1,34,170,{step:10,lone:.035,fold:.8});K.put();
  RURAL.oaks(R,4160,5700,1,22,170,{step:10,lone:.04,fold:.8});K.put();
  RURAL.oaks(R,4160,5700,-1,70,170,{step:12,lone:.0,fold:1.4});K.put();
  {const a=at(3560,-46),b=at(3536,-210);RURAL.windbreak(R,[[a[0],a[1]],[b[0],b[1]]],{h:15,cypress:1,every:5.5});K.put()}
  {const a=at(4720,40),b=at(4760,190);RURAL.windbreak(R,[[a[0],a[1]],[b[0],b[1]]],{h:30});K.put()}
 })}
