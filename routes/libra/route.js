// ---------- LIBRA: the road. Keep Up's road (../keep-up/route.js), out of the Lodge Gate, down Blackwood Pass and through the mountain tunnels,
// over Ascension Head and across Ascension Bridge into Port Aurelia; at Bridge Plaza, just past the pylons, left up into Harbour Heights: Cliff Avenue
// along the bluff, the sweep, and Beaumont Street on the brow, number 13 on the bay side ----------
// Two lines are kept. Keep Up's own (KL) is the one everything borrowed from Keep Up is built along: the pass, the tunnels, the bridge and the city
// stand where they stand on Friday night. This road's (ML) is the same metre for metre up to A.turn (Keep Up's 6215), then the Heights' road
// (../shared/heights-line.js HL, metre for metre: ML's s is HL's A.turn + m). at(), heading() and height() read Keep Up's line while KU is 1 (while the borrowed pieces are built, see build.js)
// and this road's line after that, for the car, the camera and everything of this page's own.
const A={gate:392,pass:440,cutA:1405,cutB:1545,crkA:1702,crkB:1758,look:2205,fallen:2960,
 t1a:3620,t1b:4150,t2a:4280,t2b:4720,br0:4880,tw1:5150,tw2:5900,br1:6170,ramp:6200,city:6700,
 c1a:7000,c1b:7075,c2a:7700,c2b:7775,fin:8770,altair:8900,end:9330,
 // this road: the turn off Keep Up's road at Bridge Plaza, Beaumont Street from its west end, the Porsche's place at the kerb under the awning,
 // the Beaumonts' door, the end of the line past the Belvedere
 turn:HL.s0,street:HL.s0+HL.m.street,kerb:HL.s0+HL.m.house-1.5,house:HL.s0+HL.m.house,end2:HL.s0+HL.end};
HTS.auto=false;HTS.libra=true;
// finish and track are let: the race to Orpheus (steps.js) has its own line (lines.js RACE) and its own line on the kerb outside Orpheus
let finish=A.kerb;const roadStart=-60,roadEnd=A.end2;
let KU=1;
// ---------- the shape ----------
// [from, to, degrees]: a bend eased in and out. Positive turns right. Keep Up's, and this road's (Keep Up's up to the turn, then the turn)
const KBENDS=[[70,190,22],[210,350,-34],[470,600,47],[640,800,-50],[820,1000,85],[1150,1340,-145],[1380,1500,20],[1520,1640,-20],
 [1780,1970,145],[2010,2130,-34],[2290,2395,34],[2400,2590,-140],[2640,2820,45],[2850,3020,-40],[3050,3280,80],
 [3700,4060,38],[4330,4640,-33],[4740,4860,-20],[6260,6480,75],[6500,6680,-45],[A.c1a,A.c1b,90],[A.c2a,A.c2b,-90],[8350,8500,25],[8560,8700,-25]];
const KGRADES=[[-60,0],[60,0],[150,-2],[350,-1.5],[440,0],[500,-3],[640,-6.5],[1150,-6.5],[1245,-9],[1340,-7],[1640,-6],[1680,-1.5],[1760,-1.5],[1800,-7],[1875,-9],[1970,-7],[2110,-5],[2150,-1],[2260,-1],[2300,-6],[2400,-7],[2495,-9],[2590,-7],[3050,-6],[3250,-3],[3350,.5],[3600,-.5],[3660,-3.5],[4100,-3.5],[4150,-1.5],[4280,-1.5],[4320,-4],[4680,-4],[4740,-1.5],[4890,2.1],[5480,2.1],[5570,-2.1],[6160,-2.1],[6240,-7],[6640,-7],[6720,0],[9999,0]];
function roadLine(bends,grades,end){
 const HD=new Float64Array(end-roadStart+4),G=new Float64Array(HD.length),T=[];let gi=0;
 for(let i=0;i<HD.length;i++){
  const s=i+roadStart;let h=0;for(const [a,b,d] of bends)if(s>a)h+=d*sm(a,b,s);HD[i]=h*PI/180;
  while(gi<grades.length-2&&s>grades[gi+1][0])gi++;G[i]=mix(grades[gi][1],grades[gi+1][1],clamp((s-grades[gi][0])/(grades[gi+1][0]-grades[gi][0])))*.01}
 const g=i=>{let t=0;for(let k=-20;k<=20;k++)t+=G[clamp(i+k,0,G.length-1)];return t/41};
 const P=[[0,0,0]];for(let i=0;i<HD.length-2;i++){const h=(HD[i]+HD[i+1])/2,p=P[i];P.push([p[0]+sin(h),p[1]+cos(h),p[2]+g(i)])}
 const o=P[-roadStart];for(const p of P)T.push([p[0]-o[0],p[1]-o[1],p[2]-o[2]]);return {T,HD}}
