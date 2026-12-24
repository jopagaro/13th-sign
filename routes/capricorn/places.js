// ---------- CAPRICORN: the places. The forecourt at the foot (Conrad's gatehouse and its board, the barrier, his row of thirteen garages), the road's own
// furniture (the corner numbers, rails, his mother's wall, chevrons), the top (the finish, the parking, the white dome with one lit window, the upper gate), the far
// side and the first street of the city ----------
// The forecourt is straight: there a point is (s, x) in the road's own frame (s along, x to the right going up), and G / P give frames and points in it.
const WHITE=[1.0,.985,.94],TIMBER=[.92,.80,.64],DARKWOOD=[.56,.42,.32],IRON=[.20,.21,.22],STONE=[1.0,.92,.80],CHROME=[.70,.72,.74],BLACKM=[.10,.10,.11];
const mulc=(c,k)=>c.map(v=>v*k);
// the forecourt and the gatehouse, in the road's frame. Garage i (1 to 13) spans s from GAR.s0 + (i - 1) GAR.w; its door faces the road
const FC={s:[-76,-15],x:[-8.0,7.1]},BARRIER={s:-14,x:3.9,len:7.9},LODGE={s:[-37,-21],x:[4.7,10.9],door:-29,eave:3.2,ridge:4.9},
 GAR={s0:-75.2,w:3.3,x:-8.1,deep:6.2,eave:2.9},BAYS={slr:[-20.6,-2.3],me:[-19.6,-1.5]},BOARD={s:[-25.0,-23.3],z:[1.05,2.45]};
// the forecourt is level with the road where the climb begins
const YZ=(()=>{let z=0;for(let s=-70;s<-14;s+=4)z+=height(s);return z/14-.03})();
const G=(s,x,z=0,turn=0)=>{const o=at(s,x);o[2]=YZ+z;return K.frameAt(o,heading(s)+turn)};
const P=(s,x,z=0)=>{const o=at(s,x);o[2]=YZ+z;return o};
const SIGNROWS=1/20;   // w3-mountain: the signs picture is twenty rows of 128 now (build.js), was sixteen
const tileUV=(i,j)=>[j*.125+.004,i*SIGNROWS+.002,(j+1)*.125-.004,(i+1)*SIGNROWS-.002],rowUV=i=>[.002,i*SIGNROWS+.002,.998,(i+1)*SIGNROWS-.002];
// the signs picture (build.js): row 0 the gate's board, 1 'PRIVATE ROAD', 2 chevrons in tiles, 3 to 6 the numbers 1 to 32 in tiles, 7 to 15 the enamel plates
const numUV=n=>tileUV(3+floor((n-1)/8),(n-1)%8);
// things that move: drawn with a matrix of their own, not with the land. PIECES[name] = {on, M}
const PIECES={arm:{on:1,M:I},clip:{on:0,M:I},door13:{on:1,M:I},pen:{on:0,M:I}};
function piecesBuild(){const {box,post,q}=K,g=(name,fn)=>K.group({hide:()=>true,piece:name,far:1e9},fn),F=K.frameAt([0,0,0],0);
 // the barrier's arm: along its own +u from the pivot, red and white in bands, a little sign hanging at its middle; a counterweight behind the pivot
 g('arm',()=>{const L=BARRIER.len;for(let i=0;i<10;i++){const a=i/10*L,b=(i+1)/10*L;box(F,-a,-.05,-.05,-b,.05,.07,i%2?[1.05,1.02,.96]:[.86,.10,.08],16)}
  box(F,.15,-.12,-.16,.75,.12,.12,[.24,.24,.25],16);q(F(-L*.5+.2,-.06,-.04),F(-L*.5-.2,-.06,-.04),F(-L*.5-.2,-.06,-.44),F(-L*.5+.2,-.06,-.44),[1,1,1],6,numUV(32));q(F(-L*.5-.2,.06,-.04),F(-L*.5+.2,.06,-.04),F(-L*.5+.2,.06,-.44),F(-L*.5-.2,.06,-.44),[1,1,1],6,numUV(32))});
 // Conrad's form on its clipboard: four pages, the top one turned up as he holds it out
 g('clip',()=>{box(F,-.115,-.16,0,.115,.16,.006,[.55,.38,.22],11);box(F,-.105,-.15,.006,.105,.14,.009,[1.05,1.04,1.0],5);box(F,-.04,.13,.006,.04,.165,.02,[.75,.76,.78],16)});
 g('pen',()=>{post(F(0,-.07,0),F(0,.07,0),.0045,[.06,.06,.07],6);post(F(0,.07,0),F(0,.085,0),.003,[.75,.65,.35],5)});
 // the door of garage thirteen: up and open (it is the bathroom); drawn on its own so it can stand raised
 g('door13',()=>{box(F,-GAR.w/2+.15,-.04,0,GAR.w/2-.15,.04,2.25,[.30,.36,.34],11,.6);for(let z=.3;z<2.2;z+=.42)box(F,-GAR.w/2+.18,-.06,z,GAR.w/2-.18,-.04,z+.05,[.26,.31,.29],11)});
 PIECES.door13.M=mm(tr(gar(13,.18,2.22)),mm(rz(-(heading(-40)-PI/2)),rx(-PI/2*.92)))}
function pieces(S,u){const cs=chunks.filter(c=>c.piece&&PIECES[c.piece]&&PIECES[c.piece].on);if(!cs.length)return;
 if(S){u=use(depPr,['flora','oak']);gl.uniformMatrix4fv(u.p,false,S.p)}
 for(const c of cs){gl.uniformMatrix4fv(u.mdl,false,PIECES[c.piece].M);gl.bindVertexArray(c.vao);gl.drawArrays(gl.TRIANGLES,0,c.n)}
 gl.uniformMatrix4fv(u.mdl,false,I)}
// a point on the front of garage i: u across its door from its middle (+ towards the top of the road), d out from the wall, z up
const garS=i=>GAR.s0+(i-.5)*GAR.w,gar=(i,d=0,z=0)=>P(garS(i),GAR.x+d,z);
// the barrier: up (1) or down (0), eased by the story
let ARMUP=0;
function armMatrix(){const p=P(BARRIER.s,BARRIER.x,1.02),h=heading(BARRIER.s);return mm(tr(p),mm(rz(-h),ry(ARMUP*PI*.47)))}

