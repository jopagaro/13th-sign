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
const EW={walk:1.2,run:3.0,acc:3.4,racc:5.0,brk:7.5,tW:5.2,tR:3.4,tS:4.4,tacc:26,back:2.0,still:.3};
function eliWalk(p,h,o){
 p.steered=0;
 if(p.go||p.auto||p.ride||p.once||p.sitting||p.hide||p.mount||p.dr){if(!p.go)p.vs=0;p.stopAt=null;p.pfit=1;p.runW=null;return 0}   // the story walks him (npcGo: its speed p.vs is left alone, or it could never build) or holds him
 const R=typeof RIDER!=='undefined'&&RIDER.who[p.model]?RIDER.who[p.model].I:{},str=R.stride||1.05,rstr=R.runstride||1.8;
 const n=o.hold?0:min(1,hypot(o.f||0,o.sd||0)),dir=(o.camA||0)+atan2(o.sd||0,o.f||0);
 const vW=o.sp?o.sp[0]:EW.walk,vR=o.sp?o.sp[1]:EW.run,top=(n>.05&&o.run?vR:vW)*n;if(n>.05)p.aim=null;   // the keys have him: a story's last aim lets go
 let vs=min(p.vs||0,(p.v||0)+EW.racc/60+.05);                                       // never faster than he really went (a wall, a script)
 const diff=n>.05?wrap(dir-p.a):0,ad=abs(diff);let tgt=0;
 if(n>.05){
  if(vs<EW.still&&ad>.6){if(vs<.06){npcTurn(p,dir,h,EW.tS,EW.tacc);p.steered=1}}          // from standing: turn on the spot (stepping) first
  else if(ad>EW.back){}                                                               // back the way he came: plant and stop, then turn
  else{npcTurn(p,dir,h,mix(EW.tW,EW.tR,p.runW||0),EW.tacc);p.steered=1;tgt=top*clamp((cos(diff)+.35)/.95,0,1)}}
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
   p.pfit=Bn<2.5?clamp(v2/2.5/(rem*S),.8,1):Bn>12?clamp(v2/12/(rem*S),1,1.3):1;vs=max(0,vs-min(40,v2/(rem*S*p.pfit))*h);if(vs<.02)vs=0}}
 if(vs<=0){p.vs=0;p.v=0;p.stopAt=null;return 0}
 // a step along where he faces (the way between the page's blocks, as before: else along one axis, else not at all)
 const st=vs*h,ds=cos(p.a)*st,dx=sin(p.a)*st;let m=0;
 if(!free(p.s,p.x,p)||free(p.s+ds,p.x+dx,p)){p.s+=ds;p.x+=dx;m=st}else if(free(p.s+ds,p.x,p)){p.s+=ds;m=abs(ds)}else if(free(p.s,p.x+dx,p)){p.x+=dx;m=abs(dx)}
 p.vs=m>0?min(vs,m/h+.2):0;p.v=m/h;p.go=null;return m}
// the follow camera, frame-rate free (audit-player 8): the share of the way to its target per frame, k per second, timed by the page's W.t
// (two stamps: the swing and the pull-in are each called once a frame)
const EWC=[null,null,null];
function camK(k,i=0){const t=typeof W!=='undefined'&&W.t!=null?W.t:0,l=EWC[i];EWC[i]=t;const dt=l==null||t<l?1/60:min(.1,t-l);return 1-exp(-k*dt)}
// sitting down and standing up where the page has only the sit pose (no sitdown clip): the feet stay where they are while the body is
// lowered back onto the seat (the sit pose has the feet 0.15 m further forward than standing), the walk steps any rest of the way first
// (see ../virgo/story.js sitDown). k: 0..1 of the move.
function sitCarry(k){return {sit:sm(.12,.85,k),lift:sm(.3,1,k),slide:sm(.1,.9,k)}}
