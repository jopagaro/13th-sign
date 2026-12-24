// ---------- THE LONG WAY HOME ----------
// Sunday night into Monday, 16 October 2006, two in the morning to twenty past seven. The last race: Eli's red 911 against Marina's silver car (Aria's
// model painted silver, as on the Elysium and observatory pages), from the observatory's gate on top of Conrad's mountain to Redwood Academy.
// Six roads joined inside things (writing/sunday/README.md, "No cuts"): Conrad's road down into the fog; out of the fog bank at the docks, past Siberia;
// through a pier shed onto the waterfront past Altair; a tunnel through the headland to the coast road, where it begins to get light; a bank of sea fog,
// and out of it on the bridge approach; then Going Home's road (../going-home), unchanged: Ascension Bridge, the tunnels, Blackwood Pass, the Academy gates.
// The finish is the Academy gates; both cars roll on up the lane and stop in the turnout short of the Lodge Gate, where ../../opening/monday.js starts.
// The line of metres: s < JB is this page's own (the four new legs, laid out in LEGPLAN below); from JB on it is Going Home's line, the same shape and
// the same place in the world, so its bridge, mountain, pass and school (../going-home/landmarks.js, ../going-home/school.js) are built from it as they are.
// What is drawn is chosen by where the car is (ZONES, legs.js): each leg's scenery only on its own leg, so the joins can change the whole world inside them.
const MARINA_SILVER=paintFinish([.55,.56,.58],{flake:.5,rims:'silver',chrome:true});
const JB=560;                                   // the join to Going Home's road: its bridge approach, as the sea fog clears
const FINISH=5480,STOPS=5866.4;                 // the flag at the Academy gates (Going Home's M.gate); where Eli's car stands still, in the turnout
// ---------- the new legs, as driven: ['s',metres] straight, ['c',metres,degrees + right] a smooth bend, ['m',metres] Conrad's road down from the top
// (../capricorn/mountain.js), each piece with the height it ends at (z: metres, or null to keep on). Built forward from the summit, then turned and put
// in place so that it runs into Going Home's line at JB.
const MTNDOWN=3790;                             // how much of Conrad's road is driven before the fog takes it (corner nineteen comes at about .38 of the leg)
const LEGPLAN=[
 ['pre',  [['s',60]]],                                                                          // behind the grid, on the summit
 ['top',  [['s',72]]],                                                                          // the gate to the top of Conrad's road
 ['mtn',  [['m',MTNDOWN]]],                                                                    // thirty-one corners, the other way, down into the fog
 ['fog',  [['c',130,18],['s',60],['c',110,-24]]],                                               // J1: the fog bank
 ['docks',[['s',300],['c',140,12],['s',140],['c',140,-12],['s',160],['c',130,-46],['s',260],['c',110,30],['s',240],['c',120,-18],['s',100]]],   // Kessler Street first (gentle, as street() was built for)
 ['shed', [['s',170]]],                                                                         // J2: the pier shed
 ['water',[['s',120],['c',260,24],['s',260],['c',380,-38],['s',240],['c',300,30],['s',190]]],
 ['tunnel',[['c',150,-16],['s',150]]],                                                          // J3: through the headland
 ['coast',[['s',140],['c',170,34],['s',210],['c',200,-52],['s',140],['c',150,64],['s',240],['c',240,-34],['s',180],['c',190,46],['s',260],['c',220,-40],['s',190],['c',160,22],['s',230]]],
 ['sea',  [['c',120,-8],['s',90]]]];                                                            // J4: the sea fog, out of it at JB
const finish=FINISH,track=[],trackEnd=6020,seaZ=-5;
const {ceil}=Math;
let seed=1906;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
// Fixed lattice noise. Nothing here uses the shared random stream.
const hsh=(i,j)=>{let v=sin(i*127.1+j*311.7)*43758.5453;return v-floor(v)};
function vn(x,y){let i=floor(x),j=floor(y),u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return mix(mix(hsh(i,j),hsh(i+1,j),u),mix(hsh(i,j+1),hsh(i+1,j+1),u),v)}
// Going Home's line (its world.js, word for word): bends, heights, and the place of every metre. Only s >= JB is used.
const GH_=(()=>{
 const rs=-160,turns=[[110,250,.2],[290,430,-.2],[600,930,-1.5708],[2200,2430,.8],[2520,2740,-.55],[2860,3040,.5],
  [3090,3230,-.62],[3250,3410,.78],[3470,3572,2.72],[3640,3780,-.52],[3810,3950,.46],[4040,4146,-2.84],
  [4220,4360,.56],[4385,4520,-.62],[4640,4742,2.62],[4820,4980,-.72],[5020,5200,.52],[5230,5400,-.46],[5522,5662,.5934],[5682,5802,-.384]];
 const bend=t=>{t=clamp(t);const f=.28;return t<f?t*t/(2*f*(1-f)):t<1-f?(t-f/2)/(1-f):1-(1-t)*(1-t)/(2*f*(1-f))};
 const pts=[[-400,0],[520,0],[1090,38],[1630,50],[2170,42],[2480,53],[3050,71],[3500,108],[3950,145],[4110,144.5],[4700,206],[5200,246],[5480,258],[5812,264],[6300,264]];
 const raw=s=>{for(let i=1;i<pts.length;i++)if(s<=pts[i][0]){let [a,p]=pts[i-1],[b,q]=pts[i];return mix(p,q,clamp((s-a)/(b-a)))}return pts[pts.length-1][1]};
 const hd=[],hz=[];for(let j=rs-4;j<=trackEnd+4;j++){let h=0;for(let [a,b,y] of turns)h+=y*bend((j-a)/(b-a));hd.push(h);let z=0,w=0;for(let d=-60;d<=60;d+=4){let k=1-abs(d)/64;z+=raw(j+d)*k;w+=k}hz.push(z/w)}
 const tb=(T,s)=>{let u=clamp(s-rs+4,0,T.length-1.001),i=floor(u);return mix(T[i],T[i+1],u-i)},H=s=>tb(hd,s),Z=s=>tb(hz,s);
 const P=[];{let tx=0,ty=rs;for(let j=rs;j<=trackEnd;j++){P.push([tx,ty,Z(j)]);let h=H(j+.5);tx+=sin(h);ty+=cos(h)}let o=P[-rs].slice();for(let p of P){p[0]-=o[0];p[1]-=o[1]}}
 return {H,Z,P:s=>P[clamp(round(s)-rs,0,P.length-1)]}})();
const GH=lwhRelay(GH_);   // w3-head: with the shared Ascension Head's way through in it, from 2200 to 2760 (head.js)
// the new legs: headings and heights a metre at a time, forward from the summit
const LEGS={},FH=[],FZ=[];
{const R=PI/180,MZ=MTN.at(MTN.len-MTNDOWN)[2]-7.5;   // Conrad's road is let down so that the fog bank runs out at the docks' height
 let h=0,z=MTN.top[2]-MZ;const add=(dh,zz)=>{h+=dh;FH.push(h);FZ.push(zz)};
 for(const [id,plan] of LEGPLAN){const a=FH.length;
  for(const it of plan){
   if(it[0]==='s')for(let i=0;i<it[1];i++)add(0,z);
   else if(it[0]==='c'){const L=it[1],d=it[2]*R;for(let i=0;i<L;i++){const t=(i+.5)/L;add(d/L*2*sin(PI*t)**2,z)}}
   else if(it[0]==='m'){const h0=MTN.at(MTN.len)[3]+PI;for(let i=0;i<it[1];i++){const p=MTN.at(MTN.len-i-.5);FH.push(h+(p[3]+PI-h0));FZ.push(p[2]-MZ)}h=FH[FH.length-1];z=FZ[FZ.length-1]}}
  LEGS[id]={a,b:FH.length}}
 // heights of the rest: the fog bank runs down to the docks (2.5), flat docks, shed and waterfront, up through the headland to the coast road, which
 // rises and falls on its cliffs; then down to the bridge approach's own height at JB, with its grade
 const n=FH.length,zj=GH.Z(JB),gj=GH.Z(JB+1)-GH.Z(JB-1);
 const L=LEGS,zat=i=>{const fz=(L.fog.b-L.fog.a);if(i<L.fog.a)return FZ[i];
  if(i<L.fog.b){const t=(i-L.fog.a)/fz;return mix(FZ[L.fog.a-1],2.5,t*t*(3-2*t))}
  if(i<L.tunnel.a)return 2.5;
  if(i<L.coast.a){const t=(i-L.tunnel.a)/(L.coast.a-L.tunnel.a);return mix(2.5,6.5,t*t*(3-2*t))}
  // the coast road: along the top of the beach first (Coralie's fire), then up on to the cliffs and along them, then down to the bridge approach
  const c=i-L.coast.a,cl=L.coast.b-L.coast.a;let zz=6.5+32*sm(420,1000,c)+12*sin(c*.0042+.4)*sm(900,1300,c)-7*sin(c*.0091)*sm(1000,1400,c);
  // down to the bridge approach: kept a few metres over the water until the sea fog, where it settles on the approach's own height (the grade carried
  // back from JB fell below the sea here, and the cliff side stood up out of the water as a wall)
  zz=mix(zz,zj+3.5*(1-sm(n-200,n-20,i)),sm(cl-640,cl+40,c));return zz};
 const ZZ=[];for(let i=0;i<n;i++)ZZ.push(zat(i));
 // a little smoothing where the pieces meet (not on Conrad's road, which has its own)
 for(let i=0;i<n;i++)FZ[i]=i<L.mtn.b?ZZ[i]:(()=>{let a=0,w=0;for(let d=-30;d<=30;d+=3){const k=1-abs(d)/33;a+=ZZ[clamp(i+d,0,n-1)]*k;w+=k}return a/w})();
 for(let i=n-40;i<n;i++)FZ[i]=mix(FZ[i],zj+gj*(i-n+1),sm(n-40,n-1,i));
 const dh=GH.H(JB)-FH[n-1];for(let i=0;i<n;i++)FH[i]+=dh}
const FL=FH.length,roadStart=JB-FL;              // FH[i] is s = roadStart + i; the last of them is JB
for(const k in LEGS){LEGS[k].a+=roadStart;LEGS[k].b+=roadStart}
const S0=LEGS.top.a;                              // the start line: the observatory's gate
// Section marks, metres along the road. Going Home's own (gate: the Academy gates; lodge: the Lodge Gate, campus (0, -57)) and this page's
// w3-head: the deck is Keep Up's from 930 (its 6170) to 2220 (its 4880), its towers at 1200 and 1950; land: where this page's own road begins again,
// at the end of the piece's old bore (LWH.A); no toll plaza; the first tunnel from the 1911 portal (was deck 1090, towers 1250, 2010, land 2170, toll 2226, tunnel 2480)
const M={ramp:520,deck:LWH.deck,towerA:LWH.s0-(5900-4872),towerB:LWH.s0-(5150-4872),land:LWH.A,toll:-1e4,tun1:[LWH.A-46,2760],tun2:[2850,3050],pass:3050,gate:5480,lodge:5880,
 top:LEGS.mtn.a,fog:LEGS.fog.a,j1:(LEGS.fog.a+LEGS.fog.b)/2,docks:LEGS.docks.a,shed:LEGS.shed.a,j2:(LEGS.shed.a+LEGS.shed.b)/2,water:LEGS.water.a,
 tunnel:LEGS.tunnel.a,j3:(LEGS.tunnel.a+LEGS.tunnel.b)/2,coast:LEGS.coast.a,sea:LEGS.sea.a,j5:2620};
