// ---------- motion-npc-clubs: how everyone who is not Eli steps, turns, breathes and looks ----------
// One file for the pages that draw the new cast with the crowd engine (../opening/people/crowd/crowd.js). A page build puts it in at its npcstep.js marker (slash-star-hash npcstep.js star-slash),
// right after the crowd engine marker; it uses the page's SC and CROWD (and works without CROWD for a page that only has the old hero, given o.info).
//   NPC.step(c,dt[,o])   in place of the page's animate(): weights of idle, walk and jog, the walk's phase, clip fades, clip rates, where the head turns
//   NPC.pose(c)          in place of setPoseW(c): the clips blended as rotations, then chest, neck and head turned to c.heed
//   NPC.walkTo(n,x,y,dt,o), NPC.turn(n,h,dt,o), NPC.face(n,q,dt,o), NPC.pace(n[,k])   moving people about without crabbing, pivoting or sliding
// What it fixes is in docs/motion/done-npc-clubs.md (and docs/motion/audit-core.md 1-3, 9, 10, audit-npc.md 4, 5, 8, 10, 12, 13, 15). How another page takes it up is there too.
const NPC=(()=>{const M=Math,PI=M.PI,TAU=2*PI,wrap=a=>a-TAU*M.floor((a+PI)/TAU),cl=(x,a,b)=>x<a?a:x>b?b:x,ez=(k,dt)=>1-M.exp(-k*dt),sst=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
 // clips played once (they hold their last frame until somebody changes the clip) and clips kept in time by the page (dances: the page sets c.idle from the beat)
 const CFG={ex:.7,settle:0,gate:1,tw:.3,tr:.55},ONCE=/^(sitdown|standup|jab|cross|hook|kick|block|hit|jump|checktime|fall|getup|hithead|hitgut|shove|pickup|reach|kneel|kneelup)$/,SC_=()=>typeof SC==='number'?SC:1,setOf=c=>typeof CROWD!=='undefined'&&CROWD[c.model]||null;
 // each person's own: a rate for the idle and talk clips, a walking pace about their clip's own, a seed for small head drift
 const me=c=>c.np||(c.np={rate:.9+.2*M.random(),pace:.95+.12*M.random(),seed:M.random()*99,t:0,lk:0,lp:0,om:0,tv:0,hp:c.h||0,was:undefined,ip:c.idle||0});
 // metres a stride cycle covers and how long it lasts as recorded, for the walk (or c.walkClip, e.g. traywalk) and the jog
 function gait(c,I){const t=SC_()*(c.tall||1),wk=c.walkClip&&I.dist[c.walkClip]?c.walkClip:'walk',Lw=I.dist[wk]*t,Tw=I.dur[wk],Lr=I.dist.run*t,Tr=I.dur.run;return {wk,Lw,Tw,Lr,Tr,vw:Lw/Tw,vr:Lr/Tr}}
 // the pace someone walks at: their walk clip's own speed (0.87 to 1.06 m/s for the new cast) times their own factor (.95 to 1.07), times k
 function pace(c,k=1,I){const S=setOf(c);I=I||S&&S.info;return I?gait(c,I).vw*me(c).pace*k:k}
 // ---- the step: what the legs, the clip and the head do this frame. c.v is the speed the body really moves at (m/s)
 function step(c,dt,o={}){const n=me(c),S=setOf(c),I=o.info||S&&S.info;if(!I||!c.w)return;const G=gait(c,I),dur=k=>I.dur[k]||(S?4:2.5);n.t+=dt;
  // a new clip fades in over the old one, also when the page writes c.clip itself; a looped clip then starts at a phase of the person's own (a one-shot from 0)
  if(c.clip!==n.was){if(n.was!==undefined&&!(c.mixT===0&&c.clip0===n.was)){c.clip0=n.was;c.idle0=n.ip;c.mixT=0;if(c.idle===n.ip)c.idle=ONCE.test(c.clip)?0:M.random()}n.was=c.clip}
  if((c.mixT??1)<1){c.mixT=M.min(1,c.mixT+dt/.4);c.idle0+=dt/dur(c.clip0);if(ONCE.test(c.clip0))c.idle0=M.min(c.idle0,.999)}
  c.idle+=dt/dur(c.clip)*(ONCE.test(c.clip)?1:n.rate);if(ONCE.test(c.clip))c.idle=M.min(c.idle,.999);n.ip=c.idle;
  // turning on the spot: measured from the heading, so any page's turn counts; a jump (someone put somewhere) does not
  let dh=wrap((c.h||0)-n.hp);n.hp=c.h||0;if(M.abs(dh)>1.2)dh=0;n.om+=(dh/M.max(dt,1e-4)-n.om)*ez(14,dt);
  const v=M.max(0,c.v||0),wr=sst(1.5,2.1,v),a=v>=G.vw?1:(v/G.vw)**CFG.ex,turnW=v<.5?cl((M.abs(n.om)-.35)/1.6,0,CFG.tw)*(1-v/.5):0,sh=M.max(turnW,c.shuffle||0),loco=M.max(a,sh);
  const s0=c.w[0]+c.w[1]+c.w[2]||1,aw0=(c.w[1]+c.w[2])/s0;
  // setting off from standing: the walk comes in where the feet pass each other, so neither is dragged apart
  if(aw0<.03&&loco>.03){const f=c.ph-M.floor(c.ph);c.ph=M.floor(c.ph)+(f<.5?.22:.72)}
  // the weights change most while the feet pass each other (phase .25 and .75) and least while both are down (0 and .5), so a planted foot is not pulled about
  const g=M.sin(TAU*c.ph)**2,T=[1-loco,loco*(1-wr),loco*wr],e=ez(loco>aw0?7:CFG.gate?5*(.3+.7*g):5,dt);for(let i=0;i<3;i++)c.w[i]+=(T[i]-c.w[i])*e;
  // the phase: moved by the distance covered only, over the stride the blended legs really take (a shorter step at low speed, not a quicker one)
  const s=c.w[0]+c.w[1]+c.w[2]||1,aw=(c.w[1]+c.w[2])/s,L=(c.w[1]*G.Lw+c.w[2]*G.Lr)/((c.w[1]+c.w[2])||1);
  if(v>.005)c.ph+=v*dt/(M.max(aw,.2)*L);
  else if(sh>.02)c.ph+=dt*M.min(1.05,.12+M.abs(n.om)*CFG.tr)*(turnW>=(c.shuffle||0)?1:(c.shuffleRate||1));   // steps on the spot
  else if(aw>.02&&CFG.settle){const f=c.ph*2-M.floor(c.ph*2),go=(f<=.5?.5-f:1.5-f)/2;if(go>.005)c.ph+=M.min(dt/G.Tw*.7,go)}   // stopped: the last step closes, to the feet passing, while the walk fades
  // where the head goes: toward c.heed (a person, or a point {x,y,z,pt:1}), chest a little, neck and head the rest; a small drift of their own while nobody is heeded
  let yaw=0,pit=0;const q=c.heed;
  if(q&&q!==c){const dx=q.x-c.x,dy=q.y-c.y,d=M.hypot(dx,dy)||1,e2=wrap(M.atan2(dx,dy)-(c.h||0)),eye=k=>(k.z||0)+(/sit|stool/.test(k.clip||'')?1.12:1.56)*(k.tall||1);yaw=cl(e2,-1.15,1.15)*(M.abs(e2)>2.3?.5:1);pit=cl(M.atan2((q.pt?q.z:eye(q))-eye(c),d),-.32,.28)}
  else if(!c.w||aw<.3)yaw=.13*M.sin(n.t*.21+n.seed)*M.sin(n.t*.083+n.seed*2.3);
  // characters (24 Dec): somebody standing about whom Eli passes looks up at him for a moment, then away (most people, now and then; not dancers, not anyone heeding)
  {const pl=typeof player!=='undefined'&&!(typeof MOVES13==='object'&&MOVES13.CFG.notice&&MOVES13.player)?player:null;n.nt=(n.nt||0)-dt;if(!q&&pl&&pl!==c&&pl.x!==undefined&&!c.still&&!/dance|sway|dj/.test(c.clip||'')){const dx=pl.x-c.x,dy=pl.y-c.y,d=M.hypot(dx,dy),e2=wrap(M.atan2(dx,dy)-(c.h||0)),ok=d<3.2&&M.abs(e2)<1.8&&aw<.4&&M.abs((pl.z||0)-(c.z||0))<.8;
   if(ok&&!n.nw&&n.nt<=0&&n.seed%1<.8){n.nw=1;n.bl=n.t;n.nt=1.1+2.2*((n.seed*3.3)%1)}else if(n.nw&&(!ok||n.nt<=0)){n.nw=0;n.nt=5+7*M.random()}
   if(n.nw){const sit=/sit|stool/.test(c.clip||'');yaw=cl(e2,-1.1,1.1);pit=cl(M.atan2((pl.z||0)+1.58*(pl.tall||1)-((c.z||0)+(sit?1.12:1.56)*(c.tall||1)),d),-.3,.25)}}else n.nw=0}
  n.lk+=(yaw-n.lk)*ez(q?5:2,dt);n.lp+=(pit-n.lp)*ez(q?5:2,dt)}
 // ---- the pose: rotations blended as quaternions and the joints put down the chain from the root (not 3x4 matrices summed, which shorten a limb in a blend), then the head turned
 // (the bones come parent first: every set's parents[b] < b)
 function prep(S){if(S.npq!==undefined)return S.npq;const I=S.info,B=I.bones,bd=I.bind;if(!bd||!S.ANIM){S.npq=null;return null}const F=S.ANIM.length/(B*12)|0,A=S.ANIM,Q=new Float32Array(F*B*4),P=new Float32Array(F*B*3);
  for(let f=0;f<F;f++)for(let b=0;b<B;b++){const o=(f*B+b)*12,m0=A[o],m1=A[o+1],m2=A[o+2],m4=A[o+4],m5=A[o+5],m6=A[o+6],m8=A[o+8],m9=A[o+9],m10=A[o+10],tr=m0+m5+m10;let x,y,z,w;
   if(tr>0){const s=M.sqrt(tr+1)*2;w=.25*s;x=(m9-m6)/s;y=(m2-m8)/s;z=(m4-m1)/s}else if(m0>m5&&m0>m10){const s=M.sqrt(1+m0-m5-m10)*2;w=(m9-m6)/s;x=.25*s;y=(m1+m4)/s;z=(m2+m8)/s}
   else if(m5>m10){const s=M.sqrt(1+m5-m0-m10)*2;w=(m2-m8)/s;x=(m1+m4)/s;y=.25*s;z=(m6+m9)/s}else{const s=M.sqrt(1+m10-m0-m5)*2;w=(m4-m1)/s;x=(m2+m8)/s;y=(m6+m9)/s;z=.25*s}
   // the joint's place: for the root where it is; for every other bone how far it lies from where its parent's own turn puts it (nothing, unless the clip stretches), so the chain keeps its lengths
   const k=(f*B+b)*4,j=bd[b],p=(f*B+b)*3,pa=I.parents[b],r=pa<0?null:(f*B+pa)*12;Q[k]=x;Q[k+1]=y;Q[k+2]=z;Q[k+3]=w;
   for(let i=0;i<3;i++){const a=o+i*4;P[p+i]=A[a]*j[0]+A[a+1]*j[1]+A[a+2]*j[2]+A[a+3]-(r===null?0:A[r+i*4]*j[0]+A[r+i*4+1]*j[1]+A[r+i*4+2]*j[2]+A[r+i*4+3])}}
  const N=I.bone_names,par=I.parents,ix=n=>N.indexOf(n),kids=b=>{const o=[];if(b<0)return o;for(let j=0;j<B;j++){let p=j;while(p>=0&&p!==b)p=par[p];if(p===b)o.push(j)}return o};
  // motion-people: the legs for the foot lock, and how low each ankle gets in the walk and the idle (its height on the floor)
  const leg=['L','R'].map(k=>['Thigh.','Shin.','Foot.','Toe.'].map(n=>ix(n+k))),ank=leg.map(([,,f])=>{if(f<0)return 0;let lo=9;for(const nm of ['walk','idle']){const c=I.clips[nm];if(!c)continue;for(let fr=c[0];fr<c[0]+c[1];fr++){const o=(fr*B+f)*12,j=bd[f];lo=M.min(lo,A[o+8]*j[0]+A[o+9]*j[1]+A[o+10]*j[2]+A[o+11])}}return lo});
  return S.npq={Q,P,B,acc:new Float64Array(B*4),pacc:new Float64Array(B*3),W:0,chest:ix('Chest'),neck:ix('Neck'),head:ix('Head'),kc:kids(ix('Chest')),kn:kids(ix('Neck')),kh:kids(ix('Head')),sp:ix('Spine'),ksp:kids(ix('Spine')),arm:['L','R'].map(k=>[ix('UpperArm.'+k),ix('Hand.'+k),kids(ix('UpperArm.'+k))]),
   leg:leg.every(l=>l.every(b=>b>=0))?leg:null,lk:leg.map(l=>[kids(l[0]),kids(l[1])]),ank}}
 function put(q,fr,w){if(!(w>1e-5))return;const {Q,P,B,acc,pacc}=q,o=fr*B;q.W+=w;for(let b=0;b<B;b++){const k=(o+b)*4,a=b*4;let x=Q[k],y=Q[k+1],z=Q[k+2],u=Q[k+3];
   if(acc[a]*x+acc[a+1]*y+acc[a+2]*z+acc[a+3]*u<0){x=-x;y=-y;z=-z;u=-u}acc[a]+=w*x;acc[a+1]+=w*y;acc[a+2]+=w*z;acc[a+3]+=w*u;const p=(o+b)*3,c3=b*3;pacc[c3]+=w*P[p];pacc[c3+1]+=w*P[p+1];pacc[c3+2]+=w*P[p+2]}}
 function add(S,q,name,ph,wt){if(!(wt>1e-5))return;const [s,N]=S.info.clips[name]||S.info.clips.idle,f=(ph%1+1)%1*N,i=M.floor(f)%N,j=(i+1)%N,t=f-M.floor(f);put(q,s+i,wt*(1-t));put(q,s+j,wt*t)}
 function out(S,q){const {B,acc,pacc}=q,P=S.pose,bd=S.info.bind,W=q.W||1;for(let b=0;b<B;b++){const a=b*4;let x=acc[a],y=acc[a+1],z=acc[a+2],w=acc[a+3];const l=M.hypot(x,y,z,w)||1;x/=l;y/=l;z/=l;w/=l;
   const m0=1-2*(y*y+z*z),m1=2*(x*y-w*z),m2=2*(x*z+w*y),m4=2*(x*y+w*z),m5=1-2*(x*x+z*z),m6=2*(y*z-w*x),m8=2*(x*z-w*y),m9=2*(y*z+w*x),m10=1-2*(x*x+y*y),j=bd[b],o=b*12,pa=S.info.parents[b],r=pa*12;
   let px=pacc[b*3]/W,py=pacc[b*3+1]/W,pz=pacc[b*3+2]/W;if(pa>=0){px+=P[r]*j[0]+P[r+1]*j[1]+P[r+2]*j[2]+P[r+3];py+=P[r+4]*j[0]+P[r+5]*j[1]+P[r+6]*j[2]+P[r+7];pz+=P[r+8]*j[0]+P[r+9]*j[1]+P[r+10]*j[2]+P[r+11]}
   P[o]=m0;P[o+1]=m1;P[o+2]=m2;P[o+3]=px-(m0*j[0]+m1*j[1]+m2*j[2]);P[o+4]=m4;P[o+5]=m5;P[o+6]=m6;P[o+7]=py-(m4*j[0]+m5*j[1]+m6*j[2]);P[o+8]=m8;P[o+9]=m9;P[o+10]=m10;P[o+11]=pz-(m8*j[0]+m9*j[1]+m10*j[2])}
  acc.fill(0);pacc.fill(0);q.W=0}
 // turn bones about a joint (pv, in the model's own space: it faces -y, z is up) by an angle about a unit axis
 function spin(P,bones,pv,ax,an){if(M.abs(an)<1e-4)return;const c=M.cos(an),s=M.sin(an),C=1-c,[x,y,z]=ax,R=[c+x*x*C,x*y*C-z*s,x*z*C+y*s,y*x*C+z*s,c+y*y*C,y*z*C-x*s,z*x*C-y*s,z*y*C+x*s,c+z*z*C];
  for(const b of bones){const o=b*12,m=P.slice(o,o+12),t=[m[3]-pv[0],m[7]-pv[1],m[11]-pv[2]];for(let r=0;r<3;r++){for(let k=0;k<3;k++)P[o+r*4+k]=R[r*3]*m[k]+R[r*3+1]*m[4+k]+R[r*3+2]*m[8+k];P[o+r*4+3]=R[r*3]*t[0]+R[r*3+1]*t[1]+R[r*3+2]*t[2]+pv[r]}}}
 const at=(P,j,b)=>{const o=b*12;return [P[o]*j[0]+P[o+1]*j[1]+P[o+2]*j[2]+P[o+3],P[o+4]*j[0]+P[o+5]*j[1]+P[o+6]*j[2]+P[o+7],P[o+8]*j[0]+P[o+9]*j[1]+P[o+10]*j[2]+P[o+11]]};
 // chest .2, neck .3, head .5 of the turn; neck .4 and head .6 of the nod (a turn of the head to its right is a turn about +z by minus the angle: the model faces -y)
 function look(S,q,n){const e=n.lk,p=n.lp;if(M.abs(e)<.003&&M.abs(p)<.003)return;const P=S.pose,bd=S.info.bind,Z=[0,0,1];let done=0;
  for(const [b,ks,ky,kp] of [[q.chest,q.kc,.2,0],[q.neck,q.kn,.3,.4],[q.head,q.kh,.5,.6]]){if(b<0)continue;const pv=at(P,bd[b],b);spin(P,ks,pv,Z,-e*ky);done+=e*ky;if(kp)spin(P,ks,pv,[M.cos(-done),M.sin(-done),0],-p*kp)}}
 // ---- motion-people: the foot lock. A shoe that is down in the clip (its ankle within 3 cm of the floor) stays where it came down in the room while it is down:
 // the leg reaches it with a two-bone turn (thigh about the hip, shin about the knee) and the foot keeps the clip's own turn. It lets go when the clip lifts it,
 // a shoe more than 10 cm from where the clip has it is drawn along after the body (a slow shuffle or a turn on the spot: it slides then, as before, but
 // never jumps); past 40 cm (somebody put somewhere) it lets go. The correction fades out in the air. Not for anyone sitting or dancing.
 // Once a frame (keyed on the person's clock), so a page posing someone twice in a frame (shadows, the head for a camera) gets the same pose.
 const LK={up:.03,far:.14,drop:.4,fade:22};
 function sub3(a,b){return [a[0]-b[0],a[1]-b[1],a[2]-b[2]]}function crs(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}function nrm(a){const l=M.hypot(a[0],a[1],a[2]);return l>1e-9?[a[0]/l,a[1]/l,a[2]/l]:null}
 function reachLeg(S,q,i,T){const P=S.pose,bd=S.info.bind,[th,sh,ft,to]=q.leg[i],[kt,ks]=q.lk[i],H=at(P,bd[th],th),K=at(P,bd[sh],sh),A0=at(P,bd[ft],ft),J0=at(P,bd[to],to),Rf=[...P.slice(ft*12,ft*12+12)],Rt=[...P.slice(to*12,to*12+12)];
  const u=sub3(H,K),v=sub3(A0,K),l1=M.hypot(...u),l2=M.hypot(...v),d=cl(M.hypot(...sub3(T,H)),M.abs(l1-l2)+.002,(l1+l2)*.998),th0=M.acos(cl((u[0]*v[0]+u[1]*v[1]+u[2]*v[2])/(l1*l2),-1,1)),th1=M.acos(cl((l1*l1+l2*l2-d*d)/(2*l1*l2),-1,1));
  const cv=crs(u,v),sv=M.hypot(...cv)/(l1*l2),cn=nrm(cv)||[-1,0,0],wv=cn[0]<0?sst(.04,.2,sv):0,n=nrm([cn[0]*wv-(1-wv),cn[1]*wv,cn[2]*wv])||[-1,0,0];spin(P,ks,K,n,th1-th0);   /* a straight leg has no bend plane of its own: the knee goes forward (the model faces -y) */
  const A1=at(P,bd[ft],ft),a=nrm(sub3(A1,H)),b=nrm(sub3(T,H));if(a&&b){const x=crs(a,b),sn=M.hypot(...x),cs=a[0]*b[0]+a[1]*b[1]+a[2]*b[2];if(sn>1e-7)spin(P,kt,H,[x[0]/sn,x[1]/sn,x[2]/sn],M.atan2(sn,cs))}
  // the foot and toe keep the clip's turn, moved with the ankle
  const A2=at(P,bd[ft],ft),dA=sub3(A2,A0),put_=(b,R,J)=>{const o=b*12,j=bd[b];for(let r=0;r<3;r++){for(let k=0;k<3;k++)P[o+r*4+k]=R[r*4+k];P[o+r*4+3]=J[r]-(R[r*4]*j[0]+R[r*4+1]*j[1]+R[r*4+2]*j[2])}};
  put_(ft,Rf,A2);put_(to,Rt,[J0[0]+dA[0],J0[1]+dA[1],J0[2]+dA[2]])}
 // ---- motion-people: each person's own way of walking, on top of the cast's one shared walk (the men's and the women's walk are the same recording):
 // how far the arms swing (0.8-1.25 of the clip), arms a little out from the body for the men, and a lean of their own, a little more forward the faster they go.
 // Only while walking (by the walk's weight); standing, sitting and dancing keep the clip and acting.js's layer.
 function style(c,S,q,n){if(!q.arm||q.sp<0)return;const s=c.w[0]+c.w[1]+c.w[2]||1,aw=(c.w[1]+c.w[2])/s;if(aw<.02)return;const P=S.pose,bd=S.info.bind,man=!/^f/.test(c.model||'');
  const y=n.sty||(n.sty={arm:.8+.45*((n.seed*7.31)%1),lean:(((n.seed*3.17)%1)-.4)*.04,out:man?.03+.05*((n.seed*5.13)%1):.01*((n.seed*5.13)%1)}),v=M.max(0,c.v||0);
  spin(P,q.ksp,at(P,bd[q.sp],q.sp),[1,0,0],(y.lean+.02*M.min(1,v/1.6))*aw);
  for(const [i,[ua,hd,ks]] of q.arm.entries()){if(ua<0||hd<0)continue;const Sh=at(P,bd[ua],ua),W=at(P,bd[hd],hd),f=M.atan2(-(W[1]-Sh[1]),Sh[2]-W[2]);spin(P,ks,Sh,[1,0,0],-(y.arm-1)*f*aw);spin(P,ks,Sh,[0,1,0],(i?1:-1)*y.out*aw)}}
 function lockFeet(c,S,q,n){if(!q.leg)return;const off=c.noLock||c.seated||/sit|stool|dine|lie|bed|dance|sway/.test(c.clip||'')||(c.z||0)>.05&&c.onStairs;const L=n.fl||(n.fl=[{lk:null,o:[0,0]},{lk:null,o:[0,0]}]);
  const P=S.pose,bd=S.info.bind,sc=SC_()*(c.tall||1),a=PI-(c.h||0),ca=M.cos(a),sa=M.sin(a),fresh=n.flT!==n.t,dt=fresh?M.min(.1,n.t-(n.flT??n.t)):0;if(fresh)n.flT=n.t;
  const toW=p=>[c.x+sc*(ca*(p[0]-S.cx)-sa*p[1]),c.y+sc*(sa*(p[0]-S.cx)+ca*p[1])],toM=w=>{const dx=(w[0]-c.x)/sc,dy=(w[1]-c.y)/sc;return [ca*dx+sa*dy+S.cx,-sa*dx+ca*dy]};
  for(const i of [0,1]){const f=L[i],ft=q.leg[i][2],A=at(P,bd[ft],ft);
   if(fresh){const down=!off&&A[2]-q.ank[i]<LK.up;if(!down)f.lk=null;else if(!f.lk)f.lk=toW([A[0]+f.o[0],A[1]+f.o[1]]);
    if(f.lk){const m=toM(f.lk);let o=[m[0]-A[0],m[1]-A[1]];const l=M.hypot(o[0],o[1])*sc;if(l>LK.drop)f.lk=null;else{if(l>LK.far){o=[o[0]*LK.far/l,o[1]*LK.far/l];f.lk=toW([A[0]+o[0],A[1]+o[1]])}f.o=o}}
    if(!f.lk){const k=1-ez(LK.fade,dt);f.o=[f.o[0]*k,f.o[1]*k]}}
   if(M.hypot(f.o[0],f.o[1])>1e-4)reachLeg(S,q,i,[A[0]+f.o[0],A[1]+f.o[1],A[2]])}}
 function turnW(c,S,n){const t=wrap((c.h||0)-(n.hv??(c.h||0)));if(M.abs(t)<1e-5)return;const P=S.pose,co=M.cos(t),si=M.sin(t),px=S.cx||0;   // characters: drawn at c.h, turned as far as n.hv
  for(let o=0;o<P.length;o+=12){for(let k=0;k<4;k++){const x=P[o+k],y=P[o+4+k];P[o+k]=co*x-si*y;P[o+4+k]=si*x+co*y}P[o+3]+=px-co*px;P[o+7]-=si*px}}
 function pose(c){const S=setOf(c);if(!S)return;const q=c.actor?null:prep(S);if(!q){setPoseW(c);return}const n=me(c),s=c.w[0]+c.w[1]+c.w[2]||1,m0=c.mixT??1,m=m0*m0*(3-2*m0),w0=c.w[0]/s,calm=c.calm||0;
  // characters (24 Dec): a heading set in one go (a story placement, a turn to whoever talks to them, an arrival) is turned to over a moment with a step on
  // the spot (the walk at low weight while the body comes round); a heading that changes as they walk is their own. turnW() turns the drawn body after
  const dtT=M.min(.1,M.max(0,n.t-(n.tl??n.t)));n.tl=n.t;{const d=wrap((c.h||0)-(n.hv??(c.h||0)));if(n.hv==null||!n.snap&&M.abs(d)<.26)n.hv=c.h||0;else{const r=cl(M.abs(d)*6,2.2,7.5)*dtT;if(M.abs(d)<=r){n.hv=c.h||0;n.snap=0}else{if(!n.snap)n.bl=n.t;n.hv=wrap(n.hv+M.sign(d)*r);n.snap=1}}
  if(n.bl!=null){const u=(n.t-n.bl)/.19;if(u>=1||u<0){n.bl=null;if(c.blink!=null&&!c._mvBl)delete c.blink}else c.blink=M.min(1,M.sin(u*PI)*1.5)}   // a blink as the head comes round
   const tw=n.snap?cl(M.abs(wrap((c.h||0)-n.hv))*.9,.25,.6)*(1-(c.w[1]+c.w[2])/s):0;n.tw=(n.tw||0)+(tw-(n.tw||0))*ez(10,dtT||.016);if(n.tw>.01){n.tp=(n.tp||0)+dtT*1.5;add(S,q,c.walkClip&&S.info.clips[c.walkClip]?c.walkClip:'walk',n.tp,n.tw*(w0||1))}}
  add(S,q,c.clip,c.idle,w0*m*(1-calm));if(calm)add(S,q,'stand',n.t/4+n.seed,w0*m*calm);if(m<1)add(S,q,c.clip0,c.idle0,w0*(1-m));
  const wk=c.walkClip&&S.info.clips[c.walkClip]?c.walkClip:'walk';add(S,q,wk,c.ph,c.w[1]/s);add(S,q,'run',c.ph,c.w[2]/s);
  if(c.lay)for(const l of c.lay){const w=M.min(.995,l.w||0),k=S.info.clips[l.clip];if(w>0&&k){const ph=l.t/(S.info.dur[l.clip]||4);add(S,q,l.clip,l.loop?ph:M.min(ph,(k[1]-1.001)/k[1]),q.W*w/(1-w))}}   // characters: clips over everything (systems/moves13.js)
  out(S,q);lockFeet(c,S,q,n);style(c,S,q,n);   /* motion-people: the foot lock, then each person's own walk */
  if(c.build&&typeof buildW==='function')buildW(S,c.build);look(S,q,n);if(typeof ACT==='object')ACT.crowd(c,S);if(typeof MOVES13==='object')MOVES13.crowd(c,S);turnW(c,S,n)}   // motion-acting: gestures, nods, breathing, hands on top (people/acting.js)
 // ---- moving people: turn at a capped, eased rate; walk along the heading; slow into a turn; brake to the point
 function turn(n,to,dt,o={}){const m=me(n),e=wrap(to-n.h),cap=o.cap||2.4,want=cl(e*(o.k||4.5),-cap,cap);m.tv+=(want-m.tv)*ez(o.acc||8,dt);let d=m.tv*dt;if(d*e>0&&M.abs(d)>M.abs(e)){d=e;m.tv=0}n.h+=d;return wrap(to-n.h)}
 // n.sp is the speed it has. o: pace (m/s), last (brake into this point, default true), brake (m/s²), cap (turn rate). Returns the distance left
 // motion-people (w3): keeping clear of everyone else while walking. Looks 2.4 m round; for each person (and Eli) works out, from both velocities, how close
 // they would pass and when; if that is under 0.62 m it bends the way round to the side the other is not on (more the nearer and sooner), and it slows,
 // or waits, for someone who is moving across or toward the way (Eli always goes first; of two walkers the one with the lower seed gives way).
 // Fades out over the last 0.8 m of a walk, so everyone still arrives on their own mark (no place is changed). o.avoid===false turns it off.
 const AV={look:2.4,need:.62,tmax:2.2};
 // motion-people: furniture helpers. hitT: where a segment first enters a box (-1 if it does not). plan: the shortest way from a person to a point round the
 // boxes between them (BOXES as the page has them, the real box grown by up to 0.3 m), over the boxes' corners; [] when the straight way is clear, null when none is found.
 function hitT(ax,ay,bx,by,b){let t0=0,t1=1;const dx=bx-ax,dy=by-ay;for(const [p,dp,lo,hi] of [[ax,dx,b[0],b[2]],[ay,dy,b[1],b[3]]]){if(M.abs(dp)<1e-9){if(p<=lo||p>=hi)return -1}else{let u=(lo-p)/dp,v=(hi-p)/dp;if(u>v)[u,v]=[v,u];t0=M.max(t0,u);t1=M.min(t1,v);if(t0>=t1)return -1}}return t0}
 function plan(n,tx,ty){const dB=(x,y,r)=>M.hypot(M.max(r[0]-x,0,x-r[2]),M.max(r[1]-y,0,y-r[3])),x0=M.min(n.x,tx)-3,x1=M.max(n.x,tx)+3,y0=M.min(n.y,ty)-3,y1=M.max(n.y,ty)+3,L=[];
  for(const b of BOXES){const r=[b[0]+.2,b[1]+.2,b[2]-.2,b[3]-.2];if(r[2]<x0||r[0]>x1||r[3]<y0||r[1]>y1)continue;const g=M.min(.3,dB(tx,ty,r)-.08,dB(n.x,n.y,r)-.02);if(g>0)L.push([r[0]-g,r[1]-g,r[2]+g,r[3]+g])}
  const see=(ax,ay,bx,by)=>L.every(b=>hitT(ax,ay,bx,by,b)<0);if(see(n.x,n.y,tx,ty))return [[],L];
  const V=[[n.x,n.y],[tx,ty]],g=.18;for(const b of L)for(const c of [[b[0]-g,b[1]-g],[b[2]+g,b[1]-g],[b[2]+g,b[3]+g],[b[0]-g,b[3]+g]])if(!L.some(q=>c[0]>q[0]&&c[0]<q[2]&&c[1]>q[1]&&c[1]<q[3]))V.push(c);
  const D=V.map(()=>1e9),F=V.map(()=>-1),done=V.map(()=>0);D[0]=0;
  for(;;){let u=-1;for(let i=0;i<V.length;i++)if(!done[i]&&D[i]<1e9&&(u<0||D[i]<D[u]))u=i;if(u<0||u===1)break;done[u]=1;
   for(let v=0;v<V.length;v++){if(done[v])continue;const l=D[u]+M.hypot(V[v][0]-V[u][0],V[v][1]-V[u][1]);if(l<D[v]&&see(V[u][0],V[u][1],V[v][0],V[v][1])){D[v]=l;F[v]=u}}}
  if(F[1]<0)return [null,L];const P=[];for(let v=1;v>0;v=F[v])P.unshift(V[v]);return [P,L]}
 function avoid(n,ht,d,o,dt){const L=typeof chars!=='undefined'?chars:null,m=me(n);if(!L||o.avoid===false){m.av=0;return [0,1]}const sp=M.max(n.sp||0,.45),
   fade=o.last===false?1:sst(.35,.8,d),pl=typeof player!=='undefined'?player:null,Q=[];
  for(const q of L){if(q===n||q.off||q.hidden||q.x===undefined)continue;const dx=q.x-n.x,dy=q.y-n.y,dd=M.hypot(dx,dy);if(dd>AV.look||dd<1e-4||M.abs((q.z||0)-(n.z||0))>.8)continue;
   let qx=0,qy=0;if(q===pl){qx=q.vx||0;qy=q.vy||0}else{const s=q.sp??q.v??0;qx=M.sin(q.h||0)*s;qy=M.cos(q.h||0)*s}const sit=!!(q.seated||/sit|stool|dine/.test(q.clip||''));
   Q.push({dx,dy,dd,qx,qy,qs:M.hypot(qx,qy),need:AV.need+(sit?.12:0),q})}
  // motion-people: and the furniture (the page's BOXES, grown for Eli by 0.2 m: here the real box grown by 0.3, a body and a little air), so guests and waiters go
  // round tables and between them, not through. Boxes they stand in, or whose inside holds the point they walk to (a chair, a place at the bar), are left out.
  const BX=[];if(typeof BOXES!=='undefined'&&BOXES.length&&(n.z||0)<1.2){const lk=AV.look+.5,dB=(x,y,r)=>M.hypot(M.max(r[0]-x,0,x-r[2]),M.max(r[1]-y,0,y-r[3]));for(const b of BOXES){const r=[b[0]+.2,b[1]+.2,b[2]-.2,b[3]-.2];
   if(n.x<r[0]-lk||n.x>r[2]+lk||n.y<r[1]-lk||n.y>r[3]+lk)continue;const g=M.min(.26,dB(o.tx,o.ty,r)-.08,dB(n.x,n.y,r)-.02);if(g<=0)continue;   // the air shrinks for a chair or a place right at the table
   BX.push([r[0]-g,r[1]-g,r[2]+g,r[3]+g])}}
  if((!Q.length&&!BX.length)||fade<=0){m.av=(m.av||0)*(1-ez(5,dt));return [m.av*fade,1]}
  // a box across the straight way to the point: aim past its nearer corner (keeping last frame's corner while it is about as short), then the sampling below
  // furniture across the straight way to the point: a short way round it, planned once for this point over the nearby boxes' corners (a table with chairs
  // round it is one block), then followed corner by corner, cutting to the furthest corner in sight; planned again if they are pushed out of sight of it
  m.clk=(m.clk||0)+dt;let ad=0;if(BX.length&&BX.some(b=>hitT(n.x,n.y,o.tx,o.ty,b)>=0)){const key=o.tx.toFixed(2)+','+o.ty.toFixed(2),see=(ax,ay,bx,by,L)=>L.every(b=>hitT(ax,ay,bx,by,b)<0);
   if(m.pk!==key||!m.path||(m.path.length&&!see(n.x,n.y,m.path[0][0],m.path[0][1],m.pb)&&m.clk-(m.pt||0)>.3)){m.pk=key;m.pt=m.clk;[m.path,m.pb]=plan(n,o.tx,o.ty)}
   const P=m.path;if(P&&P.length){while(P.length>1&&(M.hypot(P[0][0]-n.x,P[0][1]-n.y)<.3||see(n.x,n.y,P[1][0],P[1][1],m.pb)))P.shift();ad=wrap(M.atan2(P[0][0]-n.x,P[0][1]-n.y)-ht)}}
  else m.path=null;  // try headings either side of the way to the point; keep the one that passes everybody by the most, turning least and keeping last frame's choice
  const WA=typeof inA==='function'&&!o.noWalls&&inA(n.x,n.y)&&inA(o.tx,o.ty),
   offF=(hh,v)=>{const sx=M.sin(hh),sy=M.cos(hh);let w=0;for(const u of [.15,.35,.6,.9]){const X=n.x+sx*v*u,Y=n.y+sy*v*u;if(!inA(X,Y))w+=1;if(!inA(X+sy*.22,Y-sx*.22))w+=.4;if(!inA(X-sy*.22,Y+sx*.22))w+=.4}return w},WA0=WA?offF(ht+ad,sp):0;
  // patience: held up (slowed under half pace) for 2.5-4.5 s with no way round, they stop giving way and go on slowly (nobody waits for ever behind someone standing in a passage)
  m.held=(m.af??1)<.5?(m.held||0)+dt:M.max(0,(m.held||0)-2*dt);const pat=1-sst(2.5,4.5,m.held);
  const T=M.min(AV.tmax,d/sp+.4),pen=(a,f)=>{const hh=ht+a,vx=M.sin(hh)*sp*f,vy=M.cos(hh)*sp*f;let p=0;for(const b of Q){const ux=vx-b.qx,uy=vy-b.qy,uu=ux*ux+uy*uy;const tc=uu>1e-4?cl((b.dx*ux+b.dy*uy)/uu,0,T):0,miss=M.hypot(b.dx-ux*tc,b.dy-uy*tc);if(miss<b.need)p+=(b.need-miss)*(1-.5*tc/AV.tmax)*pat}
   if(BX.length){const H=M.min(T,(d-.05)/M.max(sp*f,.05)),D=sp*f*H;for(const b of BX){let w=0;for(let i=1;i<=6;i++){const u=i/6,X=n.x+vx*H*u,Y=n.y+vy*H*u,e=M.min(X-b[0],b[2]-X,Y-b[1],b[3]-Y);if(e>0)w=M.max(w,(.15+M.min(e,.4))*(1.6-.8*u))}p+=w*(D>.3?1:D/.3)}}
   if(WA)p+=M.max(0,offF(hh,sp*f)-WA0)*2;   // motion-people: and not off the floor (through a wall) where the way itself is on it
   return p};
  // a heading either side of the way to the point, and a speed (on, slower, waiting): the one that passes everybody by the most, turning and slowing least, nearest last frame's
  let best=0,bf=1,bc=1e9;const a0=m.av||0,f0=m.af??1;for(let k=-8;k<=8;k++)for(const f of [1,.55,.12]){const a=ad+k*.15,p=pen(a,f),c=p*12+M.abs(a-ad)*.5+M.abs(a-a0)*.35+(1-f)*.9+M.abs(f-f0)*.3;if(c<bc){bc=c;best=a;bf=f}}
  m.av=a0+(best-a0)*ez(7,dt);m.af=f0+(bf-f0)*ez(6,dt);const slow=m.af;
  return [m.av*fade,1-(1-slow)*fade]}
 function walkTo(n,x,y,dt,o={}){const dx=x-n.x,dy=y-n.y,d=M.hypot(dx,dy);n.sp=n.sp||0;if(d<1e-4){n.sp=0;return 0}const ht=M.atan2(dx,dy),br=o.brake||1.4;o.tx=x;o.ty=y;const [av,sl]=avoid(n,ht,d,o,dt);   // motion-people: av, sl
  const e=turn(n,ht+av,dt,{cap:o.cap||(n.sp>.35?3.2:2.4)}),k=M.cos(M.min(M.abs(e),PI/2));let vt=(o.pace||pace(n))*k*k*sl;if(o.last!==false)vt=M.min(vt,M.sqrt(2*br*M.max(0,d-.004)));
  n.sp=M.max(0,n.sp+cl(vt-n.sp,-br*1.8*dt,1.5*dt));const st=M.min(d,n.sp*dt),u=d<.3?(.3-d)/.3:0;let fx=M.sin(n.h)*(1-u)+dx/d*u,fy=M.cos(n.h)*(1-u)+dy/d*u;const fl=M.hypot(fx,fy)||1;
  n.x+=fx/fl*st;n.y+=fy/fl*st;
  // motion-people: a point on the way (not the end, o.last===false) that someone else is standing on counts as reached once they are within 0.7 m of it,
  // so they go on to the next point round them instead of circling a doorway or a corner someone is in
  // (and one they have been within a metre of for 3 s without getting onto it: someone is in the way of it)
  if(o.last===false&&o.avoid!==false){const m=me(n),k=x.toFixed(2)+','+y.toFixed(2);if(m.wk!==k){m.wk=k;m.wn=0}if(d<1)m.wn+=dt;if(m.wn>3)return 0;
   if(d<.75&&typeof chars!=='undefined')for(const q of chars)if(q!==n&&!q.off&&!q.hidden&&q.x!==undefined&&M.abs((q.z||0)-(n.z||0))<.8&&M.hypot(q.x-x,q.y-y)<AV.need)return 0}
  return d-st}
 // someone in a talk: c.heed is whom they look at; the body turns only when the head would go past dead (radians), and then by steps
 function face(c,q,dt,o={}){if(!q||q===c)return;c.heed=q;const ht=M.atan2(q.x-c.x,q.y-c.y),e=wrap(ht-c.h),dz=o.dead??.42;if(M.abs(e)>dz)turn(c,ht-M.sign(e)*dz*.4,dt,{cap:o.cap||1.9,k:3.2});else me(c).tv*=1-ez(6,dt)}
 // the dance tempo: of 2, 4 or 8 beats, the loop length nearest the clip's own, leaning to the slower choice (a clip played fast looks frantic: at drum and bass tempo people dance half-time) and more so for a slow clip (sway)
 function beats(bpm,dur,slow){let best=4,bc=1e9;for(const k of [2,4,8]){const r=k*60/bpm/dur,c=M.abs(M.log(r))+(r<1?.25+(slow?.35:0):0);if(c<bc){bc=c;best=k}}return best}
 return {step,pose,turn,walkTo,face,pace,beats,me,wrap,CFG}})();
