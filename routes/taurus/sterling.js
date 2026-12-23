// ---------- TAURUS: Sterling Vineyard as an estate (w4-vineyard, 23 Dec). The house, the entrance at the county road, the party at the long table and its cake,
// the creek at the dip with its willows and the little bridge, Hank's old farmstead (farmhouse and porch, a red barn, the water tower), and the verges:
// wild fennel and dry mustard, stone walls, mailboxes and farm gates. Every name here starts with st so it cannot clash with the pages that load it.
// Placed from Taurus's own line and from hsh() or its own stream of rnd() (the page's seed is put back after), so nothing else on the page moves.
// Only surfaces both valley kits have (k 5, 6, 7, 8, 11, 12, 13, 16, 19, 23, 26, 27, 28, 29), so Sagittarius can draw the shared pieces too.
const ST={
 house:{c:[-101,-21],a:PI/2},              // the Sterling house: its front (porch, loggia) faces east over the forecourt to the yard
 court:[-79,-21,8.5],                      // the forecourt: gravel round a fountain, olives round it
 creek:2165,                               // the lap crosses the creek at the dip on a timber bridge
 farm:{s:1015,e:-1,d:48},                  // Hank's farmstead outside the lap on the east side, before his tractor
 cake:[-30.0,19.2],                        // Coralie's lemon cake comes out to the table while they race (Sagittarius has it there after)
 glow:[.62,.47,.30],lamp:[.95,.74,.44],LAV:[.62,.56,.84],BOX:[.30,.42,.24],OLIVE:[.70,.80,.66],CREAM:[.98,.93,.82],SLATE:[.50,.48,.46],GREEN:[.24,.34,.26]
};
const stF=(x,y,a,dz=0)=>K.frameAt([x,y,ground(x,y)+dz],a);
// a box with a cap: piers, chimneys
function stPier(F,u,v,w,z0,z1,c,cap=.12,k=29){K.box(F,u-w,v-w,z0,u+w,v+w,z1,c,k,1.1);K.box(F,u-w-.09,v-w-.09,z1,u+w+.09,v+w+.09,z1+cap,mulc(c,1.08),k,1.1)}
// a window: glass, a warm light inside, a pale frame, shutters folded back. F's front face is at v = f (facing +v), centred at u, sill at z
function stWin(F,u,f,z,w,h,shut=ST.GREEN,lit=true,frame=ST.CREAM){const {q,box}=K;
 q(F(u-w/2,f+.01,z+h),F(u+w/2,f+.01,z+h),F(u+w/2,f+.01,z),F(u-w/2,f+.01,z),[.26,.30,.34],7);
 if(lit)q(F(u-w*.42,f+.005,z+h*.9),F(u+w*.42,f+.005,z+h*.9),F(u+w*.42,f+.005,z+h*.12),F(u-w*.42,f+.005,z+h*.12),ST.glow,19);
 box(F,u-w/2-.09,f,z-.12,u+w/2+.09,f+.12,z,mulc(frame,.95),5);box(F,u-w/2-.07,f,z+h,u+w/2+.07,f+.07,z+h+.1,frame,5);
 for(const e of [-1,1])box(F,u+e*w/2-.05,f,z,u+e*w/2+.05,f+.06,z+h,frame,5);box(F,u-.025,f,z,u+.025,f+.05,z+h,frame,5);box(F,u-w/2,f,z+h*.5-.02,u+w/2,f+.05,z+h*.5+.02,frame,5);
 if(shut)for(const e of [-1,1]){const a=u+e*(w/2+.08),b=a+e*w*.5;q(F(min(a,b),f+.07,z+h),F(max(a,b),f+.07,z+h),F(max(a,b),f+.07,z),F(min(a,b),f+.07,z),shut,13,[0,0,w*.5/.16,h/.16])}}
// a hipped roof over a rectangle u0..u1, v0..v1 at eave height z, rising to ridge height zr; o overhang; k12 shingles
function stHip(F,u0,u1,v0,v1,z,zr,o,c,k=12){const {q,tri}=K,cu=(u0+u1)/2,hw=(v1-v0)/2,r0=u0+hw,r1=u1-hw,R0=[min(r0,cu),(v0+v1)/2,zr],R1=[max(r1,cu),(v0+v1)/2,zr];
 const A=F(u0-o,v0-o,z-o*.45),B=F(u1+o,v0-o,z-o*.45),C=F(u1+o,v1+o,z-o*.45),D=F(u0-o,v1+o,z-o*.45),P0=F(...R0),P1=F(...R1),uv=s=>[0,0,s/1.4,hw/1.4];
 q(B,A,P0,P1,c,k,uv(u1-u0));q(D,C,P1,P0,c,k,uv(u1-u0));tri(A,D,P0,[0,0],[hw/1.4,0],[hw/2.8,hw/1.4],c,k);tri(C,B,P1,[0,0],[hw/1.4,0],[hw/2.8,hw/1.4],c,k);
 for(const [a,b] of [[A,B],[B,C],[C,D],[D,A]])q(a,b,add(b,[0,0,-.25]),add(a,[0,0,-.25]),mulc(c,.6),11);
 K.post(P0,P1,.09,mulc(c,.8),6,.09,k)}
// an olive: a short grey trunk twisting into two or three limbs, a loose silver-green crown of clumps (the oak-leaf picture, tinted silver)
function stOlive(x,y,z,s=1){const {post}=K,B=[.46,.44,.40],n=2+floor(hsh(x,y)*2.9),C=[x,y,z+2.1*s];post([x,y,z-.3],[x+.15*s,y-.1*s,z+1.1*s],.20*s,B,7,.15*s,3);
 for(let i=0;i<n;i++){const a=i/n*TAU+hsh(i,x)*2,e=[x+cos(a)*1.3*s,y+sin(a)*1.3*s,z+(2.2+.6*hsh(y,i))*s];post([x+.15*s,y-.1*s,z+1.05*s],e,.12*s,B,6,.06*s,3)}
 const m=16;for(let i=0;i<m;i++){let u,v,w;do{u=hsh(i,x*.7)*2-1;v=hsh(y*.3,i)*2-1;w=hsh(i+9,x+y)*2-1}while(u*u+v*v+w*w>1&&(u*=.7,v*=.7,w*=.7));
  const o=[C[0]+u*1.9*s,C[1]+v*1.9*s,C[2]+w*1.0*s+.2*s],sz=s*(1.2+.6*hsh(i,y)),Nn=unit([u,v,w+.4]),t=[...mulc(ST.OLIVE,.85+.3*hsh(x,i)),clamp(.35+.5*hypot(u,v,w)+.2*w)];leafCard(o,hsh(i,i+x)*PI,sz,sz*.8,(hsh(i,3)-.5)*.6,OAKC[i&1],t,Nn)}}
