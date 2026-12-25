// node pier-plan.mjs → plan JSON for shoot-grapes.mjs: Aries in the Friday run, driven by the route's test pilot, to the pier end and photo spot #5
const pilot=`function pilot(S){const {s,x,vel,v}=S,c=(heading(s+26)-heading(s+2))/24,line=clamp(c*110,-2.4,2.4)+.5*sin(s*.006);const d=clamp((line-x)*.40-.15*vel+(heading(s+16)-heading(s-1))*2.5,-1,1);return {left:max(0,-d),right:max(0,d),gas:abs(c)<.0165||v<42,boost:abs(c)<.004&&S.boost>.15&&s>700}}`;
const plan={w:1280,h:720,pre:`(async()=>{await new Promise(r=>setTimeout(r,1500));${pilot};const st=raceStep;raceStep=(r,h,a)=>st(r,h,r.end?a:pilot(r));for(const t of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(t,{code:'Enter',key:'Enter',bubbles:true}));return 'pilot'})()`,
 steps:[
  ["(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<240;i++){await w(250);const C=window.Sign13Choices;if(C&&C.active){C.choose(1);continue}if(Sign13.dialogue&&Sign13.dialogue.active){Sign13.input.inject('advance');continue}if(__awayPier.r&&__awayPier.r.s>5)break}return JSON.stringify({s:Math.round(__awayPier.r&&__awayPier.r.s||0)})})()",'p1-race',30000],
  ["(async()=>{for(let i=0;i<600&&!__awayPier.up;i++)await new Promise(r=>setTimeout(r,250));const r=__awayPier.r;return JSON.stringify({up:__awayPier.up,s:Math.round(r.s),end:r.end,v:r.v.toFixed(2),won:r.won})})()",'p2-pier',600],
  ["(()=>{dispatchEvent(new KeyboardEvent('keydown',{code:'KeyE',key:'e',bubbles:true}));dispatchEvent(new KeyboardEvent('keyup',{code:'KeyE',key:'e',bubbles:true}));return 'E'})()",'p3-snap',1500],
  ["JSON.stringify(__awayPier.r.tr.filter(e=>Math.abs(e.s-__awayPier.r.s)<80).map(e=>[Math.round(e.s-__awayPier.r.s),+e.x.toFixed(1),+e.v.toFixed(1),e.dir]))",'p4-talk',3000]],
 post:`JSON.stringify({photo:Sign13.flag('photo.long-pier'),count:Sign13.flag('photo.count'),up:__awayPier.up})`};
console.log(JSON.stringify(plan));
