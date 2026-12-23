// ---------- SAGITTARIUS: the road itself. Taurus's roads stay as they are (the county road, the drive, the yard straight, the lap round the vines);
// from the yard straight on (SG.br) the line of metres goes another way: north out of the estate, down the canyon to the sea, up the coast and round the bay
// to the school. plan.js holds the numbers. Everything else reads the shape from here. Loaded after ../taurus/land, places and people, which were laid out
// on Taurus's own line: those files keep working, because up to SG.br the two lines are the same metre for metre.
const TT={track:track.map(p=>p.slice()),HD:HD.slice(),finish,roadEnd};
{
 const i0=SG.br-roadStart,h0=HD[i0],z0=track[i0][2],L=[];
 const Zc=s=>{let i=0;while(i<SGZ.length-2&&s>SGZ[i+1][0])i++;const a=SGZ[i],b=SGZ[i+1];return z0+mix(a[1],b[1],clamp((s-a[0])/(b[0]-a[0])))};
 for(let s=SG.br-60;s<=SG.end+70;s++)L.push(Zc(s));
 const Zs=s=>{const j=s-SG.br+60;let t=0,n=0;for(let k=-28;k<=28;k++){const q=L[clamp(j+k,0,L.length-1)];t+=q;n++}return t/n};
 let p=track[i0].slice(0,2);track.length=i0;HD.length=i0;const H=[];
 // fix-clipping: the avenue beyond the Front Gates is drawn flat at the campus level (school.js CAMPUS.z); the smoothing above left the road up to 0.36 m
 // under it for 28 m past the gates (the car sank into the avenue, then bobbed). The last 60 m of the climb ease up to that level, and from the gates it is flat
 const zf=Zs(SG.court),Zg=s=>s>=SG.gates?zf:Zs(s)+(zf-Zs(SG.gates))*sm(SG.gates-60,SG.gates,s);
 for(let s=SG.br;s<=SG.end+60;s++){let h=h0;for(const [a,b,d] of SGBENDS)h+=d*PI/180*sm(a,b,s);H.push(h);track.push([p[0],p[1],mix(z0,Zg(s),sm(SG.br,SG.br+40,s))]);p=[p[0]+sin(h),p[1]+cos(h)]}
 for(const h of H)HD.push(h);
 finish=SG.gates;roadEnd=SG.end;
}
// what kind of road a metre is on: 0 Taurus's own, 1 the estate's north track (dirt), 2 the canyon road, 3 the coast highway and the shore of the bay, 4 the climb, 5 the avenue
const kindAt=s=>s<SG.br?0:s<SG.lane?1:s<SG.junc+30?2:s<SG.fork+40?3:s<SG.gates-6?4:5;
// how wide it is paved (half), where the white edge line is (0: none), and the drivable half for the kit (ROUTE.half)
const PAVE=[5.1,5.0,5.1,7.1,6.0,4.9],LINE=[0,0,3.25,3.7,3.45,0];
function pavedAt(s){const k=kindAt(s);let w=PAVE[k];for(const [m,a,b] of [[SG.lane,1,2],[SG.junc+30,2,3],[SG.fork+40,3,4],[SG.gates-6,4,5]])w+=(PAVE[b]-PAVE[a])*(sm(m-35,m+35,s)-(s>=m?1:0));return w}
const lineAt=s=>LINE[kindAt(s)],shoulderAt=s=>{const l=lineAt(s);return l?max(0,pavedAt(s)-l-.25):0};
const wideAt=s=>s<SG.br+20?4.25:pavedAt(s)-(kindAt(s)===3?1.0:.85);
const dirtAt=s=>s>A.gate+6&&s<SG.lane-6;
// ----- the stubs: the coast highway on south past the T, and the bay road on north-east past the fork. World points every two metres: [x, y, z, heading]
function stubFrom(o,h,z,turns,n,dz=0){const out=[];let q=[...o],a=h;for(let i=0;i<n;i++){const t=i*2;a=h;for(const [p0,p1,d] of turns)a+=d*sm(p0,p1,t);q=[q[0]+sin(a)*2,q[1]+cos(a)*2];out.push([q[0],q[1],z+dz*t,a])}return out}
const SOUTH=(()=>{const e=at(SG.junc+64),h=heading(SG.junc+64)+PI;return stubFrom([e[0]+sin(h)*2,e[1]+cos(h)*2],h,e[2],[[120,420,-.18],[600,900,.22]],520,.006)})();
const BAYON=(()=>{const e=at(SG.fork+30),h=heading(SG.fork+30);return stubFrom(e,h,e[2]-.03,[[0,200,.06],[500,800,-.08],[1000,1200,.12]],600,.002)})();
// ----- the sea's edge along the road: [s, metres from the middle of the road to the water on the left, how steeply the land climbs on the right]
const SHORE=[[SG.junc-80,180,.05],[SG.junc,70,.30],[2600,46,.34],[2850,34,.42],[3050,58,.30],[3300,92,.22],[3500,40,.36],[3800,30,.46],[4100,48,.40],[4400,120,.20],[4700,70,.28],
 [5000,36,.42],[5300,30,.30],[5600,26,.18],[5900,24,.16],[6200,40,.30],[6500,64,.36],[6800,32,.48],[7100,40,.40],[SG.bay,60,.30],[7400,90,.22],[7600,60,.18],[7800,45,.16],[SG.fork,40,.14],[SG.end,44,.12]];
