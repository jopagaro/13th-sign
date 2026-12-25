// a picture counts as loaded at its load event too: in a window macOS has slowed, decode() can wait for ever and the race stays on "Loading"
async function setup(){
 await Promise.all(Object.entries(data.images).map(async([k,s])=>{let im=new Image,dec=false;im.src=s;const d=im.decode().then(()=>dec=true,()=>0);await Promise.race([d,new Promise(r=>im.complete&&im.naturalWidth?r():im.addEventListener('load',r,{once:true}))]);
 // friday-keepup (23 Dec): in WebKit (the Mac app) the load event comes before the picture is decoded, and a texture made from it then is empty
 // (gl INVALID_VALUE): every road picture came out black there, so the redwoods' bark and leaves, the ferns and the road's grain and puddles were
 // missing. Wait a little for the decode, else decode it as a bitmap (which does not wait on the window); Chrome decodes at once, unchanged
 if(!dec){await Promise.race([d,new Promise(r=>setTimeout(r,1500))]);if(!dec&&typeof createImageBitmap==='function')im=await Promise.race([createImageBitmap(im).catch(()=>im),new Promise(r=>setTimeout(()=>r(im),4000))])}
 if(k==='forest'){
 let c=document.createElement('canvas');c.width=im.width;c.height=im.height;let g=c.getContext('2d');g.drawImage(im,0,0);let v=g.getImageData(0,0,c.width,c.height),b=v.data;
 for(let i=0;i<b.length;i+=4){let spill=min(b[i],b[i+2])-b[i+1];if(spill>53){b[i]=18;b[i+1]=28;b[i+2]=22;b[i+3]=0}else if(spill>13){b[i]-=spill;b[i+2]-=spill}}
 g.putImageData(v,0,0);im=c}
 texture(k,im,!['actors','academy','forest','hero'].includes(k))}));
 data.images=null;if(typeof setupRoute==='function')await setupRoute();meshes();kitCars();signs();buildRoad();statusEl.style.display='none';window.ready=true;
 if(!testing)run()
}setup().catch(e=>{console.error(e.stack);statusEl.textContent=e.message})
function trial(t,y=0,x=-1.37,cam=0){let S=fresh();S.s=y;S.x=x;S.b=y+10;S.bx=1.3;S.v=39;S.time=y/39;take(t,S,cam);return scene.toDataURL('image/jpeg',.93).split(',')[1]}
// ---------- additions: gamepad, reset/recovery, split times, scene hand-off ----------
// Everything below is behind FEAT. With no gamepad attached and no #hash on the address the game plays as it did.
// #next=<relative url>  after the finish the car parks at the kerb, the picture fades and the browser goes there
// #from=<scene>         skip the title screen (and the place caption) and begin with the opening
const FEAT={pad:true,recover:true,recoverKey:'KeyR',splits:true,handoff:true};
const hashArg=(()=>{let o={};for(const kv of location.hash.slice(1).split('&')){const i=kv.indexOf('=');if(i>0)try{o[kv.slice(0,i)]=decodeURIComponent(kv.slice(i+1))}catch(e){}}return o})();
// only same-site relative addresses are followed: no scheme, no //host
const nextUrl=FEAT.handoff&&hashArg.next&&!/^\s*([a-z][a-z0-9+.-]*:|[\\/]{2})/i.test(hashArg.next)?hashArg.next:'';
const arrived=FEAT.handoff&&hashArg.from||'';
const PARK={fade:4.2,go:5.3};
// out of time on a road that insists on being finished: the card with the retry stays up (ROUTE.failGo hands on anyway, with won=0)
const stay=()=>r.fail&&!RT.failGo;
let recT=0,stuck=0,leaving=false,padAct=null,padWas=[],padSeen=false,padDev=null,hurt=0,unlock=false;
// r-feel: C goes round chase, close, overhead, cockpit, and in the car also hood and bumper (feel.js)
const CAMS=ME==='car'&&typeof FEEL==='object'&&FEEL.on?6:4;
const bindings={ArrowUp:'gas',KeyW:'gas',ArrowDown:'brake',KeyS:'brake',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'slide',ShiftRight:'boost',ShiftLeft:'boost',KeyE:'up',KeyQ:'down',KeyN:'n2o'};   // r-drive: E / Q change gear in manual; nitrous: N fires a shot (race.js N2O)
const held=new Set(),touches=new Map();
let prev=0,elapsed=0,anim=0,changed=true,skipped=false;
function applyKeys(){
 action={};
 for(let k of held)action[bindings[k]]=1;
 for(let k of touches.values())if(k)action[k]=1;
 if(padAct)for(let k in padAct)if(padAct[k]>(action[k]||0))action[k]=padAct[k];
 // r-drive: the player's own keys carry the manual flag (raceStep gives the manual box only to these; a story's own keys get the automatic)
 if(GEARBOX.manual&&!mobile)action.manual=1;
 // r-drive: while a story's prompt is up (W.act, its "E to ..."), E acts and doesn't shift, and stays a non-shift until it is let go
 if(actUp())eAct=true;else if(!held.has('KeyE'))eAct=false;
 if(eAct&&held.has('KeyE')&&!(padAct&&padAct.up))delete action.up;
}
// r-drive: a story page's W.act prompt (Sign13 sends E there as 'advance'); false on pages without one
function actUp(){try{return typeof W==='object'&&!!W&&typeof W.act==='function'&&!W.talking}catch(e){return false}}
let eAct=false;
function clearKeys(){held.clear();touches.clear();applyKeys()}
function pause(value){
 if(phase!=='play'||r.end)return;
 paused=value;clearKeys();changed=true;prev=performance.now();
 if(window.Pause13)Pause13.race(value);   // pause: the pause menu (systems/pause13.js) is drawn over the race while it is paused
 if(audio)(value?audio.suspend():audio.resume()).catch(()=>{})
}
function start(direct=false){
 try{soundStart()}catch(e){muted=true;audio=undefined}phase='play';r=fresh();clock=direct?RT.t0:RT.fly;cam=0;prev=performance.now();paused=false;if(window.Pause13)Pause13.race(false);changed=true;skipped=direct;elapsed=0;recT=stuck=hurt=0;leaving=false;
 score();
}
function title(){
 silence();r=fresh();paused=false;phase='menu';if(window.Pause13)Pause13.race(false);clearKeys();hover=-1;prev=performance.now();changed=true;
}
function keypress(e){
 let k=e.code;
 if(!(bindings[k]||['KeyP','Enter','NumpadEnter','Escape','KeyC','KeyM','KeyR','KeyG','KeyX','KeyF'].includes(k)||FEAT.recover&&k===FEAT.recoverKey))return;
 e.preventDefault();
 if(e.repeat)return;
 wake();command(k)
}
// One place for every button, so the gamepad can press the same things the keyboard does.
function command(k){
 changed=true;
 if(k==='KeyM'){muted=!muted;volume();return}
 // r-feel: the replay from the result card (R); ESC, ENTER or R again goes back to the card
 if(typeof FEEL==='object'&&FEEL.replay){if(FEEL.replay.on){if(['Escape','Enter','NumpadEnter','Space','KeyR'].includes(k))FEEL.replay.stop();return}if(k==='KeyR'&&phase==='play'&&!paused&&FEEL.replay.can(r)){clearKeys();FEEL.replay.start(r);return}}
 // r-drive: G changes the gearbox anywhere (title, pause, racing); remembered for every race page
 if(k==='KeyG'){const m=GEARBOX.toggle();gearNote={at:performance.now()/1000,text:m?'MANUAL    Q  ▼     E  ▲':'AUTOMATIC'};applyKeys();return}
 // while the race is running the recovery key puts the car back on the road; anywhere else R restarts as before
 if(FEAT.recover&&k===FEAT.recoverKey&&phase==='play'&&clock>=21&&!r.end&&!paused){recover();return}
 if(k==='KeyR'){clearKeys();start(true);return}
 if(phase==='menu'){
 if(k==='ArrowUp'||k==='ArrowDown')hover=RT.intro&&hover!==1?1:0;
 if(k==='Enter'||k==='NumpadEnter'||k==='Space')start(hover===1);
 return
 }
 // skip-race: while a scene runs ESC or X skips it (no pause menu); during a skip only the driving keys are kept
 if(WARP.on){if(bindings[k]){held.add(k);applyKeys()}return}
 if((k==='Escape'||k==='KeyX')&&skipCut())return;
 if(k==='KeyX')return;
 if(k==='Escape'){
 if(paused||r.end)title();else pause(true);return
 }
 // racing: F on the result card of a race with nowhere to go next (a rematch, a time trial, the page on its own): free drive on this road
 if(r.end&&k==='KeyF'&&!nextUrl&&!RT.free&&r.end>1){freeDrive();return}
 if(r.end){if(k==='Enter'||k==='Space'||k==='NumpadEnter'){if(nextUrl&&!leaving&&!stay())leave();else start(true)}return}
 if(k==='KeyP'||paused&&k==='Enter'){pause(!paused);return}
 if(paused)return;
 if((k==='Space'||k==='Enter'||k==='NumpadEnter')&&clock<RT.t0){start(true);return}
 if(k==='KeyC'&&clock>=21){cam=(cam+1)%CAMS;return}
 if(bindings[k]){held.add(k);applyKeys();if((k==='KeyE'||k==='KeyQ')&&!GEARBOX.manual&&clock>=21)gearNote={at:performance.now()/1000,text:'G   FOR MANUAL GEARS'}}
}
const pads=[
 [22,562,122,118,'left','◀'],[156,562,122,118,'right','▶'],[1150,534,108,145,'gas','GAS'],
 [1026,562,106,118,'brake','BRAKE'],[1150,424,108,94,'boost','BOOST'],[904,562,107,118,'slide','SLIDE'],
 [552,573,86,70,'cam','CAM'],[653,573,86,70,'pause','II'],[1026,440,106,94,'n2o','N2O']   // nitrous: drawn and pressed only with a shot to fire (nitrous.js)
];
function touchPanel(){
 for(let [x,y,w,h,k,l] of pads){
 if(k==='n2o'&&!(typeof N2OFX==='object'&&N2OFX.touchOn(r)))continue;
 fill(x,y,w,h,action[k]?'#eca34596':'#0205108a');ctx.lineWidth=1.5;ctx.strokeStyle='#ffebac99';ctx.strokeRect(x,y,w,h);txt(l,x+w*.5,y+h*.5,'bold 21px Arial',pearl,'center');
 if(k==='boost')fill(x+8,y+h-10,(w-16)*r.boost,3,ice)
 }
}
function localPos(e){let b=hud.getBoundingClientRect();return [(e.clientX-b.left)*1280/b.width,(e.clientY-b.top)*720/b.height]}
function point(e,down){
 e.preventDefault();let [x,y]=localPos(e);
 if(e.pointerType==='touch')mobile=true;
 if(phase==='menu'){
 hover=RT.intro&&x>92&&x<560&&y>480&&y<545?1:0;
 changed=true;
 if(down){hud.focus();start(hover===1)}
 return
 }
 if(!down&&!touches.has(e.pointerId))return;
 if(down){
 hud.setPointerCapture(e.pointerId);
 if(paused){pause(false);return}
 if(WARP.on)return;
 if(cutKind()&&!(r.end>1&&!(nextUrl&&!stay()))){skipCut();return}   // skip-race: a tap skips a scene (the fly-by as before)
 if(r.end){if(r.end>1){if(nextUrl&&!leaving&&!stay())leave();else start(true)}return}
 if(clock<RT.t0){start(true);return}
 }
 let k=pads.find(([a,b,w,h])=>x>=a-5&&y>=b-5&&x<=a+w+5&&y<=b+h+5)?.[4];
 if(!mobile)return;
 if(down&&k==='pause'){pause(true);return}
 if(down&&k==='cam'&&clock>=21){cam=(cam+1)%CAMS;return}
 touches.set(e.pointerId,k);applyKeys()
}
function release(e){touches.delete(e.pointerId);applyKeys()}
// ---------- reset / recovery ----------
// A short dip to black; at its darkest the car is set down on the road centre, straight and stopped. The clock and the others keep running.
// Anyone about to drive through that spot is moved on first; in a cruise the car never lands beyond the start of the parking bay.
function recover(){if(FEAT.recover&&!recT&&phase==='play'&&clock>=21&&!r.end){recT=.9;stuck=0;changed=true}}
function putBack(){Object.assign(r,{x:0,v:0,yaw:0,vel:0,turn:0,roll:0,skid:0,fire:0,brake:0,gear:1,rpm:1050,shift:0,damage:0});hurt=0;
 if(r.ents.length>1||RT.mode!=='race'){
  if(RT.park)r.s=min(r.s,max(0,RT.park.from-24));
  if(RT.traffic){r.x=max(RT.startX,1.7);for(const e of r.tr)if(abs(e.s-r.s)<(e.dir<0?70:26)&&abs(e.x-r.x)<2.2)e.s=r.s+(e.dir<0?-40:60)}
 }
 // fix-clipping: not on top of an opponent alongside: take the clearest of the centre and the two lanes
 if(r.o&&r.o.length){const H=RT.halfAt?RT.halfAt(r.s)-1:3.6,gap=x=>min(...r.o.map(o=>abs(o.s-r.s)<6?abs(o.x-x):9));if(gap(r.x)<2.3){let bx=r.x,bg=gap(r.x);for(const c of [0,-2.6,2.6,-H,H]){const g=gap(clamp(c,-H,H));if(g>bg+.01){bg=g;bx=clamp(c,-H,H)}}r.x=bx}}
 if(r.p){r.p=BIKE.fresh(r.s,r.x);r.p.safe=1.6;r.po=null}}