// lavender: a mound of grey-green with purple spikes; box: a clipped dark green ball or a length of hedge
function stLav(x,y,z,r=.45){const sk=seed;seed=floor(hsh(x,y)*1e6);shrub(x,y,z-.05,r,[.55,.62,.50],2,6);for(let i=0;i<7;i++){const a=i*.9+x,d=r*.5*hsh(i,y);card(x+cos(a)*d,y+sin(a)*d,z+r*.45,r*.55,r*.22,mulc(ST.LAV,.9+.3*hsh(i,x)),FL(3,1),a)}seed=sk}
function stBox(x,y,z,r=.5){const sk=seed;seed=floor(hsh(y,x)*1e6);shrub(x,y,z-.08,r,ST.BOX,2,9);seed=sk}
function stRose(x,y,z){const sk=seed;seed=floor(hsh(x+1,y)*1e6);shrub(x,y,z-.05,.42,EST.rose,2,7);seed=sk;for(let j=0;j<5;j++){const a=j*1.3+x;card(x+cos(a)*.22,y+sin(a)*.22,z+.35+.25*hsh(j,x),.22,.16,j%2?[1.9,.30,.36]:[1.8,.62,.66],FL(1,1),a)}}
// a dry-stone wall along world points (Taurus's sandstone, k 29), h high
function stWall(pts,h=1.0,c=mulc(SANDST,.78)){for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],l=hypot(b[0]-a[0],b[1]-a[1]);if(l<.05)continue;const n=max(1,round(l/1.1));
 for(let j=0;j<n;j++){const t0=j/n,t1=(j+1)/n,p=[mix(a[0],b[0],t0),mix(a[1],b[1],t0)],q_=[mix(a[0],b[0],t1),mix(a[1],b[1],t1)],z0=ground(p[0],p[1]),z1=ground(q_[0],q_[1]),hh=h*(.9+.2*hsh(p[0],p[1])),nx=-(b[1]-a[1])/l*.32,ny=(b[0]-a[0])/l*.32;
  K.q4([p[0]+nx,p[1]+ny,z0+hh],[q_[0]+nx,q_[1]+ny,z1+hh],[q_[0]+nx*1.2,q_[1]+ny*1.2,z1-.3],[p[0]+nx*1.2,p[1]+ny*1.2,z0-.3],[0,hh/1.1],[l/n/1.1,hh/1.1],[l/n/1.1,0],[0,0],c,29);
  K.q4([q_[0]-nx,q_[1]-ny,z1+hh],[p[0]-nx,p[1]-ny,z0+hh],[p[0]-nx*1.2,p[1]-ny*1.2,z0-.3],[q_[0]-nx*1.2,q_[1]-ny*1.2,z1-.3],[0,hh/1.1],[l/n/1.1,hh/1.1],[l/n/1.1,0],[0,0],c,29);
  K.q4([p[0]-nx,p[1]-ny,z0+hh],[q_[0]-nx,q_[1]-ny,z1+hh],[q_[0]+nx,q_[1]+ny,z1+hh],[p[0]+nx,p[1]+ny,z0+hh],[0,0],[l/n/1.1,0],[l/n/1.1,.6],[0,.6],mulc(c,1.1),29)}}}
// gravel (k 26 with co.r = 1: the yard's crushed stone) as a disc or a strip of quads following the ground
function stGravel(cx,cy,R,n=28,weeds=.6){for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,P_=(t,r)=>{const x=cx+cos(t)*r,y=cy+sin(t)*r;return [x,y,ground(x,y)+.035]},C=(r)=>[1,r>R*.8?weeds:.1,.1,1];
 for(const [r0,r1] of [[0,R*.55],[R*.55,R]])K.q4(P_(a,r0),P_(b,r0),P_(b,r1),P_(a,r1),[cx+cos(a)*r0,cy+sin(a)*r0],[cx+cos(b)*r0,cy+sin(b)*r0],[cx+cos(b)*r1,cy+sin(b)*r1],[cx+cos(a)*r1,cy+sin(a)*r1],[C(r0),C(r0),C(r1),C(r1)],26,[0,0,1])}}
function stPath(pts,w){for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],l=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,round(l/3));const nx=-(b[1]-a[1])/l*w/2,ny=(b[0]-a[0])/l*w/2;
 for(let j=0;j<n;j++){const p=[mix(a[0],b[0],j/n),mix(a[1],b[1],j/n)],q_=[mix(a[0],b[0],(j+1)/n),mix(a[1],b[1],(j+1)/n)],Z=(x,y)=>[x,y,ground(x,y)+.035],c=[1,.55,.1,1],c2=[1,.1,.1,1];
  K.q4(Z(p[0]+nx,p[1]+ny),Z(q_[0]+nx,q_[1]+ny),Z(q_[0]-nx,q_[1]-ny),Z(p[0]-nx,p[1]-ny),[p[0]+nx,p[1]+ny],[q_[0]+nx,q_[1]+ny],[q_[0]-nx,q_[1]-ny],[p[0]-nx,p[1]-ny],[c,c,c2,c2],26,[0,0,1])}}}

