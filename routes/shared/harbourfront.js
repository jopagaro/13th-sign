// ---------- HARBOURFRONT: a harbour-side road, for any page that drives along a quay (24 Dec: first for the Long Way Home's harbour front) ----------
// The inner harbour's road under the Presidio woods: a promenade on the water side with a railing and lamp standards, the quay wall down to the water,
// moorings (pontoons, masts, a riding light on each), a few late bars on the land side with their names lit, and the woods rising behind them (the
// page lays the ground: this builds only what stands along the road). Written against the racekit page's own line (at, heading, height) and Going
// Home's building kit (../going-home/landmarks.js kit(): q, post, fbox, glow, dot, lantern, board), so any page with those can use it.
//   HARBOURFRONT.build(K, o)   once, while the page builds: everything along metres o.a to o.b
//   HARBOURFRONT.side(K, o, s) every 2 m of the road from the page's roadside(): the pavements, the kerbs, the railing
// o: {a, b: metres; side: -1 the water on the left, +1 on the right; seaZ: the water's height; wide(s): the paved half width;
//     bars: [[name, share of the stretch], ...]; woods: plant a few trees at the back of the pavement}
const HARBOURFRONT=(()=>{
 const DARKI=[.055,.062,.06],STONE=[.42,.40,.37],PAVE=[.22,.21,.2],KERB=[.4,.4,.41],SOD=[1,.62,.27],WARM=[1,.7,.36];
 const walk=4.2;                                   // the promenade's width, kerb to railing
 function side(K,o,s){
  const {q,post}=K,b=s+2,W=o.wide(s),W2=o.wide(b),kz=.16;if(s<o.a-2||s>o.b+2)return;
  for(const e of [-1,1]){const E=(t,x,z=0)=>at(t,e*x,z),water=e===o.side;
   // the kerb and the pavement; on the water side the promenade to the railing, its edge stone, the quay wall down to the water
   q(E(s,W),E(b,W2),E(b,W2,kz),E(s,W,kz),[.34,.34,.35],16);q(E(s,W,kz),E(b,W2,kz),E(b,W2+.25,kz),E(s,W+.25,kz),KERB,16);
   const far=water?walk:3.4;q(E(s,W+.25,kz),E(b,W2+.25,kz),E(b,W2+far,kz),E(s,W+far,kz),water?[.24,.22,.2]:PAVE,28,[W,s,W+far,b]);
   if(water){const x=W+walk,x2=W2+walk,zs=(t)=>o.seaZ-height(t)-.3;
    q(E(s,x,kz),E(b,x2,kz),E(b,x2+.45,kz),E(s,x+.45,kz),STONE,16);
    q(E(s,x+.45,kz),E(b,x2+.45,kz),E(b,x2+.45,zs(b)),E(s,x+.45,zs(s)),mul(STONE,.8),27,[s,0,b,4]);
    // the railing: posts every 2 m, two rails, painted dark green
    post(E(s,x+.2,kz),E(s,x+.2,1.1),.03,DARKI,4);post(E(s,x+.2,1.05),E(b,x2+.2,1.05),.03,DARKI,4);post(E(s,x+.2,.55),E(b,x2+.2,.55),.02,DARKI,4)}
   else{const x=W+3.4,x2=W2+3.4;q(E(s,x,kz),E(b,x2,kz),E(b,x2,kz+.5),E(s,x,kz+.5),STONE,16);q(E(s,x,kz+.5),E(b,x2,kz+.5),E(b,x2+.4,kz+.5),E(s,x+.4,kz+.5),mul(STONE,1.1),16)}}
 }
 function build(K,o){
  const {q,post,fbox,glow,dot}=K,a=o.a,b=o.b,L=b-a,w=o.side;
  // lamp standards: lanterns along the railing, a little further apart on the land side
  for(let s=a+12;s<b;s+=24){const W=o.wide(s);K.lantern(at(s,w*(W+walk-.4)),s,4.2,18);if((s-a)%48===12)K.lantern(at(s,-w*(W+2.6)),s,4,0)}
  // moorings: pontoons out from the quay wall, boats along them, a mast and a riding light on each
  for(let s=a+60;s<b-40;s+=70){if((s*7.31)%1<.25)continue;const W=o.wide(s),x0=W+walk+.5,z=o.seaZ-height(s)+.35,F=K.frame(at(s,w*x0,z),heading(s)+(w<0?-PI/2:PI/2));
   fbox(F,-.9,.9,0,34,-.4,0,[.3,.27,.23],22);for(let v=5;v<34;v+=6)for(const u of [-1,1]){if(((s+v+u)*3.7)%1<.3)continue;const B=K.frame(F(u*3.2,v,0),heading(s)+(w<0?-PI/2:PI/2));
    fbox(B,-1.1,1.1,-3.6,3.6,-.6,.55,[.78,.78,.76],5,[.6,.6,.58]);fbox(B,-.7,.7,-1.4,.9,.55,1.4,[.7,.72,.74],5);post(B(0,.6,.55),B(0,.6,9+((s+v)*1.3)%5),.05,[.6,.6,.62],4);dot(B(0,.6,9.4+((s+v)*1.3)%5),[1,.95,.85],.6)}}
  // the bars: low lit fronts on the land side, awnings, a name each, a warm light on the pavement
  for(const [name,f] of o.bars||[]){const s=a+L*f,W=o.wide(s),F=K.frame(at(s,-w*(W+3.9)),heading(s)+(w<0?PI/2:-PI/2)),h=7+((s*1.7)%1)*4,c=[.3+((s*3.1)%1)*.15,.2,.16];
   fbox(F,-9,9,0,14,-.2,h,c,11,[.1,.1,.1],5);fbox(F,-7,7,-.05,0,.5,2.9,[1.1,.75,.4],7);fbox(F,-8,8,-1.6,0,3.1,3.3,[.5,.12,.1],5);
   q(F(-4,-.08,3.5),F(4,-.08,3.5),F(4,-.08,4.6),F(-4,-.08,4.6),[1.6,1.25,.7],7);glow(s,F(0,-1.2,2.2),WARM,2,24);dot(F(0,-.2,4),WARM,1.2)}
  // the woods: a few trees at the back of the land-side pavement, the slope's own woods behind (the page's ground)
  if(o.woods)for(let s=a+8;s<b;s+=11){if(((s*5.17)%1)<.35)continue;const W=o.wide(s),p=at(s,-w*(W+5+((s*2.3)%1)*6),-.2),h=9+((s*9.1)%1)*9,c=[.42,.55,.5];
   for(let i=0;i<2;i++){const an=s+i*1.57,u=[cos(an)*h*.33,sin(an)*h*.33,0];q(add(sub(p,u),[0,0,h]),add(add(p,u),[0,0,h]),add(p,u),sub(p,u),c,2,[.01,0,.46,1])}}
 }
 return {build,side}})();
