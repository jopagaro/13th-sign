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

// ----- trees: Coast redwoods, and the avenue's maples, gold in October -----
// a coast redwood, as The Regents draws them (../regents/land.js): one massive straight bole of red-brown bark, fluted and flared at the foot (k 3, its alpha
// marks it for the redwood bark in day.js), bare for the lower half or more but for a few dead stubs; then a narrow, ragged crown of drooping sprays
// (the flora picture's conifer sprays, k 4) in uneven tiers with gaps between, a few long limbs reaching out of it, and a thin leader at the top.
// Its own random numbers (from where it stands), so the page's other random draws are not moved. o.lod: 1 for the ones well back from the road
const RWBARK=[.50,.40,.37],RWNEEDLE=[.42,.54,.46];
function rwBole(x,y,z,h,r,c,n=12,lobes=3,sink=3.4){
 const ph=hsh(x,y)*6,rep=max(1,round(r*2.2)),R=[[-sink,2.0],[.05,1.62],[1.3,1.28],[4.2,1.06],[h*.5,.8],[h,.30]].map(([q,f])=>{const o=[];for(let i=0;i<=n;i++){const a=TAU*i/n,g=r*f*(1+(lobes>4?.16:.11)*sin(a*lobes+ph)*sm(5,0,q));o.push({p:[x+cos(a)*g,y+sin(a)*g,z+q],N:[cos(a),sin(a),.06]})}o.q=q;return o});
 const bk=[...mul(c,.55+.5*hsh(y,x)),.99];
 for(let j=0;j<5;j++)for(let i=0;i<n;i++){const a=R[j+1][i],b=R[j+1][i+1],d=R[j][i+1],e=R[j][i];K.q4(a.p,b.p,d.p,e.p,[rep*i/n,-R[j+1].q/3.4],[rep*(i+1)/n,-R[j+1].q/3.4],[rep*(i+1)/n,-R[j].q/3.4],[rep*i/n,-R[j].q/3.4],bk,3,[a.N,b.N,d.N,e.N])}}
function redwood(x,y,z,h,o={}){if(typeof TREES!=='undefined')return TREES.redwood(x,y,z,h*1.2,o);   // fix-trees: the shared redwood (fuller crown)
 let sd=(hsh(x*.37,y*.53)*2147483647)|0;const rr=()=>((sd=Math.imul(1664525,sd)+1013904223|0)>>>0)/4294967296;
 const lod=o.lod||0,r=o.r||(.55+h*.021)*(.85+.3*rr()),c=mul(RWNEEDLE,.82+.32*rr()),from=.42+.16*rr(),top=z+h*.97;
 rwBole(x,y,z,h*.97,r,RWBARK,lod?8:12,3);
 // dead stubs on the bare trunk
 for(let i=0;i<(lod?1:4);i++){const a=rr()*TAU,zz=z+h*(.16+rr()*(from-.2)),L=.8+1.6*rr(),rz=r*(1-.6*(zz-z)/h);K.post([x+cos(a)*rz*.7,y+sin(a)*rz*.7,zz],[x+cos(a)*(rz+L),y+sin(a)*(rz+L),zz-.25-.3*rr()],.07,[.30,.22,.18],3,.02,3)}
 // the crown: tiers of limbs at uneven heights, now and then a gap or a side missing; the limbs droop and the sprays hang from them, dense enough to shade the bole
 const tiers=lod?8:12+floor(rr()*4);let q=from;
 for(let t=0;t<tiers&&q<.965;t++){const m=lod?4:5+floor(rr()*3),a0=rr()*TAU,span=(1-q);
  for(let i=0;i<m;i++){if(rr()<.14)continue;const a=a0+i*TAU/m+(rr()-.5)*.9,qq=q+(rr()-.5)*.02,L=(1.8+h*.09)*(.28+.9*span**.8)*(.65+.7*rr()),
   ox=x+cos(a)*r*.3*(1-qq),oy=y+sin(a)*r*.3*(1-qq),oz=z+h*qq,cell=FL([0,1,3][floor(rr()*3)]),col=mul(c,.74+.36*qq+.14*rr());
   if(!lod&&L>3.2)K.post([ox,oy,oz],[ox+cos(a)*L*.75,oy+sin(a)*L*.75,oz-L*.14],.05+.012*L,[.30,.22,.19],3,.02,3);
   for(const rl of [rr()*.5-.25,1.05+rr()*.45])bough([ox,oy,oz-.15],a,L,-.14-.24*rr(),rl,cell,col);
   if(!lod&&L>3)bough([ox+cos(a)*L*.45,oy+sin(a)*L*.45,oz-L*.1-.3],a+(rr()-.5)*.8,L*.6,-.35,-1.1-rr()*.3,cell,mul(col,.9))}
  q+=(1-from)/tiers*(.6+.8*rr())}
 // the leader: two short sprays standing up at the top
 for(let i=0;i<2;i++)bough([x,y,top-h*.06],rr()*TAU,h*.07+1,2.4,i*1.57,FL(1),mul(c,1.1))}