// ----- the forecourt at the foot -----
function forecourt(){
 const {q,q4,post,box,tri,group}=K;
 group({far:1000},()=>{
  // the apron each side of the road, old asphalt to the garages and the lodge; a gutter of cobbles along the garages
  for(let s=FC.s[0];s<FC.s[1];s+=4){const t=min(s+4,FC.s[1]);for(const [a,b] of [[-3.7,GAR.x+.05],[3.7,7.2]])q4(P(s,a,.006),P(s,b,.006),P(t,b,.006),P(t,a,.006),[a,s],[b,s],[b,t],[a,t],[0,0,0,1],1,[0,0,1])}
  K.put();
  // the lodge: dressed stone, a slate roof, a door to the road, a window to the barrier; a lamp over the door
  const L=LODGE,[s0,s1]=L.s,[x0,x1]=L.x,E=L.eave,RZ=L.ridge,m=(s0+s1)/2,ST=[.92,.86,.76];
  const wall=(p0,p1,z0,z1,c=ST,k=8)=>{const A=P(p0[0],p0[1],z1),B=P(p1[0],p1[1],z1),C=P(p1[0],p1[1],z0),D=P(p0[0],p0[1],z0),l=hypot(p1[0]-p0[0],p1[1]-p0[1]);q(A,B,C,D,c,k,[0,z1/1.6,l/1.6,z0/1.6])};
  const D0=L.door-.55,D1=L.door+.55;
  wall([s0,x0],[D0,x0],0,E);wall([D1,x0],[s1,x0],0,E);wall([D0,x0],[D1,x0],2.2,E);
  // the window towards the barrier, in the north end; and one in the road side
  wall([s1,x0],[s1,x0+.9],0,E);wall([s1,x0+2.5],[s1,x1],0,E);wall([s1,x0+.9],[s1,x0+2.5],0,1.0);wall([s1,x0+.9],[s1,x0+2.5],2.2,E);
  wall([s1,x1],[s0,x1],0,E);wall([s0,x1],[s0,x0],0,E);
  for(const [s,x,dir] of [[s0,0,1],[s1,0,-1]]){const a=dir>0?[x1,x0]:[x0,x1],mx=(x0+x1)/2;tri(P(s,a[0],E),P(s,a[1],E),P(s,mx,RZ),[0,E/1.6],[(x0-x1)/1.6,E/1.6],[(x0-x1)/3.2,RZ/1.6],ST,8)}
  {const mx=(x0+x1)/2,o=.4;for(const e of [x0-o,x1+o])q(P(s0-o,mx,RZ+.05),P(s1+o,mx,RZ+.05),P(s1+o,e,E-.28),P(s0-o,e,E-.28),[.42,.44,.48],12,[0,0,(s1-s0)/1.2,3]);
   for(const e of [x0-o,x1+o])q(P(s1+o,mx,RZ-.12),P(s0-o,mx,RZ-.12),P(s0-o,e,E-.4),P(s1+o,e,E-.4),[.30,.27,.24],11)}
  // inside, dark; the floor
  q4(P(s0+.2,x0+.2,.01),P(s1-.2,x0+.2,.01),P(s1-.2,x1-.2,.01),P(s0+.2,x1-.2,.01),[0,0],[1,0],[1,1],[0,1],[.22,.20,.18],5,[0,0,1]);
  for(const [a,b] of [[[s0+.25,x0+.25],[s1-.25,x0+.25]],[[s1-.25,x1-.25],[s0+.25,x1-.25]],[[s1-.25,x0+.25],[s1-.25,x1-.25]],[[s0+.25,x1-.25],[s0+.25,x0+.25]]])wall(b,a,0,E-.1,[.42,.38,.33],5);
  // the door, open inwards; trim; the glass of the windows; a lamp over the door (lit later)
  box(G(D0+.05,x0+.5,0,PI*.35),-.03,-.02,0,.03,1.05,2.15,[.28,.20,.14],11);
  for(const [s,z0,z1] of [[D0,0,2.25],[D1,0,2.25]])box(G(s,x0-.02),-.06,-.06,z0,.06,.06,z1,[.98,.95,.88],5);box(G(L.door,x0-.02),-.06,-.6,2.2,.06,.6,2.32,[.98,.95,.88],5);
  q(P(s1+.01,x0+.9,2.2),P(s1+.01,x0+2.5,2.2),P(s1+.01,x0+2.5,1.0),P(s1+.01,x0+.9,1.0),[.30,.34,.36],7);
  box(G(L.door,x0-.18),-.10,-.10,2.45,.10,.10,2.70,[.12,.12,.12],16);q(P(L.door-.07,x0-.29,2.66),P(L.door+.07,x0-.29,2.66),P(L.door+.07,x0-.29,2.49),P(L.door-.07,x0-.29,2.49),[1.9,1.5,.9,1],32,[0,0,0,0]);
  // the board on the lodge's road wall: enamel plates in two columns, a name and a time on each (build.js: rows 7 to 15)
  {const [b0,b1]=BOARD.s,[z0,z1]=BOARD.z;box(G((b0+b1)/2,x0-.03),-.03,-(b1-b0)/2-.08,z0-.08,.03,(b1-b0)/2+.08,z1+.08,[.22,.16,.11],11);
   for(let i=0;i<9;i++){const z=z1-.04-(i+1)*((z1-z0-.08)/9),hgt=(z1-z0-.08)/9-.03,u0=b0+.06,u1=b1-.06;q(P(u1,x0-.07,z+hgt),P(u0,x0-.07,z+hgt),P(u0,x0-.07,z),P(u1,x0-.07,z),[1,1,1],6,rowUV(7+i))}}
  K.put();
  // the stone piers either side of the road at the barrier, the gate's board on the left one; the barrier's post on the right
  for(const e of [-1,1]){const F=G(BARRIER.s+.8,e*5.0);box(F,-.45,-.45,0,.45,.45,2.3,[.88,.82,.72],8,.9);box(F,-.55,-.55,2.3,.55,.55,2.45,[.80,.75,.66],8,.9)}
  {const F=G(BARRIER.s,BARRIER.x);box(F,-.16,-.16,0,.16,.16,.95,[.86,.84,.80],16);box(F,-.2,-.2,.95,.2,.2,1.1,[.25,.25,.26],16)}
  // the row of garages: brick, thirteen doors under one long roof, numbers painted over each; thirteen is open, a bathroom: white tiles, a basin, a mirror, a light
  const N=13,S0=GAR.s0,S1=GAR.s0+N*GAR.w,X0=GAR.x,X1=GAR.x-GAR.deep,EE=GAR.eave,BR=[.90,.85,.76];   // fix-sunday: the estate's carriage house in the lodge's dressed stone (was a saturated orange brick strip)
  const bw=(p0,p1,z0,z1,c=BR,k=8)=>{const A=P(p0[0],p0[1],z1),B=P(p1[0],p1[1],z1),C=P(p1[0],p1[1],z0),D=P(p0[0],p0[1],z0),l=hypot(p1[0]-p0[0],p1[1]-p0[1]);q(A,B,C,D,c,k,[0,z1/1.2,l/1.2,z0/1.2])};
  for(let i=1;i<=N;i++){const a=S0+(i-1)*GAR.w,b=a+GAR.w;bw([a,X0],[a+.15,X0],0,EE);bw([b-.15,X0],[b,X0],0,EE);bw([a+.15,X0],[b-.15,X0],2.25,EE);
   if(i!==13){const DG=[.16,.34,.24],DT=[.94,.92,.86];box(G((a+b)/2,X0-.05,0,0),-.05,-GAR.w/2+.15,0,.05,GAR.w/2-.15,2.25,DG,11,.6);
    // carriage doors: racing green boards in two leaves, cream frames and a cross-brace, a band of glass across the top
    for(const v of [-GAR.w/2+.17,-.04,GAR.w/2-.25])box(G((a+b)/2,X0+.02,0,0),-.03,v,0,.03,v+.08,2.25,DT,5);box(G((a+b)/2,X0+.02,0,0),-.03,-GAR.w/2+.15,2.17,.03,GAR.w/2-.15,2.25,DT,5);box(G((a+b)/2,X0+.02,0,0),-.03,-GAR.w/2+.15,1.62,.03,GAR.w/2-.15,1.68,DT,5);
    for(const v of [-GAR.w/2+.3,.1])for(let j=0;j<3;j++){const v0=v+j*.47,v1=v0+.4;q(P(a+GAR.w/2+v0,X0+.06,2.1),P(a+GAR.w/2+v1,X0+.06,2.1),P(a+GAR.w/2+v1,X0+.06,1.72),P(a+GAR.w/2+v0,X0+.06,1.72),[.30,.34,.36],7)}
    for(const sg of [-1,1])post(P(a+GAR.w/2+sg*.7,X0+.05,.15),P(a+GAR.w/2-sg*.7,X0+.05,1.55),.03,DT,4,.03,5)}
   // a coach lamp on the stone between each pair of doors (lit as the evening comes)
   {const lp=P(a,X0+.25,2.05);box(K.frameAt(lp,heading(a)),-.11,-.11,0,.11,.11,.32,[.10,.10,.10],16);q(add(lp,[-.08,0,.05]),add(lp,[.08,0,.05]),add(lp,[.08,0,.27]),add(lp,[-.08,0,.27]),[1.8,1.3,.7,1],32,[0,0,0,0]);q(add(lp,[0,-.08,.05]),add(lp,[0,.08,.05]),add(lp,[0,.08,.27]),add(lp,[0,-.08,.27]),[1.8,1.3,.7,1],32,[0,0,0,0])}
   // the number, white on a dark plate over the door
   q(P(a+GAR.w/2-.24,X0+.02,2.75),P(a+GAR.w/2+.24,X0+.02,2.75),P(a+GAR.w/2+.24,X0+.02,2.31),P(a+GAR.w/2-.24,X0+.02,2.31),[1,1,1],6,numUV(i))}
  bw([S1,X0],[S1,X1],0,EE);bw([S0,X1],[S0,X0],0,EE);bw([S1,X1],[S0,X1],0,EE);
  // inside each, dark; the walls between
  for(let i=0;i<=N;i++){const a=S0+i*GAR.w;if(i>0&&i<N){bw([a,X0-.1],[a,X1+.1],0,EE-.05,[.30,.26,.24],5);bw([a,X1+.1],[a,X0-.1],0,EE-.05,[.30,.26,.24],5)}}
  q4(P(S0,X0,.01),P(S1,X0,.01),P(S1,X1,.01),P(S0,X1,.01),[0,0],[1,0],[1,1],[0,1],[.24,.23,.22],5,[0,0,1]);
  {const o=.35;q(P(S0-o,X0+o+.3,EE+.35),P(S1+o,X0+o+.3,EE+.35),P(S1+o,X1-o,EE+.05),P(S0-o,X1-o,EE+.05),[.40,.42,.45],12,[0,0,(S1-S0)/1.2,4]);q(P(S1+o,X0+o+.3,EE+.25),P(S0-o,X0+o+.3,EE+.25),P(S0-o,X1-o,EE-.05),P(S1+o,X1-o,EE-.05),[.30,.27,.24],11);
   box(G((S0+S1)/2,X0+o+.3),-.04,-(S1-S0)/2-o,EE+.2,.08,(S1-S0)/2+o,EE+.4,[.92,.90,.86],5)}
   // fix-sunday: a cupola on the ridge with a clock to the forecourt and a weathervane, as an estate's carriage house has
   {const sm_=(S0+S1)/2,xm=(X0+X1)/2+.6,Fc=G(sm_,xm),zb=EE+.25;box(Fc,-.85,-.85,zb,.85,.85,zb+1.5,[.94,.92,.86],5);for(const u of [-.45,0,.45])box(Fc,-.87,u-.12,zb+.35,.87,u+.12,zb+1.2,[.30,.32,.30],11);
    post(P(sm_,xm,zb+1.5),P(sm_,xm,zb+2.6),1.25,[.36,.38,.42],4,.06,12);post(P(sm_,xm,zb+2.6),P(sm_,xm,zb+3.5),.025,[.12,.12,.12],4);
    post(P(sm_,xm+.86,zb+.78),P(sm_,xm+.95,zb+.78),.38,[1.0,.98,.92],14,.38,5);post(P(sm_,xm+.95,zb+.78),P(sm_,xm+.97,zb+.78),.31,[.12,.12,.12],14,.31,16)}
  // thirteen: tiled, a basin on a pedestal, a mirror, a towel ring, a toilet at the back, a bulb
  {const a=S0+12*GAR.w,b=a+GAR.w,c=(a+b)/2,TL=[1.05,1.05,1.02];
   bw([a+.1,X0-.12],[a+.1,X1+.12],0,EE-.06,TL,5);bw([b-.1,X1+.12],[b-.1,X0-.12],0,EE-.06,TL,5);bw([a+.1,X1+.12],[b-.1,X1+.12],0,EE-.06,TL,5);
   for(let z=.25;z<EE;z+=.25)for(const [p0,p1] of [[[a+.11,X0-.12],[a+.11,X1+.12]],[[b-.11,X1+.12],[b-.11,X0-.12]],[[a+.1,X1+.13],[b-.1,X1+.13]]])bw(p0,p1,z,z+.012,[.62,.64,.66],5);
   q4(P(a+.1,X0-.1,.02),P(b-.1,X0-.1,.02),P(b-.1,X1+.1,.02),P(a+.1,X1+.1,.02),[0,0],[1,0],[1,1],[0,1],[.16,.18,.20],5,[0,0,1]);
   const F=G(c,X1+.4);post(F(0,0,0),F(0,0,.78),.09,TL,10,.06,5);box(F,-.3,-.22,.78,.3,.2,.92,TL,5);post(F(0,-.12,.92),F(0,-.12,1.08),.015,CHROME,6);
   box(F,-.32,.05,1.3,.32,.06,1.95,[.55,.62,.68],7);box(F,-.35,.04,1.27,.35,.05,1.98,[.80,.70,.45],16);
   const T2=G(c-.9,X1+.55);post(T2(0,0,0),T2(0,0,.4),.17,TL,12,.2,5);box(T2,-.2,-.08,.4,.2,.25,.45,TL,5);box(T2,-.2,-.04,.6,.2,.08,.95,TL,5);
   post(P(c,X0-2.6,EE-.1),P(c,X0-2.6,EE-.35),.012,[.1,.1,.1],4);post(P(c,X0-2.6,EE-.35),P(c,X0-2.6,EE-.47),.05,[2.,1.7,1.1],8,.04,32)}
  K.put();
  // the Porsche's line at the barrier and the SLR's bay: white lines on the old asphalt
  {const [s,x]=BAYS.slr;for(const e of [-1.35,1.35])box(G(s,x+e),-.05,-2.6,.004,.05,2.6,.012,[.95,.94,.90],5);box(G(s+2.6,x),-1.4,-.05,.004,1.4,.05,.012,[.95,.94,.90],5)}
  box(G(BARRIER.s-1.2,0),-3.6,-.15,.004,3.6,.15,.014,[.95,.94,.90],5);
  for(const [s,x] of [[-46,7.2],[-60,-7.6],[-20,-7.4]])CLEAR.push(at(s,x).slice(0,2).concat(9));
 });
 // the forecourt stands level; the lodge and the garages keep the trees and grass off
 const c=at(-46,0);LEVEL.push([c[0],c[1],34,YZ-.02,16]);CLEAR.push([c[0],c[1],40])}

