// ---------- THE REGENTS: the small things that make the places real ----------
// Poles and wires down the farm road and through the village, the farm's driveway, mailboxes and water tank, the old stumps with their rings of young
// redwoods and the fallen logs in the wood, the signs, sailboats out on the bay, gulls on the wall, and the things on the Crab Pot's table and walls.
const POLEWOOD=[.60,.52,.44],WIRE=[.09,.09,.09],GULLW=[1.22,1.22,1.18],GULLG=[.70,.74,.80];
function scenery(){poles();farm();oldGrowth();verges();bayBoats();quayLife();crabPotDress();signsAlong();streetLife()}

// ----- telephone and power poles: landward side from the farm down; through the village on the kerb, the wires over the pavement -----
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
function oldGrowth(){
 const free=(p,pad)=>{const z=ground(p[0],p[1]);return gNear>7.6+pad&&z>.5?z:null};
 K.group({from:300,to:2700,far:420},()=>{
  let seed0=seed;seed=4242;
  for(const [a,b,n] of [[520,1140,9],[1930,2440,6]])for(let i=0;i<n;i++){const s=mix(a,b,(i+rnd())/n),e=rnd()<.5?-1:1,x=e*(15+rnd()*20),p=at(s,x);if(kept(s,x))continue;const z=free(p,5);if(z===null||gNear<abs(x)*.8)continue;
   const R=1.4+rnd()*1.1,h=1.6+rnd()*2.4;stump(p[0],p[1],z,R,h);
   const m=5+floor(rnd()*3),top=viewTop(s,e);for(let j=0;j<m;j++){const a2=j/m*TAU+rnd()*.5,rr=R+1.4+rnd()*1.2,X=p[0]+cos(a2)*rr,Y=p[1]+sin(a2)*rr,Z=ground(X,Y),H=16+rnd()*14;if(Z+H>height(s)+top)continue;redwood(X,Y,Z,H,.28+rnd()*.25,{n:12,from:.3+rnd()*.15,lean:(rnd()-.5)*.6})}
   for(let j=0;j<6;j++){const a2=rnd()*TAU,rr=R+.4+rnd()*1.2;const X=p[0]+cos(a2)*rr,Y=p[1]+sin(a2)*rr;fern(X,Y,ground(X,Y),.7+rnd()*.7)}K.put()}
  // fallen logs, lying across the fall of the land, ferns along them
  for(const [a,b,n] of [[470,1150,14],[1900,2450,10],[2440,2600,3]])for(let i=0;i<n;i++){const s=mix(a,b,(i+rnd())/n),e=rnd()<.5?-1:1,x=e*(12+rnd()*18),p=at(s,x);if(kept(s,x))continue;const z=free(p,3);if(z===null||gNear<abs(x)*.8)continue;
   const L=8+rnd()*14,r=.35+rnd()*.55,az=heading(s)+(rnd()-.5)*.9,d=[sin(az)*L/2,cos(az)*L/2],A1=[p[0]-d[0],p[1]-d[1]],B1=[p[0]+d[0],p[1]+d[1]];const za=ground(...A1),zb=ground(...B1);
   if(abs(za-zb)>L*.5)continue;log3(A1,B1,za,zb,r);for(let j=0;j<5;j++){const t=rnd(),X=mix(A1[0],B1[0],t)+(rnd()-.5)*r*4,Y=mix(A1[1],B1[1],t)+(rnd()-.5)*r*4;fern(X,Y,ground(X,Y),.5+rnd()*.6)}if(i%3===2)K.put()}
  seed=seed0})}
function stump(x,y,z,R,h){const {post,tri}=K,c=[.60,.44,.36];post([x,y,z-1],[x,y,z+h],R,c,16,R*.9,3);
 // the cut, grey with age, a little cupped; two springboard notches in the side
 const top=z+h,n=16;for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,r=R*.9;tri([x,y,top-.08],[x+cos(a)*r,y+sin(a)*r,top],[x+cos(b)*r,y+sin(b)*r,top],[.5,.5],[.5+.5*cos(a),.5+.5*sin(a)],[.5+.5*cos(b),.5+.5*sin(b)],[.80,.74,.66],11)}
 for(const k of [0,1]){const a=hsh(x+k,y)*TAU,zz=z+.9+k*.6+hsh(y,x+k)*.4,r=R*.97,u=[cos(a),sin(a)],w=[-u[1]*.11,u[0]*.11];K.q([x+u[0]*r-w[0],y+u[1]*r-w[1],zz+.09],[x+u[0]*r+w[0],y+u[1]*r+w[1],zz+.09],[x+u[0]*r+w[0],y+u[1]*r+w[1],zz-.04],[x+u[0]*r-w[0],y+u[1]*r-w[1],zz-.04],[.12,.10,.09],5)}
 // moss and a fern growing out of the top
 tuft(x+R*.3,y,top,.5,[.7,.95,.55]);fern(x-R*.25,y+R*.2,top-.05,.8)}
