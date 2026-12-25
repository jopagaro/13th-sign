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
  // (k 26 with co.r = 1: the yard's crushed stone, ruts and weeds; co.g weeds at the edges, co.b oil where cars stand; see day.js)
  const YC=(s,x,oil)=>[1,min(1,max(sm(-50,-57.5,x),sm(61,69.5,s),sm(-46,-50,s)*.8,sm(-22,-26.5,x)*(s<-3?.7:0))),oil,1];
  for(let s=YD.lot.s[0];s<YD.lot.s[1];s+=4){const t=min(s+4,YD.lot.s[1]);q4(P(s,-5.6,.025),P(s,YD.lot.x[1],.025),P(t,YD.lot.x[1],.025),P(t,-5.6,.025),[-5.6,s],[YD.lot.x[1],s],[YD.lot.x[1],t],[-5.6,t],[YC(s,-5.6,1),YC(s,YD.lot.x[1],1),YC(t,YD.lot.x[1],1),YC(t,-5.6,1)],26,[0,0,1])}
  for(let s=YD.lot.s[0];s<YD.lot.s[1];s+=2.4){const F=G(s+1.2,YD.lot.x[1]-.2);box(F,-.12,-1.15,-.05,.12,1.15,.16,[.42,.34,.26],11,.8)}
  // the yard between the parking, the table and the barn: dry earth worn into the grass
  for(let s=-3;s<70;s+=4)for(let x=-5.6;x>-58;x-=4){const t=s+4,y=x-4;q4(P(s,x,.025),P(s,y,.025),P(t,y,.025),P(t,x,.025),[x,s],[y,s],[y,t],[x,t],[YC(s,x,.15),YC(s,y,.15),YC(t,y,.15),YC(t,x,.15)],26,[0,0,1])}
  K.put();
  // the table: boards on trestles, a white cloth down the middle (vineyard-table: when props.js is loaded, prTable() there draws the table and chairs, stParty() the rest)
  if(typeof prTable==='function')prTable();else{const T=YD.table,F=G((T.s[0]+T.s[1])/2,(T.x[0]+T.x[1])/2),L=(T.s[1]-T.s[0])/2,W=(T.x[0]-T.x[1])/2;
  box(F,-W,-L,T.top-.05,W,L,T.top,TIMBER,11,1.2);for(const v of [-L+.5,L-.5])for(const u of [-W+.12,W-.12])post(F(u,v,0),F(u,v,T.top-.05),.045,DARKWOOD,5);
  box(F,-.32,-L+.05,T.top,.32,L-.05,T.top+.004,LINEN,23);
  for(const k in YD.seat){const [s,x,a]=YD.seat[k];chair(s,x,a)}
  // plates where people have eaten, a peach stone on Vera's; the ham on its board at Grant's end; bottles; glasses
  // stoneware plates with a blue rim, so they show on the cloth
  const plate=(s,x,z=T.top+.006)=>{const p=P(s,x,z);post(add(p,[0,0,-.002]),add(p,[0,0,.010]),.15,[.36,.50,.70],14,.155,5);post(p,add(p,[0,0,.015]),.118,[.97,.94,.86],14,.105,5)};
  for(const k of ['eli','vera','coralie','alex','s1','s3','s4']){const [s,x,a]=YD.seat[k];plate(s,x+sin(a)*.36)}
  {const [s,x,a]=YD.seat.vera,p=P(s,x+sin(a)*.36,T.top+.03);post(p,add(p,[.005,.004,.022]),.016,[.55,.30,.18],6,.012,5)}
  // the ham on its board at Grant's end, half carved, the bone sticking out, the knife beside it
  {box(G(23.45,-30),-.30,-.22,T.top+.004,.30,.22,T.top+.035,[.62,.44,.28],11);const h=P(23.45,-30.02,T.top+.035);post(h,add(h,[.02,-.04,.17]),.17,[.74,.36,.28],12,.10,5);post(add(h,[0,0,.005]),add(h,[.01,-.02,.12]),.13,[.95,.62,.55],12,.07,5);
   post(add(h,[.05,.06,.13]),add(h,[.13,.16,.20]),.024,[.96,.93,.86],6,.03,5);box(G(23.1,-29.72),-.012,-.16,T.top+.04,.012,.10,T.top+.05,[.80,.82,.85],16);box(G(23.1,-29.72),-.016,.10,T.top+.035,.016,.20,T.top+.055,[.22,.15,.10],11)}
  // down the middle: bread on a board, a bowl of peaches, cheese, a jug of water
  {box(G(20.25,-30),-.15,-.26,T.top+.004,.15,.26,T.top+.03,[.66,.48,.30],11);post(P(20.06,-30,T.top+.09),P(20.44,-30.01,T.top+.09),.075,[.78,.50,.26],10,.068,5);
   const b=P(18.7,-30,T.top);post(b,add(b,[0,0,.075]),.10,[.88,.86,.82],14,.16,5);
   for(let i=0;i<8;i++){const a=i/7*TAU,r=i<7?.085:0,q=add(b,[cos(a)*r,sin(a)*r,.075+(i<7?0:.04)]);post(q,add(q,[0,0,.055]),.038,[1.0,.56+.08*hsh(i,3),.30],8,.022,5)}
   box(G(21.75,-29.86),-.07,-.09,T.top+.004,.07,.09,T.top+.07,[.98,.86,.50],5);const j=P(17.4,-30.08,T.top);post(j,add(j,[0,0,.2]),.06,[.82,.86,.90],10,.05,7)}
  for(const [s,x] of [[22.9,-29.72],[19.0,-30.2],[17.2,-29.8]]){const p=P(s,x,T.top);post(p,add(p,[0,0,.22]),.038,[.10,.06,.08],8);post(add(p,[0,0,.22]),add(p,[0,0,.31]),.014,[.10,.06,.08],6,.012)}
  for(const k of ['coralie','alex','s1','s3']){const [s,x,a]=YD.seat[k],p=P(s+.22,x+sin(a)*.42,T.top);post(p,add(p,[0,0,.13]),.035,[.6,.7,.72],8,.04,7)}}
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
  // white bracing on the big doors (an X in each half), the way barn doors are built
  {// a diagonal board: a flat strip from (v0, z0) to (v1, z1) in the plane u = const of F, drawn both ways round
   const strip=(A,B,C,D)=>{q(A,B,C,D,WHITE,5);q(D,C,B,A,WHITE,5)};
   const brace=(F,u,v0,v1,z0,z1,w=.13)=>{const dv=v1-v0,dz=z1-z0,l=hypot(dv,dz),pv=-dz/l*w/2,pz=dv/l*w/2;strip(F(u+.035,v0+pv,z0+pz),F(u+.035,v1+pv,z1+pz),F(u+.035,v1-pv,z1-pz),F(u+.035,v0-pv,z0-pz))};
   const braceH=(F,v,u0,u1,z0,z1,w=.14)=>{const du=u1-u0,dz=z1-z0,l=hypot(du,dz),pu=-dz/l*w/2,pz=du/l*w/2;strip(F(u0+pu,v,z0+pz),F(u1+pu,v,z1+pz),F(u1-pu,v,z1-pz),F(u0-pu,v,z0-pz))};
   for(const c of [D[0]-2.4,D[1]+2.4]){const F=G(c,x0+.22);for(const [v0,v1] of [[-2.3,0],[0,2.3]]){brace(F,.05,v0,v1,.15,4.15);brace(F,.05,v1,v0,.15,4.15);
     box(F,.05,v0,.05,.08,v1,.18,WHITE,5);box(F,.05,v0,4.12,.08,v1,4.25,WHITE,5);box(F,.05,v0,.05,.08,v0+.12,4.25,WHITE,5);box(F,.05,v1-.12,.05,.08,v1,4.25,WHITE,5)}}
   // the hayloft door high in the south gable, over the table's end of the yard
   const m=(x0+x1)/2,H=G(s0-.04,m);box(H,-1.0,-.06,5.55,1.0,0,7.45,mulc(BARNRED,.86),11,1.2);for(const [a,b,c,d] of [[-1.12,1.12,5.43,5.58],[-1.12,1.12,7.42,7.57],[-1.12,-.98,5.43,7.57],[.98,1.12,5.43,7.57]])box(H,a,-.1,c,b,-.04,d,WHITE,5);
   braceH(H,-.075,-.95,.95,5.5,7.5,.16);braceH(H,-.075,.95,-.95,5.5,7.5,.16);
   post(P(s0-.6,m,7.8),P(s0-1.6,m,7.8),.05,IRON,5);
   // a cupola on the ridge, white, with a little tin roof
   const C=G((s0+s1)/2,m);box(C,-.75,-.75,RZ-.3,.75,.75,RZ+1.0,WHITE,5);for(const e of [-1,1])box(C,-.55,e*.76-.02,RZ+.15,.55,e*.76+.02,RZ+.8,[.24,.22,.20],5);
   const t=[C(-.95,-.95,RZ+1.0),C(.95,-.95,RZ+1.0),C(.95,.95,RZ+1.0),C(-.95,.95,RZ+1.0)],tp=C(0,0,RZ+1.75);for(let i=0;i<4;i++)K.tri(t[i],t[(i+1)%4],tp,[0,0],[1,0],[.5,1],[.66,.66,.64],12);post(tp,C(0,0,RZ+2.3),.02,IRON,4)}
  // the roof, tin, a little over the walls; underneath, dark boards
  {const m=(x0+x1)/2,o=.5;for(const e of [x0+o,x1-o]){q(P(s0-o,m,RZ+.05),P(s1+o,m,RZ+.05),P(s1+o,e,E-.25),P(s0-o,e,E-.25),[.66,.66,.64],12,[0,0,(s1-s0)/2,6/2]);q(P(s1+o,m,RZ-.1),P(s0-o,m,RZ-.1),P(s0-o,e,E-.4),P(s1+o,e,E-.4),IN,11)}}
  // the floor inside: old concrete, dark; a bench along the north end with tools; a lamp
  q4(P(s0+.25,x0-.25,.015),P(s0+.25,x1+.25,.015),P(s1-.25,x1+.25,.015),P(s1-.25,x0-.25,.015),[0,0],[1,0],[1,1],[0,1],[.36,.35,.33],5,[0,0,1]);
  box(G(s1-.7,(x0+x1)/2),-5,-.35,0,5,.35,.92,DARKWOOD,11,.8);for(let i=0;i<7;i++){const p=P(s1-.6,x0-2-i*1.3,.93);post(p,add(p,[0,0,.06+.1*hsh(i,2)]),.05+.04*hsh(i,3),[.3,.3,.32],6)}
  K.put()});
 yardDress();
 // the oaks over the table (their fallen leaves: litterUnder(), called by the page's own buildRoad())
 K.group({far:1500},()=>{for(const [s,x,r] of YD.oaks){const p=P(s,x,0);oak(p[0],p[1],p[2],r,true)}});
 // dust sheets over two of the old cars inside, the shape of a car under each
 K.group({far:300},()=>{for(const [s,what] of YD.inside)if(what==='sheet'){const F=G(s,-38.4,0,-PI/2);sheet(F,LINEN)}});
 // the old tractor beside the barn: the boots are under it
 tractor(G(YD.tractor[0],YD.tractor[1],0,-PI/2),[.36,.37,.35],[.62,.15,.10]);
 for(const [s,x,a] of Object.values(YD.seat))CLEAR.push([x,s,1.5]);
 CLEAR.push([-38,52,16],[-30,20,10],[-16,-26,14],[-41.5,33.6,4])}
