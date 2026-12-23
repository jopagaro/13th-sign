// ---------- TAURUS: the working vineyard round the lap (w3-valley, 23 Dec). What a Napa or Sonoma estate has standing in and by its vines in October:
// frost fans over the blocks, owl boxes on poles, block boards at the lanes, a harvest crew's camp, heritage oaks left standing in the rows,
// the irrigation pond and its pump house at the dip, a lone oak and a bench at the top of the hill, a power line along the county road and the east side,
// stones and weeds along the dirt. Everything is placed from Taurus's own line and from hsh() or its own stream of rnd() (the page's seed is put back
// afterwards), so nothing else on the page moves. estatePre() runs before vines() (it keeps the rows off the places it needs); estateDress() after them.
// Sagittarius loads this file too and calls only estateTall() (the fans and the power line, seen across the vines from the yard and the north track).
const EST={
 // [lap s, side (+1 right = inside the lap), metres from the middle of the road, crown radius]: valley oaks left standing in the rows
 oaks:[[330,1,17,8.5],[1300,-1,19,9],[1640,1,16,7.5],[2470,-1,18,9.5],[2730,1,19,8]],
 camp:[1830,1,16],          // the pickers' camp on a gravel pad at a lane: flatbed with bins, a canopy, a table, the porta-john
 pond:[2240,-1,46,20],      // the pond at the dip: centre [s, side, out], radius
 top:[700,-1,24],           // the lone oak and the bench at the top of the hill
 rose:[.42,.58,.36]
};
const ESTP=(s,e,d)=>at(s,e*d);
// keep the rows (and the country's scrub) off the places that need the ground
function estatePre(){for(const [s,e,d,r] of EST.oaks){const p=ESTP(s,e,d);CLEAR.push([p[0],p[1],r*.9])}
 {const [s,e,d]=EST.camp,p=ESTP(s,e,d);CLEAR.push([p[0],p[1],15])}{const [s,e,d,r]=EST.pond,p=ESTP(s,e,d);CLEAR.push([p[0],p[1],r+10])}{const [s,e,d]=EST.top,p=ESTP(s,e,d);CLEAR.push([p[0],p[1],14])}}
// is a world point clear of every road by m metres (Taurus's roads, and on the Sagittarius page its own as well)
function estRoom(x,y,m){if(nearest(x,y)[0]<m)return false;if(typeof nearM==='function'&&(nearM(x,y)[0]<m||nearC(x,y)[0]<m))return false;return true}
const GALV=[.66,.67,.68],FANPAINT=[.86,.52,.12],POLEW=[.40,.32,.25];
// a frost fan (wind machine): a galvanised tower, the engine box at its foot, a gearbox and a two-bladed propeller on top facing over the blocks
function frostFan(x,y,a){const z=ground(x,y),H=10.6,{post,box,q}=K,F=K.frameAt([x,y,z],a);
 post(F(0,0,-.4),F(0,0,H),.17,GALV,8,.12,16);for(const [u,v] of [[-.9,-.9],[.9,-.9],[.9,.9],[-.9,.9]])post(F(u,v,-.3),F(u*.12,v*.12,2.4),.035,GALV,4,.03,16);
 box(F,-.55,-1.4,0,.55,-.35,1.05,FANPAINT,16);box(F,-.5,-1.35,1.05,.5,-.4,1.18,mulc(FANPAINT,.8),16);box(F,-.6,-1.45,-.05,.6,-.3,.08,[.30,.30,.31],16);
 post(F(0,-.4,.95),F(0,-.12,1.6),.05,[.20,.20,.21],5);
 box(F,-.22,-.3,H-.05,.22,.45,H+.38,[.44,.45,.46],16);const hub=F(0,-.42,H+.16);post(F(0,-.3,H+.16),hub,.09,[.3,.3,.32],8,.07,16);
 const t=hsh(x,y)*PI,B=[cos(t),sin(t)];for(const e of [-1,1]){const tip=[e*B[0]*2.9,e*B[1]*2.9],w=[-B[1]*.22,B[0]*.22];
  const P=(r,s)=>F(r*e*B[0]+s*w[0],-.45-s*.06,H+.16+r*e*B[1]+s*w[1]);q(P(.15,-1),P(2.9,-.55),P(2.9,.7),P(.15,1),[.74,.75,.76],16);q(P(.15,1),P(2.9,.7),P(2.9,-.55),P(.15,-1),[.62,.63,.64],16)}}
