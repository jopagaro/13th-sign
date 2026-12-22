// ---------- SAGITTARIUS: Redwood Academy from the bay side. The climb's redwoods; the Front Gates, the avenue of maples, the forecourt and Main's east front in the last sun ----------
// The gates, the avenue and the front are the shared ones: schoolGrounds() in ../keep-up/academy.js, placed and lit for day by schoolByDay() in
// ../regents/academy.js (both in files.txt), so the Regents road and this one show the same school. Only the trees they ask for are drawn here.
// Sizes, positions and colours from ../../docs/CAMPUS.md. Campus coordinates: x east, y north, z up, metres from the armillary sphere in the quad.
// This road comes up the avenue the way the avenue runs down: the Front Gates are 392 m from the steps, the avenue on the line y = -5.8, so campus (427.2, -5.8) is
// at(SG.gates) and campus -x runs up the road. CF(X, Y, Z) turns campus into world; everything here is written in campus numbers and drawn through it.
const CAMPUS=(()=>{const g=at(SG.gates),hr=heading(SG.gates),h=hr+PI/2,U=[cos(h),-sin(h)],V=[sin(h),cos(h)],z=height(SG.court);
 const o=[g[0]-U[0]*427.2+V[0]*5.8,g[1]-U[1]*427.2+V[1]*5.8,z];return {o,h,U,V,z}})();
const CF=(X,Y,Z=0)=>[CAMPUS.o[0]+CAMPUS.U[0]*X+CAMPUS.V[0]*Y,CAMPUS.o[1]+CAMPUS.U[1]*X+CAMPUS.V[1]*Y,CAMPUS.z+Z];
const toCampus=(x,y)=>{const dx=x-CAMPUS.o[0],dy=y-CAMPUS.o[1];return [dx*CAMPUS.U[0]+dy*CAMPUS.U[1],dx*CAMPUS.V[0]+dy*CAMPUS.V[1]]};
// the school stands on one level: [height, how much] or null
function campusFlat(x,y){const [X,Y]=toCampus(x,y);if(X<-150||X>72||Y<-110||Y>90)return null;const w=sm(-150,-120,X)*sm(72,61.5,X)*sm(-110,-85,Y)*sm(90,66,Y);return w>0?[CAMPUS.z-.06,w]:null}
const BRK=[.90,.60,.56],STN=[.92,.85,.72],SLT=[.50,.54,.61],SASH=[1.0,.985,.94],SHUT=[.26,.33,.31],GLZ=[.30,.36,.42],OAKD=[.62,.42,.28],GILT=[1.25,.92,.42],IRONC=[.11,.115,.12],LIT=[1.9,1.25,.62],LEAD=[.62,.64,.68];
// a box in campus numbers (K.box through the campus frame); um: the texture's size in metres
const CB=(x0,y0,z0,x1,y1,z1,c,k=5,um=0,lid=c,kl=k)=>K.box(CF,x0,y0,z0,x1,y1,z1,c,k,um,lid,kl);
// a face standing on the line from (x0,y0) to (x1,y1), from z0 to z1, its front to the right of that way; uv in metres / um
function CW(x0,y0,x1,y1,z0,z1,c,k=5,um=1){const L=hypot(x1-x0,y1-y0);K.q(CF(x0,y0,z1),CF(x1,y1,z1),CF(x1,y1,z0),CF(x0,y0,z0),c,k,[0,z1/um,L/um,z0/um])}
// a flat piece on the ground (or at z), corners in campus numbers
function CG4(x0,y0,x1,y1,z,c,k=5,um=1){K.q4(CF(x0,y1,z),CF(x1,y1,z),CF(x1,y0,z),CF(x0,y0,z),[x0/um,y1/um],[x1/um,y1/um],[x1/um,y0/um],[x0/um,y0/um],c,k,[0,0,1])}
function CP(x,y,z0,z1,r,c,n=8,r2=r,k=5){K.post(CF(x,y,z0),CF(x,y,z1),r,c,n,r2,k)}

// ----- trees: Coast redwoods (tall, a straight red trunk, the crown in tiers of dark cards), and the avenue's maples, gold in October -----
// a redwood: a thick fluted trunk of dull red-brown bark, bare for the first quarter, then a tall narrow spire of dark needles (crossed cards of the cypress picture,
// darker and bluer than the vineyard's cypresses), a few dead lower limbs sticking out of the trunk
function redwood(x,y,z,h){const r=.42+h*.02,bark=[.25,.155,.125],k=hsh(x,y);K.post([x,y,z-1],[x,y,z+h*.5],r,bark,9,r*.72,3);K.post([x,y,z+h*.5],[x,y,z+h*.97],r*.72,mul(bark,.9),6,.05,3);
 for(let i=0;i<3;i++){const a=k*9+i*2.1,zz=z+h*(.14+.07*i),L=1.2+1.4*hsh(i,x);K.post([x,y,zz],[x+cos(a)*L,y+sin(a)*L,zz-.3],.06,[.24,.17,.14],3,.02,3)}
 const a=k*PI,w=h*.34;for(let i=0;i<4;i++){const b=a+i*PI/4,U=[cos(b)*w/2,sin(b)*w/2,0],o=[x,y,z+h*.24],tint=[.42,.62,.62,.55];
  K.q4(add(sub(o,U),[0,0,h*.8]),add(add(o,U),[0,0,h*.8]),add(o,U),sub(o,U),[CYPW[0],CYPW[1]],[CYPW[2],CYPW[1]],[CYPW[2],CYPW[3]],[CYPW[0],CYPW[3]],tint,28,[[-cos(b),-sin(b),.5],[cos(b),sin(b),.5],[cos(b),sin(b),0],[-cos(b),-sin(b),0]].map(unit))}}