const inTunnel=s=>s>=M.tun1[0]&&s<M.tun1[1]||s>=M.tun2[0]&&s<M.tun2[1]||s>=LEGS.tunnel.a+20&&s<LEGS.tunnel.b-30;
const hairpins=[[3470,3572,1],[4040,4146,-1],[4640,4742,1]];
const table=T=>s=>{for(let i=1;i<T.length;i++)if(s<=T[i][0]){let [a,p]=T[i-1],[b,q]=T[i];return s<=a?p:mix(p,q,sm(a,b,s))}return T[T.length-1][1]};
const hd=[],hz=[];
for(let j=roadStart-4;j<=trackEnd+4;j++){if(j<JB){const i=clamp(j-roadStart,0,FL-1);hd.push(FH[i]);hz.push(FZ[i])}else{hd.push(GH.H(j));hz.push(GH.Z(j))}}
const tab=(T,s)=>{let u=clamp(s-roadStart+4,0,T.length-1.001),i=floor(u);return mix(T[i],T[i+1],u-i)};
const heading=s=>tab(hd,s),height=s=>tab(hz,s);
// Slope of the road, rise over run. The car feels it (uphill() below).
const grade=s=>(height(s+1)-height(s-1))*.5;
{const back=[];let p=GH.P(JB);for(let j=JB;j>roadStart;j--){back.push([p[0],p[1],height(j)]);const h=heading(j-.5);p=[p[0]-sin(h),p[1]-cos(h)]}back.push([p[0],p[1],height(roadStart)]);
 for(let i=back.length-1;i>0;i--)track.push(back[i]);for(let j=JB;j<=trackEnd;j++){const q=GH.P(j);track.push([q[0],q[1],height(j)])}}
lwhPlace();LWH.out=lwhOut();   // w3-head: the shared head on the line's deck end; where the line leaves its land
function at(s,x=0,z=0){const i=clamp(floor(s)-roadStart,0,track.length-2),a=track[i],b=track[i+1],q=s-floor(s);return [mix(a[0],b[0],q)+x*(b[1]-a[1]),mix(a[1],b[1],q)-x*(b[0]-a[0]),mix(a[2],b[2],q)+z]}
const surface=(s,x,yaw)=>mm(tr(at(s,x)),mm(rz(-heading(s)-yaw),rx(atan(grade(s)))));
// How far the car's centre may go, and where the paved surface ends: street, approach, four-lane deck, two-lane pass, drive, lane.
const ghLimit=table([[-400,6],[500,6],[590,4.1],[900,4.1],[960,6.6],[LWH.s0,6.6],[LWH.s0+34,2.8],[LWH.A,2.7],[LWH.A+40,4.61],   // w3-head: the shared head (round the island, the old road's cutting and bore)
 [5881,4.61],[5884,14],[6300,14]]);
const ghWide=table([[-400,7.4],[500,7.4],[590,5.35],[900,5.35],[960,7.6],[LWH.s0,7.6],[LWH.s0+34,4.15],[LWH.A,4.15],[LWH.A+40,6.2],[5852,6.2],[5870,11.2],[6300,11.2]]);   // the lane widens to the Lodge Gate apron, as Keep Up's does
// the new legs: the paved half width and the half the car may use, by leg, eased over 40 m where one becomes the next
const upMtn=s=>MTN.len-(s-LEGS.mtn.a);          // a metre of the descent as a metre of Conrad's climb (../capricorn/mountain.js counts up from his barrier)
const LEGW={pre:[4.2,3.4],top:[4.2,3.4],fog:[5.2,4.3],docks:[7.4,6],shed:[5.6,4.7],water:[7.4,6],tunnel:[6.2,4.61],coast:[5.4,4.5],sea:[6.0,4.8]};
function legOf(s){for(const k in LEGS)if(s<LEGS[k].b)return k;return 'gh'}
function frontW(s,j){const k=legOf(s);if(k==='mtn')return j?MTN.half(upMtn(s))-.72:MTN.half(upMtn(s));return LEGW[k]?LEGW[k][j?1:0]:j?ghLimit(s):ghWide(s)}
function frontEase(s,j){const k=legOf(s),L=LEGS[k];if(!L)return frontW(s,j);let v=frontW(s,j);
 if(s<L.a+40&&k!=='pre'){const w0=frontW(L.a-1,j);v=mix(w0,v,sm(L.a-1,L.a+40,s))}return v}
const roadLimit=s=>s<JB?mix(frontEase(s,1),ghLimit(JB+40),sm(JB-50,JB+40,s)):s<JB+40?mix(frontEase(JB-1,1),ghLimit(s),sm(JB-50,JB+40,s)):ghLimit(s);
const roadWide=s=>s<JB?mix(frontEase(s,0),ghWide(JB+40),sm(JB-50,JB+40,s)):s<JB+40?mix(frontEase(JB-1,0),ghWide(s),sm(JB-50,JB+40,s)):ghWide(s);
// Marina reads the player (racekit README, "A long duel"): to the last tunnel she keeps to a script of gaps (she leads off the top, he gets by on the docks,
// she has him again on the waterfront and the coast, the bridge is close); on the pass it is a race, at a little under a clean line, and the better driver wins.
const DUEL={free:2850,pace:.85,mercy:.15,chase:.3,memory:10,script:[[S0,9],[S0+700,16],[S0+2200,12],[LEGS.fog.a,15],[LEGS.docks.a+300,6],[LEGS.docks.a+900,-7],[LEGS.docks.b,-4],
 [LEGS.water.a+300,6],[LEGS.water.b,12],[LEGS.coast.a+600,16],[LEGS.coast.b-400,9],[JB+400,4],[1700,-5],[2400,6],[2850,5],[1e5,5]]};
const ROUTE={id:'pisces',title:'THE LONG WAY HOME',place:'Conrad\u2019s Mountain',region:'NORTHERN CALIFORNIA    /    OCTOBER 2006',when:'2 : 0 0   A M',length:FINISH,mode:'race',music:.62,people:true,flyby:5.5,
 half:s=>roadLimit(s),startX:-1.5,stop:STOPS,corner:560,fog:130,
 opponents:[{name:'Marina',kind:'car',mesh:'carreragt',driver:'rd_marina',color:MARINA_SILVER,lane:1.4,amp:.25,grid:[9,1.55],duel:DUEL}],   // grid: metres from the start line, in the kit's own count (story.js puts the start at S0)
 // Eli at the wheel in his own clothes (eliday, as on Capricorn and the observatory road); Vera, Gemma and her two on motorcycles (rider: true packs them);
 // the people on Altair's pavement; Alexander on his car, Coralie on the beach, Grant at his gate and Pembroke in his chair at the Lodge Gate
 cars:[{driver:'eliday'}],walkers:[{driver:'v_alexander'},{driver:'w_coralie'},{driver:'v_grant'},{driver:'w_pemtux'},{driver:'f_m1'},{driver:'f_m2'},{driver:'f_m3'},{driver:'f_w1'},{driver:'f_w2'},{driver:'f_w3'},{driver:'f_altairdoor'}],
 props:[{mesh:'tourer'}],   // the Jaguar at the Lodge Gate (../../opening/monday.js JAG)
 rider:true,escorts:[{name:'Vera',kind:'bike'},{name:'Gemma',kind:'bike',mesh:'r1'},{name:'Theo',kind:'bike',mesh:'cbr'}],
 checkpoints:[M.j1,M.j2,M.j3,JB,M.j5],tunnels:[[LEGS.tunnel.a+20,LEGS.tunnel.b-30],[LWH.A-46,2760],[2850,3050]],
 sections:[[S0,'Conrad\u2019s Mountain'],[M.j1,'The Docks'],[M.j2,'The Waterfront'],[M.j3,'Ocean Beach'],[JB,'Ascension Bridge'],[M.j5,'Blackwood Pass'],[FINISH-560,'Redwood Academy']],
 air:s=>airAt(s),sky:'night'};
// The campus (../../docs/CAMPUS.md: x east, y north, z up, metres from the armillary sphere in the quad) on this road: the Lodge Gate (0, -57) at M.lodge,
// campus north along the road. From 78 m short of the gate the road is straight, so there campus (X, Y) is road (s = M.lodge + 57 + Y, x = X).
const CAMPUS=(()=>{const o=at(M.lodge),h=heading(M.lodge);return {o,h,f:[sin(h),cos(h)],r:[cos(h),-sin(h)]}})();
const campusAt=(X,Y,Z=0)=>{const {o,f,r}=CAMPUS,a=Y+57;return [o[0]+f[0]*a+r[0]*X,o[1]+f[1]*a+r[1]*X,o[2]+Z]};
const toCampus=(x,y)=>{const {o,f,r}=CAMPUS,dx=x-o[0],dy=y-o[1];return [dx*r[0]+dy*r[1],dx*f[0]+dy*f[1]-57]};
const campus=campusAt(0,0);
// ---------- the mountain ----------
// A tilted plane fitted to the road, bent so that the road always lies on it, with the ridge over the tunnels and a shore on the bay side.
const spine=[];for(let s=M.land+6;s<=trackEnd;s+=6)spine.push([...at(s),s]);
const plane=(()=>{let n=0,c=[0,0,0],xx=0,xy=0,yy=0,xz=0,yz=0;for(const p of spine){if(p[3]<3050)continue;n++;for(let i=0;i<3;i++)c[i]+=p[i]}c=c.map(v=>v/n);
 for(const p of spine){if(p[3]<3050)continue;const [x,y,z]=sub(p.slice(0,3),c);xx+=x*x;xy+=x*y;yy+=y*y;xz+=x*z;yz+=y*z}
 const D=xx*yy-xy*xy,a=(xz*yy-yz*xy)/D,b=(yz*xx-xz*xy)/D;return (x,y)=>c[2]+a*(x-c[0])+b*(y-c[1])})();
const shoreX=y=>-1398+560*sm(1000,1900,y)-260*sm(760,300,y)+46*(vn(y*.011,3)-.5);
// Nearest point of the road: [distance, s, side]
function nearRoad(x,y){let b=1e9,k=0;for(let i=0;i<spine.length;i++){const p=spine[i],d=(p[0]-x)**2+(p[1]-y)**2;if(d<b)b=d,k=i}
 const p=spine[k],s0=p[3],h=heading(s0),dx=x-p[0],dy=y-p[1],along=dx*sin(h)+dy*cos(h),s=clamp(s0+clamp(along,-4,4),M.land,trackEnd),c=at(s),e=dx*cos(h)-dy*sin(h);
 return [hypot(x-c[0],y-c[1]),s,e<0?-1:1]}