const KL=roadLine(KBENDS,KGRADES,A.end+200);
// this road: Keep Up's to A.turn, then the Heights' (HL is made from Keep Up's line here, the same one Keep Up and Leo make it from)
const ML=(()=>{HL.make((s,x,z)=>atL(KL,s,x,z));const n=roadEnd-roadStart+4,T=[],HD=new Float64Array(n);
 for(let i=0;i<n;i++){const s=i+roadStart;if(s<=A.turn){T.push(KL.T[i].slice());HD[i]=KL.HD[i]}else{T.push(HL.at(s-A.turn));HD[i]=HL.heading(s-A.turn)}}return {T,HD}})();let track=ML.T;
// LINE: while it is set (the race to Orpheus, lines.js, steps.js), the car, the camera and what is built of this road's own go along it
let LINE=null;
const lineOf=()=>KU?KL:LINE||ML;
function headingL(L,s){s=clamp(s-roadStart,0,L.HD.length-2);const i=floor(s);return mix(L.HD[i],L.HD[i+1],s-i)}
function heightL(L,s){s=clamp(s-roadStart,0,L.T.length-2);const i=floor(s);return mix(L.T[i][2],L.T[i+1][2],s-i)}
function atL(L,s,x=0,z=0){const T=L.T,i=clamp(floor(s)-roadStart,0,T.length-2),a=T[i],b=T[i+1],q=s-floor(s);return [mix(a[0],b[0],q)+x*(b[1]-a[1]),mix(a[1],b[1],q)-x*(b[0]-a[0]),mix(a[2],b[2],q)+z]}
function heading(s){return headingL(lineOf(),s)}
function height(s){return heightL(lineOf(),s)}
function at(s,x=0,z=0){return atL(lineOf(),s,x,z)}
const atK=(s,x,z)=>atL(KL,s,x,z);
const surface=(s,x,yaw)=>mm(tr(at(s,x)),mm(rz(-heading(s)-yaw),rx(atan((height(s+1)-height(s-1))*.5))));
// Keep Up's paved half width (its pieces are built to it); this road's is the same to the turn, then Beaumont Street: 5 m from the middle to each kerb
const wide=s=>sm(4745,4875,s);
const paved=s=>s<40?6.2+5*(1-sm(2,20,s)):mix(6.2,s<A.ramp?7.6:mix(7.6,6.9,sm(A.ramp,6420,s)),wide(s));
const pavedM=s=>s<A.turn?paved(s):HTS.paved(s-A.turn);
const cityZ=heightL(KL,7000),seaZ=cityZ-4.2;
// Keep Up's cross streets downtown (city.js reads them)
const CROSS=[6880,7180,7310,7440,7570,7890,8010,8130,8250,8745,9030,9160],crossAt=s=>CROSS.some(c=>abs(s-c)<8),walkAt=s=>CROSS.some(c=>{const d=abs(s-c);return d>9&&d<13});
// Air along the road: [s, how far you can see, fog colour]. Keep Up's; on the Heights (past A.turn) as at Bridge Plaza (airAt).
const AIR=[[0,150,.083,.108,.176],[1130,160,.083,.108,.176],[1200,300,.083,.108,.18],[1330,300,.083,.108,.18],[1390,170,.075,.1,.165],[1780,170,.075,.1,.165],[1860,300,.083,.108,.18],[1960,220,.083,.108,.18],[2110,300,.083,.108,.18],[2300,300,.083,.108,.18],[2420,280,.083,.108,.18],[2600,200,.075,.1,.165],[2700,150,.07,.095,.155],[3200,170,.07,.095,.155],[3380,360,.078,.1,.17],[3600,400,.078,.1,.17],[3650,420,.12,.08,.05],[4130,420,.12,.08,.05],[4165,320,.078,.1,.17],[4260,320,.078,.1,.17],[4300,420,.085,.085,.085],[4600,460,.085,.085,.09],[4650,900,.085,.098,.16],[4735,1100,.087,.101,.17],[4900,1500,.087,.101,.17],[6000,1500,.09,.1,.168],[6300,900,.1,.1,.16],[6800,520,.112,.1,.145],[9999,520,.112,.1,.145]];
function airAt(s){if(s>A.turn&&!LINE)s=A.turn+25;let i=0;while(i<AIR.length-2&&s>AIR[i+1][0])i++;const a=AIR[i],b=AIR[i+1],q=clamp((s-a[0])/(b[0]-a[0]));return a.map((v,j)=>mix(v,b[j],q))}
const shoreY=x=>4868;
// Keep Up's oncoming cars on the pass and in the tunnels, each met on an open stretch (../keep-up/route.js MEET); none in Beaumont Street.
// libra-build: the traffic now runs on over the bridge and down into downtown (to 6820, short of the Vallejo crossroads); what goes his way and
// reaches the crossroads goes straight on along Keep Up's road while he turns left (story.js offTraffic), never taken away in sight
const MEET=[[1550,-3.5],[2225,-3.5],[3070,-3.5],[3470,-3.5],[3560,-3.5],[4080,-3.5]];
const ROUTE={id:'libra',title:'LIBRA',place:'Redwood Academy',region:'NORTHERN CALIFORNIA    /    OCTOBER 2006',when:'S A T U R D A Y   7 : 2 5   P M',length:finish,mode:'race',sky:'night',
 opponents:[],people:true,rider:false,corner:640,stop:finish+6,air:s=>airAt(s),sight:60,startX:1.9,dest:'13 Beaumont Street',
 sections:[[0,'The Lodge Gate'],[90,'Redwood Academy'],[A.pass,'Blackwood Pass'],[A.cutA,'Raven Cut'],[A.crkA-40,'Widow Creek'],[2110,'Lantern Point'],[2640,'The Giants'],[3330,'Blackwood Pass'],[A.t1a,'Mountain Tunnel No. 1'],[A.t1b,'Widow Gorge'],[A.t2a,'Mountain Tunnel No. 2'],[A.t2b,'Ascension Head'],[A.br0,'Ascension Bridge'],[A.br1+30,'Bridge Plaza'],[A.turn+40,'Cliff Avenue'],[A.turn+HL.m.sw0,'Harbour Heights'],[A.street+10,'Beaumont Street']],
 tunnels:[[A.t1a,A.t1b],[A.t2a,A.t2b]],checkpoints:[2205,3620,A.t2b,A.br1],
 // Eli in black tie at the wheel and on foot; the valet; the guests' cars at the kerb (Tripp's M6, Bianca's Maserati, the headmaster's Jaguar; the Maserati and the Jaguar are both the kit's tourer).
 // The Piazza in Little Italy on the 10 PM race (../shared/quarters.js): five of the pavement folk at the cafe tables and strolling, and the kit scooter (cars/src/vespa.py).
 // For 10 PM (steps.js): Bianca at the wheel, the headmaster (w_pemtux) in black tie as at dinner and Tripp in it without his coat (w_trippshirt) (castkit/race.py), on the steps, Scarlett's two MV Agustas (996) at Orpheus
 cars:[{driver:'elitux'},{mesh:'v10'},{mesh:'tourer'},{mesh:'gransport'},{driver:'biancanight'},{mesh:'996'},{mesh:'vespa'}],walkers:[{driver:'x_eli'},{driver:'valet'},{driver:'l_bianca'},{driver:'w_pemtux'},{driver:'w_trippshirt'},{driver:'f_m3'},{driver:'f_w2'},{driver:'f_m6'},{driver:'f_w1'},{driver:'f_w3'}],
 // libra-build (24 Dec): on the drive to dinner (story.js useDrive: LINE is drive.js's DRV.L) the drive line's own widths
 half:s=>typeof DRV!=='undefined'&&LINE===DRV.L?DRV.half(s):s<4740?4.61:s<A.turn?mix(4.61,6.35,sm(4760,4870,s)):s<A.turn+60?mix(6.35,3.7,sm(A.turn+28,A.turn+60,s)):s<A.street+10?3.7:mix(3.7,1.85,sm(A.street+10,A.street+60,s)),
 traffic:{density:.8,lanes:[[-2.38,-1],[2.38,1]],speed:[15,20],from:500,to:6820,kinds:['saloon','offroad','saloon','taxi','offroad'],meet:MEET}};