// ----- along the road -----
const POSTW=[.95,.94,.90],STEEL=[.82,.83,.84],ASH=[.42,.43,.45],CONC=[.86,.84,.80],DRY=[.84,.78,.66];
function pave(from,to){
 for(let s=from;s<to;s+=2){if(s%48===0)K.put();const b=s+2,w0=pavedAt(s),w1=pavedAt(b),n=8,C=t=>lineAt(t)?[0,0,(pavedAt(t)-.32)/4,1]:kindAt(t)===2||kindAt(t)===3?[.6,0,(pavedAt(t)-.7)/4,1]:[0,0,0,1];   // w3-mountain: Conrad's road has no paint but a worn, crumbling edge (day.js np)
  for(let i=0;i<n;i++){const f=-1+2*i/n,g=-1+2*(i+1)/n;K.q4(at(s,f*w0),at(s,g*w0),at(b,g*w1),at(b,f*w1),[f*w0,s],[g*w0,s],[g*w1,b],[f*w1,b],[C(s),C(s),C(b),C(b)],1,[0,0,1])}}
 K.put()}
// verges: a strip of earth and dry grass from the paving's edge, sloping to the ground
function verges(from,to){
 for(let s=from;s<to;s+=4){if(s%48===0)K.put();const b=s+4;if(s>FC.s[0]-2&&s<FC.s[1]+2)continue;
  for(const e of [-1,1]){const w=pavedAt(s),w2=pavedAt(b),O=(t,d,z)=>{const p=at(t,e*d);p[2]=min(ground(p[0],p[1]),p[2]+1.6)+z;return p};
   const q6=at(s,e*6),L=lawnAt(q6[0],q6[1]),Wd=woodsAt(q6[0],q6[1])*(1-L),c=[.9*(1-L)*(1-Wd),mix(mix(.40,.95,L),.5,Wd),.96*(1-.3*Wd),Wd*.85],c0=[.40*(1-L)*(1-Wd),mix(mix(.22,.8,L),.45,Wd),.9*(1-.3*Wd),Wd*.85];   // w3-mountain: under School Hill's redwoods the verge is the forest's floor, not gold grass
   const kk=kindAt(s);if(kk>=2&&kk<=4&&!(woodsAt(q6[0],q6[1])>.5)){   // w3-mountain: on the mountain road the paving's broken edge spills gravel a ragged half metre into the grass
    const gw=.45+.35*hsh(s*.37,e),gw2=.45+.35*hsh(b*.37,e),GR=[.66,.61,.53];
    K.q4(at(s,e*(w-.05),-.015),at(b,e*(w2-.05),-.015),at(b,e*(w2+gw2),-.045),at(s,e*(w+gw),-.045),[e*w,s],[e*w2,b],[e*(w2+gw2),b],[e*(w+gw),s],GR,21,[0,0,1]);
    K.q4(at(s,e*(w+gw),-.045),at(b,e*(w2+gw2),-.045),at(b,e*(w2+1.1),-.07),at(s,e*(w+1.1),-.07),[0,0],[0,0],[0,0],[0,0],[c0,c0,c,c],10,[0,0,1])}
   else K.q4(at(s,e*(w-.05),-.015),at(b,e*(w2-.05),-.015),at(b,e*(w2+1.1),-.07),at(s,e*(w+1.1),-.07),[0,0],[0,0],[0,0],[0,0],[c0,c0,c,c],10,[0,0,1]);
   const m=O(s,11,.02),n=O(b,11,.02);K.q4(at(s,e*(w+1.1),-.07),at(b,e*(w2+1.1),-.07),n,m,[0,0],[0,0],[0,0],[0,0],c,10,[0,0,1])}}
 K.put()}
