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
const GFOR={red:[.003,.004,.247,.496],top:[.003,.004,.247,.496]}   /* fix-sunday: the flora sheet's needle spray (was half the sheet: walls of autumn leaves) */,GBARK=[.86,.72,.60],GNEEDLE=[.80,.90,.86];
function gCard(x,y,z,h,kind,col,ang=rnd()*PI){const w=h*(kind==='red'?.35:.76)*.5;for(const a of [ang,ang+PI/2]){const u=[cos(a)*w,sin(a)*w,0],N=[-sin(a),cos(a),.25];K.q([x-u[0],y-u[1],z+h],[x+u[0],y+u[1],z+h],[x+u[0],y+u[1],z],[x-u[0],y-u[1],z],col,4,GFOR[kind],N)}}
// a coast redwood's trunk: one fluted skin, flared at the foot (k 3; alpha below .995 marks it for the redwood bark in day.js)
function gBole(x,y,z,h,r,c,n=12,lobes=3,sink=3.4){
 const ph=hsh(x,y)*6,rep=max(1,round(r*2.2)),R=[[-sink,2.0],[.05,1.62],[1.3,1.28],[4.2,1.06],[h*.5,.8],[h,.30]].map(([q,f])=>{const o=[];for(let i=0;i<=n;i++){const a=TAU*i/n,g=r*f*(1+.11*sin(a*lobes+ph)*sm(5,0,q));o.push({p:[x+cos(a)*g,y+sin(a)*g,z+q],N:[cos(a),sin(a),.06]})}o.q=q;return o});
 const bk=[...mul(c,.55+.5*hsh(y,x)),.99];
 for(let j=0;j<5;j++)for(let i=0;i<n;i++){const a=R[j+1][i],b=R[j+1][i+1],d=R[j][i+1],e=R[j][i];K.q4(a.p,b.p,d.p,e.p,[rep*i/n,-R[j+1].q/3.4],[rep*(i+1)/n,-R[j+1].q/3.4],[rep*(i+1)/n,-R[j].q/3.4],[rep*i/n,-R[j].q/3.4],bk,3,[a.N,b.N,d.N,e.N])}}
function gRedwood(x,y,z,h,r){if(typeof TREES!=='undefined')return TREES.redwood(x,y,z,h*1.2,{lod:1});const c=mul(GNEEDLE,.80+.35*hsh(x,y)),from=.26+.16*hsh(y,x),n=24;gBole(x,y,z,h*.97,r,GBARK);
 for(let i=0;i<n;i++){const q=from+(1.0-from)*((i+rnd()*.8)/n),a=i*2.4+rnd()*1.1,L=(2.2+h*.13)*(1.22-q)*(.75+.5*rnd())+.8,cell=FL([0,1,3][floor(rnd()*3)]);
  for(const rl of [rnd()*.5-.25,.9+rnd()*.5,-1.-rnd()*.4])bough([x+cos(a)*r*.2,y+sin(a)*r*.2,z+h*q],a,L,-.18-.25*rnd(),rl,cell,c)}
 gCard(x,y,z+h*.80,h*.26,'top',c)}
// a maple of the avenue, gold: a bent trunk, limbs and sprays (The Rivalry's broadleaf, kind 0)
function gMaple(x,y,z,h,wide=.42){
 const r=.018*h+.1,c=mul([1.1,1.08,1],.85+.3*hsh(x,y)),B=[.80,.75,.70],t=[x+(rnd()-.5)*h*.12,y+(rnd()-.5)*h*.12,z+h*.36];K.post([x,y,z-.6],t,r*1.5,B,8,r,3);const W=h*wide;
 for(let i=0;i<7;i++){const a=i*.9+rnd()*.7,e=[t[0]+cos(a)*W*.62,t[1]+sin(a)*W*.62,z+h*(.58+.22*rnd())];K.post(t,e,r*.62,B,5,r*.16,3)}
 const n=round(46*2.1);for(let i=0;i<n;i++){const a=i*2.4,q=rnd(),rr=sqrt(q)*W*.72,zz=z+h*(.40+.46*rnd()*(1-.45*q)+.04),L=min(2.9,h*.20)*(.75+.5*rnd());
  bough([x+cos(a)*rr*.6,y+sin(a)*rr*.6,zz],a+(rnd()-.5)*.8,L,-.1+.5*rnd(),(rnd()-.5)*2.6,FL(rnd()<.8?0:1,1),mul(c,.72+.45*((zz-z)/h)))}}

