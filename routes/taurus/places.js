// ---------- TAURUS: the places. The yard (parking, the long table under two oaks, the barn), the gate, Hank's tractor in the vines ----------
// The yard lies left of the yard straight, where the road runs due north at x = 0: there a point is (s, x) = (north, east) in metres, the road's own frame,
// so at(s, x) is simply (x, s). Everything here is laid out in those.
const WHITE=[1.0,.985,.94],TIMBER=[.92,.80,.64],DARKWOOD=[.56,.42,.32],IRON=[.20,.21,.22],STONE=[1.0,.92,.80],LINEN=[.98,.96,.90],BARNRED=[.62,.20,.14],CHROME=[.70,.72,.74],BLACKM=[.10,.10,.11];
const mulc=(c,k)=>c.map(v=>v*k);
const YD={
 lot:{s:[-50,-3],x:[-6.8,-26.5]},
 // bays: [s, x]; the cars stand nose to the west (a = -π/2)
 bay:{red:[-12.0,-21.6],turbo:[-8.6,-21.6],grant:[-17.4,-21.6]},
 // the long table, north to south; Grant at its head, the north end
 table:{s:[16.2,23.8],x:[-29.5,-30.5],top:.77},
 seat:{grant:[23.98,-30,PI],eli:[21.0,-29.32,-PI/2],vera:[22.45,-29.32,-PI/2],coralie:[21.0,-30.68,PI/2],alex:[22.45,-30.68,PI/2],s1:[19.55,-29.32,-PI/2],s2:[18.1,-29.32,-PI/2],s3:[19.55,-30.68,PI/2],s4:[18.1,-30.68,PI/2],s5:[16.65,-29.32,-PI/2]},
 oaks:[[14.6,-37.4,11.5],[28.0,-22.6,9.5]],
 // the barn: s from..to, x from..to (x0 > x1), the door in its east wall
 barn:{s:[40,64],x:[-31,-45],door:[47.2,56.8],eave:5.4,ridge:8.6},
 inside:[[43.2,'sheet'],[47.9,'e911'],[52.5,'sheet'],[57.3,'tourer']],
 jag:[52.4,-25.0,0],sinclair:[49.4,-27.4],
 // the old tractor beside the barn, east to west, and the boots under it
 tractor:[33.6,-41.5],boots:[32.45,-41.73]};
