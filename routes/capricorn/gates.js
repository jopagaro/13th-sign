// ---------- CAPRICORN: the Front Gates of Redwood Academy, where the Rivalry page leaves Eli and the Porsche (routes/rivalry, 5:05 PM) ----------
// The Rivalry ends inside the gates: the Porsche on the left of the avenue as one comes in (here, going out, on the right: x +3.4, 17 m inside the piers,
// its nose to the school), Eli where he stood with Vera by the left pier, Vera gone up the avenue on her Ducati. This page starts there: he gets in
// through the door, the car turns round on the avenue and goes out through the gates onto the bay road, under the redwoods, to the fork where the bay
// road goes on down to the cove and this one goes off over the hills.
// The look is the Rivalry's (../rivalry/places.js academy(), ../keep-up/academy.js avenue()): two stone piers with caps and lanterns, the iron leaves
// standing open, a low stone wall with iron railings curving away each side; inside, the avenue of maples gold in October, iron lamp standards, a white
// rail fence each side, the playing field; round it all the coast redwoods (../rivalry/land.js bole() and redwood(), drawn here as there, in this page's
// kit, with the same flora picture). The school itself stands at the end of the avenue, 392 m in, only as far off as it is seen from the gates.
// Metres: the road's own s and x (route.js), M.gate the piers; the avenue goes on past roadStart in a straight line (AP below) to the school.
const GATE={s:M.gate,car:[M.gate-17,3.4],eli:[M.gate-11.2,6.1],school:M.gate-392,field:[M.gate-235,M.gate-95]};
const GSTONE=[.86,.80,.70],GCAP=[.93,.89,.81],GIRON=[.11,.115,.12],GGILT=[.78,.60,.30],GWHITE=[1.0,.985,.94],GBRICK=[.66,.37,.29],GSLATE=[.33,.35,.40];
// a point on the road, or on the avenue's line past its start
function AP(s,x=0,z=0){if(s>=roadStart)return at(s,x,z);const h=heading(roadStart),o=at(roadStart),d=roadStart-s;return [o[0]-sin(h)*d+cos(h)*x,o[1]-cos(h)*d-sin(h)*x,o[2]+z]}
const APF=(s,x,turn=0)=>K.frameAt(AP(s,x),heading(roadStart)+turn);
// how much of the ground is the school's mown grass: along the avenue and the bay road to short of the fork
function lawnAt(x,y){const a=AP(M.start-300),b=at(M.fork-40),dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy)),d=hypot(x-a[0]-dx*t,y-a[1]-dy*t);return 1-sm(42,115,d)}
// the avenue past the road's start, as more points of the road for the ground (land.js puts them with the road's own)
const AVPTS=[];for(let s=M.start-300;s<roadStart+2;s+=4){const p=AP(s),h=heading(roadStart);AVPTS.push([p[0],p[1],p[2],cos(h),-sin(h),s,0])}

// ----- the trees: The Rivalry's (../rivalry/land.js), in this page's kit -----
const GFOR={red:[.01,0,.46,1],top:[.01,0,.46,.46]},GBARK=[.86,.72,.60],GNEEDLE=[.80,.90,.86];
function gCard(x,y,z,h,kind,col,ang=rnd()*PI){const w=h*(kind==='red'?.35:.76)*.5;for(const a of [ang,ang+PI/2]){const u=[cos(a)*w,sin(a)*w,0],N=[-sin(a),cos(a),.25];K.q([x-u[0],y-u[1],z+h],[x+u[0],y+u[1],z+h],[x+u[0],y+u[1],z],[x-u[0],y-u[1],z],col,4,GFOR[kind],N)}}
// a coast redwood's trunk: one fluted skin, flared at the foot (k 3; alpha below .995 marks it for the redwood bark in day.js)
function gBole(x,y,z,h,r,c,n=12,lobes=3,sink=3.4){
 const ph=hsh(x,y)*6,rep=max(1,round(r*2.2)),R=[[-sink,2.0],[.05,1.62],[1.3,1.28],[4.2,1.06],[h*.5,.8],[h,.30]].map(([q,f])=>{const o=[];for(let i=0;i<=n;i++){const a=TAU*i/n,g=r*f*(1+.11*sin(a*lobes+ph)*sm(5,0,q));o.push({p:[x+cos(a)*g,y+sin(a)*g,z+q],N:[cos(a),sin(a),.06]})}o.q=q;return o});
 const bk=[...mul(c,.55+.5*hsh(y,x)),.99];
 for(let j=0;j<5;j++)for(let i=0;i<n;i++){const a=R[j+1][i],b=R[j+1][i+1],d=R[j][i+1],e=R[j][i];K.q4(a.p,b.p,d.p,e.p,[rep*i/n,-R[j+1].q/3.4],[rep*(i+1)/n,-R[j+1].q/3.4],[rep*(i+1)/n,-R[j].q/3.4],[rep*i/n,-R[j].q/3.4],bk,3,[a.N,b.N,d.N,e.N])}}
