// ---------- SCORPIO: the square in front of City Hall, Keep Up's own ----------
// The race finishes on Union Street beside the square in front of City Hall, the square Leo's race starts from an hour later (the column with
// the star, City Hall and its clock tower, the fountain, the plane trees and their strings of bulbs, the houses round it). It is Keep Up's square,
// built by Keep Up's own code, copied here and closed inside KCITY so that none of its names meet Gemini's or this road's:
//   ../keep-up/route.js: the road (as ../leo/ku.js has it: kAt, kHeading, kHeight; at, heading, height are these here),
//   ../keep-up/world.js: the geometry kit K (changed: its chunks keep only what is kept, KEEP below; done() also hands back its lamps),
//                        the materials, the halos and the sky's program (not its mirrors or drawing: world.js draws, through KCITY.draw and KCITY.sky),
//   ../keep-up/city.js:  the whole of downtown, unchanged.
// Then this road's own glue at the end. Change Keep Up's square and change this copy (and Leo's, which builds the same square).
const KCITY=(()=>{
// ---------- KEEP UP: the road itself. Everything else reads its shape from here. ----------
// Marks along the road, in metres from the start line on the lane outside the Academy's Lodge Gate.
// KU: 1 while Keep Up's line is the one at(), heading() and height() read (see line.js). Declared first: Keep Up's files call at() as they load.
const A={gate:392,pass:440,cutA:1405,cutB:1545,crkA:1702,crkB:1758,look:2205,fallen:2960,
 t1a:3620,t1b:4150,t2a:4280,t2b:4720,br0:4880,tw1:5150,tw2:5900,br1:6170,ramp:6200,city:6700,
 c1a:7000,c1b:7075,c2a:7700,c2b:7775,fin:8770,altair:8900,end:9330};
const kRoadStart=-60,kRoadEnd=A.end+200;
// [from, to, degrees]: a bend eased in and out. Positive turns right.
const bends=[[70,190,22],[210,350,-34],[470,600,47],[640,800,-50],[820,1000,85],[1150,1340,-145],[1380,1500,20],[1520,1640,-20],
 [1780,1970,145],[2010,2130,-34],[2290,2395,34],[2400,2590,-140],[2640,2820,45],[2850,3020,-40],[3050,3280,80],
 [3700,4060,38],[4330,4640,-33],[4740,4860,-20],[6260,6480,75],[6500,6680,-45],[A.c1a,A.c1b,90],[A.c2a,A.c2b,-90],[8350,8500,25],[8560,8700,-25]];
const grades=[[-60,0],[60,0],[150,-2],[350,-1.5],[440,0],[500,-3],[640,-6.5],[1150,-6.5],[1245,-9],[1340,-7],[1640,-6],[1680,-1.5],[1760,-1.5],[1800,-7],[1875,-9],[1970,-7],[2110,-5],[2150,-1],[2260,-1],[2300,-6],[2400,-7],[2495,-9],[2590,-7],[3050,-6],[3250,-3],[3350,.5],[3600,-.5],[3660,-3.5],[4100,-3.5],[4150,-1.5],[4280,-1.5],[4320,-4],[4680,-4],[4740,-1.5],[4890,2.1],[5480,2.1],[5570,-2.1],[6160,-2.1],[6240,-7],[6640,-7],[6720,0],[9999,0]];
const kTrack=[],kHD=new Float64Array(kRoadEnd-kRoadStart+4);
{
 const G=new Float64Array(kHD.length);let gi=0;
 for(let i=0;i<kHD.length;i++){
  const s=i+kRoadStart;let h=0;for(const [a,b,d] of bends)if(s>a)h+=d*sm(a,b,s);kHD[i]=h*PI/180;
  while(gi<grades.length-2&&s>grades[gi+1][0])gi++;G[i]=mix(grades[gi][1],grades[gi+1][1],clamp((s-grades[gi][0])/(grades[gi+1][0]-grades[gi][0])))*.01
 }
 const g=i=>{let t=0;for(let k=-20;k<=20;k++)t+=G[clamp(i+k,0,G.length-1)];return t/41};
 const P=[[0,0,0]];for(let i=0;i<kHD.length-2;i++){const h=(kHD[i]+kHD[i+1])/2,p=P[i];P.push([p[0]+sin(h),p[1]+cos(h),p[2]+g(i)])}
 const o=P[-kRoadStart];for(const p of P)kTrack.push([p[0]-o[0],p[1]-o[1],p[2]-o[2]])
}
function kHeading(s){s=clamp(s-kRoadStart,0,kHD.length-2);const i=floor(s);return mix(kHD[i],kHD[i+1],s-i)}
function kHeight(s){s=clamp(s-kRoadStart,0,kTrack.length-2);const i=floor(s);return mix(kTrack[i][2],kTrack[i+1][2],s-i)}
function kAt(s,x=0,z=0){const i=clamp(floor(s)-kRoadStart,0,kTrack.length-2),a=kTrack[i],b=kTrack[i+1],q=s-floor(s);return [mix(a[0],b[0],q)+x*(b[1]-a[1]),mix(a[1],b[1],q)-x*(b[0]-a[0]),mix(a[2],b[2],q)+z]}

// Paved half width, and how much of the road is bridge or city (four lanes) instead of the two-lane pass.
const wide=s=>sm(4745,4875,s);
const paved=s=>s<40?6.2+5*(1-sm(2,20,s)):mix(6.2,s<A.ramp?7.6:mix(7.6,6.9,sm(A.ramp,6420,s)),wide(s));
const cityZ=kHeight(7000),seaZ=cityZ-4.2;
// Cross streets downtown: the centre line of each, 8 m to either side. Crosswalks sit at 9..13 m from the centre.
const CROSS=[6880,7180,7310,7440,7570,7890,8010,8130,8250,8745,9030,9160],crossAt=s=>CROSS.some(c=>abs(s-c)<8),walkAt=s=>CROSS.some(c=>{const d=abs(s-c);return d>9&&d<13});
// Air along the road: [s, how far you can see, fog colour].
const AIR=[[0,150,.083,.108,.176],[1130,160,.083,.108,.176],[1200,300,.083,.108,.18],[1330,300,.083,.108,.18],[1390,170,.075,.1,.165],[1780,170,.075,.1,.165],[1860,300,.083,.108,.18],[1960,220,.083,.108,.18],[2110,300,.083,.108,.18],[2300,300,.083,.108,.18],[2420,280,.083,.108,.18],[2600,200,.075,.1,.165],[2700,150,.07,.095,.155],[3200,170,.07,.095,.155],[3380,360,.078,.1,.17],[3600,400,.078,.1,.17],[3650,420,.12,.08,.05],[4130,420,.12,.08,.05],[4165,320,.078,.1,.17],[4260,320,.078,.1,.17],[4300,420,.085,.085,.085],[4600,460,.085,.085,.09],[4650,900,.085,.098,.16],[4735,1100,.087,.101,.17],[4900,1500,.087,.101,.17],[6000,1500,.09,.1,.168],[6300,900,.1,.1,.16],[6800,520,.112,.1,.145],[9999,520,.112,.1,.145]];
function airAt(s){let i=0;while(i<AIR.length-2&&s>AIR[i+1][0])i++;const a=AIR[i],b=AIR[i+1],q=clamp((s-a[0])/(b[0]-a[0]));return a.map((v,j)=>mix(v,b[j],q))}
// The city's waterfront runs east-west at this y; land (z = cityZ) lies north of it, the bay (z = seaZ) south.
const shoreY=x=>4868;

const at=kAt,heading=kHeading,height=kHeight;
// ---------- ../keep-up/world.js (part) ----------
let seed=1906;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
// Fixed lattice noise. Nothing here uses the shared random stream.
const hsh=(i,j=0)=>{let v=sin(i*127.1+j*311.7)*43758.5453;return v-floor(v)};
function vn(x,y){let i=floor(x),j=floor(y),u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return mix(mix(hsh(i,j),hsh(i+1,j),u),mix(hsh(i,j+1),hsh(i+1,j+1),u),v)}

// ===== the kit: K.q and friends write quads into the current chunk =====
const K=(()=>{
 let buf=new Float32Array(9*6*4096),n=0,addb=new Float32Array(9*6*512),m=0,opt={};
 const raw=[],lamps=[],glows=[];
 function vert(w,u,v,c,k){
  if(k>=100){if(m+9>addb.length){const t=new Float32Array(addb.length*2);t.set(addb);addb=t}
   addb[m]=w[0];addb[m+1]=w[1];addb[m+2]=w[2];addb[m+3]=u;addb[m+4]=v;addb[m+5]=c[0];addb[m+6]=c[1];addb[m+7]=c[2];addb[m+8]=k;m+=9;return}
  if(n+9>buf.length){const t=new Float32Array(buf.length*2);t.set(buf);buf=t}
  buf[n]=w[0];buf[n+1]=w[1];buf[n+2]=w[2];buf[n+3]=u;buf[n+4]=v;buf[n+5]=c[0];buf[n+6]=c[1];buf[n+7]=c[2];buf[n+8]=k;n+=9}
 // A,B,C,D go round the quad; uv=[u at A and D, v at A and B, u at B and C, v at C and D]
 function q(A,B,C,D,c,k=0,uv=[0,0,1,1]){const [x,y,r,b]=uv;vert(A,x,y,c,k);vert(B,r,y,c,k);vert(C,r,b,c,k);vert(A,x,y,c,k);vert(C,r,b,c,k);vert(D,x,b,c,k)}
 // the same with a free uv for each corner
 function q4(A,B,C,D,a,b,c,d,col,k=0){vert(A,...a,col,k);vert(B,...b,col,k);vert(C,...c,col,k);vert(A,...a,col,k);vert(C,...c,col,k);vert(D,...d,col,k)}
 function tri(A,B,C,a,b,c,col,k=0){vert(A,...a,col,k);vert(B,...b,col,k);vert(C,...c,col,k)}
 // round bar from A to B
 function post(P,Q,r,c,sides=6,r2=r,k=0){
  const t=unit(sub(Q,P)),u=unit(cross(t,abs(t[2])>.91?[1,0,0]:up)),v=cross(u,t),o=i=>add(mul(u,cos(TAU*i/sides)),mul(v,sin(TAU*i/sides)));let h=o(0);
  for(let i=1;i<=sides;i++){const l=o(i),col=k===7?c:mul(c,.72+.3*h[0]+.17*h[2]);q(add(P,mul(h,r)),add(P,mul(l,r)),add(Q,mul(l,r2)),add(Q,mul(h,r2)),col,k,[(i-1)/sides,1,i/sides,0]);h=l}}
 // frames: u to the right, v forward, z up. At a road point, or at any world point with a compass heading (radians, 0 = +y, clockwise)
 function frameAt(o,h){const U=[cos(h),-sin(h)],V=[sin(h),cos(h)];return (u,v,z)=>[o[0]+U[0]*u+V[0]*v,o[1]+U[1]*u+V[1]*v,o[2]+z]}
 const frame=(s,x=0)=>frameAt(at(s,x),heading(s));
 // box in a frame, faces shaded a little by side; uv repeats on each side unless given
 function box(F,u0,v0,z0,u1,v1,z1,c,k=5,uv=[0,0,1,1],lid=c,kl=k){
  q(F(u0,v0,z1),F(u1,v0,z1),F(u1,v0,z0),F(u0,v0,z0),c,k,uv);q(F(u1,v1,z1),F(u0,v1,z1),F(u0,v1,z0),F(u1,v1,z0),mul(c,.9),k,uv);
  q(F(u1,v0,z1),F(u1,v1,z1),F(u1,v1,z0),F(u1,v0,z0),mul(c,.78),k,uv);q(F(u0,v1,z1),F(u0,v0,z1),F(u0,v0,z0),F(u0,v1,z0),mul(c,.84),k,uv);
  q(F(u0,v1,z1),F(u1,v1,z1),F(u1,v0,z1),F(u0,v0,z1),lid,kl,uv);q(F(u0,v0,z0),F(u1,v0,z0),F(u1,v1,z0),F(u0,v1,z0),mul(c,.45),k,uv)}
 // lamp: light baked into every surface within R metres. glow: the visible halo of a light source, hidden by whatever stands in front of it
 const lamp=(p,c,I=1,R=16)=>lamps.push({p,c:mul(c,I),R});
 const glow=(p,c,r=1,range=0)=>glows.push({p,c,r,range,from:opt.from??-1e9,to:opt.to??1e9});
 function pack(a,n){
  let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<n;i+=9)for(let j=0;j<3;j++){lo[j]=min(lo[j],a[i+j]);hi[j]=max(hi[j],a[i+j])}
  return {a:a.slice(0,n),c:mul(add(lo,hi),.5),rad:hypot(...sub(hi,lo))*.5}}
 function put(){if(n){const a=KEEP(buf,n);if(a.length)raw.push({...opt,...pack(a,a.length)})}if(m){const a=KEEP(addb,m);if(a.length)raw.push({...opt,blend:1,...pack(a,a.length)})}n=m=0}   // Scorpio: only what is kept (KEEP, below)
 // everything written inside fn shares these options: from/to = the stretch of road (player s) in which it can be drawn,
 // far = draw distance in metres (default: the fog), bay = also mirrored in the bay water, flat = not mirrored in the wet road
 function group(o,fn){put();const was=opt;opt={...was,...o};fn();put();opt=was}
 // kroad-speed (24 Dec): the light bake, one chunk at a time, in a small function of its own (WebKit compiles it well; inside done() it ran 4x
 // slower; as ../keep-up/world.js). The same lamps in the same order, from flat arrays: LP = x,y,z,R²,r,g,b per lamp, and the 32 m cells as one grid over the lamps'
 // extent (lamp indices LI[CS[c]..CS[c+1]]). Same sums, same bytes as the Map of lamp objects it replaces
 function bake(a,b,N,lit,G){
  const {cell,i0,GW,GH,CS,LI,LP}=G;
  for(let t=0;t<N;t+=3){
   const o=t*9;let nx=(a[o+10]-a[o+1])*(a[o+20]-a[o+2])-(a[o+11]-a[o+2])*(a[o+19]-a[o+1]),ny=(a[o+11]-a[o+2])*(a[o+18]-a[o])-(a[o+9]-a[o])*(a[o+20]-a[o+2]),nz=(a[o+9]-a[o])*(a[o+19]-a[o+1])-(a[o+10]-a[o+1])*(a[o+18]-a[o]);
   let nl=-1;
   for(let i=o;i<o+27;i+=9){
    let r=0,g=0,bl=0;
    if(lit){const x=a[i],y=a[i+1],ci=floor(x/cell)-i0,cj=floor(y/cell)-G.j0;
     if(ci>=0&&ci<GW&&cj>=0&&cj<GH){const c=ci*GH+cj,qe=CS[c+1];let q=CS[c];
      if(q<qe){if(nl<0){nl=hypot(nx,ny,nz)||1;nx/=nl;ny/=nl;nz/=nl}const z=a[i+2];
       for(;q<qe;q++){const L=LI[q]*7,dx=LP[L]-x,dy=LP[L+1]-y,dz=LP[L+2]-z,d2=dx*dx+dy*dy+dz*dz,R2=LP[L+3];if(d2<R2){let w=1-d2/R2;w*=w*(.3+.7*abs(nx*dx+ny*dy+nz*dz)/(sqrt(d2)+.01));r+=LP[L+4]*w;g+=LP[L+5]*w;bl+=LP[L+6]*w}}}}}
    const z=i*4+32;b[z]=min(255,sqrt(r/3)*255);b[z+1]=min(255,sqrt(g/3)*255);b[z+2]=min(255,sqrt(bl/3)*255);b[z+3]=a[i+8]}
  }}
 function done(){
  put();
  const cell=32,H=new Map();
  for(const l of lamps)for(let i=floor((l.p[0]-l.R)/cell);i<=floor((l.p[0]+l.R)/cell);i++)for(let j=floor((l.p[1]-l.R)/cell);j<=floor((l.p[1]+l.R)/cell);j++){const k=i*65536+j;H.has(k)||H.set(k,[]);H.get(k).push(l)}
  const NL=lamps.length,LP=new Float64Array(NL*7);let i0=1e9,i1=-1e9,j0=1e9,j1=-1e9;
  for(let q=0;q<NL;q++){const l=lamps[q],o7=q*7;LP[o7]=l.p[0];LP[o7+1]=l.p[1];LP[o7+2]=l.p[2];LP[o7+3]=l.R*l.R;LP[o7+4]=l.c[0];LP[o7+5]=l.c[1];LP[o7+6]=l.c[2];
   i0=min(i0,floor((l.p[0]-l.R)/cell));i1=max(i1,floor((l.p[0]+l.R)/cell));j0=min(j0,floor((l.p[1]-l.R)/cell));j1=max(j1,floor((l.p[1]+l.R)/cell))}
  const GW=NL?i1-i0+1:0,GH=NL?j1-j0+1:0,CS=new Int32Array(GW*GH+1),cover=(l,fn)=>{for(let i=floor((l.p[0]-l.R)/cell);i<=floor((l.p[0]+l.R)/cell);i++)for(let j=floor((l.p[1]-l.R)/cell);j<=floor((l.p[1]+l.R)/cell);j++)fn((i-i0)*GH+j-j0)};
  for(const l of lamps)cover(l,c=>CS[c+1]++);
  for(let c=0;c<GW*GH;c++)CS[c+1]+=CS[c];
  const LI=new Int32Array(CS[GW*GH]),fill=CS.slice(0,GW*GH);
  for(let q=0;q<NL;q++)cover(lamps[q],c=>LI[fill[c]++]=q);
  const G={cell,i0,j0,GW,GH,CS,LI,LP};
  const out=[];let quads=0;
  for(const ch of raw){
   const a=ch.a,N=a.length/9;quads+=N/6;
   const f=new Float32Array(N*9),b=new Uint8Array(f.buffer);f.set(a);bake(a,b,N,!ch.blend&&NL>0,G);
   const vao=gl.createVertexArray();gl.bindVertexArray(vao);buff(f);attr(0,3,gl.FLOAT,36,0);attr(1,2,gl.FLOAT,36,12);attr(2,3,gl.FLOAT,36,20);attr(3,4,gl.UNSIGNED_BYTE,36,32,true);gl.bindVertexArray(null);
   out.push({vao,n:N,c:ch.c,rad:ch.rad,blend:ch.blend,from:ch.from??-1e9,to:ch.to??1e9,far:ch.far,bay:ch.bay,flat:ch.flat});ch.a=null
  }
  // the light at a place from six sides (+x -x +y -y +z -z), for the people who stand there
  const lightAt=p=>{const L=H.get(floor(p[0]/cell)*65536+floor(p[1]/cell))||[],o=[];
   for(let a=0;a<3;a++)for(const e of [1,-1]){const c=mul([.10,.115,.17],a===2&&e<0?.5:1);for(const l of L){const d=sub(l.p,p),d2=dot(d,d),R2=l.R*l.R;if(d2<R2){let w=1-d2/R2;w*=w*(.22+.78*max(0,e*d[a])/(sqrt(d2)+.01));for(let k=0;k<3;k++)c[k]+=l.c[k]*w}}o.push(...c.map(v=>min(2.2,v)))}
   return o};
  return {chunks:out,quads,lamps:lamps.length,lampList:lamps,glows,lightAt}}
 return {q,q4,tri,post,frame,frameAt,box,lamp,glow,group,put,done}
})();
const ORANGE=[1,.62,.25],WARM=[1,.8,.52],ICE=[.68,.83,1],STEEL=[.43,.47,.515],ASH=[.135,.14,.16];
const FOLK=[],PARKED=[];
// ---------- ../keep-up/city.js ----------
// ---------- Downtown Port Aurelia: arrival street, Meridian Street, Union Street, the square, Altair, and the skyline ----------
// Parts: 1 atlas of signs, posters and shop interiors (canvas 2D), 2 materials (GLSL kinds 60-89, 130-149), 3 building kit, 4 streets and lots, 5 landmarks, 6 skyline.
// ===== 1 atlas: where each picture sits, in pixels of a 2048 x 2560 sheet =====
const CTY={},ctyCells={};
const ctyCell=(n,x,y,w,h,d)=>{ctyCells[n]=[x,y,w,h,d]};
const ctyUV=n=>{const c=ctyCells[n];if(!c)throw Error('no atlas cell '+n);const [x,y,w,h]=c;return [(x+1)/2048,(y+1)/2560,(x+w-1)/2048,(y+h-1)/2560]};
// shop boards: name, ground, ink, font, small line
const ctyBOARDS=[['Oriel','#12301f','#e8c478','italic 700 46px Georgia','WINES & SPIRITS'],['BELLWEATHER & SONS','#1b1a1c','#e9dfc9','700 34px Georgia','OUTFITTERS SINCE 1911'],['CAFÉ LUMEN','#5a1a12','#ffe2a6','700 40px Futura,Arial',''],['NOCTURNE RECORDS','#0c0c14','#ff5fa2','900 36px Arial','VINYL · CD · RARITIES'],
 ['Galerie Nocturne','#d9d3c6','#17161a','500 40px Didot,Georgia',''],['HARLOWE EXCHANGE','#23272d','#cfd8e2','500 36px Futura,Arial',''],['Marchetti','#f1ead9','#7c1420','italic 700 46px Georgia','SCARPE'],['THE BRASS FINCH','#101c33','#e9b95a','700 38px Georgia','PUBLIC HOUSE'],
 ['PAPER MOON BOOKS','#1f3a44','#f4ecd2','700 36px Georgia','OPEN LATE'],['KESTREL CAMERA','#f2c21d','#16161a','900 38px Arial','REPAIRS · DARKROOM'],['LA PALOMA','#0d4d52','#ffd9a8','italic 900 44px Georgia','CUBAN KITCHEN'],['SATORI NOODLE','#a81616','#fff1d8','900 42px Arial','麺  OPEN TO 3 AM  麺'],
 ['VANTAGE AUDIO','#0b1226','#69d2ff','900 40px Futura,Arial',''],['ROSEWATER','#e7c7c4','#5b1d33','500 42px Didot,Georgia','PARFUMERIE'],["HALLORAN'S",'#0f2b16','#f3e3a4','900 44px Georgia','BAR & GRILL'],['TESSERA','#e9e6df','#23242a','300 46px Futura,Arial',''],
 ['BLUE HERON PHARMACY','#0f3f78','#f1f6ff','900 34px Arial','PRESCRIPTIONS  24 HOURS'],['FIFTH NOTE','#160a1e','#c38bff','italic 900 44px Georgia','JAZZ CELLAR'],['Aldous · Tailor','#2c1f18','#e7cf9f','italic 600 42px Georgia',''],['MERCER & VALE','#2a0d14','#f0d49a','600 42px Didot,Georgia',''],
 ['SABLE','#08080a','#f4f1ea','300 48px Futura,Arial',''],['CORSO ESPRESSO','#efe7d2','#1f5a3b','900 38px Arial','BAR  ITALIANO'],['THE VELVET ROOM','#3a0820','#ffb3c8','italic 700 40px Georgia',''],['DRAGON GATE','#7a0d0d','#ffd24a','900 42px Georgia','RESTAURANT  龍門'],
 ['24 HR GARAGE','#f4c400','#111111','900 42px Arial','PARK · WASH · TYRES'],['SUDS LAUNDROMAT','#2a8fa8','#ffffff','900 36px Arial',''],['QUILL & COMPASS','#1d2531','#d9c08a','600 36px Georgia','MAPS · PENS · PAPER'],['STAR LOANS','#162a5c','#ffe14d','900 42px Arial','WE BUY GOLD'],
 ['CITY NEWS','#14324a','#f6f1df','900 44px Arial','PAPERS · TOBACCO'],['HARPER STEET FLOWERS'.replace('STEET','LANE'),'#e7eadb','#2f5a35','italic 600 38px Georgia',''],['TIDEWATER OYSTER BAR','#0f2f39','#ffe8c2','700 34px Georgia',''],['LINDEN HARDWARE','#7c2f14','#f8e9c9','900 38px Arial','EST. 1934'],
 ['PETIT SOLEIL','#f6ead0','#b5541c','italic 700 42px Georgia','BOULANGERIE'],['ARCADE 88','#12062a','#4ff0d0','900 42px Arial','COIN-OP · PINBALL'],['Montrose & Finch','#203a30','#efe2bd','italic 600 40px Georgia','CIGARS'],['LUCKY STRIKE BOWL'.replace('STRIKE','PIN'),'#c9401f','#fff2cf','900 38px Arial','12 LANES'],
 ['NIGHT OWL DINER','#19355c','#ffd86a','900 38px Arial','BREAKFAST ALL NIGHT'],['ISLA PERFUMES','#ded7ea','#42305e','500 40px Didot,Georgia',''],['GOLDEN LOTUS','#5c1230','#ffd27a','700 40px Georgia','TEA HOUSE'],['BRIGHTLINE OPTICAL','#e8eef2','#17507a','900 34px Arial','EYES TESTED'],
 ['EAST QUAY FISH CO.','#0d3b40','#e9f4ee','900 34px Georgia',''],['CASTELLANE','#151515','#d8b26a','500 44px Didot,Georgia','JEWELLERS'],['TURNTABLE','#e6b32a','#2a1208','900 42px Arial','USED RECORDS'],['THE COPPER KETTLE','#4a2413','#ffcf9a','700 36px Georgia','SUPPERS']];
ctyBOARDS.forEach((b,i)=>ctyCell('b'+i,(i%4)*512,floor(i/4)*64+(i>31?1536:0),512,64,(g,w,h)=>{
 g.fillStyle=b[1];g.fillRect(0,0,w,h);const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(255,255,255,.16)');q.addColorStop(.5,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(0,0,0,.3)');g.fillStyle=q;g.fillRect(0,0,w,h);
 g.strokeStyle=b[2];g.globalAlpha=.55;g.lineWidth=1.5;if(i%3)g.strokeRect(5,5,w-10,h-10);g.globalAlpha=1;g.fillStyle=b[2];g.textAlign='center';g.font=b[3];g.fillText(b[0],w/2,b[4]?40:47,w-40);if(b[4]){g.font='700 13px Arial';g.fillText(b[4].split('').join(' '),w/2,57,w-60)}}));
// neon painted as tubes: wide soft strokes under a pale core. Black means nothing is added.
const ctyTube=(g,c,w,path)=>{g.lineCap=g.lineJoin='round';for(const [k,a,col] of [[5.5,.10,c],[3.2,.22,c],[1.7,.75,c],[.62,.95,'#fff4ee']]){g.strokeStyle=col;g.globalAlpha=a;g.lineWidth=w*k;g.beginPath();path(g);g.stroke()}g.globalAlpha=1};
const ctyGlowText=(g,t,x,y,font,c,mw)=>{g.textAlign='center';g.font=font;g.lineJoin='round';for(const [k,a,col] of [[16,.10,c],[9,.2,c],[4,.8,c],[1.2,1,'#fff6f0']]){g.strokeStyle=col;g.globalAlpha=a;g.lineWidth=k;g.strokeText(t,x,y,mw)}g.globalAlpha=1};
// billboards
const ctyPANEL=[
 (g,w,h)=>{const q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,'#071a3a');q.addColorStop(.6,'#2f6fb5');q.addColorStop(1,'#f3b46d');g.fillStyle=q;g.fillRect(0,0,w,h);g.fillStyle='rgba(255,255,255,.12)';for(let i=0;i<9;i++)g.fillRect(0,150+i*11+i*i,w,3);g.fillStyle='#f6f3ea';g.beginPath();g.moveTo(250,170);g.lineTo(430,92);g.lineTo(470,60);g.lineTo(480,64);g.lineTo(462,104);g.lineTo(340,186);g.lineTo(390,232);g.lineTo(372,236);g.lineTo(306,196);g.lineTo(262,196);g.fill();g.font='900 62px Futura,Arial';g.fillText('VOLANTE',26,76);g.font='500 24px Arial';g.fillText('Port Aurelia to Lisbon, nightly',28,112)},
 (g,w,h)=>{g.fillStyle='#0a0508';g.fillRect(0,0,w,h);const q=g.createRadialGradient(380,130,10,380,130,190);q.addColorStop(0,'#ff8a3d');q.addColorStop(.5,'#8e1c2c');q.addColorStop(1,'rgba(10,5,8,0)');g.fillStyle=q;g.fillRect(0,0,w,h);g.fillStyle='rgba(255,220,160,.92)';g.fillRect(352,70,56,18);g.beginPath();g.moveTo(340,96);g.lineTo(420,96);g.lineTo(436,222);g.lineTo(324,222);g.fill();g.fillStyle='#5a1020';g.fillRect(338,140,84,44);g.fillStyle='#ffe9c9';g.font='italic 700 58px Georgia';g.fillText('Nocturne',28,120);g.font='500 22px Georgia';g.fillText('wear it after dark',32,158)},
 (g,w,h)=>{g.fillStyle='#e9262a';g.fillRect(0,0,w,h);g.fillStyle='#ffd93b';g.beginPath();for(let i=0;i<32;i++){const r=i%2?70:118,a=i*PI/16;g.lineTo(400+cos(a)*r,128+sin(a)*r)}g.fill();g.fillStyle='#111';g.font='900 66px Arial';g.textAlign='center';g.fillText('98.8',400,150);g.textAlign='left';g.fillStyle='#fff';g.font='900 62px Arial';g.fillText('NIGHT',26,96);g.fillText('SHIFT FM',26,160);g.font='700 24px Arial';g.fillText('all night. every night.',28,206)},
 (g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#1a0b2e');q.addColorStop(.6,'#c22a6a');q.addColorStop(1,'#ffb35a');g.fillStyle=q;g.fillRect(0,0,w,h);g.fillStyle='#12081f';for(let i=0;i<24;i++){const b=18+90*hsh(i,900);g.fillRect(i*22,h-b,20,b)}g.fillStyle='#ffe9b0';for(let i=0;i<160;i++)g.fillRect(i*37%512,h-8-hsh(i,901)*70,2,3);g.fillStyle='#fff';g.font='900 50px Futura,Arial';g.fillText('THE LAST ORDER',24,72,460);g.font='600 22px Arial';g.fillText('IN CINEMAS  OCTOBER 27',26,104)},
 (g,w,h)=>{g.fillStyle='#f2efe6';g.fillRect(0,0,w,h);g.fillStyle='#0f1520';g.beginPath();g.arc(388,128,104,0,TAU);g.fill();g.strokeStyle='#d8b36a';g.lineWidth=7;g.stroke();g.lineWidth=3;for(let i=0;i<12;i++){const a=i*TAU/12;g.beginPath();g.moveTo(388+cos(a)*82,128+sin(a)*82);g.lineTo(388+cos(a)*94,128+sin(a)*94);g.stroke()}g.lineWidth=5;g.strokeStyle='#f2efe6';g.beginPath();g.moveTo(388,128);g.lineTo(388,56);g.moveTo(388,128);g.lineTo(430,156);g.stroke();g.fillStyle='#14181f';g.font='500 58px Didot,Georgia';g.fillText('Halcyon',24,120);g.font='400 20px Georgia';g.fillText('time, well kept',28,156)},
 (g,w,h)=>{g.fillStyle='#06251f';g.fillRect(0,0,w,h);g.fillStyle='#d98e2b';g.beginPath();g.moveTo(360,30);g.lineTo(452,30);g.lineTo(438,234);g.lineTo(374,234);g.fill();g.fillStyle='#fff6df';g.beginPath();g.ellipse(406,34,56,22,0,0,TAU);g.fill();g.fillStyle='#ffcf5a';g.font='900 62px Georgia';g.fillText('HARBOR',24,102);g.fillText('LIGHT',24,164);g.font='600 22px Georgia';g.fillText('Lager brewed on Pier 9',26,204)}];
ctyPANEL.forEach((f,i)=>ctyCell('p'+i,(i%3)*512,512+floor(i/3)*256,512,256,f));
ctyCell('meridian',1536,512,128,512,(g,w,h)=>{g.fillStyle='#4a0714';g.fillRect(0,0,w,h);g.fillStyle='#8c0f22';g.fillRect(10,10,w-20,h-20);g.strokeStyle='#ffc24d';g.lineWidth=4;g.strokeRect(12,12,w-24,h-24);[...'MERIDIAN'].forEach((c,i)=>ctyGlowText(g,c,64,70+i*59,'900 58px Futura,Arial','#ffd27a',80))});
// leaf mass, palm frond, shutters, street names
ctyCell('leaf',1664,512,256,256,(g,w,h)=>{for(let i=0;i<1500;i++){const a=hsh(i,911)*TAU,r=sqrt(hsh(i,912))*112,cl=.75+.4*hsh(floor(a*2),913),x=128+cos(a)*r*cl,y=124+sin(a)*r*.92*cl,t=.45+.55*hsh(i,914)-.25*(y/h);g.fillStyle=`rgb(${round(96*t+30)},${round(112*t+34)},${round(52*t+14)})`;g.beginPath();const q=hsh(i,915)*TAU,k=4+6*hsh(i,916);g.ellipse(x,y,k,k*.55,q,0,TAU);g.fill()}});
ctyCell('frond',1664,768,256,64,(g,w,h)=>{g.strokeStyle='#7c8a4c';g.lineWidth=4;g.beginPath();g.moveTo(0,32);g.lineTo(250,32);g.stroke();for(let i=0;i<52;i++){const x=6+i*4.7,l=30*sin(min(1,(i+6)/22)*PI/2)*(1-.55*(i/52)**3);for(const e of [-1,1]){const t=.55+.45*hsh(i,920+e);g.strokeStyle=`rgb(${round(88*t)},${round(112*t)},${round(58*t)})`;g.lineWidth=3.4;g.beginPath();g.moveTo(x,32);g.lineTo(x+16,32+e*l);g.stroke()}}});
for(const j of [0,1,2,3,4])ctyCell('shut'+j,j<2?1664:80+(j-2)*256,j<2?832+j*96:2460,256,96,(g,w,h)=>{for(let y=0;y<h;y+=6){const q=g.createLinearGradient(0,y,0,y+6);q.addColorStop(0,'#8a8f96');q.addColorStop(.6,'#5c6067');q.addColorStop(1,'#33363b');g.fillStyle=q;g.fillRect(0,y,w,6)}g.globalAlpha=.85;g.lineJoin='round';g.font='900 italic 58px Arial Black,Arial';g.textAlign='center';const t=['KROMA','vex 13','OKTO','nine lives','SOL+'][j];g.strokeStyle=['#101018','#f4f4f4','#f7e45a','#1b1024','#20304a'][j];g.lineWidth=12;g.strokeText(t,w/2,68,230);g.fillStyle=['#37c6d8','#d22f7a','#26262c','#ff8a2a','#e8e8e0'][j];g.fillText(t,w/2,68,230);g.globalAlpha=1});
ctyCell('roll',1920,512,128,96,(g,w,h)=>{for(let y=0;y<h;y+=6){const q=g.createLinearGradient(0,y,0,y+6);q.addColorStop(0,'#7c8087');q.addColorStop(.6,'#565a61');q.addColorStop(1,'#2c2f34');g.fillStyle=q;g.fillRect(0,y,w,6)}g.fillStyle='#c99a1c';g.fillRect(0,h-8,w,4);g.fillStyle='rgba(20,18,16,.5)';g.fillRect(10,30,34,20)});
// roof signs lying on their side, the ticker
[['PIER 9 COLD STORAGE','#ffb04a'],['AURELIA TRANSIT','#63c6ff']].forEach(([t,c],i)=>ctyCell('y'+i,1920+i*64,608,64,416,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);g.translate(w,0);g.rotate(PI/2);ctyGlowText(g,t,h/2,48,'900 46px Futura,Arial',c,396)}));
ctyCell('tick',1824,1984,224,64,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);g.font='900 25px Arial';g.textAlign='left';g.fillStyle='#ffb02a';g.fillText('HLX 42.10',4,25,88);g.fillStyle='#39ff86';g.fillText('+1.2  PAT 118',96,25,124);g.fillStyle='#ff4a3a';g.fillText('-0.4  MER 7.85',4,57,110);g.fillStyle='#ffb02a';g.fillText('ORL 63.5 +2',120,57,100)});
// tall blade signs
const ctyBLADES=[['JAZZ','#140a22','#b06bff'],['HOTEL','#2a0708','#ff5a46'],['BAR','#07141f','#42c8ff'],['LOANS','#1c1503','#ffc93b'],['NOODLES','#2b0606','#ff7a3d'],['TATTOO','#0a0a0c','#ff3f8e'],['PARKING','#04183d','#8fc2ff'],['CINEMA','#1e0712','#ffb02e'],['BILLIARDS','#05200f','#5dff9b'],['DANCE','#1a0620','#ff62e0'],['DINER','#0b1d22','#62fff0'],['ROOMS','#160a06','#ffa24a']];
ctyBLADES.forEach(([t,a,c],i)=>ctyCell('v'+i,i*64,1024,64,256,(g,w,h)=>{g.fillStyle=a;g.fillRect(0,0,w,h);g.strokeStyle=c;g.globalAlpha=.8;g.lineWidth=2.5;g.strokeRect(5,5,w-10,h-10);g.globalAlpha=1;const n=t.length,st=min(44,232/n);[...t].forEach((k,j)=>ctyGlowText(g,k,32,h/2-(n-1)*st/2+j*st+st*.35,`900 ${round(st*.94)}px Arial`,c,44))}));
ctyCell('clock',768,1024,256,256,(g,w,h)=>{const q=g.createRadialGradient(128,128,20,128,128,126);q.addColorStop(0,'#fff7df');q.addColorStop(1,'#f0cf8c');g.fillStyle=q;g.beginPath();g.arc(128,128,124,0,TAU);g.fill();g.strokeStyle='#2a2018';g.lineWidth=6;g.stroke();g.fillStyle='#2a2018';g.textAlign='center';g.font='700 26px Georgia';'XII I II III IV V VI VII VIII IX X XI'.split(' ').forEach((t,i)=>{const a=i*TAU/12;g.fillText(t,128+sin(a)*98,137-cos(a)*98)});g.lineCap='round';g.lineWidth=9;g.beginPath();g.moveTo(128,128);g.lineTo(106,70);g.stroke();g.lineWidth=6;g.beginPath();g.moveTo(128,128);g.lineTo(44,108);g.stroke()});
// roof letters and scripts: additive
[['HOTEL CORVANE','#ff4a38'],['PORT AURELIA','#ffb04a'],['HARBOR LIGHT','#58ff9e'],['AURELIA TIMES','#7fc4ff']].forEach(([t,c],i)=>ctyCell('r'+i,1024,1024+i*64,512,64,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);ctyGlowText(g,t,w/2,50,'900 52px Futura,Arial',c,484)}));
// cinema marquee faces, opaque milk glass with black letters
[['TONIGHT   THE LAST ORDER','11:45    DOORS 11:15    ALL SEATS 9.50'],['MIDNIGHT ORGAN RECITAL','FRI 13 OCT    SOLD OUT']].forEach(([a,b],i)=>ctyCell('m'+i,1536,1024+i*128,512,128,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#fff6dc');q.addColorStop(1,'#ffe1a6');g.fillStyle=q;g.fillRect(0,0,w,h);g.strokeStyle='rgba(120,80,30,.35)';g.lineWidth=2;for(const y of [20,62,74,108]){g.beginPath();g.moveTo(8,y);g.lineTo(w-8,y);g.stroke()}g.textAlign='center';g.fillStyle='#17110c';g.font='900 42px Arial Narrow,Arial';g.fillText(a,w/2,58,w-30);g.fillStyle='#a3141c';g.font='900 28px Arial Narrow,Arial';g.fillText(b,w/2,104,w-40)}));
// posters
const ctyPOST=[['#12233f','#ffcf6b','MOONRISE','a play in two acts'],['#b3261e','#fff0d0','RED LINE','the motoring show'],['#e8dfc8','#1c3a3c','OYSTER','festival week'],['#1d1030','#ff7ac8','AFTERGLOW','live at the Velvet Room'],['#0c3b34','#e9ffd2','GO EAST','night ferry'],['#f0a21d','#20140a','BRASS!','city band nights']];
ctyPOST.forEach(([a,c,t,s],i)=>ctyCell('o'+i,i*128,1280,128,192,(g,w,h)=>{g.fillStyle=a;g.fillRect(0,0,w,h);g.save();g.beginPath();g.rect(6,6,w-12,h-12);g.clip();g.fillStyle=c;g.globalAlpha=.9;if(i===0){g.beginPath();g.arc(64,78,38,0,TAU);g.fill();g.fillStyle=a;g.beginPath();g.arc(78,70,34,0,TAU);g.fill()}else if(i===1)for(let j=0;j<7;j++)g.fillRect(10+j*4,40+j*11,100-j*7,6);else if(i===2)for(let j=0;j<8;j++){g.globalAlpha=.3+.07*j;g.beginPath();g.ellipse(64,90,50-j*6,38-j*5,.3,0,TAU);g.stroke();g.fill()}else if(i===3)for(let j=0;j<12;j++){g.fillRect(8+j*10,100-60*abs(sin(j*1.3)),6,60*abs(sin(j*1.3))+10)}else if(i===4){g.beginPath();g.moveTo(14,104);g.lineTo(114,104);g.lineTo(98,124);g.lineTo(28,124);g.fill();g.fillRect(44,70,44,30);g.fillRect(58,44,10,26)}else{g.beginPath();g.moveTo(30,96);g.lineTo(96,40);g.lineTo(110,120);g.fill();g.beginPath();g.arc(34,96,14,0,TAU);g.fill()}g.restore();g.globalAlpha=1;g.fillStyle=c;g.textAlign='center';g.font='900 25px Arial';g.fillText(t,64,152,114);g.font='italic 12px Georgia';g.fillText(s,64,172,114)}));
// tram side and nose
ctyCell('tram',768,1280,512,160,(g,w,h)=>{g.fillStyle='#f0e6cc';g.fillRect(0,0,w,h);g.fillStyle='#0e4a3c';g.fillRect(0,96,w,64);g.fillRect(0,0,w,16);g.fillStyle='#d8a648';g.fillRect(0,92,w,4);g.fillRect(0,146,w,3);
 for(let i=0;i<9;i++){const x=12+i*55,door=i===1||i===6;const q=g.createLinearGradient(0,24,0,90);q.addColorStop(0,'#fff3cf');q.addColorStop(1,'#e8b763');g.fillStyle=q;g.fillRect(x,24,46,door?124:62);g.fillStyle='rgba(90,50,20,.75)';if(!door){for(const k of [0,1])if(hsh(i,930+k)<.62){const X=x+13+k*20;g.beginPath();g.arc(X,60,6,0,TAU);g.fill();g.fillRect(X-9,67,18,20)}g.fillRect(x,82,46,4)}g.strokeStyle='#2b2a22';g.lineWidth=3;g.strokeRect(x,24,46,door?124:62);if(door){g.beginPath();g.moveTo(x+23,24);g.lineTo(x+23,148);g.stroke()}}g.fillStyle='#f0d9a0';g.font='700 20px Georgia';g.textAlign='center';g.fillText('PORT AURELIA TRAMWAYS',w/2,128)});
ctyCell('nose',1280,1280,160,160,(g,w,h)=>{g.fillStyle='#0e4a3c';g.fillRect(0,0,w,h);g.fillStyle='#f0e6cc';g.fillRect(0,24,w,74);const q=g.createLinearGradient(0,28,0,92);q.addColorStop(0,'#fff0c8');q.addColorStop(1,'#c9924a');g.fillStyle=q;g.fillRect(10,32,42,62);g.fillRect(58,32,44,62);g.fillRect(108,32,42,62);g.fillStyle='#1a1410';g.fillRect(34,2,92,20);g.fillStyle='#ffb43a';g.font='900 17px Arial';g.textAlign='center';g.fillText('7  UNION',80,18,88);g.fillStyle='#fff6dc';g.beginPath();g.arc(80,122,15,0,TAU);g.fill();g.fillStyle='#d8a648';g.fillRect(0,142,w,5)});
// doors: brass double door, dark revolving door, street plates
ctyCell('door',1440,1280,160,192,(g,w,h)=>{g.fillStyle='#22160d';g.fillRect(0,0,w,h);for(const x of [10,84]){const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#ffe6ae');q.addColorStop(1,'#a8641f');g.fillStyle=q;g.fillRect(x,12,66,150);g.strokeStyle='#c99a45';g.lineWidth=5;g.strokeRect(x,12,66,170);g.fillStyle='#5a3a18';g.fillRect(x+4,150,58,30);g.fillStyle='#ffd98a';g.fillRect(x===10?68:88,70,5,50);g.strokeStyle='rgba(80,45,15,.8)';g.lineWidth=2;for(let i=1;i<4;i++){g.beginPath();g.moveTo(x,12+i*36);g.lineTo(x+66,12+i*36);g.stroke()}}});
ctyCell('door2',1600,1280,160,192,(g,w,h)=>{g.fillStyle='#0c0d10';g.fillRect(0,0,w,h);const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#dfefff');q.addColorStop(1,'#6d88a8');g.fillStyle=q;for(const x of [8,46,84,122])g.fillRect(x,10,30,174);g.fillStyle='rgba(20,30,46,.5)';g.fillRect(0,120,w,60)});
['MERIDIAN ST','UNION ST','CORVANE AVE','FERRY ST','LANTERN ST','EXCHANGE PL'].forEach((t,i)=>ctyCell('n'+i,1760,1280+i*32,288,32,(g,w,h)=>{g.fillStyle='#0b5a35';g.fillRect(0,0,w,h);g.strokeStyle='#e9f3ea';g.lineWidth=2;g.strokeRect(3,3,w-6,h-6);g.fillStyle='#f3fbf4';g.font='700 22px Arial';g.textAlign='center';g.fillText(t,w/2,24)}));
// neon pictures (128x192) and neon words (256x96)
const ctyNP=[
 g=>{ctyTube(g,'#36d6ff',5,g=>{g.moveTo(22,40);g.lineTo(106,40);g.lineTo(64,96);g.closePath();g.moveTo(64,96);g.lineTo(64,156);g.moveTo(38,160);g.lineTo(90,160)});ctyTube(g,'#ff4f7a',5,g=>{g.moveTo(84,30);g.lineTo(50,72);g.moveTo(96,26);g.arc(88,26,8,0,TAU)})},
 g=>{ctyTube(g,'#ffb050',5,g=>{g.moveTo(58,166);g.quadraticCurveTo(74,110,66,72)});ctyTube(g,'#3dff9a',5,g=>{for(const [x,y] of [[16,60],[30,32],[66,18],[104,34],[116,66]]){g.moveTo(66,72);g.quadraticCurveTo((66+x)/2,min(y,60)-12,x,y+12)}})},
 g=>{ctyTube(g,'#ffcf3d',6,g=>{g.moveTo(34,30);g.lineTo(50,34);g.lineTo(66,120);g.quadraticCurveTo(74,158,98,140);g.quadraticCurveTo(110,124,104,92);g.moveTo(88,88);g.lineTo(118,84)});ctyTube(g,'#ff4fd0',4,g=>{for(const y of [56,74,92,110]){g.moveTo(46,y);g.lineTo(70,y-6)}})},
 g=>{ctyTube(g,'#ff3f6a',5,g=>{g.moveTo(64,150);g.bezierCurveTo(0,96,14,36,64,72);g.bezierCurveTo(114,36,128,96,64,150)});ctyTube(g,'#ffd0a0',4,g=>{g.moveTo(12,130);g.lineTo(116,62);g.moveTo(102,60);g.lineTo(116,62);g.lineTo(110,76)})}];
ctyNP.forEach((f,i)=>ctyCell('i'+i,i*128,1472,128,192,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);f(g)}));
[['OPEN','#ff4040','900 64px Arial'],['Cocktails','#ff5fb0','italic 700 52px Georgia'],['EAT','#ffb13b','900 72px Arial'],['LIQUOR','#49ff8d','900 54px Arial'],['DANCING','#b673ff','900 46px Arial'],['24 HOURS','#4fc8ff','900 42px Arial'],['Vino','#ff4a4a','italic 700 66px Georgia'],['ARCADE','#3df2ff','900 52px Arial'],['ROOFTOP','#ffd04a','900 46px Arial'],['Ramen','#ff6b38','italic 900 58px Arial'],['BAR','#4a8dff','900 72px Arial'],['Late Show','#ffcf8a','italic 700 48px Georgia']].forEach(([t,c,f],i)=>ctyCell('t'+i,512+(i%6)*256,1472+floor(i/6)*96,256,96,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);ctyGlowText(g,t,w/2,h/2+20,f,c,220);if(i%3===0)ctyTube(g,['#4fc8ff','#ff5fb0','#ffd04a','#49ff8d'][floor(i/3)],2.6,g=>{g.roundRect(12,10,w-24,h-20,16)})}));
// shop windows: what stands in front (transparent ground) and the wall behind. Row order = shop type.
const ctyFIG=(g,x,c,k=1)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,20,6*k,8,0,0,TAU);g.fill();g.beginPath();g.moveTo(x-3,27);g.lineTo(x+3,27);g.quadraticCurveTo(x+17,30,x+16,46);g.lineTo(x+10,66);g.lineTo(x+15,104);g.lineTo(x-15,104);g.lineTo(x-10,66);g.lineTo(x-16,46);g.quadraticCurveTo(x-17,30,x-3,27);g.fill();g.fillRect(x-7,104,4,20);g.fillRect(x+3,104,4,20)};
const ctyFRONT=[
 g=>{[['#d9c9a8',34],['#7c1f2e',92],['#23252c',150],['#c4b49a',214]].forEach(([c,x],i)=>ctyFIG(g,x,c,1));g.fillStyle='#2a2420';g.fillRect(0,122,256,6)},
 g=>{g.fillStyle='#2b1a10';g.fillRect(0,78,256,50);g.fillStyle='#c08a3a';g.fillRect(0,76,256,4);for(let i=0;i<5;i++){const x=24+i*52;g.fillStyle='#3a1414';g.fillRect(x-9,62,18,8);g.fillRect(x-2,70,4,50)}g.fillStyle='rgba(20,12,10,.95)';for(const x of [70,130,196]){g.beginPath();g.arc(x,34,9,0,TAU);g.fill();g.fillRect(x-14,44,28,36)}},
 g=>{for(const x of [30,94,160,222]){g.fillStyle='#f3ead4';g.fillRect(x-20,84,40,5);g.fillStyle='#1c1410';g.fillRect(x-2,88,4,38);g.fillStyle='rgba(26,16,14,.95)';for(const e of [-1,1]){g.beginPath();g.arc(x+e*23,52,8,0,TAU);g.fill();g.fillRect(x+e*23-11,61,22,42)}g.fillStyle='#ffd58a';g.fillRect(x-2,74,4,10)}},
 g=>{for(let i=0;i<9;i++){const x=10+i*27;g.fillStyle=['#a33','#2c4a7a','#d9b24a','#3a6b45','#e9e0cc','#6a3a6a'][i%6];g.save();g.translate(x,100);g.rotate(-.12+.24*hsh(i,940));g.fillRect(0,-30-10*hsh(i,941),20,38);g.restore()}g.fillStyle='#3a2616';g.fillRect(0,104,256,24)},
 g=>{for(let i=0;i<5;i++){const x=8+i*50;g.fillStyle='#15171c';g.fillRect(x,54,42,40);const q=g.createLinearGradient(x,54,x+42,94);q.addColorStop(0,['#6ad0ff','#ff9a5a','#8affc0','#b59aff','#6ad0ff'][i]);q.addColorStop(1,'#1c3f8a');g.fillStyle=q;g.fillRect(x+4,58,34,28)}g.fillStyle='#22252c';g.fillRect(0,96,256,32)},
 g=>{for(let i=0;i<26;i++){g.fillStyle=['#e24a6a','#f4d35a','#f2f0e6','#c86ad0','#ff8a3d'][i%5];const x=8+i*9.6,y=58+22*hsh(i,950);g.beginPath();g.arc(x,y,6+4*hsh(i,951),0,TAU);g.fill();g.fillStyle='#2d6a35';g.fillRect(x-1,y+6,3,40)}g.fillStyle='#51606a';for(let i=0;i<8;i++)g.fillRect(6+i*32,98,24,30)},
 g=>{g.fillStyle='#23170f';g.fillRect(84,82,92,46);g.fillStyle='#e8c98a';g.fillRect(84,80,92,4);g.fillStyle='#26402a';for(const x of [24,232]){for(let i=0;i<9;i++){g.beginPath();g.ellipse(x+(hsh(i,960)-.5)*26,66+(hsh(i,961)-.5)*40,12,5,i,0,TAU);g.fill()}g.fillStyle='#5a4a3a';g.fillRect(x-10,96,20,30);g.fillStyle='#26402a'}g.fillStyle='#1a1512';g.beginPath();g.arc(130,56,7,0,TAU);g.fill();g.fillRect(119,64,22,18)},
 g=>{for(const x of [40,216]){g.fillStyle='#e6dcc6';g.fillRect(x-11,0,22,128);g.fillStyle='#a89c84';for(let i=-8;i<10;i+=5)g.fillRect(x+i,6,1.5,116)}g.fillStyle='#3a2a1a';g.fillRect(84,92,90,36);g.fillStyle='#b98e43';g.fillRect(84,90,90,4)}];
const ctySHELF=(g,n,f,c='#4a3524')=>{for(let j=0;j<n;j++){const y=(j+1)*118/n;f(j,y);g.fillStyle=c;g.fillRect(0,y,256,4)}};
const ctyBACK=[
 g=>{g.fillStyle='#cfc2ac';g.fillRect(0,0,256,128);g.fillStyle='#8d7d66';g.fillRect(0,92,256,36);for(let i=0;i<44;i++){g.fillStyle=['#efe9dd','#22262e','#7c2433','#8a93a0','#c2a87a','#3a4a5c'][floor(hsh(i,970)*6)];const x=6+i*5.6+floor(i/11)*4;g.fillRect(x,46,4.4,38+6*hsh(i,971))}g.fillStyle='#3a342c';for(let i=0;i<4;i++)g.fillRect(4+i*65,42,60,2);g.fillStyle='#fff8e6';g.fillRect(10,10,66,22);g.fillRect(176,10,66,22)},
 g=>{g.fillStyle='#3a1d10';g.fillRect(0,0,256,128);const q=g.createLinearGradient(0,0,0,128);q.addColorStop(0,'#ffca70');q.addColorStop(1,'#7a3512');g.fillStyle=q;g.fillRect(8,6,240,84);ctySHELF(g,3,(j,y)=>{if(y>90)return;for(let i=0;i<34;i++){const h=18+12*hsh(i,j+980);g.fillStyle=['#3c7a3a','#8a3a14','#d9e6ea','#2b4a6a','#c98a1e','#5a1414'][floor(hsh(i,j+990)*6)];g.fillRect(12+i*7,y-h,4.6,h);g.fillRect(13.3+i*7,y-h-5,2,6)}},'#e8b25a');g.fillStyle='#2a140a';g.fillRect(0,92,256,36)},
 g=>{const q=g.createLinearGradient(0,0,0,128);q.addColorStop(0,'#c46a30');q.addColorStop(.6,'#8a3a1c');q.addColorStop(1,'#2e140c');g.fillStyle=q;g.fillRect(0,0,256,128);g.fillStyle='#f2c27a';g.fillRect(26,30,150,30);g.fillStyle='#b98a4e';for(let i=0;i<9;i++)g.fillRect(30+i*16,42+6*hsh(i,1060),9,18);g.fillStyle='#fff1cf';g.fillRect(192,26,52,38);g.fillStyle='#8d8f8a';for(let i=0;i<5;i++)g.fillRect(196+i*10,30+3*(i%2),5,16);g.fillStyle='#ede6d2';g.fillRect(206,44,16,20);g.fillStyle='#3a170d';g.fillRect(0,84,256,44);for(let i=0;i<8;i++){const x=16+i*32;g.fillStyle='#241009';g.fillRect(x-.5,0,1,10);g.fillStyle='#ffe9b0';g.beginPath();g.arc(x,14,5,0,TAU);g.fill();g.fillStyle='rgba(255,200,110,.22)';g.beginPath();g.arc(x,16,14,0,TAU);g.fill()}},
 g=>{g.fillStyle='#2e1e12';g.fillRect(0,0,256,128);ctySHELF(g,5,(j,y)=>{let x=2;for(let i=0;x<252;i++){const w=2.5+4*hsh(i,j+1000),h=15+6*hsh(i,j+1010);g.fillStyle=['#8a2a22','#24446a','#c49a44','#2f5a3a','#e2d7bc','#4a2a4a','#b0662a'][floor(hsh(i,j+1020)*7)];g.fillRect(x,y-h,w-.6,h);x+=w}},'#6a4a2c')},
 g=>{g.fillStyle='#10141e';g.fillRect(0,0,256,128);for(let i=0;i<5;i++)for(let j=0;j<3;j++){const q=g.createLinearGradient(i*51,j*38,i*51+46,j*38+32);q.addColorStop(0,['#52c8ff','#ffe08a','#7affb8'][(i+j)%3]);q.addColorStop(1,['#143a9a','#d0461e','#0a6a6a'][(i*2+j)%3]);g.fillStyle=q;g.fillRect(5+i*50,6+j*38,44,31)}},
 g=>{g.fillStyle='#e9ecdf';g.fillRect(0,0,256,128);ctySHELF(g,4,(j,y)=>{for(let i=0;i<24;i++){g.fillStyle=['#d0342c','#f2b824','#2f7a3f','#2a5fa8','#f4f0e2','#8a4a24'][floor(hsh(i,j+1030)*6)];const h=10+10*hsh(i,j+1040);g.fillRect(4+i*10.5,y-h,8,h)}},'#9aa39a')},
 g=>{const q=g.createLinearGradient(0,0,0,128);q.addColorStop(0,'#e9dcc2');q.addColorStop(1,'#a88c62');g.fillStyle=q;g.fillRect(0,0,256,128);g.strokeStyle='rgba(90,70,50,.35)';g.lineWidth=1.4;for(let i=0;i<26;i++){g.beginPath();const x=hsh(i,1050)*256,y=hsh(i,1051)*128;g.moveTo(x,y);g.bezierCurveTo(x+20,y+14,x+10,y+30,x+46,y+40*hsh(i,1052));g.stroke()}for(const x of [26,108,190]){g.fillStyle='#4a3a26';g.fillRect(x-4,34,50,90);g.fillStyle='#d9b978';g.fillRect(x,38,20,86);g.fillRect(x+22,38,20,86);g.fillStyle='#fff3cc';g.fillRect(x+12,26,18,5)}},
 g=>{g.fillStyle='#b9a98a';g.fillRect(0,0,256,128);g.fillStyle='#e9dfc8';for(let i=0;i<6;i++)g.fillRect(8+i*44,0,12,128);for(let i=0;i<5;i++){g.fillStyle='#ffe9b4';g.beginPath();g.arc(36+i*44,40,14,PI,0);g.fill();g.fillRect(22+i*44,40,28,30)}g.fillStyle='#4a3220';g.fillRect(0,88,256,40);g.fillStyle='#c99e4e';g.fillRect(0,86,256,3)}];
ctyFRONT.forEach((f,i)=>ctyCell('sf'+i,i*256,1664,256,128,f));ctyBACK.forEach((f,i)=>ctyCell('sb'+i,i*256,1792,256,128,f));
// names cut in stone or cast in metal (transparent ground), street-crossing banner, ALTAIR
[['CITY  HALL','#2b241b'],['MERCER & VALE','#e8c98c'],['FIRST AURELIAN BANK','#d9b873'],['HOTEL CORVANE','#f4dca6'],['EXCHANGE TOWER','#cdd8e4'],['MERIDIAN','#ffd98a']].forEach(([t,c],i)=>ctyCell('s'+i,(i%4)*512,1920+floor(i/4)*64,512,64,(g,w,h)=>{g.font='700 46px Didot,Georgia';g.textAlign='center';g.fillStyle=c;g.fillText(t,w/2,48,490)}));
ctyCell('altair',1024,1984,512,64,(g,w,h)=>{g.fillStyle='#02040a';g.fillRect(0,0,w,h);ctyGlowText(g,'✦  A L T A I R  ✦',w/2,46,'500 40px Futura,Arial','#3f7dff',480)});
ctyCell('valet',1536,1984,64,64,(g,w,h)=>{g.fillStyle='#07080b';g.fillRect(0,0,w,h);g.strokeStyle='#b98e52';g.strokeRect(6,6,w-12,h-12);g.fillStyle='#d9b27a';g.font='600 15px Futura,Arial';g.textAlign='center';g.fillText('VALET',32,37)});
ctyCell('walk',1600,1984,64,64,(g,w,h)=>{g.fillStyle='#05060a';g.fillRect(0,0,w,h);g.fillStyle='#eef6ff';g.beginPath();g.arc(34,14,6,0,TAU);g.fill();g.lineWidth=7;g.strokeStyle='#eef6ff';g.lineCap='round';g.beginPath();g.moveTo(33,24);g.lineTo(30,38);g.lineTo(20,56);g.moveTo(30,38);g.lineTo(42,56);g.moveTo(20,34);g.lineTo(33,24);g.lineTo(44,36);g.stroke()});
ctyCell('flag',1664,1984,128,64,(g,w,h)=>{g.fillStyle='#12284e';g.fillRect(0,0,w,h);g.fillStyle='#e8c171';g.fillRect(0,26,w,12);g.beginPath();g.arc(40,32,18,0,TAU);g.fill();g.fillStyle='#12284e';g.font='900 22px Georgia';g.textAlign='center';g.fillText('C',40,40)});
ctyCell('white',1792,1984,32,32,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h)});
// Altair's street: the same names and pictures as in the scene on foot
const ctyStone=(t,bg,ink,font='400 44px Didot,Georgia')=>(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.textAlign='center';g.font=font;const s=t.split('').join('\u200a\u200a');g.fillStyle='rgba(0,0,0,.5)';g.fillText(s,w/2+2,48,w-24);g.fillStyle=ink;g.fillText(s,w/2,45,w-24)};
[['ORIEL & VANE','#06140f','#d8b765'],['MARLOWE EXCHANGE','#5d5a55','#e2e4e8'],['PORT AURELIA SAVINGS','#57503f','#caa85a'],['CASSIAN','#0b0808','#ffd9a0'],['GALERIE NOCTURNE','#6a6250','#17130d'],['H. ABELARD · TAILOR','#6a6250','#17130d']].forEach(([t,a,c],i)=>ctyCell('e'+i,i<4?1040:1552,2240+(i%4)*64,i<4?512:496,64,ctyStone(t,a,c)));
ctyCell('cass',0,2240,76,320,(g,w,h)=>{g.fillStyle='#070308';g.fillRect(0,0,w,h);g.strokeStyle='#ff2a55';g.lineWidth=3;g.strokeRect(5,5,w-10,h-10);[...'HOTEL'].forEach((c,i)=>ctyGlowText(g,c,w/2,62+i*57,'900 50px Arial','#ff1746'))});
ctyCell('mwin',80,2240,384,160,(g,w,h)=>{let q=g.createRadialGradient(w/2,30,10,w/2,60,w*.6);q.addColorStop(0,'#fff4dc');q.addColorStop(1,'#a9804f');g.fillStyle=q;g.fillRect(0,0,w,h);for(let i=0;i<26;i++){g.fillStyle=i%2?'rgba(90,60,30,.12)':'rgba(255,255,255,.1)';g.fillRect(i*w/26,0,w/52,h*.86)}g.fillStyle='#7c5a36';g.fillRect(0,h*.86,w,h*.14);for(const [x,c,d] of [[.2,'#131a2e',1],[.5,'#1c1c20',0],[.8,'#5a1220',1]]){const X=x*w;g.fillStyle=c;g.beginPath();g.ellipse(X,27,7,9,0,0,TAU);g.fill();g.fillRect(X-3,32,6,10);g.beginPath();for(const [a,b] of d?[[-20,.26],[20,.26],[13,.46],[33,.84],[-33,.84],[-13,.46]]:[[-24,.26],[24,.26],[21,.6],[16,.84],[-16,.84],[-21,.6]])g.lineTo(X+a,b*h);g.fill();g.fillStyle='#3a2a18';g.fillRect(X-15,h*.885,30,4)}});
ctyCell('glob',468,2240,192,192,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#ffcf8a');q.addColorStop(.6,'#c98a45');q.addColorStop(1,'#5a3418');g.fillStyle=q;g.fillRect(0,0,w,h);g.fillStyle='rgba(60,25,8,.6)';g.fillRect(0,h*.72,w,h*.28);g.fillStyle='#7a1420';g.fillRect(w*.3,h*.72,w*.4,h*.28);g.fillStyle='#fff0c0';for(const x of [.2,.5,.8]){g.beginPath();g.ellipse(w*x,h*.16,10,13,0,0,TAU);g.fill()}g.fillStyle='rgba(50,22,8,.75)';g.fillRect(w*.08,h*.4,w*.2,h*.32);g.fillRect(w*.7,h*.46,w*.24,h*.26)});
ctyCell('pnt',664,2240,192,172,(g,w,h)=>{g.fillStyle='#17110c';g.fillRect(0,0,w,h);g.fillStyle='#efe6d2';g.fillRect(11,11,w-22,h-22);const C=['#12306a','#b3261e','#e0a020','#1b1b1b','#dcd2bc'];for(let i=0;i<9;i++){g.fillStyle=C[i%5];g.globalAlpha=.9;g.beginPath();g.ellipse(34+(i*41)%(w-68),36+(i*65)%(h-72),12+(i*18)%26,9+(i*26)%24,i,0,TAU);g.fill()}g.globalAlpha=1;g.strokeStyle='#1b1b1b';g.lineWidth=4;g.beginPath();g.moveTo(24,130);g.quadraticCurveTo(90,20,168,96);g.stroke()});
ctyCell('suit',860,2240,84,168,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#5a4a36');q.addColorStop(1,'#1c1610');g.fillStyle=q;g.fillRect(0,0,w,h);g.fillStyle='#0c0c10';g.beginPath();for(const [a,b] of [[.2,.2],[.8,.2],[.75,.62],[.62,.62],[.6,.95],[.4,.95],[.38,.62],[.25,.62]])g.lineTo(a*w,b*h);g.fill();g.fillStyle='#d8d2c4';g.beginPath();g.moveTo(w*.42,h*.2);g.lineTo(w*.58,h*.2);g.lineTo(w*.5,h*.4);g.fill()});
ctyCell('npark',948,2240,88,120,(g,w,h)=>{g.fillStyle='#e9e9e4';g.fillRect(0,0,w,h);g.strokeStyle='#a8201a';g.lineWidth=4;g.strokeRect(4,4,w-8,h-8);g.textAlign='center';g.fillStyle='#a8201a';g.font='700 18px Arial';g.fillText('NO',w/2,26);g.fillText('PARKING',w/2,46,w-14);g.fillStyle='#111';g.font='700 14px Arial';g.fillText('VALET',w/2,72);g.fillText('ZONE',w/2,88);g.font='700 10px Arial';g.fillText('9PM – 4AM',w/2,107)});
ctyCell('th',948,2364,64,64,(g,w,h)=>{g.fillStyle='#07080a';g.fillRect(0,0,w,h);g.fillStyle='#aab2c0';g.font='400 42px Georgia';g.textAlign='center';g.fillText('13',w/2,46)});
function paintCity(){
 const c=document.createElement('canvas');c.width=2048;c.height=2560;const g=c.getContext('2d');
 for(const n in ctyCells){const [x,y,w,h,d]=ctyCells[n];g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);g.textAlign='left';d(g,w,h);g.restore()}
 return c}
// ===== 2 materials =====
// 60 limestone, 61 brick, 62 curtain wall, 63 ribbon windows, 64 piers and fins, 65 Altair's black glass: v = metres along the wall (+512*seed+8), metres above the first floor line
// 66 atlas picture  67 shop interior (co = width, height, type+brightness)  68 pavement  69 side street  70 stone trim  71 painted metal  72 awning  73 leaves  75 chasing bulbs
// 77 floodlit crown  78 roof  79 standing seam  80 railing  81 lobby glass  84 black marble.  130 neon  131 failing neon  132 steam  133 haze wall  134 blinking beacon  135 light cone  136 string of bulbs
const GLSL_CITY=`
const vec3 SOD=vec3(1.,.55,.2);
float cB(float x,float a,float b,float w){return smoothstep(a-w,a+w,x)*(1.-smoothstep(b-w,b+w,x));}
vec3 cTone(float r){return r<.50?vec3(1.,.66,.33):r<.68?vec3(1.,.83,.56):r<.84?vec3(.78,.93,1.):r<.93?vec3(.74,1.,.82):r<.975?vec3(.42,.58,1.):vec3(1.,.38,.46);}
vec3 cAmb(float z,vec3 n){float s=.62+.38*dot(n,vec3(-.45,-.75,.48));return vec3(.085,.105,.18)*s+SOD*(.5*exp(-z/6.5)+.15*exp(-z/34.))*(n.z<-.5?1.5:1.);}
vec4 cTex(float row,float ty,vec2 f,vec2 gx,vec2 gy){f=clamp(f,.008,.992);vec2 s=vec2(.125,.05);return textureGrad(city,vec2((ty+f.x)*.125,row*.8+f.y*.05),gx*s,gy*s);}
// lit windows from far off: whole groups of windows become one light, so towers sparkle and never turn grey
vec3 cFar(vec2 c,float n,float sd,float occ){float S=exp2(n);vec2 g=floor(c/S),q=fract(c/S);float r=h2(g+vec2(sd*1.7,n*3.1)),r2=h2(g.yx*1.3+sd*2.3+n),fl=h2(vec2(g.y*.7,sd*3.1+n));
 float on=max(step(1.-occ,r),step(.93,fl)*step(.2,r2))*step(.1,fl);vec2 m=smoothstep(0.,.24,q)*smoothstep(1.,.76,q);return cTone(fract(r2*7.3+sd*.37))*on*(.25+1.3*r2*r2)*m.x*m.y;}
// what a pane mirrors: street haze low, night sky high, and the lit windows over the way
vec3 cEnv(vec3 r){vec3 e=mix(vec3(.30,.165,.085),vec3(.05,.07,.14),smoothstep(-.02,.42,r.z));vec2 q=vec2(atan(r.x,r.y)*26.,r.z*44.+sin(atan(r.x,r.y)*9.)*3.),f=fract(q);float h=h2(floor(q)),a=step(.80,h)*cB(f.x,.2,.8,.1)*cB(f.y,.25,.75,.12)*smoothstep(.75,.2,r.z)*step(0.,r.z);return e+cTone(fract(h*13.))*a*.5;}
void cWall(int st,inout vec3 col,inout vec3 alb,inout float soft){
 float sd=floor(v.x/512.);vec2 p=vec2(v.x-sd*512.-8.,v.y);vec3 V=w-eye;float d=length(V);V/=d;vec3 n=facet(),T=vec3(-n.y,n.x,0.);
 float dn=max(dot(V,-n),.03),z=w.z-CITYZ;vec2 sl=vec2(dot(V,T),V.z)/dn;float a=h1(sd+.3),b=h1(sd+7.7),c=h1(sd+3.1);
 vec2 B=st==60?vec2(3.2,3.6):st==61?vec2(2.8,3.3):st==62||st==65?vec2(1.5,3.9):st==63?vec2(1.6,3.8):vec2(2.4,3.6);
 vec4 R=st==60?(a<.4?vec4(.85,2.35,.75,2.85):a<.7?vec4(.55,2.65,.7,2.8):vec4(1.,2.2,.5,3.05)):st==61?(a<.5?vec4(.75,2.05,.8,2.6):vec4(.5,2.3,.85,2.65)):st==62||st==65?vec4(.04,1.46,.9,3.82):st==63?vec4(.03,1.57,1.15,3.2):vec4(.5,1.9,.75,3.3);
 vec2 fw=fwidth(p),cl=p/B,id=floor(cl),q=(cl-id)*B;float lod=max(fw.x/B.x,fw.y/B.y),near=1.-smoothstep(.2,.42,lod);
 // wall
 float t=texture(road,p*.11+sd*.3).r,rain=texture(road,vec2(p.x*.31,p.y*.018)).r;vec3 wl=co*(.55+.55*t)*(.62+.5*rain);
 float joint=1.;
 if(st==61){vec2 k=vec2(p.x/.24+.5*floor(p.y/.08),p.y/.08),f=fract(k);float fd=1.-smoothstep(.2,.8,fwidth(k.y));joint=1.-.4*fd*(1.-cB(f.x,.06,.94,.05)*cB(f.y,.12,.88,.08));wl*=mix(1.,.75+.5*h2(floor(k)),fd);}
 else if(st==60){vec2 k=vec2(p.x/1.07+.5*floor(p.y/.6),p.y/.6),f=fract(k);float fd=1.-smoothstep(.06,.25,fwidth(k.y));joint=1.-.35*fd*(1.-cB(f.x,.02,.98,.015)*cB(f.y,.03,.97,.02));wl*=mix(1.,.86+.28*h2(floor(k)),fd);}
 else if(st==64){wl*=.8+.35*step(.45,abs(q.x-1.2)/1.2*1.)+.12*step(.92,fract(q.x*3.));if(abs(q.x-1.2)<.72)wl*=b<.5?.42:.62;}
 else if(st==63)wl*=.85+.15*step(.2,fract(p.x/1.6)*1.6);
 else wl*=.6;
 wl*=joint;vec3 L=cAmb(z,n);
 // glass plane set back behind the wall: the reveal shows at an angle
 float dep=st==60?.34:st==61?.26:st==64?.4:st==63?.16:.05;vec2 g=q+clamp(sl*dep,-3.,3.);vec2 aa=fw*.7+.004;
 float top=R.w;if(st==60&&c>.62&&a>.7){float h=(q.x-1.6)/.6;top-=.6*(1.-sqrt(max(0.,1.-h*h)));}
 float open=cB(q.x,R.x,R.y,aa.x)*cB(q.y,R.z,top,aa.y),pane=cB(g.x,R.x,R.y,aa.x)*cB(g.y,R.z,top,aa.y);
 // trim round the opening: sill and lintel
 if(st<62){float sill=cB(q.x,R.x-.14,R.y+.14,aa.x)*(cB(q.y,R.z-.16,R.z,aa.y)+.6*cB(q.y,R.w,R.w+.26,aa.y));wl=mix(wl,(st==61?vec3(.34,.31,.27):co*1.3),sill*(st==61?.9:.7)*near);}
 vec3 wallc=wl*L;
 // the room behind
 float kr=st==60||st==61?1.:st==64?2.:4.;vec2 rid=vec2(floor(id.x/kr),id.y);float r1=h2(rid+sd*3.7),r2=h2(rid.yx*1.7+sd*1.9),r3=h2(id+sd*.71),fl=h2(vec2(id.y*.7+3.,sd*3.1));
 float occ=.2+.42*b;bool on=(r1>1.-occ||fl>.94&&r2>.15)&&fl>.1;
 vec3 tone=st==65?vec3(.22,.32,.6):cTone(fract(r2*7.3+sd*.37));float br=.35+1.1*r1*r2+.25*step(.94,fl);
 vec2 rs=vec2(kr*B.x,B.y-.35),rp=vec2(g.x+mod(id.x,kr)*B.x,g.y);float D=5.;
 vec2 tt=vec2(sl.x>0.?(rs.x-rp.x)/sl.x:rp.x/max(-sl.x,1e-3),sl.y>0.?(rs.y-rp.y)/sl.y:rp.y/max(-sl.y,1e-3));float th=clamp(min(tt.x,tt.y),0.,D);vec2 h=rp+sl*th;
 vec3 rm;float hgt=clamp(h.y/rs.y,0.,1.);
 if(th==tt.y&&sl.y>0.){float pan=cB(fract(h.x/1.6),.2,.8,.06)*cB(fract(th/1.7),.25,.6,.06);rm=tone*(.5+2.3*pan*(kr>1.5?1.:.35)+1.3*(kr>1.5?0.:exp(-12.*dot(vec2(h.x-rs.x*.5,th-2.),vec2(h.x-rs.x*.5,th-2.)))));}
 else if(th==tt.y)rm=tone*.18;
 else{rm=tone*mix(.42,.95,hgt)*(th==D?1.:.7);float fu=step(hgt,.22+.3*h2(floor(vec2(h.x*1.1+th*.9,3.))+rid))*.72;rm*=1.-fu;rm*=1.-.5*cB(fract(h.x*.6+r3),.2,.62,.02)*cB(hgt,.5,.78,.02)*step(.4,r2);}
 rm*=br*(1.-.07*th);
 // blinds and curtains
 float wx=(g.x-R.x)/(R.y-R.x),wy=(g.y-R.z)/(R.w-R.z);
 if(st<62){if(r3<.36){float o=.1+.28*h1(r3*91.);float cu=1.-cB(wx,o,1.-o,.02);rm=mix(rm,tone*br*vec3(.75,.55,.42)*(.55+.25*sin(wx*70.)),cu);}else if(r3<.62){float o=.25+.65*h1(r3*57.);rm=mix(rm,tone*br*.62,step(o,wy));}if(fract(r3*31.)<.06)rm=vec3(.25,.45,1.)*(.5+.4*sin(time*7.+r1*40.)*sin(time*3.1+r2*9.));}
 else if(r3<.4){float o=.35+.6*h1(r3*57.);rm=mix(rm,tone*br*.5*(.8+.2*step(.5,fract(wy*18.))),step(o,wy)*.85);}
 vec3 Rf=reflect(V,n);float F=(st==62||st==65?.13:.05)+.85*pow(1.-min(dn,1.),4.);
 vec3 gl=vec3(.008,.012,.02)+(st==65?vec3(.0,.004,.014):vec3(0.));if(on&&st!=65||st==65&&r1>.95)gl+=rm*(st==62?.8:st==65?.5:.95);
 gl+=cEnv(Rf)*F*(st==65?vec3(.5,.7,1.2):vec3(1.));
 // glazing bars
 float bar=0.;if(st<62){bar=max(cB(wy,.47,.53,aa.y*.5),a>.4&&st==60||a>.5&&st==61?cB(wx,.46,.54,aa.x*.5):0.);bar=max(bar,1.-cB(wx,.05,.95,.01)*cB(wy,.035,.965,.01));}
 else if(st==64)bar=cB(wx,.47,.53,aa.x);else bar=1.-cB(q.x,.05,B.x-.05,aa.x);
 gl=mix(gl,(st<62?(b<.5?vec3(.5,.47,.4):vec3(.06,.08,.08)):vec3(.14,.15,.17))*L*(st<62?1.:1.2),bar*near);
 if(st==62||st==65){wallc=wl*L*.6+cEnv(Rf)*F*.8;}
 vec3 fine=mix(wallc,mix(wl*L*.42,gl,pane),open);
 // far pattern
 float l2=log2(max(lod*2.3,1.)),i0=floor(l2);vec2 fc=st==62||st==65?cl*vec2(.5,1.):cl;vec3 ff=mix(cFar(fc,i0,sd,occ+.04),cFar(fc,i0+1.,sd,occ+.04),l2-i0);
 if(st==65)ff*=vec3(.12,.16,.3);vec3 coarse=wl*L*.62+ff*(.85+.5*b)+cEnv(Rf)*F*.35;
 coarse+=ff*smoothstep(350.,1500.,d)*.75;col=mix(coarse,fine,near);alb=wl*1.25*(1.-open*.85*near);soft=.72;
}
void cShop(inout vec3 col,inout vec3 alb,inout float soft){
 float hc=floor(co.g/64.);vec2 S=vec2(co.r,co.g-64.*hc);hc*=.00306796158;float ty=floor(co.b),bri=fract(co.b)*2.;vec3 V=normalize(w-eye),T=vec3(cos(hc),sin(hc),0.),n=vec3(T.y,-T.x,0.);float dn=max(dot(V,-n),.03);vec2 sl=vec2(dot(V,T),V.z)/dn,p=v,gx=dFdx(v),gy=dFdy(v);
 float row=ty>9.5?6.:ty;vec3 li=ty==1.||ty==2.?vec3(1.,.60,.28):ty==4.?vec3(.62,.84,1.2):ty==5.?vec3(.95,1.02,.95):ty==6.||ty==7.?vec3(1.,.80,.52):vec3(1.,.86,.64);
 if(ty>8.5&&ty<9.5){row=floor(h1(S.x*7.)*4.)+2.;li=vec3(.20,.23,.34);}
 bool lo=ty==6.||ty==7.||ty>9.5;if(ty>9.5)li=ty<10.5?vec3(.86,.96,1.12):ty<11.5?vec3(.10,.13,.20):vec3(1.05,.95,.74);
 float D=ty>11.5?15.:lo?9.:5.2,dd=ty>9.5?2.6:lo?3.2:ty==2.?1.6:.9;vec2 qb=v+sl*D,qe=v+sl*dd,bx=dFdx(qb),by=dFdy(qb),ex=dFdx(qe),ey=dFdy(qe);
 vec2 tt=vec2(sl.x>0.?(S.x-p.x)/sl.x:p.x/max(-sl.x,1e-3),sl.y>0.?(S.y-p.y)/sl.y:p.y/max(-sl.y,1e-3));float th=clamp(min(tt.x,tt.y),0.,D);vec2 h=p+sl*th;float u=S.y*2.;vec3 c;
 if(th==tt.y&&sl.y>0.){vec2 k=vec2(h.x/1.5,th/1.5),f=fract(k)-.5;float fd=1.-smoothstep(.2,.6,fwidth(p.x));c=li*(.34+fd*3.2*smoothstep(.16,.05,length(f))+.25*(1.-fd));}
 else if(th==tt.y){vec2 k=floor(vec2(h.x,th)/.7);c=li*(.16+.1*mod(k.x+k.y,2.));}
 else{float al=th==D?h.x:th+h.x*.37;c=cTex(.875,row,vec2(fract(al/u),1.-h.y/S.y),bx/u,by/S.y).rgb*li*(th==D?1.:.62)*(.55+.6*smoothstep(0.,.9,h.y/S.y));}
 if(ty==10.){c=li*(th==D?.82:.6)*(.62+.45*h.y/S.y)*(1.-.12*step(.94,fract(h.x/2.3)));vec2 m=p+sl*dd-vec2(S.x*.5,.55);if(abs(m.x)<1.9&&abs(m.y)<.55)c=li*(m.y>.4?.2:.5);}
 c*=1.15-.06*th;
 // display just behind the glass
 float H=ty>9.5?3.2:lo?S.y*.8:2.1,W=H*2.;vec2 e=p+sl*dd;if(e.x>0.&&e.x<S.x&&e.y>0.&&e.y<H){vec4 t=cTex(.8125,row,vec2(fract(e.x/W),1.-e.y/H),ex/W,ey/H);if(ty==10.)t.a=0.;c=mix(c,t.rgb*li*1.05,smoothstep(.3,.7,t.a)*(1.-smoothstep(.12,.3,length(ex)/W+length(ey)/W)));}
 if(ty==11.){vec2 m=e-vec2(S.x*.5,1.5);c+=vec3(1.,.72,.34)*exp(-dot(m,m)*.5)*1.2;}
 float F=.05+.8*pow(1.-min(dn,1.),4.);col=c*bri*1.1+cEnv(reflect(V,n))*F*.8;
 // frame
 float mu=S.x>3.2?abs(fract(p.x/(S.x/floor(S.x/1.7)))-.5)*2.:abs(p.x/S.x-.5)*2.,fx=fwidth(p.x);float fr=max(smoothstep(.955-fx,.975,mu),max(smoothstep(.07+gy.y,.05,p.y),cB(p.y,S.y-.72,S.y-.66,.01)));col=mix(col,vec3(.03,.03,.035)+SOD*.03,fr*.9);alb=vec3(.02);soft=.4;
}
void matCity(inout vec3 col,inout vec3 alb,inout float soft){
 float z=w.z-CITYZ;
 if(k<66)cWall(k,col,alb,soft);
 else if(k==67)cShop(col,alb,soft);
 else if(k==66){vec4 t=texture(city,v,-.6);if(t.a<.45)discard;col=t.rgb*co;alb=t.rgb*min(co,vec3(1.))*.5;soft=.5;}
 else if(k==68||k==69){
  float t=texture(road,w.xy*.134).r,g=texture(road,w.xy*.79).r,pud=smoothstep(.5,.72,t*.8+g*.2),near=1.-smoothstep(.06,.3,fwidth(v.y));vec3 a;
  if(k==68){vec2 p=v/vec2(1.2,.9);p.x+=.5*floor(p.y);vec2 f=fract(p);float j=1.-.5*near*(1.-cB(f.x,.012,.988,.012)*cB(f.y,.016,.984,.016));a=co*(.6+.55*t)*(.82+.36*h2(floor(p))*near)*j;}
  else{a=co*(.62+.5*t)*(.75+.25*g);float pw=fwidth(v.x);a=mix(a,vec3(.75,.5,.14),(1.-smoothstep(.05,.07+pw,abs(abs(v.x)-.13)))*.8*step(2.,fract(v.y*.02)*50.));a*=1.-.4*smoothstep(6.4,7.9,abs(v.x));}
  float F=.06+.9*fresnel(vec3(0.,0.,1.));col=a*cAmb(0.,vec3(0.,0.,1.))*.9;alb=a*(1.35-.4*pud);
  if(pass<.5)col+=wetMirror(clamp((k==68?1.15:1.)-pud*1.1,0.,1.),(t-.5)*2.+g-.5)*F*(k==68?.35+.75*pud:.6+.9*pud);soft=.6;}
 else if(k==70){vec3 n=facet();float t=texture(road,vec2(w.x+w.y,w.z)*.21).r,r=texture(road,vec2((w.x-w.y)*.4,w.z*.03)).r;vec3 a=co*(.62+.5*t)*(.7+.4*r);col=a*cAmb(z,n)*(n.z>.5?.6:1.);alb=a*1.5;soft=.72;}
 else if(k==71||k==79){vec3 n=facet(),R=reflect(normalize(w-eye),n);float rb=k==79?.65+.5*smoothstep(.1,.0,abs(fract(v.x*1.6)-.5)-.4)*(1.-smoothstep(.1,.4,fwidth(v.x*1.6))):1.;col=co*rb*cAmb(z,n)*1.2+cEnv(R)*(.05+.3*pow(1.-abs(dot(n,normalize(eye-w))),3.));alb=co*rb*1.3;soft=.72;}
 else if(k==72){float s=step(.5,fract(v.x*.9));vec3 a=mix(co,mix(co,vec3(.8,.75,.64),.85),s);col=a*(cAmb(z,facet())*1.2+vec3(.5,.34,.18)*smoothstep(1.,.2,v.y)*.55);alb=a;soft=.5;}
 else if(k==73){vec4 t=texture(city,v,-.5);if(t.a<.4)discard;col=t.rgb*co*(cAmb(z+2.,vec3(0.,0.,1.))*1.6);alb=t.rgb*co*.75;soft=.6;}
 else if(k==75){float f=fwidth(v.x),id=floor(v.x);vec2 q=vec2(fract(v.x)-.5,v.y-.5);float on=.22+1.5*step(fract((id-floor(time*9.))/3.),.4),m=smoothstep(.2,.05,dot(q,q));col=co*.1+mix(vec3(1.5,.92,.4)*on*m,vec3(1.,.6,.26)*.42,smoothstep(.3,.8,f));soft=.3;}
 else if(k==77){float t=texture(road,vec2(w.x+w.y,w.z)*.08).r;vec3 n=facet();col=co*(.6+.6*t)*mix(1.7,.35,clamp(v.y,0.,1.))*(1.+.35*smoothstep(400.,1600.,length(w-eye)))*(.6+.4*abs(dot(n,vec3(.5,-.86,0.))))*(.85+.25*step(.12,abs(fract(v.x)-.5)))+co*cAmb(z,n)*.5;soft=.6;}
 // (fix-night, polish: roofs read as black voids from the ramp and the aerials) tar in patches, the city's ambient like the walls, wet sheen of the sky
 else if(k==78){vec3 n=vec3(0,0,1),V=normalize(eye-w),R=reflect(-V,n);float t=texture(road,w.xy*.08).r,p=h2(floor(w.xy/5.3)+vec2(3.1,7.7)),wet=smoothstep(.45,.72,texture(road,w.xy*.021+.31).r);vec3 b=co*(.72+.56*p)*(.62+.5*t);col=b*cAmb(z,n)*1.15+b*SOD*.06+cEnv(R)*(.03+.2*wet)*(.35+.65*pow(1.-abs(V.z),3.));alb=b*1.6;soft=.8;}
 else if(k==80){vec2 q=vec2(v.x/.14,v.y);float f=fwidth(q.x),on=f>.7?step(h2(floor(gl_FragCoord.xy)),.28):step(abs(fract(q.x)-.5),.13+f*.3);if(on<.5&&v.y>.07&&v.y<.93)discard;col=co*cAmb(z,vec3(0.,0.,0.));alb=co;soft=.6;}
 else if(k==81){vec3 n=facet(),V=normalize(w-eye);float F=.2+.75*pow(1.-abs(dot(n,V)),3.);col=co+cEnv(reflect(V,n))*F;soft=.5;}
 else if(k==84){vec2 p=vec2(v.x,v.y);float t=texture(road,p*.09).r,m=texture(road,p*.21+t*.4).r,ve=smoothstep(.03,.0,abs(m-.5))*.5;vec2 f=fract(p/vec2(2.2,1.1));float j=cB(f.x,.006,.994,.006)*cB(f.y,.01,.99,.01);vec3 n=facet(),V=normalize(w-eye);vec3 a=(vec3(.02,.022,.03)+ve*vec3(.06,.07,.1))*(.4+.6*j);col=a*1.2+cEnv(reflect(V,n))*(.035+.4*pow(1.-abs(dot(n,V)),4.))*vec3(.62,.72,1.);alb=a*1.1+vec3(.008);soft=.5;}
 else if(k==82){// yard ground: co = albedo, lamp tone, pattern (0 plain, 1 car bays, 2 rails, 3 street, 4 bus yard, 5 forecourt)
  float ty=co.b,t=texture(road,w.xy*.05).r,g=texture(road,w.xy*.41).r;vec2 p=v,r=p-(floor(p/30.)+.5)*30.;vec3 V=normalize(w-eye),lc=mix(vec3(1.35,.70,.26),vec3(.86,.97,1.1),co.g),a=vec3(co.r)*(.45+.6*t+.3*g);float fw=fwidth(p.x)+fwidth(p.y),ln=1.-smoothstep(.2,1.2,fw);
  if(ty>.5&&ty<1.5||ty>3.5&&ty<4.5){float W=ty<2.?2.7:4.,y=mod(p.y,18.),x=abs(fract(p.x/W)-.5)*W;a=mix(a,vec3(.42),step(W*.5-.1,x)*(step(y,5.2)+step(12.8,y))*mix(.35,1.,ln));}
  else if(ty>1.5&&ty<2.5){a*=vec3(.85,.72,.6);float y=mod(p.y,5.)-2.5;a*=1.-.45*step(abs(y),1.3)*step(.5,fract(p.x/.65))*ln;a=mix(a,vec3(.75,.8,.9),(1.-smoothstep(.06,.1+fw*.6,abs(abs(y)-.72)))*.8);}
  else if(ty>2.5&&ty<3.5){float y=abs(mod(p.y+20.,40.)-20.);a=mix(a,vec3(.7,.5,.16),(1.-smoothstep(.08,.16+fw*.5,abs(y-.2)))*.8);a=mix(a,vec3(.34),step(6.4,y)*step(y,6.8));}
  float pool=ty>4.5?1.2:exp(-dot(r,r)/150.)*1.9+.65;col=a*(lc*pool+vec3(.07,.09,.16));
  vec3 R=reflect(V,vec3(0.,0.,1.));vec2 q=p+R.xy*(9./max(R.z,.04)),e=q-(floor(q/30.)+.5)*30.,d=normalize(R.xy+1e-5);float al=dot(e,d),ac=dot(e,vec2(-d.y,d.x));col+=lc*exp(-ac*ac/1.6)*exp(-al*al/110.)*(.12+.88*pow(1.-R.z,3.))*smoothstep(.35,.65,t*.8+g*.25)*.75;alb=a;soft=.6;}
 else if(k==83){// shed roof: ribs, rows of skylights
  float t=texture(road,w.xy*.08).r;vec2 id=floor(v/vec2(9.,8.)),q=v-id*vec2(9.,8.);float f=fwidth(v.x)+.02,rib=1.-.25*step(.8,fract(v.x*1.2))*(1.-smoothstep(.2,.8,f*1.2)),h=h2(id),in1=cB(q.x,3.,6.,f)*cB(q.y,1.6,6.4,f)*step(.3,h);col=co*(.5+.6*t)*rib*(vec3(.12,.14,.22)+SOD*.22);
  vec3 sk=(h>.8?vec3(.7,.9,1.1):vec3(1.15,.82,.46))*(.35+.75*fract(h*7.))*(1.-.5*cB(q.y,3.9,4.1,f));col=mix(col,sk,in1);alb=co*t;soft=.5;}
 else if(k==85){vec2 q=vec2(fract(v.x-time*.045),v.y),g=fract(vec2(v.x*112.,v.y*16.))-.5;float f=fwidth(v.x*112.);vec3 c=textureGrad(city,(vec2(1825.,1985.)+vec2(q.x*222.,(step(.5,fract((v.x-time*.045)*.5))+q.y)*31.))/vec2(2048.,2560.),dFdx(v*.1),dFdy(v*.02)).rgb;col=c*2.*mix(smoothstep(.5,.2,length(g))*1.6,.75,smoothstep(.3,.9,f))+vec3(.012,.01,.012);soft=.2;}
 else if(k==86){// stacked containers
  vec3 n=facet();bool tp=n.z>.5;vec2 C=tp?vec2(12.2,2.5):abs(n.y)>.5?vec2(12.2,2.6):vec2(2.5,2.6),id=floor(v/C),q=v-id*C;float h=h2(id+floor(w.z*.385)*3.+floor(w.yx*vec2(.4,.082)).x*.7),f=fwidth(v.x);vec3 a=h<.22?vec3(.34,.08,.04):h<.42?vec3(.05,.14,.28):h<.56?vec3(.07,.22,.17):h<.70?vec3(.42,.24,.05):h<.84?vec3(.30,.31,.32):vec3(.25,.11,.08);
  a*=1.-.35*step(.5,fract(v.x*3.))*(1.-smoothstep(.1,.35,f));float ed=cB(q.x,.12,C.x-.12,f)*cB(q.y,.08,C.y-.08,fwidth(v.y));a*=mix(.35,1.,ed);col=a*(vec3(.75,.85,.95)*(tp?.75:.5+.25*abs(n.x))+SOD*.25*exp(-z/8.));alb=a*1.2;soft=.6;}
 else if(k==87){// the square: v = metres along and across. Bands, rings round the fountain, lit studs along the walk
  float t=texture(road,w.xy*.134).r,g=texture(road,w.xy*.79).r,pud=smoothstep(.48,.68,t*.8+g*.2),near=1.-smoothstep(.05,.3,fwidth(v.y));vec2 c=v-vec2(8522.,27.);float rr=length(c),walk=step(abs(c.x),5.)*step(9.,rr);vec2 p=v/1.2;p.x+=.5*floor(p.y);
  vec2 f=fract(p),B=abs(fract(vec2(v.x-8522.,v.y-27.)/12.+.5)-.5)*12.;float j=1.-.45*near*(1.-cB(f.x,.012,.988,.012)*cB(f.y,.016,.984,.016)),band=max(step(5.4,B.x),step(5.4,B.y)),dia=step(B.x+B.y,3.4);
  vec3 a=mix(vec3(.20,.185,.165),vec3(.36,.335,.29),dia);a=mix(a,vec3(.085,.09,.105),band);if(rr<17.)a=mix(vec3(.10,.105,.12),vec3(.40,.36,.30),step(.5,fract(rr/3.4)))*(.85+.3*step(.5,fract(atan(c.y,c.x)*3.8197)));a=mix(a,vec3(.42,.39,.34),walk*step(17.,rr));a*=(.6+.55*t)*(.85+.3*h2(floor(p))*near)*j;
  col=a*cAmb(0.,vec3(0.,0.,1.))*1.1;alb=a*(1.4-.4*pud);vec2 s=vec2(abs(c.x)-5.2,mod(v.y,2.4)-1.2);float st=step(17.,rr)*exp(-dot(s,s)*9.)*1.7;s=vec2(rr-8.6,(fract(atan(c.y,c.x)*3.8197)-.5)*2.2);st+=exp(-dot(s,s)*9.)*1.5;col+=vec3(1.,.72,.36)*st;
  if(pass<.5)col+=wetMirror(clamp(1.05-pud*1.1,0.,1.),(t-.5)*2.+g-.5)*(.06+.9*fresnel(vec3(0.,0.,1.)))*(.55+.8*pud);soft=.6;}
 else if(k==88){// cladding with dock doors every six metres; v.y over 50 = no doors
  bool pl=v.y>50.;vec2 p=vec2(v.x,v.y-(pl?100.:0.));float id=floor(p.x/6.),x=p.x-id*6.,f=fwidth(p.x)+.01,h=h1(id*.37+co.r*9.),t=texture(road,p*.06).r;vec3 a=co*(.55+.6*t)*(1.-.22*step(.5,fract(p.x*1.6))*(1.-smoothstep(.2,.6,f*1.6)));vec3 L=vec3(.07,.085,.14)+SOD*.28*exp(-p.y/9.);
  float s=pl?0.:exp(-sq(x-3.)/(1.5+sq(5.4-p.y)*.5))*smoothstep(5.7,5.2,p.y)*(.25+.75*exp(-(5.4-p.y)*.22));col=a*(L+vec3(1.5,.95,.48)*s*1.5);
  if(!pl){float d=cB(x,1.2,4.8,f)*cB(p.y,.9,4.5,f);vec3 o=h>.45?vec3(1.15,.82,.42)*(.55+.45*smoothstep(.9,4.5,p.y))*(1.-.55*step(p.y,1.+2.*h1(floor(x*1.3)+id))):vec3(.16)*(.7+.3*step(.5,fract(p.y*2.)))*(L*2.+vec3(1.5,.95,.5)*s);col=mix(col,o,d);col+=vec3(1.6,1.1,.6)*cB(x,2.7,3.3,f)*cB(p.y,5.1,5.4,f);}
  alb=a;soft=.6;}
 else if(k==89){float f=fwidth(v.x),x=fract(v.x/1.5),c=mod(v.x,22.);float o=mix(cB(x,.1,.9,.05+f),.8,smoothstep(.4,1.2,f)),h=h1(floor(v.x/1.5)*.61);col=mix(vec3(.02),co*(.75+.35*h)*(1.-.5*step(.6,h)*step(v.y,.55)),o*step(.5,c));soft=.4;}
 else if(k==76){float a=texture(road,w.xy*.3+time*.03).r,b=texture(road,w.yx*.5-time*.04).r;col=vec3(.05,.30,.34)*(.6+.9*a*b*2.)+vec3(.5,.95,1.)*smoothstep(.62,.8,a*.6+b*.55)*.6;if(pass<.5)col+=wetMirror(.5,(a-b)*3.)*.35;soft=.5;}
 else {col=co*cAmb(z,facet());alb=co;}
 alb/=1.+.55*dot(lt,vec3(.45,.4,.15));
 // the lit haze that fills the streets and thins out above the roofs
 float d=length(w-eye);if(k!=66&&k!=67&&k!=85)col=mix(col,vec3(.29,.155,.085),(1.-exp(-d/1250.))*exp(-max(z,0.)/60.)*.85);
}
void addCity(inout vec3 col){
 if(k==130)col=texture(city,v,-.5).rgb*co;
 else if(k==131){float s=floor(dot(co,vec3(97.,31.,57.))),q=floor(time*11.),f=h1(q*.37+s);float bad=step(.62,h1(floor(time*.45+s)+s));col=texture(city,v,-.5).rgb*co*(1.-bad*step(.45,f)*.85);}
 else if(k==132){float t=time*.11,a=texture(road,vec2(v.x*.42+w.x*.02,v.y*.5+t)).r,b=texture(road,vec2(v.x*.9-t*.4+w.y*.02,v.y*1.1+t*2.1)).r;float W=.16+.34*(1.-v.y),x=abs(v.x-.5+.12*(1.-v.y)*sin(time*.7+w.x+v.y*3.));col=co*smoothstep(W,W*.15,x)*smoothstep(0.,.5,v.y)*smoothstep(1.,.9,v.y)*smoothstep(.62,1.35,a+b*.8)*smoothstep(1.5,7.,length(w-eye));}
 else if(k==133)col=co*pow(clamp(v.y,0.,1.),2.2)*smoothstep(0.,.3,v.x)*smoothstep(1.,.7,v.x)*(.7+.6*texture(road,vec2(w.x+w.y,w.z*2.)*.002).r)*smoothstep(20.,120.,length(w-eye));
 else if(k==134){vec2 p=v-.5;col=co*smoothstep(.25,0.,dot(p,p))*(.12+.88*smoothstep(.2,.95,sin(time*2.4+floor(w.x*.03)*2.1)));}
 else if(k==135)col=co*exp(-sq(v.x*2.1))*pow(1.-v.y,1.6)*smoothstep(3.,16.,length(w-eye));
 else if(k==139)col=co*pow(clamp(v.y,0.,1.),1.6)*exp(-sq((v.x-.5)*3.6))*smoothstep(0.,.03,1.-v.y+.02)*smoothstep(35.,170.,length(w.xy-eye.xy));
 else if(k==137){float n=texture(road,vec2(v.x*.5+w.x*.1,v.y*.35+time*.9)).r,x=abs(v.x-.5)*2.;col=co*smoothstep(1.,.0,x/(.25+.75*(1.-v.y)))*(.35+1.1*n)*smoothstep(0.,.12,v.y);}
 else if(k==138){float n=texture(road,vec2(w.x+w.y,w.z)*.13).r,y=1.-v.y,W=.10+.36*sqrt(y);col=co*exp(-sq((v.x-.5)/W)*1.3)*pow(v.y,1.7)*smoothstep(0.,.03,y)*(.55+.75*n);}
 else if(k==136){float f=fwidth(v.x);vec2 q=vec2(fract(v.x)-.5,(v.y-.5)*1.);float r=h1(floor(v.x)+floor(co.r*37.));vec3 c=co.g<.3?(r<.25?vec3(1.,.3,.2):r<.5?vec3(1.,.75,.3):r<.75?vec3(.3,.8,1.):vec3(.5,1.,.45)):co;float m=exp(-dot(q,q)*60.)*1.6+exp(-dot(q,q)*9.)*.22;col=c*mix(m,.18*exp(-q.y*q.y*20.),smoothstep(.35,1.,f))*smoothstep(.5,.4,abs(q.y));}
}
`;
// ===== 3 building kit. Footprints are lists of [x,y], anticlockwise, so that along every edge the outside lies to the right hand; edge 0 is the street front. Heights are above cityZ. =====
// box without the faces nobody sees (back and underside; lid optional)
const ctyBx=(F,u0,v0,z0,u1,v1,z1,c,k=70,lid=true)=>{const {q}=K;q(F(u0,v0,z1),F(u1,v0,z1),F(u1,v0,z0),F(u0,v0,z0),c,k);q(F(u1,v0,z1),F(u1,v1,z1),F(u1,v1,z0),F(u1,v0,z0),mul(c,.78),k);q(F(u0,v1,z1),F(u0,v0,z1),F(u0,v0,z0),F(u0,v1,z0),mul(c,.84),k);if(lid)q(F(u0,v1,z1),F(u1,v1,z1),F(u1,v0,z1),F(u0,v0,z1),c,k)};
const ctyLit=(p,c,I=1,R=12)=>K['lamp'](p,c,I*.62,R);// every lamp downtown, on one dial
const ctyP=(p,z)=>[p[0],p[1],cityZ+z];
const ctyBAY={60:[3.2,3.6],61:[2.8,3.3],62:[1.5,3.9],63:[1.6,3.8],64:[2.4,3.6],65:[1.5,3.9]};
const ctyIRON=[.05,.055,.065],ctyBRASS=[.55,.4,.16],ctyDARK=[.07,.075,.085];
const ctyRect=(o,h,W,D)=>{const u=[cos(h),-sin(h)],v=[sin(h),cos(h)],p=(a,b)=>[o[0]+u[0]*a+v[0]*b,o[1]+u[1]*a+v[1]*b];return [p(0,0),p(W,0),p(W,D),p(0,D)]};
const ctyMid=P=>mul(P.reduce((a,p)=>add(a,p),[0,0]),1/P.length);
const ctyScale=(P,k,ky=k)=>{const c=ctyMid(P);return P.map(p=>[c[0]+(p[0]-c[0])*k,c[1]+(p[1]-c[1])*ky])};
function ctyInset(P,d){const n=P.length,N=P.map((p,i)=>{const q=P[(i+1)%n],e=unit([q[0]-p[0],q[1]-p[1]]);return [-e[1],e[0]]});
 return P.map((p,i)=>{const a=N[(i+n-1)%n],b=N[i],k=d/max(.35,1+dot(a,b));return [p[0]+(a[0]+b[0])*k,p[1]+(a[1]+b[1])*k]})}
// frame on edge i: u along the wall (to the right seen from outside), v into the building
function ctyEdge(P,i){const a=P[i],b=P[(i+1)%P.length],L=hypot(b[0]-a[0],b[1]-a[1]),h=atan2(-(b[1]-a[1]),b[0]-a[0]);return {F:K.frameAt([a[0],a[1],cityZ],h),L,h}}
function ctyWalls(P,z0,z1,kind,c,seed=1,o={}){
 const [bw,bh]=ctyBAY[kind],nf=max(1,round((z1-z0)/bh)),n=P.length,V=z=>(z-z0)/(z1-z0)*nf*bh;let cells=0;
 for(let i=0;i<n;i++){if(o.edges&&!o.edges.includes(i))continue;
  const a=P[i],b=P[(i+1)%n],L=hypot(b[0]-a[0],b[1]-a[1]);if(L<.05)continue;
  if(L<bw*.6){K.q(ctyP(a,z1),ctyP(b,z1),ctyP(b,z0),ctyP(a,z0),c,70);continue}
  const nb=max(1,round(L/bw));if((cells+nb)*bw>490)cells=0;const u0=8+512*(seed%60)+cells*bw,sb=o.sub&&(o.sub===true||o.sub.includes(i)),m=sb&&z0<14?ceil1(L/8):1,zs=[z0];
  if(sb)for(const z of [z0+3.5,z0+10])if(z<z1-2&&z<24)zs.push(z);zs.push(z1);
  for(let j=0;j<m;j++)for(let k=0;k<zs.length-1;k++){const A=lerp(a,b,j/m),B=lerp(a,b,(j+1)/m);K.q(ctyP(A,zs[k+1]),ctyP(B,zs[k+1]),ctyP(B,zs[k]),ctyP(A,zs[k]),c,kind,[u0+nb*bw*j/m,V(zs[k+1]),u0+nb*bw*(j+1)/m,V(zs[k])])}
  cells+=nb+3}}
const ceil1=x=>max(1,Math.ceil(x-.001));
// plain band of wall, roof, frustum, projecting ring (cornice, belt course)
// glass with a room behind it: co = width, height, type+brightness; the way along the wall goes in with the height (shader kind 67)
function ctyGlass(a,b,c,d,co,uv){const t=(Math.atan2(b[1]-a[1],b[0]-a[0])/TAU+1)%1;K.q(a,b,c,d,[co[0],co[1]+64*(round(t*2048)%2048),co[2]],67,uv)}
function ctyBand(P,z0,z1,c,k=70,edges){const n=P.length;let u=0;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],L=hypot(b[0]-a[0],b[1]-a[1]);if(!edges||edges.includes(i))K.q(ctyP(a,z1),ctyP(b,z1),ctyP(b,z0),ctyP(a,z0),c,k,k===77?[u,1,u+L*.4,0]:[u,z1,u+L,z0]);u+=L}}
function ctyRoof(P,z,c=[.12,.125,.14],k=78){if(P.length===4){K.q(ctyP(P[3],z),ctyP(P[2],z),ctyP(P[1],z),ctyP(P[0],z),c,k);return}const m=ctyP(ctyMid(P),z);for(let i=0;i<P.length;i++)K.tri(ctyP(P[i],z),ctyP(P[(i+1)%P.length],z),m,[0,0],[1,0],[.5,1],c,k)}
function ctyFrus(P,z0,Q,z1,c,k=77){const n=P.length;let u=0;for(let i=0;i<n;i++){const j=(i+1)%n,L=hypot(P[j][0]-P[i][0],P[j][1]-P[i][1]);K.q4(ctyP(Q[i],z1),ctyP(Q[j],z1),ctyP(P[j],z0),ctyP(P[i],z0),[u,1],[u+L*.4,1],[u+L*.4,0],[u,0],c,k);u+=L*.4}}
function ctyRing(P,z,h,out,c,edges,k=70){const O=ctyInset(P,-out),n=P.length;for(let i=0;i<n;i++){if(edges&&!edges.includes(i))continue;const j=(i+1)%n;K.q(ctyP(O[i],z+h),ctyP(O[j],z+h),ctyP(O[j],z),ctyP(O[i],z),c,k);if(z<38)K.q(ctyP(P[i],z+h),ctyP(P[j],z+h),ctyP(O[j],z+h),ctyP(O[i],z+h),c,k);K.q(ctyP(O[i],z),ctyP(O[j],z),ctyP(P[j],z),ctyP(P[i],z),mul(c,.7),k);
  if(edges)for(const [p,o] of [[P[i],O[i]],[P[j],O[j]]])K.q(ctyP(p,z+h),ctyP(o,z+h),ctyP(o,z),ctyP(p,z),c,k)}}
// upright piers on a wall: front and two sides
function ctyPiers(P,i,z0,z1,step,w,d,c,k=70,ends=true){const {F,L}=ctyEdge(P,i),n=max(1,round(L/step));for(let j=ends?0:1;j<=(ends?n:n-1);j++){const u=clamp(L*j/n,w/2,L-w/2),a=u-w/2,b=u+w/2;K.q(F(a,-d,z1),F(b,-d,z1),F(b,-d,z0),F(a,-d,z0),c,k,[0,z1,w,z0]);K.q(F(b,-d,z1),F(b,0,z1),F(b,0,z0),F(b,-d,z0),mul(c,.8),k,[0,z1,d,z0]);K.q(F(a,0,z1),F(a,-d,z1),F(a,-d,z0),F(a,0,z0),mul(c,.88),k,[0,z1,d,z0])}}
// picture from the atlas on a wall frame: centre u, height z, width w, off = metres in front of the wall
function ctyPic(F,n,u,z,w,h,v=-.1,c=[1,1,1],k=66){K.q(F(u-w/2,v,z+h/2),F(u+w/2,v,z+h/2),F(u+w/2,v,z-h/2),F(u-w/2,v,z-h/2),c,k,ctyUV(n))}
// sign standing out from the wall; reads from both sides. out0..out1 = metres from the wall
function ctyBlade(F,n,u,z0,z1,out0,out1,c=[1.25,1.25,1.25],t=.16,side=ctyIRON){const U=ctyUV(n);
 K.q(F(u-t,-out0,z1),F(u-t,-out1,z1),F(u-t,-out1,z0),F(u-t,-out0,z0),c,66,U);K.q(F(u+t,-out1,z1),F(u+t,-out0,z1),F(u+t,-out0,z0),F(u+t,-out1,z0),c,66,U);
 for(const [a,b] of [[out1,out1],[out0,out0]])K.q(F(u-t,-a,z1),F(u+t,-a,z1),F(u+t,-b,z0),F(u-t,-b,z0),side,71);K.q(F(u-t,-out0,z1),F(u+t,-out0,z1),F(u+t,-out1,z1),F(u-t,-out1,z1),side,71);K.q(F(u-t,-out1,z0),F(u+t,-out1,z0),F(u+t,-out0,z0),F(u-t,-out0,z0),side,71);
 for(const z of [z0+.2,z1-.2])K.post(F(u,0,z),F(u,-out0,z),.05,ctyIRON,4)}
// neon picture on a bracket across the pavement, turned to the oncoming driver (dir = +1: the driver comes from -u)
function ctyNeon(F,n,u,z,w,h,out,dir,flick=false,I=1.1){const a=dir>0?out:out+w,b=dir>0?out+w:out,u1=u-dir*.06;K.q(F(u1,-a,z+h/2),F(u1,-b,z+h/2),F(u1,-b,z-h/2),F(u1,-a,z-h/2),[I,I,I*(1+hsh(u,z)*.1)],flick?131:130,ctyUV(n));
 for(const zz of [z+h*.42,z-h*.42])K.post(F(u,0,zz),F(u,-out-w*.9,zz),.025,ctyIRON,3);K.post(F(u,-out-w*.5,z-h*.42),F(u,-out-w*.5,z+h*.42),.025,ctyIRON,3)}
const ctyInk={b0:[1,.8,.4],NOODLE:[1,.4,.2]},ctyNC=[[1,.35,.3],[1,.4,.7],[1,.7,.3],[.35,1,.6],[.7,.45,1],[.35,.8,1],[1,.35,.3],[.3,.95,1],[1,.8,.35],[1,.45,.25],[.35,.6,1],[1,.8,.55]],ctyVC=[[.7,.45,1],[1,.35,.28],[.3,.8,1],[1,.8,.3],[1,.5,.25],[1,.3,.55],[.5,.75,1],[1,.7,.25],[.4,1,.6],[1,.4,.9],[.4,1,.95],[1,.6,.3]];
// Names, blades and graffiti are dealt out by place: the one wanted if its last copy hangs far enough away, else the one whose last copy is farthest
const ctySeen={};
function ctySpread(kind,want,n,p,gap,skip=[]){let best=want,bd=-1;for(let i=0;i<n;i++){const id=(want+i*7)%n;if(skip.includes(id))continue;let d=1e9;for(const o of ctySeen[kind+id]||[])d=min(d,hypot(o[0]-p[0],o[1]-p[1]));if(d>bd){bd=d;best=id}if(d>=gap)break}(ctySeen[kind+best]=ctySeen[kind+best]||[]).push([p[0],p[1]]);return [best,bd]}
// what each board sells: shop interior type
const ctySELL=[5,0,2,3,6,6,0,1,3,4,2,2,4,5,1,0,5,1,0,0,0,2,1,2,8,5,3,4,3,5,2,5,2,4,3,1,2,5,2,5,2,0,3,2];
// ----- ground floor of shops along edge i. Units 4.6-7 m wide: piers, stall riser, glass set back, board, awning, light on the pavement -----
function ctyShops(b,i,list,o={}){
 const {F,L}=ctyEdge(b.P,i),zb=b.zb,n=list.length,w=L/n,tr=b.tr,hg=min(3.35,zb-1.25);
 if(!o.fixed)list=list.map((B,j)=>B<0?B:ctySpread('b',B,44,F((j+.5)*w,0,0),170,[5,19,4,24])[0]);const shut=list.map((B,j)=>{if(B!==-1&&ctySELL[B]!==8||hsh(j*3+i,b.seed+9)>.3)return 'roll';const p=F((j+.5)*w,0,0),s=ctySpread('shut',floor(hsh(j,b.seed+12)*5),5,p,200);return s[1]<110?'roll':'shut'+s[0]});
 b.mid(()=>{for(let j=0;j<n;j++){const B=list[j],a=j*w+.35,e=(j+1)*w-.35,ty=B<0?(B===-1?8:9):ctySELL[B];
   if(ty===8){const U=ctyUV(shut[j]);K.q(F(a,.3,hg),F(e,.3,hg),F(e,.3,0),F(a,.3,0),[.5,.5,.5],66,U)}
   else{const ht=hg-.5;ctyGlass(F(a,.5,hg),F(e,.5,hg),F(e,.5,.5),F(a,.5,.5),[e-a,ht,ty+.36+.28*hsh(j,b.seed)],[0,ht,e-a,0])}
   if(B>=0){const W=min(w*.86,4.9),H=W*.135;ctyPic(F,'b'+B,(a+e)/2,hg+.52,W,H,-.2,ty===8?[.8,.8,.8]:[1.15,1.15,1.15])}}});
 if(b.lite<2||!b.lite)b.near(()=>{
  for(let j=0;j<=n;j++){const u=clamp(j*w,.32,L-.32);ctyBx(F,u-.32,-.14,0,u+.32,.62,zb-.5,tr,70,false);if(!b.lite)ctyBx(F,u-.4,-.22,0,u+.4,.1,.7,mul(tr,.55),70)}
  for(let j=0;j<n;j++){const B=list[j],a=j*w+.32,e=(j+1)*w-.32,m=(a+e)/2,sh=B===-1,dk=j%3===1?[.05,.09,.07]:j%3?[.07,.045,.03]:ctyDARK;
   if(!sh)K.q(F(a,.34,.5),F(e,.34,.5),F(e,.34,0),F(a,.34,0),dk,71);if(!sh&&!b.lite){K.q(F(a,.34,.5),F(e,.34,.5),F(e,.55,.5),F(a,.55,.5),dk,71);for(const u of [m-.55,m+.55])K.q(F(u-.05,.36,hg),F(u+.05,.36,hg),F(u+.05,.36,0),F(u-.05,.36,0),dk,71);K.q(F(m-.5,.35,.5),F(m+.5,.35,.5),F(m+.5,.35,0),F(m-.5,.35,0),mul(dk,.6),71);K.post(F(m+.35,.3,.9),F(m+.35,.3,1.5),.03,ctyBRASS,4)}
   K.q(F(a,.62,hg),F(e,.62,hg),F(e,-.12,hg),F(a,-.12,hg),mul(tr,.5),70);K.q(F(a,-.12,hg+1.02),F(e,-.12,hg+1.02),F(e,-.12,hg),F(a,-.12,hg),B>=0&&j%2?mul(tr,.8):dk,71);
   const aw=o.awn!==false&&B>=0&&!(b.lite&&j%2)&&hsh(j+b.seed,i+60)<.42,lc=B>=0?[[1,.75,.45],[1,.55,.22],[1,.55,.25],[1,.75,.45],[.6,.82,1],[.95,1,.9],[1,.78,.45],[1,.75,.45]][ctySELL[B]%8]:SODl;
   if(aw){const A=[[.4,.07,.07],[.06,.22,.14],[.07,.12,.3],[.45,.3,.08],[.2,.06,.16]][floor(hsh(j,b.seed+61)*5)],z0=hg-.02,z1=hg-.62,d=1.35;K.q(F(a,-.14,z0),F(e,-.14,z0),F(e,-d,z1),F(a,-d,z1),A,72,[0,0,(e-a),1]);K.q(F(a,-d,z1),F(e,-d,z1),F(e,-d,z1-.26),F(a,-d,z1-.26),A,72,[0,.6,(e-a),1]);for(const u of [a,e])K.tri(F(u,-.14,z0),F(u,-d,z1),F(u,-.14,z1),[0,0],[1,1],[0,1],A,72)}
   else if(B>=0&&j%2===0&&!b.lite)for(const u of [m]){K.post(F(u,-.1,hg+1.0),F(u,-.6,hg+1.18),.025,ctyIRON,4);K.post(F(u,-.6,hg+1.18),F(u,-.62,hg+1.02),.04,ctyIRON,6,.12);K.q(F(u-.1,-.7,hg+1.015),F(u+.1,-.7,hg+1.015),F(u+.1,-.52,hg+1.015),F(u-.1,-.52,hg+1.015),[1.3,1,.6],7)}
   if(B!==-1&&j%2===0)ctyLit(F(m,-1.7,2.5),lc,B>=0?1.25:.5,8.5)}
  ctyRing(b.P,zb-.5,.3,.28,tr,[i]);ctyRing(b.P,zb-.2,.2,.45,mul(tr,1.1),[i])});
}
const SODl=[1,.55,.22];
// Lobbies on Union Street take turns: black marble, a glass court with a tree, shut for the night, brokers with a ticker, hotel bar, bronze banking hall
const ctyMOOD=['marble','court','shut','ticker','bar','bronze'];let ctyMn=0;
function ctyMood(b,i,o){
 const {F,L}=ctyEdge(b.P,i),zb=b.zb,H=zb-1.2,m=L/2,y=ctyMOOD[ctyMn++%6],S={marble:[[.05,.053,.062],84,10.44,.8,[.8,.9,1],'door2'],court:[[.5,.53,.52],70,12.42,5,[.92,1,.86],'door2'],shut:[[.17,.14,.11],71,11.4,.35,[1,.72,.36],'door2'],ticker:[[.15,.16,.18],71,6.3,1.4,[1,.72,.3],'door2'],bar:[[.14,.045,.04],71,1.42,.5,[1,.3,.42],'door'],bronze:[[.46,.4,.31],70,7.42,2.4,[1,.74,.42],'door']}[y],[c,k,ty,d,l,dr]=S;
 b.base=y==='court'?'garage':d>1?'bank':b.base;
 b.mid(()=>{const n=max(2,round((L-1.6)/(y==='shut'?3:7))),w=(L-1.6)/n;for(let j=0;j<n;j++)ctyGlass(F(.8+j*w,d,H),F(.8+j*w+w,d,H),F(.8+j*w+w,d,.1),F(.8+j*w,d,.1),[w,H-.1,ty],[0,H-.1,w,0]);
  for(const u of [0,L-.8])K.box(F,u,-.3,0,u+.8,d+.1,H,c,k,[0,H,1,0]);K.box(F,0,-.3,H,L,d+.1,zb,c,k,[0,1.2,L,0]);ctyFlat(F,.8,L-.8,-.3,d,H-.01,mul(l,y==='shut'?.04:.5),7);
  if(y==='marble')for(const e of [-1,1])K.box(F,m+e*L*.22-.7,-.3,0,m+e*L*.22+.7,d,H,c,k,[0,H,1.4,0]);
  if(y==='bronze')for(let j=0;j<=4;j++){const u=1.5+(L-3)*j/4;K.post(F(u,.5,.8),F(u,.5,H-.3),.55,c,10,.46,70);K.box(F,u-.72,-.22,.3,u+.72,1.2,.8,c,70);K.box(F,u-.68,-.18,H-.35,u+.68,1.2,H,c,70)}
  if(y==='ticker'){const W=L-.2;ctyFace(F,.1,L-.1,zb-1.05,zb-.15,-.42,[1,1,1],85,[0,0,W/6.4,1]);K.box(F,0,-.4,zb-1.15,L,-.3,zb-.05,ctyIRON,71);K.glow(F(m,-.8,zb-.6),[.5,.34,.12],5,300);for(let j=1;j<4;j++)K.post(F(L*j/4,.2,0),F(L*j/4,.2,H),.28,[.35,.36,.4],8,.28,71)}
  if(y==='court'){const p=F(m-L*.2,2.5,.15);ctyTree(p,min(7,zb-1),2.3,{grate:false});ctyLit(add(p,[0,0,1.2]),[.85,1,.7],2,7);K.box(F,m-L*.2-1.5,1.4,.1,m-L*.2+1.5,3.6,.5,[.3,.31,.3],70)}});
 b.near(()=>{if(o.name&&y!=='bar')ctyPic(F,o.name,y==='ticker'?m:m,y==='ticker'?H-.35:zb-.6,min(L*.6,6),min(L*.6,6)/8,y==='ticker'?d-.1:-.36,[1.2,1.2,1.2]);const D=min(d-.06,d),dx=y==='court'?L*.2:0;ctyPic(F,dr,m+dx,1.7,y==='bronze'?3.4:2.6,3.4,D,y==='shut'?[.16,.15,.14]:y==='bronze'?[1,.72,.42]:[1.2,1.2,1.2]);
  if(y==='bar'){K.box(F,m-2.6,-2.6,3.3,m+2.6,0,3.7,[.2,.02,.03],71);const N=15;ctyFace(F,m-2.6,m+2.6,3.32,3.68,-2.66,[.12,.02,.02],75,[0,0,N,1]);ctyFlat(F,m-2.5,m+2.5,-2.5,0,3.28,[.8,.42,.2],7);ctyPic(F,'t1',m,zb-.55,3.4,1.25,-.36,[1.3,1.3,1.3],130);ctyPic(F,'i0',L*.86,H*.55,1.1,1.65,d-.1,[1.2,1.2,1.2],130);K.glow(F(m,-.8,zb-.5),[.5,.14,.25],4,320)}
  if(y==='marble')for(const e of [-1,1]){ctyFace(F,m+e*L*.22-.05,m+e*L*.22+.05,1.2,H-.6,-.34,[1.1,1.3,1.6],7);}
  if(y==='bronze')for(let j=0;j<4;j++){const u=1.5+(L-3)*(j+.5)/4;ctyLit(F(u,.6,1.4),l,1.3,8)}
  const I={marble:1.5,court:1.6,shut:.35,ticker:1.2,bar:1.5,bronze:1}[y];for(const u of y==='shut'?[m]:[L*.25,L*.75])ctyLit(F(u,-1.5,3),l,I,10)});
}
// tall glazed lobby with a stone portal and a canopy; name = atlas cell over the door
function ctyLobby(b,i,o={}){
 if(o.mood)return ctyMood(b,i,o);
 const {F,L}=ctyEdge(b.P,i),zb=b.zb,tr=b.tr,ty=o.ty||6,n=max(2,round(L/6)),w=L/n;
 b.mid(()=>{for(let j=0;j<n;j++){const a=j*w+.45,e=(j+1)*w-.45,H=zb-1.2;ctyGlass(F(a,.7,H),F(e,.7,H),F(e,.7,.05),F(a,.7,.05),[e-a,H-.05,ty+.36+.3*hsh(b.seed,3)],[0,H-.05,e-a,0])}});
 b.near(()=>{
  for(let j=0;j<=n;j++){const u=clamp(j*w,.5,L-.5);ctyBx(F,u-.5,-.3,0,u+.5,.8,zb-1,tr,o.k||70,false);if(j&&j<n)K.q(F(u-.16,-.36,zb-1.6),F(u+.16,-.36,zb-1.6),F(u+.16,-.36,2.2),F(u-.16,-.36,2.2),[1.3,1,.62],7)}
  K.box(F,0,-.3,zb-1.2,L,.8,zb,tr,o.k||70);ctyRing(b.P,zb-.25,.25,.5,mul(tr,1.1),[i]);
  const m=floor(n/2)*w+w/2,W=w*.5;
  if(o.name)ctyPic(F,o.name,L/2,zb-.72,min(L*.7,6.6),min(L*.7,6.6)/8,-.36,[1.25,1.2,1.1]);
  if(!i)ctyPic(F,'door',m,1.65,2.75,3.3,.6,[1.2,1.15,1]);
  if(o.canopy!==false&&!i){K.box(F,m-W,-3.2,3.55,m+W,.2,3.85,[.09,.085,.08],71);K.q(F(m-W+.2,-3,3.54),F(m+W-.2,-3,3.54),F(m+W-.2,0,3.54),F(m-W+.2,0,3.54),[1.15,.9,.55],7,[.3,.3,.7,.7]);for(const u of [m-W+.15,m+W-.15])K.post(F(u,-3.05,.15),F(u,-3.05,3.6),.05,ctyBRASS,6)
   K.q(F(m-W,-3.22,3.75),F(m+W,-3.22,3.75),F(m+W,-3.22,3.62),F(m-W,-3.22,3.62),[1.4,1.05,.6],7)}
  ctyLit(F(m,-2,3.3),[1,.78,.48],1.7,12);for(const u of [w*.5,L-w*.5])ctyLit(F(u,-1.6,3),[1,.78,.5],1,10)});
}
// bank front: a row of columns before a lit hall
function ctyBank(b,i,name){
 const {F,L}=ctyEdge(b.P,i),zb=b.zb,tr=b.tr,n=max(4,round(L/3.6)),w=(L-2.4)/n;
 b.mid(()=>{ctyGlass(F(1.2,2.4,zb-2.4),F(L-1.2,2.4,zb-2.4),F(L-1.2,2.4,.5),F(1.2,2.4,.5),[L-2.4,zb-2.9,7.6],[0,zb-2.9,L-2.4,0]);
  for(let j=0;j<=n;j++){const u=1.2+j*w;K.post(F(u,.6,1),F(u,.6,zb-2.7),.56,tr,10,.47,70);K.box((x,y,z)=>F(u+x,y+.6,z),-.75,-.75,.45,.75,.75,1,tr,70);K.box((x,y,z)=>F(u+x,y+.6,z),-.72,-.72,zb-2.75,.72,.72,zb-2.2,mul(tr,1.1),70)}
  for(const [a,e] of [[0,1.2],[L-1.2,L]])K.box(F,a,0,0,e,2.6,zb-2.2,tr,70,[0,zb,1.2,0]);
  K.box(F,0,-.1,zb-2.2,L,2.8,zb-.5,tr,70);ctyRing(b.P,zb-.5,.5,.8,mul(tr,1.1),[i]);ctyPic(F,name,L/2,zb-1.35,min(L*.8,11),min(L*.8,11)/8,-.2,[1.2,1.15,1])});
 b.near(()=>{for(let k=0;k<3;k++)K.box(F,.4,-.9+k*.35,0,L-.4,2.4,.15+k*.15,mul(tr,.8),70);for(let j=0;j<n;j+=2){const u=1.2+(j+.5)*w;ctyLit(F(u,.5,2),[1,.74,.4],1.5,9);K.q(F(u-.3,1.9,.62),F(u+.3,1.9,.62),F(u+.3,1.5,.55),F(u-.3,1.5,.55),[1.5,1.1,.6],7)}ctyLit(F(L/2,-2.5,3),[1,.75,.42],1.5,12)});
}
// cinema or theatre front: posters, doors, marquee with running bulbs
function ctyMarquee(F,m,W,D,z,h,face,dir){
 const {q,lamp,glow}=K,a=m-W/2,e=m+W/2,red=[.45,.04,.07],U=ctyUV(face);
 K.box(F,a,-D,z,e,0,z+h,red,71);const t=.1;
 q(F(a+.3,-D-t,z+h-.45),F(e-.3,-D-t,z+h-.45),F(e-.3,-D-t,z+.45),F(a+.3,-D-t,z+.45),[1.25,1.2,1.1],66,U);
 q(F(a-t,-.4,z+h-.45),F(a-t,-D+.3,z+h-.45),F(a-t,-D+.3,z+.45),F(a-t,-.4,z+.45),[1.25,1.2,1.1],66,U);q(F(e+t,-D+.3,z+h-.45),F(e+t,-.4,z+h-.45),F(e+t,-.4,z+.45),F(e+t,-D+.3,z+.45),[1.25,1.2,1.1],66,U);
 for(const y of [z+.2,z+h-.2]){const s=.17,N=x=>round(x/.36);q(F(a,-D-t,y+s),F(e,-D-t,y+s),F(e,-D-t,y-s),F(a,-D-t,y-s),red,75,[0,0,N(W),1]);q(F(a-t,0,y+s),F(a-t,-D,y+s),F(a-t,-D,y-s),F(a-t,0,y-s),red,75,[0,0,N(D),1]);q(F(e+t,-D,y+s),F(e+t,0,y+s),F(e+t,0,y-s),F(e+t,-D,y-s),red,75,[0,0,N(D),1])}
 // lamps under the canopy
 q(F(a+.1,0,z-.02),F(e-.1,0,z-.02),F(e-.1,-D+.1,z-.02),F(a+.1,-D+.1,z-.02),[.35,.2,.1],7);const nx=round(W/1.3),ny=max(2,round(D/1.3));for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const u=a+(i+.5)*W/nx,v=-(j+.5)*D/ny;q(F(u-.13,v-.13,z-.06),F(u+.13,v-.13,z-.06),F(u+.13,v+.13,z-.06),F(u-.13,v+.13,z-.06),[1.5,1.15,.65],17)}
 for(let u=a+W/6;u<e;u+=W/3)ctyLit(F(u,-D*.6,z-.7),[1,.72,.36],1.16,13);for(const u of [a,e])glow(F(u,-D,z+h/2),[1,.6,.25],2.2,380);ctyLit(F(m,-D-3,z+.5),[1,.7,.36],0.83,16)
}
// iron fire escape, floors z0.. every fh
function ctyEscape(F,u,w,z0,fh,n){
 const c=[.045,.05,.055];for(let i=0;i<n;i++){const z=z0+i*fh,d=1.15;K.q(F(u-w/2,-d,z),F(u+w/2,-d,z),F(u+w/2,0,z),F(u-w/2,0,z),c,71);K.q(F(u-w/2,-d,z),F(u+w/2,-d,z),F(u+w/2,-d,z-.1),F(u-w/2,-d,z-.1),c,71);
  K.q(F(u-w/2,-d,z+.95),F(u+w/2,-d,z+.95),F(u+w/2,-d,z),F(u-w/2,-d,z),c,80,[0,0,w,1]);for(const e of [-1,1])K.q(F(u+e*w/2,-d,z+.95),F(u+e*w/2,0,z+.95),F(u+e*w/2,0,z),F(u+e*w/2,-d,z),c,80,[0,0,d,1]);
  if(i<n-1){const a=u+(i%2?-1:1)*w*.36,b=u-(i%2?-1:1)*w*.2;for(const v of [-.25,-.75])K.post(F(a,v,z),F(b,v,z+fh),.035,c,3);for(let k=1;k<7;k++){const t=k/7;K.q(F(mix(a,b,t)-.12,-.75,z+fh*t),F(mix(a,b,t)+.12,-.75,z+fh*t),F(mix(a,b,t)+.12,-.25,z+fh*t),F(mix(a,b,t)-.12,-.25,z+fh*t),c,71)}}}
 for(const e of [-.2,.2])K.post(F(u-w*.3+e,-.9,z0-2.4),F(u-w*.3+e,-.9,z0),.025,c,3);for(let k=0;k<6;k++)K.post(F(u-w*.3-.2,-.9,z0-2.3+k*.4),F(u-w*.3+.2,-.9,z0-2.3+k*.4),.02,c,3)
}
// bay windows running up the front
function ctyBays(b,i,us,z0,z1){const {F}=ctyEdge(b.P,i),w=2.9,d=.95,m=.75;for(const u of us){const R=[F(u-w/2,0,0),F(u-w/2+m,-d,0),F(u+w/2-m,-d,0),F(u+w/2,0,0)].map(p=>[p[0],p[1]]),nf=round((z1-z0)/3.6);
  for(const [k,c0] of [[0,1],[1,0],[2,2]]){const A=R[k],B=R[k+1];K.q(ctyP(A,z1),ctyP(B,z1),ctyP(B,z0),ctyP(A,z0),mul(b.c,k===1?1.05:.92),60,[8+512*((b.seed+7)%60)+k*3.2,nf*3.6,8+512*((b.seed+7)%60)+k*3.2+3.2,0])}
  ctyRing(R,z0-.35,.35,.12,b.tr,[0,1,2]);ctyRing(R,z1,.4,.18,b.tr,[0,1,2]);K.q(ctyP(R[0],z1+.4),ctyP(R[3],z1+.4),ctyP(R[2],z1+.4),ctyP(R[1],z1+.4),ctyDARK,78);K.q(ctyP(R[1],z0-.35),ctyP(R[2],z0-.35),ctyP(R[3],z0-.35),ctyP(R[0],z0-.35),mul(b.tr,.6),70)}}
// ----- tops -----
function ctyTank(o,z,r=1.9){const c=[.2,.13,.09],p=(x,y,h)=>[o[0]+x,o[1]+y,cityZ+z+h];for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]])K.post(p(x*r*.7,y*r*.7,0),p(x*r*.7,y*r*.7,3),.09,ctyIRON,3);K.post(p(0,0,3),p(0,0,6.4),r,c,7,r*.96);K.post(p(0,0,6.4),p(0,0,7.7),r*1.1,[.1,.09,.09],7,.05)}
function ctyMech(P,z,c=[.1,.105,.12],s=1){const Q=ctyScale(P,.42*s),h=3.2+2*hsh(round(P[0][0]),5);ctyBand(Q,z,z+h,c,71);ctyRoof(Q,z+h);const M=ctyMid(P);for(let i=0;i<(s<1||hsh(round(P[0][1]),9)<.5?0:1);i++){const x=M[0]+(hsh(i,round(M[0]))-.5)*6,y=M[1]+(hsh(round(M[1]),i)-.5)*6;K.post([x,y,cityZ+z+h],[x,y,cityZ+z+h+3+5*hsh(i,7)],.08,ctyIRON,3)}}
function ctyBeacon(p,z,r=3){K.q([p[0]-r,p[1],cityZ+z+r],[p[0]+r,p[1],cityZ+z+r],[p[0]+r,p[1],cityZ+z-r],[p[0]-r,p[1],cityZ+z-r],[2.2,.14,.08],134);K.q([p[0],p[1]-r,cityZ+z+r],[p[0],p[1]+r,cityZ+z+r],[p[0],p[1]+r,cityZ+z-r],[p[0],p[1]-r,cityZ+z-r],[2.2,.14,.08],134)}
// letters on a steel frame; h = compass heading you look along when reading them
function ctyRoofSign(o,z,h,n,w,I=1.25,k=130){const F=K.frameAt([o[0],o[1],cityZ+z],h),H=w/8;K.q(F(-w/2,0,1.2+H),F(w/2,0,1.2+H),F(w/2,0,1.2),F(-w/2,0,1.2),[I,I,I],k,ctyUV(n));const m=round(w/3);for(let i=0;i<=m;i++){const u=-w/2+w*i/m;K.post(F(u,.35,0),F(u,.35,1.3+H),.06,ctyIRON,3);K.post(F(u,.35,1.2+H*.8),F(u,2.4,0),.05,ctyIRON,3)}for(const x of [1.2,1.2+H])K.post(F(-w/2,.35,x),F(w/2,.35,x),.06,ctyIRON,3);const c=[[1,.3,.25],[1,.7,.3],[.35,1,.6],[.5,.75,1]][+n[1]]||[1,.6,.3];for(const u of [-.3,.3])K.glow(F(u*w,-.5,1.2+H/2),mul(c,.6),H*4.5,4200)}
function ctyDome(P,z,r,h,c,k=79,n=12){const m=ctyMid(P);const J=n<11?3:5;for(let j=0;j<J;j++){const a=j/J*PI/2,b=(j+1)/J*PI/2;for(let i=0;i<n;i++){const t=i*TAU/n,u=(i+1)*TAU/n,p=(q,s)=>[m[0]+cos(s)*r*cos(q),m[1]+sin(s)*r*cos(q),cityZ+z+sin(q)*h];K.q(p(b,t),p(b,u),p(a,u),p(a,t),mul(c,.8+.2*j/5),k,[i*2/1.6,0,(i+1)*2/1.6,1])}}}
const ctyDisc=(m,r,n=12,a0=0)=>{const P=[];for(let i=0;i<n;i++){const a=a0+i*TAU/n;P.push([m[0]+cos(a)*r,m[1]+sin(a)*r])}return P};
function ctyCrown(P,z,type,c,seed,o={}){
 const m=ctyMid(P),tr=o.tr||mul(c,1.15),W=hypot(P[1][0]-P[0][0],P[1][1]-P[0][1]),warm=[1.5,1.05,.6];
 if(type==='pyr'){const Q=ctyInset(P,W*.08);ctyWalls(Q,z,z+7,64,c,seed+3);ctyRing(Q,z+7,1,.6,tr);const R=ctyScale(Q,.06);ctyFrus(Q,z+8,ctyScale(Q,.5),z+8+W*.75,[.95,.86,.68]);ctyFrus(ctyScale(Q,.5),z+8+W*.75,R,z+8+W*1.5,[.75,.68,.55]);K.post(ctyP(m,z+8+W*1.5),ctyP(m,z+W*1.5+18),.4,[.3,.3,.32],4,.05);K.glow(ctyP(m,z+W*.8),[.8,.62,.38],46,5200);ctyBeacon(m,z+W*1.5+18,2.5);return z+W*1.5+18}
 if(type==='spire'){let Q=P,y=z;for(const [k,h] of [[.78,11],[.58,10],[.4,9]]){Q=ctyScale(P,k);ctyWalls(Q,y,y+h,64,c,seed+5);for(let i=0;i<4;i++)ctyPiers(Q,i,y,y+h+1.6,W*k/4,.9,.5,mul([1.1,.95,.7],.5),77);ctyRoof(Q,y+h);y+=h}ctyFrus(Q,y,ctyScale(P,.05),y+26,[.7,.75,.85]);K.post(ctyP(m,y+25),ctyP(m,y+50),.5,[.5,.5,.55],4,.05);K.glow(ctyP(m,z+16),[1,.74,.4],44,5200);K.glow(ctyP(m,y+20),[.55,.65,.9],26,5200);ctyBeacon(m,y+50,2.5);return y+50}
 if(type==='lantern'){const Q=ctyInset(P,W*.14);ctyBand(Q,z,z+9,[1.15,.78,.36],7);for(let i=0;i<Q.length;i++)ctyPiers(Q,i,z,z+9.6,W*.16,.5,.3,ctyDARK,71);ctyRing(Q,z+9,.9,1,tr);ctyRoof(Q,z+9.9);const R=ctyScale(Q,.5);ctyBand(R,z+9.9,z+15,[1.1,.8,.42],7);ctyRoof(R,z+15);K.glow(ctyP(m,z+6),[1,.6,.25],60,5200);K.glow(ctyP(m,z+13),[1,.7,.35],20,5000);return z+16}
 if(type==='dome'){const r=W*.36,D=ctyDisc(m,r,12);ctyWalls(D,z,z+6,60,c,seed+9);ctyRing(D,z+6,.7,.5,tr);ctyDome(P,z+6.7,r,r*.95,[.2,.38,.33],79,o.few?9:12);const t=z+6.7+r*.95;K.post(ctyP(m,t-.4),ctyP(m,t+3.4),1.1,warm,8,1,7);K.post(ctyP(m,t+3.4),ctyP(m,t+8),1.3,[.2,.36,.32],8,.05);K.glow(ctyP(m,t+1.6),[1,.75,.4],5,3000);return t+8}
 if(type==='mansard'){const Q=ctyInset(P,min(4,W*.18));ctyFrus(P,z,Q,z+6.5,[.1,.14,.16],79);ctyRoof(Q,z+6.5);ctyRing(Q,z+6.3,.4,.25,[.18,.3,.27]);for(let i=0;i<(o.all?4:1);i++){const {F,L}=ctyEdge(P,i),n=o.few?0:max(2,round(L/5.4));for(let j=0;j<n;j++){const u=(j+.5)*L/n;ctyBx(F,u-.85,.5,z+1,u+.85,3.4,z+3.7,tr,70);K.q(F(u-.5,.42,z+3.2),F(u+.5,.42,z+3.2),F(u+.5,.42,z+1.5),F(u-.5,.42,z+1.5),hsh(j,seed+70)<.5?[1.1,.75,.4]:[.04,.05,.08],hsh(j,seed+70)<.5?7:71)}}return z+6.5}
 if(type==='mast'){ctyMech(P,z,undefined,1.4);for(const k of [0,2]){const p=lerp(m,P[k],.4);K.post(ctyP(p,z+4),ctyP(p,z+34),.7,[.4,.4,.42],5,.12);K.post(ctyP(p,z+14),ctyP(p,z+20),.75,[.7,.12,.08],5,.6);ctyBeacon(p,z+34,3);ctyBeacon(p,z+16,2.2)}return z+34}
 if(type==='halo'){const Q=ctyInset(P,1.2);ctyBand(Q,z,z+5,[.06,.07,.09],71);ctyBand(ctyInset(P,.9),z+3.4,z+4.4,[.35,.75,1.6],7);ctyRoof(Q,z+5);for(const p of P)if(o.few!==1)K.glow(ctyP(p,z+4),[.3,.6,1],P.length>6?9:15,4500);return z+5}
 if(type==='slant'){const h=W*.7,[a,b,d,e]=P;K.q(ctyP(e,z+h),ctyP(d,z+h),ctyP(b,z),ctyP(a,z),[.02,.03,.05],81);K.tri(ctyP(b,z),ctyP(d,z),ctyP(d,z+h),[0,0],[1,0],[1,1],[.02,.03,.05],81);K.tri(ctyP(e,z),ctyP(a,z),ctyP(e,z+h),[0,0],[1,0],[0,1],[.02,.03,.05],81);K.q(ctyP(d,z+h),ctyP(e,z+h),ctyP(e,z),ctyP(d,z),[.02,.03,.05],81);for(const [p,q,u,v] of [[a,e,0,h],[b,d,0,h],[e,d,h,h]])K.post(ctyP(p,z+u),ctyP(q,z+v),.45,[.3,.8,1.6],4,.45,7);K.glow(ctyP(d,z+h),[.3,.7,1],18,4500);ctyBeacon(lerp(d,e,.5),z+h+2,2);return z+h}
 if(type==='fins'){for(let i=0;i<4;i++)ctyPiers(P,i,z-9,z+7,W/5,.8,.7,[1,.82,.55],77);const Q=ctyScale(P,.72);ctyWalls(Q,z,z+10,64,c,seed+4);ctyRoof(Q,z+10);ctyMech(Q,z+10);K.glow(ctyP(lerp(P[0],P[1],.5),z-2),[1,.72,.38],26,4000);return z+14}
 // ordinary tops: parapet, plant, sometimes a tank or a lit sign
 ctyBand(P,z,z+1.1,mul(c,.9));ctyRoof(P,z+.5);
 if(type==='tank'){ctyTank(lerp(m,P[2],.25),z+.5,1.6+.6*hsh(seed,3));ctyMech(P,z+.5,undefined,.6)}else if(type!=='flat'&&!(o.few&&z<34))ctyMech(P,z+.5);
 return z+5}
// Geometry is queued by draw distance and written a few buildings at a time, so a chunk holds 30-60 m of street.
const ctyQ={mass:[],mid:[],sign:[],near:[]};
function ctyFlush(s0,s1,o={}){const R={mass:{from:4640,far:2700,bay:o.bay},mid:{from:s0-640,to:s1+80,far:620},sign:{from:s0-470,to:s1+50,far:440},near:{from:s0-260,to:s1+45,far:245}};
 for(const k in ctyQ){const L=ctyQ[k];ctyQ[k]=[];if(L.length)K.group({...R[k],...o[k]},()=>L.forEach(f=>f()))}}
// ----- one building. spec: P, fl floors, st facade kind, c wall, tr trim, seed, zb base height, tiers [[floors, inset]...], crown -----
function ctyMake(b){
 b.seed=b.seed%60;b.zb=b.zb||4.7;b.tr=b.tr||mul(b.c,1.15);const fh=ctyBAY[b.st][1];
 for(const k in ctyQ)b[k]=f=>ctyQ[k].push(f);
 let P=b.P,z=b.zb;const tiers=b.tiers||[[b.fl-1,0]];b.lv=[];
 for(const [n,d] of tiers){if(d)P=ctyInset(P,d);b.lv.push([P,z,z+n*fh]);z+=n*fh}
 b.top=z;b.topP=P;
 b.mass(()=>{ctyBand(ctyInset(b.P,b.base==='bank'?3.2:b.base==='garage'?5.4:1.1),0,b.zb,mul(b.c,.25));b.lv.forEach(([P,z0,z1],i)=>{if(i){ctyRoof(b.lv[i-1][0],z0);ctyBand(b.lv[i-1][0],z0,z0+.9,b.tr,70)}ctyWalls(P,z0,z1,b.st,b.c,b.seed+i,{sub:b.lite||i?false:b.sub||b.edges||[0]})});ctyCrown(P,z,b.crown||'plain',b.c,b.seed,{tr:b.tr,all:b.all})});
 return b}
// ===== 4 streets: paving, kerbs, side streets, street furniture, and the rows of lots =====
const ctyX=13.5,ctyPAVE=[.2,.2,.205],ctyASPH=[.12,.128,.15];
const ctyNearCross=(s,m=14)=>CROSS.some(c=>abs(s-c)<m);
// every footprint on the ground, so nothing is ever built into anything else (separating axes)
const ctyFOOT=[];
const ctyHit=(A,B)=>{for(const P of [A,B])for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],n=[b[1]-a[1],a[0]-b[0]],r=Q=>{let l=1e9,h=-1e9;for(const q of Q){const d=n[0]*q[0]+n[1]*q[1];l=min(l,d);h=max(h,d)}return [l,h]},p=r(A),q=r(B);if(p[0]>=q[1]-.01||q[0]>=p[1]-.01)return false}return true};
const ctyTake=P=>{let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const [x,y] of P){x0=min(x0,x);x1=max(x1,x);y0=min(y0,y);y1=max(y1,y)}ctyFOOT.push([P,x0,x1,y0,y1])};
const ctyFree=P=>{let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const [x,y] of P){x0=min(x0,x);x1=max(x1,x);y0=min(y0,y);y1=max(y1,y)}return !ctyFOOT.some(f=>f[1]<x1&&f[2]>x0&&f[3]<y1&&f[4]>y0&&ctyHit(P,f[0]))};
// distance from a point to the road, and the s it is nearest to
let ctyNS=0;const ctyRoad=(x,y)=>{let d=1e9;for(let s=6100;s<9530;s+=10){const p=at(s),q=(p[0]-x)**2+(p[1]-y)**2;if(q<d){d=q;ctyNS=s}}return sqrt(d)};
const ctySegs=(P,step)=>{const o=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],n=max(1,Math.ceil(hypot(b[0]-a[0],b[1]-a[1])/step));for(let j=0;j<n;j++)o.push(lerp(a,b,j/n))}return o};
const ctyClear=(P,m)=>ctySegs(P,12).every(p=>ctyRoad(p[0],p[1])>m);

function ctyPaving(){
 const {q,post}=K,kerb=[.33,.32,.3];
 for(let s=6692;s<9500;s+=4){
  if((s-6692)%48===0){K.put()}
  for(const e of [-1,1]){
   if(CROSS.some(c=>s+4>c-8&&s<c+8)){for(const c of CROSS)if(s<c+8&&s+4>c-8){const lo=max(s,c-8),hi=min(s+4,c+8);q(at(lo,e*6.9),at(hi,e*6.9),at(hi,e*9.1),at(lo,e*9.1),ctyASPH,69,[3,lo,4,hi]);
      if(lo>s)strip(s,lo,e);if(hi<s+4)strip(hi,s+4,e)}}
   else strip(s,s+4,e)}
 }
 function strip(a,b,e){
  const in1=a>=7336&&a<7392&&e>0?10.2:9.1;// the kerb gives way at the tram stop
  q(at(a,e*6.9,-.01),at(b,e*6.9,-.01),at(b,e*in1,-.03),at(a,e*in1,-.03),mul(ctyASPH,.82),69,[3,a,4,b]);
  q(at(a,e*in1,.15),at(b,e*in1,.15),at(b,e*in1,-.04),at(a,e*in1,-.04),kerb,70);
  q(at(a,e*in1,.15),at(b,e*in1,.15),at(b,e*(in1+.32),.15),at(a,e*(in1+.32),.15),kerb,68,[a*.6,.1,b*.6,.4]);
  const X=e<0&&a>=8396&&a<8644?9.9:ctyX+.8;
  q(at(a,e*(in1+.32),.15),at(b,e*(in1+.32),.15),at(b,e*(in1+2.2),.15),at(a,e*(in1+2.2),.15),ctyPAVE,68,[a,in1,b,in1+1.9]);q(at(a,e*(in1+2.2),.15),at(b,e*(in1+2.2),.15),at(b,e*X,.15),at(a,e*X,.15),ctyPAVE,68,[a,in1+1.9,b,X])}
}
// ----- street furniture. F stands at the kerb: u along the kerb, v away from the road -----
function ctyLamp(s,e,o={}){
 const {post,lamp,glow,q}=K,x=o.x||9.65,h=8.4,c=o.c||SODl,I=o.I||1.35,dk=[.06,.075,.07],P=(u,z)=>at(s,e*(x+u),.15+z);
 post(P(0,0),P(0,1.1),.2,dk,6,.12);post(P(0,1.1),P(0,h+.3),.1,dk,5,.055);
 const f=[.3*sin(heading(s)),.3*cos(heading(s)),0];
 for(const [r,z] of [[-2.5,h-.1],[1.9,h-1.5]]){const m=sign(r);post(P(0,z-.55),P(r,z+.04),.045,dk,3);post(P(r,z+.1),P(r,z-.16),.1,dk,6,.34);
  q(sub(P(r-.22,z-.17),f),sub(P(r+.22,z-.17),f),add(P(r+.22,z-.17),f),add(P(r-.22,z-.17),f),mul(c,1.7),17);post(P(r,z-.15),P(r,z-.27),.16,mul(c,1.5),4,.06,7);glow(P(r,z-.24),c,m<0?2.3:1.4,m<0?560:300);ctyLit(P(r,z-.5),c,m<0?I*1.45:I*.8,m<0?18:11);
  if(m<0)q(P(r-2.6,z-.3),P(r+2.6,z-.3),P(r+2.6,-.1),P(r-2.6,-.1),mul(c,.055),135,[-1,0,1,1])}
}
function ctyHead(F,u,z,lit,dir=1,I=1){// signal head facing -v (dir 1) or +v; lit 0 red 1 amber 2 green
 const {box,q,glow}=K,C=[[1.9,.12,.06],[1.8,.9,.1],[.12,1.7,.75]];box(F,u-.2,-.14,z-.58,u+.2,.14,z+.58,[.04,.05,.045],71);
 for(let i=0;i<3;i++){const y=z+.36-i*.36,v=-.16*dir,w=.15*dir;q(F(u-w,v,y+.15),F(u+w,v,y+.15),F(u+w,v,y-.15),F(u-w,v,y-.15),i===lit?C[i]:mul(C[i],.05),17);q(F(u-.17,v,y+.17),F(u+.17,v,y+.17),F(u+.17,v-.2*dir,y+.17),F(u-.17,v-.2*dir,y+.17),[.04,.05,.045],71);
  if(i===lit)glow(F(u,v*1.3,y),mul(C[i],.6*I),lit===2?1.5:1.1,lit===2?480:260)}}
function ctySignals(c,name){
 const {post,lamp,q,box}=K,st=[.16,.18,.19];
 for(const [s,e,dir] of [[c+10.2,1,1],[c-10.2,-1,-1]]){const F=K.frame(s,0),z=6.15;
  post(F(e*9.7,0,.1),F(e*9.7,0,7.0),.13,st,8,.1);post(F(e*9.7,0,.1),F(e*9.7,0,.7),.24,mul(st,.6),8,.17);post(F(e*9.7,0,z+.35),F(e*1.6,0,z+.75),.085,st,6,.05);post(F(e*9.7,0,z-.6),F(e*7.4,0,z+.42),.04,st,4);
  for(const u of [2.6,5.4])ctyHead(F,e*u,z,2,dir);ctyHead(F,e*9.7-e*.4,3.4,2,dir);
  ctyLit(F(e*3.6,-dir*2.5,5.2),[.15,1,.5],.75,12);
  ctyPic(F,name,e*7.5,z+.12,2.1,.28,dir>0?-.12:.12,[1.2,1.2,1.2]);
  const G=K.frameAt(F(e*9.7,0,0),heading(s)+PI/2);ctyHead(G,0,4.6,0,-e,.8);ctyHead(G,-.5*dir*0,4.6,0,e,.8);
  box(F,e*9.7-.16,-dir*.3-.05,2.2,e*9.7+.16,-dir*.3+.05,2.55,[.04,.04,.045],71);ctyPic(F,'walk',e*9.7,2.38,.26,.3,-dir*.37,[1.3,1.3,1.4])}
 for(const [s,e] of [[c-9.6,1],[c+9.6,-1],[c+8.7,-1],[c-8.7,1],[c+8.7,1],[c-8.7,-1]])post(at(s,e*9.75,.14),at(s,e*9.75,1.0),.08,ctyDARK,6,.07)}
function ctyTree(p,h=8,r=3.2,o={}){
 const {post,q}=K,z=h*.42,t=[.2,.165,.13],U=ctyUV('leaf'),a0=hsh(p[0],p[1])*3;post(p,add(p,[0,0,z]),.17,t,6,.13,3);
 for(let i=0;i<4;i++){const a=a0+i*1.7;post(add(p,[0,0,z]),add(p,[cos(a)*r*.5,sin(a)*r*.5,h*.7]),.1,t,3,.04,3)}
 // fix-trees: a London plane's crown, not a lollipop: eighteen smaller clumps over an upright oval, darker inside and below, lighter on top
 for(let i=0;i<18;i++){const a=a0+i*2.39996,f=sqrt((i+.5)/18),R=r*.78*f*(.75+.4*hsh(i,p[0])),up=hsh(p[1],i),c=add(p,[cos(a)*R,sin(a)*R,h*(.56+.34*up*(1-.45*f))]),w=r*(.34+.14*hsh(i,p[1])),g=mul([.92,1,.9],(.58+.3*up+.18*f)*(.85+.3*hsh(i,h))),b=a+.6+hsh(i,7)*1.5,d=[cos(b)*w,sin(b)*w,0];q(add(sub(c,d),[0,0,w*.85]),add(add(c,d),[0,0,w*.85]),add(add(c,d),[0,0,-w*.85]),add(sub(c,d),[0,0,-w*.85]),g,73,i%2?U:[U[2],U[1],U[0],U[3]])}
 if(o.grate!==false){const F=K.frameAt(p,o.h||0);K.box(F,-.8,-.8,-.02,.8,.8,.04,[.06,.065,.07],71)}
 if(o.lights){const n=10;for(let i=0;i<n;i++){const a=i*2.4,y=.3+i/n*z;K.q(add(p,[cos(a)*.2-.18,sin(a)*.2,y+.18]),add(p,[cos(a)*.2+.18,sin(a)*.2,y+.18]),add(p,[cos(a)*.2+.18,sin(a)*.2,y-.18]),add(p,[cos(a)*.2-.18,sin(a)*.2,y-.18]),[.9,.65,.35],100)}for(let i=0;i<9;i++){const a=a0+i*.7,R=r*.75;K.glow(add(p,[cos(a)*R*hsh(i,3),sin(a)*R*hsh(3,i),h*(.5+.4*hsh(i,9))]),[1,.72,.38],.34,200)}}
}
function ctyPalm(p,h=9.5){
 const {post,q4}=K,U=ctyUV('frond'),l=(hsh(p[0],3)-.5)*.9,m=(hsh(p[1],4)-.5)*.9,T=add(p,[l,m,h]);post(p,add(p,[l*.3,m*.3,h*.5]),.24,[.26,.22,.18],7,.17,3);post(add(p,[l*.3,m*.3,h*.5]),T,.17,[.26,.22,.18],7,.15,3);post(add(T,[0,0,-.9]),T,.2,[.3,.24,.15],7,.34,3);
 const n=13;for(let i=0;i<n;i++){const a=i*TAU/n+hsh(i,h)*.3,L=2.9+.8*hsh(i,p[0]),up=.15+.75*hsh(i,p[1]),d=[cos(a),sin(a),0],w=[-sin(a)*.5,cos(a)*.5,0];let P=T;for(let k=0;k<3;k++){const t=(k+1)/3,Q=add(T,[d[0]*L*t,d[1]*L*t,L*(up*t-1.25*t*t)]),x0=mix(U[0],U[2],k/3),x1=mix(U[0],U[2],t);q4(add(P,w),add(Q,w),sub(Q,w),sub(P,w),[x0,U[1]],[x1,U[1]],[x1,U[3]],[x0,U[3]],[1.1,1.2,1],73);P=Q}}
}
const ctyThings={
 hydrant(F){const c=[.5,.08,.05];K.post(F(0,0,0),F(0,0,.62),.12,c,7);K.post(F(0,0,.62),F(0,0,.8),.15,c,7,.05);K.post(F(-.24,0,.48),F(.24,0,.48),.065,c,6);K.post(F(0,0,0),F(0,0,.08),.19,c,7)},
 mail(F){const c=[.04,.1,.3];K.box(F,-.28,-.26,.18,.28,.26,1.05,c,71);for(let i=0;i<4;i++){const a=i/4*PI,b=(i+1)/4*PI;K.q(F(-.28,-.26*cos(b),1.05+.26*sin(b)),F(.28,-.26*cos(b),1.05+.26*sin(b)),F(.28,-.26*cos(a),1.05+.26*sin(a)),F(-.28,-.26*cos(a),1.05+.26*sin(a)),mul(c,1.2),71)}for(const u of [-.22,.22])for(const v of [-.2,.2])K.post(F(u,v,0),F(u,v,.2),.04,c,4)},
 bin(F){K.post(F(0,0,.05),F(0,0,.95),.26,[.06,.09,.08],10,.3);K.post(F(0,0,.95),F(0,0,1.08),.33,ctyIRON,10,.2)},
 news(F){const C=[[.45,.06,.05],[.05,.16,.4],[.5,.38,.06]];C.forEach((c,i)=>{const u=(i-1)*.52;K.box(F,u-.22,-.2,.35,u+.22,.2,1.12,c,71);K.q(F(u-.16,-.22,1.0),F(u+.16,-.22,1.0),F(u+.16,-.22,.68),F(u-.16,-.22,.68),[.5,.48,.42],7,[.3,.3,.7,.7]);K.post(F(u,0,0),F(u,0,.36),.05,ctyIRON,4)})},
 meter(F){K.post(F(0,0,0),F(0,0,1.12),.035,[.2,.21,.22],5);K.box(F,-.1,-.07,1.1,.1,.07,1.42,[.22,.24,.25],71)},
 bench(F){for(const v of [-.16,0,.16])K.box(F,-.85,v-.06,.42,.85,v+.06,.47,[.22,.13,.07],71);for(const z of [.6,.75])K.box(F,-.85,.24,z,.85,.28,z+.1,[.22,.13,.07],71);for(const u of [-.7,.7]){K.post(F(u,-.18,0),F(u,-.18,.42),.035,ctyIRON,4);K.post(F(u,.2,0),F(u,.28,.85),.035,ctyIRON,4)}},
 planter(F){K.box(F,-.75,-.45,0,.75,.45,.62,[.3,.28,.25],70);const U=ctyUV('leaf');for(const [a,b] of [[-.8,.8],[.8,-.8]])K.q(F(-.8,a*.5,1.45),F(.8,b*.5,1.45),F(.8,b*.5,.45),F(-.8,a*.5,.45),[.9,1,.8],73,U)},
 shelter(F,n=0){const c=[.1,.11,.12];for(const u of [-2,2])for(const v of [-.6,.6])K.post(F(u,v,0),F(u,v,2.4),.045,c,5);K.box(F,-2.2,-.85,2.4,2.2,.8,2.52,c,71);K.q(F(-1.9,-.6,2.39),F(1.9,-.6,2.39),F(1.9,.5,2.39),F(-1.9,.5,2.39),[1.25,1.25,1.2],7,[.3,.3,.7,.7]);K.box(F,-1.4,.3,.42,1.4,.55,.48,[.3,.3,.32],71);
  for(const e of [-1,1]){const G=(u,v,z)=>F(e*2.06+u*0,v,z);K.box(F,e*2.06-.09,-.62,.35,e*2.06+.09,.62,2.2,c,71);const U=ctyUV('o'+(n+(e>0?3:0))%6);K.q(F(e*2.06-.11,.54,2.1),F(e*2.06-.11,-.54,2.1),F(e*2.06-.11,-.54,.45),F(e*2.06-.11,.54,.45),[1.45,1.45,1.45],66,U);K.q(F(e*2.06+.11,-.54,2.1),F(e*2.06+.11,.54,2.1),F(e*2.06+.11,.54,.45),F(e*2.06+.11,-.54,.45),[1.45,1.45,1.45],66,U)}
  ctyLit(F(0,0,2.2),[.95,1,1],1.4,7)},
 kiosk(F){const c=[.05,.14,.11];K.box(F,-1.5,-.9,0,1.5,.9,2.5,c,71);K.box(F,-1.9,-1.5,2.5,1.9,1.2,2.62,c,71);ctyPic(F,'b28',0,2.95,3.2,.4,-1.5,[1.3,1.3,1.3]);K.box(F,-1.7,-1.46,2.62,1.7,-1.4,3.3,c,71);K.q(F(-1.3,-.95,2.25),F(1.3,-.95,2.25),F(1.3,-.95,1.05),F(-1.3,-.95,1.05),[1.25,1.1,.85],66,ctyUV('sb3'));for(let i=0;i<6;i++)ctyPic(F,'o'+i,-1.2+i*.48,.66,.42,.62,-.97-.04*(i%2),[.85,.85,.85]);ctyLit(F(0,-1.6,2.3),[1,.85,.6],2,8);K.glow(F(0,-1.2,2.3),[1,.85,.6],1.2,160)},
 cone(F){K.box(F,-.2,-.2,0,.2,.2,.05,[.5,.16,.03],71);K.post(F(0,0,.05),F(0,0,.7),.14,[.7,.2,.03],7,.03)}};
const ctyPut=(n,s,x,a)=>ctyThings[n](K.frameAt(at(s,x,.15),heading(s)+(x>0?PI/2:-PI/2)),a);// things face the road: v points away from it
function ctySteam(p,h=5,w=2.6,c=[.16,.13,.11]){for(const a of [.4,1.9]){const d=[cos(a)*w/2,sin(a)*w/2,0];K.q(add(sub(p,d),[0,0,h]),add(add(p,d),[0,0,h]),add(p,d),sub(p,d),c,132)}}
// sagging string of bulbs from p to q
function ctyString(p,q,n=20,sag=.8,c=[1,.72,.38],S=.5){const m=8;for(let i=0;i<m;i++){const P=t=>{const r=lerp(p,q,t);r[2]-=sag*4*t*(1-t);return r},a=P(i/m),b=P((i+1)/m);K.q(add(a,[0,0,S/2]),add(b,[0,0,S/2]),add(b,[0,0,-S/2]),add(a,[0,0,-S/2]),c,136,[n*i/m,0,n*(i+1)/m,1])}}
const ctyWire=(p,q,sag=.3,r=.018,m=3)=>{for(let i=0;i<m;i++){const P=t=>{const r=lerp(p,q,t);r[2]-=sag*4*t*(1-t);return r};K.post(P(i/m),P((i+1)/m),r,[.03,.03,.035],3)}};

// ----- lots. Every template is a different sort of building; rows deal them out so that neighbours and opposite sides differ -----
const ctyLIME=[.42,.39,.335],ctyBUFF=[.4,.32,.22],ctyTERRA=[.5,.47,.41],ctyRED=[.31,.125,.085],ctyOX=[.2,.085,.07],ctyGRAN=[.15,.16,.18],ctyGREEN=[.2,.29,.26],ctyROSE=[.4,.27,.23],ctyCONC=[.3,.31,.32],ctySTEELY=[.13,.16,.2],ctyCREAM=[.54,.5,.42],ctySLATE=[.17,.19,.24];
const ctyT={
 A:[// arrival street: warehouses, bars, first glass
  {st:61,c:ctyRED,tr:ctyLIME,fl:5,w:19,crown:'tank',ex:['escape','cornice'],blade:0},{st:60,c:ctyBUFF,fl:7,w:22,crown:'plain',ex:['cornice','belts'],neon:'t1'},{st:63,c:ctyCONC,fl:4,w:25,base:'garage',crown:'board',ex:[]},{st:61,c:ctyOX,tr:ctyBUFF,fl:6,w:17,crown:'tank',ex:['cornice','piers'],blade:2,neon:'i0'},
  {st:60,c:ctyTERRA,fl:9,w:21,crown:'mansard',ex:['cornice','bays']},{st:61,c:ctyBUFF,tr:ctyOX,fl:4,w:16,crown:'board',ex:['escape'],neon:'t9'},{st:62,c:ctySTEELY,fl:12,w:24,base:'lobby',crown:'mech',ex:[],tiers:[[4,0],[7,3]]},{st:61,c:ctyRED,tr:ctyCREAM,fl:7,w:20,crown:'tank',ex:['scaffold','cornice']}],
 M:[// Meridian Street: theatres, shops, hotels
  {st:60,c:ctyLIME,fl:8,w:23,crown:'mansard',ex:['bays','cornice','belts'],blade:1},{st:64,c:ctyTERRA,tr:ctyCREAM,fl:13,w:22,crown:'fins',ex:['marquee','piers'],tiers:[[7,0],[5,3.2]],blade:7},{st:61,c:ctyRED,tr:ctyCREAM,fl:6,w:17,crown:'tank',ex:['cornice','escape'],neon:'i2',blade:0},{st:60,c:ctyCREAM,fl:9,w:26,zb:6.4,base:'store',crown:'dome',ex:['cornice','piers','belts']},
  {st:63,c:ctyCONC,fl:8,w:19,crown:'board',ex:['screen'],neon:'t7',tube:[1,.2,.65]},{st:61,c:ctyBUFF,tr:ctyLIME,fl:7,w:18,crown:'plain',ex:['bays','cornice'],blade:4,neon:'i3'},{st:64,c:ctyGREEN,tr:[.5,.42,.25],fl:10,w:20,crown:'fins',ex:['piers','cornice'],blade:9,tube:[.15,1,.75]},{st:62,c:ctySTEELY,fl:15,w:23,base:'lobby',crown:'halo',ex:[],tiers:[[5,0],[9,3.5]],tube:[.25,.5,1]},
  {st:60,c:ctyROSE,tr:ctyCREAM,fl:6,w:16,crown:'mansard',ex:['cornice','belts'],neon:'t11',blade:10},{st:61,c:ctyOX,tr:ctyTERRA,fl:8,w:19,crown:'tank',ex:['piers','cornice'],neon:'t4',blade:8}],
 U:[// Union Street: the financial canyon
  {st:60,c:ctyLIME,fl:19,w:27,zb:8.4,base:'bank',name:'s2',crown:'step',ex:['cornice','piers'],tiers:[[7,0],[6,3],[5,2.5]]},{st:62,c:ctySTEELY,fl:34,w:26,zb:7.6,base:'lobby',crown:'slant',ex:[],tiers:[[5,0],[28,3]]},{st:64,c:ctyTERRA,tr:ctyCREAM,fl:26,w:25,zb:6.6,base:'lobby',crown:'spire',ex:['piers'],tiers:[[9,0],[9,2.6],[7,2.4]]},{st:63,c:ctyCONC,fl:21,w:28,zb:6.8,base:'lobby',crown:'mech',ex:[],tiers:[[20,1]]},
  {st:64,c:ctyGRAN,tr:[.3,.31,.34],fl:31,w:24,zb:7.4,base:'lobby',crown:'lantern',ex:['piers'],tiers:[[8,0],[22,3]]},{st:60,c:ctyCREAM,fl:13,w:22,zb:5.2,crown:'mansard',ex:['cornice','belts'],blade:1},{st:65,c:[.04,.045,.055],fl:38,w:27,zb:8,base:'lobby',crown:'mast',ex:['brace'],tiers:[[37,1.5]]},{st:61,c:ctyOX,tr:ctyLIME,fl:15,w:20,zb:5.2,crown:'tank',ex:['cornice','piers'],neon:'t0'}],
 S:[// round the square
  {st:60,c:ctyLIME,fl:7,w:24,zb:6,base:'lobby',crown:'mansard',ex:['cornice','piers','belts']},{st:60,c:ctyCREAM,fl:8,w:21,crown:'dome',ex:['cornice','bays'],blade:1},{st:61,c:ctyRED,tr:ctyCREAM,fl:7,w:18,crown:'mansard',ex:['cornice','bays'],neon:'i0'},{st:64,c:ctyTERRA,fl:14,w:23,zb:6,crown:'fins',ex:['piers'],tiers:[[8,0],[5,3]]},{st:60,c:ctyROSE,tr:ctyCREAM,fl:6,w:19,crown:'plain',ex:['cornice','belts'],neon:'t6'},{st:62,c:ctySTEELY,fl:18,w:24,zb:7,base:'lobby',crown:'halo',ex:[],tiers:[[17,2]]}],
 L:[// the Altair end
  {st:61,c:ctyRED,tr:ctyLIME,fl:8,w:20,crown:'tank',ex:['cornice','piers'],blade:0,neon:'t1'},{st:62,c:ctySTEELY,fl:24,w:25,zb:7.4,base:'lobby',crown:'slant',ex:[],tiers:[[6,0],[17,3]]},{st:60,c:ctyLIME,fl:9,w:22,crown:'mansard',ex:['bays','cornice'],neon:'i1'},{st:64,c:ctyGRAN,tr:[.32,.33,.36],fl:20,w:24,zb:6.6,base:'lobby',crown:'lantern',ex:['piers'],tiers:[[8,0],[11,3]]},{st:61,c:ctyBUFF,tr:ctyOX,fl:6,w:17,crown:'board',ex:['escape','cornice'],blade:2,neon:'t8'},{st:63,c:ctyCONC,fl:12,w:23,crown:'mech',ex:['screen']},{st:60,c:ctyCREAM,fl:10,w:20,crown:'dome',ex:['cornice','belts'],blade:1}]};
let ctyBn=0,ctyId=0,ctyPn=0;const ctyNextB=()=>{ctyBn++;return ctyBn%13===5?-1:ctyBn%11===7?-2:({5:10,19:17,4:12,24:9}[(ctyBn*7)%32]??(ctyBn*7)%32)};
let ctyAt=at;// rows on a straight may run on past the bend: ctyLine(s) extends the road's tangent at s
const ctyLine=r=>{const o=at(r),h=heading(r),u=[cos(h),-sin(h)],v=[sin(h),cos(h)];return (s,x=0,z=0)=>[o[0]+u[0]*x+v[0]*(s-r),o[1]+u[1]*x+v[1]*(s-r),cityZ+z]};
const ctyLotP=(e,s0,s1,x=ctyX,D=27)=>(e<0?[ctyAt(s0,-x),ctyAt(s1,-x),ctyAt(s1,-x-D),ctyAt(s0,-x-D)]:[ctyAt(s1,x),ctyAt(s0,x),ctyAt(s0,x+D),ctyAt(s1,x+D)]).map(p=>[p[0],p[1]]);
const ctyCtr=(P,i)=>{const a=P[i],b=P[(i+1)%P.length];return [(a[0]+b[0])/2,(a[1]+b[1])/2]};
// build one lot from a template. edges = walls that stand on a street, dir = which way along u the player drives
function ctyLot(P,T,o={}){
 {const p=ctyCtr(P,0);T={...T,U:ctyT.U.includes(T)};if(T.blade!==undefined)T.blade=ctySpread('v',T.blade,12,p,150,[6])[0];if(T.neon&&T.neon[0]==='t')T.neon='t'+ctySpread('t',+T.neon.slice(1),12,p,150)[0]}
 const id=++ctyId,seed=(id*13+7)%60,v=hsh(id,77),c=mul(T.c,.82+.36*v),edges=o.edges||[0],dir=o.dir||1;
 ctyTake(ctyInset(P,.3));
 const b=ctyMake({...T,...o,edges,P,c,tr:T.tr?mul(T.tr,.9+.2*v):mul(c,1.18),seed,fl:T.fl+(T.tiers?0:round(v*2-.6)),crown:o.lite&&(T.crown==='tank'||o.lite>1&&T.crown==='mansard')?'plain':T.crown==='board'?'plain':T.crown==='step'?'plain':T.crown,all:edges.length>1});
 const fh=ctyBAY[b.st][1],[P0,z0,z1]=b.lv[0],{F,L}=ctyEdge(P,0);
 // ground floor
 for(const i of edges){const l=ctyEdge(P,i).L,n=max(1,round(l/5.6)),base=T.base||'shops';
  if(base==='lobby')ctyLobby(b,i,{name:i?0:o.name||T.name,ty:6,mood:!i&&!o.lite&&(o.mood||T.U)});else if(base==='bank'&&i===0)ctyBank(b,i,o.name||T.name||'s2');
  else if(base==='garage'&&i===0)ctyGarage(b,i);
  else if(base==='store')ctyShops(b,i,Array.from({length:n},(_,j)=>j===floor(n/2)?19:[0,15,20,19][j%4]),{awn:true,fixed:1});
  else{const g=Array.from({length:n},ctyNextB);if(i&&n>3)for(let j=1;j<n;j+=2)g[j]=-2;ctyShops(b,i,g)}}
 const ex=T.ex;
 b.mid(()=>{
  for(const i of edges){const PZ=[P0,i,z0,z1+.6];
   if(ex.includes('piers'))ctyPiers(...PZ,(b.st===64?4.8:6.4)*(b.lite?1.4:1),.75,.32,b.tr,70);
   if(ex.includes('belts')){for(let z=z0+fh*2;z<z1-2;z+=fh*(b.lite?5:3))ctyRing(P0,z-.16,.32,.18,b.tr,[i])}
   if(ex.includes('cornice')){if(!b.lite)ctyRing(P0,z1-.7,.5,.35,b.tr,[i]);ctyRing(P0,z1-.2,.35,.85,mul(b.tr,1.12),[i]);ctyRing(P0,z1+.15,.25,1.05,mul(b.tr,1.2),[i]);const E=ctyEdge(P0,i),n=b.lite?0:round(E.L/2.3);for(let j=0;j<n;j++){const u=(j+.5)*E.L/n;ctyBx(E.F,u-.14,-.8,z1-.62,u+.14,0,z1-.2,mul(b.tr,.8),70,false)}}
   if(ex.includes('brace')){const E=ctyEdge(b.topP,i),h=E.L*1.05,za=b.lv[0][1];for(let z=za;z<b.top-h;z+=h)for(const [p,q] of [[0,E.L],[E.L,0]])K.post(E.F(p,-.3,z),E.F(q,-.3,z+h),.5,[.2,.21,.23],4,.5,71)}}
  if(ex.includes('bays')){const n=max(1,floor(L/(b.lite?10:7.5)));ctyBays(b,0,Array.from({length:n},(_,j)=>(j+.5)*L/n),z0+fh*.2+.3,z0+fh*min(T.fl-2,6)-.5)}
 });
 b.near(()=>{if(ex.includes('escape'))ctyEscape(F,L*.5,4.4,z0+.1,fh,min(T.fl-1,b.lite?3:5));
  if(id%3===0&&!b.lite)for(let j=0;j<3;j++){const u=L*(.2+.3*j),z=z0+fh*(1+floor(hsh(id,j)*3))+.75;K.box(F,u-.35,-.45,z,u+.35,.1,z+.45,[.3,.31,.31],71)}});
 b.sign(()=>{const ue=dir>0?L*.12:L*.88;
  if(T.blade!==undefined&&!o.noblade){const C=ctyVC[T.blade],h=min(7,(z1-z0)*.6),z=z0+.9;ctyBlade(F,'v'+T.blade,ue,z,z+h,.5,.5+h/4,[1.3,1.3,1.3]);ctyLit(F(ue,-2.2,z+h*.3),C,1.6,13);K.glow(F(ue,-1.2,z+h/2),mul(C,.55),h*.75,420)}
  if(T.tube){const C=T.tube,n=max(2,round(L/4.8));for(let j=0;j<=n;j++){const u=clamp(L*j/n,.4,L-.4);K.q(F(u-.07,-.42,z1-1),F(u+.07,-.42,z1-1),F(u+.07,-.42,z0+.3),F(u-.07,-.42,z0+.3),mul(C,1.5),7,[.3,.3,.7,.7])}K.q(F(.4,-.42,z0+.4),F(L-.4,-.42,z0+.4),F(L-.4,-.42,z0+.26),F(.4,-.42,z0+.26),mul(C,1.5),7,[.3,.3,.7,.7]);for(const u of [L*.2,L*.8])ctyLit(F(u,-1.6,z0+3),C,1.5,14)}
  if(T.neon){const w=T.neon[0]==='i'?2:3.3,h=T.neon[0]==='i'?3:1.24,u=dir>0?L*.62:L*.38,z=z0-.1+h/2+(T.neon[0]==='i'?.3:.6),C=T.neon[0]==='t'?ctyNC[+T.neon.slice(1)]:[[.4,.8,1],[.5,1,.6],[1,.8,.4],[1,.4,.5]][+T.neon[1]];
   if(T.neon[0]==='t'){ctyPic(F,T.neon,L*.5,z,w*1.15,h*1.15,-.28,[1.2,1.2,1.2],id%3===1?131:130)}else ctyNeon(F,T.neon,u,z,w,h,.35,dir,id%4===1,1.25);ctyLit(F(u,-1.8,z-1),C,1.4,11);K.glow(F(T.neon[0]==='t'?L*.5:u,-1.2,z),mul(C,.5),3.4,320)}
  if(ex.includes('screen')){const n=ctyPn++%6,w=min(L*.72,13),z=z0+fh*2.2+w/4;K.box(F,L/2-w/2-.3,-.5,z-w/4-.3,L/2+w/2+.3,-.05,z+w/4+.3,ctyIRON,71);ctyPic(F,'p'+n,L/2,z,w,w/2,-.6,[1.35,1.35,1.35]);ctyLit(F(L/2,-5,z-w/4),[.9,.7,.8],1.6,20);K.glow(F(L/2,-1.5,z),[.45,.3,.4],w*.8,460)}
  if(ex.includes('marquee')){ctyMarquee(F,L/2,min(L-3,13),3.3,4.05,1.9,'m'+id%2,dir)}});
 if(T.crown==='board')b.mass(()=>{const n=ctyPn++%6,w=min(L*.8,14),h=w/2,G=K.frameAt(F(L/2,3.5,b.top+.5),ctyEdge(P,0).h+(o.turn??-dir*.5)),zz=2.4;K.q(G(-w/2,0,zz+h),G(w/2,0,zz+h),G(w/2,0,zz),G(-w/2,0,zz),[1.25,1.25,1.25],66,ctyUV('p'+n));K.box(G,-w/2-.2,.05,zz-.3,w/2+.2,.4,zz+h+.2,ctyIRON,71);for(let i=0;i<4;i++){const u=-w/2+(i+.5)*w/4;K.post(G(u,.3,0),G(u,.3,zz+h),.09,ctyIRON,4);K.post(G(u,.3,zz+h*.7),G(u,3,0),.07,ctyIRON,4);K.post(G(u,-1.4,zz-.6),G(u,.2,zz-.5),.04,ctyIRON,3);K.q(G(u-.3,-1.5,zz-.45),G(u+.3,-1.5,zz-.45),G(u+.3,-1.2,zz-.6),G(u-.3,-1.2,zz-.6),[1.6,1.45,1.1],7)}K.glow(G(0,-1.2,zz),[.5,.45,.35],4,900)});
 if(ex.includes('scaffold'))b.near(()=>ctyScaffold(b,F,L));
 return b}
function ctyGarage(b,i){const {F,L}=ctyEdge(b.P,i),zb=b.zb;b.mid(()=>{K.q(F(1,5,zb-1),F(L-1,5,zb-1),F(L-1,5,0),F(1,5,0),[.4,.4,.38],70);K.q(F(1,0,zb-1.05),F(L-1,0,zb-1.05),F(L-1,5,zb-1.05),F(1,5,zb-1.05),[.75,.85,.75],7,[.2,.2,.8,.8]);for(const u of [0,L*.5,L-1])K.box(F,u,0,0,u+1,5,zb,b.tr,70);K.box(F,0,-.1,zb-1.1,L,.3,zb,[.3,.23,.03],71);ctyPic(F,'b24',L*.3,zb-.55,6,.76,-.2,[1.2,1.2,1.2])});b.sign(()=>{ctyBlade(F,'v6',L*.86,zb,zb+6,.4,1.9);ctyLit(F(L*.86,-2,zb+2),[.5,.75,1],1.3,12);ctyLit(F(L/2,1,3),[.8,1,.85],2,14);K.glow(F(L*.86,-1,zb+3),[.25,.4,.6],4,400)})}
// tubes, boards and netting over the pavement, with a lit covered walk
function ctyScaffold(b,F,L){const {post,q,box}=K,c=[.35,.36,.37],d=2.6,zt=min(b.top,22);for(let u=.3;u<L;u+=2.4)for(const v of [-.5,-d]){post(F(u,v,0),F(u,v,zt),.04,c,4);}for(let z=3.2;z<zt;z+=2.1){for(const v of [-.5,-d])post(F(.3,v,z),F(L-.3,v,z),.035,c,4);q(F(.3,-d,z-.1),F(L-.3,-d,z-.1),F(L-.3,-.4,z-.1),F(.3,-.4,z-.1),[.2,.15,.09],71)}
 for(let u=.3,k=0;u<L-2.4;u+=2.4,k++)post(F(u,-d,3.2+(k%3)*2.1),F(u+2.4,-d,5.3+(k%3)*2.1),.03,c,3);box(F,.2,-d-.1,2.75,L-.2,-.3,3.1,[.05,.16,.32],71);q(F(.2,-d-.12,4.2),F(L-.2,-d-.12,4.2),F(L-.2,-d-.12,3.1),F(.2,-d-.12,3.1),[.06,.2,.4],71);ctyPic(F,'o1',L*.3,3.65,.7,1,-d-.2);ctyPic(F,'o3',L*.5,3.65,.7,1,-d-.2);ctyPic(F,'o5',L*.7,3.65,.7,1,-d-.2);
 for(let u=1.5;u<L;u+=3.6){q(F(u-.4,-1.6,2.72),F(u+.4,-1.6,2.72),F(u+.4,-1.4,2.72),F(u-.4,-1.4,2.72),[1.3,1.4,1.3],7);ctyLit(F(u,-1.5,2.3),[.85,1,.85],1.1,7)}for(let u=2;u<L;u+=5)K.glow(F(u,-d-.2,3.0),[1,.2,.1],.5,170)}
// a row of lots between s0 and s1 on side e
function ctyRow(e,s0,s1,zone,k0=0,o={}){
 const L=ctyT[zone],lots=[];let s=s0,k=k0;while(s1-s>11){const T=L[k%L.length];k++;let w=T.w;if(s1-s-w<13)w=s1-s;if(w>T.w*1.45&&w>30)w=w/2;lots.push([s,s+w,T]);s+=w}
 lots.forEach(([a,b,T],i)=>{const first=i===0&&o.c0!==false,last=i===lots.length-1&&o.c1!==false,ed=[0];if(first)ed.push(e<0?3:1);if(last)ed.push(e<0?1:3);
  ctyLot(ctyLotP(e,a,b,ctyX,26),T,{edges:ed,dir:-e,noblade:o.noblade});if(i%2===1||i===lots.length-1)ctyFlush(lots[i-(i%2)][0],b)})}
// side street at cross c, going out on side e: wet asphalt, kerbs, lamps, signals, cars, and houses on both sides
function ctySide(c,e,len,zone,k=0){
 const {q,post,glow,lamp}=K,kerb=[.33,.32,.3],A=(v,x,z=0)=>at(c+v,e*x,z),strip=[[-8,-4],[-4,0],[0,4],[4,8]];
 ctyTake([A(-12.3,14),A(12.3,14),A(12.3,len),A(-12.3,len)].map(p=>[p[0],p[1]]));
 K.group({from:c-560,to:c+60,far:480},()=>{
  for(let x=9.1;x<len;x+=9){const b=min(len,x+9);for(const [a,d] of strip)K.q4(A(a,x),A(a,b),A(d,b),A(d,x),[a,x],[a,b],[d,b],[d,x],ctyASPH,69)}});
 K.group({from:c-420,to:c+50,far:330},()=>{
  for(let x=9.1;x<len;x+=10){const b=min(len,x+10);for(const m of [-1,1]){q(A(m*8,x,.15),A(m*8,b,.15),A(m*8,b,-.03),A(m*8,x,-.03),kerb,70);q(A(m*8,x,.15),A(m*8,b,.15),A(m*13.2,b,.15),A(m*13.2,x,.15),ctyPAVE,68,[x,0,b,5.2])}}
  let j=0;for(let x=24;x<len-4;x+=23){const m=j++%2?1:-1,P=(u,z)=>A(m*(8.6-u),x,.15+z),dk=[.06,.075,.07];post(P(0,0),P(0,8),.1,dk,6,.06);post(P(0,7.6),P(2.2,8.2),.045,dk,4);post(P(2.2,8.3),P(2.2,8.0),.1,dk,6,.3);post(P(2.2,8.02),P(2.2,7.9),.16,mul(SODl,1.5),6,.06,7);glow(P(2.2,7.95),SODl,2,460);ctyLit(P(2.2,7.6),SODl,1.7,19)}});
 // rows facing the side street
 const list=ctyT[zone];for(const m of [-1,1]){let x=ctyX+26.4,i=0;while(len-x>12){const T=list[(k+i*3+(m>0?1:0))%list.length];let w=min(T.w,len-x);if(len-x-w<12)w=len-x;const p=(v,u)=>{const r=A(m*v,u);return [r[0],r[1]]},D=19;
   // left end seen from the side street
   const l=m*e>0?x:x+w,r=m*e>0?x+w:x,P=[p(12.6,l),p(12.6,r),p(12.6+D,r),p(12.6+D,l)];
   ctyLot(P,T.base==='bank'?list[(k+i*3+3)%list.length]:T,{edges:[0],lite:i>1?2:1,dir:m*e>0?1:-1,tiers:T.fl>12?[[min(T.fl,18)-1,.6]]:undefined,turn:0});x+=w;i++}
  ctyFlush(c-60,c+20,{mid:{from:c-460,to:c+45,far:420},sign:{from:c-300,to:c+30,far:330},near:{from:c-170,to:c+22,far:190}})}
 // what closes the view: a lit house across the end, and haze before it
 {const g=ctyT[zone][(k+5)%ctyT[zone].length],D=20,y=len+9,p=(v,u)=>{const r=A(v,u);return [r[0],r[1]]},P=e>0?[p(17,y),p(-17,y),p(-17,y+D),p(17,y+D)]:[p(-17,y),p(17,y),p(17,y+D),p(-17,y+D)];if(ctyFree(ctyInset(P,.5))&&ctyClear(P,26)){ctyLot(P,g.base==='bank'?ctyT.M[0]:g,{edges:[0],lite:1,tiers:g.fl>14?[[min(g.fl,24)-1,1]]:undefined,turn:0});ctyFlush(c-60,c+20,{mid:{from:c-460,to:c+45,far:420},sign:{from:c-300,to:c+30,far:330},near:{from:c-60,to:c+22,far:190}})}}
 K.group({from:c-560,to:c+50,far:520,flat:1},()=>{for(const [x,I] of [[len-6,.16],[len*.6,.07]])q(A(-30*e*-1,x,38),A(30*e*-1,x,38),A(30*e*-1,x,0),A(-30*e*-1,x,0),[I,I*.56,I*.28],133);
  // tail lights and head lights waiting at the far end
  for(let i=0;i<3;i++){const x=len*(.5+.16*i)+6*hsh(c,i),v=i%2?-2.6:2.6,r=(i+(e>0?1:0))%2;for(const d of [-.6,.6])glow(A(v+d,x,.75),r?[1,.12,.06]:[1,.92,.78],r?.55:.8,400)}});
 if(hsh(c,e+5)<.7)PARKED.push({mesh:['sedan','suv','towncar'][floor(hsh(c,e+8)*3)],paint:['silver','black','navy','white'][floor(hsh(c,e+9)*4)],s:c+(e>0?-6.6:6.6),x:e*21,turn:e>0?PI/2:-PI/2})
}
// ===== 5 landmarks =====
// curved corner house on the inside of a bend, with a dome where the street turns
function ctyRoundCorner(e,s0,s1,o){
 const n=14,fr=[];for(let i=0;i<=n;i++){const p=at(mix(s0,s1,e<0?i/n:1-i/n),e*ctyX);fr.push([p[0],p[1]])}
 const a=at(e<0?s1:s0,e*39.5),b=at(e<0?s0:s1,e*39.5),ha=heading(s0),hb=heading(s1);
 // inner back corner: where the two back walls would meet
 const p0=at(s0,e*39.5),p1=at(s1,e*39.5),u=[sin(ha),cos(ha)],w=[-sin(hb),-cos(hb)],den=u[0]*w[1]-u[1]*w[0],t=((p1[0]-p0[0])*w[1]-(p1[1]-p0[1])*w[0])/den,ic=[p0[0]+u[0]*t,p0[1]+u[1]*t];
 const P=[...fr,[a[0],a[1]],ic,[b[0],b[1]]];ctyTake([...fr.filter((_,i)=>i%3===0),[a[0],a[1]],[b[0],b[1]]]);
 const E=Array.from({length:n},(_,i)=>i),B=ctyMake({P,c:o.c,tr:o.tr,st:60,fl:o.fl,seed:o.seed,zb:5.2,crown:'flat',sub:true});
 const bo=o.boards;E.forEach(i=>ctyShops(B,i,[bo[i%bo.length]],{awn:i%2===0}));
 const [P0,z0,z1]=B.lv[0];B.mid(()=>{for(const i of E)ctyPiers(P0,i,z0,z1+.4,20,.8,.35,B.tr);for(const z of [z0+7.2,z0+14.4])if(z<z1-3)ctyRing(P0,z-.2,.4,.25,B.tr,E);ctyRing(P0,z1-.7,.6,.4,B.tr,E);ctyRing(P0,z1-.1,.5,1.1,mul(B.tr,1.15),E)});
 const m=at((s0+s1)/2,e*(ctyX+7.6)),D=ctyDisc([m[0],m[1]],7.4,14);B.mass(()=>{ctyWalls(D,z1,z1+8,60,o.c,o.seed+2);ctyRing(D,z1+8,.8,.7,o.tr);for(let i=0;i<14;i++)ctyPiers(D,i,z1,z1+8,9,.5,.4,o.tr,70,false);ctyDome(D,z1+8.8,7.2,7.6,[.2,.4,.34],79,14);const t=z1+16.2;K.post(ctyP(m,t),ctyP(m,t+3.6),1.2,[1.5,1.05,.6],8,1.1,7);K.post(ctyP(m,t+3.6),ctyP(m,t+7.5),1.45,[.2,.36,.32],8,.05);K.glow(ctyP(m,t+1.8),[1,.75,.4],5,3000)});
 B.sign(()=>{const F=ctyEdge(P,o.at).F,L=ctyEdge(P,o.at).L;ctyBlade(F,'v'+o.blade,L/2,6.4,13.4,.5,2.25);ctyLit(F(L/2,-3,8),ctyVC[o.blade],1.7,14);K.glow(F(L/2,-1.4,10),mul(ctyVC[o.blade],.5),5,460);for(const i of [3,7,10]){const G=ctyEdge(P,i);ctyLit(G.F(G.L/2,-.8,z1-3),SODl,1.2,9);ctyLit(G.F(G.L/2,-1,8),[1,.75,.45],1.1,9)}});
 ctyFlush(s0,s1)
}
// MERIDIAN: the theatre that closes the arrival street
function ctyMeridian(){
 ctyAt=ctyLine(7300);const s0=7016.4,s1=7054,P=ctyLotP(-1,s0,s1,ctyX,34);ctyTake(P);const c=[.5,.44,.35],tr=[.56,.5,.4];
 const b=ctyMake({P,c,tr,st:64,fl:8,seed:24,zb:17,crown:'flat',tiers:[[2,0]]}),{F,L}=ctyEdge(P,0),m=L/2+.2,T=b.top;
 b.mass(()=>{// flat stone front behind the marquee, tall lit windows, stepped tower with the sign
  K.q(F(0,.4,17),F(L,.4,17),F(L,.4,0),F(0,.4,0),c,70,[0,17,L,0]);ctyBand(P,0,17,c,70,[1,3]);
  K.box(F,m-5.2,-1.2,0,m+5.2,8,T+6,c,70,[0,30,10,0]);K.box(F,m-4,-1.0,T+6,m+4,6,T+12,tr,70,[0,12,8,0]);K.box(F,m-2.6,-.8,T+12,m+2.6,4,T+16,c,70,[0,8,5,0]);
  for(const e of [-1,1])for(const [w,y0,y1] of [[4.7,17.5,T+6],[3.6,T+6,T+12],[2.2,T+12,T+16]])K.q(F(m+e*w-.35,-1.6,y1+.6),F(m+e*w+.35,-1.6,y1+.6),F(m+e*w+.35,-1.6,y0),F(m+e*w-.35,-1.6,y0),[1.1,.8,.5],77,[0,1,1,0]);
  K.post(F(m,1.5,T+16),F(m,1.5,T+25),.25,ctyBRASS,5,.04);K.glow(F(m,1.5,T+17),[1,.7,.35],5,2500);
  K.box(F,m-3,-2.5,8.2,m+3,-1.2,T+9.4,[.16,.02,.04],71);K.q(F(m-2.75,-2.6,T+9.1),F(m+2.75,-2.6,T+9.1),F(m+2.75,-2.6,8.5),F(m-2.75,-2.6,8.5),[1.35,1.3,1.25],66,ctyUV('meridian'));
  const N=round((T+.9)/.42);for(const e of [-1,1]){K.q4(F(m+e*2.95-.22,-2.66,T+9.4),F(m+e*2.95+.22,-2.66,T+9.4),F(m+e*2.95+.22,-2.66,8.2),F(m+e*2.95-.22,-2.66,8.2),[N,0],[N,1],[0,1],[0,0],[.3,.03,.05],75);K.q4(F(m+e*3.1,-2.2,T+9.4),F(m+e*3.1,-1.5,T+9.4),F(m+e*3.1,-1.5,8.2),F(m+e*3.1,-2.2,8.2),[N,0],[N,1],[0,1],[0,0],[.3,.03,.05],75)}
  K.glow(F(m,-3,T),[1,.45,.2],14,1500);K.glow(F(m,-3,13),[1,.4,.2],11,700);
  for(const e of [-1,1])for(let j=0;j<3;j++){const u=m+e*(8+j*4.1),w=1.35;if(u<1.6||u>L-1.6)continue;ctyGlass(F(u-w,.15,15),F(u+w,.15,15),F(u+w,.15,7.2),F(u-w,.15,7.2),[2*w,7.8,6.85],[0,7.8,2*w,0]);for(const x of [-w,w])K.box(F,u+x-.16,-.12,7,u+x+.16,.4,15.6,tr,70);K.box(F,u-w-.3,-.3,6.8,u+w+.3,.4,7.2,tr,70);K.box(F,u-w-.3,-.25,15,u+w+.3,.4,15.7,tr,70)}});
 b.mid(()=>{ctyRing(P,16.2,.6,.5,tr,[0]);ctyRing(P,16.8,.4,.9,mul(tr,1.1),[0]);ctyPiers(P,0,17.2,T+1.4,4.1,.8,.4,tr);ctyRing(P,T-.2,.6,.8,tr,[0])});
 b.sign(()=>{ctyMarquee(F,m,24,4.1,4.5,2.4,'m0',1);const red=[.3,.03,.05];
  for(let i=0;i<7;i++){const u=m-9.6+i*3.2;if(i===1||i===3||i===5)ctyPic(F,'door',u,1.75,2.9,3.4,.34,[1.35,1.25,1.1]);else{K.box(F,u-1.05,.1,.5,u+1.05,.4,3.7,[.5,.36,.14],71);ctyPic(F,'o'+i%6,u,2.1,1.75,2.65,.04,[1.35,1.35,1.35])}}
  K.box(F,m-1.4,-2.2,0,m+1.4,-.4,1.1,red,71);K.box(F,m-1.4,-2.2,1.1,m+1.4,-.4,2.7,[1.2,.95,.6],7,[.2,.2,.8,.8]);K.box(F,m-1.7,-2.5,2.7,m+1.7,-.2,3,[.5,.36,.14],71);
  for(const [u,v,z,I,R] of [[m-9,-3.5,9,1,11],[m+9,-3.5,9,1,11],[m,-6,17,1.5,15],[m,-5,26,1.6,20],[m-12,-4,15,1.2,13],[m+12,-4,15,1.2,13]])ctyLit(F(u,v,z),[1,.6,.28],I,R)});
 b.near(()=>{for(const [u,v] of [[m-8,-6.5],[m-4,-7.2],[m+4,-7.2],[m+8,-6.5]])K.post(F(u,v,.1),F(u,v,1.1),.05,ctyBRASS,6);for(const [a,b2] of [[-8,-4],[4,8]])ctyWire(F(m+a,a<0?-6.5:-7.2,1),F(m+b2,a<0?-7.2:-6.5,1),.2,.03,4);K.q(F(m-1.6,-10,.17),F(m+1.6,-10,.17),F(m+1.6,0,.17),F(m-1.6,0,.17),[.4,.03,.05],68)});
 ctyFlush(7000,7054,{mass:{from:4640,far:2700},sign:{from:6480,to:7110,far:640},mid:{from:6400,to:7120,far:700}})
}
// wide pavement between the outside of a bend and the square corner of the buildings behind it
function ctyApron(e,s0,s1,C){for(let s=s0;s<s1;s+=3){const a=at(s,e*(ctyX+.8),.15),b=at(s+3,e*(ctyX+.8),.15);K.tri(a,b,[C[0],C[1],cityZ+.15],[a[0],a[1]],[b[0],b[1]],[C[0],C[1]],ctyPAVE,68)}}
// HOTEL CORVANE: a crescent round the outside of the second corner, domed pavilions at both ends
function ctyCorvane(){
 const s0=7694,s1=7781,x=17.5,n=16,fr=[],bk=[];for(let i=0;i<=n;i++){const s=mix(s1,s0,i/n),p=at(s,x),q=at(s,x+17);fr.push([p[0],p[1]]);bk.unshift([q[0],q[1]])}
 const P=[...fr,...bk],E=Array.from({length:n},(_,i)=>i);for(let i=0;i<n;i++)ctyTake([fr[i],fr[i+1],bk[n-i-1],bk[n-i]]);
 const c=[.30,.265,.215],tr=[.42,.375,.3],zb=6.6,fh=3.6,fl=9,z1=zb+fl*fh,seed=34;
 const b={P,c,tr,seed,zb};for(const k in ctyQ)b[k]=f=>ctyQ[k].push(f);
 b.mass(()=>{ctyBand(ctyInset(P,1.1),0,zb,mul(c,.3));ctyWalls(P,zb,z1,60,c,seed,{edges:E,sub:true});ctyWalls(P,zb,z1,60,mul(c,.7),seed+1,{edges:E.map(i=>i+n+1)});
  // steep copper roof with lit dormers, flat ridge
  const Q=ctyInset(P,4);for(const i of [...E,...E.map(i=>i+n+1)]){const j=(i+1)%P.length,L=hypot(P[j][0]-P[i][0],P[j][1]-P[i][1]);K.q(ctyP(Q[i],z1+7.5),ctyP(Q[j],z1+7.5),ctyP(P[j],z1),ctyP(P[i],z1),[.13,.27,.23],79,[0,1,L,0])}for(let i=0;i<n;i++)K.q(ctyP(Q[i],z1+7.5),ctyP(Q[i+1],z1+7.5),ctyP(Q[2*n-i],z1+7.5),ctyP(Q[2*n+1-i],z1+7.5),[.1,.12,.12],78);
  for(const i of E){const {F,L}=ctyEdge(P,i),u=L/2;K.box(F,u-1.1,.7,z1+1.2,u+1.1,4,z1+4.6,tr,70);K.q(F(u-.7,.6,z1+4),F(u+.7,.6,z1+4),F(u+.7,.6,z1+1.7),F(u-.7,.6,z1+1.7),i%3?[1.25,.85,.45]:[.05,.06,.1],i%3?7:71)}
  // the two pavilions
  for(const s of [s0-1.5,s1+1.5]){const m=at(s,22.2),D=ctyDisc([m[0],m[1]],8.6,16),t=z1+5;ctyTake(ctyDisc([m[0],m[1]],8.2,8));ctyWalls(D,zb,t,60,c,seed+3,{sub:true});ctyBand(D,0,zb,c,70);for(const z of [zb-.5,zb+fh*3,zb+fh*6,t-.6])ctyRing(D,z,.6,z>t-2?1:.35,tr);for(let i=0;i<16;i+=2){const {F,L}=ctyEdge(D,i);K.q(F(-1.9,-.4,zb+22),F(1.9,-.4,zb+22),F(1.9,-.4,zb),F(-1.9,-.4,zb),[1.15,.66,.28],138)}ctyDome(D,t,8.4,9.5,[.2,.42,.35],79,16);const q=ctyP(m,t+9.2);K.post(q,add(q,[0,0,4]),1.3,[1.5,1.05,.6],8,1.2,7);K.post(add(q,[0,0,4]),add(q,[0,0,8.5]),1.6,[.2,.38,.33],8,.05);K.post(add(q,[0,0,8.5]),add(q,[0,0,13]),.1,ctyBRASS,4);K.glow(add(q,[0,0,2]),[1,.75,.4],5.5,3000)}
  const o=at(7737,21);ctyRoofSign([o[0],o[1]],z1+7.4,heading(7722),'r0',26,1.5)});
 b.mid(()=>{for(const i of E){ctyPiers(P,i,zb,z1,30,.9,.4,tr);const {F,L}=ctyEdge(P,i);K.q(F(-3.1,-.46,zb+24),F(3.1,-.46,zb+24),F(3.1,-.46,zb-.2),F(-3.1,-.46,zb-.2),[1.05,.6,.26],138);K.q(F(-.2,-.6,zb+.35),F(.2,-.6,zb+.35),F(.2,-.9,zb+.2),F(-.2,-.9,zb+.2),[1.6,1.2,.7],7)}for(const z of [zb+fh*2,zb+fh*7])ctyRing(P,z-.2,.4,.3,tr,E);ctyRing(P,zb-.6,.6,.6,tr,E);ctyRing(P,z1-.8,.5,.5,tr,E);ctyRing(P,z1-.3,.5,1.2,mul(tr,1.15),E);
  for(const i of E){const {F,L}=ctyEdge(P,i);for(const z of [zb+fh*2+.2,zb+fh*4+.2])K.q(F(.5,-.55,z-.2),F(L-.5,-.55,z-.2),F(L-.5,-.1,z-.2),F(.5,-.1,z-.2),[.1,.09,.08],70),K.q(F(.5,-.12,z-.2),F(L-.5,-.12,z-.2),F(L-.5,-.06,z-1),F(.5,-.06,z-1),[.05,.045,.04],70),K.q(F(.5,-.55,z+1),F(L-.5,-.55,z+1),F(L-.5,-.55,z),F(.5,-.55,z),ctyIRON,80,[0,0,L-1,1])}
  // arcade of tall lit windows
  for(const i of E){const {F,L}=ctyEdge(P,i),u=L/2,w=L/2-.8;ctyGlass(F(u-w,.5,5.4),F(u+w,.5,5.4),F(u+w,.5,.5),F(u-w,.5,.5),[2*w,4.9,(i%4===1?2:6)+.42],[0,4.9,2*w,0]);K.box(F,-.8,-.1,0,.8,.8,zb-.5,tr,70,[0,6,1.6,0]);K.box(F,u-w,0,5.4,u+w,.6,zb-.5,tr,70);K.box(F,u-w,.2,0,u+w,.55,.5,mul(tr,.6),70)}});
 b.sign(()=>{// entrance canopy on brass posts, lamps beneath, name on the fascia, flags over it
  const i=7,{F,L}=ctyEdge(P,i),m=L/2,W=5.6,D=6.6,z=4.3;K.box(F,m-W,-D,z,m+W,0,z+.7,[.07,.13,.12],71);for(const [y,h] of [[z+.02,.1],[z+.62,.1]])K.box(F,m-W-.08,-D-.08,y,m+W+.08,0,y+h,ctyBRASS,71);ctyPic(F,'s3',m,z+.37,4.6,.56,-D-.14,[1.4,1.3,1.1]);
  for(let a=0;a<5;a++)for(let c2=0;c2<3;c2++){const u=m-W+1.1+a*2.2,v=-1.2-c2*2.1;K.q(F(u-.22,v-.22,z-.03),F(u+.22,v-.22,z-.03),F(u+.22,v+.22,z-.03),F(u-.22,v+.22,z-.03),[1.6,1.25,.75],17)}K.q(F(m-W+.1,-D+.1,z-.01),F(m+W-.1,-D+.1,z-.01),F(m+W-.1,0,z-.01),F(m-W+.1,0,z-.01),[1.0,.72,.38],7);
  for(const e of [-1,1]){K.post(F(m+e*(W-.4),-D+.4,.1),F(m+e*(W-.4),-D+.4,z),.1,ctyBRASS,8);ctyLit(F(m+e*3.4,-2.4,3.6),[1,.74,.4],2.6,9);K.glow(F(m+e*W,-D,z+.4),[1,.7,.35],1.7,380)}ctyLit(F(m,-1,9),[1,.72,.4],2.4,12);K.glow(F(m,-4,5),[.8,.5,.22],9,500);
  const N=round(2*W/.36);K.q(F(m-W,-D-.16,z+.95),F(m+W,-D-.16,z+.95),F(m+W,-D-.16,z+.72),F(m-W,-D-.16,z+.72),[.1,.06,.02],75,[0,0,N,1]);
  for(let k=0;k<5;k++){const f=ctyEdge(P,i-4+k*2).F,A=f(0,-.4,11),B=f(0,-3.4,13.6);K.post(A,B,.05,ctyBRASS,5);const u=lerp(A,B,.45),w=lerp(A,B,.98);K.q(u,w,add(w,[0,0,-2.3]),add(u,[0,0,-2.1]),[1.1,1.1,1.1],66,ctyUV('flag'));ctyLit(f(0,-2.6,10),[1,.8,.55],1,7)}
  K.q(F(m-1.5,-D-1.2,.17),F(m+1.5,-D-1.2,.17),F(m+1.5,0,.17),F(m-1.5,0,.17),[.36,.03,.06],68);for(const j of [-1,0,1])ctyPic(F,'door',m+j*2.1,1.8,1.9,3.4,.42,[1.4,1.3,1.1]);
  const G=ctyEdge(P,12);ctyBlade(G.F,'v1',0,9.5,18.5,.6,2.85);K.glow(G.F(0,-1.8,14),[.5,.18,.12],6,500);ctyLit(G.F(0,-4,11),[1,.35,.28],1.6,14)});
 b.near(()=>{for(const i of [1,3,5,10,12,14]){const {F,L}=ctyEdge(P,i);ctyThings.planter((u,v,z)=>F(u,v-1.1,z+.15))}});
 ctyFlush(7690,7780,{mass:{from:4640,far:2700},sign:{from:7080,to:7850,far:640},mid:{from:7060,to:7850,far:700}});
 K.group({from:7000,to:7860,far:500},()=>{for(let s=7690;s<7786;s+=3){K.q(at(s,14.2,.15),at(s+3,14.2,.15),at(s+3,18.8,.15),at(s,18.8,.15),ctyPAVE,68,[s,14.2,s+3,18.8])}});
}
// linked towers with two glass bridges over Union Street
function ctyTwins(){
 ctyAt=at;const a=8174,z=14;for(const e of [-1,1]){const P=ctyLotP(e,a,a+32,ctyX,30);ctyTake(P);const b=ctyMake({P,c:[.14,.17,.22],tr:[.3,.32,.36],st:62,fl:40,seed:e>0?41:22,zb:7.8,crown:e>0?'halo':'mast',tiers:[[6,0],[33,2.4]]});ctyLobby(b,0,{name:e<0?'s4':undefined});for(const l of b.lv)b.mid(()=>{const i=0;ctyPiers(l[0],i,l[1],l[2],10.6,.9,.5,[.2,.22,.26],71)});b.mass(()=>{const T=b.lv[1][0];for(let i=0;i<4;i++){const E=ctyEdge(T,i);for(const z of [62,118])K.q(E.F(0,-.12,z+.5),E.F(E.L,-.12,z+.5),E.F(E.L,-.12,z),E.F(0,-.12,z),[.3,.65,1.5],7)}})}
 ctyFlush(a,a+32);
 K.group({from:7560,to:8230,far:700},()=>{const F=K.frame(a+16,0);for(const [z0,h,w] of [[z,7.6,3],[64,4,2.4]]){const X=ctyX+(z0>50?2.6:.2);
  for(const v of [-w,w]){const g=v<0?1:-1;for(let j=0;j<2;j++){const y=z0+.5+j*h/2,y1=y+h/2-.7;if(z0>50&&j)continue;const yy=z0>50?z0+h-.5:y1;ctyGlass(F(-X*g,v,yy),F(X*g,v,yy),F(X*g,v,y),F(-X*g,v,y),[2*X,yy-y,6.62],[0,yy-y,2*X,0])}
   for(const y of z0>50?[z0,z0+h-.5]:[z0,z0+h/2-.2,z0+h-.5])K.box(F,-X,v-.14,y,X,v+.14,y+.5,[.24,.26,.3],71);for(let u=-X;u<=X+.1;u+=X/4)K.box(F,u-.09,v-.16,z0,u+.09,v+.16,z0+h,[.2,.22,.25],71);
   for(let i=0;i<4;i++){const u=-X+i*X/2;K.post(F(u,v*1.04,i%2?z0+h:z0),F(u+X/2,v*1.04,i%2?z0:z0+h),.14,[.3,.33,.38],5)}}
  K.q(F(-X,-w,z0),F(X,-w,z0),F(X,w,z0),F(-X,w,z0),[.12,.13,.15],71);K.q(F(-X,w,z0+h),F(X,w,z0+h),F(X,-w,z0+h),F(-X,-w,z0+h),[.1,.11,.13],78);
  if(z0<50){for(let i=0;i<7;i++){const u=-X+(i+.5)*X*2/7;K.q(F(u-.7,-.14,z0-.04),F(u+.7,-.14,z0-.04),F(u+.7,.14,z0-.04),F(u-.7,.14,z0-.04),[1.2,1.4,1.6],7)}for(const u of [-8,0,8])ctyLit(F(u,0,z0-1),[.7,.88,1],1.6,17);K.glow(F(0,-w,z0+h/2),[.35,.3,.22],9,600);K.q(F(-X,-w-.2,z0+.04),F(X,-w-.2,z0+.04),F(X,-w-.2,z0-.14),F(-X,-w-.2,z0-.14),[.3,.75,1.6],7)}}})
}
// the square: paving, plane trees, column, string lights, city hall and its clock tower
function ctySquare(){
 const {q,post,box,lamp,glow}=K,a=8396,b=8644;
 {const p=at(a,-13.8),r=at(b,-13.8);ctyTake([at(a,-13.8),at(8460,-13.8),at(8460,-100),at(a,-100)].map(p=>[p[0],p[1]]));ctyTake([at(8460,-13.8),at(8580,-13.8),at(8580,-110),at(8460,-110)].map(p=>[p[0],p[1]]));ctyTake([at(8580,-13.8),at(b,-13.8),at(b,-100),at(8580,-100)].map(p=>[p[0],p[1]]))}
 K.group({from:7950,to:8740,far:520},()=>{for(let s=a-8;s<b+12;s+=6){for(let x=9.9;x<74;x+=8)q(at(s,-x,.15),at(s+6,-x,.15),at(s+6,-x-8,.15),at(s,-x-8,.15),ctyPAVE,87,[s,x,s+6,x+8]);if((s-a)%48===40)K.put()}});
 // lawns behind low kerbs, left and right of the walk up to city hall
 K.group({from:7950,to:8740,far:420},()=>{for(const [s0,s1] of [[8406,8450],[8484,8510],[8534,8572],[8580,8600]])for(let s=s0;s<s1-.1;s+=(s1-s0)/4){const t=s+(s1-s0)/4;for(const [x0,x1] of [[36,44],[44,52]])q(at(s,-x0,.34),at(t,-x0,.34),at(t,-x1,.34),at(s,-x1,.34),[.1,.16,.07],19,[s,x0,t,x1]);q(at(s,-35.6,.4),at(t,-35.6,.4),at(t,-35.6,.1),at(s,-35.6,.1),[.4,.38,.34],70);q(at(s,-36,.4),at(t,-36,.4),at(t,-35.6,.4),at(s,-35.6,.4),[.4,.38,.34],70)}});
 const hx=-70;
 // city hall faces the road: u along +s, v away from it
 const h=heading(8522),o=at(8522-34,hx);const C=K.frameAt([at(8522)[0]+cos(h)*hx-sin(h)*34,at(8522)[1]-sin(h)*hx-cos(h)*34,cityZ+.15],h-PI/2),c=[.5,.46,.385],tr=[.56,.52,.44],PP=(u0,v0,u1,v1)=>[C(u0,v0,0),C(u1,v0,0),C(u1,v1,0),C(u0,v1,0)].map(p=>[p[0],p[1]]);
 K.group({from:4640,far:2700},()=>{
  const A=PP(0,0,68,24);ctyTake(A);ctyBand(A,0,5.4,c,70);ctyWalls(A,5.4,5.4+14.4,60,c,11,{sub:true});ctyCrown(A,19.8,'mansard',c,11,{tr});
  // centre block and pediment
  const B=PP(21,-5,47,4);ctyBand(PP(21,0,47,4),0,20,mul(c,.8),70);ctyBand(PP(21,-5,47,4),16.6,20,tr,70);ctyRoof(B,20);const t=[C(20.4,-5.5,20),C(47.6,-5.5,20),C(34,-5.5,25.4)];K.tri(...t,[0,0],[27,0],[13,6],tr,70);for(const [p,r] of [[0,2],[1,2]]){const d=[t[p],t[r]],k=v=>add(v,sub(C(0,10,0),C(0,0,0)));q(d[0],d[1],k(d[1]),k(d[0]),[.13,.27,.23],79)}
  // clock tower
  const T=PP(27.5,3,40.5,16);ctyBand(T,18,44,c,70);for(let i=0;i<4;i++){ctyPiers(T,i,19,44.6,10,1.4,.5,tr);const {F,L}=ctyEdge(T,i);for(const u of [4.6,6.5,8.4]){q(F(u-.45,-.1,32),F(u+.45,-.1,32),F(u+.45,-.1,23),F(u-.45,-.1,23),[1.1,.72,.36],7,[.1,0,.9,1])}
    K.box(F,L/2-4,-.4,34.2,L/2+4,.1,42.6,tr,70);q(F(L/2-3.6,-.55,42),F(L/2+3.6,-.55,42),F(L/2+3.6,-.55,34.8),F(L/2-3.6,-.55,34.8),[1.35,1.3,1.2],66,ctyUV('clock'));glow(F(L/2,-1.4,38.4),[1,.8,.48],7.5,2600)}
  ctyRing(T,44,.9,1.1,tr);const U=ctyInset(T,1.4);for(let i=0;i<4;i++)ctyPiers(U,i,44.9,51,3.4,1,.4,tr);ctyBand(ctyInset(U,1),44.9,51,[1.3,.85,.42],7);ctyRing(U,51,.8,.8,tr);ctyFrus(U,51.8,ctyScale(U,.28),61,[.17,.36,.3],79);const V=ctyScale(U,.28);ctyBand(V,61,64,[1.5,1.05,.6],7);ctyFrus(ctyScale(V,1.4),64,ctyScale(V,.05),71,[.17,.36,.3],79);post(C(34,9.5,70),C(34,9.5,78),.16,ctyBRASS,5,.03);glow(C(34,9.5,48),[1,.65,.3],11,2800);glow(C(34,9.5,62.5),[1,.75,.4],4.5,2800);
  for(const [u,v,z,I,R] of [[34,-6,24,2.4,24],[26,2,30,2,20],[42,2,30,2,20],[34,-1,40,1.4,16],[22,8,38,1.4,20],[46,8,38,1.4,20]])ctyLit(C(u,v,z),[1,.72,.4],I,R)});
 K.group({from:7900,to:8720,far:520},()=>{
  for(let i=0;i<8;i++){const u=23+i*22/7;post(C(u,-4,1.6),C(u,-4,16),.85,tr,12,.72,70);box(C,u-1.1,-5.1,1.1,u+1.1,-2.9,1.6,tr,70);box(C,u-1.05,-5.05,16,u+1.05,-2.95,16.7,tr,70)}
  for(let k=0;k<8;k++)box(C,20-k*.1,-5.6-(8-k)*.5,0,48+k*.1,-.1,.14+k*.14,mul(c,.7),70);
  ctyPic(C,'s0',34,18.3,15,1.9,-5.2,[1.3,1.3,1.3]);for(const u of [28,34,40]){ctyPic(C,'door',u,3.4,3.2,4.6,-.1,[1.4,1.3,1.1])}for(let i=0;i<7;i++)ctyLit(C(24.6+i*3.14,-2.4,3),[1,.7,.38],2,12);
  for(const u of [4,10,16,52,58,64]){ctyLit(C(u,-2.4,1.5),[1,.7,.4],2,15);q(C(u-.5,-2.6,.4),C(u+.5,-2.6,.4),C(u+.5,-2.1,.3),C(u-.5,-2.1,.3),[1.5,1.15,.7],7)}ctyRing(PP(0,0,68,24),5.1,.4,.35,tr,[0,1,3]);ctyRing(PP(0,0,68,24),18.9,.9,.9,tr,[0,1,3]);ctyPiers(PP(0,0,68,24),0,5.5,19,6.8,.9,.35,tr);
  for(const u of [18,50]){post(C(u,-9,0),C(u,-9,13),.1,ctyBRASS,6,.06);q(C(u,-9,12.8),C(u+3.4,-9.5,12.6),C(u+3.4,-9.5,10.8),C(u,-9,10.9),[.7,.7,.75],66,ctyUV('flag'))}});
 // column with a gilded star, floodlit
 K.group({from:4640,far:1800},()=>{const M=K.frame(8468,-37);for(const [r,z0,z1] of [[4.6,0,.5],[3.8,.5,1],[3,1,1.5]])box(M,-r,-r,z0,r,r,z1,tr,70);box(M,-2,-2,1.5,2,2,6,c,70);box(M,-2.4,-2.4,6,2.4,2.4,6.7,tr,70);post(M(0,0,6.7),M(0,0,24),1.15,[.95,.85,.66],14,.95,77);box(M,-1.6,-1.6,24,1.6,1.6,25.2,tr,70);post(M(0,0,25.2),M(0,0,26.6),.9,tr,10,.5,70);
  for(let i=0;i<8;i++){const t=i*PI/4,d=[cos(t),sin(t)],z=29;K.tri(M(0,.3,z),M(d[0]*.6-d[1]*.4,0,z+d[1]*.6+d[0]*.4),M(d[0]*2.5,0,z+d[1]*2.5),[.5,.5],[.4,.5],[.6,.5],[1.4,1.0,.42],7);K.tri(M(0,-.3,z),M(d[0]*.6+d[1]*.4,0,z+d[1]*.6-d[0]*.4),M(d[0]*2.5,0,z+d[1]*2.5),[.5,.5],[.4,.5],[.6,.5],[1.2,.85,.34],7)}glow(M(0,0,29),[1,.75,.35],5,1600);
  for(const [u,v] of [[3.4,3.4],[-3.4,3.4],[3.4,-3.4],[-3.4,-3.4]]){ctyLit(M(u,v,2),[1,.75,.42],1.7,14);glow(M(u*.9,v*.9,1.8),[1,.75,.4],.9,260);ctyLit(M(u*.6,v*.6,12),[1,.75,.42],1.1,11)}});
 // trees in rows with lamps and strings of bulbs between them
 const T=[];K.group({from:8080,to:8700,far:330},()=>{
  for(const x of [13.4,45,58])for(let s=a+8;s<b-4;s+=x<20?25:12.5){if(x>40&&abs(s-8522)<40)continue;const p=at(s,-x,.15);T.push([s,x]);ctyTree(p,8+2.4*hsh(s,x),3.4,{h:heading(s),lights:x<20});if(T.length%6===0)K.put()}});
 K.group({from:8050,to:8700,far:380},()=>{
  let j=0;for(let s=a+14;s<b-8;s+=25){for(const x of [19,32]){const p=at(s,-x,.15),P=z=>add(p,[0,0,z]);post(P(0),P(.5),.17,ctyDARK,8,.1);post(P(.5),P(4.6),.07,ctyDARK,6,.05);post(P(4.6),P(5.1),.24,[1.5,1.15,.7],8,.24,7);post(P(5.1),P(5.35),.26,ctyDARK,8,.03);glow(P(4.9),WARM,1.7,360);ctyLit(P(4.5),[1,.7,.38],1.7,15);if(s+25<b-8)ctyString(P(4.7),at(s+25,-x,4.85),26,.9)}ctyString(at(s,-19,4.85),at(s,-32,4.85),16,.6);if(s+25<b-8)ctyString(at(s,-19,4.85),at(s+25,-32,4.85),28,.8);if(j++%2===0)for(const x of [22,29])ctyThings.bench(K.frameAt(at(s+6,-x,.15),heading(s)+(x<25?-PI/2:PI/2)))}
  ctyThings.kiosk(K.frameAt(at(8610,-18,.15),heading(8610)+PI/2+PI));ctyThings.kiosk(K.frameAt(at(8438,-13.2,.15),heading(8438)+PI/2+PI));ctyPut('news',8443,-12.6)});
 // the fountain: a round basin of lit water, jets, flower beds round it, a light in the paving every few steps
 K.group({from:7950,to:8740,far:520},()=>{const M=at(8522,-27,.15),P=(r,t,z)=>[M[0]+cos(t)*r,M[1]+sin(t)*r,M[2]+z],n=20,st=[.42,.39,.33];
  for(let i=0;i<n;i++){const t=i*TAU/n,u=(i+1)*TAU/n;q(P(6.9,t,.62),P(6.9,u,.62),P(6.9,u,0),P(6.9,t,0),st,70);q(P(6.3,t,.62),P(6.3,u,.62),P(6.9,u,.62),P(6.9,t,.62),st,70);K.tri(P(6.35,t,.46),P(6.35,u,.46),P(0,0,.46),[0,0],[1,0],[0,1],[1,1,1],76)}
  post(P(0,0,.3),P(0,0,1.7),.5,st,10,.35,70);post(P(0,0,1.7),P(0,0,2.1),.5,st,12,1.9,70);post(P(0,0,2.1),P(0,0,3.1),.28,st,8,.2,70);
  const J=(p,w,h,I)=>{for(const a of [.3,1.87]){const d=[cos(a)*w,sin(a)*w,0];q(add(sub(p,d),[0,0,h]),add(add(p,d),[0,0,h]),add(p,d),sub(p,d),mul([.55,.85,1],I),137)}};J(P(0,0,3),.7,4.2,1);for(let i=0;i<10;i++)J(P(4.6,i*TAU/10,.45),.4,2.1,.8);for(let i=0;i<8;i++){const a=P(1.85,i*TAU/8,2.05),b=P(2.5,i*TAU/8,.5),d=mul([-sin(i*TAU/8),cos(i*TAU/8),0],.7);q(sub(a,d),add(a,d),add(b,d),sub(b,d),[.3,.5,.6],137)}
  for(let i=0;i<5;i++)ctyLit(P(3.4,i*TAU/5,1.1),[.35,.85,1],2,11);glow(P(0,0,3),[.2,.45,.55],9,600);
  const Uf=ctyUV('leaf');for(let i=0;i<4;i++){const a=PI/4+i*PI/2+heading(8522)*-1;for(const [r,h] of [[10.6,.5],[12.2,.62]]){const w=.28;q(P(r+.8,a-w,.3),P(r+.8,a+w,.3),P(r+.8,a+w,0),P(r+.8,a-w,0),st,70);q(P(r-.8,a+w,.3),P(r-.8,a-w,.3),P(r-.8,a-w,0),P(r-.8,a+w,0),st,70);q(P(r-.8,a-w,.3),P(r-.8,a+w,.3),P(r+.8,a+w,.3),P(r+.8,a-w,.3),[.12,.17,.06],74);for(const [o,e] of [[-.45,.75],[.3,.95]])for(let j=0;j<4;j++){const x=a-w+j*w/2,y=x+w/2;q(P(r+o,x,e),P(r+o,y,e),P(r+o,y,.22),P(r+o,x,.22),[[2,.45,.6],[2,1.5,.35],[1.7,1.5,1.7]][(i+j+(r>11?1:0))%3],73,Uf)}}}});
}
// tram at its stop, with rails let into the kerb lane
function ctyTram(){
 const {q,box,post,glow,lamp,frame}=K,a=7346,b=7376,x=8.72,w=1.18,F=frame(a,x),L=b-a,U=ctyUV('tram'),N=ctyUV('nose'),c=[.05,.2,.16],z0=.35,z1=3.35;
 K.group({from:6990,to:7440,far:460},()=>{
  for(const d of [-.72,.72])q(at(7320,x+d-.04,-.005),at(7408,x+d-.04,-.005),at(7408,x+d+.04,-.005),at(7320,x+d+.04,-.005),[.35,.38,.42],71);
  for(const [v0,v1] of [[1.2,14.4],[15.6,L-1.2]]){
   for(const e of [-1,1])q(e<0?F(-w,v1,z1):F(w,v0,z1),e<0?F(-w,v0,z1):F(w,v1,z1),e<0?F(-w,v0,z0):F(w,v1,z0),e<0?F(-w,v1,z0):F(w,v0,z0),[1.3,1.25,1.15],66,U);
   q(F(-w,v1,z1),F(w,v1,z1),F(w,v0,z1),F(-w,v0,z1),[.3,.3,.28],71);box(F,-w*.75,v0+.5,z1,w*.75,v1-.5,z1+.22,[.35,.33,.28],71);box(F,-w*.9,v0+.6,.08,w*.9,v1-.6,z0,ctyIRON,71)}
  box(F,-w*.9,14.4,.4,w*.9,15.6,3.2,[.04,.045,.05],71);
  for(const [v,d] of [[1.2,-1],[L-1.2,1]]){const n=[[-w,v],[-w*.72,v+d*.85],[w*.72,v+d*.85],[w,v]];for(let i=0;i<3;i++){const p=n[i],r=n[i+1],t=d<0?[p,r]:[r,p],u0=[0,.14,.86][i],u1=[.14,.86,1][i],X=k=>mix(N[0],N[2],k);q(F(t[0][0],t[0][1],z1),F(t[1][0],t[1][1],z1),F(t[1][0],t[1][1],z0),F(t[0][0],t[0][1],z0),[1.25,1.2,1.1],66,[X(d<0?u0:u1),N[1],X(d<0?u1:u0),N[3]])}K.tri(F(-w,v,z1),F(w,v,z1),F(0,v+d*.85,z1),[0,0],[1,0],[1,1],[.3,.3,.28],71);
   for(const e of [-.7,.7]){q(F(e-.1,v+d*.88,.85),F(e+.1,v+d*.88,.85),F(e+.1,v+d*.88,.7),F(e-.1,v+d*.88,.7),d<0?[1.8,.1,.05]:[1.5,1.4,1.1],17);glow(F(e,v+d*.95,.78),d<0?[1,.1,.05]:[1,.9,.7],.8,300)}}
  for(const v of [3,9,18,26]){ctyLit(F(-w-1.2,v,1.8),[1,.78,.45],1.1,7);ctyLit(F(w+1,v,1.8),[1,.78,.45],1.1,6)}
  post(F(0,9,z1+.2),F(0,10.4,4.8),.04,ctyIRON,4);post(F(0,10.4,4.8),F(0,9.4,5.6),.04,ctyIRON,4);post(F(-.8,9.4,5.6),F(.8,9.4,5.6),.04,ctyIRON,4)});
 K.group({from:7200,to:7420,far:230},()=>{ctyPut('shelter',7384,12,1);ctyPut('shelter',7340,12,2)})
}
// lamps, signals, wires, trees, parked cars, steam, strings of lights
function ctyStreetLife(){
 const zone=s=>s<7037?0:s<7737?1:s<8350?2:s<8700?3:4,bent=s=>s>6996&&s<7080||s>7696&&s<7780,inSq=s=>s>8392&&s<8648;
 const NAME={6880:'n3',7180:'n4',7310:'n5',7440:'n3',7570:'n4',7890:'n5',8010:'n2',8130:'n5',8250:'n4',8745:'n2',9030:'n3',9160:'n4'};
 for(const c of CROSS)K.group({from:c-620,to:c+30,far:520},()=>ctySignals(c,NAME[c]));
 // lamps: in pairs on Meridian Street (they carry the tram wires), staggered elsewhere
 for(let a=6690;a<9400;a+=120)K.group({from:a-640,to:a+150,far:560},()=>{for(let s=a;s<a+120;s+=30){const z=zone(s),pair=z===1;for(const e of [-1,1]){let t=s+(pair?0:e>0?15:0);if(ctyNearCross(t,13))t+=t%120<60?12:-12;if(ctyNearCross(t,12)||t>=a+132)continue;if(t>8874&&t<8946)continue;if(inSq(t)&&e<0&&round(t/30)%2)continue;ctyLamp(t,e,{c:t>7184&&t<7304||t>8018&&t<8124?[.72,.88,1]:z===2?[1,.72,.4]:SODl,x:e>0&&t>7332&&t<7396?10.75:9.65})}
   if(pair&&!bent(s)&&!ctyNearCross(s,12)){const y=6.9,k=5.9;ctyWire(at(s,-9.6,y),at(s,-1.72,k),.12);ctyWire(at(s,-1.72,k),at(s,1.72,k),.05);ctyWire(at(s,1.72,k),at(s,9.6,y),.12)}}});
 for(let s=7088;s<7690;s+=30)K.group({from:s-330,to:s+40,far:300,flat:1},()=>{for(const x of [-1.72,1.72])ctyWire(at(s,x,5.9),at(min(s+30,7690),x,5.9),.12,.016)});
 // what stands on the pavement
 const near={far:230};let i=0;
 for(let a=6700;a<9320;a+=56)K.group({from:a-250,to:a+85,far:235},()=>{for(let s=a;s<a+56;s+=7){i++;for(const e of [-1,1]){const r=hsh(i,e+400),r2=hsh(i,e+410),x=e*10.0,z=zone(s);if(ctyNearCross(s,15)||bent(s)||e>0&&s>7324&&s<7400||s>8866&&s<8946)continue;if((s-6690)%30<3||(s-6690)%30>27)continue;
   if(inSq(s)&&e<0){if(r<.25)ctyPut('bench',s,-10.9);continue}
   if(z===2&&r<.36){const p=at(s,e*10.2,.1);K.box(K.frameAt(p,heading(s)),-.9,-.9,.0,.9,.9,.5,[.3,.28,.25],70);ctyPalm(add(p,[0,0,.4]),9+3*r2);ctyLit(add(p,[0,0,2.4]),[1,.75,.42],1.3,9);K.q(add(p,[-.2,-.8,.56]),add(p,[.2,-.8,.56]),add(p,[.2,-.6,.56]),add(p,[-.2,-.6,.56]),[1.5,1.2,.7],7)}
   else if(z===4&&r<.3||z===0&&r<.16||z===3&&r<.35)ctyTree(at(s,e*10.4,.12),6.6+2*r2,2.5,{h:heading(s),lights:z===4&&s<8880});
   else if(r<.46)ctyPut('meter',s,e*9.75);else if(r<.52)ctyPut('hydrant',s,e*9.9);else if(r<.58)ctyPut('mail',s,e*10.1);else if(r<.65)ctyPut('news',s,e*10.15);else if(r<.73)ctyPut('bin',s,e*10.1);else if(r<.78)ctyPut('planter',s,e*10.3);else if(r<.80&&z>0)ctyPut('shelter',s,e*11.1,i%3);else if(r<.82)ctyPut('kiosk',s,e*11.2);else if(z===1||z===4)ctyPut('meter',s,e*9.75)}}});
 // corners kept clear by bollards and planters, the wide pavements at both bends
 const c1=ctyLine(6900)(7058.9,-ctyX),c2=ctyLine(7300)(7758.9,ctyX);
 K.group({from:6400,to:7160,far:520},()=>{ctyApron(-1,6984,7090,c1)});
 K.group({from:6780,to:7110,far:240},()=>{for(let s=6992;s<7086;s+=3.4)for(const e of [-1])K.post(at(s,e*9.8,.1),at(s,e*9.8,1.05),.08,ctyDARK,7,.07);for(const s of [7018,7034,7052])ctyPut('planter',s,-14.6);for(const [s,x] of [[7006,-16.4],[7064,-16.4]]){const p=at(s,x,.1);ctyPalm(p,10.5);ctyLit(add(p,[0,0,2]),[1,.7,.4],1.5,9)}});
 K.group({from:6700,to:7140,far:560},()=>{for(const s of [7012,7030,7048,7064])ctyLamp(s,-1,{I:.5});for(const s of [7004,7040,7074])ctyLamp(s,1,{I:.6})});
 K.group({from:7140,to:7850,far:560},()=>{for(const s of [7710,7728,7746,7764])ctyLamp(s,1,{I:.5});for(const s of [7704,7740,7772])ctyLamp(s,-1,{I:.7})});
 K.group({from:7480,to:7810,far:240},()=>{for(let s=7698;s<7780;s+=3.4)if(abs(s-7737)>8)K.post(at(s,9.8,.1),at(s,9.8,1.05),.08,ctyBRASS,7,.07);for(const s of [7712,7722,7752,7762]){const p=at(s,13.2,.1);ctyPalm(p,10+hsh(s,1)*2);ctyLit(add(p,[0,0,2]),[1,.75,.42],1.4,9)}});
 // parked cars in loose groups, never near a crossing, a bend, the tram, or Altair's kerb
 const mesh=['sedan','suv','towncar','sedan'],paint=['black','silver',[.02,.035,.08],[.12,.012,.02],'white','grey',[.015,.05,.035],[.2,.18,.15],[.05,.07,.085],'black'];let n=0;
 for(let s=6706;s<9300;s+=6.6)for(const e of [-1,1]){if(ctyNearCross(s,17)||s>6978&&s<7100||s>7680&&s<7796||e>0&&s>7316&&s<7412||s>8862&&s<8984||s>8752&&s<8790)continue;if(vn(s*.027+e*31,7)<.5||hsh(s,e+500)<.45)continue;n++;PARKED.push({mesh:mesh[floor(hsh(s,e+510)*4)],paint:paint[floor(hsh(s,e+520)*10)],s,x:e*8.06,turn:e<0?PI:0})}
 for(const [x,d] of [[12.4,0]])PARKED.push({mesh:'towncar',paint:'black',s:7752,x:8.06,turn:0});
 // Altair's kerbs: the same cars as in ../../altair-street/street.js (car(...) under PX, and Aria's red car at 12.3 as ../../altair-one/adapt.py puts it), at y = s - ctyS0.
 // Change one, change the other, and Aries' start in ../aries/landmarks.js (ALTAIR_KERB there). Her car keeps its own red (paint 0); the 911's place at 21.5 and the Ducati's at 17.05 are left for them.
 for(const [e,y,mesh,paint] of [[1,4.9,'suv',[.03,.07,.05]],[1,12.3,'aria',0],[1,31.6,'towncar',[.012,.012,.016]],[1,38.9,'suv',[.2,.21,.23]],[1,45.4,'sedan',[.02,.035,.1]],[1,55.6,'e911',[.25,.26,.3]],[1,84,'sedan',[.2,.2,.22]],[1,97,'towncar',[.02,.02,.03]],[1,-4,'suv',[.02,.02,.03]],
  [-1,8.4,'sedan',[.018,.018,.022]],[-1,15,'suv',[.3,.3,.32]],[-1,33.6,'towncar',[.22,.2,.17]],[-1,40.6,'sedan',[.16,.02,.03]],[-1,47.2,'suv',[.015,.016,.02]],[-1,56.2,'e911',[.02,.02,.026]],[-1,92,'suv',[.05,.05,.06]],[-1,-8,'sedan',[.25,.25,.27]]])
  PARKED.push({mesh,paint,s:ctyS0+y,x:e*8.06,turn:e<0?PI:0,keep:1});
 CTY.parked=n;
 // steam from the grates
 for(const [s,x,h,w,c] of [[6742,7.9,5.5,3,[.2,.13,.08]],[6868,-6.2,6,3.2,[.15,.15,.12]],[6960,8,5,2.8,[.2,.12,.08]],[7040,-11.5,7,3.6,[.24,.14,.08]],[7172,7.6,6,3,[.2,.1,.14]],[7262,-8,5.5,3,[.2,.12,.12]],[7422,-7.6,6,3.2,[.12,.15,.2]],[7556,7.8,6,3,[.2,.13,.08]],[7640,-8,5,2.8,[.2,.1,.12]],[7770,-9,6,3,[.18,.14,.1]],[7876,7.4,6.5,3.2,[.14,.16,.16]],[7960,-8,5.5,3,[.17,.14,.1]],[8110,8,6,3,[.15,.15,.16]],[8238,-7.6,6,3,[.18,.14,.1]],[8330,8,5.5,3,[.18,.14,.1]],[8730,-7.8,6,3,[.2,.14,.08]],[8850,-8,5,2.6,[.14,.12,.14]],[9010,7.6,6,3,[.16,.13,.1]]])
  K.group({from:s-300,to:s+25,far:280},()=>{const p=at(s,x,.1);ctySteam(p,h,w,mul(c,1.15));K.box(K.frameAt(p,heading(s)),-.5,-.9,-.08,.5,.9,-.02+.04*(abs(x)>9),[.05,.05,.055],71)});
 // red lanterns over the restaurant block, pink and blue bulbs over the arcades
 K.group({from:7040,to:7570,far:420},()=>{for(let s=7458;s<7556;s+=12){const A=at(s,-13.2,9.4),B=at(s,13.2,9.4);ctyWire(A,B,1.3,.02,6);for(let j=1;j<8;j++){const t=j/8,p=lerp(A,B,t);p[2]-=1.3*4*t*(1-t)+.12;K.post(add(p,[0,0,-.1]),add(p,[0,0,-.36]),.16,[1.5,.2,.07],7,.33,7);K.post(add(p,[0,0,-.36]),add(p,[0,0,-.62]),.33,[1.4,.16,.05],7,.16,7);if(j%2)K.glow(add(p,[0,0,-.36]),[1,.2,.08],1.5,360)}ctyLit(at(s,0,7),[1,.22,.1],1.7,17)}});
 K.group({from:6900,to:7330,far:420},()=>{for(let s=7200;s<7296;s+=16)ctyString(at(s,-13.2,10.4),at(s+8,13.2,10.4),22,1.5,s%32?[1,.25,.7]:[.3,.65,1],.8)});
 // big neon pictures high over the pavement
 for(const [s,e,n,z,w] of [[7110,1,'i2',13,4.2],[7216,-1,'i1',14,5],[7284,1,'i0',14.5,5],[7400,-1,'i3',13,4.4],[7536,1,'i2',14,4.6],[7650,-1,'i0',13.5,4.6],[6836,1,'i0',11.5,3.8],[8800,-1,'i1',13,4.6],[8960,1,'i3',12.5,4]]){const F=K.frameAt(at(s,e*ctyX),heading(s)+e*PI/2),C=[[.4,.8,1],[.4,1,.6],[1,.75,.35],[1,.35,.5]][+n[1]];K.group({from:s-520,to:s+25,far:500},()=>{ctyNeon(F,n,0,z,w,w*1.5,.4,-e,s%3===0,1.35);ctyLit(F(0,-2.6,z-2),C,2.2,17);K.glow(F(0,-2,z),mul(C,.6),w*1.5,520)})}
 // the finish: strings of warm bulbs and coloured lanterns from side to side
 K.group({from:8300,to:8990,far:460},()=>{
  for(let s=8764;s<=8800;s+=6){const z=8.6+.8*(s%4);ctyString(at(s,-13.2,z+1.6),at(s+(s%12?4:-4),13.2,z+1.2),34,1.9,[1,.72,.38],.62)}
  for(let s=8764;s<8800;s+=12)for(const e of [-1,1])ctyString(at(s,e*13.2,10),at(s+12,-e*13.2,9.6),34,1.7,[1,.1,.3],.62);
  for(let k=0;k<3;k++)ctyString(at(8769.5+k*.5,-13.2,9.2-k*.5),at(8769.5+k*.5,13.2,9.2-k*.5),52,1.5+.2*k,[1,.8,.5],.7);
  for(let j=-5;j<=5;j++){const p=at(8770,j*2.2,7.4-.0+.045*j*j);K.post(p,add(p,[0,0,.62]),.28,j%2?[1.5,.5,.2]:[1.4,1.0,.5],8,.28,7);K.glow(add(p,[0,0,.3]),j%2?[1,.4,.15]:[1,.75,.4],1.5,460)}
  for(const s of [8766,8778,8792])for(const x of [-7,0,7])ctyLit(at(s,x,7.2),[1,.68,.34],1.2,14)});
}
// ===== 8 the low quarter round the foot of the bridge: ferry car park, bus depot, rail yard, container cranes, loading docks, petrol station =====
// Ground, roofs and walls are single quads here; the shader lays lamp pools, rails, bays and dock doors on them. All on the compass, uv = world metres.
const ctyGd=(x0,y0,x1,y1,al,tone,ty,z=0)=>K.q([x0,y1,cityZ+z],[x1,y1,cityZ+z],[x1,y0,cityZ+z],[x0,y0,cityZ+z],[al,tone,ty],82,[x0,y1,x1,y0]);
// block on the ground: kinds for the south, east, north and west walls, then the roof (0 = leave out)
function ctyBlk(x0,y0,x1,y1,z0,z1,c,kw,kr=0,cr=c){
 const p=(x,y,z)=>[x,y,cityZ+z],h=z1-z0,k=typeof kw==='number'?[kw,kw,kw,kw]:kw,W=(a,b,u0,u1,kk,s)=>{if(!kk)return;const pl=kk<0;K.q(p(...a,z1),p(...b,z1),p(...b,z0),p(...a,z0),mul(c,s),abs(kk),[u0,h+(pl?100:0),u1,pl?100:0])};
 W([x0,y0],[x1,y0],x0,x1,k[0],1);W([x1,y0],[x1,y1],y0,y1,k[1],.85);W([x1,y1],[x0,y1],x1,x0,k[2],1);W([x0,y1],[x0,y0],y1,y0,k[3],.85);
 if(kr)K.q(p(x0,y1,z1),p(x1,y1,z1),p(x1,y0,z1),p(x0,y0,z1),cr,kr,[x0,y1,x1,y0])}
// three layers: skirt, lit window band, cant rail, roof. Trains and buses along x or y
function ctyCoach(x0,y0,x1,y1,z,c,win,h=2.7){const a=z+h*.36,b=z+h*.76;ctyBlk(x0,y0,x1,y1,z,a,c,71);ctyBlk(x0,y0,x1,y1,a,b,win,89);ctyBlk(x0,y0,x1,y1,b,z+h,mul(c,1.3),71,71,[.3,.31,.32])}
function ctyToy(x,y,h,c,on=0){const F=K.frameAt([x,y,cityZ],h);K.box(F,-.9,-2.2,.28,.9,2.2,.92,c,71);K.box(F,-.78,-1.5,.92,.78,.9,1.42,[.05,.06,.08],81);if(on){for(const u of [-.6,.6]){K.glow(F(u,-2.3,.75),[1,.12,.06],.8,900);K.glow(F(u,2.3,.7),[1,.92,.78],1.1,900)}}}
const ctyPAINT=[[.4,.42,.45],[.05,.055,.07],[.3,.04,.04],[.06,.1,.24],[.55,.55,.53],[.1,.2,.16],[.3,.26,.18],[.04,.04,.045]];
// lamps stand where the shader puts the pools: every 30 m, at 15 + 30 i
function ctyGrid(x0,y0,x1,y1,tone,h=9){const c=tone?[.85,.93,1]:SODl;for(let x=Math.ceil((x0-15)/30)*30+15;x<x1;x+=30)for(let y=Math.ceil((y0-15)/30)*30+15;y<y1;y+=30){K.post([x,y,cityZ],[x,y,cityZ+h],.13,[.16,.17,.18],3,.07);K.post([x,y,cityZ+h+.15],[x,y,cityZ+h-.2],.5,mul(c,1.7),4,.5,7);K.glow([x,y,cityZ+h],c,3,1500)}}
function ctyMast(x,y,h=24){const c=[.9,.96,1.05];K.post([x,y,cityZ],[x,y,cityZ+h],.4,[.3,.31,.33],4,.2);for(const a of [.4,1.97]){const d=[cos(a)*1.7,sin(a)*1.7,0],p=[x,y,cityZ+h];K.q(add(sub(p,d),[0,0,.8]),add(add(p,d),[0,0,.8]),add(p,d),sub(p,d),mul(c,1.8),7,[.2,.2,.8,.8])}K.glow([x,y,cityZ+h+.4],c,6.5,3200)}
function ctyTruck(x,y,d,c,cab){const s=d<0?-1:1,a=(v,w)=>s>0?[y+v,y+w]:[y-w,y-v],[t0,t1]=a(0,12),[c0,c1]=a(12.6,15);ctyBlk(x-1.25,t0,x+1.25,t1,1.1,4,c,71,71);ctyBlk(x-1.15,t0+.6,x+1.15,t1,.35,1.1,[.04,.04,.045],71);ctyBlk(x-1.2,c0,x+1.2,c1,.4,3.1,cab,71,71)}
// sign on a roof: cells y0 and y1 lie on their side in the atlas
function ctyYSign(x,y,z,h,n,w,c){const F=K.frameAt([x,y,cityZ+z],h),H=w*64/416,[a,b,d,e]=ctyUV(n),I=1.5;K.q4(F(-w/2,0,1+H),F(w/2,0,1+H),F(w/2,0,1),F(-w/2,0,1),[d,b],[d,e],[a,e],[a,b],[I,I,I],130);const m=round(w/5);for(let i=0;i<=m;i++){const u=-w/2+w*i/m;K.post(F(u,.3,0),F(u,.3,1+H),.07,ctyIRON,3);K.post(F(u,.3,H*.8),F(u,2.2,0),.05,ctyIRON,3)}for(const u of [-.3,0,.3])K.glow(F(u*w,-.5,1+H/2),mul(c,.4),H*2.6,1800)}
// gantry crane over the container rows: x = its middle, rails at y0 and y1
function ctyCrane(x,y0,y1,c){const h=21,P=(a,b,z)=>[x+a,b,cityZ+z],d=mul(c,.8);
 for(const a of [-5,5]){for(const y of [y0,y1])K.post(P(a,y,0),P(a*.8,y,h),.6,c,4,.5,71);K.box(K.frameAt(P(a*.8,y0-13,h),0),-.7,0,0,.7,y1-y0+22,1.9,c,71);for(let y=y0-12;y<y1+8;y+=6.5)K.glow(P(a*.8,y,h-.3),[.95,.97,1],2.2,2400)}
 for(const y of [y0,y1]){K.post(P(-5,y,5),P(5,y,5),.4,d,4,.4,71);K.post(P(-4.8,y,5),P(4,y,h),.22,d,3,.22,71)}
 for(const y of [y0-12.5,y0,y1,y1+8])K.box(K.frameAt(P(-4,y-.4,h+.3),0),0,0,0,8,.8,1,d,71);
 const t=mix(y0,y1,.35);K.box(K.frameAt(P(-3.4,t,h-1.6),0),0,0,0,6.8,4,1.6,[.5,.42,.1],71);K.box(K.frameAt(P(2,t+4.4,h-4),0),0,0,0,2.2,2.6,2.4,[1,.85,.55],7,[.2,.2,.8,.8]);
 for(const a of [-1.2,1.2])K.post(P(a,t+2,h-1.6),P(a,t+2,10.6),.05,ctyIRON,3);ctyBlk(x-6.1,t+.8,x+6.1,t+3.2,8,10.6,[.5,.5,.5],86,86);
 for(const a of [-4,4])ctyBeacon(P(a,y1+8,0),h+4,1.8);K.post(P(0,mix(y0,y1,.5),h),P(0,mix(y0,y1,.5),h+7),.16,d,3,.08,71);
 for(const y of [y0+3,y1-3])for(const a of [-6,6])ctyLit(P(a*1.2,y,h*.7),[1,.95,.85],2.4,20)}
// shed with docks on one side (0 south, 2 north): doors, sconces and cladding come from the shader
function ctyDepot(x0,y0,x1,y1,h,c,side,o={}){const k=[-88,-88,-88,-88];k[side]=88;if(o.win)k[side?0:2]=63;ctyBlk(x0,y0,x1,y1,0,h,c,k,83,o.roof||[.16,.17,.19]);
 for(const [a,b,d] of [[.2,.4,3],[.55,.6,4],[.84,.45,3]]){const x=mix(x0,x1,a),y=mix(y0,y1,b);ctyBlk(x-d,y-2,x+d,y+2,h,h+2.3,[.2,.21,.23],71,71)}
 const y=side?y1:y0,e=side?1:-1;ctyBlk(x0,min(y,y+e*2.2),x1,max(y,y+e*2.2),h*.55,h*.55+.25,[.2,.2,.2],71,71)}
function ctyYards(){
 const takes=[[250,4958,508,5036],[250,5036,512,5190],[240,5190,560,5276],[560,4940,676,5071],[640,5071,1240,5090],[676,4954,1240,5071],[574,5146,674,5302]];
 for(const [a,b,c,d] of takes)ctyTake([[a,b],[c,b],[c,d],[a,d]]);
 const pk=(x,y,i)=>ctyPAINT[floor(hsh(x+i,y)*8)];
 // what the bridge sees: ground, roofs, walls, stacks, cranes
 K.group({from:4640,to:6780,far:2400},()=>{
  ctyGd(250,4958,380,5036,.17,0,1);ctyGd(380,4958,508,5036,.17,0,1);K.put();
  for(const [a,b] of [[250,380],[380,512],[562,700],[700,880],[880,1060],[1060,1240]]){ctyGd(a,5036,b,5071,.2,.35,2);K.put()}ctyGd(512,5036,562,5071,.12,.35,2,-.05);
  ctyGd(250,5071,380,5192,.16,1,4);ctyGd(380,5071,512,5192,.16,1,4);K.put();ctyGd(240,5192,400,5208,.15,0,3);ctyGd(400,5192,560,5208,.15,0,3);ctyGd(240,5208,400,5240,.19,0,0);ctyGd(400,5208,560,5240,.19,0,0);K.put();
  ctyGd(560,4940,676,5036,.17,0,1);ctyGd(640,5071,840,5090,.15,0,3);K.put();ctyGd(840,5071,1040,5090,.15,0,3);ctyGd(1040,5071,1240,5090,.15,0,3);K.put();
  for(const a of [676,817,958,1099]){ctyGd(a,4954,a+141,5036,.18,.8,0);K.put()}
  ctyGd(574,5146,674,5302,.17,0,1);K.put();
  // sheds
  ctyDepot(245,5240,385,5274,11,[.3,.2,.15],0);ctyDepot(396,5240,540,5274,13,[.2,.25,.28],0);K.put();
  ctyDepot(700,4956,850,4988,10,[.24,.27,.3],2,{win:1});ctyDepot(862,4956,1010,4988,12,[.32,.22,.16],2,{win:1});K.put();ctyDepot(1022,4956,1180,4988,10,[.2,.24,.22],2,{win:1});K.put();
  // bus depot hall, open towards the yard
  ctyDepot(262,5150,340,5186,9,[.22,.26,.3],0);ctyBlk(352,5160,486,5184,5.6,6.4,[.3,.32,.34],71,83,[.2,.21,.23]);K.q([352,5184,cityZ+5.55],[486,5184,cityZ+5.55],[486,5160,cityZ+5.55],[352,5160,cityZ+5.55],[.75,.9,1],7,[.3,.3,.7,.7]);K.q([352,5159.9,cityZ+6.3],[486,5159.9,cityZ+6.3],[486,5159.9,cityZ+5.75],[352,5159.9,cityZ+5.75],[.35,.75,1.4],7,[.2,.3,.8,.7]);for(let x=356;x<486;x+=18)for(const y of [5161,5183])K.post([x,y,cityZ],[x,y,cityZ+5.6],.2,[.4,.42,.45],4);K.put();
  // container rows
  for(let r=0;r<3;r++)for(let i=0;i<9;i++){const x=700+i*58+8*hsh(i,r),n=1+floor(hsh(i,r+20)*(r===2?2.6:3.9)),y=5004+r*9;if(hsh(i,r+40)<.12)continue;ctyBlk(x,y,x+36.6+12.2*floor(hsh(r,i)*2),y+2.5*(r===1?3:2),0,2.6*n,[.5,.5,.5],86,86);if(hsh(i,r+60)<.6)ctyBlk(x+12.2,y,x+24.4,y+2.5,2.6*n,2.6*(n+1),[.5,.5,.5],86,86);if(i%4===3)K.put()}
  K.put();ctyCrane(838,5001,5034,[.5,.13,.04]);ctyCrane(1082,5001,5034,[.5,.13,.04]);K.put();ctyCrane(966,5001,5034,[.06,.2,.42]);K.put();
  for(const [x,y] of [[300,4990],[440,4990],[300,5078],[500,5078],[430,5140],[618,4990],[690,5074],[760,4996],[905,5074],[1010,4996],[1130,5074],[592,5232],[660,5290],[250,5214],[470,5214]])ctyMast(x,y,22+4*hsh(x,y));K.put();
  // trains
  const G=[.28,.3,.33],Y=[1.25,.95,.55];ctyCoach(706,5056,882,5059,1,[.06,.2,.17],Y,2.9);ctyCoach(296,5061,450,5064,1,[.5,.5,.5],[1,.95,.75],2.9);K.put();ctyCoach(905,5046,1103,5049,1,G,[.1,.12,.17],2.9);ctyCoach(570,5051,680,5054,1,[.32,.08,.05],Y,2.9);K.put();
  ctyBlk(590,5041,786,5043.5,1.1,3.7,[.5,.5,.5],86,86);ctyBlk(930,5061,1150,5063.5,1.1,3.7,[.5,.5,.5],86,86);ctyBlk(300,5041,470,5043.5,1.1,3.7,[.5,.5,.5],86,86);
  ctyYSign(468,5242,13,0,'y0',42,[1,.7,.3]);ctyYSign(420,5162,6.4,0,'y1',46,[.4,.75,1]);ctyRoofSign([935,4984],12,PI*.75,'r2',34,1.4);ctyPic((u,v,z)=>[770-u,4988.1-v,cityZ+z],'b24',0,8.4,20,2.5,-.2,[1.2,1.2,1.2])});
 // what only the ramp sees: lamp posts, buses, lorries, cars
 K.group({from:6120,to:6760,far:900},()=>{
  ctyGrid(250,4958,508,5030,0);ctyGrid(250,5080,345,5148,1);ctyGrid(345,5080,512,5150,1);K.put();ctyGrid(240,5192,560,5235,0);ctyGrid(566,4944,676,5030,0);ctyGrid(640,5071,1240,5090,0);K.put();ctyGrid(580,5150,674,5300,0);ctyGrid(686,4990,1240,5003,1);K.put();
  for(let i=0;i<13;i++)if(hsh(i,7)<.85)ctyCoach(358+i*9.6,5163,360.6+i*9.6,5175,.4,i%3?[.5,.5,.47]:[.05,.22,.35],i%4?[.14,.16,.2]:[1.2,1.05,.75]);K.put();
  for(let i=0;i<11;i++)if(hsh(i,8)<.7)ctyCoach(268+i*10.5,5100,270.6+i*10.5,5112,.4,i%2?[.5,.5,.47]:[.05,.22,.35],[.14,.16,.2]);for(const [x,y] of [[300,5199],[455,5201.5]])ctyCoach(x,y-1.3,x+12,y+1.3,.4,[.5,.5,.47],[1.3,1.1,.75]);K.put();
  for(let i=0;i<22;i++){const x=254+i*13.2;if(x>385&&x<398||hsh(i,9)<.35)continue;ctyTruck(x,5238.6,-1,i%3?[.5,.5,.5]:[.12,.2,.34],pk(i,3,1))}K.put();for(let i=0;i<33;i++){const x=710+i*14.4;if(x>846&&x<868||x>1006&&x<1028||x>1176||hsh(i,10)<.5)continue;ctyTruck(x,4989.5,1,i%4?[.5,.5,.5]:[.4,.2,.06],pk(i,4,1))}K.put();
  let n=0;const park=(x0,y0,x1,y1,f)=>{for(let y=y0;y<y1;y+=18)for(const d of [2.6,15.4])for(let x=Math.ceil(x0/2.7)*2.7+1.35;x<x1;x+=2.7)if(hsh(x,y+d)<f&&vn(x*.06,y*.1)>.42){ctyToy(x,y+d,d>9?0:PI,pk(x,y+d,2));if(++n%24===0)K.put()}};
  park(255,4968,505,5028,.32);park(566,4950,672,5030,.3);park(580,5148,632,5300,.36);K.put();
  for(let i=0;i<15;i++){const x=650+i*39+20*hsh(i,11),e=i%2;ctyToy(x,e?5076.5:5083.5,e?PI/2:-PI/2,pk(x,1,3),1)}for(let i=0;i<8;i++){const x=250+i*38+20*hsh(i,12),e=i%2;ctyToy(x,e?5196:5204,e?PI/2:-PI/2,pk(x,1,4),1)}});
 // petrol station, left of the ramp
 K.group({from:6120,to:6760,far:900},()=>{const W=[1.15,1.25,1.3],p=(x,y,z)=>[x,y,cityZ+z];
  ctyGd(636,5216,672,5262,.42,1,5,.03);ctyBlk(640,5222,668,5236,5.3,6.3,W,7,71,[.3,.32,.34]);for(const [y,e] of [[5221.9,1],[5236.1,-1]])K.q(p(e>0?640:668,y,5.75),p(e>0?668:640,y,5.75),p(e>0?668:640,y,5.4),p(e>0?640:668,y,5.4),[1.5,.3,.08],7,[.3,.3,.7,.7]);K.q(p(640,5236,5.28),p(668,5236,5.28),p(668,5222,5.28),p(640,5222,5.28),[1.3,1.35,1.4],7,[.4,.4,.6,.6]);
  for(const x of [646,654,662]){for(const y of [5225,5233])K.post(p(x,y,0),p(x,y,5.3),.2,[.6,.62,.65],4,.2,71);ctyBlk(x-.5,5226.5,x+.5,5231.5,0,1.7,[.6,.12,.05],71,71)}
  ctyBlk(642,5248,668,5259,0,4.6,[.5,.5,.5],71,78);ctyGlass(p(643,5247.8,3.4),p(667,5247.8,3.4),p(667,5247.8,.4),p(643,5247.8,.4),[24,3,5.62],[0,3,24,0]);
  K.post(p(634,5214,0),p(634,5214,17),.28,[.5,.5,.52],4,.28,71);K.box(K.frameAt(p(634,5213.6,12.4),-.5),-2.6,-.3,0,2.6,.3,5.4,[1.35,.28,.08],7,[.1,.1,.9,.9]);ctyPic(K.frameAt(p(634,5213.6,12.4),-.5),'t5',0,3.9,4.6,1.7,-.36,[1.6,1.6,1.6],130);
  K.glow(p(654,5221,5.6),[.8,.9,1],9,1500);K.glow(p(634,5213,15),[1,.4,.15],7,1500);ctyLit(p(654,5229,4.8),[.95,1,1.05],3,24);ctyToy(650,5228.5,0,[.5,.5,.5]);ctyToy(658.4,5229.5,0,[.3,.04,.04],1)});
}
// whatever ground is still open round the foot of the ramp: loose rows of parked cars and a few high masts
function ctyVerge(){const ok=(x,y,r,d)=>ctyRoad(x,y)>d&&ctyNS<6690&&ctyFree(ctyRect([x-r,y-r],0,2*r,2*r));let n=0;
 K.group({from:6120,to:6740,far:420},()=>{for(let y=5098;y<5400;y+=12)for(let x=676;x<1060;x+=2.8){const a=floor(y/12);if(vn(x*.05,y*.07)<.5||hsh(x,y)<.3||n>130||!ok(x,y,2.6,13))continue;ctyToy(x,y,a%2?0:PI,ctyPAINT[floor(hsh(x,y+1)*8)]);if(++n%20===0)K.put()}});
 K.group({from:6120,to:6740,far:1200},()=>{for(const [x,y] of [[668,5160],[690,5222],[735,5108],[742,5232],[800,5140],[845,5185],[880,5122],[930,5160],[1000,5130],[715,5300],[900,5210]])if(ok(x,y,.6,12))ctyMast(x,y,16)})}
// ===== 9 the last blocks: the same street as ../../altair-street, house for house. There y runs up the street; here s = 8878.5 + y, and the houses stand at 13.5 instead of 10.5 =====
// Frames at the two building lines: u to the right as you face the house (right side u = -y, left side u = y), v into the house, z from the pavement
const ctyS0=8878.5,ctySide2=e=>{const p=at(ctyS0,e*13.5);return K.frameAt([p[0],p[1],cityZ],heading(ctyS0)+e*PI/2)};
const ctyFace=(F,u0,u1,z0,z1,v,c,k=74,uv=[.3,.3,.7,.7])=>K.q(F(u0,v,z1),F(u1,v,z1),F(u1,v,z0),F(u0,v,z0),c,k,uv);
const ctyFlat=(F,u0,u1,v0,v1,z,c,k=74,uv=[.3,.3,.7,.7])=>K.q(F(u0,v1,z),F(u1,v1,z),F(u1,v0,z),F(u0,v0,z),c,k,uv);
// wall with openings [u0,u1,z0,z1] left out, and their reveals, d deep
function ctyPierce(F,u0,u1,z0,z1,hs,c,k,d=.3){
 const A=[...new Set([u0,u1,...hs.flatMap(h=>[h[0],h[1]])])].sort((a,b)=>a-b);
 for(let i=0;i<A.length-1;i++){const a=A[i],b=A[i+1],h=hs.find(h=>h[0]<=a+.01&&h[1]>=b-.01);for(const [p,q] of h?[[z0,h[2]],[h[3],z1]]:[[z0,z1]])if(q-p>.02)K.q(F(a,0,q),F(b,0,q),F(b,0,p),F(a,0,p),c,k,[a,q,b,p])}
 for(const [a,b,p,q] of hs){K.q(F(a,0,q),F(a,d,q),F(a,d,p),F(a,0,p),mul(c,.8),k,[0,q,d,p]);K.q(F(b,d,q),F(b,0,q),F(b,0,p),F(b,d,p),mul(c,.8),k,[0,q,d,p]);K.q(F(a,0,q),F(b,0,q),F(b,d,q),F(a,d,q),mul(c,.6),k,[a,0,b,d]);K.q(F(a,d,p),F(b,d,p),F(b,0,p),F(a,0,p),c,k,[a,0,b,d])}}
// ----- people: whoever of the cast is out at midnight, standing where they would be seen (FOLK in world.js draws them) -----
// F: a frame whose front (-v) is where they look. o: who, dress (a woman), talk
let ctyN=0;
function ctyMan(F,o={}){const p=F(0,0,0),v=sub(F(0,1,0),p),i=ctyN++;FOLK.push({who:o.who||(o.dress?'w'+(1+floor(hsh(i,607)*5)):'m'+(1+floor(hsh(i,608)*7))),p,h:atan2(-v[0],-v[1]),clip:o.talk?'talk':'stand',ph:hsh(i,609)})}
// anyone at a place on the pavement; face = compass offset from the road's direction
function ctyWho(s,x,face,i,talk){ctyMan(K.frameAt(at(s,x,.15),heading(s)+face),{dress:hsh(i,602)<.42,talk})}
function ctyPeople(){let n=0;
 // [from, to, side, how many]: the theatre queue, Meridian Street, the hotel, the square, then more and more toward the club
 for(const [a,b,e,m] of [[7012,7052,-1,9],[7196,7296,-1,5],[7200,7298,1,5],[7336,7352,1,3],[7456,7554,-1,5],[7456,7554,1,4],[7728,7746,1,3],[7910,7990,1,3],[8030,8110,-1,3],[8410,8500,-1,5],[8540,8640,-1,5],[8660,8730,1,5],[8762,8812,1,8],[8762,8812,-1,7],[8814,8872,1,9],[8814,8872,-1,6]])
  for(let i=0;i<m;i++){const j=n++,pr=j%3,s=mix(a,b,(i+.5-.3*(pr===1))/m)+(pr===1?-.4:0),x=e*(11.2+1.6*hsh(j,610)),t=hsh(j,611);ctyWho(s,x,pr===2?(e>0?-PI/2:PI/2)+t-.5:pr===0?PI+.15:t<.5?.1:PI+.1,j,pr===0&&t<.6);if(pr===0)ctyWho(s+.75,x+e*.12,.15,j+300,t>=.6)}}
// conical tree in a box
const ctyCone=(F,u,v)=>{K.box(F,u-.34,v-.34,.15,u+.34,v+.34,.88,[.025,.027,.034],71);K.post(F(u,v,.95),F(u,v,2.45),.38,[.03,.075,.045],8,.02,74)};
const ctyAZUR=[.22,.5,2.1],ctyDEEP=[.16,.32,1];
function ctyAltair(){
 ctyAt=at;const {q,box,post,glow}=K,R=ctySide2(1),L=ctySide2(-1),lot=(e,y0,y1,D=24)=>{const P=ctyLotP(e,ctyS0+y0,ctyS0+y1,ctyX,D);ctyTake(P);return P};
 const blk=[.02,.021,.025],gun=[.035,.037,.044],brz=[.12,.085,.055],WH=[1,.86,.66],CO=[.66,.8,1],sto=[.36,.33,.28],Z0=.15;
 // --- ORIEL & VANE, y 2 to 14.5 ---
 const ov=ctyMake({P:lot(1,2,14.5),c:[.3,.275,.235],tr:[.36,.335,.29],st:60,fl:4,seed:3,zb:4.7,base:'bank',crown:'flat',tiers:[[3,0]]});
 ov.mid(()=>{const F=R,c=ov.tr;ctyPierce(F,-14.5,-2,0,4.7,[[-9.9,-3.5,.75,3.35],[-12.5,-10.9,.15,2.75]],c,70,.3);
  ctyPic(F,'mwin',-6.7,2.05,6.4,2.6,1.0,[1.25,1.2,1.1]);for(const [a,w] of [[-9.9,1],[-3.5,-1]])q(F(a,w>0?.3:1,3.35),F(a,w>0?1:.3,3.35),F(a,w>0?1:.3,.75),F(a,w>0?.3:1,.75),[.62,.5,.34],7);ctyFlat(F,-9.9,-3.5,.3,1,.76,[.5,.4,.27],7);
  for(const [u,h] of [[-4.8,.5],[-8.7,.32]]){box(F,u-.18,.35,.75,u+.18,.7,.75+h,[.8,.7,.54],7,[.3,.3,.7,.7]);box(F,u-.1,.44,.75+h,u+.1,.6,.97+h,[.2,.06,.05],71)}
  for(const u of [-9.84,-7.77,-5.63,-3.56])box(F,u-.03,-.03,.75,u+.03,.04,3.35,brz,71);for(const z of [.75,3.3])box(F,-9.9,-.03,z,-3.5,.04,z+.06,brz,71);box(F,-10,-.14,.66,-3.4,0,.75,c,70);
  box(F,-14,-.1,3.62,-2.5,0,4.3,[.02,.05,.04],71);ctyPic(F,'e0',-8.3,3.96,5.6,.7,-.12,[1.1,1.1,1.1]);ctyFace(F,-12.5,-10.9,.15,2.75,.3,[.02,.03,.03],81);ctyFace(F,-12.2,-11.2,.5,2.5,.28,[.1,.075,.05],7);
  for(const u of [-5.4,-11.2]){post(F(u,-.1,4.5),F(u,-.5,4.6),.015,ctyBRASS,3);post(F(u,-.54,4.5),F(u,-.54,4.36),.03,ctyBRASS,6,.1);glow(F(u,-.54,4.32),WH,.5,200);ctyLit(F(u,-.9,4),WH,.6,6)}
  ctyRing(ov.P,4.6,.2,.16,c,[0]);ctyRing(ov.P,ov.top-.1,.55,.4,c,[0]);ctyLit(F(-6.7,-1.4,2.3),WH,1.7,10);glow(F(-6.7,.3,2.2),WH,2.4,160)});
 // --- the alley, y 14.5 to 17.5: brick, a red lamp deep inside ---
 {const P=ctyLotP(1,ctyS0+14.5,ctyS0+17.5,ctyX,16);ctyTake(P)}
 ov.mid(()=>{const F=R;ctyFlat(F,-17.5,-14.5,0,15,.14,[.13,.13,.14],68,[0,0,3,15]);ctyFace(F,-17.5,-14.5,0,16,15,[.1,.05,.04],70,[0,16,3,0]);box(F,-15.7,2.3,.15,-14.6,4.2,1.4,[.04,.09,.07],71);ctyFace(F,-16.5,-15.4,.15,2.4,14.9,[.12,.12,.13],71);
  ctyLit(F(-15.2,7,2.6),[1,.3,.12],2.2,8);glow(F(-14.8,7,2.8),[1,.3,.12],.9,220);glow(F(-15.9,14.7,2.7),SODl,.8,220);ctyLit(F(-16,13.5,2.8),SODl,1.4,8);for(const z of [4.6,8.2])box(F,-17.5,3,z,-16.5,9,z+.06,ctyIRON,71)});
 // --- ALTAIR, y 17.5 to 33.5: a low black house, one line of cobalt ---
 const PA=lot(1,17.5,33.5,22),m=-25.5,b={P:PA};for(const k in ctyQ)b[k]=f=>ctyQ[k].push(f);
 b.mass(()=>{const F=R,A=[-33.5,-17.5];
  ctyPierce(F,...A,0,5,[[m-1.5,m+1.5,0,3.5],[-22.4,-19,.95,3.95],[-32,-28.6,.95,3.95]],blk,84,.3);ctyFace(F,...A,5.2,15.4,0,blk,84,[A[0],15.4,A[1],5.2]);ctyBand(PA,0,16.1,blk,84,[1,3]);ctyRoof(PA,16);box(F,A[0],-.4,15.4,A[1],.3,16.1,[.03,.032,.038],71);
  box(F,A[0],-.2,5.0,A[1],.1,5.22,gun,71);ctyFace(F,A[0]+.1,A[1]-.1,4.9,5.0,-.17,ctyAZUR,7);
  for(const u of [-22.4,-32])ctyFace(F,u,u+3.4,.95,3.95,.28,[.004,.012,.05],81);
  // light over the roof for those who are still far off: it has gone by the time you stand below
  for(const [u,d] of [[-29,-9],[-22,8]])q(F(u+d-6,-15,150),F(u+d+6,-15,150),F(u+1,3,16),F(u-1,3,16),[.12,.22,.75],139);glow(F(m,-.6,4.4),[.14,.32,1],5.5,900)});
 b.mid(()=>{const F=R;for(let i=0;i<9;i++){const u=-33.38+i*1.97;ctyBx(F,u-.12,-.32,5.22,u+.12,0,15.4,blk,84,false)}
  for(let i=0;i<8;i++)for(let f=0;f<3;f++){const u=-18.61-i*1.975,z=6.2+f*3.1,on=(i*7+f*5)%11===0;ctyFace(F,u-.3,u+.3,z,z+2.3,-.01,on?[.04,.09,.36]:[.003,.005,.014],on?7:81)}
  // windows: bronze frames, a thin blue line along the head
  for(const a of [-22.4,-32]){const e=a+3.4;for(const u of [a+.03,a+1.7,e-.03])box(F,u-.025,.2,.95,u+.025,.28,3.95,brz,71);for(const z of [.95,3.9])box(F,a,.2,z,e,.28,z+.05,brz,71);ctyFace(F,a+.06,e-.06,3.8,3.88,.19,ctyAZUR,7)}
  for(const [a,e] of [[-33.5,m-1.5],[m+1.5,-17.5]])box(F,a,-.05,.15,e,0,.62,[.03,.032,.04],71);
  // recess: coves of blue, steel frame, two heavy dark leaves with the light escaping round them
  const r=1.6;for(const [a,w] of [[m-1.5,1],[m+1.5,-1]])q(F(a,w>0?.3:r,3.5),F(a,w>0?r:.3,3.5),F(a,w>0?r:.3,0),F(a,w>0?.3:r,0),blk,84,[0,3.5,1.3,0]);ctyFlat(F,m-1.5,m+1.5,.3,r,3.5,[.01,.01,.013]);ctyFlat(F,m-1.5,m+1.5,0,r,.16,[.02,.021,.026],71);ctyFace(F,m-1.5,m+1.5,0,3.5,r,blk,84,[0,3.5,3,0]);
  ctyFlat(F,m-1.46,m+1.46,.03,.1,.17,ctyAZUR,7);for(const u of [m-1.46,m+1.41])ctyFlat(F,u,u+.05,.1,r-.05,3.49,ctyAZUR,7);
  for(const [a,e,y,z] of [[-1.2,-1.08,.15,3.22],[1.08,1.2,.15,3.22],[-1.2,1.2,3.1,3.22]])box(F,m+a,r-.1,y,m+e,r,z,[.34,.35,.38],71);ctyFace(F,m-1.08,m+1.08,.15,3.1,r-.012,mul(ctyAZUR,.8),7);
  for(const e of [-1,1]){const a=min(e*.02,e*1.05),c=max(e*.02,e*1.05);ctyFace(F,m+a,m+c,.17,3.08,r-.05,[.005,.008,.022],81);ctyFace(F,m+a+.03,m+c-.03,2.6,3.05,r-.055,[.05,.1,.34],7);ctyFace(F,m+a+.05,m+c-.05,.2,.5,r-.055,[.2,.2,.22],71);post(F(m+e*.13,r-.13,.95),F(m+e*.13,r-.13,2.25),.022,[.5,.51,.55],5,.022,71)}
  // the sign, the slim canopy and its three lamps
  ctyFace(F,m-1.95,m+1.95,4.0,4.6,-.03,[.004,.006,.014],71);ctyPic(F,'altair',m,4.3,4.4,.55,-.05,[2.1,2.1,2.3]);glow(F(m,-.5,4.3),[.1,.28,1],2.3,420);
  box(F,m-1.85,-1.5,3.56,m+1.85,0,3.68,gun,71);ctyFace(F,m-1.85,m+1.85,3.57,3.61,-1.52,ctyAZUR,7);for(const u of [-1.2,0,1.2]){ctyFlat(F,m+u-.07,m+u+.07,-.98,-.84,3.55,[2.2,1.8,1.3],7);glow(F(m+u,-.91,3.52),WH,.4,240)}
  ctyFace(F,-27.95,-27.35,1.5,1.65,-.012,[.22,.23,.26],71);ctyPic(F,'th',-23.36,1.58,.32,.32,-.012);ctyFace(F,-27.9,-27.4,1.56,1.6,-.02,[.5,.52,.56],71)});
 b.sign(()=>{const F=R;ctyLit(F(m,-1,4.2),ctyDEEP,1.6,7);ctyLit(F(m,.8,2.6),ctyDEEP,1.5,3.6);ctyLit(F(m,-.9,3.2),WH,.9,4.5);ctyLit(F(m-1,-1.6,2.6),WH,.8,4);ctyLit(F(m+3,-2.4,2.6),WH,.7,4.5);ctyLit(F(m,-4.5,1.2),ctyDEEP,.7,7)});
 b.near(()=>{const F=R;ctyFlat(F,m-1,m+1,-2.2,0,.172,[.012,.03,.17]);for(const u of [m-.95,m+.89])ctyFlat(F,u,u+.06,-2.15,0,.176,[.3,.33,.42]);
  const ps=[[m+1.25,-.45],[m+1.25,-2],[m-1.25,-.45],[m-1.25,-2],[m+3.4,-2]],T=p=>F(p[0],p[1],1.06);for(const p of ps){post(F(...p,.15),F(...p,.2),.17,[.5,.5,.54],8,.16,71);post(F(...p,.2),F(...p,1.1),.026,[.6,.6,.65],5,.026,71);post(F(...p,1.1),F(...p,1.2),.05,[.7,.7,.75],6,.04,71)}
  for(const [a,e,g] of [[0,1,.17],[2,3,.17],[1,4,.2]]){const X=T(ps[a]),Y=T(ps[e]),r=t=>{const p=lerp(X,Y,t);p[2]-=g*4*t*(1-t);return p};for(let i=0;i<6;i++)post(r(i/6),r((i+1)/6),.026,[.02,.05,.34],4,.026,74)}
  ctyCone(F,m+2.35,-.42);ctyCone(F,m-2.35,-.42);
  box(F,-28.55,-3.65,.15,-27.95,-3.1,1.25,[.02,.021,.026],71);box(F,-28.6,-3.7,1.25,-27.9,-3.05,1.3,[.3,.3,.33],71);ctyPic(F,'valet',-28.25,.82,.5,.55,-3.67);
  post(F(-31.2,-3.9,.15),F(-31.2,-3.9,2.6),.035,[.4,.42,.44],5,.035,71);ctyPic(F,'npark',-31.2,2.25,.52,.7,-3.94,[.7,.7,.7]);
  // the doorman, two with the valet, a driver waiting, two friends in the line
  const W=(u,v,h,o)=>ctyMan(K.frameAt(F(u,v,.15),heading(ctyS0)+PI/2+h),o);
  W(m-1.75,-.95,.3,{who:'altairdoor'});W(-29.75,-2.25,.9,{who:'m1',talk:1});W(-30.5,-1.65,-2.2,{who:'m7'});W(-33.2,-3.85,1,{who:'m5'});
  W(m+1.88,-1.42,-1.3,{who:'w1',talk:1});W(m+2.95,-1.5,-1.5,{who:'w5'});W(-44,-3.1,1.6,{who:'w4'});W(-39,-1.2,.2,{who:'m2'})});
 // --- MARLOWE EXCHANGE, y 33.5 to 50: tall clear glass, a white hall ---
 const mx=ctyMake({P:lot(1,33.5,50,26),c:[.1,.11,.13],tr:[.33,.33,.34],st:62,fl:16,seed:22,zb:8.3,base:'bank',crown:'mech',tiers:[[10,0],[6,2.5]]});
 mx.mid(()=>{const F=R,c=mx.tr;for(const [a,e] of [[-34.4,-33.5],[-42.2,-41.3],[-50,-49.1]]){ctyBx(F,a,-.12,0,e,.6,7.2,c,70,false);ctyBx(F,a-.03,-.16,.15,e+.03,.6,.9,[.05,.05,.055],71)}box(F,-50,-.12,7.2,-33.5,.6,8.2,c,70);ctyPic(F,'e1',-41.75,7.7,8.4,1.05,-.14,[.95,.97,1]);box(F,-50,-.3,8.2,-33.5,0,8.32,gun,71);
  for(const [a,e] of [[-41.3,-34.4],[-49.1,-42.2]]){ctyGlass(F(a,.3,7.2),F(e,.3,7.2),F(e,.3,.15),F(a,.3,.15),[e-a,7.05,10.46],[0,7.05,e-a,0]);for(let i=1;i<4;i++){const u=mix(a,e,i/4);box(F,u-.035,.16,.15,u+.035,.3,7.2,gun,71)}for(const z of [.15,3.1,7.1])box(F,a,.16,z,e,.3,z+.1,gun,71);for(const u of [a+1.3,e-1.3]){post(F(u,.05,.15),F(u,.05,.75),.2,[.04,.042,.05],7,.24,71);for(const [z,r] of [[1.25,.3],[1.9,.38]]){post(F(u,-.05,z-r),F(u,-.05,z),r*.45,[.05,.12,.06],7,r,74);post(F(u,-.05,z),F(u,-.05,z+r),r,[.06,.15,.07],7,r*.4,74)}}}
  for(const u of [-36.45,-38.05])box(F,u-.04,.1,.15,u+.04,.3,3.1,[.5,.5,.54],71);ctyLit(F(-37.5,-1.6,3.2),CO,2.5,10);ctyLit(F(-46,-1.6,3.2),CO,2.5,10);glow(F(-41.7,-.2,3.6),mul(CO,.45),5,300)});
 // --- PORT AURELIA SAVINGS, y 50 to 64 ---
 const sv=ctyMake({P:lot(1,50,64,26),c:[.34,.31,.26],tr:[.38,.35,.3],st:60,fl:6,seed:40,zb:6.35,base:'bank',crown:'flat',all:true,tiers:[[5,0]]});
 sv.mid(()=>{const F=R,c=sv.tr,hs=[[-53.3,-51.3,1.1,4.3],[-56.6,-54.6,1.1,4.3],[-59.9,-57.9,1.1,4.3],[-62.9,-61.3,.15,3.4]];ctyPierce(F,-64,-50,0,6.35,hs,c,70,.3);for(const [a,e,z,y] of hs){ctyFace(F,a,e,z,y,.3,[.01,.011,.016],81);if(z>1){for(let u=a+.4;u<e;u+=.4)ctyFace(F,u-.015,u+.015,z,y,.1,brz,71);box(F,a-.1,-.12,z-.1,e+.1,0,z,c,70)}}ctyRing(sv.P,6,.35,.2,c,[0,1]);ctyPic(F,'e2',-57,6.17,8,.34,-.22,[1.1,1.1,1]);ctyRing(sv.P,sv.top-.2,.7,.5,c,[0,1]);ctyLit(F(-62,-1.5,3.6),SODl,1.2,8)});
 ctyFlush(8880.5,8942.5,{mass:{from:4640,far:2700},mid:{from:8180,to:9010,far:640},sign:{from:8380,to:9010,far:520},near:{from:8660,to:9000,far:260}});
 // --- over the way: HOTEL CASSIAN, y 6 to 26 ---
 const ho=ctyMake({P:lot(-1,6,26,24),c:[.22,.085,.065],tr:[.34,.31,.27],st:61,fl:11,seed:11,zb:5.2,base:'garage',crown:'tank',tiers:[[10,0]]}),hc=16;
 ho.mid(()=>{const F=L,dk=[.07,.066,.064];ctyPierce(F,6,26,0,5.2,[[hc-1.6,hc+1.6,.15,3.1],[7.2,12.6,1,3.6],[19.4,24.8,1,3.6]],dk,70,.25);ctyPic(F,'glob',hc,1.75,5.2,3.3,3.4,[1.3,1.2,1.1]);for(const e of [-1,1])q(F(hc+e*2.6,e<0?.2:3.4,3.3),F(hc+e*2.6,e<0?3.4:.2,3.3),F(hc+e*2.6,e<0?3.4:.2,.1),F(hc+e*2.6,e<0?.2:3.4,.1),[.5,.34,.18],7);ctyFlat(F,hc-2.6,hc+2.6,.2,3.4,.16,[.3,.17,.09],7);ctyFlat(F,hc-2.6,hc+2.6,.2,3.4,3.2,[.4,.3,.18],7);
  for(const u of [hc-1.6,hc,hc+1.55])box(F,u,0,.15,u+.05,.08,3.1,ctyBRASS,71);for(const [a,e] of [[7.2,12.6],[19.4,24.8]]){ctyFace(F,a,e,1,3.6,.25,[.012,.011,.012],81);for(const u of [a,(a+e)/2,e-.05])box(F,u,.02,1,u+.05,.25,3.6,brz,71);box(F,a-.1,-.1,.9,e+.1,0,1,ho.tr,70)}
  box(F,hc-2.4,-2.3,3.3,hc+2.4,0,3.62,[.03,.03,.034],71);ctyPic(F,'e3',hc,3.46,3.4,.425*.68,-2.32,[1.3,1.3,1.2]);for(let i=0;i<9;i++)for(let j=0;j<4;j++)ctyFlat(F,hc-2.05+i*.5,hc-1.95+i*.5,-2.1+j*.52,-2+j*.52,3.29,[2,1.6,1],7);for(const e of [-1,1])post(F(hc+e*2.2,-2.2,3.62),F(hc+e*2.2,0,5),.02,ctyIRON,3);
  ctyLit(F(hc,-1.4,2.9),WH,2.6,9);glow(F(hc,-1.2,3.2),WH,2.2,300);ctyRing(ho.P,5,.3,.25,ho.tr,[0]);ctyRing(ho.P,ho.top-.3,.9,.5,ho.tr,[0])});
 ho.sign(()=>{ctyBlade(L,'cass',24.4,6.4,13.2,.06,1.35,[1.5,1.5,1.5],.09,[.03,.03,.034]);ctyLit(L(24.4,-2.2,9),[1,.13,.3],3,13);ctyLit(L(24.4,-2.6,5.5),[1,.13,.3],1.6,11);K.glow(L(24.4,-.7,9.8),[.5,.07,.15],6,500)});
 ho.near(()=>ctyMan(K.frameAt(L(19,-.9,.15),heading(ctyS0)-PI/2),{who:'m4'}));
 // --- GALERIE NOCTURNE and the tailor, y 26 to 44, a taller slab behind ---
 const ga=ctyMake({P:lot(-1,26,44,8),c:[.3,.275,.235],tr:[.36,.33,.28],st:60,fl:5,seed:12,zb:4.4,base:'bank',crown:'flat',tiers:[[4,0]]});
 ga.mass(()=>{const P=ctyLotP(-1,ctyS0+27,ctyS0+44,ctyX+8.2,20);ctyTake(P);ctyWalls(P,18,54,63,[.17,.175,.18],31);ctyRoof(P,54)});
 ga.mid(()=>{const F=L,c=ga.tr,hs=[[27.2,33.6,.6,3.4],[35.2,36.6,.15,2.7],[38,42.8,.6,3.4]];ctyPierce(F,26,44,0,4.4,hs,c,70,.55);for(const [a,e,z,y] of hs){ctyFace(F,a,e,z,y,.55,[.015,.016,.02],81);for(const u of [a,e-.05])box(F,u,-.02,z,u+.05,.06,y,brz,71);if(z>.5)box(F,a-.1,-.12,.5,e+.1,0,.6,c,70)}
  ctyPic(F,'pnt',30.4,2.1,2,1.8,.5,[1.35,1.35,1.35]);ctyPic(F,'suit',39.7,1.9,1,2,.5,[1.3,1.3,1.3]);ctyPic(F,'e4',30.4,3.85,4.4,.55,-.03,[1,1,1]);ctyPic(F,'e5',40.4,3.85,4,.5,-.03,[1,1,1]);q(F(37.9,0,3.5),F(42.9,0,3.5),F(42.9,-1.1,3),F(37.9,-1.1,3),[.02,.05,.04],74);ctyFace(F,37.9,42.9,2.82,3,-1.1,[.02,.05,.04]);
  ctyLit(F(30.4,-1.2,2.6),WH,1.4,7);ctyRing(ga.P,4.3,.2,.18,c,[0]);ctyRing(ga.P,ga.top-.1,.6,.4,c,[0])});
 // --- glass tower with the lights low, y 44 to 64 ---
 const gt=ctyMake({P:lot(-1,44,64,26),c:[.12,.14,.17],tr:[.06,.065,.075],st:62,fl:21,seed:36,zb:6.6,base:'bank',crown:'mech',tiers:[[20,0]]});
 gt.mid(()=>{const F=L;for(let i=0;i<2;i++){const a=44+i*10;ctyGlass(F(a,.4,6.2),F(a+10,.4,6.2),F(a+10,.4,.15),F(a,.4,.15),[10,6.05,11.4],[0,6.05,10,0])}for(let u=44;u<=64;u+=2.5)box(F,u-.06,-.06,.15,u+.06,.4,6.2,gt.tr,71);box(F,44,-.25,6.2,64,.4,6.6,gt.tr,71);ctyLit(F(54,-1.2,3.2),CO,1,7)});
 ctyFlush(8884.5,8942.5,{mass:{from:4640,far:2700},mid:{from:8180,to:9010,far:640},sign:{from:8380,to:9010,far:520},near:{from:8660,to:9000,far:260}});
 // --- lamps where that street has them, cobalt bulbs from house to house on the way in ---
 K.group({from:8300,to:9010,far:560},()=>{for(const y of [4,28,52])ctyLamp(ctyS0+y,-1,{I:1.25});for(const y of [15.6,40,60.6])ctyLamp(ctyS0+y,1,{I:1.1})});
 K.group({from:8400,to:8900,far:440},()=>{for(let i=0;i<4;i++){const s=8816+i*15;ctyString(at(s,-13.2,9.6),at(s+(i%2?5:-5),13.2,9.2),30,1.7,[.16,.36,1.5],.75);ctyLit(at(s,0,7),[.14,.32,1],.75+.15*i,13)}});
 K.group({from:8640,to:9000,far:230},()=>{for(const y of [8.6,14.2,19.2,35.2,43.8,49.4,55])ctyPut('meter',ctyS0+y,9.7);for(const y of [10.5,21,34,46,57])ctyPut('meter',ctyS0+y,-9.7);for(const [y,x] of [[12.6,10.1],[58.2,10.1],[24.6,-10.1]])ctyPut('bin',ctyS0+y,x);ctyPut('hydrant',ctyS0+51.6,9.9)});
 // --- far end (w3-links, 23 Dec: one world): Marlowe Street runs on south-west, away from the bridge (which is behind, north-east, where the
 // road came in), toward Kessler Street and the docks on the inner harbour (WORLD-ATLAS §0, map v2b). So what stands over the street's end is
 // the container quay: three ship-to-shore cranes along it, booms out over the water to the right (west), floodlit, red lamps on top, and stacks
 // of containers below. (Until now a tower of Ascension Bridge stood here, ahead of Altair, while the real bridge is 2 km behind.) ---
 const p=at(9500,0),B=K.frameAt([p[0],p[1],cityZ],heading(9500));ctyTake([B(-46,30,0),B(46,30,0),B(46,240,0),B(-46,240,0)].map(p=>[p[0],p[1]]));
 K.group({from:8560,far:2700,flat:0},()=>{const ST=[.44,.47,.52],L=(a,b,r=.8)=>post(B(...a),B(...b),r,ST,4);
  const crane=(u,v)=>{for(const du of [-7,7])for(const dv of [-9,9])L([u+du,v+dv,0],[u+du,v+dv,44],1);
   for(const dv of [-9,9])L([u-7,v+dv,44],[u+7,v+dv,44]);for(const du of [-7,7])L([u+du,v-9,44],[u+du,v+9,44]);
   for(const dv of [-3,3]){L([u-30,v+dv,49],[u+64,v+dv,49],.7);L([u-7,v+dv,44],[u,v+dv,70],.6);L([u+7,v+dv,44],[u,v+dv,70],.6);L([u,v+dv,70],[u+62,v+dv,50],.22);L([u,v+dv,70],[u-28,v+dv,50],.22)}
   for(let k=0;k<6;k++)glow(B(u-24+k*17,v,47.6),[1,.8,.5],2.4,2700);glow(B(u,v,72),[1,.08,.04],7,3000);glow(B(u+64,v,50.5),[1,.08,.04],5,3000);ctyBeacon(B(u,v,0),71,1.6)};
  for(let i=0;i<3;i++)crane(30,70+i*58);
  // the stacks: rows of containers two to four high, the yard's lamps on tall masts
  const CC=[[.42,.1,.07],[.1,.2,.32],[.14,.26,.2],[.45,.3,.1],[.36,.36,.38]];
  for(let r=0;r<4;r++)for(let j=0;j<8;j++){const u=-30+r*7,v=46+j*21,n=2+floor(hsh(r*9+j,711)*3);for(let k=0;k<n;k++)box(B,u,v,k*2.6,u+2.45,v+12.2,k*2.6+2.55,CC[floor(hsh(r*31+j*7+k,712)*5)],5)}
  for(const [u,v] of [[-36,60],[-36,150],[-8,110],[-8,200]]){post(B(u,v,0),B(u,v,30),.35,ctyDARK,4);glow(B(u,v,30),SODl,6,2700)}
  });
}
// ===== 6 the district behind the fronts, the low quarter round the ramp, and the skyline seen from the bridge =====
const ctyG=K0=>K0;// (grid axes: the streets run 30 and 120 degrees)
const ctyA=PI/6,ctyU=[sin(ctyA),cos(ctyA)],ctyV=[cos(ctyA),-sin(ctyA)];
function ctyTower(P,h,st,c,crown,seed,o={}){
 const fh=ctyBAY[st][1],tr=mul(c,1.2);let z=0,Q=P;const T=o.tiers||(h>60?[[.24,0],[.5,2.2],[.26,2.4]]:h>30?[[.3,0],[.7,1.6]]:[[1,0]]);
 for(const [f,d] of T){if(d){ctyRoof(Q,z);Q=ctyInset(Q,d)}const z1=z+max(fh,h*f);ctyWalls(Q,z,z1,st,c,seed,{});if(o.rib)for(let i=0;i<Q.length;i++)ctyPiers(Q,i,z,z1+1.2,9,1.1,.7,tr);z=z1}
 return ctyCrown(Q,z,crown,c,seed,{tr,few:1})}
// a plain working building for the low quarter: shed, garage, print works
function ctyShed(P,h,k,seed){
 const c=[ctyRED,ctyCONC,ctyBUFF,ctyOX,ctySLATE][k%5],st=k%3===1?63:61;ctyWalls(P,0,h,st,mul(c,.85),seed,{});ctyBand(P,h,h+.8,mul(c,.8));
 if(k%4===2){const [a,b,d,e]=P,n=4;for(let i=0;i<n;i++){const l=t=>lerp(a,e,t),r=t=>lerp(b,d,t),t0=i/n,t1=(i+1)/n;K.q(ctyP(l(t1),h+2.6),ctyP(r(t1),h+2.6),ctyP(r(t0),h+.3),ctyP(l(t0),h+.3),[.1,.11,.13],79,[0,0,12,1]);K.q(ctyP(r(t1),h+2.6),ctyP(l(t1),h+2.6),ctyP(l(t1),h+.3),ctyP(r(t1),h+.3),hsh(seed,i)<.6?[.75,.68,.42]:[.05,.06,.08],hsh(seed,i)<.6?7:71)}}
 else{ctyRoof(P,h+.3);if(k%2)ctyTank(lerp(P[0],P[2],.3),h+.3,1.9);else ctyMech(P,h+.3,[.14,.15,.17],.7)}
 const {F,L}=ctyEdge(P,0);for(let u=5;u<L-3;u+=9){K.q(F(u-2,-.1,3.6),F(u+2,-.1,3.6),F(u+2,-.1,0),F(u-2,-.1,0),[.9,.9,.9],66,ctyUV(hsh(u,seed)<.2?'shut'+round(u)%2:'roll'));K.q(F(u-.3,-.5,4.3),F(u+.3,-.5,4.3),F(u+.3,-.3,4.2),F(u-.3,-.3,4.2),[1.6,1.1,.55],7);ctyLit(F(u,-1.6,4),SODl,1.8,12);K.glow(F(u,-.6,4.2),SODl,1.1,700)}}
function ctyLotCars(P,seed){// open car park: wet asphalt, bays, two lamp masts, some cars
 const {F,L}=ctyEdge(P,0),D=ctyEdge(P,1).L,{q,post,glow,lamp}=K;for(let i=0;i<4;i++)for(let j=0;j<4;j++)q(F(L*i/4,D*(j+1)/4,0),F(L*(i+1)/4,D*(j+1)/4,0),F(L*(i+1)/4,D*j/4,0),F(L*i/4,D*j/4,0),ctyASPH,69,[3,0,4,12]);
 for(const v of [5,D-5])for(let u=2;u<L-1;u+=2.7)q(F(u-.06,v+2.4,.03),F(u+.06,v+2.4,.03),F(u+.06,v-2.4,.03),F(u-.06,v-2.4,.03),[.4,.4,.38],70);
 for(const u of [L*.28,L*.75]){post(F(u,D/2,0),F(u,D/2,9),.12,ctyDARK,6,.08);for(const e of [-1,1]){post(F(u,D/2,9),F(u+e*1.6,D/2,9.2),.05,ctyDARK,4);q(F(u+e*1.6-.35,D/2-.2,9.12),F(u+e*1.6+.35,D/2-.2,9.12),F(u+e*1.6+.35,D/2+.2,9.12),F(u+e*1.6-.35,D/2+.2,9.12),[1.5,1.4,1.1],7);glow(F(u+e*1.6,D/2,9),[1,.9,.7],2,1100)}ctyLit(F(u,D/2,8),[1,.84,.6],3.2,24)}
 const h=ctyEdge(P,0).h;for(let u=3.35,i=0;u<L-2;u+=2.7,i++)if(hsh(i,seed)<.11)PARKED.push({mesh:['sedan','suv','towncar'][i%3],paint:['silver','white','navy','burgundy','grey'][i%5],p:F(u,i%2?5:D-5,0),h:h+(i%2?0:PI)})}
// hoarding on a single steel column, turned to a point on the road
function ctyHoard(s,x,n,w=13,o={}){const p=at(s,x),e=at(s-70,0),h=atan2(p[0]-e[0],p[1]-e[1]),top=max(at(s)[2]-cityZ+(o.up??3.2),9),F=K.frameAt([p[0],p[1],cityZ],h),H=w/2;
 ctyTake(ctyRect([p[0]-2,p[1]-2],0,4,4));K.group({from:s-900,to:s+30,far:900},()=>{K.post(F(0,.6,0),F(0,.6,top),.55,ctyIRON,10,.5);K.box(F,-w/2-.25,0,top-.3,w/2+.25,1,top+H+.3,ctyIRON,71);K.q(F(-w/2,-.08,top+H),F(w/2,-.08,top+H),F(w/2,-.08,top),F(-w/2,-.08,top),[1.35,1.35,1.35],66,ctyUV('p'+n));K.box(F,-w/2,-1.5,top-.75,w/2,-.1,top-.65,ctyIRON,71);for(let i=0;i<4;i++){const u=-w/2+(i+.5)*w/4;K.q(F(u-.4,-1.6,top-.4),F(u+.4,-1.6,top-.4),F(u+.4,-1.3,top-.6),F(u-.4,-1.3,top-.6),[1.7,1.6,1.3],7)}K.glow(F(0,-1.4,top-.2),[.6,.55,.42],4,900);ctyLit(F(0,-6,top),[1,.9,.75],1.5,16)})}
const ctySIGN=[[600,5360,50,'r1',104],[150,5190,32,'r2',84],[300,5600,66,'r3',76]];
function ctySkyline(){
 const O=at(7400),g=(a,b)=>[O[0]+ctyU[0]*a+ctyV[0]*b,O[1]+ctyU[1]*a+ctyV[1]*b],sky={from:4640,far:4200,bay:1};
 const rect=(a,b,w,d)=>{const p=g(a,b);return ctyRect([p[0]-ctyV[0]*w/2-ctyU[0]*d/2,p[1]-ctyV[1]*w/2-ctyU[1]*d/2],ctyA,w,d)};
 // signature towers: [x, y, width, depth, height, facade, colour, crown]
 const N=[[1210,5640,34,34,292,64,[.42,.38,.31],'spire'],[1010,5800,36,36,246,60,[.46,.42,.35],'pyr'],[1420,5560,32,32,222,64,[.2,.2,.22],'lantern'],[820,5990,38,30,236,62,[.1,.14,.19],'slant'],[640,5830,32,32,142,64,[.46,.42,.35],'lantern'],[1580,5420,30,30,150,62,[.12,.16,.22],'slant'],
  [1330,5860,34,34,262,65,[.05,.055,.07],'mast'],[470,6010,30,30,128,64,[.4,.28,.22],'spire'],[1740,5760,34,34,196,62,[.12,.16,.2],'halo'],[2090,5620,32,32,168,64,[.17,.18,.2],'lantern'],[2010,6260,32,32,150,62,[.12,.16,.2],'halo'],[1100,5560,28,28,118,60,[.5,.47,.4],'dome'],[300,5760,30,30,96,60,[.46,.42,.35],'dome']];
 K.group(sky,()=>{
  for(const [x,y,w,d,h,st,c,cr] of N){for(const [dx,dy] of [[0,0],[40,0],[-40,0],[0,40],[0,-40],[60,60],[-60,-60],[80,0],[0,80],[-80,40]]){const P=ctyRect([x+dx-ctyV[0]*w/2-ctyU[0]*d/2,y+dy-ctyV[1]*w/2-ctyU[1]*d/2],ctyA,w,d),Q=ctyInset(P,-2);if(ctyFree(Q)&&ctyClear(P,24)){ctyTake(Q);ctyTower(P,h,st,c,cr,round(x/7)%60,{rib:st===64||st===60});K.put();break}}}
  {// round tower with lit rings
   for(const [x,y] of [[930,5640],[900,5680],[960,5700]]){const D=ctyDisc([x,y],17,16),Q=ctyDisc([x,y],18,8);if(!ctyFree(Q)||!ctyClear(D,24))continue;ctyTake(Q);ctyWalls(D,0,158,62,[.14,.18,.24],45);for(const z of [40,80,120])ctyBand(ctyDisc([x,y],17.3,16),z,z+1,[.35,.7,1.5],7);ctyCrown(D,158,'halo',[.1,.12,.16],45);K.put();break}}
  ctySIGN.forEach(([x,y,z,n,w])=>ctyTake(ctyRect([x-w/2-2,y-40],0,w+4,57)));// keep the view of the roof signs open
  // everything else on the grid
  const cols=[ctyLIME,ctyBUFF,ctyTERRA,ctyRED,ctyOX,ctyGRAN,ctyROSE,ctyCONC,ctySTEELY,ctyCREAM,ctySLATE,[.1,.13,.18]];let n=0;
  for(let a=-1500;a<2100;a+=50)for(let b=-1750;b<1500;b+=54){
   const i=round(a/50),j=round(b/54),r=hsh(i,j+300),p=g(a+(hsh(i,j)-.5)*9,b+(hsh(j,i)-.5)*9);if(p[1]<4960||p[1]>7050||p[0]< -700||p[0]>2900)continue;
   const d1=hypot(p[0]-1400,(p[1]-5720)*1.1),d2=hypot(p[0]-760,p[1]-5980),env=26+150*exp(-((d1/430)**2))+88*exp(-((d2/300)**2)),shore=sm(4940,5360,p[1]);
   const edge=max(0,(d1-900)/900);if(hsh(i+40,j)<.145+edge*.9)continue;// gaps let the sky through
   const dr=ctyRoad(p[0],p[1]),ns=ctyNS;let h=(env*(.3+.95*r*r+.15*hsh(j,i+7))+8)*mix(.32,1,shore);
   if(ns<6720&&dr<190)h=min(h,max(7,(at(ns)[2]-cityZ)*.55+(dr-40)*.06));if(dr<30)continue;if(ns<6720&&dr<190&&hsh(i,j+9)<.30)continue;
   // towers hidden in the back rows of low ground are not worth their quads
   if(d1>560&&d2>420&&h<30&&dr>190&&p[1]>5250&&hsh(j,i+12)<.88)continue;if(h<34&&p[1]>5450&&dr>110&&hsh(j,i+13)<.74)continue;const w=26+15*hsh(i,j+1),d=24+15*hsh(i,j+2),o=p,P=ctyRect([o[0]-ctyV[0]*w/2-ctyU[0]*d/2,o[1]-ctyV[1]*w/2-ctyU[1]*d/2],ctyA,w,d),Q=ctyInset(P,-1.5);if(!ctyFree(Q)||!ctyClear(P,ns<6720?17:24))continue;ctyTake(Q);n++;
   const k=floor(hsh(i,j+3)*12),seed=floor(hsh(i,j+4)*60);
   if(h<16)ctyShed(P,max(5,h),k,seed);else{const st=h>70?[62,64,63,60,62,64][k%6]:[60,61,63,61,60,64][k%6],cr=h>110?['slant','mast','halo','plain','fins','plain','dome','mast'][floor(hsh(i,j+5)*8)]:h>55?['plain','mansard','halo','plain','tank','plain','dome'][floor(hsh(i,j+5)*7)]:['plain','tank','plain','mansard','plain'][floor(hsh(i,j+5)*5)];
    ctyTower(P,h,st,mul(cols[st===62?8+3*(k%2):k%12],.8+.4*hsh(i,j+6)),cr,seed,{});if(h>80&&hsh(i,j+8)<.5)ctyBeacon(p,h+12,2.4)}
   if(n%7===0)K.put()}
  CTY.towers=n});
 // the low quarter: open car parks, hoardings turned to the ramp
 K.group({from:5900,to:6760,far:900},()=>{let m=0;const L=[];for(let a=-1500;a<200;a+=24)for(let b=-900;b<260;b+=26)L.push([a,b,hsh(a,b)]);L.sort((p,q)=>p[2]-q[2]);
  for(const [a,b] of L){const p=g(a,b);if(p[1]<4955||m>=22)continue;const dr=ctyRoad(p[0],p[1]);if(ctyNS>6696||dr>130||dr<26)continue;const P=ctyRect([p[0]-17,p[1]-14],ctyA,34,30);if(ctyFree(P)&&ctyClear(P,13)){ctyTake(P);ctyLotCars(P,m++);K.put()}}});
 for(const [s,x,n] of [[6345,-25,0],[6430,24,3],[6545,-24,2],[6640,23,5]])ctyHoard(s,x,n);
 // signs on roofs that read across the water
 K.group({from:4640,to:6900,far:4200,bay:1},()=>{
  for(const [x,y,z,n,w] of ctySIGN){const P=ctyRect([x-w/2,y],0,w,15);ctyWalls(P,0,z,61,ctyOX,20);ctyRoof(P,z);ctyBand(P,z,z+1,ctyBUFF);ctyRoofSign([x,y+3],z,0,n,w,1.6)}});
 // promenade lamps, haze over the roofs, hills with their own lights behind
 K.group({from:4640,to:7000,far:6000,flat:1},()=>{
  for(let x=-640;x<2300;x+=38)if(abs(x-533)>22)K.glow([x,4946,cityZ+7],SODl,10,4500);
  for(const [y,h,c] of [[7150,120,[.066,.076,.125]],[7900,230,[.082,.095,.155]]])for(let x=-3600;x<5200;x+=110){const H=u=>h*(.35+.9*vn(u*.0013+y,3))*(.75+.35*vn(u*.006,y));K.q([x,y,cityZ+H(x)],[x+110,y,cityZ+H(x+110)],[x+110,y,cityZ-20],[x,y,cityZ-20],c,20)}
  for(let i=0;i<170;i++)K.glow([-2600+hsh(i,80)*6400,7140,cityZ+6+hsh(i,81)*52],hsh(i,82)<.8?[.8,.5,.22]:[.5,.65,.9],9,6500);
  // street lamps between the houses, all over the district
  for(let a=-1400;a<1900;a+=62)for(let b=-1600;b<1400;b+=62){const p=g(a+25*(hsh(a,b)-.5),b);if(p[1]<4990||p[0]<-650||p[0]>2700||p[1]>6700)continue;const r=hsh(b,a);if(r<.45||ctyRoad(p[0],p[1])<30)continue;K.glow([p[0],p[1],cityZ+9+r*7],r<.9?SODl:r<.95?[1,.3,.25]:[.45,.8,1],9,4200)}});
 K.group({from:4640,to:8800,far:4200},()=>{for(const [x,y,w,h,I] of [[500,5180,1500,90,.11],[900,5500,1700,150,.12],[1300,5420,1000,150,.10],[800,6200,2200,240,.16],[900,6900,3800,300,.16]])K.q([x-w/2,y,cityZ+h],[x+w/2,y,cityZ+h],[x+w/2,y,cityZ],[x-w/2,y,cityZ],[I,I*.55,I*.3],133)});
 // search lights over Meridian Street
 // dark ground under it all
 K.group({from:4640,far:2600},()=>{let n=0;const T=(x,y,d)=>{K.q([x,y+d,cityZ-.6],[x+d,y+d,cityZ-.6],[x+d,y,cityZ-.6],[x,y,cityZ-.6],d<90?[.14,hsh(floor(x/90),floor(y/90))<.2?1:0,hsh(floor(x/90)+3,floor(y/90))<.35?1:0]:[.15,.155,.165],d<90?82:78,[x,y+d,x+d,y]);if(++n%60===0)K.put()};for(let x=-900;x<2900;x+=90)for(let y=4928;y<7100;y+=90)if(x>=90&&x<1080&&y<5460)for(let i=0;i<3;i++)for(let j=0;j<3;j++)T(x+i*30,y+j*30,30);else T(x,y,90);
  for(let x=110;x<1080;x+=47)for(let y=4960;y<5430;y+=48){const p=[x+30*hsh(x,y),y+30*hsh(y,x)];if(ctyRoad(p[0],p[1])<12||ctyNS>6690||!ctyFree(ctyRect([p[0]-1,p[1]-1],0,2,2)))continue;K.post([...p,cityZ-.5],[...p,cityZ+8.5],.1,ctyDARK,4,.07);K.q([p[0]-.4,p[1]-.3,cityZ+8.4],[p[0]+.4,p[1]-.3,cityZ+8.4],[p[0]+.4,p[1]+.3,cityZ+8.4],[p[0]-.4,p[1]+.3,cityZ+8.4],mul(SODl,1.6),7);K.glow([...p,cityZ+8.3],SODl,3.2,1400);ctyLit([...p,cityZ+7],SODl,3.2,30)}});
}
// Front Street at the foot of the ramp: where the viaduct lands, two open car parks and a row of planes either side
function ctyFront(){
 const {q,q4,post}=K,A=(u,v,z=0)=>{const p=at(6680,u);const h=heading(6680);return [p[0]+sin(h)*v,p[1]+cos(h)*v,cityZ+z]};
 for(const e of [-1,1]){ctyTake([A(e*12,-8),A(e*150,-8),A(e*150,19.6),A(e*12,19.6)].map(p=>[p[0],p[1]]));
  K.group({from:6120,to:6730,far:620},()=>{for(let u=9.4;u<150;u+=9.4)if(min(A(e*u,-8)[1],A(e*(u+9.4),-8)[1],A(e*(u+9.4),20.2)[1])>4932)for(const [a,b] of [[-8,-2.7],[-2.7,2.7],[2.7,8]]){const U=e*u,W=e*(u+9.4);q4(A(U,a),A(W,a),A(W,b),A(U,b),[a,u],[a,u+9.4],[b,u+9.4],[b,u],ctyASPH,69)}
   for(let u=14;u<150;u+=8.5){if(min(A(e*u,-8)[1],A(e*(u+8.5),-8)[1],A(e*(u+8.5),20.2)[1])<4932)continue;const U=e*u,W=e*(u+8.5);q(A(U,8,.15),A(W,8,.15),A(W,20.2,.15),A(U,20.2,.15),ctyPAVE,68,[u,0,u+8.5,12]);q(A(U,8,.15),A(W,8,.15),A(W,8,-.04),A(U,8,-.04),[.33,.32,.3],70)}K.put();
   for(let u=20;u<150;u+=26)for(const [v,d] of [[8.6,-1],[-8.6,1]]){const x=e*(u+(d>0?13:0)),P=(a,z)=>A(x,v+a*d,z);post(P(0,0),P(0,8.2),.1,ctyDARK,5,.06);post(P(0,7.8),P(2.2,8.3),.045,ctyDARK,3);post(P(2.2,8.4),P(2.2,8.1),.1,ctyDARK,6,.32);post(P(2.2,8.1),P(2.2,7.98),.16,mul(SODl,1.6),5,.06,7);K.glow(P(2.2,8),SODl,2.6,900);ctyLit(P(2.2,7.7),SODl,2.2,21)}
   for(const [u,s] of [[15.6,6676],[15.6,6660],[15,6644],[14.6,6628],[14.4,6612],[14.4,6596],[14.4,6580]]){const p=at(s,e*u);ctyTree([p[0],p[1],cityZ],9+2*hsh(s,e),3.6,{h:0,grate:false});ctyLit([p[0]+1.5,p[1],cityZ+2],SODl,1.4,10)}});
  for(const v of [-42,-76,-110])for(const u of [17,55,93]){const a=A(e>0?u:-u-36,v),P=ctyRect([a[0],a[1]],heading(6680),36,32);if(ctyFree(ctyInset(P,.2))&&ctyClear(P,13.5)){ctyTake(P);K.group({from:6050,to:6730,far:760},()=>ctyLotCars(P,round(u+v+200)))}}
 }
}
// never more than 14 parked cars in view from the road: keep them in small clusters, kerb lane first
function ctyThinCars(n0){
 const S=[];for(let s=6120;s<9340;s+=12)S.push([at(s),heading(s),0]);
 const L=PARKED.splice(n0).map(c=>({c,p:c.p||at(c.s,c.x),w:c.keep?-1:(c.p?.45:abs(c.x)>15?.35:0)+hsh(floor((c.s||0)/30),(c.x||0)>0?901:902)+.15*hsh(c.s||c.p[0],903)})).sort((a,b)=>a.w-b.w);
 for(const {c,p} of L){const V=S.filter(([e,h])=>{const x=p[0]-e[0],y=p[1]-e[1],v=x*sin(h)+y*cos(h);return v>-8&&hypot(x,y)<268&&abs(x*cos(h)-y*sin(h))<v*.95+12});if(V.some(v=>v[2]>=14))continue;V.forEach(v=>v[2]++);PARKED.push(c)}
}
function buildCity(){const n0=PARKED.length;
 const S={from:6240,to:99999,far:560};ctyFOOT.length=0;ctyBn=ctyId=ctyPn=0;
 K.group(S,ctyPaving);
 // fixed houses first, then the rows that fill up to them
 ctyMeridian();ctyCorvane();ctyTwins();ctySquare();ctyAltair();ctyTram();
 const X1=ctyLine(6900),X2=ctyLine(7300),X3=ctyLine(7900),X4=ctyLine(8900),row=(f,...a)=>{ctyAt=f;ctyRow(...a);ctyAt=at};
 ctyRoundCorner(1,6986,7089,{c:ctyTERRA,tr:ctyCREAM,fl:9,seed:14,boards:[19,17,2,22,6,14,9],at:10,blade:9});
 ctyRoundCorner(-1,7686,7789,{c:ctyROSE,tr:ctyCREAM,fl:10,seed:28,boards:[0,13,21,8,18,26,12],at:4,blade:0});
 for(const e of [-1,1])ctyRow(e,6700,6867.5,'A',e<0?0:3);
 row(X1,-1,6892.5,7058.9,'A',1,{c1:false});ctyRow(1,6892.5,6986,'A',5,{c1:false});
 row(X2,-1,7054,7167.5,'M',0,{c0:false});ctyRow(1,7089,7167.5,'M',4,{c0:false});
 [[7192.5,7297.5,3,7],[7322.5,7427.5,6,1],[7452.5,7557.5,8,4],[7582.5,7686,2,9]].forEach(([a,b,k,l],i)=>{ctyRow(-1,a,b,'M',k,{c1:i<3});row(X2,1,a,i<3?b:7692,'M',l,{c1:i<3})});
 [[7902.5,7997.5,2,6],[8022.5,8117.5,5,0]].forEach(([a,b,k,l])=>{ctyRow(-1,a,b,'U',k);ctyRow(1,a,b,'U',l)});
 ctyRow(-1,7789,7877.5,'U',7,{c0:false});row(X3,1,7784,7877.5,'U',4,{c0:false});
 for(const e of [-1,1]){ctyRow(e,8142.5,8174,'U',e<0?1:6,{c1:false});ctyRow(e,8206,8237.5,'U',e<0?3:2,{c0:false})}
 ctyRow(-1,8262.5,8384,'U',5);ctyRow(1,8262.5,8390,'U',3,{c1:false});
 ctyRow(1,8390,8732.5,'S',1,{c0:false});ctyRow(-1,8656,8732.5,'S',3);
 ctyRow(-1,8757.5,8884.5,'L',2,{c1:false});ctyRow(-1,8942.5,9017.5,'L',6,{c0:false});ctyRow(1,8757.5,8862.5,'L',5,{c1:false});
 ctyLot(ctyLotP(1,8862.5,8880.5),{st:61,c:[.24,.1,.08],tr:ctyLIME,fl:7,crown:'tank',ex:['cornice','escape']},{edges:[0],dir:-1});ctyFlush(8862.5,8880.5);
 ctyRow(1,8942.5,9017.5,'L',1,{c0:false});
 for(const e of [-1,1]){ctyRow(e,9042.5,9147.5,'L',e<0?4:0);ctyRow(e,9172.5,9500,'L',e<0?6:3)}
 // side streets
 const Z={6880:'A',7180:'M',7310:'M',7440:'M',7570:'M',7890:'U',8010:'U',8130:'U',8250:'U',8745:'S',9030:'L',9160:'L'};
 CROSS.forEach((c,i)=>{for(const e of [-1,1])ctySide(c,e,c===6880&&e>0?120:130,Z[c],i*2+(e>0?1:0))});
 ctyYards();ctyFront();ctyStreetLife();ctyPeople();ctySkyline();ctyVerge();ctyThinCars(n0);K.put()
}

// ---------- ../keep-up/world.js: materials and halos ----------

// ===== materials =====
// Each branch sets col (what it shows by itself: moon ambience, emission) and alb (what lamps and head lamps light up).
// Own ranges: 40-49 tunnels.js, 50-59 bridge.js, 60-89 city.js; blended (added light): 100-109 here, 110-119 tunnels, 120-129 bridge, 130-149 city.
const envPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec2 b;layout(location=2) in vec3 c;layout(location=3) in vec4 e;
uniform mat4 vp;uniform float time;out vec2 v;out vec3 w,co,lt;flat out int k;
void main(){w=a;v=b;co=c;lt=e.rgb*e.rgb*3.;k=int(e.a*255.+.5);vec3 p=a;if(k==2||k==22){float t=1.-clamp(b.y,0.,1.),f=dot(p.xy,vec2(.071,.093)),g=.55+.45*sin(time*.21+p.x*.004+p.y*.003);p.xy+=vec2(sin(time*1.27+f)+.4*sin(time*2.9+f*1.7),cos(time*1.05+f*.8))*.12*t*g;}gl_Position=vp*vec4(p,1.);}`,`
in vec2 v;in vec3 w,co,lt;flat in int k;
uniform sampler2D road,forest,bark,academy,signs,hall,city,refl,wref;
uniform vec3 eye,hp,hd;uniform vec4 car,bike,air,mir;uniform float brake,time,pass;uniform vec2 res;
out vec4 frag;
const float CITYZ=${cityZ.toFixed(2)},SEAZ=${seaZ.toFixed(2)};
float sq(float a){return a*a;}
float spot(vec2 k,float r){return exp(-dot(k,k)*r);}
float h1(float n){return fract(sin(n*91.17)*4375.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(41.63,12.93)))*3864.71);}
float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
float cone(vec2 d){float y=d.y;return smoothstep(1.6,3.3,y)*(1.-smoothstep(9.,37.,y))*exp(-sq(d.x/(1.95+.17*y)));}
vec3 facet(){vec3 n=normalize(cross(dFdx(w),dFdy(w)));return dot(n,eye-w)<0.?-n:n;}
// wet mirror: the scene seen in the road plane, stretched downward the way rain does it. rough 0 = puddle, 1 = damp asphalt
vec3 wetMirror(float rough,float jitter){
 vec2 p=gl_FragCoord.xy/res;p.x+=jitter*(.004+.012*rough);vec3 s=vec3(0.);float l=rough*3.2;
 for(int i=0;i<5;i++){float o=float(i)-1.;s+=textureLod(refl,p+vec2(jitter*.004*o,-(o*(.008+.034*rough))+jitter*.012),l).rgb;}
 return s*.2;}
float fresnel(vec3 n){return pow(1.-clamp(dot(normalize(eye-w),n),0.,1.),3.);}
${typeof GLSL_TUNNEL==='string'?GLSL_TUNNEL:''}
${typeof GLSL_BRIDGE==='string'?GLSL_BRIDGE:''}
${typeof GLSL_CITY==='string'?GLSL_CITY:''}
void main(){
if(pass>.5&&dot(mir.xyz,w)<mir.w+(pass>1.5?0.:.04))discard;
float d=length(w-eye);
vec3 col=co,alb=vec3(0.);float soft=1.,mist=1.;
if(k==1){
 float x=v.x,y=v.y,u=texture(road,v*.134).r,grain=texture(road,v*.79).r,b=texture(road,vec2(x*.852,y*.064)).r;
 float wtr=max(0.,(u*.78+grain*.22-.53)*3.),rou=.40+.61*u+.22*grain+.18*b;
 float under=step(${A.t1a}.,y)*step(y,${A.t1b}.)+step(${A.t2a}.,y)*step(y,${A.t2b}.),wd=smoothstep(4745.,4875.,y),br=step(${A.br0}.,y)*step(y,${A.br1}.),city=step(${A.ramp}.,y);
 vec2 D=vec2(x-car.x,y-car.y),E=vec2(x-bike.x,y-bike.y);
 vec3 a=mix(mix(vec3(.132,.158,.204),vec3(.18,.183,.19),under),vec3(.125,.135,.165),city);
 float hw=mix(4.76,6.75,wd),pw=max(.012,fwidth(x)),on=smoothstep(9.,16.,y)*(1.-co.b);
 a*=1.-.49*smoothstep(hw-.16,hw+1.7,abs(x))*(1.-city*.7)*step(-.5,co.r); // co.r -1: the Academy car park, no shoulders
 float paint=1.-smoothstep(.052-pw*.4,.061+pw,abs(abs(x)-.123)),line=1.-smoothstep(.06-pw*.4,.071+pw,abs(abs(x)-hw));
 float broken=wd*step(mod(y,12.),4.)*(1.-smoothstep(.055,.085+pw,abs(abs(x)-3.37)));
 a=mix(a,vec3(.9,.60,.161),paint*on*.83*smoothstep(${A.gate-4}.,${A.gate+6}.,y));a=mix(a,vec3(.61,.66,.68),on*max(line*(1.-city*.6),broken));
 // zebra and stop line
 float zeb=co.g*step(.5,fract(x*.8333))*step(abs(x),6.9);a=mix(a,vec3(.64,.67,.68),zeb*(.55+.45*grain));
 // tram rails on Meridian Street
 float rail=step(${A.city+40}.,y)*step(y,${A.c2a}.)*(1.-smoothstep(.035,.05+pw,abs(abs(abs(x)-1.72)-.72)));a=mix(a,vec3(.3,.33,.38),rail);
 float seam=br*smoothstep(17.82,17.97,mod(y,18.));a*=1.-.5*seam;
 // patched asphalt, tar snakes and manholes downtown
 if(city>.5){vec2 c=vec2(floor(x/3.37),floor(y/23.));float r=h2(c);a*=.86+.22*step(.5,r)*step(fract(y/23.),.3+.6*r)*(1.-paint);vec2 m=vec2(fract(x/3.37+.5)-.5,(fract(y/57.+floor(x/3.37)*.37)-.5)*16.9);a*=1.-.45*smoothstep(.15,.14,length(m))*(.6+.4*step(.5,fract(m.x*22.)));}
 float lanes=exp(-sq((abs(abs(x)-mix(2.34,1.72,wd))-.87)/.34))*.1;
 col=a*(rou-lanes)*(.73+.27*grain);
 alb=a*rou*1.25;
 float wet=(.5+wtr*1.1)*(1.-.62*under);
 vec3 n=vec3(0.,0.,1.);float F=.07+.9*fresnel(n);
 col+=wetMirror(clamp(1.-wtr*1.5-.25*under,0.,1.),(u-.5)*2.+(grain-.5))*F*wet*1.15;
 float reflectance=.31+wtr*.79;
 D.x-=car.z*D.y;E.x-=bike.z*E.y;
 col+=vec3(1.,.929,.736)*cone(D)*car.w*(.13+.31*u+.19*wtr);
 col+=vec3(.82,.9,1.)*cone(E)*bike.w*(.19+.24*u);
 col+=vec3(.93,.034,.009)*exp(-sq((abs(D.x)-.6)*2.7)-sq((D.y+3.)/3.7))*(.31+brake*.56)*reflectance;
 col+=vec3(1.,.055,.03)*exp(-sq(E.x*3.)-sq((E.y+1.5)/2.3))*bike.w*reflectance;
 float sh=(1.-.91*exp(-pow(abs(D.x)/1.08,4.)-pow(abs(D.y)/2.39,4.)))*(1.-.90*exp(-sq(E.x/.49)-sq(E.y/1.43))*bike.w);col*=sh;alb*=sh;
 soft=0.;
}else if(k==2||k==22){vec4 q=texture(forest,v);if(q.a<.33)discard;
 // 22 = crown set on a modelled trunk: the painted trunk inside the card is cut away so the real one shows
 if(k==22&&abs(v.x-.2325)<.034&&q.r>q.g*1.08)discard;
 col=q.rgb*(co*1.25+vec3(.10,.17,.25))+vec3(.005,.011,.018);alb=q.rgb*1.7;}
else if(k==3){float t=texture(bark,v).r;vec3 n=facet();col=co*t*(.62+vec3(.3,.42,.66)*max(0.,dot(n,vec3(-.46,-.7,.45))));alb=co*t*2.2;}
else if(k==4)col=texture(academy,v).rgb*co;
else if(k==5){float t=.47+.6*texture(road,v).r;col=co*t;alb=co*t*1.6;}
else if(k==6){col=texture(signs,v).rgb*co;alb=col*.8;}
else if(k==7){vec2 p=v-.5;col=co*(.45+exp(-dot(p,p)*8.)*.65);}
else if(k==8){float t=(.69+.33*texture(road,v).r)*(.72+.28*abs(cos(w.y*.524)));col=co*t;alb=co*t*1.5;}
else if(k==9){vec3 t=texture(hall,v).rgb;col=t*co+vec3(.022,.025,.054);alb=t*.6;}
else if(k==10||k==14){
 // rock and hillside: faceted rock where it is steep, duff and brush where it lies back. co = tint; wet streaks on faces
 vec3 nn=facet();nn=nn.z<0.?-nn:nn;vec2 p=nn.z>.82?w.xy:abs(nn.x)>abs(nn.y)?w.yz:w.xz;
 float a=texture(road,w.xy*.045).r,s2=texture(bark,vec2(p.y,p.x)*.09).r,t3=texture(road,p*.23).r,t4=texture(road,p*.047).r,t5=texture(road,p*.83).r;
 vec3 rock=mix(vec3(.2,.21,.25),vec3(.38,.34,.3),s2)*(.3+.95*t3)*(.55+.8*t4)*(.55+.9*t5)*(1.-.4*smoothstep(.78,1.,sin(w.z*2.1+t4*9.+a*4.)));
 nn=normalize(nn+(vec3(t3,t5,t4)-.5)*(k==10?.8:.5));
 float moss=smoothstep(.46,.66,vn2(w.xy*.33)*.6+t3*.5),lit=vn2(w.xy*2.3);
 vec3 duff=mix(vec3(.105,.085,.062),vec3(.062,.118,.07),moss)*(.5+.9*t3)*(.72+.5*lit)*(.75+.5*a);
 vec3 al=mix(rock,duff,k==10?0.:smoothstep(.56,.74,nn.z+(a-.5)*.34))*co;
 float moon=dot(nn,vec3(-.33,-.6,.73));moon=k==10?clamp(.42+.24*moon+(t3-.5)*.55+(t4-.5)*.6,.12,1.):max(0.,moon);
 col=al*(vec3(.36,.44,.62)+moon*vec3(.62,.74,1.02))+vec3(.007,.012,.021);alb=al*1.9;
}else if(k==15){vec4 q=texture(forest,v);if(q.a<.33)discard;col=q.rgb*co+vec3(.004,.008,.014);alb=q.rgb;}
else if(k==16){
 // board-formed concrete with rain streaks
 vec2 p=vec2(w.x+w.y,w.z);float a=texture(road,p*.27).r,st=texture(road,vec2(p.x*.8,p.y*.045)).r;
 float t=(.5+.52*a)*(.9+.1*step(.07,fract(w.z*.8)))*(.66+.5*st);col=co*t*.62;alb=co*t*1.5;
}else if(k==17){vec2 p=v-.5;float h=dot(p,p);if(h>.25)discard;col=co*(.4+1.5*exp(-h*13.));}
else if(k==18){
 // ashlar: coursed stone blocks (gate piers, parapets, the creek bridge). v in metres
 vec2 p=vec2(v.x/.62+.5*floor(v.y/.31),v.y/.31),f=fract(p);float r=h2(floor(p)),t=texture(road,v*.7).r,j=smoothstep(.0,.07,f.x)*smoothstep(1.,.93,f.x)*smoothstep(.0,.12,f.y)*smoothstep(1.,.88,f.y);
 vec3 a=co*(.62+.5*r)*(.55+.75*t)*(.45+.55*j);col=a*.5;alb=a*1.4;
}else if(k==19){
 // mown lawn and verge
 float t=texture(road,w.xy*.31).r,u=texture(road,w.xy*.043).r,st=step(.5,fract(v.x*.5))*.12;float wr=vn2(w.xy*.12);vec3 a=co*(.5+.7*t)*(.7+.6*u)*(1.-st)*(.75+.5*vn2(w.xy*3.1));a=mix(a,a*vec3(1.5,1.15,.7),smoothstep(.55,.8,wr)*.5);col=a*vec3(.95,1.08,1.3);alb=a*1.9;
}else if(k==21){
 // distant buildings. v = metres along the wall and up; co = wall tint, lights brighter near the street
 vec2 g=v/vec2(7.,6.2),c=floor(g),f=fract(g),fw=fwidth(g);float m=max(fw.x,fw.y),r=h2(c+floor(co.b*977.)),on=step(.52,r)*step(.18,f.x)*step(f.x,.86)*step(.2,f.y)*step(f.y,.8);
 float dk=step(.34,h2(vec2(c.y,floor(co.b*977.))));vec3 tint=mix(vec3(1.,.66,.32),vec3(.66,.82,1.),step(.74,h2(c.yx+3.)));
 float avg=.2*dk;on=mix(on*dk*(.45+.9*h2(c+9.)),avg,smoothstep(.55,1.3,m));
 col=co*(.6+.5*smoothstep(0.,90.,v.y))+tint*on*1.5+vec3(.42,.21,.085)*exp(-v.y/16.);soft=0.;
}else if(k==23){
 // the bay from above. v = metres across the view and away from it; city lights drawn out toward the eye, wind lanes, glints
 vec2 e=w.xy-eye.xy;float az=atan(e.x,e.y),dd=length(e),shore=clamp(1.-(200.-v.y)/1500.,0.,1.);
 float st=vn2(vec2(az*150.,dd*.004))*.7+vn2(vec2(az*390.,dd*.009))*.4;st=pow(st,2.6)*.8;
 float town=exp(-sq((v.x-120.)/620.)),rip=.75+.5*vn2(vec2(az*60.,log(dd)*70.));
 float lane=vn2(w.xy*vec2(.0021,.0052)+time*.004)*.6+vn2(w.xy*vec2(.009,.017))*.4;
 col=mix(vec3(.030,.044,.083),vec3(.062,.085,.150),smoothstep(.3,.75,lane))*(.85+.4*shore);
 col+=mix(vec3(1.,.55,.22),vec3(.6,.75,1.),step(.72,vn2(vec2(az*170.,3.))))*st*rip*shore*shore*(.14+.95*town)*1.35;
 col+=vec3(.20,.24,.34)*smoothstep(.955,1.,h2(floor(vec2(az*700.,log(dd)*420.))))*(.12+.3*shore)*smoothstep(3600.,900.,dd);
 col=mix(col,air.rgb*1.15,.75*(1.-smoothstep(330.,900.,dd)));soft=0.;
}else if(k==24){
 // far wooded slopes: crowns as grain, moonlit on one side, sinking into mist near by and far off
 float dd=length(w-eye);vec3 n=facet();vec2 p=w.xy*.035;float t=vn2(p)*.5+vn2(p*2.7)*.3+vn2(p*6.1)*.2,ml=max(0.,dot(n,normalize(vec3(-.5,-.75,.55))));
 t=mix(t,.5,smoothstep(1200.,3200.,dd));
 col=co*(.45+.85*t)*(.5+1.1*ml);float hz=smoothstep(900.,6800.,dd),ms=(1.-smoothstep(250.,900.,dd))*.92;
 col=mix(col,vec3(.062,.080,.142),smoothstep(500.,2300.,dd)*.62);col=mix(col,vec3(.085,.105,.185),hz*.72);col=mix(col,air.rgb*1.04,ms);
 col=mix(col,vec3(.25,.155,.115),.34*exp(-max(0.,w.z+250.)/110.)*smoothstep(1800.,3000.,dd));soft=0.;
}else if(k==25){
 // wet yard: packed gravel and old asphalt with standing water. v in metres, co tint
 float a=texture(road,w.xy*.11).r,g2=texture(road,w.xy*.9).r,s3=vn2(w.xy*.16)*.65+vn2(w.xy*.5)*.35,pud=smoothstep(.56,.64,s3),dm=smoothstep(.40,.58,s3);
 vec3 al=co*(.45+.75*g2)*(.6+.7*a)*(1.-.45*dm);col=al*.55;alb=al*1.7*(1.-.6*pud);
 col+=wetMirror(1.-pud,(g2-.5)*2.)*(.08+.8*fresnel(vec3(0.,0.,1.)))*(.25+1.1*pud);
}else if(k==26){
 // clipped yew: leaf grain, darker in the hollows
 vec2 p=vec2(w.x+w.y,w.z*1.3);float g=vn2(p*9.)*.5+vn2(p*23.)*.5,o=vn2(p*1.9);vec3 a=co*(.35+1.1*g)*(.6+.7*o);col=a*vec3(.9,1.05,1.25)*(.7+.5*max(0.,facet().z));alb=a*2.1;
}else if(k==30){
 // the Academy's brick, laid and coloured as in the quad (../../courtyard/shaders.js brick()): running bond with a row of headers every fourth
 // course, brown-red, thin pale joints; a touch smaller than there, since these walls are seen from nearer. v = metres along the wall and up; co = moonlight on it
 float fw=max(fwidth(v.x),fwidth(v.y)),row=floor(v.y/.068),hd=mod(row,4.)<1.?1.:0.,bw=mix(.2,.1,hd);vec2 q=vec2(v.x/bw+mod(row,2.)*.5,v.y/.068),f=fract(q),id=floor(q);
 float j=min(min(f.x,1.-f.x)*bw,min(f.y,1.-f.y)*.068),fr=smoothstep(.012,.05,fw),m=mix(smoothstep(.0015-fw*.3,.0065+fw*.5,j),.86,fr),r=mix(h2(id*1.7+9.),.5,fr*.8);
 vec3 b=mix(vec3(.102,.043,.031),vec3(.150,.069,.048),r);b=mix(b,vec3(.058,.034,.031),step(.93,h2(id+3.))*(1.-fr*.7)*.8);b*=.82+.36*(vn2(v*6.)*.6+vn2(v*13.)*.4);b=mix(vec3(.152,.134,.112),b,m);
 b*=.74+.5*(vn2(w.xy*.31+w.z*.43)*.6+vn2(vec2(w.x-w.y,w.z)*1.9)*.4);b*=mix(vec3(1.),vec3(.72,.8,.72),smoothstep(1.3,0.,w.z)*.6);
 vec3 n=facet();col=b*co*(1.05+.35*n.z+.6*max(0.,dot(n,normalize(vec3(-.4,.62,.68)))));alb=b*1.5;
}else if(k==31){
 // slate in rows of 20 cm, a little wet. v = metres along the roof and up the slope
 float fw=max(fwidth(v.x),fwidth(v.y)),row=floor(v.y/.2),far=smoothstep(.03,.12,fw);vec2 q=vec2(v.x/.24+mod(row,2.)*.5,v.y/.2),f=fract(q);
 vec3 b=mix(vec3(.085,.10,.125),vec3(.16,.17,.19),mix(h2(floor(q)),.5,far))*(.75+.4*vn2(v*1.3));b*=mix(.6+.4*smoothstep(0.,.2,f.y),.9,far);
 vec3 n=facet();col=b*co*(.8+1.1*max(0.,n.z))+vec3(.03,.04,.07)*fresnel(n)*1.6;alb=b*1.6;
}else if(k==32){
 // a window: stone-mullioned lights or a white sash; a lit room behind, or the night in the glass. v = metres from its lower left; co = width, height, 1 lit + 2 transom + 4 sash
 float W=co.x,H=co.y,fl=co.z;bool lit=mod(fl,2.)>.5,tr=mod(floor(fl*.5),2.)>.5,sash=fl>3.5;vec2 p=v;float fw=max(fwidth(p.x),fwidth(p.y));
 float n=sash?3.:max(1.,floor(W/.56+.5)),cw=W/n,bw=sash?.022:.04,dx=abs(fract(p.x/cw+.5)-.5)*cw,dy=min(p.y,H-p.y);
 float rh=sash?H/4.:H*.62,ry=sash?abs(fract(p.y/rh+.5)-.5)*rh:tr?abs(p.y-rh):9.;
 float bar=max(smoothstep(bw+fw,bw-fw,min(dx,ry)),smoothstep(bw*1.6+fw,bw*1.6-fw,dy));bar=mix(bar,min(1.,(2.*bw/cw+2.*bw/max(rh,.3))*1.3),smoothstep(bw*.6,bw*2.5,fw));
 float s1=h2(floor(w.xy*.37)+floor(w.z*.4)),lead=sash?0.:(1.-smoothstep(.006,.016+fw,min(abs(fract((p.x+p.y*.62)/.15+.5)-.5),abs(fract((p.x-p.y*.62)/.15+.5)-.5))*.15))*(1.-smoothstep(.004,.02,fw));
 vec3 g;
 if(lit){vec3 c=mix(vec3(1.,.46,.14),vec3(1.,.68,.34),smoothstep(0.,H,p.y)*.8+.2*s1);c*=.62+.5*s1;c*=.8+.35*vn2(p*2.6+w.xy*.3);
  float cur=step(.45,h2(floor(w.xy*.37)+3.)),ct=h2(floor(w.xy*.37)+7.);c*=mix(vec3(1.),mix(ct<.3?vec3(.9,.16,.08):ct<.5?vec3(.2,.5,.16):vec3(.5,.3,.14),vec3(1.),smoothstep(0.,.22*W,min(p.x,W-p.x))),cur);c*=1.-.35*smoothstep(H*.38,0.,p.y);g=c*(1.-.45*lead)*1.25;}
 else g=vec3(.012,.016,.03)+vec3(.05,.065,.11)*fresnel(facet())+vec3(.015,.012,.01)*vn2(p*3.);
 vec3 fc=sash?vec3(.42,.40,.36):vec3(.2,.18,.15);
 col=mix(g,fc*(lit?.12:.25),bar);alb=fc*bar*1.4;
}else if(k==33){
 // the clock: a cream dial lit from behind, the hours as strokes, black hands at eleven. v = -1..1 across the dial
 float r=length(v);if(r>1.)discard;float fw=fwidth(r)+.004,a=atan(v.x,v.y),seg=6.28319/12.;
 float hm=abs(fract(a/seg+.5)-.5)*seg*r,tick=smoothstep(.05+fw,.05-fw,hm)*smoothstep(.72,.74,r)*smoothstep(.9,.88,r);
 vec2 hd=vec2(-.5,.866);float hh=abs(v.x*hd.y-v.y*hd.x),ht=dot(v,hd),hand=smoothstep(.055+fw,.055-fw,hh)*step(-.12,ht)*step(ht,.48);
 float mn=smoothstep(.035+fw,.035-fw,abs(v.x))*step(-.14,v.y)*step(v.y,.7);
 vec3 c=vec3(1.,.78,.47)*(1.05-.3*r*r);c*=1.-.92*max(tick,max(hand,mn));c*=1.-.6*smoothstep(.92,.98,r);col=c*1.15;
}else if(k==34){
 // gilding: dial rings, the finial, the crest
 vec3 n=facet();vec3 b=vec3(.55,.36,.12);col=b*(.16+.3*max(0.,n.z))+vec3(.5,.38,.2)*fresnel(n);alb=b*2.2;
}else if(k==20){col=co;soft=.35;} // flat colour with its own haze: distant hills, vista
else if(k>=40&&k<50){${typeof GLSL_TUNNEL==='string'?'matTunnel(col,alb,soft);':''}}
else if(k>=50&&k<60){${typeof GLSL_BRIDGE==='string'?'matBridge(col,alb,soft);':''}}
else if(k>=60&&k<90){${typeof GLSL_CITY==='string'?'matCity(col,alb,soft);':''}}
else if(k==100||k==108){vec2 p=v-.5;col=co*smoothstep(.25,0.,dot(p,p));} // soft round haze
else if(k==101){ // lying mist: v.x along, v.y up; drifts
 float n=texture(road,vec2(w.x+w.y,w.z*2.)*.011+vec2(time*.004,0.)).r,m=texture(road,vec2(w.x-w.y,w.z*3.)*.027-vec2(time*.009,0.)).r;
 col=co*smoothstep(0.,.4,v.x)*smoothstep(1.,.6,v.x)*smoothstep(0.,.35,v.y)*smoothstep(1.,.3,v.y)*smoothstep(.55,1.25,n+m)*smoothstep(3.,22.,d);
}else if(k==102||k==109){ // light shaft below a lamp: v.x across -1..1, v.y 0 at the lamp
 col=co*exp(-sq(v.x*1.9))*sq(1.-v.y)*smoothstep(2.,14.,d);
}else if(k==103){ // falling water
 float n=texture(road,vec2(v.x*1.7,v.y*.35-time*.35)).r,m=texture(road,vec2(v.x*5.,v.y*.9-time*.6)).r;col=co*smoothstep(.35,.95,n*.7+m*.5)*smoothstep(0.,.18,v.x)*smoothstep(1.,.82,v.x);
}
else if(k>=110&&k<120){${typeof GLSL_TUNNEL==='string'?'addTunnel(col);':''}}
else if(k>=120&&k<130){${typeof GLSL_BRIDGE==='string'?'addBridge(col);':''}}
else if(k>=130){${typeof GLSL_CITY==='string'?'addCity(col);':''}}
if(k<100&&k!=7&&k!=17){
 col+=alb*lt;
 if(k!=1){vec3 H=w-hp;float hl=length(H),ca=dot(H,hd)/hl;
  bool lf=k==2||k==15||k==22;vec3 n=lf?vec3(0.):facet();float nd=lf?.62:.2+.8*abs(dot(n,H/hl));
  col+=alb*vec3(1.,.93,.76)*car.w*nd*(smoothstep(.80,.985,ca)+.16*smoothstep(.45,.9,ca))*(lf||k==3?2.3:1.6)/(1.+hl*hl*.0016)*smoothstep(1.5,4.,hl);}
}
float far=air.a,near=smoothstep(7.,far,d),deep=1.-exp(-d/(far*1.25));
float fog=mix(deep*.35,max(near,0.),soft);
if(k==1)fog=near;if(k==20||k==21||k==23||k==24)fog=0.;
if(k==14||k==15||k==10)fog=mix(near,deep,.55);
if(k==7||k==17)fog*=.55;
if(k>=40&&k<100)fog=mix(deep*.3,deep,soft);
if(k==4||k==9)fog=.043;if(k>=30&&k<=34)fog=.025+.42*deep;
if((k==2||k==3||k==22)&&d>far-12.){if(d>far+8.)discard;fog=mix(fog,1.,smoothstep(far-12.,far+8.,d));}
if(k==1){col*=1.-.5*smoothstep(8770.,8885.,v.y);float m=max(col.r,max(col.g,col.b));col*=m>.5?(.5+(m-.5)/(1.+(m-.5)*2.1))/m:1.;}
if(k>=100){frag=vec4(col*(k==108||k==109?1.:1.-fog*.9),1.);return;}
frag=vec4(mix(col,air.rgb,fog*.92),1.);}`);

// ===== halos: depth-tested, so hills, walls and towers hide the lamps behind them =====
const haloPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec2 b;layout(location=2) in vec3 c;layout(location=3) in vec4 e;
uniform mat4 vp;uniform vec3 eye;uniform vec4 mir;uniform float focus,s,far,pass;out vec2 v;out vec3 co;
void main(){v=b;co=c;float d=length(a-eye);vec3 p=a+(eye-a)/d*min(.5,d*.2);vec4 q=vp*vec4(p,1.);
 float lim=e.y>0.?e.y:far*2.6,r=e.x*focus/q.w,m=.0078,g=max(r,m);co*=clamp(r/m*1.6,.5,1.)*(1.-smoothstep(lim*.55,lim,d));
 if(s<e.z||s>e.w||q.w<.4||d>lim||pass>.5&&dot(mir.xyz,a)<mir.w){gl_Position=vec4(2.,2.,2.,1.);return;}
 g=min(g,.5);gl_Position=q+vec4(b*vec2(g*.5625,g)*q.w,0.,0.);}`,`in vec2 v;in vec3 co;out vec4 frag;void main(){float d=dot(v,v);if(d>1.)discard;float r=sqrt(d);frag=vec4(co*(.62*exp(-d*38.)+.26*exp(-r*7.)+.05*(1.-r))*(1.-d),1.);}`);
let chunks=[],halo,haloN=0,sceneInfo;
const beacons=[]; // racekit's 2D halo list: empty here, every lamp is drawn by haloPr
function buildHalos(gs){
 const f=new Float32Array(gs.length*6*12);let i=0;
 for(const g of gs)for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){f.set([...g.p,x,y,...g.c,g.r,g.range,g.from,g.to],i);i+=12}
 halo=gl.createVertexArray();gl.bindVertexArray(halo);buff(f);attr(0,3,gl.FLOAT,48,0);attr(1,2,gl.FLOAT,48,12);attr(2,3,gl.FLOAT,48,20);attr(3,4,gl.FLOAT,48,32);gl.bindVertexArray(null);haloN=gs.length*6
}

// ===== sky: painted cloud from the bay sheet, haze at the horizon and the glow of the city =====
const skyPr=program(full,`in vec2 uv;uniform sampler2D bay;uniform vec3 f,r,t,cg;uniform vec4 air;out vec4 frag;
void main(){vec2 k=uv*2.-1.;vec3 d=normalize(f+r*k.x+t*k.y);float x=fract(.71+atan(d.x,d.y)/3.14159);float tw=step(x,.5);if(x<.5)x=1.-x;
 vec3 c=textureLod(bay,vec2(min(x,.997),clamp(.285-d.z*.6,.0,.285)),0.).rgb*.88;
 vec2 mq=vec2(x,clamp(.285-d.z*.6,.0,.285));c=mix(c,textureLod(bay,mq-vec2(.2,0.),0.).rgb*.88,tw*smoothstep(.1,.045,length((mq-vec2(.872,.112))*vec2(1.78,1.))));
 float z=max(d.z,0.);vec3 haze=air.rgb*.96;
 float to=pow(clamp(dot(normalize(d.xy+1e-5),cg.xy),0.,1.),5.);haze+=vec3(.36,.19,.1)*cg.z*to*exp(-z*8.);
 c=mix(c,haze,clamp(exp(-z*8.5)*1.02,0.,1.));frag=vec4(c,1.);}`);
// ===== Scorpio's own: where Keep Up's downtown stands in this road's world, what of it is kept, and how it is drawn =====
// Keep Up's metre 8745 (its cross street before Altair) is the crossing of Kessler Street and Orpheus's street. Union Street, ridden from there the
// way Leo's race leaves the square (ku falling), is this road's last stretch: world.js lays the road along it (KCITY.place, KCITY.toS). One rigid
// step, MK (a turn about the vertical and a move), takes everything of Keep Up's into this road's world; MKi takes it back.
const KX={c:8745,cut:8736.5,far:7960,R:150,south:-480,east:290,skyA:-30,skyB:50};
let MK=null,MKi=null,PHI=0,DZ=0,MASK=null,ready=false;
const NAMES=['road','forest','bark','academy','signs','hall','city','refl','wref'];
function place(p,h){const o=kAt(KX.c);PHI=h-(kHeading(KX.c)+PI);DZ=p[2]-o[2];
 MK=mm(tr(p),mm(rz(-PHI),tr([-o[0],-o[1],-o[2]])));MKi=mm(tr(o),mm(rz(PHI),tr([-p[0],-p[1],-p[2]])));mask()}
const toS=p=>mv(MK,p).slice(0,3),toK=p=>mv(MKi,p).slice(0,3),turnK=d=>{const c=cos(PHI),s=sin(PHI);return [d[0]*c-d[1]*s,d[0]*s+d[1]*c,d[2]]};
// What is kept: Union Street from the crossing back to ku 7960 and 150 m either side of it (the square, City Hall, the rows of houses facing it).
// Not what is past the crossing (that is Kessler Street here, Gemini's), and not the houses down the cross street (Orpheus's street and Canal
// Street are this road's own). A grid of 8 m cells over Keep Up's ground says which; the crossing is cut exactly, along its own line.
const ROADS=[];
function mask(){
 ROADS.length=0;for(let s=KX.far-40;s<=KX.c+20;s+=4)ROADS.push([s,kAt(s)]);
 const o=kAt(KX.c),h=kHeading(KX.c),R=KX.R,c=8;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const [,p] of ROADS){x0=min(x0,p[0]);x1=max(x1,p[0]);y0=min(y0,p[1]);y1=max(y1,p[1])}
 x0-=R+c;y0-=R+c;const nx=Math.ceil((x1+R+c-x0)/c),ny=Math.ceil((y1+R+c-y0)/c),g=new Uint8Array(nx*ny);
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=x0+(i+.5)*c,y=y0+(j+.5)*c;let b=1e18,bs=0;for(const [s,p] of ROADS){const d=(p[0]-x)**2+(p[1]-y)**2;if(d<b){b=d;bs=s}}g[j*nx+i]=sqrt(b)<R&&bs>KX.far?1:0}
 MASK={x0,y0,c,nx,ny,g,o,d:[sin(h),cos(h)]}}
function keepPt(x,y){const M=MASK;if(!M)return true;const dx=x-M.o[0],dy=y-M.o[1],al=dx*M.d[0]+dy*M.d[1],ac=dx*M.d[1]-dy*M.d[0];
 if(al>KX.cut-KX.c||al>-40&&abs(ac)>40.5)return false;
 // south of the docks there is nothing of Gemini's but the towers far to the south-east and the harbour: there Keep Up's downtown stands whole,
 // down Union Street and beyond, its skyline too (what Leo shows behind City Hall)
 const S=mv(MK,[x,y,0,1]);if(S[1]<KX.south&&S[0]<KX.east)return true;
 const i=floor((x-M.x0)/M.c),j=floor((y-M.y0)/M.c);return i>=0&&j>=0&&i<M.nx&&j<M.ny&&M.g[j*M.nx+i]===1}
// the kit's chunks keep only the triangles whose middle is kept (9 numbers to a corner, 3 corners to a triangle)
function KEEP(b,n){const out=new Float32Array(n);let m=0;
 for(let t=0;t<n;t+=27)if(keepPt((b[t]+b[t+9]+b[t+18])/3,(b[t+1]+b[t+10]+b[t+19])/3)){out.set(b.subarray(t,t+27),m);m+=27}
 return out.subarray(0,m)}
// is a point of this road's world on kept ground (scorpio.js: Gemini's ground and middle distance make way for it)
const inside=(x,y)=>{const p=toK([x,y,0]);return keepPt(p[0],p[1])};
const roadDist=p=>{let b=1e18;for(const [,q] of ROADS)b=min(b,(q[0]-p[0])**2+(q[1]-p[1])**2);return sqrt(b)};
// Builds all of Keep Up's downtown in Keep Up's own order (each house takes its look from its place in that order, so the square's houses are the
// ones Keep Up and Leo show), keeping only the kept part. Then its lamps that reach the carriageway go into world.js's lamps (the road is this
// road's surface, lit by world.js), and its cars at the kerbs into world.js's parked cars.
function build(){
 const T=performance.now();
 texture('city',paintCity());if(aniso){gl.bindTexture(gl.TEXTURE_2D,textures.city);gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,4)}
 buildCity();
 sceneInfo=K.done();chunks=sceneInfo.chunks;for(const c of chunks)c.cS=toS(c.c);
 const gs=sceneInfo.glows.filter(g=>keepPt(g.p[0],g.p[1])).map(g=>({...g,from:-1e9,to:1e9}));buildHalos(gs);
 let nl=0;for(const l of sceneInfo.lampList){const p=l.p;if(p[2]-cityZ>11||!keepPt(p[0],p[1])||roadDist(p)>KX.lampReach)continue;
  const n=max(...l.c);if(n<.05)continue;lamp(toS(p),mul(l.c,1/n),KX.lampPower*n,l.R*1.1);nl++}
 // as in Leo (places.js clearKerbs): nobody parks along the square where the cars will stand in a fan at 11:45
 let np=0;for(const c of PARKED){const p=c.p||kAt(c.s,c.x),h=c.p?c.h:kHeading(c.s)+(c.turn||0);if(!keepPt(p[0],p[1])||c.s!==undefined&&abs(c.s-8470)<30&&abs(c.x)<9)continue;
  const m=CARMESH[c.mesh];if(!m)continue;const paint=c.paint===0?[.42,.02,.02]:paintOf(c.paint||'black'),P=toS(p),H=h+PHI;
  parkedCars.push({p:[P[0],P[1],P[2]+.7],m:mm(tr(P),rz(-H)),mesh:c.mesh,paint});np++}
 ready=true;
 return {ms:round(performance.now()-T),quads:sceneInfo.quads,chunks:chunks.length,glows:gs.length,lamps:nl,parked:np}}
KX.lampPower=26;KX.lampReach=24;
// Keep Up's night sky (its painted cloud and moon) over Union Street and the square, as Leo has it. It comes in over the last 30 m of Kessler
// Street and the first 50 m past the crossing, while the street's houses close round; Gemini's sky stays over the docks.
function sky(mir){
 if(!ready)return;const E=toK(eye),d=MASK.d,al=(E[0]-MASK.o[0])*d[0]+(E[1]-MASK.o[1])*d[1],f=sm(KX.skyA,KX.skyB,-al);if(f<=0)return;
 const u=use(skyPr,['bay']),R=v=>{const w=turnK(v);if(mir)w[2]=-w[2];return w};
 gl.uniform3fv(u.f,mul(R(fwd),focus));gl.uniform3fv(u.r,mul(R(right),16/9));gl.uniform3fv(u.t,R(topV));gl.uniform4f(u.air,...AIRK);
 const c=kAt(8000),g=unit([c[0]-E[0],c[1]-E[1]]);gl.uniform3f(u.cg,g[0],g[1],1.15);
 gl.enable(gl.BLEND);gl.blendColor(0,0,0,f);gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA);gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ZERO)}
// Drawn inside world.js's pass (the frame and the wet road's mirror), after world.js's own pieces: Keep Up's materials with Keep Up's air
// (downtown: 520 m, the city's blue-grey), the lit halos after.
const AIRK=[.112,.1,.145,520];
function draw(M,clip,far,t,cw,hp,hd){
 if(!ready)return;const mir=clip>-900,E=mir?[eye[0],eye[1],2*clip-eye[2]]:eye,Ek=toK(E),VPk=mm(M,MK),list=[];
 for(const c of chunks){if(mir&&c.flat)continue;const d=hypot(c.cS[0]-E[0],c.cS[1]-E[1],c.cS[2]-E[2])-c.rad;if(d>(c.far||AIRK[3]+25)*(mir?.8:1)||mir&&d>far*1.4)continue;
  if(!(testing&&window.nocull)&&!inView(c.cS,c.rad,mir?clip:undefined))continue;c.z=d;list.push(c)}
 list.sort((a,b)=>a.z-b.z);
 textures.refl=mir||!(scene.width>640)?blank:textures.mirror;textures.wref=blank;
 const u=use(envPr,NAMES);gl.uniformMatrix4fv(u.vp,false,VPk);gl.uniform3fv(u.eye,Ek);
 gl.uniform4f(u.car,0,-1e5,0,cw);gl.uniform4f(u.bike,0,-1e5,0,0);gl.uniform1f(u.brake,0);gl.uniform1f(u.time,t);gl.uniform1f(u.pass,mir?1:0);
 gl.uniform4f(u.air,...AIRK);const pl=[0,0,1,mir?clip-DZ:-1e9];gl.uniform4fv(u.mir,pl);gl.uniform2f(u.res,mir?640:scene.width,mir?360:scene.height);
 gl.uniform3fv(u.hp,toK(hp));gl.uniform3fv(u.hd,turnK(hd));
 for(const c of list)if(!c.blend){gl.bindVertexArray(c.vao);gl.drawArrays(gl.TRIANGLES,0,c.n)}
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);
 for(const c of list)if(c.blend){gl.bindVertexArray(c.vao);gl.drawArrays(gl.TRIANGLES,0,c.n)}
 const v=use(haloPr);gl.uniformMatrix4fv(v.vp,false,VPk);gl.uniform3fv(v.eye,Ek);gl.uniform4fv(v.mir,pl);gl.uniform1f(v.focus,focus);gl.uniform1f(v.s,0);gl.uniform1f(v.far,AIRK[3]);gl.uniform1f(v.pass,mir?1:0);
 gl.bindVertexArray(halo);gl.drawArrays(gl.TRIANGLES,0,haloN);
 gl.disable(gl.BLEND);gl.depthMask(true);gl.bindVertexArray(null)}
return {c:KX.c,cityZ,kAt,kHeading,place,toS,toK,inside,keepPt,build,draw,sky,KX,get info(){return sceneInfo&&{quads:sceneInfo.quads,chunks:chunks.length}}};
})();