// the yard is level: [height, how much it holds] or null
const YZ=(()=>{let z=0;for(let s=-60;s<80;s+=4)z+=height(s);return z/35-.02})();
function yardLevel(x,y){const s=y,u=x;if(s<-90||s>110||u>-2||u<-95)return null;const w=sm(-90,-60,s)*sm(110,82,s)*sm(-2,-6.5,u)*sm(-95,-76,u);return w>0?[YZ,w]:null}
const G=(s,x,z=0,turn=0)=>{const o=at(s,x);o[2]=YZ+z;return K.frameAt(o,heading(s)+turn)};
const P=(s,x,z=0)=>{const o=at(s,x);o[2]=YZ+z;return o};
// a chair: seat at .46, a back, four legs. a: the way somebody sitting in it faces
function chair(s,x,a,c=TIMBER){const F=G(s,x,0,a),{box,post}=K;box(F,-.22,-.20,.42,.22,.22,.47,c,11,.6);box(F,-.22,-.27,.47,.22,-.22,.98,c,11,.6);for(const [u,v] of [[-.19,-.17],[.19,-.17],[-.19,.19],[.19,.19]])post(F(u,v,0),F(u,v,.43),.02,c,4)}
function yard(){
 const {q,q4,post,box,tri,group}=K;
 group({far:900},()=>{
  // the parking: gravel, level with the road, railway sleepers along its front
  for(let s=YD.lot.s[0];s<YD.lot.s[1];s+=4){const t=min(s+4,YD.lot.s[1]);q4(P(s,-5.6,.012),P(s,YD.lot.x[1],.012),P(t,YD.lot.x[1],.012),P(t,-5.6,.012),[-5.6,s],[YD.lot.x[1],s],[YD.lot.x[1],t],[-5.6,t],[0,0,1.2,1],26,[0,0,1])}
  for(let s=YD.lot.s[0];s<YD.lot.s[1];s+=2.4){const F=G(s+1.2,YD.lot.x[1]-.2);box(F,-.12,-1.15,-.05,.12,1.15,.16,[.42,.34,.26],11,.8)}
  // the yard between the parking, the table and the barn: dry earth worn into the grass
  for(let s=-3;s<70;s+=4)for(let x=-5.6;x>-58;x-=4){const t=s+4,y=x-4;q4(P(s,x,.01),P(s,y,.01),P(t,y,.01),P(t,x,.01),[x,s],[y,s],[y,t],[x,t],[0,0,1.6,1],26,[0,0,1])}
  K.put();
  // the table: boards on trestles, a white cloth down the middle
  const T=YD.table,F=G((T.s[0]+T.s[1])/2,(T.x[0]+T.x[1])/2),L=(T.s[1]-T.s[0])/2,W=(T.x[0]-T.x[1])/2;
  box(F,-W,-L,T.top-.05,W,L,T.top,TIMBER,11,1.2);for(const v of [-L+.5,L-.5])for(const u of [-W+.12,W-.12])post(F(u,v,0),F(u,v,T.top-.05),.045,DARKWOOD,5);
  box(F,-.32,-L+.05,T.top,.32,L-.05,T.top+.004,LINEN,23);
  for(const k in YD.seat){const [s,x,a]=YD.seat[k];chair(s,x,a)}
  // plates where people have eaten, a peach stone on Vera's; the ham on its board at Grant's end; bottles; glasses
  const plate=(s,x,z=T.top+.006)=>{const p=P(s,x,z);post(p,add(p,[0,0,.012]),.13,[1.05,1.03,.98],12,.12,5)};
  for(const k of ['eli','vera','coralie','alex','s1','s3','s4']){const [s,x,a]=YD.seat[k];plate(s,x+sin(a)*.36)}
  {const [s,x,a]=YD.seat.vera,p=P(s,x+sin(a)*.36,T.top+.03);post(p,add(p,[.005,.004,.022]),.016,[.55,.30,.18],6,.012,5)}
  {const p=P(23.6,-30,T.top);box(G(23.6,-30),-.24,-.17,T.top+.004,.24,.17,T.top+.03,[.62,.44,.28],11);const h=P(23.6,-30,T.top+.03);post(h,add(h,[0,.02,.10]),.11,[.86,.44,.36],10,.075,5);post(add(h,[.06,-.03,.03]),add(h,[.16,-.05,.07]),.022,[.95,.92,.85],5)}
  for(const [s,x] of [[22.9,-29.72],[19.0,-30.2],[17.2,-29.8]]){const p=P(s,x,T.top);post(p,add(p,[0,0,.22]),.038,[.10,.06,.08],8);post(add(p,[0,0,.22]),add(p,[0,0,.31]),.014,[.10,.06,.08],6,.012)}
  for(const k of ['coralie','alex','s1','s3']){const [s,x,a]=YD.seat[k],p=P(s+.22,x+sin(a)*.42,T.top);post(p,add(p,[0,0,.13]),.035,[.6,.7,.72],8,.04,7)}
  K.put();
  // the barn: red boards, a white trim, a roof of grey tin; open in the east wall, dark inside
  const B=YD.barn,[s0,s1]=B.s,[x0,x1]=B.x,E=B.eave,RZ=B.ridge,D=B.door,BF=G(s0,0),IN=[.36,.30,.26];
  const wall=(a,b,z0,z1,c=BARNRED,inner=false)=>{q(a.concat(),b.concat(),b,a,c,11)};
  const board=(p0,p1,z0,z1,c,k=11)=>{const A=P(p0[0],p0[1],z1),Bq=P(p1[0],p1[1],z1),C=P(p1[0],p1[1],z0),Dq=P(p0[0],p0[1],z0),l=hypot(p1[0]-p0[0],p1[1]-p0[1]);q(A,Bq,C,Dq,c,k,[0,z1/2.2,l/2.2,z0/2.2])};
  // the long walls (east with the door, west), from outside and in
  for(const [a,b] of [[s0,D[0]],[D[1],s1]]){board([a,x0],[b,x0],0,E,BARNRED);board([b,x0+.01-.25],[a,x0+.01-.25],0,E,IN)}
  board([D[0],x0],[D[1],x0],4.3,E,BARNRED);board([D[1],x0-.25],[D[0],x0-.25],4.3,E,IN);
  board([s1,x1],[s0,x1],0,E,BARNRED);board([s0,x1+.25],[s1,x1+.25],0,E,IN);
  // the gable ends
  for(const [s,dir,c] of [[s0,1,BARNRED],[s1,-1,BARNRED]]){const a=dir>0?[x1,x0]:[x0,x1];board([s,a[0]],[s,a[1]],0,E,c);const m=(x0+x1)/2;K.tri(P(s,a[0],E),P(s,a[1],E),P(s,m,RZ),[0,0],[1,0],[.5,1],c,11);
   const inn=s+dir*.25;board([inn,a[1]],[inn,a[0]],0,E,IN);K.tri(P(inn,a[1],E),P(inn,a[0],E),P(inn,m,RZ-.2),[0,0],[1,0],[.5,1],IN,11)}
  // white trim at the corners and round the door
  for(const [s,x] of [[s0,x0],[s1,x0],[s0,x1],[s1,x1]])box(G(s,x),-.12,-.12,0,.12,.12,E,WHITE,5);
  for(const s of D)box(G(s,x0+.02),-.1,-.12,0,.1,.12,4.4,WHITE,5);box(G((D[0]+D[1])/2,x0+.02),-.1,-(D[1]-D[0])/2,4.3,.1,(D[1]-D[0])/2,4.45,WHITE,5);
  // the two big doors, slid open along the wall on their rail
  box(G(D[0]-2.4,x0+.22),-.05,-2.4,0,.05,2.4,4.3,mulc(BARNRED,.92),11,1.2);box(G(D[1]+2.4,x0+.22),-.05,-2.4,0,.05,2.4,4.3,mulc(BARNRED,.92),11,1.2);box(G((s0+s1)/2,x0+.3),-.04,-(s1-s0)/2,4.5,.04,(s1-s0)/2,4.6,IRON,16);
  // the roof, tin, a little over the walls; underneath, dark boards
  {const m=(x0+x1)/2,o=.5;for(const e of [x0+o,x1-o]){q(P(s0-o,m,RZ+.05),P(s1+o,m,RZ+.05),P(s1+o,e,E-.25),P(s0-o,e,E-.25),[.66,.66,.64],12,[0,0,(s1-s0)/2,6/2]);q(P(s1+o,m,RZ-.1),P(s0-o,m,RZ-.1),P(s0-o,e,E-.4),P(s1+o,e,E-.4),IN,11)}}
  // the floor inside: old concrete, dark; a bench along the north end with tools; a lamp
  q4(P(s0+.25,x0-.25,.015),P(s0+.25,x1+.25,.015),P(s1-.25,x1+.25,.015),P(s1-.25,x0-.25,.015),[0,0],[1,0],[1,1],[0,1],[.36,.35,.33],5,[0,0,1]);
  box(G(s1-.7,(x0+x1)/2),-5,-.35,0,5,.35,.92,DARKWOOD,11,.8);for(let i=0;i<7;i++){const p=P(s1-.6,x0-2-i*1.3,.93);post(p,add(p,[0,0,.06+.1*hsh(i,2)]),.05+.04*hsh(i,3),[.3,.3,.32],6)}
  K.put()});
 // the oaks over the table
 K.group({far:1500},()=>{for(const [s,x,r] of YD.oaks){const p=P(s,x,0);oak(p[0],p[1],p[2],r,true)}});
 // dust sheets over two of the old cars inside, the shape of a car under each
 K.group({far:300},()=>{for(const [s,what] of YD.inside)if(what==='sheet'){const F=G(s,-38.4,0,-PI/2);sheet(F,LINEN)}});
 // the old tractor beside the barn: the boots are under it
 tractor(G(YD.tractor[0],YD.tractor[1],0,-PI/2),[.36,.37,.35],[.62,.15,.10]);
 for(const [s,x,a] of Object.values(YD.seat))CLEAR.push([x,s,1.5]);
 CLEAR.push([-38,52,16],[-30,20,10],[-16,-26,14],[-41.5,33.6,4])}