const cutReach=x=>4+clamp((abs(x)-8)*2.6,0,62);
// The ridge the two bores go through: metres above the road, with a V-shaped cutting at every portal and a ravine between them
function ridge(s,x){const a=abs(x),[A,B]=M.tun1,[C,D]=M.tun2;let d=max(min(LWH.ridge?B-s:s-A,B-s),min(s-C,D-s))+cutReach(x);   // w3-head: no mouth at the head's end (LWH.ridge)
 if(d<=0)return 0;
 let n=(vn(s*.045+7,x*.045)-.5)*20+(vn(s*.16,x*.16+3)-.5)*6,crag=(vn(s*.43+1,x*.43)-.5)*3.4;
 return max(0,(10*(1-exp(-d/3.5))+50*sin(min(d,105)/105*PI/2))*(1-.8*sm(110,230,a))+n*sm(5,28,d)+crag*sm(1,6,d)*sm(8.5,11,a+max(0,d-9)))}
function ground(x,y,rough=1){return lwhGround(x,y,ground0(x,y,rough))}   // w3-head: none under the shared head's land, up to it at its edges
function ground0(x,y,rough=1){
 const [d,s,e]=nearRoad(x,y);let r=0,w=0;
 for(let i=0;i<spine.length;i+=2){const p=spine[i],q=1/((p[0]-x)**2+(p[1]-y)**2+30)**1.6;if(p.r===undefined)p.r=p[2]-plane(p[0],p[1]);r+=p.r*q;w+=q}
 const c=at(s),zr=c[2],W=roadWide(s),base=plane(x,y);
 let h=base+r/w,up=h-zr,n=(vn(x*.012,y*.012)-.5)*34*sm(40,190,d)+(vn(x*.045+9,y*.045)-.5)*9*sm(12,50,d)+(vn(x*.19,y*.19+4)-.5)*2.6*sm(W+1,W+9,d)*rough;
 // beside the road the natural slope is cut into a bank on the high side and drops off on the low side
 const cut=up>0?2.6*sm(W+.8,W+4.5,d)*clamp(up*.8):-2.4*sm(W+1.6,W+7,d)*clamp(-up*.8);
 h=mix(zr-.06,h+cut+n,sm(W+.4,W+14,d));
 const R=s>M.tun1[0]-70&&s<M.tun2[1]+70?ridge(s,e*d):0;if(R>0)h=max(h,zr-1.2+R);
 // the outer slope falls clear of the sight line at the open views
 if(s<5100&&(e>0||d>60)&&d>W+3)for(const [p,hi,lo,sl] of openViews()){if(!sl)break;const dx=x-p[0],dy=y-p[1],q=hypot(dx,dy),a=atan2(dx,dy);if(q<1400&&a<hi+1&&a>lo-1)h=mix(h,min(h,p[2]-3-.125*q+q*1.1*max(0,a-hi,lo-a)),sm(W+3,W+12,d)*sm(1400,1000,q))}
 // the Academy (school.js): a little under the lawns either side of the lane, laid as Keep Up lays them; level under the campus and its forest floor;
 // and Summit Gas's yard cut into the slope
 {const sK=M.lodge-8-s,lz=zr+1.4*sm(20,70,d)+(vn(sK*.03-e*7,d*.05)-.5)*1.6*sm(14,40,d)-.4;h=mix(h,lz,sm(M.lodge-444,M.lodge-428,s)*sm(112,88,d)*sm(W-1,W+4,d));
  const c=toCampus(x,y),out=hypot(max(0,abs(c[0])-64),max(0,-62-c[1],c[1]-64));h=mix(h,CAMPUS.o[2]-.3,sm(44,0,out));
  if(gasSide(s,e))h=mix(h,min(h,min(zr,height(M.lodge-553))-1.2),sm(56,46,d))}
 const sh=shoreX(y)-x,near=sm(60,16,d);
 return max(seaZ-7,min(h,mix(seaZ+1+sh*.62+(vn(x*.05,y*.05)-.5)*12,h,max(near*sm(-14,-2,sh),sm(90,220,sh)))))
}
const skyline=[330,1180];// middle of downtown Port Aurelia, seen from the street, the approach and the pass
// ---------- surfaces ----------
const NL=12,N1=v=>Number(v).toFixed(3);
const noiseGL=`float h1(vec2 p){return fract(sin(dot(p,vec2(41.63,12.93)))*3864.7);}
float sq(float a){return a*a;}`;
const envPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec2 b;layout(location=2) in vec4 c;
uniform mat4 vp;out vec2 v;out vec3 w,co;flat out int k;
void main(){w=a;v=b;co=c.rgb;k=int(c.a);gl_Position=vp*vec4(a,1.);}`,`
in vec2 v;in vec3 w,co;flat in int k;
uniform sampler2D road,forest,bark,signs,hall;
uniform vec3 eye,hp,hdir,amb,fogc,sund,sunc;uniform vec4 car,lp[${NL}];uniform vec3 lc[${NL}];uniform float brake,time,day,dap;uniform vec4 fogd;uniform vec2 mist;
out vec4 frag;
${noiseGL}
// the low sun through the trunks: bands of light and shadow lying along the sun's way across the ground, broken where a crown is in the way
float shafts(vec3 w){vec2 sd=normalize(sund.xy+1e-4),pp=vec2(-sd.y,sd.x);float a=dot(w.xy,pp)/2.6,b=dot(w.xy,sd)/34.;
 float n=h1(vec2(floor(a),floor(b+.37*h1(vec2(floor(a),7.))))),e=fract(a);return mix(1.,smoothstep(.52,.6,n)*smoothstep(0.,.18,e)*smoothstep(1.,.82,e)*.9+.1,dap);}
float cone(vec2 d){float y=d.y;return smoothstep(1.6,3.3,y)*(1.-smoothstep(9.,37.,y))*exp(-sq(d.x/(1.95+.17*y)));}
vec3 bricks(vec2 p,vec3 c){float f=max(fwidth(p.x),fwidth(p.y)),r=floor(p.y/.085);vec2 q=vec2(fract(p.x/.24+mod(r,2.)*.5),fract(p.y/.085));
 float m=max(step(.93,q.x),step(.86,q.y)),a=h1(vec2(floor(p.x/.24+mod(r,2.)*.5),r));
 return c*mix(1.,mix(.72+.5*a,1.55,m*.75),1.-smoothstep(.02,.07,f))*(.62+.62*texture(road,p*.11).r);}
