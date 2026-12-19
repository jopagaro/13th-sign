// ---------- Motorcycle: a single-track model, independent of the car ----------
// State lives in road coordinates: s along the centre line, x to the right of it (centre of mass),
// e = heading relative to the road. Lean is the steering state. Positive lean, x, e and steer are to the right.
const G0=9.81;
const BK={
 mass:276,            // 198 kg wet 996 + 78 kg rider
 L:1.408,             // wheelbase, the mesh axle spacing
 rw:.304,             // rear tyre radius of the mesh
 cgH:[.66,.57],       // centre of mass height: sat up, tucked
 cgB:[.64,.71],       // centre of mass ahead of the rear axle: sat up, tucked
 pitchK:1.25,         // pitch inertia factor on m(b²+h²)
 // engine: 996 cc V-twin, 120 hp at 9,500, flat torque, 6 speeds (primary 1.84, final 36/15)
 torque:[[1300,46],[2000,56],[3000,68],[4000,78],[5000,84],[6000,89],[7000,93],[8000,95],[9000,93.5],[9500,90],[10000,84],[10500,72]],
 ratios:[11.78,8.43,6.45,5.21,4.58,4.095],
 eff:.9,idle:1300,launch:6200,limit:10500,
 shiftUp:10200,shiftCruise:7000,shiftDown:6200,kick:8300,shiftT:.09,
 eb0:10,eb1:.003,     // closed-throttle engine braking torque = eb0 + eb1·rpm (N·m)
 // air and rolling
 cdA:[.47,.335],cdBrake:.1,crr:.018,
 draftLen:38,draftW:2.1,draftGain:.36,
 // brakes (demand in m/s² of deceleration before grip and stoppie limits)
 brakeF:12.6,brakeR:4.2,stopK:.95,
 // tyres
 mu:1.32,muVerge:.8,leanGrip:.97,
 slideK:2.1,slideDead:1.04,slideRec:1.1,aids:.9,
 // lean
 leanCap:52*PI/180,lock:1/3.2,
 leanRate:[2.05,1.25],leanAcc:15,leanW:7.5,leanZ:.95,gyroV:95,
 keyRise:1.7,keyFlip:4.2,keyFall:3.2,
 assist:.5,look:.32,alignT:1.4,
 // wheelie
 whSoft:.16,whCap:.38,whP:6,whD:1.3,whDamp:.6,
 // road edge
 verge:4.2,rail:4.62,vergeDrag:5,
 crashDecel:6.5
};
const kappaRoad=s=>heading(s+.5)-heading(s-.5);
function torqueAt(rpm){
 const T=BK.torque;if(rpm<=T[0][0])return T[0][1];
 for(let i=1;i<T.length;i++)if(rpm<=T[i][0]){const [a,b]=T[i-1],[c,d]=T[i];return mix(b,d,(rpm-a)/(c-a))}
 return 0
}
function bikeFresh(s=0,x=0){return {s,x,e:0,v:0,lean:0,leanV:0,pitch:0,pitchV:0,stoppie:0,gear:1,rpm:BK.idle,shift:0,shiftDir:0,
 thr:0,fb:0,rb:0,tuck:0,steer:0,slideF:0,slideR:0,drift:0,useF:0,useR:0,over:0,crash:0,crashSide:1,crashes:0,safe:0,hit:0,
 draft:0,ax:0,ay:0,kap:0,off:0,odo:0,land:0,dive:0,nf:.5}}