// ===== the house =====
// Two storeys: the ground floor of the same sandstone as the winery, the upper of cream-painted boards under a hipped roof of weathered shingles, two stone chimneys;
// a deep loggia across the front on stone arches, a balcony over it; a lower wing to the south with a pergola terrace under an old vine; warm lights inside;
// the forecourt of gravel round a fountain, olives round it, lavender and box along the front, roses at the corners
function stHouse(){const [cx,cy]=ST.house.c,z=ground(cx,cy)+.15,F=K.frameAt([cx,cy,z],ST.house.a),{box,q,post,tri}=K,S=mulc(SANDST,.92),SD=mulc(SANDST,.78),BOARD=ST.CREAM,ROOF=[.50,.44,.40];
 K.group({far:1600},()=>{
  // plinth and terrace: stone down into the ground, so the house sits on its land wherever it falls away
  box(F,-11.4,-7,-1.6,11.4,10.2,.55,SD,29,1.4,mulc(SANDST,.95),29);
  // the main block: stone below, boards above
  box(F,-10,-6,.55,10,6,3.9,S,29,2.2);box(F,-10.08,-6.08,3.9,10.08,6.08,4.12,mulc(SANDST,1.05),29,1.2);
  box(F,-10,-6,4.12,10,6,7.1,BOARD,13,1);
  stHip(F,-10,10,-6,6,7.1,10.6,.9,ROOF);
  // chimneys of stone, through the roof at each end
  for(const u of [-7.6,7.6])stPier(F,u,-2.2,.62,6.5,12.0,S,.18);
  // the front: the loggia, five stone arches carrying the balcony
  const fv=6;for(let i=0;i<6;i++){const u=-9+i*3.6;stPier(F,u,fv+3.3,.32,.55,3.3,mulc(SANDST,1.02),.1)}
  for(let i=0;i<5;i++){const u0=-9+i*3.6+.32,u1=u0+3.6-.64,uc=(u0+u1)/2,r=(u1-u0)/2,n=8;for(let j=0;j<n;j++){const a=j/n*PI,b=(j+1)/n*PI;
   q(F(uc+cos(a)*r,fv+3.64,2.3+sin(a)*r*.9),F(uc+cos(b)*r,fv+3.64,2.3+sin(b)*r*.9),F(uc+cos(b)*(r+.2),fv+3.64,3.55),F(uc+cos(a)*(r+.2),fv+3.64,3.55),mulc(SANDST,1.04),29,[j*.4,0,j*.4+.4,.5])}}
  box(F,-9.4,fv,3.3,9.4,fv+3.65,3.9,mulc(SANDST,1.02),29,1.4);
  // the loggia's ceiling, dark timber, and its floor of terracotta tiles
  q(F(-9.4,fv+3.6,3.28),F(9.4,fv+3.6,3.28),F(9.4,fv,3.28),F(-9.4,fv,3.28),[.42,.30,.22],11,[0,0,18.8/1.2,3.6/1.2]);
  q(F(-9.4,fv,.57),F(9.4,fv,.57),F(9.4,fv+3.6,.57),F(-9.4,fv+3.6,.57),mulc(TILE,.62),12,[0,0,18.8/.5,3.6/.5]);
  // the balcony's iron rail over the arches
  for(let u=-9.3;u<=9.31;u+=.31)post(F(u,fv+3.5,3.9),F(u,fv+3.5,4.85),.014,IRON,4);box(F,-9.4,fv+3.45,4.82,9.4,fv+3.55,4.9,IRON,16);
  // steps down to the forecourt
  for(let i=0;i<4;i++)box(F,-2.2-i*.3,fv+3.65+i*.38,.55-.15*(i+1)-.15,2.2+i*.3,fv+4.05+i*.38,.55-.15*(i+1),mulc(SANDST,1.0),29,1.2);
  // the front door: a pair of dark oak leaves under a fanlight, lamps either side
  q(F(-.85,fv+.02,3.0),F(.85,fv+.02,3.0),F(.85,fv+.02,.55),F(-.85,fv+.02,.55),[.36,.22,.14],11,[0,0,1.7/.4,2.45/.4]);box(F,-.04,fv,.55,.04,fv+.05,3.0,[.18,.12,.08],11);
  q(F(-.85,fv+.015,3.55),F(.85,fv+.015,3.55),F(.85,fv+.015,3.02),F(-.85,fv+.015,3.02),ST.glow,19);
  for(const e of [-1,1]){box(F,e*1.4-.12,fv,2.2,e*1.4+.12,fv+.3,2.75,IRON,16);q(F(e*1.4-.1,fv+.305,2.7),F(e*1.4+.1,fv+.305,2.7),F(e*1.4+.1,fv+.305,2.28),F(e*1.4-.1,fv+.305,2.28),ST.lamp,19)}
  // windows: tall ones below behind the loggia, shuttered ones above; the sides and the back the same
  for(const u of [-7.2,-3.6,3.6,7.2])stWin(F,u,fv,1.05,1.3,2.2,null);
  for(const u of [-7.2,-3.6,0,3.6,7.2]){stWin(F,u,fv,4.75,1.1,1.7);box(F,u-.75,fv,4.65,u+.75,fv+.3,4.72,BOARD,5)}
  for(const u of [-6,-2,2,6]){stWin(K.frameAt(F(0,-6,0),ST.house.a+PI),-u,0,1.2,1.1,1.9,ST.GREEN,true,ST.CREAM);stWin(K.frameAt(F(0,-6,0),ST.house.a+PI),-u,0,4.75,1.0,1.6)}
  for(const e of [-1,1]){const G2=K.frameAt(F(e*10,0,0),ST.house.a+e*PI/2);for(const v of [-3,0,3]){stWin(G2,v,0,4.75,1.0,1.6);if(v)stWin(G2,v,0,1.2,1.1,1.9)}}
  // a pale band of trim under the eaves, and the corner boards
  box(F,-10.05,-6.05,6.85,10.05,6.05,7.1,mulc(BOARD,1.05),5);for(const [u,v] of [[-10,-6],[10,-6],[10,6],[-10,6]])box(F,u-.1,v-.1,4.12,u+.1,v+.1,7.1,mulc(BOARD,1.05),5);
  // the south wing: one storey of stone, a low hipped roof; the pergola terrace in front of it with an old vine over it and a table and chairs under it
  box(F,-17.5,-4.5,.55,-10,4.5,3.6,S,29,2.2);stHip(F,-17.5,-10,-4.5,4.5,3.6,5.6,.7,ROOF);
  for(const u of [-16,-13])stWin(F,u,4.5,1.2,1.1,1.9);stWin(K.frameAt(F(-17.5,0,0),ST.house.a-PI/2),0,0,1.2,1.1,1.9);
  for(const u of [-17.2,-14.2,-11.2])for(const v of [5,10])stPier(F,u,v,.18,.55,2.9,mulc(SANDST,1.04),.08);
  for(const v of [5,10])box(F,-17.6,v-.1,2.95,-10.6,v+.1,3.2,[.40,.30,.22],11);for(let u=-17.4;u<-10.7;u+=.62)box(F,u-.05,4.6,3.2,u+.05,10.4,3.34,[.44,.33,.24],11);
  {const c=leafCol(cx-8,cy+14);for(let u=-17.3;u<-10.8;u+=1.3){q(F(u,4.4,3.42),F(u+1.25,4.4,3.42),F(u+1.25,10.6,3.48),F(u,10.6,3.48),[c,c,c,c],27,[0,.86,6.2,.70]);}
   post(F(-10.8,5,.55),F(-11.1,5.2,3.2),.09,[.40,.33,.26],5,.06,3)}
  q(F(-17.4,4.5,.57),F(-10.6,4.5,.57),F(-10.6,10.5,.57),F(-17.4,10.5,.57),mulc(TILE,.62),12,[0,0,6.8/.5,6/.5]);
  {const T=K.frameAt(F(-14,7.6,.55),ST.house.a);box(T,-.6,-1.3,.72,.6,1.3,.78,[.52,.40,.30],11);for(const u of [-.5,.5])for(const v of [-1.2,1.2])post(T(u,v,0),T(u,v,.72),.03,IRON,4);
   for(const v of [-.8,0,.8])for(const e of [-1,1])box(K.frameAt(T(e*1.0,v,0),ST.house.a+e*PI/2),-.2,-.2,.44,.2,.2,.48,IRON,16)}
  K.put()});
 // the forecourt: gravel round a stone fountain, a path to the gap in the yard's wall; olives, lavender, box, roses
 K.group({far:900},()=>{const [fx,fy,R]=ST.court,zf=ground(fx,fy);stGravel(fx,fy,R);stPath([[fx+R-1,fy],[-60,-21]],3.2);stPath([[cx+9.5,cy],[fx-R+1,fy]],3.4);
  const B=K.frameAt([fx,fy,zf],0),{post}=K;post(B(0,0,-.2),B(0,0,.55),1.7,mulc(SANDST,.95),20,1.75,29);post(B(0,0,.55),B(0,0,.62),1.82,mulc(SANDST,1.05),20,1.82,29);
  K.q4(B(-1.55,-1.55,.5),B(1.55,-1.55,.5),B(1.55,1.55,.5),B(-1.55,1.55,.5),[0,0],[0,0],[0,0],[0,0],[.12,.16,.17],7,[0,0,1]);
  post(B(0,0,.5),B(0,0,1.5),.18,mulc(SANDST,1.0),10,.14,29);post(B(0,0,1.5),B(0,0,1.62),.55,mulc(SANDST,1.0),12,.5,29);post(B(0,0,1.62),B(0,0,2.1),.08,mulc(SANDST,1.0),8,.12,29);
  for(let i=0;i<5;i++){const a=i/5*TAU+.3,x=fx+cos(a)*(R+2.6),y=fy+sin(a)*(R+2.6);if(abs(sin(a))<.35)continue;stOlive(x,y,ground(x,y),1.05+.2*hsh(i,2))}
  const F=K.frameAt([cx,cy,ground(cx,cy)],ST.house.a);
  for(let u=-9;u<=9;u+=.9){if(abs(u)<2.8)continue;const p=F(u,10.8,0);stLav(p[0],p[1],ground(p[0],p[1]),.42)}
  for(let u=-10;u<=10;u+=1.4){const p=F(u,-7.6,0);stBox(p[0],p[1],ground(p[0],p[1]),.55)}
  for(const [u,v] of [[-11.6,9.6],[11.6,9.6],[-11.6,-6.6],[11.6,-6.6],[-18.6,11],[-18.6,4]]){const p=F(u,v,0);stRose(p[0],p[1],ground(p[0],p[1]))}
  // a big old olive at the south-east corner and two at the back; a stone bench under the first
  for(const [u,v,s] of [[-20,13,1.45],[8,-11,1.25],[-6,-12,1.2]]){const p=F(u,v,0);stOlive(p[0],p[1],ground(p[0],p[1]),s)}
  {const p=F(-20,10.5,0),T=K.frameAt([p[0],p[1],ground(p[0],p[1])],ST.house.a);K.box(T,-1,-.22,.38,1,.22,.48,mulc(SANDST,1.05),29,1);for(const u of [-.8,.8])K.box(T,u-.15,-.18,0,u+.15,.18,.38,SANDST,29,1)}
  // the gap in the yard's west wall where the path comes through: two piers with stone balls
  {const W=K.frameAt([-60,-21,ground(-60,-21)],0);for(const v of [-2.3,2.3]){stPier(W,0,v,.42,-.3,1.65,SANDST,.12);post(W(0,v,1.77),W(0,v,2.15),.2,mulc(SANDST,1.05),10,.05,29)}}
  K.put()});
 CLEAR.push([cx,cy,24],[ST.court[0],ST.court[1],13],[-70,-21,6])}