// an owl box on a pole: barn owls keep the gophers down
function owlBox(x,y,a){const z=ground(x,y),F=K.frameAt([x,y,z],a),{post,box,q}=K;post(F(0,0,-.4),F(0,0,4.2),.05,POLEW,5,.045,11);
 box(F,-.24,-.2,4.15,.24,.2,4.7,[.70,.60,.46],11,.6);q(F(-.3,-.3,4.72),F(.3,-.3,4.72),F(.3,.3,4.86),F(-.3,.3,4.86),[.42,.40,.38],12);
 q(F(-.07,-.205,4.46),F(.07,-.205,4.46),F(.07,-.205,4.32),F(-.07,-.205,4.32),[.04,.03,.03],5)}
// a wooden power pole: cross-arm, insulators; wires sag to the last one
function powerLine(pts){K.group({far:1500},()=>{let last=null;for(let i=0;i<pts.length;i++){const p=pts[i];if(!p){last=null;continue}const [x,y,h]=p,z=ground(x,y),top=[x,y,z+9.4];
  K.post([x,y,z-.6],top,.15,POLEW,6,.11,11);const F=K.frameAt(top,h);K.box(F,-1.25,-.06,-.7,1.25,.06,-.56,[.34,.28,.21],11);for(const u of [-1.1,-.35,1.1])K.post(F(u,0,-.56),F(u,0,-.36),.045,[.42,.55,.52],5);
  if(i%5===2)K.post(F(.45,.25,-2.4),F(.45,.25,-1.4),.28,[.50,.51,.52],8,.28,16);
  if(last)for(const u of [-1.1,-.35,1.1]){const A1=last(u,0,-.38),B1=F(u,0,-.38);let pr=A1;for(let k=1;k<=8;k++){const t=k/8,q=lerp(A1,B1,t);q[2]-=1.0*4*t*(1-t);K.post(pr,q,.014,[.07,.07,.07],3);pr=q}}
  last=F;if(i%8===7)K.put()}})}
// the tall things, seen across the whole estate (Taurus and Sagittarius): the fans over the blocks, the power line
function estateTall(){
 K.group({far:2200},()=>{const spots=[];for(let s=260;s<finish-200;s+=420){const p=at(s,44+12*hsh(s,1));spots.push([p[0],p[1]])}let n=0;   // over the blocks the lap runs past, 40-60 m in
  for(const [x,y] of spots){if(!inLap(x,y)||!estRoom(x,y,22)||keepOff(x,y))continue;frostFan(x,y,hsh(y,x)*TAU);if(++n%3===0)K.put()}});
 // the county road's line, on its right, then on along the lap's east side outside the vines' edge
 const L=[];for(let s=roadStart+40;s<A.gate-30;s+=46){const p=at(s,10.8);L.push(estRoom(p[0],p[1],9)?[p[0],p[1],heading(s)]:null)}
 L.push(null);for(let s=880;s<2120;s+=48){const p=at(s,-12.5);L.push(estRoom(p[0],p[1],10)?[p[0],p[1],heading(s)]:null)}
 powerLine(L)}