const bikeContact=q=>q.x-mix(BK.cgH[0],BK.cgH[1],q.tuck)*sin(q.lean);
function bikeCrash(q){if(q.crash||q.safe>0)return;q.crash=.0001;q.crashSide=sign(q.lean)||sign(q.e)||1;q.crashes++}
function bikeStep(q,h,a,others){
 const B=BK,m=B.mass,L=B.L;
 q.safe=max(0,q.safe-h);q.hit=max(0,q.hit-2*h);q.land=max(0,q.land-3*h);
 const kr=kappaRoad(q.s);
 if(q.crash>0){
  // Lowside: bike and rider slide on, scrubbing speed, then are put back on the road
  q.crash+=h;q.v=max(0,q.v-B.crashDecel*h);q.lean=ease(q.lean,q.crashSide*1.36,7,h);q.leanV=0;
  q.pitch=ease(q.pitch,0,9,h);q.pitchV=0;q.thr=q.fb=q.rb=0;q.tuck=ease(q.tuck,0,6,h);q.drift=ease(q.drift,q.crashSide*.5,3,h);
  q.rpm=ease(q.rpm,B.idle,4,h);q.slideF=q.slideR=1;q.ax=-B.crashDecel;q.ay=0;
  const sd=q.v*cos(q.e)/max(.5,1-q.x*kr);q.e-=h*kr*sd;q.x+=h*q.v*sin(q.e);q.s+=h*sd;q.odo+=h*q.v;
  if(abs(q.x)>B.rail){q.x=B.rail*sign(q.x);q.e*=.5;q.v*=.97}
  if(q.v<.6&&q.crash>1.3||q.crash>4.5){
   q.x=clamp(q.x,-3.2,3.2);q.e=0;q.v=0;q.lean=0;q.gear=1;q.crash=0;q.slideF=q.slideR=0;q.drift=0;q.safe=1.6;q.steer=0}
  return
 }
 // ---- controls ----
 const thrIn=clamp(a.gas===true?1:+a.gas||0),fbIn=clamp(a.brake===true?1:+a.brake||0),rbIn=clamp(a.rear===true?1:+a.rear||0);
 q.thr=ease(q.thr,thrIn,thrIn>q.thr?7:15,h);q.fb=ease(q.fb,fbIn,fbIn>q.fb?9:16,h);q.rb=ease(q.rb,rbIn,12,h);
 q.tuck=ease(q.tuck,(a.tuck?1:0)*(1-.85*q.fb),5,h);
 if(a.steer!==undefined)q.steer=ease(q.steer,clamp(a.steer,-1,1),14,h);
 else{
  const k=(a.right?1:0)-(a.left?1:0);
  if(k)q.steer=clamp(q.steer+k*h*(q.steer*k<0?B.keyFlip:B.keyRise),-1,1);
  else q.steer-=sign(q.steer)*min(abs(q.steer),h*B.keyFall)
 }
 const v=q.v,hc=mix(B.cgH[0],B.cgH[1],q.tuck),b=mix(B.cgB[0],B.cgB[1],q.tuck);
 const grade=(height(q.s+1)-height(q.s-1))*.5,hpp=height(q.s+1)-2*height(q.s)+height(q.s-1);
 const gz=clamp(G0+v*v*hpp,.4*G0,1.7*G0);      // crests lighten the bike, dips load it
 const xc=q.x-hc*sin(q.lean),verge=sm(B.verge,B.rail,abs(xc)),mu=mix(B.mu,B.muVerge,verge);
 const w=sm(0,.14,q.pitch);                    // front wheel off the ground
 // ---- lean ----
 const leanStatic=atan(v*v*B.lock/G0),cap=min(B.leanCap,leanStatic,atan(mu*B.leanGrip*gz/G0));
 let want=q.steer*cap;
 if(B.assist>0){
  const f=B.assist*sm(6,14,v);
  want+=f*(atan(v*v*kappaRoad(q.s+B.look*v)/G0)-atan(v*q.e/(G0*B.alignT)))
 }
 want*=1-.3*q.fb*sm(.15,.5,abs(q.lean));        // front brake stands the bike up
 want=clamp(want,-cap,cap);
 const rate=mix(B.leanRate[0],B.leanRate[1],q.tuck)/(1+(v/B.gyroV)**2)*(1-.75*w);
 const acc=clamp(B.leanW*B.leanW*(want-q.lean)-2*B.leanZ*B.leanW*q.leanV,-B.leanAcc,B.leanAcc);
 q.leanV=clamp(q.leanV+acc*h,-rate,rate);q.lean+=q.leanV*h;
 const hard=min(B.leanCap+.05,leanStatic+.03);  // low-speed balance: lean can never exceed what the speed supports
 if(abs(q.lean)>hard){q.lean=sign(q.lean)*hard;if(q.leanV*q.lean>0)q.leanV=0}
 const kLean=clamp(G0*tan(q.lean)/max(v*v,4),-B.lock,B.lock);
 const kap=mix(q.steer*B.lock,kLean,sm(1.5,5,v)),alat=v*v*kap;
 // ---- slipstream ----
 let draft=0;
 if(others)for(const o of others){const d=o.s-q.s;if(d>1.5&&d<B.draftLen)draft=max(draft,(1-d/B.draftLen)*max(0,1-abs(o.x-q.x)/B.draftW)*(o.hole||.7))}
 q.draft=ease(q.draft,draft*sm(18,40,v),3,h);
 // ---- gearbox and engine ----
 q.shift=max(0,q.shift-h);
 let ratio=B.ratios[q.gear-1],wrpm=v/B.rw*ratio*60/TAU;
 if(!q.shift){
  const up=mix(B.shiftCruise,B.shiftUp,clamp(q.thr/.6));
  if(q.thr>.15&&wrpm>up&&q.gear<6){q.gear++;q.shift=B.shiftT;q.shiftDir=1}
  else if(q.gear>1&&wrpm*B.ratios[q.gear-2]/ratio<(q.thr>.9?B.kick:B.shiftDown)){q.gear--;q.shift=B.shiftT*1.6;q.shiftDir=-1}
  ratio=B.ratios[q.gear-1];wrpm=v/B.rw*ratio*60/TAU
 }
 const erpm=max(wrpm,q.gear===1?B.idle+q.thr*(B.launch-B.idle):B.idle);
 const Te=erpm>B.limit?0:q.thr*torqueAt(erpm),eb=(1-q.thr)*(B.eb0+B.eb1*erpm)*sm(1800,3200,wrpm);
 let Fe=(Te-eb)*ratio*B.eff/B.rw;if(q.shift&&q.shiftDir>0)Fe=min(Fe,0);
 q.rpm=ease(q.rpm,min(B.limit,erpm)+(q.shift&&q.shiftDir<0?500:0),18,h);
 // ---- resistance ----
 const cdA=mix(B.cdA[0],B.cdA[1],q.tuck)+B.cdBrake*q.fb*(1-q.tuck);
 const Fd=.6*cdA*(1-B.draftGain*q.draft)*v*v+(v>.2?B.crr*m*G0:0)+m*G0*grade+verge*m*B.vergeDrag*sm(0,3,v);
 // ---- wheelie limiter: past the soft angle the rider rolls off toward the balance thrust ----
 const cT=cos(q.pitch),sT=sin(q.pitch),hT=hc*cT+b*sT,bT=b*cT-hc*sT;
 // The more the bike is leaned the lower the front is allowed to rise; past about 25° it stays down.
 const wl=1-sm(.1,.45,abs(q.lean));
 if(wl<1||q.pitch>B.whSoft)Fe=min(Fe,max(0,m*gz*bT/hT*(1+B.whP*((B.whCap-.06)*wl-q.pitch)-B.whD*q.pitchV))+Fd);
 // ---- brakes ----
 const fade=sm(0,.5,v);
 let Fbf=q.fb*m*B.brakeF*fade,Fbr=q.rb*m*B.brakeR*fade;
 let a0=(Fe-Fbf-Fd)/m;
 const aStop=gz*(L-b)/hc*B.stopK;                // rear wheel lifts beyond this
 if(-a0>aStop){Fbf=max(0,Fbf-m*(-a0-aStop));a0=(Fe-Fbf-Fd)/m}
 // the rear brake only does what the lightened rear tyre can hold
 const spinB=Fbr>mu*m*clamp(gz*(L-b)+a0*hc,0,gz*L)/L;
 Fbr=min(Fbr,mu*m*clamp(gz*(L-b)+a0*hc,0,gz*L)/L*.9);a0-=Fbr/m;
 q.stoppie=ease(q.stoppie,sm(.8,1,-a0/aStop)*(1-sm(.2,.45,abs(q.lean))),9,h);
 // ---- loads and the grip circle, front and rear ----
 const Nf=(1-w)*clamp(m*(gz*b-a0*hc)/L,0,m*gz),Nr=m*gz-Nf;
 const capF=mu*Nf,capR=mu*Nr,Fy=m*abs(alat);
 let Fxf=-min(Fbf,capF),Fxr=clamp(Fe-Fbr,-capR,capR);
 const lockF=Fbf>capF,spinR=abs(Fe-Fbr)>capR||spinB;
 const room=(f,r)=>sqrt(max(0,capF*capF-f*f))+sqrt(max(0,capR*capR-r*r));
 if(Fy>room(Fxf,Fxr)){
  // Rider aids: ease brake and throttle until the tyres can carry the corner (mostly)
  let lo=0,hi=1;for(let i=0;i<7;i++){const k=(lo+hi)*.5;if(Fy>room(Fxf*k,Fxr*k))hi=k;else lo=k}
  const k=mix(1,lo,B.aids);Fxf*=k;Fxr*=k
 }
 const rm=room(Fxf,Fxr),over=Fy/(rm+1),fy=min(1,1/over);
 const rF=sqrt(max(0,capF*capF-Fxf*Fxf)),uF=capF>1?hypot(Fxf,Fy*fy*rF/(rm+1))/capF:0,uR=capR>1?hypot(Fxr,Fy*fy*(rm-rF)/(rm+1))/capR:0;
 q.useF=ease(q.useF,min(1.5,uF*max(1,over)),20,h);q.useR=ease(q.useR,min(1.5,uR*max(1,over)),20,h);q.over=over;q.nf=Nf/(m*gz);
 // Past the limit a slide builds: recoverable while small, a lowside when it reaches 1.
 const leaned=sm(.14,.35,abs(q.lean)),ex=clamp(over-B.slideDead,0,1.5)*leaned,loadR=min(1,2.2*Nr/(m*gz));
 const wF=(Fxf/(capF+1))**2+.3+(lockF?1:0),wR=((Fxr/(capR+1))**2+(spinR?1:0))*loadR+.2;
 q.slideF=max(0,q.slideF+h*(ex>0?B.slideK*ex*wF/(wF+wR):-B.slideRec));
 q.slideR=max(0,q.slideR+h*(ex>0?B.slideK*ex*wR/(wF+wR):-B.slideRec)+h*(spinR?leaned*.5:0));
 q.drift=ease(q.drift,sign(q.lean)*(min(.5,.42*q.slideR+.09*leaned*sm(.96,1.2,uR*max(1,over)))-.12*q.slideF),7,h);
 if(q.slideF>=1||q.slideR>=1){bikeCrash(q);if(q.crash)return;q.slideF=min(q.slideF,1);q.slideR=min(q.slideR,1)}
 // ---- longitudinal ----
 const ax=(Fxr+Fxf-Fd)/m-2.6*(q.slideF+q.slideR)*sm(0,2,v);
 // ---- wheelie ----
 const M=m*(ax*hT-gz*bT);
 if(q.pitch>0||M>0){
  q.pitchV+=h*(M/(m*(b*b+hc*hc)*B.pitchK)-B.whDamp*q.pitchV);q.pitch+=h*q.pitchV;
  if(q.pitch>B.whCap){q.pitch=B.whCap;q.pitchV=min(0,q.pitchV)}
  if(q.pitch<=0){q.land=min(1,-q.pitchV);q.pitch=0;q.pitchV=0}
 }
 q.v=max(0,v+ax*h);if(q.v<.05&&q.thr<.02)q.v=0;
 q.ax=ease(q.ax,ax,12,h);q.ay=alat*fy;q.dive=ease(q.dive,clamp(-ax/12,-.6,1),8,h);
 // ---- path ----
 q.kap=kap*fy*(1-.45*w);
 const sd=q.v*cos(q.e)/max(.5,1-q.x*kr);
 q.e+=h*(q.v*q.kap-kr*sd);q.x+=h*q.v*sin(q.e);q.s+=h*sd;q.odo+=h*q.v;
 if(abs(xc)>B.verge)q.off+=h;
 // ---- guard rail ----
 const xn=bikeContact(q);
 if(abs(xn)>B.rail){
  const side=sign(xn),into=q.v*sin(q.e)*side;
  q.x-=xn-B.rail*side;
  if(into>5.5){q.v*=.8;bikeCrash(q)}
  if(!q.crash){if(q.hit<=0){q.v*=.86;q.hit=1}q.e=-side*min(.05,abs(q.e)*.5);q.lean*=.6;q.leanV=0;q.steer*=.4}
 }
}
// Gamepad → the same action object the keyboard makes. Standard mapping.
function padAction(p,dead=.12){
 if(!p||!p.axes)return null;
 const b=i=>p.buttons[i]?(typeof p.buttons[i]==='number'?p.buttons[i]:p.buttons[i].value||+p.buttons[i].pressed):0;
 let x=p.axes[0]||0;x=abs(x)<dead?0:sign(x)*(abs(x)-dead)/(1-dead);
 if(b(14)>.5)x=-1;if(b(15)>.5)x=1;
 return {steer:sign(x)*abs(x)**1.5,gas:max(b(7),b(12)>.5?1:0),brake:b(6),rear:max(b(0),b(13)>.5?1:0),tuck:b(5)>.5||b(1)>.5||b(4)>.5,cam:b(3)>.5,start:b(9)>.5,restart:b(8)>.5}
}
