// ---------- KEEP UP: the road itself. Everything else reads its shape from here. ----------
// Marks along the road, in metres from the start line on the lane outside the Academy's Lodge Gate.
const A={gate:392,pass:440,cutA:1405,cutB:1545,crkA:1702,crkB:1758,look:2205,fallen:2960,
 t1a:3620,t1b:4150,t2a:4280,t2b:4720,br0:4880,tw1:5150,tw2:5900,br1:6170,ramp:6200,city:6700,
 c1a:7000,c1b:7075,c2a:7700,c2b:7775,fin:8770,altair:8900,end:9330};
// Vera, against one player over nine kilometres: metres she wants to be ahead at each mark. She leads out, lets you by on the straights, takes it back
// in the hairpins, and from `free` on it is a straight fight to the flag.
const DUEL={free:6500,pace:.885,mercy:.95,chase:.35,script:[[0,8],[440,22],[1100,14],[1250,30],[1570,18],[1780,-14],[2240,-16],[2420,18],[2700,28],[3080,16],[3230,-14],[3650,-18],[3850,8],[4000,18],[4500,20],[4750,12],[4950,0],[5400,-16],[5800,-8],[6300,8],[6500,6],[9000,6]]};
// Cars met at a chosen place: [metres, lane, 1 when going your way]. On the pass and in the tunnels they only come towards you and each is met on an open
// stretch, seen about three seconds ahead or more, never in a blind hairpin or just after one. Downtown none is met within sight of a right-angled corner.
const MEET=[[1550,-3.5],[2225,-3.5],[3070,-3.5],[3470,-3.5],[3560,-3.5],[4080,-3.5],[4680,-3.5],
 [6240,-4.7],[6790,-4.7],[6840,4.7,1],[6890,-4.7],[7240,-4.7],[7320,-4.7],[7350,4.7,1],[7440,-4.7],[7520,4.7,1],[7560,-4.7],[7950,-4.7],[8000,4.7,1],[8040,-4.7],[8130,-4.7],[8190,4.7,1],[8250,-4.7],[8330,-4.7]];
// kerb: Aria's red car stands at Altair's kerb (city.js), so the pack takes her model
const ROUTE={id:'keepup',title:'KEEP UP',place:'Redwood Academy',region:'NORTHERN CALIFORNIA    /    OCTOBER 2006',when:'F R I D A Y   1 1 : 0 0   P M',length:A.fin,mode:'race',intro:true,sky:'night',
 opponents:[{name:'Vera',kind:'bike',duel:DUEL}],kerb:{mesh:'aria'},corner:640,people:true,rider:true,folk:true,stop:A.altair,air:s=>airAt(s),sight:60,
 sections:[[0,'Redwood Academy'],[A.pass,'Blackwood Pass'],[A.cutA,'Raven Cut'],[A.crkA-40,'Widow Creek'],[2110,'Lantern Point'],[2640,'The Giants'],[3330,'Blackwood Pass'],[A.t1a,'Mountain Tunnel No. 1'],[A.t1b,'Widow Gorge'],[A.t2a,'Mountain Tunnel No. 2'],[A.t2b,'Ascension Head'],[A.br0,'Ascension Bridge'],[A.ramp,'Downtown Port Aurelia'],[A.c1b,'Meridian Street'],[A.c2b,'Union Street'],[8560,'Altair']],
 tunnels:[[A.t1a,A.t1b],[A.t2a,A.t2b]],checkpoints:[2205,3620,4880,6700],
 // at Altair the paved width takes in the parking lane on his side, so that the 911 can pull in to the kerb (KERB below)
 half:s=>s<4740?4.61:s<A.ramp?mix(4.61,6.35,sm(4760,4870,s)):mix(6.35,5.9,sm(A.ramp,6420,s))+2.75*sm(8884,8890,s)*(1-sm(8912,8918,s)),
 traffic:{density:1,lanes:[[-4.95,-1],[4.95,1]],speed:[15,20],from:5000,to:6150,meet:MEET}};
