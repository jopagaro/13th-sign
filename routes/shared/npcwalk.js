// ---------- motion-npc: how people on foot move on the route pages (Virgo, Libra, Leo and Aquarius call it from their people.js) ----------
// p.go = {pts, face, run}. The body has a real speed (p.vs): it speeds up and brakes (NPCW.acc, .brk), slows for a corner ahead and stops on its
// last point, so there is no glide on the first frame and no two-frame stop. p.v is the speed the body really moved at, so the legs agree with it.
// The walk's phase is driven by distance (one cycle per stride). Over the last metres the stride is fitted so the last step lands on the mark
// in the passing pose (phase .3 or .8: one foot under the hips, the other just off the ground behind), and the trailing foot then comes alongside
// as the walk fades into standing. A start takes the first step from that same pose.
// Turning is eased and capped (NPCW.turn standing, .turnWalk walking). A standing turn steps: the walk at a part weight, its phase driven by the turn.
// Speeds: each person's own clip pace (their stride over the walk's 1.083 s cycle, 0.87-1.06 m/s) times a factor of their own (0.93 to 1.07);
// p.speed, when a beat sets it, wins. Above 1.25x their pace the walk blends into the run on the same phase (both clips land the left foot at 0).
// Blocked by somebody (another walker, the player): they brake, then try a side step either way; only after NPCW.ghost seconds do they walk
// through (so no beat can hang). Where only the page's static blocks or bounds say no, the scripted way is the author's and they keep to it
// without the old 1.2 s freeze (a way that cuts a car's or a planter's margin is listed in docs/motion/done-npc-routes.md as a placement note).
const NPCW={acc:1.5,brk:2.0,turn:3.0,turnWalk:4.6,tacc:11,ghost:3,pass:.3};
const npcFrac=x=>x-floor(x);
// their own walking pace
function npcPace(p,I){
 if(p.pace)return p.pace;
 const vn=I&&I.stride&&I.clips&&I.clips.walk?I.stride/I.clips.walk[2]:1;let k=0;for(const c of String(p.model))k=(k*31+c.charCodeAt(0))%9973;
 return p.pace=vn*(.93+.14*hsh(k,7.3))}
// an eased, capped turn toward the heading tg: the turn speed p.om builds up at NPCW.tacc and brakes so it lands on tg without overshoot
function npcTurn(p,tg,h,cap,acc=NPCW.tacc){                                       // motion-player: acc (the player's walker turns quicker)
 const e=wrap(tg-p.a),want=sign(e)*min(cap,sqrt(1.6*acc*abs(e)),7*abs(e)),om=p.om||0;
 p.om=om+clamp(want-om,-acc*h,acc*h);p.da=p.om*h;p.a=wrap(p.a+p.da);return e}
// no target: the turn dies away. A listener (not the player, standing, nothing else asked of them) whose head has been turned more than
// 0.75 rad toward whoever speaks for 0.6 s turns their body most of the way after it, with the same stepping turn (their necks were held at the limit)
function npcCoast(p,h){
 if(p.steered){p.steered=0;return}                                                  // motion-player: the keys' walker (../shared/walker.js) turned him this frame
 const free_=!p.player&&!(typeof W!=='undefined'&&p===W.eli)&&!p.go&&p.aim==null&&!p.sitting&&!p.once&&!p.ride&&!p.fixLook&&!p.lift&&!(p.w&&p.w.sit>.2)&&(p.want==='stand'||p.want==='talk');
 if(free_&&p.turnTo==null){p.fT=abs(p.face&&p.face[0]||0)>.75?(p.fT||0)+h:0;if(p.fT>.6){p.turnTo=wrap(p.a+p.face[0]*.75);p.fT=0}}
 if(p.turnTo!=null){if(!free_){p.turnTo=null}else{const e=npcTurn(p,p.turnTo,h,NPCW.turn*.8);if(abs(e)<.04&&abs(p.om)<.3)p.turnTo=null;return}}
 p.da=0;if(p.om){p.om=abs(p.om)<.02?0:ease(p.om,0,12,h);p.da=p.om*h;p.a=wrap(p.a+p.da)}}
