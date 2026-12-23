// ---------- AQUARIUS: Ellery Cove and the bay road down to it, from Hale Farm on: Saturday's places (../regents/places.js and scenery.js), the same houses on the same ground ----------
// Copied as they are, inside one function whose at(), heading(), height(), A and K are the Regents road's: its metres s are this road's s - OFF (route.js), so every
// house, wall, boat and table stands where it stood on Saturday. BAYO: the middle of the far shore, city and bridge (the Regents' at(2690)), a fixed point of the world.
const BAYO=[-173.9,1671.8,119.2];
const RA={open:3000,coast:3900,village:4420,fin:4700,stop:4825,end:5000};
const RK={...K,frame:(s,x=0)=>K.frameAt(rat(s,x),rhd(s)),group:(o,fn)=>K.group({...o,...(o.from!=null?{from:o.from+OFF}:{}),...(o.to!=null?{to:o.to+OFF}:{})},fn)};
const COVE=((at,heading,height,A,K,person,kept)=>{
function picket(s0,s1,x,h=.95){const {q,post}=K;for(let s=s0;s<s1;s+=.36){const a=at(s,x),b=at(s+.2,x);q(add(a,[0,0,h]),add(b,[0,0,h]),add(b,[0,0,-.1]),add(a,[0,0,-.1]),WHITE,5)}for(const z of [.3,.7])q(at(s0,x,z+.07),at(s1,x,z+.07),at(s1,x,z),at(s0,x,z),WHITE,5)}
function railFence(s0,s1,x,n=3,c=TIMBER){const pt=s=>{const p=at(s,x);p[2]=ground(p[0],p[1]);return p};let a=pt(s0);for(let s=s0;s<s1;s+=3){const b=pt(s+3);K.post(add(a,[0,0,-.6]),add(a,[0,0,1.25]),.085,c,5);for(let i=0;i<n;i++){const z=.35+i*.4;K.post(add(a,[0,0,z]),add(b,[0,0,z+(hsh(s,i)-.5)*.06]),.05,c,5)}a=b}}
const board=(s,x,row,w=2,h=.9,z=1.75)=>{const F=K.frame(s,x);for(const u of [-w*.75,w*.75])K.post(F(u,.06,-1.4),F(u,.06,z+h+.05),.07,DARKWOOD,6);K.q(F(-w,-.04,z+h),F(w,-.04,z+h),F(w,-.04,z),F(-w,-.04,z),[1,1,1],6,rowUV(row));K.q(F(-w,.02,z+h),F(w,.02,z+h),F(w,.02,z),F(-w,.02,z),DARKWOOD,5)};
const diamond=(s,x,i)=>{const F=K.frame(s,x),z=2.3,r=.6,[a,b,c,d]=tileUV(6,i);K.q4(F(0,0,z+r),F(r,0,z),F(0,0,z-r),F(-r,0,z),[(a+c)/2,b],[c,(b+d)/2],[(a+c)/2,d],[a,(b+d)/2],[1,1,1],6);K.q(F(0,.03,z+r),F(r,.03,z),F(0,.03,z-r),F(-r,.03,z),ASH,16);K.post(F(0,.07,-.6),F(0,.07,3),.045,ASH,5)};
function meadow(){
 const {q,post,box,group}=K;group({from:2488,far:900},()=>{
  railFence(3015,3444,8.9,3);railFence(3453,3600,8.9,3);railFence(3700,3888,8.9,3);railFence(3275,3600,-9.3,3);
  // oaks on the grass
  for(const [s,x,h] of [[3038,30,12],[3110,58,14],[3156,-46,12],[3185,22,11],[3228,-32,11],[3278,66,15],[3331,28,12],[3390,-58,13],[3420,44,12],[3488,-38,10],[3531,24,13],[3575,70,14],[3638,-46,12],[3690,30,11],[3735,62,13],[3802,24,12],[3848,56,14]]){const p=at(s,x),z=ground(p[0],p[1]);broadleaf(p[0],p[1],z,h,2,{wide:.62,n:70})}
  // a red barn and its hay
  const o=at(3465,52);o[2]=ground(o[0],o[1])+.4;const F=K.frameAt(o,heading(3465)+PI/2+.3),red=[1.02,.42,.34];box(F,-8,0,-3,8,11,4.6,red,13);gable(F,-8,0,8,11,4.6,4.6,.6,[.78,.80,.84],12,red,13);q(F(-2.2,-.05,4),F(2.2,-.05,4),F(2.2,-.05,0),F(-2.2,-.05,0),[.94,.36,.3],13,[0,4,4,0]);for(const [a,b,c,d] of [[-2.2,0,2.2,4],[-2.2,4,2.2,0]]){const n=[.12,0];q(F(a-.1,-.08,b),F(a+.1,-.08,b),F(c+.1,-.08,d),F(c-.1,-.08,d),WHITE,5)}for(const u of [-2.3,2.3])box(F,u-.1,-.12,0,u+.1,-.02,4.1,WHITE,5);box(F,-2.4,-.12,4,2.4,-.02,4.2,WHITE,5);
  for(let i=0;i<14;i++){const s=3302+hsh(i,20)*200,x=18+hsh(i,21)*46,p=at(s,x),z=ground(p[0],p[1])+.75,a=hsh(i,22)*PI,d=[cos(a)*.7,sin(a)*.7,0];post(sub([p[0],p[1],z],d),add([p[0],p[1],z],d),.8,[1.2,.98,.55],14,.8);for(const e of [-1,1])for(let j=0;j<14;j++){const c=add([p[0],p[1],z],mul(d,e)),n=t=>add(c,[-sin(a)*.8*cos(t*TAU/14),cos(a)*.8*cos(t*TAU/14),.8*sin(t*TAU/14)]);K.tri(c,n(j),n(j+1),[0,0],[1,0],[0,1],[1.1,.88,.48],5)}}
  // wind pump
  {const p=at(3612,34),z=ground(p[0],p[1]),F=K.frameAt([p[0],p[1],z],.4);for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])post(F(a*1.3,b*1.3,-.5),F(a*.2,b*.2,10),.07,ASH,4,.05,16);for(let h=2;h<10;h+=2){const k=1.3-h*.11;for(const [a,b,c,d] of [[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]])post(F(a*k,b*k,h),F(c*k,d*k,h),.035,ASH,4,.035,16)}for(let i=0;i<16;i++){const a=i*TAU/16,b=a+.26;q(F(.3*cos(a),-.6,10.3+.3*sin(a)),F(1.7*cos(a),-.6,10.3+1.7*sin(a)),F(1.7*cos(b),-.45,10.3+1.7*sin(b)),F(.3*cos(b),-.45,10.3+.3*sin(b)),STEEL,16)}post(F(0,-.6,10.3),F(0,1.6,10.3),.06,ASH,5);q(F(0,1.2,10.9),F(0,2.6,11),F(0,2.6,9.6),F(0,1.2,9.8),[1,.5,.4],16)}
  // tall grass along the verge
  for(let s=3005;s<4348;s+=1.6)for(const e of [-1,1]){if(hsh(s,e)<.25)continue;const x=e*(7.3+hsh(s,e+2)**2*9),p=at(s,x);tuft(p[0],p[1],ground(p[0],p[1]),.55+.6*hsh(s,e+4),mulc([1.16,1.04,.86],.8+.35*hsh(s,e+5)));if(round(s*10)%320===0)K.put()}
 })}
// where Saturday's talk after the race happens: the long table, seats along the road (a bench each side, four and four), and the first of four parking places of 6 m
const CRABPOT={house:[4790,15.6],table:[4790,12.9],park:4772,terrace:.15,
 // who sits where: [metres along the road from the middle of the table, side of it: 1 with their back to the house, -1 with their back to the road]. Bench top .46 m above the terrace
 seats:{BROOKS:[-.95,1],TRIPP:[0,1],FITZ:[.95,1],SEBASTIAN:[-.95,-1],ELI:[0,-1],CHARLIE:[.90,-1]}};
const QUAY=[4642,4798,29];
function coast(){// cypress, the light on its rock, boats
 const {q,post,box,group}=K;group({from:1944,far:2.6e3},()=>{
  const L=at(4584),o=[shoreX(L[1]-120)-330,L[1]-120,0];for(let i=0;i<16;i++)boulder(o[0]+(hsh(i,1)-.5)*46,o[1]+(hsh(i,2)-.5)*40,-2,7+hsh(i,3)*8,i+300);
  const b=[o[0],o[1],6];post(b,add(b,[0,0,21]),3.0,[1.25,1.22,1.15],16,2.0);post(add(b,[0,0,8]),add(b,[0,0,13]),2.62,[1.05,.32,.26],16,2.38);post(add(b,[0,0,21]),add(b,[0,0,21.5]),2.7,IRON,16,2.7);post(add(b,[0,0,21.5]),add(b,[0,0,24]),1.4,[.4,.45,.5],10,1.4,7);post(add(b,[0,0,24]),add(b,[0,0,25.8]),1.7,[1.0,.3,.25],12,.1);
  const F=K.frameAt(add(b,[7,-2,-1]),.4);house(F,9,6,{floors:1,col:WHITE,roof:[1,.55,.45]})});
 group({from:2926,far:1.5e3},()=>{for(let i=0;i<26;i++){const s=3907+hsh(i,30)*330,e=i%3?1:-1,x=e*(12+hsh(i,31)*(e>0?30:9)),p=at(s,x),z=ground(p[0],p[1]);if(z>1)broadleaf(p[0],p[1],z,8+hsh(i,32)*5,2,{wide:.7,n:54})}})}