const finish=A.fin,roadStart=-60,roadEnd=A.end+200;
// [from, to, degrees]: a bend eased in and out. Positive turns right.
const bends=[[70,190,22],[210,350,-34],[470,600,47],[640,800,-50],[820,1000,85],[1150,1340,-145],[1380,1500,20],[1520,1640,-20],
 [1780,1970,145],[2010,2130,-34],[2290,2395,34],[2400,2590,-140],[2640,2820,45],[2850,3020,-40],[3050,3280,80],
 [3700,4060,38],[4330,4640,-33],[4740,4860,-20],[6260,6480,75],[6500,6680,-45],[A.c1a,A.c1b,90],[A.c2a,A.c2b,-90],[8350,8500,25],[8560,8700,-25]];
const grades=[[-60,0],[60,0],[150,-2],[350,-1.5],[440,0],[500,-3],[640,-6.5],[1150,-6.5],[1245,-9],[1340,-7],[1640,-6],[1680,-1.5],[1760,-1.5],[1800,-7],[1875,-9],[1970,-7],[2110,-5],[2150,-1],[2260,-1],[2300,-6],[2400,-7],[2495,-9],[2590,-7],[3050,-6],[3250,-3],[3350,.5],[3600,-.5],[3660,-3.5],[4100,-3.5],[4150,-1.5],[4280,-1.5],[4320,-4],[4680,-4],[4740,-1.5],[4890,2.1],[5480,2.1],[5570,-2.1],[6160,-2.1],[6240,-7],[6640,-7],[6720,0],[9999,0]];
const track=[],HD=new Float64Array(roadEnd-roadStart+4);
{
 const G=new Float64Array(HD.length);let gi=0;
 for(let i=0;i<HD.length;i++){
  const s=i+roadStart;let h=0;for(const [a,b,d] of bends)if(s>a)h+=d*sm(a,b,s);HD[i]=h*PI/180;
  while(gi<grades.length-2&&s>grades[gi+1][0])gi++;G[i]=mix(grades[gi][1],grades[gi+1][1],clamp((s-grades[gi][0])/(grades[gi+1][0]-grades[gi][0])))*.01
 }
 const g=i=>{let t=0;for(let k=-20;k<=20;k++)t+=G[clamp(i+k,0,G.length-1)];return t/41};
 const P=[[0,0,0]];for(let i=0;i<HD.length-2;i++){const h=(HD[i]+HD[i+1])/2,p=P[i];P.push([p[0]+sin(h),p[1]+cos(h),p[2]+g(i)])}
 const o=P[-roadStart];for(const p of P)track.push([p[0]-o[0],p[1]-o[1],p[2]-o[2]])
}
function heading(s){s=clamp(s-roadStart,0,HD.length-2);const i=floor(s);return mix(HD[i],HD[i+1],s-i)}
function height(s){s=clamp(s-roadStart,0,track.length-2);const i=floor(s);return mix(track[i][2],track[i+1][2],s-i)}
function at(s,x=0,z=0){const i=clamp(floor(s)-roadStart,0,track.length-2),a=track[i],b=track[i+1],q=s-floor(s);return [mix(a[0],b[0],q)+x*(b[1]-a[1]),mix(a[1],b[1],q)-x*(b[0]-a[0]),mix(a[2],b[2],q)+z]}
const surface=(s,x,yaw)=>mm(tr(at(s,x)),mm(rz(-heading(s)-yaw),rx(atan((height(s+1)-height(s-1))*.5))));
// Paved half width, and how much of the road is bridge or city (four lanes) instead of the two-lane pass.
const wide=s=>sm(4745,4875,s);
const paved=s=>s<40?6.2+5*(1-sm(2,20,s)):mix(6.2,s<A.ramp?7.6:mix(7.6,6.9,sm(A.ramp,6420,s)),wide(s));
const cityZ=height(7000),seaZ=cityZ-4.2;
// Cross streets downtown: the centre line of each, 8 m to either side. Crosswalks sit at 9..13 m from the centre.
const CROSS=[6880,7180,7310,7440,7570,7890,8010,8130,8250,8745,9030,9160],crossAt=s=>CROSS.some(c=>abs(s-c)<8),walkAt=s=>CROSS.some(c=>{const d=abs(s-c);return d>9&&d<13});
// Air along the road: [s, how far you can see, fog colour].
const AIR=[[0,150,.083,.108,.176],[1130,160,.083,.108,.176],[1200,300,.083,.108,.18],[1330,300,.083,.108,.18],[1390,170,.075,.1,.165],[1780,170,.075,.1,.165],[1860,300,.083,.108,.18],[1960,220,.083,.108,.18],[2110,300,.083,.108,.18],[2300,300,.083,.108,.18],[2420,280,.083,.108,.18],[2600,200,.075,.1,.165],[2700,150,.07,.095,.155],[3200,170,.07,.095,.155],[3380,360,.078,.1,.17],[3600,400,.078,.1,.17],[3650,420,.12,.08,.05],[4130,420,.12,.08,.05],[4165,320,.078,.1,.17],[4260,320,.078,.1,.17],[4300,420,.085,.085,.085],[4600,460,.085,.085,.09],[4650,900,.085,.098,.16],[4735,1100,.087,.101,.17],[4900,1500,.087,.101,.17],[6000,1500,.09,.1,.168],[6300,900,.1,.1,.16],[6800,520,.112,.1,.145],[9999,520,.112,.1,.145]];
function airAt(s){let i=0;while(i<AIR.length-2&&s>AIR[i+1][0])i++;const a=AIR[i],b=AIR[i+1],q=clamp((s-a[0])/(b[0]-a[0]));return a.map((v,j)=>mix(v,b[j],q))}
// The city's waterfront runs east-west at this y; land (z = cityZ) lies north of it, the bay (z = seaZ) south.
const shoreY=x=>4868;
// Opened by itself, the road still leads on to the street outside Altair. Any #next= in the address wins.
if(!testing&&!/[#&]next=/.test(location.hash))location.hash=(location.hash.length>1?location.hash.slice(1)+'&':'')+'next='+encodeURIComponent('../../altair-street/The-13th-Sign-Altair-Street.html');
// ---------- the last metres, past the flag: as ../../altair-street has them ----------
// Aria's red car is already at Altair's kerb (12.3 m up that street), so the 911 pulls in in front of it to its own place (21.5 m up, s = A.altair),
// and Vera's Ducati comes in behind him into the gap between the two cars (17.05 m up, turned out toward the road as it stands there).
// If she is ahead at the flag she waits on the inside before Altair and lets him by first. The kit's stop (RT.stop) still decides when it is over.
const KERB={x:8.06,from:8889.5,to:8899.6,hold:8865,bike:{s:8895.55,x:8.26,yaw:-.62,from:8889.8,to:8895.3}};
// motion-cars: Vera no longer slides the last metre at no speed and turns 55 degrees on the spot. As a rider parks between two cars nose out:
// she rides on past her gap in the lane beside the 911's tail, stops with a foot down, and paddles the Ducati backwards into the gap, the bars
// turned, the back wheel swinging to the kerb, so it ends where it always stood (KERB.bike) turned out toward the road. Heading only from
// where the wheels roll (routes/shared/carpath.js, a 1.43 m wheelbase), the front wheel steered, the wheels rolled both ways. The kit's end
// waits for her (up to 14 s). Only on Keep Up's own page (KROAD copies this file into the road home, where none of it runs)
const VS={M:null,steer:0,odo:0,t:0};
// friday-keepup: #carpath=off turns Vera's parking manoeuvre off (she eases into the kerb as before); measured at no cost, kept as a switch
const onKU=()=>typeof CARPATH==='object'&&typeof KDIR==='undefined'&&!/carpath=off/.test(location.hash);
function veraLegs(o){const B=KERB.bike,R=2.5,b=-B.yaw,x1=6.4,L=(B.x-x1-R*(1-cos(b)))/sin(b),s1=B.s+R*sin(b)+L*cos(b),arc=CARPATH.arc(s1,x1,PI,R,b,-1);
 return [{pts:[[o.s,o.x],[s1-2.5,x1-.25],[s1,x1]],top:max(2.5,min(6,o.v)),end:0,brake:1.6,lat:1.5,pause:.9},{pts:[[s1,x1],...arc,[B.s,B.x]],back:true,end:B.yaw,top:.55,brake:.5,acc:.45,from:false}]}
{const step=raceStep;raceStep=(r,h,a)=>{
 const o=r.o[0],on=r.end>0&&RT.stop&&!r.fail;
 if(!on||!o){step(r,h,a);return}
 const ox=o.x,oy=o.y,by=o.s<r.s-6||r.s>=KERB.from&&o.s<KERB.from-2;if(by)o.passed=1;
 o.mark=o.passed?KERB.bike.s:max(KERB.hold,o.s);
 step(r,h,a);
 // the 911: from its lane into the kerb, eased along the road; motion-cars: its front wheels steered for the S it makes
 if(r.s>KERB.from-1){if(r.kx===undefined)r.kx=r.x;const f=s=>sm(KERB.from,KERB.to,s),t=f(r.s),w=KERB.x-r.kx,d=(f(r.s+.5)-f(r.s-.5))*w,dd=(f(r.s+.5)-2*t+f(r.s-.5))/.25*w;
  r.x=mix(r.kx,KERB.x,t);r.yaw=atan(d)*sm(.2,1.5,r.v);r.vel=0;if(r.v>.05)r.turn=clamp(atan(2.35*dd/(1+d*d)**1.5)/.23,-1.8,1.8)}
 if(r.s>KERB.to&&r.v<.05)r.turn=ease(r.turn||0,0,2,h);
 // Vera: on the inside until he is by, then behind him; near her gap, slow enough, the way in above
 const B=KERB.bike;
 if(onKU()&&!VS.M&&o.passed&&o.s>B.from-7&&r.s>KERB.from){VS.M=CARPATH.manoeuvre(veraLegs(o),{s:o.s,x:o.x,a:o.y||0,v:o.v,odo:o.s},{wb:1.43,maxSteer:2.4,holdBrake:2});VS.t=0}
 // she stays behind him while he is still rolling in
 if(VS.M){VS.M.cap=r.v>.05&&VS.M.i===0?r.v+.8:undefined;const M=CARPATH.step(VS.M,h);VS.t+=h;Object.assign(o,{s:M.s,x:M.x,y:M.a,v:M.v,br:M.brake,lean:ease(o.lean||0,M.v>1.5?clamp(M.lat*.1,-.3,.3):0,4,h)});VS.steer=M.steer;VS.odo=M.odo;
  // the end waits while she is still coming in
  if(!M.done&&r.end>2.8&&VS.t<14)r.end=min(r.end,2.85);return}
 const want=!o.passed?1.8:o.s<B.from?4.6:mix(4.6,B.x,sm(B.from,B.to,o.s));
 if(o.passed&&o.s>r.s-5.6&&r.s<RT.stop-.3)o.v=min(o.v,r.v);
 // the kit stops a slow rider a metre or two short of the mark: the last of it at walking pace, then the bike turned out on its stand
 const home=!onKU()&&o.passed&&o.v<.4&&o.s>B.from;if(home&&abs(o.s-B.s)>.02){o.s=ease(o.s,B.s,1.8,h)}
 // motion-cars: on Keep Up she moves across no faster than her wheels can take her (at most 29 degrees off the way she rolls), her nose
 // the way she goes (she used to step 2.8 m across from a standstill, 36 degrees off her nose)
 {const nx=ease(ox,home?B.x:want,o.v>.3?1.6:2.5,h),lim=onKU()?max(0,o.v)*h*.55:1e9;o.x=ox+clamp(nx-ox,-lim,lim)}
 o.y=o.v>.3?ease(oy,atan2((o.x-ox)/h,onKU()?max(.5,o.v):max(4,o.v)),onKU()?12:6,h):ease(oy,home&&abs(o.s-B.s)<.3?B.yaw:0,3,h);o.lean=ease(o.lean,0,4,h)
}}
// motion-cars: her Ducati drawn as it moves: the bars turned, the wheels rolled by the distance it went (and backwards as she paddles back)
if(typeof fleet==='function'&&typeof KDIR==='undefined'){const fl=fleet;fleet=(t,S,F,racing,yaw)=>{fl(t,S,F,racing,yaw);if(!VS.M||typeof BIKE!=='object')return;const o=S.o[0];
 for(const e of fleetList)if(e.k==='bike'&&e.rider===o.d.name&&e.P){
  e.P=BIKE.rival(t,VS.odo,o.v,o.lean||0,o.br||0);e.P[23]=mm(e.P[23],rz(-VS.steer*.23));e.s=VS.odo;e.steer=VS.steer}}}
// The kit lays traffic out evenly on the bridge; half of it is enough.
function thinTraffic(r){let i=0;const keep=e=>e.k!=='traffic'||e.meet||i++%2;r.tr=r.tr.filter(keep);r.ents=[...r.o,...r.tr];return r}
