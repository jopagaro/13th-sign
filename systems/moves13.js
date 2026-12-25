// ---------- moves13: what people do with their bodies besides walking (characters, 24 Dec) ----------
// One call for every move, on Eli (a motion.js actor: People.actor at school, ELI.actor on the night pages) and on anybody drawn by the crowd engine
// (the school's students and teachers, the clubs' people):
//   const m=MOVES13.play(who,'jab')                      who: a Motion actor, {actor}, or a crowd person (c.model in CROWD)
//   const m=MOVES13.play(tripp,'headlock',{target:eli})  two-person moves take o.target; the crowd one of the two is placed beside the other
//   m.done.then(...)  m.stop()  m.t (seconds in)  m.running      MOVES13.stop(who)  MOVES13.busy(who)  MOVES13.list()  MOVES13.has(who,'kick')
// Moves (see systems/README.md "Moves"): fights guard jab cross hook kick block punch shove hit hitHead hitGut stagger knockdown getup pratfall headlock grapple
// wedgie pushInto; pranks plant throw setOff pickup; stealing pickpocket lockerOpen sneakTake; sneaking peek hide vault; school sitDesk write bench paint carry
// carryOne; gestures shrug nod shake point wave checkTime phoneOpen dust crossArms scoff.
// Clips are the cast's own (Guard, Jab, Cross, Hook, Kick, Block, Hit, Jump, SitDown, StandUp, CheckTime) and castkit/ual.py's (fall, getup, hithead, hitgut, shove,
// pickup, reach, kneel, kneelup, torch), in Eli's motion.bin and the school's cast sets; the rest is laid on top here (bones turned, a hand put somewhere).
// Nobody is moved by a move except where it says (a crowd person placed for a two-person move, o.slide); the page still moves Eli.
// Pages that pose crowd people call MOVES13.crowd(c,S) after the pose (people/npcstep.js NPC.pose and the school's setPoseW do), and MOVES13.player=p (Eli as the
// scene has him) lets idle people glance at him as he passes (MOVES13.CFG.notice).
const MOVES13=(()=>{const {sin,cos,PI,abs,min,max,hypot,atan2,exp,sqrt,floor}=Math,cl=(v,a,b)=>v<a?a:v>b?b:v,sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},
 ez=(k,dt)=>1-exp(-k*dt),wrap=a=>a-2*PI*floor((a+PI)/(2*PI)),lerp=(a,b,t)=>a+(b-a)*t,
 // a bump 0 -> 1 -> 0 over u in 0..1: in by a, held to b, out by 1
 env=(u,a=.25,b=.7)=>u<=0||u>=1?0:u<a?sm(0,a,u):u<b?1:1-sm(b,1,u);
 const CFG={on:1,notice:1,turn:1,talk:1,lean:1};
 let clock=()=>(typeof performance!=='undefined'?performance.now():Date.now())/1000;
 // ---------------------------------------------------------------------------------------------------------------------------------------------------
 // ---- the body, whatever draws it: a "frame" API a move's frame() gets each frame
 //   where(): [x,y,z,h] in the world   at(r,f,u): a point beside the body (metres right, forward, up, times the person's height)   joint(k): a joint in the world
 //   rot(k,axis,angle): a bone turned about an axis of the body's own (x its left, y backwards, z up), its children with it
 //   reach(side,p,w): a wrist to a world point   look(p,w)   grip(side,kind)   clip(name,o): a clip over the body (returns a layer)   has(name)
 const MB={pelvis:0,spine:1,spine2:2,chest:3,neck:4,head:5,'clav.L':6,'arm.L':7,'fore.L':8,'hand.L':9,'clav.R':20,'arm.R':21,'fore.R':22,'hand.R':23,'thigh.L':34,'shin.L':35,'foot.L':36,'thigh.R':38,'shin.R':39,'foot.R':40};
 const MJ={pelvis:'pelvis',spine:'spine_01',chest:'spine_03',neck:'neck_01',head:'Head','hand.L':'hand_l','hand.R':'hand_r','fore.L':'lowerarm_l','fore.R':'lowerarm_r','arm.L':'upperarm_l','arm.R':'upperarm_r','foot.L':'foot_l','foot.R':'foot_r','clav.L':'clavicle_l','clav.R':'clavicle_r'};
 const CB={pelvis:'Hips',spine:'Spine',spine2:'Spine',chest:'Chest',neck:'Neck',head:'Head','clav.L':'Clavicle.L','arm.L':'UpperArm.L','fore.L':'Forearm.L','hand.L':'Hand.L','clav.R':'Clavicle.R','arm.R':'UpperArm.R','fore.R':'Forearm.R','hand.R':'Hand.R','thigh.L':'Thigh.L','shin.L':'Shin.L','foot.L':'Foot.L','thigh.R':'Thigh.R','shin.R':'Shin.R','foot.R':'Foot.R'};
 const actorOf=w=>w&&(typeof w.rot==='function'&&w.lib?w:w.actor&&typeof w.actor.rot==='function'?w.actor:null);
 const setOf=c=>typeof CROWD!=='undefined'&&c&&CROWD[c.model]||null;
 const isCrowd=c=>!!(c&&c.model&&setOf(c));
 function body(r,f,u,P,tall){const [x,y,z,h]=P,s=tall;return [x+(r*cos(h)+f*sin(h))*s,y+(-r*sin(h)+f*cos(h))*s,z+u*s]}
 // ---- Eli: a motion.js actor
 function motionRig(a){if(a._mv)return a._mv;const R={kind:'motion',a,tall:(a.tall||1)*1.0,
   where:()=>[a.x??0,a.y??0,a.z??0,a.h??0],at:(r,f,u)=>body(r,f,u,R.where(),R.tall),
   joint:k=>a.S?a.joint(MJ[k]||k).p:R.at(0,0,k==='head'?1.62:1),
   rot:(k,ax,an)=>{const i=MB[k];if(i!==undefined)a.rot(i,ax,an)},
   reach:(s,p,w)=>{if(w>.002)a.reachW(s,p,cl(w,0,1))},look:(p,w=1)=>{if(R.cur)R.cur._lk=1;a.look(p,w)},grip:(s,k)=>{if(R.cur&&k)(R.cur._g||(R.cur._g=new Set)).add(s);a.grip(s==='R'?'r':'l',k||null)},
   has:n=>!!a.lib.clips[n],clip:(n,o={})=>a.play(n,o),stopClip:l=>a.stop(l),lift:dz=>{a.pose[170]+=dz/(a.B.scale*a.tall)}};
  a._mv=R;a.post.push((A,pose,dt)=>tick(R,dt));return R}
 // ---- a crowd person: pose matrices (3x4 per bone, the model faces -y, z up, its right at -x), drawn after the page's pose
 function prep(S){if(S.mv13)return S.mv13;const I=S.info,N=I.bone_names,par=I.parents,B=N.length,ix=n=>N.indexOf(n),kids=b=>{const o=[];if(b<0)return o;for(let j=0;j<B;j++){let p=j;while(p>=0&&p!==b)p=par[p];if(p===b)o.push(j)}return o};
  const K={};for(const [k,n] of Object.entries(CB))K[k]=[ix(n),kids(ix(n))];return S.mv13=K}
 const at3=(P,j,b)=>{const o=b*12;return [P[o]*j[0]+P[o+1]*j[1]+P[o+2]*j[2]+P[o+3],P[o+4]*j[0]+P[o+5]*j[1]+P[o+6]*j[2]+P[o+7],P[o+8]*j[0]+P[o+9]*j[1]+P[o+10]*j[2]+P[o+11]]};
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
  len=a=>hypot(a[0],a[1],a[2]),nrm=a=>{const l=len(a)||1;return [a[0]/l,a[1]/l,a[2]/l]};
 function spin(P,bones,pv,ax,an){if(!(abs(an)>1e-5))return;const c=cos(an),s=sin(an),C=1-c,[x,y,z]=ax,R=[c+x*x*C,x*y*C-z*s,x*z*C+y*s,y*x*C+z*s,c+y*y*C,y*z*C-x*s,z*x*C-y*s,z*y*C+x*s,c+z*z*C];
  for(const b of bones){const o=b*12,m=[P[o],P[o+1],P[o+2],P[o+3],P[o+4],P[o+5],P[o+6],P[o+7],P[o+8],P[o+9],P[o+10],P[o+11]],t=[m[3]-pv[0],m[7]-pv[1],m[11]-pv[2]];
   for(let r=0;r<3;r++){for(let k=0;k<3;k++)P[o+r*4+k]=R[r*3]*m[k]+R[r*3+1]*m[4+k]+R[r*3+2]*m[8+k];P[o+r*4+3]=R[r*3]*t[0]+R[r*3+1]*t[1]+R[r*3+2]*t[2]+pv[r]}}}
 function swingTo(P,ks,pv,u,v){const ax=crs(u,v),l=len(ax);if(l<1e-7)return;spin(P,ks,pv,[ax[0]/l,ax[1]/l,ax[2]/l],atan2(l,dot(u,v)))}
 function crowdRig(c){if(c._mv)return c._mv;const R={kind:'crowd',c,S:null,P:null,
   tall:(c.tall||1),where:()=>[c.x||0,c.y||0,c.z||0,c.h||0],at:(r,f,u)=>body(r,f,u,R.where(),R.tall),
   toM(p){const S=R.S,sc=(typeof SC==='number'?SC:1.088)*(c.tall||1),a=PI-(c.h||0),ca=cos(a),sa=sin(a),dx=(p[0]-(c.x||0))/sc,dy=(p[1]-(c.y||0))/sc;return [ca*dx+sa*dy+(S?S.cx:1.25),-sa*dx+ca*dy,(p[2]-(c.z||0))/sc-(S?S.oz:.238)]},
   toW(m){const S=R.S,sc=(typeof SC==='number'?SC:1.088)*(c.tall||1),a=PI-(c.h||0),ca=cos(a),sa=sin(a),x=m[0]-(S?S.cx:1.25),y=m[1];return [(c.x||0)+sc*(ca*x-sa*y),(c.y||0)+sc*(sa*x+ca*y),(c.z||0)+sc*(m[2]+(S?S.oz:.238))]},
   joint(k){const S=R.S;if(!S||!R.P)return R.at(0,0,k==='head'?1.6:1);const K=prep(S),b=K[k]?K[k][0]:-1;if(b<0)return R.at(0,0,1);return R.toW(at3(R.P,S.info.bind[b],b))},
   rot(k,ax,an){const S=R.S;if(!S||!R.P)return;const K=prep(S)[k];if(!K||K[0]<0)return;spin(R.P,K[1],at3(R.P,S.info.bind[K[0]],K[0]),ax,an)},
   reach(s,p,w){const S=R.S;if(!S||!R.P||!(w>.002))return;const K=prep(S),P=R.P,bd=S.info.bind,ua=K['arm.'+s],fa=K['fore.'+s],ha=K['hand.'+s];if(ua[0]<0||fa[0]<0||ha[0]<0)return;
    const A=at3(P,bd[ua[0]],ua[0]),E=at3(P,bd[fa[0]],fa[0]),W=at3(P,bd[ha[0]],ha[0]),T0=R.toM(p),T=add(W,sub(T0,W),cl(w,0,1)),l1=len(sub(E,A)),l2=len(sub(W,E));let dv=sub(T,A);const L=len(dv)||1e-6;dv=[dv[0]/L,dv[1]/L,dv[2]/L];
    const d=cl(L,abs(l1-l2)+.01,(l1+l2)*.999);let pl=sub(E,A);pl=add(pl,dv,-dot(pl,dv));if(len(pl)<.02*l1){pl=[s==='L'?.35:-.35,.45,-.8];pl=add(pl,dv,-dot(pl,dv))}pl=nrm(pl);
    const cc=(l1*l1-l2*l2+d*d)/(2*d),hh=sqrt(max(0,l1*l1-cc*cc)),E2=add(add(A,dv,cc),pl,hh);swingTo(P,ua[1],A,sub(E,A),sub(E2,A));const W2=at3(P,bd[ha[0]],ha[0]);swingTo(P,fa[1],E2,sub(W2,E2),sub(add(A,dv,d),E2))},
   look(p,w=1){const S=R.S;if(!S||!R.P||!(w>.002))return;const K=prep(S),P=R.P,bd=S.info.bind,hb=K.head[0];if(hb<0)return;const H=at3(P,bd[hb],hb),d=sub(R.toM(p),H),yaw=cl(atan2(d[0],-d[1]),-1.1,1.1)*w,pit=cl(atan2(d[2],hypot(d[0],d[1])),-.5,.45)*w;
    let done=0;for(const [k,fy,fp] of [['chest',.2,0],['neck',.35,.4],['head',.45,.6]]){const b=K[k];if(b[0]<0)continue;const pv=at3(P,bd[b[0]],b[0]);spin(P,b[1],pv,[0,0,1],yaw*fy);done+=yaw*fy;if(fp)spin(P,b[1],pv,[cos(done),sin(done),0],-pit*fp)}},
   grip(s,k){if(R.cur&&k)(R.cur._g||(R.cur._g=new Set)).add(s);(c.grip||(c.grip={L:0,R:0}))[s]=k&&k!=='relax'&&k!=='flat'?1:0},
   has:n=>{const S=setOf(c)||R.S;return !!(S&&S.info&&S.info.clips&&S.info.clips[n])},
   clip(n,o={}){const l={clip:n,t:o.from||0,w:0,in:o.in??.2,out:o.out??.25,rate:o.rate||1,to:1,end:o.end,hold:!!o.hold,loop:!!o.loop,done:o.done,raw:!!o.raw};(c.lay||(c.lay=[])).push(l);return l},
   stopClip(l){if(l)l.to=0},lift(dz){c._lift=(c._lift||0)+dz}};
  return c._mv=R}
 // clip layers of a crowd person, once a frame: time on, weight in and out, and held or ended at the end
 function layers(R,dt){const c=R.c,S=R.S;if(!c.lay||!c.lay.length)return;let raw=0;for(const l of c.lay){const D=(S&&S.info.dur[l.clip])||1,E=min(l.end??D,D*.999);l.t+=dt*l.rate;
   if(l.loop)l.t=l.t%D;else if(l.t>=E){l.t=E;if(!l.hold&&l.to){l.to=0;if(l.done)l.done()}else if(l.hold&&!l.held){l.held=1;if(l.done)l.done()}}
   l.w=l.to?min(l.max||1,l.w+dt/max(l.in,1e-3)):max(0,l.w-dt/max(l.out,1e-3));if(l.raw)raw=max(raw,l.w)}
  c.lay=c.lay.filter(l=>l.to||l.w>0);if(raw>.3){if(!c._mvNL){c._mvNL=1;c._noLock0=c.noLock}c.noLock=true}else if(c._mvNL){c._mvNL=0;c.noLock=c._noLock0}}
 // ---------------------------------------------------------------------------------------------------------------------------------------------------
 // ---- runs: one move on one person
 // a person the page poses through MOVES13.crowd(c,S) has its rig on c._mv even where there is no CROWD (the Opening's cast people: qa-fix)
 const rigOf=w=>{const a=actorOf(w);return a?motionRig(a):w&&w._mv&&w._mv.kind==='crowd'&&w._mv.c===w?w._mv:isCrowd(w)?crowdRig(w):null},cantMove=new Set;
 function tick(R,dt){const L=R.runs;if(!L||!L.length)return;for(const m of L.slice()){if(!m.started){m.started=1;m.spec.start&&m.spec.start(R,m)}
   m.t+=dt;if(m.stopping)m.fade=max(0,m.fade-dt/max(m.spec.out??.3,1e-3));else m.fade=min(1,m.fade+dt/max(m.spec.in??.2,1e-3));const w=sm(0,1,m.fade);
   R.cur=m;if(m.spec.frame)try{m.spec.frame(R,m,m.t,w,dt)}catch(e){if(!m.err){m.err=1;console.warn('MOVES13',m.name,e)}}
   if(!m.stopping&&m.spec.dur!=null&&m.t>=(m.o.secs??m.spec.dur))m.stop();
   R.cur=null;if(m.stopping&&m.fade<=0)end(R,m)}}
 function end(R,m){const i=R.runs.indexOf(m);if(i<0)return;R.runs.splice(i,1);for(const l of m.clips)R.stopClip(l);R.cur=null;m.spec.end&&m.spec.end(R,m);
  if(m._g)for(const s of m._g)if(!R.runs.some(o=>o._g&&o._g.has(s)))R.grip(s);if(m._lk&&R.kind==='motion'&&!R.runs.some(o=>o._lk))R.a.look(null);m.running=false;m.resolve(m);
  if(m.next&&!m.cancelled)m.next()}
 const ALIAS={sitBar:['sit',{kind:'bar'}],sitBench:['sit',{kind:'bench'}],sitBed:['sit',{kind:'bed'}],sitTable:['sit',{kind:'table'}],sitChair:['sit',{kind:'chair'}],noogie:['headlock',{noogie:true}],punchL:['jab'],punchR:['cross'],kneeldown:['plant'],sit:['sitDesk'],hit3:['hook'],taunt:['scoff']};
 function play(who,name,o={}){if(!MOVES[name]&&ALIAS[name]){o={...ALIAS[name][1],...o};name=ALIAS[name][0]}const spec=MOVES[name];if(!spec)throw new Error('MOVES13: no move '+name);const R=rigOf(who);if(!R){const k=typeof who==='string'?who:String(who&&(who.who||who.as||who.id||who.name)||'?');if(!cantMove.has(k)){cantMove.add(k);console.warn('MOVES13: cannot move',k)}return null}
  if(!o.keep)for(const m of (R.runs||[]).slice())if(!m.spec.layer||spec.layer===m.spec.layer)m.stop();
  let res;const m={name,who,o,spec,t:0,fade:spec.in===0?1:0,clips:[],running:true,started:0,done:new Promise(r=>res=r),resolve:null,
   stop(now){if(!m.running)return m;m.stopping=1;if(now)m.fade=0;m.cancelled=m.cancelled||now;return m},
   cancel(){m.cancelled=1;return m.stop()},
   clip(n,co){const nm=pick(R,n);if(!nm)return null;const l=R.clip(nm,co);m.clips.push(l);return l}};m.resolve=res;
  (R.runs||(R.runs=[])).push(m);
  if(spec.pair&&o.target){const T=rigOf(o.target);if(T){m.other=T;const vm=play(o.target,spec.pair,{...o,target:who,partner:m,keep:false});m.victim=vm;if(vm)vm.partner=m}}
  return m}
 // a clip by name, or the nearest the body has
 const ALT={hithead:['hithead','hit'],hitgut:['hitgut','hit'],guard:['guard','idle'],checktime:['checktime','idle2'],idle2:['idle2','checktime'],kneel:['kneel','pickup'],kneelup:['kneelup'],
  torch:['torch'],shove:['shove','jab'],jump:['jump'],fall:['fall'],getup:['getup'],sit:['sit','sitx'],sitdown:['sitdown'],standup:['standup'],lean:['lean'],sitdn:['sitdown','seatdown'],situp:['standup','seatup'],sitloop:['sit','sitn','sitx','sitglass'],stool:['stool'],crouchidle:['crouchidle','crouch'],reach:['reach','pickup']};
 function pick(R,n){for(const k of ALT[n]||[n])if(R.has(k))return k;return null}
 // two people: the crowd one is put where the move wants it, eased over the first .3 s (o.place===false: nobody is moved)
 // R does the move, T has it done to them; T is put at (r right, f forward) of R, turned by dh, unless only R can be moved (R a crowd person, T Eli)
 function place(R,m,T,r,f,dh,dt){if(m.o.place===false)return;const mover=T.kind==='crowd'?T:R.kind==='crowd'?R:null;if(!mover)return;let x,y,h;
  if(mover===T){const P=R.where();[x,y]=body(r,f,0,P,1);h=P[3]+dh}else{const P=T.where();h=P[3]-dh;const o=body(r,f,0,[0,0,0,h],1);x=P[0]-o[0];y=P[1]-o[1]}
  const c=mover.c,e=m.t<.35?ez(9,dt):1;c.x+=(x-c.x)*e;c.y+=(y-c.y)*e;c.h=(c.h||0)+wrap(h-(c.h||0))*e;c.v=0;c.sp=0}
 // ---------------------------------------------------------------------------------------------------------------------------------------------------
 // ---- the moves. clip moves: in, out (seconds), rate, raw (the clip's own feet), hold (stay on the last frame until stop()), then (the move after)
 const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],side=o=>o.side==='L'?'L':'R',sgn=s=>s==='L'?1:-1;
 function clipMove(clip,co={}){return {clip,in:co.in??.12,out:co.out??.3,layer:co.layer,
  start(R,m){const l=m.clip(clip,{in:co.in??.12,out:co.out??.3,rate:(m.o.rate||1)*(co.rate||1),raw:co.raw,hold:co.hold||m.o.hold,loop:co.loop,from:co.from,end:co.end,done:()=>{if(!(co.hold||m.o.hold)&&!co.loop)m.stop()}});if(!l)m.stop();m.l=l;if(co.fist)for(const s of 'LR')R.grip(s,'fist')},
  frame(R,m,t,w,dt){if(co.at!==false&&m.o.at&&R.kind==='crowd'){const c=R.c,p=m.o.at.x!==undefined?m.o.at:{x:m.o.at[0],y:m.o.at[1]},h=atan2(p.x-c.x,p.y-c.y);c.h+=wrap(h-c.h)*ez(8,dt)}
   if(m.o.slide&&R.kind==='crowd'){const s=m.o.slide,u=cl(t/(s[2]||.6),0,1),du=u-(m.su||0);m.su=u;R.c.x+=s[0]*du*(2-2*u+du);R.c.y+=s[1]*du*(2-2*u+du)}co.frame&&co.frame(R,m,t,w,dt)},
  end(R,m){if(co.fist)for(const s of 'LR')R.grip(s,null)}}}
 // a hand on a path of points beside the body ([seconds, right, forward, up] keys, eased between), o.side picks the hand
 function path(R,s,keys,t,w){let i=0;while(i<keys.length-2&&t>keys[i+1][0])i++;const a=keys[i],b=keys[i+1]||a,u=b[0]>a[0]?sm(a[0],b[0],t):1;R.reach(s,R.at(lerp(a[1],b[1],u)*(s==='L'?-1:1),lerp(a[2],b[2],u),lerp(a[3],b[3],u)),w)}
 const MOVES={
  // -- fights (Bully rules: shoves, a punch, headlocks; nobody bleeds)
  guard:clipMove('guard',{loop:1,in:.2,out:.3,fist:1}),
  jab:clipMove('jab',{fist:1,in:.08,out:.14}),cross:clipMove('cross',{fist:1,in:.08,out:.16}),hook:clipMove('hook',{fist:1,in:.08,out:.16}),kick:clipMove('kick',{in:.12,out:.18}),block:clipMove('block',{fist:1,in:.08,out:.2}),
  punch:{in:0,out:0,start(R,m){m.stop(true);const k=(R.punches=(R.punches||0)+1)%2?'jab':'cross';play(m.who,k,m.o)}},
  // both hands into somebody's chest: drawn in, thrust, held a beat, back (the weight goes in behind it)
  shove:{in:.06,out:.3,dur:.85,frame(R,m,t,w){const k=[[0,.2,.12,1.12],[.12,.2,.08,1.22],[.24,.2,.62,1.3],[.4,.21,.6,1.28],[.85,.2,.25,1.05]];path(R,'L',k,t,w);path(R,'R',k,t,w);
    const e=(t<.12?-.4*sm(0,.12,t):t<.24?-.4+1.4*sm(.12,.24,t):1-sm(.4,.85,t))*w;R.rot('spine',X,.16*e);R.rot('chest',X,.12*e);R.rot('head',X,-.1*e);R.grip('L','flat');R.grip('R','flat')},end(R){R.grip('L');R.grip('R')}},
  hit:clipMove('hit',{in:.06,out:.3}),hitHead:clipMove('hithead',{in:.05,out:.3}),hitGut:clipMove('hitgut',{in:.05,out:.3}),
  // a step back under a blow: the chest goes back, the arms out, the head after it (o.slide moves a crowd person: [dx,dy,secs])
  stagger:{in:.08,out:.35,dur:.7,frame(R,m,t,w){const e=env(t/.7,.15,.45)*w;R.rot('spine',X,-.18*e);R.rot('chest',X,-.14*e);R.rot('head',X,.12*e);R.rot('arm.L',Y,-.35*e);R.rot('arm.R',Y,.35*e)},
   start(R,m){m.clip('hitgut',{in:.05,out:.3})}},
  knockdown:clipMove('fall',{in:.08,out:.25,raw:1,hold:1}),
  getup:clipMove('getup',{in:.05,out:.35,raw:1}),
  // down, a moment on the ground, up, and the clothes brushed off (o.down: seconds lying there; default 1.4)
  pratfall:{clip:'fall',in:.08,out:.3,dur:7,start(R,m){m.f=m.clip('fall',{in:.08,out:.2,raw:1,hold:1});m.T=2.3+(m.o.down??1.4);m.o.secs=m.T+1.7+1.3},
   frame(R,m,t,w,dt){if(m.o.slide&&R.kind==='crowd'){const s=m.o.slide,u=cl(t/(s[2]||.6),0,1),du=u-(m.su||0);m.su=u;R.c.x+=s[0]*du*(2-2*u+du);R.c.y+=s[1]*du*(2-2*u+du)}
    if(t>m.T&&!m.g){m.g=1;if(m.f)m.f.to=0,m.f.out=.12;m.clip('getup',{in:.05,out:.35,raw:1})}if(t>m.T+1.7)MOVES.dust.frame(R,m,t-m.T-1.7,w)}},
  // two people: the one with the arm round the other's neck (and a noogie with o.noogie), and the one bent under it
  // the other stands off to the right, turned across, bent double, head tucked at the hip under the right arm, which goes round the neck; o.noogie: the left fist on the scalp
  headlock:{in:.3,out:.45,dur:3,pair:'headlocked',frame(R,m,t,w,dt){const T=m.other;if(!T)return;place(R,m,T,.78,.12,-PI/2,dt);const H=T.joint('head'),P=R.where(),n=m.o.noogie?sin(t*15)*.035:0,f=[sin(P[3]),cos(P[3])];
    R.rot('spine',X,.16*w);R.rot('chest',Y,-.16*w);R.rot('spine',Z,-.12*w);R.reach('R',[H[0]+f[0]*.1,H[1]+f[1]*.1,H[2]-.09],w);R.grip('R','fist');
    R.reach('L',[H[0]+n*f[1],H[1]-n*f[0],H[2]+.12+abs(n)*.5],(m.o.noogie?1:.55)*w);R.grip('L',m.o.noogie?'fist':null);R.look(H,w)},end(R){R.grip('L');R.grip('R')}},
  headlocked:{in:.3,out:.5,dur:3,frame(R,m,t,w){const T=m.other;R.rot('spine',X,.72*w);R.rot('chest',X,.42*w);R.rot('neck',X,-.45*w);R.rot('head',X,-.25*w);R.lift(-.04*w);
    if(T){const A=T.joint('fore.R');R.reach('L',A,w*.9);R.reach('R',add(A,[0,0,-.1]),w*.9)}const f=sin(t*9)*.08*w;R.rot('thigh.L',X,-f);R.rot('thigh.R',X,f)},start(R,m){m.other=rigOf(m.o.target)}},
  grapple:{in:.3,out:.4,dur:2.5,pair:'grappled',frame(R,m,t,w,dt){const T=m.other;if(!T)return;place(R,m,T,0,.62,PI,dt);const s=sin(t*3.1)*.12;R.reach('L',T.joint('clav.R'),w);R.reach('R',T.joint('clav.L'),w);R.rot('spine',X,(.18+s*.3)*w);R.rot('chest',Y,s*w);R.look(T.joint('head'),w*.6)}},
  grappled:{in:.3,out:.4,dur:2.5,frame(R,m,t,w){const T=m.other;if(!T)return;const s=sin(t*3.1+1.3)*.12;R.reach('L',T.joint('clav.R'),w);R.reach('R',T.joint('clav.L'),w);R.rot('spine',X,(.2-s*.3)*w);R.rot('chest',Y,-s*w);R.look(T.joint('head'),w*.6)},start(R,m){m.other=rigOf(m.o.target)}},
  // the wedgie: from behind, both hands at the other's waistband, a heave up; the other up on his toes, arms everywhere (then o.secs and it is over)
  wedgie:{in:.3,out:.4,dur:2.2,pair:'wedgied',frame(R,m,t,w,dt){const T=m.other;if(!T)return;place(R,m,T,0,.42,0,dt);const P=T.joint('pelvis'),up=.06+.22*sm(.4,1.1,t)+.03*sin(t*12)*sm(.9,1.2,t),b=T.where(),bx=-sin(b[3])*.14,by=-cos(b[3])*.14;
    for(const s of 'LR'){const q=sgn(s)*.07,rx=cos(b[3])*q*-1,ry=-sin(b[3])*q*-1;R.reach(s,[P[0]+bx+rx,P[1]+by+ry,P[2]+up],w);R.grip(s,'fist')}R.rot('spine',X,(.25-.35*sm(.4,1.1,t))*w);R.look(P,w)},end(R){R.grip('L');R.grip('R')}},
  wedgied:{in:.2,out:.5,dur:2.2,frame(R,m,t,w){const e=sm(.4,1.0,t)*w,f=sin(t*11);R.lift(.07*e);R.rot('spine',X,-.12*e);R.rot('head',X,-.35*e);R.rot('arm.L',Y,(-.55-.2*f)*e);R.rot('arm.R',Y,(.55-.2*f)*e);R.rot('arm.L',X,(-.5+.25*f)*e);R.rot('arm.R',X,(-.5-.25*f)*e);R.rot('fore.L',X,-.7*e);R.rot('fore.R',X,-.7*e);
    R.rot('thigh.L',X,-.15*e*(f>0?1:.3));R.rot('thigh.R',X,-.15*e*(f<0?1:.3))}},
  // shoved into the hedge (or the pond): the shove, then the other goes over backwards and lies there; up again after o.down seconds unless o.stay
  pushInto:{in:.1,out:.35,dur:.8,pair:'pushedIn',start(R,m){play(m.who,'shove',{keep:1})},frame(R,m,t,w,dt){const T=m.other;if(T&&t<.3)place(R,m,T,0,.7,PI,dt)}},
  pushedIn:{in:.05,out:.3,dur:99,start(R,m){m.wait=1},frame(R,m,t){if(m.wait&&t>.22){m.wait=0;const o=m.o,h=R.where()[3],d=o.dist;play(m.who,o.stay?'knockdown':'pratfall',{down:o.down,slide:R.kind==='crowd'&&d?[-sin(h)*d,-cos(h)*d,.7]:null,keep:1});m.stop(true)}}},
  // -- pranks
  plant:{in:.15,out:.4,dur:2.6,start(R,m){const a=m.clip('kneel',{in:.2,out:.3,raw:1,end:1.4,hold:1});m.a=a},frame(R,m,t){if(t>1.7&&!m.up){m.up=1;if(m.a)R.stopClip(m.a);m.clip('kneelup',{in:.15,out:.3,raw:1})}}},
  // an overarm throw with the right hand (o.side 'L'): back and up, over the shoulder, across the body. o.at: what it is thrown at (faced by a crowd person)
  throw:{in:.12,out:.3,dur:1.05,frame(R,m,t,w,dt){const s=side(m.o),q=sgn(s);path(R,s,[[0,.22,0,1.0],[.32,.26,-.28,1.62],[.5,.18,.35,1.62],[.62,.05,.55,1.35],[.9,-.12,.32,1.0],[1.05,-.05,.15,.95]],t,w);
    const y=(t<.32?sm(0,.32,t)*.35:t<.62?.35-sm(.32,.62,t)*.7:-.35+sm(.62,1.05,t)*.35)*q*w;R.rot('spine',Z,y*.5);R.rot('chest',Z,y*.5);R.grip(s,t<.55?'fist':null);
    if(m.o.at&&R.kind==='crowd'){const c=R.c,p=m.o.at.x!==undefined?m.o.at:{x:m.o.at[0],y:m.o.at[1]};c.h+=wrap(atan2(p.x-c.x,p.y-c.y)-c.h)*ez(8,dt)}if(m.o.at)R.look(m.o.at.x!==undefined?[m.o.at.x,m.o.at.y,(m.o.at.z||0)+1.2]:m.o.at,w*.8);
    if(!m.let&&t>.52){m.let=1;m.o.release&&m.o.release()}}},
  setOff:{in:.15,out:.35,dur:1.6,start(R,m){m.clip('reach',{in:.15,out:.3,from:.35,end:1.5})},frame(R,m,t){if(!m.go&&t>.8){m.go=1;m.o.go&&m.o.go()}}},
  pickup:clipMove('pickup',{in:.12,out:.3,raw:1}),
  // -- stealing: a slow reach into a pocket (o.at: the point, or o.target: a person, whose hip it is), the body leaning in, the head turned away
  pickpocket:{in:.35,out:.45,dur:2.2,frame(R,m,t,w){const s=side(m.o),T=m.o.target?rigOf(m.o.target):null;let p=m.o.at;if(!p&&T){const b=T.where(),P=T.joint('pelvis');p=[P[0]+cos(b[3])*.17,P[1]-sin(b[3])*.17,P[2]-.05]}if(!p)p=R.at(.25*-sgn(s),.4,.9);
    const e=env(t/2.2,.35,.75)*w;R.reach(s,p,e);R.rot('spine',X,.18*e);R.rot('chest',Z,-.25*sgn(s)*e);R.lift(-.06*e);R.look(R.at(-.8*sgn(s),1,1.6),e*.7);if(!m.got&&t>1.1){m.got=1;m.o.take&&m.o.take()}}},
  // a locker (or a cabinet, a car door): the hand to the handle (o.at) and the door pulled; Eli has the game's door pull
  lockerOpen:{in:.2,out:.35,dur:1.4,start(R,m){if(R.kind==='crowd')m.clip('reach',{in:.15,out:.3,from:.4,end:1.4})},frame(R,m,t,w){const s=side(m.o);if(m.o.at)R.reach(s,add(m.o.at,[0,0,0]),env(t/1.4,.3,.55)*w);R.grip(s,t<.9?'handle':null);if(m.o.at)R.look(m.o.at,w*.8);if(!m.open&&t>.6){m.open=1;m.o.open&&m.o.open()}}},
  sneakTake:{in:.2,out:.35,dur:1.5,start(R,m){m.clip('pickup',{in:.2,out:.3,raw:1})},frame(R,m,t,w){R.lift(-.05*env(t/1.5)*w);R.look(R.at(1.2,.5,1.5),.6*env(t/1.5)*w);if(!m.got&&t>.6){m.got=1;m.o.take&&m.o.take()}}},
  // -- sneaking: round a corner (o.side 'L'|'R'), into a doorway or behind a hedge (o.kind 'wall'|'hedge'), over a low wall (o.player: the scene's Eli, carried over o.dist metres)
  peek:{in:.35,out:.35,layer:'peek',frame(R,m,t,w){const q=sgn(side(m.o)),e=w;R.rot('spine',Y,-.16*q*e);R.rot('chest',Y,-.16*q*e);R.rot('neck',Y,-.1*q*e);R.rot('spine',X,.12*e);R.lift(-.05*e);R.rot('arm.L',X,-.1*e)}},
  hide:{in:.35,out:.4,start(R,m){m.clip(m.o.kind==='hedge'?'crouchidle':'lean',{in:.35,out:.35,loop:1})},frame(R,m,t,w){if(m.o.kind==='hedge'&&!R.has('crouchidle'))R.lift(-.3*w)}},
  vault:{in:.12,out:.35,dur:1.15,start(R,m){m.clip('jump',{in:.12,out:.3,raw:1,rate:1.05});m.p0=m.o.player?[m.o.player.x,m.o.player.y,m.o.player.h]:null},frame(R,m,t,w){const P=R.where(),hgt=m.o.height??.7,e=env(t/1.15,.15,.45)*w;
    for(const s of 'LR')R.reach(s,R.at(.2*(s==='L'?-1:1),.42,hgt),e);if(m.p0){const p=m.o.player,u=sm(.25,.95,t),d=m.o.dist??1.4;p.x=m.p0[0]+sin(m.p0[2])*d*u;p.y=m.p0[1]+cos(m.p0[2])*d*u;p.vx=p.vy=0}}},
  // -- school: at a desk (sitDesk, then write on top of it), at the chemistry bench, at an easel, carrying a box (o.size [w,h]; works walking)
  sitDesk:{in:.3,out:.5,layer:'seat',start(R,m){m.d=m.clip('sitdown',{in:.3,out:.3,hold:1,raw:1,done:()=>{m.s=m.clip('sit',{in:.35,out:.4,loop:1})}})},end(R,m){m.clip&&R.has('standup')&&R.clip('standup',{in:.2,out:.4,raw:1})}},
  // sitting on what is there (the page puts them by it, facing away from the seat): o.kind 'bar' (the stool clip where the set has one), 'chair', 'bench',
  // 'table' (the hands come onto it at o.table m), 'bed'. Sits until stopped, then stands up
  sit:{in:.3,out:.5,layer:'seat',start(R,m){const k=m.o.kind||'chair';if(k==='bar'&&R.has('stool')){m.clip('stool',{in:.45,out:.4,loop:1});return}const lp=pick(R,'sitloop')||'sit';
    m.clip(pick(R,'sitdn')||'sitdown',{in:.3,out:.3,hold:1,raw:1,done:()=>{m.clip(lp,{in:.35,out:.4,loop:1})}})},
   frame(R,m,t,w){const k=m.o.kind;if(k==='table')for(const s of 'LR')R.reach(s,R.at(.2*(s==='L'?-1:1),.36,m.o.table??.76),.6*w*sm(1.4,2.2,t))},
   end(R,m){const u=pick(R,'situp');if(u&&!(m.o.kind==='bar'&&R.has('stool')))R.clip(u,{in:.2,out:.4,raw:1})}},
  // leaning back on a wall or a car (o.clip: a set's own lean clip instead): the whole body tipped back from the hips onto it, the feet
  // forward, the chest a little over, arms folded or hands down (o.arms); until stopped
  lean:{in:.7,out:.5,layer:'seat',start(R,m){const S=R.S,chair=S&&S.info&&(S.info.seatclips||[]).includes('lean');if(m.o.clip&&R.has(m.o.clip)&&!chair)m.l=m.clip(m.o.clip,{in:.6,out:.45,loop:1});m.arms=m.o.arms??((m.o.seed??Math.random())<.5)},
   frame(R,m,t,w){if(m.l)return;R.rot('pelvis',X,-.11*w);R.rot('spine',X,.04*w);R.rot('chest',X,.03*w);R.rot('head',X,.03*w);if(m.arms){R.reach('R',R.at(-.12,.15,1.2),w*.9);R.reach('L',R.at(.13,.18,1.23),w*.9)}}},
  write:{in:.4,out:.4,layer:'hands',frame(R,m,t,w){const s=side(m.o),q=s==='L'?-1:1,x=.03*sin(t*7.3)+.04*((t*.45)%1),y=.012*sin(t*15),z=m.o.desk??.76;R.reach(s,R.at(.1*q+x*q,.42+y,z+.02+.006*max(0,sin(t*15))),w);R.reach(s==='R'?'L':'R',R.at(-.14*q,.4,z+.01),.85*w);
    R.grip(s,'point');R.look(R.at(.05*q,.42,z),w);R.rot('spine',X,.16*w);R.rot('chest',X,.1*w)}},
  bench:{in:.4,out:.4,layer:'hands',frame(R,m,t,w){const z=m.o.bench??.95,a=t*2.4;R.reach('R',R.at(.08+.05*cos(a),.45+.05*sin(a),z+.08),w);R.reach('L',R.at(-.15,.42+.02*sin(t*.9),z+.12+.03*sin(t*1.3)),w);R.grip('L','phone');R.grip('R','fist');
    R.look(R.at(0,.45,z),w);R.rot('spine',X,.2*w)}},
  paint:{in:.4,out:.4,layer:'hands',frame(R,m,t,w){const z=m.o.canvas??1.45,u=(t*.55)%1,st=sm(0,.15,u)*(1-sm(.85,1,u)),x=lerp(-.12,.18,u),yy=.04*sin(t*.37);R.reach('R',R.at(.1+x,.52-.04*st,z+yy+.08*sin(t*.21)),w);R.reach('L',R.at(-.22,.3,1.05),w*.9);
    R.grip('R','point');R.grip('L','flat');R.look(R.at(0,.9,z),w);R.rot('chest',Z,.06*w)}},
  carry:{in:.35,out:.35,layer:'hands',frame(R,m,t,w){const [bw,bh]=m.o.size||[.42,.3],z=1.12+bh*.1;for(const s of 'LR')R.reach(s,R.at((bw/2+.02)*(s==='L'?-1:1),.3,z),w);R.rot('spine',X,-.06*w);R.grip('L','flat');R.grip('R','flat')},
   end(R){R.grip('L');R.grip('R')}},
  carryOne:clipMove('torch',{loop:1,in:.3,out:.3,layer:'hands'}),
  // -- gestures (o.at for point and the like)
  shrug:{in:.15,out:.3,dur:1.1,layer:'gesture',frame(R,m,t,w){const e=env(t/1.1,.25,.6)*w;R.rot('clav.L',Y,-.22*e);R.rot('clav.R',Y,.22*e);R.reach('L',R.at(-.32,.28,1.0),e*.85);R.reach('R',R.at(.32,.28,1.0),e*.85);R.rot('head',Y,.12*e);R.rot('head',X,-.06*e)}},
  nod:{in:.05,out:.2,dur:.9,layer:'head',frame(R,m,t,w){const n=(m.o.times||2),u=t/.9,e=sin(u*PI*n)*(1-u);R.rot('head',X,.22*max(0,e)*w);R.rot('neck',X,.08*max(0,e)*w)}},
  shake:{in:.05,out:.2,dur:1.1,layer:'head',frame(R,m,t,w){const u=t/1.1;R.rot('head',Z,.28*sin(u*PI*4)*(1-u)*w);R.rot('neck',Z,.1*sin(u*PI*4)*(1-u)*w)}},
  point:{in:.2,out:.35,dur:1.6,layer:'gesture',frame(R,m,t,w){const s=side(m.o),e=env(t/1.6,.2,.75)*w,p=m.o.at?(m.o.at.x!==undefined?[m.o.at.x,m.o.at.y,(m.o.at.z||0)+1.2]:m.o.at):R.at(0,3,1.4),sh=R.joint('clav.'+s),d=nrm(sub(p,sh));
    R.reach(s,add(sh,d,.62*R.tall),e);R.grip(s,'point');R.look(p,e)}},
  wave:{in:.2,out:.35,dur:1.6,layer:'gesture',frame(R,m,t,w){const s=side(m.o),e=env(t/1.6,.2,.8)*w;R.reach(s,R.at(.34*(s==='L'?-1:1)+.06*sin(t*9),.18,1.72),e);R.grip(s,'flat')}},
  checkTime:clipMove('checktime',{in:.4,out:.5,end:2.6,layer:'gesture'}),
  // the telephone flipped open: up to the chest (Eli: his phone clip and the handset), looked at; o.ear puts it to the ear
  phoneOpen:{in:.3,out:.4,dur:3,layer:'gesture',start(R,m){if(R.kind==='motion'&&R.has('phone'))m.clip('phone',{part:'upper',in:.3,out:.3,loop:1})},frame(R,m,t,w){R.grip('R','phone');if(R.kind!=='motion'||!R.has('phone')){const p=m.o.ear?R.at(.12,.02,1.62):R.at(.05,.3,1.28);R.reach('R',p,w);if(!m.o.ear)R.look(p,w)}},end(R){R.grip('R')}},
  dust:{in:.15,out:.3,dur:1.3,layer:'gesture',frame(R,m,t,w){const e=env(t/1.3,.15,.8)*w,u=sin(t*13);R.reach('R',R.at(.12,.16+.03*u,.92-.08*u),e);R.reach('L',R.at(-.12,.17-.03*u,1.15+.06*u),e);R.rot('spine',X,.18*e);R.look(R.at(0,.4,.6),e)}},
  crossArms:{in:.4,out:.4,layer:'gesture',frame(R,m,t,w){R.reach('R',R.at(-.12,.17,1.22),w);R.reach('L',R.at(.13,.2,1.25),w);R.rot('spine',X,-.05*w);R.rot('head',X,-.06*w)}},
  // talking: the hands come up in front and beat with the words (a stroke on the stressed ones, now and then both hands, an open palm out), for o.secs
  talkHands:{in:.35,out:.5,dur:3,layer:'hands',start(R,m){m.k=(m.o.seed??Math.random())*9;m.side=m.o.side||(m.k%2<1?'L':'R')},frame(R,m,t,w){const k=m.k,b=max(0,sin(t*5.3+k))**3,b2=max(0,sin(t*3.1+k*1.7))**2,both=sm(.3,.8,sin(t*.7+k)),o=m.side==='L'?-1:1,e=w*(.55+.25*b);
    R.reach(m.side,R.at(o*(.17+.05*b2),.27+.06*b,1.0+.07*b+.03*sin(t*1.3+k)),e);R.reach(m.side==='L'?'R':'L',R.at(-o*(.15+.04*b),.24+.04*b2,.98+.05*b2),e*both*.8);R.rot('head',X,.04*b*w);R.rot('chest',Z,.03*o*sin(t*1.1+k)*w)}},
  // a glance away and back (a listener losing interest, somebody thinking): o.side
  lookAway:{in:.25,out:.4,dur:1.3,layer:'head',frame(R,m,t,w){const o=(m.o.side||(m.o.seed??Math.random())<.5)?-1:1;R.look(R.at(o*1.6,.9,m.o.down?.9:1.55),env(t/1.3,.25,.7)*w*.8)}},
  scoff:{in:.15,out:.35,dur:1.2,layer:'head',frame(R,m,t,w){const e=env(t/1.2,.2,.6)*w;R.rot('head',X,-.16*e);R.rot('head',Z,.18*e);R.rot('chest',Z,.06*e)}},
 };
 // ---------------------------------------------------------------------------------------------------------------------------------------------------
 // ---- the crowd hook: a page calls it right after it poses somebody (S: that person's set). Their moves, and the glance at Eli
 const att=new WeakMap();
 // posed twice in a frame (a shadow pass): the second time the same moves are laid on again, with no time passing
 function crowd(c,S){if(!CFG.on||!c||!S||!S.pose)return;if(!bound)bindTalk();if(c._mvBl!=null){const u=(clock()-c._mvBl)/.19;if(u>=1||u<0){c._mvBl=null;delete c.blink}else c.blink=min(1,sin(u*PI)*1.5)}if(c._mvTalk||c._mvHeed){if(c._mvTill<clock())untalk(c)}const R=c._mv||crowdRig(c);if(!R)return;R.S=S;R.P=S.pose;
  const now=clock(),dt=R.last==null?0:cl(now-R.last,0,.1);R.last=now;
  layers(R,dt);if(R.runs&&R.runs.length)tick(R,dt);if(c._lift){const k=c._lift/((typeof SC==='number'?SC:1.088)*(c.tall||1));for(let b=0;b<S.info.bones;b++)S.pose[b*12+11]+=k;c._lift=0}
  if(CFG.notice&&!(R.runs&&R.runs.length))notice(R,c,dt);if(CFG.turn&&!c.np)turn(R,c,S,dt);if(CFG.lean)idleLean(R,c,dt)}
 function idleLean(R,c,dt){const k=R.il||(R.il={t:0,next:1+Math.random(),seed:Math.random(),run:null}),mv=c.w?(c.w[1]+c.w[2])/((c.w[0]+c.w[1]+c.w[2])||1):1,free=mv<.05&&!c.talk&&!c.heed&&!/sit|stool|dance|sway|dj|lie|bed|dine|seat|tray|violin|cello/.test(c.clip||'')&&!c.seated;
  if(k.run){if(!free||!k.run.running){if(k.run.running)k.run.stop();k.run=null;k.t=0}return}if(!free||k.seed>.55){k.t=0;return}k.t+=dt;if(k.t<k.next)return;k.next=k.t+1;if(k.t<7||busy(c)||typeof BOXES==='undefined'||!BOXES)return;
  const h=c.h||0,bx=c.x-sin(h)*.42,by=c.y-cos(h)*.42,fx=c.x-sin(h)*.12,fy=c.y-cos(h)*.12,inB=(x,y)=>BOXES.some(b=>b&&x>b[0]&&x<b[2]&&y>b[1]&&y<b[3]);if(inB(bx,by)&&!inB(fx,fy))k.run=play(c,'lean',{seed:k.seed*1.8})}
 // a heading set in one go (placed by the story, turned to whoever talks to them) is turned to over a moment, with the walk at low weight under it as a step
 // on the spot; people/npcstep.js does the same for the pages it poses (c.np), so this is for the school's people
 function turn(R,c,S,dt){const h=c.h||0;let d=wrap(h-(R.hv??h));if(R.hv==null||!R.snap&&abs(d)<.26)R.hv=h;else{const r=cl(abs(d)*6,2.2,7.5)*dt;if(abs(d)<=r){R.hv=h;R.snap=0}else{if(!R.snap)c._mvBl=clock();R.hv=wrap(R.hv+Math.sign(d)*r);R.snap=1}}
  if(R.snap&&!R.tl&&R.has('walk')&&!(c.w&&c.w[1]+c.w[2]>.3)){R.tl=R.clip('walk',{loop:1,in:.12,out:.25});R.tl.max=.45}if(!R.snap&&R.tl){R.stopClip(R.tl);R.tl=null}
  const t=wrap(h-R.hv);if(abs(t)<1e-5)return;const P=S.pose,co=cos(t),si=sin(t),px=S.cx||0;for(let o=0;o<P.length;o+=12){for(let k=0;k<4;k++){const x=P[o+k],y=P[o+4+k];P[o+k]=co*x-si*y;P[o+4+k]=si*x+co*y}P[o+3]+=px-co*px;P[o+7]-=si*px}}
 // somebody standing about whom Eli walks past looks up at him, for a moment, then back (not when they are talking to someone, sitting at work, or already heeding)
 function notice(R,c,dt){const p=MOVES13.player;if(!p||c===p||c.heed||c.still||c.talk||c.gone)return;const n=att.get(c)||{w:0,t:0,cool:Math.random()*3,seed:Math.random()};att.set(c,n);n.t+=dt;n.cool-=dt;
  const dx=p.x-(c.x||0),dy=p.y-(c.y||0),d=hypot(dx,dy),a=abs(wrap(atan2(dx,dy)-(c.h||0))),walk=c.w?(c.w[1]+c.w[2])/((c.w[0]+c.w[1]+c.w[2])||1):0,want=d<3.4&&a<1.9&&walk<.4&&!/sit|desk|dine|lie|bed/.test(c.clip||'');
  if(want&&!n.on&&n.cool<=0&&n.seed<.85){n.on=1;n.till=n.t+1.2+2.4*n.seed;c._mvBl=clock()}if(n.on&&(!want||n.t>n.till)){n.on=0;n.cool=4+6*Math.random()}
  n.w+=((n.on?1:0)-n.w)*ez(n.on?4:2.5,dt);if(n.w>.01)R.look([p.x,p.y,(p.z||0)+1.6*(p.tall||1)],n.w*.9)}
 // ---------------------------------------------------------------------------------------------------------------------------------------------------
 function list(){return Object.keys(MOVES).filter(k=>!/^(headlocked|grappled|wedgied|pushedIn|talkHands|lookAway)$/.test(k)).concat(['sitBar','sitBench','sitBed','sitTable'])}
 function has(who,name){if(!MOVES[name]&&ALIAS[name])name=ALIAS[name][0];const s=MOVES[name],R=rigOf(who);if(!s||!R)return false;const c=s.clip||s.start&&(String(s.start).match(/clip\('(\w+)'/)||[])[1];return c?!!pick(R,c):true}
 function busy(who){const R=rigOf(who);return !!(R&&R.runs&&R.runs.some(m=>m.running&&!m.stopping))}
 function stop(who,now){const R=rigOf(who);if(R&&R.runs)for(const m of R.runs.slice())m.stop(now)}
 // ---- talking bodies: on every dialogue line (cut-scenes and walk-and-talk alike come through Sign13's 'line') the speaker's hands go with the words, a question
 // ends in a small shrug, a "no" in a shake, a snob's line may start with a scoff; those near the speaker listen (heed them) and react: a nod at the end, a glance
 // away, a snob's crossed arms. Speakers are found by name: 'ELI' is MOVES13.eli; others by c.as/c.id/c.name, or People.AS at school, or MOVES13.who(name)
 const SNOB=/tripp|pembroke|bianca|grant|kingsley|lowell|brooks|sterling|coralie|leonardo|conrad|helene|hollis|fitz/i,talkers=new Set;let bound=0,lastLine=0;
 function people(){const L=[];if(typeof chars!=='undefined'&&chars&&chars.length)L.push(...chars);try{const s=typeof active!=='undefined'&&active&&active.scene;if(s)L.push(...(s.npcs||[]),...(s.chars||[]))}catch(e){}return [...new Set(L)].filter(c=>c&&!c.gone&&c!==MOVES13.player&&c.x!==undefined)}
 function who(name){const k=String(name||'').toLowerCase().replace(/^(mrs?\.|miss|coach|father|mr) /,'').replace(/[^a-z0-9_ ]/g,'').trim();if(!k)return null;
  if(k==='eli')return MOVES13.eli?{body:MOVES13.eli,at:MOVES13.player,eli:1,name:k}:null;if(MOVES13.who){const c=MOVES13.who(k);if(c)return {body:c,at:c,name:k}}
  const as=typeof People!=='undefined'&&People.AS&&People.AS[k],p=MOVES13.player,L=people().filter(c=>[c.as,c.id,c.name,c.who,lookName(c)].some(v=>v!=null&&(String(v).toLowerCase()===k||v===as)));
  if(!L.length)return null;const c=p?L.reduce((a,b)=>hypot(a.x-p.x,a.y-p.y)<=hypot(b.x-p.x,b.y-p.y)?a:b):L[0];return {body:c,at:c,name:k}}
 // the look a crowd person was made from (the clubs' pages make people from CROWD[set].info.looks[name] without keeping the name)
 function lookName(c){if(c._mvLook!==undefined)return c._mvLook;let n=null;try{const S=typeof CROWD!=='undefined'&&CROWD[c.model],L=S&&S.info&&S.info.looks;if(L)for(const k in L){const l=L[k];if(l.outfit===c.outfit&&l.face===c.face&&l.hairdo===c.hairdo){n=k.toLowerCase();break}}}catch(e){}return c._mvLook=n}
 function bindTalk(){if(bound||typeof Sign13==='undefined'||!Sign13||!Sign13.on)return;bound=1;Sign13.on('line',(n,l,i,info)=>{try{if(CFG.talk&&!(info&&info.skipped))line(n,l)}catch(e){console.warn('MOVES13 talk',e)}});if(Sign13.on)Sign13.on('dialogue:end',()=>{for(const c of talkers)untalk(c);talkers.clear()})}
 function untalk(c){if(c._mvTalk){c.talk=c._mvTalk0;c._mvTalk=0}if(c._mvHeed){c.heed=c._mvHeed0;c._mvHeed=0}}
 function line(name,l){const text=String(l&&l.text!=null?l.text:l||''),S=who(name),now=clock();lastLine=now;if(!S)return;const n=text.length,secs=min(6.5,.6+.055*n),r=Math.random;
  const crowdOne=c=>c&&c.model!==undefined&&!c.actor,act=typeof ACT==='object',quiet=c=>busy(c)&&!rigOf(c).runs.every(m=>/talkHands|nod|lookAway|crossArms|shrug|scoff|shake/.test(m.name));
  for(const c of talkers)if(c._mvTill<now)untalk(c);
  const B=S.body;if(crowdOne(B)){if(!B._mvTalk){B._mvTalk0=B.talk;B._mvTalk=1}B.talk=true;B._mvTill=now+secs;talkers.add(B);if((!act||B.still)&&!quiet(B))play(B,'talkHands',{secs,keep:1})}
  if(!quiet(B)){const q=/\?["'’”)]*\s*$/.test(text),no=/^(no|nope|never|not)\b/i.test(text),bang=/!/.test(text);
   if(SNOB.test(S.name)&&r()<.45)play(B,'scoff',{keep:1});else if(no)play(B,'shake',{keep:1});
   if(q&&r()<.7)setTimeout(()=>{if(!quiet(B))play(B,'shrug',{keep:1})},secs*600);else if(bang&&!S.eli&&r()<.4)play(B,'nod',{times:1,keep:1})}
  // listeners: within 3.5 m of the speaker, not the speaker; Eli listens by looking (people.js) and now and then nods
  const at=S.at;if(!at)return;const near=people().filter(c=>c!==B&&hypot(c.x-at.x,c.y-at.y)<3.5&&c.model!==undefined);if(!S.eli&&MOVES13.eli)near.push({eli:1});
  for(const c of near){if(c.eli){if(r()<.3)setTimeout(()=>{if(MOVES13.eli&&!busy(MOVES13.eli))play(MOVES13.eli,'nod',{times:1,keep:1})},secs*900);continue}
   if(!c._mvHeed){c._mvHeed0=c.heed;c._mvHeed=1}c.heed=at;c._mvTill=now+secs+1.2;talkers.add(c);if(quiet(c))continue;const x=r(),snob=SNOB.test([c.as,c.id,c.name,lookName(c)].join(' '));
   if(snob&&n>50&&x<.3)play(c,'crossArms',{secs:secs+1.5,keep:1});else if(x<.4)setTimeout(()=>{if(!quiet(c))play(c,'nod',{times:1+(r()<.3),keep:1})},secs*(700+300*r()));else if(x<.52)setTimeout(()=>{if(!quiet(c))play(c,'lookAway',{keep:1})},secs*400*r());else if(snob&&S.eli&&x<.62)play(c,'scoff',{keep:1})}}
 if(typeof window!=='undefined')setTimeout(bindTalk,0);
 return {play,stop,busy,list,has,crowd,MOVES,CFG,player:null,eli:null,who:null,talk:{bind:bindTalk,line,find:who},set clock(f){clock=f},get clock(){return clock}}})();
if(typeof window!=='undefined')window.MOVES13=MOVES13;
if(typeof module!=='undefined')module.exports=MOVES13;