// ===== the entrance at the county road =====
// Taller stone piers round the old ones, each with an iron lantern; an iron arch between them carrying the carved board; curved wing walls out to the county road
// with a stone plaque, lavender and roses at their feet; an olive each side. A second farm gate and mailboxes along the county road.
function stEntrance(){const s=A.gate+22,{box,post,q}=K;
 K.group({far:1400},()=>{
  for(const e of [-1,1]){const F=K.frame(s,e*6.4);box(F,-.7,-.7,-.4,.7,.7,3.35,STONE,8,1.2);box(F,-.82,-.82,3.35,.82,.82,3.6,mulc(STONE,1.06),8,1.2);box(F,-.6,-.6,3.6,.6,.6,3.72,mulc(STONE,1.0),8,1.2);
   // the lantern: an iron cage, warm glass
   box(F,-.22,-.22,3.72,.22,.22,3.8,IRON,16);for(const [u,v] of [[-.2,-.2],[.2,-.2],[.2,.2],[-.2,.2]])post(F(u,v,3.8),F(u,v,4.35),.018,IRON,4);
   for(const [a,b] of [[[-.19,-.2],[.19,-.2]],[[.2,-.19],[.2,.19]],[[.19,.2],[-.19,.2]],[[-.2,.19],[-.2,-.19]]])q(F(a[0],a[1],4.3),F(b[0],b[1],4.3),F(b[0],b[1],3.85),F(a[0],a[1],3.85),ST.lamp,19);
   {const t=[F(-.3,-.3,4.35),F(.3,-.3,4.35),F(.3,.3,4.35),F(-.3,.3,4.35)],tp=F(0,0,4.7);for(let i=0;i<4;i++)K.tri(t[i],t[(i+1)%4],tp,[0,0],[1,0],[.5,1],IRON,16)}
   // the wing wall, curving out to meet the county road, and a pier at its end
   const pts=[];for(let i=0;i<=8;i++){const t=i/8,p=at(s-t*16,e*(7.1+t*t*9));pts.push([p[0],p[1]])}stWall(pts,1.15,mulc(STONE,.9));
   {const p=pts[pts.length-1],G2=K.frameAt([p[0],p[1],ground(p[0],p[1])],heading(s));stPier(G2,0,0,.5,-.3,1.5,mulc(STONE,.95),.12,8)}
   for(let i=1;i<8;i++){const t=i/8+.06,p=at(s-t*16,e*(6.4+t*t*9));const z=ground(p[0],p[1]);if(i%2)stLav(p[0],p[1],z,.5);else stRose(p[0],p[1],z)}
   const o=at(s-9,e*14.5);stOlive(o[0],o[1],ground(o[0],o[1]),1.35)}
  // the arch: two curved iron bars from pier top to pier top, scrolls between them, the board hanging under on two chains
  const F=K.frame(s,0),arc=(t,lift)=>F(-6.4+12.8*t,0,3.75+lift*sin(t*PI));
  for(const lift of [1.55,1.2]){let pr=arc(0,lift);for(let i=1;i<=24;i++){const p=arc(i/24,lift);post(pr,p,.045,IRON,5,.045,16);pr=p}}
  for(let i=1;i<12;i++){const t=i/12;post(arc(t,1.2),arc(t,1.55),.02,IRON,4,.02,16)}
  for(const u of [-1.9,1.9])post(F(u,0,3.75+1.2*sin((u+6.4)/12.8*PI)),F(u,0,4.6),.012,IRON,4);
  box(F,-2.25,-.07,3.95,2.25,.07,4.62,[.32,.22,.14],11,.6);q(F(-2.15,-.075,4.57),F(2.15,-.075,4.57),F(2.15,-.075,4.0),F(-2.15,-.075,4.0),[1,1,1],6,rowUV(0));q(F(2.15,.075,4.57),F(-2.15,.075,4.57),F(-2.15,.075,4.0),F(2.15,.075,4.0),[1,1,1],6,rowUV(0));
  // the plaque on the left wing wall, facing the county road
  {const p=at(s-13.5,-(7.1+(13.5/16)**2*9)),G2=K.frameAt([p[0],p[1],ground(p[0],p[1])],heading(s)+PI);box(G2,-1.3,-.38,.35,1.3,-.2,1.15,mulc(STONE,1.1),8,1);q(G2(-1.2,-.39,1.1),G2(1.2,-.39,1.1),G2(1.2,-.39,.4),G2(-1.2,-.39,.4),[1,1,1],6,[.002,.002,.998,.0625-.002])}
  // mailboxes at the county road, a row of three on a plank, and a farm gate on a field track further along
  {const p=at(A.gate-26,9.2),G2=K.frameAt([p[0],p[1],ground(p[0],p[1])],heading(A.gate-26)-PI/2);post(G2(-.9,0,-.3),G2(-.9,0,1.0),.06,DARKWOOD,5);post(G2(.9,0,-.3),G2(.9,0,1.0),.06,DARKWOOD,5);box(G2,-1.2,-.12,1.0,1.2,.12,1.06,DARKWOOD,11);
   for(const [u,c] of [[-.75,[.82,.83,.82]],[0,[.20,.30,.24]],[.75,[.62,.14,.10]]]){box(G2,u-.14,-.26,1.06,u+.14,.26,1.3,c,16);post(G2(u+.16,-.15,1.1),G2(u+.16,-.15,1.45),.012,[.75,.12,.08],4);box(G2,u+.16,-.2,1.38,u+.17,-.08,1.46,[.85,.12,.08],16)}}
  for(const ss of [-640,-980,-1250]){const e=ss===-980?1:-1,p=at(ss,e*8.2),h=heading(ss),G2=K.frameAt([p[0],p[1],ground(p[0],p[1])],h);
   for(const v of [-2.2,2.2])post(G2(0,v,-.4),G2(0,v,1.35),.1,DARKWOOD,6);for(let i=0;i<5;i++){const z=.25+i*.25;box(G2,-.03,-2.1,z,.03,2.1,z+.09,[.70,.68,.64],11)}
   box(G2,-.03,-2.1,.25,.03,-1.95,1.35,[.70,.68,.64],11);box(G2,-.03,1.95,.25,.03,2.1,1.35,[.70,.68,.64],11);
   for(let i=0;i<12;i++){const v=-2.1+i*.35;q(G2(-.04,v,.25+.09*(i/12)),G2(-.04,v+.2,.25+.09*(i/12)),G2(-.04,v+.2,1.22),G2(-.04,v,1.22),[.66,.64,.60],11)}
   const mb=K.frameAt([p[0]+cos(h)*e*-.0+sin(h)*-4,p[1]-sin(h)*0+cos(h)*-4,ground(p[0],p[1])],h);post(mb(0,0,-.3),mb(0,0,1.05),.05,DARKWOOD,5);box(mb,-.25,-.12,1.05,.25,.12,1.3,[.80,.81,.80],16)}
  K.put()})}