function mapleW(x,y,z,r){
 const {post}=K,h1=r*.45,tr=.16+r*.03;post([x,y,z-.4],[x,y,z+h1],tr,BARK,8,tr*.8,3);
 const C=[x,y,z+h1+r*.62],L=4;for(let i=0;i<L;i++){const a=i/L*TAU+hsh(x,i),np=[x+cos(a)*r*.4,y+sin(a)*r*.4,z+h1+r*.7];post([x,y,z+h1],np,tr*.6,BARK,5,tr*.25,3)}
 const n=round(r*r*1.5+24);for(let i=0;i<n;i++){let u,v,w;do{u=rnd()*2-1;v=rnd()*2-1;w=rnd()*2-1}while(u*u+v*v+w*w>1);const o=[C[0]+u*r*.75,C[1]+v*r*.75,C[2]+w*r*.72],sz=r*(.30+.14*rnd());
  const q=rnd(),tint=q<.55?[2.05,1.35,.42]:q<.85?[2.2,.95,.34]:[1.5,1.25,.5];tint[3]=clamp(.3+.5*hypot(u,v,w)+.3*w);
  leafCard(o,rnd()*PI,sz,sz*.86,(rnd()-.5)*.6,OAKC[i&1],tint,unit([u,v,w*1.2+.3]))}
 // fallen leaves under it
 for(let i=0;i<10;i++){const a=rnd()*TAU,d=rnd()**.5*r,p=[x+cos(a)*d,y+sin(a)*d];const g=ground(p[0],p[1])+.02,s=.5+rnd()*.7;K.q4([p[0]-s,p[1]-s,g],[p[0]+s,p[1]-s,g],[p[0]+s,p[1]+s,g],[p[0]-s,p[1]+s,g],[OAKC[0][0],OAKC[0][1]],[OAKC[0][2],OAKC[0][1]],[OAKC[0][2],OAKC[0][3]],[OAKC[0][0],OAKC[0][3]],[1.8,1.0,.38,.9],28,[0,0,1])}}
// fix-approaches: the fork outside the Front Gates (docs/CAMPUS.md, "The two ways out"). School Hill (this road) comes up to a T 250 m out and turns left
// for the gates; the bay road goes straight on, east, down to Ellery Cove. Its first 70 m, a fingerpost in the gore (../shared/gates.js; sign rows 11
// and 12); the climb's trees, rails and chevrons keep off it (GATES.near)
const SGFORK=GATES.line(at(9200),heading(9200)+PI,[4,44,-35*PI/180],70);   // bearing away left (north-east) from the bend, as the bay road goes east
function forkSign(){K.group({far:900},()=>{GATES.pave(SGFORK,height(9200),3.6,ground,pavedAt(9200)+.6);const g=GATES.gore(SGFORK,d=>at(9200-d)),p=[g[0],g[1],ground(g[0],g[1])];
  GATES.sign(p,heading(9200),SGFORK[g[2]][2],heading(9200-g[2]*2)+PI,rowUV(11),rowUV(12),{wood:[[.92,.90,.84],5]});K.put()})}
// the climb: redwoods close on both sides, thicker on the uphill side, a few big ones; ferns at their feet are the ground's colour
function climbWoods(){
 K.group({far:1500},()=>{for(let s=SG.fork+70;s<SG.gates-12;s+=4){if(s%60===0)K.put();for(const e of [-1,1,-1,1]){if(rnd()<.3)continue;const x=e*(pavedAt(s)+3.5+rnd()**1.4*55),p=at(s+rnd()*6,x);const [d]=nearC(p[0],p[1]);if(d<pavedAt(s)+2.5||GATES.near(p[0],p[1],8))continue;
   const z=ground(p[0],p[1]),h=30+rnd()*26,ax=abs(x)-pavedAt(s),rmax=(ax-1.2)/1.75;redwood(p[0],p[1],z,h,{lod:ax>26?1:0,r:min(.55+h*.021,max(.5,rmax))})}}});
 // further up the hill and down it, cards only
 K.group({far:4000},()=>{for(let i=0;i<900;i++){const a=rnd()*TAU,R=rnd()**.6*900,x=HILLTOP[0]+cos(a)*R,y=HILLTOP[1]+sin(a)*R;const [d]=nearC(x,y);if(d<14)continue;const [X,Y]=toCampus(x,y);if(X>-140&&X<75&&Y>-100&&Y<80)continue;if(X>60&&X<440&&abs(Y+5.8)<24)continue;
  const z=ground(x,y);if(z<6)continue;const h=32+rnd()*24;rnd();farRedwood(x,y,z,h);if(i%60===0)K.put()}})}