// ----- the yard's clutter (polish, 23 Dec): a working farmyard, not a swept plane. A toolbox by the tractor (the boots' wrench comes out of it), hay, a bench against the barn,
// lug boxes stacked by the door, a galvanised trough with the hose coiled on the wall over it, a wheelbarrow and pallets by the bins, weeds at the feet of the walls,
// and on Taurus' own page a hand-painted board at the yard's mouth. Solid ones are in YCLUT (people.js keeps the walkers out of them)
const YCLUT=[[31.9,-43.5,.32,.22],[39.25,-35.8,.25,1.05],[44.0,-29.5,.42,.32],[63.6,-29.65,1.05,.36],[66.6,-29.6,.75,.45],[69.6,-35.6,.65,.65],[31.0,-46.4,.6,1.2]];
function yardDress(){const {box,post,q,tri}=K,RED=[.64,.12,.08],GALV=[.40,.42,.41],HAY=[.80,.64,.36],LUG=[.86,.70,.48];
 K.group({far:420},()=>{
  // the toolbox: red steel, the lid up, a tray of spanners
  {const F=G(31.9,-43.5,0,.35);box(F,-.27,-.13,0,.27,.13,.27,RED,16);box(F,-.27,-.13,.27,.27,-.115,.52,RED,16);post(F(-.12,0,.30),F(.12,0,.30),.012,[.15,.15,.15],5);
   box(F,-.24,-.10,.24,.24,.10,.255,[.22,.22,.23],16);for(let i=0;i<4;i++)post(F(-.18+i*.11,-.04,.262),F(-.16+i*.11,.08,.262),.01,[.74,.75,.77],4);
   const w=G(32.15,-42.75,0,1.1);post(w(0,-.15,.012),w(0,.15,.012),.011,[.72,.73,.75],4);post(w(0,.15,.012),w(0,.19,.012),.024,[.72,.73,.75],6)}
  // hay: three bales beside the tractor, one fallen open
  for(const [ss,xx,z,a] of [[31.0,-45.8,0,.05],[31.0,-46.95,0,-.04],[31.05,-46.4,.42,.6]]){const F=G(ss,xx,0,a);box(F,-.5,-.24,z,.5,.24,z+.42,mulc(HAY,.9+.15*hsh(ss,xx)),5,.5);for(const u of [-.25,.25])box(F,u-.012,-.245,z+.02,u+.012,.245,z+.425,[.55,.42,.22],5)}
  // a bench against the barn's south end, looking at the table
  {const F=G(39.25,-35.8,0,PI);box(F,-1.0,-.2,.43,1.0,.2,.48,TIMBER,11,.6);box(F,-1.0,.16,.48,1.0,.22,.92,TIMBER,11,.6);for(const u of [-.85,.85])for(const v of [-.16,.16])post(F(u,v,0),F(u,v,.43),.035,DARKWOOD,5)}
  // lug boxes by the barn door, two stacks, a few empty, one with a bunch of grapes left in it
  for(let i=0;i<7;i++){const ss=43.6+(i%2)*.58,z=floor(i/2)*.27,F=G(ss,-29.5+(i>5?.05:0),0,(hsh(i,5)-.5)*.12);box(F,-.21,-.29,z,.21,.29,z+.26,mulc(LUG,.85+.2*hsh(i,2)),11,.4);box(F,-.18,-.26,z+.03,.18,.26,z+.261,mulc(LUG,.55),11,.4)}
  {const p=P(43.6,-29.5,.95);for(let i=0;i<9;i++){const o=add(p,[(hsh(i,1)-.5)*.16,(hsh(i,2)-.5)*.2,.02+hsh(i,3)*.06]);post(o,add(o,[0,0,.04]),.025,[.24,.10,.20],6,.02,5)}}
  // the trough, the tap on the wall over it and the hose coiled on its hook
  {const F=G(63.6,-29.65),T=[.33,.35,.34];box(F,-.34,-1.0,0,.34,1.0,.06,T,16);for(const e of [-1,1]){box(F,e*.34-.025,-1.0,0,e*.34+.025,1.0,.55,T,16);box(F,-.34,e*1.0-.025,0,.34,e*1.0+.025,.55,T,16)}
   box(F,-.32,-.98,.40,.32,.98,.41,[.05,.06,.055],16);for(const v of [-.5,.5])box(F,-.36,v-.03,.52,.36,v+.03,.56,mulc(T,.8),16);
   const W=G(63.6,-30.93);post(W(0,.6,1.05),W(.18,.6,1.05),.025,[.55,.50,.40],5);post(W(.18,.6,1.05),W(.18,.6,.92),.02,[.55,.50,.40],5);
   const n=18;for(let r=0;r<3;r++)for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,R=.30-r*.03;post(W(.10+r*.03,-.1+cos(a)*R,1.3+sin(a)*R),W(.10+r*.03,-.1+cos(b)*R,1.3+sin(b)*R),.018,[.16,.36,.14],4)}
   post(W(.10,-.1,1.0),W(.6,.3,.02),.018,[.16,.36,.14],4);post(W(.6,.3,.02),W(1.2,1.6,.02),.018,[.16,.36,.14],4)}
  // a wheelbarrow by the bins, a stack of pallets behind them
  {const F=G(66.6,-29.6,0,.25);q(F(-.3,-.45,.62),F(.3,-.45,.62),F(.22,.25,.30),F(-.22,.25,.30),[.30,.45,.38],16);for(const e of [-1,1])q(F(e*.3,-.45,.62),F(e*.3,.45,.62),F(e*.22,.25,.30),F(e*.22,-.25,.30),[.28,.42,.36],16);
   q(F(-.3,.45,.62),F(.3,.45,.62),F(.22,.25,.30),F(-.22,.25,.30),[.26,.40,.34],16);for(const e of [-1,1]){post(F(e*.25,-.6,.28),F(e*.27,.95,.62),.022,DARKWOOD,5);post(F(e*.2,.4,.28),F(e*.2,.45,0),.02,IRON,4)}
   post(F(-.04,-.62,.18),F(.04,-.62,.18),.18,[.08,.08,.08],10)}
  for(let i=0;i<5;i++){const F=G(69.6,-35.6,0,.1),z=i*.145;for(const v of [-.5,0,.5])box(F,-.6,v-.05,z,.6,v+.05,z+.08,[.62,.52,.40],11,.6);for(let j=0;j<6;j++)box(F,-.6+j*.22,-.55,z+.08,-.5+j*.22,.55,z+.14,mulc([.66,.56,.44],.9+.2*hsh(i,j)),11,.6)}
  // weeds and dry grass along the foot of the barn, the winery and the walls
  for(let i=0;i<150;i++){let ss,xx;const k=i%5;if(k<2){ss=40+rnd()*24;xx=k?-45.4-rnd()*.8:-30.6+rnd()*.7;if(!k&&ss>42&&ss<62)continue}else if(k<4){ss=22+rnd()*28;xx=k===2?-60.8+rnd()*.8:-78.2-rnd()*.8}else{ss=-3+rnd()*72;xx=-56.5-rnd()*2.5}
   const p=P(ss,xx,0);tuft(p[0],p[1],p[2],.25+rnd()*.45,mul(GOLD[floor(rnd()*4)],.75+.35*rnd()))}
  // the farm stand board at the yard's mouth (Taurus' own sign picture: not on the pages that borrow this yard)
  if(typeof SG==='undefined'){const F=G(-5.5,-7.4,0,.12),uv=[.25,3*.0625+.004,.75,4*.0625-.004];for(const v of [-.85,.85])post(F(0,v,-.3),F(0,v,1.2),.045,DARKWOOD,5);
   q(F(.05,-1,1.12),F(.05,1,1.12),F(.05,1,.62),F(.05,-1,.62),[1,1,1],6,uv);q(F(-.02,1,1.12),F(-.02,-1,1.12),F(-.02,-1,.62),F(-.02,1,.62),[.5,.42,.34],5);box(F,-.02,-1.02,1.12,.06,1.02,1.16,DARKWOOD,11)}
  K.put()})}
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
 // the old shape: a transmission between the big wheels, the engine forward under a round bonnet, a grille, a stack, fenders curled over the back wheels
 box(F,-.32,-.95,.42,.32,.15,.92,body,16);box(F,-.22,.1,.40,.22,1.30,.80,[.20,.19,.18],16);
 post(F(0,.12,1.0),F(0,1.36,.96),.30,body,14,.27,16);box(F,-.27,1.30,.52,.27,1.44,1.18,[.26,.25,.24],16);for(let i=0;i<6;i++){const u=-.2+i*.08;box(F,u-.015,1.445,.6,u+.015,1.46,1.12,[.70,.70,.68],16)}
 box(F,-.25,-.12,.98,.25,.18,1.24,body,16);post(F(.18,.95,1.2),F(.18,.95,1.85),.038,[.10,.10,.10],6,.034);for(const e of [-1,1])post(F(e*.24,1.32,1.16),F(e*.24,1.40,1.16),.06,[.95,.93,.80],8,.06,16);
 for(const e of [-1,1]){const R=.74,n=10;for(let i=0;i<n;i++){const a=.35+(PI-.7)*i/n,b=.35+(PI-.7)*(i+1)/n,A1=[-.72+cos(a)*R,.62+sin(a)*R],B1=[-.72+cos(b)*R,.62+sin(b)*R];
  for(const [u0,u1] of [[e*.48,e*.88],[e*.88,e*.48]])q(F(u0,A1[0],A1[1]),F(u1,A1[0],A1[1]),F(u1,B1[0],B1[1]),F(u0,B1[0],B1[1]),body,16)}}
 // the footplates either side of the gearbox, where the driver's boots go (castkit/race.py t_hank)
 for(const e of [-1,1])box(F,e<0?-.53:.32,-.24,.66,e<0?-.32:.53,.14,.70,[.15,.15,.15],16);
 box(F,-.24,-.78,1.0,.24,-.48,1.12,[.18,.16,.14],3);box(F,-.24,-.80,1.1,.24,-.72,1.45,[.18,.16,.14],3);
 post(F(.12,.9,1.18),F(.12,.9,1.62),.035,[.2,.2,.2],6);post(F(0,.3,1.0),F(TWHEEL[0],TWHEEL[1],TWHEEL[2]-.05),.025,[.2,.2,.2],5);
 const c=F(...TWHEEL),n=12;for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,r=.2;post(F(cos(a)*r,TWHEEL[1]+sin(a)*r*.4,TWHEEL[2]+sin(a)*r*.92),F(cos(b)*r,TWHEEL[1]+sin(b)*r*.4,TWHEEL[2]+sin(b)*r*.92),.014,[.12,.12,.12],4)}
 return c}