function mapleW(x,y,z,r){
 const {post}=K,h1=r*.45,tr=.16+r*.03;post([x,y,z-.4],[x,y,z+h1],tr,BARK,8,tr*.8,3);
 const C=[x,y,z+h1+r*.62],L=4;for(let i=0;i<L;i++){const a=i/L*TAU+hsh(x,i),np=[x+cos(a)*r*.4,y+sin(a)*r*.4,z+h1+r*.7];post([x,y,z+h1],np,tr*.6,BARK,5,tr*.25,3)}
 const n=round(r*r*1.5+24);for(let i=0;i<n;i++){let u,v,w;do{u=rnd()*2-1;v=rnd()*2-1;w=rnd()*2-1}while(u*u+v*v+w*w>1);const o=[C[0]+u*r*.75,C[1]+v*r*.75,C[2]+w*r*.72],sz=r*(.30+.14*rnd());
  const q=rnd(),tint=q<.55?[2.05,1.35,.42]:q<.85?[2.2,.95,.34]:[1.5,1.25,.5];tint[3]=clamp(.3+.5*hypot(u,v,w)+.3*w);
  leafCard(o,rnd()*PI,sz,sz*.86,(rnd()-.5)*.6,OAKC[i&1],tint,unit([u,v,w*1.2+.3]))}
 // fallen leaves under it
 for(let i=0;i<10;i++){const a=rnd()*TAU,d=rnd()**.5*r,p=[x+cos(a)*d,y+sin(a)*d];const g=ground(p[0],p[1])+.02,s=.5+rnd()*.7;K.q4([p[0]-s,p[1]-s,g],[p[0]+s,p[1]-s,g],[p[0]+s,p[1]+s,g],[p[0]-s,p[1]+s,g],[OAKC[0][0],OAKC[0][1]],[OAKC[0][2],OAKC[0][1]],[OAKC[0][2],OAKC[0][3]],[OAKC[0][0],OAKC[0][3]],[1.8,1.0,.38,.9],28,[0,0,1])}}
// the climb: redwoods close on both sides, thicker on the uphill side, a few big ones; ferns at their feet are the ground's colour
function climbWoods(){
 K.group({far:1500},()=>{for(let s=SG.fork+70;s<SG.gates-12;s+=4){if(s%60===0)K.put();for(const e of [-1,1,-1,1]){if(rnd()<.3)continue;const x=e*(pavedAt(s)+3.5+rnd()**1.4*55),p=at(s+rnd()*6,x);const [d]=nearC(p[0],p[1]);if(d<pavedAt(s)+2.5)continue;
   const z=ground(p[0],p[1]);redwood(p[0],p[1],z,24+rnd()*22)}}});
 // further up the hill and down it, cards only
 K.group({far:4000},()=>{for(let i=0;i<900;i++){const a=rnd()*TAU,R=rnd()**.6*900,x=HILLTOP[0]+cos(a)*R,y=HILLTOP[1]+sin(a)*R;const [d]=nearC(x,y);if(d<14)continue;const [X,Y]=toCampus(x,y);if(X>-140&&X<75&&Y>-100&&Y<80)continue;if(X>60&&X<440&&abs(Y+5.8)<24)continue;
  const z=ground(x,y);if(z<6)continue;const h=26+rnd()*20;standIn(x,y,z,h*.32,h,1,.75+.3*rnd());if(i%60===0)K.put()}})}

// ----- the school itself: the shared builder, with campus (427.2, -5.8), the Front Gates, standing at the gates on this road and campus east back down
// the avenue. The trees it plants come through crown(), treeCard() and maple() in its own coordinates; they are kept and drawn after it, in this road's
// redwoods and gold maples (while it builds, K's surfaces go through its campus transform, and these are already world points)
const SCHOOLTREES=[],PARKED=[];   // PARKED: the cars the shared builder parks in faculty parking; they stand here as CARS
function crown(x,y,z,h){const p=schoolAt([x,y,0]);SCHOOLTREES.push(()=>redwood(p[0],p[1],p[2]-.2,h))}
function treeCard(x,y,z,h){const p=schoolAt([x,y,0]);SCHOOLTREES.push(()=>standIn(p[0],p[1],p[2]-1,h*.32,h,1,.6+.3*hsh(x,y)))}
function maple(x,y,z,h){const p=schoolAt([x,y,z]);SCHOOLTREES.push(()=>mapleW(p[0],p[1],p[2],h*.36))}
function school(){climbWoods();
 const g=at(SG.gates);schoolByDay({o:[g[0],g[1],CAMPUS.z],X0:427.2,Y0:-5.8,h:heading(SG.gates)+PI,only:'front',avenue:392,gates:392,clock:[5,16]});
 K.group({far:1300},()=>{SCHOOLTREES.forEach((f,i)=>{f();if(i%12===11)K.put()})});SCHOOLTREES.length=0;
 PARKED.forEach((c,i)=>{CARS['fac'+i]={mesh:c.mesh,paint:c.paint,world:c.q,h:-atan2(c.M[1],c.M[0]),show:1}})}