// a rail where the hill falls away (w3-mountain: the county's W-beam, as on Mount Hamilton Road): a galvanised beam on timber posts every two metres with
// timber blocks between, a reflector on every fourth post (white on the right going up, amber on the left), a flared end where it starts and stops
const GALV=[.66,.68,.70],WOODP=[.40,.33,.26];
function rail(s0,s1,x){const {q,box}=K,e=sign(x);let a=abs(x);
 for(let s=s0;s<s1;s+=2){const t=min(s+2,s1),i=round(s/2);a=pavedAt(s)+.55;
  box(K.frame(s,e*(a+.30)),-.075,-.09,-.55,.075,.09,.74,mul(WOODP,.9+.2*hsh(s,e)),5);box(K.frame(s,e*(a+.13)),-.06,-.07,.40,.06,.07,.70,mul(WOODP,.85),5);
  if(i%4===0)box(K.frame(s,e*(a+.13)),-.065,-.035,.72,.065,.035,.80,e>0?[1.5,1.5,1.4]:[1.7,.85,.18],32);
  // the beam's W: two ridges and a hollow, facing the road; its back plain
  const W=[[.42,.05],[.47,0],[.535,.0],[.575,.06],[.615,0],[.68,0],[.72,.05]],P=(m,j)=>at(m,e*(a+W[j][1]),W[j][0]+.02);
  for(let j=0;j<W.length-1;j++)q(e>0?P(s,j+1):P(t,j+1),e>0?P(t,j+1):P(s,j+1),e>0?P(t,j):P(s,j),e>0?P(s,j):P(t,j),GALV,16,[s*.5,0,t*.5,1]);
  q(at(s,e*(a+.09),.74),at(t,e*(a+.09),.74),at(t,e*(a+.09),.44),at(s,e*(a+.09),.44),mul(GALV,.7),16)}
 // the flared ends, turned down into the ground
 for(const [m,d] of [[s0,-1],[s1,1]]){const F=K.frame(m,e*(pavedAt(m)+.70));for(let j=0;j<3;j++){const u0=j*.6,u1=u0+.6,z0=.44-j*.12,z1=.74-j*.14;q(F(e*.05*j,d*u0,z1),F(e*.05*(j+1),d*u1,z1-.14),F(e*.05*(j+1),d*u1,z0-.12),F(e*.05*j,d*u0,z0),GALV,16)}}}
