// ---------- LIBRA, 10:05 PM: the race to Orpheus (steps.js), its lines ----------
// Two lines, the hill's and the harbor's, each of this road's ordinary kind ({T, HD}: a point a metre from roadStart, see route.js), so the kit's
// at(), heading() and height() read them as they read Keep Up's (route.js lineOf: RACE.line while the race is on). Race metres run from the grid in
// Beaumont Street, 45 m east of number 13's door, facing east; a little of the street behind the grid (negative metres) is the street outside the house.
// The race never goes near the bridge. Both lines are the shared ways down from Harbour Heights (../shared/ways-line.js WAYS, built along by
// ../shared/quarters.js wherever Keep Up's city goes up): Beaumont Street east to the Belvedere, left down Lantern Street, 15 % down the Heights'
// north face to Lantern Foot, where the road divides:
//   hill            straight on: Corso Avenue through Little Italy past the Piazza and San Lorenzo, right into Broadway, east along the top of
//                   downtown into Keep Up's side street at 8745 and straight over Union Street into Orpheus's street
//   harbor          right: Vallejo Street, across Keep Up's road at 6880, Front Street, Pier Street down to the water, the Embarcadero past the
//                   piers to the Market Hall, Market Street, Keep Up's side street at 7890, then Union Street (Keep Up's road) to the crossing at
//                   8745 and right into Orpheus's street
//   then            both in Orpheus's street (Scorpio's, ocity.js): the finish at the kerb outside Orpheus, on to the quay at the end of the street
const RACE=(()=>{
 const G0=A.house+45,CR=8745,R3=14,SC0=142;
 const W=WAYS.make(atK),OFF=G0-A.turn-WAYS.m0;     // a race metre s is WAYS' point s + OFF (both a metre apart)
 const kl=(a,b,out)=>{for(let k=a;k<=b;k++)out.push(atL(KL,k))};
 // the ways from 60 m behind the grid
 const from=(w)=>W[w].T.slice(OFF+roadStart).map(p=>p.slice());
 const hill=from('hill'),harbor=from('harbor');
 // the hill: Keep Up's side street runs straight over the crossing into Orpheus's street (Scorpio's metres, -80 at the quay, 156 the crossing)
 for(let t=154;t>=-72;t--)hill.push(OCITY.at(t));
 // the harbor: Union Street to the crossing, right into Orpheus's street
 {const k0=WAYS.lines.A.U1;let k=7930;kl(k+1,CR-R3,harbor);const o=atL(KL,CR),a=headingL(KL,CR),c=[o[0]-sin(a)*R3+cos(a)*R3,o[1]-cos(a)*R3-sin(a)*R3];
  for(let i=1;i<40;i++){const h=a+i/40*PI/2;harbor.push([c[0]-cos(h)*R3,c[1]+sin(h)*R3,cityZ])}
  for(let t=156-R3;t>=-72;t--)harbor.push(OCITY.at(t))}
 // ---- a list of points to a line a metre a point from roadStart (the first point is metre -60)
 function line(pts){
  const T=[pts[0].slice()];let acc=0;
  for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],d=hypot(b[0]-a[0],b[1]-a[1]);if(d<1e-6)continue;let u=0;
   while(acc+d-u>=1){u+=1-acc;acc=0;const q=u/d;T.push([mix(a[0],b[0],q),mix(a[1],b[1],q),mix(a[2],b[2],q)])}acc+=d-u}
  const HD=new Float64Array(T.length);for(let i=0;i<T.length;i++){const a=T[max(0,i-1)],b=T[min(T.length-1,i+1)];HD[i]=atan2(b[0]-a[0],b[1]-a[1])}
  for(let i=1;i<HD.length;i++){while(HD[i]-HD[i-1]>PI)HD[i]-=TAU;while(HD[i]-HD[i-1]<-PI)HD[i]+=TAU}
  return {T,HD}}
 // LB, the line the race starts on, is the harbor's (it bends away right at the fork); LH the hill's (straight on)
 const LB=line(harbor),LH=line(hill);
 const near=(L,p,from=0)=>{let b=1e18,bi=from;for(let i=from;i<L.T.length;i++){const d=(L.T[i][0]-p[0])**2+(L.T[i][1]-p[1])**2;if(d<b){b=d;bi=i}}return bi+roadStart};
 const wm=i=>i-OFF,WM=W.M,o0=OCITY.at(SC0);
 const M={fork:wm(WM.fork),mouth:wm(WM.bel-14),bel:wm(WM.bel),top:wm(WM.top),foot:wm(WM.foot),
  hill:Object.fromEntries(Object.entries(WM.hill).map(([k,v])=>[k,wm(v)])),harbor:Object.fromEntries(Object.entries(WM.harbor).map(([k,v])=>[k,wm(v)])),
  jB:near(LB,o0),jH:near(LH,o0),crossB:near(LB,atL(KL,CR)),crossH:near(LH,atL(KL,CR))};
 // how far the harbor's line has bent away from the hill's (straight on) at a race metre past the fork: Lantern Foot's room for the car either way
 M.split=s_=>{const i=clamp(floor(s_)-roadStart,0,min(LB.T.length,LH.T.length)-1),a=LB.T[i],b=LH.T[i];return hypot(a[0]-b[0],a[1]-b[1])};
 // ---- each line, metre by metre: which surface the car is on (for world.js: the head lamps' pool on the road, which is drawn in the road's own
 // metres, and which of Keep Up's pieces are in view, which go by Keep Up's metres), and how wide it is
 //   kind 0 the Heights' road (this road's ML, metre for metre), 1 Keep Up's road, 3 the ways' own streets and Keep Up's side streets, 4 Orpheus's street
 const QI=QTR.info();
 function survey(L,w){
  const n=L.T.length,kind=new Uint8Array(n),k=new Float32Array(n),u=new Float32Array(n),hw=new Float32Array(n).fill(4.1);let j=6200,i0=-1;
  for(let i=0;i<n;i++){const s=i+roadStart,p=L.T[i];
   // nearest Keep Up metre (a walk along Keep Up's line from the last one)
   let b=(atL(KL,j)[0]-p[0])**2+(atL(KL,j)[1]-p[1])**2;for(;;){const d=(atL(KL,j+1)[0]-p[0])**2+(atL(KL,j+1)[1]-p[1])**2;if(d<b&&j<9300){b=d;j++}else break}
   for(let g=j-1;g>6100;g--){const d=(atL(KL,g)[0]-p[0])**2+(atL(KL,g)[1]-p[1])**2;if(d<b){b=d;j=g}else break}
   const A_=atL(KL,j-1),B_=atL(KL,j+1),dl=hypot(B_[0]-A_[0],B_[1]-A_[1]),off=abs((B_[0]-A_[0])*(p[1]-A_[1])-(B_[1]-A_[1])*(p[0]-A_[0]))/dl;
   const tq=((p[0]-A_[0])*(B_[0]-A_[0])+(p[1]-A_[1])*(B_[1]-A_[1]))/dl;k[i]=j-1+tq;
   const wi=i+roadStart+OFF;
   if(s<=M.mouth){kind[i]=0;u[i]=G0+s;k[i]=A.turn+25;hw[i]=4.1}
   else if(i0<0&&hypot(p[0]-o0[0],p[1]-o0[1])<.6)i0=i;
   if(s>M.mouth){if(i0>=0&&i>=i0){kind[i]=4;hw[i]=3.4}else if(off<.3&&b<1){kind[i]=1;u[i]=k[i];hw[i]=paved(k[i])-.9}
    else{kind[i]=3;const I=QI[w];hw[i]=s<M.bel+20?5.2:wi<I.own.length&&I.own[wi]?I.hw[wi]-.9:7.1}}}
  return {kind,k,u,hw,o:i0+roadStart}}
 const SB=survey(LB,'harbor'),SH=survey(LH,'hill');LB.sv=SB;LH.sv=SH;
 // a line's half width for the car's middle
 const halfOf=(L,s)=>{const i=clamp(floor(s)-roadStart,0,L.T.length-1);return L.sv.hw[i]};
 // Scorpio's metres and side on Orpheus's street to this line's and back (x: Scorpio's is to the north, this line's to the south)
 const fromSc=(L,s,x=0)=>[L.sv.o+(SC0-s),-x],toSc=(L,s,x=0)=>[SC0-(s-L.sv.o),-x];
 return {G0,OFF,CR,LB,LH,M,line,near,halfOf,fromSc,toSc,SC0}})();
// world.js's kit asks this of every triangle while Keep Up's pieces are built (KU 1): what of Keep Up's downtown stands where Orpheus's street is
// (ocity.js) is left out (as Scorpio has it, ../scorpio/kcity-src/glue.js keepPt: past 9.2 m to the right of Union Street at the crossing)
const KEEP=(()=>{const kO=atL(KL,RACE.CR),kh=headingL(KL,RACE.CR),kd=[sin(kh),cos(kh)];
 return (x,y)=>{const dx=x-kO[0],dy=y-kO[1],al=dx*kd[0]+dy*kd[1],ac=dx*kd[1]-dy*kd[0];return !(ac>9.2&&al>-40)}})();