// ===== the party at the long table =====
// A cloth to the ground's edge, a place set at every chair (plate, napkin, knife and fork, a wine glass and a water glass), hurricane lamps and little jars of roses
// down the middle, more strings of lights between the oaks and two tall posts at the table's ends
function stParty(){const T=YD.table,{box,post,q}=K,cs=(T.s[0]+T.s[1])/2,cx=(T.x[0]+T.x[1])/2,L=(T.s[1]-T.s[0])/2+.08,Wd=(T.x[0]-T.x[1])/2+.07,z=YZ+T.top+.001,F=G(cs,cx);
 K.group({far:420},()=>{
  q(F(-Wd,-L,T.top+.001),F(Wd,-L,T.top+.001),F(Wd,L,T.top+.001),F(-Wd,L,T.top+.001),LINEN,23,[0,0,1,1],[0,0,1]);
  for(const e of [-1,1]){q(F(e*Wd,-L,T.top+.001),F(e*Wd,L,T.top+.001),F(e*Wd,L,T.top-.32),F(e*Wd,-L,T.top-.32),mulc(LINEN,.95),23);q(F(e*Wd,L,T.top+.001),F(e*Wd,-L,T.top+.001),F(e*Wd,-L,T.top-.32),F(e*Wd,L,T.top-.32),mulc(LINEN,.95),23);
   q(F(-Wd,e*L,T.top+.001),F(Wd,e*L,T.top+.001),F(Wd,e*L,T.top-.32),F(-Wd,e*L,T.top-.32),mulc(LINEN,.95),23);q(F(Wd,e*L,T.top+.001),F(-Wd,e*L,T.top+.001),F(-Wd,e*L,T.top-.32),F(Wd,e*L,T.top-.32),mulc(LINEN,.95),23)}
  for(const k in YD.seat){const [s,x,a]=YD.seat[k];if(k==='grant')continue;const sd=sin(a),P0=(ds,dx,zz=T.top)=>P(s+ds,x+sd*dx,zz);
   if(!['eli','vera','coralie','alex','s1','s3','s4'].includes(k)){const p=P0(0,.36,T.top+.006);post(add(p,[0,0,-.002]),add(p,[0,0,.010]),.15,[.36,.50,.70],14,.155,5);post(p,add(p,[0,0,.015]),.118,[.97,.94,.86],14,.105,5)}
   box(G(s+.26,x+sd*.36,0,0),-.05,-.09,T.top+.004,.05,.09,T.top+.03,[.70,.78,.66],23);
   box(G(s-.22,x+sd*.36,0,0),-.006,-.09,T.top+.004,.006,.09,T.top+.008,[.80,.81,.84],16);box(G(s+.22,x+sd*.36,0,0),-.006,-.09,T.top+.004,.006,.09,T.top+.008,[.80,.81,.84],16);
   if(!['coralie','alex','s1','s3'].includes(k)){const g=P0(-.2,.58,T.top);post(g,add(g,[0,0,.008]),.035,[.7,.78,.8],8,.035,7);post(g,add(g,[0,0,.10]),.006,[.7,.78,.8],4,.006,7);post(add(g,[0,0,.10]),add(g,[0,0,.17]),.03,[.7,.78,.8],8,.038,7);post(add(g,[0,0,.103]),add(g,[0,0,.125]),.028,[.30,.05,.08],8,.032,5)}}
  // down the middle: hurricane lamps and jars of roses where the food leaves room
  for(const s of [16.75,21.2,22.4]){const p=P(s,-30,T.top);post(p,add(p,[0,0,.02]),.06,[.25,.24,.22],10,.06,16);post(add(p,[0,0,.02]),add(p,[0,0,.12]),.03,[.98,.96,.90],8,.03,5);post(add(p,[0,0,.12]),add(p,[0,0,.15]),.008,ST.lamp,4,.002,19);
   post(add(p,[0,0,.02]),add(p,[0,0,.26]),.065,[.66,.72,.74],10,.055,7)}
  for(const s of [17.9,20.75,23.0]){const p=P(s,-30.2,T.top);post(p,add(p,[0,0,.09]),.035,[.6,.7,.72],8,.04,7);for(let i=0;i<5;i++){const o=add(p,[(hsh(i,s)-.5)*.07,(hsh(s,i)-.5)*.07,.10+.04*hsh(i,2)]);post(o,add(o,[0,0,.035]),.026,i%2?[1.6,.28,.32]:[1.7,.72,.70],6,.02,5)}}
  // tall posts at the ends of the table, lights strung zig-zag over it from the oaks
  const tops=[P(T.s[0]-1.6,-30,4.4),P(T.s[1]+1.6,-30,4.4)];if(typeof YCLUT!=='undefined')YCLUT.push([T.s[0]-1.6,-30,.18,.18],[T.s[1]+1.6,-30,.18,.18]);for(const t of tops){post([t[0],t[1],YZ-.3],t,.08,DARKWOOD,6,.07,11);post(add(t,[-.4,0,-.2]),add(t,[.4,0,-.2]),.03,DARKWOOD,4)}
  const [o1,o2]=YD.oaks,pa=P(o1[0],o1[1],4.2),pb=P(o2[0],o2[1],4.4);
  const strand=(A_,B_,sag,n)=>{let prev=A_;for(let i=1;i<=n;i++){const t=i/n,p=add(lerp(A_,B_,t),[0,0,-sag*4*t*(1-t)]);post(prev,p,.006,[.06,.06,.06],3,.006,5);if(i<n&&i%2===0){post(add(p,[0,0,-.02]),add(p,[0,0,-.12]),.03,[1.0,.86,.62],6,.022,19)}prev=p}};
  strand(tops[0],tops[1],.9,40);for(const [a_,b_] of [[pa,tops[1]],[tops[0],pb],[pa,tops[0]],[pb,tops[1]],[P(20,-24,3.9),P(20,-36,3.9)]])strand(a_,b_,.7,24);
  K.put()});
 // Coralie's lemon cake: on its stand on the table from the moment she calls it on the radio, a slice gone; it is still there at five on the next page
 if(typeof TAURUS_LAND!=='undefined')K.group({far:300,hide:()=>!(typeof W!=='undefined'&&(W.ph==='home'||W.ph==='after'||W.ph==='race'&&typeof r!=='undefined'&&r.cakeAt!==undefined&&clock>r.cakeAt))},()=>{
  const C=P(ST.cake[1],ST.cake[0],T.top),Fc=K.frameAt(C,0),CR=[1.22,1.12,.78],SP=[1.15,1.02,.62],{tri}=K;
  post(Fc(0,0,0),Fc(0,0,.10),.06,[.86,.86,.84],8,.05,16);post(Fc(0,0,.10),Fc(0,0,.115),.17,[.86,.86,.84],16,.17,16);
  const ring=(r_,z0,z1,c)=>{const n=24;for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU;if(a<.8)continue;q(Fc(cos(a)*r_,sin(a)*r_,z1),Fc(cos(b)*r_,sin(b)*r_,z1),Fc(cos(b)*r_,sin(b)*r_,z0),Fc(cos(a)*r_,sin(a)*r_,z0),c,5);tri(Fc(0,0,z1),Fc(cos(b)*r_,sin(b)*r_,z1),Fc(cos(a)*r_,sin(a)*r_,z1),[0,0],[0,0],[0,0],c,5,[0,0,1])}
   for(const a of [0,.8])q(Fc(0,0,z1),Fc(cos(a)*r_,sin(a)*r_,z1),Fc(cos(a)*r_,sin(a)*r_,z0),Fc(0,0,z0),SP,5)};
  ring(.13,.115,.175,CR);ring(.13,.175,.18,[1.3,1.25,1.0]);ring(.1,.18,.225,CR);
  for(let i=0;i<8;i++){const a=.9+i/8*(TAU-1.1);post(Fc(cos(a)*.115,sin(a)*.115,.18),Fc(cos(a)*.115,sin(a)*.115,.2),.014,[1.5,1.3,.3],5,.01,5)}
  {const p=Fc(.32,.05,0);post(p,add(p,[0,0,.012]),.09,[1.05,1.05,1.02],12,.1,16);const sl=[Fc(.30,.02,.013),Fc(.38,.06,.013),Fc(.30,.10,.013)];tri(...sl,[0,0],[0,0],[0,0],SP,5,[0,0,1])}})}