// runs of rail: open(s,e,want) once per step; a run is drawn as one rail from where it starts to where it stops (w3-mountain: no flared ends mid-run)
function railRuns(){const o={};return {step(s,e,want){if(want&&o[e]===undefined)o[e]=s;else if(!want&&o[e]!==undefined){if(s-o[e]>=8)rail(o[e],s,e);o[e]=undefined}},end(s){for(const e of [-1,1])if(o[e]!==undefined){if(s-o[e]>=8)rail(o[e],s,e);o[e]=undefined}}}}
function guide(s,x){const F=K.frame(s,x),e=sign(x);K.box(F,-.06,-.04,-.3,.06,.04,1.05,POSTW,5);K.box(F,-.061,-.041,.72,.061,.041,.92,[.06,.06,.07],5);K.box(F,-.03,-.045,.82,.03,-.041,.9,e>0?[1.6,.8,.2]:[1.5,1.5,1.4],32)}   // w3-mountain: k 32, so it shines in the head lamps after dark
function chevrons(s,x,dir){const F=K.frame(s,x),z=.9;K.q(F(-.45,0,z+.9),F(.45,0,z+.9),F(.45,0,z),F(-.45,0,z),[1,1,1],6,tileUV(2,dir>0?4:0));K.q(F(-.45,.03,z+.9),F(.45,.03,z+.9),F(.45,.03,z),F(-.45,.03,z),ASH,16);K.post(F(0,.07,-.5),F(0,.07,z+.85),.04,ASH,5)}
// the number of a corner: a white enamel plate on a short black post, on the outside, before it, its face to whoever comes up the road
function cornerPlate(s,x,n){const F=K.frame(s,x),z=1.05;K.post(F(0,.05,-.4),F(0,.05,z+.05),.045,[.08,.08,.09],6);K.box(F,-.3,0,z,.3,.04,z+.58,[.10,.10,.11],16);K.q(F(-.27,-.005,z+.55),F(.27,-.005,z+.55),F(.27,-.005,z+.03),F(-.27,-.005,z+.03),[1,1,1],6,numUV(n))}
// a dry-stone wall: rough blocks, a coping
function stoneWall(s0,s1,x,hgt=1.05){const {q}=K;for(let s=s0;s<s1;s+=2){const t=min(s+2,s1),e=sign(x),a=abs(x),z0=-.4,zt=hgt+.08*sin(s*1.3);
  const A=at(s,e*a,zt),B=at(t,e*a,zt),C=at(t,e*a,z0),D=at(s,e*a,z0),A2=at(s,e*(a+.55),zt),B2=at(t,e*(a+.55),zt),C2=at(t,e*(a+.55),z0),D2=at(s,e*(a+.55),z0);
  q(e>0?A:B,e>0?B:A,e>0?C:D,e>0?D:C,[.86,.80,.70],8,[s/1.4,zt/1.4,t/1.4,z0/1.4]);q(e>0?B2:A2,e>0?A2:B2,e>0?D2:C2,e>0?C2:D2,[.80,.74,.64],8,[s/1.4,zt/1.4,t/1.4,z0/1.4]);q(A2,B2,B,A,[.74,.70,.62],8,[s/1.4,0,t/1.4,.4])}}
function furniture(){
 const {group}=K;
 group({far:900},()=>{
  // the climb: a rail wherever the hill falls away on the outside, except round six (waived, page two); guide posts; chevrons round the hairpins; the numbers
  const C=MTN.corners,noRail=s=>C.some(c=>c.kind==='drop'&&s>c.from-30&&s<c.to+30),wall=C.find(c=>c.kind==='wall');
  const RR=railRuns();for(let s=8;s<M.top-8;s+=8){const z=height(s);for(const e of [-1,1]){const w=pavedAt(s),o=at(s,e*(w+8));RR.step(s,e,ground(o[0],o[1])<z-3.2&&!noRail(s)&&!(wall&&e>0&&s>wall.from-24&&s<wall.to+24))}
   if(s%48===0)for(const e of [-1,1])guide(s,e*(pavedAt(s)+.9));if(s%240===0)K.put()}
  for(const c of C){const e=c.deg>0?-1:1;if(abs(c.deg)>45)for(let s=c.from+4;s<c.to-3;s+=abs(c.deg)>100?10:13)chevrons(s,e*(pavedAt(s)+1.3),c.deg);   // w3-mountain: every corner over 45 degrees, closer round the hairpins
   cornerPlate(c.from-26,e*(pavedAt(c.from-26)+1.4),c.n)}
  K.put();
  // round six, nothing: the old posts of a rail that is not there, sawn off
  for(const c of C)if(c.kind==='drop'){const e=c.deg>0?-1:1;for(let s=c.from-20;s<c.to+20;s+=4){const F=K.frame(s,e*(pavedAt(s)+.75));K.box(F,-.08,-.08,-.3,.08,.08,.18+.1*hsh(s,2),[.62,.60,.56],5)}}
  // his mother's wall round the outside of twelve
  if(wall)stoneWall(wall.from-22,wall.to+22,pavedAt(wall.from)+.9);
  // the far side: rails, posts
  RR.end(M.top-8);for(let s=M.upper+10;s<M.city-20;s+=8){const z=height(s);for(const e of [-1,1]){const w=pavedAt(s),o=at(s,e*(w+8));RR.step(s,e,ground(o[0],o[1])<z-3.2)}if(s%24===0)for(const e of [-1,1])guide(s,e*(pavedAt(s)+.9));if(s%240===0)K.put()}
  RR.end(M.city-20);K.put();
  // the lane: a ranch fence each side, the gate's board where it turns in
  for(let s=max(M.start+20,-1500);s<M.fc-30;s+=4){if(s%96===0)K.put();for(const e of [-1,1]){const x=e*8.2,p=at(s,x),q=at(s+4,x);p[2]=ground(p[0],p[1]);q[2]=ground(q[0],q[1]);
   if(s%8===0)K.post([p[0],p[1],p[2]-.3],[p[0],p[1],p[2]+1.2],.06,[.66,.62,.56],5);for(const z of [.55,.85,1.12])K.q([p[0],p[1],p[2]+z+.012],[q[0],q[1],q[2]+z+.012],[q[0],q[1],q[2]+z-.012],[p[0],p[1],p[2]+z-.012],[.3,.3,.3],16)}}
  K.put();
  {const s=M.fc-40,F=K.frame(s,-6.2),z=1.2;K.q(F(-1.6,0,z+.4),F(1.6,0,z+.4),F(1.6,0,z),F(-1.6,0,z),[1,1,1],6,rowUV(0));K.q(F(1.6,.04,z+.4),F(-1.6,.04,z+.4),F(-1.6,.04,z),F(1.6,.04,z),ASH,16);for(const u of [-1.2,1.2])K.post(F(u,.08,-.5),F(u,.08,z+.35),.05,ASH,6)}
 });
}