// a valley oak left standing in the vines, the ground under it bare and leafy
function estOak(x,y,r){const z=ground(x,y);if(typeof TREES!=='undefined')TREES.valleyOak(x,y,z,r);else oak(x,y,z,r,true)}
function estateDress(){const keep=seed;seed=19371014;
 try{
  estateTall();
  K.group({far:1400},()=>{for(const [s,e,d,r] of EST.oaks){const p=ESTP(s,e,d);estOak(p[0],p[1],r);K.put()}
   {const [s,e,d]=EST.top,p=ESTP(s,e,d);estOak(p[0],p[1],10.5);const F=K.frameAt([p[0]+e*4,p[1]+3,ground(p[0]+e*4,p[1]+3)],heading(s)+PI/2);
    for(const v of [-.8,.8])K.box(F,-.22,v-.05,-.2,.22,v+.05,.45,[.30,.26,.22],11);K.box(F,-.24,-1.05,.42,.24,1.05,.48,[.62,.50,.36],11,1);K.box(F,.2,-1.05,.48,.26,1.05,.92,[.62,.50,.36],11,1)}
   K.put()});
  // owl boxes, block boards and stones along the lap
  K.group({far:700},()=>{for(let s=120;s<finish-140;s+=150){const e=hsh(s,3)<.55?1:-1,p=at(s,e*7.4);if(!estRoom(p[0],p[1],6.6)||keepOff(p[0],p[1]))continue;owlBox(p[0],p[1],heading(s)+(e>0?PI/2:-PI/2))}
   if(typeof blockBoard==='function')for(let s=200,i=0;s<finish-160;s+=260,i++){const e=i%2?1:-1,p=at(s,e*6.9);if(!estRoom(p[0],p[1],6.2)||keepOff(p[0],p[1]))continue;blockBoard(s,e,i%6)}
   K.put();
   for(let s=40;s<finish-20;s+=6){if(s%120===0)K.put();for(const e of [-1,1]){if(hsh(s,e+7)>.34)continue;const d=6.3+1.4*hsh(e,s),p=at(s+3*hsh(s,e),e*d);if(keepOff(p[0],p[1])||!estRoom(p[0],p[1],6))continue;
    const z=ground(p[0],p[1]),k=hsh(s*1.7,e);if(k<.45)boulder(p[0],p[1],z-.12,.12+.22*hsh(e,s*3),floor(s*7+e),[.74,.68,.58]);else if(k<.8){for(let j=0;j<4;j++){const u=p[0]+(hsh(s,j)-.5)*1.6,v=p[1]+(hsh(j,s)-.5)*1.6;tuft(u,v,ground(u,v),.35+.4*hsh(j,s+1),mul(GOLD[j%4],.85))}}
    else shrub(p[0],p[1],z-.05,.35+.3*hsh(s,e+2),[.62,.58,.40],2,7)}}});
  // post-and-rail fence, dark-stained, along the estate's frontage stretches of the lap: the edges read as built, and the posts tick past at speed
  K.group({far:520},()=>{for(const [s0,s1,e] of [[110,690,-1],[1460,2090,1],[2300,2850,-1]]){let last=null;for(let s=s0;s<=s1;s+=3.2){const p=at(s,e*7.5);if(!estRoom(p[0],p[1],7)||keepOff(p[0],p[1])){last=null;continue}
    const z=ground(p[0],p[1]),c=[.36,.30,.25];K.post([p[0],p[1],z-.4],[p[0],p[1],z+1.25],.07,c,4,.065,11);if(last)for(const h of [.62,1.08]){K.post([last[0],last[1],last[2]+h],[p[0],p[1],z+h],.045,mulc(c,1.08),4,.045,11)}last=[p[0],p[1],z];if(round(s)%96===0)K.put()}K.put()}});
  camp();pond();
 }finally{seed=keep}}
// a board at the end of a lane: the block's number and its grape, on two posts (rows 4-9 of the signs picture)
function blockBoard(s,e,i){const F=K.frameAt(at(s,e*6.9),heading(s)+(e>0?0:0)),{post,q}=K,w=1.7,h=.21,z=1.05;
 for(const u of [-.7,.7])post(F(u,.03,-.4),F(u,.03,z+h+.05),.035,[.86,.84,.80],4,.035,5);
 q(F(-w/2,0,z+h),F(w/2,0,z+h),F(w/2,0,z),F(-w/2,0,z),[1,1,1],6,rowUV(4+i));q(F(w/2,.02,z+h),F(-w/2,.02,z+h),F(-w/2,.02,z),F(w/2,.02,z),[.8,.78,.74],5)}