function gRedwood(x,y,z,h,r){const c=mul(GNEEDLE,.80+.35*hsh(x,y)),from=.26+.16*hsh(y,x),n=24;gBole(x,y,z,h*.97,r,GBARK);
 for(let i=0;i<n;i++){const q=from+(1.0-from)*((i+rnd()*.8)/n),a=i*2.4+rnd()*1.1,L=(2.2+h*.13)*(1.22-q)*(.75+.5*rnd())+.8,cell=FL([0,1,3][floor(rnd()*3)]);
  for(const rl of [rnd()*.5-.25,.9+rnd()*.5,-1.-rnd()*.4])bough([x+cos(a)*r*.2,y+sin(a)*r*.2,z+h*q],a,L,-.18-.25*rnd(),rl,cell,c)}
 gCard(x,y,z+h*.80,h*.26,'top',c)}
// a maple of the avenue, gold: a bent trunk, limbs and sprays (The Rivalry's broadleaf, kind 0)
function gMaple(x,y,z,h,wide=.42){
 const r=.018*h+.1,c=mul([1.1,1.08,1],.85+.3*hsh(x,y)),B=[.80,.75,.70],t=[x+(rnd()-.5)*h*.12,y+(rnd()-.5)*h*.12,z+h*.36];K.post([x,y,z-.6],t,r*1.5,B,8,r,3);const W=h*wide;
 for(let i=0;i<7;i++){const a=i*.9+rnd()*.7,e=[t[0]+cos(a)*W*.62,t[1]+sin(a)*W*.62,z+h*(.58+.22*rnd())];K.post(t,e,r*.62,B,5,r*.16,3)}
 const n=round(46*2.1);for(let i=0;i<n;i++){const a=i*2.4,q=rnd(),rr=sqrt(q)*W*.72,zz=z+h*(.40+.46*rnd()*(1-.45*q)+.04),L=min(2.9,h*.20)*(.75+.5*rnd());
  bough([x+cos(a)*rr*.6,y+sin(a)*rr*.6,zz],a+(rnd()-.5)*.8,L,-.1+.5*rnd(),(rnd()-.5)*2.6,FL(rnd()<.8?0:1,1),mul(c,.72+.45*((zz-z)/h)))}}

