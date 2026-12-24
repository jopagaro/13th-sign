// ---------- CAPRICORN: the line of metres this page drives on. Everything else reads the shape from here ----------
// One line, s in metres; 0 is the barrier at Conrad's gatehouse:
//   roadStart .. M.gate    the school's avenue inside the Front Gates, where the Rivalry leaves the Porsche (gates.js); M.gate: the piers
//   M.gate .. M.fork       the bay road outside the gates, under the redwoods, to the fork where the bay road goes on down to the cove
//   M.fork .. M.fc         the road over the hills (3.8 km, clock running, story.js) and the lane along the foot of the mountain; a public road, two lanes, not raced
//   M.fc .. 0              the forecourt: the gatehouse on the right, the row of garages on the left, the barrier across the road at 0
//   0 .. M.top             the climb, Conrad's road (../capricorn/mountain.js, shared with routes/pisces): thirty-one corners; the finish line at the top
//   M.top .. M.lot         the top: level, the parking beside the road, the white dome on its rise to the left
//   M.lot .. M.city        down the far side, the north-east face, in the mountain's own shadow: the old state road, open again below Conrad's upper gate
//   M.city .. M.end        Ascension Head (fix-sunday, the atlas): the old state road comes down the headland to the bridge's north end; Ascension Bridge
//                          across the strait beyond it (places.js bridge()), Port Aurelia lit on the far shore. The hand-over to Elysium (at the Marina, over the bridge)
const HAND_S=6300;                                     // where the drive down lets go and Elysium's page takes over (story.js)
const M={fc:-78,top:MTN.len,lot:MTN.len+70,upper:0,city:0,end:0,start:-4330,gate:-4250,fork:-3985,lane:-620};
const track=[],HD=[];let finish=MTN.len,roadStart=M.start,roadEnd=0;
// the school's mountain (fix-sunday): how much a point is lifted above the hills it stands on. SCHOOLHILL.c, .h are set below from the gates
function SCHOOLHILL(x,y){const c=SCHOOLHILL.c;if(!c)return 0;const d=hypot(x-c[0],y-c[1]);return SCHOOLHILL.h*(1-sm(420,3500,d))}
// the descent, as MTN's PLAN: ['s', metres] or ['c', metres of arc, heading after it (degrees, absolute, 0 north)]; it starts where the climb ends
const DOWN=[['s',70],['c',50,30],['s',130],['c',70,104],['s',150],['c',78,-66],['s',210],['c',50,-28],['s',130],['c',78,112],['s',220],['c',60,58],['s',160],
 ['c',60,-36],['s',200],['c',70,34],['s',240],['c',60,64],['s',120],['c',50,40],['s',520]];
{
 // the lane: built backwards from the forecourt. [from, to, degrees] as driven, + right
 // fix-approaches: [-4250, -4130, 42] the bend right just outside the Front Gates, the one the Rivalry comes in round (../regents/route.js bends 330..450, +42)
 // before -620, the road over the hills from the north: long bends, up and down the grass, then a long left onto the lane
 const LANE=[[-4250,-4130,42],[-4010,-3940,-42],[-2900,-2760,30],[-2200,-2050,-35],[-1500,-1380,28],[-840,-650,-94],[-560,-470,22],[-330,-250,-26],[-150,-92,-52]],h0=MTN.dir,o=MTN.pts[0];
 const hl=s=>{let h=h0;for(const [a,b,d] of LANE)h-=d*PI/180*(1-sm(a,b,s));return h};
 const zr=s=>o[2]+1.6*sin(s*.009)*sm(-600,-200,s)*(1-sm(-200,-90,s))+sm(-640,-900,s)*(9*sin((s+640)*.0031)+5*sin((s+640)*.0083));
 // the avenue and the gates stand level; the bay road falls away from them gently to the fork
 const zl=s=>{if(s>=M.fork+60)return zr(s);const zg=zr(M.fork+60);return zg+6*(1-sm(M.gate+15,M.fork+60,s))}; // 6 m above the fork, level inside
 const lane=[];let p=[o[0],o[1]];for(let s=0;s>=M.start;s--){const h=hl(s+.5);lane.unshift([p[0],p[1],zl(s)]);p=[p[0]-sin(h),p[1]-cos(h)]}
 // fix-sunday (atlas: the Front Gates ~270 m up in the redwoods, School Hill first): the school's mountain. A broad dome round the campus, flat on top
 // where the school and its avenue stand, falling to nothing 3.5 km off, where the hills and the lane begin; the road and the land (land.js base) both rise on it
 {const g=lane[M.gate-M.start],b=lane[0],L=hypot(b[0]-g[0],b[1]-g[1]),dir=[(b[0]-g[0])/L,(b[1]-g[1])/L];
  SCHOOLHILL.c=[g[0]+dir[0]*330,g[1]+dir[1]*330];SCHOOLHILL.h=270-g[2]}
 for(const q of lane)q[2]+=SCHOOLHILL(q[0],q[1]);
 for(const q of lane)track.push(q);track.pop();
 for(let i=0;i<=MTN.len;i++)track.push(MTN.pts[i].slice(0,3));
 // the top and the far side
 let h=MTN.pts[MTN.len][3],q=MTN.pts[MTN.len].slice(0,3),s=MTN.len;const turn=[];let was=h*180/PI;
 for(const it of DOWN){if(it[0]==='s'){for(let i=0;i<it[1];i++)turn.push(0);continue}const [,L,to]=it,d=(to-was)*PI/180;was=to;for(let i=0;i<L;i++){const t=(i+.5)/L;turn.push(d/L*2*sin(PI*t)**2)}}
 const n=turn.length;M.lot=MTN.len+70;M.city=MTN.len+n-560;M.end=MTN.len+n-40;M.upper=M.lot+40;
 // heights: level at the top, then down about ten per cent, gentler round the hairpins, on down the headland to Ascension Head at 96 m, the bridge's deck (fix-sunday)
 const Z1=KROAD.headEnd().p[2]-KROAD.seaZ,dn=[];   // w3-head: down to the shared Ascension Head: the old state road's bore comes out at the roundabout's height (head.js; was 96)
 for(let i=0;i<n;i++){const ss=MTN.len+i;let g=sm(M.lot,M.lot+60,ss)*(1-sm(M.end-160,M.end-40,ss))*(1-.55*sm(M.city-80,M.city,ss));dn.push(g*(.85+.3*sin(i*.007+2)*sin(i*.0031)))}
 let tot=0;for(const g of dn)tot+=g;const k=(q[2]-Z1)/tot;
 for(let i=0;i<n;i++){h+=turn[i];q=[q[0]+sin(h),q[1]+cos(h),q[2]-dn[i]*k];track.push(q.slice())}
 roadEnd=MTN.len+n-1;
 for(let i=0;i<track.length;i++){const a=track[max(0,i-1)],b=track[min(track.length-1,i+1)];HD.push(atan2(b[0]-a[0],b[1]-a[1]))}
 for(let i=1;i<HD.length;i++)while(HD[i]-HD[i-1]>PI)HD[i]-=TAU;for(let i=1;i<HD.length;i++)while(HD[i]-HD[i-1]<-PI)HD[i]+=TAU;
}
function heading(s){s=clamp(s-roadStart,0,HD.length-2);const i=floor(s);return mix(HD[i],HD[i+1],s-i)}
function height(s){s=clamp(s-roadStart,0,track.length-2);const i=floor(s);return mix(track[i][2],track[i+1][2],s-i)}
function at(s,x=0,z=0){const i=clamp(floor(s)-roadStart,0,track.length-2),a=track[i],b=track[i+1],q=clamp(s-roadStart,0,track.length-2)-i,l=hypot(b[0]-a[0],b[1]-a[1])||1;return [mix(a[0],b[0],q)+x*(b[1]-a[1])/l,mix(a[1],b[1],q)-x*(b[0]-a[0])/l,mix(a[2],b[2],q)+z]}
const surface=(s,x,yaw)=>mm(tr(at(s,x)),mm(rz(-heading(s)-yaw),rx(atan((height(s+1)-height(s-1))*.5))));
// what kind of road a metre is on: 0 the lane, 1 the forecourt, 2 the climb, 3 the top, 4 down the far side, 5 the city street
const kindAt=s=>s<M.fc?0:s<0?1:s<M.top?2:s<M.lot?3:s<M.city?4:5;
// how wide it is paved (half), and the half a car may use (ROUTE.half): the lane 3.6, the forecourt wide, Conrad's road narrow (MTN.half), the far side 3.5, the street 5
function pavedAt(s){const k=kindAt(s);let w=k===0?3.7:k===1?3.7:k===2?MTN.half(s):k===3?3.6:k===4?3.5:5.2;
 if(k===2)w=mix(3.9,w,sm(0,25,s));if(k===4)w=mix(3.6,w,sm(M.lot,M.lot+20,s));if(k===5)w=mix(3.5,5.2,sm(M.city,M.city+40,s));if(k===3)w=mix(MTN.half(M.top-1),3.6,sm(M.top,M.top+15,s));return w}
const halfW=s=>{const k=kindAt(s);return k===1?3.4:pavedAt(s)-(k===5?1.6:.75)};
// where the centre line is painted (0: none): the lane and the far side have one; Conrad's road none
const lineAt=s=>{const k=kindAt(s);return k===0&&s>M.gate+4||k===4?1:0};   // fix-approaches: no lines on the avenue inside the Front Gates (as every page)