// a sheet over a car: a frame with the car along +v
function sheet(F,c){const W=1.02,Lh=2.3,R=(v,u)=>{const t=abs(u)/W,f=abs(v)/Lh;return .32+.86*(1-t*t)**.5*(1-.55*f**3)+(v<-.3&&v>-1.6?.35*sm(-1.6,-.9,v)*(1-sm(-.6,-.3,v))*(1-t*t)**.5:0)+.04*sin(u*9+v*5)};
 const {q}=K;for(let i=0;i<10;i++)for(let j=0;j<16;j++){const u0=-W+2*W*i/10,u1=u0+2*W/10,v0=-Lh+2*Lh*j/16,v1=v0+2*Lh/16,cc=mulc(c,.86+.08*hsh(i,j));q(F(u0,v0,R(v0,u0)),F(u1,v0,R(v0,u1)),F(u1,v1,R(v1,u1)),F(u0,v1,R(v1,u0)),cc,23)}
 for(const e of [-1,1])for(let j=0;j<16;j++){const v0=-Lh+2*Lh*j/16,v1=v0+2*Lh/16;q(F(e*W,v0,R(v0,e*W)),F(e*W,v1,R(v1,e*W)),F(e*(W+.08),v1,.04),F(e*(W+.08),v0,.04),c,23)}
 for(const e of [-1,1])for(let i=0;i<10;i++){const u0=-W+2*W*i/10,u1=u0+2*W/10;q(F(u0,e*Lh,R(e*Lh,u0)),F(u1,e*Lh,R(e*Lh,u1)),F(u1,e*(Lh+.1),.04),F(u0,e*(Lh+.1),.04),c,23)}}