const HOUSECOL=[[.98,.965,.92],[.80,.89,.95],[.97,.86,.62],[.62,.78,.80],[.95,.70,.62],[.78,.85,.70]];
// more of the coast's colours: sage, butter, barn red, slate blue; cedar shingle and shingle gone grey; roofs of asphalt, cedar, moss green, slate, red
const SIDING=[[.74,.80,.66],[.99,.91,.68],[.78,.40,.33],[.62,.70,.82],[.96,.95,.90],[.88,.80,.70]],SHINGLE=[[.95,.78,.62],[.86,.84,.80]],ROOFS=[[.50,.50,.53],[.60,.55,.50],[.46,.53,.48],[.74,.74,.76],[.60,.42,.36]],TRIMS=[WHITE,[.95,.93,.86],[.30,.38,.34],[.42,.30,.26]];
const VILLAGE=[];  // where the houses stand: {s, x, w, d, o}, for the things set in front of them (scenery.js)
function looks(i,o){const r=hsh(i,77),sh=!o.trade&&r<.3,col=sh?SHINGLE[i%2]:o.col;return {col,sh,roof:o.roof||ROOFS[(i*3+1)%5],trimc:o.trade?WHITE:sh?WHITE:TRIMS[(i*7)%4===2&&col===WHITE?2:i%2],flowers:!o.trade&&!o.porch&&!o.box?[[1.25,.4,.35],[1.2,1.0,.4],[1.1,.55,.9]][i%3]:o.flowers}}
function flowerBox(F,x,base,c){K.box(F,x-.56,-.34,base+.5,x+.56,-.06,base+.72,[.42,.32,.24],11,.5);for(let j=0;j<8;j++){const b=F(x-.47+j*.134,-.2,base+.74);bough(b,hsh(x,j)*TAU,.28,.7,hsh(j,x),FL(j%2?1:0,1),j%2?c:[.6,.85,.45])}}
function village(){
 const {q,post,box,group}=K;group({from:2406,far:1.3e3},()=>{
  const G=(s,x,e=1)=>{const o=at(s,x);o[2]=height(s)+.05;return K.frameAt(o,heading(s)+(e>0?PI/2:-PI/2))};
  // pavements
  for(const e of [-1,1])for(let s=e>0?4438:4486;s<A.end-8;s+=4){const X=(t,x,z)=>at(t,e*x,z);q(X(s,7.9,.14),X(s+4,7.9,.14),X(s+4,10.6,.14),X(s,10.6,.14),[.47,.49,.51],21,[0,s,1,s+4]);q(X(s,7.9,.14),X(s+4,7.9,.14),X(s+4,7.9,-.1),X(s,7.9,-.1),[.74,.73,.70],5);if(e<0)q(X(s,10.6,.14),X(s+4,10.6,.14),X(s+4,11.4,.14),X(s,11.4,.14),[.47,.49,.51],21)}
  // the parking strip between the lanes and the kerb
  for(const e of [-1,1])for(let s=e>0?4438:4486;s<A.end-8;s+=4){const v=(t,x)=>[e*x,t],c=[0,.05+.12*hsh(s,e),0,1];K.q4(at(s,e*4.86,.016),at(s,e*7.9,.016),at(s+4,e*7.9,.016),at(s+4,e*4.86,.016),v(s,4.86),v(s,7.9),v(s+4,7.9),v(s+4,4.86),[c,c,c,c],1,[0,0,1])}
  // gardens behind the last houses, up to the slope
  for(let i=0;i<34;i++){const s=4745+hsh(i,60)*190,p=at(s,27+hsh(i,61)**1.4*34),z=ground(p[0],p[1]);if(i%3)shrub(p[0],p[1],z-.1,1+1.5*hsh(i,62),[.66,.76,.48]);else broadleaf(p[0],p[1],z,7+6*hsh(i,63),i%2?1:2,{n:40})}
  // the landward side: houses, store, inn, church
  let s=4435,i=0;const row=[{w:8,d:8,o:{porch:1,col:HOUSECOL[0],shut:[.3,.5,.45],chim:1,dorm:[-2,2]},x:17},{w:9,d:8,o:{porch:1,col:HOUSECOL[3],door:[.8,.7,.3],along:'v',rise:3.2},x:18},{w:11,d:10,o:{trade:1,sign:1,awning:[.35,.62,.52],col:HOUSECOL[0],chim:1,dorm:[-3,0,3],hang:12},x:11.2},{w:8,d:9,o:{trade:1,sign:13,awning:[.9,.35,.3],col:HOUSECOL[2],along:'v',rise:3.4,trim:[.6,.25,.2]},x:11.2},{w:14,d:11,o:{floors:3,porch:1,col:HOUSECOL[1],shut:[.22,.32,.42],chim:1,dorm:[-4,0,4],hang:11},x:13.4},{w:8,d:8,o:{porch:1,col:HOUSECOL[4],along:'v',rise:3.2},x:15},{w:9,d:8,o:{col:HOUSECOL[5],chim:1,shut:[.34,.28,.24],box:[-3,3],dorm:[0]},x:14.5},{w:8,d:8,o:{porch:1,col:HOUSECOL[0],along:'v',rise:3.4,door:[.2,.35,.5]},x:15}];
  for(let k=0;k<2;k++)for(const h of row){s+=h.w/2+3.5;if(k&&h.o.trade){s+=h.w/2+3;continue}{const o={...h.o,...(k?{col:SIDING[(i*5+2)%6]}:{})},L=looks(i+k*11,o);house(G(s,h.x),h.w,h.d,{...o,...L});VILLAGE.push({s,x:h.x,w:h.w,d:h.d,o:{...o,...L}})}if(h.x>13){const a=s-h.w/2-1,b=s+h.w/2+1;if((i+k)%3===1){for(let t=a;t<b;t+=.75)if(abs(t-s)>1){const p=at(t,11.2);shrub(p[0],p[1],p[2],.62,[.55,.72,.42],2,9)}}else{picket(a,s-.9,10.9);picket(s+.9,b,10.9)}const g=at(s+h.w/2+1.4,h.x-3);shrub(g[0],g[1],g[2],1.1,[.8,.85,.6]);const w=at(s-h.w/2-1.6,h.x-1);if(i%2)broadleaf(w[0],w[1],w[2],7.5,i%4===1?1:2,{n:40})}s+=h.w/2+3.5;i++;K.put()}
  {const C=G(4720,32),w=WHITE;box(C,-4.6,0,-2,4.6,17,6,w,13);gable(C,-4.6,0,4.6,17,6,5.2,.45,SLATE,12,w,13,'v');box(C,-2,-3.4,-2,2,.4,11,w,13);box(C,-2.2,-3.6,11,2.2,.6,11.3,w,5);box(C,-1.5,-2.9,11.3,1.5,-.1,13.6,w,13);for(const [a,b] of [[0,1],[1,2],[2,3],[3,0]]){const c=[[-1.8,-3.2],[1.8,-3.2],[1.8,.2],[-1.8,.2]];K.tri(C(...c[a],13.6),C(...c[b],13.6),C(0,-1.5,23),[0,0],[1.2,0],[.6,3],SLATE,12)}for(const z of [4.4,8])sash((x,y,n=0)=>C(x,-3.4-n,y),0,z,1,1.9);box(C,-.8,-3.5,0,.8,-3.38,2.5,[.45,.25,.2],5);for(const e of [-1,1])for(let j=0;j<4;j++)sash((x,y,n=0)=>C(e*(4.6+n),x,y),3+j*3.6,1.6,1.1,3)}
  // the Crab Pot, past the finish: a terrace with one long table for eight, two small ones, and four free places for the cars (see CRABPOT)
  {const [cs,cx]=CRABPOT.house,H=G(cs,cx);house(H,12.5,9,{trade:1,sign:2,awning:[.90,.32,.26],col:HOUSECOL[0],chim:1,dorm:[-3.6,0,3.6],trim:[.55,.2,.16],roof:[.9,.6,.5]});
   for(let t=cs-9;t<cs+9;t+=3)q(at(t,10.5,.15),at(t+3,10.5,.15),at(t+3,cx+.3,.15),at(t,cx+.3,.15),[.66,.55,.46],21,[0,t,2,t+3]);
   const tb=(s,x,L,n=0)=>{const F=K.frame(s,x);for(let j=0;j<4;j++)box(F,-.46+j*.235,-L/2,.87,-.245+j*.235,L/2,.92,mul(TIMBER,.85+.3*hsh(j,s)),11,1.1);for(const v of [-L/2+.35,L/2-.35]){for(const e of [-1,1])post(F(e*.42,v,.15),F(e*.18,v,.88),.045,TIMBER,4);post(F(-.75,v,.46),F(.75,v,.46),.04,TIMBER,4)}for(const e of [-1,1])box(F,e*.86-.16,-L/2,.56,e*.86+.16,L/2,.61,TIMBER,11,1.1);for(const e of [-1,1])for(const v of [-L/2+.35,L/2-.35])post(F(e*.86,v,.15),F(e*.80,v,.57),.04,TIMBER,4);
    for(let i=0;i<n;i++){const p=F((i%2?.20:-.20),n===6?(floor(i/2)-1)*.95:-L/2+.45+floor(i/2)*(L-.9)/max(1,n/2-1),.92);if(n===6)post(add(p,[0,0,.044]),add(p,[0,0,.052]),.105,[1.22,1.08,.80],12,.0);post(p,add(p,[0,0,.05]),.10,WHITE,10,.12);post(add(p,[.16,.1,0]),add(p,[.16,.1,.13]),.033,[.80,.50,.24],12,.038,7);post(add(p,[.16,.1,.105]),add(p,[.16,.1,.108]),.037,[.95,.62,.30],12,.037,7)}};
   tb(...CRABPOT.table,3.6,6);{const F=K.frame(...CRABPOT.table);box(F,-.16,.36,.92,.10,.62,.985,[.72,.50,.30],11,.4);for(let i=0;i<6;i++){const o=F(-.10+(i%3)*.1,.44+floor(i/3)*.1,.99);boulder(o[0],o[1],o[2],.048,i+800,[.86,.58,.34],5)}for(const [u,v,h] of [[-.27,1.42,.16],[-.33,1.5,.12]])post(F(u,v,.92),F(u,v,.92+h),.026,h>.13?[.75,.18,.14]:WHITE,8,.018)}tb(cs-6.6,12.5,1.7,4);tb(cs+6.8,12.3,1.7,2);
   for(const [s,c] of [[cs-6.6,[.92,.34,.28]],[cs+6.8,[.30,.50,.62]]]){const p=at(s,12.4,.15),z=2.5;post(p,add(p,[0,0,z+.35]),.03,WHITE,6);for(let i=0;i<8;i++){const a=i*PI/4,b=a+PI/4,r=1.45;K.tri(add(p,[0,0,z+.3]),add(p,[cos(a)*r,sin(a)*r,z-.15]),add(p,[cos(b)*r,sin(b)*r,z-.15]),[0,0],[1,0],[0,1],i%2?WHITE:c,5)}}
   // the six at the table are in crowd.js (TABLE): Fitz came down by the other road in his Aston (parked by the Crab Pot, in fair()) and waits there during the race; Brooks comes in Tripp's car
   for(const t of [cs-8.4,cs-3.2,cs+3.4,cs+8.6]){const p=at(t,11.1,.15);post(p,add(p,[0,0,.5]),.34,[.70,.52,.36],12,.40,11);shrub(p[0],p[1],p[2]+.42,.5,[.8,.9,.6],2,9)}
   // the four places: white lines on the asphalt
   for(let i=0;i<=4;i++){const s=CRABPOT.park+i*6;q(at(s,5.75,.035),at(s+.12,5.75,.035),at(s+.12,7.8,.035),at(s,7.8,.035),[.95,.94,.9],5,[0,0,1,1],[0,0,1])}
   for(const [s,h,e] of [[4822,9,{porch:1,col:HOUSECOL[1],shut:[.22,.32,.42],chim:1,dorm:[0]}],[4838,8,{porch:1,col:HOUSECOL[2],along:'v',rise:3.3}],[4856,10,{col:HOUSECOL[5],chim:1,box:[-3,3],dorm:[-2,2]}],[4876,8,{porch:1,col:HOUSECOL[3],along:'v',rise:3.2}],[4895,9,{porch:1,col:HOUSECOL[0],chim:1,shut:[.3,.5,.45]}],[4915,8,{porch:1,col:HOUSECOL[4],along:'v',rise:3.4}]]){{const L=looks(round(s)+3,e);house(G(s,15.5),h,8,{...e,...L});VILLAGE.push({s,x:15.5,w:h,d:8,o:{...e,...L}})}picket(s-h/2-1,s-.9,10.9);picket(s+.9,s+h/2+1,10.9);const g=at(s+h/2+2.4,13.5);broadleaf(g[0],g[1],g[2],7+3*hsh(s,1),s%3,{n:40})}
   K.put()}
  // the water side: sea wall, jetty, boats, net sheds
  for(let t=4490;t<A.end-12;t+=4){if(t>=QUAY[0]&&t<QUAY[1])continue;const S=1.5;q(at(t,-11.4,.75),at(t+4,-11.4,.75),at(t+4,-11.4,-.1),at(t,-11.4,-.1),WALL,8,[t/S,-.5,(t+4)/S,0]);q(at(t,-11.95,.75),at(t+4,-11.95,.75),at(t+4,-11.95,-8),at(t,-11.95,-8),WALL,8,[t/S,-.5,(t+4)/S,5.3]);q(at(t,-11.32,.86),at(t+4,-11.32,.86),at(t+4,-12.03,.86),at(t,-12.03,.86),CAP,8,[t/S,0,(t+4)/S,.45]);q(at(t,-11.32,.86),at(t+4,-11.32,.86),at(t+4,-11.32,.73),at(t,-11.32,.73),CAP,8,[t/S,0,(t+4)/S,.1])}
  for(const t of [4518,4553,4588,4623]){const F=K.frame(t,-9.9);post(F(0,0,0),F(0,0,.6),.16,IRON,8,.1);post(F(0,0,.6),F(0,0,4.4),.06,IRON,7,.045);post(F(0,0,4.4),F(0,0,4.9),.15,[.9,.88,.8],6,.23,7);post(F(0,0,4.9),F(0,0,5.2),.28,IRON,6,.03)}
  const jetty=(t,len,x0=-11.6)=>{const o=at(t,x0);o[2]=2.9;const F=K.frameAt(o,heading(t)-PI/2);for(let v=0;v<len;v+=.45)box(F,-1.8,v,0,1.8,v+.4,.09,mulc(TIMBER,.8+.3*hsh(t,v*3)),11,1.4);for(let v=2;v<len;v+=5)for(const u of [-1.7,1.7])post(F(u,v,-6),F(u,v,1.1),.15,DARKWOOD,7,.14);return F};
  const boat=(F,u,v,c,mast=8,a=0)=>{const o=F(u,v,0);o[2]=-.1;const B=K.frameAt(o,a),n=8,W=j=>1.35*sin(min(1,(j/n)*1.25+.14)*PI*.5)*(j===n?0:1)*(j>5?(n-j)/3*.9+.1:1),H=j=>.95+.45*(j/n)**2;for(let j=0;j<n;j++)for(const e of [-1,1]){const y0=-3.4+6.8*j/n,y1=-3.4+6.8*(j+1)/n;q(B(e*W(j),y0,H(j)),B(e*W(j+1),y1,H(j+1)),B(e*W(j+1)*.55,y1,-.3),B(e*W(j)*.55,y0,-.3),c,5);q(B(e*W(j),y0,H(j)-.1),B(e*W(j+1),y1,H(j+1)-.1),B(0,y1,H(j+1)-.1),B(0,y0,H(j)-.1),[1.1,.9,.62],11)}q(B(-W(0),-3.4,.95),B(W(0),-3.4,.95),B(W(0)*.55,-3.4,-.3),B(-W(0)*.55,-3.4,-.3),c,5);box(B,-.75,-1,.8,.75,1.3,1.75,WHITE,5);for(const e of [-1,1])q(B(e*.76,-.7,1.6),B(e*.76,1,1.6),B(e*.76,1,1.25),B(e*.76,-.7,1.25),[.2,.24,.28],7);if(mast){post(B(0,.9,1),B(0,.9,mast+1),.06,[1.1,1,.85],5,.03);post(B(0,.9,2.2),B(0,-2.9,2.1),.07,[1.15,1.1,1],5);post(B(0,3.3,1.2),B(0,.9,mast+.8),.012,IRON,3)}};
  const J1=jetty(4573,44),J2=jetty(4720,34,-QUAY[2]);[[4.2,12,.2,9],[-4.2,17,3.3,8],[4.2,25,.1,10],[-4.1,31,3.1,0],[4.3,38,.2,8]].forEach(([u,v,a,m],j)=>boat(J1,u,v,[[1.2,1.2,1.16],[.3,.5,.75],[1.15,1.1,1],[.85,.3,.25],[.95,1.1,1.1]][j],m,heading(4573)-PI/2+a));[[4.1,12,3.2,8],[-4.2,20,.1,9],[4.2,28,.1,0]].forEach(([u,v,a,m],j)=>boat(J2,u,v,[[.25,.42,.4],[1.2,1.18,1.12],[.9,.7,.3]][j],m,heading(4720)-PI/2+a));
  for(const [u,v,m] of [[60,30,9],[74,70,8],[96,-12,10],[58,-64,9],[120,40,9]]){const o=at(4642,-60);boat(K.frameAt(o,heading(4642)-PI/2),v,u-30,[1.2,1.18,1.14],m,u*.1)}
  // the line: a banner for the weekend's fair across the street
  const f=A.fin;for(const e of [-1,1]){post(at(f,e*9.2,0),at(f,e*9.2,7.4),.11,WHITE,8,.08);post(at(f,e*9.2,7.4),at(f,e*9.2,7.65),.17,[1.1,.8,.3],8,.02)}
  q(at(f,-8.6,7.1),at(f,8.6,7.1),at(f,8.6,5.5),at(f,-8.6,5.5),[1,1,1],6,rowUV(7));q(at(f+.22,8.6,7.1),at(f+.22,-8.6,7.1),at(f+.22,-8.6,5.5),at(f+.22,8.6,5.5),[1,1,1],6,rowUV(7));for(const z of [5.5,7.1])post(at(f,-9.2,z),at(f,9.2,z),.015,IRON,3);
  for(let x=-7.9;x<7.9;x+=.8)for(let j=0;j<2;j++)if((round(x/.8)+j)&1)q(at(f+j*.8,x,.012),at(f+j*.8,x+.8,.012),at(f+j*.8+.8,x+.8,.012),at(f+j*.8+.8,x,.012),[1.1,1.08,1],5,[0,0,1,1],[0,0,1]);
  for(let t=4507;t<4690;t+=44){const n=14;for(let j=0;j<n;j++){const z=u=>6.6-1.5*(1-(u/n*2-1)**2),p=at(t,mix(-9.9,9.9,j/n),z(j)),r=at(t,mix(-9.9,9.9,(j+1)/n),z(j+1)),c=[[1.05,.3,.25],[1.2,1.15,1.05],[.3,.5,.8],[1.15,.85,.3]][j%4];post(p,r,.012,IRON,3);const m=lerp(p,r,.5);K.tri(lerp(p,r,.18),lerp(p,r,.82),[m[0],m[1],m[2]-.5],[0,0],[1,0],[.5,1],c,5)}for(const e of [-1,1])post(at(t,e*9.9,0),at(t,e*9.9,6.65),.07,WHITE,6)}
 })
}