// one frame along p.go; returns the speed the body moved at (m/s)
function npcGo(p,h,I){
 // motion-player: up out of a seat first (the legs stand up where they sat, then the walk begins; they were walking off in the sitting pose)
 if((p.w&&p.w.sit||0)>.3&&!p.ride&&!p.lift){if(p.want==='sit')p.want='stand';p.vs=0;return 0}
 const g=p.go,P=g.pts,vn=npcPace(p,I),sp=g.run?3.4:(p.speed||vn);
 p.vs=min(p.vs||0,(p.v||0)+NPCW.acc*h+.02);                         // never faster than the body was really going
 let [ts,tx]=P[0],ds=ts-p.s,dx=tx-p.x,d=hypot(ds,dx);
 const done=()=>{const f=g.face;p.go=null;p.vs=0;if(f!=null)p.aim=f;return 0};
 while(d<(P.length>1?(abs(p.avA||0)>.15?.6:.25):.04)){P.shift();g.det=0;g.fit=null;   // motion-npc (wave 3): a turning point passed wide while going round somebody counts
  if(!P.length)return done();
  [ts,tx]=P[0];ds=ts-p.s;dx=tx-p.x;d=hypot(ds,dx)}
 const last=P.length===1,reach=last?.04:.25,dir=atan2(dx,ds);
 let rest=d;for(let i=1;i<P.length;i++)rest+=hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);
 // motion-npc (wave 3): keeping clear of people, Eli, cars (moving ones where they will be) and the page's blocks: a bend of the heading and a slowing
 const [av,sl]=npcAvoid(p,dir,rest,h,P[P.length-1]);p.avA=av;const dir2=dir+av;
 let cap=sqrt(1.5*NPCW.brk*max(0,rest-.04))+.05,want=dir2;               // brake to stop on the mark
 if(!last){const nd=atan2(P[1][1]-tx,P[1][0]-ts),th=abs(wrap(nd-dir));      // slow for the corner at the next point, and lean into it
  cap=min(cap,sqrt((sp*clamp(1.05-.42*th,.35,1))**2+1.5*NPCW.brk*max(0,d-reach)));if(d<.8)want=dir2+wrap(nd-dir)*.5*(1-d/.8)}
 npcTurn(p,want,h,NPCW.turnWalk);
 const k=clamp((cos(wrap(dir2-p.a))-.5)*2.2,0,1);let tgt=min(sp*k*sl,cap);
 // somebody or something in the way a little ahead: brake for it
 const la=min(d,.25+p.vs*.45),ahead=p.ghost||p.wait>NPCW.ghost||npcClear(p.s+cos(dir2)*la,p.x+sin(dir2)*la,p);if(!ahead)tgt=0;   // motion-npc (wave 3): along the way they are really going (round somebody)
 p.vs=max(0,p.vs+clamp(tgt-p.vs,-(k<.6||!ahead?2:1)*NPCW.brk*h,NPCW.acc*h));
 // the stride over the last metres, fitted so the legs reach the passing pose on the mark
 if(!g.run&&rest<2.4){const ph=p.ph.walk||0,str=I.stride||1.05,go=rest-reach;
  if(go>.15){let f=g.fit!=null?go/((g.fit-ph)*str):0;
   if(!(f>.78&&f<1.28)){g.fit=round((ph+go/str-NPCW.pass)*2)/2+NPCW.pass;if(g.fit-ph<.15)g.fit+=.5;f=go/((g.fit-ph)*str)}
   p.fit=clamp(f,.75,1.3)}}else p.fit=1;
 const st=min(d,p.vs*h);
 if(last&&d<.15&&(!ahead||st<1e-5))return done();                      // as near the mark as the way lets them
 if(st<1e-5){if(!ahead)npcBlocked(p,h,g,ds/d,dx/d);return 0}
 // they walk where they face (a few degrees either way): round a bend rather than crab across it; the last half metre goes straight to the mark
 const md=last&&d<.5&&abs(av)<.05?dir:p.a+clamp(wrap(dir2-p.a),-.15,.15),ns=p.s+cos(md)*st,nx=p.x+sin(md)*st;
 if(p.ghost||free(ns,nx,p)||npcClear(ns,nx,p)){p.s=ns;p.x=nx;p.wait=0;return st/h}
 if(last&&d<.15)return done();
 p.vs=0;if(npcBlocked(p,h,g,ds/d,dx/d)){p.s=ns;p.x=nx;return st/h}
 return 0}