// an old tractor in a frame F (u across, v forward, z up): big back wheels, small front ones, the bonnet, a seat; body: its paint, wheel: the wheels' paint.
// The driver's seat is at TSEAT in that frame and the wheel at TWHEEL (see hankAt in people.js)
const TSEAT=[0,-.62,1.16],TWHEEL=[0,-.18,1.58];
function tractor(F,body,wheel){const {box,post,q}=K;
 const tyre=(u,v,r,w)=>{const n=22;for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,c=[cos(a),sin(a)],d=[cos(b),sin(b)];
  q(F(u-w/2,v+c[0]*r,r+c[1]*r),F(u-w/2,v+d[0]*r,r+d[1]*r),F(u+w/2,v+d[0]*r,r+d[1]*r),F(u+w/2,v+c[0]*r,r+c[1]*r),[.08,.08,.08],5);
  for(const e of [-1,1])K.tri(F(u+e*w/2,v,r),F(u+e*w/2,v+c[0]*r*.62,r+c[1]*r*.62),F(u+e*w/2,v+d[0]*r*.62,r+d[1]*r*.62),[0,0],[1,0],[0,1],wheel,16)}};
 for(const e of [-1,1]){tyre(e*.68,-.72,.62,.34);tyre(e*.58,.92,.36,.16)}
 box(F,-.36,-.9,.48,.36,.2,1.0,body,16);box(F,-.28,.15,.62,.28,1.35,1.18,body,16);box(F,-.29,1.30,.55,.29,1.42,1.12,[.16,.16,.16],16);
 for(const e of [-1,1])box(F,e*.46,-1.15,.95,e*.98,-.35,1.05,body,16);
 box(F,-.24,-.78,1.0,.24,-.48,1.12,[.18,.16,.14],3);box(F,-.24,-.80,1.1,.24,-.72,1.45,[.18,.16,.14],3);
 post(F(.12,.9,1.18),F(.12,.9,1.62),.035,[.2,.2,.2],6);post(F(0,.3,1.0),F(TWHEEL[0],TWHEEL[1],TWHEEL[2]-.05),.025,[.2,.2,.2],5);
 const c=F(...TWHEEL),n=12;for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,r=.2;post(F(cos(a)*r,TWHEEL[1]+sin(a)*r*.4,TWHEEL[2]+sin(a)*r*.92),F(cos(b)*r,TWHEEL[1]+sin(b)*r*.4,TWHEEL[2]+sin(b)*r*.92),.014,[.12,.12,.12],4)}
 return c}