// ----- the top: the finish across the road, the parking on the left, the white dome on its rise beyond, the low wall and the view; the upper gate -----
const TOP={lot:[M.top+6,M.top+58],x:[-4.2,-26],dome:[M.top+40,-44,3.2],gate:M.upper};
const TZ=height(M.top+30);
function summit(){
 const {q,q4,post,box,tri,group}=K,Pt=(s,x,z)=>{const o=at(s,x);o[2]=TZ+z;return o},Gt=(s,x,z=0,t=0)=>K.frameAt(Pt(s,x,z),heading(s)+t);
 group({far:1600},()=>{
  // the finish: a white line across, and BLACKWELL in small letters at the side
  box(K.frame(M.top,0),-3.8,-.2,.004,3.8,.2,.014,[1.0,1.0,.96],5);
  // the parking: gravel, a kerb of stone, a low wall round the far edge looking out
  for(let s=TOP.lot[0];s<TOP.lot[1];s+=4){const t=min(s+4,TOP.lot[1]);q4(Pt(s,-3.5,.01),Pt(s,TOP.x[1],.01),Pt(t,TOP.x[1],.01),Pt(t,-3.5,.01),[-3.5,s-TOP.lot[0]],[TOP.x[1],s-TOP.lot[0]],[TOP.x[1],t-TOP.lot[0]],[-3.5,t-TOP.lot[0]],[0,0,1.2,1],36,[0,0,1])}   // w3-mountain: asphalt with its bays (k 36; was the estate road's dirt, k 26)
  for(let s=TOP.lot[0];s<TOP.lot[1];s+=2){if(abs(s+1-TOP.dome[0])<2.4)continue;const F=Gt(s+1,TOP.x[1]-.3);box(F,-.3,-1,-.2,.3,1,.62,[.86,.80,.70],8,.9)}   // w3-mountain: open where the steps go up to the dome (slopes.js summitGrounds)
  // the dome on its rise: a white drum, the dome, the slit closed, one window lit; steps up from the parking
  const [ds,dx,dz]=TOP.dome,O=Pt(ds,dx,dz),R=6.2,HD=4.6;
  for(let i=0;i<32;i++){const a=i/32*TAU,b=(i+1)/32*TAU,A=[O[0]+cos(a)*R,O[1]+sin(a)*R],B=[O[0]+cos(b)*R,O[1]+sin(b)*R];q([A[0],A[1],O[2]+HD],[B[0],B[1],O[2]+HD],[B[0],B[1],O[2]-1.5],[A[0],A[1],O[2]-1.5],[.92,.86,.76],34,[0,0,1,1],[cos((a+b)/2),sin((a+b)/2),0]);   // w3-mountain: stucco (k 34), the dome painted plates (k 35)
   for(let j=0;j<8;j++){const u=j/8*PI/2,v=(j+1)/8*PI/2,r0=R*cos(u),r1=R*cos(v),z0=O[2]+HD+R*.92*sin(u),z1=O[2]+HD+R*.92*sin(v),N0=[cos(a)*cos(u),sin(a)*cos(u),sin(u)],N1=[cos(b)*cos(u),sin(b)*cos(u),sin(u)];
    const slit=abs(wrap0((a+b)/2-(heading(M.top)-PI*.25)))<.09;q4([O[0]+cos(a)*r0,O[1]+sin(a)*r0,z0],[O[0]+cos(b)*r0,O[1]+sin(b)*r0,z0],[O[0]+cos(b)*r1,O[1]+sin(b)*r1,z1],[O[0]+cos(a)*r1,O[1]+sin(a)*r1,z1],[0,0],[1,0],[1,1],[0,1],slit?[.10,.10,.11]:[.88,.86,.81],slit?16:35,[N0,N1,N1,N0])}}
  // the window: facing the parking, lit
  {const a=atan2(at(TOP.lot[0]+20,-8)[1]-O[1],at(TOP.lot[0]+20,-8)[0]-O[0]),c=[O[0]+cos(a)*(R+.02),O[1]+sin(a)*(R+.02)],t=[-sin(a),cos(a)];
   {const W_=(u,z,o=0)=>[c[0]+t[0]*u+cos(a)*o,c[1]+t[1]*u+sin(a)*o,O[2]+z],G_=[1.5,1.0,.55];q(W_(-.5,2.4),W_(.5,2.4),W_(.5,1.2),W_(-.5,1.2),G_,32,[0,0,0,0],[cos(a),sin(a),0]);   // w3-mountain: an arched window in a frame (was a red square)
    for(let j=0;j<6;j++){const t0=j/6*PI,t1=(j+1)/6*PI;tri(W_(0,2.4),W_(cos(t0)*.5,2.4+sin(t0)*.5),W_(cos(t1)*.5,2.4+sin(t1)*.5),[0,0],[1,0],[1,1],G_,32,[cos(a),sin(a),0])}
    for(const d of [-1,1])post(W_(d*.6,1.05,.1),W_(d*.6,2.4,.1),.08,[.98,.94,.86],4,.08,34);for(let j=0;j<6;j++){const t0=j/6*PI,t1=(j+1)/6*PI;post(W_(cos(t0)*.6,2.4+sin(t0)*.6,.1),W_(cos(t1)*.6,2.4+sin(t1)*.6,.1),.08,[.98,.94,.86],4,.08,34)}post(W_(-.75,1.05,.14),W_(.75,1.05,.14),.07,[.98,.94,.86],4,.07,34)}
   const d=[O[0]+cos(a+.5)*(R+.02),O[1]+sin(a+.5)*(R+.02)],t2=[-sin(a+.5),cos(a+.5)];q([d[0]-t2[0]*.6,d[1]-t2[1]*.6,O[2]+2.2],[d[0]+t2[0]*.6,d[1]+t2[1]*.6,O[2]+2.2],[d[0]+t2[0]*.6,d[1]+t2[1]*.6,O[2]-1.4],[d[0]-t2[0]*.6,d[1]-t2[1]*.6,O[2]-1.4],[.30,.32,.34],11,[0,0,1,1],[cos(a+.5),sin(a+.5),0])}
  // a terrace round it, a rail; steps
  for(let i=0;i<40;i++){const a=i/40*TAU,b=(i+1)/40*TAU;q4([O[0]+cos(a)*R,O[1]+sin(a)*R,O[2]-1.48],[O[0]+cos(b)*R,O[1]+sin(b)*R,O[2]-1.48],[O[0]+cos(b)*(R+3),O[1]+sin(b)*(R+3),O[2]-1.48],[O[0]+cos(a)*(R+3),O[1]+sin(a)*(R+3),O[2]-1.48],[0,0],[1,0],[1,1],[0,1],[.80,.78,.74],8,[0,0,1]);
   post([O[0]+cos(a)*(R+3),O[1]+sin(a)*(R+3),O[2]-1.5],[O[0]+cos(a)*(R+3),O[1]+sin(a)*(R+3),O[2]-.5],.03,IRON,4);post([O[0]+cos(a)*(R+3),O[1]+sin(a)*(R+3),O[2]-.5],[O[0]+cos(b)*(R+3),O[1]+sin(b)*(R+3),O[2]-.5],.025,IRON,4)}
  LEVEL.push([O[0],O[1],R+4,O[2]-1.5,18]);CLEAR.push([O[0],O[1],R+12]);
  const lc=Pt((TOP.lot[0]+TOP.lot[1])/2,(TOP.x[0]+TOP.x[1])/2,0);LEVEL.push([lc[0],lc[1],22,TZ-.02,14]);CLEAR.push([lc[0],lc[1],34]);
  for(let s=TOP.lot[0]-2;s<=TOP.lot[1]+2;s+=5){const c=Pt(s,(TOP.x[0]+TOP.x[1])/2,0);LEVEL.push([c[0],c[1],13.5,TZ-.06,7])}   // w3-mountain: the whole rectangle level just under the asphalt (the one circle left its ends and corners standing through it, a sawtooth edge)
  for(const s of [TOP.lot[0]+.15,TOP.lot[1]-.15])for(let x=-4.2;x>TOP.x[1]-.4;x-=2.2){const F=Gt(s,x-1.1);box(F,-1.1,-.15,-.25,1.1,.15,.14,[.80,.78,.72],8,.9)}   // kerbs across both ends
  // the upper gate: stone piers, the iron gate standing open against the hedge, a lamp on each pier
  for(const e of [-1,1]){const F=K.frame(TOP.gate,e*4.6);box(F,-.4,-.4,0,.4,.4,2.4,[.88,.82,.72],8,.9);box(F,-.5,-.5,2.4,.5,.5,2.55,[.80,.75,.66],8,.9);
   box(F,-.12,-.12,2.55,.12,.12,2.95,[.12,.12,.12],16);q(...[[-.09,2.92],[.09,2.92],[.09,2.62],[-.09,2.62]].map(([u,z])=>F(u,-.13,z)),[1.9,1.5,.9,1],32,[0,0,0,0]);
   const Gf=K.frameAt(add(at(TOP.gate,e*4.2),[0,0,0]),heading(TOP.gate)+e*1.35);for(let u=0;u<3.6;u+=.14)post(Gf(0,u,0),Gf(0,u,2.0),.012,IRON,4);for(const z of [.2,1.0,1.95])post(Gf(0,0,z),Gf(0,3.6,z),.025,IRON,4)}
 })}
