// motion.js: how the men move. One file, no libraries, no sound. See README.md for the few calls a scene needs.
//   const LIB=Motion.load(info,buffer), BODY=Motion.body(skeleton), a=Motion.actor(LIB,BODY,{seed:3});
//   each frame: a.update(dt,x,y,z,h); a.matrices(S.pose);   then draw as before (S.pose feeds the shader's B[126])
// The caller moves the person; this module looks at how far he went and makes the body do that: gait, stride, footprints, lean, head.
const Motion=(()=>{
const NB=42,QN=168,PN=QN+3,{sin,cos,PI,max,min,hypot,floor,sqrt,atan2,abs,exp,sign}=Math;
const PEL=0,S1=1,S2=2,S3=3,NECK=4,HEAD=5,ARM=[6,20],LEG=[34,38];                     // first bone of each limb: clavicle, upper arm, forearm, hand, 10 finger bones; thigh, shin, foot, toes
const clamp=(v,a,b)=>v<a?a:v>b?b:v,ease=(k,dt)=>1-exp(-k*dt),sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},wrap=a=>a-2*PI*floor(a/(2*PI)+.5);
// ---- quaternions x y z w, in flat arrays
const qmul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
const qrot=(q,v)=>{const [x,y,z,w]=q,[a,b,c]=v,tx=2*(y*c-z*b),ty=2*(z*a-x*c),tz=2*(x*b-y*a);return [a+w*tx+y*tz-z*ty,b+w*ty+z*tx-x*tz,c+w*tz+x*ty-y*tx]};
const qax=(x,y,z,a)=>{const s=sin(a/2);return [x*s,y*s,z*s,cos(a/2)]},qinv=q=>[-q[0],-q[1],-q[2],q[3]];
const qget=(Q,i)=>[Q[i*4],Q[i*4+1],Q[i*4+2],Q[i*4+3]],qset=(Q,i,q)=>{const l=1/hypot(q[0],q[1],q[2],q[3]);Q[i*4]=q[0]*l;Q[i*4+1]=q[1]*l;Q[i*4+2]=q[2]*l;Q[i*4+3]=q[3]*l};
const swing=(a,b)=>{const c=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2],w=sqrt((a[0]*a[0]+a[1]*a[1]+a[2]*a[2])*(b[0]*b[0]+b[1]*b[1]+b[2]*b[2]))+d,l=hypot(...c,w)||1;return [c[0]/l,c[1]/l,c[2]/l,w/l]};
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],len=a=>hypot(a[0],a[1],a[2]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],pget=(P,i)=>[P[i*3],P[i*3+1],P[i*3+2]],pset=(P,i,p)=>{P[i*3]=p[0];P[i*3+1]=p[1];P[i*3+2]=p[2]};
// ---- clips
function load(info,buf){const raw=new Int16Array(buf),C=info.clips;
 // writes the pose of a clip at time t (seconds) into out: 42 local quaternions, then the offset of the hips
 function sample(name,t,out){const c=C[name];let f=t*c.fps,i,j;if(c.loop){f=((f%c.n)+c.n)%c.n;i=floor(f)%c.n;j=(i+1)%c.n}else{f=clamp(f,0,c.n-1);i=min(floor(f),c.n-1);j=min(i+1,c.n-1)}const u=f-floor(f),a=(c.at+i)*PN,b=(c.at+j)*PN;
  for(let k=0;k<QN;k+=4){let d=0;for(let m=0;m<4;m++)d+=raw[a+k+m]*raw[b+k+m];const s=d<0?-u:u;let l=0;for(let m=0;m<4;m++){const v=raw[a+k+m]*(1-u)+raw[b+k+m]*s;out[k+m]=v;l+=v*v}l=1/sqrt(l);for(let m=0;m<4;m++)out[k+m]*=l}
  for(let m=0;m<3;m++)out[QN+m]=(raw[a+QN+m]*(1-u)+raw[b+QN+m]*u)/20000;return out}
 const down=(name,t,side)=>{const c=C[name];if(!c.down)return 1;const g=i=>(c.down.charCodeAt(c.loop?((i%c.n)+c.n)%c.n:clamp(i,0,c.n-1))-48)>>side&1,i=floor(t*c.fps+1e-4);return g(i)&g(i+1)};
 return {info,clips:C,sample,down,dur:n=>C[n].loop?C[n].n/C[n].fps:(C[n].n-1)/C[n].fps}}
const body=S=>({...S,bind:Float32Array.from(S.bind.flat())});
function fkFrom(B,pose,Q,P,i0,i1){const par=B.parents,b=B.bind;for(let i=i0;i<i1;i++){const p=par[i],k=i*4,x=pose[k],y=pose[k+1],z=pose[k+2],w=pose[k+3];
  if(p<0){Q[0]=x;Q[1]=y;Q[2]=z;Q[3]=w;P[0]=b[0]+pose[QN];P[1]=b[1]+pose[QN+1];P[2]=b[2]+pose[QN+2];continue}
  const q=p*4,X=Q[q],Y=Q[q+1],Z=Q[q+2],W=Q[q+3];Q[k]=W*x+X*w+Y*z-Z*y;Q[k+1]=W*y-X*z+Y*w+Z*x;Q[k+2]=W*z+X*y-Y*x+Z*w;Q[k+3]=W*w-X*x-Y*y-Z*z;
  const a=b[i*3]-b[p*3],c=b[i*3+1]-b[p*3+1],e=b[i*3+2]-b[p*3+2],tx=2*(Y*e-Z*c),ty=2*(Z*a-X*e),tz=2*(X*c-Y*a);P[i*3]=P[p*3]+a+W*tx+Y*tz-Z*ty;P[i*3+1]=P[p*3+1]+c+W*ty+Z*tx-X*tz;P[i*3+2]=P[p*3+2]+e+W*tz+X*ty-Y*tx}}
const fk=(B,pose,Q,P)=>fkFrom(B,pose,Q,P,0,NB);
// a body with bones of its own (B.follow: which bone of the 42 leads each of them, and how it lies in it; castkit/moves.py) gets the matrices of those
function follow(B,Q,P,out){const F=B.follow;for(let j=0;j<F.length;j++){const f=F[j],i=f[0],k=i*4,x=Q[k],y=Q[k+1],z=Q[k+2],w=Q[k+3],o=j*12,m=[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)];
  for(let r=0;r<3;r++)for(let c=0;c<4;c++)out[o+r*4+c]=m[r*3]*f[1+c]+m[r*3+1]*f[5+c]+m[r*3+2]*f[9+c]+(c===3?P[i*3+r]:0)}return out}
