// Phase-continuous motor voices run at fractions of crank speed.
let audio,masters,loops,decoding,active=[],pipes=[],others,wind,grit,musicGain,liveGain,refTime,echoSend;
// r-drive: one-shot engine sounds (shift clunk, blip and crackle, limiter, perfect-shift chime, blow-off), steam hiss, a turbo's whistle
let noiseBuf,hiss,whistle,SND={gear:1,ups:0,heatWarn:0,deny:0,rival:null,rivalUps:0};
function soundStart(){
 if(!window.AudioContext&&!window.webkitAudioContext)return;
 if(!audio){
 audio=new (window.AudioContext||window.webkitAudioContext)();
 const dynamics=audio.createDynamicsCompressor();dynamics.threshold.value=-8;dynamics.ratio.value=7;dynamics.connect(audio.destination);
 const gain=(val,dest)=>{let g=audio.createGain();g.gain.value=val;g.connect(dest);return g};
 masters=gain(muted?0:.81,dynamics);musicGain=gain(.8,masters);liveGain=gain(0,masters);
 let delay=audio.createDelay(.5);delay.delayTime.value=.142;echoSend=gain(0,delay);delay.connect(masters);
 liveGain.connect(echoSend);delay.connect(gain(.27,delay));
 const flat6=[[3,.46],[4,.18],[6,1],[9,.4],[12,.44],[15,.16],[18,.25],[24,.18],[30,.12],[36,.11]];
 // a third voice for the nearest other car, only on roads that have any
 others=RT.opponents.some(d=>d.k==='car')||RT.traffic;
 for(let [m,harmonics] of [[0,ME==='bike'?[[1,.42],[2,1],[3,.6],[4,.72],[5,.3],[6,.8],[7,.26],[8,.46],[10,.5],[13,.36],[16,.22],[20,.1],[24,.05]]:[[3,.46],[4,.18],[6,1],[9,.4],[12,.44],[15,.16],[18,.25],[24,.18],[30,.12],[36,.11],[42,.05],[60,.057]]],[1,[[2,1],[4,.67],[6,.86],[7,.28],[8,.5],[10,.63],[13,.48],[16,.3],[20,.12],[24,.05]]],...(others?[[2,flat6]]:[])]){
 const o=audio.createOscillator(),pan=audio.createStereoPanner(),level=gain(0,pan);
 pan.connect(liveGain);let x=new Float32Array(64),y=x.slice();for(let [i,v] of harmonics){x[i]=v*sin(i*7.8);y[i]=v*cos(i*7.8)}
 o.setPeriodicWave(audio.createPeriodicWave(x,y));o.connect(level);o.start();pipes.push({o,level,pan})
 }
 let noise=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate),w=noise.getChannelData(0);
 for(let i=0;i<w.length;i++)w[i]=Math.random()*2-1;
 function rush(freq,q){
 let n=audio.createBufferSource();n.buffer=noise;n.loop=true;let filter=audio.createBiquadFilter();filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=q;
 let vol=gain(0,liveGain);n.connect(filter);filter.connect(vol);n.start();return {filter,vol}
 }
 wind=rush(830,.4);grit=rush(1270,7);
 noiseBuf=noise;hiss=rush(5600,.7);
 // a turbo's whistle, only on a road where a turbo car races (GEARBOX.SPEC: Charlie's coupe)
 if(RT.opponents.some(d=>d.k==='car'&&GEARBOX.spec(d.mesh).turbo)){const o=audio.createOscillator(),g=gain(0,liveGain);o.type='sine';o.frequency.value=2200;o.connect(g);o.start();whistle={o,level:g}}
 decoding=Promise.all(data.audio.map(d=>audio.decodeAudioData(decode(d).buffer))).then(a=>{loops=a;data.audio=[]})
 }
 audio.resume().catch(()=>{})
}
// r-drive: short sounds made on the spot. thump: the box's clunk; burst: band-passed noise (crackle, blow-off); tone: the chime and beeps
function burst(f,q,vol,dur,at=0,dest=liveGain,pan=0){
 if(!audio||!noiseBuf)return;const t=audio.currentTime+at,n=audio.createBufferSource(),fl=audio.createBiquadFilter(),g=audio.createGain(),p=audio.createStereoPanner();
 n.buffer=noiseBuf;fl.type=f<300?'lowpass':'bandpass';fl.frequency.value=f;fl.Q.value=q;p.pan.value=pan;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.006);g.gain.exponentialRampToValueAtTime(.0004,t+dur);
 n.connect(fl);fl.connect(g);g.connect(p);p.connect(dest);n.start(t,Math.random()*1.5);n.stop(t+dur+.05)
}
function tone(f,vol,dur,at=0,dest=masters,type='sine'){
 if(!audio)return;const t=audio.currentTime+at,o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.value=f;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0003,t+dur);o.connect(g);g.connect(dest);o.start(t);o.stop(t+dur+.05)
}
function shiftSounds(){
 // the player's box: a clunk on every change; manual extras: the chime of a PERFECT shift, a blip and crackle going down, a buzz for a refused one
 if(r.gear!==SND.gear){
  const up=r.gear>SND.gear;burst(140,.7,up?.32:.26,.09);burst(2400,2,.05,.03);
  if(!up){burst(650,1.6,.16,.07,.05);burst(900,1.4,.12,.05,.11);if(Math.random()<.6)burst(500,1.8,.14,.06,.17)}
  else if(r.sq==='PERFECT'&&abs(r.time-(r.sqAt??-9))<.05){tone(1568,.05,.22);tone(2349,.035,.3,.03)}
 }
 SND.gear=r.gear;
 if(r.deny>.45&&!SND.deny){tone(110,.07,.16,0,liveGain,'square')}SND.deny=r.deny>.45;
 // the temperature: two soft beeps as it reaches ENGINE HOT, three when it boils over
 const hw=r.hot?2:(r.heat||0)>.72?1:0;if(hw>SND.heatWarn)for(let i=0;i<hw+1;i++)tone(880,.04,.12,i*.16);
 SND.heatWarn=hw>SND.heatWarn?hw:!r.hot&&(r.heat||0)<.6?0:SND.heatWarn;
}
function silence(){
 for(let a of active){try{a.stop()}catch(e){}}active=[];
 if(liveGain&&audio){liveGain.gain.cancelScheduledValues(audio.currentTime);liveGain.gain.setTargetAtTime(0,audio.currentTime,.02)}refTime=undefined
}
function score(){
 silence();if(!audio)return;
 decoding.then(()=>{
 if(phase!=='play')return;
 for(let a of active){try{a.stop()}catch(e){}}
 active=[];
 refTime=audio.currentTime-clock;
 for(let i=0;i<2;i++){
 if(!i&&clock>=21)continue;
 let a=audio.createBufferSource();a.buffer=loops[i];a.loop=!!i;a.connect(i?musicGain:masters);
 let at=refTime+(i?21:0);a.start(max(audio.currentTime,at),max(0,audio.currentTime-at)%a.buffer.duration);active.push(a)
 }
 for(let i=0;i<4;i++){
 let start=refTime+19.56+i*.48;if(RT.mode==='cruise'||start<audio.currentTime-.11)continue;
 let tone=audio.createOscillator(),a=audio.createGain();
 a.gain.value=0;a.gain.setValueAtTime(.091,start);a.gain.exponentialRampToValueAtTime(.00015,start+(i===3?.34:.19));tone.frequency.value=i===3?932:466;
 tone.connect(a);a.connect(masters);tone.start(start);tone.stop(start+.39);active.push(tone)
 }
 }).catch(()=>{})
}
function volume(){if(masters)masters.gain.setTargetAtTime(muted?0:.81,audio.currentTime,.018)}
function soundTick(){
 if(!audio||!loops||paused)return;
 const n=audio.currentTime;
 const set=(param,v,q=.038)=>param.setTargetAtTime(v,n,q);
 set(musicGain.gain,(RT.music??(RT.mode==='cruise'?.42:1))*(.81-.43*sm(.04,1.78,r.end))*(r.park&&!stay()?1-sm(PARK.fade,PARK.go,r.end):1));
 // r-drive: in manual the engine is heard on the line from the lights, to rev it into the launch window
 const pre=GEARBOX.manual&&!mobile&&RT.mode!=='cruise'?sm(RT.t0,RT.t0+.4,clock):0;
 set(liveGain.gain,max(pre,sm(20.928,21.04,clock))*(1-sm(.3,2.1,r.end)),.021);
 if(clock<20.86&&!(pre>0))return;
 if(clock>=21)shiftSounds();else SND.gear=r.gear;
 let shake=1+.005*sin(89*clock)+.003*sin(46*clock);
 let v=r.v/60,gas=!!action.gas;
 const near=(list,q)=>{let n=null;for(const o of list)if(q(o)&&(!n||abs(o.s-r.s)<abs(n.s-r.s)))n=o;return n};
 const bk=near(r.o,o=>o.k==='bike')||{s:-1e4,x:0,v:0},b=bk.v;
 let h=max(0,1-abs(bk.s-r.s)/51);
 set(echoSend.gain,.38*tunnelAt(r.s,(a,b)=>sm(a-6,a+10,r.s)*(1-sm(b-12,b+3,r.s))));
 // r-drive: the note is the engine's real revs (GEARBOX / bike.js); on the limiter it stutters, the other bike's follows its own gears
 set(pipes[0].o.frequency,shake*r.rpm/120,.025);set(pipes[1].o.frequency,(bk.rpm?bk.rpm*(1+.01*sin(bk.s*.05)):1700+min(1,b/54)*5260+sin(bk.s*.05)*390)/120,.064);
 const stut=r.cut?(sin(clock*TAU*15)>0?1:.2):1;
 set(pipes[0].level.gain,((r.p?r.p.crash?.07:r.shift?.15:.2+.2*r.p.thr:r.shift?.16:gas?.385:.237)+r.fire*.038+.014*sin(128*clock))*stut*(r.hot?.8:1),r.cut?.006:.038);
 set(pipes[1].level.gain,.256*h);set(pipes[1].pan.pan,clamp(.22*(bk.x-r.x),-.8,.8));
 if(pipes[2]){
  // the pitch bends as it goes by
  const c=near(r.o,o=>o.k==='car'),e=near(r.tr,()=>true),q=c&&(!e||abs(c.s-r.s)<abs(e.s-r.s)+12)?c:e,g=q?max(0,1-abs(q.s-r.s)/46):0;
  if(q){const bend=1+clamp((q.s>r.s?1:-1)*(r.v-q.v)/340,-.2,.2);
  // r-drive: a rival car is heard at its own revs through its own gears, in its own voice (cylinders); traffic as before
  const E=q===c&&c.rpm?GEARBOX.spec(c.d.mesh):null;
  set(pipes[2].o.frequency,bend*(E?c.rpm*E.cyl/720:(1500+abs(q.v)*(q===c?92:48)+sin(q.s*.05)*160)/120),.06);set(pipes[2].pan.pan,clamp(.22*(q.x-r.x),-.8,.8));
  if(E&&c===SND.rival&&c.ups>SND.rivalUps&&g>.25){burst(150,.7,.18*g,.08,0,liveGain,clamp(.22*(c.x-r.x),-.8,.8));if(E.turbo)burst(2900,.9,.16*g,.34,.02,liveGain,clamp(.22*(c.x-r.x),-.8,.8))}
  if(c){if(c!==SND.rival){SND.rival=c}SND.rivalUps=c.ups||0}
  if(whistle){set(whistle.level.gain,E&&E.turbo?.025*g*clamp((c.acc||0)/3):0);set(whistle.o.frequency,1700+(E?c.rpm:0)*.32,.08)}}
  set(pipes[2].level.gain,(q===c?.25:.13)*g);
 }
 set(wind.vol.gain,.033+.084*v+.13*r.fire+.27*r.damage**3);
 set(wind.filter.frequency,460+410*v+1170*r.fire);
 set(grit.vol.gain,.43*r.skid+.013*v);
 set(grit.filter.frequency,1030+125*sin(clock*16)+330*r.skid);
 set(hiss.vol.gain,r.hot?.09:.06*sm(.8,1,r.heat||0));   // r-drive: steam
}
