// Walk Eli out of Room 207 (Sunday wake) as a player would and film the door swinging; free side camera. Usage: node walk207.mjs [hash] [tag]
import {open,sleep} from '../cdp.mjs';
const hash=process.argv[2]||'alone&m=sunday&s=sun-wake',tag=process.argv[3]||'walk207',run=process.argv[4]==='run';
const B=await open('opening/The-13th-Sign-Opening.html#'+hash,{timeout:120000,extraWait:8000});
try{
 await B.e(`(()=>{window.__P=[[4.25,5.0],[4.1,6.2]];window.__i=0;const s=scenes.room.scene;Object.assign(s.player,{x:4.3,y:3.75,vx:0,vy:0,h:0});for(const el of document.querySelectorAll('body *'))if(el.id!=='scene'&&!el.contains(cv))el.style.visibility='hidden';
  window.__iv=setInterval(()=>{const e=active,sc=e.scene,p=sc.player;if(e.name!=='room')return;const t=__P[__i];if(!t)return;const dx=t[0]-p.x,dy=t[1]-p.y;if(Math.hypot(dx,dy)<.25){__i++;return}sc.cam={camYaw:Math.atan2(dx,dy),since:0};sc.sim={f:1,r:0,run:${run?1:0}}},16);
  s.free={eye:[2.55,3.7,1.85],at:[4.3,5.1,.95],fov:1.05};return 1})()`);
 for(let k=0;k<24;k++){await sleep(110);const st=await B.e(`(()=>{const p=scenes.room.scene.player;return active.name+' p '+p.x.toFixed(2)+','+p.y.toFixed(2)+' door '+(D.r7?D.r7.a.toFixed(2):'-')})()`);const f=`docs/polish/shots/clipping/school/${tag}-${String(k).padStart(2,'0')}.png`;await B.shot(f);console.log(f,st)}
 console.log(B.logs.filter(l=>/EXC|rror/.test(l)).slice(0,5));
}catch(e){console.log('ERR',e.message,B.logs.slice(-8))}finally{await B.close()}
