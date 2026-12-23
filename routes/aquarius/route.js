// ---------- AQUARIUS: the road itself. Everything else reads its shape from here ----------
// Sunday 15 October 2006. From Naomi's garage in the Boatyards (an old boatyard on the bay shore, below Blackwood Pass, near the tunnels), up the
// mountain through the redwoods, over the open ridge (the view: the whole bay and the bridge), and down the far side to join the bay road at Hale Farm, then Ellery Cove.
// One line of metres, s:
//   roadStart to A.yard0   the drive in (not raced): the shore road along the bay from the foot of the pass, the water on the right, past the boatyard's
//                          sheds and slipways; at A.corner it turns left up the boatyard lane, the boat basin on the right
//   A.yard0 to A.yard1     the garage straight: Naomi's yard and garage on the left (x < 0), the cones in the yard
//   0 to A.fin             the race, uphill: Lower Grade, the redwoods and their switchbacks, the Shoulder, the open Ridge, the summit
//   A.fin to A.J           down the bay side (the drive after): switchbacks among oaks and dry grass
//   A.J to roadEnd         the bay road of Saturday's race (../regents/route.js), from Hale Farm (its 3000) down to Ellery Cove; the same metres
//                          plus OFF, the same world: the Cove is where Saturday left it
// World axes: x east, y north, z up, metres; the sea is z = 0. The world is the Regents page's: its far shore, city and bridge stand where they stood.
const OFF=2800;
const A={corner:-300,yard0:-150,yard1:40,door:-62,lean:720,theo:1760,view:3160,fin:4000,stop:4058,J:5800,hale:6600,coast:6700,village:7220,park:7572,end:7800};
const roadStart=-1300,roadEnd=A.end;let finish=A.fin;   // finish: the line of the race; the ride down after it lets it go (story.js)
// ----- Saturday's bay road, as ../regents/route.js lays it (the same numbers), for the part from Hale Farm on -----
const REG=(()=>{
 const RA={h1a:1190,h1b:1305,h2a:1480,h2b:1595,h3a:2450,h3b:2565,h4a:2830,h4b:2945,end:5000},rs=-156;
 const DRIVE=[[-131.1,-115.1,-90],[-81.7,-65.7,-90],[-32,-6,90]],DRIVE0=90;
 const bends=[[130,260,-34],[330,450,42],[560,680,-62],[735,860,80],[920,1020,-46],[1060,1130,20],[RA.h1a,RA.h1b,158],[1345,1430,-16],[RA.h2a,RA.h2b,-162],[1670,1760,36],[1890,1990,-70],[2050,2160,80],[2215,2290,-28],
  [RA.h3a,RA.h3b,-150],[RA.h4a,RA.h4b,148],[3010,3110,-52],[3180,3295,68],[3375,3480,-60],[3570,3670,46],[3745,3860,-30],[3990,4110,24],[4260,4360,-16]];
 const grades=[[-150,0],[60,0],[110,-2],[300,-2.5],[430,-4],[560,-6.5],[1112,-7],[1190,-8.5],[1305,-7],[1480,-8.5],[1595,-6.5],[1726,-5],[1780,-1.2],[1882,-1.2],[1921,-5.5],[2054,-6],[2276,-5.5],[2450,-8],[2565,-6],[2629,-3],[2720,-3],[2830,-8],[2945,-8],[3150,-9],[3525,-8.5],[3775,-7],[3987,-4.4],[4261,-3.4],[4459,-1.4],[4574,-.5],[4730,0],[RA.end,0]];
 const HD=new Float64Array(RA.end-rs+8),G=new Float64Array(HD.length),T=[];let gi=0;
 for(let i=0;i<HD.length;i++){const s=i+rs;let h=DRIVE0;for(const [a,b,d] of [...DRIVE,...bends])if(s>a)h+=d*sm(a,b,s);HD[i]=h*PI/180;
  while(gi<grades.length-2&&s>grades[gi+1][0])gi++;G[i]=mix(grades[gi][1],grades[gi+1][1],clamp((s-grades[gi][0])/(grades[gi+1][0]-grades[gi][0])))*.01}
 const g=i=>{let t=0;for(let k=-20;k<=20;k++)t+=G[clamp(i+k,0,G.length-1)];return t/41};
 const P=[[0,0,0]];for(let i=0;i<HD.length-2;i++){const h=(HD[i]+HD[i+1])/2,p=P[i];P.push([p[0]+sin(h),p[1]+cos(h),p[2]+g(i)])}
 const o=P[-rs],z1=P[P.length-1][2];for(const p of P)T.push([p[0]-o[0],p[1]-o[1],p[2]-z1+4.4]);
 return {T,HD,rs}})();
