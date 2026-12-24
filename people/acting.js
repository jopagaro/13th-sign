// ---------- motion-acting: what people do besides getting from A to B (talking, listening, idling, hands, reaching) ----------
// One small "brain" per person (talk gestures in time with their lines, listeners' nods and glances, breathing, weight shifts, fidgets, a relaxed hand),
// laid on top of whatever clip and locomotion plays, through one adapter per animation system:
//   ACT.crowd(c,S)            the clubs, Beaumont, Elysium, Observatory (people/npcstep.js NPC.pose calls it last): bones turned in the model's own space
//   ACT.stand(p,M,air,o)      the route pages (Virgo, Libra, Leo ...): in place of RIDER.stand(p.model,M,air,o); racekit/rider.js has no bone hook, so the
//                             head takes the nods and glances (o.head), the hands the gestures (o.arms, rider.js's own reach), the root a weight shift
// Everything is additive and small, eased in and out, seeded per person (nobody in step with anybody), and frame-rate independent (it keeps its own
// clock from performance.now, so a page that draws somebody twice a frame, shadow pass and all, moves them once). Nobody is moved: no x, y or heading is written.
// What a page may set on a person (all optional): c.talk/p.talk (speaking now), c.heed/p.look (whom they listen to), c.grip={L:0..1,R:0..1} (holding
// something: the hand closes), c.reach={x,y,z,w,k:'L'|'R'} (a hand to a point, world metres; w 0..1), c.still (no acting at all), c.male (else guessed).
// Notes and films: docs/motion/done-acting.md.
const ACT=(()=>{const M=Math,PI=M.PI,TAU=2*PI,cl=(x,a,b)=>x<a?a:x>b?b:x,ez=(k,dt)=>1-M.exp(-k*dt),sst=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
 const CFG={on:1,gest:1,nod:1,idle:1,hands:1,lead:1,breath:1,sway:1};
 const MEN=/(^|[_\W])(m\d?|eli\w*|alex\w*|charlie\w*|leo|grant|hank|theo|marcus|julian|sebastian|odell|tripp|pembroke|lyle|valet|lucien|darius|nate|benedict|doorman|dj|d_m\d|f_m\d|w_m\d|bouncer|waiter|man|guy|boy)($|[_\W\d])/i;
 const now=()=>performance.now()/1000;
 // a person's own: seed, rates and the little schedulers
 function me(c,name){if(c.act)return c.act;let h=2166136261;for(const ch of String(name||c.model||'')+(c.id||c.name||'')+M.random())h=M.imul(h^ch.charCodeAt(0),16777619);
  let s=h>>>0;const r=()=>{s=M.imul(s^s>>>15,1|s)+0x6D2B79F5>>>0;let t=s;t=M.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const male=c.male!=null?!!c.male:MEN.test(String(name||c.model||''));
  return c.act={r,male,last:-1,t:r()*50,bp:r()*TAU,br:.21+.07*r(),en:(male?.55:.7)+.3*r(),side:r()<.72?'R':'L',sw:[r()*TAU,r()*TAU,.07+.05*r(),.11+.06*r()],
   tk:0,ls:0,mv:0,g:null,gn:.3+r()*.6,nod:null,nn:1.5+r()*3,gl:null,gln:5+r()*8,fd:null,fdn:4+r()*9,hl:0,hc:0,ly:null,
   O:{sp:[0,0,0],ch:[0,0,0],hd:[0,0,0],L:{e:0,o:0,f:0},R:{e:0,o:0,f:0},cl:{L:0,R:0},curl:{L:.42,R:.42}}}}
 // a bump 0 -> 1 -> 0 over u in 0..1 (quick rise, held, slower fall)
 const env=(u,a=.28,b=.5)=>u<=0||u>=1?0:u<a?sst(0,a,u):u<b?1:1-sst(b,1,u);
 // ---- the brain, one frame. x: {talk 0/1, listen 0/1, sit 0/1, move 0..1, clip: the talk clip already plays (gestures halved)}
 function think(a,dt,x){a.t+=dt;const r=a.r,t=a.t,O=a.O;
  a.tk+=((x.talk?1:0)-a.tk)*ez(x.talk?5:2.5,dt);a.ls+=((x.listen?1:0)-a.ls)*ez(3,dt);a.mv+=((x.move||0)-a.mv)*ez(6,dt);
  const still=1-a.mv,M_=a.male?.8:1;
  // breathing: the chest lifts, the shoulders a little; quicker while talking
  const bs=M.sin(t*TAU*(a.br+.06*a.tk)+a.bp)*CFG.breath;
  // a weight shift: two slow waves of their own; a listener shifts a bit more, a speaker leans in
  const ws=(M.sin(t*TAU*a.sw[2]+a.sw[0])*.6+M.sin(t*TAU*a.sw[3]+a.sw[1])*.4)*CFG.sway*still*(x.sit?.35:1);
  O.sp=[.022*a.tk*still,ws*(.018+.012*a.ls),0];
  O.ch=[-.011*bs,-ws*.011,0];O.cl.L=O.cl.R=.012*bs;
  O.hd=[0,ws*.012,0];
  // ---- talking: strokes in time with the line, one after another, a beat of the head on each
  for(const k of 'LR'){O[k].e=0;O[k].o=0;O[k].f=0}
  if(a.tk>.04&&CFG.gest&&still>.2){
   if(!a.g||t>=a.gn){const u=r(),one=u<.62,shape=u<.34?'beat':u<.62?'present':u<.8&&!a.male?'open':u<.9?'open':'small';
    const dur=shape==='beat'?.42+.18*r():shape==='small'?.5+.3*r():.8+.5*r(),amp=(shape==='small'?.35:shape==='beat'?.6:.85)*(.75+.35*r())*a.en*M_;
    const k=one?(r()<.75?a.side:a.side==='R'?'L':'R'):'B';a.g={t0:t,dur,amp,k,shape,o:shape==='open'?.7:shape==='present'?.35:.1,f:shape==='beat'&&!a.male?1:shape==='open'?.6:.25};
    a.gn=t+dur*(shape==='beat'?.7:.9)+(r()<.25?.9+r()*1.4:.12+r()*.45)}           // now and then a pause between strokes
   const g=a.g,u=(t-g.t0)/g.dur,e=env(u,g.shape==='beat'?.22:.3,g.shape==='beat'?.38:.55)*g.amp*a.tk*(x.clip?.8:1);
   for(const k of 'LR')if(g.k==='B'||g.k===k){O[k].e=e;O[k].o=g.o;O[k].f=g.f*e}
   const bump=u>0&&u<.5?M.sin(u/.5*PI):0;O.hd[0]+=.055*bump*g.amp*a.tk;O.hd[1]+=(g.k==='L'?-1:1)*.035*e;O.ch[2]+=(g.k==='L'?1:g.k==='R'?-1:0)*.05*e;O.sp[0]+=.012*e}
  // ---- listening: nods (sometimes two), a tilt of the head, now and then a glance away and back
  if(a.ls>.04&&CFG.nod&&!a.nod&&t>=a.nn){a.nod={t0:t,dur:.55+.25*r(),amp:(.07+.07*r())*(a.male?.8:1),two:r()<.3};a.nn=t+2.2+r()*4.2}
  if(a.nod){const u=(t-a.nod.t0)/a.nod.dur,n=a.nod.two?M.max(env(u*1.9,.35,.45),env(u*1.9-.9,.35,.45)):env(u,.35,.45);O.hd[0]+=n*a.nod.amp*M.max(a.ls,.3);if(u>=1)a.nod=null}
  O.hd[1]+=a.ls*(a.male?.02:.045)*M.sin(t*.13+a.bp);
  // ---- idle (and listening, less often): glances, a hand that moves, a bigger shift
  if(CFG.idle&&still>.5&&a.tk<.3){
   if(!a.gl&&t>=a.gln){a.gl={t0:t,dur:.9+r()*1.3,y:(r()<.5?-1:1)*(.18+.3*r())*(a.ls>.5?.6:1),p:.04+.08*r()};a.gln=t+(a.ls>.5?9:5)+r()*9}
   if(!a.fd&&t>=a.fdn){const u=r();a.fd={t0:t,dur:1.2+r()*1.4,kind:u<.45?'hand':u<.75?'shift':'roll',k:r()<.5?'L':'R'};a.fdn=t+6+r()*10}}
  if(a.gl){const u=(t-a.gl.t0)/a.gl.dur,e=env(u,.25,.7);O.hd[2]+=a.gl.y*e;O.hd[0]+=a.gl.p*e;O.ch[2]+=a.gl.y*.15*e;if(u>=1)a.gl=null}
  if(a.fd){const u=(t-a.fd.t0)/a.fd.dur,e=env(u,.3,.6);if(a.fd.kind==='hand'){O[a.fd.k].e=M.max(O[a.fd.k].e,.22*e*M_);O[a.fd.k].o=.05}else if(a.fd.kind==='shift')O.sp[1]+=.03*e*(a.fd.k==='L'?-1:1);else{O.hd[1]+=.07*e*(a.fd.k==='L'?-1:1);O.cl[a.fd.k]+=.05*e}if(u>=1)a.fd=null}
  // ---- hands: relaxed curl at rest, more on the gesture's way in, closed on what they hold
  for(const k of 'LR'){const g=x.grip&&x.grip[k]||0;O.curl[k]=cl(.42+.06*M.sin(t*.37+a.bp+(k==='L'?1:0))-.22*O[k].e+.6*g,0,1.1)}
  return O}
 // ---------------------------------------------------------------------------------------------------------------------------------------------
 // ---- crowd adapter (pose matrices 3x4 per bone, model faces -y, z up, the right side at -x): S.pose after NPC.pose
 function rig(S){if(S.act!==undefined)return S.act;const I=S.info,N=I.bone_names,par=I.parents,B=N.length,ix=n=>N.indexOf(n);
  if(!N||!I.bind||ix('Chest')<0){S.act=null;return null}
  const kids=b=>{const o=[];if(b<0)return o;for(let j=0;j<B;j++){let p=j;while(p>=0&&p!==b)p=par[p];if(p===b)o.push(j)}return o},K={};
  for(const n of ['Spine','Chest','Neck','Head'])K[n]=[ix(n),kids(ix(n))];
  for(const s of ['L','R']){for(const n of ['Clavicle','UpperArm','Forearm','Hand'])K[n+s]=[ix(n+'.'+s),kids(ix(n+'.'+s))];
   K['fing'+s]=['Index','Middle','Ring','Little'].map(n=>ix(n+'.'+s)).filter(b=>b>=0);K['thumb'+s]=ix('Thumb.'+s)}
  return S.act=K}
 const at=(P,j,b)=>{const o=b*12;return [P[o]*j[0]+P[o+1]*j[1]+P[o+2]*j[2]+P[o+3],P[o+4]*j[0]+P[o+5]*j[1]+P[o+6]*j[2]+P[o+7],P[o+8]*j[0]+P[o+9]*j[1]+P[o+10]*j[2]+P[o+11]]};
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  nrm=a=>{const l=M.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l]},sc=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],ad=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
 // turn bones about a point (model space) by an angle about a unit axis
 const R9=new Float64Array(9),T12=new Float64Array(12);
 function spin(P,bones,pv,ax,an){if(!(M.abs(an)>1e-5))return;const c=M.cos(an),s=M.sin(an),C=1-c,[x,y,z]=ax,R=R9;R[0]=c+x*x*C;R[1]=x*y*C-z*s;R[2]=x*z*C+y*s;R[3]=y*x*C+z*s;R[4]=c+y*y*C;R[5]=y*z*C-x*s;R[6]=z*x*C-y*s;R[7]=z*y*C+x*s;R[8]=c+z*z*C;
  for(const b of bones){const o=b*12;for(let i=0;i<12;i++)T12[i]=P[o+i];const t0=T12[3]-pv[0],t1=T12[7]-pv[1],t2=T12[11]-pv[2];
   for(let r=0;r<3;r++){for(let k=0;k<3;k++)P[o+r*4+k]=R[r*3]*T12[k]+R[r*3+1]*T12[4+k]+R[r*3+2]*T12[8+k];P[o+r*4+3]=R[r*3]*t0+R[r*3+1]*t1+R[r*3+2]*t2+pv[r]}}}
 // swing bone chain about its joint so that direction v goes toward d by an angle
 function swing(P,K,bd,v,d,an){if(!(M.abs(an)>1e-5)||K[0]<0)return;const ax=crs(v,d),l=M.hypot(ax[0],ax[1],ax[2]);if(l<1e-6)return;spin(P,K[1],at(P,bd[K[0]],K[0]),sc(ax,1/l),an)}
 const X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
 let ERR=0;const oops=e=>{if(ERR++<3)console.warn('ACT',e)};
 function crowd(c,S){try{crowd_(c,S)}catch(e){oops(e)}}
 function crowd_(c,S){if(!CFG.on||c.still||!S||!S.pose)return;const K=rig(S);if(!K)return;const a=me(c),T=now();let dt=a.last<0?0:cl(T-a.last,0,.1);a.last=T;
  const v=M.max(0,c.v||0),sit=/sit|stool/.test(c.clip||''),talk=c.talk!=null?!!c.talk:/talk/.test(c.clip||''),listen=!talk&&!!c.heed;
  if(dt>0)think(a,dt,{talk,listen,sit,move:cl(v/.5,0,1)+(c.path||c.route?.0:0),clip:/talk/.test(c.clip||''),grip:c.grip});
  const O=a.O,P=S.pose,bd=S.info.bind,F=[0,-1,0];   // forward is -y
  // pitch forward is a turn about +x here (a point above the joint goes to -y); roll to the right about -y; yaw to the right about +z by minus
  const tor=(k,[p,r,y])=>{const b=K[k][0];if(b<0)return;const pv=at(P,bd[b],b);if(p)spin(P,K[k][1],pv,X,p);if(r)spin(P,K[k][1],pv,Y,-r);if(y)spin(P,K[k][1],pv,Z,-y)};
  tor('Spine',O.sp);tor('Chest',O.ch);
  // the look's lead: npcstep turns chest, neck and head together toward c.heed; here the head gets there first and the chest follows late
  if(CFG.lead&&c.np){const e=c.np.lk||0;if(a.ly===null)a.ly=[e,e];a.ly[0]+=(e-a.ly[0])*ez(11,dt);a.ly[1]+=(e-a.ly[1])*ez(2.2,dt);
   const dc=.2*(a.ly[1]-e),dh=.5*(a.ly[0]-e);if(K.Chest[0]>=0){const pv=at(P,bd[K.Chest[0]],K.Chest[0]);spin(P,K.Chest[1],pv,Z,-dc)}if(K.Head[0]>=0){const pv=at(P,bd[K.Head[0]],K.Head[0]);spin(P,K.Head[1],pv,Z,dc-dh)}}
  tor('Neck',[O.hd[0]*.4,O.hd[1]*.4,O.hd[2]*.4]);tor('Head',[O.hd[0]*.6,O.hd[1]*.6,O.hd[2]*.6]);
  for(const k of 'LR'){const out_=k==='R'?[-1,0,0]:[1,0,0],g=O[k];
   // a shrug: the clavicle's outer end up
   const cK=K['Clavicle'+k],uK=K['UpperArm'+k],fK=K['Forearm'+k],hK=K['Hand'+k];if(uK[0]<0||fK[0]<0||hK[0]<0)continue;
   if(cK[0]>=0&&O.cl[k]){const C=at(P,bd[cK[0]],cK[0]),U=at(P,bd[uK[0]],uK[0]);swing(P,cK,bd,sub(U,C),Z,O.cl[k])}
   if(g.e>.002){
    const U=at(P,bd[uK[0]],uK[0]),E=at(P,bd[fK[0]],fK[0]),up=nrm(sub(E,U));
    // the upper arm forward (and a little out); then the elbow bends, the forearm coming up and forward; the wrist opens (palm up) on a flick
    swing(P,uK,bd,up,nrm(ad(F,sc(out_,.35+g.o*.6))),g.e*(sit?.22:.42));
    const U2=at(P,bd[uK[0]],uK[0]),E2=at(P,bd[fK[0]],fK[0]),W2=at(P,bd[hK[0]],hK[0]),ua=nrm(sub(E2,U2)),fa=nrm(sub(W2,E2));
    let hg=crs(ua,fa);if(M.hypot(...hg)<.15)hg=crs(ua,F);hg=nrm(hg);spin(P,fK[1],E2,hg,g.e*(sit?.75:.95));
    if(g.o>.3){const W3=at(P,bd[hK[0]],hK[0]),fa2=nrm(sub(W3,E2));spin(P,fK[1],E2,fa2,(k==='R'?-1:1)*g.o*g.e*.5)}     // the forearm turns the palm up and out for an open hand
    if(g.f>.01){const W3=at(P,bd[hK[0]],hK[0]),Ix=K['fing'+k][0];if(Ix>=0){const fd=nrm(sub(at(P,bd[Ix],Ix),W3));swing(P,hK,bd,fd,Z,-.25*g.f)}}}
   // fingers: a relaxed curl (each one a little more than the last toward the little finger), the thumb in a little
   if(CFG.hands&&K['fing'+k].length===4){const W=at(P,bd[hK[0]],hK[0]),fs=K['fing'+k],I0=at(P,bd[fs[0]],fs[0]),L0=at(P,bd[fs[3]],fs[3]),mid=sc(ad(I0,L0),.5),fd=nrm(sub(mid,W)),kn=nrm(sub(L0,I0));
    let pn=nrm(crs(kn,fd));const th=K['thumb'+k];if(th>=0){const Tp=sub(at(P,bd[th],th),mid),tp=sub(Tp,sc(fd,dot(Tp,fd)));if(dot(tp,pn)<0)pn=sc(pn,-1)}
    const cu=O.curl[k],E=at(P,bd[fK[0]],fK[0]),fa=nrm(sub(W,E)),hb=bd[hK[0]];fs.forEach((b,i)=>{const d=nrm(sub(at(P,bd[b],b),W)),j=bd[b],o=b*12,v0=[j[0]-hb[0],j[1]-hb[1],j[2]-hb[2]],ax=nrm([0,1,2].map(r=>P[o+r*4]*v0[0]+P[o+r*4+1]*v0[1]+P[o+r*4+2]*v0[2])),now_=M.acos(cl(dot(ax,fa),-1,1)),want=cu*(1.2+.17*i);if(want>now_+.01)swing(P,[b,[b]],bd,d,pn,want-now_)});   // to a curl, not by one: a clip that already curls its fingers (sitting) is not clenched
    if(th>=0){const tp=at(P,bd[th],th),td=nrm(sub(tp,W));swing(P,[th,[th]],bd,td,pn,cu*.3)}}}}
 // ---------------------------------------------------------------------------------------------------------------------------------------------
 // ---- route adapter (racekit/rider.js RIDER.stand: the model faces +y, z up, its right at +x). Only the head, the hands' reach and the root are open to it
 let ROUTE_W=null;
 function stand(p,Mx,air,o){if(typeof RIDER==='undefined')return false;let r;try{r=stand_(p,Mx,air,o)}catch(e){oops(e);return RIDER.stand(p.model,Mx,air,o)}return r}
 function stand_(p,Mx,air,o){if(!CFG.on||p.still)return RIDER.stand(p.model,Mx,air,o);const a=me(p,p.model),T=now();let dt=a.last<0?0:cl(T-a.last,0,.1);a.last=T;
  const Wd=typeof W!=='undefined'?W:{},w=p.w||{},sit=!!p.sitting||(w.sit||0)>.5,talk=!!p.talk,listen=!talk&&!!(Wd.talking&&p.look)&&!p.hide;
  if(dt>0)think(a,dt,{talk,listen,sit,move:cl((p.v||0)/.4,0,1)+(p.ride||p.once&&!sit?1:0),clip:(w.talk||0)>.4,grip:p.grip});
  const O=a.O,hd=o.head||[0,0];o={...o,head:[hd[0]+O.hd[2],hd[1]+O.hd[0]]};
  // the hands: rider.js reaches the wrist to a point in the model's own frame; a gesture is the wrist carried forward, up and out from where the clip has it
  // a reach: p.reach={x,y,z} (world) or {s,x,z} (a route's road metres, z above the ground there), to: 1 reach / 0 let go (eased here), k: 'L'|'R' (else the nearer hand)
  const rc=p.reach;if(rc){rc.w=rc.w??0;rc.age=(rc.age||0)+dt;if(rc.age>(rc.max||3.5))rc.to=0;if(rc.to!=null)rc.w+=(rc.to-rc.w)*ez(rc.to?5:4,dt);if(rc.to===0&&rc.w<.01){p.reach=null}
   if(rc.s!=null&&typeof posOf==='function'){const g=posOf({s:rc.s,x:rc.x});rc.P=[g[0],g[1],g[2]+(rc.z??.9)]}else rc.P=[rc.x,rc.y,rc.z]}
  const gL=O.L.e,gR=O.R.e;
  // hands planted on what they sit on, behind the hips (p.plant={to:1|0, k:'B'|'L'|'R', back, down, out}): sitting on a car's hood, a wall, a bench
  // motion-hood: or fix(k, wrist, shoulder) -> where that wrist goes (the model's frame; null: where the clip has it), for clips that plant the hands themselves
  const pl=p.plant;if(pl){pl.w=pl.w??0;pl.w+=((pl.to??1)-pl.w)*ez(3,dt);if(pl.to===0&&pl.w<.01)p.plant=null}
  if(!o.arms&&(gL>.003||gR>.003||rc&&rc.w>.003||pl&&pl.w>.003)){const inv=rc&&rc.w>.003?invRT(Mx):null;
   const rk=rc&&rc.w>.003&&inv?(rc.k||(xf(inv,rc.P)[0]>0?'R':'L')):null,act=k=>O[k].e>.003||pl&&pl.w>.003&&(pl.k==null||pl.k==='B'||pl.k===k)||rk===k;o.arms={w:1,pole:k=>act(k)?[k==='R'?.22:-.22,-.3,-1]:null,T:(S,Wr,k)=>{if(rk===k){const q=xf(inv,rc.P);return [Wr[0]+(q[0]-Wr[0])*rc.w,Wr[1]+(q[1]-Wr[1])*rc.w,Wr[2]+(q[2]-Wr[2])*rc.w]}
    const g=O[k],s=k==='R'?1:-1;let B=Wr;
    if(pl&&pl.w>.003&&(pl.k==null||pl.k==='B'||pl.k===k)){const T_=pl.fix?pl.fix(k,Wr,S)||Wr:[S[0]+s*(pl.out??.12),S[1]-(pl.back??.12),S[2]-(pl.down??.56)],u=sst(0,1,pl.w)*(1-cl(g.e*2.5,0,1));B=[Wr[0]+(T_[0]-Wr[0])*u,Wr[1]+(T_[1]-Wr[1])*u,Wr[2]+(T_[2]-Wr[2])*u]}
    const e=g.e;if(e<.003)return B;return [B[0]+s*(.015+.08*g.o)*e,B[1]+(sit?.15:.22)*e,B[2]+(sit?.18:.28)*e]}}}
  // the weight shift and the speaker's lean: the whole body about the feet, by a degree or so
  let R=Mx;if(typeof mm==='function'&&typeof rx==='function'&&!p.ride){const lp=-O.sp[0]*.5,rl=O.sp[1]*.55;if(M.abs(lp)+M.abs(rl)>1e-5)R=mm(Mx,mm(rx(lp),ry(rl)))}
  return RIDER.stand(p.model,R,air,o)}
 // inverse of a rigid 4x4 (column-major) and a point through it
 function invRT(m){return [m[0],m[4],m[8],0,m[1],m[5],m[9],0,m[2],m[6],m[10],0,-(m[0]*m[12]+m[1]*m[13]+m[2]*m[14]),-(m[4]*m[12]+m[5]*m[13]+m[6]*m[14]),-(m[8]*m[12]+m[9]*m[13]+m[10]*m[14]),1]}
 const xf=(m,[x,y,z])=>[m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]];
 return {CFG,me,think,crowd,stand,MEN}})();