const shoreAt=s=>table(SHORE,s);
const COASTED=s=>s>SG.junc-90&&s<SG.fork+80;
// my road's points, every four metres, in cells of forty: [x, y, z, right x, right y, s, kind, s for the shore]; the stubs too (kind 6 south, 7 the shore road on east).
// MG: the track, the canyon, the coast and the bay's shore; CG: the climb and the avenue. Each has a thinner list for the far search
const MG=new Map(),MPTS=[],CG=new Map(),CPTS=[];
{let n=0;const put=e=>{const climb=e[6]===4||e[6]===5,G=climb?CG:MG,k=floor(e[0]/GC)*4096+floor(e[1]/GC);G.has(k)||G.set(k,[]);G.get(k).push(e);if(n++%8===0)(climb?CPTS:MPTS).push(e)};
 for(let s=SG.br+2;s<=SG.court+40;s+=4){const p=at(s),h=heading(s);put([p[0],p[1],p[2],cos(h),-sin(h),s,kindAt(s),s])}
 for(let i=0;i<SOUTH.length;i+=2){const [x,y,z,h]=SOUTH[i];put([x,y,z,cos(h),-sin(h),-1e4-i,6,SG.junc+40])}
 for(let i=0;i<BAYON.length;i+=2){const [x,y,z,h]=BAYON[i];put([x,y,z,cos(h),-sin(h),-2e4-i,7,SG.fork+40])}}
function nearIn(G,P,x,y,wide){let dn=1e9,best=null;
 if(!wide){const ci=floor(x/GC),cj=floor(y/GC);for(let i=ci-3;i<=ci+3;i++)for(let j=cj-3;j<=cj+3;j++){const L=G.get(i*4096+j);if(L)for(const p of L){const d=hypot(x-p[0],y-p[1]);if(d<dn){dn=d;best=p}}}}
 if(!best)return farNear(P,x,y);   // (../taurus/land.js: the same answer, quicker)
 return [dn,best]}