// racing: free drive on this page's road (modes.js RACE_MODES.free): the address keeps what it had (back=, sv= for the phone) and says play=free
function freeDrive(){const q=location.hash.slice(1).split('&').filter(kv=>kv&&!/^(play|m|s|next|from|won|time|place)=/.test(kv));q.push('play=free');silence();location.hash=q.join('&');location.reload()}
// ---------- scene hand-off ----------
function leave(){r.end=max(r.end,PARK.fade);changed=true}
function depart(){
 if(leaving)return;leaving=true;
 let u=nextUrl,res={won:r.won,time:+r.finishTime.toFixed(2),place:r.place,mode:RT.mode};
 try{sessionStorage.setItem(RT.store+'.result',JSON.stringify(res))}catch(e){}
 if(!u.includes('#'))u+='#from='+RT.id+'&won='+(+res.won)+'&time='+res.time+'&place='+res.place;
 silence();location.href=u
}
// Sound cannot start before the first key or click. When a scene link opens the race directly, the score is lined up again on that first input.
function wake(){if(unlock&&audio&&audio.state==='suspended'&&!paused){unlock=false;audio.resume().then(()=>{if(phase==='play'&&!paused)score()}).catch(()=>{})}}
// ---------- gamepad, standard mapping ----------
// RT gas, LT brake, left stick or d-pad steer, A slide, X or RB boost, B nitrous (when there is any), Y camera, Start pause, Back reset to the road.
// Menus: A or Start accept, d-pad up/down choose. Paused: Start or A resume, X restart, Back title screen.
function pollPad(){
 if(!FEAT.pad||!navigator.getGamepads)return;
 let g=null;try{for(const p of navigator.getGamepads())if(p&&p.connected&&p.mapping==='standard'){g=p;break}}catch(e){}
 if(!g){if(padAct){padAct=padDev=null;padWas=[];applyKeys()}return}
 const val=i=>{const b=g.buttons[i];return b?max(+b.value||0,+!!b.pressed):0},dead=(v,d)=>abs(v)<d?0:sign(v)*(abs(v)-d)/(1-d);
 let k=dead(+g.axes[0]||0,.14);k=clamp(sign(k)*abs(k)**1.25+(val(15)>.5)-(val(14)>.5),-1,1);
 const now=[];for(let i=0;i<16;i++)now[i]=val(i)>.5;
 const hit=i=>now[i]&&!padWas[i],gas=dead(val(7),.06),brake=dead(val(6),.06);
 const menu=phase==='menu',over=r.end>0;
 if(!padSeen&&(k||gas||brake||now.includes(true))){padSeen=true;changed=true}
 // r-drive: in manual RB / LB change gear and X alone is the boost
 padDev=g;padAct=GEARBOX.manual?{gas,brake,left:max(0,-k),right:max(0,k),slide:+now[0],boost:+now[2],up:+now[5],down:+now[4]}:{gas,brake,left:max(0,-k),right:max(0,k),slide:+now[0],boost:+(now[2]||now[5])};
 padAct.n2o=+(now[1]||now[10]);   // nitrous: B (or the left stick pressed) fires a shot; B still skips a scene
 if(now.some((v,i)=>v&&!padWas[i]))wake();
 if(!menu&&!paused&&(hit(9)||hit(1))&&(WARP.on||cutKind())){if(!cutH)skipCut()}   // skip-race: Start or B skips a scene (Sign13 pages: also through Sign13.cutscene)
 else if(hit(9)&&(!over||r.end>1))command(menu||over?'Enter':'KeyP');
 if(hit(0)&&(menu||paused||r.end>1||!over&&clock<RT.t0))command('Enter');
 if(hit(3))command(paused||menu?'KeyG':'KeyC');   // r-drive: Y on the title or pause screen changes the gearbox
 if(hit(2)&&paused)command('KeyR');
 if(hit(8)){if(paused||over)command('Escape');else if(!menu&&clock>=21)recover()}
 if(menu&&(hit(12)||hit(13)))command('ArrowUp');
 padWas=now;applyKeys()
}
function rumble(strong){try{padDev&&padDev.vibrationActuator&&padDev.vibrationActuator.playEffect('dual-rumble',{duration:170,strongMagnitude:strong,weakMagnitude:strong*.6})}catch(e){}}
function run(){
 mobile=matchMedia('(pointer: coarse)').matches;
 try{best=Number(localStorage.getItem(RT.store+'.1'))||0}catch(e){}
 addEventListener('keydown',keypress);
 addEventListener('keyup',e=>{held.delete(e.code);applyKeys()});
 addEventListener('blur',()=>{clearKeys();if(phase==='play'&&!r.end)pause(true)});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&phase==='play'&&!r.end)pause(true)});
 hud.addEventListener('pointerdown',e=>point(e,true));hud.addEventListener('pointermove',e=>point(e,false));
 hud.addEventListener('pointerup',release);hud.addEventListener('pointercancel',release);hud.addEventListener('lostpointercapture',release);
 hud.addEventListener('contextmenu',e=>e.preventDefault());
 hud.addEventListener('pointerdown',wake);
 if(arrived){start(false);unlock=true}
 fitScene();addEventListener('resize',()=>{fitScene();changed=true});
 requestAnimationFrame(loop)
}
// the name of the racer the player's gap is measured against: the one just ahead, or the closest behind when leading
function nextRival(S){let a=null;for(const o of S.o){const d=o.s-S.s,q=a&&a.s-S.s;if(!a||(d>=0?q<0||d<q:q<0&&d>q))a=o}return a}
let menuFrame=-1;
// The picture is drawn at the window's own pixels: devicePixelRatio up to 2 (the Mac app's 1280x720 window is 2560x1440 on a Retina screen), capped at
// about 3.7 million points so a 5K full screen does not ask for 14. The type and gauges on #hud are drawn at the same density, still in 1280x720 units.
// If frames come late the 3D picture alone is drawn a little smaller (x.87 a step, down to half); after about 7 s of good frames it tries a step back up,
// and if that comes late again soon it waits three times as long before the next try (as the school's shell does). ?test keeps the 1280x720 canvas.
const MAXPX=3.7e6;let sceneQ=1,lateN=0,goodN=0,patienceN=420,triedN=0,hudK=0;
function fitScene(){
 if(testing)return;
 const r_=min(devicePixelRatio||1,window.MAXDPR||2),cw=scene.clientWidth||1280,k=sceneQ*min(1,sqrt(MAXPX/(cw*cw*.5625*r_*r_)));
 const w=max(320,round(cw*r_*k/8)*8),h=round(w*.5625);
 if(scene.width!==w||scene.height!==h){scene.width=w;scene.height=h;changed=true}
 const hk=clamp(round(cw*r_/1280*4)/4,1,2);
 if(hk!==hudK){hudK=hk;hud.width=1280*hk;hud.height=720*hk;ctx.setTransform(hk,0,0,hk,0,0);changed=true}
}
function adaptFrame(ms){
 fitScene();
 if(testing||ms<=0||ms>200||document.hidden||paused||phase!=='play'||r.end)return;
 triedN++;
 if(ms>1000/48){lateN++;goodN=0}else{lateN=max(0,lateN-.34);goodN++}
 if(lateN>24){lateN=-30;goodN=0;if(sceneQ>.5){sceneQ=max(.5,sceneQ*.87);fitScene()}if(triedN<300)patienceN*=3}
 else if(goodN>patienceN&&sceneQ<1){goodN=0;triedN=0;sceneQ=min(1,sceneQ/.87);fitScene()}
}
function loop(ms){
 if(prev>0&&!WARP.on)adaptFrame(ms-prev);
 const dt=clamp((ms-prev)*.001,0,.136);prev=ms;
 pollPad();cutSync();
 if(phase==='menu'){
 if(changed||ms-menuFrame>55){menuFrame=ms;paint(-8-6*sin(ms*.00022),r,0,'menu');changed=false}
 }else if(WARP.on){paint(clock);changed=false;warpRun();   // skip-race: the scene runs ahead unseen (under the veil); painted once a frame so its cameras keep up
 }else if(typeof FEEL==='object'&&FEEL.replay&&FEEL.replay.on){FEEL.replay.frame(dt);   // r-feel: the replay draws itself; the race stands still behind it
 }else if(paused||r.end>2.9&&(!nextUrl||stay())){
 if(changed){paint(clock);skipHint();changed=false}
 }else{
 advance(dt);soundTick();paint(clock);skipHint();changed=false
 }
 requestAnimationFrame(loop)
}
// one frame of the race's own time: the clock, the steps of 1/120 s, the splits, the hand-off. The live loop runs it once a frame; a skip
// (skip-race, below) runs it many times a frame
function advance(dt){
 let before=clock;
 clock+=dt*(typeof FEEL==='object'?FEEL.scale(r,clock):1);   // r-feel: a close finish in slow motion (the race is still stepped at 1/120 s of its own time)
 if(before<21&&audio&&audio.state==='running'&&refTime!==undefined)clock=max(before,audio.currentTime-refTime);
 // r-drive: on the line in manual the revs follow the throttle (the clutch is in): GO judges the launch from them
 if(GEARBOX.manual&&!mobile&&clock>=RT.t0&&clock<21&&RT.mode!=='cruise'){const q=r.p||r;GEARBOX.prerev(q,dt,+action.gas||0,r.p?{idle:BIKE.BK.idle,limit:BIKE.BK.limit}:null);r.rpm=q.rpm;r.cut=q.cut}
 if(clock>=21){
 let done=r.end;
 elapsed+=min(.15,clock-max(21,before));
 if((nextUrl||RT.stop)&&!stay())r.park=1;
 if(recT>0){let was=recT;recT=max(0,recT-dt);if(was>.48&&recT<=.48)putBack()}
 const input=recT>0?{}:action;
 // motion-player: a frame's time within 1.2 ms of a whole number of steps is taken as that number: rAF timestamps jitter by a millisecond or so and
 // the leftover drifts, so at 60 Hz frames got 1, 2 or 3 steps of 1/120 s in turn instead of 2 every time, and everything moved in jerks for spells
 {const q=round(elapsed*120)/120;if(q>0&&abs(elapsed-q)<.0012)elapsed=q+1e-9}
 while(elapsed>=1/120){raceStep(r,1/120,input);elapsed-=1/120}
 if(!r.end){
 // split times at the section marks of the progress bar
 if(FEAT.splits&&RT.mode!=='cruise'){r.splits=r.splits||[];const C=RT.checkpoints;while(r.splits.length<C.length&&r.s>=C[r.splits.length]){const o=nextRival(r),i=r.splits.length;
 r.splits.push({time:r.time,gap:o?(o.s-r.s)/max(12,r.s>o.s?o.v:r.v):0,name:o?o.d.name:'',plus:RT.mode==='timetrial'?Array.isArray(RT.bonus)?RT.bonus[i]||0:RT.bonus:0,at:clock})}}
 // parked against the rail for three seconds: put the car back without being asked
 if(FEAT.recover&&!recT){stuck=abs(r.x)>(RT.halfAt?RT.halfAt(r.s)-.43:4.18)&&r.v<2.5?stuck+dt:0;if(stuck>=3)recover()}
 }
 // off the bike: let it slide, then the same dip to black puts bike and rider back on the road
 if(r.p&&r.p.crash>1.25&&!recT&&!r.end)recover();
 if(r.damage>hurt+.3)rumble(r.damage>.8?.9:.5);hurt=r.damage;
 if(nextUrl&&!stay()&&r.end>=PARK.go)depart();
 if(!done&&r.end){
 try{if(window.Sign13&&Sign13.join&&Sign13.join.raceOver)Sign13.join.raceOver()}catch(e){}   // transitions: over the line, the next page may be opened ahead (Sign13.join.ahead)
 if(r.won&&RT.mode!=='cruise'&&(!best||best>r.finishTime)){best=r.finishTime;try{localStorage.setItem(RT.store+'.1',String(best))}catch(e){}}
 clearKeys();
 }
 }
}
// ---------- skip-race (24 Dec): one tap of ESC (or X, pad B / Start) skips a scene the player only watches ----------
// The kit's own scenes: the fly-by before the start (straight to the countdown, as SPACE always did) and, after the line, the finish camera up to the
// result card, or with #next= up to the hand-off. A story page says when one of its own scenes runs (walk-ups, cars arriving, finish talks, the hold
// before the next page) with window.RACE_CUT=()=>true / false; undefined leaves it to the kit's rule. A skip runs the scene's own time ahead unseen,
// under a black veil: the page's steps, its Sign13 timers (wait()) and lines (skipped as X skips them, cue lines still firing), so every flag, place,
// car and camera ends exactly as if it had played. The race and anything the player walks or drives are never skipped; ESC in the race still pauses.
// On a Sign13 page the skip goes through Sign13.cutscene (it takes the ESC tap even while a line is on screen, and skips the lines that start during
// the skip); its own tag is hidden here, the kit draws "ESC  Skip" in the HUD's corner.
const WARP={on:false,busy:false,t:0,muted:false,veil:null};let cutH=null;
const story13=()=>{try{return !!(window.Sign13&&Sign13.cutscene&&Sign13.mission&&Sign13.mission.here)}catch(e){return false}};   // a step of the run on this page
if(window.Sign13){const st=document.createElement('style');st.textContent='.s13-skip{display:none!important}';document.head.append(st)}
function cutKind(){
 if(phase!=='play'||paused||leaving||testing)return '';
 if(typeof FEEL==='object'&&FEEL.replay&&FEEL.replay.on)return '';
 try{if(window.Sign13&&Sign13.transitioning)return ''}catch(e){}
 if(clock<RT.t0)return 'fly';
 let pg;try{pg=typeof window.RACE_CUT==='function'?window.RACE_CUT():undefined}catch(e){pg=undefined}
 if(pg===false)return '';
 if(pg)return 'page';
 if(clock>=21&&r.end>0)return nextUrl&&!stay()||r.end<2.9?'end':'';
 return ''
}
function skipCut(){const k=cutKind();if(!k)return false;if(k==='fly')start(true);else warpGo();changed=true;return true}
// a Sign13 cutscene stands open while a scene can be skipped, so its ESC tap comes here (also with a line on screen)
function cutSync(){
 if(!story13()&&!cutH)return;const C=Sign13.cutscene;
 const on=WARP.on||!!cutKind();
 if(on&&!cutH)cutH=C.begin({label:'race-scene',skip(){skipCut()}});
 else if(!on&&cutH){const h=cutH;cutH=null;h.end()}
}
function warpVeil(on,held){   // transitions (24 Dec): was veil(), which Pisces legs.js's fog veil(s,x,w,h,k) shares a name with: its build called this one and left the page black
 if(!WARP.veil){const v=WARP.veil=document.createElement('div');v.style.cssText='position:absolute;inset:0;background:#020204;opacity:0;pointer-events:none;z-index:30;transition:opacity .14s ease';(hud.parentNode||document.body).appendChild(v)}
 const V=WARP.veil,n=WARP.vn=(WARP.vn||0)+1;V.style.backgroundImage='';
 // weekend-fixes: a skip that ends in the next page (the last step here, the next on another page: Virgo's gates → the school) holds the picture
 // the player skipped from instead of black, and the join carries on from it (Sign13.join's held picture); black ran ~2 s into the next page
 if(on&&held)Sign13.join.grab(1600,.9).then(img=>{if(img&&WARP.vn===n&&WARP.on)V.style.background='#020204 center/100% 100% no-repeat url('+img+')'}).catch(()=>{});
 V.style.transition='opacity '+(on?.14:.4)+'s ease';V.style.opacity=on?'1':'0'
}
// the scene being skipped is the last on this page and the next step is another page's: the skip ends in a join
function warpHands(){try{const S=window.Sign13,M=S&&S.mission,c=story13()&&M.step(),n=c&&M.next();return !!(S.join&&S.join.grab&&c&&n&&n.scene&&c.scene&&n.scene!==c.scene)}catch(e){return false}}
function warpGo(){
 if(WARP.on)return;WARP.on=true;WARP.t=0;clearKeys();warpVeil(true,warpHands());
 if(audio&&audio.state==='running'){WARP.muted=true;audio.suspend().catch(()=>{})}
}
function warpStop(){
 if(!WARP.on)return;WARP.on=false;warpVeil(false);prev=performance.now();changed=true;   // the veil goes first: nothing below can leave it up
 if(WARP.muted){WARP.muted=false;if(audio&&!paused&&!leaving)audio.resume().catch(()=>{})}
 if(cutH){const h=cutH;cutH=null;try{h.end()}catch(e){console.error(e)}}
}
// up to a second of the scene a frame (about 20 ms of work at most), in steps of 0.1 s; between steps the page's own awaits (wait(), talk()) carry on.
// Five minutes of the scene at most: a scene that never says it is over is handed back as it stands
async function warpRun(){
 if(WARP.busy)return;WARP.busy=true;
 try{
  const t0=performance.now(),S13=story13()?window.Sign13:null;
  for(let n=0;WARP.on&&n<10&&performance.now()-t0<20;n++){
   const k=cutKind();if(!k||WARP.t>300){handBack();warpStop();break}
   if(k==='fly'){warpStop();start(true);break}   // a scene that ends on the grid: on through the fly-by to the countdown
   advance(.1);WARP.t+=.1;
   if(S13&&S13.tick){S13.tick(100);if(S13.dialogue&&S13.dialogue.active)S13.dialogue.skip()}
   for(let i=0;i<12;i++)await null;
  }
  if(WARP.on&&(!cutKind()||leaving)){handBack();warpStop()}
 }catch(e){console.error(e);warpStop()}finally{WARP.busy=false}
}
// the scene is over and the player has it again (a story page's walk or drive): its camera is the player's at once, not a blend from the scene's
// last picture, which was drawn up to a second of the scene earlier
function handBack(){try{if(typeof window.RACE_CUT==='function'&&window.RACE_CUT()===false&&typeof W==='object'&&W&&typeof W.blend==='number')W.blend=1}catch(e){}}
function skipHint(){
 if(WARP.on||phase!=='play'||paused||!cutKind())return;
 try{if(window.Sign13&&Sign13.dialogue.active)return}catch(e){}   // the conversation's box has its own "Esc  Skip"
 txt(mobile?'TAP TO SKIP':padSeen&&padDev?'B    Skip':'ESC    Skip',1232,704,'bold 12px Arial','#e6dacbb8','right',1)
}