// the pickers' camp: gravel, a flatbed lorry with bins of fruit, stacks of empty bins, a canopy, a table with a cooler, the porta-john
function camp(){const [s,e,d]=EST.camp,{box,post,q,q4}=K;K.group({far:1000},()=>{const h=heading(s),c=at(s,e*d);c[2]=ground(c[0],c[1]);const F=K.frameAt(c,h),z=c[2];
 const Z=(u,v)=>{const p=F(u,v);return ground(p[0],p[1])};
 for(let u=-11;u<11;u+=2)for(let v=-11;v<11;v+=2){const P=(a,b)=>{const p=F(a,b);p[2]=Z(a,b)+.03;return p},col=(a,b)=>[1,clamp((hypot(a,b)-8)/3),.2,1];
  if(hypot(u+1,v+1)>11.5)continue;q4(P(u,v),P(u+2,v),P(u+2,v+2),P(u,v+2),[c[0]+u,c[1]+v],[c[0]+u+2,c[1]+v],[c[0]+u+2,c[1]+v+2],[c[0]+u,c[1]+v+2],[col(u,v),col(u+2,v),col(u+2,v+2),col(u,v+2)],26,[0,0,1])}
 // the flatbed: cab, chassis, deck, six bins of dark grapes
 {const T=K.frameAt(F(-2,1,0),h+.15),zt=Z(-2,1)-z,W=[.9,.9,.88],CB=[.86,.84,.80];
  for(const [v,ww] of [[-2.6,1],[1.4,1],[2.6,1]])for(const u of [-1,1])post(T(u*1.05,v,zt+.45),T(u*1.3,v,zt+.45),.45,[.07,.07,.08],12,.45,16);
  box(T,-1.1,-3.4,zt+.6,1.1,-1.6,zt+2.6,W,16);q(T(-1.0,-3.41,zt+2.4),T(1.0,-3.41,zt+2.4),T(1.0,-3.41,zt+1.6),T(-1.0,-3.41,zt+1.6),[.12,.16,.2],7);box(T,-1.12,-3.45,zt+.55,1.12,-3.3,zt+.9,[.25,.25,.26],16);
  box(T,-.5,-1.6,zt+.5,.5,3.3,zt+.85,[.12,.12,.13],16);box(T,-1.25,-1.55,zt+.95,1.25,3.4,zt+1.1,[.55,.42,.30],11,.8);
  for(let i=0;i<6;i++){const u=(i%2)?.6:-.6,v=-.95+floor(i/2)*1.3;box(T,u-.56,v-.56,zt+1.1,u+.56,v+.56,zt+1.85,CB,16);q(T(u-.5,v-.5,zt+1.78),T(u+.5,v-.5,zt+1.78),T(u+.5,v+.5,zt+1.78),T(u-.5,v+.5,zt+1.78),[.20,.06,.12],27,[0,0,1])}}
 // stacks of empty bins, white and blue
 for(let i=0;i<9;i++){const u=4+(i%3)*1.25,v=-6+floor(i/3)*1.25,zz=Z(u,v)-z,G2=K.frameAt(F(u,v,zz),h+(hsh(i,2)-.5)*.12);for(let k=0;k<1+(i%3===1?2:1);k++){const cc=(i+k)%4?[.88,.89,.88]:[.22,.40,.62];box(G2,-.56,-.56,k*.76,.56,.56,k*.76+.72,cc,16)}}
 // the canopy: four legs, a blue top, a table under it with a cooler and a stack of picking lugs
 {const C=K.frameAt(F(-6,-6,Z(-6,-6)-z),h),r=1.6;for(const [a,b] of [[-r,-r],[r,-r],[r,r],[-r,r]])post(C(a,b,0),C(a,b,2.2),.025,[.8,.8,.8],4,.025,16);
  for(const [A_,B_] of [[[-r,-r],[r,-r]],[[r,-r],[r,r]],[[r,r],[-r,r]],[[-r,r],[-r,-r]]])q(C(A_[0]*1.02,A_[1]*1.02,2.25),C(B_[0]*1.02,B_[1]*1.02,2.25),C(B_[0]*1.02,B_[1]*1.02,2.05),C(A_[0]*1.02,A_[1]*1.02,2.05),[.18,.36,.70],23);
  for(const [A_,B_] of [[[-r,-r],[r,-r]],[[r,-r],[r,r]],[[r,r],[-r,r]],[[-r,r],[-r,-r]]])K.tri(C(A_[0],A_[1],2.25),C(B_[0],B_[1],2.25),C(0,0,2.85),[0,0],[1,0],[0,1],[.22,.42,.78],23);
  box(C,-.9,-.4,.72,.9,.4,.76,[.84,.84,.82],16);for(const u of [-.8,.8])for(const v of [-.3,.3])post(C(u,v,0),C(u,v,.72),.02,[.5,.5,.5],4);
  box(C,-.6,-.2,.76,-.2,.2,1.12,[.92,.40,.10],16);box(C,.1,-.25,.76,.6,.25,.84,[.12,.30,.20],16);box(C,.1,-.25,.86,.6,.25,.94,[.12,.30,.20],16)}
 // the porta-john
 {const J=K.frameAt(F(7,6,Z(7,6)-z),h+.4);box(J,-.6,-.6,0,.6,.6,2.25,[.22,.42,.28],16);box(J,-.65,-.65,2.25,.65,.65,2.35,[.85,.85,.84],16);q(J(-.4,-.61,2.0),J(.4,-.61,2.0),J(.4,-.61,.05),J(-.4,-.61,.05),[.18,.36,.24],16)}
 K.put()})}