// road-props (24 Dec): is (x, y) at least m metres from the middle of the road through the gate, and of the county road going on east (STUB)?
// Walls at the gate stop short of both (the county road's wall ran straight across the mouth of the drive, the right wing wall across the county road)
let GATEROAD=null;
function gateClear(x,y,m){if(!GATEROAD){GATEROAD=[];for(let s=A.gate-120;s<A.gate+90;s+=.5){const p=at(s);GATEROAD.push([p[0],p[1]])}for(const p of STUB)GATEROAD.push([p[0],p[1]])}
 for(const p of GATEROAD)if(hypot(x-p[0],y-p[1])<m)return false;return true}
// the gate: stone pillars either side of the drive where it leaves the county road, two iron gates swung open against the vines, the name on a board
function gate(){
 if(typeof bdGate==='function')return bdGate();   // vineyard-buildings: the gate leaves are in buildings.js (the piers, arch and walls in its stEntrance()); this one is the fallback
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
 // a trailer of empty grape bins behind it (vineyard-table: prTrailer() in props.js, bins heaped with fruit, when it is loaded)
 if(typeof prTrailer==='function'){prTrailer();return}const T=K.frameAt([HANK.x,HANK.y-3.6,z],0);K.box(T,-.62,-1.3,.45,.62,1.3,.55,[.4,.4,.42],16);for(const v of [-.65,.65])K.box(T,-.55,v-.55,.55,.55,v+.55,1.12,[.20,.42,.62],16);for(const e of [-1,1])K.post(T(e*.66,0,.3),T(e*.74,0,.3),.3,[.08,.08,.08],10)})}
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
 if(S){u=use(depPr,['flora','oak']);gl.uniformMatrix4fv(u.p,false,S.p)}
 for(const c of cs){gl.uniformMatrix4fv(u.mdl,false,PIECES[c.piece].M);gl.bindVertexArray(c.vao);gl.drawArrays(gl.TRIANGLES,0,c.n)}
 gl.uniformMatrix4fv(u.mdl,false,I)}