function matrices(B,Q,P,out){if(B.follow&&out.length!==NB*12)return follow(B,Q,P,out);const b=B.bind;for(let i=0;i<NB;i++){const k=i*4,x=Q[k],y=Q[k+1],z=Q[k+2],w=Q[k+3],o=i*12,a=b[i*3],c=b[i*3+1],e=b[i*3+2],
  m0=1-2*(y*y+z*z),m1=2*(x*y-z*w),m2=2*(x*z+y*w),m3=2*(x*y+z*w),m4=1-2*(x*x+z*z),m5=2*(y*z-x*w),m6=2*(x*z-y*w),m7=2*(y*z+x*w),m8=1-2*(x*x+y*y);
  out[o]=m0;out[o+1]=m1;out[o+2]=m2;out[o+3]=P[i*3]-m0*a-m1*c-m2*e;out[o+4]=m3;out[o+5]=m4;out[o+6]=m5;out[o+7]=P[i*3+1]-m3*a-m4*c-m5*e;out[o+8]=m6;out[o+9]=m7;out[o+10]=m8;out[o+11]=P[i*3+2]-m6*a-m7*c-m8*e}
 if(B.shift){const s=B.shift,o=36;for(const [i,f] of [[4,.4],[5,1]])for(let r=0;r<3;r++)out[i*12+r*4+3]+=f*(out[o+r*4]*s[0]+out[o+r*4+1]*s[1]+out[o+r*4+2]*s[2])}return out}
// pose a towards b by t, over all bones or a mask of weights per bone; hips move only without a mask
function mix(a,b,t,mask){if(t<=0)return;for(let i=0;i<NB;i++){const k=i*4,u=mask?t*mask[i]:t;if(u<=0)continue;const d=a[k]*b[k]+a[k+1]*b[k+1]+a[k+2]*b[k+2]+a[k+3]*b[k+3],s=d<0?-u:u;let l=0;for(let m=0;m<4;m++){const v=a[k+m]*(1-u)+b[k+m]*s;a[k+m]=v;l+=v*v}l=1/sqrt(l);for(let m=0;m<4;m++)a[k+m]*=l}
 if(!mask)for(let m=0;m<3;m++)a[QN+m]+=(b[QN+m]-a[QN+m])*t}
const maskOf=f=>Float32Array.from({length:NB},(_,i)=>f(i)),arm=s=>i=>i>=ARM[s]&&i<ARM[s]+14?1:0;
const MASK={upper:maskOf(i=>i===S1?.25:i===S2?.6:i>=S3&&i<LEG[0]?1:0),arms:maskOf(i=>arm(0)(i)||arm(1)(i)),left:maskOf(arm(0)),right:maskOf(arm(1)),head:maskOf(i=>i===NECK||i===HEAD?1:0)};
// two-bone reach: bones a, a+1 with end joint e go to T; the bend stays in its plane. returns how far it fell short
// motion-player (audit-core 6): mem, for a leg, remembers which way the knee last bent (model space). A leg at or near straight has no bend plane of its own, so it keeps the
// remembered one instead of flipping (the 43-65 degree knee pops at the settle step, the first stair, kerbs); and it comes to full reach softly over the last 0.65 %
function reach(Q,P,a,e,T,stretch=.9995,mem=null){const A=pget(P,a),K=pget(P,a+1),E=pget(P,e),l1=len(sub(K,A)),l2=len(sub(E,K));let d=sub(T,A),L=len(d),m=(l1+l2)*stretch,short=max(0,L-m),s0=mem?(l1+l2)*.993:m;const Lc=L>s0&&m>s0?s0+(m-s0)*(1-exp(-(L-s0)/(m-s0))):clamp(L,abs(l1-l2)+.01,m);d=d.map(v=>v/L);
 let p=sub(K,A);p=add(p,d,-dot(p,d));let pl=len(p);if(mem){const w=clamp(pl/(.12*l1),0,1);let q=add(mem,d,-dot(mem,d));const ql=len(q);if(ql>1e-4){q=q.map(v=>v/ql);p=pl>1e-6?add(q.map(v=>v*(1-w)),p,w/pl):q;pl=len(p)}}
 if(pl<1e-5){p=[0,-1,0];p=add(p,d,-dot(p,d));pl=len(p)}p=p.map(v=>v/pl);if(mem){mem[0]=p[0];mem[1]=p[1];mem[2]=p[2]}const c=(l1*l1-l2*l2+Lc*Lc)/(2*Lc),h=sqrt(max(0,l1*l1-c*c)),K2=add(add(A,d,c),p,h),T2=add(A,d,Lc),r1=swing(sub(K,A),sub(K2,A)),r2=swing(qrot(r1,sub(E,K)),sub(T2,K2));
 qset(Q,a,qmul(r1,qget(Q,a)));qset(Q,a+1,qmul(r2,qmul(r1,qget(Q,a+1))));pset(P,a+1,K2);pset(P,e,T2);return short}
