// qa-friday: 3:30 AM, caught by Mrs. Caldwell on the way up, then into Room 207 (the return.js softlock). node caught207.mjs  (through slot.sh)
import {browser,sleep,ROOT} from '../transitions/cdp.mjs';import {readFileSync} from 'node:fs';
const B=await browser();const W=readFileSync(ROOT+'/docs/polish/tools/qa-friday/walker.js','utf8');
try{await B.go(B.file('opening/The-13th-Sign-Opening.html','alone&m=friday&s=service-entrance'));console.log('ready',await B.ready(150000));await sleep(6000);await B.e(W);
 const st=()=>B.e(`JSON.stringify({step:Sign13.mission.step()&&Sign13.mission.step().id,act:active.name,p:[active.scene.player.x,active.scene.player.y].map(v=>+v.toFixed(2)),cs:Sign13.cutscene.active&&Sign13.cutscene.current.label,caught:Sign13.flag('home.caught')})`);
 for(let i=0;i<40;i++){const b=await B.e('[Sign13.busy,!!Sign13.cutscene.active,active.scene.state]');if(!b[0]&&!b[1]&&b[2]==='play')break;if(b[1])await B.key('Escape','Escape');await B.e(`Sign13.dialogue.active&&Sign13.input.inject('advance')`);await sleep(700)}
 console.log(await st(),await B.e('[Sign13.busy,active.scene.state]'));
 await B.e(`(()=>{for(const g of Sneak.sim.guards)Object.assign(g,{range:0,hearing:0,closeRange:0,touchRange:0});return 1})()`);
 console.log(await B.e(`QW.path([[-1.2,-40,.6],[-1.2,-22,.6],[-1.2,-17.3,.6],[-17.5,-15.5,.6],[-20.6,-13.3,.4],[-23.5,-13.3,.4,p=>p.name!=="yard"]])`));
 // straight into her light before any checkpoint counts (cp < 0): she sends him on at once
 console.log(await B.e(`(async()=>{const s=active.scene,p=s.player,n=s.NIGHT.she;p.x=n.x+Math.sin(n.h)*2.2;p.y=n.y+Math.cos(n.h)*2.2;p.z=0;p.h=n.h+Math.PI;p.vx=p.vy=0;s.cam.camYaw=p.h;await QW.w(3000);return [+p.x.toFixed(2),+p.y.toFixed(2),Sign13.flag('home.caught')]})()`),await st());
 for(let i=0;i<30;i++){await sleep(500);await B.e(`Sign13.dialogue.active&&Sign13.input.inject('advance')`);if(!(await B.e('Sign13.cutscene.active||Sign13.dialogue.active')))break}
 console.log('after catch',await st());
 // caught three times (or before any checkpoint) she sends him on: "Room 207. Now." and goes to 207 ahead of him (return.js toLate, sent)
 for(let k=0;k<4&&!(await B.e("Sign13.flag('home.caught')"));k++){await B.e(`QW.path([[0.6,30,.5,p=>Sign13.cutscene.active||Sign13.flag('home.caught')]])`);
  for(let i=0;i<30;i++){await sleep(500);await B.e(`Sign13.dialogue.active&&Sign13.input.inject('advance')`);if(!(await B.e('Sign13.cutscene.active||Sign13.dialogue.active')))break}console.log('catch',k+2,await st())}
 await sleep(16000);console.log('she',await B.e(`(()=>{const n=scenes.hall.scene.NIGHT.she;return [+n.x.toFixed(2),+n.y.toFixed(2),n.gone]})()`));
 await B.e(`(()=>{for(const g of Stealth.sim.guards)Object.assign(g,{range:0,hearing:0,closeRange:0,touchRange:0,torch:null});return 1})()`);
 await sleep(1500);console.log(await B.e(`QW.path([[0.6,32.5,.4]])`));
 console.log(await B.e(`(async()=>{const s=active.scene,p=s.player;p.x=1.5;p.y=32.5;p.h=Math.PI/2;p.vx=p.vy=0;s.cam.camYaw=Math.PI/2;if(!D.r7.d.isOpen){QW.tap('KeyE');await QW.w(1500)}QW.press(["KeyW","ShiftLeft"]);await QW.w(3500);QW.press([]);return [active.name,+active.scene.player.x.toFixed(2),+active.scene.player.y.toFixed(2)]})()`));
 await sleep(3000);const r=JSON.parse(await st());console.log('final',JSON.stringify(r),r.step==='bed'?'PASS':'FAIL');console.log(B.logs.filter(l=>!/MOVES13|crosses a box/.test(l)).slice(0,5).join('\n'))
}finally{await B.close()}