// ----- the estate round the yard: the stone winery with its cellar door, the windmill, harvest bins by the barn, lights strung between the oaks, the cypresses up the drive, dry-stone walls -----
// the winery: s from..to, x from..to (x0 > x1); its front, with the door, faces the yard (east)
const WIN={s:[22,50],x:[-61.5,-77.5]},MILL=[86,-50],BINS=[[66.4,-33.2],[66.4,-34.6],[66.4,-36.0],[67.8,-33.9],[67.8,-35.3],[66.4,-39.6],[66.4,-41.0],[67.8,-40.3]];
const SANDST=[.96,.88,.74],TILE=[1.30,.70,.52],SHUTTER=[.42,.52,.44],OAKWOOD=[.78,.56,.38];
// a barrel lying along the frame's u: staves and iron hoops
function barrel(F,u,v,z,r=.31,l=.92,c=OAKWOOD){const {post}=K,b=r*1.12;post(F(u-l/2,v,z),F(u-l*.22,v,z),r,c,12,b,11);post(F(u-l*.22,v,z),F(u+l*.22,v,z),b,c,12,b,11);post(F(u+l*.22,v,z),F(u+l/2,v,z),b,c,12,r,11);
 for(const t of [-.40,-.17,.17,.40])post(F(u+t*l-.018,v,z),F(u+t*l+.018,v,z),(abs(t)>.3?r*1.07:b)+.006,[.22,.22,.23],12,(abs(t)>.3?r*1.07:b)+.006,16);
 for(const e of [-1,1]){const n=12;for(let i=0;i<n;i++){const a=i/n*TAU,b2=(i+1)/n*TAU;K.tri(F(u+e*l/2,v,z),F(u+e*l/2,v+cos(a)*r,z+sin(a)*r),F(u+e*l/2,v+cos(b2)*r,z+sin(b2)*r),[0,0],[1,0],[0,1],mulc(c,.8),11)}}}