// nobody in the way at (s,x) (the people half of the pages' free())
function npcClear(s,x,p){for(const q of PEOPLE_ON)if(q!==p&&!q.hide&&!q.ghost&&!q.sitting&&hypot(q.s-s,q.x-x)<.6&&hypot(q.s-s,q.x-x)<hypot(q.s-p.s,q.x-p.x))return false;return true}
// in the way: wait, try a side step (up to two a leg), and only after NPCW.ghost seconds go through. True: go through now.
function npcBlocked(p,h,g,fs,fx){
 p.wait=(p.wait||0)+h;if(p.wait>NPCW.ghost)return true;
 if(p.wait>.45&&(g.det||0)<2)for(const o of [.45,-.45,.8,-.8]){const cs=p.s-fx*o+fs*.25,cx=p.x+fs*o+fx*.25;
  if(free(cs,cx,p)&&free(p.s-fx*o*.5+fs*.12,p.x+fs*o*.5+fx*.12,p)){g.pts.unshift([cs,cx]);g.det=(g.det||0)+1;g.fit=null;p.wait=0;break}}
 return false}
// the legs: walk and run weights and their phase from the body's real speed. base: the clip when not walking (stand, talk, sit...);
// k: how fast the weights blend; runW (optional): the run's share when the page decides it (the player).
// A stop runs on to the passing pose. A standing turn steps on the spot: half steps (p.tu counts them, about one for every 75 degrees),
// each lifting one foot (the walk at the passing pose, up to NPCW.lift of its weight) and setting it down at the new angle, while the body
// turns about the foot that stays planted (so the planted foot does not twist on the floor).
NPCW.lift=.6;
function npcLegs(p,h,I,base,k,runW){
 const C=I.clips,v=p.v||0,str=I.stride||1.05,rstr=I.runstride||1.8,vn=npcPace(p,I),moving=v>.03;
 const run=!C.run?0:runW!=null?runW:p.go&&p.go.run?1:p.go?sm(1.25*vn,1.9*vn,v):p.runW!=null?p.runW:0;   // motion-player: p.runW, the keys' walker's share
 const gw=(p.w.walk||0)+(p.w.run||0),om=abs(p.om||0);
 let ph=p.ph.walk||0,sw=-1;
 if(moving){p.tu=0;p.tuA=null;if(gw<.05)ph=floor(ph)+(npcFrac(ph)<.55?NPCW.pass:NPCW.pass+.5);                // the first step from standing
  ph+=h*v/(mix(str*(p.go&&p.fit||1),rstr,run)*(p.go?1:p.pfit||1)*(p.player||(typeof W==='object'&&p===W.eli)?1:max(min(1,gw),.3)));   // motion-player: p.pfit, the stride fitted to a stop by the keys. motion-npc (wave 3): x the walk's share, as the school's npcstep.js: part-blended legs take a shorter step, not a quicker one (less slide setting off and stopping; NPCs only, Eli's legs are w3m-elimotion's)
  if(p.da&&C.walk)npcPlant(p,ph,run,str,rstr,min(1,gw))}
 else if(C.walk&&(om>.35||npcFrac(p.tu||0)>.001)){
  if(!p.tuA)p.tuA=[p.s,p.x];                                                                    // where they stood: the turn's steps stay within 5 cm of it
  if(!(npcFrac(p.tu||0)>.001)){p.tu=floor(p.tu||0);                                              // a new half step: which foot lifts
   if(gw<.05)p.tuP=(p.om||0)>0?0:1;else p.tuP=npcFrac(ph)<.55?0:1;p.tuP=(p.tuP+floor(p.tu))%2}
  const n0=floor(p.tu);p.tu+=h*(om>.35?om*.75:2.4);if(floor(p.tu)>n0&&om<=.35)p.tu=n0+1;
  const odd=(floor(p.tu)+(p.tuP||0))%2;ph=floor(ph)+NPCW.pass+.5*odd;sw=NPCW.lift*sin(PI*npcFrac(p.tu));
  // the body turns while a foot is off the ground (most at the top of the half step), about the planted foot (the left at .3, the right at .8)
  if(p.da){const cut=p.da*.45*(1-2*sin(PI*npcFrac(p.tu))**2);p.a=wrap(p.a-cut);p.da-=cut}   // motion-player wave 3: x.45 (the full swing doubled the turn rate in bursts, 12 rad/s, a jerk on every half step)
  // motion-player: about where that foot really is (between the stand's wide stance and the walk's passing pose, by their weights), and the
  // body may swing up to 0.2 m round it (it was held within 5 cm, so the foot twisted across the floor: 13 cm on the first half step of a 180)
  if(p.da){const [fx,fy]=npcFoot(p,odd),a1=p.a,a0=a1-p.da,off=a=>[fx*-sin(a)+fy*cos(a),fx*cos(a)+fy*sin(a)],o0=off(a0),o1=off(a1),ns=p.s+o0[0]-o1[0],nx=p.x+o0[1]-o1[1];
   if(hypot(ns-p.tuA[0],nx-p.tuA[1])<(p.player||(typeof W==='object'&&p===W.eli)?.03:.08)&&(p.ghost||p.player||free(ns,nx,p))){p.s=ns;p.x=nx}}   // motion-npc (wave 3): NPCs (slower turns than Eli's) may swing 8 cm round the planted foot: standing 180 slides 0.65 -> 0.53 m, 150-degree start's peak 0.76 -> 0.37 m/s   // motion-player wave 3: 3 cm (0.2 swung the body 0.2 m in 0.15 s on a 90-degree turn from standing: a visible lurch)
  // motion-player: and while a foot is up the body drifts back over the spot the turn began on (15 cm/s at most; it ended 5-12 cm off), so a turn on a mark ends on it
  if(sw>.3*NPCW.lift){const ds=p.tuA[0]-p.s,dx=p.tuA[1]-p.x,d=hypot(ds,dx);if(d>.004){const m=min(d,.15*h);p.s+=ds/d*m;p.x+=dx/d*m}}}
 else if(gw>.03){const r=npcFrac((NPCW.pass-ph)*2)/2;if(r>.01&&r<.44)ph+=min(r,h*1.3)}        // the stop: on to the passing pose
 const gait=moving?1:0,T={};let b=C[base]?base:'stand';
 for(const c in C)T[c]=0;T[b]=(T[b]||0)+1-gait;if(C.walk)T.walk+=gait*(1-run);if(C.run)T.run+=gait*run;
 const kk=moving&&gw<.6?max(k,10):k;
 for(const c in C)p.w[c]=ease(p.w[c]||0,T[c]||0,kk,h);
 if(sw>=0&&sw>p.w.walk){const r=(1-sw)/max(1e-6,1-p.w.walk);for(const c in C)if(c!=='walk')p.w[c]*=r;p.w.walk=sw}
 p.ph.walk=ph;if(C.run)p.ph.run=ph}