// the gate: stone pillars either side of the drive where it leaves the county road, two iron gates swung open against the vines, the name on a board
function gate(){
 const {box,post,q}=K;K.group({far:1200},()=>{const s=A.gate+22;
  for(const e of [-1,1]){const F=K.frame(s,e*6.4),z=0;box(F,-.55,-.55,-.4,.55,.55,2.5,STONE,8,1.2);box(F,-.65,-.65,2.5,.65,.65,2.7,mulc(STONE,1.05),8,1.2);
   // the gate leaf, open back along the drive
   const H=K.frame(s,e*5.75);for(let i=0;i<=10;i++){const v=.25+i*.42;post(H(0,v,.15),H(0,v,1.85+.25*sin(i/10*PI)),.018,IRON,4)}for(const z of [.2,1.0,1.8])post(H(0,.25,z),H(0,4.45,z+(z>1.5?.2:0)),.022,IRON,4);
   // a low stone wall running off along the county road
   const W=K.frame(s-4,e*7.2);box(W,-.3,-7,-.4,.3,3.4,.9,STONE,8,1.2)}
  const B=K.frame(s-9,-8.6,0);for(const u of [-1.5,1.5])post(B(u,0,-.4),B(u,0,2.6),.07,DARKWOOD,6);q(B(-1.9,-.06,2.5),B(1.9,-.06,2.5),B(1.9,-.06,1.55),B(-1.9,-.06,1.55),[1,1,1],6,rowUV(0));q(B(1.9,.06,2.5),B(-1.9,.06,2.5),B(-1.9,.06,1.55),B(1.9,.06,1.55),[.5,.42,.34],5);
  // a mailbox on a post across the road
  const M=K.frame(s-14,7.6);post(M(0,0,-.3),M(0,0,1.05),.05,DARKWOOD,5);box(M,-.12,-.25,1.05,.12,.25,1.3,[.85,.86,.84],16)})}
// Hank's tractor in an alley of the vines near the road a third of the way round: where it stands, and its frame
const HANK=(()=>{const p=at(A.hank,13);const k=round(p[0]/ROW);const x=k*ROW,y=p[1];return {x,y,a:0}})();
function hankTractor(){K.group({far:900},()=>{const z=ground(HANK.x,HANK.y);HANK.z=z;HANK.F=K.frameAt([HANK.x,HANK.y,z],HANK.a);tractor(HANK.F,[.70,.22,.14],[.80,.76,.70]);
 // a trailer of empty grape bins behind it
 const T=K.frameAt([HANK.x,HANK.y-3.6,z],0);K.box(T,-.62,-1.3,.45,.62,1.3,.55,[.4,.4,.42],16);for(const v of [-.65,.65])K.box(T,-.55,v-.55,.55,.55,v+.55,1.12,[.20,.42,.62],16);for(const e of [-1,1])K.post(T(e*.66,0,.3),T(e*.74,0,.3),.3,[.08,.08,.08],10)})}