const nearM=(x,y,wide=false)=>nearIn(MG,MPTS,x,y,wide),nearC=(x,y,wide=false)=>nearIn(CG,CPTS,x,y,wide);
// ----- the land's own shape, away from any road: a coastal shelf that climbs inland from the shore, and the school's hill over the bay. SHL: the shoreline, world points with the sea on the left
const SHL=(()=>{const o=[];const off=(p,h,c)=>[p[0]-cos(h)*c,p[1]+sin(h)*c];
 for(let i=SOUTH.length-1;i>=0;i-=10){const [x,y,,h]=SOUTH[i];o.push(off([x,y],h+PI,-shoreAt(SG.junc+60)[0]))}
 for(let s=SG.junc+60;s<=SG.fork+30;s+=20)o.push(off(at(s),heading(s),shoreAt(s)[0]));
 for(let i=0;i<BAYON.length;i+=10){const [x,y,,h]=BAYON[i];o.push(off([x,y],h,42+30*sm(0,600,i*2)))}
 // on east along the bay, then round to the north
 let q=o[o.length-1];for(let i=1;i<40;i++){const a=PI*.40-i*.012;q=[q[0]+sin(a)*90,q[1]+cos(a)*90];o.push(q)}
 // (polish) then far on to the north in a few long reaches, so its end is never in sight across the bay (it showed as a curled cap)
 for(let i=0;i<4;i++){q=[q[0]+sin(.1)*3000,q[1]+cos(.1)*3000];o.push(q)}
 // and on south beyond the stub, far out of sight
 q=o[0];const pre=[];for(let i=1;i<40;i++){q=[q[0]+sin(PI*1.03)*90,q[1]+cos(PI*1.03)*90];pre.unshift(q)}
 return pre.concat(o)})();
// signed distance to the shoreline: plus inland (right of its way), minus out at sea
// (w3-valley, load time) the segments in runs of 8, each in a circle: a run that cannot come nearer than the nearest run's best is passed over; the rest in order as before, so the answer is the same
const SHR=(()=>{const R=[];for(let i=0;i<SHL.length-1;i+=8){const e=min(SHL.length-1,i+8);let cx=0,cy=0,n=0;for(let k=i;k<=e;k++){cx+=SHL[k][0];cy+=SHL[k][1];n++}cx/=n;cy/=n;let r=0;for(let k=i;k<=e;k++)r=max(r,hypot(SHL[k][0]-cx,SHL[k][1]-cy));R.push([cx,cy,r+1e-6,i,e])}return R})(),SHLB=new Float64Array(SHR.length);
function shoreDist(x,y){let m=0;for(let r=0;r<SHR.length;r++){const q=SHR[r],dx=x-q[0],dy=y-q[1];SHLB[r]=Math.sqrt(dx*dx+dy*dy)-q[2];if(SHLB[r]<SHLB[m])m=r}
 let B=1e9;for(let i=SHR[m][3];i<SHR[m][4];i++){const a=SHL[i],b=SHL[i+1],dx=b[0]-a[0],dy=b[1]-a[1],l2=dx*dx+dy*dy,t=clamp(((x-a[0])*dx+(y-a[1])*dy)/l2);B=min(B,hypot(x-(a[0]+dx*t),y-(a[1]+dy*t)))}
 let best=1e9,sg=1;for(let r=0;r<SHR.length;r++){if(SHLB[r]>B)continue;for(let i=SHR[r][3];i<SHR[r][4];i++){const a=SHL[i],b=SHL[i+1],dx=b[0]-a[0],dy=b[1]-a[1],l2=dx*dx+dy*dy,t=clamp(((x-a[0])*dx+(y-a[1])*dy)/l2),px=a[0]+dx*t,py=a[1]+dy*t,d=hypot(x-px,y-py);
 if(d<best){best=d;sg=(dx*(y-a[1])-dy*(x-a[0]))<0?1:-1}}}return best*sg}
// the school's hill: a broad dome over the south shore of the bay, the Academy on its shoulder
const HILLTOP=[-1020,6180];
const BC=new Map();
function baseRaw(x,y){const dc=shoreDist(x,y);
 if(dc<0)return -2.5-min(60,-dc*.06);
 const n1=vn(x*.0031+.5,y*.0031)-.5,n2=vn(x*.011,y*.011+7)-.5,n3=vn(x*.0009+3,y*.0009+1)-.5;
 const dome=118*exp(-((x-HILLTOP[0])**2+(y-HILLTOP[1])**2)/(640*640))*sm(0,160,dc);
 return 3+150*(1-exp(-dc/820))+dome+sm(60,600,dc)*(n1*40+n3*90*sm(800,2500,dc))+sm(30,200,dc)*n2*9}
// the shape on a lattice of twenty metres, kept, and read smoothly between
function base(x,y){const i=floor(x/20),j=floor(y/20),u=x/20-i,v=y/20-j,g=(a,b)=>{const k=a*65536+b;let z=BC.get(k);if(z===undefined){z=baseRaw(a*20,b*20);BC.set(k,z)}return z};
 return mix(mix(g(i,j),g(i+1,j),u),mix(g(i,j+1),g(i+1,j+1),u),v)}
