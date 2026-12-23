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
 while(d<(P.length>1?.25:.04)){P.shift();g.det=0;g.fit=null;
  if(!P.length)return done();
  [ts,tx]=P[0];ds=ts-p.s;dx=tx-p.x;d=hypot(ds,dx)}
 const last=P.length===1,reach=last?.04:.25,dir=atan2(dx,ds);
 let rest=d;for(let i=1;i<P.length;i++)rest+=hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);
 let cap=sqrt(1.5*NPCW.brk*max(0,rest-.04))+.05,want=dir;               // brake to stop on the mark
 if(!last){const nd=atan2(P[1][1]-tx,P[1][0]-ts),th=abs(wrap(nd-dir));      // slow for the corner at the next point, and lean into it
  cap=min(cap,sqrt((sp*clamp(1.05-.42*th,.35,1))**2+1.5*NPCW.brk*max(0,d-reach)));if(d<.8)want=dir+wrap(nd-dir)*.5*(1-d/.8)}
 npcTurn(p,want,h,NPCW.turnWalk);
 const k=clamp((cos(wrap(dir-p.a))-.5)*2.2,0,1);let tgt=min(sp*k,cap);
 // somebody or something in the way a little ahead: brake for it
 const la=min(d,.25+p.vs*.45),ahead=p.ghost||p.wait>NPCW.ghost||npcClear(p.s+ds/d*la,p.x+dx/d*la,p);if(!ahead)tgt=0;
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
 const md=last&&d<.5?dir:p.a+clamp(wrap(dir-p.a),-.15,.15),ns=p.s+cos(md)*st,nx=p.x+sin(md)*st;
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
  ph+=h*v/(mix(str*(p.go&&p.fit||1),rstr,run)*(p.go?1:p.pfit||1));               // motion-player: p.pfit, the stride fitted to a stop by the keys
  if(p.da&&C.walk)npcPlant(p,ph,run,str,rstr,min(1,gw))}
 else if(C.walk&&(om>.35||npcFrac(p.tu||0)>.001)){
  if(!p.tuA)p.tuA=[p.s,p.x];                                                                    // where they stood: the turn's steps stay within 5 cm of it
  if(!(npcFrac(p.tu||0)>.001)){p.tu=floor(p.tu||0);                                              // a new half step: which foot lifts
   if(gw<.05)p.tuP=(p.om||0)>0?0:1;else p.tuP=npcFrac(ph)<.55?0:1;p.tuP=(p.tuP+floor(p.tu))%2}
  const n0=floor(p.tu);p.tu+=h*(om>.35?om*.75:2.4);if(floor(p.tu)>n0&&om<=.35)p.tu=n0+1;
  const odd=(floor(p.tu)+(p.tuP||0))%2;ph=floor(ph)+NPCW.pass+.5*odd;sw=NPCW.lift*sin(PI*npcFrac(p.tu));
  // the body turns while a foot is off the ground (most at the top of the half step), about the planted foot (the left at .3, the right at .8)
  if(p.da){const cut=p.da*(1-2*sin(PI*npcFrac(p.tu))**2);p.a=wrap(p.a-cut);p.da-=cut}
  // motion-player: about where that foot really is (between the stand's wide stance and the walk's passing pose, by their weights), and the
  // body may swing up to 0.2 m round it (it was held within 5 cm, so the foot twisted across the floor: 13 cm on the first half step of a 180)
  if(p.da){const [fx,fy]=npcFoot(p,odd),a1=p.a,a0=a1-p.da,off=a=>[fx*-sin(a)+fy*cos(a),fx*cos(a)+fy*sin(a)],o0=off(a0),o1=off(a1),ns=p.s+o0[0]-o1[0],nx=p.x+o0[1]-o1[1];
   if(hypot(ns-p.tuA[0],nx-p.tuA[1])<.2&&(p.ghost||p.player||free(ns,nx,p))){p.s=ns;p.x=nx}}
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