// ----- fix-school: the school, its avenue and its Front Gates are the shared ones (../keep-up/academy.js schoolGrounds, ../regents/academy.js schoolByDay),
// as the Rivalry hands them over and as Sagittarius draws them. The trees it plants come through crown(), treeCard() and maple() in campus coordinates; they
// are kept and drawn after it in this page's redwoods and gold maples. Its parked cars are not wanted 392 m off (PARKED takes nothing)
const SCHOOLTREES=[],PARKED={length:0,push(){},splice(){return []}};
function crown(x,y,z,h){const p=schoolAt([x,y,0]);SCHOOLTREES.push(()=>gRedwood(p[0],p[1],ground(p[0],p[1]),h/.92,.9+h*.016))}
function treeCard(x,y,z,h){const p=schoolAt([x,y,0]);SCHOOLTREES.push(()=>gCard(p[0],p[1],ground(p[0],p[1])-.5,h,'red',mul(GNEEDLE,.7+.3*hsh(x,y))))}
function maple(x,y,z,h){const p=schoolAt([x,y,z]);SCHOOLTREES.push(()=>gMaple(p[0],p[1],ground(p[0],p[1]),h))}
// the low sun of five o'clock: the school's morning colours taken down, as Sagittarius's eveningTone does
function capTone(c,k){const a=c.slice(3);
 if(k===20){const L=c[0]*.3+c[1]*.59+c[2]*.11;return [mix(c[0],L,.55)*.74,mix(c[1],L,.55)*.74,mix(c[2],L,.55)*.74,...a]}
 if(k===5||k===12||k===18){const L=max(c[0],c[1],c[2]),f=L>.36?(.36+(L-.36)*.25)/L:1;return [c[0]*f*.92,c[1]*f*.96,c[2]*f,...a]}
 return c}