// ----- the gates, the avenue, the school's grounds -----
function gates(){
 const {q,post,box}=K,g=GATE.s,zg=height(g);
 // the school's ground is level: the avenue, the gates, round them (LEVEL in land.js)
 {const z=height(roadStart)-.28;for(let s=M.start-300;s<M.gate+30;s+=25){const p=AP(s);LEVEL.push([p[0],p[1],38,z,55])}}
 // keep the hills' own oaks, grass and rock off the school's ground
 for(let s=M.start-300;s<M.fork-40;s+=20){const p=AP(s);CLEAR.push([p[0],p[1],78])}
 K.group({far:900},()=>{
  // the avenue past the road's start, paved as the road, its two yellow lines, to the school
  for(let s=M.start-300;s<roadStart+2;s+=2){const b=s+2,w=pavedAt(roadStart),C=[0,0,(w-.32)/4,1];if(s%48===0)K.put();
   for(let i=0;i<8;i++){const f=-1+2*i/8,e=-1+2*(i+1)/8;K.q4(AP(s,f*w),AP(s,e*w),AP(b,e*w),AP(b,f*w),[f*w,s],[e*w,s],[e*w,b],[f*w,b],C,1,[0,0,1])}}
  K.put();
  // the two piers: stone, a cap, a lantern; a dark bronze plate on each, the school's name too worn to read from the road
  for(const e of [-1,1]){const F=K.frame(g,e*8.1);box(F,-1.1,-1.1,-.4,1.1,1.1,4.3,GSTONE,8,1.5);box(F,-1.35,-1.35,4.3,1.35,1.35,4.62,GCAP,8,1.5);box(F,-.9,-.9,4.62,.9,.9,4.95,GSTONE,8,1.5);
   post(F(0,0,4.95),F(0,0,5.42),.5,GIRON,8,.4);post(F(0,0,5.42),F(0,0,6.35),.34,[.9,.86,.7],8,.46,7);post(F(0,0,6.35),F(0,0,6.95),.62,GIRON,8,.03);
   for(const v of [-1.13,1.13])q(F(-.98*sign(v),v,3.0),F(.98*sign(v),v,3.0),F(.98*sign(v),v,2.55),F(-.98*sign(v),v,2.55),[.20,.16,.11],16);
   // the wall: stone to the knee with a coping, iron railings above with gilt tips, curving away outward from the pier, nine lengths of 2.6 m
   for(let i=0;i<9;i++){const u=j=>9.2+j*2.6,v=j=>.045*j*j,A=at(g+v(i),e*u(i)),B=at(g+v(i+1),e*u(i+1));A[2]=ground(A[0],A[1]);B[2]=ground(B[0],B[1]);const zt=max(A[2],B[2])+.95,dir=unit(sub(B,A)),n=[-dir[1],dir[0],0];
    for(const off of [-.22,.22]){const o=mul(n,off);q(add(add(A,o),[0,0,zt-A[2]]),add(add(B,o),[0,0,zt-B[2]]),add(add(B,o),[0,0,-.8]),add(add(A,o),[0,0,-.8]),GSTONE,8,[i*1.75,-.63,i*1.75+1.75,.5])}
    const n3=mul(n,.3);q(add(add(A,n3),[0,0,zt-A[2]+.1]),add(add(B,n3),[0,0,zt-B[2]+.1]),add(sub(B,n3),[0,0,zt-B[2]+.1]),add(sub(A,n3),[0,0,zt-A[2]+.1]),GCAP,8,[i*1.75,0,i*1.75+1.75,.4]);
    for(const off of [-.3,.3]){const o=mul(n,off);q(add(add(A,o),[0,0,zt-A[2]+.1]),add(add(B,o),[0,0,zt-B[2]+.1]),add(add(B,o),[0,0,zt-B[2]-.02]),add(add(A,o),[0,0,zt-A[2]-.02]),GCAP,8)}
    const Az=[A[0],A[1],zt],Bz=[B[0],B[1],zt];for(let j=0;j<9;j++){const p=lerp(Az,Bz,j/9);post(add(p,[0,0,.1]),add(p,[0,0,1.4]),.022,GIRON,4);post(add(p,[0,0,1.4]),add(p,[0,0,1.65]),.05,GGILT,4,.005)}
    for(const h of [.3,1.25])post(add(Az,[0,0,h]),add(Bz,[0,0,h]),.025,GIRON,4)}
   // the leaves, standing open, swung out towards the bay road; arched at the top
   const L=j=>at(g+1.2+j,e*(6.7+j*.16));for(let j=0;j<=4.2;j+=.3){const hgt=3.0+.9*sin(j/4.2*PI*.5);post(add(L(j),[0,0,.15]),add(L(j),[0,0,hgt]),.025,GIRON,4);post(add(L(j),[0,0,hgt]),add(L(j),[0,0,hgt+.25]),.055,GGILT,4,.005);
    if(j)for(const z of [.3,1.5,2.7])post(add(L(j-.3),[0,0,z]),add(L(j),[0,0,z]),.03,GIRON,4)}
   post(add(L(0),[0,0,.1]),add(L(0),[0,0,3.1]),.06,GIRON,6);post(add(L(4.2),[0,0,.1]),add(L(4.2),[0,0,3.95]),.05,GIRON,6)}
  K.put();
  // inside: the white rail fence each side, the lamp standards, the maples
  for(const e of [-1,1]){
   for(let s=M.start-300;s<g-12;s+=3){const a=AP(s,e*9.2),b=AP(s+3,e*9.2);post(add(a,[0,0,-.4]),add(a,[0,0,1.1]),.07,GWHITE,5);for(const z of [.45,.95])post(add(a,[0,0,z]),add(b,[0,0,z]),.045,GWHITE,4);if(s%48<3)K.put()}
   for(let s=g-16;s>M.start-300;s-=28){const F=APF(s,e*7.2);post(F(0,0,-.2),F(0,0,.4),.2,GIRON,8,.14);post(F(0,0,.4),F(0,0,3.5),.06,GIRON,6,.05);post(F(0,0,3.5),F(0,0,4.0),.14,[.8,.8,.75],6,.22,7);post(F(0,0,4),F(0,0,4.3),.27,GIRON,6,.03)}
   K.put();
   for(let s=g-8;s>M.start-300;s-=21){const p=AP(s+hsh(s,e)*3,e*(13.5+hsh(e,s)*1.5));p[2]=ground(p[0],p[1]);gMaple(p[0],p[1],p[2],13+hsh(s,e+4)*4);K.put()}
   // and two outside, one each side of the bay road by the wall
   {const p=at(g+14+6*hsh(e,9),e*(17+4*hsh(9,e)));p[2]=ground(p[0],p[1]);gMaple(p[0],p[1],p[2],14.5,.46);K.put()}}
  // the playing field on the right going in (left here, going out): white goal posts and the lines
  {const s0=GATE.field[0],s1=GATE.field[1],xm=-66,F=(s,x,z=0)=>{const p=AP(s,x);p[2]=ground(p[0],p[1])+z;return p};
   for(const s of [s0+6,s1-6]){for(const u of [-2.8,2.8])post(F(s,xm+u),F(s,xm+u,2.44+.1),.06,GWHITE,6);post(F(s,xm-2.8,2.44),F(s,xm+2.8,2.44),.05,GWHITE,6)}
   const line=(a,b,c,d)=>{const n=10;for(let i=0;i<n;i++){const p=F(mix(a,c,i/n),mix(b,d,i/n),.05),r=F(mix(a,c,(i+1)/n),mix(b,d,(i+1)/n),.05),w=a===c?[.06,0,0]:[0,.06,0];const P=unit(sub(r,p)),o=[-P[1]*.06,P[0]*.06,0];q(sub(p,o),sub(r,o),add(r,o),add(p,o),GWHITE,5)}};
   for(const s of [s0+6,(s0+s1)/2,s1-6])line(s,xm-30,s,xm+30);for(const x of [xm-30,xm+30])line(s0+6,x,s1-6,x)}
  K.put();
 });
 // the school at the end of the avenue: Main's front of brick, a slate roof, the clock tower; seen from 392 m, in the haze
 K.group({far:2500},()=>{const F=APF(GATE.school-8,0),zb=-.3;
  box(F,-48,-14,zb,48,0,13,GBRICK,5);box(F,-48.4,-14.4,13,48.4,.4,13.4,GCAP,5);
  for(let i=0;i<12;i++){const u0=-47.6+i*8,u1=u0+7.6;q(F(u1,.42,13.4),F(u0,.42,13.4),F(u0,-7,17.8),F(u1,-7,17.8),GSLATE,5)}
  box(F,-3.6,-5.6,zb,3.6,1.6,27,GBRICK,5);box(F,-4,-6,27,4,2,27.6,GCAP,5);post(F(0,-2,27.6),F(0,-2,34),3.2,GSLATE,4,.1);
  post(F(0,1.6,22.5),F(0,1.75,22.5),1.1,[.95,.93,.86],12,1.1);
  // its windows, a darker band of them on each floor
  for(const z of [2.2,6.4,10.4])for(let u=-45;u<46;u+=5.4){if(abs(u)<7)continue;q(F(u-1,.02,z+2.2),F(u+1,.02,z+2.2),F(u+1,.02,z),F(u-1,.02,z),[.16,.17,.19],5)}
  K.put()});
 // the redwoods round it all: groves either side, big ones by the road close to, more further back, their cards beyond
 const spots=[];
 for(let i=0;i<2600;i++){const s=mix(M.start-300,M.fork+30,rnd()),e=rnd()<.5?-1:1,x=e*(17+rnd()**1.4*330),p=AP(s,x);
  if(s<g-6&&abs(x)<24||s<g-6&&abs(x)<52&&rnd()<.75)continue;if(s>g-6&&s<g+40&&abs(x)<34)continue;if(s>GATE.field[0]-10&&s<GATE.field[1]+10&&x<-24&&x>-104)continue;if(s>M.fork-60&&abs(x)<26)continue;
  if(vn(p[0]*.012+3,p[1]*.012)<.34&&abs(x)>40)continue;p[2]=ground(p[0],p[1]);spots.push([p[0],p[1],p[2],abs(x)])}
 let built=0;
 K.group({far:1300},()=>{for(const t of spots){if(t[3]>120||built>=150)continue;built++;t.b=1;const h=34+rnd()*22;gRedwood(t[0],t[1],t[2],h,.9+h*.016);if(built%5===0)K.put()}});
 K.group({far:3800},()=>{let n=0;for(const t of spots){if(t.b)continue;const h=32+rnd()*26;gCard(t[0],t[1],t[2]-.5,h,'red',mul(GNEEDLE,.65+.3*hsh(t[0],t[1])));if(++n%200===0)K.put()}});
}
// the fork, where the bay road goes on down to the cove: a few metres of it, then it is gone round the hill
function forkStub(){const s=M.fork-22,h=heading(s),o=at(s);K.group({far:900},()=>{for(let d=0;d<70;d+=2.5){const P=(dd,x)=>{const p=[o[0]+sin(h)*dd+cos(h)*x,o[1]+cos(h)*dd-sin(h)*x,0];p[2]=ground(p[0],p[1])+.06;return p};
  const w=3.7,C=[0,0,(w-.32)/4,1];for(let i=0;i<4;i++){const f=-1+2*i/4,e=-1+2*(i+1)/4;K.q4(P(d,f*w),P(d,e*w),P(d+2.5,e*w),P(d+2.5,f*w),[f*w,d],[e*w,d],[e*w,d+2.5],[f*w,d+2.5],C,1,[0,0,1])}}K.put()})}
