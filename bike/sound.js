// Phase-continuous motor voices run at fractions of crank speed.
let audio,masters,loops,decoding,active=[],pipes=[],wind,grit,musicGain,liveGain,refTime,echoSend;
function soundStart(){
 if(!window.AudioContext&&!window.webkitAudioContext)return;
 if(!audio){
 audio=new (window.AudioContext||window.webkitAudioContext)();
 const dynamics=audio.createDynamicsCompressor();dynamics.threshold.value=-8;dynamics.ratio.value=7;dynamics.connect(audio.destination);
 const gain=(val,dest)=>{let g=audio.createGain();g.gain.value=val;g.connect(dest);return g};
 masters=gain(muted?0:.81,dynamics);musicGain=gain(.8,masters);liveGain=gain(0,masters);
 let delay=audio.createDelay(.5);delay.delayTime.value=.142;echoSend=gain(0,delay);delay.connect(masters);
 liveGain.connect(echoSend);delay.connect(gain(.27,delay));
 // 0: the 911's flat six. 1: the player's V-twin, lumpy with odd orders. 2: Vera's twin.
 for(let [m,harmonics] of [[0,[[3,.46],[4,.18],[6,1],[9,.4],[12,.44],[15,.16],[18,.25],[24,.18],[30,.12],[36,.11],[42,.05],[60,.057]]],[1,[[1,.42],[2,1],[3,.6],[4,.72],[5,.3],[6,.8],[7,.26],[8,.46],[10,.5],[13,.36],[16,.22],[20,.1],[24,.05]]],[2,[[2,1],[4,.67],[6,.86],[7,.28],[8,.5],[10,.63],[13,.48],[16,.3],[20,.12],[24,.05]]]]){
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
 decoding=Promise.all(data.audio.map(d=>audio.decodeAudioData(decode(d).buffer))).then(a=>{loops=a;data.audio=[]})
 }
 audio.resume().catch(()=>{})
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
 {
 let a=audio.createBufferSource();a.buffer=loops[0];a.loop=true;a.connect(musicGain);
 let at=refTime+21;a.start(max(audio.currentTime,at),max(0,audio.currentTime-at)%a.buffer.duration);active.push(a)
 }
 for(let i=0;i<4;i++){
 let start=refTime+19.56+i*.48;if(start<audio.currentTime-.11)continue;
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
 set(musicGain.gain,.81-.43*sm(.04,1.78,r.end));
 set(liveGain.gain,sm(20.928,21.04,clock)*(1-sm(.3,2.1,r.end)),.021);
 if(clock<20.86)return;
 const p=r.p,shake=1+.006*sin(89*clock)+.004*sin(46*clock),v=p.v/60;
 set(echoSend.gain,.38*sm(1386,1402,p.s)*(1-sm(1572,1587,p.s)));
 set(pipes[1].o.frequency,shake*p.rpm/120,.025);
 set(pipes[1].level.gain,p.crash?.08:(p.shift?.15:.2+.2*p.thr)+.014*sin(128*clock));
 for(const o of r.ai){
  const car=o.kind==='car',q=pipes[car?0:2],near=max(0,1-abs(o.s-p.s)/55);
  const lim=car?[15.4,26,37,48,61.4]:[27,38,50,62,72],g=lim.findIndex(l=>o.v<l),top=lim[g<0?4:g];
  set(q.o.frequency,((car?980:1700)+o.v/top*(car?5560:7600))/120,.05);
  set(q.level.gain,(car?.3:.24)*near*near);set(q.pan.pan,clamp(.22*(o.x-p.x),-.8,.8))
 }
 if(!r.ai.length)for(const i of [0,2])set(pipes[i].level.gain,0);
 const slip=p.crash?1:clamp((max(p.useF,p.useR)-.93)*5+p.slideF+p.slideR);
 set(wind.vol.gain,(.03+.1*v)*(1-.4*p.tuck)+.25*p.hit**3);
 set(wind.filter.frequency,460+430*v);
 set(grit.vol.gain,.4*slip*sm(2,10,p.v)+.012*v);
 set(grit.filter.frequency,1030+125*sin(clock*16)+330*slip);
}