// the pond at the dip: dark water with the sky in it, a muddy margin, tules round it, the pump house and its pipe to the road
function pond(){const [s,e,d,R]=EST.pond;K.group({far:1100},()=>{const c=at(s,e*d),n=36;let zw=1e9;for(let i=0;i<n;i++){const a=i/n*TAU;zw=min(zw,ground(c[0]+cos(a)*R,c[1]+sin(a)*R))}zw-=.15;
 const rr=a=>R*(.86+.2*vn(cos(a)*1.3+3,sin(a)*1.3));
 for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,P=(t,k)=>[c[0]+cos(t)*rr(t)*k,c[1]+sin(t)*rr(t)*k,zw];
  K.q4([c[0],c[1],zw],[c[0],c[1],zw],P(b,1),P(a,1),[0,0],[0,0],[0,0],[0,0],[.10,.13,.13],7,[0,0,1]);
  const M=(t,k)=>{const p=[c[0]+cos(t)*rr(t)*k,c[1]+sin(t)*rr(t)*k];return [p[0],p[1],max(zw+.02,ground(p[0],p[1])+.03)]};
  K.q4(M(a,1),M(b,1),M(b,1.22),M(a,1.22),[0,0],[0,0],[0,0],[0,0],[[.5,.2,.55,0],[.5,.2,.55,0],[.8,.45,.9,0],[.8,.45,.9,0]],10,[0,0,1])}
 // tules and cattails in clumps round the margin
 for(let i=0;i<70;i++){const a=hsh(i,4.4)*TAU,k=.92+.2*hsh(i,5.5);if(hsh(i,6.6)<.25)continue;const x=c[0]+cos(a)*rr(a)*k,y=c[1]+sin(a)*rr(a)*k;for(let j=0;j<3;j++){const u=x+(hsh(i,j)-.5)*1.4,v=y+(hsh(j,i)-.5)*1.4;tuft(u,v,max(zw,ground(u,v)),1.1+.9*hsh(i+j,2),j?[.62,.66,.40]:[.80,.70,.46])}}
 // the pump house: block walls, a tin roof, a door; the pipe along the ground to the road
 {const a=heading(s),p=at(s,e*(d-R-7)),z=ground(p[0],p[1]),F=K.frameAt([p[0],p[1],z],a);K.box(F,-1.6,-1.3,-.3,1.6,1.3,2.3,[.86,.84,.78],8,1.2);
  K.q(F(-1.9,-1.6,2.2),F(1.9,-1.6,2.2),F(1.9,1.6,2.6),F(-1.9,1.6,2.6),[.62,.62,.60],16);K.q(F(1.9,-1.6,2.18),F(-1.9,-1.6,2.18),F(-1.9,1.6,2.58),F(1.9,1.6,2.58),[.4,.4,.4],16);
  K.q(F(-.45,-1.31,1.9),F(.45,-1.31,1.9),F(.45,-1.31,0),F(-.45,-1.31,0),[.36,.42,.40],11);
  const q0=F(0,1.3,.25),q1=[c[0]-(c[0]-p[0])*.0,c[1]-(c[1]-p[1])*.0,0],dir=unit([c[0]-p[0],c[1]-p[1],0]);let pr=q0;for(let t=2;t<=9;t+=2){const x=p[0]+dir[0]*t,y=p[1]+dir[1]*t,qq=[x,y,max(zw,ground(x,y))+.12];K.post(pr,qq,.1,[.30,.32,.34],6,.1,16);pr=qq}}
 K.put()})}