// ===== the creek at the dip: a little bridge, willows and tules along a stream running out of the pond =====
function stCreekLine(){const s=ST.creek,o=at(s),h=heading(s),U=[cos(h),-sin(h)],V=[sin(h),cos(h)],pts=[];
 for(let t=-170;t<=150;t+=5){const m=t+18*sin(t*.025)+8*sin(t*.07+1);pts.push([o[0]+U[0]*t+V[0]*(m-t)*.9+V[0]*14*sin(t*.018),o[1]+U[1]*t+V[1]*(m-t)*.9+V[1]*14*sin(t*.018)])}
 return pts}
let ST_CK=null;
function stCreekPre(){const L=stCreekLine();for(const p of L)CLEAR.push([p[0],p[1],5.5]);
 // the channel, cut into the land (ground() in land.js asks stCreekCut): segments filed in 16 m cells
 ST_CK=new Map();for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1];for(let x=floor((min(a[0],b[0])-6)/16);x<=floor((max(a[0],b[0])+6)/16);x++)for(let y=floor((min(a[1],b[1])-6)/16);y<=floor((max(a[1],b[1])+6)/16);y++){const k=x*4096+y;ST_CK.has(k)||ST_CK.set(k,[]);ST_CK.get(k).push([a,b])}}}
function stCreekCut(x,y){if(!ST_CK)return 0;const L=ST_CK.get(floor(x/16)*4096+floor(y/16));if(!L)return 0;let d=1e9;for(const [a,b] of L){const ab=[b[0]-a[0],b[1]-a[1]],t=clamp(((x-a[0])*ab[0]+(y-a[1])*ab[1])/(ab[0]*ab[0]+ab[1]*ab[1]));d=min(d,hypot(x-a[0]-ab[0]*t,y-a[1]-ab[1]*t))}return 1.3*sm(5.2,1.0,d)}
function stCreek(){const pts=stCreekLine(),s=ST.creek;K.group({far:900},()=>{
 for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],l=hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l,w=1.4+.5*sin(i*.7),dn=nearest(a[0],a[1])[0];
  const z=(p)=>ground(p[0],p[1])+.32;
  const W=(p,k)=>[p[0]+nx*k,p[1]+ny*k],za=z(a),zb=z(b);if(dn<6.2)continue;
  K.q4([...W(a,-w),za],[...W(b,-w),zb],[...W(b,w),zb],[...W(a,w),za],[0,0],[0,0],[0,0],[0,0],[.10,.13,.12],7,[0,0,1]);
  for(const e of [-1,1]){const A1=W(a,e*w),B1=W(b,e*w),A2=W(a,e*(w+1.6)),B2=W(b,e*(w+1.6));K.q4([...A1,za+.02],[...B1,zb+.02],[...B2,ground(B2[0],B2[1])+.03],[...A2,ground(A2[0],A2[1])+.03],[0,0],[0,0],[0,0],[0,0],[[.4,.25,.5,0],[.4,.25,.5,0],[.75,.45,.75,0],[.75,.45,.75,0]],10,[0,0,1])}
  // stones in the bed, tules and sedges on the banks
  if(i%2===0){const p=W(a,(hsh(i,2)-.5)*w*1.2);boulder(p[0],p[1],za-.05,.18+.2*hsh(i,5),i*13+7,[.62,.60,.55])}
  for(const e of [-1,1])if(hsh(i,e+4)<.7&&dn>7){const p=W(a,e*(w+.6+hsh(e,i)));for(let j=0;j<3;j++)tuft(p[0]+(hsh(i,j)-.5),p[1]+(hsh(j,i)-.5),ground(p[0],p[1]),.8+.7*hsh(i+j,3),j?[.55,.66,.38]:[.74,.66,.44])}
  if(i%24===0)K.put()}
 // the bridge where the lap crosses: plank deck edges, timber rails on posts, a stone abutment each side
 {const B=K.frame(s,0),{box,post}=K;for(const e of [-1,1]){for(let v=-6;v<=6;v+=2)post(B(e*5.7,v,-1.0),B(e*5.7,v,1.05),.09,[.40,.32,.24],6,.08,11);
   box(B,e*5.7-.07,-6.2,.95,e*5.7+.07,6.2,1.12,[.46,.37,.28],11,.8);box(B,e*5.7-.05,-6.2,.5,e*5.7+.05,6.2,.6,[.44,.35,.27],11,.8);box(B,e*4.4,-6.5,-.9,e*5.9,6.5,-.02,[.38,.30,.23],11,.6);
   for(const v of [-7,7])box(B,e*4.2,v-1.2,-1.6,e*6.6,v+1.2,.1,mulc(SANDST,.8),29,1.1)}
  for(let v=-6.4;v<6.4;v+=.5)box(B,-5.9,v,-.15,5.9,v+.45,-.05,[.34,.27,.20],11,.6)}
 // willows along it: tall, leaning, the leaves hanging (the flora picture's sprays, drooping), a few alders
 let n=0;for(let i=2;i<pts.length-2;i+=3){const [x,y]=pts[i];if(nearest(x,y)[0]<12)continue;const e=hsh(i,9)<.5?-1:1,a=pts[i+1],l=hypot(a[0]-x,a[1]-y),px=x-(a[1]-y)/l*e*3.6,py=y+(a[0]-x)/l*e*3.6;if(hsh(i,1)<.25)continue;stWillow(px,py,ground(px,py),7+5*hsh(i,7));if(++n%6===0)K.put()}
 K.put()})}