// far off on the hill: the bole as a tapering post and a ragged column of sprays, enough at three hundred metres and more
function farRedwood(x,y,z,h){if(typeof TREES!=='undefined')return TREES.farRedwood(x,y,z,h*1.2);const k=hsh(x,y),c=mul(RWNEEDLE,.8+.3*k),r=.6+h*.02;const bk=[...mul(RWBARK,.72),.99];K.post([x,y,z-1],[x,y,z+h*.55],r,bk,6,r*.6,3);K.post([x,y,z+h*.55],[x,y,z+h*.95],r*.6,bk,5,.05,3);
 for(let i=0;i<15;i++){const q=.40+.56*i/15,a=k*20+i*2.4,L=(2+h*.1)*(.3+.9*(1-q)**.8)*(.75+.5*hsh(i,k));for(const rl of [0,1.2])bough([x,y,z+h*q],a,L,-.2,rl+.3*hsh(k,i),FL([0,1,3][i%3]),mul(c,.8+.3*q))}}

// ----- the school itself: the shared builder, with campus (427.2, -5.8), the Front Gates, standing at the gates on this road and campus east back down
// the avenue. The trees it plants come through crown(), treeCard() and maple() in its own coordinates; they are kept and drawn after it, in this road's
// redwoods and gold maples (while it builds, K's surfaces go through its campus transform, and these are already world points)
const SCHOOLTREES=[],PARKED=[];   // PARKED: the cars the shared builder parks in faculty parking; they stand here as CARS
function crown(x,y,z,h){const p=schoolAt([x,y,0]);SCHOOLTREES.push(()=>redwood(p[0],p[1],p[2]-.2,h))}
function treeCard(x,y,z,h){const p=schoolAt([x,y,0]);SCHOOLTREES.push(()=>standIn(p[0],p[1],p[2]-1,h*.32,h,1,.6+.3*hsh(x,y)))}
function maple(x,y,z,h){const p=schoolAt([x,y,z]);SCHOOLTREES.push(()=>mapleW(p[0],p[1],p[2],h*.36))}
// the shared school is coloured for a morning; here the sun is low and orange and full on its front, so its colours are taken down before they are lit:
// the brick darker and less red (else it glows orange), the white stone trim and the gate piers from near white to a warm grey limestone, the slate a touch darker
function eveningTone(c,k){const a=c.slice(3);
 if(k===20){const L=c[0]*.3+c[1]*.59+c[2]*.11;return [mix(c[0],L,.55)*.74,mix(c[1],L,.55)*.74,mix(c[2],L,.55)*.74,...a]}
 if(k===5||k===12||k===18){const L=max(c[0],c[1],c[2]),f=L>.36?(.36+(L-.36)*.25)/L:1;return [c[0]*f*.92,c[1]*f*.96,c[2]*f,...a]}
 return c}
// the tower's hands turn with the story's clock (S.time): each is a piece of its own (PIECES, ../taurus/places.js), turned about the middle of its dial every frame
const DIALS=[];
function handsBuild(){DIALS.forEach((d,i)=>{const P=d.P;d.c=P(0,0,.05);d.u=unit(sub(P(0,1,.05),d.c));d.r=unit(sub(P(1,0,.05),d.c));d.n=cross(d.r,d.u);
 for(const [k,r0,r1,w] of [['h',-.12,.52,.045],['m',-.16,.80,.03]]){const id='dial'+k+i;PIECES[id]={on:1,M:I};
  K.group({hide:()=>true,piece:id,far:1e9},()=>K.q(P(-w,r0,.05),P(w,r0,.05),P(w,r1,.05),P(-w,r1,.05),[.15,.15,.18],5))}})}
// hours (0..24, from the story's clock; quarter past five without it), each hand turned clockwise as the dial is seen
function towerHands(){const S=window.Sign13,m=S&&S.mission&&S.mission.here?((S.time.get()%1440)+1440)%1440:17*60+16;
 for(let i=0;i<DIALS.length;i++){const d=DIALS[i];if(!d.c)continue;
  for(const [k,a] of [['h',(m/60%12)/12*TAU],['m',(m%60)/60*TAU]]){const p=PIECES['dial'+k+i];if(!p)continue;const c=cos(a),s=sin(a),R=[];
   for(let j=0;j<3;j++){const rj=d.r[j],uj=d.u[j],nj=d.n[j];R.push([0,1,2].map(t=>rj*(c*d.r[t]-s*d.u[t])+uj*(s*d.r[t]+c*d.u[t])+nj*d.n[t]))}
   const t=[0,1,2].map(q=>d.c[q]-(R[0][q]*d.c[0]+R[1][q]*d.c[1]+R[2][q]*d.c[2]));p.M=[...R[0],0,...R[1],0,...R[2],0,...t,1]}}}