function log3([ax,ay],[bx,by],za,zb,r){const {post,tri}=K,A=[ax,ay,za+r*.55],B=[bx,by,zb+r*.55];post(A,B,r,[.62,.50,.42],10,r*.92,3);
 // a mossy back: a slimmer green skin over the top half
 const t=unit(sub(B,A)),side=unit(cross(t,up)),nn=cross(side,t);for(let i=0;i<4;i++){const f=i/4*PI*.9+PI*.05,g=(i+1)/4*PI*.9+PI*.05,P=(o,a,rr)=>add(o,add(mul(side,cos(a)*rr),mul(nn,sin(a)*rr)));
  K.q(P(A,f,r*1.03),P(A,g,r*1.03),P(B,g,r*.95),P(B,f,r*.95),[.42,.55,.22],21,[0,0,1,1])}
 for(const [o,rr] of [[A,r],[B,r*.92]])for(let i=0;i<10;i++){const a=i/10*TAU,b=(i+1)/10*TAU,P=x=>add(o,add(mul(side,cos(x)*rr),mul(nn,sin(x)*rr)));tri(o,P(a),P(b),[.5,.5],[.5+.5*cos(a),.5+.5*sin(a)],[.5+.5*cos(b),.5+.5*sin(b)],[.95,.74,.55],11)}}
// sword ferns crowding the edge of the road under the redwoods
function verges(){
 K.group({from:300,to:2800,far:260},()=>{let seed0=seed;seed=777;
  for(let s=460;s<2600;s+=2.2){if(round(s*10)%400<22)K.put();const w=woodAt(s);if(w<.75||s>=A.br0-20&&s<A.br1+20)continue;
   for(const e of [-1,1]){if(rnd()>.62*w)continue;const x=e*(7.4+rnd()**1.5*4.5),p=at(s+rnd()*2,x);if(kept(s,x))continue;const z=ground(p[0],p[1]);if(gNear<7.2)continue;fern(p[0],p[1],z,.55+rnd()*.75)}
   // further in, sword ferns in drifts where the ground holds the damp
   for(const e of [-1,1])for(let i=0;i<5;i++){const x=e*(10+rnd()**1.2*24),p=at(s+rnd()*2.2,x);if(kept(s,x)||vn(p[0]*.06,p[1]*.06)<.42)continue;const z=ground(p[0],p[1]);if(gNear<8||gNear<abs(x)*.8)continue;fern(p[0],p[1],z,.6+rnd()*.9)}}
  // further up the slopes, beyond the verge: drifts of sword fern and a sorrel green, thinner with distance
  for(let s=460;s<2600;s+=2.2){if(round(s*10)%400<22)K.put();const w=woodAt(s);if(s>=A.br0-30&&s<A.br1+30)continue;
   for(const e of [-1,1])for(let i=0;i<8;i++){const x=e*(i<5?12+rnd()*20:32+rnd()**1.3*40),p=at(s+rnd()*2.2,x);if(kept(s,x)||vn(p[0]*.045,p[1]*.045)<.34)continue;const z=ground(p[0],p[1]);if(gNear<abs(x)*.8||z<.5)continue;
    if(rnd()<.7*w+.1)fern(p[0],p[1],z,.8+rnd()*1.0);else if(rnd()<.5)tuft(p[0],p[1],z,.6+rnd()*.5);else tuft(p[0],p[1],z,.5,[.62,1.0,.42])}}
  seed=seed0})}