// ----- the gates, the avenue, the school's grounds -----
function gates(){
 const {q,post,box}=K,g=GATE.s,zg=height(g);
 // the school's ground is level: the avenue, the gates, round them (LEVEL in land.js)
 {const z=height(roadStart)-.28;for(let s=M.start-300;s<M.gate+30;s+=25){const p=AP(s);LEVEL.push([p[0],p[1],38,z,55])}}
 // keep the hills' own oaks, grass and rock off the school's ground
 for(let s=M.start-300;s<M.fork-40;s+=20){const p=AP(s);CLEAR.push([p[0],p[1],78])}
 for(let s=M.fork-40;s<WOODS_END;s+=20){const p=at(s);if(woodsAt(p[0],p[1])>.5)CLEAR.push([p[0],p[1],90])}   // School Hill's forest: no oaks or tufts of the hills (fix-sunday)
 K.group({far:900},()=>{
  // (fix-school: the avenue is laid by the shared school builder below: 9.8 m of asphalt with pale kerbs, no centre line)
  K.put();
  // (fix-school: the piers, the wall and the iron leaves are the shared Front Gates, as the Rivalry has them: schoolByDay below)
  K.put();
  // (fix-school: no white rail fence or playing field (CAMPUS: lawns, maples, redwoods behind them); the lamp standards and the maples are the shared avenue's)
  for(const e of [-1,1]){const p=at(g+14+6*hsh(e,9),e*(17+4*hsh(9,e)));p[2]=ground(p[0],p[1]);gMaple(p[0],p[1],p[2],14.5,.46);K.put()}
  K.put();
 });
 // the school at the end of the avenue, the Front Gates and the avenue: the shared builder (fix-school). Campus (430.5, -5.8) is the gate line (fix-approaches: the shared piers then stand at M.gate, where the Rivalry's stand; was 427.2, 3.3 m out), campus east is
 // the way out along the road; the avenue's asphalt lies 4 cm under this road's own where they overlap
 K.group({far:2500},()=>{const p=AP(g);schoolByDay({o:[p[0],p[1],height(roadStart)-.04],X0:430.5,Y0:-5.8,h:heading(roadStart),only:'front',avenue:392,gates:392,clock:[5,5],tone:capTone,stone:[8,1.2]});K.put()});
 {
  K.group({far:1300},()=>{SCHOOLTREES.forEach((f,i)=>{f();if(i%8===7)K.put()});K.put()});SCHOOLTREES.length=0}
 // the redwoods round it all: groves either side, big ones by the road close to, more further back, their cards beyond
 const spots=[];
 for(let i=0;i<2600;i++){const s=mix(M.start-300,M.fork+30,rnd()),e=rnd()<.5?-1:1,x=e*(17+rnd()**1.4*330),p=AP(s,x);
  if(s<g-6&&abs(x)<24||s<g-6&&abs(x)<52&&rnd()<.75)continue;if(s>g-6&&s<g+40&&abs(x)<34)continue;if(s>M.fork-60&&abs(x)<26||GATES.near(p[0],p[1],8))continue;
  if(vn(p[0]*.012+3,p[1]*.012)<.34&&abs(x)>40)continue;p[2]=ground(p[0],p[1]);spots.push([p[0],p[1],p[2],abs(x)])}
 let built=0;
 K.group({far:1300},()=>{for(const t of spots){if(t[3]>120||built>=150)continue;built++;t.b=1;const h=34+rnd()*22;gRedwood(t[0],t[1],t[2],h,.9+h*.016);if(built%5===0)K.put()}});
 K.group({far:2600},()=>{let n=0;for(const t of spots){if(t.b||t[3]>200||n>=420||typeof TREES==='undefined')continue;t.b=1;TREES.redwood(t[0],t[1],t[2],34+rnd()*22,{lod:2});if(++n%30===0)K.put()}});   // fix-sunday: built far redwoods in the middle distance
 K.group({far:3800},()=>{let n=0;for(const t of spots){if(t.b)continue;const h=32+rnd()*26;gCard(t[0],t[1],t[2]-.5,h,'red',mul(GNEEDLE,.65+.3*hsh(t[0],t[1])));if(++n%200===0)K.put()}});
 // fix-sunday (the atlas, the user: the school "stuck up in the redwoods"): School Hill, the road down from the fork, is in the same forest until it
 // comes out onto the open hills below; built trees close to the road, cards behind. woodsAt (land.js terrain) gives the forest floor
 const sh=[];for(let i=0;i<3400;i++){const s=mix(M.fork+20,WOODS_END,rnd()**.9),e=rnd()<.5?-1:1,x=e*(pavedAt(s)+5+rnd()**1.5*300),p=at(s,x),wd=woodsAt(p[0],p[1]);
  if(rnd()>wd)continue;const [dn]=nearest(p[0],p[1]);if(dn<pavedAt(s)+4||GATES.near(p[0],p[1],8))continue;p[2]=ground(p[0],p[1]);sh.push([p[0],p[1],p[2],dn])}
 let b2=0;K.group({far:1300},()=>{for(const t of sh){if(t[3]>70||b2>=170)continue;b2++;t.b=1;const h=30+rnd()*24;gRedwood(t[0],t[1],t[2],h,.85+h*.016);if(b2%5===0)K.put()}});
 K.group({far:2600},()=>{let n=0;for(const t of sh){if(t.b||t[3]>200||n>=480||typeof TREES==='undefined')continue;t.b=1;TREES.redwood(t[0],t[1],t[2],30+rnd()*24,{lod:2});if(++n%30===0)K.put()}});
 K.group({far:3800},()=>{let n=0;for(const t of sh){if(t.b)continue;const h=30+rnd()*26;gCard(t[0],t[1],t[2]-.5,h,'red',mul(GNEEDLE,.62+.3*hsh(t[0],t[1])));if(++n%200===0)K.put()}});
}
// fix-sunday: how much a point is in the school's redwood forest: the mountain round the school down to about 70 m above the hills (route.js SCHOOLHILL)
const WOODS_END=-2350;
function woodsAt(x,y){return sm(55,110,SCHOOLHILL(x,y))}
// the fork, where the bay road goes on down to the cove: a few metres of it, then it is gone round the hill. fix-approaches: the shared fork (../shared/gates.js):
// the same stub, School Hill (this road) turning off on the left, a fingerpost in the gore with arms to the gates, the Cove and the North Bay (sign rows 14, 15)
const FORKL=GATES.line(at(M.fork-22),heading(M.fork-22),[0,1,0],70);
function forkStub(){const s=M.fork-22;K.group({far:900},()=>{GATES.pave(FORKL,height(s),3.7,ground,pavedAt(s)+.6);const g=GATES.gore(FORKL,d=>at(s+d)),p=[g[0],g[1],ground(g[0],g[1])];
  GATES.sign(p,heading(s)+PI,FORKL[g[2]][2],heading(s+g[2]*2),rowUV(14),rowUV(15),{wood:[[.92,.90,.84],5]});K.put()})}