void main(){
float d=length(w-eye);
vec3 col=co,V=(eye-w)/d,N=normalize(cross(dFdx(w),dFdy(w))+vec3(1e-7));if(dot(N,V)<0.)N=-N;
if(k==2||k==15)N=normalize(vec3(V.xy*.6,.7));
// lamps close by
vec3 LT=vec3(0.),SP=vec3(0.);
float grain=texture(road,(k==1?v:w.xy)*.79).r,grit=texture(road,(k==1?v:w.xy)*.134).r;
if(k<11||k==14||k>15){
 vec3 wet=normalize(vec3((grain-.5)*.05,(grit-.5)*.05,1.));
 for(int i=0;i<${NL};i++){vec3 D=lp[i].xyz-w;float r2=dot(D,D);if(lp[i].w<=0.||r2>3600.)continue;vec3 l=D/sqrt(r2);
  float a=lp[i].w/(r2+9.)*(1.-smoothstep(1500.,3600.,r2)),nl=dot(N,l);
  LT+=lc[i]*a*(k==2?.55+.3*nl:max(.06,nl*.9+.1));
  if(k==1||k==28){vec3 h=normalize(l+V);SP+=lc[i]*pow(max(0.,dot(h,wet)),150.)*lp[i].w*.028/(1.+r2*.002);}
 }
}
// the Porsche's own head lamps on everything beside the road
vec3 HD=w-hp;float hy=dot(HD,hdir),hr=length(HD-hdir*hy);
float HL=car.w*smoothstep(.6,7.,hy)*exp(-sq(hr/(1.3+.24*hy)))*(1.-smoothstep(34.,125.,hy))*1.45*(.35+.65*smoothstep(7.,1.,HD.z-.05*hy));
vec3 hc=vec3(1.,.9,.7);
float moon=.62+.3*N.z+.3*max(0.,dot(N,vec3(-.44,.35,.82)));
float shf=shafts(w);vec3 sun=sunc*max(0.,dot(N,sund))*shf;
vec3 light=amb*moon+sun+LT+hc*HL*(k==2||k==15?.9:max(.12,-dot(N,hdir)*.8+.25));
bool done=false;
if(k==1){
 float x=v.x,y=v.y,L=co.r,W=co.b;
 float u=grit,b=texture(road,vec2(x*.852,y*.064)).r;
 // the new legs (y < JB): Conrad's road and the summit unlined; the docks and the waterfront streets; the tunnel and the coast a country road
 float fr=1.-step(${N1(JB)},y),mt=fr*(1.-step(${N1(LEGS.mtn.b+40)},y)),cr=fr*step(${N1(LEGS.tunnel.a)},y);
 float st=(1.-smoothstep(500.,560.,y))*(1.-fr)+fr*(1.-mt)*(1.-cr),br=smoothstep(${N1(M.deck-8)},${N1(M.deck+6)},y)*(1.-smoothstep(${N1(M.land-6)},${N1(M.land+8)},y));
 float tn=step(${N1(M.tun1[0])},y)*step(y,${N1(M.tun1[1])})+step(${N1(M.tun2[0])},y)*step(y,${N1(M.tun2[1])})+step(${N1(LEGS.tunnel.a+20)},y)*step(y,${N1(LEGS.tunnel.b-30)});
 float dr=smoothstep(${N1(M.lodge-1.5)},${N1(M.lodge-.5)},y),ln=0.;   // dr: the car park beyond the Lodge Gate (school.js), no lines
 float wtr=max(.0,(u*.78+grain*.22-.53)*3.)*(1.-.85*tn);
 float rou=.40+.61*u+.22*grain+.18*b;
 vec2 D=vec2(x-car.x,y-car.y);
 float refl=(.31+wtr*.79)*(1.-.6*tn);
 vec3 alb=mix(vec3(.132,.158,.204),vec3(.18,.183,.19),tn);
 alb*=1.-.49*smoothstep(L+.1,W,abs(x))*(1.-st);
 float width=max(.012,fwidth(x)),ax=abs(x);
 float yel=(1.-smoothstep(.052-width*.4,.061+width,abs(ax-.123)))*(1.-dr)*(1.-mt);
 float line=(1.-smoothstep(.06-width*.4,.071+width,abs(ax-L-.15)))*(1.-st)*(1.-dr)*(1.-mt);
 float broken=br*step(mod(y,9.),3.)*(1.-smoothstep(.05,.08+width,abs(ax-3.75)));
 float wear=.45+.65*smoothstep(.3,.62,u*.6+b*.4);
 alb=mix(alb,vec3(.9,.60,.161),yel*.83*wear);
 alb=mix(alb,vec3(.61,.66,.68),max(line,broken)*wear);
 // street: gutter, patched trenches, iron covers, the level crossing; stop bars
 float gut=st*smoothstep(W-.5,W-.42,ax);alb*=1.-.35*gut;
 float patchy=st*step(.62,h1(vec2(floor((x+2.)/2.8),floor(y/17.))))*step(.12,h1(vec2(floor(y/17.),3.)));alb*=1.-.3*patchy;
 float seam=st*smoothstep(.1,.0,abs(x-3.1-.14*sin(y*.21)))*.5+(1.-st)*br*smoothstep(17.86,17.99,mod(y,18.))*.8;alb*=1.-.45*seam;
 vec2 mh=vec2(x-1.9,mod(y+9.,61.)-30.);float mr=length(mh);alb=mix(alb,vec3(.06,.065,.075)*(1.+.6*step(.5,fract(mh.x*9.))*step(.5,fract(mh.y*9.))),st*smoothstep(.47,.44,mr));
 float stop=(step(abs(abs(y-262.)-11.5),.22)*step(0.,-x*sign(y-262.))+step(abs(abs(y-470.)-9.),.22)*step(0.,-x*sign(y-470.)))*(1.-fr);alb=mix(alb,vec3(.6,.62,.64),stop*wear*step(ax,W-.4));
 float zeb=step(abs(abs(y-262.)-14.2),1.1)*step(.5,fract(x*.72))*(1.-fr);alb=mix(alb,vec3(.58,.6,.62),zeb*wear*step(ax,W-.3));
 float rx=y-352.-x*.16,rail=smoothstep(.05,.03,abs(abs(abs(rx)-2.1)-.72))*st*(1.-fr);alb=mix(alb,vec3(.05,.052,.06),st*(1.-fr)*smoothstep(3.6,3.4,abs(rx))*.6);
 // old bridge deck joints, tunnel dust, leaves and needles on the pass, worn setts in the lane
 float pass=smoothstep(3070.,3110.,y)*(1.-dr),lv=texture(bark,vec2(x*.31,y*.21)).r*texture(road,v*.41).r;
 alb=mix(alb,vec3(.16,.085,.045),pass*smoothstep(.3,.42,lv)*smoothstep(L-2.2,W-.2,ax)*.8);
 vec2 sv=vec2(x/.17,y/.11);sv.x+=mod(floor(sv.y),2.)*.5;float sf=max(fwidth(sv.x),fwidth(sv.y));
 vec2 sf2=fract(sv);float joint=max(smoothstep(.86,.95,sf2.x),smoothstep(.82,.95,sf2.y))*(1.-smoothstep(.3,.9,sf));
 alb=mix(alb,vec3(.15,.145,.15)*(.65+.7*h1(floor(sv))*(1.-smoothstep(.3,.9,sf))),ln);alb*=1.-.6*joint*ln;
 alb=mix(alb,vec3(.1,.105,.115),dr*(1.-ln)*.5);
 float lanes=exp(-sq((abs(ax-L*.5)-.87)/.34))*.1*(1.-ln);
 vec3 a2=amb*1.18+sunc*max(0.,sund.z)*.95*shf+sunc*.06*shf*dap;
 col=alb*(rou-lanes)*(.73+.27*grain)*(a2+LT*1.7)+SP*refl*1.5;
 col+=tn*vec3(.83,.46,.17)*(.2+.2*exp(-sq((mod(y+6.,12.)-6.)*.36)))*(.5+refl);
 col+=vec3(.78,.86,1.)*rail*.2*(amb+LT);
 col+=vec3(.06,.08,.12)*refl*amb*(.4+br);
 {float c=cos(car.z),n=sin(car.z);D=vec2(c*D.x-n*D.y,n*D.x+c*D.y);}   // into the car's own frame: it turns right round in the car park
 col+=vec3(1.,.929,.736)*cone(D)*car.w*(.13+.31*u+.19*wtr)*(1.+.6*(yel+line)*wear);
 col+=vec3(.93,.034,.009)*exp(-sq((abs(D.x)-.6)*2.7)-sq((D.y+3.)/3.7))*(.31+brake*.56)*refl;
 col*=1.-.91*exp(-pow(abs(D.x)/1.08,4.)-pow(abs(D.y)/2.39,4.));
 done=true;
}else if(k==2){
 vec4 q=texture(forest,v);if(q.a<.33)discard;col=q.rgb*co;
}else if(k==3){col=co*texture(bark,v).r*1.25;}
else if(k==5){col=co*(.47+.6*texture(road,v).r);}
else if(k==6){col=texture(signs,v).rgb*co*(.32*amb+LT*.8+hc*HL*1.5);done=true;}
else if(k==7){vec2 p=v-.5;float h=dot(p,p);col=co*(.45+exp(-h*8.)*.65);done=true;}
else if(k==8){col=co*(.69+.33*texture(road,v).r);}
else if(k==9){col=texture(signs,v).rgb*co;done=true;}
else if(k==10){vec4 q=texture(signs,v);if(q.a<.5)discard;col=q.rgb*co*(.32*amb+LT*.8+hc*HL*1.5);done=true;}   // paint on a wall: Siberia's stencil (landmarks.js siberiaFront)
else if(k==11){
 // far glazing: most rooms dark at this hour, a floor left on here and there
 vec2 u=fract(v),id=floor(v);float noise=h1(id),n2=fract(noise*17.3);
 float panes=step(.15,u.x)*step(u.x,.87)*step(.17,u.y)*step(u.y,.73);
 float level=step(.88,fract(sin(id.y*7.31+floor(v.x/14.)*3.7)*91.7));
 float on=max(step(.86,noise),level*step(.35,noise));
 vec3 lamp=mix(vec3(.96,.63,.27),vec3(.5,.68,.9),step(.6,n2))*(.45+.75*fract(noise*7.));
 float shimmer=1.-smoothstep(.2,1.,fwidth(v.x)+fwidth(v.y));
 col=co*(.5+.2*step(.75,u.y))*(.6-.3*N.x)*(1.+2.2*day)*(amb*.3+.7)+mix(vec3(.04,.032,.026)*(1.+2.2*smoothstep(3500.,4600.,fogd.w)),on*lamp*panes*(1.-.8*day),shimmer);done=true;
}else if(k==12){
 // Bay water, with light columns that run toward the viewer from the city shore
 vec2 e=w.xy-eye.xy;float az=atan(e.y,e.x);
 float n=texture(road,w.xy*.032+vec2(.0,time*.002)).r,m=texture(road,vec2(w.y*.011,w.x*.074)).r,f=texture(road,vec2(w.y*.21,w.x*.9)).r;
 float cell=az*43.+m*1.3,h=fract(sin(floor(cell)*91.17)*437.5),g=fract(h*13.7);
 float colm=pow(max(0.,1.-abs(fract(cell)-.5)*2.4),2.)*step(.45,h);
 float brk=smoothstep(.42,.8,m*.55+f*.6+.16*sin(w.x*.35+n*9.));
 float ahead=smoothstep(-.1,.7,e.x/d)*smoothstep(-1300.,-420.,w.x);
 vec3 lampc=mix(vec3(1.,.55,.17),vec3(.62,.78,1.),step(.8,g))*(.35+.65*g);
 col=co*(.2+n*.4+.25*m+.08*sin(w.x*.28+w.y*1.22+n*4.1)*exp(-d/160.));
 col+=lampc*colm*brk*ahead*.6+vec3(.26,.15,.06)*ahead*(.3+.5*m)*smoothstep(-1000.,-330.,w.x);col=mix(col,fogc*(.8+.5*n)+sunc*.05*pow(max(0.,dot(normalize(vec3(-e,0.)/d),vec3(sund.xy,0.))),8.),day*.85);done=true;
}else if(k==19){
 // the open sea off the coast road: swell, a little moon on it, and at dawn the sky in it and the sun's road on it
 vec2 e=w.xy-eye.xy;float n=texture(road,w.xy*.012+vec2(.0,time*.002)).r,m=texture(road,vec2(w.y*.006,w.x*.05)+time*.001).r,f=texture(road,w.xy*.09+time*.004).r;
 float gl=pow(max(0.,dot(normalize(e),normalize(sund.xy+1e-4))),14.)*(.4+.9*f*m);
 float fr=pow(1.-clamp(abs(eye.z-w.z)/max(d,1.),0.,1.),5.);
 col=co*(.3+n*.4+.25*m)*amb*.32+fogc*(.35+.9*fr)*(.7+.5*n)+vec3(.035,.045,.06)*f*(1.-fr);
 col+=vec3(.07,.09,.15)*(.6+1.9*fr)*(.55+.9*n*m)+vec3(.55,.6,.72)*step(.992,h1(floor(w.xy*.9)+floor(time*3.)))*fr*exp(-d/700.);   // starlight and sky glow on the swellcol=mix(col,fogc*(.75+.45*n)+fogc*.4*fr,day*.8)+(sunc*.12+vec3(.9,.55,.3)*.12*day)*gl;done=true;
}else if(k==14){
 // Mountain: faceted rock where it is steep, duff, moss and grass where it lies back.
 vec2 p=N.z>.82?w.xy:abs(N.x)>abs(N.y)?w.yz:w.xz;
 float a=texture(road,w.xy*.045).r,s2=texture(bark,vec2(p.y,p.x)*.09).r,t3=texture(road,p*.23).r,t4=texture(road,p*.047).r,t5=texture(road,p*.83).r;
 vec3 rock=mix(vec3(.2,.21,.25),vec3(.38,.34,.3),s2)*(.3+.95*t3)*(.55+.8*t4)*(.55+.9*t5)*(1.-.4*smoothstep(.78,1.,sin(w.z*2.1+t4*9.+a*4.)));
 vec3 duff=mix(vec3(.07,.085,.06),vec3(.14,.1,.068),smoothstep(.38,.6,a*.5+t3*.5))*(.45+.7*t3+.35*t5);
 col=mix(rock,duff,smoothstep(.56,.74,N.z+(a-.5)*.34))*co;
}else if(k==15){
 vec4 q=texture(forest,v);if(q.a<.33)discard;col=q.rgb*co;
}else if(k==52){
 // open ground by moonlight (Conrad's mountain, the headland, the coast): dry gold-grey grass in tufts and streaks, dark patches of coyote brush
 // and duff, rock where it is steep. co.r brightness, co.g how much scrub, co.b sand (the beach)
 vec2 p=N.z>.8?w.xy:abs(N.x)>abs(N.y)?w.yz:w.xz;
 float a=texture(road,w.xy*.045).r,b=texture(road,w.xy*.0107+.3).r,t3=texture(road,w.xy*.23).r,t5=texture(road,w.xy*.83).r,st=texture(bark,vec2(w.x*.9+w.y*.4,w.y*.11-w.x*.05)).r;
 float f1=texture(road,w.xy*vec2(.9,.35)+vec2(w.y*.05,0.)).r,f2=texture(road,w.yx*vec2(1.7,.6)).r;      // blades and tufts, close to
 vec3 grass=mix(vec3(.25,.215,.15),vec3(.37,.32,.22),smoothstep(.25,.75,a*.55+t3*.45))*(.72+.36*t5)*(.85+.3*st);
 grass*=mix(1.,.62+.7*f1*f2,1.-smoothstep(25.,90.,d));
 // the road picture is bright on average, so patches are cut from the difference of two lookups (about zero on average)
 float nz=b*.5+a*.3+t3*.3-(texture(road,w.yx*.0093+.47).r*.5+texture(road,w.yx*.041+.2).r*.3+texture(road,w.yx*.19+.6).r*.3);
 grass=mix(grass,vec3(.17,.17,.12)*(.75+.5*t3),smoothstep(-.08,-.22,nz)*.4);           // a little greener in the hollows
 float sc=smoothstep(.10-.3*co.g,.24-.3*co.g,nz);
 vec3 scrub=mix(vec3(.08,.095,.07),vec3(.15,.165,.11),t3)*(.6+.8*t5);
 vec3 sand=mix(vec3(.25,.235,.21),vec3(.32,.30,.26),a)*(.8+.3*t5);
 float s2=texture(bark,vec2(p.y,p.x)*.09).r,t4=texture(road,p*.047).r,t6=texture(road,p*.013).r;
 vec3 rock=mix(vec3(.2,.205,.22),vec3(.40,.37,.33),s2)*(.4+.8*texture(road,p*.23).r)*(.55+.8*t4)*(.7+.5*t6)*(1.-.18*smoothstep(.8,1.,sin(w.z*1.7+t4*11.+a*6.)));
 vec3 g=mix(mix(grass,scrub,sc),sand,clamp(co.b,0.,1.));
 col=mix(rock,g,smoothstep(.55,.74,N.z+(a-.5)*.3))*co.r;
}else if(k==16){
 vec2 p=vec2(w.x+w.y,w.z);float a=texture(road,p*.27).r,s3=texture(road,vec2(p.x*.8,p.y*.045)).r;
 col=co*(.5+.52*a)*(.9+.1*step(.07,fract(w.z*.8)))*(.66+.5*s3);
}else if(k==17){
 vec2 p=v-.5;float h=dot(p,p);if(h>.25)discard;col=co*(.4+1.5*exp(-h*13.));done=true;
}else if(k==18){
 // The Academy asleep: the facade sheet with its windows gone dark unless the vertex colour says somebody is up
 vec3 q=texture(hall,v).rgb;float gl=smoothstep(.1,.42,q.r-q.b*1.35)*smoothstep(.3,.5,q.r);
 vec3 dark=mix(q,vec3(.035,.05,.085)*(.6+q.g),gl);col=mix(dark,q,max(step(.95,co.b)*(1.-smoothstep(.8,1.,day)),smoothstep(.8,1.,day)))*min(co,vec3(.94));
 if(day>.8){float lit=step(.95,co.b);col=mix(col,q*vec3(.42,.36,.3),gl*lit*smoothstep(.8,1.,day));}   // by day the rooms are glass, not lamps
 col+=q*vec3(1.,.62,.32)*.34*exp(-max(0.,w.z-260.)*.16)*(1.-gl);
 if(co.b>=.95){col=q*(light+.4)+q*gl*1.15*(1.-.85*smoothstep(.8,1.,day));done=true;}
}else if(k==20){
 // Brick works: piers, sills and steel sash, most of it dark, some panes broken or painted over
 vec2 B=vec2(4.4,4.3),u=fract(v/B),id=floor(v/B);float r=h1(id+floor(co.r*91.));
 col=bricks(v,co);float f=max(fwidth(v.x),fwidth(v.y));
 float in1=step(.17,u.x)*step(u.x,.83)*step(.26,u.y)*step(u.y,.82),sill=step(.14,u.x)*step(u.x,.86)*step(.21,u.y)*step(u.y,.26),pier=step(u.x,.07)+step(.93,u.x);
 col*=1.+.25*pier;col=mix(col,vec3(.3,.29,.28)*(.6+.5*grit),sill);
 vec2 g=fract(vec2((u.x-.17)/.66*5.,(u.y-.26)/.56*4.)),gi=floor(vec2((u.x-.17)/.66*5.,(u.y-.26)/.56*4.));float bar=max(step(.9,g.x),step(.88,g.y))*(1.-smoothstep(.05,.16,f));
 float q=h1(gi+id*7.);vec3 gls=mix(vec3(.03,.04,.06),vec3(.07,.09,.1),q)*(.7+.8*step(.86,q));
 float on=step(.9,r);vec3 em=on*mix(vec3(.75,.5,.2),vec3(.35,.55,.55),step(.95,r))*(.35+.5*q)*(1.-.5*u.y);
 col=mix(col,mix(gls,vec3(.05,.052,.055),bar),in1);col=col*light+em*in1*(1.-bar)*.8*(1.-.85*day);done=true;
}else if(k==21){
 float f=fwidth(v.x),r=mix(.5+.5*sin(v.x*28.),.5,smoothstep(.04,.14,f)),rust=smoothstep(.45,.72,texture(road,vec2(v.x*.21,v.y*.05)).r+.22*texture(road,v*.3).r-.12);
 col=mix(co,vec3(.24,.11,.06),rust*.7)*(.55+.6*r)*(.7+.4*grit);col*=1.-.4*step(fract(v.y/2.6),.02);
}else if(k==22){
 float f=fwidth(v.y),r=mix(fract(v.y*6.),.5,smoothstep(.03,.1,f));col=co*(.5+.6*r)*(.75+.4*texture(road,v*.4).r);
}else if(k==23){
 // glazed tile to head height, green band, soot above
 vec2 t=v/.16,q=fract(t);float f=max(fwidth(t.x),fwidth(t.y)),j=max(step(.92,q.x),step(.92,q.y))*(1.-smoothstep(.2,.7,f));
 float s3=texture(road,vec2(v.x*.06,v.y*.5)).r,s4=texture(road,v*.19).r;
 vec3 tile=mix(vec3(.6,.58,.5),vec3(.1,.22,.17),step(1.02,v.y)*step(v.y,1.36));tile*=(.8+.35*h1(floor(t)))*(1.-.5*j);
 col=mix(tile,vec3(.17,.155,.135),clamp(smoothstep(2.3,3.6,v.y)+.75*smoothstep(.5,.8,s3*.7+s4*.4),0.,.9))*(.62+.6*s4)*co;
 col*=vec3(1.25,.74,.34)*(.42+1.5*exp(-sq((mod(v.x+6.,12.)-6.)*.3)-sq((v.y-4.6)*.36)));done=true;
 vec3 h=V;col+=.03*LT*pow(max(0.,1.-abs(dot(N,V))),3.)*(1.-smoothstep(2.2,2.8,v.y))*8.;
}else if(k==25){
 vec2 t=vec2(v.x+v.y,v.x-v.y)*9.;float f=max(fwidth(t.x),fwidth(t.y)),m=min(abs(fract(t.x)-.5),abs(fract(t.y)-.5));
 if(f<.5?m>.07+f*.35:h1(floor(gl_FragCoord.xy))>.22)discard;col=co;
}else if(k==27){
 // coursed ashlar, mossy at the foot
 float r=floor(v.y/.42),o=h1(vec2(r,2.))*.8;vec2 q=vec2(fract(v.x/.92+o),fract(v.y/.42));float f=max(fwidth(v.x),fwidth(v.y)*2.);
 float j=max(smoothstep(.95,.985,q.x),smoothstep(.9,.97,q.y))*(1.-smoothstep(.05,.2,f)),a=h1(vec2(floor(v.x/.92+o),r));
 col=co*(.72+.45*a)*(.6+.65*texture(road,v*.37).r)*(1.-.55*j);col=mix(col,vec3(.07,.1,.055),smoothstep(.45,.75,texture(road,v*.13).r)*.55);
}else if(k==28){
 // yards, pavements and lawns: the colour says which
 float n=texture(road,w.xy*.21).r;col=co*(.5+.6*n)*(.75+.5*grain);
 vec2 t=fract(v/1.6);float f=max(fwidth(v.x),fwidth(v.y));col*=1.-.35*max(step(.975,t.x),step(.975,t.y))*(1.-smoothstep(.02,.09,f))*step(co.g,co.r*1.2);
 col=col*light+SP*.35*step(co.g,co.r*1.35);done=true;
}else if(k==29){col=bricks(v,co);}
else if(k==31){
 // slate
 vec2 t=v*vec2(1.6,3.2);t.x+=mod(floor(t.y),2.)*.5;float f=max(fwidth(t.x),fwidth(t.y));col=co*(.7+.5*grit)*(1.+(.35*h1(floor(t))-.17-.4*step(.86,fract(t.y)))*(1.-smoothstep(.3,.9,f)));
}else if(k==30){
 // the bridge: plated steel, seams every few metres
 float f=max(fwidth(v.x),fwidth(v.y));vec2 t=fract(v/vec2(2.4,3.2));col=co*(.8+.3*grit)*(1.-.3*max(step(.965,t.x),step(.97,t.y))*(1.-smoothstep(.03,.16,f)));
}
if(!done)col*=light;
float fog=smoothstep(fogd.x,fogd.y,d)*.94;fog=max(fog,mist.x*smoothstep(.5,mist.y,d));
if(k==7||k==9)fog*=.6;
if(k>=11&&k<=13||k==17||k==30)fog=smoothstep(120.,fogd.w,d)*.86;
if(k==14)fog=mix(fog,smoothstep(30.,fogd.w*.42,d)*.95,.72);
if(k==52)fog=mix(fog,smoothstep(40.,fogd.w*.55,d)*.9,.6);
if(k==15)fog=mix(fog,smoothstep(24.,fogd.w*.4,d)*.95,.72);
if(k==17)fog*=.45;
// ground mist pools below the eye on the pass
if(k!=1&&k!=7&&k!=9&&k!=17&&k!=30&&k!=11&&k!=12&&k!=13)fog=max(fog,fogd.z*smoothstep(2.,-16.,w.z-eye.z+3.)*smoothstep(26.,130.,d));
fog=max(fog,mist.x*smoothstep(.5,mist.y,d));
frag=vec4(mix(col,fogc,fog),1.);}`);
const chunks=[],beacons=[],dots=[],banks=[],parked=[];
// ---------- what is drawn where ----------
// Everything built while ZONE is [from, to] is drawn only while the car is between those metres. Each leg has its own zone, so the joins can change
// the world inside them; a join's own walls belong to both sides. Going Home's road and all that stands along it is the last zone (ZN.back).
const ZN={mtn:[-1e9,M.j1],docks:[M.j1,LEGS.shed.a+26],water:[LEGS.shed.a+26,LEGS.tunnel.a+46],coast:[LEGS.tunnel.a+46,JB-60],back:[JB-60,1e9],
 fog:[LEGS.fog.a-400,LEGS.fog.b+400],shed:[LEGS.shed.a-500,LEGS.shed.b+500],tunnel:[LEGS.tunnel.a-600,LEGS.tunnel.b+500],sea:[LEGS.sea.a-500,1e9],all:[-1e9,1e9]};
let ZONE=ZN.all;
const zoneOf=s=>s<ZN.mtn[1]?ZN.mtn:s<ZN.docks[1]?ZN.docks:s<ZN.water[1]?ZN.water:s<ZN.coast[1]?ZN.coast:ZN.back;
const shown=(o,s)=>!o.zone||s>=o.zone[0]&&s<o.zone[1];
// ---------- build ----------
function buildRoad(){
 let a=[];
 const q=(A,B,C,D,col,k=0,uv=[0,0,1,1])=>{const [x,y,r,b]=uv;
  for(const [w,u,v] of [[A,x,y],[B,r,y],[C,r,b],[A,x,y],[C,r,b],[D,x,b]])a.push(w[0],w[1],w[2],u,v,col[0],col[1],col[2],k)};
 // closes the geometry so far into one draw; `view` is how far away it is still worth drawing
 function put(view=300){if(!a.length)return;let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<a.length;i+=9)for(let j=0;j<3;j++){let v=a[i+j];if(v<lo[j])lo[j]=v;if(v>hi[j])hi[j]=v}
  let vao=gl.createVertexArray();gl.bindVertexArray(vao);buff(new Float32Array(a));attr(0,3,gl.FLOAT,36,0);attr(1,2,gl.FLOAT,36,12);attr(2,4,gl.FLOAT,36,20);
  chunks.push({vao,n:a.length/9,c:mul(add(lo,hi),.5),r:hypot(...sub(hi,lo))*.5,view,zone:ZONE});gl.bindVertexArray(null);a=[]}
 const K=kit(q);K.put=put;K.raw=(w,u,v,c,k)=>a.push(w[0],w[1],w[2],u,v,c[0],c[1],c[2],k);
 const T=performance.now(),step=n=>{if(testing)console.log('build',n,round(performance.now()-T))};
 // dots and banks of each zone in lists of their own (zoned below)
 const d0=dots.length;
 // the new legs (legs.js), each in its own zone
 buildLegs(K);step('legs');
 // the paved road and what runs along its edge, 60 m at a time, drawn from 800 m either side
 for(let s0=2*ceil((roadStart+4)/2);s0<trackEnd-2;s0+=60){ZONE=[s0-800,s0+860];
  for(let s=s0;s<min(s0+60,trackEnd-2);s+=2)roadside(K,s);
  put(s0<JB?(legOf(s0)==='water'||legOf(s0)==='coast'?900:420):s0<1000?420:s0<2300?1500:420)}
 ZONE=ZN.back;const b0=beacons.length,k0=banks.length,dd=dots.length;
 {const own=track.splice(0,track.length);for(let j=-160;j<1300-160;j++)track.push(GH.P(j));try{city(K)}finally{track.splice(0,track.length,...own)}}
 lwhBuild(K);put(400);step('head');   // w3-head: the shared Ascension Head and bridge (was Going Home's old bridge(K))
 mountain(K);step('mountain');
 landmarksAlong(K);step('pass and school');
 for(let i=b0;i<beacons.length;i++)beacons[i].zone=beacons[i].zone||ZN.back;for(let i=k0;i<banks.length;i++)banks[i].zone=banks[i].zone||ZN.back;
 DOTZ.push([dd,dots.length,ZN.back]);
 ZONE=ZN.all;
 hooks()
}
// The paved surface and whatever runs along its edge.
function roadside(K,s){
 const {q,post,light,box}=K,b=s+2,W=roadWide(s),W2=roadWide(b),L=roadLimit(s),L2=roadLimit(b);
 const steel=[.43,.47,.515],ash=[.135,.14,.16];
 // co carries the limit and the paved half width to the shader
 const R=(x0,x1)=>{const P=[[s,x0*W,L,W],[s,x1*W,L,W],[b,x1*W2,L2,W2],[b,x0*W2,L2,W2]];for(const i of [0,1,2,0,2,3]){const [t,x,l,w]=P[i];K.raw(at(t,x),x,t,[l,0,w],1)}};
 if(s<M.lodge&&!lwhOn(s)){R(-1,0);R(0,1)}   // w3-head: not on the shared head's deck and way through   // past the Lodge Gate the car park is school.js's
 if(s<JB){legSide(K,s);return}                        // the new legs: legs.js
 const sec=lwhOn(s)?'head':s<M.ramp?'street':s<M.deck?'ramp':s<M.land?'deck':s<2330?'toll':inTunnel(s)?'bore':s<M.tun2[1]?'cut':s<5440?'pass':'drive';
 for(const e of [-1,1]){
  const E=(t,x,z=0)=>at(t,e*x,z);
  if(sec==='street'){
   const kz=.16;q(E(s,W),E(b,W2),E(b,W2,kz),E(s,W,kz),[.34,.34,.35],16);q(E(s,W,kz),E(b,W2,kz),E(b,W2+.25,kz),E(s,W+.25,kz),[.4,.4,.41],16);
   q(E(s,W+.25,kz),E(b,W2+.25,kz),E(b,11.6,kz),E(s,11.6,kz),[.2,.2,.212],28,[W,s,11.6,b])
  }else if(sec==='ramp'){
   const z=height(s),z2=height(b);
   q(E(s,W),E(b,W2),E(b,W2-.12,.9),E(s,W-.12,.9),[.42,.41,.4],16);q(E(s,W-.12,.9),E(b,W2-.12,.9),E(b,W2+.22,.9),E(s,W+.22,.9),[.5,.49,.47],16);
   q(E(s,W+.22,.9),E(b,W2+.22,.9),E(b,W2+.3,max(-1.5,-.2-z2)),E(s,W+.3,max(-1.5,-.2-z)),[.33,.325,.32],16);
   if(s%2===0&&s%4===0)post(E(s,W+.05,1.22),E(s+4,roadWide(s+4)+.05,1.22),.045,steel,5);if(s%4===0)post(E(s,W+.05,.9),E(s,W+.05,1.22),.035,steel,4);
   if(z<5.5)q(E(s,W+.3,-1.4),E(b,W2+.3,-1.4),[...E(b,W2+.5).slice(0,2),-.2],[...E(s,W+.5).slice(0,2),-.2],[.3,.295,.29],16);
   else if(e>0)q(at(s,-W-.3,-1.5),at(b,-W2-.3,-1.5),at(b,W2+.3,-1.5),at(s,W+.3,-1.5),[.2,.2,.2],16)
  }else if(sec==='toll'){
   if(s%4===0)K.barrier(s,e,W)
  }else if(sec==='cut'||sec==='pass'){
   if(s%4===0&&!gasSide(s,e))K.rail(s,e,W-.57)
  }
  // cat's eyes and reflector posts
  if(s>540&&s<5470&&s%8===0&&sec!=='head'){if(e>0)for(const x of [-.11,.11]){const a=at(s,x,.015);q(a,add(a,[.075,0,0]),add(a,[.075,.08,.023]),add(a,[0,.08,.023]),[1,.72,.17],7)}
   const p=E(s,L+.15,.02);q(p,add(p,[.075,0,0]),add(p,[.075,.08,.023]),add(p,[0,.08,.023]),[.78,.78,.71],7)}
 }
 if(sec==='bore')boreRing(K,s);
 // street lamps
 if(s%36===0&&!inTunnel(s)){
  const S=[1,.62,.27],ice=[.82,.91,1];
  for(const e of [-1,1]){
   if(sec==='street')K.lamp(s,e*(W+.75),7.6,-1.9*e,S,42);
   else if(sec==='ramp'&&e===(s%72?1:-1))K.lamp(s,e*(W+.05),8.2,-1.5*e,S,44,.9);
   else if(sec==='deck')K.lamp(s,e*(W+.35),8.4,-2*e,ice,38);
   else if((sec==='toll'||s<2470&&s>2170&&sec!=='head')&&e>0)K.lamp(s,e*(W+.1),7.8,-1.6*e,S,40);
  }}
}
// ---------- every frame ----------
// The air and the light. At night each leg has its own fog and its own ambient light (Going Home's tables from JB on, this page's before); the clock
// (clockAt, story.js) brings the dawn over all of it: the sky lightens behind the hills from twenty to five, is grey on the bridge, and the sun is up
// at eighteen minutes past seven, on the pass, where the road comes out of the trees.
const secFog=table([[-400,0],[520,0],[900,1],[1120,2],[2130,2],[2300,3],[2470,3],[2492,4],[3036,4],[3056,5],[5400,5],[5520,6],[9999,6]]);
//              street               approach            bridge              headland           tunnel             pass               Academy
const FOGC=[[.075,.07,.1],[.07,.078,.118],[.083,.1,.152],[.066,.083,.125],[.09,.06,.032],[.05,.068,.098],[.058,.07,.108]];
const FOGD=[[10,230],[14,420],[30,1100],[12,300],[10,230],[9,185],[16,560]];
const AMBC=[[.5,.5,.62],[.6,.64,.82],[.78,.84,1.02],[.6,.68,.88],[.42,.34,.24],[.6,.7,.92],[.78,.84,1.04]];
const FARD=[2600,3000,3400,3000,2600,4600,4600];
const mixSec=(T,u)=>{const i=min(floor(u),T.length-2),f=u-i;return Array.isArray(T[0])?lerp(T[i],T[i+1],f):mix(T[i],T[i+1],f)};
// the sun this morning: low in the south-east of this world (campus east-north-east), where the road at the top of the pass looks into it as it comes
// out of the trees (s 4822, the open view on the right); ../../opening/monday.js has it from the right of its first picture too
const SUNXY=[sin(128*PI/180),cos(128*PI/180)];
// how the dawn has got on at clock minute t: tw 0 at night to 1 at sunrise (a table: a glow behind the hills at the beach, grey on the bridge, not quite
// grey at the second tower, dim in the trees at seven, day at 7:18); up: the sun's own light; el: its height over the horizon (the far hills are about .06)
const TW=[[0,0],[270,.02],[300,.05],[345,.1],[365,.25],[383,.44],[400,.57],[414,.66],[422,.72],[430,.86],[437,1],[1e4,1]];
function dawnAt(t){let tw=1;for(let i=1;i<TW.length;i++)if(t<=TW[i][0]){const [a,p]=TW[i-1],[b,q]=TW[i];tw=mix(p,q,(t-a)/(b-a));break}
 return {tw,glow:sm(265,420,t),up:sm(420,425,t),el:clamp(-.04+(t-420)*.0085,-.05,.15)}}   // the sun clears the ridge at 7:02, as Vera comes out of the last tunnel
let LIT=null;                                         // this frame's light, for the sky, the kit (airAt) and the people
function lightAt(s){
 const t=clockAt(s),D=dawnAt(t),tnl=tunnelAt(s,(a,b)=>sm(a-10,a+14,s)*(1-sm(b-30,b+2,s)));
 let fogc,fd,amb,far,mist=[0,10],gd=0;
 if(s>=JB-60){const u0=secFog(s);fogc=mixSec(FOGC,u0);fd=mixSec(FOGD,u0);amb=mixSec(AMBC,u0);far=mixSec(FARD,u0);gd=.75*sm(3040,3120,s)*(1-sm(5440,5520,s))+.5*sm(1080,1140,s)*(1-sm(2150,2250,s))}
 else{const L=legAir(s);fogc=L.fogc;fd=L.fd;amb=L.amb;far=L.far;mist=L.mist||mist;gd=L.ground||0}
 // the dawn: less of it inside a tunnel or a shed
 const k=D.tw*(1-.85*tnl)*(1-.8*shedAt(s)),sky=skyCols(t);
 fogc=lerp(fogc,mul(sky.hor,.92),k*.92);amb=lerp(amb,sky.amb,k);fd=[mix(fd[0],max(fd[0],30),k),mix(fd[1],max(fd[1],1500),k)];far=mix(far,max(far,4200),k);gd*=1-.5*k;
 {const g=sm(436,439,t);fd=[mix(fd[0],4,g),mix(fd[1],400,g)]}   // the morning haze in the trees at the Academy, warm, as the gates have it (opening/monday.js)
 if(s>=JB-60&&s<JB+160){const m=1-sm(JB-20,JB+150,s);mist=[max(mist[0],m),mix(10,60,1-m)]}
 const sund=[SUNXY[0]*cos(D.el),SUNXY[1]*cos(D.el),max(.02,sin(D.el)+.03)],sunc=mul([3.6,2.15,1.0],D.up*(1-tnl)*(1-shedAt(s)));
 return {t,D,tnl,fogc,fd,amb,far,mist,gd,sky,sund,sunc,day:k}}
// colours of the sky at clock minute t: zenith, horizon, the glow over the sun, and the ambient light the dawn gives
const stops=(T,a)=>{for(let i=1;i<T.length;i++)if(a<=T[i][0])return lerp(T[i-1][1],T[i][1],sm(T[i-1][0],T[i][0],a));return T[T.length-1][1]};
const ZEN=[[0,[.012,.016,.03]],[.22,[.04,.06,.15]],[.45,[.13,.15,.30]],[.7,[.27,.33,.56]],[1,[.30,.37,.56]]];
const HOR=[[0,[.04,.045,.065]],[.22,[.12,.13,.24]],[.45,[.52,.44,.58]],[.7,[.92,.58,.50]],[1,[.92,.78,.63]]];
const GLW=[[0,[.10,.06,.06]],[.3,[.40,.22,.30]],[.6,[1.1,.48,.32]],[1,[.95,.6,.3]]];
const AMBD=[[0,[.9,1.0,1.25]],[.3,[1.05,1.05,1.35]],[.55,[1.45,1.3,1.45]],[.8,[2.1,1.75,1.55]],[1,[3.5,2.95,2.3]]];
function skyCols(t){const D=dawnAt(t),a=D.tw;return {zen:stops(ZEN,a),hor:stops(HOR,a),glow:mul(stops(GLW,a),D.glow),amb:stops(AMBD,a)}}
const airAt=s=>{const L=LIT&&abs(LIT.s-s)<5?LIT:lightAt(s);return [min(L.fd[1]*1.1,L.mist[0]>.4?40:2000),...L.fogc]};
const DOTZ=[];                                        // [from index, to index, zone] of the far lights
// The kit stands the cars on metre 0 until the lights (race.js take(): s is 0 before clock 21, and its crane shot is over metres 30 to 8); this race
// starts at the observatory's gate, S0. So until the lights, metres -60 to 320 of the line are the gate's (a copy of S0 - 60 to S0 + 320), and
// what is drawn is chosen as if the car stood at S0. At the lights the line is put back.
const INTRO={on:false,save:null};
function introTrack(on){if(on===INTRO.on)return;const i0=-60-roadStart,j0=S0-60-roadStart,n=380;
 if(on){INTRO.save=[track.slice(i0,i0+n),hd.slice(i0+4,i0+4+n),hz.slice(i0+4,i0+4+n)];for(let k=0;k<n;k++){track[i0+k]=track[j0+k];hd[i0+4+k]=hd[j0+4+k];hz[i0+4+k]=hz[j0+4+k]}}
 else{const [T,H,Z]=INTRO.save;for(let k=0;k<n;k++){track[i0+k]=T[k];hd[i0+4+k]=H[k];hz[i0+4+k]=Z[k]}}INTRO.on=on}
const introNow=()=>typeof clock!=='undefined'&&(clock<21||phase!=='play');
function drawEnvironment(s,x,yaw,b,bx,by,t,brake){
 introTrack(introNow());if(INTRO.on&&s>-60&&s<320)s+=S0;
 const L=lightAt(s);L.s=s;LIT=L;const {fogc,fd,amb,far,tnl}=L;
 torch(t);skyDraw(s,L);
 const u=use(envPr,['road','forest','bark','signs','hall']);
 const on=lampsOn(s);
 gl.uniform4f(u.car,x,s,yaw,on*(1-.82*sm(423,437,L.t)));gl.uniform1f(u.dap,sm(3070,3160,s)*(1-sm(5380,5470,s))*L.D.up);gl.uniform1f(u.brake,brake);gl.uniform1f(u.time,t);gl.uniform1f(u.day,L.day);gl.uniform3fv(u.sund,L.sund);gl.uniform3fv(u.sunc,L.sunc);gl.uniform2fv(u.mist,L.mist);
 gl.uniform3fv(u.amb,amb);gl.uniform3fv(u.fogc,fogc);gl.uniform4f(u.fogd,fd[0],fd[1],L.gd,far);
 const H=heading(s)+yaw,p=at(s+1.9,x,.72),dir=unit([sin(H),cos(H),grade(s)-.015]);gl.uniform3fv(u.hp,p);gl.uniform3fv(u.hdir,dir);
 // the lamps that matter here: nearest first, fading in and out at the edge of their reach; street lamps go out with the day
 const mid=at(s+22,0,4),near=[],off=1-sm(.55,.85,L.day);for(const l of beacons)if(l.l&&abs(l.s-s)<150&&shown(l,s)){const d=hypot(...sub(l.p,mid));if(d<84)near.push([d,l])}
 near.sort((a,b)=>a[0]-b[0]);const P=new Float32Array(NL*4),C=new Float32Array(NL*3),edge=near.length>NL?near[NL][0]:84;
 near.slice(0,NL).forEach(([d,l],i)=>{P.set([...l.p,l.l*(1-sm(edge*.72,edge,d))*(l.day?1:off)],i*4);C.set(l.c,i*3)});
 gl.uniform4fv(u['lp[0]'],P);gl.uniform3fv(u['lc[0]'],C);
 const inside=inTunnel(s)&&!testFree;
 for(const c of chunks){if(!shown(c,s))continue;const to=sub(c.c,eye),d=hypot(...to);if(d-c.r>c.view||d>c.r&&dot(to,fwd)<-c.r)continue;if(inside&&c.view>2000)continue;
  gl.bindVertexArray(c.vao);gl.drawArrays(gl.TRIANGLES,0,c.n)}
 if(!inside&&typeof FARWORLD==='object')FARWORLD.page('pisces',{skip:{bridge:1},frame:LWH.frame,light:{preset:'night',hazeA:fogc,hazeS:fogc,night:1-sm(.35,.9,L.day)}});   // w3-farworld: the one far world (routes/shared/farworld.js); the bridge near is the page's own
 gl.bindVertexArray(null);
 lwhDraw(s,x,yaw,t,L,on*(1-.82*sm(423,437,L.t)));   // w3-head: the shared Ascension Head and bridge, in the dawn
 drawParked(s,t);drawDots(s,tnl,L);drawBanks(s,t,fogc,tnl)
}
let testFree=false;
// head lamps: on all night; off at the turnout, where nobody needs them any more
const lampsOn=s=>1-sm(STOPS-40,STOPS-10,s);
const headLamps=lampsOn;
// The sky: Going Home's clouds from the painted sheet at night, stars where it is clear (the summit), and the dawn over it: a gradient from the zenith
// down to a pale horizon, the light behind the eastern hills, then the sun.
const skyPr=program(full,`in vec2 uv;uniform sampler2D bay,road;uniform vec3 f,r,t,fogc,zen,hor,glw;uniform float tn,dawn,stars,up,clouds;uniform vec2 glow;uniform vec3 sun;out vec4 frag;
float hh(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
void main(){vec2 k=uv*2.-1.;vec3 d=normalize(f+r*k.x+t*k.y);float az=atan(d.x,d.y)/6.28318;
 float e=max(d.z,0.);
 float v=mix(.285,.02,pow(clamp(e*1.15,0.,1.),.72)),q1=fract(az*1.5+.31),q2=fract(az*1.5+.81);
 vec3 c=mix(textureLod(bay,vec2(.04+q2*.78,v),0.).rgb,textureLod(bay,vec2(.04+q1*.78,v),0.).rgb,smoothstep(.0,.22,q1)*smoothstep(1.,.78,q1));
 float lum=dot(c,vec3(.3,.5,.2));c=mix(vec3(lum),c,.62)*.9*clouds;
 float to=max(0.,dot(normalize(d.xy),glow));c+=vec3(.2,.1,.055)*pow(to,7.)*exp(-e*7.)*1.7*(1.-dawn);
 // stars on a clear night: fixed points on the sphere, a few bright
 if(stars>0.){vec3 g=floor(d*420.);float s=hh(g);float b=step(.9965,s)*(.35+.65*fract(s*91.3));vec3 fp=fract(d*420.)-.5;b*=smoothstep(.5,.1,length(fp));c+=vec3(.75,.8,1.)*b*stars*smoothstep(.0,.12,e)*1.6;}
 // the dawn: the gradient, the light behind the hills toward the sun, the sun's disc
 float sa=max(0.,dot(normalize(d.xy+1e-5),normalize(sun.xy+1e-5)));
 vec3 dc=mix(hor,zen,pow(clamp(e*1.6,0.,1.),.6));dc+=glw*pow(sa,6.)*exp(-e*9.)+glw*.35*pow(sa,2.)*exp(-e*4.);
 float sd=dot(d,normalize(sun));dc+=vec3(3.6,2.4,1.3)*smoothstep(.99965,.99985,sd)*up+vec3(1.2,.7,.35)*pow(max(0.,sd),300.)*up;
 c=mix(c,dc,dawn);
 // two ranges of hills far off
 float h1=.03+.02*sin(az*31.+2.)+.012*sin(az*73.)+.006*sin(az*191.),h2=.012+.014*sin(az*23.+1.)+.008*sin(az*97.+3.);
 c=mix(c,fogc,.86*exp(-e*9.)*(1.-.6*dawn));
 ${typeof FARWORLD==='object'?'// (w3-farworld: the far world draws the real hills)':`c=mix(c,fogc*.86,smoothstep(.002,-.002,d.z-h1));c=mix(c,fogc*.66,smoothstep(.002,-.002,d.z-h2));`}
 c=mix(c,fogc,smoothstep(.004,-.03,d.z));
 frag=vec4(mix(c,fogc*.35,tn),1.);}`);
function skyDraw(s,L){
 gl.disable(gl.DEPTH_TEST);let u=use(skyPr,['bay','road']);const g=unit([skyline[0]-eye[0],skyline[1]-eye[1],0]);
 gl.uniform3fv(u.f,mul(fwd,focus));gl.uniform3fv(u.r,mul(right,16/9));gl.uniform3fv(u.t,topV);gl.uniform3fv(u.fogc,L.mist[0]>.5?L.fogc:L.fogc);gl.uniform1f(u.tn,max(L.tnl,shedAt(s)*.9));gl.uniform2f(u.glow,g[0],g[1]);
 gl.uniform3fv(u.zen,L.sky.zen);gl.uniform3fv(u.hor,L.sky.hor);gl.uniform3fv(u.glw,L.sky.glow);gl.uniform1f(u.dawn,min(1,L.D.tw*1.9));gl.uniform1f(u.up,L.D.up);gl.uniform3fv(u.sun,L.sund);
 gl.uniform1f(u.stars,legStars(s)*(1-L.D.glow));gl.uniform1f(u.clouds,legClouds(s));
 gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.DEPTH_TEST)
}
// Lights too far off for a halo: one additive batch of points, [x,y,z, r,g,b, metres, blink], drawn zone by zone (DOTZ).
const dotPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec2 c;uniform mat4 vp;uniform vec3 eye;uniform float px,time,gain;out vec3 co;
void main(){gl_Position=vp*vec4(a,1.);float d=length(a-eye),z=px*c.x/max(1.,gl_Position.w),s=clamp(z*3.,2.,46.);
 gl_PointSize=s;float k=min(1.,z*3./s);co=b*gain*(.62+.6*k)*exp(-d/5200.)*smoothstep(24.,70.,d);if(c.y>0.)co*=.15+.85*step(.55,fract(time*.55+c.y));}`,
 `in vec3 co;uniform float a;out vec4 frag;void main(){vec2 p=gl_PointCoord*2.-1.;float h=dot(p,p);if(h>1.)discard;frag=vec4(co*a*(exp(-h*9.)+.25*exp(-h*2.6)*(1.-h)),1.);}`);
