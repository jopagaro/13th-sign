// ---------- LIBRA, 10:05 PM: the race to Orpheus (steps.js), its lines ----------
// Two lines, the harbor's and the hill's, each of this road's ordinary kind ({T, HD}: a point a metre from roadStart, see route.js), so the kit's
// at(), heading() and height() read them as they read Keep Up's (route.js lineOf: RACE.line while the race is on). Race metres run from the grid in
// Beaumont Street, 64 m west of number 13's door, facing east; a little of the street behind the grid (negative metres) is where the cars turn round.
//   0 to 205        Beaumont Street east, past number 13, to the stone piers at its mouth
//   205 to 236      left onto the cliff road (Keep Up's), north
//   236 to 1588     Keep Up's road: the shelf, Ascension Bridge, to its far end (Keep Up's metre 6200). There the road divides:
//   harbor          Keep Up's road on: down the ramp past the yards, Meridian Street (its tram rails), the corner at 7700, Union Street north
//   hill            right, over Signal Hill: the tram route, steep, narrow, 4 % up to the crest and 12 % down, then the last 120 m of Keep Up's
//                   side street at 7570 into Meridian Street (Keep Up's metre 7584: the two lines are one again)
//   then            Union Street past the square in front of City Hall to the crossing at Keep Up's 8745, right into Orpheus's street (Scorpio's,
//                   ocity.js), the finish at the kerb outside Orpheus, on to the quay at the end of the street
const RACE=(()=>{
 const G0=5040,FK=6200,J=7584,CR=8745,R1=20,R2=14,R3=14;
 // ---- world points
 const P=[];const add_=p=>P.push(p);
 // Beaumont Street, the street's own line, from its far end (the cross street, where the cars turn) east to the piers, straight on its centre
 const BY=atL(ML,4900)[1],bz=heightL(ML,4900);
 for(let m=G0+60;m>=4846;m--)add_([atL(ML,m)[0],BY,heightL(ML,m)]);
 const xE=atL(KL,4848)[0]-R1;for(let x=atL(ML,4846)[0]+1;x<=xE;x++)add_([x,BY,bz]);
 // left onto Keep Up's road: a quarter circle to its line (Keep Up's 4848 or so)
 const kz=heightL(KL,4848);for(let i=1;i<=40;i++){const a=i/40*PI/2;add_([xE+R1*sin(a),BY+R1-R1*cos(a),mix(bz,kz,i/40)])}
 const k0=(()=>{let k=4840;while(atL(KL,k)[1]<BY+R1)k+=.25;return k})();
 const common=P.length;
 // ---- the harbor: Keep Up's road from k0 to the crossing
 const kl=(a,b,out)=>{for(let k=a;k<=b;k++)out.push(atL(KL,k))};
 // ---- the hill: right off Keep Up's road at FK, east over Signal Hill, down Keep Up's side street at 7570 into Meridian Street
 const HILL={h1:90,L1:110,L2:120};
 const ease_=(a,b,x)=>sm(a,b,x);
 const hillXY=(()=>{const o=atL(KL,FK),T=atL(KL,7570,130),u=[sin(HILL.h1*PI/180),cos(HILL.h1*PI/180)],v=[sin(PI/6),cos(PI/6)];
  const seg=(h0,h1,L)=>{let x=0,y=0;for(let i=0;i<L;i++){const h=(h0+(h1-h0)*ease_(0,L,i+.5))*PI/180;x+=sin(h);y+=cos(h)}return [x,y]};
  const b1=seg(0,HILL.h1,HILL.L1),b2=seg(HILL.h1,30,HILL.L2),R=[T[0]-o[0]-b1[0]-b2[0],T[1]-o[1]-b1[1]-b2[1]],det=u[0]*v[1]-u[1]*v[0];
  const S1=(R[0]*v[1]-R[1]*v[0])/det,S2=(u[0]*R[1]-u[1]*R[0])/det,L=HILL.L1+S1+HILL.L2+S2,out=[];let x=o[0],y=o[1];
  // heading along the hill road, metre by metre
  const hd=t=>t<HILL.L1?HILL.h1*ease_(0,HILL.L1,t):t<HILL.L1+S1?HILL.h1:t<HILL.L1+S1+HILL.L2?HILL.h1+(30-HILL.h1)*ease_(HILL.L1+S1,HILL.L1+S1+HILL.L2,t):30;
  for(let t=0;t<=L;t++){out.push([x,y]);const h=hd(t+.5)*PI/180;x+=sin(h);y+=cos(h)}
  // close the last few centimetres onto the side street
  const e=[T[0]-out[out.length-1][0],T[1]-out[out.length-1][1]];out.forEach((p,i)=>{p[0]+=e[0]*i/(out.length-1);p[1]+=e[1]*i/(out.length-1)});
  return {pts:out,L,S1,S2}})();
 // the hill's height: with Keep Up's road for the first 45 m (the two carriageways side by side, the same tarmac), then up at 4 % to a crest
 // 10 m over the bridge (43 m over the yards), along the top past the houses, and down at up to 12 % through the bend to the side street,
 // which is downtown's level
 const HZ=(()=>{const z0=heightL(KL,FK),c=cityZ,L=hillXY.L,top=z0+10;
  const K_=[[0,z0],[45,heightL(KL,FK+45)],[330,top],[470,top],[990,c],[L+400,c]];
  return t=>{if(t<45)return heightL(KL,FK+t);let i=0;while(i<K_.length-2&&t>K_[i+1][0])i++;const [a,za]=K_[i],[b,zb]=K_[i+1];return mix(za,zb,sm(a,b,t))}})();
 const hillPts=hillXY.pts.map((p,t)=>[p[0],p[1],HZ(t)]);
 // Keep Up's side street at 7570 (city.js ctySide: A(v,x) = Keep Up's at(7570 + v, x)), from its far end to the corner, then right into Meridian Street
 const side=[];for(let x=129;x>=R2;x--)side.push(atL(KL,7570,x));
 const corner=atL(KL,7570),dA=[sin(PI/6),cos(PI/6)],dB=[sin(PI*2/3),cos(PI*2/3)],cc=[corner[0]-dA[0]*R2+dB[0]*R2,corner[1]-dA[1]*R2+dB[1]*R2];
 // a right turn of radius R2 from heading 30 to 120 degrees: the centre is R2 to the right of where it starts
 for(let i=1;i<40;i++){const h=PI/6+i/40*PI/2;side.push([cc[0]-R2*cos(h),cc[1]+R2*sin(h),cityZ])}
 // ---- Union Street to the crossing, right into Orpheus's street (ocity.js: Scorpio's metres, -80 at the quay, 156 the crossing)
 const tail=out=>{kl(J,CR-R3,out);const o=atL(KL,CR),a=headingL(KL,CR),c=[o[0]-sin(a)*R3+cos(a)*R3,o[1]-cos(a)*R3-sin(a)*R3];
  for(let i=1;i<40;i++){const h=a+i/40*PI/2;out.push([c[0]-cos(h)*R3,c[1]+sin(h)*R3,cityZ])}
  // Orpheus's street, Scorpio's line in this world, from the corner to the quay
  for(let t=156-R3;t>=-72;t--)out.push(OCITY.at(t));
  return out};
 // ---- a list of points to a line a metre a point from roadStart (the first point is metre -60)
 function line(pts){
  const T=[pts[0].slice()];let acc=0;
  for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],d=hypot(b[0]-a[0],b[1]-a[1]);if(d<1e-6)continue;let u=0;
   while(acc+d-u>=1){u+=1-acc;acc=0;const q=u/d;T.push([mix(a[0],b[0],q),mix(a[1],b[1],q),mix(a[2],b[2],q)])}acc+=d-u}
  const HD=new Float64Array(T.length);for(let i=0;i<T.length;i++){const a=T[max(0,i-1)],b=T[min(T.length-1,i+1)];HD[i]=atan2(b[0]-a[0],b[1]-a[1])}
  for(let i=1;i<HD.length;i++){while(HD[i]-HD[i-1]>PI)HD[i]-=TAU;while(HD[i]-HD[i-1]<-PI)HD[i]+=TAU}
  return {T,HD}}
 const base=P.slice(0,common),harbor=base.slice(),hill=base.slice();
 kl(Math.ceil(k0),FK,harbor);kl(Math.ceil(k0),FK-1,hill);
 kl(FK+1,J-1,harbor);hill.push(...hillPts.slice(1),...side);
 tail(harbor);tail(hill);
 const LB=line(harbor),LH=line(hill);
 // where Keep Up's metres are on each line (for what is drawn: world.js chunks have Keep Up's metres), and the marks in race metres
 const near=(L,p,from=0)=>{let b=1e18,bi=from;for(let i=from;i<L.T.length;i++){const d=(L.T[i][0]-p[0])**2+(L.T[i][1]-p[1])**2;if(d<b){b=d;bi=i}}return bi+roadStart};
 const M={fork:near(LB,atL(KL,FK)),jB:near(LB,atL(KL,J)),jH:near(LH,atL(KL,J)),crossB:near(LB,atL(KL,CR)),crossH:near(LH,atL(KL,CR)),k0:near(LB,atL(KL,k0))};
 M.mouth=G0-4846;
 // ---- each line, metre by metre: which surface the car is on (for world.js: the head lamps' pool on the road, which is drawn in the road's own
 // metres, and which of Keep Up's pieces are in view, which go by Keep Up's metres), and how wide it is
 //   kind 0 Beaumont Street (this road's ML, the other way), 1 Keep Up's road, 2 the hill's own road, 3 a corner or a side street, 4 Orpheus's street
 const SC0=142;   // Scorpio's metre where Orpheus's street starts on these lines (156 - R3)
 function survey(L,isHill){
  const n=L.T.length,kind=new Uint8Array(n),k=new Float32Array(n),u=new Float32Array(n),sc=new Float32Array(n).fill(-1e4);
  const o0=OCITY.at(SC0),kA=atL(KL,4848);let j=4700,i0=-1;
  for(let i=0;i<n;i++){const s=i+roadStart,p=L.T[i];
   // nearest Keep Up metre (a walk along Keep Up's line from the last one)
   let b=(atL(KL,j)[0]-p[0])**2+(atL(KL,j)[1]-p[1])**2;for(;;){const d=(atL(KL,j+1)[0]-p[0])**2+(atL(KL,j+1)[1]-p[1])**2;if(d<b){b=d;j++}else break}
   for(let g=j-1;g>4700;g--){const d=(atL(KL,g)[0]-p[0])**2+(atL(KL,g)[1]-p[1])**2;if(d<b){b=d;j=g}else break}
   // how far off Keep Up's line, square to it (its points are a metre apart, these are not on them)
   const A_=atL(KL,j-1),B_=atL(KL,j+1),dl=hypot(B_[0]-A_[0],B_[1]-A_[1]),off=abs((B_[0]-A_[0])*(p[1]-A_[1])-(B_[1]-A_[1])*(p[0]-A_[0]))/dl;
   const tq=((p[0]-A_[0])*(B_[0]-A_[0])+(p[1]-A_[1])*(B_[1]-A_[1]))/dl;k[i]=j-1+tq;
   if(s<=M.mouth){kind[i]=0;u[i]=G0-s;k[i]=G0-s}
   else if(i0<0&&hypot(p[0]-o0[0],p[1]-o0[1])<.6)i0=i;
   if(s>M.mouth){if(i0>=0&&i>=i0){kind[i]=4;sc[i]=SC0-(i-i0)}else if(isHill&&s>M.fork&&s<M.fork+hillXY.L){kind[i]=2;u[i]=6745+(s-M.fork)*.94}else if(off<.3){kind[i]=1;u[i]=k[i]}else kind[i]=3}}
  return {kind,k,u,sc,o:i0+roadStart}}
 const SB=survey(LB,0),SH=survey(LH,1);LB.sv=SB;LH.sv=SH;
 // a line's half width for the car's middle: Beaumont Street 5 m to the kerb, Keep Up's road its own, the hill 5 m, Orpheus's street two lanes
 const halfOf=(L,s)=>{const i=clamp(floor(s)-roadStart,0,L.T.length-1),v=L.sv,kd=v.kind[i];
  return kd===0?4.1:kd===1?(s>M.fork&&s<M.fork+110?4.7:paved(v.k[i])-.9):kd===2?4.1:kd===4?3.4:4.1};
 // Scorpio's metres and side on Orpheus's street to this line's and back (x: Scorpio's is to the north, this line's to the south)
 const fromSc=(L,s,x=0)=>[L.sv.o+(SC0-s),-x],toSc=(L,s,x=0)=>[SC0-(s-L.sv.o),-x];
 return {G0,FK,J,CR,LB,LH,M,HILL,hillXY,HZ,hillPts,line,near,halfOf,fromSc,toSc,SC0}})();