// ----- this road up to the join: bends [from, to, degrees] (positive turns right) and grades [s, percent], built backwards from the join -----
const BENDS=[[-1180,-1080,-14],[-960,-860,22],[-720,-640,-8],[A.corner-30,A.corner+20,-90],[250,380,35],[500,640,-60],[760,880,50],[1000,1110,160],[1300,1410,-170],[1550,1680,40],[1800,1950,-70],[2100,2210,150],[2380,2490,-160],[2650,2780,20],[2900,3050,-65],
 [3300,3420,25],[3550,3700,-30],[4080,4200,170],[4400,4510,-160],[4700,4810,155],[5000,5120,-40],[5300,5420,40],[5600,5700,-4]];
const GRADES=[[roadStart,.3],[-1000,-.5],[-760,.6],[-560,.2],[-350,.3],[-280,0],[-150,0],[60,0],[200,3],[400,7],[1000,6],[1110,4],[1300,7],[2400,7],[2900,6],[3050,3],[3200,1],[3500,1.5],[3800,1],[3950,0],[4100,-4],[4300,-9],[5500,-9],[A.J,-8.3]];
const track=[],HD=new Float64Array(roadEnd-roadStart+4);
{
 const n=A.J-roadStart,H0=REG.HD[3000-REG.rs]*180/PI;let sum=0;for(const b of BENDS)sum+=b[2];
 const fix=((H0-sum)%360+540)%360-180;BENDS[BENDS.length-1][2]+=fix;   // the last bend lands exactly on the bay road's heading
 const head=s=>{let h=0;for(const [a,b,d] of BENDS)if(s>a)h+=d*sm(a,b,s);return h*PI/180};
 const G=s=>{let i=0;while(i<GRADES.length-2&&s>GRADES[i+1][0])i++;const a=GRADES[i],b=GRADES[i+1];return mix(a[1],b[1],clamp((s-a[0])/(b[0]-a[0])))*.01};
 const gs=s=>{let t=0;for(let k=-12;k<=12;k++)t+=G(s+k*2);return t/25};
 const P=new Array(n+1);P[n]=REG.T[3000-REG.rs].slice();
 for(let i=n-1;i>=0;i--){const s=roadStart+i,h=head(s+.5),q=P[i+1];P[i]=[q[0]-sin(h),q[1]-cos(h),q[2]-gs(s+.5)]}
 for(let i=0;i<=n;i++){track.push(P[i]);HD[i]=head(roadStart+i)}
 for(let s=A.J+1;s<=roadEnd+3;s++){const j=s-OFF-REG.rs;track.push(REG.T[j].slice());HD[s-roadStart]=REG.HD[j]}
 // headings run on without a jump of a whole turn where the two parts meet
 for(let i=1;i<HD.length;i++){while(HD[i]-HD[i-1]>PI)HD[i]-=TAU;while(HD[i]-HD[i-1]<-PI)HD[i]+=TAU}
}
function heading(s){s=clamp(s-roadStart,0,HD.length-2);const i=floor(s);return mix(HD[i],HD[i+1],s-i)}
function height(s){s=clamp(s-roadStart,0,track.length-2);const i=floor(s);return mix(track[i][2],track[i+1][2],s-i)}
function at(s,x=0,z=0){const i=clamp(floor(s)-roadStart,0,track.length-2),a=track[i],b=track[i+1],q=clamp(s-roadStart,0,track.length-2)-i,l=hypot(b[0]-a[0],b[1]-a[1])||1;return [mix(a[0],b[0],q)+x*(b[1]-a[1])/l,mix(a[1],b[1],q)-x*(b[0]-a[0])/l,mix(a[2],b[2],q)+z]}
const surface=(s,x,yaw)=>mm(tr(at(s,x)),mm(rz(-heading(s)-yaw),rx(atan((height(s+1)-height(s-1))*.5))));
// Saturday's bay road in its own metres (../regents): the Cove's houses, quay and fair are laid out in them
const rat=(s,x=0,z=0)=>at(s+OFF,x,z),rhd=s=>heading(s+OFF),rht=s=>height(s+OFF);
const cove=s=>s>A.J;
