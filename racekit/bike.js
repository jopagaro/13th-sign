// ---------- racekit: the player on the motorcycle (ROUTE.player:'bike') ----------
// The single-track model and the live rider rig of wt-game/bike, with two changes: BK.grip gives the corners race pace, and the rail
// follows the road's own width. `drive` lets it stand in for the car inside raceStep: r.s r.x r.v r.vel and the rest mean the same as
// for the car, so contacts, HUD, map, sound and recovery need not know which one it is. Not used at all when the player drives the car.
const BIKE=(()=>{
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
  grip:2.9,           // racekit: cornering force for a given lean, times the real figure, so the bike lives at the kit's race pace
  slideK:1.2,slideDead:1.2,slideRec:2.2,aids:1,
  arcade:1,            // cornering slides scrub speed but never throw the rider off; only hard knocks do
  bars:0,slideTurn:.75, // turn the handlebars add of their own; extra turn with the rear brake (Space) held, a power slide
  // lean
  leanCap:52*PI/180,lock:1/3.2,
  leanRate:[2.8,1.8],leanAcc:24,leanW:7.5,leanZ:.95,gyroV:95,
  keyRise:4,keyFlip:7,keyFall:6,
  assist:1,look:.32,alignT:1.4,
  // wheelie
  whSoft:.16,whCap:.38,whP:6,whD:1.3,whDamp:.6,
  // road edge
  vergeDrag:5,
  crashDecel:6.5,
  thrown:13            // m/s lost in one blow that puts the rider off
 };
 const kappaRoad=s=>heading(s+.5)-heading(s-.5);
 function torqueAt(rpm){
  const T=BK.torque;if(rpm<=T[0][0])return T[0][1];
  for(let i=1;i<T.length;i++)if(rpm<=T[i][0]){const [a,b]=T[i-1],[c,d]=T[i];return mix(b,d,(rpm-a)/(c-a))}
  return 0
 }
 function bikeFresh(s=0,x=0){return {s,x,e:0,v:0,lean:0,leanV:0,pitch:0,pitchV:0,stoppie:0,gear:1,rpm:BK.idle,shift:0,shiftDir:0,heat:0,hot:0,cut:0,
  thr:0,fb:0,rb:0,tuck:0,steer:0,slideF:0,slideR:0,drift:0,useF:0,useR:0,over:0,crash:0,crashSide:1,crashes:0,safe:0,hit:0,rail:0,kk:0,
  draft:0,ax:0,ay:0,kap:0,off:0,odo:0,land:0,dive:0,nf:.5}}
 const bikeContact=q=>q.x-mix(BK.cgH[0],BK.cgH[1],q.tuck)*sin(q.lean);
 function bikeCrash(q){if(q.crash||q.safe>0)return;q.crash=.0001;q.crashSide=sign(q.lean)||sign(q.e)||1;q.crashes++}
 // r-drive: the rider's own shifts. Up at the shift light (from BK.shiftUp-300 to the limiter: PERFECT, a shorter cut and a small kick),
 // early and it bogs, on the limiter and it bounces; down only when the lower gear has room under the limiter (else OVER-REV, refused)
 const CUTB={PERFECT:.045,GOOD:.075,EARLY:.09,LATE:.1};
 function manualBox(q,h,a,v,wrpm){
  const B=BK,up=!!a.up,dn=!!a.down,shift=B.shiftUp-300;
  if(!q.launched){if((a.t||0)<.05&&q.pre)GEARBOX.launch(q,q.rpm,[B.launch-1000,B.launch+1400],B.limit,a.t||0);else q.launched=1}
  if(up&&!q.upWas)q.req=1;if(dn&&!q.dnWas)q.req=-1;q.upWas=up;q.dnWas=dn;
  q.deny=max(0,(q.deny||0)-h);q.blip=max(0,(q.blip||0)-3*h);
  if(!q.req||q.shift>.02)return;
  const w=max(wrpm,q.gear===1?B.idle+q.thr*(B.launch-B.idle):0);
  if(q.req>0&&q.gear<6){const g=GEARBOX.grade(w,shift,B.limit,q.cut);q.gear++;q.shift=CUTB[g];q.shiftDir=1;q.sq=g;q.sqAt=a.t||0;q.ups=(q.ups||0)+1;if(g==='PERFECT'){q.perfect=(q.perfect||0)+1;q.v+=.25}}
  else if(q.req<0&&q.gear>1){if(wrpm*B.ratios[q.gear-2]/B.ratios[q.gear-1]>B.limit+150){q.deny=.5;q.sq='OVER-REV';q.sqAt=a.t||0}else{q.gear--;q.shift=B.shiftT*1.6;q.shiftDir=-1;q.blip=1;q.sq='';q.downs=(q.downs||0)+1}}
  q.req=0
 }
 function bikeStep(q,h,a,others,rail=4.96,extra=0){
  const B=BK,GL=G0*B.grip,edge=rail-.42,m=B.mass,L=B.L;
  q.safe=max(0,q.safe-h);q.hit=max(0,q.hit-2*h);q.rail=max(0,q.rail-h);q.land=max(0,q.land-3*h);
  const kr=kappaRoad(q.s);
  if(q.crash>0){
   // Lowside: bike and rider slide on, scrubbing speed, then are put back on the road
   q.crash+=h;q.v=max(0,q.v-B.crashDecel*h);q.lean=ease(q.lean,q.crashSide*1.36,7,h);q.leanV=0;
   q.pitch=ease(q.pitch,0,9,h);q.pitchV=0;q.thr=q.fb=q.rb=0;q.tuck=ease(q.tuck,0,6,h);q.drift=ease(q.drift,q.crashSide*.5,3,h);
   q.rpm=ease(q.rpm,B.idle,4,h);q.slideF=q.slideR=1;q.ax=-B.crashDecel;q.ay=0;
   const sd=q.v*cos(q.e)/max(.5,1-q.x*kr);q.e-=h*kr*sd;q.x+=h*q.v*sin(q.e);q.s+=h*sd;q.odo+=h*q.v;
   if(abs(q.x)>rail){q.x=rail*sign(q.x);q.e*=.5;q.v*=.97}
   // fix-clipping: as the slide dies the bike is drawn in off the rail, so the restart below no longer snaps it up to 1 m sideways
   if(q.crash>.8&&abs(q.x)>rail-1)q.x+=(sign(q.x)*(rail-1)-q.x)*min(1,h*2.2);
   if(q.v<.6&&q.crash>1.3||q.crash>4.5){
    q.x=clamp(q.x,1-rail,rail-1);q.e=0;q.v=0;q.lean=0;q.gear=1;q.crash=0;q.slideF=q.slideR=0;q.drift=0;q.safe=1.6;q.steer=0}
   return
  }
  // ---- controls ----
  const thrIn=clamp(a.gas===true?1:+a.gas||0),fbIn=clamp(a.brake===true?1:+a.brake||0),rbIn=clamp(a.rear===true?1:+a.rear||0);
  q.thr=ease(q.thr,thrIn,thrIn>q.thr?7:15,h);q.fb=ease(q.fb,fbIn,fbIn>q.fb?9:16,h);q.rb=ease(q.rb,rbIn,12,h);
  q.tuck=ease(q.tuck,(a.tuck?1:0)*(1-.85*q.fb),5,h);
  q.kk=a.steer!==undefined?min(1,abs(a.steer)):abs((a.right||0)-(a.left||0));   // how hard the rider is steering
  if(a.steer!==undefined)q.steer=ease(q.steer,clamp(a.steer,-1,1),14,h);
  else{
   const k=(a.right||0)-(a.left||0);
   if(k)q.steer=clamp(q.steer+k*h*(q.steer*k<0?B.keyFlip:B.keyRise),-1,1);
   else q.steer-=sign(q.steer)*min(abs(q.steer),h*B.keyFall*(1+4*sm(0,.3,q.rail)))   // after a rail touch the bars come back to centre faster
  }
  const v=q.v,hc=mix(B.cgH[0],B.cgH[1],q.tuck),b=mix(B.cgB[0],B.cgB[1],q.tuck);
  const grade=(height(q.s+1)-height(q.s-1))*.5,hpp=height(q.s+1)-2*height(q.s)+height(q.s-1);
  const gz=clamp(G0+v*v*hpp,.4*G0,1.7*G0);      // crests lighten the bike, dips load it
  const xc=q.x-hc*sin(q.lean),verge=sm(edge,rail,abs(xc)),mu=mix(B.mu,B.muVerge,verge);
  const w=sm(0,.14,q.pitch);                    // front wheel off the ground
  // ---- lean ----
  const leanStatic=atan(v*v*B.lock/GL),cap=min(B.leanCap,leanStatic,atan(mu*B.leanGrip*gz/G0));
  let want=q.steer*cap;
  if(B.assist>0){
   const f=B.assist*sm(6,14,v);
   want+=f*(atan(v*v*kappaRoad(q.s+B.look*v)/GL)-atan(v*q.e/(GL*B.alignT)))
  }
  want*=1-.3*q.fb*sm(.15,.5,abs(q.lean));        // front brake stands the bike up
  want=clamp(want,-cap,cap);
  const rate=mix(B.leanRate[0],B.leanRate[1],q.tuck)/(1+(v/B.gyroV)**2)*(1-.75*w);
  const acc=clamp(B.leanW*B.leanW*(want-q.lean)-2*B.leanZ*B.leanW*q.leanV,-B.leanAcc,B.leanAcc);
  q.leanV=clamp(q.leanV+acc*h,-rate,rate);q.lean+=q.leanV*h;
  const hard=min(B.leanCap+.05,leanStatic+.03);  // low-speed balance: lean can never exceed what the speed supports
  if(abs(q.lean)>hard){q.lean=sign(q.lean)*hard;if(q.leanV*q.lean>0)q.leanV=0}
  const kLean=clamp(GL*tan(q.lean)/max(v*v,4),-B.lock,B.lock);
  // arcade: the bars add some turn of their own, more with the rear brake held (a power slide); past the tyres' grip it scrubs speed instead
  const kap=clamp(mix(q.steer*B.lock,kLean,sm(1.5,5,v))+(B.arcade?q.steer*B.lock*(B.bars+B.slideTurn*q.rb)*sm(5,15,v):0),-B.lock,B.lock),alat=v*v*kap;
  // ---- slipstream ----
  let draft=0;
  if(others)for(const o of others){const d=o.s-q.s;if(d>1.5&&d<B.draftLen)draft=max(draft,(1-d/B.draftLen)*max(0,1-abs(o.x-q.x)/B.draftW)*(o.hole||.7))}
  q.draft=ease(q.draft,draft*sm(18,40,v),3,h);
  // ---- gearbox and engine ----
  q.shift=max(0,q.shift-h);
  let ratio=B.ratios[q.gear-1],wrpm=v/B.rw*ratio*60/TAU;
  // r-drive: in manual (a.manual, the player's own keys) the rider changes gear (manualBox); the automatic below is unchanged
  if(a.manual){manualBox(q,h,a,v,wrpm);ratio=B.ratios[q.gear-1];wrpm=v/B.rw*ratio*60/TAU}
  else if(!q.shift){
   const up=mix(B.shiftCruise,B.shiftUp,clamp(q.thr/.6));
   if(q.thr>.15&&wrpm>up&&q.gear<6){q.gear++;q.shift=B.shiftT;q.shiftDir=1}
   else if(q.gear>1&&wrpm*B.ratios[q.gear-2]/ratio<(q.thr>.9?B.kick:B.shiftDown)){q.gear--;q.shift=B.shiftT*1.6;q.shiftDir=-1}
   ratio=B.ratios[q.gear-1];wrpm=v/B.rw*ratio*60/TAU
  }
  const erpm=max(wrpm,q.gear===1?B.idle+q.thr*(B.launch-B.idle):B.idle),lim=a.manual&&q.hot?B.shiftUp-300:B.limit;
  let Te=erpm>lim?0:q.thr*torqueAt(erpm);const eb=(1-q.thr)*(B.eb0+B.eb1*erpm)*sm(1800,3200,wrpm);
  if(a.manual){
   // the limiter's bounce, heat (GEARBOX.heat: limp at 60% with the limiter at the shift point) and the launch
   if(erpm>=lim)q.cut=1;else if(erpm<lim-200)q.cut=0;if(q.cut)Te=0;
   GEARBOX.heat(q,h,q.cut&&q.thr>.1,erpm>=B.shiftUp,q.thr);if(q.hot)Te*=.6;
   if(q.launchT>0){q.launchT-=h;extra+=(q.launchK-1)*8}   // the launch as a push of its own: more torque would only lift the front
  }else{q.cut=0;q.heat=max(0,(q.heat||0)-.14*h);if(q.hot&&q.heat<.38)q.hot=0}
  let Fe=(Te-eb)*ratio*B.eff/B.rw;if(q.shift&&q.shiftDir>0)Fe=min(Fe,0);
  q.rpm=a.manual?ease(q.rpm,min(lim,erpm)+(q.shift&&q.shiftDir<0?500:0)+700*(q.blip||0)-(q.cut?150:0),22,h):ease(q.rpm,min(B.limit,erpm)+(q.shift&&q.shiftDir<0?500:0),18,h);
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
  const capF=mu*Nf,capR=mu*Nr,Fy=m*abs(alat)/B.grip;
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
  if(B.arcade){q.slideF=min(q.slideF,.9);q.slideR=min(q.slideR,.9)}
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
  q.v=max(0,v+(ax+extra)*h);if(q.v<.05&&q.thr<.02)q.v=0;
  q.ax=ease(q.ax,ax,12,h);q.ay=alat*fy;q.dive=ease(q.dive,clamp(-ax/12,-.6,1),8,h);
  // ---- path ----
  q.kap=kap*fy*(1-.45*w);
  const sd=q.v*cos(q.e)/max(.5,1-q.x*kr);
  q.e+=h*(q.v*q.kap-kr*sd);
  // For about half a second after a rail touch, a rider who is not steering has the heading eased back along the road, so a keyboard rider settles instead of ping-ponging between the rails. Steering (full lock away) is untouched
  if(q.rail>0)q.e*=exp(-8*h*sm(0,.3,q.rail)*(1-q.kk));q.x+=h*q.v*sin(q.e);q.s+=h*sd;q.odo+=h*q.v;
  if(abs(xc)>edge)q.off+=h;
  // ---- guard rail ----
  const xn=bikeContact(q);
  if(abs(xn)>rail){
   const side=sign(xn),into=q.v*sin(q.e)*side;q.rail=.6;
   q.x-=xn-rail*side;
   if(into>(B.arcade?24:7)){q.v*=.8;bikeCrash(q)}
   // Only a bike running into the rail is knocked off it: speed, a heading turned back along it, and the lean and bars that point at it.
   // Leaning away swings the tyres out towards the rail for a moment; that is not a hit, and the lean and bars away are left alone, so full lock always rides off it
   if(!q.crash&&into>0){if(q.hit<=0){q.v*=.86;q.hit=1}q.e=-side*min(.05,abs(q.e)*.5);if(q.lean*side>0){q.lean*=.6;q.leanV=min(0,q.leanV*side)*side}if(q.steer*side>0)q.steer*=.4}
  }
 }
 // ---------- in the race ----------
 // One step in place of the car's. Whatever the race did to r since the last step (a hit, a shove, the run-out after the flag) is carried into the bike first.
 function drive(r,h,a,ended){
  const p=r.p,o=r.po||{s:r.s,x:r.x,v:r.v,vel:r.vel},dv=o.v-r.v,live=!ended&&!p.crash&&!(p.safe>0);
  p.s+=r.s-o.s;p.x+=r.x-o.x;p.v=max(0,p.v-dv);
  if(r.vel!==o.vel)p.kick=r.vel;
  if(live&&dv>BK.thrown)bikeCrash(p);
  else if(live&&dv>2)p.slideR=min(.6,p.slideR+.3*sm(.2,.8,abs(p.lean)));   // a nudge while banked unsettles it
  if(p.kick){p.x+=p.kick*h;p.kick*=exp(-5*h);if(abs(p.kick)<.05)p.kick=0}
  const rail=(RT.halfAt?RT.halfAt(p.s):4.61)+.35,gas=clamp(+a.gas||0),brake=clamp(+a.brake||0);let k=(a.right||0)-(a.left||0);
  if(ended){p.safe=1;k*=.35;if(p.v<.6)p.v=0}   // the run is over: roll over to the kerb gently, nobody falls off now
  // half-way values come from a stick: follow it directly instead of ramping up as for a key
  p.stick=k%1?1:k?p.stick:0;
  const act={gas,brake,rear:a.slide?(BK.arcade?.4:1):0,left:a.left,right:a.right,tuck:gas>.9&&!brake&&p.v>29&&abs(p.lean)<.45,
   manual:GEARBOX.on(a,ended),up:a.up,down:a.down,t:r.time};   // r-drive: the player's manual box
  if(p.stick)act.steer=sign(k)*abs(k)**1.2;
  const boost=!!a.boost&&r.boost>0&&p.v>8&&gas>0&&!brake&&!p.crash;
  r.fire=ease(r.fire,+boost,10,h);r.boost=clamp(r.boost+(boost?-.26:.012)*h);
  // cruise: never past the far edge of the parking zone
  if(RT.park&&!ended){const need=p.v*p.v/(2*max(.6,RT.park.to-1-p.s));if(need>7||p.s>RT.park.to-2)p.v=max(0,p.v-h*(min(20,need*1.12)+(p.s>RT.park.to-2?14:0)))}
  const was=p.crash,hit=p.hit;
  bikeStep(p,h,act,r.tr.length?r.ents:r.o,rail,(boost?7.5*(1-sm(60,80,p.v)):0)+(p.shift?0:3.2*p.thr*(1-sm(18,42,p.v))*sm(0,2,p.v+p.thr)));
  if(p.crash&&!was||p.hit>hit)r.damage=1;else r.damage=max(0,r.damage-2*h);
  r.s=p.s;r.x=bikeContact(p);r.v=p.v;r.vel=p.v*sin(p.e);r.yaw=p.e+p.drift;r.turn=p.steer;r.roll=0;
  r.brake=max(p.fb,p.rb);r.gear=p.gear;r.rpm=p.rpm;r.shift=p.shift;
  for(const k of ['heat','hot','cut','sq','sqAt','deny','blip','perfect','ups','downs','heatMax','hotN','launchQ'])r[k]=p[k];   // r-drive: for the HUD and sound
  r.skid=p.crash?1:clamp((max(p.useF,p.useR)-.95)*4+p.slideF+p.slideR);
  r.po={s:r.s,x:r.x,v:r.v,vel:r.vel}
 }
 // ---------- how it looks: matrices for the bike and the rider, and the cameras ----------
 const GEAR=[.07,.07,.085];                    // black leathers
 function figure(t,S){
  const p=S.p,lean=p.lean+sign(p.lean)*(.1*min(1,p.slideF)+.06*min(1,p.slideR)),still=1-sm(.3,2.5,p.v);
  const P={tuck:p.tuck,up:clamp(p.fb*1.3)*sm(6,20,p.v),side:sign(p.lean)*sm(.17,.8,abs(p.lean))*(p.crash?0:1),lean,look:clamp(p.lean*.5+p.kap*9,-.5,.5),foot:still,wind:sm(2,28,p.v),t,wheelie:sm(0,.3,p.pitch)};
  return {P,M:bikePose({lean,pitch:p.pitch,stoppie:p.stoppie,dive:p.dive-.5*p.land,steer:clamp(atan(BK.L*p.kap)*1.2-.03*p.leanV*sm(4,18,p.v),-.5,.5),dist:p.odo},riderPose(P))}
 }
 // another rider, from what the race knows about them
 function rival(t,s,v,lean,brake){
  const gas=v>30&&brake<.2&&abs(lean)<.3;
  return bikePose({lean,pitch:0,stoppie:0,dive:brake*.5,steer:0,dist:s},riderPose({tuck:gas?1-abs(lean)*2:.25,up:brake*sm(6,20,v),side:sign(lean)*sm(.17,.8,abs(lean)),lean,look:clamp(lean*.5,-.5,.5),foot:1-sm(.3,2.5,v),wind:sm(2,28,v),t}))
 }
 function view(t,S,mode,fig,root){
  const p=S.p,{s,x,e,v}=p,lean=clamp(fig.P.lean,-.95,.95),sl=sin(lean),go=t>=21,extra=go?0:1-sm(19.56,21,t);
  const shake=(S.damage*.05+p.land*.03+.012*min(1,p.slideF+p.slideR))*sin(t*83)+(p.crash?.04*sin(t*61):0),hd=heading(s+15)-heading(s);
  if(mode===2){
   const low=tunnelAt(s,(a,b)=>sm(a-82,a-33,s)*(1-sm(b+12,b+67,s)));return camera(at(s-9,x*.55,14.3-10.2*low),at(s+4,x*.46,.16),57,-.1*lean,.24)
  }
  if(mode===3){
   // from inside the helmet; the eye banks most of the way with the bike
   const M=fig.M,head=mm(root,mm(M[21],mm(M[22],M[33]))),yaw=fig.P.look;
   return camera(mv(head,[0,-.2+.1*p.tuck,.06]).slice(0,3),add(at(s+24,x+24*tan(clamp(e+p.drift*.5,-.6,.6))+13*tan(yaw),-3.3+2.2*p.tuck+3.2*sin(p.pitch)),[0,0,shake]),74+v*.07,-.65*lean,.06)
  }
  if(mode===1)return camera(at(s-3.5-.006*v,x-1.05*e+.5*sl-.55*hd,1.12-.22*abs(sl)+shake),at(s+9,x+e*1.3+.9*sl+.4*hd,.42),54+v*.12+3*p.tuck,-.5*lean,.12);
  const back=5.5+.02*v-.5*p.tuck+S.fire*.5;
  // fix-clipping: the chase camera's swing is held to 0.6 m past the rail (soft), as for the cars in race.js take()
  let cx=x-1.25*e+.55*sl-.9*hd;if(go){const k=RT.halfAt?RT.halfAt(s-back):4.61,a=abs(cx);if(a>k)cx=sign(cx)*(k+.6*Math.tanh((a-k)/.6))}
  camera(at(s-back,cx-2.6*extra,1.95+.004*v-.3*abs(sl)-.7*extra+shake),at(s+7,x*.86+e*1.1+.55*sl,.42+.4*extra),46+v*.12+3*p.tuck+4*S.fire,-.34*lean,.24)
 }
 const euler=(x,y,z)=>mm(rz(z),mm(ry(y),rx(x)));   // Blender XYZ order, as the stage used
 // ---------- rider rig: the two-bone solve of the Blender stage, run live ----------
 function limb(i,a,b){
  // part i stretched from a to b; the rest roll is carried over by the shortest rotation
  const o=pts[i].rest,d=sub(b,a),z0=unit([o[8],o[9],o[10]]),z1=unit(d),c=cross(z0,z1),cd=dot(z0,z1),k=1/(1+cd+1e-6);
  const rot=v=>add(add(mul(v,cd),cross(c,v)),mul(c,dot(c,v)*k));
  return [...rot([o[0],o[1],o[2]]),0,...rot([o[4],o[5],o[6]]),0,...d,0,...a,1]
 }
 function joint(p1,p2,pole,r1,r2){
  const u0=sub(p2,p1),d=hypot(...u0),u=mul(u0,1/d),v=unit(sub(pole,mul(u,dot(pole,u)))),a=(r1*r1+d*d-r2*r2)/(2*d);
  return add(p1,add(mul(u,a),mul(v,sqrt(max(.00009,r1*r1-a*a)))))
 }
 const HIPS=[0,-.303,.861],footDown=[.99396,.10978,0,0,-.10978,.99396,0,0,0,0,1,0,-.275,-.213,.086,1]; // left boot on the ground
 // P: tuck 0..1, up 0..1 (sat up under braking), side -1..1 (hang-off, + right), lean (rad, bike lean),
 // look (rad, + right), foot 0..1 (left foot down), wind 0..1, t (s)
 function riderPose(P){
  const M={},side=P.side,ab=abs(side),tuck=P.tuck,up=P.up*(1-tuck);
  const tk=.80+.31*tuck-.3*up-.04*ab+.05*(P.wheelie||0);
  const hips=[side*.105,-.303-.03*tuck+.03*up,.861-.01*ab];
  const twist=mm(rz(-side*.2),ry(side*.17)),body=mm(twist,rx(-tk));
  const B=p=>add(hips,mv(body,p).slice(0,3));
  M[40]=mm(tr(hips),body);M[44]=tr(sub(hips,HIPS));
  const n1=B([0,0,.435]);
  const h=add(add(n1,mv(twist,[0,.078+.058*tuck-.02*up,.157-.066*tuck+.01*up]).slice(0,3)),[side*.035,0,-.02*ab]);
  M[33]=mm(tr(h),euler(-.06-.056*tuck+.1*up,-P.lean*.55-side*.06,-P.look));
  M[70]=limb(70,n1,sub(h,[0,0,.045]));
  M[38]=mm(tr([0,-.091,-.067]),euler(.14-1.5*P.wind+.05*sin(P.t*11)*P.wind,.044+P.lean*.5+.04*cos(P.t*11.1)*P.wind,0));
  for(const s of [-1,1]){
   const L=s<0,arm=L?46:49,leg=L?52:55,inside=s*side>0?ab:0;
   const sh=B([s*.146,.006,.39]),grip=[s*.263,.361,.919];
   const el=joint(sh,grip,[s*(.49-.22*tuck+.25*inside),-.73,-.93-.4*inside],.286,.282);
   M[arm]=limb(arm,sh,el);M[arm+1]=limb(arm+1,el,grip);
   const hip=add(hips,[s*.099,0,0]),down=L?P.foot:0;
   const boot=lerp([s*.227,-.301,.475],[s*.275,-.213,.086],down);
   const kn=joint(hip,boot,[s*(.26+1.15*inside),1,.05-.45*inside],.412,.411);
   M[leg]=limb(leg,hip,kn);M[leg+1]=limb(leg+1,kn,boot);
   const r=pts[leg+2].rest,f=L&&down>0?footDown:r,m=r.map((v,i)=>mix(v,f[i],down));
   m[12]=boot[0];m[13]=boot[1];m[14]=boot[2];M[leg+2]=m
  }
  return M
 }
 // Bike frame overrides. q: lean, pitch (wheelie +), stoppie 0..1, dive -1..1, steer (rad), dist (m rolled)
 function bikePose(q,M={}){
  const lift=.085*(1-cos(q.lean));    // round tyre section: keep the contact patch on the road when banked
  const pitch=q.pitch>0?mm(tr([0,-.704,0]),mm(rx(q.pitch),tr([0,.704,0]))):mm(tr([0,.704,0]),mm(rx(-.085*q.stoppie),tr([0,-.704,0])));
  M[21]=mm(tr([0,0,lift]),mm(ry(q.lean),pitch));
  M[22]=mm(tr([0,-.704,.304]),mm(rx(-.024*q.dive),tr([0,.704,-.304-.012*abs(q.dive)])));
  M[23]=mm(pts[23].rest,rz(-q.steer));
  const spin=rx(-q.dist/.304);M[24]=mm(pts[24].rest,spin);M[25]=spin;
  return M
 }
 const HEAD=[33,35,36,37,38,39,70];            // left out when looking from inside the helmet
 return {BK,G0,GEAR,HEAD,fresh:bikeFresh,step:bikeStep,contact:bikeContact,crash:bikeCrash,drive,figure,rival,view}
})();