// a heading in campus (0 north, π/2 east: the yard's h) as a heading in the world (CARS h, a person's a)
const CAMPUSH=hc=>{const U=CAMPUS.U,V=CAMPUS.V,s=sin(hc),c=cos(hc);return atan2(U[0]*s+V[0]*c,U[1]*s+V[1]*c)};
const CAMPUSOF=H=>{const w=[sin(H),cos(H)],U=CAMPUS.U,V=CAMPUS.V;return atan2(w[0]*U[0]+w[1]*U[1],w[0]*V[0]+w[1]*V[1])};
// the student car park as the school page has it on Saturday: the yard's CARS (../../courtyard/layout.js) with yardDay's swaps (../../opening/saturday.js):
// Charlie's blue coupe and Sebastian's green tourer in the first two bays west, Tripp's silver M6 at the turning circle where the morning left it (nose to the
// Lodge Gate), the grey 911, the black saloon and the navy offroader on the east side. The Porsche's own bay (-11, -48.6) is empty: Eli drives into it
// (story.js). [mesh, x, y, h (the yard's: 0 north), paint (null: the model's own)]
const YARDCARS=[['coupe',-11.2,-35.2,PI/2+.02,[.025,.13,.34]],['tourer',-11.1,-38.9,PI/2-.02,null],['red',11.3,-34.3,-PI/2-.02,[.42,.43,.45]],['saloon',11.2,-41.6,-PI/2+.03,[.02,.02,.026]],
 ['offroad',11.1,-45.4,PI/2-.02,[.05,.07,.16]],['v10',2.4,-45,PI,null]];
const BAY={x:-11,y:-48.6,h:PI/2,door:[-10.7,-47.1]};
// Theo's silver motorcycle (the one he rode home on Friday night, ../going-home: THEO, #c9ccd2), on its side stand by the wall south of the Porsche's bay
const THEOBIKE={x:-11.9,y:-51.5,h:-PI/2-.3,lean:-.2,paint:[.79,.8,.82]};
// the drive outside the car park (docs/CAMPUS.md, "The two ways out"): from the forecourt's south edge down x 52.8 through faculty parking, west along
// y -64.9 outside the car park wall to the Lodge Gate, and the apron up to the gate. Asphalt as schoolByDay lays faculty parking's (k 1, 2 m cells)
function drivePave(){
 const cell=(x0,y0,x1,y1)=>{const n=max(1,Math.ceil((x1-x0)/2)),m=max(1,Math.ceil((y1-y0)/2));for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=mix(x0,x1,i/n),b=mix(x0,x1,(i+1)/n),e=mix(y0,y1,j/m),f=mix(y0,y1,(j+1)/m),k=.10+.12*hsh(round(a),round(e));
  K.q4(CF(a,f,.005),CF(b,f,.005),CF(b,e,.005),CF(a,e,.005),[a,f],[b,f],[b,e],[a,e],[0,k*.5,.1,1],1,[0,0,1])}};
 K.group({far:700},()=>{cell(49.8,-61.9,55.8,-16);cell(55.8,-44,59,-20);cell(-3.3,-68.9,55.8,-61.9);cell(-2.9,-61.9,2.9,-57.7)})}
function school(){climbWoods();forkSign();
 // the whole school (not only the front), for the drive round to the student car park at the end (story.js); the lane a little way past the Lodge Gate
 const g=at(SG.gates);schoolByDay({o:[g[0],g[1],CAMPUS.z],X0:427.2,Y0:-5.8,h:heading(SG.gates)+PI,avenue:392,gates:392,lane:40,hands:DIALS,tone:eveningTone,stone:[8,1.2],sign:[6,rowUV(4)]});handsBuild();   // sign: the Front Gates' boards (fix-approaches)
 drivePave();
 K.group({far:1300},()=>{SCHOOLTREES.forEach((f,i)=>{f();if(i%12===11)K.put()})});SCHOOLTREES.length=0;
 // faculty parking's cars as the shared builder parks them; the student car park's as the school page has them
 PARKED.forEach((c,i)=>{const [X,Y]=toCampus(c.q[0],c.q[1]);if(abs(X)<16&&Y<-27&&Y>-58)return;CARS['fac'+i]={mesh:c.mesh,paint:c.paint,world:c.q,h:-atan2(c.M[1],c.M[0]),show:1}});
 YARDCARS.forEach(([mesh,x,y,h,paint],i)=>{CARS['yard'+i]={mesh,paint,world:CF(x,y,.005),h:CAMPUSH(h),show:1}})}