// ----- the oyster fair on the quay: the end of the race -----
function fair(){
 const {q,post,box,group}=K,[a,b,X]=QUAY,T=(t,x,z=0)=>at(t,-x,z),ST=[[8,[.86,.30,.24]],[9,[.28,.48,.66]],[10,[.90,.62,.22]],[12,[.30,.52,.42]],[14,[.80,.28,.22]],[13,[.32,.40,.60]],[8,[.28,.50,.62]]];
 group({from:2900,far:1100},()=>{
  for(let t=a;t<b;t+=4){q(T(t,X,.13),T(t,7.9,.13),T(t+4,7.9,.13),T(t+4,X,.13),[.49,.50,.52],21,[0,t,(X-7.9)/2.4,t+4]);q(T(t,7.9,.13),T(t+4,7.9,.13),T(t+4,7.9,-.1),T(t,7.9,-.1),[.74,.73,.70],5);const S=1.5;
   if(abs(t-4718)>3)for(const [x,z] of [[X,.6],[X+.5,.6]])q(T(t,x,z),T(t+4,x,z),T(t+4,x,x===X?.1:-8),T(t,x,x===X?.1:-8),WALL,8,[t/S,-.4,(t+4)/S,x===X?0:5.3]);else q(T(t,X+.2,.13),T(t+4,X+.2,.13),T(t+4,X+.2,-8),T(t,X+.2,-8),WALL,8,[t/S,0,(t+4)/S,5.3]);if(abs(t-4718)>3)q(T(t,X-.08,.72),T(t+4,X-.08,.72),T(t+4,X+.58,.72),T(t,X+.58,.72),CAP,8,[t/S,0,(t+4)/S,.45])}
  for(const t of [a,b]){q(T(t,11.4,.6),T(t,X+.5,.6),T(t,X+.5,-8),T(t,11.4,-8),WALL,8,[0,-.4,(X-11)/1.5,5.3])}
  // stalls: a table with crates, four poles, a striped roof, a board
  let i=0;for(const t of [4656,4668,4680,4692,4704,4738,4750]){const [row,col]=ST[i%7],F=K.frameAt(T(t,15.6+.8*hsh(i,2),.13),heading(t)-PI/2+(hsh(i,4)-.5)*.1),w=2.1,d=2.6;i++;
   for(const u of [-w,w]){post(F(u,0),F(u,0,2.35),.04,WHITE,6);post(F(u,d),F(u,d,2.35),.04,WHITE,6)}
   for(let j=0;j<8;j++){const u=-w-.15+(2*w+.3)*j/8,v=u+(2*w+.3)/8,c=j%2?WHITE:col;for(const [e0,e1] of [[-.25,d/2],[d+.25,d/2]]){q(F(u,e0,2.35),F(v,e0,2.35),F(v,e1,3.25),F(u,e1,3.25),c,5);q(F(u,e0,2.35),F(v,e0,2.35),F(v,e0,2.1),F(u,e0,2.1),c,5)}}
   for(const u of [-w-.15,w+.15])K.tri(F(u,-.25,2.35),F(u,d+.25,2.35),F(u,d/2,3.25),[0,0],[1,0],[.5,1],col,5);
   q(F(-w,-.3,2.06),F(w,-.3,2.06),F(w,-.3,1.54),F(-w,-.3,1.54),[1,1,1],6,rowUV(row));q(F(-w,-.28,2.06),F(w,-.28,2.06),F(w,-.28,1.54),F(-w,-.28,1.54),DARKWOOD,5);
   box(F,-w+.1,.05,0,w-.1,.85,.9,[.95,.92,.84],5,0,TIMBER,11);for(let j=0;j<5;j++){const u=-1.6+j*.78;box(F,u,.12,.9,u+.62,.62,1.08,mul(TIMBER,.8+.4*hsh(i,j)),11,.8);for(let k=0;k<9;k++)boulder(...F(u+.1+(k%3)*.2,.22+floor(k/3)*.15,1.06),.085,i*90+j*9+k,row===10||row===14?[.95,.50+.3*hsh(k,j),.18]:[.72,.72,.70],5)}
   for(let j=0;j<3;j++)box(F,w+.3,.3+j*.1,j*.34,w+.95,1.0,j*.34+.31,TIMBER,11,.8);const o=F(.2-.9*hsh(i,8),1.5);ONLOOKERS.push({p:o,h:heading(t)+PI/2,who:FOLK[[1,3,6,4,8,2,5][i%7]],ph:hsh(i,1)})}
  // barrels, lamps, the rope and the people behind it
  for(const [t,x] of [[4662,13],[4663,13.5],[4686,13.3],[4711,14.5],[4712,13.8],[4745,13.2]]){const p=T(t,x,.13);post(p,add(p,[0,0,.45]),.27,[.70,.52,.36],12,.33,11);post(add(p,[0,0,.45]),add(p,[0,0,.9]),.33,[.70,.52,.36],12,.27,11);for(const z of [.2,.7])post(add(p,[0,0,z]),add(p,[0,0,z+.05]),.325,IRON,12)}
  for(let t=a+6;t<b;t+=19){const F=K.frameAt(T(t,11.5,.13),0);post(F(0,0),F(0,0,.6),.16,IRON,8,.1);post(F(0,0,.6),F(0,0,4.4),.06,IRON,7,.045);post(F(0,0,4.4),F(0,0,4.9),.15,[.9,.88,.8],6,.23,7);post(F(0,0,4.9),F(0,0,5.2),.28,IRON,6,.03)}
  const rope=(s0,s1,x)=>{for(let t=s0;t<=s1;t+=2.6){post(at(t,x,.1),at(t,x,1.08),.035,[.82,.64,.30],8,.03);post(at(t,x,1.06),at(t,x,1.14),.06,[.82,.64,.30],8,.05);if(t+2.6<=s1)for(let j=0;j<6;j++){const z=u=>1.02-.22*(1-(u/3-1)**2);post(at(t+2.6*j/6,x,z(j)),at(t+2.6*(j+1)/6,x,z(j+1)),.022,[.70,.12,.12],5)}}};
  rope(4676,4742,-8.5);rope(4684,4732,8.5);
  for(let t=4677,j=0;t<4741;t+=1.5+hsh(j,40)*2.3,j++)person(t,-9.2-hsh(j,41)*1.3,PI/2+(hsh(j,42)-.5)*.7,[0,6,2,8,1,7,3,5,9,4][j%10],.13);
  for(let t=4685,j=0;t<4731;t+=2.1+hsh(j,50)*3.6,j++)person(t,9.2+hsh(j,51)*.7,-PI/2+(hsh(j,52)-.5)*.7,[7,3,0,9,5,8,2,6,4,1][j%10],.14);
  for(const [t,x,h,l] of [[4660,-13.4,-1.5,6],[4671,-13.2,-1.7,1],[4672.2,-13.4,-1.4,9],[4694,-13.3,-1.6,3],[4753,-13.1,-1.5,8],[4530,9.2,3.0,2],[4531.2,9.6,.3,6],[4598,-9.2,2.9,5],[4612,9.3,0,0]])person(t,x,h,l,.13);
 });
 for(const c of [['saloon',4506,6.75,0,'navy'],['offroad',4513,6.8,0,'green'],['saloon',4527,6.75,0,'burgundy'],['saloon',4552,6.75,.02,'silver'],['offroad',4575,6.8,0,'white'],['saloon',4583,6.75,0,'black'],['saloon',4606,6.75,0,'gold'],['offroad',4636,6.8,0,'grey'],['saloon',4658,6.75,0,'blue'],['saloon',4520,-6.75,PI,'white'],['offroad',4541,-6.8,PI,'burgundy'],['saloon',4569,-6.75,PI,'green'],['saloon',4603,-6.75,PI,'grey'],['saloon',4628,-6.75,PI,'silver'],['saloon',4748,6.75,0,'red'],['tourer',4761.5,6.8,0,'silver'],['offroad',4838,6.8,0,'navy'],['saloon',4846,6.75,0,'white']])PARKED.push(c)
}
// ----- far away: the bay, its other shore, the city and the bridge in the haze -----
function far(){
 const {q,post,group}=K;
 group({far:2e4,flat:1},()=>{
  // water in rings round the middle of the coast, finer near the land. co.r: how shallow
  const X0=-1400,Y0=1600;for(let i=0;i<60;i++)for(let j=0;j<46;j++){const gx=u=>X0+1400-60*u-(u>24?(u-24)**2*14:0),gy=v=>-2600+v*60+(v>40?(v-40)**2*240:0)-(v<6?(6-v)**2*240:0);const a=gx(i+1),b=gx(i),c=gy(j*2),d=gy(j*2+2);if(b<a)continue;const sh=(x,y)=>[clamp(1-(shoreX(y)-x)/46,0,1),1,1,1];if(a>shoreX((c+d)/2)+90)continue;
   K.q4([a,d,0],[b,d,0],[b,c,0],[a,c,0],[0,0],[0,0],[0,0],[0,0],[sh(a,d),sh(b,d),sh(b,c),sh(a,c)],14,[0,0,1])}
  K.put();
  // hills beyond the water, three rows, paler as they go. Their colour already holds the air in between
  // five ridges, ridged noise for their crests; the side of a crest turned to the sun is lighter, the foot is paler with the air over the water
  const ridged=(t,o0)=>{let h=0,a=1,f=1;for(let o=0;o<5;o++){const v=vn(t*f+o*7.31+o0,o*1.7+.4);h+=a*(o<2?v:1-abs(2*v-1));a*=.45;f*=2.4}return h/1.8},sunH=[sin(SUNH),cos(SUNH)];
  if(typeof FARWORLD!=='object')[[4300,110,9,[.30,.40,.42]],[5700,230,6,[.37,.48,.54]],[7500,380,4.2,[.45,.57,.66]],[9600,560,3,[.53,.66,.79]],[12000,800,2.1,[.61,.74,.88]]].forEach(([R0,h0,n,c],row)=>{
   const O=BAYO,z=t=>h0*(.22+.85*ridged(t*n,row*3.3)),P=(t,h)=>[O[0]+sin(t)*R0,O[1]+cos(t)*R0,h],st=.01+.003*row;
   // the side of a crest turned to the sun a little lighter; the foot paler with the air over the water
   const shade=t=>{const s=(z(t+.03)-z(t-.03))/(.06*R0),tg=[cos(t),-sin(t)];return clamp(1-1.6*s*(tg[0]*sunH[0]+tg[1]*sunH[1]),.88,1.12)},foot=lerp(c,[.70,.80,.90],.22);
   for(let t=-4.0;t<1.2;t+=st){const a=shade(t),b=shade(t+st);K.q4(P(t,z(t)),P(t+st,z(t+st)),P(t+st,-30),P(t,-30),[0,0],[0,0],[0,0],[0,0],[mulc(c,a),mulc(c,b),foot,foot],19,[0,0,1])}K.put()});
  // the marine layer: a low white bank lying on the water along the far shore
  {const O=BAYO,R=3950;for(let t=-4.0;t<1.2;t+=.01){const P=(u,h)=>[O[0]+sin(u)*R,O[1]+cos(u)*R,h],a=P(t,0),b=P(t+.01,0);if(a[0]>shoreX(a[1])-400||b[0]>shoreX(b[1])-400)continue;
   const z=u=>max(0,26*(vn(u*16,5.5)-.42))+4*vn(u*90,1.1);if(z(t)<.8&&z(t+.01)<.8)continue;K.q4(P(t,z(t)),P(t+.01,z(t+.01)),P(t+.01,-2),P(t,-2),[0,0],[0,0],[0,0],[0,0],[[.92,.95,.98],[.92,.95,.98],[.80,.86,.92],[.80,.86,.92]],19,[0,0,1])}K.put()}
  // the city on the other side: the towers of Friday night, blue with distance
  if(typeof FARWORLD!=='object'){const O=BAYO,a0=-1.30,R=4700,F=K.frameAt([O[0]+sin(a0)*R,O[1]+cos(a0)*R,0],a0);for(let i=0;i<46;i++)for(let j=0;j<3;j++){const u=(i-23)*44+(hsh(i,j)-.5)*20,core=exp(-(((u-40)/330)**2)),h=26+hsh(i,j+4)*40+core*(60+230*hsh(j+3,i)**1.4),w=14+hsh(i,j+8)*10,c=mulc([.56,.64,.70],.90+.14*hsh(i,j+2)+.05*j),v=j*60;tower(F,u,v,w,h,c,i*7+j)}
   post(F(60,-4,200),F(60,-4,345),22,[.58,.66,.72],4,1,19);
   // Ascension Bridge, leaving the city to the right
   const bx=u=>F(640+u,-700+u*.10),T=[300,1250],pale=[.64,.66,.66];for(const t of T){for(const e of [-8,8]){const p=F(640+t+e*.3,-700+t*.1+e);post([p[0],p[1],0],[p[0],p[1],228],7,pale,4,5,19)}for(const h of [70,130,180,222]){const p=bx(t);post([p[0]-9,p[1],h],[p[0]+9,p[1],h],5,pale,4,5,19)}}
   for(let u=-250;u<1800;u+=50){const p=bx(u),r=bx(u+50);q([p[0],p[1],70],[r[0],r[1],70],[r[0],r[1],60],[p[0],p[1],60],pale,19);const cab=x=>x<T[0]?mix(60,226,max(0,(x+250)/(T[0]+250))**1.3):x>T[1]?mix(226,60,min(1,(x-T[1])/550)**.8):76+150*((x-(T[0]+T[1])/2)/((T[1]-T[0])/2))**2;q([p[0],p[1],cab(u)+4],[r[0],r[1],cab(u+50)+4],[r[0],r[1],cab(u+50)],[p[0],p[1],cab(u)],pale,19)}}
 })
}
// a tower across the bay: its two faces in bands of window and spandrel, some glass and some stone, a lit side and a shaded side, now and then a crown set back on top
const POLEWOOD=[.60,.52,.44],WIRE=[.09,.09,.09],GULLW=[1.22,1.22,1.18],GULLG=[.70,.74,.80];
function poles(){
 const {post,box,group}=K,P=[];
 for(let s=3030;s<4985;){const vil=s>A.village-30,x=vil?8.45:11.4+hsh(s,4)*1.2;
  if(!(abs(s-A.fin)<6||abs(s-CRABPOT.table[0])<10)){const p=at(s,x);p[2]=vil?height(s)+.14:ground(p[0],p[1])-.2;const ok=vil||gNear>6.5;if(ok)P.push([s,p])}
  s+=vil?38+hsh(s,5)*6:46+hsh(s,5)*10}
 group({from:2480,far:650},()=>{
  const top=[];P.forEach(([s,p],i)=>{const F=K.frameAt(p,heading(s)+(hsh(i,8)-.5)*.06),lean=(hsh(i,9)-.5)*.12;
   post(F(0,0,-.5),F(lean,0,10.9),.16,POLEWOOD,7,.12,11);
   box(F,-1.25,-.07,9.62,1.25,.07,9.78,POLEWOOD,11,1);for(const u of [-.55,.55])post(F(u*.9,0,9.62),F(lean*.85,0,8.9),.03,IRON,4);
   const ins=[[-1.05,9.78],[1.05,9.78],[lean,10.9]];for(const [u,z] of ins){post(F(u,0,z),F(u,0,z+.2),.045,[.62,.74,.68],6,.03,7)}
   if(i%3===1){post(F(lean*.8+.32,0,8.0),F(lean*.8+.32,0,9.1),.27,[.56,.58,.58],9,.27,16);post(F(lean*.8+.32,0,9.1),F(lean*.8+.32,0,9.2),.2,[.5,.52,.52],9,.05,16)}
   post(F(lean*.6-.18,0,7.55),F(lean*.6-.18,0,7.75),.07,IRON,5);
   top.push([...ins.map(([u,z])=>F(u,0,z+.2)),F(lean*.6-.24,0,7.62)]);if(i%3===2)K.put()});
  K.put();
  // the wires: four, hanging between the poles
  for(let i=0;i+1<top.length;i++){const a=top[i],b=top[i+1],L=hypot(...sub(b[0],a[0]));if(L>80)continue;
   for(let j=0;j<4;j++){const sag=j===3?.75:.5,n=8;let o=a[j];for(let k=1;k<=n;k++){const t=k/n,q=lerp(a[j],b[j],t);q[2]-=sag*4*t*(1-t)*L/45;post(o,q,j===3?.018:.012,WIRE,3);o=q}}
   if(i%4===3)K.put()}
 })}

