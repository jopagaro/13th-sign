// ---------- motion-eli: Eli on the road pages moves as he does at the school: one Motion actor (opening/people/motion/motion.js) ----------
// files.txt: ../../opening/people/motion/motion ../shared/elimotion-data ../shared/elimotion   (after ../shared/walker; needs racekit/rider.js's RIDER)
// The user: the school's walking is "pretty much perfect"; on the road pages Eli "sometimes glitches out, then other times is very mellow". At the school
// Motion moves him: it looks at how far he went and makes the body do that (gait by speed, the stride by distance, footprints that stay put, the lean, the
// head, stepping turns, a stop that plants). Here the same actor, the same clips (the school's own: elimotion-data.js, castkit/elimotion.py), runs for him
// from where the page has put him, and its pose is drawn by rider.js as a clip of one frame ('motion') written into his own moves each frame.
// Nothing in motion.js or rider.js is changed: RIDER.stand is wrapped for his model only.
//   Hand-over: the actor has him while he walks, runs, stands and talks (the walker's keys or a story walk, npcGo). For a seat, a ride (in or out of a
//   car), a hug or any other clip the page blends (p.w), the page's own clips take over by their share, and the actor fades out over .3 s
//   (and back in), so there is no pop at either end. While he is out of its hands the actor is set down afresh where he is.
//   Talking on his feet: the actor stands in the school's 'talk' (the model's own Speak, as rider.js's talk clip).
// The clock is the page's game time (W.t), so a frame drawn twice (a shadow pass) moves him once, and the same keys give the same steps.
// racekit/pack.py puts rider.js after the road's own files, so RIDER is not there yet when this runs: it is taken up straight after the page's script
// (a microtask), before the first frame is drawn.
const EMO={on:false};
(typeof queueMicrotask==='function'?queueMicrotask:f=>Promise.resolve().then(f))(()=>{try{Object.assign(EMO,emoInit())}catch(e){console.warn('elimotion',e)}});
function emoInit(){
 // motion-eli: RIDER.on only says the cast has a driver with joints (racekit/rider.js line 242); Libra's has walkers only, so it is false there while
 // RIDER.stand draws everyone on foot. What is needed is RIDER.stand (missing only when the page has no cast at all).
 if(typeof Motion==='undefined'||typeof ELIMD==='undefined'||typeof RIDER==='undefined'||typeof RIDER.stand!=='function'||!RIDER.who)return {on:false};
 const raw=Uint8Array.from(atob(ELIMD.bin),c=>c.charCodeAt(0)),LIB=Motion.load(ELIMD.info,raw.buffer),BODY=Motion.body(ELIMD.skel);
 const NB=ELIMD.skel.follow.length,MX=new Float32Array(NB*12),SC=BODY.scale*ELIMD.tall,CX=BODY.cx,FL=BODY.floor,W8=8*NB;
 const st={t:null,share:1,A:null,model:null,base:'idle',on:true,cnt:0};
 const who=()=>typeof W==='undefined'?null:W.eli||(W.P&&W.P.ELI)||null;
 // his road model gets a spare frame at the end of its moves: rider.js blends it like any clip
 function prep(name){const p=RIDER.who[name];if(!p||!p.moves||!p.I||!p.I.bones||p.I.bones.length!==NB)return null;if(p.emo)return p.emo;
  const F=floor(p.moves.length/W8),m=new Int16Array((F+1)*W8),s0=(p.I.clips.stand||[0])[0]*W8;m.set(p.moves.subarray(0,F*W8));m.set(p.moves.subarray(s0,s0+W8),F*W8);
  p.moves=m;p.I.clips.motion=[F,1,1];return p.emo={at:F*W8,m}}
 // the actor's pose into rider.js's frame (the model faces +y, its right at +x, z up, metres from the ground under him) as dual quaternions in 1/8192
 function write(E){const m=E.m,o0=E.at;
  for(let b=0;b<NB;b++){const o=b*12,
    a=-SC*MX[o],bb=-SC*MX[o+1],c=-SC*MX[o+2],d=-SC*MX[o+4],e=-SC*MX[o+5],f=-SC*MX[o+6],g=SC*MX[o+8],h=SC*MX[o+9],k=SC*MX[o+10],
    X=-SC*(MX[o+3]-CX)/2,Y=-SC*MX[o+7]/2,Z=SC*(MX[o+11]-FL)/2,t=a+e+k;let q;
   if(t>0){const s=2*sqrt(t+1);q=[(h-f)/s,(c-g)/s,(d-bb)/s,s/4]}else if(a>e&&a>k){const s=2*sqrt(1+a-e-k);q=[s/4,(bb+d)/s,(c+g)/s,(h-f)/s]}
   else if(e>k){const s=2*sqrt(1+e-a-k);q=[(bb+d)/s,s/4,(f+h)/s,(c-g)/s]}else{const s=2*sqrt(1+k-a-e);q=[(c+g)/s,(f+h)/s,s/4,(d-bb)/s]}
   const n=hypot(q[0],q[1],q[2],q[3]),x=q[0]/n,y=q[1]/n,z=q[2]/n,w=q[3]/n,j=o0+b*8,v=[x,y,z,w,X*w+Y*z-Z*y,Y*w+Z*x-X*z,Z*w+X*y-Y*x,-X*x-Y*y-Z*z];
   for(let i=0;i<8;i++)m[j+i]=max(-32767,min(32767,Math.round(v[i]*8192)))}}
 // what the page has him do besides getting about: the share of his clips (p.w) that are not stand, walk, run or talk; or a ride, a seat, a mount
 const LOCO={stand:1,walk:1,run:1,talk:1,motion:1};
 function want(p){if(p.ride||p.sitting||p.mount||p.dr||p.lift>.02||p.hide)return 0;const w=p.w||{};let a=0,b=0;for(const k in w){const v=w[k]||0;b+=v;if(LOCO[k])a+=v}return b>1e-4?a/b:1}
 function step(p,root,dt){
  const A=st.A||(st.A=Motion.actor(LIB,BODY,{seed:3,tall:ELIMD.tall}));
  const tg=want(p);st.share+=clamp(tg-st.share,-dt/.3,dt/.3);
  if(st.share<=0&&tg<=0){A.x=null;return}                                          // out of its hands: set down afresh when it has him again
  const w=p.w||{},talk=!p.go&&(w.talk||0)>(w.stand||0)&&(p.v||0)<.3,base=talk&&LIB.clips.talk?'talk':'idle';
  if(A.base!==base)A.stand(base,.4);
  const X=root[12],Y=root[13],H=atan2(root[4],root[5]);if(!st.v1&&!Motion.LEAN_IN)lean(A,dt,X,Y,H);   // motion-lean: motion.js now leans him into the turn itself (Motion.LEAN_IN), so the override is only for an old motion.js;   // st.v1: the first version, for a before/after film
  A.update(dt,X,Y,0,H);A.matrices(MX)}
 // motion-eli (lean fix, 23 Dec): the user: "why does he pivot on an angle when he turns, it looks so wonky". Motion's turn lean (motion.js line 109,
 // R = atan2(v*om, 9.8)*.75, up to .24 rad, eased at 6/s, then the whole body is turned about the floor between his feet) tilts him OUT of the turn: walking
 // a right-hand circle his head sits to the left of his pelvis (measured in world space, here and at the school: docs/motion/done-eli-motion.md), and the
 // feet are then bent back to the ground under a tilted body, so the legs splay and he seems to hang off one foot. On the road the walk camera turns
 // with him, so held keys walk him round tighter circles than the school's camera does (1.9 rad/s against 1.3) and the tilt reached 11-18 degrees.
 // motion.js is not changed (it is the school's): the actor's roll is set just before each update so that, after its own ease, it is ours: into the
 // turn, nothing at a walk, at most .10 rad (6 degrees) when running fast round a bend, eased at the same 6/s. The pitch (forward as he picks up speed,
 // back as he brakes) is the school's, untouched.
 const ROLL={k:.35,max:.10,v0:1.8,v1:4.0};
 function lean(A,dt,X,Y,H){const d=max(dt,1e-4),k=1-exp(-6*d),wr=a=>a-2*PI*floor(a/(2*PI)+.5);
  const placed=A.x==null||hypot(X-A.x,Y-A.y)>1.5,dx=placed?0:X-A.x,dy=placed?0:Y-A.y,dh=placed?0:wr(H-A.h);
  const fwd=dx*sin(H)+dy*cos(H),dist=hypot(dx,dy)*(fwd<-1e-5?-1:1),v=(A.v||0)+(dist/d-(A.v||0))*(1-exp(-14*d)),om=(A.om_||0)+(dh/d-(A.om_||0))*(1-exp(-9*d));
  const R=clamp(atan2(v*om,9.8)*.75,-.24,.24);                                                  // what motion.js will ease toward this frame
  const T=-clamp(atan2(v*om,9.8)*ROLL.k,-ROLL.max,ROLL.max)*sm(ROLL.v0,ROLL.v1,abs(v));          // ours: into the turn, running only
  st.roll=placed?0:(st.roll||0)+(T-(st.roll||0))*k;A.roll=(st.roll-R*k)/(1-k)}
 const stand0=RIDER.stand;
 RIDER.stand=function(n,root,air,o){
  const p=st.on&&o&&o.moves?who():null;if(!p||p.model!==n||!/eli/.test(n))return stand0.apply(this,arguments);
  const E=prep(n);if(!E)return stand0.apply(this,arguments);
  const t=W.t!=null?W.t:0;let dt=st.t==null||t<st.t||st.model!==n?-1:t-st.t;
  if(dt<0){st.A=null;st.share=want(p);dt=1/60}                                        // the first frame, a new model, or the clock wound back: placed, not walked
  if(dt>0){st.t=t;st.model=n;step(p,root,min(dt,.1));if(st.share>0)write(E);st.cnt++}
  const k=sm(0,1,st.share);if(k<=.001)return stand0.call(this,n,root,air,o);
  const mv=k>=.999?[['motion',0,1]]:[...o.moves.map(([c,ph,s])=>[c,ph,s*(1-k)]),['motion',0,k]];
  return stand0.call(this,n,st.v1?root:upright(root,k),air,{...o,moves:mv})};
 // motion-eli (with people/acting.js): ACT.stand calls this (RIDER.stand, looked up when it draws, so the load order does not matter) with its layers in
 // o.head (nods, glances), o.arms (gestures, the reach to a handle, hands planted) and a root tilted by a degree or so (its weight shift and the
 // speaker's lean). The head and arms go through untouched, on top of the actor's pose. The tilt is taken off by the actor's share: the actor's
 // idle and talk clips already shift his weight, and two would be applied twice. Rebuilt from the root's own place and heading (the route pages
 // draw him at mm(tr(o), rz(-yaw)), so with no tilt this is the same matrix).
 function upright(M,k){const c=hypot(M[4],M[5]);if(c<1e-6)return M;const sy=M[4]/c,cy=M[5]/c,U=[cy,-sy,0,0,sy,cy,0,0,0,0,1,0,M[12],M[13],M[14],1];
  if(k>=.999)return U;const R=M.slice?M.slice():Array.from(M);for(let i=0;i<11;i++)R[i]=M[i]+(U[i]-M[i])*k;return R}
 // the road clips' legs (../shared/npcwalk.js npcLegs) still run for him, so that a hand-over finds them in step; but while the actor has him they
 // may not move him: their planted-foot pivots and the bursts of the stepped standing turn would be a second set of feet pushing his root about
 // (Motion does both itself). Only for him, only while the actor has him and he is not in a ride.
 if(typeof npcLegs==='function'){const legs0=npcLegs;npcLegs=function(p){if(!st.on||p!==who()||st.share<=0||p.ride)return legs0.apply(this,arguments);
  const s=p.s,x=p.x,a=p.a,da=p.da,om=p.om;const r=legs0.apply(this,arguments);p.s=s;p.x=x;p.a=a;p.da=da;p.om=om;return r}}
 // set(false): the road's own clips and walker again (for a before/after film); set(true): back to the actor
 return {on:true,st,LIB,BODY,actor:()=>st.A,set(v){st.on=EMO.on=!!v;st.t=null}}}