function stWillow(x,y,z,h){const {post}=K,B=[.40,.37,.32],lx=(hsh(x,y)-.5)*.5,ly=(hsh(y,x)-.5)*.5;const top=[x+lx*h*.4,y+ly*h*.4,z+h*.62];post([x,y,z-.3],top,.22+h*.015,B,7,.12,3);
 const n=5+floor(hsh(x+1,y)*3);for(let i=0;i<n;i++){const a=i/n*TAU+hsh(i,x),e=[top[0]+cos(a)*h*.28,top[1]+sin(a)*h*.28,top[2]+h*(.22+.15*hsh(i,y))];post(top,e,.08+h*.006,B,5,.04,3);
  for(let j=0;j<7;j++){const b=a+(hsh(i,j)-.5)*1.6,o=[e[0]+(hsh(j,i)-.5)*h*.2,e[1]+(hsh(i+j,j)-.5)*h*.2,e[2]-hsh(j,x)*h*.15];bough(o,b,h*(.42+.2*hsh(j,y)),-2.4-hsh(i,j),(hsh(j,j+i)-.5)*1.5,FL(2,1),[.78+.2*hsh(i,j),.92,.58,.6],4)}}}

// ===== Hank's farmstead: the old farmhouse with its porch, a red barn, the water tower, a pepper tree, the yard fence =====
function stFarm(){const {s,e,d}=ST.farm,h=heading(s),o=at(s,e*d),{box,post,q,tri}=K,F=K.frameAt([o[0],o[1],ground(o[0],o[1])+.1],h+(e<0?PI/2:-PI/2));   // its front (+v) faces the road
 const WHT=[.92,.90,.84],TIN=[.60,.58,.55],RED=[.62,.18,.12];
 K.group({far:1500},()=>{
  box(F,-6,-5,-1.2,6,4,.5,mulc(SANDST,.7),29,1.2);
  box(F,-5.5,-4.5,.5,5.5,3.5,3.4,WHT,13,1);box(F,-5.5,-4.5,3.4,5.5,3.5,5.9,WHT,13,1);
  // the gable roof of tin, ridge along u
  for(const sg of [-1,1]){q(F(-6,-.5,8.4),F(6,-.5,8.4),F(6,-.5+sg*4.6,5.75),F(-6,-.5+sg*4.6,5.75),TIN,12,[0,0,12/1.5,4.6/1.5]);q(F(6,-.5,8.35),F(-6,-.5,8.35),F(-6,-.5+sg*4.6,5.7),F(6,-.5+sg*4.6,5.7),[.36,.34,.30],11)}
  for(const u of [-5.5,5.5])tri(F(u,-4.5,5.9),F(u,3.5,5.9),F(u,-.5,8.35),[0,0],[1,0],[.5,1],WHT,13);
  post(F(3.2,-1.5,6),F(3.2,-1.5,9.2),.4,[.50,.24,.18],4,.4,20);
  // the porch along the front: a floor of boards on piers, posts, a rail, a shed roof
  box(F,-5.5,3.5,.45,5.5,6.2,.6,[.55,.46,.36],11,.6);for(let u=-5.3;u<=5.31;u+=2.65){post(F(u,6,.6),F(u,6,3.2),.08,WHT,6,.08,5);post(F(u,6,.5),F(u,6,-.6),.12,mulc(SANDST,.7),6,.12,29)}
  for(let u=-5.3;u<5.3;u+=.18)if(abs(u)>.9)post(F(u,6,.6),F(u,6,1.4),.018,WHT,4);box(F,-5.4,5.95,1.38,5.4,6.05,1.46,WHT,5);
  q(F(-5.8,3.5,3.5),F(5.8,3.5,3.5),F(5.8,6.5,2.95),F(-5.8,6.5,2.95),TIN,12,[0,0,11.6/1.5,3/1.5]);q(F(5.8,3.5,3.45),F(-5.8,3.5,3.45),F(-5.8,6.5,2.9),F(5.8,6.5,2.9),[.40,.36,.30],11);
  for(let i=0;i<3;i++)box(F,-.9,6.2+i*.35,.45-i*.17,.9,6.55+i*.35,.6-i*.17,[.52,.43,.34],11,.6);
  // door, windows, a rocking chair and a bench on the porch
  q(F(-.5,3.52,2.6),F(.5,3.52,2.6),F(.5,3.52,.6),F(-.5,3.52,.6),[.32,.36,.30],11);
  for(const u of [-3.4,3.4])stWin(F,u,3.5,1.1,1.0,1.6,[.28,.36,.30],true,WHT);for(const u of [-3.4,0,3.4])stWin(F,u,3.5,3.9,.9,1.3,[.28,.36,.30],true,WHT);
  {const R=K.frameAt(F(-2.6,4.8,.6),h);box(R,-.25,-.25,.42,.25,.25,.47,[.42,.30,.20],11);box(R,-.25,.2,.47,.25,.26,1.05,[.42,.30,.20],11);for(const u of [-.24,.24])post(R(u,-.4,0),R(u,.4,0),.02,[.42,.30,.20],4)}
  {const R=K.frameAt(F(2.8,4.3,.6),h+(e<0?PI/2:-PI/2));box(R,-1,-.2,.42,1,.2,.47,[.48,.38,.28],11);for(const u of [-.85,.85])box(R,u-.04,-.18,0,u+.04,.18,.42,[.48,.38,.28],11)}
  // the red barn beside it, and the water tower behind
  {const B=K.frameAt(F(-15,-3,0),h+(e<0?PI/2:-PI/2)+.08);box(B,-4.5,-6,-.6,4.5,6,4.2,RED,11,1.2);for(const v of [-6,6]){tri(B(-4.5,v,4.2),B(4.5,v,4.2),B(0,v,7.2),[0,0],[1,0],[.5,1],RED,11)}
   for(const sg of [-1,1])q(B(0,-6.4,7.3),B(0,6.4,7.3),B(sg*5,6.4,3.9),B(sg*5,-6.4,3.9),TIN,12,[0,0,12.8/1.5,5/1.5]);
   box(B,-1.6,5.95,0,1.6,6.05,3.4,[.26,.16,.10],11);for(const [a,b] of [[-1.6,1.6],[1.6,-1.6]]){const S=(t)=>B(mix(a,b,t),6.06,mix(.1,3.3,t));let pr=S(0);for(let k=1;k<=6;k++){const p=S(k/6);post(pr,p,.06,WHT,4,.06,5);pr=p}}}
  {const Wt=K.frameAt(F(-9,-10,0),h);for(const [u,v] of [[-1.6,-1.6],[1.6,-1.6],[1.6,1.6],[-1.6,1.6]])post(Wt(u,v,-.3),Wt(u*.75,v*.75,8.2),.12,[.40,.32,.24],6,.1,11);
   for(const z of [2.5,5.2])for(const [a,b] of [[[-1,-1],[1,-1]],[[1,-1],[1,1]],[[1,1],[-1,1]],[[-1,1],[-1,-1]]]){const k=1-z/8.2*.25;post(Wt(a[0]*1.6*k,a[1]*1.6*k,z),Wt(b[0]*1.6*k,b[1]*1.6*k,z),.04,[.40,.32,.24],4,.04,11)}
   box(Wt,-1.7,-1.7,8.2,1.7,1.7,8.4,[.38,.30,.22],11);post(Wt(0,0,8.4),Wt(0,0,11.6),2.0,[.56,.42,.30],16,2.0,11);for(const z of [8.8,9.9,11.0])post(Wt(0,0,z),Wt(0,0,z+.07),2.03,IRON,16,2.03,16);
   for(let i=0;i<16;i++){const a=i/16*TAU,b=(i+1)/16*TAU;tri(Wt(0,0,12.5),Wt(cos(a)*2.15,sin(a)*2.15,11.6),Wt(cos(b)*2.15,sin(b)*2.15,11.6),[0,0],[1,0],[0,1],TIN,12)}}
  // a picket fence round the front garden, a pepper tree, roses at the gate
  for(let u=-7;u<=7;u+=.22){if(abs(u)<.8)continue;post(F(u,9.5,-.3),F(u,9.5,1.0),.03,WHT,4)}box(F,-7,9.45,.7,7,9.55,.78,WHT,5);box(F,-7,9.45,.3,7,9.55,.38,WHT,5);
  for(const u of [-1,1]){const p=F(u*1.3,9.1,0);stRose(p[0],p[1],ground(p[0],p[1]))}
  {const p=F(7.5,7,0);oak(p[0],p[1],ground(p[0],p[1]),6.5)}
  K.put()});
 CLEAR.push([o[0],o[1],26])}