// ----- Hale Farm: the driveway with its gate and mailbox, the farmhouse, the redwood water tank -----
function farm(){
 const {q,post,box,group}=K;group({from:2700,to:4300,far:800},()=>{
  // the barn's frame, as in meadow(): its doors face the road
  const o=at(3465,52);o[2]=ground(o[0],o[1])+.4;const B=K.frameAt(o,heading(3465)+PI/2+.3),end=B(0,-2.5,0),st=at(3449,5.7);
  const n=round(hypot(end[0]-st[0],end[1]-st[1])/2),d=unit([end[0]-st[0],end[1]-st[1],0]),sd=[-d[1],d[0],0];
  for(let i=0;i<n;i++){const P=(t,e)=>{const c=lerp(st,end,t),p=add(c,mul(sd,e*(1.7+.15*sin(t*9))));p[2]=ground(p[0],p[1])+.06;return p};const a=i/n,b=(i+1)/n;K.q4(P(a,-1),P(a,1),P(b,1),P(b,-1),[-1.7,a*n*2],[1.7,a*n*2],[1.7,b*n*2],[-1.7,b*n*2],[.66,.56,.44],21,[0,0,1])}
  // two tracks of grass down the middle
  for(let i=1;i<n;i++){const c=lerp(st,end,i/n),p=[c[0],c[1],ground(c[0],c[1])];tuft(p[0],p[1],p[2],.35,[1.0,.95,.7])}
  // the gate, open, and the mailbox on its post
  {const F=K.frame(3449,8.9);for(const v of [-2.1,2.1]){post(F(0,v,-.4),F(0,v,1.5),.11,TIMBER,6)}const G=K.frameAt(F(0,2.1,0),heading(3449)+PI*.42);for(const z of [.3,.65,1.0,1.35])box(G,-.04,-3.9,z,.04,0,z+.1,[1.05,1.02,.95],5);box(G,-.04,-3.9,.3,.04,-3.8,1.45,[1.05,1.02,.95],5);post(G(0,-3.85,.3),G(0,-.1,1.4),.03,[1.05,1.02,.95],4)}
  mailbox(3445.5,6.9,[.42,.44,.47],'HALE');mailbox(3792,6.9,[.95,.93,.88]);mailbox(4232,6.95,[.2,.24,.30]);
  // the farmhouse, white with a porch, and its windbreak
  {const p=at(3428,66);p[2]=ground(p[0],p[1])+.35;const H=K.frameAt(p,heading(3428)+PI/2+.18);house(H,10,8,{porch:1,col:[1.0,.98,.93],chim:1,roof:[.55,.52,.50],shut:[.25,.3,.28]});
   for(let i=0;i<7;i++){const t=at(3395+i*9,84+hsh(i,2)*4),z=ground(t[0],t[1]);card(t[0],t[1],z-.6,13+hsh(i,3)*6,'fir',mul(NEEDLE,.7+.3*hsh(i,4)))}}
  // the redwood water tank on its tower
  {const p=at(3492,63);p[2]=ground(p[0],p[1]);const F=K.frameAt(p,.3);for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])post(F(a*1.5,b*1.5,-.4),F(a*1.3,b*1.3,4.6),.12,DARKWOOD,6,.11,11);
   for(const z of [1.6,3.2])for(const [a,b,c,e] of [[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]])post(F(a*1.45,b*1.45,z),F(c*1.45,e*1.45,z+1.3),.05,DARKWOOD,4,.05,11);
   box(F,-1.8,-1.8,4.6,1.8,1.8,4.8,DARKWOOD,11,1);post(F(0,0,4.8),F(0,0,8.1),2.05,[.78,.56,.42],16,1.95,11);for(const z of [5.4,6.5,7.5])post(F(0,0,z),F(0,0,z+.09),2.09,IRON,16,2.09,16);
   post(F(0,0,8.1),F(0,0,9.4),2.25,[.55,.50,.46],16,.08,12)}
  // cattle on the dry grass would be a step too far; a few hay bales and a tractor track instead are in meadow()
 })}