const wrap0=a=>atan2(sin(a),cos(a));

// ----- fix-sunday (the atlas): Ascension Head and Ascension Bridge. The old state road comes down the headland to the bridge's north end: kerbs,
// a stone parapet on the strait side, sodium lamps, the green board over the road; then the bridge itself across the strait to Port Aurelia
// (international orange, two Art Deco towers, the main cables and their lamps), the city lit on the far shore (land.js far) -----
const LAMPS=[];
function street(){
 // the last straight down, where the view opens over the strait: no trees close in front of it
 for(let s=HAND_S-120;s<HAND_S+300;s+=15)CLEAR.push([...at(s,0).slice(0,2),30]);
 const {q,q4,post,box,group}=K,STONE=[.80,.76,.68];
 group({far:1400},()=>{
  for(let s=M.city-20;s<CAPHEAD.p-4;s+=4){   // w3-head: to the old bore's portal (was roadEnd)
   const t=s+4,w=pavedAt(s),w2=pavedAt(t);for(const e of [-1,1]){
   K.q4(at(s,e*w,.14),at(t,e*w2,.14),at(t,e*(w2+1.8),.14),at(s,e*(w+1.8),.14),[0,0],[1,0],[1,1],[0,1],[.72,.70,.66],5,[0,0,1]);
   K.q(at(s,e*w,.14),at(t,e*w2,.14),at(t,e*w2,-.02),at(s,e*w,-.02),[.75,.74,.72],5);
   // the parapet: dressed stone, waist high, with a coping
   K.q(at(s,e*(w+1.8),.9),at(t,e*(w2+1.8),.9),at(t,e*(w2+1.8),-.4),at(s,e*(w+1.8),-.4),STONE,8,[s/1.6,.9/1.6,t/1.6,-.4/1.6]);
   K.q(at(s,e*(w+2.25),.9),at(t,e*(w2+2.25),.9),at(t,e*(w2+2.25),-1.2),at(s,e*(w+2.25),-1.2),STONE,8,[s/1.6,.9/1.6,t/1.6,-1.2/1.6]);
   K.q(at(s,e*(w+1.7),1.0),at(t,e*(w2+1.7),1.0),at(t,e*(w2+2.35),1.0),at(s,e*(w+2.35),1.0),mul(STONE,1.08),8)}if(s%48===0)K.put()}
  // lamps every thirty metres, both sides, staggered: cobra heads, sodium
  for(let s=M.city;s<CAPHEAD.p-24;s+=30)for(const e of [-1,1]){const ss=s+(e>0?15:0),F=K.frame(ss,e*(pavedAt(ss)+.6)),top=F(0,0,7.2);post(F(0,0,0),top,.08,[.30,.31,.32],6,.06);post(top,F(-e*1.6,0,7.5),.05,[.30,.31,.32],5);
   const L=F(-e*1.6,0,7.4);box(K.frameAt(L,heading(ss)),-.22,-.38,-.12,.22,.38,.06,[.28,.29,.30],16);q(add(L,[-.2,0,-.14]),add(L,[.2,0,-.14]),add(L,[.2,0,-.30]),add(L,[-.2,0,-.30]),[1.9,1.25,.6,1],32,[0,0,0,0],[0,0,-1]);
   q(add(L,[0,-.2,-.14]),add(L,[0,.2,-.14]),add(L,[0,.2,-.30]),add(L,[0,-.2,-.30]),[1.9,1.25,.6,1],32,[0,0,0,0],[0,0,-1]);LAMPS.push({s:ss,p:add(L,[0,0,-.25])})}
  K.put();
  // the green board over the road: ASCENSION BRIDGE, PORT AURELIA (signs picture row 1, redrawn in build.js)
  {const s=CAPHEAD.p-70,w=pavedAt(s)+1.2;   // w3-head: before the portal (was M.end-140)
   for(const e of [-1,1])post(at(s,e*w,0),at(s,e*w,6.6),.14,[.34,.35,.36],8,.12);post(at(s,-w,6.3),at(s,w,6.3),.09,[.34,.35,.36],6);
   const F=K.frame(s,0);q(F(-4.2,-.1,7.9),F(4.2,-.1,7.9),F(4.2,-.1,6.5),F(-4.2,-.1,6.5),[1,1,1],6,rowUV(1));q(F(4.2,.0,7.9),F(-4.2,.0,7.9),F(-4.2,.0,6.5),F(4.2,.0,6.5),[.30,.31,.32],16)}
  K.put()});
 const c=at((M.city+M.end)/2,0);for(let s=M.city;s<CAPHEAD.p;s+=40){const p=at(s,0);LEVEL.push([p[0],p[1],18,p[2]-.3,8])}
 headBuild()}   // w3-head: the shared Ascension Head and bridge (head.js), in place of this page's own bridge()
