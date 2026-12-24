// ---------- TAURUS: Sterling Vineyard as an estate (w4-vineyard, 23 Dec; the buildings are now in buildings.js (vineyard-buildings), the table and props in props.js (vineyard-table); here: ST, the shared helpers, the land's pieces). The house, the entrance at the county road, the party at the long table and its cake,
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
 const m=16;for(let i=0;i<m;i++){let u=hsh(i,x*.7)*2-1,v=hsh(y*.3,i)*2-1,w=hsh(i+9,x+y)*2-1;const l_=hypot(u,v,w);if(l_>1){u/=l_;v/=l_;w/=l_}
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

// ===== the drive from the gate to the yard (w4-vineyard): between the cypresses an olive in every other gap, lavender at their feet for the first stretch inside the gate
// and the last before the yard, and a low dry-stone wall behind each row, open where the lap or a track crosses
const stOffLap=p=>{for(let s=2400;s<finish+200;s+=2){const q=at(s%finish);if(hypot(q[0]-p[0],q[1]-p[1])<halfW(s%finish)+2.5)return false}return true};
function stDrive(){const s0=A.gate+40,s1=-104;K.group({far:1100},()=>{let n=0;
 for(let s=s0+5.5;s<s1;s+=22)for(const e of [-1,1]){const p=at(s+(e>0?11:0),e*8.4);if(!stOffLap(p)||keepOff(p[0],p[1]))continue;stOlive(p[0],p[1],ground(p[0],p[1]),.95+.25*hsh(s,e));if(++n%8===0)K.put()}
 for(let s=s0-14;s<s1;s+=1.25){if(s>s0+36&&s<s1-40)continue;for(const e of [-1,1]){const p=at(s,e*(6.3+.25*hsh(s,e)));if(!stOffLap(p))continue;stLav(p[0],p[1],ground(p[0],p[1]),.42+.1*hsh(e,s))}}
 for(const e of [-1,1]){let run=[];const flush=()=>{if(run.length>1)stWall(run,.75);run=[]};for(let s=s0-10;s<=s1;s+=5){const p=at(s,e*10.4);if(!stOffLap(p)||keepOff(p[0],p[1])){flush();continue}run.push([p[0],p[1]])}flush()}
 K.put()})}
// ===== Taurus's own trees (w4-vineyard; places.js and land.js call these when this file is loaded, else the shared ones) =====
// an Italian cypress: a bare brown foot of trunk, then a narrow flame of dense dark-green foliage that bulges in clumps and layers, pointed at the top;
// a dark core keeps it solid, the sprays of the flora picture point up and out from it, lighter and warmer at the tips on the side the sun is on
function stCypress(x,y,z,h){h*=.92+.16*hsh(x*.7,y*.3);const R0=h*.085,{post}=K,f0=.07,prof=t=>R0*(t<.32?.62+.38*sm(f0,.32,t):pow(max(0,(1-t)/.68),.85));
 post([x,y,z-.3],[x,y,z+h*.30],h*.020,[.34,.25,.18],6,h*.011,3);
 for(const [t0,t1] of [[f0,.32],[.32,.62],[.62,.88],[.88,.99]])post([x,y,z+h*t0],[x,y,z+h*t1],prof(t0)*.70,[.085,.12,.055],7,prof(t1)*.70+.02,5);
 const sun=[SUND[0],SUND[1]],sl=hypot(...sun)||1,nc=12+floor(h*.6);
 for(let c=0;c<nc;c++){const t=f0+.04+(c+hsh(c,x))/nc*.86,az=c*2.39996+hsh(y,c)*1.2,Rt=prof(t),cx=x+cos(az)*Rt*.45,cy=y+sin(az)*Rt*.45,cz=z+h*t;
  const n=7+floor(Rt*3);for(let i=0;i<n;i++){const b=az+(i/n-.5)*2.4+(hsh(i,c+x)-.5)*.5,lit=max(0,(cos(b)*sun[0]+sin(b)*sun[1])/sl),up=.55+.45*t,
   tint=[.20+.20*lit*up,.29+.17*lit*up,.12+.06*lit,.65+.3*hsh(c,i)];
   bough([cx+cos(b)*Rt*.25,cy+sin(b)*Rt*.25,cz-.25-hsh(i,c)*.4],b,Rt*.95+.5+.4*hsh(c,i+y),2.2+1.4*t,(hsh(x+i,c)-.5)*1.2,FL((c+i)&3,0),tint)}}
 // the tip: two or three thin sprays straight up
 for(let i=0;i<3;i++){const b=i*2.1+x;bough([x,y,z+h*.93],b,h*.08+.4,6,(hsh(i,y)-.5),FL(i&3,0),[.24,.29,.13,.8])}}
// a blue gum, fuller than the shared one: the shared tree (its pale bole, limbs and sparse sprays), then hanging masses of long silver-green leaves
// round the crown and down its sides, the outside of each mass catching the light, so the windbreak reads as trees and not as poles
function stGum(x,y,z,h){TREES.eucalyptus(x,y,z,h);const n=6+floor(hsh(x,y)*3),sun=[SUND[0],SUND[1]],sl=hypot(...sun)||1;
 for(let c=0;c<n;c++){const a=c/n*TAU+hsh(c,x)*.8,d=h*(.06+.13*hsh(y,c)),cz=z+h*(.46+.44*hsh(c,y+1)),cx=x+cos(a)*d,cy=y+sin(a)*d,m=7+floor(hsh(c,c+y)*4);
  for(let i=0;i<m;i++){const b=a+(hsh(i,c)-.5)*2.6,lit=max(0,(cos(b)*sun[0]+sin(b)*sun[1])/sl),L=h*(.07+.05*hsh(i,x+c));
   bough([cx+cos(b)*h*.025,cy+sin(b)*h*.025,cz+(hsh(c,i)-.5)*h*.06],b,L,-1.1-.8*hsh(i,y),(hsh(i,c+1)-.5)*1.4,FL(i%3===0?2:1,1),[.50+.22*lit,.60+.18*lit,.50+.08*lit,.55+.35*hsh(i,c)])}}}
function sterlingPre(){stCreekPre();CLEAR.push([...at(ST.farm.s,ST.farm.e*ST.farm.d).slice(0,2),30]);CLEAR.push([ST.house.c[0],ST.house.c[1],26],[ST.court[0],ST.court[1],14])}
function sterling(){const keep=seed;seed=19371023;try{stHouse();stEntrance();stParty();stCreek();stFarm();stVerges();stStart();stDrive()}   /* stHouse, stEntrance, stFarm: buildings.js; stParty, stStart: props.js */finally{seed=keep}}
// the pieces the Sagittarius page shows too (it starts at the same table half an hour later): the house, the entrance, the party. Call before vines() and country().
// The entrance stands on Taurus's line (on Sagittarius through its asTaurus()); the cake there is Sagittarius's own piece
function stShared(){const keep=seed;seed=19371023;try{CLEAR.push([ST.house.c[0],ST.house.c[1],26],[ST.court[0],ST.court[1],14]);stHouse();if(typeof asTaurus==='function')asTaurus(stEntrance);else stEntrance();stParty()}finally{seed=keep}}
