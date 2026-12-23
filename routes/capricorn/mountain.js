// ---------- CONRAD'S MOUNTAIN: the private road up Blackwell's Mountain, from the barrier at the gatehouse to the top. Plain numbers, no drawing ----------
// Shared: this page (Capricorn, up at dusk) and routes/pisces (the Long Way Home at 2 AM, down into fog) both list it in files.txt as ../capricorn/mountain.
// It defines one name, MTN, and nothing else at the top level, so any road may load it beside its own.
//
//   MTN.pts       world points of the climb, one a metre: [x, y, z, heading]; pts[0] is the barrier at the gatehouse, the last is the top (MTN.len metres)
//   MTN.corners   the thirty-one corners in order: {n, from, to, deg (+ right, going up), apex, kind}; kind: 'hairpin', 'bend', 'drop' (the one Conrad says was
//                 waived on page two: no rail, the hill falls away), 'wall' (his mother's wall on the outside), 'nineteen' (page three: it tightens over a crest)
//   MTN.down(m)   the same road the other way: m metres down from the top is MTN.len - m up from the barrier; returns [x, y, z, heading going down]
//   MTN.half(s)   half the paved width at s metres up (the road is narrow: two tight lanes, 3.3 m each side, a little wider round the hairpins)
//   MTN.top       the top: [x, y, z]; MTN.dir the heading of the road at the barrier
// World axes: x east, y north, z up, metres; heading 0 is north, clockwise. The barrier stands at (0, 0) 34 m over the sea, the road leaving north-east.
// PLAN's headings are written as if it left due north; ROT turns them all.
// The climb is on the mountain's south-west face, in the evening sun; the top looks west over the sea and the far side falls to the city.
const MTN=(()=>{
 const R=Math.PI/180,sin=Math.sin,cos=Math.cos;
 // the road as it is driven up: ['s', metres] straight, ['c', metres of arc, degrees (+ right), kind]. Every 'c' is one numbered corner.
 // Long traverses across the face, alternately east and west, a few bends in each, a hairpin at each end of it.
 // the road as it is driven up: ['s', metres] straight, ['c', metres of arc, heading after it (degrees, 0 north, + east), kind]. Every 'c' is one numbered corner.
 // Long traverses across the face, alternately east and west, a few bends in each, a hairpin at each end: left at the east end, right at the west.
 const PLAN=[
  ['s',95],
  ['c',55,62,'bend'],['s',70],['c',45,30,'bend'],['s',80],['c',50,76,'bend'],['s',75],                       // 1-3: off the forecourt, east along the foot
  ['c',80,-78,'hairpin'],['s',95],['c',45,-46,'bend'],['s',70],                                             // 4 hairpin, 5
  ['c',55,-88,'drop'],['s',80],['c',45,-62,'bend'],['s',76],                                                // 6: the one he waived (nothing on its outside); 7
  ['c',80,80,'hairpin'],['s',111],['c',45,52,'bend'],['s',71],                                               // 8 hairpin, 9
  ['c',55,92,'bend'],['s',91],['c',48,58,'bend'],['s',86],                                                  // 10, 11
  ['c',80,-76,'wall'],['s',126],['c',45,-44,'bend'],['s',71],['c',48,-80,'bend'],['s',76],               // 12: a hairpin with his mother's wall round its outside; 13, 14
  ['c',82,78,'hairpin'],['s',96],['c',46,44,'bend'],['s',71],['c',50,74,'bend'],['s',76],                   // 15 hairpin, 16, 17
  ['c',80,-70,'hairpin'],['s',136],                                                                       // 18 hairpin
  ['s',300],                                                                                               // the long straight, up to a crest
  ['c',112,100,'nineteen'],['s',75],                                                                       // 19: a right hairpin over the crest that keeps tightening
  ['c',44,66,'bend'],['s',40],['c',44,96,'bend'],['s',50],                                                 // 20, 21
  ['c',78,-74,'hairpin'],['s',70],['c',44,-42,'bend'],['s',38],['c',46,-80,'bend'],['s',50],               // 22 hairpin, 23, 24
  ['c',80,76,'hairpin'],['s',70],['c',44,46,'bend'],['s',38],['c',44,80,'bend'],['s',50],                  // 25 hairpin, 26, 27
  ['c',74,-62,'hairpin'],['s',45],['c',42,-24,'bend'],['s',40],['c',46,-58,'bend'],['s',50],               // 28 hairpin, 29, 30
  ['c',50,-20,'bend'],['s',115]];                                                                          // and the last straight to the top
 const ROT=40,H0=ROT*Math.PI/180,Z0=34;      // the whole climb is turned 40 degrees: it leaves the barrier north-east and climbs the south-west face
 // how a corner turns along its arc: smooth in and out (the curvature a sine squared); nineteen's curvature grows to the end, so it tightens
 const shape=(kind,t)=>kind==='nineteen'?2*sin(Math.PI*t)**2*(.35+1.3*t)/1.0:2*sin(Math.PI*t)**2;
 let norm19=0;{let a=0;for(let i=0;i<1000;i++)a+=shape('nineteen',(i+.5)/1000);norm19=a/1000}
 const turn=[],corners=[];let s=0,was=H0/R;
 for(const it of PLAN){if(it[0]==='s'){for(let i=0;i<it[1];i++)turn.push(0);s+=it[1];continue}
  const [,L,to0,kind]=it,to=to0+ROT,deg=to-was;was=to;const c={n:corners.length+1,from:s,to:s+L,deg,kind,apex:s+L*(kind==='nineteen'?.72:.5)};corners.push(c);
  for(let i=0;i<L;i++){const t=(i+.5)/L;turn.push(deg*R/L*shape(kind,t)/(kind==='nineteen'?norm19:1))}s+=L}
 const len=s;
 // the heights: the road climbs about 9 % on the traverses, gentler round the hairpins, level on the forecourt and the last metres to the top
 const grade=[];for(let i=0;i<len;i++){let g=1;for(const c of corners)if(c.kind!=='bend'&&i>c.from-10&&i<c.to+10)g=Math.min(g,c.kind==='nineteen'?.55:c.kind==='drop'?.6:.42);
  g*=.88+.24*Math.sin(i*.0061+1.3)*Math.sin(i*.0023+.4);if(i<70)g*=i/70;if(i>len-60)g*=Math.max(0,(len-i)/60);grade.push(g)}
 // the long straight before nineteen climbs harder, to the crest
 for(const c of corners)if(c.kind==='nineteen')for(let i=c.from-230;i<c.from+10;i++)grade[i]*=1.35;
 const CLIMB=398;let gs=0;for(const g of grade)gs+=g;const k=CLIMB/gs;
 const pts=[];let x=0,y=0,z=Z0,h=H0;
 for(let i=0;i<=len;i++){pts.push([x,y,z,h]);if(i===len)break;h+=turn[i];x+=sin(h);y+=cos(h);z+=grade[i]*k}
 // the paved half width: 3.3 m, a metre more round the hairpins (inside), the forecourt wider
 const halfAt=s=>{let w=3.3;for(const c of corners)if(c.kind!=='bend'){const m=(c.from+c.to)/2,r=(c.to-c.from)*.5+18;const q=Math.max(0,1-Math.abs(s-m)/r);w+=1.0*q*q*(3-2*q)}return w};
 const at=(m)=>{m=Math.max(0,Math.min(len,m));const i=Math.min(len-1,Math.floor(m)),q=m-i,a=pts[i],b=pts[i+1];return [a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q,a[2]+(b[2]-a[2])*q,a[3]+(b[3]-a[3])*q]};
 return {pts,corners,len,top:pts[len].slice(0,3),dir:H0,half:halfAt,at,
  down(m){const p=at(len-m);return [p[0],p[1],p[2],p[3]+Math.PI]},
  // the corner a point of the climb is in or coming up to (for a HUD: 'corner n of 31')
  cornerAt(m){for(const c of corners)if(m<c.to)return c;return null}};
})();
if(typeof module!=='undefined')module.exports=MTN;