// the coast at a world point, c metres from the road to the water: [foot of the cliff, the cliff's width, the beach's width, the cliff's top, how sandy] (Cancer's bluffs)
function coastAt(x,y,c,z0){const w1=vn(x*.011+3,y*.011+1.7)-.5,w2=vn(x*.047,y*.047+5.1)-.5,b=sm(.42,.8,vn(x*.018+11,y*.018-4));
 const w3=vn(x*.13+7,y*.13)-.5,C=max(10,c*.8+w1*18+w2*7+w3*4),bw=2.5+15*b,tz=max(1.1,z0-.9-.03*(C-7)),ce=clamp(1.3+(tz-1)*.3,1.3,9);return [C,ce,bw,tz,b]}
let gCo=null;
// height by the track, the canyon and the coast: level across the road, the bluffs and the shore on the sea side of the coast, the hills climbing inland; far off, the land's own shape
function groundM(x,y,dn,p){
 const u=(x-p[0])*p[3]+(y-p[1])*p[4],z0=p[2],ss=p[7],kind=p[6];gCo=null;
 const n1=vn(x*.05,y*.05)-.5,n2=vn(x*.17+9,y*.17)-.5;let h;
 const coast=COASTED(ss)&&kind>=2,[sh,climb]=coast?shoreAt(ss):[0,.3];
 if(coast&&u<0){const e=-u,[C,ce,bw,tz,b]=coastAt(x,y,sh,z0),f=C-ce;gCo=[C,ce,bw,e,tz,b];
  if(e<8)h=z0-.3;
  else if(e<f)h=mix(z0-.6,tz,sm(8,f,e))+n2*.9*sm(10,20,e)*sm(f,f-5,e);
  else if(e<C){const t=(e-f)/ce;h=mix(tz,.9,sm(0,1,t)*.75+t*.25)}
  else if(e<C+bw)h=mix(.9,-.45,(e-C)/bw);
  else h=mix(-.45,-7,sm(C+bw,C+bw+45,e));
  if(e>C-1)h+=(1-b)*max(0,vn(x*.21,y*.21)*.7+vn(x*.6,y*.6)*.3-.42)*4.2*sm(C+bw+16,C+bw+3,e);
  if(dn>140)h=mix(h,base(x,y),sm(140,280,dn));return h}
 const e=max(0,abs(u)-8.5),B0=base(p[0],p[1]),rel=base(x,y)-B0;
 if(coast)h=z0-.3+70*(1-exp(-e*climb/70))+(n1*7+n2*2)*sm(12,40,abs(u));
 else{// the canyon: its sides climb to the level of the land above (the plateau the vineyard stands on), less so as it opens to the sea
  const P=146+18*(vn(x*.0045+2,y*.0045)-.5)*2,depth=max(0,P-z0)*(1-sm(SG.junc-300,SG.junc+20,ss)),W=60+depth*.9,q=sm(6,W,e);
  h=z0-.3+depth*q*q*(3-2*q)*(.85+.3*vn(x*.013,y*.013))+rel*sm(6,60,e)*(1-q)+(n1*5+n2*1.5)*sm(10,40,e)}
 return mix(h,base(x,y),sm(120,280,dn))}
// height by the climb and the avenue: the hill's own shape lifted or cut to the road (the road's heights spread smoothly between its points, as Taurus does),
// level across the road; the forecourt and the school stand on one level
function groundC(x,y,dn,p){
 let a=0,b=0,dmin=1e9;const ci=floor(x/GC),cj=floor(y/GC);
 for(let i=ci-4;i<=ci+4;i++)for(let j=cj-4;j<=cj+4;j++){const L=CG.get(i*4096+j);if(L)for(const q of L){const dx=x-q[0],dy=y-q[1],d2=dx*dx+dy*dy+30,w=1/(d2*d2);if(d2<dmin)dmin=d2;a+=w*(q[2]-.3-base(q[0],q[1]));b+=w}}
 const B=base(x,y),lift=b?a/b*(1-sm(110,160,sqrt(dmin))):0,n1=vn(x*.05,y*.05)-.5,n2=vn(x*.17+9,y*.17)-.5;
 let h=B+lift+(n1*4+n2*1.2)*sm(12,40,dn);h=mix(p[2]-.28,h,sm(6.5,22,dn));
 const cf=campusFlat(x,y);if(cf)h=mix(h,cf[0],cf[1]);
 return h}