// motion-player: foot locking on corners. While walking or running round a bend the body turns about the foot that is on the ground, not
// about its root, so the planted foot does not twist across the floor (wave 1 left 0.6-0.8 m/s slides there). Where that foot is comes from the
// clips (racekit/media/cast, measured with docs/motion/tools/npc-routes/feet.py): in the walk the left foot is down from phase 0 to .5, from
// .345 stride ahead of the root to .155 behind, 8 cm to the side; in the run from 0 to .28 (.19 stride ahead), then nobody is on the ground.
function npcPlant(p,ph,run,str,rstr,k){
 const g=npcFrac(ph),left=g<.5,gg=left?g:g-.5;let fy;
 if(run>.5){if(gg>.28)return;fy=rstr*(.19-gg)}else fy=str*(.345-gg);
 const fx=left?-.08:.08,a1=p.a,a0=a1-p.da*k,off=a=>[fx*-sin(a)+fy*cos(a),fx*cos(a)+fy*sin(a)],o0=off(a0),o1=off(a1),ns=p.s+o0[0]-o1[0],nx=p.x+o0[1]-o1[1];
 if(p.ghost||p.player||typeof free!=='function'||free(ns,nx,p)){p.s=ns;p.x=nx}}
// motion-player: where a planted foot is under somebody standing or stepping (local x to the right, y ahead of the root), from the clips:
// the stand is a wide stance (men 0.145 m each side, women 0.085: NPCW.narrow), the left foot 3 cm back and the right 9.5 cm forward;
// the walk's passing pose has the planted foot 8 cm (women 7) to the side and 2 cm ahead. right: 0 the left foot, 1 the right
NPCW.narrow=new Set('d_w1 d_w2 d_w3 d_w4 d_w5 f_w1 f_w2 f_w3 f_w4 f_w5 l_aria l_bianca l_coralie l_gemma l_scarlett v_coralie v_sinclair w_coralie w_tess w_vera wa_naomi wa_pru'.split(' '));
function npcFoot(p,right){const n=NPCW.narrow.has(p.model),ws=clamp((p.w.walk||0)+(p.w.run||0)),sd=right?1:-1;
 return [sd*mix(n?.085:.145,n?.07:.08,ws),mix(right?.095:-.03,.02,ws)]}