// Ascension Bridge, in this page's frame: the road's line goes on straight from the head (STRAIT, land.js) across the water
function bridge(){
 const {e,A,B}=STRAIT,{q,post,box}=K,OR=[.62,.20,.09],ORD=[.36,.12,.06],CON=[.55,.54,.52];
 const z0=height(roadEnd-2),deckZ=u=>u<2150?z0+4*sin(PI*clamp((u-420)/1300)):mix(z0,28,sm(2150,2550,u)),W=(u,v,z)=>[e[0]+A[0]*u+B[0]*v,e[1]+A[1]*u+B[1]*v,z];
 const F=(u,v,z)=>W(u,v,deckZ(u)+z),FR=(u)=>K.frameAt(W(u,0,deckZ(u)),atan2(A[0],A[1]));
 const U0=(roadEnd-2)-(M.end-20),T1=420,T2=1720,TOP=z0+150,CV=13.2;
 K.group({far:3e4,flat:1},()=>{
  // the deck: six lanes, its edges, the walkways, the railing; the truss under the main span
  for(let u=U0;u<2550;u+=10){const b=u+10;q(F(u,-13.5,0),F(b,-13.5,0),F(b,13.5,0),F(u,13.5,0),[.30,.30,.31],5,[0,0,1,1],[0,0,1]);
   for(const s_ of [-1,1]){q(F(u,s_*13.6,1.1),F(b,s_*13.6,1.1),F(b,s_*13.6,-8),F(u,s_*13.6,-8),u>T1-360&&u<T2+360?ORD:CON,19)}
   q(F(u,-13.6,-8),F(b,-13.6,-8),F(b,13.6,-8),F(u,13.6,-8),ORD,19);if(u%200===0)K.put()}
  for(let u=U0;u<2540;u+=9)for(const v of [-7,-3.5,3.5,7])q(F(u,v-.08,.02),F(u+4.5,v-.08,.02),F(u+4.5,v+.08,.02),F(u,v+.08,.02),[1.3,1.3,1.25],5);
  K.put();
  // the towers: two legs each, stepped in as they rise, portals between them, the Art Deco ribs on their faces
  for(const T of [T1,T2]){const zd=deckZ(T),Fr=FR(T);
   for(const s_ of [-1,1]){const L=(a,b,za,zb)=>box(Fr,s_*15-b,-a,za-zd,s_*15+b,a,zb-zd,OR,19);   // frameAt: across, along, upL(5.5,3.6,-12,zd+40);L(4.6,3.1,zd+40,zd+92);L(3.8,2.6,zd+92,zd+128);L(3.1,2.2,zd+128,TOP);
    for(const f of [-1,1])box(Fr,s_*15-s_*3.7,f*3.9-.35,0,s_*15-s_*3.4,f*3.9+.35,40,ORD,19);
    const tp=W(T,s_*15,TOP+1.5);q(add(tp,[-1,0,-1]),add(tp,[1,0,-1]),add(tp,[1,0,1]),add(tp,[-1,0,1]),[2.2,.12,.05,1],32,[0,0,0,0]);q(add(tp,[0,-1,-1]),add(tp,[0,1,-1]),add(tp,[0,1,1]),add(tp,[0,-1,1]),[2.2,.12,.05,1],32,[0,0,0,0])}
   for(const [za,zb] of [[-8,-2],[zd+38-zd,zd+46-zd],[90,98],[126,132],[TOP-zd-7,TOP-zd]])box(Fr,-15,-2.4,za,15,2.4,zb,OR,19);
   box(Fr,-24,-14,-zd-14,24,14,-zd+4,CON,16);K.put()}
  // the main cables, over the towers, down to the deck at mid-span; the suspenders; a lamp on the cable every forty metres
  const A0=-40,A1=2150,cz=u=>{if(u<=T1){const t=(u-A0)/(T1-A0);return mix(deckZ(A0)+4,TOP,t*t*.55+t*.45)}if(u>=T2){const t=(A1-u)/(A1-T2);return mix(deckZ(A1)+4,TOP,t*t*.55+t*.45)}const t=(u-(T1+T2)/2)/((T2-T1)/2);return deckZ(u)+7+(TOP-deckZ(u)-7)*t*t};
  for(const s_ of [-1,1]){for(let u=A0;u<A1;u+=20){const b=min(u+20,A1);post(W(u,s_*CV,cz(u)),W(b,s_*CV,cz(b)),.55,OR,6,.55,19)}
   for(let u=A0+15;u<A1-10;u+=15){if(abs(u-T1)<8||abs(u-T2)<8)continue;const h=cz(u)-deckZ(u);if(h>2)post(F(u,s_*CV,0),F(u,s_*CV,h),.07,OR,3,.07,19)}
   for(let u=A0+20;u<A1;u+=40){const p=W(u,s_*CV,cz(u)+.6);q(add(p,[-.5,0,-.5]),add(p,[.5,0,-.5]),add(p,[.5,0,.5]),add(p,[-.5,0,.5]),[1.9,1.5,1.0,1],32,[0,0,0,0])}
   for(const a of [A0,A1])box(FR(a),s_*CV-5,-10,-6,s_*CV+5,10,6,CON,16)}
  K.put();
  // the deck's lamps, every fifty metres both sides
  for(let u=U0+10;u<2540;u+=50)for(const s_ of [-1,1]){const uu=u+(s_>0?25:0),p=F(uu,s_*12.6,0),tp=add(p,[0,0,7.5]);post(p,tp,.09,OR,5,.07,19);
   const L=F(uu,s_*11.2,7.4);q(add(L,[-.3,0,-.15]),add(L,[.3,0,-.15]),add(L,[.3,0,-.35]),add(L,[-.3,0,-.35]),[1.9,1.3,.65,1],32,[0,0,0,0]);q(add(L,[0,-.3,-.15]),add(L,[0,.3,-.15]),add(L,[0,.3,-.35]),add(L,[0,-.3,-.35]),[1.9,1.3,.65,1],32,[0,0,0,0])}
  K.put()})}
