// ---------- r-feel (racing wave, 23 Dec 2026): how a race looks and sounds around the driving ----------
// Drawn, never driven: FEEL reads the race (r, its opponents and traffic) and never writes into it, so raceStep, the pilots and every result stay
// exactly as they were. The one thing it changes is how fast the picture's clock runs for a moment at a close finish (main.js asks scale()); the
// race is stepped at 1/120 s of race time all the same, so a slowed finish is the same finish, only seen slower. #feel=off turns all of it off.
//  - Starts: the grid is staged (a crane down the grid, a low pass by the rear wheel while the engine is blipped and the body rocks on its
//    mounts, then a low shot from behind the starter with both arms up). The starter, one of the cast standing at the kerb ahead of the grid,
//    drops both arms on GO. The lights and the GO are where they always were (t = 21), for the player and the pilots alike.
//  - Drivers: hands turn the wheel (rider.js seat), the inside hand goes to the gear lever on every change of gear (the player's real gearbox,
//    an opponent's from its speed), heads look into the bend ahead and across at a car alongside.
//  - In the race: a beat of camera and sound on an overtake and on a near miss in traffic, air streaks and a slipstream tunnel behind a rival,
//    sparks where two cars rub, a wider lens and blurred edges flat out, dirt on the lens against lamps and the sun, spray on the lens behind a
//    car on a wet road (post.js draws the lens; FX the air).
//  - Finishes: a slow-motion photo finish when it is close, a camera at the line, the car followed round as it coasts to a stop with heat
//    shimmer over the engine; the place and time shown large. Hand-offs (#next) go on exactly as before.
//  - Cameras (C): chase, close, overhead, cockpit, hood, bumper (hood and bumper only in the car).
//  - HUD: callouts (overtake, near miss, slipstream, photo finish, wrong way) and the finish banner, in the gold-on-dark style of ui.js.
const FEEL=(()=>{
 const OFF=/[#&]feel=off\b/.test(location.hash);
 const none={on:false,tick(){},cam(){return null},stage(){return null},bike(){},scene(){},hud(){},post(){return null},scale(){return 1},driver(){return null},rev(){return 0},resultAt:x=>sm(.21,1.25,x)};
 if(OFF)return none;
 const race=RT.mode==='race';
 // races whose story has nobody at the roadside to start them: the lights and the beeps alone
 const NOSTARTER={rivalry:1,pisces:1,leo:1};   // Leo: Bianca's scarf starts it
 const starterOn=race&&!RT.intro&&!NOSTARTER[RT.id]&&RT.starter===true;   // lead 24 Dec: the user asked why a woman starts every race; off unless a page's story puts one there (RT.starter:true)
 const gridFront=()=>max(0,...RT.opponents.map(d=>d.g[0]));
 const halfAt=s=>RT.halfAt?RT.halfAt(s):4.61;
 let S0=null,lastT=null,dt=0,T=0;
 const st={};
 function reset(){Object.assign(st,{gear:1,shiftT:-9,shiftUp:1,launch:-9,draft:0,draftO:null,calls:[],beat:null,rel:new Map(),near:new Map(),drv:new Map(),fin:null,photo:0,wrong:0,lastS:null,wet:0,spray:0,revWas:0})}
 reset();
 // ---- the frame's own bookkeeping (take() calls it first) ----
 function tick(t,S,mode=0){
  st.cam=mode;
  if(S!==S0||lastT===null||t<lastT-.001||t-lastT>1){reset();S0=S;lastT=t}
  dt=clamp(t-lastT,0,.2);lastT=t;T=t;
  if(!RP.on&&t>=21)record(t,S);
  const racing=t>=21;
  if(S.gear!==st.gear){if(racing&&!S.end)st.shiftT=t,st.shiftUp=S.gear>st.gear?1:-1;st.gear=S.gear}
  if(!racing||dt<=0)return;
  if(st.launch<0)st.launch=t;
  if(S.end>0){if(!st.fin)st.fin={t,s:S.s,line:abs(S.s-finish)<70,side:S.x>0?-1:1,won:S.won,jump:S.end>.2,e:S.end,et:t};
   // a story that sets or holds the end clock itself (Leo's walk home, a talk on the kerb) keeps the card as it had it
   else{if(S.end>st.fin.e+1e-6)st.fin.et=t;else if(S.end<2.8&&t-st.fin.et>.3)st.fin.stall=1;st.fin.e=S.end}return}
  // overtakes, both ways
  for(const o of S.o){const rel=S.s-o.s,was=st.rel.get(o);st.rel.set(o,rel);if(was===undefined||S.time<2.5||abs(S.x-o.x)>6.5)continue;
   if(was<0&&rel>=0)call('OVERTAKE',o.d.name,ice,{fov:5.5,side:sign(o.x-S.x)||1,snd:1});
   else if(was>0&&rel<=0)call(o.d.name.toUpperCase()+'  PASSES',null,'#ffb39f',{snd:.5,side:sign(o.x-S.x)||1,quiet:1})}
  // near misses in traffic: by fast, close, untouched
  for(const e of S.tr){if(abs(e.s-S.s)>40){st.near.delete(e);continue}const rel=S.s-e.s,was=st.near.get(e);st.near.set(e,rel);
   if(was!==undefined&&(was<0)!==(rel<0)&&abs(S.x-e.x)<2.75&&abs(S.v-e.v)>9&&S.damage<.3)call('NEAR MISS',null,gold,{fov:3.5,side:sign(e.x-S.x)||1,snd:1,shake:.6})}
  // slipstream: right behind a rival at speed
  let d=0,who=null;for(const o of S.o){const g=o.s-S.s,w=abs(o.x-S.x);if(g>3.2&&g<30&&w<1.6&&S.v>24){const k=sm(30,13,g)*sm(1.6,.5,w)*sm(24,38,S.v);if(k>d){d=k;who=o}}}
  st.draft=ease(st.draft,d,d>st.draft?2.4:4,dt);if(who)st.draftO=who;
  // going back down the road
  if(st.lastS!==null){const back=S.s<st.lastS-.02&&S.v<2&&abs(S.yaw||0)>1.6||abs(S.yaw||0)>1.75;st.wrong=clamp(st.wrong+(back?dt:-2*dt),0,1.5)}st.lastS=S.s;
  // spray on the lens: following a car on a wet road picks it up; it runs off at speed and dries
  const wet=!DAY&&RT.wet!==false;let sp=0;if(wet)for(const o of [...S.o,...S.tr]){const g=(o.s-S.s)*(o.dir||1),w=abs(o.x-S.x);if(g>2.5&&g<18&&w<2.2&&abs(o.v)>9)sp=max(sp,sm(18,5,g)*sm(2.2,.8,w))}
  st.spray=clamp(st.spray+dt*(sp*.9-.12-.004*S.v));if(RT.rain)st.spray=max(st.spray,.55)
 }
 // the finish's own clock: time since the line was crossed, whatever the page does with S.end (Leo, Cancer, Capricorn set it themselves)
 const fu=()=>st.fin?max(0,T-st.fin.t):0;
 function call(text,sub,col,o={}){st.calls.push({text,sub,col,t:T,...o});if(st.calls.length>4)st.calls.shift();if(!o.quiet)st.beat={t:T,fov:o.fov||0,side:o.side||1,shake:o.shake||0};if(o.snd)whoosh(o.side||0,o.snd)}
 // ---- pre-race revs: blips while the grid is shown, then held against the limiter through the count ----
 function rev(t,ph=0){
  if(RT.intro||t>=21.02||t<RT.fly)return 0;
  // in manual the player revs it from the lights (r-drive's prerev): the body follows those revs, not the script
  if(!ph&&S0&&S0.pre&&t>=RT.t0&&typeof GEARBOX==='object'&&GEARBOX.manual){const E=GEARBOX.spec('e911');return clamp((S0.rpm-E.idle)/(E.limit-E.idle))}
  const L=RT.t0-RT.fly,q=t-RT.fly-ph*.13;let v=.08;
  for(const a of [.47,.55,.62,.78])v+=.75*sm(0,.07,q-a*L)*exp(-max(0,q-a*L-.07)/.22);
  const hold=sm(RT.t0-.25,RT.t0+.1,t);v=mix(v,.72+.12*sin(t*23+ph*3)+.06*sin(t*41),hold);
  return clamp(v)
 }
 // ---- the starter: one of the cast at the kerb ahead of the grid ----
 const STARTERS=['f_w2','f_w4','f_w1','f_w3','f_w5','f_m3','f_m1'];
 let starter=null;
 function starterInfo(){
  if(starter!==null)return starter;
  if(!starterOn||!RIDER.stand||!RIDER.who){starter=false;return starter}
  const h=[...RT.id].reduce((a,c)=>a+c.charCodeAt(0),0),list=STARTERS.filter(n=>RIDER.who[n]&&RIDER.who[n].moves);
  if(!list.length){starter=false;return starter}
  const who=list.includes(STARTERS[h%STARTERS.length])?STARTERS[h%STARTERS.length]:list[0],s=gridFront()+12,side=RT.startX>.3?1:-1,   // on the player's own side, so the chase camera has them in view as the lights run
  x=side*(halfAt(s)+.55),p=at(s,x);p[2]+=.12;
  // facing back down the grid, turned a little to the middle of the road
  starter={who,s,x,side,p,hdg:heading(s)+PI+side*.45,clip:RIDER.who[who].I.clips.stand};
  return starter
 }
 function scene(t,S,F){
  if(F.phone)return;
  const q=starterInfo();if(!q||t<RT.fly-.5||t>40)return;
  const d=hypot(...sub(q.p,eye));if(d>150||dot(sub(q.p,eye),fwd)<-2)return;
  const air=RT.airAt(q.s)||[178,.105,.137,.21];
  // both arms up before the count, a pump on each beat, down and forward on GO, then let go
  const up=sm(RT.t0-1.7,RT.t0-1.05,t),drop=sm(20.97,21.13,t),relax=sm(22.4,23.6,t);
  const pump=[19.56,20.04,20.52].reduce((a,b)=>a+pulse((t-b-.05)/.07),0)*(1-drop);
  const w=max(up*(1-drop),drop*(1-relax));
  const arms=w>.005?{w,T:(Sh,Wr,k)=>{const s=k==='L'?-1:1,U=add(Sh,[s*.14,.05,.6-.05*pump]),D=add(Sh,[s*.13,.52,-.2]);return lerp(U,D,drop)},pole:k=>[k==='L'?-1:1,-.4,-.3]}:null;
  RIDER.stand(q.who,mm(tr(q.p),rz(-q.hdg)),[air[0],air[1],air[2],air[3]],{d,near:7,moves:[['stand',t/q.clip[2],1]],arms});
  gl.bindVertexArray(null)
 }
 // ---- cameras ----
 // the grid before the count (take(): no opening on this road): crane, rear wheel, behind the starter. At t0 it cuts to the chase camera.
 function stage(t,x){
  const L=RT.t0-RT.fly,q=(t-RT.fly)/L,g=gridFront(),long=L>=5.5,sq=starterInfo();
  const a=long?.46:.55,b=long?.72:a;
  if(q<a){const k=sm(0,1,q/a)*.62;return [at(g+30-22*k,3.9-7.9*k+x*.4*k,4.7-(g>4?2.7:3.4)*k),at(g*.55+8-6*k,x*.6*(1-k*.5),.75),40+6*k,0,g+30-22*k]}
  if(q<b){const k=(q-a)/(b-a),sd=RT.startX>.3?1:-1,len=ME==='bike'?1.1:2.2;
   return [at(-len-3.6+1.2*k,x+sd*(2.5+.3*k),.62+.05*k),at(-.35*len+.5*k,x-sd*.2,.5),37-3*k,0,-len-3.6+1.2*k]}
  const k=(q-b)/(1-b),sp=sq?sq.s:g+12,sx=sq?sq.x:(RT.startX>.3?1:-1)*4,si=sign(sx)||1;
  // over the starter's shoulder, the cars beyond: a slow push in
  return [at(sp+2.9-.7*k,sx-si*(.55+.2*k),1.62),at(g*.35-2,mix(sx,x,.75),.85),34-4*k,0,sp+2.9-.7*k]
 }
 const shiftCurve=u=>u<0?0:sm(0,.085,u)*(1-sm(.26,.42,u));
 // chase-camera feel and the extra cameras. Returns [pos,look,fov,roll,near] or null to keep take()'s own.
 function cam(t,S,mode,pos,look,f,roll,s,x,h){
  if(RP.on&&S===RP.R)return tvCam(t,S);
  if(S.end>0&&st.fin&&RT.mode!=='cruise')return finishCam(t,S);
  if(t<21||S.end)return null;
  const v=S.v||0,M=surface(s,x,h),loc=p=>{const w=mv(M,p).slice(0,3);return typeof FX==='object'&&FX.on?FX.attach(w):w};
  if(ME==='car'&&mode===4)return [loc([0,.45,1.22]),loc([0,14,.9]),50+v*.09+fovPush(t,v)*.5,0,.05];   // hood (road-props: up behind the cowl, a longer lens: the wings were wide blobs over a sliver of bonnet)
  if(ME==='car'&&mode===5)return [loc([0,2.28,.43]),loc([0,16,.52]),70+v*.13+fovPush(t,v),0,.05];    // bumper
  if(mode===2||mode===3)return null;
  // launch: the camera dips and the lens opens as the car digs in
  const L=t-st.launch,lk=st.launch>0?sm(0,.15,L)*(1-sm(.5,1.7,L))*sm(.2,.6,S.v/12+(action&&action.gas?.5:0)):0;
  // a beat on an overtake or a near miss: the lens kicks open and the camera leans out to the side it happened on
  let bk=0,bs=0,bsh=0;if(st.beat){const u=t-st.beat.t;bk=sm(0,.06,u)*exp(-max(0,u-.06)/.28);bs=st.beat.side;bsh=st.beat.shake}
  const dr=st.draft,rr=sub(at(s,1),at(s,0)),q=t*TAU;
  const shake=bsh*bk*.035*sin(q*21)+dr*.01*sin(q*13.7);
  pos=add(add(pos,mul(rr,-bs*.45*bk+shake)),[0,0,-.28*lk+dr*.006*sin(q*17)]);
  look=add(look,mul(rr,-bs*.25*bk));
  return [pos,look,f+fovPush(t,v)+7*lk+(st.beat?st.beat.fov:0)*bk+2.5*dr,roll+bs*.025*bk,null]
 }
 // a wider lens flat out, on top of fx.js's push
 const fovPush=(t,v)=>3.4*sm(44,64,v);
 function finishCam(t,S){
  const u=fu(),F=st.fin,M=surface(S.s,S.x,S.yaw||0),car=add([M[12],M[13],M[14]],[0,0,ME==='bike'?.8:.62]),half=halfAt(S.s);
  if(F.line&&u<1.6){const P=at(finish+3.2,F.side*(halfAt(finish)+.5),1.05);return [P,car,mix(31,25,sm(0,1.6,u)),0,.24]}
  // round the car as it rolls to a stop: from behind its shoulder to its front quarter, coming down low
  const k=sm(F.line?1.6:0,6.5,u),ang=mix(2.45,.8,k),R=mix(7.2,5.4,k),side=F.side;
  const cx=clamp(S.x+side*R*sin(ang),-(half+.5),half+.5),P=at(S.s+R*cos(ang),cx,mix(1.7,.8,k));
  return [P,add(car,[0,0,-.12*k]),mix(38,31,k),0,.24]
 }
 // the player's bike: the same finish cameras over BIKE.view's
 function bike(t,S){if(S.end>0&&st.fin&&RT.mode!=='cruise'){const c=finishCam(t,S);camera(c[0],c[1],c[2],0,c[4])}}
 // ---- slow motion at a close finish: how fast the picture's clock runs (main.js) ----
 function scale(S,t){
  if(!race||t<21||!S.o.length||RT.photo===false)return 1;
  if(S.end>0)return st.photo?mix(.32,1,sm(.25,1.15,S.end)):1;
  let best=null;for(const o of S.o)if(!best||o.s>best.s)best=o;
  const tp=(finish-S.s)/max(8,S.v),to=(finish-best.s)/max(8,best.v),lead=min(tp,to);
  if(lead>1.15||lead<-.05||abs(tp-to)>.3){st.photo=0;return 1}
  st.photo=1;return mix(.32,1,sm(.35,1.1,lead))
 }
 // ---- drivers (rider.js seat asks): how far the wheel is turned, the head's turn, the hand to the lever ----
 const LEVER=[-.02,.06,.62],LIM=[0,15.4,26,37,48];
 function driver(n,o){
  const S=S0;if(!S||T<RT.fly)return null;const t=T,racing=t>=21;
  if(o.car){
   const e=o.car,ob=Number.isInteger(e.ph)&&S.o[e.ph]&&S.o[e.ph].d.name===e.rider?S.o[e.ph]:null,key=ob||('t'+e.ph);
   let D=st.drv.get(key);if(!D){D={yaw:0,gear:1,shiftT:-9,up:1};st.drv.set(key,D)}
   if(ob&&racing){let g=1;for(let i=1;i<5;i++)if(ob.v>LIM[i]*(ob.v>(D.vw||0)?1:.86))g=i+1;if(g!==D.gear){D.shiftT=t;D.up=g>D.gear?1:-1;D.gear=g}D.vw=ob.v}
   let want=racing?-clamp((heading(e.s+20)-heading(e.s+2))*1.1,-.45,.45):0;
   if(ob&&racing){const ds=S.s-e.s,dx=S.x-e.x;if(abs(ds)<8&&abs(dx)<5.5){const g=sm(-.1,.5,sin(t*1.25+(e.ph||0)*2));want=mix(want,-clamp(atan2(dx,ds+1.5),-1.3,1.3),g)}}
   if(!racing&&ob)want=-.35*sm(RT.t0-1.2,RT.t0-.6,t)*(1-sm(20.7,21,t))*sign(S.x-e.x||1);   // a look across at the player before the off
   D.yaw=ease(D.yaw,want,4.5,dt);
   const u=t-D.shiftT;return {steer:clamp((e.steer||0)*.6,-1,1),yaw:D.yaw,reach:ob?shiftCurve(u):0,lever:[LEVER[0],LEVER[1]+D.up*(.04-.08*sm(.08,.22,u)),LEVER[2]]}
  }
  if(ME!=='car')return null;
  let D=st.drv.get('me');if(!D){D={yaw:0};st.drv.set('me',D)}
  let want=racing&&!S.end?-clamp((heading(S.s+24)-heading(S.s+4))*.7,-.32,.32):0;
  // a rival alongside: glances across, every couple of seconds
  if(racing&&!S.end)for(const ob of S.o){const ds=ob.s-S.s,dx=ob.x-S.x;if(abs(ds)<7&&abs(dx)<5.5){const g=sm(0,.6,sin(t*1.1));want=mix(want,-clamp(atan2(dx,ds+1.2),-1.25,1.25),g);break}}
  if(!racing&&starterInfo())want=-.25*sm(RT.t0-1.5,RT.t0-1,t)*(1-sm(20.9,21.1,t))*starter.side;   // at the starter
  D.yaw=ease(D.yaw,want,5,dt);
  const u=t-st.shiftT;return {yaw:D.yaw,reach:racing?shiftCurve(u):0,lever:[LEVER[0],LEVER[1]+st.shiftUp*(.04-.08*sm(.08,.22,u)),LEVER[2]]}
 }
 // ---- the lens (post.js asks once a frame): [edge blur, dirt, spray, time], [shimmer u, v, radius, strength] ----
 const proj=p=>{const c=mv(VP,p);return c[3]>.3?[c[0]/c[3]*.5+.5,c[1]/c[3]*.5+.5,c[3]]:null};
 function post(t){
  const S=S0;if(!S)return null;const racing=t>=21,v=S.v||0,fin=S.end>0;
  const edge=(racing&&!fin?sm(46,66,v)*.6+.35*(S.fire||0)+.5*(S.n2e||0)+.25*st.draft:0)*(st.cam>=3?.55:1)*(RP.on&&RP.name!=='CHASE'?.2:1);   // the low cameras already rush: less at the edges
  const dirt=DAY?.55:1;
  // shimmer over a hot engine: on the grid and as it stands after the finish (the 911's engine is at the back)
  let hz=[0,0,0,0];
  if(ME==='car'&&(fin||t<21&&t>RT.fly&&!RT.intro)){
   const M=surface(fin?S.s:0,fin?S.x:RT.startX,fin?S.yaw||0:0),p=proj(mv(M,[0,-1.85,1.12]).slice(0,3));
   const k=fin?sm(.6,2.2,S.end)*(1-sm(18,30,v)):.5;
   if(p&&k>0)hz=[p[0],p[1],min(.3,.75*focus/p[2]),k]}
  return [[edge,dirt,st.spray,t%100],hz]
 }
 // ---- sound: a whoosh as a car goes by, the engine before the off ----
 let nb=null,pv=null;
 const ac=()=>typeof audio==='object'&&audio&&audio.state==='running'&&typeof masters==='object'&&masters&&!muted?audio:null;
 function noise(a){if(!nb){nb=a.createBuffer(1,a.sampleRate,a.sampleRate);const w=nb.getChannelData(0);for(let i=0;i<w.length;i++)w[i]=Math.random()*2-1}return nb}
 function whoosh(side,k){
  const a=ac();if(!a||phase!=='play')return;try{
  const n=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain(),p=a.createStereoPanner(),now=a.currentTime;n.buffer=noise(a);
  f.type='bandpass';f.Q.value=1.4;f.frequency.setValueAtTime(380,now);f.frequency.exponentialRampToValueAtTime(2300,now+.22);f.frequency.exponentialRampToValueAtTime(500,now+.55);
  g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(.30*k,now+.16);g.gain.exponentialRampToValueAtTime(.001,now+.62);
  p.pan.setValueAtTime(clamp(side*.7,-.8,.8),now);p.pan.linearRampToValueAtTime(clamp(-side*.5,-.8,.8),now+.55);
  n.connect(f);f.connect(g);g.connect(p);p.connect(masters);n.start(now);n.stop(now+.7)}catch(e){}
 }
 // the engine on the grid, under the music, until sound.js takes over at the lights' end
 function engineVoice(t){
  const a=ac();if(!a||ME!=='car'||RT.intro||phase!=='play'||S0!==r)return;
  if(!pv){try{const o=a.createOscillator(),g=a.createGain(),x=new Float32Array(64),y=x.slice();
   for(const [i,v] of [[3,.46],[4,.18],[6,1],[9,.4],[12,.44],[15,.16],[18,.25],[24,.18],[30,.12],[36,.11],[42,.05]]){x[i]=v*sin(i*7.8);y[i]=v*cos(i*7.8)}
   o.setPeriodicWave(a.createPeriodicWave(x,y));g.gain.value=0;o.connect(g);g.connect(masters);o.start();pv={o,g}}catch(e){return}}
  const rv=rev(t),n=a.currentTime,man=typeof GEARBOX==='object'&&GEARBOX.manual,on=t>RT.fly+.4&&t<21?(1-sm(man?RT.t0-.1:20.86,man?RT.t0+.3:21,t))*sm(RT.fly+.4,RT.fly+1.2,t):0;   // in manual r-drive's own engine takes the line from the lights
  pv.o.frequency.setTargetAtTime((950+rv*5600)/120,n,.03);pv.g.gain.setTargetAtTime(on*(.12+.2*rv),n,.04)
 }
 // ---- HUD (ui.js paint calls it after the race HUD) ----
 function hud(t,S,video){
  engineVoice(t);
  if(t<21)return;
  ctx.save();
  const fin=S.end>0;
  // slipstream: a tunnel of air towards the car ahead
  if(st.draft>.05&&!fin&&st.draftO){const o=st.draftO,c=proj(at(o.s,o.x,.6));if(c){const cx=c[0]*1280,cy=(1-c[1])*720;ctx.globalCompositeOperation=DAY?'source-over':'lighter';
   for(let i=0;i<30;i++){const a=i*2.4+t*.7,ph=(t*2.6+i*.37)%1,r0=mix(330,80,ph),r1=r0+mix(120,30,ph);ctx.strokeStyle='rgba(225,240,255,'+(st.draft*(DAY?.3:.2)*sin(ph*PI)).toFixed(3)+')';ctx.lineWidth=mix(2.4,.8,ph);
    ctx.beginPath();ctx.moveTo(cx+cos(a)*r1*1.6,cy+sin(a)*r1*.8);ctx.lineTo(cx+cos(a)*r0*1.6,cy+sin(a)*r0*.8);ctx.stroke()}
   ctx.globalCompositeOperation='source-over';
   ctx.globalAlpha=sm(.25,.6,st.draft);txt('SLIPSTREAM',640,152,'italic bold 15px Arial',ice,'center',3.2);fill(580,164,120,2,'#b4edff40');fill(580,164,120*st.draft,2,ice);ctx.globalAlpha=1}}
  // callouts: in from the right, a gold rule, out after a second and a half
  let y=206;for(const c of st.calls){const u=t-c.t;if(u<0||u>1.7)continue;const a=sm(0,.12,u)*(1-sm(1.3,1.7,u)),dx=(1-sm(0,.18,u))*60;
   ctx.globalAlpha=a;ctx.shadowColor='#02020c';ctx.shadowBlur=6;ctx.shadowOffsetY=2;
   txt(c.text,640+dx,y,'italic bold '+(c.quiet?20:34)+'px Arial',c.col,'center',c.quiet?2:3);
   if(!c.quiet){ctx.shadowBlur=0;fill(560+dx,y+22,160,1.5,grad(560,0,720,0,'#eec57800',gold,'#eec57800'));if(c.sub)txt(c.sub.toUpperCase()+(S.place?'     P'+S.place:''),640+dx,y+38,small,pearl,'center',2.4)}
   y+=c.quiet?34:62}
  ctx.globalAlpha=1;ctx.shadowBlur=0;ctx.shadowOffsetY=0;
  // wrong way
  if(st.wrong>.6&&!fin){ctx.globalAlpha=(t*2.2%1<.6?1:.35)*sm(.6,.9,st.wrong);fill(420,276,440,74,'#1a0306c8');fill(420,276,440,2,red);fill(420,348,440,2,red);txt('WRONG WAY',640,314,'italic bold 44px Arial',red,'center',6);ctx.globalAlpha=1}
  // photo finish: the bars close in while the clock is slowed
  const slow=race&&(st.photo||fin&&st.fin&&S.end<1.3)?(fin?1-sm(.9,1.4,S.end):1):0;
  if(slow>0&&!(fin&&S.park)){const b=round(46*slow);fill(0,0,1280,b,'#020204');fill(0,720-b,1280,b,'#020204');ctx.globalAlpha=slow;txt('PHOTO  FINISH',640,720-b*.5,'bold 13px Arial',gold,'center',5);ctx.globalAlpha=1}
  // the finish: place and time, large, before the result card (or the story's caption) takes over
  if(fin&&RT.mode!=='cruise'&&!video){const u=fu(),a=sm(.05,.3,u)*(1-sm(1.75,2.2,u));if(a>0){
   const head=RT.mode==='timetrial'?(S.won?'MADE IT':'OUT OF TIME'):ordinal(S.place).toUpperCase(),sc=1+.25*(1-sm(.05,.35,u));
   ctx.globalAlpha=a;ctx.save();ctx.translate(640,262);ctx.scale(sc,sc);ctx.shadowColor='#000c';ctx.shadowBlur=18;
   txt(head,0,0,'italic 700 '+(head.length>4?64:96)+'px Georgia,serif',S.won||S.place===1?paper:'#e9dfd3','center',2);ctx.restore();ctx.shadowBlur=0;
   fill(470,316,340,1.5,grad(470,0,810,0,'#eec57800',gold,'#eec57800'));
   txt((RT.mode==='timetrial'?'':'FINISH     ')+scoreTime(S.finishTime),640,342,'italic bold 24px Arial',pearl,'center',2);
   if(race&&S.o.length&&(S.delta>0||st.photo)){const m=round(S.delta*max(1,S.finalV||1));   // a page that keeps no gap (Leo) shows none
   txt(S.delta<.05?'BY A NOSE':(S.won?'AHEAD BY  ':'BEHIND BY  ')+S.delta.toFixed(2)+' S   /   '+m+' M',640,374,small,S.won?ice:'#ffb39f','center',2.4)}
   ctx.globalAlpha=1}}
  ctx.restore()
 }
 // when the result card comes up: later than before, after the finish has been seen (the live loop stops drawing at 2.9 s)
 const resultAt=x=>RT.mode==='cruise'||!st.fin?sm(.21,1.25,x):st.fin.jump?sm(.21,1.25,x)*sm(1.95,2.8,fu()):st.fin.stall?sm(.21,1.25,x):sm(1.95,2.8,x);

 // ---- the replay: every car's numbers recorded through the race (30 a second), played back after it with television cameras ----
 // Nothing of the race is touched: the recording reads S; the playback draws a copy of it (RP.R) through the same take().
 const REC={S:null,objs:null,keys:null,n:0,frames:[],last:-1};
 function record(t,S){
  if(RT.mode==='cruise'||ME!=='car')return;
  if(REC.S!==S){if(!S.o||!S.tr)return;REC.S=S;REC.frames=[];REC.last=-1;REC.objs=[S,...S.o,...S.tr];
   REC.keys=REC.objs.map(o=>Object.keys(o).filter(k=>typeof o[k]==='number'));REC.n=REC.keys.reduce((a,k)=>a+k.length,0)}
  if(t-REC.last<1/30-1e-4||S.end>0&&fu()>3.2||REC.frames.length>30*60*8)return;REC.last=t;
  const a=new Float32Array(1+REC.n);a[0]=t;let j=1;REC.objs.forEach((o,i)=>{for(const k of REC.keys[i])a[j++]=o[k]});REC.frames.push(a)
 }
 const RP={on:false,R:null,t:0,t0:0,t1:0,shot:-1,shotT:0,post:null,saved:null};
 const SHOTS=['TRACKSIDE','HELICOPTER','TRACKSIDE','LOW','CHASE','TRACKSIDE','HELICOPTER','LOW'];
 function canReplay(S){return ME==='car'&&RT.mode!=='cruise'&&!S.park&&S.end>2.5&&REC.S===S&&REC.frames.length>90&&!!st.fin&&!st.fin.jump&&!st.fin.stall}
 function startReplay(S){
  if(!canReplay(S))return false;
  const R={...S,o:S.o.map(o=>({...o})),tr:S.tr.map(e=>({...e}))};if(S.ents)R.ents=[...R.o,...R.tr];R.end=0;R.park=0;
  RP.saved={st:{...st},S0,lastT,T};RP.src=S;RP.R=R;RP.objs=[R,...R.o,...R.tr];RP.t0=REC.frames[0][0];RP.t1=REC.frames[REC.frames.length-1][0];RP.t=RP.t0;RP.shot=-1;RP.shotT=RP.t0;RP.on=true;
  apply(RP.t);return true
 }
 function stopReplay(){if(!RP.on)return;RP.on=false;const v=RP.saved;Object.assign(st,v.st);S0=v.S0;lastT=v.lastT;T=v.T;RP.R=null;RP.objs=null;if(typeof changed!=='undefined')changed=true}
 function apply(t){
  const F=REC.frames;let lo=0,hi=F.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(F[m][0]<=t)lo=m;else hi=m}
  const A=F[lo],B=F[hi],u=B[0]>A[0]?clamp((t-A[0])/(B[0]-A[0])):0;let j=1;
  RP.objs.forEach((o,i)=>{for(const k of REC.keys[i]){const a=A[j],b=B[j];o[k]=Number.isInteger(a)&&Number.isInteger(b)?a:a+(b-a)*u;j++}});
  RP.R.end=0
 }
 // the cameras: a post at the roadside ahead that the car comes past (a long lens), a helicopter behind and above, a chase, low at the wheels
 function tvCam(t,S){
  if(t-RP.shotT>(RP.shot<0?0:[5.5,6.5,4.5,4,5,5.5,6,4.5][RP.shot%8])||RP.shot<0){RP.shot++;RP.shotT=t;RP.post=null}
  const name=SHOTS[RP.shot%SHOTS.length],M=surface(S.s,S.x,S.yaw||0),car=add([M[12],M[13],M[14]],[0,0,.6]),k=t-RP.shotT,half=halfAt(S.s),side=RP.shot%2?1:-1;
  RP.name=name;
  if(name==='TRACKSIDE'){
   if(!RP.post||S.s>RP.post.s+14){const ps=S.s+max(35,min(70,S.v*2.2));RP.post={s:ps,x:side*(halfAt(ps)+1.3)}}
   const P=at(RP.post.s,RP.post.x,1.45),d=hypot(car[0]-P[0],car[1]-P[1],car[2]-P[2]);
   return [P,car,clamp(2*atan(4.2/max(1,d))*180/PI,7,48),0,.24]}
  if(name==='HELICOPTER'){const b=26-k*1.2,P=at(S.s-b,clamp(S.x+side*(9+k*.6),-40,40),19-k*.4);return [P,at(S.s+6,S.x,.4),34,0,.5]}
  if(name==='LOW'){const P=at(S.s+2.6-k*.25,clamp(S.x+side*1.9,-(half+.3),half+.3),.32);return [P,at(S.s-1.2,S.x,.45),52,side*.02,.05]}
  return [at(S.s-7.5,S.x*.9,2.3),at(S.s+8,S.x,.7),52,0,.24]
 }
 function replayFrame(dt){
  if(!RP.on)return;if(typeof r!=='undefined'&&r!==RP.src){stopReplay();return}RP.t+=dt;if(RP.t>=RP.t1){stopReplay();return}
  apply(RP.t);const F=take(RP.t,RP.R,0);ctx.clearRect(0,0,1280,720);if(typeof lightFX==='function')lightFX(RP.t,F);replayHUD()
 }
 function replayHUD(){
  const b=34;ctx.save();fill(0,0,1280,b,'#020204');fill(0,720-b,1280,b,'#020204');
  if(RP.t%1.2<.75){ctx.fillStyle='#d8322b';ctx.beginPath();ctx.arc(52,17,6,0,PI*2);ctx.fill()}
  txt('REPLAY',66,23,'bold 14px Arial',pearl,'left',4);txt(RP.name||'',178,23,'bold 12px Arial',gold,'left',3);
  txt(scoreTime(max(0,RP.R.time||0)),1232,23,'italic bold 16px Arial',pearl,'right',1);
  const k=sm(0,.5,RP.t-RP.shotT)*(1-sm(2.4,3,RP.t-RP.shotT));if(k>0){ctx.globalAlpha=k;txt(RP.name,66,690,'bold 12px Arial',gold,'left',4);ctx.globalAlpha=1}
  txt('ESC   Back to the results',1232,707,'bold 12px Arial','#e6dacbb8','right',1);ctx.restore()
 }
 const replay={get on(){return RP.on},can:canReplay,start:startReplay,stop:stopReplay,frame:replayFrame};
 return {on:true,replay,tick,cam,stage,bike,scene,hud,post,scale,driver,rev,resultAt,st,get starter(){return starterInfo()}}
})();