function mailbox(s,x,c,name){const {post,box}=K,F=K.frame(s,x);post(F(0,0,-.3),F(0,0,1.05),.05,TIMBER,4);box(F,-.24,-.1,1.0,.24,.1,1.06,TIMBER,11,.5);
 box(F,-.11,-.24,1.06,.11,.24,1.25,c,16);post(F(0,-.24,1.25),F(0,.24,1.25),.11,c,8,.11,16);box(F,.115,.02,1.12,.13,.06,1.42,[1.1,.22,.16],16)}

// ----- the old wood: stumps of the giants logged a century ago, each in its ring of young trees; fallen logs; ferns crowding the verges -----
function bayBoats(){
 K.group({from:1100,far:3000,flat:1},()=>{let seed0=seed;seed=99;
  for(let i=0;i<22;i++){const s=3000+rnd()*1950,x=-(240+rnd()**.8*2200),p=at(s,x);if(p[0]>shoreX(p[1])-80)continue;p[2]=0;const a=rnd()*TAU,F=K.frameAt(p,a),L=6+rnd()*6,W=L*.32,mast=L*1.35;
   const hull=rnd()<.8?[1.25,1.24,1.2]:[.3,.38,.52];for(const e of [-1,1]){K.q(F(e*W*.5,-L/2,.7),F(e*W*.5,L*.2,.7),F(e*W*.2,L*.2,-.1),F(e*W*.2,-L/2,-.1),hull,5);K.q(F(e*W*.5,L*.2,.7),F(0,L/2,.8),F(0,L/2,-.1),F(e*W*.2,L*.2,-.1),hull,5)}
   K.q(F(-W*.5,-L/2,.7),F(W*.5,-L/2,.7),F(W*.5,L*.2,.7),F(-W*.5,L*.2,.7),[1.05,.95,.8],11);K.tri(F(-W*.5,L*.2,.7),F(W*.5,L*.2,.7),F(0,L/2,.8),[0,0],[1,0],[.5,1],[1.05,.95,.8],11);
   if(rnd()<.8){const m=F(0,L*.12,.7),tl=rnd()*.35+.15,top=add(m,[0,0,mast]),sail=[1.35,1.33,1.28];K.post(m,top,.07,[.9,.9,.88],4,.04,16);
    K.tri(add(m,[0,0,1.2]),top,F(tl,-L*.42,1.4),[0,0],[0,1],[1,0],sail,5);K.tri(add(m,[0,0,1.6]),add(m,[0,0,mast*.85]),F(-tl*.6,L*.48,1.0),[0,0],[0,1],[1,0],sail,5)}
   else box3(F,L,W)}
  seed=seed0})}