// Taurus's land by its roads, as ../taurus/land.js has it (HILL and lift are its own)
function groundT(x,y,dn,p){let h=HILL(x,y)+lift(x,y);const flat=p[2]-.28;h=mix(flat,h,sm(6.5,22,dn));const yl=yardLevel(x,y);if(yl)h=mix(h,yl[0],yl[1]);return h}
// (w3-valley) level pads cut into the hill side of the highway for what stands there: [from s, to s, from, to metres out (right), level: 'road' (the road's
// height at the middle, plus the last) or 'hill' (the hill's own near its front), metres over which the pad meets the hill]. valley.js builds on them
const PADS=[[4712,4744,6.5,16,'road',5,.05],[3852,3926,31,62,'hill',16,0],[6080,6164,13,42,'road',15,.1]];
function padLevel(P){if(P.L===undefined){if(P[4]==='road')P.L=height((P[0]+P[1])/2)+P[6];else{P.L=0;const c=at((P[0]+P[1])/2,P[2]+5),k=gCo;/* the hill's height at the pad's front: cut into the slope behind, not built up in front */P.L=ground(c[0],c[1])+P[6];gCo=k}}return P.L}
function padAt(s,u,m=0){for(const P of PADS)if(s>P[0]-m&&s<P[1]+m&&u>P[2]-m&&u<P[3]+m)return P;return null}
// height of the land at a world point (this takes the place of Taurus's ground(): the vineyard by its roads, the rest by mine). gNear and the rest: the nearest road's
function ground(x,y){
 let [dT,pT]=nearest(x,y);if(dT>150)[dT,pT]=nearest(x,y,true);
 let [dM,pM]=nearM(x,y);if(dM>150)[dM,pM]=nearM(x,y,true);
 let [dC,pC]=nearC(x,y);if(dC>150)[dC,pC]=nearC(x,y,true);
 const wC=sm(-40,40,dM-dC);let h;
 if(wC>=.999)h=groundC(x,y,dC,pC);else if(wC<=.001)h=groundM(x,y,dM,pM);else{const gc=groundC(x,y,dC,pC),gm=groundM(x,y,dM,pM);h=mix(gm,gc,wC);if(wC>.5)gCo=null}
 if(wC>=.999)gCo=null;
 const dN=min(dM,dC),pN=dC<dM?pC:pM;
 const wT=(1-sm(240,420,dT))*sm(-45,45,dN-dT);
 if(wT>=.999)h=groundT(x,y,dT,pT);else if(wT>.001)h=mix(h,groundT(x,y,dT,pT),wT);
 if(dM<100){const u=(x-pM[0])*pM[3]+(y-pM[1])*pM[4],s=pM[5];for(const Q of PADS){const o=max(Q[0]-s,s-Q[1],Q[2]-u,u-Q[3]);if(o<Q[5]&&Q.L!==0)h=mix(h,padLevel(Q),1-sm(0,Q[5],max(0,o)))}}
 const P=dT<dN?pT:pN;gNear=min(dT,dN);gS=P[5];gE=(x-P[0])*P[3]+(y-P[1])*P[4];zNear=P[2];gKind=dT<dN?P[6]:10+P[6];if(dT<dN)gCo=null;
 return h}
// the vines keep off my road (Taurus's vineyard(), with the north track and the canyon road kept clear)
function vineyard(x,y){
 if(x<YARD.x[0]&&x>YARD.x[1]&&y>YARD.s[0]&&y<YARD.s[1])return 0;
 const [dm]=nearM(x,y);if(dm<9)return 0;
 const [dn,p]=nearest(x,y);if(p&&p[6]!==1&&dn<70)return 0;
 let v=0;if(inLap(x,y))v=1;else{let d=1e9;for(const q of LAPPOLY)d=min(d,hypot(x-q[0],y-q[1]));const drive=p&&p[6]===1&&p[5]<0?1-sm(70,110,dn):0;v=max(1-sm(70,105,d),drive)}
 return v*sm(9,16,dm)}
