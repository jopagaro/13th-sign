// ---------- motion-player: Eli on foot by the keys, on the route pages (Libra, Virgo, Aquarius, Leo, Rivalry, Capricorn, Scorpio) ----------
// Needs ../shared/npcwalk.js (npcTurn, npcLegs, NPCW) before it, and the page's own free(s,x,who), wrap(), RIDER.
// Each page's walk(h) is now one call: eliWalk(p,h,{f,sd,camA,run,hold,sp}). It moves him and turns him; the legs are npcLegs (the page's clips()),
// which reads p.v (the speed his body really moved at), p.runW (how much of the run clip) and p.pfit (the stride while he stops).
// - Speed: a real one (p.vs). He speeds up at EW.acc (walk) / EW.racc (into a run) and brakes; his walk is 1.2 m/s (Eli's castkit walk is
//   1.10 m a cycle of 1.083 s, so 1.01 m/s at its own pace: x1.18, was x1.48 at 1.5) and his run 3.0 m/s (the run clip's own pace is 2.43 m/s:
//   x1.23, was x1.48 at 3.6). Pages may pass their own (Libra: no running in black tie, Shift is a brisker walk).
// - The run clip is used when he runs (the legs blend walk to run by speed, both on one phase: both clips put the left foot down at 0).
// - A stop finishes the stride: the body brakes so that the legs land on the passing pose (phase .3 / .8, one foot under the hips, the other
//   just off the ground behind) as the body comes to rest; the stride is fitted (p.pfit, .6-1.3) so the stop is not far off where he let go.
// - Turning is eased and capped (EW.tW walking, EW.tR running); a sharp change of direction slows him into it; from standing, or to go back the
//   way he came, he stops and turns on the spot first, stepping (npcLegs), then walks off.
// p.steered tells npcCoast (the page's peopleStep) that the walker turned him this frame.
// motion-player wave 3: brisker (walk 1.3, quicker to speed and round), a minimum brake (stops crept at 0.05-0.3 m/s for up to 2 s), and he steers
// along a wall or round a corner instead of pressing into it (he slid along walls at 0.2 m/s with the run held: the 'mellow' spells)
// motion-blur (23 Dec, the user: "the blur movement is weird"): racekit/post.js smears the picture by how far it moved while the shutter was open, a
// racing look; on foot the walk camera swinging round him smeared the whole street, him included. Rivalry already turned it off outside its race
// (story.js passes F.phone); here the same for every route page that walks him: while eliWalk ran in the last 150 ms and he is not riding or
// driving, POST.end gets F with phone set, so the frame is drawn sharp. Driving and racing keep the blur.
let EW_FOOT=-1e9;
function ewBlurHook(){if(typeof POST!=='object'||!POST||!POST.end||POST._foot)return;const e0=POST.end;
 POST.end=function(F,S,t){return e0.call(this,F&&performance.now()-EW_FOOT<150?Object.assign({},F,{phone:1}):F,S,t)};POST._foot=1}