function box3(F,L,W){K.box(F,-W*.35,-L*.25,.7,W*.35,L*.15,2.1,[1.2,1.18,1.12],5);K.post(F(0,-L*.1,2.1),F(0,-L*.1,5.5),.05,IRON,4)}

// ----- the quay: benches looking out, gulls on the wall and the posts, crab pots and floats stacked on the jetty -----
function gull(p,h,c=1){const F=K.frameAt(p,h),{post,q}=K;post(F(0,-.17,.12),F(0,.12,.14),.07,GULLW,6,.06,5);post(F(0,.12,.14),F(0,.2,.22),.04,GULLW,6,.045,5);post(F(0,.2,.25),F(0,.24,.26),.045,GULLW,6,.03,5);post(F(0,.26,.255),F(0,.32,.245),.012,[1.2,.95,.2],4,.004,5);
 for(const e of [-1,1])q(F(e*.075,-.1,.17),F(e*.075,.12,.19),F(e*.06,.12,.11),F(e*.06,-.24,.09),GULLG,5);q(F(-.05,-.24,.1),F(.05,-.24,.1),F(.03,-.32,.12),F(-.03,-.32,.12),[.12,.12,.13],5);
 for(const e of [-.03,.03])post(F(e,0,0),F(e,0,.08),.008,[1.0,.75,.4],3)}
function quayLife(){
 const {q,post,box,group}=K;group({from:3900,far:320},()=>{
  // benches on the sea wall side, facing the water
  for(let s=4496;s<4980;s+=23){if(s>=QUAY[0]-4&&s<QUAY[1]+4)continue;const F=K.frameAt(at(s,-10.55,.14),heading(s)-PI/2);for(const u of [-.75,.75]){box(F,u-.04,-.25,0,u+.04,.2,.42,IRON,16);box(F,u-.04,.17,.42,u+.04,.22,.9,IRON,16)}
   for(let j=0;j<4;j++)box(F,-.95,-.24+j*.11,.42,.95,-.15+j*.11,.46,TIMBER,11,.6);for(let j=0;j<3;j++)box(F,-.95,.21,.52+j*.13,.95,.25,.62+j*.13,TIMBER,11,.6);K.put()}
  // gulls: along the wall cap, on the jetty posts, on a lamp
  let seed0=seed;seed=31;
  for(let i=0;i<16;i++){const s=4495+rnd()*470;if(s>=QUAY[0]-2&&s<QUAY[1]+2)continue;const p=at(s,-11.67,.86);gull(p,heading(s)+PI/2+(rnd()-.5)*2.2)}
  for(const [t,x0,len] of [[4573,-11.6,44],[4720,-QUAY[2],34]]){const o=at(t,x0);o[2]=2.9;const F=K.frameAt(o,heading(t)-PI/2);for(let v=2;v<len;v+=5)for(const u of [-1.7,1.7])if(rnd()<.45)gull(F(u,v,1.1),rnd()*TAU);
   // crab pots, floats, a coil of rope at the root of the jetty
   for(let k=0;k<5;k++){const u=-1.35+(k%3)*.0,v=3+k*.95,G=K.frameAt(F(u+(k>2?2.4:0),v-(k>2?2.85:0),.09),heading(t)+(rnd()-.5)*.3),z0=k===2?.62:0;crabPot(G,z0)}
   for(let k=0;k<6;k++){const p=F(1.1+rnd()*.5,1.5+rnd()*2,.09+.14),c=[[1.3,.4,.15],[1.25,1.2,1.1],[1.25,1.0,.2]][k%3];post(add(p,[0,0,-.13]),add(p,[0,0,.15]),.14,c,8,.12,16)}
   const r0=F(-1.1,1.2,.1);for(let k=0;k<3;k++)post(add(r0,[0,0,k*.05]),add(r0,[0,0,k*.05+.05]),.32-k*.04,[1.05,.95,.72],12,.32-k*.04,5);K.put()}
  // life rings on the quay wall
  for(const s of [4540,4610,4760,4905]){if(s>=QUAY[0]&&s<QUAY[1])continue;const F=K.frameAt(at(s,-11.3,.86),heading(s)+PI/2);post(F(0,0,-.86),F(0,0,1.0),.04,DARKWOOD,4);lifeRing(K.frameAt(F(0,.07,.55),heading(s)+PI/2))}
  seed=seed0})}
function crabPot(G,z0){const {post,box}=K,c=[.30,.36,.34],w=.42,h=.36;box(G,-w,-w,z0,w,w,z0+.03,c,16);for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])post(G(a*w,b*w,z0),G(a*w,b*w,z0+h),.018,c,4,.018,16);
 for(const z of [h*.5,h])for(const [a,b,e,f] of [[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]])post(G(a*w,b*w,z0+z),G(e*w,f*w,z0+z),.015,c,4,.015,16);
 for(let i=-2;i<=2;i++){post(G(i*w/3,-w,z0),G(i*w/3,-w,z0+h),.006,c,3);post(G(i*w/3,w,z0),G(i*w/3,w,z0+h),.006,c,3);post(G(-w,i*w/3,z0+h),G(w,i*w/3,z0+h),.006,c,3)}
 post(G(.1,0,z0+.06),G(.1,0,z0+.16),.09,[1.3,.45,.15],8,.09,16)}
function lifeRing(F,R=.34,r=.07){const n=14;for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,c=floor(i/(n/4))%2?[1.3,1.28,1.24]:[1.15,.25,.18];K.post(F(cos(a)*R,0,sin(a)*R),F(cos(b)*R,0,sin(b)*R),r,c,6,r,16)}}