// Taurus's roads drawn on Taurus's own line: for a moment the track is put back as it was
function asTaurus(fn){const my={track:track.map(p=>p),HD:HD.slice(),finish,roadEnd};track.length=0;for(const p of TT.track)track.push(p);HD.length=0;for(const h of TT.HD)HD.push(h);finish=TT.finish;roadEnd=TT.roadEnd;
 try{fn()}finally{track.length=0;for(const p of my.track)track.push(p);HD.length=0;for(const h of my.HD)HD.push(h);finish=my.finish;roadEnd=my.roadEnd}}

// ----- drawing my road -----
// the surface: dirt on the north track (k 26), asphalt (k 1: co.r the shoulder / 4, co.b the edge line / 4); under Taurus's lap where they part, a little lower
function pave(from,to){
 for(let s=from;s<to;s+=2){if(s%48===0)K.put();const b=s+2,w0=pavedAt(s),w1=pavedAt(b),dirt=dirtAt(s),n=dirt?6:8,dz=s<SG.br+90?-.025*sm(SG.br+90,SG.br+40,s):0;
  const C=t=>dirt?[0,0,1.05,1]:[shoulderAt(t)/4,kindAt(t)===5?.4:0,lineAt(t)/4,1],k=dirt?26:1;
  for(let i=0;i<n;i++){const f=-1+2*i/n,g=-1+2*(i+1)/n;K.q4(at(s,f*w0,dz),at(s,g*w0,dz),at(b,g*w1,dz),at(b,f*w1,dz),[f*w0,s],[g*w0,s],[g*w1,b],[f*w1,b],[C(s),C(s),C(b),C(b)],k,[0,0,1])}}
 K.put()}
// a stub: world points with headings; its own asphalt, w half wide, lines at hw
function stubPave(P,w,hw,sh,z0=0){K.group({far:1600},()=>{for(let i=0;i<P.length-1;i++){const [x,y,z,h]=P[i],[x2,y2,z2,h2]=P[i+1],R=[cos(h),-sin(h)],R2=[cos(h2),-sin(h2)],n=8,t=i*2,C=[sh/4,0,hw/4,1],dz=z0*sm(60,10,t);
  for(let j=0;j<n;j++){const f=-1+2*j/n,g=-1+2*(j+1)/n;K.q4([x+R[0]*f*w,y+R[1]*f*w,z+dz],[x+R[0]*g*w,y+R[1]*g*w,z+dz],[x2+R2[0]*g*w,y2+R2[1]*g*w,z2+dz],[x2+R2[0]*f*w,y2+R2[1]*f*w,z2+dz],[f*w,t],[g*w,t],[g*w,t+2],[f*w,t+2],C,1,[0,0,1])}
  for(const e of [-1,1]){const p=[x+R[0]*e*(w-.05),y+R[1]*e*(w-.05),z-.015],q=[x2+R2[0]*e*(w-.05),y2+R2[1]*e*(w-.05),z2-.015],P_=[x+R[0]*e*(w+1.6),y+R[1]*e*(w+1.6),z-.10],Q=[x2+R2[0]*e*(w+1.6),y2+R2[1]*e*(w+1.6),z2-.10];
   K.q4(p,q,Q,P_,[0,0],[0,0],[0,0],[0,0],[[.35,.25,1,0],[.35,.25,1,0],[.9,.62,.96,0],[.9,.62,.96,0]],30,[0,0,1])}
  if(i%24===0)K.put()}})}