let dotVao,dotN=0;
function drawDots(s,tn,L){
 if(!dotVao){dotVao=gl.createVertexArray();gl.bindVertexArray(dotVao);dotVao.buf=buff(new Float32Array(dots.flat()));attr(0,3,gl.FLOAT,32,0);attr(1,3,gl.FLOAT,32,12);attr(2,2,gl.FLOAT,32,24);dotN=dots.length}
 if(tn>.98)return;
 const u=use(dotPr);gl.uniform1f(u.px,scene.height*.5*focus);gl.uniform1f(u.a,(1-tn)*(1-.75*sm(.5,.95,L.day))*(1-L.mist[0]));gl.uniform1f(u.gain,1+1.5*sm(3080,3600,r.s));gl.uniform1f(u.time,clock||0);
 gl.bindVertexArray(dotVao);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);
 if(dotN&&s>=JB-60&&torchPath)gl.drawArrays(gl.POINTS,0,1);   // Briggs's torch (dots[0])
 for(const [a,b,z] of DOTZ)if(b>a&&s>=z[0]&&s<z[1])gl.drawArrays(gl.POINTS,a,b-a);
 gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null)
}
// Fog you can see: sheets lying on the bay and slow veils across the pass. [corner points, uv, strength, kind]
const bankPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec4 b;uniform mat4 vp;out vec3 w;out vec4 c;void main(){w=a;c=b;gl_Position=vp*vec4(a,1.);}`,`
in vec3 w;in vec4 c;uniform sampler2D road;uniform vec3 eye,fogc;uniform float day;float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*4375.85);}
float vv(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+1.),f.x),f.y);}
uniform float time,fogd2;out vec4 frag;
void main(){float d=length(w-eye),a;vec3 col;
 if(c.w<.5){vec2 p=mat2(.8,.6,-.6,.8)*w.xy*vec2(.0042,.0026)+vec2(time*.006,w.z*.4);float n=vv(p)*.5+vv(p*2.3+3.)*.27+vv(p*5.1-time*.01)*.15+vv(p*11.3)*.08;
  a=smoothstep(.38,.68,n)*c.z*smoothstep(8.,60.,abs(eye.z-w.z)+d*.12)*(1.-smoothstep(2400.,4200.,d));
  float city=smoothstep(-1250.,-350.,w.x)*fogd2;col=mix(mix(vec3(.125,.155,.235),vec3(.25,.175,.15),city*.7),fogc*1.6+vec3(.05),day)*(.5+.95*n);
 }else{vec2 p=vec2(c.x*.9+time*.012,c.y*.35);float n=texture(road,p*.35).r*.65+texture(road,p*1.1+vec2(time*.01,.2)).r*.35;
  a=smoothstep(.3,.72,n)*c.z*smoothstep(0.,.35,c.x)*smoothstep(1.,.65,c.x)*smoothstep(0.,.3,c.y)*smoothstep(1.,.35,c.y)*smoothstep(12.,34.,d)*(1.-smoothstep(120.,220.,d));col=fogc*2.1+vec3(.022,.026,.034);}
 frag=vec4(col*a,a);}`);
let bankVao,bankN=0;
const BANKZ=[];
function drawBanks(s,t,fogc,tn){
 if(!bankVao){const f=[];let z=null,a=0;banks.forEach((b,i)=>{const [P,uv,k,w]=b;const zz=b.zone||ZN.all;if(zz!==z){if(z)BANKZ.push([a,f.length/7,z]);z=zz;a=f.length/7}for(const i of [0,1,2,0,2,3])f.push(...P[i],...uv[i],k,w)});if(z)BANKZ.push([a,f.length/7,z]);
  bankVao=gl.createVertexArray();gl.bindVertexArray(bankVao);buff(new Float32Array(f));attr(0,3,gl.FLOAT,28,0);attr(1,4,gl.FLOAT,28,12);bankN=f.length/7}
 if(tn>.6||!bankN)return;
 const u=use(bankPr,['road']);gl.uniform3fv(u.fogc,fogc);gl.uniform1f(u.time,t);gl.uniform1f(u.day,LIT?LIT.day:0);gl.uniform1f(u.fogd2,s>=JB-60?1:0);
 gl.bindVertexArray(bankVao);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);for(const [a,b,z] of BANKZ)if(s>=z[0]&&s<z[1])gl.drawArrays(gl.TRIANGLES,a,b-a);gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null)
}
// Parked cars: the traffic models, standing still with their lamps off.
function drawParked(s,t){
 const list=parked.filter(p=>shown(p,s)&&hypot(...sub(p.p,eye))<230&&dot(sub(p.p,eye),fwd)>-6);if(!list.length)return;
 const u=use(vehicle,['actors','leather','sms','sleep','bay','academy','dial','hero']);gl.uniform1f(u.brake,0);gl.uniform1f(u.lamp,.25);gl.uniform4f(u.mode,0,0,0,0);gl.uniform1f(u.fingers,0);gl.uniform4f(u.wardrobe,0,0,0,0);gl.uniform4f(u.suit,0,0,0,0);
 const later=[];
 for(const p of list){const m=CARMESH[p.mesh];if(!m||!m.parts)continue;const X=[];gl.uniform4f(u.paint,...(p.paint||[0,0,0]),p.paint?1:0);
  m.parts.forEach((o,i)=>{const Q=X[i]=mm(o.p<0?p.m:X[o.p],o.m);if(o.s){gl.uniformMatrix4fv(u.m,false,Q);gl.bindVertexArray(o.s.vao);gl.drawElements(gl.TRIANGLES,o.s.t,gl.UNSIGNED_SHORT,0)}if(o.g)later.push([Q,o.g])})}
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
 for(const [Q,g] of later){gl.uniformMatrix4fv(u.m,false,Q);gl.bindVertexArray(g.vao);gl.drawElements(gl.TRIANGLES,g.t,gl.UNSIGNED_SHORT,0)}
 gl.depthMask(true);gl.disable(gl.BLEND);gl.uniform4f(u.paint,0,0,0,0);gl.bindVertexArray(null)
}
// ---------- what this road adds to the kit while it runs ----------
// Wrapped from outside so that racekit stays untouched: the climb, the few other cars, the roll-in at the end and Charlie's messages.
// ---------- what this road adds to the kit while it runs ----------
// The car feels the grade (as on Going Home); everything else (the radio, the people on the way, Vera, the clock, the end) is story.js's.
function hooks(){
 const step=raceStep;raceStep=(r,h,a)=>{step(r,h,a);if(!r.end)uphill(r,h,a)};
 if(typeof storyHooks==='function')storyHooks()}
// Uphill: gravity on the throttle and on the brake, and the engine stays on the boil.
function uphill(r,h,a){const g=grade(r.s);r.v=max(0,r.v-h*g*9.81*1.5*clamp(r.v/3));r.rpm=min(7500,r.rpm+h*max(0,g)*9000*clamp(+a.gas||0))}
// what stands still beside the road: the cars at Summit Gas and in the car park (../going-home/school.js), and this page's own (PARK_HERE, legs.js)
function parkedInView(){
 const o=[],s=r.s;for(const c of HOME_CARS){if(s<JB-60)break;const m=CARMESH[c.mesh],e=sub(c.p,eye),D=hypot(...e);if(m&&D<260&&dot(e,fwd)>-6)o.push({m,k:'car',s:c.s,M:c.M,d:D,vis:1,paint:c.paint,brake:0,steer:0,lean:0})}
 for(const c of PARK_HERE){if(!shown(c,s))continue;const m=CARMESH[c.mesh]||(typeof streetMesh==='function'&&streetMesh(c.mesh));const e=sub(c.p,eye),D=hypot(...e);if(m&&D<300&&dot(e,fwd)>-8)o.push({m,k:'car',s:c.s,M:c.M,d:D,vis:1,paint:c.paint,brake:0,steer:0,lean:0})}
 return o}