const EW={walk:1.3,run:3.0,acc:4.2,racc:5.0,brk:7.5,minBrk:2.6,tW:5.6,tR:3.6,tS:5.0,tacc:34,back:2.0,still:.3};
function eliWalk(p,h,o){
 if(!(p.ride||p.mount||p.dr||p.hide)){EW_FOOT=performance.now();ewBlurHook()}   // motion-blur: on foot, so no racing blur this frame
 if(typeof EMO!=='undefined'&&EMO.on)return eliWalkM(p,h,o);                           // motion-eli: Motion has his body (../shared/elimotion.js): the school's walker
 p.steered=0;
 if(p.go||p.auto||p.ride||p.once||p.sitting||p.hide||p.mount||p.dr){if(!p.go)p.vs=0;p.stopAt=null;p.pfit=1;p.runW=null;return 0}   // the story walks him (npcGo: its speed p.vs is left alone, or it could never build) or holds him
 const R=typeof RIDER!=='undefined'&&RIDER.who[p.model]?RIDER.who[p.model].I:{},str=R.stride||1.05,rstr=R.runstride||1.8;
 const n=o.hold?0:min(1,hypot(o.f||0,o.sd||0)),dir0=(o.camA||0)+atan2(o.sd||0,o.f||0),off=n>.05?ewSteer(p,dir0):0,dir=dir0+(off||0);
 const vW=o.sp?o.sp[0]:EW.walk,vR=o.sp?o.sp[1]:EW.run,top=(n>.05&&o.run?vR:vW)*n;if(n>.05)p.aim=null;   // the keys have him: a story's last aim lets go
 let vs=min(p.vs||0,(p.v||0)+EW.racc/60+.05);                                       // never faster than he really went (a wall, a script)
 const diff=n>.05?wrap(dir-p.a):0,ad=abs(diff);let tgt=0;
 if(n>.05){
  if(vs<EW.still&&ad>.6){if(vs<.06){npcTurn(p,dir,h,EW.tS,EW.tacc);p.steered=1}}          // from standing: turn on the spot (stepping) first
  else if(ad>EW.back){}                                                               // back the way he came: plant and stop, then turn
  else{npcTurn(p,dir,h,mix(EW.tW,EW.tR,p.runW||0),EW.tacc);p.steered=1;tgt=off===null?0:top*clamp((cos(diff)+.35)/.95,0,1)*(.45+.55*cos(off||0))}}
 // the run share by speed (both clips on one phase)
 p.runW=R.clips&&R.clips.run&&!o.walkOnly?sm(vW+.15,max(vW+.4,vR-.55),vs):0;              // o.walkOnly: Shift is a brisker walk (Libra)
 const S=mix(str,rstr,p.runW);
 // a wall (or a car, a planter) square in his way a little ahead: he slows to stop short of it instead of running into it and stopping dead in one
 // frame (where he can slide along it, as the step below lets him, he does not slow)
 if(tgt>.01&&vs>.3&&free(p.s,p.x,p)){const ca=abs(cos(p.a)),sa=abs(sin(p.a)),far=min(2.6,vs*vs/12+.45);
  for(let d=.3;d<=far+.01;d+=.3){const ds=cos(p.a)*d,dx=sin(p.a)*d,go=free(p.s+ds,p.x+dx,p)?1:max(free(p.s+ds,p.x,p)?ca:0,free(p.s,p.x+dx,p)?sa:0);
   if(go<.35){tgt=min(tgt,sqrt(12*max(0,d-.3)));break}}}
 if(tgt>.01){p.stopAt=null;p.pfit=1;vs+=clamp(tgt-vs,-EW.brk*h,(vs>vW*.9?EW.racc:EW.acc)*h)}
 else if(vs>0){
  // the stop: on to the passing pose. Pick the pose so the stride is fitted least, then brake to rest on it
  const ph=p.ph&&p.ph.walk||0,pass=NPCW.pass;
  if(p.stopAt==null){let k=floor(ph)+pass;while(k<ph+.015)k+=.5;
   p.stopAt=vs*vs/(2*14)>(k-ph)*S*1.3?k+.5:k}                                          // the nearest he can still brake onto
  const rem=p.stopAt-ph;
  if(rem<.004)vs=0;else{const v2=vs*vs/2,Bn=v2/(rem*S);                                 // the stride as it is if a brake of 2.5-12 m/s2 lands it
   p.pfit=Bn<EW.minBrk?clamp(v2/EW.minBrk/(rem*S),.3,1):Bn>12?clamp(v2/12/(rem*S),1,1.3):1;vs=max(0,vs-min(40,v2/(rem*S*p.pfit))*h);if(vs<.02)vs=0}}   // motion-player wave 3: pfit to .3 (was .8): a slow stop takes a short quick step, not 2 s of creep
 if(vs<=0){p.vs=0;p.v=0;p.stopAt=null;return 0}
 // a step along where he faces (the way between the page's blocks, as before: else along one axis, else not at all)
 const st=vs*h,ds=cos(p.a)*st,dx=sin(p.a)*st;let m=0;
 if(!free(p.s,p.x,p)||free(p.s+ds,p.x+dx,p)){p.s+=ds;p.x+=dx;m=st}else if(free(p.s+ds,p.x,p)){p.s+=ds;m=abs(ds)}else if(free(p.s,p.x+dx,p)){p.x+=dx;m=abs(dx)}
 p.vs=m>0?min(vs,m/h+.2):0;p.v=m/h;p.go=null;return m}