const POSTW=[.95,.94,.90],STEEL=[.82,.83,.84],ASH=[.42,.43,.45],TIMB=[.58,.46,.34],CONC=[.86,.84,.80];
// the verges: earth and grass from the edge of the paving, sloping to the ground; on the coast the bluff's own ground (k 29), inland the vineyard's grass (k 10)
function verges(from,to){
 for(let s=from;s<to;s+=4){if(s%48===0)K.put();const b=s+4;
  for(const e of [-1,1]){const w=pavedAt(s),w2=pavedAt(b),O=(t,d,z)=>{const p=at(t,e*d);p[2]=min(ground(p[0],p[1]),p[2]+1.6)+z;return p};
   const coast=kindAt(s)>=2,k=coast?30:10,c=coast?[.85,.12,.98,0]:[.9,.62,.96,0],c0=coast?[.04,0,.95,0]:[.35,.25,1,0];
   if(dirtAt(s))K.q4(at(s,e*(w-.05),-.005),at(b,e*(w2-.05),-.005),at(b,e*(w2+1.2),-.06),at(s,e*(w+1.2),-.06),[e*(w-.05),s],[e*(w2-.05),b],[e*(w2+1.2),b],[e*(w+1.2),s],[0,0,1.05,1],26,[0,0,1]);
   else K.q4(at(s,e*(w-.05),-.015),at(b,e*(w2-.05),-.015),at(b,e*(w2+1.2),-.07),at(s,e*(w+1.2),-.07),[0,0],[0,0],[0,0],[0,0],[c0,c0,c,c],k,[0,0,1]);
   const m=O(s,11.5,.02),n=O(b,11.5,.02);K.q4(at(s,e*(w+1.2),-.07),at(b,e*(w2+1.2),-.07),n,m,[0,0],[0,0],[0,0],[0,0],c,k,[0,0,1])}}
 K.put()}
// white posts with a steel strip: the rail on the sea side
function rail(s0,s1,x){const {q,post}=K,e=sign(x),a=abs(x);for(let s=s0;s<s1;s+=4){const t=min(s+4,s1);post(at(s,e*(a+.22),-.5),at(s,e*(a+.22),.78),.09,POSTW,6,.085);
  for(const [z0,z1] of [[.40,.50],[.50,.62],[.62,.72]])q(at(s,e*(a+(z0===.5?.05:0)),z1),at(t,e*(a+(z0===.5?.05:0)),z1),at(t,e*(a+(z0===.5?.05:0)),z0),at(s,e*(a+(z0===.5?.05:0)),z0),STEEL,16);
  q(at(s,e*(a+.1),.72),at(t,e*(a+.1),.72),at(t,e*(a+.1),.40),at(s,e*(a+.1),.40),ASH,16)}}
// a guide post: white, a black band, a reflector (amber on the right, white on the left)
function guide(s,x){const F=K.frame(s,x),e=sign(x);K.box(F,-.06,-.04,-.3,.06,.04,1.05,POSTW,5);K.box(F,-.061,-.041,.72,.061,.041,.92,[.06,.06,.07],5);K.box(F,-.03,-.045,.82,.03,-.041,.9,e>0?[1.6,.8,.2]:[1.5,1.5,1.4],7)}
// the bends' warning boards: black and yellow chevrons on a post
function chevrons(s,x,dir){const F=K.frame(s,x),z=.9;K.q(F(-.45,0,z+.9),F(.45,0,z+.9),F(.45,0,z),F(-.45,0,z),[1,1,1],6,tileUV(6,dir>0?4:0));K.q(F(-.45,.03,z+.9),F(.45,.03,z+.9),F(.45,.03,z),F(-.45,.03,z),ASH,16);K.post(F(0,.07,-.5),F(0,.07,z+.85),.04,ASH,5)}
// a sign board of the signs picture: row r, w wide, h high, on two posts, its face to the traffic
function board(s,x,r,w,h,z=1.4,turn=0){const F=K.frameAt(at(s,x),heading(s)+turn),uv=rowUV(r);K.q(F(-w/2,0,z+h),F(w/2,0,z+h),F(w/2,0,z),F(-w/2,0,z),[1,1,1],6,uv);K.q(F(w/2,.04,z+h),F(-w/2,.04,z+h),F(-w/2,.04,z),F(w/2,.04,z),ASH,16);
 // the legs go down into the ground wherever it falls away from the road (they stood in the air off the shoulder)
 for(const u of [-w*.32,w*.32]){const t=F(u,.08,0),g=ground(t[0],t[1])-t[2];K.post(F(u,.08,min(-.5,g-.45)),F(u,.08,z+h-.05),.045,ASH,6)}}
