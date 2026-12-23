// ---------- motion-npc-clubs: how everyone who is not Eli steps, turns, breathes and looks ----------
// One file for the pages that draw the new cast with the crowd engine (../opening/people/crowd/crowd.js). A page build puts it in at its npcstep.js marker (slash-star-hash npcstep.js star-slash),
// right after the crowd engine marker; it uses the page's SC and CROWD (and works without CROWD for a page that only has the old hero, given o.info).
//   NPC.step(c,dt[,o])   in place of the page's animate(): weights of idle, walk and jog, the walk's phase, clip fades, clip rates, where the head turns
//   NPC.pose(c)          in place of setPoseW(c): the clips blended as rotations, then chest, neck and head turned to c.heed
//   NPC.walkTo(n,x,y,dt,o), NPC.turn(n,h,dt,o), NPC.face(n,q,dt,o), NPC.pace(n[,k])   moving people about without crabbing, pivoting or sliding
// What it fixes is in docs/motion/done-npc-clubs.md (and docs/motion/audit-core.md 1-3, 9, 10, audit-npc.md 4, 5, 8, 10, 12, 13, 15). How another page takes it up is there too.
const NPC=(()=>{const M=Math,PI=M.PI,TAU=2*PI,wrap=a=>a-TAU*M.floor((a+PI)/TAU),cl=(x,a,b)=>x<a?a:x>b?b:x,ez=(k,dt)=>1-M.exp(-k*dt),sst=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
 // clips played once (they hold their last frame until somebody changes the clip) and clips kept in time by the page (dances: the page sets c.idle from the beat)
 const CFG={ex:.7,settle:0,gate:1,tw:.3,tr:.55},ONCE=/^(sitdown|standup)$/,SC_=()=>typeof SC==='number'?SC:1,setOf=c=>typeof CROWD!=='undefined'&&CROWD[c.model]||null;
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
  return S.npq={Q,P,B,acc:new Float64Array(B*4),pacc:new Float64Array(B*3),W:0,chest:ix('Chest'),neck:ix('Neck'),head:ix('Head'),kc:kids(ix('Chest')),kn:kids(ix('Neck')),kh:kids(ix('Head'))}}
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
 function pose(c){const S=setOf(c);if(!S)return;const q=c.actor?null:prep(S);if(!q){setPoseW(c);return}const n=me(c),s=c.w[0]+c.w[1]+c.w[2]||1,m0=c.mixT??1,m=m0*m0*(3-2*m0),w0=c.w[0]/s,calm=c.calm||0;
  add(S,q,c.clip,c.idle,w0*m*(1-calm));if(calm)add(S,q,'stand',n.t/4+n.seed,w0*m*calm);if(m<1)add(S,q,c.clip0,c.idle0,w0*(1-m));
  const wk=c.walkClip&&S.info.clips[c.walkClip]?c.walkClip:'walk';add(S,q,wk,c.ph,c.w[1]/s);add(S,q,'run',c.ph,c.w[2]/s);out(S,q);
  if(c.build&&typeof buildW==='function')buildW(S,c.build);look(S,q,n)}
 // ---- moving people: turn at a capped, eased rate; walk along the heading; slow into a turn; brake to the point
 function turn(n,to,dt,o={}){const m=me(n),e=wrap(to-n.h),cap=o.cap||2.4,want=cl(e*(o.k||4.5),-cap,cap);m.tv+=(want-m.tv)*ez(o.acc||8,dt);let d=m.tv*dt;if(d*e>0&&M.abs(d)>M.abs(e)){d=e;m.tv=0}n.h+=d;return wrap(to-n.h)}
 // n.sp is the speed it has. o: pace (m/s), last (brake into this point, default true), brake (m/s²), cap (turn rate). Returns the distance left
 function walkTo(n,x,y,dt,o={}){const dx=x-n.x,dy=y-n.y,d=M.hypot(dx,dy);n.sp=n.sp||0;if(d<1e-4){n.sp=0;return 0}const ht=M.atan2(dx,dy),br=o.brake||1.4;
  const e=turn(n,ht,dt,{cap:o.cap||(n.sp>.35?3.2:2.4)}),k=M.cos(M.min(M.abs(e),PI/2));let vt=(o.pace||pace(n))*k*k;if(o.last!==false)vt=M.min(vt,M.sqrt(2*br*M.max(0,d-.004)));
  n.sp=M.max(0,n.sp+cl(vt-n.sp,-br*1.8*dt,1.5*dt));const st=M.min(d,n.sp*dt),u=d<.3?(.3-d)/.3:0;let fx=M.sin(n.h)*(1-u)+dx/d*u,fy=M.cos(n.h)*(1-u)+dy/d*u;const fl=M.hypot(fx,fy)||1;
  n.x+=fx/fl*st;n.y+=fy/fl*st;return d-st}
 // someone in a talk: c.heed is whom they look at; the body turns only when the head would go past dead (radians), and then by steps
 function face(c,q,dt,o={}){if(!q||q===c)return;c.heed=q;const ht=M.atan2(q.x-c.x,q.y-c.y),e=wrap(ht-c.h),dz=o.dead??.42;if(M.abs(e)>dz)turn(c,ht-M.sign(e)*dz*.4,dt,{cap:o.cap||1.9,k:3.2});else me(c).tv*=1-ez(6,dt)}
 // the dance tempo: of 2, 4 or 8 beats, the loop length nearest the clip's own, leaning to the slower choice (a clip played fast looks frantic: at drum and bass tempo people dance half-time) and more so for a slow clip (sway)
 function beats(bpm,dur,slow){let best=4,bc=1e9;for(const k of [2,4,8]){const r=k*60/bpm/dur,c=M.abs(M.log(r))+(r<1?.25+(slow?.35:0):0);if(c<bc){bc=c;best=k}}return best}
 return {step,pose,turn,walkTo,face,pace,beats,me,wrap,CFG}})();
