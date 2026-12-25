// qa-friday: an in-page walker for the on-foot pages (the shared shell: active.scene.player, active.scene.cam.camYaw), keys sent as events on window
window.QW={k:new Set(),w:ms=>new Promise(r=>setTimeout(r,ms)),
 ev(t,c){const key=c==='KeyE'?'e':c==='KeyW'?'w':c==='Escape'?'Escape':c==='Tab'?'Tab':c;dispatchEvent(new KeyboardEvent(t,{code:c,key,bubbles:true,cancelable:true}))},
 press(codes){for(const c of [...this.k])if(!codes.includes(c)){this.ev('keyup',c);this.k.delete(c)}for(const c of codes)if(!this.k.has(c)){this.ev('keydown',c);this.k.add(c)}},
 async tap(c='KeyE',ms=120){this.press([]);this.ev('keydown',c);await this.w(ms);this.ev('keyup',c);await this.w(80)},
 p(){const s=typeof active!=="undefined"&&active&&active.scene;if(!s||!s.player)return null;return {x:s.player.x,y:s.player.y,z:s.player.z||0,yaw:s.cam?s.cam.camYaw:s.player.h,state:s.state,name:active.name}},
 async walk(x,y,r=.4,done,ms=25000){const t=Date.now();let best=1e9,bt=Date.now();while(Date.now()-t<ms){const p=this.p();if(!p||(window.Sign13&&Sign13.busy&&!Sign13.dialogue.walking)){this.press([]);await this.w(120);continue}
   if(done&&done(p)){this.press([]);return 'done'}const d=Math.hypot(x-p.x,y-p.y);if(d<r){this.press([]);return 'at '+d.toFixed(2)}
   if(d<best-.05){best=d;bt=Date.now()}else if(Date.now()-bt>4000){this.press([]);return 'stuck '+JSON.stringify([+p.x.toFixed(2),+p.y.toFixed(2),+d.toFixed(2)])}
   const a=Math.atan2(x-p.x,y-p.y)-p.yaw,b=Math.atan2(Math.sin(a),Math.cos(a)),keys=[];if(Math.abs(b)<.55)keys.push('KeyW');if(!(d>2.6&&Math.abs(b)<.28))keys.push('ShiftLeft');if(Math.abs(b)>.105)keys.push(b>0?'ArrowRight':'ArrowLeft');this.press(keys);await this.w(40)}
  this.press([]);return 'timeout'},
 async path(pts){const o=[];for(const q of pts){o.push(await this.walk(...q));if(/stuck|timeout/.test(o[o.length-1]))break}return o},
 async talk(ms=30000){const t=Date.now();while(Date.now()-t<ms){if(window.Sign13Choices&&Sign13Choices.active){await this.w(600);Sign13Choices.choose(0);continue}if(Sign13.dialogue.active){Sign13.input.inject('advance');await this.w(500);continue}if(Date.now()-t>3000)break;await this.w(250)}return Sign13.mission.step().id}};
'QW'