function grounds(){
 const {q,q4,post,box,tri}=K;
 K.group({far:1400},()=>{
  if(typeof bdWinery==='function')bdWinery();else{   // vineyard-buildings: the winery, its crush pad and the tasting room are in buildings.js; this one is the fallback
  // ---- the winery: two storeys of sandstone, a roof of old terracotta tiles; arched cellar doors in the middle of the front, shuttered windows, the name over the door
  const [s0,s1]=WIN.s,[x0,x1]=WIN.x,cs=(s0+s1)/2,cx=(x0+x1)/2,F=G(cs,cx),HU=(x0-x1)/2,HV=(s1-s0)/2,E=7.2,RZ=11.0,o=.7;
  box(F,-HU,-HV,-.4,HU,HV,E,SANDST,29,2.2);box(F,-HU-.12,-HV-.12,-.4,HU+.12,HV+.12,.55,mulc(SANDST,.82),29,2.2);
  // a band of stone between the storeys, and the gables
  box(F,-HU-.06,-HV-.06,3.55,HU+.06,HV+.06,3.75,mulc(SANDST,1.08),29,1.4);
  for(const e of [-1,1]){const v=e*HV;tri(F(-HU,v+e*.001,E),F(HU,v+e*.001,E),F(0,v+e*.001,RZ-.25),[0,E/2.2],[2*HU/2.2,E/2.2],[HU/2.2,RZ/2.2],SANDST,29)}
  // the roof: tiles in rows (the texture's rows), a ridge of round tiles, eaves a little over the walls
  for(const e of [-1,1]){const A=F(e*(HU+o),-HV-o,E-.35),B=F(e*(HU+o),HV+o,E-.35),C=F(0,HV+o,RZ),D=F(0,-HV-o,RZ),sl=hypot(HU+o,RZ-E+.35);
   q4(D,C,B,A,[0,0],[(2*HV+2*o)/1.6,0],[(2*HV+2*o)/1.6,sl/1.6],[0,sl/1.6],TILE,12,unit([e*(RZ-E),0,HU]));q4(A,B,C,D,[0,0],[0,0],[0,0],[0,0],[.36,.30,.26],11)}
  post(F(0,-HV-o,RZ+.05),F(0,HV+o,RZ+.05),.16,mulc(TILE,.85),8,.16,12);
  box(F,-HU*.5-.5,HV*.45-.5,RZ-2.2,-HU*.5+.5,HV*.45+.5,RZ+1.3,mulc(SANDST,.95),29,1.2);box(F,-HU*.5-.6,HV*.45-.6,RZ+1.3,-HU*.5+.6,HV*.45+.6,RZ+1.45,mulc(SANDST,.8),29,1.2);
  // the front (u = +HU): the arched doors
  const fu=HU+.02,arch=(v,z0,w,h,t=.35)=>{const r=w/2,zc=z0+h-r,n=10;for(let i=0;i<n;i++){const a=i/n*PI,b=(i+1)/n*PI;
    q(F(fu+.06,v+cos(a)*(r+t),zc+sin(a)*(r+t)),F(fu+.06,v+cos(b)*(r+t),zc+sin(b)*(r+t)),F(fu+.06,v+cos(b)*r,zc+sin(b)*r),F(fu+.06,v+cos(a)*r,zc+sin(a)*r),mulc(SANDST,1.1),29,[i*.3,0,i*.3+.3,.4]);
    tri(F(fu+.03,v,zc),F(fu+.03,v+cos(b)*r,zc+sin(b)*r),F(fu+.03,v+cos(a)*r,zc+sin(a)*r),[0,0],[1,0],[0,1],[.38,.25,.16],11)}
   for(const e of [-1,1])box(F,fu,v+e*(r+t/2)-t/2,z0,fu+.08,v+e*(r+t/2)+t/2,zc,mulc(SANDST,1.1),29,.8);q(F(fu+.03,v-r,zc),F(fu+.03,v+r,zc),F(fu+.03,v+r,z0),F(fu+.03,v-r,z0),[.38,.25,.16],11,[0,0,w/.9,(zc-z0)/.9])};
  arch(0,0,3.2,4.1);for(const e of [-1,1])box(F,fu+.03,e*.04-.03,0,fu+.07,e*.04+.03,2.5,[.18,.16,.14],5);for(const z of [.9,2.0])box(F,fu+.05,-1.4,z,fu+.08,1.4,z+.07,[.20,.20,.21],16);
  // the name over the door, and a lamp either side
  q(F(fu+.10,2.9,4.95),F(fu+.10,-2.9,4.95),F(fu+.10,-2.9,4.22),F(fu+.10,2.9,4.22),[1,1,1],6,rowUV(0));
  for(const e of [-1,1]){box(F,fu,e*2.35-.06,3.0,fu+.25,e*2.35+.06,3.06,[.12,.12,.12],16);box(F,fu+.14,e*2.35-.12,2.55,fu+.34,e*2.35+.12,3.0,[.14,.14,.13],16,0,[.95,.85,.6],7)}
  // windows: a dark pane in a pale stone frame, green-grey shutters folded back
  const win=(u,v,z,w,h,face=1,side=false)=>{const P=(a,b,c)=>side?F(b,a*face,c):F(a*face,b,c),dv=side?u:v;
   const W0=side?[dv-w/2,dv+w/2]:[v-w/2,v+w/2],U=side?HV:HU;
   q(P(U+.03,W0[0],z+h),P(U+.03,W0[1],z+h),P(U+.03,W0[1],z),P(U+.03,W0[0],z),[.35,.38,.42],7);
   for(const [a,b,c,d] of [[W0[0]-.14,W0[1]+.14,z+h,z+h+.2],[W0[0]-.14,W0[1]+.14,z-.18,z],[W0[0]-.14,W0[0],z,z+h],[W0[1],W0[1]+.14,z,z+h]]){const c1=P(U+.10,a,d),c2=P(U+.10,b,d),c3=P(U+.10,b,c),c4=P(U+.10,a,c);q(c1,c2,c3,c4,mulc(SANDST,1.15),29,[0,0,(b-a)/1.2,(d-c)/1.2])}
   q(P(U+.05,W0[0]+w*.48,z+h),P(U+.05,W0[0]+w*.52,z+h),P(U+.05,W0[0]+w*.52,z),P(U+.05,W0[0]+w*.48,z),[.9,.9,.88],5);q(P(U+.05,W0[0],z+h*.52),P(U+.05,W0[1],z+h*.52),P(U+.05,W0[1],z+h*.48),P(U+.05,W0[0],z+h*.48),[.9,.9,.88],5);
   for(const e of [-1,1]){const a=e<0?W0[0]-.16-w/2:W0[1]+.16,b=a+w/2;q(P(U+.13,a,z+h),P(U+.13,b,z+h),P(U+.13,b,z),P(U+.13,a,z),SHUTTER,11,[0,0,w/2/.5,h/.5])}};
  for(const v of [-10.5,-6.2,6.2,10.5])win(0,v,1.15,1.15,1.8);for(const v of [-10.5,-6.2,0,6.2,10.5])win(0,v,4.55,1.05,1.6);
  for(const v of [-10.5,-3.5,3.5,10.5])win(0,v,4.55,1.05,1.6,-1);for(const u of [-4,4]){win(u,0,4.55,1.05,1.6,1,true);win(u,0,4.55,1.05,1.6,-1,true);win(u,0,1.15,1.15,1.8,-1,true)}
  // barrels outside the door, two racks of three, one on top; a half barrel each side with a little tree in it
  for(const e of [-1,1]){for(let i=0;i<3;i++)barrel(G(cs+e*(3.4+i*.98),x0+1.0),0,0,.33,.31,.92);for(let i=0;i<2;i++)barrel(G(cs+e*(3.9+i*.98),x0+1.0),0,0,.93,.31,.92)}
  for(const e of [-1,1]){const p=P(cs+e*7.6,x0+1.0,0);post(p,add(p,[0,0,.55]),.36,OAKWOOD,12,.40,11);post(add(p,[0,0,.5]),add(p,[0,0,.56]),.39,[.25,.18,.12],12,.39,5);oak(p[0],p[1],p[2]+.5,1.1)}
  // the gravel in front of it
  {const c=e=>[1,e,.2,1];q4(P(s0-3,-58,.028),P(s0-3,x0,.028),P(s1+3,x0,.028),P(s1+3,-58,.028),[-58,s0],[x0,s0],[x0,s1],[-58,s1],[c(.8),c(.1),c(.1),c(.8)],26,[0,0,1])}
  }
  K.put();
  // ---- the windmill north-west of the barn: a galvanised tower, the wheel facing the wind from the sea, the tail behind
  {const M=G(MILL[0],MILL[1]),H=11.5,lg=(e,f)=>[e*1.7,f*1.7,0],tp=(e,f)=>[e*.3,f*.3,H];
   for(const e of [-1,1])for(const f of [-1,1]){post(M(...lg(e,f).slice(0,2),-.3),M(...tp(e,f)),.05,[.62,.63,.64],5,.04,16)}
   for(const z of [2.5,5.5,8.4]){const k=1-z/H,w=1.7*k+.3*(1-k);for(const [a,b] of [[[-1,-1],[1,-1]],[[1,-1],[1,1]],[[1,1],[-1,1]],[[-1,1],[-1,-1]]])post(M(a[0]*w,a[1]*w,z),M(b[0]*w,b[1]*w,z),.025,[.62,.63,.64],4,.025,16)}
   for(const [z0,z1] of [[0,2.5],[2.5,5.5],[5.5,8.4]]){const w0=1.7*(1-z0/H)+.3*z0/H,w1=1.7*(1-z1/H)+.3*z1/H;for(const [a,b] of [[[-1,-1],[1,-1]],[[1,-1],[1,1]],[[1,1],[-1,1]],[[-1,1],[-1,-1]]])post(M(a[0]*w0,a[1]*w0,z0),M(b[0]*w1,b[1]*w1,z1),.015,[.6,.6,.62],3,.015,16)}
   box(M,-.45,-.45,H-.1,.45,.45,H+.05,[.5,.5,.5],16);const hub=M(-.15,-.6,H+.55);post(M(0,.6,H+.55),M(0,-.7,H+.55),.12,[.45,.45,.46],8,.08,16);
   const nB=18;for(let i=0;i<nB;i++){const a=i/nB*TAU,b=a+.13,R0=.45,R1=2.3,p=(r,t)=>M(cos(t)*r,-.72+(r-R0)*.06,H+.55+sin(t)*r);q4(p(R0,a),p(R1,a),p(R1,b+.05),p(R0,b),[0,0],[0,0],[0,0],[0,0],[.72,.73,.74],16);q4(p(R0,b),p(R1,b+.05),p(R1,a),p(R0,a),[0,0],[0,0],[0,0],[0,0],[.72,.73,.74],16)}
   for(const r of [1.2,2.25]){const n=24;for(let i=0;i<n;i++)post(M(cos(i/n*TAU)*r,-.74,H+.55+sin(i/n*TAU)*r),M(cos((i+1)/n*TAU)*r,-.74,H+.55+sin((i+1)/n*TAU)*r),.018,[.5,.5,.52],3,.018,16)}
   post(M(0,.4,H+.6),M(0,3.4,H+.75),.04,[.6,.6,.62],4,.03,16);q(M(0,2.2,H+1.5),M(0,3.9,H+1.6),M(0,3.9,H+.2),M(0,2.2,H+.3),[.78,.78,.76],16);q(M(0,3.9,H+1.6),M(0,2.2,H+1.5),M(0,2.2,H+.3),M(0,3.9,H+.2),[.78,.78,.76],16)}
  // a round wooden water tank on a stand beside it
  {const p=P(MILL[0]+4.5,MILL[1]-3.2,0);for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])post(add(p,[a*1.3,b*1.3,-.3]),add(p,[a*1.1,b*1.1,3.2]),.09,DARKWOOD,5,.08,11);
   post(add(p,[0,0,3.2]),add(p,[0,0,5.6]),1.75,[.62,.48,.34],16,1.75,11);for(const z of [3.5,4.4,5.3])post(add(p,[0,0,z]),add(p,[0,0,z+.06]),1.77,IRON,16,1.77,16);
   for(let i=0;i<16;i++){const a=i/16*TAU,b=(i+1)/16*TAU;tri(add(p,[0,0,6.3]),add(p,[cos(a)*1.9,sin(a)*1.9,5.55]),add(p,[cos(b)*1.9,sin(b)*1.9,5.55]),[0,0],[1,0],[0,1],[.62,.62,.60],12)}}
  // ---- harvest bins by the barn's north end: plastic macro bins, white and blue, some stacked
  for(let i=0;i<BINS.length;i++){const [s,x]=BINS[i],F2=G(s,x,0,(hsh(i,4)-.5)*.2),z=i>4?.76:0,c=i%3?[.86,.88,.88]:[.22,.40,.62];
   box(F2,-.56,-.56,z,.56,.56,z+.72,c,16);box(F2,-.50,-.50,z+.06,.50,.50,z+.72,mulc(c,.6),16);if(z===0)box(F2,-.58,-.58,-.02,.58,.58,.1,mulc(c,.85),16)}
  // a stack of old oak barrels at the barn's south-west corner
  for(let i=0;i<3;i++)barrel(G(37.6,-41.5-i*.98),0,0,.33);barrel(G(37.6,-42.0),0,0,.93);
  K.put();
  // ---- lights strung between the two oaks over the table (unlit by day: little bulbs on a black wire)
  {const [a,b]=YD.oaks,pa=P(a[0],a[1],3.6),pb=P(b[0],b[1],3.7);for(const off of [[-1.2,.9],[1.4,-.8]]){const A_=add(pa,[off[0],off[1],0]),B_=add(pb,[off[0],off[1],0]),n=34;let prev=A_;
   for(let i=1;i<=n;i++){const t=i/n,p=add(lerp(A_,B_,t),[0,0,-1.1*4*t*(1-t)]);post(prev,p,.006,[.06,.06,.06],3,.006,5);if(i<n&&i%2===0){post(add(p,[0,0,-.02]),add(p,[0,0,-.11]),.028,[1.0,.94,.80],6,.02,19)}prev=p}}}
  // a hitching rail of grey posts along the front of the lot, the cars nose up to it
  K.put()});
 // ---- the cypresses up the drive, both sides, from the gate to the yard
 // fix-clipping: the race lap crosses the drive near its end (lap s 2860-2890); a cypress closer to any part of the lap than its half + 2 m is left out
 const offLap=p=>{for(let s=0;s<finish;s+=2){const q=at(s);if(hypot(q[0]-p[0],q[1]-p[1])<halfW(s)+2)return false}return true};
 K.group({far:1600},()=>{for(let s=A.gate+40;s<-100;s+=11)for(const e of [-1,1]){const p=at(s,e*7.6);const z=ground(p[0],p[1]);if(offLap(p))(typeof stCypress==='function'?stCypress:cypress)(p[0],p[1],z,9.5+2.5*hsh(s,e));/* w4-vineyard: Taurus's own cypress (sterling.js) where loaded */if(s%44===2)K.put()}
  // and either side of the winery's door
  for(const e of [-1,1]){const p=P(36+e*9.2,-59.4,0);(typeof stCypress==='function'?stCypress:cypress)(p[0],p[1],p[2],11.5+hsh(e,3))}});
 // ---- dry-stone walls: along the county road either side of the gate, and along the west of the yard between it and the vines
 K.group({far:900},()=>{const wall=(pts,h=.95)=>{for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],l=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,round(l/1.1));for(let j=0;j<n;j++){const t0=j/n,t1=(j+1)/n,p=[mix(a[0],b[0],t0),mix(a[1],b[1],t0)],q_=[mix(a[0],b[0],t1),mix(a[1],b[1],t1)],z0=ground(p[0],p[1]),z1=ground(q_[0],q_[1]),hh=h*(.88+.24*hsh(p[0],p[1])),nx=-(b[1]-a[1])/l*.32,ny=(b[0]-a[0])/l*.32;
    K.q4([p[0]+nx,p[1]+ny,z0+hh],[q_[0]+nx,q_[1]+ny,z1+hh],[q_[0]+nx*1.2,q_[1]+ny*1.2,z1-.3],[p[0]+nx*1.2,p[1]+ny*1.2,z0-.3],[0,hh/1.1],[l/n/1.1,hh/1.1],[l/n/1.1,0],[0,0],mulc(SANDST,.78),29);
    K.q4([q_[0]-nx,q_[1]-ny,z1+hh],[p[0]-nx,p[1]-ny,z0+hh],[p[0]-nx*1.2,p[1]-ny*1.2,z0-.3],[q_[0]-nx*1.2,q_[1]-ny*1.2,z1-.3],[0,hh/1.1],[l/n/1.1,hh/1.1],[l/n/1.1,0],[0,0],mulc(SANDST,.78),29);
    K.q4([p[0]-nx,p[1]-ny,z0+hh],[q_[0]-nx,q_[1]-ny,z1+hh],[q_[0]+nx,q_[1]+ny,z1+hh],[p[0]+nx,p[1]+ny,z0+hh],[0,0],[l/n/1.1,0],[l/n/1.1,.6],[0,.6],mulc(SANDST,.86),29)}}};
  wall([[-60,-58],[-60,-23.8]]);wall([[-60,-18.2],[-60,20]]);   // w4-vineyard: a gap at y -21 where the path comes through from the house (sterling.js)
  wall([[-60,58],[-60,80],[-28,80]]);
  // road-props: each run of wall ends where it would come within 6.2 m of a road's middle, and a pier closes the end that faces the gap
  const pier=p=>{const z=ground(p[0],p[1]),F=K.frameAt([p[0],p[1],z],0);K.box(F,-.45,-.45,-.3,.45,.45,1.2,mulc(SANDST,.74),29);K.box(F,-.52,-.52,1.2,.52,.52,1.32,mulc(SANDST,.9),29)};
  const runs=(pts,ends)=>{let run=[];const flush=()=>{if(run.length>1){wall(run);if(ends){pier(run[0]);pier(run[run.length-1])}}run=[]};for(const p of pts){if(gateClear(p[0],p[1],6.2))run.push(p);else flush()}flush()};
  {const pts=[];for(let s=A.gate+18;s>A.gate-60;s-=4){const p=at(s,-8.6);pts.push([p[0],p[1]])}runs(pts,false)}
  const st=[];for(let i=0;i<STUB.length&&i<40;i+=3){const [x,y,z,h]=STUB[i];if(i<6)continue;st.push([x-cos(h)*8.6,y+sin(h)*8.6])}runs(st,true)});
 CLEAR.push([-69,36,15],[-50,86,7],[-36,67,5])}
// fallen leaves round an oak: a disc of the litter picture just over the ground, thick at the trunk and thinning out to nothing at the crown's edge (k 31; a page whose shader has no k 31 must not call it)
function litterUnder(p,R){const n=28,c=add(p,[0,0,.045]);for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU;for(const [r0,r1,f0,f1] of [[0,R*.55,1,.8],[R*.55,R,.8,0]]){
 const A=add(c,[cos(a)*r0,sin(a)*r0,0]),B=add(c,[cos(b)*r0,sin(b)*r0,0]),C=add(c,[cos(b)*r1,sin(b)*r1,0]),D=add(c,[cos(a)*r1,sin(a)*r1,0]),k0=[.95,.9,.85,f0],k1=[.95,.9,.85,f1];
 K.q4(A,B,C,D,[0,0],[0,0],[0,0],[0,0],[k0,k0,k1,k1],31,[0,0,1])}}}
