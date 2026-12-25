// ---------- THE CRAB POT, outside (visual-sat-sun, 24 Dec 2026): Saturday's lunch (this page) and Sunday's terms (../rivalry, which loads this file) ----------
// Written in Saturday's metres (CRABPOT in places.js). On the Rivalry page at0/heading0 are Saturday's at/heading; here they are the road's own.
// What was wrong: the terrace's gravel and the deck under the long table lie at .15 over the road, the ground there is .22 to .48 (it rises to the
// house), so the lawn came up through all of it and the tables stood in grass. Now:
//   - the terrace is crushed shell over the ground itself (laid on it, 3 cm up), from the rope at the pavement to the front wall and down both sides
//     of the house, edged with a timber board along the pavement
//   - two patio heaters (green enamel, a reflector hood, the burner lit) for an October lunch by the water
//   - two café tables (pedestal, two slatted chairs each) with four of the village's strangers sitting at them over chowder and a beer
//   - half-barrel planters of rust and yellow chrysanthemums at the door and along the rope
// On Sunday the walker stands on the shell (vssTerrace, read by ../rivalry/people.js zAt) and does not walk through the new things (BLOCK).
const VSSC={
 // the café tables: [Saturday metre from the house's middle, x], and who sits there (crowd.js FOLK index), the chair on the near side first
 cafe:[[-10.6,13.4,[3,1]],[11.6,13.3,[0,5]]],
 heaters:[[-3.4,11.55],[4.3,11.6],[-9.4,14.6]],
 barrels:[[-1.9,15.0],[1.9,15.0],[-12.8,11.15],[12.9,11.15],[-14.4,13.6]],
 SHELL:[.60,.57,.50],EDGE:[.52,.44,.36],ENAMEL:[.15,.24,.19],
 box:[]};