// ---- the gaits in order of speed. Between two entries the pose is a blend; walking turns into running in a short band (people do it near 2 m/s)
// motion-player (audit-core 12): was stroll .85, walk 1.35, brisk 1.8-2.0, jog 2.4-2.7, run 4.2-6. The walk clips were made at 1.85 steps a second; at 1.35 m/s pure walk ran at
// 2.12 (+15 %), brisk at 2.0 m/s at 2.78 (+50 %), and the step rate fell when jog took over. Now 1.35 m/s is two thirds walk, one third brisk (2.03 steps/s), and from brisk
// at 1.55 to jog at 2.2 the step rate stays level (2.16, 2.15, 2.15) instead of rising to 2.8 and dropping
const GAITS=[['stroll',.85],['walk',1.25],['brisk',1.55],['jog',2.2],['jog',2.7],['run',4.2],['run',5],['run',6]];
// bearings, degrees: back and neck forward (+), head down (+), head to the side, shoulders up, arms away from the body, roll of the chest in time with the steps
const STYLE={loose:{back:-2.5,neck:3,head:0,tilt:3,shoulders:-1.5,arms:2.5,roll:1},upright:{back:-3.5,neck:-1,head:3,tilt:0,shoulders:-1,arms:-.5,roll:-1},shy:{back:5,neck:6,head:2,tilt:-2,shoulders:3.5,arms:-2.5,roll:0}};
const LOOK=1.5;                                                                  // metres ahead at .95 m/s
const HEEL=0,BALL=1,TOE=2;
class Actor{
 constructor(lib,B,o={}){this.lib=lib;this.B=B;this.o=o;const r=o.seed??Math.random()*100;this.rnd=r-floor(r);this.tall=o.tall||1;this.pose=new Float32Array(PN);this.tmp=new Float32Array(PN);this.Q=new Float32Array(QN);this.P=new Float32Array(NB*3);
  this.base=o.base||'idle';this.bt=this.rnd*7;this.old=null;this.om=1;this.ph=.64;this.w=[0,0,0,0,0];this.mv=0;this.v=0;this.om_=0;this.acc=0;this.roll=0;this.pitch=0;this.lay=[];this.ly=0;this.lp=0;this.lw=0;this.target=null;this.grips=[null,null];this.gw=[0,0];this.hold=[null,null];this.hw=[0,0];this.drop=0;this.slope=0;this.lead=0;
  // feet: c = where the shoe stands minus where the clip would put it (world, metres), y = the same for its turn, g = height of the ground under it, s = a step in progress
  this.F=[0,1].map(()=>({c:[0,0],y:0,g:0,k:-1,p:null,s:null,on:0}));this.knee=[[0,-1,0],[0,-1,0]];/* motion-player: which way each knee last bent (model space, forward) */this.ground=o.ground||null;this.x=null;
  const s=B.shoe;this.shoe=[0,1].map(i=>s.map(p=>[i?2*B.cx-p[0]:p[0],p[1],p[2]]));this.want=null;
  this.post=[];this.gla=0;this.glp=0;this.quiet=false;this.L={t:0,still:0,next:6+this.rnd*8,g:null,watch:20+this.rnd*14,ws:this.rnd*6.3}}
 // change the standing (or sitting, crouching...) clip
 stand(name,fade=.35){if(name===this.base)return this;this.old=this.base;this.ot=this.bt;this.om=0;this.of=fade;this.base=name;this.bt=0;return this}
 // play a clip over everything (part: 'upper','arms','left','right','head'); a one-shot fades by itself, unless it hands over to a new standing clip with 'then'
 // characters (24 Dec, systems/moves13.js): o.end, a time to stop at short of the clip's end; o.hold, stay on that last frame until stop(); o.raw, the clip's own feet and hips
 // (a fall, getting up, kneeling: the shoes are not held where they stood nor the hips lowered to them)
 play(name,o={}){const l={name,t:o.from||0,w:0,in:o.in??.2,out:o.out??.25,rate:o.rate||1,part:o.part||null,loop:this.lib.clips[name].loop,then:o.then,done:o.done,to:1,end:o.end,hold:!!o.hold,raw:!!o.raw};this.lay.push(l);return l}
 stop(l){if(l)l.to=0;else for(const q of this.lay)q.to=0}
 get busy(){return this.lay.some(l=>!l.part&&l.to)}
 look(p,w=1){this.target=p;this.want=p?w:0}                                        // a world point, or null
 grip(side,name){const s=side==='r'?1:0;if(name)this.grips[s]=name;this.gw[s]=name?max(this.gw[s],.001):-abs(this.gw[s])}   // finger pose 'wheel','phone','handle','fist','flat'...; null lets go
 // characters: a wrist to a world point by exactly w (0..1) for this one update; moves13.js sets it every frame it wants it
 reachW(side,p,w){const s=side==='r'||side==='R'?1:0;(this.hx||(this.hx=[null,null]))[s]=[p,w]}
 hand(side,p){const s=side==='r'?1:0;if(p)this.hold[s]=p;this.hw[s]=p?max(this.hw[s],.001):-abs(this.hw[s])}               // wrist to a world point (a handle, a rail); null lets go
 // world place of the body: (x,y,z) the point on the floor between his feet, h heading, 0 = +y, PI/2 = +x (the game's own)
 toWorld(p){const s=this.S,a=p[0]-this.B.cx,b=p[1],c=this.ca,d=this.sa;return [this.x+(c*a-d*b)*s,this.y+(d*a+c*b)*s,this.z+(p[2]-this.B.floor)*s]}
 toModel(p){const s=this.S,a=(p[0]-this.x)/s,b=(p[1]-this.y)/s,c=this.ca,d=this.sa;return [this.B.cx+c*a+d*b,-d*a+c*b,(p[2]-this.z)/s+this.B.floor]}
 update(dt,x,y,z,h){const {lib,B,pose,tmp,Q,P}=this,S=this.S=B.scale*this.tall;dt=max(dt,1e-4);
  if(this.x===null||hypot(x-this.x,y-this.y)>1.5){this.x=x;this.y=y;this.h=h;this.vr=0;for(const f of this.F){f.c=[0,0];f.y=0;f.k=-1;f.s=null;f.on=0;f.at=null;f.wasOn=0;f.g=0;f.v=0;f.r=0}this.dz=0;this.drop=0;this.slope=0;if(this.st)this.st=[0,0]}                // placed, not walked
  // characters (24 Dec): a heading the page snaps (a walk-in, a story placement, a turn to whoever talks to him: more than 15 degrees in one frame) is turned to,
  // quickly and then easing, instead of drawn at once; his feet step round with it (the planted feet let go as the body turns away from them). A heading that
  // changes as he walks or steers (less than 15 degrees a frame) is his own, untouched: the walk is as it was
  if(this.hv==null||this.h===h&&!this.snap)this.hv=h;else{const d=wrap(h-this.hv);if(this.snap||abs(d)>.26){const r=clamp(abs(d)*7,2.4,this.o.turnRate||8.5)*dt;if(abs(d)<=r){this.hv=h;this.snap=0}else{this.hv=wrap(this.hv+sign(d)*r);this.snap=1}}else this.hv=h}
  this.hp=h;h=this.hv;
  const dx=x-this.x,dy=y-this.y,dh=wrap(h-this.h),fwd=dx*sin(h)+dy*cos(h),dist=hypot(dx,dy)*(fwd<-1e-5?-1:1),v=dist/dt,v0=this.v;this.v+=(v-this.v)*ease(14,dt);this.om_+=(dh/dt-this.om_)*ease(9,dt);this.acc+=((this.v-v0)/dt-this.acc)*ease(7,dt);
  this.x=x;this.y=y;this.z=z;this.h=h;const a=PI-h;this.ca=cos(a);this.sa=sin(a);const sp=abs(this.v)/this.tall,om=this.om_;
  // ---- which gait: weights by speed; below a stroll the stride shrinks into the standing pose
  const T=[0,0,0,0,0],G0=['stroll','walk','brisk','jog','run'],G=this.names||(this.names=G0.map(n=>this.o.own&&lib.clips[n+this.o.own]?n+this.o.own:n)),s=clamp(sp,GAITS[0][1],GAITS[7][1]);for(let i=0;i<7;i++)if(s<=GAITS[i+1][1]){const u=(s-GAITS[i][1])/(GAITS[i+1][1]-GAITS[i][1]);T[G0.indexOf(GAITS[i][0])]+=1-u;T[G0.indexOf(GAITS[i+1][0])]+=u;break}
  const still=this.mv<.02,ab=this.ab=(this.ab||0)+((this.v-v0)/dt-(this.ab||0))*ease(28,dt),brk=this.brk=sm(1.6,5.5,-ab*sign(this.v||1)/this.tall)*sm(.15,.6,sp),bl=this.bl=max(brk,(this.bl||0)*exp(-5*dt)),g_=min(1,(this.st||[0,0])[0]+(this.st||[0,0])[1]),go=sp<.06?0:(min(1,(sp/.8)**.65)*(1-g_)+g_*min(1,sp/.3))*(1-.5*brk);if(still&&go>0){this.ph=om>0?.19:.69;for(let i=0;i<5;i++)this.w[i]=T[i]}                              // he sets off with the foot on the side he turns to (motion-player, audit-player 9: .05 later than .14/.64, so the first step does not drag the lead foot before toe-off)
  this.mv+=(go-this.mv)*ease(go>this.mv?13:go>.3?16:9,dt);if(!go&&this.mv<.012)this.mv=0;const e=ease(9+16*brk,dt);let W=0;for(let i=0;i<5;i++)W+=this.w[i]+=(T[i]-this.w[i])*e;
  const cr=lib.clips[this.base].walk&&lib.clips[lib.clips[this.base].walk],st=this.st||(this.st=[0,0]),slope=this.slope;                                         // a standing clip may name its own walk (crouching)
  const up=cr?0:sm(.22,.42,slope)*sm(.1,.35,sp),dn=cr?0:sm(.22,.42,-slope)*sm(.1,.35,sp);st[0]+=(up-st[0])*ease(7,dt);st[1]+=(dn-st[1])*ease(7,dt);const stairs=lib.clips.stairsup?min(1,st[0]+st[1]):0;
  let D=0,du=0;for(let i=0;i<5;i++){D+=this.w[i]/W*lib.clips[G[i]].dist;du+=this.w[i]/W*lib.clips[G[i]].duty}this.duty=cr?cr.duty:du;if(cr)D=cr.dist;this.dz=this.dz||0;let dzT=0;const E_=stairs>.01&&this.ground?this._edge(sin(h),cos(h)):null,tread=lib.clips.stairsup?lib.clips.stairsup.dist/2:.26;
  if(stairs>0)D+=(lib.clips.stairsup.dist/this.tall-D)*stairs;if(E_&&lib.clips.stairsup.ramp){const r=E_.up*lib.clips.stairsup.ramp,bp=E_.up>0?.150:.195;dzT=E_.h-r*(E_.d+bp)-z;if(E_.first)dzT=E_.up>0?max(0,dzT):min(0,dzT);dzT*=stairs;                        // his weight follows the slope through the points where the balls of his feet stand
   if(this.mv>.3){const c=E_.up>0?lib.clips.stairsup:lib.clips.stairsdown;let e=c.land-this.ph*2*tread-E_.d-bp;e-=tread*floor(e/tread+.5);this.ph+=clamp(e/(2*tread),-.25,.25)*ease(5,dt)*stairs}}                     // and he times his stride so that they land there
  if(cr)dzT=-(.05+.075*this.mv)*this.tall;                                                 // creeping: the recorded walk is hardly a stoop, so his hips come down; the feet stay where they are
  this.dz+=(dzT-this.dz)*ease(stairs>.02?18:9,dt);this.ph+=dist/(D*S/B.scale*max(this.mv,.28));if(this.mv>.12){let far=0;for(const f of this.F)if(f.on)far=max(far,-(f.c[0]*sin(h)+f.c[1]*cos(h))*(fwd<-1e-5?-1:1));this.ph+=dt*2.6*sm(.05,.16,far/this.tall)}{const r=(this.ph-(this.p0??this.ph))/dt;this.pr=(this.pr||0)+(r-(this.pr||0))*ease(20,dt)}this.ph-=floor(this.ph);this.p0=this.ph;
  {let l=0;for(let i=0;i<5;i++)l+=this.w[i]/W*(lib.clips[G[i]].land||0);const a_=lib.clips.stairsup&&lib.clips.stairsup.land||0,b_=lib.clips.stairsdown&&lib.clips.stairsdown.land||0,n_=st[0]+st[1]||1;this.stride=D*this.tall*max(this.mv,.28);this.land=(l*(1-stairs)+(a_*st[0]+b_*st[1])/n_*stairs)*this.mv*this.tall}
  // ---- the standing clip and the gait
  this.bt+=dt;lib.sample(this.base,this.bt,pose);let L0=lib.down(this.base,this.bt,0),L1=lib.down(this.base,this.bt,1);
  if(this.om<1){this.om=min(1,this.om+dt/this.of);this.ot+=dt;lib.sample(this.old,this.ot,tmp);mix(pose,tmp,1-sm(0,1,this.om))}
  if(this.mv>0){const g=this.gp||(this.gp=new Float32Array(PN));let A=0,d0=0,d1=0;const addg=(n,w)=>{if(w<.004)return;const c=lib.clips[n],t=this.ph*c.n/c.fps;lib.sample(n,t,A?tmp:g);A+=w;if(A>w)mix(g,tmp,w/A);d0+=w*lib.down(n,t,0);d1+=w*lib.down(n,t,1)};
   if(cr)addg(lib.clips[this.base].walk,1);else{for(let i=0;i<5;i++)addg(G[i],this.w[i]/W*(1-stairs));if(stairs>0){addg('stairsup',st[0]);addg('stairsdown',st[1])}}
   mix(pose,g,this.mv);L0=this.mv>.25?d0/A:1;L1=this.mv>.25?d1/A:1}
  pose[QN+2]+=this.dz/S;
  if(cr&&this.mv>0){const k=this.mv*PI/180,rx=(b,d)=>qset(pose,b,qmul(qax(1,0,0,d*k),qget(pose,b)));rx(S2,9);rx(S3,9);rx(NECK,-7);rx(HEAD,-8)}
  if(this.o.style){const s=STYLE[this.o.style],k=(lib.clips[this.base].seat?.45:1)*(this.mv>0?1-.35*this.mv:1),sw=sin(2*PI*this.ph)*this.mv+sin(this.bt*.9+this.rnd*6)*.6*(1-this.mv);          // a person's own bearing, a few degrees
   const rx=(b,d,e=0)=>{if(d||e)qset(pose,b,qmul(qmul(qax(0,1,0,e*PI/180),qax(1,0,0,d*PI/180)),qget(pose,b)))};rx(S2,s.back*.5*k,s.roll*.5*sw);rx(S3,s.back*.5*k,s.roll*.5*sw);rx(NECK,s.neck*k,-s.roll*.4*sw);rx(HEAD,s.head*k,s.tilt*k-s.roll*.5*sw);rx(ARM[0],0,-s.shoulders*k);rx(ARM[1],0,s.shoulders*k);rx(ARM[0]+1,-s.back*.8*k,-s.arms*k);rx(ARM[1]+1,-s.back*.8*k,s.arms*k)}
  // ---- clips played over it
  let full=0,raw=0;for(const l of this.lay){l.t+=dt*l.rate;const D_=l.end??lib.dur(l.name);if(l.hold&&!l.loop&&l.t>=D_){l.t=D_;if(l.done&&!l.held){l.held=1;l.done()}}else if(!l.loop&&l.to&&l.t>=D_-(l.then?0:l.out*l.rate)){l.to=0;if(l.then){this.base=l.then;this.bt=0;this.om=1;l.w=0}if(l.done)l.done()}
   l.w=l.to?min(1,l.w+dt/max(l.in,1e-3)):max(0,l.w-dt/max(l.out,1e-3));if(l.w>0){const k=sm(0,1,l.w);lib.sample(l.name,l.t,tmp);mix(pose,tmp,k,l.part&&MASK[l.part]);if(!l.part){full=max(full,k);if(l.raw)raw=max(raw,k);L0+=(lib.down(l.name,l.t,0)-L0)*k;L1+=(lib.down(l.name,l.t,1)-L1)*k}}}
  if(this.lay.length)this.lay=this.lay.filter(l=>l.to||l.w>0);
  // ---- fingers
  for(const i of [0,1]){let w=this.gw[i];if(!w)continue;w=w>0?min(1,w+dt*7):min(0,w+dt*6);this.gw[i]=w;const H=lib.info.hands[this.grips[i]][i],o=(ARM[i]+4)*4;for(let k=0;k<40;k+=4){const u=abs(w),a_=o+k;let d=0;for(let m=0;m<4;m++)d+=pose[a_+m]*H[k+m];const q=d<0?-u:u;let l=0;for(let m=0;m<4;m++){const r=pose[a_+m]*(1-u)+H[k+m]*q;pose[a_+m]=r;l+=r*r}l=1/sqrt(l);for(let m=0;m<4;m++)pose[a_+m]*=l}}
  // ---- characters (24 Dec): standing still he is alive (breathing, a slow shift of the weight, a glance now and then, and after a while a look at his watch);
  // then whatever systems/moves13.js lays on top (this.post: functions (actor, pose, dt) that turn bones with rot())
  this.rawW=raw;if(this.o.life!==false)this._life(dt,pose,full);for(const f of this.post)f(this,pose,dt);
  // ---- leaning: into a turn as a runner must, forward when he picks up speed, back when he brakes
  // motion-lean (23 Dec, the user: "fix it everywhere"): the old R=clamp(atan2(v*om,9.8)*.75,±.24) tilted him OUT of the turn (model +x is his left, +om a
  // right turn), up to 14 degrees, so the feet were bent back under a tilted body and he seemed to pivot on one splayed leg. Now: into the turn, none
  // at a walk, at most .10 rad (6 degrees) running fast round a bend; the same rule routes/shared/elimotion.js used on the road pages.
  const R=-clamp(atan2(this.v*om,9.8)*.35,-.10,.10)*sm(1.8,4.0,abs(this.v))*(1-full),N=clamp(this.acc*.030,-.12,.15)*(1-full)*(1-stairs);this.roll+=(R-this.roll)*ease(6,dt);this.pitch+=(N-this.pitch)*ease(6,dt);
  const lean=qmul(qax(0,1,0,this.roll),qax(1,0,0,this.pitch));if(abs(this.roll)+abs(this.pitch)>1e-4){const p=qrot(lean,[pose[QN]+B.bind[0]-B.cx,pose[QN+1]+B.bind[1],pose[QN+2]+B.bind[2]-B.floor]);pose[QN]=p[0]+B.cx-B.bind[0];pose[QN+1]=p[1]-B.bind[1];pose[QN+2]=p[2]+B.floor-B.bind[2];qset(pose,0,qmul(lean,qget(pose,0)))}
  // ---- head and eyes: the chest helps a little, then the neck, then the head; limits keep the collar closed
  this.lw+=((this.target?this.want:0)-this.lw)*ease(6,dt);this.lead+=(clamp(om*.22,-.5,.5)*(1-full)-this.lead)*ease(7,dt);
  if(this.lw>.004||abs(this.lead)>.004||abs(this.gla)>.004){fkFrom(B,pose,Q,P,0,HEAD+1);let yaw=0,pit=0;if(this.target){const m=this.toModel(this.target),hd=pget(P,HEAD),d=sub(m,[hd[0],hd[1],hd[2]+.06]);yaw=atan2(d[0],-d[1]);pit=-atan2(d[2],hypot(d[0],d[1]));if(abs(yaw)>2.1)yaw=0,pit=0;const f=qrot(qget(Q,HEAD),[0,-1,0]),y0=atan2(f[0],-f[1]),p0=-Math.asin(clamp(f[2],-1,1));yaw=clamp(wrap(yaw-y0),-1.15,1.15);pit=clamp(pit-p0,-.45,.45)}
   const k=ease(7,dt);this.ly+=(yaw*this.lw-this.ly)*k;this.lp+=(pit*this.lw-this.lp)*k;const y_=clamp(this.ly+(this.lead+this.gla)*(1-this.lw),-1.2,1.2),p_=this.lp+this.glp*(1-this.lw);
   for(const [b,fy,fp] of [[S2,.10,.04],[S3,.14,.08],[NECK,.34,.38],[HEAD,.42,.50]]){const par=qget(Q,B.parents[b]),wld=qmul(qax(0,0,1,y_*fy),qax(cos(this.ly),sin(this.ly),0,p_*fp)),loc=qmul(qmul(qinv(par),wld),par);qset(pose,b,qmul(loc,qget(pose,b)));fkFrom(B,pose,Q,P,b,b+1)}}
  fk(B,pose,Q,P);
  this._feet(dt,[L0,L1],lean,full,stairs,sp);
  for(const i of [0,1]){let w=this.hw[i];if(this.hx&&this.hx[i]){const x=this.hx[i];this.hold[i]=x[0];w=x[1]>0?x[1]:0;this.hw[i]=-w;this.hx[i]=null;if(!w)continue}else if(!w)continue;else{w=w>0?min(1,w+dt*4.5):min(0,w+dt*4);this.hw[i]=w}const b=ARM[i]+1,u=sm(0,1,abs(w)),T_=this.toModel(this.hold[i]),H=pget(P,b+2),hq=qget(Q,b+2);reach(Q,P,b,b+2,add(H,sub(T_,H),u),.995);qset(Q,b+2,hq);fkFrom(B,pose,Q,P,b+3,b+13)}
  return this}
 // ---- feet.  While a shoe carries him it stays where it came down, in place and in turn; standing still he shifts his feet only when the body has turned or moved away
 _feet(dt,L,lean,full,stairs,sp){const {B,Q,P,F}=this,S=this.S,moving=this.mv>.25,pts=[],a=PI-this.h,rw=this.rawW||0;let idle=!moving&&!full;if(rw>.01)for(const i of [0,1]){L[i]=0;F[i].s=null;F[i].r=0}   /* characters: under a raw clip no shoe is held */
  const foot=i=>{const f=LEG[i]+2,q=qget(Q,f),p=pget(P,f),b=B.bind,bl=pget(P,f+1),qb=qget(Q,f+1),s=this.shoe[i];return [add(p,qrot(q,sub(s[HEEL],[b[f*3],b[f*3+1],b[f*3+2]]))),add(bl,qrot(qb,sub(s[BALL],[b[f*3+3],b[f*3+4],b[f*3+5]]))),add(bl,qrot(qb,sub(s[TOE],[b[f*3+3],b[f*3+4],b[f*3+5]])))]};
  if(abs(this.roll)+abs(this.pitch)>1e-4){const un=qinv(lean);for(const i of [0,1]){const f=LEG[i]+2,o=pget(P,f),c=[B.cx,0,B.floor],t=add(qrot(un,sub(o,c)),c);qset(Q,f,qmul(un,qget(Q,f)));qset(Q,f+1,qmul(un,qget(Q,f+1)));const d=qrot(un,sub(pget(P,f+1),o));reach(Q,P,LEG[i],f,t,.9995,this.knee[i]);pset(P,f+1,add(pget(P,f),d))}}   // the lean is in the body, not in the shoes
  for(const i of [0,1]){const f=F[i],m=foot(i),w=m.map(p=>this.toWorld(p)),fq=qget(Q,LEG[i]+2),d=qrot(fq,[sin(B.splay)*(i?-1:1),-cos(B.splay),0]),yaw=a+atan2(d[0],-d[1]);let k=0;for(const j of [1,2])if(m[j][2]<m[k][2]-.0005)k=j;
   if(f.k>=0&&abs(m[f.k][2]-m[k][2])<.004)k=f.k;if(f.k>=0&&k!==f.k){const c=cos(f.y),s=sin(f.y),rx=w[k][0]-w[f.k][0],ry=w[k][1]-w[f.k][1];f.c[0]+=c*rx-s*ry-rx;f.c[1]+=s*rx+c*ry-ry}f.k=k;                // the shoe turns about the point that carries it
   if(moving&&L[i]<=.5&&!f.r&&stairs<.5){const q=(this.ph+(i?.5:0))%1,z=m[k][2]-B.floor,br=this.bl>.12;           // braking: the pushing foot stays down and holds him, the landing one takes hold at once, and none is let go without time to lift it
     if(br&&(q<.60&&z<.03||q>.90&&z<.008)||f.on&&q>this.duty-.1&&q<this.duty+.09&&(br||this.pr<.35))L[i]=1}
   if(f.r){f.r+=dt/.20;if(f.r>=1)f.r=0}const on=L[i]>.5&&!f.s&&!f.r;if(on&&f.on&&f.at){f.c[0]=f.at[k][0]-w[k][0];f.c[1]=f.at[k][1]-w[k][1];f.y=wrap(f.ya-yaw);const l=hypot(...f.c),lim=(moving?.30:.32)*this.tall;if(l>lim){if(moving)f.r=.001;else{f.c[0]*=lim/l;f.c[1]*=lim/l}}if(moving&&abs(f.y)>.45&&abs(this.om_)>.8&&F[1-i].on&&!F[1-i].r&&!F[1-i].s)f.r=.001;f.y=clamp(f.y,-.9,.9)}   /* motion-player (audit-core 7): turning while slow, a shoe twisted more than 26 degrees under him is picked up and put down again, turned a little into the turn (one foot at a time); no shoe twists past 52 */
   else{let r=f.s?0:ease(f.r?16:moving?11:7,dt),t=0;const q=(this.ph+(i?.5:0))%1;if(moving&&stairs>.3&&!f.r)r*=.25+.75*sm(this.duty,this.duty+.12,q);   /* motion-player (audit-core 6): on stairs a foot just off its tread rises before it swings forward, so its toe does not catch the riser and jump */if(moving&&this.ground&&this.v>.1&&!this.lib.clips[this.base].walk){const left=(1-q)*this.stride,now=(w[1][0]-this.x)*sin(this.h)+(w[1][1]-this.y)*cos(this.h),s_=left+this.land;t=this._tread(s_+(now-s_)*sm(.72,.95,q));if(t)r=max(r,min(1,1.6*dt*this.v/max(left,.005)))}f.c[0]+=(t*sin(this.h)-f.c[0])*r;f.c[1]+=(t*cos(this.h)-f.c[1])*r;f.y+=((f.r?-clamp(this.om_*.2,-.4,.4):0)-f.y)*r}
   f.t=[0,0];if(idle&&this.ground){const t=this._tread((w[1][0]-this.x)*sin(this.h)+(w[1][1]-this.y)*cos(this.h),.212);f.t=[t*sin(this.h),t*cos(this.h)]}f.p=w;f.yaw=yaw;f.on=on;f.sl=stairs>0?stairs*(this.st[0]>=this.st[1]?1:-1)*(this.lib.clips.stairsup.ramp||0)*((w[1][0]-this.x)*sin(this.h)+(w[1][1]-this.y)*cos(this.h)):0;const mz=(m[k][2]-B.floor)*S-(this.dz||0)-f.sl,q_=(this.ph+(i?.5:0))%1,clr=f.r?.035*sin(PI*f.r)**.6:moving&&!f.s?.024*sin(PI*clamp((q_-this.duty)/(1-this.duty),0,1))**.6:0,vz=full>.5?0:on?-mz:max(0,clr-mz);f.v=(f.v||0)+(vz-(f.v||0))*(mz+(f.v||0)<-.002?1:ease(on?22:40,dt))}
  // standing: one foot after the other is brought back under him
  const err=f=>hypot(f.c[0]-f.t[0],f.c[1]-f.t[1])/.085+abs(f.y)/.42;if(idle&&!F[0].s&&!F[1].s){const j=err(F[0])>err(F[1])?0:1,f=F[j];this.rest=(this.rest||0)+dt;const tr=hypot(f.t[0],f.t[1])>.005;if(err(f)>1||(this.rest>(tr?.12:.35)&&err(f)>(tr?.10:.30)&&abs(this.om_)<.15)){   /* motion-player (audit-core 7): a step quickens as the turn does (below), so turning on the spot he keeps stepping instead of twisting on one shoe */
   f.s={t:0,c:[...f.c],y:f.y,d:(.34+.10*min(1,err(f)))/(1+.35*min(3,abs(this.om_))),h:.022+.022*min(1,err(f))};this.rest=0}}else if(!idle)this.rest=0;
  let sh=0;for(const i of [0,1]){const f=F[i];if(!f.s)continue;if(!idle){f.s=null;continue}const s=f.s;s.t+=dt/min(s.d,.44/(1+.35*min(3,abs(this.om_))));const u=sm(0,1,s.t),ld=clamp(this.om_*.16,-.3,.3);f.c=[s.c[0]*(1-u)+f.t[0]*u,s.c[1]*(1-u)+f.t[1]*u];f.y=s.y*(1-u)-ld*u;f.up=s.h*sin(PI*min(1,s.t));sh+=(i?1:-1)*sin(PI*min(1,s.t));if(s.t>=1){f.s=null;f.up=0;f.on=0}}
  for(const f of F){const c=cos(f.y),s=sin(f.y),q=f.p[f.k];f.at=f.p.map(p=>{const rx=p[0]-q[0],ry=p[1]-q[1];return [q[0]+f.c[0]+c*rx-s*ry,q[1]+f.c[1]+s*rx+c*ry]});f.ya=f.yaw+f.y}                       // where the shoe really is now
  this.sway=(this.sway||0)+(sh*.022-(this.sway||0))*ease(12,dt);
  // ground under each shoe
  const tg=[];let low=0;const fx=sin(this.h),fy=cos(this.h);
  for(const i of [0,1]){const f=F[i],up=f.s?f.up:0;let gz=0;if(this.ground){const b=f.p||foot(i).map(p=>this.toWorld(p)),bx=b[BALL][0]+f.c[0],by=b[BALL][1]+f.c[1];gz=this.ground(bx,by)-this.z;if(f.on){if(!f.wasOn)f.gl=gz+this.z;gz=f.gl-this.z;f.g=f.g1=gz}else{const ah=this.ground(bx+fx*.10,by+fy*.10)-this.z;f.g1=(f.g1??f.g)+(max(gz,ah)-(f.g1??f.g))*ease(30,dt);f.g+=(f.g1-f.g)*ease(30,dt);f.g=max(f.g,gz-.02)}   /* motion-player (audit-core 6): the foot rises to the next tread with an S-curve (two eases), not a 4 cm jump in the first frame */f.wasOn=f.on;gz=f.g;
    // motion-player (audit-core 8): on a smooth slope the sole lies along it (heel and ball each on the ground, up to 20 degrees), not level with one end in the ramp
    {const hx=b[HEEL][0]+f.c[0],hy=b[HEEL][1]+f.c[1],L=hypot(bx-hx,by-hy);let th=0;if(L>.05&&stairs<.3&&full<.5){const gh=this.ground(hx,hy),gb=this.ground(bx,by),gm=this.ground((hx+bx)/2,(hy+by)/2);if(abs(gm-(gh+gb)/2)<.012&&abs(gb-gh)<.12)th=clamp(Math.atan2(gb-gh,L),-.35,.35)}f.pt=(f.pt||0)+(th-(f.pt||0))*ease(f.on?30:12,dt)}}else f.g=0;
   // the clip of the stairs already moves the feet along the slope: only the rest is corrected here
   const fi=LEG[i]+2,t=this.toWorld(pget(P,fi)),pv=f.p?f.p[f.k<0?1:f.k]:t,c=cos(f.y),s=sin(f.y),rx=t[0]-pv[0],ry=t[1]-pv[1];tg.push([[pv[0]+f.c[0]+c*rx-s*ry,pv[1]+f.c[1]+s*rx+c*ry,t[2]-this.dz-(f.sl||0)+gz+up+(f.v||0)],f.y])}
  // hips: down as far as the lower foot needs
  const m=tg.map(q=>this.toModel(q[0])),qp=[null,null];
  for(const i of [0,1]){const th=F[i].pt||0;if(abs(th)<1e-3)continue;const f=LEG[i]+2,d=qrot(qax(0,0,1,tg[i][1]),sub(pget(P,f+1),pget(P,f))),l=hypot(d[0],d[1]);if(l<1e-4)continue;const q=qax(d[1]/l,-d[0]/l,0,th),b=add(m[i],d);m[i]=add(b,qrot(q,[-d[0],-d[1],-d[2]]));qp[i]=q}   // motion-player: the shoe pitched to the slope about its ballP[0]+=this.sway;for(const i of [0,1]){const A=pget(P,LEG[i]);A[0]+=this.sway;const l=(len(sub(pget(P,LEG[i]+1),pget(P,LEG[i])))+len(sub(pget(P,LEG[i]+2),pget(P,LEG[i]+1))))*.9985,d=sub(m[i],A),hz=hypot(d[0],d[1]);if(L[i]>.5||!moving)low=max(low,-d[2]-sqrt(max(.01,l*l-hz*hz)))}
  low=min(low,.30)*(1-rw);this.drop+=(low-this.drop)*ease(low>this.drop?30:9,dt);if(this.drop>1e-5||abs(this.sway)>1e-5)for(let i=0;i<NB;i++){P[i*3+2]-=this.drop;if(i)P[i*3]+=this.sway}
  for(const i of [0,1]){const f=LEG[i]+2,ry=qax(0,0,1,tg[i][1]),o=pget(P,f),d=qrot(ry,sub(pget(P,f+1),o));qset(Q,f,qmul(ry,qget(Q,f)));qset(Q,f+1,qmul(ry,qget(Q,f+1)));if(tg[i][1]){const kn=qax(0,0,1,tg[i][1]*.5),A=pget(P,LEG[i]);const K=add(A,qrot(kn,sub(pget(P,LEG[i]+1),A)));qset(Q,LEG[i],qmul(kn,qget(Q,LEG[i])));qset(Q,LEG[i]+1,qmul(kn,qget(Q,LEG[i]+1)));const E=add(A,qrot(kn,sub(o,A)));pset(P,LEG[i]+1,K);pset(P,f,E)}const sh_=reach(Q,P,LEG[i],f,m[i],.9995,this.knee[i]);if(sh_>.004&&moving&&F[i].on&&!F[i].r&&stairs<.5)F[i].r=.001;if(qp[i]){qset(Q,f,qmul(qp[i],qget(Q,f)));qset(Q,f+1,qmul(qp[i],qget(Q,f+1)));pset(P,f+1,add(pget(P,f),qrot(qp[i],d)))}else pset(P,f+1,add(pget(P,f),d))}                      // the leg is at its end: he lifts the shoe
  // slope ahead, for the stair clips
  if(this.ground){const r=.42,g=(this.ground(this.x+fx*r,this.y+fy*r)-this.ground(this.x-fx*r,this.y-fy*r))/(2*r);const A=LOOK*clamp(sp,.5,1.1)/.95,dn=this.ground(this.x+fx*A,this.y+fy*A)-this.ground(this.x,this.y),g2=dn<-.25&&this.v>0?min(g,dn/A):g;this.slope+=((abs(g2)>.15?g2:0)-this.slope)*ease(g2<g?16:9,dt)}}   // going down he sees the first edge well before he is on it, and shortens his step
 // the next edge of a step ahead of him: how far, which way it goes, how high the floor is behind it
 _edge(fx,fy){let g0=this.ground(this.x-fx*.02,this.y-fy*.02);const s0=g0;for(let d=0;d<.95;d+=.01){const g=this.ground(this.x+fx*d,this.y+fy*d);if(abs(g-g0)>.06)return {d,h:g,up:g>g0?1:-1,first:d>.28||abs(this.ground(this.x+fx*(d-.30),this.y+fy*(d-.30))-s0)<.06};g0=g}return null}
 // the ball of a foot is going to land s metres ahead of him: how far to move it so that the whole shoe has its place on a tread
 _tread(s,hb=.195){const fx=sin(this.h),fy=cos(this.h),at=d=>this.ground(this.x+fx*d,this.y+fy*d),g=at(s);let b=0,a=0,db=0,da=0;for(let d=.01;d<.21&&!b;d+=.01){const k=at(s-d);if(abs(k-g)>.06){b=d;db=k-g}}for(let d=.01;d<.21&&!a;d+=.01){const k=at(s+d);if(abs(k-g)>.06){a=d;da=k-g}}
  const back=b?(db>0?hb:.10):0,front=a?(da>0?.105:.04):0;                      // a riser behind the heel or before the toes needs room; over an open edge the heel or the toes may hang
  let m=0;if(b&&b<back)m=back-b;if(a&&a+.0-m<front)m=b?min(m,a-front):a-front;if(a&&!b&&a<front)m=a-front;return clamp(m,-.15,.21)}
 // ---- characters (24 Dec): alive while he stands. Breathing lifts the chest and the shoulders (quicker after running), the weight goes slowly from one foot to the other
 // (the upper body over it, the hips by less than a centimetre: no sway, eli-masculine-gait), the head now and then glances aside and comes back; after 20-34 s
 // standing (not while somebody talks to him: this.quiet) a look at his watch. Nothing of it while he walks, sits, drives or a clip plays over him.
 _life(dt,pose,full){const L=this.L,c=this.lib.clips[this.base]||{},can=!c.seat&&!c.mark&&!c.walk&&this.base!=='crouch',st=(1-this.mv)*(1-full)*(can?1:0);L.t+=dt;L.still=st>.9?L.still+dt:0;
  L.puff=max((L.puff||0)-dt/9,sm(1.8,4,abs(this.v)));const br=sin(L.t*2*PI*(.23+.12*L.puff)+this.rnd*9),k=st*(.6+.8*L.puff);
  if(k>.002){const rx=(b,d,e=0)=>qset(pose,b,qmul(qmul(qax(0,1,0,e),qax(1,0,0,d)),qget(pose,b)));rx(S2,-.010*br*k);rx(S3,-.014*br*k);rx(NECK,.012*br*k);
   rx(ARM[0],0,-.018*br*k);rx(ARM[1],0,.018*br*k);
   const w=(sin(L.t*.71+L.ws)*.65+sin(L.t*.29+L.ws*2)*.35)*st;pose[QN]+=.006*w/(this.B.scale*this.tall);rx(S2,0,-.016*w);rx(S3,0,-.012*w)}
  // glances: a quick look aside, held a moment, back (no glance while the page has him look at something: look())
  if(st>.9&&!this.target&&!L.g&&L.t>L.next){const r=sin(L.t*12.9898+this.rnd*78.2)*43758.5453,u=r-floor(r);L.g={t:0,d:.9+1.2*u,y:(u<.5?-1:1)*(.25+.35*((u*7)%1)),p:-.05+.12*((u*13)%1)};L.next=L.t+5+9*((u*3.7)%1)}
  if(L.g){const g=L.g;g.t+=dt;const u=g.t/g.d,e=u<=0||u>=1?0:u<.22?sm(0,.22,u):u<.7?1:1-sm(.7,1,u);this.gla=g.y*e*st;this.glp=g.p*e*st;if(u>=1||st<.5){L.g=null;this.gla=this.glp=0}}else{this.gla*=1-ease(6,dt);this.glp*=1-ease(6,dt)}
  if(this.o.fidget!==false&&L.still>L.watch&&!this.quiet&&this.lib.clips.idle2&&!this.lay.length){L.still=0;L.watch=22+12*((this.rnd*91+L.t)%1);this.play('idle2',{in:.6,out:.7})}}
 // turn bone b by an angle about an axis of the model's own space (x his left, y backwards, z up), its children with it: for moves13.js's post functions
 rot(b,ax,an){if(abs(an)<1e-5)return;const B=this.B,pose=this.pose,p=B.parents[b],w=qax(ax[0],ax[1],ax[2],an);if(p<0){qset(pose,b,qmul(w,qget(pose,b)));return}fkFrom(B,pose,this.Q,this.P,0,b);const par=qget(this.Q,p);qset(pose,b,qmul(qmul(qmul(qinv(par),w),par),qget(pose,b)))}
 matrices(out){const r=matrices(this.B,this.Q,this.P,out),t=this.hp==null?0:wrap(this.hp-this.h);if(abs(t)>1e-5){const c=cos(t),s=sin(t),px=this.B.cx;      // characters: drawn where the page has him (hp), turned as he is (h, the snap eased)
   for(let o=0;o<out.length;o+=12){for(let k=0;k<4;k++){const x=out[o+k],y=out[o+4+k];out[o+k]=c*x-s*y;out[o+4+k]=s*x+c*y}out[o+3]+=px-c*px;out[o+7]-=s*px}}return r}
 // one of the 42 bones by itself, whatever body he has (for what he holds)
 bone(i){return matrices(this.B,this.Q,this.P,this.all||(this.all=new Float32Array(NB*12))).subarray(i*12,i*12+12)}
 // where a joint is now: {p:[x,y,z] world, q: world rotation from the bind pose, as a quaternion}. For props in the hand and for cameras
 joint(name){const i=this.B.bones.indexOf(name);return {p:this.toWorld(pget(this.P,i)),q:qmul(qax(0,0,1,PI-this.h),qget(this.Q,i))}}
}
// fastest a caller should move him on stairs of about .26 by .17 m, m/s: quicker than this going down, a heel can miss its tread
const STAIRS={up:1.35,down:1.1};
return {STAIRS,LEAN_IN:1,load,body,actor:(l,b,o)=>new Actor(l,b,o),fk,matrices,mix,MASK,NB,QN,qrot,qmul};
})();
if(typeof module!=='undefined')module.exports=Motion;
