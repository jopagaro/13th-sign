// ---------- LEO: Keep Up's road (../keep-up/route.js, copied: its marks, bends, grades, widths, air), without its race. ----------
// Keep Up's own pieces (academy, tunnels, bridge, city, world, pass) are built along this line, unchanged; line.js puts Leo's race on top of it.
// ---------- KEEP UP: the road itself. Everything else reads its shape from here. ----------
// Marks along the road, in metres from the start line on the lane outside the Academy's Lodge Gate.
// KU: 1 while Keep Up's line is the one at(), heading() and height() read (see line.js). Declared first: Keep Up's files call at() as they load.
let KU=1;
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