// ===== the verges round the lap and up the drive: wild fennel, dry mustard and wild oats, the odd stone wall where the land falls away =====
function stVerges(){K.group({far:520},()=>{let n=0;for(let s=-320;s<finish-10;s+=2.2){if(s>-90&&s<-2)continue;for(const e of [-1,1]){const k=hsh(s*1.3,e*7.1);if(k>.42)continue;const d=5.6+1.8*hsh(e,s*.7),p=at(s+2*hsh(s,e),e*d);
   if(keepOff(p[0],p[1])||nearest(p[0],p[1])[0]<5.3)continue;const z=ground(p[0],p[1]);
   if(k<.13){// fennel: a fountain of fine green-gold stems, umbels of yellow seed heads on top
    for(let j=0;j<3;j++){const u=p[0]+(hsh(j,s)-.5)*.6,v=p[1]+(hsh(s,j)-.5)*.6;card(u,v,ground(u,v)-.05,1.2+.6*hsh(j,e+s),.38,[.62,.70,.34],FL(3,1),hsh(s,j)*PI)}
    for(let j=0;j<5;j++){const a=j*1.26+s,r_=.25+.2*hsh(j,s);card(p[0]+cos(a)*r_,p[1]+sin(a)*r_,z+1.25+.45*hsh(j,s+1),.16,.14,[1.6,1.28,.30],FL(3,1),a)}}
   else if(k<.24){// dry mustard: tall pale stalks, a few late yellow flowers
    for(let j=0;j<4;j++){const u=p[0]+(hsh(j,s+3)-.5)*.8,v=p[1]+(hsh(s+3,j)-.5)*.8;card(u,v,ground(u,v)-.05,.9+.5*hsh(j,s),.3,[.92,.78,.50],FL(3,1),hsh(j,s+9)*PI)}
    for(let j=0;j<4;j++){const a=j*1.6+s;card(p[0]+cos(a)*.3,p[1]+sin(a)*.3,z+1.0+.3*hsh(j,s),.12,.1,[1.7,1.45,.35],FL(3,1),a)}}
   else{for(let j=0;j<4;j++){const u=p[0]+(hsh(j,s+5)-.5)*1.2,v=p[1]+(hsh(s+5,j)-.5)*1.2;tuft(u,v,ground(u,v),.5+.4*hsh(j,e),mul(GOLD[j%4],.78))}}
   if(++n%160===0)K.put()}}});
 // a dry-stone wall along the outside of the hill's top and of the home straight's approach
 K.group({far:700},()=>{for(const [s0,s1,e] of [[760,1040,-1],[2440,2700,1]]){const pts=[];for(let s=s0;s<=s1;s+=6){const p=at(s,e*8.4);pts.push(keepOff(p[0],p[1])?null:[p[0],p[1]])}
   let run=[];for(const p of pts.concat([null])){if(p)run.push(p);else{if(run.length>1)stWall(run,.95);run=[]}}K.put()}})}

function sterlingPre(){stCreekPre();CLEAR.push([...at(ST.farm.s,ST.farm.e*ST.farm.d).slice(0,2),30]);CLEAR.push([ST.house.c[0],ST.house.c[1],26],[ST.court[0],ST.court[1],14])}
function sterling(){const keep=seed;seed=19371023;try{stHouse();stEntrance();stParty();stCreek();stFarm();stVerges()}finally{seed=keep}}