// telephone poles along the inland side of the highway, and their wires sagging between
function poles(s0,s1,x){K.group({far:1400},()=>{let last=null;for(let s=s0;s<s1;s+=46){const p=at(s,x);p[2]=ground(p[0],p[1]);const top=add(p,[0,0,9.2]);K.post(add(p,[0,0,-.6]),top,.14,[.40,.32,.25],6,.11,3);
  const F=K.frameAt(top,heading(s));K.box(F,-1.2,-.06,-.75,1.2,.06,-.6,[.36,.29,.22],11);for(const u of [-1,1])K.post(F(u*1.05,0,-.6),F(u*1.05,0,-.4),.04,[.30,.48,.45],5);
  if(last)for(const u of [-1.05,1.05,-.4]){const A1=last(u,0,-.42),B1=F(u,0,-.42);let pr=A1;for(let i=1;i<=8;i++){const t=i/8,q=lerp(A1,B1,t);q[2]-=1.1*4*t*(1-t);K.post(pr,q,.012,[.08,.08,.08],3);pr=q}}
  last=F;if((s-s0)%460===0)K.put()}})}
function furniture(){
 const {group}=K;
 group({far:900},()=>{
  // the canyon road: guide posts every forty metres; chevrons where it bends hard; a rail where the land falls away
  for(let s=SG.lane+20;s<SG.junc-40;s+=40)for(const e of [-1,1])guide(s,e*(pavedAt(s)+.9));
  for(const [a,b,d] of SGBENDS)if(a>SG.lane&&b<SG.junc&&abs(d)>20){const e=d>0?-1:1;for(let s=a+5;s<b;s+=18)chevrons(s,e*(pavedAt(s)+1.3),d)}
  for(let s=SG.lane+60;s<SG.junc-60;s+=4){const r=at(s,-11),l=at(s,11),zr=ground(r[0],r[1]),zl=ground(l[0],l[1]),z=height(s);if(zl<z-3.5&&s%8===0)rail(s,s+8,-(pavedAt(s)+.6));if(zr<z-3.5&&s%8===0)rail(s,s+8,pavedAt(s)+.6)}
  K.put();
  // the coast highway: the rail along the sea side, guide posts on the other, poles on the hill side
  for(let s=SG.hwy;s<SG.fork;s+=8){if(s>5700&&s<5990||railGap(s))continue;rail(s,s+8,-(pavedAt(s)+.55));if(s%40===0)guide(s,pavedAt(s)+.9);if(s%240===0)K.put()}
  // the climb to the school: rails where the hill falls away, chevrons round the hairpins, guide posts
  for(let s=SG.climb+20;s<SG.gates-40;s+=8){const r=at(s,-10),l=at(s,10),z=height(s);if(ground(r[0],r[1])<z-2.5&&!GATES.near(r[0],r[1],12))rail(s,s+8,-(pavedAt(s)+.6));if(ground(l[0],l[1])<z-2.5&&!GATES.near(l[0],l[1],12))rail(s,s+8,pavedAt(s)+.6);if(s%48===0)for(const e of [-1,1])guide(s,e*(pavedAt(s)+.9));if(s%240===0)K.put()}
  for(const [a,b,d] of SGBENDS)if(a>=SG.climb-80&&abs(d)>60){const e=d>0?-1:1;for(let s=a+4;s<b;s+=14){const q=at(s,e*(pavedAt(s)+1.4));if(!GATES.near(q[0],q[1],9))chevrons(s,e*(pavedAt(s)+1.4),d)}}   // fix-approaches: none across the bay road's mouth (school.js SGFORK)
  K.put();
  // the boards: at the foot of the canyon the junction with the highway, then the highway's own board north
  board(SG.junc-95,pavedAt(SG.junc-95)+3.2,5,6.4,.8,1.7);board(SG.hwy+260,pavedAt(SG.hwy+260)+3.4,3,7.2,.9,2.3);
 });
 poles(SG.hwy+80,SG.bay-40,pavedAt(3000)+6.5);
}
