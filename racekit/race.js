// ---------- route (racekit) ----------
// A road may begin world.js with `const ROUTE={...}` (fields in README.md). With no ROUTE this is Ridge Gate exactly as approved:
// one car, Vera's bike, the opening, the same stopwatch. ROUTE_TEST (written by pack.py) lays test settings over either.
const PAINTS={silver:[.43,.42,.4],black:[.03,.03,.04],white:[.78,.78,.75],navy:[.03,.07,.25],blue:[.04,.2,.62],yellow:[.86,.6,.04],orange:[.9,.3,.03],green:[.03,.2,.11],teal:[.02,.3,.32],red:[.6,.03,.04],burgundy:[.46,.078,.16],grey:[.2,.21,.23],gold:[.55,.42,.2],violet:[.25,.08,.42]};
const paintOf=c=>!c?null:Array.isArray(c)?c:c[0]==='#'?[1,3,5].map(i=>(parseInt(c.slice(i,i+2),16)/255)**2.2):PAINTS[c]||PAINTS.silver;
const RT=(()=>{
 const own=typeof ROUTE==='object'?ROUTE:null,test=typeof ROUTE_TEST==='object'?ROUTE_TEST:{};
 // racing: #play=free|rematch|trial on any race page (modes.js; economy's races13.js may already have done it and marked ROUTE.__mode)
 {const play=typeof location==='object'&&(/[#&]play=(free|rematch|trial)\b/.exec(location.hash||'')||[])[1];
  if(own&&play&&!own.__mode&&typeof RACE_MODES==='object'&&RACE_MODES[play])RACE_MODES[play](own)}
 const R=Object.assign(own?{id:'route',region:'PORT AURELIA    /    OCTOBER 2006',when:'',intro:false,sections:[],tunnels:[],checkpoints:[.2,.4,.6,.8].map(f=>round(finish*f))}
  :{id:'ridge-gate',title:'RIDGE GATE',place:'The Academy',region:'NORTHERN CALIFORNIA    /    NOVEMBER 2006',when:'M I D N I G H T',intro:true,store:'xiii.ridge.gate',
  sections:[[54,'Ridge Gate'],[426,'Bear Creek Rd'],[794,'Russian Ridge'],[1392,'Hollow Rock Tunnel'],[1584,'Bay Approach'],[1836,'Bay Crossing']],tunnels:[[1392,1584]],checkpoints:[426,794,1350,1752],
  opponents:[{name:'Vera',kind:'bike'}]},own,test);
 R.mode=R.mode||'race';R.title=R.title||R.id.toUpperCase();R.place=R.place||R.title;R.store=R.store||'xiii.'+R.id;R.dest=R.dest||R.place;
 // the player drives the 911, or rides (bike.js); color is then the bike's
 R.player=R.player==='bike'?'bike':'car';R.paint=paintOf(R.color)||[.33,.35,.38];
 const defs=R.mode==='race'?R.opponents||[{name:'Rival',kind:'car'}]:R.mode==='cruise'&&(own||test.opponents)?(R.opponents||[]).slice(0,1):[],tints=['silver','navy','yellow','white','teal','black','orange'];
 R.opponents=defs.slice(0,7).map((d,i)=>{
  const car=d.kind==='car';
  return {name:d.name||'Rival '+(i+1),k:car?'car':'bike',mesh:d.mesh||(car?'e911':'996'),driver:d.driver,guide:R.mode==='cruise',pace:d.pace||1,duel:d.duel,lane:d.lane??(R.mode==='cruise'?2:0),amp:d.amp??(R.mode==='cruise'?.15:d.lane===undefined?1:.4),ph:d.ph??i*1.7,
   paint:paintOf(d.color||d.colour||(d.mesh||!i&&!car?0:tints[i%7])),slot:!i&&!car&&!d.mesh&&!d.color&&!d.colour&&R.player!=='bike',g:d.grid||(R.mode==='cruise'?[13,1.9]:i?[7.5*Math.ceil(i/2),i%2?-1.37:1.25]:[-.14,1.25]),
   lim:car?3.72:3.98,near:car?10:8,clear:car?2:1.55,side:car?2.15:1.7}});
 // the Academy opening introduces Vera on her bike; without her it is replaced by the crane shot
 if(!(R.opponents[0]&&R.opponents[0].slot))R.intro=false;
 const tf=R.traffic;
 R.traffic=tf?Object.assign({density:1,lanes:[[-2.38,-1],[2.38,1]],speed:[18,24],from:150,to:finish+90,kinds:['saloon','offroad','saloon','taxi','offroad']},typeof tf==='object'?tf:{density:+tf}):null;
 R.startX=R.startX??(R.mode==='cruise'||R.traffic&&R.mode!=='race'?2.3:-1.37);
 if(R.mode==='timetrial'){R.limit=R.limit||round(finish/38);R.bonus=R.bonus||0}
 if(R.mode==='cruise')R.park=Object.assign({from:finish-46,to:finish,x:[-4.4,4.4]},R.park);
 // drivable half width where a road is wider or narrower than Ridge Gate: a number or a function of s, for the car's centre
 const H=R.half;R.halfAt=H?typeof H==='function'?H:()=>H:null;
 // first clock value of a run: 0 with the Academy opening, otherwise a short crane shot down the grid before the lights
 // air(s)=[how far you can see, fog red, green, blue] (a leading extra value is ignored): fog on the vehicles and how far off they are drawn
 R.airAt=s=>R.air?R.air(s).slice(-4):null;
 R.t0=R.mode==='cruise'?21:19.56;R.fly=R.intro?0:R.t0-(R.flyby===0?0:R.flyby||4.2);
 return R})();
const tunnelAt=(s,f)=>{let v=0;for(const [a,b] of RT.tunnels)v=max(v,f(a,b));return v};
// half length and half width of what can touch what; the car against a bike keeps the original numbers
const KD={car:[2.15,.86],bike:[1,.37],traffic:[2.45,.98]};
const ME=RT.player;
const reach=(a,b)=>a!==b&&(a==='bike'||b==='bike')&&a!=='traffic'&&b!=='traffic'?[2.66,1.17,1.22]:[KD[a][0]+KD[b][0],KD[a][1]+KD[b][1],KD[a][1]+KD[b][1]+.07];
// r.b, r.bx, r.bv, r.by, r.lean still read and write the first opponent, so the pilot, the capture script and old road code keep working
const rivalView={};
for(const [k,f,z] of [['b','s',-1e4],['bx','x',0],['bv','v',0],['by','y',0],['lean','lean',0]])Object.defineProperty(rivalView,k,{get(){return this.o[0]?this.o[0][f]:z},set(v){if(this.o[0])this.o[0][f]=v}});
function trafficCars(){
 const T=RT.traffic,out=[],tones=['silver','black','white','grey','navy','burgundy','green','gold'];if(!T)return out;
 let q=7;const rn=()=>((q=Math.imul(1103515245,q)+12345|0)>>>0)/4294967296;
 for(const [x,dir] of T.lanes)for(let s=T.from+rn()*80;s<min(T.to,finish+90);s+=(110+rn()*170)/T.density){
  const u=mix(T.speed[0],T.speed[1],rn());
  out.push({k:'traffic',mesh:T.kinds[floor(rn()*T.kinds.length)],paint:PAINTS[tones[floor(rn()*8)]],lane:x,x,s,dir,u,v:dir*u,y:0,ph:rn()*9,br:0,hit:0})}
 // cars that are met at a chosen place: they wait out of sight beyond it and set off so as to pass the player there
 for(const [m,x,way] of T.meet||[])out.push({k:'traffic',mesh:T.kinds[floor(rn()*T.kinds.length)],paint:PAINTS[tones[floor(rn()*8)]],lane:x,x,s:way>0?m-310:m+150,dir:way>0?1:-1,u:17,v:0,y:0,ph:rn()*9,br:0,hit:0,meet:m,wait:1});
 return out}
// ---------- r-drive: the gearbox, the rev limiter, heat and the launch ----------
// Automatic is the default and drives exactly as before: raceStep's own shift table and force line, untouched (pilots and AI pace hold).
// GEARBOX only gives it a real engine to show and hear (rpm from the gear ratios). Manual is the player's choice (G; stored for every page)
// and is in force only while the player's own keys reach raceStep (main.js marks them a.manual), so a story or a test that drives the car
// with keys of its own gets the automatic. Manual: E up, Q down (pad RB / LB). Shift at the shift light (PERFECT: a shorter torque cut and a
// small kick), early and the car bogs, late and it bounces off the limiter and loses drive. Sitting on the limiter heats the engine: the gauge
// wakes, warns, and at the top the engine goes into limp (60% power, limiter at the shift point) and cools off by itself in about 4 s.
const GEARBOX=(()=>{
 const KEY='xiii.gearbox';
 const store=()=>typeof window!=='undefined'&&window.localStorage||null;   // (not node's own: the tests run in the automatic)
 let manual=false;try{manual=store().getItem(KEY)==='manual'}catch(e){}
 // cyl: firing voice; rpm: idle, first shift lamp, shift point (the PERFECT window opens), limiter; ref: m/s in each gear at the shift point
 const C=(cyl,idle,light,shift,limit,ref,o={})=>Object.assign({cyl,idle,light,shift,limit,ref},o);
 const SPEC={
  // the 911: a light, rear-engined 3.8 flat six with a 5-speed box. The gears are the automatic's own shift speeds (15.4, 26, 37, 48 m/s),
  // so the automatic changes up in the PERFECT window too; a tall fifth. Torque relative to the automatic's pull: the automatic's own from
  // 5800 rpm, a little more near the shift light (6900-7250), soft at the bottom (an early shift bogs) and fading at the limiter
  e911:C(6,900,6000,7050,7500,[15.4,26,37,48,65],{torque:[[800,.3],[1500,.42],[2500,.6],[3500,.8],[4200,.92],[5000,.98],[5800,1],[6400,1.01],[6900,1.03],[7250,1.03],[7500,.97]],
   launch:[4800,6400],slip:[5200,3000,1500]}),
  // the others, heard and drawn (rpm, gear, the shifts), never driven by it: their pace is the race's
  aria:C(8,1000,7000,8100,8500,[16.5,27,38,49,61,72]),           // Aria's mid-engined V8 berlinetta
  v10:C(10,950,7000,8200,8700,[16,27,37,48,59,70]),
  coupe:C(4,850,5600,6600,7000,[13.5,23,33,43,55,64],{turbo:1}),   // Charlie's compact coupe: the only turbo (spool and blow-off)
  tourer:C(12,750,5600,6500,6900,[16,28,40,52,63,74]),
  murci:C(12,900,6800,7700,8000,[17,28,39,50,62,74]),
  fordgt:C(8,850,5400,6300,6600,[18,31,42,54,64,74],{sc:1}),       // supercharged
  carreragt:C(10,1000,7200,8000,8400,[16,27,37,48,58,68]),
  slr:C(8,750,5500,6200,6500,[17,29,41,52,63,72],{sc:1}),
  vanquish:C(12,800,5800,6700,7000,[16,28,40,52,63,73]),
  gransport:C(8,850,6200,7100,7500,[15,26,37,48,59,69]),
  '996':C(2,1300,9000,10200,10500,[27.6,38.5,50.3,62.3,70.9,79.3]), // the V-twin superbike (bike.js BK)
  cbr:C(4,1300,11000,12500,13000,[26,36,46,56,65,74]),
  r1:C(4,1400,12000,13300,13750,[27,37,47,57,66,75]),
  f4:C(4,1300,11500,12800,13300,[26,36,46,56,65,74])};
 const ME_=SPEC.e911;
 const curve=(T,x)=>{if(x<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(x<=T[i][0]){const [a,b]=T[i-1],[c,d]=T[i];return b+(d-b)*(x-a)/(c-a)}return T[T.length-1][1]};
 const rpmAt=(E,v,g)=>v/E.ref[g-1]*E.shift;
 // seconds of torque cut for an upshift by how it was timed; the automatic's own is 0.18
 const CUT={PERFECT:.07,GOOD:.14,EARLY:.18,LATE:.2};
 function set(m){manual=!!m;try{store().setItem(KEY,manual?'manual':'auto')}catch(e){}}
 function grade(rpm,shift,limit,cut){return cut||rpm>=limit-40?'LATE':rpm>=shift?'PERFECT':rpm>=shift-500*(limit>9000?1.8:1)?'GOOD':'EARLY'}
 // heat, shared by the car and the bike: on the limiter it builds (about 4.5 s from cold), in the red band slowly, anywhere else it cools.
 // At the top: limp until it is down to .38 (about 4 s), whatever the driver does
 function heat(q,h,onLim,red,thr){
  if(q.hot){q.heat=max(0,q.heat-.16*h);if(q.heat<.38)q.hot=0}
  else{q.heat=clamp(q.heat+h*(onLim?.22*max(.3,thr):red&&thr>.5?.05:-(thr>.5?.08:.14)));if(q.heat>=1){q.hot=1;q.hotN=(q.hotN||0)+1}}
  q.heatMax=max(q.heatMax||0,q.heat)
 }
 // the launch, judged on the first step of the race from the revs held on the line (pre-rev in main.js): K times the drive for T seconds
 function launch(q,rpm,win,limit,t){
  const L=rpm>=limit-260?['WHEELSPIN',.72,.9]:rpm>=win[0]&&rpm<=win[1]?['PERFECT LAUNCH',1.15,1.1]:rpm<2500?['BOG',.7,.7]:['GOOD LAUNCH',1.06,.8];
  q.sq=q.launchQ=L[0];q.sqAt=t;q.launchK=L[1];q.launchT=L[2];q.launched=1
 }
 // one 120 Hz step of the 911 in manual: shifts asked for, engine, limiter, heat; returns the drive (m/s²) that takes the automatic's
 // throttle*(r.shift>0?2.2:10.4-4.1*v/60) in raceStep's force line
 function drive(r,h,a,v,throttle){
  const E=ME_,n=E.ref.length,up=!!a.up,dn=!!a.down,slipOf=g=>E.idle+throttle*(E.slip[min(g,3)-1]-E.idle);
  if(!r.launched){if(r.time<.05&&r.pre)launch(r,r.rpm,E.launch,E.limit,r.time);else r.launched=1}   // only off a line that was revved (r.pre): not mid-race, not in a cruise
  if(up&&!r.upWas)r.req=1;if(dn&&!r.dnWas)r.req=-1;r.upWas=up;r.dnWas=dn;
  r.deny=max(0,(r.deny||0)-h);r.blip=max(0,(r.blip||0)-3*h);
  if(r.req&&r.shift<=.02){
   const w=max(rpmAt(E,v,r.gear),slipOf(r.gear));
   if(r.req>0&&r.gear<n){const q=grade(w,E.shift,E.limit,r.cut);r.gear++;r.shift=CUT[q];r.sq=q;r.sqAt=r.time;r.ups=(r.ups||0)+1;if(q==='PERFECT'){r.perfect=(r.perfect||0)+1;r.v+=.35}}
   else if(r.req<0&&r.gear>1){if(rpmAt(E,v,r.gear-1)>E.limit+80){r.deny=.5;r.sq='OVER-REV';r.sqAt=r.time}else{r.gear--;r.shift=.1;r.blip=1;r.sq='';r.downs=(r.downs||0)+1}}
   r.req=0
  }
  const g=r.gear,limit=r.hot?E.shift:E.limit,rpm=max(rpmAt(E,v,g),slipOf(g),E.idle);
  if(rpm>=limit)r.cut=1;else if(rpm<limit-160)r.cut=0;
  heat(r,h,r.cut&&throttle>.1,rpm>=E.shift+150,throttle);
  let k=r.cut?0:curve(E.torque,rpm);if(r.hot)k*=.6;
  if(r.launchT>0){r.launchT-=h;k*=r.launchK}
  r.rpm=ease(r.rpm,min(limit,rpm)+600*r.blip-(r.cut?120:0),r.shift>0?22:30,h);
  // engine braking off the throttle, more in a lower gear (higher revs)
  return throttle*(r.shift>0?2.2:(10.4-4.1*v/60)*k)-(1-throttle)*1.05*sm(1500,E.limit,rpm)
 }
 // the automatic, as seen and heard: the same box's revs (the shifts are raceStep's own)
 function shown(r,h,v,throttle){
  const E=ME_,g=min(r.gear,E.ref.length),slip=E.idle+throttle*(E.slip[min(g,3)-1]-E.idle);
  r.cut=0;r.heat=max(0,(r.heat||0)-.14*h);if(r.hot&&r.heat<.38)r.hot=0;
  r.rpm=ease(r.rpm,min(E.limit,max(rpmAt(E,v,g),slip,E.idle)+600*r.skid*throttle),15,h)
 }
 // countdown: the revs follow the throttle with the clutch in (main.js, manual only); the limiter bounces at the top
 function prerev(r,dt,gas,E){
  E=E||ME_;r.pre=1;const want=gas>0?E.idle+gas*(E.limit+200-E.idle):E.idle;
  r.rpm=r.rpm<want?min(want,r.rpm+(E.limit>9000?8000:5600)*dt):max(want,r.rpm-(E.limit>9000?5200:3800)*dt);
  if(r.rpm>=E.limit){r.rpm=E.limit-240;r.cut=1}else if(r.rpm<E.limit-300)r.cut=0
 }
 // an opponent's engine, for the eye and ear only (o.gear, o.rpm, o.ups for the shifts): nothing here touches o.v or o.s
 function ai(o,h){
  const E=SPEC[o.d.mesh]||(o.k==='bike'?SPEC['996']:ME_),n=E.ref.length;
  if(!o.gear){o.gear=1;o.rpm=E.idle;o.pv=o.v;o.gs=0;o.ups=o.downs=0}
  const acc=(o.v-o.pv)/h;o.pv=o.v;o.acc=ease(o.acc||0,acc,6,h);o.gs=max(0,o.gs-h);
  if(!o.gs){
   if(o.gear<n&&rpmAt(E,o.v,o.gear)>E.shift*(o.acc>.6?1:.8)){o.gear++;o.gs=.2;o.ups++}
   else if(o.gear>1&&rpmAt(E,o.v,o.gear-1)<E.shift*(o.acc<-1?.86:.62)){o.gear--;o.gs=.16;o.downs++;o.blip=1}}
  o.blip=max(0,(o.blip||0)-3*h);
  const thr=clamp(o.acc/3+.3),w=max(rpmAt(E,o.v,o.gear),E.idle+thr*(E.shift*.55-E.idle)*(o.gear===1?1:0),E.idle);
  o.rpm=ease(o.rpm,min(E.limit,w+E.shift*.08*o.blip),o.gs?10:16,h)
 }
 return {SPEC,CUT,curve,rpmAt,grade,heat,launch,drive,shown,prerev,ai,set,
  get manual(){return manual},toggle(){set(!manual);return manual},spec:k=>SPEC[k]||ME_,
  // a step of the player's car is manual when the player chose it and their own keys are driving
  on:(a,ended)=>manual&&!ended&&!!(a&&a.manual)}
})();
// ---------- racing: TUNING API (economy's garage, systems/garage13.js) ----------
// window.RACE_TUNE = {grip, brake, gear, turn}, set before race.js runs (or changed later: read every step). The player's 911 only; not on
// the bike and not in a cruise. Stock {grip:1, brake:1, gear:0, turn:1} is the car exactly as it was.
//  grip  1.00-1.10  tyres: the outward pull of a bend is divided by it, and the tyres squeal that much later (a corner taken up to ~5% faster)
//  brake 1.00-1.25  brakes: braking deceleration times it
//  gear  -1..+1     gearing: -1 short = 6% more drive below fifth and 5% less top speed (56.2 m/s); +1 long = the reverse (62.2 m/s)
//  turn  1.00-1.12  suspension: yaw response times it, body roll less by as much
const TUNE_STOCK=Object.freeze({grip:1,brake:1,gear:0,turn:1});
function raceTune(){
 const t=typeof window!=='undefined'?window.RACE_TUNE:typeof RACE_TUNE!=='undefined'?RACE_TUNE:null;
 if(!t||ME!=='car'||RT.mode==='cruise')return TUNE_STOCK;
 if(raceTune.src!==t||raceTune.key!==JSON.stringify(t)){raceTune.src=t;raceTune.key=JSON.stringify(t);
  raceTune.v={grip:clamp(+t.grip||1,1,1.1),brake:clamp(+t.brake||1,1,1.25),gear:clamp(+t.gear||0,-1,1),turn:clamp(+t.turn||1,1,1.12)}}
 return raceTune.v}
// ---------- nitrous (25 Dec 2026) ----------
// The 911's nitrous: charges from the save (Sign13 flag inv = {nitrous: n}: the chemistry prep room on Friday, Naomi's refills). Car races only
// (RT.mode 'race', the 911): a race may use min(charges, 2). N (pad B, the N2O button: a.n2o) fires one: 3 s of thrust that holds for a second
// and tapers, only on the throttle (a lift pauses it, the brakes or a hard knock end it), above 12 m/s. Spent from the save at the line, so a
// restart or a quit gives the shot back. RACE_N2O = n (tests) sets this race's charges and touches no save. With no charges nothing changes:
// every sum below adds 0. The lead rival of Sunday's car races and the last one (AIK.TUNE n2o: their name) has one shot of their own, with the
// same flame, only when the player has nitrous; they take it on a straight in the last 45%, within 75 m of the player (where it can be seen).
// Calibrated with goodpilot + nitrous (docs/polish/race-difficulty.md, Nitrous): 1.2-1.7 s a shot out of a corner onto a 600 m straight, 0.5-1.3 s
// a shot in the races as they are (bends take the extra speed back).
const N2O=(()=>{
 const DUR=3,ACC=11,TOP=17,TAIL=6,VMIN=12,MAX=2;   // ACC m/s² at full (the slide's boost is 8.35); TOP m/s over the car's top speed (59.2) while lit, let go over TAIL s (as the air takes it back): about 155 mph at the most in a race
 const env=u=>u<0||u>=1?0:min(1,u*DUR/.15)*(u<.34?1:((1-u)/.66)**1.25);
 const W=()=>typeof window!=='undefined'?window:null;
 function stock(){
  try{if(typeof RACE_N2O==='number')return max(0,floor(RACE_N2O));const w=W();if(!w)return 0;
   const S=w.Sign13;if(S&&typeof S.flag==='function'){const n=max(0,floor(+((S.flag('inv')||{}).nitrous)||0));if(n&&!S.flag('n2o.got'))S.flag('n2o.got',1);return n}
   const ls=w.localStorage&&w.localStorage.getItem('sign13.save'),sv=ls?JSON.parse(ls):null;return max(0,floor(+(sv&&sv.flags&&sv.flags.inv&&sv.flags.inv.nitrous)||0))}catch(e){return 0}}
 const can=()=>ME==='car'&&RT.mode==='race';
 function begin(r){r.n2c=can()?stock():0;r.n2u=0;r.n2t=-1;r.n2e=0;r.n2a=0;r.n2w=0;r.n2k=0}
 const left=r=>can()&&!r.p?max(0,min(MAX,r.n2c)-r.n2u):0;
 // the player's shot, one step: returns how lit it is (0..1), which raceStep adds as thrust and top speed
 function step(r,h,a,v,thr,brk,ended){
  if(r.n2c===undefined)begin(r);
  const want=!!(a&&a.n2o),press=want&&!r.n2w;r.n2w=want;
  if(!r.n2c)return 0;
  if(press&&r.n2t<0&&left(r)>0){if(v>VMIN&&thr>.5&&brk<.1&&r.damage<.6&&!ended&&r.time>0){r.n2u++;r.n2t=0;r.n2go=r.time}else r.n2no=r.time}   // n2no: refused (the HUD says why)
  if(r.n2t>=0){r.n2t+=h;if(r.n2t>=DUR||brk>.3||r.damage>.6||ended)r.n2t=-1}
  r.n2e=ease(r.n2e,r.n2t>=0?env(r.n2t/DUR)*thr:0,16,h);if(r.n2e<1e-4&&r.n2t<0)r.n2e=0;
  r.n2a=max(r.n2e,r.n2a-h/TAIL,0);   // the top speed it may carry: lit, then let go
  return r.n2e}
 // spent from the save, once, when the race is over
 function commit(r){r.n2k=1;if(!r.n2u||typeof RACE_N2O==='number')return;
  try{const S=W()&&W().Sign13;if(!S||typeof S.flag!=='function')return;const v=Object.assign({},S.flag('inv')||{}),n=max(0,(+v.nitrous||0)-r.n2u);
   if(n>0)v.nitrous=n;else delete v.nitrous;S.flag('inv',v);S.flag('n2o.used',(+S.flag('n2o.used')||0)+r.n2u);if(typeof S.save==='function')S.save()}catch(e){}}
 // the lead rival's one shot (fair AI only)
 function rival(o,r,h,F,L){
  if(!(r.n2c>0)||!F||F.down||!can())return 0;const who=(AIK.TUNE[RT.id]||{}).n2o;if(!who||o.d.name!==who)return 0;
  if(o.n2t===undefined){o.n2t=-1;o.n2s=1;o.n2e=0;o.n2a=0}
  if(o.n2s>0&&o.n2t<0&&r.end<=0){const f=o.s/finish,st=abs(heading(o.s+130)-heading(o.s))<.16&&abs(heading(o.s+60)-heading(o.s))<.08&&AIK.look(o,L,L.ck,L.dec)>=o.v-.3;
   if(st&&o.v>20&&f>.55&&f<.985&&abs(o.s-r.s)<75){o.n2s=0;o.n2t=0;o.n2go=r.time;o.n2at=o.s;o.n2gap=o.s-r.s}}
  if(o.n2t>=0){o.n2t+=h;if(o.n2t>=DUR)o.n2t=-1}
  o.n2e=o.n2t>=0?env(o.n2t/DUR):0;o.n2a=max(o.n2e,o.n2a-h/TAIL,0);return o.n2e}
 return {DUR,ACC,TOP,TAIL,VMIN,MAX,env,stock,begin,left,step,commit,rival,can}
})();
function fresh(){
 const r=Object.assign(Object.create(rivalView),{s:0,x:RT.startX,v:0,yaw:0,roll:0,vel:0,turn:0,boost:1,fire:0,time:0,brake:0,gear:1,rpm:1050,shift:0,heat:0,hot:0,cut:0,damage:0,skid:0,end:0,won:false,finishTime:0,delta:0,place:1,rival:0,cp:0,extra:0,left:RT.limit||0,fail:0});
 r.o=RT.opponents.map(d=>({d,k:d.k,s:d.g[0],x:d.g[1],v:0,y:0,lean:0,br:0}));r.tr=trafficCars();r.ents=[...r.o,...r.tr];if(ME==='bike')r.p=BIKE.fresh(0,r.x);return r}
let r=fresh(),cam=0,action={},clock=0,phase='menu',best=0;
const chaseDist=6.58;
// Something in the way within about two seconds: go round on the freer side, or sit behind it when there is no room.
function thread(o,aim,r,near,lim){
 let cap=99;const [hl,hw]=KD[o.k];
 const taken=(t,skip)=>abs(t)>lim||abs(t-r.x)<hw+1.06&&abs(r.s-o.s)<9||near.some(e=>e!==o&&e!==skip&&abs(t-e.x)<hw+KD[e.k][1]+.2&&e.s-o.s>-hl-KD[e.k][0]-3&&e.s-o.s<hl+KD[e.k][0]+3+max(0,o.v-e.v)*1.5);
 for(const e of near){if(e===o)continue;
  const ds=e.s-o.s,w=hw+KD[e.k][1]+.35,len=hl+KD[e.k][0],rv=o.v-e.v;
  if(ds<-len||ds>len+2+max(0,rv)*1.9||abs(aim-e.x)>=w&&abs(o.x-e.x)>=w&&(aim-e.x)*(o.x-e.x)>0)continue;
  let side=o.x<e.x?-1:1,t=e.x+side*w;
  if(taken(t,e)){t=e.x-side*w;if(taken(t,e)||abs(ds)<len){t=abs(o.x-e.x)<w?o.x+side*.4:o.x;if(ds>0&&rv>-1){if(e.v<0){t=e.x+(e.x<0?1.6:-1.6);cap=min(cap,max(22,o.v*.94))}   // boxed in with a car coming: squeeze past it, do not stop in its way
   else cap=min(cap,max(0,e.v)-1)}}}
  aim=t}
 return [aim,cap]}
// cruise: the car ahead keeps about 34 m in front, slows when the player drops back, waits when they are far behind and pulls up beyond the bay
function guidePace(o,r,d){
 const gap=o.s-r.s,stop=RT.park.to+(d.stop??9)-o.s;
 return min(51*d.pace,gap>150?0:max(gap>95?5:3.5,r.v*1.02+(34-gap)*.5),stop<=.3?0:sqrt(2*4.2*stop))*(r.s<1&&r.v<.3&&gap>12?.0:1)
}
// ROUTE opponent `duel`: a long race against one rival who reads the player. Up to `free` they keep to a script of gaps (metres ahead of the
// player, linear between marks) at the player's own recent pace; after it they ride at `pace`, part of the way towards the player's, and the better driver wins.
// They may ease off a little in view, never crawl, and only make up big distances where nobody can see it.
const roadPace=s=>51-min(26,abs(heading(s+16)-heading(s-2))/18*(RT.corner||404));
function duelPace(o,r,D,h){
 const ref=roadPace(o.s),gap=o.s-r.s,T=D.script;
 if(r.time>3)r.form=ease(r.form||.95,clamp(r.v/roadPace(r.s),.6,1.15),1/(D.memory||12),h);
 const form=clamp(r.form||.95,.78,1.12);let i=0;while(i<T.length-2&&r.s>T[i+1][0])i++;
 const a=T[i],b=T[i+1],want=mix(a[1],b[1],clamp((r.s-a[0])/(b[0]-a[0]))),f=sm(D.free-250,D.free+150,r.s);
 // somebody on her tail does not slow her down
 const led=ref*max(form,gap>0?mix(.95,form,sm(12,40,gap)):0)+clamp((want-gap)*.24,-8,8),P=D.pace||.95,own=ref*mix(P,form,form<P?D.mercy??.9:D.chase??.4)+clamp(-gap*.035,-4,2.5)+3*sm(35,90,-gap);
 // behind the player or far ahead there is nobody to see how fast they really go
 return clamp(mix(led,own,f),ref*mix(.7,.5,sm(130,260,gap)),ref*1.1+7*sm(25,110,-gap)+4*(1-f))
}
// The player and one opponent touching, with equal masses: whoever runs into the other pays for it.
// Nose to tail: the one behind is held there and loses about all it was closing at; the one in front is shoved on a little, and turned a touch
// if it was hit on a corner. Side by side: both are pushed apart, and whoever came across into the other loses most of the speed and gets the knock.
// The shake (r.damage) and a bike's wobble go with the fault, so being run into never costs the player. Nothing sticks, spins round or flips.
function touchPlayer(r,o,h,W){
 o.tc=max(0,(o.tc||0)-h);const was=o.tw;o.tw=0;
 const [L,Wd]=reach(ME,o.k),ds=r.s-o.s,dx=r.x-o.x;
 if(abs(ds)>=L||abs(dx)>=Wd)return;
 o.tw=1;
 const ended=r.end>0,side=dx<0?-1:1,bike=!!r.p,ovx=o.lx===undefined?0:clamp((o.x-o.lx)/h,-8,8);
 if((L-abs(ds))/L<(Wd-abs(dx))/Wd){
  // ---- nose to tail ----
  const meBack=ds<0,c=meBack?r.v-o.v:o.v-r.v,corner=sm(.15,.7,abs(dx)/Wd);
  if(meBack)r.s=o.s-L;else o.s=r.s-L;
  if(c<=0)return;
  const front=(meBack?o.v:r.v)+min(4,.35*c),back=max(0,front-.3*c-.3),turn=.07*clamp(c/8)*corner,nudge=.9*clamp(c/8)*corner;
  if(meBack){
   r.v=back;o.v=front;o.y-=side*turn;o.kx=clamp((o.kx||0)-side*nudge,-4,4);
   if(!ended&&c>.8)r.damage=max(r.damage,clamp(.15+c/12))}
  else{
   // unless the player had just swerved across into the rival's nose: then it was the player's doing, and the player pays
   const cut=sm(1.2,3,max(0,-side*r.vel))*(1-corner*.5);
   o.v=mix(back,o.v-.15*c,cut);r.v=mix(front,r.v-.45*c,cut);o.br=1;
   if(bike)r.vel=side*nudge;else{r.yaw+=side*turn*(1+2*cut);r.vel+=side*nudge}
   if(!ended)r.damage=max(r.damage,mix(min(.22,c/30),clamp(.15+c/12),cut));   // a jolt, no more, when it was not the player's doing
   if(o.k==='bike')o.wob=max(o.wob||0,clamp(c/10)*.6)}
  return}
 // ---- side by side ----
 const pen=Wd-abs(dx),meIn=max(0,-side*r.vel),oIn=max(0,side*ovx),tot=meIn+oIn,u=max(0,-side*(r.vel-ovx));
 // who came across: whoever moved sideways towards the other faster; when neither did, the one coming up from behind.
 // Two cars drifting the same way through a bend and touching gently (u, how fast they close sideways, is small) share it
 const f=.5+((tot>.25?meIn/tot:ds<0?(r.v>o.v?.75:.5):(o.v>r.v?.25:.5))-.5)*sm(.4,1.5,u);
 // apart, half each; the player is never pushed into the barrier by somebody else, the other car gives way instead
 const room=max(0,W.in-.05-side*r.x);let mine=min(pen*.5,room);
 const ox=o.x;o.x=clamp(o.x-side*(pen-mine),-W.push,W.push);mine=pen-abs(o.x-ox);r.x+=side*mine;
 const J=.65*u+.4,toMe=room>.8?J:0;
 if(bike)r.vel=side*toMe;else r.vel+=side*toMe;
 o.kx=clamp((o.kx||0)-side*(J+(J-toMe)),-4,4);
 if(ended)return;
 // still leaning on each other: the rub goes on costing a little, mostly to whoever keeps pushing; the knock itself counts once
 if(was||o.tc>0){const g=h*(.8+.25*min(6,u));r.v=max(0,r.v-g*(.15+1.1*f));o.v=max(0,o.v-g*(.15+1.1*(1-f)));return}
 o.tc=.35;
 const rub=.25+.32*min(6,u),turn=.05*clamp(J/2.5)*clamp(abs(ds)/L*2);
 r.v=max(0,r.v-rub*(.15+1.1*f));o.v=max(0,o.v-rub*(.15+1.1*(1-f)));if(f<.5)o.br=1;
 if(!bike)r.yaw-=side*sign(ds)*turn*(1-.5*f);o.y-=side*sign(ds)*turn;
 r.damage=max(r.damage,f>.5?clamp(.15+.6*f*min(1,u/3)):.1);
 if(bike&&f>.6&&u>4){r.p.slideR=max(r.p.slideR,min(.7,.25+.08*(u-4)));if(u>11&&f>.8)BIKE.crash(r.p)}   // a rider who throws the bike at somebody may not stay on it
 if(o.k==='bike')o.wob=max(o.wob||0,clamp(u/4)*(.2+.4*(1-f)));
 if(o.k==='bike'&&o.ai&&f<.2&&u>11&&AIK.on())aiCrash(o)   // racing: an opponent who throws the bike at the player may not stay on it either
}
// ---------- racing (24 Dec 2026): fair opponents ----------
// In a race every opponent drives to the limits of the player's own vehicle, and to no others: the corner speed the 911 can hold (the
// pilots' table: raceStep's yaw and slip lines at full lock), the 911's braking, its automatic's drive, shift cuts, drag and top speed
// (59.2 m/s; 68 on the boost, which they fill in the bends and spend as the player does). On a bike race the bike's own (bike.js BK).
// Their skill (AIK.TUNE, by race and rival) is how much of those limits they use: 1 is the test pilot, a good driver.
// Nobody's pace reads the gap to the player: no rubber band, no waiting, no letting by. The one give: an opponent more than 70 m behind
// the player gains up to 3% of skill, and none in the last third. Story code may still hold one for a beat it shows (d.hold, m/s) or cap
// a place the road's heading does not show (d.cap, m/s); d.pace, RT.corner and a duel's script are not read in a race (AIK.fair).
// A referee undoes what story code writes into o.v / o.s between steps beyond what the vehicle could have done.
// They race: the line (outside in, inside at the apex), defend the inside into a bend with one move, cover a slipstream, attack (slipstream,
// out-braking, the switchback), lean on a door if that is who they are, and make mistakes under pressure (run wide, lock up, miss a shift)
// on a seeded random. Contacts, walls and traffic cost them what they cost the player; a rider who is hit hard enough goes down.
const AIK=(()=>{
 const P0={brake:1,err:.07,def:.6,att:.6,lean:0,boost:.5,feint:0,line:.85};
 // who they are on the road (docs/CAMPAIGN.md, writing/VOICE.md)
 const PERS={
  vera:{err:.024,def:.55,att:.7,line:1},                       // clean and fast
  aria:{brake:1.05,err:.1,def:.85,att:.95,lean:.7,boost:.85},  // "Then stop braking"
  gemma:{brake:1.05,err:.09,def:.6,att:.9,lean:.3,boost:.7},   // "You brake like you're sorry"
  theo:{err:.12,def:.4,att:.8,boost:.6},                        // commits; walks into the pond
  tripp:{err:.08,def:1,att:.7,lean:1,boost:.6},                 // pleasant, and closes the door
  julian:{err:.08,def:.6,att:.6,feint:1},                       // shows one side, takes the other
  sebastian:{err:.1,def:.25,att:.3,boost:.3},                  // from a sofa
  charlie:{err:.18,def:.5,att:.85,boost:.95},                   // loud, hopeful, hopeless
  darius:{err:.03,def:.6,att:.5,line:1},                       // corrections, not opinions
  fitz:{err:.16,def:.4,att:.7,boost:.8},                        // vain
  hollis:{err:.07,def:.7,att:.5},
  coralie:{err:.1,def:.5,att:.8,boost:.7},                     // warm, fast, tells too much
  grant:{err:.04,def:1,att:.4,lean:.4,boost:.3,line:.95},       // immovable
  alexander:{err:.1,def:.4,att:.7,boost:.6},                   // cheerful, lost
  scarlett:{err:.03,def:.7,att:.8,line:1},                     // quiet and exact
  leo:{err:.24,def:.3,att:.95,boost:1,line:.7},                 // operatic: loses magnificently
  conrad:{err:.016,def:.75,att:.6,boost:.4,line:1},             // a verdict
  marina:{err:.024,def:.8,att:.85,boost:.6,line:1},
  naomi:{err:.03,def:.6,att:.6,line:1},
  bianca:{err:.06,def:.6,att:.6}};
 // skill by race: k is the share of the limits (carHold, the 911 as it really drives), a name times its own factor. race-difficulty (25 Dec),
 // calibrated with docs/polish/tools/race-difficulty/ (docs/polish/race-difficulty.md): Friday against each road's own pilot (routes/<road>/
 // pilot.js, which the story tests need to win): it wins by 1-4 s. Saturday and Sunday against a driver who drives the car as it goes (goodpilot.js:
 // the pilots' line and margin, with the steer-in help any player gets): Saturday it wins by up to a second, Sunday the rival is a second or so
 // ahead, so a cleaner, later-braking drive that uses the slipstream and the slide's boost wins. Bikes as they were. `street`: see wideBend.
 // nitrous (25 Dec): `n2o` names the rival with one shot of nitrous (N2O.rival), only when the player has some
 const TUNE={
  'ridge-gate':{k:.88},home:{tt:1.03},libra:{tt:.988},
  keepup:{k:.759,tt:.982},aries:{k:.729,street:.6,tt:1.022},gemini:{k:.85,Gemma:1,Aria:.99,Theo:.98},
  regents:{k:.925,tt:.951,Tripp:1.01,Sebastian:.98,Charlie:.99},cancer:{k:.875,tt:.987},taurus:{k:.842,tt:.937},sagittarius:{k:.89,tt:.966},scorpio:{k:.905},
  leo:{k:.8,tt:.963,Leo:1.01,Aria:1.01,Gemma:1,Grant:.99,Coralie:.99,Alexander:.99,Scarlett:1},virgo:{k:.787,tt:1.013},
  aquarius:{k:.851,Naomi:1.01,Theo:.98},rivalry:{k:.813,tt:.986,n2o:'Tripp',Tripp:1.01,Julian:1,Hollis:.99,Fitz:.97,Darius:1},capricorn:{k:1.011,tt:.957,n2o:'Conrad'},pisces:{k:.923,tt:.967,n2o:'Marina'}};
 const on=()=>RT.mode==='race'&&(typeof RACE_FAIR==='boolean'?RACE_FAIR:typeof ROUTE==='object');
 const seedOf=t=>{let q=2166136261;for(const c of t)q=Math.imul(q^c.charCodeAt(0),16777619);return q>>>0};
 // ---- the player's vehicle, as the pilots read it ----
 let T=null,tries=-1;
 const s0=()=>roadStart,s1=()=>roadStart+track.length-4;
 // the 911: fastest speed a bend of curvature c (per metre, raceStep's own measure) holds with m of margin (pilot.js vtab, m 1.12 = the pilots)
 function carBend(c,m){if(c<1e-5)return 70;let lo=6,hi=70;for(let i=0;i<18;i++){const v=(lo+hi)/2;if(sin(max(.02,.245-c*v*.19))*min(34,v*.945)>.108*c*v*v*m)lo=v;else hi=v}return lo}
 // race-difficulty (25 Dec): the rivals' bends are the 911 as raceStep really drives it. Steering into a bend takes up to 42% of its outward pull
 // away (raceStep's hold: every player gets it by steering in), which the pilots' table leaves out, so a player who simply drives the car as it
 // goes took the tight bends a quarter faster than any rival and won by 10-25 s. carHold(c,m): carBend with the hold, margin m (1.12, the pilots').
 // The old table (car0) still gives the time trial's par (AIK.par), so the trial is as it was.
 function carHold(c,m){if(c<1e-5)return 70;const H=1-.42*sm(.002,.012,c);let lo=6,hi=70;for(let i=0;i<18;i++){const v=(lo+hi)/2;if(sin(max(.02,.245-c*v*.19*H))*min(34,v*.945)>.108*c*v*v*m*H)lo=v;else hi=v}return lo}
 // A race whose TUNE says `street` (Aries: Aria, "Then stop braking"; its pilot goes nearly flat) may also run the car out over the street's
 // width on a short bend, as a driver straightens a kink: wideBend(s,w) is the fastest over spans of 8 to 140 m with the bend's lateral excess
 // (at full lock, with the hold) times the time on it no more than w metres (that share of the width)
 const outward=(c,v)=>{const q=1-.42*sm(.002,.012,c);return .108*c*v*v*q*1.12-sin(max(.02,.245-c*v*.19*q))*min(34,v*.945)};
 function wideBend(s,w,v0){let best=70;
  for(const Lw of [4,8,14,24,40,70]){const th=abs(heading(s+Lw)-heading(s-Lw));if(th<1e-4)continue;const c=th/(2*Lw),t=2*Lw,ok=v=>outward(c,v)*t/v<=w;
   if(ok(best))continue;let lo=6,hi=best;for(let i=0;i<16;i++){const v=(lo+hi)/2;if(ok(v))lo=v;else hi=v}best=lo}
  return max(v0,best)}
 function build(){
  const n=floor((s1()-s0())/2),car=new Float32Array(n),car0=new Float32Array(n),bike=new Float32Array(n),st=(TUNE[RT.id]||{}).street||0;
  for(let i=0;i<n;i++){const s=s0()+2*i,c=abs((heading(s+8)-heading(s-3))/11);car0[i]=carBend(c,1.12);car[i]=carHold(c,1.12);
   if(st){const hw=RT.halfAt?RT.halfAt(s):4.61;car[i]=wideBend(s,st*max(0,2*(hw-.3)-1.2),car[i])}
   bike[i]=min(80,sqrt(9.81*3/max(abs((heading(s+10)-heading(s-6))/16),1e-4)))}
  T={car,car0,bike,n}}
 const at_=(A,s)=>A[clamp(floor((s-s0())/2),0,T.n-1)];
 // drive of the 911's automatic (raceStep: 10.4-4.1v/60 at full throttle, 2.2 during a shift), less rolling and air
 const BKX=()=>BIKE.BK;
 function bikeDrive(v){const B=BKX(),w=v/B.rw*60/TAU;let F=0;for(const g of B.ratios){const rpm=w*g;if(rpm>B.limit)continue;
   const Tq=GEARBOX.curve(B.torque,max(rpm,B.idle));F=max(F,Tq*B.eff*g/B.rw)}return min(F/B.mass,B.mu*9.81*.78)}
 // what one opponent may do: corner table, braking, drive (m/s² as a function of v and its slipstream), top speed
 // (race-difficulty: in a bike race a car keeps the old table, car0, and the time trial's par too: those are as they were)
 function limits(o){
  const bikeRace=ME==='bike',k=o.ai.k;
  if(bikeRace&&o.k==='bike'){const B=BKX();return {tab:T.bike,ck:k,dec:9.5*k*k*o.ai.P.brake,acc:(v,sl)=>bikeDrive(v)-(.6*B.cdA[1]*(1-B.draftGain*sl)*v*v+B.crr*B.mass*9.81)/B.mass,top:80}}
  const b=o.k==='bike';
  return {tab:o.par||bikeRace?T.car0:T.car,ck:k,dec:13/1.12*k*k*o.ai.P.brake*(b?.92:1),acc:(v,sl,cut)=>(cut?2.2:10.4-4.1*v/60)*(b&&v<30?1.12:1)-1.3-v*v*.00168*(1-.36*sl),top:59.2}}
 function init(r){
  if(!T)build();tries++;
  const tu=Object.assign({k:.9},TUNE[RT.id]);   // an entry with only a trial's `tt` keeps the .9
  for(const o of r.o){const nm=o.d.name,key=nm.toLowerCase().replace(/[^a-z]/g,''),P=Object.assign({},P0,PERS[key]||PERS[key.slice(0,4)]||{});
   // race-difficulty: a retry on the same page is not the same race (the first one is as it was); RACE_AI_SEED picks one for tests
   const salt=typeof RACE_AI_SEED==='number'?RACE_AI_SEED:tries;let q=seedOf(RT.id+':'+nm+(salt?':'+salt:''));const rng=()=>((q=Math.imul(1103515245,q)+12345|0)>>>0)/4294967296;
   const k=(typeof RACE_AI_K==='number'?RACE_AI_K:tu.k??.9)*(tu[nm]??1)*(typeof RACE_AI_SCALE==='number'?RACE_AI_SCALE:1);   // RACE_AI_K / RACE_AI_SCALE: for tests
   o.ai={k,P,rng,boost:1,gear:1,cut:0,slip:0,mv:0,def:0,err:null,ce:0,lt:0,down:0,ve:undefined,se:undefined};o.ai.L=limits(o)}}
 // how fast it may be going here: the bend table at its skill, and the braking for whatever comes within its stopping distance
 function look(o,L,k,dec){
  const s=o.s,v=o.v,D=v*v/(2*dec)+12;let lim=min(L.top,at_(L.tab,s+2)*k);
  for(let d=3;d<D;d+=3){const c=at_(L.tab,s+d)*k;if(c<lim)lim=min(lim,sqrt(c*c+2*dec*max(0,d-v*.12)))}
  return lim}
 // the bend's own limit where it is (no braking for what comes): a braking zone is where look() is well under it
 const here=(o,L,k)=>min(L.top,at_(L.tab,o.s+2)*k);
 // the one ahead it is closest behind (within 40 m) and the one closest behind it (within 22 m), player included
 function around(o,r,O){let ah=null,be=null,da=40,db=22;const all=[{s:r.s,x:r.x,v:r.v,k:ME,me:1},...O];
  for(const e of all){if(e===o||e.ai&&e.ai.down)continue;const g=e.s-o.s;if(g>.5&&g<da){da=g;ah=e}else if(g<=.5&&-g<db){db=-g;be=e}}
  return [ah,da,be,db]}
 // the referee: story code may not move an opponent further or faster than its vehicle could have between two steps
 const owned=o=>o.away||o.home||o.off||o.parked||o.d.story||o.s<-999;
 function referee(o,h){const F=o.ai;if(F.se===undefined||owned(o)||F.se<-999)return;
  // nothing drives them between two steps: any speed added there is taken back, and no more taken off than full braking would
  if(o.v>F.ve+.01)o.v=F.ve;else if(o.v<F.ve-26*h-.01)o.v=max(0,F.ve-26*h);
  const ds=o.s-F.se;if(abs(ds)<80&&abs(ds)>.01)o.s=F.se;
  if(F.xe!==undefined&&abs(o.x-F.xe)>9*h+.05&&abs(o.x-F.xe)<20)o.x=F.xe}
 // a clean run of the road at skill k (1: the full limits the rivals scale from; .9 is level with the reference driver) in the player's vehicle, start to finish, no traffic: seconds
 function par(k=1,real=false){if(!T)build();const o={k:ME,ai:{k,P:{brake:1}},s:0,v:0,par:real?0:1};const L=limits(o);let t=0,cut=0,g=1;const h=1/30,gl=[0,15.4,26,37,48,61.4];
  while(o.s<finish&&t<3600){const p=look(o,L,k,L.dec);cut=max(0,cut-h);if(L.top<70&&!cut&&o.v>gl[g]&&g<5){g++;cut=.18}
   o.v=p>o.v?min(p,o.v+max(0,L.acc(o.v,0,cut>0))*h):max(p,o.v-20*h);o.s+=o.v*h;t+=h}return t}
 // race-difficulty: the time trial's gold time. A clean run at the real limits (carHold, as the races) times the road's TUNE `tt`, set so a clean
 // run of goodpilot.js (trial, margin 1.12) is 2% over gold on Friday, 3% (silver, systems/races13.js: car medals x1, x1.03, x1.08) on Saturday,
 // 4% on Sunday; its cleanest (margin .8) lands 1-3% over gold, and the slide's boost does the rest. A bike race keeps the bikes' own par
 function trialPar(){const tu=TUNE[RT.id]||{};return ME==='bike'?par():par(1,true)*(tu.tt||1)}
 return {par,trialPar,PERS,TUNE,on,init,look,here,around,referee,owned,limits,carBend,carHold,get T(){return T},build}
})();
// one step of an opponent in a race (AIK): pace from its limits and racecraft, its line, its mistakes. Returns [aim, pace, cap].
function fairStep(o,r,O,h,lim,near){
 const F=o.ai,P=F.P,L=F.L,d=o.d,b=o.s,bv=o.v,third=finish*2/3,look=AIK.look;
 // a rider on the ground: slides, scrubbing speed, and is picked up and set off again
 if(F.down>0){F.down+=h;o.v=max(0,o.v-6.5*h);o.lean=ease(o.lean,F.dside*1.3,7,h);o.x=clamp(o.x+F.dside*.6*o.v*h*.1,-lim-.3,lim+.3);o.br=1;
  if(F.down>2.2&&o.v<1.5){F.down=0;o.v=0;o.lean=0;o.wob=.4;o.x=clamp(o.x,-lim,lim)}return [o.x,0,99,1]}
 const [ah,da,be,db]=AIK.around(o,r,O),gap=o.s-r.s;
 // skill. race-difficulty: a band as mild one way as the other, and only out of reach: 80-220 m behind the player up to 3% more, as far ahead up
 // to 3% less; nothing within 80 m (so never in sight of a car on their tail) and nothing in the last third
 let k=L.ck*(1+.03*(sm(80,220,-gap)-sm(80,220,gap))*(1-sm(third-200,third,max(o.s,r.s))))*(d.push||1);
 let dec=L.dec;
 const bc=(heading(b+16)-heading(b-2))/18,cA=(heading(b+52)-heading(b+22))/30,bend=abs(cA)>.0035,R=lim-.55;
 const pressure=be&&db<14?1-db/14:0,attacking=ah&&da<26&&(ah.v>bv-6);
 // slipstream (the same rule as the player's): right behind someone at speed, less air
 F.slip=ease(F.slip,ah&&da>1.5&&da<38?(1-da/38)*max(0,1-abs(ah.x-o.x)/2.1)*.7*sm(18,40,bv):0,3,h);
 // out-braking: close behind into a braking zone, they brake later (and risk more)
 const lk=look(o,L,k,dec),braking=lk<AIK.here(o,L,k)-3&&lk<bv+1.5;
 if(attacking&&da<14&&braking)dec*=1.08+.06*P.att;
 // ---- mistakes: at the entry of a bend, now and then, more often with someone on their tail ----
 if(braking&&!F.ce){F.ce=1;const p=min(.3,P.err*(1+1.2*pressure+(attacking?.5:0))*(typeof RACE_AI_ERR==='number'?RACE_AI_ERR:1));   // race-difficulty: pressure x2.2 at most (was x3.6: a car on their tail saw them run wide at nearly every bend, which read as letting him by)
  if(F.rng()<p){const q=F.rng();F.err=q<.5?{t:0,len:1.5,kind:'wide',side:-sign(cA)||1}:q<.8?{t:0,len:.9,kind:'lock'}:{t:0,len:.8,kind:'shift'};F.errs=(F.errs||0)+1}}
 else if(!braking&&F.ce&&lk>bv+2)F.ce=0;
 let errV=1,errX=0,accK=1;F.accK=1;
 if(F.err){const E=F.err;E.t+=h;const q=sm(0,.3,E.t)*(1-sm(E.len*.6,E.len,E.t));
  if(E.kind==='wide'){errV=1-.1*q;errX=E.side*1.1*q;if(o.k==='bike')o.wob=max(o.wob||0,.25*q)}
  else if(E.kind==='lock'){errV=1-.13*q;o.br=1}
  else F.accK=.25;
  if(E.t>E.len)F.err=null}
 // ---- pace ----
 let pace=look(o,L,k,dec)*errV;
 if(d.cap!==undefined)pace=min(pace,d.cap);if(d.hold!==undefined)pace=min(pace,d.hold);
 // the boost: filled in the bends (as a slide fills the player's), spent on a straight to pass, to hold a place, or late on in the lead
 const straight=look(o,L,k,dec)>bv+5&&!bend&&abs(bc)<.004;
 F.boost=clamp(F.boost+h*(abs(bc)>.006&&bv>14?.035:0));
 const want=straight&&bv>8&&F.boost>.05&&(attacking&&da<45||pressure>.3||o.s>third&&gap>0&&gap<30)&&F.rng()<P.boost*.5+.5;
 F.fire=want?1:0;
 // ---- the line ----
 const wander=.25*d.amp*(1.1*sin(.017*b+1+d.ph)+.7*cos(.029*b+d.ph));
 let aim=clamp(d.lane,-R,R)*.4+wander+P.line*(clamp(bc*116,-1,1)*R*.85-clamp(cA*90,-1,1)*R*.45*(1-sm(.004,.012,abs(bc))));
 // defend: someone close behind into a bend: the inside, one move, made before they are alongside; on a straight, cover their slipstream
 F.mv=max(0,F.mv-h);
 if(be&&db<20&&db>4.5&&F.rng()<P.def*h*6+(F.def?1:0)){
  if(!F.def&&F.mv<=0){F.def=bend?sign(cA)*R:clamp(be.x,-R,R);F.mv=3.2;F.defs=(F.defs||0)+1}}
 if(F.def&&(!be||db>26||db<3.5&&abs(be.x-o.x)>1.6))F.def=0;   // they dropped back, or they are alongside: no second move
 else if(F.def&&F.mv<=0&&!bend){F.def=0;F.mv=1.2}   // race-difficulty: the move lasts its bend (or 3.2 s on a straight), not as long as somebody is behind
 if(F.def)aim=F.def;
 // attack: close behind: out of the slipstream to the side with room; into a bend the inside, or the outside for the switchback
 if(attacking&&!F.def){
  const inside=sign(cA)||sign(o.x-ah.x)||1,shut=bend&&abs(ah.x-inside*R)<1.4;
  let side=bend?(shut?-inside:inside):(abs(ah.x+2.4)<=R&&(abs(ah.x-2.4)>R||o.x<ah.x)?-1:1);
  // race-difficulty: a side once taken (pulling out to pass, or alongside) is kept until the pass is done or given up, not swapped at every step
  if(F.as&&da<9&&abs(ah.x+F.as*2.45)<=R+.3)side=F.as;
  if(P.feint&&da<16){F.ft=(F.ft||0)+h;if(F.ft<.6)side=-side}else F.ft=0;
  // race-difficulty: on a straight they tuck into the slipstream first (in line, the air easier) and pull out only when close, carrying the
  // speed it gave them (the slingshot); into a bend, the side as before. (Out of the tow at 22 m they gained nothing and sat a length behind.)
  const tow=!bend&&da>8&&abs(bc)<.004&&ah.v>bv-3;
  if(da<22){aim=clamp(tow?ah.x:ah.x+side*2.45,-R,R);if(!tow&&da<9)F.as=side}}
 if(!attacking||da>12)F.as=0;
 aim+=errX;
 // leaning on a door: alongside, those who do close in until they touch (touchPlayer and the rubs below judge who came across)
 F.lt=max(0,F.lt-h);if(P.lean&&be&&db<3&&abs(be.x-o.x)<2.6&&F.rng()<P.lean*h*.5)F.lt=1.1;
 if(F.lt>0&&be)aim=be.x+sign(o.x-be.x||1)*1.7;
 return [aim,pace,99,0,want]}
// a rider down (an opponent's bike, by the player's rules in bike.js: thrown by a blow over 13 m/s, the barrier hard, or throwing the bike at
// somebody). A car is never spun or flipped, the player's included: it loses the speed and shakes
function aiCrash(o){const F=o.ai;if(!F||F.down||o.k!=='bike')return;F.down=1e-4;F.dside=sign(o.lean)||sign(o.kx||0)||1;F.crashes=(F.crashes||0)+1;F.err=null}
// two opponents touching: touchPlayer()'s rules between two of them. Nose to tail the one behind is held there and loses about all it was
// closing at, the one in front is shoved on by a third of it (at most 4 m/s) and turned a touch; side by side both are put apart (no part of
// one inside the other), and whoever came across into the other loses most of the speed
function touchPair(a,b,h,half){
 const [L,Wd]=reach(a.k,b.k),ds=a.s-b.s,dx=a.x-b.x;
 const id=b.d.name,was=a.rub&&a.rub[id];a.rub=a.rub||{};a.rub[id]=0;
 if(abs(ds)>=L||abs(dx)>=Wd)return;
 a.rub[id]=1;
 const railOf=o=>half?RT.halfAt(o.s)-.01:4.6;
 if((L-abs(ds))/L<(Wd-abs(dx))/Wd){
  const back=ds<0?a:b,front=ds<0?b:a,c=back.v-front.v,corner=sm(.15,.7,abs(dx)/Wd),side=sign(front.x-back.x)||1;
  back.s=front.s-L;if(c<=0)return;
  const fv=front.v+min(4,.35*c);back.v=max(0,fv-.3*c-.3);front.v=fv;back.br=1;
  front.y+=side*.07*clamp(c/8)*corner;front.kx=clamp((front.kx||0)+side*.9*clamp(c/8)*corner,-4,4);
  if(front.k==='bike')front.wob=max(front.wob||0,clamp(c/10)*.6);if(back.k==='bike')back.wob=max(back.wob||0,clamp(c/14)*.4);
  front.ai.contacts=(front.ai.contacts||0)+1;back.ai.contacts=(back.ai.contacts||0)+1;return}
 const pen=Wd-abs(dx),side=dx<0?-1:1,va=a.lx===undefined?0:clamp((a.x-a.lx)/h,-8,8),vb=b.lx===undefined?0:clamp((b.x-b.lx)/h,-8,8);
 const aIn=max(0,-side*va),bIn=max(0,side*vb),tot=aIn+bIn,u=max(0,-side*(va-vb));
 const f=.5+((tot>.25?aIn/tot:ds<0?(a.v>b.v?.75:.5):(b.v>a.v?.25:.5))-.5)*sm(.4,1.5,u);   // a's share of the fault
 a.x=clamp(a.x+side*pen*.5,-railOf(a),railOf(a));b.x=clamp(b.x-side*pen*.5,-railOf(b),railOf(b));
 const left=Wd-abs(a.x-b.x);if(left>0){if(abs(a.x)>=railOf(a)-.02)b.x-=side*left;else a.x+=side*left}   // against the barrier the other one gives
 const J=.65*u+.4;a.kx=clamp((a.kx||0)+side*J*.6,-4,4);b.kx=clamp((b.kx||0)-side*J*.6,-4,4);
 if(was){const g=h*(.8+.25*min(6,u));a.v=max(0,a.v-g*(.15+1.1*f));b.v=max(0,b.v-g*(.15+1.1*(1-f)));return}
 const rub=.25+.32*min(6,u);a.v=max(0,a.v-rub*(.15+1.1*f));b.v=max(0,b.v-rub*(.15+1.1*(1-f)));if(f>.5)a.br=1;else b.br=1;
 a.ai.contacts=(a.ai.contacts||0)+1;b.ai.contacts=(b.ai.contacts||0)+1;
 for(const [o,q] of [[a,f],[b,1-f]])if(o.k==='bike'){o.wob=max(o.wob||0,clamp(u/4)*(.2+.4*(1-q)));if(u>11&&q>.8)aiCrash(o)}
}
// an opponent against traffic: the player's own rules (raceStep, "the player against traffic"): square into the back of one costs most of the
// speed and it is held there and worked round; a car coming the other way takes nearly all; a scrape costs a little; and no part of one inside the other
function touchTraffic(o,e,h,half){
 const [L,Wd]=reach(o.k,'traffic'),ds=o.s-e.s,dx=o.x-e.x,F=o.ai;
 if(abs(ds)>=L||abs(dx)>=Wd)return;
 let side=dx<0?-1:1;const rail=half?RT.halfAt(o.s)-.01:4.6;
 if(abs(dx)<Wd-.5&&ds<-L+1.6){
  if(!F.th){const v0=o.v;o.v=e.v<0?min(o.v*.3,9):min(o.v,max(0,e.v)+3);e.v=e.v<0?0:e.v+min(7,(v0-e.v)*.4);F.th=.7;F.hits=(F.hits||0)+1}
  e.hit=2.5;o.s=e.s-L;o.v=min(o.v,max(0,e.v)+5);if(abs(e.x)>1)side=-sign(e.x);o.kx=side*2.4;o.br=1
 }else if(abs(dx)<Wd-.5&&e.dir>0&&ds>0){e.s=o.s-L;e.v=min(e.v,o.v*.95)}
 else{
  o.x=clamp(e.x+side*Wd,-rail,rail);if(abs(o.x-e.x)<Wd-.02)e.x=o.x-side*Wd;o.kx=side*1.9;
  if(!F.sc){o.v*=.86;F.sc=.7;F.hits=(F.hits||0)+1;if(o.k==='bike')o.wob=max(o.wob||0,.5)}
 }}
// how far past the edge the ground is open on side e (+1/-1) at s: ROUTE.verge, else the paved shoulder, short of any car parked at the kerb (PARKED)
let vergePark=null;
function vergeAt(s,edge,e){const V=RT.verge;let w=typeof V==='function'?max(0,+V(s,e)||0):typeof V==='number'?V:typeof paved==='function'?clamp(paved(s)-.9-edge,0,3):0;
 if(w>0&&typeof PARKED!=='undefined'&&Array.isArray(PARKED)){
  if(!vergePark)vergePark=PARKED.filter(p=>typeof p.s==='number'&&typeof p.x==='number').sort((a,b)=>a.s-b.s);
  for(const p of vergePark){if(p.s<s-4)continue;if(p.s>s+4)break;if(sign(p.x)===e)w=min(w,max(0,abs(p.x)-1.1-.95-edge))}}
 return w}
function raceStep(r,h,a){
 if(RT.parLimit&&!RT.par){RT.par=+AIK.trialPar().toFixed(2);RT.limit=round(RT.par*1.15);if(!r.time)r.left=RT.limit}   // racing: time trial from the menu (modes.js)
 let {s,x,v}=r;const O=r.o,T=r.tr,ended=r.end>0,half=RT.halfAt&&RT.halfAt(s),W=half?{rail:half,in:half-.01,soft:half-.43,push:half+.03}:{rail:4.61,in:4.6,soft:4.18,push:4.64};
 // racing: off the line where the world is open. On a drive that is not a race (a cruise, free drive, or a story drive that sets RT.roam) the
 // edge is no longer a wall where the road says there is more ground (ROUTE.verge(s), metres; by default a paved shoulder, paved(s) past half):
 // the car runs onto it, on a rougher surface, and only meets the barrier at its far side
 const vg=(RT.mode==='cruise'||RT.roam)&&!r.p?vergeAt(s,W.rail,x<0?-1:1):0;W.edge=W.rail;if(vg>.05){W.rail+=vg;W.in=W.rail-.01}
 if(r.end>0&&r.n2u&&!r.n2k)N2O.commit(r);   // nitrous: the shots used are spent from the save at the line
 if(r.end>0){holdEnd(r,h);a=r.park&&RT.mode!=='cruise'?parkAct(r):{};if(RT.stop&&!r.fail)rollTo(r,h,RT.stop);else r.v*=exp(-h*.52)}else r.time+=h;
 if(r.p)BIKE.drive(r,h,a,ended);
 else{
 let curve=(heading(s+8)-heading(s-3))/11;
 let k=clamp((a.right||0)-(a.left||0),-1,1);
 const throttle=clamp(+a.gas||0),brake=clamp(+a.brake||0),hand=!!a.slide&&v>9;
 r.turn=ease(r.turn,k,hand?11:8,h);r.brake=ease(r.brake,brake||+hand,17,h);
 const boost=!!a.boost&&r.boost>0&&v>8&&throttle&& !brake;
 const n2e=N2O.step(r,h,a,v,throttle,brake,ended);   // nitrous: 0 unless a shot is lit
 // arcade handling: steering into a bend gets help, and a slide into it is the quick way round (it fills the boost)
 const into=clamp(k*sign(curve))*sm(.002,.012,abs(curve)),drifting=hand&&into>.3;
 r.fire=ease(r.fire,+boost,10,h);r.boost=clamp(r.boost+(boost?-.26:drifting?.3*sm(14,30,v):hand?.068:0)*h);
 // a held slide into a bend ends in a kick of speed when it is let go: the longer and cleaner, the bigger (up to 4.5 m/s)
 r.dt=drifting?(r.dt||0)+h:hand?(r.dt||0):0;if(!hand&&r.held>.45&&!ended){r.v+=min(4.5,(r.held-.3)*3.2);r.kick=1}r.held=hand?r.dt:0;r.kick=max(0,(r.kick||0)-2*h);if(r.kick>0)r.fire=max(r.fire,r.kick);   // the exhaust flares with it
 const TU=raceTune();   // racing: TUNING API (stock: grip 1, brake 1, gear 0, turn 1, which is the car exactly as it was)
 r.skid=ease(r.skid,hand?1:clamp((abs(r.turn)*v-34*TU.grip)*.052+brake*.32),10,h);
 r.shift=max(0,r.shift-h);r.damage=max(0,r.damage-2*h);
 // r-drive: the automatic is this shift table and drive term, unchanged; GEARBOX.shown only gives it real revs. Manual: GEARBOX.drive
 let drive;
 if(GEARBOX.on(a,ended))drive=GEARBOX.drive(r,h,a,v,throttle);
 else{
 let lim=[0,15.4,26,37,48,61.4],g=r.gear;
 if(!r.shift&&(v>lim[g]&&g<5||g>1&&v<lim[g-1]*.86)){r.gear+=v>lim[g]?1:-1;r.shift=.18}
 GEARBOX.shown(r,h,v,throttle);
 drive=throttle*(r.shift>0?2.2:10.4-4.1*v/60)}
 if(TU.gear&&r.gear<5)drive*=1-.06*TU.gear;
 // racing: the slipstream, by the opponents' rule (fairStep): right behind one at speed, a third less air
 {let sl=0;if(AIK.on())for(const o of O){const dd=o.s-s;if(dd>1.5&&dd<38)sl=max(sl,(1-dd/38)*max(0,1-abs(o.x-x)/2.1)*.7)}r.slip=ease(r.slip||0,sl*sm(18,40,v),3,h)}
 let force=drive-1.3-v*v*.00168*(1-.36*r.slip)-16*brake*TU.brake+boost*8.35+N2O.ACC*n2e-r.skid*(drifting?1.5:4.21)-14*max(0,min(abs(x),W.edge)-W.soft)-(abs(x)>W.edge?3+2*(abs(x)-W.edge):0);
 // cruise: never past the far edge of the parking zone, the car brakes itself when it is about to
 if(RT.park&&!ended){const need=v*v/(2*max(.6,RT.park.to-1-s));if(need>11||s>RT.park.to-2)force-=min(34,need*1.12+(s>RT.park.to-2?14:0))*clamp(v/1.5)}
 r.v=clamp(r.v+h*force,0,boost?68:max(59.2*(1+.05*TU.gear)+N2O.TOP*(r.n2a||0),v-h*6));
 const hold=1-.42*into;   // how much of the bend's outward pull is left when steering into it
 let yawTarget=r.turn*(.245+hand*.34)-curve*v*.19*hold;
 r.yaw=ease(r.yaw,yawTarget,hand?6:10*TU.turn,h);
 let targetV=sin(r.yaw)*min(34,v*.945)-.108*curve*v*v*hold/TU.grip;
 r.vel=ease(r.vel,targetV,hand?3.4:8.7,h);
 r.roll=ease(r.roll,(r.turn*.032+curve*v*.065)*(2-TU.turn),5,h);
 r.x+=r.vel*h;
 if(abs(r.x)>W.rail){
 r.x=W.in*sign(r.x);
 if(r.damage<=0){r.v*=.9;r.damage=1}
 // bounced back off it; a car already turned away from it keeps its own heading
 r.vel=-sign(r.x)*max(2,abs(r.vel)*.42);r.yaw=-sign(r.x)*max(.12,-sign(r.x)*r.yaw)
 }
 r.s+=h*r.v*(1-r.skid*(drifting?.035:.075))*cos(r.yaw*.64);
 }
 // everything close enough to matter to anyone this step
 const near=T.length?r.ents.filter(e=>e.k!=='traffic'||abs(e.s-s)<830):O;
 // racing: opponents in a race drive by AIK (fairStep above); cruise guides, the finish roll and story-owned cars as before
 const FAIR=AIK.on();if(FAIR&&O.length&&!O[0].ai)AIK.init(r);
 for(const o of O){
 const d=o.d,fair=FAIR&&!ended&&r.time>0&&o.ai&&!AIK.owned(o);
 if(fair)AIK.referee(o,h);
 const b=o.s,bx=o.x,bv=o.v;
 if(ended){if(RT.stop&&!r.fail){if(o.mark===undefined)o.mark=RT.stop+(o.s>s?9:-9)*(1+O.indexOf(o));rollTo(o,h,o.mark)}else o.v*=exp(-h*.41)}
 const bc=(heading(b+16)-heading(b-2))/18;
 // racing: in a race they may use as much of the road as the player (the player's centre goes to half; theirs to within a body's edge of it)
 const lim=half?max(.9,RT.halfAt(b)-(fair?(o.k==='car'?.3:.2):(o.k==='car'?.89:.63))):fair?(o.k==='car'?4.3:4.4):d.lim;
 let aim=d.lane+d.amp*(1.1*sin(.017*b+1+d.ph)+.7*cos(.029*b+d.ph))+clamp(bc*116,-1.55,1.55)*(d.guide?.25:1),cap=99,fp=null;if(ended&&RT.stop)aim=lim-.1;
 if(fair){fp=fairStep(o,r,O,h,lim,near);aim=fp[0];
  if(fp[3]){o.s+=o.v*h;o.y=ease(o.y,0,4,h);GEARBOX.ai(o,h);continue}}   // down: sliding, not racing
 else{
 if(abs(b-s)<d.near&&abs(aim-x)<d.clear)aim=x+(bx<x?-d.side:d.side);
 if(d.duel&&!ended&&!FAIR){
  // give the player room: one of the two is going by, so keep to the other side of the road and stay there until it is done
  const gap=b-s;if(gap>-32&&gap<46){if(!o.side||abs(x-o.side*3)<1.3&&abs(gap)>9)o.side=x>0||x===0&&bx<x?-1:1;aim=mix(aim,o.side*min(3.5,lim),(1-sm(26,46,gap))*sm(-32,-18,gap))}else o.side=0
 }}
 if(near.length>1)[aim,cap]=thread(o,aim,r,near,lim);
 o.x=ease(bx,clamp(aim,-lim,lim),2.63,h);
 // nobody steers into the player's door: alongside, an opponent comes no closer sideways than a hand's width
 // racing: unless they lean on it (AIK: who they are): then they close in no faster than 0.7 m/s and the rub is judged by touchPlayer
 const [Lp,Wp]=reach(ME,o.k),gp=r.s-b;
 if(!ended&&abs(gp)<Lp+.6&&abs(bx-r.x)>=Wp+.1&&abs(o.x-r.x)<Wp+.1){if(fair&&o.ai.lt>0){const t=r.x+(bx<r.x?-1:1)*(Wp-.12);o.x=bx<r.x?max(o.x,min(t,bx+.7*h)):min(o.x,max(t,bx-.7*h))}else o.x=r.x+(bx<r.x?-1:1)*(Wp+.1)}
 // a shove from a contact (touchPlayer) carries them sideways for a moment; a bike that took a knock wobbles and is ridden straight again
 if(o.kx){o.x=clamp(o.x+o.kx*h,-lim-.3,lim+.3);o.kx*=exp(-4.5*h);if(abs(o.kx)<.03)o.kx=0}
 // racing: the barrier costs them what it costs the player (a tenth of the speed and a bounce); a rider who meets it hard goes down
 if(fair){const rail=half?RT.halfAt(b):4.61,F=o.ai;F.wt=max(0,(F.wt||0)-h);if(abs(o.x)>rail){const lat=abs((o.x-bx)/h);o.x=sign(o.x)*(rail-.01);if(!F.wt){o.v*=.9;F.wt=.5;F.walls=(F.walls||0)+1;o.kx=-sign(o.x)*max(1.5,lat*.42);if(o.k==='bike'&&lat>7)aiCrash(o)}}}
 o.y=ease(o.y,atan2((o.x-bx)/h,max(5,bv)),7,h);
 o.lean=ease(o.lean,clamp(bc*bv*bv*.036+o.y*.46,-.71,.71),6,h);
 if(o.wob>.01){o.wt=(o.wt||0)+h;o.lean+=o.wob*.55*sin(o.wt*17)*min(1,h*14);o.y+=o.wob*.18*sin(o.wt*17+.9)*min(1,h*14);o.wob*=exp(-2.4*h)}else o.wob=o.wt=0;
 let pace;
 if(fair){
  // racing: the same drive, shifts, drag, braking and top speed as the player's vehicle (AIK.limits), and the boost as the player has it
  const F=o.ai,L=F.L;pace=min(cap,fp[1]);F.cut=max(0,F.cut-h);
  if(L.top<70){const gl=[0,15.4,26,37,48,61.4],g=F.gear;if(!F.cut&&(bv>gl[g]&&g<5||g>1&&bv<gl[g-1]*.86)){F.gear+=bv>gl[g]?1:-1;F.cut=.18}}
  const boost=fp[4]&&F.boost>0&&pace>bv+1;if(boost)F.boost=max(0,F.boost-.26*h);o.fire=ease(o.fire||0,+boost,10,h);
  // the 911's scrub in a bend (raceStep: the skid line and the slip in r.s): the steering this bend wants at this speed, on their line
  let skid=0,yw=0;if(L.top<70&&bv>12){const c=abs(heading(b+8)-heading(b-3))/11*.8,hold=1-.42*sm(.002,.012,c);yw=Math.asin(min(1,.108*c*bv*bv*hold/min(34,.945*bv)));skid=clamp((min(1,(yw+abs(o.y)+.19*c*bv*hold)/.245)*bv-34)*.052)}   // a change of line (o.y) steers too
  const ne=N2O.rival(o,r,h,F,L),na=o.n2a||0;if(na>0&&pace>L.top-1)pace=L.top+N2O.TOP*na;   // nitrous: the lead rival's one shot (Sunday, the last race)
  const top=na>0?max(boost?68:L.top,L.top+N2O.TOP*na):boost?68:L.top,acc=L.acc(bv,F.slip,F.cut>0)*F.accK+(boost?8.35:0)+N2O.ACC*ne-skid*4.21,dmax=(L.top<70?20:16.5)*(cap<99?1.05:1);F.prog=(1-skid*.075)*cos(yw*.64);
  o.v=pace>bv?min(pace,bv+max(0,acc)*h,max(top,bv-6*h)):max(pace,bv-min(dmax,(bv-pace)*9)*h,0);
 }else{
 pace=min(cap,51.0*d.pace-min(26,abs(bc)*(RT.corner||404))+min(5,max(-8,(s-b)*.195))+sin(b*.017+d.ph)*1.24);
 if(d.guide)pace=min(cap,guidePace(o,r,d));
 if(d.duel&&!FAIR)pace=min(cap,duelPace(o,r,d.duel,h));
 if(!ended)o.v=clamp(bv+h*clamp((pace-bv)*1.95,cap<99?-21:-13,9.85-bv*.082),0,d.duel?62:56*max(1,d.pace));
 }
 // right behind the player and in line with them: brake, late and hard like a racing driver, rather than drive into them; going round is the lane's business
 // racing: no harder than their own brakes (20 m/s², the 911's full braking); if that is not enough they hit, and pay for it (touchPlayer)
 if(!ended&&gp>0&&abs(o.x-r.x)<Wp+.25){const room=gp-Lp-1.1,want=r.v+sqrt(20*max(0,room))-(room<0?1.5:0);if(o.v>want){o.v=max(want,o.v-(fair?20:24)*h);pace=min(pace,want)}}
 o.br=ease(o.br,+(pace<bv-1.5),9,h);
 o.s+=o.v*h*(fair?o.ai.prog||1:1);
 GEARBOX.ai(o,h);   // r-drive: its engine and gear, seen and heard only
 }
 // ambient traffic keeps its lane and its distance from whatever is ahead of it
 const me={s:r.s,x:r.x,v:r.v,k:ME};
 for(const e of T){
 if(e.meet){
  const left=(e.meet-r.s)/max(18,r.v);
  const to=(e.meet-e.s)*e.dir,home=e.dir>0?310:150;
  if(e.wait){if(left>home/17)continue;e.wait=0;e.v=e.dir*e.u}
  else if(to>0)e.u=clamp(to/max(.5,left),e.dir>0?13:9,e.dir>0?20:22);
  else{e.u=17;if(e.s<s-330)continue;if(to<-40&&e.s-s>max(320,(RT.airAt(s)||[0])[0])){e.s=e.meet-e.dir*home;e.wait=1;continue}}   // the player never came: back round the bend, unseen
 }else if(e.s>s+800)continue; // far ahead it waits, so a long road keeps its traffic where it was laid out
 let tv=e.u,dir=e.dir,gap=1e9;
 {
  for(const f of near)if(f!==e){const ds=(f.s-e.s)*dir;if(ds>0&&ds<gap&&ds<9+abs(e.v)*1.3&&abs(f.x-e.x)<1.75){gap=ds;tv=min(tv,max(0,f.v*dir-(ds<11?3:0)))}}
  const ds=(me.s-e.s)*dir;if(ds>0&&ds<gap&&ds<9+abs(e.v)*1.3&&abs(me.x-e.x)<1.75)tv=min(tv,max(0,me.v*dir-(ds<11?3:0)));
 }
 if(e.hit>0){tv=0;if(abs(e.s-r.s)>28)e.hit=max(0,e.hit-h)}
 // a car left well behind comes round again ahead, out of sight; on a slow drive one that has run away drops back behind
 if(!e.meet&&e.s<s-330&&(e.dir<0||RT.mode!=='race')||e.s>s+780&&e.dir>0&&RT.mode==='cruise'){
  const z=e.s<s?s+560+(e.ph*97)%260:s-200-(e.ph*53)%90;
  if(z>RT.traffic.from-400&&z<RT.traffic.to&&!T.some(f=>f!==e&&abs(f.lane-e.lane)<1&&abs(f.s-z)<32)){e.s=z;e.x=e.lane;e.v=dir*e.u;e.y=0;e.hit=0}
 }
 const slow=tv<abs(e.v)-.4;
 e.v=dir*ease(abs(e.v),tv,slow?(e.hit>0?4:1.9):.55,h);e.br=ease(e.br,+slow,9,h);
 const W=RT.halfAt?RT.halfAt(e.s)-1:9,lx=clamp(e.lane,-W,W)+.16*sin(e.s*.021+e.ph)+(e.hit>0?sign(e.lane)*.9:0),px=e.x;
 e.x=ease(e.x,lx,1.4,h);e.y=ease(e.y,dir*atan2((e.x-px)/h,max(6,abs(e.v))),6,h);
 e.s+=e.v*h;
 }
 // the player against each opponent: see touchPlayer() above. Whoever runs into the other pays for it
 for(const o of O)touchPlayer(r,o,h,W);
 // racing: in a race, opponents against each other and against traffic by the player's own rules (touchPair, touchTraffic): solid, and
 // whoever runs into whom pays for it
 if(FAIR&&!ended&&r.time>0&&near.length>1){for(let i=0;i<O.length;i++){const o=O[i];if(!o.ai||AIK.owned(o)||o.ai.down)continue;o.ai.th=max(0,(o.ai.th||0)-h);o.ai.sc=max(0,(o.ai.sc||0)-h);
  for(const e of near){if(e===o)continue;if(e.k==='traffic')touchTraffic(o,e,h,half);else if(O.indexOf(e)>i&&e.ai&&!AIK.owned(e))touchPair(o,e,h,half)}}}
 else if(near.length>1)for(let i=0;i<O.length;i++)for(const e of near){
 const o=O[i];if(e===o||e.k!=='traffic'&&O.indexOf(e)<i)continue;
 const [L,Wd]=reach(o.k,e.k),ds=e.s-o.s,dx=e.x-o.x;
 if(abs(ds)<L&&abs(dx)<Wd){
  const p=(Wd-abs(dx))*(dx<0?-1:1)*min(1,h*16);
  if(e.k==='traffic')o.x=clamp(o.x-p,-W.push,W.push);else{o.x=clamp(o.x-p*.5,-W.push,W.push);e.x=clamp(e.x+p*.5,-W.push,W.push)}
  const back=ds>0?o:e,front=ds>0?e:o;
  if(abs(dx)<Wd-.4&&back.k!=='traffic'&&back.v>front.v)back.v=max(0,front.v-.5)
 }}
 // the player against traffic: a square hit costs most of the speed and the cars stay solid, a scrape costs a little
 for(const e of T){
 const [L,Wd]=reach(ME,'traffic'),ds=r.s-e.s,dx=r.x-e.x;
 if(abs(ds)>=L||abs(dx)>=Wd)continue;
 let side=dx<0?-1:1;
 if(abs(dx)<Wd-.5&&ds<-L+1.6){
  if(e.hit<=0){r.v=e.v<0?min(r.v*.3,9):min(r.v,max(0,e.v)+3);r.damage=1;e.v=e.v<0?0:e.v+min(7,(v-e.v)*.4);r.hits=(r.hits||0)+1}
  // held behind it and worked round on the side with more road
  e.hit=2.5;r.s=e.s-L;r.v=min(r.v,max(0,e.v)+5);if(abs(e.x)>1)side=-sign(e.x);r.vel=side*2.4
 }else if(abs(dx)<Wd-.5&&e.dir>0&&ds>0){e.s=r.s-L;e.v=min(e.v,r.v*.95)}
 else{
  r.vel=side*3.9;const t=clamp(e.x+side*Wd,-W.in,W.in);r.x=ease(r.x,t,20,h);if(abs(e.x+side*Wd)>W.in)e.x-=side*2.2*h;
  if(!r.damage){r.v*=.86;r.damage=.7;r.hits=(r.hits||0)+1}
 }
 }
 for(const o of O){o.lx=o.x;   // where each opponent stood after this step: touchPlayer() reads their sideways speed from it
  // racing: what the referee measures the next step against; a rider who lost more than 13 m/s in one blow is on the ground (as the player)
  const F=o.ai;if(F){if(FAIR&&!ended&&o.k==='bike'&&F.ve!==undefined&&!F.down&&F.ve-o.v>13&&!AIK.owned(o))aiCrash(o);F.se=o.s;F.ve=o.v;F.xe=o.x}}
 if(r.end)return;
 let lead=r.o[0],n=1;
 for(const o of O){if(o.s>lead.s)lead=o;n+=o.s>r.s}
 r.place=RT.mode==='cruise'?1:n;
 if(RT.mode==='timetrial'){
 // checkpoints put seconds back on the clock
 while(r.cp<RT.checkpoints.length&&r.s>=RT.checkpoints[r.cp]){r.extra+=Array.isArray(RT.bonus)?RT.bonus[r.cp]||0:RT.bonus;r.cp++}
 r.left=max(0,RT.limit+r.extra-r.time);
 if(r.s>=finish||r.left<=0){r.won=r.s>=finish;r.fail=+!r.won;r.finalV=max(1,r.v);r.finishTime=r.time;r.delta=0;r.end=.001}
 }else if(RT.mode==='cruise'){
 const P=RT.park;r.inZone=r.s>=P.from&&r.s<=P.to+7&&(r.x>=P.x[0]&&r.x<=P.x[1]||r.s>P.to-1.5);
 if(RT.free)r.inZone=r.s>=P.to-1.5&&(r.v<3||r.s>=P.to);   // racing: free drive ends at the end of the road, slow, whatever the lane
 if(r.inZone&&(r.v<.6||RT.free)&&r.time>1){r.won=true;r.finalV=1;r.finishTime=r.time;r.delta=0;r.end=.001}
 }else if(max(r.s,lead?lead.s:-1e9)>=finish){
 // the first racer over the line ends the event; everyone else takes the place they hold at that moment
 const o=lead||{s:-1e9,v:0};r.rival=max(0,O.indexOf(o));
 r.finalV=max(1,r.v,o.v);r.finishTime=r.time;r.delta=lead?abs(r.s-o.s)/max(1,r.v,o.v):0;r.won=r.s>o.s;r.end=.001
 if(r.won&&O.length>1){let c=null;for(const q of O)if(!c||q.s>c.s)c=q;r.rival=O.indexOf(c)}
 }
}
// Scene hand-off only (r.park is set by main.js when the page was opened with #next=...): after the flag the car
// is steered to the right-hand kerb and braked to a stop. Without r.park the finish is the original coast.
function parkAct(r){
 let d=clamp(((RT.halfAt?RT.halfAt(r.s)-.56:4.05)-r.x)*.5-.17*r.vel,-1,1)*clamp(r.v/7)*sm(0,.7,r.end);
 return {left:max(0,-d),right:max(0,d),brake:!RT.stop&&r.end>1.5&&r.v<8?.3:0}
}
// ROUTE.stop: past the flag everyone drives on to that mark and stands still there, and the hand-off waits for it. r.still counts seconds at rest.
function rollTo(q,h,mark){
 const left=mark-q.s,need=q.v*q.v/(2*max(.4,left));
 if(left<.4||q.v<.4&&left<3)q.v=0;else q.v=max(q.v-h*(need>3.5?need*1.04:1.2),min(q.v+4*h,12,sqrt(6*left)));
 q.still=q.v?0:(q.still||0)+h
}
function holdEnd(r,h){if(RT.stop&&!r.fail&&r.end>=2.8&&r.end<2.9&&!(r.still>.6)&&(r.held=(r.held||0)+h)<30)return;r.end+=h}
// where an opponent stands before the lights: on its grid slot, except that the original rival still rolls up during the opening
const gridS=(o,i,t)=>!i&&o.d.slot&&RT.intro?o.d.g[0]-21*(1-clamp((t-12)/3.96))**2:o.d.g[0];
// motion-cars: fx.js rolls the 911's wheels by how far it goes along the road (s). A story that moves it across the road (into a kerb, a bay,
// a turn round) left them still while it slid, and one that sends it the other way rolled them backwards. Here the rest is added: the distance
// it really goes, forwards or back by where its nose points. Drawn only: S is never written. A page that sets them itself (CARPATH.wheels) wins.
const MEROLL={S:null,t:-1,s:0,x:0};
function meRoll(t,S){const O=MEROLL,fresh=O.S!==S||t<O.t-.001||t-O.t>1,ds=S.s-O.s,dx=S.x-O.x;O.S=S;O.t=t;O.s=S.s;O.x=S.x;
 if(fresh||abs(ds)+abs(dx)>6||typeof CARPATH==='object'&&CARPATH&&CARPATH.ME&&CARPATH.ME.odo!=null)return;
 const d=hypot(ds,dx),dd=(ds*cos(S.yaw||0)+dx*sin(S.yaw||0)<0?-1:1)*d,W=FX.me.W&&FX.me.W[0];if(!W||abs(dd-ds)<1e-6)return;W.d=(W.d||0)+dd-ds;FX.me.roll=W.d}
function take(t,S=r,cameraMode=cam){
 let racing=t>=21,tt=t;
 const o0=S.o[0],slot=!!(o0&&o0.d.slot);
 let s=racing?S.s:0,x=racing?S.x:RT.startX,b=racing?S.b:o0?gridS(o0,0,t):-1e4,bx=racing?S.bx:o0?o0.d.g[1]:0;
 let h=racing?S.yaw:0,bh=racing?S.by:0,lean=racing?S.lean:0;
 // the player's bike and its rider, posed for this frame
 const fig=S.p&&BIKE.figure(t,S);
 let phone=false,brake=racing?S.brake:1-sm(18.8,20.7,t);
 // cars-fx: the player's springs, rolling wheels and steering for this frame, and the camera's feel (fx.js; reads S, never writes it)
 const fx=typeof FX==='object'&&FX.on?FX.pre(t,S,cameraMode):null,steerV=fx?fx.steer:S.turn;
 if(fx&&racing&&ME==='car'&&FX.me.M)meRoll(t,S);   // motion-cars: its wheels by the distance it really goes
 const fe=typeof FEEL==='object'&&FEEL.on;let stg=null;if(fe)FEEL.tick(t,S,cameraMode);   // r-feel: starts, beats, finishes, cameras (feel.js; reads S, never writes it)
 if(fig&&t<0){
 // title screen with the bike: a slow drift round it
 const A=.5+.16*sin(t*.31);camera(add(at(0,x),[4.1*sin(A)+.9,4.1*cos(A),.86+.08*sin(t*.2)]),add(at(0,x),[1.12,.1,.66]),37)
 }else if(!RT.intro&&t<0){
 // title screen on any other road: the same low front view, set off from wherever the car stands
 camera(at(4.84,x+4.42+.15*sin(t*.4),1.23),at(.14,x+1.21,1.17),38)
 }else if(!RT.intro&&t<RT.t0){
 // no opening on this road: a crane shot from ahead of the grid down to the chase position
 // r-feel: the grid staged (FEEL.stage: crane, the rear wheel as the engine is blipped, behind the starter); the same crane without it
 if(fe&&(stg=FEEL.stage(t,x)))camera(stg[0],stg[1],stg[2],stg[3]);else{
 let q=sm(RT.fly,RT.t0,t),g=max(0,...RT.opponents.map(d=>d.g[0]));camera(at(g+30-22*q,3.9-7.9*q+x*.4*q,4.7-(g>4?2.7:3.4)*q),at(g*.55+8-6*q,x*.6*(1-q*.5),.75),40+6*q)}
 }else if(t<0){
 camera([3.05+.15*sin(t*.4),4.84,1.23],[-.16,.14,1.17],38)
 }else if(t<5.04){
 let q=t/5;
 let tilt=sm(.04,.86,q);camera([1.16+q*2.14,11.5-q*2.43,2.04-q*.695],[-1.55-.59*tilt,-2.82,4.381-3.101*tilt],47-15*tilt)
 }else if(t<8.94){
 phone=true;let q=sm(5,9.6,t);camera([-.36+q*.12,-.58+q*.29,2.76-q*.62],[.015,0,.165],35.5,-.173,.016)
 }else if(t<11.8){
 let q=sm(8.94,11.8,t);camera([-1.37+.212-.12*q,.395-.022*q,1.099-.012*q],[-1.731,-.214,1.05+.043*q],36.3-2.1*q,-.012,.013)
 }else if(t<13.54){
 camera([-4.68+t*.097,-4.66,.69],[-1.11,-.4,.63],31)
 }else if(t<16.32){
 let q=t-13.54;
 camera([3.85-.33*q,2.86+.4*q,.478+.135*q],[.84,Math.min(-.35,b+.3),.878],32+q*1.7)
 }else if(t<17.57){
 let q=t-16.32;
 camera([.359+.084*q,.787,1.443],[1.255,.055,1.396],26.7-q*1.9,.005,.023)
 }else if(t<18.44){
 camera([-1.339,.414,1.107],[-1.707,-.162,1.111],29.6,-.014,.011)
 }else if(t<19.56){
 camera([.72,.831,1.40],[1.226,.12,1.39-(t-18.44)*.092],30.6,0,.016)
 }else if(fig){BIKE.view(t,S,cameraMode,fig,surface(s,x,h));if(fe)FEEL.bike(t,S)}   // r-feel: the finish cameras over it
 else{
 let v=racing?S.v:0;let extra=racing?0:1-sm(19.56,21,t);
 const n2=racing?S.n2e||0:0;   // nitrous: the lens opens, the camera falls back and shakes a little while a shot is lit (0 without one)
 let behind=chaseDist+.018*v+S.fire*.55+(fx&&racing?fx.lag:0)+.85*n2;   // cars-fx: the camera drifts in under braking, back under power
 let roll=(S.roll||0)+S.damage*.022*sin(t*83);
 let shift=sin(t*91)*S.damage*.079+n2*.022*sin(t*71);
 let f=45+v*.115+5*S.fire+9*n2;let heightCam=2.26+.007*v+shift;
 let d=heading(s+15)-heading(s);
 // fix-clipping: the chase camera stays over the road. Its swing (yaw, the bend ahead) may not carry it more than 0.6 m past
 // the rail at its own s, where walls, containers and cuttings stand; a soft limit, so it eases to the edge rather than stopping.
 let cx=x-1.28*h-.93*d;if(racing){const L=(RT.halfAt?RT.halfAt(s-behind):4.61)+.6,a=abs(cx),k=L-.6;if(a>k)cx=sign(cx)*(k+.6*Math.tanh((a-k)/.6))}
 let pos=at(s-behind,cx-3.5*extra,heightCam-.99*extra);
 let look=at(s+7,x*.83+h*1.12,.72+.18*extra);
 if(cameraMode===1){pos=at(s-4.7,x-.77*h,1.43+shift);look=at(s+8,x*.93+h*1.25,.79);f+=6}
 if(cameraMode===2){
 let low=tunnelAt(s,(a,b)=>sm(a-82,a-33,s)*(1-sm(b+12,b+67,s)));pos=at(s-9,x*.55,14.3-10.2*low);look=at(s+4,x*.46,.16);f=57
 }
 if(cameraMode===3){pos=at(s+.63,x-.22+h*.45,1.121+shift);look=at(s+10,x+4*h,.76);f=66+v*.085}
 if(RT.mode==='cruise')f-=3;
 // cars-fx: a little shake and a wider lens at speed (chase cameras); the cockpit rides in the body's own pitch and roll
 if(fx&&racing&&cameraMode!==2){if(cameraMode===3){pos=FX.attach(pos);look=FX.attach(look)}else{const rr=sub(at(s,1),at(s,0));pos=add(pos,add(mul(rr,fx.shake[0]),[0,0,fx.shake[1]]));look=add(look,mul(rr,fx.shake[0]*.4));roll+=fx.roll}f+=fx.fov}
 // r-feel: beats (overtake, near miss, launch, slipstream), the hood and bumper cameras (4, 5) and the finish cameras; fix-clipping's clamp above still holds for the chase
 let nearC=cameraMode===3?.07:.24;if(fe){const q=FEEL.cam(t,S,cameraMode,pos,look,f,roll,s,x,h);if(q){[pos,look,f,roll]=q;if(q[4])nearC=q[4]}}
 camera(pos,look,f,roll*(cameraMode===2?.3:1),nearC)
 }
 const eyeS=stg?stg[4]:!RT.intro&&t>=0&&t<RT.t0?max(0,...RT.opponents.map(d=>d.g[0]))+30-22*sm(RT.fly,RT.t0,t):s-chaseDist;
 const mc=surface(s,x,h),mb=surface(slot?b:0,bx,bh);
 POST.begin();gl.viewport(0,0,scene.width,scene.height);gl.clearColor(.025,.03,.063,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
 // the road shader lights and shadows one rival, the original bike; every other vehicle is listed in fleet() and lit by roadFX()
 const F={s,b,x,bx,mc,mb,phone,brake,slot,eyeS,glow:[]};
 // A road whose drawEnvironment takes a ninth argument draws a motorcycle's light and shadow under the player when it is 1.
 // Otherwise the road is told the player is far off to the side and roadFX lays the bike's light on it.
 if(fig)F.me={fig,M:mc,lit:drawEnvironment.length>8},F.helmet=cameraMode===3&&t>=19.56;
 // by day the road draws the shadows of the cars, so it has to know them first
 // fix-cars: the fleet is listed before the road by night too, and this frame's pose is kept, so a road's wet-road mirror can draw the vehicles (mirrorFleet in engine.js)
 F.h=h;MIRROR_NOW=phone?null:{t,mc,mb,s,b:slot?b:0,turn:steerV,lean,brake,slot};
 if(!phone){fleet(t,S,F,racing,h);if(fx)FX.frame(t,S,F);drawEnvironment(s,fig&&!F.me.lit?1e4:x,h,slot?b:-1e4,bx,bh,t,brake,+!!fig);if(fx)FX.ground(t);roadFX(t,F)}else fleetList.length=0;
 pose(t,mc,mb,phone,s,b,steerV,lean,brake,slot,slot?o0.d:null);
 if(fe&&!phone)FEEL.scene(t,S,F);   // r-feel: the starter at the kerb
 if(fx&&!phone)FX.draw(F);   // cars-fx: smoke, spray, sparks, flame (one pass)
 POST.end(F,S,t);
 return F
}