const VSSAT=(s,x,z=0)=>typeof at0==='function'?at0(s,x,z):at(s,x,z),VSSHD=s=>typeof heading0==='function'?heading0(s):heading(s),VSSHT=s=>typeof height0==='function'?height0(s):height(s);
// the shell's height over the road at Saturday's s, x (0.15 off the terrace: the old deck level)
function vssShellZ(s,x){const [cs]=CRABPOT.house;if(abs(s-cs)>13.2||x<10.7||x>22.9)return .15;const p=VSSAT(s,x);return max(ground(p[0],p[1])-VSSHT(s),.16)+.03}
// for ../rivalry/people.js (its own s and x: x the other way, s by OLD)
function vssTerrace(s,x){return typeof OLD==='function'?vssShellZ(OLD(s),-x):vssShellZ(s,x)}
function vssCrab(){
 if(typeof location==='object'&&/novss/.test(location.hash))return;   // #novss: the page as it was, for before-and-now pictures

 const {q,post,box,group}=K,[cs,cx]=CRABPOT.house,Z=vssShellZ,P=(s,x,dz=0)=>VSSAT(s,x,Z(s,x)+dz),FR=(s,x,a=0)=>K.frameAt(P(s,x),VSSHD(s)+a);
 group({from:3900,far:220},()=>{
  // the shell: tiles of .8 m laid on the ground; in front out to the rope, then the two side yards
  const tile=(s0,s1,x0,x1)=>{for(let s=s0;s<s1-.01;s+=.8)for(let x=x0;x<x1-.01;x+=.8){const a=min(s+.8,s1),b=min(x+.8,x1);
    q(P(s,x),P(a,x),P(a,b),P(s,b),mulc(VSSC.SHELL,.9+.18*hsh(s*3.1,x*1.7)),21,[x*.7,s*.7,b*.7,a*.7])}K.put()};
  tile(cs-13,cs+13,10.78,15.5);tile(cs-9.4,cs-6.2,15.5,22.8);tile(cs+6.2,cs+9.4,15.5,22.8);
  // the timber edge along the pavement
  for(let s=cs-13;s<cs+13-.01;s+=2){const a=s+2;q(VSSAT(s,10.74,.30),VSSAT(a,10.74,.30),VSSAT(a,10.74,.05),VSSAT(s,10.74,.05),VSSC.EDGE,11,[s,0,a,.25]);q(VSSAT(s,10.74,.30),VSSAT(a,10.74,.30),VSSAT(a,10.84,.30),VSSAT(s,10.84,.30),mul(VSSC.EDGE,1.1),11,[s,0,a,.1])}
  // patio heaters
  for(const [ds,x] of VSSC.heaters){const s=cs+ds,F=FR(s,x),E=VSSC.ENAMEL;
   post(F(0,0,0),F(0,0,.08),.27,E,12,.25,16);post(F(0,0,.08),F(0,0,.75),.11,E,10,.07,16);post(F(0,0,.75),F(0,0,2.05),.035,[.62,.64,.62],8,.035,16);
   post(F(0,0,2.05),F(0,0,2.28),.10,[.30,.30,.30],10,.10,16);post(F(0,0,2.12),F(0,0,2.24),.105,[1.9,.85,.30],10,.105,19);   // the burner's glowing mesh
   post(F(0,0,2.30),F(0,0,2.42),.08,E,14,.47,16);post(F(0,0,2.42),F(0,0,2.45),.47,E,14,.42,16);post(F(0,0,2.45),F(0,0,2.52),.05,[.62,.64,.62],6,.02,16);
   VSSC.box.push([s,x,.32,.32])}
  // café tables and chairs (painted wood, slatted), lunch on the table
  for(const [ds,x] of VSSC.cafe){const s=cs+ds,F=FR(s,x);
   post(F(0,0,0),F(0,0,.03),.25,[.18,.18,.19],10,.24,16);post(F(0,0,.03),F(0,0,.71),.035,[.20,.20,.21],8,.035,16);
   post(F(0,0,.71),F(0,0,.745),.36,[.95,.93,.88],16,.36,11);
   // two bowls, two glasses of beer, a basket of bread, salt
   for(const e of [-1,1]){const o=F(0,e*.17,.745);post(o,add(o,[0,0,.05]),.06,[.95,.94,.9],10,.085,5);post(add(o,[0,0,.05]),add(o,[0,0,.056]),.075,[1.2,1.08,.78],10,.075,5);
    const g=F(e*.15,e*.08,.745);post(g,add(g,[0,0,.15]),.033,[1.25,.85,.32],8,.038,7)}
   {const o=F(-.14,-.04,.745);box(K.frameAt(o,VSSHD(s)+.4),-.07,-.05,0,.07,.05,.06,[.75,.55,.32],11,.3)}
   for(const e of [-1,1]){const G=K.frameAt(P(s+e*.58,x),VSSHD(s)+(e<0?0:PI)),W2=[.94,.92,.86];
    for(const [u,v] of [[-.2,-.2],[.2,-.2],[-.2,.2],[.2,.2]])post(G(u,v,0),G(u*.92,v*.92,.45),.016,W2,5,.016,11);
    for(let i=0;i<5;i++)box(G,-.22,-.22+i*.09,.44,.22,-.15+i*.09,.47,W2,11,.5);
    for(const u of [-.2,.2])post(G(u,-.22,.45),G(u,-.27,.92),.017,W2,5,.017,11);
    for(let i=0;i<3;i++)box(G,-.22,-.27,.6+i*.12,.22,-.24,.68+i*.12,W2,11,.5)}
   VSSC.box.push([s,x,1.0,.55])}
  // half-barrel planters with chrysanthemums
  for(const [ds,x] of VSSC.barrels){const s=cs+ds,F=FR(s,x),W1=[.62,.44,.30];post(F(0,0,0),F(0,0,.42),.30,W1,12,.33,11);for(const z of [.07,.34])post(F(0,0,z),F(0,0,z+.035),.32,[.24,.25,.26],12,.335,16);
   post(F(0,0,.4),F(0,0,.43),.31,[.22,.16,.10],12,.31,21);
   for(let i=0;i<22;i++){const a=i*2.39996,r=.27*sqrt((i+.5)/22),o=F(cos(a)*r,sin(a)*r,.44+.12*(1-r/.27)),c=[[1.35,.55,.16],[1.3,.98,.25],[1.1,.32,.12]][i%3];post(o,add(o,[0,0,.08]),.065,c,6,.03,5)}
   for(let i=0;i<8;i++){const a=i*.785,o=F(cos(a)*.26,sin(a)*.26,.42);post(o,add(o,[cos(a)*.06,sin(a)*.06,.1]),.05,[.25,.40,.18],5,.01,4)}
   VSSC.box.push([s,x,.36,.36])}
 });
 // the four at the café tables: the village's strangers (crowd.js ONLOOKERS), sitting
 if(typeof ONLOOKERS!=='undefined'&&typeof FOLK!=='undefined'){let k=0;for(const [ds,x,w] of VSSC.cafe){const s=cs+ds;[-1,1].forEach((e,j)=>{const t=s+e*.58,o={p:P(t,x),h:VSSHD(s)+(e<0?0:PI),who:FOLK[w[j]%FOLK.length],ph:hsh(k++,17),clip:'sit'};if(typeof OLD==='function')o.s=OLD(t);
   if(typeof RIDER==='object'&&RIDER.who[o.who]&&RIDER.who[o.who].I&&RIDER.who[o.who].I.clips&&!RIDER.who[o.who].I.clips.sit)o.clip='stand';ONLOOKERS.push(o)})}}
}
// Sunday: the new things stand in the walker's way (../rivalry/people.js blocks(), its s and x)
if(typeof blocks==='function'&&typeof BLOCK!=='undefined'&&typeof OLD==='function'){const b0=blocks;blocks=function(){b0();
 for(const [s,x,ds,dx] of VSSC.box){const R=VSSRIV(s);BLOCK.push([R-ds,R+ds,-x+dx,-x-dx])}}}
// Saturday's metre to the Rivalry's own (OLD the other way: the page's s runs uphill)
function VSSRIV(s){if(typeof M==='object'&&M.crab!==undefined&&typeof OLD==='function'){const k=OLD(M.crab+1)-OLD(M.crab);return M.crab+(s-OLD(M.crab))/k}return s}