// motion-eli: with Motion moving his body (../shared/elimotion.js), the keys move him exactly as the school's do (courtyard/game.js, opening/wing/wing.js,
// people/steer.js): a velocity eased straight toward the keys at 6.5/s walking, 4.5/s running and 9/s letting go; walk 1.35 m/s, run 4.0; the heading
// chases the way he goes at 11/s, and standing he turns to the keys at 8/s. Motion makes the body do it (stepping turns, the stop that plants, the
// gait by speed), as at the school, so the stride-fitted stop and the turn caps above are not used. Kept from the road's walker: the page's own blocks
// (a step along one axis where the other is blocked; what he loses into a wall is gone from his speed, so he faces the way he really goes) and
// ewSteer round a car or a corner. Libra passes its own speeds (o.sp: Shift is a brisker walk in black tie).
const EWS={walk:1.35,run:4.0,kW:6.5,kR:4.5,kS:9,turn:11,still:8};
function eliWalkM(p,h,o){
 p.steered=0;p.stopAt=null;p.pfit=1;
 if(p.go||p.auto||p.ride||p.once||p.sitting||p.hide||p.mount||p.dr){p.evs=null;if(!p.go)p.vs=0;p.runW=null;return 0}   // the story walks him (npcGo) or holds him
 if(p.evs==null||!(h>0)){const v=p.v||0;p.evs=cos(p.a)*v;p.evx=sin(p.a)*v}                  // the keys take him over at the speed he had
 if(!(h>0))return 0;
 const n=o.hold?0:min(1,hypot(o.f||0,o.sd||0)),m=n>.05,dir0=(o.camA||0)+atan2(o.sd||0,o.f||0),off=m?ewSteer(p,dir0):0,want=dir0+(off||0);
 if(m)p.aim=null;                                                                            // the keys have him: a story's last aim lets go
 const run=m&&o.run,vW=o.sp?o.sp[0]:EWS.walk,vR=o.sp?o.sp[1]:EWS.run,top=off===null?0:(run?vR:vW)*n,k=1-exp(-(m?(run?EWS.kR:EWS.kW):EWS.kS)*h);
 p.evs+=((m?cos(want)*top:0)-p.evs)*k;p.evx+=((m?sin(want)*top:0)-p.evx)*k;
 const ds=p.evs*h,dx=p.evx*h;let ms=0,mx=0;
 if(!free(p.s,p.x,p)||free(p.s+ds,p.x+dx,p)){ms=ds;mx=dx}else if(free(p.s+ds,p.x,p))ms=ds;else if(free(p.s,p.x+dx,p))mx=dx;
 p.s+=ms;p.x+=mx;p.evs=ms/h;p.evx=mx/h;
 const v=hypot(p.evs,p.evx),a0=p.a;
 if(v>.25)p.a=wrap(p.a+wrap(atan2(p.evx,p.evs)-p.a)*(1-exp(-EWS.turn*h)));else if(m)p.a=wrap(p.a+wrap(want-p.a)*(1-exp(-EWS.still*h)));
 p.da=wrap(p.a-a0);p.om=p.da/h;p.steered=1;
 const R=typeof RIDER!=='undefined'&&RIDER.who[p.model]?RIDER.who[p.model].I:{};
 p.runW=R.clips&&R.clips.run&&!o.walkOnly?sm(vW+.15,max(vW+.4,vR-.55),v):0;              // the road clips' share, for the hand-overs only
 p.v=v;p.vs=v;p.go=null;return v*h}