// ----- the Crab Pot: floats and a life ring on the front, crab pots by the door, lights strung over the terrace, and the lunch on the table -----
function crabPotDress(){
 const {q,post,box,group}=K,[cs,cx]=CRABPOT.house,[ts,tx]=CRABPOT.table;group({from:3900,far:160},()=>{
  const W=K.frameAt(at(cs,cx-.02,.6),heading(cs)+PI/2);  // the front wall: u along it, v out of it toward the road (negative), z up
  // floats hanging on ropes between the windows, a ring by the door
  // on the two gable ends, between their windows
  for(const e of [-1,1]){for(const [v,n] of [[.45,3],[5.9,3]])for(let j=0;j<n;j++){const z=2.5-j*.42,u=e*6.42,c=[[1.3,.42,.15],[1.25,1.22,1.12],[1.2,.95,.18],[.35,.6,.95]][(j+round(v)+e+2)&3];post(W(e*6.27,v,z+.2),W(u,v,z+.5),.008,[1,.9,.7],3);post(W(u,v,z-.14),W(u,v,z+.2),.13,c,8,.11,16)}
   lifeRing(K.frameAt(W(e*6.36,3.0,1.9),heading(cs)),.3,.06)}
  for(const [u,k] of [[5.3,0],[5.25,1],[5.85,2]]){const G=K.frameAt(W(u,-.6-(k===2?.9:0),-.45),heading(cs)+.2*k);crabPot(G,k===1?.37:0)}
  // a slate on an easel: today's chowder
  {const F=K.frameAt(at(ts-5,10.9,.15),heading(ts)+PI/2+.3);for(const e of [-1,1]){post(F(e*.32,-.25,0),F(e*.3,0,1.05),.025,DARKWOOD,4);post(F(e*.32,.25,0),F(e*.3,0,1.05),.025,DARKWOOD,4)}
   q(F(-.32,-.13,1.0),F(.32,-.13,1.0),F(.32,-.24,.3),F(-.32,-.24,.3),[.16,.18,.17],5);for(let j=0;j<5;j++){const z=.88-j*.11,w=.22-.04*(j%3);q(F(-w,-.142-.0157*j,z),F(w,-.142-.0157*j,z),F(w,-.144-.0157*j,z-.025),F(-w,-.144-.0157*j,z-.025),[1.3,1.28,1.2],5)}}
  // lights on a wire, from the eaves out to two poles at the kerb side of the terrace
  const poleAt=[[cs-8.8,10.75],[cs+8.8,10.75]];for(const [s,x] of poleAt)post(at(s,x,.15),at(s,x,3.2),.055,DARKWOOD,6,.045,11);
  const runs=[[at(cs-8.8,10.75,3.15),W(-5.9,-.05,2.95)],[W(-5.9,-.05,2.95),at(cs-2.5,11.0,2.75)],[at(cs-2.5,11.0,2.75),W(0,-.05,2.95)],[W(0,-.05,2.95),at(cs+3,11.0,2.75)],[at(cs+3,11.0,2.75),W(5.9,-.05,2.95)],[W(5.9,-.05,2.95),at(cs+8.8,10.75,3.15)]];
  // the middle hangs from a wire across the street side: two light poles hold it
  for(const [a,b] of runs){const L=hypot(...sub(b,a)),n=max(4,round(L/.6));let o=a;for(let k=1;k<=n;k++){const t=k/n,p=lerp(a,b,t);p[2]-=.45*4*t*(1-t);post(o,p,.006,WIRE,3);if(k<n){post(add(p,[0,0,-.02]),add(p,[0,0,-.09]),.028,[1.5,1.38,1.05],6,.02,5)}o=p}}
  // the lunch: bread bowls of chowder at the six places, an oyster platter on ice, lemons, a pail of crab, napkins
  const F=K.frame(ts,tx);for(let i=0;i<6;i++){const p=F(i%2?.20:-.20,(floor(i/2)-1)*.95,.97);
   const ring=[[0,.07],[.018,.09],[.042,.099],[.066,.093],[.083,.078],[.088,.07]];for(let j=0;j+1<ring.length;j++)post(add(p,[0,0,ring[j][0]]),add(p,[0,0,ring[j+1][0]]),ring[j][1],lerp([.78,.56,.36],[.60,.36,.19],j/4),16,ring[j+1][1],5);post(add(p,[0,0,.078]),add(p,[0,0,.081]),.068,[1.25,1.14,.86],16,.066,5);
   const sp=add(p,[0,0,.08]);post(add(sp,[.02,.0,0]),add(sp,[.09,.04,.07]),.006,[.85,.86,.88],3,.006,16);
   const n=F(i%2?.36:-.36,(floor(i/2)-1)*.95+.13,.925);box(K.frameAt(n,heading(ts)+.2),-.07,-.07,0,.07,.07,.008,[1.3,1.3,1.26],5)}
  {const c=F(0,-.475,.925);post(c,add(c,[0,0,.012]),.24,[.85,.86,.88],16,.24,16);post(add(c,[0,0,.012]),add(c,[0,0,.03]),.22,[1.3,1.32,1.34],14,.19,5);
   for(let j=0;j<9;j++){const a=j/9*TAU+.2,r=j%3?.15:.07,o=add(c,[cos(a)*r,sin(a)*r,.032]);post(o,add(o,[0,0,.012]),.045,[.88,.86,.80],7,.035,5);post(add(o,[0,0,.012]),add(o,[0,0,.016]),.03,[.82,.78,.68],7,.03,5)}
   for(let j=0;j<3;j++){const a=j/3*TAU+.9,o=add(c,[cos(a)*.03,sin(a)*.03,.035]);post(o,add(o,[cos(a)*.03,sin(a)*.03,.02]),.018,[1.35,1.2,.3],5,.01,5)}}
  {const c=F(.02,1.38,.925);post(c,add(c,[0,0,.2]),.12,[.80,.82,.84],12,.15,16);for(let j=0;j<5;j++){const a=j*1.3,o=add(c,[cos(a)*.055,sin(a)*.055,.19]),d=[cos(a+1.6)*.06,sin(a+1.6)*.06,.02];post(sub(o,d),add(o,d),.032,[1.15,.30,.14],7,.02,5);post(add(o,d),add(add(o,d),[d[1]*.6,-d[0]*.6,.05]),.018,[1.2,.36,.18],5,.006,5)}
   const nd=F(-.05,1.58,.925);box(K.frameAt(nd,heading(ts)),-.06,-.05,0,.06,.05,.14,[.82,.84,.86],16);box(K.frameAt(nd,heading(ts)),-.045,-.035,.14,.045,.035,.17,[1.3,1.3,1.28],5)}
 })}

// ----- signs: the narrow bridge, the town line, the limit through the village -----
function signsAlong(){board(4376,9.3,15,2.1,.62,1.9);square(4410,8.3,6)}
const square=(s,x,i,turn=0)=>{const F=K.frameAt(at(s,x),heading(s)+turn),[a,b,c,d]=tileUV(6,i);K.q4(F(-.38,0,2.75),F(.38,0,2.75),F(.38,0,1.85),F(-.38,0,1.85),[a,b],[c,b],[c,d],[a,d],[1,1,1],6);K.q(F(-.38,.03,2.75),F(.38,.03,2.75),F(.38,.03,1.85),F(-.38,.03,1.85),ASH,16);K.post(F(0,.06,-.5),F(0,.06,2.7),.04,ASH,5)};

// ----- gulls in the air over Gull Point and the quay: wheeling, a few wingbeats, a long glide. Drawn each frame from the vertex number alone -----
const gullPr=program(`uniform mat4 vp;uniform float time;uniform vec3 C;out vec3 col;out vec3 wp;
float h(float n){return fract(sin(n*91.17)*43758.5453);}
void main(){int g=gl_VertexID/18,j=gl_VertexID%18;float i=float(g)+C.z*.37;
 float R=12.+34.*h(i+1.),sp=(.16+.12*h(i+2.))*(h(i+3.)<.5?-1.:1.),a=time*sp+h(i+4.)*6.283,z=C.z+7.+20.*h(i+5.)+2.5*sin(time*.21+i);
 vec2 o=vec2(cos(h(i+6.)*6.283),sin(h(i+6.)*6.283))*45.*h(i+7.);vec3 p=vec3(C.xy+o+vec2(cos(a),sin(a))*R,z);
 vec3 f=normalize(vec3(-sin(a),cos(a),0.)*sign(sp)),r=normalize(vec3(f.y,-f.x,0.)),u=vec3(0.,0.,1.);r=normalize(r+u*sign(sp)*.25);u=cross(r,f);
 float ph=time*(5.5+2.*h(i+8.))+i*3.,flap=step(.62,fract(time*.09+h(i+9.))),b=flap*sin(ph)*.55+(1.-flap)*.06,b2=b*1.5+.12;
 int side=j<9?-1:1;int k=j%9;float s=float(side);
 vec3 sh=vec3(0.),el=r*s*.34+u*.34*sin(b),tp=el+(r*s*cos(b2)+u*sin(b2))*.42;
 vec3 c0=-f*.0+f*.10,c1=-f*.12;vec3 P;float dark=0.;
 if(k<6){vec3 Q[6]=vec3[6](sh+f*.11,el+f*.09,el-f*.12,sh+f*.11,el-f*.12,sh-f*.14);P=Q[k];}
 else{vec3 Q[3]=vec3[3](el+f*.09,tp+f*.02,el-f*.12);P=Q[k-6];dark=k==7?1.:.35;}
 wp=p+P*1.6;col=mix(vec3(.80,.82,.85),vec3(.05,.05,.06),dark);gl_Position=vp*vec4(wp,1.);}`,`in vec3 col;in vec3 wp;uniform vec3 eye;out vec4 frag;
${GLSL_LIGHT}
void main(){vec3 c=col*col*(dySunC*.42+vec3(.45,.55,.72));frag=vec4(dyTone(dyHaze(c,wp,eye)),1.);}`);
const GULLS=[[4690,-35,0,4200,5000],[4580,-80,0,4200,5000]];
function drawGulls(t,s){let u=null;for(const [gs,gx,z,a,b] of GULLS){if(s<a||s>b)continue;const c=at(gs,gx);c[2]=gx>0?height(gs)+30:0;
 if(!u){u=use(gullPr);DAYLIGHT.bind(u);gl.uniform1f(u.time,t);gl.uniform3fv(u.eye,eye);gl.bindVertexArray(null);gl.disable(gl.CULL_FACE)}gl.uniform3fv(u.C,c);gl.drawArrays(gl.TRIANGLES,0,18*7)}}