// ---------- motion-npc (wave 3): keeping clear while walking: the school's way (people/npcstep.js avoid(), w3m-people), in the road pages' metres ----------
// Looks NPCW.av.look metres round. For each person on foot (Eli too) it works out from both velocities how close they would pass and when; for each
// car (the page's CARS, CAR, BIKES and the player's car r, as boxes of their models' own size, a moving one carried along where it is going) and
// each of the page's blocks (BLOCK), whether the way would enter it. It then tries headings either side of the way and three speeds (on, slower,
// waiting) and keeps the one that passes everything by the most, turning and slowing least and nearest last frame's choice. Eli always goes first;
// of two walkers the one later in PEOPLE_ON gives way more readily. A car or block they stand in, or that holds the point they walk to (a car door,
// a seat), is left out. It fades over the last 0.8 m of the walk, so everybody still arrives on their own mark (no mark is moved).
NPCW.av={look:2.4,need:.62,tmax:2.2,car:.4,blk:.32};
const NPCCV=new WeakMap();
const npcNow=()=>typeof W==='object'&&W&&typeof W.t==='number'?W.t:performance.now()/1000;
const NPCSZ={e911:[4.25,1.78],bike:[2.05,.78],'996':[2.05,.78],ducati:[2.05,.78],vespa:[1.86,.82],murci:[4.58,2.05],taxi:[5.18,2.17],v10:[4.87,1.86],fordgt:[4.64,1.95],offroad:[4.81,2.19],
 saloon:[4.86,2.09],coupe:[4.46,1.82],vanquish:[4.67,1.92],aria:[4.25,1.9],carreragt:[4.64,1.95],tourer:[4.76,1.83],jaguar:[4.76,1.83],slr:[4.66,1.92],gransport:[4.52,1.82]};
// the cars: [s, x, heading, half length, half width, speed along s, speed along x] (speeds from where they were the frame before)
function npcCars(){const t=npcNow();if(npcCars.t===t&&npcCars.L)return npcCars.L;const L=[],seen=new Set();
 const add=(c,mesh,a,bike)=>{if(!c||typeof c!=='object'||seen.has(c)||!isFinite(c.s)||!isFinite(c.x)||c.show===0||c.show===false||c.hide)return;seen.add(c);
  const sz=NPCSZ[mesh]||(bike||c.k==='bike'?NPCSZ.bike:[4.6,1.92]);let m=NPCCV.get(c);if(!m){m={s:c.s,x:c.x,t,vs:0,vx:0};NPCCV.set(c,m)}
  if(t>m.t+1e-4){const dt=t-m.t;if(dt<.5){m.vs+=((c.s-m.s)/dt-m.vs)*min(1,dt*8);m.vx+=((c.x-m.x)/dt-m.vx)*min(1,dt*8)}else m.vs=m.vx=0;m.s=c.s;m.x=c.x;m.t=t}
  L.push([c.s,c.x,+(a||0),sz[0]/2,sz[1]/2,m.vs,m.vx])};
 try{if(typeof CARS==='object'&&CARS)for(const k in CARS)add(CARS[k],CARS[k]&&CARS[k].mesh,CARS[k]&&CARS[k].a);
  if(typeof CAR==='object'&&CAR)add(CAR,CAR.mesh||'e911',CAR.a);
  if(typeof BIKES==='object'&&BIKES)for(const k in BIKES)add(BIKES[k],'bike',BIKES[k]&&BIKES[k].a,1);
  if(typeof r==='object'&&r&&!(typeof ME!=='undefined'&&ME==='bike'))add(r,'e911',r.yaw)}catch(e){}
 npcCars.t=t;return npcCars.L=L}