// the follow camera, frame-rate free (audit-player 8): the share of the way to its target per frame, k per second, timed by the page's W.t
// (two stamps: the swing and the pull-in are each called once a frame)
// motion-player wave 3: the way he can go nearest the keys: straight on, else up to 75 degrees either side (the side nearer the keys first), so he
// walks along a wall or round a corner or a car, facing where he goes; null: nowhere (he turns to the keys and stays)
function ewSteer(p,dir){if(!free(p.s,p.x,p))return 0;const ok=a=>free(p.s+cos(a)*.32,p.x+sin(a)*.32,p)&&free(p.s+cos(a)*.6,p.x+sin(a)*.6,p);if(ok(dir))return 0;
 const side=-sign(wrap(dir-p.a))||1;for(let k=1;k<=5;k++)for(const sd of [side,-side]){const o=sd*k*.26;if(ok(dir+o))return o}return null}
const EWC=[null,null,null,null];
function camK(k,i=0){const t=typeof W!=='undefined'&&W.t!=null?W.t:0,l=EWC[i];EWC[i]=t;const dt=l==null||t<l?1/60:min(.1,t-l);return 1-exp(-k*dt)}
// motion-eli: the walk camera's distance behind him, eased in as well as out (it came in at once: each lamp post, trunk or sign that crossed the line
// behind him jumped the camera in by up to 3 m in one frame, the road pages' worst 'glitch'). Proposed by fix-player-routes in docs/polish/CROSS-EDITS.md.
//   e: him {s,x}; d: [cos,sin] of the camera's bearing; D: the page's own distance (its own test of a free eye); open(s,x): the page's test of a free spot
//   o: {min: nearest it may come, v: his speed, eye(s,x): a stricter test for the eye itself (a wall between, Aquarius)}
// A block across the line from him to the eye brings the eye in front of it over about 0.2 s (16/s): a thick one (a wall, a car: more than .9 m along
// the line) as soon as it is on the line, a thin one (a post, a trunk, a sign) only as it nears the eye, so the eye passes in front of it instead of
// through it. Blocks within .9 m of him (the car he stands at) are left to the page, as before. Out again slowly (2.14/s), as before.
// Hard limit: the eye itself never stands in a block; if the ease would leave it in one, it comes in to the nearest free spot at once.
// motion-eli (no snaps, 23 Dec): the hard limit above still jumped the eye in by up to 1.4 m in one frame on Libra's steps: as he turned, the camera's
// bearing swung the line into the house front, and the ease, which only looked along the bearing it had now, found the wall when the eye was already in
// it. So the line is probed where the camera is going as well as where it is: its bearing now, a spread of .2 rad either side, and two bearings on the
// way to the one he faces (the camera turns after him); the nearest block on any of them sets the target, so the ease starts before the wall arrives.
// The pull-in is capped at EWCAM.step a frame (and EWCAM.rate a second); the hard limit is kept, as the last resort only, and counted in W.camSnaps.
// The camera's turn after him (each page's walkCam: W.camA eased toward his heading, up to 4 rad/s at an about-face) is held to EWCAM.turn rad/s, and to
// EWCAM.tight while the eye is still coming in (a wall swinging onto the line faster than the eye may come in was the last snap left, Libra's steps):
// camEase turns d (the page's [cos,sin], which the page then uses for the eye) and W.camA with it.
const EWCAM={spread:.2,step:.22,rate:9,ahead:[.4,.8],turn:3.0,tight:1.6};
function camEase(e,d,D,open,o={}){
 const t_=W.t||0,gap=W.camEt==null||t_<W.camEt||t_-W.camEt>.25;W.camEt=t_;   // walkCam not run for a while (a talk, a drive): no turn cap from the old bearing
 const jump=W.camE&&hypot(e.s-W.camE[0],e.x-W.camE[1])>1.5;W.camE=[e.s,e.x];   // placed (a scene start, a cut): the camera starts where it should be, no ease from the old place
 const kin=camK(16,3),kout=camK(2.14,1);   // both clocks every frame, so neither starts with a stale step
 camK(0,0);   // and the pages' own clock for the camera's turn (walkCam turns it with camK(...) only while he moves): stamped every frame, so the first turn after a stand is one frame's, not 0.1 s's at once (a 0.5 m swing)
 const dt=-Math.log(max(1e-9,1-kout))/2.14;
 let A0=atan2(d[1],d[0]);
 if(W.camAp!=null&&!jump&&!gap){const st=wrap(A0-W.camAp),lim=(W.camTight?EWCAM.tight:EWCAM.turn)*dt;
  if(abs(st)>lim){const ok_=W.camAp+Math.sign(st)*lim;W.camA-=st-Math.sign(st)*lim;A0=ok_;d[0]=cos(A0);d[1]=sin(A0);
   while(D>(o.min||1.1)&&!open(e.s-d[0]*D,e.x-d[1]*D))D-=.1}}            // the page's distance was found on its own bearing: the nearest free spot on this one
 W.camAp=A0;
 const Dm=o.min||1.1,c=W.camD===undefined||jump?D:W.camD,near=c-.6-.35*(o.v||0);
 const eyeAt=(A,t)=>(o.eye||open)(e.s-cos(A)*t,e.x-sin(A)*t),eye=t=>eyeAt(A0,t);
 // the first block on the line at bearing A that the eye must come in front of (a thick one anywhere past .9 m, a thin one only as it nears the eye)
 const first=A=>{let run=0,t0=0;for(let t=.9;t<=D+.001;t+=.1){if(!open(e.s-cos(A)*t,e.x-sin(A)*t)){if(!run)t0=t;run+=.1}else if(run){if(run>.9||t0>=near)return t0-.15;run=0}}
  return run&&(run>.9||t0>=near)?t0-.15:D};
 const dA=e.a!=null&&(e.v||0)>.3?wrap(e.a-A0):0;let T=first(A0);
 for(const A of [A0-EWCAM.spread,A0+EWCAM.spread,...EWCAM.ahead.map(k=>A0+dA*k)])T=min(T,first(A));
 T=max(Dm,min(D,T));W.camTight=T<c-.3;if(jump){let n=T;while(n>Dm&&!eye(n))n-=.05;return W.camD=max(Dm,n)}
 let n=c+(T-c)*(T<c?kin:kout);
 if(n<c)n=max(n,c-min(EWCAM.step,EWCAM.rate*dt));   // capped: never more than about a fifth of a metre a frame
 // the last resort: never inside a block. A thin one (a post, a planter: less than .9 m of the line blocked around the eye) it may pass through on its way
 // in front of it (the blocks carry a .3 m margin, so the eye is beside the thing itself, not in it); a thick one (a wall, a car) brings it in at once
 if(n>Dm&&!eye(n)){let a=n,b=n;while(a>Dm&&!eye(a))a-=.05;while(b<n+1&&!eye(b))b+=.05;
  if(b-a>.9||!eye(b)){const n0=n;n=max(Dm,a);W.camSnaps=(W.camSnaps||0)+(n0-n>.25?1:0)}}
 return W.camD=n}
// sitting down and standing up where the page has only the sit pose (no sitdown clip): the feet stay where they are while the body is
// lowered back onto the seat (the sit pose has the feet 0.15 m further forward than standing), the walk steps any rest of the way first
// (see ../virgo/story.js sitDown). k: 0..1 of the move.
function sitCarry(k){return {sit:sm(.12,.85,k),lift:sm(.3,1,k),slide:sm(.1,.9,k)}}
