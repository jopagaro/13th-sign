function trial(t,y=0,x=0,cam=0){let S=fresh();S.p.s=y;S.p.x=x;S.p.v=35;S.p.gear=3;take(t,S,cam);return scene.toDataURL('image/jpeg',.93).split(',')[1]}
// Keyboard: the car's keys, with Shift as tuck and Space as the rear brake
const bindings={ArrowUp:'gas',KeyW:'gas',ArrowDown:'brake',KeyS:'brake',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'rear',ShiftRight:'tuck',ShiftLeft:'tuck'};
const held=new Set(),touches=new Map(),CAMS=3;
let prev=0,elapsed=0,changed=true,mode='race',aidsOn=true,padWas={},padLive=false;
const AIDS={on:[BK.aids,BK.assist],off:[.25,0]};
function setAids(on){aidsOn=on;[BK.aids,BK.assist]=on?AIDS.on:AIDS.off;changed=true}
function applyKeys(){
 action={};
 for(let k of held)action[bindings[k]]=1;
 for(let k of touches.values())if(k)action[k]=1;
}
// A connected pad overrides the keys whenever it is being used; its buttons are edge-triggered here.
function pollPad(){
 const list=navigator.getGamepads?navigator.getGamepads():[];let a=null;
 for(const g of list)if(g&&g.connected!==false){a=padAction(g);if(a)break}
 if(!a){if(padLive){padLive=false;applyKeys()}return}
 const edge=k=>{const hit=a[k]&&!padWas[k];padWas[k]=a[k];return hit};
 if(edge('start'))press(phase==='menu'||r.end?'Enter':'KeyP');
 if(edge('restart'))press('KeyR');
 if(edge('cam'))press('KeyC');
 const used=abs(a.steer)>.02||a.gas>.02||a.brake>.02||a.rear>.02||a.tuck;
 if(used||padLive){
  padLive=used||padLive&&!held.size;
  if(padLive){
   if(phase==='menu'&&used&&(a.gas>.5||a.rear>.5)&&edge('go'))press('Enter');
   action={steer:a.steer,gas:a.gas,brake:a.brake,rear:a.rear,tuck:a.tuck}
  }else applyKeys()
 }
 padWas.go=a.gas>.5||a.rear>.5
}
function clearKeys(){held.clear();touches.clear();applyKeys()}
function pause(value){
 if(phase!=='play'||r.end)return;
 paused=value;clearKeys();changed=true;prev=performance.now();
 if(audio)(value?audio.suspend():audio.resume()).catch(()=>{})
}
function start(m=mode){
 mode=m;
 try{soundStart()}catch(e){muted=true;audio=undefined}phase='play';r=fresh(mode);clock=19.56;prev=performance.now();paused=false;changed=true;elapsed=0;
 score();
}
function title(){
 silence();r=fresh(mode);paused=false;phase='menu';clearKeys();hover=mode==='free'?1:0;prev=performance.now();changed=true;
}
function press(k){
 changed=true;
 if(k==='KeyM'){muted=!muted;volume();return}
 if(k==='KeyT'){setAids(!aidsOn);return}
 if(k==='KeyR'){clearKeys();start();return}
 if(phase==='menu'){
 if(k==='ArrowUp'||k==='ArrowDown'||k==='KeyW'||k==='KeyS')hover=hover===1?0:1;
 if(k==='Enter'||k==='NumpadEnter'||k==='Space')start(hover===1?'free':'race');
 return
 }
 if(k==='Escape'){
 if(paused||r.end)title();else pause(true);return
 }
 if(r.end){if(k==='Enter'||k==='Space'||k==='NumpadEnter')start();return}
 if(k==='KeyP'||paused&&k==='Enter'){pause(!paused);return}
 if(paused)return;
 if(k==='KeyC'){cam=(cam+1)%CAMS;return}
 if(bindings[k]){held.add(k);applyKeys()}
}
function keypress(e){
 let k=e.code;
 if(!(bindings[k]||['KeyP','Enter','NumpadEnter','Escape','KeyC','KeyM','KeyR','KeyT'].includes(k)))return;
 e.preventDefault();
 if(e.repeat)return;
 press(k)
}
const pads=[
 [22,562,122,118,'left','◀'],[156,562,122,118,'right','▶'],[1150,534,108,145,'gas','GAS'],
 [1026,562,106,118,'brake','BRAKE'],[1150,424,108,94,'tuck','TUCK'],[904,562,107,118,'rear','REAR'],
 [552,573,86,70,'cam','CAM'],[653,573,86,70,'pause','II']
];
function touchPanel(){
 for(let [x,y,w,h,k,l] of pads){
 fill(x,y,w,h,action[k]?'#eca34596':'#0205108a');ctx.lineWidth=1.5;ctx.strokeStyle='#ffebac99';ctx.strokeRect(x,y,w,h);txt(l,x+w*.5,y+h*.5,'bold 21px Arial',pearl,'center')
 }
}
function localPos(e){let b=hud.getBoundingClientRect();return [(e.clientX-b.left)*1280/b.width,(e.clientY-b.top)*720/b.height]}
function point(e,down){
 e.preventDefault();let [x,y]=localPos(e);
 if(e.pointerType==='touch')mobile=true;
 if(phase==='menu'){
 hover=x>92&&x<560&&y>480&&y<545?1:0;
 changed=true;
 if(down){hud.focus();start(hover===1?'free':'race')}
 return
 }
 if(!down&&!touches.has(e.pointerId))return;
 if(down){
 hud.setPointerCapture(e.pointerId);
 if(paused){pause(false);return}
 if(r.end){if(r.end>1)start();return}
 }
 let k=pads.find(([a,b,w,h])=>x>=a-5&&y>=b-5&&x<=a+w+5&&y<=b+h+5)?.[4];
 if(!mobile)return;
 if(down&&k==='pause'){pause(true);return}
 if(down&&k==='cam'){cam=(cam+1)%CAMS;return}
 touches.set(e.pointerId,k);applyKeys()
}
function release(e){touches.delete(e.pointerId);applyKeys()}
function run(){
 mobile=matchMedia('(pointer: coarse)').matches;
 try{best=Number(localStorage.getItem('xiii.bike.test.1'))||0}catch(e){}
 addEventListener('keydown',keypress);
 addEventListener('keyup',e=>{held.delete(e.code);applyKeys()});
 addEventListener('blur',()=>{clearKeys();if(phase==='play'&&!r.end)pause(true)});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&phase==='play'&&!r.end)pause(true)});
 hud.addEventListener('pointerdown',e=>point(e,true));hud.addEventListener('pointermove',e=>point(e,false));
 hud.addEventListener('pointerup',release);hud.addEventListener('pointercancel',release);hud.addEventListener('lostpointercapture',release);
 hud.addEventListener('contextmenu',e=>e.preventDefault());
 requestAnimationFrame(loop)
}
let menuFrame=-1,slowFrames=0;
function adaptFrame(ms){
 // Only the 3D image scales. Typography and gauges keep their original resolution.
 if(testing||ms<=0||document.hidden||paused||r.end)return;
 slowFrames=ms>47?slowFrames+1:max(0,slowFrames-1);
 if(slowFrames>=9&&scene.width>640){
   scene.width=scene.width===1280?960:640;scene.height=scene.width*9/16;slowFrames=0;
 }
}
function loop(ms){
 if(phase==='play'&&prev>0)adaptFrame(ms-prev);
 const dt=clamp((ms-prev)*.001,0,.136);prev=ms;
 pollPad();
 if(phase==='menu'){
 if(changed||ms-menuFrame>55){menuFrame=ms;paint(-8-6*sin(ms*.00022),r,0,'menu');changed=false}
 }else if(paused||r.end>2.9){
 if(changed){paint(clock);changed=false}
 }else{
 let before=clock;
 clock+=dt;
 if(clock>=21){
 let done=r.end;
 elapsed+=min(.15,clock-max(21,before));
 while(elapsed>=1/120){rideStep(r,1/120,action);elapsed-=1/120}
 if(!done&&r.end){
 if((r.won||r.mode==='free')&&(!best||best>r.finishTime)){best=r.finishTime;try{localStorage.setItem('xiii.bike.test.1',String(best))}catch(e){}}
 clearKeys();
 }
 }
 soundTick();paint(clock);changed=false
 }
 requestAnimationFrame(loop)
}