// [a bend of the heading (radians), a share of the speed] for somebody walking toward dir with `rest` metres to go, to the point end
// the bends tried: ±1.2 rad in steps of .15, and round a car or block also wider ones (to go round its end when the mark is straight across it)
const NPCAV=[...Array(17)].map((_,k)=>(k-8)*.15),NPCAV2=NPCAV.concat([-1.6,1.6,-2.0,2.0,-2.4,2.4]);   // motion-npc (wave 3)
function npcAvoid(p,dir,rest,h,end){const A=NPCW.av,sp=max(p.vs||0,.45),fade=sm(.35,.8,rest),Q=[],CB=[],BX=[],me=PEOPLE_ON.indexOf(p),R=.25;
 // somebody stands on, or is walking to, the mark I'm walking to (the same door out, the same spot): wait a step short of them, up to 3 s, then go on
 let qs=1;if(end&&rest<1.4){for(const q of PEOPLE_ON){if(q===p||q.hide||q.ride||(q.lift||0)>.15)continue;const qe=q.go&&q.go.pts.length?q.go.pts[q.go.pts.length-1]:[q.s,q.x];if(hypot(qe[0]-end[0],qe[1]-end[1])<.45&&hypot(q.s-end[0],q.x-end[1])<rest)qs=min(qs,clamp((hypot(q.s-p.s,q.x-p.x)-.62)/.35,0,1))}
  p.qw=qs<1?(p.qw||0)+h:0;if(p.qw>3)qs=1}
 if(fade<=0||typeof PEOPLE_ON==='undefined'){p.av=(p.av||0)*(1-min(1,h*5));return [p.av*fade,qs]}
 for(const q of PEOPLE_ON){if(q===p||q.hide||q.ride||(q.lift||0)>.15)continue;const ds=q.s-p.s,dx=q.x-p.x,dd=hypot(ds,dx);if(dd>A.look||dd<1e-4)continue;
  const mv=(q.player||q.go||(typeof W==='object'&&q===W.eli))?(q.v||0):0,sit=!!(q.sitting||(q.w&&q.w.sit>.5));
  Q.push({ds,dx,qs:cos(q.a)*mv,qx:sin(q.a)*mv,need:A.need+(sit?.12:0),give:q.player||(typeof W==='object'&&q===W.eli)||(q.go&&mv>.1&&PEOPLE_ON.indexOf(q)<me)})}
 const inCar=(c,s,x,g)=>{const ds=s-c[0],dx=x-c[1],u=ds*cos(c[2])+dx*sin(c[2]),v=-ds*sin(c[2])+dx*cos(c[2]);return min(c[3]+g-abs(u),c[4]+g-abs(v))};
 for(const c of npcCars()){if(hypot(c[0]-p.s,c[1]-p.x)>A.look+c[3]+abs(c[5])*A.tmax+abs(c[6])*A.tmax)continue;
  // motion-npc (wave 3): the margin round a car is as much as there is room for: no more than the end mark has (the car whose door they walk to, one
  // parked beside the mark), no more than the gap they already have (out at a door, along a flank). Kept even when that is nothing or less (then they
  // can't go any deeper), no longer dropped: Rivalry, Ashby out of Charlie's coupe and straight across its tail (72 cm); only a mark inside the car skips it
  let g=A.car;if(end){const ce=-inCar(c,end[0],end[1],0);if(ce<.02)continue;g=min(g,ce-.02)}
  const cn=-inCar(c,p.s,p.x,0);if(cn<g+.03)g=max(-.5,min(g,cn-.03));
  CB.push([...c.slice(0,7),g])}
 if(typeof BLOCK!=='undefined')for(const b of BLOCK){const s0=b[0]-A.blk,s1=b[1]+A.blk,x0=min(b[2],b[3])-A.blk,x1=max(b[2],b[3])+A.blk,lk=A.look;
  if(p.s<s0-lk||p.s>s1+lk||p.x<x0-lk||p.x>x1+lk)continue;
  if(end&&end[0]>s0-.05&&end[0]<s1+.05&&end[1]>x0-.05&&end[1]<x1+.05)continue;
  if(CB.some(c=>abs(c[0]-(b[0]+b[1])/2)<.4&&abs(c[1]-(b[2]+b[3])/2)<.4))continue;
  if(p.s>s0&&p.s<s1&&p.x>x0&&p.x<x1){const g=hypot(max(b[0]-p.s,0,p.s-b[1]),max(min(b[2],b[3])-p.x,0,p.x-max(b[2],b[3])))-.03;   // already within the margin (a post beside the way): keep at least the gap there is
   if(g<.04)continue;BX.push([b[0]-g,b[1]+g,min(b[2],b[3])-g,max(b[2],b[3])+g]);continue}
  BX.push([s0,s1,x0,x1])}
 if(!Q.length&&!CB.length&&!BX.length){p.av=(p.av||0)*(1-min(1,h*5));p.af=(p.af??1)+(1-(p.af??1))*min(1,h*6);return [p.av*fade,min(qs,1-(1-p.af)*fade)]}
 const T=min(A.tmax,rest/sp+.4);let giver=0;for(const b of Q)if(b.give)giver=1;
 const pen=(a,f)=>{const vs=cos(a)*sp*f,vx=sin(a)*sp*f;let P_=0;
  for(const b of Q){const us=vs-b.qs,ux=vx-b.qx,uu=us*us+ux*ux,tc=uu>1e-4?clamp((b.ds*us+b.dx*ux)/uu,0,T):0,miss=hypot(b.ds-us*tc,b.dx-ux*tc);if(miss<b.need)P_+=(b.need-miss)*(1-.5*tc/A.tmax)}
  const H=min(T,(rest-.05)/max(sp*f,.05)),D=sp*f*H;
  for(const c of CB){let w=0;for(let i=1;i<=6;i++){const u=i/6,tt=H*u,e=inCar([c[0]+c[5]*tt,c[1]+c[6]*tt,c[2],c[3],c[4]],p.s+vs*tt,p.x+vx*tt,c[7]);if(e>0)w=max(w,(.15+min(e,.4))*(1.6-.8*u))}P_+=w*(D>.3||hypot(c[5],c[6])>.2?1:D/.3)}
  for(const b of BX){let w=0;for(let i=1;i<=6;i++){const u=i/6,S=p.s+vs*H*u,X=p.x+vx*H*u,e=min(S-b[0],b[1]-S,X-b[2],b[3]-X);if(e>0)w=max(w,(.15+min(e,.4))*(1.6-.8*u))}P_+=w*(D>.3?1:D/.3)}
  return P_};
 let best=0,bf=1,bc=1e9;const a0=p.av||0,f0=p.af??1;
 for(const a of (CB.length||BX.length?NPCAV2:NPCAV))for(const f of [1,.55,.12]){const c=pen(dir+a,f)*12+abs(a)*.5+abs(a-a0)*.35+(1-f)*(giver?.45:.9)+abs(f-f0)*.3;if(c<bc){bc=c;best=a;bf=f}}
 p.av=a0+(best-a0)*min(1,h*7);p.af=f0+(bf-f0)*min(1,h*6);
 return [p.av*fade,min(qs,1-(1-p.af)*fade)]}
