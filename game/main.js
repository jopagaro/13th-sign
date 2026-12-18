async function setup(){
 await Promise.all(Object.entries(data.images).map(async([k,s])=>{let im=new Image;im.src=s;await im.decode();
 if(k==='forest'){
 let c=document.createElement('canvas');c.width=im.width;c.height=im.height;let g=c.getContext('2d');g.drawImage(im,0,0);let v=g.getImageData(0,0,c.width,c.height),b=v.data;
 for(let i=0;i<b.length;i+=4){let spill=min(b[i],b[i+2])-b[i+1];if(spill>53){b[i]=18;b[i+1]=28;b[i+2]=22;b[i+3]=0}else if(spill>13){b[i]-=spill;b[i+2]-=spill}}
 g.putImageData(v,0,0);im=c}
 texture(k,im,!['actors','academy','forest','hero'].includes(k))}));
 data.images=null;meshes();signs();buildRoad();statusEl.style.display='none';window.ready=true;
 if(!testing)run()
}setup().catch(e=>{console.error(e.stack);statusEl.textContent=e.message})
function trial(t,y=0,x=-1.37,cam=0){let S=fresh();S.s=y;S.x=x;S.b=y+10;S.bx=1.3;S.v=39;S.time=y/39;take(t,S,cam);return scene.toDataURL('image/jpeg',.93).split(',')[1]}
const bindings={ArrowUp:'gas',KeyW:'gas',ArrowDown:'brake',KeyS:'brake',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'slide',ShiftRight:'boost',ShiftLeft:'boost'};
const held=new Set(),touches=new Map();
let prev=0,elapsed=0,anim=0,changed=true,skipped=false;
function applyKeys(){
 action={};
 for(let k of held)action[bindings[k]]=1;
 for(let k of touches.values())if(k)action[k]=1;
}
function clearKeys(){held.clear();touches.clear();applyKeys()}
function pause(value){
 if(phase!=='play'||r.end)return;
 paused=value;clearKeys();changed=true;prev=performance.now();
 if(audio)(value?audio.suspend():audio.resume()).catch(()=>{})
}
function start(direct=false){
 try{soundStart()}catch(e){muted=true;audio=undefined}phase='play';r=fresh();clock=direct?19.56:0;cam=0;prev=performance.now();paused=false;changed=true;skipped=direct;elapsed=0;
 score();
}
function title(){
 silence();r=fresh();paused=false;phase='menu';clearKeys();hover=-1;prev=performance.now();changed=true;
}
function keypress(e){
 let k=e.code;
 if(!(bindings[k]||['KeyP','Enter','NumpadEnter','Escape','KeyC','KeyM','KeyR'].includes(k)))return;
 e.preventDefault();
 if(e.repeat)return;
 changed=true;
 if(k==='KeyM'){muted=!muted;volume();return}
 if(k==='KeyR'){clearKeys();start(true);return}
 if(phase==='menu'){
 if(k==='ArrowUp'||k==='ArrowDown')hover=hover===1?0:1;
 if(k==='Enter'||k==='NumpadEnter'||k==='Space')start(hover===1);
 return
 }
 if(k==='Escape'){
 if(paused||r.end)title();else pause(true);return
 }
 if(r.end){if(k==='Enter'||k==='Space'||k==='NumpadEnter')start(true);return}
 if(k==='KeyP'||paused&&k==='Enter'){pause(!paused);return}
 if(paused)return;
 if((k==='Space'||k==='Enter'||k==='NumpadEnter')&&clock<19.56){start(true);return}
 if(k==='KeyC'&&clock>=21){cam=(cam+1)%4;return}
 if(bindings[k]){held.add(k);applyKeys()}
}
const pads=[
 [22,562,122,118,'left','◀'],[156,562,122,118,'right','▶'],[1150,534,108,145,'gas','GAS'],
 [1026,562,106,118,'brake','BRAKE'],[1150,424,108,94,'boost','BOOST'],[904,562,107,118,'slide','SLIDE'],
 [552,573,86,70,'cam','CAM'],[653,573,86,70,'pause','II']
];
function touchPanel(){
 for(let [x,y,w,h,k,l] of pads){
 fill(x,y,w,h,action[k]?'#eca34596':'#0205108a');ctx.lineWidth=1.5;ctx.strokeStyle='#ffebac99';ctx.strokeRect(x,y,w,h);txt(l,x+w*.5,y+h*.5,'bold 21px Arial',pearl,'center');
 if(k==='boost')fill(x+8,y+h-10,(w-16)*r.boost,3,ice)
 }
}
function localPos(e){let b=hud.getBoundingClientRect();return [(e.clientX-b.left)*1280/b.width,(e.clientY-b.top)*720/b.height]}
function point(e,down){
 e.preventDefault();let [x,y]=localPos(e);
 if(e.pointerType==='touch')mobile=true;
 if(phase==='menu'){
 hover=x>92&&x<560&&y>480&&y<545?1:0;
 changed=true;
 if(down){hud.focus();start(hover===1)}
 return
 }
 if(!down&&!touches.has(e.pointerId))return;
 if(down){
 hud.setPointerCapture(e.pointerId);
 if(paused){pause(false);return}
 if(r.end){if(r.end>1)start(true);return}
 if(clock<19.56){start(true);return}
 }
 let k=pads.find(([a,b,w,h])=>x>=a-5&&y>=b-5&&x<=a+w+5&&y<=b+h+5)?.[4];
 if(!mobile)return;
 if(down&&k==='pause'){pause(true);return}
 if(down&&k==='cam'&&clock>=21){cam=(cam+1)%4;return}
 touches.set(e.pointerId,k);applyKeys()
}
function release(e){touches.delete(e.pointerId);applyKeys()}
function run(){
 mobile=matchMedia('(pointer: coarse)').matches;
 try{best=Number(localStorage.getItem('xiii.ridge.gate.1'))||0}catch(e){}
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
 if(phase==='menu'){
 if(changed||ms-menuFrame>55){menuFrame=ms;paint(-8-6*sin(ms*.00022),r,0,'menu');changed=false}
 }else if(paused||r.end>2.9){
 if(changed){paint(clock);changed=false}
 }else{
 let before=clock;
 clock+=dt;
 if(before<21&&audio&&audio.state==='running'&&refTime!==undefined)clock=max(before,audio.currentTime-refTime);
 if(clock>=21){
 let done=r.end;
 elapsed+=min(.15,clock-max(21,before));
 while(elapsed>=1/120){raceStep(r,1/120,action);elapsed-=1/120}
 if(!done&&r.end){
 if(r.won&&(!best||best>r.finishTime)){best=r.finishTime;try{localStorage.setItem('xiii.ridge.gate.1',String(best))}catch(e){}}
 clearKeys();
 }
 }
 soundTick();paint(clock);changed=false
 }
 requestAnimationFrame(loop)
}
