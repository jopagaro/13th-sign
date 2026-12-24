// ---------- motion-seat (w3m-seating): sitting down, sitting and getting up, for the crowd engine's people (people/npcstep.js) ----------
// A page build puts it in after people/npcstep.js and people/acting.js (where it fills the npcstep.js marker). It plays the clips castkit/seat.py adds to each
// set, in that set's own skeleton: seatdown, seatup (the shoes stay where they stand, the hips go back and down onto the seat, the hands reach back to the
// seat and take the weight, a small shuffle in; up: lean forward, hands to the seat, push, up), cross/uncross (women: the knee lifted over, not through),
// lean/unlean/sitback (men: sitting back, the knees wider). A set without those clips is left exactly as it was.
//   SEAT.sit(n, q, o)    walk (o.pts first, if any) to the point in front of the seat, turn round on the feet (stepped, not pivoted) until the back is to it,
//                        and sit: q is the page's seat {x, y, z, h} (as sitAt takes it). o: clip (the seated loop, default 'sit'), then(n), pace, wait (s), seat
//                        (what n.seated becomes, default q), direct (the last legs walked straight, A's included; 0). Returns false (and does nothing) when the set has no seatdown: the page then does what it did.
//   SEAT.stand(n, o)     from the seat n.seated: up, ending on the point in front of it. o: then(n) (e.g. the page's go(...)), clip (default 'idle'), wait (s, seated first).
//   SEAT.busy(n)         true while one of those runs.
//   Seated idles: someone sitting quietly (clip sit / sitx / sitn / sitback, nobody heeded, not talking, the clip left alone by the page for 6 s) now and then
//   crosses or uncrosses the knees (women) or sits back and forward again (men), every 14-40 s, each on a clock of their own. CFG.idle=false turns it off.
// Nothing else is touched: NPC.step and NPC.pose are wrapped (people/npcstep.js is not edited); while a job runs the person's x, y, z, h, v, clip and idle
// are this file's, before and after it the page's. No seat, chair or mark moves: the person ends exactly on q (sitting) or on the point in front of it.
const SEAT=(()=>{const M=Math,PI=M.PI,cl=(x,a,b)=>x<a?a:x>b?b:x,sst=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)},wrap=a=>a-2*PI*M.floor((a+PI)/(2*PI));
 const CFG={on:true,idle:true,turnCap:2.3,minPause:14,maxPause:40};
 const setOf=c=>typeof CROWD!=='undefined'&&CROWD[c.model]||null,SC_=()=>typeof SC==='number'?SC:1,scl=c=>SC_()*(c.tall||1),
  fl=(x,y,z)=>typeof floorZ==='function'?floorZ(x,y):z;
 // per set: which clips it has, how far back the seat is from where the shoes stand (dy, model units), and how far the hips have come down at each frame
 function info(S){if(S.seatI!==undefined)return S.seatI;const I=S.info;if(!I||!I.clips||!I.clips.seatdown||!I.clips.seatup||!S.ANIM||!I.bind){S.seatI=null;return null}
  const B=I.bones,A=S.ANIM,N=I.bone_names,ix=n=>N.indexOf(n),tl=ix('Thigh.L'),tr=ix('Thigh.R'),at=(f,b)=>{const o=(f*B+b)*12,j=I.bind[b];return [A[o]*j[0]+A[o+1]*j[1]+A[o+2]*j[2]+A[o+3],A[o+4]*j[0]+A[o+5]*j[1]+A[o+6]*j[2]+A[o+7],A[o+8]*j[0]+A[o+9]*j[1]+A[o+10]*j[2]+A[o+11]]},
   hip=f=>{const a=at(f,tl),b=at(f,tr);return [(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2]},seat0=I.clips.sit||I.clips.sitn,hs=seat0?hip(seat0[0]):null;
  const curve=(nm,up)=>{const [s,n]=I.clips[nm],z=[];for(let f=0;f<n;f++)z.push(hip(s+f)[2]);const a=up?z[n-1]:z[0],b=up?z[0]:z[n-1];return z.map(v=>cl((a-v)/((a-b)||1),0,1))};   // 0 standing .. 1 seated
  const dy=nm=>{const [s,n]=I.clips[nm],h=hip(nm==='seatdown'?s+n-1:s);return hs?h[1]-hs[1]:((I.seat||{})[nm]||.2)};
  return S.seatI={down:curve('seatdown',0),up:curve('seatup',1),dyDown:dy('seatdown'),dyUp:dy('seatup'),dur:I.dur,base:I.clips.sit?'sit':I.clips.sitn?'sitn':null,
   cross:!!I.clips.cross,lean:!!I.clips.lean}}
 const me=c=>c.seatS||(c.seatS={job:null,pause:CFG.minPause*.5+M.random()*(CFG.maxPause-CFG.minPause),calm:0,last:null,var:null,seed:M.random()});
 const fwd=h=>[M.sin(h),M.cos(h)];
 // switch the clip with no fade (the poses meet exactly), from frame k of it
 function hard(c,clip,ph=0){c.clip=clip;c.idle=ph;c.mixT=1;const n=typeof NPC==='object'&&NPC.me?NPC.me(c):null;if(n){n.was=clip;n.ip=ph}}
 function busy(c){return !!(c.seatS&&c.seatS.job)}
 function sit(c,q,o={}){if(!CFG.on||!q)return false;const S=setOf(c),K=S&&info(S);if(!K)return false;const s=me(c),f=fwd(q.h),d=K.dyDown*scl(c);
  c.route=null;c.path=null;c.back=undefined;c.seated=null;c.ghost=1;s.var=null;
  s.job={kind:'down',q,A:[q.x+f[0]*d,q.y+f[1]*d],pts:(o.pts||[]).map(p=>p.slice()),ph:'walk',t:0,wait:o.wait||0,pace:o.pace,clip:o.clip||K.base||'sit',then:o.then,seat:o.seat||q,K,direct:o.direct||0};return true}
 function stand(c,o={}){if(!CFG.on)return false;const S=setOf(c),K=S&&info(S),q=c.seated;if(!K||!q)return false;const s=me(c),f=fwd(q.h),d=K.dyUp*scl(c);s.var=null;
  s.job={kind:'up',q,A:[q.x+f[0]*d,q.y+f[1]*d],ph:'wait',wait:o.wait||0,t:0,clip:o.clip||'idle',then:o.then,K,z0:c.z,z1:fl(q.x+f[0]*d,q.y+f[1]*d,0)};
  c.route=null;c.back=undefined;c.ghost=1;return true}
 // up out of the seat now: onto the seatup clip, whose first frame is the seated pose moved forward by dyUp, so the person moves onto the point in front with no jump
 function rise(c,j){c.x=j.A[0];c.y=j.A[1];c.h=j.q.h;j.ph='clip';j.t=0;hard(c,'seatup',0)}
 // ---- one frame of a job (before NPC.step, so the legs and the clip see this frame's speed and heading)
 function run(c,dt){const s=c.seatS,j=s&&s.job;if(!j)return;j.t+=dt;
  // the page took them over (sat them down itself, sent them off, or put them elsewhere): the job is dropped and the page's word stands
  if((j.kind==='down'&&c.seated)||c.route||c.off){s.job=null;return}
  if(j.kind==='down'){
   if(j.ph==='walk'){if(j.wait>0){j.wait-=dt;c.v=0;return}const p=j.pts.length?j.pts[0]:j.A,last=!j.pts.length,ox=c.x,oy=c.y;
    const left=NPC.walkTo(c,p[0],p[1],dt,{pace:j.pace||NPC.pace(c),last,avoid:j.pts.length<j.direct?false:undefined});c.v=M.hypot(c.x-ox,c.y-oy)/M.max(dt,1e-4);c.z+=(fl(c.x,c.y,c.z)-c.z)*M.min(1,dt*16);
    if(!/^(idle|stand)$/.test(c.clip||''))c.clip='idle';
    // (the last o.direct legs go straight in, no avoiding: the seat's own box would send them round behind it)
    if(left<(last?.012:.35)){if(last){j.ph='turn';c.v=0;c.sp=0}else j.pts.shift()}return}   // a corner of the way counts within 35 cm (no circling a point)
   if(j.ph==='turn'){c.v=0;const e=NPC.turn(c,j.q.h,dt,{cap:CFG.turnCap,k:4});c.x+=(j.A[0]-c.x)*M.min(1,dt*8);c.y+=(j.A[1]-c.y)*M.min(1,dt*8);
    if(M.abs(e)<.035){c.h=j.q.h;c.x=j.A[0];c.y=j.A[1];j.ph='clip';j.t=0;j.z0=c.z;c.clip='seatdown';c.idle=0}return}   // into seatdown with the page's own fade (both standing)
   if(j.ph==='clip'){c.v=0;const D=j.K.dur.seatdown,u=cl(j.t/D,0,1),C=j.K.down,k=C[M.min(C.length-1,M.floor(u*(C.length-1)))];c.z=j.z0+((j.q.z||0)-j.z0)*k;
    if(u>=1){Object.assign(c,{x:j.q.x,y:j.q.y,z:j.q.z||0,h:j.q.h,h0:j.q.h,ghost:1,seated:j.seat,v:0,sp:0});hard(c,j.clip,0);s.job=null;s.calm=0;s.last=c.clip;j.then&&j.then(c)}}
   return}
  if(j.kind==='up'&&j.ph==='wait'){c.v=0;j.wait-=dt;if(j.wait<=0)rise(c,j);return}
  if(j.kind==='up'){c.v=0;const D=j.K.dur.seatup,u=cl(j.t/D,0,1),C=j.K.up,k=C[M.min(C.length-1,M.floor(u*(C.length-1)))];c.z=j.z0+(j.z1-j.z0)*(1-k);
   if(u>=1){c.seated=null;c.z=j.z1;c.clip=j.clip;s.job=null;s.last=null;j.then&&j.then(c)}}}
 // after NPC.step: a once-clip of ours plays at its own speed from 0 and holds its last frame (npcstep.js plays only sitdown/standup that way)
 const ONCE={seatdown:1,seatup:1,cross:1,uncross:1,lean:1,unlean:1};
 function after(c){const s=c.seatS;if(!s)return;const j=s.job,v=s.var;
  if(j&&j.ph==='clip'&&ONCE[c.clip]){c.idle=M.min(.999,j.t/j.K.dur[c.clip]);return}
  if(v&&ONCE[c.clip]&&c.clip===v.clip){c.idle=M.min(.999,v.t/v.dur)}}
 // ---- seated idles: knees crossed and uncrossed (women), sitting back and up again (men)
 const NEXT={sit:'cross',sitn:'cross',sitx:'uncross'},HOLD={cross:'sitx',uncross:null,lean:'sitback',unlean:null},MEN={sit:'lean',sitback:'unlean'};
 function idle(c,dt){if(!CFG.idle||c.off||c.hidden)return;const s=me(c),S=setOf(c),K=S&&info(S);if(!K||s.job)return;
  const v=s.var;if(v){if(c.clip!==v.clip){s.var=null;return}v.t+=dt;if(v.t>=v.dur){const to=v.hold;hard(c,to,M.random());s.var=null;s.last=to;s.calm=0}return}
  const quiet=!!(c.seated||c.still)&&!c.heed&&!c.says&&!c.route&&!c.path&&!c.talk;if(c.clip!==s.last){s.last=c.clip;s.calm=0}s.calm=quiet?s.calm+dt:0;
  if(s.calm<M.max(6,s.pause))return;s.pause=CFG.minPause+M.random()*(CFG.maxPause-CFG.minPause);s.calm=0;
  const woman=/^f/.test(c.model||'');let nm=null,hold=null;
  if(woman&&K.cross){nm=NEXT[c.clip];if(nm==='cross')hold='sitx';else if(nm==='uncross')hold=K.base;if(!hold)nm=null}
  else if(!woman&&K.lean){nm=MEN[c.clip];hold=nm==='lean'?'sitback':nm==='unlean'?(K.base||'sit'):null}
  if(!nm||!hold||!S.info.clips[hold])return;hard(c,nm,0);s.var={clip:nm,t:0,dur:K.dur[nm]||1.2,hold};CFG.seen=(CFG.seen||'')+(c.id||'?')+':'+nm+' '}
 // ---- the wraps: every page with the crowd engine calls NPC.step(c,dt) and NPC.pose(c) for each person
 if(typeof NPC==='object'&&NPC&&!NPC.seatWrapped){const st0=NPC.step;NPC.seatWrapped=true;
  NPC.step=function(c,dt,o){let ok=true;try{if(CFG.on){run(c,dt);idle(c,dt)}}catch(e){ok=false;oops(e)}const r=st0.call(this,c,dt,o);if(ok&&CFG.on)try{after(c)}catch(e){oops(e)}return r}}
 let ERR=0;function oops(e){CFG.err=String(e&&e.message||e);if(ERR++<3)console.warn('SEAT',e)}
 const api={CFG,sit,stand,busy,info,hard};
 // for films and checks: every scene's SEAT in window.SEAT13 (Altair One packs two scenes, each in its own scope)
 try{const G=typeof globalThis!=='undefined'?globalThis:null;if(G)(G.SEAT13=G.SEAT13||[]).push(api)}catch(e){}
 return api})();