// ----- Ellery Cove's pavements: trees along the sea wall, pumpkins and apples outside the General Store, a rack of bicycles, tables outside the Harbor Inn,
// rods and buckets by the bait shop, newspaper boxes, and people out on a Saturday
function streetLife(){
 const {q,post,box,group}=K;group({from:3900,far:380},()=>{let seed0=seed;seed=515;
  const at2=(s,x,z=.14)=>at(s,x,z),Fr=(s,x,turn=0,z=.14)=>K.frameAt(at(s,x,z),heading(s)+turn);
  // trees in grates on the sea side of the street, between the benches and the lamps
  for(const s of [4530,4577,4600,4830,4876,4922,4968]){const p=at2(s,-10.5);box(Fr(s,-10.5),-.6,-.6,-.01,.6,.6,.015,[.22,.22,.23],16);broadleaf(p[0],p[1],p[2],6.5+rnd()*2,rnd()<.6?0:1,{n:36,wide:.38})}
  K.put();
  const store=VILLAGE.find(v=>v.o.sign===1),bait=VILLAGE.find(v=>v.o.sign===13),inn=VILLAGE.find(v=>v.o.hang===11);
  if(store){const s0=store.s;
   // October: hay, pumpkins, apples in crates, a bucket of flowers
   for(const [ds,x] of [[-4.2,10.25],[3.0,10.25]]){box(Fr(s0+ds,x),-.55,-.38,0,.55,.38,.42,[1.15,.95,.55],5);for(let j=0;j<5;j++){const p=at2(s0+ds+(j-2)*.42,x-.55-rnd()*.35,.14),r=.13+rnd()*.1;boulder(p[0],p[1],p[2]+r*.5,r,j+900+ds*10,[.92,.34,.05],5);post([p[0],p[1],p[2]+r*1.2],[p[0]+.02,p[1],p[2]+r*1.2+.07],.02,[.4,.5,.2],4)}
    for(let j=0;j<3;j++){const p=at2(s0+ds+(j-1)*.45,x,.56),r=.16;boulder(p[0],p[1],p[2]+r*.4,r,j+950+ds*10,[.88,.31,.05],5)}}
   for(const [ds,c] of [[-1.7,[1.15,.25,.2]],[-1.0,[.75,.9,.3]],[1.4,[1.15,.25,.2]]]){const F=Fr(s0+ds,10.3);box(F,-.3,-.22,0,.3,.22,.32,[.75,.58,.40],11,.5);for(let j=0;j<6;j++){const p=F(-.18+(j%3)*.18,-.08+floor(j/3)*.16,.36);boulder(p[0],p[1],p[2],.06,j+970,c,5)}}
   // newspaper boxes and a rack of bicycles
   const nb=[[.25,.42,.75],[1.2,.3,.2],[1.2,1.0,.25]];nb.forEach((c,j)=>{const F=Fr(s0+5.8+j*.6,9.95);box(F,-.24,-.22,0,.24,.22,1.05,c,16);box(F,-.2,-.23,.62,.2,-.22,.95,[.3,.34,.38],7)});
   const R=Fr(s0+9.3,9.85);for(let j=0;j<4;j++){post(R(0,-1.2+j*.8,-.01),R(0,-1.2+j*.8,.75),.025,IRON,5,.025,16)}post(R(0,-1.2,.75),R(0,1.2,.75),.025,IRON,5,.025,16);
   for(let j=0;j<3;j++)bicycle(K.frameAt(R(-.05-.02*j,-.8+j*.8,0),heading(s0)+PI/2+(j-1)*.06),[[.8,.15,.12],[.15,.35,.6],[.2,.45,.3]][j])}
  if(bait){const F=Fr(bait.s+2.2,10.3);post(F(0,0,0),F(0,0,.5),.18,[.55,.58,.62],10,.2,16);for(let j=0;j<5;j++)post(F((j-2)*.05,0,.4),F((j-2)*.25,.1*(j%2),2.6),.008,[.3,.25,.2],3,.005);
   const G=Fr(bait.s-2.5,10.3);for(let j=0;j<3;j++)post(G(0,(j-1)*.45,0),G(0,(j-1)*.45,.4),.17,[.85,.88,.9],10,.19,16);}
  // goods in the shop windows: shelves of tins and boxes, jars, a hand-lettered card
  for(const v of VILLAGE)if(v.o.trade){const o=at(v.s,v.x);o[2]=height(v.s)+.05;const F=K.frameAt(o,heading(v.s)+PI/2),base=.45,W=v.w;for(const e of [-1,1]){const a=e*1.15,b=e*(W/2-.6),u0=min(a,b),u1=max(a,b);
    for(const z of [base+.62,base+1.25])K.box(F,u0,-.30,z-.03,u1,-.07,z,[.75,.62,.48],11,.5);
    for(let u=u0+.08;u<u1-.1;u+=.16+rnd()*.06)for(const z of [base+.62,base+1.25]){if(rnd()<.25)continue;const h=.12+rnd()*.22,c=mulc([[.95,.35,.3],[.4,.5,.75],[1.0,.92,.55],[.92,.9,.84],[.5,.72,.5],[.95,.65,.38],[.75,.6,.45],[.88,.86,.8]][floor(rnd()*8)],.85);K.box(F,u,-.24,z,u+.11,-.12,z+h,c,5)}
    if(rnd()<.6)K.box(F,(u0+u1)/2-.22,-.1,base+1.5,(u0+u1)/2+.22,-.09,base+1.8,[1.25,1.22,1.1],5)}}
  // tables and chairs outside the Harbor Inn, an umbrella over each
  if(inn)for(const ds of [-3.5,3.2]){const F=Fr(inn.s+ds,9.75);post(F(0,0,0),F(0,0,.72),.03,IRON,5);post(F(0,0,.72),F(0,0,.75),.34,[.95,.95,.92],14,.34,16);
   for(const v of [-.6,.6]){const C=Fr(inn.s+ds+v,9.75,v>0?PI:0);box(C,-.2,-.2,.44,.2,.2,.47,[.25,.3,.28],16);box(C,-.2,-.22,.47,.2,-.18,.88,[.25,.3,.28],16);for(const [a,b] of [[-.17,-.17],[.17,-.17],[-.17,.17],[.17,.17]])post(C(a,b,0),C(a,b,.44),.015,[.25,.3,.28],4,.015,16)}
   const p=F(0,0,.75);post(p,add(p,[0,0,1.6]),.025,WHITE,5);for(let i=0;i<8;i++){const a=i*PI/4,b=a+PI/4,r=1.2;K.tri(add(p,[0,0,1.65]),add(p,[cos(a)*r,sin(a)*r,1.25]),add(p,[cos(b)*r,sin(b)*r,1.25]),[0,0],[1,0],[0,1],i%2?WHITE:[.25,.45,.35],5)}}
  // a bicycle leaning on the Crab Pot's fence
  bicycle(K.frameAt(at(CRABPOT.house[0]-10.4,10.95,.15),heading(CRABPOT.house[0])),[.95,.85,.7]);
  K.put();
  // people on the pavements, in twos and alone
  const spots=[[4452,9.6,PI/2],[4453,9.7,-PI/2],[4486,9.4,0],[4503,9.9,PI],[4520,-9.4,-PI/2],[4562,9.5,.3],[4563.2,9.9,PI+.3],[4612,-9.6,PI/2],[4818,9.3,0],[4852,9.8,PI/2],[4853.1,9.7,-PI/2],[4900,-9.4,PI],[4945,9.6,0],[4580,-9.2,1.4]];
  spots.forEach(([s,x,t],j)=>person(s,x,t,(j*3+1)%10,.14));
  seed=seed0})}
function bicycle(F,c){const {post,box}=K,wheel=(v)=>{const n=14;for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU;post(F(0,v+cos(a)*.34,.34+sin(a)*.34),F(0,v+cos(b)*.34,.34+sin(b)*.34),.018,[.08,.08,.08],4,.018,5)}post(F(-.04,v,.34),F(.04,v,.34),.03,[.6,.6,.62],5,.03,16)};
 wheel(-.52);wheel(.52);const P=(v,z)=>F(0,v,z),T=(a,b,r=.018)=>post(a,b,r,c,5,r,16);
 T(P(-.12,.34),P(-.2,.86));T(P(-.2,.86),P(.33,.83));T(P(.33,.83),P(-.12,.34),.022);T(P(-.12,.34),P(-.52,.34),.012);T(P(-.2,.86),P(-.52,.34),.012);T(P(.33,.83),P(.52,.34),.016);T(P(.33,.83),P(.31,1.0));
 post(F(-.26,.31,1.0),F(.26,.31,1.0),.014,[.15,.15,.15],4,.014,16);box(F,-.07,-.32,.92,.07,-.1,.96,[.12,.1,.09],5)}
 return {meadow,coast,village,fair,far,poles,farm,bayBoats,quayLife,crabPotDress,signsAlong,streetLife,drawGulls,CRABPOT,QUAY}
})(rat,rhd,rht,RA,RK,(s,x,turn,look,z)=>rperson(s+OFF,x,turn,look,z),(s,x)=>kept(s+OFF,x));
const {CRABPOT,QUAY}=COVE;
function drawGulls(t,s){COVE.drawGulls(t,s-OFF)}
function coveBuild(){const C=COVE;C.meadow();C.coast();C.village();C.fair();C.poles();C.farm();C.bayBoats();C.quayLife();C.crabPotDress();C.signsAlong();C.streetLife()}