// the painted boards: row 0 the gate's name, row 1 the label on the back of Grant's bottles (with the bull), 2 the case's stencil
const tileUV=(i,j)=>[j*.125+.004,i*.0625+.002,(j+1)*.125-.004,(i+1)*.0625-.002],rowUV=i=>[.002,i*.0625+.002,.998,(i+1)*.0625-.002];
// things that move: drawn with a matrix of their own, not with the land. PIECES[name] = {on, M}
const PIECES={case:{on:0,M:I},glass:{on:0,M:I},wrench:{on:0,M:I},box:{on:0,M:I},bottle:{on:0,M:I}};
function piecesBuild(){const {box,post,q}=K,g=(name,fn)=>K.group({hide:()=>true,piece:name,far:1e9},fn),F=K.frameAt([0,0,0],0);
 // a wooden wine case, the name burnt into its side
 g('case',()=>{box(F,-.25,-.165,0,.25,.165,.3,[.86,.70,.50],11,.5);q(F(-.2,-.168,.26),F(.2,-.168,.26),F(.2,-.168,.08),F(-.2,-.168,.08),[1,1,1],6,rowUV(2));q(F(.2,.168,.26),F(-.2,.168,.26),F(-.2,.168,.08),F(.2,.168,.08),[1,1,1],6,rowUV(2));
  for(let i=0;i<6;i++){const u=-.17+(i%3)*.17,v=-.08+floor(i/3)*.16;post(F(u,v,.3),F(u,v,.33),.035,[.12,.07,.09],6)}});
 // a glass of something dark
 g('glass',()=>{post(F(0,0,0),F(0,0,.13),.036,[.6,.7,.72],8,.042,7);post(F(0,0,.005),F(0,0,.085),.032,[.18,.03,.06],8,.037,5)});
 g('wrench',()=>{post(F(0,-.02,0),F(0,.32,0),.012,[.72,.73,.75],4);post(F(0,.32,0),F(0,.36,0),.026,[.72,.73,.75],6)});
 g('box',()=>{box(F,-.17,-.20,-.13,.17,.20,.13,[.74,.60,.42],11,.4);box(F,-.171,-.12,.05,.171,.12,.10,[.62,.48,.32],11,.4)});
 // the bottle Grant pours from, the bull on the back of it
 g('bottle',()=>{post(F(0,0,0),F(0,0,.22),.038,[.10,.06,.08],8);post(F(0,0,.22),F(0,0,.31),.014,[.10,.06,.08],6,.012);
  const n=5;for(let i=0;i<n;i++){const a=PI*.62+i/n*PI*.76,b=PI*.62+(i+1)/n*PI*.76,u0=(i/n),u1=(i+1)/n;q(F(cos(a)*.0395,sin(a)*.0395,.17),F(cos(b)*.0395,sin(b)*.0395,.17),F(cos(b)*.0395,sin(b)*.0395,.06),F(cos(a)*.0395,sin(a)*.0395,.06),[1,1,1],6,[mix(.004,.123,u0),1*.0625+.002,mix(.004,.123,u1),2*.0625-.002])}})}
function pieces(S,u){const cs=chunks.filter(c=>c.piece&&PIECES[c.piece]&&PIECES[c.piece].on);if(!cs.length)return;
 if(S){u=use(depPr,['flora']);gl.uniformMatrix4fv(u.p,false,S.p)}
 for(const c of cs){gl.uniformMatrix4fv(u.mdl,false,PIECES[c.piece].M);gl.bindVertexArray(c.vao);gl.drawArrays(gl.TRIANGLES,0,c.n)}
 gl.uniformMatrix4fv(u.mdl,false,I)}
