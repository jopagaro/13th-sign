// ---------- THE REGENTS: the road itself. Everything else reads its shape from here. ----------
// Marks along the road, in metres from the start line on the avenue, just past the forecourt in front of Main's east front (../../docs/CAMPUS.md).
// A.gate: the Front Gates, 392 m from the steps (36 m from the steps to the start), as on the map and in Sagittarius. The playing field is inside them.
const A={gate:356,wood:440,h1a:1190,h1b:1305,h2a:1480,h2b:1595,br0:1800,br1:1860,mill:2060,giant:2330,h3a:2450,h3b:2565,point:2640,h4a:2830,h4b:2945,open:3000,coast:3900,village:4420,fin:4700,stop:4825,end:5000};
const roadStart=-156,roadEnd=A.end,finish=A.fin;
// Behind the start (s < 0) the road is the school's own drive, which the four cars take to the grid: from the student car park (s -156) south through
// the Lodge Gate (s -129.7, campus (0, -57)), left along the outside of the car park wall (y -64.9), left again north through faculty parking
// (x 52.8), and right across the forecourt into the avenue (y -5.8). The Lodge Gate's other road, the redwood lane, goes on south to the city: that is
// Friday's road (Keep Up, Going Home); this one leaves by the Front Gates. Campus (X, Y) of the road: X = 74.5 + world y, Y = -5.8 - world x.
const DRIVE=[[-131.1,-115.1,-90],[-81.7,-65.7,-90],[-32,-6,90]],DRIVE0=90,CAMPUS0=[74.5,-5.8];
// [from, to, degrees]: a bend eased in and out. Positive turns right.
const bends=[[130,260,-34],[330,450,42],[560,680,-62],[735,860,80],[920,1020,-46],[1060,1130,20],[A.h1a,A.h1b,158],[1345,1430,-16],[A.h2a,A.h2b,-162],[1670,1760,36],[1890,1990,-70],[2050,2160,80],[2215,2290,-28],
 [A.h3a,A.h3b,-150],[A.h4a,A.h4b,148],[3010,3110,-52],[3180,3295,68],[3375,3480,-60],[3570,3670,46],[3745,3860,-30],[3990,4110,24],[4260,4360,-16]];
const grades=[[-150,0],[60,0],[110,-2],[300,-2.5],[430,-4],[560,-6.5],[1112,-7],[1190,-8.5],[1305,-7],[1480,-8.5],[1595,-6.5],[1726,-5],[1780,-1.2],[1882,-1.2],[1921,-5.5],[2054,-6],[2276,-5.5],[2450,-8],[2565,-6],[2629,-3],[2720,-3],[2830,-8],[2945,-8],[3150,-9],[3525,-8.5],[3775,-7],[3987,-4.4],[4261,-3.4],[4459,-1.4],[4574,-.5],[4730,0],[A.end,0]];
const track=[],HD=new Float64Array(roadEnd-roadStart+4);
{
 const G=new Float64Array(HD.length);let gi=0;
 for(let i=0;i<HD.length;i++){
  const s=i+roadStart;let h=DRIVE0;for(const [a,b,d] of [...DRIVE,...bends])if(s>a)h+=d*sm(a,b,s);HD[i]=h*PI/180;
  while(gi<grades.length-2&&s>grades[gi+1][0])gi++;G[i]=mix(grades[gi][1],grades[gi+1][1],clamp((s-grades[gi][0])/(grades[gi+1][0]-grades[gi][0])))*.01
 }
 const g=i=>{let t=0;for(let k=-20;k<=20;k++)t+=G[clamp(i+k,0,G.length-1)];return t/41};
 const P=[[0,0,0]];for(let i=0;i<HD.length-2;i++){const h=(HD[i]+HD[i+1])/2,p=P[i];P.push([p[0]+sin(h),p[1]+cos(h),p[2]+g(i)])}
 // the sea is z = 0 and the village street stands 7 m above it
 const o=P[-roadStart],z1=P[P.length-1][2];for(const p of P)track.push([p[0]-o[0],p[1]-o[1],p[2]-z1+4.4])
}
function heading(s){s=clamp(s-roadStart,0,HD.length-2);const i=floor(s);return mix(HD[i],HD[i+1],s-i)}
function height(s){s=clamp(s-roadStart,0,track.length-2);const i=floor(s);return mix(track[i][2],track[i+1][2],s-i)}
function at(s,x=0,z=0){const i=clamp(floor(s)-roadStart,0,track.length-2),a=track[i],b=track[i+1],q=clamp(s-roadStart,0,track.length-2)-i;return [mix(a[0],b[0],q)+x*(b[1]-a[1]),mix(a[1],b[1],q)-x*(b[0]-a[0]),mix(a[2],b[2],q)+z]}
const surface=(s,x,yaw)=>mm(tr(at(s,x)),mm(rz(-heading(s)-yaw),rx(atan((height(s+1)-height(s-1))*.5))));