// ----- sailboats and a fishing boat or two out on the bay -----
function bayBoats(){
 K.group({from:1100,far:3000,flat:1},()=>{let seed0=seed;seed=99;
  for(let i=0;i<22;i++){const s=2600+rnd()*2350,x=-(240+rnd()**.8*2200),p=at(s,x);if(p[0]>shoreX(p[1])-80)continue;p[2]=0;const a=rnd()*TAU,F=K.frameAt(p,a),L=6+rnd()*6,W=L*.32,mast=L*1.35;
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
  // a rope on short posts along the pavement either side of the deck, the way in left open where the four walk to the cars
  for(const [a,b] of [[cs-15,cs-7.4],[cs+9.4,cs+15]]){let o=null;for(let s=a;s<=b+.01;s+=(b-a)/3){const p=at(s,10.72,.15);post(add(p,[0,0,-.2]),add(p,[0,0,.78]),.075,DARKWOOD,6,.07,11);post(add(p,[0,0,.78]),add(p,[0,0,.84]),.08,[.55,.50,.44],6,.03,11);
   const r=add(p,[0,0,.68]);if(o){let pr=o;for(let k=1;k<=8;k++){const t=k/8,m=lerp(o,r,t);m[2]-=.16*4*t*(1-t);post(pr,m,.022,[.86,.74,.52],4,.022,11);pr=m}}o=r}}
  // against the near gable end: crab pots stacked three and two, a fish-crate bench with a coil of rope, buoys in a heap
  {const e=-1,B=(u,v,z,a=0)=>K.frameAt(W(u,v,z),heading(cs)+PI/2+a);
   for(const [u,v,z,a] of [[-6.85,1.1,-.45,.05],[-6.85,2.0,-.45,-.04],[-6.9,2.9,-.45,.02],[-6.85,1.55,-.07,.08],[-6.88,2.45,-.07,-.06],[-6.86,2.0,.31,.1]])crabPot(B(u,v,0,a),z);
   const cr=(u,v,z,a,c)=>{const F=B(u,v,z,a);box(F,-.32,-.22,0,.32,.22,.03,c,11,.6);for(const [x0,y0,x1,y1] of [[-.32,-.22,.32,-.2],[-.32,.2,.32,.22],[-.32,-.22,-.3,.22],[.3,-.22,.32,.22]])for(const zz of [.03,.15])box(F,x0,y0,zz,x1,y1,zz+.09,c,11,.6)};
   for(const [v,c] of [[4.3,[.42,.55,.62]],[5.0,[.78,.40,.28]]])cr(-6.95,v,-.45,0,c);cr(-6.95,4.65,-.21,.04,[.70,.66,.58]);
   const rc=W(-6.95,4.65,.07);for(let k=0;k<3;k++)for(let i=0;i<12;i++){const a=i/12*TAU,b2=(i+1)/12*TAU,r=.17-.03*k;post(add(rc,[cos(a)*r,sin(a)*r,k*.035]),add(rc,[cos(b2)*r,sin(b2)*r,k*.035]),.02,[.86,.74,.52],4,.02,11)}
   for(let i=0;i<7;i++){const o=W(-7.0-.3*hsh(i,1),6.2+.5*hsh(i,2),-.32+.16*floor(i/3)),c=[[1.3,.42,.15],[1.25,1.22,1.12],[1.2,.95,.18],[.35,.6,.95]][i&3];post(o,add(o,[0,0,.26]),.12,c,8,.1,16)}
   // a net hung on the gable wall between its windows, floats along its foot
   const N=(u,v,z)=>W(-6.3+u,v,z),n0=[2.25,3.4],n1=[2.7,4.4];for(let i=0;i<=9;i++){const v=mix(n0[0],n0[1],i/9);post(N(0,v,n1[0]),N(0,v+.35,n1[1]),.006,[.30,.32,.28],3);post(N(0,v+.35,n1[0]),N(0,v,n1[1]),.006,[.30,.32,.28],3)}
   for(let j=0;j<=5;j++){const z=mix(n1[0],n1[1],j/5)-.12*sin(j/5*PI);post(N(0,n0[0],z),N(0,n0[1]+.35,z),.006,[.30,.32,.28],3)}
   for(let i=0;i<5;i++){const v=mix(n0[0],n0[1]+.35,i/4);post(N(-.06,v,n1[0]-.18),N(-.06,v,n1[0]+.02),.06,i%2?[1.3,.42,.15]:[1.2,.95,.18],8,.06,16)}
   // the net hangs from two pegs
   for(const v of [n0[0],n0[1]+.35])post(N(0,v,n1[1]),N(-.1,v,n1[1]),.02,DARKWOOD,4)}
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
function signsAlong(){diamond(A.br0-55,7.0,7);board(4376,9.3,15,2.1,.62,1.9);square(4410,8.3,6)}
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
const GULLS=[[2690,-70,0,2450,3200],[2905,58,0,2700,3300],[4690,-35,0,4200,5000],[4580,-80,0,4200,5000]];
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
